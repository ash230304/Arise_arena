#!/bin/bash
set -eu
d=$(mktemp -d)
initdb -D "$d/db" -A trust >/dev/null
pg_ctl -D "$d/db" -l "$d/log" -o "-k $d -h ''" start
trap 'pg_ctl -D "$d/db" stop; rm -rf "$d"' EXIT
psql -h "$d" -d postgres -v ON_ERROR_STOP=1 -q <<'SQL'
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('00000000-0000-0000-0000-000000000001');
\i supabase/migrations/001_beta.sql
\i supabase/migrations/002_sync.sql
\i supabase/seed.sql
set role service_role;
do $$
declare u uuid='00000000-0000-0000-0000-000000000001';
begin
assert (select count(*) from public.problems)=50;
assert (select count(*) from public.problem_test_cases)=140;
assert public.reserve_run(u,1);
assert not public.reserve_run(u,1);
perform public.record_result(u,'two-sum','x',true,15);
perform public.record_result(u,'two-sum','x',true,15);
assert (select sum(amount) from public.xp_transactions)=15;
end $$;
set role authenticated;
do $$ begin
begin perform * from public.problem_test_cases;raise exception 'data leak';exception when insufficient_privilege then null;end;
begin delete from public.xp_transactions;raise exception 'xp writable';exception when insufficient_privilege then null;end;
begin perform public.reserve_run(gen_random_uuid(),100);raise exception 'rpc accessible';exception when insufficient_privilege then null;end;
end $$;
SQL
