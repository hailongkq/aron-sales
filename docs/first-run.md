# Thiết lập lần đầu trong Claude Code

Claude Code làm lần lượt từng bước dưới đây, hỏi anh trước mỗi bước có thay đổi.

1. **Nối thư mục này với repo GitHub**, giữ nguyên file đang có trong thư mục vì đây là bản mới nhất:
   ```
   git init -b main
   git remote add origin https://github.com/hailongkq/aron-sales.git
   git fetch origin
   git reset origin/main        # chỉ lấy lịch sử, không đụng file trong thư mục
   git status                   # xem khác biệt so với bản trên GitHub
   ```
   - Máy cần có Git for Windows. Lần push đầu, Git Credential Manager sẽ mở trình duyệt để anh đăng nhập GitHub.
   - Commit đầu tiên gồm: `CLAUDE.md`, `docs/`, `dev/`, `supabase/`, `apps-script/`, `.gitignore`, cùng các file app đang khác với GitHub.
   - Push chỉ khi anh đồng ý.

2. **Memory cá nhân của anh**: chép `..\claude-code-memory\CLAUDE.md` vào `%USERPROFILE%\.claude\CLAUDE.md`.
   - Nếu file đích đã có thì gộp nội dung, không ghi đè.
   - File này chứa thông tin cá nhân. Không đưa vào repo.

3. **Supabase MCP** (tùy chọn, để Claude Code đọc/sửa DB trực tiếp): anh tự chạy lệnh trong `docs/supabase.md`, rồi vào `/mcp` để đăng nhập.

4. **Công cụ kiểm thử**:
   ```
   npm install
   npx playwright install chromium
   ```
   Sau đó chạy thử `python dev/preview.py` và `node dev/smoke.js`.

5. Xong thì xóa dòng "Lần đầu mở dự án…" trong `CLAUDE.md`.
