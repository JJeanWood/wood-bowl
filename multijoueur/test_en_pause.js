/* 21/12 (Juju) : le trois-quarts, la reconversion et le stage de cohésion sont mis de côté (TROISQ_EN_PAUSE, COHESION_EN_PAUSE).
   node multijoueur/test_en_pause.js [dossier] : aucun 3/4 créé (joueurs, partie, draft), reconversion et stage refusés, un 3/4 déjà là joue toujours. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s)};')();const ev=E.ev;console.log=()=>{};
ev('R=graine(4)');let n=0,tq=0;for(let i=0;i<3000;i++){const p=ev('nouveauJoueur')({nextId:1,teams:[],marche:[]},'humain',0,{});n++;if(p.poste==='Trois-quarts')tq++}
for(let i=0;i<300;i++)if(ev('posteAuHasard')()==='Trois-quarts')tq++;
const S=ev('nouvellePartie')('X','nain');for(let s=0;s<2;s++){for(let j=0;j<20&&!S.fini;j++)ev('jouerJournee')(S);}
const tous=S.teams.flatMap(T=>T.joueurs).concat(S.marche||[]);tq+=tous.filter(p=>p.poste==='Trois-quarts').length;
const T=S.teams[0],p=T.joueurs[0];p.poste='Trois-quarts';p.titulaire=true;for(let j=0;j<3;j++)ev('jouerJournee')(S);
process.stdout.write('3/4 créés : '+tq+' ; reconv : '+ev('reconvRefus')(S,T,T.joueurs[1],'Coureur')+' ; stage : '+JSON.stringify(ev('stageCohesion')(S,[T.joueurs[1].id,T.joueurs[2].id],T))+' ; 3/4 existant a joué : '+p.matchs+'\n');
const L=ev('nouvelleLigue')({nom:'P',taille:6,reglages:{},clubs:['A','B','C','D'].map((x,i)=>({nom:'FC '+x,pseudo:x,peuple:'nain'}))});const vd=L.draft.vivier.filter(p=>p.poste==='Trois-quarts').length;process.stdout.write('vivier draft 3/4 : '+vd+'\n');
const ok=tq===0&&vd===0&&/pause/.test(ev('reconvRefus')(S,T,T.joueurs[1],'Coureur'))&&/pause/.test(ev('stageCohesion')(S,[T.joueurs[1].id,T.joueurs[2].id],T).erreur)&&p.matchs>0&&!ev('POSTE_IDS').includes('Trois-quarts');
process.stdout.write(ok?'OK : trois-quarts, reconversion et stage de cohésion en pause\n':'✗ échec\n');process.exit(ok?0:1);
