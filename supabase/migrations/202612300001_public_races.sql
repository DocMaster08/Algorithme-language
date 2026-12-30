-- Public casual races. Admission is off until an operator is assigned.
begin;
create table algo_race.gate (
  singleton boolean primary key default true check(singleton),
  enabled boolean not null default false, moderator text,
  check(not enabled or length(trim(coalesce(moderator,''))) > 0)
);
insert into algo_race.gate default values;

create table algo_race.queue (
  player uuid primary key, ticket uuid unique not null default gen_random_uuid(),
  track text not null check(track in ('course','bac','fac')),
  level int not null check(level in (1,2)),
  minutes int not null check(minutes in (10,20)),
  joined bigint not null, heartbeat bigint not null,
  offer uuid, deadline bigint, accepted boolean not null default false,
  room text references algo_race.rooms(code) on delete cascade
);
create index queue_room on algo_race.queue(room);
create table algo_race.blocks (
  player uuid, target uuid, primary key(player,target), check(player<>target)
);
create table algo_race.suspensions(player uuid primary key, until_ms bigint not null);
create table algo_race.traffic(
  player uuid, bucket bigint, calls int not null, searches int not null,
  primary key(player,bucket)
);
alter table algo_race.reports add column resolution text, add column reviewed bigint;
alter table algo_race.rooms add column opened bigint, add column closed_at bigint;
create index casual_opened on algo_race.rooms(opened) where opened is not null;
alter table algo_race.gate enable row level security;
alter table algo_race.queue enable row level security;
alter table algo_race.blocks enable row level security;
alter table algo_race.suspensions enable row level security;
alter table algo_race.traffic enable row level security;
revoke all on all tables in schema algo_race from public,anon,authenticated,service_role;

-- Called by the database operator only. Stopping admissions immediately
-- clears waiting and unconfirmed tickets, preserving committed races.
create function algo_race.set_matchmaking(active boolean, owner_name text default null)
returns void language plpgsql security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
begin
  update gate set enabled=active, moderator=coalesce(owner_name,moderator);
  if not active then delete from queue where room is null; end if;
end $$;

create function algo_race.review_report(c text, r int, subject uuid, decision text)
returns void language plpgsql security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
declare n bigint:=millis();
begin
  perform 1 from gate for update;
  if decision is null or decision not in ('dismiss','suspend24h') then raise exception 'Invalid resolution'; end if;
  update reports set resolution=decision, reviewed=n
    where code=c and round_no=r and reported=subject and reviewed is null;
  if not found then raise exception 'No open report'; end if;
  if decision='suspend24h' then
    insert into suspensions values(subject,n+86400000)
      on conflict(player) do update set until_ms=excluded.until_ms;
    delete from queue where player=subject and room is null;
    update seats set reaction=null where player=subject;
  end if;
end $$;

-- Operator maintenance also works while admission is switched off.
create function algo_race.prune() returns void language plpgsql
security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
declare n bigint:=millis();
begin
  perform 1 from gate for update;
  delete from rooms where expires<=n;
  delete from queue where room is null and heartbeat<=n-18000;
  delete from traffic where bucket<n/60000-2;
  delete from usage where bucket<n/60000-2;
  delete from reports where created<n-2592000000;
  delete from suspensions where until_ms<=n;
end $$;

-- Exactly one active search per account. This small pilot serializes
-- pairing and operator stops on one row, never interpreter execution.
create function algo_race.matchmake(actor uuid, cmd jsonb)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,algo_race,pg_temp as $$
declare
  op text:=cmd->>'op'; n bigint; enabled_now boolean; quota traffic;
  mine queue; peer queue; token_count int; c text; pair uuid; busy boolean; chosen int; recent int[]; badge int;
begin
  select enabled into enabled_now from gate where singleton for update;
  n:=millis();
  insert into traffic values(actor,n/60000,1,(op='find')::int)
    on conflict(player,bucket) do update set calls=traffic.calls+1,
    searches=traffic.searches+excluded.searches returning * into quota;
  if (quota.calls>50 and (op<>'cancel' or quota.calls>51)) or (op='find' and quota.searches>5) then
    return '{"error":"slow"}';
  end if;

  -- Expire stale searches, and rescue a responsive partner on a declined
  -- or missed offer. An old acceptance can never apply to a new offer.
  delete from queue where room is null and
    (heartbeat<=n-18000 or (joined<=n-180000 and offer is null) or (deadline<=n and not accepted));
  delete from queue q using rooms r where r.code=q.room and r.ends+20000<=n;
  update queue q set offer=null,deadline=null,accepted=false
    where q.room is null and q.offer is not null and
    (q.deadline<=n or not exists(select 1 from queue p where p.offer=q.offer and p.player<>q.player));
  select * into mine from queue where player=actor;
  if mine.room is not null then
    return jsonb_build_object('phase','queue','state','matched','code',mine.room);
  end if;
  if op='cancel' then
    if mine.ticket is not null and mine.ticket is distinct from (cmd->>'ticket')::uuid then
      return '{"error":"stale"}';
    end if;
    delete from queue where player=actor;
    update queue set offer=null,deadline=null,accepted=false where offer=mine.offer;
    return '{"phase":"queue","state":"idle"}';
  end if;
  if enabled_now is not true then return '{"phase":"queue","state":"paused"}'; end if;
  if exists(select 1 from suspensions where player=actor and until_ms>n) then
    return '{"error":"suspended"}';
  end if;
  if op='find' and mine.player is null then
    perform prune();
    if (select count(*) from queue where room is null)>=24 then return '{"error":"capacity"}'; end if;
    insert into queue(player,track,level,minutes,joined,heartbeat)
    values(actor,cmd->>'track',(cmd->>'level')::int,(cmd->>'minutes')::int,n,n) returning * into mine;
  end if;
  if mine.player is null then return '{"phase":"queue","state":"idle"}'; end if;
  update queue set heartbeat=n where player=actor;

  -- Each two-seat offer reserves capacity before either user accepts.
  -- A rolling hour includes reservations so simultaneous starts stay bounded.
  if mine.offer is null then
    select count(distinct offer) into token_count from queue where room is null;
    busy:=token_count+(select count(*) from rooms where opened is not null and closed_at is null and ends+20000>n)>=3
       or token_count+(select count(*) from rooms where opened>n-3600000)>=24;
    if not busy and mine.joined>n-180000 then
      select * into peer from queue q
        where q.player<>actor and q.joined>n-180000 and q.room is null and q.offer is null and
          (q.track,q.level,q.minutes)=(mine.track,mine.level,mine.minutes)
          and not exists(select 1 from blocks b where
            (b.player=actor and b.target=q.player) or (b.player=q.player and b.target=actor))
        order by q.joined,q.ticket limit 1;
      if found then
        pair:=gen_random_uuid();
        update queue set offer=pair,deadline=n+25000
          where player in (actor,peer.player);
      end if;
    end if;
  elsif op='accept' and mine.offer=(cmd->>'offer')::uuid then
    update queue set accepted=true where player=actor;
    select * into peer from queue where offer=mine.offer and player<>actor and accepted;
    if found then
      c:=cmd->>'code';
      -- Bank v1 rotates three topics by seed. Avoid the most recent
      -- topic for both seats using only unexpired, already revealed rooms.
      select array_agg(last_topic) into recent from (
        select distinct on (s.player) r.seed%3 as last_topic
        from rooms r join seats s on s.code=r.code
        where s.player in (actor,peer.player) and r.opened is not null and r.starts<=n and r.expires>n
        order by s.player,r.opened desc
      ) history;
      chosen:=(cmd->>'seed')::int;
      while (chosen%3)=any(recent) loop chosen:=chosen+1; end loop;
      badge:=floor(random()*12)::int;
      insert into rooms(code,host,settings,seed,starts,ends,expires,locked,opened)
        values(c,actor,jsonb_build_object('casual',true,'track',mine.track,'version',1,
          'difficulty',mine.level,'minutes',mine.minutes,'topics',jsonb_build_array('conditions','loops','arrays')),
          chosen,n+6000,n+6000+mine.minutes*60000,n+5400000,true,n);
      insert into seats(code,player,seat,badge,ready) values
        (c,peer.player,1,badge,true),
        (c,actor,2,(badge+5)%12,true);
      update queue set room=c where offer=mine.offer;
      return jsonb_build_object('phase','queue','state','matched','code',c);
    end if;
  end if;
  select * into mine from queue where player=actor;
  return jsonb_build_object('phase','queue','state',case when mine.offer is null then 'waiting' else 'confirm' end,
    'ticket',mine.ticket,'track',mine.track,'minutes',mine.minutes,'level',mine.level,
    'now',n,'joined',mine.joined,'offer',mine.offer,'deadline',mine.deadline,
    'accepted',mine.accepted,'busy',coalesce(busy,false));
end $$;

-- Keep a single implementation of receipt ordering, judging, deadlines
-- and winner disclosure for both kinds of room.
alter function algo_race.step(uuid,jsonb) rename to room_step;
create function algo_race.step(actor uuid,cmd jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,algo_race,pg_temp as $$
declare
  op text:=cmd->>'op'; c text:=cmd->>'code'; result jsonb; opponent uuid;
  muted boolean; used int; current_room rooms;
begin
  if actor is null then return '{"error":"invalid"}'; end if;
  if op in ('find','pulse','accept','cancel') then
    return matchmake(actor,cmd);
  end if;
  select * into current_room from rooms where code=c;
  if current_room.opened is null then
    if op='block' then return '{"error":"missing"}'; end if;
    return room_step(actor,cmd);
  end if;
  -- Even a leaked match code is never an invitation. No player has
  -- hosting privileges. The block flag belongs to the caller.
  if op not in ('watch','leave','submit','verdict','react','report','block') or
    not exists(select 1 from seats s where s.code=c and s.player=actor and (not s.out or op='verdict')) then
    return '{"error":"missing"}';
  end if;
  select player into opponent from seats where code=c and player<>actor;
  if op='block' then
    perform 1 from gate for update;
    if (cmd->>'round')::int is distinct from current_room.round_no or not exists(
      select 1 from seats where code=c and player=opponent and seat=(cmd->>'seat')::int)
    then return '{"error":"invalid"}'; end if;
  end if;
  if op='react' and exists(select 1 from suspensions where player=actor and until_ms>millis())
    then return '{"error":"suspended"}'; end if;
  if op='submit' then
    perform pg_advisory_xact_lock(hashtext(actor::text));
    if (select count(*) from receipts where code=c and player=actor)>=12
      and not exists(select 1 from receipts where code=c and player=actor and ticket=cmd->>'ticket')
    then return '{"error":"attempts"}'; end if;
  end if;
  result:=room_step(actor,case when op='block' then jsonb_build_object('op','watch','code',c) else cmd end);
  if result ? 'error' then return result; end if;
  if op='block' then
    insert into blocks values(actor,opponent) on conflict do nothing;
    -- An older result can still be open in another tab during a new offer.
    update queue set offer=null,deadline=null,accepted=false
      where room is null and offer in (select offer from queue where player in (actor,opponent)
        and room is null group by offer having count(*)=2);
  end if;
  muted:=exists(select 1 from blocks where (player=actor and target=opponent) or (player=opponent and target=actor));
  if result->>'phase' in ('done','void') then
    update rooms set closed_at=millis() where code=c and closed_at is null;
    delete from queue where room=c;
  elsif op='leave' then
    delete from queue where room=c and player=actor;
  end if;
  select count(*) into used from receipts where code=c and player=actor;
  return result || jsonb_build_object('remaining',12-used,'roster',(
    select jsonb_agg(p || jsonb_build_object('host',false,
      'blocked',(p->>'seat')::int<>(result->>'me')::int and
        exists(select 1 from blocks where player=actor and target=opponent),
      'reaction',case when not muted or (p->>'seat')::int=(result->>'me')::int then p->>'reaction' end))
    from jsonb_array_elements(result->'roster') p));
end $$;
revoke all on all functions in schema algo_race from public,anon,authenticated,service_role;
grant execute on function algo_race.step(uuid,jsonb) to service_role;
-- The atomic body binds to the function OID. Rebind after renaming it.
create or replace function public.algo_race_step(actor uuid, cmd jsonb)
returns jsonb language sql security invoker set search_path = ''
begin atomic
  select algo_race.step($1, $2);
end;
commit;
