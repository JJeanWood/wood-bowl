/* 18/12 (MAJ inter saison 1-2, étape 8) : Krom à six pièces, entraîneur adjoint pour les 3 derniers amis (21/12), ordinateur moins dur contre le bas, terrain doublé.
   node multijoueur/test_etape8.js [dossier du jeu] */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{completerIntersaison,RELIQUES,attribuerRelique,reveilKrom,migrerKrom,poserAdjoints,nbAdjoints,adjointActif,estH,retardIA,TERRAIN_K,RATTRAPAGE_K,IA_FAIRPLAY,nouvelleLigue,depouillerDraft,humains,graine,setR:f=>{R=f},plancherDe,classement,courant,entrainer,jouerJournee,G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
const log=console.log;console.log=()=>{};
ok(E.RELIQUES.length===6&&['casque','buste','brasg','brasd','jambeg','jambed'].every(k=>E.RELIQUES.some(r=>r.k===k)),'six pièces : Casque, Buste, deux Bras, deux Jambes');
function ligue(seed){E.setR(E.graine(seed));const L=E.nouvelleLigue({nom:'K',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain','gobelin','elfenoir'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%6===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}E.courant(L);return L}
/* distribution : une pièce par titre (premier de la saison régulière, vainqueur de la Coupe du Gourdin, champion de la Semaine du Gourdin) */
const titres=(L,c,p)=>{L.coupe=L.coupe||{};L.coupe.vainqueur=c.court;L.coupe.vainqueurNom=c.nom;L.po={cl:E.classement(L).map(T=>T.id),fin:{champion:p.id}}};
{const L=ligue(3);const cl=E.classement(L);titres(L,cl[3],cl[5]);
  E.attribuerRelique(L);const R=L.reliques;const de=T=>R.liste.filter(r=>r.club===T.id).map(r=>r.k);
  ok(R.liste.length===3,'fin de saison 1 : trois pièces en jeu ('+R.liste.map(r=>r.k+'→'+r.nom).join(', ')+')');
  ok(de(cl[0]).join()==='casque','le Casque au premier de la saison régulière');
  ok(de(cl[3]).length===1&&de(cl[5]).length===1,'une pièce au vainqueur de la coupe, une au champion de la Semaine du Gourdin');
  ok((R.log||[]).length>=3,'des brèves pour annoncer les pièces : « '+R.log[0]+' »');
  L.saison++;L.po.cl=E.classement(L).map(T=>T.id);titres(L,cl[2],cl[4]);E.attribuerRelique(L);
  ok(new Set(R.liste.map(r=>r.k)).size===6,'fin de saison 2 : les six pièces sont en jeu');
  R.liste.forEach(r=>{r.club=cl[1].id;r.nom=cl[1].court});E.reveilKrom(L);ok(R.reveils===1&&L.mvDebloques&&R.liste.length===0,'les six réunies : Krom se réveille, les morts-vivants sont débloqués, la chasse recommence');
  L.saison++;E.attribuerRelique(L);ok(R.liste.some(r=>r.k==='casque'),'après le réveil : la distribution recommence au Casque');}
/* un même club qui gagne plusieurs titres : une pièce par titre */
{const L=ligue(4);const cl=E.classement(L);titres(L,cl[0],cl[0]);E.attribuerRelique(L);ok(L.reliques.liste.filter(r=>r.club===cl[0].id).length===3,'trois titres pour le même club : trois pièces')}
{const L=ligue(9);const cl=E.classement(L);titres(L,cl[2],cl[2]);E.attribuerRelique(L);ok(L.reliques.liste.filter(r=>r.club===cl[2].id).length===2,'les deux coupes pour le même club : deux pièces (comme Juju)')}
/* coupe gagnée par un invité, pas de playoffs : le Casque seul */
{const L=ligue(10);L.coupe={vainqueur:'Les Invités du Nord',vainqueurNom:'Les Invités du Nord'};delete L.po;E.attribuerRelique(L);ok(L.reliques.liste.length===1,'coupe gagnée hors ligue et pas de playoffs : le Casque seul')}
/* ancienne sauvegarde : « les Jambes » */
{const S={teams:[],reliques:{liste:[{k:'jambes',club:0,nom:'X',t:1}],prochaine:5,n:1,reveils:0,log:[]}};E.migrerKrom(S);ok(S.reliques.liste[0].k==='jambeg','ancienne sauvegarde : les Jambes deviennent la Jambe gauche')}
/* l'entraîneur adjoint (21/12) : les 3 derniers AMIS du classement final (l'ordinateur ne compte pas), progression ×2 */
ok([0,1,2,3,4,5,6,7,8,10].map(E.nbAdjoints).join()==='0,0,1,1,2,2,3,3,3,3','nombre d\'adjoints selon le nombre d\'amis : '+[1,2,3,4,5,6,8,10].map(n=>n+'→'+E.nbAdjoints(n)).join(' '));
{const L=ligue(5);const am=E.classement(L).filter(T=>T.humain);am.forEach((T,i)=>T.joueurs.forEach(p=>['f','v','t'].forEach(k=>{p[k]=i<3?80:55;if(p.cap)p.cap[k]=95}))); /* 28/12 : il faut aussi une équipe faible */E.poserAdjoints(L);const bas=am.slice(-3),haut=am.slice(0,-3);
  ok(am.length===6&&bas.every(T=>T.adjoint===L.saison+1)&&haut.every(T=>!T.adjoint),'adjoint pour les 3 derniers amis ('+bas.map(T=>T.court).join(', ')+')');
  ok(L.teams.filter(T=>!T.humain).every(T=>!T.adjoint),'jamais pour l\'ordinateur');
  ok((L.ligueNews||[]).some(x=>/entraîneur adjoint/.test(x.t)),'la brève de la ligue');
  L.saison++;const T=bas[0];ok(E.adjointActif(T)&&!E.adjointActif(haut[0]||{}),'actif toute la saison suivante');
  /* ×2 : même joueur, même hasard */
  const p=T.joueurs[0];const cop=()=>JSON.parse(JSON.stringify(T));let g1=0,g2=0;for(let k=0;k<40;k++){const A=cop(),B=cop();delete B.adjoint;A.joueurs.forEach(q=>{q.entr='f';q.forme=90;q.blesse=0});B.joueurs.forEach(q=>{q.entr='f';q.forme=90;q.blesse=0});E.setR(E.graine(k+9));E.entrainer(A);E.setR(E.graine(k+9));E.entrainer(B);
    g1+=A.joueurs.reduce((s,q,i)=>s+q.f-T.joueurs[i].f,0);g2+=B.joueurs.reduce((s,q,i)=>s+q.f-T.joueurs[i].f,0)}
  ok(g1>g2*1.6,'progression nettement plus rapide avec l\'adjoint ('+g1+' contre '+g2+' points)');L.saison++;ok(!E.adjointActif(T),'pas la saison d\'après')}
/* l'ordinateur ne se renforce que d'après ses matchs contre la 1re moitié */
{const L=ligue(6);const ia=L.teams.find(T=>!T.humain),cl=E.classement(L),n=cl.length;const bas=cl.filter((T,i)=>T.humain&&i+1>n/2),haut=cl.filter((T,i)=>T.humain&&i+1<=n/2);
  L.hist=[];for(let k=0;k<8;k++)L.hist.push({s:1,j:k,d:bas[k%bas.length].id,e:ia.id,o:[{t:'equilibre'},{t:'equilibre'}],sc:[3,0]});
  ok(E.retardIA(L,ia)===0,'battu 8 fois par les derniers : l\'ordinateur ne se renforce pas');
  L.hist=L.hist.map((h,k)=>Object.assign({},h,{d:haut[k%haut.length].id}));ok(E.retardIA(L,ia)>0,'battu par les premiers : il se renforce ('+E.retardIA(L,ia)+')')}
/* MAJ passée pendant l'intersaison, après l'ancienne remise (Casque seul) */
{const L=ligue(8);const cl=E.classement(L);L.reliques={liste:[{k:'casque',club:cl[0].id,nom:cl[0].court,t:1}],prochaine:1,n:1,reveils:0,log:[]};L.phase='inter';titres(L,cl[2],cl[4]);
  E.completerIntersaison(L);const de=T=>L.reliques.liste.filter(r=>r.club===T.id).length;ok(L.reliques.liste.length===3&&de(cl[2])===1&&de(cl[4])===1,'MAJ pendant l\'intersaison : une pièce au vainqueur de la coupe, une au champion des playoffs');ok(L.teams.some(T=>T.adjoint),'et les adjoints posés');
  E.completerIntersaison(L);ok(L.reliques.liste.length===3,'une seule fois')}
ok(E.TERRAIN_K[2]===1.24&&E.TERRAIN_K[5]===1.6,'terrain doublé (niveau 2 : ×1,24)');
/* une saison entière sans erreur */
{const L=ligue(7);let k=0;while(L.phase==='saison'&&!L.fini&&k++<40)E.jouerJournee(L,{});ok(L.phase!=='saison'||L.fini,'une saison complète')}
console.log=log;process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : Krom à six pièces, adjoint, ordinateur, terrain\n');process.exit(err?1:0);
