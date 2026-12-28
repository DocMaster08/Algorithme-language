-- Apply after both account and community migrations. PostgreSQL 15+.
begin;
revoke all on schema algo_private from public, anon, authenticated;
revoke all on all tables in schema algo_private from public, anon, authenticated;
alter function public.algo_pull(uuid, bigint) set schema algo_private;
alter function public.algo_save(uuid, bigint, jsonb) set schema algo_private;
alter function public.algo_usage() set schema algo_private;
alter function public.algo_job(uuid, text, boolean) set schema algo_private;
alter function public.algo_community_list(text, integer) set schema algo_private;
alter function public.algo_community_get(uuid, boolean) set schema algo_private;
alter function public.algo_community_submit(jsonb) set schema algo_private;
alter function public.algo_community_decide(uuid, text, text) set schema algo_private;
alter function public.algo_community_report(text, text, text) set schema algo_private;
alter function public.algo_community_resolve(uuid) set schema algo_private;

-- Keep the original per-user lock, queue and 20 calls/day. Serialize admission
-- across accounts. Aggregates survive account deletion and hold no identifiers.
create table algo_private.daily_calls (
  day date primary key, calls integer not null check (calls >= 0)
);
alter table algo_private.daily_calls enable row level security;
revoke all on algo_private.daily_calls from public, anon, authenticated;
insert into algo_private.daily_calls
  select (started at time zone 'UTC')::date, count(*)
  from algo_private.jobs where started >= date_trunc('day',now(),'UTC') group by 1;

create function algo_private.reserve_call(job_id uuid, model_provider text, finish boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare today date := (clock_timestamp() at time zone 'UTC')::date;
  outcome text; used integer;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if finish then return algo_private.algo_job(job_id,model_provider,true); end if;
  insert into algo_private.daily_calls values(today,0) on conflict do nothing;
  select calls into used from algo_private.daily_calls where day=today for update;
  if used >= 200 then return 'quota'; end if;
  outcome := algo_private.algo_job(job_id,model_provider,false);
  if outcome='ready' then
    update algo_private.daily_calls set calls=calls+1 where day=today;
    delete from algo_private.daily_calls where day<today-30;
    delete from algo_private.jobs where queued<now()-interval '30 days';
  end if;
  return outcome;
end $$;

-- Pre-bind each reference at definition time. Callers need EXECUTE on the
-- specific routine but no schema USAGE, table privileges or exposed definers.
revoke all on all functions in schema algo_private from public, anon, authenticated;
create function public.algo_pull(profile_id uuid, since_revision bigint)
returns jsonb language sql stable security invoker set search_path = ''
begin atomic
  select algo_private.algo_pull($1, $2);
end;
revoke all on function public.algo_pull(uuid, bigint) from public, anon, authenticated;
grant execute on function public.algo_pull(uuid, bigint), algo_private.algo_pull(uuid, bigint) to authenticated;

create function public.algo_save(profile_id uuid, expected_revision bigint, changes jsonb)
returns bigint language sql security invoker set search_path = ''
begin atomic
  select algo_private.algo_save($1, $2, $3);
end;
revoke all on function public.algo_save(uuid, bigint, jsonb) from public, anon, authenticated;
grant execute on function public.algo_save(uuid, bigint, jsonb), algo_private.algo_save(uuid, bigint, jsonb) to authenticated;

create function public.algo_usage()
returns jsonb language sql stable security invoker set search_path = ''
begin atomic
  select algo_private.algo_usage() || jsonb_build_object('sharedQuota',true);
end;
revoke all on function public.algo_usage() from public, anon, authenticated;
grant execute on function public.algo_usage(), algo_private.algo_usage() to authenticated;

create function public.algo_job(job_id uuid, model_provider text, finish boolean default false)
returns text language sql security invoker set search_path = ''
begin atomic
  select algo_private.reserve_call($1, $2, $3);
end;
revoke all on function public.algo_job(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.algo_job(uuid, text, boolean), algo_private.reserve_call(uuid, text, boolean) to authenticated;

create function public.algo_community_list(section text, skip_count integer default 0)
returns jsonb language sql stable security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_list($1, $2);
end;
revoke all on function public.algo_community_list(text, integer) from public, anon, authenticated;
grant execute on function public.algo_community_list(text, integer), algo_private.algo_community_list(text, integer) to anon, authenticated;

create function public.algo_community_get(item_id uuid, review boolean default false)
returns jsonb language sql stable security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_get($1, $2);
end;
revoke all on function public.algo_community_get(uuid, boolean) from public, anon, authenticated;
grant execute on function public.algo_community_get(uuid, boolean), algo_private.algo_community_get(uuid, boolean) to anon, authenticated;

create function public.algo_community_submit(candidate jsonb)
returns uuid language sql security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_submit($1);
end;
revoke all on function public.algo_community_submit(jsonb) from public, anon, authenticated;
grant execute on function public.algo_community_submit(jsonb), algo_private.algo_community_submit(jsonb) to authenticated;

create function public.algo_community_decide(item_id uuid, decision text, feedback text default '')
returns void language sql security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_decide($1, $2, $3);
end;
revoke all on function public.algo_community_decide(uuid, text, text) from public, anon, authenticated;
grant execute on function public.algo_community_decide(uuid, text, text), algo_private.algo_community_decide(uuid, text, text) to authenticated;

create function public.algo_community_report(level text, challenge_id text, explanation text)
returns void language sql security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_report($1, $2, $3);
end;
revoke all on function public.algo_community_report(text, text, text) from public, anon, authenticated;
grant execute on function public.algo_community_report(text, text, text), algo_private.algo_community_report(text, text, text) to authenticated;

create function public.algo_community_resolve(report_id uuid)
returns void language sql security invoker set search_path = ''
begin atomic
  select algo_private.algo_community_resolve($1);
end;
revoke all on function public.algo_community_resolve(uuid) from public, anon, authenticated;
grant execute on function public.algo_community_resolve(uuid), algo_private.algo_community_resolve(uuid) to authenticated;

create function public.algo_reserve(job_id uuid, model_provider text, finish boolean default false)
returns text language sql security invoker set search_path = ''
begin atomic
  select algo_private.reserve_call($1, $2, $3);
end;
revoke all on function public.algo_reserve(uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.algo_reserve(uuid, text, boolean), algo_private.reserve_call(uuid, text, boolean) to authenticated;
-- A verified operator reviews requests before deleting any identity.
create table algo_private.erasure_requests (
  owner uuid primary key references auth.users(id) on delete cascade,
  requested timestamptz not null default now()
);
alter table algo_private.erasure_requests enable row level security;
revoke all on algo_private.erasure_requests from public, anon, authenticated;

create function algo_private.erasure(profile_id uuid, action text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or auth.uid() is distinct from profile_id then raise exception 'Wrong account'; end if;
  if action='request' then
    insert into algo_private.erasure_requests(owner) values(profile_id) on conflict do nothing;
  elsif action='cancel' then
    delete from algo_private.erasure_requests where owner=profile_id;
  elsif action is distinct from 'status' then raise exception 'Invalid action';
  end if;
  return exists(select from algo_private.erasure_requests where owner=profile_id);
end $$;

create function public.algo_erasure(profile_id uuid, action text)
returns boolean language sql security invoker set search_path = ''
begin atomic
  select algo_private.erasure($1,$2);
end;
revoke all on function public.algo_erasure(uuid,text), algo_private.erasure(uuid,text) from public, anon, authenticated;
grant execute on function public.algo_erasure(uuid,text), algo_private.erasure(uuid,text) to authenticated;
notify pgrst, 'reload schema';
commit;
