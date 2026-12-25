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
/* l'ancien écran reste pour le premier match guidé (ses trois gestes visent les étapes) et pour la visite guidée */
function terrainActif(){if(!MATCH_TERRAIN||!S||S.phase!=='saison'||S.fini)return false;
  if(typeof tuto!=='undefined'&&tuto>=0)return false;
  if(S.guide&&(S.guide.e|0)<3)return false;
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

/* ================= 25/12 (Juju, maquette « L'entraînement ») : LES ATELIERS =================
   Un nouvel habillage du programme de la semaine (mode « prog » : g.entrProg un travail par poste, g.entrProt le protégé) : aucune règle ne change.
   Quatre ateliers (La salle = Force, La piste = Vitesse, Les cibles = Adresse, L'atelier = Spécialité), puis La taverne (Repos) et le Travail spécifique.
   Chacun est rangé là où il travaille VRAIMENT cette semaine (p.entr), par poste. On déplace un poste entier : toucher le groupe puis l'atelier, ou le
   glisser ; cela appelle l'action d'avant, « entrProg ». Le chiffre sur un portrait : le gain attendu (attenteEntr du moteur, sans tirage). */
const ATELIERS=[['f','La salle','Force'],['v','La piste','Vitesse'],['t','Les cibles','Adresse'],['sp','L’atelier','Spécialité']];
let atSel=null,atDrag=null;
const ateliersActifs=()=>ENTR_ATELIERS&&!(typeof tuto!=='undefined'&&tuto>=0); /* la visite guidée montre la liste d'avant */
/* le gain attendu cette semaine : même calcul que entrainer() (préparateur, terrain d'entraînement, adjoint, protégé), sans la part de hasard */
function atGain(T,p,k,prot){if(!ENTR[k]||k==='repos')return null;const reste=(p.cap&&p.cap[k]||0)-(p[k]||0);if(reste<=0)return{max:true,t:'max'};
  let e=0;try{const g=kk(T,'prep','gain')*TERRAIN_K[nivStade(T,'terrain')]*(adjointActif(T)?RATTRAPAGE_K.prog:1)*(prot?PROTEGE_K.gain:1);e=Math.min(attenteEntr(T,p,k,reste,g),PROG_K.max,reste)}catch(x){return null}
  return{e,t:e>=.95?'+'+Math.round(e):e>=.05?'+'+String(Math.round(e*10)/10).replace('.',','):'+0'}}
const atBadge=g=>g?'<i class="at-g'+(g.max?' max':'')+'">'+g.t+'</i>':'';
const atPortrait=(p,g)=>'<span class="at-p"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+atBadge(g)+'</span>';
const atNomGroupe=(po,n)=>n>1?'Les '+POSTES[po].pl.toLowerCase():'Le '+po.toLowerCase();
function ongletAteliers(m){const moi=moiT(),g=G(S,moi),prog=m==='prog',q=prog?(g.entrProg||progDepart(moi)):{},pr=prog?g.entrProt:null;
  const L=moi.joueurs.filter(p=>!p.temp&&!p.mort),pj=pr&&L.find(p=>p.id===pr.id);
  if(atSel&&!L.some(p=>p.poste===atSel))atSel=null;
  const soins=L.filter(p=>p.blesse>0),actifs=L.filter(p=>p.blesse<=0&&!(pj&&p.id===pj.id)&&!(p.cohesion>0)),stage=L.filter(p=>p.blesse<=0&&p.cohesion>0);
  const cons=atSel?conseilPoste(moi,atSel):null;
  const pastille=(po,P,k)=>{const sel=atSel===po,autre=prog&&k!=='repos'&&q[po]&&q[po]!==k&&q[po]!=='repos';
    return'<button class="at-grp'+(sel?' sel':'')+(autre?' autre':'')+'" data-act="atGroupe" data-v="'+po+'" aria-pressed="'+sel+'" aria-label="'+esc(atNomGroupe(po,P.length))+' : '+(k==='repos'?'au repos':ENTR_LONG[k])+'. Toucher pour les déplacer.">'
      +'<span class="at-ps">'+P.map(p=>atPortrait(p,k==='repos'?null:atGain(moi,p,k,false))).join('')+'</span><b>'+esc(atNomGroupe(po,P.length))+'</b>'+(autre?'<small>'+esc(ENTR_LONG[q[po]])+' au maximum</small>':'')+'</button>'};
  const cellule=([k,nom,quoi])=>{const grp=POSTE_IDS.map(po=>[po,actifs.filter(p=>p.poste===po&&p.entr===k)]).filter(x=>x[1].length);
    const nb=grp.reduce((t,x)=>t+x[1].length,0);
    return'<div class="at at-'+k+(atSel?' cible':'')+(cons===k?' cons':'')+(nb>5?' dense':'')+'" data-act="atDepot" data-k="'+k+'" data-v="'+k+'" role="button" tabindex="0" aria-label="'+nom+' : '+quoi+(atSel?'. Toucher pour y envoyer '+atNomGroupe(atSel,2).toLowerCase():'')+'"><p class="at-ti"><b>'+nom+'</b><small>'+quoi+'</small></p>'
      +(cons===k?'<p class="at-cons">● conseillé par Barnabus</p>':'')+'<div class="at-c">'+grp.map(x=>pastille(x[0],x[1],k)).join('')+'</div></div>'};
  /* la taverne : les postes envoyés au repos (groupes), ceux que le jeu repose d'office (fatigués), les blessés */
  const rep=actifs.filter(p=>p.entr==='repos'||!p.entr),repGrp=POSTE_IDS.map(po=>[po,rep.filter(p=>p.poste===po&&(m==='repos'||q[po]==='repos'))]).filter(x=>x[1].length),dansGrp=new Set([].concat(...repGrp.map(x=>x[1])).map(p=>p.id));
  const fat=rep.filter(p=>!dansGrp.has(p.id)),seuls=fat.concat(soins).concat(stage);
  const raison=p=>p.blesse>0?trPrenom(p)+' est aux soins':p.cohesion>0?trPrenom(p)+' est en stage':trPrenom(p)+' est '+(p.sexe==='f'?'fatiguée':'fatigué');
  const noms=P=>{const N=P.slice(0,3).map(trPrenom);if(P.length>3)N.push((P.length-3)+(P.length-3>1?' autres':' autre'));return etListe(N)},fem=P=>P.every(p=>p.sexe==='f');
  const phrases=[];
  if(fat.length)phrases.push(noms(fat)+(fat.length>1?' sont '+(fem(fat)?'fatiguées':'fatigués')+' : '+(fem(fat)?'elles':'ils')+' récupèrent.':' est '+(fem(fat)?'fatiguée':'fatigué')+' : '+(fem(fat)?'elle':'il')+' récupère.'));
  if(soins.length)phrases.push(noms(soins)+(soins.length>1?' sont':' est')+' aux soins.');
  if(stage.length)phrases.push(noms(stage)+(stage.length>1?' sont':' est')+' en stage.');
  let txtT;if(m==='repos')txtT='Tout le monde récupère, cette journée seulement.';
  else if(phrases.length)txtT=phrases.join(' ');
  else txtT=repGrp.length?'Au repos cette semaine, sur votre ordre.':'Personne : tout le monde travaille.';
  const taverne='<div class="at at-repos'+(atSel?' cible':'')+'" data-act="atDepot" data-k="repos" data-v="repos" role="button" tabindex="0" aria-label="La taverne : repos"><div class="at-tv">'
    +'<div class="at-tx"><p class="at-ti"><b>La taverne</b><small>Repos</small></p><p class="at-r">'+txtT+'</p></div>'
    +'<div class="at-c">'+repGrp.map(x=>pastille(x[0],x[1],'repos')).join('')+seuls.map(p=>'<button class="at-seul" data-act="fiche" data-id="'+p.id+'" aria-label="'+esc(p.nom)+' : '+esc(raison(p).replace(/<[^>]+>/g,''))+'">'+atPortrait(p,null)+'</button>').join('')+'</div></div></div>';
  let spec;
  if(pj){const gk=atGain(moi,pj,pj.entr,true),fatP=pj.forme<55;
    spec='<div class="at-spec on"><button class="at-pp" data-act="fiche" data-id="'+pj.id+'" aria-label="Fiche de '+esc(pj.nom)+'">'+atPortrait(pj,gk)+'</button><div class="at-tx"><p class="at-ti"><b>Travail spécifique</b></p><p class="at-r"><b>'+trPrenom(pj)+'</b>, votre '+(pj.sexe==='f'?'protégée':'protégé')+', travaille '+({f:'la Force',v:'la Vitesse',t:'l\'Adresse',sp:'sa Spécialité'}[pj.entr]||'')+' à part'+(fatP?' ('+(pj.sexe==='f'?'fatiguée':'fatigué')+' : '+(pj.sexe==='f'?'elle':'il')+' ne se repose pas '+(pj.sexe==='f'?'toute seule':'tout seul')+')':'')+'.</p></div><button class="at-ch" data-act="entrProtChoix">Changer</button></div>'}
  else spec='<div class="at-spec"><div class="at-tx"><p class="at-ti"><b>Travail spécifique</b></p><p class="at-r">Un joueur à part : il progresse une fois et demie plus vite, mais se fatigue davantage.</p></div><button class="at-ch" data-act="entrProtChoix">Choisir</button></div>';
  const aide=atSel?'<b>'+esc(atNomGroupe(atSel,L.filter(p=>p.poste===atSel).length))+'</b> : touchez l\'atelier où les envoyer (ou la taverne pour le repos).'
    :m==='conseil'?'Barnabus range tout, chaque semaine. Pour faire votre programme, touchez un groupe puis un atelier, ou glissez-le.'
    :m==='repos'?'Tout le monde est à la taverne pour cette journée.'
    :'Touchez un groupe puis un atelier, ou glissez-le. Le chiffre : ce que chacun devrait gagner cette semaine, en moyenne.';
  const b2=prog?'<button data-act="entrMode" data-v="repos">Tout au repos</button>':'<button data-act="entrMode" data-v="prog">'+(g.entrProg?'Comme la semaine passée':'Faire mon programme')+'</button>';
  return'<section class="ateliers'+(atSel?' pris':'')+'" data-mode="'+m+'"><p class="at-aide" aria-live="polite">'+aide+'</p><div class="at-grille">'+ATELIERS.map(cellule).join('')+'</div>'+taverne+spec
    +'<div class="at-bas"><button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range tout</button>'+b2+'</div>'
    +'<p class="at-pied"><button class="lien petit" data-act="entrMode" data-v="libre">Régler joueur par joueur ›</button></p></section>'}
/* la fenêtre du protégé : qui, et ce qu'il travaille (les actions d'avant : entrProt, entrProtNon, entrProtChoix) */
function atFenProt(){const moi=moiT(),g=G(S,moi),pr=g.entrMode==='prog'?g.entrProt:null,L=moi.joueurs.filter(p=>!p.temp&&!p.mort),pj=pr&&L.find(p=>p.id===pr.id);
  return'<div class="voile tr-voile" data-act="atVoile"><div class="fiche tr-fen at-fen" role="dialog" aria-label="Le travail spécifique"><button class="fermer-x" data-act="entrProtChoix" aria-label="Fermer">×</button><h2 class="tr-fen-t">Le travail spécifique</h2>'
    +'<p class="note" style="margin:0 0 8px">Un seul joueur, que vous faites travailler à part. Il progresse une fois et demie plus vite, mais il se fatigue davantage et ne se repose pas tout seul.</p>'
    +(pj?'<p class="at-fq"><b>'+trPrenom(pj)+'</b> travaille :</p><div class="seg ep-seg">'+['f','v','t','sp'].map(k=>'<button data-act="entrProt" data-id="'+pj.id+'" data-v="'+k+'" aria-pressed="'+(pr.k===k)+'"'+(pj[k]>=pj.cap[k]?' disabled':'')+'>'+ENTR_LONG[k]+'</button>').join('')+'</div><p class="at-fq">Ou choisissez quelqu\'un d\'autre :</p>':'')
    +'<div class="ep-choix">'+L.filter(p=>p.blesse<=0).map(p=>'<button data-act="entrProt" data-id="'+p.id+'" aria-pressed="'+!!(pj&&pj.id===p.id)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+trPrenom(p)+'</span><small>'+POSTES[p.poste].court+'</small></button>').join('')+'</div>'
    +(pj?'<div class="ligne-boutons"><button class="discret" data-act="entrProtNon">Aucun protégé</button></div>':'')+'</div></div>'}
const atSurEcran=()=>!!S&&ateliersActifs()&&vue==='vestiaire'&&sous.vestiaire==='entr'&&S.phase!=='inter'&&modeEntr()!=='libre';
/* glisser un groupe vers un atelier (ou la taverne) : le groupe suit le doigt, l'atelier visé s'allume, retour à sa place si on lâche ailleurs */
const atCible=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('.ateliers .at[data-k]'):null};
document.addEventListener('pointerdown',ev=>{const v=ev.target.closest&&ev.target.closest('.ateliers .at-grp[data-v]');if(!v||ev.button>0)return;atDrag={po:v.dataset.v,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=atDrag;if(!d||ev.pointerId!==d.pid)return;const dx=ev.clientX-d.x0,dy=ev.clientY-d.y0;
  if(!d.actif){if(Math.hypot(dx,dy)<8)return;d.actif=true;const r=d.el.getBoundingClientRect();d.r0=r;const g=d.el.cloneNode(true);g.classList.add('at-fantome');g.style.width=r.width+'px';document.body.appendChild(g);d.g=g;d.el.classList.add('souleve');document.body.classList.add('en-glisse');try{Son.jouer('prise');vibrer(10)}catch(e){}}
  ev.preventDefault();d.g.style.transform='translate('+(ev.clientX-d.r0.width/2)+'px,'+(ev.clientY-d.r0.height/2)+'px) scale(1.08)';
  const c=atCible(ev.clientX,ev.clientY);document.querySelectorAll('.ateliers .at.aspire').forEach(e=>e.classList.remove('aspire'));if(c){c.classList.add('aspire');if(d.c!==c){d.c=c;try{vibrer(5)}catch(e){}}}else d.c=null},{passive:false});
function atFinGlisse(ev){const d=atDrag;if(!d||ev.pointerId!==d.pid)return;atDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  const c=ev.type==='pointerup'?atCible(ev.clientX,ev.clientY):null;document.querySelectorAll('.ateliers .at.aspire').forEach(e=>e.classList.remove('aspire'));
  if(d.g)d.g.remove();d.el.classList.remove('souleve');
  if(c&&S){atSel=null;action({dataset:{act:'entrProg',v:d.po+':'+c.dataset.k}});sauver();rendre();try{const r=c.getBoundingClientRect();etincelles(r.left+r.width/2,r.top+r.height/2)}catch(e){}}}
document.addEventListener('pointerup',atFinGlisse);document.addEventListener('pointercancel',atFinGlisse);
/* après l'affichage : les quatre ateliers prennent la place qui reste au-dessus de la barre du bas (un écran, sans défiler) */
function atAjuster(){const g=document.querySelector('.ateliers .at-grille'),fin=document.querySelector('.ateliers .at-pied'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!g||!fin||!app)return;
  const pb=b?b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2:70;app.style.setProperty('--at-pb',pb+'px');
  g.style.gridAutoRows='';let y=fin.offsetHeight,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}
  const libre=window.innerHeight-pb-y,c=g.children;if(libre>4&&c.length===4){const r1=c[0].offsetHeight,r2=c[2].offsetHeight,h=Math.min(210,Math.floor(Math.min((r1+r2+libre)/2,Math.min(r1,r2)+libre)));g.style.gridAutoRows='minmax('+h+'px,auto)'}}
try{window.addEventListener('resize',()=>{try{atAjuster()}catch(e){}},{passive:true})}catch(e){}
