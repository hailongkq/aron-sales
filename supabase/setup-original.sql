-- ARON Sales: chạy 1 lần trong Supabase → SQL Editor → New query → Run
-- 1) Bảng dữ liệu (1 dòng 'main' chứa toàn bộ accounts + văn bản dạng JSON)
create table if not exists public.aron_store (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
-- 2) Danh sách người được phép: role = 'edit' (sửa) hoặc 'view' (chỉ xem)
create table if not exists public.aron_members (
  email text primary key,
  role text not null default 'view' check (role in ('edit','view'))
);
alter table public.aron_store enable row level security;
alter table public.aron_members enable row level security;

create or replace function public.aron_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.aron_members where email = lower(auth.jwt()->>'email')
$$;

drop policy if exists "members read own row" on public.aron_members;
create policy "members read own row" on public.aron_members for select to authenticated
  using (email = lower(auth.jwt()->>'email'));

drop policy if exists "members read store" on public.aron_store;
create policy "members read store" on public.aron_store for select to authenticated
  using (public.aron_role() in ('edit','view'));
drop policy if exists "editors insert store" on public.aron_store;
create policy "editors insert store" on public.aron_store for insert to authenticated
  with check (public.aron_role() = 'edit');
drop policy if exists "editors update store" on public.aron_store;
create policy "editors update store" on public.aron_store for update to authenticated
  using (public.aron_role() = 'edit') with check (public.aron_role() = 'edit');

-- 3) Thêm email của anh (quyền sửa). Thêm người khác: copy dòng này, đổi email/role.
-- insert into public.aron_members(email, role) values ('email-cua-anh@gmail.com','edit');
