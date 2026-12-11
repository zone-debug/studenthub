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
