'use strict';
/* ================= 25/12 (Juju, maquettes « Le match » et « L'entraînement ») : LE TERRAIN ET LES ATELIERS — LABO SEULEMENT =================
   MATCH_TERRAIN : l'onglet Match tient en un écran. De haut en bas : le terrain (l'adversaire en haut, mon plan sur la ligne médiane, mes titulaires en bas),
   le banc, la consigne, la barre « Vos chances », puis « Réglages » et « Jouer ». À false : l'ancien écran en étapes (ongletMatch, jeu-match.js), intact.
   ENTR_ATELIERS : l'entraînement « programme de la semaine » s'habille en quatre ateliers. À false : l'écran ongletEntrProg (jeu-equipe.js), intact.
   Aucune règle nouvelle : tout passe par les actions et les données d'avant (S.choix.ordres, S.choix.marque, mcEchanger, entrProg, entrProt…).
   Ce que l'ancien écran montrait d'un coup s'ouvre ici en fenêtre, d'un toucher :
     le nom de l'adversaire → « Avant le match » (affiche, rapport du stratège, sac de bonus, avis de recherche) ;
     le médaillon du plan   → le plan de jeu (les orbites, inchangées) ;
     « Toute la composition » → la composition de dernière minute (terrain, banc, réserve, absents) ;
     « Réglages »           → à la pause (26/12 : le marquage et les ordres se donnent par les flèches ; 27/12 : l'arbitre et la prime sont sous la consigne), consignes permanentes, « Tout régler comme le coach ». */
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
  try{if(niv(moi,'strat')>=0){const ps=planStratege(moi,rapportEclaireur(S,moi,adv));if(ps&&ps.pred&&TACTIQUES[ps.pred])return{k:ps.pred,src:niv(moi,'strat')<1&&!(S.rapport&&S.rapport.marionnette)?'der':ps.lu?'lu':'tend'}}}catch(e){}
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
  if(n<=3)rang(n,77,72);else{rang(a,67.5,a>=4?82:76);rang(b,87.5,b>=4?82:b===2?46:52)} /* 27/12 : un peu plus écartés, les flèches entre voisins respirent */
  return out}
/* mes titulaires sur le terrain : coureurs et passeurs devant, cogneurs et piliers derrière */
const TR_ORDRE=['Coureur','Passeur','Cogneur','Pilier'];
function trMesTit(moi){return zonesMini(moi).jeu.sort((a,b)=>TR_ORDRE.indexOf(a.poste)-TR_ORDRE.indexOf(b.poste))}
/* 27/12 : le protégé porte un petit bouclier (couleur de « Protéger ») */
const TR_BOUCLIER='<svg class="tr-bouclier" viewBox="0 0 20 22" width="20" height="22" aria-hidden="true"><path d="M10 1.2 18.4 4v6.6c0 5-3.6 8.3-8.4 10.2C5.2 18.9 1.6 15.6 1.6 10.6V4z"/><path class="c" d="M5.4 8.2 10 12.4l4.6-4.2"/></svg>';
function trJoueurMoi(p,pos,B,etq,F,rp){const fo=Math.round(p.forme),sel=mcSel&&mcSel.id===p.id,auto=!p.titulaire;F=F||{};
  return'<button class="tr-g tr-moi fo-'+trFo(p)+(sel?' sel':'')+(auto?' auto':'')+(mcFlash.includes(p.id)?' bouge':'')+(F.cl||'')+'" data-act="'+(F.mode?'flMoi':'trJ')+'" data-id="'+p.id+'" data-z="jeu"'+(F.mode?' aria-pressed="'+!!F.src+'"':'')+' style="left:'+pos.x.toFixed(1)+'%;top:'+pos.y+'%" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', forme '+fo+(auto?', '+esc(rp||'entre d\'office'):'')+(F.dit?', '+esc(F.dit):'')+'">'
    +'<span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+eclat(p)+badgeBras(p,B)+(fo<65?'<i class="tr-fat'+(fo<55?' r':'')+'" style="font-style:normal">'+fo+'</i>':'')+(/\bgarde\b/.test(F.cl||'')?TR_BOUCLIER:'')+'</span>'+(etq?'<span class="tr-l etq '+etq[0]+'">'+etq[1]+'</span>':auto?'<span class="tr-l remp">'+esc(rp||'entre d\'office')+'</span>':'<span class="tr-l">'+esc(p.poste)+'</span>')+'</button>'}
function trJoueurAdv(p,pos,o){const n=dangerDe(p.id);
  return'<button class="tr-g tr-adv'+(o.vise?' vise':'')+(o.marque?' marque':'')+(o.cl||'')+'" data-act="'+(o.mode?'flAdv':'trAdv')+'" data-id="'+p.id+'" style="left:'+pos.x.toFixed(1)+'%;top:'+pos.y+'%" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+(n?', noté dangereux '+n+' sur 3':'')+(o.vise?', visé':'')+(o.marque?', marqué':'')+'">'
    +'<span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+'</span><span class="tr-l'+(n?' cr':'')+'">'+(n?cranesSvg(n):POSTES[p.poste].court)+'</span></button>'}
/* 26/12 (Juju : « il faut absolument pouvoir viser les remplaçants adverses ») : LEUR BANC, en haut à droite du terrain, dans la bande du nom du club.
   Ceux que la feuille de match d'en face garde en remplaçants (onzeDe : quatre au plus, jamais la réserve, jamais un prêt). Un rond plus petit qu'un
   titulaire, la même vie : petite fiche au toucher, cible des flèches Viser, Assassiner et Marquer. L'ordre reste attaché au joueur (son id) : s'il
   passe titulaire, ou l'inverse, la flèche le suit. */
function trAdvVus(adv){const F=onzeDe(adv),tit=F.tit.filter(p=>!p.temp),banc=F.reste.filter(p=>!p.temp),
  /* 29/12 (Juju : « une petite flèche au bord de leur banc pour passer à leur réserve… il faut qu'on puisse vraiment cibler tous ceux qu'on veut ») */
  res=adv.joueurs.filter(p=>dispo(p)&&!p.temp&&!tit.includes(p)&&!banc.includes(p)).sort((a,b)=>puissance(b)-puissance(a)||a.id-b.id);return{tit,banc,res,tous:tit.concat(banc,res)}}
/* les pages du coin en haut à droite : leur banc, puis leur réserve (quatre par page) */
function trPagesAdv(AV){const P=[];if(AV.banc.length||!AV.res.length)P.push({t:'Leur banc',c:'Banc',L:AV.banc});for(let i=0;i<AV.res.length;i+=4)P.push({t:'Leur réserve',c:'Réserve',L:AV.res.slice(i,i+4),res:true});return P}
function trRempAdv(p,o){const n=dangerDe(p.id);
  return'<button class="tr-g tr-rb'+(o.vise?' vise':'')+(o.marque?' marque':'')+(o.cl||'')+'" data-act="'+(o.mode?'flAdv':'trAdv')+'" data-id="'+p.id+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+(o.res?', dans leur réserve':', sur leur banc')+(n?', noté dangereux '+n+' sur 3':'')+(o.vise?', visé':'')+(o.marque?', marqué':'')+'">'
    +'<span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><span class="tr-l'+(n?' cr':'')+'">'+(n?cranesSvg(n):POSTES[p.poste].court)+'</span></button>'}
function trBancAdvHTML(P,n,f,cache){const p=P[n];if(!p||(!p.L.length&&P.length<2))return'';const s=P[(n+1)%P.length];
  return'<div class="tr-rbs'+(p.res?' res':'')+'" role="group" aria-label="'+p.t+'">'+(P.length>1?'<button class="tr-rbn'+(cache?' '+cache:'')+'" data-act="trPage" data-v="'+(n+1)%P.length+'" aria-label="'+p.t+'. Voir '+(s.res?(p.res?'la suite de leur réserve':'leur réserve'):'leur banc')+(cache?' (un de vos ordres y est)':'')+'"><span class="tr-rbt" aria-hidden="true">'+p.c+'</span><i aria-hidden="true">›</i></button>':'<span class="tr-rbt" aria-hidden="true">'+p.t+'</span>')+p.L.map(f).join('')+'</div>'}
function trBancHTML(moi){const fl=flMode(),Z=zonesMini(moi),abs=Z.absents.slice(0,Math.max(1,6-Z.banc.length)); /* 27/12 : les mêmes absents que dans Effectif, titulaires blessés compris */
  const un=p=>{const sel=mcSel&&mcSel.id===p.id,f=trFo(p),fem=p.sexe==='f';
    return'<button class="tr-g tr-b fo-'+f+(sel?' sel':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="'+(fl?'flBanc':'trJ')+'" data-id="'+p.id+'" data-z="banc" aria-pressed="'+!!sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', sur le banc, forme '+Math.round(p.forme)+'"><span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+eclat(p)+'</span><b>'+trPrenom(p)+'</b><small>'+(f==='b'?(fem?'fraîche':'frais'):f==='m'?(fem?'moyenne':'moyen'):(fem?'fatiguée':'fatigué'))+'</small></button>'};
  const ab=p=>'<button class="tr-b tr-abs" data-act="fiche" data-id="'+p.id+'" aria-label="'+esc(p.nom)+', absent"><span class="tr-rond"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><b>'+trPrenom(p)+'</b><small>'+(p.blesse>0?(p.sexe==='f'?'blessée':'blessé'):p.suspendu>0?(p.sexe==='f'?'suspendue':'suspendu'):(p.sexe==='f'?'absente':'absent'))+'</small></button>';
  const L=Z.banc.map(un).concat(abs.map(ab));
  if(!fl&&mcSel&&mcSel.z==='jeu'&&Z.nBanc<BANC_MAX)L.push('<button class="tr-b tr-bplus" data-act="mcVide" data-v="banc" aria-label="Place libre sur le banc"><span class="tr-rond">+</span><b>Au banc</b></button>'); /* 26/12 : faire sortir un titulaire sans échange */
  return'<section class="tr-banc'+(fl?' fl-non':'')+'" aria-label="Le banc"><span class="tr-bt">Le banc</span><div class="tr-br">'+(L.length?L.join(''):'<p class="tr-bvide">Personne sur le banc.</p>')+'</div>'
    +'<button class="tr-compo" data-act="etape" data-v="compo" aria-label="Toute la composition : terrain, banc et réserve">Toute la compo<i>›</i></button></section>'}
/* 31/12 (audit) : ce que la composition rapporte (peuples, postes, entente), en une ligne ; au toucher, le détail. Mêmes données que « Composition » (etatsDe).
   Rien chez un débutant ; masquée quand l'écran est serré (.serre). */
function trBonusListe(moi){return etatsDe(moi,onzeDe(moi).tit).filter(e=>(e.att||1)!==1||(e.def||1)!==1)}
const trPc=k=>{const v=Math.round((k-1)*100);return(v>0?'+':v<0?'−':'')+Math.abs(v)+' %'};
function trBonusHTML(moi){if(debutant())return'';const L=trBonusListe(moi);if(!L.length)return'';let a=1,d=1;L.forEach(e=>{a*=e.att||1;d*=e.def||1});
  return'<p class="tr-info tr-bonus"><button class="lien" data-act="trBonus">Votre composition : attaque '+trPc(a)+', défense '+trPc(d)+' ›</button></p>'}
function trBonusFen(){const L=trBonusListe(moiT());informer('Ce que votre composition change','<ul class="tr-bl">'+L.map(e=>'<li><b>'+esc(e.nom)+'</b> <span>'+(e.att&&e.att!==1?'attaque '+trPc(e.att):'')+(e.att&&e.att!==1&&e.def&&e.def!==1?', ':'')+(e.def&&e.def!==1?'défense '+trPc(e.def):'')+'</span><br><small>'+esc(e.cond.charAt(0).toUpperCase()+e.cond.slice(1))+'</small></li>').join('')+'</ul>')}
/* la ligne sous le banc : seulement quand il y a quelque chose à dire (un joueur pris, une équipe incomplète, un point à régler) */
function trLigneCompo(moi,msg0){
  if(mcSel){const p=moi.joueurs.find(x=>x.id===mcSel.id);if(p)return'<p class="tr-info"><span><b>'+trPrenom(p)+'</b> est '+(p.sexe==='f'?'prise':'pris')+' : touchez '+(mcSel.z==='jeu'?'un remplaçant':'un titulaire')+' pour les échanger.</span> <button class="lien" data-act="fiche" data-id="'+p.id+'">Sa fiche</button></p>'}
  /* le mot de la composition (« Équipe complétée… ») reste quelques secondes : un second rendu, juste après, ne l'efface pas */
  if(compoMsg||msg0){tUI.msg={t:compoMsg||msg0,fin:Date.now()+6000};compoMsg=''}
  const msg=tUI.msg&&Date.now()<tUI.msg.fin?tUI.msg.t:'';
  const aj=aCompleter(moi);
  if(aj)return'<p class="tr-info al"><span>'+(aj.L.length?pl(aj.L.length,'remplaçant entré','remplaçants entrés')+' d\'office.':'Il manque '+pl(Math.round(NB_TIT-places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp))),'titulaire')+'.')+'</span> <button class="lien" data-act="completer">Compléter comme le coach</button></p>';
  const AL=feuilleDeMatch(true).filter(x=>x.startsWith('<li class="alerte'));
  if(AL.length)return'<p class="tr-info al"><button class="lien" data-act="etape" data-v="compo">'+pl(AL.length,'point à régler','points à régler')+' dans la composition ›</button></p>';
  return msg?'<p class="tr-info">'+msg+'</p>':trBonusHTML(moi)}
/* la ligne du courrier, en version mince, seulement quand elle a quelque chose à dire (une décision à prendre, une nouvelle de la semaine) ;
   sinon le courrier s'ouvre par l'enveloppe de l'en-tête */
function trLigneCourrier(){try{const I=courrierItems(),n=courrierNeuf(I);
  const sem=I.filter(x=>x.zone==='semaine'&&x.court&&!/^(fait|conseil|defi):/.test(x.k)),vu=new Set(),P=[];sem.forEach(x=>{if(!vu.has(x.court)){vu.add(x.court);P.push(x.court)}});
  if(!n&&!P.length)return'';const t=(n?pl(n,'chose à décider','choses à décider'):'')+(n&&P.length?' · ':'')+P.slice(0,3).join(' · ');
  return'<button class="cr-ligne tr-cr'+(n?' action':'')+'" data-act="boite" aria-label="Ouvrir le courrier ('+(n?pl(n,'chose à décider','choses à décider'):'rien à décider')+')"><img src="img/guide_barnabus.jpg" alt="" width="26" height="26"><span class="cr-t">'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span><span class="cr-ouvrir">›</span></button>'}catch(e){return''}}
function trChancesHTML(){let h='';try{h=orbChances()}catch(e){}return h?'<button class="tr-ch" data-act="prono" aria-label="Vos chances : voir le détail">'+h.replace('role="img" ','')+'</button>':''}
/* ce qui ne se présente qu'au premier jour d'une saison (et prend de la place) : une ligne dorée au-dessus du terrain, le détail en fenêtre */
function trAvantVoir(){const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0),L=[];
  try{const m=blocMission();if(m)L.push(['la mission du jour',m])}catch(e){}
  try{const p=debut&&!S.decouverte?blocPhilo():'';if(p)L.push(['la philosophie du club',p])}catch(e){}
  try{const o=blocOffresClub();if(o)L.push(['les offres de sponsors',o])}catch(e){}
  return L}
/* 27/12 (Juju) : UN CLUB AU REPOS UN JOUR DE COUPE. L'onglet Match dit « Journée blanche », ce qu'on peut faire de sa semaine, et les affiches du tour. */
function ongletBlanche(){const moi=moiT(),J=jcS();if(!J)return'';
  const nom=id=>{const T=equipeCoupe(S,id);return T?esc(T.court):'?'},bl=moi.joueurs.filter(p=>!p.mort&&p.blesse>0),fat=moi.joueurs.filter(p=>!p.mort&&!p.temp&&p.forme<65&&!(p.blesse>0)),su=moi.joueurs.filter(p=>p.suspendu>0);
  const li=(act,v,t,d)=>'<button class="jb-l" data-act="'+act+'" data-v="'+v+'"><span><b>'+t+'</b><small>'+d+'</small></span><i>›</i></button>';
  return'<div class="tr-ecran jb">'+trLigneCourrier()+'<section class="panneau jb-t"><p class="jb-k">'+nomCoupe()+' · '+esc(J.tour.toLowerCase())+'</p><h2>Journée blanche</h2><p>Les autres jouent la coupe, vous soufflez. Ni match ni salaires. Vos joueurs s\'entraînent à mi-temps et récupèrent davantage'+(bl.length?', et les blessures avancent d\'une semaine':'')+'.'+(su.length?' Une suspension attend le prochain match.':'')+'</p></section>'
    +'<section class="jb-f" aria-label="Ce que vous pouvez faire"><p class="jb-k">Pour occuper la semaine</p>'
    +li('sous-vue','vestiaire:entr','Entraînement',fat.length?pl(fat.length,'joueur fatigué','joueurs fatigués')+' à reposer':'tout le monde est en forme')
    +(bl.length?li('sous-vue','vestiaire:equipe','Infirmerie',pl(bl.length,'blessé')+' : le guérisseur se demande sur la fiche du joueur'):'')
    +(!modeSimple()&&ouvert('ordres')?li('sous-vue','vestiaire:equipe','Envoyer un joueur en stage','cette semaine, il ne manquera aucun match'):'')
    +(ouvertL('marche')?li('vue','marche','Recruter','vos offres privées et le chineur'):'')+'</section>'
    +'<section class="panneau jb-c'+(J.paires.length>4?' deux':'')+'"><p class="jb-k">Ils jouent la coupe</p>'+J.paires.filter((_,i)=>i%2===0).map((id,k)=>'<p><b>'+nom(id)+'</b> – <b>'+nom(J.paires[2*k+1])+'</b></p>').join('')+'</section></div>'}
function ongletMatchTerrain(){if(tUI.ancien){tUI.ancien=false;if(TR_FEN.includes(mUI.etape))mUI.etape=null} /* on sort du match guidé : son étape ouverte ne devient pas une fenêtre */
  const msg0=compoMsg,moi=moiT(),c=S.choix,pm0=prochainMatch(S),{adv,dom}=pm0,rang=rangDe(S,adv.id),ami=amicalAVenir(S);
  const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0);
  /* ce qui n'arrive que de temps en temps reste au-dessus du terrain, comme avant : présentation d'une nouveauté,
     alertes du vestiaire (équipe incomplète, prêt d'urgence…) ; la mission, la philosophie et les sponsors du premier jour passent en fenêtre */
  let alertes='';nouvellesDuMatch(moi,adv,x=>{alertes=x});
  const neuf=debutant();let h=(neuf||leconDuJour()?'':blocNouveau()||blocNotion())+alertes+(neuf?'':proposerModeSimple());
  {const pre=neuf?[]:trAvantVoir();if(pre.length)h+='<button class="tr-pre" data-act="etape" data-v="pre"><span><b>À voir avant le match :</b> '+etListe(pre.map(x=>x[0]))+'.</span><i>›</i></button>'}
  const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  const P=trPred(moi,adv),V=trVerdict(moi,cur,P),nomEux=P?(connaitTac(moi,P.k)?trNomArt(P.k):'une formation inconnue'):'';
  const eux=P?(P.src==='vous'?'selon vous : '+nomEux:P.src==='lu'?'devrait jouer '+nomEux:P.src==='der'?'dernier plan : '+nomEux:'joue souvent '+nomEux):(niv(moi,'strat')>=0?'plan encore flou':'plan inconnu'),dit=presseTete(adv);
  const ZM=zonesMini(moi),AV=trAdvVus(adv),A=AV.tit,PA=neuf?[]:trPagesAdv(AV),nP=PA.length?(tUI.pgA===adv.id?(tUI.pg||0):0)%PA.length:0,RB=PA.length?PA[nP].L:[],M=trMesTit(moi),pA=trPlacesAdv(A.length),pM=trPlacesMoi(M.length),B=brasAffiche(moi);
  /* 25/12 (les flèches) : chaque ordre en place est une flèche (flLiens, dessinée après l'affichage par flDessiner) ;
     26/12 : leur banc est sur le terrain lui aussi, un remplaçant visé a sa flèche (plus d'étiquette « vise … (banc) ») */
  const FLE=flEtat(moi,adv,M,AV.tous),vises=FLE.vises,etq=FLE.etq,mode=FLE.mode;
  const marque=ouvert('ordres')?c.marque:null;
  const C=couleurDisque(cur),t=TACTIQUES[cur]||SCHEMAS[cur];
  h+='<div class="tr-ecran">'+(neuf?'':trLigneCourrier())+'<section class="tr-terrain'+FLE.cl+'" aria-label="Le terrain du prochain match" style="--ca:'+(adv.couleur||'#c0503a')+(tUI.h?';height:'+tUI.h+'px':'')+'">'
    +'<button class="tr-tete'+(RB.length?' avb':'')+(PA.length>1?' pg':'')+'" data-act="mAff"'+(RB.length?' style="--rb:'+RB.length+'"':'')+' aria-label="Avant le match : '+esc(adv.nom)+', '+esc(eux)+'">'+blason(adv,28)+(RB.length?'<span class="tr-tx"><span class="tr-t1">':'')+'<b>'+esc(adv.court)+'</b>'+flamme(adv)+(RB.length?'</span><span class="tr-t2">':'')+'<small class="tr-rg">'+(pm0.coupe?gzMaj1(courtTour(pm0.coupe)):rang+(rang===1?'er':'e'))+' · '+(ami?'amical':dom?'à domicile':adv.prestige&&adv.prestige.stade?'à '+esc(adv.prestige.stade):'à l\'extérieur')+'</small>'+(RB.length?' · ':'')+'<span class="tr-eux">'+(neuf?'':esc(dit||eux))+'</span>'+(RB.length?'</span></span>':'<i class="tr-chev">›</i>')+'</button>'
    +'<svg class="tr-fil" aria-hidden="true"><line class="tr-med" x1="0" y1="46%" x2="100%" y2="46%"/><g class="fl-g"></g></svg><svg class="tr-fil haut" aria-hidden="true"><g class="fl-g"></g></svg>'
    +A.map((p,i)=>trJoueurAdv(p,pA[i],{vise:vises.has(p.id),marque:marque===p.id,mode,cl:FLE.clAdv(p)})).join('')
    +trBancAdvHTML(PA,nP,p=>trRempAdv(p,{res:!!PA[nP].res,vise:vises.has(p.id),marque:marque===p.id,mode,cl:FLE.clAdv(p)}),(()=>{const H=PA.filter((x,i)=>i!==nP).flatMap(x=>x.L);return H.some(p=>vises.has(p.id))?'vise':H.some(p=>p.id===marque)?'marque':''})())
    +FLE.boutons
    +'<button class="tr-plan" data-act="etape" data-v="plan" style="--dc:'+C.c+';--df:'+C.f+'" aria-label="Votre plan : '+esc(t.nom)+'. Toucher pour en changer.">'+embDisque(cur,52)+'</button>'
    +(mode?'<p class="tr-verdict fl-dit" aria-live="polite">'+FLE.phrase+'</p>':'<p class="tr-verdict '+V.cl+'" aria-live="polite">'+(neuf?'Votre plan : '+esc(trNomArt(cur)):esc(V.t))+'</p>')
    +M.map((p,i)=>trJoueurMoi(p,pM[i],B,etq[p.id],FLE.moi(p),txtRemp(ZM,p))).join('')
    +(M.length?'':'<p class="tr-vide">Aucun titulaire : touchez « Toute la compo ».</p>')
    +'</section>'
    +trBancHTML(moi)+trLigneCompo(moi,msg0);
  {const cc=(()=>{try{return conseilCoach()}catch(e){return{}}})(),autre=cc&&cc.src&&cc.consigne!==c.consigne;
    h+='<div class="tr-bas"><section class="tr-cons m-cons" aria-label="Consigne"><div class="seg">'+['prudent','normal','brutal'].map(k=>'<button data-act="consigne" data-v="'+k+'" aria-pressed="'+(c.consigne===k)+'">'+trMaj(k)+(autre&&cc.consigne===k?'<i class="tr-etoile" aria-label="conseillé">★</i>':'')+'</button>').join('')+'</div>'
      +qm((autre?'★ '+(cc.src==='strat'?'Le stratège':'Barnabus')+' conseille « '+cc.consigne+' ». ':'')+CONSIGNES[c.consigne].replace(/<[^>]+>/g,'')+trLevAide())+'</section>'+trLeviersHTML(moi)+'</div>'}
  h+=trChancesHTML()+'<i class="tr-fin" aria-hidden="true"></i></div>';
  return h}
/* 27/12 (Juju : « les pots-de-vin pourraient apparaître directement sur l'écran… la prime de match également ») : LES LEVIERS du match, deux interrupteurs sous la
   consigne : payer l'arbitre (S.choix.pot) et promettre la prime (S.choix.prime). Mêmes données, mêmes droits qu'avant ; ils ont quitté « Réglages ».
   Impossible = grisé, et le toucher dit pourquoi. L'étoile de la prime vient de primeConseillee (le calcul court ; surtout pas reglagesConseilles, qui refait toute la composition). */
function trLeviers(moi){const c=S.choix,L=[],hu=huissiers(S,moi);
  if(ouvert('coups')){const po=coutPot(moi,S),ferme=po>=99999,ok=!ferme&&moi.or>=po&&!hu;if(c.pot&&!ok)c.pot=false;
    L.push({k:'pot',ico:'loi',on:!!c.pot,ok,po,non:'Payer l\'arbitre',oui:'Arbitre payé',court:'Arbitre',titre:'Pas de pot-de-vin',
      raison:ferme?'Les arbitres sont intouchables en ce moment : personne n\'accepte de bourse.':hu?'Les huissiers surveillent votre caisse : pas de pot-de-vin.':'Il vous faut '+po+' po pour payer l\'arbitre, vous en avez '+Math.floor(moi.or)+'.'})}
  if(typeof coutPrime==='function'&&typeof PRIME!=='undefined'&&notionVue('prime')){const po=coutPrime(S,moi),ok=moi.or>=po&&!hu;if(c.prime&&!ok)c.prime=false;
    let rc=null;try{rc=primeConseillee(S,moi)}catch(e){}
    L.push({k:'prime',ico:'bourse',on:!!c.prime,ok,po,etoile:!!rc,non:'Prime de match',oui:'Prime promise',court:'Prime',titre:'Pas de prime',
      raison:hu?'Les huissiers surveillent votre caisse : pas de prime.':'Il vous faut '+po+' po pour promettre la prime, vous en avez '+Math.floor(moi.or)+'.'})}
  return L}
function trLevAide(){let t='';if(ouvert('coups'))t+=' Payer l\'arbitre : il garde ses cartons en poche et peut siffler une pénalité pour vous ; petit risque de scandale.';
  if(typeof PRIME!=='undefined'&&notionVue('prime'))t+=' Promettre une prime : +'+PRIME.forme+' de forme et +'+Math.round((PRIME.plan-1)*100)+' % sur le terrain ; versée seulement si vous gagnez, et plus chère à chaque fois.';return t}
function trLeviersHTML(moi){const L=trLeviers(moi);return L.length?'<section class="tr-levs" aria-label="Coups de pouce pour ce match">'+L.map(x=>'<button class="tr-lev'+(x.on?' on':'')+(x.ok?'':' non')+'" data-act="trLev" data-v="'+x.k+'" role="switch" aria-checked="'+x.on+'"'+(x.ok?'':' aria-disabled="true"')+' aria-label="'+esc((x.on?x.oui:x.non)+(x.po<99999?', '+x.po+' po':'')+(x.etoile&&!x.on?', conseillé':'')+(x.ok?'':', impossible pour l\'instant'))+'">'
    +picto(x.ico,20)+'<span class="tl-t"><b class="tl-l">'+(x.on?x.oui:x.non)+'</b><b class="tl-c">'+x.court+'</b><small>'+(x.po<99999?x.po+' po':'refusé')+(x.etoile&&!x.on?' <i class="tr-etoile">★</i>':'')+'</small></span><i class="tl-i" aria-hidden="true"></i></button>').join('')+'</section>':''}
function trLevier(v){const x=trLeviers(moiT()).find(y=>y.k===v);if(!x)return;if(!x.ok){informer(x.titre,esc(x.raison));return}S.choix[v]=!x.on;Son.jouer(S.choix[v]?'piece':'bascule')}
/* le bouton « Réglages » de la barre du bas (à gauche de « Jouer ») */
function trBoutonReglages(){if(debutant())return'';let n=0;try{const pm=prochainMatch(S),e=pm&&etapeReglages(moiT(),pm.adv,S.choix,S.rapport);n=e&&/^\d+/.test(e.v)?parseInt(e.v,10):0;const mt=S.choix.mt||{};n+=['devant','egal','mene'].filter(k=>mt[k]&&TACTIQUES[mt[k]]).length}catch(e){}
  return'<button class="tr-regl" data-act="etape" data-v="ordres" aria-label="Réglages du match'+(n?' ('+pl(n,'actif','actifs')+')':'')+'">Réglages'+(n?'<b>'+n+'</b>':'')+'</button>'}
/* ----- les fenêtres du terrain ----- */
function trFenOuverte(){return trSurMatch()&&(tUI.adv!=null||TR_FEN.includes(mUI.etape)||!!mUI.aff)}
function trFermer(){if(tUI.adv!=null)tUI.adv=null;else if(TR_FEN.includes(mUI.etape)){mUI.etape=null;mUI.plan=false;mUI.adv=false;mcSel=null}else mUI.aff=false}
const trFeuille=(cl,titre,corps)=>'<div class="voile tr-voile" data-act="trVoile"><div class="fiche tr-fen '+cl+'" role="dialog" aria-label="'+esc(titre)+'"><button class="fermer-x" data-act="trFermer" aria-label="Fermer">×</button><h2 class="tr-fen-t">'+titre+'</h2>'+corps+'</div></div>';
function trFenAdv(moi,adv,p){const c=S.choix,ord=ouvert('ordres'),tit=onzeDe(moi).tit.filter(q=>!q.temp),V=ord?ordresValides(S):{};
  const surT=onzeDe(adv).tit.includes(p);
  let h='<div class="tr-fa-t"><span class="mini-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><div><h2>'+esc(p.nom)+'</h2><p class="note">'+esc(adv.court)+' · '+p.poste.toLowerCase()+' · '+nomPeuple(p)+(surT?'':onzeDe(adv).reste.includes(p)?' · sur leur banc':' · dans leur réserve')+'</p></div></div>'+dangerFicheHTML(p);
  /* 26/12 (Juju) : plus de boutons « Le viser » / « Le marquer » ici : les flèches du terrain donnent ces ordres */
  if(ord&&!MATCH_TERRAIN){const elig=tit.filter(q=>q.poste==='Cogneur'||(q.race==='elfenoir'&&(q.sp||0)>=20));
    h+='<div class="tr-fa-o"><span class="t">'+(p.sexe==='f'?'La viser':'Le viser')+'</span>'+(elig.length?'<div class="tr-fa-b">'+elig.map(q=>{const x=V[q.id],on=!!x&&x.k==='cible'&&x.id===p.id,autre=x&&!on?(x.k==='garde'?'garde du corps':'vise déjà quelqu\'un'):'';
        return'<button data-act="trViser" data-id="'+p.id+'" data-v="'+q.id+'" aria-pressed="'+on+'">'+trPrenom(q)+(autre?'<small>'+autre+'</small>':'')+'</button>'}).join('')+'</div>'
        +'<p class="effet">Touchez celui de vos joueurs qui '+(p.sexe==='f'?'la':'le')+' prend pour cible : ses coups '+(p.sexe==='f'?'la':'le')+' visent surtout (2 fois sur 3), un peu plus fort. Retoucher annule l\'ordre.'+(c.tactique==='ombres'?' Avec les Ombres, vos cogneurs et vos elfes noirs chassent d\'abord la victime du contrat.':'')+'</p>'
      :'<p class="effet">Il faut un cogneur parmi vos titulaires pour viser un adversaire.</p>')+'</div>';
    const on=c.marque===p.id,mq=on?marqueurDe(tit,c.marqueur,V):null;
    h+='<div class="tr-fa-o"><span class="t">'+(p.sexe==='f'?'La marquer':'Le marquer')+'</span><div class="tr-fa-b"><button data-act="trMarquer" data-id="'+p.id+'" aria-pressed="'+on+'">'+(on?'Marquage en place':'Marquer ce joueur')+'</button></div>'
      +'<p class="effet">'+(on?(mq?'<b>'+trPrenom(mq)+'</b> '+(p.sexe==='f'?'la':'le')+' colle. ':'')+'Pour choisir qui marque : le bouton « Marquer » du terrain. Retoucher enlève le marquage.':'Un de vos joueurs '+(p.sexe==='f'?'la':'le')+' colle : '+(p.sexe==='f'?'elle':'il')+' perd en efficacité, vous perdez un peu en attaque. Un seul marquage à la fois.')+'</p></div>'}
  return'<div class="voile haut tr-voile" data-act="trVoile"><div class="fiche tr-fa" role="dialog" aria-label="Joueur adverse : '+esc(p.nom)+'"><button class="fermer-x" data-act="trFermer" aria-label="Fermer">×</button>'+h+'<div class="actions"><button class="discret" data-act="trFiche" data-id="'+p.id+'">Voir sa fiche ›</button></div></div></div>'}
function vueTerrainFen(){
  if(S&&entrProtChoix&&atSurEcran())return atFenProt();
  if(!S||!MATCH_TERRAIN)return'';
  if(!trSurMatch()){tUI.adv=null;tUI.mode=null;tUI.src=null;tUI.note=null;if(terrainActif()){if(TR_FEN.includes(mUI.etape))mUI.etape=null;mUI.aff=false}return''} /* on quitte l'onglet Match : ses fenêtres se referment */
  const moi=moiT(),c=S.choix,r=S.rapport,pm=prochainMatch(S),adv=pm.adv;
  if(tUI.adv!=null){const p=adv.joueurs.find(x=>x.id===tUI.adv);if(p)return trFenAdv(moi,adv,p);tUI.adv=null}
  if(mUI.etape==='plan')return trFeuille('tr-fen-plan','Le plan de jeu',(PLATEAU_ORBITES?'':'<p class="m-et-aide"><button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button>'+(ouvert('sig')?' · <button class="lien petit" data-act="carnet">album '+esc(compteAlbum(moi).split(' · ')[0])+'</button>':'')+'</p>')+planDeJeu(moi,c,r));
  if(mUI.etape==='compo'){const AL=feuilleDeMatch(true).filter(x=>x.startsWith('<li class="alerte'));
    return trFeuille('tr-fen-compo','La composition',(AL.length?'<ul class="carnet-l m-et-al">'+AL.join('')+'</ul>':'')+miniCompo(moi))}
  if(mUI.etape==='ordres'){const e=etapeReglages(moi,adv,c,r),ec=e?e.corps():'';let bientot=''; /* 26/12 : rien à régler (ni arbitre, ni prime, ni consignes permanentes) = pas de cadre vide */
    try{const Bn=notionsCachees().sort((a,b)=>a.j-b.j)[0],debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0);if(Bn&&!debut)bientot='<p class="note prochain-palier"><b>Bientôt :</b> '+minus1(Bn.titre)+', après la '+Bn.j+'e journée. <button class="lien petit" data-act="toutAfficher">Tout afficher</button></p>'}catch(e2){}
    return trFeuille('tr-fen-regl','Réglages du match',blocPause(c)+(ec?'<div class="tr-regl-c">'+ec+'</div>':'')+'<p class="m-coach"><button class="discret or coach" data-act="coach">Tout régler comme le coach</button></p>'+bientot)}
  if(mUI.etape==='pre'){const pre=trAvantVoir();if(pre.length)return trFeuille('tr-fen-pre','À voir avant le match',pre.map(x=>x[1]).join(''));mUI.etape=null}
  if(mUI.aff){const rang=rangDe(S,adv.id),debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0),sac=(S.bonus||[]).length&&ouvert('coups');let tv='';try{tv=blocTaverne()}catch(e){}
    return trFeuille('tr-fen-aff','Avant le match',
      (amicalAVenir(S)?'<div class="panneau lg-bandeau"><b>Match amical : il ne compte pas.</b> Ni points, ni blessures, ni argent, ni fatigue. Profitez-en pour tester votre équipe et vos réglages.</div>':'')
      +'<div class="m-papier"><p class="m-pap-k"><span>Prochain match · '+(amicalAVenir(S)?'amical, ':pm.coupe?'coupe, '+courtTour(pm.coupe)+', ':'')+(typeof revancheEntre==='function'&&!amicalAVenir(S)&&revancheEntre(S,moi.id,adv.id)?'revanche, ':'')+(pm.dom?'à domicile (+5 %)':'à l\'extérieur')+'</span><span>'+esc(divDe(S).court||'')+'</span></p><div class="panneau m-aff-det">'+afficheDetHTML(moi,adv,rang,r)+'</div>'+(debut&&niv(moi,'strat')<0?'':blocEclaireur(moi,adv))+'</div>'+blocPresse()
      +(sac?blocBonus():'')+affichesRecherche()+(tv?tv.replace('<section class="bloc">','<section class="bloc m-taverne">'):''))}
  return''}
/* après l'affichage : le terrain prend la place qui reste, pour que tout tienne dans l'écran sans défiler (entre TR_MIN et TR_MAX) */
const TR_SERRE=372,TR_MIN_SERRE=322; /* 27/12 : sous 372 px de terrain (ligue : validation, courrier, alerte), le bas se resserre : consigne et leviers sur une rangée, sans les petites légendes */
function trAjuster(){try{atAjuster()}catch(x){}const ec=document.querySelector('.tr-ecran');if(ec){ec.classList.remove('serre');const k=typeof ueCran==='number'?ueCran:0;if(trPoser(TR_MIN)<TR_SERRE&&ec.querySelector('.tr-levs')){ec.classList.add('serre');trPoser(TR_MIN_SERRE-[0,0,30,56,84][k])}try{flDessiner()}catch(x){}}}
function trPoser(min){const e=document.querySelector('.tr-terrain'),fin=document.querySelector('.tr-fin'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!e||!fin||!b||!app)return 999;
  const pb=b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2;app.style.setProperty('--tr-pb',pb+'px');
  let y=0,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}
  const H=Math.round(Math.max(min,Math.min(TR_MAX,e.offsetHeight+(window.innerHeight-pb-y))));
  if(Math.abs(H-e.offsetHeight)>=1)e.style.height=H+'px';tUI.h=H;return H}
try{window.addEventListener('resize',()=>{try{trAjuster()}catch(e){}},{passive:true})}catch(e){}

/* ================= 25/12 (Juju : « tirer des flèches entre nos personnages et les autres ») : LES FLÈCHES — LABO SEULEMENT =================
   Une autre façon de donner les ordres d'AVANT, sur le terrain du match. Aucune règle nouvelle, aucune donnée nouvelle :
     « Viser »      = l'ordre « cibler » d'un cogneur                 → S.choix.ordres[id]={k:'cible',id} (l'action trViser)
     « Assassiner » = le même ordre, donné par un elfe noir assassin   → S.choix.ordres[id]={k:'cible',id} (l'action trViser)
     « Protéger »   = l'ordre « garde du corps » d'un cogneur          → S.choix.ordres[id]={k:'garde',id} (comme la liste de Réglages)
     « Marquer »    = le marquage individuel, et qui marque            → S.choix.marque, S.choix.marqueur (l'action trMarquer)
   Un bouton de mode par relation, sur la ligne médiane. Un mode choisi : on touche un de ses titulaires puis la cible, ou on glisse de l'un à l'autre.
   Refaire le même lien l'enlève ; retoucher un joueur déjà pris enlève son lien. Hors mode, rien ne change (petite fiche, fiche, échange banc / titulaire).
   Chaque ordre en place se voit : une flèche par ordre, une couleur par relation (FL). Les flèches sont dessinées après l'affichage (flDessiner, appelé
   par trAjuster), à partir de la place réelle des ronds ; elles passent SOUS les portraits et ne prennent aucun toucher. */
const FL={cible:{nom:'Viser',verbe:'vise'},marque:{nom:'Marquer',verbe:'marque'},garde:{nom:'Protéger',verbe:'protège'},asn:{nom:'Assassiner',verbe:'veut assassiner'}};
const FL_GAUCHE=['cible','marque'],FL_DROITE=['garde','asn'];
const flAssassin=p=>p.race==='elfenoir'&&(p.sp||0)>=20; /* la règle de la liste « Ordres aux joueurs » (blocOrdresJoueurs) */
const flMode=()=>tUI.mode&&FL[tUI.mode]&&trSurMatch()&&ouvert('ordres')?tUI.mode:null;
const flIl=p=>p.sexe==='f'?'elle':'il';
/* qui a le droit de donner cet ordre : '' si oui, sinon la phrase qui dit pourquoi (les règles de la liste de Réglages et du coup d'envoi) */
function flRefus(mode,p){const pr=trPrenom(p);
  if(mode==='marque')return'';
  if(mode==='asn')return flAssassin(p)?'':p.race==='elfenoir'?pr+' n\'est pas encore assassin.':pr+' n\'est pas un elfe noir assassin.';
  if(p.poste!=='Cogneur')return mode==='cible'?pr+' n\'est pas cogneur : '+flIl(p)+' ne peut pas viser.':pr+' n\'est pas cogneur : '+flIl(p)+' ne peut pas protéger.';
  if(mode==='garde'&&p.pv==='quartier')return pr+' ne fait pas de quartier : '+flIl(p)+' ne protège personne.'; /* le coup d'envoi refuse cet ordre (moteur.js) */
  return''}
/* la relation que montre un ordre « cibler » : l'assassinat si c'est un elfe noir assassin qui le porte */
const flType=p=>flAssassin(p)?'asn':'cible';
/* les liens en place, tels que le coup d'envoi les lira : [{t,de,vers,auto}] (de = mon joueur ; vers = un adversaire, ou un coéquipier pour « protéger ») */
function flLiens(moi,adv,M,A){const L=[],hors=[];if(!ouvert('ordres'))return{L,hors};const O=ordresValides(S),c=S.choix;
  Object.keys(O).forEach(id=>{const x=O[id],p=M.find(q=>q.id===+id);if(!p)return;
    if(x.k==='cible'){if(A.some(q=>q.id===x.id))L.push({t:flType(p),de:p.id,vers:x.id});else{const q=adv.joueurs.find(z=>z.id===x.id);if(q)hors.push({de:p.id,q})}}
    else if(p.poste==='Cogneur'&&p.pv!=='quartier'&&M.some(q=>q.id===x.id&&q!==p))L.push({t:'garde',de:p.id,vers:x.id})});
  if(c.marque&&A.some(q=>q.id===c.marque)){const m=marqueurDe(M,c.marqueur,O);if(m)L.push({t:'marque',de:m.id,vers:c.marque,auto:c.marqueur!==m.id})}
  return{L,hors}}
const flNom=(moi,adv,id)=>{const p=moi.joueurs.find(q=>q.id===id)||adv.joueurs.find(q=>q.id===id);return p?trPrenom(p):'?'};
/* tout ce que le dessin du terrain a besoin de savoir : classes, boutons de mode, phrase, étiquettes */
function flEtat(moi,adv,M,A){const mode=flMode(),{L,hors}=flLiens(moi,adv,M,A);tUI.liens=L;
  if(!mode){tUI.mode=null;tUI.src=null}
  let src=mode&&tUI.src!=null?M.find(p=>p.id===tUI.src):null;if(src&&flRefus(mode,src))src=null;if(!src)tUI.src=null;
  const vises=new Set(L.filter(x=>x.t==='cible'||x.t==='asn').map(x=>x.vers)),gardes=new Set(L.filter(x=>x.t==='garde').map(x=>x.vers)),etq={};
  const lien=p=>L.find(x=>x.de===p.id&&x.t===mode&&!x.auto);
  const dit=p=>L.filter(x=>x.de===p.id).map(x=>FL[x.t].verbe+' '+flNom(moi,adv,x.vers)).concat(hors.filter(x=>x.de===p.id).map(x=>'vise '+trPrenom(x.q)+', qui n\'est pas sur leur feuille de match : ce sera leur meilleur '+x.q.poste.toLowerCase())).concat(L.filter(x=>x.vers===p.id).map(x=>'protégé par '+flNom(moi,adv,x.de))).join(', ');
  const possibles=mode?M.filter(p=>!flRefus(mode,p)):[];
  let phrase='';
  if(mode){const note=tUI.note&&Date.now()<tUI.note.fin?tUI.note.t:'';
    if(note)phrase=note;
    else if(!possibles.length)phrase=mode==='asn'?'Aucun elfe noir assassin parmi vos titulaires.':'Il faut un cogneur parmi vos titulaires.';
    else if(src){const x=lien(src),pr=trPrenom(src);
      phrase=x?'<b>'+pr+'</b> '+FL[mode].verbe+' '+flNom(moi,adv,x.vers)+'. Retouchez '+pr+' pour l\'enlever.'
        :'<b>'+pr+'</b> : touchez '+(mode==='garde'?'le coéquipier à protéger.':mode==='marque'?'l\'adversaire à marquer.':mode==='asn'?'sa victime.':'l\'adversaire à viser.')}
    else phrase=mode==='cible'?'Touchez un de vos cogneurs, puis sa cible.':mode==='asn'?'Touchez votre assassin, puis sa victime.':mode==='garde'?'Touchez un cogneur, puis le coéquipier à protéger.':'Touchez un de vos joueurs, puis l\'adversaire à marquer.'}
  const n=t=>L.filter(x=>x.t===t).length;
  const bouton=t=>'<button class="fl-m fl-'+t+'" data-act="flMode" data-v="'+t+'" aria-pressed="'+(mode===t)+'" aria-label="'+FL[t].nom+' : tirer une flèche'+(n(t)?' ('+pl(n(t),'ordre donné','ordres donnés')+')':'')+'"><svg viewBox="0 0 26 12" width="26" height="12" aria-hidden="true"><path d="M2 6H17"/><path class="p" d="M15 1.5 24 6 15 10.5Z"/></svg><span>'+FL[t].nom+'</span></button>';
  const droite=FL_DROITE.filter(t=>t!=='asn'||M.some(flAssassin));
  const boutons=ouvert('ordres')?'<div class="fl-modes g" role="group" aria-label="Ordres à tracer">'+FL_GAUCHE.map(bouton).join('')+'</div><div class="fl-modes d" role="group" aria-label="Ordres à tracer">'+droite.map(bouton).join('')+'</div>':'';
  const versAdv=mode&&mode!=='garde';
  return{mode,vises,etq,boutons,phrase,cl:mode?' fl-on fl-'+mode+(src?' fl-src':''):'',
    clAdv:p=>(mode?(versAdv?' fl-ok':' fl-non'):''),
    moi:p=>({mode,src:!!src&&src.id===p.id,dit:dit(p),cl:(gardes.has(p.id)?' garde':'')+(mode?(src&&src.id===p.id?' fl-de':flRefus(mode,p)?(mode==='garde'&&src?' fl-ok':' fl-non'):(mode==='garde'&&src?' fl-ok':' fl-peut')):'')})}}
/* 27/12 (Juju) : une seule mission par joueur ; la phrase dit ce que la nouvelle remplace (« Il ne marque plus Grak. ») */
const FL_FINI={cible:'ne vise plus',garde:'ne protège plus',marque:'ne marque plus'};
const flFini=(moi,adv,p,av)=>av?' '+(p.sexe==='f'?'Elle ':'Il ')+FL_FINI[av.k]+' '+flNom(moi,adv,av.id)+'.':'';
/* 29/12 : la cible n'est pas sur le terrain : la mission va au plus fort des leurs au même poste */
const flAbs=q=>(q.sexe==='f'?'Si elle':'S\'il')+' ne joue pas : leur meilleur '+q.poste.toLowerCase()+'.';
function flDire(t){tUI.note={t,fin:Date.now()+6000}}
/* tracer (ou enlever) le lien : mêmes écritures que la petite fiche (trViser, trMarquer) et que la liste « Ordres aux joueurs » */
function flLier(mode,de,vers){const moi=moiT(),c=S.choix,pm=prochainMatch(S);if(!pm)return false;const adv=pm.adv,M=trMesTit(moi),AV=trAdvVus(adv),A=AV.tous,surBanc=id=>!AV.tit.some(z=>z.id===id);
  const p=M.find(q=>q.id===de);if(!p)return false;const non=flRefus(mode,p);if(non){flDire(non);return false}
  if(mode==='garde'){const q=M.find(z=>z.id===vers&&z!==p);if(!q){flDire('Protéger : la flèche va vers un coéquipier titulaire.');return false}
    const O=c.ordres||(c.ordres={}),x=O[de];if(x&&x.k==='garde'&&x.id===vers){delete O[de];flDire(trPrenom(p)+' ne protège plus '+trPrenom(q)+'.')}
    else{const av=donnerMission(c,de,'garde',vers);flDire('<b>'+trPrenom(p)+'</b> protège '+trPrenom(q)+(av?'.'+flFini(moi,adv,p,av):' : '+flIl(p)+' cogne deux fois moins.'))}
    Son.jouer('bascule');return true}
  const q=A.find(z=>z.id===vers);if(!q){flDire(FL[mode].nom+' : la flèche va vers un adversaire.');return false}
  if(mode==='marque'){const m=c.marque===vers?marqueurDe(M,c.marqueur,ordresValides(S)):null,meme=!!m&&m.id===de;
    if(meme){action0({dataset:{act:'trMarquer',id:String(vers)}});flDire('Plus de marquage sur '+trPrenom(q)+'.')}
    else{const av=donnerMission(c,de,'marque',vers);Son.jouer('bascule');flDire('<b>'+trPrenom(p)+'</b> marque '+trPrenom(q)+(surBanc(vers)?'. '+flAbs(q):'.')+(av&&!surBanc(vers)?flFini(moi,adv,p,av):surBanc(vers)?'':' Un seul marquage à la fois.'))}
    return true}
  const x=(c.ordres||{})[de],meme=!!x&&x.k==='cible'&&x.id===vers;
  tUI.remplace=null;action0({dataset:{act:'trViser',id:String(vers),v:String(de)}});const av=tUI.remplace;tUI.remplace=null;
  flDire(meme?trPrenom(p)+' ne vise plus '+trPrenom(q)+'.'
    :c.tactique==='ombres'?'Avec les Ombres, le contrat passe avant cette cible.'
    :mode==='asn'?'<b>'+trPrenom(p)+'</b> : s\''+flIl(p)+' tente un assassinat, ce sera sur '+trPrenom(q)+'.'+flFini(moi,adv,p,av)
    :surBanc(vers)?'<b>'+trPrenom(p)+'</b> vise '+trPrenom(q)+'. '+flAbs(q)
    :'<b>'+trPrenom(p)+'</b> vise '+trPrenom(q)+(av?'.'+flFini(moi,adv,p,av):' : ses coups vont surtout sur '+(q.sexe==='f'?'elle':'lui')+'.'));
  return true}
/* enlever le lien que porte ce joueur dans ce mode */
function flOter(mode,de){const moi=moiT(),c=S.choix,pm=prochainMatch(S);if(!pm)return false;const M=trMesTit(moi),A=trAdvVus(pm.adv).tous;
  const x=flLiens(moi,pm.adv,M,A).L.find(z=>z.de===de&&z.t===mode&&!z.auto);
  if(!x){ /* 26/12 : une cible qui n'est plus sur leur feuille de match (ni titulaire, ni remplaçant) n'a pas de flèche ; retoucher le joueur enlève quand même son ordre */
    const o=(c.ordres||{})[de],p=M.find(q=>q.id===de);if(!p||(mode!=='cible'&&mode!=='asn')||flRefus(mode,p)||!o||o.k!=='cible'||A.some(q=>q.id===o.id))return false;
    delete c.ordres[de];flDire(trPrenom(p)+' ne vise plus personne.');Son.jouer('bascule');return true}
  return flLier(mode,de,x.vers)}
/* les touchers en mode flèche (boutons du terrain : flMode, flMoi, flAdv, flBanc) */
function flAction(act,id,v){const moi=moiT();
  if(act==='flMode'){tUI.mode=tUI.mode===v||!FL[v]?null:v;tUI.src=null;tUI.note=null;mcSel=null;Son.jouer('clic');return true}
  const mode=flMode();if(!mode)return true;tUI.note=null;
  if(act==='flBanc'){const p=moi.joueurs.find(q=>q.id===id);flDire((p?trPrenom(p)+' est sur le banc : ':'')+'les ordres vont aux titulaires.');Son.jouer('clic');return true}
  if(act==='flMoi'){const p=trMesTit(moi).find(q=>q.id===id);if(!p)return true;
    if(tUI.src===id){if(!flOter(mode,id))Son.jouer('clic');tUI.src=null;return true}
    if(tUI.src!=null&&mode==='garde'){if(flLier(mode,tUI.src,id))tUI.src=null;return true}
    const non=flRefus(mode,p);if(non){flDire(non);Son.jouer('clic');return true}
    tUI.src=id;Son.jouer('prise');return true}
  if(act==='flAdv'){
    if(mode==='garde'){flDire('Protéger : touchez un de vos joueurs, pas un adversaire.');Son.jouer('clic');return true}
    if(tUI.src==null){flDire('Touchez d\'abord un de vos joueurs.');Son.jouer('clic');return true}
    if(flLier(mode,tUI.src,id))tUI.src=null;return true}
  return true}
/* ----- le dessin : une flèche par lien, du bord du rond de départ au bord de la cible (son rond, ou son étiquette si la flèche arrive par là) ----- */
const FL_NS='http://www.w3.org/2000/svg';
function flBords(svg,de,vers,dec){const o=svg.getBoundingClientRect(),ra=(de.querySelector('.tr-rond')||de).getBoundingClientRect(),rb=(vers.querySelector('.tr-rond')||vers).getBoundingClientRect();
  let ax=ra.left+ra.width/2-o.left,ay=ra.top+ra.height/2-o.top,bx=rb.left+rb.width/2-o.left,by=rb.top+rb.height/2-o.top;const d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d;
  if(dec){ax+=-uy*dec;ay+=ux*dec;bx+=-uy*dec;by+=ux*dec}
  let fin=d-rb.width/2-4;
  const l=vers.querySelector('.tr-l');if(l){const r=l.getBoundingClientRect(),x0=r.left-o.left-3,x1=r.right-o.left+3,y0=r.top-o.top-3,y1=r.bottom-o.top+3;
    /* où la flèche entre dans l'étiquette de la cible (méthode des tranches) */
    let t0=0,t1=d,ok=true;[[ux,ax,x0,x1],[uy,ay,y0,y1]].forEach(([u,a,m0,m1])=>{if(Math.abs(u)<1e-6){if(a<m0||a>m1)ok=false}else{let p=(m0-a)/u,q=(m1-a)/u;if(p>q){const z=p;p=q;q=z}t0=Math.max(t0,p);t1=Math.min(t1,q)}});
    if(ok&&t0<=t1&&t0<fin)fin=t0}
  const deb=Math.min(ra.width/2+3,Math.max(0,fin-14));
  return{x1:ax+ux*deb,y1:ay+uy*deb,x2:ax+ux*fin,y2:ay+uy*fin,ux,uy}}
function flTrace(B){const L=11,l=5.5,bx=B.x2-B.ux*L,by=B.y2-B.uy*L,f=v=>v.toFixed(1);
  return{ligne:'M'+f(B.x1)+' '+f(B.y1)+'L'+f(B.x2-B.ux*(L-2))+' '+f(B.y2-B.uy*(L-2)),pointe:'M'+f(B.x2)+' '+f(B.y2)+'L'+f(bx-B.uy*l)+' '+f(by+B.ux*l)+'L'+f(bx+B.uy*l)+' '+f(by-B.ux*l)+'Z'}}
/* 27/12 (Juju : « les flèches pour protéger des joueurs juste à côté, on ne les voit pas, elles sont trop petites ») : ENTRE VOISINS, UN ARC.
   Quand les deux ronds sont proches (moins de FL_COURT px de trait), ou qu'un coéquipier se trouve sur le chemin, la flèche sort du rond de départ en oblique,
   passe par-dessus et retombe sur le rond d'arrivée. Elle est dessinée AU-DESSUS des portraits (second calque, .tr-fil.haut). Plusieurs arcs possibles (de part et
   d'autre, trois hauteurs) : on garde celui qui cache le moins de monde et croise le moins les autres. */
const FL_COURT=74,FL_ARCS=[[52,.42],[70,.62],[88,.86]];
const flCentre=(svg,e)=>{const o=svg.getBoundingClientRect(),r=(e.querySelector('.tr-rond')||e).getBoundingClientRect();return{x:r.left+r.width/2-o.left,y:r.top+r.height/2-o.top,r:r.width/2}};
function flEstProche(svg,a,b){const T=svg.closest('.tr-terrain'),A=flCentre(svg,a),B=flCentre(svg,b),dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;if(d-A.r-B.r<FL_COURT)return true;
  return[...T.querySelectorAll('.tr-moi')].some(e=>{if(e===a||e===b)return false;const C=flCentre(svg,e),t=((C.x-A.x)*dx+(C.y-A.y)*dy)/d;return t>0&&t<d&&Math.abs((C.x-A.x)*dy-(C.y-A.y)*dx)/d<C.r-2})}
const flBez=(P,t)=>{const u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return[0,1].map(i=>k.reduce((s,q,j)=>s+q*P[j][i],0))};
function flArc(svg,a,b,pris){const o=svg.getBoundingClientRect(),A=flCentre(svg,a),B=flCentre(svg,b),d=Math.hypot(B.x-A.x,B.y-A.y)||1,an=Math.atan2(B.y-A.y,B.x-A.x),T=svg.closest('.tr-terrain');
  const ronds=[...T.querySelectorAll('.tr-moi')].map(e=>Object.assign(flCentre(svg,e),{moi:e===a||e===b})),boites=[...T.querySelectorAll('.tr-moi .tr-l,.tr-verdict,.fl-m,.tr-plan')].map(e=>{const r=e.getBoundingClientRect();return[r.left-o.left-2,r.top-o.top-2,r.right-o.left+2,r.bottom-o.top+2]});
  let mieux=null;FL_ARCS.forEach(([deg,k],n)=>[1,-1].forEach(c=>{const th=deg*Math.PI/180*c,p=(M,ang,l)=>[M.x+Math.cos(ang)*l,M.y+Math.sin(ang)*l],q=k*Math.min(d,130);
    const P=[p(A,an+th,A.r+2),p(A,an+th,A.r+2+q),p(B,an+Math.PI-th,B.r+4+q),p(B,an+Math.PI-th,B.r+4)],pts=[];let cout=n*2.2;
    for(let i=0;i<=16;i++){const m=flBez(P,i/16);pts.push(m);if(m[0]<5||m[1]<5||m[0]>o.width-5||m[1]>o.height-5)cout+=8;
      ronds.forEach(R=>{if(Math.hypot(m[0]-R.x,m[1]-R.y)<R.r+(R.moi?-1:3))cout+=R.moi?1.5:3});boites.forEach(z=>{if(m[0]>z[0]&&m[0]<z[2]&&m[1]>z[1]&&m[1]<z[3])cout+=1.6});
      pris.forEach(L=>L.forEach(z=>{if(Math.hypot(m[0]-z[0],m[1]-z[1])<9)cout+=.9}))}
    if(!mieux||cout<mieux.cout)mieux={cout,P,pts}}));
  pris.push(mieux.pts);const P=mieux.P,f=v=>v.toFixed(1),L=13,l=7,E=P[3],ux0=E[0]-P[2][0],uy0=E[1]-P[2][1],m=Math.hypot(ux0,uy0)||1,ux=ux0/m,uy=uy0/m,bx=E[0]-ux*L,by=E[1]-uy*L;
  return{arc:true,ligne:'M'+f(P[0][0])+' '+f(P[0][1])+'C'+f(P[1][0])+' '+f(P[1][1])+' '+f(P[2][0])+' '+f(P[2][1])+' '+f(E[0]-ux*(L-2))+' '+f(E[1]-uy*(L-2)),
    pointe:'M'+f(E[0])+' '+f(E[1])+'L'+f(bx-uy*l)+' '+f(by+ux*l)+'L'+f(bx+uy*l)+' '+f(by-ux*l)+'Z'}}
const flTraits=P=>'<path class="fl-o" d="'+P.ligne+'"/><path class="fl-o p" d="'+P.pointe+'"/><path class="fl-a" d="'+P.ligne+'"/><path class="fl-a p" d="'+P.pointe+'"/>';
function flDessiner(){const T=document.querySelector('.tr-terrain'),svg=T&&T.querySelector('.tr-fil:not(.haut)'),g=svg&&svg.querySelector('.fl-g'),g2=T&&T.querySelector('.tr-fil.haut .fl-g');if(!g)return;
  const rond=id=>T.querySelector('.tr-moi[data-id="'+id+'"]')||T.querySelector('.tr-adv[data-id="'+id+'"]')||T.querySelector('.tr-rb[data-id="'+id+'"]')||T.querySelector('.tr-rbn'),L=tUI.liens||[],pris=[];let h='',h2='';
  /* les traits droits d'abord : les arcs les évitent */
  const paire=x=>[T.querySelector('.tr-moi[data-id="'+x.de+'"]'),rond(x.vers)],court=x=>{const[a,b]=paire(x);return!!(x.t==='garde'&&g2&&a&&b&&flEstProche(svg,a,b))};
  L.slice().sort((x,y)=>court(x)-court(y)).forEach(x=>{const a=T.querySelector('.tr-moi[data-id="'+x.de+'"]'),b=rond(x.vers);if(!a||!b)return;
    /* deux flèches entre les deux mêmes joueurs (il le vise ET le marque) : côte à côte */
    const memes=L.filter(y=>(y.de===x.de&&y.vers===x.vers)||(y.de===x.vers&&y.vers===x.de)),k=memes.indexOf(x),dec=(k-(memes.length-1)/2)*9*(x.de<x.vers?1:-1);
    const arc=x.t==='garde'&&g2&&flEstProche(svg,a,b),Bd=arc?null:flBords(svg,a,b,dec),P=arc?flArc(svg,a,b,pris):flTrace(Bd);
    if(Bd&&x.t==='garde')pris.push(Array.from({length:9},(z,i)=>[Bd.x1+(Bd.x2-Bd.x1)*i/8,Bd.y1+(Bd.y2-Bd.y1)*i/8]));
    const t='<g class="fl-l fl-'+x.t+(x.auto?' auto':'')+(arc?' arc':'')+'" data-t="'+x.t+'" data-de="'+x.de+'" data-vers="'+x.vers+'">'+flTraits(P)+'</g>';if(x.t==='garde'&&g2)h2+=t;else h+=t});
  g.innerHTML=h;if(g2)g2.innerHTML=h2}
/* ----- glisser : en mode flèche, poser le doigt sur un titulaire et tirer jusqu'à la cible (hors mode : l'échange banc / titulaire de la mini-composition) ----- */
let flDrag=null;
const flCible=(x,y,d)=>{const el=document.elementFromPoint(x,y),c=el&&el.closest?el.closest(d.mode==='garde'?'.tr-terrain .tr-moi[data-id]':'.tr-terrain .tr-adv[data-id],.tr-terrain .tr-rb[data-id]'):null;return c&&c!==d.el?c:null};
function flVif(d,x,y,c){const svg=document.querySelector('.tr-terrain .tr-fil'+(d.mode==='garde'?'.haut':''));if(!svg)return;let g=svg.querySelector('.fl-vif');
  if(!g){g=document.createElementNS(FL_NS,'g');g.setAttribute('class','fl-l fl-vif fl-'+d.mode);svg.appendChild(g)}
  if(c&&d.mode==='garde'&&flEstProche(svg,d.el,c)){g.innerHTML=flTraits(flArc(svg,d.el,c,[]));return}
  let B;if(c)B=flBords(svg,d.el,c,0);else{const o=svg.getBoundingClientRect(),r=d.el.querySelector('.tr-rond').getBoundingClientRect(),ax=r.left+r.width/2-o.left,ay=r.top+r.height/2-o.top,bx=x-o.left,by=y-o.top,dd=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/dd,uy=(by-ay)/dd,deb=Math.min(r.width/2+3,dd);
    B={x1:ax+ux*deb,y1:ay+uy*deb,x2:bx,y2:by,ux,uy}}
  g.innerHTML=flTraits(flTrace(B))}
/* cet écouteur passe APRÈS celui de la mini-composition (jeu-match.js, chargé avant) : en mode flèche, il lui reprend le geste */
document.addEventListener('pointerdown',ev=>{const mode=flMode();if(!mode||!ev.target.closest)return;
  if(ev.target.closest('.tr-terrain .tr-g,.tr-banc .tr-g'))mcDrag=null;
  const v=ev.target.closest('.tr-terrain .tr-moi[data-id]');if(!v||ev.button>0)return;
  flDrag={mode,id:+v.dataset.id,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=flDrag;if(!d||ev.pointerId!==d.pid)return;
  if(!d.actif){if(Math.hypot(ev.clientX-d.x0,ev.clientY-d.y0)<SEUIL(ev))return;
    const p=trMesTit(moiT()).find(q=>q.id===d.id),non=p?flRefus(d.mode,p):'x';
    if(non){flDrag=null;if(p){tUI.note=null;flDire(non);tUI.src=null;dragFini=Date.now();rendre()}return}
    d.actif=true;const T=d.el.closest('.tr-terrain');T.classList.add('fl-tire');T.querySelectorAll('.fl-de').forEach(e=>e.classList.remove('fl-de'));d.el.classList.add('fl-de');document.body.classList.add('en-glisse');try{Son.jouer('prise');vibrer(10)}catch(e){}}
  ev.preventDefault();const c=flCible(ev.clientX,ev.clientY,d);
  document.querySelectorAll('.tr-terrain .tr-g.aspire').forEach(e=>e.classList.remove('aspire'));if(c){c.classList.add('aspire');if(d.c!==c){d.c=c;try{vibrer(5)}catch(e){}}}else d.c=null;
  flVif(d,ev.clientX,ev.clientY,c)},{passive:false});
function flFinGlisse(ev){const d=flDrag;if(!d||ev.pointerId!==d.pid)return;flDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  const c=ev.type==='pointerup'?flCible(ev.clientX,ev.clientY,d):null;
  document.querySelectorAll('.tr-terrain .tr-g.aspire').forEach(e=>e.classList.remove('aspire'));const vif=document.querySelector('.tr-fil .fl-vif');if(vif)vif.remove();
  const T=d.el.closest('.tr-terrain');if(T)T.classList.remove('fl-tire');d.el.classList.remove('fl-de');
  if(!S)return;tUI.src=null;tUI.note=null;let fait=false,r=null;
  if(c&&flMode()===d.mode){r=c.getBoundingClientRect();fait=flLier(d.mode,d.id,+c.dataset.id)}
  if(fait){try{vibrer(12)}catch(e){}sauver()}
  rendre();if(fait&&r)try{etincelles(r.left+r.width/2,r.top+r.height/2)}catch(e){}}
document.addEventListener('pointerup',flFinGlisse);document.addEventListener('pointercancel',flFinGlisse);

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
/* 26/12 (Juju, maquette n° 109) : les ateliers en CARTES (bloc « LES ATELIERS EN CARTES », en fin de fichier). À false : les jetons du 25/12, intacts. */
const ATELIERS_CARTES=true;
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
function ongletAteliers(m){if(ATELIERS_CARTES)return ongletAteliersCartes(m);const moi=moiT(),g=G(S,moi),L=atListe(moi);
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
    +'<div class="at-bas"><button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range tout</button><button data-act="entrMode" data-v="repos" aria-pressed="'+(m==='repos')+'">Tous au repos</button></div><i class="at-fin" aria-hidden="true"></i></section>'}
/* la fenêtre de l'entraînement spécifique : qui, et ce qu'il travaille (actions entrProt, entrProtNon, entrProtChoix) */
function atFenProt(){const moi=moiT(),g=G(S,moi),L=atListe(moi),pr=atProtege(moi,g,modeEntr()),pj=pr&&pr.p;
  return'<div class="voile tr-voile" data-act="atVoile"><div class="fiche tr-fen at-fen" role="dialog" aria-label="L\'entraînement spécifique"><button class="fermer-x" data-act="entrProtChoix" aria-label="Fermer">×</button><h2 class="tr-fen-t">L\'entraînement spécifique</h2>'
    +'<p class="note">Un seul joueur à la fois. Il progresse une fois et demie plus vite, se fatigue davantage, et ne se repose pas tout seul.</p>'
    +(pj?'<p class="at-fq"><b>'+trPrenom(pj)+'</b> travaille :</p><div class="seg ep-seg">'+['f','v','t','sp'].map(k=>'<button data-act="entrProt" data-id="'+pj.id+'" data-v="'+k+'" aria-pressed="'+(pr.k===k)+'"'+(pj[k]>=pj.cap[k]?' disabled':'')+'>'+ENTR_LONG[k]+'</button>').join('')+'</div>':'')
    +'<div class="ep-choix">'+L.filter(p=>p.blesse<=0).map(p=>'<button data-act="entrProt" data-id="'+p.id+'" aria-pressed="'+!!(pj&&pj.id===p.id)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+trPrenom(p)+'</span><small>'+esc(p.poste)+'</small></button>').join('')+'</div>'
    +(pj?'<div class="ligne-boutons"><button class="discret" data-act="entrProtNon">Personne</button></div>':'')+'</div></div>'}
const atSurEcran=()=>!!S&&ateliersActifs()&&vue==='vestiaire'&&sous.vestiaire==='entr'&&S.phase!=='inter';
/* glisser un joueur vers un atelier, la taverne ou l'encart : le jeton suit le doigt, le lieu visé s'allume, retour à sa place si on lâche ailleurs */
const atCible=(x,y)=>{const el=document.elementFromPoint(x,y);if(!el||!el.closest)return null;return document.querySelector('.ue-lx')?el.closest('.ue-lx [data-k]'):el.closest('.ateliers [data-k]')};
document.addEventListener('pointerdown',ev=>{const v=ev.target.closest&&ev.target.closest('.ateliers .at-j[data-id]');if(!v||ev.button>0)return;atDrag={id:+v.dataset.id,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=atDrag;if(!d||ev.pointerId!==d.pid)return;const dx=ev.clientX-d.x0,dy=ev.clientY-d.y0;
  if(!d.actif){if(Math.hypot(dx,dy)<SEUIL(ev))return;d.actif=true;const r=d.el.getBoundingClientRect();d.r0=r;d.chez=d.el.closest('[data-k]');const g=d.el.cloneNode(true);g.classList.add('at-fantome');g.classList.remove('sel');g.style.width=r.width+'px';if(g.classList.contains('el-p')){g.style.height=r.height+'px';g.style.borderColor=getComputedStyle(d.el).borderTopColor} /* 01/01 : le disque entier suit le doigt, avec son anneau de forme */document.body.appendChild(g);d.g=g;d.el.classList.add('souleve');document.body.classList.add('en-glisse');const A=document.querySelector('.ateliers');if(A)A.classList.add('glisse');try{Son.jouer('prise');vibrer(10)}catch(e){}}
  ev.preventDefault();d.g.style.transform='translate('+(ev.clientX-d.r0.width/2)+'px,'+(ev.clientY-d.r0.height*.6)+'px) scale(1.12)';
  let c=atCible(ev.clientX,ev.clientY);if(c===d.chez||c&&d.chez&&c.dataset.k===d.chez.dataset.k||d.el.classList.contains('bloque'))c=null; /* 26/12 : aucun atelier ne s'allume pour un blessé */ document.querySelectorAll('.ateliers .aspire').forEach(e=>e.classList.remove('aspire'));if(c){c.classList.add('aspire');if(d.c!==c){d.c=c;try{vibrer(5)}catch(e){}}}else d.c=null},{passive:false});
function atFinGlisse(ev){const d=atDrag;if(!d||ev.pointerId!==d.pid)return;atDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  let c=ev.type==='pointerup'?atCible(ev.clientX,ev.clientY):null;if(c===d.chez)c=null;document.querySelectorAll('.ateliers .aspire').forEach(e=>e.classList.remove('aspire'));const A=document.querySelector('.ateliers');if(A)A.classList.remove('glisse');
  const fin=()=>{if(d.g)d.g.remove();d.el.classList.remove('souleve')};
  if(c&&S){fin();atSel=null;action({dataset:{act:'atPose',id:String(d.id),v:c.dataset.k}});sauver();rendre();try{const r=c.getBoundingClientRect();etincelles(r.left+r.width/2,r.top+r.height/2)}catch(e){}}
  else if(d.g&&d.r0){d.g.style.transition='transform .18s ease-out';d.g.style.transform='translate('+d.r0.left+'px,'+d.r0.top+'px) scale(1)';setTimeout(fin,190)}else fin()} /* lâché ailleurs : il retourne à sa place */
document.addEventListener('pointerup',atFinGlisse);document.addEventListener('pointercancel',atFinGlisse);
/* après l'affichage : les quatre ateliers prennent la place qui reste au-dessus de la barre du bas (un écran, sans défiler) */
function atAjuster(){if(ENTR_LIGNES)return elAjuster();if(ATELIERS_CARTES)return atAjusterCartes();const g=document.querySelector('.ateliers .at-grille'),fin=document.querySelector('.ateliers .at-fin'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!g||!fin||!app)return;
  const pb=b?b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2:70;app.style.setProperty('--at-pb',pb+'px');
  const A=g.closest('.ateliers'),mes=()=>{let y=0,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}return Math.floor(window.innerHeight-pb-y)};
  g.style.height='';A.classList.remove('serre','serre2');let libre=mes();
  if(libre<0){A.classList.add('serre');libre=mes();if(libre<0){A.classList.add('serre2');libre=mes()}} /* la page déborde : les ateliers de 4 à 6 joueurs passent aux petits jetons */
  if(libre>3)g.style.height=Math.min(440,g.offsetHeight+libre-1)+'px'} /* un pixel de marge : les hauteurs lues sont arrondies */
try{window.addEventListener('resize',()=>{try{atAjuster()}catch(e){}},{passive:true})}catch(e){}

/* ================= 26/12 (Juju, maquette n° 109 « Les cartes, un joueur pris ») : LES ATELIERS EN CARTES — LABO SEULEMENT =================
   Juju : « on n'a pas les stats de chaque joueur, donc on ne sait pas quelle stat on veut lui faire augmenter ».
   Mêmes données, mêmes gestes, mêmes actions que les jetons (atJ, atDepot, atPose, atMettre, atFiger, p.entr, g.entrProt) : seul l'habillage change.
   Quatre BANDES l'une sous l'autre (une bande vide reste basse), puis la taverne, l'encart et les deux boutons. Chaque joueur est une petite CARTE :
   portrait (anneau de forme 65 / 55), prénom, ses QUATRE notes en grille 2 × 2 (Force, Vitesse / Adresse, Spécialité, chacune de la couleur de son atelier),
   celle qu'il travaille en pastille pleine, et le gain attendu (atGain) en haut à droite. À la taverne : aucune pastille pleine, la forme et la récupération.
   Un joueur PRIS (touché, ou pendant le glisser) : chaque bande dit en jaune « Prénom ici : note, gain » (atIci, rien n'est tiré ni changé), avec « conseillé »
   là où Barnabus le mettrait (entrConseille). Un écran sans défiler : atAjusterCartes serre les cartes d'un cran tant que la page déborde
   (0 : la maquette ; 1 : plus petite ; 2 : portrait à gauche des notes ; 3 : une seule rangée par bande, qui défile de côté). */
const AT_Q=['f','v','t','sp'];
/* ================= 28/12, 11h41 (Juju : « on voit plus la fatigue… remettre l'écran comme avant, en ligne, avec toutes les infos sur chaque joueur, et déplacer son icône ») :
   L'ENTRAÎNEMENT EN LIGNES. Cinq lieux l'un sous l'autre, une ligne par joueur : portrait (à prendre ou à glisser), nom, forme d'aujourd'hui et au coup d'envoi, quatre notes, gain.
   Mêmes gestes et mêmes données que les ateliers (atJ, atDepot, atDrag). Choisi par Juju le 28/12 à 11h53 : « il faut pouvoir le faire à la main tout le temps, quitte à demander à Barnabus
   de régler un ou deux trucs ». D'où l'avis de Barnabus joueur par joueur (étoile sur la note qu'il conseille quand elle diffère, lieu conseillé dans la barre du joueur pris).
   L'écran « en trois gestes » du matin est supprimé. À false : les ateliers en cartes. */
const ENTR_LIGNES=true;
function elLigne(moi,p,k,pr){const fo=Math.round(p.forme),b=atBloque(p),sel=atSel===p.id,gn=!b&&k!=='repos'?atGain(moi,p,k,!!pr):null;let f2=fo;if(!b)try{f2=Math.round(apercuEntr(moi,p,k).forme)}catch(e){}
  const cons=b||pr?null:entrConseille(p),c=f=>f>=65?'b':f>=55?'m':'f';
  return'<div class="el-j fo-'+c(fo)+(sel?' sel':'')+(b?' bloque':'')+(pr?' prot':'')+'"><button class="at-j el-p" data-act="atJ" data-id="'+p.id+'" aria-pressed="'+sel+'" aria-label="'+esc(p.nom)+', forme '+fo+'"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+eclat(p)+'</button>'
    +'<button class="el-n" data-act="'+(atSel!=null&&!sel?'atJ':'fiche')+'" data-id="'+p.id+'"><b>'+trPrenom(p)+'</b><small>'+esc(POSTES[p.poste].court)+' · '+p.age+'<i> ans</i></small></button>'
    +'<span class="el-f"><span><b class="'+c(fo)+'">'+fo+'</b>'+(b?'<small>'+(b==='soins'?'blessé':'stage')+'</small>':'<small class="'+c(f2)+'">→ '+f2+'</small>')+'</span><i><u class="'+c(fo)+'" style="width:'+fo+'%"></u></i></span>'
    +AT_Q.map(q=>'<span class="el-q q-'+q+(!b&&k===q?' on':'')+(cons===q&&k!==q?' cons':'')+'">'+Math.round(p[q]||0)+'</span>').join('')
    +'<span class="el-g'+(gn&&gn.max?' max':'')+'">'+(b?'':k==='repos'?'repos':cons==='repos'?'<em class="el-z">repos ★</em>':gn?gn.t:'')+'</span></div>'}
/* la barre du joueur pris, toujours sous les yeux : les cinq lieux, ce qu'il y gagnerait, et l'avis de Barnabus */
function elBarre(moi,p,ou){if(atBloque(p))return'';const cons=entrConseille(p),ici=k=>{if(k==='repos'){let f=0;try{f=Math.round(apercuEntr(moi,p,k).forme)}catch(e){}return'forme '+f}const g=atGain(moi,p,k,false);return Math.round(p[k]||0)+(g?g.max?' max':' '+g.t:'')};
  return'<div class="el-b" role="group" aria-label="Où envoyer '+esc(p.nom)+'"><p><b>'+trPrenom(p)+'</b>, forme '+Math.round(p.forme)+' : où l\'envoyer ?</p><div>'+ATELIERS.concat([['repos','La taverne']]).map(([k,nom])=>'<button class="at-'+k+'" data-act="atDepot" data-v="'+k+'"'+(ou===k?' disabled':'')+'><b>'+nom.replace(/^(La |Les |L[’'])/,'')+'</b><small>'+ici(k)+'</small>'+(cons===k?'<em>Barnabus</em>':'')+'</button>').join('')+'</div></div>'}
/* on glisse un portrait près du haut ou du bas : la page défile toute seule */
let elDefil=null;
document.addEventListener('pointermove',ev=>{const d=atDrag;if(!d||!d.actif||!document.querySelector('.lignes'))return;const h=(document.querySelector('.barre-jouer')||{getBoundingClientRect:()=>({top:innerHeight-70})}).getBoundingClientRect().top,v=ev.clientY<150?-9:ev.clientY>h-60?9:0;
  clearInterval(elDefil);elDefil=v?setInterval(()=>{if(!atDrag){clearInterval(elDefil);return}window.scrollBy(0,v)},16):null},{passive:true});
document.addEventListener('pointerup',()=>clearInterval(elDefil));document.addEventListener('pointercancel',()=>clearInterval(elDefil));
function elAjuster(){const e=document.querySelector('.el-b'),b=document.querySelector('.barre-jouer'),A=document.querySelector('.lignes'),app=document.getElementById('app');if(A&&app)app.style.setProperty('--at-pb',(b?b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+10:80)+(e?e.offsetHeight:0)+'px'); /* les boutons du bas passent au-dessus de « Jouer » */if(e&&b)e.style.bottom=Math.max(70,Math.round(window.innerHeight-b.getBoundingClientRect().top)+4)+'px'}
/* 28/12, 20h : mes réglages à la main ne se perdent plus : en passant à « Barnabus range tout » ou « Tous au repos », ils sont gardés sur cet appareil, et un bouton les reprend.
   (Sans y toucher, un réglage à la main vaut déjà d'une semaine à l'autre.) */
const entrCle=()=>'wb-entr-memo:'+(S&&S.enLigue&&typeof LG!=='undefined'?LG.id:partieId);
function entrMemoriser(moi){const o={};moi.joueurs.forEach(p=>{if(!p.mort&&!p.temp)o[p.id]=p.entr||'repos'});try{localStorage.setItem(entrCle(),JSON.stringify(o))}catch(e){}}
function entrMemo(){try{return JSON.parse(localStorage.getItem(entrCle())||'null')}catch(e){return null}}
/* la dernière séance : qui a gagné quoi */
function entrBilan(moi){const L=moi.joueurs.filter(p=>!p.mort&&!p.temp&&p.gain&&p.gain.n>0).sort((a,b)=>b.gain.n-a.gain.n);if(!L.length)return'';
  return'<p class="el-r"><b>Dernière séance</b> '+L.map(p=>'<span>'+trPrenom(p)+' <i class="q-'+p.gain.k+'">+'+p.gain.n+' '+({f:'force',v:'vitesse',t:'adresse',sp:'spé'})[p.gain.k]+'</i></span>').join(' ')+'</p>'}
/* 02/01/2027, 10h19 (Juju : « on devrait pouvoir cliquer sur les onglets pour voir les joueurs qui comptent s'y entraîner… il faut ajouter de la fluidité ») :
   les cinq lieux sont des ONGLETS. Personne en main : toucher un lieu montre ceux qui y travaillent (retoucher : tout le monde). Un joueur en main : toucher un lieu l'y envoie.
   Et le plus court : toucher une NOTE dans la ligne d'un joueur la lui fait travailler (toucher sa forme : au repos). L'ordre des lignes ne bouge jamais. */
let elVu=null;
const EL_NOM={f:'à la salle',v:'sur la piste',t:'aux cibles',sp:'à l\'atelier',repos:'à la taverne'};
function elLigneUE(moi,p,k,pr){const fo=Math.round(p.forme),b=atBloque(p),sel=atSel===p.id,gn=!b&&k!=='repos'?atGain(moi,p,k,pr):null,cons=b||pr?null:entrConseille(p),c=f=>f>=65?'b':f>=55?'m':'f',pre=trPrenom(p);let f2=fo;if(!b)try{f2=Math.round(apercuEntr(moi,p,k).forme)}catch(e){}
  const et=q=>cons===q&&k!==q?' cons':'',cel=(q,cl,h,dit)=>b||k===q?'<span class="'+cl+(k===q?' on':'')+'">'+h+'</span>':'<button class="'+cl+et(q)+'" data-act="atNote" data-id="'+p.id+'" data-v="'+q+'" aria-label="'+pre+' : '+dit+(cons===q?' (conseil de Barnabus)':'')+'">'+h+'</button>';
  return'<div class="at el at-'+k+'" data-k="'+k+'"><div class="el-j fo-'+c(fo)+(sel?' sel':'')+(b?' bloque':'')+(pr?' prot':'')+'" data-j="'+p.id+'"><button class="at-j el-p" data-act="atJ" data-id="'+p.id+'" aria-pressed="'+sel+'" aria-label="'+esc(p.nom)+', forme '+fo+'"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+eclat(p)+'</button>'
    +'<button class="el-n" data-act="'+(atSel!=null&&!sel?'atJ':'fiche')+'" data-id="'+p.id+'"><b>'+pre+'</b><small>'+esc(POSTES[p.poste].court)+' · '+p.age+'<i> ans</i></small></button>'
    +cel('repos','el-f','<span><b class="'+c(fo)+'">'+fo+'</b>'+(b?'<small>'+(b==='soins'?'blessé':'stage')+'</small>':'<small class="'+c(f2)+'">→ '+f2+'</small>')+'</span><i><u class="'+c(fo)+'" style="width:'+fo+'%"></u></i>','au repos')
    +AT_Q.map(q=>cel(q,'el-q q-'+q,Math.round(p[q]||0)+(k===q&&gn?'<small>'+gn.t+'</small>':''),'travailler '+ENTR_LONG[q].toLowerCase())).join('')+'</div></div>'}
function ongletEntrUE(moi,m,L,ou,pr,ps,psOu){const A=ATELIERS.concat([['repos','La taverne','Repos']]),de=p=>ou[p.id]==='prot'?pr.k:ou[p.id],bl=ps&&atBloque(ps),main=ps&&!bl,cons=main?entrConseille(ps):null,V=elVu&&!main?L.filter(p=>de(p)===elVu):L;
  const gain=k=>{if(k==='repos'){let f=0;try{f=Math.round(apercuEntr(moi,ps,k).forme)}catch(e){}return'forme '+f}const g=atGain(moi,ps,k,false);return Math.round(ps[k]||0)+(g?g.max?' max':' '+g.t:'')},las=L.filter(p=>!atBloque(p)&&p.forme<55).length;
  const dit=ps?bl?atSoins(ps):'<b>'+trPrenom(ps)+'</b> : touchez un lieu. <b class="o">★</b> l\'avis de Barnabus.':elVu?'<b>'+V.length+'</b> '+EL_NOM[elVu]+' · <button class="lien" data-act="atTous">Tout voir</button>':(las?'<b class="f">'+pl(las,'fatigué')+'</b>. ':'')+'Touchez la note à travailler.';
  return'<section class="ateliers lignes ue-entr'+(main?' pris':'')+'" data-mode="'+m+'"><div class="ue-lx" role="group" aria-label="'+(main?'Où envoyer '+esc(ps.nom):'Les lieux d\'entraînement')+'">'+A.map(([k,nom,quoi])=>{const n=L.filter(p=>de(p)===k).length;return'<button class="at at-'+k+(main&&psOu!==k?' cible':'')+(!main&&elVu===k?' vu':'')+'" data-act="atDepot" data-k="'+k+'" data-v="'+k+'"'+(main?'':' aria-pressed="'+(elVu===k)+'"')+' aria-label="'+nom+', '+quoi+' : '+(main?gain(k)+(cons===k?', conseillé par Barnabus':''):pl(n,'joueur'))+'"><b>'+nom.replace(/^(La |Les |L[’'])/,'')+'</b><small>'+(main?gain(k):quoi)+'</small><i>'+(main?(cons===k?'★':''):n)+'</i></button>'}).join('')+'</div>'
    +'<div class="el-a" aria-live="polite"><p>'+dit+'</p></div><div class="ue-lh" aria-hidden="true">'+[0,1].map(()=>'<div class="el-h"><span></span><span></span><span>Forme</span><span>For</span><span>Vit</span><span>Adr</span><span>Spé</span></div>').join('')+'</div>'
    +'<div class="ue-pl" data-pg="entr">'+(V.length?V.map(p=>elLigneUE(moi,p,de(p),ou[p.id]==='prot')).join(''):'<p class="el-vide">Personne '+EL_NOM[elVu]+' pour l\'instant.</p>')+'</div>'
    +'<div class="at-bas">'+(m!=='libre'&&entrMemo()?'<button data-act="entrRepris">Mes réglages</button>':'')+'<button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range</button><button data-act="entrMode" data-v="repos" aria-pressed="'+(m==='repos')+'">Tous au repos</button><button data-act="entrProtChoix">'+(pr?'Protégé : '+trPrenom(pr.p):'Un protégé')+'</button>'+(entrBilan(moi)?'<button data-act="ueFen" data-v="seance">Dernière séance</button>':'')+'</div></section>'}
/* ce qui vient de changer se voit : le disque file vers son lieu, la note travaillée et le compteur du lieu sursautent */
function elBouge(id,k,vole){if(typeof document==='undefined')return;const d=document.querySelector('.ue-entr .at-j[data-id="'+id+'"]'),r=vole&&d?d.getBoundingClientRect():null,g=r&&r.width?d.cloneNode(true):null;
  setTimeout(()=>{if(fxCalme())return;const o=document.querySelector('.ue-lx [data-k="'+k+'"]'),c=document.querySelector('.ue-entr [data-j="'+id+'"] .on');if(c)c.classList.add('saute');if(o){const n=o.querySelector('i');if(n)n.classList.add('saute')}
    if(g&&o&&g.animate){const t=o.getBoundingClientRect();g.className='at-j el-p at-fantome';g.style.cssText='width:'+r.width+'px;height:'+r.height+'px';document.body.appendChild(g);g.animate([{transform:'translate('+r.left+'px,'+r.top+'px) scale(1)',opacity:1},{transform:'translate('+(t.left+t.width/2-r.width/2)+'px,'+(t.top+t.height/2-r.height/2)+'px) scale(.5)',opacity:.3}],{duration:260,easing:'cubic-bezier(.4,0,.6,1)'}).onfinish=()=>g.remove();setTimeout(()=>g.remove(),600)}},30)}
function ongletLignes(m){const moi=moiT(),g=G(S,moi),L=atListe(moi);if(atSel!=null&&!L.some(p=>p.id===atSel))atSel=null;
  const pr=m==='repos'?null:atProtege(moi,g,m),ou={};L.forEach(p=>{ou[p.id]=atPlace(moi,g,m,p)});const ps=atSel!=null?L.find(p=>p.id===atSel):null,psOu=ps?ou[ps.id]:null,ici=ps?atIci(moi,ps):{};
  const lieu=([k,nom,quoi])=>{const P=L.filter(p=>ou[p.id]===k||(ou[p.id]==='prot'&&pr&&pr.k===k)),cib=ps&&!atBloque(ps)&&psOu!==k;
    return'<div class="at el at-'+k+(cib?' cible':'')+'" data-act="atDepot" data-k="'+k+'" data-v="'+k+'" role="button" tabindex="0" aria-label="'+nom+' : '+quoi+', '+pl(P.length,'joueur')+'"><p class="el-t"><b>'+nom+'</b><small>'+quoi+'</small>'+(P.length?'':'<em class="el-v">personne</em>')+'<span class="at-ici" data-ici="'+k+'">'+(cib?(k==='repos'?(ici[k]||'').replace(/ : forme (\d+), puis (\d+) au match/,' : $1 → $2'):ici[k]||''):'')+'</span></p>'+P.map(p=>elLigne(moi,p,k,pr&&pr.p===p)).join('')+'</div>'};
  if(UN_ECRAN)return ongletEntrUE(moi,m,L,ou,pr,ps,psOu);
  const las=L.filter(p=>!atBloque(p)&&p.forme<55).length;const div=m==='libre'||m==='prog'?L.filter(p=>!atBloque(p)&&ou[p.id]!=='prot'&&entrConseille(p)!==ou[p.id]).length:0;
  return'<section class="ateliers lignes'+(ps?' pris':'')+'" data-mode="'+m+'"><p class="el-a" aria-live="polite">'+(ps&&atBloque(ps)?atSoins(ps):(las?'<b class="f">'+pl(las,'joueur fatigué','joueurs fatigués')+'</b>. ':'')+'Touchez ou glissez un portrait pour l\'envoyer ailleurs.'+(div?' <b class="o">★</b> l\'avis de Barnabus.':''))+'</p>'
    +entrBilan(moi)+'<div class="el-h" aria-hidden="true"><span></span><span></span><span>Forme</span><span>For</span><span>Vit</span><span>Adr</span><span>Spé</span><span>Gain</span></div>'
    +ATELIERS.concat([['repos','La taverne','Repos']]).map(lieu).join('')
    +'<div class="at-bas">'+(m!=='libre'&&entrMemo()?'<button data-act="entrRepris">Reprendre mes réglages</button>':'')+'<button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range tout</button><button data-act="entrMode" data-v="repos" aria-pressed="'+(m==='repos')+'">Tous au repos</button><button data-act="entrProtChoix">'+(pr?'Protégé : '+trPrenom(pr.p):'Choisir un protégé')+'</button></div>'+(ps?elBarre(moi,ps,psOu):'')+'</section>'}
/* ce que le joueur pris trouverait dans chaque lieu, cette semaine */
function atIci(moi,p){const o={};if(atBloque(p))return o;const pre=trPrenom(p),cons=entrConseille(p);
  AT_Q.forEach(k=>{const g=atGain(moi,p,k,false);o[k]=pre+' ici : '+Math.round(p[k]||0)+(g?', '+g.t:'')+(cons===k?' · conseillé':'')});
  const fo=Math.round(p.forme);let f2=fo;try{f2=Math.round(apercuEntr(moi,p,'repos').forme)}catch(e){}
  o.repos=pre+' ici : forme '+fo+', puis '+f2+' au match'+(cons==='repos'?' · conseillé':'');return o}
/* la carte d'un joueur dans le lieu k (f, v, t, sp, repos) ; o.prot : dans l'encart ; o.petit : toujours au format serré */
function atCarte(moi,p,k,o){o=o||{};const fo=Math.round(p.forme),sel=atSel===p.id,b=atBloque(p),tr=!b&&k!=='repos'?k:null;let haut='',l2='',bas='',dit='';
  const N=AT_Q.map(q=>Math.round(p[q]||0)),notes=AT_Q.map((q,i)=>ENTR_LONG[q]+' '+N[i]).join(', ');
  if(b){l2='<span class="at-fo"><u>forme </u><span class="at-n"><b>'+fo+'</b> <i class="so">'+(b==='soins'?'soins':'stage')+'</i></span></span>';dit='forme '+fo+', '+(b==='soins'?'aux soins encore '+pl(p.blesse,'match'):'en stage')}
  else if(k==='repos'){let r=null;try{r=Math.round(apercuEntr(moi,p,'repos').forme)-fo}catch(e){}l2='<span class="at-fo"><u>forme </u><span class="at-n"><b>'+fo+'</b>'+(r>0?' <i>+'+r+'</i>':'')+'</span></span>';dit='au repos, forme '+fo+(r>0?', +'+r+' d\'ici le match':'')}
  else{const gn=atGain(moi,p,k,!!o.prot),redir=gn&&gn.max&&(S.enLigue||o.prot)?conseilEntr(p):null;
    if(gn)haut='<em class="at-g'+(gn.max?' max':gn.t.length>2?' lg':'')+'">'+gn.t+'</em>';
    if(redir&&ENTR[redir]&&redir!==k)bas='<small class="at-re">→ '+(redir==='repos'?'repos':ENTR_LONG[redir])+'</small>';
    dit='travaille '+AT_NOTE[k]+(gn?(gn.max?', au maximum'+(redir&&redir!==k?' : '+(p.sexe==='f'?'elle':'il')+' travaille '+(redir==='repos'?'au repos':AT_NOTE[redir]):''):', gain attendu '+gn.t):'')+', forme '+fo}
  return'<button class="at-j at-k fo-'+trFo(p)+(o.petit?' k2':'')+(sel?' sel':'')+(b?' bloque':'')+'" data-act="atJ" data-id="'+p.id+'" aria-pressed="'+sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+' : '+esc(dit)+'. '+esc(notes)+'"><span class="at-p"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false"></span><b>'+trPrenom(p)+'</b>'+l2
    +'<span class="at-q">'+AT_Q.map((q,i)=>'<i class="q-'+q+(tr===q?' on':'')+'">'+N[i]+'</i>').join('')+'</span>'+haut+bas+'</button>'}
/* 26/12 (Juju : « les blessés peuvent s'entraîner, non ? ») : ils ne progressaient pas (`entrainer` les saute), mais l'écran allumait les ateliers quand on en prenait un */
const atSoins=p=>'<b>'+trPrenom(p)+'</b> '+(atBloque(p)==='soins'?'est aux soins encore '+pl(p.blesse,'match'):'est en stage')+' : '+(p.sexe==='f'?'elle':'il')+' ne s\'entraîne pas cette semaine.';
function ongletAteliersCartes(m){const moi=moiT(),g=G(S,moi),L=atListe(moi);
  if(atSel!=null&&!L.some(p=>p.id===atSel))atSel=null;
  const pr=m==='repos'?null:atProtege(moi,g,m),ou={};L.forEach(p=>{ou[p.id]=atPlace(moi,g,m,p)});
  const ps=atSel!=null?L.find(p=>p.id===atSel):null,psOu=ps?ou[ps.id]:null,ici=ps?atIci(moi,ps):{};
  const etiq=k=>'<span class="at-ici" data-ici="'+k+'">'+(ici[k]||'')+'</span>';
  const bande=([k,nom,quoi])=>{const P=L.filter(p=>ou[p.id]===k);
    return'<div class="at at-'+k+(P.length?' occ':'')+(P.length<5?' peu':'')+(ps&&!atBloque(ps)&&psOu!==k?' cible':'')+'" data-act="atDepot" data-k="'+k+'" data-v="'+k+'" role="button" tabindex="0" aria-label="'+nom+' : '+quoi+', '+pl(P.length,'joueur')+(ps&&ici[k]?'. '+esc(ici[k])+'. Toucher pour y envoyer '+esc(ps.nom):'')+'"><p class="at-ti"><b>'+nom+'</b>'+etiq(k)+'<small>'+quoi+'</small></p>'
      +(P.length?'<div class="at-c">'+P.map(p=>atCarte(moi,p,k)).join('')+'</div>':'')+'</div>'};
  const R=L.filter(p=>ou[p.id]==='repos');
  const taverne='<div class="at at-repos'+(R.length?' occ':'')+(R.length<5?' peu':'')+(ps&&!atBloque(ps)&&psOu!=='repos'?' cible':'')+'" data-act="atDepot" data-k="repos" data-v="repos" role="button" tabindex="0" aria-label="La taverne : repos, '+pl(R.length,'joueur')+(ps&&ici.repos?'. '+esc(ici.repos):'')+'"><p class="at-ti"><b>La taverne</b><small>Repos</small>'+etiq('repos')+'</p>'
    +(R.length?'<div class="at-c">'+R.map(p=>atCarte(moi,p,'repos')).join('')+'</div>':'<p class="at-r">'+(m==='repos'?'Tout le monde récupère, cette journée seulement.':'Pas de progrès, mais de la forme pour samedi.')+'</p>')+'</div>';
  let spec;const cibleP=ps&&psOu!=='prot'&&!atBloque(ps);
  if(pr){const pj=pr.p,fem=pj.sexe==='f',gn=atGain(moi,pj,pr.k,true),vrai=gn&&gn.max?conseilEntr(pj):pr.k;
    spec='<div class="at-spec on'+(cibleP?' cible':'')+'" data-act="atDepot" data-k="prot" data-v="prot" role="button" tabindex="0" aria-label="Entraînement spécifique : '+esc(pj.nom)+'">'+atCarte(moi,pj,pr.k,{prot:true,petit:true})
      +'<div class="at-tx"><p class="at-ti"><b>Entraînement spécifique</b></p><p class="at-r"><b>'+trPrenom(pj)+'</b> '+(atBloque(pj)?'est '+(atBloque(pj)==='soins'?'aux soins':'en stage')+' : '+(fem?'elle':'il')+' reprendra ensuite.':vrai!==pr.k&&ENTR[vrai]&&vrai!=='repos'?'est au maximum en '+ENTR_LONG[pr.k]+' : '+(fem?'elle':'il')+' travaille '+AT_NOTE[vrai]+' à part.':'travaille '+AT_NOTE[pr.k]+' à part : plus de progrès, plus de fatigue.')+'</p></div><button class="at-ch" data-act="entrProtChoix">Changer</button></div>'}
  else{const dort=m==='repos'&&g.entrProt&&L.find(p=>p.id===g.entrProt.id);
    spec='<div class="at-spec'+(cibleP?' cible':'')+'" data-act="atDepot" data-k="prot" data-v="prot" role="button" tabindex="0" aria-label="Entraînement spécifique : personne"><div class="at-tx"><p class="at-ti"><b>Entraînement spécifique</b></p><p class="at-r">'+(dort?'<b>'+trPrenom(dort)+'</b> se repose aujourd\'hui avec les autres.':'Un seul joueur, à part : il progresse une fois et demie plus vite, mais se fatigue davantage.')+'</p></div><button class="at-ch" data-act="entrProtChoix">'+(dort?'Changer':'Choisir')+'</button></div>'}
  const fem=ps&&ps.sexe==='f';
  const aide=ps?(atBloque(ps)?atSoins(ps):'<b>'+trPrenom(ps)+'</b> est pris'+(fem?'e':'')+' : chaque atelier dit en jaune ce qu\''+(fem?'elle':'il')+' y gagnerait. Touchez-'+(fem?'la':'le')+' encore pour voir sa fiche.')
    :m==='conseil'?'Barnabus a rangé tout le monde. Touchez un joueur pour voir ce qu\'il gagnerait ailleurs.'
    :m==='repos'?'Tout le monde est à la taverne, pour cette journée seulement.'
    :m==='prog'?'Votre programme par poste est en place. Glissez un joueur vers un atelier pour le régler à part.'
    :'Vous réglez l\'entraînement vous-même. Barnabus range tout : il reprend la main.';
  /* la même aide en une ligne, pour l'écran serré (barre du bas haute) */
  const court=ps?(atBloque(ps)?atSoins(ps):'<b>'+trPrenom(ps)+'</b> est pris'+(fem?'e':'')+' : touchez l\'endroit où l\'envoyer.')
    :m==='conseil'?'Barnabus a rangé tout le monde.':m==='repos'?'Tout le monde est à la taverne.':m==='prog'?'Votre programme par poste est en place.':'Vous réglez l\'entraînement vous-même.';
  return'<section class="ateliers cartes'+(ps?' pris':'')+'" data-mode="'+m+'"><p class="at-aide" aria-live="polite"><span class="at-long">'+aide+'</span><span class="at-court">'+court+'</span></p><div class="at-grille">'+ATELIERS.map(bande).join('')+'</div>'+taverne+spec
    +'<div class="at-bas"><button data-act="entrMode" data-v="conseil" aria-pressed="'+(m==='conseil')+'">Barnabus range tout</button><button data-act="entrMode" data-v="repos" aria-pressed="'+(m==='repos')+'">Tous au repos</button></div><i class="at-fin" aria-hidden="true"></i></section>'}
/* pendant le glisser (l'écran n'est pas redessiné) : les mêmes étiquettes jaunes, posées à la prise et retirées au lâcher. Rien d'autre ne change. */
document.addEventListener('pointermove',ev=>{const d=atDrag;if(!ATELIERS_CARTES||!d||!d.actif||d.ici||ev.pointerId!==d.pid)return;d.ici=true;
  try{const moi=moiT(),p=atListe(moi).find(x=>x.id===d.id);if(!p)return;const ici=atIci(moi,p);document.querySelectorAll('.ateliers.cartes .at-ici').forEach(e=>{e.textContent=ici[e.dataset.ici]||''})}catch(e){}});
function atIciFin(){if(!ATELIERS_CARTES||atDrag)return;try{const A=document.querySelector('.ateliers.cartes');if(!A||A.classList.contains('pris'))return;A.querySelectorAll('.at-ici').forEach(e=>{e.textContent=''})}catch(e){}}
document.addEventListener('pointerup',atIciFin);document.addEventListener('pointercancel',atIciFin);
/* après l'affichage : tout dans un écran. On part des cartes de la maquette et on les serre d'un cran (les mêmes partout) tant que la page déborde ;
   la place qui reste va aux bandes occupées. */
function atAjusterCartes(){const A=document.querySelector('.ateliers.cartes'),g=A&&A.querySelector('.at-grille'),fin=A&&A.querySelector('.at-fin'),b=document.querySelector('.barre-jouer'),app=document.getElementById('app');if(!A||!g||!fin||!app)return;
  const pb=b?b.offsetHeight+(parseFloat(getComputedStyle(b).bottom)||0)+2:70;app.style.setProperty('--at-pb',pb+'px');
  const mes=()=>{let y=0,n=fin;while(n&&n!==document.body){y+=n.offsetTop;n=n.offsetParent}return Math.floor(window.innerHeight-pb-y)};
  const K=[...A.querySelectorAll('.at .at-k')],B=[...A.querySelectorAll('.at')];
  const niv=n=>{A.dataset.n=n;K.forEach(e=>{e.classList.remove('k1','k2');if(n)e.classList.add(n>1?'k2':'k1')});B.forEach(e=>e.classList.toggle('n3',n>2))};
  g.style.height='';A.classList.remove('serre');let n=0,libre;
  for(;;){niv(n);libre=mes();if(libre>=0||n>=3)break;n++}
  if(libre<0){A.classList.add('serre');libre=mes()} /* dernier recours : l'encart se tait */
  B.forEach(e=>{const c=e.querySelector('.at-c'),t=e.querySelector('.at-ti');if(!t)return;if(n>2&&c&&c.scrollWidth>c.clientWidth+2)t.dataset.plus=pl(c.children.length,'joueur')+' : faites défiler ›';else delete t.dataset.plus}); /* une rangée qui défile le dit, pour que personne ne soit caché */
  const occ=g.querySelectorAll('.at.occ').length;
  if(libre>3&&occ)g.style.height=(g.offsetHeight+Math.min(libre-1,occ*56))+'px'} /* un pixel de marge : les hauteurs lues sont arrondies */
