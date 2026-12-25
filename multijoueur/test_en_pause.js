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
/* 25/12 (Juju) : les ÉVOLUTIONS des plans en pause (EVOLUTIONS_EN_PAUSE) : aucun effet, aucun choix, aucun texte ; les choix déjà enregistrés restent, inertes */
let evo=true;const dit=(c,m)=>{if(!c){evo=false;process.stdout.write('  ✗ '+m+'\n')}};
{const S2=ev('nouvellePartie')('Y','orque'),T2=S2.teams[0],st=ev('stratDe')(T2);ev('choisirTitulaires')(T2);
  st.xp.mur=st.xpPlan.mur=ev('pctVersXp')(90);st.spe={mur:['murFer','rempart']};const or0=T2.or;
  dit(ev('EVOLUTIONS_EN_PAUSE')===true&&ev('SPE_K').on===false,'interrupteur EVOLUTIONS_EN_PAUSE');
  dit(ev('speDe')(T2,'mur').length===0,'un style déjà choisi n\'agit plus (speDe vide)');
  dit(ev('spePendantes')(T2).length===0,'plus rien à choisir (spePendantes vide)');
  dit(/pause/.test(ev('specialiser')(S2,T2,'mur',1,'murRespire').erreur||'')&&T2.or===or0,'choix et stage tactique refusés, caisse intacte');
  dit(ev('speAutoClub')(S2,S2.teams[1]).length===0,'l\'ordinateur ne choisit plus');
  dit(!ev('PALIER_OUVRE').some(x=>/volution/.test(x)),'plus d\'évolution dans le texte des paliers');
  {let vu=0;for(let i=0;i<20;i++){const r=ev('simMatch')(S2,T2,S2.teams[1],[{tactique:'mur',consigne:'normal'},{tactique:'sol',consigne:'normal'}]);if((r.spe||[]).some(Boolean)||(r.styleZ||[]).some(Boolean))vu++}dit(vu===0,'20 matchs joués avec un style enregistré : aucun style relevé dans le résultat ('+vu+')')}
  let txt=0;for(let j=0;j<14&&!S2.fini;j++){S2.choix.tactique='mur';ev('jouerJournee')(S2);S2.evt=null;if(/stage tactique|prête? à évoluer|volution «|seconde évolution|Première évolution/i.test(JSON.stringify(S2)))txt++}
  dit(txt===0,'aucun texte « évolution » / « stage tactique » dans toute la sauvegarde en une demi-saison ('+txt+')');
  dit(JSON.stringify(st.spe)==='{"mur":["murFer","rempart"]}','les choix enregistrés restent dans la sauvegarde');
  const ui=require('./jeu_source.js').lire(dir);dit(/filter\(x=>x\.k!=='styles'\|\|!EVOLUTIONS_EN_PAUSE\)/.test(ui),'la nouveauté « évolutions » est retirée du calendrier');
  dit(/sousL=f=>EVOLUTIONS_EN_PAUSE\?''/.test(ui),'plus de sous-ligne de maîtrise par stratégie au répertoire');
  /* 25/12 : la CONNAISSANCE du plan par joueur en pause (CONNAISSANCE_EN_PAUSE) : p.pm ne compte plus, ne s'affiche plus, ne bouge plus */
  {const P=ev('onzeDe')(T2).tit,q=P.find(p=>['Pilier','Cogneur'].includes(p.poste))||P[0];const e0=ev('executants')(T2,'mur',P,null).s;q.pm={mur:60};const e1=ev('executants')(T2,'mur',P,null).s;
    dit(ev('CONNAISSANCE_EN_PAUSE')===true&&ev('PM_K').on===false,'interrupteur CONNAISSANCE_EN_PAUSE');
    dit(e0===e1,'un joueur qui « connaît » le plan ne pèse pas plus ('+e0+' / '+e1+')');
    dit(ev('pmConnus')(q).length===0,'« Connaît bien » : rien à afficher');
    S2.choix.tactique='mur';ev('jouerJournee')(S2);S2.evt=null;dit(q.pm.mur===60,'p.pm reste tel quel dans la sauvegarde (inerte)')}
  process.stdout.write('évolutions en pause : '+(evo?'OK':'ÉCHEC')+'\n')}
const ok=evo&&tq===0&&vd===0&&/pause/.test(ev('reconvRefus')(S,T,T.joueurs[1],'Coureur'))&&/pause/.test(ev('stageCohesion')(S,[T.joueurs[1].id,T.joueurs[2].id],T).erreur)&&p.matchs>0&&!ev('POSTE_IDS').includes('Trois-quarts');
process.stdout.write(ok?'OK : trois-quarts, reconversion, stage de cohésion, évolutions des plans et connaissance du plan par joueur en pause\n':'✗ échec\n');process.exit(ok?0:1);
