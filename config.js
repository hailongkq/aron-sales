// Kết nối database dùng chung (Supabase). Publishable key được thiết kế để công khai trong code web;
// quyền truy cập dữ liệu do Row Level Security + bảng aron_members kiểm soát.
// Để trống 2 giá trị = app chạy chế độ cá nhân (lưu trong trình duyệt / file JSON).
window.ARON_CONFIG = {
  supabaseUrl: "https://gsqkwspkumilzbvdxtnf.supabase.co",
  supabaseKey: "sb_publishable_9-bksWt-W9gN3RnRvwjmuw_W8tHK82Z"
};
