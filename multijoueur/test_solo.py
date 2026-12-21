"""Test automatique des écrans du solo : python3 multijoueur/test_solo.py [dossier du jeu] [--strict] [--themes stade,fer,...] [--captures DOSSIER]

Lance lui-même un petit serveur local sur le dossier du jeu (par défaut : le dossier courant), crée une partie solo,
joue quelques journées, puis parcourt les écrans principaux dans plusieurs thèmes :
  vestiaire (match, équipe, entraînement), gazette (chaque page), ligue (classement, coupe, rivaux, légendes),
  marché, club (caisse, encadrement, le club), réglages, fiche d'un joueur.
Vérifie :
  - aucune erreur de page ni de console, aucune ressource introuvable (404) ;
  - le contraste des textes visibles sur leur fond (WCAG : 4,5:1, ou 3:1 pour les gros titres).
Sans --strict, les défauts de contraste sont seulement signalés (avertissement) ; les erreurs de page font toujours échouer.
Les noms d'écrans du Labo (Caisse, Le club, Légendes dans Ligue…) sont utilisés si le jeu les connaît ; sinon, ceux de l'appli.
"""
import asyncio, sys, os, json, socket, subprocess, time, functools, http.server, threading
from playwright.async_api import async_playwright

args = sys.argv[1:]
STRICT = '--strict' in args
def opt(nom, defaut):
    return args[args.index(nom) + 1] if nom in args and args.index(nom) + 1 < len(args) else defaut
THEMES = opt('--themes', 'stade,fer,fete-noel,royaume').split(',')
CAPT = opt('--captures', '')
pos = [a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] not in ('--themes', '--captures'))]
RACINE = os.path.abspath(pos[0] if pos else '.')

# --- un petit serveur local, silencieux, sur un port libre ---
class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Silencieux, directory=RACINE))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port

# contraste : pour chaque élément qui porte du texte, couleur du texte contre le premier fond opaque en remontant
JS_CONTRASTE = r"""(zone)=>{
 const rgb=c=>{const m=c&&c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(',').map(x=>parseFloat(x));return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
 const L=({r,g,b})=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const grad=bi=>{const L=(bi.match(/rgba?\([^)]+\)/g)||[]).map(rgb).filter(c=>c&&c.a>.5);if(!L.length)return null;const n=L.length;return{r:L.reduce((s,c)=>s+c.r,0)/n,g:L.reduce((s,c)=>s+c.g,0)/n,b:L.reduce((s,c)=>s+c.b,0)/n,a:1}};
 const fond=el=>{let e=el;while(e&&e.nodeType===1){const s=getComputedStyle(e);const bi=s.backgroundImage;if(bi&&bi!=='none'){if(bi.includes('url('))return null;const g=grad(bi);if(g)return g}const c=rgb(s.backgroundColor);if(c&&c.a>.85)return c;e=e.parentElement}const b=rgb(getComputedStyle(document.body).backgroundColor);return b&&b.a>.5?b:{r:15,g:12,b:10,a:1}};
 const out=[],vus=new Set();
 document.querySelectorAll(zone).forEach(el=>{const t=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();if(t.length<2)return;
  const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;const s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none')return;
  let op=1,e=el;while(e&&e.nodeType===1){op*=+getComputedStyle(e).opacity;e=e.parentElement}if(op<.35)return;
  const c=rgb(s.color),f=fond(el);if(!c||!f)return;const k=(Math.max(L(c),L(f))+.05)/(Math.min(L(c),L(f))+.05);
  const px=parseFloat(s.fontSize),gras=+s.fontWeight>=700,seuil=(px>=24||(px>=18.66&&gras))?3:4.5;
  if(k<seuil){const cle=(el.className||el.tagName)+'|'+t.slice(0,30);if(vus.has(cle))return;vus.add(cle);
   out.push({ratio:+k.toFixed(2),seuil,texte:t.slice(0,60),classe:String(el.className||el.tagName.toLowerCase()).slice(0,40),couleur:s.color,fond:'rgb('+Math.round(f.r)+','+Math.round(f.g)+','+Math.round(f.b)+')',px})}});
 return out.sort((a,b)=>a.ratio-b.ratio)}"""

async def main():
    httpd, port = serveur()
    echecs_page, contrastes, introuvables = [], [], set()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 400, 'height': 860})
        ecran_courant = ['chargement']
        pg.on('pageerror', lambda e: echecs_page.append((ecran_courant[0], 'erreur de page : ' + str(e)[:200])))
        pg.on('console', lambda m: echecs_page.append((ecran_courant[0], 'console : ' + m.text[:200])) if m.type == 'error' and '404' not in m.text else None)
        pg.on('response', lambda r: introuvables.add(r.url.split(str(port), 1)[-1]) if r.status == 404 else None)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1500)
        # une partie solo, quelques journées jouées (rebondissements écartés pour ne pas bloquer l'écran)
        await pg.evaluate("""()=>{try{localStorage.setItem('wb-tuto','fini')}catch(e){}R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);
          for(let i=0;i<5;i++){jouerJournee(S);S.evt=null}if(typeof sauver==='function')sauver()}""")
        labo = await pg.evaluate("typeof essai==='function'&&essai()")
        club = [('caisse', 'Caisse'), ('staff', 'Encadrement'), ('club', 'Le club')] if labo else [('finances', 'Finances'), ('stade', 'Stade'), ('staff', 'Encadrement')]
        ligue = [('classement', 'Classement'), ('coupe', 'Coupe'), ('adversaires', 'Rivaux'), ('legendes', 'Légendes')] if labo else [('classement', 'Classement'), ('coupe', 'Coupe'), ('adversaires', 'Adversaires')]
        ecrans = [('vestiaire', 'match'), ('vestiaire', 'equipe'), ('vestiaire', 'entr')] + [('ligue', k) for k, _ in ligue] + [('marche', None)] + [('club', k) for k, _ in club] + [('club', 'options')]
        if not labo: ecrans.append(('legendes', None))
        npages = await pg.evaluate("(()=>{try{return pagesGazette(S.gazettes[S.gazettes.length-1]).length}catch(e){return 1}})()")
        for th in THEMES:
            await pg.evaluate("appliquerTheme(%s)" % json.dumps(th)); await pg.wait_for_timeout(200)
            parcours = [(v, s, None) for v, s in ecrans] + [('gazette', None, i) for i in range(npages)] + [('fiche', None, None)]
            if await pg.evaluate("typeof courrierItems==='function'"):  # 18/12 (ergonomie) : chaque étape de l'écran du match ouverte, et la boîte aux lettres
                parcours += [('etape', k, None) for k in ('plan', 'compo', 'ordres', 'cons')] + [('boite', None, None), ('boite', 'defi-choix', None)]
            for v, s, page in parcours:
                nom = th + ' · ' + (v if v != 'fiche' else 'fiche joueur') + (':' + s if s else '') + (' p.%d' % (page + 1) if page is not None else '')
                ecran_courant[0] = nom
                if v == 'etape':
                    await pg.evaluate("fiche=null;vue='vestiaire';sous.vestiaire='match';mUI.etape=%s;mUI.plan=%s;rendre();window.scrollTo(0,0)" % (json.dumps(s), 'true' if s == 'plan' else 'false'))
                    zone = '.vue *'
                elif v == 'boite':
                    # 21/12 : un courrier où paraît chaque sorte d'article (lettre, bienvenue, tableau noir, défi en cours ou à choisir,
                    # nouvelles du match, taverne, conseils de Barnabus, médaille), pour que chaque article passe au contraste
                    await pg.evaluate("""(choix)=>{mUI.etape=null;mUI.plan=false;const moi=moiT();S.evt=S.evt||{titre:'Un mercenaire à louer',texte:'Il propose ses services.',oui:'Signer',non:'Non merci'};
                      S.bienvenue={t:'Bienvenue au club, coach : la tribune vous attend.',s:S.saison,j:0,finS:99,finJ:99};
                      try{const M=JSON.parse(localStorage.getItem('wb-medailles')||'{}');M[MEDAILLES[0][0]]=Date.now();localStorage.setItem('wb-medailles',JSON.stringify(M))}catch(e){}
                      const o=G(S,moi).objPres;if(o){o.s=S.saison;o.fait=false;if(o.defi){if(choix){o.defi.nm=0;delete o.defi.choisi;delete o.defi.race}else if(!o.defi.nm)o.defi.nm=3}}
                      try{pasVus.clear()}catch(e){}courrierVu=true;rendre();window.scrollTo(0,0)}""", bool(s))
                    zone = '.courrier *'
                elif v == 'fiche':
                    await pg.evaluate("vue='vestiaire';sous.vestiaire='equipe';fiche=S.teams[0].joueurs[0].id;rendre();window.scrollTo(0,0)")
                    zone = '.voile *'
                else:
                    await pg.evaluate("fiche=null;clubVu=null;vue=%s;%s%srendre();window.scrollTo(0,0)" % (json.dumps(v), ("sous[%s]=%s;" % (json.dumps(v), json.dumps(s))) if s else '', ('pageG=%d;' % page) if page is not None else ''))
                    zone = '.vue *, nav *, .entete *'
                await pg.wait_for_timeout(450)
                if CAPT:
                    os.makedirs(CAPT, exist_ok=True)
                    await pg.screenshot(path=os.path.join(CAPT, nom.replace(' · ', '_').replace(':', '_').replace(' ', '_') + '.png'), full_page=True)
                for c in await pg.evaluate(JS_CONTRASTE, zone):
                    c['ecran'] = nom; contrastes.append(c)
            await pg.evaluate("fiche=null;try{courrierVu=false;S.evt=null}catch(e){}rendre()")
        await b.close()
    httpd.shutdown()
    # --- rapport ---
    print('Écrans parcourus : %d par thème, thèmes : %s, mode %s' % (len(ecrans) + npages + 1, ', '.join(THEMES), 'Labo' if labo else 'appli'))
    if introuvables:
        print('✗ Ressources introuvables (404) :'); [print('   ', u) for u in sorted(introuvables)]
    if echecs_page:
        print('✗ Erreurs :'); [print('   ', e, '—', m) for e, m in echecs_page[:30]]
    if contrastes:
        print('%s Contraste insuffisant : %d textes' % ('✗' if STRICT else '⚠', len(contrastes)))
        par_theme = {}
        for c in contrastes: par_theme.setdefault(c['ecran'].split(' · ')[0], []).append(c)
        for th, L in par_theme.items():
            print('  Thème %s : %d' % (th, len(L)))
            for c in sorted(L, key=lambda c: c['ratio'])[:40]:
                print('    %.2f (seuil %g)  %-32s « %s »  [%s · %s sur %s]' % (c['ratio'], c['seuil'], c['ecran'].split(' · ', 1)[1], c['texte'], c['classe'], c['couleur'], c['fond']))
    ok = not echecs_page and not introuvables and (not STRICT or not contrastes)
    print('Tout est bon : aucune erreur, aucune ressource manquante' + ('' if not contrastes else ' (contrastes à revoir ci-dessus)') if ok else 'Échec.')
    sys.exit(0 if ok else 1)

asyncio.run(main())
