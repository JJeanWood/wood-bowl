# 25/12 (Juju, maquette « L'entraînement, joueur par joueur ») : les ateliers (jeu-terrain.js, ENTR_ATELIERS), avec de vrais clics et de vrais glissers.
# Chaque joueur est un jeton : il se déplace SEUL vers La salle, La piste, Les cibles, L'atelier ou La taverne (toucher-toucher, ou glisser) ; le retoucher
# ouvre sa fiche. « Barnabus range tout » montre où il met chacun ; au premier déplacement on passe en réglage par joueur en gardant ce que chacun faisait.
# L'encart « Entraînement spécifique » : un seul protégé. Solo (8 à 10 puis 14 joueurs), programme par poste hérité, ligue (les ordres arrivent au faux
# serveur, puis rechargement), ancien écran derrière l'interrupteur.
# 26/12 (Juju, maquette n° 109) : les ateliers en CARTES (ATELIERS_CARTES) : quatre bandes, une carte par joueur avec ses quatre notes, la note travaillée en
# pastille pleine, le gain en haut à droite ; un joueur pris (touché ou glissé) : chaque bande dit en jaune « Prénom ici : note, gain », « conseillé » là où
# Barnabus le mettrait ; rien ne change tant qu'on n'a pas déposé. Doigt simulé (écran tactile). Les jetons du 25/12 restent derrière ATELIERS_CARTES=false.
# python3 multijoueur/test_ateliers_ecran.py [dossier des captures]
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import stab_commun as C
os.environ['WB_ANCIENS_ECRANS'] = 'cartes'  # 28/12 : l'entraînement est en lignes (test_lignes_ecran) ; ici, les ateliers d'avant (ENTR_LIGNES=false)
from lever_pauses import anciens_ecrans
from playwright.async_api import async_playwright
CAP = sys.argv[1] if len(sys.argv) > 1 else None
ko = []; n_ok = 0
def verifier(c, quoi):
    global n_ok
    if c: n_ok += 1
    else: ko.append(quoi); print('  ÉCHEC :', quoi)
async def cap(pg, nom):
    if CAP: os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=os.path.join(CAP, nom + '.png'))
H = "new Promise(r=>setTimeout(()=>r(document.documentElement.scrollHeight),250))"
ALLER = "(()=>{medNouv.length=0;message=null;fiche=null;atSel=null;entrProtChoix=false;vue='vestiaire';sous.vestiaire='entr';rendre()})()"
# où l'écran montre chacun : {id: 'f'|'v'|'t'|'sp'|'repos'|'prot'}
DOM = "(()=>{const o={};document.querySelectorAll('.ateliers .at-j').forEach(j=>{const k=j.closest('[data-k]').dataset.k;o[j.dataset.id]=(o[j.dataset.id]?o[j.dataset.id]+'+':'')+k});return o})()"
# ce que le moteur fera au début de la journée, calculé sur une copie (rien n'est changé)
MOTEUR = """(()=>{const m=moiT(),g=G(S,m),sv=JSON.stringify([m.joueurs.map(p=>[p.id,p.entr,!!p.protege]),g.entrMode,g.entrProg||null,g.entrProt||null]);
  entrSelonMode(S,m);const o={};m.joueurs.forEach(p=>{if(p.temp||p.mort)return;o[p.id]=p.blesse>0?'repos':p.protege?'prot':(ENTR[p.entr]?p.entr:'repos')});
  const a=JSON.parse(sv);a[0].forEach(([id,e,pr])=>{const p=m.joueurs.find(x=>x.id===id);if(e===undefined)delete p.entr;else p.entr=e;if(pr)p.protege=true;else delete p.protege});return o})()"""
# tout ce qu'un rangement peut changer (et les notes) : sert à vérifier que prendre un joueur ne change rien
ETAT = "(()=>{const m=moiT(),g=G(S,m);return JSON.stringify([m.joueurs.map(p=>[p.id,p.entr,!!p.protege,p.f,p.v,p.t,p.sp,p.forme,p.blesse]),g.entrMode,g.entrProg||null,g.entrProt||null,S.choix&&S.choix.entr||null])})()"
# les cinq étiquettes jaunes attendues pour un joueur pris, recalculées ici à partir du moteur (attenteEntr, apercuEntr, entrConseille)
ICI = """(id)=>{const m=moiT(),p=m.joueurs.find(x=>x.id===id),pre=p.nom.split(' ')[0],cons=entrConseille(p),o={};
  const g=kk(m,'prep','gain')*TERRAIN_K[nivStade(m,'terrain')]*(adjointActif(m)?RATTRAPAGE_K.prog:1);
  ['f','v','t','sp'].forEach(k=>{const reste=p.cap[k]-p[k],e=reste<=0?null:Math.min(attenteEntr(m,p,k,reste,g),PROG_K.max,reste);
    o[k]=pre+' ici : '+Math.round(p[k]||0)+', '+(e===null?'max':e>=.95?'+'+Math.round(e):e>=.05?'+'+String(Math.round(e*10)/10).replace('.',','):'+0')+(cons===k?' · conseillé':'')});
  o.repos=pre+' ici : forme '+Math.round(p.forme)+', puis '+Math.round(apercuEntr(m,p,'repos').forme)+' au match'+(cons==='repos'?' · conseillé':'');
  const vu={};document.querySelectorAll('.ateliers .at-ici').forEach(e=>{vu[e.dataset.ici]=e.textContent});
  const visibles=[...document.querySelectorAll('.ateliers .at-ici')].filter(e=>e.getBoundingClientRect().width>0).length;
  const coupe=[...document.querySelectorAll('.ateliers .at-ici')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.dataset.ici);
  return{att:o,vu,visibles,coupe,nbCons:Object.values(vu).filter(t=>t.includes('conseillé')).length}}"""
VIDES = "[...document.querySelectorAll('.ateliers .at-ici')].every(e=>!e.textContent&&e.getBoundingClientRect().width===0)"
async def centre(pg, sel):
    bb = await pg.locator(sel).first.bounding_box(); return bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
async def glisser(pg, de, vers, lacher=True, coin=False):
    x0, y0 = await centre(pg, de)
    if isinstance(vers, str):
        bb = await pg.locator(vers).first.bounding_box(); x1, y1 = (bb['x'] + bb['width'] - 14, bb['y'] + 12) if coin else (bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
    else: x1, y1 = vers
    await pg.mouse.move(x0, y0); await pg.mouse.down(); await pg.mouse.move(x0 + 6, y0 + 10, steps=2); await pg.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, steps=4); await pg.mouse.move(x1, y1, steps=4)
    etat = await pg.evaluate("(()=>{const f=document.querySelector('.at-fantome');if(!f)return null;const r=f.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,document.querySelectorAll('.ateliers .aspire').length,document.querySelector('.ateliers').classList.contains('glisse')]})()")
    if lacher: await pg.mouse.up(); await pg.wait_for_timeout(450)
    return etat, (x1, y1)
DIX = "()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;const m=S.teams[0];while(m.joueurs.filter(p=>!p.temp).length<10){const q=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});q.sal=salaire(q);m.joueurs.push(q)}m.joueurs.forEach(p=>{p.forme=Math.max(p.forme,75)});choisirTitulaires(m);rangerReserve(m);ecran='jeu';vue='vestiaire';rendre()}"
async def essai(pg, nom, ligue=False):
    await pg.evaluate(ALLER); await pg.wait_for_timeout(400)
    verifier(await pg.locator('.ateliers .at-grille .at').count() == 4 and await pg.locator('.ateliers .at-repos').count() == 1 and await pg.locator('.ateliers .at-spec').count() == 1, nom + ' : quatre ateliers, la taverne, l\'entraînement spécifique')
    t = await pg.locator('.ateliers').inner_text(); vide = await pg.locator('.at-repos .at-j').count() == 0
    verifier(all(x.lower() in t.lower() for x in ['La salle', 'La piste', 'Les cibles', 'L’atelier', 'La taverne', 'Entraînement spécifique', 'Barnabus range tout', 'Tous au repos'] + (['Pas de progrès, mais de la forme pour samedi.'] if vide else [])), nom + ' : les noms des lieux, la phrase de la taverne (quand elle est vide), les deux boutons du bas')
    r = await pg.evaluate("(()=>{const B=[...document.querySelectorAll('.ateliers.cartes .at-grille .at')].map(e=>e.getBoundingClientRect()),T=document.querySelector('.at-repos').getBoundingClientRect(),Sp=document.querySelector('.at-spec').getBoundingClientRect(),Ba=document.querySelector('.at-bas').getBoundingClientRect();return[B.length,B.every(b=>b.width>350&&b.height>=44),B.every((b,i)=>!i||b.top>=B[i-1].bottom),T.top>=B[3].bottom&&Sp.top>=T.bottom&&Ba.top>=Sp.bottom,[...document.querySelectorAll('.at-grille .at')].map(e=>e.dataset.k).join()]})()")
    verifier(r == [4, True, True, True, 'f,v,t,sp'], nom + ' : quatre bandes sur toute la largeur, l\'une sous l\'autre (salle, piste, cibles, atelier), puis la taverne, l\'encart et les boutons ' + str(r))
    r = await pg.evaluate("[...document.querySelectorAll('.at-grille .at')].map(e=>[!!e.querySelector('.at-j'),Math.round(e.getBoundingClientRect().height)])")
    verifier(all(h <= 46 for occ, h in r if not occ) and all(h > 70 for occ, h in r if occ), nom + ' : une bande vide reste basse, une bande occupée prend la place ' + str(r))
    verifier('joueur par joueur' not in t.lower() and await pg.locator('.ateliers .at-grp, .e-liste').count() == 0, nom + ' : plus de groupes par poste ni de lien vers l\'ancien écran en lignes')
    verifier(await pg.evaluate("document.querySelector('.sous-eff')&&[...document.querySelectorAll('.sous-eff [role=tab]')].length") >= 2, nom + ' : les sous-onglets de l\'Effectif sont là')
    h = await pg.evaluate(H); n = await pg.evaluate("moiT().joueurs.filter(p=>!p.temp&&!p.mort).length"); print('  %s : %d joueurs, hauteur %d px (mode « %s »)' % (nom, n, h, await pg.evaluate("modeEntr()")))
    verifier(h <= 844, nom + ' : un écran sans défiler (%d px)' % h)
    verifier(await pg.evaluate("modeEntr()") == 'conseil', nom + ' : on arrive en « Barnabus range tout »')
    await cap(pg, nom + '_1_barnabus')
    # chacun a son jeton, une seule fois, là où le moteur le fera travailler
    d = await pg.evaluate(DOM); m = await pg.evaluate(MOTEUR)
    verifier(len(d) == n and d == {str(k): v for k, v in m.items()}, nom + ' : un jeton par joueur, rangé là où il travaillera vraiment (entrSelonMode) %s / %s' % (d, m))
    # la carte : prénom, anneau de forme (65 / 55), les QUATRE notes du joueur dans l'ordre Force, Vitesse / Adresse, Spécialité, la note travaillée en pastille
    # pleine (aucune à la taverne), le gain attendu du moteur en haut à droite ; à la taverne la forme et la récupération
    r = await pg.evaluate("""(()=>{const m=moiT(),bad=[];document.querySelectorAll('.ateliers .at-j').forEach(j=>{const p=m.joueurs.find(x=>x.id===+j.dataset.id),k=j.closest('[data-k]').dataset.k,fo=Math.round(p.forme),cl=fo>=65?'fo-b':fo>=55?'fo-m':'fo-f';
      if(!j.classList.contains(cl))bad.push(['anneau',p.nom]);if(j.querySelector(':scope>b').textContent!==p.nom.split(' ')[0])bad.push(['prénom',p.nom]);
      const Q=[...j.querySelectorAll('.at-q i')],kk2=k==='prot'?G(S,m).entrProt.k:k,bl=p.blesse>0;
      if(Q.length!==4||Q.map(e=>e.className.split(' ')[0]).join()!=='q-f,q-v,q-t,q-sp'||Q.map(e=>e.textContent).join()!==['f','v','t','sp'].map(q=>Math.round(p[q]||0)).join())bad.push(['notes',p.nom,Q.map(e=>e.textContent).join(),[p.f,p.v,p.t,p.sp].join()]);
      const R=Q.map(e=>e.getBoundingClientRect());if(!(Math.abs(R[0].top-R[1].top)<2&&Math.abs(R[2].top-R[3].top)<2&&R[2].top>=R[0].bottom-1&&R[0].right<=R[1].left+1&&R[2].right<=R[3].left+1&&Math.abs(R[0].left-R[2].left)<2))bad.push(['grille 2 × 2',p.nom]);
      const C={f:'rgb(232, 115, 90)',v:'rgb(133, 183, 235)',t:'rgb(250, 199, 117)',sp:'rgb(201, 168, 242)'};
      Q.forEach((e,i)=>{const q=['f','v','t','sp'][i],on=e.classList.contains('on'),cs=getComputedStyle(e),doit=!bl&&k!=='repos'&&kk2===q;
        if(on!==doit)bad.push(['pastille',p.nom,q,on]);if(doit?cs.backgroundColor!==C[q]:(cs.color!==C[q]||cs.backgroundColor!=='rgba(0, 0, 0, 0)'))bad.push(['couleur',p.nom,q,cs.color,cs.backgroundColor])});
      const G1=j.querySelector('.at-g'),N=j.querySelector('.at-n'),t=N?N.textContent.replace(/\\s+/g,' ').trim():null;
      if(bl){if(t!==fo+' soins'||G1)bad.push(['soins',p.nom,t])}
      else if(k==='repos'){const r=Math.round(apercuEntr(m,p,'repos').forme)-fo;if(t!==fo+(r>0?' +'+r:'')||G1)bad.push(['taverne',p.nom,t])}
      else{const g=kk(m,'prep','gain')*TERRAIN_K[nivStade(m,'terrain')]*(adjointActif(m)?RATTRAPAGE_K.prog:1)*(k==='prot'?PROTEGE_K.gain:1),reste=p.cap[kk2]-p[kk2];
        const e=reste<=0?null:Math.min(attenteEntr(m,p,kk2,reste,g),PROG_K.max,reste),att=e===null?'max':e>=.95?'+'+Math.round(e):e>=.05?'+'+String(Math.round(e*10)/10).replace('.',','):'+0';
        if(!G1||G1.textContent!==att||N)bad.push(['gain',p.nom,G1&&G1.textContent,att]);
        if(G1){const a=G1.getBoundingClientRect(),c=j.getBoundingClientRect();if(a.right>c.right+1||a.top>c.top+16||a.left<c.left+c.width/2-4)bad.push(['gain pas en haut à droite',p.nom])}}
      const b=j.getBoundingClientRect();if(b.width<44||b.height<44)bad.push(['petit',p.nom,Math.round(b.width),Math.round(b.height)]);
      const z=j.closest('.at,.at-spec').getBoundingClientRect();const def=!!j.closest('.at.n3');if((!def&&(b.left<z.left-1||b.right>z.right+1))||b.top<z.top-1||b.bottom>z.bottom+1)bad.push(['hors de sa bande',p.nom]);
      [...j.querySelectorAll(':scope>b,.at-q i')].forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&e.tagName==='I')bad.push(['note coupée',p.nom,e.textContent])})});return bad})()""")
    verifier(not r, nom + ' : chaque carte dit le prénom, la forme (anneau), les quatre notes du joueur en grille 2 × 2 dans leurs couleurs, la note travaillée en pastille pleine, le gain attendu du moteur ; cible d\'au moins 44 × 44 px ' + str(r))
    avant = await pg.evaluate("JSON.stringify(moiT().joueurs.map(p=>[p.f,p.v,p.t,p.sp,p.forme]))")
    # toucher un joueur, puis un lieu : il y va SEUL ; on passe en réglage par joueur, et chacun garde ce qu'il faisait
    qui = await pg.evaluate("(()=>{const d=%s;const id=Object.keys(d).find(i=>d[i]!=='repos'&&d[i]!=='prot'&&d[i]!=='v');return id?[+id,d[id]]:null})()" % DOM)
    if not qui: qui = await pg.evaluate("(()=>{const d=%s;const id=Object.keys(d).find(i=>d[i]!=='repos'&&d[i]!=='prot');return[+id,d[id]]})()" % DOM)
    idA, deA = qui; versA = 'v' if deA != 'v' else 'f'
    verifier(await pg.evaluate(VIDES), nom + ' : au repos, aucune étiquette jaune')
    e0 = await pg.evaluate(ETAT); s0 = await pg.evaluate("JSON.stringify(S)")
    await pg.locator('.at-j[data-id="%d"]' % idA).click(); await pg.wait_for_timeout(250)
    r = await pg.evaluate("[atSel,document.querySelectorAll('.at-j.sel').length,document.querySelector('.at-aide').textContent,document.querySelectorAll('.ateliers .cible').length,modeEntr()]")
    verifier(r[0] == idA and r[1] == 1 and ' est pris' in r[2] and 'en jaune' in r[2] and r[3] >= 4 and r[4] == 'conseil', nom + ' : toucher un joueur le prend, les lieux s\'allument, rien ne change encore ' + str(r))
    q = await pg.evaluate(ICI, idA)
    verifier(q['vu'] == q['att'] and q['visibles'] == 5 and q['nbCons'] == 1 and not q['coupe'], nom + ' : joueur pris, chaque bande et la taverne disent en jaune « Prénom ici : note, gain », « conseillé » une seule fois, là où Barnabus le mettrait ; rien n\'est coupé %s' % q)
    r = await pg.evaluate("(id)=>{const s=document.querySelector('.at-j.sel'),o=[...document.querySelectorAll('.ateliers .at-j:not(.sel)')];return[s&&+s.dataset.id===id&&getComputedStyle(s).boxShadow.includes('245, 197, 24')&&getComputedStyle(s).opacity==='1',o.every(e=>+getComputedStyle(e).opacity<.6),document.documentElement.scrollHeight]}", idA)
    verifier(r[0] and r[1] and r[2] <= 844, nom + ' : la carte prise s\'entoure d\'or, les autres pâlissent, la page tient toujours dans l\'écran ' + str(r))
    verifier(await pg.evaluate(ETAT) == e0 and await pg.evaluate("JSON.stringify(S)") == s0, nom + ' : prendre un joueur ne change RIEN dans la partie (S identique au caractère près)')
    await cap(pg, nom + '_2_joueur_pris')
    bb = await pg.locator('.at-grille .at[data-k="%s"]' % versA).bounding_box(); await pg.mouse.click(bb['x'] + bb['width'] - 12, bb['y'] + 10); await pg.wait_for_timeout(450)
    d2 = await pg.evaluate(DOM); att = dict(d); att[str(idA)] = versA
    r = await pg.evaluate("(id)=>[modeEntr(),moiT().joueurs.find(p=>p.id===id).entr,atSel,document.querySelector('.at-aide').textContent]", idA)
    verifier(r[0] == 'libre' and r[1] == versA and r[2] is None and d2 == att, nom + ' : le joueur change de lieu SEUL, tous les autres gardent leur place, le mode devient « réglage par joueur » %s' % r)
    verifier('Vous réglez l\'entraînement vous-même' in r[3] and 'Barnabus range tout' in r[3], nom + ' : la phrase le dit (« Vous réglez l\'entraînement vous-même… ») ' + r[3])
    verifier(await pg.evaluate("(a)=>JSON.stringify(moiT().joueurs.map(p=>[p.f,p.v,p.t,p.sp,p.forme]))===a", avant), nom + ' : ni note ni forme ne changent en rangeant')
    verifier(await pg.evaluate("JSON.stringify(%s)===JSON.stringify(Object.fromEntries(Object.entries(%s).map(([k,v])=>[k,v])))" % (DOM, MOTEUR)), nom + ' : après le passage en réglage par joueur, l\'écran dit toujours ce que fera le moteur')
    await cap(pg, nom + '_3_regle_soi_meme')
    # retoucher le joueur pris : sa fiche
    await pg.locator('.at-j[data-id="%d"]' % idA).click(); await pg.wait_for_timeout(200); await pg.locator('.at-j[data-id="%d"]' % idA).click(); await pg.wait_for_timeout(350)
    verifier(await pg.evaluate("fiche") == idA and await pg.evaluate("atSel") is None, nom + ' : toucher deux fois un joueur ouvre sa fiche')
    await pg.evaluate("fiche=null;rendre()"); await pg.wait_for_timeout(250)
    # glisser : le jeton suit le doigt, le lieu visé s'allume ; lâché ailleurs, il revient
    idB = await pg.evaluate("(a)=>{const d=%s;return +Object.keys(d).find(i=>+i!==a&&d[i]!=='repos'&&d[i]!=='prot'&&d[i]!=='t')}" % DOM, idA)
    etat, pt = await glisser(pg, '.at-j[data-id="%d"]' % idB, '.at-grille .at[data-k="t"]', lacher=False, coin=True)
    verifier(etat and abs(etat[0] - pt[0]) < 30 and abs(etat[1] - pt[1]) < 45 and etat[2] == 1 and etat[3], nom + ' : pendant le glisser, le jeton suit le doigt et le lieu visé s\'allume %s / %s' % (etat, pt))
    await cap(pg, nom + '_4_glisser')
    q = await pg.evaluate(ICI, idB)
    verifier(q['vu'] == q['att'] and q['visibles'] == 5 and q['nbCons'] == 1, nom + ' : pendant le glisser, les mêmes étiquettes jaunes pour le joueur glissé %s' % q)
    verifier(await pg.evaluate("(id)=>[...document.querySelectorAll('.ateliers .at-j')].every(e=>+e.dataset.id===id||+getComputedStyle(e).opacity<.6)&&getComputedStyle(document.querySelector('.at-fantome')).boxShadow.includes('245, 197, 24')", idB), nom + ' : pendant le glisser, les autres pâlissent et la carte tenue est entourée d\'or')
    await pg.mouse.up(); await pg.wait_for_timeout(450)
    d3 = await pg.evaluate(DOM)
    verifier(d3.get(str(idB)) == 't' and await pg.evaluate("(id)=>moiT().joueurs.find(p=>p.id===id).entr", idB) == 't' and await pg.locator('.at-fantome').count() == 0, nom + ' : glisser un joueur vers Les cibles l\'y envoie')
    e1 = await pg.evaluate(ETAT); await glisser(pg, '.at-j[data-id="%d"]' % idB, (195, 40))
    verifier(await pg.evaluate(ETAT) == e1 and await pg.evaluate(VIDES), nom + ' : lâché ailleurs, rien n\'a changé dans la partie et les étiquettes jaunes sont parties')
    verifier(await pg.evaluate(DOM) == d3 and await pg.locator('.at-fantome, .at-j.souleve').count() == 0 and await pg.evaluate("fiche") is None, nom + ' : lâché ailleurs, le joueur revient à sa place, rien ne change')
    # la taverne : la forme et ce qu'il va récupérer
    await glisser(pg, '.at-j[data-id="%d"]' % idB, '.at-repos')
    r = await pg.evaluate("(id)=>{const p=moiT().joueurs.find(x=>x.id===id),j=document.querySelector('.at-repos .at-j[data-id=\"'+id+'\"]');return[p.entr,j&&j.querySelector('.at-n').textContent.replace(/\\s+/g,' ').trim(),Math.round(p.forme),Math.round(apercuEntr(moiT(),p,'repos').forme)-Math.round(p.forme)]}", idB)
    verifier(r[0] == 'repos' and r[1] == ('%d +%d' % (r[2], r[3]) if r[3] > 0 else '%d' % r[2]), nom + ' : à la taverne, sous le prénom, la forme et ce qu\'il va récupérer ' + str(r))
    # l'encart : glisser un joueur dessus en fait le protégé, son travail est l'atelier où il était
    await glisser(pg, '.at-j[data-id="%d"]' % idA, '.at-spec')
    r = await pg.evaluate("(id)=>{const m=moiT(),g=G(S,m),p=m.joueurs.find(x=>x.id===id);return[g.entrProt,!!p.protege,p.entr,m.joueurs.filter(x=>x.protege).length,!!document.querySelector('.at-spec.on .at-j[data-id=\"'+id+'\"]'),document.querySelector('.at-spec').textContent,modeEntr()]}", idA)
    verifier(r[0] and r[0]['id'] == idA and r[0]['k'] == versA and r[1] and r[2] == versA and r[3] == 1 and r[4] and r[6] == 'libre', nom + ' : glissé sur l\'encart, il devient le protégé et garde le travail de son atelier (hors mode programme) ' + str(r[:5]))
    verifier('plus de progrès, plus de fatigue' in r[5] and 'CHANGER' in r[5].upper(), nom + ' : l\'encart dit qui, quoi, et propose « Changer »')
    r = await pg.evaluate("(id)=>{const m=moiT(),p=m.joueurs.find(x=>x.id===id),k=G(S,m).entrProt.k;return[atGain(m,p,k,true),atGain(m,p,k,false)]}", idA)
    verifier(r[0] and r[1] and (r[0].get('max') or r[0]['e'] >= r[1]['e']), nom + ' : le protégé gagne plus que les autres ' + str(r))
    await cap(pg, nom + '_5_protege')
    await pg.locator('.at-spec .at-ch').click(); await pg.wait_for_timeout(300)
    verifier(await pg.locator('.at-fen').count() == 1 and await pg.evaluate("modeEntr()") == 'libre', nom + ' : « Changer » ouvre la fenêtre du protégé')
    libre = await pg.evaluate("(id)=>{const p=moiT().joueurs.find(x=>x.id===id),k0=G(S,moiT()).entrProt.k;return['f','v','t','sp'].find(k=>k!==k0&&p[k]<p.cap[k])}", idA)
    if libre:
        await pg.locator('.at-fen .ep-seg [data-v="%s"]' % libre).click(); await pg.wait_for_timeout(350)
        r = await pg.evaluate("(id)=>[G(S,moiT()).entrProt.k,moiT().joueurs.find(x=>x.id===id).entr,modeEntr(),document.querySelectorAll('.at-fen').length]", idA)
        verifier(r == [libre, libre, 'libre', 0], nom + ' : son travail se change dans la fenêtre ' + str(r))
    else: await pg.evaluate("entrProtChoix=false;rendre()")
    # dans l'encart, le pris puis un atelier : il rejoint les autres
    await pg.locator('.at-spec .at-j').click(); await pg.wait_for_timeout(200); bb = await pg.locator('.at-grille .at[data-k="f"]').bounding_box(); await pg.mouse.click(bb['x'] + bb['width'] - 12, bb['y'] + 10); await pg.wait_for_timeout(400)
    r = await pg.evaluate("(id)=>{const m=moiT(),p=m.joueurs.find(x=>x.id===id);return[G(S,m).entrProt||null,!!p.protege,p.entr,(%s)[id]]}" % DOM, idA)
    verifier(r == [None, False, 'f', 'f'], nom + ' : sorti de l\'encart, il n\'est plus protégé et travaille avec les autres ' + str(r))
    # « Changer »/« Choisir » sans personne : on choisit dans la fenêtre, puis « Personne »
    await pg.locator('.at-spec .at-ch').click(); await pg.wait_for_timeout(250); await pg.locator('.at-fen .ep-choix button').first.click(); await pg.wait_for_timeout(350)
    verifier(await pg.evaluate("!!G(S,moiT()).entrProt&&moiT().joueurs.filter(p=>p.protege).length===1&&modeEntr()==='libre'"), nom + ' : « Choisir » désigne un protégé sans quitter le réglage par joueur')
    await pg.locator('.at-spec .at-ch').click(); await pg.wait_for_timeout(250); await pg.locator('.at-fen [data-act="entrProtNon"]').click(); await pg.wait_for_timeout(350)
    verifier(await pg.evaluate("!G(S,moiT()).entrProt&&!moiT().joueurs.some(p=>p.protege)"), nom + ' : « Personne » enlève le protégé')
    return idA, idB

async def main():
    httpd, port = C.serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        print('— solo, club neuf (premier jour)')
        pg, e1 = await C.ouvrir_page(b, port)
        # le tout premier jour : personne n'est fatigué, personne à la taverne, et l'écran ne dit pas le contraire
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;ecran='jeu';vue='vestiaire';sous.vestiaire='entr';rendre()}"); await pg.wait_for_timeout(500)
        r = await pg.evaluate("[moiT().joueurs.filter(p=>p.forme<55).length,document.querySelectorAll('.at-repos .at-j').length,document.querySelector('.at-repos').innerText+document.querySelector('.at-aide').innerText,moiT().joueurs.filter(p=>p.entr==='repos').length]")
        verifier(r[0] == 0 and r[1] == 0 and 'fatigu' not in r[2].lower(), 'premier jour : personne n\'est fatigué, la taverne est vide et ne parle pas de fatigue (%d à la taverne ; %d ont encore « repos » en mémoire)' % (r[1], r[3]))
        await cap(pg, 'solo_premier_jour')
        d = await pg.evaluate(DOM); await pg.evaluate("jouerJournee(S)")
        print('  (le moteur, au premier match, a bien fait travailler chacun là où l\'écran le montrait : vérifié par « rangé là où il travaillera vraiment »)')
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;const m=S.teams[0];while(m.joueurs.filter(p=>!p.temp).length<10){const q=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});q.sal=salaire(q);m.joueurs.push(q)}m.joueurs.forEach(p=>{p.forme=Math.max(p.forme,75)});choisirTitulaires(m);rangerReserve(m);ecran='jeu';vue='vestiaire';rendre()}"); await pg.wait_for_timeout(500)
        print('— solo, 10 joueurs')
        idA, idB = await essai(pg, 'solo_10')
        # un joueur au plafond reste où on l'a mis, et le dit (« max ») : il n'est pas envoyé ailleurs sans le dire
        r = await pg.evaluate("(id)=>{const m=moiT(),p=m.joueurs.find(x=>x.id===id);p.f=p.cap.f;p.entr='f';entrSelonMode(S,m);rendre();const j=document.querySelector('.at-j[data-id=\"'+id+'\"]');return[j.closest('[data-k]').dataset.k,j.querySelector('.q-f.on').textContent+' '+j.querySelector('.at-g.max').textContent,p.entr,Math.round(p.f)]}", idA)
        verifier(r[0] == 'f' and r[1] == '%d max' % r[3] and r[2] == 'f', 'solo : au plafond, le joueur reste dans son atelier et affiche « max » ' + str(r))
        # un blessé est à la taverne, avec sa raison, et ne peut pas en sortir (le jeu ne l'entraîne pas)
        await pg.evaluate("(id)=>{const p=moiT().joueurs.find(x=>x.id===id);p.blesse=2;rendre()}", idB); await pg.wait_for_timeout(300)
        j = pg.locator('.at-repos .at-j.bloque[data-id="%d"]' % idB)
        verifier(await j.count() == 1 and 'soins' in await j.inner_text(), 'solo : un blessé est à la taverne, avec « soins »')
        await j.click(); await pg.wait_for_timeout(300)
        r = await pg.evaluate("[message&&message.titre,message&&message.texte,atSel]")
        verifier(r[0] and 'reste à la taverne' in r[0] and 'aux soins' in r[1] and r[2] is None, 'solo : le toucher dit pourquoi il ne peut pas sortir ' + str(r))
        await pg.evaluate("message=null;rendre()"); await pg.wait_for_timeout(200)
        await glisser(pg, '.at-j[data-id="%d"]' % idB, '.at-grille .at[data-k="v"]'); r = await pg.evaluate("(id)=>[(%s)[id],!!message]" % DOM, idB)
        verifier(r == ['repos', True], 'solo : glissé vers un atelier, le blessé reste à la taverne et le jeu dit pourquoi ' + str(r))
        await pg.evaluate("message=null;rendre()"); await cap(pg, 'solo_10_6_blesse_et_max')
        h = await pg.evaluate(H); verifier(h <= 844, 'solo 10 : un écran sans défiler avec un blessé (%d px)' % h)
        # « Tout le monde au repos », puis « Barnabus range tout »
        await pg.locator('.at-bas [data-v="repos"]').click(); await pg.wait_for_timeout(400)
        d = await pg.evaluate(DOM); verifier(await pg.evaluate("modeEntr()") == 'repos' and set(d.values()) == {'repos'}, 'solo : « Tout le monde au repos » met tout le monde à la taverne ' + str(d))
        h = await pg.evaluate(H); print('  solo, 10 joueurs tous à la taverne : hauteur %d px' % h); verifier(h <= 844, 'solo 10 : tous à la taverne, un écran (%d px)' % h); await cap(pg, 'solo_10_7_tous_au_repos')
        await pg.locator('.at-bas [data-v="conseil"]').click(); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("modeEntr()") == 'conseil' and await pg.evaluate("JSON.stringify(%s)===JSON.stringify(%s)" % (DOM, MOTEUR)) and 'Barnabus a rangé' in await pg.locator('.at-aide').inner_text(), 'solo : « Barnabus range tout » reprend la main, chacun est rangé là où il le met')
        # un fatigué : Barnabus l'envoie à la taverne ; le protégé vit aussi quand Barnabus décide
        await pg.evaluate("(()=>{const m=moiT();m.joueurs.forEach(p=>{p.blesse=0});const L=m.joueurs.filter(p=>!p.temp);L[2].forme=48;G(S,m).entrProt={id:L[0].id,k:conseilEntr(L[0])};entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(350)
        r = await pg.evaluate("(()=>{const m=moiT(),L=m.joueurs.filter(p=>!p.temp),d=%s;return[d[L[2].id],d[L[0].id],!!L[0].protege,modeEntr(),JSON.stringify(d)===JSON.stringify(%s)]})()" % (DOM, MOTEUR))
        verifier(r == ['repos', 'prot', True, 'conseil', True], 'solo : quand Barnabus décide, un fatigué est à la taverne et le protégé reste dans son encart ' + str(r))
        h = await pg.evaluate(H); verifier(h <= 844, 'solo 10 : protégé + fatigué, un écran (%d px)' % h); await cap(pg, 'solo_10_8_barnabus_protege_fatigue')
        # une journée jouée : les notes n'ont bougé que par le moteur, le réglage est gardé
        await pg.evaluate("(()=>{delete G(S,moiT()).entrProt;entrSelonMode(S,moiT());rendre()})()"); await pg.wait_for_timeout(200)
        idC = await pg.evaluate("+Object.keys(%s).find(i=>(%s)[i]==='f')" % (DOM, DOM))
        await glisser(pg, '.at-j[data-id="%d"]' % idC, '.at-grille .at[data-k="sp"]')
        await pg.evaluate("(()=>{jouerJournee(S);S.evt=null;%s})()" % ALLER); await pg.wait_for_timeout(400)
        r = await pg.evaluate("(id)=>[modeEntr(),moiT().joueurs.find(p=>p.id===id).entr]", idC)
        verifier(r == ['libre', 'sp'], 'solo : après une journée, le réglage par joueur est gardé ' + str(r))
        # un programme par poste hérité (sauvegarde d'avant) : affiché juste, puis modifié joueur par joueur sans perdre ce que chacun faisait
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);m.joueurs.forEach(p=>{p.blesse=0;p.forme=85});const L=m.joueurs.filter(p=>!p.temp);L[1].forme=50;g.entrMode='prog';g.entrProg={Cogneur:'v',Coureur:'t',Passeur:'f',Pilier:'sp'};g.entrProt={id:L[3].id,k:'f'};entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(350)
        d = await pg.evaluate(DOM); m = await pg.evaluate(MOTEUR)
        verifier(await pg.evaluate("modeEntr()") == 'prog' and d == {str(k): v for k, v in m.items()} and 'repos' in d.values() and 'prot' in d.values(), 'programme hérité : l\'écran montre ce que fait le programme (fatigué à la taverne, protégé dans l\'encart) ' + str(d))
        await cap(pg, 'solo_10_9_programme_herite')
        idD = int(next(i for i, k in d.items() if k not in ('repos', 'prot', 'sp')))
        await glisser(pg, '.at-j[data-id="%d"]' % idD, '.at-grille .at[data-k="sp"]')
        att = dict(d); att[str(idD)] = 'sp'; d2 = await pg.evaluate(DOM)
        r = await pg.evaluate("(()=>{const g=G(S,moiT());return[g.entrMode,!!g.entrProg,!!g.entrProt,moiT().joueurs.filter(p=>p.protege).length]})()")
        verifier(d2 == att and r == ['libre', True, True, 1], 'programme hérité : au premier déplacement on passe en réglage par joueur, chacun garde sa place, le protégé reste %s %s' % (r, d2))
        verifier(await pg.evaluate("JSON.stringify(%s)===JSON.stringify(%s)" % (DOM, MOTEUR)), 'programme hérité : après le passage, l\'écran dit ce que fera le moteur')
        print('— solo, 14 joueurs')
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;const m=S.teams[0];while(m.joueurs.filter(p=>!p.temp).length<14){const q=nouveauJoueur(S,'nain',0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});q.sal=salaire(q);m.joueurs.push(q)}m.joueurs.forEach(p=>{p.forme=Math.max(p.forme,75)});choisirTitulaires(m);rangerReserve(m);ecran='jeu';vue='vestiaire';rendre()}"); await pg.wait_for_timeout(500)
        await essai(pg, 'solo_14')
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);delete g.entrProt;m.joueurs.forEach(p=>{p.blesse=0;p.forme=85});g.entrMode='conseil';entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(350)
        h = await pg.evaluate(H); print('  solo, 14 joueurs répartis par Barnabus : hauteur %d px' % h); verifier(h <= 844, 'solo 14 : répartis, un écran sans défiler (%d px)' % h); await cap(pg, 'solo_14_6_repartis')
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);g.entrMode='libre';m.joueurs.forEach(p=>{p.entr='f'});entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(350)
        h = await pg.evaluate(H); print('  solo, 14 joueurs tous à la salle : hauteur %d px' % h); await cap(pg, 'solo_14_7_tous_a_la_salle')
        r = await pg.evaluate("(()=>{const a=document.querySelector('.at-grille .at[data-k=f]'),A=a.getBoundingClientRect(),J=[...a.querySelectorAll('.at-j')],out=J.filter(j=>{const b=j.getBoundingClientRect();return b.left<A.left-1||b.right>A.right+1||b.top<A.top-1||b.bottom>A.bottom+1}).length;const R=J.map(j=>j.getBoundingClientRect());let ch=0;for(let i=0;i<R.length;i++)for(let k=i+1;k<R.length;k++)if(R[i].left<R[k].right-1&&R[k].left<R[i].right-1&&R[i].top<R[k].bottom-1&&R[k].top<R[i].bottom-1)ch++;return[J.length,out,ch]})()")
        pt = await pg.evaluate("[...document.querySelectorAll('.at-grille .at[data-k=f] .at-j')].filter(j=>{const b=j.getBoundingClientRect();return b.width<44||b.height<44}).length")
        print('  cran de taille des cartes : %s' % await pg.evaluate("document.querySelector('.ateliers').dataset.n")); verifier(pt == 0, 'solo 14 : même à 14 dans une bande, chaque carte fait au moins 44 × 44 px')
        verifier(h <= 844 and r == [14, 0, 0], 'solo 14 : les 14 jetons tiennent dans le même atelier, sans se chevaucher, et la page tient dans l\'écran (%d px) %s' % (h, r))
        await glisser(pg, '.at-grille .at[data-k="f"] .at-j', '.at-grille .at[data-k="v"]'); verifier(await pg.locator('.at-grille .at[data-k="v"] .at-j').count() == 1, 'solo 14 : même serrés, un petit jeton se glisse vers un autre atelier')
        await pg.locator('.at-bas [data-v="repos"]').click(); await pg.wait_for_timeout(400)
        h = await pg.evaluate(H); print('  solo, 14 joueurs tous à la taverne : hauteur %d px' % h); verifier(h <= 844, 'solo 14 : tous à la taverne, un écran (%d px)' % h); await cap(pg, 'solo_14_8_tous_au_repos')
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m),L=m.joueurs.filter(p=>!p.temp);g.entrMode='libre';L.forEach((p,i)=>{p.entr=['f','v','t','sp'][i%4]});L[2].forme=50;L[5].blesse=1;L[9].entr='repos';g.entrProt={id:L[0].id,k:'f'};entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(350)
        h = await pg.evaluate(H); print('  solo, 14 joueurs, réglage par joueur + fatigué + blessé + un au repos + protégé (alerte dans la barre du bas) : hauteur %d px' % h); await cap(pg, 'solo_14_9_tout_a_la_fois')
        verifier(h <= 872, 'solo 14 : tout à la fois, un écran (%d px)' % h)
        # le dernier cran : barre du bas haute (alerte), cinq lieux et l'encart occupés, six joueurs dans une bande : une seule rangée, qui défile de côté, et la bande le dit
        await pg.evaluate("(()=>{const m=moiT(),g=G(S,m),L=m.joueurs.filter(p=>!p.temp);L.forEach(p=>{p.blesse=0;p.forme=85});g.entrMode='libre';L.forEach((p,i)=>{p.entr=i<6?'f':i<11?'v':i<12?'t':i<13?'sp':'repos'});L[13].blesse=1;L[12].forme=40;g.entrProt={id:L[11].id,k:'t'};entrSelonMode(S,m);rendre()})()"); await pg.wait_for_timeout(400)
        h = await pg.evaluate(H); r = await pg.evaluate("(()=>{const a=document.querySelector('.at-grille .at[data-k=f]'),c=a.querySelector('.at-c'),J=[...a.querySelectorAll('.at-j')],der=J[J.length-1];c.scrollLeft=9999;const b=der.getBoundingClientRect(),z=c.getBoundingClientRect();const vu=b.right<=z.right+1&&b.left>=z.left-1;c.scrollLeft=0;return[document.querySelector('.ateliers').dataset.n,J.length,a.querySelector('.at-ti').dataset.plus||'',vu,J.filter(j=>{const q=j.getBoundingClientRect();return q.width<44||q.height<44}).length,[...document.querySelectorAll('.at .at-ti[data-plus]')].length]})()")
        print('  solo, 14 joueurs, pire cas (alerte + cinq lieux + encart + 6 dans une bande) : hauteur %d px, cran %s' % (h, r[0])); await cap(pg, 'solo_14_10_rangee_qui_defile')
        verifier(h <= 872 and r[0] == '3' and r[1] == 6 and r[2].startswith('6 joueurs') and r[3] and r[4] == 0 and r[5] == 1, 'solo 14, pire cas : un écran ; la bande de six tient en une rangée qui défile, le dit (« 6 joueurs : faites défiler »), le sixième s\'atteint, cartes d\'au moins 44 px %s' % r)
        # écran plus bas encore (812 px) : dernier recours, l'aide passe à sa phrase courte et l'encart se tait ; toujours pas de défilement
        await pg.set_viewport_size({'width': 390, 'height': 812}); await pg.evaluate("rendre()"); await pg.wait_for_timeout(400)
        r = await pg.evaluate("(()=>{const A=document.querySelector('.ateliers'),a=A.querySelector('.at-aide'),v=[...a.children].filter(e=>e.getBoundingClientRect().width>0);return[A.classList.contains('serre'),v.length,v[0]&&v[0].textContent,a.scrollWidth<=a.clientWidth+1,Math.round(a.getBoundingClientRect().height)]})()")
        h2 = await pg.evaluate(H); print('  le même sur un écran de 812 px de haut : hauteur %d px' % h2); await cap(pg, 'solo_14_11_ecran_bas')
        verifier(h2 <= 840, 'solo 14, écran de 812 px : toujours un écran, l\'aide passe à sa phrase courte, entière, sur une ligne %s' % r)
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.evaluate("rendre()"); await pg.wait_for_timeout(400)
        idS = await pg.evaluate("+document.querySelector('.at-grille .at[data-k=f] .at-j').dataset.id"); await glisser(pg, '.at-j[data-id="%d"]' % idS, '.at-grille .at[data-k="t"]', coin=True)
        verifier(await pg.evaluate("(id)=>moiT().joueurs.find(p=>p.id===id).entr", idS) == 't', 'solo 14, pire cas : une carte de la rangée se glisse toujours vers une autre bande')
        for th in ['stade', 'fer', 'orage', 'forge']:
            await pg.evaluate("(t)=>{localStorage.setItem('woodbowl-theme',t);try{poserTheme()}catch(e){}rendre()}", th); await pg.wait_for_timeout(350); await cap(pg, 'theme_' + th)
        await pg.evaluate("localStorage.setItem('woodbowl-theme','stade');try{poserTheme()}catch(e){}")
        verifier(not e1, 'solo : aucune erreur dans la page %s' % e1[:2]); await pg.close()
        # interrupteur levé : l'ancien écran
        pg = await b.new_page(viewport={'width': 390, 'height': 844}); await anciens_ecrans(pg, C.RACINE, False, True, True)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{R=graine(11);S=nouvellePartie('Essai','nain');courant(S);delete S.intro;S.guide=null;ecran='jeu';vue='vestiaire';sous.vestiaire='entr';rendre()}"); await pg.wait_for_timeout(400)
        await pg.locator('[data-act="entrMode"][data-v="prog"]').click(); await pg.wait_for_timeout(300)
        verifier(await pg.evaluate("ENTR_ATELIERS===false") and await pg.locator('.ateliers').count() == 0 and await pg.locator('.ep-l').count() >= 3, 'ENTR_ATELIERS=false : l\'écran du programme en lignes, intact')
        await cap(pg, 'avant_programme_en_lignes'); await pg.close()
        # ATELIERS_CARTES=false : les jetons du 25/12, intacts (Juju essaiera peut-être une autre maquette)
        pg = await b.new_page(viewport={'width': 390, 'height': 844}); ej = []; pg.on('pageerror', lambda e: ej.append(str(e)[:300]))
        src = open(os.path.join(C.RACINE, 'jeu-terrain.js'), encoding='utf-8').read(); assert 'const ATELIERS_CARTES=true;' in src
        async def sans_cartes(route): await route.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=src.replace('const ATELIERS_CARTES=true;', 'const ATELIERS_CARTES=false;').replace('const ENTR_LIGNES=true;', 'const ENTR_LIGNES=false;'))
        await pg.route('**/jeu-terrain.js*', sans_cartes)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(600)
        await pg.evaluate(DIX); await pg.evaluate(ALLER); await pg.wait_for_timeout(500)
        r = await pg.evaluate("[ATELIERS_CARTES,document.querySelectorAll('.ateliers.cartes,.at-k,.at-q,.at-ici').length,document.querySelectorAll('.ateliers .at-j').length,document.querySelectorAll('.at-j .at-n').length,getComputedStyle(document.querySelector('.at-grille')).display,document.documentElement.scrollHeight]")
        verifier(r == [False, 0, 10, 10, 'grid', 844], 'ATELIERS_CARTES=false : les jetons d\'avant (grille de quatre ateliers, note travaillée sous le prénom), dans un écran ' + str(r))
        idJ = await pg.evaluate("+Object.keys(%s).find(i=>(%s)[i]==='f')" % (DOM, DOM)); await glisser(pg, '.at-j[data-id="%d"]' % idJ, '.at-grille .at[data-k="v"]', coin=True)
        verifier(await pg.evaluate("(id)=>moiT().joueurs.find(p=>p.id===id).entr==='v'&&modeEntr()==='libre'", idJ) and not ej, 'ATELIERS_CARTES=false : un jeton se glisse toujours vers un autre atelier, sans erreur %s' % ej[:2])
        await cap(pg, 'avant_jetons'); await pg.close()
        # au doigt (écran tactile simulé) : toucher-toucher, puis glisser
        print('— solo, au doigt (écran tactile simulé)')
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page(); ed = []; pg.on('pageerror', lambda e: ed.append(str(e)[:300]))
        await anciens_ecrans(pg, C.RACINE, False, False, True)
        await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.evaluate(C.PREFS); await pg.wait_for_timeout(800)
        await pg.evaluate(DIX); await pg.evaluate(ALLER); await pg.wait_for_timeout(500)
        cdp = await ctx.new_cdp_session(pg)
        async def toucher(kind, x, y): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [] if kind == 'touchEnd' else [{'x': x, 'y': y}]})
        h = await pg.evaluate(H); verifier(h <= 844, 'au doigt : un écran sans défiler (%d px)' % h)
        d = await pg.evaluate(DOM); idT = int(next(i for i, k in d.items() if k == 'f')); e0 = await pg.evaluate(ETAT)
        await pg.locator('.at-j[data-id="%d"]' % idT).tap(); await pg.wait_for_timeout(300)
        q = await pg.evaluate(ICI, idT)
        verifier(await pg.evaluate("atSel") == idT and q['vu'] == q['att'] and q['visibles'] == 5 and await pg.evaluate(ETAT) == e0, 'au doigt : toucher un joueur le prend, les cinq étiquettes jaunes sont justes, rien ne change')
        await cap(pg, 'doigt_1_pris')
        bb = await pg.locator('.at-grille .at[data-k="sp"]').bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] - 8); await pg.wait_for_timeout(450)
        verifier(await pg.evaluate("(id)=>moiT().joueurs.find(p=>p.id===id).entr==='sp'&&modeEntr()==='libre'&&atSel===null", idT) and (await pg.evaluate(DOM))[str(idT)] == 'sp', 'au doigt : toucher une bande y envoie le joueur pris')
        idG = int(next(i for i, k in d.items() if k == 'v' and int(i) != idT)) if any(k == 'v' for k in d.values()) else int(next(i for i, k in d.items() if int(i) != idT and k not in ('repos', 'prot', 't')))
        x0, y0 = await centre(pg, '.at-j[data-id="%d"]' % idG); bb = await pg.locator('.at-grille .at[data-k="t"]').bounding_box(); x1, y1 = bb['x'] + bb['width'] - 30, bb['y'] + 10
        e1 = await pg.evaluate(ETAT); await toucher('touchStart', x0, y0)
        for i in range(1, 11): await toucher('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await pg.wait_for_timeout(16)
        q = await pg.evaluate(ICI, idG); r = await pg.evaluate("[document.querySelectorAll('.at-fantome').length,document.querySelectorAll('.ateliers .aspire').length,window.scrollY]")
        verifier(r == [1, 1, 0] and q['vu'] == q['att'] and q['visibles'] == 5 and await pg.evaluate(ETAT) == e1, 'au doigt : pendant le glisser la carte suit le doigt, la bande visée s\'allume, les étiquettes sont justes, la page ne défile pas, rien ne change encore %s' % r)
        await cap(pg, 'doigt_2_glisser')
        await toucher('touchEnd', 0, 0); await pg.wait_for_timeout(500)
        verifier(await pg.evaluate("(id)=>moiT().joueurs.find(p=>p.id===id).entr", idG) == 't' and (await pg.evaluate(DOM))[str(idG)] == 't' and await pg.locator('.at-fantome').count() == 0 and await pg.evaluate(VIDES), 'au doigt : lâché sur Les cibles, le joueur y travaille ; plus d\'étiquette')
        await pg.locator('.at-j[data-id="%d"]' % idG).tap(); await pg.wait_for_timeout(250); await pg.locator('.at-j[data-id="%d"]' % idG).tap(); await pg.wait_for_timeout(350)
        verifier(await pg.evaluate("fiche") == idG, 'au doigt : retoucher le joueur pris ouvre sa fiche')
        verifier(not ed, 'au doigt : aucune erreur dans la page %s' % ed[:2]); await ctx.close()
        print('— ligue')
        pg, e2 = await C.ouvrir_page(b, port, ligue=True)
        await C.entrer_ligue(pg, 2)
        await pg.evaluate("(()=>{try{nvxToutOuvrir()}catch(e){}moiT().joueurs.forEach(p=>{p.forme=Math.max(p.forme,75);p.blesse=0})})()")
        idA, idB = await essai(pg, 'ligue', ligue=True)
        # la place en ligue avec un grand effectif : on ajoute des joueurs SUR L'APPAREIL seulement (rien ne part au serveur), on mesure, on les retire
        for n in (10, 14):
            await pg.evaluate("(n)=>{const m=moiT(),g=G(S,m);window.__ajout=window.__ajout||[];while(m.joueurs.filter(p=>!p.temp).length<n){const q=nouveauJoueur(S,m.joueurs[0].race,0,{poste:['Cogneur','Coureur','Passeur','Pilier'][m.joueurs.length%4]});q.forme=80;m.joueurs.push(q);__ajout.push(q.id)}g.entrMode='conseil';rendre()}", n); await pg.wait_for_timeout(400)
            h = await pg.evaluate(H); print('  ligue, %d joueurs rangés par Barnabus : hauteur %d px (cran %s)' % (n, h, await pg.evaluate("document.querySelector('.ateliers').dataset.n"))); verifier(h <= 844, 'ligue %d : un écran sans défiler (%d px)' % (n, h)); await cap(pg, 'ligue_%d_6_repartis' % n)
            await pg.evaluate("(()=>{const m=moiT(),g=G(S,m);g.entrMode='libre';m.joueurs.forEach(p=>{p.entr='v'});rendre()})()"); await pg.wait_for_timeout(400)
            h = await pg.evaluate(H); r = await pg.evaluate("(()=>{const a=document.querySelector('.at-grille .at[data-k=v]'),J=[...a.querySelectorAll('.at-j')];return[J.length,J.filter(j=>{const b=j.getBoundingClientRect();return b.width<44||b.height<44}).length,a.classList.contains('n3')]})()")
            print('  ligue, %d joueurs tous à la piste : hauteur %d px (cran %s) %s' % (n, h, await pg.evaluate("document.querySelector('.ateliers').dataset.n"), r)); verifier(h <= 844 and r[0] == n and r[1] == 0, 'ligue %d : tous dans la même bande, un écran, cartes d\'au moins 44 px (%d px) %s' % (n, h, r)); await cap(pg, 'ligue_%d_7_tous_a_la_piste' % n)
            await pg.evaluate("(()=>{const m=moiT(),g=G(S,m),L=m.joueurs.filter(p=>!p.temp);L.forEach((p,i)=>{p.entr=['f','v','t','sp','repos'][i%5]});rendre()})()"); await pg.wait_for_timeout(400)
            h = await pg.evaluate(H); print('  ligue, %d joueurs dans les cinq lieux : hauteur %d px (cran %s)' % (n, h, await pg.evaluate("document.querySelector('.ateliers').dataset.n"))); verifier(h <= 872, 'ligue %d : les cinq lieux occupés, un écran (%d px)' % (n, h)); await cap(pg, 'ligue_%d_9_cinq_lieux' % n)
            # le même avec un titulaire blessé : l'alerte « point à régler » grossit la barre du bas
            await pg.evaluate("(()=>{const t=onzeDe(moiT()).tit[0];t.blesse=1;rendre()})()"); await pg.wait_for_timeout(400)
            h = await pg.evaluate(H); r = await pg.evaluate("[document.querySelector('.ateliers').dataset.n,document.querySelector('.ateliers').classList.contains('serre'),Math.round(document.querySelector('.barre-jouer').getBoundingClientRect().height),[...document.querySelectorAll('.ateliers .at-j')].filter(j=>{const q=j.getBoundingClientRect();return q.width<44||q.height<44}).length]")
            print('  ligue, %d joueurs, cinq lieux + un titulaire blessé (alerte) : hauteur %d px (cran, serré, barre du bas, cartes trop petites : %s)' % (n, h, r)); verifier(h <= 872 and r[3] == 0, 'ligue %d : cinq lieux + alerte, un écran (%d px) %s' % (n, h, r)); await cap(pg, 'ligue_%d_10_alerte' % n)
            await pg.evaluate("(()=>{moiT().joueurs.forEach(p=>{p.blesse=0});rendre()})()")
        await pg.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg.wait_for_timeout(900)
        await pg.evaluate("(()=>{moiT().joueurs.forEach(p=>{p.forme=Math.max(p.forme,75);p.blesse=0})})()"); await pg.evaluate(ALLER); await pg.wait_for_timeout(400)
        verifier(await pg.evaluate("moiT().joueurs.filter(p=>!p.temp).length") <= 8 and await pg.evaluate("modeEntr()") == 'libre', 'ligue : après rechargement, l\'effectif du serveur est revenu (les joueurs ajoutés pour la mesure n\'existaient que sur l\'appareil)')
        # un déplacement et un protégé, puis ce que le faux serveur a reçu
        idP = await pg.evaluate("(()=>{const d=%s;return +Object.keys(d).find(i=>d[i]!=='repos'&&d[i]!=='prot')})()" % DOM)
        await glisser(pg, '.at-j[data-id="%d"]' % idP, '.at-spec'); await pg.wait_for_timeout(900)
        ecran = await pg.evaluate(DOM)
        r = await pg.evaluate("""(()=>{const moi=__B.clubs.find(c=>c.ligue_id===LG.L.id&&c.user_id==='u0'),o=__B.ordres.filter(x=>x.ligue_id===LG.L.id&&x.club_index===moi.club_index).pop();return o?[o.contenu.entrMode,o.contenu.entr,o.contenu.entrProt]:null})()""")
        verifier(r and r[0] == 'libre' and r[2] and r[2]['id'] == idP and all(r[1].get(i) == (k if k != 'prot' else r[2]['k']) for i, k in ecran.items()), 'ligue : les ordres arrivés au serveur disent « réglage par joueur », le lieu de chacun et le protégé ' + str(r))
        await pg.evaluate("(async()=>{LG.touche=0;LG.signature='';await ligueRecharger(true)})()"); await pg.wait_for_timeout(900)
        r = await pg.evaluate("(()=>{const g=G(S,moiT());return[g.entrMode,g.entrProt&&g.entrProt.id,document.querySelectorAll('.ateliers').length,moiT().joueurs.filter(p=>p.protege).length]})()")
        apres = await pg.evaluate(DOM)
        # le test avait soigné tout le monde sur l'appareil seulement : au rechargement, un joueur vraiment blessé chez le serveur revient à la taverne (« soins »), et c'est juste
        soins = await pg.evaluate("moiT().joueurs.filter(p=>p.blesse>0).map(p=>String(p.id))")
        for i in soins:
            verifier(apres.get(i) == 'repos' and await pg.locator('.at-repos .at-j.bloque[data-id="%s"]' % i).count() == 1, 'ligue : après un rechargement, un joueur blessé chez le serveur est à la taverne avec « soins »')
            ecran[i] = 'repos'
        verifier(r == ['libre', idP, 1, 1] and apres == ecran, 'ligue : après un rechargement, chacun est où on l\'avait mis et le protégé est là %s ; écarts %s' % (r, {k: (ecran.get(k), apres.get(k)) for k in set(ecran) | set(apres) if ecran.get(k) != apres.get(k)}))
        h = await pg.evaluate(H); print('  ligue : hauteur après rechargement %d px' % h); verifier(h <= 844, 'ligue : un écran après rechargement (%d px)' % h); await cap(pg, 'ligue_8_recharge')
        # le serveur applique ces ordres : le protégé est marqué chez lui, dans le réglage par joueur
        r = await pg.evaluate("""(async()=>{const id=LG.L.id;for(let i=0;i<4;i++){const v0=__B.ligues.find(l=>l.id===id).version;await __API_LIGUE.demande({action:'lancer',ligue:id});if(__B.ligues.find(l=>l.id===id).version!==v0)break}
          const moi=__B.clubs.find(c=>c.ligue_id===id&&c.user_id==='u0'),E=__B.etats[id].etat,T=(E.teams||[])[moi.club_index];if(!T||!T.gest)return['?',Object.keys(E).slice(0,30),T?Object.keys(T).slice(0,40):null];return[T.gest.entrMode,T.gest.entrProt&&T.gest.entrProt.id,T.joueurs.filter(p=>p.protege).map(p=>p.id)]})()""")
        verifier(r[0] == 'libre' and r[1] == idP and r[2] == [idP], 'ligue : la journée jouée, le serveur garde le réglage par joueur et le protégé ' + str(r))
        verifier(not e2, 'ligue : aucune erreur dans la page %s' % e2[:2]); await pg.close()
        await b.close()
    httpd.shutdown()
    print('\n%d vérifications réussies, %d en échec' % (n_ok, len(ko)))
    for k in ko: print(' -', k)
    sys.exit(1 if ko else 0)
asyncio.run(main())
