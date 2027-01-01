-- Read-only post-migration checks. No learner data or identifiers are read.
-- Run as the database owner. Inspect the final RPC inventory as well.
do $$
declare role_name text; f record;
  race_rpc regprocedure := to_regprocedure('public.algo_race_step(uuid,jsonb)');
begin
  if to_regprocedure('public.algo_reserve(uuid,text,boolean)') is null
    or to_regprocedure('public.algo_erasure(uuid,text)') is null
    or to_regprocedure('public.algo_save(uuid,bigint,jsonb)') is null
    or to_regprocedure('public.algo_community_list(text,integer)') is null then
    raise exception 'Missing deployment routines';
  end if;
  -- Accept a deployment before the optional private race migration.
  if to_regnamespace('algo_race') is not null and
     (race_rpc is null or not has_function_privilege('service_role',race_rpc,'execute')
      or not has_schema_privilege('service_role','algo_race','usage')
      or not has_function_privilege('service_role','algo_race.step(uuid,jsonb)','execute')) then
    raise exception 'Missing private race service permissions';
  end if;
  if to_regprocedure('algo_race.erase_player(uuid)') is not null and
     (select count(*) from pg_trigger where tgrelid='auth.users'::regclass and
       tgname in ('algo_race_auth_delete','algo_race_auth_retire') and
       tgfoid=to_regprocedure('algo_race.on_account_erasure()') and tgenabled in ('O','A'))<>2 then
    raise exception 'Missing or disabled race erasure trigger';
  end if;
  -- Public matching adds operator-only controls and a private room engine.
  if to_regclass('algo_race.gate') is not null then
    foreach role_name in array array['anon','authenticated','service_role'] loop
      if exists(select from pg_proc where pronamespace=to_regnamespace('algo_race')
          and oid<>to_regprocedure('algo_race.step(uuid,jsonb)')
          and has_function_privilege(role_name,oid,'execute'))
        or exists(select from pg_class where relnamespace=to_regnamespace('algo_race')
          and relkind in ('r','p') and has_table_privilege(role_name,oid,
            'select,insert,update,delete,truncate,references,trigger')) then
        raise exception 'Unexpected direct access to race controls for %',role_name;
      end if;
    end loop;
  end if;
  foreach role_name in array array['anon','authenticated'] loop
    if race_rpc is not null and
       (has_schema_privilege(role_name,'algo_race','usage')
        or has_function_privilege(role_name,'algo_race.step(uuid,jsonb)','execute')
        or exists (select from pg_class where relnamespace=to_regnamespace('algo_race')
          and relkind in ('r','p') and (not relrowsecurity or
          has_table_privilege(role_name,oid,'select,insert,update,delete,truncate,references,trigger')))) then
      raise exception 'Unexpected race access for %',role_name;
    end if;
    if has_schema_privilege(role_name,'algo_private','usage')
      or exists (select from pg_class where relnamespace='algo_private'::regnamespace
       and relkind in ('r','p') and (not relrowsecurity or
       has_table_privilege(role_name,oid,'select,insert,update,delete,truncate,references,trigger')))
      or exists (select from pg_policies where schemaname='algo_private') then
      raise exception 'Unexpected private access or policy for %',role_name;
    end if;
    for f in select oid,proname,prosecdef from pg_proc
      where pronamespace='public'::regnamespace and left(proname,5)='algo_'
    loop
      if f.prosecdef or has_function_privilege(role_name,f.oid,'execute')
         is distinct from (f.oid is distinct from race_rpc and
           (role_name='authenticated' or f.proname in ('algo_community_list','algo_community_get'))) then
        raise exception 'Unexpected RPC grants or definer for % %',role_name,f.proname;
      end if;
    end loop;
  end loop;
end $$;

select oid::regprocedure as rpc, prosecdef as definer, proconfig as settings,
  has_function_privilege('anon',oid,'execute') as guest,
  has_function_privilege('authenticated',oid,'execute') as student
from pg_proc where pronamespace='public'::regnamespace and left(proname,5)='algo_'
order by proname;
