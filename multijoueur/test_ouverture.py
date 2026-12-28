"""28/12 : l'appli installée s'ouvre sans attendre le réseau et reçoit bien les nouvelles versions (sw.js, index.html). python3 multijoueur/test_ouverture.py"""
import asyncio,os,shutil,subprocess,sys,tempfile,threading,http.server,functools,time
from playwright.async_api import async_playwright
RAC=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'));D=tempfile.mkdtemp();ko=[];n=0
def v(c,t):
    global n;n+=1;print(('  ✓ ' if c else '  ✗ ')+t,flush=True)
    if not c:ko.append(t)
for f in os.listdir(RAC):
    if f.endswith(('.js','.css','.html','.json','.webmanifest')):shutil.copy(os.path.join(RAC,f),D)
os.mkdir(D+'/multijoueur')
for f in('config.js','supabase.js','empreinte.js'):shutil.copy(RAC+'/multijoueur/'+f,D+'/multijoueur')
os.symlink(RAC+'/img',D+'/img');os.symlink(RAC+'/icones',D+'/icones');os.symlink(RAC+'/mus',D+'/mus')
R={'mort':False,'casse':False}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):
        if R['mort']:self.connection.close();return
        if R['casse'] and 'jeu-club.js' in self.path:self.send_error(503);return
        try:super().do_GET()
        except OSError:pass
    def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
def version(m):
    p=D+'/jeu-club.js';s=open(p).read().split('\n/*VV*/')[0];open(p,'w').write(s+'\n/*VV*/window.VV='+str(m)+';\n');subprocess.run(['node',D+'/multijoueur/empreinte.js','--ecrire'],check=True,stdout=subprocess.DEVNULL)
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));s.daemon_threads=True;threading.Thread(target=s.serve_forever,daemon=True).start();u=f'http://localhost:{s.server_port}/index.html?sw=1'
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844},service_workers='allow');er=[]
        await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
        async def ouvre(q=''):
            pg=await c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto(u+q);await pg.wait_for_selector('.menu-btn',timeout=15000);return pg
        async def attend(pg,m,t=12000):
            try:await pg.wait_for_function(f'window.VV==={m}',timeout=t);return True
            except Exception:return False
        version(1);pg=await ouvre();await pg.evaluate('navigator.serviceWorker.ready');await pg.wait_for_timeout(1500);v(await pg.evaluate('!!navigator.serviceWorker.controller&&window.VV===1'),'première ouverture : installée, sans rechargement');await pg.close()
        R['mort']=True;pg=await ouvre();v(await attend(pg,1,3000) and await pg.evaluate('document.querySelectorAll(".menu-btn").length>=2'),'sans réseau : l\'écran titre s\'ouvre');await pg.close()
        R['mort']=False;version(2);pg=await ouvre();v(await attend(pg,2),'nouvelle version, rien touché sur l\'écran titre : elle prend la place seule');await pg.wait_for_timeout(1500);v(await pg.evaluate('!document.getElementById("maj")'),'… et ne le propose pas deux fois');await pg.close()
        version(3);pg=await ouvre();await pg.mouse.click(5,5);await pg.wait_for_selector('#maj',timeout=12000);v(await pg.evaluate('window.VV===2'),'nouvelle version alors qu\'on a touché l\'écran : rien ne bouge, un bouton la propose')
        await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/maj.png');await pg.click('#maj');v(await attend(pg,3),'le bouton l\'installe');await pg.close()
        version(4);pg=await ouvre();await pg.mouse.click(5,5);await pg.wait_for_selector('#maj',timeout=12000);await pg.close();await asyncio.sleep(1);pg=await ouvre();v(await attend(pg,4,8000),'bouton ignoré : elle est là à l\'ouverture suivante');await pg.close()
        version(5);R['casse']=True;pg=await ouvre();await pg.wait_for_timeout(2500);v(await pg.evaluate('window.VV===4'),'téléchargement raté : l\'ancienne version reste entière');await pg.close()
        R['casse']=False;pg=await ouvre();v(await attend(pg,5),'… et la nouvelle arrive à l\'ouverture d\'après');v(await pg.evaluate("caches.keys().then(k=>k.filter(x=>x.startsWith('code-')).length)")==1,'une seule version du code gardée');await pg.close()
        # passage depuis l'ancien service worker (celui de l'appli d'aujourd'hui)
        v(not er,'aucune erreur dans la page '+str(er[:2]));await b.close()
        neuf={f:open(D+'/'+f).read() for f in('index.html','sw.js')}
        vi=os.environ.get('VIEUX')
        if vi:
            b=await p.chromium.launch();c=await b.new_context();await c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
            for f in neuf:open(D+'/'+f,'w').write(open(vi+'/'+f).read().replace("&&location.protocol==='https:'",''))
            pg=await ouvre();await pg.evaluate('navigator.serviceWorker.ready');await pg.wait_for_timeout(1500);await pg.close();pg=await ouvre();await pg.close()
            for f in neuf:open(D+'/'+f,'w').write(neuf[f])
            pg=await ouvre();ok=False
            for i in range(40):
                await asyncio.sleep(.3)
                try:k=await pg.evaluate("(async()=>{const r=await navigator.serviceWorker.getRegistration();return r&&!r.waiting&&!r.installing&&r.active&&r.active.state==='activated'?caches.keys():[]})()")
                except Exception:continue
                if any(x.startswith('code-') for x in k):ok=True;break
            v(ok,'depuis l\'appli actuelle : le nouveau système s\'installe dès la première ouverture');await pg.close();R['mort']=True;pg=await ouvre();v(True,'… puis elle s\'ouvre sans réseau');await b.close()
    print(f'{n-len(ko)} réussies, {len(ko)} en échec');shutil.rmtree(D);os._exit(1 if ko else 0)
asyncio.run(main())
