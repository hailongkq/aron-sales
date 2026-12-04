### Supabase project `gsqkwspkumilzbvdxtnf`
- URL `https://gsqkwspkumilzbvdxtnf.supabase.co`. Publishable key nằm trong `config.js`, được phép công khai.
- Bảng (đều bật RLS):
  - `aron_store`: `id` text pk, `data` jsonb (toàn bộ DB của 1 người), `updated_at`, `owner` uuid, `owner_email`. Mỗi thành viên 1 dòng (từ 04/12/2026): `'main'` = kho của master, `'u:<uid>'` = kho thành viên. Dòng không có `owner` (vd `backup-2026-11-28`) chỉ admin thấy.
  - `aron_members`: `email` pk, `role` (`edit` / `view`), `name`, `is_admin`, `created_at`, `locked_at`, `locked_note`. `locked_at` khác null = bị khóa: `aron_role()` / `aron_is_admin()` trả null/false nên mất mọi quyền.
  - `aron_requests`: yêu cầu truy cập từ màn đăng nhập, gửi qua RPC `submit_access_request` (anon được gọi, có giới hạn tần suất).
  - `aron_mail_log`: `id`, `at`, `kind` (`remind`/`test`/`request`), `status` (`sent`/`skip`/`paused`/`error`), `recipient`, `subject`, `items`, `note`. Edge Function `aron-mail` ghi bằng service_role, chỉ admin đọc (policy `admins read mail log`).
  - `aron_member_pw`: `email` pk, `secret_id` (Supabase Vault, mã hóa), `set_by`, `set_at`. Mật khẩu admin đặt qua "Đặt MK". Không có policy; chỉ đọc qua RPC.
  - `aron_store_history`: `hid` identity, `id`, `data`, `saved_at`, `note`. Bảng backup, không có policy, chỉ đọc/ghi được bằng SQL.
    - Trigger `aron_store_guard` (before update `aron_store`) tự chép bản cũ vào đây khi có account hoặc văn bản bị xóa (note `auto: truoc khi xoa …`).
  - `aron_confirm`: `uid` pk, `sent_at`, `fails` (cộng dồn), `used_hash`, `ok_until`, `action` (`del`/`wipe`), `ok_at`, `cool_until` (admin chờ 24 giờ). Không có policy.
  - `aron_wipe_req`: yêu cầu xóa toàn bộ của admin chờ 1 thành viên đồng ý (`pending`/`approved`/`rejected`/`cancelled`/`used`, hiệu lực 24 giờ). Không có policy.
- Hàm security definer (`search_path ''`):
  - `aron_role()`, `aron_is_admin()`
  - `submit_access_request(name,email,phone,note)`
  - `aron_member_logins()`: chỉ admin gọi được, nếu không thì báo lỗi 42501.
  - `aron_member_pw_put(email,pw,by)`: chỉ service_role (Edge Function gọi sau khi đặt MK thành công).
  - `aron_member_pw_list()`, `aron_member_pw_get(email)`: chỉ admin; MK của admin khác chỉ master xem. Trước khi trả về, `aron_member_pw_purge_()` so bản lưu với `auth.users.encrypted_password` (bcrypt, `extensions.crypt`): người dùng đã tự đổi MK hoặc bị gỡ → xóa bản lưu + secret.
  - Trigger `aron_member_pw_on_delete` trên `aron_members`: gỡ thành viên → xóa MK đã lưu.
  - Luật xác nhận xóa (migration `aron_confirm_rules`):
    - Mã do Supabase Auth gửi (`supabase.auth.reauthenticate()`), so với `auth.users.reauthentication_token` (= `hex(sha224(email||otp))`). Mỗi lần 1 mã, dùng được 24 giờ, dùng xong hết hiệu lực.
    - Sai cộng dồn: lần 1–3 báo sai; lần 4: thành viên bị khóa tài khoản, admin chờ 24 giờ.
    - `aron_confirm_state()`: trạng thái mã của mình. `aron_confirm_code(code, 'del'|'wipe')` → jsonb `{status: ok|wrong|locked|cooldown|nocode|expired|need_approval|denied}`; đúng → quyền 10 phút.
    - `aron_wipe_state/request/close()` (admin), `aron_wipe_pending()`, `aron_wipe_approve(id, code)`, `aron_wipe_reject(id)` (thành viên khác). `aron_member_unlock(email)` (admin).
    - "Thành viên đang sử dụng" (`aron_active_others_`): chưa khóa, có đăng nhập hoặc làm mới phiên trong 30 ngày, khác người gọi. Có người như vậy thì xóa toàn bộ cần 1 người đồng ý; không có thì admin tự xác nhận.
  - `aron_store_guard()`: người dùng đăng nhập làm giảm 1 account cần quyền `del`/`wipe`; giảm từ 2 account cần quyền `wipe` hoặc yêu cầu đã được đồng ý; thiếu → lỗi `ARON_CONFIRM_REQUIRED` (app tải lại bản trên server). SQL quản trị / service_role không bị chặn. Có xóa account/văn bản thì tự backup.
- Policy (migration `20261204100000_aron_store_per_user`):
  - `aron_store`: thành viên đọc / sửa dòng có `owner = auth.uid()`; chỉ tạo được dòng `'u:' || auth.uid()` của mình; admin đọc / sửa mọi dòng. Không còn quyền `view` (mọi thành viên `edit`).
  - admin quản lý members và requests
  - Storage bucket `evidence` (private, 25 MB/file): thành viên đọc / tải lên / xóa trong thư mục `u/<uid>/` của mình; admin tất cả (file cũ của kho `main` ở `hd/...`, `yyyy/mm/...`).
  - RPC `aron_about()`: thành viên đọc thông tin tác giả (lưu ở kho `main`).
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
