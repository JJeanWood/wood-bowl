/* 21/12 (Juju) : la fatigue demande de l'attention. node multijoueur/test_fatigue.js [dossier]
   Repos à l'entraînement : +18 pour qui n'a pas joué, +6 pour qui vient de jouer ; un fatigué mis au banc se repose (« Conseillé ») ;
   un joueur cuit (sous 55) perd un peu plus ; l'ordinateur fait tourner ses cuits ; une saison solo et une ligue sans erreur. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s)};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
ev('R=graine(11)');const S=ev('nouvellePartie')('F','orque');const T=S.teams[0];T.staff.prep=null;
/* le repos à l'entraînement */
{const a=T.joueurs[0],b=T.joueurs[1];[a,b].forEach(p=>{p.forme=40;p.entr='repos';p.blesse=0;p.cohesion=0});a.dj=1;b.dj=0;ev('entrainer')(T);
  ok(b.forme===40+12+18,'repos de qui n\'a pas joué : +12 de la semaine +18 ('+b.forme+')');ok(a.forme===40+12+6,'repos de qui vient de jouer : +12 +6 seulement ('+a.forme+')');
  ok(ev('apercuEntr')(T,a,'repos').forme===a.forme+18&&ev('gainRepos')(a)===6,'l\'aperçu suit (dj encore à 1 : +6)')}
/* « Conseillé » : le fatigué mis au banc se repose, le titulaire à 65 s'entraîne */
{const p=T.joueurs[2];p.titulaire=false;p.reserve=false;p.forme=65;ok(ev('entrConseille')(p)==='repos','au banc à 65 de forme : repos conseillé');
  p.titulaire=true;ok(ev('entrConseille')(p)!=='repos','titulaire à 65 : il s\'entraîne');p.forme=50;ok(ev('entrConseille')(p)==='repos','titulaire à 50 : repos')}
/* le joueur cuit */
{const k=ev('kForme'),K=ev('FORME_K');ok(k(80)===.8+.2*.8&&k(K.cuit)===.8+.2*K.cuit/100&&Math.abs(k(40)-(.88-(K.cuit-40)*K.pente))<1e-9,'cuit : '+K.pente*100+' % de moins par point sous '+K.cuit)}
/* l'ordinateur fait tourner ses cuits */
{const A=S.teams[1];A.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=95});ev('choisirTitulaires')(A);const t0=A.joueurs.filter(p=>p.titulaire);const c=t0[0];c.forme=30;
  const sub=A.joueurs.find(p=>!p.titulaire&&!p.reserve&&p.poste===c.poste)||A.joueurs.find(p=>!p.titulaire&&!p.reserve);
  if(sub){sub.f=c.f;sub.v=c.v;sub.t=c.t;sub.poste=c.poste;ev('choisirTitulaires')(A);ok(!c.titulaire&&sub.titulaire,'l\'ordinateur fait souffler un titulaire cuit (forme 30)')}
  else ok(true,'pas de remplaçant à l\'ordinateur')}
/* l'alerte du coach */
{T.joueurs.forEach(p=>{p.blesse=0;p.forme=90});ev('choisirTitulaires')(T);const c=T.joueurs.find(p=>p.titulaire);c.forme=52;const a=ev('alerteFatigue')(S,T);ok(a&&a.las.includes(c),'alerte dès 55 de forme (« cuit »)')}
/* une saison solo et une ligue sans erreur */
{for(let j=0;j<20&&!S.fini&&S.phase==='saison';j++)ev('jouerJournee')(S);ok(true,'saison solo')}
{const L=ev('nouvelleLigue')({nom:'F',taille:6,reglages:{},clubs:['A','B','C','D'].map((x,i)=>({nom:'FC '+x,pseudo:x,peuple:['nain','orque','elfe','humain'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];ev('humains')(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%4===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:ev('plancherDe')(p)}))});ev('depouillerDraft')(L,M)}
  let k=0;while(L.phase==='saison'&&!L.fini&&k++<40)ev('jouerJournee')(L,{});ok(L.phase!=='saison'||L.fini,'une saison de ligue complète')}
log(err?'ÉCHEC : '+err+' point(s)':'OK : fatigue (repos, banc, cuit, ordinateur)');process.exit(err?1:0);
