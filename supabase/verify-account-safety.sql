-- Read-only post-migration checks. No learner data or identifiers are read.
-- Run as the database owner. Inspect the final RPC inventory as well.
do $$
declare role_name text; f record;
begin
  if to_regprocedure('public.algo_reserve(uuid,text,boolean)') is null
    or to_regprocedure('public.algo_erasure(uuid,text)') is null
    or to_regprocedure('public.algo_save(uuid,bigint,jsonb)') is null
    or to_regprocedure('public.algo_community_list(text,integer)') is null then
    raise exception 'Missing deployment routines';
  end if;
  foreach role_name in array array['anon','authenticated'] loop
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
         is distinct from (role_name='authenticated' or f.proname in ('algo_community_list','algo_community_get')) then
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
