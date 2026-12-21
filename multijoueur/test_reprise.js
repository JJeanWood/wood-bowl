/* 19/12 : le coup de pouce d'un nouvel ami qui reprend un club de l'ordinateur (coupDePouce, ligue.js).
   node multijoueur/test_reprise.js [fichier de ligue réel] [--mesure N]
   1. règles : caisse, niveau des joueurs (jamais au-dessus du plus faible ami), ferveur, entraîneur adjoint, mot de bienvenue, rien en solo ;
   2. par le serveur : le commissaire confie un club de l'ordinateur, un ami le reprend avec le code ;
   3. mesure : place du repreneur à la fin de la saison régulière suivante (vraie ligue « HEIN?! », reprise de Groslard à l'intersaison),
      sans reprise / reprise sans coup de pouce / reprise avec coup de pouce. */
const fs=require('fs'),path=require('path');
const RACINE=path.join(__dirname,'..');
const args=process.argv.slice(2);
const FICHIER=args.find((a,i)=>!a.startsWith('--')&&args[i-1]!=='--mesure')||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const NMES=args.includes('--mesure')?+args[args.indexOf('--mesure')+1]:16; /* 21/12 (lisibilité) : 6 tirages ne suffisaient plus à séparer « sans » et « avec » du bruit */
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(RACINE,f),'utf8')).join('\n');
const E=new Function(src+'\nreturn{coupDePouce,niveauClub,POUCE_K,clubVersHumain,clubVersIA,adjointActif,nouvelleLigue,depouillerDraft,depouillerMercato,nouvelleSaison,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,classement,courant,G,estH,migrer:typeof migrer!=="undefined"?migrer:null,completerIntersaison:typeof completerIntersaison!=="undefined"?completerIntersaison:null};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
if(process.env.MARGE)E.POUCE_K.marge=+process.env.MARGE; /* essais de réglage */
const reel=()=>{const x=JSON.parse(fs.readFileSync(FICHIER,'utf8'));const S=x.etat||x;E.courant(S);return S};
const moy=a=>a.reduce((s,x)=>s+x,0)/a.length;

/* 1. les règles, sur la vraie ligue (intersaison de la saison 1) */
if(fs.existsSync(FICHIER)){
  const S=reel(),T=S.teams.find(X=>!X.humain&&/Groslard/.test(X.nom))||S.teams.find(X=>!X.humain);
  const amis=S.teams.filter(X=>X.humain),or0=T.or,n0=E.niveauClub(T),bas=Math.min(...amis.map(E.niveauClub));
  const autres=JSON.stringify(amis);
  ok(!E.clubVersHumain(S,T,'Nouvel ami'),'reprise de '+T.court);
  const P=T.pouce,moyOr=moy(amis.map(X=>Math.max(0,X.or)));
  ok(P&&T.or===Math.max(60,Math.round(moyOr*.9))&&or0<T.or,'caisse : '+or0+' → '+T.or+' po (90 % de la moyenne des amis, '+Math.round(moyOr)+' po)');
  ok(E.niveauClub(T)<=bas+.01&&E.niveauClub(T)>=n0,'niveau : '+n0.toFixed(1)+' → '+E.niveauClub(T).toFixed(1)+' (plus faible ami : '+bas.toFixed(1)+')');
  ok(T.joueurs.every(p=>['f','v','t'].every(k=>p[k]<=99&&(!p.cap||p.cap[k]>=p[k]))),'notes ≤ 99 et sous leur plafond');
  ok(T.pop>=Math.round(moy(amis.map(X=>X.pop))*.8),'ferveur : '+P.avant.pop+' → '+T.pop);
  ok(JSON.stringify(amis)===autres,'rien ne change chez les amis');
  ok(Array.isArray(T.pouceAdj)&&T.pouceAdj[0]===S.saison+1,'intersaison : entraîneur adjoint pour la saison '+(S.saison+1));
  S.saison++;ok(E.adjointActif(T),'l\'adjoint est actif la saison suivante');S.saison++;ok(!E.adjointActif(T),'puis il repart');S.saison-=2;
  const g=E.G(S,T);ok(g.bienvenue&&/Bienvenue au club, Nouvel ami/.test(g.bienvenue.t)&&g.bienvenue.finS===S.saison+1,'mot de bienvenue dans la boîte aux lettres : « '+(g.bienvenue&&g.bienvenue.t.slice(0,90))+'… »');
  ok((g.lignesGaz||[]).some(t=>/NOUVEAU COACH/.test(t))&&(S.ligueNews||[]).some(x=>/Nouveau coach/.test(x.t)),'brève de la ligue et ligne de gazette');
  ok(!(S.ligueNews||[]).some(x=>/po|caisse|adjoint/.test(x.t)&&/Nouveau coach/.test(x.t)),'la brève commune reste discrète (pas de chiffres)');
  /* un club déjà fort (ancien club d'ami très riche) : rien n'est retiré */
  {const S2=reel(),A=S2.teams.find(X=>X.humain);A.or=500;const niv=E.niveauClub(A);E.clubVersIA(S2,A);E.clubVersHumain(S2,A,'Riche');ok(A.or===500&&Math.abs(E.niveauClub(A)-niv)<.01,'club déjà riche et fort : rien n\'est retiré, rien n\'est ajouté aux joueurs')}
}else console.log('(fichier de ligue absent : règles vérifiées sur une ligue simulée seulement)');

/* en pleine saison, après la mi-saison : adjoint pour cette saison et la suivante ; rien en solo */
function ligue(seed){E.setR(E.graine(seed));const L=E.nouvelleLigue({nom:'K',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain','gobelin','elfenoir'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%6===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}E.courant(L);return L}
{const L=ligue(11);for(let k=0;k<8&&L.phase==='saison';k++)E.jouerJournee(L);const T=L.teams.find(X=>!X.humain);T.or=0;
  E.clubVersHumain(L,T,'Zoé');ok(T.pouceAdj&&T.pouceAdj.join()===[L.saison,L.saison+1].join(),'reprise après la mi-saison : adjoint pour cette saison et la suivante ('+T.pouceAdj+')');ok(T.or>=60,'caisse ≥ 60 po ('+T.or+')');
  for(let k=0;k<3&&L.phase==='saison';k++)E.jouerJournee(L);ok(T.humain&&!isNaN(T.or),'la saison continue sans erreur avec le repreneur')}
{const L=ligue(12);E.jouerJournee(L);const T=L.teams.find(X=>!X.humain);E.clubVersHumain(L,T,'Léo');ok(T.pouceAdj&&T.pouceAdj.join()===String(L.saison),'reprise en début de saison : adjoint pour cette saison seulement')}
{const S={multi:false,teams:[{id:0,humain:true,joueurs:[],or:0}]};ok(E.coupDePouce(S,S.teams[0])===null,'rien en solo')}

/* 2. par le serveur : confier puis rejoindre avec le code (fausse base) */
(async()=>{
  try{const J=require('./construire.js').charger(),{fausseBase}=require('./fausse_base.js');
    if(fs.existsSync(FICHIER)){const x=JSON.parse(fs.readFileSync(FICHIER,'utf8')),S=x.etat||x,db=fausseBase(),B=db.B,id='L1',s=S.srv;
      B.ligues.push({id,code:'REPRIS',nom:x.nom||'Ligue',commissaire:'u0',reglages:S.reglages||{},phase:s.pause?'pause':s.phase,etape:s.etape,echeance:s.echeance?new Date(s.echeance).toISOString():null,version:s.version,etat:null});
      B.etats[id]={etat:JSON.parse(JSON.stringify(S)),rev:1};S.teams.forEach(T=>{if(T.humain)B.clubs.push({ligue_id:id,club_index:T.id,user_id:'u'+T.id,pseudo:'Ami'+T.id,adjoint:false,dernier_passage:null})});
      const now=Date.now(),G6=S.teams.find(X=>!X.humain);
      const cf=await J.demande(db,'u0',{action:'confier',ligue:id,club:G6.id},now);ok(cf.ok&&cf.code,'commissaire : code de reprise pour '+G6.court);
      const rj=await J.demande(db,'u99',{action:'rejoindre',code:cf.code,pseudo:'Nouvel ami'},now);ok(rj.ok,'le nouvel ami rejoint avec le code'+(rj.erreur?' ('+rj.erreur+')':''));
      const T=B.etats[id].etat.teams[G6.id];ok(T.humain&&T.pouce&&T.gest&&T.gest.bienvenue,'côté serveur : club humain, coup de pouce posé ('+(T.pouce&&T.pouce.avant.or)+' → '+T.or+' po)');
      const V=J.vuePour(B.etats[id].etat,G6.id);ok(V.teams[G6.id].gest&&V.teams[G6.id].gest.bienvenue,'le repreneur reçoit son mot de bienvenue')}
  }catch(e){ok(false,'serveur : '+e.message)}

  /* 3. la mesure : place à la fin de la saison régulière suivante */
  if(fs.existsSync(FICHIER)&&NMES>0){
    const scen={ia:[],sans:[],avec:[]},niv={sans:[],avec:[]},amiBas=[];
    for(let k=1;k<=NMES;k++)for(const sc of['ia','sans','avec']){
      const S=reel();E.setR(E.graine(1000+k));const T=S.teams.find(X=>!X.humain&&/Groslard/.test(X.nom))||S.teams.find(X=>!X.humain);
      if(sc!=='ia'){E.POUCE_K.on=sc==='avec';E.clubVersHumain(S,T,'Repreneur');E.POUCE_K.on=true;niv[sc].push(E.niveauClub(T))}
      try{E.depouillerMercato(S,[])}catch(e){}
      E.nouvelleSaison(S);let n=0;
      while(S.phase==='saison'&&S.jour<S.calendrier.length&&n++<40){try{E.depouillerMercato(S,[])}catch(e){}E.jouerJournee(S);if(S.evt)S.evt=null}
      const cl=E.classement(S);scen[sc].push(cl.indexOf(T)+1);if(sc==='avec')amiBas.push(Math.max(...S.teams.filter(X=>X.humain&&X!==T).map(X=>cl.indexOf(X)+1)))}
    const d=a=>a.slice().sort((x,y)=>x-y).join(',');
    const lignes=['Mesure : vraie ligue « HEIN?! » (intersaison de la saison 1), '+NMES+' saisons 2 simulées par scénario (tous les amis en pilote automatique).',
      'Club repris : Groslard (0 po, ordinateur). Place à la fin de la saison régulière (8 clubs) :',
      '  resté à l\'ordinateur          : moyenne '+moy(scen.ia).toFixed(1)+'  ('+d(scen.ia)+')',
      '  repris sans coup de pouce      : moyenne '+moy(scen.sans).toFixed(1)+'  ('+d(scen.sans)+')',
      '  repris avec coup de pouce      : moyenne '+moy(scen.avec).toFixed(1)+'  ('+d(scen.avec)+')',
      '  niveau des 10 meilleurs au départ : '+moy(niv.sans).toFixed(1)+' → '+moy(niv.avec).toFixed(1),
      '  dernier des amis (avec coup de pouce) : place moyenne '+moy(amiBas).toFixed(1)];
    log(lignes.join('\n'));
    ok(moy(scen.avec)<=moy(scen.sans)+.01,'le coup de pouce aide le repreneur');
    ok(moy(scen.avec)>=3,'il ne passe pas devant les amis : place moyenne '+moy(scen.avec).toFixed(1)+' (au mieux 3e en moyenne)');
    if(args.includes('--mesure'))try{fs.writeFileSync(path.join(RACINE,'labo10/nuit_1912/mesure_reprise.txt'),lignes.join('\n')+'\n')}catch(e){}
  }
  log(err?'ÉCHEC : '+err+' problème(s)':'Tout est bon : coup de pouce du repreneur (caisse, niveau, ferveur, adjoint, bienvenue), reprise par le serveur, mesure sur la vraie ligue.');
  process.exit(err?1:0)})();
