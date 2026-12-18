/* Question 1 : qu'est-ce qui a fait gagner en saison 1 ?  node labo10/analyse/q1_rejouer.js [dossier du moteur] [N=300] > resultat.json
   Chaque match réel de la saison 1 (S.hist : plans, consignes, pots-de-vin) est rejoué N fois, avec des graines différentes,
   sur les effectifs de fin de saison (blessures et suspensions effacées, forme 80, composition automatique).
   Scénarios par match (mêmes graines d'un scénario à l'autre : on compare à hasard égal) :
     reel   : plans et consignes réellement joués
     neutreD/neutreE : le club (domicile / extérieur) joue « équilibré, normal, sans pot-de-vin », l'adversaire garde ses choix -> apport de SES choix
     sansLegD/sansLegE : la (les) légende(s) du club remplacée(s) par un titulaire moyen de la ligue au même poste -> apport de la légende
     sansPvD/sansPvE : la légende garde ses notes mais perd son pouvoir (et son statut de légende)
     trouLegD/trouLegE : la légende retirée sans remplaçant (l'effectif se débrouille avec ce qui reste)
     force  : les deux équilibrés, sans légende -> la force pure des effectifs
     plans  : pour chaque club, chaque plan qu'il connaît (consigne réelle) -> meilleur / pire plan possible ce jour-là
   Plus : la composition du club (ses titulaires de fin de saison) contre la composition automatique, face à chaque adversaire. */
const fs=require('fs');const DIR=process.argv[2]||'/tmp/wbmain',N=+process.argv[3]||300;
const E=require('./lib.js')(DIR);const ev=E.ev;
const S=E.lireLigue('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json');ev('courant')(S);
const simMatch=ev('simMatch'),graine=ev('graine'),choisir=ev('choisirTitulaires'),tacPermise=ev('tacPermise'),connaitTac=ev('connaitTac'),onzeDe=ev('onzeDe'),TAC=ev('TACTIQUES'),estH=ev('estH');
E.setExpl(true);
/* équipes « remises à plat » */
const base={};S.teams.forEach(T=>{const X=JSON.parse(JSON.stringify(T));X.joueurs=X.joueurs.filter(p=>!p.mort);X.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=80;delete p.attendMatch});base[T.id]=X});
const avecLeg=id=>base[id].joueurs.some(p=>p.leg);
/* 18/12 : « sans légende » = la légende remplacée par un titulaire MOYEN de la ligue au même poste (moyenne des joueurs des amis à ce poste, hors légendes) :
   on compare la légende à un bon joueur ordinaire, pas à une place vide */
const nouveauJoueur=ev('nouveauJoueur'),ajusterNote=ev('ajusterNote'),notePoste=ev('notePoste');
const moyPoste={};S.teams.filter(T=>T.humain).forEach(T=>T.joueurs.forEach(p=>{if(p.leg||p.mort)return;const m=moyPoste[p.poste]=moyPoste[p.poste]||{s:0,n:0};m.s+=notePoste(p);m.n++}));
const remplacants={};
function remplacant(p){if(remplacants[p.id])return JSON.parse(JSON.stringify(remplacants[p.id]));E.setR(graine(p.id*31+7));const q=nouveauJoueur(S,p.race==='chaos'?'orque':p.race,0,{poste:p.poste,sexe:p.sexe});
  const m=moyPoste[p.poste];ajusterNote(q,m?m.s/m.n:65);q.forme=80;q.blesse=0;q.suspendu=0;q.id=900000+p.id;q.titulaire=!!p.titulaire;q.trait='aucun';delete q.pv;remplacants[p.id]=JSON.parse(JSON.stringify(q));return q}
function equipe(id,mod){const X=JSON.parse(JSON.stringify(base[id]));if(mod&&mod.sansLeg)X.joueurs=X.joueurs.map(p=>p.leg?remplacant(p):p);if(mod&&mod.trouLeg)X.joueurs=X.joueurs.filter(p=>!p.leg);if(mod&&mod.sansPouvoir)X.joueurs.forEach(p=>{if(p.leg){delete p.pv;delete p.leg;delete p.legB;delete p.serein}});if(!(mod&&mod.compoPropre))choisir(X);return X}
const NEUTRE={c:'normal',t:'equilibre',p:false};
/* N matchs : renvoie [v,n,d] du point de vue du domicile, et les issues tirage par tirage (0 v dom, 1 nul, 2 v ext) */
function jouer(d,e,oD,oE,mD,mE,n,pr,graine0){const res=[0,0,0],iss=[];
  const A0=JSON.stringify(equipe(d,mD)),B0=JSON.stringify(equipe(e,mE));
  const op=o=>({consigne:o.c||'normal',tactique:o.t||'equilibre',pot:!!o.p,plan:1,pression:pr,ordres:null,marque:null});
  for(let k=0;k<n;k++){E.setR(graine(graine0*100003+k*7919+17));const A=JSON.parse(A0),B=JSON.parse(B0);
    const r=simMatch(S,A,B,[op(oD),op(oE)]);const i=r.score[0]>r.score[1]?0:r.score[0]===r.score[1]?1:2;res[i]++;iss.push(i)}
  return{p:res.map(x=>x/n),iss}}
const pts=(p,cote)=>cote===0?3*p[0]+p[1]:3*p[2]+p[1];
const vic=(p,cote)=>cote===0?p[0]:p[2];
const H=S.hist.filter(h=>h.s===1&&h.sc);
const out={N,dir:DIR,matchs:[],clubs:S.teams.map(T=>({id:T.id,nom:T.nom,court:T.court,coach:T.pseudo||null,humain:!!T.humain,pts:T.pts,g:T.g,n:T.n,p:T.p,bp:T.bp,bc:T.bc,or:T.or,
  legendes:T.joueurs.filter(p=>p.leg).map(p=>({nom:p.nom,pv:p.pv,perso:!!p.perso,matchs:p.matchs})),stade:T.stade||null,staff:Object.fromEntries(Object.entries(T.staff||{}).map(([k,v])=>[k,v&&v.niv])),
  dep:T.gest&&T.gest.dep,histOr:T.gest&&T.gest.histOr,cout:T.joueurs.reduce((s,p)=>s+(p.cout||0),0),sal:T.joueurs.reduce((s,p)=>s+(p.sal||0),0)}))};
let gi=0;const t0=Date.now();
H.forEach((h,mi)=>{const d=h.d,e=h.e,oD=h.o[0],oE=h.o[1],pr=h.j>=12;gi++;
  const m={j:h.j,d,e,oD,oE,sc:h.sc};
  const R0=jouer(d,e,oD,oE,null,null,N,pr,gi);m.reel=R0.p;m.iss=R0.iss;
  m.neutreD=jouer(d,e,NEUTRE,oE,null,null,N,pr,gi).p;m.neutreE=jouer(d,e,oD,NEUTRE,null,null,N,pr,gi).p;
  m.sansLegD=avecLeg(d)?jouer(d,e,oD,oE,{sansLeg:1},null,N,pr,gi).p:m.reel;m.sansLegE=avecLeg(e)?jouer(d,e,oD,oE,null,{sansLeg:1},N,pr,gi).p:m.reel;
  m.trouLegD=avecLeg(d)?jouer(d,e,oD,oE,{trouLeg:1},null,N,pr,gi).p:m.reel;m.trouLegE=avecLeg(e)?jouer(d,e,oD,oE,null,{trouLeg:1},N,pr,gi).p:m.reel;
  m.sansPvD=avecLeg(d)?jouer(d,e,oD,oE,{sansPouvoir:1},null,N,pr,gi).p:m.reel;m.sansPvE=avecLeg(e)?jouer(d,e,oD,oE,null,{sansPouvoir:1},N,pr,gi).p:m.reel;
  m.force=jouer(d,e,NEUTRE,NEUTRE,{sansLeg:1},{sansLeg:1},N,pr,gi).p;
  /* plans possibles de chaque côté (consigne réelle, l'adversaire garde son plan) */
  m.plans=[{},{}];const n2=Math.round(N/2);
  [0,1].forEach(c=>{const id=c?e:d,T=base[id],P=onzeDe(equipe(id)).tit;
    Object.keys(TAC).filter(k=>connaitTac(T,k)&&tacPermise(T,k,P)).forEach(k=>{const o=Object.assign({},c?oE:oD,{t:k});
      const r=c?jouer(d,e,oD,o,null,null,n2,pr,gi):jouer(d,e,o,oE,null,null,n2,pr,gi);m.plans[c][k]=pts(r.p,c)})});
  out.matchs.push(m);
  if(mi%8===0)console.error('match',mi+1,'/',H.length,Math.round((Date.now()-t0)/1000)+' s')});
/* composition propre (titulaires de fin de saison) contre composition automatique, contre chaque adversaire, plans neutres */
out.compo={};S.teams.filter(T=>T.humain).forEach(T=>{let a=0,b=0,n=0;
  S.teams.forEach(U=>{if(U===T)return;[0,1].forEach(c=>{gi++;const d=c?U.id:T.id,e=c?T.id:U.id;
    const r1=jouer(d,e,NEUTRE,NEUTRE,c?null:{compoPropre:1},c?{compoPropre:1}:null,Math.round(N/2),false,gi).p,r2=jouer(d,e,NEUTRE,NEUTRE,null,null,Math.round(N/2),false,gi).p;
    a+=vic(r1,c?2:0);b+=vic(r2,c?2:0);n++})});
  out.compo[T.id]={propre:a/n,auto:b/n,tit:base[T.id].joueurs.filter(p=>p.titulaire).map(p=>p.nom+' ('+p.poste+')'),autoTit:onzeDe(equipe(T.id)).tit.map(p=>p.nom+' ('+p.poste+')')}});
out.moyPoste=Object.fromEntries(Object.entries(moyPoste).map(([k,m])=>[k,Math.round(m.s/m.n*10)/10]));
out.legNotes=S.teams.map(T=>T.joueurs.filter(p=>p.leg).map(p=>({nom:p.nom,poste:p.poste,note:notePoste(p),remplacant:notePoste(remplacant(p))})));
console.log(JSON.stringify(out));
console.error('fini en',Math.round((Date.now()-t0)/1000),'s');
