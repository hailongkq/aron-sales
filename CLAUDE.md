# ∆R🅞N [CRM] Tool
Web app quản lý Account, Hợp đồng (luồng văn bản), lịch thu tiền, Sales funnel, lịch làm việc, log chi phí. Người dùng chính và chủ dự án là anh Long, Account Manager / Sales Consultant ngành ERP tại ARON.

- Bản chạy thật: https://hailongkq.github.io/aron-sales/ (GitHub Pages, nhánh `main`, thư mục gốc)
- Repo: `hailongkq/aron-sales` (public). Database: Supabase project `gsqkwspkumilzbvdxtnf`
- Kế hoạch sau: app iOS (hiện đã có PWA: `manifest.json` + `sw.js`). Icon app: logo ARON trắng/cam trên nền navy `#221E5F` — `icon-180.png` (iOS), `app-192.png`, `app-512.png` (Windows/Android), `app-512-mask.png` (maskable, logo nhỏ hơn cho vùng cắt tròn).

Lần đầu mở dự án này trong Claude Code: nếu thư mục chưa là git repo, làm theo `docs/first-run.md`.

## Cách làm việc với anh
- Trả lời bằng tiếng Việt, xưng "em", gọi "anh". Thuật ngữ chuyên ngành giữ tiếng Anh (go-live, SIT/UAT, CR, scope…).
- Ngắn gọn, đưa kết quả trước. Không khen, không nịnh. Thấy yêu cầu có điểm yếu hay rủi ro thì nói thẳng và đề xuất cách sửa.
- Luồng, quy trình thì vẽ sơ đồ text (A --> B). So sánh phương án thì dùng bảng. Còn lại dùng list.
- Chỉ Claude sửa code, anh không sửa cùng.
- Anh hay gửi nhiều ý liên tiếp trong lúc em đang làm. Gom lại xử lý một đợt, rồi báo ngắn: đã làm gì và những file nào thay đổi.
- Thiếu thông tin quan trọng thì hỏi 1 câu ngắn. Không đoán bừa.

## Deploy
```
sửa code --> tăng version (xem dưới) --> tự kiểm thử (dev/) --> commit --> git push origin main --> báo anh --> Pages build ~1 phút --> anh Ctrl+Shift+R
```
- `git push` lên `main` là deploy production.
- Anh đã cho phép (30/11/2026): anh yêu cầu sửa → em sửa, tự kiểm thử, **tự push lên `main`**, rồi báo anh ngắn gọn (đã sửa gì, file nào, version mới). Không cần hỏi lại trước khi push. Smoke test fail thì không push, báo anh.
- Phiên cloud: làm trên nhánh `claude/...` của phiên, xong thì merge vào `main` và push cả hai.
- Trạng thái từng chức năng hiện tại: `docs/status.md` (đọc khi cần, cập nhật khi sửa tính năng).
- Mỗi lần đổi file tĩnh, phải đổi đủ 3 chỗ:
  1. `index.html`: `?v=N` trên mọi `<link>`/`<script>`
  2. `sw.js`: `const C="aron-vN"`
  3. `core.js`: `const APP={ver:"1.0.x",date:"YYYY-MM-DD"}`
- Hiện tại: `?v=58`, `aron-v58`, `1.0.57` (manifest.json trong index.html cũng mang `?v=`).
- Cách cũ (trước Claude Code): anh tự kéo file lên GitHub. Nếu anh vẫn muốn làm vậy thì báo danh sách file đã đổi.

## Kiến trúc
- Static vanilla JS, không framework, không bước build. Thư viện CDN (jsdelivr, ghim version), chỉ tải khi cần:
  - `@supabase/supabase-js@2.45.4`
  - `xlsx@0.18.5`, `pdfmake@0.2.20`, `docx@9.5.1`
- Thứ tự script trong `index.html`: config → email-template → core → flows → info → cal → sales → logs → admin → mail → report → login → `boot()`.
  - Biến `const` top-level dùng chung giữa các file (classic script).
  - Code chạy lúc load không được gọi hàm của file nạp sau.
- File chính:
  - `config.js`: Supabase URL + publishable key (công khai theo thiết kế). Để trống thì app chạy chế độ local (localStorage key `aron_sales_v2`).
  - `core.js`: tiện ích, hằng số domain, model, normalize, Store (Supabase/local), shell/sidebar, layout, date enhancer, file đính kèm, lịch thu (`schedEditor`), `docDrawer`, `dataModal`, `boot`.
  - `flows.js`: trang Quản lý Accounts (luồng văn bản: Danh sách / Sơ đồ / Timeline, nhắc việc, biểu đồ), `flowWizard` (Hợp đồng mới).
  - `info.js`: Danh bạ / account (`accDrawer`). `cal.js`: lịch + công việc (`taskDrawer`) + ghi chú nhanh (`noteModal`, `notesHTML`). `sales.js`: funnel cơ hội (`oppDrawer`). `logs.js`: Log tác vụ + chứng từ (`logDrawer`, `evidenceURL`, `shrink`, `safeName`).
  - `admin.js`: Quản trị truy cập (chỉ admin). `mail.js`: trang Email thông báo (công tắc, người nhận, mốc nhắc, lịch sắp gửi, nhật ký `aron_mail_log`; chỉ admin sửa, `canMail()`). `report.js`: xuất Excel / PDF / Word, `wipeModal`. `login.js`: màn hình đăng nhập.
  - `email-template.js`: mẫu email + quy tắc gửi `aronMailCfg(db)` (đọc `DB.settings.mail`), dùng chung với Edge Function `aron-mail`.
    - `supabase/functions/aron-mail/tpl.js` = `email-template.js` + dòng `export { aronEmail, aronMailCfg };`. Sửa `email-template.js` thì build lại `tpl.js` và deploy lại `aron-mail`.
  - `demo.js`: dữ liệu mẫu (chỉ nạp khi preview).
- Dữ liệu: một object `DB = {version:3, settings, accounts, docs, tasks, opps, logs, notes}`.
  - `settings.mail`: `{on, hour, days[], max, exp, miles, due, dueMiles, od, odDays[], task, fu, req, reqTo, from}` (xem đầu `email-template.js`). Người nhận nhắc hạn là `settings.notifyTo`. Thiếu khóa = mặc định.
  - `tasks[].pct`: tiến độ 0–100, nấc 10 (thanh kéo ở Checklist + form công việc). Kéo tới 100% = hoàn thành.
  - `tasks[].sub[]`: mục con `{t, done}`. Có mục con thì tiến độ tự tính = số mục xong / tổng (`subPct`, thanh kéo khóa); tick đủ hết = hoàn thành (`subToggle`).
  - `settings.pms`: danh sách PM `[{name, title}]` cho ô "Người phụ trách (PM)" (`pmHTML` trong core.js). Văn bản vẫn lưu `owner` = tên PM. Dữ liệu cũ chưa có thì `normalize()` lấy từ các PM đã nhập ở văn bản.
  - `notes[]`: ghi chú nhanh `{id, title, body, at}` (`at` = ISO lúc lưu), hiện ở trang Lịch & Ghi chú.
  - Chế độ Supabase (từ 1.0.56): mỗi thành viên 1 kho riêng trong `aron_store`. Kho của master là dòng `'main'` (dữ liệu có từ trước); thành viên khác `'u:<uid>'` (tự tạo trống lần đầu đăng nhập). Cột `owner`, `owner_email`.
    - Thành viên chỉ đọc / ghi kho của mình (chặn ở server bằng RLS). Admin đọc / ghi mọi kho: menu trái "Xem dữ liệu: …" (hoặc Dữ liệu & Cài đặt) chọn Của tôi / từng thành viên (sửa được) / Tất cả thành viên (gộp, chỉ xem, `Store.viewAll`). Đang xem kho người khác thì có dải báo trên trang (`vbarSet`).
    - `Store.own` = kho của mình, `Store.sid` = kho đang xem, `Store.sOwner` = uid chủ kho đang xem. `supaPull` / `supaPush` theo `Store.sid`.
    - File đính kèm: kho `main` giữ đường dẫn cũ (`hd/...`, `yyyy/mm/...`); kho thành viên dùng `u/<uid>/...` (`filePre()`).
    - Cài đặt email (`settings.mail`) và thông tin tác giả (`settings.about`) là cài đặt chung, nằm ở kho `main`; thành viên đọc thông tin tác giả qua RPC `aron_about`. Trang Email thông báo chỉ mở khi đang ở kho `main` (`canMail`).
    - Không còn quyền "Chỉ xem": thành viên nào cũng sửa được kho của mình (`role` luôn `edit`).
  - `normalize()` chuyển dữ liệu cũ sang dạng mới. Mọi thay đổi model phải có nhánh chuyển đổi ở đây.
  - Lưu bằng `commit()`.

## Model văn bản (`DB.docs`)
- `type`: `Contract` | `Appendix` | `CR (FOC)`. `draft` = nháp. `parentId` gắn Phụ lục/CR vào hợp đồng gốc (một "luồng").
- `status`: Discussing, Signed, Processing, Testing (SIT/UAT), GoLive, Completed, Pending, Cancelled.
  - `Completed` do `autoStatus()` tự đặt khi thu đủ. Không chọn tay khi văn bản có giá trị.
  - Thu thiếu lại thì trả về `prevStatus`.
- `platform`: xem `PLATFORMS` (`PLAT_FIX` đổi tên cũ). `kind` "Oracle License" (không phải "License"). Nhãn người phụ trách: "Người phụ trách (PM)".
- Lịch thu `sch:2`, `installments[]`. Mỗi kỳ gồm:
  - `id`, `pi` (thứ tự giai đoạn, chỉ có khi có chia giai đoạn), `phase` (tên)
  - `pct` (% HĐ), `ppct` (% giai đoạn), `amount`
  - `dm`: điều kiện thu, một trong:
    - `date`: ngày cố định, lưu ở `due`
    - `sign` / `eff`: sau ngày ký / ngày hiệu lực + `days`
    - `bb` / `golive` / `cond`: khi có ngày hoàn thành `done` + `days`; riêng `cond` có thêm `cond` (text)
  - `due`: luôn là hạn đã tính sẵn (`insDue`). `installments()` tính lại hạn cho `sign`/`eff` theo ngày ký/hiệu lực hiện tại.
  - `paid`, `paidDate`. Đã thu mà chưa có ngày thu vẫn tính là đã thu; khi cần xếp theo năm / kỳ báo cáo dùng `paidOn(i,d)` = ngày thu → hạn thu → ngày hiệu lực → ngày ký.
  - `fix`: true = % / số tiền do người dùng nhập tay (giữ nguyên khi tự chia). Thiếu = lịch 1 đợt thì tự chia, nhiều đợt thì coi như nhập tay.
  - `docs[]`: chứng từ thu tiền, `t`: `bb` / `hd` / `dn` / `k`
  - Dữ liệu cũ dạng `terms: "25-50-25"` được `toSch2()` chuyển sang.
  - Điều kiện tự gõ được nhớ trong `DB.settings.payConds`.
- `files[]`: file văn bản, `cat`: `sign` (bản đã ký) / `rel` (tài liệu liên quan).
  - Nằm ở Supabase Storage bucket `evidence`, đường dẫn `hd/yyyy/mm/...`.
  - Chỉ upload được ở chế độ Supabase. Gỡ file chỉ xóa khỏi Storage khi bấm Lưu.
- Phụ lục điều chỉnh HĐ gốc (`mode: "amend"`, từ 1.0.47). Phụ lục thường (không có `mode`) = bổ sung, tính riêng như cũ.
  - Không có lịch thu riêng (`installments=[]`). Đã ký (không nháp, không Đang trao đổi / Hủy) thì `amendApply` áp vào HĐ gốc: HĐ `installments` = lịch hiện hành, `endDate` theo phụ lục, `amendV` += chênh lệch. HĐ `value` giữ giá trị ký ban đầu.
  - Phụ lục: `value` = chênh lệch (doanh số tính theo ngày ký phụ lục); `amend = {value: giá trị HĐ sau điều chỉnh, endDate, rows, on, at, base}`, `base` = HĐ ngay trước khi áp dụng.
  - Tiền thu / còn lại dùng `planValue(d)` (HĐ = value + amendV, phụ lục điều chỉnh = 0). Doanh số ký dùng `docValue(d)`.
  - Bỏ áp dụng (`amendRevert`): chỉ phụ lục điều chỉnh mới nhất, và đợt nó thêm / tăng chưa thu vượt số cũ (`amendBlock`). Sửa phụ lục đang áp dụng (mới nhất) thì thay lịch, giữ `base`.
  - Hiển thị: `amendVersions` (bản gốc → từng phụ lục), `amendTags` (đợt thêm / sửa theo phụ lục nào), `amendCompare` (bảng so sánh). `normalize()` tự tính lại `amendV`.
- Account: `src` = `existing` | `new` (tag "Sales mới").

## UI: quy ước bắt buộc
- Thiết bị chuẩn để kiểm thử: iPhone 15 Pro (393×852) cho mobile, iPad mini 6 (744×1133) trở lên cho tablet, desktop 1440 (và 1280). Không được tràn ngang. Kiểm tra cả light và dark (`data-theme`).
- Layout có 3 chế độ: auto / desktop / mobile (`html.lay-m` dùng lại các media rule max-width qua `buildLayM`).
  - Trong app chỉ có switch Desktop ⇄ Mobile. Gạt về đúng layout tự nhiên của màn hình thì quay lại auto.
  - Màn hình đăng nhập giữ 3 lựa chọn.
- Ô ngày luôn hiển thị dd/mm/yyyy và gõ liền được (01082026 → 01/08/2026). Code vẫn đọc/ghi `value` dạng ISO qua enhancer, không cần xử lý riêng.
- Icon vẽ bằng `S(path,size)`: viewBox 24, nét stroke cùng một kiểu.
  - Loại văn bản dùng icon `.mk` (CSS mask): Hợp đồng = giấy có chữ ký, Phụ lục = giấy có dấu +, CR miễn phí = hộp quà, Nháp = giấy viền đứt + bút.
  - Trạng thái hợp đồng dùng icon nhỏ `.sti` (`lifeOf`, `stDot`, `SLEG` trong core.js), không dùng chấm tròn. Thứ tự chú thích: Chưa ký = đồng hồ cát (xám) → Đã ký = bút + check (xanh lá) → Go-live = chữ LIVE đỏ nhấp nháy → Hoàn tất = vòng tròn check (xanh lá) → Đã dừng (Hủy / Tạm dừng) = X trong vòng tròn (cam). Văn bản Hủy vẫn mờ cả dòng.
  - Không dùng 2 icon cùng dáng cho 2 nghĩa khác nhau (đã rà ở 1.0.39): file đính kèm = kẹp giấy (khác icon loại văn bản), Nạp dữ liệu mẫu = bình thí nghiệm (khác Xuất lịch = mũi tên tải), Xuất báo cáo = biểu đồ cột (khác icon văn bản), trạng thái không dùng bút chì trơn (nút Sửa) hay X trơn (nút Đóng).
- Chữ trên UI: tiếng Việt, ngắn. Không đưa gợi ý áp đặt (kiểu "4 kỳ theo quý"). Mô tả chỉ nói chức năng.
- Chữ gợi ý / ví dụ trong ô nhập không dùng tên công ty khách hàng (BGPVN…); dùng "ARON".
- Không vẽ vạch màu bên trái trên khung bo góc (bị cong thành hình "(", anh thấy xấu). Muốn nhấn: dùng nền màu, hoặc vạch thẳng với cạnh trái vuông.
- Chi tiết các quyết định UI anh đã chốt: @docs/decisions.md

## Supabase và bảo mật
@docs/supabase.md

Quy tắc cứng:
- Không đưa secret vào repo. `service_role` chỉ nằm trong env của Edge Function. Khóa API bên ngoài (Brevo) chỉ nằm trong Supabase Vault. Claude không tự nhập mật khẩu, API key, SMTP hay `service_role`; anh tự dán.
- Trước mọi thay đổi có thể làm mất dữ liệu: backup `aron_store` sang `aron_store_history` (có `note`).
- Supabase Auth giữ "Confirm email" = ON.
- Không hard-code thông tin cá nhân vào repo; thông tin cá nhân chỉ lưu trong DB.
- Profile chỉ master admin (`hailongkq@live.com`, hằng `MASTER` trong `core.js`) được sửa. Màn đăng nhập không hiện profile.

## Kiểm thử
- Preview local có dữ liệu mẫu: `python dev/preview.py` rồi mở http://localhost:8766/.
  - Script chép app vào `.preview/`, để trống config, nạp `demo.js`.
  - Muốn reset dữ liệu mẫu: xóa localStorage.
- Smoke test: lần đầu chạy `npm install && npx playwright install chromium`, sau đó `node dev/smoke.js` (`SHOTS=1` để chụp ảnh vào `dev/out/`).
  - Kiểm tra lỗi JS và tràn ngang trên iPhone 15 Pro / iPad mini 6 / desktop cho mọi trang.
  - Chạy lại sau mỗi đợt sửa, kèm chụp màn hình phần vừa sửa để tự xem.
- Upload/Storage và gọi Edge Function không chạy được ở preview local. Phải test trên bản thật với tài khoản thật.

## Việc còn treo
- 30/11/2026: đã xóa dữ liệu test trên Supabase, anh bắt đầu nhập dữ liệu thật. Từ đây mọi thay đổi có thể mất dữ liệu phải backup trước (quy tắc ở trên).
- 30/11/2026 anh chốt KHÔNG dùng Brevo: chỉ dùng email mặc định của Supabase (2 email/giờ, chỉ gửi tới email thuộc team tổ chức Supabase). Email nhắc hạn tự động (`aron-mail`) vì vậy chưa gửi được; không nhắc lại Brevo trừ khi anh hỏi.
- Chưa test bằng phiên đăng nhập thật:
  - xác nhận xóa qua email (mã OTP mẫu "Reauthentication" của Supabase Auth). Thành viên ngoài team Supabase có thể không nhận được mã.
  - upload chứng từ / file hợp đồng
  - đặt mật khẩu thành viên (Edge Function `aron-set-password`)
- Email nhắc hạn tự động (`aron-mail`) chỉ đọc kho `main` (dữ liệu của anh); kho riêng của thành viên chưa có email nhắc.
- Edge Function `aron-mail` đang chạy `tpl.js` bản trước 1.0.35 (chữ "Kỳ thu", tên "ARON Sales"); repo đã đổi sang "Đợt thu", "ARON [CRM] Tool" (1.0.43) và tính phụ lục điều chỉnh HĐ gốc (1.0.47). Khi bật gửi email phải deploy lại `aron-mail` (index.ts + tpl.js).
- Tải file lên nhưng không bấm Lưu thì file bị bỏ lại trong Storage (chấp nhận được).
- Lịch sử git (repo public) vẫn còn email cá nhân ở các commit cũ (`notifyTo` mặc định trước 1.0.37). Code hiện tại đã bỏ; muốn xóa hẳn phải viết lại lịch sử git (hỏi anh trước).
