/* 01/01 (Juju) : les PRÊTS entre amis, le paiement en plusieurs fois, et la règle de vente. Aller-retour par la sauvegarde entre chaque étape.
   node multijoueur/test_prets.js */
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n')+';return{ev:s=>eval(s),setR:f=>{R=f}}')(),ev=E.ev;
let err=0,n=0;const ok=(c,m)=>{n++;if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};console.warn=()=>{};
const act=ev('appliquerAction'),relire=S=>{const x=JSON.parse(JSON.stringify(S));ev('courant')(x);return x};E.setR(ev('graine')(31));
const L=ev('nouvelleLigue')({nom:'P',taille:6,clubs:['A','B','C','D'].map(x=>({nom:'FC '+x,peuple:'humain'})),reglages:{}});
for(let t=0;t<3&&L.phase==='draft';t++){const M=[];ev('humains')(L).forEach((T,k)=>L.draft.vivier.filter((p,i)=>i%4===k).slice(0,11).forEach(p=>M.push({club:T.id,joueur:p.id,montant:ev('plancherDe')(p)})));ev('depouillerDraft')(L,M)}
if(L.phase==='draft'){L.draft=null;ev('demarrerSaison')(L)}for(let j=0;j<2;j++)ev('jouerJournee')(L);L.teams.forEach(T=>{if(ev('estH')(T))T.or=200});const brut=JSON.stringify(L);
const charge=()=>relire(JSON.parse(brut)),chez=(S,id)=>S.teams.filter(T=>T.joueurs.some(p=>p.id===id)).map(T=>T.id);
const sain=(T,k)=>T.joueurs.filter(p=>!p.leg&&!p.blesse&&!p.temp&&!p.pret).sort((a,b)=>a.f-b.f)[k||0];
const conclure=(S,a,b,o)=>{let r=act(S,S.teams[a],Object.assign({k:'echPropose',vers:b,donne:[],recoit:[],po:0},o));if(!r.ok)return r;S=relire(S);r=act(S,S.teams[b],{k:'echRepond',id:S.propEch[0].id,oui:true});return Object.assign({S},r)};
/* 1. prêt contre de l'argent, en 3 fois, 4 journées */
{let S=charge();const p=sain(S.teams[0]),id=p.id,sal=p.sal,av=S.teams.map(T=>T.or),e0=ev('effPlaces')(S.teams[0]);
  let r=conclure(S,0,1,{donne:[id],po:-60,pret:4,fois:3});ok(r.ok&&/Prêt conclu/.test(r.msg),'prêt conclu ('+(r.erreur||r.msg)+')');S=relire(r.S);
  ok(chez(S,id).join()==='1','il joue chez l\'emprunteur');ok(S.teams[0].or===av[0]+20&&S.teams[1].or===av[1]-20,'premier versement : 20 po');ok(ev('effPlaces')(S.teams[0])===e0,'il garde sa place chez lui');
  const q=S.teams[1].joueurs.find(x=>x.id===id);ok(q.loc&&q.loc.reste===4&&q.sal===sal,'marqué prêté, même salaire');
  ok(act(S,S.teams[1],{k:'renvoyer',id}).erreur&&act(S,S.teams[1],{k:'mettreEnVente',id,prix:50}).erreur&&act(S,S.teams[1],{k:'echPropose',vers:2,donne:[id],recoit:[],po:-10}).erreur,'ni renvoi, ni vente, ni échange par l\'emprunteur');
  ok(ev('vueClub')(S,0).dettesP.length===1&&ev('vueClub')(S,1).dettesP.length===1&&ev('vueClub')(S,2).dettesP.length===0&&!(ev('vuePour')(S,-1).dettesP||[]).length,'les versements ne se voient que chez les deux clubs');
  const du=()=>S.dettesP.reduce((a,d)=>a+d.du,0);let L0=[];for(let j=1;j<=4;j++){S=relire(S);ev('jouerJournee')(S);S=relire(S);L0.push([du(),chez(S,id)[0]])}
  ok(JSON.stringify(L0.map(x=>x[0]))==='[20,0,0,0]','40, 20, puis soldé '+JSON.stringify(L0));const vivant=chez(S,id).length;
  ok(L0[2][1]===1||!vivant,'encore là à la 3e journée');ok(!vivant||chez(S,id).join()==='0','rentré tout seul après 4 journées');ok(!S.prets.length&&!S.teams[0].dehors.length,'plus rien en cours');
  if(vivant)ok(!S.teams[0].joueurs.find(x=>x.id===id).loc,'plus de marque de prêt')}
/* 2. prêt croisé, effectifs pleins */
{let S=charge();[0,1].forEach(k=>{while(ev('effPlaces')(S.teams[k])<14){const c=JSON.parse(JSON.stringify(sain(S.teams[k])));c.id=S.nextId=(S.nextId||1e5)+1;S.teams[k].joueurs.push(c)}});
  const a=sain(S.teams[0]).id,b=sain(S.teams[1]).id;let r=conclure(S,0,1,{donne:[a],recoit:[b],pret:99});ok(r.ok,'un prêt contre un prêt passe même avec 14 joueurs de chaque côté ('+(r.erreur||'ok')+')');S=relire(r.S);
  ok(chez(S,a).join()==='1'&&chez(S,b).join()==='0','les deux ont changé de vestiaire');S.fini=true;ev('passerIntersaison')(S);S=relire(S);
  ok((!chez(S,a).length||chez(S,a).join()==='0')&&(!chez(S,b).length||chez(S,b).join()==='1'),'chacun est rentré avant l\'intersaison')}
/* 3. caisse trop juste : en une fois non, en 5 fois oui ; caisse vide : le versement est repoussé, tout est soldé en fin de saison */
{let S=charge();S.teams[1].or=30;const id=sain(S.teams[0]).id;ok(/plusieurs fois/.test(conclure(relire(S),0,1,{donne:[id],po:-100,pret:6,fois:1}).erreur||''),'100 po avec 30 en caisse : refusé, avec le conseil');
  let r=conclure(relire(S),0,1,{donne:[id],po:-100,pret:6,fois:5});ok(r.ok,'en 5 fois : accepté');S=relire(r.S);S.teams[1].or=0;ev('avancerPrets')(S);ok(S.dettesP[0].du===80,'caisse vide : versement repoussé');const o=S.teams[0].or;S.fini=true;ev('finirPrets')(S);ok(!S.dettesP.length&&S.teams[0].or===o+80,'soldé à la fin de la saison')}
/* 4. mort pendant le prêt */
{let S=charge();const id=sain(S.teams[0]).id;S=relire(conclure(S,0,1,{donne:[id],po:-10,pret:4}).S);S.teams[1].joueurs=S.teams[1].joueurs.filter(p=>p.id!==id);ev('avancerPrets')(S);ok(!S.prets.length&&!S.teams[0].dehors.length&&/ne rentrera pas/.test((S.teams[0].gest.lignesGaz||[]).join()),'mort en prêt : le club est prévenu, sa place se libère')}
/* 5. échange définitif payé en 2 fois ; pas de prêt à l'intersaison */
{let S=charge();const id=sain(S.teams[0]).id,o=S.teams[0].or;let r=conclure(S,0,1,{donne:[id],po:-51,fois:2});ok(r.ok&&r.S.teams[0].or===o+26&&r.S.dettesP[0].du===25,'échange en 2 fois : 26 puis 25');
  S=charge();S.phase='inter';ok(/saison/.test(act(S,S.teams[0],{k:'echPropose',vers:1,donne:[id],recoit:[],po:-5,pret:4}).erreur||''),'pas de prêt à l\'intersaison')}
/* 6. vendre (Juju, 01/01) */
{const S=charge(),T=S.teams[0],p=sain(T),imp=()=>ev('venteImpossible')(S,T,p),B=()=>ev('bornesVente')(p),v=ev('valeurVente')(p);delete p.arr;
  p.jc=0;p.arr=3;p.cout=0;ok(!imp(),'resté en réserve depuis 3 matchs : vendable');p.arr=0;ok(!!imp(),'arrivé gratuitement, aucun match du club : pas encore');p.arr=1;ok(!imp(),'un match du club : vendable');
  p.cout=Math.max(2,Math.round(v*.6));p.arr=0;ok(!imp()&&B()[1]===p.cout,'acheté à l\'instant : vendable, mais pas plus cher qu\'il n\'a coûté');p.arr=2;ok(B()[1]>v,'après 2 matchs : à sa valeur et au-delà')}
console.log(err?'✗ '+err+' erreur(s) sur '+n:'OK : prêts entre amis, paiement en plusieurs fois, vente ('+n+' vérifications)');process.exit(err?1:0);
