/* 21/12 (décision de Juju) : la maîtrise des plans par club. node multijoueur/test_maitrise.js [dossier du jeu] [fichier de la vraie ligue]
   Montée / oubli, modulation du contre (kContre, et dans simMatch), hors contre, confidentialité (vuePour, éclaireur, pronostic),
   pilote qui garde son répertoire, migration de la vraie ligue (plafond 60, une seule fois), partie neuve à zéro. */
const fs=require('fs');const dir=process.argv[2]||'.';const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};const log=t=>process.stdout.write(t+'\n');
E.setR(ev('graine')(21));
const K=ev('MAITRISE_K'),gagner=ev('gagnerXp'),pct=ev('xpVersPct'),kC=ev('kContre'),hors=ev('horsContre'),maitPct=ev('maitPct');
/* 1) la montée : vite au début, de moins en moins */
{const X={},M={};const suite=[];for(let n=1;n<=16;n++){gagner(X,M,'pressing',null,0);suite.push(pct(X.pressing))}
  ok(suite[2]>=20&&suite[2]<=30,'~25 après 3 matchs ('+suite[2]+')');ok(suite[9]>=55&&suite[9]<=66,'~60 après 10 matchs ('+suite[9]+')');ok(suite[15]>=80&&suite[15]<=90,'~85 après 16 matchs ('+suite[15]+')');
  const d=suite.map((v,i)=>v-(suite[i-1]||0));ok(d[0]>d[12],'de moins en moins vite ('+d[0]+' puis '+d[12]+')');
  const V={},W={};for(let n=0;n<5;n++)gagner(V,W,'sol',null,1);const D={},Z={};for(let n=0;n<5;n++)gagner(D,Z,'sol',null,-1);ok(pct(V.sol)>pct(D.sol),'un peu plus vite en gagnant');
  const T={},U={};gagner(T,U,'sol','mur',0);ok(T.mur>0&&T.mur<T.sol,'le plan de mi-temps compte moins');
/* 2) 30/12 (Juju) : plus d'oubli, même après trois saisons sans jouer le plan */
  {const x0=X.pressing,Y=Object.assign({},X),N=Object.assign({},M),P={pressing:16},Q={};for(let n=0;n<48;n++){gagner(Y,N,'mur',null,0);ev('gagnerXpPlan')(P,Q,'mur',null,0)}ok(K.oubli===0&&Y.pressing===x0&&P.pressing===16,'un plan délaissé trois saisons garde toute sa maîtrise')}
  K.oubli=.025; /* la suite vérifie l'ancien oubli, gardé dans le code */
  const avant=pct(X.pressing);for(let n=0;n<16;n++)gagner(X,M,'mur',null,0);const apres=pct(X.pressing);
  ok(apres<avant&&apres>=55,'une saison sans le jouer : '+avant+' → '+apres+' (environ un niveau)');for(let n=0;n<200;n++)gagner(X,M,'mur',null,0);
  ok(X.pressing>=K.plancher*M.pressing-1e-9&&pct(X.pressing)>0,'jamais sous '+Math.round(K.plancher*100)+' % du record ('+pct(X.pressing)+')')}
/* 3) le répertoire : 3 plans tournants restent hauts, 6 plans non */
{const rot=(n,m)=>{const X={},M={},P=['sol','contre','pressing','aerien','mur','equilibre'].slice(0,n);for(let j=0;j<m;j++)gagner(X,M,P[j%n],null,0);return Math.min(...P.map(k=>pct(X[k])))};
  const r2=rot(3,32),r3=rot(3,200),r6=rot(6,200);log('  Rotation de 3 plans : '+r2+' après 2 saisons, '+rot(3,48)+' après 3, '+r3+' à la longue ; de 6 plans : '+rot(6,32)+' après 2 saisons, '+r6+' à la longue');
  ok(r3>=85,'3 plans en rotation : tous ≥ 85 à la longue ('+r3+')');ok(r2>=45,'3 plans en rotation : ≥ 45 après 2 saisons ('+r2+')');ok(r6<=55,'6 plans en rotation : ≤ 55 à la longue ('+r6+')')}
K.oubli=0;
/* 4) la modulation du contre (cibles de Juju : 90/20 > 50/50 > 20/90 ; 90/90 > 50/50) et le hors contre */
/* 31/12 (Juju) : fort par défaut, la maîtrise de la victime l'amortit */
ok(kC(0,0)>=.7&&kC(90,20)>kC(50,50)&&kC(50,50)>kC(90,90)&&kC(90,90)>kC(20,90)&&kC(90,20)>2*kC(20,90),'kContre ordonné : '+[[90,20],[90,90],[50,50],[20,90]].map(a=>a.join('/')+' '+kC(...a).toFixed(2)).join(', '));
ok(kC(100,0)<=1.05&&kC(0,100)>=.25,'contre borné entre 0,25 et 1,05');ok(hors(0)<1&&hors(100)>1&&Math.abs(hors(50)-1)<1e-9&&hors(100)-1<=.02,'hors contre modeste : '+hors(0).toFixed(3)+' … '+hors(100).toFixed(3));
/* la famille : une signature profite d'une partie de la maîtrise de sa couleur */
/* 21/12 : une variante (signature colorée) a la maîtrise de sa couleur, et ses paliers la suivent */
{const T={strat:{xp:{pressing:16}}};ok(maitPct(T,'curee')===pct(16),'la Curée a la maîtrise du Pressing ('+maitPct(T,'curee')+')');ok(ev('maitrise')(T,'curee')===3,'et ses paliers suivent la couleur (85 : Parfaite)');
  const X={},M={};gagner(X,M,'curee',null,0);ok(X.pressing>0,'jouer la Curée fait progresser le Pressing')}
/* 5) dans le match : res.kC suit kContre ; le verdict garde des mots, jamais de chiffre de maîtrise */
{const S=ev('nouvellePartie')('FC Test','nain');ok(S.maitV2===1,'partie neuve : déjà au nouveau système');const A=S.teams[0],B=S.teams[1];ev('choisirTitulaires')(B);
  A.strat={xp:{pressing:ev('pctVersXp')(90)},max:{},carnet:[],vus:[],dec:{},silence:0};B.strat={xp:{aerien:ev('pctVersXp')(20)},max:{},carnet:[],vus:[],dec:{},silence:0};
  ev('EXE_K').on=false; /* 21/12 : les exécutants testés à part (test_executants) */
  const o=t=>({consigne:'normal',pot:false,plan:1,tactique:t,ordres:{}});let vu=0,bonK=0,num=0;
  for(let n=0;n<40;n++){E.setR(ev('graine')(100+n));const r=ev('simMatch')(S,A,B,[o('pressing'),o('aerien')]);if(r.duel[0]>0){vu++;if(Math.abs(r.kC[0]-kC(90,20))<.011)bonK++}
    const v=r.vp[0];if(Object.values(v).some(x=>typeof x==='number'&&[90,20].includes(x)))num++;if(v.rod!=='aveugle')num++}
  ev('EXE_K').on=true;ok(vu>=30&&bonK===vu,'le contre du Pressing (90) sur l\'Aérien (20) vaut kContre(90,20) ('+bonK+'/'+vu+')');ok(num===0,'le verdict ne contient pas de chiffre de maîtrise (indices seulement)')}
/* 6) migration de la vraie ligue */
let L=null;try{L=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat}catch(e){log('  (fichier de la vraie ligue absent : migration non testée)')}
if(L){const S=JSON.parse(JSON.stringify(L));delete S.maitV2;const V0=ev('vuePour')(JSON.parse(JSON.stringify(S)),0);
  ok(ev('migrerMaitrise')(S)===true&&S.maitV2===1,'migration faite une fois');const avant=JSON.stringify(S.teams.map(T=>T.strat));ok(ev('migrerMaitrise')(S)===false&&JSON.stringify(S.teams.map(T=>T.strat))===avant,'pas deux fois');
  const tout=S.teams.flatMap(T=>Object.keys(T.strat.xp).map(k=>maitPct(T,k)));ok(Math.max(...tout)<=60,'plafonnée à 60 au départ (max '+Math.max(...tout)+')');
  const gui=S.teams.find(T=>/Guiboles/.test(T.nom));ok(gui&&maitPct(gui,'lecture')===60,'les Guiboles : Lecture du jeu à 60 (jouée 14 fois sur 16)');
  /* 30/12 : l'expérience de la saison 1 rendue à tous, sans plafond, une seule fois, jamais moins qu'avant */
  ev('migrerVariantes')(S);ev('migrerNeutre')(S);const xp0=S.teams.map(T=>Object.assign({},T.strat.xp));ok(ev('migrerXpPlan')(S)===true&&S.expRendue===1&&S.maitDepuis===null,'expérience rendue une fois');
  ok(S.teams.every((T,i)=>Object.keys(xp0[i]).every(k=>T.strat.xp[k]>=xp0[i][k])),'aucun club ne perd rien');ok(maitPct(gui,'lecture')>=78,'les Guiboles : Lecture du jeu à '+maitPct(gui,'lecture'));
  const x1=JSON.stringify(S.teams.map(T=>T.strat));ok(ev('migrerXpPlan')(S)===false&&JSON.stringify(S.teams.map(T=>T.strat))===x1,'pas deux fois');
  ok(JSON.stringify(V0.teams[0].strat.xp)===JSON.stringify(S.teams[0].strat.xp),'la vue d\'une ligue pas encore migrée montre déjà la même maîtrise');
  /* confidentialité */
  const V=ev('vuePour')(S,0);ok(V.teams.every(T=>T.id===0||!T.strat),'vuePour : la maîtrise des autres clubs ne sort pas du serveur');
  log('  Maîtrise de départ : '+S.teams.map(T=>T.court+' '+ev('repertoire')(T,3).map(r=>r.k+' '+r.m).join('/')).join(' · '));
  /* l'éclaireur et le pronostic ne lisent pas la maîtrise secrète de l'adversaire */
  const M=ev('migrer')(JSON.parse(JSON.stringify(L)));if(M){const moi=M.teams[0],pm=ev('prochainMatch')(M,moi);if(pm){const adv=pm.adv;const r1=JSON.stringify(ev('rapportEclaireur')(M,moi,adv).lignes);
    const sv=adv.strat;adv.strat={xp:{sol:40,contre:40,pressing:40,aerien:40,mur:40,equilibre:40,chaos:40,lecture:40},max:{},carnet:(sv||{}).carnet||[],vus:[],dec:{},silence:0};
    ok(JSON.stringify(ev('rapportEclaireur')(M,moi,adv).lignes)===r1,'l\'éclaireur ne lit pas la maîtrise secrète de l\'adversaire');adv.strat=sv}}}
/* 7) le pilote garde son répertoire quand l'adversaire zappe */
{E.setR(ev('graine')(5));const S=ev('nouvelleLigue')({nom:'P',taille:6,reglages:{amical:false},clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];ev('humains')(S).forEach((X,i)=>{S.draft.vivier.filter((p,j)=>j%4===i).slice(0,11).forEach(p=>M.push({club:X.id,joueur:p.id,montant:ev('plancherDe')(p)}))});ev('depouillerDraft')(S,M)}
  ok(S.maitV2===1&&S.teams.every(T=>!T.strat||!Object.keys(T.strat.xp||{}).length),'ligue neuve : maîtrise à 0 partout');
  const T=ev('humains')(S)[0],adv=ev('prochainMatch')(S,T).adv;ev('stratDe')(T).xp={mur:16,pressing:12};
  S.hist=[['sol','aerien'],['contre','mur'],['equilibre','pressing'],['chaos','sol']].map((x,j)=>({s:1,j,d:adv.id,e:99,o:[{t:x[0],c:'normal'},{t:x[1],c:'normal'}],sc:[1,1]}));
  const ev2=ev('PILOTE_K');ev2.hasard=0;const p=ev('planPilote')(S,T,adv,null);ok(['mur','pressing'].includes(p.t),'adversaire imprévisible : le pilote joue un plan de son répertoire ('+p.t+' : '+p.pourquoi+')');
  S.hist=[];const q=ev('planPilote')(S,T,adv,null);ok(q.t==='mur','adversaire inconnu : son plan le mieux maîtrisé ('+q.t+')')}
/* 8) apresStrat : la maîtrise monte dans un vrai match officiel, pour les amis comme pour l'ordinateur */
{const S=ev('nouvellePartie')('FC M','orque');for(let j=0;j<4;j++){S.choix=Object.assign(S.choix||{},{tactique:'mur',consigne:'normal'});ev('jouerJournee')(S)}
  ok(maitPct(S.teams[0],'mur')>=30,'4 matchs au Mur : '+maitPct(S.teams[0],'mur'));ok(S.teams.slice(1).some(T=>ev('repertoire')(T,1)[0]&&ev('repertoire')(T,1)[0].m>0),'l\'ordinateur aussi')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : maîtrise des plans (montée, oubli, contre, confidentialité, pilote, migration)\n');process.exit(err?1:0);
