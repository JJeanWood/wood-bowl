'use strict';
/* LABO : l'attractivité du club */
function blocAttractivite(T){
  const a=attractivite(S,T);
  return'<section class="bloc"><h2>Attractivité du club <small>'+a.score+' sur 100</small></h2><div class="panneau"><div class="ferveur"><i style="width:'+a.score+'%"></i></div>'
    +'<p class="note" style="margin:0 0 6px">Un club attractif a plus de <b>choix</b>, pas de meilleurs candidats : '+(a.palier===2?'<b>2 candidats de plus</b> au marché chaque journée, et 5 candidats par poste d\'encadrement à l\'intersaison.':a.palier===1?'<b>1 candidat de plus</b> au marché chaque journée, et 4 candidats par poste d\'encadrement à l\'intersaison. Palier suivant à 60.':'aucun bonus pour l\'instant. Premier palier à 32, second à 60.')+'</p>'
    +'<ul class="note" style="margin:0;padding-left:18px">'+a.detail.map(d=>'<li>'+d[0]+' : <b>'+d[1]+'</b> sur '+d[2]+'</li>').join('')+'</ul>'
    +'<p class="note" style="margin:6px 0 0">Le classement n\'y compte pas. À l\'inverse, un club de la seconde moitié du tableau voit parfois se présenter un jeune prometteur qui veut du temps de jeu.</p></div></section>';
}
/* LABO (15/12) : l'onglet Club en trois sous-onglets (Caisse, Encadrement, Le club) ; les options passent dans la roue dentée ⚙ en haut.
   Règle : un choix déjà fait tient en une ligne ; les explications passent derrière un « ? ». */
let clubOuv=null;
const qm=t=>'<span class="qm"'+aide(t)+'>?</span>';
function vueClubEssai(){const moi=moiT();
  if(sous.club==='options')return'<section class="bloc"><h2>Réglages</h2></section>'+optionsClubHTML();
  if(UN_ECRAN)return ueClub(moi);
  const tabs=[['caisse','Caisse',(!S.sponsor&&S.offresSponsor&&S.offresSponsor.length)?'!':''],['staff','Encadrement',nouveauL('staff')?'★':ROLE_IDS.some(r=>!moi.staff[r])?'!':''],['club','Le club']].filter(t=>t[0]!=='staff'||(ouvertL('staff')&&notionVue('staff')));
  if(!tabs.some(t=>t[0]===sous.club))sous.club='caisse';
  const h=barreSous('club',tabs);
  return h+(sous.club==='caisse'?ongletCaisse(moi):sous.club==='staff'?ongletStaff(moi):ongletLeClub(moi));
}
function ongletCaisse(moi){const pr=previsionParMatch(S),sp=sponsorDe(S.sponsor);
  const lig=(l,v)=>'<tr><td>'+l+'</td><td class="'+(v>0?'pos':v<0?'neg':'')+'">'+(v>0?'+':'')+v+' po</td></tr>';
  let h='<section class="bloc"><div class="panneau caisse-g"><div class="cg-l"><span class="t">'+glo('Caisse')+'</span><b class="num'+(moi.or<0?' dette':'')+'">'+moi.or+' po</b><span class="cg-s '+(pr.solde>=0?'fp-v':'fp-r')+'">'+(pr.solde>0?'+':'')+pr.solde+' po par match</span></div>'+courbe()
    +(moi.or<0?'<div class="alerte-bloc" style="margin-top:8px"><b>Huissiers.</b> Caisse négative : plus de recrutement payant, d\'embauche ni de pot-de-vin. Sous '+DETTE_MAX+' po, ils vendent un joueur.</div>':'')
    +'<details class="regles"><summary>D\'où vient l\'argent</summary><table class="prev"><tbody>'+lig('Billetterie (selon la ferveur)',pr.billetterie)+lig('Droits de retransmission',pr.tv)+(pr.buvette?lig('Buvette',pr.buvette):'')+lig('Sponsor, part fixe',pr.sponsor)+(pr.pret?lig('Remboursement du prêt',pr.pret):'')+lig('Salaires des joueurs'+(paieDe(moiT()).aide?' (la ligue en paie '+paieDe(moiT()).aide+' po)':''),pr.salaires)+lig('Salaires de l\'encadrement',pr.staff)+'<tr class="total"><td>Solde par match, hors primes</td><td class="'+(pr.solde>=0?'pos':'neg')+'">'+(pr.solde>0?'+':'')+pr.solde+' po</td></tr></tbody></table><p class="note">En plus : victoire +10, nul +4, 2 po par but, primes du sponsor. Fin de saison : '+PRIX_FIN.join(', ')+' po selon le rang. Un joueur qui progresse demandera plus à l\'intersaison.</p></details></div></section>';
  /* le prêt : seulement quand il sert */
  if(normPret(moi))h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Prêt de la ligue</b> : encore '+moi.pret.po+' po à rendre, '+PRET.parVictoire+' po par victoire.</span></div></section>';
  else if(pretPossible(S,moi)&&moi.or<20)h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Caisse basse ?</b> La ligue avance '+PRET.montant+' po, sans intérêts '+qm('Vous remboursez '+PRET.parVictoire+' po après chaque victoire, rien après un nul ou une défaite. Un prêt par saison.')+'</span><button class="discret or" data-act="banque">Emprunter</button></div></section>';
  /* le sponsor : 4 tuiles, puis une ligne */
  if(sp){const gd=G(S,moi),dd=gd.defi&&DEFIS.find(x=>x.k===gd.defi.k);
    h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Sponsor</b> : '+(sp.ico?sp.ico+' ':'')+esc(sp.nom)+' '+qm(sp.desc)+'<br><small class="note">'+(dd?'Défi : '+esc(dd.t)+' (+'+dd.prime+' po)':'Un défi arrive après le prochain match')+'</small></span></div></section>'}
  else if(S.offresSponsor&&S.offresSponsor.length)h+='<section class="bloc"><h2>Choisissez un sponsor <small>pour la saison</small></h2><div class="tuiles">'+S.offresSponsor.map(id=>{const s=sponsorDe(id);return'<div class="tuile"><span class="tu-i">'+(s.ico||'◆')+'</span><b>'+esc(s.nom)+'</b><span class="tu-c">'+esc(s.court||s.desc)+' '+qm(s.desc)+'</span><button class="discret or" data-act="sponsor" data-v="'+id+'">Signer</button></div>'}).join('')+'</div></section>';
  /* ferveur et attractivité : deux jauges */
  const a=attractivite(S,moi),pal=a.palier===0?32:a.palier===1?60:null;
  if(notionVue('stade'))h+='<section class="bloc"><div class="panneau jauges-c">'
    +'<div class="jc"><span class="jc-t">Ferveur du public '+qm('Monte avec les victoires (+3), les gros scores et les drames ; baisse avec les défaites (−2) et les scandales. Chaque point rapporte environ 0,3 po par match à domicile.')+'</span><div class="ferveur"><i style="width:'+moi.pop+'%"></i></div><b>'+moi.pop+'</b></div>'
    +'<div class="jc"><span class="jc-t">Attractivité '+qm('Un club attractif a plus de choix au marché (1 puis 2 candidats de plus) et pour l\'encadrement. Paliers à 32 et 60. Elle vient de : '+a.detail.map(d=>d[0].toLowerCase()+' '+d[1]+'/'+d[2]).join(', ')+'.')+'</span><div class="ferveur"><i style="width:'+a.score+'%"></i></div><b>'+a.score+'</b></div>'
    +(pal&&pal-a.score<=8?'<p class="note" style="margin:4px 0 0">Plus que '+(pal-a.score)+' points d\'attractivité pour un candidat de plus au marché.</p>':'')+'</div></section>';
  return h}
function ongletStaff(moi){
  return'<section class="bloc"><div class="panneau staff-c">'+ROLE_IDS.map(r=>{const cur=moi.staff[r],cand=S.candidats[r]||[],ouv=clubOuv===r||(!cur&&clubOuv===null&&r===ROLE_IDS.find(x=>!moi.staff[x]));
    let x='<div class="sc-r"><div class="sc-l"><span class="sc-t">'+ROLES[r].nom+' '+qm(POURQUOI_STAFF[r])+'</span>'
      +(cur?'<span><b>'+esc(cur.nom)+'</b> <span class="niv niv'+cur.niv+'">'+NIV[cur.niv]+'</span> <small class="note">'+cur.sal+' po/match</small></span><small class="note"'+aide(effetStaff(r,cur.niv))+'>'+effetSimple(r,cur.niv)+'</small>':'<span class="fp-r">Poste vacant</span><small class="note">'+(r==='prep'?'Moins de progrès, aucun soin.':r==='chin'?'Peu de joueurs au marché, notes floues.':'Pas de rapport d\'avant-match.')+'</small>')+'</div>'
      +'<div class="sc-b">'+(cand.length?'<button class="discret'+(cur?'':' or')+'" data-act="clubOuv" data-v="'+r+'" aria-expanded="'+ouv+'">'+(cur?'Changer':'Embaucher')+'</button>':'')+(cur?'<button class="lien petit" data-act="licencier" data-v="'+r+'">Renvoyer</button>':'')+'</div></div>';
    if(ouv&&cand.length)x+='<div class="sc-cands">'+cand.map((c,k)=>'<div class="sc-c"><span class="niv niv'+c.niv+'">'+NIV[c.niv]+'</span><b>'+esc(c.nom)+'</b><small'+aide(effetStaff(r,c.niv))+'>'+effetSimple(r,c.niv)+'</small><span class="sc-p">'+c.prime+' po<small>puis '+c.sal+'/match</small></span><button class="discret or" data-act="embaucher" data-v="'+r+'" data-id="'+k+'"'+(moi.or<c.prime||huissiers(S)?' disabled':'')+'>'+(cur?'Remplacer':'Prendre')+'</button></div>').join('')+'</div>';
    return x}).join('')+'<p class="note" style="margin:8px 0 0">Nouveaux candidats à chaque intersaison.</p></div></section>'}
/* 18/12 (étape 5) : ce que chaque installation a rapporté cette saison, et le délai de remboursement du niveau suivant */
function infraLigne(k,moi){if(typeof infraBilan!=='function')return'';let b=null;try{b=infraBilan(S,moi||moiT()).find(x=>x.k===k)}catch(e){return''}if(!b)return'';
  let t='';if(b.niv)t+='Cette saison : '+b.saison+'.'+(b.rembourse!==null?(b.rembourse>=100?' Déjà remboursée.':' Remboursée à '+b.rembourse+' %.'):'');
  if(b.prochain)t+=' '+(b.prochain.matchs?'Remboursé en ~'+pl(b.prochain.matchs,'match')+' (+'+String(b.prochain.parMatch).replace('.',',')+' po/match).':b.prochain.parSaison?'~+'+String(b.prochain.parSaison).replace('.',',')+' '+b.prochain.unite+' par saison.':'');
  return t.trim()?'<small class="st-rap">'+esc(t.trim())+'</small>':''}
/* 18/12 (ergonomie, étape 4) : le registre des pronostics de la gazette (moteur : noterProno, registreAgr). Utilisé par Club → Le club (le mien)
   et par l'onglet Commissaire de la ligue (tous les amis). */
const RES_MOT={v:'victoire',n:'nul',d:'défaite'};
/* ---------- 21/12 (Juju) : les STYLES des plans (spécialisations, moteur : SPE_K, STYLE, specialiser) ----------
   Une carte « Choisissez votre style » (plateau des plans et Club › Mon répertoire) quand une couleur atteint 40 puis 80 de maîtrise ;
   dans le répertoire, les styles de chaque couleur et le stage tactique pour en changer. Tout est privé (mon club seulement). */
const nomCoulSpe=c=>TACTIQUES[c]?TACTIQUES[c].nom:c;
function stylesTexte(T,k){if(typeof speDe!=='function')return'';const L=speDe(T,k);return L.length?L.map(x=>STYLE[x].nom).join(' · '):''}
function speOptHTML(c,t,id,cur,o){const s=STYLE[id],on=cur===id;return'<button class="spe-o'+(on?' on':'')+'" data-act="speChoix" data-v="'+c+'|'+t+'|'+id+'"'+(on?' aria-pressed="true" disabled':'')+'><b>'+esc(s.nom)+(on?' <small>(votre évolution)</small>':'')+'</b><span class="spe-p">+ '+esc(s.plus)+'</span><span class="spe-m">− '+esc(s.moins)+'</span>'+(o&&o.prix&&!on?'<span class="spe-px">'+o.prix+' po</span>':'')+'</button>'}
/* la carte du choix en attente (la première) ; tout = toutes les cartes */
function speCarteHTML(T,tout,ouvert){if(typeof spePendantes!=='function'||!SPE_K.on||!T||!nvxOuvert('styles'))return'';const P=spePendantes(T);if(!P.length)return'';
  return(tout?P:P.slice(0,1)).map(x=>{const C=couleurDisque(x.c),cur=((T.strat.spe||{})[x.c]||[]);
    const ouv=ouvert||speOuv===x.c+x.t;return'<div class="spe-carte'+(ouv?' open':'')+'" data-spe="'+x.c+x.t+'" style="--dc:'+C.c+';--df:'+C.f+'">'+(ouvert?'<div class="spe-t">':'<button class="spe-t" data-act="speOuvre" data-v="'+x.c+x.t+'" aria-expanded="'+ouv+'">')+'<span class="dq-r spe-d">'+embDisque(x.c,36)+'</span><span><b>Choisissez son évolution</b><small>« '+esc(nomCoulSpe(x.c))+' » au palier '+MAIT_NOMS[palierM(x.m)]+' : '+(x.t===1?'première':'seconde')+' évolution à choisir</small></span>'+(ouvert?'</div>':'<i class="spe-ch" aria-hidden="true">›</i></button>')+(ouv?''
      +'<p class="note spe-exp">'+(x.t===2&&cur[0]?'Après « '+esc(STYLE[cur[0]].nom)+' », une seconde évolution. ':'')+'Elle ne vaut que pour cette stratégie'+(estVariante(x.c)||SCHEMAS[x.c]?'':' (chaque variante a le sien)')+' et n\'agit que pendant le match. Gratuite ; en changer plus tard coûtera un stage tactique.</p>'
      +'<div class="spe-os">'+SPE_TOURS[couleurSpe(x.c)][x.t-1].map(id=>speOptHTML(x.c,x.t,id,null)).join('')+'</div>'+(P.length>1&&!tout?'<p class="note">Et '+pl(P.length-1,'autre stratégie','autres stratégies')+' prête'+(P.length>2?'s':'')+' à évoluer, juste après celle-ci.</p>':''):'')+'</div>'}).join('')}
let speOuv=null; /* la carte ouverte sur le plateau */
/* dans le répertoire : les styles de chaque couleur, et le stage tactique */
function speRepHTML(T){if(typeof SPE_K==='undefined'||!SPE_K.on||!T||!T.strat)return'';const sp=T.strat.spe||{},prix=prixStage(S,T);
  const L=Object.keys(sp).filter(c=>TACTIQUES[c]&&couleurSpe(c)&&(sp[c]||[]).length);if(!L.length)return''; /* 21/12 (13h07) : par stratégie */
  return'<div class="spe-rep"><p class="note"><b>Changer d\'évolution</b> : stage tactique, <b>'+prix+' po</b> (plus cher si vous changez souvent), et la maîtrise de cette stratégie baisse un peu.</p>'+L.map(c=>{const s=sp[c],C=couleurDisque(c);
    return'<details class="regles spe-l" style="--dc:'+C.c+';--df:'+C.f+'"><summary><span class="dq-r spe-d">'+embDisque(c,22)+'</span><b>'+esc(nomCoulSpe(c))+'</b> : '+s.map(x=>esc(STYLE[x].nom)).join(' · ')+'</summary>'
      +[1,2].filter(t=>s[t-1]).map(t=>'<p class="spe-tour">'+(t===1?'Première':'Seconde')+' évolution</p><div class="spe-os">'+SPE_TOURS[couleurSpe(c)][t-1].map(id=>speOptHTML(c,t,id,s[t-1],{prix})).join('')+'</div>').join('')+'</details>'}).join('')+'</div>'}
/* le choix (gratuit) ou le stage tactique (payant), confirmé puis envoyé (au serveur en ligue) */
function speChoix(v){const[c,t0,id]=String(v||'').split('|'),t=+t0,moi=moiT();if(!STYLE[id]||!moi)return;const cur=(((moi.strat||{}).spe||{})[c]||[])[t-1],prix=prixStage(S,moi),s=STYLE[id];
  const txt=(cur?'Stage tactique : '+prix+' po. « '+nomCoulSpe(c)+' » passe de « '+STYLE[cur].nom+' » à « '+s.nom+' », et sa maîtrise baisse un peu le temps de réapprendre.':'« '+nomCoulSpe(c)+' » jouera en « '+s.nom+' ». C\'est gratuit ; en changer plus tard coûtera un stage tactique.')+'<br><br>+ '+esc(s.plus)+'<br>− '+esc(s.moins);
  demander(cur?'Stage tactique ?':'Choisir « '+s.nom+' » ?',txt,cur?'Payer '+prix+' po':'Choisir cette évolution',()=>{
    if(S.enLigue&&window.LigueSolo){LigueSolo.geste({k:'specialiser',c,t,id},(r,ok)=>{if(ok){Son.jouer(cur?'piece':'enclenche');if(r.msg)informer(cur?'Stage tactique':'Nouvelle évolution',esc(r.msg))}});return}
    const r=specialiser(S,moi,c,t,id);if(r.erreur){informer('Impossible',esc(r.erreur),'refus');return}Son.jouer(cur?'piece':'enclenche');informer(cur?'Stage tactique':'Nouvelle évolution',esc(r.msg));sauver();rendre()})}
/* 21/12 : « Mon répertoire » : mes plans les plus maîtrisés (privé) */
/* 30/12 (Juju : « un historique des plans qui ont marché, très intéressant ») : mes plans de départ, avec leurs résultats, et contre quel plan (visible APRÈS le match, comme partout) */
function histPlansHTML(){const H=(S.histCal||S.hist||[]).filter(h=>h.o&&(h.d===0||h.e===0)&&!(S.histCal&&!h.o));if(!H.length)return'';const P={},nomP=t=>TACTIQUES[t]?TACTIQUES[t].nom:'plan inconnu',L=H.map(h=>{const k=h.d===0?0:1,a=h.sc[k],b=h.sc[1-k],r=a>b?'v':a<b?'d':'n',A=S.teams[k?h.d:h.e];return{t:h.o[k].t||'equilibre',x:h.o[1-k].t||'equilibre',a,b,r,adv:A?A.court:'?',s:h.s,j:h.j}});
  L.forEach(m=>{const q=P[m.t]=P[m.t]||{v:0,n:0,d:0,L:[]};q[m.r]++;q.L.unshift(m)});
  const T=Object.entries(P).sort(([,a],[,b])=>(b.v+b.n+b.d)-(a.v+a.n+a.d));
  return'<details class="regles club-pli"><summary>Mes plans, match par match <small>'+pl(L.length,'match','matchs')+'</small></summary><div class="hp">'+T.map(([t,q])=>{const n=q.v+q.n+q.d,C=couleurDisque(t);return'<details class="hp-p"><summary><span class="dq-r rep-d" style="--dc:'+C.c+';--df:'+C.f+'">'+(TACTIQUES[t]?embDisque(t,20):'')+'</span><b>'+esc(nomP(t))+'</b><span class="hp-r"><i class="v">'+q.v+' V</i> <i>'+q.n+' N</i> <i class="d">'+q.d+' D</i></span></summary><ul>'+q.L.slice(0,12).map(m=>'<li class="'+m.r+'"><b>'+m.a+'–'+m.b+'</b> contre '+esc(m.adv)+', qui jouait '+esc(nomP(m.x))+' <small>S'+m.s+' J'+(m.j+1)+'</small></li>').join('')+(n>12?'<li><small>et '+pl(n-12,'match','matchs')+' plus '+(n-12>1?'anciens':'ancien')+'</small></li>':'')+'</ul></details>'}).join('')+'<p class="note">Le plan compté est celui du coup d\'envoi, sur cette saison et la précédente.</p></div></details>'}
function repertoireHTML(T){if(typeof MAITRISE_K==='undefined'||!MAITRISE_K.on||!T)return'';const L=repertoire(T,6).filter(r=>r.m>0),top=L.filter(r=>palierM(r.m)>=2).length;
  const titre=top>=3?'Trois stratégies Maîtrisées : variez sans rien perdre.':top===2?'Deux stratégies Maîtrisées : une troisième vous rendrait imprévisible.':top===1?'Une stratégie Maîtrisée : rodez-en une ou deux autres.':L.length?'Rien de Maîtrisé pour l\'instant : rejouez souvent les mêmes plans.':'Tout est au Brouillon : un plan progresse à chaque match officiel.'; /* 25/12 : une ligne, le détail au toucher (MAIT_AIDE) */
  const XPP=(T.strat&&T.strat.xpPlan)||{},sousL=f=>EVOLUTIONS_EN_PAUSE?'':Object.keys(XPP).filter(k=>XPP[k]>0&&TACTIQUES[k]&&estVariante(k)&&FAMILLE_V[k]===f).sort((a,b)=>XPP[b]-XPP[a]).map(k=>{const C=couleurDisque(k),m=pctPlan(T,k);
    return'<div class="rep-l rep-sous" style="--dc:'+C.c+';--df:'+C.f+'"><span class="dq-r rep-d">'+embDisque(k,18)+'</span><span class="rep-n"><b>'+esc(TACTIQUES[k].nom)+'</b><small>variante · '+MAIT_NOMS[palierM(m)]+' (sa propre maîtrise, pour ses évolutions)'+(stylesTexte(T,k)?' · évolution : '+esc(stylesTexte(T,k)):'')+aChoisir(k)+'</small></span><span class="rep-j">'+jaugeMait(m)+'</span></div>'}).join(''); /* 21/12 (13h07) : chaque variante jouée, sa propre maîtrise et son style */
  const P0=typeof spePendantes==='function'&&SPE_K.on&&nvxOuvert('styles')?spePendantes(T):[],aChoisir=k=>{const x=P0.find(y=>y.c===k);return x?' · <button class="lien petit" data-act="speVoir" data-v="'+x.c+x.t+'">'+(x.t===1?'évolution':'seconde évolution')+' à choisir ›</button>':''}; /* 21/12 (lisibilité, proposition 5) */
  const ligne=r=>{const C=couleurDisque(r.k),t=TACTIQUES[r.k],n=palierDe(T,r.k);return'<div class="rep-l" style="--dc:'+C.c+';--df:'+C.f+'"><span class="dq-r rep-d">'+embDisque(r.k,24)+'</span><span class="rep-n"><b>'+esc(t.nom)+'</b><small>'+MAIT_NOMS[n]+(stylesTexte(T,r.k)?' · évolution : '+esc(stylesTexte(T,r.k)):'')+aChoisir(r.k)+'</small></span><span class="rep-j">'+jaugeMait(r.m)+'</span></div>'+sousL(r.k)};
  return'<section class="bloc"><h2>Mon répertoire</h2><div class="panneau rep"><p class="note"'+aide(MAIT_AIDE)+'>'+titre+'</p><div class="rep-g">'+L.map(ligne).join('')+'</div>'+speRepHTML(T)+histPlansHTML()+'</div></section>'}
function registreHTML(A,derniers,o){o=o||{};if(!A||!A.n)return'<p class="note">Aucun match noté pour l\'instant : le registre se remplit à chaque match officiel joué'+(o.ligue?' par un ami':'')+'.</p>';
  const pc=(a,b)=>b?Math.round(a/b*100):0;
  const table=(T,k,lib)=>{const R=T.filter(t=>t.n);if(!R.length)return'';return'<table class="registre"><thead><tr><th>Annoncé ('+lib+')</th><th>Réel</th></tr></thead><tbody>'+R.map(t=>{const att=Math.round(t.somme/t.n),re=pc(t.ok,t.n),ec=Math.abs(re-att),peu=t.n<8;
      return'<tr><td>'+t.a+'–'+Math.min(100,t.b)+' % <small>(en moyenne '+att+' %)</small></td><td><b>'+t.ok+' sur '+t.n+'</b> ('+re+' %)'+(peu?' <small>peu de matchs</small>':ec<=12?' <span class="fp-v">✓</span>':'')+'</td></tr>'}).join('')+'</tbody></table>'};
  let h='<p class="reg-exp"><b>Comment lire un pourcentage ?</b> « 70 % de victoire » ne veut pas dire « on va gagner » : sur 10 matchs annoncés à 70 %, on en gagne <b>environ 7</b>, et les 3 autres finissent en nul ou en défaite. Il faut donc beaucoup de matchs pour juger : sur 5 matchs, un écart de 20 points est encore du hasard ; sur 30 matchs, la case doit tomber à une dizaine de points près.</p>';
  h+='<p class="reg-sum">'+pl(A.n,'match noté','matchs notés')+' · annoncé en moyenne : <b>'+A.annonce.v+' %</b> de victoire, '+A.annonce.n+' % de nul, '+A.annonce.d+' % de défaite · réel : <b>'+A.reel.v+' %</b>, '+A.reel.n+' %, '+A.reel.d+' %.'+(A.favori&&A.favori.n?' Le favori annoncé (50 % ou plus) a gagné <b>'+A.favori.ok+' fois sur '+A.favori.n+'</b> ('+pc(A.favori.ok,A.favori.n)+' %).':'')+'</p>';
  h+=table(A.v,'v','victoire')+'<details class="regles reg-plus"><summary>Les nuls et les défaites</summary>'+table(A.n_,'n','nul')+table(A.d,'d','défaite')+'</details>';
  const D=(derniers||[]).slice(-15).reverse();
  if(D.length)h+='<p class="reg-t"><b>'+(o.ligue?'Les 15 derniers matchs de la ligue':'Vos 15 derniers matchs')+'</b> : annoncé (victoire / nul / défaite) → résultat</p><ul class="reg-der">'+D.map(e=>{const fav=e.v>=50?'v':e.d>=50?'d':null;
      return'<li><span>'+(o.ligue&&e.cl?'<b>'+esc(e.cl)+'</b> ':'')+'S'+e.s+' J'+e.j+(e.a?' · '+(o.ligue?'contre ':'contre ')+esc(e.a):'')+'</span><span class="reg-p">'+e.v+' / '+e.n+' / '+e.d+' %</span><span class="reg-r '+e.r+'">'+RES_MOT[e.r]+(e.sc?' '+e.sc[0]+'-'+e.sc[1]:'')+(fav?(fav===e.r?' · le favori':' · surprise'):'')+'</span></li>'}).join('')+'</ul>';
  return h}
function ongletLeClub(moi){
  let h=(moi.medTraine&&moi.medTraine.length?'<p class="note">'+moi.medTraine.map(x=>'🐌 Médaille du Traînaillon (saison '+x+')').join(' · ')+'</p>':'')+(notionVue('stade')?'':'<!--stade-->')+'<section class="bloc"><h2>Le stade <small>travaux définitifs</small></h2><div class="panneau stade-c">'+STADE_IDS.map(k=>{const B=STADE[k],n=nivStade(moi,k);
    return'<div class="st-r"><div class="niveaux">'+B.niv.map((_,x)=>'<i class="'+(x<=n?'ok':'')+'"></i>').join('')+'</div><div class="st-c"><b>'+B.nom+' <span class="niv niv'+Math.min(4,n+1)+'">'+esc(B.niv[n])+'</span> '+qm('Aujourd\'hui ('+B.niv[n]+') : '+B.effet(n)+(n<B.cout.length?' Ensuite ('+B.niv[n+1]+') : '+B.effet(n+1):' Niveau maximum.'))+'</b>'+(n<B.cout.length?'<small class="st-n">Ensuite : '+esc(B.effet(n+1))+'</small>':'<small>'+esc(B.effet(n))+'</small>')+infraLigne(k,moi)+'</div>' /* 25/12 : une ligne « ensuite », le reste derrière « ? » */
      +(n<B.niv.length-1?'<button class="discret or" data-act="stade" data-v="'+k+'"'+(moi.or<B.cout[n]||huissiers(S)?' disabled':'')+'>'+B.cout[n]+' po</button>':'<span class="note">max</span>')+'</div>'}).join('')+'</div></section>';
  if(!notionVue('stade'))h=h.replace(/<!--stade-->[\s\S]*$/,'');
  const pli=(k,t,c)=>c?'<details class="regles club-pli"'+(clubOuv===k?' open':'')+'><summary>'+t+'</summary>'+c.replace(/<h2>[\s\S]*?<\/h2>/,'')+'</details>':'';
  const AL=albumDe(moi),VG=vignettesAlbum(AL);
  h+=repertoireHTML(moi); /* 21/12 : mes plans les plus maîtrisés */
  {const L=S.reliques?reliquesDe(S,moi.id):[];if(L.length)h+='<section class="bloc"><h2>Vos reliques de Krom</h2><div class="panneau">'+piecesDonsHTML(L)+'<p class="note">Un club qui vous bat en match officiel vous prend la plus récente.</p></div></section>'}
  h+='<section class="bloc"><h2>Prestige et souvenirs</h2><div class="panneau souv"><div class="ligne-boutons"><button class="discret or" data-act="album">Album <small>'+VG.filter(v=>v.a).length+' / '+VG.length+'</small></button></div>'
    +pli('prestige','Le prestige : stade, statues, blason d\'or',blocPrestige(moi).replace(/^<section class="bloc">|<\/section>$/g,''))+pli('musee','Le musée',museeHTML())+pli('medailles','Médailles de manager',medaillesHTML())+pli('registre','Le registre des pronostics',(()=>{const L=registreDe(G(S,moi));return'<div class="registre-b">'+registreHTML(registreAgr(L),L)+'</div>'})())+(typeof rivalitesHTML==='function'?pli('rivalites','Rivalités',rivalitesHTML(moi,moi.id)):'')+(!S.multi&&!S.enLigue?pli('defi','Match amical contre un ami',vueDefi()+livreHTML()):'')+'</div></section>'; /* 31/12 : page raccourcie, le match amical est une ligne de plus */
  return h}
/* LABO 10/10 (t3) : « Le président s'impatiente » (moteur : PRESIDENT, presidentInvestit). Trois réglages, par club :
   - « Il prévient et propose » (par défaut) : il prévient, puis engage l'encadrement ou lance les travaux lui-même, mais une recrue n'arrive qu'avec votre accord ;
   - « Il investit seul » : il signe aussi la recrue sans demander (solo) ;
   - « Laissez-moi gérer la caisse » : il se tait (G(S,T).presNon). */
function modePres(){const g=G(S,moiT());return g.presNon?'non':g.presAuto?'auto':'conseil'}
function blocPresident(){const m=modePres(),lg=S.enLigue||S.multi;
  const O=[['conseil','Il prévient et propose',lg?'Il prévient, puis engage un meilleur encadrement ou lance les travaux du stade lui-même.':'Il engage et construit seul ; une recrue attend votre accord.']];
  if(!lg)O.push(['auto','Il investit seul','Il signe aussi la recrue sans vous demander.']);
  O.push(['non','Laissez-moi gérer la caisse','Il se tait. L\'argent qui dort reste à vous… et ne rapporte rien.']);
  return'<section class="bloc"><div class="panneau"><span class="t">Le président et la caisse</span><p class="note" style="margin:0 0 6px">Au-delà de '+PRESIDENT.seuil+' po qui dorment plusieurs journées, le président s\'impatiente (jamais sous '+PRESIDENT.garde+' po).</p><div class="modes-mus">'
    +O.map(([k,n,d])=>'<button data-act="presMode" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div></div></section>'}
/* dans « Cette semaine » : l'avertissement, la recrue proposée (bouton d'accord), ce qu'il vient de faire */
function lignesPresident(it){try{const T=moiT(),g=G(S,T);if(!g||g.presNon||S.phase!=='saison')return;
  const x=g.presProp,p=x&&x.s===S.saison&&!S.enLigue&&(S.marche||[]).find(q=>q.id===x.id);
  if(p){it('idee','<b>Le président</b> a repéré <b>'+esc(x.nom)+'</b> ('+esc(x.poste.toLowerCase())+', +'+x.gain+' au poste) pour '+x.prix+' po. « Un mot de vous et je signe ! »','<span class="ligne-boutons"><button class="discret or" data-act="acheter" data-id="'+p.id+'">D\'accord</button><button class="discret" data-act="presRefus">Non merci</button></span>');return}
  if(g.president&&g.president.s===S.saison&&g.president.j===(S.jour||0)){it('conseil','<b>Le président a investi</b> : '+esc(g.president.t.replace(/^.*? dans les caisses : /,'').replace(/ « Un club, ça se construit ! »$/,'')),'<button class="discret" data-act="reglages">Réglage</button>');return}
  if((g.presN||0)>=PRESIDENT.avertir&&T.or>PRESIDENT.seuil){const n=Math.max(1,PRESIDENT.agir-g.presN);it('conseil','<b>Le président s\'impatiente</b> : '+T.or+' po dorment en caisse. Sans dépense de votre part, il investira '+(n>1?'dans '+n+' journées':'après le prochain match')+(g.presAuto||S.enLigue?'.':' (une recrue : seulement avec votre accord).'),'<button class="discret" data-act="reglages">Réglage</button>')}}catch(e){}}
function optionsClubHTML(){let h='';
  h+='<section class="bloc"><div class="panneau"><span class="t">Son</span><div class="seg"><button data-act="son" data-v="musique" aria-pressed="'+Son.reg.musique+'">Musique</button><button data-act="son" data-v="sons" aria-pressed="'+Son.reg.sons+'">Bruitages</button></div>'+curseursSon()+'</div></section>';
  h+='<section class="bloc"><div class="panneau"><span class="t">Conseils de Barnabus</span><div class="seg"><button data-act="conseilsB" data-v="oui" aria-pressed="'+conseilsBarnabus2()+'">Oui</button><button data-act="conseilsB" data-v="non" aria-pressed="'+!conseilsBarnabus2()+'">Non</button></div><p class="note" style="margin:4px 0 0">Ses petites leçons, la première saison. Les alertes restent.</p></div></section>';
  {const d=(()=>{try{return localStorage.getItem('wb-chiffres')==='tous'}catch(e){return false}})();
   h+='<section class="bloc"><div class="panneau"><span class="t">Listes de joueurs</span><div class="seg"><button data-act="chiffres" data-v="simple" aria-pressed="'+!d+'">Simples</button><button data-act="chiffres" data-v="tous" aria-pressed="'+d+'">Détaillées</button></div><p class="note" style="margin:4px 0 0">Simples : note au poste, forme, état. Détaillées : aussi FOR, VIT, ADR, SPÉ et âge.</p>'
     +(decNot()?'<p class="note" style="margin:8px 0 4px">Saison découverte : '+pl(notionsCachees().length,'règle attend','règles attendent')+' son tour (elles jouent déjà, seul l\'affichage attend).</p><button class="discret" data-act="toutAfficher">Je connais : tout afficher</button>':'')+'</div></section>'}
  h+=blocPresident();
  h+='<section class="bloc"><div class="panneau"><span class="t">Taille du texte</span>'+blocTexte()+'</div></section>';
  {const bt=([k,n,d])=>'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeChoisi()===k)+'">'+n+'<small>'+d+'</small></button>',F=THEMES.filter(t=>t[0].startsWith('fete-')),N=THEMES.filter(t=>!t[0].startsWith('fete-')),enFete=themeChoisi().startsWith('fete-');
  h+='<section class="bloc"><div class="panneau"><span class="t">Apparence</span>'+noteThemeImpose()+'<div class="themes">'+N.map(bt).join('')+'</div>'+(F.length?'<details class="regles themes-fetes"'+(enFete?' open':'')+'><summary>Les fêtes <small>purement visuel</small></summary><div class="themes">'+F.map(bt).join('')+'</div></details>':'')+'</div></section>'} /* 15/12 : les fêtes repliées */
  if(essai()&&!S.enLigue)h+='<section class="bloc"><div class="panneau"><span class="t">Labo : essais</span><div class="ligne-boutons"><button class="discret or" data-act="labo-pacte">Invoquer l\'Avatar</button><button class="discret or" data-act="labo-barnabus">Faire venir Barnabus</button>'+(typeof LEG_AMIS!=='undefined'?LEG_AMIS.map(l=>'<button class="discret" data-act="labo-leg" data-v="'+l.id+'">'+esc(l.nom)+'</button>').join(''):'')+'</div></div></section>';
  h+='<section class="bloc"><div class="panneau"><span class="t">Partie</span><div class="ligne-boutons"><button class="discret or" data-act="titre">Écran titre</button><button class="discret" data-act="exporter" data-v="'+partieId+'">Exporter ce club</button><button class="discret danger" data-act="suppr" data-v="'+partieId+'">Supprimer ce club</button></div><p class="note">Sauvegarde automatique sur cet appareil, à chaque action.</p></div></section>';
  return h}
function vueClub(){
  return vueClubEssai();
  const tabs=[['finances','Finances'],['stade','Stade'],['staff','Encadrement'],['defi','Défi'],['options','Options']];
  if(!tabs.some(t=>t[0]===sous.club))sous.club='finances';
  const tout=vueClubComplet();
  const g={finances:/Trésorerie|Ferveur|Attractivité/,stade:/stade|musée|Médailles|Rivalités/,staff:/Staff|Encadrement|Sponsor/,options:/Apparence/}[sous.club];
  if(sous.club==='defi')return barreSous('club',tabs)+vueDefi()+livreHTML();
  let h=barreSous('club',tabs)+sections(tout,g);
  if(sous.club==='stade'){const AL=albumDe(moiT()),n=AL.length,VG=vignettesAlbum(AL);h+='<section class="bloc"><h2>Album du club <small>'+pl(n,'joueur','joueurs')+' · vignettes '+VG.filter(v=>v.a).length+' / '+VG.length+'</small></h2><div class="panneau"><p class="note" style="margin:0 0 8px">Tous ceux qui ont porté votre maillot, avec leur plus beau match et leur destin.</p><button class="discret or" data-act="album">Ouvrir l\'album</button></div></section>'}
  /* LABO (14/12) : essayer le pacte du Chaos en solo (en ligue, c'est un happening du commissaire) */
  if(sous.club==='options'&&window.LABO&&!S.enLigue)h+='<section class="bloc"><h2>Labo : le pacte du Chaos</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : '+esc(AVATAR_NOM)+' propose son pacte à votre club (écran du match). Sacrifiez 1 à 3 joueurs ; à 3, l\'Avatar frappe à la porte. En ligue, seul le commissaire peut l\'envoyer.</p><button class="discret or" data-act="labo-pacte">Invoquer l\'Avatar</button></div></section>';
  if(sous.club==='options'&&window.LABO)h+='<section class="bloc"><h2>Labo : Barnabus, joueur mythique</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : Barnabus propose de jouer le prochain match au poste de pilier (rebondissement dans le Vestiaire). Sous sa garde, personne ne meurt.</p><button class="discret or" data-act="labo-barnabus">Faire venir Barnabus</button></div></section>';
  if(sous.club==='options'&&window.LABO&&typeof LEG_AMIS!=='undefined')h+='<section class="bloc"><h2>Labo : légendes des amis</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : la légende frappe à la porte de votre club (rebondissement dans le Vestiaire).</p><div class="ligne-boutons">'+LEG_AMIS.map(l=>'<button class="discret or" data-act="labo-leg" data-v="'+l.id+'">'+esc(l.nom)+'</button>').join('')+'</div></div></section>';
  if(sous.club==='options')h+='<section class="bloc"><h2>Taille du texte</h2><div class="panneau">'+blocTexte()+'</div></section>';
  
  if(sous.club==='options')h+='<section class="bloc"><h2>Partie</h2><div class="panneau"><div class="ligne-boutons"><button class="discret or" data-act="titre">Écran titre</button><button class="discret" data-act="exporter" data-v="'+partieId+'">Exporter ce club</button><button class="discret danger" data-act="suppr" data-v="'+partieId+'">Supprimer ce club</button></div><p class="note">Votre club est sauvegardé automatiquement sur cet appareil, à chaque action. L\'écran titre permet de changer d\'équipe ou d\'en fonder une nouvelle.</p></div></section>';
  return h;
}
function formeClub(T){const H=histMoi(S).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id)).slice(-4);
  return H.map(h=>{const a=h.d===T.id?h.sc[0]:h.sc[1],b=h.d===T.id?h.sc[1]:h.sc[0];const k=a>b?'v':a<b?'d':'n';return'<i class="f-'+k+'" title="'+(k==='v'?'Victoire':k==='d'?'Défaite':'Nul')+' '+a+'–'+b+'"></i>'}).join('')}
/* 28/12 (audit) : le blason de chaque club, à l'encre comme les cartes : gros contour, deux tons de sa couleur, une partition et une pièce tirées de son nom, l'initiale */
const BLA_T={};
function blason(T,t){t=t||18;const c=T.couleur||'#888',or=!!(T.prestige&&T.prestige.or),cle=(T.nom||'')+c+t+or;if(BLA_T[cle])return BLA_T[cle];const n=(T.court||T.nom||'?').replace(/^(Les|La|Le|L['’])\s*/i,'');let h=0;for(const ch of (T.nom||n))h=(h*31+ch.charCodeAt(0))>>>0;
  const v=[1,3,5].map(k=>parseInt(c.length>4?c.slice(k,k+2):c[(k+1)/2]+c[(k+1)/2],16)||0),mix=(p,q)=>'rgb('+v.map(x=>Math.round(x+(q-x)*p)).join(',')+')',cl=mix(.42,255),fo=mix(.45,0),E='M3 3h26v13c0 9-7 14-13 17C10 30 3 25 3 16z';
  const P=['<path d="M16 3v30C10 30 3 25 3 16V3z" fill="'+cl+'"/>','<path d="M3 3h26v9H3z" fill="'+cl+'"/>','<path d="M3 3h9l17 17c-1 3-3 6-5 8L3 8z" fill="'+cl+'"/>','<path d="M3 20L16 10l13 10c-1 3-3 5-5 7L16 20l-8 7c-2-2-4-4-5-7z" fill="'+cl+'"/>','<path d="M16 3h13v13H16zM3 16h13v17C10 30 3 25 3 16z" fill="'+cl+'"/>','<path d="M3 13h26v3c0 2 0 4-1 6H4c-1-2-1-4-1-6z" fill="'+cl+'"/>'][h%6];
  const id='b'+(h%99991)+'t'+t;
  return BLA_T[cle]='<svg class="blason" width="'+t+'" height="'+Math.round(t*1.12)+'" viewBox="'+(or?'0 -5 32 41':'0 0 32 36')+'" aria-hidden="true"><defs><clipPath id="'+id+'"><path d="'+E+'"/></clipPath></defs><path d="'+E+'" fill="'+c+'"/><g clip-path="url(#'+id+')">'+P+'<path d="M22 0h10v36H16c7-8 8-20 6-36z" fill="'+fo+'" opacity=".5"/></g><path d="'+E+'" fill="none" stroke="#120d08" stroke-width="3.400" stroke-linejoin="round"/>'+(or?'<path d="'+E+'" fill="none" stroke="#f2c230" stroke-width="1.700"/><path d="M7 6l1-7 5 4 3-6 3 6 5-4 1 7z" fill="#f2c230" stroke="#120d08" stroke-width="1.500" stroke-linejoin="round"/>':'')+'<path d="M6 6h7" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".8"/><text x="16" y="23.500" text-anchor="middle" font-size="18" fill="#fff" stroke="#120d08" stroke-width="3.600" paint-order="stroke" stroke-linejoin="round" font-family="\'Bowlby One\',Impact,sans-serif">'+esc(n.charAt(0).toUpperCase())+'</text></svg>'}
/* 28/12 (audit) : le prestige du club (données : T.prestige, acheterPrestige dans moteur.js) */
let prestJ=null;
const prestNom=()=>{const e=document.getElementById('prestNom');return e?e.value.trim():''};
function prestFait(o){const moi=moiT();prestJ=null;Son.jouer('piece');informer(o==='stade'?'Le stade a un nom':o==='or'?'Un blason d\'or':'La statue est inaugurée',o==='stade'?'Vos adversaires liront ce nom à chaque déplacement chez vous.':o==='or'?'La couronne est posée. Toute la ligue la verra.':'Elle restera devant l\'entrée, même quand le joueur sera parti.','fanfare')}
function statuesHTML(T){const L=(T.prestige&&T.prestige.statues)||[];return L.length?'<div class="statues">'+L.map(x=>'<figure><img src="'+img(x.race,x.tete)+'" alt=""><figcaption><b>'+esc(x.nom)+'</b><small>saison '+x.s+'</small></figcaption></figure>').join('')+'</div>':''}
function blocPrestige(moi){const P=moi.prestige||{},b=(o,t,dis)=>{const c=prestigeCout(moi,o);return'<button class="discret or" data-act="prestige" data-v="'+o+'"'+(dis||moi.or<c?' disabled':'')+'>'+t+' · '+c+' po</button>'},cs=prestigeCout(moi,'statue');
  const J=moi.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!(P.statues||[]).some(x=>x.pid===p.id)).sort((a,b)=>(b.leg?1:0)-(a.leg?1:0)||(b.jc||0)-(a.jc||0)).slice(0,8);if(prestJ!=null&&!J.some(p=>p.id===prestJ))prestJ=null;
  return'<section class="bloc"><h2>Le prestige <small>pour la gloire</small></h2><div class="panneau prest"><p class="note">Rien ici n\'aide à gagner un match. Mais toute la ligue le verra.</p>'+statuesHTML(moi)
    +'<label for="prestNom"><b>'+(P.stade?'Votre stade : '+esc(P.stade):'Baptiser le stade')+'</b></label><input type="text" id="prestNom" maxlength="24" placeholder="Le Chaudron de Varoque">'+b('stade',P.stade?'Rebaptiser':'Baptiser')
    +(cs?'<b class="pr-t">Élever une statue</b><div class="pr-j">'+J.map(p=>'<button data-act="prestJ" data-id="'+p.id+'" aria-pressed="'+(prestJ===p.id)+'"><img src="'+img(p.race,p.tete)+'" alt=""><span>'+esc(p.nom.split(' ')[0])+'</span></button>').join('')+'</div>'+b('statue','Inaugurer',prestJ==null):'')
    +(P.or?'':'<b class="pr-t">Couronner le blason</b><div class="pr-or">'+blason(Object.assign({},moi,{prestige:{or:true}}),44)+b('or','Couronner')+'</div>')+'</div></section>'}
function vueLigue(){
  const tabs=[['classement','Classement'],['coupe','Coupe'],['adversaires',UN_ECRAN?'Meilleurs':'Rivaux'],['legendes','Légendes']].filter(t=>(t[0]!=='legendes'||notionVue('legendes'))&&(t[0]!=='coupe'||notionVue('coupe')));
  const LQ=S.enLigue&&window.LigueSolo&&LigueSolo.coquilleOnglets?LigueSolo.coquilleOnglets():[]; /* 19/12 : en ligue entre amis, Les matchs, Membres, Commissaire et Guide sont ici */
  /* 28/12 (audit) : quatre onglets et « Plus » (avant : huit onglets, coupés à droite) */
  if(LQ.length){tabs.unshift(LQ[0]);const PL=tabs.filter(t=>t[0]==='adversaires'||t[0]==='legendes').concat(LQ.slice(1));PL.forEach(t=>{const i=tabs.indexOf(t);if(i>=0)tabs.splice(i,1)});tabs.push(['plus','Plus'+(PL.some(t=>/★/.test(t[1]))?' ★':'')]);
    if(PL.some(t=>t[0]===sous.ligue)||sous.ligue==='plus'){const k=sous.ligue,barre=barreSous('ligue',tabs).replace('data-v="ligue:plus" aria-selected="false"','data-v="ligue:plus" aria-selected="true"');
      if(k==='plus')return barre+'<nav class="lg-plus">'+PL.map(([c,l])=>'<button data-act="sous" data-v="ligue:'+c+'"><b>'+l+'</b><small>'+({adversaires:'Les joueurs à surveiller dans les autres clubs',legendes:'Les grands noms déjà croisés','lg-membres':'Qui joue dans la ligue','lg-commissaire':'Régler la ligue, lancer, mettre en pause','lg-guide':'Les règles du jeu entre amis'}[c]||'')+'</small></button>').join('')+'</nav>';
      const c=k.startsWith('lg-')?LigueSolo.coquille(k):k==='legendes'?vueLegendesEssai():UN_ECRAN?ueVedettes():sections(vueLigueComplet(),/De qui/);return barre+'<p class="lg-retour"><button class="lien" data-act="sous" data-v="ligue:plus">‹ Plus</button></p>'+c}}
  if((sous.ligue==='calendrier')||!tabs.some(t=>t[0]===sous.ligue))sous.ligue=LQ.length?'lg-matchs':'classement';
  if(String(sous.ligue).startsWith('lg-'))return barreSous('ligue',tabs)+LigueSolo.coquille(sous.ligue);
  if((sous.ligue==='legendes'))return barreSous('ligue',tabs)+vueLegendesEssai();
  if(UN_ECRAN&&sous.ligue==='classement')return barreSous('ligue',tabs)+ueLigueClassement(vueLigueComplet());
  if(UN_ECRAN&&sous.ligue==='adversaires')return barreSous('ligue',tabs)+ueVedettes();
  if((sous.ligue==='classement')){const tout=vueLigueComplet(),cal=S.phase==='saison'?sections(tout,/calendrier/i):'';return barreSous('ligue',tabs)+affichesRecherche()+sections(tout,/Classement/)+blocAlmanach()+vitrineReliques()+blocCimetiere()+(cal?'<section class="bloc"><details class="regles"><summary>Calendrier</summary>'+cal+'</details></section>':'')}
  if(S.phase!=='saison'&&sous.ligue==='calendrier')sous.ligue='classement';
  const t=S.phase==='saison'?tabs:tabs.filter(x=>x[0]!=='calendrier');
  const g={classement:/Classement/,coupe:/Coupe du Gourdin|Coupe des Contrées/,adversaires:/De qui/,calendrier:/calendrier/i}[sous.ligue]; /* « Calendrier des autres clubs » aussi */
  return barreSous('ligue',t)+(sous.ligue==='classement'?affichesRecherche():'')+sections(vueLigueComplet(),g)+(sous.ligue==='classement'?blocAlmanach():'');
}
function vueGuide(){
  const ids=new Set(etatsDe(moiT(),onzeDe(moiT()).tit).map(e=>e.id));
  const sec=(t,body,open)=>'<details class="regles"'+(open?' open':'')+'><summary>'+t+'</summary>'+body+'</details>';
  return guideEssai('<div class="voile haut" data-act="voile"><div class="fiche guide" role="dialog" aria-label="Guide"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Guide de Wood Bowl</h2>'
    +sec('Volume de la musique et des bruitages',curseursSon(),false)
    +sec('Lexique : les mots du jeu',lexiqueHTML(),guide==='lexique')
    +((S.signaux||[]).length?sec('Vos « Je ne comprends pas clairement »','<ul>'+S.signaux.slice().reverse().map(x=>'<li><b>'+esc(x.ecran)+'</b><span>Saison '+x.s+', journée '+x.j+(x.mot?' : '+esc(x.mot):'')+'</span></li>').join('')+'</ul>',false):'')
    +sec('Monter au sommet : divisions, coupe, carrière','<ul>'
      +'<li><b>Quatre divisions</b><span>Ligue des Tavernes, des Comtés, des Royaumes, puis le Grand Bol de Bois. Les 2 premiers montent, le dernier descend. Plus haut : adversaires nettement plus forts et plus malins (ils lisent votre dernier plan, marquent votre meilleur joueur, paient l\'arbitre quand l\'enjeu est gros), meilleurs joueurs au marché, recettes plus grosses. Deux <b>cadors</b> par division : mieux entourés, ils se renforcent chaque été.</span></li>'
      +'<li><b>La Coupe du Gourdin</b><span>À élimination directe, avec 2 invités d\'autres divisions. Chaque tour est une journée à part, après les journées 3, 6 et 9 ; si vous n\'êtes plus en course, vos joueurs ont une journée blanche. Gains en tout : 20 po pour une demi-finale, 60 pour une finale, 120 pour la victoire (davantage plus haut).</span></li>'
      +'<li><b>L\'âge</b><span>Jusqu\'à 22 ans, un joueur progresse plus vite. Vers 28 ans, moins. Dès 30 ans, il perd quelques points chaque été, surtout en vitesse. Vers 32-35 ans, il annonce sa dernière saison puis prend sa retraite, avec un jubilé.</span></li>'
      +'<li><b>Le parrainage</b><span>Un ancien (29 ans et plus) aide un jeune (22 ans et moins) du même poste : le jeune gagne souvent un point de plus à l\'entraînement.</span></li>'
      +'<li><b>Le profil caché</b><span>Mental, régularité et robustesse existent dès le début et comptent en match, mais vous ne les voyez qu\'en montant : le mental en Ligue des Comtés, la régularité en Ligue des Royaumes, la robustesse au Grand Bol de Bois.</span></li></ul>'
      +'<h4>Les cadres des portraits</h4><div class="legende-cadres">'+CADRES.map(c=>'<span><i class="mini-img cad-'+c.k+'"></i>'+c.nom+'<small>'+(c.min?'dès '+c.min:'moins de '+CADRES[1].min)+'</small></span>').join('')+'</div>'
      +'<p class="note">Le cadre suit <b>toujours</b> la valeur au poste. Seules les légendes ont leur propre cadre doré. Une petite pierre au coin du portrait signale en plus : <b>◆ améthyste</b>, un spécialiste de son peuple (niveau Expert ou plus) ; <b>◆ émeraude</b>, un atout caché révélé ; <b>? brume</b>, un joueur qui cache quelque chose d\'exceptionnel, à découvrir en montant.</p>'
      +'<div class="legende-cadres">'+[['cad-leg','Légende'],['cad-argent pierre pierre-spe','Améthyste'],['cad-argent pierre pierre-atout','Émeraude'],['cad-argent pierre pierre-brume','Brume']].map(([k,n])=>'<span><i class="mini-img '+k+'"></i>'+n+'</span>').join('')+'</div>')
    +sec('Comment se gagne un match','<ol class="etapes">'
      +'<li><b>8 temps forts</b><span>Un match se joue en 8 temps forts. À chacun, une équipe a le ballon et tente sa chance, puis chaque camp peut cogner.</span></li>'
      +'<li><b>Qui a le ballon ?</b><span>Additionnez attaque et défense de chaque camp. À 60 contre 40, vous avez le ballon 6 fois sur 10.</span></li>'
      +'<li><b>L\'attaque contre la défense</b><span>On tire la forme du jour de chaque camp (entre ×0,55 et ×1,45). Si votre attaque dépasse leur défense de 18 % : <b>but</b>. Un peu en dessous : <b>occasion manquée</b>.</span></li>'
      +'<li><b>Les coups</b><span>Plus la consigne est brutale et vos cogneurs forts, plus l\'adversaire perd de joueurs. Un blessé ou un expulsé n\'est remplacé que s\'il reste un remplaçant : sinon on joue à 4.</span></li>'
      +'<li><b>Les coups du sort</b><span>Pénalité entre les poteaux (pot-de-vin), but en douce (fourbes, gobelins), arme secrète gobeline, assassinat elfe noir, esquive elfe, nain increvable.</span></li></ol>'
      +'<h4>D\'où viennent l\'attaque et la défense ?</h4><ul>'
      +'<li><b>Les joueurs</b><span>Coureurs : attaque (vitesse surtout). Passeurs : attaque (adresse surtout). Cogneurs : défense (force surtout). Pilier : défense, possession, il protège ses coéquipiers et aide ses coureurs. Chaque note est multipliée par la forme : un joueur à 40 de forme perd 12 %.</span></li>'
      +'<li><b>Les bonus qui multiplient</b><span>États d\'équipe (de −10 % à +8 %), contrer le plan adverse (+8 % entre débutants, jusqu\'à +11 % avec un plan bien travaillé, bien moins si l\'adversaire maîtrise le sien), jouer à domicile (+5 %), consigne prudente (−12 % en attaque, +5 % en défense), consigne brutale d\'en face (−7 % en attaque), suivre le conseil du stratège (+1 à +6 %), peuples (nains en défense, orques et humains partout).</span></li>'
      +'<li><b>Le marquage</b><span>Le joueur marqué perd 12 à 28 % d\'efficacité selon votre stratège ; votre marqueur n\'attaque presque plus.</span></li><li><b>Une mission par joueur</b><span>Viser (ou assassiner), marquer, protéger : la dernière donnée remplace l\'ancienne.</span></li><li><b>La cible ne joue pas ?</b><span>Au coup d\'envoi ou en cours de match, la mission passe à leur meilleur joueur du même poste (à défaut, à celui qui l\'a remplacée, sinon au plus fort). Protéger suit la même règle dans votre équipe. La petite flèche au bord de leur banc montre leur réserve. Si la cible entre en jeu, votre joueur revient sur elle.</span></li></ul>'
      +'<p class="note">La barre « Vos chances », sur l\'écran du match, rejoue votre prochain match des centaines de fois : touchez-la pour voir l\'effet de chaque réglage.</p>',guide==='calcul')
    +sec('Conseils de composition','<ul>'
      +'<li><b>La base</b><span>3 cogneurs, 2 coureurs, 1 passeur (ou 1 pilier et 2 cogneurs). Sans cogneur, coureur ou passeur : malus de 8 à 10 %.</span></li>'+LI_STYLES+''
      +'<li><b>Sang pur</b><span>6 titulaires du même peuple : +8 % partout, mais toutes les faiblesses du peuple.</span></li>'
      +'<li><b>Alliances</b><span>Humain + nain + elfe : Vieille alliance et Pacte de l\'Ouest. Orque + gobelin + elfe noir : la Horde et les Coups tordus.'+(typeof PEUPLES_EN_PAUSE!=='undefined'&&PEUPLES_EN_PAUSE.includes('halfelin')?'':' Nain + halfelin (même sur le banc) : le Banquet.')+'</span></li>'
      +'<li><b>Bric et broc</b><span>'+bonusTxt('bric')+'</span></li>'
      +'<li><b>La Grande Tablée</b><span>'+bonusTxt('sixpeuples')+'</span></li>'
      +'<li><b>Rivalités</b><span>Elfe et elfe noir, nain et orque, nain et gobelin se gênent. Un humain médiateur atténue.</span></li>'
      +'<li><b>Formations</b><span>4 cogneurs pour le Mur défensif, 3 coureurs pour le Jeu au sol, 2 passeurs pour le Jeu aérien.</span></li></ul>',guide==='compo')
    +sec('Tous les états d\'équipe','<ul>'+ETATS.filter(etatVu).map(e=>'<li class="'+(ids.has(e.id)?'actif':'')+'"><b>'+e.nom+(ids.has(e.id)?' · actif':'')+'</b><span>'+e.cond+' : '+e.effet+'.</span></li>').join('')+'</ul>')
    +sec('Peuples et spécialités','<ul>'+RACE_IDS.map(k=>'<li><b>'+RACES[k].pl+'</b><span>'+esc(ficheRace(k).replace(RACES[k].pl+'. ',''))+'</span></li>').join('')+'</ul>')
    +sec('Plans de jeu : qui bat qui',cartesPlans(),guide==='plans')
    +sec('Les postes','<ul>'+POSTE_IDS.map(po=>'<li><b>'+po+'</b><span>'+POSTES[po].role+'</span></li>').join('')+'</ul>')
    +'<div class="actions">'+(S&&!S.enLigue?'<button class="discret" data-act="intro" data-v="go">Revoir la bienvenue</button>':'')+'<button class="discret or" data-act="tuto" data-v="go">Revoir la visite guidée</button><button class="gros" data-act="fermer-guide">Fermer</button></div></div></div>');
}
/* LABO (15/12) : le guide avec les mots du Labo, et ce qui a changé */
function guideEssai(h){
  [[/Tous les états d\'équipe/g,'Tous les bonus d\'équipe'],[/États d\'équipe \(/g,'Bonus d\'équipe ('],[/<b>Formations<\/b>/g,'<b>Plans</b>'],
   [/jouer à domicile \(\+5 %\),/g,'jouer à domicile (+5 %), la cible dans le dos (+5 % face au premier quand il a 4 points d\'avance ou plus),']].forEach(([r,t])=>{h=h.replace(r,t)});return h}
