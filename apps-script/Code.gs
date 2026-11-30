/* ARON Sales Management — Google Apps Script: email nhắc hạn + báo yêu cầu truy cập */
/* ARON Sales — mẫu email nhắc hạn. Dùng chung cho app (xem trước) và Google Apps Script (gửi thật). */
function aronEmail(db, opt) {
  opt = opt || {};
  var today = opt.today, R = +(db.settings && db.settings.remindDays) || 45;
  var miles = opt.milestones || null; // vd [45,30,15,7,3,1,0]; null = lấy tất cả trong R ngày
  var app = opt.appUrl || "", logo = opt.logoUrl || "";
  var NAVY = "#221E5F", ORANGE = "#F4811F";
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function utc(s) { var a = s.split("-"); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  function days(a, b) { return Math.round((utc(a) - utc(b)) / 864e5); }
  function addM(s, n) { var a = s.split("-").map(Number), t = new Date(Date.UTC(a[0], a[1] - 1 + n, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return t.getUTCFullYear() + "-" + p2(t.getUTCMonth() + 1) + "-" + p2(Math.min(a[2], last)); }
  function dmy(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "—"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function money(n) { n = Math.round(n || 0); var a = Math.abs(n); if (a >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, "").replace(".", ",") + " tỷ"; if (a >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "").replace(".", ",") + " triệu"; return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function terms(t) { t = String(t || "").replace(/[\s%]/g, ""); if (!t) return [100]; if (!/^\d+(\.\d+)?(-\d+(\.\d+)?)*$/.test(t)) return [100]; return t.split("-").map(Number); }
  function value(d) { return d.type === "CR (FOC)" ? 0 : (+d.value || 0); }
  function ins(d) { var v = value(d), src = d.installments || [], acc = 0; if (d.sch === 2) { if (!src.length) return [{ k: 1, amount: v, due: "", paid: 0 }]; return src.map(function (x, i) { return { k: i + 1, amount: +x.amount || 0, due: x.due || "", paid: +x.paid || 0 }; }); } var ps = terms(d.terms); return ps.map(function (p, i) { var x = src[i] || {}, amt = Math.round(v * p / 100); if (i === ps.length - 1) amt = v - acc; acc += amt; return { k: i + 1, amount: amt, due: x.due || "", paid: +x.paid || 0 }; }); }
  function endOf(d) { if (!d.endDate) return ""; var e = d.endDate, m = +((String(d.renewal || "").match(/^(\d+)/) || [0, 0])[1]); if (m && d.status !== "Cancelled") { var g = 0; while (e < today && g++ < 400) e = addM(e, m); } return e; }
  var cfg = aronMailCfg(db);
  var acc = {}; (db.accounts || []).forEach(function (a) { acc[a.id] = a; });
  var exp = [], od = [];
  (db.docs || []).forEach(function (d) {
    var a = acc[d.accountId]; if (!a || d.draft || d.status === "Cancelled" || d.notify === false) return;
    var e = endOf(d), r = +d.remindDays || R;
    if (cfg.exp && e && d.expiryHandled !== e) { var n = days(e, today); if (n >= 0 && n <= r && (!miles || miles.indexOf(n) >= 0 || opt.all)) exp.push({ d: d, a: a, n: n, end: e }); }
    if (cfg.od) ins(d).forEach(function (i) { var left = i.amount - i.paid; if (left > 0 && i.due && i.due < today) od.push({ d: d, a: a, i: i, left: left, n: days(today, i.due) }); });
  });
  exp.sort(function (x, y) { return x.n - y.n; }); od.sort(function (x, y) { return y.n - x.n; });
  var TYPE = { Contract: "Hợp đồng", Appendix: "Phụ lục", "CR (FOC)": "CR miễn phí" };
  function keyContact(a) { var c = (a.contacts || []).filter(function (x) { return x.key; })[0] || (a.contacts || [])[0]; if (!c) return ""; return esc(c.name) + (c.title ? " · " + esc(c.title) : "") + (c.phone ? " · " + esc(c.phone) : "") + (c.email ? " · " + esc(c.email) : ""); }
  function badge(n) { var bg = n <= 7 ? "#FDE3E1" : n <= 15 ? "#FDEBD9" : "#ECEBF7", fg = n <= 7 ? "#B3261E" : n <= 15 ? "#B85A00" : NAVY; return '<td width="86" valign="top" style="padding:16px 0 16px 16px"><div style="background:' + bg + ';color:' + fg + ';border-radius:10px;text-align:center;padding:8px 4px;font-family:Arial,sans-serif"><div style="font-size:24px;font-weight:700;line-height:1">' + n + '</div><div style="font-size:11px;margin-top:3px">' + (n === 0 ? "hôm nay" : "ngày nữa") + "</div></div></td>"; }
  function expCard(x) {
    var d = x.d, a = x.a, m = ins(d), paid = m.reduce(function (s, i) { return s + i.paid; }, 0), v = value(d), kc = keyContact(a);
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E3E4EF;border-radius:12px;margin:0 0 12px;border-collapse:separate' + (a.key ? ";border-left:4px solid " + ORANGE : "") + '"><tr>' + badge(x.n) +
      '<td valign="top" style="padding:14px 16px;font-family:Arial,sans-serif;color:#1A1840">' +
      '<div style="font-size:12px;color:#6B6D8A;text-transform:none">' + esc(a.id) + (a.key ? ' &nbsp;<span style="color:' + ORANGE + ';font-weight:700">★ Key account</span>' : "") + "</div>" +
      '<div style="font-size:15px;font-weight:700;margin:2px 0 6px">' + esc(a.name) + "</div>" +
      '<div style="font-size:14px"><b>' + esc(d.code || "") + "</b> " + esc(d.name || "") + ' <span style="color:#6B6D8A">(' + (TYPE[d.type] || d.type) + ")</span></div>" +
      '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px;font-size:13px;color:#3D3F5C"><tr>' +
      '<td style="padding:0 18px 0 0">Hết hạn<br><b style="color:#1A1840">' + dmy(x.end) + "</b></td>" +
      '<td style="padding:0 18px 0 0">Giá trị<br><b style="color:#1A1840">' + money(v) + "</b></td>" +
      '<td style="padding:0 18px 0 0">Đã thu<br><b style="color:#1A1840">' + money(paid) + "</b></td>" +
      '<td>Còn lại<br><b style="color:' + (v - paid > 0 ? "#B3261E" : "#1A1840") + '">' + money(Math.max(0, v - paid)) + "</b></td></tr></table>" +
      (kc ? '<div style="font-size:12px;color:#6B6D8A;margin-top:8px">Liên hệ: ' + kc + "</div>" : "") +
      (d.owner ? '<div style="font-size:12px;color:#6B6D8A">Phụ trách: ' + esc(d.owner) + "</div>" : "") +
      "</td></tr></table>";
  }
  function odRow(x) { return '<tr><td style="padding:10px 12px;border-top:1px solid #E3E4EF;font-size:13px"><b>' + esc(x.a.id) + "</b> · " + esc(x.d.code || x.d.name) + '<br><span style="color:#6B6D8A">Kỳ ' + x.i.k + ", hạn " + dmy(x.i.due) + "</span></td>" + '<td align="right" style="padding:10px 12px;border-top:1px solid #E3E4EF;font-size:13px;white-space:nowrap"><b style="color:#B3261E">' + money(x.left) + '</b><br><span style="color:#B3261E">trễ ' + x.n + " ngày</span></td></tr>"; }
  var count = exp.length + od.length;
  var subject = "[ARON Sales] " + (exp.length ? exp.length + " văn bản sắp hết hạn" : "") + (exp.length && od.length ? ", " : "") + (od.length ? od.length + " kỳ thu quá hạn" : "") + " · " + dmy(today);
  var html = '<!doctype html><html><body style="margin:0;padding:0;background:#F2F3F8">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F3F8"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden">' +
    '<tr><td style="background:' + NAVY + ';padding:22px 28px;font-family:Arial,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td>' + (logo ? '<img src="' + logo + '" width="120" alt="ARON" style="display:block;border:0;background:#fff;border-radius:8px;padding:6px 10px">' : '<span style="color:#fff;font-size:22px;font-weight:700">ARON</span>') + '</td>' +
    '<td align="right" style="color:#C9C7EE;font-size:12px">Nhắc việc tự động<br><span style="color:#fff;font-size:14px;font-weight:700">' + dmy(today) + "</span></td></tr></table>" +
    '<div style="height:3px;background:' + ORANGE + ';width:56px;margin:16px 0 12px;border-radius:2px"></div>' +
    '<div style="color:#fff;font-size:20px;font-weight:700">' + (exp.length ? exp.length + " văn bản sắp hết hạn" : "Không có văn bản sắp hết hạn") + "</div>" +
    '<div style="color:#C9C7EE;font-size:13px;margin-top:4px">Trong vòng ' + R + " ngày tới" + (od.length ? " · " + od.length + " kỳ thu đã quá hạn" : "") + "</div></td></tr>" +
    '<tr><td style="padding:22px 24px 8px">' + (exp.length ? exp.map(expCard).join("") : '<p style="font-family:Arial,sans-serif;color:#6B6D8A;font-size:14px">Không có hợp đồng nào cần nhắc trong kỳ này.</p>') + "</td></tr>" +
    (od.length ? '<tr><td style="padding:4px 24px 8px;font-family:Arial,sans-serif;color:#1A1840"><div style="font-size:15px;font-weight:700;margin:6px 0 8px">Kỳ thu quá hạn</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E3E4EF;border-radius:12px;border-collapse:separate;font-family:Arial,sans-serif;color:#1A1840">' + od.map(odRow).join("").replace('border-top:1px solid #E3E4EF;font-size:13px"><b>', 'font-size:13px"><b>') + "</table></td></tr>" : "") +
    (app ? '<tr><td align="center" style="padding:18px 24px 26px"><a href="' + app + '" style="background:' + ORANGE + ';color:#fff;text-decoration:none;font-family:Arial,sans-serif;font-weight:700;font-size:14px;padding:12px 26px;border-radius:10px;display:inline-block">Mở ARON Sales</a></td></tr>' : "") +
    '<tr><td style="background:#F7F7FB;padding:14px 24px;font-family:Arial,sans-serif;font-size:11px;color:#8A8CA6;text-align:center">Email gửi tự động từ ARON Sales. Đánh dấu "Đã xử lý gia hạn" trong app để ngừng nhắc văn bản đó.</td></tr>' +
    "</table></td></tr></table></body></html>";
  return { subject: subject, html: html, count: count, expiring: exp.length, overdue: od.length,
    items: exp.map(function (x) { return { id: x.d.id, acc: x.a.id, code: x.d.code || x.d.name || "", n: x.n, end: x.end }; }),
    odItems: od.map(function (x) { return { id: x.d.id, acc: x.a.id, code: x.d.code || x.d.name || "", k: x.i.k, left: x.left, n: x.n }; }) };
}
/* Cài đặt gửi email (DB.settings.mail). on = công tắc tổng; exp / od / req = từng loại; miles = các mốc còn N ngày. */
function aronMailCfg(db) {
  var s = (db && db.settings) || {}, m = s.mail || {};
  var miles = String(m.miles == null ? "45, 30, 15, 7, 3, 1, 0" : m.miles).split(/[^0-9]+/).filter(function (x) { return x !== ""; }).map(Number).filter(function (n) { return n >= 0 && n <= 365; });
  return { on: m.on !== false, exp: m.exp !== false, od: m.od !== false, req: m.req !== false, miles: miles.length ? miles : [45, 30, 15, 7, 3, 1, 0], to: s.notifyTo || "", reqTo: m.reqTo || "" };
}
if (typeof module !== "undefined") module.exports = { aronEmail: aronEmail, aronMailCfg: aronMailCfg };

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
