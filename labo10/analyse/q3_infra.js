/* Question 3 : les infrastructures rapportent-elles ?  node labo10/analyse/q3_infra.js [dossier=Labo] [nb de graines=50] [club=2] [fichier de sortie]
   Départ : la vraie ligue « HEIN?! », finie (J14, Semaine du Gourdin, intersaison) avec le pilote automatique + l'acheteur raisonnable pour tous les amis.
   Au début de la saison 2, le club testé repart SANS infrastructure et avec 250 po (dans toutes les variantes : à égalité).
   Variantes : il garde son argent pour acheter des joueurs (« rien »), ou construit tout de suite une infrastructure (niveaux 1 et 2).
   Puis 3 saisons (2, 3, 4), l'acheteur raisonnable joue pour tout le monde (y compris le club testé, qui achète donc avec ce qui lui reste).
   Mêmes graines d'une variante à l'autre. On relève à la fin de chaque saison : points, rang, caisse, note moyenne des titulaires,
   nombre de matchs joués et à domicile (pour la recette), jours de blessure de ses joueurs. */
const DIR=process.argv[2]||'/home/claude/wood-bowl',NB=+process.argv[3]||50,CLUB=+(process.argv[4]||2),SORTIE=process.argv[5]||null; /* SORTIE : fichier réécrit après chaque graine */
const E=require('./lib.js')(DIR);const ev=E.ev;const f=n=>{try{return ev(n)}catch(e){return null}};
const brut=JSON.stringify(E.lireLigue('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json'));
const courant=f('courant'),graine=f('graine'),jouerJournee=f('jouerJournee'),depouillerMercato=f('depouillerMercato'),nouvelleSaison=f('nouvelleSaison'),
  humains=f('humains'),G=f('G'),notePoste=f('notePoste'),plancherDe=f('plancherDe'),onzeDe=f('onzeDe'),effectifPlein=f('effectifPlein'),
  remonterLegendes=f('remonterLegendes'),releverPlafonds=f('releverPlafonds'),reponseArrivee=f('reponseArrivee'),marge=f('marge'),valeur=f('valeur');
/* compteur de matchs du club testé (amical, ligue, coupe, Semaine du Gourdin) */
const CPT={m:0,dom:0};ev('simMatch=(function(o){return function(S,A,B,op){if(A&&A.id===__C.id){__C.m++;__C.dom++}else if(B&&B.id===__C.id)__C.m++;return o(S,A,B,op)}})(simMatch)'.replace(/__C/g,'globalThis.__CPT'));
globalThis.__CPT=CPT;CPT.id=CLUB;
/* l'acheteur raisonnable : une mise par mercato sur le joueur qui renforce le plus son poste (au moins +4 sur le titulaire le plus faible de ce poste),
   à 125 % de la mise minimale (140 % s'il a plus de 200 po), en gardant 35 po ; effectif complet : il renvoie d'abord son joueur le plus faible
   hors titulaires si la recrue a au moins 10 points de plus */
const appliquerAction=f('appliquerAction');
function acheteur(S){const mises=[];humains(S).forEach(T=>{if(T.or<60)return;
  const tit=onzeDe(T).tit;let best=null,bg=3;
  (S.marche||[]).forEach(p=>{if(p.vente&&p.vente.club===T.id)return;const prix=Math.round((p.plancher||plancherDe(p))*(T.or>200?1.4:1.25));if(prix>T.or-35)return;
    const memes=T.joueurs.filter(q=>!q.mort&&q.poste===p.poste);const ref=memes.length?Math.min(...memes.filter(q=>tit.includes(q)).map(q=>notePoste(q)).concat(memes.length<2?[0]:[99])):0;
    const gain=notePoste(p)-ref;if(gain>bg){bg=gain;best={club:T.id,joueur:p.id,montant:prix,note:notePoste(p)}}});
  if(!best)return;
  if(effectifPlein(T)){const v=T.joueurs.filter(q=>!q.mort&&!q.leg&&!tit.includes(q)&&!q.pret).sort((a,b)=>notePoste(a)-notePoste(b))[0];
    if(!v||notePoste(v)>best.note-10||!appliquerAction)return;appliquerAction(S,T,{k:'renvoyer',id:v.id});if(effectifPlein(T))return}
  delete best.note;mises.push(best)});return mises}
function arriveesActif(S){humains(S).forEach(T=>{const g=G(S,T);if(!g.inter||!g.inter.arrivees)return;
  for(let k=0;k<3;k++){const A=g.inter.arrivees;const L=A.map((a,i)=>[a,i]).filter(([a])=>a.k==='loterie'||(a.k==='joker'&&T.or>=a.prime+40));if(!L.length)break;
    L.sort((x,y)=>(y[0].k==='joker')-(x[0].k==='joker')||(marge(y[0].p)*2+notePoste(y[0].p))-(marge(x[0].p)*2+notePoste(x[0].p)));const before=A.length;reponseArrivee(S,L[0][1],true,T);if(g.inter.arrivees.length===before)break}})}
/* avance tant que stop(S) est faux */
function jouerJusqua(S,seed,stop,suivi){let step=0;while(step++<400&&!stop(S)){E.setR(graine(seed*7919+S.saison*1000003+step*104729));
  if(S.phase==='saison'&&!S.fini){depouillerMercato(S,acheteur(S));jouerJournee(S,{});if(suivi)suivi(S)}
  else if(S.phase==='inter'){depouillerMercato(S,[]);arriveesActif(S);nouvelleSaison(S)}else throw new Error('phase '+S.phase)}}
const VARIANTES=['rien','tribunes','buvette','infirmerie','terrain'];
const STADE=ev('STADE');
const out={dir:DIR,club:CLUB,NB,variantes:{}};VARIANTES.forEach(v=>out.variantes[v]=[]);
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const t0=Date.now();
for(let s=0;s<NB;s++){const seed=300000+s;const S0=JSON.parse(brut);courant(S0);if(remonterLegendes)remonterLegendes(S0);if(releverPlafonds)releverPlafonds(S0);
  humains(S0).forEach(T=>{delete G(S0,T).derniersOrdres});
  try{jouerJusqua(S0,seed,S=>S.saison===2&&S.phase==='saison');}catch(e){console.error('prefixe',e.message);continue}
  const base=JSON.stringify(S0);
  VARIANTES.forEach(v=>{const S=JSON.parse(base);courant(S);const T=S.teams[CLUB];T.stade={};T.or=250;let cout=0;
    if(v!=='rien'){cout=STADE[v].cout[0]+STADE[v].cout[1];T.or-=cout;T.stade[v]=2}
    const suivi=[];let bless=0;
    try{for(const fin of [2,3,4]){CPT.m=0;CPT.dom=0;bless=0;
      jouerJusqua(S,seed,S=>S.saison===fin&&S.phase==='inter',S=>{bless+=S.teams[CLUB].joueurs.filter(p=>p.blesse>0).reduce((a,p)=>a+p.blesse,0)});
      const cf=S.classFinal.find(x=>x.id===CLUB);const tit=onzeDe(T).tit.filter(p=>!p.temp);
      suivi.push({saison:fin,pts:cf.pts,rang:S.classFinal.findIndex(x=>x.id===CLUB)+1,or:T.or,note:Math.round(moy(tit.map(p=>notePoste(p)))*10)/10,
        valeur:Math.round(T.joueurs.filter(p=>!p.mort).reduce((a,p)=>a+valeur(p),0)),matchs:CPT.m,dom:CPT.dom,blessJ:bless,eff:T.joueurs.length});
      /* repart en saison suivante */
      if(fin<4)jouerJusqua(S,seed,S=>S.saison===fin+1&&S.phase==='saison')}}catch(e){console.error(v,seed,e.message);return}
    out.variantes[v].push({seed,cout,suivi})});
  if(SORTIE)require('fs').writeFileSync(SORTIE,JSON.stringify(out));
  console.error('graine',s+1,'/',NB,Math.round((Date.now()-t0)/1000)+' s')}
if(!SORTIE)console.log(JSON.stringify(out));
