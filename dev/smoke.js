// Smoke test giao diện: lỗi JS + tràn ngang trên các thiết bị chuẩn, light/dark.
// Chạy preview trước:  python dev/preview.py
// Rồi:                 node dev/smoke.js        (URL khác: set URL=http://...)
// Chụp màn hình:       SHOTS=1 node dev/smoke.js  → ảnh trong dev/out/
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = process.env.URL || "http://localhost:8766/";
const OUT = path.join(__dirname, "out");
const DEVICES = [
  ["iphone15pro", { ...devices["iPhone 15 Pro"] }],
  ["ipadmini6", { viewport: { width: 744, height: 1133 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
  ["desktop1440", { viewport: { width: 1440, height: 900 } }],
  ["desktop1280", { viewport: { width: 1280, height: 800 } }],
];
const PAGES = ["flows", "sales", "info", "cal", "logs", "mail"];
const drawerOverflow = () => { const d = document.querySelector("#drawer").getBoundingClientRect(); return [...document.querySelectorAll("#drawer *")].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > d.right + 1; }).length; };

(async () => {
  if (process.env.SHOTS) fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); let bad = 0;
  for (const [name, opt] of DEVICES) for (const theme of ["light", "dark"]) {
    const c = await b.newContext({ ...opt, colorScheme: theme });
    await c.route(/fonts\.googleapis|cdn\.jsdelivr/, r => r.abort());
    const p = await c.newPage(), errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL); await p.waitForTimeout(900);
    const res = [];
    for (const pg of PAGES) {
      await p.evaluate(x => go(x), pg); await p.waitForTimeout(350);
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (ov > 0) bad++; res.push(`${pg}:${ov > 0 ? "TRÀN " + ov + "px" : "ok"}`);
      if (process.env.SHOTS) await p.screenshot({ path: path.join(OUT, `${name}-${theme}-${pg}.png`) });
    }
    await p.evaluate(() => { go("flows"); const d = DB.docs.find(x => x.type === "Contract" && !x.draft); if (d) openDoc(d.id); }); await p.waitForTimeout(350);
    const dov = await p.evaluate(drawerOverflow);
    if (process.env.SHOTS) await p.screenshot({ path: path.join(OUT, `${name}-${theme}-drawer.png`) });
    await p.evaluate(() => { closeDrawer(); flowWizard({}); }); await p.waitForTimeout(350);
    const wov = await p.evaluate(drawerOverflow);
    if (dov || wov) bad++; if (errs.length) bad++;
    console.log(`${name} ${theme}: ${res.join(" ")} | văn bản:${dov ? "TRÀN" : "ok"} hợp đồng mới:${wov ? "TRÀN" : "ok"}${errs.length ? " | LỖI JS: " + errs.join(" ; ") : ""}`);
    await c.close();
  }
  await b.close();
  console.log(bad ? `\n${bad} vấn đề cần xem` : "\nOK: không lỗi, không tràn");
  process.exit(bad ? 1 : 0);
})();
