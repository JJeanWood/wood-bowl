/* 18/12 (MAJ inter saison 1-2, étape 5) : les infrastructures visibles. node multijoueur/test_infra.js [dossier du jeu]
   Chaque installation note ce qu'elle a rapporté (tribunes et buvette en po, infirmerie en semaines de blessure, terrain en points de progression),
   le cumul dit si elle est remboursée, le niveau suivant a un délai de remboursement estimé ; le bilan de fin de saison le dit ; en ligue, c'est privé. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{jourCoupe,nouvellePartie,courant,jouerJournee,infraBilan,infraLignes,infraDe,graine,setR:f=>{R=f},GAIN_BUV,GAIN_TRIB,STADE,migrer,nouvelleLigue,depouillerDraft,humains,vuePour,plancherDe};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
E.setR(E.graine(4));const S=E.nouvellePartie('Infra','nain');E.courant(S);const T=S.teams[0];T.stade={tribunes:2,buvette:1,infirmerie:2,terrain:2};T.or=500;
let dom=0,m=0,buv=0; /* 19/12 : la buvette peut monter de niveau en cours de saison (événement) : on compte au niveau du jour */while(!S.fini&&S.phase==='saison'){if(S.evt)S.evt=null;const j=S.jour,jc=E.jourCoupe(S),mm=jc?(jc.dans(0)?[jc.dom(0)?0:-1]:null):(S.calendrier[j]||[]).find(x=>x.includes(0));if(mm){m++;if(mm[0]===0)dom++;buv+=E.GAIN_BUV()[T.stade.buvette||0]}E.jouerJournee(S);if(S.jour===j&&!jc)break;if(S.fini)break}
const I=E.infraDe(T,S.saison);
ok(I.m>=m-1&&I.dom>=1,'matchs comptés ('+I.m+', dont '+I.dom+' à domicile)');
ok(Math.abs(I.buvette-buv)<=E.GAIN_BUV()[5],'buvette : '+I.buvette+' po ≈ '+buv+' po (niveau de chaque match)');
ok(I.tribunes>=I.dom*E.GAIN_TRIB()[2]*.8,'tribunes : '+I.tribunes+' po de billetterie en plus');
ok(I.terrain>0&&I.gain>I.terrain,'terrain : '+I.terrain.toFixed(1)+' points de progression en plus (sur '+I.gain+')');
const B=E.infraBilan(S,T);
ok(B.length===4&&B.every(b=>b.saison&&b.nom),'un bilan par installation');
{const tb=B.find(b=>b.k==='tribunes');ok(tb.rembourse>0&&tb.prochain&&tb.prochain.matchs>0&&tb.prochain.cout===E.STADE.tribunes.cout[2],'tribunes : remboursées à '+tb.rembourse+' %, niveau suivant en '+tb.prochain.matchs+' matchs')}
{const te=B.find(b=>b.k==='terrain');ok(te.rembourse===null&&te.prochain&&te.prochain.parSaison>0,'terrain : investissement sportif, niveau suivant +'+te.prochain.parSaison+' points par saison')}
{const L=E.infraLignes(S,T);ok(/Votre stade vous a rapporté \d+ po cette saison/.test(L[0]),'« '+L[0]+' »');ok(L.some(t=>/meilleur placement/.test(t)),'le meilleur placement')}
{const g=S.gazettes.find(x=>x.final);ok(g&&g.final.infra&&g.final.infra.length>=3,'le bilan de fin de saison parle des installations')}
ok(E.migrer(JSON.parse(JSON.stringify(Object.assign({},S,{})))),'sauvegarde rechargée');
{const S2=JSON.parse(JSON.stringify(S));S2.teams.forEach(X=>{delete X.infra;delete X.infraTot});E.courant(S2);ok(E.infraBilan(S2,S2.teams[0]).length===4,'ancienne sauvegarde sans comptes : pas d\'erreur')}
/* ligue : privé */
{E.setR(E.graine(9));const L=E.nouvelleLigue({nom:'I',taille:6,reglages:{amical:false},clubs:['A','B','C'].map((n,i)=>({nom:'FC '+n,peuple:['nain','orque','elfe'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%3===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
  const[A,Bc]=E.humains(L);A.stade={buvette:2};for(let k=0;k<3;k++)E.jouerJournee(L);
  ok(A.infra&&E.infraDe(A,L.saison).buvette>0,'ligue : la buvette d\'un ami compte');const V=E.vuePour(L,Bc.id);ok(!V.teams[A.id].infra&&!V.teams[A.id].infraTot,'ligue : les comptes du stade d\'un ami restent privés');
  ok(E.vuePour(L,A.id).teams[A.id].infra,'ligue : chacun voit les siens')}
console.log(err?'✗ '+err+' erreur(s)':'OK : infrastructures visibles');process.exit(err?1:0);
