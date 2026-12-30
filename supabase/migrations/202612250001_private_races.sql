-- Prototype only. No client role can read seats, seeds or the receipt log.
begin;
create schema algo_race;
revoke all on schema algo_race from public, anon, authenticated;
create table algo_race.rooms(
 code text primary key, host uuid not null, settings jsonb not null,
 seed integer not null, round_no integer not null default 1,
 locked boolean not null default false, starts bigint, ends bigint,
 expires bigint not null, voided boolean not null default false
);
create table algo_race.seats(
 code text references algo_race.rooms on delete cascade, player uuid not null,
 seat int not null, badge int not null, ready boolean default false, again boolean default false,
 out boolean default false, left_round int, banned boolean default false,
 reaction text, reacted bigint, primary key(code,player),unique(code,seat)
);
create table algo_race.receipts(
 code text, player uuid, round_no int, ticket text, received bigint not null,
 verdict text, example int, divergence int,
 primary key(code,player,round_no,ticket),
 foreign key(code,player) references algo_race.seats on delete cascade
);
create table algo_race.reports(
 code text, round_no int, reporter uuid, reported uuid, reason text, created bigint,
 primary key(code,round_no,reporter,reported)
);
create table algo_race.usage(player uuid, bucket bigint, calls int, creates int, primary key(player,bucket));
alter table algo_race.rooms enable row level security;
alter table algo_race.seats enable row level security;
alter table algo_race.receipts enable row level security;
alter table algo_race.reports enable row level security;
alter table algo_race.usage enable row level security;
revoke all on all tables in schema algo_race from public,anon,authenticated,service_role;
create function algo_race.millis() returns bigint language sql volatile as
$$select floor(extract(epoch from clock_timestamp())*1000)::bigint$$;

-- Only the trusted handler calls this after authenticating the account.
-- Lock a single room for state changes, never for interpreter execution.
create function algo_race.step(actor uuid, cmd jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog,algo_race,pg_temp as $$
declare
 op text:=cmd->>'op'; c text:=cmd->>'code'; k text:=cmd->>'ticket';
 n bigint:=millis(); r rooms; me seats; target seats; rec receipts; quota usage;
 seq int; winner bigint; wait_at bigint; pending boolean; done boolean; claimed boolean:=false;
 phase text; roster jsonb; total int;
begin
 if actor is null or c is null or c !~ '^[A-F0-9]{12}$' then return '{"error":"invalid"}';end if;
 if op<>'verdict' then
 insert into usage values(actor,n/60000,1,(op='create')::int)
 on conflict(player,bucket) do update set calls=usage.calls+1,creates=usage.creates+excluded.creates returning * into quota;
 if quota.calls>150 or quota.creates>6 then return '{"error":"slow"}';end if;
 end if;
 if op='create' then
 delete from rooms where expires<n;
 delete from usage where bucket<n/60000-2;
 delete from reports where created<n-2592000000;
 insert into rooms(code,host,settings,seed,expires) values(c,actor,cmd->'settings',(cmd->>'seed')::int,n+900000);
 insert into seats(code,player,seat,badge) values(c,actor,1,(cmd->>'badge')::int);
 end if;
 select * into r from rooms where code=c for update;
 n:=millis();
 if r.code is null or n>=r.expires then return '{"error":"missing"}';end if;
 select * into me from seats where code=c and player=actor;
 if me.banned then return '{"error":"missing"}';end if;
 if op='join' and (me.player is null or me.out) then
 if r.locked or r.starts is not null then return '{"error":"closed"}';end if;
 select count(*) into total from seats where code=c and not out;
 if total>=6 then return '{"error":"full"}';end if;
 select coalesce(max(seat),0)+1 into seq from seats where code=c;
 insert into seats(code,player,seat,badge) values(c,actor,seq,(cmd->>'badge')::int)
 on conflict(code,player) do update set out=false,left_round=null,ready=false,badge=excluded.badge returning * into me;
 end if;
 if me.player is null then return '{"error":"missing"}';end if;
 if op not in ('create','join','watch') and (cmd->>'round')::int is distinct from r.round_no then return '{"error":"stale"}';end if;
 if me.out and op<>'verdict' then return '{"error":"closed"}';end if;
 if op in ('remove','lock','start') and r.host<>actor then return '{"error":"host"}';end if;
 if op in ('remove','lock','ready','start') and r.starts is not null then return '{"error":"closed"}';end if;
 if op in ('report','remove') then
 select * into target from seats where code=c and seat=(cmd->>'seat')::int;
 if target.player is null or target.player=actor then return '{"error":"invalid"}';end if;
 if op='report' then
 insert into reports values(c,r.round_no,actor,target.player,cmd->>'reason',n) on conflict do nothing;
 else
 update seats set banned=true,out=true,ready=false where code=c and player=target.player;
 end if;
 elsif op='ready' then
 update seats set ready=(cmd->>'value')::boolean where code=c and player=actor;
 elsif op='lock' then
 update rooms set locked=(cmd->>'value')::boolean where code=c;
 elsif op='start' then
 if (select count(*) from seats where code=c and not out)<2 or exists(select 1 from seats where code=c and not out and not ready) then return '{"error":"ready"}'; end if;
 update rooms set starts=n+6000,ends=n+6000+(settings->>'minutes')::int*60000,locked=true,expires=n+5400000 where code=c;
 elsif op='leave' then
 update seats set out=true,left_round=case when r.starts is not null then r.round_no end,ready=false where code=c and player=actor;
 if actor=r.host then
 select * into target from seats where code=c and not out order by seat limit 1;
 if target.player is not null then update rooms set host=target.player where code=c;
 else update rooms set locked=true where code=c;end if;
 end if;
 elsif op='react' then
 if me.reacted>n-4000 then return '{"error":"slow"}';end if;
 update seats set reaction=cmd->>'reaction',reacted=n where code=c and player=actor;
 end if;
 select * into r from rooms where code=c;
 if exists(select 1 from receipts where code=c and round_no=r.round_no and verdict is null and received<=n-20000) then
 update rooms set voided=true where code=c returning * into r;
 end if;
 if op in ('submit','verdict') then
 select * into rec from receipts where code=c and player=actor and round_no=r.round_no and ticket=k;
 if op='submit' and rec.ticket is null then
 if r.voided or me.out or r.starts is null or n<r.starts or n>=r.ends then return '{"error":"closed"}';end if;
 if exists(select 1 from receipts where code=c and player=actor and round_no=r.round_no and (verdict is null or verdict='ok')) then return '{"error":"busy"}';end if;
 if exists(select 1 from receipts where code=c and player=actor and round_no=r.round_no and received>n-3000) then return '{"error":"slow"}';end if;
 insert into receipts(code,player,round_no,ticket,received) values(c,actor,r.round_no,k,n) returning * into rec;
 claimed:=true;
 elsif op='verdict' and rec.ticket is not null and rec.verdict is null and not r.voided then
 update receipts set verdict=cmd->>'verdict',example=(cmd->>'example')::int,divergence=(cmd->>'divergence')::int where code=c and player=actor and round_no=r.round_no and ticket=k returning * into rec;
 if rec.verdict='fault' then update rooms set voided=true where code=c returning * into r;end if;
 end if;
 end if;
 select min(received) filter(where verdict='ok'), min(received) filter(where verdict is null)
 into winner,wait_at from receipts where code=c and round_no=r.round_no;
 pending:=wait_at is not null;
 -- Allow the full tie window, including receipts still being evaluated.
 if pending and wait_at<=winner+250 then winner:=null;end if;
 done:=r.starts is not null and n>=r.starts and not pending and
 (n>=r.ends or not exists(select 1 from seats p where p.code=c and not p.out and not exists(
 select 1 from receipts s where s.code=c and s.player=p.player and s.round_no=r.round_no and s.verdict='ok')));
 if r.voided or (not done and n<=winner+250) then winner:=null;end if;
 if op='rematch' then
 if not(done or r.voided) then return '{"error":"closed"}';end if;
 -- Keep personal practice open until everyone opts into a rematch.
 update seats set again=(cmd->>'value')::boolean where code=c and player=actor;
 end if;
 if op in ('leave','rematch') and (done or r.voided) and exists(select 1 from seats where code=c and not out)
 and not exists(select 1 from seats where code=c and not out and not again) then
 update rooms set round_no=round_no+1,starts=null,ends=null,voided=false,locked=true,expires=n+900000 where code=c returning * into r;
 update seats set ready=false,again=false,reacted=null where code=c;
 winner:=null;done:=false;
 end if;
 phase:=case when r.voided then 'void' when done then 'done' when r.starts is null then 'lobby'
 when n<r.starts then 'countdown' when n>=r.ends then 'judging' else 'running' end;
 select jsonb_agg(jsonb_build_object('seat',p.seat,'badge',p.badge,'host',p.player=r.host,'ready',p.ready,'again',p.again,
 'state',case when v.verdict='ok' then 'finished' when p.out then 'left' when v.ticket is not null and v.verdict is null then 'submitted'
 when r.starts is null then 'waiting' else 'solving' end,
 'time',case when v.verdict='ok' and not r.voided then v.received-r.starts end,
 'winner',coalesce(v.verdict='ok' and v.received<=winner+250,false),
 'reaction',case when p.reacted>n-6000 then p.reaction end) order by p.seat)
 into roster from seats p left join lateral(select * from receipts s where s.code=c and s.player=p.player and s.round_no=r.round_no order by received desc limit 1) v on true
 where p.code=c and not p.banned and (not p.out or p.left_round=r.round_no);
 if rec.ticket is null then select * into rec from receipts where code=c and player=actor and round_no=r.round_no order by received desc limit 1;end if;
 return jsonb_build_object('code',c,'settings',r.settings,'seed',r.seed,'now',n,'round',r.round_no,'phase',phase,
 'starts',r.starts,'ends',r.ends,'expires',r.expires,'locked',r.locked,'me',me.seat,'roster',coalesce(roster,'[]'),
 'claimed',claimed,'receipt',case when rec.ticket is not null then jsonb_build_object('ticket',rec.ticket,'at',rec.received,'verdict',rec.verdict,'example',rec.example,'divergence',rec.divergence) end);
end$$;
revoke all on all functions in schema algo_race from public,anon,authenticated,service_role;

-- Match the account API convention. The exposed wrapper has no elevated
-- privileges. Only the trusted server can enter the private schema.
create function public.algo_race_step(actor uuid, cmd jsonb)
returns jsonb language sql security invoker set search_path = ''
begin atomic
  select algo_race.step($1, $2);
end;
revoke all on function public.algo_race_step(uuid,jsonb) from public,anon,authenticated;
grant usage on schema algo_race to service_role;
grant execute on function public.algo_race_step(uuid,jsonb),algo_race.step(uuid,jsonb) to service_role;
commit;