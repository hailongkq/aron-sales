### Supabase project `gsqkwspkumilzbvdxtnf`
- URL `https://gsqkwspkumilzbvdxtnf.supabase.co`. Publishable key nằm trong `config.js`, được phép công khai.
- Bảng (đều bật RLS):
  - `aron_store`: `id` text pk (`'main'`), `data` jsonb (toàn bộ DB), `updated_at`.
  - `aron_members`: `email` pk, `role` (`edit` / `view`), `name`, `is_admin`, `created_at`.
  - `aron_requests`: yêu cầu truy cập từ màn đăng nhập, gửi qua RPC `submit_access_request` (anon được gọi, có giới hạn tần suất).
  - `aron_mail_log`: `id`, `at`, `kind` (`remind`/`test`/`request`), `status` (`sent`/`skip`/`paused`/`error`), `recipient`, `subject`, `items`, `note`. Edge Function `aron-mail` ghi bằng service_role, chỉ admin đọc (policy `admins read mail log`).
  - `aron_member_pw`: `email` pk, `secret_id` (Supabase Vault, mã hóa), `set_by`, `set_at`. Mật khẩu admin đặt qua "Đặt MK". Không có policy; chỉ đọc qua RPC.
  - `aron_store_history`: `hid` identity, `id`, `data`, `saved_at`, `note`. Bảng backup, không có policy, chỉ đọc/ghi được bằng SQL.
    - Trigger `aron_store_guard` (before update `aron_store`) tự chép bản cũ vào đây khi có account hoặc văn bản bị xóa (note `auto: truoc khi xoa …`).
  - `aron_confirm`: `uid` pk, `sent_at`, `fails`, `used_hash`, `ok_until`, `action`, `ok_at`. Quyền xóa sau khi xác nhận email. Không có policy.
- Hàm security definer (`search_path ''`):
  - `aron_role()`, `aron_is_admin()`
  - `submit_access_request(name,email,phone,note)`
  - `aron_member_logins()`: chỉ admin gọi được, nếu không thì báo lỗi 42501.
  - `aron_member_pw_put(email,pw,by)`: chỉ service_role (Edge Function gọi sau khi đặt MK thành công).
  - `aron_member_pw_list()`, `aron_member_pw_get(email)`: chỉ admin; MK của admin khác chỉ master xem. Trước khi trả về, `aron_member_pw_purge_()` so bản lưu với `auth.users.encrypted_password` (bcrypt, `extensions.crypt`): người dùng đã tự đổi MK hoặc bị gỡ → xóa bản lưu + secret.
  - Trigger `aron_member_pw_on_delete` trên `aron_members`: gỡ thành viên → xóa MK đã lưu.
  - `aron_confirm_code(code, action)`: member `edit`/admin. So mã với `auth.users.reauthentication_token` (GoTrue lưu `hex(sha224(email||otp))`, mã gửi bằng `supabase.auth.reauthenticate()`), mã còn hạn 15 phút, mỗi mã dùng 1 lần, sai 5 lần phải gửi mã mới. Đúng → `ok_until` = 10 phút.
  - `aron_store_guard()`: người dùng đăng nhập làm giảm số account mà không có `ok_until` còn hạn → lỗi `ARON_CONFIRM_REQUIRED` (app tải lại bản trên server). SQL quản trị / service_role không bị chặn. Có xóa account/văn bản thì dùng hết quyền xóa và tự backup.
- Policy:
  - member `edit` / `view` đọc store, `edit` ghi
  - admin đọc/ghi store, quản lý members và requests
  - Storage bucket `evidence` (private, 25 MB/file): member đọc, `edit` hoặc admin upload/xóa
- Edge Function `aron-mail` (`verify_jwt=false`, version 3; `pg_net` + `pg_cron` ở schema extensions): email tự động.
  - `tick`: pg_cron job `aron-mail-tick` gọi mỗi giờ (`0 * * * *`, qua `pg_net`). Tới giờ gửi trong app + đúng ngày gửi → tối đa 1 email tổng hợp/ngày; luôn kèm báo yêu cầu truy cập còn chờ.
  - `request`: trigger `aron_requests_notify` (after insert `aron_requests`) gọi ngay.
  - `test`: admin bấm "Gửi thử ngay" (kiểm tra JWT + `is_admin`).
  - Gửi qua Brevo API; khóa trong Vault tên `aron_mail_key`: `aron_mail_key_set(key)` / `aron_mail_key_status()` chỉ admin, `aron_mail_key_get()` chỉ service_role.
  - Chống gửi lặp: mốc `remind` sent/skip trong ngày; lỗi và tạm dừng chỉ ghi nhật ký 1 lần/ngày; giới hạn `max` email/ngày tính cả `request`.
- Edge Function `aron-set-password`:
  - `verify_jwt=false`, tự kiểm tra token người gọi + `is_admin`.
  - Chỉ đặt mật khẩu cho email có trong `aron_members`. Chỉ MASTER được đặt cho admin khác.
  - Đặt MK thành công thì gọi `aron_member_pw_put` để lưu bản mã hóa (trả `saved`).
  - Mã nguồn: `supabase/functions/aron-set-password/index.ts` (đang chạy version 2).
- Lịch sử migration: `supabase/migrations/`. Nâng giới hạn bucket lên 25 MB là lệnh SQL chạy tay, đã ghi lại trong file `_20261129_evidence_25mb.sql`.
- Khi đổi schema hoặc policy:
  - dùng migration (Supabase MCP `apply_migration` hoặc SQL Editor)
  - lưu file `.sql` vào `supabase/migrations/`
  - chạy security advisor sau khi đổi

Backup trước thay đổi phá dữ liệu:
```sql
insert into public.aron_store_history(id, data, note)
select id, data, 'backup truoc <mô tả>' from public.aron_store where id = 'main';
```

Supabase MCP cho Claude Code (anh tự chạy 1 lần trong terminal, rồi đăng nhập trong `/mcp`):
```
claude mcp add --transport http supabase "https://mcp.supabase.com/mcp?project_ref=gsqkwspkumilzbvdxtnf"
```
