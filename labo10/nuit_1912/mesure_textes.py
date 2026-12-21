"""Mesure des textes visibles de l'interface (19/12, « textes plus courts ») :
python3 labo10/nuit_1912/mesure_textes.py [dossier du jeu] > sortie.txt
Partie solo (graine 5, 5 journées), puis chaque écran : liste des blocs de texte visibles (hors gazette) de plus de 18 mots,
du plus long au plus court, et total de mots visibles par écran (sans ouvrir les « ? »)."""
import asyncio, sys, os, json, socket, functools, http.server, threading
from playwright.async_api import async_playwright
RACINE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Silencieux, directory=RACINE))
    threading.Thread(target=h.serve_forever, daemon=True).start(); return h, port
JS = r"""()=>{const out=[];const vus=new Set();let total=0;
 const zone=document.querySelectorAll('.vue p, .vue li, .vue small, .vue .note, .vue span, .vue button, .vue summary, .vue div, .fiche p, .fiche li, .fiche span, .fiche div, .courrier p, .courrier div, .courrier li');
 zone.forEach(el=>{if(el.closest('.gz-cadre,.gz-haut,.gazette'))return;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;
  const s=getComputedStyle(el);if(s.display==='none'||s.visibility==='hidden')return;
  // un bloc = un élément dont le texte n'est pas déjà compté par un enfant bloc
  const t=(el.innerText||'').replace(/\s+/g,' ').trim();if(!t)return;
  const enfantsBlocs=[...el.children].some(c=>['P','LI','DIV','UL','OL','SECTION','DETAILS'].includes(c.tagName));if(enfantsBlocs)return;
  if(vus.has(t))return;vus.add(t);const n=t.split(' ').length;total+=n;if(n>=18)out.push([n,t.slice(0,220)])});
 out.sort((a,b)=>b[0]-a[0]);return{total,out}}"""
async def main():
    httpd, port = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844})
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1500)
        await pg.evaluate("""()=>{try{localStorage.setItem('wb-tuto','fini')}catch(e){}R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);
          for(let i=0;i<5;i++){jouerJournee(S);S.evt=null}if(typeof sauver==='function')sauver()}""")
        ecrans = [('vestiaire', 'match', None), ('vestiaire', 'equipe', None), ('vestiaire', 'entr', None), ('marche', None, None),
                  ('club', 'caisse', None), ('club', 'staff', None), ('club', 'club', None), ('club', 'options', None),
                  ('ligue', 'classement', None), ('ligue', 'adversaires', None)]
        ecrans += [('etape', k, None) for k in ('plan', 'compo', 'ordres', 'cons')] + [('boite', None, None), ('fiche', None, None)]
        G = 0
        for v, s, _ in ecrans:
            if v == 'etape':
                await pg.evaluate("fiche=null;courrierVu=false;vue='vestiaire';sous.vestiaire='match';mUI.etape=%s;rendre();window.scrollTo(0,0)" % json.dumps(s))
            elif v == 'boite':
                await pg.evaluate("fiche=null;vue='vestiaire';sous.vestiaire='match';mUI.etape=null;courrierVu=true;rendre()")
            elif v == 'fiche':
                await pg.evaluate("courrierVu=false;fiche=S.teams[0].joueurs[0].id;rendre()")
            else:
                await pg.evaluate("fiche=null;courrierVu=false;vue=%s;%srendre();window.scrollTo(0,0)" % (json.dumps(v), ("sous[%s]=%s;" % (json.dumps(v), json.dumps(s))) if s else ''))
            await pg.wait_for_timeout(250)
            r = await pg.evaluate(JS); G += r['total']
            print('== %s%s : %d mots visibles' % (v, ':' + s if s else '', r['total']))
            for n, t in r['out'][:12]: print('   %3d | %s' % (n, t))
        print('== TOTAL : %d mots visibles sur %d écrans' % (G, len(ecrans)))
        await b.close()
    httpd.shutdown()
asyncio.run(main())
