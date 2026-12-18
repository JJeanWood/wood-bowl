/* 18/12 (MAJ inter saison 1-2, étape 7) : que rapporte le chineur ? node labo10/mesure_chineur.js [dossier] [offres par niveau=400]
   Une ligue de 6 amis après la draft et 6 journées. Pour chaque niveau de chineur (aucun, médiocre … légendaire), on tire des offres privées
   (offrePrivee) et on les compare au marché commun (marcheCommun) et au niveau de la ligue (refLigue) :
   - note au poste moyenne (réelle) ; écart à la moyenne de la ligue ;
   - « bonne affaire » : prix ≤ 80 % du prix de marché de ce joueur (valeurVente, sur ses VRAIES notes, potentiel compris) ;
   - « flop » : prix ≥ 130 % du prix de marché, ou notes réelles 5 points (ou plus) sous l'estimation affichée ;
   - largeur de la fourchette d'estimation affichée (note au poste). */
const fs=require('fs');const dir=process.argv[2]||'.',N=+process.argv[3]||400;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{offrePrivee,marcheCommun,refLigue,nouvelleLigue,depouillerDraft,demarrerSaison,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,notePoste,valeur,coefPrix,PRIX_MARCHE,marge,courant,fourchetteChine:typeof fourchetteChine!=="undefined"?fourchetteChine:null};')();
const vv=p=>Math.max(5,Math.round(E.valeur(p)*E.PRIX_MARCHE*E.coefPrix(p)));
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),pc=x=>(100*x).toFixed(0)+' %';
E.setR(E.graine(61));const L=E.nouvelleLigue({nom:'Chine',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach(T=>{L.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}for(let j=0;j<6;j++)E.jouerJournee(L);E.courant(L);
const ref=E.refLigue(L),T=E.humains(L)[0];
const mk=[];for(let k=0;k<25;k++)mk.push(...E.marcheCommun(L).filter(p=>!p.leg&&!p.vente&&!p.mortVivant));
console.log('Ligue : note au poste moyenne des effectifs '+ref.toFixed(1)+' ; marché commun : '+moy(mk.map(p=>E.notePoste(p))).toFixed(1)+' (mise minimale moyenne '+moy(mk.map(E.plancherDe)).toFixed(0)+' po, prix de marché moyen '+moy(mk.map(vv)).toFixed(0)+' po)');
console.log('niveau       | note réelle (écart ligue) | prix moyen | prix / prix de marché | bonnes affaires | flops | pépites (≤21 ans, marge ≥ 35) | fourchette affichée');
['aucun','médiocre','correct','bon','excellent','légendaire'].forEach((nom,i)=>{if(i)T.staff.chin={nom:'X',niv:i-1,prime:0,sal:0};else delete T.staff.chin;
  const O=[];for(let k=0;k<N;k++){const p=E.offrePrivee(L,T,false,null);if(!p.leg)O.push(p)}
  const note=O.map(p=>E.notePoste(p)),est=O.map(p=>p.vu?E.notePoste(p,p.vu):E.notePoste(p));
  const ratio=O.map(p=>p.prixP/vv(p));const bon=O.filter((p,k)=>ratio[k]<=.8).length/O.length,flop=O.filter((p,k)=>ratio[k]>=1.3||note[k]<=est[k]-5).length/O.length;
  const pep=O.filter(p=>p.age<=21&&E.marge(p)>=35).length/O.length;const larg=E.fourchetteChine?moy(O.map(p=>{const f=E.fourchetteChine(T,p);return f[1]-f[0]})):2*[12,10,7,4,2,0][i]*0.6;
  console.log(nom.padEnd(12)+' | '+moy(note).toFixed(1)+' ('+(moy(note)-ref>=0?'+':'')+(moy(note)-ref).toFixed(1)+')'.padEnd(9)+'          | '+String(moy(O.map(p=>p.prixP)).toFixed(0)).padStart(4)+' po    | '+moy(ratio).toFixed(2)+'                  | '+pc(bon).padStart(5)+'           | '+pc(flop).padStart(5)+' | '+pc(pep).padStart(5)+'                         | ±'+(larg/2).toFixed(1))});
