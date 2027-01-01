/* =====================================================================
   HAUT NIVEAU : divisions, carrière des joueurs, Coupe du Gourdin,
   profil caché (mental, régularité, robustesse) et cadres de portrait.
   ===================================================================== */

/* ---------- 1. L'échelle des ligues ---------- */
/* 31/12 (audit) : les divisions du haut étaient plus faciles que celle du bas (60 puis 63 % de victoires pour un joueur actif). Clubs relevés : environ 62 % en Comtés,
   51 % en Royaumes, 53 % au Grand Bol (labo10/solo_divisions.md). Une partie en cours garde ses adversaires jusqu'à sa prochaine montée ou descente. */
const DIVS={
  4:{en:'en Ligue des Tavernes',nom:'Ligue des Tavernes',court:'Tavernes',ia:[-4,-1],marche:0,argent:1,   staff:[-1,1],legIA:.5},
  3:{en:'en Ligue des Comtés',nom:'Ligue des Comtés',  court:'Comtés',  ia:[6,10], marche:1,argent:1.15,staff:[0,2], legIA:.6},
  2:{en:'en Ligue des Royaumes',nom:'Ligue des Royaumes',court:'Royaumes',ia:[17,21],marche:3,argent:1.3, staff:[1,3], legIA:.75},
  1:{en:'au Grand Bol de Bois',nom:'Le Grand Bol de Bois',court:'Grand Bol',ia:[29,33],marche:5,argent:1.5,staff:[3,3],legIA:.9}
};
const divDe=S=>DIVS[S.div||4];
/* chaque club de l'ordinateur garde sa personnalité (peuples, style), mais change de nom selon la division */
const CLUBS_DIV={
  4:null,
  3:[['Les Broyeurs de Fangecreuse','Fangecreuse'],['Les Archers de Haute-Futaie','Haute-Futaie'],['La Bande à Grignoux','Grignoux'],['Les Marteaux de Roc-Gris','Roc-Gris'],['Les Ombres de Pique-Lune','Pique-Lune']],
  2:[['Les Crocs de Ventrebrûle','Ventrebrûle'],["Les Lauriers d'Argentselve",'Argentselve'],['Les Fusées de Pétaroche','Pétaroche'],['La Garde de Forgeprofonde','Forgeprofonde'],['Les Dagues de Sombre-Velours','Sombre-Velours']],
  1:[['Les Seigneurs de Krakogre','Krakogre'],["Les Princes de l'Aube",'Aube'],['Les Grands Escrocs de Bricabrac','Bricabrac'],["Les Barons d'Ostbarbe",'Ostbarbe'],['La Cour Écarlate','Cour Écarlate']]
};
const MONTEES=2; /* les 2 premiers montent, le dernier descend */

function nomClubDiv(i,d){const L=CLUBS_DIV[d];return L?{nom:L[i][0],court:L[i][1]}:{nom:CLUBS_IA[i].nom,court:CLUBS_IA[i].court}}
/* reconstruit les 5 clubs de l'ordinateur pour la division d */
function peuplerDivision(S,d){
  const D=DIVS[d];const sty=tirerStyles(S.teams.length-1);
  S.teams.slice(1).forEach((T,k)=>{
    const c=CLUBS_IA[T.id-1],n=nomClubDiv(T.id-1,d);poserStyle(T,sty[k]);delete T.dr;T.liens=[];
    T.nom=n.nom;T.court=n.court;T.pop=40+(4-d)*8;T.liste=[];T.dernier='';
    T.joueurs=racesDepart(c).map((r,i)=>nouveauJoueur(S,r,ri(D.ia[0],D.ia[1]),{poste:postesClub(T)[i]}));
    T.staff={};ROLE_IDS.forEach(r=>{const nv=ri(D.staff[0],D.staff[1]);if(nv>=0)T.staff[r]=nouveauStaff(r,Math.min(3,nv))});
    remiseAZero(T);delete T.cador;
  });
  /* LABO : deux cadors par division, plus forts, mieux entourés, et qui se renforcent chaque été */
  if(!S.multi){const ia=S.teams.filter(T=>!estH(T));const k1=ri(0,ia.length-1);let k2=ri(0,ia.length-2);if(k2>=k1)k2++;
    [ia[k1],ia[k2]].forEach(T=>{if(!T)return;T.cador=true;
      T.joueurs=T.joueurs.map(p=>{const q=nouveauJoueur(S,p.race,ri(D.ia[1]+2,D.ia[1]+5),{poste:p.poste});return q});
      ROLE_IDS.forEach(r=>{T.staff[r]=nouveauStaff(r,Math.min(3,D.staff[1]+1))})})}
  if(R()<D.legIA)legendeIA(S);
  /* les joueurs d'un club humain gardent leur visage : seuls les clubs de l'ordinateur sont revus */
  S.teams.forEach(T=>{if(!estH(T))varierTetes(T);choisirTitulaires(T)});
}

/* fin de saison : montée, maintien ou descente */
function bilanDivision(S,rang){
  const d=S.div||4;let vers=d,k='reste';
  if(rang<=MONTEES&&d>1){vers=d-1;k='monte'}
  else if(rang===S.teams.length&&d<4){vers=d+1;k='descend'}
  else if(rang===1&&d===1)k='sacre';
  S.mouv={k,de:d,vers};
  return S.mouv;
}

/* ---------- 2. Carrière : âge, progrès, déclin, retraite, parrainage ---------- */
const AGE_ETAPES=[[22,'Jeune pousse','progresse plus vite'],[27,"Force de l'âge",'au sommet'],[29,'Expérimenté','progresse moins'],[31,'Vétéran','commence à décliner'],[99,'Fin de carrière','décline chaque saison']];
const etapeAge=a=>AGE_ETAPES.find(e=>a<=e[0]);
function ageInitial(opts,typeP){
  if(opts&&opts.leg)return ri(26,31);
  if(typeP==='veteran')return ri(31,34);
  if(typeP==='jeune')return ri(17,20);
  if(opts&&opts.jeune)return ri(19,22);
  return wpick([21,22,23,24,25,26,27,28,29],(x,i)=>[2,3,4,4,4,3,3,2,1][i]);
}
/* profil caché : trois notes de 20 à 95, autour de 57 */
const gauss=(m,s)=>m+s*((R()+R()+R()-1.5)/.5);
function profilCache(p,opts){
  const g=()=>clamp(Math.round(gauss(57,15)),20,95);
  const h={m:g(),r:g(),c:g(),k:g()};
  if(p.trait==='vedette')h.k=Math.min(h.k,ri(24,58));if(p.trait==='fetard')h.k=Math.max(h.k,ri(55,85));
  if(p.trait==='verre')h.c=ri(20,38);if(p.trait==='coriace')h.c=ri(72,92);
  if(p.trait==='fetard')h.r=Math.min(h.r,ri(25,48));if(p.trait==='vedette')h.m=Math.max(h.m,ri(55,80));
  if(opts&&opts.leg){h.m=ri(76,95);h.r=ri(66,90);h.c=ri(60,88);if(p.pv==='roc')h.c=95;if(p.pv==='sangfroid')h.m=95}
  return h;
}
/* appelé à la création de tout joueur (moteur.js et legendes.js) */
function completerJoueur(p,opts,typeP){
  if(p.age===undefined)p.age=ageInitial(opts,typeP);
  if(!p.h)p.h=profilCache(p,opts);
  return p;
}
/* anciennes sauvegardes : on invente un âge plausible */
function assurerCarriere(p){
  if(!p)return;
  if(p.age===undefined)p.age=p.leg?ri(26,31):p.veteran?ri(31,34):(p.jeune&&!p.saisons?ri(17,20):ri(21,27)+Math.min(p.saisons||0,4));
  if(!p.h)p.h=profilCache(p,p.leg?{leg:true}:{});
  if(typeof p.h.k!=='number')p.h.k=clamp(Math.round(gauss(57,15)),20,95);
}

/* à l'entraînement : l'âge module les progrès, un vétéran parraine un jeune du même poste */
function progresAge(T,p,gain,reste){
  let mentor=null;
  if(!gain)return{gain,mentor};
  const a=(p.age||25)-(p.ami?3:0);
  if(a<=22&&R()<.4)gain++;
  else if(a>=30&&R()<.6)gain--;
  else if(a>=28&&R()<.3)gain--;
  if(a<=22){const m=T.joueurs.find(x=>x!==p&&!x.mort&&x.blesse===0&&(x.age||0)>=29&&x.poste===p.poste);if(m&&R()<.45){gain++;mentor=m.nom}}
  return{gain:Math.max(0,Math.min(gain,reste)),mentor};
}

/* intersaison : chacun prend un an. Les jeunes gagnent du potentiel, les anciens déclinent, certains raccrochent. */
const PROBA_RETRAITE=a=>a<=31?0:a===32?.15:a===33?.35:a===34?.55:a===35?.8:1;
function vieillir(S){
  /* un bilan par club humain (en solo : celui du club 0) */
  const par={};const bilanDe=T=>par[T.id]||(par[T.id]={retraites:[],annonces:[],declins:[],croissances:[]});
  humains(S).forEach(bilanDe);
  S.teams.forEach(T=>{
    const partent=[];
    T.joueurs.forEach(p=>{
      if(p.mort||p.krom)return;assurerCarriere(p); /* LABO (15/12) : Krom ne vieillit pas */
      /* ceux qui avaient annoncé leur dernière saison s'en vont */
      delete p.vendetta;delete p.malpays;delete p.offreS;
      if(p.retraite){if(estH(T)&&!S.multi&&((p.saisons||0)>=5||p.tab||p.leg)){(S.retires=S.retires||[]).push({nom:p.nom,poste:p.poste,race:p.race,tete:p.tete,saisons:p.saisons||0,leg:!!p.leg,club:T.court,s:S.saison})}partent.push(p);return}
      p.age++;
      const a=p.age-(p.ami?3:0),rob=(p.h&&p.h.c)||57; /* LABO : les légendes des amis vieillissent plus lentement */
      if(a<=22){STATS.forEach(k=>{p.cap[k]=clamp(p.cap[k]+ri(0,2),p[k],Math.max(p[k],capMax(p)))});if(estH(T))bilanDe(T).croissances.push(p.nom)}
      {const v=vieillirVisage(p);if(v&&estH(T)){const B=bilanDe(T);(B.visages=B.visages||[]).push(Object.assign({id:p.id,nom:p.nom,race:p.race,f:p.sexe==='f',age:p.age,saisons:p.saisons||0},v))}} /* 29/12 : le portrait prend de l'âge */
      if(a>=30&&S.loi!=='veterans'){
        const perte={};let tot=0;
        STATS.forEach(k=>{let n=ri(0,2)+(k==='v'?1:0)+(a>=32?ri(1,2):0)+(a>=34?ri(1,2):0);
          if(rob>=75&&R()<.5)n=Math.max(0,n-1);if(rob<=35)n++;
          n=Math.min(n,p[k]-10);if(n>0){p[k]-=n;p.cap[k]=Math.max(p[k],p.cap[k]-n);perte[k]=n;tot+=n}});
        if(tot&&estH(T))bilanDe(T).declins.push({nom:p.nom,age:a,perte});
      }
      /* annonce de la dernière saison */
      if(!p.leg||a>=34){const pr=PROBA_RETRAITE(p.leg?a-2:a);/* a tient compte du vieillissement lent des légendes des amis */if(pr&&R()<pr){p.retraite=true;if(estH(T))bilanDe(T).annonces.push({nom:p.nom,age:a})}}
    });
    partent.forEach(p=>{
      T.joueurs=T.joueurs.filter(x=>x!==p);
      /* LABO : le chant du cygne tenu : l'ancien reste au club, dans le personnel, à moitié prix */
      if(p.cygneOk&&estH(T)){const role=p.poste==='Passeur'?'strat':'prep';const n=p.h&&p.h.m>=70?3:2;const st=T.staff[role];
        if(!st||st.niv<n){const s2=nouveauStaff(role,n);s2.nom=p.nom;s2.sal=Math.ceil(s2.sal/2);s2.ancien=true;T.staff[role]=s2;(bilanDe(T).anciensStaff=bilanDe(T).anciensStaff||[]).push(p.nom+' raccroche les crampons et devient votre '+ROLES[role].court.toLowerCase()+' ('+NIV[n].toLowerCase()+', à moitié prix)')}}
      if(estH(T)){
        const e={titre:'Jubilé',grand:false,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,club:T.court,couleur:T.couleur,moi:true,saison:S.saison,
          detail:p.age+' ans, '+pl(p.saisons+1,'saison')+' au club, '+pl(p.buts,'but')+', '+pl(p.matchs,'match')};
        if(S.multi)e.cid=T.id;S.fame.push(e);bilanDe(T).retraites.push({nom:p.nom,age:p.age,buts:p.buts,matchs:p.matchs});T.pop=clamp(T.pop+2,5,100);
      }
    });
    if(!estH(T)){const D=divDe(S);while(T.joueurs.length<EFF_IA-1){const n=nouveauJoueur(S,pick(archDe(T).races),ri(D.ia[0]-2,D.ia[1]-2),{poste:postesManquants(T)[0]||null,jeune:true});T.joueurs.push(n);varierTetes(T,n)}}
  });
  return S.multi?{par}:par[S.teams[0].id];
}

/* ---------- 3. Profil caché : ce que l'on découvre en montant ---------- */
const CACHE={
  m:{nom:'Mental',div:3,mots:['Friable','Nerveux','Correct','Solide',"D'acier"],
     desc:"Garde la tête froide dans les matchs à enjeu (coupe, dernières journées) et en fin de match. Un mental d'acier peut valoir jusqu'à +12 % ; un mental friable, autant en moins.",
     rev:'Les psychologues de la Ligue des Comtés savent le lire.'},
  r:{nom:'Régularité',div:2,mots:['Imprévisible','Irrégulier','Correct','Régulier','Métronome'],
     desc:"Un joueur régulier rend toujours à peu près sa valeur. Un imprévisible peut faire le match de sa vie… ou passer à côté (écarts jusqu'à ±14 % d'un match à l'autre).",
     rev:'Les statisticiens de la Ligue des Royaumes la mesurent.'},
  c:{nom:'Robustesse',div:1,mots:['Fragile','Délicat','Correct','Robuste','Increvable'],
     desc:'Résiste aux coups (blessures jusqu\'à 35 % plus ou moins fréquentes) et vieillit mieux : un joueur robuste décline moins vite.',
     rev:'Les médecins du Grand Bol de Bois savent l\'évaluer.'},
  /* LABO : la camaraderie */
  k:{nom:'Camaraderie',div:4,mots:['Tête de lard','Ours','Correct','Bon camarade','Boute-en-train'],
     desc:"Sa façon de vivre avec les autres. Des titulaires qui s'apprécient jouent mieux ensemble (jusqu'à +3 %), et les bons camarades nouent des amitiés qui rapportent encore. Une tête de lard glace le vestiaire et provoque des brouilles.",
     rev:'Les aubergistes de la Ligue des Tavernes savent tout.'}
};
const CACHE_IDS=['m','r','c','k'];
const motCache=(k,v)=>CACHE[k].mots[v<=30?0:v<=45?1:v<=60?2:v<=75?3:4];
const niveauCache=v=>v<=30?0:v<=45?1:v<=60?2:v<=75?3:4;
/* LABO : en ligue entre amis (une seule division), on en dévoile un par saison, dans le même ordre qu'en montant les divisions */
const CACHE_ORDRE=['k','m','r','c'];
const enLigueC=S=>!!(S&&(S.multi||S.enLigue));
const revele=(S,k)=>!S?true /* écrans de ligue hors club : le serveur n'a envoyé que les notes dévoilées */:enLigueC(S)?(S.saison||1)>CACHE_ORDRE.indexOf(k)+1 /* rien en saison 1 : camaraderie en saison 2, puis une par saison */:(S.divMax||S.div||4)<=CACHE[k].div;
const quandRevele=(S,k)=>!S||enLigueC(S)?'à la saison '+(CACHE_ORDRE.indexOf(k)+2):DIVS[CACHE[k].div].en;
const nouveauCache=S=>enLigueC(S)?CACHE_ORDRE[(S.saison||1)-2]||null:null;
/* effets en match */
function mentalMult(p,c){
  if(!p.h||p.temp)return 1;
  const enjeu=c.pression||(c.phase||0)>=6;
  return enjeu?1+(p.h.m-57)/320:1;
}
function formeDuJour(p){if(!p.h||p.temp)return 1;const ampl=.02+.12*(95-p.h.r)/75;return 1+U(-ampl,ampl)}
const robMult=p=>(!p.h||p.temp)?1:1.35-.7*(p.h.c-20)/75;

/* ---------- 4. Cadres de portrait ---------- */
/* 18/12 (Juju) : la nouvelle échelle, de dizaine en dizaine (avant : 48, 56, 64, 72, 80). Le mythril est réservé aux 90 et plus. */
const CADRES=[
  {k:'bois',  nom:'Bois',   min:0, desc:'joueur modeste à son poste'},
  {k:'fer',   nom:'Fer',    min:50,desc:'joueur correct'},
  {k:'bronze',nom:'Bronze', min:60,desc:'bon joueur'},
  {k:'argent',nom:'Argent', min:70,desc:'très bon joueur'},
  {k:'or',    nom:'Or',     min:80,desc:'parmi les meilleurs de la ligue'},
  {k:'mythril',nom:'Mythril',min:90,desc:'un phénomène, rarissime'}
];
const minCadre=k=>(CADRES.find(c=>c.k===k)||CADRES[0]).min;
/* la brève de la MAJ inter saison 1-2 (gazette et écran d'intersaison, une seule fois, dans les parties et ligues commencées avant) */
const BREVE_ECHELLE="Nouvelle échelle des cadres : la Guilde des Encadreurs, lassée de voir du mythril jusque dans les vestiaires, décale tout d'une dizaine (fer dès 50, bronze 60, argent 70, or 80, mythril 90 et plus) ; vos joueurs n'ont pas baissé, c'est le plafond qui a pris de la hauteur, et eux avec.";
const CADRES_SPE={
  leg:{nom:'Légende',desc:'joueur légendaire, unique dans tout le Wood Bowl'},
  spe:{nom:'Pierre améthyste',desc:'spécialiste : sa spécialité de peuple est au niveau Expert ou Maître. Sa valeur tient à ce talent, plus qu\'à ses notes'},
  atout:{nom:'Pierre émeraude',desc:'atout caché révélé : une note du profil caché est exceptionnelle'},
  brume:{nom:'Pierre de brume',desc:'mystère : ce joueur cache quelque chose d\'exceptionnel, que vous découvrirez plus tard (en montant de division, ou au fil des saisons en ligue)'}
};
function rangCadre(v){let c=CADRES[0];CADRES.forEach(x=>{if(v>=x.min)c=x});return c}
function cadreDe(S,p,vu){
  const t=rangCadre(notePoste(p,vu||null));
  let s=null;
  if(p.leg)s='leg';
  else if((p.sp||0)>=50)s='spe';
  else if(p.h||p.brume){const ex=CACHE_IDS.filter(k=>p.h&&p.h[k]>=85);if(ex.some(k=>revele(S,k)))s='atout';else if(ex.length||p.brume)s='brume'}
  /* le cadre montre TOUJOURS le niveau ; une pierre au coin signale le reste (la légende garde son cadre doré) */
  const mg=p.poste==='Magicien'?' cad-mage':''; /* LABO : un magicien se reconnaît à son cadre étoilé */
  if(p.divin)return{tier:t,spe:'leg',cls:'cad-divin'}; /* 15/12 : Krom, seul joueur divin */
  if(p.mythe)return{tier:t,spe:'leg',cls:'cad-mythe'}; /* LABO (15/12) : le cadre mythique, au-dessus du légendaire (l'Avatar du Chaos, Barnabus) */
  return{tier:t,spe:s,cls:(s==='leg'?'cad-leg':'cad-'+t.k+(s?' pierre pierre-'+s:''))+mg};
}

/* ---------- 5. La Coupe du Gourdin ---------- */
/* 27/12 (Juju) : LES JOURNÉES DE COUPE. Chaque tour est une vraie journée, intercalée dans la saison (avant : juste après un match de championnat).
   S.jour reste le compteur du CHAMPIONNAT : il ne bouge pas pendant une journée de coupe, donc rien de ce qui se compte en journées ne se décale
   (grand mercato, défis, missions, primes, Semaine du Gourdin…). Le tour n se joue quand S.jour vaut plan[n].avant (jourCoupe).
   Seules les saisons commencées avec ce système l'ont (S.coupe.jours) ; une saison en cours finit avec l'ancien.
   gains : TOTAUX selon le parcours (demi-finaliste 20, finaliste 60, vainqueur 120), × l'argent de la division ; repos : la forme en plus d'une journée blanche. */
const COUPE_K={gains:{demi:20,finale:60,vainqueur:120},repos:8,entr:.5};
const TOURS_COUPE=[{apres:2,nom:'Quarts de finale',gain:6},{apres:5,nom:'Demi-finales',gain:12},{apres:8,nom:'Finale',gain:25}];
const COUPE_VICTOIRE=30;
const COUPE_FINALISTE=12; /* 16/12 (Juju) : le finaliste malheureux repart avec un lot de consolation */
function equipeInvitee(S,id,d,archChoisi){
  const D=DIVS[d],arch=archChoisi!==undefined?archChoisi:ri(0,4),c=CLUBS_IA[arch],n=nomClubDiv(arch,d);
  const T={id,nom:n.nom,court:n.court,couleur:c.couleur,ia:c.ia,rep:c.rep,or:0,pop:40,joueurs:[],dernier:'',staff:{},liste:[],invite:true,div:d};
  racesDepart(c).forEach((r,i)=>T.joueurs.push(nouveauJoueur(S,r,ri(D.ia[0],D.ia[1]),{poste:POSTES_DEPART[i]})));
  ROLE_IDS.forEach(r=>{const nv=ri(D.staff[0],D.staff[1]);if(nv>=0)T.staff[r]=nouveauStaff(r,Math.min(3,nv))});
  remiseAZero(T);choisirTitulaires(T);return T;
}
function nouvelleCoupe(S,ancien){
  const d=S.div||4;
  const dHaut=Math.max(1,d-1),dBas=d===4?3:Math.min(4,d+1);
  let inv;
  if(S.multi){/* ligue entre amis : tableau à 8 (6 ou 8 clubs) ou à 16 (10 clubs), complété par des invités tous différents */
    const n=S.teams.length,taille=n<=8?8:16;
    const modeles=[];[d,dHaut].forEach(dd=>{for(let a=0;a<5;a++)modeles.push([a,dd])});modeles.sort(()=>R()-.5);
    inv=[];for(let k=0;k<taille-n;k++){const m=modeles[k%modeles.length];inv.push(equipeInvitee(S,101+k,m[1],m[0]))}
  }else inv=[equipeInvitee(S,101,dHaut),equipeInvitee(S,102,dBas===d?dHaut:dBas)];
  /* LABO : à partir de la saison 2, les Vieilles Gloires prennent la place d'un invité */
  /* LABO : après un titre de première division, la coupe devient la Coupe des Contrées lointaines : des clubs d'autres contrées, bien plus forts */
  const royaumes=!S.multi&&(S.titresD1||0)>=1;if(royaumes)inv=inv.map((T,k)=>equipeRoyaume(S,T.id,k+S.saison));
  if(happActif(S)&&inv.length){const k=inv.length-1;inv[k]=equipeGloires(S,inv[k].id)}
  /* l'invité ne doit pas porter le nom d'un club de la ligue */
  inv.forEach(T=>{if(S.teams.some(x=>x.court===T.court)){T.nom+=' (réserve)';T.court+=' bis'}}); /* 27/12 : le nom court aussi : deux « Barbefer » à l'affiche, et le vainqueur de la coupe se reconnaît à son nom court */
  const ids=S.teams.map(T=>T.id).concat(inv.map(T=>T.id)).sort(()=>R()-.5);
  S.coupe={invites:inv,tableau:[ids],tours:[],vivant:true,vainqueur:null,royaumes};
  if(S.multi)S.coupe.plan=planCoupe(ids.length,S.calendrier.length);
  if(!ancien){S.coupe.jours=1;S.coupe.plan=toursCoupe(S).map(t=>({nom:t.nom,avant:t.apres+1}))} /* 27/12 : des journées à part, mêmes places dans la saison (après les journées 3, 6 et 9 en solo) */
  inv.forEach(T=>varierTetes(T));
}
/* les tours de coupe : en solo, toujours quarts, demies, finale après les journées 3, 6 et 9.
   En ligue, on les répartit sur la saison selon sa longueur. */
function planCoupe(taille,nbJournees){
  const noms=taille>8?['Huitièmes de finale','Quarts de finale','Demi-finales','Finale']:['Quarts de finale','Demi-finales','Finale'];
  const gains=taille>8?[4,6,12,25]:[6,12,25];const n=noms.length;let prec=-1;
  return noms.map((nom,k)=>{let ap=Math.floor((k+1)*nbJournees/(n+1));ap=Math.max(prec+1,Math.min(ap,nbJournees-(n-k)));prec=ap;return{apres:ap,nom,gain:gains[k]}});
}
const toursCoupe=S=>(S.coupe&&S.coupe.plan)||TOURS_COUPE;
const equipeCoupe=(S,id)=>id>=100?S.coupe.invites.find(T=>T.id===id):S.teams[id];
function optsCoupe(T){
  const ia=T.ia||{brutal:.2,prudent:.2};const r=R();
  return{consigne:r<ia.brutal?'brutal':r<ia.brutal+ia.prudent?'prudent':'normal',pot:false,marqueAuto:R()<.35,tactique:pick(['equilibre','equilibre','sol','pressing','mur','contre']),pression:true,plan:1,ordresAuto:true};
}
/* la journée de coupe en cours (null si c'est une journée de championnat) : {n, tour, paires, dans(id), adv(id), dom(id)} */
function jourCoupe(S){if(!S||!S.coupe||!S.coupe.jours||S.phase!=='saison'||S.fini||S.po)return null;const n=S.coupe.tours.length,t=S.coupe.plan[n];if(!t||t.avant!==(S.jour||0))return null;
  const P=S.coupe.tableau[n];return P?{n,tour:t.nom,reste:S.coupe.plan.length-1-n,paires:P,dans:id=>P.includes(id),adv:id=>{const i=P.indexOf(id);return i<0?null:equipeCoupe(S,P[i%2?i-1:i+1])},dom:id=>P.indexOf(id)%2===0}:null}
/* ce club est-il au repos aujourd'hui ? */
const journeeBlanche=(S,T)=>{const J=jourCoupe(S);return!!J&&!J.dans(T?T.id:0)};
/* la prochaine étape après la journée de championnat qu'on est en train de jouer (S.jour pas encore avancé) est-elle un tour de coupe ? */
function coupeEnsuite(S){const C=S&&S.coupe;if(!C||!C.jours)return null;const n=C.tours.length,t=C.plan[n];return t&&t.avant===(S.jour||0)+1&&(S.jour||0)+1<S.calendrier.length?{tour:t.nom,paires:C.tableau[n]}:null}
const nomTourCoupe=t=>/^Quart/.test(t)?'le quart de finale':/^Demi/.test(t)?'la demi-finale':/^Finale/.test(t)?'la finale':'le huitième de finale';
/* un clin d'œil au nom de la journée : « journée 5 », ou « coupe, demi-finales » pour les numéros .5 (mort, deuil, gazette) */
const nomJour=(j,coupe)=>j%1||coupe?'jour de coupe'+(typeof coupe==='string'?' ('+coupe.toLowerCase()+')':''):'journée '+j;
/* pendant une journée de coupe, les clubs invités (n° 100 et plus) se lisent aussi dans S.teams, le temps d'un calcul (gazette, explications) */
function avecInvites(S,f){const T0=S.teams;if(!S.coupe||typeof Proxy==='undefined')return f();S.teams=new Proxy(T0,{get:(t,k)=>typeof k==='string'&&/^\d{3,}$/.test(k)?S.coupe.invites.find(T=>T.id===+k):t[k]});try{return f()}finally{S.teams=T0}}
/* prochain tour de coupe pour l'interface (null si rien à venir) */
function prochainTourCoupe(S,M){
  if(!S.coupe||S.phase!=='saison')return null;
  const PLAN=toursCoupe(S),id=M?M.id:0;
  const n=S.coupe.tours.length;if(n>=PLAN.length)return null;
  const t=PLAN[n];const paires=S.coupe.tableau[n];
  const enCourse=paires.includes(id);
  let adv=null;if(enCourse){const i=paires.indexOf(id);adv=equipeCoupe(S,paires[i%2?i-1:i+1])}
  if(S.coupe.jours)return{tour:t,num:n,journee:t.avant,adv,enCourse,jours:true,maintenant:S.jour===t.avant&&!S.po};
  return{tour:t,num:n,journee:t.apres+1,adv,enCourse,maintenant:S.jour===t.apres};
}
/* joue un tour de coupe si la journée le prévoit. Renvoie le résumé pour la gazette. */
/* neuf (27/12) : appelé par une vraie journée de coupe (jouerJourCoupe) : les clubs jouent avec leurs réglages, les blessures et les morts sont réglés
   par la fin de journée ordinaire, et les gains suivent COUPE_K. Sans neuf : l'ancien système, pour les saisons commencées avant. */
function jouerCoupe(S,jour,mes,neuf){
  if(!S.coupe||(!neuf&&S.coupe.jours))return null;
  const PLAN=toursCoupe(S);
  const n=S.coupe.tours.length;const t=PLAN[n];if(!t||(neuf?t.avant!==S.jour:t.apres!==jour))return null;
  const resultats=[],der=PLAN.length-1-n,G_=COUPE_K.gains;const gainTour=neuf?(der===2?G_.demi:der===1?G_.finale-G_.demi:der===0?G_.vainqueur-G_.finale:0):t.gain;
  const paires=S.coupe.tableau[n],vainqueurs=[],matchs=[];const par={};
  const H=humains(S);
  /* faire tourner l'effectif : les remplaçants démarrent le match de coupe */
  const rots=H.map(moi=>{
    const rot=!neuf&&G(S,moi).choix.coupeRot;const sauve=moi.joueurs.map(p=>p.titulaire);
    if(rot){const d=moi.joueurs.filter(dispo);const bancs=d.filter(p=>!p.titulaire);if(bancs.length){d.forEach(p=>p.titulaire=false);bancs.forEach(p=>p.titulaire=true)}}
    return{moi,rot,sauve};
  });
  const optsDe=neuf?T=>Object.assign({},mes[T.id]||(S.opts||{})[T.id]||optsCoupe(T),{pression:true}):T=>estH(T)?Object.assign({},mes[T.id],{pot:false,marque:null,pression:true}):optsCoupe(T);
  for(let i=0;i<paires.length;i+=2){
    const A=equipeCoupe(S,paires[i]),B=equipeCoupe(S,paires[i+1]);
    [A,B].forEach(T=>{if(!estH(T))choisirTitulaires(T)});
    const oA=Object.assign(optsDe(A),{coupe:true}),oB=Object.assign(optsDe(B),{coupe:true});
    const vc=neuf?vraiesChances(S,A,B,[oA,oB]):null;let res=simMatch(S,A,B,[oA,oB]);if(vc)res.vraies=vc;resultats.push(res);if(neuf&&typeof noterVus==='function')noterVus(S,res,id=>equipeCoupe(S,id),true);apresStrat(S,res,id=>equipeCoupe(S,id));let tab=null;
    let g=res.score[0]>res.score[1]?0:res.score[0]<res.score[1]?1:-1;
    if(g<0){/* séance de tirs au but : la balle et le mental décident */
      const tir=T=>{const{tit}=onzeDe(T);return tit.reduce((s,p)=>s+p.t*(.7+.6*((p.h&&p.h.m)||57)/95),0)};
      let a=0,b=0;for(let k=0;k<5;k++){if(R()<.55+tir(A)/12600)a++;if(R()<.55+tir(B)/12600)b++}
      while(a===b){if(R()<.7)a++;if(R()<.7)b++}
      tab=[a,b];g=a>b?0:1}
    const W=g===0?A:B;vainqueurs.push(W.id);
    /* LABO : battre les Vieilles Gloires attire l'une d'elles */
    {const P0=g===0?B:A;if(P0.gloires&&estH(W))offreGloire(S,W,P0)}
    const m={a:A.court,b:B.court,ida:A.id,idb:B.id,score:res.score,tab,v:W.id,moi:estH(A)||estH(B)};
    matchs.push(m);
    [A,B].forEach((T,i0)=>{
      if(!estH(T))return;
      const mien=Object.assign({},m,{adv:(i0?A:B).nom,gagne:W===T,
        buts:res.ev.filter(e=>(e.k==='but'||e.k==='penalty'||e.k==='douce')&&e.c===i0).map(e=>e.j),
        blesses:res.ev.filter(e=>(e.k==='blesse'||e.k==='grave'||e.k==='mort')&&e.c!==i0).map(e=>e.v+(e.k==='mort'?' (mort)':e.k==='grave'?' (gravement)':'')),
        rot:!neuf&&!!G(S,T).choix.coupeRot});
      par[T.id]={mien,gain:W===T?Math.round(gainTour*divDe(S).argent*(S.coupe.royaumes?2:1)):0};
      if(W===T&&typeof donnerBonus==='function')donnerBonus(S,T,null,'Qualifié en coupe');
    });
  }
  vraiFin(); /* 01/01 : voir matchsAPrevoir */
  rots.forEach(({moi,rot,sauve})=>{if(rot)moi.joueurs.forEach((p,i)=>{p.titulaire=sauve[i]})});
  /* les blessures et cartons de coupe comptent dès la prochaine journée de championnat */
  const toutes=neuf?[]:S.teams.concat(S.coupe.invites);
  toutes.forEach(T=>{
    T.joueurs.filter(p=>p.mort).forEach(p=>{if(!T.invite){const m={nom:p.nom,club:T.court,saison:S.saison,jour:jour+1,buts:p.buts,race:p.race,tete:p.tete,leg:p.leg,par:p.mortInfo&&p.mortInfo.par,moi:estH(T)};if(S.multi)m.cid=T.id;S.morts.push(m)}if(estH(T))noterDeuil(S,p,jour+1,true,T)});
    T.joueurs=T.joueurs.filter(p=>!p.mort);
    T.joueurs.forEach(p=>{delete p.frais;delete p.frais2});
  });
  S.coupe.tours.push({nom:t.nom,matchs});
  let fin=null;
  if(vainqueurs.length>1)S.coupe.tableau.push(vainqueurs);
  else{
    const W=equipeCoupe(S,vainqueurs[0]);S.coupe.vainqueur=W.court;S.coupe.vainqueurNom=W.nom;
    if(estH(W)){const moi=W,gw=G(S,W);gw.coupes=(gw.coupes||0)+1;if(!neuf)par[W.id].gain+=Math.round(COUPE_VICTOIRE*divDe(S).argent);moi.pop=clamp(moi.pop+6,5,100);
      const cap=moi.joueurs.slice().sort((a,b)=>b.sb-a.sb||b.matchs-a.matchs)[0]||{};const e={titre:'Coupe du Gourdin',grand:true,nom:cap.nom||moi.nom,race:cap.race||'humain',tete:cap.tete,poste:cap.poste||'',club:moi.court,couleur:moi.couleur,moi:true,saison:S.saison,detail:'capitaine de l\'équipe victorieuse de la Coupe du Gourdin'};if(S.multi)e.cid=moi.id;S.fame.push(e)}
    fin={vainqueur:W.nom,id:W.id};
    /* 16/12 : lot du finaliste (prime, palmarès, mur) */
    {const mf=matchs[matchs.length-1],idL=mf?(mf.v===mf.ida?mf.idb:mf.ida):null,L=idL!=null?equipeCoupe(S,idL):null;
      if(L&&estH(L)&&par[L.id]){const gl=G(S,L);gl.finales=(gl.finales||0)+1;if(!neuf)par[L.id].gain+=Math.round(COUPE_FINALISTE*divDe(S).argent*(S.coupe.royaumes?2:1));par[L.id].finaliste=true;L.pop=clamp(L.pop+2,5,100);
        const cap=L.joueurs.slice().sort((a,b)=>b.sb-a.sb||b.matchs-a.matchs)[0]||{};const e={titre:'Finaliste de la Coupe du Gourdin',nom:cap.nom||L.nom,race:cap.race||'humain',tete:cap.tete,poste:cap.poste||'',club:L.court,couleur:L.couleur,moi:true,saison:S.saison,detail:'capitaine de l\'équipe finaliste de la Coupe du Gourdin'};if(S.multi)e.cid=L.id;S.fame.push(e);
        fin.finaliste=L.nom}}
  }
  S.teams.forEach(T=>{if(!estH(T)&&!T.invite)choisirTitulaires(T)});
  return{tour:t.nom,matchs,par,libelle:'Coupe du Gourdin : '+(n===PLAN.length-1?'victoire finale':neuf&&der===2?'place en demi-finale':neuf&&der===1?'place en finale':'qualification'),fin,resultats,der};
}
/* ---------- la journée de coupe ---------- */
function jouerJourCoupe(S,ordres){const J=jourCoupe(S);if(!J)return null;courant(S);
  const H=humains(S),jour=S.jour,jj=jour+.5; /* le numéro de cette journée dans la gazette, les morts, l'album : entre deux journées de championnat */
  H.forEach(T=>rangerReserve(T));H.forEach(T=>{const g=G(S,T);if(g&&typeof g.presVu==='number'&&T.or<g.presVu-5)g.presDep=true});
  if(S.multi)recevoirOrdres(S,ordres,'Jour de coupe',T=>!J.dans(T.id));
  H.forEach(T=>entrSelonMode(S,T));S.teams.forEach(T=>entrainer(T));
  /* journée blanche : les joueurs récupèrent davantage */
  S.teams.forEach(T=>{if(!J.dans(T.id))T.joueurs.forEach(p=>{if(!p.mort)p.forme=clamp(p.forme+COUPE_K.repos,5,100)})});
  /* les invités arrivent d'une autre contrée : plusieurs semaines ont passé depuis leur dernier tour */
  S.coupe.invites.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=Math.max(0,(p.blesse||0)-3);p.suspendu=0;p.forme=Math.max(p.forme,Math.min(85,p.forme+20))});if(J.dans(T.id))choisirTitulaires(T)});
  S.teams.forEach(T=>{if(!estH(T))choisirTitulaires(T)});
  const HJ=H.filter(T=>J.dans(T.id)),mes={};HJ.forEach(T=>{mes[T.id]=optsHumain(S,T,true)});
  HJ.forEach(T=>{if(mes[T.id].prime)onzeDe(T).tit.forEach(p=>{if(!p.temp)p.forme=clamp(p.forme+PRIME.forme,5,100)})});
  const cup=jouerCoupe(S,jour,mes,true);if(!cup)return null;
  const infPar={};S.teams.forEach(T=>{infPar[T.id]=finDeJournee(S,T,{jour:jj,coupe:cup.tour,joue:J.dans(T.id)})});
  S.coupe.invites.forEach(T=>{T.joueurs=T.joueurs.filter(p=>!p.mort);T.joueurs.forEach(p=>{delete p.frais;delete p.frais2})});
  S.teams.forEach(T=>T.joueurs.forEach(p=>{delete p.attendMatch}));
  clubsIA(S).forEach(T=>{if(J.dans(T.id))T.or=(T.or||0)+recetteIA(S,T)});
  const cache=S.multi?{}:null,nums={},resDe={};cup.resultats.forEach(r=>{resDe[r.dom]=r;resDe[r.ext]=r});
  H.forEach(T=>{const vue=vueCoupe(S,cup,T),res=resDe[T.id];
    nums[T.id]=avecInvites(S,()=>res?bilanClub(S,T,{jour:jj-1,res,ailleurs:[],infirmerie:infPar[T.id],cup:vue,coupeJ:cup,potPaye:mes[T.id].pot,primePayee:mes[T.id].prime,cache}):gazetteBlanche(S,T,cup,vue,jj,infPar[T.id]))});
  const M=(S.morts||[]).filter(m=>m.saison===S.saison&&m.jour===jj).map(m=>({nom:m.nom,club:m.club,race:m.race,tete:m.tete,leg:m.leg,par:m.par,moi:m.moi,cid:m.cid}));
  H.forEach(T=>{const g=G(S,T),num=nums[T.id];g.choix.pot=false;g.choix.marque=null;g.choix.marqueur=null;
    if(M.length)num.morts=M.map(m=>Object.assign({},m,{moi:S.multi?m.cid===T.id:m.moi}));
    const d=(g.deuils||[]).filter(d=>d.saison===S.saison&&d.jour===jj);if(d.length){num.deuils=d;mortsDeLaJournee=d.length}
    if(J.dans(T.id)){if(g.fantome){echo(g,'Le fantôme de '+g.fantome+' a joué son dernier match, puis s\'est dissipé dans la brume.');g.fantome=null}g.galva=false;g.greve=false; /* un élan (ou une grève) ne vaut que pour un match, coupe comprise ; un match de coupe compte aussi pour apprendre un nouveau poste */
      T.joueurs.forEach(p=>{if(p.reapp>0)p.reapp--;if(p.apprend>0&&!p.enStage)p.apprend--})}
    if(typeof g.presVu==='number')g.presVu=T.or; /* le président ne prend pas les salaires d'un match de coupe pour une dépense */
    if(!S.multi){S.gazettes.push(num);if(S.gazettes.length>14)S.gazettes.shift()}});
  const commune=S.multi?avecInvites(S,()=>communeCoupe(S,cup,jj,cache)):null;
  /* le marché de la semaine reste ouvert tel quel : pas d'arrivages en plus, ni pour les offres privées, ni pour le chineur */
  if(S.multi)S.marche=marcheCommun(S);
  preparerJournee(S);if(S.multi)preparerPrets(S);
  H.forEach(T=>rangerAttente(S,T));H.forEach(T=>{const g=G(S,T);if(g.entrMode==='repos')g.entrMode='conseil';entrSelonMode(S,T)});
  return S.multi?{par:nums,commune}:nums[H[0].id]}
