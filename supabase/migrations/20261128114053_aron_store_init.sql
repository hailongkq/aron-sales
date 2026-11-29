create table if not exists public.aron_store (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.aron_members (
  email text primary key,
  role text not null default 'view' check (role in ('edit','view'))
);
alter table public.aron_store enable row level security;
alter table public.aron_members enable row level security;

create or replace function public.aron_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.aron_members where email = lower((select auth.jwt())->>'email')
$$;
revoke execute on function public.aron_role() from anon;

create policy "members read own row" on public.aron_members for select to authenticated
  using (email = lower((select auth.jwt())->>'email'));
create policy "members read store" on public.aron_store for select to authenticated
  using ((select public.aron_role()) in ('edit','view'));
create policy "editors insert store" on public.aron_store for insert to authenticated
  with check ((select public.aron_role()) = 'edit');
create policy "editors update store" on public.aron_store for update to authenticated
  using ((select public.aron_role()) = 'edit') with check ((select public.aron_role()) = 'edit');

insert into public.aron_members(email, role) values ('longkqh@aron.com.vn','edit')
  on conflict (email) do update set role = excluded.role;
