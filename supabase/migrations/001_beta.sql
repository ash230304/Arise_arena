begin;
create table public.profiles(id uuid primary key references auth.users on delete cascade, practice jsonb not null default '{}',created_at timestamptz default now(),updated_at timestamptz default now());
create table public.admins(user_id uuid primary key references auth.users on delete cascade,created_at timestamptz default now());
create table public.beta_invites(id uuid primary key default gen_random_uuid(),email text unique not null check(email=lower(email)),created_at timestamptz default now());
create table public.topics(id uuid primary key default gen_random_uuid(),title text unique not null,created_at timestamptz default now());
create table public.problems(id uuid primary key default gen_random_uuid(),slug text unique not null,topic_id uuid not null references public.topics,title text not null,task text not null,why text not null,trap text not null,created_at timestamptz default now(),updated_at timestamptz default now());
create index problems_topic on public.problems(topic_id);
create table public.problem_examples(id uuid primary key default gen_random_uuid(),problem_id uuid references public.problems on delete cascade,example jsonb not null,unique(problem_id,example));
create table public.problem_test_cases(id uuid primary key default gen_random_uuid(),problem_id uuid references public.problems on delete cascade,test jsonb not null,unique(problem_id,test));
create table public.execution_usage(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,run_day date default (now() at time zone 'utc')::date,runs int not null,unique(user_id,run_day));
create table public.submissions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,problem_id uuid not null references public.problems,source_text text not null,passed boolean not null,created_at timestamptz default now());
create index submissions_history on public.submissions(user_id,created_at desc);
create table public.xp_transactions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users on delete cascade,problem_id uuid not null references public.problems,amount integer not null check(amount between 1 and 100),created_at timestamptz default now(),unique(user_id,problem_id));
create function public.reserve_run(learner uuid,cap integer) returns boolean language plpgsql set search_path='' as $$
begin
 if cap is null or cap<1 then return false; end if;
 insert into public.execution_usage as u(user_id,runs) values(learner,1)
 on conflict(user_id,run_day) do update set runs=u.runs+1 where u.runs<cap;
 return found;
end $$;
create function public.record_result(learner uuid,exercise text,source_text text,accepted boolean,points int) returns void language plpgsql set search_path='' as $$
declare ex uuid;
begin
 select id into strict ex from public.problems where slug=exercise;
 insert into public.submissions(user_id,problem_id,source_text,passed) values(learner,ex,source_text,accepted);
 if accepted then
 insert into public.xp_transactions(user_id,problem_id,amount) values(learner,ex,points) on conflict do nothing;
 end if;
end $$;
do $$
declare t text;
begin
 foreach t in array array['profiles','admins','beta_invites','topics','problems','problem_examples','problem_test_cases','execution_usage','submissions','xp_transactions'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
revoke all on function public.reserve_run(uuid,int), public.record_result(uuid,text,text,boolean,int) from public,anon,authenticated;
grant execute on function public.reserve_run(uuid,int), public.record_result(uuid,text,text,boolean,int) to service_role;
commit;
