-- Xác nhận xóa qua email đăng nhập + tự backup khi có account/văn bản bị xóa (app 1.0.28)
--
-- Luồng:
--   app gọi supabase.auth.reauthenticate()  --> Supabase Auth gửi mã OTP (mẫu email "Reauthentication") tới email đăng nhập
--   người dùng nhập mã --> rpc aron_confirm_code(code) so với auth.users.reauthentication_token
--   (GoTrue lưu dạng hex(sha224(email || otp))) --> đúng thì cấp quyền xóa 10 phút
--   trigger aron_store_guard: số account giảm mà không có quyền xóa còn hạn --> chặn (ARON_CONFIRM_REQUIRED)
--   có account hoặc văn bản bị xóa --> chép bản cũ sang aron_store_history trước khi ghi.

create table if not exists public.aron_confirm (
  uid       uuid primary key,
  sent_at   timestamptz,          -- reauthentication_sent_at của mã đang xét
  fails     int not null default 0,
  used_hash text,                 -- mã đã dùng (mỗi mã chỉ dùng 1 lần)
  ok_until  timestamptz,          -- quyền xóa còn hạn tới
  action    text,
  ok_at     timestamptz
);
alter table public.aron_confirm enable row level security;
-- không có policy: chỉ đọc/ghi qua hàm security definer bên dưới

create or replace function public.aron_confirm_code(p_code text, p_action text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  u  record;
  c  public.aron_confirm;
  h  text;
  cd text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g');
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if coalesce(public.aron_role(), '') <> 'edit' and not public.aron_is_admin() then
    raise exception 'no permission' using errcode = '42501';
  end if;

  select id, email, reauthentication_token, reauthentication_sent_at
    into u from auth.users where id = auth.uid();
  if u.reauthentication_sent_at is null or coalesce(u.reauthentication_token, '') = '' then
    return false;
  end if;

  insert into public.aron_confirm (uid, sent_at) values (auth.uid(), u.reauthentication_sent_at)
  on conflict (uid) do update set sent_at = excluded.sent_at, fails = 0
    where public.aron_confirm.sent_at is distinct from excluded.sent_at;
  select * into c from public.aron_confirm where uid = auth.uid() for update;

  if c.fails >= 5 then
    raise exception 'ARON_CONFIRM_LOCKED' using errcode = 'P0001',
      hint = 'Nhập sai quá 5 lần, gửi mã mới';
  end if;
  if u.reauthentication_sent_at < now() - interval '15 minutes' or length(cd) < 6 then
    update public.aron_confirm set fails = fails + 1 where uid = auth.uid();
    return false;
  end if;

  h := encode(extensions.digest(u.email || cd, 'sha224'), 'hex');
  if h <> u.reauthentication_token or h is not distinct from c.used_hash then
    update public.aron_confirm set fails = fails + 1 where uid = auth.uid();
    return false;
  end if;

  update public.aron_confirm
     set used_hash = h, fails = 0, ok_until = now() + interval '10 minutes',
         action = left(p_action, 200), ok_at = now()
   where uid = auth.uid();
  return true;
end;
$$;
revoke all on function public.aron_confirm_code(text, text) from public, anon;
grant execute on function public.aron_confirm_code(text, text) to authenticated;

create or replace function public.aron_store_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  oa int := jsonb_array_length(coalesce(old.data -> 'accounts', '[]'::jsonb));
  na int := jsonb_array_length(coalesce(new.data -> 'accounts', '[]'::jsonb));
  lost_a int;
  lost_d int;
begin
  select count(*) into lost_a from (
    select x ->> 'id' from jsonb_array_elements(coalesce(old.data -> 'accounts', '[]'::jsonb)) x
    except
    select y ->> 'id' from jsonb_array_elements(coalesce(new.data -> 'accounts', '[]'::jsonb)) y) s;
  select count(*) into lost_d from (
    select x ->> 'id' from jsonb_array_elements(coalesce(old.data -> 'docs', '[]'::jsonb)) x
    except
    select y ->> 'id' from jsonb_array_elements(coalesce(new.data -> 'docs', '[]'::jsonb)) y) s;

  -- người dùng đăng nhập (không phải service_role / SQL quản trị) làm giảm số account: cần xác nhận email
  if auth.uid() is not null and (na < oa or lost_a > 0 or lost_d > 0) then
    update public.aron_confirm set ok_until = null
     where uid = auth.uid() and ok_until > now();
    if not found and na < oa then
      raise exception 'ARON_CONFIRM_REQUIRED' using errcode = 'P0001',
        hint = 'Xóa account cần xác nhận qua email đăng nhập';
    end if;
  end if;

  if lost_a > 0 or lost_d > 0 then
    insert into public.aron_store_history (id, data, note)
    values (old.id, old.data,
      format('auto: truoc khi xoa %s account, %s van ban (%s)', lost_a, lost_d,
             coalesce((select auth.jwt()) ->> 'email', 'he thong')));
  end if;
  return new;
end;
$$;
revoke all on function public.aron_store_guard() from public, anon, authenticated;

drop trigger if exists aron_store_guard on public.aron_store;
create trigger aron_store_guard
  before update on public.aron_store
  for each row execute function public.aron_store_guard();
