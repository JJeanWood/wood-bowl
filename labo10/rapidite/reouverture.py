"""28/12 : temps d'une RÉOUVERTURE (appli déjà installée, service worker actif), réseau lent simulé dans le serveur (150 ms par demande, 1,6 Mbit/s), processeur 4 fois plus lent.
python3 reouverture.py [racine] ; LAT=150 DEBIT=1.6 ; LAT=mort = réseau qui ne répond pas"""
import asyncio,sys,gzip,os,threading,time,hashlib,http.server
from playwright.async_api import async_playwright
RAC=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'../..'))
R={'lent':False,'n':0,'o':0,'mort':False};V=threading.Lock();LAT=float(os.environ.get('LAT','150'))/1000;DEB=float(os.environ.get('DEBIT','1.6'))*1e6/8
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
    def do_GET(self):
        p=self.path.split('?')[0].lstrip('/') or 'index.html';f=os.path.join(RAC,p)
        while R['mort']:time.sleep(.2)
        R['n']+=1
        if R['lent']:time.sleep(LAT)
        if not os.path.isfile(f):self.send_response(404);self.send_header('Content-Length','0');self.end_headers();return
        d=open(f,'rb').read()
        if p=='index.html' and b'sw=1' not in d:d=d.replace(b"&&location.protocol==='https:'",b'')
        et='"'+hashlib.md5(d).hexdigest()+'"'
        if self.headers.get('If-None-Match')==et:self.send_response(304);self.send_header('ETag',et);self.end_headers();return
        gz=p.rsplit('.',1)[-1] in('js','css','html','json','svg')
        if gz:d=gzip.compress(d,6)
        if R['lent']:
            with V:time.sleep(len(d)/DEB)
        R['o']+=len(d);self.send_response(200);self.send_header('ETag',et);self.send_header('Cache-Control','max-age=600');self.send_header('Content-Type',self.guess_type(f));self.send_header('Content-Length',str(len(d)))
        if gz:self.send_header('Content-Encoding','gzip')
        self.end_headers()
        try:self.wfile.write(d)
        except OSError:pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);s.daemon_threads=True;threading.Thread(target=s.serve_forever,daemon=True).start();url=f'http://localhost:{s.server_port}/index.html?sw=1'
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});pg=await c.new_page()
        await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        await pg.goto(url);await pg.wait_for_selector('.menu-btn');await pg.evaluate("navigator.serviceWorker.ready");await pg.wait_for_timeout(2500);await pg.reload();await pg.wait_for_selector('.menu-btn');await pg.wait_for_timeout(1500);await pg.close()
        for nom,k in (('réseau rapide',{}),('réseau lent',{'lent':True}),('réseau qui ne répond pas',{'mort':True})):
            R.update(lent=False,mort=False,n=0,o=0);R.update(k);L=[]
            for i in range(3 if not k.get('mort') else 1):
                pg=await c.new_page();cd=await c.new_cdp_session(pg);await cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
                try:
                    await pg.goto(url,wait_until='commit',timeout=15000);await pg.wait_for_selector('.menu-btn',timeout=15000);t=await pg.evaluate("performance.now()")
                    await pg.wait_for_function("window.WB_PRET!==false",timeout=15000);L.append((round(t/1000,2),round(await pg.evaluate("performance.now()")/1000,2)))
                except Exception as e:L.append('plus de 15 s')
                await pg.wait_for_timeout(1500);await pg.close()
            print(nom,': titre, tout prêt (s) =',L,'· demandes par ouverture',round(R['n']/len(L)),flush=True)
        os._exit(0)
asyncio.run(main())
