-- Run once in the Supabase SQL editor or apply with supabase db push.
begin;
create schema if not exists algo_private;
revoke all on schema algo_private from public, anon, authenticated;

create table algo_private.profiles (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0
);
create table algo_private.items (
  owner uuid references algo_private.profiles(owner) on delete cascade,
  key text not null check(length(key) between 1 and 250),
  value text, -- null is a tombstone, so disconnected devices see removals
  revision bigint not null,
  primary key (owner, key)
);
create index items_changes on algo_private.items(owner,revision);
create table algo_private.jobs (
  owner uuid references auth.users(id) on delete cascade,
  ticket uuid not null,
  provider text not null check(provider in ('groq','gemini')),
  queued timestamptz not null default now(),
  started timestamptz,
  finished timestamptz,
  primary key(owner,ticket)
);
create index jobs_usage on algo_private.jobs(owner,started);
alter table algo_private.profiles enable row level security;
alter table algo_private.items enable row level security;
alter table algo_private.jobs enable row level security;
revoke all on all tables in schema algo_private from public, anon, authenticated;

-- Only the RPCs below can access the tables. The caller must match the
-- browser profile even if the active session changes in another tab.
create or replace function public.algo_pull(profile_id uuid, since_revision bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); current_rev bigint;
begin
  if u is null or profile_id is distinct from u then raise exception 'Wrong account'; end if;
  select coalesce((select revision from algo_private.profiles where owner=u),0) into current_rev;
  if since_revision < 0 or since_revision > current_rev then raise exception 'Invalid revision'; end if;
  return jsonb_build_object('revision',current_rev,'changes',coalesce((
    select jsonb_object_agg(key,value) from algo_private.items where owner=u and revision>since_revision
  ),'{}'::jsonb));
end $$;

create or replace function public.algo_save(profile_id uuid, expected_revision bigint, changes jsonb)
returns bigint language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); current_rev bigint;
begin
  if u is null or profile_id is distinct from u then raise exception 'Wrong account'; end if;
  if jsonb_typeof(changes) is distinct from 'object' or octet_length(changes::text)>16777216 then
    raise exception 'Invalid batch';
  end if;
  if exists(select 1 from jsonb_each(changes) where
    key !~ '^(algo\.(learn\.|challenges\.v1\.|private\.)|collection\.|passed\.|attempt\.|conflict\.)'
    or jsonb_typeof(value) not in ('string','null')) then raise exception 'Invalid item'; end if;
  insert into algo_private.profiles(owner) values(u) on conflict do nothing;
  select revision into current_rev from algo_private.profiles where owner=u for update;
  if current_rev is distinct from expected_revision then return -1; end if;
  if changes='{}'::jsonb then return current_rev; end if;
  update algo_private.profiles set revision=revision+1 where owner=u returning revision into current_rev;
  insert into algo_private.items(owner,key,value,revision)
    select u,key,value,current_rev from jsonb_each_text(changes)
    on conflict(owner,key) do update set value=excluded.value,revision=excluded.revision;
  return current_rev;
end $$;

-- Count provider calls (including retries), never prompts or generated code.
create or replace function public.algo_usage()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('used', count(*), 'limit', 20)
  from algo_private.jobs where owner=auth.uid()
    and started >= date_trunc('day',now(),'UTC')
$$;

-- Per-account FIFO shared by all Vercel instances. Tickets are random,
-- issued inside the API handler, and never returned to the browser.
create or replace function public.algo_job(job_id uuid, model_provider text, finish boolean default false)
returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); usage jsonb;
begin
  if u is null then raise exception 'Sign in required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,42));
  if finish then
    update algo_private.jobs set finished=now() where owner=u and ticket=job_id;
    return 'finished';
  end if;
  delete from algo_private.jobs where owner=u and
    (queued < now()-interval '30 days' or (started is null and queued < now()-interval '15 seconds'));
  usage := public.algo_usage();
  if (usage->>'used')::int >= (usage->>'limit')::int then return 'quota'; end if;
  if exists(select 1 from algo_private.jobs where owner=u and ticket=job_id and (started is not null or finished is not null)) then return 'expired'; end if;
  if (select count(*) from algo_private.jobs where owner=u and ticket<>job_id and started is null and finished is null)>=3 then return 'busy'; end if;
  insert into algo_private.jobs(owner,ticket,provider) values(u,job_id,model_provider) on conflict do nothing;
  if exists(select 1 from algo_private.jobs where owner=u and started>now()-interval '60 seconds' and finished is null)
    or job_id is distinct from (select ticket from algo_private.jobs where owner=u and started is null and finished is null order by queued,ticket limit 1)
    then return 'queued'; end if;
  update algo_private.jobs set started=now() where owner=u and ticket=job_id;
  return 'ready';
end $$;

revoke all on function public.algo_pull(uuid,bigint), public.algo_save(uuid,bigint,jsonb), public.algo_usage(), public.algo_job(uuid,text,boolean) from public, anon, authenticated;
grant execute on function public.algo_pull(uuid,bigint), public.algo_save(uuid,bigint,jsonb), public.algo_usage(), public.algo_job(uuid,text,boolean) to authenticated;
commit;
