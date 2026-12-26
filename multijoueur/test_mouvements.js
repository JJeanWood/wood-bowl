/* 26/12 (Juju) : les mouvements des joueurs à l'intersaison, avec un aller-retour par la sauvegarde entre chaque geste (comme au serveur).
   Un joueur mis en vente puis parti (renvoyé, laissé partir, échangé) n'est plus en vente, ne reste pas dans deux clubs ; un transfuge arrive vraiment.
   node multijoueur/test_mouvements.js [fichier de ligue à l'intersaison] */
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n')+
  ';return{appliquerAction,appliquerEchange,vueClub,vuePour,humains,courant,G,estH,rangerMouvements,nouvelleLigue,demarrerSaison,jouerJournee,passerIntersaison,marcheCommun,depouillerMercato,nouvelleSaison,depouillerDraft,plancherDe,setR:f=>{R=f},graine}')();
let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const relire=S=>{const x=JSON.parse(JSON.stringify(S));E.courant(x);return x};
let brut;E.setR(E.graine(31));
if(process.argv[2]){const L=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));brut=JSON.stringify(L.teams?L:Object.values(L).find(x=>x&&x.teams))}
else{const L=E.nouvelleLigue({nom:'M',taille:6,clubs:['A','B','C','D'].map(x=>({nom:'FC '+x,peuple:'humain'})),reglages:{}});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((T,k)=>L.draft.vivier.filter((p,i)=>i%4===k).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)})));E.depouillerDraft(L,M)}
  if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
  for(let j=0;j<4;j++)E.jouerJournee(L);L.fini=true;E.passerIntersaison(L);if(!(L.marche&&L.marche.length))L.marche=E.marcheCommun(L);brut=JSON.stringify(L)}
const charge=()=>{const S=JSON.parse(brut);E.courant(S);return S};
const libre=T=>T.joueurs.filter(x=>!x.leg&&!x.mort&&!x.pret&&!x.temp&&(x.jc===undefined||x.jc>1)&&!x.nouveau);
const chez=(S,id)=>S.teams.filter(X=>X.joueurs.some(x=>x.id===id)).map(X=>X.id);
{const S=charge(),av=S.teams.map(T=>T.joueurs.map(p=>p.id)),doubles=[...new Set(av.flat().filter(x=>av.flat().filter(y=>y===x).length>1))];E.rangerMouvements(S);
  if(doubles.length)console.log('  joueurs en double dans ce fichier, réparés :',doubles.map(d=>{const T=S.teams.find(X=>X.joueurs.some(p=>p.id===d));return T.joueurs.find(p=>p.id===d).nom+' → '+T.nom}).join(', '));
  ok(S.teams.every((T,i)=>av[i].filter(x=>!doubles.includes(x)).join()===T.joueurs.map(p=>p.id).filter(x=>!doubles.includes(x)).join()),'la réparation ne touche à aucun effectif sain');ok(doubles.every(d=>chez(S,d).length===1),'plus personne dans deux clubs')}
const ids=E.humains(charge()).map(T=>T.id);let faits=0;
ids.forEach(t=>{['renvoyer','depart'].forEach(voie=>{let S=charge(),T=S.teams[t],p=null,r;
    for(const q of libre(T)){r=E.appliquerAction(S,T,{k:'mettreEnVente',id:q.id,prix:60});if(r.ok){p=q;break}}
    if(!p)return;faits++;const id=p.id,nom=T.nom+' · '+voie+' : ';
    ok(S.marche.some(x=>x.vente&&x.id===id),nom+'l\'annonce est au marché');
    if(voie==='depart')E.G(S,T).inter.arrivees.push({k:'depart',p,indem:20,texte:''});
    S=relire(S);T=S.teams[t];const or=T.or,nb=T.joueurs.length,A=E.G(S,T).inter.arrivees;
    r=voie==='depart'?E.appliquerAction(S,T,{k:'arrivee',i:A.length-1,oui:true}):E.appliquerAction(S,T,{k:'renvoyer',id});
    if(r.erreur){ok(false,nom+r.erreur);return}
    S=relire(S);T=S.teams[t];ok(!chez(S,id).includes(t)&&T.joueurs.length===nb-1,nom+'il a quitté l\'effectif');ok(chez(S,id).length===(voie==='depart'?1:0),nom+'il est dans un seul club ('+chez(S,id)+')');
    if(voie==='depart')ok(T.or===or+20,nom+'une seule indemnité');
    ok(!S.marche.some(x=>x.vente&&x.id===id),nom+'plus d\'annonce au marché');ok(!S.teams.some(X=>X.joueurs.some(x=>x.id===id&&x.enVente)),nom+'plus de marque « en vente »');
    ids.forEach(k=>ok(!E.vueClub(S,k).marche.some(x=>x.id===id),nom+'personne ne le voit au marché'));
    const m=E.depouillerMercato(S,[{club:ids.find(k=>k!==t),joueur:id,montant:500}]);ok(!m.ventes.some(v=>v.id===id),nom+'aucune vente fantôme')});
  /* le retenir : il reste, et reste en vente */
  {let S=charge(),T=S.teams[t];const p=libre(T).find(q=>E.appliquerAction(S,T,{k:'mettreEnVente',id:q.id,prix:60}).ok);if(p){E.G(S,T).inter.arrivees.push({k:'depart',p,indem:20,texte:''});S=relire(S);T=S.teams[t];
    E.appliquerAction(S,T,{k:'arrivee',i:E.G(S,T).inter.arrivees.length-1,oui:false});S=relire(S);const q=S.teams[t].joueurs.find(x=>x.id===p.id);ok(q&&q.boude&&q.enVente&&S.marche.some(x=>x.vente&&x.id===p.id),'retenu : il boude, et reste en vente')}}
  /* en double, mais passé depuis chez un autre ami (il n'a rien cédé, lui) : il le garde */
  {let S=charge();const T=S.teams[t],ia=S.teams.find(X=>!E.estH(X)),p=libre(T)[0];if(ia&&p){ia.joueurs.push(JSON.parse(JSON.stringify(p)));S=relire(S);E.rangerMouvements(S);ok(chez(S,p.id).join()===String(t),'un ami qui n\'a pas cédé le joueur le garde')}}
  /* déjà abîmé par l'ancien bug : réparé à la première écriture, et tout de suite à l'écran */
  {let S=charge();const T=S.teams[t],ia=S.teams.find(X=>!E.estH(X)),p=libre(T)[0];if(ia&&p){p.enVente={prix:50,s:S.saison,j:0};ia.joueurs.push(JSON.parse(JSON.stringify(p)));E.G(S,T).inter.journal.push(p.nom+' part chez '+ia.court+' (+20 po)');S.marche.push(Object.assign(JSON.parse(JSON.stringify(p)),{vente:{club:t,clubNom:T.court,prix:50},vuPar:{}}));S=relire(S);
    const v=E.vueClub(S,t);ok(!v.club.joueurs.some(x=>x.id===p.id)&&!v.marche.some(x=>x.id===p.id),'l\'écran du club est juste avant toute écriture');
    E.rangerMouvements(S);ok(chez(S,p.id).join()===String(ia.id)&&!ia.joueurs.concat(S.teams[ia.id].joueurs).some(x=>x.id===p.id&&x.enVente&&S.teams[ia.id].joueurs.includes(x)),'le joueur en double ne reste que dans son nouveau club')}}
});
ok(faits>=4,'assez de cas essayés ('+faits+')');
/* échange entre amis d'un joueur en vente */
{let S=charge();const A=S.teams[ids[0]],B=S.teams[ids[1]];let r,p,q;for(p of libre(A)){if(!E.appliquerAction(S,A,{k:'mettreEnVente',id:p.id,prix:60}).ok)continue;q=libre(B)[0];r=E.appliquerEchange(S,{de:A.id,vers:B.id,donne:{joueurs:[p.id]},recoit:{joueurs:[q.id]}});break}
  ok(r===null,'échange fait ('+r+')');S=relire(S);const z=S.teams[B.id].joueurs.find(x=>x.id===p.id);ok(z&&!z.enVente&&!S.marche.some(x=>x.vente&&x.id===p.id),'un joueur échangé n\'est plus en vente, ni chez l\'un ni chez l\'autre')}
/* un transfuge d'un club de l'ordinateur arrive vraiment (avant : « déjà signé ailleurs » à tous les coups) */
{let S=charge();let T=S.teams[ids[0]];const ia=S.teams.find(X=>!E.estH(X)&&X.joueurs.length>6);const p=ia.joueurs.find(x=>!x.mort&&!x.leg);T.or=500;while(T.joueurs.length>9)T.joueurs.pop();
  E.G(S,T).inter.arrivees.push({k:'migrant',p,de:ia.id,prime:4,texte:''});S=relire(S);T=S.teams[ids[0]];const r=E.appliquerAction(S,T,{k:'arrivee',i:E.G(S,T).inter.arrivees.length-1,oui:true});S=relire(S);
  ok(chez(S,p.id).join()===String(ids[0])&&S.teams[ids[0]].or===496,'un transfuge rejoint le club, et un seul ('+(r.msg||r.erreur)+')')}
{const S=charge();try{E.depouillerMercato(S,[]);E.nouvelleSaison(S);ok(S.phase==='saison','la saison suivante démarre')}catch(e){ok(false,'nouvelle saison : '+e.message)}}
console.log(err?'ÉCHEC : '+err+' sur '+n:'Tout est bon : '+n+' vérifications sur les mouvements de joueurs.');process.exit(err?1:0);
