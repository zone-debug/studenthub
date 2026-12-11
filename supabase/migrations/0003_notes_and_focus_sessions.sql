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
