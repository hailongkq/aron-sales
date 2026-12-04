# Quyết định UI / nghiệp vụ anh đã chốt

Sắp theo nhóm. Khi sửa code, giữ đúng các điểm này. Muốn làm khác thì hỏi anh trước.

## Chung
- Tên app: "∆R🅞N [CRM] Tool" (02/12/2026, thay "[Sales x Account] Management"; bản 1.0.41–1.0.42 là "∆R🅞N [CRM]"). Tab trình duyệt, tên khi cài app (manifest), tên trên màn hình iPhone: "∆R🅞N [CRM] Tool" (giữ ký tự đặc biệt). Dưới logo ARON (menu trái, màn đăng nhập) ghi "[CRM] Tool". PDF / Word / email / file lịch dùng "ARON [CRM] Tool" (font có thể không có ký tự 🅞). Icon app: logo ARON trên nền navy. Màu nhận diện ARON: navy `#221E5F`, cam `#F4811F`.
- "Made by Khổng Long" chỉ hiện trong Dữ liệu & Cài đặt. Không hiện ở màn đăng nhập và các màn hình khác trong app.
- Menu trái: dưới logo ARON là tên app "[CRM] Tool": chữ đậm (19px, 700), màu cam, glow nhẹ (nhịp chậm), giãn chữ cho bề ngang bằng đúng logo ARON. Không dùng chữ mảnh (anh thấy kỳ). Màn đăng nhập cùng màu / glow, cỡ 28px.
- Số phiên bản (vd v1.0.58) nằm cuối menu trái, cạnh trạng thái lưu. Bấm số phiên bản mở thông tin tác giả.
- Menu trái desktop:
  - Giao diện: switch Desktop/Mobile (xám = Desktop, cam = Mobile), icon đầu dòng đổi theo lựa chọn. Mặc định Tự động.
  - Hiển thị: switch có icon. Sáng = mặt trời cam, tối = trăng khuyết xám nhạt.
- Nút đổi layout nhanh trên mobile: nút đang chọn màu cam, nút còn lại xám nhạt.
- Nút "Tạo mới": mỗi mục 1 dòng, chỉ có icon + tên, không mô tả. Thứ tự:
  1. ID Khách hàng
  2. Luồng hợp đồng (mở form Hợp đồng mới)
  3. Văn bản nhánh
  4. Lịch làm việc
  5. Ghi chú nhanh
  6. Log tác vụ
  - Đã bỏ mục Lịch họp riêng (Lịch làm việc đã có tab lịch họp).
- Menu "Lịch công việc" đổi tên thành "Lịch & Ghi chú" (tab mobile giữ chữ "Lịch").
- Ghi chú nhanh: mở là nhập tiêu đề, Enter xuống nội dung, Ctrl+Enter lưu. Chỉ có tiêu đề + nội dung, không thêm trường khác. Hiện ở khung "Ghi chú" dưới Checklist, mới nhất lên đầu.
- Checklist: các nhóm (Quá hạn / Hôm nay / 7 ngày tới / Sau đó / Chưa hẹn ngày / Đã xong) có tiêu đề là dải màu riêng (không có vạch bên trái) + ô đếm, cách nhóm trên rõ: Quá hạn đỏ, Hôm nay navy, 7 ngày tới xanh dương, Sau đó / Chưa hẹn ngày xám, Đã xong xanh lá (không dùng cam vì cam = ưu tiên cao).
- Checklist gọn vì danh sách có thể rất dài: đường kẻ mảnh giữa các việc, đệm nhỏ, tên 13,5px, dòng phụ 11,5px, thanh tiến độ mảnh (trên điện thoại nút kéo vẫn đủ lớn).
- Checklist: mã khách hàng ở dòng phụ của việc (khi xem Tất cả Accounts) là nhãn nhỏ nền navy rất nhạt, chữ đậm vừa, để lướt là biết của công ty nào.
- Checklist: mỗi việc chưa xong có thanh tiến độ kéo nhanh, nấc 10%. Kéo tới 100% = hoàn thành; tick hoàn thành = 100%, bỏ tick lúc 100% về 90%. Form công việc cũng có thanh "Tiến độ".
- Việc có mục con (Checklist con):
  - Dòng việc ở Checklist ghi "1/3 mục con" (bấm để mở / ẩn danh sách mục con, tick ngay tại đó). Chip trên lịch tháng / tuần có số "1/3".
  - Mỗi dải nhóm (Quá hạn, Hôm nay, 7 ngày tới, Sau đó, Chưa hẹn ngày, Đã xong) và khung Ghi chú có nút riêng tự đổi "Mở hết" / "Thu gọn": Mở hết = hiện đủ mọi việc của nhóm (bỏ giới hạn 3) + mở mục con các việc trong nhóm; Thu gọn = về 3 việc, đóng mục con. Không dùng 1 nút chung cho cả Checklist. Nút chỉ hiện khi nhóm có hơn 3 việc hoặc có việc có mục con.
  - Tiến độ tự tính theo mục con (2 mục, tick 1 = 50%); thanh kéo khóa, ghi "theo mục con 1/2". Tick đủ hết mục con = việc hoàn thành; bỏ tick 1 mục của việc đã xong = mở lại.
  - Tick hoàn thành việc chính = tick hết mục con. Bỏ tick việc chính không đổi mục con.
  - Form công việc: đổi thứ tự mục con bằng nút ↑ ↓ trên mỗi dòng (bấm liên tiếp được), hoặc kéo tay nắm 6 chấm ở đầu dòng (dòng đi theo tay, chuột và cảm ứng; tay nắm đang chọn thì phím ↑ ↓ cũng đổi được). Chỉ hiện nút / tay nắm khi có từ 2 mục.
  - Gõ mục con: Enter = thêm mục mới ngay dưới và nhảy xuống đó; Backspace ở dòng trống chưa tick = xóa dòng, về dòng trên. Ô mục con tự giãn cao khi chữ dài (không cắt chữ).
- Lưu / thêm việc vào account khác account đang lọc (form, ô thêm nhanh, thêm từ ô lịch, Dời sang mai): app chuyển sang xem Tất cả Accounts và báo "gắn account X, đang hiện Tất cả Accounts", không để việc biến mất khỏi lịch.
- Mức ưu tiên việc (nhẹ nhàng, không gây áp lực): Cao = vạch cam mảnh bên trái + cờ nhỏ màu cam trước tên + chữ "Ưu tiên" màu cam ở dòng phụ + tên đậm vừa, xếp lên đầu mỗi nhóm; không nền đỏ, không nhãn khung. Thấp = chữ và thanh % mờ, ghi "Ưu tiên thấp". Chip lịch tháng/tuần: cao = vạch cam mảnh + chữ đậm vừa, thấp = mờ; trong ô ngày xếp việc cao lên trước. Không dùng dấu "!".
- Lịch: không có nút .ics trong form công việc. Nút "Xuất lịch" trên thanh lịch xuất 1 file .ics: chọn Từ hôm nay / Toàn bộ, Công việc & lịch họp, Hạn HĐ & kỳ thu tiền, Follow-up Sales, Gồm việc đã hoàn thành; theo account đang chọn. UID cố định (`task-/doc-/ins-/opp-<id>@aron-sales`).
- Checklist công việc không có ô thêm nhanh (bỏ từ 1.0.54). Nút + nằm ngang tiêu đề "Checklist công việc" (giống nút + của Ghi chú), mở form việc mới như Tạo mới → Lịch làm việc.
- Mỗi nhóm của Checklist (Quá hạn, Hôm nay, 7 ngày tới…) và khung Ghi chú hiện tối đa 3 mục; dư thì cuộn trong nhóm, đáy mờ dần khi còn mục bên dưới. Desktop: khung Checklist & Ghi chú cao bằng bảng lịch, phần Checklist cuộn bên trong, không kéo dài trang.
- Chữ gợi ý / ví dụ trong ô nhập không dùng tên công ty khách hàng (BGPVN…); dùng "ARON" (vd: Taxi đi họp ARON).
- Không vẽ vạch màu bên trái trên khung bo góc: vạch bị cong thành hình "(" (anh thấy xấu, 04/12/2026). Muốn nhấn thì dùng nền màu, hoặc vạch thẳng với cạnh trái vuông (như vạch ưu tiên cao).
- Icon mọi nút cùng một kiểu nét (stroke, góc bo). Không dùng ký hiệu đơn lẻ như dấu ✓ trơn.
- Không để 2 icon na ná nhau cho 2 nghĩa khác nhau. Thêm icon mới thì so với bảng icon hiện có.
- Sơ đồ: khung account nền xám nhạt; key account = nền cam rất nhạt + viền cam mảnh + sao cam (không dùng nền navy đậm).

## Đăng nhập & quản trị
- Màn đăng nhập:
  - 3 tab "Đăng nhập / Lần đầu sử dụng / Yêu cầu truy cập" phải nằm trên 1 dòng ở iPhone 15 Pro.
  - Chọn giao diện giữ 3 mục: Tự động / Desktop / Mobile.
- Quản trị truy cập (chỉ admin):
  - thêm/sửa thành viên (cờ `is_admin`). Đã bỏ quyền "Chỉ xem" (04/12/2026): mỗi thành viên có kho dữ liệu riêng và sửa được kho của mình. Duyệt yêu cầu truy cập: 1 nút "Duyệt".
  - Dữ liệu riêng từng người (04/12/2026): thành viên chỉ thấy dữ liệu của mình, không chồng lấn công việc của nhau. Chỉ admin xem được hết: menu trái "Xem dữ liệu: …" (trên điện thoại ở Dữ liệu & Cài đặt) chọn Của tôi / từng thành viên (xem và sửa được) / Tất cả thành viên (gộp, chỉ xem). Thành viên chưa có dữ liệu hiện mờ. Đang xem kho người khác thì có dải màu vàng nhạt trên trang + nút "Về dữ liệu của tôi". Chế độ Tất cả: dữ liệu của người khác có nhãn tên ("[Mr. Tuấn] …", tên công ty "… · Mr. Tuấn"), mã account trùng tự thêm số (SGPWR-2). Bảng thành viên có nút "Xem dữ liệu" từng người.
  - Dữ liệu có sẵn trước khi tách thuộc kho của anh (master).
  - duyệt yêu cầu truy cập
  - xem phiên đăng nhập gần nhất (RPC `aron_member_logins`)
  - "Đặt MK": admin đặt sẵn mật khẩu, không cần email kích hoạt (Edge Function `aron-set-password`). Chỉ master được đặt mật khẩu cho admin khác.
  - "Xem MK": chỉ hiện với tài khoản có mật khẩu do admin đặt và người dùng chưa tự đổi. Tài khoản tự đặt mật khẩu (Lần đầu sử dụng / Quên mật khẩu) không xem được. MK của admin khác chỉ master xem. Mật khẩu ẩn mặc định, bấm Hiện / Sao chép.
  - Bố cục trang Quản trị: 1 cột (bảng thành viên full width). Ô Tên rộng: desktop ≥14em, tablet ≥10em, mobile 7em (bảng cuộn ngang trong khung). Ô Quyền 8.6–10em. Nút Gỡ căn lề phải.

## Email thông báo
- Không dùng Google Apps Script. Email gửi từ Supabase (pg_cron mỗi giờ → Edge Function `aron-mail` → Brevo).
- Trang "Email thông báo" (menu dưới, cạnh Quản trị truy cập; hoặc Dữ liệu & Cài đặt → Email thông báo). Chỉ quản trị viên được sửa (chế độ local: người có quyền sửa); người khác chỉ xem.
- Quy tắc anh tự chỉnh: giờ gửi (giờ VN), ngày gửi trong tuần, tối đa email/ngày, từng loại email kèm mốc/thứ riêng. Mỗi ngày tối đa 1 email tổng hợp, chỉ gửi khi có mục cần nhắc.
- Loại email: Văn bản sắp hết hạn (mốc còn N ngày), Kỳ thu sắp đến hạn (mốc), Kỳ thu quá hạn (gửi riêng vào thứ chọn, mặc định T2), Việc & lịch họp trong ngày (mặc định tắt), Follow-up Sales tới hạn (mặc định tắt), Yêu cầu truy cập mới (gửi ngay).
- Kết nối gửi: email người gửi (xác minh trên Brevo) + khóa API (dán trong app, lưu Vault, không xem lại được) + nút "Gửi thử ngay".
- Công tắc tổng Bật / Tạm dừng + bật/tắt từng loại: Nhắc văn bản sắp hết hạn, Kỳ thu quá hạn, Yêu cầu truy cập mới. Email tài khoản (Supabase Auth) luôn bật, chỉ hiển thị.
- Người nhận nhiều email cách nhau dấu phẩy. Mốc nhắc chỉnh được (mặc định 45, 30, 15, 7, 3, 1, 0).
- "Sắp gửi" 14 ngày tới tính bằng chính `aronEmail` (giống Edge Function). Bật/tắt email từng văn bản ngay trong danh sách.
- Văn bản nháp không bao giờ gửi email.

## Account
- "ID Khách hàng" = tạo Account (công ty, người liên hệ), có lựa chọn "Account sẵn có" / "Sales mới". Account Sales mới có tag xanh "Sales mới".
- Account ID đổi được sau khi tạo (ví dụ ô nhập: "vd: ARON"). ID được dùng tiếng Việt có dấu (vd: ĐPM): tự viết hoa, bỏ khoảng trắng, chỉ giữ chữ, số, `_ . -`, chuẩn hóa mã chữ (NFC). Chặn ID trùng kể cả khi chỉ khác dấu (DPM ~ ĐPM), ô báo đỏ ngay khi gõ. Ô báo trước "Sẽ lưu là …".
- Tìm kiếm (ô Tìm ở mọi trang) không phân biệt dấu và hoa thường: gõ "dpm" ra "ĐPM", "cang bien" ra "Cảng biển". Đổi ID thì tự cập nhật mọi tham chiếu: văn bản, việc, cơ hội, log chi phí, account đang chọn; ID trùng bị chặn.
- Thông tin công ty: không nhập Website; ô đó là "Người đại diện" (`rep`, họ tên + chức vụ), hiện ở trang chi tiết và Excel.
- Người liên hệ trong form account: mỗi người 1 thẻ ("Người liên hệ N"), nút chọn "Key contact" có chữ nằm ở đầu thẻ, tách khỏi nút ✕ xóa. Ô có nhãn riêng: Họ tên | Chức vụ, Điện thoại | Email (Email rộng). Mobile: Họ tên và Email chiếm cả dòng. Email sai định dạng viền đỏ ngay khi gõ.
- Người liên hệ ở trang chi tiết account: thẻ tự giãn kín chiều ngang (không chừa khoảng trống bên phải), thẻ lẻ cuối hàng chiếm cả dòng; email dài xuống dòng tại @.
- Xác nhận xóa (chế độ Supabase, không dùng Brevo, chỉ email mặc định của Supabase):
  - Xóa account: nhập mã gửi tới email đăng nhập. Mỗi lần chỉ gửi 1 mã (không có nút gửi lại khi mã còn hiệu lực), mã dùng được 24 giờ, dùng xong hết hiệu lực.
  - Nhập sai: báo sai tối đa 3 lần. Sai lần thứ 4: thành viên bị khóa tài khoản (chỉ admin mở lại ở Quản trị truy cập → "Mở khóa"); admin phải chờ 24 giờ mới thử lại.
  - Xóa toàn bộ / Nhập JSON / Nạp dữ liệu mẫu (chỉ admin, khi đang có dữ liệu): nếu có thành viên khác đang sử dụng (đăng nhập trong 30 ngày) thì phải có ít nhất 1 người đồng ý bằng mã email của họ; yêu cầu hiện ra khi họ mở app; admin thực hiện trong 24 giờ sau khi được đồng ý. Không có ai thì admin tự xác nhận như thành viên.
  - Server chặn xóa khi chưa xác nhận và tự backup trước mỗi lần xóa account/văn bản. Chế độ local: hộp xác nhận thường (Xóa toàn bộ: gõ XOA).
- Ô có danh sách sẵn phải là ô xổ chọn (có mũi tên), kèm mục "+ … khác…" để tự nhập (`pickHTML` trong core.js): Ngành nghề, Nền tảng (cơ hội), Nguồn (cơ hội). Giá trị tự nhập được thêm vào danh sách lần sau. Không dùng `datalist` (trông như ô nhập tay).

## Hợp đồng / văn bản
- Nút lưu của bản ghi đã có ghi "Cập nhật" (văn bản, account, việc, cơ hội, log); bản ghi mới ghi "Thêm …" / "Tạo …". Nút lưu / tạo chặn bấm đúp (1,2 giây).
- Tạo văn bản mới (form Hợp đồng mới hoặc Thêm văn bản) trùng mã với văn bản đã có trong cùng account: hỏi "Mở để cập nhật" / "Vẫn tạo mới" / "Quay lại".
- Tự gia hạn hiển thị tiếng Việt (Không, 3 tháng … 36 tháng); giá trị lưu giữ nguyên (`No`, `3 months`…).
- Nền tảng (ô chọn): Oracle EBS, Oracle Cloud Infra. (OCI), Oracle Fusion Cloud, Oracle Database.
- Hạng mục: "Oracle License" (không dùng "License").
- Người phụ trách (PM): ô chọn có danh sách PM sẵn (tên + chức danh), thêm mới / sửa (nút bút chì cạnh nút xóa) / xóa ngay trong ô, không mở form riêng. Sửa tên PM thì tự đổi tên ở mọi văn bản đang gán PM đó. Xóa PM khỏi danh sách không đổi các văn bản đã gán PM đó. Chặn trùng tên (không phân biệt dấu).
- Trạng thái:
  - Đang trao đổi → Đã ký → Đang triển khai → SIT/UAT → Go-live → Hoàn tất. Ngoài ra có Tạm dừng và Hủy.
  - Không có "Chờ nghiệm thu".
  - Không có "Hạn hoàn thành / nghiệm thu" (đã bỏ khỏi form, nhắc việc, báo cáo). Dữ liệu `deadline` cũ nếu có vẫn giữ trong DB nhưng không dùng.
  - Hoàn tất app tự đặt khi thu đủ các kỳ.
- Nhắc việc có nhóm "Chưa cập nhật Đã ký?". Nhóm này gom văn bản vẫn "Đang trao đổi" hoặc là nháp nhưng đã có dấu hiệu đã ký: có ngày ký, đã tới ngày hiệu lực, đã thu tiền, hoặc đã tới hạn thu.
- Luồng văn bản:
  - Trạng thái hợp đồng là icon nhỏ, không dùng chấm tròn. Chú thích theo thứ tự: Chưa ký = đồng hồ cát (xám) → Đã ký = bút có dấu check (xanh lá) → Go-live = chữ LIVE đỏ nhấp nháy (như live thời sự) → Hoàn tất = vòng tròn check xanh lá → Đã dừng (gồm Hủy và Tạm dừng) = dấu X màu cam trong vòng tròn. Không dùng chữ "Đã hủy" trong chú thích.
  - Dưới tiêu đề "Luồng hợp đồng" có dòng chú thích các icon trạng thái. Chỉ hiện khi đang có icon (Danh sách của 1 account, hoặc Sơ đồ).
  - Icon trạng thái đặt ngay trước mã hợp đồng. Icon loại văn bản là hình riêng, không lẫn với icon trạng thái.
  - Văn bản đã hủy: cả dòng mờ.
  - Danh sách: 1 nút duy nhất tự đổi: còn nhánh đang đóng thì hiện "Mở hết", đã mở hết thì hiện "Thu gọn" (không để 2 nút).
  - Danh sách và Sơ đồ không cắt chữ "…": thiếu chỗ thì xuống dòng. Tên công ty in đậm, nằm dòng riêng dưới Account ID. Nhắc việc cũng không cắt mã văn bản.
  - Timeline: tiêu đề năm ghi rõ "Ký trong năm", "Đã thu trong năm", "Chưa thu (hạn trong năm)", "N văn bản hết hạn" (ẩn khi 0); tháng ghi "N sự kiện". Mỗi sự kiện có icon theo loại: ký (bút + check), hết hạn (lịch có dấu X), đã thu (đồng tiền xanh), đến hạn thu (đồng hồ), quá hạn (tam giác cảnh báo đỏ). Không dùng chấm tròn.
  - Có file đính kèm thì hiện icon kẹp giấy nhỏ màu nhạt ngay sau mã văn bản (không dùng hình tờ giấy để khỏi lẫn với icon loại văn bản); mã dài thì cắt "…" để icon luôn nằm trong khung, rê chuột thì sáng lên. 1 file: bấm là mở xem luôn. Nhiều file: hiện danh sách để chọn. Trên điện thoại, PDF mở bằng nút "Mở file".
- Phụ lục có 2 loại, chọn ở ô "Phụ lục dùng để" (mặc định Bổ sung):
  - Bổ sung (tính riêng): giá trị và lịch thu riêng, cộng vào luồng (như cũ).
  - Điều chỉnh HĐ gốc: thay giá trị, lịch thu, ngày hết hạn của HĐ gốc. Form chép lịch hiện hành của HĐ; đợt đã thu / có chứng từ bị khóa; khung "So với HĐ hiện hành" liệt kê thay đổi (giá trị, số đợt, hết hạn, đợt thêm / sửa / bỏ). Phụ lục đã ký mới áp dụng; nháp / đang trao đổi chỉ xem trước. Phụ lục điều chỉnh không có ngày hết hạn / nhắc hạn riêng (dùng "Ngày hết hạn HĐ sau điều chỉnh").
  - Luồng nhập không đổi: nhập HĐ gốc trước, có điều chỉnh mới làm phụ lục. HĐ đã điều chỉnh: giá trị và lịch thu hiện hành theo phụ lục mới nhất; ô giá trị ghi "Giá trị ký ban đầu"; khung trên lịch thu ghi đang theo phụ lục nào + tóm tắt bản gốc; nút "Xem bản gốc / so sánh" (mỗi cột 1 bản, cột cuối = hiện hành, ô cam = đổi, ô xanh = đợt mới); mỗi đợt có nhãn "PL01 thêm" / "PL01 sửa". Nút "Điều chỉnh bằng phụ lục" trong form HĐ mở form phụ lục điều chỉnh.
  - Doanh số ký: HĐ tính giá trị ban đầu theo ngày ký HĐ, phần chênh lệch tính theo ngày ký phụ lục. Tổng luồng = giá trị hiện hành, không cộng trùng.
  - Nhắc hạn, email, Timeline, báo cáo chỉ dùng lịch hiện hành.
  - Hủy / chuyển về nháp, đang trao đổi / xóa phụ lục đang áp dụng: HĐ trở về như trước phụ lục. Chỉ được khi là phụ lục điều chỉnh mới nhất và các đợt nó thêm / tăng chưa thu.
  - Danh sách: HĐ có nhãn "Đã điều chỉnh"; phụ lục có nhãn "Điều chỉnh HĐ" và số "+chênh lệch". Sơ đồ: "+chênh lệch · điều chỉnh".
- File văn bản: "Bản đã ký" và "Tài liệu liên quan". Giới hạn 25 MB/file.
- Ô ngày: dd/mm/yyyy, gõ liền được. Gõ `1/8/26` cũng hiểu. Ngày không có thật thì viền đỏ và không cho lưu.

## Lịch thu tiền
- Trên giao diện, báo cáo và email gọi là "Đợt" (Đợt 1, Thêm đợt, Đợt thu quá hạn, sheet Excel "Đợt thanh toán"), không dùng "Kỳ". Chữ "kỳ" chỉ giữ khi mang nghĩa thời gian: định kỳ, chu kỳ, trong kỳ (báo cáo), kỳ gia hạn. Code vẫn dùng tên biến cũ (`installments`, `i.k`).
```
Tổng tiền --> (mặc định) danh sách kỳ thu
          --> bấm "Chia giai đoạn" khi cần --> mỗi giai đoạn (% HĐ ⇄ tiền) --> các kỳ (% GĐ ⇄ tiền)
```
- Mặc định chưa có giai đoạn. Xóa bớt còn 1 giai đoạn thì quay về danh sách kỳ.
- Nhập % thì tự ra tiền, nhập tiền thì tự ra %.
- Tự chia cho đủ 100%: đợt (hoặc giai đoạn) chưa nhập tay và chưa thu tiền chia đều phần còn lại; đợt nhập tay giữ nguyên (cờ `fix`, lưu cùng đợt). Ví dụ 3 đợt, nhập Đợt 1 = 25, Đợt 3 = 25 thì Đợt 2 tự là 50. Thêm đợt khi đã đủ 100%: đợt cuối chưa thu chia bớt cho đợt mới. Xóa đợt: phần trống chia lại. Chia giai đoạn: 2 giai đoạn 50/50 tới khi nhập tay.
- Ô nhập trong lịch thu: nền sáng + viền rõ, rê chuột / bấm thì viền cam; ô khóa trông như chữ thường. "Ngày cố định → Hạn thu [ngày]", "Đã thu [số tiền] đ, ngày thu [ngày]". Mặc định chỉ mở chi tiết 1 đợt (đợt đầu chưa thu đủ / đợt vừa thêm).
- Dòng tổng báo khớp / còn thiếu / vượt. Không khớp thì không cho lưu.
- "Thu khi" (điều kiện thu của từng kỳ):
  - Ngày cố định
  - Sau khi ký HĐ + N ngày (0 ngày = thu ngay khi ký)
  - Sau ngày hiệu lực + N ngày
  - Khi có biên bản xác nhận + N ngày (tải BB xác nhận lên thì tự điền ngày có biên bản)
  - Khi go-live / nghiệm thu + N ngày
  - Điều kiện khác (tự gõ, được nhớ cho lần sau)
  - Chia định kỳ: tháng / quý / 6 tháng / năm, chia kỳ đó thành N kỳ có ngày cố định
- Kỳ chưa đủ điều kiện hiện "Chờ ký" hoặc "Chờ điều kiện" và không nhắc hạn.
- Chứng từ theo kỳ: BB xác nhận, HĐ nháp, Đề nghị TT, Khác. Chưa có file thì viền đứt, có rồi thì chuyển xanh.
- Kỳ hoặc giai đoạn đã thu tiền hoặc có chứng từ thì không xóa được.
- Điều kiện thu tự gõ được nhớ; xem / xóa bớt ở Dữ liệu & Cài đặt → "Điều kiện thu đã lưu".
- Kỳ đã thu đủ tự thu gọn thành 1 dòng.
- Đợt đã thu nhưng chưa có ngày thu: vẫn ghi nhận là đã thu (ngày thu cập nhật sau). Timeline, biểu đồ, báo cáo xếp khoản đó theo hạn thu, không có thì theo ngày hiệu lực / ngày ký; Timeline ghi "(chưa có ngày thu)". Form hiện nhắc nhẹ "Chưa có ngày thu, cập nhật sau cũng được", không chặn lưu. Nút "thu đủ" điền ngày thu = hạn thu nếu đã qua, không thì hôm nay.
- Dòng mô tả chỉ 1 câu về chức năng. Không gợi ý cách chia lịch.

## Xuất báo cáo
- Excel sheet "Văn bản": cột "Lịch thu" (ví dụ "2 giai đoạn · 6 kỳ"), cột "PM".
- Excel sheet "Đợt thanh toán": có cột Giai đoạn, Hạn thu (hoặc điều kiện thu), Tình trạng, Chứng từ đã có, Nguồn (Bản gốc / Thêm theo PL / Sửa theo PL), Trước điều chỉnh.
- Excel sheet "Văn bản": cột "Điều chỉnh" (HĐ: bản gốc + đang theo phụ lục nào; phụ lục điều chỉnh: từ bao nhiêu thành bao nhiêu). Phụ lục điều chỉnh có Giá trị = 0 để cộng cột không trùng.

## Log tác vụ
- Chứng từ chi phí ưu tiên lưu vào thư mục OneDrive đã liên kết trên máy anh (File System Access API, chỉ có trên Chrome/Edge desktop): `OneDrive\💼 WORK\@ARON\🛠️ APPS\ARON-SAM Tool\sales-management\Chung tu\yyyy\mm`.
- Chưa liên kết thư mục thì lưu tạm Supabase. Khi đã liên kết, `syncToOneDrive` chuyển file về máy rồi xóa bản trên Supabase.
