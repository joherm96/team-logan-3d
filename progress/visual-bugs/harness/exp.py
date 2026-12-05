import sys, os, json, threading, functools, http.server, socketserver
from playwright.sync_api import sync_playwright
root, out, pose, variants = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]), json.loads(sys.argv[4])
os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1",0), functools.partial(Q, directory=root))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    pg = b.new_context(viewport={"width":1280,"height":800}).new_page()
    pg.on("pageerror", lambda e: print("ERR", e))
    pg.goto(f"http://127.0.0.1:{port}/index.html?test=1&force3d=1&quality=high")
    pg.wait_for_function("window.__logan && window.__logan.ready === true", timeout=180000)
    pg.click("#entry-card button")
    for _ in range(60):
        if pg.evaluate("__logan.mode")=="WALK": break
        pg.evaluate("__logan.step(0.1)")
    pg.evaluate("(p)=>__logan.setPose(p)", pose)
    for name, js in variants.items():
        pg.evaluate(js)
        pg.evaluate("__logan.step(0.3)"); pg.evaluate("__logan.step(0.3)")
        pg.screenshot(path=f"{out}/{name}.png")
    b.close()
