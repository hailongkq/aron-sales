-- 04/12/2026: tách dữ liệu riêng từng thành viên.
-- aron_store: mỗi người 1 dòng.
--   'main'       = kho của master (dữ liệu có từ trước, Edge Function aron-mail vẫn đọc dòng này)
--   'u:<uid>'    = kho riêng của từng thành viên, tự tạo trống lần đầu đăng nhập
-- Thành viên chỉ đọc / ghi dòng của mình; admin đọc / ghi mọi dòng.
-- File (bucket evidence): thành viên dùng thư mục u/<uid>/...; admin đọc / ghi tất cả. File cũ (hd/..., yyyy/mm/...) thuộc kho 'main'.
-- Bỏ quyền "Chỉ xem": thành viên nào cũng sửa được kho của mình.

alter table public.aron_store add column if not exists owner uuid;
alter table public.aron_store add column if not exists owner_email text;

-- chủ kho 'main' = admin tạo tài khoản sớm nhất (master)
update public.aron_store s
   set owner = x.id, owner_email = x.email
  from (select u.id, lower(u.email) as email
          from auth.users u join public.aron_members m on m.email = lower(u.email)
         where m.is_admin
         order by u.created_at limit 1) x
 where s.id = 'main' and s.owner is null;

create unique index if not exists aron_store_owner_uq on public.aron_store (owner) where owner is not null;

update public.aron_members set role = 'edit' where role = 'view';
alter table public.aron_members alter column role set default 'edit';

-- ===== quyền trên aron_store =====
drop policy if exists "members read store" on public.aron_store;
drop policy if exists "editors insert store" on public.aron_store;
drop policy if exists "editors update store" on public.aron_store;
drop policy if exists "admins read store" on public.aron_store;
drop policy if exists "admins write store" on public.aron_store;

create policy "store read own or admin" on public.aron_store for select to authenticated
  using ((select public.aron_is_admin())
         or (owner = (select auth.uid()) and (select public.aron_role()) is not null));

create policy "store insert own" on public.aron_store for insert to authenticated
  with check ((select public.aron_role()) is not null
              and owner = (select auth.uid())
              and id = 'u:' || (select auth.uid())::text
              and owner_email = lower((select auth.jwt()) ->> 'email'));

create policy "store update own or admin" on public.aron_store for update to authenticated
  using ((select public.aron_is_admin())
         or (owner = (select auth.uid()) and (select public.aron_role()) is not null))
  with check ((select public.aron_is_admin())
              or (owner = (select auth.uid()) and id = 'u:' || (select auth.uid())::text
                  and (select public.aron_role()) is not null));

-- ===== quyền trên file (bucket evidence) =====
drop policy if exists "members read evidence" on storage.objects;
drop policy if exists "editors add evidence" on storage.objects;
drop policy if exists "editors remove evidence" on storage.objects;

create policy "evidence read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and ((select public.aron_is_admin())
         or ((select public.aron_role()) is not null and starts_with(name, 'u/' || (select auth.uid())::text || '/'))));
create policy "evidence add own or admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and ((select public.aron_is_admin())
         or ((select public.aron_role()) is not null and starts_with(name, 'u/' || (select auth.uid())::text || '/'))));
create policy "evidence remove own or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'evidence' and ((select public.aron_is_admin())
         or ((select public.aron_role()) is not null and starts_with(name, 'u/' || (select auth.uid())::text || '/'))));

-- ===== thông tin tác giả (lưu ở kho 'main') cho mọi thành viên đọc =====
create or replace function public.aron_about()
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when (select public.aron_role()) is not null
              then (select s.data -> 'settings' -> 'about' from public.aron_store s where s.id = 'main') end
$$;
revoke all on function public.aron_about() from public, anon;
grant execute on function public.aron_about() to authenticated;
