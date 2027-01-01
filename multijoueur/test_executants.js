/* 21/12 (Juju) : les exécutants du plan (EXE_K). node multijoueur/test_executants.js [dossier] */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(require('./lever_pauses.js')(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n'))+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};E.setR(ev('graine')(31));const exe=ev('executants'),K=ev('EXE_K');
const J=(po,n)=>{const p={id:Math.random(),poste:po,f:n,v:n,t:n,forme:80};return p};
/* 01/01 (Juju) : LES HOMMES DU PLAN (HOMMES) : une qualité de certains joueurs */
const Jq=(po,f,v,t,o)=>Object.assign({id:Math.random(),poste:po,f,v,t,forme:80,age:25,race:'humain'},o||{});
const eq=(f)=>[Jq('Cogneur',f,60,45),Jq('Cogneur',f,60,45),Jq('Pilier',f,45,40),Jq('Coureur',40,80,55),Jq('Coureur',40,80,55),Jq('Passeur',40,65,80)];
const fo=exe({},'belier',eq(92),eq(75)),fa=exe({},'belier',eq(58),eq(75));
ok(fo.e>0&&fa.e<0&&fo.s-fa.s>12,'Bélier : la force des cogneurs et du pilier fait sa puissance ('+fa.s+' → '+fo.s+')');
ok(Math.abs(exe({},'aerien',eq(92),eq(75)).s-exe({},'aerien',eq(58),eq(75)).s)<Math.abs(fo.s-fa.s)/2,'et pas celle du Jeu aérien');
const C1=eq(75),C2=eq(75);C2.forEach(p=>{if(p.poste==='Coureur')p.v=95});ok(exe({},'contre',C2,C1).e>exe({},'contre',C1,C1).e,'Contre : la vitesse des coureurs');
const A1=eq(75),A2=eq(75);A2[5].t=97;ok(exe({},'aerien',A2,A1).e>exe({},'aerien',A1,A1).e,'Aérien : l\'adresse du passeur');
ok(exe({},'equilibre',C1,C1).e===0&&exe({},'chaos',C1,C1).e===0,'Équilibré et Chaos ne reposent sur personne');
ok(exe({},'pressing',C1.filter(p=>p.poste!=='Cogneur'),C1).e<0,'aucun cogneur : un Pressing faible');
ok(ev('SCHEMA_IDS').concat(ev('PLANS_BASE')).every(k=>k==='equilibre'||k==='chaos'||ev('HOMMES')[k]),'toute stratégie a ses hommes');
const Lf=eq(75);Lf[5].t=20;ok(exe({},'lecture',Lf,eq(75)).f>=1&&exe({},'lecture',Lf,eq(75)).e>=0,'la Lecture n\'est jamais diminuée');
ok(ev('PLANS_BASE').every(k=>{const e=exe({},k,eq(99),eq(40));return Math.abs(e.e)<=K.max+1e-9&&e.f<=K.max_f&&e.f>=K.min}),'bornes');
/* en match : la page « Pourquoi ? » peut citer les exécutants */
{const S0=ev('nouvellePartie')('FC E','nain');S0.teams[0].joueurs.forEach(p=>{if(p.poste==='Cogneur')p.f=25}) /* des cogneurs (postes clés du Pressing) sans force */;ev('choisirTitulaires')(S0.teams[0]);ev('choisirTitulaires')(S0.teams[1]);const J0=JSON.stringify(S0);let vu=0;
  for(let s=0;s<80;s++){const S=JSON.parse(J0),A=S.teams[0],B=S.teams[1]; /* 21/12 : chaque match part de la même équipe fraîche (avant : la même équipe 80 fois de suite, épuisée à 5 de forme, et le résultat dépendait du hasard des fatigues) */E.setR(ev('graine')(900+s));const r=ev('simMatch')(S,A,B,[{consigne:'normal',plan:1,tactique:'pressing',ordres:{}},{consigne:'normal',plan:1,tactique:'sol',ordres:{}}]);const x=ev('expliquerMatch')(S,r,0);
    const fx=r.facteurs&&r.facteurs[0].executants;if(fx&&fx.a<1)vu++;if(JSON.stringify(x).match(/undefined|NaN/))vu=-999}ok(vu>60,'des cogneurs faibles coûtent au Pressing (facteur « Vos joueurs clés », '+vu+'/80)')}
/* (E) ce que les joueurs connaissent des plans */
{const T={joueurs:[{id:1},{id:2},{id:3}],dernier:'1,2'};ev('majPm')(T,{tac0:['verrou'],mtT:[null],joueurs:[[{id:1},{id:3}]]},0);ok(T.joueurs[0].pm.mur===1&&T.joueurs[2].pm.mur===.5&&!T.joueurs[1].pm,'+1 titulaire, +0,5 entré en jeu, sur la couleur (Verrou → Mur)');
  for(let i=0;i<30;i++)ev('majPm')(T,{tac0:['mur'],mtT:[null],joueurs:[[{id:1}]]},0);const PK=ev('PM_K');ok(ev('pmBonus')(T.joueurs[0],'mur')>3&&ev('pmBonus')(T.joueurs[0],'mur')<=PK.max,'jusqu\'à +'+PK.max+' points de note pour l\'exécution');
  ok(ev('pmConnus')(T.joueurs[0]).includes('mur'),'la fiche : « connaît bien : Mur »');
  const A=[J('Coureur',65),J('Coureur',65),J('Cogneur',60),J('Cogneur',60),J('Cogneur',60),J('Passeur',60)],B=JSON.parse(JSON.stringify(A));B[0].pm={contre:40};B[1].pm={contre:40};
  ok(exe({},'contre',B,A).s>exe({},'contre',A,A).s,'des coureurs qui connaissent la Contre en font de meilleurs exécutants')}
{const L=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json','utf8')).etat;ok(ev('migrerPm')(L)===true&&ev('migrerPm')(L)===false,'vraie ligue : migration une fois');
  const n=L.teams.reduce((a,T)=>a+T.joueurs.filter(p=>p.pm).length,0);ok(L.teams.every(T=>T.joueurs.every(p=>!p.pm||Object.values(p.pm).every(x=>ev('pmNiv')(x)<=.5+1e-6))),'plafonnée à mi-chemin ('+n+' joueurs connaissent déjà un plan)');
  const V=ev('vuePour')(L,0);ok(V.teams.every(T=>T.id===0||T.joueurs.every(p=>!p.pm)),'vuePour : ce que connaissent les joueurs des autres reste secret')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : exécutants du plan (une qualité de certains joueurs, bornes, Lecture intacte)\n');process.exit(err?1:0);
