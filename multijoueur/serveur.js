/* ================= WOOD BOWL · SERVEUR DE LIGUE (logique pure) =================
   Ce fichier est assemblé avec le moteur (voir construire.js) et tourne dans les fonctions Supabase « tick » et « ligue ».
   Il ne parle jamais directement à la base : il passe par un objet « db » (voir supabase/functions/_shared/base.ts),
   ce qui permet de le tester en entier sans Supabase (multijoueur/test_serveur.js).

   L'état complet de la partie (S) est rangé dans la table privée etats_prives. Le serveur en tire :
   - ligues.etat : ce que tout membre peut voir ; - vues_club.vue : ce que seul le propriétaire du club peut voir.
   S.srv = {phase, etape, echeance (ms), version, graine, n, pause} : où en est la ligue, côté serveur. */

const RYTHME={draftH:48,draft2H:12,jours:[1,3,5],heure:21,minute:0,mercatoAvantH:24,interJ:3,rythmeMin:0,fuseau:'Europe/Paris',mode:'fixe',delaiH:24,nuit:true,anticipe:false,departMinH:2};
/* LABO 10/10 (17/12) : le départ anticipé. En jours et heure fixes, si le commissaire l'active (anticipe), chaque étape (mercato, match)
   part dès que tous les amis ont validé, mais jamais moins de departMinH heures après son ouverture (le temps de lire la gazette et de chambrer).
   Personne n'est obligé de valider : sans validation de tous, l'heure fixe reste la règle (et la médaille du Traînaillon ne compte pas dans ce mode). */
const validOuvert=reg=>!(reg.rythmeMin>0)&&(reg.mode==='valid'||!!reg.anticipe);
const PRESETS={tranquille:{mode:'fixe',jours:[2,5],mercatoAvantH:24,anticipe:true,departMinH:12,iaFairplay:true},
  normal:{mode:'fixe',jours:[1,3,5],mercatoAvantH:24,anticipe:true,departMinH:2,iaFairplay:true},
  soiree:{mode:'valid',delaiH:1,nuit:false,uneEtape:true,rythmeMin:0,anticipe:false,iaFairplay:true}};
const HEURE=3600000;

/* ---------- Le calendrier réel (heure de Paris, changements d'heure compris) ---------- */
function partiesLocales(ms,tz){
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const o={};f.formatToParts(new Date(ms)).forEach(p=>{o[p.type]=p.value});
  return{y:+o.year,m:+o.month,d:+o.day,h:+o.hour,mi:+o.minute};
}
function instantLocal(y,m,d,h,mi,tz){
  const voulu=Date.UTC(y,m-1,d,h,mi);let t=voulu;
  for(let k=0;k<3;k++){const p=partiesLocales(t,tz);t+=voulu-Date.UTC(p.y,p.m-1,p.d,p.h,p.mi)}
  return t;
}
/* premier créneau de match (un des jours choisis, à l'heure choisie) strictement après « apres » */
function prochainCreneau(apres,reg){
  const tz=reg.fuseau||'Europe/Paris';const p=partiesLocales(apres,tz);
  const jours=Array.isArray(reg.jours)&&reg.jours.length?reg.jours:RYTHME.jours;
  for(let k=0;k<15;k++){
    const j=new Date(Date.UTC(p.y,p.m-1,p.d+k,12));if(!jours.includes(j.getUTCDay()))continue;
    const t=instantLocal(j.getUTCFullYear(),j.getUTCMonth()+1,j.getUTCDate(),reg.heure,reg.minute||0,tz);
    if(t>apres)return t;
  }
  return apres+48*HEURE;
}
/* LABO : mode « dès que tout le monde a validé » : chaque étape dure au plus delaiH heures, et un délai qui tombe la nuit attend 8 h */
function sansNuit(t,reg){if(!reg.nuit)return t;const tz=reg.fuseau||'Europe/Paris';const p=partiesLocales(t,tz);
  if(p.h>=23)return instantLocal(p.y,p.m,p.d+1,8,0,tz);if(p.h<8)return instantLocal(p.y,p.m,p.d,8,0,tz);return t}
const delaiEtape=(now,reg)=>sansNuit(now+Math.max(1,reg.delaiH)*HEURE,reg);
/* LABO (13/12) : une seule validation par journée en mode « dès que tout le monde a validé » (réglage uneEtape, oui par défaut) */
const uneEtape=reg=>reg.mode==='valid'&&!(reg.rythmeMin>0)&&reg.uneEtape!==false;
/* LABO (13/12) : la validation tacite. Un coach qui a coché « si je ne touche à rien, je suis d'accord » compte comme validé
   6 h après le début de l'étape : si plus personne d'autre n'est attendu, l'étape se clôt à ce moment-là au lieu d'attendre le délai complet. */
const TACITE_H=6;
function ajusterTacite(S,now,reg){const s=S.srv; /* 15/12 : en essai (jamais sur le serveur de l'appli) */if(!s||!validOuvert(reg)||s.pause)return;
  const cle=(s.phase==='draft'?'draft-'+(S.draft&&S.draft.tour):s.phase==='inter'?'inter':s.etape)+'-'+s.version;
  const reste=humains(S).filter(T=>!(S.phase==='draft'&&T.vestiaire)&&!(s.valides||[]).some(x=>x.cle===cle&&x.club===T.id));
  if(reste.length&&reste.every(T=>G(S,T).tacite)){const t=sansNuit(Math.max(now,(s.debut||now)+Math.max(TACITE_H,reg.mode==='valid'?0:reg.departMinH||0)*HEURE),reg);if(t<s.echeance)s.echeance=t}}
/* fixe la clôture du mercato et l'heure du prochain match */
function planifier(S,now){
  const reg=Object.assign({},RYTHME,S.reglages||{});let mercato,match;
  /* 18/12 : le GRAND MERCATO de mi-saison dure plus longtemps (reglages.joursGM jours, 3 par défaut) : le match qui suit est repoussé d'autant */
  const gm=typeof estGrandMercato==='function'&&estGrandMercato(S)?Math.max(1,reg.joursGM||MERCATO_K.joursGM)*24*HEURE:0;
  if(reg.mode==='valid'&&!(reg.rythmeMin>0)){mercato=delaiEtape(now+Math.max(0,gm-Math.max(1,reg.delaiH)*HEURE),reg);match=delaiEtape(mercato,reg)}
  else if(reg.rythmeMin>0){match=now+reg.rythmeMin*60000;mercato=now+Math.round(reg.rythmeMin*30000)} /* soirée éclair : pas de rallonge, on enchaîne */
  else{const avant=Math.max(0,reg.mercatoAvantH)*HEURE;match=prochainCreneau(now+gm+avant+HEURE,reg);mercato=match-avant}
  S.horaires={mercato:new Date(mercato).toISOString(),match:new Date(match).toISOString(),grand:!!gm};
  return{mercato,match};
}
const iso=ms=>ms===null||ms===undefined?null:new Date(ms).toISOString();
/* 30/12 (Juju) : le marché commun est-il ouvert ? Fermé entre deux grands mercatos : on ne parle alors que du match (texte des boutons et des notifications) */
function marcheFerme(S){return!!S&&S.phase==='saison'&&!(S.marche&&S.marche.length)&&typeof fenetreMercato==='function'&&!fenetreMercato(S)}
/* date du jour dans le fuseau de la ligue, au format 2026-12-04 */
function jourLocal(ms,tz){try{return new Intl.DateTimeFormat('fr-CA',{timeZone:tz||'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms))}catch(e){return new Date(ms).toISOString().slice(0,10)}}
/* un fichier de sauvegarde est-il une vraie ligue de Wood Bowl ? */
function etatValide(x){return!!(x&&typeof x==='object'&&Array.isArray(x.teams)&&x.teams.length>=2&&x.srv&&typeof x.srv==='object'&&x.phase)}
function semer(S){const s=S.srv;R=graine((s.graine+(s.n++)*7919)|0)}

/* ---------- Publication : ce que les joueurs peuvent lire ---------- */
async function publier(db,id,S){
  const s=S.srv;
  await db.majLigue(id,{phase:s.pause?'pause':s.phase,etape:s.etape,echeance:s.pause?null:iso(s.echeance),version:s.version,etat:vuePour(S,-1)});
  await db.majVues(id,humains(S).map(T=>({club_index:T.id,vue:vueClub(S,T.id)})));
}


/* ===== 16/12 (Juju) : la médaille du Traînaillon 🐌 =====
   En mode « dès que tout le monde a validé », à chaque étape close, le dernier coach à avoir validé (ou ceux qui n'ont pas validé à temps)
   prend un point de traîne (T.traine, sur l'équipe : il suit le club partout). Aucun tirage : les matchs n'en dépendent pas. */
const TRAINE_PHRASES=[
  (a)=>a+' ferment la marche du peloton des escargots. On les attend avec une tasse de thé.',
  (a)=>'Au vestiaire, on a fini par installer une chaise longue pour '+a+'. Au cas où.',
  (a)=>'Le Gourdin tapote sa montre : '+a+' sont souvent les derniers à valider. Rien de grave, mais le public s\'impatiente.',
  (a)=>'Un escargot a été vu doubler '+a+' dans la file des validations. Témoignage invérifiable.'];
function compterTraine(S,reg){const s=S.srv;
  /* 17/12 (Juju, commissaire) : retards d'avant le compteur, constatés par lui : Hugo +4, Akoli +3 (une seule fois) */
  if(s&&!s.traineRattrapage17){s.traineRattrapage17=1;humains(S).forEach(T=>{const add=T.pseudo==='Hugo'?4:T.pseudo==='Akoli'?3:0;if(add)T.traine=(T.traine||0)+add})}
  if(!s||s.pause||S.phase!=='saison'||reg.mode!=='valid'||reg.rythmeMin>0||s.etape==null)return;
  const cle=s.etape+'-'+s.version;
  const H=humains(S);if(H.length<2)return;
  const V=(s.valides||[]).filter(x=>x.cle===cle).map(x=>x.club);
  const non=H.filter(T=>!V.includes(T.id)&&!journeeBlanche(S,T)&& /* 27/12 : un club au repos n'a rien à préparer : il n'est jamais « à la traîne » */((G(S,T).absent)||0)<3); /* un club confié à Barnabus (absent depuis 3 matchs) ne compte pas */
  if(!V.length)return; /* personne n'a validé : pas de coupable */
  const Vj=V.filter(c=>!journeeBlanche(S,S.teams[c]));const der=non.length?non:H.filter(T=>T.id===Vj[Vj.length-1]);
  der.forEach(T=>{T.traine=(T.traine||0)+1;T.traineDer=s.version})}
function traineTexte(S){const H=humains(S).filter(T=>(T.traine||0)>=2).sort((a,b)=>b.traine-a.traine||(b.traineDer||0)-(a.traineDer||0)).slice(0,2);
  if(!H.length)return null;const a=H.map(T=>T.court).join(' et ');const f=TRAINE_PHRASES[((S.saison||1)*7+(S.jour||0))%TRAINE_PHRASES.length];
  let t=f(a);if(H.length===1)t=t.replace(/ ferment /,' ferme ').replace(/ sont souvent /,' est souvent ');return t}
function decernerTraine(S){const H=humains(S);const max=Math.max(0,...H.map(T=>T.traine||0));
  let res=null;
  if(max>=3){const ex=H.filter(T=>(T.traine||0)===max);
    const gagnants=ex.length>1?ex.filter(T=>(T.traineDer||0)===Math.max(...ex.map(U=>U.traineDer||0))):ex;
    gagnants.forEach(T=>{T.escargot=S.saison;(T.medTraine=T.medTraine||[]).push(S.saison)});
    res={clubs:gagnants.map(T=>T.court),ids:gagnants.map(T=>T.id),n:max,saison:S.saison}}
  H.forEach(T=>{T.traine=0;delete T.traineDer});return res}
function ajouterTraineGazettes(out,cle,val){Object.keys(out.par||{}).forEach(k=>{const g=out.par[k];if(!g)return;g.rubriques=g.rubriques||{};g.rubriques[cle]=val});if(out.commune)out.commune[cle]=val}
/* 01/01/2027 (Juju) : les vraies chances de chaque match, demandées à la fonction « chances » (une demande par match, en parallèle, chacune avec son propre temps de calcul).
   Jamais bloquant : sans réponse à temps, la gazette annonce la formule seule. Le hasard de la ligue est rendu tel quel (d'autres demandes ont pu passer pendant l'attente). */
async function prevoirChances(db,S,ordres){if(!db.chances)return null;const vR=R;let pre=null;
  try{const L=matchsAPrevoir(S,ordres);R=vR;if(L.length){const r=await Promise.all(L.map(x=>db.chances({S:x.S,a:x.a,b:x.b,o:x.o,g:x.g}).catch(()=>null)));
    L.forEach((x,i)=>{const c=r[i];if(c&&c.n>0&&c.v>=0&&c.d>=0&&c.v+c.d<=c.n)(pre||(pre={}))[x.cle]={n:c.n|0,v:c.v|0,d:c.d|0}})}}catch(e){}
  R=vR;courant(S);return pre}
/* ---------- Faire avancer une ligue d'une étape ---------- */
async function avancer(db,id,now,force){
  for(let essai=0;essai<3;essai++){
    const{etat:S,rev}=await db.etat(id);
    if(!S)return{rien:true};
    const s=S.srv;
    if(s.pause)return{pause:true};
    if(!force&&(s.echeance===null||s.echeance>now)){await publier(db,id,S);return{republie:true}}
    courant(S);semer(S);if(typeof rembourserParis==='function')rembourserParis(S); /* 27/12 : paris fermés, une mise déjà posée est rendue une fois */if(typeof rajeunirVisages==='function')rajeunirVisages(S); /* 27/12 : visages des jeunes, une fois */if(typeof remonterLegendes==='function')remonterLegendes(S);if(typeof completerIntersaison==='function')try{completerIntersaison(S)}catch(e){} /* 18/12 (étape 8) : pièces de la coupe et adjoints si la MAJ passe pendant l'intersaison */if(typeof releverPlafonds==='function')releverPlafonds(S); /* 18/12 : nouveaux plafonds, une fois */if(typeof migrerPieces==='function')migrerPieces(S); /* 19/12 : pièces de Krom */if(typeof migrerMaitrise==='function')migrerMaitrise(S); /* 21/12 : maîtrise des plans, une fois */if(typeof migrerAutomatismes==='function')migrerAutomatismes(S); /* 21/12 : automatismes, une fois */if(typeof migrerVariantes==='function')migrerVariantes(S);if(typeof migrerNeutre==='function')migrerNeutre(S);if(typeof migrerXpPlan==='function')migrerXpPlan(S); /* 21/12 : variantes déjà jouées */if(typeof migrerPm==='function')migrerPm(S); /* 21/12 (E) */if(typeof migrerCapitaine==='function')migrerCapitaine(S); /* 21/12 : le capitaine, une fois */
    const reg=Object.assign({},RYTHME,S.reglages||{});
    const avantPush=photoPush(S);
    const bilan={quoi:null,gazettes:null,tour:null,courrier:false};let out_=null,ventes_=null;
    try{compterTraine(S,reg)}catch(e){} /* 16/12 : la médaille du Traînaillon */
    if(S.phase==='draft'){
      bilan.tour='draft-'+S.draft.tour;bilan.quoi=bilan.tour;
      const r=depouillerDraft(S,await db.encheres(id,bilan.tour));bilan.ventes=r.ventes.length;ventes_=r.ventes;bilan.finDraft=!!r.fin;
      if(r.fin){const h=planifier(S,now);s.phase='saison';s.etape='mercato';s.echeance=h.mercato;S.encheres={tour:'mercato-'+(s.version+1)}}
      else{s.echeance=now+reg.draft2H*HEURE;S.encheres={tour:'draft-2'}}
    }else if(S.phase==='saison'&&s.etape==='mercato'){
      bilan.tour='mercato-'+(s.version+1);bilan.quoi='mercato';
      const r=depouillerMercato(S,await db.encheres(id,bilan.tour));bilan.ventes=r.ventes.length;ventes_=r.ventes;
      s.etape='preparation';s.echeance=Math.max(now,Date.parse((S.horaires||{}).match)||now);S.encheres=null;
      if(reg.mode==='valid'&&!(reg.rythmeMin>0)){s.echeance=delaiEtape(now,reg);S.horaires=Object.assign({},S.horaires,{match:iso(s.echeance)})}
      /* LABO (13/12) : en mode « dès que tout le monde a validé », une seule validation par journée : mises et composition dans le même passage,
         le mercato est dépouillé juste avant le match (les recrues jouent la journée suivante) */
      if(uneEtape(reg)){s.etape='enchaine';/* LABO (15/12) : les recrues des enchères arrivent pour le match suivant */
        (r.ventes||[]).forEach(v=>{const T=S.teams[v.club];const p=T&&(T.joueurs.find(x=>x.id===v.id));if(p)p.attendMatch=true})}
    }
    if(S.phase==='saison'&&(s.etape==='enchaine'||(s.etape!=='mercato'&&bilan.quoi!=='mercato'))){
      bilan.quoi=bilan.quoi==='mercato'?'mercato+journee':'journee';
      const jc=!!(S.coupe&&S.coupe.jours),ordresJ=await db.ordres(id,s.version+1),pre=await prevoirChances(db,S,ordresJ);
      let out;try{VRAI.pre=pre;out=jouerJournee(S,ordresJ)}finally{VRAI.pre=null}if(jc)out.coupeJours=true;s.version++;out_=out;
      try{if(S.phase==='inter'){const m=decernerTraine(S);if(m)ajouterTraineGazettes(out,'traine',{medaille:m})}
        else if(!out.commune.coupeJ&&S.jour>0&&S.jour%3===0){const t=traineTexte(S);if(t)ajouterTraineGazettes(out,'traine',{peloton:t})}}catch(e){}
      try{bilan.tribune=tribuneApres(S,out)}catch(e){bilan.tribune=[]} /* LABO 10/10 : défis d'honneur et réactions, dans le numéro */
      const lettres=await db.courrier(id);if(lettres.length){out.commune.courrier=lettres.slice(0,12);bilan.courrier=true}
      /* 27/12 : la colonne « journee » est un entier : dans une saison à journées de coupe, on range par dizaines (journée 4 → 40, le tour de coupe qui suit → 45) */
      const rang=j=>out.coupeJours?Math.round(j*10):j;
      if(S.rejoue){Object.values(out.par).forEach(g=>{if(g)g.rej=S.rejoue});out.commune.rej=S.rejoue} /* 30/12 : saison repartie de zéro : la journée 1 est de nouveau à voir */
      bilan.gazettes=Object.keys(out.par).map(k=>({saison:out.par[k].saison,journee:rang(out.par[k].jour),club_index:+k,contenu:out.par[k]}))
        .concat([{saison:out.commune.saison,journee:rang(out.commune.jour),club_index:-1,contenu:out.commune}]);
      if(S.phase==='inter'){s.phase='inter';s.etape=null;s.echeance=now+(reg.rythmeMin>0?reg.rythmeMin*60000:reg.interJ*24*HEURE);S.horaires={reprise:iso(s.echeance)};S.encheres={tour:'inter-'+S.saison}}
      else{const h=planifier(S,now);s.etape='mercato';s.echeance=uneEtape(reg)?h.match:h.mercato;S.encheres={tour:'mercato-'+(s.version+1)}}
    }else if(S.phase==='inter'&&bilan.quoi===null){
      bilan.tour='inter-'+S.saison;bilan.quoi='reprise';
      depouillerMercato(S,await db.encheres(id,bilan.tour));
      nouvelleSaison(S);
      const h=planifier(S,now);s.phase='saison';s.etape='mercato';s.echeance=uneEtape(reg)?h.match:h.mercato;S.encheres={tour:'mercato-'+(s.version+1)};
    }else if(bilan.quoi===null)return{rien:true};
    /* LABO 10/10 : en départ anticipé, « prêt pour la journée » vaut pour le mercato ET le match : la validation du mercato est reportée sur la préparation.
       Si tout le monde était prêt, le match part departMinH heures après la clôture du mercato (le temps de placer ses recrues), sans attendre l'heure fixe. */
    const portes=(reg.anticipe&&reg.mode!=='valid'&&!(reg.rythmeMin>0)&&bilan.quoi==='mercato'&&s.etape==='preparation')?(s.valides||[]).filter(x=>x.cle==='mercato-'+s.version).map(x=>x.club):null;
    s.valides=[];s.debut=now;
    if(portes&&portes.length){const cle='preparation-'+s.version;portes.forEach(c=>{s.valides.push({cle,club:c});const T=S.teams[c];if(T&&estH(T))G(S,T).valide=cle});
      if(humains(S).every(T=>portes.includes(T.id))){const t=sansNuit(now+Math.max(.25,reg.departMinH||0)*HEURE,reg);if(t<s.echeance){s.echeance=t;S.horaires=Object.assign({},S.horaires,{match:iso(t)})}}}
    ajusterTacite(S,now,reg);
    if(typeof separerVisages==='function')separerVisages(S); /* 28/12 : une tête par joueur */if(!(await db.sauverEtat(id,S,rev)))continue; /* quelqu'un d'autre a écrit entre-temps : on recommence sur l'état à jour */
    if(bilan.gazettes)await db.publierGazettes(id,bilan.gazettes);
    /* LABO : une sauvegarde de la ligue après chaque étape jouée (les 10 dernières sont gardées) ; sans la table, on continue sans */
    if(bilan.quoi&&db.sauvegarder)try{await db.sauvegarder(id,'s'+S.saison+'-j'+S.jour+(out_&&out_.commune&&out_.commune.coupeJ?'-coupe':'')+'-'+bilan.quoi,S);
      /* et une copie par jour (la dernière de la journée), gardée 30 jours : pour revenir loin en arrière si un pépin passe inaperçu */
      await db.sauvegarder(id,'jour-'+jourLocal(now,reg.fuseau),S)}catch(e){}
    await publier(db,id,S);
    /* notifications sur téléphone : jamais bloquantes (sans abonnés ni table, rien ne se passe) */
    try{bilan.ventesListe=ventes_;bilan.now=now;await notifier(db,id,messagesEtape(S,bilan,avantPush,out_,reg))}catch(e){}
    if(bilan.tour)await db.viderEncheres(id,bilan.tour);
    if(bilan.courrier)await db.viderCourrier(id);
    return{fait:bilan.quoi,ventes:bilan.ventes||0,phase:s.phase,etape:s.etape,echeance:iso(s.echeance)};
  }
  return{erreur:'La ligue est très sollicitée, réessayez dans un instant.'};
}
/* 31/12 (piste acceptée par Juju le 30/12) : si une étape échoue, le commissaire est prévenu sur son téléphone, une seule fois par étape.
   Seulement à la troisième minute d'échec : une coupure passagère de la base se répare seule à la minute suivante. Jamais bloquant. */
const PANNE_MINUTES=3;
async function alerter(db,id,echeance,now){
  try{if(!db.marquerEnvoi||!db.abonnements)return 0;const cle=id+':panne:'+echeance;let n=0;
    for(let k=1;k<=PANNE_MINUTES;k++)if(await db.marquerEnvoi(cle+':'+k)){n=k;break}
    if(n!==PANNE_MINUTES)return 0;
    const L=await db.ligue(id),c=L&&(await db.clubs(id)).find(x=>x.user_id===L.commissaire);if(!c)return 0;
    return await notifier(db,id,[{club:c.club_index,type:'panne',titre:'Votre ligue est bloquée',corps:'L\'étape prévue n\'a pas pu se jouer. Rien n\'est perdu : ouvrez l\'onglet Commissaire, « Sauvegardes de la ligue », puis « Revenir ici ».'}])}catch(e){return 0}}
/* appelé chaque minute : fait avancer toutes les ligues dont l'échéance est passée */
async function tick(db,now){
  const dues=await db.liguesDues(iso(now));const out=[];
  for(const L of dues){try{out.push(Object.assign({ligue:L.id},await avancer(db,L.id,now,false)))}catch(e){out.push({ligue:L.id,erreur:String(e&&e.message||e)});await alerter(db,L.id,L.echeance||'?',now)}}
  try{await rappels(db,now)}catch(e){}
  return out;
}

/* ---------- Notifications sur téléphone (web push) ----------
   Les clés du serveur sont fabriquées à la première demande et rangées dans la table config_serveur (personne n'a de secret à recopier).
   Chaque téléphone abonné choisit ses types : match (1 h avant), mercato (2 h avant la clôture, et ses signatures), gazette (son résultat),
   happening (une décision l'attend), barnabus (Barnabus a tenu le club en son absence). Rien en soirée éclair (tout le monde est déjà là). */
const TYPES_PUSH=['match','mercato','gazette','happening','barnabus','social']; /* LABO 10/10 : social = défis, chambrage, réactions, courrier qui vous cite */
const CONTACT_PUSH='https://jjeanwood.github.io/wood-bowl/';
const SERVICES_PUSH=/^https:\/\/([a-z0-9-]+\.)*(fcm\.googleapis\.com|android\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//i;
let VAPID=null;
async function clesVapid(db){
  if(VAPID)return VAPID;if(!db.config)return null;
  let c=await db.config('vapid');
  if(!c||!c.jwk||!c.publique){const n=await Webpush.genererCles();if(!(await db.poserConfig('vapid',n)))c=await db.config('vapid');else c=n} /* deux serveurs en même temps : on garde celle rangée la première */
  return VAPID=c&&c.jwk?c:null;
}
const aboDe=a=>({endpoint:a.endpoint,p256dh:(a.cles||{}).p256dh,auth:(a.cles||{}).auth});
const veutPush=(a,type)=>!(a.cles&&a.cles.types&&a.cles.types[type]===false);
function heureLocale(ms,tz,now){try{const f=new Intl.DateTimeFormat('fr-FR',{timeZone:tz||'Europe/Paris',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms));
  const o={};f.forEach(p=>{o[p.type]=p.value});const auj=jourLocal(ms,tz)===jourLocal(now||Date.now(),tz);return(auj?'':o.weekday+' ')+'à '+(+o.hour)+' h'+(o.minute!=='00'?' '+o.minute:'')}catch(e){return new Date(ms).toISOString().slice(11,16)}}
/* ce qu'on note avant une étape, pour savoir ensuite ce qui est nouveau */
function photoPush(S){const o={};try{humains(S).forEach(T=>{const g=G(S,T)||{};o[T.id]={b:(g.barnabus||[]).length,evt:g.evt?(g.evt.k+'|'+g.evt.titre):null}})}catch(e){}return o}
/* les messages d'une étape qui vient d'être jouée : [{club, type, titre, corps}] */
function messagesEtape(S,bilan,av,out,reg){
  if(reg.rythmeMin>0)return[];const L=(bilan.tribune||[]).slice();const H=humains(S);
  const quand=k=>{const t=Date.parse((S.horaires||{})[k]);return t?heureLocale(t,reg.fuseau,bilan.now):''};
  if(/journee/.test(bilan.quoi||'')&&out&&out.commune){const c=out.commune,fin=S.phase==='inter';
    const nomJ=c.amical?'Match amical':c.po&&c.po.tour?'Semaine du Gourdin':c.coupeJ?'Coupe, '+c.coupeJ.tour.toLowerCase():'Journée '+c.jour;
    const titre=nomJ+' : L\'Écho du Gourdin est sorti';
    H.forEach(T=>{const m=(c.matchs||[]).find(x=>x.dom===T.id||x.ext===T.id);let corps='La gazette vous attend.';
      /* 15/12 : le titre de la notification est le vrai titre de la gazette du club (ex. « Grak sorti sur civière ! ») */
      const gz=out.par&&out.par[T.id],tt=gz&&gz.article&&gz.article.titre?String(gz.article.titre).slice(0,80):null;
      if(!m&&c.coupeJ)corps='Vos joueurs ont soufflé. Les résultats de la coupe vous attendent.';
      if(m&&m.score){const d=m.dom===T.id,a=m.score[d?0:1],b=m.score[d?1:0],adv=d?m.nomExt:m.nomDom;
        corps=(a>b?'Victoire ':a<b?'Défaite ':'Match nul ')+a+'-'+b+(m.tab?' (tirs au but '+m.tab[d?0:1]+'-'+m.tab[d?1:0]+')':'')+(d?' contre ':' chez ')+adv+(!tt&&m.titre?' · « '+String(m.titre).slice(0,70)+' »':'')+(tt?' · '+nomJ+', L\'Écho du Gourdin est sorti':'')}
      if(fin)corps+=' · La saison est terminée !';
      L.push({club:T.id,type:'gazette',titre:tt||titre,corps})})}
  if(bilan.tour&&/^(draft|mercato)/.test(bilan.tour)){const draft=bilan.tour.startsWith('draft'),v=bilan.ventesListe||[];
    H.forEach(T=>{const miens=v.filter(x=>x.club===T.id);if(!draft&&!miens.length)return;
      const noms=miens.slice(0,4).map(x=>x.nom).join(', ')+(miens.length>4?'…':'');
      const titre=draft?(bilan.finDraft?'La draft est terminée':'Draft : premier tour dépouillé'):'Mercato : signature !';
      let corps=miens.length?(miens.length>1?miens.length+' joueurs signent chez vous : ':'Signe chez vous : ')+noms:'Personne ne signe chez vous ce tour-ci.';
      if(draft&&!bilan.finDraft)corps+=' · Deuxième tour ouvert.';else if(!/journee/.test(bilan.quoi||''))corps+=quand('match')?' · Coup d\'envoi '+quand('match')+'.':'';
      L.push({club:T.id,type:'mercato',titre,corps})})}
  if(/journee/.test(bilan.quoi||'')&&S.phase==='saison'&&S.horaires&&S.horaires.grand)H.forEach(T=>L.push({club:T.id,type:'mercato',titre:'Le grand mercato de mi-saison est ouvert !',corps:'Enchères, ventes et échanges entre amis'+(quand('mercato')?' jusqu\'au '+quand('mercato'):'')+'. C\'est le moment de renforcer (ou de dégraisser) votre effectif.'})); /* 18/12 */
  if(bilan.quoi==='reprise')H.forEach(T=>L.push({club:T.id,type:'mercato',titre:'La saison '+S.saison+' commence !',corps:marcheFerme(S)?'Préparez votre équipe'+(quand('match')?' : coup d\'envoi au plus tard '+quand('match'):'')+'.':'Le mercato est ouvert'+(quand('mercato')?', clôture '+quand('mercato'):'')+'.'}));
  H.forEach(T=>{const g=G(S,T)||{},a=av[T.id]||{b:0,evt:null};
    if(g.evt&&(g.evt.k+'|'+g.evt.titre)!==a.evt)L.push({club:T.id,type:'happening',titre:String(g.evt.titre||'Un happening').slice(0,60),corps:'Une décision vous attend dans votre club.'});
    const b=g.barnabus||[];if(b.length>a.b)L.push({club:T.id,type:'barnabus',titre:'Barnabus a tenu votre club',corps:String(b[b.length-1]).slice(0,160)})});
  return L;
}
/* envoie les messages aux téléphones des propriétaires des clubs */
async function notifier(db,id,items){
  if(!items||!items.length||!db.abonnements)return 0;
  const clubs=await db.clubs(id),par={};
  items.forEach(it=>{const c=clubs.find(x=>x.club_index===it.club);if(c&&c.user_id)(par[c.user_id]=par[c.user_id]||[]).push(it)});
  const uids=Object.keys(par);if(!uids.length)return 0;
  const abos=await db.abonnements(uids);if(!abos||!abos.length)return 0;
  const cles=await clesVapid(db);if(!cles)return 0;
  const L=await db.ligue(id);let n=0;
  await Promise.all(abos.map(async a=>{for(const it of par[a.user_id]||[]){if(!veutPush(a,it.type))continue;
    const r=await Webpush.envoyer(aboDe(a),{titre:it.titre,corps:it.corps,ligue:L?L.nom:'',tag:id+'-'+it.type,url:'./'},cles,CONTACT_PUSH);
    if(r.ok)n++;else if(r.perime){try{await db.oterAbonnement(a.user_id,a.endpoint)}catch(e){}break}}}));
  return n;
}
/* appelé chaque minute : le rappel « dans 1 h » avant un match et « dans 2 h » avant la clôture d'un mercato ou d'un tour de draft (une seule fois par échéance) */
async function rappels(db,now){
  if(!db.liguesProches||!db.marquerEnvoi||!db.abonnements)return 0;let n=0;
  for(const[type,h]of[['match',1],['mercato',2]]){
    const ls=await db.liguesProches(iso(now+h*HEURE-10*60000),iso(now+h*HEURE));
    for(const L of ls||[]){const reg=Object.assign({},RYTHME,L.reglages||{});if(reg.rythmeMin>0)continue;
      const bon=type==='match'?(L.phase==='saison'&&L.etape==='preparation'):(L.phase==='draft'||L.phase==='inter'||(L.phase==='saison'&&L.etape==='mercato'));
      if(type==='mercato'&&L.phase==='saison'&&!uneEtape(reg)&&L.etat&&Array.isArray(L.etat.marche)&&!L.etat.marche.length)continue; /* 18/12 : marché commun fermé (hors grand mercato) : pas de rappel */
      if(!bon||!(await db.marquerEnvoi(L.id+':'+type+':'+L.echeance)))continue;
      const q=heureLocale(Date.parse(L.echeance),reg.fuseau,now);
      const sansM=type==='mercato'&&L.phase==='saison'&&L.etat&&Array.isArray(L.etat.marche)&&!L.etat.marche.length; /* 30/12 : pas de mercato en ce moment : le rappel parle du match */
      const it=type==='match'||sansM?{titre:'Coup d\'envoi '+q,corps:sansM?'Plus que deux heures pour vérifier votre composition et vos ordres.':'Dernière heure pour vérifier votre composition et vos ordres.'}
        :{titre:(L.phase==='draft'?'La draft':L.phase==='inter'?'Le mercato d\'intersaison':'Le mercato')+' ferme '+q,corps:uneEtape(reg)&&L.phase==='saison'?'Plus que deux heures pour vos mises et votre équipe : le match suit la clôture.':L.phase==='inter'?'Plus que deux heures pour vos mises et vos vœux de la draft des espoirs.' /* 18/12 */:'Plus que deux heures pour placer vos mises.'};
      const clubs=await db.clubs(L.id);n+=await notifier(db,L.id,clubs.filter(c=>c.user_id&&!(type==='match'&&L.etat&&journeeBlanche(L.etat,{id:c.club_index}))).map(c=>Object.assign({club:c.club_index,type},it)))}} /* 27/12 : pas de rappel « coup d'envoi » pour un club en journée blanche */
  return n;
}
/* les derniers à valider reçoivent un rappel gentil, dans le ton de la gazette */
async function rappelRetardataires(db,id,r,reg){const une=reg&&uneEtape(reg)&&r.phase==='saison'&&r.etape==='mercato';
  if(!db.marquerEnvoi||!db.abonnements)return 0;
  const match=r.etape==='preparation'&&r.phase==='saison',type=match?'match':'mercato',seul=r.reste.length===1,eq=match||r.ferme; /* 30/12 : sans mercato ouvert, c'est l'équipe qu'on attend */
  const quand=r.phase==='draft'?'Quand vos mises sont faites':r.phase==='inter'?'Quand vous êtes prêt pour la reprise':eq?'Quand votre équipe est prête':une?'Quand votre mercato et votre équipe sont prêts':'Quand votre mercato est bouclé';
  const bouton=r.phase==='draft'?'« J\'ai fini mes mises »':r.phase==='inter'?'« Je suis prêt pour la reprise »':eq?'« Mon équipe est prête »':une?'« Mercato et équipe prêts »':'« J\'ai fini mon mercato »';
  const titres=seul?['On n\'attend plus que vous !','Dernier coach attendu au vestiaire']:['Plus que deux coachs à valider','Le Gourdin s\'impatiente'];
  const it={type,titre:titres[(r.tot+r.reste[0])%2],corps:(seul?'Tous les autres coachs ont validé. ':'Les autres coachs ont validé. ')+quand+', touchez '+bouton+' et la suite se lance.'};
  const L=[];for(const c of r.reste)if(await db.marquerEnvoi(id+':reste:'+r.cle+':'+c))L.push(Object.assign({club:c},it));
  return L.length?notifier(db,id,L):0;
}
/* les demandes d'un téléphone : clé du serveur, abonnement (avec ses types), désabonnement, message d'essai */
async function demandePush(db,uid,q){const ko=m=>({erreur:m});
  const pret=async()=>{try{return await clesVapid(db)}catch(e){return null}};
  if(q.action==='push-cle'){const c=await pret();return c?{cle:c.publique}:ko('Les notifications ne sont pas encore installées sur le serveur.')}
  if(q.action==='push-abonner'){const a=q.abo||{},k=a.keys||{},ep=String(a.endpoint||'').slice(0,800);
    if(!SERVICES_PUSH.test(ep)||!/^[A-Za-z0-9_-]{40,200}$/.test(k.p256dh||'')||!/^[A-Za-z0-9_-]{8,60}$/.test(k.auth||''))return ko('Abonnement invalide.');
    const types={};TYPES_PUSH.forEach(t=>{types[t]=!(q.types&&q.types[t]===false)});
    await db.poserAbonnement(uid,ep,{p256dh:k.p256dh,auth:k.auth,types});return{ok:true,types}}
  if(q.action==='push-desabonner'){await db.oterAbonnement(uid,String(q.endpoint||'').slice(0,800));return{ok:true}}
  if(q.action==='push-essai'){const c=await pret();if(!c)return ko('Les notifications ne sont pas encore installées sur le serveur.');
    const abos=(await db.abonnements([uid])).filter(a=>!q.endpoint||a.endpoint===q.endpoint);if(!abos.length)return ko('Ce téléphone n\'est pas abonné.');
    let n=0;for(const a of abos){const r=await Webpush.envoyer(aboDe(a),{titre:'Barnabus vous salue !',corps:'Les notifications de Wood Bowl marchent sur ce téléphone.',tag:'essai',url:'./'},c,CONTACT_PUSH);
      if(r.ok)n++;else if(r.perime)try{await db.oterAbonnement(uid,a.endpoint)}catch(e){}}
    return n?{ok:true,n}:ko('Le message n\'est pas parti. Désactivez puis réactivez les notifications.')}
  return null;
}

/* ---------- Demandes des joueurs et du commissaire ---------- */
const VESTIAIRE_MAX=6;
const propre=(x,n)=>String(x===undefined||x===null?'':x).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const couleurOk=c=>/^#[0-9a-fA-F]{6}$/.test(c||'')?c:'#2f5fa8';
function codeAleatoire(n){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<n;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
function reglagesPropres(src,avantDepart){
  const o={},r=src||{};
  const ent=(k,a,b)=>{if(r[k]!==undefined&&Number.isFinite(+r[k]))o[k]=clamp(Math.round(+r[k]),a,b)};
  ent('draftH',0,240);ent('delaiH',1,72);if(r.mode==='valid'||r.mode==='fixe')o.mode=r.mode;if(r.nuit!==undefined)o.nuit=!!r.nuit;if(r.uneEtape!==undefined)o.uneEtape=!!r.uneEtape;ent('draft2H',0,120);ent('heure',0,23);ent('minute',0,59);ent('mercatoAvantH',0,72);ent('interJ',0,21);ent('rythmeMin',0,240);
  if(Array.isArray(r.jours)){const j=[...new Set(r.jours.map(Number).filter(x=>Number.isInteger(x)&&x>=0&&x<=6))];if(j.length)o.jours=j}
  if(r.allerSimple!==undefined)o.allerSimple=!!r.allerSimple;
  if(r.caissesVisibles!==undefined)o.caissesVisibles=!!r.caissesVisibles;
  if(r.legendes!==undefined)o.legendes=!!r.legendes;
  if(r.iaFairplay!==undefined)o.iaFairplay=!!r.iaFairplay; /* clubs de l'ordinateur fair-play : Prudent, sans ciblage */
  if(r.anticipe!==undefined)o.anticipe=!!r.anticipe;ent('departMinH',0,24); /* LABO 10/10 : départ anticipé */
  if(r.marcheQuotidien!==undefined)o.marcheQuotidien=!!r.marcheQuotidien;ent('jourGM',0,40);ent('joursGM',1,7); /* 18/12 : le grand mercato de mi-saison */
  if(avantDepart&&r.iaDouce!==undefined){o.iaDouce=!!r.iaDouce;if(o.iaDouce)o.iaFairplay=true} /* LABO 10/10 : sparring-partners (fixé à la création) */
  if(r.themeImpose!==undefined)o.themeImpose=typeof r.themeImpose==='string'&&/^[a-z-]{1,24}$/.test(r.themeImpose)?r.themeImpose:''; /* 24/12 (Juju) : le commissaire peut imposer une apparence à toute la ligue (Noël…) ; '' = chacun choisit */
  if(r.amical!==undefined)o.amical=!!r.amical;
  if(r.decouverte!==undefined)o.decouverte=!!r.decouverte; /* LABO (15/12) : découverte progressive pour les nouveaux joueurs */
  if(r.playoffs!==undefined)o.playoffs=!!r.playoffs; /* LABO : la Semaine du Gourdin (playoffs), activée par défaut */
  if(r.vestLegendes!==undefined)o.vestLegendes=!!r.vestLegendes;
  if(avantDepart){if(r.depart==='draft'||r.depart==='vestiaire')o.depart=r.depart;ent('caisseVestiaire',0,500);ent('budget',100,1000);ent('vivierParClub',9,16);if(r.taille!==undefined&&[4,6,8,10].includes(+r.taille))o.taille=+r.taille}
  return o;
}
/* modifie l'état d'une ligue en cours, en recommençant si quelqu'un d'autre a écrit entre-temps */
async function modifier(db,id,fn){
  for(let essai=0;essai<3;essai++){
    const{etat:S,rev}=await db.etat(id);if(!S)return{erreur:'La partie n\'a pas encore commencé.'};
    courant(S);semer(S);if(typeof rembourserParis==='function')rembourserParis(S); /* 27/12 : paris fermés, une mise déjà posée est rendue une fois */if(typeof rajeunirVisages==='function')rajeunirVisages(S); /* 27/12 : visages des jeunes, une fois */if(typeof remonterLegendes==='function')remonterLegendes(S);if(typeof completerIntersaison==='function')try{completerIntersaison(S)}catch(e){} /* 18/12 (étape 8) : pièces de la coupe et adjoints si la MAJ passe pendant l'intersaison */if(typeof releverPlafonds==='function')releverPlafonds(S); /* 18/12 : nouveaux plafonds, une fois */if(typeof migrerPieces==='function')migrerPieces(S); /* 19/12 : pièces de Krom */if(typeof migrerMaitrise==='function')migrerMaitrise(S); /* 21/12 : maîtrise des plans, une fois */if(typeof migrerAutomatismes==='function')migrerAutomatismes(S); /* 21/12 : automatismes, une fois */if(typeof migrerVariantes==='function')migrerVariantes(S);if(typeof migrerNeutre==='function')migrerNeutre(S);if(typeof migrerXpPlan==='function')migrerXpPlan(S); /* 21/12 : variantes déjà jouées */if(typeof migrerPm==='function')migrerPm(S); /* 21/12 (E) */if(typeof migrerCapitaine==='function')migrerCapitaine(S); /* 21/12 : le capitaine, une fois */
    if(S.phase!=='fin')humains(S).forEach(T=>rangerAttente(S,T)); /* 19/12 (Juju) : une place libre accueille tout de suite le joueur en attente, même à l'intersaison */
    if(S.phase==='saison'&&S.srv&&S.srv.etape==='mercato'&&!(S.marche&&S.marche.length)&&(typeof fenetreMercato!=='function'||fenetreMercato(S))){S.marche=marcheCommun(S);renouvelerPrives(S)} /* 29/12 : seulement si le marché commun est censé être OUVERT ; fermé (entre deux grands mercatos), il est vide et c'est normal : sinon chaque geste retirait toutes les offres privées (« Cette offre n'existe plus ») */ /* réparation : un mercato ouvert ne doit jamais être vide (bug de l'amical, 09/12) */
    const r=await fn(S);if(r&&r.erreur)return r;
    if(typeof preparerPrets==='function')preparerPrets(S); /* 30/12 : un geste (vente, échange, renvoi, stage) peut laisser l'équipe trop courte : la liste du prêt d'urgence est tirée ICI. Sans elle, chaque téléphone inventait la sienne, différente à chaque rafraîchissement, et le joueur choisi « n'était plus disponible » */
    if(typeof separerVisages==='function')separerVisages(S); /* 28/12 : une tête par joueur */if(await db.sauverEtat(id,S,rev)){await publier(db,id,S);return r||{ok:true}}
  }
  return{erreur:'La ligue est très sollicitée, réessayez dans un instant.'};
}

/* LABO 10/10 (17/12) : les notifications « sociales » d'un geste ({club, type:'social', titre, corps, cle}) */
function notifsSociales(S,T,a){const L=[],k=a&&a.k,j=S.saison+'-'+(S.jour||0),qui=T.court+(T.pseudo?' ('+T.pseudo+')':'');
  if(k==='defi'){const d=(S.defis||[]).find(x=>x.de===T.id&&x.vers===+a.vers&&x.etat==='propose');if(d&&typeof ENJEUX!=='undefined')L.push({club:d.vers,type:'social',titre:qui+' vous défie !',corps:'Défi d\'honneur pour votre prochain match, enjeu : '+ENJEUX[d.enjeu].nom+'. Relevez-le (ou pas) dans Ligue › Les matchs.',cle:'defi:'+j+':'+d.vers})}
  if(k==='defiRep'&&a.oui)L.push({club:+a.de,type:'social',titre:T.court+' relève votre défi !',corps:'Rendez-vous sur le terrain. La gazette tranchera.',cle:'defirep:'+j+':'+a.de});
  if(k==='presse'){const pm=prochainMatch(S,T),d=declDe(S,T.id);if(pm&&estH(pm.adv)&&d&&d.v==='plan')L.push({club:pm.adv.id,type:'social',titre:T.court+' a parlé à la presse',corps:'« '+d.t+' » Vérité ou bluff ? À vous de voir avant le match.',cle:'annonce:'+j+':'+pm.adv.id})}
  if(k==='declaration'&&a.v==='chambre'){const pm=prochainMatch(S,T);if(pm&&estH(pm.adv))L.push({club:pm.adv.id,type:'social',titre:T.court+' vous chambre dans la presse',corps:'Une déclaration d\'avant-match vous vise. La gazette dira qui avait raison.',cle:'chambre:'+j+':'+pm.adv.id})}
  if(k==='reagir'&&a.r&&S.dernJ){const M=S.dernJ.matchs[+a.m];if(M)[M.dom,M.ext].forEach(id=>{const X=S.teams[id];if(X&&estH(X)&&id!==T.id)L.push({club:id,type:'social',titre:'La tribune réagit à votre match',corps:'Des coachs ont commenté '+M.dom_+' '+M.score[0]+'-'+M.score[1]+' '+M.ext_+'. À lire dans la prochaine gazette.',cle:'reac:'+S.dernJ.cle+':'+id})})}
  if(k==='courrier'){const txt=String(a.txt||'').toLowerCase();humains(S).forEach(X=>{if(X===T)return;const noms=[X.court,X.nom,X.pseudo].filter(n=>n&&n.length>=3).map(n=>n.toLowerCase());
    if(noms.some(n=>txt.includes(n)))L.push({club:X.id,type:'social',titre:'On parle de vous au courrier des lecteurs',corps:T.court+' vous cite dans une lettre. Elle paraîtra dans la prochaine gazette.',cle:'courrier:'+j+':'+T.id+':'+X.id})})}
  return L}
async function demande(db,uid,q,now){
  q=q||{};const ko=m=>({erreur:m});
  if(!uid)return ko('Vous n\'êtes pas connecté.');
  /* --- le compte : un code secret de 4 mots permet de retrouver ses clubs sur un autre appareil --- */
  if(q.action==='code'){const h=propre(q.hash,64);if(!/^[0-9a-f]{64}$/.test(h))return ko('Code invalide.');
    const deja=await db.compteParHash(h);if(deja&&deja!==uid)return ko('Ce code est déjà utilisé : générez-en un autre.');
    await db.poserCompte(uid,h);return{ok:true}}
  if(q.action==='retrouver'){const h=propre(q.hash,64);if(!/^[0-9a-f]{64}$/.test(h))return ko('Code invalide.');
    const ancien=await db.compteParHash(h);if(!ancien)return ko('Code inconnu. Vérifiez les quatre mots.');
    if(ancien===uid)return{ok:true,deja:true};
    if(!(await db.transfererCompte(ancien,uid)))return ko('Impossible de réunir les deux comptes : cet appareil a déjà un club dans une des mêmes ligues.');
    return{ok:true}}
  /* mes clubs sont-ils sur un autre appareil ? (même code secret, autre compte) */
  if(q.action==='ailleurs'){const h=propre(q.hash,64);if(!/^[0-9a-f]{64}$/.test(h))return{ailleurs:false};const a=await db.compteParHash(h);return{ailleurs:!!a&&a!==uid}}
  if(/^push-/.test(q.action||'')){const r=await demandePush(db,uid,q);if(r)return r}
  /* --- LABO : le vestiaire (les copies de clubs de ce compte) --- */
  if(q.action==='vestiaire'){if(!db.vestiaire)return{liste:[]};return{liste:await db.vestiaire(uid)}}
  if(q.action==='vestiaire-oter'){if(!db.oterVestiaire)return ko('Le vestiaire n\'est pas encore installé sur le serveur.');await db.oterVestiaire(uid,propre(q.id,80));return{ok:true}}
  /* --- sans ligue : créer ou rejoindre --- */
  if(q.action==='creer'){
    const nom=propre(q.nom,40)||'Ligue des copains',pseudo=propre(q.pseudo,20),c=q.club||{};
    if(!pseudo)return ko('Choisissez un pseudo.');
    const reglages=Object.assign({},RYTHME,{anticipe:true} /* LABO 10/10 : une nouvelle ligue démarre en « normal » : heure fixe, départ anticipé */,REGLAGES_LIGUE,reglagesPropres(q.reglages,true));
    let L=null;for(let k=0;k<5&&!L;k++)L=await db.creerLigue({code:codeAleatoire(6),nom,commissaire:uid,reglages,phase:'inscriptions'});
    if(!L)return ko('Impossible de créer la ligue, réessayez.');
    await db.ajouterClub({ligue_id:L.id,club_index:0,user_id:uid,pseudo,nom_club:propre(c.nom,28)||('Club de '+pseudo),couleur:couleurOk(c.couleur),peuple:RACES[c.peuple]?c.peuple:'humain',adjoint:false});
    return{ok:true,ligue:L.id,code:L.code};
  }
  if(q.action==='rejoindre'){
    const code=propre(q.code,12).toUpperCase(),pseudo=propre(q.pseudo,20),c=q.club||{};
    if(!pseudo)return ko('Choisissez un pseudo.');
    /* code de reprise d'un club dont le propriétaire est parti */
    if(!code)return ko('Entrez un code.');
    const libre=await db.reprise(code);
    if(libre){
      const clubs=await db.clubs(libre.ligue_id);if(clubs.some(x=>x.user_id===uid))return ko('Vous avez déjà un club dans cette ligue.');
      const nomClub=propre(c.nom,28);
      const r=await modifier(db,libre.ligue_id,S=>{const T=S.teams[libre.club_index];const e=clubVersHumain(S,T,pseudo);if(e)return{erreur:e};
        if(nomClub&&!S.teams.some(X=>X!==T&&X.nom.toLowerCase()===nomClub.toLowerCase())){T.nom=nomClub;T.court=nomClub}if(c.couleur)T.couleur=couleurOk(c.couleur);return{ok:true,nom:T.nom,couleur:T.couleur}});
      if(r.erreur)return r;
      await db.majClub(libre.ligue_id,libre.club_index,{user_id:uid,pseudo,nom_club:r.nom,couleur:r.couleur,adjoint:false});
      await db.oterReprise(libre.ligue_id,libre.club_index);
      return{ok:true,ligue:libre.ligue_id,club:libre.club_index};
    }
    const L=await db.ligueParCode(code);if(!L)return ko('Code inconnu.');
    if(L.phase!=='inscriptions')return ko('Cette ligue a déjà commencé : demandez un code de reprise à son commissaire.');
    const clubs=await db.clubs(L.id);
    if(clubs.some(x=>x.user_id===uid))return ko('Vous êtes déjà inscrit dans cette ligue.');
    if(clubs.length>=10)return ko('Cette ligue est complète (10 clubs).');
    const nomClub=propre(c.nom,28)||('Club de '+pseudo);
    if(clubs.some(x=>x.nom_club.toLowerCase()===nomClub.toLowerCase()))return ko('Ce nom de club est déjà pris.');
    let idx=0;while(clubs.some(x=>x.club_index===idx))idx++;
    await db.ajouterClub({ligue_id:L.id,club_index:idx,user_id:uid,pseudo,nom_club:nomClub,couleur:couleurOk(c.couleur),peuple:RACES[c.peuple]?c.peuple:'humain',adjoint:false});
    return{ok:true,ligue:L.id,club:idx};
  }
  /* --- dans une ligue --- */
  const L=await db.ligue(q.ligue);if(!L)return ko('Ligue introuvable.');
  const clubs=await db.clubs(L.id);const moi=clubs.find(x=>x.user_id===uid)||null;
  const chef=L.commissaire===uid,adjoint=chef||!!(moi&&moi.adjoint);
  if(!moi&&!chef)return ko('Vous ne faites pas partie de cette ligue.');
  const enCours=L.phase!=='inscriptions';
  switch(q.action){
    case'gestion':{if(!moi)return ko('Vous n\'avez pas de club.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      let soc=[];
      const r=await modifier(db,L.id,S=>{const r=appliquerAction(S,S.teams[moi.club_index],q.geste);if(q.geste&&q.geste.k==='tacite'&&r&&r.ok)ajusterTacite(S,now,Object.assign({},RYTHME,S.reglages||{}));
        if(r&&r.ok)try{soc=notifsSociales(S,S.teams[moi.club_index],q.geste)}catch(e){}return r});
      /* LABO 10/10 : on prévient celui qu'on défie, qu'on chambre ou qu'on cite (une fois par journée et par sujet) */
      if(r&&r.ok&&soc.length)try{const L2=[];for(const it of soc)if(!db.marquerEnvoi||await db.marquerEnvoi(L.id+':soc:'+it.cle))L2.push(it);if(L2.length)await notifier(db,L.id,L2)}catch(e){}
      return r}
    case'echange':{if(!moi)return ko('Vous n\'avez pas de club.');
      const e=await db.echange(q.id);if(!e||e.ligue_id!==L.id||e.vers_club!==moi.club_index||e.statut!=='proposee')return ko('Cette proposition n\'est plus valable.');
      if(!q.oui){await db.majEchange(e.id,{statut:'refusee'});return{ok:true}}
      const r=await modifier(db,L.id,S=>{const m=appliquerEchange(S,{de:e.de_club,vers:e.vers_club,donne:e.donne,recoit:e.recoit});return m?{erreur:m}:{ok:true}});
      if(r.erreur)return r;await db.majEchange(e.id,{statut:'appliquee'});return r}
    case'valider':{if(!moi)return ko('Vous n\'avez pas de club.');if(!enCours)return ko('Rien à valider pour l\'instant.');
      const r=await modifier(db,L.id,S=>{const s=S.srv;if(s.pause)return{erreur:'La ligue est en pause.'};
        /* draft : « J'ai fini mes mises », valable pour le tour en cours seulement */
        if(s.phase==='draft'){if(!S.draft||q.etape!=='draft-'+S.draft.tour)return{erreur:'Ce tour de draft est déjà clos.'}}
        else if(q.etape&&q.etape!==s.etape&&!(q.etape==='inter'&&s.phase==='inter'))return{erreur:'Cette étape est déjà passée.'};
        const cle=(s.phase==='draft'?'draft-'+S.draft.tour:s.phase==='inter'?'inter':s.etape)+'-'+s.version;
        s.valides=(s.valides||[]).filter(x=>x.cle===cle);if(!s.valides.some(x=>x.club===moi.club_index))s.valides.push({cle,club:moi.club_index});G(S,S.teams[moi.club_index]).valide=cle;
        ajusterTacite(S,now,Object.assign({},RYTHME,S.reglages||{}));
        /* LABO (13/12) : statistiques d'usage (le délai entre l'ouverture de l'étape et la validation, en minutes) */
        if(s.debut){const u=((S.usage=S.usage||{})[moi.club_index]=S.usage[moi.club_index]||{ecrans:{},delais:[]});u.delais=(u.delais||[]).concat(Math.round((now-s.debut)/60000)).slice(-60)}
        const H=humains(S).filter(T=>!(s.phase==='draft'&&T.vestiaire)).map(T=>T.id),reste=H.filter(id=>!s.valides.some(x=>x.club===id));return{ok:true,draft:s.phase==='draft',tous:!reste.length,reste,tot:H.length,cle,phase:s.phase,etape:s.etape,ferme:marcheFerme(S),debut:s.debut||null}});
      if(r.erreur)return r;
      const reg=Object.assign({},RYTHME,(await db.etat(L.id)).etat.reglages||{});
      if(r.tous&&(validOuvert(reg)||r.draft)){
        /* LABO 10/10 : en départ anticipé, pas avant departMinH heures après l'ouverture de l'étape ; on prévient tout le monde de l'heure */
        const t0=!r.draft&&reg.mode!=='valid'&&reg.departMinH>0&&r.debut&&r.debut+reg.departMinH*HEURE>now?sansNuit(r.debut+reg.departMinH*HEURE,reg):0; /* un départ programmé ne tombe pas la nuit (23 h-8 h) si la ligue dort la nuit */
        if(t0>now){const m=await modifier(db,L.id,S=>{const s=S.srv;if(s.echeance>t0){s.echeance=t0;if(S.horaires&&S.phase==='saison')S.horaires[s.etape==='mercato'?'mercato':'match']=iso(t0)}return{ok:true,echeance:s.echeance}});
          try{if(db.marquerEnvoi&&await db.marquerEnvoi(L.id+':prets:'+r.cle)){const q=heureLocale(m.echeance||t0,reg.fuseau,now),match=r.etape==='preparation';
            await notifier(db,L.id,clubs.filter(c=>c.user_id).map(c=>({club:c.club_index,type:'match',titre:'Tout le monde est prêt !',corps:(match||r.ferme?'Coup d\'envoi avancé : ':'Clôture du mercato avancée : ')+q+'.'})))}}catch(e){}
          return{ok:true,tous:true,avance:false,echeance:iso(m.echeance||t0)}}
        const a=await avancer(db,L.id,now,true);return Object.assign({ok:true,avance:true},a)}
      /* plus que 1 ou 2 coachs à valider : un petit rappel sur leur téléphone (une seule fois par étape et par club) */
      if((validOuvert(reg)||r.draft)&&r.reste&&r.reste.length&&r.reste.length<=2&&r.tot>2)try{await rappelRetardataires(db,L.id,r,reg)}catch(e){}
      return{ok:true,tous:r.tous,draft:r.draft,reste:r.reste.length,tot:r.tot}}
    /* LABO : ranger une copie de son club dans son vestiaire (une seule copie par club d'origine : la nouvelle remplace l'ancienne) */
    case'ranger':{if(!moi)return ko('Vous n\'avez pas de club.');if(!enCours)return ko('La partie n\'a pas encore commencé.');if(!db.rangerVestiaire)return ko('Le vestiaire n\'est pas encore installé sur le serveur.');
      const{etat:S}=await db.etat(L.id);if(!S||S.phase==='draft')return ko('Attendez la fin de la draft : votre club n\'est pas encore complet.');
      const T=S.teams[moi.club_index];if(!T||!estH(T))return ko('Club introuvable.');
      const id=L.id+':'+moi.club_index,deja=await db.vestiaire(uid);
      if(!deja.some(x=>x.id===id)&&deja.length>=VESTIAIRE_MAX)return ko('Votre vestiaire est plein ('+VESTIAIRE_MAX+' clubs) : retirez-en un depuis « Mes ligues » avant d\'en ranger un autre.');
      courant(S);const c=copieClub(S,T);await db.rangerVestiaire(uid,id,{nom:T.nom,resume:resumeCopie(c),club:c});
      return{ok:true,remplace:deja.some(x=>x.id===id),resume:resumeCopie(c)}}
    /* LABO : dans une ligue « chacun vient avec son club », choisir la copie avec laquelle on vient (ou aucune : nouveau club, par la draft) */
    case'choisirVestiaire':{if(!moi)return ko('Vous n\'avez pas de club.');if(enCours)return ko('La ligue a déjà commencé.');
      if((L.reglages||{}).depart!=='vestiaire')return ko('Cette ligue commence par une draft classique.');
      if(!q.id){await db.majClub(L.id,moi.club_index,{vestiaire:null});return{ok:true}}
      const x=(db.vestiaire?await db.vestiaire(uid):[]).find(v=>v.id===q.id);if(!x)return ko('Ce club n\'est plus dans votre vestiaire.');
      const ch={vestiaire:x.id};const r=x.resume||{};
      const nom=propre(x.nom,28);if(nom&&!clubs.some(c=>c!==moi&&c.nom_club.toLowerCase()===nom.toLowerCase()))ch.nom_club=nom;
      if(r.couleur)ch.couleur=couleurOk(r.couleur);if(RACES[r.peuple])ch.peuple=r.peuple;
      await db.majClub(L.id,moi.club_index,ch);return{ok:true}}
    case'sauvegardes':{if(!chef)return ko('Réservé au créateur de la ligue.');if(!db.sauvegardes)return{liste:[]};try{return{liste:await db.sauvegardes(L.id)}}catch(e){return{liste:[]}}}
    case'restaurer':{if(!chef)return ko('Réservé au créateur de la ligue.');if(!db.sauvegarde)return ko('Pas de sauvegarde disponible.');
      const x=await db.sauvegarde(L.id,String(q.cle||''));if(!x)return ko('Sauvegarde introuvable.');const cur=await db.etat(L.id);if(!cur||!cur.etat)return ko('Ligue introuvable.');
      try{await db.sauvegarder(L.id,'avant-retour-'+now,cur.etat)}catch(e){} /* on peut toujours annuler un retour en arrière */
      if(!(await db.sauverEtat(L.id,x,cur.rev)))return ko('La ligue a bougé entre-temps : réessayez.');await publier(db,L.id,x);return{ok:true}}
    /* la ligue entière dans un fichier, chez le créateur : une copie hors de Supabase */
    case'exporter':{if(!chef)return ko('Réservé au créateur de la ligue.');const cur=await db.etat(L.id);if(!cur||!cur.etat)return ko('La partie n\'a pas encore commencé.');
      return{ok:true,fichier:{format:'wood-bowl-ligue',version:1,ligue:L.id,nom:L.nom,date:iso(now),etat:cur.etat}}}
    case'restaurerFichier':{if(!chef)return ko('Réservé au créateur de la ligue.');const f=q.fichier||{};
      if(f.format!=='wood-bowl-ligue'||!etatValide(f.etat))return ko('Ce fichier n\'est pas une sauvegarde de ligue Wood Bowl.');
      if(f.ligue!==L.id)return ko('Ce fichier vient d\'une autre ligue ('+String(f.nom||'?')+').');
      const cur=await db.etat(L.id);if(!cur||!cur.etat)return ko('Ligue introuvable.');
      try{if(db.sauvegarder)await db.sauvegarder(L.id,'avant-retour-'+now,cur.etat)}catch(e){}
      if(!(await db.sauverEtat(L.id,f.etat,cur.rev)))return ko('La ligue a bougé entre-temps : réessayez.');await publier(db,L.id,f.etat);return{ok:true}}
    case'supprimer':{if(!chef)return ko('Seul le créateur de la ligue peut la supprimer.');if(String(q.nom||'').trim()!==String(L.nom||'').trim())return ko('Le nom tapé ne correspond pas au nom de la ligue.');
      await db.supprimerLigue(L.id);return{ok:true}}
    case'quitter':{if(!moi)return ko('Vous n\'avez pas de club.');if(chef)return ko('Le commissaire ne peut pas quitter sa ligue.');
      return retirer(db,L,moi,enCours)}
    /* --- commissaire et adjoints --- */
    case'demarrer':{if(!adjoint)return ko('Réservé au commissaire.');if(enCours)return ko('La partie a déjà commencé.');
      const rangs=clubs.slice().sort((a,b)=>a.club_index-b.club_index);
      for(let k=0;k<rangs.length;k++)if(rangs[k].club_index!==k){await db.majClub(L.id,rangs[k].club_index,{club_index:k});rangs[k].club_index=k}
      const reg=Object.assign({},RYTHME,REGLAGES_LIGUE,L.reglages||{});
      const g0=Math.floor(Math.random()*2147483647);R=graine(g0);
      /* LABO : les clubs qui viennent du vestiaire (on lit la copie au moment du départ : la plus récente) */
      const copies={};if(reg.depart==='vestiaire'&&db.copieVestiaire)for(const x of rangs)if(x.vestiaire&&x.user_id){try{copies[x.club_index]=await db.copieVestiaire(x.user_id,x.vestiaire)}catch(e){}}
      const S=nouvelleLigue({nom:L.nom,taille:reg.taille,reglages:reg,clubs:rangs.map(x=>({nom:x.nom_club,couleur:x.couleur,peuple:x.peuple,pseudo:x.pseudo,copie:copies[x.club_index]||null}))});
      delete S._noms;
      if(S.phase==='saison'){const h=planifier(S,now);S.srv={phase:'saison',etape:'mercato',echeance:h.mercato,version:0,graine:g0,n:1,pause:null};S.encheres={tour:'mercato-1'}}
      else{S.srv={phase:'draft',etape:null,echeance:now+reg.draftH*HEURE,version:0,graine:g0,n:1,pause:null};S.encheres={tour:'draft-1'}}
      if(!(await db.creerEtat(L.id,S)))return ko('La partie a déjà commencé.');
      for(const x of rangs){const T=S.teams[x.club_index];if(T.nom!==x.nom_club)await db.majClub(L.id,x.club_index,{nom_club:T.nom})}
      await publier(db,L.id,S);return{ok:true,echeance:iso(S.srv.echeance)}}
    case'lancer':{if(!adjoint)return ko('Réservé au commissaire.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      const r=await avancer(db,L.id,now,true);return r.pause?ko('La ligue est en pause : reprenez d\'abord.'):r}
    case'pause':{if(!adjoint)return ko('Réservé au commissaire.');
      return modifier(db,L.id,S=>{const s=S.srv;if(s.pause)return{erreur:'La ligue est déjà en pause.'};s.pause={reste:Math.max(0,(s.echeance||now)-now)};return{ok:true}})}
    case'reprendre':{if(!adjoint)return ko('Réservé au commissaire.');
      return modifier(db,L.id,S=>{const s=S.srv;if(!s.pause)return{erreur:'La ligue n\'est pas en pause.'};
        /* on décale tout de la durée de la pause */
        const decal=now+s.pause.reste-(s.echeance||now);s.echeance=now+s.pause.reste;s.pause=null;
        if(S.horaires){Object.keys(S.horaires).forEach(k=>{const t=Date.parse(S.horaires[k]);if(t)S.horaires[k]=iso(t+decal)})}
        return{ok:true,echeance:iso(s.echeance)}})}
    case'reglages':{if(!adjoint)return ko('Réservé au commissaire.');
      if(q.preset&&!PRESETS[q.preset])return ko('Préréglage inconnu.');
      const neuf=reglagesPropres(q.preset?PRESETS[q.preset]:q.reglages,!enCours);const reglages=Object.assign({},L.reglages||{},neuf);
      await db.majLigue(L.id,{reglages});
      if(!enCours)return{ok:true,reglages};
      return modifier(db,L.id,S=>{Object.assign(S.reglages,neuf);
        /* une échéance précise peut aussi être imposée (« le match de ce soir est repoussé à demain 21 h ») */
        if(q.echeance){const t=Date.parse(q.echeance);if(!t||t<now-60000)return{erreur:'Échéance invalide.'};const s=S.srv;const decal=t-(s.echeance||now);
          if(s.pause)s.pause.reste=Math.max(0,t-now);else s.echeance=t;
          if(S.horaires&&S.phase==='saison'){if(s.etape==='mercato'){S.horaires.mercato=iso(t);const m=Date.parse(S.horaires.match);if(m)S.horaires.match=iso(Math.max(t,m+decal))}else S.horaires.match=iso(t)}
          else if(S.phase==='inter')S.horaires=Object.assign({},S.horaires,{reprise:iso(t)})}
        return{ok:true,reglages:S.reglages}})}
    /* --- commissaire seul --- */
    case'adjoint':{if(!chef)return ko('Réservé au commissaire.');const x=clubs.find(c=>c.club_index===q.club);if(!x||!x.user_id)return ko('Club introuvable.');
      if(x.user_id===uid)return ko('Vous êtes déjà le commissaire.');await db.majClub(L.id,x.club_index,{adjoint:!!q.oui});return{ok:true}}
    case'exclure':{if(!chef)return ko('Réservé au commissaire.');const x=clubs.find(c=>c.club_index===q.club);if(!x||!x.user_id)return ko('Club introuvable.');
      if(x.user_id===uid)return ko('Vous ne pouvez pas vous exclure vous-même.');return retirer(db,L,x,enCours)}
    case'confier':{if(!chef)return ko('Réservé au commissaire.');if(!enCours)return ko('Avant le départ, donnez simplement le code d\'invitation de la ligue.');
      const{etat:S}=await db.etat(L.id);const T=S&&S.teams[q.club];if(!T)return ko('Club introuvable.');if(estH(T))return ko('Ce club a déjà un propriétaire.');
      const code=codeAleatoire(8);const x=clubs.find(c=>c.club_index===q.club);
      if(!x)await db.ajouterClub({ligue_id:L.id,club_index:T.id,user_id:null,pseudo:'',nom_club:T.nom,couleur:T.couleur,peuple:T.peuple||'humain',adjoint:false});
      await db.poserReprise(L.id,T.id,code);
      return{ok:true,code}}
    /* LABO : la loi de la saison, choisie par le commissaire parmi les trois proposées */
    case'loi':{if(!chef)return ko('Réservé au commissaire.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      return modifier(db,L.id,S=>{const k=String(q.loi||'');if(!S.loisChoix||!S.loisChoix.includes(k)||!LOIS[k])return{erreur:'Cette loi n\'est pas proposée en ce moment.'};
        if(S.phase==='saison'&&!S.loi){S.loi=k;S.loisChoix=null;S.loiProchaine=null;ligueNews(S,'Le commissaire a promulgué la loi de la saison : '+LOIS[k].nom+'.');return{ok:true,msg:'Loi en vigueur dès maintenant : '+LOIS[k].nom+'.'}}
        S.loiProchaine=k;return{ok:true,msg:'La saison prochaine sera placée sous la loi : '+LOIS[k].nom+'. Vous pouvez encore changer d\'avis jusqu\'à la reprise.'}})}
    /* 30/12 (Juju) : la ligue sans les clubs de l'ordinateur (quand : 'maintenant', 'fin' ou 'non') */
    case'sansIA':{if(!chef)return ko('Réservé au commissaire.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      return modifier(db,L.id,S=>{const r=retirerIA(S,String(q.quand||'fin'));if(r.recommence&&S.srv)S.srv.valides=[];return r})}
    /* LABO : corriger une caisse (une erreur, une récompense, une amende) ; tout le monde en est informé */
    case'caisse':{if(!chef)return ko('Réservé au commissaire.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      const po=Math.round(Number(q.po));if(!Number.isFinite(po)||!po||Math.abs(po)>300)return ko('Montant entre −300 et +300 po, différent de 0.');
      const motif=propre(q.motif,120);
      return modifier(db,L.id,S=>{const T=S.teams[q.club];if(!T)return{erreur:'Club introuvable.'};T.or+=po;
        ligueNews(S,'Le commissaire '+(po>0?'verse '+po+' po à ':'retire '+(-po)+' po à ')+T.court+(motif?' : '+motif:'')+'.');
        return{ok:true,or:T.or}})}
    /* LABO : qui est prêt ? (on ne montre jamais le contenu des ordres ni le montant des mises) */
    case'suivi':{if(!adjoint)return ko('Réservé au commissaire.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      const{etat:S}=await db.etat(L.id);if(!S)return ko('La partie n\'a pas encore commencé.');
      const tour=S.encheres&&S.encheres.tour;const mises=tour?await db.encheres(L.id,tour):[];
      const ord=S.phase==='saison'?await db.ordres(L.id,S.srv.version+1):{};
      return{ok:true,tour:tour||null,match:S.phase==='saison',clubs:clubs.filter(c=>c.user_id).map(c=>({club:c.club_index,pseudo:c.pseudo,nom:c.nom_club,ordres:!!ord[c.club_index],mises:mises.filter(m=>m.club===c.club_index).length,valide:(S.srv.valides||[]).some(x=>x.club===c.club_index),vu:c.dernier_passage||null})),mode:(S.reglages&&S.reglages.mode)||'fixe',
        /* LABO (13/12) : statistiques d'usage et bilans de fin de saison, pour le commissaire seulement */
        usage:S.usage||{},bilans:S.bilans||{},noms:Object.fromEntries(S.teams.filter(T=>T.humain).map(T=>[T.id,T.court]))}}
    case'happening':{if(!chef)return ko('Réservé au créateur de la ligue.');if(!enCours)return ko('La partie n\'a pas encore commencé.');
      return modifier(db,L.id,S=>{const m=happening(S,S.teams[q.club],q.happening);return m?{erreur:m}:{ok:true}})}
  }
  return ko('Demande inconnue.');
}
/* un club perd son propriétaire : avant le départ on libère la place, ensuite l'ordinateur prend le relais */
async function retirer(db,L,club,enCours){
  if(!enCours){await db.supprimerClub(L.id,club.club_index);return{ok:true}}
  const r=await modifier(db,L.id,S=>{const m=clubVersIA(S,S.teams[club.club_index]);return m?{erreur:m}:{ok:true}});
  if(r.erreur)return r;
  await db.majClub(L.id,club.club_index,{user_id:null,adjoint:false});
  await db.oterReprise(L.id,club.club_index);
  return r;
}
