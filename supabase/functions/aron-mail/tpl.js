/* ARON [CRM] Tool — mẫu email nhắc hạn. Dùng chung cho app (xem trước) và Edge Function aron-mail (gửi thật). */
/* Cài đặt gửi email (DB.settings.mail). Thiếu khóa = giá trị mặc định.
   on: công tắc tổng · hour: giờ gửi (giờ VN) · days: thứ được gửi (0 = CN … 6 = T7) · max: tối đa email/ngày
   exp + miles: văn bản sắp hết hạn, nhắc khi còn đúng N ngày · due + dueMiles: đợt thu sắp đến hạn
   od + odDays: đợt thu quá hạn, gửi riêng vào các thứ chọn (ngày khác đi kèm nếu có email)
   task: việc & lịch họp trong ngày · fu: follow-up Sales tới hạn · req + reqTo: yêu cầu truy cập mới · from: email người gửi */
function aronMailCfg(db) {
  var s = (db && db.settings) || {}, m = s.mail || {};
  function nums(v, def, lo, hi) { var a = (Array.isArray(v) ? v : String(v == null ? "" : v).split(/[^0-9]+/)).filter(function (x) { return x !== "" && x != null; }).map(Number).filter(function (n) { return n >= lo && n <= hi; }); a = a.filter(function (n, i) { return a.indexOf(n) === i; }); if (Array.isArray(v)) return a; return (v == null || !a.length) ? def : a; }
  return {
    on: m.on !== false, hour: Math.min(23, Math.max(0, m.hour == null ? 8 : +m.hour || 0)),
    days: nums(m.days, [0, 1, 2, 3, 4, 5, 6], 0, 6), max: Math.min(20, Math.max(1, +m.max || 3)),
    exp: m.exp !== false, miles: nums(m.miles, [45, 30, 15, 7, 3, 1, 0], 0, 365),
    due: m.due !== false, dueMiles: nums(m.dueMiles, [7, 3, 0], 0, 90),
    od: m.od !== false, odDays: nums(m.odDays, [1], 0, 6),
    task: m.task === true, fu: m.fu === true,
    req: m.req !== false, reqTo: m.reqTo || "", to: s.notifyTo || "", from: m.from || ""
  };
}
function aronEmail(db, opt) {
  opt = opt || {};
  var cfg = aronMailCfg(db);
  var today = opt.today, R = +(db.settings && db.settings.remindDays) || 45, all = !!opt.all;
  var miles = all ? null : (opt.milestones || cfg.miles);
  var app = opt.appUrl || "", logo = opt.logoUrl || "";
  var NAVY = "#221E5F", ORANGE = "#F4811F";
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function utc(s) { var a = s.split("-"); return Date.UTC(+a[0], +a[1] - 1, +a[2]); }
  function days(a, b) { return Math.round((utc(a) - utc(b)) / 864e5); }
  function wd(s) { return new Date(utc(s)).getUTCDay(); }
  function addM(s, n) { var a = s.split("-").map(Number), t = new Date(Date.UTC(a[0], a[1] - 1 + n, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return t.getUTCFullYear() + "-" + p2(t.getUTCMonth() + 1) + "-" + p2(Math.min(a[2], last)); }
  function dmy(s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "—"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function money(n) { n = Math.round(n || 0); var a = Math.abs(n); if (a >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, "").replace(".", ",") + " tỷ"; if (a >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "").replace(".", ",") + " triệu"; return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function terms(t) { t = String(t || "").replace(/[\s%]/g, ""); if (!t) return [100]; if (!/^\d+(\.\d+)?(-\d+(\.\d+)?)*$/.test(t)) return [100]; return t.split("-").map(Number); }
  /* phụ lục điều chỉnh HĐ gốc: không có lịch thu riêng; HĐ gốc cộng phần chênh lệch (amendV) */
  function isAmend(d) { return d.type === "Appendix" && d.mode === "amend"; }
  function value(d) { if (isAmend(d)) return 0; return (d.type === "CR (FOC)" ? 0 : (+d.value || 0)) + (d.type === "Contract" ? (+d.amendV || 0) : 0); }
  function ins(d) { if (isAmend(d)) return []; var v = value(d), src = d.installments || [], acc = 0; if (d.sch === 2) { if (!src.length) return [{ k: 1, amount: v, due: "", paid: 0 }]; return src.map(function (x, i) { return { k: i + 1, amount: +x.amount || 0, due: x.due || "", paid: +x.paid || 0 }; }); } var ps = terms(d.terms); return ps.map(function (p, i) { var x = src[i] || {}, amt = Math.round(v * p / 100); if (i === ps.length - 1) amt = v - acc; acc += amt; return { k: i + 1, amount: amt, due: x.due || "", paid: +x.paid || 0 }; }); }
  function endOf(d) { if (!d.endDate) return ""; var e = d.endDate, m = +((String(d.renewal || "").match(/^(\d+)/) || [0, 0])[1]); if (m && d.status !== "Cancelled") { var g = 0; while (e < today && g++ < 400) e = addM(e, m); } return e; }
  var acc = {}; (db.accounts || []).forEach(function (a) { acc[a.id] = a; });
  var exp = [], od = [], due = [], tasks = [], fus = [], dueMax = Math.max.apply(null, cfg.dueMiles);
  (db.docs || []).forEach(function (d) {
    var a = acc[d.accountId]; if (!a || d.draft || d.status === "Cancelled" || d.notify === false) return;
    var e = endOf(d), r = +d.remindDays || R;
    if (cfg.exp && e && d.expiryHandled !== e) { var n = days(e, today); if (n >= 0 && n <= r && (!miles || miles.indexOf(n) >= 0)) exp.push({ d: d, a: a, n: n, end: e }); }
    ins(d).forEach(function (i) {
      var left = i.amount - i.paid; if (left <= 0 || !i.due) return;
      if (cfg.od && i.due < today) od.push({ d: d, a: a, i: i, left: left, n: days(today, i.due) });
      else if (cfg.due && i.due >= today) { var k = days(i.due, today); if (all ? k <= dueMax : cfg.dueMiles.indexOf(k) >= 0) due.push({ d: d, a: a, i: i, left: left, n: k }); }
    });
  });
  if (cfg.task) (db.tasks || []).forEach(function (t) { if (!t.done && t.date === today) tasks.push(t); });
  if (cfg.fu) (db.opps || []).forEach(function (o) { if (["lead", "contact", "proposal", "nego"].indexOf(o.stage) >= 0 && o.nextDue && o.nextDue <= today) fus.push(o); });
  exp.sort(function (x, y) { return x.n - y.n; }); od.sort(function (x, y) { return y.n - x.n; }); due.sort(function (x, y) { return x.n - y.n; });
  tasks.sort(function (x, y) { return (x.time || "99").localeCompare(y.time || "99"); }); fus.sort(function (x, y) { return x.nextDue.localeCompare(y.nextDue); });
  /* có gửi hôm nay không: đúng ngày gửi và có mục kích hoạt; quá hạn chỉ tự kích hoạt vào thứ đã chọn */
  var dayOk = cfg.days.indexOf(wd(today)) >= 0, odDay = cfg.odDays.indexOf(wd(today)) >= 0;
  var send = cfg.on && dayOk && (exp.length > 0 || due.length > 0 || tasks.length > 0 || fus.length > 0 || (odDay && od.length > 0));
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
  var TD = 'style="padding:10px 12px;border-top:1px solid #E3E4EF;font-size:13px"', TDR = 'align="right" style="padding:10px 12px;border-top:1px solid #E3E4EF;font-size:13px;white-space:nowrap"';
  function insRow(x, late) { return "<tr><td " + TD + "><b>" + esc(x.a.id) + "</b> · " + esc(x.d.code || x.d.name) + '<br><span style="color:#6B6D8A">Đợt ' + x.i.k + ", hạn " + dmy(x.i.due) + "</span></td><td " + TDR + '><b style="color:' + (late ? "#B3261E" : NAVY) + '">' + money(x.left) + '</b><br><span style="color:' + (late ? "#B3261E" : "#6B6D8A") + '">' + (late ? "trễ " + x.n + " ngày" : x.n === 0 ? "hôm nay" : "còn " + x.n + " ngày") + "</span></td></tr>"; }
  function taskRow(t) { return "<tr><td " + TD + "><b>" + (t.type === "meet" ? "Họp: " : "") + esc(t.title) + "</b>" + (t.accountId ? '<br><span style="color:#6B6D8A">' + esc(t.accountId) + (t.location ? " · " + esc(t.location) : "") + "</span>" : "") + "</td><td " + TDR + "><b>" + (t.time ? esc(t.time) : "Cả ngày") + "</b>" + (t.prio === "high" ? '<br><span style="color:#B3261E">ưu tiên cao</span>' : "") + "</td></tr>"; }
  function fuRow(o) { var late = days(today, o.nextDue); return "<tr><td " + TD + "><b>" + esc(o.accountId || o.prospect || "") + "</b> · " + esc(o.title || "") + '<br><span style="color:#6B6D8A">' + esc(o.nextStep || "Liên hệ lại") + "</span></td><td " + TDR + '><b style="color:' + (late > 0 ? "#B3261E" : NAVY) + '">' + (late > 0 ? "trễ " + late + " ngày" : "hôm nay") + "</b></td></tr>"; }
  function block(title, rows) { return '<tr><td style="padding:4px 24px 8px;font-family:Arial,sans-serif;color:#1A1840"><div style="font-size:15px;font-weight:700;margin:6px 0 8px">' + title + '</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E3E4EF;border-radius:12px;border-collapse:separate;font-family:Arial,sans-serif;color:#1A1840">' + rows.replace("border-top:1px solid #E3E4EF;", "").replace("border-top:1px solid #E3E4EF;", "") + "</table></td></tr>"; }
  var parts = [];
  if (exp.length) parts.push(exp.length + " văn bản sắp hết hạn");
  if (due.length) parts.push(due.length + " đợt thu sắp đến hạn");
  if (od.length) parts.push(od.length + " đợt thu quá hạn");
  if (tasks.length) parts.push(tasks.length + " việc hôm nay");
  if (fus.length) parts.push(fus.length + " follow-up");
  var count = exp.length + od.length + due.length + tasks.length + fus.length;
  var subject = "ARON [CRM] Tool · " + (parts.length ? parts.join(", ") : "Không có mục cần nhắc") + " · " + dmy(today);
  var html = '<!doctype html><html><body style="margin:0;padding:0;background:#F2F3F8">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2F3F8"><tr><td align="center" style="padding:24px 12px">' +
    '<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden">' +
    '<tr><td style="background:' + NAVY + ';padding:22px 28px;font-family:Arial,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td>' + (logo ? '<img src="' + logo + '" width="120" alt="ARON" style="display:block;border:0;background:#fff;border-radius:8px;padding:6px 10px">' : '<span style="color:#fff;font-size:22px;font-weight:700">ARON</span>') + '</td>' +
    '<td align="right" style="color:#C9C7EE;font-size:12px">Nhắc việc tự động<br><span style="color:#fff;font-size:14px;font-weight:700">' + dmy(today) + "</span></td></tr></table>" +
    '<div style="height:3px;background:' + ORANGE + ';width:56px;margin:16px 0 12px;border-radius:2px"></div>' +
    '<div style="color:#fff;font-size:20px;font-weight:700">' + (parts[0] || "Không có mục cần nhắc") + "</div>" +
    (parts.length > 1 ? '<div style="color:#C9C7EE;font-size:13px;margin-top:4px">' + parts.slice(1).join(" · ") + "</div>" : "") + "</td></tr>" +
    (exp.length ? '<tr><td style="padding:22px 24px 8px">' + exp.map(expCard).join("") + "</td></tr>" : "") +
    (due.length ? block("Đợt thu sắp đến hạn", due.map(function (x) { return insRow(x, false); }).join("")) : "") +
    (od.length ? block("Đợt thu quá hạn", od.map(function (x) { return insRow(x, true); }).join("")) : "") +
    (tasks.length ? block("Việc & lịch họp hôm nay", tasks.map(taskRow).join("")) : "") +
    (fus.length ? block("Follow-up Sales tới hạn", fus.map(fuRow).join("")) : "") +
    (!count ? '<tr><td style="padding:22px 24px 8px"><p style="font-family:Arial,sans-serif;color:#6B6D8A;font-size:14px">Không có mục nào cần nhắc.</p></td></tr>' : "") +
    (app ? '<tr><td align="center" style="padding:18px 24px 26px"><a href="' + app + '" style="background:' + ORANGE + ';color:#fff;text-decoration:none;font-family:Arial,sans-serif;font-weight:700;font-size:14px;padding:12px 26px;border-radius:10px;display:inline-block">Mở ARON [CRM] Tool</a></td></tr>' : "") +
    '<tr><td style="background:#F7F7FB;padding:14px 24px;font-family:Arial,sans-serif;font-size:11px;color:#8A8CA6;text-align:center">Email gửi tự động từ ARON [CRM] Tool. Chỉnh loại email, giờ gửi và người nhận trong app, mục Email thông báo.</td></tr>' +
    "</table></td></tr></table></body></html>";
  return { subject: subject, html: html, count: count, send: send, dayOk: dayOk,
    expiring: exp.length, overdue: od.length, dueSoon: due.length, tasks: tasks.length, followups: fus.length,
    items: exp.map(function (x) { return { id: x.d.id, acc: x.a.id, code: x.d.code || x.d.name || "", n: x.n, end: x.end }; }),
    dueItems: due.map(function (x) { return { id: x.d.id, acc: x.a.id, code: x.d.code || x.d.name || "", k: x.i.k, left: x.left, n: x.n }; }),
    odItems: od.map(function (x) { return { id: x.d.id, acc: x.a.id, code: x.d.code || x.d.name || "", k: x.i.k, left: x.left, n: x.n }; }) };
}
if (typeof module !== "undefined") module.exports = { aronEmail: aronEmail, aronMailCfg: aronMailCfg };

export { aronEmail, aronMailCfg };
