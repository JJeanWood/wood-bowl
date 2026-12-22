"""Compare, écran par écran, le HTML produit par l'ancien jeu.js (copie d'origine) et par les fichiers découpés. Mêmes graines."""
import asyncio, sys, os, json, socket, functools, http.server, threading, hashlib
from playwright.async_api import async_playwright
class Sil(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur(rac):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Sil, directory=rac)); threading.Thread(target=h.serve_forever, daemon=True).start(); return port
INIT = """(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};const D0=Date.now();Date.now=()=>1798000000000;})()"""
async def passe(p, rac):
    port = serveur(rac); b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 400, 'height': 860}); errs = []
    await pg.add_init_script(INIT)
    pg.on('pageerror', lambda e: errs.append('pageerror ' + str(e)[:300])); pg.on('console', lambda m: errs.append('console ' + m.text[:300]) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1500)
    out = {}
    out['titre'] = await pg.evaluate("document.getElementById('app').innerHTML")
    out['strict'] = await pg.evaluate("['esc','rendre','action0','demarrer','vueGazette','courrierItems','plateauStrat','vueClub','ongletMatch'].map(n=>{try{const f=window[n]||eval(n);f.caller;return n+':laxiste'}catch(e){return n+':strict'}}).join(' ')")
    out['globales'] = await pg.evaluate("Object.keys(window).filter(k=>typeof window[k]==='function'&&!/^(webkit|on)/.test(k)).length")
    await pg.evaluate("""()=>{try{localStorage.setItem('wb-tuto','fini')}catch(e){}R=graine(5);S=nouvellePartie('Test','humain');courant(S);S.decouverte=false;choisirTitulaires(S.teams[0]);
      for(let i=0;i<6;i++){jouerJournee(S);S.evt=null}if(typeof sauver==='function')sauver()}""")
    npages = await pg.evaluate("pagesGazette(S.gazettes[S.gazettes.length-1]).length")
    ecrans = [('vestiaire','match'),('vestiaire','equipe'),('vestiaire','entr'),('ligue','classement'),('ligue','coupe'),('ligue','adversaires'),('ligue','legendes'),('marche',None),('club','caisse'),('club','staff'),('club','club'),('club','options'),('reglages',None)]
    for v, s in ecrans:
        await pg.evaluate("fiche=null;clubVu=null;vue=%s;%srendre()" % (json.dumps(v), ("sous[%s]=%s;" % (json.dumps(v), json.dumps(s))) if s else '')); await pg.wait_for_timeout(250)
        out['%s:%s' % (v, s)] = await pg.evaluate("document.getElementById('app').innerHTML")
    for i in range(npages):
        await pg.evaluate("vue='gazette';pageG=%d;rendre()" % i); await pg.wait_for_timeout(150)
        out['gazette p%d' % i] = await pg.evaluate("document.getElementById('app').innerHTML")
    for k in ('plan','compo','ordres','cons'):
        await pg.evaluate("fiche=null;vue='vestiaire';sous.vestiaire='match';mUI.etape=%s;mUI.plan=%s;rendre()" % (json.dumps(k), 'true' if k=='plan' else 'false')); await pg.wait_for_timeout(250)
        out['etape ' + k] = await pg.evaluate("document.getElementById('app').innerHTML")
    await pg.evaluate("mUI.etape=null;mUI.plan=false;courrierVu=true;rendre()"); await pg.wait_for_timeout(250); out['courrier'] = await pg.evaluate("document.getElementById('app').innerHTML")
    await pg.evaluate("courrierVu=false;vue='vestiaire';sous.vestiaire='equipe';fiche=S.teams[0].joueurs[0].id;rendre()"); await pg.wait_for_timeout(250); out['fiche'] = await pg.evaluate("document.getElementById('app').innerHTML")
    await pg.evaluate("fiche=null;clubVu=1;rendre()"); await pg.wait_for_timeout(250); out['clubAdv'] = await pg.evaluate("document.getElementById('app').innerHTML")
    await pg.evaluate("clubVu=null;vue='vestiaire';rendre()")
    # état du jeu après tout cela
    out['etat'] = await pg.evaluate("JSON.stringify(S).length+':'+JSON.stringify(S.teams.map(t=>[t.nom,t.pts,t.caisse]))")
    out['erreurs'] = json.dumps(errs, ensure_ascii=False)
    await b.close(); return out
async def main():
    async with async_playwright() as p:
        a = await passe(p, sys.argv[1]); b = await passe(p, sys.argv[2])
    dif = 0
    for k in a:
        same = a[k] == b.get(k)
        if not same: dif += 1
        if k in ('strict', 'globales', 'etat', 'erreurs'): print(k, '|', str(a[k])[:300], '|', str(b.get(k))[:300])
        else: print(('=  ' if same else 'DIFF ') + k, len(a[k]), len(b.get(k) or ''), hashlib.md5(a[k].encode()).hexdigest()[:8])
    print('écrans comparés :', len(a), '— différences :', dif)
asyncio.run(main())
