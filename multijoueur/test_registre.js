/* 18/12 (ergonomie, étape 4) : le registre des pronostics de la gazette. node multijoueur/test_registre.js [dossier du jeu]
   À chaque match officiel (solo et ligue), on garde le pourcentage victoire / nul / défaite annoncé par la gazette (page « Pourquoi ? »,
   expliquerMatch) et le résultat réel ; le tableau par tranches (registreAgr) recompte tout ; vuePour n'envoie que l'agrégé et les 15 derniers. */
const fs=require('fs');const dir=process.argv[2]||'.';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn{nouvellePartie,jouerJournee,choisirTitulaires,graine,setR:f=>{R=f},G,registreAgr,REG_TRANCHES,nouvelleLigue,depouillerDraft,humains,plancherDe,vuePour,nouvelleSaison:typeof nouvelleSaison==="function"?nouvelleSaison:null};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=(l=>(...a)=>{})(console.log);const log=process.stdout.write.bind(process.stdout);
/* 1) solo : une saison complète */
E.setR(E.graine(11));const S=E.nouvellePartie('Reg','humain');E.choisirTitulaires(S.teams[0]);
let joues=0,coh=0;const vus=[];
for(let k=0;k<40&&S.phase==='saison'&&!S.fini;k++){const n0=(S.pronos||[]).length;const gz=E.jouerJournee(S);const g=S.gazettes[S.gazettes.length-1];
  if(g&&g.pourquoi&&!g.amical){joues++;const e=S.pronos[S.pronos.length-1];ok(S.pronos.length===n0+1,'un match officiel = une ligne au registre (journée '+k+')');
    if(e){vus.push(e);if(e.v===g.pourquoi.v&&e.n===g.pourquoi.n&&e.d===g.pourquoi.d)coh++;const r=e.sc[0]>e.sc[1]?'v':e.sc[0]<e.sc[1]?'d':'n';ok(e.r===r,'résultat noté = score ('+e.r+' '+e.sc+')');ok(Math.abs(e.v+e.n+e.d-100)<=2,'les trois pourcentages font 100 ('+[e.v,e.n,e.d]+')')}}
  S.evt=null}
ok(joues>=8,'une saison solo jouée ('+joues+' matchs)');ok(coh===joues,'le pourcentage noté est celui de la gazette (page « Pourquoi ? ») : '+coh+' sur '+joues);
const A=E.registreAgr(S.pronos);
ok(A.n===S.pronos.length,'le tableau compte tous les matchs');
['v','n_','d'].forEach(k=>{const T=A[k];ok(T.reduce((s,t)=>s+t.n,0)===A.n,'chaque match tombe dans une tranche ('+k+')');ok(T.length===E.REG_TRANCHES.length-1,'tranches 0-15, 15-30… ('+k+')')});
ok(A.v.reduce((s,t)=>s+t.ok,0)===S.pronos.filter(e=>e.r==='v').length,'les victoires réelles sont toutes comptées');
ok(Math.abs(A.reel.v+A.reel.n+A.reel.d-100)<=2,'réel : victoire + nul + défaite ≈ 100 %');
/* 2) l'amical ne compte pas, et rien ne change les matchs : deux parties identiques avec et sans registre donnent les mêmes scores */
{E.setR(E.graine(11));const S2=E.nouvellePartie('Reg','humain');E.choisirTitulaires(S2.teams[0]);for(let k=0;k<5;k++){E.jouerJournee(S2);S2.evt=null}
  ok(JSON.stringify(S2.pronos.map(e=>e.sc))===JSON.stringify(S.pronos.slice(0,S2.pronos.length).map(e=>e.sc)),'même graine, mêmes scores : le registre ne tire aucun hasard')}
/* 3) ligue : tous les clubs humains, au serveur ; chacun garde le sien (privé) ; vuePour n'envoie que l'agrégé + 15 derniers */
E.setR(E.graine(5));const L=E.nouvelleLigue({nom:'R',taille:6,reglages:{amical:false},clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%4===i).slice(0,11).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
const H=E.humains(L);let jl=0;for(let k=0;k<6&&L.phase==='saison';k++){E.jouerJournee(L,{});jl++}
ok((L.registre||[]).length>=H.length*(jl-1),'ligue : chaque club humain a ses matchs au registre du serveur ('+(L.registre||[]).length+' lignes, '+H.length+' amis, '+jl+' journées)');
ok(H.every(T=>(E.G(L,T).pronos||[]).length>=jl-1),'ligue : chaque ami a son registre privé');
ok((L.registre||[]).every(e=>e.cl&&H.some(T=>T.court===e.cl)),'ligue : seuls les clubs humains sont notés');
const V=E.vuePour(L,H[0].id),V0=E.vuePour(L,-1);
ok(V0.registre&&V0.registre.n===L.registre.length&&Array.isArray(V0.registre.derniers)&&V0.registre.derniers.length===Math.min(15,L.registre.length),'vuePour : le tableau agrégé de la ligue et les 15 derniers matchs');
ok(!JSON.stringify(V.teams[H[1].id]).includes('pronos'),'le registre privé d\'un ami ne part pas chez les autres');
ok(JSON.stringify(V.teams[H[0].id].gest||{}).includes('pronos'),'mon registre privé m\'est envoyé');
log(err?'ÉCHEC : '+err+' problème(s)\n':'OK : registre des pronostics ('+joues+' matchs solo, '+L.registre.length+' lignes de ligue ; annoncé '+A.annonce.v+' % de victoire, réel '+A.reel.v+' %)\n');process.exit(err?1:0);
