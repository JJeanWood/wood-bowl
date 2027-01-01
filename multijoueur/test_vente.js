/* 18/12 (MAJ inter saison 1-2, étape 3) : vendre un joueur au mercato, à son prix. node multijoueur/test_vente.js [dossier du jeu]
   Ligue : mise en vente (geste), annonce au marché commun, pas de mise sur son propre joueur, mise minimale = prix de départ, dépouillement (2e offre + 1,
   au moins le prix), le vendeur touche le prix moins 10 %, comptes justes, effectif minimum, 2 en vente au plus, légende de copain refusée, retrait,
   invendu qui reste en vente, vue de chaque ami. Solo : offres de l'ordinateur, vente au prix, offre en dessous à accepter. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{VENTE,valeurVente,bornesVente,mettreEnVente,retirerVente,ventesSolo,accepterOffreVente,nouvellePartie,nouvelleLigue,nouveauJoueur,depouillerDraft,depouillerMercato,demarrerSaison,miseValide,marcheCommun,appliquerAction,vuePour,jouerJournee,humains,estH,graine,setR:f=>{R=f},plancherDe,MIN_EFFECTIF,LEG_AMIS,migrer,courant};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
/* --- ligue --- */
E.setR(E.graine(31));const L=E.nouvelleLigue({nom:'V',taille:6,reglages:{marcheQuotidien:true} /* 18/12 : le mécanisme de vente, marché ouvert à chaque journée */,clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,peuple:['nain','orque','elfe','humain'][i]}))});
const [A,B,C]=E.humains(L);
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach(T=>{L.draft.vivier.filter((p,i)=>i%4===E.humains(L).indexOf(T)).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
E.jouerJournee(L);E.jouerJournee(L); /* les joueurs ont joué : revendables */
ok(A.joueurs.length>E.MIN_EFFECTIF+2,'A a assez de joueurs ('+A.joueurs.length+')');
A.joueurs.forEach(x=>{if(typeof x.arr==='number')x.arr=2}); /* 01/01 : un joueur tout juste acheté ne se revend pas plus cher que son prix (voir test_prets) */
const p=A.joueurs.find(x=>!x.leg&&!x.mort&&!x.pret&&!x.temp);const v=E.valeurVente(p),[mn,mx]=E.bornesVente(p);
ok(mn===Math.ceil(v*.5)&&mx===Math.round(v*1.5),'bornes 50 % – 150 % de la valeur ('+mn+' – '+mx+', valeur '+v+')');
let r=E.appliquerAction(L,A,{k:'mettreEnVente',id:p.id,prix:v});ok(r.ok,'geste « mettreEnVente » : '+(r.msg||r.erreur));
ok(p.enVente&&p.enVente.prix===v,'le joueur est marqué en vente à '+v+' po');
ok(A.joueurs.includes(p),'il reste dans l\'effectif (il peut jouer)');
const an=L.marche.find(x=>x.vente&&x.id===p.id);ok(an&&an.vente.club===A.id&&E.plancherDe(an)===v,'il apparaît au marché commun, mise minimale = prix de départ');
ok(/votre joueur/.test(E.miseValide(L,A,p.id,v+5)||''),'pas de mise sur son propre joueur');
ok(/Mise minimale/.test(E.miseValide(L,B,p.id,v-1)||''),'mise sous le prix de départ refusée');
B.or=Math.max(B.or,v*3);C.or=Math.max(C.or,v*3);
ok(E.miseValide(L,B,p.id,v+10)===null,'mise de B recevable');
/* la vue : chacun voit « mis en vente par », le vendeur sait que c'est le sien */
{const VB=E.vuePour(L,B.id),VA=E.vuePour(L,A.id);const qb=VB.marche.find(x=>x.vente&&x.id===p.id),qa=VA.marche.find(x=>x.vente&&x.id===p.id);
  ok(qb&&qb.vente.clubNom===A.court&&!qb.vente.moi,'vue de B : « mis en vente par '+A.court+' »');ok(qa&&qa.vente.moi,'vue de A : son propre joueur')}
/* limites */
{const q=A.joueurs.filter(x=>x!==p&&!x.leg&&!x.mort&&(x.jc||0)>=1); /* un joueur qui n’a pas encore joué ne se revend pas */r=E.appliquerAction(L,A,{k:'mettreEnVente',id:q[0].id,prix:1});ok(r.ok,'un 2e joueur en vente');
  ok(q[0].enVente.prix===E.bornesVente(q[0])[0],'prix trop bas ramené à 50 %');
  r=E.appliquerAction(L,A,{k:'mettreEnVente',id:q[1].id,prix:50});ok(r.erreur&&/Deux joueurs/.test(r.erreur),'pas de 3e joueur en vente');
  r=E.appliquerAction(L,A,{k:'retirerVente',id:q[0].id});ok(r.ok&&!q[0].enVente&&!L.marche.some(x=>x.vente&&x.id===q[0].id),'retrait de la vente (le marché aussi)')}
{const leg=E.nouveauJoueur(L,'humain',0,{poste:'Passeur'});leg.leg=E.LEG_AMIS[1].id;leg.jc=3;A.joueurs.push(leg);r=E.appliquerAction(L,A,{k:'mettreEnVente',id:leg.id,prix:30});ok(r.erreur&&/copain/.test(r.erreur),'légende de copain : pas en vente');A.joueurs.pop()}
/* dépouillement */
const orA=A.orAvant=A.or,orB=B.or,orC=C.or;
const res=E.depouillerMercato(L,[{club:B.id,joueur:p.id,montant:v+20},{club:C.id,joueur:p.id,montant:v+8},{club:A.id,joueur:p.id,montant:v+500}]);
const vt=res.ventes.find(x=>x.id===p.id);ok(vt&&vt.club===B.id,'B remporte le joueur');
ok(vt&&vt.prix===v+9,'B paie la 2e offre + 1 ('+(vt&&vt.prix)+' po)');
ok(B.or===orB-(v+9),'B a payé');const net=(v+9)-Math.round((v+9)*.1);ok(A.or===orA+net&&vt.net===net,'A touche le prix moins 10 % ('+net+' po)');
ok(C.or===orC,'C ne paie rien');ok(!A.joueurs.includes(p)&&(B.joueurs.includes(p)||(L.teams[B.id].gest&&L.teams[B.id].gest.attente===p)),'le joueur a changé de club');ok(!p.enVente,'plus en vente');
ok(L.ligueNews&&L.ligueNews.some(n=>n.t.includes(p.nom)),'brève de la vente dans les nouvelles de la ligue');
/* invendu : il reste au club et revient au marché suivant */
{const q=A.joueurs.find(x=>!x.leg&&!x.mort&&!x.pret&&!x.temp&&x.jc>=1);E.appliquerAction(L,A,{k:'mettreEnVente',id:q.id,prix:E.bornesVente(q)[1]});E.depouillerMercato(L,[]);
  ok(A.joueurs.includes(q)&&q.enVente,'sans mise : il reste chez vous, toujours en vente');L.marche=E.marcheCommun(L);ok(L.marche.some(x=>x.vente&&x.id===q.id),'il revient au marché suivant')}
/* effectif minimum */
{const X=C;while(X.joueurs.length>E.MIN_EFFECTIF+1)X.joueurs.pop();const q=X.joueurs.find(x=>!x.leg&&x.jc>=1)||X.joueurs[0];q.jc=3;r=E.appliquerAction(L,X,{k:'mettreEnVente',id:q.id,prix:10});
  const q2=X.joueurs.find(x=>x!==q);q2.jc=3;const r2=E.appliquerAction(L,X,{k:'mettreEnVente',id:q2.id,prix:10});ok(r.ok&&r2.erreur&&/au moins/.test(r2.erreur),'effectif minimum garanti ('+(r2.erreur||'')+')')}
/* --- solo --- */
E.setR(E.graine(77));const S=E.nouvellePartie('Vente','nain');E.courant(S);const T=S.teams[0];for(let k=0;k<2;k++){if(S.evt)S.evt=null;E.jouerJournee(S)}
const libre=x=>!x.leg&&!x.mort&&!(typeof x.jc==='number'&&x.jc<1);const s1=T.joueurs.find(libre);const vs=E.valeurVente(s1);r=E.mettreEnVente(S,s1.id,E.bornesVente(s1)[0],T);ok(r.ok,'solo : mise en vente');
let vendu=false,or0=T.or;for(let k=0;k<6&&!vendu;k++){E.ventesSolo(S);S.jour++;vendu=!T.joueurs.includes(s1)}
ok(vendu,'solo : vendu à bas prix en quelques journées');
const s2=T.joueurs.find(x=>libre(x)&&x!==s1);E.mettreEnVente(S,s2.id,E.bornesVente(s2)[1],T);let offre=false;for(let k=0;k<12&&!offre&&T.joueurs.includes(s2);k++){E.ventesSolo(S);S.jour++;offre=!!s2.offreV}
ok(offre||!T.joueurs.includes(s2),'solo : au prix fort, une offre en dessous finit par arriver');
if(offre){const o=s2.offreV.montant,o0=T.or;r=E.accepterOffreVente(S,s2.id,T);ok(r.ok&&!T.joueurs.includes(s2)&&T.or===o0+o-Math.round(o*.1),'solo : offre acceptée, '+o+' po moins 10 %')}
ok(E.migrer(JSON.parse(JSON.stringify(S))),'la sauvegarde se recharge');
console.log(err?'✗ '+err+' erreur(s)':'OK : vendre au mercato');process.exit(err?1:0);
