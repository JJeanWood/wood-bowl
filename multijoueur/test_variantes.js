/* 21/12 (décision de Juju) : les signatures deviennent des VARIANTES de leur couleur, débloquées par la maîtrise (VARIANTES_K).
   node multijoueur/test_variantes.js [dossier] [fichier de la vraie ligue] */
const fs=require('fs');const dir=process.argv[2]||'.';const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')();const ev=E.ev;
let err=0;const ok=(c,m)=>{if(!c){err++;process.stdout.write('  ✗ '+m+'\n')}else if(process.env.V)process.stdout.write('  ✓ '+m+'\n')};
console.log=()=>{};console.warn=()=>{};const log=t=>process.stdout.write(t+'\n');E.setR(ev('graine')(12));
const FAM=ev('FAMILLE'),SCH=ev('SCHEMAS'),K=ev('VARIANTES_K'),p2x=ev('pctVersXp'),maitPct=ev('maitPct'),ouv=ev('varianteOuverte'),fb=ev('forceBat');
const V=Object.keys(FAM).filter(k=>SCH[k]);ok(V.length===20,'20 variantes');
/* 1) au départ : 8 plans (5 de base + 3 jokers), aucune variante */
{const T={strat:{xp:{},carnet:[]}};ok(V.every(k=>!ouv(T,k)),'club neuf : toutes les variantes verrouillées');
  const P=[];const tous=ev('SCHEMA_IDS').filter(k=>{const s=SCH[k];const t=s.test;s._t=t;s.test=()=>true;return true});const L=ev('schemasPossibles')(T,P,{});ev('SCHEMA_IDS').forEach(k=>{SCH[k].test=SCH[k]._t});
  ok(L.length===2&&L.includes('lecture')&&L.includes('chaos'),'composition idéale : seuls le Chaos et la Lecture s\'ajoutent aux 6 plans ('+L.join(',')+')');
/* 2) une couleur à 50 ouvre ses 4 variantes */
  T.strat.xp.mur=p2x(K.seuil);const ouverts=V.filter(k=>ouv(T,k));ok(ouverts.length===4&&ouverts.every(k=>FAM[k]==='mur'),'le Mur à '+K.seuil+' ouvre ses 4 variantes ('+ouverts.join(',')+')');
  T.strat.xp.mur=p2x(K.seuil-1);ok(!ouv(T,'verrou'),'à '+(K.seuil-1)+', pas encore');
  ok(!ev('tacPermise')(T,'verrou',null,{}),'tacPermise suit la règle');}
/* 3) une variante fait progresser sa couleur et en profite ; mêmes contres que sa couleur */
{const X={},M={};for(let i=0;i<5;i++)ev('gagnerXp')(X,M,'verrou',null,0);ok(X.mur>0&&maitPct({strat:{xp:X}},'verrou')===maitPct({strat:{xp:X}},'mur'),'jouer le Verrou rode le Mur ; le Verrou a la maîtrise du Mur');
  ok(V.every(k=>['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'].every(x=>fb(k,x)===(x===FAM[k]?0:fb(FAM[k],x)))),'mêmes contres que la couleur');
  ok(ev('maitrise')({strat:{xp:{mur:p2x(86)}}},'verrou')===3&&ev('maitrise')({strat:{xp:{mur:p2x(55)}}},'verrou')===1,'paliers de la variante = maîtrise de la couleur')}
/* 4) en match : une variante verrouillée retombe en Équilibré */
{const S=ev('nouvellePartie')('FC V','nain');const A=S.teams[0],B=S.teams[1];ev('choisirTitulaires')(A);ev('choisirTitulaires')(B);A.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};
  SCH.verrou._t=SCH.verrou.test;SCH.verrou.test=()=>true;const o=t=>({consigne:'normal',pot:false,plan:1,tactique:t,ordres:{}});
  let r=ev('simMatch')(S,A,B,[o('verrou'),o('sol')]);ok(r.tac0[0]==='equilibre','variante verrouillée : Équilibré');
  A.strat.xp.mur=p2x(60);r=ev('simMatch')(S,A,B,[o('verrou'),o('sol')]);ok(r.tac0[0]==='verrou','Mur à 60 : le Verrou se joue');SCH.verrou.test=SCH.verrou._t}
/* 5) l'ordinateur et le pilote suivent la même règle : une saison solo, aucun club de l'ordinateur ne joue une variante sans sa couleur à 50 */
{const S=ev('nouvellePartie')('FC P','elfe');let triche=0,vus=0;const av={};
  for(let j=0;j<16&&!S.fini;j++){S.teams.forEach(T=>{av[T.id]=JSON.parse(JSON.stringify((T.strat||{}).xp||{}))});ev('jouerJournee')(S);
    (S.hist||[]).filter(h=>h.s===S.saison&&h.j===S.jour-1).forEach(h=>[0,1].forEach(i=>{const t=h.o[i].t,id=i?h.e:h.d;if(FAM[t]&&SCH[t]){vus++;const T=S.teams[id];if(!((T.strat.varLib||[]).includes(t))&&ev('xpVersPct')((av[id]||{})[FAM[t]]||0)<K.seuil)triche++}}))}
  ok(triche===0,'aucune variante jouée sans sa couleur à '+K.seuil+' ('+vus+' variantes jouées dans la saison)')}
/* 6) la vraie ligue : les variantes jouées en S1 restent jouables */
let L=null;try{L=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat}catch(e){log('  (fichier de la vraie ligue absent)')}
if(L){const S=ev('migrer')(JSON.parse(JSON.stringify(L)));ok(S.varV1===1,'migration faite');const lib=[];
  S.teams.forEach(T=>{const j=new Set((L.hist||[]).filter(h=>h.d===T.id||h.e===T.id).map(h=>h.o[h.d===T.id?0:1].t).filter(t=>FAM[t]&&SCH[t]));j.forEach(t=>{ok(ouv(T,t),T.court+' garde '+t);lib.push(T.court+' : '+t)})});
  ok(S.teams.every(T=>Object.keys((T.strat||{}).xp||{}).every(k=>maitPct(T,k)<=60)),'maîtrises plafonnées à 60');
  log('  Variantes gardées de la saison 1 : '+lib.join(' · '));
  log('  Couleurs ouvertes (≥ '+K.seuil+') : '+S.teams.map(T=>T.court+' '+['sol','contre','pressing','aerien','mur'].filter(c=>maitPct(T,c)>=K.seuil).join('/')).join(' · '))}
process.stdout.write(err?'✗ '+err+' erreur(s)\n':'OK : variantes (8 plans au départ, ouverture à 50, couleur, contres, ordinateur, vraie ligue)\n');process.exit(err?1:0);
