"""Audit du 19/12 : je joue moi-même une partie solo, au doigt (Playwright, 390 × 844), en comptant les touchers,
les mots lus et les écrans visités. python3 labo10/nuit_1912/jouer_solo.py [dossier du jeu] [journées]
Deux coachs : « pressé » (Régler comme le coach → Jouer → la une de la gazette) et « attentif » (plan ① regardé, compo ②, consigne ④,
courrier ouvert, gazette lue en entier, classement, marché, entraînement). Captures dans labo10/nuit_1912/jeu/."""
import asyncio, sys, os, json, socket, functools, http.server, threading, time
from playwright.async_api import async_playwright
RACINE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
NJ = int(sys.argv[2]) if len(sys.argv) > 2 else 6
SORTIE = os.path.join(RACINE, 'labo10/nuit_1912/jeu'); os.makedirs(SORTIE, exist_ok=True)
class Silencieux(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serveur():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Silencieux, directory=RACINE))
    threading.Thread(target=h.serve_forever, daemon=True).start(); return h, port
MOTS = "(sel)=>{let n=0;document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();if(r.width>1&&r.height>1)n+=(e.innerText||'').split(/\\s+/).filter(Boolean).length});return n}"
async def main():
    httpd, port = serveur(); stats = {'pressé': [], 'attentif': []}; erreurs = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for profil in ('pressé', 'attentif'):
            pg = await b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
            pg.on('pageerror', lambda e: erreurs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(1200)
            await pg.evaluate("""()=>{try{localStorage.setItem('wb-tuto','fini');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-direct','0')}catch(e){}R=graine(%d);S=nouvellePartie('Les Gourdins','humain');courant(S);choisirTitulaires(S.teams[0]);if(typeof sauver==='function')sauver();vue='vestiaire';sous.vestiaire='match';rendre()}""" % (11 if profil == 'pressé' else 12))
            for j in range(NJ):
                t = {'touchers': 0, 'mots_gazette': 0, 'pages': 0, 'mots_ecrans': 0, 'ecrans': 0}
                async def toucher(sel, attendre=250):
                    loc = pg.locator(sel).first
                    if not await loc.count(): return False
                    try: await loc.click(timeout=3000)
                    except Exception: return False
                    t['touchers'] += 1; await pg.wait_for_timeout(attendre); return True
                async def lire(zone='.vue'):
                    t['mots_ecrans'] += await pg.evaluate(MOTS, zone); t['ecrans'] += 1
                # rebondissement en attente : on le règle d'un toucher (lettre)
                for _ in range(3):
                    if await pg.locator('.lettre [data-act="evt"]').count(): await toucher('.lettre [data-act="evt"]')
                    elif await pg.locator('[data-act="suiteOk"]').count(): await toucher('[data-act="suiteOk"]')
                await toucher('nav [data-o="match"]'); await lire()
                if profil == 'attentif':
                    await toucher('[data-act="boite"]'); await lire('.courrier'); await toucher('[data-act="fermerCourrier"]')
                    await toucher('[data-act="etape"][data-v="plan"]'); await lire()
                    if j == 1: await pg.screenshot(path=os.path.join(SORTIE, 'attentif_plan.png'))
                    # un disque qui bat leur dernier plan, sinon Équilibré
                    if not await toucher('.dq.tv[data-act="disque"]'): await toucher('[data-act="disque"][data-v="equilibre"]')
                    await toucher('[data-act="slotActif"][data-v="envoi"]')
                    await toucher('[data-act="etape"][data-v="compo"]'); await lire()
                    await toucher('[data-act="etape"][data-v="ordres"]'); await lire()
                    await toucher('[data-act="etape"][data-v="cons"]'); await toucher('[data-act="consigne"][data-v="normal"]')
                    await toucher('nav [data-o="effectif"]'); await lire()
                    await toucher('.sous-eff [data-v="vestiaire:entr"]'); await lire()
                    await toucher('nav [data-o="ligue"]'); await lire()
                    await toucher('nav [data-o="match"]')
                else:
                    await toucher('[data-act="coach"]')
                    if await pg.locator('[data-act="oui"]').count(): await toucher('[data-act="oui"]')
                if j == 0: await pg.screenshot(path=os.path.join(SORTIE, profil + '_match_j1.png'))
                await toucher('[data-act="jouer"]', 600)
                # le direct : on passe au résultat
                for _ in range(40):
                    if await pg.locator('[data-act="passer"], [data-act="finDirect"], .direct [data-act]').count(): break
                    await pg.wait_for_timeout(150)
                await pg.evaluate("try{if(direct)finirDirect()}catch(e){}"); t['touchers'] += 1; await pg.wait_for_timeout(400)
                for _ in range(4):
                    if await pg.locator('[data-act="suiteOk"]').count(): await toucher('[data-act="suiteOk"]')
                    if await pg.locator('.lettre [data-act="evtPlusTard"]').count(): await toucher('.lettre [data-act="evtPlusTard"]')
                    if await pg.locator('[data-act="medOk"], .medaille [data-act]').count(): await toucher('.medaille [data-act]')
                if await pg.evaluate("vue") != 'gazette': await toucher('nav [data-o="gazette"]')
                n = await pg.evaluate("(()=>{try{return pagesGazette(S.gazettes[S.gazettes.length-1]).length}catch(e){return 1}})()")
                lues = n if profil == 'attentif' else 1
                for k in range(lues):
                    if k: await pg.evaluate("pageG=%d;rendre()" % k); t['touchers'] += 1; await pg.wait_for_timeout(200)
                    t['mots_gazette'] += await pg.evaluate(MOTS, '.gz-cadre'); t['pages'] += 1
                    if j == 2 and profil == 'attentif': await pg.screenshot(path=os.path.join(SORTIE, 'gazette_p%d.png' % (k + 1)))
                r = await pg.evaluate("({jour:S.jour,rang:rangDe(S,S.teams[0].id),pts:S.teams[0].pts,or:S.teams[0].or,res:(S.gazettes[S.gazettes.length-1]||{}).score||''})")
                t.update(r); stats[profil].append(t)
            await pg.screenshot(path=os.path.join(SORTIE, profil + '_fin.png')); await pg.close()
        await b.close()
    httpd.shutdown()
    def moy(L, k): return sum(x[k] for x in L) / len(L)
    out = []
    for pr, L in stats.items():
        tm = moy(L, 'mots_gazette') / 200 + moy(L, 'mots_ecrans') * .25 / 200 + moy(L, 'touchers') * 2 / 60
        out.append('%s : %d journées · %.0f touchers par journée · gazette %.0f mots (%.1f pages) · écrans %.0f mots (%.1f écrans) · temps estimé %.1f min/journée · fin : %de, %d pts, %d po'
                   % (pr, len(L), moy(L, 'touchers'), moy(L, 'mots_gazette'), moy(L, 'pages'), moy(L, 'mots_ecrans'), moy(L, 'ecrans'), tm, L[-1]['rang'], L[-1]['pts'], L[-1]['or']))
    out.append('Hypothèses du temps : gazette lue à 200 mots/min, un quart des mots des écrans réellement lus, 2 s par toucher.')
    out.append('Erreurs de page : %d %s' % (len(erreurs), erreurs[:3]))
    print('\n'.join(out)); open(os.path.join(SORTIE, 'mesure.txt'), 'w').write('\n'.join(out) + '\n' + json.dumps(stats, ensure_ascii=False) + '\n')
asyncio.run(main())
