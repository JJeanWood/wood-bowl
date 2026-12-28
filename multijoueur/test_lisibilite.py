# 28/12 (audit) : LISIBILITÉ. Sur les écrans courants, en 390 × 844 : aucun texte sous 12 px (13 px pour tout ce qui n'est pas une étiquette de deux mots),
# et une vraie zone de 44 px autour de chaque bouton (on touche à ± 20 px du centre : il doit répondre). python3 multijoueur/test_lisibilite.py [--detail]
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stab_commun as C
from playwright.async_api import async_playwright
DET = '--detail' in sys.argv
MES = r"""()=>{const ferme=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const d=x.parentElement;if(d&&d.tagName==='DETAILS'&&!d.open&&x.tagName!=='SUMMARY')return true}return false};
 const V=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2||ferme(e))return false;const c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.2};
 const fen=[...document.querySelectorAll('.voile,.alm-voile,.dir-plein')].filter(V).pop(),R=fen||document.body,P=[],T=[],D=[];const nom=e=>e.tagName.toLowerCase()+'.'+String(e.className&&e.className.baseVal===undefined?e.className:'').trim().replace(/\s+/g,'.')+' « '+(e.textContent||'').trim().slice(0,24)+' »';
 const w=document.createTreeWalker(R,4);let n;while(n=w.nextNode()){const t=n.data.trim(),p=n.parentElement;if(t.length<2||!p||!V(p)||p.closest('svg,option,.emo-libre'))continue;const f=parseFloat(getComputedStyle(p).fontSize);if(f<12||(f<13&&t.split(/\s+/).length>2))P.push(f+' '+nom(p));
   const q=getComputedStyle(p);if((q.overflowX==='hidden'||q.whiteSpace==='nowrap')&&p.scrollWidth>p.clientWidth+2&&p.clientWidth>0)D.push(nom(p))}
 [...R.querySelectorAll('button,a[href],[data-act],[data-l],select,input,summary,[role=button]')].filter(V).forEach(e=>{if(e.disabled||e.closest(".at-k,.gz-nav .pt"))return;let r=e.getBoundingClientRect();if(r.height>=43.5&&r.width>=43.5)return;e.scrollIntoView({block:'center',inline:'center'});r=e.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;
   const ok=(x,y)=>{if(x<1||y<1||x>innerWidth-2||y>innerHeight-2)return true;const h=document.elementFromPoint(x,y);return !!h&&(h===e||e.contains(h)||h.contains(e)&&h.closest('button,[data-act]')===h&&0)};
   if((r.height<43.5&&!(ok(cx,cy-20)&&ok(cx,cy+20)))||(r.width<43.5&&!(ok(cx-20,cy)&&ok(cx+20,cy))))T.push(Math.round(r.width)+'×'+Math.round(r.height)+' '+nom(e))});window.scrollTo(0,0);
 return{P:[...new Set(P)],T:[...new Set(T)],D:[...new Set(D)]}}"""
ECR = [('match', "vue='vestiaire';sous.vestiaire='match'"), ('plan', "vue='vestiaire';sous.vestiaire='match';mUI.etape='plan'"), ('réglages', "mUI.etape='ordres'"), ('avant le match', "mUI.etape=null;mUI.aff=true"), ('effectif', "mUI.aff=false;vue='vestiaire';sous.vestiaire='equipe'"), ('entraînement', "sous.vestiaire='entr'"), ('recruter', "vue='marche'"),
  ('gazette', "vue='gazette';numero=-1;pageG=0"), ('pourquoi', "pageG=1"), ('récit', "pageG=3"), ('classement', "vue='ligue';sous.ligue='classement'"), ('coupe', "sous.ligue='coupe'"), ('rivaux', "sous.ligue='adversaires'"), ('caisse', "vue='club';sous.club='caisse'"), ('encadrement', "sous.club='staff'"), ('club', "sous.club='club'"),
  ('courrier', "courrierVu=true"), ('fiche', "courrierVu=false;fiche=S.teams[0].joueurs[1].id"), ('fiche adverse', "fiche=S.teams[1].joueurs[1].id"), ('guide', "fiche=null;guide='regles'"), ('réglages appli', "guide=null;ecran='reglages'"), ('titre', "ecran='titre'")]
async def main():
    h, port = C.serveur(); tp = tt = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg, err = await C.ouvrir_page(b, port)
        await pg.evaluate("""()=>{R=graine(3);S=nouvellePartie('Les Costauds','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<6;i++){choisirTitulaires(S.teams[0]);jouerJournee(S);S.evt=null}partieId=nouvelId();sauver();ecran='jeu';try{nvxToutOuvrir()}catch(e){};S.deuils=[];medNouv.length=0;message=null;if(S.notions)Object.keys(NOTIONS).forEach(k=>S.notions[k]='vu')}""")
        for n, js in ECR:
            try: await pg.evaluate("()=>{" + js + ";message=null;medNouv.length=0;rendre()}")
            except Exception as e: print('?', n, str(e)[:120]); continue
            await pg.wait_for_timeout(350); m = await pg.evaluate(MES); tp += len(m['P']); tt += len(m['T'])
            print(('✓' if not m['P'] and not m['T'] else '✗'), n, ': petits textes', len(m['P']), '| petites cibles', len(m['T']), '| coupés', len(m['D']))
            if DET:
                for k in 'PTD':
                    for x in m[k][:12]: print('     ', k, x)
        await b.close()
    print('TOTAL : petits textes', tp, '| petites cibles', tt); sys.exit(1 if tp or tt else 0)
asyncio.run(main())
