'use strict';
/* ================= 25/12 (Juju, maquettes « Le match » et « L'entraînement ») : LE TERRAIN ET LES ATELIERS — LABO SEULEMENT =================
   MATCH_TERRAIN : l'onglet Match tient en un écran. De haut en bas : le terrain (l'adversaire en haut, mon plan sur la ligne médiane, mes titulaires en bas),
   le banc, la consigne, la barre « Vos chances », puis « Réglages » et « Jouer ». À false : l'ancien écran en étapes (ongletMatch, jeu-match.js), intact.
   ENTR_ATELIERS : l'entraînement « programme de la semaine » s'habille en quatre ateliers. À false : l'écran ongletEntrProg (jeu-equipe.js), intact.
   Aucune règle nouvelle : tout passe par les actions et les données d'avant (S.choix.ordres, S.choix.marque, mcEchanger, entrProg, entrProt…).
   Ce que l'ancien écran montrait d'un coup s'ouvre ici en fenêtre, d'un toucher :
     le nom de l'adversaire → « Avant le match » (affiche, éclaireur, stratège, sac de bonus, avis de recherche, taverne) ;
     le médaillon du plan   → le plan de jeu (les orbites, inchangées) ;
     « Toute la composition » → la composition de dernière minute (terrain, banc, réserve, absents) ;
     « Réglages »           → à la pause, marquage, arbitre, ordres aux joueurs, prime de match, consignes permanentes, « Tout régler comme le coach ». */
const MATCH_TERRAIN=true;
const ENTR_ATELIERS=true;
const tUI={adv:null,h:0};
const TR_FEN=['plan','compo','ordres','pre']; /* les étapes de l'ancien écran qui s'ouvrent ici en fenêtre (même action « etape ») */
const TR_MIN=336,TR_MAX=500;
/* 25/12 (Juju) : le premier match guidé et la visite guidée se jouent eux aussi sur le terrain */
function terrainActif(){if(!MATCH_TERRAIN||!S||S.phase!=='saison'||S.fini)return false;
  try{if(modeSimple())return false;return!!prochainMatch(S,moiT())}catch(e){return false}}
const trSurMatch=()=>!!S&&vue==='vestiaire'&&sous.vestiaire==='match'&&terrainActif();
/* le plan qu'on attend d'eux : mon propre pronostic, sinon la lecture du stratège (comme l'éclaireur et le plan de jeu : jamais deux lectures) ; sans stratège, rien */
function trPred(moi,adv){let k=null;try{k=pronoEux(adv)}catch(e){}if(k)return{k,src:'vous'};
  try{if(niv(moi,'strat')>=0){const ps=planStratege(moi,rapportEclaireur(S,moi,adv));if(ps&&ps.pred&&TACTIQUES[ps.pred])return{k:ps.pred,src:ps.lu?'lu':'tend'}}}catch(e){}
  return null}
const trNomArt=k=>{if(NOM_PLAN_L[k])return NOM_PLAN_L[k];const n=((TACTIQUES[k]||SCHEMAS[k]||{}).nom||'ce plan');return /^(Le|La|Les|L')/.test(n)?n.charAt(0).toLowerCase()+n.slice(1):'« '+n+' »'};
const trMaj=x=>x.charAt(0).toUpperCase()+x.slice(1);
function trVerdict(moi,cur,P){const mien=trNomArt(cur);
  if(!P)return{cl:'n',t:trMaj(mien)+' · leur plan reste flou'};
  const leur=connaitTac(moi,P.k)?'leur '+nomCourt(P.k):'leur formation inconnue',ec=etatContre(cur,P.k),plur=/^les /.test(mien);
  if(ec==='v')return{cl:'v',t:trMaj(mien)+(plur?' battent ':' bat ')+leur};
  if(ec==='r')return{cl:'r',t:trMaj(leur)+' bat '+mien};
  return{cl:'n',t:trMaj(mien)+' et '+leur+' : jeu égal'}}
const trFo=p=>{const fo=Math.round(p.forme);return fo>=65?'b':fo>=55?'m':'f'};
const trPrenom=p=>esc(p.nom.split(' ')[0]);
/* où se tient chacun, en pourcentage du terrain (le centre du rond) */
function trPlacesAdv(n){return Array.from({length:n},(x,i)=>({x:n===1?50:8.5+83*i/(n-1),y:n>4?(i%2?24.5:20.5):22}))}
function trPlacesMoi(n){const a=Math.ceil(n/2),b=n-a,out=[];
  const rang=(k,y,large)=>{for(let i=0;i<k;i++)out.push({x:k===1?50:50-large/2+large*i/(k-1),y})};
  if(n<=3)rang(n,77,68);else{rang(a,68,a>=4?80:68);rang(b,87,b>=4?80:b===2?40:46)}
  return out}
/* mes titulaires sur le terrain : coureurs et passeurs devant, cogneurs et piliers derrière */
const TR_ORDRE=['Coureur','Passeur','Cogneur','Pilier'];
function trMesTit(moi){return onzeDe(moi).tit.filter(p=>!p.temp).sort((a,b)=>TR_ORDRE.indexOf(a.poste)-TR_ORDRE.indexOf(b.poste))}
function trJoueurMoi(p,pos,B,etq){const fo=Math.round(p.forme),sel=mcSel&&mcSel.id===p.id,auto=!p.titulaire;
  return'<button class="tr-g tr-moi fo-'+trFo(p)+(sel?' sel':'')+(auto?' auto':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="trJ" data-id="'+p.id+'" data-z="jeu" style="left:'+pos.x.toFixed(1)+'%;top:'+pos.y+'%" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', forme '+fo+(auto?', entre tout seul pour compléter':'')+'">'
    +'<span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+badgeBras(p,B)+'</span>'+(etq?'<span class="tr-l etq '+etq[0]+'">'+etq[1]+'</span>':'<span class="tr-l">'+esc(p.poste)+'</span>')+'</button>'}
function trJoueurAdv(p,pos,o){const n=dangerDe(p.id);
  return'<button class="tr-g tr-adv'+(o.vise?' vise':'')+(o.marque?' marque':'')+'" data-act="trAdv" data-id="'+p.id+'" style="left:'+pos.x.toFixed(1)+'%;top:'+pos.y+'%" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+(n?', noté dangereux '+n+' sur 3':'')+(o.vise?', visé':'')+(o.marque?', marqué':'')+'">'
    +'<span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+(o.vise?'<i class="tr-tag">visé</i>':o.marque?'<i class="tr-tag mq">marqué</i>':'')+'</span><span class="tr-l'+(n?' cr':'')+'">'+(n?cranesSvg(n):POSTES[p.poste].court)+'</span></button>'}
function trBancHTML(moi){const Z=zonesMini(moi),abs=Z.absents.filter(p=>!p.titulaire&&!p.reserve);
  const un=p=>{const sel=mcSel&&mcSel.id===p.id,f=trFo(p),fem=p.sexe==='f';
    return'<button class="tr-g tr-b fo-'+f+(sel?' sel':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="trJ" data-id="'+p.id+'" data-z="banc" aria-pressed="'+!!sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', sur le banc, forme '+Math.round(p.forme)+'"><span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><b>'+trPrenom(p)+'</b><small>'+(f==='b'?(fem?'fraîche':'frais'):f==='m'?(fem?'moyenne':'moyen'):(fem?'fatiguée':'fatigué'))+'</small></button>'};
  const ab=p=>'<button class="tr-b tr-abs" data-act="fiche" data-id="'+p.id+'" aria-label="'+esc(p.nom)+', absent"><span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><b>'+trPrenom(p)+'</b><small>'+(p.blesse>0?(p.sexe==='f'?'blessée':'blessé'):p.suspendu>0?(p.sexe==='f'?'suspendue':'suspendu'):(p.sexe==='f'?'absente':'absent'))+'</small></button>';
  const L=Z.banc.map(un).concat(abs.map(ab));
  return'<section class="tr-banc" aria-label="Le banc"><span class="tr-bt">Le banc</span><div class="tr-br">'+(L.length?L.join(''):'<p class="tr-bvide">Personne sur le banc.</p>')+'</div>'
    +'<button class="tr-compo" data-act="etape" data-v="compo" aria-label="Toute la composition : terrain, banc et réserve">Toute la compo<i>›</i></button></section>'}
/* la ligne sous le banc : seulement quand il y a quelque chose à dire (un joueur pris, une équipe incomplète, un point à régler) */
function trLigneCompo(moi,msg0){
  if(mcSel){const p=moi.joueurs.find(x=>x.id===mcSel.id);if(p)return'<p class="tr-info"><span><b>'+trPrenom(p)+'</b> est '+(p.sexe==='f'?'prise':'pris')+' : touchez un titulaire pour les échanger.</span> <button class="lien" data-act="fiche" data-id="'+p.id+'">Sa fiche</button></p>'}
  /* le mot de la composition (« Équipe complétée… ») reste quelques secondes : un second rendu, juste après, ne l'efface pas */
  if(compoMsg||msg0){tUI.msg={t:compoMsg||msg0,fin:Date.now()+6000};compoMsg=''}
  const msg=tUI.msg&&Date.now()<tUI.msg.fin?tUI.msg.t:'';
  const aj=aCompleter(moi);
  if(aj)return'<p class="tr-info al"><span>Il manque '+pl(Math.round(NB_TIT-places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp))),'titulaire')+'.</span> <button class="lien" data-act="completer">Compléter comme le coach</button></p>';
  const AL=feuilleDeMatch(true).filter(x=>x.startsWith('<li class="alerte'));
  if(AL.length)return'<p class="tr-info al"><button class="lien" data-act="etape" data-v="compo">'+pl(AL.length,'point à régler','points à régler')+' dans la composition ›</button></p>';
  return msg?'<p class="tr-info">'+msg+'</p>':''}
/* la ligne du courrier, en version mince, seulement quand elle a quelque chose à dire (une décision à prendre, une nouvelle de la semaine) ;
   sinon le courrier s'ouvre par l'enveloppe de l'en-tête */
function trLigneCourrier(){try{const I=courrierItems(),n=courrierCompte(I);
  const sem=I.filter(x=>x.zone==='semaine'&&x.court&&!/^(fait|conseil):/.test(x.k)),vu=new Set(),P=[];sem.forEach(x=>{if(!vu.has(x.court)){vu.add(x.court);P.push(x.court)}});
  if(!n&&!P.length)return'';const t=(n?pl(n,'chose à décider','choses à décider'):'')+(n&&P.length?' · ':'')+P.slice(0,3).join(' · ');
  return'<button class="cr-ligne tr-cr'+(n?' action':'')+'" data-act="boite" aria-label="Ouvrir le courrier ('+(n?pl(n,'chose à décider','choses à décider'):'rien à décider')+')"><img src="img/guide_barnabus.jpg" alt="" width="26" height="26"><span class="cr-t">'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span><span class="cr-ouvrir">›</span></button>'}catch(e){return''}}
function trChancesHTML(){let h='';try{h=orbChances()}catch(e){}return h?'<button class="tr-ch" data-act="prono" aria-label="Vos chances : voir le détail">'+h.replace('role="img" ','')+'</button>':''}
/* ce qui ne se présente qu'au premier jour d'une saison (et prend de la place) : une ligne dorée au-dessus du terrain, le détail en fenêtre */
function trAvantVoir(){const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0),L=[];
  try{const m=blocMission();if(m)L.push(['la mission du jour',m])}catch(e){}
  try{const p=debut&&!S.decouverte?blocPhilo():'';if(p)L.push(['la philosophie du club',p])}catch(e){}
  try{const o=blocOffresClub();if(o)L.push(['les offres de sponsors',o])}catch(e){}
  return L}
function ongletMatchTerrain(){if(tUI.ancien){tUI.ancien=false;if(TR_FEN.includes(mUI.etape))mUI.etape=null} /* on sort du match guidé : son étape ouverte ne devient pas une fenêtre */
  const msg0=compoMsg,moi=moiT(),c=S.choix,{adv,dom}=prochainMatch(S),rang=rangDe(S,adv.id),ami=amicalAVenir(S);
  const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0);
  /* ce qui n'arrive que de temps en temps reste au-dessus du terrain, comme avant : présentation d'une nouveauté,
     alertes du vestiaire (équipe incomplète, prêt d'urgence…) ; la mission, la philosophie et les sponsors du premier jour passent en fenêtre */
  let alertes='';nouvellesDuMatch(moi,adv,x=>{alertes=x});
  let h=(blocNouveau()||blocNotion())+alertes+proposerModeSimple();
  {const pre=trAvantVoir();if(pre.length)h+='<button class="tr-pre" data-act="etape" data-v="pre"><span><b>À voir avant le match :</b> '+etListe(pre.map(x=>x[0]))+'.</span><i>›</i></button>'}
  const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  const P=trPred(moi,adv),V=trVerdict(moi,cur,P),nomEux=P?(connaitTac(moi,P.k)?trNomArt(P.k):'une formation inconnue'):'';
  const eux=P?(P.src==='vous'?'selon vous : '+nomEux:P.src==='lu'?'devrait jouer '+nomEux:'joue souvent '+nomEux):(niv(moi,'strat')>=0?'plan encore flou':'plan inconnu, sans stratège');
  const A=onzeDe(adv).tit.filter(p=>!p.temp),M=trMesTit(moi),pA=trPlacesAdv(A.length),pM=trPlacesMoi(M.length),B=brasAffiche(moi);
  const O=ouvert('ordres')?ordresValides(S):{},lignes=[],vises=new Set(),etq={};
  Object.keys(O).forEach(id=>{const x=O[id],i=M.findIndex(p=>p.id===+id);if(i<0)return;
    if(x.k==='cible'){const j=A.findIndex(q=>q.id===x.id),q=adv.joueurs.find(z=>z.id===x.id);if(j>=0){lignes.push([pM[i],pA[j]]);vises.add(x.id)}if(q)etq[M[i].id]=['vise','vise '+trPrenom(q)]}
    else{const q=M.find(z=>z.id===x.id);if(q&&!etq[q.id])etq[q.id]=['garde','protégé'+(q.sexe==='f'?'e':'')+' par '+trPrenom(M[i])]}});
  const marque=ouvert('ordres')?c.marque:null;
  const C=couleurDisque(cur),t=TACTIQUES[cur]||SCHEMAS[cur];
  h+='<div class="tr-ecran">'+trLigneCourrier()+'<section class="tr-terrain" aria-label="Le terrain du prochain match" style="--ca:'+(adv.couleur||'#c0503a')+(tUI.h?';height:'+tUI.h+'px':'')+'">'
    +'<button class="tr-tete" data-act="mAff" aria-label="Avant le match : '+esc(adv.nom)+', '+esc(eux)+'">'+blason(adv,22)+'<b>'+esc(adv.court)+'</b>'+flamme(adv)+'<small class="tr-rg">'+rang+(rang===1?'er':'e')+' · '+(ami?'amical':dom?'à domicile':'à l\'extérieur')+'</small><span class="tr-eux">'+esc(eux)+'</span><i class="tr-chev">›</i></button>'
    +'<svg class="tr-fil" aria-hidden="true"><line class="tr-med" x1="0" y1="46%" x2="100%" y2="46%"/>'+lignes.map(([a,b])=>'<line class="tr-vise" x1="'+a.x.toFixed(1)+'%" y1="'+a.y+'%" x2="'+b.x.toFixed(1)+'%" y2="'+b.y+'%"/>').join('')+'</svg>'
    +A.map((p,i)=>trJoueurAdv(p,pA[i],{vise:vises.has(p.id),marque:marque===p.id})).join('')
    +'<button class="tr-plan" data-act="etape" data-v="plan" style="--dc:'+C.c+';--df:'+C.f+'" aria-label="Votre plan : '+esc(t.nom)+'. Toucher pour en changer.">'+embDisque(cur,52)+'</button>'
    +'<p class="tr-verdict '+V.cl+'" aria-live="polite">'+esc(V.t)+'</p>'
    +M.map((p,i)=>trJoueurMoi(p,pM[i],B,etq[p.id])).join('')
    +(M.length?'':'<p class="tr-vide">Aucun titulaire : touchez « Toute la compo ».</p>')
    +'</section>'
    +trBancHTML(moi)+trLigneCompo(moi,msg0);
  {const cc=(()=>{try{return conseilCoach()}catch(e){return{}}})(),autre=cc&&cc.src&&cc.consigne!==c.consigne;
    h+='<section class="tr-cons m-cons" aria-label="Consigne"><div class="seg">'+['prudent','normal','brutal'].map(k=>'<button data-act="consigne" data-v="'+k+'" aria-pressed="'+(c.consigne===k)+'">'+trMaj(k)+(autre&&cc.consigne===k?'<i class="tr-etoile" aria-label="conseillé">★</i>':'')+'</button>').join('')+'</div>'
      +qm((autre?'★ '+(cc.src==='strat'?'Le stratège':'L\'éclaireur')+' conseille « '+cc.consigne+' ». ':'')+CONSIGNES[c.consigne].replace(/<[^>]+>/g,''))+'</section>'}
  h+=trChancesHTML()+'<i class="tr-fin" aria-hidden="true"></i></div>';
  return h}
/* le bouton « Réglages » de la barre du bas (à gauche de « Jouer ») */
function trBoutonReglages(){let n=0;try{const pm=prochainMatch(S),e=pm&&etapeReglages(moiT(),pm.adv,S.choix,S.rapport);n=e&&/^\d+/.test(e.v)?parseInt(e.v,10):0;const mt=S.choix.mt||{};n+=['devant','egal','mene'].filter(k=>mt[k]&&TACTIQUES[mt[k]]).length}catch(e){}
  return'<button class="tr-regl" data-act="etape" data-v="ordres" aria-label="Réglages du match'+(n?' ('+pl(n,'actif','actifs')+')':'')+'">Réglages'+(n?'<b>'+n+'</b>':'')+'</button>'}
/* ----- les fenêtres du terrain ----- */
function trFenOuverte(){return trSurMatch()&&(tUI.adv!=null||TR_FEN.includes(mUI.etape)||!!mUI.aff)}
function trFermer(){if(tUI.adv!=null)tUI.adv=null;else if(TR_FEN.includes(mUI.etape)){mUI.etape=null;mUI.plan=false;mUI.adv=false;mcSel=null}else mUI.aff=false}
const trFeuille=(cl,titre,corps)=>'<div class="voile tr-voile" data-act="trVoile"><div class="fiche tr-fen '+cl+'" role="dialog" aria-label="'+esc(titre)+'"><button class="fermer-x" data-act="trFermer" aria-label="Fermer">×</button><h2 class="tr-fen-t">'+titre+'</h2>'+corps+'</div></div>';
function trFenAdv(moi,adv,p){const c=S.choix,ord=ouvert('ordres'),tit=onzeDe(moi).tit.filter(q=>!q.temp),V=ord?ordresValides(S):{};
  const surT=onzeDe(adv).tit.includes(p);
  let h='<div class="tr-fa-t"><span class="mini-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><div><h2>'+esc(p.nom)+'</h2><p class="note">'+esc(adv.court)+' · '+p.poste.toLowerCase()+' · '+nomPeuple(p)+(surT?'':' · sur leur banc')+'</p></div></div>'+dangerFicheHTML(p);
  if(ord){const elig=tit.filter(q=>q.poste==='Cogneur'||(q.race==='elfenoir'&&(q.sp||0)>=20));
    h+='<div class="tr-fa-o"><span class="t">'+(p.sexe==='f'?'La viser':'Le viser')+'</span>'+(elig.length?'<div class="tr-fa-b">'+elig.map(q=>{const x=V[q.id],on=!!x&&x.k==='cible'&&x.id===p.id,autre=x&&!on?(x.k==='garde'?'garde du corps':'vise déjà quelqu\'un'):'';
        return'<button data-act="trViser" data-id="'+p.id+'" data-v="'+q.id+'" aria-pressed="'+on+'">'+trPrenom(q)+(autre?'<small>'+autre+'</small>':'')+'</button>'}).join('')+'</div>'
        +'<p class="effet">Touchez celui de vos joueurs qui '+(p.sexe==='f'?'la':'le')+' prend pour cible : ses coups '+(p.sexe==='f'?'la':'le')+' visent surtout (2 fois sur 3), un peu plus fort. Retoucher annule l\'ordre.'+(c.tactique==='ombres'?' Avec les Ombres, vos cogneurs et vos elfes noirs chassent d\'abord la victime du contrat.':'')+'</p>'
      :'<p class="effet">Il faut un cogneur parmi vos titulaires pour viser un adversaire.</p>')+'</div>';
    const on=c.marque===p.id,mq=on?marqueurDe(tit,c.marqueur):null;
    h+='<div class="tr-fa-o"><span class="t">'+(p.sexe==='f'?'La marquer':'Le marquer')+'</span><div class="tr-fa-b"><button data-act="trMarquer" data-id="'+p.id+'" aria-pressed="'+on+'">'+(on?'Marquage en place':'Marquer ce joueur')+'</button></div>'
      +'<p class="effet">'+(on?(mq?'<b>'+trPrenom(mq)+'</b> '+(p.sexe==='f'?'la':'le')+' colle. ':'')+'Pour choisir qui marque : « Réglages », puis « Marquage ». Retoucher enlève le marquage.':'Un de vos joueurs '+(p.sexe==='f'?'la':'le')+' colle : '+(p.sexe==='f'?'elle':'il')+' perd en efficacité, vous perdez un peu en attaque. Un seul marquage à la fois.')+'</p></div>'}
  return'<div class="voile haut tr-voile" data-act="trVoile"><div class="fiche tr-fa" role="dialog" aria-label="Joueur adverse : '+esc(p.nom)+'"><button class="fermer-x" data-act="trFermer" aria-label="Fermer">×</button>'+h+'<div class="actions"><button class="discret" data-act="trFiche" data-id="'+p.id+'">Voir sa fiche ›</button></div></div></div>'}
function vueTerrainFen(){
  if(S&&entrProtChoix&&atSurEcran())return atFenProt();
  if(!S||!MATCH_TERRAIN)return'';
  if(!trSurMatch()){tUI.adv=null;if(terrainActif()){if(TR_FEN.includes(mUI.etape))mUI.etape=null;mUI.aff=false}return''} /* on quitte l'onglet Match : ses fenêtres se referment */
  const moi=moiT(),c=S.choix,r=S.rapport,pm=prochainMatch(S),adv=pm.adv;
  if(tUI.adv!=null){const p=adv.joueurs.find(x=>x.id===tUI.adv);if(p)return trFenAdv(moi,adv,p);tUI.adv=null}
  if(mUI.etape==='plan')return trFeuille('tr-fen-plan','Le plan de jeu',(PLATEAU_ORBITES?'':'<p class="m-et-aide"><button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button>'+(ouvert('sig')?' · <button class="lien petit" data-act="carnet">album '+esc(compteAlbum(moi).split(' · ')[0])+'</button>':'')+'</p>')+planDeJeu(moi,c,r));
  if(mUI.etape==='compo'){const AL=feuilleDeMatch(true).filter(x=>x.startsWith('<li class="alerte'));
    return trFeuille('tr-fen-compo','La composition',(AL.length?'<ul class="carnet-l m-et-al">'+AL.join('')+'</ul>':'')+miniCompo(moi))}
  if(mUI.etape==='ordres'){const e=etapeReglages(moi,adv,c,r);let bientot='';
    try{const Bn=notionsCachees().sort((a,b)=>a.j-b.j)[0],debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0);if(Bn&&!debut)bientot='<p class="note prochain-palier"><b>Bientôt :</b> '+minus1(Bn.titre)+', après la '+Bn.j+'e journée. <button class="lien petit" data-act="toutAfficher">Tout afficher</button></p>'}catch(e2){}
    return trFeuille('tr-fen-regl','Réglages du match',blocPause(c)+(e?'<div class="tr-regl-c">'+e.corps()+'</div>':'')+'<p class="m-coach"><button class="discret or coach" data-act="coach">Tout régler comme le coach</button></p>'+bientot)}
  if(mUI.etape==='pre'){const pre=trAvantVoir();if(pre.length)return trFeuille('tr-fen-pre','À voir avant le match',pre.map(x=>x[1]).join(''));mUI.etape=null}
  if(mUI.aff){const rang=rangDe(S,adv.id),debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0),sac=(S.bonus||[]).length&&ouvert('coups');let tv='';try{tv=blocTaverne()}catch(e){}
    return trFeuille('tr-fen-aff','Avant le match',
      (amicalAVenir(S)?'<div class="panneau lg-bandeau"><b>Match amical : il ne compte pas.</b> Ni points, ni blessures, ni argent, ni fatigue. Profitez-en pour tester votre équipe et vos réglages.</div>':'')
      +'<div class="m-papier"><p class="m-pap-k"><span>Prochain match · '+(amicalAVenir(S)?'amical, ':'')+(typeof revancheEntre==='function'&&!amicalAVenir(S)&&revancheEntre(S,moi.id,adv.id)?'revanche, ':'')+(pm.dom?'à domicile (+5 %)':'à l\'extérieur')+'</span><span>'+esc(divDe(S).court||'')+'</span></p><div class="panneau m-aff-det">'+afficheDetHTML(moi,adv,rang,r)+'</div>'+(debut?'':blocEclaireur(moi,adv))+'</div>'
      +(sac?blocBonus():'')+affichesRecherche()+(tv?tv.replace('<section class="bloc">','<section class="bloc m-taverne">'):''))}
  return''}
/* après l'affichage : le terrain prend la place qui reste, pour que tout tienne dans l'écran sans défiler (entre TR_MIN et TR_MAX) */
function trAjuster(){try{atAjuster()}catch(x){}const e=document.querySelector('.tr-terrain'),fin=document.querySelector('.tr-fin'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!e||!fin||!b||!app)return;
  const pb=b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2;app.style.setProperty('--tr-pb',pb+'px');
  let y=0,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}
  const H=Math.round(Math.max(TR_MIN,Math.min(TR_MAX,e.offsetHeight+(window.innerHeight-pb-y))));
  if(Math.abs(H-e.offsetHeight)>=1)e.style.height=H+'px';tUI.h=H}
try{window.addEventListener('resize',()=>{try{trAjuster()}catch(e){}},{passive:true})}catch(e){}

/* ================= 25/12 (Juju, maquette « L'entraînement, joueur par joueur ») : LES ATELIERS =================
   Chaque joueur est un jeton à lui : portrait (l'anneau donne la forme, seuils du terrain : 65 / 55), prénom, puis la note qu'il travaille et le gain attendu.
   Il se déplace SEUL vers La salle (Force), La piste (Vitesse), Les cibles (Adresse), L'atelier (Spécialité) ou La taverne (Repos) : glisser, ou toucher le joueur
   puis le lieu. Toucher une seconde fois le joueur pris ouvre sa fiche. C'est le réglage joueur par joueur (p.entr, mode « libre ») présenté en ateliers.
   « Barnabus range tout » = mode « conseil » : on voit où il met chacun ; au premier déplacement on passe en « libre » en gardant ce que chacun faisait
   (atFiger). Le programme par poste (mode « prog », g.entrProg) n'est plus proposé à l'écran, mais une sauvegarde ou une ligue qui y est s'affiche juste.
   L'encart « Entraînement spécifique » : le protégé (g.entrProt, PROTEGE_K), qui vit avec tous les modes sauf « tout le monde au repos » (entrProteger, moteur.js).
   Le chiffre : attenteEntr du moteur (sans tirage) ; à la taverne : la forme et ce qu'il va récupérer (apercuEntr). */
const ATELIERS=[['f','La salle','Force'],['v','La piste','Vitesse'],['t','Les cibles','Adresse'],['sp','L’atelier','Spécialité']];
const AT_NOTE={f:'la Force',v:'la Vitesse',t:'l\'Adresse',sp:'la Spécialité'};
let atSel=null,atDrag=null;
const ateliersActifs=()=>ENTR_ATELIERS; /* 25/12 (Juju) : la visite guidée montre elle aussi les ateliers */
/* le gain attendu cette semaine : même calcul que entrainer() (préparateur, terrain d'entraînement, adjoint, protégé), sans la part de hasard */
function atGain(T,p,k,prot){if(!ENTR[k]||k==='repos')return null;const reste=(p.cap&&p.cap[k]||0)-(p[k]||0);if(reste<=0)return{max:true,t:'max'};
  let e=0;try{const g=kk(T,'prep','gain')*TERRAIN_K[nivStade(T,'terrain')]*(adjointActif(T)?RATTRAPAGE_K.prog:1)*(prot?PROTEGE_K.gain:1);e=Math.min(attenteEntr(T,p,k,reste,g),PROG_K.max,reste)}catch(x){return null}
  return{e,t:e>=.95?'+'+Math.round(e):e>=.05?'+'+String(Math.round(e*10)/10).replace('.',','):'+0'}}
const atListe=moi=>moi.joueurs.filter(p=>!p.temp&&!p.mort);
/* le protégé en vigueur (personne quand tout le monde est au repos, ni un blessé) */
function atProtege(moi,g,m){const pr=g.entrProt;if(!pr)return null;const p=atListe(moi).find(x=>x.id===pr.id);return p?{p,k:ENTR[pr.k]&&pr.k!=='repos'?pr.k:'f'}:null}
/* pourquoi un joueur ne peut pas quitter la taverne (le jeu ne l'entraîne pas) */
const atBloque=p=>p.blesse>0?'soins':p.cohesion>0?'stage':'';
/* où chacun travaille VRAIMENT cette semaine : ce que le moteur fera au début de la journée (entrSelonMode), sans rien changer */
function atPlace(moi,g,m,p){if(atBloque(p))return'repos';if(m==='repos')return'repos';
  const pr=atProtege(moi,g,m);if(pr&&pr.p.id===p.id)return'prot';
  if(m==='conseil')return entrConseille(p);
  if(m==='prog'){const q=g.entrProg||progDepart(moi);return p.forme<55?'repos':entrValide(p,q[p.poste]||conseilEntr(p))}
  return ENTR[p.entr]?p.entr:'repos'}
/* on prend la main : chacun garde ce qu'il faisait (là où l'écran le montrait), et le mode devient « libre » (réglage par joueur) */
function atFiger(moi,g){const m=modeEntr();if(m==='libre')return;atListe(moi).forEach(p=>{const k=atPlace(moi,g,m,p);if(k!=='prot')p.entr=k});g.entrMode='libre'}
/* déplacer UN joueur (k : f, v, t, sp, repos, ou « prot » pour l'encart) */
function atMettre(id,k){const moi=moiT(),g=G(S,moi),p=atListe(moi).find(x=>x.id===id);if(!p)return false;const b=atBloque(p);
  if(b){informer(trPrenom(p)+' reste à la taverne',b==='soins'?esc(p.nom)+' est aux soins encore '+pl(p.blesse,'match')+' : '+(p.sexe==='f'?'elle':'il')+' ne peut pas s\'entraîner.':esc(p.nom)+' est en stage cette semaine.');return false}
  const m=modeEntr(),ou=atPlace(moi,g,m,p);
  if(k==='prot'){if(ou==='prot')return false;if(m==='repos')atFiger(moi,g);const w=ENTR[ou]&&ou!=='repos'&&p[ou]<p.cap[ou]?ou:conseilEntr(p);g.entrProt={id,k:w==='repos'?'f':w};entrSelonMode(S,moi);Son.jouer('confirme');return true}
  if(!ENTR[k]||ou===k)return false;
  atFiger(moi,g);if(g.entrProt&&g.entrProt.id===id)delete g.entrProt; /* il quitte l'encart : il rejoint les autres */
  p.entr=k;entrSelonMode(S,moi);Son.jouer('bascule');return true}
function atJeton(moi,p,k,o){o=o||{};const fo=Math.round(p.forme),sel=atSel===p.id,b=atBloque(p);let l2='',dit='';
  if(b){l2='<span class="at-n"><b>'+fo+'</b> <i class="so">'+(b==='soins'?'soins':'stage')+'</i></span>';dit='forme '+fo+', '+(b==='soins'?'aux soins encore '+pl(p.blesse,'match'):'en stage')}
  else if(k==='repos'){let r=null;try{r=Math.round(apercuEntr(moi,p,'repos').forme)-fo}catch(e){}l2='<span class="at-n"><b>'+fo+'</b>'+(r>0?' <i>+'+r+'</i>':'')+'</span>';dit='au repos, forme '+fo+(r>0?', +'+r+' d\'ici le match':'')}
  else{const gn=atGain(moi,p,k,!!o.prot),redir=gn&&gn.max&&(S.enLigue||o.prot)?conseilEntr(p):null;
    l2='<span class="at-n"><b>'+Math.round(p[k]||0)+'</b>'+(gn?' <i'+(gn.max?' class="max"':'')+'>'+gn.t+'</i>':'')+'</span>'+(redir&&ENTR[redir]&&redir!==k?'<small class="at-re">→ '+(redir==='repos'?'repos':ENTR_LONG[redir])+'</small>':'');
    dit=ENTR_LONG[k]+' '+Math.round(p[k]||0)+(gn?(gn.max?', au maximum'+(redir&&redir!==k?' : '+(p.sexe==='f'?'elle':'il')+' travaille '+(redir==='repos'?'au repos':AT_NOTE[redir]):''):', gain attendu '+gn.t):'')+', forme '+fo}
  return'<button class="at-j fo-'+trFo(p)+(sel?' sel':'')+(b?' bloque':'')+'" data-act="atJ" data-id="'+p.id+'" aria-pressed="'+sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+' : '+esc(dit)+'"><span class="at-p"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><b>'+trPrenom(p)+'</b>'+l2+'</button>'}
function ongletAteliers(m){const moi=moiT(),g=G(S,moi),L=atListe(moi);
  if(atSel!=null&&!L.some(p=>p.id===atSel))atSel=null;
  const pr=m==='repos'?null:atProtege(moi,g,m),ou={};L.forEach(p=>{ou[p.id]=atPlace(moi,g,m,p)});
  const ps=atSel!=null?L.find(p=>p.id===atSel):null,psOu=ps?ou[ps.id]:null;
  const dens=n=>n>8?' tres':n>6?' dense':n>3?' moyen':''; /* « moyen » (4 à 6 jetons) ne rétrécit que si la page déborde (atAjuster) */
  const cellule=([k,nom,quoi])=>{const P=L.filter(p=>ou[p.id]===k);
    return'<div class="at at-'+k+(ps&&psOu!==k?' cible':'')+dens(P.length)+'" data-act="atDepot" data-k="'+k+'" data-v="'+k+'" role="button" tabindex="0" aria-label="'+nom+' : '+quoi+', '+pl(P.length,'joueur')+(ps&&psOu!==k?'. Toucher pour y envoyer '+esc(ps.nom):'')+'"><p class="at-ti"><b>'+nom+'</b><small>'+quoi+'</small></p>'
      +'<div class="at-c">'+P.map(p=>atJeton(moi,p,k)).join('')+'</div></div>'};
  const R=L.filter(p=>ou[p.id]==='repos');
  const taverne='<div class="at at-repos'+(ps&&psOu!=='repos'?' cible':'')+(R.length>3?' plein dense':'')+'" data-act="atDepot" data-k="repos" data-v="repos" role="button" tabindex="0" aria-label="La taverne : repos, '+pl(R.length,'joueur')+'"><div class="at-tv">'
    +'<div class="at-tx"><p class="at-ti"><b>La taverne</b><small>Repos</small></p><p class="at-r">'+(m==='repos'?'Tout le monde récupère, cette journée seulement.':'Pas de progrès, mais de la forme pour samedi.')+'</p></div>'
    +'<div class="at-c">'+R.map(p=>atJeton(moi,p,'repos')).join('')+'</div></div></div>';
  let spec;const cibleP=ps&&psOu!=='prot'&&!atBloque(ps);
  if(pr){const pj=pr.p,fem=pj.sexe==='f',gn=atGain(moi,pj,pr.k,true),vrai=gn&&gn.max?conseilEntr(pj):pr.k;
    spec='<div class="at-spec on'+(cibleP?' cible':'')+'" data-act="atDepot" data-k="prot" data-v="prot" role="button" tabindex="0" aria-label="Entraînement spécifique : '+esc(pj.nom)+'">'+atJeton(moi,pj,pr.k,{prot:true})
      +'<div class="at-tx"><p class="at-ti"><b>Entraînement spécifique</b></p><p class="at-r"><b>'+trPrenom(pj)+'</b> '+(atBloque(pj)?'est '+(atBloque(pj)==='soins'?'aux soins':'en stage')+' : '+(fem?'elle':'il')+' reprendra ensuite.':vrai!==pr.k&&ENTR[vrai]&&vrai!=='repos'?'est au maximum en '+ENTR_LONG[pr.k]+' : '+(fem?'elle':'il')+' travaille '+AT_NOTE[vrai]+' à part.':'travaille '+AT_NOTE[pr.k]+' à part : plus de progrès, plus de fatigue.')+'</p></div><button class="at-ch" data-act="entrProtChoix">Changer</button></div>'}
  else{const dort=m==='repos'&&g.entrProt&&L.find(p=>p.id===g.entrProt.id);
    spec='<div class="at-spec'+(cibleP?' cible':'')+'" data-act="atDepot" data-k="prot" data-v="prot" role="button" tabindex="0" aria-label="Entraînement spécifique : personne"><div class="at-tx"><p class="at-ti"><b>Entraînement spécifique</b></p><p class="at-r">'+(dort?'<b>'+trPrenom(dort)+'</b> se repose aujourd\'hui avec les autres.':'Un seul joueur, à part : il progresse une fois et demie plus vite, mais se fatigue davantage.')+'</p></div><button class="at-ch" data-act="entrProtChoix">'+(dort?'Changer':'Choisir')+'</button></div>'}
  const aide=ps?(atBloque(ps)?'<b>'+trPrenom(ps)+'</b> reste à la taverne.':'<b>'+trPrenom(ps)+'</b> : touchez l\'endroit où l\'envoyer. Touchez-'+(ps.sexe==='f'?'la':'le')+' encore pour voir sa carte.')
    :m==='conseil'?'Barnabus a rangé tout le monde. Glissez un joueur vers un atelier pour décider vous-même.'
    :m==='repos'?'Tout le monde est à la taverne, pour cette journée seulement.'
    :m==='prog'?'Votre programme par poste est en place. Glissez un joueur vers un atelier pour le régler à part.'
    :'Vous réglez l\'entraînement vous-même. Barnabus range tout : il reprend la main.';
  return'<section class="ateliers'+(ps?' pris':'')+'" data-mode="'+m+'"><p class="at-aide" aria-live="polite">'+aide+'</p><p class="at-leg">Sous chaque nom : la note travaillée, et le gain attendu cette semaine.</p><div class="at-grille">'+ATELIERS.map(cellule).join('')+'</div>'+taverne+spec
    +'<div class="at-bas"><button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range tout</button><button data-act="entrMode" data-v="repos" aria-pressed="'+(m==='repos')+'">Tout le monde au repos</button></div><i class="at-fin" aria-hidden="true"></i></section>'}
/* la fenêtre de l'entraînement spécifique : qui, et ce qu'il travaille (actions entrProt, entrProtNon, entrProtChoix) */
function atFenProt(){const moi=moiT(),g=G(S,moi),L=atListe(moi),pr=atProtege(moi,g,modeEntr()),pj=pr&&pr.p;
  return'<div class="voile tr-voile" data-act="atVoile"><div class="fiche tr-fen at-fen" role="dialog" aria-label="L\'entraînement spécifique"><button class="fermer-x" data-act="entrProtChoix" aria-label="Fermer">×</button><h2 class="tr-fen-t">L\'entraînement spécifique</h2>'
    +'<p class="note">Un seul joueur à la fois. Il progresse une fois et demie plus vite, se fatigue davantage, et ne se repose pas tout seul.</p>'
    +(pj?'<p class="at-fq"><b>'+trPrenom(pj)+'</b> travaille :</p><div class="seg ep-seg">'+['f','v','t','sp'].map(k=>'<button data-act="entrProt" data-id="'+pj.id+'" data-v="'+k+'" aria-pressed="'+(pr.k===k)+'"'+(pj[k]>=pj.cap[k]?' disabled':'')+'>'+ENTR_LONG[k]+'</button>').join('')+'</div>':'')
    +'<div class="ep-choix">'+L.filter(p=>p.blesse<=0).map(p=>'<button data-act="entrProt" data-id="'+p.id+'" aria-pressed="'+!!(pj&&pj.id===p.id)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+trPrenom(p)+'</span><small>'+esc(p.poste)+'</small></button>').join('')+'</div>'
    +(pj?'<div class="ligne-boutons"><button class="discret" data-act="entrProtNon">Personne</button></div>':'')+'</div></div>'}
const atSurEcran=()=>!!S&&ateliersActifs()&&vue==='vestiaire'&&sous.vestiaire==='entr'&&S.phase!=='inter';
/* glisser un joueur vers un atelier, la taverne ou l'encart : le jeton suit le doigt, le lieu visé s'allume, retour à sa place si on lâche ailleurs */
const atCible=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('.ateliers [data-k]'):null};
document.addEventListener('pointerdown',ev=>{const v=ev.target.closest&&ev.target.closest('.ateliers .at-j[data-id]');if(!v||ev.button>0)return;atDrag={id:+v.dataset.id,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=atDrag;if(!d||ev.pointerId!==d.pid)return;const dx=ev.clientX-d.x0,dy=ev.clientY-d.y0;
  if(!d.actif){if(Math.hypot(dx,dy)<8)return;d.actif=true;const r=d.el.getBoundingClientRect();d.r0=r;d.chez=d.el.closest('[data-k]');const g=d.el.cloneNode(true);g.classList.add('at-fantome');g.classList.remove('sel');g.style.width=r.width+'px';document.body.appendChild(g);d.g=g;d.el.classList.add('souleve');document.body.classList.add('en-glisse');const A=document.querySelector('.ateliers');if(A)A.classList.add('glisse');try{Son.jouer('prise');vibrer(10)}catch(e){}}
  ev.preventDefault();d.g.style.transform='translate('+(ev.clientX-d.r0.width/2)+'px,'+(ev.clientY-d.r0.height*.6)+'px) scale(1.12)';
  let c=atCible(ev.clientX,ev.clientY);if(c===d.chez)c=null;document.querySelectorAll('.ateliers .aspire').forEach(e=>e.classList.remove('aspire'));if(c){c.classList.add('aspire');if(d.c!==c){d.c=c;try{vibrer(5)}catch(e){}}}else d.c=null},{passive:false});
function atFinGlisse(ev){const d=atDrag;if(!d||ev.pointerId!==d.pid)return;atDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  let c=ev.type==='pointerup'?atCible(ev.clientX,ev.clientY):null;if(c===d.chez)c=null;document.querySelectorAll('.ateliers .aspire').forEach(e=>e.classList.remove('aspire'));const A=document.querySelector('.ateliers');if(A)A.classList.remove('glisse');
  const fin=()=>{if(d.g)d.g.remove();d.el.classList.remove('souleve')};
  if(c&&S){fin();atSel=null;action({dataset:{act:'atPose',id:String(d.id),v:c.dataset.k}});sauver();rendre();try{const r=c.getBoundingClientRect();etincelles(r.left+r.width/2,r.top+r.height/2)}catch(e){}}
  else if(d.g&&d.r0){d.g.style.transition='transform .18s ease-out';d.g.style.transform='translate('+d.r0.left+'px,'+d.r0.top+'px) scale(1)';setTimeout(fin,190)}else fin()} /* lâché ailleurs : il retourne à sa place */
document.addEventListener('pointerup',atFinGlisse);document.addEventListener('pointercancel',atFinGlisse);
/* après l'affichage : les quatre ateliers prennent la place qui reste au-dessus de la barre du bas (un écran, sans défiler) */
function atAjuster(){const g=document.querySelector('.ateliers .at-grille'),fin=document.querySelector('.ateliers .at-fin'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!g||!fin||!app)return;
  const pb=b?b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2:70;app.style.setProperty('--at-pb',pb+'px');
  const A=g.closest('.ateliers'),mes=()=>{let y=0,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}return Math.floor(window.innerHeight-pb-y)};
  g.style.height='';A.classList.remove('serre');let libre=mes();
  if(libre<0){A.classList.add('serre');libre=mes()} /* la page déborde : les ateliers de 4 à 6 joueurs passent aux petits jetons */
  if(libre>3)g.style.height=Math.min(440,g.offsetHeight+libre-1)+'px'} /* un pixel de marge : les hauteurs lues sont arrondies */
try{window.addEventListener('resize',()=>{try{atAjuster()}catch(e){}},{passive:true})}catch(e){}
