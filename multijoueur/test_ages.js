'use strict';
/* 29/12 : les trois âges des portraits. node multijoueur/test_ages.js [fichier de ligue] */
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(f,'utf8').replace(/^'use strict';\s*/,'')).join('\n').replace(/const TETES_AGE=\{[^}]*\}/,process.env.VRAI?'$&':"const TETES_AGE=new Proxy({},{get:()=>'jmv'})");
const ev=new Function(src+'\nreturn s=>eval(s)')();let ko=0,n=0;const ok=(c,t)=>{n++;if(!c){ko++;console.log('✗ '+t)}};
const b=ev('teteBase'),st=ev('stadeAge'),mo=ev('ageMontre');
ok(b('age/chaos-bouc_f1_v')==='chaos/bouc_f1'&&b('age/elfe_fs10_j')==='elfe_fs10'&&b('humain0')==='humain0','teteBase');
ok(st(23)==='j'&&st(24)==='m'&&st(29)==='m'&&st(30)==='v','âges 24 et 30');
const P={race:'humain',sexe:'f',age:24,tete:'humain_fj1',poste:'Coureur'};let v=ev('vieillirVisage')(P);ok(v&&P.tete==='age/humain_fj1_m'&&v.avant==='humain_fj1','24 ans');ok(ev('vieillirVisage')(P)===null,'une seule fois');P.age=30;ev('vieillirVisage')(P);ok(P.tete==='age/humain_fj1_v','30 ans');
const Q={race:'humain',sexe:'m',age:24,tete:'humain_v0',poste:'Coureur'};ok(ev('vieillirVisage')(Q)===null&&Q.tete==='humain_v0','jamais plus jeune sous contrat');ev('ageJuste')(Q);ok(Q.tete==='age/humain_v0_m','à recruter : la tête de son âge');
const Lg={leg:'L1',age:30,tete:'leg/L01',race:'orque'};ev('ageJuste')(Lg);ok(Lg.tete==='leg/L01','légende intacte');
const F=process.argv[2]||'/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json';
if(fs.existsSync(F)){const S=JSON.parse(fs.readFileSync(F)).etat;ev('courant')(S);
  const av={};S.teams.forEach(T=>T.joueurs.forEach(p=>av[p.id]=p.tete));ev('rajeunirVisages')(S);let ch=0;S.teams.slice(0,6).forEach(T=>T.joueurs.forEach(p=>{if(p.tete!==av[p.id])ch++}));ok(ch===0,'aucun joueur des amis ne change de tête avant l\'intersaison ('+ch+')');
  const uniques=quoi=>{const vu={};let d=0;Object.values(ev('visagesPar')(S)).filter(x=>x.contrat).forEach(x=>{const t=b(x.L[0].tete);if(vu[t])d++;vu[t]=1});ok(d<=3,quoi+' : une tête par joueur ('+d+' doublons)')};uniques('avant');
  let tot=0;for(let a=0;a<4;a++){const r=ev('vieillir')(S);S.teams.slice(0,6).forEach(T=>{const L=r.par[T.id].visages||[];tot+=L.length;L.forEach(x=>ok(x.avant!==x.apres&&T.joueurs.concat([]).some(p=>p.id===x.id&&p.tete===x.apres)||!T.joueurs.some(p=>p.id===x.id),'bilan juste '+x.nom))});ev('separerVisages')(S);uniques('saison +'+(a+1));if(!a)console.log('Première intersaison :',S.teams.slice(0,6).map(T=>T.court+' '+(r.par[T.id].visages||[]).length).join(', '))}
  ok(tot>10,'des portraits vieillissent ('+tot+' en quatre saisons)');
  S.teams.slice(0,6).forEach(T=>T.joueurs.forEach(p=>{if(ev('vieillitDeTete')(p))ok({j:0,m:1,v:2}[mo(p.tete)]>={j:0,m:1,v:2}[st(p.age)],p.nom+' '+p.age+' '+p.tete)}))}
console.log(ko?ko+' échec(s) sur '+n:'Tout est bon : '+n+' vérifications sur les trois âges.');process.exit(ko?1:0);
