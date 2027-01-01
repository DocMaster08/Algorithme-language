-- Apply after both race migrations, with admissions paused. Only the
-- existing service-role RPC is exposed. Auth deletion and cleanup commit
-- together so a failure cannot leave a partially erased account.
begin;
select algo_race.set_matchmaking(false);
alter table algo_race.seats add column retired boolean not null default false;

-- Private room actions refer to a seat number. An old screen must never
-- report or remove a newcomer who happened to join after deletion.
alter table algo_race.rooms add column erased_through int not null default 0;
create function algo_race.reserve_seat() returns trigger
language plpgsql security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
begin
  select greatest(new.seat, erased_through+1) into new.seat
    from rooms where code=new.code;
  return new;
end $$;
create trigger algo_race_seat_number before insert on algo_race.seats
  for each row when (not new.retired) execute function algo_race.reserve_seat();

create function algo_race.erase_player(subject uuid)
returns void language plpgsql security invoker
set search_path=pg_catalog,algo_race,pg_temp as $$
declare
  r rooms; successor uuid; finished_at bigint; old_seat int;
  detached uuid; pending_offer uuid;
begin
  perform 1 from gate for update;
  delete from queue where player=subject returning offer into pending_offer;
  update queue set offer=null, deadline=null, accepted=false
    where room is null and offer=pending_offer;

  -- Serialize against report/receipt writes before deleting either side
  -- of a relationship. Keep public room starts for the hourly budget.
  for r in select * from rooms x where x.host=subject or exists
      (select 1 from seats s where s.code=x.code and s.player=subject)
      order by x.code for update
  loop
    select player into successor from seats where code=r.code and player<>subject
      and not out and not banned order by seat limit 1;
    if successor is null then
      if r.opened is null then
        delete from rooms where code=r.code;
      else
        delete from seats where code=r.code;
        update rooms set host=gen_random_uuid(),locked=true,closed_at=millis() where code=r.code;
        delete from queue where room=r.code;
      end if;
      continue;
    end if;
    if r.host=subject then
      update rooms set host=successor where code=r.code;
    end if;
    select min(received) into finished_at from receipts where code=r.code and
      round_no=r.round_no and player=subject and verdict='ok';
    delete from seats where code=r.code and player=subject returning seat into old_seat;
    if old_seat is not null and r.opened is null then
      update rooms set erased_through=greatest(erased_through,old_seat) where code=r.code;
    end if;
    -- Cascading deletion removes the submitted tickets and replay metadata.
    -- A room-local placeholder keeps already earned finishes and shared
    -- wins stable. Neither its ID nor its receipt is reused across rooms.
    if finished_at is not null and not r.voided and r.expires>millis() then
      detached:=gen_random_uuid();
      insert into seats(code,player,seat,badge,out,left_round,retired)
        values(r.code,detached,old_seat,0,true,r.round_no,true);
      insert into receipts(code,player,round_no,ticket,received,verdict)
        values(r.code,detached,r.round_no,gen_random_uuid()::text,finished_at,'ok');
    end if;
  end loop;

  delete from reports where reporter=subject or reported=subject;
  delete from blocks where player=subject or target=subject;
  delete from suspensions where player=subject;
  delete from usage where player=subject;
  delete from traffic where player=subject;
end $$;

create function algo_race.on_account_erasure() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform algo_race.erase_player(old.id);
  return old;
end $$;
create trigger algo_race_auth_delete after delete on auth.users
  for each row execute function algo_race.on_account_erasure();
-- Support projects whose Auth table predates soft deletion too.
create trigger algo_race_auth_retire after update on auth.users
  for each row when (to_jsonb(old)->>'deleted_at' is null and to_jsonb(new)->>'deleted_at' is not null)
  execute function algo_race.on_account_erasure();

-- Also reconcile legacy data on upgrade, and after replaying any later
-- erasure decisions against an isolated restore. No access for the API.
create function algo_race.reconcile_erased() returns void
language plpgsql security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
declare subject uuid;
begin
  perform 1 from gate for update;
  for subject in
    select id from (
      select player id from queue union select player from seats where not retired
      union select host from rooms where closed_at is null or exists
        (select 1 from seats s where s.code=rooms.code)
      union select reporter from reports union select reported from reports
      union select player from blocks union select target from blocks
      union select player from traffic union select player from usage
      union select player from suspensions
    ) identities where not exists
      (select 1 from auth.users u where u.id=identities.id and to_jsonb(u)->>'deleted_at' is null)
  loop
    perform erase_player(subject);
  end loop;
end $$;
select algo_race.reconcile_erased();

-- A token verified before deletion, or a late judge response, cannot
-- recreate data after deletion. The share lock spans one short RPC only.
alter function algo_race.step(uuid,jsonb) rename to advance;
create function algo_race.step(actor uuid,cmd jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,algo_race,pg_temp as $$
declare
  result jsonb; op text:=cmd->>'op'; c text:=cmd->>'code';
begin
  if actor is null and op='health' then
    return jsonb_build_object('schema',1,'accepting', (select enabled from gate where singleton));
  end if;
  perform 1 from auth.users u where u.id=actor and to_jsonb(u)->>'deleted_at' is null for share;
  if not found then return '{"error":"signin"}'; end if;
  if op in ('report','block','remove') then
    perform 1 from gate for update;
    if exists(select 1 from seats where code=c and seat=(cmd->>'seat')::int and retired) then
      return '{"error":"invalid"}';
    end if;
  end if;

  result:=advance(actor,cmd);
  if result->>'phase'='lobby' then
    delete from seats where code=c and retired;
  end if;
  if result ? 'roster' and exists(select 1 from seats where code=c and retired) then
    result:=result || jsonb_build_object('roster',(
      select jsonb_agg(case when s.retired then p || '{"retired":true}'::jsonb else p end order by position)
        from jsonb_array_elements(result->'roster') with ordinality as entries(p,position)
        left join seats s on s.code=c and s.seat=(p->>'seat')::int));
  end if;
  return result;
end $$;
revoke all on all functions in schema algo_race from public,anon,authenticated,service_role;
grant execute on function algo_race.step(uuid,jsonb) to service_role;
create or replace function public.algo_race_step(actor uuid, cmd jsonb)
returns jsonb language sql security invoker set search_path=''
begin atomic
  select algo_race.step($1,$2);
end;
commit;
