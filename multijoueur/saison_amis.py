"""30/12 (Juju : « vas-y pour la saison des faux amis ») : SIX FAUX AMIS jouent toute une saison de la vraie ligue, chacun sur SON écran
(six téléphones séparés : mémoire, horloge et écran propres), avec de vrais touchers et un serveur commun qui met du temps à répondre.
  python3 multijoueur/saison_amis.py <fichier de ligue.json> [graine] [journées max] [sortie]
Chaque ami, à chaque étape : lit sa gazette, achète, vend, mise, échange, compose, vise, règle le plan et l'entraînement, touche au hasard, valide.
Après chaque geste on compare CE QUE L'ÉCRAN DIT et CE QUE LE SERVEUR A. Le rapport : <sortie>/rapport.json (défauts groupés) + une capture par défaut."""
import asyncio, json, os, random, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stab_commun as C
from playwright.async_api import async_playwright
FICHIER = sys.argv[1]; GRAINE = int(sys.argv[2]) if len(sys.argv) > 2 else 1; MAXJ = int(sys.argv[3]) if len(sys.argv) > 3 else 99
SORTIE = sys.argv[4] if len(sys.argv) > 4 else '/tmp/saison_amis'; os.makedirs(SORTIE, exist_ok=True)
SINGE = int(os.environ.get('SINGE', '14'))      # touchers au hasard par ami et par étape
rnd = random.Random(GRAINE); DEFAUTS = {}; COMPTE = {}; T0 = time.time()
def compter(k, n=1): COMPTE[k] = COMPTE.get(k, 0) + n

HORLOGE = "(()=>{const D=Date,n0=D.now.bind(D);window.__off=0;class F extends D{constructor(...a){if(a.length)super(...a);else super(n0()+window.__off)}static now(){return n0()+window.__off}}window.Date=F})();"
CLIENT = """window.__uid=%s;window.__attente=%d;window.__API_LIGUE=new Proxy({},{has:()=>true,get:(t,k)=>['init','demande','ligues','charger','editions','envoyerOrdres','miser','retirer'].includes(k)?async(...a)=>{
   if(k==='init')return window.__uid;const d=30+Math.random()*window.__attente;await new Promise(r=>setTimeout(r,d/2));const x=JSON.parse(await window.__rpc(JSON.stringify([k,a.map(v=>v===undefined?null:v)])));await new Promise(r=>setTimeout(r,d/2));if(x.ko)throw new Error(x.ko);return x.r}:undefined});"""
PREFS = "localStorage.setItem('wb-direct','1');localStorage.setItem('woodbowl-tuto','vu');localStorage.setItem('wb-tuto','fini');localStorage.setItem('wb-install-vu','1');localStorage.setItem('wb-code-note','1');"
CHARGER = """async(txt)=>{const f=JSON.parse(txt),S=f.etat,B=__B;const r=await(window.__uid='u0',__API_LIGUE.demande({action:'creer',nom:f.nom,pseudo:'La Jambe',club:{nom:'x',couleur:'#c8402c',peuple:'orque'}}));const id=r.ligue,L=B.ligues.find(l=>l.id===id);
  window.__off=(S.srv.echeance||Date.now())-3*864e5-Date.now();window.__now=Date.now();B.clubs=B.clubs.filter(c=>c.ligue_id!==id);S.srv.valides=[];S.teams.forEach(T=>{if(T.gest)delete T.gest.valide});
  S.teams.filter(T=>T.humain).forEach((T,i)=>B.clubs.push({ligue_id:id,club_index:T.id,user_id:'u'+i,pseudo:T.pseudo||('Ami '+i),nom_club:T.nom,couleur:T.couleur,peuple:T.peuple||'humain',adjoint:false,dernier_passage:null}));
  L.commissaire='u0';L.createur='u0';L.nom=f.nom;L.reglages=S.reglages;B.etats[id]={etat:S,rev:1};await __Jeu.publier(__db,id,S);const g=await __API_LIGUE.demande({action:'reglages',ligue:id,reglages:{}});return{id,err:g&&g.erreur,off:window.__off,phase:S.phase}}"""
RPC = """async([uid,k,a])=>{try{window.__now=Date.now();const A=window.__API_LIGUE;let r;if(k==='demande'){r=await __Jeu.demande(__db,uid,JSON.parse(JSON.stringify(a[0])),window.__now)}else{if(k==='ligues'||k==='charger')a=k==='ligues'?[uid]:[a[0],uid];r=await A[k](...a)}return JSON.stringify({r:r===undefined?null:r})}catch(e){return JSON.stringify({ko:String(e&&e.stack||e)})}}"""
# la cohérence du serveur, après chaque étape et chaque ronde de gestes
SAIN = r"""(id)=>{const S=__B.etats[id].etat,E=[],vu={};S.teams.forEach(T=>{if(!Number.isFinite(T.or))E.push('caisse illisible chez '+T.nom);
   if(T.humain&&T.joueurs.filter(p=>!p.temp&&!p.pret&&!p.mercenaire).length>14)E.push('effectif de plus de 14 chez '+T.nom);
   T.joueurs.forEach(p=>{if(vu[p.id])E.push('joueur dans deux clubs : '+p.nom+' ('+vu[p.id]+' et '+T.nom+')');vu[p.id]=T.nom;['f','v','t','forme','age','sal'].forEach(k=>{if(!Number.isFinite(p[k]))E.push('note illisible '+k+' : '+p.nom)})})});
   (S.marche||[]).forEach(p=>{if(vu[p.id]&&!p.vendeur&&p.vendPar===undefined&&!p.enVente&&!p.vente)E.push('au marché ET sous contrat : '+p.nom+' ('+vu[p.id]+')')});
   S.teams.filter(T=>T.gest).forEach(T=>(T.gest.marcheP||[]).forEach(p=>{if(vu[p.id])E.push('offre privée ET sous contrat : '+p.nom)}));return E}"""
ETAT = "(id)=>{const S=__B.etats[id].etat,L=__B.ligues.find(l=>l.id===id);return{phase:S.phase,etape:S.srv.etape,saison:S.saison,jour:S.jour,v:S.srv.version,ech:S.srv.echeance,n:S.calendrier.length,enc:S.encheres&&S.encheres.tour,mises:S.encheres?__B.encheres.length:0,or:S.teams.map(T=>T.or),nb:S.teams.map(T=>T.joueurs.length)}}"

FILE = asyncio.Semaphore(int(os.environ.get('ENSEMBLE', '3')))
class Ami:
    def __init__(s, i, club, nom): s.i, s.uid, s.club, s.nom = i, 'u%d' % i, club, nom; s.pg = None; s.quand = ''; s.geste = ''; s.vus = set(); s.r = random.Random(GRAINE * 100 + i)
    async def defaut(s, quoi, detail=''):
        k = re.sub(r'\d+', '#', quoi); d = DEFAUTS.setdefault(k, {'n': 0, 'ex': []}); d['n'] += 1
        if len(d['ex']) < 4:
            f = 'd%03d_%d.png' % (list(DEFAUTS).index(k), len(d['ex']))
            try: await s.pg.screenshot(path=os.path.join(SORTIE, f))
            except Exception: f = None
            d['ex'].append({'qui': s.nom, 'quand': s.quand, 'geste': s.geste, 'detail': str(detail)[:700], 'img': f}); print('  ✗', s.quand, s.nom, '|', quoi, '|', str(detail)[:260], '| geste :', s.geste, flush=True)
    async def js(s, code, arg=None): return await s.pg.evaluate(code, arg)
    async def calme(s, ms=0):
        """attendre que l'appli ait fini de parler au serveur"""
        await s.pg.wait_for_timeout(120)
        try: await s.pg.wait_for_function("!(LG.occupe||LG.envoi||LG.enVol||(LG.file&&LG.file.length)||LG.enGeste)", timeout=8000)
        except Exception: await s.defaut('l\'appli attend encore le serveur après 8 s', await s.js("JSON.stringify([!!LG.occupe,!!LG.envoi,!!LG.enVol,LG.file&&LG.file.length])"))
        await s.pg.wait_for_timeout(120 + ms)
    async def fenetres(s, oui=True, n=6):
        """les fenêtres : on lit, on répond ; un message d'échec est noté"""
        T = []
        for _ in range(n):
            t = await s.js("()=>confirmation?['c',confirmation.titre+' | '+confirmation.texte]:message?['m',message.titre+' | '+message.texte]:deuil?['d',deuil.nom||'']:null")
            if not t:
                x = s.pg.locator('[data-l="accPasser"],[data-act="suiteOk"],[data-act="cerFin"],[data-act="cadeauFermer"]')
                if not await x.count(): break
                try: await s.tap(x.first)
                except Exception as e: await s.defaut('fenêtre d\'accueil ou de suite qui ne se ferme pas', str(e)[:300]); break
                await s.pg.wait_for_timeout(150); continue
            T.append(t[1])
            if t[0] == 'm' and re.search(r'oups|n.existe plus|plus disponible|ne répond pas|erreur|inconnu|introuvable|undefined|NaN|très sollicitée', t[1], re.I): await s.defaut('message d\'échec : ' + re.sub('<[^>]+>', '', t[1])[:110], t[1])
            sel = {'c': '[role=alertdialog] [data-act="%s"]' % ('oui' if oui else 'non'), 'm': '[role=alertdialog] [data-act="ok"]', 'd': '[data-act="deuil-ok"]'}[t[0]]
            try: await s.tap(s.pg.locator(sel).last)
            except Exception as e: await s.defaut('fenêtre qui ne se ferme pas', t[1] + ' ' + str(e)[:200]); await s.js("message=null;confirmation=null;deuil=null;rendre()")
            await s.calme()
        return T
    async def tap(s, loc):
        """un vrai toucher au milieu du bouton ; s'il est recouvert, on dit par quoi"""
        r = None
        for _ in range(6):
            r = await loc.evaluate("""e=>{if(e.disabled)return{g:1};e.scrollIntoView({block:'center',inline:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,q=document.elementFromPoint(x,y);if(!r.width)return{c:'invisible'};
              return q&&(q===e||e.contains(q)||q.contains(e)&&q.tagName==='BUTTON')?{x,y}:{c:q?q.outerHTML.slice(0,160):'hors de l\\'écran'}}""", timeout=4000)
            if 'x' in r: await s.pg.mouse.click(r['x'], r['y']); return True
            await s.pg.wait_for_timeout(150)
        raise RuntimeError('not enabled' if r.get('g') else 'intercepts pointer : ' + r['c'])
    async def toucher(s, sel, n=0, attendu=True, delai=2500):
        L = s.pg.locator(sel)
        if await L.count() <= n:
            if attendu: await s.defaut('bouton absent : ' + sel, await s.js("[vue,sous.vestiaire,sous.marche,LG.mercOng].join()"))
            return False
        try: await s.tap(L.nth(n)); return True
        except Exception as e:
            m = str(e); q = 'recouvert' if 'intercepts pointer' in m else 'grisé' if 'not enabled' in m else 'hors d\'atteinte'
            if attendu: await s.defaut('bouton %s : %s' % (q, sel), m[:300])
            return False
    async def texte(s, ou):
        """rien d'illisible, rien qui dépasse"""
        r = await s.js(r"()=>{const t=document.getElementById('app').innerText;const m=t.match(/.{0,50}(undefined|NaN|\[object|\bnull\b|&[a-z]+;|<\/?[a-z]+>|\{[a-zA-Z]{1,8}\}).{0,40}/);return[m&&m[0],document.documentElement.scrollWidth-innerWidth,t.trim().length]}")
        if r[0]: await s.defaut('texte cassé (%s)' % ou, r[0] + ' ' + await s.js("(()=>{const w=document.createTreeWalker(document.getElementById('app'),4);let n;while(n=w.nextNode())if(/NaN|undefined|\\[object/.test(n.data)){const e=n.parentElement;return(e.closest('.carte,.fiche,.panneau')||e).innerText.slice(0,300)+' ## '+e.parentElement.outerHTML.slice(0,350)}})()"))
        if r[1] > 1: await s.defaut('dépasse en largeur (%s)' % ou, r[1])
        if r[2] < 30: await s.defaut('écran vide (%s)' % ou)
    async def accord(s, ou):
        """l'écran = le serveur : caisse, effectif, offres, ventes ; après un rafraîchissement silencieux comme toutes les 20 s"""
        await s.calme(); await s.js("async()=>{LG.touche=0;await ligueRecharger(true)}"); await s.pg.wait_for_timeout(80)
        a = await s.js("()=>{if(!S||!S.enLigue)return null;const m=S.teams[0];return{or:m.or,J:m.joueurs.map(p=>p.id).sort((a,b)=>a-b),P:(((LG.vue||{}).club||{}).gest||{}).marcheP?LG.vue.club.gest.marcheP.map(p=>p.id):[],V:m.joueurs.filter(p=>p.enVente).map(p=>p.id).sort(),phase:S.phase,jour:S.jour,M:(LG.L.etat&&LG.L.etat.phase)||''}}")
        b = await SRV.evaluate("([id,c])=>{const S=__B.etats[id].etat,T=S.teams[c],g=T.gest||{};return{or:T.or,J:T.joueurs.map(p=>p.id).sort((a,b)=>a-b),P:(g.marcheP||[]).map(p=>p.id),V:T.joueurs.filter(p=>p.enVente).map(p=>p.id).sort(),phase:S.phase,jour:S.jour}}", [LID, s.club])
        if not a: return
        for k, q in (('or', 'la caisse'), ('J', 'l\'effectif'), ('P', 'les offres privées'), ('V', 'les ventes'), ('phase', 'la phase'), ('jour', 'la journée')):
            compter('comparaisons')
            if a[k] != b[k]: await s.defaut('écran ≠ serveur (%s) %s' % (q, ou), '%s / %s' % (a[k], b[k]))
    async def serveur(s, code): return await SRV.evaluate("([id,c])=>{const S=__B.etats[id].etat,T=S.teams[c],g=T.gest||{};return(%s)}" % code, [LID, s.club])
    async def va(s, v, sv=None):
        s.geste = 'aller à %s/%s' % (v, sv or '')
        await s.js("([v,sv])=>{if(window.__st)__st.toutFermer();try{almanachVu=null}catch(e){}try{almVu=null}catch(e){}fiche=null;mcSel=null;atSel=null;clubVu=null;courrierVu=false;prono=false;guide=false;stageVu=null;offre=null;tUI.mode=null;tUI.src=null;tUI.adv=null;mUI.etape=null;mUI.aff=false;vue=v;if(sv)sous[v]=sv;window.scrollTo(0,0);rendre()}", [v, sv]); await s.pg.wait_for_timeout(100)
        await s.texte('%s/%s' % (v, sv or ''))

    # ---- la connexion
    async def ouvrir(s, b, port, off):
        s.ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, locale='fr-FR', timezone_id='Europe/Paris'); s.pg = await s.ctx.new_page(); s.pg.set_default_timeout(6000)
        s.pg.on('pageerror', lambda e: asyncio.ensure_future(s.defaut('erreur de l\'appli : ' + str(e)[:140], (getattr(e, 'stack', '') or str(e))[:700])))
        async def rpc(q):
            k, a = json.loads(q); compter('demandes au serveur'); t = time.time(); r = await SRV.evaluate(RPC, [s.uid, k, a])
            if time.time() - t > 2.5: compter('demandes de plus de 2,5 s'); print('   lent', s.nom, k, (a[0] or {}).get('action') if a and isinstance(a[0], dict) else '', round(time.time() - t, 1), len(r or ''), flush=True)
            return r
        await s.pg.add_init_script("addEventListener('DOMContentLoaded',()=>{const c=document.createElement('style');c.textContent='*,*::before,*::after{animation:none!important;transition:none!important;box-shadow:none!important;backdrop-filter:none!important;text-shadow:none!important;filter:none!important}';document.head.append(c)})")  # 2 processeurs pour six téléphones : sans animations ni ombres, l'essai va cinq fois plus vite
        await s.pg.expose_function('__rpc', rpc); await s.pg.add_init_script(HORLOGE + 'window.__off=%d;' % off + CLIENT % (json.dumps(s.uid), int(os.environ.get('ATTENTE', '350'))) + 'try{' + PREFS + '}catch(e){}')
        await s.pg.goto('http://127.0.0.1:%d/index.html' % port); await s.pg.wait_for_function('window.WB_PRET'); await s.pg.wait_for_timeout(300)
        await s.entrer(); await s.pg.evaluate(C.OUTILS)
    async def entrer(s):
        s.geste = 'entrer dans la ligue'
        await s.js("()=>{ecran='multi';rendre()}"); await s.pg.wait_for_timeout(200); await s.tap(s.pg.locator('[data-l="ouvrir"]').first); await s.pg.wait_for_timeout(900); await s.texte('accueil de la ligue')
        for _ in range(4):
            if await s.pg.locator('[data-l="accPasser"]').count(): await s.tap(s.pg.locator('[data-l="accPasser"]').first); await s.pg.wait_for_timeout(200)
        await s.pg.wait_for_timeout(900); await s.fenetres(oui=False); await s.tap(s.pg.locator('[data-l="onglet"][data-v="club"]').first); await s.pg.wait_for_function('S&&S.enLigue', timeout=20000); await s.pg.wait_for_timeout(300)
        await s.spectacle(); await s.js("()=>{try{nvxToutOuvrir()}catch(e){}}"); await s.fenetres(oui=False)
    async def spectacle(s):
        """le match en images, son bilan, la gazette page par page"""
        s.geste = 'regarder le match'
        if await s.js("!!direct"):
            compter('matchs vus en images'); await s.pg.wait_for_timeout(500); await s.texte('match en images')
            for _ in range(4):
                if not await s.js("!!direct"): break
                await s.js("finirDirect()"); await s.pg.wait_for_timeout(250)
        for _ in range(8):
            if not await s.js("!!(ceremonie||(suite&&suite.length))"): break
            x = s.pg.locator('[data-act="cerFin"],[data-act="suiteOk"]')
            if not await x.count(): break
            await s.tap(x.first); await s.pg.wait_for_timeout(150)
        await s.fenetres(oui=False)
    async def gazette(s):
        s.geste = 'lire la gazette'; await s.va('gazette'); n = await s.js("(()=>{try{return document.querySelectorAll('[data-act=pageG]').length}catch(e){return 0}})()")
        for k in range(min(n, 14)):
            try: await s.js("(k)=>{pageG=k;rendre()}", k)
            except Exception: break
            await s.pg.wait_for_timeout(60); await s.texte('gazette'); compter('pages de gazette lues')

    # ---- les gestes
    async def acheter(s):
        g = s.r; await s.va('marche'); await s.toucher('[data-l="mercOng"][data-v="prive"]'); await s.pg.wait_for_timeout(200); await s.texte('offres du chineur')
        B = s.pg.locator('[data-l="prive"]:not(:disabled)'); n = await B.count()
        if not n: return
        k = g.randrange(n); pid = int(await B.nth(k).get_attribute('data-id')); av = await s.serveur("{or:T.or,P:g.marcheP.map(p=>p.id),px:(g.marcheP.find(p=>p.id===%d)||{}).prixP,n:T.joueurs.length}" % pid); s.geste = 'acheter une offre du chineur (%s po, caisse %s)' % (av['px'], av['or'])
        if not await s.toucher('[data-l="prive"][data-id="%d"]' % pid): return
        await s.calme(); m = await s.fenetres(); await s.calme(); await s.fenetres()
        ap = await s.serveur("{or:T.or,P:(g.marcheP||[]).map(p=>p.id),la:T.joueurs.some(p=>p.id===%d)||!!(g.attente&&g.attente.id===%d)}" % (pid, pid)); compter('achats au chineur')
        if not ap['la']: await s.defaut('achat au chineur sans effet', m)
        else:
            if av['or'] - ap['or'] != av['px']: await s.defaut('achat : le prix payé n\'est pas le prix affiché', [av, ap])
            if sorted(set(av['P']) - {pid}) != sorted(ap['P']): await s.defaut('achat : les autres offres ont changé', [av['P'], ap['P']])
        await s.accord('après un achat')
    async def vendre(s):
        await s.va('marche'); await s.toucher('[data-l="mercOng"][data-v="ench"]', attendu=False); await s.pg.wait_for_timeout(150)
        if not await s.toucher('[data-act="venteListe"]'): return
        L = s.pg.locator('.vendre-l:not(.non)'); n = await L.count()
        if not n: return
        s.geste = 'mettre en vente'; await s.tap(L.nth(s.r.randrange(n))); await s.pg.wait_for_timeout(300); pid = await s.js("fiche")
        if not await s.pg.locator('[data-act="venteGo"]').count(): await s.js("fiche=null;rendre()"); return
        if await s.pg.locator('[data-act="venteGo"]').is_disabled(): return
        await s.toucher('[data-act="venteGo"]'); await s.pg.wait_for_timeout(200); m = await s.fenetres(); await s.calme(); m += await s.fenetres(); compter('mises en vente')
        if not await s.serveur("T.joueurs.some(p=>p.id===%s&&p.enVente)" % json.dumps(pid)): await s.defaut('mise en vente sans effet', m)
        await s.accord('après une mise en vente')
        if s.r.random() < .3:
            s.geste = 'retirer une vente'; await s.js("(id)=>{fiche=id;rendre()}", pid); await s.pg.wait_for_timeout(200)
            if await s.toucher('[data-act="venteRetirer"]', attendu=False):
                await s.calme(); await s.fenetres(); compter('ventes retirées')
                if await s.serveur("T.joueurs.some(p=>p.id===%s&&p.enVente)" % json.dumps(pid)): await s.defaut('retrait de vente sans effet')
    async def miser(s):
        await s.va('marche'); await s.toucher('[data-l="mercOng"][data-v="ench"]', attendu=False); await s.pg.wait_for_timeout(200); await s.texte('mercato')
        J = await s.js("()=>{const M=(LG.vue&&LG.vue.marche)||[],E=LG.L.etat;return E.encheres&&E.encheres.tour?M.filter(p=>!S.teams[0].joueurs.some(q=>q.id===p.id)).map(p=>[p.id,p.plancher||p.prix||1]):[]}")
        J = [x for x in J if x[1] <= await s.js("S.teams[0].or")]
        for pid, px in s.r.sample(J, min(2, len(J))):
            s.geste = 'miser'; await s.js("(id)=>{const b=document.querySelector('[data-l=lgOuvrir][data-id=\"'+id+'\"]');for(let d=b&&b.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))if(!d.open)d.querySelector('summary').click()}", pid); await s.pg.wait_for_timeout(120); L_ = s.pg.locator('[data-l="lgOuvrir"][data-id="%d"]' % pid)
            if not await L_.count(): compter('lignes du mercato non trouvées'); continue
            await s.tap(L_.first); await s.pg.wait_for_timeout(250); await s.texte('fiche du mercato')
            I = s.pg.locator('[data-mise="%d"]' % pid)
            if not await I.count(): await s.defaut('mercato ouvert, mais pas de case pour miser', pid); continue
            mn = int(await I.last.get_attribute('min') or 1); mx = int(await I.last.get_attribute('max') or 0); v = min(mx, mn + s.r.randrange(0, 25))
            if v < mn: continue
            await I.last.fill(str(v)); await s.toucher('[data-l="miser"][data-id="%d"]' % pid, await s.pg.locator('[data-l="miser"][data-id="%d"]' % pid).count() - 1); await s.calme(); m = await s.fenetres(); compter('mises')
            x = await SRV.evaluate("([c,p])=>(__B.encheres.find(e=>e.club_index===c&&e.joueur_id===p)||{}).montant", [s.club, pid])
            if x != v: await s.defaut('mise non enregistrée', [v, x, m])
        await s.js("fiche=null;rendre()")
    async def echanger(s):
        await s.va('marche'); await s.toucher('[data-l="mercOng"][data-v="ench"]', attendu=False); await s.pg.wait_for_timeout(100)
        if not await s.toucher('[data-l="mercOng"][data-v="ech"]'): return
        await s.pg.wait_for_timeout(250); await s.texte('échanges')
        # répondre d'abord
        R = s.pg.locator('[data-l="echRep"]')
        if await R.count():
            v = 'oui' if s.r.random() < .6 else 'non'; s.geste = 'répondre %s à un échange' % v
            e = await s.serveur("(S.propEch||[]).filter(e=>e.vers===T.id&&e.etat==='propose').map(e=>JSON.parse(JSON.stringify(e)))")
            if await s.pg.locator('[data-l="echRep"][data-v="%s"]' % v).count() and await s.toucher('[data-l="echRep"][data-v="%s"]' % v):
                await s.calme(); m = await s.fenetres(); await s.calme(); m += await s.fenetres(); compter('réponses à un échange')
                if v == 'oui' and any('conclu' in x.lower() for x in m) and e:
                    if not await s.serveur("%s.some(e=>(e.donne||[]).every(i=>T.joueurs.some(p=>p.id===i)||(g.attente&&g.attente.id===i)))" % json.dumps(e)): await s.defaut('échange conclu, mais le joueur n\'est pas arrivé', m)
                    compter('échanges conclus')
                await s.accord('après un échange')
            return
        A = s.pg.locator('[data-l="echDonne"]'); 
        if not await A.count(): return
        s.geste = 'proposer un échange'; await s.tap(A.nth(s.r.randrange(await A.count()))); await s.pg.wait_for_timeout(150); B = s.pg.locator('[data-l="echRecoit"]'); nb = await B.count()
        if nb: await s.tap(B.nth(s.r.randrange(nb))); await s.pg.wait_for_timeout(150)
        if await s.pg.locator('[data-l="echEnvoyer"]').count() and not await s.pg.locator('[data-l="echEnvoyer"]').is_disabled():
            await s.toucher('[data-l="echEnvoyer"]'); await s.calme(); m = await s.fenetres(); compter('échanges proposés')
            if any('envoyée' in x for x in m) and not await s.serveur("(S.propEch||[]).some(e=>e.de===T.id&&e.etat==='propose')"): await s.defaut('proposition « envoyée » mais absente du serveur', m)
    ORD = "([c,l])=>{const o=__B.ordres.filter(x=>x.ligue_id===l&&x.club_index===c&&x.journee===__B.etats[l].etat.srv.version+1).pop();return o?o.contenu:null}"
    async def ordres(s): await s.pg.wait_for_timeout(420); await s.calme(); return await SRV.evaluate(s.ORD, [s.club, LID]) or {}
    async def composer(s):
        await s.va('vestiaire', 'match')
        if not await s.pg.locator('.tr-terrain').count(): return
        await s.pret()
        b = await s.pg.locator('.tr-banc .tr-b.tr-g').count(); m = await s.pg.locator('.tr-moi').count()
        for _ in range(s.r.randrange(1, 3)):
            if not b or not m: break
            s.geste = 'échanger un titulaire et un remplaçant sur le terrain'; i, j = s.r.randrange(b), s.r.randrange(m)
            av = await s.js("([i,j])=>[+document.querySelectorAll('.tr-banc .tr-b.tr-g')[i].dataset.id,+document.querySelectorAll('.tr-moi')[j].dataset.id]", [i, j])
            await s.toucher('.tr-banc .tr-b.tr-g', i); await s.pg.wait_for_timeout(60); await s.toucher('.tr-moi', j); await s.pg.wait_for_timeout(200); compter('changements de composition')
            ap = await s.js("[...document.querySelectorAll('.tr-moi')].map(e=>+e.dataset.id)")
            auto = await s.js("(i)=>!!document.querySelector('.tr-moi.auto[data-id=\"'+i+'\"]')", av[1])
            if av[0] not in ap or (av[1] in ap and not auto): await s.defaut('le changement ne se voit pas sur le terrain', [av, ap, await s.fenetres()]); 
            b = await s.pg.locator('.tr-banc .tr-b.tr-g').count(); m = await s.pg.locator('.tr-moi').count()
    async def pret(s):
        """prêt d'urgence : la proposition ne doit pas changer toute seule, et le joueur choisi doit arriver"""
        lire = "()=>[...document.querySelectorAll('[data-act=emprunter]')].map(e=>+e.dataset.id)"; a = await s.js(lire); 
        if not a: return
        compter('prêts d\'urgence proposés'); s.geste = 'prêt d\'urgence'; await s.accord('avant un prêt'); L = [a]
        for _ in range(3): await s.js("async()=>{LG.touche=0;LG.signature='';await ligueRecharger(false)}"); await s.pg.wait_for_timeout(150); L.append(await s.js(lire))
        if any(x != a for x in L): await s.defaut('prêt d\'urgence : la proposition change à chaque rafraîchissement', L)
        srv = await s.serveur("((g.prets||{}).liste||[]).map(p=>p.id)")
        if L[-1] and L[-1][0] not in srv: await s.defaut('prêt d\'urgence : le joueur proposé n\'existe pas au serveur', [L[-1], srv])
        if await s.toucher('[data-act="emprunter"]'):
            await s.calme(); m = await s.fenetres()
            if L[-1] and not await s.serveur("T.joueurs.some(p=>p.id===%d)" % L[-1][0]): await s.defaut('prêt d\'urgence sans effet', m)
            else: compter('prêts conclus')
            await s.accord('après un prêt')
    async def viser(s):
        await s.va('vestiaire', 'match'); M = s.pg.locator('.fl-m:not(:disabled)'); n = await M.count()
        if not n: return
        k = s.r.randrange(n); mode = await M.nth(k).get_attribute('data-v'); s.geste = 'flèche ' + str(mode)
        await s.tap(M.nth(k)); await s.pg.wait_for_timeout(120)
        if s.r.random() < .35 and mode != 'garde' and await s.pg.locator('.tr-rbn').count(): await s.toucher('.tr-rbn'); await s.pg.wait_for_timeout(120)
        src = None
        for j in s.r.sample(range(await s.pg.locator('.tr-moi').count()), await s.pg.locator('.tr-moi').count()):
            await s.toucher('.tr-moi', j); await s.pg.wait_for_timeout(60); src = await s.js("tUI.src")
            if src: break
        if not src: await s.js("tUI.mode=null;tUI.src=null;rendre()"); return
        C_ = '.tr-moi' if mode == 'garde' else '.tr-adv,.tr-rb'; I = [int(x) for x in await s.js("(q)=>[...document.querySelectorAll(q)].map(e=>e.dataset.id)", C_) if int(x) != src]
        if not I: return
        c = s.r.choice(I); await s.toucher('%s' % ','.join(q + '[data-id="%d"]' % c for q in C_.split(','))); o = await s.ordres(); compter('flèches tracées')
        vrai = await s.js("([m,a,b])=>{const c=S.choix;return m==='marque'?c.marque===b:!!(c.ordres&&c.ordres[a]&&c.ordres[a].id===b)}", [mode, src, c])
        dit = await s.js("(document.querySelector('.fl-dit')||{}).innerText||''")
        if not vrai: 
            if not re.search('ne |déjà|pas', dit): await s.defaut('flèche tracée sans effet (%s)' % mode, [src, c, dit])
        else:
            R = await s.js("([a,b])=>[LigueSolo.reelJoueur?LigueSolo.reelJoueur(a):a,LigueSolo.reelJoueur?LigueSolo.reelJoueur(b):b]", [src, c])
            if mode == 'marque' and o.get('marque') != R[1] or mode != 'marque' and ((o.get('ordres') or {}).get(str(R[0])) or {}).get('id') != R[1]: await s.defaut('flèche à l\'écran, absente du serveur (%s)' % mode, [R, o.get('ordres'), o.get('marque')])
        await s.js("tUI.mode=null;tUI.src=null;rendre()")
    async def plan(s):
        await s.va('vestiaire', 'match'); s.geste = 'changer le plan'
        if not await s.toucher('.tr-plan', attendu=False): return
        await s.pg.wait_for_timeout(350); await s.texte('fenêtre du plan'); N = s.pg.locator('.orbites [data-act="orbite"]:not(:disabled)'); n = await N.count()
        if n > 1:
            await s.tap(N.nth(s.r.randrange(n))); await s.pg.wait_for_timeout(500); await s.fenetres(); t = await s.js("S.choix.tactique"); o = await s.ordres(); compter('plans choisis')
            if o and o.get('tactique') != t: await s.defaut('plan à l\'écran ≠ serveur', [t, o.get('tactique')])
        await s.va('vestiaire', 'match'); C_ = s.pg.locator('[data-act="consigne"]')
        if await C_.count():
            s.geste = 'changer la consigne'; await s.tap(C_.nth(s.r.randrange(await C_.count()))); t = await s.js("S.choix.consigne"); o = await s.ordres()
            if o and o.get('consigne') != t: await s.defaut('consigne à l\'écran ≠ serveur', [t, o.get('consigne')])
        L = s.pg.locator('[data-act="trLev"]:not(:disabled)')
        if await L.count(): s.geste = 'arbitre ou prime'; await s.tap(L.nth(s.r.randrange(await L.count()))); await s.pg.wait_for_timeout(150); await s.fenetres()
    async def entrainer(s):
        await s.va('vestiaire', 'entr'); 
        P = s.pg.locator('.el-p'); n = await P.count()
        if not n: await s.defaut('entraînement : personne à l\'écran', await s.js("sous.vestiaire")); return
        for _ in range(3):
            i = s.r.randrange(n); s.geste = 'changer un entraînement'; pid = int(await P.nth(i).get_attribute('data-id')); await s.toucher('.el-p[data-id="%d"]' % pid); await s.pg.wait_for_timeout(150)
            B = s.pg.locator('.el-b [data-act="atDepot"]:not([disabled])')
            if not await B.count(): await s.fenetres(); continue
            await s.tap(B.nth(s.r.randrange(await B.count()))); await s.pg.wait_for_timeout(120); await s.fenetres(); compter('entraînements réglés')
            e = await s.js("(id)=>{const p=S.teams[0].joueurs.find(p=>p.id===id);return p&&p.entr}", pid); o = await s.ordres()
            v = (o.get('entr') or {}).get(str(pid))
            if o and v is not None and v != e: await s.defaut('entraînement à l\'écran ≠ serveur', [pid, e, v])
    async def reserve(s):
        await s.va('vestiaire', 'equipe'); Z = [z for z in ('banc', 'reserve') if await s.pg.locator('.zone-%s .rj[data-id]:not(.out) .rj-b' % z).count()]
        if not Z: return
        s.geste = 'monter ou descendre dans Effectif'; z = s.r.choice(Z); B = s.pg.locator('.zone-%s .rj[data-id]:not(.out) .rj-b' % z); await s.tap(B.nth(s.r.randrange(await B.count()))); await s.pg.wait_for_timeout(200)
        if await s.pg.locator('.compo-pris').count() and await s.pg.locator('.zone-jeu .rj[data-id] .rj-nom').count(): await s.tap(s.pg.locator('.zone-jeu .rj[data-id] .rj-nom').nth(s.r.randrange(await s.pg.locator('.zone-jeu .rj[data-id] .rj-nom').count()))); await s.pg.wait_for_timeout(200)
        await s.fenetres(); compter('réserve et banc')
    async def courrier(s):
        await s.va('vestiaire', 'match'); s.geste = 'courrier'; 
        if not await s.toucher('[data-act="boite"]', attendu=False): return
        await s.pg.wait_for_timeout(250); await s.texte('courrier')
        for sel in ('evt', 'vest', 'defiSaison', 'cadeauVoir', 'cadeauOuvrir', 'arrivee', 'bonus', 'sponsor'):
            B = s.pg.locator('[data-act="%s"]:not(:disabled)' % sel); n = await B.count()
            if n:
                s.geste = 'courrier : ' + sel; await s.toucher('[data-act="%s"]:not(:disabled)' % sel, s.r.randrange(n), attendu=False); await s.calme(); await s.fenetres(); compter('réponses au courrier')
        await s.accord('après le courrier')
    async def mon_club(s):
        await s.va('club'); G = {'embaucher': .5, 'stade': .5, 'sponsor': 1, 'prestige': .3}
        for t in await s.js("[...document.querySelectorAll('[data-act=sous][data-v]')].map(e=>e.dataset.v)"):
            await s.toucher('[data-act="sous"][data-v="%s"]' % t, attendu=False); await s.pg.wait_for_timeout(120); await s.texte('club/' + t)
            for a, p in G.items():
                B = s.pg.locator('[data-act="%s"]:not(:disabled)' % a); n = await B.count()
                if n and s.r.random() < p * .4: s.geste = 'club : ' + a; await s.tap(B.nth(s.r.randrange(n))); await s.calme(); await s.fenetres(); compter('gestes du club')
        await s.accord('après les gestes du club')
    async def fiche(s):
        i = await s.js("(k)=>{const J=S.teams[0].joueurs.filter(p=>!p.pret);return J.length?J[Math.floor(k*J.length)].id:null}", s.r.random())
        if i is None: return
        await s.va('vestiaire', 'equipe'); await s.js("(i)=>{fiche=i;rendre()}", i); await s.pg.wait_for_timeout(120); await s.texte('fiche')
        for a in ('soigner', 'stage-go'):
            if await s.pg.locator('[data-act="%s"]:not(:disabled)' % a).count() and s.r.random() < .3: s.geste = a; await s.toucher('[data-act="%s"]:not(:disabled)' % a, attendu=False); await s.calme(); await s.fenetres(); compter('soins et stages')
        await s.js("fiche=null;stageVu=null;rendre()")
    async def inter(s):
        """l'intersaison : toutes les étapes, vœux, arrivées, contrats, philosophie"""
        await s.va('vestiaire', 'inter'); await s.texte('intersaison'); s.geste = 'intersaison'
        for a in ('arrivee', 'loi', 'philo', 'sponsor', 'espVoeu', 'interPas'):
            for _ in range(6 if a == 'interPas' else 3):
                B = s.pg.locator('[data-act="%s"]:not(:disabled)' % a); n = await B.count()
                if not n: break
                s.geste = 'intersaison : ' + a; await s.toucher('[data-act="%s"]:not(:disabled)' % a, s.r.randrange(n), attendu=False); await s.pg.wait_for_timeout(120); await s.calme(); await s.fenetres(); await s.texte('intersaison'); compter('gestes d\'intersaison')
        await s.pg.wait_for_timeout(600); await s.calme()
        a, b = await s.js("(typeof mesVoeux==='function'?mesVoeux():null)||((LG.vue||{}).club||{}).voeuE||null"), await s.serveur("(S.draftE&&S.draftE.voeux&&S.draftE.voeux[T.id])||null")
        if a and isinstance(a, list) and b != a: await s.defaut('vœux des espoirs : écran ≠ serveur', [a, b])
        await s.accord('à l\'intersaison')
    INTERDIT = 'titre|exporter|importer|suppr|raz|sortirClub|quitter|supprimer|lancer|pause|reprendre|exclure|confier|restaurer|happening|caisse|fixerEch|repousser|renvoyer|theme|logo|creer|effacer|telecharger|voirSauv|deconnexion|retrouver|ranger|adjoint|loi|copier|inviter|enregistrerFichier|tuto|intro|reglages|ecran|jour|demarrer|modeJeu|pushOn|pushEssai|valider|preset|guide|partageUne|defi-partager|defi-copier|choisirVest|accSuiv'
    async def singe(s, n):
        """des touchers au hasard, comme quelqu'un qui explore"""
        await s.va(s.r.choice(['vestiaire', 'marche', 'club', 'ligue', 'gazette']))
        for _ in range(n):
            L = await s.js("(x)=>{const R=new RegExp('^('+x+')$'),D=document.querySelector('[role=alertdialog]')||null;const F=[...document.querySelectorAll('#app *')].filter(e=>{const c=getComputedStyle(e);if(c.position!=='fixed')return false;const r=e.getBoundingClientRect();return r.height>innerHeight*.6&&r.width>innerWidth*.6&&c.pointerEvents!=='none'}).pop()||document.getElementById('app');return[...F.querySelectorAll('[data-act],[data-l]')].map((e,i)=>[e,e.dataset.act||e.dataset.l]).filter(([e,a])=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&!e.disabled&&!R.test(a)&&!/^(INPUT|SELECT)$/.test(e.tagName)}).map(([e,a])=>{e.dataset.singe=e.dataset.singe||Math.random().toString(36).slice(2,9);return[e.dataset.singe,a,e.dataset.v||'',e.dataset.id||'',(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,' ').slice(0,30)]})}", s.INTERDIT)
            if not L: await s.va('vestiaire', 'match'); continue
            # on préfère ce qui n'a pas encore été touché
            neuf = [x for x in L if (x[1], x[2]) not in s.vus] or L; x = s.r.choice(neuf); s.vus.add((x[1], x[2])); s.geste = 'au hasard : %s %s %s « %s »' % tuple(x[1:]); compter('touchers au hasard')
            try: await s.tap(s.pg.locator('[data-singe="%s"]' % x[0]).first)
            except Exception as e:
                if 'intercepts pointer' in str(e) and 'invisible' not in str(e) and not await s.js("!!document.querySelector('.bulle,.toast-med')"): await s.defaut('au hasard, bouton recouvert : ' + x[1], str(e)[:300])
                continue
            await s.pg.wait_for_timeout(90); await s.fenetres(oui=s.r.random() < .5); await s.texte('au hasard')
            if not await s.js("!!(S&&S.enLigue)"): await s.defaut('au hasard : sorti du club', x); await s.entrer()
            if await s.js("!!direct"): await s.spectacle()
        await s.calme(); await s.accord('après des touchers au hasard')
    async def valider(s):
        try: await s.valider_()
        except Exception as x: await s.defaut('le robot a calé : valider', repr(x)[:500])
    async def valider_(s):
        s.geste = 'valider'; et = await s.js("(typeof cleEtape==='function')?null:null")
        await s.va('vestiaire', 'inter' if await s.js("S.phase") == 'inter' else 'match'); await s.calme()
        s.compo = await s.js("()=>{try{const Z=zonesMini(moiT());return{jeu:Z.jeu.map(p=>p.id),tac:S.choix.tactique,cons:S.choix.consigne}}catch(e){return null}}")
        await s.fenetres(oui=False); B = s.pg.locator('[data-l="valider"]:not(:disabled)')
        for _ in range(8):
            if await B.count() or not await s.pg.locator('[data-act="interPas"]:not(:disabled)').count(): break
            await s.tap(s.pg.locator('[data-act="interPas"]:not(:disabled)').last); await s.pg.wait_for_timeout(150)
        if await B.count():
            try: await s.tap(B.last)
            except Exception as x: await s.defaut('bouton « prêt » hors d\'atteinte', repr(x)[-500:]); return
            await s.calme(); await s.fenetres(); compter('validations')
        elif not await s.js("document.body.innerText.includes('Validé')"): await s.defaut('pas de bouton pour valider', await s.js("[S.phase,LG.L.etape,LG.L.phase].join()"))
    async def calmement(s, f):
        try: await f()
        except Exception as x: await s.defaut('le robot a calé : %s' % f.__name__, repr(x)[:500])
    async def ronde(s, e):
        s.quand = 'S%s J%s %s' % (e['saison'], e['jour'], e['etape'] or e['phase'])
        async with FILE: await s.ronde_(e)
    async def ronde_(s, e):
        try:
            await s.accord('en arrivant'); await s.fenetres(oui=False); await s.spectacle()
            if e['phase'] == 'inter': G = [s.inter, s.acheter, s.vendre, s.miser, s.echanger, s.mon_club, s.fiche, s.courrier]
            else: G = [s.composer, s.viser, s.viser, s.plan, s.entrainer, s.reserve, s.courrier, s.mon_club, s.fiche, s.acheter, s.echanger, s.vendre] + ([s.miser] if e['enc'] else [])
            s.r.shuffle(G)
            if os.environ.get('GESTES'): G = G[:int(os.environ['GESTES'])]  # essai rapide : quelques gestes tirés au sort par visite
            elif s.r.random() < .5: G = G[:max(5, len(G) - 3)]
            for g in G:
                try: await g()
                except Exception as x: await s.defaut('le robot a calé : %s' % g.__name__, repr(x)[:600]); await s.js("()=>{try{message=null;confirmation=null;fiche=null}catch(e){}rendre()}")
            await s.singe(SINGE)
            # toujours finir par la composition : c'est elle qu'on compare à l'équipe alignée
            if e['phase'] == 'saison': await s.composer()
        except Exception as x: await s.defaut('ronde interrompue', repr(x)[:600])

async def main():
    global SRV, LID
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(); SRV = await b.new_page(); fautes = []; SRV.on('pageerror', lambda e: fautes.append(str(e)[:400])); await SRV.add_init_script(HORLOGE + C.init_ligue()); await SRV.goto('http://127.0.0.1:%d/index.html' % port)
        i = await SRV.evaluate(CHARGER, open(FICHIER, encoding='utf-8').read()); LID = i['id']; print('ligue chargée', i, flush=True); off = i['off']
        H = await SRV.evaluate("(id)=>__B.etats[id].etat.teams.filter(T=>T.humain).map(T=>[T.id,T.nom])", LID); A = [Ami(k, c, n) for k, (c, n) in enumerate(H)]
        for _ in range(int(os.environ.get('SAUT', '0'))):  # avancer d'abord sans les amis (pilote automatique), pour aller droit à la fin de la saison
            off = (await SRV.evaluate("async(id)=>{const ec=__B.etats[id].etat.srv.echeance;window.__off+=ec-Date.now()+1000;window.__now=Date.now();const r=await __Jeu.tick(__db,window.__now);return[window.__off]}", LID))[0]
        for a in A: a.quand = 'ouverture'; await a.ouvrir(b, port, off)
        await A[0].pg.screenshot(path=os.path.join(SORTIE, 'ouverture.png'))
        sain = lambda: SRV.evaluate(SAIN, LID); tours = 0; joues = 0; fin = 0
        while joues < MAXJ:
            e = await SRV.evaluate(ETAT, LID); print('— %4d s | S%s J%s/%s %s %s | caisses %s | effectifs %s | défauts %d' % (time.time() - T0, e['saison'], e['jour'], e['n'], e['phase'], e['etape'], e['or'], e['nb'], len(DEFAUTS)), flush=True)
            await asyncio.gather(*[a.ronde(e) for a in A])
            for x in await sain(): await A[0].defaut('serveur : ' + re.sub(r' : .*', '', x), x)
            for f in fautes: await A[0].defaut('erreur du serveur', f)
            fautes.clear()
            for a in A: a.quand = 'S%s J%s %s' % (e['saison'], e['jour'], e['etape'] or e['phase'])
            # cinq valident, un oublie parfois : alors l'heure passe
            oubli = rnd.random() < .3 and rnd.choice(A) or None
            await asyncio.gather(*[a.valider() for a in A if a is not oubli])
            e2 = await SRV.evaluate(ETAT, LID)
            if (e2['v'], e2['etape'], e2['phase']) == (e['v'], e['etape'], e['phase']):
                if not oubli: compter('étapes que tout le monde a validées sans départ')
                r = await SRV.evaluate("async(id)=>{const ec=__B.etats[id].etat.srv.echeance;if(ec&&ec>Date.now())window.__off+=ec-Date.now()+1000;window.__now=Date.now();const r=await __Jeu.tick(__db,window.__now);return[window.__off,JSON.stringify(r).slice(0,300)]}", LID); off = r[0]
                if 'erreur' in r[1]: await A[0].defaut('le serveur n\'a pas pu avancer', r[1])
                for a in A: await a.js("(o)=>{window.__off=o}", off)
            e2 = await SRV.evaluate(ETAT, LID)
            if (e2['v'], e2['etape'], e2['phase']) == (e['v'], e['etape'], e['phase']): fin += 1; await A[0].defaut('la ligue n\'avance pas', [e, e2]); 
            else: fin = 0
            if fin > 3: break
            for x in await sain(): await A[0].defaut('serveur après l\'étape : ' + re.sub(r' : .*', '', x), x)
            if e2['v'] != e['v']:
                joues += 1
                # l'équipe alignée = celle de l'écran au moment de valider
                for a in A:
                    D = await SRV.evaluate("([id,c])=>{const T=__B.etats[id].etat.teams[c],G=__B.gazettes.filter(g=>g.ligue_id===id&&g.club_index===c).pop();const J=T.joueurs;return{dep:T.dernier&&T.dernier.map?T.dernier.map(p=>p&&p.id||p):null,hist:T.histT||null}}", [LID, a.club]); a.dep = D
            for a in A: a.geste = 'revenir après l\'étape'; await a.js("async()=>{LG.touche=0;LG.signature='';await ligueRecharger(false)}"); await a.pg.wait_for_timeout(200); await a.calmement(a.spectacle)
            if e2['v'] != e['v']: await asyncio.gather(*[a.calmement(a.gazette) for a in A])
            # de temps en temps on ferme l'appli et on la rouvre
            if tours % 4 == 3:
                a = rnd.choice(A); await a.ctx.close(); a.geste = 'fermer et rouvrir l\'appli'; await a.ouvrir(b, port, off); compter('appli fermée puis rouverte')
            tours += 1
            json.dump({'defauts': DEFAUTS, 'compte': COMPTE, 'etat': e2}, open(os.path.join(SORTIE, 'rapport.json'), 'w'), ensure_ascii=False, indent=1)
            if e2['saison'] > i.get('s0', 1) + 1 or (e2['phase'] == 'inter' and e['phase'] == 'saison'): 
                if os.environ.get('SUITE') != '1': 
                    await asyncio.gather(*[a.ronde(e2) for a in A]); break
        json.dump({'defauts': DEFAUTS, 'compte': COMPTE}, open(os.path.join(SORTIE, 'rapport.json'), 'w'), ensure_ascii=False, indent=1)
        await b.close()
    httpd.shutdown(); print('\nCOMPTE', json.dumps(COMPTE, ensure_ascii=False)); print('%d sortes de défauts' % len(DEFAUTS)); [print(' %3d × %s' % (d['n'], k)) for k, d in sorted(DEFAUTS.items(), key=lambda x: -x[1]['n'])]
asyncio.run(main())
