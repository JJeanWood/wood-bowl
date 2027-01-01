# 01/01/2027 (Juju, capture) : effectif en « Notes détaillées » sur écran large (ordinateur, tablette) : rien ne se chevauche, et le logo de l'en-tête ne dépend d'aucun fichier. python3 multijoueur/test_notes_large.py [captures]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stab_commun import serveur, PREFS
from playwright.async_api import async_playwright
O = sys.argv[1] if len(sys.argv) > 1 else None
async def m():
    h, port = serveur(); ko = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w in (360, 390, 500, 520, 545, 600, 745, 1280):
            for det in ('tous', 'simple'):
                pg = await b.new_page(viewport={'width': w, 'height': 760})
                await pg.route('**/icones/**', lambda r: r.abort())
                await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(PREFS + ";localStorage.setItem('wb-chiffres','%s')" % det); await pg.wait_for_timeout(700)
                await pg.evaluate("()=>{document.documentElement.classList.add('theme-fer');R=graine(4);S=nouvellePartie('Les Guiboles','elfenoir');courant(S);delete S.intro;S.guide=null;S.decouverte=true;S.decAnn=1;jouerJournee(S);S.evt=null;S.vest=null;ecran='jeu';vue='vestiaire';sous.vestiaire='equipe';rendre()}")
                await pg.wait_for_timeout(400)
                r = await pg.evaluate("""()=>{let n=0,lignes=0;const q=[];document.querySelectorAll('.compo-liste .rj').forEach(l=>{const c=[...l.children].filter(e=>!e.classList.contains('rj-puces')).map(e=>{const g=document.createRange();g.selectNodeContents(e);const t=e.tagName==='BUTTON'&&/rj-(nom|img)/.test(e.className)?e.getBoundingClientRect():g.getBoundingClientRect();return t}).filter(x=>x.width>1);if(!l.classList.contains('rj-tete'))lignes++;
                  for(let i=1;i<c.length;i++)if(c[i].left<c[i-1].right-5&&!(l.classList.contains('rj-tete'))){n++;q.push(l.innerText.slice(0,40)+'|'+i)}const d=l.getBoundingClientRect();if(c.length&&c[c.length-1].right>d.right+1)n++;
                  const k=[...l.children].filter(e=>e.tagName==='BUTTON').pop(),i=l.querySelector('.rj-img');if(k&&i&&k.getBoundingClientRect().top>i.getBoundingClientRect().bottom)n++});
                  const g=document.querySelector('.logo-mini');return{n,q,lignes,und:/undefined/.test(document.body.innerText),logo:g.complete&&g.naturalWidth>0}}""")
                bon = r['n'] == 0 and not r['und'] and r['logo'] and r['lignes'] > 5; ko += not bon
                print('  ✓' if bon else '  ✗', w, det, r)
                if O: os.makedirs(O, exist_ok=True); await pg.screenshot(path='%s/%d_%s.png' % (O, w, det))
                await pg.close()
        await b.close()
    print('ÉCHEC' if ko else 'Tout est bon.'); sys.exit(1 if ko else 0)
asyncio.run(m())
