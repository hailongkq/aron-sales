### Supabase project `gsqkwspkumilzbvdxtnf`
- URL `https://gsqkwspkumilzbvdxtnf.supabase.co`. Publishable key nằm trong `config.js`, được phép công khai.
- Bảng (đều bật RLS):
  - `aron_store`: `id` text pk (`'main'`), `data` jsonb (toàn bộ DB), `updated_at`.
  - `aron_members`: `email` pk, `role` (`edit` / `view`), `name`, `is_admin`, `created_at`.
  - `aron_requests`: yêu cầu truy cập từ màn đăng nhập, gửi qua RPC `submit_access_request` (anon được gọi, có giới hạn tần suất).
  - `aron_mail_log`: `id`, `at`, `kind` (`remind`/`test`/`request`), `status` (`sent`/`skip`/`paused`/`error`), `recipient`, `subject`, `items`, `note`. Apps Script ghi bằng service_role, chỉ admin đọc (policy `admins read mail log`). Apps Script tự xóa log cũ hơn 1 năm.
  - `aron_store_history`: `hid` identity, `id`, `data`, `saved_at`, `note`. Bảng backup, không có policy, chỉ đọc/ghi được bằng SQL.
- Hàm security definer (`search_path ''`):
  - `aron_role()`, `aron_is_admin()`
  - `submit_access_request(name,email,phone,note)`
  - `aron_member_logins()`: chỉ admin gọi được, nếu không thì báo lỗi 42501.
- Policy:
  - member `edit` / `view` đọc store, `edit` ghi
  - admin đọc/ghi store, quản lý members và requests
  - Storage bucket `evidence` (private, 25 MB/file): member đọc, `edit` hoặc admin upload/xóa
- Edge Function `aron-set-password`:
  - `verify_jwt=false`, tự kiểm tra token người gọi + `is_admin`.
  - Chỉ đặt mật khẩu cho email có trong `aron_members`. Chỉ MASTER được đặt cho admin khác.
  - Mã nguồn: `supabase/functions/aron-set-password/index.ts`.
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
