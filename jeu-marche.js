'use strict';
function podium(titre,f,unite,min){
  const L=tousLesJoueurs(S).filter(o=>f(o.p)>0&&(!min||o.p.snb>=min)).sort((a,b)=>f(b.p)-f(a.p)).slice(0,5);
  return'<div><h3>'+titre+'</h3>'+(L.length?'<ol>'+L.map(o=>'<li><button class="lien" data-act="fiche" data-id="'+o.p.id+'">'+esc(o.p.nom)+'</button> ('+esc(o.T.court)+') : '+unite(f(o.p))+'</li>').join('')+'</ol>':'<p class="note" style="margin:0">Personne pour l\'instant.</p>')+'</div>';
}
function albumLegendes(){
  const vus=new Set(S.legVues||[]);const ou={};S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.leg)ou[p.leg]=T}));
  let h='<section class="bloc"><h2>Les légendes du Wood Bowl <small>'+vus.size+' sur '+LEGENDES.filter(legendeActive).length+' rencontrées</small></h2><p class="note" style="margin-top:0">Des joueurs et joueuses de légende, uniques, chacun avec son pouvoir. On les croise au marché, à l\'intersaison ou chez un adversaire. Chacun n\'existe qu\'une fois par partie.</p><div class="album">';
  RACE_IDS.concat(LEGENDES.some(l=>l.race==='mastodonte')?['mastodonte']:[]).forEach(r=>{h+='<h3 class="album-r">'+(r==='mastodonte'?'Mastodontes':RACES[r].pl)+'</h3><div class="album-l">'+LEGENDES.filter(l=>l.race===r&&legendeActive(l)).map(L=>{
    if(!vus.has(L.id))return'<div class="leg-carte cachee"><div class="sil">?</div><b>???</b><small>'+L.poste+'</small></div>';
    const T=ou[L.id];return'<button class="leg-carte" data-act="legende" data-v="'+L.id+'"><img alt="" src="img/leg/'+L.id+'.jpg"><b>'+esc(L.nom)+'</b><small>'+L.poste+' · '+pvVu(L.pv,{leg:L.id}).nom+'</small><small class="ou">'+(T?(T.id===0?'Dans votre club':esc(T.court)):'Libre')+'</small></button>'}).join('')+'</div>'});
  return h+'</div></section>';
}
function vueFicheLegende(){
  const L=legendeDe(legVue);if(!L){legVue=null;return''}
  return'<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Légende"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><div class="c80 legendaire" style="--c:#c99a2e"><div class="haut"><span class="marque">✦ LÉGENDE ✦</span><span class="peuple">'+RACES[L.race].nom+'</span></div><div class="photo"><img alt="Portrait de '+esc(L.nom)+'" src="img/leg/'+L.id+'.jpg"><div class="rond">'+L.poste+'</div></div><div class="bandeau-nom"><b>'+esc(L.nom)+'</b></div><div class="club"><span>'+RACES[L.race].nom+'</span><span>'+L.id+'</span></div></div>'
    +'<div class="dos"><div class="pouvoir"><small>Pouvoir légendaire</small><b>'+pvVu(L.pv,{leg:L.id}).nom+'</b> : '+pvVu(L.pv,{leg:L.id}).desc+'<p class="bio">'+L.bio+'</p></div></div><div class="actions"><button class="discret" data-act="fermer">Fermer</button></div></div></div>';
}
/* LABO (15/12) : les Légendes, sous-onglet de Ligue, en galerie serrée */
/* LABO (15/12) : les reliques de Krom, à l'écran */
const relPastille=T=>{if((!S)||!S.reliques)return'';const L=reliquesDe(S,T.id);return L.length?'<span class="rel-past" title="'+esc(L.map(r=>r.court).join(', '))+'">'+L.map(r=>r.ico).join('')+'</span>':''};
function vitrineReliques(){if((!S))return'';const R=S.reliques||{liste:[],prochaine:0,log:[]};
  if(!R.liste.length&&!R.reveils&&!R.prochaine&&!(R.log&&R.log.length))return''; /* Juju : la vitrine reste cachée tant qu'aucune pièce n'a été gagnée (surprise à la fin de la saison 1) */
  const det=k=>{const x=R.liste.find(r=>r.k===k);if(!x)return null;const T=S.teams[x.club];return T&&(!x.nom||T.court===x.nom)?T:{id:-1,court:x.nom||'?'}};
  return'<section class="bloc"><h2>Les reliques de Krom '+qm('Un ancien dieu du Wood Bowl, dit-on. Chaque pièce a un don et une malédiction, loin du terrain : sur la pelouse, elle ne change rien. Battez son détenteur en match officiel pour la lui prendre.')+'</h2><div class="panneau rel-vitrine">'
    +RELIQUES.filter(r=>det(r.k)).map((r,i)=>{const T=det(r.k),venir=false;return'<div class="rel'+(T?' prise':'')+(T&&T.id===moiT().id?' moi':'')+'"><span class="rel-i">'+r.ico+'</span><b>'+esc(r.court)+'</b><small>'+(T?esc(T.court):venir?'saison '+(Math.max(S.saison,2)+(i-R.prochaine))+(i===R.prochaine&&S.phase!=='inter'&&S.saison>=2?' (en jeu)':''):'—')+'</small></div>'}).join('')
    +'</div>'+piecesDonsHTML(RELIQUES.filter(r=>det(r.k)))+(R.log&&R.log.length?'<p class="note rel-log">'+esc(R.log[0])+'</p>':'')+(R.reveils?'<p class="note">Krom s\'est déjà réveillé '+pl(R.reveils,'fois')+' dans cette ligue.</p>':'')+'</section>'}
/* 19/12 : le don et la malédiction de chaque pièce, une ligne chacun */
function piecesDonsHTML(L){return L&&L.length?'<ul class="rel-dons">'+L.map(r=>'<li><span class="rel-i">'+r.ico+'</span><div><b>'+esc(r.court)+'</b><p><i>Don</i> · '+esc(r.don)+'</p><p class="mal"><i>Prix</i> · '+esc(r.mal)+'</p></div></li>').join('')+'</ul>':''}
/* 19/12 : le crâne murmure (don du Casque) : seulement au détenteur, pour le prochain adversaire */
function murmureVu(adv){const m=S&&S.murmure;if(!m||m.s!==S.saison||m.j!==(S.jour||0)||!adv||m.advNom!==adv.court)return null;if(!(S.reliques&&reliquesDe(S,moiT().id).some(r=>r.k==='casque')))return null;return m}
function murmureHTML(adv,court){const m=murmureVu(adv);if(!m)return'';const moi=moiT();
  const plan=m.plan?(TACTIQUES[m.plan]&&TACTIQUES[m.plan].secret&&!connaitTac(moi,m.plan)?'une formation que vous ne connaissez pas':'<b>'+esc(nomTacPour(moi,m.plan).toLowerCase())+'</b>')+' ('+m.planN+' fois sur '+m.n+')':null;
  const n=m.note;
  return'<p class="murmure">'+(court?'':'💀 <b>Le Casque murmure.</b> ')+(plan?'Leur plan favori : '+plan+'. ':'Ils n\'ont encore rien montré : le Casque n\'a pas de plan à vous souffler. ')
    +(n?'Et il chuchote un secret sur '+esc(n.nom)+' ('+esc(n.poste.toLowerCase())+') : '+esc(n.q.toLowerCase())+' <b>« '+esc(n.mot)+' »</b>. Comment il le sait ? Mieux vaut ne pas demander.':'')+'</p>'}
function relGazetteHTML(g){if((!g.reliques)||!g.reliques.length)return'';const rev=g.reliques.find(e=>e.k==='reveil');
  return'<div class="rel-gaz'+(rev?' reveil':'')+'"><span class="rel-gaz-t">'+(rev?'Krom se réveille !':'Les reliques de Krom')+'</span>'+g.reliques.map(e=>'<p>'+(e.r&&relique(e.r)?relique(e.r).ico+' ':'')+esc(e.t)+'</p>').join('')+'</div>'}
function vueLegendesEssai(){return UN_ECRAN?'<div class="ue-pl ue-leg" data-pg="leg">'+legendesEssai()+'</div>':legendesEssai()}
function legendesEssai(){const vus=new Set(S.legVues||[]),ou={};S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.leg)ou[p.leg]=T}));
  const A=LEGENDES.filter(legendeActive),V=A.filter(l=>vus.has(l.id)),I=A.length-V.length;
  let h='<section class="bloc"><h2>Les légendes <small>'+V.length+' sur '+A.length+' rencontrées</small> '+qm('Des joueurs uniques, chacun avec son pouvoir. On les croise au marché, à l\'intersaison ou chez un adversaire. Chacun n\'existe qu\'une fois par partie.')+'</h2><div class="galerie">'
    +V.map(L=>{const T=ou[L.id];return'<button class="gal-c" data-act="legende" data-v="'+L.id+'"><img alt="" src="img/leg/'+L.id+'.jpg"><b>'+esc(L.nom.split(' ')[0])+'</b><small>'+(T?(T.id===0?'chez vous':esc(T.court)):'libre')+'</small></button>'}).join('')
    +(I?'<div class="gal-c cachee"><span class="sil">+'+I+'</span><small>à découvrir</small></div>':'')+'</div></section>';
  if(S.fame.length)h+='<section class="bloc"><h2>Mur des légendes '+qm('Chaque fin de saison, les meilleurs joueurs de la ligue entrent au mur. '+CRITERES.map(c=>c.titre+' : '+c.crit).join(' ; ')+'.')+'</h2><div class="galerie mur-g">'+S.fame.slice().sort((x,y)=>(y.saison-x.saison)||((y.grand?1:0)-(x.grand?1:0))).map(f=>'<figure class="gal-c'+(f.grand?' grand':'')+'"><img alt="" src="'+tableau(f.race,f.tete)+'"><b>'+esc(f.nom.split(' ')[0])+'</b><small>'+esc(f.titre)+' · s'+f.saison+'</small></figure>').join('')+'</div></section>';
  else h+='<section class="bloc"><h2>Mur des légendes</h2><p class="note">Vide pour l\'instant : les meilleurs joueurs y entrent à la fin de chaque saison.</p></section>';
  if(S.morts.length)h+='<section class="bloc"><details class="regles"><summary>Tombés au champ d\'honneur <small>('+S.morts.length+')</small></summary><ul style="margin:6px 0 0;padding-left:18px">'+S.morts.slice().reverse().map(m=>'<li'+(m.moi?' class="mien"':'')+'>'+(m.moi?'† <b>'+esc(m.nom)+'</b>':esc(m.nom))+' ('+esc(m.club)+'), saison '+m.saison+', '+nomJour(m.jour,m.coupe)+(m.par?', par '+esc(m.par):'')+'</li>').join('')+'</ul></details></section>';
  return h}
function vueLegendes(){
  let h=albumLegendes()+'<section class="bloc"><p class="note" style="margin-top:0">Chaque fin de saison, les meilleurs joueurs de la ligue entrent au mur, avec leur portrait. Le joueur de la saison a droit au grand cadre doré.</p></section>';
  h+='<section class="bloc"><h2>Mur des légendes</h2>'+(S.fame.length?'<div class="mur">'+S.fame.slice().sort((x,y)=>(y.saison-x.saison)||((y.grand?1:0)-(x.grand?1:0))).map(f=>'<figure class="tableau'+(f.grand?' grand':'')+'" style="margin:0"><div class="cadre'+(f.grand?'':' bois')+'"><img alt="Portrait de '+esc(f.nom)+'" src="'+tableau(f.race,f.tete)+'"></div><figcaption class="plaque"><div class="prix">'+esc(f.titre)+' · saison '+f.saison+'</div><div class="qui">'+esc(f.nom)+'</div><div class="ou">'+esc(f.club)+(f.detail?' · '+esc(f.detail):'')+'</div></figcaption></figure>').join('')+'</div>':'<div class="panneau"><p class="note" style="margin:0">Le mur attend ses premières légendes. Leurs portraits y seront accrochés à la fin de chaque saison.</p></div>')
    +'<ul class="criteres">'+CRITERES.map(c=>'<li><b>'+c.titre+'</b> : '+c.crit+'</li>').join('')+'</ul></section>';
  if(S.morts.length)h+='<section class="bloc"><h2>Tombés au champ d\'honneur</h2><div class="panneau"><ul style="margin:0;padding-left:18px">'+S.morts.slice().reverse().map(m=>'<li'+(m.moi?' class="mien"':'')+'>'+(m.moi?'† <b>'+esc(m.nom)+'</b>':esc(m.nom))+' ('+esc(m.club)+'), saison '+m.saison+', '+nomJour(m.jour,m.coupe)+(m.par?', sous les coups de '+esc(m.par):'')+'</li>').join('')+'</ul></div></section>';
  return h;
}
function vueLigueComplet(){
  const fige=S.phase==='inter'&&S.classFinal;const cl=fige?S.classFinal:classement(S);const d=S.div||4;const nT=cl.length;
  const zone=i=>{if(fige&&S.inter&&S.inter.mouv){const dd=S.inter.mouv.de;return i<MONTEES&&dd>1?' monte':i===nT-1&&dd<4?' descend':''}return i<MONTEES&&d>1?' monte':i===nT-1&&d<4?' descend':''};
  let h='<section class="bloc"><h2>Classement <small>'+(fige?'final · '+(S.enLigue?'':esc(S.classFinalDiv||'')+' · ')+'touchez un club pour l\'observer':'touchez un club pour l\'observer')+'</small></h2>'+(fige?'':bandeauDivision())+'<div class="panneau" style="padding:6px 10px"><table class="classement"><thead><tr><th></th><th>Club</th><th>J</th><th>G</th><th>N</th><th>P</th><th>Diff</th><th>Pts</th></tr></thead><tbody>'
    +cl.map((T,i)=>'<tr class="'+(T.id===0?'moi':'')+zone(i)+'"><td>'+(i+1)+'</td><td><span class="cl-c">'+blason(T,26)+'<span class="cl-x">'+((()=>{const V=fige?S.teams.find(t=>t.nom===T.nom):T,k=V?S.teams.indexOf(V):-1; /* 21/12 (Juju) : à l'intersaison aussi, on touche un club pour voir son effectif (échanges) */
      return k<0?esc(T.court):'<button class="lien" data-act="club" data-id="'+k+'">'+esc(T.court)+'</button>'})())+'<span class="cl-b"><span class="forme" aria-label="Forme récente">'+formeClub(T)+'</span>'+flamme(T)+medailleHTML(T)+bonnetHTML(T)+relPastille(T)+'</span></span></span></td><td>'+T.j+'</td><td>'+T.g+'</td><td>'+T.n+'</td><td>'+T.p+'</td><td>'+(T.bp-T.bc>0?'+':'')+(T.bp-T.bc)+'</td><td class="pts">'+T.pts+'</td></tr>').join('')+'</tbody></table></div></section>';
  h+='<section class="bloc"><h2>De qui se méfier <small>cette saison</small></h2><div class="panneau palmares">'
    +podium('Meilleures notes',p=>p.snb?Math.round(p.sn/p.snb*10)/10:0,x=>fr(x)+' de moyenne',3)
    +podium('Buteurs',p=>p.sb,x=>pl(x,'but'))+podium('Passeurs décisifs',p=>p.spd,x=>pl(x,'passe','passes'))
    +podium('Plus de blessés',p=>p.sv,x=>pl(x,'adversaire sorti','adversaires sortis'))+podium('Abonnés aux cartons',p=>p.sj,x=>pl(x,'jaune'))+'</div></section>';
  h+=blocCoupe();
  if(S.phase==='saison')h+='<section class="bloc"><h2>Votre calendrier</h2><p class="note"><a href="#cal-autres" class="lien-cal">Voir le calendrier des autres clubs ↓</a></p><div class="panneau calendrier">'+S.calendrier.map((m,j)=>{const x=m.find(([a,b])=>a===0||b===0);const adv=S.teams[x[0]===0?x[1]:x[0]];
    return calCoupe(j,0)+'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini&&!jcS()?'moi':'')+'">'+(x[0]===0?'Domicile':'Extérieur')+' · '+adv.nom+(j<S.jour?' (joué)':'')+'</span></div>'}).join('')+'</div></section>'+calendrierComplet();
  
  return h;
}
/* toutes les journées de la saison, avec les scores des matchs déjà joués (utile en ligue pour prévoir) */
/* 27/12 : les journées de coupe dans le calendrier, à leur place (avant la journée j). k = le club suivi (-1 : tous) */
function calCoupe(j,k){const C=S.coupe;if(!C||!C.jours)return'';const n=C.plan.findIndex(t=>t.avant===j);if(n<0)return'';const t=C.plan[n],P=C.tableau[n],F=C.tours[n],J=jcS(),ici=J&&J.n===n;
  const nom=id=>{const T=equipeCoupe(S,id);return T?esc(id===0?'vous':T.court):'?'};let x;
  if(k<0)x=F?F.matchs.map(m=>nom(m.ida)+' <b>'+m.score[0]+'–'+m.score[1]+'</b> '+nom(m.idb)).join(' · '):P?P.length/2+(P.length>2?' matchs':' match'):'à venir';
  else if(!P)x=C.tours.length&&C.tableau[C.tours.length]&&!C.tableau[C.tours.length].includes(k)?'journée blanche':'si '+(k===0?'vous êtes qualifiés':'qualifiés');
  else{const i=P.indexOf(k);if(i<0)x='journée blanche';else{const m=F&&F.matchs.find(m=>m.ida===k||m.idb===k);x='contre '+nom(P[i%2?i-1:i+1])+(m?' <b>'+(m.ida===k?m.score[0]+'–'+m.score[1]:m.score[1]+'–'+m.score[0])+'</b> '+(m.v===k?'(qualifiés)':'(éliminés)'):'')}}
  return'<div class="jr jr-coupe"><b aria-label="Coupe">🏆</b><span class="'+(ici?'moi':'')+'">'+esc(gzMaj1(courtTour(t.nom)))+' · '+x+'</span></div>'}
let calClub=-1; /* calendrier d'un autre club (-1 : toutes les journées) */
function calendrierComplet(){if(!S.calendrier||!S.calendrier.length)return'';const H=S.histCal||S.hist||[];
  const nom=id=>{const T=S.teams[id];return T?esc(T.court||T.nom):'?'};
  const ids=S.teams.map((T,k)=>k).filter(k=>S.calendrier.some(J=>J.some(m=>m[0]===k||m[1]===k)));
  if(calClub>=0&&!ids.includes(calClub))calClub=-1;
  const choix='<label class="cal-choix">Voir : <select data-act="calClub" aria-label="Calendrier de quel club"><option value="-1"'+(calClub<0?' selected':'')+'>toutes les journées</option>'+ids.filter(k=>k!==0).map(k=>'<option value="'+k+'"'+(calClub===k?' selected':'')+'>le calendrier de '+nom(k)+'</option>').join('')+'</select></label>';
  const score=(j,a,b)=>j<S.jour?H.find(x=>x.s===S.saison&&x.j===j&&x.d===a&&x.e===b):null;
  let corps;
  if(calClub>=0)corps=S.calendrier.map((J,j)=>{const m=J.find(([a,b])=>a===calClub||b===calClub);if(!m)return calCoupe(j,calClub)+'<div class="jr"><b>J'+(j+1)+'</b><span>exempt</span></div>';const[a,b]=m,h=score(j,a,b),adv=a===calClub?b:a;
    return calCoupe(j,calClub)+'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini&&!jcS()?'moi':'')+'"'+(adv===0?' style="font-weight:700"':'')+'>'+(a===calClub?'Domicile':'Extérieur')+' · '+(adv===0?'contre vous':nom(adv))+(h?' <b>'+h.sc[0]+'–'+h.sc[1]+'</b>':'')+'</span></div>'}).join('');
  else corps=S.calendrier.map((J,j)=>calCoupe(j,-1)+'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini&&!jcS()?'moi':'')+'">'+J.map(([a,b])=>{
      const h=score(j,a,b);const mien=a===0||b===0;
      return'<span style="display:block'+(mien?';font-weight:700':'')+'">'+nom(a)+(h?' <b>'+h.sc[0]+'–'+h.sc[1]+'</b> ':' – ')+nom(b)+'</span>'}).join('')+'</span></div>').join('');
  return'<section class="bloc"><h2>Calendrier des autres clubs<a id="cal-autres"></a></h2>'+choix+'<div class="panneau calendrier">'+corps+'</div></section>'}
function relationMarche(p){const moi=moiT();const races=new Set(onzeDe(moi).tit.map(x=>x.race));let h='';
  const al=RACES[p.race].allies.filter(r=>races.has(r)),ri2=RACES[p.race].rivaux.filter(r=>races.has(r));
  if(al.length)h+='<span class="puce gain"'+aide('Ce joueur est l\'allié de vos titulaires '+listeP(al)+' : le titulariser avec eux active un bonus d\'équipe.')+'>Allié de vos '+listeP(al)+'</span>';
  if(ri2.length)h+='<span class="puce alerte"'+aide('Rival de vos titulaires '+listeP(ri2)+' : les aligner ensemble déclenche un malus, sauf si un humain fait le médiateur.')+'>Rival de vos '+listeP(ri2)+'</span>';
  return h}
/* LABO : libre ou sous contrat */
function statutMarche(p){
  if(p.minuit)return'<div class="coeur-txt" style="color:var(--or)">🌙 Marché de minuit'+(p.pacte?' · joueur du pacte : excellent et bradé, mais à chaque victoire où il joue, il prélève '+PACTE_PART+' po pour lui':p.espece?' · mastodonte rare':' · une star de passage, plus chère')+' · parti à l\'aube</div>';
  if(p.pepite)return'<div class="coeur-txt" style="color:var(--or)"'+aide('Votre chineur l\'a vu jouer en cachette : ses notes sont exactes. Il ne vaut pas grand-chose aujourd\'hui, mais son potentiel est énorme. Il coûte le prix de ce qu\'il vaut maintenant, pas de ce qu\'il deviendra.')+'>✦ Pépite dénichée par '+esc(p.pepite)+' · gros potentiel</div>';
  if(p.promesse)return'<div class="coeur-txt" style="color:var(--bon)"'+aide('Un jeune prometteur qui cherche du temps de jeu : il préfère un club mal classé où il jouera vite. Il ne se présente que chez les clubs de la seconde moitié du classement. Gros potentiel, prime réduite.')+'>Jeune prometteur · veut du temps de jeu</div>';
  if(p.club)return'<div class="coeur-txt" style="color:var(--creme)"'+aide('Il joue déjà en ligue : ses notes sont sûres, vous voyez les vraies. En échange, il faut payer son transfert à son club, plus cher qu\'une simple prime.')+'>Sous contrat à '+esc(p.club)+' · notes sûres</div>';
  if(p.libre)return'<div class="coeur-txt" style="color:var(--creme-sourde)"'+aide('Sans club : pas de transfert à payer, seulement une prime d\'embauche, moins chère. Mais personne ne l\'a vu jouer en ligue : ses notes sont floues (à '+p.flou+' points près), et son prix est fixé sur ces notes floues. Bonne ou mauvaise surprise, vous le saurez à la signature.')+'>Joueur libre · notes floues (± '+p.flou+')</div>';
  return'';
}
function carteMarche(p,T){
  const moi=moiT();const b=kk(moi,'chin','bruit');const prix=prixMarche(S,p);const plein=!peutRecruter(S,moi,p);const bloque=huissiers(S)&&!p.gratuit;
  return'<div class="carte'+(p.coeur?' coeur':'')+(p.leg?' leg':'')+(p.espece?' leg':'')+'">'+(p.leg?'<div class="bandeau-leg">✦ Légende de passage au marché ✦</div>':'')+(p.espece?'<div class="bandeau-leg">✦ Un mastodonte se présente ✦</div>':'')+vignette(p,'#7a6650')+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+cranes(p.id)+(p.espece?'<div class="coeur-txt" style="color:var(--or);text-transform:none;letter-spacing:0;font-size:13.5px;font-weight:600">'+esc(ESPECES[p.espece].nom)+' : '+esc(ESPECES[p.espece].effet)+'</div>':'')+(p.coeur?'<div class="coeur-txt">Coup de cœur de votre chineur</div>':'')+(p.gratuit?'<div class="coeur-txt" style="color:var(--bon)"'+aide('Jeune du pays : le centre de formation vous le propose gratuitement tant que votre effectif compte moins de 7 joueurs, même si la caisse est dans le rouge. Il est faible au départ mais a un gros potentiel, et ne coûte que 1 po par match pendant sa première saison.')+'>Jeune du pays · gratuit</div>':'')+statutMarche(p)+'<div class="puces">'+puces(p)+relationMarche(p)+'</div>'+jaugesJoueur(p,p.vu,p.gratuit?0:(typeof p.flou==='number'?p.flou:b))
    +'<div style="font-size:13px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(p.vu.m))+(b?' <span style="opacity:.8">(estimé)</span>':'')+' · '+ageCourt(p)+'</div>'+chezVous(p,p.vu)+'</div>'
    +'<div class="achat"><div class="prix-po num">'+(prix?prix+' po':'Gratuit')+'</div>'+(p.club?'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">transfert</div>':p.libre?'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">prime d\'embauche</div>':'')+'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">'+(p.gratuit?p.sal:salaire(p))+' po/match</div><button class="discret" data-act="acheter" data-id="'+p.id+'" '+((prix>0&&moi.or<prix)||plein||bloque?'disabled':'')+'>Recruter</button>'+(!plein&&effectifPlein(moi,p)?'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">ira en attente</div>':'')+'</div></div>';
}
/* 28/12 (Juju : « il me filtre tout ou juste les gobelins… il faut mettre toutes les races, les cadres aussi, qu'on puisse filtrer comme on veut ») : LES FILTRES DU MERCATO
   (solo et ligue). Avant, seuls les peuples présents ce jour-là étaient proposés. Désormais tous les choix sont là, avec leur nombre (0 = pâle), plusieurs à la fois dans chaque
   famille ; les familles se croisent. Le cadre est celui que voit votre chineur. */
const FM={race:new Set(),poste:new Set(),cadre:new Set(),age:new Set(),po:new Set(),tri:'poste',ouv:false};
const FM_AGES=[['jeune','22 ans et moins',p=>(p.age||25)<=22],['mur','23 à 28 ans',p=>(p.age||25)>22&&(p.age||25)<=28],['vieux','29 ans et plus',p=>(p.age||25)>28]];
const FM_TRIS=[['poste','Par poste'],['note','Note'],['prix','Prix'],['age','Âge']];
const fmPrix=p=>S&&S.enLigue?(p.plancher||0):prixMarche(S,p);
const fmCadre=p=>p.leg?'leg':cadreDe(S,p,p.vu||null).tier.k;
const FM_FAM=[
  {k:'race',nom:'Peuple',L:()=>RACE_IDS.map(r=>[r,RACES[r].pl]).concat([['mastodonte','Mastodontes']]),de:(p,v)=>p.race===v},
  {k:'poste',nom:'Poste',L:()=>POSTE_IDS.map(x=>[x,POSTES[x].pl]),de:(p,v)=>p.poste===v},
  {k:'cadre',nom:'Cadre',L:()=>CADRES.map(c=>[c.k,c.nom||trMaj(c.k)]).concat([['leg','Légende']]),de:(p,v)=>fmCadre(p)===v},
  {k:'age',nom:'Âge',L:()=>FM_AGES,de:(p,v)=>FM_AGES.find(a=>a[0]===v)[2](p)},
  {k:'po',nom:'Prix',L:()=>[['ok','Dans mes moyens']],de:p=>fmPrix(p)<=moiT().or}];
/* 30/12 (Juju) : les filtres restent d'une visite à l'autre (sur cet appareil) */
try{const o=JSON.parse(localStorage.getItem('wb-filtres')||'null');if(o){['race','poste','cadre','age','po'].forEach(k=>(o[k]||[]).forEach(x=>FM[k].add(x)));if(FM_TRIS.some(t=>t[0]===o.tri))FM.tri=o.tri}}catch(e){}
function garderFiltres(){try{const o={tri:FM.tri};['race','poste','cadre','age','po'].forEach(k=>{o[k]=[...FM[k]]});localStorage.setItem('wb-filtres',JSON.stringify(o))}catch(e){}}
function passeFiltres(p,sauf){return FM_FAM.every(f=>f.k===sauf||!FM[f.k].size||[...FM[f.k]].some(v=>f.de(p,v)))}
const fmNb=()=>FM_FAM.reduce((n,f)=>n+FM[f.k].size,0);
function filtrer(v){if(v==='ouv')FM.ouv=!FM.ouv;else if(v==='vider')FM_FAM.forEach(f=>FM[f.k].clear());else{const[k,x]=v.split(':');if(k==='tri')FM.tri=x;else if(FM[k])FM[k].has(x)?FM[k].delete(x):FM[k].add(x)};garderFiltres()}
function panneauFiltres(L){const n=fmNb(),vus=L.filter(p=>passeFiltres(p)).length;
  const chip=(k,v,l,on,nb)=>'<button class="pp'+(nb===0?' zero':'')+(k==='race'||k==='cadre'?' f-'+v:'')+'" data-act="fm" data-v="'+k+':'+v+'" aria-pressed="'+on+'">'+esc(l)+(nb===undefined?'':' <i>'+nb+'</i>')+'</button>';
  const actifs=[].concat(...FM_FAM.map(f=>f.L().filter(([v])=>FM[f.k].has(v)).map(([v,l])=>'<button class="pp actif" data-act="fm" data-v="'+f.k+':'+v+'" aria-label="Enlever le filtre '+esc(l)+'">'+esc(l)+' ×</button>'))).join('');
  let h='<div class="fm"><div class="fm-t"><button class="discret or" data-act="fm" data-v="ouv" aria-expanded="'+FM.ouv+'">'+(FM.ouv?'Fermer les filtres':'Filtrer et trier'+(n?' ('+n+')':''))+'</button><span>'+(n?vus+' sur '+pl(L.length,'joueur'):pl(L.length,'joueur'))+'</span>'+(n?'<button class="lien" data-act="fm" data-v="vider">Tout effacer</button>':'')+'</div>';
  if(!FM.ouv)return h+(actifs?'<div class="pastilles-peuple">'+actifs+'</div>':'')+'</div>';
  FM_FAM.forEach(f=>{const base=L.filter(p=>passeFiltres(p,f.k));h+='<div class="fm-l" role="group" aria-label="'+f.nom+'"><b>'+f.nom+'</b><div class="pastilles-peuple">'+f.L().map(([v,l])=>chip(f.k,v,l,FM[f.k].has(v),base.filter(p=>f.de(p,v)).length)).join('')+'</div></div>'});
  return h+'<div class="fm-l" role="group" aria-label="Trier"><b>Trier</b><div class="pastilles-peuple">'+FM_TRIS.map(([v,l])=>chip('tri',v,l,FM.tri===v)).join('')+'</div></div></div>'}
function listeFiltree(L,ligne,moi){const F=L.filter(p=>passeFiltres(p)),note=p=>notePoste(p,p.vu||null);
  if(!F.length)return'<div class="panneau">Aucun joueur ne correspond en ce moment. <button class="lien" data-act="fm" data-v="vider">Tout effacer</button></div>';
  if(FM.tri==='poste')return groupesPoste(F,ligne,moi);
  return F.slice().sort(FM.tri==='note'?(a,b)=>note(b)-note(a):FM.tri==='prix'?(a,b)=>fmPrix(a)-fmPrix(b):(a,b)=>(a.age||25)-(b.age||25)).map(ligne).join('')}
/* LABO : le marché en liste compacte (une ligne par joueur) ; toucher une ligne déplie sa carte complète */
let marcheOuvert=null;
function vueCompacte(){try{return localStorage.getItem('wb-marche-det')!=='1'}catch(e){return true}}
/* LABO : au marché, d'un coup d'œil : mieux ou moins bien que mon meilleur joueur au même poste */
function flecheCompare(p,vu){const moi=moiT();if(!moi)return'';const v=notePoste(p,vu||null);
  const L=moi.joueurs.filter(x=>x.id!==p.id&&x.poste===p.poste&&!x.mort&&!x.pret&&!x.temp);
  if(!L.length)return'<span class="cmp neuf" title="Vous n\'avez aucun joueur à ce poste">✚ poste vide chez vous</span>';
  const b=L.reduce((a,x)=>notePoste(x)>notePoste(a)?x:a),d=v-notePoste(b);
  return'<span class="cmp '+(d>=3?'mieux':d<=-3?'moins':'egal')+'" title="Comparé à '+esc(b.nom)+', votre meilleur '+p.poste.toLowerCase()+' ('+notePoste(b)+')">'+(d>=3?'↑ +'+d+' sur ':d<=-3?'↓ '+d+' sur ':'≈ ')+esc(String(b.nom).split(' ')[0])+'</span>'}
/* 16/12 : une légende au marché se voit en clair dans la liste (mot « Légende » et son pouvoir, expliqué d'un toucher) */
/* 18/12 (MAJ inter saison 1-2, étape 3) : vendre un joueur à son prix, depuis sa fiche (ligue : au marché commun aux enchères ; solo : offres de l'ordinateur) */
/* 23/12 (Juju : « un joueur ne trouve toujours pas comment vendre ») : la vente était une ligne repliée tout en bas de la fiche. Désormais :
   un vrai bouton « Vendre ce joueur » sur la fiche (`venteVoir`, qui déplie le bloc et l'amène à l'écran) et, au marché, « Vendre un de mes joueurs » (`venteListe`) qui liste l'effectif. */
let venteOuv=null,venteListe=false;
function blocVendreMarche(moi){if(typeof valeurVente!=='function'||!moi)return'';const EL=!!S.enLigue;
  const J=moi.joueurs.filter(p=>!p.mort&&!p.pret&&!p.loc&&!p.temp&&!p.krom&&!p.nouveau),enV=J.filter(p=>p.enVente);
  let h='<div class="panneau vendre-m"><div class="vendre-tete"><div>'+(enV.length?'<p class="note">'+enV.length+' en vente : '+enV.map(p=>esc(p.nom)+' ('+p.enVente.prix+' po)').join(', ')+'.</p>':'')+'</div>'
    +'<button class="discret or" data-act="venteListe" aria-expanded="'+venteListe+'">'+(venteListe?'Fermer':'Vendre un de mes joueurs')+'</button></div>';
  if(venteListe){h+='<p class="note" style="margin:8px 0 4px">Touchez le joueur à vendre : vous réglerez son prix sur sa fiche. '+(EL?'Il part aux enchères du marché commun, et vous touchez le prix moins 10 %.':'Un club de l\'ordinateur l\'achète à votre prix, moins 10 %.')+'</p><div class="vendre-liste">'
      +J.slice().sort((a,b)=>valeurVente(b)-valeurVente(a)).map(p=>{const e=p.enVente?null:venteImpossible(S,moi,p);
        return'<button class="vendre-l'+(e?' non':'')+'" data-act="venteChoix" data-id="'+p.id+'"><span><b>'+esc(p.nom)+'</b><small>'+esc(POSTES[p.poste].court)+' · '+notePoste(p)+' · '+p.age+' ans</small></span><span class="vendre-px">'+(p.enVente?'en vente '+p.enVente.prix+' po':e?'pas vendable':'≈ '+Math.min(valeurVente(p),bornesVente(p)[1])+' po')+'</span></button>'}).join('')+'</div>'}
  return h+'</div>'}
function blocVente(p,moi){/* 22/12 (Juju) : le bouton est toujours là, un ami ne trouvait pas comment vendre pendant le mercato d'intersaison (la nouveauté « vente » n'ouvrait qu'au 4e match) */if(typeof valeurVente!=='function'||!moi||!moi.joueurs.includes(p)||p.loc)return'';
  const v0=valeurVente(p),[a,b]=bornesVente(p),EL=!!S.enLigue,v=Math.min(v0,b);
  if(p.enVente){const o=p.offreV;return'<div class="panneau vente-bloc"><p style="margin-top:0"><b>En vente</b> : prix de départ '+p.enVente.prix+' po'+(EL?' (mise minimale au marché commun, au prochain grand mercato ou à l\'intersaison ; '+(p.sexe==='f'?'elle':'il')+' joue chez vous jusqu\'au dépouillement).':'.')+'</p>'
    +(o?'<p class="note">'+esc(o.clubNom)+' propose <b>'+o.montant+' po</b> (moins 10 % de commission : '+(o.montant-Math.round(o.montant*VENTE.comm))+' po pour vous). L\'offre tient jusqu\'au prochain match.</p><div class="actions"><button class="discret or" data-act="venteAccepter">Accepter '+o.montant+' po</button></div>':(!EL?'<p class="note">Aucune offre au prix pour l\'instant : les clubs de l\'ordinateur regardent après chaque match.</p>':''))
    +'<div class="actions"><button class="discret" data-act="venteRetirer">Retirer de la vente</button></div></div>'}
  const e=venteImpossible(S,moi,p);
  return'<details class="regles vente-bloc"'+(venteOuv===p.id?' open':'')+'><summary>Vendre '+(EL?'au mercato':'à un autre club')+' <small>(conseillé : bien mieux que le renvoi)</small></summary>'
    +(e?'<p class="note">'+esc(e)+'</p>':'<p class="note" style="margin-top:6px">Valeur estimée au marché : <b>'+v0+' po</b>. '+(prixBloque(p)?'<b>Acheté '+p.cout+' po il y a peu : pas plus cher que ça avant '+(MATCHS_AVANT_REVENTE-p.arr>1?'deux matchs':'le prochain match')+'.</b> ':'')+(EL?'Il entre au marché commun (au grand mercato de mi-saison ou à l\'intersaison) aux enchères à l\'aveugle, marqué « mis en vente par '+esc(moi.court)+' » ; mise minimale = votre prix ; vous touchez le prix final moins 10 % de commission de la ligue. Sans mise, il reste chez vous.':'Les clubs de l\'ordinateur font une offre de temps en temps : au prix, la vente se fait toute seule ; en dessous, vous choisissez. Commission de l\'agent : 10 %.')+'</p>'
      +'<label for="vente-prix" class="vente-l">Prix de départ : <b id="vente-aff">'+v+'</b> po <small>('+a+' à '+b+')</small></label><input type="range" id="vente-prix" min="'+a+'" max="'+b+'" step="1" value="'+v+'" oninput="document.getElementById(\'vente-aff\').textContent=this.value" aria-label="Prix de départ">'
      +'<div class="actions"><button class="discret or" data-act="venteGo">Mettre en vente</button></div>')+'</details>'}
function legLigne(p){if(!p||!p.leg)return'';const P=(typeof POUVOIRS!=='undefined'&&p.pv&&POUVOIRS[p.pv])?pvVu(p.pv,p):null;return'<span class="lm-leg"'+(P?aide(P.nom+' : '+P.desc):'')+'>✦ Légende'+(P?' · '+esc(P.nom):'')+'</span>'}
function ligneMarche(p){const prix=prixMarche(S,p),v=p.vu||p;
  return'<button class="ligne-marche'+(p.leg||p.espece?' leg':'')+'" data-act="ouvrirMarche" data-id="'+p.id+'"><span class="lm-img '+cad(p,p.vu)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><span class="lm-c"><b>'+(p.leg?'✦ ':'')+esc(p.nom)+'</b>'+cranes(p.id)+'<small>'+p.poste+' · '+nomPeuple(p)+(notesDetaillees()||(p.age||25)>=30?' · '+ageCourt(p):'')+(p.coeur?' · coup de cœur':'')+(p.rumeur?' · <span style="color:var(--or)">la rumeur disait vrai</span>':'')+'</small>'+legLigne(p)+flecheCompare(p,p.vu)+'</span><span class="lm-n"><b>'+notePoste(p,v)+'</b><small>poste</small></span><span class="lm-p">'+(prix?prix+' po':'Gratuit')+'</span></button>'}
/* LABO : les conseils de Barnabus. Trois conseils avant la première journée de chaque saison (onglet Match), et, en mode simple,
   une bulle d'aide en haut de chaque onglet. Calculés à partir de l'état du club, sans rien changer au jeu. */
function conseilsBarnabus(){const moi=moiT(),{tit}=onzeDe(moi),C=[],pr=p=>esc(String(p.nom).split(' ')[0]);
  const add=(t,b)=>{if(C.length<6)C.push({t,b:b||''})};
  const bEq='<button class="discret" data-act="sous" data-v="vestiaire:equipe">Équipe</button>',bStaff='<button class="discret" data-act="vue-club" data-v="staff">Encadrement</button>';
  {const ae=alerteEffectif();if(ae)add(ae.t,ae.b)}
  const cpF=compterPostes(tit);POSTES_BASE.filter(po=>!tit.some(p=>p.poste===po&&!p.temp)&&!couvertTQ(tit,po)).slice(0,1).forEach(po=>{if(Math.max(...POSTES_BASE.map(x=>cpF[x]))<5)add('Pas de '+po.toLowerCase()+' titulaire : mettez-en un.',bEq)});
  const las=tit.filter(p=>!p.temp&&p.forme<50);if(las.length)add('<b>'+las.map(pr).join(', ')+'</b> '+(las.length>1?'sont épuisés':'est épuisé')+' : au banc.',bEq);
  if(!moi.staff.prep)add('Pas de kiné : c\'est la première embauche à faire.',bStaff);
  etatsDe(moi,tit).filter(e=>e.rival).slice(0,1).forEach(e=>add('Attention, <b>'+esc(e.nom)+'</b> sur le terrain : ces peuples ne se supportent pas.',bEq));
  const sigs=tacDispo().filter(k=>!TACTIQUE_IDS.includes(k)&&k!==S.choix.tactique);if(sigs.length)add('Avec vos titulaires, la signature <b>'+esc(nomCourt(sigs[0]))+'</b> est jouable (① Plan de jeu).');
  if(!moi.staff.strat)add('Sans stratège, on joue à l\'aveugle sur le plan d\'en face.',bStaff);
  const surm=moi.joueurs.filter(p=>dispo(p)&&p.forme<55&&p.entr&&p.entr!=='repos');if(surm.length)add(pl(surm.length,'joueur fatigué','joueurs fatigués')+' s\'entraîne'+(surm.length>1?'nt':'')+' encore : repos conseillé.','<button class="discret" data-act="repos-fatigues">Les reposer</button>');
  add('Dans le doute : <b>Équilibré</b>, au centre de la roue. Rien ne le contre.');
  add('Pas le temps ? « Régler comme le coach » règle tout en un geste.','<button class="discret or" data-act="coach">Régler comme le coach</button>');
  return C}
const bulleBarnabus=(txt,btn,cl)=>'<div class="bulle-barn'+(cl?' '+cl:'')+'"><img src="img/guide_barnabus.jpg" alt="" width="40" height="40"><div><b>Barnabus</b><p>'+txt+'</p>'+(btn?'<div class="ligne-boutons">'+btn+'</div>':'')+'</div></div>';
function cleConseils(){return'wb-conseils:'+(S.enLigue?'L':partieId||'')+':'+moiT().nom+':'+S.saison}
function conseilsAvantJ1(){if(S.phase!=='saison'||(S.jour||0)!==0)return'';try{if(localStorage.getItem(cleConseils()))return''}catch(e){}
  const C=conseilsBarnabus().slice(0,3);
  return'<section class="bloc"><div class="panneau carnet-barnabus"><div class="tuto-qui"><img src="img/guide_barnabus.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>trois conseils avant le coup d\'envoi</small></div></div>'
    +'<ol class="raisons conseils-barn">'+C.map(c=>'<li>'+c.t+(c.b?'<div class="ligne-boutons">'+c.b+'</div>':'')+'</li>').join('')+'</ol>'
    +'<div class="ligne-boutons"><button class="discret or" data-act="conseilsLu">Merci Barnabus</button></div></div></section>'}
const BULLES_SIMPLES={equipe:'Les <b>titulaires</b> jouent ; le <b>banc</b> entre si quelqu\'un se blesse.',
  entr:'Sous 55 de forme : <b>repos</b>. Sinon, on travaille une note.',
  marche:'Une recrue qui <b>s\'entend avec la bande</b> vaut mieux qu\'une vedette fâchée avec tous.'};
function bulleSimple(onglet){if(!modeSimple())return'';if(onglet==='match'){const c=conseilsBarnabus()[0];return c?bulleBarnabus(c.t,c.b):''}return BULLES_SIMPLES[onglet]?bulleBarnabus(BULLES_SIMPLES[onglet]):''}
/* LABO : l'album du club — tous ceux qui ont porté le maillot */
const SORT_ALB={parti:'Parti',libere:'Libéré',retraite:'Retraité',mort:'Mort au combat'};
function albumDe(T){const g=G(S,T),A=Object.assign({},g.album||{});
  T.joueurs.forEach(p=>{if(p.temp||p.pret)return;const a=Object.assign({},A[p.id]||{id:p.id,s0:S.saison},{nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,sexe:p.sexe,leg:p.leg||null,espece:p.espece||null,m:p.matchs||0,b:p.buts||0,ici:true});delete a.sort;A[p.id]=a});
  return Object.values(A)}
/* LABO : les vignettes de l'album, façon Panini. Des emplacements à remplir avec les joueurs qui ont porté le maillot. */
const saisonsClub=a=>((a.ici?S.saison:(a.fin||a.s0||1))-(a.s0||1)+1);
function VIGNETTES(){return RACE_IDS.map(r=>({k:'r-'+r,t:'Un'+(RACES[r].f?'e':'')+' '+String(RACES[r].nom).toLowerCase(),f:a=>a.race===r&&!a.espece}))
  .concat([{k:'masto',t:'Un mastodonte',f:a=>!!a.espece},{k:'leg',t:'Une légende',f:a=>!!a.leg},{k:'joueuse',t:'Une joueuse',f:a=>a.sexe==='f'},
    {k:'n9',t:'Un match à 9/10',f:a=>!!(a.top&&a.top.n>=9)},{k:'n10',t:'Un 10/10 : carte brillante',f:a=>!!(a.top&&a.top.n>=10),brille:true},
    {k:'fidele',t:'Trois saisons au club',f:a=>saisonsClub(a)>=3},{k:'buteur',t:'10 buts',f:a=>(a.b||0)>=10},{k:'m50',t:'50 matchs',f:a=>(a.m||0)>=50},
    {k:'retraite',t:'Une retraite chez nous',f:a=>a.sort==='retraite'},{k:'mort',t:'Tombé au combat',f:a=>a.sort==='mort'}])}
function vignettesAlbum(L){return VIGNETTES().map(v=>{const x=L.filter(v.f).sort((a,b)=>(b.top?b.top.n:0)-(a.top?a.top.n:0)||(b.m||0)-(a.m||0))[0];return Object.assign({a:x||null},v)})}
function pageVignettes(L){const V=vignettesAlbum(L),n=V.filter(v=>v.a).length;
  return'<div class="vig-page"><h3>Les vignettes <small>'+n+' / '+V.length+'</small></h3><div class="vig-grille">'+V.map(v=>v.a
    ?'<div class="vig on'+(v.brille?' brille':'')+(v.a.sort==='mort'?' sepia':'')+'" title="'+esc(v.a.nom)+'"><img alt="" loading="lazy" src="'+img(v.a.race,v.a.tete)+'"><span>'+esc(v.t)+'</span><b>'+esc(String(v.a.nom).split(' ')[0])+'</b></div>'
    :'<div class="vig vide"><i>?</i><span>'+esc(v.t)+'</span></div>').join('')+'</div>'
    +(n===V.length?'<p class="ok" style="margin:6px 0 0">Page complète ! Votre album est un collector.</p>':'<p class="note" style="margin:6px 0 0">Chaque joueur qui porte le maillot peut remplir une case, même après son départ.</p>')+'</div>'}
function carteAlbum(a){const peuple=a.espece&&ESPECES[a.espece]?ESPECES[a.espece].nom:(RACES[a.race]||{nom:''}).nom,ans=a.ici?'depuis la saison '+a.s0:'saison'+(a.fin>a.s0?'s '+a.s0+' à '+a.fin:' '+a.s0);
  const sort=a.ici?'':'<span class="alb-sort '+a.sort+'">'+(a.sort==='mort'?'✝ ':'')+SORT_ALB[a.sort]+(a.sort==='parti'&&a.chez?' chez '+esc(a.chez):'')+'</span>';
  return'<div class="alb-carte'+(a.ici?'':' passe')+(a.leg?' leg':'')+(a.top&&a.top.n>=10?' brille':'')+'"><div class="alb-img"><img alt="" loading="lazy" src="'+img(a.race,a.tete)+'">'+sort+'</div>'
    +'<b>'+esc(a.nom)+'</b><small>'+esc(a.poste||'')+' · '+esc(peuple)+'</small><small>'+ans+'</small>'
    +'<small>'+pl(a.m||0,'match')+' · '+pl(a.b||0,'but')+'</small>'
    +(a.top?(revoirDe(a)?'<button class="alb-top lien" data-act="albRev" data-id="'+a.id+'" aria-label="Revoir ce match">★ '+fr(a.top.n)+'/10 contre '+esc(a.top.adv)+' ('+a.top.sc+', saison '+a.top.s+') ›</button>':'<small class="alb-top">★ '+fr(a.top.n)+'/10 contre '+esc(a.top.adv)+' ('+a.top.sc+', saison '+a.top.s+')</small>'):'')+((a.jal||[]).length?'<small class="alb-jal"'+aide(a.jal.join(' · '))+'>✦ '+pl(a.jal.length,'grand moment','grands moments')+'</small>':'')+'</div>'}
/* LABO 10/10 (t5) : « À revoir » dans l'album (jamais sur la fiche : Juju a refusé « Ses grands moments » sur la fiche).
   Le plus beau match d'un joueur, rejoué en trois lignes tirées du récit de la gazette. Les gazettes ne gardent que 14 numéros :
   en solo, les trois lignes sont mises de côté le jour du match (S.revoir, facultatif, rien à migrer) ; en ligue, on les cherche dans les numéros reçus. */
function lignesRevoir(g,nom){if(!g||!g.article||!nom)return null;const pr=String(nom).split(' ')[0],re=new RegExp('(^|[^\\wÀ-ÿ])('+nom.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'|'+pr.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\wÀ-ÿ])');
  const P=(g.article.paras||[]).filter(x=>x&&x.t&&re.test(x.t)),fort=P.filter(x=>x.but!==undefined||x.bl||x.sig),L=(fort.length>=3?fort:fort.concat(P.filter(x=>!fort.includes(x)))).slice(0,3);
  L.sort((a,b)=>(parseInt(a.m)||0)-(parseInt(b.m)||0));return L.length?L.map(x=>({m:x.m||'',t:x.t,but:x.but!==undefined&&x.nous!==false})):null}
function gazetteDu(s,j){return(S.gazettes||[]).find(x=>x.saison===s&&x.jour===j&&!x.amical&&x.article)||null}
function noterRevoir(){if(!S||S.enLigue||S.multi)return;const T=moiT(),g=G(S,T),A=g&&g.album;if(!A)return;const gz=S.gazettes[S.gazettes.length-1];if(!gz||gz.amical)return;
  const R0=S.revoir||{};Object.values(A).forEach(a=>{if(!a.top||a.top.s!==gz.saison||a.top.j!==gz.jour)return;const L=lignesRevoir(gz,a.nom);if(L)R0[a.id]={s:a.top.s,j:a.top.j,n:a.top.n,titre:gz.article.titre||'',sc:gz.article.score||'',L}});
  const ids=new Set(Object.keys(A));Object.keys(R0).forEach(k=>{if(!ids.has(k))delete R0[k]});if(Object.keys(R0).length)S.revoir=R0}
let albRev=null;
function revoirDe(a){if(!a||!a.top)return null;const r=S.revoir&&S.revoir[a.id];if(r&&r.s===a.top.s&&r.j===a.top.j)return r;
  const gz=gazetteDu(a.top.s,a.top.j),L=lignesRevoir(gz,a.nom);return L?{s:a.top.s,j:a.top.j,n:a.top.n,titre:gz.article.titre||'',sc:gz.article.score||'',L}:null}
/* LABO 10/10 (t7) : « À revoir » ne montre qu'un vrai temps fort : une victoire (note 7 ou plus), ou un nul à 8+, ou un 9/10 quel que soit le score,
   et seulement si le joueur y marque ou si le match est gagné. Sinon rien (pas de défaite 0–2 à 6/10). Les victoires passent devant, puis la note, puis les buts. */
function tempsFort(a){if(!a||!a.top)return 0;const m=String(a.top.sc||'').match(/(\d+)\s*[-–]\s*(\d+)/),r=revoirDe(a);if(!m||!r)return 0;
  const nous=+m[1],eux=+m[2],n=a.top.n||0,but=r.L.some(x=>x.but);
  if(nous>eux&&n>=7)return 300+n*10+(but?5:0);if(nous===eux&&n>=8&&but)return 200+n*10;if(n>=9&&but)return 100+n*10;return 0}
function blocRevoir(L){const avec=L.filter(a=>tempsFort(a)>0),choisi=albRev!==null&&L.find(x=>String(x.id)===String(albRev)&&x.top&&revoirDe(x));if(!avec.length&&!choisi)return'';
  const a=choisi||avec.sort((x,y)=>tempsFort(y)-tempsFort(x)||(y.m||0)-(x.m||0))[0],r=revoirDe(a);
  return'<div class="alb-revoir"><span class="ar-k">À revoir</span><div class="ar-tete"><img alt="" src="'+img(a.race,a.tete)+'"><div><b>'+esc(a.nom)+'</b><small>'+fr(r.n)+'/10 · saison '+r.s+', journée '+r.j+'</small><small class="ar-sc">'+esc(r.sc)+'</small></div></div>'
    +'<ol class="ar-l">'+r.L.map(x=>'<li'+(x.but?' class="but"':'')+'>'+(x.m?'<span class="min">'+esc(String(x.m))+'</span>':'')+esc(x.t)+'</li>').join('')+'</ol>'
    +(avec.length>1?'<p class="note" style="margin:4px 0 0">Touchez une étoile ★ sous un joueur pour revoir son plus beau match.</p>':'')+'</div>'}
function vueAlbum(){const moi=moiT(),L=albumDe(moi),ici=L.filter(a=>a.ici),passes=L.filter(a=>!a.ici);
  const F={tous:L,ici,passes,top:L.filter(a=>a.top&&a.top.n>=8)};const V=(F[albF]||L).slice().sort((x,y)=>(y.ici?1:0)-(x.ici?1:0)||(y.fin||99)-(x.fin||99)||(y.m||0)-(x.m||0));
  const best=L.filter(a=>a.top&&a.top.n>=7).sort((x,y)=>y.top.n-x.top.n||(y.m||0)-(x.m||0))[0],morts=passes.filter(a=>a.sort==='mort').length;
  let h='<div class="voile haut" data-act="voile"><div class="fiche guide album alb" role="dialog" aria-label="Album du club"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'
    +'<h2>Album du club</h2><p class="alb-sous">'+pl(L.length,'joueur a porté','joueurs ont porté')+' le maillot</p>'
    +'<p class="note" style="margin-top:0">'+pl(ici.length,'dans l\'effectif','dans l\'effectif')+' · '+pl(passes.length,'ancien','anciens')+(morts?' · '+morts+' tombé'+(morts>1?'s':'')+' au combat':'')+(best?' · plus beau match du club : <b>'+esc(best.nom)+'</b>, '+best.top.n+'/10':'')+'</p>'
    +blocRevoir(L)+pageVignettes(L)
    +'<div class="seg alb-f">'+[['tous','Tous'],['ici','Effectif'],['passes','Anciens'],['top','8/10 et plus']].map(([k,t])=>'<button data-act="albF" data-v="'+k+'" aria-pressed="'+(albF===k)+'">'+t+'</button>').join('')+'</div>'
    +(V.length?'<div class="alb-grille">'+V.map(carteAlbum).join('')+'</div>':'<p class="note">Personne pour l\'instant.</p>')
    +'<p class="note">L\'album se remplit tout seul : chaque joueur qui porte le maillot y entre et y reste, même après son départ. Son plus beau match est retenu après chaque journée.</p></div></div>';
  return h}
/* LABO : la mission du chineur */
let chineP='Cogneur',chineR='';
function blocChine(moi){if(S.multi||S.enLigue||!ouvert('coups'))return'';const g=G(S,moi),c=g.chine;
  let h='<section class="bloc"><h2>Mission du chineur <small>un joueur sur mesure</small></h2><div class="panneau chine">';
  if(!chineDispo(S,moi))return h+'<p class="note" style="margin:0">Embauchez un chineur (onglet Club) : il pourra partir chercher pour vous un joueur précis, au niveau de votre équipe.</p></div></section>';
  if(c&&c.trouves){h+='<p style="margin:0 0 8px">'+esc(moi.staff.chin.nom)+' est rentré avec deux candidats '+(c.race?esc(RACES[c.race].pl.toLowerCase())+' ':'')+'au poste de '+c.poste.toLowerCase()+'. Ses notes sont sûres : il les a vus jouer.</p><div class="effectif">'
      +c.trouves.map(p=>'<div class="carte">'+vignette(p,'#c9a227')+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><div style="font-size:13px;color:var(--creme-sourde)">'+p.poste+' '+esc(nomPeuple(p).toLowerCase())+' · note '+notePoste(p)+' · FOR '+p.f+' · VIT '+p.v+' · ADR '+p.t+'</div><div style="font-size:13px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(marge(p)))+' · '+ageCourt(p)+'</div></div>'
        +'<div class="achat"><div class="prix-po num">'+prixChine(p)+' po</div><button class="discret or" data-act="chine-signer" data-id="'+p.id+'"'+(moi.or<prixChine(p)||!peutRecruter(S,moi,p)?' disabled':'')+'>Signer</button></div></div>').join('')
      +'</div><p class="note">Vous ne pouvez en signer qu\'un. <button class="lien" data-act="chine-renoncer">Renoncer aux deux</button></p>';
    return h+'</div></section>'}
  if(c){const rest=Math.max(1,c.fin-(S.saison*100+(S.jour||0)));return h+'<p style="margin:0">'+esc(moi.staff.chin.nom)+' est parti chercher '+(c.race?'un '+c.poste.toLowerCase()+' '+esc(RACES[c.race].nom.toLowerCase()):'un '+c.poste.toLowerCase())+'. Retour dans '+pl(rest,'journée')+'.</p></div></section>'}
  const cout=coutChine(S,moi);
  h+='<p style="margin:0 0 8px">Votre chineur part chercher <b>exactement</b> le joueur qu\'il vous faut, au niveau de votre équipe (note '+niveauEquipe(moi)+'), parfois mieux. Il revient au bout de '+pl(delaiChine(moi),'journée')+' avec deux candidats, à signer au prix du marché.</p>'
    +'<div class="ligne-boutons"><label class="lg-mini">Poste <select data-act="chine-p">'+POSTE_IDS.map(k=>'<option'+(k===chineP?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'
    +'<label class="lg-mini">Peuple <select data-act="chine-r"'+(chineP==='Pilier'?' disabled':'')+'><option value="">Peu importe</option>'+RACE_IDS.map(k=>'<option value="'+k+'"'+(k===chineR?' selected':'')+'>'+esc(RACES[k].nom)+'</option>').join('')+'</select></label></div>'
    +'<button class="discret or" data-act="chine-go" style="margin-top:8px"'+(moi.or<cout?' disabled':'')+'>Envoyer en mission ('+cout+' po)</button>';
  return h+'</div></section>'}
/* LABO : acheter chez un rival */
function blocRival(p,T){const moi=moiT(),e=achatRivalPossible(S,moi,T,p),prix=prixRival(S,T,p);
  if(e&&/légende|passage|amis/.test(e))return'';
  return'<div class="panneau compact rival-achat" style="margin-top:10px"><b>L\'acheter à '+esc(T.court)+'</b><p class="note" style="margin:4px 0 8px">Une offre qu\'on ne refuse pas : '+prix+' po. '+esc(T.court)+' recrutera un remplaçant et vous en gardera rancune. '+RIVAUX_MAX+' achats de ce genre par saison au plus.</p>'
    +(e?'<p class="note alerte" style="margin:0">'+esc(e)+'</p>':'<button class="discret or" data-act="rival-acheter" data-id="'+p.id+'"'+(moi.or<prix?' disabled':'')+'>Acheter pour '+prix+' po</button>')+'</div>'}
/* LABO (15/12) : le marché tient en une ligne d'en-tête : ce qui manque, un « ? » pour le détail, la mission du chineur repliée */
let chineOuv=false,marcheOng='merc'; /* 25/12 : la porte ouverte de « Recruter » en solo : merc (le mercato), chin (le chineur), esp (les espoirs) */
/* LABO (15/12, Juju) : le marché rangé par poste (le poste qui manque en premier) */
function groupesPoste(L,ligne,moi){let manque=[];try{manque=postesManquants(moi)||[]}catch(e){}
  const postes=[...new Set(L.map(p=>p.poste))].sort((a,b)=>(manque.includes(b)-manque.includes(a))||POSTE_IDS.indexOf(a)-POSTE_IDS.indexOf(b));
  /* 28/12 : une liste longue se replie par poste (le mercato faisait 2,6 écrans) : ouvert = le poste qui manque (sinon le premier), et tout poste où j'ai misé ; un filtre posé ouvre tout */
  const pli=L.length>8&&!(typeof fmNb==='function'&&fmNb()),mise=p=>typeof LG!=='undefined'&&LG.mises&&LG.mises[p.id]!==undefined,ouvre=po=>manque.includes(po)||(!manque.some(m=>postes.includes(m))&&po===postes[0])||L.some(p=>p.poste===po&&mise(p));
  if(UN_ECRAN)return postes.map(po=>{const G=L.filter(p=>p.poste===po).sort((a,b)=>notePoste(b,b.vu||null)-notePoste(a,a.vu||null));
    return'<div class="gp-g"><div class="gp-t">'+esc((POSTES[po]||{pl:po}).pl)+' <small>'+G.length+'</small>'+(manque.includes(po)?' <span class="gp-m">il vous en manque</span>':'')+'</div>'+G.map(ligne).join('')+'</div>'}).join(''); /* 02/01 : des pages au lieu de volets */
  if(pli)return postes.map(po=>{const G=L.filter(p=>p.poste===po).sort((a,b)=>notePoste(b,b.vu||null)-notePoste(a,a.vu||null)),px=G.map(p=>fmPrix(p)).filter(x=>x>0),nm=G.filter(mise).length;
    return'<details class="gp" data-et="gp-'+po+'"'+(ouvre(po)?' open':'')+'><summary class="gp-t"><b>'+esc((POSTES[po]||{pl:po}).pl)+' <small>'+G.length+'</small></b>'+(manque.includes(po)?'<span class="gp-m">il vous en manque</span>':'')+(nm?'<span class="gp-n">'+pl(nm,'mise')+'</span>':'')+'<span class="gp-r">jusqu\'à '+(G[0].vu?'~':'')+notePoste(G[0],G[0].vu||null)+(px.length?' · dès '+Math.min(...px)+' po':'')+'</span></summary><div class="effectif lg-vivier">'+G.map(ligne).join('')+'</div></details>'}).join('');
  return postes.map(po=>{const G=L.filter(p=>p.poste===po).sort((a,b)=>notePoste(b,b.vu||null)-notePoste(a,a.vu||null));
    return'<div class="gp-t">'+esc((POSTES[po]||{pl:po}).pl)+' <small>'+G.length+'</small>'+(manque.includes(po)?' <span class="gp-m">il vous en manque</span>':'')+'</div>'+G.map(ligne).join('')}).join('')}
function vueMarcheEssai(){if(!notionVue('marche'))return'<section class="bloc">'+bulleBarnabus('Le marché ouvre après la <b>'+NOTIONS.marche.j+'e journée</b>. D\'ici là, apprenez à connaître vos gars : on ne remplace pas quelqu\'un qu\'on n\'a pas vu jouer.','<button class="discret" data-act="notionForce" data-v="marche">Ouvrir le marché tout de suite</button>')+'</section>';
  const moi=moiT(),manque=postesManquants(moi),n=niv(moi,'chin'),g=G(S,moi),c=g.chine;
  const chineVisible=!S.multi&&!S.enLigue&&ouvert('coups'),chineAuto=c&&c.trouves;
  /* 25/12 (simplification, Juju) : trois portes, comme en ligue : Le mercato (marché, ventes, échanges), Le chineur (sa mission), Les espoirs (draft d'intersaison) */
  if(marcheOng==='chin'&&!chineVisible)marcheOng='merc';const eE=espoirsEtat();
  let h=boutonTiroir()+'<div class="sous portes" role="tablist">'+[['merc','Le mercato',''],chineVisible?['chin','Le chineur',chineAuto?'!':'']:null,['esp','Les espoirs',eE&&!eE.n&&!eE.passe?'!':'']].filter(Boolean).map(([k,l,b])=>'<button role="tab" data-act="marcheOng" data-v="'+k+'" aria-selected="'+(marcheOng===k)+'">'+l+(b?' <i>'+b+'</i>':'')+'</button>').join('')+'</div>';
  if(marcheOng==='chin')return h+blocChine(moi);
  if(marcheOng==='esp')return h+'<section class="bloc">'+porteEspoirs()+'</section>';
  h+=bulleSimple('marche');if(S.phase==='inter')h+=vueEchanges();
  if(UN_ECRAN)return h+ueMarche(S.marche,p=>marcheOuvert!==p.id?ligneMarche(p):carteMarche(p),moi);
  h+=blocVendreMarche(moi); /* 23/12 : vendre depuis le marché */
  const info=(n>=0?esc(moi.staff.chin.nom)+' ('+NIV[n].toLowerCase()+') vous propose '+K.marche[n+1]+' joueurs aux mercatos, notes estimées à ±'+K.bruit[n+1]+'.':'Sans chineur, vous voyez peu de joueurs et leurs notes sont très approximatives (±'+K.bruit[0]+').')+' '+(huissiers(S)?'Les huissiers bloquent les recrutements payants tant que la caisse est dans le rouge.':effectifPlein(moi)?'Effectif complet : une recrue ira en attente (1 place).':'Une recrue arrive tout de suite et peut jouer dès le prochain match.')+' Entre deux mercatos, seulement ses trouvailles. Repère : 3 cogneurs, 2 coureurs, 1 passeur.';
  /* 18/12 (MAJ inter saison 1-2) : solo, contre le power creep : le grand mercato à la mi-saison, sinon les seules trouvailles du chineur */
  if(!S.enLigue&&!S.multi&&typeof fenetreSolo==='function'){const fen=fenetreSolo(S),mi=Math.floor((S.calendrier||[]).length/2);
    h+='<div class="panneau'+(fen==='grand'?' lg-grand':'')+'" style="margin-bottom:8px">'+(fen==='grand'?'<b>Le grand mercato de mi-saison</b> : beaucoup plus de joueurs, jusqu\'au prochain match '+qm('Ensuite, seulement les trouvailles de votre chineur jusqu\'à l\'intersaison.')
      :fen==='inter'?'<b>Mercato ouvert</b> : le marché complet, jusqu\'au premier match de la saison.'
      :'<b>Entre deux mercatos</b> : seulement les trouvailles de votre chineur. Le grand mercato ouvre '+((S.jour||0)<mi?'après la journée '+mi:'à l\'intersaison')+'. On garde ses joueurs et on s\'y attache !')+'</div>'}
  h+='<section class="bloc"><h2>Agents libres</h2><div class="marche-tete"><span>'+(manque.length?'Il vous manque : <b>'+manque.map(x=>x.toLowerCase()).join(', ')+'</b>':'Tous les postes sont couverts')+' '+qm(info)+'</span>'
    +'</div>'; /* 25/12 : la mission du chineur a sa porte (« Le chineur ») */
  h+=panneauFiltres(S.marche);
  h+='<div class="effectif">'+listeFiltree(S.marche,p=>marcheOuvert!==p.id?ligneMarche(p):carteMarche(p),moi)+'</div></section>';
  return h}
function vueMarche(){return vueMarcheEssai()}
/* LABO 10/10 (t7) : trois repères par joueur, comme ailleurs (note au poste, forme, état) ; le détail est sur la fiche (toucher le nom) */
function reperes3(p){const e=etatJ(p),f=Math.round(p.forme);
  return'<span class="rep3"><span'+aide(AIDE.poste)+'>poste <b>'+notePoste(p)+'</b></span><span'+aide(AIDE.Forme)+'>forme <b class="'+(f>=65?'b':f>=55?'m':'f')+'">'+f+'</b></span><span class="et '+e.c+'"'+aide(e.t)+'>'+e.s+'</span></span>'}
function vueEchanges(){
  const moi=moiT();const I=S.inter;
  let h='<section class="bloc"><h2>Bourse aux échanges <small>'+I.faits+' sur '+MAX_ECHANGES+' échanges</small></h2>';
  h+='<div class="panneau" style="margin-bottom:10px"><span class="t">1. Vos joueurs à l\'échange</span><p class="note" style="margin:0 0 8px">Cochez ceux que vous êtes prêt à céder. Eux seuls peuvent entrer dans une offre, et les autres clubs peuvent faire des offres dessus.</p><div class="cases">'
    +moi.joueurs.map(p=>'<label><input type="checkbox" data-act="lister" data-id="'+p.id+'"'+(moi.liste.includes(p.id)?' checked':'')+(tropRecent(p)?' disabled':'')+'> '+esc(p.nom)+(tropRecent(p)?' <span class="note">('+'vient d\'arriver : pas de transfert avant le prochain match du club'+')</span>':'')+' <span style="color:var(--creme-sourde);font-size:13px">· '+p.poste.toLowerCase()+'</span>'+reperes3(p)+'</label>').join('')+'</div>'
    +'<button class="discret or" data-act="ecouter" style="margin-top:10px"'+(moi.liste.length?'':' disabled')+'>Écouter les offres des autres clubs</button>';
  if(I.recues.length)h+='<div class="cases" style="margin-top:10px">'+I.recues.map((o,k)=>{const p=moi.joueurs.find(x=>x.id===o.veut);const q=o.donne?S.teams[o.de].joueurs.find(x=>x.id===o.donne):null;if(!p)return'';
      return'<div class="offre"><div><b>'+esc(o.club)+'</b> veut <b>'+esc(p.nom)+'</b> contre '+(q?'<button class="lien" data-act="fiche" data-id="'+q.id+'">'+esc(q.nom)+'</button> ('+q.poste.toLowerCase()+')'+(o.po?' et '+o.po+' po':''):o.po+' po')+'.</div><div class="boutons"><button class="discret or" data-act="accepter-offre" data-v="'+k+'">Accepter</button><button class="discret" data-act="refuser-offre" data-v="'+k+'">Refuser</button></div></div>'}).join('')+'</div>';
  else if(I.ecoute)h+='<p class="note">Aucune offre pour l\'instant. Ajoutez des joueurs ou réessayez.</p>';
  h+='</div>';
  h+='<div class="panneau"><span class="t">2. Joueurs proposés par les autres clubs</span><div class="effectif" style="margin-top:6px">';
  S.teams.slice(1).forEach(T=>T.liste.forEach(id=>{const p=T.joueurs.find(x=>x.id===id);if(!p)return;
    h+='<div class="carte">'+vignette(p,T.couleur)+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><div style="font-size:13px;color:var(--creme-sourde)"><span class="pastille" style="background:'+T.couleur+'"></span>'+esc(T.court)+' · '+p.poste.toLowerCase()+' · valeur '+valeur(p)+'</div>'+reperes3(p)+chezVous(p)+'</div>'
      +'<div class="cmd"><button class="discret or" data-act="offre" data-id="'+p.id+'"'+(I.faits>=MAX_ECHANGES?' disabled':'')+'>Faire une offre</button></div></div>'}));
  h+='</div></div></section>';
  return h;
}
function courbe(){
  const d=S.histOr.map(x=>x.or);if(d.length<2)return'';
  const w=300,hh=70,mn=Math.min(0,...d),mx=Math.max(10,...d);const X=i=>i/(d.length-1)*w,Y=v=>hh-6-(v-mn)/(mx-mn||1)*(hh-12);
  const pts=d.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
  return'<svg class="courbe" viewBox="0 0 '+w+' '+hh+'" preserveAspectRatio="none" role="img" aria-label="Évolution de la caisse sur les dernières journées"><line x1="0" x2="'+w+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#e8735c" stroke-dasharray="4 4" stroke-width="1"/><polyline points="0,'+hh+' '+pts+' '+w+','+hh+'" fill="rgba(232,184,78,.15)" stroke="none"/><polyline points="'+pts+'" fill="none" stroke="#e8b84e" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="'+X(d.length-1)+'" cy="'+Y(d[d.length-1])+'" r="4" fill="#e8b84e"/></svg><p class="note" style="margin-top:2px">Caisse sur les '+d.length+' dernières journées (pointillés : zéro).</p>';
}
