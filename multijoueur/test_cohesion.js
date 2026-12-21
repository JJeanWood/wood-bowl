/* 18/12 (MAJ inter saison 1-2, étape 5) : le stage de cohésion en duo ou trio. node multijoueur/test_cohesion.js [dossier du jeu]
   Prix, 2-3 joueurs, entraînement manqué (pas le match), camaraderie en hausse, liens d'amitié, vestiaire glacial dégelé, une fois sur six ça tourne mal,
   un stage tous les 3 matchs, geste de ligue. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n').replace('const TROISQ_EN_PAUSE=true,COHESION_EN_PAUSE=true;','const TROISQ_EN_PAUSE=false,COHESION_EN_PAUSE=false;')+ /* 21/12 : le poste et le stage sont mis de côté ; le test lève les interrupteurs */
  '\nreturn{COHESION,stageCohesion,cohesionRefus,nouvellePartie,nouvelleLigue,jouerJournee,entrainer,etatsDe,onzeDe,appliquerAction,humains,graine,setR:f=>{R=f},plancherDe,depouillerDraft,demarrerSaison,courant,migrer,G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
E.setR(E.graine(3));const S=E.nouvellePartie('Coh','nain');E.courant(S);const T=S.teams[0];
const [a,b,c]=T.joueurs;const k0=[a,b,c].map(p=>p.h.k),autres0=T.joueurs.slice(3).map(p=>p.h.k),or0=T.or;
ok(/2 ou 3/.test(E.cohesionRefus(S,T,[a.id])),'un seul joueur : refusé');
let r=E.stageCohesion(S,[a.id,b.id,c.id],T);ok(r.ok,'trio : '+(r.msg||r.erreur));
ok(T.or===or0-E.COHESION.prix[3],'prix du trio payé ('+E.COHESION.prix[3]+' po)');
ok(r.rate||[a,b,c].every((p,i)=>p.h.k>k0[i]),'camaraderie des stagiaires en hausse');
ok(T.joueurs.slice(3).every((p,i)=>p.h.k>=autres0[i]),'le reste de l\'équipe un peu aussi');
ok(r.rate?T.liens.some(L=>L.k==='brouille'):T.liens.some(L=>L.k==='ami'),'un lien naît (amitié, ou brouille si ça tourne mal)');
ok(/tous les 3 matchs/.test(E.cohesionRefus(S,T,[T.joueurs[4].id,T.joueurs[5].id])||''),'un stage tous les 3 matchs');
/* ils manquent l'entraînement, pas le match */
const v0={};[a,b,c].forEach(p=>{p.entr='f';p.cap.f=Math.max(p.cap.f,p.f+20);v0[p.id]=p.f});E.entrainer(T);
ok([a,b,c].every(p=>p.f===v0[p.id]&&!(p.cohesion>0)),'ils manquent l\'entraînement de la semaine');
ok([a,b,c].every(p=>!p.conge&&!p.enStage),'mais pas le match');
/* une fois sur six, ça tourne mal (sur beaucoup de stages) */
let rates=0,n=0;for(let s=0;s<300;s++){const S2=E.nouvellePartie('C'+s,'humain');const U=S2.teams[0];U.or=999;S2.jour=s%40;S2.saison=1+s;const x=E.stageCohesion(S2,[U.joueurs[0].id,U.joueurs[1].id],U);if(x.ok){n++;if(x.rate)rates++}}
ok(n>250&&rates/n>.09&&rates/n<.26,'ça tourne mal environ une fois sur six ('+rates+' sur '+n+')');
/* vestiaire glacial dégelé : une équipe froide, deux stages espacés */
{E.setR(E.graine(9));const S3=E.nouvellePartie('Glace','humain');const U=S3.teams[0];U.or=999;U.joueurs.forEach(p=>{p.h.k=46});
  const tit=E.onzeDe(U).tit;const gl0=E.etatsDe(U,tit).some(e=>e.id==='glacial');let j=0;
  for(let s=0;s<4;s++){S3.jour=s*3;E.stageCohesion(S3,tit.slice(s%2*3,s%2*3+3).map(p=>p.id),U)}
  const gl1=E.etatsDe(U,tit).some(e=>e.id==='glacial');ok(gl0&&!gl1,'un vestiaire glacial se dégèle ('+gl0+' → '+gl1+')')}
/* ligue : geste */
{E.setR(E.graine(5));const L=E.nouvelleLigue({nom:'C',taille:6,clubs:['A','B','C'].map((x,i)=>({nom:'FC '+x,peuple:['nain','orque','elfe'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%3===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
  if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}const A=E.humains(L)[0];A.or=Math.max(A.or,50);
  const pA=A.joueurs[0],pB=A.joueurs[1];const x=E.appliquerAction(L,A,{k:'cohesion',ids:[pA.id,pB.id]});ok(pA.cohesion===1,'ligue : en stage');ok(x.ok,'ligue : geste « cohesion » ('+(x.msg||x.erreur)+')');
  E.jouerJournee(L);E.jouerJournee(L);ok(!(pA.cohesion>0)&&!(pB.cohesion>0),'ligue : la journée se joue, le stage est fini')}
ok(E.migrer(JSON.parse(JSON.stringify(S))),'sauvegarde rechargée');
console.log(err?'✗ '+err+' erreur(s)':'OK : stage de cohésion');process.exit(err?1:0);
