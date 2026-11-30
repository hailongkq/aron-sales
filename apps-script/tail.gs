
/* ================== Phần chạy trên Google Apps Script ==================
Cài đặt (1 lần):
1. Vào https://script.google.com → New project → dán toàn bộ file này vào Code.gs.
2. Project Settings → Script Properties → thêm:
     SUPABASE_URL   = https://xxxx.supabase.co
     SUPABASE_KEY   = (service_role key, Supabase → Project Settings → API Keys) — chỉ để ở đây, KHÔNG đưa lên GitHub
     NOTIFY_TO      = (dự phòng) email nhận nhắc hạn nếu trong app chưa điền
     APP_URL        = https://hailongkq.github.io/aron-sales/
     ADMIN_EMAIL    = (dự phòng) email nhận báo yêu cầu truy cập nếu trong app chưa điền
3. Chạy hàm testSend một lần để cấp quyền và nhận email thử.
4. Chạy hàm installTrigger một lần: nhắc hạn lúc 8h sáng mỗi ngày + kiểm tra yêu cầu truy cập mỗi 10 phút.
Bật / tắt từng loại email, người nhận và các mốc nhắc chỉnh trong app: Email thông báo (chỉ quản trị viên).
Mỗi lần chạy nhắc hạn và mỗi email gửi đi đều ghi vào bảng aron_mail_log để xem trong app.
*/

function props_() { return PropertiesService.getScriptProperties(); }
function sbHeaders_() { var k = props_().getProperty("SUPABASE_KEY"); return { apikey: k, Authorization: "Bearer " + k, "Content-Type": "application/json" }; }

function loadDB_() {
  var res = UrlFetchApp.fetch(props_().getProperty("SUPABASE_URL") + "/rest/v1/aron_store?id=eq.main&select=data", { headers: sbHeaders_(), muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("Supabase lỗi " + res.getResponseCode() + ": " + res.getContentText());
  var rows = JSON.parse(res.getContentText());
  return rows.length ? rows[0].data : { accounts: [], docs: [] };
}

/* Ghi nhật ký gửi email (lỗi ghi log không làm hỏng việc gửi) */
function log_(kind, status, to, subject, items, note) {
  try {
    var h = sbHeaders_(); h.Prefer = "return=minimal";
    UrlFetchApp.fetch(props_().getProperty("SUPABASE_URL") + "/rest/v1/aron_mail_log", { method: "post", headers: h, muteHttpExceptions: true,
      payload: JSON.stringify({ kind: kind, status: status, recipient: to || null, subject: subject || null, items: items || 0, note: note || null }) });
  } catch (e) { Logger.log("Không ghi được log: " + e); }
}

function run_(force) {
  var p = props_();
  var today = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "yyyy-MM-dd");
  var kind = force ? "test" : "remind";
  var db = loadDB_(), cfg = aronMailCfg(db);
  var to = cfg.to || p.getProperty("NOTIFY_TO") || "";
  if (!force && !cfg.on) { log_(kind, "paused", to, "Đang tạm dừng toàn bộ email", 0); return "Đang tạm dừng toàn bộ email"; }
  if (!to) { log_(kind, "error", "", "Chưa có email nhận thông báo", 0); return "Chưa có email nhận thông báo"; }
  var mail = aronEmail(db, {
    today: today, milestones: force ? null : cfg.miles, all: !!force,
    appUrl: p.getProperty("APP_URL") || "", logoUrl: (p.getProperty("APP_URL") || "") + "logo.png"
  });
  var monday = new Date().getDay() === 1;
  if (!force && mail.expiring === 0 && !(monday && mail.overdue > 0)) { log_(kind, "skip", to, "Không có gì cần nhắc hôm nay", 0); return "Không có gì cần nhắc hôm nay"; }
  MailApp.sendEmail({ to: to, subject: mail.subject, htmlBody: mail.html, name: "ARON Sales" });
  log_(kind, "sent", to, mail.subject, mail.expiring + mail.overdue);
  return "Đã gửi: " + mail.subject;
}

function dailyCheck() {
  try { Logger.log(run_(false)); } catch (e) { log_("remind", "error", "", "Lỗi khi chạy nhắc hạn", 0, String(e && e.message || e)); throw e; }
  try { /* giữ nhật ký 1 năm */
    var cut = new Date(Date.now() - 365 * 864e5).toISOString();
    UrlFetchApp.fetch(props_().getProperty("SUPABASE_URL") + "/rest/v1/aron_mail_log?at=lt." + encodeURIComponent(cut), { method: "delete", headers: sbHeaders_(), muteHttpExceptions: true });
  } catch (e) { }
}
function testSend() { Logger.log(run_(true)); }

/* Báo email cho quản trị khi có người gửi "Yêu cầu truy cập" (chạy 10 phút/lần) */
function checkRequests() {
  var p = props_(), base = p.getProperty("SUPABASE_URL") + "/rest/v1/aron_requests", h = sbHeaders_();
  var res = UrlFetchApp.fetch(base + "?status=eq.new&notified=eq.false&select=*&order=created_at", { headers: h, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error(res.getContentText());
  var rows = JSON.parse(res.getContentText()); if (!rows.length) return;
  var cfg = aronMailCfg(loadDB_());
  if (!cfg.on || !cfg.req) return; /* đang tắt: giữ nguyên, bật lại sẽ báo gộp các yêu cầu còn chờ */
  var app = p.getProperty("APP_URL") || "", to = cfg.reqTo || p.getProperty("ADMIN_EMAIL") || "";
  if (!to) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var items = rows.map(function (r) { return '<tr><td style="padding:12px 16px;border-top:1px solid #E3E4EF;font-family:Arial,sans-serif;font-size:14px;color:#1A1840"><b>' + esc(r.name) + '</b><br><span style="color:#5D5F7E">' + esc(r.email) + (r.phone ? " · " + esc(r.phone) : "") + '</span>' + (r.note ? '<br><i style="color:#5D5F7E">“' + esc(r.note) + '”</i>' : "") + '</td></tr>'; }).join("");
  var html = '<div style="background:#F2F3F8;padding:24px 12px"><table width="560" align="center" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:14px;overflow:hidden"><tr><td style="background:#221E5F;padding:20px 24px"><img src="' + app + 'logo-white.png" width="110" alt="ARON"><div style="height:3px;width:48px;background:#F4811F;margin:14px 0 10px"></div><div style="color:#fff;font:700 18px Arial,sans-serif">' + rows.length + ' yêu cầu truy cập mới</div></td></tr>' + items + '<tr><td align="center" style="padding:20px"><a href="' + app + '" style="background:#F4811F;color:#fff;text-decoration:none;font:700 14px Arial,sans-serif;padding:11px 24px;border-radius:10px;display:inline-block">Mở mục Quản trị truy cập</a></td></tr></table></div>';
  var subject = "[ARON Sales] " + rows.length + " yêu cầu truy cập mới";
  MailApp.sendEmail({ to: to, subject: subject, htmlBody: html, name: "ARON Sales" });
  log_("request", "sent", to, subject, rows.length);
  rows.forEach(function (r) { UrlFetchApp.fetch(base + "?id=eq." + r.id, { method: "patch", headers: h, payload: JSON.stringify({ notified: true }), muteHttpExceptions: true }); });
}

function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "dailyCheck") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("dailyCheck").timeBased().everyDays(1).atHour(8).inTimezone("Asia/Ho_Chi_Minh").create();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "checkRequests") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("checkRequests").timeBased().everyMinutes(10).create();
  Logger.log("Đã cài lịch chạy 8h sáng hằng ngày + kiểm tra yêu cầu truy cập 10 phút/lần");
}
