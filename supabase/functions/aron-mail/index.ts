// Email tự động của ARON [CRM] Tool, chạy trên Supabase (không cần Google Apps Script).
// mode "tick"   : pg_cron gọi mỗi giờ. Tới giờ gửi đã chọn (giờ VN) + đúng ngày gửi → tối đa 1 email tổng hợp/ngày.
// mode "request": trigger khi có yêu cầu truy cập mới → báo quản trị viên.
// mode "test"   : quản trị viên bấm "Gửi thử" trong app (cần token đăng nhập + is_admin).
// Quy tắc gửi (giờ, ngày, loại email, mốc, giới hạn) đọc từ DB.settings.mail qua aronMailCfg (tpl.js = email-template.js).
// Gửi qua Brevo API. Khóa API nằm trong Supabase Vault (admin dán trong app), đọc bằng RPC aron_mail_key_get (service_role).
import { createClient } from "npm:@supabase/supabase-js@2";
import { aronEmail, aronMailCfg } from "./tpl.js";

const APP_URL = "https://hailongkq.github.io/aron-sales/";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const j = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const vnNow = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour };
};
const emails = (s: string) => String(s || "").split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const msg = (e: unknown) => String((e as Error)?.message || e);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return j(405, { error: "Method not allowed" });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const body = await req.json().catch(() => ({}));
  const mode = String(body.mode || "");
  const now = vnNow(), dayStart = now.date + "T00:00:00+07:00";

  const log = (kind: string, status: string, recipient: string, subject: string, items = 0, note: string | null = null) =>
    sb.from("aron_mail_log").insert({ kind, status, recipient: recipient || null, subject, items, note });
  const countToday = async (kinds: string[], statuses: string[]) => {
    const { count } = await sb.from("aron_mail_log").select("id", { count: "exact", head: true }).in("kind", kinds).in("status", statuses).gte("at", dayStart);
    return count || 0;
  };
  const loadDB = async () => {
    const { data, error } = await sb.from("aron_store").select("data").eq("id", "main").maybeSingle();
    if (error) throw error;
    return (data && data.data) || { accounts: [], docs: [] };
  };
  const ready = async (from: string, to: string[]) => {
    const { data: key, error } = await sb.rpc("aron_mail_key_get");
    if (error) return { err: "Không đọc được khóa gửi email: " + error.message };
    if (!key) return { err: "Chưa có khóa gửi email (Brevo). Vào Email thông báo để dán khóa." };
    if (!from) return { err: "Chưa có email người gửi. Vào Email thông báo để điền." };
    if (!to.length) return { err: "Chưa có email người nhận." };
    return { key: String(key) };
  };
  const send = async (key: string, from: string, to: string[], subject: string, html: string) => {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { email: from, name: "ARON [CRM] Tool" }, to: to.map((email) => ({ email })), subject, htmlContent: html }),
    });
    if (!r.ok) throw new Error("Brevo " + r.status + ": " + (await r.text()).slice(0, 300));
  };
  /* lỗi: chỉ ghi nhật ký 1 lần/ngày cho mỗi loại, để lần chạy sau (mỗi giờ) thử lại mà không làm rác nhật ký */
  const logErrOnce = async (kind: string, to: string[], subject: string, note: string) => {
    if ((await countToday([kind], ["error"])) === 0) await log(kind, "error", to.join(", "), subject, 0, note);
  };

  /* báo yêu cầu truy cập còn chờ (dùng cho trigger và lần chạy hằng giờ) */
  const flushRequests = async (db: Record<string, unknown>) => {
    const cfg = aronMailCfg(db);
    if (!cfg.on || !cfg.req) return { off: true };
    const { count: pending } = await sb.from("aron_requests").select("id", { count: "exact", head: true }).eq("status", "new").eq("notified", false);
    if (!pending) return { none: true };
    if ((await countToday(["remind", "request"], ["sent"])) >= cfg.max) return { limit: true };
    let to = emails(cfg.reqTo);
    if (!to.length) { const { data: ad } = await sb.from("aron_members").select("email").eq("is_admin", true); to = (ad || []).map((x: { email: string }) => x.email); }
    const rd = await ready(cfg.from, to);
    if (!rd.key) { await logErrOnce("request", to, "Chưa báo được yêu cầu truy cập", rd.err!); return { error: rd.err }; }
    // nhận việc nguyên tử: chỉ lượt gọi đổi được notified false → true mới gửi
    const { data: rows, error } = await sb.from("aron_requests").update({ notified: true }).eq("status", "new").eq("notified", false).select("*");
    if (error) throw error;
    if (!rows || !rows.length) return { none: true };
    const items = rows.map((r: Record<string, string>) => '<tr><td style="padding:12px 16px;border-top:1px solid #E3E4EF;font-family:Arial,sans-serif;font-size:14px;color:#1A1840"><b>' + esc(r.name) + '</b><br><span style="color:#5D5F7E">' + esc(r.email) + (r.phone ? " · " + esc(r.phone) : "") + "</span>" + (r.note ? '<br><i style="color:#5D5F7E">“' + esc(r.note) + "”</i>" : "") + "</td></tr>").join("");
    const html = '<div style="background:#F2F3F8;padding:24px 12px"><table width="560" align="center" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:14px;overflow:hidden"><tr><td style="background:#221E5F;padding:20px 24px"><img src="' + APP_URL + 'logo-white.png" width="110" alt="ARON"><div style="height:3px;width:48px;background:#F4811F;margin:14px 0 10px"></div><div style="color:#fff;font:700 18px Arial,sans-serif">' + rows.length + " yêu cầu truy cập mới</div></td></tr>" + items + '<tr><td align="center" style="padding:20px"><a href="' + APP_URL + '" style="background:#F4811F;color:#fff;text-decoration:none;font:700 14px Arial,sans-serif;padding:11px 24px;border-radius:10px;display:inline-block">Mở mục Quản trị truy cập</a></td></tr></table></div>';
    const subject = "ARON [CRM] Tool · " + rows.length + " yêu cầu truy cập mới";
    try {
      await send(rd.key, cfg.from, to, subject, html);
    } catch (e) {
      await sb.from("aron_requests").update({ notified: false }).in("id", rows.map((r: { id: string }) => r.id));
      await logErrOnce("request", to, "Báo yêu cầu truy cập thất bại", msg(e));
      return { error: msg(e) };
    }
    await log("request", "sent", to.join(", "), subject, rows.length);
    return { sent: rows.length };
  };

  try {
    /* ===== Gửi thử: chỉ quản trị viên; gửi đủ các mục đang bật, không tính vào giới hạn ===== */
    if (mode === "test") {
      const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const { data: ud } = await sb.auth.getUser(jwt);
      const me = (ud?.user?.email || "").toLowerCase();
      if (!me) return j(401, { error: "Chưa đăng nhập" });
      const { data: meRow } = await sb.from("aron_members").select("is_admin").eq("email", me).maybeSingle();
      if (!meRow?.is_admin) return j(403, { error: "Chỉ quản trị viên được gửi thử" });
      const db = await loadDB(), cfg = aronMailCfg(db), to = emails(cfg.to);
      const rd = await ready(cfg.from, to);
      if (!rd.key) return j(400, { error: rd.err });
      const mail = aronEmail(db, { today: now.date, all: true, appUrl: APP_URL, logoUrl: APP_URL + "logo.png" });
      try {
        await send(rd.key, cfg.from, to, "[Gửi thử] " + mail.subject, mail.html);
      } catch (e) {
        await log("test", "error", to.join(", "), "Gửi thử thất bại", 0, msg(e));
        return j(400, { error: msg(e) });
      }
      await log("test", "sent", to.join(", "), "[Gửi thử] " + mail.subject, mail.count, "bởi " + me);
      return j(200, { ok: true, to, subject: mail.subject });
    }

    /* ===== Hằng giờ: tới giờ gửi → tối đa 1 email tổng hợp/ngày ===== */
    if (mode === "tick" || mode === "daily") {
      const db = await loadDB(), cfg = aronMailCfg(db);
      const reqRes = await flushRequests(db);
      if (now.hour < cfg.hour) return j(200, { ok: true, notYet: true, requests: reqRes });
      if ((await countToday(["remind"], ["sent", "skip"])) > 0) return j(200, { ok: true, already: true, requests: reqRes });
      const to = emails(cfg.to);
      if (!cfg.on) { if ((await countToday(["remind"], ["paused"])) === 0) await log("remind", "paused", to.join(", "), "Đang tạm dừng toàn bộ email"); return j(200, { ok: true, paused: true }); }
      const mail = aronEmail(db, { today: now.date, appUrl: APP_URL, logoUrl: APP_URL + "logo.png" });
      if (!mail.dayOk) { await log("remind", "skip", to.join(", "), "Hôm nay không phải ngày gửi"); return j(200, { ok: true, skip: "day" }); }
      if (!mail.send) { await log("remind", "skip", to.join(", "), "Không có gì cần nhắc hôm nay"); return j(200, { ok: true, skip: "empty" }); }
      if ((await countToday(["remind", "request"], ["sent"])) >= cfg.max) { await log("remind", "skip", to.join(", "), "Đã đạt giới hạn " + cfg.max + " email/ngày", mail.count); return j(200, { ok: true, skip: "limit" }); }
      if ((await countToday(["remind"], ["error"])) >= 3) return j(200, { ok: false, gaveUp: true });
      const rd = await ready(cfg.from, to);
      if (!rd.key) { await logErrOnce("remind", to, "Chưa gửi được nhắc hạn", rd.err!); return j(200, { ok: false, error: rd.err }); }
      try {
        await send(rd.key, cfg.from, to, mail.subject, mail.html);
      } catch (e) {
        await log("remind", "error", to.join(", "), "Gửi nhắc hạn thất bại", 0, msg(e));
        return j(200, { ok: false, error: msg(e) });
      }
      await log("remind", "sent", to.join(", "), mail.subject, mail.count);
      return j(200, { ok: true, sent: true });
    }

    /* ===== Yêu cầu truy cập mới (trigger) ===== */
    if (mode === "request") return j(200, { ok: true, ...(await flushRequests(await loadDB())) });

    return j(400, { error: "mode không hợp lệ" });
  } catch (e) {
    return j(500, { error: msg(e) });
  }
});
