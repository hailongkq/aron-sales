
/* ================== Phần chạy trên Google Apps Script ==================
Cài đặt (1 lần):
1. Vào https://script.google.com → New project → dán toàn bộ file này vào Code.gs.
2. Project Settings → Script Properties → thêm:
     SUPABASE_URL   = https://xxxx.supabase.co
     SUPABASE_KEY   = (service_role key, Supabase → Project Settings → API Keys) — chỉ để ở đây, KHÔNG đưa lên GitHub
     NOTIFY_TO      = longkqh@aron.com.vn  (dự phòng; email chính lấy từ app: Dữ liệu & thông báo)
     APP_URL        = https://hailongkq.github.io/aron-sales/
     ADMIN_EMAIL    = hailongkq@live.com   (nhận email khi có người gửi yêu cầu truy cập)
3. Chạy hàm testSend một lần để cấp quyền và nhận email thử.
4. Chạy hàm installTrigger một lần: nhắc hạn lúc 8h sáng mỗi ngày + kiểm tra yêu cầu truy cập mỗi 10 phút.
Email chỉ gửi vào các mốc còn 45, 30, 15, 7, 3, 1, 0 ngày (đổi ở MILESTONES), và mỗi thứ Hai nếu có kỳ thu quá hạn.
*/
var MILESTONES = [45, 30, 15, 7, 3, 1, 0];

function loadDB_() {
  var p = PropertiesService.getScriptProperties();
  var res = UrlFetchApp.fetch(p.getProperty("SUPABASE_URL") + "/rest/v1/aron_store?id=eq.main&select=data", {
    headers: { apikey: p.getProperty("SUPABASE_KEY"), Authorization: "Bearer " + p.getProperty("SUPABASE_KEY") },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error("Supabase lỗi " + res.getResponseCode() + ": " + res.getContentText());
  var rows = JSON.parse(res.getContentText());
  return rows.length ? rows[0].data : { accounts: [], docs: [] };
}

function run_(force) {
  var p = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  var db = loadDB_();
  var mail = aronEmail(db, {
    today: today, milestones: force ? null : MILESTONES, all: !!force,
    appUrl: p.getProperty("APP_URL") || "", logoUrl: (p.getProperty("APP_URL") || "") + "logo.png"
  });
  var monday = new Date().getDay() === 1;
  if (!force && mail.expiring === 0 && !(monday && mail.overdue > 0)) return "Không có gì cần nhắc hôm nay";
  MailApp.sendEmail({ to: (db.settings && db.settings.notifyTo) || p.getProperty("NOTIFY_TO") || "longkqh@aron.com.vn", subject: mail.subject, htmlBody: mail.html, name: "ARON Sales" });
  return "Đã gửi: " + mail.subject;
}

function dailyCheck() { Logger.log(run_(false)); }
function testSend() { Logger.log(run_(true)); }
/* Báo email cho quản trị khi có người gửi "Yêu cầu truy cập" (chạy 10 phút/lần) */
function checkRequests() {
  var p = PropertiesService.getScriptProperties(), base = p.getProperty("SUPABASE_URL") + "/rest/v1/aron_requests", key = p.getProperty("SUPABASE_KEY");
  var h = { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" };
  var res = UrlFetchApp.fetch(base + "?status=eq.new&notified=eq.false&select=*&order=created_at", { headers: h, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error(res.getContentText());
  var rows = JSON.parse(res.getContentText()); if (!rows.length) return;
  var app = p.getProperty("APP_URL") || "", to = p.getProperty("ADMIN_EMAIL") || "hailongkq@live.com";
  var items = rows.map(function (r) { return '<tr><td style="padding:12px 16px;border-top:1px solid #E3E4EF;font-family:Arial,sans-serif;font-size:14px;color:#1A1840"><b>' + r.name + '</b><br><span style="color:#5D5F7E">' + r.email + (r.phone ? " · " + r.phone : "") + '</span>' + (r.note ? '<br><i style="color:#5D5F7E">“' + r.note + '”</i>' : "") + '</td></tr>'; }).join("");
  var html = '<div style="background:#F2F3F8;padding:24px 12px"><table width="560" align="center" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:14px;overflow:hidden"><tr><td style="background:#221E5F;padding:20px 24px"><img src="' + app + 'logo-white.png" width="110" alt="ARON"><div style="height:3px;width:48px;background:#F4811F;margin:14px 0 10px"></div><div style="color:#fff;font:700 18px Arial,sans-serif">' + rows.length + ' yêu cầu truy cập mới</div></td></tr>' + items + '<tr><td align="center" style="padding:20px"><a href="' + app + '" style="background:#F4811F;color:#fff;text-decoration:none;font:700 14px Arial,sans-serif;padding:11px 24px;border-radius:10px;display:inline-block">Mở mục Quản trị truy cập</a></td></tr></table></div>';
  MailApp.sendEmail({ to: to, subject: "[ARON Sales] " + rows.length + " yêu cầu truy cập mới", htmlBody: html, name: "ARON Sales" });
  rows.forEach(function (r) { UrlFetchApp.fetch(base + "?id=eq." + r.id, { method: "patch", headers: h, payload: JSON.stringify({ notified: true }), muteHttpExceptions: true }); });
}

function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "dailyCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("dailyCheck").timeBased().everyDays(1).atHour(8).inTimezone("Asia/Ho_Chi_Minh").create();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "checkRequests") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("checkRequests").timeBased().everyMinutes(10).create();
  Logger.log("Đã cài lịch chạy 8h sáng hằng ngày");
}
