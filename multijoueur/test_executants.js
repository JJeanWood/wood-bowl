/* 21/12 (Juju) : les exécutants du plan (EXE_K). node multijoueur/test_executants.js [dossier] */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(require('./lever_pauses.js')(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n'))+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};E.setR(ev('graine')(31));const exe=ev('executants'),K=ev('EXE_K');
const J=(po,n)=>{const p={id:Math.random(),poste:po,f:n,v:n,t:n,forme:80};return p};
/* relatif : des coureurs meilleurs que le reste → Contre solide ; le même effectif, tout relevé de 20 points, reste presque au même niveau (petite part absolue seulement) */
const P=[J('Coureur',70),J('Coureur',70),J('Cogneur',55),J('Cogneur',55),J('Cogneur',55),J('Passeur',55)];
const e=exe({},'contre',P,P);ok(e.txt==='solides'&&e.f>1,'coureurs au-dessus du reste : Contre « solides » ('+e.s+', ×'+e.f.toFixed(2)+')');
const p2=exe({},'pressing',P,P);ok(p2.txt==='faibles'&&p2.f<1,'cogneurs en dessous : Pressing « faibles » ('+p2.s+')');
const Q=P.map(p=>Object.assign({},p,{f:p.f+20,v:p.v+20,t:p.t+20}));const e2=exe({},'contre',Q,P);ok(Math.abs(e2.f-e.f)<=.11&&e2.f>=e.f,'le même effectif 20 points plus fort ne gagne qu\'un peu (×'+e.f.toFixed(2)+' → ×'+e2.f.toFixed(2)+')');
ok(exe({},'equilibre',P,P).f===1,'Équilibré : pas de postes clés');ok(exe({},'verrou',P,P).f===exe({},'mur',P,P).f,'une variante hérite de sa couleur');
ok(exe({},'lecture',[J('Passeur',40),J('Cogneur',80),J('Cogneur',80),J('Coureur',80),J('Coureur',80),J('Cogneur',80)],P).f===1,'la Lecture n\'est jamais diminuée');
const b=exe({},'contre',P.map((p,i)=>i<2?Object.assign({},p,{f:99,v:99,t:99}):p),P);ok(b.f<=K.max&&exe({},'contre',[J('Cogneur',60)],P).f>=K.min,'bornes ×'+K.min+' à ×'+K.max);
/* en match : la page « Pourquoi ? » peut citer les exécutants */
{const S0=ev('nouvellePartie')('FC E','nain');S0.teams[0].joueurs.forEach(p=>{if(p.poste==='Cogneur')['f','v','t'].forEach(k=>{p[k]=Math.max(10,p[k]-30)})}) /* des cogneurs (postes clés du Pressing) nettement en dessous du reste : exécutants faibles */;ev('choisirTitulaires')(S0.teams[0]);ev('choisirTitulaires')(S0.teams[1]);const J0=JSON.stringify(S0);let vu=0;
  for(let s=0;s<80;s++){const S=JSON.parse(J0),A=S.teams[0],B=S.teams[1]; /* 21/12 : chaque match part de la même équipe fraîche (avant : la même équipe 80 fois de suite, épuisée à 5 de forme, et le résultat dépendait du hasard des fatigues) */E.setR(ev('graine')(900+s));const r=ev('simMatch')(S,A,B,[{consigne:'normal',plan:1,tactique:'pressing',ordres:{}},{consigne:'normal',plan:1,tactique:'sol',ordres:{}}]);const x=ev('expliquerMatch')(S,r,0);
    if(r.facteurs&&r.facteurs[0].rodage&&r.rodD&&r.rodD[0].ex!=='=')vu++}ok(vu>0,'les exécutants pèsent dans le facteur « rodage » ('+vu+'/80)')}
/* (E) ce que les joueurs connaissent des plans */
{const T={joueurs:[{id:1},{id:2},{id:3}],dernier:'1,2'};ev('majPm')(T,{tac0:['verrou'],mtT:[null],joueurs:[[{id:1},{id:3}]]},0);ok(T.joueurs[0].pm.mur===1&&T.joueurs[2].pm.mur===.5&&!T.joueurs[1].pm,'+1 titulaire, +0,5 entré en jeu, sur la couleur (Verrou → Mur)');
  for(let i=0;i<30;i++)ev('majPm')(T,{tac0:['mur'],mtT:[null],joueurs:[[{id:1}]]},0);const PK=ev('PM_K');ok(ev('pmBonus')(T.joueurs[0],'mur')>3&&ev('pmBonus')(T.joueurs[0],'mur')<=PK.max,'jusqu\'à +'+PK.max+' points de note pour l\'exécution');
  ok(ev('pmConnus')(T.joueurs[0]).includes('mur'),'la fiche : « connaît bien : Mur »');
  const A=[J('Coureur',65),J('Coureur',65),J('Cogneur',60),J('Cogneur',60),J('Cogneur',60),J('Passeur',60)],B=JSON.parse(JSON.stringify(A));B[0].pm={contre:40};B[1].pm={contre:40};
  ok(exe({},'contre',B,A).s>exe({},'contre',A,A).s,'des coureurs qui connaissent la Contre en font de meilleurs exécutants')}
{const L=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json','utf8')).etat;ok(ev('migrerPm')(L)===true&&ev('migrerPm')(L)===false,'vraie ligue : migration une fois');
  const n=L.teams.reduce((a,T)=>a+T.joueurs.filter(p=>p.pm).length,0);ok(L.teams.every(T=>T.joueurs.every(p=>!p.pm||Object.values(p.pm).every(x=>ev('pmNiv')(x)<=.5+1e-6))),'plafonnée à mi-chemin ('+n+' joueurs connaissent déjà un plan)');
  const V=ev('vuePour')(L,0);ok(V.teams.every(T=>T.id===0||T.joueurs.every(p=>!p.pm)),'vuePour : ce que connaissent les joueurs des autres reste secret')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : exécutants du plan (postes clés, relatif, bornes, Lecture intacte)\n');process.exit(err?1:0);
