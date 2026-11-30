-- Luật xác nhận xóa (app 1.0.29), thay luật của 20261130090000_aron_confirm_delete.sql
--
-- Mã xác nhận: Supabase Auth gửi (supabase.auth.reauthenticate, mẫu email "Reauthentication").
--   GoTrue lưu auth.users.reauthentication_token = hex(sha224(email || otp)).
--   App chỉ gửi 1 mã; mã dùng được 24 giờ; dùng xong hết hiệu lực (used_hash).
-- Nhập sai (cộng dồn, về 0 khi nhập đúng / admin mở khóa / hết thời gian chờ):
--   lần sai 1..3: báo sai. Lần sai thứ 4:
--     thành viên  --> khóa tài khoản (aron_members.locked_at), chỉ admin mở lại (aron_member_unlock)
--     quản trị viên --> chờ 24 giờ mới thử lại (aron_confirm.cool_until)
-- Xóa 1 account: mã của chính người xóa --> quyền 'del' 10 phút.
-- Xóa toàn bộ / thay toàn bộ dữ liệu (chỉ admin):
--   có thành viên khác đang sử dụng (có phiên hoạt động trong 30 ngày, chưa bị khóa)
--     --> admin gửi yêu cầu (aron_wipe_req) --> 1 thành viên đồng ý bằng mã email của họ --> admin xóa trong 24 giờ
--   không có ai --> admin tự xác nhận bằng mã của mình (quyền 'wipe' 10 phút)
-- Trigger aron_store_guard: giảm 1 account cần quyền 'del'/'wipe'; giảm từ 2 account trở lên cần quyền 'wipe'
--   hoặc yêu cầu đã được đồng ý. Có account/văn bản bị xóa thì tự backup sang aron_store_history.

alter table public.aron_members add column if not exists locked_at timestamptz;
alter table public.aron_members add column if not exists locked_note text;
alter table public.aron_confirm add column if not exists cool_until timestamptz;

-- tài khoản bị khóa: mất quyền đọc/ghi (mọi policy dùng 2 hàm này)
create or replace function public.aron_role()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.aron_members
   where email = lower((select auth.jwt()) ->> 'email') and locked_at is null
$$;
create or replace function public.aron_is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.aron_members
                    where email = lower((select auth.jwt()) ->> 'email') and locked_at is null), false)
$$;

-- thành viên khác đang sử dụng: chưa khóa, có đăng nhập / làm mới phiên trong 30 ngày
create or replace function public.aron_active_others_()
returns table (email text, name text, last_in timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.email, m.name, x.last_in
    from public.aron_members m
    join auth.users u on lower(u.email) = m.email
    cross join lateral (
      select greatest(u.last_sign_in_at,
             (select max(coalesce(s.refreshed_at, s.updated_at, s.created_at)) from auth.sessions s where s.user_id = u.id)) as last_in
    ) x
   where m.locked_at is null
     and m.email <> lower((select auth.jwt()) ->> 'email')
     and x.last_in > now() - interval '30 days'
$$;
revoke all on function public.aron_active_others_() from public, anon, authenticated;

-- trạng thái mã của người đang đăng nhập
create or replace function public.aron_confirm_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u record; c public.aron_confirm;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  select email, reauthentication_token as tok, reauthentication_sent_at as sent into u from auth.users where id = auth.uid();
  select * into c from public.aron_confirm where uid = auth.uid();
  return jsonb_build_object(
    'admin', public.aron_is_admin(),
    'active', u.sent is not null and coalesce(u.tok, '') <> '' and u.sent > now() - interval '24 hours'
              and c.used_hash is distinct from u.tok,
    'sent_at', u.sent,
    'expires_at', u.sent + interval '24 hours',
    'fails', case when c.cool_until is not null and c.cool_until <= now() then 0 else coalesce(c.fails, 0) end,
    'cool_until', case when c.cool_until > now() then c.cool_until end);
end $$;
revoke all on function public.aron_confirm_state() from public, anon;
grant execute on function public.aron_confirm_state() to authenticated;

-- kiểm tra mã (nội bộ). Trả {status: ok | wrong | locked | cooldown | nocode | expired, fails, until}
create or replace function public.aron_code_check_(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u record; c public.aron_confirm; adm boolean := public.aron_is_admin();
  cd text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g'); h text; n int;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  select email, reauthentication_token as tok, reauthentication_sent_at as sent into u from auth.users where id = auth.uid();
  insert into public.aron_confirm (uid) values (auth.uid()) on conflict (uid) do nothing;
  select * into c from public.aron_confirm where uid = auth.uid() for update;
  if c.cool_until is not null then
    if c.cool_until > now() then return jsonb_build_object('status', 'cooldown', 'until', c.cool_until, 'fails', c.fails); end if;
    update public.aron_confirm set cool_until = null, fails = 0 where uid = auth.uid();
    c.fails := 0;
  end if;
  if u.sent is null or coalesce(u.tok, '') = '' or c.used_hash is not distinct from u.tok then
    return jsonb_build_object('status', 'nocode');
  end if;
  if u.sent <= now() - interval '24 hours' then return jsonb_build_object('status', 'expired'); end if;
  h := encode(extensions.digest(u.email || cd, 'sha224'), 'hex');
  if length(cd) >= 6 and h = u.tok then
    update public.aron_confirm set used_hash = h, sent_at = u.sent, fails = 0, ok_at = now() where uid = auth.uid();
    return jsonb_build_object('status', 'ok');
  end if;
  n := coalesce(c.fails, 0) + 1;
  if n > 3 then
    if adm then
      update public.aron_confirm set fails = n, cool_until = now() + interval '24 hours' where uid = auth.uid();
      return jsonb_build_object('status', 'cooldown', 'until', now() + interval '24 hours', 'fails', n);
    end if;
    update public.aron_confirm set fails = n where uid = auth.uid();
    update public.aron_members set locked_at = now(), locked_note = 'Nhập sai mã xác nhận quá 3 lần'
     where email = lower(u.email);
    return jsonb_build_object('status', 'locked', 'fails', n);
  end if;
  update public.aron_confirm set fails = n where uid = auth.uid();
  return jsonb_build_object('status', 'wrong', 'fails', n);
end $$;
revoke all on function public.aron_code_check_(text) from public, anon, authenticated;

-- xác nhận cho chính mình: p_action 'del' (xóa 1 account) | 'wipe' (xóa / thay toàn bộ, chỉ admin, khi không có ai khác đang dùng)
drop function if exists public.aron_confirm_code(text, text);
create function public.aron_confirm_code(p_code text, p_action text default 'del')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb; k text := case when p_action = 'wipe' then 'wipe' else 'del' end;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if k = 'wipe' then
    if not public.aron_is_admin() then return jsonb_build_object('status', 'denied'); end if;
    if exists (select 1 from public.aron_active_others_()) then return jsonb_build_object('status', 'need_approval'); end if;
  elsif coalesce(public.aron_role(), '') <> 'edit' and not public.aron_is_admin() then
    return jsonb_build_object('status', 'denied');
  end if;
  r := public.aron_code_check_(p_code);
  if r ->> 'status' = 'ok' then
    update public.aron_confirm set ok_until = now() + interval '10 minutes', action = k where uid = auth.uid();
  end if;
  return r;
end $$;
revoke all on function public.aron_confirm_code(text, text) from public, anon;
grant execute on function public.aron_confirm_code(text, text) to authenticated;

-- ===== Yêu cầu xóa toàn bộ, cần 1 thành viên đồng ý =====
create table if not exists public.aron_wipe_req (
  id       bigint generated always as identity primary key,
  by_uid   uuid not null,
  by_email text not null,
  by_name  text,
  at       timestamptz not null default now(),
  status   text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled', 'used')),
  ap_email text,
  ap_name  text,
  ap_at    timestamptz,
  used_at  timestamptz
);
alter table public.aron_wipe_req enable row level security;

create or replace function public.aron_wipe_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.aron_is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return jsonb_build_object(
    'need', exists (select 1 from public.aron_active_others_()),
    'members', (select coalesce(jsonb_agg(jsonb_build_object('email', a.email, 'name', a.name, 'last_in', a.last_in) order by a.last_in desc), '[]'::jsonb)
                  from public.aron_active_others_() a),
    'req', (select to_jsonb(r) from public.aron_wipe_req r
             where r.by_uid = auth.uid()
               and ((r.status = 'pending' and r.at > now() - interval '24 hours')
                 or (r.status in ('approved', 'rejected') and r.ap_at > now() - interval '24 hours'))
             order by r.id desc limit 1));
end $$;

create or replace function public.aron_wipe_request()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.aron_members; r public.aron_wipe_req;
begin
  if not public.aron_is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  select * into r from public.aron_wipe_req
   where by_uid = auth.uid() and status = 'pending' and at > now() - interval '24 hours' order by id desc limit 1;
  if found then return to_jsonb(r); end if;
  update public.aron_wipe_req set status = 'cancelled' where by_uid = auth.uid() and status in ('pending', 'approved');
  select * into m from public.aron_members where email = lower((select auth.jwt()) ->> 'email');
  insert into public.aron_wipe_req (by_uid, by_email, by_name) values (auth.uid(), m.email, m.name) returning * into r;
  return to_jsonb(r);
end $$;

-- admin đóng yêu cầu: đang chờ --> hủy; đã đồng ý --> đã dùng. Đồng thời bỏ quyền 'wipe' còn lại.
create or replace function public.aron_wipe_close()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.aron_is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  update public.aron_wipe_req set status = case when status = 'approved' then 'used' else 'cancelled' end,
         used_at = case when status = 'approved' then now() end
   where by_uid = auth.uid() and status in ('pending', 'approved');
  update public.aron_confirm set ok_until = null where uid = auth.uid() and action = 'wipe';
end $$;

-- thành viên: yêu cầu đang chờ người khác đồng ý
create or replace function public.aron_wipe_pending()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.aron_role() is null and not public.aron_is_admin() then return '[]'::jsonb; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'by_email', r.by_email, 'by_name', r.by_name, 'at', r.at) order by r.id), '[]'::jsonb)
            from public.aron_wipe_req r
           where r.status = 'pending' and r.at > now() - interval '24 hours' and r.by_uid <> auth.uid());
end $$;

create or replace function public.aron_wipe_approve(p_id bigint, p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.aron_wipe_req; m public.aron_members; res jsonb;
begin
  if public.aron_role() is null and not public.aron_is_admin() then return jsonb_build_object('status', 'denied'); end if;
  select * into r from public.aron_wipe_req where id = p_id for update;
  if not found or r.status <> 'pending' or r.at <= now() - interval '24 hours' then return jsonb_build_object('status', 'gone'); end if;
  if r.by_uid = auth.uid() then return jsonb_build_object('status', 'denied'); end if;
  res := public.aron_code_check_(p_code);
  if res ->> 'status' = 'ok' then
    select * into m from public.aron_members where email = lower((select auth.jwt()) ->> 'email');
    update public.aron_wipe_req set status = 'approved', ap_email = m.email, ap_name = m.name, ap_at = now() where id = p_id;
  end if;
  return res;
end $$;

create or replace function public.aron_wipe_reject(p_id bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.aron_members;
begin
  if public.aron_role() is null and not public.aron_is_admin() then return jsonb_build_object('status', 'denied'); end if;
  select * into m from public.aron_members where email = lower((select auth.jwt()) ->> 'email');
  update public.aron_wipe_req set status = 'rejected', ap_email = m.email, ap_name = m.name, ap_at = now()
   where id = p_id and status = 'pending' and by_uid <> auth.uid();
  return jsonb_build_object('status', case when found then 'ok' else 'gone' end);
end $$;

-- admin mở khóa thành viên
create or replace function public.aron_member_unlock(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.aron_is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  update public.aron_members set locked_at = null, locked_note = null where email = lower(p_email);
  update public.aron_confirm set fails = 0, cool_until = null
   where uid in (select id from auth.users where lower(email) = lower(p_email));
end $$;

revoke all on function public.aron_wipe_state() from public, anon;
revoke all on function public.aron_wipe_request() from public, anon;
revoke all on function public.aron_wipe_close() from public, anon;
revoke all on function public.aron_wipe_pending() from public, anon;
revoke all on function public.aron_wipe_approve(bigint, text) from public, anon;
revoke all on function public.aron_wipe_reject(bigint) from public, anon;
revoke all on function public.aron_member_unlock(text) from public, anon;
grant execute on function public.aron_wipe_state() to authenticated;
grant execute on function public.aron_wipe_request() to authenticated;
grant execute on function public.aron_wipe_close() to authenticated;
grant execute on function public.aron_wipe_pending() to authenticated;
grant execute on function public.aron_wipe_approve(bigint, text) to authenticated;
grant execute on function public.aron_wipe_reject(bigint) to authenticated;
grant execute on function public.aron_member_unlock(text) to authenticated;

-- ===== Trigger chặn xóa thiếu xác nhận + tự backup =====
create or replace function public.aron_store_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  oa int := jsonb_array_length(coalesce(old.data -> 'accounts', '[]'::jsonb));
  na int := jsonb_array_length(coalesce(new.data -> 'accounts', '[]'::jsonb));
  lost_a int; lost_d int; ok boolean := false;
begin
  select count(*) into lost_a from (
    select x ->> 'id' from jsonb_array_elements(coalesce(old.data -> 'accounts', '[]'::jsonb)) x
    except
    select y ->> 'id' from jsonb_array_elements(coalesce(new.data -> 'accounts', '[]'::jsonb)) y) s;
  select count(*) into lost_d from (
    select x ->> 'id' from jsonb_array_elements(coalesce(old.data -> 'docs', '[]'::jsonb)) x
    except
    select y ->> 'id' from jsonb_array_elements(coalesce(new.data -> 'docs', '[]'::jsonb)) y) s;

  if auth.uid() is not null and na < oa then
    update public.aron_confirm set ok_until = null
     where uid = auth.uid() and ok_until > now()
       and action = any (case when oa - na = 1 then array['del', 'wipe'] else array['wipe'] end);
    ok := found;
    if not ok then
      update public.aron_wipe_req set status = 'used', used_at = now()
       where id = (select r.id from public.aron_wipe_req r
                    where r.by_uid = auth.uid() and r.status = 'approved' and r.ap_at > now() - interval '24 hours'
                    order by r.id desc limit 1);
      ok := found;
    end if;
    if not ok then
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
end $$;
revoke all on function public.aron_store_guard() from public, anon, authenticated;
