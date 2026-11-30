// Admin đặt sẵn mật khẩu cho thành viên (tạo tài khoản đã xác nhận email nếu chưa có).
// Tự xác thực: kiểm tra token người gọi + quyền admin trong bảng aron_members.
import { createClient } from "npm:@supabase/supabase-js@2";

const MASTER = "hailongkq@live.com";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const j = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return j(405, { error: "Method not allowed" });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!jwt) return j(401, { error: "Chưa đăng nhập" });
    const { data: ud, error: ue } = await admin.auth.getUser(jwt);
    if (ue || !ud?.user?.email) return j(401, { error: "Phiên đăng nhập không hợp lệ, đăng nhập lại" });
    const me = ud.user.email.toLowerCase();
    const { data: meRow } = await admin.from("aron_members").select("is_admin").eq("email", me).maybeSingle();
    if (!meRow?.is_admin) return j(403, { error: "Chỉ quản trị viên được đặt mật khẩu" });

    const body = await req.json().catch(() => ({}));
    const em = String(body.email || "").trim().toLowerCase();
    const pw = String(body.password || "");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return j(400, { error: "Email chưa đúng" });
    if (pw.length < 8 || pw.length > 72) return j(400, { error: "Mật khẩu cần 8–72 ký tự" });

    const { data: t } = await admin.from("aron_members").select("email,is_admin").eq("email", em).maybeSingle();
    if (!t) return j(404, { error: "Email này chưa có trong danh sách thành viên" });
    if (t.is_admin && em !== me && me !== MASTER)
      return j(403, { error: "Chỉ master admin mới đặt mật khẩu cho quản trị viên khác" });

    // Lưu bản mã hóa (Supabase Vault) để admin xem lại; người dùng tự đổi mật khẩu thì bản lưu tự hủy
    const keep = async (e: string, p: string, by: string) => {
      const { error } = await admin.rpc("aron_member_pw_put", { p_email: e, p_pw: p, p_by: by });
      if (error) console.error("aron_member_pw_put", error.message);
      return !error;
    };

    let uid: string | null = null;
    for (let page = 1; page <= 20 && !uid; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      const u = data.users.find((x) => (x.email || "").toLowerCase() === em);
      if (u) uid = u.id;
      if (data.users.length < 1000) break;
    }
    if (uid) {
      const { error } = await admin.auth.admin.updateUserById(uid, { password: pw, email_confirm: true });
      if (error) return j(400, { error: error.message });
      return j(200, { ok: true, created: false, saved: await keep(em, pw, me) });
    }
    const { error } = await admin.auth.admin.createUser({ email: em, password: pw, email_confirm: true });
    if (error) return j(400, { error: error.message });
    return j(200, { ok: true, created: true, saved: await keep(em, pw, me) });
  } catch (e) {
    return j(500, { error: String((e as Error)?.message || e) });
  }
});
