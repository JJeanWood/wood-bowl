/* 27/12 (Juju) : les paris en po et les pronostics sur les matchs des autres sont fermés. node multijoueur/test_paris_fermes.js */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();
let n=0,ko=0;const ok=(c,t)=>{n++;if(!c){ko++;console.log('ÉCHEC',t)}else console.log('ok',t)};
/* solo : refus, remboursement au chargement, une seule fois */
{ev('R=graine(5)');const S=ev('nouvellePartie')('Les Essais','humain');const T=S.teams[0];
  const jour=S.jour||0,m=S.calendrier[jour].findIndex(x=>x[0]!==0&&x[1]!==0);const or0=T.or;
  ok(/fermés/.test(ev('parier')(S,T,m,'1',3))&&T.or===or0&&!S.pari,'solo : un nouveau pari est refusé, la caisse ne bouge pas');
  ok(/fermés/.test(ev('pronostiquer')(S,T,{[m]:'1'}))&&!S.pronos,'solo : un nouveau pronostic est refusé');
  T.or-=4;S.pari={jour,m,choix:'1',mise:4,cote:2};S.pronos={jour,L:{[m]:'1'}};S.regP=[{x:1}];
  let S2=ev('migrer')(JSON.parse(JSON.stringify(S)));ok(S2.teams[0].or===or0&&!S2.pari&&!S2.pronos,'solo : la mise d\'une sauvegarde revient au chargement');
  ok(S2.regP.length===1,'solo : le registre des pronostics de la gazette reste');
  ok((S2.lignesGaz||[]).filter(l=>/vos 4 po/.test(l)).length===1,'solo : une ligne le dit dans la gazette');
  S2=ev('migrer')(JSON.parse(JSON.stringify(S2)));ok(S2.teams[0].or===or0,'solo : rechargée, elle ne rembourse pas deux fois');
  const S3=JSON.parse(JSON.stringify(S));ev('jouerJournee')(S3);ok(!S3.pari&&(S3.lignesGaz||[]).concat(JSON.stringify(S3.gazettes||S3.gazette||'')).join('').indexOf('Pari perdu')<0,'solo : un pari encore là le jour du match est rendu, pas joué')}
/* ligue : gestes refusés, remboursement au serveur */
{const Li=ev('({appliquerAction})');const f=process.argv[2]||'/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json';
  if(fs.existsSync(f)){let S=JSON.parse(fs.readFileSync(f,'utf8'));S=S.etat||S;ev('courant')(S);const T=ev('humains')(S)[1],o0=T.or;T.or-=5;(T.gest=T.gest||{}).pari={jour:S.jour||0,m:0,choix:'N',mise:5,cote:3};
    ok(ev('rembourserParis')(S)===1&&T.or===o0&&!T.gest.pari,'ligue : la mise est rendue');ok(ev('rembourserParis')(S)===0&&T.or===o0,'ligue : une seule fois');
    ok(!!Li.appliquerAction(S,T,{k:'pari',m:0,choix:'1',mise:2}).erreur&&!!Li.appliquerAction(S,T,{k:'pronos',liste:{0:'1'}}).erreur&&T.or===o0,'ligue : les gestes « pari » et « pronos » sont refusés')}}
ok(!ev('BILAN_QUESTIONS').some(Q=>Q.choix.some(c=>/paris/.test(c))),'le bilan de fin de saison ne demande plus rien sur les paris');
console.log(n-ko+' / '+n);process.exit(ko?1:0);
