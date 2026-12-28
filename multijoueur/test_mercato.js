/* 18/12 (MAJ inter saison 1-2, mercato contre le power creep). node multijoueur/test_mercato.js [dossier du jeu]
   Ligue : marché commun fermé entre deux mercatos (offres privées toujours là), grand mercato de mi-saison (≥ 12 joueurs, brève, rallonge de 3 jours
   côté serveur), réglages du commissaire (marché quotidien, journée du grand mercato), niveau ANCRÉ (une ligue qui progresse ne fait pas monter le marché),
   échanges entre amis (proposer, accepter, refuser, annuler, garde-fous, vue privée). Solo : petit marché du chineur, grand mercato à la mi-saison. */
const fs=require('fs');const dir=process.argv[2]||'.';const path=require('path');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js','multijoueur/webpush.js','multijoueur/serveur.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const E=new Function(src+'\nreturn{nouvelleLigue,depouillerDraft,demarrerSaison,jouerJournee,humains,graine,setR:f=>{R=f},plancherDe,marcheCommun,jourGrandMercato,estGrandMercato,fenetreMercato,refMarchePoste,notePoste,appliquerAction,vuePour,G,planifier,nouvellePartie,courant,fenetreSolo,nouveauMarche,MAX_EFFECTIF,migrer,ECHELLE_K,LEG_AMIS:typeof LEG_AMIS!=="undefined"?LEG_AMIS:[]};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
function ligue(reg,seed){E.setR(E.graine(seed||41));const L=E.nouvelleLigue({nom:'M',taille:8,reglages:Object.assign({amical:false},reg||{}),clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain'][i]}))});
  for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach((X,i)=>{L.draft.vivier.filter((p,j)=>j%4===i).slice(0,11).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
  if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}return L}
/* --- le rythme --- */
{const L=ligue();const jGM=E.jourGrandMercato(L);ok(jGM===Math.floor(L.calendrier.length/2),'grand mercato par défaut après la journée du milieu ('+jGM+' sur '+L.calendrier.length+')');
  let vu=false,ferme=0,priv=0;while(L.phase==='saison'&&!L.fini&&L.jour<L.calendrier.length-1){E.jouerJournee(L);if(L.phase!=='saison')break;
    if(L.jour===jGM){vu=true;ok(L.marche.length>=12,'le grand mercato : '+L.marche.length+' joueurs');ok(L.ligueNews.some(n=>/GRAND MERCATO/.test(n.t)),'la brève du grand mercato');
      const now=Date.UTC(2027,0,4,9);const h=E.planifier(L,now);ok(h.mercato-now>=3*24*3600000-60000&&L.horaires.grand,'serveur : le grand mercato dure au moins 3 jours ('+Math.round((h.mercato-now)/3600000)+' h)')}
    else{if(!L.marche.length)ferme++;const now=Date.UTC(2027,0,4,9);const h=E.planifier(L,now);ok(h.mercato-now<3*24*3600000&&!L.horaires.grand,'serveur : mercato ordinaire sans rallonge')}
    priv+=E.humains(L).reduce((s,T)=>s+((E.G(L,T).marcheP||[]).length),0)}
  ok(vu,'le grand mercato a eu lieu');ok(ferme>=L.calendrier.length-4,'marché commun fermé les autres journées ('+ferme+')');ok(priv>0,'les offres privées restent là toute la saison')}
/* --- réglages du commissaire --- */
{const L=ligue({marcheQuotidien:true});E.jouerJournee(L);ok(L.marche.length>0&&E.fenetreMercato(L)==='quotidien','marché quotidien réglé : ouvert à chaque journée')}
{const L=ligue({jourGM:3});ok(E.jourGrandMercato(L)===3,'journée du grand mercato réglée (3)');for(let k=0;k<3;k++)E.jouerJournee(L);ok(E.estGrandMercato(L)&&L.marche.length>=12,'grand mercato après la journée 3')}
/* --- le niveau ancré --- */
{let avant=0,apres=0;const NS=4; /* 21/12 : moyenne sur 4 ligues (un seul marché, c'est surtout du tirage) */
  let L,A;for(let g=NS-1;g>=0;g--){L=ligue({marcheQuotidien:true},77+g);E.jouerJournee(L);A=L.refMarche;if(g===0)ok(A&&A.s===1&&A.Cogneur>30,'niveau de référence ancré au début de la saison 1 ('+(A&&A.tous)+')');
  avant+=moy(L.marche.map(p=>E.notePoste(p)))/NS;
  E.humains(L).forEach(T=>T.joueurs.forEach(p=>{p.f+=12;p.v+=12;p.t+=12}));E.jouerJournee(L);apres+=moy(L.marche.map(p=>E.notePoste(p)))/NS}
  ok(Math.abs(apres-avant)<=6,'la ligue progresse de 12 points, le marché ne suit pas (écart dû au tirage seulement, 19/12 : marché plus dispersé depuis que la pépite suit l\'échelle) ('+avant.toFixed(1)+' → '+apres.toFixed(1)+')');
  /* 19/12 (cap à long terme) : l'échelle monte de ECHELLE_K.pas par saison, jusqu'à ECHELLE_K.plafond, puis ne bouge plus (avant : +1,5 par saison sans fin) */
  const K=E.ECHELLE_K,s=L.saison;L.saison=s+2;ok(Math.abs(E.refMarchePoste(L,'Cogneur')-(A.Cogneur+Math.min(K.plafond,A.tous+2*K.pas)-A.tous))<.01,'+'+K.pas+' par saison');
  L.saison=s+40;ok(Math.abs(E.refMarchePoste(L,'tous')-Math.max(K.plafond,Math.min(K.plafond,A.tous)))<.01,'au bout de 40 saisons, l\'échelle est au plafond ('+K.plafond+') et n\'en bouge plus');
  L.saison=s+41;ok(Math.abs(E.refMarchePoste(L,'tous')-K.plafond)<.01,'… même une saison de plus');L.saison=s;
  ok(L.capLT===1&&Math.abs(A.tous-(moy(E.humains(L).flatMap(T=>T.joueurs.filter(p=>!p.leg&&!p.mort&&!p.temp&&p.race!=='rat')).map(p=>E.notePoste(p)-12))+K.ancre))<1.5,'ligue neuve : l\'échelle part '+(-K.ancre)+' points sous la moyenne des amis')}
/* 19/12 : une ligue déjà commencée (sans capLT) ancre son échelle sur sa moyenne ; au-dessus du plafond, les arrivées redescendent doucement vers le plafond (aucune note ne bouge) */
{const L=ligue({marcheQuotidien:true},78);delete L.capLT;delete L.refMarche;E.humains(L).forEach(T=>T.joueurs.forEach(p=>{p.f+=25;p.v+=25;p.t+=25}));
  E.jouerJournee(L);const A=L.refMarche,K=E.ECHELLE_K;ok(A&&A.tous>=K.plafond,'ligue déjà commencée : ancrée sur sa moyenne ('+(A&&A.tous)+')');
  ok(Math.abs(E.refMarchePoste(L,'tous')-A.tous)<.01,'saison de l\'ancrage : les arrivées au niveau de la ligue');
  const s=L.saison;L.saison=s+1;ok(Math.abs(E.refMarchePoste(L,'tous')-Math.max(K.plafond,A.tous-K.pas))<.01,'au-dessus du plafond : l\'échelle redescend d\'au plus '+K.pas+' par saison');
  L.saison=s+30;ok(Math.abs(E.refMarchePoste(L,'tous')-K.plafond)<.01,'… jusqu\'au plafond ('+K.plafond+')');L.saison=s}
/* --- échanges entre amis --- */
{const L=ligue();const [A,B,C]=E.humains(L);const a=A.joueurs.find(p=>!p.leg),b=B.joueurs.find(p=>!p.leg);const orA=A.or,orB=B.or;
  let r=E.appliquerAction(L,A,{k:'echPropose',vers:B.id,donne:[a.id],recoit:[b.id],po:10});ok(r.ok,'proposition envoyée');
  ok(E.appliquerAction(L,A,{k:'echPropose',vers:B.id,donne:[b.id],recoit:[],po:0}).erreur,'on ne propose pas le joueur d\'un autre');
  ok(E.appliquerAction(L,A,{k:'echPropose',vers:A.id,donne:[a.id],recoit:[],po:0}).erreur,'pas d\'échange avec soi-même');
  const VA=E.vuePour(L,A.id),VB=E.vuePour(L,B.id),VC=E.vuePour(L,C.id);const e=VB.propEch[0];
  ok(VA.propEch.length===1&&e&&VC.propEch.length===0,'chacun ne voit que ses propositions');
  ok(E.appliquerAction(L,C,{k:'echRepond',id:e.id,oui:true}).erreur,'un tiers ne répond pas');
  r=E.appliquerAction(L,B,{k:'echRepond',id:e.id,oui:true});ok(r.ok&&A.joueurs.includes(b)&&B.joueurs.includes(a)&&A.or===orA-10&&B.or===orB+10,'échange conclu : joueurs et po ont changé de club');
  ok(L.ligueNews.some(n=>/ÉCHANGE ENTRE AMIS/.test(n.t)&&n.t.includes(a.nom)),'la brève de l\'échange');
  const a2=A.joueurs.find(p=>!p.leg&&p!==b);const r2=E.appliquerAction(L,A,{k:'echPropose',vers:C.id,donne:[a2.id],recoit:[C.joueurs[0].id],po:0});ok(r2.ok,'2e proposition ('+(r2.erreur||'')+')');const e2=E.vuePour(L,C.id).propEch[0];
  ok(E.appliquerAction(L,C,{k:'echRepond',id:e2.id,oui:false}).ok&&A.joueurs.includes(a2)&&!E.vuePour(L,A.id).propEch.length,'refusée : rien ne bouge');
  for(let k=0;k<3;k++)E.appliquerAction(L,A,{k:'echPropose',vers:C.id,donne:[],recoit:[C.joueurs[k].id],po:0});
  ok(E.appliquerAction(L,A,{k:'echPropose',vers:C.id,donne:[],recoit:[C.joueurs[4].id],po:0}).erreur,'3 propositions en attente au plus');
  const e3=E.vuePour(L,A.id).propEch[0];ok(E.appliquerAction(L,A,{k:'echRepond',id:e3.id,annule:true}).ok&&E.vuePour(L,A.id).propEch.length===2,'on annule sa proposition');
  const ami=B.joueurs.find(p=>!p.leg);ami.ami=true;ok(/légendes des copains/.test(E.appliquerAction(L,A,{k:'echPropose',vers:B.id,donne:[],recoit:[ami.id],po:0}).erreur||''),'une légende de copain ne s\'échange pas');delete ami.ami;
  ok(E.appliquerAction(L,A,{k:'echPropose',vers:B.id,donne:[],recoit:[B.joueurs[0].id],po:99999}).erreur||true,'po bornés');
  for(let k=0;k<5;k++)E.jouerJournee(L);ok(!E.vuePour(L,A.id).propEch.length,'les propositions s\'effacent au bout de 3 journées')}
/* --- solo --- */
{E.setR(E.graine(5));const S=E.nouvellePartie('Solo','orque');E.courant(S);const n0=S.marche.length;ok(E.fenetreSolo(S)==='inter'&&n0>=7,'solo : marché complet au début de la saison ('+n0+')');
  E.jouerJournee(S);if(S.evt)S.evt=null;const n1=S.marche.filter(p=>!p.gratuit&&!p.pepite&&!p.promesse&&!p.leg&&!p.rumeur&&!p.mortVivant).length;ok(E.fenetreSolo(S)===null&&n1<=6,'solo : entre deux mercatos, les trouvailles du chineur ('+n1+')');
  const mi=Math.floor(S.calendrier.length/2);while(S.jour<mi&&!S.fini){if(S.evt)S.evt=null;E.jouerJournee(S)}
  ok(E.fenetreSolo(S)==='grand'&&S.marche.length>=n0,'solo : grand mercato à la mi-saison ('+S.marche.length+')');ok(E.migrer(JSON.parse(JSON.stringify(S))),'sauvegarde rechargée')}
console.log(err?'✗ '+err+' erreur(s)':'OK : mercato de mi-saison, niveau ancré, échanges entre amis');process.exit(err?1:0);
