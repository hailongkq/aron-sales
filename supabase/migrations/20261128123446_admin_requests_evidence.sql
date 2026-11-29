alter table public.aron_members add column if not exists name text, add column if not exists is_admin boolean not null default false, add column if not exists created_at timestamptz not null default now();

create or replace function public.aron_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.aron_members where email = lower((select auth.jwt())->>'email')), false)
$$;
revoke execute on function public.aron_is_admin() from public, anon;
grant execute on function public.aron_is_admin() to authenticated;

create policy "admins read members" on public.aron_members for select to authenticated using ((select public.aron_is_admin()));
create policy "admins add members" on public.aron_members for insert to authenticated with check ((select public.aron_is_admin()));
create policy "admins edit members" on public.aron_members for update to authenticated using ((select public.aron_is_admin())) with check ((select public.aron_is_admin()));
create policy "admins remove members" on public.aron_members for delete to authenticated using ((select public.aron_is_admin()) and email <> lower((select auth.jwt())->>'email'));

create table if not exists public.aron_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text not null, phone text, note text,
  status text not null default 'new' check (status in ('new','approved','rejected')),
  notified boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.aron_requests enable row level security;
create policy "admins read requests" on public.aron_requests for select to authenticated using ((select public.aron_is_admin()));
create policy "admins update requests" on public.aron_requests for update to authenticated using ((select public.aron_is_admin())) with check ((select public.aron_is_admin()));
create policy "admins delete requests" on public.aron_requests for delete to authenticated using ((select public.aron_is_admin()));

create or replace function public.submit_access_request(p_name text, p_email text, p_phone text, p_note text)
returns text language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email));
begin
  if coalesce(length(trim(p_name)),0) < 2 or length(p_name) > 120 then raise exception 'Tên không hợp lệ'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 200 then raise exception 'Email không hợp lệ'; end if;
  if length(coalesce(p_phone,'')) > 30 or length(coalesce(p_note,'')) > 500 then raise exception 'Thông tin quá dài'; end if;
  if exists (select 1 from public.aron_members where email = e) then return 'member'; end if;
  if exists (select 1 from public.aron_requests where email = e and status = 'new' and created_at > now() - interval '1 day') then return 'pending'; end if;
  if (select count(*) from public.aron_requests where created_at > now() - interval '1 hour') > 20 then raise exception 'Hệ thống đang bận, thử lại sau'; end if;
  insert into public.aron_requests(name, email, phone, note) values (trim(p_name), e, nullif(trim(p_phone),''), nullif(trim(p_note),''));
  return 'ok';
end $$;
revoke execute on function public.submit_access_request(text,text,text,text) from public;
grant execute on function public.submit_access_request(text,text,text,text) to anon, authenticated;

create policy "admins read store" on public.aron_store for select to authenticated using ((select public.aron_is_admin()));
create policy "admins write store" on public.aron_store for update to authenticated using ((select public.aron_is_admin())) with check ((select public.aron_is_admin()));

insert into storage.buckets (id, name, public, file_size_limit) values ('evidence','evidence', false, 10485760) on conflict (id) do nothing;
create policy "members read evidence" on storage.objects for select to authenticated using (bucket_id = 'evidence' and ((select public.aron_role()) in ('edit','view') or (select public.aron_is_admin())));
create policy "editors add evidence" on storage.objects for insert to authenticated with check (bucket_id = 'evidence' and ((select public.aron_role()) = 'edit' or (select public.aron_is_admin())));
create policy "editors remove evidence" on storage.objects for delete to authenticated using (bucket_id = 'evidence' and ((select public.aron_role()) = 'edit' or (select public.aron_is_admin())));

-- Bản lưu repo: email cũ trong lệnh update dưới đã được thay bằng placeholder (repo public). Bản gốc nằm trong supabase_migrations của DB.
update public.aron_members set email = 'hailongkq@live.com', is_admin = true, name = 'Khổng Long' where email = '<email-cu>';
insert into public.aron_members(email, role, is_admin, name) values ('hailongkq@live.com','edit', true, 'Khổng Long') on conflict (email) do update set is_admin = true, role = 'edit';
