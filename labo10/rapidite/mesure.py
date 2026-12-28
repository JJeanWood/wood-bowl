"""28/12 : temps de lancement sur un téléphone moyen (4G lente 1,6 Mbit/s, 150 ms, processeur 4 fois plus lent), serveur qui compresse comme GitHub Pages. python3 mesure.py [racine]"""
import asyncio,sys,gzip,os,threading,http.server,functools
from playwright.async_api import async_playwright
RAC=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'../..'));T=[]
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
    def do_GET(self):
        p=self.path.split('?')[0].lstrip('/') or 'index.html';f=os.path.join(RAC,p)
        if not os.path.isfile(f):self.send_response(404);self.send_header('Content-Length','0');self.end_headers();return
        d=open(f,'rb').read();gz=p.rsplit('.',1)[-1] in('js','css','html','json','svg')
        if gz:d=gzip.compress(d,6)
        T.append((len(d),p));self.send_response(200);self.send_header('Content-Type',self.guess_type(f));self.send_header('Content-Length',str(len(d)))
        if gz:self.send_header('Content-Encoding','gzip')
        self.end_headers();self.wfile.write(d)
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page();cd=await c.new_cdp_session(pg)
        await c.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
        await cd.send('Network.enable');await cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8,'uploadThroughput':75e4/8});await cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
        await pg.goto(f'http://127.0.0.1:{s.server_port}/index.html',wait_until='commit')
        await pg.wait_for_selector('.menu-btn,.menu .gros',timeout=60000);t=await pg.evaluate("performance.now()");fcp=await pg.evaluate("(performance.getEntriesByType('paint').find(x=>x.name==='first-contentful-paint')||{}).startTime")
        print('première image',round((fcp or 0)/1000,1),'s · écran titre utilisable',round(t/1000,1),'s');await pg.wait_for_timeout(4000)
        print('total',round(sum(x[0] for x in T)/1e3),'Ko');[print('  ',round(a/1e3),b2) for a,b2 in sorted(T,reverse=True)[:14]];await b.close()
asyncio.run(main())
