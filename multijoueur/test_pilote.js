/* 18/12 (MAJ inter saison 1-2) : le pilote automatique plus malin et les consignes permanentes. node multijoueur/test_pilote.js [dossier du jeu] */
const fs=require('fs');const dir=process.argv[2]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
  '\nreturn{plancherDe,PILOTE_K,piloteAuto,planPilote,permPropres,appliquerOrdres,appliquerPermanentes,nouvelleLigue,depouillerDraft,jouerJournee,humains,graine,setR:f=>{R=f},forceBat,prochainMatch,G,vuePour,couleurPlan};')();
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
E.setR(E.graine(3));console.log=(l=>(...a)=>{})(console.log);const log=process.stdout.write.bind(process.stdout);
const S=E.nouvelleLigue({nom:'P',taille:6,reglages:{amical:false},clubs:['A','B','C','D'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:['nain','orque','elfe','humain'][i]}))});
for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach((X,i)=>{S.draft.vivier.filter((p,j)=>j%4===i).slice(0,11).forEach(p=>M.push({club:X.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}const H=E.humains(S),T=H[0];const pm=E.prochainMatch(S,T),adv=pm.adv;
/* un faux historique : l'adversaire joue le Jeu au sol depuis 4 matchs */
S.hist=[0,1,2,3].map(j=>({s:1,j,d:adv.id,e:99,o:[{t:'sol',c:'normal'},{t:'mur',c:'normal'}],sc:[1,0]}));
/* 1) le pilote malin lit l'adversaire */
{let bat=0,crain=0;for(let k=0;k<200;k++){const p=E.planPilote(S,T,adv,null);if(E.forceBat(p.t,'sol')>0)bat++;if(E.forceBat('sol',p.t)>0)crain++}
  ok(bat>=130&&crain===0,'le pilote choisit un plan qui bat leur Jeu au sol ('+bat+' sur 200), jamais un plan qui le craint');}
{const p=E.planPilote(S,T,adv,null);ok(/craignent|ne craint pas/.test(p.pourquoi),'il explique son choix : '+p.pourquoi)}
/* 2) l'ancien pilote : Équilibré */
E.PILOTE_K.malin=false;ok(E.planPilote(S,T,adv,null).t==='equilibre','sans le pilote malin : Équilibré, comme avant');E.PILOTE_K.malin=true;
/* 3) les consignes permanentes */
{const P=E.permPropres({plan:'contre',regles:[{si:'sol',alors:'mur'},{si:'nimporte',alors:'mur'},{si:'aerien',alors:'xxx'}],consigne:'brutal',rotation:false,autre:1});
  ok(P&&P.plan==='contre'&&P.regles.length===1&&P.consigne==='brutal'&&P.rotation===false&&!('autre' in P),'consignes nettoyées (règles invalides retirées)');
  ok(E.permPropres({})===null&&E.permPropres(null)===null,'pas de consigne : rien');
  ok(E.planPilote(S,T,adv,P).t==='mur','la règle « s\'ils jouent souvent le sol, je joue le Mur »');
  S.hist.forEach(h=>{h.o[0].t='aerien'});ok(E.planPilote(S,T,adv,P).t==='contre','aucune règle ne colle : le plan par défaut');S.hist.forEach(h=>{h.o[0].t='sol'})}
/* 4) les ordres transportent les consignes ; elles restent privées */
E.appliquerOrdres(S,T,{titulaires:T.joueurs.filter(p=>p.titulaire).map(p=>p.id),consigne:'normal',tactique:'equilibre',perm:{regles:[{si:'sol',alors:'mur'}],consigne:'prudent'}});
const g=E.G(S,T);ok(g.permanentes&&g.permanentes.regles[0].alors==='mur'&&g.permanentes.consigne==='prudent','les ordres enregistrent les consignes permanentes');
ok(!JSON.stringify(E.vuePour(S,H[1].id).teams[T.id]).includes('permanentes'),'les autres amis ne les voient pas');
/* 5) l'ami absent : l'intendant reprend ses derniers réglages en suivant les consignes */
g.derniersOrdres={titulaires:T.joueurs.filter(p=>p.titulaire).map(p=>p.id),consigne:'brutal',tactique:'aerien',perm:g.permanentes};
E.jouerJournee(S,{});ok((g.barnabus||[]).some(t=>/consignes permanentes/.test(t)),'absent 1 match : derniers réglages + consignes permanentes (carnet de Barnabus)');
/* 6) le pilote complet suit la consigne et la rotation demandées */
{g.permanentes={plan:null,regles:[],consigne:'brutal',rotation:false};E.piloteAuto(S,T);ok(g.choix.consigne==='brutal'&&!T._sansRot,'pilote complet : consigne permanente, rotation coupée sans laisser de trace')}
{g.permanentes=null;T.joueurs.forEach(p=>{p.forme=p.titulaire?40:95});E.piloteAuto(S,T);ok(g.choix.consigne==='prudent','sans consigne : prudente quand plusieurs titulaires sont fatigués');
  ok(T.joueurs.filter(p=>p.titulaire&&p.forme<50).length<6,'il fait souffler des fatigués ('+T.joueurs.length+' joueurs, titulaires : '+T.joueurs.filter(p=>p.titulaire).map(p=>Math.round(p.forme)).join(',')+' ; dispo : '+T.joueurs.filter(p=>!p.titulaire).map(p=>p.blesse+'/'+p.forme+(p.reserve?'R':'')).join(',')+')');ok(!T.joueurs.some(p=>p.titulaire&&p.reserve),'la réserve ne joue pas');
  ok(/Plan : /.test(g.barnabus[g.barnabus.length-1]),'le carnet de Barnabus dit quel plan et pourquoi')}
/* 7) une saison complète, tout le monde absent : sans erreur */
{let n=0;while(S.phase==='saison'&&!S.fini&&n++<30)E.jouerJournee(S,{});ok(S.phase!=='saison'||S.fini,'une saison entière au pilote automatique')}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : pilote automatique malin et consignes permanentes\n');process.exit(err?1:0);
