'use strict';
/* ================= 18/12 (ergonomie, étape 3) : LA BOÎTE AUX LETTRES (maquette D_courrier) =================
   Tout ce qui « arrive » (lettre, défi de saison, nouvelles du match, taverne, coupe, conseils de Barnabus, mot de l'intendant en ligue,
   avis de la ligue, médailles de manager nouvellement gagnées) est lu ici, sur papier, et plus au milieu de l'écran du match.
   Ce qui attend une réponse est en haut (tampon « Réponse attendue ») ; ce qui a été lu pâlit. Ouverte par ✉ dans l'en-tête ou la ligne du match. */
let courrierVu=false;
/* 01/01 (Juju : « trop de choses écrites… ça me parle encore des 100 po ») : LE COURRIER COURT. (1) Ce qui a été lu disparaît (il restait, pâli, pendant des journées) :
   seuls restent ce qui attend une réponse, le défi en cours (une ligne) et le conseil du jour. (2) Plus de « Et aussi » : médailles, rappels et dépêches sont déjà au club, au classement et dans la gazette.
   (3) Un virement ou un brassard d'une saison passée n'est plus une nouvelle. À false : le courrier d'avant. */
const COURRIER_COURT=true;
const crCle=k=>'cr:'+k+(/^nv:/.test(k)?'@'+crJour():k==='bon:stage'?'@'+((S&&S.saison)||1):''); /* une nouvelle du match (comptes à régler…) revient au match suivant */
function courrierItems(){const I=courrierTout();return COURRIER_COURT?I.filter(x=>x.action||x.zone==='decider'||x.zone!=='aussi'&&(/^(defi|conseil|fait):/.test(x.k)||!pasVus.has(crCle(x.k)))):I}
/* 21/12 (audit de lisibilité, proposition 1 validée par Juju) : LE COURRIER « L'ESSENTIEL D'ABORD ». Chaque article a une ZONE :
   'decider' (ce qui attend une réponse : lettre, défi à choisir, style à choisir, proposition du président…), 'semaine' (ce qui compte pour le prochain match,
   UNE LIGNE chacun, le détail au toucher) et 'aussi' (le reste, replié : médailles regroupées, rappels du club, dépêches). Barnabus ne donne qu'UN conseil
   (le plus utile, jamais le même deux semaines de suite s'il y a un autre). La taverne vit sur l'écran du match. Rien n'est perdu : tout reste au toucher. */
const crTxt=h=>String(h||'').replace(/<button[\s\S]*?<\/button>/g,' ').replace(/<(small|summary)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').replace(/ ([.,])/g,'$1').trim();
function crResume(h,max){let t=crTxt(h);const e=t.match(/Enjeu ?: ?(.+)$/);if(e)t=e[1].charAt(0).toUpperCase()+e[1].slice(1);const m=t.match(/^(.{24,}?[.!?])(\s|$)/);if(m)t=m[1];max=max||120;return t.length>max?t.slice(0,max-1).replace(/\s+\S*$/,'')+'…':t}
/* une petite mémoire du courrier (conseil montré la semaine dernière, journée où l'on a vu chaque médaille) : dans la partie en solo, sur l'appareil en ligue */
function crMem(){if(!S)return{};if(!S.enLigue)return S.crMem||(S.crMem={});try{const k='wb-cr:'+((typeof cleNotL==='function'&&cleNotL())||S.nom);const o=JSON.parse(localStorage.getItem(k)||'{}')||{};o.__k=k;return o}catch(e){return{}}}
function crMemOk(o){if(!S||!S.enLigue||!o.__k)return;try{const k=o.__k;delete o.__k;localStorage.setItem(k,JSON.stringify(o));o.__k=k}catch(e){}}
const crJour=()=>S?(S.saison||1)*100+(S.jour||0)+(jcS()?.5:0):0;
const CR_DEPECHE=/^(Dépêche|Mercato|Livre d'Or|Prestige|Ambition|La loi|Minuit|Colporteur|Nouveauté|Ennemi juré|Le Casque)$/;
function courrierTout(){if(!S)return[];const moi=moiT(),I=[];let pm=null;try{pm=S.phase==='saison'?prochainMatch(S,moi):null}catch(e){}
  const add=(k,rub,html,o)=>{if(html)I.push(Object.assign({k,rub,html,action:false,zone:'semaine'},o||{}))};
  /* la lettre (rebondissement) : à décider, en entier (c'est le seul « objet » du courrier) */
  if(S.evt&&!S.evt.fait)add('evt:'+S.evt.titre,'Lettre',evtPanneau(),{action:true,zone:'decider',court:'une lettre',titre:S.evt.titre});
  /* l'intendant, en ligue : « je me suis occupé du club » (en entier : c'est ce qui s'est passé pendant l'absence) */
  {const b=carnetBarnabusHTML();if(b)add('barnabus:'+signCarnet(),'L\'intendant a tenu le club',b,{court:'le mot de l\'intendant',plein:true})}
  /* 19/12 : le mot de bienvenue d'un nouvel ami qui reprend un club (coupDePouce, ligue.js), quelques journées */
  /* 24/12 (Juju, Noël) : le cadeau du commissaire attend d'être déballé ; le bon de stage reste rappelé tant qu'il n'a pas servi */
  (S.cadeaux||[]).filter(c=>!c.ouvert).forEach(c=>add('cad:'+c.id,'Un cadeau','<p class="cr-p">🎁 <b>'+esc(c.titre)+'</b> : un paquet vous attend.</p><div class="actions"><button class="discret or" data-act="cadeauVoir" data-v="'+esc(c.id)+'">Voir le paquet</button></div>',{action:true,zone:'decider',court:'un cadeau à déballer',titre:c.titre}));
  if((S.bonStage|0)>0)add('bon:stage','Bon de stage','<p class="cr-p">🎁 Vous avez <b>un bon pour un stage gratuit</b>. Ouvrez la fiche d\'un joueur, puis « Envoyer en stage » : le stage choisi ne coûtera rien.</p>',{court:'un bon de stage à utiliser'});
  /* 21/12 (Juju) : les virements du commissaire, déjà dans la caisse, restent au courrier deux journées */
  (S.virements||[]).forEach((v,i)=>{if((!COURRIER_COURT||v.s===S.saison)&&(S.saison<v.finS||(S.saison===v.finS&&(S.jour||0)<=v.finJ)))add('vir:'+v.s+'-'+v.j+'-'+i,'Virement de la ligue','<p class="cr-p"><b>+'+v.po+' po</b>'+(v.s<S.saison?', versés pendant l\'intersaison et déjà comptés dans votre caisse.':' dans votre caisse.')+' <b>'+esc(v.titre)+'</b>'+(v.texte?' : '+esc(v.texte):'')+'</p>',{court:'un virement de '+v.po+' po'+(v.s<S.saison?' (déjà reçu à l\'intersaison)':''),ico:'journal'})});
  {const b=S.bienvenue;if(b&&b.t&&(S.saison<b.finS||(S.saison===b.finS&&(S.jour||0)<=b.finJ)))add('bienvenue:'+b.s+'-'+b.j,'Bienvenue au club','<p class="cr-p">'+esc(b.t)+'</p>',{court:'un mot de bienvenue',ico:'journal'})}
  /* 21/12 : le brassard (annonce de la mise à jour : qui est capitaine, et comment le changer) */
  {const b=S.brasAnnonce;if(b&&b.t&&nvxOuvert('capitaine')&&((S.saison||1)===b.s||(!COURRIER_COURT&&(S.saison||1)===b.s+1&&(S.jour||0)<=3)))add('brassard:'+b.s+'-'+b.j,'Le brassard','<p class="cr-p">'+esc(b.t)+'</p>',{court:'le brassard',ico:'journal'})}
  /* 21/12 : une stratégie prête à se spécialiser : UNE ligne qui mène au plateau des plans (la carte de choix n'est que là) */
  {const P=typeof spePendantes==='function'&&SPE_K.on&&nvxOuvert('styles')?spePendantes(moi):[];if(P.length){const x=P[0],nm=nomCoulSpe(x.c),q=x.t===1?'évoluer':'prendre sa seconde évolution';
    add('spe:'+x.c+x.t,'Évolution à choisir','<p class="cr-p">Votre « '+esc(nm)+' » est prêt à '+q+'.</p>',{action:true,zone:'decider',court:'votre « '+nm+' » est prêt à '+q,ligne:'Votre « '+esc(nm)+' » est prêt à '+q+(P.length>1?' <small>(et '+(P.length-1)+' autre'+(P.length>2?'s':'')+')</small>':''),
      btn:'<button class="discret or cr-go" data-act="speVoir" data-v="'+x.c+x.t+'" aria-label="Choisir l\'évolution">Choisir ›</button>'})}}
  /* 21/12 (lisibilité, proposition 3) : la nouveauté du jour */
  try{nvxCourrier(add)}catch(e){}
  /* le défi de la saison : à choisir (à décider) ou en cours (une ligne) */
  {const d=ligneDefiSaison();if(d){const ch=/choix/.test(d),v=(d.match(/<b>([^<]*)<\/b>/)||[])[1]||'',nm=(d.match(/Défi « ([^»]*) »/)||[])[1]||'';add('defi:'+(ch?'choix':v),'Défi de la saison',d,{action:ch,zone:ch?'decider':'semaine',plein:true,court:ch?'un défi à choisir':nm?'défi '+v:'le défi'})}}
  /* les nouvelles du match (comptes à régler, défi d'honneur, revanche, coupe, mission, kiné, pacte…) : une ligne chacune ; les dépêches de la ligue : « Et aussi » */
  if(pm){let P=[];try{P=nouvellesDuMatch(moi,pm.adv)}catch(e){P=[]}P=P.filter(x=>!/^evt\b/.test(x.k)&&x.k!=='taverne'); /* la taverne vit sur l'écran du match */
    const vus=new Set(),cle=t=>crTxt(t).replace(/^Rumeur ?: ?/,'').slice(0,60).toLowerCase(); /* en ligue : une rumeur ne passe qu'une fois */
    P.forEach(x=>{if(x.action){add('nv:'+x.k,x.rub,x.html,{action:true,zone:'decider',ico:x.ico,nv:true,court:String(x.rub||'').toLowerCase()});return}
      const L=/<li[\s>]/.test(x.html)?(x.html.match(/<li[\s\S]*?<\/li>/g)||[]):[x.html];
      L.forEach((h,i)=>{const c=cle(h);if(!c||vus.has(c))return;if((EVOLUTIONS_EN_PAUSE||!nvxOuvert('styles'))&&/évolu/.test(c)||!nvxOuvert('variantes')&&/variantes s.ouvrent/.test(c))return; /* une nouveauté pas encore ouverte ne se dévoile pas par la bande */vus.add(c);const com=/commissaire|amende/i.test(crTxt(h)),dep=CR_DEPECHE.test(x.rub||'')||x.k==='vecho';
        const hh=h.replace(/^<li[^>]*>|<\/li>$/g,'');add('nv:'+x.k+(L.length>1?':'+i:''),x.rub,hh,{ico:x.ico,nv:true,zone:com||!dep?'semaine':'aussi',court:String(x.rub||'').toLowerCase(),ligne:dep?'':'<b>'+esc(x.rub||'')+'</b> : '+esc(crResume(hh,100)).replace(/&amp;(#?\w+;)/g,'&$1'),det:crTxt(hh).length>crResume(hh,100).length+3})})})}
  /* le conseil de Barnabus : UN seul, le plus utile (le stratège d'abord), pas le même que la semaine dernière ; les autres, repliés, une ligne chacun */
  {let F=[];try{F=feuilleDeMatch(true).filter(x=>!x.startsWith('<li class="alerte')&&!x.startsWith('<li class="calc')&&(!x.startsWith('<li class="ok')||x.includes('Objectif du président')))}catch(e){}
    if(typeof decLigue==='function'&&decLigue()){const p0=DEC_L.filter(x=>x.j<=(S.jour||0)).pop();if(p0){const[a,b]=(p0.b||'').split(':');F.unshift('<li class="nouveau"><span><b>Nouveau cette semaine :</b> '+p0.t+'</span>'+(p0.b?'<button class="discret or" data-act="'+(b?(a==='club'?'vue-club':'sous-vue'):'vue')+'" data-v="'+(b?(a==='club'?b:p0.b):a)+'">Voir</button>':'')+'</li>')}}
    const ap=decSolo()?null:aApprendre();if(ap)F.push('<li class="conseil"><span>💡 '+ap[1]+'</span>'+ap[3]+'</li>');
    const parse=li=>{const cl=(li.match(/^<li class="([^"]*)"/)||[])[1]||'',sp=(li.match(/<span>([\s\S]*?)<\/span>/)||[])[1]||'',bt=(li.match(/<button[\s\S]*<\/button>/)||[])[0]||'';return{cl,sp,bt,t:crTxt(sp)}};
    const C=F.map(parse),mem=crMem(),j=crJour(),rappel=c=>/Objectif du président|sponsor|vacant|qui dorment|💡/.test(c.t)&&!/^idee/.test(c.cl);
    C.filter(c=>/presRefus/.test(c.bt)).forEach(c=>add('conseil:pres:'+c.t.slice(0,30),'Le président','<p class="cr-p">'+c.sp+'</p><div class="ligne-boutons">'+c.bt+'</div>',{action:true,zone:'decider',court:'le président',ico:'conseils'}));
    const R=C.filter(c=>!/presRefus/.test(c.bt));
    const cand=R.filter(c=>/^(idee|nouveau)/.test(c.cl)).concat(R.filter(c=>!/^(idee|nouveau)/.test(c.cl)&&!rappel(c)),R.filter(rappel));
    let top=cand[0]||null;if(top&&mem.cJ!==j&&mem.cT===top.t&&!/^idee/.test(top.cl)&&cand[1])top=cand[1]; /* pas deux semaines de suite le même rappel */
    if(top&&mem.cJ!==j){mem.pT=mem.cT;mem.cT=top.t;mem.cJ=j;crMemOk(mem)}else if(top&&mem.cJ===j&&mem.cT!==top.t&&mem.pT===top.t&&cand[1]){top=cand.find(c=>c.t!==mem.pT)||top}
    const FT=crFaits.filter(x=>x.c===cleCr());
    if(top)add('conseil:'+(S.saison||1)+'-'+(S.jour||0),'Le conseil de Barnabus','<p class="cr-p">'+top.sp+'</p>',{zone:'semaine',ico:'conseils',court:'un conseil',ligne:top.sp,btn:top.bt,cl:'cr-conseil'});
    FT.forEach((x,i)=>add('fait:'+i+':'+x.t.slice(0,20),'Fait','<p class="cr-p">'+x.t+'</p>',{zone:'semaine',ico:'fait',ligne:'<b>Fait :</b> '+x.t,cl:'fait'}));
    R.filter(c=>c!==top).forEach(c=>add('rappel:'+c.t.slice(0,40),'Rappel du club','<p class="cr-p">'+c.sp+'</p>',{zone:'aussi',ico:'conseils',ligne:c.sp,btn:c.bt,rappel:true}))}
  /* 19/12 : le crâne murmure (don du Casque) */
  if(pm){const mu=murmureHTML(pm.adv,true);if(mu)add('murmure:'+(S.saison||1)+'-'+(S.jour||0),'Le Casque murmure',mu,{court:'un murmure du Casque',ico:'crane'})} /* 21/12 (Juju) : pas de 💀 ni de titre en double dans le courrier ; c'est le Casque qui murmure */
  /* les avis de la ligue (décisions du commissaire) : cette semaine */
  try{if(S.enLigue&&window.LigueSolo&&LigueSolo.avis){LigueSolo.avis().forEach(a=>add('avis:'+a.k,'Avis de la ligue','<p class="cr-p">'+esc(a.t)+'</p>',{court:'un avis de la ligue',ligne:esc(a.t),btn:a.b&&a.b[0]!=='club'?'<button class="discret or" data-l="avis" data-v="'+a.b[0]+'" data-k="'+esc(a.k)+'">'+a.b[1]+'</button>':''}))}}catch(e){}
  /* les médailles de manager : UNE ligne, pendant 2 journées de jeu (et au plus 14 jours) */
  try{const M=medaillesGagnees(),t=Date.now(),mem=crMem(),mj=mem.med||(mem.med={}),j=crJour();let neuf=false;
    const L=MEDAILLES.filter(m=>M[m[0]]&&t-M[m[0]]<14*864e5).filter(m=>{if(mj[m[0]]==null){mj[m[0]]=j;neuf=true}return j-mj[m[0]]<=2});if(neuf)crMemOk(mem);
    if(L.length)add('med:'+L.map(m=>m[0]).join('|'),'Médailles',L.map(m=>'<p class="cr-p"><b>'+esc(m[1])+'</b>'+(m[2]?' : '+esc(m[2]):'')+'</p>').join(''),{zone:'aussi',court:pl(L.length,'médaille'),med:L.length,
      ligne:'Nouvelle'+(L.length>1?'s':'')+' médaille'+(L.length>1?'s':'')+' ('+L.length+') : '+L.map(m=>esc(m[1])).join(', '),btn:'<button class="discret" data-act="medailles" data-v="'+(L.length===1?L[0][0]:'')+'">Voir</button>'})}catch(e){}
  return I}
/* 18/12 (retouches) : une petite icône de couleur par rubrique, et la trace de ce que les boutons du courrier ont fait */
const CR_EMO={crane:'💀',lettre:'✉️',chope:'🍺',rancune:'😤',epees:'⚔️',eclair:'⚡',drapeau:'🚩',casque:'⛑️',journal:'📰',conseils:'📋',plume:'🪶'};
function crEmo(x){const k=x.k||'';return k.startsWith('spe:')?'🎨':k.startsWith('fait:')?'✅':k.startsWith('nvx:')?(((NVX.find(N=>'nvx:'+N.k===k)||{}).ico)||'🆕'):k.startsWith('evt:')?'✉️':k.startsWith('barnabus:')?'📒':k.startsWith('defi:')?'🎯':k.startsWith('avis:')?'📣':k.startsWith('med:')?'🏅':CR_EMO[x.ico]||'📰'}
let crFaits=[];const cleCr=()=>S?(S.saison||1)+'-'+(S.jour||0)+'-'+(S.phase||''):'';
function phraseLevier(l){const d=Math.round(l.dv*100),pts=(d>0?'+':'')+d+' '+(Math.abs(d)>1?'points':'point')+' de chances de victoire',g=l.groupe;
  const quoi=g==='Plan de jeu'?'avec le plan <b>'+esc(l.nom)+'</b>':g==='Consigne'?'avec la consigne <b>« '+esc(l.nom.toLowerCase().replace(/^consigne /,''))+' »</b>':g==='Composition'?'avec la <b>composition du coach</b>':g==='Arbitre'?'avec <b>'+esc(l.nom.toLowerCase())+'</b>':'en choisissant <b>'+esc(l.nom)+'</b>';
  return'Le stratège conseille : '+quoi+', '+pts+'.'}
const CR_NAV=new Set(['speVoir','sous','vue','vue-club','sous-vue','reglages','preparer','voirFeuille','etape','mPlan','mAdv','aujVoir','carnet','album']);
/* ce que chaque bouton « qui fait » laisse comme trace (texte calculé AVANT l'action) */
function crTrace(act,b){const moi=moiT();
  if(act==='levier'){const l=leviersCache.r&&leviersCache.r.leviers[Number(b.dataset.v)];if(!l)return null;const d=Math.round(l.dv*100);
    return(l.groupe==='Plan de jeu'?'plan « '+esc(l.nom)+' » choisi pour ce match':l.groupe==='Consigne'?esc(l.nom.toLowerCase())+' choisie':l.groupe==='Composition'?'composition du coach appliquée':esc(l.nom)+' choisi')+' ('+(d>0?'+':'')+d+' pts de chances). Vous pouvez le changer à l\'écran du match.'}
  if(act==='repos-fatigues'){const n=moi.joueurs.filter(p=>p.forme<55&&p.entr!=='repos').length;return pl(n,'joueur fatigué passe','joueurs fatigués passent')+' au repos à l\'entraînement.'}
  if(act==='presRefus')return'proposition du président refusée.';
  if(act==='presMode')return'réglage du président changé.';
  if(act==='tourner'||act==='completer'||act==='solEff')return'composition changée (voir l\'étape ② du match).';
  return null}
/* 02/01/2027 (Juju : « le 1 reste devant la petite lettre, et il n'y a rien à voir de nouveau ») : la pastille ne compte que ce qu'on n'a pas encore LU. Lu sans répondre : plus de pastille, la question reste dans le courrier. */
const crCleVu=x=>'cv:'+((S&&S.saison)||1)+':'+x.k+'|'+crTxt(x.html).replace(/\d+/g,'#').slice(0,70);
function courrierNeuf(I){return(I||courrierItems()).filter(x=>x.zone==='decider'&&!pasVus.has(crCleVu(x))).length}
function courrierCompte(I){return(I||courrierItems()).filter(x=>x.zone==='decider').length} /* 21/12 : un seul compteur, qui ne compte que « À décider » */
/* la ligne de l'écran du match : « 2 choses à décider · revanche · défi 3/4 » */
function ligneCourrier(){const I=courrierItems(),n=courrierCompte(I);
  const sem=I.filter(x=>x.zone==='semaine'&&x.court&&!/^(fait|conseil):/.test(x.k)),vu=new Set(),P=[];sem.forEach(x=>{if(!vu.has(x.court)){vu.add(x.court);P.push(x.court)}});
  const t=(n?pl(n,'chose à décider','choses à décider'):'Rien à décider')+(P.length?' · '+P.slice(0,3).join(' · '):'');
  return'<section class="bloc m-courrier"><button class="cr-ligne'+(n?' action':'')+'" data-act="boite" aria-label="Ouvrir le courrier ('+(n?pl(n,'chose à décider','choses à décider'):'rien à décider')+')"><img src="img/guide_barnabus.jpg" alt="" width="34" height="34"><span class="cr-t">'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span><span class="cr-ouvrir">›</span></button></section>'}
function crLigneHTML(x){const e='<span class="cr-emo" aria-hidden="true">'+crEmo(x)+'</span>',lt=x.ligne||esc(crResume(x.html)).replace(/&amp;(#?\w+;)/g,'&$1'),plein=x.plein,det=!plein&&(x.det||(!x.ligne&&crTxt(x.html).length>crTxt(lt).length+3)||/<button/.test(x.html)&&!x.btn);
  if(plein)return'<div class="cr-row cr-plein'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'">'+(/^(barnabus|defi):/.test(x.k)?'':e)+'<div class="cr-lt cr-corps">'+x.html+'</div></div>';
  if(det)return'<details class="cr-row cr-det'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'"><summary>'+e+'<span class="cr-lt">'+lt+'</span><i class="cr-ch" aria-hidden="true">▾</i></summary><div class="cr-corps">'+x.html+'</div></details>';
  return'<div class="cr-row'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'">'+e+'<span class="cr-lt">'+lt+'</span>'+(x.btn?'<span class="cr-bt">'+x.btn+'</span>':'')+'</div>'}
function vueCourrier(){const I=courrierItems(),n=courrierCompte(I),D=I.filter(x=>x.zone==='decider'&&(noterPasVu(crCleVu(x)),true)),W=I.filter(x=>x.zone==='semaine'),A=I.filter(x=>x.zone==='aussi');
  const etat=S.phase==='inter'?'Intersaison':titreJour();
  const nMed=A.filter(x=>x.med).reduce((s,x)=>s+x.med,0),nRap=A.filter(x=>x.rappel).length,nAu=A.length-A.filter(x=>x.med||x.rappel).length;
  const resA=[nMed?pl(nMed,'médaille'):'',nRap?pl(nRap,'rappel du club','rappels du club'):'',nAu?pl(nAu,'nouvelle','nouvelles'):''].filter(Boolean).join(', ');
  const carte=x=>/^nv:essais/.test(x.k)?crLigneHTML(Object.assign({},x,{det:true,ligne:'<b>Les essais de la taverne</b> : trois gamins, un seul à prendre, gratuitement'})):/^spe:/.test(x.k)?crLigneHTML(x):'<article class="cr-item action" data-k="'+esc(x.k)+'"><p class="cr-rub"><span class="cr-emo" aria-hidden="true">'+crEmo(x)+'</span>'+esc(x.rub)+'</p><div class="cr-corps">'+x.html+'</div></article>';
  return'<div class="voile courrier-voile" data-act="voile"><div class="courrier" role="dialog" aria-label="Le courrier du vestiaire"><div class="cr-barre"><span class="cr-wb">WB</span><span class="cr-bt"><b>Le courrier du vestiaire</b><small>'+etat+'</small></span><button class="fermer-x" data-act="fermerCourrier" aria-label="Fermer">×</button></div>'
    +'<div class="cr-papier">'
    +(D.length?'<section class="cr-zone cr-dec"><h3 class="cr-h">À décider <b class="cr-hn">'+D.length+'</b></h3>'+D.map(carte).join('')+'</section>':'')
    +(W.length?'<section class="cr-zone"><h3 class="cr-h">Cette semaine</h3>'+W.map(crLigneHTML).join('')+'</section>':'')
    +(A.length?'<details class="cr-zone cr-aussi"><summary class="cr-h">Et aussi <small>'+esc(resA)+'</small><i class="cr-ch" aria-hidden="true">▾</i></summary>'+A.map(crLigneHTML).join('')+'</details>':'')
    +(I.length?'':'<p class="cr-vide">Rien de neuf au courrier.</p>')
    +(COURRIER_COURT?'':'<p class="cr-pied">'+(n?'':'Rien à décider. ')+'Rien ici n\'empêche de jouer.</p>')+'</div></div></div>'}
function fermerCourrier(){courrierItems().forEach(x=>{if(!x.action)noterPasVu(crCle(x.k))});courrierVu=false}
function vueVestiaire(){
  const inter=S.phase==='inter';
  const tabs=inter?[['inter',S.enLigue?'Fin de saison':'Intersaison',(S.inter&&S.inter.arrivees&&S.inter.arrivees.length)||''],['equipe','Équipe']]:[['match','Match',S.evt?'✉':''],['equipe','Équipe'],['entr','Entraînement',nouveauL('entr')?'★':'']].filter(t=>t[0]!=='entr'||ouvertL('entr'));
  if(!tabs.some(t=>t[0]===sous.vestiaire))sous.vestiaire=tabs[0][0];
  /* 19/12 (navigation en 5 onglets) : le Match n'a plus de sous-onglets ; Équipe et Entraînement passent sous l'onglet Effectif */
  const eff=sous.vestiaire==='equipe'||sous.vestiaire==='entr';if(eff)dernEff=sous.vestiaire;
  let h=eff?barreEffectif():'';
  if(sous.vestiaire==='inter')h+=blocInter()+alertesVestiaire(); /* 28/12 : l'étape en cours d'abord */
  else if((sous.vestiaire==='match'))h+=(typeof terrainActif==='function'&&(terrainActif()||journeeBlanche(S,moiT()))?'':ligneCourrier())+ongletMatch(); /* 25/12 (le terrain) : la ligne du courrier, mince, est dans le terrain (trLigneCourrier) */ /* 18/12 (ergonomie, étape 3) : le carnet devient une ligne qui ouvre la boîte aux lettres */
  else if(sous.vestiaire==='match'){const cj=conseilsAvantJ1(),F=feuilleDeMatch();h+=carteAujourdhui(F,(F.match(/<li class="alerte/g)||[]).length,(F.match(/<li class="conseil/g)||[]).length)+cj+(cj?'':bulleSimple('match'))+ongletMatch()}
  else if(sous.vestiaire==='equipe')h+=bulleSimple('equipe')+ongletEquipe()+blocCohesion();
  else h+=bulleSimple('entr')+ongletEntr();
  if(!inter&&!(sous.vestiaire==='equipe'&&selJ!==null)){const nA=(sous.vestiaire==='match')?0:(feuilleDeMatch().match(/<li class="alerte/g)||[]).length;h+='<div class="barre-jouer">'+(sous.vestiaire==='match'&&typeof terrainActif==='function'&&terrainActif()?trBoutonReglages():(sous.vestiaire==='match'&&journeeBlanche(S,moiT()))||!nA&&sous.vestiaire==='entr'&&typeof atSurEcran==='function'&&atSurEcran()?'<i class="at-barre" aria-hidden="true"></i>':nA?'<button class="alertes-jouer" data-act="coach" data-v="vite">⚠ '+pl(nA,'point à régler','points à régler')+' · le coach s\'en charge</button>':'')+'<button class="gros jouer-p" data-act="jouer"><span class="j-t">'+(jcS()?(jcS().dans(0)?'Jouer '+nomTourCoupe(jcS().tour)+resumePret():'Passer la journée blanche'):'Jouer la journée '+(S.jour+1)+resumePret())+'</span></button></div>'} /* 21/12 (Juju) : le % de victoire n'est QUE dans la barre « Vos chances » */
  return h;
}

/* 24/12 (Juju, Noël) : LA FENÊTRE DU CADEAU. cadeauVu = {id, ouvert} : d'abord le paquet fermé et le mot du commissaire, puis, déballé, ce qu'il contient. */
let cadeauVu=null;
function vueCadeau(){if(!cadeauVu||!S)return'';const c=(S.cadeaux||[]).find(x=>x.id===cadeauVu.id);if(!c){cadeauVu=null;return''}
  const ouvert=cadeauVu.ouvert||c.ouvert;
  return'<div class="intro-voile"></div><div class="tuto-bulle intro-carte cadeau'+(ouvert?' ouvert':'')+'" role="dialog" aria-label="Un cadeau"><div class="cadeau-img" aria-hidden="true">'+(ouvert?'🎟️':'🎁')+'</div>'
    +(ouvert?'<h3>Un bon pour un stage gratuit !</h3><div class="tuto-texte">Le prochain stage d\'un de vos joueurs ne vous coûtera rien : un stage de note (force, vitesse, adresse, spécialité) ou même un <b>stage de talent</b>.<br><br>Pour l\'utiliser : ouvrez la fiche du joueur de votre choix, puis « Envoyer en stage ». Le bon sert une fois, quand vous voulez.</div><div class="tuto-btns"><button class="discret" data-act="cadeauFermer">Plus tard</button><button class="discret or" data-act="cadeauFermer" data-v="equipe">Choisir un joueur ›</button></div>'
      :'<h3>'+esc(c.titre)+'</h3><div class="tuto-texte">'+esc(c.texte)+'</div><div class="tuto-btns"><button class="discret" data-act="cadeauFermer">Plus tard</button><button class="discret or" data-act="cadeauOuvrir" data-v="'+esc(c.id)+'">Déballer</button></div>')+'</div>'}
