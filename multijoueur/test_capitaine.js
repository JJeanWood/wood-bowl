/* 21/12 (décision de Juju) : LE CAPITAINE. node multijoueur/test_capitaine.js [dossier] [fichier de la vraie ligue]
   Leadership, personnalité, brassard et vice-capitaine, effet en match (modeste, compté à part du rodage), revers (sortie, changements trop fréquents),
   cartons, automatismes, gazette (le mot du capitaine), « Pourquoi ? », tableau d'honneur, ordinateur, ordres de ligue, confidentialité, intersaison,
   migration de la vraie ligue (capitaine de chaque club, annonce dans le courrier). */
const fs=require('fs');const dir=process.argv[2]||'.';const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};const log=t=>process.stdout.write(t+'\n');E.setR(ev('graine')(21));
const K=ev('BRAS_K'),lead=ev('leadership'),cle=ev('autoCle'),onze=ev('onzeDe'),choisir=ev('choisirTitulaires');
const o=t=>({consigne:'normal',pot:false,plan:1,tactique:t||'equilibre',ordres:{}});
/* 1) le leadership : l'ancienneté d'abord */
{const T={auto:{}},P=[1,2,3,4,5,6].map(id=>({id,h:{m:57,k:57},age:26,jc:0}));const c=P[0];
  c.jc=0;c.h={m:95,k:95};c.age=31;const L0=lead(T,c,P);ok(L0<.05,'une star arrivée hier : leadership presque nul ('+L0+')');
  c.jc=25;c.h={m:57,k:57};c.age=26;P.slice(1).forEach(q=>{T.auto[cle(1,q.id)]=12});const L1=lead(T,c,P);ok(L1>.3&&L1<.55,'capitaine ordinaire ('+L1+')');
  c.jc=80;c.h={m:88,k:85};c.age=30;P.slice(1).forEach(q=>{T.auto[cle(1,q.id)]=40});const L2=lead(T,c,P);ok(L2>.85,'excellent capitaine ('+L2+')');
  ok(lead(T,{id:9,pv:'capitaine',jc:0},P)>=K.legMin,'une légende au pouvoir Capitaine : leadership de légende')}
/* 2) la personnalité : fixe, une des quatre, répartie */
{const n={};for(let i=1;i<=400;i++){const p={id:i,nom:'J'+i};const a=ev('capPerso')(p);ok(ev('capPerso')(p)===a&&K.perso[a],'personnalité fixe');n[a]=(n[a]||0)+1}
  ok(Object.keys(n).length===4&&Object.values(n).every(x=>x>60),'les quatre personnalités sortent ('+JSON.stringify(n)+')')}
/* 3) le brassard, le vice-capitaine, l'ordinateur */
{const S=ev('nouvellePartie')('FC Brassard','humain');ok(S.brasV1===1,'partie neuve : déjà au nouveau système');const A=S.teams[0],B=S.teams[1];choisir(A);choisir(B);
  ev('assurerBrassard')(B);const tB=onze(B).tit.filter(p=>!p.temp);ok(B.brassard!=null&&tB.some(p=>p.id===B.brassard),'l\'ordinateur choisit un capitaine parmi ses titulaires');
  ok(B.brassard===ev('meilleurCapitaine')(B,tB).id,'… le meilleur leadership');const c0=B.brassard;ev('assurerBrassard')(B);ok(B.brassard===c0,'… et le garde');
  const capB=B.joueurs.find(p=>p.id===c0);capB.blesse=2;ev('assurerBrassard')(B);ok(B.brassard===c0,'capitaine blessé : il garde le brassard');
  const bd=ev('brassardDe')(B,onze(B).tit);ok(bd&&bd.vice&&bd.p.id!==c0,'… et le vice-capitaine le porte sur le terrain');capB.blesse=0;
  B.joueurs.splice(B.joueurs.indexOf(capB),1);ev('assurerBrassard')(B);ok(B.brassard!==c0&&B.brassard!=null,'capitaine parti : un autre prend le brassard');
  const tA=onze(A).tit.filter(p=>!p.temp);const r=ev('nommerCapitaine')(A,tA[2].id);ok(r&&r.nouveau&&A.brassard===tA[2].id&&A.brasChoisi&&ev('persoConnue')(A,tA[2]),'nommer : brassard, choix du club, personnalité découverte');
  ok(!ev('nommerCapitaine')(A,tA[2].id).nouveau,'… découverte une seule fois');
  const C=S.teams[2];choisir(C);C.humain=true;const tC=onze(C).tit.filter(p=>!p.temp);tC[4].pv='capitaine';C.brassard=tC[0].id;C.brasChoisi=false;ev('assurerBrassard')(C);ok(C.brassard===tC[4].id,'une légende Capitaine, titulaire, prend le brassard d\'office');
  C.brasChoisi=true;C.brassard=tC[0].id;ev('assurerBrassard')(C);ok(C.brassard===tC[0].id,'… sauf si le club a choisi son capitaine');delete C.humain;delete tC[4].pv}
/* 4) l'effet : modeste, à part du rodage ; les revers ; les cartons */
{const ef=ev('brasEffet');const c={bras:{L:.42,Le:.42,perso:'meneur',sorti:false},score:0,adv:{score:0}};const [a1,d1]=ef(c,1);ok(a1>1&&d1>1&&a1<1.02,'capitaine ordinaire : petit bonus ('+((a1-1)*100).toFixed(2)+' % att)');
  c.bras.perso='roc';const [a2,d2]=ef(c,1);ok(d2>a2,'un Roc tient la défense');c.bras.perso='meneur';const [a3,d3]=ef(c,1);ok(a3>d3,'un Meneur pousse l\'attaque');
  c.adv.score=1;const [a4]=ef(c,1);ok(a4>a3,'menés : il remonte les manches');c.adv.score=0;
  ok(ef(c,1.5)[0]>a3,'la variante « Capitaine » amplifie le brassard');
  c.bras.sorti='blesse';ok(ef(c,1)[0]<1,'capitaine sorti : l\'équipe perd ses repères');ok(ef(c,1.5)[0]===1,'… la variante a son propre prix (pas de double peine)');
  const v={bras:{L:.9,Le:.9*K.vice,perso:'meneur',sorti:false},score:0,adv:{score:0}},w={bras:{L:.9,Le:.9,perso:'meneur',sorti:false},score:0,adv:{score:0}};ok(ef(v,1)[0]<ef(w,1)[0],'vice-capitaine : effet réduit');
  const bc=ev('brasCartons'),cap={id:1};const ch={bras:{p:cap,Le:.8,perso:'tranquille'}};ok(bc(ch,{bras:null},{id:2})<.9,'sang-froid : moins de cartons ('+bc(ch,{bras:null},{id:2}).toFixed(2)+')');
  ch.bras.perso='gueule';ok(bc(ch,{bras:null},cap)>1,'une Grande gueule en prend plus pour elle-même');ok(bc({bras:null},{bras:{p:{},Le:.8,perso:'gueule'}},{id:3})>1,'… et l\'arbitre siffle plus contre l\'adversaire')}
{const S=ev('nouvellePartie')('FC Pourquoi','nain');const A=S.teams[0],B=S.teams[1];choisir(A);choisir(B);const tA=onze(A).tit.filter(p=>!p.temp);const c=tA[1];
  A.joueurs.forEach(p=>{p.jc=0});B.joueurs.forEach(p=>{p.jc=0});c.jc=90;c.h=Object.assign({},c.h,{m:95,k:90});c.age=31;A.auto={};tA.forEach(q=>{if(q!==c)A.auto[cle(c.id,q.id)]=50});ev('nommerCapitaine')(A,c.id);
  let cite=0,sortis=0,n=0,nan=0;const capP=c.capP;const J0=JSON.stringify(S);
  for(let s=0;s<80;s++){const S2=JSON.parse(J0),A2=S2.teams[0],B2=S2.teams[1];E.setR(ev('graine')(900+s));const r=ev('simMatch')(S2,A2,B2,[o(),o()]);n++;if(JSON.stringify(r.facteurs||{}).includes('NaN'))nan++;
    ok(r.bras&&r.bras[0]&&r.bras[0].id===c.id&&r.bras[0].perso===capP,'res.bras : le capitaine et sa personnalité');
    ok(r.facteurs&&r.facteurs[0].capitaine&&r.facteurs[0].capitaine.a>1,'le facteur « capitaine » est noté au coup d\'envoi');
    const x=ev('expliquerMatch')(S2,r,0);if(x&&x.fac.some(f=>f.c==='capitaine'))cite++;if(r.bras[0].sorti)sortis++}
  ok(!nan,'facteurs sains');
  /* le « Pourquoi ? » ne retient que les facteurs qui ont pesé (≥ 3 points) : on grossit l'effet pour vérifier le texte */
  {const b0=K.base;K.base=.15;let c2=0,t='';for(let s=0;s<30;s++){const S2=JSON.parse(J0);E.setR(ev('graine')(700+s));const r=ev('simMatch')(S2,S2.teams[0],S2.teams[1],[o(),o()]);const x=ev('expliquerMatch')(S2,r,0);const f=x&&x.fac.find(f=>f.c==='capitaine');if(f){c2++;t=f.t;ok(typeof f.t==='string'&&f.t.length>15&&!/undefined/.test(f.t),'texte du facteur sain')}}
    K.base=b0;ok(c2>0,'« Pourquoi ? » cite « Le capitaine » quand il a pesé ('+c2+'/30 avec un effet grossi : '+t+')')}
  log('  excellent capitaine ('+ev('BRAS_NOM')[capP]+') : cité '+cite+'/'+n+' fois dans le « Pourquoi ? », sorti en cours de match '+sortis+' fois');
  ok(ev('EXPL_NOMS').capitaine==='Le capitaine','le facteur s\'appelle « Le capitaine »')}
/* 5) après le match : matchs avec le brassard, changements trop fréquents, automatismes */
{const S=ev('nouvellePartie')('FC Vestiaire','orque');const A=S.teams[0];choisir(A);const tA=onze(A).tit.filter(p=>!p.temp);const maj=ev('majCapitaine');
  const res=id=>({bras:[{id,des:id,vice:false,L:.5,perso:'roc'}],score:[1,0],joueurs:[[]]});S.vestEcho=[];
  maj(S,A,res(tA[0].id),0);maj(S,A,res(tA[0].id),0);maj(S,A,res(tA[0].id),0);maj(S,A,res(tA[0].id),0);ok(tA[0].capM===4&&A.brasJ===4,'quatre matchs avec le brassard');
  const f0=tA[3].forme;maj(S,A,res(tA[1].id),0);ok(A.brasJ===0&&tA[3].forme===f0,'un changement après un long règne : rien à redire');
  const f1=tA[3].forme,k1=tA[3].h&&tA[3].h.k;const x=maj(S,A,res(tA[2].id),0);ok(x.agace&&tA[3].forme<f1,'un nouveau changement aussitôt : le vestiaire est agacé (forme)');ok((S.vestEcho||[]).some(t=>/capitaine|brassard/i.test(t)),'Barnabus le dit');
  if(typeof k1==='number')ok(tA[3].h.k<k1,'camaraderie en baisse');
  const ma=ev('majAutomatismes');const mk=()=>({joueurs:[{id:1},{id:2},{id:3}],dernier:'1,2,3'});const T1=mk(),T2=mk(),T3=mk(),J=[[{id:1},{id:2},{id:3}]];
  ma(S,T1,{joueurs:J,score:[1,0],bras:[{id:1,L:.8,perso:'meneur'}]},0);ma(S,T2,{joueurs:J,score:[1,0]},0);ma(S,T3,{joueurs:J,score:[1,0],bras:[{id:1,L:.8,perso:'tranquille'}]},0);
  ok(T1.auto[cle(1,2)]>T2.auto[cle(1,2)]&&T1.auto[cle(2,3)]===T2.auto[cle(2,3)],'les automatismes montent plus vite autour du capitaine');ok(T3.auto[cle(2,3)]>T2.auto[cle(2,3)],'un Père tranquille soude tout le groupe')}
/* 6) le tableau d'honneur */
{const S={saison:3,fame:[],multi:false};const p={id:5,nom:'Vieux Brassard',capSais:{3:12},capS:2,tab:1};const T={court:'FC',couleur:'#000',humain:true,joueurs:[p]};
  const out=ev('honneurCapitaines')(S,[{p,T}]);ok(p.capS===3&&p.tab===2&&out.length===1&&S.fame[0].titre==='Capitaine fidèle','3e saison avec le brassard : un tableau au mur');
  S.saison=4;p.capSais={4:3};ev('honneurCapitaines')(S,[{p,T}]);ok(p.capS===3,'une saison avec trop peu de matchs ne compte pas');
  ok(ev('pouvoirMerite')({capHon:2,titres:[],race:'orque',poste:'Cogneur'})==='capitaine','entré dans la légende par le brassard : pouvoir Capitaine')}
/* 7) la gazette : le mot du capitaine */
{E.setR(ev('graine')(41));const S=ev('nouvellePartie')('FC Gazette','elfe');const T=S.teams[0];choisir(T);S.choix=Object.assign(S.choix||{},{tactique:'equilibre',consigne:'normal'});
  const vus=new Set();let n=0,j=0;for(;j<12&&S.phase==='saison';j++){/* 27/12 : le capitaine parle après un match de championnat */if(ev('jourCoupe')(S)){j--;ev('jouerJournee')(S);continue}T.joueurs.forEach(p=>{if(!p.mort)p.entr=p.forme<55?'repos':ev('conseilEntr')(p)});ev('jouerJournee')(S);const g=S.gazettes[S.gazettes.length-1];const m=g&&g.rubriques&&g.rubriques.capMot;if(m){n++;ok(typeof m.txt==='string'&&m.txt.length>20&&!/undefined|\{/.test(m.txt),'texte du capitaine sain : '+m.txt);vus.add(m.txt.split('« ')[1])}}
  ok(n>=j-1,'le mot du capitaine paraît après les matchs ('+n+'/'+j+')');ok(vus.size>=n-1,'citations variées ('+vus.size+' différentes sur '+n+')');
  const ex=[...S.gazettes].reverse().find(g=>g.rubriques&&g.rubriques.capMot);if(ex)log('  exemple : '+ex.rubriques.capMot.txt);
  ok(T.brassard!=null&&(T.joueurs.find(p=>p.id===T.brassard)||{capM:1}).capM>0,'le capitaine de mon club compte ses matchs avec le brassard')}
/* 8) intersaison : le brassard reste */
{E.setR(ev('graine')(31));const S=ev('nouvellePartie')('FC Saison','nain');ev('courant')(S);const T=S.teams[0];choisir(T);const c=onze(T).tit.filter(p=>!p.temp)[1];ev('nommerCapitaine')(T,c.id);
  let k=0;while(S.phase==='saison'&&k++<60){T.joueurs.forEach(p=>{if(!p.mort)p.entr=p.forme<55?'repos':ev('conseilEntr')(p)});ev('jouerJournee')(S)}
  try{ev('passerIntersaison')(S);ev('nouvelleSaison')(S)}catch(e){ok(false,'intersaison : '+e.message)}
  ok(c.mort||!T.joueurs.includes(c)||T.brassard===c.id,'le brassard passe l\'intersaison (saison '+S.saison+')');ok(S.teams.slice(1).every(U=>U.brassard!=null),'chaque club de l\'ordinateur a un capitaine');
  ok(c.capM>0,'matchs avec le brassard comptés ('+c.capM+')')}
/* 9) la ligue : migration de la vraie ligue, ordres, confidentialité */
let L=null;try{L=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat}catch(e){log('  (fichier de la vraie ligue absent)')}
if(L){const S=JSON.parse(JSON.stringify(L));delete S.brasV1;S.teams.forEach(T=>{delete T.brassard});try{ev('migrer')(S)}catch(e){}ev('courant')(S);
  ok(S.brasV1===1,'migration faite');const H=S.teams.filter(T=>T.humain);
  ok(S.teams.every(T=>T.brassard!=null&&T.joueurs.some(p=>p.id===T.brassard)),'chaque club a un capitaine');
  ok(H.every(T=>T.gest&&T.gest.brasAnnonce&&/Le brassard est à .+Glissez/.test(T.gest.brasAnnonce.t)),'annonce dans le courrier de chaque ami');
  const av=JSON.stringify(S.teams.map(T=>T.brassard));ok(ev('migrerCapitaine')(S)===false&&JSON.stringify(S.teams.map(T=>T.brassard))===av,'une seule fois');
  log('  Capitaines de la vraie ligue :');S.teams.forEach(T=>{const p=T.joueurs.find(q=>q.id===T.brassard);const tit=onze(T).tit.filter(q=>!q.temp);const l=lead(T,p,tit.includes(p)?tit:tit.concat([p]));log('   - '+T.court+(T.humain?'':' (ordinateur)')+' : '+p.nom+' ('+p.poste+', '+ev('ancClub')(p)+' matchs au club, '+ev('BRAS_NOM')[p.capP]+', leadership '+ev('BRAS_NIV')[ev('nivLeader')(l)]+' '+l.toFixed(2)+')')});
  const A=H[0],tA=onze(A).tit.filter(p=>!p.temp),autre=tA.find(p=>p.id!==A.brassard);
  ev('appliquerOrdres')(S,A,{titulaires:[autre.id].concat(tA.filter(p=>p!==autre).map(p=>p.id)),cap:autre.id,consigne:'normal',tactique:'equilibre'});
  ok(A.brassard===autre.id&&A.brasChoisi&&(A.brasVus||[]).includes(autre.id),'ordres de ligue : le capitaine est transmis et retenu');
  ev('appliquerOrdres')(S,A,{titulaires:tA.map(p=>p.id),cap:999999});ok(A.brassard===autre.id,'un capitaine impossible est ignoré');
  const B=H[1],V=ev('vuePour')(S,A.id),VA=V.teams.find(T=>T.id===A.id),VB=V.teams.find(T=>T.id===B.id);
  ok(VB.brassard===B.brassard,'les autres voient qui porte le brassard');ok(!VB.brasVus&&VB.joueurs.every(p=>p.capP===undefined&&p.capL===undefined),'… mais ni sa personnalité ni son leadership');
  ok(VA.joueurs.every(p=>p.mort||typeof p.capL==='number'),'mon club : le leadership calculé par le serveur (notes cachées)');
  ok(!S.teams.some(T=>T.joueurs.some(p=>p.capL!==undefined)),'le leadership n\'est jamais stocké sur le serveur');
  try{const S2=JSON.parse(JSON.stringify(S));if(S2.phase==='saison'){ev('jouerJournee')(S2);ok(S2.teams.every(T=>T.brassard!=null),'journée jouée, chaque club garde un capitaine')}}catch(e){ok(false,'journée de la vraie ligue : '+e.message)}}
log(err?'ÉCHEC : '+err+' erreur(s)':'OK : capitaine (leadership, personnalité, brassard et vice, effet, revers, cartons, automatismes, gazette, Pourquoi, tableau d\'honneur, ordinateur, ordres, confidentialité, intersaison, migration)');process.exit(err?1:0);
