-- StudentHub Phase 2: Initial user profiles schema & Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL. Safe to run in the Supabase SQL Editor
-- or via `supabase db push` (non-destructive and idempotent).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  institution text,
  major text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update on table public.profiles to authenticated;

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();


-- StudentHub Phase 3: Courses & Assignments schema with Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL. Non-destructive and idempotent.

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null,
  title text not null,
  instructor text,
  term text,
  color text not null default 'indigo',
  credits numeric(3,1),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_user_id_created_at_idx
  on public.courses (user_id, created_at desc);

grant select, insert, update, delete on table public.courses to authenticated;

alter table public.courses enable row level security;

drop policy if exists "Users can view own courses" on public.courses;
create policy "Users can view own courses"
  on public.courses
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own courses" on public.courses;
create policy "Users can insert own courses"
  on public.courses
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own courses" on public.courses;
create policy "Users can update own courses"
  on public.courses
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own courses" on public.courses;
create policy "Users can delete own courses"
  on public.courses
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at
  before update on public.courses
  for each row
  execute function public.set_updated_at();

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid references public.courses (id) on delete set null,
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists assignments_user_status_due_idx
  on public.assignments (user_id, status, due_at);

create index if not exists assignments_course_id_idx
  on public.assignments (course_id);

grant select, insert, update, delete on table public.assignments to authenticated;

alter table public.assignments enable row level security;

drop policy if exists "Users can view own assignments" on public.assignments;
create policy "Users can view own assignments"
  on public.assignments
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own assignments" on public.assignments;
create policy "Users can insert own assignments"
  on public.assignments
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own assignments" on public.assignments;
create policy "Users can update own assignments"
  on public.assignments
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own assignments" on public.assignments;
create policy "Users can delete own assignments"
  on public.assignments
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists assignments_set_updated_at on public.assignments;
create trigger assignments_set_updated_at
  before update on public.assignments
  for each row
  execute function public.set_updated_at();


-- StudentHub Phase 4: Notes & Focus Sessions schema with Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL. Non-destructive and idempotent.

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid references public.courses (id) on delete set null,
  title text not null,
  content text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notes_user_pinned_updated_idx
  on public.notes (user_id, pinned desc, updated_at desc);

create index if not exists notes_course_id_idx
  on public.notes (course_id);

grant select, insert, update, delete on table public.notes to authenticated;

alter table public.notes enable row level security;

drop policy if exists "Users can view own notes" on public.notes;
create policy "Users can view own notes"
  on public.notes
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own notes" on public.notes;
create policy "Users can insert own notes"
  on public.notes
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own notes" on public.notes;
create policy "Users can update own notes"
  on public.notes
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own notes" on public.notes;
create policy "Users can delete own notes"
  on public.notes
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
  before update on public.notes
  for each row
  execute function public.set_updated_at();

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid references public.courses (id) on delete set null,
  label text,
  duration_minutes integer not null check (duration_minutes > 0 and duration_minutes <= 240),
  mode text not null default 'focus' check (mode in ('focus', 'short_break', 'long_break')),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists focus_sessions_user_completed_idx
  on public.focus_sessions (user_id, completed_at desc);

create index if not exists focus_sessions_course_id_idx
  on public.focus_sessions (course_id);

grant select, insert, delete on table public.focus_sessions to authenticated;

alter table public.focus_sessions enable row level security;

drop policy if exists "Users can view own focus sessions" on public.focus_sessions;
create policy "Users can view own focus sessions"
  on public.focus_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own focus sessions" on public.focus_sessions;
create policy "Users can insert own focus sessions"
  on public.focus_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own focus sessions" on public.focus_sessions;
create policy "Users can delete own focus sessions"
  on public.focus_sessions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);


-- StudentHub Phase 6: Student Expenses & Monthly Budget schema with RLS
-- Compatible with Supabase PostgreSQL. Non-destructive and idempotent.

alter table public.profiles
  add column if not exists monthly_budget numeric(10,2),
  add column if not exists currency text not null default 'MYR';

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  amount numeric(10,2) not null check (amount > 0),
  category text not null default 'food' check (
    category in ('food', 'transport', 'books', 'housing', 'subscriptions', 'other')
  ),
  spent_on date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists expenses_user_spent_on_idx
  on public.expenses (user_id, spent_on desc, created_at desc);

grant select, insert, update, delete on table public.expenses to authenticated;

alter table public.expenses enable row level security;

drop policy if exists "Users can view own expenses" on public.expenses;
create policy "Users can view own expenses"
  on public.expenses
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own expenses" on public.expenses;
create policy "Users can insert own expenses"
  on public.expenses
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own expenses" on public.expenses;
create policy "Users can update own expenses"
  on public.expenses
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own expenses" on public.expenses;
create policy "Users can delete own expenses"
  on public.expenses
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists expenses_set_updated_at on public.expenses;
create trigger expenses_set_updated_at
  before update on public.expenses
  for each row
  execute function public.set_updated_at();

