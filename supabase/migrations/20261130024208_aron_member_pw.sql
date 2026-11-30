-- Lưu mật khẩu do admin đặt (Đặt MK) để admin xem lại. Mật khẩu nằm trong Supabase Vault (mã hóa).
-- Chỉ còn xem được khi đó vẫn là mật khẩu hiện tại của tài khoản: người dùng tự đổi / quên mật khẩu → bản lưu tự hủy.
create table if not exists public.aron_member_pw (
  email text primary key,
  secret_id uuid not null,
  set_by text,
  set_at timestamptz not null default now()
);
alter table public.aron_member_pw enable row level security;
revoke all on public.aron_member_pw from anon, authenticated;

-- Edge Function aron-set-password gọi bằng service_role sau khi đặt mật khẩu thành công
create or replace function public.aron_member_pw_put(p_email text, p_pw text, p_by text)
returns void language plpgsql security definer set search_path = '' as $$
declare e text := lower(trim(p_email)); sid uuid;
begin
  delete from vault.secrets where id in (select secret_id from public.aron_member_pw where email = e) or name = 'aron_pw:' || e;
  sid := vault.create_secret(p_pw, 'aron_pw:' || e, 'Mật khẩu admin đặt cho ' || e);
  insert into public.aron_member_pw(email, secret_id, set_by, set_at) values (e, sid, lower(p_by), now())
    on conflict (email) do update set secret_id = excluded.secret_id, set_by = excluded.set_by, set_at = now();
end $$;
revoke all on function public.aron_member_pw_put(text,text,text) from public, anon, authenticated;
grant execute on function public.aron_member_pw_put(text,text,text) to service_role;

-- Hủy bản lưu không còn đúng (người dùng đã tự đổi mật khẩu hoặc không còn là thành viên)
create or replace function public.aron_member_pw_purge_()
returns void language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in select p.email, p.secret_id, u.encrypted_password, s.decrypted_secret, (m.email is not null) as mem
    from public.aron_member_pw p
    left join public.aron_members m on m.email = p.email
    left join auth.users u on lower(u.email) = p.email
    left join vault.decrypted_secrets s on s.id = p.secret_id
  loop
    if not r.mem or r.encrypted_password is null or r.decrypted_secret is null
       or r.encrypted_password <> extensions.crypt(r.decrypted_secret, r.encrypted_password) then
      delete from vault.secrets where id = r.secret_id;
      delete from public.aron_member_pw where email = r.email;
    end if;
  end loop;
end $$;
revoke all on function public.aron_member_pw_purge_() from public, anon, authenticated;

-- Danh sách tài khoản đang xem lại được mật khẩu (chỉ admin; mật khẩu của admin khác chỉ master thấy)
create or replace function public.aron_member_pw_list()
returns table(email text, set_by text, set_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare me text := lower((select auth.jwt())->>'email');
begin
  if not public.aron_is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  perform public.aron_member_pw_purge_();
  return query select p.email, p.set_by, p.set_at from public.aron_member_pw p join public.aron_members m on m.email = p.email
    where not m.is_admin or p.email = me or me = 'hailongkq@live.com';
end $$;
revoke all on function public.aron_member_pw_list() from public, anon;
grant execute on function public.aron_member_pw_list() to authenticated;

create or replace function public.aron_member_pw_get(p_email text)
returns table(pw text, set_by text, set_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare me text := lower((select auth.jwt())->>'email'); e text := lower(trim(p_email));
begin
  if not public.aron_is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  if exists (select 1 from public.aron_members where email = e and is_admin) and e <> me and me <> 'hailongkq@live.com' then
    raise exception 'Chỉ master admin xem được mật khẩu của quản trị viên khác' using errcode = '42501';
  end if;
  perform public.aron_member_pw_purge_();
  return query select s.decrypted_secret::text, p.set_by, p.set_at from public.aron_member_pw p
    join vault.decrypted_secrets s on s.id = p.secret_id where p.email = e;
end $$;
revoke all on function public.aron_member_pw_get(text) from public, anon;
grant execute on function public.aron_member_pw_get(text) to authenticated;

-- Gỡ thành viên → xóa luôn mật khẩu đã lưu
create or replace function public.aron_member_pw_on_delete_()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from vault.secrets where id in (select secret_id from public.aron_member_pw where email = old.email);
  delete from public.aron_member_pw where email = old.email;
  return old;
end $$;
revoke all on function public.aron_member_pw_on_delete_() from public, anon, authenticated;
drop trigger if exists aron_member_pw_on_delete on public.aron_members;
create trigger aron_member_pw_on_delete after delete on public.aron_members for each row execute function public.aron_member_pw_on_delete_();
