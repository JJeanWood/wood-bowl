import functools,http.server,threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':390,'height':844});pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://127.0.0.1:%d/'%h.server_port)
    for k in range(10):
        pg.click('[data-k="%d"]'%k);pg.wait_for_timeout(500);a=len(pg.inner_text('#v'));pg.wait_for_timeout(3000);z=pg.inner_text('#v');print(k+1,a,len(z))
    pg.click('[data-k="3"]');pg.wait_for_timeout(1200);pg.evaluate("scrollTo(0,0)");pg.screenshot(path='/tmp/sons.png');b.close()
