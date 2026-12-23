/* 23/12 (pronostics) : copie de labo10/cap/sim.js avec le mouchard de charge.js (une ligne par camp et par match) : SORTIE=fichier.json node ligue.js <graine> [saisons]
   FICHIER=vraie ligue : part de l'intersaison du fichier. BARRE=N : relève aussi la barre « Vos chances » des amis avant chaque journée. */
const __BARRE=[];
/* Simulation d'une ligue neuve de 8 clubs (6 « amis » + 2 ordinateur) sur N saisons. node /tmp/sim10/sim.js <graine> [saisons=10]
   Les amis : ordres = pilote automatique (aucun ordre envoyé), mais gestion « raisonnable » faite par ce script :
   mises au grand mercato et au mercato d'intersaison, offres privées, sponsor, staff, stade, arrivées d'intersaison, départs promis.
   Sortie : JSON sur stdout (une ligne par photo + événements). */
const fs=require('fs');const dir=process.env.DIR||require('path').join(__dirname,'../..');const SORTIE=process.env.SORTIE; /* labo10/cap : DIR=dossier du jeu, FICHIER=vraie ligue (départ à l'intersaison), PK/CK/EK = réglages à l'essai (JSON) */
const SEED=+process.argv[2]||1,NS=+process.argv[3]||10;
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const noms=['nouvelleLigue','depouillerDraft','depouillerMercato','jouerJournee','nouvelleSaison','appliquerAction','humains','estH','G','graine','notePoste','plancherDe','valeur','classement','effPlaces','effectifPlein','estGrandMercato','dispo','conseilEntr','MAX_EFFECTIF','RESERVE_MAX','BANC_MAX','CADRES','CAP_K','PROG_K','RATTRAPAGE_K','ESPOIRS','TERRAIN_K','STADE','STADE_IDS','ROLE_IDS','mvActifs','refMarchePoste','POSTE_IDS','ECHELLE_K','courant','remonterLegendes','completerIntersaison','releverPlafonds','migrer','meilleurs6','foireRentree','minCadre','nivStade','coutStade'];
const __C=require('./charge.js')(dir,['ligue.js'],noms.concat(['pronostic','prochainMatch','optsIA','piloteAuto']));const E=__C.E;__C.REC.g=SEED;
E.setR(E.graine(SEED));
const alea=E.graine(SEED*7919+13);const pick=a=>a[Math.floor(alea()*a.length)];
const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];
{const V=process.env;if(V.PK)Object.assign(E.PROG_K,JSON.parse(V.PK));if(V.EK)Object.assign(E.ECHELLE_K,JSON.parse(V.EK));if(V.CK)Object.assign(E.CAP_K,JSON.parse(V.CK));} /* 19/12 : les réglages à l'essai s'appliquent AVANT la création de la ligue */
const FICH=process.env.FICHIER;let S;
if(FICH){S=JSON.parse(fs.readFileSync(FICH,'utf8')).etat;E.courant(S);/* 23/12 : les mêmes migrations que le serveur au chargement (serveur.js) : sans elles la saison 2 se jouait avec la maîtrise d'avant, sans automatismes ni capitaines migrés */E.ev("__REC.migS=S0=>{['migrerPieces','migrerMaitrise','migrerAutomatismes','migrerVariantes','migrerNeutre','migrerXpPlan','migrerPm','migrerCapitaine'].forEach(f=>{try{eval('typeof '+f+'===\"function\"&&'+f+'(S0)')}catch(e){}})}");__C.REC.migS(S);if(process.env.NOFOIRE)S.foire={off:1};if(E.remonterLegendes)E.remonterLegendes(S);try{E.completerIntersaison&&E.completerIntersaison(S)}catch(e){}if(E.releverPlafonds)E.releverPlafonds(S);}
else S=E.nouvelleLigue({nom:'Sim',taille:8,reglages:{},clubs:PEUPLES.map((p,i)=>({nom:'FC '+i,pseudo:'ami'+i,peuple:PEUPLES[(i+SEED)%6],couleur:'#123456'}))});
const H=E.humains(S);
/* 21/12 (fatigue) : PASSIF=1,3 → ces amis ne font jamais tourner (consigne permanente « garder mon équipe type ») ; EVAL='...' = réglage à l'essai */
if(process.env.EVAL)E.ev(process.env.EVAL);
if(process.env.PASSIF)E.ev('{const P=['+process.env.PASSIF+'],_tf=tournerFatigues;tournerFatigues=(T,tit)=>P.includes(T.id)?null:_tf(T,tit)}'); /* ces amis ne font jamais tourner (même plan, même entraînement « Conseillé ») */
const out={seed:SEED,photos:[],ev:{erreurs:[],ventes:[],prives:[],grandMercato:0,arrivees:0,legendes:0,adjoints:[],espoirs:0,cohesion:0,champions:[],premiers:[],stades:0,staff:0,mvReveil:null,reliques:[],ventesIA:0,renvois:0}};
const err=(w,e)=>{if(out.ev.erreurs.length<30)out.ev.erreurs.push(w+' : '+(e&&e.stack?e.stack.split('\n').slice(0,3).join(' | '):String(e)))};
/* --- draft : pilote automatique de la draft (aucune mise) --- */
const V=process.env;
if(V.NOADJ)E.RATTRAPAGE_K.prog=1;
if(V.TERRAIN_OLD){const T0=[1,1.06,1.12,1.2,1.28,1.36];E.TERRAIN_K.forEach((x,i)=>E.TERRAIN_K[i]=T0[i])}
/* draft « réaliste » : chaque ami mise sur une douzaine de joueurs, plutôt les meilleurs, un peu au-dessus du plancher */
function misesDraft(tour){const M=[];H.forEach(T=>{let budget=T.or-25;const L=S.draft.vivier.map(p=>({p,w:E.valeur(p)*(0.6+alea()*0.8)})).sort((a,b)=>b.w-a.w).slice(0,tour===1?13:5);
  L.forEach(({p})=>{const m=Math.round(E.plancherDe(p)*(1.1+alea()*0.7));if(m<=budget){M.push({club:T.id,joueur:p.id,montant:m});budget-=m*0.75}})});return M}
if(FICH){}else if(V.DRAFTAUTO){try{E.depouillerDraft(S,[]);E.depouillerDraft(S,[])}catch(e){err('draft',e)}}
else{try{E.depouillerDraft(S,misesDraft(1));E.depouillerDraft(S,misesDraft(2))}catch(e){err('draft',e)}}
const ORIG={};const tag=(id,o)=>{if(!(id in ORIG))ORIG[id]=o};
const normal=p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&p.race!=='rat';
const np=p=>E.notePoste(p);
const vu=(p,T)=>p.vuPar&&p.vuPar[T.id]?E.notePoste(p,p.vuPar[T.id]):(p.vu?E.notePoste(p,p.vu):np(p));
function pire(T,poste){const J=T.joueurs.filter(p=>normal(p)&&!p.leg&&(!poste||p.poste===poste));return J.sort((a,b)=>np(a)-np(b))[0]||null}
function titPoste(T,poste){const J=T.joueurs.filter(p=>normal(p)&&p.titulaire&&p.poste===poste);return J.length?Math.min(...J.map(np)):0}
function moyTit(T){const J=T.joueurs.filter(p=>normal(p)&&p.titulaire);return J.length?J.reduce((s,p)=>s+np(p),0)/J.length:0}
/* intérêt d'un joueur pour un club : améliore le pire titulaire à son poste, ou remplit l'effectif */
function interet(T,p,note){const places=E.effPlaces(T);const t=titPoste(T,p.poste)||moyTit(T)-5;return note-t+(places<11?6:0)+(places<9?10:0)}
/* --- photo --- */
function photo(quand){
  const P={saison:S.saison,quand,clubs:[]};
  S.teams.forEach(T=>{const J=T.joueurs.filter(normal);P.clubs.push({id:T.id,h:E.estH(T),or:T.or,pts:T.pts,j:T.j,pop:T.pop,adj:T.adjoint||0,
    joueurs:J.map(p=>({o:ORIG[p.id]||(ORIG[p.id]=(quand==='debut'&&S.saison===1?'draft':'autre')),n:np(p),age:p.age,poste:p.poste,tit:!!p.titulaire,res:!!p.reserve,leg:!!p.leg,sal:p.sal,cap:p.cap?Math.max(...['f','v','t'].map(k=>p.cap[k]||0)):0,id:p.id,pc:p.cap?E.notePoste(p,p.cap):0,e:p.entr||''})),
    infra:E.STADE_IDS?Object.fromEntries(E.STADE_IDS.map(k=>[k,(T.stade&&T.stade[k])||0])):{}})});
  P.cl=E.classement(S).map(T=>T.id);P.top6=S.teams.map(T=>E.meilleurs6?E.meilleurs6(T):0);P.ref=E.refMarchePoste&&S.refMarche?E.refMarchePoste(S,'__tous'):0;P.refMarche=S.refMarche?Object.assign({},S.refMarche):null;
  P.cimetiere=(S.cimetiere||[]).length;P.morts=S.teams.reduce((s,T)=>s+T.joueurs.filter(p=>p.mort).length,0);
  P.reliques=S.reliques&&S.reliques.liste?S.reliques.liste.map(r=>r.k+'@'+r.club):[];P.mv=E.mvActifs?E.mvActifs(S):false;
  P.fame=(S.fame||[]).length;P.legM={};(S.fame||[]).filter(e=>e.legM).forEach(e=>{P.legM[e.cid]=(P.legM[e.cid]||0)+1});
  out.photos.push(P)}
/* --- gestion d'un ami à chaque journée --- */
function gestion(T,debutSaison){const g=E.G(S,T);const A=a=>{try{return E.appliquerAction(S,T,a)}catch(e){err('action '+a.k,e);return{erreur:'x'}}};
  if(!g.sponsor&&g.offresSponsor&&g.offresSponsor.length)A({k:'sponsor',id:g.offresSponsor[0]});
  if(g.evt&&alea()<.8)A({k:'evenement',oui:alea()<.6});
  {const p=T.joueurs.find(x=>x.depart);if(p)A({k:'depart',id:p.id,v:'promettre'})}
  const bl=T.joueurs.find(p=>p.blesse>2&&p.titulaire);if(bl&&T.or>80&&alea()<.3)A({k:'soigner',id:bl.id});
  /* staff : au début de saison, embaucher le meilleur abordable dans un rôle vide */
  if(debutSaison&&!V.NOSTAFF)E.ROLE_IDS.forEach(r=>{if(T.staff&&T.staff[r])return;const C=(g.candidats&&g.candidats[r])||[];let bi=-1,bn=-1;C.forEach((c,i)=>{if(c.prime<=T.or-60&&c.niv>bn){bn=c.niv;bi=i}});if(bi>=0&&A({k:'embaucher',role:r,i:bi}).ok)out.ev.staff++});
  /* stade : si la caisse déborde */
  if(!V.NOSTADE&&T.or>180&&alea()<.25){const id=pick(E.STADE_IDS);if(A({k:'stade',id}).ok)out.ev.stades++}
  /* offres privées : un ami regarde ses offres une journée sur deux */
  if(!V.NOPRIVE&&alea()<.5){const L=(g.marcheP||[]).slice();let best=null,bs=3;L.forEach(p=>{const n=vu(p,T);const s=interet(T,p,n);if(p.prixP<=T.or-50&&s>bs){bs=s;best=p}});
    if(best){if(E.effectifPlein&&E.effectifPlein(T,best)){const w=pire(T);if(w&&vu(best,T)-np(w)>=6&&!w.leg){if(A({k:'renvoyer',id:w.id}).ok)out.ev.renvois++}}
      const px=best.prixP;tag(best.id,best.leg?'légende':'offre privée');const r=A({k:'prive',id:best.id});if(r.ok){out.ev.prives.push({s:S.saison,j:S.jour,prix:px,n:np(best),leg:!!best.leg});if(best.leg)out.ev.legendes++}}}
}
function misesAmis(){const M=[];if(V.NOMERC)return M;if(!S.marche||!S.marche.length)return M;
  H.forEach(T=>{let budget=T.or-(S.phase==='inter'?40:60);if(budget<=0)return;
    const L=S.marche.filter(p=>!(p.vente&&p.vente.club===T.id)).map(p=>({p,n:vu(p,T)})).map(x=>Object.assign(x,{s:interet(T,x.p,x.n)})).filter(x=>x.s>2).sort((a,b)=>b.s-a.s);
    let nb=0;const max=E.effPlaces(T)<12?3:2;
    for(const x of L){if(nb>=max)break;const m=Math.round((x.p.plancher||E.plancherDe(x.p))*(1.05+alea()*.6+Math.min(.6,x.s/30)));if(m>budget)continue;M.push({club:T.id,joueur:x.p.id,montant:m});budget-=m;nb++}});
  return M}
function mercato(){const M=misesAmis();(S.marche||[]).forEach(p=>{if(!(p.id in ORIG))ORIG['m'+p.id]=1});try{const r=E.depouillerMercato(S,M);if(r)r.ventes.forEach(v=>{const T=S.teams[v.club];const p=T&&T.joueurs.find(q=>q.id===v.id);tag(v.id,S.phase==='inter'?'mercato inter':'grand mercato');out.ev.ventes.push({s:S.saison,j:S.jour,ph:S.phase,prix:v.prix,n:p?np(p):null,h:E.estH(T)})})}catch(e){err('mercato',e)}}
/* --- saisons --- */
function inter(s){
  let garde=0,premier=true;
  while(S.phase==='saison'&&!S.fini&&garde++<60){
    if(S.marche&&S.marche.length){if(E.estGrandMercato&&E.estGrandMercato(S))out.ev.grandMercato++;mercato()}
    H.forEach(T=>gestion(T,premier));premier=false;
    const bl=brider();const bl0=S.teams.map(T=>T.joueurs.filter(p=>p.blesse>0).length);try{E.jouerJournee(S,{})}catch(e){err('journée S'+S.saison+' J'+S.jour,e);break}debrider(bl);{const B=out.ev.bless=out.ev.bless||{};S.teams.forEach((T,i)=>{const k=S.saison+':'+i;B[k]=(B[k]||0)+Math.max(0,T.joueurs.filter(p=>p.blesse>0).length-bl0[i])})}
    if(S.foire&&S.saison===2&&S.jour<3)achatsFoire();
  }
  if(S.phase!=='inter'){err('fin S'+s,'phase '+S.phase);return}
  const cl=E.classement(S);out.ev.premiers.push(cl[0].id);out.ev.champions.push(S.po&&S.po.fin?S.po.fin.champion:null);
  out.ev.adjoints.push(H.filter(T=>T.adjoint===S.saison+1).map(T=>T.id));
  photo('fin');
}
/* 19/12 : un ami achète intelligemment à la foire de la relève (ses postes faibles, avec sa caisse) */
function achatsFoire(){if(V.NOACHAT)return;H.forEach(T=>{const g=E.G(S,T);for(let k=0;k<6;k++){const L=(g.marcheP||[]).filter(p=>p.foire&&p.prixP<=T.or-40);if(!L.length)break;
  const m0=E.meilleurs6(T);let best=null,bg=.3;L.forEach(p=>{T.joueurs.push(p);const d=E.meilleurs6(T)-m0;T.joueurs.pop();if(d>bg){bg=d;best=p}});if(!best)break;
  if(E.effectifPlein(T,best)){const w=pire(T);if(!w||w.leg||!E.appliquerAction(S,T,{k:'renvoyer',id:w.id}).ok)break}
  if(V.GRATUIT)best.prixP=1;const px=best.prixP,r=E.appliquerAction(S,T,{k:'prive',id:best.id});if(!r||!r.ok)break;tag(best.id,'foire');(out.ev.foire=out.ev.foire||[]).push({c:T.id,n:np(best),prix:px})}})}
/* variante mesurée (pas dans le jeu) : 2 légendes au plus sur la feuille de match — les autres sont mises « blessées » le temps de la journée */
function brider(){if(!V.LEG2)return[];const L=[];S.teams.forEach(T=>{const lg=T.joueurs.filter(p=>p.leg&&!p.mort&&!p.krom).sort((a,b)=>np(b)-np(a)).slice(2);lg.forEach(p=>{L.push(p);p.blesse=(p.blesse||0)+1})});return L}
function debrider(L){L.forEach(p=>{p.blesse=Math.max(0,(p.blesse||0)-1)})}
function interS(s){
  /* intersaison */
  H.forEach(T=>{const g=E.G(S,T),I=g.inter;if(!I)return;
    for(let k=0;k<8&&I.arrivees&&I.arrivees.length;k++){const a=I.arrivees[0];let oui=false;
      if(a.k==='depart')oui=false;
      else if(a.p){const n=np(a.p);oui=(a.prime||0)<=T.or-40&&(interet(T,a.p,n)>0||a.k==='legende'||a.k==='loterie')&&!E.effectifPlein(T,a.p)}
      try{const m=E.appliquerAction(S,T,{k:'arrivee',i:0,oui});if(oui&&m&&m.ok){out.ev.arrivees++;tag(a.p.id,'arrivée '+a.k)}}catch(e){err('arrivee',e);break}
      if(I.arrivees[0]===a)I.arrivees.shift()}
    if(!g.sponsor&&g.offresSponsor&&g.offresSponsor.length)E.appliquerAction(S,T,{k:'sponsor',id:g.offresSponsor[0]});
  });
  if(S.draftE){out.ev.espoirs+=(S.draftE.vivier||[]).length;(S.draftE.vivier||[]).forEach(p=>tag(p.id,'espoir'))}
  achatsFoire();
  mercato();
  try{E.nouvelleSaison(S)}catch(e){err('nouvelleSaison '+s,e);return}
  if(V.BOOST){const[c,d]=V.BOOST.split(':').map(Number);S.teams[c].joueurs.forEach(p=>{['f','v','t'].forEach(k=>{p[k]+=d;p.cap[k]=Math.max(p.cap[k],p[k])})})} /* mesure de sensibilité (pas dans le jeu) */
  photo('debut');
}
if(FICH){const s0=S.saison;photo('fin');interS(s0);for(let s=s0+1;s<s0+1+NS;s++){inter(s);if(s<s0+NS)interS(s)}}
else{photo('debut');for(let s=1;s<=NS;s++){inter(s);if(s<NS)interS(s)}}
out.ev.mvReveil=E.mvActifs?E.mvActifs(S):null;out.ev.reliques=S.reliques&&S.reliques.liste?S.reliques.liste.map(r=>r.k+'@'+r.club):[];out.ev.reveils=S.reliques?S.reliques.reveils:0;
out.ev.cimetiere=(S.cimetiere||[]).length;out.ev.relevés=(S.cimetiere||[]).filter(c=>c.releve).length;
out.ev.fame=(S.fame||[]).length;
if(SORTIE)fs.writeFileSync(SORTIE,JSON.stringify({rows:__C.rows,barre:__BARRE,err:out.ev.erreurs}));else console.log(JSON.stringify(out));
