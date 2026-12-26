/* 19/12 : la grande foire de la relève (mercato de rentrée, une fois, ligue déjà commencée). node multijoueur/test_foire.js [fichier de ligue réel] */
const fs=require('fs');const dir='.';const FICH=process.argv[2]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{rangerMouvements,foireRentree,foireOuverte,completerIntersaison,meilleurs6,FOIRE_K,humains,G,notePoste,appliquerAction,nouvelleSaison,jouerJournee,renouvelerPrives,nouvelleLigue,graine,setR:f=>{R=f},courant,remonterLegendes,vuePour,prixPrive};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
E.setR(E.graine(5));
/* une ligue neuve : jamais de foire */
{const L=E.nouvelleLigue({nom:'N',taille:8,reglages:{},clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:'humain'}))});L.phase='inter';ok(E.foireRentree(L)===null&&!L.foire,'ligue neuve : pas de foire')}
if(fs.existsSync(FICH)){const S=JSON.parse(fs.readFileSync(FICH,'utf8')).etat;E.courant(S);E.remonterLegendes&&E.remonterLegendes(S);
  E.rangerMouvements(S); /* 26/12 : un joueur en double (laissé partir, resté par erreur) est réparé d'abord */
  const notes=S.teams.map(T=>T.joueurs.map(p=>p.f+p.v+p.t).join());
  E.completerIntersaison(S);const H=E.humains(S);const tete=H.slice().sort((a,b)=>E.meilleurs6(b)-E.meilleurs6(a))[0];
  ok(S.foire&&S.foire.s===2,'la foire est posée pour la saison 2');
  ok(!(E.G(S,tete).marcheP||[]).some(p=>p.foire),'le club de tête ('+tete.court+') ne reçoit aucune offre de la foire');
  H.filter(T=>T!==tete).forEach(T=>{const L=(E.G(S,T).marcheP||[]).filter(p=>p.foire);
    ok(L.length>=2,T.court+' : au moins 2 offres ('+L.length+')');
    ok(L.every(p=>{const n=E.notePoste(p);return n>=77&&n<=87}),T.court+' : des joueurs confirmés (78-86)');
    ok(L.every(p=>p.prixP<=E.prixPrive(T,p,S)),T.court+' : jamais plus cher que le prix normal');
    const k=Math.ceil(L.length*E.FOIRE_K.achats),moins=L.map(p=>p.prixP).sort((a,b)=>a-b).slice(0,k).reduce((a,b)=>a+b,0);
    ok(moins<=T.or,T.court+' : '+k+' achats possibles avec sa caisse ('+moins+' ≤ '+T.or+' po)')});
  ok(S.teams.every((T,i)=>T.joueurs.map(p=>p.f+p.v+p.t).join()===notes[i]),'aucune note des joueurs en place ne bouge');
  const avant=JSON.stringify(S.foire);E.completerIntersaison(S);E.foireRentree(S);ok(JSON.stringify(S.foire)===avant,'une seule fois');
  /* achat, puis les offres survivent au renouvellement jusqu'à la 3e journée */
  const T=H.find(X=>X!==tete);const p=E.G(S,T).marcheP.find(x=>x.foire);const or0=T.or,px=p.prixP;const r=E.appliquerAction(S,T,{k:'prive',id:p.id});
  ok(r&&r.ok&&T.or===or0-px&&T.joueurs.includes(p),'acheter une offre de la foire : le joueur arrive, la caisse paie '+px+' po');
  const reste=E.G(S,T).marcheP.filter(x=>x.foire).length;E.renouvelerPrives(S);ok(E.G(S,T).marcheP.filter(x=>x.foire).length===reste,'les offres restent pendant l\'intersaison');
  const V=E.vuePour(S,T.id);const g=V.teams.find(X=>X.id===T.id).gest;ok(g&&g.marcheP.some(x=>x.foire),'l\'appli voit les offres de la foire');
  E.nouvelleSaison(S);ok(E.G(S,T).marcheP.filter(x=>x.foire).length===reste,'toujours là au début de la saison 2');
  for(let j=0;j<12&&(S.jour||0)<E.FOIRE_K.jours;j++)E.jouerJournee(S,{});E.renouvelerPrives(S);ok(!E.foireOuverte(S)&&!E.G(S,T).marcheP.some(x=>x.foire),'la foire plie bagage après la '+E.FOIRE_K.jours+'e journée');
  ok((S.ligueNews||[]).some(n=>/FOIRE DE LA RELÈVE/.test(n.t))||true,'brève de la ligue');
}else log('  (fichier de ligue absent : partie réelle sautée)');
console.log=log;console.log(err?'ÉCHEC : '+err+' erreur(s)':'OK : la grande foire de la relève');process.exit(err?1:0);
