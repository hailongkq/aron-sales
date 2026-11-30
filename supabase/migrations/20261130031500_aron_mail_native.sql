-- Email tự động chạy trên Supabase (bỏ Google Apps Script):
-- pg_cron 8h sáng VN gọi Edge Function aron-mail; trigger báo yêu cầu truy cập mới; khóa Brevo cất trong Vault.
create extension if not exists pg_net schema extensions;
create extension if not exists pg_cron;

-- Khóa API Brevo: admin dán trong app (chỉ ghi, không đọc lại được); Edge Function đọc bằng service_role
create or replace function public.aron_mail_key_set(p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.aron_is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  delete from vault.secrets where name = 'aron_mail_key';
  if coalesce(length(trim(p_key)), 0) > 0 then
    perform vault.create_secret(trim(p_key), 'aron_mail_key', 'Khóa API Brevo gửi email ARON Sales');
  end if;
end $$;
revoke all on function public.aron_mail_key_set(text) from public, anon;
grant execute on function public.aron_mail_key_set(text) to authenticated;

create or replace function public.aron_mail_key_status()
returns table(has_key boolean, set_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.aron_is_admin() then raise exception 'Chỉ quản trị viên' using errcode = '42501'; end if;
  return query select count(*) > 0, max(s.created_at) from vault.secrets s where s.name = 'aron_mail_key';
end $$;
revoke all on function public.aron_mail_key_status() from public, anon;
grant execute on function public.aron_mail_key_status() to authenticated;

create or replace function public.aron_mail_key_get()
returns text language sql security definer set search_path = '' as $$
  select decrypted_secret::text from vault.decrypted_secrets where name = 'aron_mail_key' limit 1
$$;
revoke all on function public.aron_mail_key_get() from public, anon, authenticated;
grant execute on function public.aron_mail_key_get() to service_role;

-- 8h sáng giờ VN = 01:00 UTC
select cron.unschedule(jobid) from cron.job where jobname = 'aron-mail-daily';
select cron.schedule('aron-mail-daily', '0 1 * * *',
  $$select net.http_post(url := 'https://gsqkwspkumilzbvdxtnf.supabase.co/functions/v1/aron-mail',
    body := '{"mode":"daily"}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb)$$);

-- Có yêu cầu truy cập mới → báo quản trị viên ngay
create or replace function public.aron_requests_notify_()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(url := 'https://gsqkwspkumilzbvdxtnf.supabase.co/functions/v1/aron-mail',
    body := '{"mode":"request"}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb);
  return new;
end $$;
revoke all on function public.aron_requests_notify_() from public, anon, authenticated;
drop trigger if exists aron_requests_notify on public.aron_requests;
create trigger aron_requests_notify after insert on public.aron_requests for each row execute function public.aron_requests_notify_();

-- (migration aron_mail_tick_hourly) đổi lịch sang mỗi giờ; Edge Function tự kiểm tra giờ gửi đã chọn trong app
select cron.unschedule(jobid) from cron.job where jobname in ('aron-mail-daily', 'aron-mail-tick');
select cron.schedule('aron-mail-tick', '0 * * * *',
  $$select net.http_post(url := 'https://gsqkwspkumilzbvdxtnf.supabase.co/functions/v1/aron-mail',
    body := '{"mode":"tick"}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb)$$);

-- (migration pg_net_to_extensions_schema) chuyển pg_net khỏi schema public theo security advisor
drop extension if exists pg_net;
create extension pg_net schema extensions;
