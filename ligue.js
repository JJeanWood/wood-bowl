'use strict';
/* ================= WOOD BOWL · LIGUE ENTRE AMIS =================
   Ce fichier s'ajoute au moteur (moteur.js, legendes.js, carriere.js, gazette.js, gazette2.js) : il ne sert qu'en ligue.
   Le serveur est le seul à s'en servir pour faire avancer la partie ; l'appli s'en sert pour vérifier un ordre avant de l'envoyer.

   Vie d'une ligue :
     nouvelleLigue(cfg)                 -> phase « draft », vivier commun, même budget pour tous
     depouillerDraft(S,mises)           -> 1er tour, puis 2e tour court, puis la saison démarre
     depouillerMercato(S,mises)         -> clôture du marché commun avant chaque match
     jouerJournee(S,ordres)             -> (dans moteur.js) joue la journée pour tout le monde
     nouvelleSaison(S)                  -> (dans moteur.js) après l'intersaison
   Entre-temps : appliquerAction(S,T,action) pour la gestion (stade, staff, sponsor…), appliquerEchange(S,e) entre amis.
   Une mise : {club: index du club, joueur: id du joueur, montant: po}. */

/* LABO (13/12, idée de Juju) : 250 po pour la draft, et une réserve de 20 po qu'on ne peut pas miser (le club ne finit jamais la draft à sec) */
const BUDGET_DRAFT=250,RESERVE_DRAFT=20,VIVIER_PAR_CLUB=12,EFFECTIF_MIN_DRAFT=6,SEUIL_JEUNE=6;
const REGLAGES_LIGUE={budget:BUDGET_DRAFT,reserve:RESERVE_DRAFT /* 15/12 : réserve de draft passée dans l'appli (250 po à miser + 20 po gardés) */,vivierParClub:VIVIER_PAR_CLUB,allerSimple:false,legendes:true,caissesVisibles:false,
  /* LABO 10/10 (tour 2) : sparring = fair-play (consigne normale, coups retenus, sans ciblage), départ un tout petit cran en dessous (−2…+2),
     renfort d'été à 3 points sous la moyenne des amis (labo10/moteur2.md). Avant (tour 1) : Prudent et −5…0, l'ordinateur ne gagnait plus que 11 à 17 %.
     Ancienne note : pour une NOUVELLE ligue, les clubs de l'ordinateur sont des « sparring-partners » : fair-play (Prudent, sans ciblage)
     et un peu moins forts au départ. Mesuré (labo10/mesure_ia.js, 30 ligues de 8) : un ami blessé 0,61 fois par match face à l'ordinateur → 0,25 ;
     l'ordinateur gagne 34 % de ses matchs contre les amis en saison 1 → 27 %. Une ligue déjà lancée garde ses réglages. */
  iaFairplay:true,iaDouce:true};

/* le tiroir de gestion d'un club humain (en solo, tout cela est rangé directement dans S) */
function nouvelleGestion(){
  return{missions:{},choix:{consigne:'normal',pot:false,marque:null,tactique:'equilibre'},sponsor:null,offresSponsor:offresSponsor(),candidats:candidatsStaff(),
    inter:null,rapport:null,evt:null,histOr:[],deuils:[],dep:0,auto:0};
}

/* ---------- Création ---------- */
/* cfg = {nom, taille (4, 6, 8 ou 10 ; facultatif), reglages, clubs:[{nom, court, couleur, peuple, pseudo}]}
   Les places que les amis n'occupent pas sont prises par l'ordinateur (toujours un nombre pair de clubs, 4 au minimum ; 30/12 : 6 avant). */
function nouvelleLigue(cfg){
  cfg=cfg||{};const clubs=cfg.clubs||[];const nH=clubs.length;
  NOMS_RECENTS.length=0; /* une nouvelle ligue ne dépend pas des parties créées avant dans le même programme */
  if(nH<1||nH>10)throw new Error('Une ligue compte de 1 à 10 clubs humains.');
  let n=Math.max(4,nH,cfg.taille||0);if(n%2)n++;n=Math.min(10,n);
  const reg=Object.assign({},REGLAGES_LIGUE,cfg.reglages||{});
  const S={v:3,maitV2:1,autoV1:1,varV1:1,pmV1:1,brasV1:1,multi:true,nom:cfg.nom||'Ligue des copains',nextId:1,saison:1,jour:0,fini:false,phase:'draft',teams:[],marche:[],morts:[],fame:[],vus:[],opts:{},
    reglages:reg,div:4,divMax:4,calendrier:[],coupe:null,draft:null,mercato:null,capLT:1}; /* capLT : ligue créée avec le cap à long terme (19/12) */
  S._noms=new Set();courant(S);
  const pris=new Set();
  const unique=nom=>{let x=String(nom||'Club').trim().slice(0,28)||'Club',k=2;const b=x;while(pris.has(x.toLowerCase()))x=b+' '+(k++);pris.add(x.toLowerCase());return x};
  CLUBS_IA.forEach(c=>pris.add(c.court.toLowerCase()));
  clubs.forEach((c,i)=>{
    const nom=unique(c.nom);
    const T={id:i,humain:true,nom,court:c.court?String(c.court).slice(0,16):nom,couleur:c.couleur||'#2f5fa8',peuple:RACES[c.peuple]?c.peuple:'humain',pseudo:c.pseudo||'',
      or:reg.budget+(reg.reserve||0),pop:35,joueurs:[],dernier:'',staff:{},liste:[],gest:nouvelleGestion()};
    remiseAZero(T);S.teams.push(T);
  });
  /* LABO : le vestiaire. Un ami qui vient avec un club rangé le retrouve tel quel (sauf la caisse, la même pour tous) et ne passe pas par la draft. */
  if(reg.depart==='vestiaire')clubs.forEach((c,i)=>{if(c.copie&&c.copie.joueurs)installerCopie(S,S.teams[i],c.copie,reg)});
  const nNeufs=humains(S).filter(T=>!T.vestiaire).length;
  const modeles=[0,1,2,3,4].sort(()=>R()-.5);
  for(let i=nH;i<n;i++){
    const arch=modeles[(i-nH)%5],c=CLUBS_IA[arch];
    const T={id:i,humain:false,arch,nom:c.nom,court:c.court,couleur:c.couleur,ia:c.ia,rep:c.rep,or:0,pop:40,joueurs:[],dernier:'',staff:staffIA(),liste:[]};
    /* un peu plus forts qu'en solo : en face, les amis ont choisi leurs joueurs à la draft */
    racesDepart(c).forEach((r,k)=>T.joueurs.push(nouveauJoueur(S,r,(reg.iaDouce?ri(-7,-2):ri(0,5))+ECHELLE_K.depart,{poste:POSTES_DEPART[k]}))); /* 17/12 : 10 joueurs (6 + un banc de 4) */ /* LABO 10/10 : sparring-partners un cran en dessous */
    remiseAZero(T);S.teams.push(T);
  }
  S.teams.forEach(T=>{if(!estH(T)){varierTetes(T);choisirTitulaires(T)}});
  if(!nNeufs){S.draft=null;demarrerSaison(S);return S} /* tout le monde vient avec son club : la saison commence directement par un mercato */
  S.draft={tour:1,vivier:vivierDraft(S,nNeufs,reg.vivierParClub),ventes:[]};
  return S;
}

/* ---------- Draft d'ouverture ---------- */
/* prix plancher d'un joueur aux enchères : celui qui est seul à miser paie ce prix */
const plancherDe=p=>p.vente?p.vente.prix /* 18/12 : un joueur mis en vente par un club : son prix de départ */:p.gratuit?0:Math.max(1,Math.round(valeur(p)*.5*PRIX_MARCHE*coefPrix(p)*(p.leg?1.6:1))); /* LABO (15/12) : -20 % */
/* vivier commun : environ 12 joueurs par club humain, assez de monde à chaque poste, peuples mélangés, aucune légende */
function vivierDraft(S,nH,parClub){
  const gabarit=['Cogneur','Coureur','Passeur','Cogneur','Coureur','Cogneur','Coureur','Passeur','Cogneur','Coureur','Passeur',null];
  const compte={};RACE_IDS.forEach(r=>compte[r]=0);const out=[];
  for(let c=0;c<nH;c++)for(let k=0;k<parClub;k++){
    const poste=gabarit[k%gabarit.length]||(R()<.85&&!TROISQ_EN_PAUSE?TQ:pick(POSTE_IDS.filter(x=>x!==TQ))); /* 17/12 : la 12e place du gabarit, le plus souvent un trois-quarts */
    const race=wpick(RACE_IDS,r=>(affDe(r,poste)/(AFF[r][0]+AFF[r][1]+AFF[r][2]))/(1+compte[r]));compte[race]++;
    const p=nouveauJoueur(S,race,ri(-5,6)+ECHELLE_K.depart,{poste,jeune:R()<.2}); /* 19/12 : une ligue neuve part vers 50 (ECHELLE_K.depart) */
    p.plancher=plancherDe(p);out.push(p);
  }
  return out;
}

/* Une mise est-elle recevable ? Renvoie null si oui, sinon la raison (pour l'afficher au joueur avant l'envoi). */
function miseValide(S,T,joueurId,montant){
  const lot=S.phase==='draft'?(S.draft&&S.draft.vivier)||[]:S.marche||[];
  const p=lot.find(x=>x.id===joueurId);
  if(!T||!estH(T))return'Club inconnu.';
  if(!p)return'Ce joueur n\'est plus proposé.';
  if(p.vente&&T&&p.vente.club===T.id)return'C\'est votre joueur : vous ne pouvez pas miser sur lui (retirez-le de la vente si vous voulez le garder).';
  if(!Number.isInteger(montant)||montant<0)return'La mise doit être un nombre entier de po.';
  if(montant<plancherDe(p))return'Mise minimale pour ce joueur : '+plancherDe(p)+' po.';
  if(montant>T.or)return'Vous ne pouvez pas miser plus que votre caisse ('+T.or+' po).';
  if(S.phase==='draft'&&T.vestiaire)return'Vous venez avec votre club du vestiaire : la draft est réservée aux nouveaux clubs. Vous recruterez au mercato.';
  if(S.phase==='draft'?effectifPlein(T,p):!peutRecruter(S,T,p))return S.phase==='draft'?'Effectif complet ('+MAX_EFFECTIF+' places) : libérez une place d\'abord.':MSG_ATTENTE;
  if(S.phase!=='draft'&&huissiers(S,T))return'Les huissiers bloquent vos recrutements.';
  return null;
}

/* Dépouillement d'enchères secrètes.
   - On attribue d'abord le joueur le plus disputé (la plus haute mise), puis le suivant, etc.
   - Une mise ne compte que si, à ce moment-là, le club a encore la somme en caisse et une place dans l'effectif.
   - Le gagnant paie la 2e meilleure offre + 1 po (jamais plus que sa propre mise) ; s'il est seul, le prix plancher.
   - Égalité : la Lanterne rouge de la saison passée (jusqu'à la 1re journée), puis le club qui a le moins dépensé, puis tirage au sort. */
/* la réserve ne compte que pendant la draft (les vieilles ligues, sans réglage, n'en ont pas) */
const reserveDraft=S=>S&&S.phase==='draft'&&S.reglages&&S.reglages.reserve>0?S.reglages.reserve:0;
function depouiller(S,lot,mises){
  const offres={};
  (mises||[]).forEach(m=>{
    if(!m)return;const T=S.teams[m.club],p=lot.find(x=>x.id===m.joueur),montant=Math.floor(Number(m.montant));
    if(!T||!estH(T)||!p||!(montant>=plancherDe(p)))return;
    if(p.vente&&p.vente.club===T.id)return; /* 18/12 : pas de mise sur son propre joueur */
    (offres[p.id]||(offres[p.id]={}))[T.id]=montant; /* une seule mise par club et par joueur : la dernière reçue */
  });
  const restants=lot.slice(),ventes=[];
  const valables=p=>Object.entries(offres[p.id]||{}).map(([id,montant])=>({T:S.teams[+id],montant}))
    .filter(o=>o.T.or-reserveDraft(S)>=o.montant&&(S.phase==='draft'?!effectifPlein(o.T,p):peutRecruter(S,o.T,p))&&(S.phase==='draft'||!huissiers(S,o.T)));
  for(;;){
    let best=null;
    restants.forEach(p=>{const v=valables(p);if(!v.length)return;const top=Math.max(...v.map(o=>o.montant));
      if(!best||top>best.top||(top===best.top&&(valeur(p)>valeur(best.p)||(valeur(p)===valeur(best.p)&&p.id<best.p.id))))best={p,v,top}});
    if(!best)break;
    const p=best.p;
    const ordre=best.v.map(o=>Object.assign(o,{dep:G(S,o.T).dep||0,sort:R()})).sort((a,b)=>b.montant-a.montant||(prioLanterne(S,b.T)-prioLanterne(S,a.T))||a.dep-b.dep||a.sort-b.sort); /* LABO : la Lanterne rouge passe devant aux égalités */
    const g=ordre[0],second=ordre[1]||null;
    if(p.vente){ /* 18/12 : un joueur mis en vente par un club ami */
      const V=S.teams[p.vente.club],vrai=V&&V.joueurs.find(x=>x.id===p.id&&x.enVente&&!x.mort);restants.splice(restants.indexOf(p),1);
      if(!vrai||V.joueurs.filter(x=>!x.mort).length-1<MIN_EFFECTIF)continue;
      const prix=Math.max(p.vente.prix,Math.min(g.montant,second?second.montant+1:p.vente.prix));const T=g.T;G(S,T).dep=(G(S,T).dep||0)+prix;
      const r=conclureVente(S,V,T,vrai,prix);
      ventes.push({id:vrai.id,nom:vrai.nom,race:vrai.race,poste:vrai.poste,tete:vrai.tete,club:T.id,clubNom:T.court,prix,mise:g.montant,nb:ordre.length,attente:G(S,T).attente===vrai,second:second?{club:second.T.id,clubNom:second.T.court}:null,vendeur:V.id,vendeurNom:V.court,net:r.net});
      continue}
    let prix=Math.min(g.montant,second?second.montant+1:plancherDe(p));
    const remise=kk(g.T,'chin','remise');if(remise&&prix>1)prix=Math.max(1,Math.round(prix*(1-remise/100)));
    if(p.mortVivant&&p.mvOrigine===g.T.id&&prix>1)prix=Math.max(1,Math.round(prix*(1-NECRO.rabais))); /* 18/12 : le rabais de l'ancien club */
    const T=g.T;T.or-=prix;G(S,T).dep=(G(S,T).dep||0)+prix;
    delete p.vuPar;delete p.plancher;delete p.vu;delete p.coeur;p.titulaire=false;p.entr='repos';if(!p.gratuit)p.sal=salaire(p);
    arriver(p,prix);const ou=S.phase==='draft'?(T.joueurs.push(p),varierTetes(T,p),'equipe'):recruter(S,T,p);
    restants.splice(restants.indexOf(p),1);
    ventes.push({id:p.id,nom:p.nom,race:p.race,poste:p.poste,tete:p.tete,club:T.id,clubNom:T.court,prix,mise:g.montant,nb:ordre.length,attente:ou==='attente',second:second?{club:second.T.id,clubNom:second.T.court}:null});
  }
  return{ventes,invendus:restants.map(p=>p.id)};
}

/* Pilote automatique de la draft : un club humain qui n'a rien misé à la clôture d'un tour mise comme le conseiller de draft
   (les postes qui manquent d'abord, les meilleurs joueurs abordables, un peu au-dessus du prix plancher, en gardant de quoi payer les salaires).
   Sans hasard : la draft reste rejouable à l'identique. Renvoie la liste des clubs concernés. */
let r0auto=[];
function misesAuto(S,D,mises){const out=[];
  humains(S).forEach(T=>{if(T.vestiaire||mises.some(m=>m&&m.club===T.id)||String(G(S,T).valide||'').startsWith('draft-'+D.tour+'-'))return;out.push(T.id); /* « j'ai fini » sans miser : on respecte ce choix */
    const vise={Cogneur:3,Coureur:2,Passeur:1};T.joueurs.forEach(p=>{if(vise[p.poste])vise[p.poste]--});
    const cible=D.tour===1?8:EFFECTIF_MIN_DRAFT,max=T.or-Math.max(35,reserveDraft(S));let place=Math.max(0,Math.ceil(cible-effPlaces(T)))+(D.tour===1?3:1),budget=Math.round(max*1.7); /* une mise ne compte que s'il reste la somme en caisse : on vise un peu plus large */
    const lot=D.vivier.slice().sort((a,b)=>valeur(b)-valeur(a)||a.id-b.id),pris=new Set();
    const miser=p=>{const m=Math.min(max,budget,Math.round(plancherDe(p)*(D.tour===1?1.3:1)));if(m<plancherDe(p))return false;mises.push({club:T.id,joueur:p.id,montant:m});pris.add(p.id);budget-=m;place--;return true};
    Object.keys(vise).forEach(po=>{for(const p of lot){if(vise[po]<=0||place<=0)break;if(p.poste===po&&!pris.has(p.id)&&miser(p))vise[po]--}});
    for(const p of lot){if(place<=0)break;if(!pris.has(p.id)&&p.poste!=='Pilier')miser(p)}
  });
  return out}
/* Clôture d'un tour de draft. Après le 2e tour : les clubs trop courts reçoivent des jeunes du pays, puis la saison démarre. */
function depouillerDraft(S,mises){
  if(S.phase!=='draft'||!S.draft)return null;
  courant(S);const D=S.draft;
  mises=(mises||[]).filter(m=>!(m&&S.teams[m.club]&&S.teams[m.club].vestiaire));r0auto=misesAuto(S,D,mises);
  const r=depouiller(S,D.vivier,mises);r.tour=D.tour;r.auto=r0auto;
  r0auto.forEach(id=>{const T=S.teams[id];const n=r.ventes.filter(v=>v.club===id).length;
    echo(G(S,T),'Draft, '+(D.tour===1?'premier':'deuxième')+' tour : vous n\'aviez rien misé, le pilote automatique a misé pour vous'+(n?' et recruté '+n+' joueur'+(n>1?'s':''):'')+'. Vous pourrez renforcer l\'équipe au mercato.')});
  D.vivier=D.vivier.filter(p=>r.invendus.includes(p.id));
  D.ventes=D.ventes.concat(r.ventes.map(v=>({id:v.id,nom:v.nom,club:v.club,prix:v.prix,tour:D.tour})));
  if(D.tour===1){D.tour=2;r.fin=false;return r}
  r.jeunes=[];
  humains(S).forEach(T=>{
    let garde=0;
    while((effPlaces(T)<EFFECTIF_MIN_DRAFT||postesManquants(T).length)&&!effectifPlein(T)&&garde++<8){
      const y=jeuneDuPays(S,T.peuple);const manque=postesManquants(T);if(manque.length)y.poste=manque[0];
      delete y.gratuit;y.titulaire=false;arriver(y,0);T.joueurs.push(y);varierTetes(T,y);r.jeunes.push({id:y.id,nom:y.nom,club:T.id});
    }
  });
  demarrerSaison(S);r.fin=true;return r;
}
function demarrerSaison(S){
  S.phase='saison';S.jour=0;S.fini=false;S.draft=null;
  S.calendrier=calendrierSaison(S);
  humains(S).forEach(T=>{G(S,T).dep=0;choisirTitulaires(T);T.joueurs.forEach(p=>{p.entr=conseilEntr(p)})});
  nouvelleCoupe(S);
  S.marche=marcheCommun(S);renouvelerPrives(S);
  delete S._noms;
  preparerJournee(S);preparerPrets(S);
}

/* ---------- Marché commun ---------- */
/* Chaque club voit les notes à travers son propre chineur (p.vuPar[id du club]) ; les vraies notes ne sortent pas du serveur. */
/* LABO : les offres privées de chaque club. Leur nombre dépend du chineur et de l'attractivité du club.
   Achat immédiat, au prix affiché : pas d'enchère, personne d'autre ne les voit. */
/* LABO (15/12, Juju) : 3 offres sans chineur, 4 Médiocre, 5 Correct, 6 Bon, 7 Excellent, 8 Légendaire (plus l'attractivité) */
const nbPrives=(S,T)=>3+Math.max(0,niv(T,'chin')+1)+attractivite(S,T).palier+(medailleDe(S,T)==='or'?1:0)+(petitAFaim(S,T)?1:0); /* 15/12 : +1 pour la médaille d'or de la Semaine du Gourdin */
const prixPrive=(T,p,S)=>Math.max(5,Math.round(valeur(p)*1.15*PRIX_MARCHE*coefPrix(p)*(1-kk(T,'chin','remise')/100)*(S&&petitAFaim(S,T)?PETIT_REMISE:1)));
/* LABO (15/12, Juju) : le marché suit le niveau de la ligue. Référence : la note moyenne au poste des joueurs des clubs humains (tout l'effectif).
   Un joueur du marché sans bonus vaut en moyenne MARCHE_BASE au poste : le bonus comble l'écart, pour que la plupart des joueurs proposés
   soient autour du niveau moyen de vos effectifs (jamais en dessous du marché d'avant). */
const MARCHE_BASE=55;
const PEPITE=.25;
function refLigue(S){const H=humains(S);if(!H.length)return 0;let s=0,n=0;H.forEach(T=>T.joueurs.forEach(p=>{if(p.mort||p.temp||p.race==='rat'||p.leg)return;s+=notePoste(p);n++}));return n?s/n:0}
/* 15/12 (Juju) : le marché se règle POSTE PAR POSTE, 5 points sous la moyenne de la ligue à ce poste (tout l'effectif des amis ;
   moins de 3 joueurs à un poste : la moyenne générale). NOTE_MARCHE : note moyenne au poste d'un joueur créé avec un bonus de 0, 5, 10, 15, 20
   (3 000 tirages par case, /tmp/mkt/base2.js) : à remesurer si la création des joueurs change. Le bonus reste entre 0 et 20. */
const ECART_MARCHE=5,NOTE_MARCHE={Cogneur:[53.4,58.1,62.9,67.4,71.8],Coureur:[59.2,64.6,69.3,74.1,77.9],Passeur:[54.5,59.5,64.4,69.4,74.1],Pilier:[61.5,65.1,68.1,70.5,72.7],'Trois-quarts':[51.4,56.3,61.6,66.4,71.2]}; /* 17/12 : le trois-quarts (3 000 tirages par case) */
function refPostes(S){const r={tous:{s:0,n:0}};humains(S).forEach(T=>T.joueurs.forEach(p=>{if(p.mort||p.temp||p.race==='rat'||p.leg)return;const x=notePoste(p);r.tous.s+=x;r.tous.n++;const o=r[p.poste]||(r[p.poste]={s:0,n:0});o.s+=x;o.n++}));return r}
function refPoste(S,poste,R0){R0=R0||refPostes(S);const o=R0[poste];return o&&o.n>=3?o.s/o.n:(R0.tous.n?R0.tous.s/R0.tous.n:0)}
function bonusPourNote(poste,cible){const t=NOTE_MARCHE[poste];if(!t)return Math.round(cible-MARCHE_BASE);if(cible<=t[0])return Math.round(cible-t[0]); /* 19/12 : sous le bonus 0, un point de bonus ≈ un point de note */
  for(let i=1;i<t.length;i++)if(cible<=t[i])return Math.round(5*(i-1)+5*(cible-t[i-1])/(t[i]-t[i-1]));return 20}
/* ---------- 18/12 (MAJ inter saison 1-2, décision de Juju) : LE MERCATO CONTRE LE POWER CREEP ----------
   « On doit garder ses joueurs et s'y attacher ; il ne faut pas que ce soit tout le temps des joueurs meilleurs que ce qu'on a. »
   - En ligue, plus de marché commun à chaque journée (réglable par le commissaire : reglages.marcheQuotidien, non par défaut).
     Toute la saison : les offres privées et le chineur (même rythme, une fournée par journée).
   - Un GRAND MERCATO à la mi-saison (après la journée reglages.jourGM, par défaut la moitié du calendrier) : une fenêtre de reglages.joursGM jours
     (3 par défaut, serveur : planifier), beaucoup plus de joueurs (2 par club + 4, 12 à 20), enchères à l'aveugle, les joueurs mis en vente, les morts-vivants,
     les échanges entre amis mis en avant ; une pépite (cadre or) 6 fois sur 10, une 2e 1 fois sur 5 ; une légende 15 % du temps.
   - L'intersaison garde son mercato (et la draft des espoirs).
   - Le NIVEAU des joueurs proposés (marché, offres privées, chineur) ne suit plus la moyenne de la ligue : il est ANCRÉ (S.refMarche) sur la moyenne
     au poste des amis la première fois que le marché est fixé après la draft, puis monte selon ECHELLE_K (moteur.js, 19/12 : montée douce jusqu'à un plafond). */
const MERCATO_K={joursGM:3,pepGM:[.6,.2],pepInter:.5,legGM:.15};
const marcheQuotidien=S=>!!(S&&S.reglages&&S.reglages.marcheQuotidien);
function jourGrandMercato(S){const n=(S.calendrier||[]).length;const j=S.reglages&&+S.reglages.jourGM;return clamp(Number.isInteger(j)&&j>0?j:Math.floor(n/2),1,Math.max(1,n-1))}
const estGrandMercato=S=>!!(S&&S.multi&&S.phase==='saison'&&!S.fini&&!S.po&&!jourCoupe(S)&&(S.jour||0)===jourGrandMercato(S)); /* 27/12 : si un tour de coupe tombe là, le grand mercato ouvre juste après, jamais deux fois */
/* 'grand' | 'inter' | 'quotidien' | null (marché fermé) */
function fenetreMercato(S){if(S.phase==='inter')return'inter';if(estGrandMercato(S))return'grand';return marcheQuotidien(S)?'quotidien':null}
function ancreMarche(S){if(S.refMarche)return S.refMarche;const R0=refPostes(S);if(!R0.tous.n)return null;const A={s:S.saison||1},d=S.capLT?ECHELLE_K.ancre:0; /* 19/12 : une ligue neuve (S.capLT) ancre son échelle ECHELLE_K.ancre points sous la moyenne des amis ; une ligue déjà commencée, sur sa moyenne */
  POSTE_IDS.forEach(po=>{A[po]=Math.round((refPoste(S,po,R0)+d)*10)/10});A.tous=Math.round((R0.tous.s/R0.tous.n+d)*10)/10;return(S.refMarche=A)}
function refMarchePoste(S,poste){const A=ancreMarche(S);if(!A)return 0;return(A[poste]||A.tous)+monteeEchelle(A.tous,(S.saison||1)-A.s)} /* 19/12 (cap à long terme) : la montée de l'échelle ancrée (ECHELLE_K, moteur.js) remplace les +1,5 par saison sans fin */
function bonusLigue(S,poste,R0){if(!S.multi||S.phase==='draft')return 0;const ref=refMarchePoste(S,poste);if(!ref)return 0;return clamp(bonusPourNote(poste,ref-ECART_MARCHE),-20,20)} /* 19/12 : une ligue neuve démarre vers 50 : le marché peut descendre sous le bonus 0 */
/* 18/12 (MAJ inter saison 1-2, étape 7) : LE CHINEUR REVU. Avant, ses offres étaient sous le niveau de la ligue et 15 % plus chères que le marché :
   aucune bonne affaire (mesure : labo10/chineur.md). Désormais, chaque trouvaille a un PROFIL, tiré selon le niveau du chineur (CHINE_K.poids) :
   - « normal » : au niveau de la ligue à ce poste (refPoste), au prix de ce que le chineur en voit ;
   - « bonne affaire » : un peu au-dessus, et sous-coté (prix × CHINE_K.rabais) ;
   - « prometteur » : 19-23 ans, un peu en dessous, beaucoup de marge ;
   - « pépite cachée » : 18-21 ans, notes modestes, très gros potentiel que le chineur SOUS-ESTIME (son prix aussi) ;
   - « flop » : le chineur s'est fait avoir : notes réelles bien plus basses que ce qu'il voit (faux cadre voulu), prix sur ce qu'il croit voir.
   Le prix suit TOUJOURS ce que le chineur voit (notes et potentiel estimés). Plus il est bon : plus de bonnes affaires et de pépites, moins de flops,
   et une fourchette d'estimation plus étroite (fourchetteChine, affichée sur la carte). */
const CHINE_K={poids:{bonne:[.12,.16,.20,.24,.28,.32],pepite:[.05,.06,.07,.09,.10,.12],prometteur:[.10,.11,.12,.13,.14,.15],flop:[.30,.24,.19,.14,.09,.05]},rabais:.7,prix:1.05,niv:.6};
function profilChine(T){const i=Math.max(0,niv(T,'chin')+1),P=CHINE_K.poids;const r=R();let a=0;for(const k of['bonne','pepite','prometteur','flop']){a+=P[k][i];if(r<a)return k}return'normal'}
/* la fourchette affichée : note au poste estimée ± l'incertitude du chineur */
function fourchetteChine(T,p){const b=Math.round(kk(T,'chin','bruit')*.6);const e=p.vu?notePoste(p,p.vu):notePoste(p);return[Math.max(10,e-b),Math.min(99,e+b)]}
function offrePrivee(S,T,vise,an){const b=kk(T,'chin','bruit');const po=vise?an.poste:posteAuHasard() /* le poste d'abord : le niveau visé en dépend */;
  const pr=profilChine(T),nv=Math.max(0,niv(T,'chin'));const ref=S.multi&&S.phase!=='draft'?refMarchePoste(S,po):0; /* 18/12 : niveau ancré, plus la moyenne du moment */
  const cible={normal:ri(-3,2),bonne:ri(-1,4),prometteur:-3,pepite:-6,flop:-8}[pr]+Math.round(nv*CHINE_K.niv)+(vise&&an.niv>1?4:0);
  const bonus=ref?bonusPourNote(po,ref+cible):ri(-3,2)+divDe(S).marche+Math.max(0,nv);
  const jeune=pr==='pepite'||pr==='prometteur'||R()<.25;
  const p=nouveauJoueur(S,pick(RACE_IDS),bonus,{poste:po,jeune});if(vise)p.annonce=true;
  if(pr==='pepite'){p.age=ri(18,21);visageJeune(S,p);poserPlafonds(p,margeTiree(p,{jeune:true})+16)}else if(pr==='prometteur'){p.age=ri(19,23);visageJeune(S,p);poserPlafonds(p,margeTiree(p,{jeune:true})+8)}
  const v={};STATS.forEach(k=>{v[k]=clamp(p[k]+ri(-b,b)+(pr==='flop'?ri(5,9):0),10,99)});v.m=Math.max(0,marge(p)+ri(-Math.ceil(b/2),Math.ceil(b/2))-(pr==='pepite'?ri(10,16):0));p.vu=v;
  /* le prix : ce que le chineur croit voir */
  const vue=Object.assign({},p,{f:v.f,v:v.v,t:v.t,cap:Object.assign({},p.cap)});STATS.forEach(k=>{vue.cap[k]=Math.min(99,v[k]+Math.round(v.m))});
  p.prixP=Math.max(5,Math.round(prixPrive(T,vue,S)/1.15*CHINE_K.prix*(pr==='bonne'?CHINE_K.rabais:1)));p.profilChine=pr;
  return p}
function marchePrive(S,T){
  const g=G(S,T),an=g.annonce;delete g.annonce;
  const n=nbPrives(S,T)+(an?1:0);const out=[];const foire=foireOuverte(S)?(g.marcheP||[]).filter(p=>p.foire):[]; /* 19/12 : les offres de la foire restent jusqu'à sa fermeture */
  for(let i=0;i<n;i++){const vise=an&&i<2&&R()<(an.niv>1?.95:.75);out.push(offrePrivee(S,T,vise,an))}
  /* LABO (07/12) : une légende peut frapper à la porte d'un seul club, en offre privée (pas d'enchère : les plus riches ne les raflent pas toutes).
     Pas avant la mi-saison de la première année. Chance de base 2,5 % par journée et par club ; ×1,5 pour un club de la moitié basse du classement ;
     divisée par deux pour chaque légende déjà au club (sans compter les légendes des amis). Prix fixe (sa valeur, +10 %), notes sûres. */
  {const tard=S.saison>1||S.phase==='inter'||S.jour>=Math.ceil((S.calendrier||[]).length/2);
    if(S.reglages&&S.reglages.legendes!==false&&tard){const nL=T.joueurs.filter(q=>q.leg&&!q.mort&&!q.ami).length /* les légendes des amis (ajoutées par le commissaire) ne comptent pas */,bas=rangDe(S,T.id)>S.teams.length/2;
      const ch=LEG_PRIVEE*(bas?1.5:1)/Math.pow(2,nL);if(R()<ch){const L=tirerLegende(S);if(L){L.prixP=Math.max(20,Math.round(valeur(L)*1.1));const v={};STATS.forEach(k=>{v[k]=L[k]});v.m=marge(L);L.vu=v;L.privee=true;out.unshift(L)}}}}
  return foire.concat(out)}
const LEG_PRIVEE=.025;
const ANNONCE_PRIX={1:8,2:20};
function renouvelerPrives(S){humains(S).forEach(T=>{G(S,T).marcheP=marchePrive(S,T)})}
/* 19/12 (Juju) : LA GRANDE FOIRE DE LA RELÈVE. Un mercato de rentrée, UNE fois, pour une ligue déjà commencée (pas une ligue neuve : S.capLT)
   à l'intersaison 1 → 2 (ou au tout début de la saison 2 si la mise à jour passe après) : chaque ami distancé par le club le plus fort reçoit
   des offres privées de joueurs confirmés (78-86) à ses postes les plus faibles, à des prix tenables avec SA caisse (jamais plus que le prix normal).
   Plus l'écart est grand, plus il y a d'offres. Le club de tête n'en reçoit aucune. Il faut payer et choisir : pas un cadeau.
   Les offres restent ouvertes pendant l'intersaison et les FOIRE_K.jours premières journées. Mesures : labo10/courbe_juju.md. */
const FOIRE_K={seuil:2,parEcart:1.8,min:2,max:6,notes:[78,86],vise:[-1,3],reste:40,achats:.6,prixMin:8,prixMax:.9,jours:3};
const meilleurs6=T=>{const L=T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!p.krom).map(p=>notePoste(p)).sort((a,b)=>b-a).slice(0,6);return L.length?L.reduce((a,b)=>a+b,0)/L.length:0};
const foireOuverte=S=>!!(S&&S.foire&&(S.phase==='inter'||(S.saison===S.foire.s&&(S.jour||0)<FOIRE_K.jours)));
function foireRentree(S){if(!S||!S.multi||S.capLT||S.foire)return null;
  const avant=S.phase==='inter'&&S.saison===1,debut=S.phase==='saison'&&S.saison===2&&!(S.jour>0);if(!avant&&!debut)return null;
  const H=humains(S);if(H.length<2)return null;const niv=H.map(T=>({T,m:meilleurs6(T)})).sort((a,b)=>b.m-a.m);const tete=niv[0].m;
  S.foire={s:avant?2:S.saison,tete:Math.round(tete*10)/10,clubs:{}};
  niv.forEach(({T,m},rang)=>{const ecart=tete-m;if(rang===0||ecart<FOIRE_K.seuil)return;
    const n=clamp(Math.round(ecart/FOIRE_K.parEcart)+1,FOIRE_K.min,FOIRE_K.max);
    /* les postes les plus faibles parmi ses six meilleurs */
    const six=T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!p.krom).sort((a,b)=>notePoste(b)-notePoste(a)).slice(0,6).sort((a,b)=>notePoste(a)-notePoste(b));
    const budget=Math.max(0,(T.or||0)-FOIRE_K.reste),k=Math.max(1,Math.ceil(n*FOIRE_K.achats));const L=[];
    for(let i=0;i<n;i++){const po=(six[i%Math.max(1,six.length)]||{}).poste||posteAuHasard();
      const cible=clamp(Math.round(tete+ri(FOIRE_K.vise[0],FOIRE_K.vise[1])),FOIRE_K.notes[0],FOIRE_K.notes[1]);
      const p=nouveauJoueur(S,po==='Pilier'?'mastodonte':pick(RACE_IDS.filter(r=>RACES[r]&&!['mastodonte','chaos'].includes(r))),bonusPourNote(po,cible),{poste:po});
      p.age=ri(22,28);calerNote(p,cible);poserPlafonds(p,margeTiree(p));p.sal=salaire(p);
      const normal=prixPrive(T,p,S);p.prixP=Math.max(FOIRE_K.prixMin,Math.min(Math.round(normal*FOIRE_K.prixMax),Math.round(budget/k*(.9+.2*R()))));
      const v={};STATS.forEach(x=>{v[x]=p[x]});v.m=marge(p);p.vu=v;p.foire=S.foire.s;L.push(p)}
    const g=G(S,T);g.marcheP=L.concat((g.marcheP||[]).filter(p=>!p.foire));S.foire.clubs[T.id]=L.length;
    (g.lignesGaz=g.lignesGaz||[]).push('LA GRANDE FOIRE DE LA RELÈVE : les maquignons du Wood Bowl ont planté leurs tréteaux devant votre stade. '+L.length+' joueurs confirmés (entre '+Math.min(...L.map(p=>notePoste(p)))+' et '+Math.max(...L.map(p=>notePoste(p)))+' au poste) vous attendent dans vos offres privées, à des prix pensés pour votre caisse. Ils ne repasseront pas : la foire plie bagage après la '+FOIRE_K.jours+'e journée.')});
  const nb=Object.keys(S.foire.clubs).length;
  if(nb&&typeof ligueNews==='function')ligueNews(S,'LA GRANDE FOIRE DE LA RELÈVE s\'installe pour la rentrée : '+nb+' club'+(nb>1?'s':'')+' reçoi'+(nb>1?'vent':'t')+' des offres de joueurs confirmés pour revenir au niveau de la tête. Une seule fois, et seulement jusqu\'à la '+FOIRE_K.jours+'e journée.');
  return S.foire}
/* 18/12 : l'annonce d'un joueur mis en vente : une copie pour le marché (le vrai joueur reste dans son club jusqu'au dépouillement) */
function annonceVente(S,T,p){const q=JSON.parse(JSON.stringify(p));['enVente','offreV','titulaire','auBanc','reserve','entr','gain','tj','impat','depart'].forEach(k=>delete q[k]);
  q.vente={club:T.id,clubNom:T.court,prix:p.enVente.prix};q.plancher=p.enVente.prix;q.vuPar={};
  humains(S).forEach(X=>{const b=X.id===T.id?0:kk(X,'chin','bruit');const v={};STATS.forEach(k=>{v[k]=clamp(p[k]+(b?ri(-b,b):0),10,99)});v.m=Math.max(0,marge(p)+(b?ri(-Math.ceil(b/2),Math.ceil(b/2)):0));q.vuPar[X.id]=v});
  return q}
function marcheCommun(S){
  const H=humains(S);const fen=S.phase==='draft'?'quotidien':fenetreMercato(S);
  propEch(S); /* 18/12 : les propositions d'échange périmées s'effacent */
  if(fen==='grand')ligueNews(S,'LE GRAND MERCATO DE MI-SAISON EST OUVERT ! '+clamp(2*H.length+4,12,20)+' joueurs aux enchères, les joueurs mis en vente par les clubs, et le moment idéal pour les échanges entre amis. Les agents ont sorti leurs costumes à paillettes.');
  if(!fen)return[]; /* 18/12 : entre deux grands mercatos, le marché commun est fermé (offres privées et chineur seulement) ; ventes et morts-vivants attendent */
  let n=clamp(H.length+3,6,12);if(fen==='inter')n=Math.min(16,n+Math.ceil(H.length/2));if(fen==='grand')n=clamp(2*H.length+4,12,20);
  const out=[];
  const R0=refPostes(S); /* 15/12 : chaque joueur est réglé 5 points sous le niveau de référence de son poste ; le dernier du lot est un cran au-dessus (18/12 : référence ancrée, refMarchePoste) */
  for(let i=0;i<n;i++){const po=i<POSTE_IDS.length-1?POSTE_IDS[i]:posteAuHasard();out.push(nouveauJoueur(S,pick(RACE_IDS),ri(-3,3)+divDe(S).marche+bonusLigue(S,po,R0)+(i>=n-1?3:0),{poste:po,jeune:R()<.25}))}
  /* 15/12 (Juju) : le marché reste sous votre niveau, mais une vraie pépite passe de temps en temps (18/12 : surtout au grand mercato) */
  const pep=fen==='grand'?MERCATO_K.pepGM:fen==='inter'?[MERCATO_K.pepInter]:[PEPITE];
  pep.forEach((ch,ip)=>{if(S.phase!=='draft'&&(ip>0||!out.some(p=>notePoste(p)>=Math.min(ECHELLE_K.pepiteMax,refMarchePoste(S,'tous')+ECHELLE_K.pepite)))&&R()<ch){const el=refMarchePoste(S,'tous'),vise=Math.round(Math.min(ECHELLE_K.pepiteMax,(el||70)+ECHELLE_K.pepite+(R()<.15?5:0))) /* 19/12 (cap à long terme) : une pépite domine l'échelle ancrée de ECHELLE_K.pepite (parfois +5), jamais au-delà de 85 (jamais mythril) ; avant : toujours 80 */,po=pick(POSTE_IDS.filter(x=>x!==TQ)),b0=bonusPourNote(po,vise)-4 /* calée sur son poste, hors règle des 5 points */;let p=null;for(let k=0;k<12;k++){const q=nouveauJoueur(S,pick(RACE_IDS),Math.max(b0,0)+divDe(S).marche+2*k,{poste:po,jeune:R()<.25});if(notePoste(q)>=vise){p=q;break}p=q}if(p)out.push(p)}});
  /* pas de légende au départ : elles n'apparaissent, rarement, qu'à partir de la mi-saison de la première année */
  const tard=S.saison>1||S.phase==='inter'||S.jour>=Math.ceil((S.calendrier||[]).length/2);
  if(S.reglages&&S.reglages.legendes!==false&&tard&&(R()<(fen==='grand'?MERCATO_K.legGM:.05)||legendeGarantie(S))){const L=tirerLegende(S);if(L)out.push(L)}
  /* 18/12 : les morts-vivants du nécromancien (une copie par mercato ; rabais pour leur ancien club) */
  S.mvAttente=(S.mvAttente||[]).filter(p=>!S.teams.some(X=>X.joueurs.some(q=>q.id===p.id))&&(p.mvTours=(p.mvTours||NECRO.tours)-1)>=0);
  S.mvAttente.forEach(p=>out.push(JSON.parse(JSON.stringify(p))));
  /* 18/12 : les joueurs mis en vente par les clubs amis */
  H.forEach(T=>enVenteDe(T).forEach(p=>{if(!venteImpossible(S,T,p)||p.enVente)out.push(annonceVente(S,T,p))}));
  out.forEach(p=>{
    if(p.vente)return; /* son annonce a déjà ses vues */
    p.plancher=plancherDe(p);p.vuPar={};
    H.forEach(T=>{const b=kk(T,'chin','bruit');const v={};STATS.forEach(k=>{v[k]=clamp(p[k]+ri(-b,b),10,99)});v.m=Math.max(0,marge(p)+ri(-Math.ceil(b/2),Math.ceil(b/2)));p.vuPar[T.id]=v});
  });
  return out;
}
/* Clôture du mercato : dépouillement, puis le centre de formation dépanne les clubs trop courts. Le marché rouvre après le match. */
function depouillerMercato(S,mises){
  if(S.phase!=='saison'&&S.phase!=='inter')return null;
  courant(S);
  mises=(mises||[]).slice();const parB=misesBarnabus(S,mises);
  const r=depouiller(S,S.marche||[],mises);r.jeunes=[];r.barnabus=parB;
  parB.forEach(b=>{const T=S.teams[b.club],gagne=r.ventes.some(v=>v.club===b.club&&v.id===b.joueur);
    carnetBarnabus(G(S,T),'Mercato : j\'ai misé '+b.montant+' po sur '+b.nom+' ('+b.poste.toLowerCase()+')'+(gagne?(b.f?' et elle a signé. Bienvenue à elle !':' et il a signé. Bienvenue à lui !'):', mais un autre club a mis plus.'))});
  humains(S).forEach(T=>{
    if(T.joueurs.filter(p=>!p.mort).length<SEUIL_JEUNE){
      const y=jeuneDuPays(S,T.peuple);const manque=postesManquants(T);if(manque.length)y.poste=manque[0];
      delete y.gratuit;y.titulaire=false;y.entr=conseilEntr(y);arriver(y,0);T.joueurs.push(y);varierTetes(T,y);r.jeunes.push({id:y.id,nom:y.nom,club:T.id});
    }
  });
  S.marche=[];if(S.mvAttente)S.mvAttente=S.mvAttente.filter(p=>!r.ventes.some(v=>v.id===p.id)); /* 18/12 : un mort-vivant vendu ne revient plus */
  S.mercato={saison:S.saison,jour:S.jour,ventes:r.ventes,jeunes:r.jeunes};
  preparerPrets(S);
  return r;
}

/* ---------- Ordres d'avant-match ---------- */
/* Absent : c'est Barnabus Crâne-Fêlé, l'intendant du club, qui s'en occupe. Composition automatique, entraînement conseillé, consigne normale ;
   s'il n'y a pas de kiné, il en embauche un (prix raisonnable) ; au mercato, il recrute si la caisse déborde ou si l'effectif fond.
   Il note tout dans son carnet (g.barnabus) : le joueur le lit à son retour ; le carnet est vidé au premier match qu'il prépare lui-même. Sans hasard. */
function carnetBarnabus(g,t){(g.barnabus=g.barnabus||[]).push(t);if(g.barnabus.length>30)g.barnabus.splice(0,g.barnabus.length-30)}
const prenomJ=p=>String(p.nom||'').split(' ')[0];
/* ---------- 18/12 (MAJ inter saison 1-2) : LE PILOTE AUTOMATIQUE PLUS MALIN ET LES CONSIGNES PERMANENTES ----------
   Pour les amis qui manquent de temps. « Mes consignes permanentes » (écran Match › Plan de jeu, en ligue ; envoyées avec les ordres : o.perm → g.permanentes) :
   un plan par défaut, jusqu'à 3 réponses « si l'adversaire joue souvent X, je joue Y », une consigne par défaut, faire souffler les fatigués ou non.
   L'intendant s'en sert quand l'ami n'a rien réglé pour le match (reprise des derniers réglages comme pilote automatique).
   Le pilote (PILOTE_K.malin) : rapport d'éclaireur = les PILOTE_K.vus derniers plans de l'adversaire (les plus récents comptent plus) ; il choisit le plan
   (de base, ou une signature que ses titulaires permettent) qui les bat ou ne les craint pas ; prudente si plusieurs titulaires sont fatigués ;
   rotation des fatigués et des blessés, réserve et banc respectés (choisirTitulaires) ; aucune dépense hors kiné (et Barnabus au mercato, inchangé).
   Volontairement un peu moins bon qu'un coach attentif : une fois sur 4 (PILOTE_K.hasard) il prend le 2e meilleur plan, et il ne voit que les plans déjà joués. */
const nomPlanP=k=>TACTIQUES[k]?(TACTIQUES[k].court||TACTIQUES[k].nom):String(k);
const PILOTE_K={malin:true,vus:4,hasard:.25,fatigue:60,mait:.6,rep:.15,exe:3}; /* 21/12 : mait, rep : voir meilleurPlan */
const PLANS_BASE=['sol','contre','pressing','aerien','mur','equilibre'];
const couleurPilote=k=>couleurPlan(k)||'equilibre';
function plansVusDe(S,adv,n){return(S.hist||[]).filter(h=>h.d===adv.id||h.e===adv.id).slice(-(n||PILOTE_K.vus)).map(h=>h.o[h.d===adv.id?0:1].t).filter(t=>TACTIQUES[t])}
/* le plan « favori » de l'adversaire : la couleur qu'il a jouée au moins une fois sur deux */
function favoriAdv(vus){const c={};vus.forEach(v=>{const k=couleurPilote(v);c[k]=(c[k]||0)+1});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k&&c[k]*2>=vus.length?k:null}
function permPropres(x){if(!x||typeof x!=='object')return null;const ok=k=>typeof k==='string'&&!!TACTIQUES[k];
  const r={plan:ok(x.plan)?x.plan:null,regles:(Array.isArray(x.regles)?x.regles:[]).filter(y=>y&&PLANS_BASE.includes(y.si)&&ok(y.alors)).slice(0,3).map(y=>({si:y.si,alors:y.alors})),
    consigne:['prudent','normal','brutal'].includes(x.consigne)?x.consigne:null,rotation:x.rotation!==false};
  return r.plan||r.regles.length||r.consigne||!r.rotation?r:null}
/* → {t, pourquoi} */
function planPilote(S,T,adv,perm){const pm=prochainMatch(S,T);const P=onzeDe(T).tit.filter(p=>!p.temp);const x={dom:pm?pm.dom:true,S,adv};
  const permis=k=>tacPermise(T,k,P,x);const vus=adv?plansVusDe(S,adv):[];const fav=favoriAdv(vus);
  if(perm){const r=fav&&perm.regles.find(y=>y.si===fav&&permis(y.alors));if(r)return{t:r.alors,pourquoi:'votre consigne permanente (ils jouent souvent '+nomPlanP(fav)+')'};
    if(perm.plan&&permis(perm.plan))return{t:perm.plan,pourquoi:'votre plan par défaut'}}
  if(!PILOTE_K.malin)return{t:'equilibre',pourquoi:''};
  if(!vus.length){const r=MAITRISE_K.on&&repertoire(T,3).find(r=>r.m>=25&&permis(r.k));return r?{t:r.k,pourquoi:'je ne connais pas encore leur jeu : je joue un plan que vous maîtrisez'}:{t:'equilibre',pourquoi:'je ne connais pas encore leur jeu'}}
  const k=meilleurPlan(T,P,x,vus,PILOTE_K.hasard);
  const rod=MAITRISE_K.on&&maitPct(T,k[0])>=50?', et vos joueurs le maîtrisent':'';return{t:k[0],pourquoi:(vus.some(v=>forceBat(k[0],v)>0)?'leurs derniers plans ('+vus.slice(-3).map(nomPlanP).join(', ')+') le craignent':'il ne craint pas leurs derniers plans')+rod}}
/* le meilleur plan contre une liste de plans adverses (les plus récents comptent plus) ; à score égal : la maîtrise, puis une signature */
/* 21/12 : la maîtrise compte (MAITRISE_K) : chaque lien pèse selon kContre (ma maîtrise du plan, la leur estimée d'après leurs plans joués),
   plus PILOTE_K.mait × (maîtrise − 50) / 100 et un petit bonus pour les plans de mon répertoire (3 meilleurs, rodés) : le pilote garde 2-3 plans au lieu de zapper */
function meilleurPlan(T,P,x,vus,hasard){const C=PLANS_BASE.concat(schemasPossibles(T,P,x)).filter(k=>tacPermise(T,k,P,x));
  const adv=x&&x.adv,S=x&&x.S,est=adv&&S&&MAITRISE_K.on?maitriseEstimee(S,adv):{},mv=v=>maitPct(null,v,est),rep=new Set(repertoire(T,3).filter(r=>r.m>=25).map(r=>r.k));
  const W=vus.reduce((s,v,i)=>s+(1+i*.3),0)||1;
  const sc=c=>{if(!MAITRISE_K.on)return vus.reduce((s,v,i)=>s+(forceBat(c,v)-forceBat(v,c))*(1+i*.3),0)+.02*maitrise(T,c)+(SCHEMAS[c]?.05:0);const mc=maitPct(T,c);
    return vus.reduce((s,v,i)=>s+(forceBat(c,v)*kContre(mc,mv(v))-forceBat(v,c)*kContre(mv(v),mc))*(1+i*.3),0)/W*vus.length+PILOTE_K.mait*(mc-50)/100+(rep.has(c)?PILOTE_K.rep:0)+(SCHEMAS[c]?.02:0)+(EXE_K.on?PILOTE_K.exe*(executants(T,c,P,adv?onzeDe(adv).tit:null).f-1):0)}; /* 21/12 : et ses exécutants */
  const L=C.map(c=>[c,sc(c)]).sort((a,b)=>b[1]-a[1]);let k=L[0];if(hasard&&L[1]&&L[1][1]>=0&&R()<hasard)k=L[1];return k}
function consignePilote(T,perm){if(perm&&perm.consigne)return perm.consigne;if(!PILOTE_K.malin)return'normal';
  return onzeDe(T).tit.filter(p=>!p.temp&&p.forme<PILOTE_K.fatigue).length>=2?'prudent':'normal'}
/* l'intendant applique les consignes permanentes par-dessus des réglages repris (ami absent 1 ou 2 matchs) */
function appliquerPermanentes(S,T){const g=G(S,T),perm=g.permanentes;if(!perm)return'';const pm=prochainMatch(S,T);
  if(perm.rotation){const tit=T.joueurs.filter(p=>p.titulaire&&dispo(p));tournerFatigues(T,tit);T.joueurs.forEach(p=>{p.titulaire=tit.includes(p)});choisirTitulairesSiVide(T);rangerReserve(T)}
  const pl=planPilote(S,T,pm&&pm.adv,perm);const c=g.choix;if(pl.pourquoi&&/consigne permanente|par défaut/.test(pl.pourquoi))c.tactique=pl.t;if(perm.consigne)c.consigne=perm.consigne;
  return' Vos consignes permanentes : '+nomPlanP(c.tactique||'equilibre')+', consigne '+(c.consigne||'normal')+'.'}
function piloteAuto(S,T){
  const g=G(S,T),perm=g.permanentes||null;T._sansRot=!!(perm&&!perm.rotation);choisirTitulaires(T);delete T._sansRot;
  const repos=[];T.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':conseilEntr(p);if(p.entr==='repos'&&!p.mort&&!p.blesse)repos.push(prenomJ(p))});
  const pm=prochainMatch(S,T),pl=planPilote(S,T,pm&&pm.adv,perm),con=consignePilote(T,perm);
  Object.assign(g.choix,{consigne:con,tactique:pl.t,pot:false,marque:null,marqueur:null,ordres:{},coupeRot:false,mt:null});
  g.auto=(g.auto||0)+1;
  if(typeof SPE_K!=='undefined'&&SPE_K.on&&g.auto>=SPE_K.auto&&spePendantes(T).length)speAutoClub(S,T,true); /* 21/12 : absent depuis 3 matchs : l'intendant choisit les styles en attente */
  let t=(jourCoupe(S)?'Jour de coupe':'Journée '+(S.jour+1))+' : j\'ai composé l\'équipe et réglé l\'entraînement'+(repos.length?' ('+repos.slice(0,4).join(', ')+' au repos)':'')+', consigne '+con+'.';
  if(PILOTE_K.malin||perm)t+=' Plan : '+nomPlanP(pl.t)+(pl.pourquoi?' ('+pl.pourquoi+').':'.');
  t+=kineBarnabus(S,T,g); /* 15/12 : le kiné de Barnabus est en essai */
  carnetBarnabus(g,t);
}
/* Barnabus embauche un kiné s'il n'y en a pas (aussi pour un club absent depuis trois matchs dont il garde les réglages) */
function kineBarnabus(S,T,g){if(T.staff.prep||huissiers(S,T))return'';const C=(g.candidats&&g.candidats.prep)||[];let best=null;
  C.forEach(c=>{if(c.prime<=Math.min(20,T.or-30)&&(!best||c.niv>best.niv))best=c});
  if(!best)return'';T.or-=best.prime;T.staff.prep=best;g.candidats.prep=C.filter(x=>x!==best);return' J\'ai embauché un kiné '+NIV[best.niv].toLowerCase()+', '+best.nom+' ('+best.prime+' po) : sans kiné, les joueurs progressent mal et se fatiguent vite.'}
/* Au mercato : une mise de Barnabus pour un club qu'il gère déjà (trois matchs sans réglages), s'il n'a rien misé lui-même. */
function misesBarnabus(S,mises){const out=[];
  humains(S).forEach(T=>{const g=G(S,T);if((g.absent||0)<3||mises.some(m=>m&&m.club===T.id)||huissiers(S,T))return;
    const vivants=T.joueurs.filter(p=>!p.mort).length;if(effectifPlein(T)||!(vivants<8&&T.or>120||T.or>220))return;
    const manque=postesManquants(T),lot=(S.marche||[]).filter(p=>p.poste!=='Pilier'||!T.joueurs.some(q=>q.poste==='Pilier'))
      .sort((a,b)=>((manque.includes(b.poste)?1:0)-(manque.includes(a.poste)?1:0))||valeur(b)-valeur(a)||a.id-b.id);
    const p=lot.find(p=>Math.round(plancherDe(p)*1.2)<=T.or-80);if(!p)return;
    const m=Math.round(plancherDe(p)*1.2);mises.push({club:T.id,joueur:p.id,montant:m});out.push({club:T.id,joueur:p.id,nom:p.nom,poste:p.poste,montant:m,f:p.sexe==='f'})});
  return out}
/* o = {titulaires:[ids], banc:[ids dans l'ordre d'entrée], reserve:[ids] (17/12, 4 au plus), entr:{id:'f'|'v'|'t'|'sp'|'repos'}, consigne, tactique, pot, marque,
        ordres:{id du joueur:{k:'cible'|'garde', id}}, coupeRot}
   Tout est vérifié : un ordre impossible est ignoré, jamais bloquant. Sans ordres du tout : pilote automatique. */
function appliquerOrdres(S,T,o){
  const g=G(S,T);
  if(!o||typeof o!=='object'){piloteAuto(S,T);return{auto:true}}
  g.auto=0;
  const ids=new Set(T.joueurs.map(p=>p.id));
  if(Array.isArray(o.titulaires)){
    const tit=[];o.titulaires.filter(id=>ids.has(id)).forEach(id=>{const p=T.joueurs.find(x=>x.id===id);if(p&&!tit.includes(id)&&(!dispo(p)||tientDans(tit.map(i=>T.joueurs.find(x=>x.id===i)).filter(dispo),p)))tit.push(id)}); /* 27/12 : un titulaire blessé ne prend pas la place d'un valide (avant : le 7e de la liste, valide, était écarté) */
    const banc=Array.isArray(o.banc)?o.banc.filter(id=>ids.has(id)&&!tit.includes(id)):null;
    T.joueurs.forEach(p=>{p.titulaire=tit.includes(p.id);delete p.auBanc;if(banc&&!p.titulaire&&!banc.includes(p.id))p.auBanc=true});
    if(banc){const rang=p=>p.titulaire?-1:(banc.indexOf(p.id)<0?99:banc.indexOf(p.id));
      T.joueurs=rangerSelon(T.joueurs,o.ordre)||T.joueurs.map((p,i)=>[p,i]).sort((a,b)=>rang(a[0])-rang(b[0])||a[1]-b[1]).map(x=>x[0])}
    if(Array.isArray(o.reserve)){const R=o.reserve.filter(id=>ids.has(id)&&!tit.includes(id)).slice(0,RESERVE_MAX);T.joueurs.forEach(p=>{if(R.includes(p.id))p.reserve=true;else delete p.reserve})} /* 17/12 : la réserve */
  }else choisirTitulairesSiVide(T);
  rangerReserve(T);
  if(o.entr&&typeof o.entr==='object')T.joueurs.forEach(p=>{const e=o.entr[p.id];if(e&&ENTR[e])p.entr=(e!=='repos'&&p[e]>=p.cap[e])?conseilEntr(p):e});
  const c=g.choix;
  if(['prudent','normal','brutal'].includes(o.consigne))c.consigne=o.consigne;
  if(o.tactique&&TACTIQUES[o.tactique]&&tacPermise(T,o.tactique))c.tactique=o.tactique;
  /* LABO : le plan de mi-temps */
  c.mt=null;if(o.mt&&typeof o.mt==='object'){const m={};['devant','egal','mene'].forEach(k=>{const t=o.mt[k];if(typeof t==='string'&&TACTIQUES[t]&&tacPermise(T,t))m[k]=t});if(Object.keys(m).length)c.mt=m}
  c.pot=!!o.pot&&T.or>=coutPot(T,S)&&!huissiers(S,T);
  c.prime=!!o.prime&&T.or>=coutPrime(S,T); /* Labo 10/10 (t5) : la prime de match */
  const pm=prochainMatch(S,T);
  c.marque=(o.marque&&pm&&pm.adv.joueurs.some(p=>p.id===o.marque))?o.marque:null;
  c.marqueur=(o.marqueur&&T.joueurs.some(p=>p.id===o.marqueur))?o.marqueur:null; /* LABO (15/12) : qui le marque */
  if(['conseil','repos','libre','prog'].includes(o.entrMode))g.entrMode=o.entrMode;
  /* 25/12 : le programme par poste et le protégé (privés, dans la gestion du club) */
  if(o.entrProg&&typeof o.entrProg==='object'){const q={};POSTE_IDS.forEach(k=>{if(ENTR[o.entrProg[k]])q[k]=o.entrProg[k]});g.entrProg=q}
  if(o.entrProt===null)delete g.entrProt;else if(o.entrProt&&typeof o.entrProt==='object'&&ENTR[o.entrProt.k]&&o.entrProt.k!=='repos'&&T.joueurs.some(p=>p.id===o.entrProt.id))g.entrProt={id:o.entrProt.id,k:o.entrProt.k};
  if(g.entrMode==='prog')entrSelonMode(S,T);else entrProteger(S,T); /* 25/12 (ateliers) : le protégé vaut aussi en réglage par joueur et quand Barnabus décide */
  if(o.perm!==undefined)g.permanentes=permPropres(o.perm); /* 18/12 : mes consignes permanentes */ /* l'entraînement en un seul choix */
  c.ordres={};
  if(o.ordres&&typeof o.ordres==='object')Object.entries(o.ordres).forEach(([id,x])=>{if(x&&(x.k==='cible'||x.k==='garde')&&ids.has(+id)&&Number.isInteger(x.id))c.ordres[id]={k:x.k,id:x.id}});
  uneMission(c); /* 27/12 : une seule mission par joueur (anciens ordres : l'ordre de viser ou de protéger gagne, le marquage va à un joueur libre) */
  c.coupeRot=!!o.coupeRot;
  if(Number.isInteger(o.cap)&&ids.has(o.cap)&&typeof nommerCapitaine==='function'&&(o.cap!==T.brassard||!T.brasChoisi))nommerCapitaine(T,o.cap); /* 21/12 : le capitaine (en tête des titulaires) */
  /* LABO : les gestes du jour de la signature (contrats des Ombres, gadgets de la Nuée, première charge du Bélier) */
  {const x=o.sig&&typeof o.sig==='object'?o.sig:{};const ids=v=>(Array.isArray(v)?v:[]).slice(0,2).map(Number).filter(n=>Number.isFinite(n));
    c.sig={contrats:ids(x.contrats),gadgets:(Array.isArray(x.gadgets)?x.gadgets:[]).filter(k=>GADGETS[k]).slice(0,2),charge:Number.isInteger(x.charge)?x.charge:null}}
  /* LABO : le pense-bête des joueurs adverses dangereux (privé) */
  if(o.danger&&typeof o.danger==='object'){const d={};Object.entries(o.danger).slice(0,80).forEach(([k,v])=>{v=Math.round(Number(v));if(/^\d+$/.test(k)&&v>=1&&v<=3)d[k]=v});g.danger=d}
  return{auto:false};
}

/* ---------- Gestion du club ---------- */
/* Une action de gestion d'un club humain. Renvoie {ok:true,msg} ou {erreur:'…'}.
   stade {id} · embaucher {role,i} · licencier {role} · sponsor {id} · evenement {oui} · vestiaire {v} · soigner {id} · renvoyer {id}
   pret {id} (prêt d'urgence) · funerailles {i} · arrivee {i,oui} · lister {id} · offres · offre {i}
   echangeIA {cible,donne:[ids],po} (avec un club de l'ordinateur, à l'intersaison) */
function appliquerAction(S,T,a){
  if(!T||!estH(T)||!a)return{erreur:'Action inconnue.'};
  courant(S);try{offrirStages(S)}catch(e){} /* 31/12 : avant le geste, sinon un stage demandé tout de suite serait payé */ const g=G(S,T);const ko=m=>({erreur:m}),ok=m=>({ok:true,msg:m||null});
  try{ /* LABO (15/12) : après chaque geste, une place libérée accueille le joueur en attente (voir finally) */
  switch(a.k){
    /* LABO (13/12) : « Je ne comprends pas clairement » */
    /* LABO (13/12, lot 4) : paris, pronostics, déclarations, pactes, vote, bilan, statistiques d'usage */
    case'pari':{const e=parier(S,T,Math.floor(Number(a.m)),a.choix,a.mise);return e?ko(e):ok('Pari enregistré.')}
    case'annulerPari':{const e=annulerPari(S,T);return e?ko(e):ok()}
    case'pronos':{const e=pronostiquer(S,T,a.liste);return e?ko(e):ok()}
    case'presse':{const e=annoncerPlan(S,T,String(a.p));return e?ko(e):ok()} /* 28/12 : la conférence de presse */
    case'declaration':{const e=declarer(S,T,a.v);return e?ko(e):ok()}
    case'pacte':{const e=proposerPacte(S,T,Math.floor(Number(a.avec)));return e?ko(e):ok('Proposition envoyée.')}
    case'pacteRep':{const e=repondrePacte(S,T,Math.floor(Number(a.de)),!!a.oui);return e?ko(e):ok()}
    case'attenteRenoncer':{const e=renoncerAttente(S,T);return g.attente?ko(e):ok(e)} /* LABO (15/12) */
    case'vote':{const e=voter(S,T,String(a.id||''));return e?ko(e):ok('Votre voix est comptée.')}
    case'bilan':{const e=repondreBilan(S,T,a.rep);return e?ko(e):ok('Merci pour vos réponses !')}
    case'vu':{const u=((S.usage=S.usage||{})[T.id]=S.usage[T.id]||{ecrans:{},delais:[]});const k=String(a.ecran||'').replace(/[^a-zà-ÿ ]/gi,'').slice(0,24);if(k)u.ecrans[k]=(u.ecrans[k]||0)+1;return ok()}
    /* LABO (13/12) : la validation tacite (« si je ne touche à rien, je suis d'accord ») */
    /* LABO (14/12) : le pacte du Chaos */
    case'pacteChaos':{const e=a.refus?refuserPacte(S,T):signerPacte(S,T,a.ids);return e?ko(e):ok(a.refus?'Pacte refusé.':'Pacte signé.')}
    case'president':{g.presNon=a.v==='non';delete g.presAuto;return ok(g.presNon?'Le président ne touchera plus à la caisse.':'Le président veillera sur la caisse.')} /* Labo 10/10 (t3) : réglage « Le président et la caisse » */
    case'tacite':{g.tacite=!!a.v;return ok(g.tacite?'Noté : sans geste de votre part, vous serez compté comme prêt 6 h après le début de chaque étape.':'Noté : on attendra votre validation.')}
    case'courrier':{/* LABO (15/12) : une lettre par ami et par journée, pour la gazette du prochain match */const txt=String(a.txt||'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,140);if(!txt)return ko('Lettre vide.');
      S.courrier=(S.courrier||[]).filter(l=>!(l.j===(S.jour||0)&&l.club===T.court));S.courrier.push({j:S.jour||0,club:T.court,pseudo:T.pseudo||T.court,txt});S.courrier=S.courrier.filter(l=>l.j>=(S.jour||0)-2).slice(-40);g.courrierJ=S.jour||0;return ok()}
    /* LABO 10/10 (17/12) : la tribune des coachs (défis d'honneur et réactions), sans argent, sans effet sur les matchs */
    case'defi':{if(TRIBUNE_EN_PAUSE)return ko('La tribune des coachs est fermée.');const e=lancerDefi(S,T,Math.floor(Number(a.vers)),String(a.enjeu||''));return e?ko(e):ok('Défi lancé ! La gazette en parlera.')}
    case'defiRep':{if(TRIBUNE_EN_PAUSE)return ko('La tribune des coachs est fermée.');const e=repondreDefi(S,T,Math.floor(Number(a.de)),!!a.oui);return e?ko(e):ok(a.oui?'Défi relevé !':'Défi décliné.')}
    case'reagir':{if(TRIBUNE_EN_PAUSE)return ko('La tribune des coachs est fermée.');const e=reagir(S,T,Math.floor(Number(a.m)),String(a.r||''));return e?ko(e):ok()}
    case'signal':{(S.signaux=S.signaux||[]).push({club:T.court,ecran:String(a.ecran||'').replace(/[<>]/g,'').slice(0,40),mot:String(a.mot||'').replace(/[\u0000-\u001f<>]/g,' ').trim().slice(0,200),s:S.saison,j:(S.jour||0)+1});S.signaux=S.signaux.slice(-40);return ok()}
    case'annonce':{if(!POSTES[a.poste])return ko('Poste inconnu.');const niv=a.niv>1?2:1,cout=ANNONCE_PRIX[niv];
      if(G(S,T).annonce)return ko('Une annonce est déjà parue : attendez les prochaines offres.');if(huissiers(S,T))return ko('Les huissiers bloquent les dépenses.');if(T.or<cout)return ko('Il vous faut '+cout+' po.');
      T.or-=cout;G(S,T).annonce={poste:a.poste,niv};return ok('Annonce parue : les réponses arriveront avec vos prochaines offres privées.')}
    case'prive':{const L=G(S,T).marcheP||[];const p=L.find(x=>x.id===a.id);if(!p)return ko('Cette offre n\'existe plus.');
      if(huissiers(S,T))return ko('Les huissiers bloquent les achats.');if(!peutRecruter(S,T,p))return ko(MSG_ATTENTE);if(T.or<p.prixP)return ko('Il vous faut '+p.prixP+' po.');
      T.or-=p.prixP;G(S,T).marcheP=L.filter(x=>x!==p);const prix=p.prixP;delete p.prixP;delete p.profilChine;delete p.vu;delete p.annonce;delete p.privee;p.titulaire=false;p.entr='repos';if(!p.leg)p.sal=salaire(p);arriver(p,prix);const ou=recruter(S,T,p);return ok(ou==='attente'?p.nom+' est à vous ('+prix+' po) : effectif complet, '+(p.sexe==='f'?'elle':'il')+' attend qu\'une place se libère.':p.nom+' rejoint le club ('+prix+' po).')}
    case'adopter':{if(!SCHEMAS[a.id])return ko('Signature inconnue.');if(!stratDe(T).carnet.includes(a.id))return ko('Signature pas encore découverte.');adopter(T,a.id);return ok()}
    case'delaisser':{if(!SCHEMAS[a.id])return ko('Signature inconnue.');delaisser(T,a.id);if(g.choix.tactique===a.id)g.choix.tactique='equilibre';return ok()}
    case'prestige':{const e=acheterPrestige(S,T,{o:a.o,nom:a.nom,id:a.id});return e?ko(e):ok()}
    case'stade':{if(!STADE[a.id])return ko('Installation inconnue.');const e=ameliorerStade(S,a.id,T);return e?ko(e):ok()}
    case'embaucher':{const c=g.candidats&&g.candidats[a.role]&&g.candidats[a.role][a.i];if(!c)return ko('Ce candidat n\'est plus disponible.');
      if(T.or<c.prime)return ko('Il vous faut '+c.prime+' po.');if(huissiers(S,T))return ko('Les huissiers bloquent les embauches.');
      T.or-=c.prime;T.staff[a.role]=c;g.candidats[a.role]=g.candidats[a.role].filter(x=>x!==c);
      if(a.role==='strat'&&S.phase==='saison'&&!S.fini)preparerRapport(S,T);
      if(a.role==='chin'&&g.marcheP){const L=g.marcheP;L.forEach(p=>{if(!p.privee)p.prixP=prixPrive(T,p,S)});const manque=nbPrives(S,T)-L.length;for(let i=0;i<manque;i++)L.push(offrePrivee(S,T,false,null))} /* LABO (15/12) : le nouveau chineur apporte ses offres tout de suite */
      return ok(c.nom+' rejoint le staff.')}
    case'licencier':{if(!T.staff[a.role])return ko('Ce poste est déjà vacant.');delete T.staff[a.role];if(a.role==='strat')g.rapport=null;return ok()}
    case'sponsor':{if(g.sponsor)return ko('Vous avez déjà un sponsor pour cette saison.');if(!(g.offresSponsor||[]).includes(a.id))return ko('Cette offre n\'existe plus.');g.sponsor=a.id;return ok()}
    case'evenement':{if(!g.evt)return ko('Rien à décider pour l\'instant.');const m=resoudreEvenement(S,!!a.oui,T);return ok(m)}
    case'defiSaison':{const m=choisirDefi(S,String(a.v),T);return m?ok(m):ko('Ce défi n\'est plus proposé.')} /* Labo 10/10 (t8) : le défi de saison au choix */
    case'ambition':{const m=choisirAmbition(S,String(a.v),T);return m?ok(m):ko('Ce défi n\'est plus proposé.')}
    case'prime':{const e=poserPrime(S,T,+a.cible,+a.montant);return e?ko(e):ok()}
    case'vestiaire':{if(!g.vest)return ko('Rien à décider pour l\'instant.');const m=resoudreVestiaire(S,String(a.v),T);return ok(m)}
    case'bonus':{const r=utiliserBonus(S,String(a.v),T);return r.erreur?ko(r.erreur):ok(r.msg)}
    case'cadeauOuvrir':{const c=(g.cadeaux||[]).find(x=>x.id===String(a.id)&&!x.ouvert);if(!c)return ko('Ce cadeau est déjà déballé.'); /* 24/12 : le cadeau du commissaire */
      c.ouvert=true;g.bonStage=(g.bonStage|0)+1;gaz(g,'CADEAU : un bon pour un stage gratuit. Le prochain stage d\'un de vos joueurs ne coûtera rien.');return ok('Un bon pour un stage gratuit !')}
    case'stage':{const r=envoyerEnStage(S,String(a.v),a.id,T);return r.erreur?ko(r.erreur):ok(r.msg)}
    case'reconversion':{const p=T.joueurs.find(x=>x.id===a.id);if(!p)return ko('Ce joueur n\'est pas à vous.');const r=reconvertir(S,a.id,String(a.v||''),T);return r.erreur?ko(r.erreur):ok(r.msg)} /* 17/12 : la reconversion (une fois par carrière, payée en po) */
    case'soigner':{const p=T.joueurs.find(x=>x.id===a.id);if(!p||!(p.blesse>0))return ko('Ce joueur n\'est pas blessé.');if(dejaSoigne(S,p))return ko('Le guérisseur est déjà passé pour ce joueur : revenez après le prochain match.');if(T.or<COUT_SOIN)return ko('Il vous faut '+COUT_SOIN+' po.');T.or-=COUT_SOIN;p.blesse--;p.soinJ=cleSoin(S);return ok()}
    case'mettreEnVente':{if(S.phase!=='saison'&&S.phase!=='inter')return ko('Pas de mercato en ce moment.');const r=mettreEnVente(S,a.id,Math.floor(Number(a.prix)),T);return r.erreur?ko(r.erreur):ok(r.msg)} /* 18/12 : vendre au mercato */
    case'retirerVente':{const r=retirerVente(S,a.id,T);return r.erreur?ko(r.erreur):ok(r.msg)}
    case'espoirs':{if(S.phase!=='inter')return ko('La draft des espoirs a lieu à l\'intersaison.');const e=voeuxEspoirs(S,T,a.liste,!!a.passe);return e?ko(e):ok(a.passe?'Vous passez votre tour.':'Vos vœux sont enregistrés.')} /* 18/12 */
    case'echPropose':{const r=proposerEchangeAmi(S,T,a);return r.erreur?ko(r.erreur):ok(r.msg)} /* 18/12 : échanges entre amis */
    case'echRepond':{const r=repondreEchangeAmi(S,T,String(a.id||''),a.annule?null:!!a.oui);return r.erreur?ko(r.erreur):ok(r.msg)}
    case'specialiser':{const r=specialiser(S,T,String(a.c||''),Math.floor(Number(a.t)),String(a.id||''));return r.erreur?ko(r.erreur):ok(r.msg)} /* 21/12 : le style d'une couleur (gratuit au palier, stage tactique payant pour en changer) */
    case'cohesion':{const r=stageCohesion(S,Array.isArray(a.ids)?a.ids.map(Number):[],T);return r.erreur?ko(r.erreur):ok(r.msg)} /* 18/12 : stage de cohésion */
    case'renvoyer':{const p=T.joueurs.find(x=>x.id===a.id);if(!p||p.pret)return ko('Joueur introuvable.');if(p.loc)return ko(p.nom+' est prêté par '+p.loc.nom+' : il rentrera chez lui à la fin du prêt.');if(T.joueurs.length<=MIN_EFFECTIF)return ko('Il vous faut au moins '+MIN_EFFECTIF+' joueurs.');
      const po=indemnite(p);T.or+=po;T.joueurs=T.joueurs.filter(x=>x!==p);T.liste=(T.liste||[]).filter(i=>i!==p.id);return ok(p.nom+' quitte le club (+'+po+' po).')}
    case'pret':{const e=emprunterJoueur(S,a.id,T);return e?ko(e):ok()}
    case'emprunt':{if(!pretPossible(S,T))return ko(normPret(T)?'Vous remboursez déjà un prêt.':'Un seul prêt par saison.');return emprunter(S,T)?ok():ko('Le banquier refuse.')}
    case'depart':{const p=T.joueurs.find(x=>x.id===a.id);if(!p||!p.depart)return ko('Ce joueur ne demande plus à partir.');if(!['promettre','vendre','filer'].includes(a.v))return ko('Décision inconnue.');const m=decisionDepart(S,p,a.v,T);if(!m||p.depart)return ko(m||'Décision impossible.');return ok(m)}
    case'renommer':{const p=T.joueurs.find(x=>x.id===a.id);const n=String(a.nom||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,28);if(!p||!n||p.pret||p.loc)return ko('Nom invalide.');if(S._sexe){delete S._sexe[p.nom];S._sexe[n]=p.sexe||'m'}p.nom=n;return ok()}
    case'funerailles':{const d=(g.deuils||[])[a.i];if(!d||d.fun)return ko('Hommage déjà rendu.');if(T.or<10)return ko('Il vous faut 10 po.');T.or-=10;T.pop=clamp(T.pop+3,5,100);d.vu=true;d.fun=true;return ok()}
    case'arrivee':{if(S.phase!=='inter'||!g.inter)return ko('Ce n\'est pas l\'intersaison.');const m=reponseArrivee(S,a.i,!!a.oui,T);return ok(m)}
    case'lister':{if(S.phase!=='inter'||!g.inter)return ko('Ce n\'est pas l\'intersaison.');if(!T.joueurs.some(p=>p.id===a.id))return ko('Joueur introuvable.');if(tropRecent(T.joueurs.find(p=>p.id===a.id)))return ko(gratuitDe(T.joueurs.find(p=>p.id===a.id))?'Il vient d\'arriver : pas de transfert avant le prochain match du club.':'Il vient d\'arriver : pas de transfert avant '+MATCHS_AVANT_REVENTE+' matchs au club.');
      const i=T.liste.indexOf(a.id);if(i>=0)T.liste.splice(i,1);else T.liste.push(a.id);g.inter.recues=g.inter.recues.filter(o=>o.veut!==a.id);return ok()}
    case'offres':{if(S.phase!=='inter'||!g.inter)return ko('Ce n\'est pas l\'intersaison.');offresRecues(S,T);return ok()}
    case'offre':{if(S.phase!=='inter'||!g.inter)return ko('Ce n\'est pas l\'intersaison.');const e=accepterOffre(S,a.i,T);return e?ko(e):ok()}
    case'echangeIA':{if(S.phase!=='inter'||!g.inter)return ko('Ce n\'est pas l\'intersaison.');
      const donne=Array.isArray(a.donne)?a.donne.filter(id=>T.joueurs.some(p=>p.id===id)):[];const po=clamp(Math.floor(Number(a.po)||0),-50,Math.max(0,T.or));
      const r=proposerEchange(S,a.cible,donne,po,T);if(r.statut!=='oui')return{erreur:r.msg,reponse:r};
      executerEchange(S,a.cible,donne,po,T);return ok(r.msg)}
  }
  return ko('Action inconnue.');
  }finally{rangerMouvements(S); /* 26/12 : un joueur parti n'est plus en vente */ if(T&&estH(T)&&(!S.fini||S.phase==='inter'))rangerAttente(S,T)} /* 19/12 : aussi à l'intersaison (S.fini y reste vrai) */
}

/* ---------- Échange entre deux amis ---------- */
/* e = {de, vers, donne:{joueurs:[ids], po}, recoit:{joueurs:[ids], po}} : « de » donne, « vers » donne en retour.
   À appeler quand « vers » a accepté. Renvoie null si l'échange est fait, sinon la raison du refus. */
function appliquerEchange(S,e,essai){
  const A=S.teams[e.de],B=S.teams[e.vers];
  if(!A||!B||A===B||!estH(A)||!estH(B))return'Échange impossible entre ces clubs.';
  const liste=(T,x)=>{const ids=(x&&Array.isArray(x.joueurs)?x.joueurs:[]);const L=T.joueurs.filter(p=>ids.includes(p.id)&&!p.pret&&!p.mercenaire&&!p.mort);return L.length===new Set(ids).size?L:null};
  const dA=liste(A,e.donne),dB=liste(B,e.recoit);
  if(!dA||!dB)return'Un des joueurs n\'est plus dans son club.';
  const poA=Math.max(0,Math.floor(Number(e.donne&&e.donne.po)||0)),poB=Math.max(0,Math.floor(Number(e.recoit&&e.recoit.po)||0));
  if(!dA.length&&!dB.length)return'Il faut au moins un joueur dans l\'échange.';
  const pret=e.pret?Math.floor(Number(e.pret)):0,fois=clamp(Math.floor(Number(e.fois)||1),1,PRET_K.fois);
  if(dA.concat(dB).some(p=>p.loc))return'Un joueur prêté n\'appartient pas au club qui l\'emploie : il ne peut ni être échangé, ni être prêté à nouveau.';
  /* 01/01 (Juju) : en plusieurs fois, seul le premier versement doit être en caisse */
  if(Math.ceil(poA/fois)>Math.max(0,A.or)||Math.ceil(poB/fois)>Math.max(0,B.or))return fois>1?'La caisse ne suffit pas pour le premier versement.':'La caisse ne suffit pas. Un paiement en plusieurs fois est possible.';
  if(pret){const x=preterRefus(S,A,B,dA,dB,pret);if(x)return x}
  const nA=pret?placesPret(A,dA,dB):effPlaces(A)-places(dA,placeBanc)+places(dB,placeBanc),nB=pret?placesPret(B,dB,dA):effPlaces(B)-places(dB,placeBanc)+places(dA,placeBanc);
  if(nA>MAX_EFFECTIF+EPS_PL||nB>MAX_EFFECTIF+EPS_PL)return'Un effectif dépasserait '+MAX_EFFECTIF+' places.';
  if(nA<MIN_EFFECTIF||nB<MIN_EFFECTIF||(pret&&(vivants(A)-dA.length+dB.length<MIN_EFFECTIF||vivants(B)-dB.length+dA.length<MIN_EFFECTIF)))return'Un effectif tomberait sous '+MIN_EFFECTIF+' joueurs.';
  if(dA.concat(dB).some(p=>p.ami||p.krom||p.temp))return'Les légendes des copains (et les joueurs de passage) ne s\'échangent pas.';
  if(essai)return null; /* 18/12 : simple vérification (proposition d'échange) */
  courant(S);
  A.joueurs=A.joueurs.filter(p=>!dA.includes(p)).concat(dB);B.joueurs=B.joueurs.filter(p=>!dB.includes(p)).concat(dA);
  dA.concat(dB).forEach(p=>{delete p.enVente;delete p.offreV; /* 26/12 : son nouveau club ne l'a pas mis en vente */ p.titulaire=false;delete p.auBanc;delete p.reserve;delete p.depart;delete p.impat;delete p.tj;p.entr='repos';if(!pret)p.sal=salaire(p)});
  if(pret){dA.forEach(p=>noterPret(S,A,B,p,pret));dB.forEach(p=>noterPret(S,B,A,p,pret))}
  else dA.concat(dB).forEach(p=>{p.arr=0;p.jc=0;p.cout=0}); /* 01/01 : arrivé par échange : un match avant de le revendre */
  if(poA)payerEnFois(S,A,B,poA,fois,pret?'le prêt':'l\'échange');if(poB)payerEnFois(S,B,A,poB,fois,pret?'le prêt':'l\'échange');
  [A,B].forEach(T=>{T.liste=(T.liste||[]).filter(id=>T.joueurs.some(p=>p.id===id));const c=G(S,T).choix;if(c.ordres)c.ordres={};choisirTitulairesSiVide(T)});
  dB.forEach(p=>varierTetes(A,p));dA.forEach(p=>varierTetes(B,p));
  (S.echanges||(S.echanges=[])).push({saison:S.saison,jour:S.jour,de:A.id,vers:B.id,donne:dA.map(p=>p.nom),recoit:dB.map(p=>p.nom),po:poA-poB,pret:pret||undefined});
  if(S.echanges.length>30)S.echanges.shift();
  rangerMouvements(S); /* 26/12 : son annonce quitte le marché */
  return null;
}

/* ---------- 18/12 (MAJ inter saison 1-2, mercato) : LES ÉCHANGES ENTRE AMIS, dans l'appli ----------
   Un ami propose à un autre : ses joueurs (3 au plus), les joueurs de l'autre (3 au plus), et des po dans un sens ou dans l'autre (po > 0 : c'est lui qui paie).
   L'autre accepte ou refuse ; une proposition vit ECH_K.duree journées ; 3 propositions envoyées au plus. Mis en avant au grand mercato de mi-saison,
   mais possible toute la saison et à l'intersaison (c'est un jeu à somme nulle : pas de power creep). La ligue l'annonce dans ses nouvelles. */
/* ---------- 01/01 (Juju) : LES PRÊTS ENTRE AMIS ----------
   « prêter un joueur à une autre équipe contre soit un autre joueur, soit une somme d'argent… étaler le paiement en plusieurs fois ».
   Même écran et même accord que l'échange : e.pret = nombre de journées (99 : jusqu'à la fin de la saison), e.fois = nombre de versements (1 à PRET_K.fois ; vaut aussi pour un échange).
   Pendant le prêt (p.loc = {de, nom, reste}) l'emprunteur fait jouer le joueur, l'entraîne et paie son salaire ; il ne peut ni le vendre, ni le renvoyer, ni le prêter.
   Le joueur garde sa place chez son club (T.dehors). Il rentre tout seul à la fin (S.prets, avancerPrets) ou avant l'intersaison (finirPrets), dans l'état où il est : blessé,
   il rentre blessé ; mort, il est perdu. Les versements (S.dettesP, privés aux deux clubs) tombent à chaque journée ; une caisse vide paie ce qu'elle peut et le reste est repoussé ;
   tout est soldé à la fin de la saison. */
const PRET_K={durees:[2,4,6,99],fois:5};
const vivants=T=>T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire).length;
/* la place la plus haute que prendra l'effectif de T, pendant le prêt ou au retour de tout le monde */
function placesPret(T,part,vient){const L=T.joueurs.filter(p=>!p.mort&&!p.mercenaire&&!p.krom&&!part.includes(p)).concat(vient);
  return Math.max(places(L,placeBanc),places(L.filter(p=>!p.loc&&!vient.includes(p)).concat(T.dehors||[],part),placeBanc))}
function preterRefus(S,A,B,dA,dB,n){if(S.phase!=='saison'||S.fini)return'Les prêts se font pendant la saison : à l\'intersaison, chacun est chez soi.';
  if(!PRET_K.durees.includes(n))return'Choisissez une durée de prêt.';
  const x=dA.concat(dB).find(p=>p.enStage||p.conge>0);if(x)return x.nom+' est absent'+(x.sexe==='f'?'e':'')+' en ce moment : attendez son retour.';return null}
function noterPret(S,A,B,p,n){p.loc={de:A.id,nom:A.court,reste:n};(A.dehors=A.dehors||[]).push({id:p.id,nom:p.nom,poste:p.poste,race:p.race,sp:p.sp||0,chez:B.court});
  (S.prets=S.prets||[]).push({pid:p.id,nom:p.nom,de:A.id,vers:B.id,reste:n})}
const noteClub=(S,T,t)=>{if(T&&estH(T)){const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)}};
/* un joueur rentre chez lui */
function rendrePret(S,x){const A=S.teams[x.de],B=S.teams[x.vers];if(A)A.dehors=(A.dehors||[]).filter(d=>d.id!==x.pid);
  const p=B&&B.joueurs.find(q=>q.id===x.pid&&!q.mort);if(!p){noteClub(S,A,x.nom+' ne rentrera pas de son prêt chez '+(B?B.court:'?')+'. Le club perd un joueur ; '+(B?B.court:'l\'autre')+' a envoyé des fleurs.');return}
  if(!A)return;B.joueurs=B.joueurs.filter(q=>q!==p);B.liste=(B.liste||[]).filter(i=>i!==p.id);delete p.loc;p.titulaire=false;delete p.auBanc;delete p.reserve;p.entr='repos';A.joueurs.push(p);varierTetes(A,p);
  noteClub(S,A,p.nom+' est de retour de son prêt chez '+B.court+(p.blesse>0?', avec une blessure dans ses bagages':'')+'.');noteClub(S,B,'Le prêt de '+p.nom+' est fini : '+(p.sexe==='f'?'elle':'il')+' est reparti'+(p.sexe==='f'?'e':'')+' chez '+A.court+'.');
  courant(S);[A,B].forEach(T=>{rangerReserve(T);choisirTitulairesSiVide(T)})}
function verserDette(S,d,tout){const P=S.teams[d.par],A=S.teams[d.a];if(!P||!A){d.du=0;return}
  const v=Math.min(d.du,tout?d.du:Math.ceil(d.du/Math.max(1,d.nb))),x=tout?v:Math.min(v,Math.max(0,P.or));P.or-=x;A.or+=x;d.du-=x;if(x>=v)d.nb=Math.max(1,d.nb-1);
  if(x>0){noteClub(S,P,'Versement à '+A.court+' pour '+d.quoi+' : −'+x+' po'+(d.du?' (encore '+d.du+' po à payer)':', c\'est soldé')+'.');noteClub(S,A,'Versement de '+P.court+' pour '+d.quoi+' : +'+x+' po'+(d.du?' (encore '+d.du+' po à venir)':', c\'est soldé')+'.')}
  else noteClub(S,A,P.court+' n\'avait pas de quoi payer cette semaine : le versement est repoussé.')}
function payerEnFois(S,P,A,po,fois,quoi){const d={par:P.id,a:A.id,du:po,nb:fois,quoi},v=Math.ceil(po/fois);P.or-=v;A.or+=v;d.du-=v;d.nb=fois-1;if(d.du>0)(S.dettesP=S.dettesP||[]).push(d)}
function avancerPrets(S){if(S.phase!=='saison')return;
  (S.dettesP||[]).forEach(d=>verserDette(S,d));S.dettesP=(S.dettesP||[]).filter(d=>d.du>0);
  (S.prets||[]).forEach(x=>{const B=S.teams[x.vers],p=B&&B.joueurs.find(q=>q.id===x.pid&&!q.mort);if(x.reste<99){x.reste--;if(p&&p.loc)p.loc.reste=x.reste}if(!p||x.reste<=0){rendrePret(S,x);x.fini=true}});
  S.prets=(S.prets||[]).filter(x=>!x.fini)}
function finirPrets(S){(S.prets||[]).forEach(x=>rendrePret(S,x));S.prets=[];(S.dettesP||[]).forEach(d=>verserDette(S,d,true));S.dettesP=[]}
const ECH_K={max:3,duree:3,joueurs:3,po:500};
function propEch(S){S.propEch=(S.propEch||[]).filter(e=>e.etat==='propose'&&e.s===S.saison&&(S.jour||0)-e.j<=ECH_K.duree&&S.teams[e.de]&&S.teams[e.vers]);return S.propEch}
const echVersAppli=e=>({de:e.de,vers:e.vers,donne:{joueurs:e.donne,po:Math.max(0,e.po)},recoit:{joueurs:e.recoit,po:Math.max(0,-e.po)},pret:e.pret||0,fois:e.fois||1});
function proposerEchangeAmi(S,T,a){if(S.phase!=='saison'&&S.phase!=='inter')return{erreur:'Pas d\'échange en ce moment.'};
  const vers=Math.floor(Number(a.vers));const B=S.teams[vers];if(!B||B===T||!estH(B))return{erreur:'Choisissez le club d\'un ami.'};
  const ids=x=>[...new Set((Array.isArray(x)?x:[]).map(Number).filter(Number.isInteger))].slice(0,ECH_K.joueurs);
  const e={id:'e'+(S.nextEch=(S.nextEch||0)+1),de:T.id,vers,donne:ids(a.donne),recoit:ids(a.recoit),po:clamp(Math.round(Number(a.po)||0),-ECH_K.po,ECH_K.po),s:S.saison,j:S.jour||0,etat:'propose'};
  {const n=Math.floor(Number(a.pret)||0),k=clamp(Math.floor(Number(a.fois)||1),1,PRET_K.fois);if(n)e.pret=n;if(e.po&&k>1)e.fois=Math.min(k,Math.abs(e.po))}
  if(propEch(S).filter(x=>x.de===T.id).length>=ECH_K.max)return{erreur:'Vous avez déjà '+ECH_K.max+' propositions en attente : attendez les réponses ou annulez-en une.'};
  const err=appliquerEchange(S,echVersAppli(e),true);if(err)return{erreur:err};
  e.noms={donne:e.donne.map(id=>T.joueurs.find(p=>p.id===id).nom),recoit:e.recoit.map(id=>B.joueurs.find(p=>p.id===id).nom)};
  S.propEch.push(e);return{ok:true,msg:'Proposition envoyée à '+B.court+'. Elle reste valable '+ECH_K.duree+' journées.'}}
function repondreEchangeAmi(S,T,id,oui){const e=propEch(S).find(x=>x.id===id);if(!e)return{erreur:'Cette proposition n\'est plus valable.'};
  if(e.vers!==T.id&&!(e.de===T.id&&oui===null))return{erreur:'Cette proposition ne vous est pas adressée.'};
  if(oui===null){e.etat='annulee';return{ok:true,msg:'Proposition annulée.'}}
  if(!oui){e.etat='refusee';return{ok:true,msg:'Proposition refusée.'}}
  const err=appliquerEchange(S,echVersAppli(e));if(err){e.etat='caduque';return{erreur:err}}
  e.etat='faite';const A=S.teams[e.de],B=S.teams[e.vers];
  const l=x=>x.length?x.join(' et '):'rien';
  if(e.pret){const du=e.pret>=99?'jusqu\'à la fin de la saison':'pour '+e.pret+' journées';
    if(typeof ligueNews==='function')ligueNews(S,'PRÊT ENTRE AMIS, '+du+' : '+[e.noms.donne.length?A.court+' prête '+l(e.noms.donne)+' à '+B.court:'',e.noms.recoit.length?B.court+' prête '+l(e.noms.recoit)+' à '+A.court:''].filter(Boolean).join(', ')+(e.po?' ('+Math.abs(e.po)+' po pour '+(e.po>0?B.court:A.court)+(e.fois>1?', en '+e.fois+' fois':'')+')':'')+'. On se rend les affaires en bon état, c\'est promis.');
    return{ok:true,msg:'Prêt conclu !'}}
  if(typeof ligueNews==='function')ligueNews(S,'ÉCHANGE ENTRE AMIS : '+A.court+' envoie '+l(e.noms.donne)+' chez '+B.court+', qui envoie '+l(e.noms.recoit)+(e.po>0?' (et '+A.court+' ajoute '+e.po+' po)':e.po<0?' (et '+B.court+' ajoute '+(-e.po)+' po)':'')+(e.fois>1?' en '+e.fois+' fois':'')+'. Poignée de main ferme, regards en coin.');
  return{ok:true,msg:'Échange conclu !'}}

/* les prêts d'urgence sont tirés par le serveur, à l'avance, pour les clubs qui n'ont plus 5 joueurs valides */
function preparerPrets(S){if(S.phase!=='saison'||S.fini)return;humains(S).forEach(T=>{if(besoinPret(S,T))offresPret(S,T)})}

/* ---------- Ce que chacun a le droit de voir ---------- */
/* L'état complet ne quitte jamais le serveur. vuePour(S,id) en fait la copie destinée au club n° id (ou à un simple spectateur : id = -1) :
   - le profil caché (mental, régularité, robustesse) disparaît partout ; seule reste la pierre de brume ;
   - les intentions de l'ordinateur, la gestion, la composition et l'entraînement des autres clubs humains sont retirés ;
   - au marché, chacun ne voit que l'estimation de son propre chineur. */
function vuePour(S,id){
  const V=JSON.parse(JSON.stringify(S));rangerMouvements(V); /* 26/12 : l'écran ne montre jamais l'annonce d'un joueur parti */
  if(typeof rajeunirVisages==='function')rajeunirVisages(V); /* 27/12 : visages des jeunes, même choix que le serveur */
  if(typeof migrerMaitrise==='function')migrerMaitrise(V);if(typeof migrerAutomatismes==='function')migrerAutomatismes(V);if(typeof migrerVariantes==='function')migrerVariantes(V);if(typeof migrerNeutre==='function')migrerNeutre(V);if(typeof migrerXpPlan==='function')migrerXpPlan(V);if(typeof migrerPm==='function')migrerPm(V);if(typeof migrerCapitaine==='function')migrerCapitaine(V); /* 21/12 : automatismes (même calcul que le serveur) */ /* 21/12 : une ligue pas encore migrée (simple republication) montre déjà la maîtrise de départ, la même que celle que posera le serveur */
  /* LABO : une note cachée de plus est dévoilée à chaque saison ; les autres restent sur le serveur */
  const cacher=p=>{if(!p)return;if(p.h){const h={};CACHE_IDS.forEach(k=>{if(revele(S,k))h[k]=p.h[k];else if(p.h[k]>=85)p.brume=true});if(Object.keys(h).length)p.h=h;else delete p.h}if(p.mortInfo&&!revele(S,'c'))delete p.mortInfo.rob};
  /* combien de coachs ont déjà validé l'étape en cours (le nombre seulement) */
  try{const s=S.srv;if(s&&s.phase!=='draft'){const cle=(s.phase==='inter'?'inter':s.etape)+'-'+s.version,H=humains(S);const P=H.filter(T=>(s.valides||[]).some(x=>x.cle===cle&&x.club===T.id));V.nbPrets={n:P.length,tot:H.length,
    /* LABO 10/10 : qui est déjà au vestiaire (les noms de ceux qui ont validé, jamais la liste des retardataires ni les heures) */
    noms:P.map(T=>T.court)}}}catch(e){}
  delete V.usage;delete V.bilans;if(V.vote){V.vote.nb=Object.keys(V.vote.voix||{}).length;V.vote.moi=(V.vote.voix||{})[id]||null;delete V.vote.voix} /* LABO (13/12) : statistiques, bilans et voix restent au serveur */
  delete V.opts;delete V.legAttente;delete V.memo;delete V.memoR;delete V.memoG;delete V.memoC; /* 18/12 : mémoires de la gazette (par lecteur), inutiles au client */ delete V._recents;delete V.srv;delete V.rumeurP; /* LABO : le joueur de la rumeur reste secret jusqu'au marché */ /* srv contient la graine du hasard : elle ne sort pas du serveur */
  /* LABO : la maîtrise et le carnet de chaque club restent secrets ; les schémas inconnus du joueur sont masqués dans l'historique */
  const moiT=V.teams.find(T=>T.id===id);
  (V.hist||[]).forEach(h=>h.o.forEach(x=>{if(TACTIQUES[x.t]&&TACTIQUES[x.t].secret&&!connaitTac(moiT,x.t))x.t='?'}));
  /* Labo 10/10 (t8, décision de Juju) : les plans de chacun sont visibles APRÈS le match (comme dans l'appli) ; seule la gazette ne nomme pas le plan d'un ami. */
  /* 21/12 : le capitaine. Mon club : le leadership calculé ici avec les notes cachées (p.capL) ; les autres : on ne voit que QUI porte le brassard */
  if(typeof leadership==='function')V.teams.forEach((T,n)=>{const T0=S.teams[n];if(T.id===id&&T0){const P=onzeDe(T0).tit.filter(p=>!p.temp);T.joueurs.forEach(p=>{const q=T0.joueurs.find(x=>x.id===p.id);if(q)p.capL=leadership(T0,q,P.includes(q)?P:P.concat([q]))})}else{delete T.brasVus;delete T.brasPrec;delete T.brasJ;delete T.brasN;T.joueurs.forEach(p=>{delete p.capP;delete p.capL;delete p.capSais})}});
  V.teams.forEach(T=>{delete T.vus});if(V.coupe&&V.coupe.invites)V.coupe.invites.forEach(T=>{delete T.vus}); /* 27/12 : qui un club vise d'habitude : seul le rapport d'un stratège au moins Bon le dit (g.rapport, dans la vue privée) */
  V.teams.forEach(T=>{if(T.id!==id){delete T.strat;delete T.auto}}); /* 21/12 : les automatismes d'un autre club restent secrets */
  /* 18/12 (étape 4 ergonomie) : le registre des pronostics : à chacun le tableau agrégé de la ligue et les 15 derniers matchs (le détail reste au serveur) */
  {const L=(S.registre||[]);V.registre=typeof registreAgr==='function'?Object.assign(registreAgr(L),{derniers:L.slice(-15).map(e=>({cl:e.cl,a:e.a,s:e.s,j:e.j,v:e.v,n:e.n,d:e.d,r:e.r,sc:e.sc}))}):null}
  V.dettesP=(S.dettesP||[]).filter(d=>d.par===id||d.a===id); /* 01/01 : les versements ne regardent que les deux clubs */
  V.propEch=(S.propEch||[]).filter(e=>e.etat==='propose'&&(e.de===id||e.vers===id)); /* 18/12 : chacun ne voit que ses propositions d'échange */
  /* LABO : le commanditaire d'une prime reste secret, sauf pour lui-même */
  (V.primes||[]).forEach(x=>{if(x.par!==id)delete x.par});
  if(V.coupe&&V.coupe.invites)V.coupe.invites.forEach(T=>{delete T.strat;delete T.auto});
  V.teams.forEach(T=>{
    T.joueurs.forEach(cacher);
    if(T.humain&&T.id!==id){
      delete T.gest;delete T.infra;delete T.infraTot; /* 18/12 : les comptes du stade restent privés */if(!(V.reglages&&V.reglages.caissesVisibles))delete T.or;
      T.joueurs.forEach(p=>{delete p.entr;delete p.protege;delete p.titulaire;delete p.auBanc;delete p.gain});
    }
    if(T.id!==id){T.joueurs.forEach(p=>{delete p.pm}) /* 21/12 (E) : ce qu'un joueur d'un autre club connaît des plans reste secret */
    }
    if(T.gest){const g=T.gest;if(g.evt&&g.evt.p&&typeof g.evt.p==='object')cacher(g.evt.p);
      if(g.inter&&g.inter.arrivees)g.inter.arrivees.forEach(a=>{if(a.p&&typeof a.p==='object')cacher(a.p)});
      if(g.prets&&g.prets.liste)g.prets.liste.forEach(cacher);
      if(g.marcheP)g.marcheP=g.marcheP.map(p=>{cacher(p);const fc=fourchetteChine(T,p);return{fourchette:fc,id:p.id,nom:p.nom,sexe:p.sexe,race:p.race,poste:p.poste,trait:p.trait,tete:p.tete,age:p.age,jeune:p.jeune,brume:p.brume,sp:p.sp,forme:p.forme,prixP:p.prixP,annonce:p.annonce,vu:p.vu,h:p.h,leg:p.leg,pv:p.leg?p.pv:undefined,espece:p.espece,privee:p.privee,foire:p.foire}});(g.deuils||[]).forEach(d=>{if(d.info&&!revele(S,'c'))delete d.info.rob})}
  });
  if(V.coupe&&V.coupe.invites)V.coupe.invites.forEach(T=>T.joueurs.forEach(cacher));
  if(V.draft&&V.draft.vivier)V.draft.vivier.forEach(cacher);
  V.marche=(V.marche||[]).map(p=>{
    const vu=(p.vuPar&&p.vuPar[id])||null;cacher(p);
    const q={id:p.id,nom:p.nom,sexe:p.sexe,race:p.race,poste:p.poste,trait:p.trait,tete:p.tete,age:p.age,jeune:p.jeune,leg:p.leg,pv:p.pv,brume:p.brume,sp:p.sp,forme:p.forme,plancher:p.plancher,vu,h:p.h};
    if(p.vente){q.vente={club:p.vente.club,clubNom:p.vente.clubNom,prix:p.vente.prix,moi:p.vente.club===id};q.salV=p.sal}
    if(p.leg){q.f=p.f;q.v=p.v;q.t=p.t;q.cap=p.cap?Object.assign({},p.cap):{f:p.f,v:p.v,t:p.t,sp:p.sp||0}} /* une légende est connue de tous (plafond compris : sa carte en a besoin) */
    return q;
  });
  /* LABO : balayage final, pour ne rien oublier (dilemmes du vestiaire, arrivées, joueurs cités…) */
  (function balayer(o,d){if(!o||typeof o!=='object'||d>9)return;if(Array.isArray(o)){o.forEach(x=>balayer(x,d+1));return}if(o.h&&typeof o.h==='object'&&o.nom!==undefined)cacher(o);Object.keys(o).forEach(k=>{if(k!=='h')balayer(o[k],d+1)})})(V,0);
  if(V.draftE){const D=V.draftE;D.monVoeu=D.listes?D.listes[id]||null:null;D.nbVoeux=D.listes?Object.keys(D.listes).length:0;delete D.listes} /* 18/12 : chacun ne voit que ses vœux */
  V.moi=id;
  return V;
}

/* ce que le serveur range pour un club : sa propre équipe (avec sa gestion) et le marché vu par son chineur */
function vueClub(S,id){const V=vuePour(S,id);return{club:V.teams[id]||null,marche:V.marche,voeuE:V.draftE?V.draftE.monVoeu||null:null,propEch:V.propEch||[],dettesP:V.dettesP||[],maPrime:((V.primes||[]).find(x=>x.par===id)||{}).cible??null}} /* 24/12 (Juju : « l'échange ne fonctionne pas ») : ses propositions d'échange aussi, la copie publique n'en a aucune : la proposition partait mais personne ne la voyait */ /* 22/12 : ses vœux de la draft des espoirs (la copie publique ne les a pas : avant, la liste s'effaçait à chaque toucher) */

/* ---------- LABO : le vestiaire ----------
   Chacun peut ranger une COPIE de son club (le club continue sa vie dans sa ligue) pour venir avec dans une autre ligue.
   On range : nom, couleurs, peuple, ferveur, stade, staff, maîtrise des plans, liens du vestiaire, album, joueurs (ni morts, ni prêtés, ni joueurs de passage).
   À l'arrivée : la caisse est la même pour tous (réglage caisseVestiaire), les blessures et suspensions sont oubliées,
   les légendes et mythiques suivent le club sauf si la ligue l'interdit (vestLegendes:false). Une légende ne joue que dans un seul club. */
const CAISSE_VESTIAIRE=100;
const dupl=x=>JSON.parse(JSON.stringify(x===undefined?null:x));
function copieClub(S,T){
  const g=G(S,T)||{};
  const joueurs=T.joueurs.filter(p=>!p.mort&&!p.pret&&!p.temp&&!p.mercenaire&&!p.mythe).map(dupl);
  return{v:1,nom:T.nom,court:T.court,couleur:T.couleur,peuple:T.peuple,pop:T.pop,stade:dupl(T.stade||null),staff:dupl(T.staff||{}),strat:dupl(T.strat||null),
    liens:dupl(T.liens||[]),album:dupl(g.album||{}),joueurs,origine:{ligue:S.nom,saison:S.saison,jour:S.jour}};
}
/* ce que l'appli affiche d'une copie, sans l'ouvrir */
function resumeCopie(c){const J=(c&&c.joueurs)||[];
  return{nom:c.nom,couleur:c.couleur,peuple:c.peuple,n:J.length,leg:J.filter(p=>p.leg).map(p=>p.nom).slice(0,6),
    meilleurs:J.slice().sort((a,b)=>valeur(b)-valeur(a)).slice(0,3).map(p=>({nom:p.nom,poste:p.poste,race:p.race,tete:p.tete,sexe:p.sexe})),
    album:Object.keys(c.album||{}).length,origine:c.origine||{}}}
function installerCopie(S,T,c,reg){
  reg=reg||{};const notes=[];const g=G(S,T);
  let J=(c.joueurs||[]).map(dupl).filter(p=>p&&RACES[p.race]&&POSTES[p.poste]&&!p.mort);
  if(reg.vestLegendes===false){const x=J.filter(p=>p.leg||p.mythe);if(x.length)notes.push(x.map(p=>p.nom).join(', ')+' reste'+(x.length>1?'nt':'')+' au vestiaire : les légendes ne sont pas admises dans cette ligue.');J=J.filter(p=>!p.leg&&!p.mythe)}
  J=J.filter(p=>{if(!p.leg)return true;const deja=S.teams.some(U=>U!==T&&U.joueurs.some(q=>q.leg===p.leg));if(deja)notes.push(p.nom+' joue déjà dans un autre club de cette ligue : '+(p.sexe==='f'?'elle':'il')+' reste au vestiaire.');return!deja});
  if(places(J,placeBanc)>MAX_EFFECTIF+EPS_PL){J.sort((a,b)=>valeur(b)-valeur(a));const garde=[];J.forEach(p=>{if(places(garde,placeBanc)+placeBanc(p)<=MAX_EFFECTIF+EPS_PL)garde.push(p)});const x=J.filter(p=>!garde.includes(p));J.length=0;garde.forEach(p=>J.push(p));notes.push(x.map(p=>p.nom).join(', ')+' reste'+(x.length>1?'nt':'')+' au vestiaire (effectif limité à '+MAX_EFFECTIF+').')}
  const ids={},noms=S._noms||new Set();
  J.forEach(p=>{ids[p.id]=S.nextId;p.id=S.nextId++;
    if(noms.has(p.nom)){const R2=['II','III','IV','V','VI'];let k=0;while(k<4&&noms.has(p.nom+' '+R2[k]))k++;p.nom=p.nom+' '+R2[k]} /* jamais deux joueurs du même nom dans une ligue */
    noms.add(p.nom);(S._sexe||(S._sexe={}))[p.nom]=p.sexe;
    ['vuPar','plancher','vu','coeur','rancunes','gain','prixP','annonce','auBanc','pret','temp','mercenaire'].forEach(k=>{delete p[k]});
    Object.assign(p,{blesse:0,suspendu:0,forme:100,titulaire:false,entr:'repos'})});
  Object.assign(T,{couleur:/^#[0-9a-fA-F]{6}$/.test(c.couleur||'')?c.couleur:T.couleur,peuple:RACES[c.peuple]?c.peuple:T.peuple,pop:Number.isFinite(c.pop)?clamp(c.pop,10,99):T.pop,
    joueurs:J,staff:dupl(c.staff||{}),or:Number.isFinite(reg.caisseVestiaire)?reg.caisseVestiaire:CAISSE_VESTIAIRE});
  if(c.stade)T.stade=dupl(c.stade);if(c.strat)T.strat=dupl(c.strat);
  T.liens=(c.liens||[]).filter(L=>ids[L.a]&&ids[L.b]).map(L=>Object.assign({},L,{a:ids[L.a],b:ids[L.b]}));
  /* l'album suit, avec de nouveaux numéros (pour ne jamais se mélanger avec les joueurs de cette ligue) */
  const A={};Object.values(c.album||{}).forEach(a=>{if(!a||a.id===undefined)return;const nid=ids[a.id]||S.nextId++;A[nid]=Object.assign({},a,{id:nid})});g.album=A;
  /* trop court (légendes laissées au vestiaire…) : le centre de formation complète */
  let garde=0;while((effPlaces(T)<EFFECTIF_MIN_DRAFT||postesManquants(T).length)&&!effectifPlein(T)&&garde++<8){
    const y=jeuneDuPays(S,T.peuple);const manque=postesManquants(T);if(manque.length)y.poste=manque[0];delete y.gratuit;y.titulaire=false;arriver(y,0);T.joueurs.push(y);varierTetes(T,y);
    notes.push(y.nom+' arrive du centre de formation pour compléter l\'effectif.')}
  choisirTitulaires(T);
  delete g.missions; /* un club du vestiaire n'est pas un débutant */
  const o=c.origine||{};T.vestiaire={ligue:String(o.ligue||'').slice(0,40),saison:o.saison||1};
  echo(g,'Votre club sort du vestiaire'+(o.ligue?' (venu de la ligue « '+String(o.ligue).slice(0,40)+' », saison '+(o.saison||1)+')':'')+' : '+T.joueurs.length+' joueurs, et '+T.or+' po en caisse, comme tous les clubs venus du vestiaire.'+(notes.length?' '+notes.join(' '):''));
  return notes;
}

/* ---------- Vie de la ligue : départs, reprises, happenings ---------- */
/* un ami quitte la ligue (ou en est exclu) : son club continue, dirigé par l'ordinateur */
function clubVersIA(S,T){
  if(!T||!estH(T))return'Ce club est déjà dirigé par l\'ordinateur.';
  const n={};T.joueurs.forEach(p=>{n[p.race]=(n[p.race]||0)+1});
  const race=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||T.peuple||'humain';
  let arch=CLUBS_IA.findIndex(c=>c.races[0]===race);if(arch<0)arch=3;
  T.humain=false;T.arch=arch;T.ia=IA_NEUTRE;T.ancienPseudo=T.pseudo||'';T.pseudo='';delete T.gest;T.liste=[];
  choisirTitulaires(T);
  if(S.phase==='saison'&&!S.fini){const pm=S.calendrier[S.jour].some(m=>m.includes(T.id));if(pm)S.opts[T.id]=optsIA(S,T.id);T.iaEntr=iaEntrainement(T)}
  return null;
}
/* 30/12 (Juju : « qu'on soit qu'entre joueurs ») : les clubs de l'ordinateur quittent la ligue.
   Un nombre pair de clubs reste nécessaire : avec un nombre impair d'amis, un seul club de l'ordinateur demeure.
   Les numéros de club sont des rangs dans S.teams : on ne sait retirer que des clubs rangés à la fin (toujours le cas, sauf si un ami est parti).
   quand = 'fin' : à la prochaine reprise (drapeau S.sansIA, lu par nouvelleSaison) ; 'maintenant' : la saison repart de la 1re journée, sans eux. */
const SANS_IA_JOUR=4; /* au-delà de ce nombre de journées jouées, on attend la fin de la saison */
function clubsARetirer(S){const nH=humains(S).length,garde=Math.max(4,nH+nH%2);return S.teams.slice(garde)}
function refusSansIA(S){const L=clubsARetirer(S);if(!L.length)return'Il n\'y a pas de club de l\'ordinateur à retirer (il faut un nombre pair de clubs, quatre au moins).';
  if(L.some(estH))return'Un ami a quitté la ligue en cours de route et son club est rangé avant le vôtre : confiez d\'abord ce club à quelqu\'un.';return null}
function enleverIA(S){if(refusSansIA(S))return 0;const L=clubsARetirer(S),n=S.teams.length-L.length,ote=x=>typeof x==='number'&&x>=n&&x<100,noms=new Set(L.map(T=>T.nom)),ids=new Set();L.forEach(T=>T.joueurs.forEach(p=>ids.add(p.id)));
  S.teams.length=n;
  S.hist=(S.hist||[]).filter(h=>!ote(h.d)&&!ote(h.e));
  Object.keys(S.rivalites||{}).forEach(k=>{if(k.split('|').some(x=>noms.has(x)))delete S.rivalites[k]});
  Object.keys(S.rancunes||{}).forEach(k=>{if(k.split('-').some(x=>ote(+x)))delete S.rancunes[k]});
  Object.keys(S.opts||{}).forEach(k=>{if(ote(+k))delete S.opts[k]});
  if(S.foire&&S.foire.clubs)Object.keys(S.foire.clubs).forEach(k=>{if(ote(+k))delete S.foire.clubs[k]});
  if(S.cote&&Array.isArray(S.cote.L))S.cote.L=S.cote.L.filter(x=>!ote(x.id));
  if(S.primes)S.primes=S.primes.filter(x=>!ids.has(x.cible)&&!ote(x.club)&&!ote(x.par)&&!ote(x.de));
  if(S.pactes)S.pactes=S.pactes.filter(x=>!ote(x.a)&&!ote(x.b));
  if(S.champPO&&ote(S.champPO.id))S.champPO=null;if(S.lanterne&&ote(S.lanterne.club))S.lanterne=null;if(S.bonnet&&ote(S.bonnet.club))S.bonnet=null;
  S.dernJ=null;S.reactions=null;S.defis=[];
  /* un objet rare détenu par un club qui s'en va revient au dernier du classement (validerReliques l'aurait donné au premier venu) */
  if(S.reliques&&S.reliques.liste){const C=classement(S),D=C[C.length-1];S.reliques.liste.forEach(r=>{if(ote(r.club)){r.club=D.id;r.nom=D.court;r.j=0}})}
  humains(S).forEach(T=>{const g=G(S,T);[g.danger,g.derniersOrdres&&g.derniersOrdres.danger].forEach(D=>{if(D)Object.keys(D).forEach(k=>{if(ids.has(+k))delete D[k]})})});
  delete S.sansIA;ligueNews(S,L.map(T=>T.nom).join(' et ')+(L.length>1?' quittent':' quitte')+' la ligue : la saison se joue entre amis.');
  return L.length}
function retirerIA(S,quand){const r=refusSansIA(S);if(r)return{erreur:r};
  if(quand==='non'){delete S.sansIA;return{ok:true,msg:'Les clubs de l\'ordinateur restent dans la ligue.'}}
  if(quand!=='maintenant'||S.phase!=='saison'){S.sansIA=1;return{ok:true,msg:'C\'est noté : les clubs de l\'ordinateur partiront à la reprise de la prochaine saison.'}}
  if(S.po||S.fini||(S.jour||0)>=SANS_IA_JOUR)return{erreur:'La saison est trop avancée pour repartir de zéro : choisissez « à la fin de la saison ».'};
  const joue=(S.jour||0)>0||!!(S.coupe&&S.coupe.tours&&S.coupe.tours.length);
  enleverIA(S);
  S.hist=S.hist.filter(h=>h.s!==S.saison); /* les matchs annulés ne comptent plus dans les habitudes */
  S.jour=0;if(joue)S.rejoue=(S.rejoue||0)+1; /* un numéro de gazette déjà vu doit compter comme neuf */
  S.teams.forEach(T=>{remiseAZero(T);T.joueurs.forEach(p=>{p.sb=0;p.sv=0;p.sm=0;p.sj=0;p.spd=0;p.sn=0;p.snb=0})});
  S.calendrier=calendrierSaison(S);nouvelleCoupe(S);
  humains(S).forEach(T=>{const c=G(S,T).choix;if(c){c.ordres={};c.marque=null;c.marqueur=null}});
  preparerJournee(S);preparerPrets(S);
  return{ok:true,recommence:joue,msg:'Les clubs de l\'ordinateur sont partis. '+(joue?'Le championnat et la coupe repartent de la première journée ; joueurs, caisses et progrès sont gardés.':'Le nouveau calendrier est prêt.')}}
/* un nouvel ami reprend un club dirigé par l'ordinateur (seulement un ancien club d'ami, ou n'importe lequel si le commissaire le veut) */
function clubVersHumain(S,T,pseudo){
  if(!T||estH(T))return'Ce club a déjà un propriétaire.';const or0=T.or||0;
  T.humain=true;T.pseudo=pseudo||'';if(!T.peuple){const c=archDe(T);T.peuple=c?c.races[0]:'humain'}
  delete T.arch;delete T.ia;delete T.iaEntr;T.gest=nouvelleGestion();if(T.or<30)T.or=30;
  if(S.opts)delete S.opts[T.id];
  if(S.phase==='saison'&&!S.fini)preparerRapport(S,T);
  try{coupDePouce(S,T,or0)}catch(e){}
  return null;
}
/* 19/12 : le coup de pouce du repreneur. Un nouvel ami qui reprend un club de l'ordinateur (ou d'un ami parti) ne doit pas partir de trop bas,
   sans pour autant passer devant les amis : caisse remise à 90 % de la moyenne des caisses des amis (au moins 60 po), joueurs relevés jusqu'au niveau
   du plus faible club d'ami (8 points au plus, plafonds compris, salaires inchangés), ferveur à 80 % de celle des amis,
   entraîneur adjoint (progression ×2) pour la saison en cours et, si la reprise arrive après la mi-saison, la suivante. Rien n'est retiré à personne.
   Discret : la ligue apprend l'arrivée d'un nouveau coach, seul le repreneur lit le détail (boîte aux lettres + gazette). */
const POUCE_K={on:true,caisse:.9,plancher:60,marge:0,maxRelev:8,pop:.8}; /* marge 0 : au niveau du plus faible ami, jamais au-dessus (mesuré : marge 1 → 7,9e en moyenne, 0 → 7,4e, −1 → 6,7e et les amis reculent) */
function niveauClub(T){ /* moyenne des notes au poste des 10 meilleurs */const L=T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret).map(p=>notePoste(p)).sort((a,b)=>b-a).slice(0,10);return L.length?L.reduce((s,x)=>s+x,0)/L.length:0}
function coupDePouce(S,T,or0){
  if(!POUCE_K.on||!S.multi||!T||!estH(T))return null;
  const amis=S.teams.filter(X=>X!==T&&estH(X));if(!amis.length)return null;
  const avant={or:or0!==undefined?or0:T.or,niv:Math.round(niveauClub(T)*10)/10,pop:T.pop};
  const moyOr=amis.reduce((s,X)=>s+Math.max(0,X.or||0),0)/amis.length;
  const cibleOr=Math.max(POUCE_K.plancher,Math.round(moyOr*POUCE_K.caisse));if((T.or||0)<cibleOr)T.or=cibleOr;
  const bas=Math.min(...amis.map(niveauClub))-POUCE_K.marge,n0=niveauClub(T);let d=0;
  const relever=(J,x)=>J.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.leg&&!p.krom).forEach(p=>{STATS.forEach(k=>{const v=Math.min(99,(p[k]||0)+x);if(p.cap)p.cap[k]=Math.min(99,Math.max((p.cap[k]||0)+x,v));p[k]=v});if(typeof bornerJoueur==='function')bornerJoueur(p)}); /* le plafond monte d'autant : la marge de progression reste la même */
  if(n0<bas){while(d<POUCE_K.maxRelev){const C={joueurs:JSON.parse(JSON.stringify(T.joueurs))};relever(C.joueurs,d+1);if(niveauClub(C)>bas+1e-9)break;d++}if(d)relever(T.joueurs,d)}
  const moyPop=amis.reduce((s,X)=>s+(X.pop||0),0)/amis.length;const cibleP=Math.round(moyPop*POUCE_K.pop);if((T.pop||0)<cibleP)T.pop=Math.min(100,cibleP);
  const sa=S.saison||1;T.pouceAdj=S.phase==='inter'?[sa+1]:(S.jour||0)>=Math.floor(((S.calendrier||[]).length||14)/2)?[sa,sa+1]:[sa];
  T.pouce={s:sa,j:S.jour||0,avant,apres:{or:T.or,niv:Math.round(niveauClub(T)*10)/10,pop:T.pop},relev:d};
  const g=G(S,T),nom=T.pseudo||'le nouveau coach';
  const det=[(T.or>avant.or?'la caisse renflouée à '+T.or+' po':''),(d?'des joueurs remis d\'aplomb (+'+d+' à chaque note)':''),(T.pop>avant.pop?'des supporters qui reprennent espoir':''),'un entraîneur adjoint (progression ×2) '+(T.pouceAdj.length>1?'jusqu\'à la fin de la saison '+T.pouceAdj[1]:'pour la saison '+T.pouceAdj[0])].filter(Boolean);
  g.bienvenue={s:sa,j:S.jour||0,finS:S.phase==='inter'?sa+1:sa,finJ:S.phase==='inter'?3:(S.jour||0)+3,t:'Bienvenue au club, '+nom+' ! Le club vous attendait. Pour bien démarrer, la ligue vous offre : '+det.join(', ')+'. Le reste, c\'est à vous de jouer.'};
  (g.lignesGaz=g.lignesGaz||[]).push('NOUVEAU COACH : '+nom+' prend les commandes de '+T.court+'. Les anciens du vestiaire jurent qu\'ils n\'ont jamais douté.');
  if(typeof ligueNews==='function')ligueNews(S,'Nouveau coach : '+nom+' reprend '+T.court+'.');
  return T.pouce}
/* Happening lancé par le créateur du jeu pour un club précis. Il remplace le rebondissement en attente de ce club.
   h = {k:'veteran'|'mercenaire'|'collecte'|'guerisseur'|'transfuge'|'mecene'|'banquier'}  (un rebondissement du jeu, forcé)
   ou {k:'don', po, titre, texte}  (un cadeau, avec votre texte)
   ou {k:'joueur', titre, texte, joueur:{nom, sexe, race, poste, f, v, t, sp, trait, age, tete, prime}}  (un joueur sur mesure frappe à la porte) */
/* LABO : une légende des amis frappe à la porte d'un club */
function offrirLegendeAmi(S,T,L,h){const g=G(S,T);const p=creerLegende(S,L);p.perso=true;const prime=clamp(Math.floor(Number(h.prime)||0),0,500);
  g.evt={k:'invite',titre:String(h.titre||'Une légende frappe à la porte').slice(0,80),p,cout:prime,texte:String(h.texte||(p.nom+' a entendu parler de votre club. '+L.bio)).slice(0,600),oui:prime?'Signer pour '+prime+' po':'L\'accueillir',non:'Refuser',perso:true};return null}
/* LABO : les légendes programmées arrivent d'elles-mêmes au match prévu (la saison en cours ou la suivante, selon le délai) */
function livrerLegAmis(S){if(!S.legAttente||!S.legAttente.length||S.phase!=='saison')return;
  S.legAttente=S.legAttente.filter(x=>{const T=S.teams[x.club];if(!T||!estH(T))return false;if(S.jour<x.j)return true;
    const L=LEG_AMIS.find(l=>l.id===x.id);if(!L||S.teams.some(t=>t.joueurs.some(p=>p.leg===L.id&&!p.mort)))return false;
    const g=G(S,T);if(g.evt&&g.evt.perso)return true; /* un autre happening attend sa réponse : elle patiente */
    offrirLegendeAmi(S,T,L,x);return false})}
function happening(S,T,h){
  /* 24/12 (Juju, Noël) : UN CADEAU À DÉBALLER pour TOUS les amis d'un coup, à tout moment : un bon pour un stage gratuit (le prochain stage d'un joueur ne coûte rien).
     Il attend dans le courrier de chacun (`g.cadeaux`) ; l'ami le déballe (geste `cadeauOuvrir`) et reçoit son bon (`g.bonStage`). Un seul cadeau non déballé à la fois par club. */
  if(h&&h.k==='cadeau'){if(S.phase==='inscriptions')return'La partie n\'a pas encore commencé.';courant(S);
    const titre=String(h.titre||'Un cadeau sous le sapin').slice(0,80),texte=String(h.texte||'Le commissaire a pensé à vous. Joyeux Noël, patron !').slice(0,600),sa=S.saison||1,j=S.jour||0;let n=0;
    S.teams.filter(estH).forEach(C=>{const g=G(S,C);g.cadeaux=g.cadeaux||[];if(g.cadeaux.some(c=>!c.ouvert))return;g.cadeaux.push({id:'c'+sa+'-'+j+'-'+g.cadeaux.length,titre,texte,bon:'stage',s:sa,j});if(g.cadeaux.length>6)g.cadeaux=g.cadeaux.slice(-6);n++});
    return n?null:'Chaque ami a déjà un cadeau qui l\'attend, pas encore déballé.'}
  if(!T||!estH(T)||!h)return'Club inconnu.';
  /* 21/12 (Juju) : un VIREMENT du commissaire est immédiat, à tout moment (saison, intersaison, fin de saison) :
     la caisse est créditée tout de suite, sans « accepter / refuser », et l'ami le lit dans son courrier (« Virement de la ligue ») et sa gazette. */
  if(h.k==='don'){if(S.phase==='inscriptions')return'La partie n\'a pas encore commencé.';courant(S);const g=G(S,T);const po=clamp(Math.floor(Number(h.po)||0),1,500);
    const titre=String(h.titre||'Un cadeau tombé du ciel').slice(0,80),texte=String(h.texte||('Un bienfaiteur anonyme vous offre '+po+' po.')).slice(0,600);
    T.or=(T.or||0)+po;const sa=S.saison||1,j=S.jour||0,inter=S.phase!=='saison'||S.fini;
    (g.virements=g.virements||[]).push({s:sa,j,po,titre,texte,finS:inter?sa+1:sa,finJ:inter?2:j+2});if(g.virements.length>6)g.virements=g.virements.slice(-6);
    gaz(g,'VIREMENT : '+po+' po arrivent dans la caisse du club. '+titre+(texte?' : « '+texte+' »':''));return null}
  if(S.phase!=='saison'||S.fini)return'Les happenings se déclenchent pendant la saison.';
  courant(S);const g=G(S,T);
  /* 12/12 : le commissaire baisse (ou change) le salaire d'un joueur jusqu'à la fin de la saison ; l'ancien revient à l'intersaison */
  if(h.k==='salaire'){const p=T.joueurs.find(x=>x.id===Number(h.id));if(!p||p.pret||p.mercenaire)return'Joueur introuvable dans ce club.';
    const n=clamp(Math.floor(Number(h.sal)||0),1,30);if(n===p.sal)return'Il touche déjà '+n+' po.';
    if(!p.salTemp)p.salTemp={avant:p.sal,s:S.saison};const av=p.sal;p.sal=n;
    gaz(g,n<av?p.nom+' accepte de jouer pour '+n+' po par match au lieu de '+av+', jusqu\'à la fin de la saison. « Pour le club », dit-'+(p.sexe==='f'?'elle':'il')+'.':p.nom+' touchera '+n+' po par match jusqu\'à la fin de la saison.');return null}
  /* LABO (14/12) : le pacte du Chaos (pour Greg's) */
  if(h.k==='pacte'){if(g.pacteChaos&&!g.pacteChaos.fait)return'Un pacte attend déjà sa réponse.';g.pacteChaos={propose:true,saison:S.saison,jour:S.jour||0};
    gaz(g,'Une odeur de soufre dans le vestiaire. '+AVATAR_NOM+' vous propose un pacte : voyez l\'écran du match.');return null}
  if(h.k==='joueur'){const j=h.joueur||{};if(!RACES[j.race]||!POSTES[j.poste]||!j.nom)return'Il faut au moins un nom, un peuple et un poste.';
    const p=nouveauJoueur(S,j.race,6,{poste:j.poste,sexe:j.sexe==='f'?'f':'m',trait:TRAITS[j.trait]?j.trait:'aucun',espece:ESPECE_IDS.includes(j.espece)?j.espece:undefined});
    p.nom=String(j.nom).slice(0,40);(S._sexe||(S._sexe={}))[p.nom]=p.sexe;
    STATS.forEach(k=>{if(Number.isFinite(j[k])){p[k]=clamp(Math.round(j[k]),15,97);p.cap[k]=clamp(Math.max(p.cap[k],p[k]+3),p[k],99)}});
    if(Number.isFinite(j.sp)){p.sp=clamp(Math.round(j.sp),0,95);p.cap.sp=clamp(Math.max(p.cap.sp,p.sp+5),p.sp,99)}
    if(Number.isFinite(j.age))p.age=clamp(Math.round(j.age),16,40);if(typeof j.tete==='string'&&/^[\w/-]{1,40}$/.test(j.tete)){p.tete=j.tete;p.teteC=1}
    if(j.pot>=1&&j.pot<=5)poserPotentiel(p,Math.round(j.pot)); /* 29/12 : le potentiel choisi, en étoiles */
    /* 29/12 : capacité et super capacité choisies (de son poste seulement) ; atoutNe = il les avait en arrivant, la fiche ne dit pas « ramené de stage » */
    if(donsPoste(posteDon(p)).includes(j.don)){p.don=j.don;p.atoutNe=true}if(superPoste(posteDon(p)).includes(j.pv)){p.pv=j.pv;p.pvStage=true;p.atoutNe=true}
    p.perso=true;p.sal=salaire(p);const prime=clamp(Math.floor(Number(j.prime)||0),0,500);
    g.evt={k:'invite',titre:String(h.titre||'On frappe à la porte du club').slice(0,80),p,cout:prime,texte:String(h.texte||(p.nom+' veut jouer pour vous.')).slice(0,600),oui:prime?'Signer pour '+prime+' po':'L\'accueillir',non:'Refuser',perso:true};return null}
  if(h.k==='legende'){const L=(typeof LEG_AMIS!=='undefined'?LEG_AMIS:[]).find(x=>x.id===h.id);if(!L)return'Légende inconnue.';
    if(S.teams.some(t=>t.joueurs.some(p=>p.leg===L.id&&!p.mort)))return'Cette légende joue déjà dans la ligue.';
    if((S.legAttente||[]).some(x=>x.id===L.id))return'Cette légende est déjà programmée.';
    const dans=clamp(Math.floor(Number(h.dans)||0),0,60);
    if(dans>0){(S.legAttente||(S.legAttente=[])).push({id:L.id,club:T.id,j:S.jour+dans,prime:clamp(Math.floor(Number(h.prime)||0),0,500),titre:h.titre||'',texte:h.texte||''});return null}
    return offrirLegendeAmi(S,T,L,h)}
  if(!EVTS[h.k])return'Happening inconnu.';
  const e=EVTS[h.k].cree(S,T);if(!e)return'Ce happening n\'a pas de sens pour ce club en ce moment.';
  g.evt=Object.assign({k:h.k,titre:EVTS[h.k].titre},e);return null;
}

/* ================= LABO 10/10 (17/12) : la tribune des coachs =================
   Pour patienter entre deux matchs, des gestes d'un seul toucher, sans argent et sans effet sur les matchs (le moteur n'en sait rien),
   qui nourrissent la gazette (rubrique « La tribune des coachs ») et les notifications.
   - Défi d'honneur : avant un match officiel contre un ami, on le défie avec un enjeu de prestige (bonnet d'âne, éloge public, tournée).
     Il relève ou décline d'un toucher. Le résultat du match tranche ; le compteur des rancunes garde la trace de chaque duel.
     En fin de saison régulière, le Gant de l'honneur va au club qui a gagné le plus de défis (au moins 2).
   - Réactions : sur chaque match de la dernière journée où l'on ne jouait pas, un emoji (😂 🔥 👏 🤡 😱). Elles paraissent dans le numéro suivant.
   Tout est public dans la ligue (c'est fait pour chambrer) ; rien ne dévoile un plan, une composition ou une note cachée. */
const ENJEUX={bonnet:{nom:'le bonnet d\'âne',perd:p=>p+' portera le bonnet d\'âne 🫏 jusqu\'au prochain numéro'},
  eloge:{nom:'l\'éloge public',perd:(p,g)=>p+' doit écrire l\'éloge de '+g+' au courrier des lecteurs'},
  tournee:{nom:'la tournée',perd:p=>p+' paie la tournée à la prochaine soirée entre amis (en vrai !)'}};
const REACTIONS={rire:'😂',feu:'🔥',bravo:'👏',clown:'🤡',choc:'😱'};
const cleRancune=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
function defiOuvert(S,id){return(S.defis||[]).find(d=>(d.de===id||d.vers===id)&&d.s===S.saison&&d.j===(S.jour||0)&&(d.etat==='propose'||d.etat==='accepte'))||null}
function lancerDefi(S,T,vers,enjeu){
  if(S.phase!=='saison'||S.fini)return'Pas de défi pendant la pause.';if(!ENJEUX[enjeu])return'Enjeu inconnu.';
  if(S.po&&(S.jour||0)>=S.po.debut)return'Pendant la Semaine du Gourdin, l\'honneur se joue sur le terrain.';
  if(jourCoupe(S))return'Pas de défi d\'honneur un jour de coupe : attendez la prochaine journée de championnat.';
  const pm=prochainMatch(S,T);if(!pm||pm.adv.id!==vers)return'On ne défie que son prochain adversaire.';if(!estH(pm.adv))return'L\'ordinateur ne relève pas les défis : il n\'a pas d\'honneur.';
  if(defiOuvert(S,T.id)||defiOuvert(S,vers))return'Un défi est déjà en cours pour ce match.';
  (S.defis=S.defis||[]).push({de:T.id,vers,enjeu,s:S.saison,j:S.jour||0,etat:'propose'});S.defis=S.defis.slice(-40);return null}
function repondreDefi(S,T,de,oui){const d=(S.defis||[]).find(x=>x.de===de&&x.vers===T.id&&x.etat==='propose'&&x.s===S.saison&&x.j===(S.jour||0));
  if(!d)return'Ce défi n\'est plus valable.';d.etat=oui?'accepte':'refuse';return null}
function reagir(S,T,m,r){if(S.phase==='draft')return'Rien à commenter pour l\'instant.';const x=S.dernJ;if(!x||!x.matchs||!x.matchs[m])return'Ce match n\'est plus commentable.';
  const M=x.matchs[m];if(M.dom===T.id||M.ext===T.id)return'On ne commente pas son propre match : la tribune s\'en charge.';
  if(r&&!REACTIONS[r])return'Réaction inconnue.';const R_=S.reactions=S.reactions&&S.reactions.cle===x.cle?S.reactions:{cle:x.cle,par:{}};
  const mien=R_.par[T.id]=R_.par[T.id]||{};if(!r||mien[m]===r)delete mien[m];else mien[m]=r;return null}
/* appelé par le serveur juste après chaque journée jouée (out = résultat de jouerJournee). Renvoie les notifications à envoyer.
   Range dans chaque gazette du numéro la rubrique « tribune » : [lignes]. */
function tribuneApres(S,out){if(TRIBUNE_EN_PAUSE){S.defis=[];S.reactions=null;S.bonnet=null;return[]}
  if(!S.multi||!out||!out.commune)return[];const notifs=[],lignes=[],H=humains(S),nom=id=>S.teams[id]?S.teams[id].court:'?';
  /* 1. les réactions à la journée précédente */
  const x=S.dernJ,R_=S.reactions;
  if(x&&R_&&R_.cle===x.cle){const par={};Object.entries(R_.par||{}).forEach(([qui,L])=>Object.entries(L).forEach(([m,r])=>{(par[m]=par[m]||[]).push({qui:+qui,r})}));
    Object.keys(par).sort((a,b)=>par[b].length-par[a].length).slice(0,4).forEach(m=>{const M=x.matchs[+m];if(!M)return;const n={};par[m].forEach(o=>{n[o.r]=(n[o.r]||0)+1});
      lignes.push(M.dom_+' '+M.score[0]+'-'+M.score[1]+' '+M.ext_+' : '+Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([r,k])=>REACTIONS[r]+(k>1?' ×'+k:'')).join('  ')+' ('+par[m].map(o=>nom(o.qui)).join(', ')+')')})}
  S.reactions=null;
  /* 2. les défis d'honneur de la journée */
  const hist=(S.hist||[]).filter(h=>h.s===S.saison);let fini=false;
  (S.defis||[]).forEach(d=>{if(d.etat==='joue'||d.etat==='clos')return;
    const h=hist.find(h=>h.j===d.j&&((h.d===d.de&&h.e===d.vers)||(h.d===d.vers&&h.e===d.de)));
    if(!h){if(d.s!==S.saison||(S.jour||0)>d.j||S.phase!=='saison'){d.etat='clos'}return}
    fini=true;const A=d.de,B=d.vers,e=ENJEUX[d.enjeu];
    if(d.etat!=='accepte'){d.etat='clos';lignes.push(nom(B)+' a décliné le défi d\'honneur de '+nom(A)+' ('+e.nom+'). Prudence ou sagesse ? La tribune hésite encore.');return}
    d.etat='joue';const a=h.d===A?h.sc[0]:h.sc[1],b=h.d===A?h.sc[1]:h.sc[0];d.score=[a,b];
    const k=cleRancune(A,B),rc=(S.rancunes=S.rancunes||{})[k]=S.rancunes[k]||{};rc.n=(rc.n||0)+1;
    let t='Défi d\'honneur : '+nom(A)+' avait défié '+nom(B)+' ('+e.nom+'). '+a+'-'+b+' : ';
    if(a===b){t+='match nul, l\'honneur est sauf des deux côtés.';d.gagnant=null}
    else{const g=a>b?A:B,p=a>b?B:A;d.gagnant=g;rc[g]=(rc[g]||0)+1;t+=e.perd(nom(p),nom(g))+'.';(S.gants=S.gants||{})[g]=S.gants[g]&&S.gants[g].s===S.saison?S.gants[g]:{s:S.saison,n:0};S.gants[g].n++;
      if(d.enjeu==='bonnet')S.bonnet={club:p,s:S.saison,j:S.jour||0};if(d.enjeu==='eloge'){const P=S.teams[p];if(P&&estH(P))G(S,P).eloge={pour:nom(g),j:S.jour||0}}}
    if(rc.n>=2)t+=' Compteur des rancunes : '+nom(A)+' '+(rc[A]||0)+' – '+(rc[B]||0)+' '+nom(B)+'.';
    lignes.push(t);[A,B].forEach(id=>notifs.push({club:id,type:'social',titre:'Défi d\'honneur : '+(d.gagnant===null?'match nul':d.gagnant===id?'gagné !':'perdu…'),corps:t.slice(0,170)}))});
  if(S.defis)S.defis=S.defis.filter(d=>d.etat==='propose'||d.etat==='accepte'||(d.s===S.saison&&(S.jour||0)-d.j<=3));
  /* 3. fin de saison régulière : le Gant de l'honneur */
  if(S.phase==='inter'&&S.gants){const L=Object.entries(S.gants).filter(([id,v])=>v.s===S.saison&&v.n>=2).sort((a,b)=>b[1].n-a[1].n);
    if(L.length&&(L.length===1||L[0][1].n>L[1][1].n)){const T=S.teams[+L[0][0]];palmares(S,T,'Gant de l\'honneur');ligueNews(S,'Le Gant de l\'honneur de la saison '+S.saison+' revient à '+T.court+' : '+L[0][1].n+' défis gagnés.');lignes.push('🥊 Le Gant de l\'honneur de la saison va à '+T.court+' ('+L[0][1].n+' défis d\'honneur gagnés).')}
    S.gants=null}
  /* 4. la journée qu'on vient de jouer devient commentable (on garde de quoi l'afficher sans relire la gazette) */
  const ms=(out.commune.matchs||[]).map(m=>({dom:m.dom,ext:m.ext,score:(m.score||[0,0]).slice(),dom_:m.nomDom||nom(m.dom),ext_:m.nomExt||nom(m.ext)}));
  S.dernJ=ms.length?{cle:S.saison+'-'+(out.commune.jour||0)+(out.commune.amical?'a':''),matchs:ms}:null;
  if(lignes.length){Object.keys(out.par||{}).forEach(k=>{const g=out.par[k];if(!g)return;g.rubriques=g.rubriques||{};g.rubriques.tribune=lignes.slice()});out.commune.tribune=lignes.slice()}
  return notifs}
if(typeof module!=='undefined')module.exports={};
