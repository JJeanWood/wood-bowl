/* Test de bascule : une ligue commencée avec l'ancien code continue avec le nouveau.
     node multijoueur/test_bascule.js                    -> ancien code = origin/main (git), nouveau = ce dossier
     node multijoueur/test_bascule.js --ancien REF        -> ancien code pris dans un autre commit (ex. 7b93e66)
     node multijoueur/test_bascule.js ligue.json          -> la vraie ligue : le fichier « Télécharger la ligue » du commissaire
   Deux bascules simulées : en pleine saison (journée 5) et à l'intersaison. À chaque fois :
     1. au moment de la bascule, le nouveau code lit exactement la même ligue (caisses, effectifs, notes, forme, blessures, entraînement,
        composition, plan, consigne, classement, ordres déjà envoyés) ;
     2. puis il joue la suite (journées, mercato, enchères, intersaison, nouvelle saison) sans erreur, sans nombre cassé, effectifs plafonnés. */
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const{fausseBase}=require('./fausse_base.js');
const RACINE=path.join(__dirname,'..');
const args=process.argv.slice(2);
const refAncien=args.includes('--ancien')?args[args.indexOf('--ancien')+1]:'origin/main';
const fichier=args.find((a,i)=>!a.startsWith('--')&&args[i-1]!=='--ancien');
let erreurs=0;const verifier=(c,msg)=>{if(!c){erreurs++;if(erreurs<=40)console.log('  ✗',msg)}};
const H=3600000;

/* --- les deux moteurs, assemblés comme pour Supabase --- */
function moteur(lire){
  const cons=lire('multijoueur/construire.js');
  const F=eval(cons.match(/const FICHIERS=(\[[^\]]*\])/)[1]),EXP=cons.match(/const EXPORTS='([^']*)'/)[1];
  const src=F.map(f=>lire(f).replace(/^'use strict';\s*/,'')).join('\n');
  return new Function(src+'\nreturn {'+EXP+',courant,migrer:typeof migrer!=="undefined"?migrer:null,classement,G,estH,FAMILLE:typeof FAMILLE_V!=="undefined"?FAMILLE_V:typeof FAMILLE!=="undefined"?FAMILLE:null};')()}
const lireNouveau=f=>fs.readFileSync(path.join(RACINE,f),'utf8');
const lireAncien=f=>execSync('git show '+refAncien+':'+f,{cwd:RACINE,encoding:'utf8',maxBuffer:64<<20});
const NOUVEAU=moteur(lireNouveau);
let ANCIEN=null;try{ANCIEN=moteur(lireAncien)}catch(e){if(!fichier){console.log('Ancien code introuvable ('+refAncien+') : '+e.message);process.exit(1)}}

/* --- ce qui doit être identique au moment de la bascule --- */
/* 26/12 : un joueur « laissé partir » restait par erreur dans deux clubs (l'ami et l'ordinateur) ; le nouveau code répare (rangerMouvements) : lui seul est écarté de la comparaison */
const enDouble=S=>new Set(S.teams.filter(T=>T.humain).flatMap(T=>T.joueurs.filter(p=>S.teams.some(X=>!X.humain&&X.joueurs.some(q=>q.id===p.id&&q.nom===p.nom))).map(p=>p.id)));
function photo(J,S){const D=enDouble(S);S=JSON.parse(JSON.stringify(S));J.courant(S);const out={};
  S.teams.forEach(T=>{if(!T.humain)return;const V=J.vuePour(S,T.id),M=V.teams[T.id],g=M.gest||{};
    out[T.id]={or:M.or,nom:M.nom,pts:T.pts,
      joueurs:M.joueurs.filter(p=>!D.has(p.id)).map(p=>[p.id,p.nom,p.poste,p.race,p.f,p.v,p.t,Math.round(p.forme),p.blesse||0,p.susp||0,!!p.titulaire,p.entr||null,p.sal,p.age,!!p.mort].join('|')),
      choix:JSON.stringify({t:(g.choix||{}).tactique,c:(g.choix||{}).consigne,m:(g.choix||{}).marque}),
      staff:JSON.stringify(Object.keys(M.staff||{}).map(k=>[k,M.staff[k]&&M.staff[k].nom])),
      strat:JSON.stringify([...new Set(Object.keys((M.strat||{}).xp||{}).filter(k=>M.strat.xp[k]>0).map(k=>(NOUVEAU.FAMILLE&&NOUVEAU.FAMILLE[k])||k))].sort()), /* 21/12 : par famille (une variante rode désormais sa famille ; Lecture et Chaos : famille neutre, FAMILLE_V) */ /* 21/12 : la maîtrise des plans est volontairement recalculée à la bascule (migrerMaitrise, plafond 60) : on vérifie que les plans connus restent les mêmes */sponsor:JSON.stringify(g.sponsor||null)}});
  out.classement=J.classement(S).map(T=>T.id+':'+T.pts).join(',');out.phase=S.phase+'/'+S.srv.etape+'/'+S.srv.version+'/'+S.saison+'/'+S.jour;
  return out}
function comparer(a,b,quand){Object.keys(a).forEach(k=>{const x=JSON.stringify(a[k]),y=JSON.stringify(b[k]);
  if(x!==y){if(typeof a[k]==='object'&&a[k]&&!Array.isArray(a[k]))Object.keys(a[k]).forEach(c=>{const u=JSON.stringify(a[k][c]),v=JSON.stringify(b[k]&&b[k][c]);verifier(u===v,quand+' : club '+k+', '+c+' change à la bascule\n      avant '+u.slice(0,300)+'\n      après '+String(v).slice(0,300))});
    else verifier(false,quand+' : '+k+' change à la bascule ('+x+' → '+y+')')}})}
/* aucun nombre cassé dans tout l'état */
function nombresSains(x,chemin,trouves){if(trouves.length>3)return;if(typeof x==='number'){if(!Number.isFinite(x))trouves.push(chemin);return}
  if(x&&typeof x==='object')for(const k of Object.keys(x))nombresSains(x[k],chemin+'.'+k,trouves)}

/* --- une ligue de faux amis --- */
async function creerLigue(J,db,now,nAmis,graine,taille){
  const D=(uid,q)=>J.demande(db,uid,q,now);
  const c=await D('u0',{action:'creer',nom:'Ligue de bascule',pseudo:'Juju',club:{nom:'Les Gros Bras',peuple:'orque',couleur:'#aa0000'},reglages:Object.assign({budget:250},taille?{taille}:{})});
  const L=c.ligue;const P=['humain','nain','elfe','elfenoir','gobelin','orque'];
  for(let i=1;i<nAmis;i++)await D('u'+i,{action:'rejoindre',code:c.code,pseudo:'Ami'+i,club:{nom:['Les Pigeons fringants','La Horde','Le Mur','Barbefer','Orques du Nord','Aigles d\'Ombre','Grignoux'][i-1],peuple:P[i%P.length]}});
  const dm=await D('u0',{action:'demarrer',ligue:L});verifier(dm.ok,'démarrage : '+(dm.erreur||''));return L}
/* les amis jouent : mises, ordres, gestes ; le serveur avance à l'heure */
async function etape(J,db,L,alea,opts){
  const B=db.B,pub=()=>B.ligues.find(l=>l.id===L),S=B.etats[L].etat;
  const tour=S.encheres&&S.encheres.tour;
  if(tour){const lot=S.phase==='draft'?S.draft.vivier:(S.marche||[]);B.clubs.forEach(x=>{if(!x.user_id||alea()<.3)return;
    lot.slice().sort(()=>alea()-.5).slice(0,S.phase==='draft'?12:2).forEach(p=>B.encheres.push({ligue_id:L,club_index:x.club_index,tour,joueur_id:p.id,montant:Math.round((p.plancher||10)*(1+alea()))}))})}
  if(S.phase==='saison'){B.clubs.forEach(x=>{if(!x.user_id||alea()<.35)return;const T=S.teams[x.club_index];const vivants=T.joueurs.filter(p=>!p.mort&&!(p.blesse>0));
    const contenu={titulaires:vivants.slice(0,6).map(p=>p.id),consigne:['prudent','normal','brutal'][Math.floor(alea()*3)],tactique:['equilibre','mur','pressing','sol','aerien','contre'][Math.floor(alea()*6)],
      entr:Object.fromEntries(T.joueurs.map(p=>[p.id,['f','v','t','repos'][Math.floor(alea()*4)]]))};
    if(opts.nouveau){contenu.entrMode=['conseil','libre','repos'][Math.floor(alea()*3)];if(alea()<.3){const adv=S.teams.find(U=>U!==T);if(adv&&adv.joueurs[0]){contenu.marque=adv.joueurs[0].id;contenu.marqueur=vivants[0]&&vivants[0].id}}}
    B.ordres=B.ordres.filter(o=>!(o.ligue_id===L&&o.club_index===x.club_index&&o.journee===pub().version+1));
    B.ordres.push({ligue_id:L,club_index:x.club_index,journee:pub().version+1,contenu})});
    /* quelques gestes de gestion : rebondissements, offres privées */
    for(const x of B.clubs){if(!x.user_id||alea()<.5)continue;const S2=B.etats[L].etat,g=(S2.teams[x.club_index].gest)||{};
      if(g.evt)await J.demande(db,x.user_id,{action:'gestion',ligue:L,geste:{k:'evenement',oui:alea()<.5}},opts.now);
      const P=g.marcheP||[];if(P.length&&alea()<.3)await J.demande(db,x.user_id,{action:'gestion',ligue:L,geste:{k:'prive',id:P[0].id}},opts.now);
      if(opts.nouveau&&alea()<.15)await J.demande(db,x.user_id,{action:'gestion',ligue:L,geste:{k:'courrier',texte:'Vive le Gourdin !'}},opts.now)}}
  const ech=pub().echeance?new Date(pub().echeance).getTime():opts.now+H;const now=Math.max(ech,opts.now)+30000;
  const t=await J.tick(db,now);(t||[]).forEach(r=>verifier(!r.erreur,(opts.nouveau?'nouveau':'ancien')+' code : erreur du serveur : '+r.erreur));
  return now}
function controles(db,L,quand){const S=db.B.etats[L].etat;const trouves=[];nombresSains(S,'etat',trouves);verifier(!trouves.length,quand+' : nombre cassé '+trouves.join(', '));
  S.teams.forEach(T=>{const pl=T.joueurs.filter(p=>!p.mort&&!p.pret&&!p.mercenaire&&!p.krom).reduce((s,p)=>s+(p.race==='rat'?.5:1),0);verifier(pl<=(/nouveau/.test(quand)?14:10)+.01 /* 17/12 : 14 places avec la réserve */,quand+' : effectif de '+T.nom+' trop grand ('+pl+')');
    verifier(typeof T.or==='number',quand+' : caisse de '+T.nom);
    /* 18/12 : avec le nouveau code, les plafonds sont relevés une fois (capV2) et ne dépassent jamais 95 pour un joueur normal */
    if(/nouveau/.test(quand))T.joueurs.forEach(p=>{if(p.mort||p.leg||p.divin||p.mythe||p.krom||p.temp||!p.cap)return;verifier(p.capV2===1,quand+' : plafonds de '+p.nom+' relevés');['f','v','t'].forEach(k=>verifier(p.cap[k]<=Math.max(p[k],95),quand+' : plafond de '+p.nom+' ≤ 95'))})})}

async function scenario(nom,arret,nAmis,graine,taille){
  const db=fausseBase(),B=db.B;let now=Date.UTC(2026,11,4,8);const alea=NOUVEAU.graine(graine);
  const L=await creerLigue(ANCIEN,db,now,nAmis,graine,taille);const pub=()=>B.ligues.find(l=>l.id===L);
  let n=0;while(!arret(B.etats[L].etat)&&n++<200){now=await etape(ANCIEN,db,L,alea,{now,nouveau:false});controles(db,L,'ancien code')}
  const S0=B.etats[L].etat;verifier(arret(S0),nom+' : la bascule n\'a pas été atteinte');
  /* --- bascule --- */
  const avant=photo(ANCIEN,S0),apres=photo(NOUVEAU,S0);comparer(avant,apres,nom);
  const ordres0=JSON.stringify(B.ordres);
  /* le nouveau code joue la suite : fin de saison, intersaison, nouvelle saison et 4 journées */
  const s0=S0.saison;let fin=false;n=0;
  while(!fin&&n++<200){now=await etape(NOUVEAU,db,L,alea,{now,nouveau:true});controles(db,L,nom+', nouveau code');const S=B.etats[L].etat;fin=S.saison>s0&&S.phase==='saison'&&S.jour>=4}
  const S=B.etats[L].etat;verifier(fin,nom+' : la nouvelle saison n\'a pas été atteinte ('+S.phase+' saison '+S.saison+' jour '+S.jour+')');
  if(S0.phase!=='inter'){if(s0<2){verifier(!S.artefact&&S.reliques&&S.reliques.liste.length===1&&S.reliques.liste[0].k==='casque',nom+' : le Casque de Krom (1re pièce de son corps) donné au premier de la saison 1, et rien d\'autre')}
    else verifier(S.reliques&&S.reliques.liste.length>=1,nom+' : une relique de Krom donnée au premier à l\'intersaison')} /* bascule après l'entrée en intersaison : la première relique viendra à la fin de la saison suivante */
  console.log((erreurs?'✗ ':'✓ ')+nom+' ('+S.teams.length+' clubs dont '+S.teams.filter(T=>T.humain).length+' amis) : bascule à '+avant.phase+', puis '+n+' étapes avec le nouveau code, jusqu\'à la saison '+S.saison+' journée '+S.jour+(S.reliques?' · reliques : '+S.reliques.liste.map(r=>r.k+'→'+S.teams[r.club].court).join(', '):''));
  return ordres0}

/* --- le solo : une partie sauvegardée avec l'ancien code se recharge (migrer) et se joue avec le nouveau --- */
function moteurSolo(lire){return new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>lire(f)).join('\n')+
  '\nreturn{nouvellePartie,courant,migrer,graine,setR:f=>{R=f},jouerJournee,choisirTitulaires,conseilEntr,resoudreEvenement,passerIntersaison:typeof passerIntersaison!=="undefined"?passerIntersaison:null,nouvelleSaison:typeof nouvelleSaison!=="undefined"?nouvelleSaison:null};')()}
function soloJouer(E,S,n,alea){const T=S.teams[0];let k=0;
  while(k++<n){if(S.phase==='saison'&&!S.fini){T.joueurs.forEach(p=>{if(!p.mort)p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(T);if(S.evt)E.resoudreEvenement(S,alea()<.5);E.jouerJournee(S)}
    else if(S.fini&&S.phase==='saison'&&E.passerIntersaison)E.passerIntersaison(S);else if(S.phase==='inter'&&E.nouvelleSaison)E.nouvelleSaison(S);else break}}
function solo(){if(!ANCIEN)return;const A=moteurSolo(lireAncien),N=moteurSolo(lireNouveau);let n=0;
  ['humain','orque','elfe','nain','gobelin','elfenoir'].forEach((race,i)=>{[6,20].forEach(jours=>{n++;
    const alea=A.graine(100+i);A.setR(A.graine(7+i));const S=A.nouvellePartie('Test',race);A.courant(S);
    try{soloJouer(A,S,jours,alea)}catch(e){verifier(false,'solo, ancien code : '+e.message);return}
    const txt=JSON.stringify(S);let S2;
    try{S2=N.migrer(JSON.parse(txt));N.courant(S2)}catch(e){verifier(false,'solo : la sauvegarde ne se recharge pas : '+e.message);return}
    verifier(S2.teams[0].or===S.teams[0].or&&S2.teams[0].joueurs.length===S.teams[0].joueurs.length&&S2.saison===S.saison&&S2.jour===S.jour,'solo ('+race+', '+jours+' journées) : caisse, effectif et calendrier gardés');
    verifier(S2.entrMode==='conseil','solo : entraînement « Conseillé » pour une partie d\'avant');
    N.setR(N.graine(3+i));try{soloJouer(N,S2,40,alea)}catch(e){verifier(false,'solo ('+race+'), nouveau code après rechargement : '+e.message+' '+String(e.stack).split('\n')[1])}
    const tr=[];nombresSains(S2,'solo',tr);verifier(!tr.length,'solo : nombre cassé '+tr.join(', '))})});
  console.log((erreurs?'✗ ':'✓ ')+'solo : '+n+' parties sauvegardées avec l\'ancien code, rechargées et jouées 40 étapes de plus avec le nouveau')}

async function fichierReel(f){
  const x=JSON.parse(fs.readFileSync(f,'utf8'));const S=x.etat||x;verifier(x.format==='wood-bowl-ligue'&&S&&S.teams&&S.srv,'fichier de ligue Wood Bowl');if(erreurs)return;
  const db=fausseBase(),B=db.B,id=x.ligue||'L1',s=S.srv;
  B.ligues.push({id,code:'BASCUL',nom:x.nom||'Ligue',commissaire:'u0',reglages:S.reglages||{},phase:s.pause?'pause':s.phase,etape:s.etape,echeance:s.echeance?new Date(s.echeance).toISOString():null,version:s.version,etat:null});
  B.etats[id]={etat:JSON.parse(JSON.stringify(S)),rev:1};
  S.teams.forEach(T=>{if(T.humain)B.clubs.push({ligue_id:id,club_index:T.id,user_id:T.id===0?'u0':'u'+T.id,pseudo:T.coach||('Ami'+T.id),adjoint:false,dernier_passage:null})});
  if(ANCIEN){comparer(photo(ANCIEN,S),photo(NOUVEAU,S),'vraie ligue')}
  else{try{photo(NOUVEAU,S)}catch(e){verifier(false,'le nouveau code ne lit pas la ligue : '+e.message)}}
  if(s.pause){B.ligues[0].phase=s.phase;B.etats[id].etat.srv.pause=false}
  const alea=NOUVEAU.graine(5);let now=Math.max(Date.now(),s.echeance||0);const s0=S.saison;let n=0,fin=false;
  while(!fin&&n++<200){now=await etape(NOUVEAU,db,id,alea,{now,nouveau:true});controles(db,id,'vraie ligue, nouveau code');const E=B.etats[id].etat;fin=E.saison>s0&&E.phase==='saison'&&E.jour>=3}
  const E=B.etats[id].etat;verifier(fin,'vraie ligue : la saison suivante n\'a pas été atteinte ('+E.phase+' saison '+E.saison+' jour '+E.jour+')');
  if(s0<2){verifier(!E.artefact&&E.reliques&&E.reliques.liste.length===3&&E.reliques.liste.some(r=>r.k==='casque'),'vraie ligue : fin de saison 1, trois pièces de Krom en jeu (une par titre ; 18/12, étape 8)');
    console.log('   Krom (nouveau code dès J13) : '+((E.reliques&&E.reliques.log||[]).slice(0,3).reverse().join(' | ')||'?'))}
  /* 18/12 (étape 8) : le vrai scénario. La saison 1 se finit (dernière journée + Semaine du Gourdin) avec le code de l'appli (main), PUIS la mise à jour passe à l'intersaison :
     le Casque au premier (ancienne règle), puis une pièce au vainqueur de la Coupe du Gourdin et une au champion des playoffs (completerIntersaison). */
  /* 27/12 : un fichier déjà à l'intersaison a déjà ses trois pièces, ce scénario ne le concerne plus. */
  if(ANCIEN&&s0<2&&S.phase!=='inter'){const db2=fausseBase(),B2=db2.B;B2.ligues.push(Object.assign({},B.ligues[0],{etat:null}));B2.etats[id]={etat:JSON.parse(JSON.stringify(S)),rev:1};B.clubs.forEach(c=>B2.clubs.push(Object.assign({},c)));
    if(s.pause){B2.ligues[0].phase=s.phase;B2.etats[id].etat.srv.pause=false}
    let now2=Math.max(Date.now(),s.echeance||0),m=0;const al2=NOUVEAU.graine(6);
    while(B2.etats[id].etat.phase!=='inter'&&m++<60){now2=await etape(ANCIEN,db2,id,al2,{now:now2,nouveau:false})}
    const I=B2.etats[id].etat;verifier(I.phase==='inter','vraie ligue, code de l\'appli : la saison 1 se termine (phase '+I.phase+')');
    const prem=I.po&&I.po.cl?I.po.cl[0]:null,coupe=I.coupe&&I.coupe.vainqueur?(I.teams.find(T=>T.court===I.coupe.vainqueur)||{}).id:null,champ=I.po&&I.po.fin?I.po.fin.champion:null;
    const nom=i=>i!=null&&I.teams[i]?I.teams[i].court:'?';
    verifier(I.reliques&&I.reliques.liste.length===1&&I.reliques.liste[0].k==='casque','code de l\'appli : le Casque seul à la fin de la saison 1');
    now2=await etape(NOUVEAU,db2,id,al2,{now:now2,nouveau:true});const N2=B2.etats[id].etat,L2=(N2.reliques&&N2.reliques.liste)||[];const de=i=>L2.filter(r=>r.club===i).length;
    const attendu={};[prem,coupe,champ].forEach(i=>{if(i!=null)attendu[i]=(attendu[i]||0)+1});
    verifier(L2.length===Object.values(attendu).reduce((a,b)=>a+b,0)&&Object.entries(attendu).every(([i,n])=>de(+i)===n)&&L2.some(r=>r.k==='casque'&&r.club===prem),
      'bascule à l\'intersaison : Casque au premier ('+nom(prem)+'), une pièce au vainqueur de la coupe ('+nom(coupe)+'), une au champion des playoffs ('+nom(champ)+') — obtenu : '+L2.map(r=>r.k+'→'+r.nom).join(', '));
    verifier(N2.teams.some(T=>T.adjoint===2),'bascule à l\'intersaison : les entraîneurs adjoints sont posés pour la saison 2');
    console.log('   Krom (fin de saison avec l\'appli, puis MAJ) : '+((N2.reliques&&N2.reliques.log||[]).slice(0,3).reverse().join(' | ')||'?'))}
  console.log((erreurs?'✗ ':'✓ ')+'vraie ligue « '+(x.nom||'?')+' » : '+S.teams.filter(T=>T.humain).length+' amis, lue à l\'identique, puis '+n+' étapes jouées avec le nouveau code (jusqu\'à la saison '+E.saison+', journée '+E.jour+')');
}

(async()=>{
  if(fichier)await fichierReel(fichier);
  else{
    solo();
    /* le cas de la ligue de Juju : 8 clubs (6 amis + 2 de l'ordinateur), bascule avec 5 journées à jouer */
    await scenario('ligue de Juju : bascule à 5 journées de la fin',S=>S.phase==='saison'&&S.calendrier&&S.jour>=S.calendrier.length-5&&S.srv.etape==='preparation',6,7,8);
    await scenario('ligue de Juju, autre tirage : bascule pendant le mercato, à 5 journées de la fin',S=>S.phase==='saison'&&S.calendrier&&S.jour>=S.calendrier.length-5&&S.srv.etape==='mercato',6,99,8);
    await scenario('bascule en pleine saison (journée 5)',S=>S.phase==='saison'&&S.jour>=5&&S.srv.etape==='preparation',6,11);
    await scenario('bascule à l\'intersaison',S=>S.phase==='inter',6,23);
    await scenario('bascule pendant le mercato',S=>S.phase==='saison'&&S.jour>=3&&S.srv.etape==='mercato',5,37);
    await scenario('bascule juste avant la fin de saison',S=>S.phase==='saison'&&S.calendrier&&S.jour>=S.calendrier.length-1,9,41);
  }
  console.log(erreurs?'ÉCHEC : '+erreurs+' problème(s)':'Tout est bon : la ligue passe de l\'ancien au nouveau code sans rien perdre ni casser.');
  process.exit(erreurs?1:0);
})();
