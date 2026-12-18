/* 18/12 (MAJ inter saison 1-2, étape 6) : le Cimetière, le nécromancien et les morts-vivants. node multijoueur/test_necro.js [dossier du jeu]
   Décès → cimetière + relique ; matchs violents → reliques ; jauge pleine → Nuit du Nécromancien → morts-vivants (portraits génériques, notes modifiées,
   salaire bas) au mercato suivant (solo : marché, ligue : enchères) avec rabais pour l'ancien club ; jauge remise à zéro ; aucun texte ne parle de Krom. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{NECRO,enterrer,necroApres,nuitNecromancien,nouvellePartie,nouvelleLigue,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,depouillerDraft,depouillerMercato,demarrerSaison,marcheCommun,courant,migrer,prixMarche,salaire,G,EPITAPHES,RELIQUES_NECRO,RELIQUES_TROUVEES};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
/* --- solo --- */
E.setR(E.graine(21));const S=E.nouvellePartie('Necro','humain');E.courant(S);const T=S.teams[0];
const victimes=[];for(let k=0;k<5;k++){if(S.evt)S.evt=null;const p=T.joueurs.filter(x=>!x.titulaire)[0]||T.joueurs[T.joueurs.length-1];p.mort=true;victimes.push({id:p.id,nom:p.nom,f:p.f,v:p.v,poste:p.poste,sexe:p.sexe});
  const avant=(S.necro&&S.necro.reliques)||0;E.jouerJournee(S);if(k<4)ok(S.necro.reliques>=avant+1||S.necro.reliques===0,'décès '+(k+1)+' : une relique ('+S.necro.reliques+' / '+S.necro.N+')')}
ok((S.cimetiere||[]).length>=5&&S.cimetiere.every(c=>c.ep&&c.p&&c.p.nom),'les morts sont au cimetière, avec leur épitaphe');
ok(S.necro.nuits>=1&&S.necro.reliques<S.necro.N,'la Nuit du Nécromancien a eu lieu, la jauge repart ('+S.necro.reliques+')');
const nRel=S.cimetiere.filter(c=>c.releve).length;ok(nRel>=3&&S.mvAttente&&S.mvAttente.length===nRel,'les morts-vivants attendent le mercato ('+(S.mvAttente||[]).length+' relevés)');
const mv=S.mvAttente.find(p=>p.id===victimes[0].id);
ok(mv&&mv.race==='mortvivant'&&/^mv\/(cogneur|coureur|passeur|pilier)_(m|f)$/.test(mv.tete),'race mort-vivant, portrait générique img/mv ('+(mv&&mv.tete)+')');
ok(fs.existsSync(dir+'/img/'+mv.tete+'.jpg'),'le portrait existe');
ok(mv.poste===victimes[0].poste&&mv.f>=victimes[0].f&&mv.v<=victimes[0].v,'même poste, plus de force, moins de vitesse');
ok(mv.sal<=Math.max(1,Math.round(E.salaire(mv)*.6)),'salaire bas');ok(mv.fatigueMV>1,'plus de fatigue');
const enMarche=S.marche.filter(p=>p.mortVivant);ok(enMarche.length===nRel,'ils sont au marché (solo)');
{const q=enMarche.find(p=>p.mvOrigine===T.id);ok(q&&E.prixMarche(S,q)<=Math.round(q.demande/0.7*.85)+2,'rabais pour l\'ancien club')}
ok(S.necro.log.some(l=>/NUIT DU NÉCROMANCIEN/.test(l.t)),'la brève dramatique de la Nuit');
ok(S.cimetiere.some(c=>!c.releve),'un mort tombé après la Nuit attend la prochaine');
/* reliques des matchs violents */
{const S2=E.nouvellePartie('Boucherie','orque');S2.necro={reliques:0,N:5,log:[],nuits:0};let g=0;for(let j=0;j<60;j++){S2.jour=j;const av=S2.necro.reliques;E.necroApres(S2,[{dom:0,ext:1,st:[{blSubies:3},{blSubies:2}]}],j);if(S2.necro.reliques>av)g++;S2.necro.reliques=0}
  ok(g>=12&&g<=38,'un match très violent rapporte une relique environ une fois sur trois ('+g+' sur 60)')}
/* pas de nuit sans morts : il attend */
{const S3=E.nouvellePartie('Vide','nain');S3.necro={reliques:5,N:5,log:[],nuits:0};E.necroApres(S3,[],1);ok(S3.necro.nuits===0&&S3.necro.reliques===5,'jauge pleine mais cimetière vide : il attend')}
/* --- ligue --- */
E.setR(E.graine(8));const L=E.nouvelleLigue({nom:'N',taille:6,clubs:['A','B','C'].map((x,i)=>({nom:'FC '+x,peuple:['nain','orque','elfe'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%3===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
const [A,B]=E.humains(L);const morts=A.joueurs.slice(-2);morts.forEach(p=>E.enterrer(L,A,p,1));A.joueurs=A.joueurs.filter(p=>!morts.includes(p));L.necro.reliques=L.necro.N;E.necroApres(L,[],1);
ok(L.mvAttente&&L.mvAttente.length===2,'ligue : la Nuit relève les morts');
L.marche=E.marcheCommun(L);const lot=L.marche.filter(p=>p.mortVivant);ok(lot.length===2,'ligue : ils sont aux enchères du marché commun');
A.or=999;B.or=999;const cible=lot[0],pl=E.plancherDe(cible);
const r=E.depouillerMercato(L,[{club:A.id,joueur:cible.id,montant:pl+10},{club:B.id,joueur:cible.id,montant:pl+5}]);const v=r.ventes.find(x=>x.id===cible.id);
ok(v&&v.club===A.id&&v.prix===Math.max(1,Math.round((pl+6)*(1-E.NECRO.rabais))),'ligue : l\'ancien club gagne et paie avec le rabais ('+(v&&v.prix)+' po)');
ok(L.mvAttente.length===1&&!L.mvAttente.some(p=>p.id===cible.id),'ligue : vendu, il ne revient plus au marché');
ok(L.ligueNews.some(n=>/NUIT DU NÉCROMANCIEN/.test(n.t)),'ligue : la Nuit dans les nouvelles');
/* jamais un mot sur un certain dieu */
{const txt=JSON.stringify([E.NECRO,E.EPITAPHES,E.RELIQUES_TROUVEES,S.necro.log,L.necro.log])+E.RELIQUES_NECRO.map(f=>f('X')).join(' ');ok(!/krom/i.test(txt),'aucun texte du nécromancien ne parle de Krom')}
ok(E.migrer(JSON.parse(JSON.stringify(S))),'sauvegarde rechargée');
console.log(err?'✗ '+err+' erreur(s)':'OK : cimetière, nécromancien, morts-vivants');process.exit(err?1:0);
