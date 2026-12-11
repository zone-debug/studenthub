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
