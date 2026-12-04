# Trạng thái chức năng hiện tại

Cập nhật: 04/12/2026, bản 1.0.58. Sửa tính năng nào thì cập nhật mục đó.

## Khung chung
- Menu trái desktop: Quản lý Accounts · Quản lý Sales · Danh bạ · Lịch & Ghi chú (badge việc quá hạn) · Log tác vụ. Dưới: Dữ liệu & Cài đặt, switch Giao diện, switch Sáng/Tối, trạng thái lưu.
- Mobile: tab bar đáy (Accounts · Sales · Danh bạ · Lịch · Log · Dữ liệu) + nút đổi layout ở góc trên.
- Top bar mọi trang: chọn Account (lọc toàn app), tìm kiếm, Xuất báo cáo, Tạo mới (ID Khách hàng → Luồng hợp đồng → Văn bản nhánh → Lịch làm việc → Ghi chú nhanh → Log tác vụ).

## Quản lý Accounts (`flows.js`)
- 6 KPI: Tổng Accounts, Doanh số, Doanh thu, Còn phải thu, Quá hạn thu, Sắp hết hạn.
- Biểu đồ: doanh số/doanh thu theo năm, tình trạng thu tiền, dòng tiền dự kiến 6 tháng.
- Luồng hợp đồng: Danh sách / Sơ đồ / Timeline; lọc năm, tình trạng (hiệu lực, sắp hết hạn, còn phải thu, nháp), loại văn bản.
- Chọn 1 account: thẻ account + key contact, số văn bản theo loại, biểu đồ riêng, cây HĐ gốc → PL/CR theo năm.
- Nhắc việc: Hết hạn trong N ngày, Kỳ thu quá hạn, Kỳ thu đến hạn, Chưa cập nhật Đã ký?, Việc 7 ngày tới; tạo việc theo dõi từ nhắc việc.

## Văn bản (`docDrawer`) và Hợp đồng mới (`flowWizard`, 5 bước)
- Trường: nháp, account, loại, mã, trạng thái, tên, nền tảng, hạng mục, PM (chọn từ danh sách PM, thêm / sửa / xóa ngay trong ô), file (Bản đã ký / Tài liệu liên quan), ngày ký / hiệu lực / hết hạn, tự gia hạn, nhắc trước, gửi email, ghi chú.
- Lịch thu: kỳ % ⇄ tiền, "Thu khi" (5 điều kiện + điều kiện khác + chia định kỳ), đã thu + ngày, chứng từ theo kỳ, chia giai đoạn, dòng tổng khớp/lệch.
- Wizard bước 5: tự tạo việc "Chuẩn bị gia hạn".

## Quản lý Sales (`sales.js`)
- 6 KPI: Cơ hội mở, Giá trị pipeline, Giá trị kỳ vọng, Đã chốt, Dự kiến chốt tháng này, Follow-up trễ.
- Phễu theo giai đoạn, Follow-up sắp tới, Kanban kéo thả: Lead mới → Thuyết phục → Báo giá → Hợp đồng → Triển khai, + Hoãn lại.
- Cơ hội: account hoặc khách tiềm năng, liên hệ, giai đoạn, xác suất, giá trị, dự kiến chốt, nền tảng, hạng mục, nguồn, bước tiếp theo + hạn, log tiếp cận (7 kênh).
- Thắng → mở Hợp đồng mới điền sẵn (`wonToFlow`, cần có account).

## Danh bạ (`info.js`)
- Lọc Tất cả / Key account; bảng: ngành, key contact, doanh số, phải thu, số văn bản.
- Account: Sẵn có / Sales mới, Key account, ID (đổi được, tự cập nhật tham chiếu; dùng được tiếng Việt có dấu, chặn trùng chỉ khác dấu, báo trước "Sẽ lưu là …"), ngành (xổ chọn + Ngành khác…), tên, địa chỉ, MST, người đại diện, nhiều người liên hệ, ghi chú.

## Lịch & Ghi chú (`cal.js`)
- 4 KPI: hôm nay, quá hạn, họp 7 ngày, đã xong. Lịch Tháng / Tuần, hiện hạn HĐ + kỳ thu + follow-up, kéo thả dời lịch, bấm ngày trống để thêm.
- Checklist + nhập nhanh tiếng Việt tự nhiên (Enter = thêm nhanh; nút + = mở form việc mới, điền sẵn theo câu đã gõ). Thanh tiến độ kéo nhanh nấc 10% ở từng việc (`pct`), 100% = hoàn thành.
- Ghi chú nhanh (`DB.notes`): khung "Ghi chú" dưới Checklist; bấm để sửa/xóa. Việc: Công việc / Lịch họp, giờ, thời lượng, địa điểm, thành phần, account, văn bản, ưu tiên, checklist con, dời sang mai.
- Nút "Xuất lịch" trên thanh lịch: 1 file .ics (công việc & lịch họp, hạn HĐ & kỳ thu, follow-up; từ hôm nay / toàn bộ; theo account đang chọn) cho Outlook / Google / Apple.

## Log tác vụ (`logs.js`)
- 4 KPI: tổng năm, tháng này, chờ hoàn ứng, chứng từ. Liên kết thư mục OneDrive (Chrome/Edge desktop).
- Biểu đồ theo tháng, theo loại; nhật ký theo tháng, lọc năm + 6 loại.
- Log: ngày, loại, số tiền, account, nội dung, thanh toán bằng, hoàn ứng, chứng từ ảnh/PDF (nén ~1800px).

## Báo cáo (`report.js`) và Dữ liệu & Cài đặt (`dataModal`)
- Báo cáo: Luồng văn bản / Doanh số & doanh thu / Cả hai; preset thời gian; phạm vi; kèm nháp, kèm pipeline; PDF / Word, xem trước. Excel: Accounts, Văn bản, Kỳ thanh toán, Cơ hội, Chi phí.
- Xóa account: mã email 1 lần / 24 giờ (`dangerBox`, `codeBind`); sai lần 4 → thành viên bị khóa, admin chờ 24 giờ. Xóa toàn bộ / Nhập JSON / Nạp mẫu (admin): cần 1 thành viên đang dùng đồng ý qua email (`wipeFlow`, `wipeCheck`), không có ai thì tự xác nhận. Server chặn + tự backup.
- Dữ liệu: file OneDrive `aron-data.json`, xuất/nhập JSON, nhắc trước + email nhận, xem trước email, nạp dữ liệu mẫu, xóa toàn bộ, About (phiên bản, tác giả).

## Email thông báo (`mail.js`, Edge Function `aron-mail`)
- Gửi từ Supabase: pg_cron mỗi giờ → `aron-mail` → Brevo. Không cần Apps Script.
- Quy tắc: công tắc tổng, giờ gửi, ngày gửi, tối đa email/ngày; loại: văn bản sắp hết hạn (mốc), kỳ thu sắp đến hạn (mốc), kỳ thu quá hạn (thứ gửi riêng), việc & lịch họp trong ngày, follow-up Sales, yêu cầu truy cập (người nhận riêng); email tài khoản luôn bật.
- Kết nối Brevo: email người gửi, khóa API (Vault), trạng thái khóa, Gửi thử ngay.
- Sắp gửi 14 ngày (tính bằng `aronEmail`), Nhật ký gửi (`aron_mail_log`), Văn bản nhận nhắc hạn (lọc, bật/tắt từng văn bản, lần nhắc tới).

## Đăng nhập & Quản trị (`login.js`, `admin.js`)
- Đăng nhập (quên mật khẩu) / Lần đầu sử dụng / Yêu cầu truy cập; chọn giao diện 3 mục.
- Admin: thêm người dùng, quyền Sửa/Xem, gỡ, mở khóa (tài khoản nhập sai mã quá 3 lần), duyệt/từ chối yêu cầu, phiên đăng nhập, Đặt MK, Xem MK (chỉ MK do admin đặt, người dùng chưa tự đổi; lưu Vault).

## Vấn đề đã biết (chưa sửa)
- Sales chưa có trạng thái "Thua" riêng; cơ hội thua đang nằm ở "Hoãn lại" + ghi chú "[Thua]" → lẫn số liệu.
- Xem thêm mục "Việc còn treo" trong `CLAUDE.md`.

## Lịch sử phiên bản (tóm tắt)
- 1.0.0–1.0.7 (28/11): dựng app, đăng nhập, quản trị, Sales, Log tác vụ, báo cáo PDF/Word, trang tác giả.
- 1.0.8 (29/11): bố cục Tự động/Máy tính/Di động, zoom Sơ đồ, đổi giai đoạn Sales (Lead mới → … → Triển khai + Hoãn lại).
- 1.0.10–1.0.12: switch Desktop/Mobile, admin xem phiên đăng nhập, Đặt MK.
- 1.0.15–1.0.16: lịch thu mới (giai đoạn, % ⇄ tiền, Thu khi, chứng từ kỳ), bỏ Chờ nghiệm thu, file văn bản, phân loại account, PM.
- 1.0.17 (30/11): Ghi chú nhanh, nút + Checklist mở form việc mới, menu đổi tên Lịch & Ghi chú.
- 1.0.18 (30/11): Quản trị truy cập: ô Quyền đủ rộng (không mất chữ "Xem & sửa"), bố cục 1 cột khi màn ≤1300px.
- 1.0.19 (30/11): trang Email thông báo, Apps Script đọc công tắc + ghi nhật ký `aron_mail_log`, nháp không gửi email.
- 1.0.20 (30/11): Xem lại MK admin đã đặt (Vault, tự hủy khi người dùng đổi MK), ô Tên rộng hơn, trang Quản trị 1 cột, căn nút Gỡ.
- 1.0.21 (30/11): bỏ Apps Script, email gửi từ Supabase (cron mỗi giờ + Brevo), quy tắc gửi chỉnh trong app (giờ, ngày, loại, mốc, giới hạn), thêm loại kỳ sắp đến hạn / việc trong ngày / follow-up; thanh tiến độ % cho Checklist.
- 1.0.22 (30/11): bỏ nút .ics trong form công việc, thêm "Xuất lịch" toàn bộ ra 1 file .ics chuẩn RFC 5545 (múi giờ VN, UID cố định).
- 1.0.23 (30/11): việc ưu tiên cao nổi bật (nền đỏ nhạt, vạch đỏ, nhãn cờ, lên đầu nhóm), ưu tiên thấp mờ đi; áp dụng cả chip lịch; sửa thanh % mất vạch khi rê chuột.
- 1.0.24 (30/11): Account ID đổi được (cập nhật dây chuyền), ô Ngành nghề / Nền tảng / Nguồn thành xổ chọn + "khác…", ưu tiên cao hiển thị nhẹ nhàng (vạch cam, cờ nhỏ), bỏ "Hạn hoàn thành / nghiệm thu" (form, nhắc việc, báo cáo; KPI báo cáo thay bằng "Đang triển khai").
- 30/11: xóa dữ liệu test trên Supabase để nhập dữ liệu thật (giữ cài đặt, thành viên). Backup: `aron_store_history` bản ghi note "backup truoc khi xoa du lieu test…" (8 công việc thử).
- 1.0.25 (30/11): người liên hệ dạng thẻ (Key contact rõ ràng, Email rộng, báo email sai), số liệu trang chi tiết account không tràn chữ trên mobile.
- 1.0.26 (30/11): sửa thẻ người liên hệ ở trang chi tiết account bị bóp trên mobile (trùng class `.cgrid` với form, lỗi từ 1.0.25); thẻ giãn kín chiều ngang, email dài xuống dòng tại @.
- 1.0.27 (30/11): account bỏ ô Website, thay bằng "Người đại diện" (`rep`) ở form, trang chi tiết, Excel sheet Accounts. Dữ liệu `website` cũ (nếu có) vẫn giữ trong DB, không hiển thị.
- 1.0.28 (30/11): xóa account, xóa toàn bộ, nhập JSON, nạp dữ liệu mẫu phải nhập mã gửi tới email đăng nhập; server chặn xóa account khi chưa xác nhận, tự backup trước mỗi lần xóa account/văn bản (migration `aron_confirm_delete`).
- 1.0.29 (30/11): bỏ hướng Brevo. Luật xóa mới: 1 mã email / 24 giờ, dùng 1 lần; sai lần 4 thành viên bị khóa (admin mở lại), admin chờ 24 giờ; xóa / thay toàn bộ cần 1 thành viên đang dùng đồng ý qua email; nhập JSON chỉ admin (migration `aron_confirm_rules`).
- 1.0.30 (30/11): sửa lỗi đổi Account ID không ăn khi gõ chữ có dấu ("ĐPM" bị cắt thành "PM" trùng ID cũ); nay tự bỏ dấu (Đ → D), báo trước ID sẽ lưu (`accIdNorm`). Áp dụng cả account mới trong Hợp đồng mới.
- 1.0.31 (30/11): Account ID dùng được tiếng Việt có dấu (`accIdNorm` NFC, `accClash` chặn trùng chỉ khác dấu); tìm kiếm mọi trang không phân biệt dấu (`fold`, `qHit`).
- 1.0.32 (01/12): menu Tạo mới đổi "Hợp đồng mới" → "Luồng hợp đồng" (cả các dòng hướng dẫn).
- 1.0.33 (01/12): ô Người phụ trách (PM) có danh sách sẵn (tên + chức danh), thêm / xóa ngay trong ô (`DB.settings.pms`), dùng ở form Văn bản và Hợp đồng mới.
- 1.0.34 (01/12): nút sửa PM (tên, chức danh) cạnh nút xóa trong danh sách PM; đổi tên PM tự cập nhật các văn bản đang gán.
- 1.0.35 (01/12): đổi "Kỳ" thành "Đợt" ở lịch thu tiền, nhắc việc, lịch, báo cáo, Excel (sheet "Đợt thanh toán"), trang Email thông báo và mẫu email; giữ "kỳ" nghĩa thời gian (định kỳ, chu kỳ, trong kỳ).
- 1.0.36 (01/12): sửa lỗi trùng class `.kc` (nút Key contact, từ 1.0.25) làm ô nhập lịch thu bị bóp / mờ; ô nhập lịch thu nền sáng, viền rõ; "→ Hạn thu", "ngày thu" đi liền ô ngày; tự chia % cho đủ 100% (cờ `fix`); mặc định chỉ mở 1 đợt.
- 1.0.37 (01/12): rà soát tổng: chặn bấm đúp nút Tạo / Cập nhật (tránh tạo trùng), hỏi khi tạo văn bản trùng mã (mở để cập nhật / vẫn tạo mới), nút bản ghi đã có đổi thành "Cập nhật", Tự gia hạn tiếng Việt, đường dẫn OneDrive mới, bỏ email cá nhân khỏi code, xem / xóa điều kiện thu đã lưu (Dữ liệu & Cài đặt), ô xổ chọn đổi `data-pick` → `data-pk` (tránh trùng với chọn account), manifest tên + màu mới.
- 1.0.38 (01/12): trạng thái hợp đồng đổi từ chấm tròn sang icon: Đã ký (bút + check), Go-live (LIVE đỏ nhấp nháy), Chưa ký (bút + dòng ký trống), Hoàn tất (check xanh lá), Đã dừng (X cam, gồm Hủy + Tạm dừng).
- 1.0.39 (01/12): sắp chú thích trạng thái Chưa ký → Đã ký → Go-live → Hoàn tất → Đã dừng; Đã ký xanh lá; Chưa ký = đồng hồ cát; Đã dừng = X trong vòng tròn cam; file đính kèm = kẹp giấy, không tràn khung ở Sơ đồ; khung account ở Sơ đồ nhẹ hơn (key account nền cam nhạt); Nạp dữ liệu mẫu = bình thí nghiệm; Xuất báo cáo = biểu đồ cột.
- 1.0.40 (01/12): Sơ đồ / Danh sách / Nhắc việc không cắt chữ, xuống dòng khi thiếu chỗ, tên công ty in đậm dòng riêng; Timeline: tiêu đề rõ nghĩa (Ký trong năm, Đã thu trong năm, N văn bản hết hạn), icon theo loại sự kiện thay chấm tròn; đã thu chưa có ngày thu vẫn tính đã thu (`paidOn`), áp dụng Timeline, biểu đồ, báo cáo.
- 1.0.41 (02/12): đổi tên app thành "∆R🅞N [CRM]" (tab, cài app, iPhone; dưới logo ghi "[CRM]"; PDF / Word / email / lịch ghi "ARON [CRM]"); icon app khi cài trên Windows / Android đổi sang logo ARON (giống iOS), bỏ icon xanh lá cũ (`icon-192/512.png`, `icon.svg`).
- 1.0.42 (02/12): menu trái thêm số phiên bản cạnh "[CRM]", căn giữa dưới logo ARON; bấm vào số phiên bản mở thông tin tác giả.
- 1.0.43 (02/12): đổi tên "[CRM]" thành "[CRM] Tool" ở mọi chỗ: dưới logo (menu trái, màn đăng nhập), tab trình duyệt, tên khi cài app, màn hình iPhone ("∆R🅞N [CRM] Tool"); PDF / Word / email / file lịch ("ARON [CRM] Tool"). Edge Function `aron-mail` chưa deploy lại.
- 1.0.44 (02/12): "[CRM] Tool" dưới logo thành tên app (đậm, cam, glow nhẹ; màn đăng nhập cùng kiểu); số phiên bản dời xuống cuối menu trái, cạnh trạng thái lưu.
- 1.0.45 (02/12): "[CRM] Tool" ở menu trái giữ cỡ chữ đậm như 1.0.44, giãn khoảng cách chữ cho bằng đúng bề ngang logo ARON.
- 1.0.46 (02/12): Luồng hợp đồng (Danh sách): gộp "Mở hết" và "Thu gọn" thành 1 nút tự đổi theo trạng thái các nhánh.
- 1.0.47 (02/12): Phụ lục "Điều chỉnh HĐ gốc": thay giá trị / lịch thu / ngày hết hạn của HĐ khi phụ lục đã ký, HĐ vẫn xem được bản gốc (nút "Xem bản gốc / so sánh", nhãn đợt "PL thêm / sửa"); bỏ áp dụng khi hủy / xóa phụ lục (có chặn nếu đã thu). Excel thêm cột Điều chỉnh, Nguồn, Trước điều chỉnh; sửa lệch định dạng số cột Giá trị (sheet Văn bản). Email: mẫu đã tính phụ lục điều chỉnh (chưa deploy `aron-mail`).
- 1.0.48 (03/12): Công việc: lưu sang account khác account đang lọc thì chuyển xem Tất cả Accounts (trước đó việc "mất" khỏi lịch); Checklist hiện "x/y mục con", bấm mở / tick ngay; tiến độ tự tính theo mục con, tick đủ = hoàn thành; chip lịch có số mục con. Chữ gợi ý ô nhập đổi tên khách hàng thành ARON.
- 1.0.49 (03/12): bỏ dòng chú thích nhỏ dưới ô thêm nhanh của Checklist (chuyển vào tooltip).
- 1.0.50 (03/12): form công việc: kéo thả đổi thứ tự mục con (chuột + cảm ứng, phím ↑ ↓).
- 1.0.51 (03/12): Checklist công việc: tiêu đề nhóm thành dải màu riêng (Quá hạn đỏ, Hôm nay navy, 7 ngày tới xanh dương, Sau đó xám, Đã xong xanh lá) để không lẫn thành 1 danh sách.
- 1.0.52 (03/12): Checklist: mã khách hàng ở dòng phụ thành nhãn nhẹ (nền navy nhạt, chữ đậm vừa).
- 1.0.53 (04/12): mục con: nút dời lên / xuống, kéo thả mượt (dòng đi theo tay), Enter thêm mục mới ngay dưới, Backspace ở dòng trống xóa dòng; ô mục con tự giãn khi chữ dài. Checklist gọn hơn: đường kẻ mảnh giữa các việc, thanh tiến độ mảnh.
- 1.0.54 (04/12): Lịch & Ghi chú: bỏ ô thêm nhanh, nút + lên ngang tiêu đề Checklist; mỗi nhóm việc và Ghi chú tối đa 3 mục rồi cuộn trong nhóm; desktop: khung bên phải cao bằng bảng lịch, chữ nhỏ lại.
- 1.0.55 (04/12): bỏ vạch trái cong hình "(" ở dải tiêu đề nhóm Checklist; chip ưu tiên cao, dòng đang làm nổi: vạch thẳng, cạnh trái vuông.
- 1.0.56 (04/12): dữ liệu riêng từng thành viên (RLS theo kho `aron_store`, file theo thư mục `u/<uid>/`); admin chọn xem từng kho hoặc Tất cả (chỉ xem); bỏ quyền Chỉ xem. Migration `20261204100000_aron_store_per_user.sql`, backup trước khi đổi: `aron_store_history` số 18.
- 1.0.57 (04/12): Checklist công việc & Ghi chú: mỗi nhóm có nút Mở hết / Thu gọn riêng (hiện đủ việc + mở mục con / về 3 việc).
- 1.0.58 (04/12): sửa dải báo "đang xem dữ liệu người khác" hiện trống (màu vàng) khi đang xem dữ liệu của mình.
