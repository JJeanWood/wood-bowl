/* 21/12 (décision de Juju) : les SPÉCIALISATIONS des plans (styles, SPE_K). node multijoueur/test_specialisations.js [dossier] [fichier de la vraie ligue]
   Catalogue (8 couleurs × 2 tours × 3), paliers Rodée/Parfaite (40/80, 21/12 18h26 Juju), choix gratuit puis stage tactique payant (prix croissant, maîtrise −5), aucun tirage de plus sans style,
   Lecture sans style intacte, chaque style joue sans erreur (variantes comprises), effets visibles, ordinateur et intendant, geste de ligue, confidentialité. */
const fs=require('fs');const dir=process.argv[2]||'.';const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(require('./lever_pauses.js')(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n'))+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};const log=t=>process.stdout.write(t+'\n');E.setR(ev('graine')(21));
const K=ev('SPE_K'),TOURS=ev('SPE_TOURS'),STY=ev('STYLE'),N=ev('SPE_N'),COUL=ev('SPE_COUL'),p2x=ev('pctVersXp'),pend=ev('spePendantes'),spec=ev('specialiser'),maitPct=ev('maitPct');
/* 1) le catalogue */
{const ids=COUL.flatMap(c=>TOURS[c].flat());ok(COUL.length===8&&ids.length===48&&new Set(ids).size===48,'8 couleurs × 2 tours × 3 styles = 48 styles distincts');
  ok(ids.every(id=>STY[id]&&STY[id].nom&&STY[id].plus&&STY[id].moins&&N[id]),'chaque style : un nom, un avantage, un coût, des chiffres');
  ok(COUL.every(c=>TOURS[c][0].every(id=>STY[id].t===1&&STY[id].c===c)&&TOURS[c][1].every(id=>STY[id].t===2)),'tours et couleurs cohérents')}
/* 2) paliers, choix gratuit, stage tactique */
{const S={saison:2,jour:3},T={or:200,strat:{xp:{mur:p2x(90)},xpPlan:{mur:p2x(39)},carnet:[]}};ok(pend(T).length===0,'famille à 90, stratégie à 39 : rien (les paliers se lisent sur la stratégie elle-même)');ok(pend(T).length===0,'maîtrise 39 (Brouillon) : rien à choisir');
  T.strat.xpPlan.mur=p2x(40);let P=pend(T);ok(P.length===1&&P[0].c==='mur'&&P[0].t===1,'palier Rodée (40) : premier style du Mur à choisir');
  ok(spec(S,T,'mur',2,'rempart').erreur,'pas de second style avant le premier');ok(spec(S,T,'mur',1,'rempart').erreur,'un style du 2e tour refusé au 1er');
  let r=spec(S,T,'mur',1,'murFer');ok(r.msg&&T.or===200&&T.strat.spe.mur[0]==='murFer','premier style : gratuit');ok(pend(T).length===0,'plus rien en attente');
  T.strat.xpPlan.mur=p2x(79);ok(spec(S,T,'mur',2,'rempart').erreur,'second style : il faut Parfaite (80), refusé à 79');T.strat.xpPlan.mur=p2x(80);ok(pend(T).length===1&&pend(T)[0].t===2,'palier Parfaite (80) : second style');
  r=spec(S,T,'mur',2,'serrer');ok(r.msg&&T.or===200,'second style : gratuit');
  const pp=ev('pctPlan'),prix0=ev('prixStage')(S,T),m0=pp(T,'mur'),f0=maitPct(T,'mur');r=spec(S,T,'mur',1,'murCollant');ok(r.msg&&T.or===200-prix0&&T.strat.spe.mur[0]==='murCollant'&&T.strat.spe.mur[1]==='serrer','stage tactique : '+prix0+' po, le second style reste');
  ok(pp(T,'mur')===m0-K.stage.baisse&&maitPct(T,'mur')===f0,'la maîtrise de la stratégie baisse de '+K.stage.baisse+' ('+m0+' → '+pp(T,'mur')+'), pas celle de la famille');
  const prix1=ev('prixStage')(S,T);ok(prix1>prix0,'le stage suivant coûte plus cher ('+prix1+' po)');ok(ev('prixStage')({saison:4},T)===prix0,'deux saisons plus tard, le prix redescend');
  T.or=5;ok(spec(S,T,'mur',1,'murFer').erreur&&T.strat.spe.mur[0]==='murCollant','sans l\'argent, pas de stage');
  ok(spec(S,T,'lecture',1,'lecEclair').erreur,'Lecture non maîtrisée : refusé');
  /* 21/12 (13h07) : chaque stratégie a ses styles, dans la liste de SA famille */
  T.strat.xpPlan.verrou=p2x(45);P=pend(T);ok(P.length===1&&P[0].c==='verrou','le Verrou (variante) à 45 : son propre premier style');
  ok(spec(S,T,'verrou',1,'rouleau').erreur,'un style d\'une autre famille refusé');r=spec(S,T,'verrou',1,'murRespire');ok(r.msg&&T.strat.spe.verrou[0]==='murRespire'&&T.strat.spe.mur[0]==='murCollant','Verrou « Mur qui respire », Mur « Mur collant » : choisis séparément');
  ok(ev('speDe')(T,'verrou')[0]==='murRespire'&&ev('speDe')(T,'mur')[0]==='murCollant'&&ev('speDe')(T,'bouclier').length===0,'speDe : chaque plan son style (le Bouclier, sans style)');
  T.strat.xpPlan.lecture=p2x(41);T.strat.xpPlan.chaos=p2x(41);P=pend(T).map(x=>x.c);ok(P.includes('lecture')&&P.includes('chaos')&&ev('SPE_TOURS').lecture[0].every(id=>!ev('SPE_TOURS').equilibre[0].includes(id)),'Lecture et Chaos : leurs propres listes');
  {const X={},M={};ev('gagnerXpPlan')(X,M,'orchestre',null,1);ev('gagnerXpPlan')(X,M,'orchestre',null,1);ok(X.orchestre>0&&!X.sol,'jouer l\'Orchestre rode l\'Orchestre, pas le Jeu au sol (par plan)');
   const Y={},N2={};ev('gagnerXp')(Y,N2,'orchestre',null,1);ok(Y.sol>0,'… mais la famille (Jeu au sol) progresse')}}
/* 3) sans style, aucun tirage de plus ; la Lecture sans style est intacte */
const S0=ev('nouvellePartie')('FC Spé','humain');const A=S0.teams[0],B=S0.teams[1];ev('choisirTitulaires')(A);ev('choisirTitulaires')(B);
const PL=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];const SCH=ev('SCHEMAS');ev('SCHEMA_IDS').forEach(k=>{SCH[k]._t=SCH[k].test;SCH[k].test=()=>true});
const o=t=>({consigne:'normal',pot:false,plan:1,tactique:t,ordres:{}});const propre=r=>{const x=Object.assign({},r);delete x.spe;delete x.styleZ;return JSON.stringify(x)};
[A,B].forEach(T=>{T.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0,xpPlan:{}};PL.forEach(k=>{T.strat.xp[k]=p2x(85)})});
{let same=0,n=0;for(let s=0;s<40;s++){const a=PL[s%8],b=PL[(s*3+1)%8];const SA=JSON.parse(JSON.stringify(S0));E.setR(ev('graine')(900+s));K.on=false;const r1=ev('simMatch')(SA,SA.teams[0],SA.teams[1],[o(a),o(b)]);
  const SB=JSON.parse(JSON.stringify(S0));E.setR(ev('graine')(900+s));K.on=true;const r2=ev('simMatch')(SB,SB.teams[0],SB.teams[1],[o(a),o(b)]);n++;if(propre(r1)===propre(r2))same++}
  ok(same===n,'aucun style : matchs identiques, styles ouverts ou non ('+same+'/'+n+', Lecture comprise)')}
{const T={strat:{xp:{}}},c={T,tactique:'lecture',terrain:[]};ok(ev('lecK')(c)===1&&ev('luSpe')(c,2)===2,'Lecture sans style : bonus et moment de lecture inchangés')}
/* 4) chaque style joue sans erreur (et sur une variante de sa couleur), effets visibles */
{const vu={};let bad=0;COUL.forEach(c=>TOURS[c][0].forEach(t1=>TOURS[c][1].forEach(t2=>{for(let s=0;s<6;s++){const S=JSON.parse(JSON.stringify(S0));const X=S.teams[0];X.strat.spe={[c]:[t1,t2]};X.or=50;
  E.setR(ev('graine')(3000+s));let r;try{r=ev('simMatch')(S,X,S.teams[1],[o(c),o(PL[s%8])]);const x=ev('expliquerMatch')(S,r,0);if(!x)bad++;if(JSON.stringify(r.facteurs||{}).includes('NaN'))bad++}catch(e){bad++;log('  '+c+' '+t1+'+'+t2+' : '+e.message)}
  if(r){r.sig.concat(r.ev).forEach(z=>{vu[z.k]=1});if(r.spe&&r.spe[0])vu.speRes=1}}})));
  ok(bad===0,'les 72 combinaisons jouent sans erreur, « Pourquoi ? » compris');ok(vu.pokerBut||vu.pokerRate,'Coup de poker : la passe folle part');ok(vu.relais,'Relais : un remplaçant entre à la pause');ok(vu.speFolie,'Folie : chaque mi-temps tire son sort');ok(vu.speRes,'le résultat garde ses styles (pour son club)');
  const FAM=ev('FAMILLE');let vbad=0;Object.keys(FAM).filter(k=>SCH[k]).forEach((k,j)=>{const S=JSON.parse(JSON.stringify(S0));const X=S.teams[0];const c=FAM[k];X.strat.spe={[k]:[TOURS[c][0][j%3],TOURS[c][1][(j+1)%3]]};X.strat.xp[c]=p2x(85);
    E.setR(ev('graine')(4000+j));try{const r=ev('simMatch')(S,X,S.teams[1],[o(k),o('sol')]);if(r.tac0[0]!==k||!r.spe[0])vbad++}catch(e){vbad++;log('  '+k+' : '+e.message)}});ok(vbad===0,'une variante joue avec son propre style (choisi dans la liste de sa couleur)')}
/* effets mesurables (300 matchs) */
const moy=(c,sp,b,f)=>{let x=0;for(let s=0;s<300;s++){const S=JSON.parse(JSON.stringify(S0));const X=S.teams[0];if(sp)X.strat.spe={[c]:sp};E.setR(ev('graine')(7000+s));const r=ev('simMatch')(S,X,S.teams[1],[o(c),o(b)]);x+=f(r)}return x/300};
{const card=r=>r.st[0].jaunes+r.st[0].expuls;ok(moy('contre',['contreEclair','sangfroidC'],'sol',card)<moy('contre',['contreEclair','venin'],'sol',card),'Sang-froid : moins de cartons que Venin');
  const ecl=r=>r.st[0].eclairs||0;ok(moy('contre',['contreEclair','sangfroidC'],'pressing',ecl)>moy('contre',['assassin','sangfroidC'],'pressing',ecl),'Contre éclair : plus de contres que Contre assassin');
  const coups=r=>r.st[0].coups;ok(moy('mur',['murFer','massue'],'sol',coups)>moy('mur',['murFer','rempart'],'sol',coups),'Coup de massue : plus de coups que Rempart')}
/* 5) l'ordinateur et l'intendant choisissent selon l'effectif ; un club humain attend son choix */
{const S=ev('nouvellePartie')('FC Ordi','orque');S.teams.forEach(T=>{T.strat=T.strat||{xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};T.strat.xp.sol=p2x(39.5);T.strat.xpPlan=Object.assign(T.strat.xpPlan||{},{sol:p2x(39.5)})});
  for(let j=0;j<6&&!S.fini;j++)ev('jouerJournee')(S);const I=S.teams.filter(T=>!ev('estH')(T));
  ok(I.some(T=>T.strat.spe&&Object.keys(T.strat.spe).length),'l\'ordinateur a choisi des styles ('+I.map(T=>Object.entries(T.strat.spe||{}).map(([c,L])=>c+':'+L.join('+')).join(' ')).filter(Boolean).slice(0,3).join(' / ')+')');
  ok(I.every(T=>ev('spePendantes')(T).length===0),'l\'ordinateur n\'a rien en attente');const H=S.teams[0];ok(!(H.strat.spe&&Object.keys(H.strat.spe).length),'votre club : rien n\'est choisi à votre place en solo');
  const T=S.teams[1];const P0=onze=>0;const L=ev('SPE_TOURS').pressing[1];ok(L.includes(ev('speAuto')(T,'pressing',2)),'speAuto choisit parmi les 3')}
/* 6) la ligue : geste, intendant, confidentialité, gazette */
let LG=null;try{LG=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat}catch(e){log('  (fichier de la vraie ligue absent)')}
if(LG){const S=ev('migrer')(JSON.parse(JSON.stringify(LG)));ok(S.teams.every(T=>!(T.strat&&T.strat.spe)),'vraie ligue : rien de spécialisé au départ');ok(S.xpPlanV1===1&&S.teams.every(T=>!T.strat||Object.keys(T.strat.xpPlan||{}).every(k=>ev('pctPlan')(T,k)<=100))&&S.expRendue===1,'maîtrise par stratégie migrée, expérience rendue (30/12)');
  log('  Vraie ligue, maîtrise par stratégie : '+S.teams.filter(T=>ev('estH')(T)).map(T=>T.court+' '+Object.keys(T.strat.xpPlan||{}).filter(k=>ev('pctPlan')(T,k)>=20).map(k=>k+' '+ev('pctPlan')(T,k)).join('/')).join(' · '));
  const H=S.teams.filter(T=>ev('estH')(T));const prets=H.map(T=>T.court+' '+ev('spePendantes')(T).map(x=>x.c+' '+x.m).join(', ')).filter(t=>/\d/.test(t));log('  Vraie ligue, stratégies déjà au palier Rodée (1er style possible dès la S2) : '+(prets.join(' · ')||'aucune'));
  const T=H.find(T=>ev('spePendantes')(T).length)||H[0];const x=ev('spePendantes')(T)[0];
  if(x){const fc=ev('couleurSpe')(x.c);const r=ev('appliquerAction')(S,T,{k:'specialiser',c:x.c,t:x.t,id:TOURS[fc][x.t-1][1]});ok(r.ok&&T.strat.spe[x.c][x.t-1]===TOURS[fc][x.t-1][1],'geste « specialiser » (gratuit au palier)');
    const or0=T.or=Math.max(T.or||0,300);const r2=ev('appliquerAction')(S,T,{k:'specialiser',c:x.c,t:x.t,id:TOURS[fc][x.t-1][0]});ok(r2.ok&&T.or<or0,'geste « specialiser » : stage tactique payé');
    ok(ev('appliquerAction')(S,T,{k:'specialiser',c:'sol',t:1,id:'murFer'}).erreur,'geste incohérent refusé')}
  const V=ev('vuePour')(S,H[0].id);ok(V.teams.every(U=>U.id===H[0].id||!U.strat),'vuePour : les styles des autres clubs restent secrets');
  /* l'intendant choisit pour un absent depuis 3 matchs */
  const U=H.find(u=>u!==T&&ev('spePendantes')(u).length);if(U){const g=ev('G')(S,U);g.auto=K.auto-1;ev('piloteAuto')(S,U);ok(U.strat.spe&&Object.keys(U.strat.spe).length&&ev('spePendantes')(U).length===0,'absent depuis 3 matchs : l\'intendant choisit ('+Object.entries(U.strat.spe).map(([c,L])=>c+':'+L.join('+')).join(' ')+')')}
  /* la gazette et « Pourquoi ? » ne nomment jamais le style d'un adversaire */
  S.multi=true;const a=H[0],b=H[1];[a,b].forEach(X=>{X.strat=X.strat||{xp:{}};PL.forEach(k=>{X.strat.xp[k]=p2x(85)})});a.strat.spe={sol:['rouleau','usure']};b.strat.spe={mur:['murFer','rempart']};
  const leurs=['Mur de fer','Rempart'],miens=['Rouleau','Usure'];let fuite=0,cite=0,vusL=0;
  for(let s=0;s<80;s++){E.setR(ev('graine')(9000+s));const r=ev('simMatch')(S,a,b,[o('sol'),o('mur')]);const xa=ev('expliquerMatch')(S,r,0),xb=ev('expliquerMatch')(S,r,1);let ta='',tb='';
    try{ta=JSON.stringify(xa)+JSON.stringify(ev('tableauNoir')(S,r,{},0))}catch(e){ta=JSON.stringify(xa)}try{tb=JSON.stringify(xb)+JSON.stringify(ev('tableauNoir')(S,r,{},1))}catch(e){tb=JSON.stringify(xb)}
    if(leurs.some(n=>ta.includes('« '+n))||miens.some(n=>tb.includes('« '+n)))fuite++;if(miens.some(n=>ta.includes('« '+n)))cite++;if(/style à eux|patte|style maison|signature bien à eux/.test(ta))vusL++}
  ok(fuite===0,'jamais le nom du style d\'un adversaire (80 matchs)');ok(cite>0,'son propre style est nommé quand il a pesé ('+cite+' fois sur 80)');ok(vusL>0,'celui d\'en face : une allusion, sans nom ('+vusL+' fois)')}
ev('SCHEMA_IDS').forEach(k=>{SCH[k].test=SCH[k]._t});
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : spécialisations (catalogue, styles par stratégie, paliers sur la stratégie, stage tactique, sans tirage de plus, Lecture intacte, 72 combinaisons, ordinateur, intendant, ligue, secret)\n');process.exit(err?1:0);
