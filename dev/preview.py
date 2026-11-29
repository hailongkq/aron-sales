"""Preview local với dữ liệu mẫu (không đụng database thật).

Chạy:  python dev/preview.py [port]      (mặc định 8766)
Mở:    http://localhost:8766/

Script chép các file app sang .preview/, thay config.js bằng bản rỗng (chế độ local)
và nạp demo.js, rồi chạy web server không cache. Dữ liệu sửa trong preview chỉ nằm ở
localStorage của trình duyệt; muốn về lại dữ liệu mẫu thì xóa localStorage.
"""
import functools, http.server, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, ".preview")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766


def build():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    for n in os.listdir(ROOT):
        p = os.path.join(ROOT, n)
        if os.path.isfile(p) and not n.startswith(".") and not n.endswith((".md", ".gs", ".py")):
            shutil.copy2(p, OUT)
    with open(os.path.join(OUT, "config.js"), "w", encoding="utf-8") as f:
        f.write('window.ARON_CONFIG={supabaseUrl:"",supabaseKey:""};\n')
    ix = os.path.join(OUT, "index.html")
    s = open(ix, encoding="utf-8").read()
    if "demo.js" not in s:
        s = s.replace("<script>boot()</script>", '<script src="demo.js"></script>\n<script>boot()</script>')
    open(ix, "w", encoding="utf-8").write(s)


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    build()
    print(f"Preview: http://localhost:{PORT}/  (Ctrl+C để dừng)")
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(NoCache, directory=OUT)).serve_forever()
