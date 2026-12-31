'use strict';

/* ================= ERGONOMIE : sous-onglets, lignes compactes, guide ================= */
let sous={vestiaire:null,club:'finances',ligue:'classement'},guide=false,carnetVu=false,albumVu=false,albF='tous';
function barreSous(v,items){return'<div class="sous" role="tablist">'+items.map(([k,l,b])=>'<button role="tab" data-act="sous" data-v="'+v+':'+k+'" aria-selected="'+(sous[v]===k)+'">'+l+(b?'<i>'+b+'</i>':'')+'</button>').join('')+'</div>'}
function sections(html,garder){
  const parts=html.split('<section class="bloc">');let out=parts[0];
  for(const p of parts.slice(1)){const m=p.match(/<h2>([^<]*)/);if(m&&garder.test(m[1]))out+='<section class="bloc">'+p}
  return out;
}
const nomCoupe=()=>S&&S.coupe&&S.coupe.royaumes?'Coupe des Contrées lointaines':'Coupe du Gourdin';
/* LABO : le musée du club */
/* LABO : médailles de manager, gagnées une fois pour toutes sur cet appareil (toutes parties confondues) */
const MEDAILLES=[
  ['premiere','Premier pas','Gagner un premier match.',S=>moiT().g>=1],
  ['serie3','Sur sa lancée','Gagner 3 matchs de suite.',S=>serieV(S)>=3],
  ['serie5','Inarrêtable','Gagner 5 matchs de suite.',S=>serieV(S)>=5],
  ['carton','Le carton','Gagner un match avec 4 buts d\'écart ou plus.',S=>dernierEcart(S)>=4],
  ['podium','Sur la boîte','Finir une saison sur le podium.',S=>fin(S)&&fin(S).rang<=3],
  ['montee','L\'ascenseur','Monter de division.',S=>fin(S)&&fin(S).mouv&&fin(S).mouv.k==='monte'],
  ['titre','Champion !','Finir premier d\'une saison.',S=>fin(S)&&fin(S).rang===1],
  ['rois','La Ligue des Rois','Atteindre la première division.',S=>(S.div||4)===1],
  ['president','Le chouchou','Réussir l\'objectif du président.',S=>fin(S)&&fin(S).objPres&&fin(S).objPres.ok],
  ['riche','Coffre plein','Avoir 600 po en caisse.',S=>moiT().or>=600],
  ['carnet3','Fin stratège','Découvrir 3 signatures ou états secrets.',S=>((moiT().strat||{}).carnet||[]).length>=3],
  ['carnet10','Le grimoire','Découvrir 10 signatures ou états secrets.',S=>((moiT().strat||{}).carnet||[]).length>=10],
  ['maitre','Maître tacticien','Porter un plan de jeu au plus haut niveau de maîtrise.',S=>Object.values(((moiT().strat||{}).xp)||{}).some(x=>nivMait(x)>=3)],
  ['visages2','Deux visages','Porter deux signatures adoptées au niveau « Maîtrisée ».',S=>((moiT().strat||{}).adopt||[]).filter(k=>maitrise(moiT(),k)>=2).length>=2],
  ['visages3','Trois visages','Porter trois signatures adoptées au niveau « Signature ».',S=>((moiT().strat||{}).adopt||[]).filter(k=>maitrise(moiT(),k)>=3).length>=3],
  ['legende','Faiseur de légendes','Voir un de vos joueurs entrer dans la légende.',S=>moiT().joueurs.some(p=>p.legM)],
  ['peuples','Melting-pot','Aligner 4 peuples différents parmi vos titulaires.',S=>new Set(onzeDe(moiT()).tit.filter(p=>!p.temp).map(p=>p.race)).size>=4],
  ['fidele','Les vieux de la vieille','Entamer une 5e saison avec le même club.',S=>(S.saison||1)>=5],
  ['legendes','Le gala','Battre la sélection des légendes.',S=>fin(S)&&fin(S).legendes&&fin(S).legendes.victoire]];
const histMoi=S=>(S.enLigue?S.histCal:S.hist)||[]; /* 18/12 : en ligue, l'historique dans la numérotation de mon écran */
const fin=S=>{const g=(S.gazettes||[])[(S.gazettes||[]).length-1];return g&&g.final};
function serieV(S){const id=moiT().id;let n=0;for(let i=(histMoi(S)).length-1;i>=0;i--){const h=histMoi(S)[i];if(h.d!==id&&h.e!==id)continue;const a=h.d===id?h.sc[0]:h.sc[1],b=h.d===id?h.sc[1]:h.sc[0];if(a>b)n++;else break}return n}
function dernierEcart(S){const id=moiT().id;for(let i=(histMoi(S)).length-1;i>=0;i--){const h=histMoi(S)[i];if(h.d!==id&&h.e!==id)continue;return(h.d===id?h.sc[0]:h.sc[1])-(h.d===id?h.sc[1]:h.sc[0])}return 0}
function medaillesGagnees(){try{return JSON.parse(localStorage.getItem('wb-medailles')||'{}')||{}}catch(e){return{}}}
let medNouv=[];
function verifierMedailles(){if(!S||S.multi)return;const M=medaillesGagnees();let n=0;
  MEDAILLES.forEach(([k,,,f])=>{if(M[k])return;let ok=false;try{ok=!!f(S)}catch(e){}if(ok){M[k]=Date.now();medNouv.push(k);n++}});
  if(n)try{localStorage.setItem('wb-medailles',JSON.stringify(M))}catch(e){}}
function medaillesHTML(sel){const M=medaillesGagnees(),n=MEDAILLES.filter(m=>M[m[0]]).length;const ms=sel&&MEDAILLES.find(m=>m[0]===sel);
  return'<section class="bloc"><h2>Médailles de manager <small>'+n+' / '+MEDAILLES.length+'</small></h2><div class="panneau">'+(ms?'<div class="med-une"><span class="med-ico">'+(M[ms[0]]?'🏅':'🔒')+'</span><div><b>'+ms[1]+'</b><p>'+ms[2]+'</p>'+(M[ms[0]]?'<small>Gagnée le '+new Date(M[ms[0]]).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+'</small>':'')+'</div></div>':'')+'<p class="note" style="margin-top:0">Gagnées pour de bon, toutes parties confondues.</p><div class="medailles">'+MEDAILLES.map(([k,t,d])=>'<div class="medaille'+(M[k]?' oui':'')+(k===sel?' sel':'')+'"><span class="med-ico">'+(M[k]?'🏅':'🔒')+'</span><b>'+t+'</b><small>'+d+'</small></div>').join('')+'</div></div></section>'}
/* LABO 10/10 (t4) : la médaille ne bloque plus rien : un bandeau en bas d'écran, qui s'en va seul au bout de 6 s (ou au toucher) */
let medT=null,medFixe=null,medVu=null; /* 21/12 (Juju : « on clique sur une médaille, ça ramène au stade ») : une médaille ouvre sa fenêtre */
function vueMedailles(){return'<div class="voile haut" data-act="voile"><div class="fiche med-fiche" role="dialog" aria-label="Médailles de manager"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'+medaillesHTML(medVu)+'</div></div>'}
function vueMedaille(){const m=MEDAILLES.find(x=>x[0]===medNouv[0]);if(!m){medNouv.shift();return''}
  const fixe=medFixe===m[0];if(!fixe){medFixe=m[0];clearTimeout(medT);medT=setTimeout(()=>{medT=null;if(medNouv[0]===m[0])medNouv.shift();const e=document.querySelector('.toast-med');if(e)e.remove();if(medNouv.length)rendre()},6000)}
  return'<div class="toast-med'+(fixe?' fixe':'')+'" role="status"><span class="med-ico">🏅</span><button class="med-voir" data-act="medailles" data-v="'+m[0]+'"><small>Médaille de manager</small><b>'+m[1]+'</b><i>'+m[2]+'</i></button><button class="discret" data-act="medOk" aria-label="Fermer">✕</button></div>'}
/* LABO : le Livre d'Or, les grands exploits d'une carrière */
function livreHTML(){if(S.multi||S.enLigue)return'';majLivre(S);const L=S.livre||{},moi=moiT(),n=LIVRE.filter(x=>L[x.k]).length;
  return'<section class="bloc"><h2>Le Livre d\'Or <small>'+n+' / '+LIVRE.length+' exploits</small></h2><div class="panneau livre">'
    +'<p class="note" style="margin:0 0 8px">Les grands exploits d\'une carrière. Chacun rapporte de la popularité, et la gazette en parle.</p><div class="livre-grille">'
    +LIVRE.map(x=>{const ok=L[x.k];return'<div class="exploit'+(ok?' ok':'')+'"><b>'+(ok?'🏆 ':'')+esc(x.nom)+'</b><small>'+esc(x.desc)+(ok?' · saison '+ok:x.prog?' · '+x.prog(S,moi):'')+'</small></div>'}).join('')
    +'</div></div></section>'}
function museeHTML(){
  if(S.enLigue)return'';
  const M=S.musee||[],R0=S.records||{},RT=S.retires||[];
  let h='<section class="bloc"><h2>Le musée du club'+(S.prestige?' <small>prestige '+'★'.repeat(S.prestige)+'</small>':'')+'</h2><div class="panneau">';
  if(S.heritage)h+='<p class="note" style="margin:0 0 6px">Dynastie fondée après '+esc(S.heritage.club)+(S.heritage.titres?' ('+pl(S.heritage.titres,'titre','titres')+' de première division)':'')+'.</p>';
  if(!M.length)h+='<p class="note" style="margin:0">Le musée est encore vide. Chaque saison terminée y laissera sa trace.</p>';
  else h+='<ul class="raisons">'+M.slice().reverse().map(m=>'<li>Saison '+m.s+(m.ancien?' ('+esc(m.ancien)+')':'')+' : '+(m.titre?'<b>🏆 champion de '+esc(m.div)+'</b>':m.rang+'e de '+esc(m.div))+(m.coupe?' · <b>vainqueur de la '+(m.royaumes?'Coupe des Contrées lointaines':'coupe')+'</b>':'')+(m.amb?' · ambition « '+esc(m.amb.nom)+' » '+(m.amb.ok?'réussie':'manquée'):'')+(m.cote&&m.cote.length?' · '+m.cote.map(esc).join(', '):'')+'</li>').join('')+'</ul>';
  const rec=[];if(R0.buts)rec.push('Meilleur buteur sur une saison : '+esc(R0.buts.nom)+', '+pl(R0.buts.v,'but','buts')+' (saison '+R0.buts.s+')');if(R0.pts)rec.push('Plus de points sur une saison : '+R0.pts.v+' (saison '+R0.pts.s+')');if(R0.bp)rec.push('Plus de buts marqués sur une saison : '+R0.bp.v+' (saison '+R0.bp.s+')');
  if(rec.length)h+='<p style="margin:8px 0 2px"><b>Records</b></p><ul class="raisons">'+rec.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
  if(RT.length)h+='<p style="margin:8px 0 2px"><b>Numéros retirés</b></p><ul class="raisons">'+RT.map(r=>'<li>'+esc(r.nom)+' ('+esc(r.poste.toLowerCase())+', '+pl(r.saisons,'saison','saisons')+(r.leg?', légende':'')+')</li>').join('')+'</ul>';
  if((S.titresD1||0)>=1)h+='<button class="btn" style="margin-top:10px;width:100%" data-act="dynastie">Fonder une nouvelle dynastie</button>';
  return h+'</div></section>';
}
/* LABO : les grands happenings */
function happeningsHTML(){
  let h='';
  if(S.enLigue&&S.loisChoix&&S.loisChoix.length)h+=pas('loi','loi','La loi',true,'<section class="bloc"><h2>La loi de la saison'+(S.phase==='saison'&&!S.loi?'':' prochaine')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Le commissaire choisira parmi :</p><ul class="raisons">'+S.loisChoix.map(k=>'<li><b>'+esc(LOIS[k].nom)+'</b>'+(S.loiProchaine===k?' (choisie)':'')+' : '+esc(LOIS[k].effet)+'</li>').join('')+'</ul></div></section>');
  else if(S.loisChoix&&S.loisChoix.length&&S.phase!=='inter')h+=pas('loi','loi','La loi',true,'<section class="bloc"><h2>La loi de la saison'+(S.phase==='saison'&&!S.loi?'':' prochaine')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Le Conseil de la Ligue vous laisse choisir parmi trois lois :</p>'+S.loisChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="loi" data-v="'+k+'"><b>'+esc(LOIS[k].nom)+'</b><br><small>'+esc(LOIS[k].effet)+'</small></button>').join('')+'</div></section>');
  if(S.ambChoix&&S.ambChoix.length)h+=pas('amb','drapeau',S.enLigue?'Défi secret':'Ambition',true,'<section class="bloc"><h2>'+(S.enLigue?'Votre défi secret de la saison':'Votre ambition pour la saison')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">'+(S.enLigue?'Choisissez un défi. Personne d\'autre ne le voit : tous les défis seront révélés dans la gazette de fin de saison. Réussi : '+AMB_PRIME+' po.':'Choisissez un défi. Réussi en fin de saison : '+AMB_PRIME+' po et une ligne au musée du club.')+'</p>'+S.ambChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="ambition" data-v="'+k+'"><b>'+esc(AMBITIONS[k].nom)+'</b><br><small>'+esc(AMBITIONS[k].but)+'</small></button>').join('')+'</div></section>');
  if(S.misesChoix&&S.misesChoix.length)h+=pas('mise','etoile','La mise',true,'<section class="bloc"><h2>Relever la mise ?</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Champion de première division ! Pour la gloire, vous pouvez vous imposer une difficulté de plus, pour toujours. Chaque mise vaut une étoile de prestige (+5 % de billetterie par étoile).</p>'+S.misesChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="mise" data-v="'+k+'"><b>'+esc(MISES[k].nom)+'</b><br><small>'+esc(MISES[k].effet)+'</small></button>').join('')+'<button class="btn" style="display:block;width:100%;margin:6px 0" data-act="mise" data-v="">Pas de mise cette fois</button></div></section>');
  const info=[];
  {const nk=nouveauCache(S);if(nk&&S.phase==='saison'&&(S.jour||0)<3)info.push('<b>Nouveau cette saison : '+(nk==='m'?'le ':'la ')+CACHE[nk].nom.toLowerCase()+' de chaque joueur est dévoilé'+(nk==='m'?'':'e')+'.</b> '+esc(CACHE[nk].desc)+' Regardez la fiche de vos joueurs.'+(CACHE_ORDRE.indexOf(nk)<3?' Une autre note cachée sera dévoilée la saison prochaine.':' Tout est dévoilé.'))}
  if(S.ambition)info.push('<b>'+(S.enLigue?'Votre défi secret : ':'Ambition de la saison : ')+esc(AMBITIONS[S.ambition].nom)+'.</b> '+esc(AMBITIONS[S.ambition].but));
  if(S.prestige)info.push('<b>Prestige '+'★'.repeat(S.prestige)+'</b> : '+(S.mises||[]).map(k=>esc(MISES[k].nom)).join(', ')+'.');
  if(S.nemesis!=null&&S.teams[S.nemesis]&&!S.multi)info.push('<b>Ennemi juré : '+esc(S.teams[S.nemesis].court)+'.</b> Il joue toujours dur contre vous, contre votre dernier plan, et veut vos stars.');
  (S.ligueNews||[]).filter(n=>n.s===S.saison&&typeof n.j==='number'&&(S.jour||0)-n.j<=2).slice(0,3).forEach(n=>info.push(esc(n.t)));
  if(S.loi)info.push('<b>Loi de la saison : '+esc(LOIS[S.loi].nom)+'.</b> '+esc(LOIS[S.loi].effet));
  if(S.loiProchaine)info.push('Loi choisie pour la saison prochaine : '+esc(LOIS[S.loiProchaine].nom)+'.');
  {const R=S.reliques,cq=R&&R.liste&&R.liste.find(r=>r.k==='casque'),T=cq&&S.teams[cq.club],moi=moiT();if(T){
    info.push('<b>⛑ Le Casque de Krom</b> : porté par <b>'+esc(T.court)+'</b>'+(T===moi?' (vous !)':'')+' depuis '+pl(cq.j||0,'journée','journées')+'. Il murmure à son porteur les secrets de l\'adversaire, et lui donne des cauchemars. <b>Le club qui bat son détenteur lui prend sa pièce de Krom la plus récente.</b>');
    const pm=S.phase==='saison'&&!S.fini&&!jcS()&&prochainMatch(S,moi); /* 27/12 : la coupe ne met pas les pièces en jeu */
    if(pm&&pm.adv.id===cq.club)info.push('<b>Votre prochain adversaire porte le Casque de Krom. Battez-le, et une pièce de Krom est à vous !</b>');
    else if(pm&&cq.club===moi.id)info.push('<b>Attention : si vous perdez contre '+esc(pm.adv.court)+', il vous prend une pièce de Krom.</b>')}}
  if(S.minuitOuvert===S.saison*100+S.jour)info.push('<b>Le marché de minuit est ouvert cette nuit !</b> Trois raretés au marché, parties à l\'aube.');
  if(S.colporteur&&S.colporteur.j===S.saison*100+S.jour&&!S.enLigue&&ouvert('coups')){const b=BONUS[S.colporteur.k];info.push('<b>Le colporteur de minuit</b> vend un bonus à usage unique : <b>'+esc(b.nom)+'</b>, '+S.colporteur.prix+' po. '+esc(b.desc)+' <button class="lien" data-act="acheterBonus">L\'acheter</button>')}
  if(PASTILLES)info.forEach(t=>{const r=rubriqueDe(t);PASTILLES.push({k:'nv:'+t.replace(/<[^>]+>/g,'').slice(0,40),ico:r[2],rub:r[0],action:false,html:'<p class="pas-ligne">'+texteDepeche(t)+'</p>'})});
  else if(info.length)h+='<section class="bloc"><details class="panneau repli-nv"'+(S.phase==='inter'?'':' open')+'><summary><span class="nv-titre">Les nouvelles de la Ligue</span> <small>'+pl(info.length,'dépêche')+'</small></summary><ul class="depeches">'+info.map(depeche).join('')+'</ul></details></section>';
  return h;
}
/* LABO : la vie du vestiaire */
let astuceBas=''; /* LABO (15/12) : l'astuce du Labo descend en bas de l'onglet Match */
function vestiaireHTML(){
  let h='';const moi=moiT();
  if(window.LABO&&!S.enLigue&&!vestActif(S))((x=>{astuceBas=x}))(astuce('laboHapp','Labo : les happenings commencent à la saison 2. <button class="lien" data-act="laboHapp">Les essayer dès maintenant</button>'));
  h+=happeningsHTML();
  if(S.vestEcho&&S.vestEcho.length)h+=pas('vecho','lettre','Vestiaire',false,'<section class="bloc"><h2>Nouvelles du vestiaire</h2><div class="panneau"><ul class="raisons">'+S.vestEcho.map(t=>{const m=/^Découverte ! .*?« (.+?) »/.exec(t);return'<li>'+(m?'<b>Découverte</b> : « '+esc(m[1])+' » rejoint votre album. <button class="lien" data-act="carnet">Voir</button>':esc(t))+'</li>'}).join('')+'</ul></div></section>');
  const e=S.vest;if(!e)return h;
  if(e.kids)return h+pas('essais','chope','Les essais',true,essaisHTML(e));
  const p=e.p&&e.p.nom?e.p:(e.pid!=null?moi.joueurs.find(x=>x.id===e.pid):null);
  return h+pas('vest','vestiaire','Vestiaire',true,'<section class="bloc"><h2>Dans le vestiaire</h2><div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(e.titre)+'</div>'
    +(p?'<div class="carte" style="margin-top:10px;box-shadow:none">'+vignette(p,'#7a6650')+'<div style="min-width:0"><b>'+esc(p.nom)+'</b><div class="puces">'+puces(p)+'</div>'+jaugesJoueur(p)+'</div></div>':'')
    +'<p style="margin-top:10px">'+esc(e.texte)+'</p><div class="seg" style="margin-top:10px;flex-wrap:wrap">'+e.choix.map(([v,t])=>'<button data-act="vest" data-v="'+v+'">'+esc(t)+'</button>').join('')+'</div></div></section>');
}
/* LABO : les essais de la taverne (trois gamins au potentiel inconnu) */
function essaisHTML(e){
  return'<section class="bloc"><h2>Dans le vestiaire</h2><div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(e.titre)+'</div><p style="margin-top:8px">'+esc(e.texte)+'</p>'
    +'<div class="essais">'+e.kids.map((p,i)=>'<div class="carte essai" style="box-shadow:none">'+vignette(p,'#7a6650')+'<div style="min-width:0"><b>'+esc(p.nom)+'</b> <small>'+p.age+' ans</small><div class="puces"><span class="puce">'+esc(p.poste)+'</span><span class="puce">'+esc(nomPeuple(p))+'</span></div>'
      +jaugesJoueur(p)+'<p class="rumeur">« '+esc(p.rumeur)+' »</p>'
      +'<p class="petit">Potentiel : '+(p.estim?etoilesFourchette(p.estim)+' <span style="opacity:.8">selon votre chineur</span>':'<b class="mystere">?</b> <span style="opacity:.8">(sans chineur, impossible à dire)</span>')+'</p>'
      +'<button class="btn" data-act="vest" data-v="k'+i+'">Prendre '+esc(p.nom)+'</button></div></div>').join('')+'</div>'
    +'<div class="seg" style="margin-top:10px"><button data-act="vest" data-v="non">Aucun cette année</button></div>'
    +'<p class="note" style="margin-top:8px">Le gamin choisi coûte 1 po par match. Son vrai potentiel se dévoile après quelques matchs sur la feuille (terrain ou banc) : plus d\'une fois sur deux, c\'est une révélation, et il fait un bond. Les rumeurs du village, elles, ne sont pas toujours fiables.</p></div></section>';
}
const etoilesFourchette=([a,b])=>a===b?etoiles(a):'<span class="etoiles">'+'★'.repeat(a)+'<span style="opacity:.55">'+'★'.repeat(b-a)+'</span><span style="opacity:.2">'+'★'.repeat(5-b)+'</span></span> <small>('+a+' à '+b+')</small>';
/* LABO : les nouvelles de la Ligue en dépêches : une rubrique en capitales, un pictogramme, le texte */
const RUBRIQUES=[[/^<b>Nouveau cette saison/,'Nouveauté','✦','etincelle'],[/^<b>(Ambition|Votre défi)/,'Ambition','⚑','drapeau'],[/^<b>Prestige/,'Prestige','★','etoile'],[/^<b>Ennemi juré/,'Ennemi juré','⚔','epees'],
  [/^Livre d(?:'|&#39;)Or : /,'Livre d\'Or','✪','laurier'],[/il file chez|lâche .* po/,'Mercato','⇄','echange'],[/^<b>Loi de la saison|^Loi choisie/,'La loi','⚖','loi'],[/⛑|casque/i,'Le Casque','⛨','casque'],[/marché de minuit/i,'Minuit','☾','lune'],[/colporteur/i,'Colporteur','◆','bourse']];
/* LABO : les pictogrammes des pastilles (traits simples, couleur du thème) */
const PICTOS={drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',etoile:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',epees:'<path d="M4 4l10 10M14 14l2 4 2-2-4-2M20 4L10 14M10 14l-2 4-2-2 4-2"/>',
  loi:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z"/>',casque:'<path d="M4 15a8 8 0 0 1 16 0v2H4zM12 7v4M9 17v3M15 17v3"/>',lune:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',bourse:'<path d="M9 4h6l-2 3h-2zM7 9h10l2 8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M12 12v5M10 14h4"/>',
  laurier:'<path d="M12 20c-5-2-7-7-6-13M12 20c5-2 7-7 6-13M6 9c2 0 3 1 3 3M7 13c2 0 3 1 3 3M18 9c-2 0-3 1-3 3M17 13c-2 0-3 1-3 3"/>',echange:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',etincelle:'<path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  plume:'<path d="M20 4C10 4 6 10 5 19M20 4c-1 6-5 10-11 11M9 15l-4 4"/>',lettre:'<path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/>',vestiaire:'<path d="M8 4h8l3 4-3 2v10H8V10L5 8z"/>',eclair:'<path d="M13 2L6 13h5l-1 9 7-11h-5z"/>',chope:'<path d="M5 7h10v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 10h2a2 2 0 0 1 0 6h-2M5 7c0-2 2-3 5-3s5 1 5 3"/>',
  cible:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',sablier:'<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
  rancune:'<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'};
const picto=(k,t)=>'<svg viewBox="0 0 24 24" width="'+(t||20)+'" height="'+(t||20)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PICTOS[k]||PICTOS.plume)+'</svg>';
let PASTILLES=null;
function evtPanneau(){if(!S.evt)return'';return'<div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(S.evt.titre)+'</div>'+(S.evt.k==='krom'?'<div class="krom-revele"><div class="c80 legendaire mythique divin" style="--c:#1f6b3a"><div class="haut"><span class="marque">✦ DIVIN ✦</span><span class="peuple">Dieu du Wood Bowl</span></div><img alt="Portrait de Krom" src="img/leg/krom.jpg"></div></div>':S.evt.p&&S.evt.p.nom?'<div class="carte" style="margin-top:10px;box-shadow:none">'+vignette(S.evt.p,'#7a6650')+'<div style="min-width:0"><b>'+esc(S.evt.p.nom)+'</b><div class="puces">'+puces(S.evt.p)+(S.evt.p.don&&DONS[S.evt.p.don]?'<span class="puce spe"'+aide(DONS[S.evt.p.don].nom+' : '+DONS[S.evt.p.don].desc)+'>✚ '+esc(DONS[S.evt.p.don].nom)+'</span>':'')+(S.evt.p.pvStage&&!S.evt.p.leg&&POUVOIRS[S.evt.p.pv]?'<span class="puce or"'+aide('Super capacité. '+POUVOIRS[S.evt.p.pv].nom+' : '+POUVOIRS[S.evt.p.pv].desc)+'>✦ '+esc(POUVOIRS[S.evt.p.pv].nom)+'</span>':'')+'</div>'+jaugesJoueur(S.evt.p)+'</div></div>':'')+'<p style="margin-top:10px">'+esc(S.evt.texte)+'</p><div class="seg" style="margin-top:10px"><button data-act="evt" data-v="1">'+esc(S.evt.oui)+'</button>'+(S.evt.non?'<button data-act="evt" data-v="0">'+esc(S.evt.non)+'</button>':'')+'</div></div>'}
const pas=(k,ico,rub,action,html)=>{if(PASTILLES&&html){PASTILLES.push({k:action?k+':'+html.replace(/<[^>]+>/g,'').slice(0,50):k,ico,rub,action,html});return''}return html};
function rubriqueDe(t){for(const r of RUBRIQUES)if(r[0].test(t))return[r[1],r[2],r[3]];return['Dépêche','✎','plume']}
const texteDepeche=t=>t.replace(/^Livre d(?:'|&#39;)Or : /,'').replace(/^<b>(?:Ambition de la saison|Votre défi secret) : /,'<b>');
function depeche(t){const r=rubriqueDe(t);return'<li class="depeche"><span class="dp-ico" aria-hidden="true">'+picto(r[2],16)+'</span><div><span class="dp-rub">'+r[0]+'</span><span class="dp-txt">'+texteDepeche(t)+'</span></div></li>'}
/* LABO : le sac de bonus à usage unique (onglet Match) */
const ICO_BONUS={tonneau:'<path d="M7 4h10c1.5 3 1.5 13 0 16H7C5.5 17 5.5 7 7 4z"/><path d="M6.2 9h11.6M6.2 15h11.6"/>',sorcier:'<path d="M13 2L6 13h5l-1 9 7-11h-5z"/>',
  supporter:'<path d="M3 10v4l11 5V5z"/><path d="M14 8c2 1 2 7 0 8M17 6c3 2 3 10 0 12"/>',mercenaire:'<path d="M14 3l7 7-3 1-7 7-4 1 1-4 7-7z"/><path d="M5 19l-2 2"/>',onguent:'<path d="M9 2h6v4l3 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10l3-4z"/><path d="M9 14h6M12 11v6"/>'};
const icoBonus=k=>'<span class="bonus-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICO_BONUS[k]||'<circle cx="12" cy="12" r="8"/>')+'</svg></span>';
const effetsColores=t=>esc(t).replace(/(\+\d+(?:[,.]\d+)?\s?%)/g,'<b class="eff-p nw">$1</b>').replace(/([−-]\d+(?:[,.]\d+)?\s?%)/g,'<b class="eff-m nw">$1</b>');
function blocBonus(){const L=S.bonus||[];if(!L.length||!ouvert('coups'))return'';const pris=new Set();
  return'<section class="bloc"><h2>Le sac de bonus <small>'+L.length+' sur '+BONUS_MAX+'</small></h2><div class="panneau sac-bonus">'+L.map(k=>{const b=BONUS[k];const arme=S.choix.bonus===k&&!pris.has(k);pris.add(k);
    return'<div class="bonus-l'+(arme?' arme':'')+'"><div class="bonus-corps">'+icoBonus(k)+'<div><b class="bonus-nom">'+esc(b.nom)+'</b><span class="bonus-tag">'+(b.quand==='match'?'pour un match':'effet immédiat')+'</span><p class="effet">'+effetsColores(b.desc)+'</p></div></div><button class="btn'+(arme?' or':'')+'" data-act="bonus" data-v="'+k+'" aria-pressed="'+arme+'">'+(b.quand==='match'?(arme?'Prévu pour ce match ✓':'Le jouer au prochain match'):'L\'utiliser maintenant')+'</button></div>'}).join('')
    +'<p class="note" style="margin:6px 0 0">Un bonus de match ne sert qu\'une fois, au prochain match de championnat (pas en coupe), qu\'il marche ou non. Un seul à la fois.</p></div></section>'}
/* LABO : rivalités et comptes à régler avant le match */
function blocRancunes(moi,adv){if(!ouvert('coups'))return'';const L=comptesARegler(S,moi,adv);if(!L.length)return'';const niv=rivNiv(S,moi.id,adv.id);
  return'<section class="bloc"><div class="panneau rancunes'+(niv?' riv'+niv:'')+'"><b>'+(niv?esc(RIV.noms[niv])+' !':'Des comptes à régler')+'</b><ul class="raisons">'+L.map(x=>'<li class="'+x.k+'">'+esc(x.t)+'</li>').join('')+'</ul></div></section>'}
/* LABO (13/12) : la phrase du kiné. Il regarde les titulaires qui risquent le plus gros sur un coup (forme basse, elfe, trait « En verre »).
   Sans kiné, personne ne prévient ; un kiné expert voit aussi la robustesse cachée. */
function motDuKine(T){if(!T.staff||!T.staff.prep||S.phase!=='saison')return'';const exp=niv(T,'prep')>=2;
  const L=onzeDe(T).tit.filter(p=>!p.temp).map(p=>{let r=1,why=[];if(p.forme<30){r*=1.9;why.push('à '+p.forme+' de forme')}else if(p.forme<50){r*=1.4;why.push('à '+p.forme+' de forme')}
    if(p.race==='elfe'){r*=1.3;why.push('elfe, donc fragile')}if(p.trait==='verre'){r*=1.5;why.push('« en verre »')}if(exp&&typeof robMult==='function'){const m=robMult(p);if(m>1.15){r*=m;why.push('pas bien solide')}}return{p,r,why}}).filter(x=>x.r>=1.6).sort((a,b)=>b.r-a.r).slice(0,2);
  if(!L.length)return'';return'« '+L.map(x=>'<b>'+esc(x.p.nom)+'</b> ('+x.why.join(', ')+')').join(' et ')+(L.length>1?' sont':' est')+' à surveiller ce soir : un coup mal placé et c\'est l\'infirmerie. »'+(L.some(x=>x.p.forme<50)?' Un tour au repos, ou un garde du corps, limiterait les dégâts.':' Un garde du corps limiterait les dégâts.')}
let pacteSel=[];
function blocPacte(T){const J=T.joueurs.filter(p=>!p.leg&&!p.temp&&!p.pret&&!p.mercenaire&&!p.mort&&p.pv!=='avatar');pacteSel=pacteSel.filter(id=>J.some(p=>p.id===id));const n=pacteSel.length;
  /* 14/12 (idée de Juju) : le club ne sait pas ce qu'il recevra en échange. Il sait seulement ce qu'il donne. */
  return'<p class="pas-ligne"><b>'+esc(AVATAR_NOM)+'</b> sort d\'un nuage de soufre : « Donne-moi des âmes, je te donnerai la victoire. Plus tu m\'en donnes, plus je te donne. »</p>'
    +'<p class="note">Choisissez de 1 à 3 âmes (jamais une légende). Les joueurs sacrifiés quittent le club pour toujours. Ce que le Chaos vous enverra en échange, lui seul le sait.</p>'
    +'<div class="bl-c">'+J.map(p=>{const on=pacteSel.includes(p.id);return'<button class="puce-btn'+(on?' on':'')+'" data-act="pacteJ" data-id="'+p.id+'" aria-pressed="'+on+'">'+esc(p.nom)+' <small>'+POSTES[p.poste].court+' '+notePoste(p)+'</small></button>'}).join('')+'</div>'
    +'<div class="pas-actions" style="margin-top:10px"><button class="discret or" data-act="pacteSigner"'+(n?'':' disabled')+'>Signer le pacte'+(n?' ('+pl(n,'âme')+')':'')+'</button> <button class="discret" data-act="pacteRefus">Refuser</button></div>'}
function alertesVestiaire(){const moi=moiT();let h='';
  h+=vestiaireHTML();
  /* LABO (14/12) : le pacte du Chaos (happening du commissaire) */
  if(S.pacteChaos&&S.pacteChaos.propose&&!S.pacteChaos.fait)h+=pas('pacte','eclair','Un pacte avec le Chaos',true,blocPacte(moi));
  /* LABO (13/12) : mission de rachat, « Rien à perdre », et le mot du kiné */
  {const g=S,M=g.mission;if(M&&S.phase==='saison'&&M.jour===(S.jour||0)&&!jcS())h+=pas('mission','drapeau','Mission de rachat',false,'<p class="pas-ligne"><b>Votre mission : '+esc(M.txt)+'.</b> Réussie, elle rapporte '+M.po+' po et fait parler toute la taverne.</p>')}
  {const pm=S.phase==='saison'&&!jcS()&&prochainMatch(S,moi);if(pm&&rienAPerdre(S,moi,pm.adv))h+=pas('rien','eclair','Rien à perdre',false,'<p class="pas-ligne"><b>Rien à perdre !</b> Derniers face à un club du podium : votre équipe joue libérée, +5 % en attaque ce soir.</p>')}
  {const k=motDuKine(moi);if(k)h+=pas('kine:'+k.replace(/<[^>]+>/g,'').slice(0,30),'casque','Le kiné prévient',false,'<p class="pas-ligne">'+k+'</p>')}
  if(S.evt)h+=pas('evt','eclair','Rebondissement',true,'<section class="bloc"><h2>Rebondissement</h2>'+evtPanneau()+'</section>');
  if(moi.or<0||moi.joueurs.length<6){const cs=[];
    if(moi.joueurs.length<7)cs.push('Signez un <b>jeune du pays</b> au marché : gratuit, 1 po par match, et il progresse vite.');
    if(pretPossible(S,moi))cs.push('La <b>ligue</b> (onglet Club) avance '+PRET.montant+' po sans intérêts, remboursés '+PRET.parVictoire+' po après chaque victoire seulement.');
    if(coutStaff(moi)>=8)cs.push('Votre encadrement coûte '+coutStaff(moi)+' po par match : un membre moins cher, ou aucun, soulagera la caisse.');
    const cher=moi.joueurs.slice().sort((a,b)=>b.sal-a.sal)[0];if(cher&&cher.sal>=6&&moi.joueurs.length>NB_TIT)cs.push('<b>'+esc(cher.nom)+'</b> coûte '+cher.sal+' po par match : le renvoyer rapporte '+Math.round(valeur(cher)*.4)+' po.');
    cs.push('Jouez « Prudent » : moins de blessés et de cartons chez vous.');
    h+='<section class="bloc"><div class="alerte-bloc"><b>Plan de survie</b><ul style="margin:6px 0 0;padding-left:18px">'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ul></div></section>'}
  if(moi.or<0)h+='<section class="bloc"><div class="alerte-bloc"><b>Les '+glo('Huissiers','huissiers')+' sont à la porte.</b> Caisse dans le rouge : plus de recrutement, d\'embauche ni de pot-de-vin (les jeunes du pays restent possibles). Sous '+DETTE_MAX+' po, ils vendent un joueur d\'office.</div></section>';
  {/* LABO : la trajectoire de la caisse, avant qu'il ne soit trop tard (sans compter primes de victoire et buts) */
    const sol=previsionParMatch(S).solde;
    if(sol<0){const n=k=>Math.max(1,Math.ceil((moi.or-k)/-sol));
      if(moi.or>=0&&moi.or+3*sol<0)h+='<section class="bloc"><div class="alerte-bloc"><b>La caisse fond.</b> Au rythme actuel ('+sol+' po par match, hors primes de victoire), elle passe dans le rouge dans '+pl(n(-1),'match')+'.</div></section>';
      else if(moi.or<0&&moi.or>=DETTE_MAX&&moi.or+3*sol<DETTE_MAX)h+='<section class="bloc"><div class="alerte-bloc"><b>Vente forcée en vue.</b> Au rythme actuel ('+sol+' po par match, hors primes de victoire), les huissiers vendront un joueur dans '+pl(n(DETTE_MAX-1),'match')+'.</div></section>'}}
  return h}
/* ---------- Feuille de match : ce qu'il reste à faire avant le coup d'envoi ---------- */

/* ================= LABO (13/12, lot 4) : la taverne (paris, pronostics), le face-à-face, les pactes ================= */
let taverne={m:null,choix:null,mise:2,pronos:{}};
function blocTaverne(){if(PARIS_EN_PAUSE)return''; /* 27/12 (Juju) : plus de paris ni de pronostics sur les autres matchs */if(S.phase!=='saison'||amicalAVenir(S))return'';const moi=moiT(),jour=S.jour||0,M=(S.calendrier[jour]||[]).map((x,m)=>({x,m})).filter(o=>o.x[0]!==moi.id&&o.x[1]!==moi.id);if(!M.length)return'';
  const P=S.pari&&S.pari.jour===jour?S.pari:null,pr=(S.pronos&&S.pronos.jour===jour?S.pronos.L:null)||taverne.pronos;const nomC=id=>esc(S.teams[id].court);
  let h='<section class="bloc"><details class="panneau taverne"'+(P||Object.keys(pr).length?' open':'')+'><summary><b>🍺 La taverne</b> <small>'+pl(M.length,'autre match','autres matchs')+' à pronostiquer, un pari possible</small></summary>';
  h+='<p class="note">Pronostics gratuits (trophée du devin) et un pari par journée, '+PARI_MAX+' po au plus '+qm('Chaque bon pronostic compte pour le trophée du devin. Le pari se fait chez le bookmaker gobelin.')+'</p><div class="tv-l">';
  M.forEach(({x,m})=>{const c=cotesMatch(S,jour,m);h+='<div class="tv-m"><div class="tv-n">'+nomC(x[0])+' – '+nomC(x[1])+'</div><div class="seg tv-c">'+['1','N','2'].map(k=>'<button data-act="tvProno" data-id="'+m+'" data-v="'+k+'" aria-pressed="'+(pr[m]===k)+'">'+(k==='1'?nomC(x[0]):k==='N'?'Nul':nomC(x[1]))+'<small>'+String(c[k]).replace('.',',')+'</small></button>').join('')+'</div></div>'});
  h+='</div>';
  if(P){const x=S.calendrier[jour][P.m];h+='<p class="tv-pari"><b>Votre pari :</b> '+P.mise+' po sur '+(P.choix==='N'?'le match nul':nomC(x[P.choix==='1'?0:1]))+' dans '+nomC(x[0])+' – '+nomC(x[1])+', à '+String(P.cote).replace('.',',')+'. Gain possible : '+Math.round(P.mise*P.cote)+' po. <button class="lien" data-act="tvAnnuler">Annuler</button></p>'}
  else if(taverne.m!=null&&taverne.choix){const x=S.calendrier[jour][taverne.m],c=cotesMatch(S,jour,taverne.m)[taverne.choix];
    h+='<div class="tv-pari"><b>Parier sur '+(taverne.choix==='N'?'le nul':nomC(x[taverne.choix==='1'?0:1]))+'</b> (cote '+String(c).replace('.',',')+') : <span class="seg">'+[1,2,3,4,5].map(n=>'<button data-act="tvMise" data-v="'+n+'" aria-pressed="'+(taverne.mise===n)+'">'+n+' po</button>').join('')+'</span> <button class="discret or" data-act="tvParier">Parier '+taverne.mise+' po (gain '+Math.round(taverne.mise*c)+' po)</button></div>'}
  else h+='<p class="note">Pour parier, touchez d\'abord un résultat ci-dessus.</p>';
  if(S.devin&&S.devin.saison===S.saison)h+='<p class="note">Vos pronostics cette saison : '+S.devin.pts+' justes sur '+S.devin.n+'.</p>';
  return h+'</details></section>'}
function blocFaceAFace(){if(S.phase!=='saison'||amicalAVenir(S)||jcS())return'';const moi=moiT(),pm=prochainMatch(S,moi);if(!pm)return'';const mien=declDe(S,moi.id),leur=declDe(S,pm.adv.id);
  let h='<section class="bloc"><div class="panneau faf"><b>Le face-à-face</b> <small>ce que les coachs déclarent avant le match</small>';
  h+=leur?'<p class="faf-d"><b>'+esc(pm.adv.court)+' :</b> « '+esc(leur.t)+' »</p>':'<p class="note">'+esc(pm.adv.court)+' n\'a encore rien déclaré.</p>';
  h+=mien?'<p class="faf-d"><b>Vous :</b> « '+esc(mien.t)+' » <button class="lien" data-act="faf" data-v="'+mien.v+'">Autre phrase</button></p>':'';
  h+='<div class="seg">'+[['chambre','Chambrer'],['respect','Respect'],['mystere','Mystère']].map(([k,l])=>'<button data-act="faf" data-v="'+k+'" aria-pressed="'+(!!mien&&mien.v===k)+'">'+l+'</button>').join('')+'</div><p class="note">La gazette dira après le match qui avait raison.</p>';
  /* le pacte, en ligue, avec un adversaire humain */
  if(S.enLigue&&pm.adv.enLigueHumain){const Pc=(S.pactes||[]).filter(x=>x.saison===S.saison&&!x.fini&&((x.a===moi.id&&x.b===pm.adv.id)||(x.b===moi.id&&x.a===pm.adv.id)))[0];
    h+='<div class="faf-pacte"><b>Pacte</b> : '+(!Pc?'proposez à '+esc(pm.adv.court)+' de jouer propre (ni consigne brutale ni cible). Le trahir donne l\'effet de surprise (+5 % en attaque), mais toute la ligue le saura. <button class="discret" data-act="pacte" data-v="'+pm.adv.id+'">Proposer le pacte</button>'
      :Pc.ok?'signé avec '+esc(pm.adv.court)+'. Ni consigne brutale ni cible, sinon c\'est la trahison.':Pc.a===moi.id?'proposé, en attente de leur réponse.':esc(pm.adv.court)+' vous propose de jouer propre. <button class="discret or" data-act="pacteRep" data-v="1" data-id="'+pm.adv.id+'">Accepter</button> <button class="discret" data-act="pacteRep" data-v="0" data-id="'+pm.adv.id+'">Refuser</button>')+'</div>'}
  return h+'</div></section>'}
/* l'intersaison : l'action de la saison et le bilan à cocher (en ligue) */
function blocVoteBilan(){if(!S.enLigue||S.phase!=='inter')return'';let h='';const V=S.vote;
  if(V&&V.candidats&&V.candidats.length&&!V.fini)h+='<section class="bloc"><h2>L\'action de la saison <small>votez, le résultat sort à la reprise</small></h2><div class="panneau">'+V.candidats.map(c=>'<button class="menu-btn'+(V.moi===c.id?' on':'')+'" data-act="voter" data-v="'+esc(c.id)+'"><b>'+esc(c.t)+'</b>'+(V.moi===c.id?'<small>votre choix</small>':'')+'</button>').join('')+'</div></section>';
  if(S.trophees&&S.trophees.saison===S.saison&&S.trophees.liste.length)h+='<section class="bloc"><h2>Les trophées de la saison</h2><ul class="depeches">'+S.trophees.liste.map(t=>'<li class="depeche"><div><span class="dp-rub">'+esc(t.nom)+'</span><span>'+esc(t.joueur?t.joueur+' ('+t.club+')':t.club)+' : '+esc(t.txt)+'</span></div></li>').join('')+'</ul></section>';
  const B=bilanSaisie;h+='<section class="bloc"><h2>Le bilan de la saison <small>des cases à cocher, rien à écrire</small></h2><div class="panneau bilan">'+BILAN_QUESTIONS.map(Q=>'<p class="bl-q"><b>'+esc(Q.q)+'</b></p><div class="bl-c">'+Q.choix.map(c=>{const on=Q.multi?(B[Q.id]||[]).includes(c):B[Q.id]===c;return'<button class="puce-btn'+(on?' on':'')+'" data-act="bilanC" data-id="'+Q.id+'" data-v="'+esc(c)+'" aria-pressed="'+on+'">'+esc(c)+'</button>'}).join('')+'</div>').join('')
    +'<button class="gros" data-act="bilanEnvoi" style="margin-top:10px">'+(bilanEnvoye?'Renvoyer mes réponses':'Envoyer mes réponses')+'</button>'+(bilanEnvoye?'<p class="note">Merci, c\'est envoyé. Le commissaire voit le résumé de tout le monde.</p>':'')+'</div></section>';
  return h}
let bilanSaisie={},bilanEnvoye=false;

/* ================= 28/12 (audit, Juju) : LA CONFÉRENCE DE PRESSE à l'écran (moteur : annoncerPlan, presseApres) =================
   Dans la fenêtre du plan et dans « Avant le match » : ce que l'adversaire a dit, sa réputation, et mon annonce (un toucher pour choisir, un second pour la rendre publique). */
let presseSel=null;
const presseRep=T=>{const r=T&&T.presse,n=r?(r.t||0)+(r.b||0):0;return n?(r.t||0)+' parole'+((r.t||0)>1?'s':'')+' tenue'+((r.t||0)>1?'s':'')+' sur '+n:'n\'a encore rien promis'};
const presseBulle=(par,t,rep)=>'<div class="pr-bulle">'+(par&&par.tete!==undefined?'<img src="'+img(par.race,par.tete)+'" alt="" width="52" height="52">':'')+'<div><p>«\u00a0'+esc(t)+'\u00a0»</p><small>'+(par?esc(par.nom)+' · ':'')+esc(rep)+'</small></div></div>';
function blocPresse(){try{const moi=moiT();if(!presseOuverte(S,moi)||S.guide)return'';const adv=prochainMatch(S,moi).adv,ami=!S.enLigue||adv.enLigueHumain,mien=declDe(S,moi.id),leur=declDe(S,adv.id),dit=leur&&leur.v==='plan',fait=mien&&mien.v==='plan';
  if(S.enLigue&&!ami)return'';let h='<section class="presse" aria-label="Conférence de presse"><h3>Conférence de presse</h3>';
  if(dit)h+=presseBulle(leur.par,leur.t,adv.court+', '+presseRep(adv));
  if(fait)h+=presseBulle(mien.par,mien.t,'vous, '+presseRep(moi));
  else{h+='<p class="pr-q">'+(dit?'Et vous, que répondez-vous ?':'Annoncez votre plan à '+esc(adv.court)+'. Vrai ou bluff, la gazette le dira.')+'</p><div class="pr-choix">'+PRESSE_PLANS.map(k=>'<button data-act="presse" data-v="'+k+'" aria-pressed="'+(presseSel===k)+'">'+esc(trMaj(PRESSE_NOM[k]))+'</button>').join('')+'</div>'
    +(presseSel?'<button class="discret or pr-ok" data-act="presseOk">Annoncer '+esc(PRESSE_NOM[presseSel])+'</button><small class="pr-note">Une annonce ne se reprend pas. Votre vrai plan, lui, reste libre.</small>':'')}
  return h+'</section>'}catch(e){return''}}
const presseTete=adv=>{if(PRESSE_EN_PAUSE)return'';try{const d=declDe(S,adv.id);return d&&d.v==='plan'?'annonce '+PRESSE_NOM[d.p]:''}catch(e){return''}};
/* 28/12 (audit) : LA RÉPUTATION d'un club, tirée des seuls matchs déjà joués (S.hist, publics après coup) : son plan fétiche, son bilan avec, le plan qui le bat, sa bête noire, sa parole en conférence de presse */
function reputationDe(T){const L=(S.hist||[]).filter(h=>h.d===T.id||h.e===T.id).slice(-28);if(L.length<3)return null;const P={},C={},E={};let v=0;
  L.forEach(h=>{const k=h.d===T.id?0:1,o=S.teams[k?h.d:h.e],moiP=h.o[k].t,sonP=h.o[1-k].t,r=Math.sign(h.sc[k]-h.sc[1-k]),con=t=>TACTIQUES[t]&&!(TACTIQUES[t].secret&&!connaitTac(moiT(),t));
    if(con(moiP)){const x=P[moiP]=P[moiP]||{n:0,v:0};x.n++;if(r>0)x.v++}if(r<0){if(con(sonP))C[sonP]=(C[sonP]||0)+1;if(o)E[o.court]=(E[o.court]||0)+1}if(r>0)v++});
  const top=(O,f)=>Object.keys(O).sort((a,b)=>f(O[b])-f(O[a]))[0],pf=top(P,x=>x.n),cr=top(C,x=>x),bn=top(E,x=>x);
  return{n:L.length,v,fet:pf&&P[pf].n>=3?{k:pf,n:P[pf].n,v:P[pf].v}:null,craint:cr&&C[cr]>=2?{k:cr,n:C[cr]}:null,noire:bn&&E[bn]>=2?{c:bn,n:E[bn]}:null}}
function blocReputation(T){try{const r=reputationDe(T);if(!r)return'';const L=[];
  if(r.fet)L.push([plIcone(r.fet.k),'Plan fétiche',nomCourt(r.fet.k),pl(r.fet.v,'victoire')+' en '+r.fet.n+' matchs']);
  if(r.craint)L.push([plIcone(r.craint.k),'Craint',nomCourt(r.craint.k),'battu '+r.craint.n+' fois par ce plan']);
  if(r.noire)L.push(['<span class="rp-ic">'+svg('crane')+'</span>','Bête noire',r.noire.c,pl(r.noire.n,'défaite')]);
  const n=T.presse&&!PRESSE_EN_PAUSE?(T.presse.t||0)+(T.presse.b||0):0;if(n)L.push(['<span class="rp-ic">«\u00a0»</span>','Sa parole',(T.presse.t||0)+' sur '+n,'annonces tenues']);
  return L.length?'<div class="reput" aria-label="Réputation">'+L.map(x=>'<div>'+x[0]+'<small>'+x[1]+'</small><b>'+esc(x[2])+'</b><small>'+esc(x[3])+'</small></div>').join('')+'</div>':''}catch(e){return''}}
const plIcone=k=>'<span class="rp-ic">'+(typeof embDisque==='function'?embDisque(k):'')+'</span>';
function presseGazette(L){return'<h3 class="rub">La conférence de presse</h3>'+L.map(x=>presseBulle(x.par,x.t,x.club)+'<p class="pr-verdict '+(x.ok?'ok':'bluff')+'">'+(x.ok?'Promesse tenue.':'C\'était du bluff.')+'</p>').join('')}

/* ================= 28/12 (audit, Juju) : L'ALMANACH, un livre qu'on feuillette (données : S.almanachs, almanachDe dans moteur.js) ================= */
let almVu=null; /* {s, p} */
const almListe=()=>{const L=(S&&S.almanachs)||[];if(S&&S.phase==='inter'&&!L.some(a=>a.s===(S.saison||1)))try{const a=almanachDe(S);if(a)return L.concat([a])}catch(e){}return L};
function blocAlmanach(){const L=almListe();if(!L.length)return'';const a=L[L.length-1];
  return'<section class="bloc"><button class="alm-entree" data-act="alm" data-v="'+a.s+'">'+(a.champ.carte?'<img src="'+img(a.champ.carte.race,a.champ.carte.tete)+'" alt="" width="64" height="64">':'')+'<span><b>L\'almanach de la saison '+a.s+'</b><small>Champions, exploits et disparus : le livre souvenir</small></span><i>›</i></button>'
    +(L.length>1?'<p class="alm-autres">Les autres : '+L.slice(0,-1).reverse().map(x=>'<button class="lien" data-act="alm" data-v="'+x.s+'">saison '+x.s+'</button>').join(' ')+'</p>':'')+'</section>'}
const almCarte=(c,h)=>'<figure class="alm-c">'+(c?'<img src="'+img(c.race,c.tete)+'" alt="">':'')+'<figcaption>'+h+'</figcaption></figure>';
function almPages(a){const P=[];
  P.push('<div class="alm-couv"><p class="alm-k">Almanach du Wood Bowl</p><h2>Saison '+a.s+'</h2>'+(a.ligue?'<p class="alm-lg">'+esc(a.ligue)+'</p>':'')+(a.champ.carte?'<img src="'+img(a.champ.carte.race,a.champ.carte.tete)+'" alt="">':'')+'<p class="alm-champ">'+esc(a.champ.nom)+'</p><p class="alm-sous">'+esc(a.champ.titre)+(a.champ.carte?', avec '+esc(a.champ.carte.nom):'')+'</p></div>');
  P.push('<h2>Le palmarès</h2><ul class="alm-t">'+a.titres.map(t=>'<li><small>'+esc(t[0])+'</small><b>'+esc(t[1])+'</b>'+(t[2]?'<i>'+esc(t[2])+'</i>':'')+'</li>').join('')+'</ul><table class="alm-cl"><tbody>'+a.cl.map((c,i)=>'<tr><td>'+(i+1)+'</td><td><i style="background:'+esc(c.couleur||'#888')+'"></i>'+esc(c.nom)+'</td><td>'+c.pts+' pts</td></tr>').join('')+'</tbody></table>');
  if(a.etoiles.length)P.push('<h2>Les étoiles de la saison</h2><div class="alm-g">'+a.etoiles.map(e=>almCarte(e,'<small>'+esc(e.titre)+'</small><b>'+esc(e.nom)+'</b><span>'+esc(e.club)+'</span><i>'+esc(e.detail)+'</i>')).join('')+'</div>');
  {const m=a.matchs,l=(t,x)=>x?'<li><small>'+t+'</small><b>'+esc(x.a)+' '+x.x+' – '+x.y+' '+esc(x.b)+'</b><i>'+x.j+'e journée</i></li>':'';
    P.push('<h2>On s\'en souviendra</h2><ul class="alm-t">'+l('La plus large victoire',m.large)+l('Le match le plus fou',m.fou)+(m.serie&&m.serie.n>1?'<li><small>La plus longue série</small><b>'+esc(m.serie.club)+'</b><i>'+m.serie.n+' victoires de suite</i></li>':'')+(m.fin?'<li><small>La plus belle fin de saison</small><b>'+esc(m.fin.club)+'</b><i>'+m.fin.p+' points sur les '+m.fin.k+' derniers matchs</i></li>':'')+'</ul>')}
  if(a.morts.length)P.push('<h2>Ils nous ont quittés</h2><div class="alm-g deuil">'+a.morts.slice(0,9).map(m=>almCarte(m,'<b>'+esc(m.nom)+'</b><span>'+esc(m.club)+'</span><i>'+(m.par?'après un choc avec '+esc(m.par)+', ':'')+m.jour+'e journée</i>')).join('')+'</div>');
  if(a.prix.length)P.push('<h2>Les prix qu\'on n\'attendait pas</h2><ul class="alm-t">'+a.prix.map(p=>'<li><small>'+esc(p.nom)+'</small><b>'+esc(p.qui)+(p.club?' ('+esc(p.club)+')':'')+'</b><i>'+esc(p.txt.replace(/pour 1 match\(s\)/,'pour 1 match').replace(/0 but\(s\)/,'aucun but').replace(/\(s\)/g,'s'))+'</i></li>').join('')+'</ul>');
  return P}
function vueAlmanach(){if(!almVu||!S)return'';const a=almListe().find(x=>x.s===almVu.s);if(!a){almVu=null;return''}const P=almPages(a),p=almVu.p=Math.max(0,Math.min(P.length-1,almVu.p||0));
  return'<div class="alm-voile" role="dialog" aria-label="L\'almanach de la saison '+a.s+'"><article class="alm-page'+(p?'':' couv')+'">'+P[p]+'<span class="alm-n">'+(p+1)+' / '+P.length+'</span></article><div class="alm-nav"><button data-act="almPage" data-v="'+(p-1)+'"'+(p?'':' disabled')+'>‹ Avant</button><button data-act="almFerme">Fermer</button><button class="or" data-act="almPage" data-v="'+(p+1)+'"'+(p<P.length-1?'':' disabled')+'>Suite ›</button></div></div>'}

/* ================= 28/12 (audit) : PLUS D'ÉMOJIS DE TÉLÉPHONE. Chaque émoji affiché est remplacé par une icône dessinée, au moment de l'affichage
   (jamais dans les listes déroulantes, les champs de saisie, ni les réactions entre amis, où l'émoji est voulu). ================= */
const EMO_ICO=(()=>{const g=(c,d)=>[c,d],C='#e9b949',R='#d8432f',V='#6bbf72',B='#6fa8dc',G='#b9b2a3';return{
 '👥':g(V,ICO.effectif),'🏋':g(C,'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>'),'🛒':g(C,ICO.marche),'⚖':g(C,'<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>'),'🍺':g(C,'<path d="M6 8h10v12H6zM16 10h3v7h-3M9 11v6M13 11v6"/><path d="M5 8c0-3 3-4 5-3 2-2 6-1 6 3"/>'),
 '🎁':g(R,'<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7c-4 0-5-4-2-4 2 0 2 4 2 4s0-4 2-4c3 0 2 4-2 4"/>'),'🐌':g(C,'<path d="M3 19h15c2 0 3-2 3-5V9M21 9l-2-3M21 9l1-3"/><circle cx="11" cy="13" r="6"/><path d="M11 13a2 2 0 1 1 2 2"/>'),'🏆':g(C,ICO.ligue),'🏅':g(C,'<path d="M8 3l4 7 4-7M7 3h10"/><circle cx="12" cy="15.5" r="5.5"/><path d="M12 13v5"/>'),
 '🎯':g(R,'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),'🔥':g(R,'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-8z"/>'),'💡':g(C,'<path d="M9 17h6M10 21h4M12 3a6 6 0 0 0-3.5 11v3h7v-3A6 6 0 0 0 12 3z"/>'),'💀':g(R,null),'🔒':g(G,'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
 '⛑':g(C,'<path d="M4 15a8 8 0 0 1 16 0v3H4zM12 7v8M4 15h16"/>'),'🫏':g(G,'<path d="M8 9L5 2l5 4h4l5-4-3 7v6a4 4 0 0 1-8 0zM10.5 11h.1M13.5 11h.1M11 17h2"/>'),'📰':g(C,ICO.gazette),'✉':g(C,'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>'),'🎨':g(B,'<path d="M4 20c3 0 4-1 4-4l10-12 2 2L9 17"/>'),'✅':g(V,'<path d="M4 12l5 6L20 5"/>'),'🆕':g(C,'<path d="M12 3l2.5 6 6.5.5-5 4 1.6 6.5L12 16.500l-5.600 3.500L8 13.500l-5-4 6.500-.5z"/>'),
 '📒':g(C,'<path d="M5 3h14v18H5zM9 3v18M12 8h4M12 12h4"/>'),'📋':g(C,'<rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 3h6v3H9zM8 11h8M8 15h8"/>'),'📣':g(R,'<path d="M4 10v4l3 .5L9 20h3l-1.500-5L20 19V5L7 9.500z"/>'),'🎟':g(C,'<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10"/>'),'😤':g(R,'<path d="M12 3v11M12 19v.1" stroke-width="3"/>'),'⚔':g(R,'<path d="M4 4l13 13M20 4L7 17M14 20l6-6M4 14l6 6"/>'),'⚡':g(C,'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'),'🚩':g(R,'<path d="M6 22V3l12 4-12 5"/>'),
 '🪶':g(G,'<path d="M4 20L15 9M8 16c-2-6 4-13 12-13 0 8-6 14-12 13z"/>'),'🗡':g(G,'<path d="M20 3L9 14M6 13l5 5M8 16l-4 4"/>'),'💣':g(G,'<circle cx="10" cy="14" r="7"/><path d="M15 9l3-3M18 6l3-1"/>'),'⚽':g(C,ICO.match),'✍':g(C,'<path d="M4 20l1-5L16 4l4 4L9 19z"/>'),'🟨':g(C,'<rect x="7" y="4" width="10" height="16" rx="1" fill="currentColor"/>'),'✈':g(B,'<path d="M2 12l20-9-6 18-4-7z"/>'),'⛔':g(R,'<circle cx="12" cy="12" r="9"/><path d="M7 12h10"/>'),
 '🛡':g(B,'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>'),'🥇':g('#f2c230','<circle cx="12" cy="14" r="7"/><path d="M8 3l4 5 4-5M12 11v6M10.500 12.500L12 11"/>'),'🥈':g('#c9ced3','<circle cx="12" cy="14" r="7"/><path d="M8 3l4 5 4-5M10 12c0-2 4-2 4 0s-4 3-4 5h4"/>'),'🥉':g('#c98a55','<circle cx="12" cy="14" r="7"/><path d="M8 3l4 5 4-5M10 11h4l-2 2.500c3 0 2 4-2 3"/>'),
 '🎓':g(B,'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>'),'🪑':g(G,'<path d="M4 12h16M6 12v8M18 12v8M4 8h16v4H4z"/>'),'💰':g(C,'<path d="M9 7L7 3h10l-2 4c4 2 6 6 6 9 0 4-3 5-9 5s-9-1-9-5c0-3 2-7 6-9zM12 11v6M10 13h4"/>'),'🤝':g(V,ICO.effectif),'🧩':g(B,'<path d="M4 8h5a2.500 2.500 0 1 1 5 0h6v5a2.500 2.500 0 1 0 0 3v5H4z"/>'),'🥧':g(C,'<path d="M3 13h18l-3 6H6zM5 13c0-7 14-7 14 0M9 9l1 2M14 9l-1 2"/>'),
 '💨':g(B,'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'),'⛰':g(G,'<path d="M2 20L9 6l4 7 2-3 7 10z"/>'),'✨':g(C,'<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15v5M16.500 17.500h5"/>'),'🎪':g(R,'<path d="M12 4L3 12v8h18v-8zM12 4v16M3 12c3 2 6 2 9 0 3 2 6 2 9 0M12 4V2"/>'),'🌱':g(V,'<path d="M12 21V11M12 12C12 7 8 5 4 5c0 5 3 8 8 7zM12 15c0-4 3-6 8-6 0 4-3 7-8 6z"/>'),
 '⚒':g(G,'<path d="M4 4l13 13M20 4L7 17M3 7l4-4M21 7l-4-4"/>'),'🎶':g(C,ICO.musique),'😇':g(C,'<ellipse cx="12" cy="5" rx="6" ry="2"/><circle cx="12" cy="14.500" r="6.500"/><path d="M9.500 16c1.500 1.500 3.500 1.500 5 0"/>'),'🔄':g(B,'<path d="M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4"/>'),'⛓':g(G,'<rect x="3" y="8" width="10" height="7" rx="3.500"/><rect x="11" y="9" width="10" height="7" rx="3.500"/>'),
 '🪨':g(G,'<path d="M4 18l2-9 6-4 6 3 3 7-3 4H6zM12 5l1 6 5 3"/>'),'🎆':g(C,'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.500 5.500L9 9M15 15l3.500 3.500M18.500 5.500L15 9M9 15l-3.500 3.500"/>'),'👋':g(C,'<path d="M7 12V6M10 11V4M13 11V4M16 12V6M7 12l-3-2 4 8c2 4 11 4 11-3v-5"/>'),'🏰':g(G,'<path d="M4 21V6h3v3h3V6h4v3h3V6h3v15zM10 21v-5h4v5"/>'),'🚑':g(R,'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'),
 '🪓':g(G,'<path d="M6 21L15 8M12 5c3-3 7-2 9 1-1 4-4 6-8 5z"/>'),'💥':g(R,'<path d="M12 2l2 6 6-3-3 6 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-6 6 3z"/>'),'🧱':g(R,'<path d="M3 6h18v12H3zM3 12h18M9 6v6M16 6v6M6 12v6M13 12v6"/>'),'🥊':g(R,'<path d="M6 11c0-6 12-7 12 0v5H8c-4 0-5-5-2-5zM8 16v5h10v-5"/>'),'✊':g(C,'<path d="M6 10h12v6c0 3-2 5-6 5s-6-2-6-5zM6 10V7h3v3M9 10V5h3v5M12 10V5h3v5M15 10V7h3v3"/>'),'🌙':g(C,'<path d="M20 14A9 9 0 1 1 10 4a7 7 0 0 0 10 10z"/>'),'🪄':g('#c9a8f2','<path d="M4 20L15 9M18 3v4M16 5h4M20 11v3M9 4v2"/>')}})();
const EMO_RE=new RegExp('('+Object.keys(EMO_ICO).join('|')+')\\uFE0F?','u'),EMO_REG=new RegExp(EMO_RE.source,'gu');
function emoIcones(racine){if(!racine||!racine.nodeType)return;const W=document.createTreeWalker(racine,NodeFilter.SHOW_TEXT,{acceptNode:n=>EMO_RE.test(n.data)&&n.parentElement&&!n.parentElement.closest('option,select,textarea,script,style,title,.emo-libre,[data-l="reagir"]')?1:2}),L=[];while(W.nextNode())L.push(W.currentNode);
  L.forEach(n=>{const t=document.createElement('template');t.innerHTML=esc(n.data).replace(EMO_REG,(m,e)=>{const[c,d]=EMO_ICO[e];return'<svg class="emo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'+(c?' style="color:'+c+'"':'')+'>'+(d||ICO.crane)+'</svg>'});n.replaceWith(t.content)})}
if(typeof MutationObserver!=='undefined'&&typeof document!=='undefined'&&document.documentElement)new MutationObserver(M=>{M.forEach(m=>m.addedNodes.forEach(n=>{try{if(n.nodeType===1)emoIcones(n);else if(n.nodeType===3&&n.parentNode)emoIcones(n.parentNode)}catch(e){}}))}).observe(document.documentElement,{childList:true,subtree:true});
