import asyncio, sys, socket, functools, http.server, threading, re
from playwright.async_api import async_playwright
RAC=__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'../..'))
class Sil(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Sil, directory=RAC)); threading.Thread(target=h.serve_forever, daemon=True).start()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 400, 'height': 860}); errs = []; reqs = []
        pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)[:300])); pg.on('console', lambda m: errs.append('console[%s] %s' % (m.type, m.text[:300])) if m.type in ('error', 'warning') else None)
        pg.on('response', lambda r: reqs.append((r.status, r.url.split(str(port))[-1])) if r.url.endswith('.js') else None)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(2000)
        print('scripts chargés :', [u for st, u in reqs if st == 200]); print('scripts en erreur :', [x for x in reqs if x[0] != 200])
        print('erreurs au chargement :', errs)
        async def etat(nom):
            t = await pg.evaluate("document.getElementById('app').innerText.slice(0,160).replace(/\\n+/g,' | ')")
            bs = await pg.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent).slice(0,40).map(e=>e.dataset.act+(e.dataset.v?':'+e.dataset.v:'')).join(' ')")
            print('---', nom, '| vue=', await pg.evaluate("typeof vue+':'+vue+' ecran:'+ecran+' S:'+!!S"), '|', t); 
            if '-v' in sys.argv: print('   boutons:', bs)
        async def clic(sel, attente=500):
            el = pg.locator(sel).first; await el.click(timeout=5000); await pg.wait_for_timeout(attente)
        await etat('titre')
        for etape in sys.argv[1:]:
            if etape == '-v': continue
            if etape.startswith('fill='): 
                sel, v = etape[5:].split('=>'); await pg.locator(sel).first.fill(v); await pg.wait_for_timeout(200)
            elif etape.startswith('wait='): await pg.wait_for_timeout(int(etape[5:]))
            elif etape.startswith('js='): print('   js:', await pg.evaluate(etape[3:]))
            else: await clic(etape)
            await etat(etape)
        print('ERREURS :', errs)
        await b.close()
asyncio.run(main())
