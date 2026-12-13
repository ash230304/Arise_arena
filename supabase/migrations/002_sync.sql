-- Zero denotes an account with no profile. Writes compare and increment revision.
alter table public.profiles add column if not exists revision integer not null default 1 check (revision > 0);
