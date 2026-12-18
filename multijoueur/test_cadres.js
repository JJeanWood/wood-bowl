/* 18/12 : la nouvelle échelle des cadres et les nouveaux plafonds. node multijoueur/test_cadres.js [dossier du jeu] [fichier de ligue]
   Cadres de dizaine en dizaine (50, 60, 70, 80, 90) ; plafonds des joueurs normaux jamais au-dessus de 95 ; un joueur neuf a de la marge ;
   les joueurs d'avant sont relevés UNE fois (notes inchangées), l'annonce de la nouvelle échelle paraît une fois dans la gazette ;
   gains d'entraînement de +1 à +4 ; plusieurs saisons solo et ligue sans note normale au-dessus de 95. */
const fs=require('fs');const dir=process.argv[2]||'.',fichier=process.argv[3]||null;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{CADRES,rangCadre,CAP_K,PROG_K,COEF_CADRE,nouvellePartie,nouvelleLigue,nouveauJoueur,releverPlafonds,bornerJoueur,marge,notePoste,jouerJournee,passerIntersaison,nouvelleSaison,migrer,graine,setR:f=>{R=f},courant,humains,conseilEntr,choisirTitulaires,depouillerDraft,plancherDe,demarrerSaison,RACE_IDS,BREVE_ECHELLE,minCadre};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
ok(E.CADRES.map(c=>c.min).join()==='0,50,60,70,80,90','cadres : 0 / 50 / 60 / 70 / 80 / 90');
ok(E.rangCadre(89).k==='or'&&E.rangCadre(90).k==='mythril'&&E.rangCadre(49).k==='bois'&&E.rangCadre(50).k==='fer'&&E.minCadre('or')===80,'rangCadre aux bornes');
ok(E.COEF_CADRE.mythril>E.COEF_CADRE.or&&E.COEF_CADRE.or>E.COEF_CADRE.argent,'le prix suit le cadre réel');
const normal=p=>p&&!p.mort&&!p.leg&&!p.divin&&!p.mythe&&!p.krom&&!p.temp;
/* 1. joueurs neufs */
E.setR(E.graine(11));const S0={nextId:1,teams:[],marche:[]};let maxCap=0,m=0,n=0;
for(let i=0;i<1500;i++){const p=E.nouveauJoueur(S0,E.RACE_IDS[i%E.RACE_IDS.length],i%20,{jeune:i%4===0});['f','v','t'].forEach(k=>{maxCap=Math.max(maxCap,p.cap[k]);ok(p.cap[k]>=p[k],'plafond ≥ note')});m+=E.marge(p);n++;ok(p.capV2===1,'joueur neuf marqué capV2')}
ok(maxCap<=E.CAP_K.max,'aucun plafond de joueur neuf au-dessus de '+E.CAP_K.max+' ('+maxCap+')');
ok(m/n>=18&&m/n<=32,'marge moyenne d\'un joueur neuf entre 18 et 32 ('+(m/n).toFixed(1)+')');
/* 2. la migration : une partie « d'avant » (sans capV2) */
E.setR(E.graine(12));const S=E.nouvellePartie('Cadres','orque');E.courant(S);
const tous=[].concat(...S.teams.map(T=>T.joueurs));tous.forEach(p=>{delete p.capV2;['f','v','t'].forEach(k=>{p.cap[k]=Math.min(99,p[k]+3)})});
tous[0].f=97;tous[0].cap.f=99;
const avant=tous.map(p=>[p.f,p.v,p.t,p.cap.f,p.cap.v,p.cap.t]);
const r=E.releverPlafonds(S);ok(r&&r.releves>=tous.filter(normal).length,'tous les joueurs normaux relevés ('+(r&&r.releves)+' sur '+tous.filter(normal).length+')');
tous.forEach((p,i)=>{const a=avant[i];ok(p.f===a[0]&&p.v===a[1]&&p.t===a[2],'les notes ne bougent pas');['f','v','t'].forEach((k,j)=>{ok(p.cap[k]<=Math.max(p[k],E.CAP_K.max),'plafond ≤ 95 (ou la note actuelle si elle est plus haute)');if(a[3+j]<=E.CAP_K.max)ok(p.cap[k]>=a[3+j],'un plafond ne baisse pas (sauf au-dessus de 95)')})});
ok(tous[0].cap.f===97,'une note déjà à 97 garde 97 et ne monte plus');
ok(S.annonceEchelle===1&&S.echelle2===S.saison,'l\'annonce de la nouvelle échelle est prête');
const caps=JSON.stringify(tous.map(p=>p.cap));const r2=E.releverPlafonds(S);ok(r2.releves===0&&JSON.stringify(tous.map(p=>p.cap))===caps,'une seule fois (idempotent)');
/* la brève paraît une fois */
const T0=S.teams[0];T0.joueurs.forEach(p=>{p.entr=E.conseilEntr(p)});E.choisirTitulaires(T0);E.jouerJournee(S);
const g1=S.gazettes[S.gazettes.length-1];ok(g1&&g1.breve===E.BREVE_ECHELLE,'la brève de la nouvelle échelle paraît dans la gazette');ok(!S.annonceEchelle,'puis l\'annonce est retirée');
E.jouerJournee(S);const g2=S.gazettes[S.gazettes.length-1];ok(g2&&g2.breve!==E.BREVE_ECHELLE,'une seule fois');
/* une partie neuve n'annonce rien */
{E.setR(E.graine(13));const N=E.nouvellePartie('Neuve','nain');E.releverPlafonds(N);ok(!N.annonceEchelle,'une partie neuve n\'annonce rien')}
/* une sauvegarde d'avant se recharge (migrer) et est relevée */
{E.setR(E.graine(14));const N=E.nouvellePartie('Vieille','elfe');N.teams.forEach(T=>T.joueurs.forEach(p=>delete p.capV2));delete N.echelle2;const M=E.migrer(JSON.parse(JSON.stringify(N)));ok(M&&M.teams[0].joueurs.every(p=>p.capV2===1)&&M.annonceEchelle===1,'migrer relève les plafonds d\'une sauvegarde d\'avant')}
/* 3. l'entraînement : +1 à +4, jamais au-dessus des plafonds ni de 95 ; plusieurs saisons */
const dist={};function saisons(S,nb){for(let s=0;s<nb;s++){let k=0;while(!S.fini&&k++<60){if(S.phase!=='saison')break;E.humains(S).forEach(T=>T.joueurs.forEach(p=>{if(!p.mort)p.entr=p.forme<55?'repos':E.conseilEntr(p)}));E.jouerJournee(S);
  S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.gain&&p.gain.n>0)dist[p.gain.n]=(dist[p.gain.n]||0)+1;if(normal(p))['f','v','t'].forEach(x=>{ok(p.cap[x]<=Math.max(p[x],E.CAP_K.max),'plafond ≤ 95 en cours de partie ('+p.nom+' '+x+' '+p.cap[x]+')');ok(E.notePoste(p)<=95,'aucune note au poste au-dessus de 95')})}))}
  if(s<nb-1){E.passerIntersaison(S);E.nouvelleSaison(S)}}}
E.setR(E.graine(15));const P=E.nouvellePartie('Solo','humain');E.courant(P);saisons(P,3);
E.setR(E.graine(16));const L=E.nouvelleLigue({nom:'L',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];E.humains(L).forEach(T=>{L.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(L,M)}
if(L.phase==='draft'){L.draft=null;E.demarrerSaison(L)}
{L.annonceEchelle=1;const out=E.jouerJournee(L);ok(out&&out.commune&&out.commune.breve===E.BREVE_ECHELLE,'ligue : la brève dans l\'édition commune');ok(!L.annonceEchelle,'ligue : une seule fois')}
saisons(L,3);
ok(Object.keys(dist).every(k=>+k>=1&&+k<=E.PROG_K.max),'gains par séance entre +1 et +'+E.PROG_K.max+' ('+JSON.stringify(dist)+')');
/* 4. la vraie ligue (facultatif) : relevée sans toucher aux notes */
if(fichier){const x=JSON.parse(fs.readFileSync(fichier,'utf8'));const V=x.etat||x;E.courant(V);const J=[].concat(...V.teams.map(T=>T.joueurs));const av=J.map(p=>E.notePoste(p));
  const rr=E.releverPlafonds(V);ok(J.every((p,i)=>E.notePoste(p)===av[i]),'vraie ligue : notes au poste inchangées');ok(V.annonceEchelle===1,'vraie ligue : annonce prête');
  console.log('   vraie ligue : '+rr.releves+' joueurs relevés ('+rr.clubs+' dans les clubs)')}
console.log(err?'✗ '+err+' problème(s)':'✓ cadres et plafonds : échelle 50/60/70/80/90, plafonds ≤ 95, joueurs d\'avant relevés une fois, brève une fois, gains '+JSON.stringify(dist));
process.exit(err?1:0);
