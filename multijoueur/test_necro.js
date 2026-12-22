/* 18/12 (MAJ inter saison 1-2, étape 6, corrigée avec Juju) : le Cimetière et les morts-vivants de Krom. node multijoueur/test_necro.js [dossier du jeu]
   Les reliques sont UNIQUEMENT les cinq pièces de Krom. Décès → Cimetière (épitaphe), et RIEN d'autre tant que Krom dort (aucun texte, aucun relevé).
   Krom se réveille (5 pièces au même club) → tout le Cimetière se relève (morts-vivants au mercato suivant, rabais pour l'ancien club) ;
   ensuite chaque nouveau mort se relève ; Vorgath l'Exhumeur n'apparaît qu'en serviteur de Krom ; anciennes sauvegardes (jauge du nécromancien) nettoyées. */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{NECRO,enterrer,releverCimetiere,mvActifs,migrerNecro,reveilKrom,RELIQUES,nouvellePartie,nouvelleLigue,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,depouillerDraft,depouillerMercato,demarrerSaison,marcheCommun,courant,migrer,prixMarche,salaire,G,EPITAPHES};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const interdit=/krom|nécroman|vorgath|exhumeur|relève|ressusc|résurrect|mort-vivant|morts-vivants|squelette/i;
/* --- solo, Krom endormi --- */
E.setR(E.graine(21));const S=E.nouvellePartie('Necro','humain');E.courant(S);const T=S.teams[0];
const victimes=[];for(let k=0;k<4;k++){if(S.evt)S.evt=null;const p=T.joueurs.filter(x=>!x.titulaire)[0]||T.joueurs[T.joueurs.length-1];p.mort=true;victimes.push({id:p.id,nom:p.nom,f:p.f,v:p.v,poste:p.poste,sexe:p.sexe});E.jouerJournee(S)}
ok((S.cimetiere||[]).length>=4&&S.cimetiere.every(c=>c.ep&&c.p&&c.p.nom),'les morts sont au Cimetière, avec leur épitaphe');
ok(!E.mvActifs(S),'Krom dort : pas de morts-vivants');
ok(!S.cimetiere.some(c=>c.releve)&&!(S.mvAttente||[]).length&&!S.marche.some(p=>p.mortVivant),'Krom dort : personne ne se relève, rien au marché');
ok(!(S.necro&&S.necro.log&&S.necro.log.length),'Krom dort : aucune ligne du nécromancien');
ok(!('reliques' in (S.necro||{})),'plus de jauge de reliques du nécromancien');
{const g=E.G(S,T);const txt=JSON.stringify(S.gazettes)+JSON.stringify(g.lignesGaz||[]);const m=txt.match(/.{0,60}(nécroman|vorgath|exhumeur|morts-vivants|mort-vivant|krom).{0,60}/i);ok(!m,'Krom dort : la gazette ne dit rien ('+(m&&m[0])+')')}
/* l'écran du Cimetière (jeu-intersaison.js) avant le réveil : aucun mot interdit */
{const src=require('./jeu_source.js').lire(dir);const a=src.indexOf('function blocCimetiere');const b=src.indexOf('function blocInter');const f=src.slice(a,b);
  const avant=f.split(':\'<p class="note" style="margin-top:6px">Ici reposent')[1]||'';ok(avant&&!interdit.test(avant.split('</p>')[0]),'écran du Cimetière avant le réveil : texte neutre')}
/* --- le réveil --- */
for(let k=0;k<E.RELIQUES.length;k++)(S.reliques=S.reliques||{liste:[],prochaine:0,n:0,reveils:0,log:[]}).liste.push({k:E.RELIQUES[k].k,club:T.id,nom:T.court,t:k+1});
E.reveilKrom(S);
ok(E.mvActifs(S)&&S.reliques.reveils===1,'les cinq pièces réunies : Krom se réveille, les morts-vivants sont débloqués');
const nRel=S.cimetiere.filter(c=>c.releve).length;ok(nRel>=4&&S.mvAttente.length===nRel,'tout le Cimetière se relève ('+nRel+')');
ok(S.necro.log.some(l=>/NUIT DES MORTS/.test(l.t)&&/serviteur de Krom|Krom s'est réveillé/.test(l.t)),'la brève : le serviteur de Krom relève les morts');
const mv=S.mvAttente.find(p=>p.id===victimes[0].id);
ok(mv&&mv.race==='mortvivant'&&/^mv\/(cogneur|coureur|passeur|pilier)_(m|f)$/.test(mv.tete),'race mort-vivant, portrait img/mv ('+(mv&&mv.tete)+')');
ok(fs.existsSync(dir+'/img/'+mv.tete+'.jpg'),'le portrait existe');
ok(mv.poste===victimes[0].poste&&mv.f>=victimes[0].f&&mv.v<=victimes[0].v,'même poste, plus de force, moins de vitesse');
ok(mv.sal<=Math.max(1,Math.round(E.salaire(mv)*.6)),'salaire bas');ok(mv.fatigueMV>1,'plus de fatigue');
if(S.evt)S.evt=null;E.G(S,T).evt=null;E.G(S,T).evtSuite=null;T.joueurs=T.joueurs.filter(p=>!p.krom);
/* un nouveau mort après le réveil se relève tout seul */
{const p=T.joueurs.filter(x=>!x.titulaire&&!x.mort)[0]||T.joueurs.filter(x=>!x.mort).slice(-1)[0];p.mort=true; /* 21/12 : robuste si tout l'effectif valide est titulaire */E.jouerJournee(S);const c=S.cimetiere.find(c=>c.p.id===p.id);ok(c&&c.releve,'après le réveil, un nouveau mort se relève la nuit suivante')}
const enMarche=S.marche.filter(p=>p.mortVivant);ok(enMarche.length>=nRel,'ils sont au marché (solo) : '+enMarche.length);
{const q=enMarche.find(p=>p.mvOrigine===T.id);ok(q&&E.prixMarche(S,q)<=Math.round(q.demande/0.7*.85)+2,'rabais pour l\'ancien club')}
/* --- ligue --- */
E.setR(E.graine(8));const L=E.nouvelleLigue({nom:'N',taille:6,reglages:{marcheQuotidien:true},clubs:['A','B','C'].map((x,i)=>({nom:'FC '+x,peuple:['nain','orque','elfe'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%3===i).slice(0,10).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
const [A,B]=E.humains(L);const morts=A.joueurs.slice(-2);morts.forEach(p=>E.enterrer(L,A,p,1));A.joueurs=A.joueurs.filter(p=>!morts.includes(p));
ok(!(L.mvAttente||[]).length&&!(L.ligueNews||[]).some(n=>interdit.test(n.t)),'ligue, Krom endormi : rien ne se relève, aucune nouvelle');
L.reliques={liste:E.RELIQUES.map((r,i)=>({k:r.k,club:B.id,nom:B.court,t:i+1})),prochaine:0,n:5,reveils:0,log:[]};E.reveilKrom(L);
ok(L.mvAttente&&L.mvAttente.length===2,'ligue : au réveil de Krom (chez un autre club), les morts se relèvent');
L.marche=E.marcheCommun(L);const lot=L.marche.filter(p=>p.mortVivant);ok(lot.length===2,'ligue : ils sont aux enchères du marché');
A.or=999;B.or=999;const cible=lot[0],pl=E.plancherDe(cible);
const r=E.depouillerMercato(L,[{club:A.id,joueur:cible.id,montant:pl+10},{club:B.id,joueur:cible.id,montant:pl+5}]);const v=r.ventes.find(x=>x.id===cible.id);
ok(v&&v.club===A.id&&v.prix===Math.max(1,Math.round((pl+6)*(1-E.NECRO.rabais))),'ligue : l\'ancien club gagne et paie avec le rabais ('+(v&&v.prix)+' po)');
ok(L.mvAttente.length===1&&!L.mvAttente.some(p=>p.id===cible.id),'ligue : vendu, il ne revient plus au marché');
ok(L.ligueNews.some(n=>/NUIT DES MORTS/.test(n.t)),'ligue : la nuit des morts dans les nouvelles');
/* --- anciennes sauvegardes du premier nécromancien --- */
{const O=JSON.parse(JSON.stringify(S));O.mvDebloques=false;O.reliques={liste:[],prochaine:1,n:1,reveils:0,log:[]};O.necro={reliques:3,N:5,log:[{t:'x'}],nuits:1};O.mvAttente=[{id:1}];O.marche.push({mortVivant:{s:1},id:99999});
  E.migrerNecro(O);ok(!('reliques' in O.necro)&&!O.mvAttente.length&&!O.marche.some(p=>p.mortVivant)&&!O.cimetiere.some(c=>c.releve),'ancienne sauvegarde : jauge et relevés d\'avant Krom effacés')}
ok(E.migrer(JSON.parse(JSON.stringify(S))),'sauvegarde rechargée');
console.log(err?'✗ '+err+' erreur(s)':'OK : Cimetière, réveil de Krom, morts-vivants');process.exit(err?1:0);
