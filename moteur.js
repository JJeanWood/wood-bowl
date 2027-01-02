'use strict';
/* ================= WOOD BOWL · MOTEUR (aucun accès à la page) ================= */
let R=Math.random;
/* club dirigé par un humain (en solo : le club 0 ; en ligue : chaque ami) */
const estH=T=>!!T&&(T.humain===true||(T.humain===undefined&&T.id===0));
/* Solo ou ligue. En solo, un seul humain (le club 0) et tout ce qui touche à sa gestion est rangé dans S.
   En ligue (S.multi), chaque club humain range la même chose dans T.gest : choix de match, sponsor, rapport du stratège,
   rebondissement en cours, intersaison, etc. G(S,T) renvoie le bon tiroir dans les deux cas. */
const humains=S=>S.multi?S.teams.filter(estH):[S.teams[0]];
const clubsIA=S=>S.multi?S.teams.filter(T=>!estH(T)):S.teams.slice(1);
const G=(S,T)=>S.multi?(T.gest||(T.gest={})):S;
const moiDe=(S,T)=>T||S.teams[0];
const estHId=(S,id)=>id>=0&&estH(S.teams[id]);
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
const U=(a,b)=>a+R()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pl=(n,mot,mots)=>n+' '+(Math.abs(n)>1?(mots||mot+'s'):mot);
/* t5 : jamais de compteur à 0 dans un texte : nbTxt(0,…) donne « aucun … » */
const nbTxt=(n,mot,mots,aucun)=>n?pl(n,mot,mots):(aucun||'aucun '+mot);
/* Labo 10/10 (t5) : la typographie des textes générés. typoFr() élide (de un → d'un, de Le → du, à Les → aux, que il → qu'il),
   et met une majuscule en début de phrase (« un stagiaire » devient « Un stagiaire » après un point). deNom/aNom pour accoler un nom. */
const VOY='AEÉÈÊIÎOÔUÛYaeéèêiîoôuûy';
const elid=t=>t==null?t:String(t)
  .replace(new RegExp("(^|[^\\p{L}'’])([Dd])e (L|l)es ",'gu'),'$1$2es ').replace(new RegExp("(^|[^\\p{L}'’])([Dd])e (L|l)e ",'gu'),'$1$2u ')
  .replace(new RegExp("(^|[^\\p{L}'’])([àÀ]) (L|l)es ",'gu'),(m,a,b)=>a+(b==='à'?'aux ':'Aux ')).replace(new RegExp("(^|[^\\p{L}'’])([àÀ]) (L|l)e ",'gu'),(m,a,b)=>a+(b==='à'?'au ':'Au '))
  .replace(new RegExp("(^|[^\\p{L}'’])([Dd])e (["+VOY+"])",'gu'),"$1$2'$3").replace(new RegExp("(^|[^\\p{L}'’])([Qq])ue (["+VOY+"])",'gu'),"$1$2u'$3");
const typoFr=t=>t==null?t:elid(t).replace(/^(\s*[«"(]?\s*)(\p{Ll})/u,(m,a,b)=>a+b.toUpperCase()).replace(/([.!?…] +[«"(]?\s*)(\p{Ll})/gu,(m,a,b)=>a+b.toUpperCase());
const deNom=n=>elid('de '+n);
const aNom=n=>elid('à '+n);
const maj1=t=>t?String(t).replace(/^(\s*)(\p{Ll})/u,(m,a,b)=>a+b.toUpperCase()):t;
function wpick(arr,w){let t=0;const ws=arr.map((x,i)=>{const k=Math.max(.0001,w(x,i));t+=k;return k});let r=R()*t;for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0)return arr[i]}return arr[arr.length-1]}

/* ---------- Peuples, postes, traits ---------- */
/* LABO : réglages des spécialités de peuple et de la fréquence des blessures (voir LABO.md, « tour des pouvoirs ») */
/* Labo 10/10 : équilibre des peuples (orques 38 % → ~49 %, elfes/gobelins/nains ramenés vers 52 %) ; humains et elfes noirs inchangés */
const PEUPLE_K={nain:.01,orque:.017,gob:.1};
const SPE={arme:1200,coup:1.2,blesse:.14,grave:.033,mort:.008,asn:450,orque:90,esquive:200,nainMax:.6,humain:5000};
/* 27/12 (Juju) : réglages des peuples, regroupés ici. Elfes noirs : asnMax assassinat tenté par match et par équipe (avant : 2), quel que soit leur nombre
   (la légende « Lame dans l'ombre » compte aussi) ; le garde du corps (ordre « Protéger ») arrête un assassinat gardeAsn fois (avant : 1 sur 4) ;
   esquive des elfes : spécialité / SPE.esquive (avant : 380) ; Intimidant : DONS_K.intim .90 (avant : .96). Mesures : labo10/regles_2712.md. */
/* 28/12 (audit, Juju) : L'ÉQUILIBRE DES PEUPLES, blessures comprises (cible 47-53, labo10/equilibre2812/). On remonte les faibles au lieu de punir les forts :
   elfe : fragilité elfeFrele (avant 1,5) ; quand il esquive une charge, il repart avec le ballon (elfeRepart d'attaque pendant deux temps) ; chaque elfe titulaire : elfeAtt ;
   gobelin : fragilité gobFrele (avant 1,35) ; chaque gobelin titulaire : gobAtt en attaque, gobDef en défense ; nain : nainAtt ; humain : humBase par humain, trois au plus (avant ,012). */
const EQ_K={elfeFrele:1.35,elfeRepart:.15,elfeAtt:.01,elfeDef:.004,gobFrele:1.15,gobAtt:.014,gobDef:.005,nainAtt:.021,humBase:.003};
const PEUPLES_K={asnMax:1,gardeAsn:.5};
const RACES={
  humain:{nom:'Humain',pl:'Humains',base:{f:50,v:50,t:50},atout:"Bosseurs : progressent plus vite à l'entraînement.",faible:"Aucun don particulier : ni très forts, ni très rapides.",pouvoir:"Polyvalents : chaque humain titulaire renforce un peu l'attaque et la défense. Médiateurs : un humain apaise les rivalités entre peuples.",allies:['nain','elfe'],rivaux:[]},
  orque:{nom:'Orque',pl:'Orques',base:{f:70,v:44,t:36},atout:'Cogneurs nés : leurs charges blessent plus souvent, et chaque orque titulaire intimide l\'adversaire.',faible:"Indisciplinés : l'arbitre les remarque plus souvent.",pouvoir:'',allies:['gobelin'],rivaux:['nain']},
  nain:{nom:'Nain',pl:'Nains',base:{f:64,v:39,t:48},atout:'Coriaces : rarement blessés, récupèrent vite, et chaque nain titulaire renforce la défense.',faible:'Lents : peu dangereux balle en main.',pouvoir:'',allies:['humain','halfelin'],rivaux:['orque','gobelin']},
  elfe:{nom:'Elfe',pl:'Elfes',base:{f:32,v:59,t:61},atout:"Virtuoses : les meilleurs passeurs et coureurs-nés du royaume.",faible:'Délicats : ils se blessent facilement. Mais un elfe qui esquive une charge relance aussitôt son équipe.',pouvoir:'',allies:['humain'],rivaux:['elfenoir']},
  elfenoir:{nom:'Elfe noir',pl:'Elfes noirs',base:{f:42,v:58,t:52},atout:'Cruels : leurs coups visent le meilleur joueur adverse.',faible:"Sournois mais repérés : l'arbitre les surveille.",pouvoir:'',allies:['gobelin'],rivaux:['elfe']},
  gobelin:{nom:'Gobelin',pl:'Gobelins',base:{f:31,v:65,t:48},atout:'Fourbes : tentent des buts en douce.',faible:'Petits : un coup bien placé les envoie à l\'infirmerie.',pouvoir:'',allies:['orque','elfenoir'],rivaux:['nain']}
};
/* LABO (08/12) : les halfelins, petits cuisiniers. Sans rivaux ni alliés : tout le monde les aime, personne ne les craint. */
/* 15/12 (décision de Juju) : un seul Labo, et ce qui est EN PAUSE ou EN ESSAI.
   - En pause (ni dans le Labo, ni dans l'appli) : les peuples halfelins, rats et Chaos (le Chaos ne sert qu'au pacte et à Grexouille), les magiciens, les pactes entre coachs.
     Le code reste là, prêt à revenir ; les vieilles sauvegardes qui en contiennent se chargent toujours.
   - En essai (Labo seulement, jamais dans l'appli ni sur le serveur) : ce que Juju veut tester avant (taverne, petits événements…), voir essai(). */
const PEUPLES_EN_PAUSE=['halfelin','rat','chaos'],MAGES_EN_PAUSE=true,PACTES_COACHS_EN_PAUSE=true;
/* 21/12 (Juju) : mis DE CÔTÉ pour plus tard, le code reste en place. TROISQ_EN_PAUSE : plus aucun trois-quarts créé (marché, draft, espoirs, renforts), plus de reconversion,
   le poste disparaît des listes et des aides ; un trois-quarts déjà présent dans une sauvegarde reste jouable. COHESION_EN_PAUSE : plus de stage de cohésion (écran, geste de ligue). */
const TROISQ_EN_PAUSE=true,COHESION_EN_PAUSE=true;
/* 25/12 (Juju : « le jeu est devenu trop compliqué ») : mis EN PAUSE, le code reste en place, les choix déjà enregistrés restent dans les sauvegardes, inertes.
   EVOLUTIONS_EN_PAUSE : plus d'évolutions des plans (les « styles », SPE_K) : aucun effet en match, plus de carte sur le plateau, de ligne au courrier, de stage tactique,
   ni de choix par l'ordinateur ou l'intendant ; la maîtrise PAR STRATÉGIE (T.strat.xpPlan, qui ne servait qu'à elles) continue d'être tenue mais ne s'affiche plus :
   une seule jauge, celle de la famille. CONNAISSANCE_EN_PAUSE : ce qu'un joueur connaît d'un plan (p.pm, PM_K) ne compte plus et ne s'affiche plus. */
const EVOLUTIONS_EN_PAUSE=true,CONNAISSANCE_EN_PAUSE=true;
/* 27/12 (Juju : « on peut complètement enlever la partie où on fait des paris sur les autres équipes ») : plus de paris en po ni de pronostics 1/N/2 sur les matchs
   des autres (taverne, trophées du devin et du bookmaker, questions du bilan). Le moteur et le serveur refusent, une mise déjà posée est rendue une fois (rembourserParis).
   L'événement « Le bookmaker gobelin » (vestiaire) et le registre des pronostics de la gazette (regP) sont autre chose : ils restent. */
const PARIS_EN_PAUSE=true;
/* 30/12 (Juju : « la tribune des coachs, ça sert à rien, faut enlever ça… simplifie ») : défis d'honneur (solo et ligue), réactions et leur rubrique de la gazette. Code gardé. */
const TRIBUNE_EN_PAUSE=true;
const LEG_EN_PAUSE=['L38','L39','L40','L41','L42','L43','L44','L45','L46'],LEG_EN_ESSAI=['L37'];
const essai=()=>typeof window!=='undefined'&&!!window.LABO;
RACES.halfelin={nom:'Halfelin',pl:'Halfelins',base:{f:30,v:52,t:57},atout:"Cuisiniers : depuis le banc, ils servent le goûter à la mi-temps (+2 % en attaque et en défense en 2e mi-temps chacun, deux au plus) et font récupérer de la forme après le match.",faible:"Tout petits : ils ne font peur à personne, mais les coups au hasard les visent deux fois moins.",pouvoir:'',allies:['nain'],rivaux:[]}; /* LABO (10/12) : alliés des nains (le Banquet) ; leur rival viendra avec les morts-vivants */
/* LABO : les mastodontes. Ce ne sont pas un peuple : ils n'occupent que le poste de pilier, chacun d'une espèce à part. */
RACES.mastodonte={nom:'Mastodonte',pl:'Mastodontes',base:{f:66,v:44,t:40},atout:"Énormes : chacun est d'une espèce à part, avec sa particularité.",faible:"Ils ne comptent pour aucun peuple : ni sang pur, ni clan, ni alliés.",pouvoir:'',allies:[],rivaux:[]};
const ESPECES={
  briscard:{nom:'Vieux briscard',f:0,v:0,t:0,effet:"Barnabus Crâne-Fêlé, joueur mythique : personne ne meurt sous sa garde.",fx:{},unique:true},
  ogre:{nom:'Ogre',f:6,v:-2,t:-4,effet:"Frappe le plus fort de tous : ses charges blessent plus souvent.",fx:{cast:1.12}},
  sanglier:{nom:'Sanglier-garou',f:2,v:6,t:-6,effet:"Charge tout droit : il ouvre encore plus les côtés à ses coureurs.",fx:{att:1.03}},
  troll:{nom:'Troll',f:4,v:0,t:-6,effet:"Se régénère : ses blessures guérissent deux fois plus vite.",fx:{regen:true}},
  crapaud:{nom:'Crapaud géant',f:0,v:-4,t:8,effet:"Gobe le ballon : son équipe a un peu plus souvent la possession.",fx:{poss:.03}},
  golem:{nom:'Golem de pierre',f:8,v:-8,t:-6,effet:"Ne se fatigue jamais, et encaisse les coups sans broncher.",fx:{infatigable:true,dur:true}},
  ours:{nom:'Ours des cavernes',f:5,v:2,t:-6,effet:"Somnole en début de match, enragé en fin de match : sa défense monte quand le match avance.",fx:{def:1.02}},
  minotaure:{nom:'Minotaure',f:6,v:0,t:-6,effet:"Voit rouge à domicile : son équipe y attaque plus fort.",fx:{domAtt:1.05}},
  geant:{nom:'Géant des collines',f:7,v:-6,t:-4,effet:"Si grand qu'il protège aussi ses coureurs des coups, pas seulement ses passeurs.",fx:{protegeCou:true}},
  arbre:{nom:'Homme-arbre',f:6,v:-10,t:-2,effet:"Prend racine : la défense de son équipe ne recule plus.",fx:{def:1.04}},
  cerf:{nom:'Cerf ancestral',f:-6,v:14,t:0,effet:"Le seul pilier rapide, mais le plus fragile.",fx:{att:1.02,fragile:true}},
  gargouille:{nom:'Gargouille',f:3,v:2,t:-4,effet:"Terrorise : l'adversaire attaque un peu moins bien.",fx:{peur:.97}}
};
/* LABO : espèce unique de la légende d'Adrien (jamais tirée au hasard) */
/* LABO (08/12) : l'éléphant rose, espèce unique de la légende Barrigou (jamais tiré au hasard) */
ESPECES.elephant={nom:'Éléphant rose',f:6,v:-6,t:-2,effet:"Les adversaires croient avoir trop bu : ils voient des éléphants roses et attaquent moins bien.",fx:{peur:.945},unique:true};
ESPECES.tortue={nom:'Tortue-dragon',f:7,v:-10,t:-2,effet:"Carapace de pierre : rien ne la traverse.",fx:{def:1.02},unique:true};
const ESPECE_IDS=Object.keys(ESPECES).filter(k=>!ESPECES[k].unique);
const fxPilier=P=>{const p=P.find(x=>x.poste==='Pilier'&&!x.temp&&x.espece);return p?ESPECES[p.espece].fx:{}};
/* LABO : le Chaos, peuple d'un seul joueur (la légende de Greg's) : jamais tiré au hasard */
/* LABO (12/12) : le Chaos devient un vrai peuple. Chaque joueur naît avec une créature (sa mutation) et son pouvoir ; il peut encore muter au fil des matchs. */
RACES.chaos={nom:'Chaos',pl:'Chaos',base:{f:52,v:50,t:44},atout:"Mutants : chaque joueur du Chaos est une créature différente, avec son propre pouvoir (cornes, tentacules, tête de bouc, troisième œil, corps instable), et il peut encore muter.",faible:"On se méfie d'eux : ils s'entendent mal au vestiaire (sauf avec les orques et les gobelins), et l'arbitre les a à l'œil.",pouvoir:'mutation',allies:['orque','gobelin'],rivaux:[]};
/* LABO (13/12, idée de Juju) : les rats. Leur pouvoir : ils ne prennent qu'une demi-place (12 rats sur le terrain au plus, 20 dans l'effectif). */
RACES.rat={nom:'Rat',pl:'Rats',base:{f:44,v:63,t:48},atout:"Nuée : chaque rat ne prend qu'une demi-place, sur le terrain comme dans l'effectif. Deux rats pour le prix d'un joueur, ou presque.",faible:"Légers : chacun ne compte que pour un demi-joueur, et un bon coup en sort un à chaque fois.",pouvoir:'',allies:['gobelin'],rivaux:['halfelin']};
const RACE_IDS=Object.keys(RACES).filter(r=>r!=='mastodonte'&&!PEUPLES_EN_PAUSE.includes(r));
/* ================= LABO (14/12, idée de Juju, pour Greg's) : le pacte du Chaos =================
   Un happening du commissaire : l'Avatar du Chaos propose un pacte. Le club sacrifie 1 à 3 joueurs (pas une légende) ;
   chacun est remplacé par un joueur du Chaos du même poste, plus fort (+8 au poste), avec sa mutation.
   À 3 sacrifices, l'Avatar lui-même rejoint le club : un passeur mythique qui aide à marquer (+5 % en attaque,
   et parfois un but « du Grand Dessein »), sans rien ajouter aux coups. Sa contrepartie : à l'issue d'un match sur six
   environ, il dévore un joueur de son propre club. On peut le renvoyer quand on veut (sans indemnité). */
const PACTE={bonus:10,max:3,devore:1/6,att:1.04,but:.25,avatar:12};
const AVATAR_NOM="Xal'Zarath, Avatar du Chaos";
function ajusterNote(p,cible){for(let k=0;k<60&&Math.abs(notePoste(p)-cible)>1;k++){const d=notePoste(p)<cible?1:-1;STATS.forEach(s=>{p[s]=clamp(p[s]+d,10,97);p.cap[s]=Math.max(p.cap[s],p[s]+2)})}bornerJoueur(p)}
function joueurDuPacte(S,old){const p=nouveauJoueur(S,'chaos',0,{poste:old.poste,sexe:old.sexe});ajusterNote(p,Math.min(92,notePoste(old)+PACTE.bonus));p.age=ri(22,28);p.chaos=true;p.sal=salaire(p);
  if(typeof assurerCarriere==='function')assurerCarriere(p);return p}
function creerAvatar(S){const p=nouveauJoueur(S,'chaos',0,{poste:'Passeur',sexe:'m'});p.nom=AVATAR_NOM;(S._sexe||(S._sexe={}))[p.nom]='m';
  p.mut='possede';p.f=45;p.v=70;p.t=80;p.sp=72;STATS.forEach(k=>{p.cap[k]=Math.max(p.cap[k],p[k]+2)});p.cap.sp=Math.max(p.cap.sp||0,90);
  ajusterNote(p,Math.min(95,noteMediane(S)+PACTE.avatar+(5))); /* LABO (15/12) : un peu plus fort à l'arrivée, c'est un mythique */ /* très fort, mais à l'échelle de la ligue (réglé par simulation) */
  p.pv='avatar';p.mythe=true;p.chaos=true;p.trait='aucun';p.age=27;p.sal=0;p.salFixe=0;p.tete='leg/avatar_chaos';if(typeof assurerCarriere==='function')assurerCarriere(p);return p}
const aAvatar=T=>T&&T.joueurs.find(p=>p.pv==='avatar'&&!p.mort);
function signerPacte(S,T,ids){const g=G(S,T);if(!g.pacteChaos||g.pacteChaos.fait)return'Aucun pacte en attente.';
  ids=[...new Set((ids||[]).map(Number))].slice(0,PACTE.max);if(!ids.length)return'Choisissez au moins un joueur à sacrifier.';
  const L=ids.map(id=>T.joueurs.find(p=>p.id===id));if(L.some(p=>!p||p.leg||p.temp||p.pret||p.loc||p.mercenaire||p.mort||p.pv==='avatar'))return'On ne sacrifie ni une légende, ni un joueur de passage.';
  const nouveaux=[];L.forEach(old=>{const p=joueurDuPacte(S,old);old.mort=true;old.mortInfo={par:'l\'Avatar du Chaos',sacrifice:true};enterrerSacrifie(S,T,old);arriver(p,0);T.joueurs.push(p);varierTetes(T,p);nouveaux.push(p)});
  let txt=L.map(p=>p.nom).join(', ')+(L.length>1?' ont été sacrifiés':' a été sacrifié')+'. Le Chaos envoie '+nouveaux.map(p=>p.nom+' ('+MUTS[p.mut].nom.toLowerCase()+')').join(', ')+'.';
  /* 14/12 : à 3 sacrifices, l'Avatar frappe à la porte (on peut libérer une place pour lui). Un seul Avatar dans la ligue à la fois. */
  if(L.length>=3){const ailleurs=S.teams.find(x=>aAvatar(x));if(ailleurs)txt+=' Trois âmes… mais '+AVATAR_NOM+' joue déjà pour '+ailleurs.court+'. Il viendra peut-être plus tard.';
    else{const a=creerAvatar(S);g.evt={k:'invite',titre:AVATAR_NOM+' frappe à la porte',p:a,cout:0,perso:true,texte:'Trois âmes ont été offertes. '+AVATAR_NOM+' entre sans frapper (enfin, presque) : « Je jouerai pour vous. Je ne demande pas d\'or. Juste… de quoi manger, de temps en temps. » S\'il n\'y a pas de place, libérez-en une : il attendra à la porte.',oui:'L\'accueillir',non:'Le renvoyer dans le néant'};txt+=' Trois âmes : '+AVATAR_NOM+' en personne frappe à la porte.'}}
  g.pacteChaos={fait:true,saison:S.saison,n:L.length};gaz(g,'Pacte du Chaos signé. '+txt);
  if(S.multi)ligueNews(S,'Une odeur de soufre flotte sur '+T.court+' : le club a signé un pacte avec le Chaos. '+txt);return null}
/* le sacrifié quitte l'effectif tout de suite (sa place est libre) et rejoint le mémorial, comme un joueur mort au match */
function enterrerSacrifie(S,T,p){const j=(S.jour||0)+1;const m={nom:p.nom,club:T.court,saison:S.saison,jour:j,buts:p.buts,race:p.race,tete:p.tete,leg:p.leg,par:AVATAR_NOM,moi:estH(T)};if(S.multi)m.cid=T.id;(S.morts=S.morts||[]).push(m);
  if(estH(T)&&typeof noterDeuil==='function')noterDeuil(S,p,j,false,T);const i=T.joueurs.indexOf(p);if(i>=0)T.joueurs.splice(i,1)}
function refuserPacte(S,T){const g=G(S,T);if(!g.pacteChaos||g.pacteChaos.fait)return'Aucun pacte en attente.';g.pacteChaos=null;gaz(g,'L\'Avatar du Chaos est reparti dans un nuage de soufre. Il a dit qu\'il reviendrait. Ils disent tous ça.');return null}
/* après les matchs : le festin de l'Avatar (un match sur six environ) */
function festinAvatar(S,jour){S.teams.forEach(T=>{const a=aAvatar(T);if(!a||R()>=PACTE.devore)return;
  const V=T.joueurs.filter(p=>p!==a&&!p.leg&&!p.temp&&!p.pret&&!p.loc&&!p.mercenaire&&!p.mort);if(V.length<=6)return;const v=pick(V);
  v.mort=true;v.mortInfo={par:AVATAR_NOM,devore:true,club:T.court,clubNom:T.nom};const g=G(S,T);
  const fort=true; /* LABO (15/12) : chaque âme dévorée le rend plus fort (+3 partout, de la forme) */
  if(fort){STATS.forEach(k=>{a[k]=Math.min(99,a[k]+3);a.cap[k]=Math.max(a.cap[k]||0,Math.min(99,a[k]+2))});a.forme=Math.min(100,(a.forme||0)+15);a.ames=(a.ames||0)+1}
  if(estH(T))(g.lignesGaz=g.lignesGaz||[]).push('Au retour du match, '+AVATAR_NOM+' avait faim. '+v.nom+' n\'est jamais ressorti du vestiaire.'+(fort?' L\'Avatar en sort plus fort : +3 partout, et l\'œil qui brille.':''));
  if(S.multi)ligueNews(S,'Horreur chez '+T.court+' : l\'Avatar du Chaos a dévoré '+v.nom+'. Le pacte a un prix.')})}

/* les cinq créatures du Chaos : retouches de notes, poids selon le poste, pouvoir en match */
const MUTS={
  demon:{nom:'Démon à cornes',f:11,v:0,t:-4,poids:{Cogneur:4,Coureur:1,Passeur:.5},desc:"Il charge plus souvent et ses charges blessent plus fort (+40 %, et encore plus avec la spécialité), mais l'arbitre le repère plus souvent."},
  tentacule:{nom:'Tentacules',f:-2,v:3,t:16,poids:{Cogneur:1,Coureur:2,Passeur:3},desc:"Ses tentacules arrachent parfois le ballon au moment où l'adversaire va marquer (une fois par match : environ 1 chance sur 5, plus avec la spécialité)."},
  bouc:{nom:'Tête de bouc',f:5,v:4,t:-8,poids:{Cogneur:3,Coureur:2,Passeur:.5},desc:"Une fois par match, il fonce tête baissée sur un adversaire au hasard, même un pilier, même protégé. Il peut le blesser, sinon il le sonne (l'équipe adverse perd 4 % un moment)."},
  possede:{nom:'Troisième œil',f:-4,v:7,t:8,poids:{Cogneur:1,Coureur:2,Passeur:2},desc:"Il voit venir les coups : il en esquive environ 1 sur 4 (plus avec la spécialité)."},
  instable:{nom:'Corps instable',f:3,v:4,t:4,poids:{Cogneur:2,Coureur:2,Passeur:2},desc:"Son corps change d'un match à l'autre : au coup d'envoi, toutes ses notes montent ou baissent de 6 à 16 %. Un jour monstre, un jour mollusque."}};
const MUT_IDS=Object.keys(MUTS);
const MUT_K={demonCoup:1.4,demonChoix:1.4,demonCarton:.04,tentacule:.2,boucBless:.32,boucCarton:.25,boucSonne:.96,possede:.25,instMin:.06,instMax:.16,muter:.05,muterBon:.6};
const kMut=p=>1+(p.sp||0)/100; /* la spécialité « Mutation » renforce le pouvoir de la créature */
/* ---------- Spécialités de peuple : une 4e jauge qu'on entraîne à part ---------- */
const SPECIALITES={
  rat:{nom:'Nuée',desc:"Ne prend qu'une demi-place sur le terrain et dans l'effectif. À 60 de spécialité, il ne prend plus qu'un tiers de place dans l'effectif (le banc devient une fourmilière)."},
  chaos:{nom:'Mutation',desc:"Renforce le pouvoir de sa créature (+1 % par point) et le fait muter plus souvent après les matchs. Personne ne sait vraiment où ça s'arrête."},
  humain:{nom:'Touche-à-tout',desc:"S'entraîner en spécialité fait progresser un peu la force, la vitesse et l'adresse en même temps. Plus la spécialité est haute, plus ces petits gains sont fréquents."},
  orque:{nom:'Grosse brute',desc:"Charge plus souvent et frappe plus fort. Revers : l'arbitre le repère plus facilement."},
  nain:{nom:'Tête de pioche',desc:"Peut encaisser une blessure comme si de rien n'était : il se relève, s'époussette et continue."},
  elfe:{nom:'Pas de danse',desc:"Peut esquiver complètement une charge adverse, d'une pirouette : une fois sur quatre avec 50 de spécialité, presque une sur deux avec 90."},
  elfenoir:{nom:'Assassinat',desc:"À partir de 20, peut frapper en douce le meilleur joueur adverse (ou sa cible), avec des coups bien plus graves. De plus en plus souvent à mesure que la spécialité monte, et parfois mortel. Un seul assassinat tenté par match pour toute l'équipe."},
  halfelin:{nom:'Cuisine',desc:"Depuis le banc, il sert le goûter à la mi-temps : +2 % en attaque et en défense en 2e mi-temps (+0,5 % tous les 25 points de spécialité). Après le match, ses titulaires récupèrent 3 points de forme de plus (+1 tous les 25 points). Deux cuisiniers au plus comptent. Petit : les coups au hasard le visent deux fois moins."},
  gobelin:{nom:'Arme secrète',desc:"Une fois par match, peut sortir un engin de sa fabrication : ça blesse un adversaire, ça fait pschitt, ou ça lui explose au nez. Aide aussi les buts en douce."}
};
/* LABO (15/12, idée de Juju) : les morts-vivants, débloqués quand Krom se réveille. En attente des portraits (ComfyUI) :
   tant que MORTS_VIVANTS_PRETS est faux, ils ne sont ni au marché ni au centre de formation. Défini après RACE_IDS : jamais dans la liste des peuples. */
const MORTS_VIVANTS_PRETS=false;
RACES.mortvivant={nom:'Mort-vivant',pl:'Morts-vivants',base:{f:58,v:38,t:44},atout:"Increvables : une blessure les gêne à peine, et la peur qu'ils inspirent fait trembler les passeurs adverses.",faible:"Lents et raides : la vitesse leur fait défaut, et la foule les siffle.",pouvoir:'',allies:[],rivaux:['elfe','humain']};
SPECIALITES.mortvivant={nom:'Déjà mort',desc:"Une blessure grave sur trois devient une blessure légère : on ne tue pas deux fois un mort."};
const NIV_SPE=sp=>sp>=75?'Maître':sp>=50?'Expert':sp>=25?'Confirmé':'Novice';
const POSTES={
  Cogneur:{pl:'Cogneurs',court:'COG',mod:{f:13,v:-5,t:-8},role:"Défend, plaque et fait mal. Vit de sa force. Rarement dangereux balle en main."},
  Coureur:{pl:'Coureurs',court:'COU',mod:{f:-5,v:13,t:-4},role:"Porte la balle et marque la plupart des buts. Vit de sa vitesse."},
  Passeur:{pl:'Passeurs',court:'PAS',mod:{f:-8,v:-3,t:13},role:"Fait jouer les autres : sans lui, l'attaque tourne en rond. Vit de son adresse."},
  /* LABO : le gros du milieu. Un seul sert à la fois ; personne n'est obligé d'en avoir un. */
  Pilier:{pl:'Piliers',court:'PIL',mod:{f:19,v:-15,t:-12},role:"Le gros du milieu de terrain, l'ancre de l'équipe (+5 % en défense). Tant qu'il est debout : +4,5 points de possession (deux piliers au plus), il se jette devant les coups destinés à ses coéquipiers (même les coups visés, parfois) et les encaisse d'un cran moins grave, ses coéquipiers fatiguent 15 % moins vite, et il ouvre les côtés à vos coureurs (+10 % pour eux). Il frappe très fort. Mais il est très lent, et s'il sort, l'équipe s'effondre (−7 % jusqu'à la fin du match). À trois piliers, ils se marchent dessus."} /* 17/12 (étape 3) : la refonte du pilier (labo10/pilier.md) */
};
const POSTE_IDS=['Cogneur','Coureur','Passeur','Pilier'];
/* les quatre postes de base : ceux qui comptent pour les styles et pour « il vous manque un… » */
const POSTES_BASE=['Cogneur','Coureur','Passeur'];
const AFF={chaos:[1,1,1,0],humain:[1.5,1,1,.35],orque:[6,2,1,1.1],nain:[5,1,3,.9],elfe:[1.5,4,5,.05],elfenoir:[3,5,3,.1],gobelin:[1.5,6,2,.03]};
SPECIALITES.mastodonte={nom:'Masse',desc:"Plus sa masse grandit, plus il est dur à faire tomber : il encaisse mieux les coups."};
AFF.mastodonte=[0,0,0,1];
/* LABO (08/12) : le magicien, 5e poste, dans tous les peuples (5e colonne d'AFF) ; les halfelins */
AFF.halfelin=[.4,4,3.5,0];
AFF.chaos=[3.2,2.2,1.4,0]; /* LABO (12/12) : le Chaos, surtout des cogneurs et des coureurs */
AFF.rat=[1.6,4.5,2.2,0,.5]; /* LABO (13/12) : les rats, surtout des coureurs */
Object.assign(AFF.humain,{4:.5});Object.assign(AFF.orque,{4:.35});Object.assign(AFF.nain,{4:.35});Object.assign(AFF.elfe,{4:.45});Object.assign(AFF.elfenoir,{4:.45});Object.assign(AFF.gobelin,{4:.45});Object.assign(AFF.halfelin,{4:.6});AFF.chaos[4]=0;AFF.mastodonte[4]=0;
POSTES.Magicien={pl:'Magiciens',court:'MAG',mod:{f:-16,v:-10,t:2},role:"Lance un sort à chaque mi-temps (un seul sort depuis le banc, au risque d'être vu par l'arbitre). Sa magie (la spécialité) grandit avec l'âge. Pour le reste, il casse comme du verre."};
if(!MAGES_EN_PAUSE)POSTE_IDS.push('Magicien');
/* LABO (17/12, idée de Juju) : le TROIS-QUARTS, polyvalent. Au coup d'envoi il joue le rôle du poste qui manque le plus (titulaire absent, sinon
   le poste le plus faible), à TROISQ_K.eff de l'apport d'un spécialiste aux mêmes notes ; entré du banc, il prend le rôle du sortant.
   Contrepartie voulue : il ne compte JAMAIS pour les conditions de poste des signatures (il compte pour les peuples, l'âge, l'ancienneté, le banc).
   part : environ 13 % des nouveaux joueurs. labo10/troisquarts.md */
const TQ='Trois-quarts';
const TROISQ_K={eff:.88,part:.13};
POSTES[TQ]={pl:'Trois-quarts',court:'3/4',mod:{f:1,v:1,t:1},role:"Bouche-trou de luxe : il prend la place qui manque. Au coup d'envoi, il joue le poste qui manque le plus à l'équipe (celui d'un titulaire absent, sinon le plus faible), presque aussi bien qu'un spécialiste (environ 88 %) ; s'il entre en cours de match, il prend le rôle de celui qui sort. Mais il ne compte pour aucune combinaison de postes des signatures."};
if(!TROISQ_EN_PAUSE)POSTE_IDS.push(TQ);
const AFF_IDX={Cogneur:0,Coureur:1,Passeur:2,Pilier:3,Magicien:4};
/* l'affinité d'un peuple pour un poste (par nom : POSTE_IDS n'a pas toujours le magicien) ; jamais de trois-quarts mastodonte */
function affDe(race,po){const A=AFF[race]||[1,1,1,0,0];if(po===TQ){if(race==='mastodonte')return 0;const s=POSTE_IDS.filter(x=>x!==TQ).reduce((t,x)=>t+(A[AFF_IDX[x]]||0),0);return s*TROISQ_K.part/(1-TROISQ_K.part)}return A[AFF_IDX[po]]||0}
/* un poste au hasard, uniforme entre les postes de spécialiste, un trois-quarts de temps en temps */
function posteAuHasard(){const tq=R()<TROISQ_K.part;return tq&&!TROISQ_EN_PAUSE?TQ:pick(POSTE_IDS.filter(x=>x!==TQ))}
/* ce que les clubs cherchent : 3 cogneurs (ou 2 et un pilier), 2 coureurs, 1 passeur. Le marché en propose dans les mêmes proportions, pour qu'aucun poste ne soit plus dur à trouver qu'un autre. */
const DEMANDE={Cogneur:3,Coureur:2,Passeur:1,Pilier:.65,Magicien:.35,'Trois-quarts':.9};
/* LABO : 7 joueurs sur le terrain, à 7 places fixes ; l'effectif monte à 11 */
const NB_TIT=6,EFF_IA=10; /* 17/12 (étape 2, réserve) : l'ordinateur aligne 6 titulaires et 4 remplaçants */
/* 17/12 (étape 2, décision de Juju) : LA RÉSERVE. L'effectif monte à 14 : 6 titulaires, un banc de BANC_MAX au plus (la feuille de match),
   une réserve de RESERVE_MAX au plus. La réserve ne joue pas, n'entre jamais en remplacement, n'apporte aucun bonus d'équipe,
   s'entraîne avec tout le monde, touche son salaire plein, et râle comme un remplaçant qui ne joue pas. */
const BANC_MAX=4,RESERVE_MAX=4;
const enReserve=p=>!!(p&&p.reserve&&!p.titulaire);
/* range un club humain : jamais plus de BANC_MAX remplaçants valides sur la feuille (les derniers du banc descendent en réserve s'il y a de la place),
   jamais plus de RESERVE_MAX en réserve, jamais titulaire et en réserve à la fois. Renvoie les joueurs descendus en réserve. */
/* 27/12 : remet une liste de joueurs dans l'ordre d'une liste d'identifiants (ordres de ligue : la compo, le banc et la réserve gardent le même ordre partout) ; null sans liste valable */
function rangerSelon(L,ids){if(!Array.isArray(ids)||!ids.length)return null;const R=new Map();ids.slice(0,60).forEach((id,i)=>{if(!R.has(id))R.set(id,i)});const r=p=>R.has(p.id)?R.get(p.id):999;
  return L.map((p,i)=>[p,i]).sort((a,b)=>r(a[0])-r(b[0])||a[1]-b[1]).map(x=>x[0])}
/* 01/01/2027 (Juju : « il est dit 4 sur 4 alors qu'il n'y a que 3 joueurs, et ça ne lui propose qu'un échange ») : les places prises sur le banc sont celles qu'on VOIT :
   les remplaçants en état de jouer. Ni un blessé, un suspendu ou un absent, ni celui qui entre d'office à la place d'un titulaire manquant. (Remplace la règle du 19/12.) */
const surBanc=T=>T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!p.krom&&!p.titulaire&&!p.reserve&&dispo(p));
const entresOffice=T=>Math.max(0,NB_TIT-Math.round(places(T.joueurs.filter(p=>p.titulaire&&!p.temp&&dispo(p)))));
const bancPris=T=>{const n=surBanc(T).length;return n-Math.min(n,entresOffice(T))};
function rangerReserve(T){if(!T||!T.joueurs)return[];const out=[];
  T.joueurs.forEach(p=>{if(p.reserve&&(p.titulaire||p.mort||p.temp||p.pret||p.mercenaire||p.krom))delete p.reserve});
  let R0=T.joueurs.filter(p=>p.reserve);while(R0.length>RESERVE_MAX){delete R0.pop().reserve}
  const banc=surBanc(T),max=BANC_MAX+entresOffice(T);
  while(banc.length>max&&R0.length<RESERVE_MAX){const p=banc.pop();p.reserve=true;delete p.auBanc;R0.push(p);out.push(p)}
  return out}
/* LABO (13/12, idée de Juju) : les rats ne prennent qu'une demi-place sur le terrain (jusqu'à 12 rats en jeu),
   et une demi-place dans l'effectif, voire un tiers quand leur spécialité est haute. Tout ce qui comptait des joueurs compte désormais des places. */
const RAT_SP_TIERS=60,EPS_PL=1e-6;
const placeDe=p=>p&&p.race==='rat'&&!p.temp?.5:(p&&p.temp&&p.race==='rat'?.5:1);
const placeBanc=p=>p&&p.race==='rat'?((p.sp||0)>=RAT_SP_TIERS?1/3:.5):1;
const places=(L,f)=>L.reduce((s,p)=>s+(f||placeDe)(p),0);
const tientDans=(L,p,max,f)=>places(L,f)+(f||placeDe)(p)<=(max==null?NB_TIT:max)+EPS_PL;
const effPlaces=T=>{const L=T.joueurs.filter(p=>!p.mort&&!p.mercenaire&&!p.krom),n=places(L,placeBanc);
  /* 01/01 : un joueur prêté à un ami garde sa place chez lui (T.dehors) ; un joueur emprunté en prend une ; un prêt croisé n'en prend pas deux */
  return T.dehors&&T.dehors.length?Math.max(n,places(L.filter(p=>!p.loc).concat(T.dehors),placeBanc)):n}; /* 15/12 : Krom non plus, il vient en plus */ /* le mercenaire d'un soir ne prend pas de place : il repart après le match */
const effectifPlein=(T,p)=>effPlaces(T)+(p?placeBanc(p):1)>MAX_EFFECTIF+EPS_PL;
/* LABO (15/12, idée de Juju) : la place « en attente ». Un joueur acheté avec un effectif complet attend, réservé au club,
   sans salaire et sans limite de temps. Il rejoint l'équipe dès qu'une place se libère (renvoi, vente, départ, décès).
   Une seule place : tant qu'elle est prise, on ne peut ni acheter ni enchérir avec un effectif complet. */
const attenteDe=(S,T)=>(S&&T&&G(S,T).attente)||null;
const peutRecruter=(S,T,p)=>!effectifPlein(T,p)||!attenteDe(S,T);
const MSG_ATTENTE='Effectif complet, et votre place en attente est déjà prise : libérez une place d\'abord.';
function recruter(S,T,p){if(effectifPlein(T,p)){p.titulaire=false;G(S,T).attente=p;return'attente'}T.joueurs.push(p);varierTetes(T,p);return'equipe'}
function rangerAttente(S,T){if(!S||!T)return null;const g=G(S,T),p=g.attente;if(!p||effectifPlein(T,p))return null;delete g.attente;p.titulaire=false;T.joueurs.push(p);varierTetes(T,p);return p}
function renoncerAttente(S,T){const g=G(S,T),p=g.attente;if(!p)return'Personne en attente.';delete g.attente;return p.nom+' repart sans rien demander.'}
const fmtPlaces=x=>{const r=Math.round(x*6)/6;return Number.isInteger(r)?String(r):(Math.abs(r-Math.round(r*2)/2)<.01?String(Math.round(r*2)/2).replace('.',','):r.toFixed(1).replace('.',','))};
const MIN_POSTE={Cogneur:3,Coureur:2,Passeur:1,'Trois-quarts':0};
const PLACES=['Passeur','Coureur','Coureur','Cogneur','Cogneur','Cogneur'];
const TRAITS={
  aucun:{nom:'',desc:'Rien à signaler.'},
  brute:{nom:'Brute',desc:"Cherche la bagarre : frappe plus souvent, et l'arbitre le remarque."},
  fetard:{nom:'Fêtard',desc:'Arrive parfois au match après une nuit à la taverne.'},
  verre:{nom:'En verre',desc:'Se blesse pour un rien.'},
  coriace:{nom:'Coriace',desc:'Encaisse les coups sans broncher.'},
  vedette:{nom:'Vedette',desc:'Très doué : +8 dans toutes les notes, un plafond plus haut et des progrès un quart plus rapides à l\'entraînement. Payé en conséquence.'},
  fourbe:{nom:'Fourbe',desc:'Tente de marquer en douce quand personne ne regarde.'},
  maladroit:{nom:'Maladroit',desc:"Plein de bonne volonté. C'est bien le problème."},
  chanceux:{nom:'Verni',desc:"Né sous une bonne étoile : s'en sort souvent indemne."}
};
const TRAIT_IDS=['brute','fetard','verre','coriace','vedette','fourbe','maladroit','chanceux'];
/* 15/12 (choix de Juju) : deux traits de plus */
TRAITS.chambreur={nom:'Chambreur',desc:"Provoque l'adversaire : ceux qui le cognent prennent plus de cartons. En retour, ils le visent plus souvent."};
TRAITS.raleur={nom:'Râleur',desc:"Conteste tout : il fait parfois annuler un carton de son équipe, et en prend parfois un lui-même."};
const TRAIT_IDS_LABO=TRAIT_IDS.concat(['chambreur','raleur']);
const TRAITS_K={chambVise:.22,chambCarton:1.35,ralTente:.5,ralAnnule:.45};
const NB_TETES=7;
const NOMS={
  humain:[['Gontran','Aldebert','Berthold','Ysengrin','Hubert','Odon','Perrin','Gaspard','Mahieu','Roderic','Firmin','Guillemin','Anselme','Clotaire','Arnoul','Thibaut','Lancelin','Bertrand'],
          ['le Mou','Trois-Doigts','la Tuile','Sans-Peur','Pied-Carré','la Poisse','Longue-Soif','le Bègue','Tête-de-Bois','la Rouille','Bon-Appétit','le Désolé','Gros-Genou','Main-Moite','Belle-Gueule','le Tardif']],
  orque:[['Grak','Morgh','Urzog','Brugdar','Krâsh','Zogbak','Ghorz','Throk','Bolgar','Shagrum','Durbak','Mugra','Ugluk','Gorbag','Snarg','Rukk'],
         ['Casse-Rotule','le Délicat','Mange-Arbitre','Poing-Poli','Sans-Cou','la Tendresse','Brise-Menton','Dent-Seule','le Subtil','Écrase-Orteil','Petit-Cœur','Mâchoire-Folle','le Poète']],
  nain:[['Grumdal','Brokk','Ormund','Skaldi','Barduk','Torvald','Mungo','Rurik','Hildur','Dagnar','Volmar','Kettil','Thrain','Bofur','Grimbald','Durin'],
        ['Enclume','Barbe-en-Feu','Trois-Pintes','Roule-Tonneau','le Têtu','Pied-de-Plomb','Casse-Cailloux','Mâche-Fer','la Rancune','Courte-Paille','Fond-de-Cuve','Nez-Rouge']],
  elfe:[['Aelindor','Sylvaël','Thirandil','Faëlys','Mirevent','Ysmaël','Célandre','Lirian','Évandil','Néryel','Lorwen','Itharion','Galdor','Fëanil','Orophin'],
        ['le Coiffé',"Soupir-d'Automne",'Mèche-Rebelle','qui-ne-sue-pas','Peau-de-Pêche','le Froissé','Dix-Mille-Printemps','Regard-Las','la Brise','Nez-Pincé','Pas-de-Velours']],
  elfenoir:[['Vexaris','Malyth','Zyrael','Nyssar','Ilvar','Sorneth','Velkyn','Xulian','Morvain','Ysildre','Drazel','Kyrnn','Zarek','Mordaith'],
            ['Sans-Pitié','Rire-Jaune',"l'Ombrageux",'Lame-Fine','Mauvais-Œil','Cœur-Sec','le Rancunier','Sourire-en-Coin','Minuit-Passé','Main-Froide']],
  gobelin:[['Snik','Glub','Rikiki','Zip','Moisi','Kroupi','Fizz','Tordu','Gnak','Pustule','Bidule','Crado','Zogzog','Pétard','Grignote'],
           ['la Fouine','Doigts-Gluants','le Recompté','Sac-à-Malices','Mord-Mollet','Demi-Portion','le Glissant','Vide-Poches','Rase-Mottes','Trois-Chaussettes','Pas-Moi']]
};
NOMS.mastodonte=[['Grondemasse','Bouffetout','Pierre-Lourde','Mange-Tonneau','Gros-Bidon','Écrase-Tout','Grumf','Boulder','Tonnerre','Panse-Creuse','Croque-Banc','Vieux-Roc','Trapu','Bastringue','Moignon','Rocaille'],['le Mur','la Montagne','Deux-Tonnes','Sans-Cou','le Rempart','la Bétonnière','le Tas','Grosse-Patte','Ventre-Creux','le Bourdon','Pied-Lourd','la Muraille','le Silo','Trois-Places']];
const NOMS_F={
  humain:[['Berthe','Gudule','Mahaut','Ermengarde','Pernelle','Aliénor','Brunehaut','Clotilde','Isabeau','Jehanne','Margot','Ursule','Héloïse','Frédégonde','Sidonie','Adélaïde'],
          ['la Teigne','Trois-Doigts','Sans-Peur','Pied-Carré','la Poisse','Longue-Soif','Tête-de-Bois','la Rouille','Bon-Appétit','Gros-Genou','Main-Lourde','la Tornade','Belle-Droite','la Terrible']],
  orque:[['Grasha','Mogra','Urzha','Bruga','Krâsha','Zogga','Ghorza','Shagra','Durba','Mugrette','Snarga','Rukka','Gorbha','Ulka'],
         ['Casse-Rotule','la Délicate','Mange-Arbitre','Poing-Poli','Sans-Cou','la Tendresse','Brise-Menton','Dent-Seule','Écrase-Orteil','Petit-Cœur','Mâchoire-Folle','la Poétesse']],
  nain:[['Hilda','Brunna','Dagny','Sigrun','Gudrun','Thyra','Ragna','Helga','Disa','Frida','Ingrid','Ottilia','Borghild','Kettla'],
        ['Enclume','Tresse-en-Feu','Trois-Pintes','Roule-Tonneau','la Têtue','Pied-de-Plomb','Casse-Cailloux','Mâche-Fer','la Rancune','Fond-de-Cuve','Nez-Rouge','Marteau-Doux']],
  elfe:[['Aelira','Sylvaëlle','Thirane','Faëlia','Mirelle','Ysandre','Célanthe','Liriel','Évandra','Néryssa','Lorwyn','Ithildë','Galadrie','Orophelle'],
        ['la Coiffée',"Soupir-d'Automne",'Mèche-Rebelle','qui-ne-sue-pas','Peau-de-Pêche','la Froissée','Dix-Mille-Printemps','Regard-Las','la Brise','Nez-Pincé','Pas-de-Velours']],
  elfenoir:[['Vexara','Malythe','Zyraelle','Nyssa','Ilvara','Sornetha','Velkyra','Xulia','Morvaine','Ysildra','Drazella','Kyrna','Zareka'],
            ['Sans-Pitié','Rire-Jaune',"l'Ombrageuse",'Lame-Fine','Mauvais-Œil','Cœur-Sec','la Rancunière','Sourire-en-Coin','Minuit-Passé','Main-Froide']],
  gobelin:[['Snika','Glubette','Rikika','Zippa','Moisie','Kroupette','Fizza','Tordue','Gnaka','Pustulette','Bidulette','Cradotte','Pétarde','Grignette'],
           ['la Fouine','Doigts-Gluants','la Recomptée','Sac-à-Malices','Mord-Mollet','Demi-Portion','la Glissante','Vide-Poches','Rase-Mottes','Trois-Chaussettes','Pas-Moi']]
};
function nomJoueur(race,pris,sexe){const L=sexe==='f'?NOMS_F:NOMS;for(let k=0;k<40;k++){const a=pick(L[race][0]),b=pick(L[race][1]),n=a+' '+b;if(!pris)return n;if(pris.has(n)||(k<25&&(pris.has('a:'+a)||pris.has('b:'+b))))continue;pris.add(n);pris.add('a:'+a);pris.add('b:'+b);return n}return pick(L[race][0])+(sexe==='f'?' la Seconde':' le Second')}
/* LABO (12/12) : noms du Chaos */
NOMS.chaos=[['Gnarl','Vorgok','Skrax','Bargul','Zhorn','Krell','Mordrak','Slubb','Graxx','Ulgo','Thrak','Vexor','Brogg','Zub','Kaz','Morbo'],
  ['Trois-Cornes','Mille-Bras','le Tordu','Bouc-Hurleur','Œil-de-Trop','Sans-Forme','la Bave','Croc-Fendu','le Changeant','Fils-du-Vortex','Langue-Fourchue','Pince-Mâchoire','le Bancal','Corne-Tordue','Tripes-à-l\'Air','le Muté']];
NOMS.rat=[['Grignot','Moustache','Skritch','Ratounet','Fromagin','Pustulus','Ronge-Tout','Squik','Croûton','Raclure','Gaspard','Zigouille','Trotte-Menu','Bigleux','Pétochard','Fifrelin'],
  ['Queue-Rose','des Égouts','Ronge-Câble','Mâche-Plomb','Croque-Fromage','Longue-Moustache','la Fouine','Trou-de-Mur','Pied-Gras','Dent-Jaune','le Furtif','Poil-de-Cave','Gratte-Pavé','Vide-Poubelle','Mord-Orteil','Rase-Bitume']];
NOMS_F.rat=[['Grignette','Moustachette','Skrixa','Fromagine','Raclette','Souricette','Croquette','Pustula','Trottinette','Couinette','Ratatouille','Zigouillette','Mimolette','Bigleuse','Fifrelette','Gruyère'],NOMS.rat[1]];
NOMS_F.chaos=[['Zelka','Morgha','Skrylla','Vexa','Thessa','Grulla','Ylith','Brakka','Nyxa','Ozza','Rhaxa','Kesh','Zubba','Varla','Ghisla','Mirka'],NOMS.chaos[1]];
/* LABO (08/12) : noms des halfelins */
NOMS.halfelin=[['Bilou','Gratin','Potiron','Fernand','Cornichon','Basile','Toinou','Grignotin','Pépin','Marcelin','Tartinot','Fricot','Lardon','Babillard','Croûton','Petit-Jean'],
  ['Pied-Velu','Bonne-Pâte','du Fournil','Panse-Ronde','Sac-à-Tartes','Tire-Bouchon','Croque-Pomme','la Miette','Beurre-Salé','Cœur-de-Brioche','le Gourmand','Fond-de-Marmite','Six-Repas','Pain-Perdu','la Truffe','Joue-Rose']];
NOMS_F.halfelin=[['Rosette','Pâquerette','Mirabelle','Lilou','Praline','Capucine','Marjolaine','Noisette','Clémentine','Grenadine','Myrtille','Babette','Tartine','Suzon','Pomme','Violette'],
  NOMS.halfelin[1]];
/* LABO (08/12) : « Petit » : les coups au hasard visent deux fois moins les halfelins */
const pickVictime=L=>wpick(L,p=>p.race==='halfelin'?.5:1);
function nomJoueurM(race,pris){for(let k=0;k<40;k++){const a=pick(NOMS[race][0]),b=pick(NOMS[race][1]),n=a+' '+b;if(!pris)return n;if(pris.has(n)||(k<25&&(pris.has('a:'+a)||pris.has('b:'+b))))continue;pris.add(n);pris.add('a:'+a);pris.add('b:'+b);return n}return pick(NOMS[race][0])+' le Second'}

/* ---------- Valeur, salaire, potentiel ---------- */
const STATS=['f','v','t'];
const somme3=p=>p.f+p.v+p.t;
const marge=p=>Math.max(0,Math.round(STATS.reduce((s,k)=>s+(p.cap[k]-p[k]),0)/STATS.length));
const valeurBase=p=>somme3(p)/5+(p.sp||0)/15+(p.trait==='vedette'?4:0)+3*(p.etoiles||0)-2*(p.cicatrices||0);
const valeur=p=>Math.max(5,Math.round(valeurBase(p)+marge(p)/CAP_K.valeur)); /* 18/12 : les marges ont doublé, la part du potentiel dans le prix est divisée d'autant */
const salaire=p=>Math.max(1,Math.round(valeurBase(p)/9*.72*(p.trait==='vedette'?1.4:1)*(p.race==='rat'?.5:1))); /* un rat coûte la moitié */
const etoilesPot=m=>m<=CAP_K.etoiles[0]?1:m<=CAP_K.etoiles[1]?2:m<=CAP_K.etoiles[2]?3:m<=CAP_K.etoiles[3]?4:5;
/* 18/12 (décision de Juju) : « MONTER PLUS HAUT, PAS PLUS LENTEMENT ». Les plafonds (p.cap, une par note) laissent de la marge pour 3 à 4 saisons,
   mais jamais au-delà de CAP_K.max (95) pour un joueur normal (les légendes, Krom et les mythiques à part). La marge de départ dépend du potentiel
   (CAP_K.tiers : [marge min, marge max, poids en %] : ceux qui plafonnent tôt, les normaux, les prometteurs, les pépites), de l'âge (CAP_K.age)
   et de la hauteur déjà atteinte : plus une note est haute, moins il reste à gagner (× (100 − note) / CAP_K.tete, au moins × CAP_K.teteMin).
   Les joueurs d'avant (sans p.capV2) sont relevés une fois par releverPlafonds : + CAP_K.migr selon l'âge, même réduction en hauteur, sans toucher aux notes.
   Mesures : labo10/progression.md, labo10/mesure_cadres.js. */
const CAP_K={max:95,tiers:[[16,24,20],[30,40,45],[40,50,25],[50,60,10]],jeune:6,vedette:8,tete:70,teteMin:.5,ligue:20,
  age:[[22,1],[25,1],[27,.85],[29,.6],[99,.4]],migr:[[22,28],[25,22],[27,16],[29,8],[99,3]],etoiles:[11,18,24,30],valeur:6};
const horsEchelle=p=>!!(p&&(p.leg||p.divin||p.mythe||p.krom));
const capMax=p=>horsEchelle(p)?99:CAP_K.max;
const freinHaut=x=>clamp((100-x)/CAP_K.tete,CAP_K.teteMin,1);
const parAge=(L,a)=>(L.find(x=>(a||25)<=x[0])||L[L.length-1])[1];
function margeTiree(p,opts){const t=wpick(CAP_K.tiers,x=>x[2]);return ri(t[0],t[1])+(p.trait==='vedette'?CAP_K.vedette:0)+(opts&&opts.jeune?CAP_K.jeune:0)+(_S&&_S.multi?CAP_K.ligue:0)} /* 19/12 (courbe de Juju) : en ligue, CAP_K.ligue de marge en plus (une ligue monte de ≈ 30 points en 5 saisons) */
function poserPlafonds(p,mg){const ka=parAge(CAP_K.age,p.age);p.cap=p.cap||{};STATS.forEach(k=>{p.cap[k]=clamp(p[k]+Math.round(mg*ka*freinHaut(p[k]))+ri(-3,3),p[k],Math.max(p[k],capMax(p)))});p.capV2=1}
/* 29/12 : un potentiel choisi en étoiles (joueur sur mesure du commissaire) : la marge la plus proche du milieu du palier, une note déjà au plafond ne bouge pas */
function poserPotentiel(p,n){const E=CAP_K.etoiles,bas=n<2?0:E[n-2]+1,haut=n>4?E[3]+5:E[n-1],vise=Math.round((bas+haut)/2);p.cap=p.cap||{};
  for(let x=0;x<=80;x++){STATS.forEach(k=>{p.cap[k]=clamp(p[k]+x,p[k],Math.max(p[k],capMax(p)))});if(marge(p)>=vise)break}p.capV2=1}
/* un joueur normal ne dépasse jamais CAP_K.max de plafond (une note déjà plus haute n'est pas retouchée : elle ne monte plus) */
function bornerJoueur(p){if(!p||!p.cap||horsEchelle(p))return;STATS.forEach(k=>{const m=Math.max(p[k]||0,CAP_K.max);if((p.cap[k]||0)>m)p.cap[k]=m})}
/* les joueurs d'avant le 18/12 : plafonds relevés une fois (règle claire, notes inchangées) */
function releverUn(p){if(!p||typeof p!=='object'||!p.cap||p.capV2||horsEchelle(p))return 0;const b=parAge(CAP_K.migr,p.age);let d=0;
  STATS.forEach(k=>{if(typeof p[k]!=='number')return;const c0=Math.max(p.cap[k]||0,p[k]);const c=Math.max(p[k],Math.min(CAP_K.max,c0+Math.round(b*freinHaut(c0))));d+=c-(p.cap[k]||0);p.cap[k]=Math.max(p[k],Math.min(c,Math.max(p[k],CAP_K.max)))});
  const dm=Math.round(d/STATS.length);const vu=v=>{if(v&&typeof v.m==='number')v.m=Math.max(0,v.m+dm)};vu(p.vu);if(p.vuPar)Object.values(p.vuPar).forEach(vu);p.capV2=1;return 1}
function releverPlafonds(S){if(!S||!S.teams)return null;const L=[];const add=p=>{if(p&&typeof p==='object')L.push(p)};
  S.teams.forEach(T=>{(T.joueurs||[]).forEach(add);const g=T.gest;if(g){if(g.inter&&g.inter.arrivees)g.inter.arrivees.forEach(a=>a&&add(a.p));if(g.evt&&g.evt.p)add(g.evt.p);(g.marcheP||[]).forEach(add);if(g.prets&&g.prets.liste)g.prets.liste.forEach(add);if(g.attente)add(g.attente)}});
  (S.marche||[]).forEach(add);if(S.inter&&S.inter.arrivees)S.inter.arrivees.forEach(a=>a&&add(a.p));if(S.evt&&S.evt.p)add(S.evt.p);if(S.draft&&S.draft.vivier)S.draft.vivier.forEach(add);
  if(S.coupe&&S.coupe.invites)S.coupe.invites.forEach(T=>(T.joueurs||[]).forEach(add));
  const club=new Set();S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>club.add(p)));
  let n=0,nc=0;L.forEach(p=>{if(releverUn(p)){n++;if(club.has(p))nc++}});
  /* l'annonce de la nouvelle échelle : une seule fois, et seulement dans une partie ou une ligue déjà commencée (des joueurs de club relevés) */
  if(!S.echelle2){S.echelle2=S.saison||1;if(nc)S.annonceEchelle=1}
  return{releves:n,clubs:nc}}

/* tous les noms déjà portés dans la partie : deux joueurs ne doivent jamais s'appeler pareil.
   NOMS_RECENTS retient les derniers créés, pas encore rangés dans une équipe ou au marché (ils naissent souvent par paquets). */
const NOMS_RECENTS=[];
function nomsUtilises(S){
  const pris=new Set(NOMS_RECENTS);const voir=p=>{if(p&&p.nom)pris.add(p.nom)};
  (S.teams||[]).forEach(T=>{T.joueurs.forEach(voir);const I=T.gest&&T.gest.inter;if(I&&I.arrivees)I.arrivees.forEach(a=>voir(a.p))});
  (S.marche||[]).forEach(voir);if(S.coupe&&S.coupe.invites)S.coupe.invites.forEach(T=>T.joueurs.forEach(voir));
  if(S.draft&&S.draft.vivier)S.draft.vivier.forEach(voir);if(S.inter&&S.inter.arrivees)S.inter.arrivees.forEach(a=>voir(a.p));if(S.evt&&S.evt.p)voir(S.evt.p);
  return pris;
}
function nouveauJoueur(S,race,bonus,opts){
  opts=opts||{};if(race==='mortvivant'||!RACES[race])race=pick(RACE_IDS); /* 19/12 : on ne naît pas mort-vivant (un remplaçant « de la même race » qu'un squelette plantait : pas de noms pour eux) */
  let poste=opts.poste||wpick(POSTE_IDS,x=>affDe(race,x));
  /* un pilier est toujours un mastodonte, d'une espèce tirée au hasard */
  let espece=null;if(poste==='Pilier'||race==='mastodonte'){poste='Pilier';race='mastodonte';espece=opts.espece||pick(ESPECE_IDS)}
  const b=RACES[race].base,m=POSTES[poste].mod,E=espece?ESPECES[espece]:null;
  const mk=k=>clamp(Math.round(b[k]+m[k]+(E?E[k]:0)+ri(-9,9)+(bonus||0)),15,92);
  const trait=opts.trait||(R()<.42?'aucun':pick(TRAIT_IDS_LABO));
  const typeP=opts.portrait||(opts.jeune&&R()<.5?'jeune':'std');const typeT=poste==='Magicien'?'mage':typeP;
  const nF=(PORTRAITS_F[race]&&PORTRAITS_F[race].std.length)||0;
  const sexe=espece?'m':opts.sexe||(R()<.42*Math.min(1,nF/4)&&aPortraitF(race,typeP)?'f':'m');
  const p={id:S.nextId++,sexe,nom:nomJoueur(race,S._noms||nomsUtilises(S),sexe),race,poste,espece,f:mk('f'),v:mk('v'),t:mk('t'),forme:ri(72,90),trait,tete:null,
    blesse:0,suspendu:0,mort:false,cicatrices:0,etoiles:0,titulaire:false,entr:'repos',gain:null,saisons:0,
    buts:0,victimes:0,matchs:0,pd:0,cj:0,cr:0,sb:0,sv:0,sm:0,sj:0,spd:0,sn:0,snb:0};
  if(trait==='vedette'){STATS.forEach(k=>{p[k]=clamp(p[k]+8,15,95)});p.vedV2=1}
  const mg=margeTiree(p,opts); /* 18/12 : la marge de départ selon le potentiel (avant : 3 à 20, +8 vedette, +6 jeune) */
  p.cap={};
  p.sp=clamp(ri(5,25)+Math.round((bonus||0)*1.5),0,90);p.cap.sp=clamp(p.sp+ri(30,65),p.sp,99);
  p.sal=salaire(p);
  p.tete=choisirPortrait(S,race,typeT,sexe,espece);
  (S._sexe||(S._sexe={}))[p.nom]=sexe;
  NOMS_RECENTS.push(p.nom);if(NOMS_RECENTS.length>80)NOMS_RECENTS.shift();
  completerJoueur(p,opts,typeP);
  poserPlafonds(p,mg); /* après l'âge : un joueur de 29 ans n'a plus la marge d'un gamin */
  if(race==='chaos')donnerMutation(S,p,opts.mut);
  visageJeune(S,p); /* 27/12 : un jeune a une tête de jeune */
  return p;
}
/* LABO (12/12) : la créature d'un joueur du Chaos (et son portrait, qui va avec) */
function donnerMutation(S,p,k){
  k=k&&MUTS[k]?k:wpick(MUT_IDS,x=>MUTS[x].poids[p.poste]||1);p.mut=k;const M=MUTS[k];
  STATS.forEach(s=>{if(M[s]){p[s]=clamp(p[s]+M[s],15,95);p.cap[s]=clamp(Math.max(p.cap[s]+M[s],p[s]),p[s],Math.max(p[s],capMax(p)))}});
  if(p.h&&typeof p.h.k==='number')p.h.k=Math.max(5,camPlancher(p),p.h.k-8); /* on se méfie d'eux au vestiaire */
  p.tete=choisirPortrait(S,'chaos','std',p.sexe,null,k);
  p.sal=salaire(p);
}

/* ---------- Staff ---------- */
const NIV=['Médiocre','Correct','Bon','Excellent','Légendaire'];
const STAFF_SAL=[1,2,3,5,7],STAFF_PRIME=[4,10,20,35,55];
const ROLES={
  prep:{nom:'Préparateur-kiné',court:'Préparateur',noms:['Mère Bobote','Gaspard Strapping','Docteur Lacatelle','Brunhilde Massepain','Frère Onguent','Ulric Boyau-Sec','Madame Pommade','Gorm le Rebouteux','Ysolde Cataplasme','Pépin Bandage','Oncle Embrocation','Hilda Genouillère']},
  chin:{nom:'Chineur de talents',court:'Chineur',noms:['Fouinard','Barnabé Œil-de-Lynx','Tante Rumeur','Zizka la Pie','Monsieur Carnet','Gilou Trois-Tavernes','Vieux Rapporteur','Ondine Lorgnette','Krob le Pisteur','Sylvain Longue-Vue','Mamie Potins','Nestor Jumelles']},
  strat:{nom:'Stratège',court:'Stratège',noms:['Professeur Tableau-Noir','Général Ganache','Maître Échiquier','Gédéon Crayon','Bertrand Schéma','Morgane la Calculeuse','Grand-Père Plan-B','Ignace Tactique','Dame Stratagème','Boris Flèches','Colonel Craie','Sire Pronostic']}
};
const ROLE_IDS=['prep','chin','strat'];
// indice 0 = poste vacant, puis Médiocre → Légendaire
const K={
  gain:[.75,.85,1,1.12,1.25,1.4], fatigue:[5,4,4,3,2,1], recup:[0,1,3,5,7,9], guerison:[0,.08,.18,.3,.45,.6], sauvetage:[0,0,0,.1,.2,.35], bord:[0,.05,.1,.18,.27,.38],
  marche:[7,8,9,10,11,12], /* LABO (15/12) : deux joueurs de plus proposés, quel que soit le chineur */ bruit:[12,10,7,4,2,0], remise:[0,0,0,5,10,15],
  fiab:[0,.55,.7,.8,.9,.97], plan:[0,1,2,3,5,8], marquage:[.88,.86,.83,.8,.77,.72]
};
const niv=(T,role)=>T&&T.staff&&T.staff[role]?T.staff[role].niv:-1;
const kk=(T,role,cle)=>K[cle][niv(T,role)+1];
function nouveauStaff(role,n){if(n===undefined)n=wpick([0,1,2,3,4],x=>[30,30,22,13,5][x]);return{role,niv:n,nom:pick(ROLES[role].noms),sal:STAFF_SAL[n],prime:STAFF_PRIME[n]}}
function candidatsStaff(nb){nb=nb||3;const c={};ROLE_IDS.forEach(r=>{const noms=new Set();c[r]=[];let g=0;while(c[r].length<nb&&g++<60){const s=nouveauStaff(r);if(noms.has(s.nom))continue;noms.add(s.nom);c[r].push(s)}c[r].sort((a,b)=>a.niv-b.niv)});return c}
function staffIA(){const s={};ROLE_IDS.forEach(r=>{const n=wpick([-1,0,1,2,3],x=>[2,3,3,2,1][x+1]);if(n>=0)s[r]=nouveauStaff(r,n)});return s}
function effetStaff(role,n){
  const i=n+1;
  if(role==='prep')return'Progrès ×'+String(K.gain[i]).replace('.',',')+' · '+(K.recup[i]?'+'+K.recup[i]+' de forme par semaine · ':'')+(K.guerison[i]?Math.round(K.guerison[i]*100)+' % de chances par semaine d\'écourter chaque blessure':'aucun soin')+(K.bord[i]?' · remet sur pied '+Math.round(K.bord[i]*100)+' % des blessés au bord du terrain':'')+(K.sauvetage[i]?' · '+Math.round(K.sauvetage[i]*100)+' % de chances de sauver un joueur mortellement touché':'');
  if(role==='chin')return K.marche[i]+' joueurs proposés par journée · notes estimées à ±'+K.bruit[i]+(K.remise[i]?' · '+K.remise[i]+' % de remise à la signature':'')+(n>=2?' · signale le joueur qui comble vos manques':'')+' · déniche une pépite '+['une journée sur 20','une journée sur 8','une journée sur 5','une journée sur 3','deux journées sur 5'][n];
  return'Vous dit '+STRAT_DIT.slice(0,n+1).join(' ; ')+(n>=1?' · confiance jusqu\'à '+Math.round(K.fiab[i]*100)+' %':'')+' · +'+K.plan[i]+' % sur le terrain si vous suivez un bon conseil · marquage plus serré'+(n>=1?' · devine les pots-de-vin adverses':'');
}

/* ---------- Sponsors ---------- */
const SPONSORS=[
  /* équilibrés autour de 5 à 6 po par match pour un club moyen ; chacun rapporte davantage avec un style de jeu précis */
  {id:'chope',nom:"Brasserie de la Chope-d'Or",fixe:4,desc:"4 po par match, et 50 po en fin de saison si vous finissez dans la première moitié du classement.",fin:(r,n)=>r<=(n||6)/2?50:0},
  {id:'forges',nom:'Forges Barbefer',fixe:4,desc:'4 po par match, et 4 po par adversaire sorti sur civière.',sorti:4},
  {id:'pompes',nom:'Pompes funèbres Lenterre & Fils',fixe:4,desc:'4 po par match, et 40 po pour chaque mort pendant vos matchs, quel que soit le camp.',mort:40},
  {id:'herbo',nom:'Herboristerie de la Mère Grise',fixe:6,desc:'6 po par match, mais 10 po de pénalité par carton rouge reçu.',rouge:-10},
  {id:'gobelin',nom:'Taverne du Gobelin Ivre',fixe:1,desc:'1 po par match, et 2,5 po par but marqué (arrondi).',but:2.5},
  {id:'banque',nom:'Banque Grippesou',fixe:7,desc:'7 po par match, mais 60 po de pénalité si vous finissez dans les deux derniers.',fin:(r,n)=>r>=(n||6)-1?-60:0},
  {id:'bardes',nom:'Guilde des Bardes',fixe:2,desc:'2 po par match, et 9 po par victoire.',victoire:9},
  {id:'cirque',nom:'Cirque Brindezingue',fixe:3,desc:'3 po par match, et 5 po par carton reçu : le public adore les esclandres.',carton:5},
  {id:'notaires',nom:'Étude de Maître Taillefer, notaire',fixe:3,desc:'3 po par match, et 10 po par match sans but encaissé : on aime ce qui est bien gardé.',zero:10},
  {id:'pousses',nom:'Pépinière des Jeunes Pousses',fixe:2,desc:'2 po par match, et 2 po par joueur de 21 ans ou moins qui a joué (4 au plus).',jeune:2}
];
/* LABO (13/12, décision de Juju) : quatre sponsors bien différents, chacun avec sa contrepartie.
   Les anciens restent connus (ancien:true) pour les clubs déjà sous contrat, mais ne sont plus proposés. */
/* 31/12 (Juju : « les jeunes pousses, 21 ans ; les 4 ne sont pas équilibrés, trop peu ») : relevés et rapprochés. Mesuré sur la vraie ligue (labo10/mesure_sponsors.js) :
   avant 6 / 5,9 / 3,9 / 4,8 po par match en moyenne ; après, 7,0 / 7,8 / 6,9 / 7,2 sans rien changer à son jeu, 10 et plus pour qui joue le jeu du sponsor. Un contrat déjà signé en profite. */
SPONSORS.forEach(s=>{s.ancien=true});
SPONSORS.push(
  {id:'nains',nom:'Banque des Nains',ico:'⚖',court:'7 po par match, quoi qu\'il arrive',fixe:7,desc:'7 po par match, quoi qu\'il arrive. Le choix prudent.'},
  {id:'gourdin',nom:'Brasserie du Gourdin',ico:'🍺',court:'3 po par match, 14 po par victoire, 4 po d\'amende par défaite',fixe:3,desc:'3 po par match, 14 po de plus par victoire, rien de plus sur un nul, et 4 po d\'amende après une défaite.',victoire:14,defaite:-4},
  {id:'brindezingue',nom:'Cirque Brindezingue',ico:'🎪',court:'3 po par match, 4 po par carton et par adversaire sur civière',fixe:3,desc:'3 po par match, puis 4 po par carton reçu et 4 po par adversaire sorti sur civière : il faut du grabuge.',carton:4,sorti:4},
  {id:'jeunespousses',nom:'École des Jeunes Pousses',ico:'🌱',court:'4 po par match, 3 po par joueur de 21 ans ou moins qui joue',fixe:4,desc:'4 po par match, et 3 po par joueur de 21 ans ou moins qui a joué (3 joueurs au plus, soit 13 po).',jeune:3,ageMax:21,jeuneMax:3});
const sponsorDe=id=>SPONSORS.find(s=>s.id===id)||null;
function offresSponsor(){return SPONSORS.filter(s=>!s.ancien).sort(()=>R()-.5).map(s=>s.id)} /* 15/12 (Juju) : les 4 sponsors, tous très différents, proposés ensemble */

/* ---------- Clubs de l'ordinateur ---------- */
const CLUBS_IA=[
  {nom:'Les Tanneurs de Groslard',court:'Groslard',couleur:'#c8402c',races:['orque','orque','orque','orque','orque','gobelin','orque'],ia:{brutal:.7,prudent:0,pot:.15,focus:'f'},rep:"Cognent d'abord, jouent ensuite. Prévoyez des civières."},
  {nom:'La Cour de Sylvebrune',court:'Sylvebrune',couleur:'#c08a1e',races:['elfe','elfe','elfe','elfe','elfe','humain','elfe'],ia:{brutal:0,prudent:.6,pot:.05,focus:'t'},rep:'Jeu léché, chevilles fragiles. Ils détestent être bousculés.'},
  {nom:'Les Rapineurs de Trouvase',court:'Trouvase',couleur:'#e0782a',races:['gobelin','gobelin','gobelin','gobelin','gobelin','orque','gobelin'],ia:{brutal:.15,prudent:.1,pot:.35,focus:'v'},rep:"Rapides, tricheurs, et très amis avec l'arbitre."},
  {nom:'Les Enclumes de Barbefer',court:'Barbefer',couleur:'#2f6b4a',races:['nain','nain','nain','nain','nain','humain','halfelin'],ia:{brutal:.25,prudent:.25,pot:.1,focus:'f'},rep:'On ne passe pas. Ils ne courent pas non plus. Et leur cuisinier halfelin nourrit tout le monde.'},
  {nom:'Les Lames de Nuitamère',court:'Nuitamère',couleur:'#6f2f6c',races:['elfenoir','elfenoir','elfenoir','elfenoir','elfenoir','gobelin','elfenoir'],ia:{brutal:.45,prudent:0,pot:.2,focus:'v'},rep:"Ils choisissent leur victime avant le coup d'envoi."}
];
const POSTES_DEPART=['Cogneur','Cogneur','Cogneur','Coureur','Coureur','Passeur',null,null,null,null]; /* 17/12 : 10 pour l'ordinateur (un club humain solo n'en prend que 8) */
/* le modèle d'un club de l'ordinateur (en solo : le club n° i suit le modèle i-1 ; en ligue : T.arch) */
const archDe=T=>CLUBS_IA[T.arch!==undefined?T.arch:T.id-1];
/* 15/12 : un peuple en pause ne sort plus chez les clubs de l'ordinateur (Barbefer tirait parfois un halfelin, sans portrait dans l'appli) */
CLUBS_IA.forEach(c=>{c.races=c.races.map(r=>PEUPLES_EN_PAUSE.includes(r)?c.races[0]:r)});
const IA_NEUTRE={brutal:.2,prudent:.2,pot:.1,focus:'v'};

/* ---------- Plans de jeu : chacun en contre un autre (cycle) ---------- */
const TACTIQUES={
  equilibre:{nom:'Équilibré',court:'Équilibré',desc:"+1 % partout, sans risque : aucun plan de base ne le contre et il n'en contre aucun ; il déjoue seulement le Chaos et la Lecture du jeu (demi-bonus).",att:1.01,def:1.01,bat:null},
  sol:{nom:'Jeu au sol',court:'Au sol',desc:'+6 % en attaque et +1 % en défense si vous alignez 2 coureurs ou plus. Vos coureurs marquent presque tous les buts, mais ce sont eux qui prennent les coups.',att:1.06,def:1.01 /* 21/12 : 1,05 → 1,06 et +1 % en défense (49 % contre un tirage uniforme, avant 48) */,cond:x=>x.Coureur>=2,bat:'contre'},
  aerien:{nom:'Jeu aérien',court:'Aérien',desc:'+5 % en attaque si vous alignez un passeur. Presque tous vos buts viennent d\'une passe : si le passeur est marqué ou sort, ça se voit.',att:1.05,cond:x=>x.Passeur>=1,bat:'mur'},
  pressing:{nom:'Pressing',court:'Pressing',desc:'+3 % en attaque et en défense, on récupère le ballon haut. Mais plus de fautes et de cartons, et des joueurs épuisés.',att:1.03,def:1.03,bat:'aerien'},
  mur:{nom:'Mur défensif',court:'Mur',desc:'+9 % en défense, −8 % en attaque, et une attaque adverse sur cinq se casse les dents sans pouvoir tirer. Peu de buts : idéal pour tenir un plus fort que soi.',att:.92,def:1.09 /* 21/12 : .9/1,08 → .92/1,09 (50 %, avant 48) */,bat:'sol'},
  contre:{nom:'Contre-attaque',court:'Contre',desc:'+4 % en défense. Chaque attaque adverse ratée peut lancer un contre éclair à l\'autre bout du terrain.',att:1,def:1.04 /* 21/12 : .98/1,03 → 1/1,04 (50 %, avant 48) */,bat:'pressing'}
};
const TACTIQUE_IDS=Object.keys(TACTIQUES);
const CONTRE_BONUS=1.11; /* Labo 10/10 : 1,07 → 1,08, et le bruit du match divisé (MATCH_K) : le bon plan pèse ~15 points sur 100 */
/* LABO (13/12) : la Lecture ne prend qu'une partie du bonus de contre (elle s'adapte à tout, elle ne gagne donc pas autant qu'un vrai contre). Réglé par simulation : la Lecture n'est plus un refuge contre 5 plans sur 7. */
const LECTURE_K=.75; /* 15/12 : Juju ne veut pas toucher à la Lecture pour l'instant (essai précédent : .6) */
const LECTURE_K_ESSAI=.6;
/* Labo 10/10 : le Ballet lit tout, il ne prend donc qu'une partie du bonus de contre ; le Verrou serre un peu moins (ils dépassaient 56 % de victoires) */
const BALLET_K=.5 /* 18/12 (étape 7) : .35 → .5, le Ballet tombait à 43 % */,VERROU_K=[.97,.95],VERROU_ATT=.9,VERROU_DEF=1.05; /* 18/12 (étape 7) : le Verrou tombait à 38-41 % sur les vrais clubs (attaque −30 % dès qu'il mène) : −10 %, +5 % en défense avant de mener, l'attaque adverse perd 3 % puis 5 % */ /* t7 : .97/.94 → .98/.96, et +2 % → +1 % en défense avant de mener (Verrou 55 %) */
/* 17/12 (Juju) : le graphe complet des plans, façon pierre-feuille-ciseaux-lézard-Spock. Chaque plan de base bat DEUX plans et en craint deux :
   le cercle (TACTIQUES[x].bat : sol→contre→pressing→aerien→mur→sol) et l'étoile (ETOILE), à force égale (CONTRE_BONUS).
   Les jokers n'ont que des liens à demi-bonus (JOKER_K) : le Chaos bat la Lecture et le Mur, craint le Jeu au sol et l'Équilibré ;
   la Lecture craint le Chaos et l'Équilibré (et garde sa lecture en cours de match) ; l'Équilibré ne touche à aucun plan de base mais bat les deux jokers.
   Les signatures héritent de leur couleur (FAMILLE), y compris signature contre signature. */
const ETOILE={sol:'pressing',contre:'aerien',pressing:'mur',aerien:'sol',mur:'contre'};
const JOKER_K=.5;
const LIENS_JOKERS=[['chaos','lecture'],['chaos','mur'],['sol','chaos'],['equilibre','chaos'],['equilibre','lecture']];
Object.keys(ETOILE).forEach(k=>{TACTIQUES[k].etoile=ETOILE[k]});
const contreDe=t=>TACTIQUES[t]&&TACTIQUES[t].secret?((TACTIQUES[t].faible||[])[0]||'equilibre'):(TACTIQUE_IDS.find(k=>TACTIQUES[k].bat===t)||'equilibre');
/* ---------- LABO : schémas secrets, états secrets et maîtrise des stratégies ---------- */
/* Un schéma se choisit à la place du plan de jeu, mais seulement si les titulaires le permettent,
   et seulement une fois découvert (il suffit d'avoir joué un match officiel avec la bonne composition).
   bats : les plans qu'il contre ; faible : les plans qui le contrent. */
const nbR=(P,r)=>P.filter(p=>!p.temp&&p.race===r).length,nbP=(P,po)=>P.filter(p=>!p.temp&&p.poste===po).length;
const SCHEMAS={
  ballet:{profil:{style:'Tacticien',puiss:2,diff:2,hasard:1},moment:'tout',nom:'Le Ballet',court:'Ballet',cond:'2 elfes titulaires',genre:'rusée',embleme:'ballet',couleur:'#7fb8e8',
    desc:'Les elfes lisent l\'adversaire en continu et passent au plan qui le contre (un demi-bonus de contre : on ne peut pas tout prévoir).',
    paliers:['À la 10e minute, les elfes passent au plan qui contre celui de l\'adversaire, et recommencent dix minutes après chacun de ses changements. Chaque lecture réussie : +2 % en attaque jusqu\'à la fin.','Ils relisent deux fois plus vite après un changement adverse.','Le marquage adverse ne tient plus sur vos elfes.'],
    prix:'Dix minutes de retard à chaque fois, et −5 % en défense.',parade:'Jouer Équilibré (rien à contrer) ou le Mur.',def:.95,fx:{ballet:1},bats:['pressing'],faible:['mur'],
    surnom:'les Danseurs',test:P=>nbR(P,'elfe')>=2,rumeur:'À Sylvebrune, on dit que deux elfes ensemble n\'ont pas besoin d\'entraîneur : ils changent de plan sans un mot.'},
  curee:{profil:{style:'Brute',puiss:2,diff:2,hasard:2},moment:'tout',nom:'La Curée',court:'Curée',cond:'2 orques titulaires',genre:'brutale',embleme:'curee',couleur:'#c0503a',
    desc:'La chasse : chaque adversaire sorti rend la meute plus féroce.',
    paliers:['Les cogneurs chargent plus souvent et plus fort, toujours vers un joueur sans protection. Chaque adversaire sorti : +7 % en attaque (jusqu\'à 4 fois).','+8 % par victime.','Après deux victimes, l\'adversaire prend peur et joue prudent.'],
    prix:'La meute charge au lieu de défendre (−3 % en défense), et l\'arbitre la surveille de près : 50 % de cartons en plus.',parade:'Un garde du corps sur votre joueur clé, ou la consigne prudente : les deux ont un prix.',cast:1.25,fx:{curee:1,cartons:1.5},bats:['aerien'],faible:['contre'],
    surnom:'les Bouchers',test:P=>nbR(P,'orque')>=2,rumeur:'Les anciens de Groslard parlent d\'une meute d\'orques qui devenait plus forte à chaque civière.'},
  verrou:{profil:{style:'Défensif',puiss:2,diff:2,hasard:1},moment:'fin',nom:'Le Verrou',court:'Verrou',cond:'2 nains titulaires',genre:'défensive',embleme:'verrou',couleur:'#5a6a7a',
    desc:'Avant de mener, la patience. Dès qu\'on mène, on ferme tout.',
    paliers:['Avant de mener : +5 % en défense. Dès que vous menez : l\'attaque adverse perd 3 %.','Le verrou se ferme aussi à égalité dans le dernier quart d\'heure.','L\'attaque adverse perd 5 %.'],
    prix:'Votre attaque perd 10 % quand vous menez.',parade:'Marquer le premier.',fx:{verrou:1},bats:['sol'],faible:['aerien'],
    surnom:'la Forteresse',test:P=>nbR(P,'nain')>=2,rumeur:'On raconte qu\'à Barbefer, deux nains ont tenu un 1-0 pendant soixante-dix minutes.'},
  septieme:{profil:{style:'Populaire',puiss:2,diff:2,hasard:2},moment:'tout',nom:'Le Septième Homme',court:'Septième Homme',cond:'2 humains titulaires',genre:'offensive',embleme:'septieme',couleur:'#c8a24a',
    desc:'Chaque but fait lever le stade.',
    paliers:['Chaque but marqué : +4 % en attaque (jusqu\'à 3 fois), et l\'adversaire rate plus de passes. Moitié moins à l\'extérieur.','+5 % par but.','Menés d\'un but dans le dernier quart d\'heure, la tribune pousse : +10 %.'],
    prix:'Tant que vous n\'avez pas marqué, rien.',parade:'Marquer le premier pour faire taire le stade.',fx:{septieme:1},bats:['contre'],faible:['pressing'],
    surnom:'les Enfants du Pays',test:P=>nbR(P,'humain')>=2,rumeur:'Il paraît que dans certains stades, le public a déjà marqué un but. Enfin, presque.'},
  ombres:{profil:{style:'Fourbe',puiss:3,diff:2,hasard:3},moment:'ouverture',nom:'Les Ombres',court:'Ombres',cond:'2 elfes noirs titulaires',genre:'fourbe',embleme:'ombres',couleur:'#6a4a8a',geste:'contrat',
    desc:'Le contrat : avant le match, vous désignez une victime.',
    paliers:['Les cogneurs et les assassins traquent la victime désignée, et tous vos elfes noirs savent assassiner. Sortie, elle manque un match de plus.','Deux contrats par match.','L\'arbitre ne voit plus vos assassinats.'],
    prix:'Vos joueurs pensent à leur cible plus qu\'au ballon : −1 % en attaque.',parade:'Un garde du corps sur le joueur menacé, ou le laisser sur le banc.',att:.99,cast:1.2,fx:{ombres:1},bats:['mur'],faible:['contre'],
    surnom:'les Ombres',test:P=>nbR(P,'elfenoir')>=2,rumeur:'Deux elfes noirs, dit-on, peuvent faire disparaître n\'importe quel joueur. Il suffit de leur donner un nom.'},
  nuee:{profil:{style:'Fourbe',puiss:3,diff:2,hasard:4},moment:'ouverture',nom:'La Nuée',court:'Nuée',cond:'2 gobelins titulaires',genre:'fourbe',embleme:'nuee',couleur:'#6a9a3a',geste:'gadget',
    desc:'La boîte à malices : avant le match, vous choisissez un gadget.',
    paliers:['Un gadget : bombe (blesse un adversaire), pot de colle (moins de ballons pour lui), filet (annule son premier but une fois sur deux) ou fumigène (buts en douce ×2).','Deux gadgets par match.','Les gadgets ne ratent presque plus.'],
    prix:'Les gobelins bricolent au lieu de défendre : −5 % en défense.',parade:'La consigne prudente fait rater plus de gadgets.',def:.95,fx:{douce:1.2},bats:['pressing'],faible:['sol'],
    surnom:'la Nuée',test:P=>nbR(P,'gobelin')>=2,rumeur:'Un arbitre de Trouvase jure avoir vu une bombe, un filet et un pot de colle dans le même match. Deux gobelins sur le terrain.'},
  belier:{profil:{style:'Brute',puiss:3,diff:2,hasard:3},moment:'ouverture',nom:'Le Bélier',court:'Bélier',cond:'3 cogneurs et un pilier titulaires',genre:'brutale',embleme:'belier',couleur:'#b07a2a',geste:'charge',
    desc:'Tout dans le premier quart d\'heure.',
    paliers:['+16 % en attaque pendant le premier quart d\'heure, et vous choisissez l\'adversaire qui prend la première charge.','Si vous menez à la 20e minute, l\'adversaire s\'effondre : −7 % pour lui.','La première charge du match est assurée.'],
    prix:'Essoufflés en fin de match : −12 % en attaque.',parade:'Tenir le premier quart d\'heure, puis attaquer.',fx:{belier:1},bats:['mur'],faible:['contre'],
    surnom:'les Béliers',test:P=>nbP(P,'Cogneur')>=3&&nbP(P,'Pilier')>=1,rumeur:'Trois cogneurs derrière un pilier qui fonce : ça enfonce n\'importe quel mur. Au début, du moins.'},
  commando:{profil:{style:'Flambeur',puiss:3,diff:2,hasard:4},moment:'tout',nom:'Le Commando',court:'Commando',cond:'aucun pilier et 3 coureurs titulaires',genre:'offensive',embleme:'commando',couleur:'#d07a2a',
    desc:'La riposte éclair : chaque but encaissé déclenche un blitz.',
    paliers:['Chaque but encaissé : +35 % en attaque pendant 10 minutes.','Le blitz dure 20 minutes.','Le blitz donne aussi plus de ballons.'],
    prix:'−3 % en attaque le reste du temps, et des joueurs épuisés : la fatigue double.',parade:'Après avoir marqué, passer en Mur défensif.',fx:{commando:1},bats:['contre'],faible:['mur'],
    surnom:'les Commandos',test:P=>nbP(P,'Pilier')===0&&nbP(P,'Coureur')>=3,rumeur:'Sans pilier et avec trois coureurs, dit-on, chaque but encaissé les rend fous furieux.'},
  academie:{profil:{style:'Fougue',puiss:2,diff:4,hasard:2},moment:'fin',nom:'L\'Académie',court:'Académie',cond:'4 titulaires de 21 ans ou moins',genre:'offensive',embleme:'academie',couleur:'#5fae5f',
    desc:'Les jeunes jambes : frais jusqu\'au bout.',
    paliers:['Moitié moins de fatigue, et +8 % en attaque dans le dernier quart d\'heure.','+10 % en fin de match.','La fougue dure tout le dernier tiers du match.'],
    prix:'L\'inexpérience : −3 % en défense dans le premier quart d\'heure.',parade:'Faire le score tôt.',fx:{academie:1},bats:['pressing'],faible:['mur'],
    surnom:'les Gamins',test:P=>P.filter(p=>!p.temp&&(p.age||25)<=21).length>=4,rumeur:'Une bande de gamins de vingt ans courait encore à la dernière minute. Et ils étaient meilleurs qu\'au début.'},
  lecture:{profil:{style:'Tacticien',puiss:3,diff:3,hasard:1},moment:'fin',nom:'La Lecture du jeu',court:'Lecture',cond:'2 passeurs titulaires ou plus',genre:'rusée',embleme:'lecture',couleur:'#4a8a9a',
    desc:'Vos passeurs lisent le plan adverse, et l\'exploitent.',
    paliers:['À partir de la 20e minute, vous profitez du bonus de contre quel que soit le plan adverse, et son contre ne marche plus contre vous. S\'il change de plan, il faut 20 minutes pour le relire.','La lecture est faite dès la 10e minute.','Un changement de plan adverse ne la trompe plus.'],
    prix:'−3 % en attaque tant que la lecture n\'est pas faite. Contre un plan Équilibré, rien à lire.',parade:'Jouer Équilibré, ou changer de plan à la pause.',fx:{lecture:1},bats:[],faible:[],
    surnom:'les Devins',test:P=>nbP(P,'Passeur')>=2,rumeur:'On murmure que deux passeurs sur le terrain voient le plan adverse après vingt minutes de jeu.'},
  vieillegarde:{profil:{style:'Défensif',puiss:2,diff:4,hasard:1},moment:'fin',nom:'La Vieille Garde',court:'Vieille Garde',cond:'3 titulaires de 30 ans ou plus',genre:'défensive',embleme:'vieillegarde',couleur:'#8a7a6a',
    desc:'Le métier : les vieux savent finir un match.',
    paliers:['Deux fois moins de cartons. Dans le dernier quart d\'heure, à égalité ou menés d\'un but : +10 % en attaque.','+14 % en fin de match.','Ça marche aussi menés de deux buts.'],
    prix:'Un départ lent : −5 % en attaque dans le premier quart d\'heure.',parade:'Prendre deux buts d\'avance.',fx:{vieille:1},bats:['aerien'],faible:['sol'],
    surnom:'les Briscards',test:P=>P.filter(p=>!p.temp&&(p.age||25)>=30).length>=3,rumeur:'Des vétérans de trente ans passés, dit-on, ont remonté un but en cinq minutes. Sans courir.'},
  pacte:{profil:{style:'Fourbe',puiss:2,diff:4,hasard:2},moment:'tout',nom:'Le Pacte Sale',court:'Pacte',cond:'au moins un orque et un gobelin titulaires',genre:'fourbe',embleme:'pacte',couleur:'#8a8a2a',
    desc:'Les gobelins provoquent, les orques frappent.',
    paliers:['L\'adversaire prend 50 % de cartons en plus, et l\'arbitre voit deux fois moins vos fautes.','Une pénalité offerte un match sur deux.','Le premier carton adverse devient une exclusion.'],
    prix:'Les provocations font perdre du temps : −6 % en attaque.',parade:'La consigne prudente, pour ne pas mordre à l\'hameçon.',att:.94,fx:{pacte:1},bats:['sol'],faible:['aerien'],
    surnom:'les Canailles',test:P=>nbR(P,'orque')>=1&&nbR(P,'gobelin')>=1,rumeur:'Il paraît que certains arbitres perdent leurs nerfs face à des gobelins qui ricanent et des orques qui attendent.'},
  troupeau:{profil:{style:'Brute',puiss:4,diff:5,hasard:2},moment:'ouverture',nom:'La Muraille',court:'Muraille',cond:'2 mastodontes titulaires',genre:'brutale',embleme:'troupeau',couleur:'#8a6a3a',
    desc:'La charge d\'ouverture désorganise l\'adversaire.',
    paliers:['Le plan adverse ne compte pas pendant les 20 premières minutes. +7 % en défense.','Pendant 30 minutes.','La charge d\'ouverture blesse un adversaire une fois sur trois.'],
    prix:'La fatigue double.',parade:'Passer par-dessus, puis attendre que les mastodontes fatiguent.',def:1.07,fx:{troupeau:1,fatigue:1},bats:['mur'],faible:['aerien'],
    surnom:'la Muraille',test:P=>nbR(P,'mastodonte')>=2,rumeur:'Quand deux mastodontes chargent ensemble au coup d\'envoi, raconte-t-on, l\'adversaire oublie tout ce qu\'il avait prévu.'},
  chaos:{profil:{style:'Flambeur',puiss:3,diff:4,hasard:5},moment:'tout',nom:'Le Chaos',court:'Chaos',cond:'2 joueurs du Chaos, ou 4 peuples différents parmi les titulaires',genre:'imprévisible',embleme:'chaos',couleur:'#a04a9a',
    desc:'Des coups de folie : personne ne sait ce qui va se passer. L\'arme de l\'outsider et des équipes menées.',
    paliers:['Une chance sur cinq par temps fort : ballon fou (un but pour un camp), mêlée générale (un blessé), retournement (l\'élan change de camp). Pile ou face pour savoir qui en profite, mais quand vous êtes menés, la pièce penche de votre côté. Joker hors de la roue : le Chaos bat la Lecture du jeu et le Mur, mais craint le Jeu au sol et l\'Équilibré (demi-bonus).','Les coups de folie tournent en votre faveur 6 fois sur 10.','7 fois sur 10.'],
    prix:'L\'imprévisible joue aussi contre vous.',parade:'Une avance de deux buts protège.',fx:{chaos:1},bats:[],faible:[],
    surnom:'le Grand Bazar',test:P=>nbR(P,'chaos')>=2||new Set(P.filter(p=>!p.temp).map(p=>p.race)).size>=4,rumeur:'Quatre peuples sur un même terrain : on dit que même l\'entraîneur ne sait pas comment ils vont jouer.'},
  orchestre:{profil:{style:'Tacticien',puiss:4,diff:4,hasard:2},moment:'tout',nom:'L\'Orchestre',court:'Orchestre',cond:'un seul vrai passeur (note de poste 60 ou plus) et 3 coureurs titulaires',genre:'offensive',embleme:'orchestre',couleur:'#d9a520',
    desc:'Le crescendo : toutes les balles passent par le passeur.',
    paliers:['+0,5 % en attaque, et +4 % de plus à chaque passe décisive (jusqu\'à 4 fois).','Chaque passe décisive donne aussi plus de ballons.','Votre passeur ne peut plus être marqué ni ciblé.'],
    prix:'Si le passeur sort, −15 %.',parade:'Marquer le passeur, ou le cibler.',fx:{orchestre:1},bats:['contre'],faible:['pressing'],
    surnom:'l\'Orchestre',test:P=>{const Q=P.filter(p=>!p.temp&&p.poste==='Passeur');return Q.length===1&&notePoste(Q[0])>=60&&nbP(P,'Coureur')>=3},rumeur:'Un seul grand passeur et trois coureurs : on dit que plus le match avance, plus la musique s\'accélère.'},
  /* 17/12 (étape 2, validée par Juju) : six nouvelles signatures, quatre par sommet du graphe */
  pelote:{profil:{style:'Tacticien',puiss:2,diff:3,hasard:1},moment:'tout',nom:'La Pelote',court:'Pelote',cond:'2 passeurs et 2 coureurs titulaires',genre:'rusée',embleme:'pelote',couleur:'#7aa84a',
    desc:'On garde le ballon, on le fait tourner, et l\'adversaire court après jusqu\'à en tirer la langue.',
    paliers:['+5 points de possession, et l\'adversaire, qui court après le ballon, finit le match plus fatigué.','+7 points de possession.','Les passes ne se perdent presque plus : une attaque sur vingt seulement s\'égare.'],
    prix:'À force de faire tourner, on oublie de tirer : une attaque sur dix se perd en passes.',parade:'Un plan qui bat le vert : le Mur défensif ou le Jeu aérien.',fx:{pelote:1},
    surnom:'les Tricoteurs',test:P=>nbP(P,'Passeur')>=2&&nbP(P,'Coureur')>=2,rumeur:'Deux passeurs, deux coureurs, et un ballon qui ne touche jamais l\'herbe : on dit que l\'adversaire finit par en avoir le tournis.'},
  feinte:{profil:{style:'Fourbe',puiss:3,diff:3,hasard:2},moment:'fin',nom:'La Feinte',court:'Feinte',cond:'2 coureurs et 2 piliers titulaires',genre:'rusée',embleme:'feinte',couleur:'#4a7ab0',
    desc:'Tout le monde recule, l\'adversaire croit voir un mur… et à la pause, on lâche les coureurs.',
    paliers:['1re mi-temps : +6 % en défense, −6 % en attaque, et l\'éclaireur adverse annonce un Mur défensif. 2e mi-temps : +8 % en attaque.','+10 % en attaque en 2e mi-temps.','La fausse défense tient mieux : +8 % en défense en 1re mi-temps.'],
    prix:'Une première mi-temps sans attaquer : −6 % en attaque.',parade:'Ne pas croire l\'éclaireur : un plan qui bat le bleu (Jeu au sol ou Mur défensif).',fx:{feinte:1},
    surnom:'les Comédiens',test:P=>nbP(P,'Coureur')>=2&&nbP(P,'Pilier')>=2,rumeur:'Deux piliers qui reculent, deux coureurs qui bâillent : des éclaireurs ont juré avoir vu un mur. Jusqu\'à la pause.'},
  capitaine:{profil:{style:'Populaire',puiss:2,diff:3,hasard:1},moment:'tout',nom:'Le Capitaine',court:'Capitaine',cond:'votre capitaine (le brassard) est titulaire',genre:'offensive',embleme:'capitaine',couleur:'#b84a4a',
    desc:'Toute l\'équipe joue pour celui qui porte le brassard : son effet est amplifié, et quand ça va mal, il remonte les manches de tout le monde.',
    paliers:['L\'effet du brassard ×1,5 ; +3 % en attaque et en défense par but de retard (jusqu\'à +9 %), et un quart de cartons en moins.','Brassard ×1,75 ; +4 % par but de retard (jusqu\'à +12 %).','Brassard ×2 ; si le capitaine sort, l\'équipe ne perd plus que 5 %.'],
    prix:'Si le capitaine sort (blessure ou carton rouge) : −10 % en attaque et en défense jusqu\'à la fin.',parade:'Viser leur capitaine : un ordre de ciblage sur celui qui porte le brassard.',fx:{capitaine:1},
    surnom:'les Fidèles',test:(P,x)=>{const T=x&&x.T;if(T&&T.joueurs&&T.brassard!=null)return P.some(p=>!p.temp&&p.id===T.brassard); /* 21/12 : le capitaine du club, choisi par le club */
      return P.some(p=>!p.temp&&((p.matchs||0)>=20||p.pv==='capitaine'))},rumeur:'On dit qu\'un brassard bien porté vaut un but quand on est mené.'},
  banc:{profil:{style:'Populaire',puiss:2,diff:2,hasard:1},moment:'tout',nom:'Le Banc qui chante',court:'Banc',cond:'au moins 3 remplaçants valides',genre:'offensive',embleme:'banc',couleur:'#c86a4a',
    desc:'Les remplaçants chantent, tapent sur le banc et poussent les titulaires : on peut presser tout le match.',
    paliers:['Un pressing (+3 % en attaque et en défense, ballons récupérés haut) dont la fatigue est divisée par deux.','+1 % de plus en attaque et en défense, et un remplaçant sur deux seulement boude.','Dans le dernier quart d\'heure, la chanson redouble : +4 % en attaque.'],
    prix:'Chaque remplaçant qui n\'entre pas en jeu boude un peu : la camaraderie baisse.',parade:'Un plan qui bat le rouge : la Contre-attaque ou le Jeu au sol.',att:1.03,def:1.03,fx:{banc:1},
    surnom:'la Chorale',test:(P,x)=>bancValide(x&&x.T,P)>=3,rumeur:'Un club de la côte, dit-on, gagnait ses matchs grâce à ses remplaçants. Sans qu\'aucun n\'entre en jeu : ils chantaient.'},
  catapulte:{profil:{style:'Flambeur',puiss:3,diff:2,hasard:4},moment:'tout',nom:'La Catapulte',court:'Catapulte',cond:'un cogneur (force 20 ou plus) et un coureur titulaires',genre:'brutale',embleme:'catapulte',couleur:'#c89a3a',
    desc:'Le cogneur attrape le coureur par la ceinture… et le lance par-dessus la mêlée.',
    paliers:['Une fois par mi-temps, à la première attaque, le coureur est lancé : une tentative qui ignore 25 % de la défense. Une fois sur six, il atterrit mal (sonné ou blessé).','Il ignore 35 % de la défense.','Il n\'atterrit plus mal qu\'une fois sur dix.'],
    prix:'Le coureur lancé atterrit mal une fois sur six : sonné, ou à l\'infirmerie.',parade:'Un plan qui bat le jaune : le Pressing ou la Contre-attaque.',fx:{catapulte:1},
    surnom:'les Artilleurs',test:P=>P.some(p=>!p.temp&&p.poste==='Cogneur'&&(p.f||0)>=20)&&nbP(P,'Coureur')>=1,rumeur:'On raconte qu\'un cogneur a lancé son coureur par-dessus trois défenseurs. Le coureur a marqué. Puis il a demandé un casque.'},
  bouclier:{profil:{style:'Défensif',puiss:2,diff:2,hasard:1},moment:'tout',nom:'Le Bouclier',court:'Bouclier',cond:'2 piliers titulaires',genre:'défensive',embleme:'bouclier',couleur:'#6a7a8a',
    desc:'Deux piliers en travers du chemin : on ne touche pas aux copains.',
    paliers:['+3 % en défense ; les ordres de ciblage adverses échouent une fois sur deux, et chaque coup reçu est d\'un cran moins grave.','Les ciblages échouent deux fois sur trois.','Le prix tombe à −1 % en attaque.'],
    prix:'Les piliers ne quittent pas leur poste : −2 % en attaque.',parade:'Un plan qui bat le gris : le Pressing ou le Jeu aérien.',att:.98,def:1.03,fx:{bouclier:1},
    surnom:'les Remparts',test:P=>nbP(P,'Pilier')>=2,rumeur:'Deux piliers côte à côte, dit-on, et plus personne n\'ose viser le petit coureur caché derrière.'},
  cousins:{profil:{style:'Fourbe',puiss:4,diff:5,hasard:3},moment:'tout',nom:'Les Cousins Ennemis',court:'Cousins',cond:'au moins un elfe et un elfe noir titulaires',genre:'fourbe',embleme:'cousins',couleur:'#5a7ab0',
    desc:'La surenchère : chacun veut faire mieux que l\'autre.',
    paliers:['Chaque but d\'un elfe rend les elfes noirs plus dangereux (+5 % de charges et d\'assassinats) ; chaque victime des elfes noirs fait accélérer les elfes (+4 % en attaque). Jusqu\'à 3 fois.','Jusqu\'à 4 fois.','La surenchère commence dès le coup d\'envoi.'],
    prix:'Un match sur six, ils se chamaillent : −5 % pendant le premier quart d\'heure.',parade:'Les faire douter tôt : un plan qui bat le jaune (Pressing ou Contre-attaque).',fx:{cousins:1},bats:['sol'],faible:['pressing'],
    surnom:'les Cousins',test:P=>nbR(P,'elfe')>=1&&nbR(P,'elfenoir')>=1,rumeur:'Un elfe et un elfe noir dans la même équipe ? On dit qu\'ils se détestent. Et qu\'ils n\'ont jamais si bien joué.'}
};
/* LABO : la roue des cinq couleurs. Chaque signature prend la couleur d'un plan de base : elle bat et craint exactement ce qu'il bat et craint.
   Le Chaos et la Lecture restent des jokers. 17/12 (étape 2, validée par Juju) : quatre signatures par sommet. */
const FAMILLE={septieme:'sol',orchestre:'sol',pelote:'sol',belier:'sol',ballet:'contre',feinte:'contre',commando:'contre',ombres:'contre',curee:'pressing',capitaine:'pressing',banc:'pressing',pacte:'pressing',catapulte:'aerien',cousins:'aerien',nuee:'aerien',academie:'aerien',verrou:'mur',troupeau:'mur',vieillegarde:'mur',bouclier:'mur'};
/* 17/12 (étape 3) : le pilier. Possession par pilier debout (deux au plus), coups détournés sur lui (visés / non visés), fatigue des coéquipiers */
const PILIER_K={poss:.045,nbMax:2,proteVise:1/3,prote:.5,fatigue:.85};
const possPilier=P=>PILIER_K.poss*Math.min(PILIER_K.nbMax,P.filter(p=>p.poste==='Pilier'&&!p.temp).length);
/* 17/12 (étape 2) : réglages des six nouvelles signatures (mesurés : labo10/graphe.md) */
const SIG2_K={pelotePoss:.05,pelotePoss2:.07,pelotePerd:.10,pelotePerd3:.05,peloteFat:6,feinteAtt1:.94,feinteDef1:1.06,feinteDef3:1.08,feinteAtt2:1.08,feinteAtt2b:1.10,
  capBut:.03,capBut2:.04,capSorti:.9,capSorti3:.95,capCartons:.75,bancFat:4,catIgn:.25,catIgn2:.35,catMal:1/6,catMal3:.1,boucPare:.5,boucPare2:2/3};
/* le capitaine : une légende au pouvoir Capitaine, sinon le titulaire qui a joué le plus de matchs (20 au moins) */
function capitaineDe(P){const Q=(P||[]).filter(p=>!p.temp);return Q.find(p=>p.pv==='capitaine')||Q.filter(p=>(p.matchs||0)>=20).sort((a,b)=>(b.matchs||0)-(a.matchs||0))[0]||null}
/* les remplaçants valides d'un club (Le Banc qui chante) ; P = ses titulaires */
function bancValide(T,P){if(!T||!T.joueurs)return 0;const ids=new Set((P||[]).map(p=>p.id));return Math.min(BANC_MAX,T.joueurs.filter(p=>!p.temp&&dispo(p)&&!p.reserve&&!ids.has(p.id)).length)} /* 17/12 : le banc seulement, pas la réserve */
/* la teinte d'un plan pour le graphe : sa couleur, ou lui-même (Équilibré, Chaos, Lecture) */
const teintePlan=k=>FAMILLE[k]||(TACTIQUES[k]||SCHEMAS[k]?k:null);
/* force du lien « A bat B » entre deux teintes : 1 (cercle ou étoile), JOKER_K (liens des jokers), 0 sinon */
const forceTeinte=(A,B)=>{if(!A||!B||A===B)return 0;const t=TACTIQUES[A];if(t&&!t.secret&&A!=='equilibre'&&(t.bat===B||ETOILE[A]===B))return 1;return LIENS_JOKERS.some(([x,y])=>x===A&&y===B)?JOKER_K:0};
const forceBat=(a,b)=>a===b||!(TACTIQUES[a]||SCHEMAS[a])||!(TACTIQUES[b]||SCHEMAS[b])?0:forceTeinte(teintePlan(a),teintePlan(b));
/* les plans de référence (de base et jokers) qu'un plan bat ou craint, le cercle d'abord (contreDe prend le premier « faible ») */
const PLANS_REF=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
const listeLiens=k=>{const T0=teintePlan(k),cyc=T0&&TACTIQUES[T0]&&!TACTIQUES[T0].secret?PLANS_REF.find(x=>TACTIQUES[x]&&TACTIQUES[x].bat===T0):null;
  const bats=PLANS_REF.filter(x=>forceTeinte(T0,x)>0),faible=PLANS_REF.filter(x=>forceTeinte(x,T0)>0),rg=x=>x===cyc||(T0==='lecture'&&x==='equilibre')?0:1;faible.sort((a,b)=>rg(a)-rg(b));return{bats,faible}};
Object.keys(SCHEMAS).forEach(k=>{Object.assign(SCHEMAS[k],listeLiens(k))});
['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{Object.assign(TACTIQUES[k],listeLiens(k))});
Object.assign(SCHEMAS.ballet,{parade:'Jouer Équilibré (rien à contrer) ou le Jeu au sol.'});
Object.keys(SCHEMAS).forEach(k=>{TACTIQUES[k]=Object.assign({secret:true},SCHEMAS[k])});
const SCHEMA_IDS=Object.keys(SCHEMAS);
/* LABO : les anciens schémas (et schémas de légende) fondus dans les 13 signatures */
const ALIAS_SIG={tortue:'verrou',citadelle:'verrou',montagne:'verrou',carapacetotale:'verrou',passepasse:'nuee',doigts:'nuee',artifice:'nuee',follet:'ballet',abattoir:'curee',sangchaud:'curee',pogo:'curee',lune:'ombres',nuit:'ombres',hitfirst:'belier',geste:'orchestre',grandenvol:'orchestre',metronome:'orchestre',cerveaux:'lecture',leurre:'lecture',fils:'lecture',coupdejambe:'lecture',seduction:'pacte',gamins:'academie',marathon:'academie',fusee:'commando',chargefolle:'commando'};
const GADGETS={bombe:{nom:'La bombe',desc:'blesse un adversaire (7 fois sur 10)'},colle:{nom:'Le pot de colle',desc:'moins de ballons pour l\'adversaire'},filet:{nom:'Le filet',desc:'annule son premier but une fois sur deux'},fumigene:{nom:'Le fumigène',desc:'buts en douce deux fois plus fréquents'}};
/* palier effectif d'une signature : la maîtrise, plus un cran si une légende qui la renforce est titulaire */
function sigNiv(T,k,P){if(!SCHEMAS[k])return 0;return maitrise(T,k)}
/* combien de signatures un club peut porter : une, deux dès que l'une est Maîtrisée */
/* LABO : le style du club. Une place au départ, une de plus pour chaque signature adoptée qui a atteint « Maîtrisée » (au moins une fois), trois au plus */
function placesSig(T){const st=T&&T.strat;if(!st)return 1;return Math.min(3,1+(st.adopt||[]).filter(k=>nivMait((st.max||{})[k]||0,k)>=2).length)}
function adopter(T,k){const st=stratDe(T);if(!SCHEMAS[k]||!st.carnet.includes(k))return false;st.adopt=st.adopt||[];if(st.adopt.includes(k))return true;
  if(st.adopt.length>=placesSig(T)){const old=sigARemplacer(T);st.adopt=st.adopt.filter(x=>x!==old);st.xp[old]=0;if(st.max)st.max[old]=0}
  st.adopt.push(k);return true}
/* quand toutes les places sont prises, la nouvelle signature remplace la moins avancée */
function sigARemplacer(T){const st=stratDe(T);return (st.adopt||[]).slice().sort((a,b)=>((st.xp||{})[a]||0)-((st.xp||{})[b]||0))[0]}
function delaisser(T,k){const st=stratDe(T);st.adopt=(st.adopt||[]).filter(x=>x!==k);if(st.xp)st.xp[k]=0;if(st.max)st.max[k]=0}
/* qui bat qui, schémas compris */
/* LABO : entre signatures, l'ordre des genres (même boucle que les stratégies de base ; le Chaos, imprévisible, reste au centre) */
/* la couleur d'un plan : lui-même pour un plan de base, sa famille pour une signature (null : neutre) */
const couleurPlan=k=>FAMILLE[k]||(TACTIQUES[k]&&!TACTIQUES[k].secret&&k!=='equilibre'?k:null);
const genreBat=(a,b)=>!!(SCHEMAS[a]&&SCHEMAS[b]&&forceBat(a,b)>0);
/* 17/12 : tout passe par le graphe (forceBat) */
const batT=(a,b)=>forceBat(a,b)>0;
/* les états secrets : passifs, ils s'activent tout seuls et se découvrent en jouant */
const ETATS_SECRETS={
  briscards:{nom:'Les Briscards',cond:'4 vétérans titulaires',effet:'+3 % en défense, et +8 % partout dans le dernier quart d\'heure : ils savent finir un match',def:1.03,rumeur:'Les vieux briscards, dit-on, ne valent rien pendant une heure. Puis le dernier quart d\'heure arrive.'},
  sage:{nom:'Le Vieux Sage et les Mômes',cond:'un vétéran et 3 titulaires de 21 ans ou moins',effet:'+2 % en défense, et les jeunes progressent après le match',def:1.02,rumeur:'Mettez un vieux de la vieille au milieu de trois gamins : ils apprennent plus en un match qu\'en un mois d\'entraînement.'},
  chaudron:{nom:'Le Chaudron',cond:'à domicile, avec une popularité de 75 ou plus',effet:'le public étouffe l\'adversaire : −5 % pour son attaque',rumeur:'Il paraît que certains stades deviennent de vrais chaudrons quand le club est adoré de son public.'},
  revanche:{nom:'La Revanche',cond:'contre le dernier club qui vous a battus',effet:'+5 % en attaque',att:1.05,rumeur:'Les joueurs n\'oublient jamais qui les a battus la dernière fois. Et ils jouent autrement contre eux.'},
  derniere:{nom:'La Dernière Chance',cond:'dernière journée de la saison, dans les deux derniers du classement',effet:'+8 % en attaque et en défense, et beaucoup plus de charges',att:1.08,def:1.08,cast:1.3,rumeur:'Une équipe au bord du gouffre, le dernier jour de la saison, peut soulever des montagnes. Ou les jeter sur ses adversaires.'},
  silence:{nom:'Le Grand Silence',cond:'aucun carton reçu lors des 6 derniers matchs officiels',effet:'l\'arbitre vous adore : une pénalité en votre faveur une fois sur quatre',rumeur:'Les arbitres ont la mémoire longue : une équipe qui ne prend plus de cartons finit par être récompensée.'},
};
const SECRET_IDS=Object.keys(ETATS_SECRETS);
function testSecret(id,T,P,x){const Q=P.filter(p=>!p.temp);
  switch(id){
    case'briscards':return Q.filter(p=>p.veteran).length>=4;
    case'sage':return Q.some(p=>p.veteran)&&Q.filter(p=>(p.age||25)<=21).length>=3;
    case'balafres':return Q.filter(p=>(p.cicatrices||0)>=1).length>=2;
    case'chaudron':return !!x.dom&&(T.pop||0)>=75;
    case'revanche':{if(!x.S||!x.adv)return false;const d=(x.S.hist||[]).filter(h=>(h.d===T.id||h.e===T.id)&&(()=>{const k=h.d===T.id?0:1;return h.sc[k]<h.sc[1-k]})()).pop();return !!d&&(d.d===T.id?d.e:d.d)===x.adv.id}
    case'derniere':{const S=x.S;if(!S||x.coupe||!S.calendrier||S.jour!==S.calendrier.length-1)return false;return rangActuel(S,T)>=S.teams.length-1}
    case'silence':return((T.strat&&T.strat.silence)||0)>=6;
    case'immortels':return Q.filter(p=>p.leg).length>=3}
  return false}
/* la maîtrise d'une stratégie : 0 brouillon, 1 rodée (4 matchs), 2 maîtrisée (10), 3 signature (20) */
const MAIT_SEUILS=[3,10,16] /* 21/12 : en matchs équivalents, alignés sur la maîtrise en % (26 / 62 / 85, MAITRISE_K.courbe) ; avant [4,10,20] */,MAIT_NOMS=['Brouillon','Rodée','Maîtrisée','Parfaite']; /* LABO (15/12) : « Signature » désigne déjà les plans spéciaux */
/* LABO : les signatures se maîtrisent plus vite que les plans classiques : Rodée en 3 matchs, Maîtrisée en une demi-saison, Signature en une saison entière (victoire 1,5 ; nul 1 ; défaite 0,5) */
const SIG_SEUILS=[3,6,10];
const seuilsDe=k=>k&&typeof SCHEMAS!=='undefined'&&SCHEMAS[k]?SIG_SEUILS:MAIT_SEUILS;
const nivMait=(xp,k)=>{const s=seuilsDe(k);return xp>=s[2]?3:xp>=s[1]?2:xp>=s[0]?1:0};
const stratDe=T=>T.strat||(T.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0,xpPlan:{},xpPlanMax:{}});
/* 21/12 (Juju) : LES VARIANTES. Les 20 signatures colorées (FAMILLE) sont des variantes de leur couleur : on ne les joue qu'une fois la couleur maîtrisée
   à VARIANTES_K.seuil (ou si le club les jouait déjà avant la mise à jour : T.strat.varLib), composition permettant. Une variante fait progresser la maîtrise
   de SA COULEUR et en profite (contres, rodage) ; ses paliers (Rodée / Maîtrisée / Parfaite) suivent la maîtrise de la couleur (VARIANTES_K.paliers).
   21/12 (famille neutre) : le Chaos et la Lecture sont des variantes de l'Équilibré (FAMILLE_V), ouvertes quand l'Équilibré est maîtrisé à 50. */
const VARIANTES_K={on:true,seuil:50 /* = le palier « Maîtrisée » (PALIERS_MAIT[1]) */,paliers:[50,70,85]};
/* 21/12 (Juju) : LA FAMILLE NEUTRE. La Lecture du jeu et le Chaos sont des variantes de l'Équilibré (6 familles : 5 couleurs + neutre ; au départ, 6 plans).
   FAMILLE_V = la famille de MAÎTRISE (ouverture à 50, maîtrise partagée, paliers) ; FAMILLE reste la couleur du GRAPHE : Lecture et Chaos gardent leurs
   propres relations de force (teintePlan), leurs propres exécutants, leurs propres styles (SPE_ARBRE) et ce que les joueurs en connaissent (p.pm). */
const FAMILLE_V=Object.assign({},FAMILLE,{lecture:'equilibre',chaos:'equilibre'});
const pmCoul=k=>FAMILLE[k]||k; /* p.pm : la Lecture et le Chaos gardent leur propre connaissance (leurs exécutants clés) */
/* 21/12 (équilibre, consigne de Juju : remonter les plus faibles vers 49-51 SANS baisser personne, jamais la Lecture) : un petit coup de pouce en attaque et en défense
   pour les variantes mesurées sous 49 (labo10/variantes.md, vrais clubs, maîtrise 70 partout, contre un tirage uniforme des 8 plans). Leurs effets propres ne changent pas. */
const VAR_K={nuee:1.032,pacte:1.036,ballet:1.032,curee:1.036,verrou:1.028,vieillegarde:1.02,ombres:1.024,bouclier:1.024,cousins:1.028,academie:1.012,capitaine:1.016,catapulte:1.008,orchestre:1.004,feinte:1.008,belier:1.004,septieme:1.004};
/* 21/12 (Juju) : LES EXÉCUTANTS. « Les stratégies reposent sur la maîtrise ET sur les joueurs qu'on utilise ; si les joueurs sont forts à leur poste, la stratégie est d'autant plus forte. »
   Première version remplacée le 01/01 par LES HOMMES DU PLAN (voir EXE_K plus bas). */
/* 21/12 (Juju, E) : les JOUEURS qui ont souvent joué un plan le maîtrisent mieux (presque invisible). p.pm[couleur] = matchs officiels joués sur le terrain avec ce plan
   ou une de ses variantes (titulaire 1, entré en jeu 0,5, plan de mi-temps 0,4) ; −2 % par match joué avec un autre plan ; suit le joueur s'il change de club.
   Pas de nouveau multiplicateur : dans executants(), un joueur au poste clé qui connaît le plan compte jusqu'à PM_K.max points de note de plus (PM_K.tau). */
const PM_K={on:!CONNAISSANCE_EN_PAUSE,tau:10,max:4,sub:.5,mt:.4,erosion:.02,connait:.5};
const pmNiv=x=>1-Math.exp(-(x||0)/PM_K.tau);
const pmBonus=(p,col)=>PM_K.on&&p&&p.pm?PM_K.max*pmNiv(p.pm[col]):0;
/* la fiche : les plans qu'un joueur connaît bien (couleurs) */
const pmConnus=p=>PM_K.on&&p&&p.pm?Object.keys(p.pm).filter(k=>pmNiv(p.pm[k])>=PM_K.connait&&TACTIQUES[k]).sort((a,b)=>p.pm[b]-p.pm[a]):[];
function majPm(T,res,k){if(!PM_K.on||!res||!res.joueurs)return;const t0=(res.tac0||[])[k],mt=(res.mtT||[])[k];if(!t0)return;const c0=pmCoul(t0),c1=mt&&mt!==t0?pmCoul(mt):null;
  const tit=new Set(String(T.dernier||'').split(',').filter(Boolean).map(Number));
  (res.joueurs[k]||[]).forEach(j=>{const p=T.joueurs.find(q=>q.id===j.id);if(!p||p.temp)return;const X=p.pm||(p.pm={});
    Object.keys(X).forEach(c=>{if(c!==c0&&c!==c1){X[c]=Math.round(X[c]*(1-PM_K.erosion)*100)/100;if(X[c]<.05)delete X[c]}});
    const w=tit.has(p.id)?1:PM_K.sub;X[c0]=Math.round(((X[c0]||0)+w)*100)/100;if(c1&&c1!==c0)X[c1]=Math.round(((X[c1]||0)+w*PM_K.mt)*100)/100})}
/* LE RODAGE (21/12, plafond global demandé par Juju) : maîtrise hors contre × exécutants × automatismes, en attaque et en défense, bornés ensemble */
const RODAGE_K={min:.97,max:1.04}; /* mesuré : équipe parfaitement rodée ≈ +7 points de victoire sans contre (labo10/mesure_rodage.txt) */
/* 01/01 (Juju) : « leur force repose en partie sur certaines particularités des joueurs qu'on utilise… la force des cogneurs sera aussi un élément important de la puissance
   de la stratégie ». LES HOMMES DU PLAN : chaque stratégie (les variantes ont les leurs, plus celles de leur couleur) repose sur UNE qualité (Force, Vitesse, Adresse, ou le niveau
   d'ensemble 'n') de CERTAINS titulaires. Remplace les « exécutants » du 21/12 (note au poste, effet sous le plafond du collectif : moins d'un point de victoire).
   s = moyenne, chez ces joueurs, de (la qualité − ce qu'on attend d'elle à leur poste, EXE_K.typ) − le niveau de référence (EXE_K.soi × celui de leurs propres coéquipiers
   + le reste × la moyenne des deux équipes : on juge surtout si l'effectif va avec le plan, pour ne pas enrichir les riches). 0 = ordinaire.
   e = k × s, borné ± max : multiplie l'attaque ET la défense, à part du collectif (facteur « Vos joueurs clés » du « Pourquoi ? »).
   d (dans HOMMES) : décalage mesuré pour qu'aucun plan ne soit avantagé d'office (les orques sont tous forts, les cogneurs souvent un cran sous leurs coéquipiers).
   f = 1 + kf × s, borné [min, max] : le contre donné × f, le contre subi × (2 − f). La Lecture du jeu n'est jamais diminuée. Équilibré et Chaos ne reposent sur personne. */
const EXE_K={on:true,k:.0035,max:.045,kf:.012,min:.85,max_f:1.15,soi:.75,vide:-8,banc:6 /* un remplaçant est d'ordinaire ~6 points sous un titulaire */,
  typ:{Cogneur:{f:11,v:-4,t:-17},Passeur:{f:-28,v:-1,t:13},Coureur:{f:-26,v:10,t:-17},Pilier:{f:17,v:-21,t:-26}}};
const QUALITE_NOM={f:'la force',v:'la vitesse',t:'l\'adresse',n:'le niveau'};
const HOMMES=(()=>{const po=(...L)=>p=>L.includes(typeof pj==='function'?pj(p):p.poste),ra=(...L)=>p=>L.includes(p.race);
  return{sol:{d:4,q:'f',qui:'vos cogneurs et piliers',de:po('Cogneur','Pilier')},contre:{d:-2,q:'v',qui:'vos coureurs',de:po('Coureur')},pressing:{d:5,q:'f',qui:'vos cogneurs',de:po('Cogneur')},
  aerien:{d:3,seul:true,q:'t',qui:'vos passeurs',de:po('Passeur')},mur:{d:4,q:'f',qui:'vos piliers et cogneurs',de:po('Pilier','Cogneur')},lecture:{seul:true,q:'t',qui:'vos passeurs',de:po('Passeur')},
  belier:{d:4,q:'f',qui:'vos cogneurs et piliers',de:po('Cogneur','Pilier')},septieme:{q:'n',qui:'vos humains',de:ra('humain')},orchestre:{seul:true,q:'t',qui:'votre passeur',de:po('Passeur')},
  pelote:{d:-3,q:'t',qui:'vos passeurs et coureurs',de:po('Passeur','Coureur')},ballet:{q:'v',qui:'vos elfes',de:ra('elfe')},feinte:{q:'v',qui:'vos coureurs',de:po('Coureur')},
  commando:{q:'v',qui:'vos coureurs',de:po('Coureur')},ombres:{q:'v',qui:'vos elfes noirs',de:ra('elfenoir')},curee:{d:-14,q:'f',qui:'vos orques',de:ra('orque')},
  capitaine:{seul:true,q:'n',qui:'votre capitaine',de:(p,T)=>T&&T.brassard===p.id},banc:{q:'n',qui:'vos remplaçants',banc:true},pacte:{q:'n',qui:'vos orques et gobelins',de:ra('orque','gobelin')},
  catapulte:{d:5,q:'f',qui:'vos cogneurs',de:po('Cogneur')},cousins:{q:'n',qui:'vos elfes et elfes noirs',de:ra('elfe','elfenoir')},nuee:{d:-7,q:'v',qui:'vos gobelins',de:ra('gobelin')},
  academie:{q:'n',qui:'vos gamins',de:p=>(p.age||25)<=21},verrou:{d:-15,q:'f',qui:'vos nains',de:ra('nain')},troupeau:{d:-4,q:'f',qui:'vos mastodontes',de:p=>p.poste==='Pilier'||p.race==='mastodonte'},
  vieillegarde:{q:'n',qui:'vos anciens',de:p=>(p.age||25)>=30},bouclier:{d:-4,q:'f',qui:'vos piliers',de:po('Pilier')}}})();
/* « la force de vos cogneurs et piliers » */
const hommesTexte=k=>{const h=HOMMES[k];return h?QUALITE_NOM[h.q]+' de '+h.qui:''};
/* les joueurs sur qui le plan repose, avec leur note dans la qualité demandée (écran d'avant-match) */
function hommesDe(T,k){const h=HOMMES[k];if(!h||!T)return[];const o=onzeDe(T);return(h.banc?(o.reste||[]).filter(p=>p&&!p.temp).slice(0,3):o.tit.filter(p=>!p.temp&&h.de(p,T))).map(p=>({p,v:h.q==='n'?notePoste(p,null,pj(p)):p[h.q]||0})).sort((a,b)=>b.v-a.v)}
const EXE_MOTS=['faible','moyenne','solide','redoutable'],EXE_SEUILS=[-4,4,10];
function executants(T,k,P,Q){const z={f:1,e:0,s:0,txt:'moyenne',n:0,k};if(!EXE_K.on||!TACTIQUES[k])return z;const h=HOMMES[k];if(!h)return z;
  const J=(P||[]).filter(p=>p&&!p.temp);if(!J.length)return z;const np=p=>notePoste(p,null,pj(p)),moy=L=>L.reduce((a,p)=>a+np(p),0)/L.length;
  const K=h.banc?(onzeDe(T).reste||[]).filter(p=>p&&!p.temp).slice(0,3):J.filter(p=>h.de(p,T)),mT=moy(J),Q2=(Q||[]).filter(p=>p&&!p.temp);let s;
  if(!K.length)s=h.banc||k==='capitaine'?0:EXE_K.vide;
  else{const val=p=>h.q==='n'?np(p):(p[h.q]||0)-((EXE_K.typ[pj(p)]||{})[h.q]||0),ref=Q2.length?EXE_K.soi*mT+(1-EXE_K.soi)*(mT+moy(Q2))/2:mT;s=K.reduce((a,p)=>a+val(p)+pmBonus(p,FAMILLE[k]||k),0)/K.length-ref+(h.banc?EXE_K.banc:0)+(h.d||0)}
  if(s>0&&K.length===1&&!h.seul&&!h.banc)s*=.7; /* un seul bon joueur ne porte pas tout le plan */
  if(k==='lecture')s=Math.max(0,s);
  const e=clamp(EXE_K.k*s,-EXE_K.max,EXE_K.max),f=clamp(1+EXE_K.kf*s,EXE_K.min,EXE_K.max_f),Z=EXE_SEUILS;
  return{f,e,s:Math.round(s*10)/10,txt:EXE_MOTS[s<Z[0]?0:s<Z[1]?1:s<Z[2]?2:3],n:K.length,k}}
const estVariante=k=>!!(VARIANTES_K.on&&FAMILLE_V[k]&&SCHEMAS[k]);
const couleurMait=k=>estVariante(k)?FAMILLE_V[k]:k; /* le plan dont la maîtrise compte */
function varianteOuverte(T,k,X){if(!estVariante(k))return true;const st=T&&T.strat;if(st&&(st.varLib||[]).includes(k))return true;
  const xp=X||(st&&st.xp)||{};return xpVersPct(xp[FAMILLE_V[k]]||0)>=VARIANTES_K.seuil}
const maitrise=(T,k,X)=>{const xp=X||((T&&T.strat&&T.strat.xp)||{});if(estVariante(k)){const m=xpVersPct(xp[FAMILLE_V[k]]||0),P=VARIANTES_K.paliers,n=m>=P[2]?3:m>=P[1]?2:m>=P[0]?1:0;return k==='lecture'||k==='chaos'?Math.max(n,nivMait(xp[k]||0,k)):n} /* la Lecture (jamais diminuée, Juju) et le Chaos (personne ne perd rien) : leurs paliers d'avant, comptés sur leur propre expérience, restent acquis */return nivMait(xp[k]||0,k)};
/* ---------- 21/12 (décision de Juju) : LA MAÎTRISE DES PLANS PAR CLUB, de 0 à 100 ----------
   « Un club qui utilise souvent une stratégie la maîtrise mieux ; un contre qu'on ne maîtrise pas perd de son efficacité,
     et une équipe très rodée sur sa stratégie encaisse mieux le contre. Quand on en maîtrise 3, ça devient intéressant. »
   - Stockage : T.strat.xp[k] = l'expérience du club avec le plan k, en matchs équivalents (comme avant : privée, vuePour supprime T.strat des autres clubs).
     La maîtrise en % se lit sur la courbe (vite au début, de moins en moins) : ~26 après 3 matchs, ~62 après 10, ~85 après une saison de 16.
   - Gain (apresStrat, matchs officiels, ligue, coupe) : le plan du coup d'envoi 1 match (×1,2 victoire, ×0,8 défaite), le plan de mi-temps 0,4.
   - Oubli : à chaque match officiel du club, chaque autre plan perd 2,5 % de son expérience, sans jamais descendre sous 35 % du record (st.max) :
     tourner sur 3 plans les mène tous vers 90 (≈ 50 après 2 saisons, ≈ 65 après 3), sur 6 vers 45 ; un plan délaissé toute une saison perd environ un niveau.
   - Famille : une signature et le plan de base de sa couleur (FAMILLE) se prêtent 40 % de leur maîtrise (même philosophie de jeu). Les paliers des signatures
     et les niveaux (galons) ne comptent que la maîtrise PROPRE ; la famille ne joue que sur le rodage (contre et hors contre).
   - Sur le terrain (simMatch) : le bonus de contre est multiplié par kContre(maîtrise du contreur, maîtrise de la victime) ;
     hors contre, horsContre(m) : de −0,6 % (plan jamais joué) à +0,6 % (plan parfaitement rodé), plus les effets de niveau (« Parfaite »), à la place de l'ancien +1 % par niveau.
   - La maîtrise d'un adversaire n'est jamais affichée en chiffre : l'éclaireur et la gazette n'en donnent qu'un indice (indiceRodage),
     et le pronostic l'estime d'après ses plans joués visibles (maitriseEstimee), jamais d'après ses secrets. */
const MAITRISE_K={
  courbe:[[0,0],[1,10],[3,26],[6,44],[10,62],[16,85],[24,95],[36,100]], /* expérience (matchs) → maîtrise (%) */
  xpMax:40,                  /* l'expérience ne monte pas au-delà (sinon un plan joué 3 saisons ne s'oublierait plus) */
  gain:1,gainV:1.2,gainD:.8, /* par match officiel au coup d'envoi */
  mt:.4,                     /* le plan de mi-temps compte moins */
  oubli:0,plancher:.35,      /* 30/12 (Juju : « ce qui a été fait soit gardé, comme expérience ») : un plan délaissé ne perd plus rien. Avant : .025 par match officiel joué sans lui, jamais sous 35 % du record */
  famille:.4,                /* part prêtée entre un plan de base et les signatures de sa couleur */
  /* kContre = base + contreur × m(contreur) − victime × m(victime), borné [min, max] ; réglé par mesure (labo10/maitrise.md) */
  /* 31/12 (Juju : « l'idée, c'est vraiment que les choses se contrent ») : un contre est FORT par défaut ; bien travaillé il devient très fort, et c'est la maîtrise de la VICTIME qui l'amortit.
     Avant : base .37, contreur .0024, victime .0008, min .15, max .75, impro .0035 (deux débutants : +4 % au lieu de +8 %) */
  base:.75,contreur:.0035,victime:.005,min:.25,max:1.05,
  /* 28/12 (audit, Juju) : un contre IMPROVISÉ (plan bien moins maîtrisé que celui d'en face) perd l'essentiel de son bonus ; à maîtrises proches, rien ne change */
  improSeuil:20,impro:0, /* 31/12 : inutile, la maîtrise de la victime protège déjà */
  hors:.006,                 /* ±0,6 % en attaque et en défense, de m = 0 à m = 100 (neutre à 50) ; s'y ajoutent les effets des niveaux (Parfaite) */
  depart:60,                 /* migration : maîtrise de départ plafonnée (vraie ligue, saison 1 → 2) */
  on:true                    /* false : l'ancien jeu (contre plein, +1 %/niveau) pour les mesures */
};
const xpVersPct=x=>Math.round(interpK(MAITRISE_K.courbe,Math.max(0,x||0)));
const pctVersXp=m=>{const L=MAITRISE_K.courbe;if(m<=0)return 0;for(let i=1;i<L.length;i++)if(m<=L[i][1]){const[a,u]=L[i-1],[b,w]=L[i];return a+(b-a)*(m-u)/(w-u)}return L[L.length-1][0]};
/* la maîtrise propre (sans la famille), en % */
const maitPropre=(T,k,xp)=>xpVersPct(((xp||(T&&T.strat&&T.strat.xp))||{})[k]||0);
/* les plans d'une même couleur (le plan de base et ses signatures) */
const parentsFam=k=>{const f=FAMILLE[k];if(f)return[f].concat(Object.keys(FAMILLE).filter(x=>FAMILLE[x]===f&&x!==k));if(TACTIQUES[k]&&!TACTIQUES[k].secret)return Object.keys(FAMILLE).filter(x=>FAMILLE[x]===k);return[]};
/* la maîtrise effective, en % : la sienne, ou 40 % de la meilleure de sa couleur */
function maitPct(T,k,xp){const X=xp||(T&&T.strat&&T.strat.xp)||{};if(estVariante(k))return xpVersPct(X[FAMILLE_V[k]]||0); /* 21/12 : une variante, c'est la maîtrise de sa couleur */
  const m=xpVersPct(X[k]||0);if(VARIANTES_K.on)return m;const f=parentsFam(k).reduce((b,x)=>Math.max(b,xpVersPct(X[x]||0)),0);return Math.max(m,Math.round(MAITRISE_K.famille*f))}
/* le bonus de contre est multiplié par ce facteur (contreur mc, victime mv, en %) */
/* 21/12 : les exécutants dans le contre : ceux du contreur l'amplifient, ceux de la victime l'amortissent */
function exeContre(c,o){if(!EXE_K.on)return 1;const a=(c.exe||{}).f||1,b=(o.exe||{}).f||1;return a*Math.max(.5,2-b)}
function kContre(mc,mv){const K=MAITRISE_K;if(!K.on)return 1;return clamp(K.base+K.contreur*(mc||0)-K.victime*(mv||0)-(K.impro||0)*Math.max(0,(mv||0)-(mc||0)-K.improSeuil),K.min,K.max)}
/* hors contre : petit malus pour un plan pas maîtrisé, petit bonus pour un plan très rodé */
function horsContre(m){const K=MAITRISE_K;return K.on?1+K.hors*((m||0)-50)/50:1}
/* ce que l'éclaireur et la gazette en disent (jamais le chiffre) : 'aveugle' (≥ 75), 'rode' (≥ 50), 'decouvre' (< 20), sinon null */
/* 21/12 (lisibilité, proposition 2 validée par Juju) : UN SEUL VOCABULAIRE pour la maîtrise : 4 paliers nommés sur la même jauge (0-100, jamais affichée en chiffre).
   Chaque palier ouvre UNE chose : Rodée (40, ≈ 5-6 matchs) le premier style de la stratégie ; Maîtrisée (50, ≈ 7 matchs) les variantes de la famille ;
   Parfaite (85, ≈ une saison) le second style et l'effet de signature d'un plan de base (le niveau 3 du moteur, 16 matchs = 85 : inchangé). */
const PALIERS_MAIT=[40,50,80]; /* 21/12 18h26 (Juju) : Rodée à 40 (≈ 5-6 matchs) et Parfaite à 80 (≈ une bonne saison), comme prévu au départ */
const palierM=m=>m>=PALIERS_MAIT[2]?3:m>=PALIERS_MAIT[1]?2:m>=PALIERS_MAIT[0]?1:0;
/* le palier affiché d'une stratégie (une variante : celui de sa famille ; la Lecture et le Chaos gardent au moins leurs paliers d'avant, jamais diminués) */
function palierDe(T,k,X){const n=palierM(maitPct(T,k,X));return k==='lecture'||k==='chaos'?Math.max(n,nivMait((((X||(T&&T.strat&&T.strat.xp))||{})[k])||0,k)):n}
const PALIER_OUVRE=['',EVOLUTIONS_EN_PAUSE?'':'Première évolution à choisir pour cette stratégie.','Les variantes de la famille s\'ouvrent (si votre composition les permet).',EVOLUTIONS_EN_PAUSE?'Un contre vous fera moins mal.':'Seconde évolution à choisir, et un contre vous fera moins mal.'];
/* ce que l'éclaireur et la gazette en disent (jamais le chiffre), avec les mots des paliers : 'aveugle' = Parfaite, 'rode' = Maîtrisée, 'decouvre' = Brouillon */
function indiceRodage(m){const n=palierM(m);return n===3?'aveugle':n===2?'rode':n===0?'decouvre':null}
/* l'expérience d'un club rejouée d'après les plans visibles (coups d'envoi de l'historique) : l'estimation de l'éclaireur, et la migration */
function xpDepuisHist(S,T){const X={},mx={};(S.hist||[]).forEach(h=>{const k=h.d===T.id?0:h.e===T.id?1:-1;if(k<0)return;const t=h.o&&h.o[k]&&h.o[k].t;
  const sc=h.sc||[0,0];gagnerXp(X,mx,TACTIQUES[t]?t:null,null,sc[k]>sc[1-k]?1:sc[k]<sc[1-k]?-1:0)});return X}
/* un match officiel : le plan du coup d'envoi t0 gagne, celui de mi-temps un peu, tous les autres s'oublient un peu (r : 1 victoire, 0 nul, −1 défaite) */
function gagnerXp(X,mx,t0,mt,r){const K=MAITRISE_K,g=K.gain*(r>0?K.gainV:r<0?K.gainD:1),arr=x=>Math.round(x*1000)/1000;
  const cj=[t0,mt].filter(Boolean).map(couleurMait);Object.keys(X).forEach(t=>{if(t===t0||t===mt||cj.includes(t))return;let pl=K.plancher*(mx[t]||0);if(SCHEMAS[t]&&(mx[t]||0)>=SIG_SEUILS[2])pl=Math.max(pl,SIG_SEUILS[1]); /* une signature portée au sommet ne retombe jamais sous « Maîtrisée » */
    if(X[t]>pl)X[t]=arr(Math.max(pl,X[t]*(1-K.oubli)))});
  const add=(t,x)=>{if(!t)return;X[t]=arr(Math.min(K.xpMax,(X[t]||0)+x));mx[t]=Math.max(mx[t]||0,X[t])};
  add(t0,g);if(estVariante(t0))add(FAMILLE_V[t0],g); /* 21/12 : la variante fait progresser sa couleur (et garde son propre compteur, pour l'historique) */
  if(mt&&mt!==t0){add(mt,g*K.mt);if(estVariante(mt)&&FAMILLE_V[mt]!==t0)add(FAMILLE_V[mt],g*K.mt)}}
/* l'estimation de l'éclaireur : ce que tout le monde a vu jouer (jamais T.strat d'un autre) */
function maitriseEstimee(S,adv){return xpDepuisHist(S,adv)}
/* 23/12 (pronostics) : dans une ligue ou une partie MIGRÉE (commencée avant la maîtrise des plans), la vraie maîtrise a été plafonnée à MAITRISE_K.depart
   le jour de la migration (migrerMaitrise) ; l'estimation ci-dessus, elle, rejouait tout l'historique sans plafond : la barre « Vos chances » croyait
   chaque adversaire bien plus rodé qu'il ne l'est (vraie ligue : 36 % de victoires annoncées contre un ami pour 42 % réelles). S.maitDepuis = [saison, jour]
   de la migration : l'historique d'avant est rejoué, plafonné comme l'a été la vraie maîtrise, puis la suite normalement. Sert à la barre seulement. */
function maitriseEstimeeProno(S,adv){const D=S&&S.maitDepuis;if(!Array.isArray(D))return xpDepuisHist(S,adv);
  const X={},mx={},cap=pctVersXp(MAITRISE_K.depart);let fait=false;const plaf=()=>{if(fait)return;fait=true;Object.keys(X).forEach(k=>{if(X[k]>cap)X[k]=Math.round(cap*1000)/1000;mx[k]=X[k]})};
  (S.hist||[]).forEach(h=>{const k=h.d===adv.id?0:h.e===adv.id?1:-1;if(k<0)return;if(!(h.s<D[0]||(h.s===D[0]&&h.j<D[1])))plaf();
    const t=h.o&&h.o[k]&&h.o[k].t,sc=h.sc||[0,0];gagnerXp(X,mx,TACTIQUES[t]?t:null,null,sc[k]>sc[1-k]?1:sc[k]<sc[1-k]?-1:0)});plaf();return X}
/* 21/12 (Juju, 13h07) : LA MAÎTRISE DE CHAQUE STRATÉGIE, à côté de celle de sa famille. T.strat.xpPlan[id] (record : xpPlanMax) : même courbe, mêmes gains
   et même oubli que la maîtrise de famille, mais seulement pour ce plan-là (le Jeu au sol ne compte pas les matchs joués en Orchestre). Elle ne sert qu'aux
   paliers des STYLES (SPE_K.seuils 40/80) ; la famille (T.strat.xp) garde tout le reste (ouverture des variantes à 50, contres, rodage). Privée comme T.strat. */
function gagnerXpPlan(X,mx,t0,mt,r){const K=MAITRISE_K,g=K.gain*(r>0?K.gainV:r<0?K.gainD:1),arr=x=>Math.round(x*1000)/1000;
  Object.keys(X).forEach(t=>{if(t===t0||t===mt)return;const pl=K.plancher*(mx[t]||0);if(X[t]>pl)X[t]=arr(Math.max(pl,X[t]*(1-K.oubli)))});
  const add=(t,x)=>{if(!t||!TACTIQUES[t])return;X[t]=arr(Math.min(K.xpMax,(X[t]||0)+x));mx[t]=Math.max(mx[t]||0,X[t])};add(t0,g);if(mt&&mt!==t0)add(mt,g*K.mt)}
const pctPlan=(T,k)=>xpVersPct(((T&&T.strat&&T.strat.xpPlan)||{})[k]||0);
function xpPlanDepuisHist(S,T){const X={},mx={};(S.hist||[]).forEach(h=>{const k=h.d===T.id?0:h.e===T.id?1:-1;if(k<0)return;const t=h.o&&h.o[k]&&h.o[k].t;
  const sc=h.sc||[0,0];gagnerXpPlan(X,mx,TACTIQUES[t]?t:null,null,sc[k]>sc[1-k]?1:sc[k]<sc[1-k]?-1:0)});return X}
/* migration (une fois, S.xpPlanV1) : la maîtrise de chaque stratégie rejouée sur l'historique visible, plafonnée à MAITRISE_K.depart ; un plan absent de l'historique :
   la moitié de son expérience (de famille pour un plan de base) ; les styles déjà choisis par couleur restent au plan de base de cette couleur (mêmes clés). */
/* 30/12 (Juju : « il faut que ce qui a été fait soit gardé, comme expérience ») : une fois par partie, chaque club retrouve TOUTE l'expérience de ses plans,
   rejouée sur l'historique visible sans le plafond de départ (60) ni l'oubli. Jamais moins que ce qu'il a déjà. Mêmes règles pour tous les clubs. */
function rendreExperience(S){if(!S||!S.teams||S.expRendue||!S.maitV2)return false;S.expRendue=1;const o=MAITRISE_K.oubli;MAITRISE_K.oubli=0;
  try{S.teams.forEach(T=>{const st=T&&T.strat;if(!st)return;const plus=(A,M,X)=>Object.keys(X).forEach(k=>{if(X[k]>(A[k]||0))A[k]=X[k];if(A[k]>(M[k]||0))M[k]=A[k]});
    plus(st.xp||(st.xp={}),st.max||(st.max={}),xpDepuisHist(S,T));plus(st.xpPlan||(st.xpPlan={}),st.xpPlanMax||(st.xpPlanMax={}),xpPlanDepuisHist(S,T))})}finally{MAITRISE_K.oubli=o}
  S.maitDepuis=null; /* plus de plafond : l'estimation de l'adversaire rejoue tout l'historique elle aussi */return true}
function migrerXpPlan(S){const a=migrerXpPlan0(S),b=rendreExperience(S);return a||b}
function migrerXpPlan0(S){if(!S||!S.teams||S.xpPlanV1)return false;S.xpPlanV1=1;const cap=pctVersXp(MAITRISE_K.depart);
  S.teams.forEach(T=>{if(!T||!T.strat||T.strat.xpPlan)return;const st=T.strat,X=xpPlanDepuisHist(S,T),Y={};
    Object.keys(X).forEach(k=>{if(X[k]>0)Y[k]=Math.round(Math.min(cap,X[k])*1000)/1000});
    Object.keys(st.xp||{}).forEach(k=>{if(!(k in Y)&&TACTIQUES[k]&&st.xp[k]>0)Y[k]=Math.round(Math.min(cap,st.xp[k]*.5)*1000)/1000});
    st.xpPlan=Y;st.xpPlanMax=Object.assign({},Y)});return true}
/* mes plans les plus maîtrisés (le répertoire), [{k, m}] */
function repertoire(T,n){const X=(T&&T.strat&&T.strat.xp)||{};return Object.keys(X).filter(k=>TACTIQUES[k]&&X[k]>0&&!estVariante(k)).map(k=>({k,m:maitPct(T,k)})).sort((a,b)=>b.m-a.m).slice(0,n||3)}
/* ---------- 21/12 (décision de Juju) : LES SPÉCIALISATIONS DES PLANS (« le style ») ----------
   Chaque couleur (les 5 de base + Équilibré, Chaos, Lecture) se spécialise en DEUX TOURS de trois choix : 1er tour quand sa maîtrise atteint SPE_K.seuils[0] (40),
   2e tour à SPE_K.seuils[1] (80). Les trois choix du 2e tour sont les mêmes quel que soit le 1er : 9 façons de jouer chaque plan. Le style vaut pour toute la couleur
   (variantes comprises). Stockage : T.strat.spe[couleur] = [id du 1er tour, id du 2e tour] (privé : vuePour retire T.strat des autres clubs).
   21/12 (Juju, 13h07) : le style se choisit désormais PAR STRATÉGIE (chaque plan de base et chaque variante), dans la liste de SA famille (la Lecture et le Chaos
   gardent les leurs) : T.strat.spe[id du plan] ; les paliers 40/80 se lisent sur la maîtrise de la stratégie elle-même (pctPlan, T.strat.xpPlan). Un style choisi
   pour une couleur avant cette version reste à son plan de base (mêmes clés). Les effets des styles ne changent pas.
   Règles fermes : (a) un style n'agit QUE pendant le match, sur le jeu de l'équipe (jamais d'information sur les choix d'un adversaire) ;
   (b) chaque style est un avantage ET un coût, aucune des 9 combinaisons d'une couleur ne domine (labo10/specialisations.md) ;
   (c) la Lecture du jeu SANS style garde exactement sa force : ses styles la personnalisent (lecK = 1 sans style) ;
   (d) tout reste dans l'esprit du plafond de RODAGE (un style pèse quelques points, jamais un écrasement) ;
   (e) changer un style déjà choisi = un « stage tactique » payé en po (de plus en plus cher si on change souvent) et la maîtrise de la couleur baisse un peu.
   Sans aucun style dans le match, le moteur ne consomme aucun tirage de plus (test_non_regression identique). */
const SPE_K={on:!EVOLUTIONS_EN_PAUSE,seuils:[PALIERS_MAIT[0],PALIERS_MAIT[2]] /* Rodée 40 et Parfaite 80 */,
  stage:{prix:30,pas:20,baisse:5}, /* stage tactique : 30 po, +20 po par stage déjà fait cette saison et la précédente ; −5 points de maîtrise de la couleur */
  auto:3                           /* un ami absent depuis 3 matchs : l'intendant choisit pour lui (pilote) */};
const SPE_COUL=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
const SPE_TOURS={sol:[['rouleau','unedeux','tranchee'],['usure','finition','patience']],
  contre:[['contreEclair','assassin','piege'],['sangfroidC','venin','dernierQuart']],
  pressing:[['pressHaut','pressCible','pressTournant'],['etouffant','rugueux','relais']],
  aerien:[['bombe','fusee','pluie'],['mainFerme','ventArriere','poker']],
  mur:[['murFer','murRespire','murCollant'],['serrer','rempart','massue']],
  equilibre:[['polyvalent','discipline','auScore'],['metronome','sobre','opportuniste']],
  chaos:[['chaosTotal','chaosRuse','chaosBrutal'],['folie','tempete','fete']],
  lecture:[['lecEclair','lecPatiente','lecCollective'],['anticipation','contreLecture','sangfroidL']]};
/* nom, avantage (+), coût (−) : une ligne chacun à l'écran */
const STYLE={
  rouleau:{nom:'Rouleau',plus:'Vous gardez le ballon plus longtemps.',moins:'Vos attaques sont plus lentes.'},
  unedeux:{nom:'Une-deux',plus:'Attaques rapides et tranchantes.',moins:'Vous perdez plus souvent le ballon.'},
  tranchee:{nom:'Tranchée',plus:'Vos piliers protègent encore mieux leurs coéquipiers.',moins:'L\'équipe se fatigue plus (fin de match, et après).'},
  usure:{nom:'Usure',plus:'L\'adversaire s\'épuise : il baisse en fin de match, et récupère moins bien.',moins:'Votre attaque démarre doucement.'},
  finition:{nom:'Finition',plus:'Des tirs plus précis.',moins:'Moins de tirs : on attend la bonne occasion.'},
  patience:{nom:'Patience',plus:'Plus fort en 2e mi-temps.',moins:'Plus faible en 1re mi-temps.'},
  contreEclair:{nom:'Contre éclair',plus:'Beaucoup plus de contres éclairs.',moins:'Ils sont moins dangereux.'},
  assassin:{nom:'Contre assassin',plus:'Des contres rares, mais mortels.',moins:'Ils partent beaucoup moins souvent.'},
  piege:{nom:'Le piège',plus:'Plus fort quand l\'adversaire mène.',moins:'Un peu plus mou le reste du temps.'},
  sangfroidC:{nom:'Mains propres' /* 21/12 (lisibilité) : « Sang-froid » était aussi un style de la Lecture et un pouvoir de légende */,plus:'Moins de cartons.',moins:'Vos coups font moins mal.'},
  venin:{nom:'Venin',plus:'Vos coups blessent plus.',moins:'Plus de cartons.'},
  dernierQuart:{nom:'Dernier quart',plus:'Gros bonus dans le dernier quart d\'heure.',moins:'Départ timide.'},
  pressHaut:{nom:'Pressing haut',plus:'Beaucoup de ballons volés (possession).',moins:'Grosse fatigue : fin de match difficile, et après.'},
  pressCible:{nom:'Pressing ciblé',plus:'Éteint le meilleur joueur adverse.',moins:'Laisse respirer les autres : le pressing pèse un peu moins.'},
  pressTournant:{nom:'Pressing tournant',plus:'Beaucoup moins de fatigue après le match.',moins:'Un pressing un peu moins fort.'},
  etouffant:{nom:'Étouffant',plus:'L\'adversaire attaque moins bien.',moins:'Votre défense est plus exposée.'},
  rugueux:{nom:'Rugueux',plus:'Plus de coups, plus de blessés en face.',moins:'Plus de cartons.'},
  relais:{nom:'Relais',plus:'À la pause, un remplaçant frais entre pour le titulaire le plus fatigué ; moins de fatigue après.',moins:'Un titulaire ne joue qu\'une mi-temps : votre banc compte.'},
  bombe:{nom:'Bombe',plus:'Les longues passes font plus de buts.',moins:'Et plus de ballons perdus.'},
  fusee:{nom:'Fusée',plus:'Tout passe par le duo passeur-coureur : très fort s\'ils sont vos meilleurs.',moins:'Faible si votre duo est en dessous du reste.'},
  pluie:{nom:'Pluie fine',plus:'Petites passes sûres : plus de ballon, matchs plus réguliers.',moins:'Rarement décisives : attaque moins tranchante.'},
  mainFerme:{nom:'Main ferme',plus:'Moitié moins de ballons interceptés (contres éclairs, murs).',moins:'Des passes moins ambitieuses.'},
  ventArriere:{nom:'Vent arrière',plus:'Bonus à domicile.',moins:'Malus à l\'extérieur.'},
  poker:{nom:'Coup de poker',plus:'Une fois par mi-temps, une passe folle qui peut marquer.',moins:'Si elle rate, l\'attaque est perdue.'},
  murFer:{nom:'Mur de fer',plus:'Défense encore renforcée.',moins:'Attaque encore affaiblie.'},
  murRespire:{nom:'Mur qui respire',plus:'Les attaques repoussées lancent des contres.',moins:'Un peu moins solide.'},
  murCollant:{nom:'Mur collant',plus:'Épuise l\'adversaire en 2e mi-temps (et après le match).',moins:'Fatigue aussi votre Mur.'},
  serrer:{nom:'Serrer les dents',plus:'Gros bonus en défense quand vous menez.',moins:'Malus en attaque quand vous êtes mené.'},
  rempart:{nom:'Rempart',plus:'Moins de blessures subies.',moins:'Moins de coups rendus.'},
  massue:{nom:'Coup de massue',plus:'Vos cogneurs frappent plus souvent, et plus fort.',moins:'Plus de cartons.'},
  polyvalent:{nom:'Polyvalent',plus:'Un petit bonus partout.',moins:'Rien de marquant.'},
  discipline:{nom:'Discipliné',plus:'Moins de cartons, moins de blessures subies.',moins:'Un jeu moins dangereux.'},
  auScore:{nom:'Au score',plus:'Plus offensif mené, plus solide quand vous menez.',moins:'Chaque fois, l\'autre moitié du jeu recule.'},
  metronome:{nom:'Métronome',plus:'Une forme régulière : pas de soir sans.',moins:'Peu de grands soirs : moins de coups d\'éclat.'},
  sobre:{nom:'Sobre',plus:'Moins de fatigue après le match.',moins:'Un peu moins d\'intensité.'},
  opportuniste:{nom:'Opportuniste',plus:'Plus fort contre un joker (Équilibré, Chaos, Lecture).',moins:'Un peu moins fort contre un plan de couleur.'},
  chaosTotal:{nom:'Chaos total',plus:'Matchs extrêmes : plus de coups de folie, gros écarts.',moins:'Dans les deux sens.'},
  chaosRuse:{nom:'Chaos rusé',plus:'Le hasard penche un peu plus pour vous.',moins:'Moins de coups d\'éclat.'},
  chaosBrutal:{nom:'Chaos brutal',plus:'Plus de bagarre : des mêlées et des blessés.',moins:'Des deux côtés.'},
  folie:{nom:'Folie',plus:'Chaque mi-temps tire un bonus…',moins:'… ou un malus.'},
  tempete:{nom:'Tempête',plus:'On vous contre moins bien : le plan adverse vous lit mal.',moins:'Votre jeu est plus brouillon.'},
  fete:{nom:'La fête',plus:'La ferveur monte tout le match.',moins:'Départ lent, et la fatigue monte aussi.'},
  lecEclair:{nom:'Lecture éclair',plus:'Vous lisez l\'adversaire plus tôt.',moins:'Le bonus de lecture est plus faible.'},
  lecPatiente:{nom:'Lecture patiente',plus:'Gros bonus de lecture en 2e mi-temps.',moins:'Rien lu en 1re mi-temps.'},
  lecCollective:{nom:'Lecture collective',plus:'Le bonus grandit avec les automatismes de vos titulaires.',moins:'Faible dans une équipe nouvelle.'},
  anticipation:{nom:'Anticipation',plus:'Plus d\'interceptions : des attaques adverses coupées.',moins:'Vous attaquez moins.'},
  contreLecture:{nom:'Contre-lecture',plus:'Ne craint plus le Chaos.',moins:'Bonus de lecture un peu réduit.'},
  sangfroidL:{nom:'Tête froide' /* 21/12 (lisibilité) : « Sang-froid » existait aussi à la Contre */,plus:'Moins de cartons, mental solide en fin de match.',moins:'Départ prudent.'}};
SPE_COUL.forEach(c=>SPE_TOURS[c].forEach((L,t)=>L.forEach(id=>{STYLE[id].c=c;STYLE[id].t=t+1})));
/* les chiffres (réglés par la mesure : labo10/specialisations.md ; a = attaque, d = défense, ph = temps fort 0-7) */
const SPE_N={
  rouleau:{poss:.02,a:.965},unedeux:{poss:-.02,a:1.045},tranchee:{prote:1.5,finA:.985,finD:.985,fat:5},
  usure:{debA:.95,advFin:.97,advFat:5},finition:{seuil:.93,saute:.1},patience:{m1:.965,m2:1.04},
  contreEclair:{p:.5,seuil:1.27},assassin:{p:.2,seuil:1.02},piege:{mene:1.06,sinon:.98},
  sangfroidC:{carte:.6,coup:.85},venin:{coup:1.3,carte:1.3},dernierQuart:{fin:1.06,deb:.95},
  pressHaut:{poss:.025,fin:.96,fat:6},pressCible:{star:.88,k:.985},pressTournant:{k:.999,fat:-6},
  etouffant:{advA:.95,d:.97},rugueux:{coups:1.5,coup:1.25,carte:1.25},relais:{m2:1.05,fat:-3},
  bombe:{a:1.08,poss:-.02},fusee:{k:.012,min:.92,max:1.1},pluie:{poss:.025,a:.985,bruit:.75},
  mainFerme:{inter:.5,a:.97},ventArriere:{dom:1.035,ext:.96},poker:{p:.7},
  murFer:{a:.95,d:1.05},murRespire:{d:.985,p:.15},murCollant:{advM2:.98,fin:.965,fat:4,advFat:5},
  serrer:{mene:1.08,mal:.95},rempart:{subi:.75,coups:.75},massue:{coups:1.35,coup:1.1,carte:1.3},
  polyvalent:{k:1.006},discipline:{carte:.55,subi:.8,coups:.85,a:1},auScore:{plus:1.045,moins:.97},
  metronome:{bruit:.6,jour:.5},sobre:{k:.998,fat:-5},opportuniste:{joker:1.04,base:.98},
  chaosTotal:{p:.24,bruit:1.15,tour:[1.09,.92]},chaosRuse:{pour:.04,but:.28},chaosBrutal:{but:.3,melee:.8,coups:1.2,coup:1.15},
  folie:{bon:1.045,mal:.95},tempete:{contre:.5,a:.97},fete:{base:.96,pas:.01,fat:4},
  lecEclair:{lu:-1,k:.8},lecPatiente:{lu:4,k:1.7},lecCollective:{min:.8,pente:.4},
  anticipation:{p:.1,poss:-.02},contreLecture:{k:.95},sangfroidL:{carte:.6,fin:1.04,deb:.96}};
/* la couleur qui porte le style d'un plan (une variante : sa couleur ; un plan secret hors couleur : aucune) */
const couleurSpe=k=>FAMILLE[k]||(SPE_COUL.includes(k)?k:null);
/* les styles d'un club pour le plan k : [] ou [t1] ou [t1, t2] */
function speDe(T,k){if(!SPE_K.on||!T||!T.strat||!T.strat.spe)return[];const c=couleurSpe(k);return c&&Array.isArray(T.strat.spe[k])?T.strat.spe[k].filter(x=>STYLE[x]&&STYLE[x].c===c):[]} /* 21/12 (13h07) : le style est choisi PAR STRATÉGIE (spe[id du plan]) dans la liste de sa famille */
/* dans le match : les styles du camp c (recalculés si le plan change : mi-temps, Marionnettiste) */
function speC(c){if(!c)return[];if(c._speT!==c.tactique){c._speT=c.tactique;c._spe=speDe(c.T,c.tactique)}return c._spe}
const aSpe=(c,id)=>{const L=speC(c);return L.length>0&&(L[0]===id||L[1]===id)};
const speActif=c=>!((c.planOff||0)>(c.phase||0)); /* le Troupeau éteint aussi le style */
/* le facteur de style en attaque et en défense, au temps fort en cours (notes) ; null si aucun style des deux côtés */
function styleK(c){const L=speC(c),o=c.adv,LO=o?speC(o):[];if(!L.length&&!LO.length)return null;
  const N=SPE_N,ph=c.phase||0,d=o?(c.score||0)-(o.score||0):0;let a=1,df=1;const has=id=>L[0]===id||L[1]===id,hasO=id=>LO[0]===id||LO[1]===id;
  if(L.length&&speActif(c)){
    if(has('rouleau'))a*=N.rouleau.a;if(has('unedeux'))a*=N.unedeux.a;if(has('tranchee')&&ph>=6){a*=N.tranchee.finA;df*=N.tranchee.finD}
    if(has('usure')&&ph<=1)a*=N.usure.debA;if(has('patience')){const k=ph<4?N.patience.m1:N.patience.m2;a*=k;df*=k}
    if(has('piege')){const k=d<0?N.piege.mene:N.piege.sinon;a*=k;df*=k}
    if(has('dernierQuart')){const k=ph>=6?N.dernierQuart.fin:ph<=1?N.dernierQuart.deb:1;a*=k;df*=k}
    if(has('pressHaut')&&ph>=6){a*=N.pressHaut.fin;df*=N.pressHaut.fin}if(has('pressCible')){a*=N.pressCible.k;df*=N.pressCible.k}if(has('pressTournant')){a*=N.pressTournant.k;df*=N.pressTournant.k}
    if(has('etouffant'))df*=N.etouffant.d;if(has('relais')&&ph>=4&&c.relaisFait){a*=N.relais.m2;df*=N.relais.m2}
    if(has('bombe'))a*=N.bombe.a;if(has('fusee'))a*=fuseeK(c);if(has('pluie'))a*=N.pluie.a;if(has('mainFerme'))a*=N.mainFerme.a;
    if(has('ventArriere')){const k=c.dom?N.ventArriere.dom:N.ventArriere.ext;a*=k;df*=k}
    if(has('murFer')){a*=N.murFer.a;df*=N.murFer.d}if(has('murRespire'))df*=N.murRespire.d;if(has('murCollant')&&ph>=6){a*=N.murCollant.fin;df*=N.murCollant.fin}
    if(has('serrer')){if(d>0)df*=N.serrer.mene;else if(d<0)a*=N.serrer.mal}
    if(has('polyvalent')){a*=N.polyvalent.k;df*=N.polyvalent.k}if(has('discipline'))a*=N.discipline.a;
    if(has('auScore')){if(d<0){a*=N.auScore.plus;df*=N.auScore.moins}else if(d>0){df*=N.auScore.plus;a*=N.auScore.moins}}
    if(has('sobre')){a*=N.sobre.k;df*=N.sobre.k}
    if(has('opportuniste')&&o){const j=['equilibre','chaos','lecture'].includes(o.tactique),k=j?N.opportuniste.joker:N.opportuniste.base;a*=k;df*=k}
    if(has('folie')&&c.folieK){a*=c.folieK;df*=c.folieK}if(has('tempete'))a*=N.tempete.a;if(has('fete'))a*=N.fete.base+N.fete.pas*ph;
    if(has('sangfroidL')){if(ph>=6){a*=N.sangfroidL.fin;df*=N.sangfroidL.fin}else if(ph<=1)a*=N.sangfroidL.deb}}
  if(LO.length&&o&&speActif(o)){if(hasO('usure')&&ph>=5){a*=N.usure.advFin;df*=N.usure.advFin}if(hasO('murCollant')&&ph>=4){a*=N.murCollant.advM2;df*=N.murCollant.advM2}if(hasO('etouffant'))a*=N.etouffant.advA}
  return a===1&&df===1?null:[a,df]}
/* Fusée : le duo passeur-coureur (meilleurs à leur poste) comparé au reste des titulaires */
function fuseeK(c){if(c._fusee)return c._fusee;const P=c.terrain.filter(p=>!p.temp),best=po=>P.filter(p=>pj(p)===po).map(p=>notePoste(p,null,po)).sort((x,y)=>y-x)[0];
  const a=best('Passeur'),b=best('Coureur'),N=SPE_N.fusee;if(a==null||b==null||!P.length)return c._fusee=N.min;const m=P.reduce((s,p)=>s+notePoste(p,null,pj(p)),0)/P.length;
  return c._fusee=clamp(1+N.k*((a+b)/2-m),N.min,N.max)}
/* possession de départ (au coup d'envoi) */
function speP(c){let x=0;['rouleau','unedeux','pressHaut','bombe','pluie','anticipation'].forEach(id=>{if(aSpe(c,id))x+=SPE_N[id].poss});return x}
/* le bruit des duels (tirs) : Métronome et Pluie fine régularisent, Chaos total amplifie (le sien et celui d'en face) */
function speBruit(c,att){if(!c)return 1;let k=1;if(aSpe(c,'metronome'))k*=SPE_N.metronome.bruit;if(att&&aSpe(c,'pluie'))k*=SPE_N.pluie.bruit;if(aSpe(c,'chaosTotal')||(c.adv&&aSpe(c.adv,'chaosTotal')))k*=SPE_N.chaosTotal.bruit;return k}
/* les coups : fréquence (frappeur h), gravité (frappeur, victime), cartons */
function speCoups(c){let k=1;if(aSpe(c,'rugueux'))k*=SPE_N.rugueux.coups;if(aSpe(c,'massue'))k*=SPE_N.massue.coups;if(aSpe(c,'rempart'))k*=SPE_N.rempart.coups;if(aSpe(c,'discipline'))k*=SPE_N.discipline.coups;
  if(aSpe(c,'chaosBrutal')||(c.adv&&aSpe(c.adv,'chaosBrutal')))k*=SPE_N.chaosBrutal.coups;return k}
function speGrav(h,o){let k=1;if(aSpe(h,'venin'))k*=SPE_N.venin.coup;if(aSpe(h,'rugueux'))k*=SPE_N.rugueux.coup;if(aSpe(h,'massue'))k*=SPE_N.massue.coup;if(aSpe(h,'sangfroidC'))k*=SPE_N.sangfroidC.coup;
  if(aSpe(h,'chaosBrutal')||aSpe(o,'chaosBrutal'))k*=SPE_N.chaosBrutal.coup;if(aSpe(o,'rempart'))k*=SPE_N.rempart.subi;if(aSpe(o,'discipline'))k*=SPE_N.discipline.subi;return k}
function speCarte(c){let k=1;['sangfroidC','venin','rugueux','massue','discipline','sangfroidL'].forEach(id=>{if(aSpe(c,id))k*=SPE_N[id].carte});return k}
/* le contre éclair : qui en a, à quelle fréquence, avec quel seuil */
const eclairPlan=c=>c.tactique==='contre'||(FAMILLE[c.tactique]==='contre'&&(aSpe(c,'contreEclair')||aSpe(c,'assassin')))||aSpe(c,'murRespire');
function eclairP(d,a){let p=d.tactique==='contre'?PLAN_K.eclair:FAMILLE[d.tactique]==='contre'?PLAN_K.eclair*.5:0;
  if(aSpe(d,'contreEclair'))p=p*SPE_N.contreEclair.p/PLAN_K.eclair;else if(aSpe(d,'assassin'))p=p*SPE_N.assassin.p/PLAN_K.eclair;if(aSpe(d,'murRespire'))p=Math.max(p,SPE_N.murRespire.p);
  if(aSpe(a,'mainFerme'))p*=SPE_N.mainFerme.inter;return p}
const eclairSeuil=d=>aSpe(d,'contreEclair')?SPE_N.contreEclair.seuil:aSpe(d,'assassin')?SPE_N.assassin.seuil:1.18;
/* fatigue d'après-match (points de forme en plus perdus par ses joueurs), ses styles et ceux d'en face */
function speFat(c,o){let x=0;['tranchee','pressHaut','pressTournant','relais','murCollant','sobre','fete'].forEach(id=>{if(aSpe(c,id))x+=SPE_N[id].fat});
  if(o){if(aSpe(o,'usure'))x+=SPE_N.usure.advFat;if(aSpe(o,'murCollant'))x+=SPE_N.murCollant.advFat}return x}
/* la Lecture du jeu : quand elle lit (décalage) et combien (× LECTURE_K) ; 1 sans style (consigne de Juju : jamais diminuée d'office) */
function lecK(c){if(aSpe(c,'lecEclair'))return SPE_N.lecEclair.k;if(aSpe(c,'lecPatiente'))return SPE_N.lecPatiente.k*(aSpe(c,'contreLecture')?SPE_N.contreLecture.k:1);
  let k=1;if(aSpe(c,'lecCollective')){const N=SPE_N.lecCollective,au=clamp((autoK(c.T,c.terrain)-1)/AUTO_K.max,0,1);k=N.min+N.pente*au}if(aSpe(c,'contreLecture'))k*=SPE_N.contreLecture.k;return k}
function luSpe(c,l){if(aSpe(c,'lecEclair'))return Math.max(1,l+SPE_N.lecEclair.lu);if(aSpe(c,'lecPatiente'))return Math.max(l,SPE_N.lecPatiente.lu);return l}
/* une attaque avec style : Coup de poker (une fois par mi-temps, à la première attaque : la passe folle marque ou se perd), Finition (on attend la bonne occasion) */
function speAttaque(c,i,ph,m){const mi=ph<4?0:1;
  if(aSpe(c,'poker')&&!(c.poker||(c.poker=[0,0]))[mi]){c.poker[mi]=1;c.st.tirs++;const L=c.terrain.filter(p=>pj(p)==='Coureur'||pj(p)==='Passeur'),t=wpick(L.length?L:c.terrain,p=>Math.pow((p.v+p.t)/100,2));
    if(R()<SPE_N.poker.p)return{poker:true,but:t,j:t.nom};c.st.occ++;return{poker:true,j:t.nom}}
  if(aSpe(c,'finition')&&R()<SPE_N.finition.saute)return{perdu:true};return null}
/* ce qui reste à choisir : [{c: couleur, t: 1|2, m: maîtrise}] */
/* 21/12 (13h07) : par STRATÉGIE (c = id du plan, plan de base ou variante), paliers lus sur la maîtrise du plan lui-même (pctPlan) */
function spePendantes(T){if(!SPE_K.on||!T||!T.strat)return[];const sp=T.strat.spe||{},XP=T.strat.xpPlan||{},L=[];
  Object.keys(XP).filter(k=>TACTIQUES[k]&&couleurSpe(k)&&XP[k]>0).sort((a,b)=>XP[b]-XP[a]).forEach(c=>{const m=pctPlan(T,c),s=sp[c]||[];if(!s[0]&&m>=SPE_K.seuils[0])L.push({c,t:1,m});else if(s[0]&&!s[1]&&m>=SPE_K.seuils[1])L.push({c,t:2,m})});return L}
/* le prix du prochain stage tactique (changer un style déjà choisi) */
function prixStage(S,T){const st=T&&T.strat||{},H=st.speStages||[],s=(S&&S.saison)||1,n=H.filter(x=>x>=s-1).length;return SPE_K.stage.prix+SPE_K.stage.pas*n}
/* choisir (gratuit, palier atteint) ou changer (stage tactique, payant) un style ; renvoie {msg} ou {erreur} */
function specialiser(S,T,c,t,id){if(!SPE_K.on)return{erreur:EVOLUTIONS_EN_PAUSE?'Les évolutions des plans sont en pause pour l\'instant.':'Les évolutions ne sont pas ouvertes.'};t=+t;const st=stratDe(T);const fc=TACTIQUES[c]?couleurSpe(c):null;if(!fc)return{erreur:'Stratégie inconnue.'}; /* 21/12 (13h07) : c = la stratégie (id du plan) */
  if(!(t===1||t===2)||!SPE_TOURS[fc][t-1].includes(id))return{erreur:'Cette évolution n\'existe pas pour cette stratégie.'};
  const sp=st.spe||(st.spe={}),cur=sp[c]||[],m=pctPlan(T,c),nom=TACTIQUES[c].nom;
  if(cur[t-1]===id)return{erreur:'C\'est déjà son évolution.'};
  if(!cur[t-1]){if(t===2&&!cur[0])return{erreur:'Choisissez d\'abord la première évolution.'};if(m<SPE_K.seuils[t-1])return{erreur:'Il faut que « '+nom+' » atteigne le palier « '+MAIT_NOMS[t===1?1:3]+' » (il en est à « '+MAIT_NOMS[palierM(m)]+' »).'};
    const L=cur.slice();L[t-1]=id;sp[c]=L;return{msg:'« '+nom+' » joue désormais en « '+STYLE[id].nom+' ». '+STYLE[id].plus+' '+STYLE[id].moins}}
  /* changement : le stage tactique */
  const prix=prixStage(S,T);if(typeof huissiers==='function'&&S&&huissiers(S,T))return{erreur:'Les huissiers bloquent les dépenses.'};if((T.or||0)<prix)return{erreur:'Le stage tactique coûte '+prix+' po.'};
  T.or-=prix;const L=cur.slice();L[t-1]=id;sp[c]=L;(st.speStages=st.speStages||[]).push((S&&S.saison)||1);
  const m2=Math.max(0,m-SPE_K.stage.baisse),XP=st.xpPlan||(st.xpPlan={});XP[c]=Math.min(XP[c]||0,Math.round(pctVersXp(m2)*1000)/1000); /* la maîtrise de CETTE stratégie baisse (pas celle de la famille) */
  return{msg:'Stage tactique (−'+prix+' po) : « '+nom+' » passe en « '+STYLE[id].nom+' ». Le temps de réapprendre, sa maîtrise baisse un peu.',prix}}
/* le choix de l'ordinateur et de l'intendant : selon l'effectif (sans tirage au sort) */
function speAuto(T,k,t){const c=couleurSpe(k)||k,L=SPE_TOURS[c][t-1],J=onzeDe(T),P=J.tit.filter(p=>!p.temp),B=(J.reste||[]).filter(p=>!p.temp&&!p.reserve);
  const np=po=>P.filter(p=>pj(p)===po).length,mT=P.length?P.reduce((s,p)=>s+notePoste(p,null,pj(p)),0)/P.length:50,mB=B.length?B.slice(0,4).reduce((s,p)=>s+notePoste(p),0)/Math.min(4,B.length):0;
  const fx={c,tactique:k,terrain:P},fus=(()=>{const best=po=>P.filter(p=>pj(p)===po).map(p=>notePoste(p,null,po)).sort((x,y)=>y-x)[0];const a=best('Passeur'),b=best('Coureur');return a!=null&&b!=null?(a+b)/2-mT:-9})();
  const frele=P.filter(p=>p.race==='elfe'||p.race==='gobelin'||p.trait==='verre').length,durs=P.filter(p=>p.race==='orque'||p.race==='nain').length,cog=np('Cogneur'),pil=np('Pilier');
  const score={rouleau:1,unedeux:np('Coureur')>=3?2:0,tranchee:pil>=2?2.5:pil?.5:-1,usure:1,finition:np('Coureur')>=2?1.2:.5,patience:.8,
    contreEclair:1.2,assassin:np('Coureur')>=2?1:.3,piege:.9,sangfroidC:frele>=2?1.3:.8,venin:durs>=2?1.4:.6,dernierQuart:1,
    pressHaut:.8,pressCible:1,pressTournant:1.2,etouffant:1,rugueux:durs+cog>=3?1.5:.4,relais:B.length>=2&&mB>=mT-4?1.6:-1,
    bombe:1,fusee:fus>=3?2.5:fus>=0?.8:-1,pluie:1,mainFerme:1,ventArriere:.9,poker:.8,
    murFer:1,murRespire:np('Coureur')>=2?1.3:.6,murCollant:.9,serrer:1,rempart:frele>=2?1.6:.8,massue:cog>=2?1.5:.3,
    polyvalent:1.1,discipline:frele>=2?1.3:.7,auScore:1,metronome:1,sobre:1.1,opportuniste:.8,
    chaosTotal:.8,chaosRuse:1.2,chaosBrutal:durs>=2?1.4:.5,folie:.8,tempete:1,fete:1,
    lecEclair:1,lecPatiente:.9,lecCollective:autoMoy(T,P)>=.4?1.8:.3,anticipation:1,contreLecture:1.1,sangfroidL:1};
  return L.slice().sort((x,y)=>(score[y]||0)-(score[x]||0)||L.indexOf(x)-L.indexOf(y))[0]}
/* l'ordinateur choisit tout de suite ; un ami absent depuis SPE_K.auto matchs : l'intendant choisit pour lui (et le dit) */
function speAutoClub(S,T,dire){const out=[];spePendantes(T).forEach(x=>{const id=speAuto(T,x.c,x.t);const r=specialiser(S,T,x.c,x.t,id);if(r.msg)out.push({c:x.c,id})});
  if(dire&&out.length&&S&&estH(T)){const g=G(S,T);out.forEach(x=>echo(g,'Barnabus : « Vous n\'étiez pas là : j\'ai choisi l\'évolution de « '+TACTIQUES[x.c].nom+' » d\'après notre effectif : '+STYLE[x.id].nom+'. Vous pourrez en changer (stage tactique). »'))}return out}
/* le style dans la page « Pourquoi ? » et la gazette : seulement pour SON club ; pour l'adversaire, jamais le nom (ses choix restent secrets) */
const etListeM=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1];
const SPE_TXT_MOI=[n=>'votre évolution « '+n+' » a donné sa couleur au match',n=>'le « '+n+' » de vos joueurs s\'est vu sur le terrain',n=>'votre « '+n+' » a pesé'];
/* ---------- 21/12 (décision de Juju) : LES AUTOMATISMES (cohésion automatique) ----------
   Pour chaque paire de joueurs d'un club, une jauge CACHÉE (T.auto['idA-idB'], en matchs joués ensemble ; privée en ligue : vuePour).
   - Monte à chaque match officiel (apresStrat → majAutomatismes) joué ENSEMBLE sur le terrain : 1 si les deux étaient titulaires, 0,5 si l'un est entré en cours de match ;
     ×1 pour une victoire, ×1,15 pour un nul, ×1,2 pour une défaite (on apprend plus dans la difficulté).
   - S'érode de 2 % par match officiel du club où la paire n'a pas joué ensemble ; disparaît si l'un des deux quitte le club (ou meurt).
   - Niveau d'une paire : 1 − exp(−x / AUTO_K.tau) ; effet : bonus attaque ET défense = 1 + AUTO_K.max × (moyenne des niveaux des paires parmi les titulaires sur le terrain).
     Réglé par mesure (labo10/automatismes.md) : une équipe inchangée depuis ~1,5-2 saisons gagne ~+4 points de victoire par match à force égale.
   - Rien d'affiché : une phrase de Barnabus quand une paire franchit un palier (AUTO_K.paliers), une tournure au tableau noir de temps en temps,
     et le facteur « Les automatismes » dans la page « Pourquoi ? » quand il a pesé. */
/* 21/12 (Juju, lisibilité) : plus de « noyau » ni de paires montrées. Deux joueurs sont LIÉS dès AUTO_K.lien matchs ensemble ; l'effet grandit avec le NOMBRE de liens
   entre les titulaires (et leur ancienneté) : 2 titulaires liés, un peu ; 3, 4, 5… ; les 6 qui se connaissent tous, l'effet plein. Bonus = 1 + max × (somme des niveaux
   des paires LIÉES parmi les titulaires) / 15 (les 15 paires de 6 titulaires). Une équipe entière ensemble depuis 1,5-2 saisons : comme avant (≈ +4 à +5 points de victoire,
   labo10/lisibilite_2112.md) ; une recrue casse ses 5 liens le temps de se faire une place. Le groupe (le plus grand ensemble de titulaires tous liés entre eux) se raconte :
   « 4 de vos titulaires jouent ensemble les yeux fermés ». Le plafond commun (RODAGE_K) ne change pas. */
const AUTO_K={lien:5,tau:17,max:.035 /* 21/12 : .03 → .035 (Vestiaire soudé supprimé ; mesuré : +4,4 points de victoire à 1,5 saison, +5,1 à 2 saisons, labo10/lisibilite_2112/mesure_automatismes_groupes_035.txt) */,sub:.5,gain:[1.2,1.15,1],erosion:.02,xMax:60,depart:.5,on:true};
const autoCle=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const autoNiv=x=>1-Math.exp(-(x||0)/AUTO_K.tau);
/* la moyenne des niveaux des paires parmi les joueurs P (titulaires sur le terrain, sans les stagiaires) */
/* 21/12 (E) : le NOYAU de l'équipe : la moyenne des 2/3 meilleures paires (AUTO_K.noyau). Une recrue (5 paires neuves sur 15) ne casse donc pas les automatismes
   des autres : un vrai renfort reste un vrai renfort ; une équipe qui change 3 titulaires ou plus, elle, les perd. */
function autoInfo(T,P){const z={f:0,g:0};const A=T&&T.auto;if(!A)return z;const Q=(P||[]).filter(p=>p&&!p.temp);const n=Q.length;if(n<2)return z;
  const M=Q.map(()=>Q.map(()=>false));let f=0;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const x=A[autoCle(Q[i].id,Q[j].id)]||0;if(x>=AUTO_K.lien){f+=autoNiv(x);M[i][j]=M[j][i]=true}}
  let g=0;if(f>0&&n<=12)for(let m=1;m<(1<<n);m++){const I=[];for(let i=0;i<n;i++)if(m>>i&1)I.push(i);if(I.length<=g||I.length<2)continue;if(I.every((a,x)=>I.every((b,y)=>y<=x||M[a][b])))g=I.length}
  return{f:Math.min(1,f/Math.max(NB_TIT*(NB_TIT-1)/2,n*(n-1)/2)),g}}
function autoMoy(T,P){const A=T&&T.auto;if(!A)return 0;const Q=(P||[]).filter(p=>p&&!p.temp),n=Q.length;if(n<2)return 0;let f=0; /* 01/01 : la même somme qu'autoInfo, sans chercher le groupe (lent, et inutile pendant un match) */
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const x=A[autoCle(Q[i].id,Q[j].id)]||0;if(x>=AUTO_K.lien)f+=autoNiv(x)}return Math.min(1,f/Math.max(NB_TIT*(NB_TIT-1)/2,n*(n-1)/2))}
const autoK=(T,P)=>1+AUTO_K.max*autoMoy(T,P);
/* 25/12 (simplification, Juju) : LE COLLECTIF en UN seul indicateur, sans chiffre, pour l'écran d'avant-match. C'est le facteur « rodage » du match (simMatch),
   recalculé avant le coup d'envoi pour le plan k : maîtrise hors contre × joueurs clés (part positive du bonus du plan) × automatismes, bornés ensemble (RODAGE_K).
   Renvoie le niveau n (0 à 3, COLLECTIF_NOMS) et de quoi écrire le détail au toucher (palier p, joueurs clés ex, titulaires liés g). Aucun tirage, aucun effet sur le match. */
const COLLECTIF_NOMS=['fragile','en construction','solide','bien huilé'],COLLECTIF_SEUILS=[.997,1.012,1.026];
function collectifDe(T,k,adv){const z={n:1,r:1,m:0,p:0,ex:'moyens',cles:false,g:0};if(!T||!TACTIQUES[k])return z;const P=onzeDe(T).tit,t=TACTIQUES[k],m=maitPct(T,k);
  let e={e:0,txt:'moyenne'};try{e=executants(T,k,P,adv?onzeDe(adv).tit:null)}catch(x){}
  const mk=MAITRISE_K.on?(k==='lecture'?Math.max(1,horsContre(m)):horsContre(m)):1,ak=AUTO_K.on?autoK(T,P):1,g=AUTO_K.on?autoInfo(T,P).g:0;
  const r=clamp(mk*ak,RODAGE_K.min,RODAGE_K.max),Q=COLLECTIF_SEUILS;
  return{r,n:r<Q[0]?0:r<Q[1]?1:r<Q[2]?2:3,m,p:palierM(m),ex:e.txt,cles:!!HOMMES[k],g}}
/* Barnabus, quand le groupe de titulaires qui se connaissent tous grandit (jamais de paire nommée).
   26/12 (Juju : « ça charge trop ») : il ne le dit plus (AUTO_BARNABUS=false) ; le collectif se lit au toucher d'un plan. */
const AUTO_BARNABUS=false;
const AUTO_GRP=g=>g>=NB_TIT?['Barnabus : « Toute l\'équipe joue ensemble les yeux fermés. Ça ne s\'achète pas, ça : gardez-la comme elle est. »','Barnabus : « Les six se connaissent par cœur. Trente ans que je traîne ici, je n\'ai jamais vu ça. »']
  :g>=4?['Barnabus : « '+g+' de vos titulaires jouent ensemble les yeux fermés. Si vous les séparez, ne venez pas pleurer. »','Barnabus : « '+g+' de vos titulaires se trouvent sans se regarder. Encore un peu, et ce sera toute l\'équipe. »']
  :['Barnabus : « '+g+' de vos titulaires commencent à se trouver sur le terrain. Ça ne s\'achète pas, ça. »','Barnabus : « Ils sont '+g+' à se chercher moins et à se trouver plus. Gardez-les ensemble. »'];
/* après un match officiel du club (côté k de res) */
function majAutomatismes(S,T,res,k){if(!AUTO_K.on||!T||!res||!res.joueurs)return null;const A=T.auto||(T.auto={});
  const vivants=new Set(T.joueurs.filter(p=>!p.mort).map(p=>p.id));Object.keys(A).forEach(c=>{const[a,b]=c.split('-').map(Number);if(!vivants.has(a)||!vivants.has(b))delete A[c]});
  const tit=new Set(String(T.dernier||'').split(',').filter(Boolean).map(Number)),J=(res.joueurs[k]||[]).map(j=>j.id).filter(id=>vivants.has(id));
  const sc=res.score[k],so=res.score[1-k],g=sc<so?AUTO_K.gain[0]:sc===so?AUTO_K.gain[1]:AUTO_K.gain[2];
  const joue=new Set();const titP=T.joueurs.filter(p=>tit.has(p.id)&&!p.mort),g0=autoInfo(T,titP).g;
  const cb=res.bras&&res.bras[k]; /* 21/12 : les automatismes montent plus vite autour du capitaine */
  for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){const c=autoCle(J[i],J[j]);joue.add(c);const w=(tit.has(J[i])&&tit.has(J[j])?1:AUTO_K.sub)*brasAuto(cb,J[i],J[j]);
    A[c]=Math.round(Math.min(AUTO_K.xMax,(A[c]||0)+g*w)*100)/100}
  Object.keys(A).forEach(c=>{if(!joue.has(c)){A[c]=Math.round(A[c]*(1-AUTO_K.erosion)*100)/100;if(A[c]<.05)delete A[c]}});
  return{g0,g1:autoInfo(T,titP).g}}
/* migration (une fois, S.autoV1) : la saison passée n'a pas gardé les compositions match par match. Estimation prudente : deux joueurs qui ont joué
   sm_a et sm_b des N matchs de la saison ont forcément joué au moins sm_a + sm_b − N matchs ensemble ; plafonné à mi-chemin (niveau AUTO_K.depart). */
function migrerAutomatismes(S){if(!S||!S.teams||S.autoV1)return false;S.autoV1=1;const cap=-AUTO_K.tau*Math.log(1-AUTO_K.depart);
  S.teams.forEach(T=>{if(!T||!T.joueurs||T.auto)return;const J=T.joueurs.filter(p=>!p.mort&&!p.temp&&(p.sm||0)>0);const N=Math.max(0,...J.map(p=>p.sm||0));const A={};
    for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++){const lb=(J[i].sm||0)+(J[j].sm||0)-N;if(lb>0)A[autoCle(J[i].id,J[j].id)]=Math.round(Math.min(cap,lb)*100)/100}
    T.auto=A});return true}
/* migration (une fois, S.pmV1) : ce que chaque joueur connaît des plans. Pas de compositions match par match : borne basse prudente — un joueur qui a joué sm des N
   matchs de la saison, dans un club qui a joué n fois une couleur, l'a forcément jouée au moins sm + n − N fois ; plafonnée à mi-chemin (niveau 0,5). */
function migrerPm(S){if(!S||!S.teams||S.pmV1)return false;S.pmV1=1;const cap=-PM_K.tau*Math.log(.5);
  S.teams.forEach(T=>{if(!T||!T.joueurs)return;const H=(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id));if(!H.length)return;const n={};
    H.forEach(h=>{const t=h.o[h.d===T.id?0:1].t;if(TACTIQUES[t]){const c=pmCoul(t);n[c]=(n[c]||0)+1}});const N=Math.max(H.length,...T.joueurs.map(p=>p.sm||0));
    T.joueurs.forEach(p=>{if(p.mort||p.temp||p.pm)return;const X={};Object.keys(n).forEach(c=>{const lb=(p.sm||0)+n[c]-N;if(lb>0)X[c]=Math.round(Math.min(cap,lb)*100)/100});if(Object.keys(X).length)p.pm=X})});return true}
/* ---------- 21/12 (décision de Juju) : LE CAPITAINE (le brassard), pour tous les clubs ----------
   - T.brassard = l'id du capitaine choisi (en tête de la liste des titulaires : un seul geste, le glisser en haut ; ou « Donner le brassard » sur sa fiche).
     T.brasChoisi : le club l'a choisi lui-même (sinon une légende au pouvoir Capitaine, titulaire, le prend d'office). En ligue : champ `cap` des ordres.
   - S'il n'est pas sur le terrain au coup d'envoi : le VICE-CAPITAINE (le titulaire au meilleur leadership) porte le brassard, effet × BRAS_K.vice.
   - LEADERSHIP (0-1, calculé, jamais stocké sauf p.capL envoyé par le serveur à son club) : l'ancienneté au club (matchs joués au club, p.jc ;
     les fondateurs : p.matchs) MULTIPLIE le reste (mental, camaraderie, automatismes avec les autres titulaires, âge) : un capitaine arrivé hier vaut peu.
   - PERSONNALITÉ (p.capP, tirée une fois par joueur, sans toucher au hasard des matchs) : Meneur (attaque), Roc (défense), Grande gueule
     (l'arbitre siffle plus contre l'adversaire, mais lui prend plus de cartons), Père tranquille (automatismes plus rapides, moins de cartons) ;
     découverte quand le club le nomme la première fois (T.brasVus), puis connue.
   - Effet : bonus attaque/défense (BRAS_K.base × leadership^pow, réparti selon la personnalité), un peu plus quand on est mené, moins de cartons,
     automatismes plus rapides autour de lui. Compté À PART du plafond du rodage (facteur « Le capitaine » du « Pourquoi ? »).
   - Revers : capitaine blessé ou exclu en cours de match → l'équipe perd ses repères (1 − BRAS_K.perte × leadership) jusqu'à la fin ;
     changer de capitaine moins de BRAS_K.changeMin matchs après le précédent changement agace le vestiaire (forme et camaraderie en baisse).
   - Histoire : le mot du capitaine dans la gazette (rubriquesGazette), et un capitaine fidèle (BRAS_K.honneur saisons) gagne un tableau au mur.
   Réglé par mesure : labo10/capitaine.md (labo10/mesure_capitaine.js). */
const BRAS_K={on:true,base:.021,pow:1.6,mene:.009,vice:.6,cartons:.25,perte:.03,autoCap:.35,tau:25,changeMin:3,changeForme:4,changeK:1,legMin:.85,saisonMin:8,honneur:[3,6],
  perso:{meneur:{a:1.5,d:.5},roc:{a:.5,d:1.5},gueule:{a:.8,d:.8,arb:.25,soi:1.5},tranquille:{a:.85,d:.85,cartons:.2,auto:.25}},varK:[1.5,1.75,2]};
const BRAS_PERSOS=['meneur','roc','gueule','tranquille'];
const BRAS_NOM={meneur:'Meneur',roc:'Roc',gueule:'Grande gueule',tranquille:'Père tranquille'};
const BRAS_DESC={meneur:'pousse l\'attaque : ses coéquipiers osent plus devant',roc:'tient la défense : derrière lui, personne ne recule',gueule:'parle fort à l\'arbitre : plus de fautes sifflées contre l\'adversaire, mais plus de cartons à son nom',tranquille:'soude le groupe : automatismes qui montent plus vite, moins de cartons pour l\'équipe'};
const BRAS_NIV=['tout neuf','léger','correct','solide','fort','exceptionnel'];
const ancClub=p=>!p?0:typeof p.jc==='number'?p.jc:(p.matchs||0);
function capPerso(p){if(!p)return null;if(!BRAS_PERSOS.includes(p.capP))p.capP=BRAS_PERSOS[hachage('brassard|'+p.id+'|'+(p.nom||''))>>>30];return p.capP}
/* le leadership de p dans le club T (P : les titulaires avec qui il joue, pour les automatismes) */
function leadership(T,p,P){if(!p||p.temp)return 0;const h=p.h||{};
  if(typeof p.capL==='number')return p.capL; /* en ligue, côté appli : le serveur a fait le calcul avec les notes cachées (vuePour ; jamais stocké sur le serveur) */
  const fA=1-Math.exp(-ancClub(p)/BRAS_K.tau),m=typeof h.m==='number'?h.m:57,k=typeof h.k==='number'?h.k:57;
  let fAu=0;if(T&&T.auto&&P){const Q=P.filter(q=>q&&!q.temp&&q.id!==p.id);if(Q.length)fAu=Q.reduce((s,q)=>s+autoNiv(T.auto[autoCle(p.id,q.id)]),0)/Q.length}
  const q=.4*clamp((m-25)/65,0,1)+.2*clamp((k-25)/65,0,1)+.25*fAu+.15*clamp(((p.age||25)-20)/10,0,1);
  let L=fA*(.3+.7*q);if(p.pv==='capitaine')L=Math.max(L,BRAS_K.legMin);return Math.round(L*1000)/1000}
const nivLeader=L=>L<.12?0:L<.3?1:L<.45?2:L<.6?3:L<.78?4:5;
function meilleurCapitaine(T,P){const Q=(P||[]).filter(p=>p&&!p.temp);return Q.slice().sort((a,b)=>leadership(T,b,Q)-leadership(T,a,Q)||a.id-b.id)[0]||null}
/* tient le brassard à jour : capitaine parti ou mort → plus de capitaine ; l'ordinateur garde le sien tant qu'il est titulaire (ou absent pour soin) */
function assurerBrassard(T){if(!BRAS_K.on||!T||!T.joueurs)return null;const vivant=id=>T.joueurs.some(p=>p.id===id&&!p.mort&&!p.temp);
  if(T.brassard!=null&&!vivant(T.brassard)){T.brassard=null;T.brasChoisi=false}
  const tit=onzeDe(T).tit.filter(p=>!p.temp);
  if(!estH(T)&&!T.enLigueHumain&&T.brassard!=null){const c=T.joueurs.find(p=>p.id===T.brassard);if(c&&dispo(c)&&!tit.includes(c))T.brassard=null}
  if(estH(T)&&!T.brasChoisi){const lg=tit.find(p=>p.pv==='capitaine');if(lg)T.brassard=lg.id} /* une légende Capitaine prend le brassard d'office, tant que le club n'en a pas choisi un */
  if(T.brassard==null&&tit.length){const b=meilleurCapitaine(T,tit);if(b)T.brassard=b.id}
  return T.brassard}
/* qui porte le brassard parmi P (le terrain) : le capitaine, sinon le vice-capitaine */
function brassardDe(T,P){const Q=(P||[]).filter(p=>p&&!p.temp);if(!Q.length)return null;const c=Q.find(p=>p.id===T.brassard);if(c)return{p:c,vice:false};
  const b=meilleurCapitaine(T,Q);return b?{p:b,vice:T.brassard!=null}:null}
/* nommer un capitaine (geste du club) ; renvoie {nouveau:true} la première fois que le club découvre sa personnalité */
function nommerCapitaine(T,id){const p=T&&T.joueurs.find(q=>q.id===id&&!q.mort&&!q.temp);if(!p)return null;const r={p,change:T.brassard!==id,nouveau:false};
  T.brassard=id;T.brasChoisi=true;const V=T.brasVus||(T.brasVus=[]);if(!V.includes(id)){V.push(id);r.nouveau=true}capPerso(p);return r}
const persoConnue=(T,p)=>!!(T&&p&&(T.brasVus||[]).includes(p.id));
/* au coup d'envoi (simMatch), aucun tirage */
function poserBrassard(c){c.bras=null;if(!BRAS_K.on||!c.T)return;assurerBrassard(c.T);const P=c.terrain.filter(p=>!p.temp);const b=brassardDe(c.T,P);if(!b)return;
  const L=leadership(c.T,b.p,P);c.bras={p:b.p,id:b.p.id,des:c.T.brassard,vice:b.vice,L,Le:L*(b.vice?BRAS_K.vice:1),perso:capPerso(b.p),sorti:false}}
/* l'effet sur le terrain (notes) : [attaque, défense] ; amp > 1 : la variante « Capitaine » */
function brasEffet(c,amp){const b=c.bras;if(!b)return[1,1];
  if(b.sorti){if(amp>1)return[1,1] /* la variante a son propre prix (SIG2_K.capSorti) */;const k=1-BRAS_K.perte*b.Le;return[k,k]}
  const pp=BRAS_K.perso[b.perso]||{a:1,d:1},e=BRAS_K.base*Math.pow(b.Le,BRAS_K.pow)*(amp||1);let ka=1+e*pp.a,kd=1+e*pp.d;
  if(c.adv&&(c.score||0)<(c.adv.score||0)){const m=1+BRAS_K.mene*b.Le*(amp||1);ka*=m;kd*=m} /* menés : il remonte les manches */
  return[ka,kd]}
/* les cartons : le camp ch commet la faute (fr), co le subit */
function brasCartons(ch,co,fr){let k=1;const b=ch&&ch.bras;if(b&&!b.sorti){const pp=BRAS_K.perso[b.perso]||{};k*=1-BRAS_K.cartons*b.Le;if(pp.cartons)k*=1-pp.cartons*b.Le;if(pp.soi&&fr===b.p)k*=pp.soi}
  const a=co&&co.bras;if(a&&!a.sorti){const pp=BRAS_K.perso[a.perso]||{};if(pp.arb)k*=1+pp.arb*a.Le}return k}
const brasRes=c=>c.bras?{id:c.bras.id,des:c.bras.des,nom:c.bras.p.nom,sexe:c.bras.p.sexe,vice:c.bras.vice,L:Math.round(c.bras.L*100)/100,perso:c.bras.perso,sorti:c.bras.sorti||null}:null;
/* le coup de pouce aux automatismes autour du capitaine (majAutomatismes) */
function brasAuto(b,a,c){if(!b||b.vice||!BRAS_K.on)return 1;return 1+(a===b.id||c===b.id?BRAS_K.autoCap*b.L:0)+(b.perso==='tranquille'?BRAS_K.perso.tranquille.auto*b.L:0)}
const BRAS_AGACE=['Barnabus : « Encore un nouveau capitaine ? Le vestiaire ne sait plus à qui obéir. Laissez le brassard au même bras au moins trois matchs. »',
  'Barnabus : « Le brassard change de bras plus vite que les chaussettes. Les joueurs râlent : un capitaine, ça se garde. »',
  'Barnabus : « Trois capitaines en un mois, et plus personne n\'écoute personne. Choisissez-en un, et tenez-vous-y. »'];
/* après un match officiel (apresStrat) : matchs avec le brassard, et le vestiaire agacé par les changements trop fréquents */
function majCapitaine(S,T,res,k){if(!BRAS_K.on||!T||!res||!res.bras||!res.bras[k])return null;const b=res.bras[k],out={};
  const p=T.joueurs.find(q=>q.id===b.id);
  if(p&&!b.vice){p.capM=(p.capM||0)+1;const s=S.saison||1,cs=p.capSais||(p.capSais={});cs[s]=(cs[s]||0)+1;Object.keys(cs).forEach(x=>{if(+x<s-1)delete cs[x]})}
  const des=b.des;if(des!=null){if(T.brasPrec!=null&&T.brasPrec!==des){if((T.brasJ||0)<BRAS_K.changeMin){out.agace=true;T.joueurs.forEach(q=>{if(q.mort||q.temp)return;q.forme=clamp(q.forme-BRAS_K.changeForme,5,100);if(q.h&&typeof q.h.k==='number')q.h.k=clamp(q.h.k-BRAS_K.changeK,camPlancher(q),99)})}T.brasJ=0}else T.brasJ=(T.brasJ||0)+1;T.brasPrec=des}
  if(out.agace&&estH(T)&&S.teams.includes(T)){const g=G(S,T);echo(g,BRAS_AGACE[(T.brasN=(T.brasN||0)+1)%BRAS_AGACE.length])}
  return out}
/* fin de saison (trophees) : un capitaine fidèle gagne un tableau au mur (BRAS_K.honneur : à sa 3e et à sa 6e saison de capitaine) */
function honneurCapitaines(S,tous){const out=[];tous.forEach(o=>{const p=o.p;if(!p||p.mort||p.temp)return;const n=(p.capSais&&p.capSais[S.saison])||0;if(n<BRAS_K.saisonMin)return;
  p.capS=(p.capS||0)+1;if(!BRAS_K.honneur.includes(p.capS))return;p.tab=(p.tab||0)+1;p.capHon=(p.capHon||0)+1;
  const e={titre:'Capitaine fidèle',pid:p.id,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,club:o.T.court,couleur:o.T.couleur,moi:estH(o.T),saison:S.saison,detail:p.capS+' saisons avec le brassard'};if(S.multi)e.cid=o.T.id;S.fame.push(e);out.push(e)});return out}
/* migration (une fois, S.brasV1) : capitaine = une légende Capitaine titulaire, sinon le premier titulaire si le club a rangé lui-même ses titulaires, sinon le plus ancien au club ;
   annonce courte dans le courrier (g.brasAnnonce) ; sa personnalité est découverte. */
function migrerCapitaine(S){if(!S||!S.teams||S.brasV1)return false;S.brasV1=1;
  S.teams.forEach(T=>{if(!T||!T.joueurs||T.brassard!=null)return;const tit=T.joueurs.filter(p=>p.titulaire&&!p.mort&&!p.temp&&!p.reserve);const Q=tit.length?tit:T.joueurs.filter(p=>!p.mort&&!p.temp);if(!Q.length)return;
    const c=Q.find(p=>p.pv==='capitaine')||(T.ordreLibre?Q[0]:Q.slice().sort((a,b)=>ancClub(b)-ancClub(a)||leadership(T,b,Q)-leadership(T,a,Q)||a.id-b.id)[0]);
    T.brassard=c.id;T.brasChoisi=false;T.brasVus=[c.id];capPerso(c);
    if(estH(T)){const g=G(S,T);g.brasAnnonce={s:S.saison||1,j:S.jour||0,id:c.id,t:'Le brassard est à '+c.nom+' ('+BRAS_NOM[c.capP]+' : '+BRAS_DESC[c.capP]+'). Glissez un autre joueur en tête de vos titulaires pour le changer.'}}});return true}
/* migration (une fois, S.varV1) : un club qui jouait déjà une signature garde le droit de la jouer, même si sa couleur n'est pas encore à 50 (T.strat.varLib) */
function migrerVariantes(S){if(!S||!S.teams||S.varV1)return false;S.varV1=1;
  S.teams.forEach(T=>{if(!T||!T.strat)return;const st=T.strat,L=new Set(st.varLib||[]);Object.keys(st.xp||{}).forEach(k=>{if(FAMILLE_V[k]&&SCHEMAS[k]&&st.xp[k]>0)L.add(k)});
    (S.hist||[]).forEach(h=>{const i=h.d===T.id?0:h.e===T.id?1:-1;const t=i>=0&&h.o&&h.o[i]&&h.o[i].t;if(t&&FAMILLE_V[t]&&SCHEMAS[t])L.add(t)});if(L.size)st.varLib=[...L]});return true}
/* migration (une fois, S.neutreV1) : la famille neutre. Une Lecture ou un Chaos déjà joués restent ouverts (varLib) ; la maîtrise de l'Équilibré devient au moins
   la meilleure de ses membres (une ligue migrée avant cette version avait la Lecture et le Chaos à part), plafonnée à MAITRISE_K.depart si elle vient d'eux. */
function migrerNeutre(S){if(!S||!S.teams||S.neutreV1)return false;S.neutreV1=1;const cap=pctVersXp(MAITRISE_K.depart);
  S.teams.forEach(T=>{if(!T||!T.strat)return;const st=T.strat,X=st.xp||(st.xp={}),L=new Set(st.varLib||[]);
    ['lecture','chaos'].forEach(k=>{if((X[k]||0)>0)L.add(k)});(S.hist||[]).forEach(h=>{const i=h.d===T.id?0:h.e===T.id?1:-1;const t=i>=0&&h.o&&h.o[i]&&h.o[i].t;if(t==='lecture'||t==='chaos')L.add(t)});
    if(L.size)st.varLib=[...L];
    const m=Math.min(cap,Math.max(X.lecture||0,X.chaos||0));if(m>(X.equilibre||0)){X.equilibre=Math.round(m*1000)/1000;st.max=st.max||{};st.max.equilibre=Math.max(st.max.equilibre||0,X.equilibre)}});return true}
/* 23/12 (pronostics) : une ligue ou une partie migrée AVANT que la date de migration soit notée (S.maitDepuis) : on la retrouve. Pour chaque coupure
   possible de l'historique, on rejoue la maîtrise comme la migration l'a posée (plafond avant la coupure) et on garde celle qui retombe le mieux sur la
   vraie maîtrise des clubs qu'on connaît (tous au serveur, le sien dans l'appli). null = jamais migrée (née avec la maîtrise) : rien à plafonner. */
function daterMaitrise(S){S.maitDepuis=null;const H=S.hist||[];if(!H.length)return;const cap=pctVersXp(MAITRISE_K.depart);
  const T=S.teams.filter(t=>t&&t.strat&&t.strat.xp&&Object.keys(t.strat.xp).length);if(!T.length)return;
  if(!T.some(t=>{const X=xpDepuisHist(S,t);return Object.keys(X).some(k=>X[k]>cap*1.05)}))return; /* le plafond ne changerait rien */
  const ecart=D=>{const s0=S.maitDepuis;S.maitDepuis=D;let e=0;T.forEach(t=>{const X=D?maitriseEstimeeProno(S,t):xpDepuisHist(S,t),Y=t.strat.xp;new Set(Object.keys(X).concat(Object.keys(Y))).forEach(k=>{if(TACTIQUES[k])e+=Math.abs((X[k]||0)-(Y[k]||0))})});S.maitDepuis=s0;return e};
  const der=H[H.length-1],C=[[der.s,(der.j||0)+1]],vus={};H.forEach(h=>{const c=h.s+':'+h.j;if(!vus[c]){vus[c]=1;C.push([h.s,h.j||0])}});
  let best=null,eb=ecart(null);C.forEach(D=>{const e=ecart(D);if(e<eb-1e-6){eb=e;best=D}});S.maitDepuis=best}
/* migration (une fois, S.maitV2) : la maîtrise de départ rejouée sur l'historique visible (saison en cours et précédente), plafonnée à MAITRISE_K.depart.
   L'ancienne expérience (st.xp, autre échelle : gains 1,5/1/0,5 et oubli par saison) est remplacée ; st.max garde le record pour les paliers. */
function migrerMaitrise(S){if(S&&S.teams&&S.maitV2&&S.maitDepuis===undefined)daterMaitrise(S);if(!S||!S.teams||S.maitV2)return false;S.maitV2=1;if((S.hist||[]).length)S.maitDepuis=[S.saison||1,S.jour||0]; /* 23/12 : la date de la migration, pour l'estimation de la barre (maitriseEstimeeProno) */const cap=pctVersXp(MAITRISE_K.depart);
  S.teams.forEach(T=>{if(!T||!T.strat)return;const st=T.strat,X=xpDepuisHist(S,T),Y={};
    Object.keys(X).forEach(k=>{if(X[k]>0)Y[k]=Math.round(Math.min(cap,X[k])*1000)/1000});
    Object.keys(st.xp||{}).forEach(k=>{if(!(k in Y)&&st.xp[k]>0)Y[k]=Math.round(Math.min(cap,st.xp[k]*.5)*1000)/1000}); /* un plan joué hors de l'historique (coupe, Semaine du Gourdin, saison plus ancienne) : la moitié de l'ancienne expérience */
    st.xp=Y;st.max=st.max||{};Object.keys(Y).forEach(k=>{st.max[k]=Math.max(st.max[k]||0,Y[k])})});
  return true}
const SIGNATURE={equilibre:'Insondable : les stratèges adverses lisent mal votre jeu.',mur:'Le malus d\'attaque du mur est divisé par deux.',pressing:'Plus de fatigue après le pressing.',contre:'Contre-attaque affûtée : +5 % en défense, plus de malus d\'attaque.',sol:'+7 % en attaque au lieu de +5 %.',aerien:'+7 % en attaque au lieu de +5 %, et encore plus de passes décisives.'};
/* les schémas qu'un club a découverts et que ses titulaires permettent */
/* LABO : une signature apparaît d'elle-même dès que les titulaires la permettent (plus d'adoption) */
function schemasPossibles(T,P,x){const y=Object.assign({T},x||{});return SCHEMA_IDS.filter(k=>varianteOuverte(T,k,y.xpEst)&&SCHEMAS[k].test(P||[],y))} /* 21/12 : une variante verrouillée n'est pas possible */
function tacPermise(T,k,P,x){if(!TACTIQUES[k])return false;if(!TACTIQUES[k].secret)return true;return !!SCHEMAS[k]&&varianteOuverte(T,k,x&&x.xpEst)&&(!P||SCHEMAS[k].test(P,Object.assign({T},x||{})))}
/* le nom d'une stratégie, vu par un club : les schémas qu'il ne connaît pas restent des « formations inconnues » */
function connaitTac(T,k){const t=TACTIQUES[k];if(!t)return false;if(!t.secret)return true;const s=T&&T.strat;return !!s&&(s.carnet.includes(k)||s.vus.includes(k))}
function nomTacPour(T,k){const t=TACTIQUES[k];if(!t)return'une formation inconnue';return connaitTac(T,k)?t.nom:'une formation inconnue'}

/* ---------- États d'équipe ---------- */
const ETATS=[
  {id:'pur',nom:'Sang pur',cond:'6 titulaires du même peuple',effet:'+8 % en attaque et en défense',att:1.08,def:1.08,test:x=>x.max>=6-EPS_PL},
  {id:'clan',nom:'Esprit de clan',cond:'4 ou 5 titulaires du même peuple, ou deux peuples à 3 titulaires chacun',effet:'+4 % en attaque et en défense',att:1.04,def:1.04,test:x=>(x.max>=4-EPS_PL&&x.max<6-EPS_PL)||Object.values(x.r).filter(v=>v>=3-EPS_PL).length>=2}, /* t7 : le « 3 + 3 » (deux clans) n'avait aucun bonus : 37 % à force égale */
  /* 31/12 (idée de Juju) : six titulaires, six peuples (un pilier compte comme un peuple à part). Remplace « Bric et broc », ne s'y ajoute pas. Mesure : labo10/equipe_reve/six_peuples.js */
  {id:'sixpeuples',nom:'La Grande Tablée',cond:'6 titulaires de 6 peuples différents (un pilier compte comme un peuple)',effet:'+6 % en attaque et +3 % en défense : ils ne se comprennent pas toujours, mais chacun apporte sa recette',att:1.06,def:1.03,test:x=>x.six},
  {id:'bric',nom:'Bric et broc',cond:'3 peuples différents ou plus sur le terrain, aucun à 4 titulaires',effet:"+5 % en attaque et +3 % en défense : personne ne sait ce qu'ils vont faire",att:1.05,def:1.03,test:x=>!x.six&&x.nb>=3&&x.max<4-EPS_PL}, /* t7 : un club mélangé vaut un clan (avant : 4 peuples, +7 % en attaque ; mélangés 42 % à force égale) */
  {id:'mur',nom:'Mur de brutes',cond:'4 cogneurs titulaires',effet:'+4 % en défense, charges plus fréquentes',def:1.04,cast:1.12,test:x=>x.p.Cogneur===4},
  /* 30/12 (Juju : « le pilier doit être un poste important ») : mesuré sur des saisons entières (labo10/equipe_reve/saisons.js), un pilier ne changeait rien (51,6 contre 52,5). Avec l'Ancre : environ +5 points. */
  {id:'ancre',nom:'L\'Ancre',cond:'1 ou 2 piliers titulaires',effet:'+5 % en défense : le pilier tient le milieu du terrain, et toute l\'équipe s\'appuie sur lui',def:1.05,test:x=>x.p.Pilier>=1&&x.p.Pilier<=2},
  {id:'feu',nom:'Jambes de feu',cond:'3 coureurs titulaires',effet:'+3 % en attaque, −4 % en défense',att:1.03,def:.96,test:x=>x.p.Coureur===3},
  {id:'leche',nom:'Jeu léché',cond:'2 ou 3 passeurs titulaires',effet:'+2 % en attaque',att:1.02,test:x=>x.p.Passeur>=2&&x.p.Passeur<=3},
  /* LABO : les styles de poste. À partir de 5 titulaires du même poste, l'équipe joue à sa façon : un point fort, un point faible. Réglés par simulation (voir LABO.md). */
{id:'brutes',style:1,fam:'Cogneur',nom:'Bande de brutes',cond:'5 cogneurs titulaires',effet:'charges bien plus fréquentes (+35 %) et défense solide, mais presque plus personne pour marquer : des matchs à un but',att:1.04,def:1.05,cast:1.35,test:x=>x.p.Cogneur===5},
  {id:'rouleau',style:2,fam:'Cogneur',nom:'Le Rouleau',cond:'6 cogneurs titulaires',effet:"on ne joue plus au ballon, on écrase : l'adversaire finit le match décimé, deux fois plus de charges, et les buts sont rares des deux côtés (un nul sur trois)",att:1.08,def:1.08,cast:2,test:x=>x.p.Cogneur>=6},
  {id:'charge',style:1,fam:'Coureur',nom:'La Charge',cond:'4 ou 5 coureurs titulaires',effet:'attaque à toute allure, mais −10 % en défense : des matchs à cinq buts',att:1,def:.9,test:x=>x.p.Coureur===4||x.p.Coureur===5},
  {id:'cavalerie',style:2,fam:'Coureur',nom:'La Cavalerie',cond:'6 coureurs titulaires',effet:"tout le monde court au but : une pluie d'occasions, et un boulevard derrière (−14 % en défense). Six buts par match en moyenne",att:1,def:.86,test:x=>x.p.Coureur>=6},
  {id:'fanfare',style:1,fam:'Passeur',nom:'La Fanfare',cond:'4 ou 5 passeurs titulaires',effet:"ils gardent le ballon plus que leur part, mais concluent moins bien (−11 % en attaque)",att:.89,def:1.03,poss:.07,test:x=>x.p.Passeur===4||x.p.Passeur===5},
  {id:'orchestre',style:2,fam:'Passeur',nom:'Le Grand Orchestre',cond:'6 passeurs titulaires',effet:"ils confisquent le ballon : l'adversaire le voit à peine, mais eux-mêmes concluent mal (−32 % en attaque). Fragiles sous les coups",att:.68,def:1.2,poss:.2,test:x=>x.p.Passeur>=6},
  {id:'copains',nom:'Bande de copains',cond:"des titulaires qui s'apprécient (leur camaraderie est cachée)",effet:'+3 % en attaque et en défense',att:1.03,def:1.03,test:x=>x.cam>=63},
  {id:'glacial',nom:'Vestiaire glacial',cond:"des titulaires qui ne peuvent pas se voir (leur camaraderie est cachée, mais votre stratège sait qui refroidit le vestiaire)",effet:'−3 % en attaque et en défense',att:.97,def:.97,mal:true,test:x=>x.cam>0&&x.cam<=50},
  {id:'sursaut',nom:'Les coudes serrés',cond:"après une défaite, quand les titulaires s'apprécient (camaraderie cachée)",effet:'+3 % en attaque et en défense : la défaite de la veille les a soudés',att:1.03,def:1.03,test:x=>x.defaite&&x.cam>=60},
  {id:'comptes',nom:'Règlements de comptes',cond:"après une défaite, quand les titulaires ne s'entendent pas (camaraderie cachée)",effet:'−3 % en attaque et en défense : chacun accuse son voisin',att:.97,def:.97,mal:true,test:x=>x.defaite&&x.cam>0&&x.cam<=49},
  /* 21/12 (Juju) : « Vestiaire soudé » (+3 % aux 6 mêmes titulaires qu'au match précédent) supprimé : les automatismes récompensent déjà une équipe qui joue ensemble */
  {id:'horde',nom:'La Horde',cond:'un orque et un gobelin titulaires',effet:'+5 % en attaque : les gobelins filent dans le sillage des charges orques',att:1.05,test:x=>x.r.orque&&x.r.gobelin},
  {id:'alliance',nom:'Vieille alliance',cond:'un humain et un nain titulaires',effet:'+5 % en défense : ils ont déjà tenu des remparts ensemble',def:1.05,test:x=>x.r.humain&&x.r.nain},
  {id:'ouest',nom:"Pacte de l'Ouest",cond:'un humain et un elfe titulaires',effet:'+4 % en attaque : les elfes lancent, les humains suivent',att:1.04,test:x=>x.r.humain&&x.r.elfe},
  {id:'banquet',nom:'Le Banquet',cond:'un nain titulaire et un halfelin dans l\'effectif (même sur le banc)',effet:'+3 % en défense : la bière des uns, les tourtes des autres',def:1.03,test:x=>x.r.nain&&x.half},
  {id:'tordus',nom:'Coups tordus',cond:'un elfe noir et un gobelin titulaires',effet:"+3 % en attaque, et l'arbitre voit moins leurs fautes",att:1.03,discret:true,test:x=>x.r.elfenoir&&x.r.gobelin},
  {id:'rancune',nom:'Vieille rancune',cond:'un elfe et un elfe noir alignés ensemble',effet:'−5 % en défense : ils refusent de se couvrir',def:.95,mal:true,rival:true,test:x=>x.r.elfe&&x.r.elfenoir},
  {id:'montagnes',nom:'Guerre des montagnes',cond:'un nain et un orque alignés ensemble',effet:"−5 % en attaque : ils se font des croche-pieds",att:.95,mal:true,rival:true,test:x=>x.r.nain&&x.r.orque},
  {id:'gardemanger',nom:'Le garde-manger',cond:'un rat et un halfelin alignés ensemble',effet:"−4 % en attaque : le halfelin surveille ses provisions au lieu du ballon",att:.96,mal:true,rival:true,test:x=>x.r.rat&&x.r.halfelin},
  {id:'nid',nom:'Le Nid',cond:'6 rats titulaires ou plus',effet:'+4 % en attaque et en défense : ils sont partout à la fois',att:1.04,def:1.04,test:x=>(x.nbRat||0)>=6},
  {id:'mine',nom:'Dette de la mine',cond:'un nain et un gobelin alignés ensemble',effet:'−4 % en défense : le nain surveille ses poches au lieu du ballon',def:.96,mal:true,rival:true,test:x=>x.r.nain&&x.r.gobelin},
  {id:'mediateur',nom:'Médiateur',cond:'un humain titulaire alors qu\'une rivalité est active',effet:"+3 % partout : l'humain calme les esprits, la rivalité pèse moitié moins",att:1.03,def:1.03,test:x=>x.r.humain&&((x.r.elfe&&x.r.elfenoir)||(x.r.nain&&x.r.orque)||(x.r.nain&&x.r.gobelin)||(x.r.rat&&x.r.halfelin))},
  {id:'bouchon',nom:'Embouteillage',cond:'3 piliers titulaires ou plus',effet:'−6 % en attaque : ils se marchent dessus au milieu',att:.94,mal:true,test:x=>x.p.Pilier>=3}, /* 17/12 (étape 3) : deux piliers, c'est un choix défensif, plus un embouteillage */
  {id:'sanspas',nom:'Sans passeur',cond:'aucun passeur titulaire',effet:"−8 % en attaque : personne pour distribuer",att:.92,mal:true,test:x=>!x.pr.Passeur&&!x.st},
  {id:'sanscog',nom:'Sans cogneur',cond:'aucun cogneur titulaire',effet:'−10 % en défense : la porte est ouverte',def:.9,mal:true,test:x=>!x.pr.Cogneur&&!x.st},
  {id:'sanscou',nom:'Sans coureur',cond:'aucun coureur titulaire',effet:'−8 % en attaque : personne pour finir les actions',att:.92,mal:true,test:x=>!x.pr.Coureur&&!x.st}
];
function compterPostes(P){const p={Cogneur:0,Coureur:0,Passeur:0,Pilier:0,Magicien:0,'Trois-quarts':0};P.forEach(j=>{if(!j.temp)p[j.poste]+=placeDe(j)});return p} /* un rat compte pour une demi-place */
/* LABO (17/12) : le rôle de chaque trois-quarts d'une composition (sans hasard). Ordre : un poste sous le minimum (3 cogneurs, un pilier compte
   pour un cogneur ; 2 coureurs ; 1 passeur) qui est aussi celui d'un titulaire absent ; puis le plus gros manque ; puis le poste d'un titulaire absent ;
   sinon le poste le plus faible (note moyenne de ses spécialistes). Un trois-quarts placé compte ensuite à ce poste pour le suivant. */
const avantK=(a,b)=>{for(let j=0;j<a.length;j++)if(a[j]!==b[j])return a[j]<b[j];return false};
const baseRole=po=>po==='Pilier'?'Cogneur':po==='Magicien'?'Passeur':po;
function rolesTQ(P,T){const out={};const Q=P.filter(p=>p.poste===TQ&&!p.temp).sort((a,b)=>a.id-b.id);if(!Q.length)return out;
  const cp=compterPostes(P),n={Cogneur:cp.Cogneur+cp.Pilier,Coureur:cp.Coureur,Passeur:cp.Passeur};
  const abs=T&&T.joueurs?T.joueurs.filter(p=>(p.titulaire||p.etaitTit)&&!p.mort&&!p.temp&&p.poste!==TQ&&!P.includes(p)&&!dispo(p)).map(p=>baseRole(p.poste)):[];
  const moy={};POSTES_BASE.forEach(po=>{const L=P.filter(p=>!p.temp&&baseRole(p.poste)===po&&p.poste!==TQ);moy[po]=L.length?L.reduce((s,p)=>s+notePoste(p),0)/L.length:0});
  Q.forEach(q=>{let best=null,bk=null;POSTES_BASE.forEach(po=>{const def=MIN_POSTE[po]-n[po],a=abs.includes(po);const k=[def>0&&a?0:1,def>0?-def:1,a?0:1,moy[po]];
      if(!bk||avantK(k,bk)){best=po;bk=k}});
    out[q.id]=best;n[best]+=placeDe(q);const i=abs.indexOf(best);if(i>=0)abs.splice(i,1)});
  return out}
/* les postes tenus (spécialistes + rôles des trois-quarts) : pour les malus « sans passeur / cogneur / coureur » seulement, jamais pour les signatures */
function postesTenus(P,T){const cp=compterPostes(P),r=rolesTQ(P,T);P.forEach(p=>{if(r[p.id])cp[r[p.id]]+=placeDe(p)});return cp}
function etatsDe(T,P){
  const r={};P.forEach(j=>{if(j.temp||j.race==='mastodonte')return;r[j.race]=(r[j.race]||0)+placeDe(j)}); /* un rat compte une demi-place */
  const vals=Object.values(r);const ids=P.map(j=>j.id).sort((a,b)=>a-b).join(',');
  const cp=compterPostes(P);const avecH=P.filter(j=>!j.temp&&j.h&&typeof j.h.k==='number');
  const x={six:P.length===NB_TIT&&P.every(j=>!j.temp)&&new Set(P.map(j=>j.race)).size===NB_TIT,pr:postesTenus(P,T),st:cp.Cogneur>=5||cp.Coureur>=4||cp.Passeur>=4,defaite:T.dr==='d',cam:avecH.length>=5?avecH.reduce((s,j)=>s+j.h.k,0)/avecH.length:0,r,p:cp,maxP:Math.max(...POSTES_BASE.map(po=>cp[po])),max:Math.max(0,...vals),nb:vals.length,nbRat:P.filter(j=>j.race==='rat'&&!j.temp).length,memes:Math.abs(places(P)-NB_TIT)<EPS_PL&&!P.some(j=>j.temp)&&T.dernier===ids,half:!!(T&&T.joueurs||[]).find(j=>j.race==='halfelin'&&!j.temp&&!j.mort&&!j.reserve&&!(j.blesse>0)&&!(j.suspendu>0))};
  const out=ETATS.filter(e=>e.test(x));
  /* les amitiés et les brouilles nées au fil des matchs ne comptent que si les deux joueurs sont alignés ensemble */
  (T.liens||[]).forEach(L=>{const a=P.find(j=>j.id===L.a),b2=P.find(j=>j.id===L.b);if(!a||!b2)return;
    out.push(L.k==='ami'?{id:'ami'+L.a+'-'+L.b,lien:true,nom:'Inséparables',cond:a.nom+' et '+b2.nom+' alignés ensemble',effet:'+1,5 % en attaque et en défense : ils se trouvent les yeux fermés',att:1.015,def:1.015}
      :{id:'brouille'+L.a+'-'+L.b,lien:true,nom:'Brouille',cond:a.nom+' et '+b2.nom+' alignés ensemble',effet:"−2,5 % en attaque et en défense : ils ne se passent plus le ballon. Séparez-les, ou attendez que ça passe",att:.975,def:.975,mal:true})});
  /* LABO (13/12, décision de Juju) : un seul malus à la fois, le plus lourd ; les autres ne comptent pas */
  {const M=out.filter(e=>e.mal);if(M.length>1){const pire=M.slice().sort((a,b)=>(a.att||1)*(a.def||1)-(b.att||1)*(b.def||1))[0];return out.filter(e=>!e.mal||e===pire)}}
  return out;
}
/* LABO (13/12) : les trois familles de bonus : peuples, postes, vestiaire */
const FAM_PEUPLE=new Set(['pur','clan','bric','sixpeuples','horde','alliance','ouest','tordus','rancune','montagnes','mine','mediateur','gardemanger','nid','roirats']);
const FAM_POSTE=new Set(['mur','ancre','feu','leche','bouchon','sanspas','sanscog','sanscou']);
function familleEtat(e){if(FAM_PEUPLE.has(e.id))return'peuple';if(FAM_POSTE.has(e.id)||e.style||e.fam)return'poste';return'vestiaire'}
function famillesEtats(et){const F={peuple:{att:1,def:1,L:[]},poste:{att:1,def:1,L:[]},vestiaire:{att:1,def:1,L:[]}};et.forEach(e=>{const f=F[familleEtat(e)];f.att*=e.att||1;f.def*=e.def||1;f.L.push(e)});return F}
/* après un match, deux joueurs qui ont joué ensemble peuvent se lier ou se fâcher, selon leur camaraderie cachée */
function lierJoueurs(T,joue){
  T.liens=(T.liens||[]).filter(L=>T.joueurs.some(p=>p.id===L.a&&!p.mort)&&T.joueurs.some(p=>p.id===L.b&&!p.mort));
  /* une brouille finit par passer */
  T.liens=T.liens.filter(L=>L.k!=='brouille'||(L.n=(L.n||0)+1)<=6);
  const P=joue.filter(p=>!p.temp&&!p.mort&&p.h&&typeof p.h.k==='number');if(P.length<2||R()>.16)return null;
  const a=pick(P),b=pick(P.filter(p=>p!==a));if(T.liens.some(L=>(L.a===a.id&&L.b===b.id)||(L.a===b.id&&L.b===a.id)))return null;
  let k=null;if(a.h.k+b.h.k>=132)k='ami';else if(Math.min(a.h.k,b.h.k)<=40&&R()<.7)k='brouille';if(!k)return null;
  T.liens.push({a:a.id,b:b.id,k});if(T.liens.length>4)T.liens.shift();
  return{k,a:a.nom,b:b.nom};
}
const dispo=p=>!p.mort&&p.blesse===0&&!p.suspendu&&!(p.conge>0)&&!p.attendMatch; /* LABO (15/12) : attendMatch = recrue des enchères, elle joue au match suivant */
const puissance=p=>somme3(p)*(.8+.2*p.forme/100);
/* un mercenaire ou un joueur prêté prend la place du titulaire le plus faible : jamais 7 titulaires */
function ceder(T,nouveau){const t=T.joueurs.filter(p=>p!==nouveau&&dispo(p)&&p.titulaire);t.sort((a,b)=>puissance(a)-puissance(b));
  while(t.length&&places(t)+placeDe(nouveau)>NB_TIT+EPS_PL){const f=t.shift();f.titulaire=false;f.auBanc=true;f.cedePour=nouveau.id}}
function onzeDe(T){const r=onzeDe0(T);r.reste=r.reste.slice(0,BANC_MAX);return r} /* 17/12 : la feuille de match, 4 remplaçants au plus */
function onzeDe0(T){
  const d=T.joueurs.filter(p=>dispo(p)&&!p.reserve); /* 17/12 : la réserve ne joue pas */
  let tit=[];d.filter(p=>p.titulaire).sort((a,b)=>puissance(b)-puissance(a)).forEach(p=>{if(tientDans(tit,p))tit.push(p)});
  let reste=d.filter(p=>!tit.includes(p));
  if(!estH(T)){reste.sort((a,b)=>puissance(b)-puissance(a));reste.slice().forEach(p=>{if(tientDans(tit,p)){tit.push(p);reste.splice(reste.indexOf(p),1)}});return{tit,reste}}
  /* LABO : remplaçant automatique plus malin (club humain), place par place */
  const voulus=T.joueurs.filter(p=>(p.titulaire||p.etaitTit)&&!dispo(p)&&!p.mort).map(p=>p.poste);
  while(places(tit)<NB_TIT-EPS_PL&&reste.some(p=>tientDans(tit,p))){const q=meilleurRemplacant(tit,reste.filter(p=>tientDans(tit,p)),voulus);
    const k=voulus.indexOf(q.poste);if(k>=0)voulus.splice(k,1);else if(q.poste===TQ&&voulus.length)voulus.shift();reste.splice(reste.indexOf(q),1);tit.push(q)}
  return{tit,reste};
}
/* Ordre de préférence : 1. ne crée pas de rivalité entre peuples avec les titulaires (elfe / elfe noir, nain / orque, nain / gobelin) ;
   2. pas de second pilier ; 3. même poste qu'un titulaire absent ; 4. pas mis au banc exprès ; 5. ordre du banc.
   Si personne n'évite la rivalité, on prend quand même quelqu'un : mieux vaut un malus qu'une place vide. */
function creeRivalite(p,tit){if(p.temp)return false;const rv=(RACES[p.race]||{}).rivaux||[];
  return tit.some(q=>!q.temp&&rv.includes(q.race))&&!tit.some(q=>!q.temp&&q.race===p.race)}
function cleRemplacant(p,tit,voulus,i){return[creeRivalite(p,tit)?1:0,p.poste==='Pilier'&&tit.some(q=>q.poste==='Pilier')?1:0,voulus.includes(p.poste)?0:p.poste===TQ&&voulus.length?.5:1,p.auBanc?1:0,i]} /* 17/12 : un trois-quarts convient à n'importe quel poste manquant, après un spécialiste */
function meilleurRemplacant(tit,reste,voulus){let best=null,bk=null;
  const avant=(a,b)=>{for(let j=0;j<a.length;j++)if(a[j]!==b[j])return a[j]<b[j];return false};
  reste.forEach((p,i)=>{const k=cleRemplacant(p,tit,voulus,i);if(!bk||avant(k,bk)){best=p;bk=k}});
  return best}
/* 28/12 : LA MEILLEURE ÉQUIPE, pour un club humain (bouton du coach, ami absent). Avant : un pilier d'office, même faible, puis un poste après l'autre selon la somme des notes :
   dans la vraie ligue, cinq clubs sur six alignaient 3 à 5 points de moins que leur équipe type. Désormais : toutes les équipes possibles sont comparées, au moins un passeur,
   un coureur et un cogneur, sur la note au poste (forme comprise), avec ce que valent un pilier (un seul) et une légende. Aucun tirage. Mesure : labo10/mesure_compo.js. */
const COMPO_K={on:true,pil:12 /* 30/12 : 6 avant l'Ancre */,leg:8,manque:6,res:5}; /* res : un joueur de la réserve remonte s'il vaut au moins 5 points de plus que le plus faible des six */
function meilleureCompo(L){const V=L.filter(p=>!p.temp).map(p=>({p,po:p.poste,v:notePoste(p)*(.8+.2*Math.min(100,p.forme)/100)+(p.leg?COMPO_K.leg:0)+(p.poste==='Pilier'?COMPO_K.pil:0)})).sort((a,b)=>b.v-a.v).slice(0,14);
  if(V.length<NB_TIT||L.some(p=>p.krom||placeDe(p)!==1))return null;let best=null,bs=-1e9;const T=[],vus=['Passeur','Coureur','Cogneur'];
  (function va(i,s){if(T.length===NB_TIT){const n=T.filter(x=>x.po==='Pilier').length;let t=s-(n>1?COMPO_K.pil*(n-1)+4*(n-1):0);vus.forEach(k=>{if(!T.some(x=>x.po===k))t-=COMPO_K.manque*3});if(t>bs){bs=t;best=T.map(x=>x.p)}return}
    if(V.length-i<NB_TIT-T.length)return;T.push(V[i]);va(i+1,s+V[i].v);T.pop();va(i+1,s)})(0,0);
  return best}
function choisirTitulaires(T){T.joueurs.forEach(p=>{delete p.auBanc}); // l'ordinateur : les meilleurs, en gardant au moins un joueur de chaque poste si possible
  const d=T.joueurs.filter(p=>dispo(p)&&!p.reserve).sort((a,b)=>puissance(b)-puissance(a)); /* 17/12 : jamais la réserve */
  T.joueurs.forEach(p=>p.titulaire=false);
  if(estH(T)&&COMPO_K.on){let B=meilleureCompo(d);if(B){const m=Math.min(...B.map(p=>notePoste(p))),R=T.joueurs.filter(p=>p.reserve&&dispo(p)&&notePoste(p)>=m+COMPO_K.res);if(R.length)B=meilleureCompo(d.concat(R))||B;if(!T._sansRot)tournerFatigues(T,B);B.forEach(p=>p.titulaire=true);rangerReserve(T);return}} /* 28/12 */
  const tit=[];if(T.style&&!estH(T))d.forEach(p=>{if(p.poste===T.style&&tientDans(tit,p))tit.push(p)});
  if(!tit.length)['Pilier'].concat(PLACES).slice(0,d.some(p=>p.poste==='Pilier')?NB_TIT:99).forEach(po=>{const x=d.find(p=>p.poste===po&&!tit.includes(p)&&tientDans(tit,p));if(x)tit.push(x)});
  d.filter(p=>p.poste===TQ).concat(d.filter(p=>p.poste!==TQ)).forEach(p=>{if(!tit.includes(p)&&tientDans(tit,p))tit.push(p)}); /* 17/12 : une place restée vide (poste introuvable) revient d'abord à un trois-quarts */
  if(estH(T)&&!T._sansRot)tournerFatigues(T,tit); /* 18/12 : sauf consigne permanente « ne pas faire tourner » */ /* Labo 10/10 (t5) : la compo automatique d'un club humain fait souffler les épuisés */
  tit.forEach(p=>p.titulaire=true);if(estH(T))rangerReserve(T);
}
/* Labo 10/10 (t5) : la rotation. Un titulaire sous FRAIS.seuil de forme laisse sa place à un remplaçant frais (≥ FRAIS.frais), du même poste
   de préférence, avec au moins FRAIS.ecart de forme de plus, si ce remplaçant vaut au moins FRAIS.ratio de ce que vaudrait le titulaire reposé (sinon on garde le titulaire, et l'alerte reste juste).
   Le titulaire au banc regagne de la forme (+8, plus le repos à l'entraînement) et revient frais deux journées plus tard. */
const FRAIS={seuil:50,frais:55,ecart:25,ratio:.72};
function planRotation(T,tit){tit=tit.slice();const banc=T.joueurs.filter(p=>dispo(p)&&!p.reserve&&!tit.includes(p)&&!p.temp&&p.forme>=FRAIS.frais),sw=[];
  /* le remplaçant doit être nettement plus frais : au moins FRAIS.frais et FRAIS.ecart de plus que le titulaire (même règle que le bouton « Faire tourner ») */
  tit.filter(p=>!p.temp&&p.forme<FRAIS.seuil).sort((a,b)=>a.forme-b.forme).forEach(p=>{const k=tit.indexOf(p);if(k<0)return;const sans=tit.filter(x=>x!==p);
    const ok=banc.filter(q=>!tit.includes(q)&&q.forme>=p.forme+FRAIS.ecart&&tientDans(sans,q)&&puissance(q)>=FRAIS.ratio*somme3(p)).sort((a,b)=>(b.poste===p.poste)-(a.poste===p.poste)||puissance(b)-puissance(a));
    if(ok.length){tit[k]=ok[0];sw.push({sort:p,entre:ok[0]})}});return{tit,sw}}
function tournerFatigues(T,tit){const r=planRotation(T,tit);r.sw.forEach(x=>{x.sort.entr='repos';tit[tit.indexOf(x.sort)]=x.entre})}
/* Labo 10/10 (t5) : l'alerte « épuisé » n'est une chose À RÉGLER que s'il y a quelque chose à faire : un remplaçant frais qui vaut la place
   (swaps), ou un épuisé qui s'entraîne au lieu de se reposer (repos). Sinon c'est une information (« il jouera fatigué, pas de remplaçant frais »). */
function alerteFatigue(S,T){T=moiDe(S,T);const tit=onzeDe(T).tit,las=tit.filter(p=>!p.temp&&p.forme<FRAIS.seuil);if(!las.length)return null;
  const{sw}=planRotation(T,tit),repos=las.filter(p=>p.entr&&p.entr!=='repos'&&!sw.some(x=>x.sort===p));const prenom=p=>p.nom.split(' ')[0];
  const aRegler=sw.length>0||repos.length>0;
  const t=sw.length?sw.map(x=>prenom(x.sort)+' (forme '+Math.round(x.sort.forme)+') peut souffler : '+prenom(x.entre)+' (forme '+Math.round(x.entre.forme)+') prendrait sa place').join(' ; ')+'.'
    :repos.length?pl(repos.length,'épuisé')+' à l\'entraînement ('+repos.map(prenom).join(', ')+') : le repos leur rendrait de la forme.'
    :las.map(prenom).join(', ')+(las.length>1?' jouent':' joue')+' fatigué'+(las.length>1?'s':'')+' : aucun remplaçant frais à la hauteur, le repos à l\'entraînement est déjà réglé.';
  return{las,swaps:sw,repos,aRegler,t}}
function appliquerRotation(S,T){T=moiDe(S,T);const a=alerteFatigue(S,T);if(!a)return 0;a.swaps.forEach(x=>{x.sort.titulaire=false;x.sort.auBanc=true;x.entre.titulaire=true;delete x.entre.auBanc;x.sort.entr='repos'});a.repos.forEach(p=>{p.entr='repos'});return a.swaps.length+a.repos.length}
/* la compo et l'entraînement du coach (bouton « Régler comme le coach », coach automatique du débutant) */
function compoCoach(S,T){T=moiDe(S,T);T.joueurs.forEach(p=>{if(p.temp)return;p.entr=p.forme<55?'repos':(typeof conseilEntr==='function'?conseilEntr(p):p.entr)});choisirTitulaires(T);T.ordreLibre=false}
function postesManquants(T){const n=compterPostes(T.joueurs.filter(p=>!p.mort));
  if(T.style&&!estH(T))return n[T.style]<(T.styleTotal?7:5)?[T.style]:[]; /* un club à style recrute dans son poste */
  return POSTE_IDS.filter(po=>n[po]<MIN_POSTE[po])}
/* ---------- LABO : des clubs de l'ordinateur qui jouent un style de poste ----------
   Dans chaque division, un club (parfois deux) ne recrute presque que des joueurs du même poste.
   Deux fois sur cinq il va jusqu'au bout (les 7 titulaires), sinon il en aligne 5 ou 6. */
function tirerStyles(nb){const out={};const libres=POSTES_BASE.slice();const combien=R()<.5?2:1;
  for(let i=0;i<combien;i++){let k;let g=0;do{k=Math.floor(R()*nb)}while(out[k]&&g++<20);const po=libres.splice(Math.floor(R()*libres.length),1)[0];out[k]={po,total:R()<.4}}
  return out}
function poserStyle(T,st){delete T.style;delete T.styleTotal;if(st){T.style=st.po;T.styleTotal=st.total}}
function postesClub(T){if(!T.style)return POSTES_DEPART;const nb=T.styleTotal?7:5;const reste=['Passeur','Coureur','Cogneur'].filter(po=>po!==T.style);
  return POSTES_DEPART.map((x,k)=>k<nb?T.style:reste[(k-nb)%reste.length])}
/* ---------- Portraits : chaque visage n'est porté que par un seul joueur, tant que la réserve le permet ---------- */
const PORTRAITS={"orque":{"std":["orque0","orque1","orque2","orque3","orque4","orque5","orque6","orque_s0","orque_s1","orque_s2","orque_s3","orque_s4","orque_s5","orque_s6","orque_s7","orque_s8","orque_s9","orque_s10","orque_s11","orque_s12"],"jeune":["orque_j0","orque_j1","orque_j2","orque_j3","orque_j4"],"veteran":["orque_v0","orque_v1","orque_v2","orque_v3","orque_v4"]},"humain":{"std":["humain0","humain1","humain2","humain3","humain4","humain5","humain6","humain_s0","humain_s1","humain_s2","humain_s3","humain_s4","humain_s5","humain_s6","humain_s7","humain_s8","humain_s9","humain_s10","humain_s11"],"jeune":["humain_j0","humain_j2","humain_j4","humain_j6"],"veteran":["humain_v0","humain_v1","humain_v2","humain_v3"]},"nain":{"std":["nain0","nain1","nain2","nain3","nain4","nain5","nain6","nain_s0","nain_s1","nain_s2","nain_s3","nain_s4","nain_s5","nain_s6","nain_s7","nain_s8","nain_s9","nain_s10","nain_s11","nain_s12"],"jeune":["nain_j0","nain_j1","nain_j2","nain_j3","nain_j4"],"veteran":["nain_v0","nain_v1","nain_v2","nain_v3","nain_v4"]},"elfe":{"std":["elfe0","elfe1","elfe2","elfe3","elfe4","elfe5","elfe_s0","elfe_s1","elfe_s2","elfe_s3","elfe_s4","elfe_s5","elfe_s6","elfe_s7","elfe_s8","elfe_s9"],"jeune":["elfe_j0","elfe_j1","elfe_j2","elfe_j3","elfe_j4"],"veteran":["elfe_v0","elfe_v1","elfe_v2","elfe_v3"]},"elfenoir":{"std":["elfenoir0","elfenoir1","elfenoir2","elfenoir3","elfenoir4","elfenoir5","elfenoir6","elfenoir_s0","elfenoir_s1","elfenoir_s2","elfenoir_s3","elfenoir_s4","elfenoir_s5","elfenoir_s6","elfenoir_s7","elfenoir_s8","elfenoir_s9","elfenoir_s10","elfenoir_s11","elfenoir_s12"],"jeune":["elfenoir_j0","elfenoir_j1","elfenoir_j2","elfenoir_j3"],"veteran":["elfenoir_v0","elfenoir_v1","elfenoir_v2","elfenoir_v3"]},"gobelin":{"std":["gobelin0","gobelin1","gobelin2","gobelin3","gobelin4","gobelin5","gobelin6","gobelin_s0","gobelin_s1","gobelin_s2","gobelin_s3","gobelin_s4","gobelin_s5","gobelin_s6","gobelin_s7","gobelin_s8","gobelin_s9","gobelin_s10"],"jeune":["gobelin_j0","gobelin_j1","gobelin_j2","gobelin_j3","gobelin_j4"],"veteran":["gobelin_v0","gobelin_v1","gobelin_v2"]}};
/* 29/12 (Juju : « une version jeune, une version d'âge moyen, une version d'âge mûr… l'équipe qui vieillit avec toi ») : LES TROIS ÂGES.
   Un portrait montre un âge (ageMontre : j jusqu'à 23 ans, m de 24 à 29, v dès 30). Les autres âges du MÊME personnage sont dans img/age/<portrait>_<j|m|v>.jpg ; TETES_AGE dit lesquels existent.
   p.tete porte alors « age/humain_fj1_m » : partout où l'on compare deux têtes, passer par teteBase. Un joueur sous contrat ne change de tête qu'à l'intersaison (vieillirVisage, dans vieillir), et jamais pour rajeunir ;
   un joueur à recruter prend tout de suite l'âge juste (ageJuste, dans separerVisages). Légendes, morts-vivants, magiciens : jamais. Aucun tirage au sort. */
const VISAGES_VIEILLISSENT=true;
const TETES_AGE={'chaos/bouc_f1':'jv','chaos/bouc_f2':'jv','chaos/bouc_m1':'jv','chaos/bouc_m2':'jv','chaos/demon_f1':'jv','chaos/demon_f2':'jv','chaos/demon_m1':'jv','chaos/demon_m2':'jv','chaos/mut_f1':'jv','chaos/mut_f2':'jv','chaos/mut_m1':'jv','chaos/mut_m2':'jv','chaos/poss_f1':'jv','chaos/poss_f2':'jv','chaos/poss_m1':'jv','chaos/poss_m2':'jv','chaos/tent_f1':'jv','chaos/tent_f2':'jv','chaos/tent_f3':'jv','chaos/tent_m1':'jv','chaos/tent_m2':'jv','elfe0':'jv','elfe1':'jv','elfe2':'mv','elfe3':'mv','elfe4':'jv','elfe5':'jv','elfe_fj0':'mv','elfe_fj1':'mv','elfe_fj2':'mv','elfe_fj3':'mv','elfe_fj4':'mv','elfe_fs0':'mv','elfe_fs10':'mv','elfe_fs11':'jv','elfe_fs12':'mv','elfe_fs1':'mv','elfe_fs2':'mv','elfe_fs3':'mv','elfe_fs4':'mv','elfe_fs5':'jv','elfe_fs6':'jv','elfe_fs7':'mv','elfe_fs8':'jv','elfe_fs9':'mv','elfe_fv0':'jm','elfe_fv1':'jm','elfe_fv2':'jm','elfe_fv3':'jm','elfe_j0':'mv','elfe_j1':'mv','elfe_j2':'mv','elfe_j3':'mv','elfe_j4':'mv','elfe_s0':'mv','elfe_s1':'jv','elfe_s2':'jv','elfe_s3':'jv','elfe_s4':'jv','elfe_s5':'jv','elfe_s6':'jv','elfe_s7':'jv','elfe_s8':'jv','elfe_s9':'jv','elfe_v0':'jm','elfe_v1':'jm','elfe_v2':'jm','elfe_v3':'jm','elfenoir0':'jv','elfenoir1':'jv','elfenoir2':'jv','elfenoir3':'mv','elfenoir4':'jv','elfenoir5':'mv','elfenoir6':'mv','elfenoir_fj0':'mv','elfenoir_fj1':'mv','elfenoir_fj2':'mv','elfenoir_fj3':'mv','elfenoir_fs0':'mv','elfenoir_fs1':'mv','elfenoir_fs2':'mv','elfenoir_fs3':'mv','elfenoir_fs4':'mv','elfenoir_fs5':'jv','elfenoir_fs6':'mv','elfenoir_fs7':'jv','elfenoir_fv0':'jm','elfenoir_fv1':'jm','elfenoir_fv2':'jm','elfenoir_fv3':'jm','elfenoir_fv4':'jm','elfenoir_j0':'mv','elfenoir_j1':'mv','elfenoir_j2':'mv','elfenoir_j3':'mv','elfenoir_s0':'mv','elfenoir_s10':'jv','elfenoir_s11':'jv','elfenoir_s12':'jv','elfenoir_s1':'mv','elfenoir_s2':'jv','elfenoir_s3':'jv','elfenoir_s4':'jv','elfenoir_s5':'jv','elfenoir_s6':'jv','elfenoir_s7':'jv','elfenoir_s8':'jv','elfenoir_s9':'jv','elfenoir_v0':'jm','elfenoir_v1':'jm','elfenoir_v2':'jm','elfenoir_v3':'jm','gobelin0':'jv','gobelin1':'jv','gobelin2':'v','gobelin3':'jv','gobelin4':'jv','gobelin5':'mv','gobelin6':'jv','gobelin_fj0':'mv','gobelin_fj1':'mv','gobelin_fj2':'mv','gobelin_fj3':'mv','gobelin_fs0':'mv','gobelin_fs1':'mv','gobelin_fs2':'mv','gobelin_fs3':'mv','gobelin_fs4':'jv','gobelin_fs5':'jm','gobelin_fs6':'jv','gobelin_fs7':'jv','gobelin_fs8':'jv','gobelin_fv0':'jm','gobelin_fv1':'jm','gobelin_fv2':'jm','gobelin_fv3':'jm','gobelin_j0':'mv','gobelin_j1':'mv','gobelin_j2':'mv','gobelin_j3':'mv','gobelin_j4':'jv','gobelin_s0':'jv','gobelin_s10':'jv','gobelin_s1':'jv','gobelin_s2':'jv','gobelin_s3':'jv','gobelin_s4':'jv','gobelin_s5':'jv','gobelin_s6':'jv','gobelin_s7':'jv','gobelin_s8':'jv','gobelin_s9':'jv','gobelin_v0':'jm','gobelin_v1':'jm','gobelin_v2':'jm','humain0':'jv','humain1':'jv','humain2':'mv','humain3':'jv','humain4':'mv','humain5':'jv','humain6':'jv','humain_fj0':'mv','humain_fj1':'mv','humain_fj2':'mv','humain_fs0':'mv','humain_fs1':'mv','humain_fs2':'mv','humain_fs3':'mv','humain_fs4':'jv','humain_fs5':'jv','humain_fs6':'mv','humain_fs7':'jv','humain_fs8':'jv','humain_fv0':'jm','humain_fv1':'jm','humain_fv2':'jm','humain_fv3':'jm','humain_fv4':'jm','humain_j0':'mv','humain_j1':'mv','humain_j2':'mv','humain_j3':'mv','humain_j4':'mv','humain_j5':'mv','humain_j6':'mv','humain_s0':'jv','humain_s10':'jv','humain_s11':'jm','humain_s1':'jv','humain_s2':'jv','humain_s3':'jv','humain_s4':'jv','humain_s5':'jv','humain_s6':'jv','humain_s7':'jv','humain_s8':'jv','humain_s9':'jv','humain_v0':'jm','humain_v1':'jm','humain_v2':'jm','humain_v3':'jm','nain0':'jv','nain1':'jv','nain2':'jm','nain3':'jv','nain4':'jv','nain5':'jv','nain6':'jm','nain_fj0':'mv','nain_fj1':'mv','nain_fj2':'mv','nain_fj3':'mv','nain_fs0':'mv','nain_fs1':'mv','nain_fs2':'mv','nain_fs3':'jv','nain_fs4':'jv','nain_fs5':'jv','nain_fs6':'jv','nain_fv0':'jm','nain_fv1':'jm','nain_fv2':'jm','nain_fv3':'jm','nain_fv4':'jm','nain_j0':'mv','nain_j1':'mv','nain_j2':'mv','nain_j3':'mv','nain_j4':'mv','nain_s0':'jv','nain_s10':'jv','nain_s11':'jm','nain_s12':'jv','nain_s1':'jv','nain_s2':'jv','nain_s3':'jv','nain_s4':'jv','nain_s5':'jv','nain_s6':'jv','nain_s7':'jv','nain_s8':'jv','nain_s9':'jv','nain_v0':'jm','nain_v1':'jm','nain_v2':'jm','nain_v3':'jm','nain_v4':'jm','orque0':'jv','orque1':'jv','orque2':'jv','orque3':'jv','orque4':'mv','orque5':'jv','orque6':'jv','orque_fj0':'mv','orque_fj1':'mv','orque_fj2':'mv','orque_fj3':'mv','orque_fs0':'mv','orque_fs1':'mv','orque_fs2':'mv','orque_fs3':'mv','orque_fs4':'jv','orque_fs5':'jv','orque_fs6':'jv','orque_fs7':'jv','orque_fs8':'jv','orque_fs9':'jv','orque_fv0':'jm','orque_fv1':'jm','orque_fv2':'jm','orque_j0':'mv','orque_j1':'mv','orque_j2':'mv','orque_j3':'mv','orque_j4':'mv','orque_s0':'jv','orque_s10':'jv','orque_s11':'jv','orque_s12':'jv','orque_s1':'jv','orque_s2':'jv','orque_s3':'jv','orque_s4':'jv','orque_s5':'jv','orque_s6':'jv','orque_s7':'jv','orque_s8':'jv','orque_s9':'jv','orque_v0':'jm','orque_v1':'jm','orque_v2':'jm','orque_v3':'jm','orque_v4':'jm','pilier_arbre1':'jv','pilier_arbre2':'jv','pilier_cerf1':'jv','pilier_cerf2':'jv','pilier_cerf3':'jv','pilier_crapaud1':'jv','pilier_crapaud2':'jv','pilier_crapaud3':'jv','pilier_gargouille1':'jv','pilier_gargouille2':'jv','pilier_gargouille3':'jv','pilier_gargouille4':'jv','pilier_geant1':'jv','pilier_geant2':'jv','pilier_golem1':'jv','pilier_golem2':'jv','pilier_golem3':'jv','pilier_minotaure1':'jv','pilier_minotaure2':'jv','pilier_minotaure3':'jv','pilier_minotaure4':'jv','pilier_minotaure5':'jv','pilier_ogre1':'jv','pilier_ogre2':'jv','pilier_ogre3':'jv','pilier_ours1':'jv','pilier_ours2':'jv','pilier_ours3':'jv','pilier_ours4':'jv','pilier_sanglier1':'jv','pilier_sanglier2':'jv','pilier_sanglier3':'jv','pilier_troll1':'jv','pilier_troll2':'jv','pilier_troll3':'jv'}; /* rempli par labo10/ages/lister.py */
const teteBase=t=>typeof t==='string'&&t.startsWith('age/')?t.slice(4).replace(/_[jmv]$/,'').replace(/^chaos-/,'chaos/'):t;
const stadeAge=a=>a<24?'j':a<30?'m':'v',RANG_AGE={j:0,m:1,v:2};
const TETES_MURES=['nain2','nain6','nain_s11','humain_s11','gobelin_fs5'];
function ageNatif(b){if(TETES_MURES.includes(b)||/_f?v\d+$/.test(b))return'v';if(b==='gobelin_j4')return'm';if(/_f?j\d+$/.test(b)||Object.values(VISAGES_JEUNES).some(V=>V.m.includes(b)||V.f.includes(b)))return'j';return'm'}
const ageMontre=t=>typeof t==='string'?(t.startsWith('age/')?t.slice(-1):ageNatif(t)):null;
/* la tête du même personnage à cet âge, ou null si elle n'est pas dessinée */
function teteA(t,st){const b=teteBase(t);if(typeof b!=='string')return null;if(ageNatif(b)===st)return b;return(TETES_AGE[b]||'').includes(st)?'age/'+b.replace('/','-')+'_'+st:null}
const vieillitDeTete=p=>VISAGES_VIEILLISSENT&&!!p&&!p.leg&&!p.ressuscite&&!p.mythe&&!p.krom&&p.poste!=='Magicien'&&typeof p.tete==='string'&&!/^(leg|amis|mv|mythe|mage|rat)\//.test(p.tete);
function ageJuste(p){if(!vieillitDeTete(p)||!(p.age>0))return;const k=teteA(p.tete,stadeAge(p.age));if(k)p.tete=k}
/* à l'intersaison, l'âge venu : renvoie {avant,apres} si le portrait change */
function vieillirVisage(p){if(!vieillitDeTete(p))return null;const st=stadeAge(p.age);if(RANG_AGE[st]<=RANG_AGE[ageMontre(p.tete)])return null;const k=teteA(p.tete,st);if(!k||k===p.tete)return null;const avant=p.tete;p.tete=k;return{avant,apres:k,st}}
function portraitsPris(S){
  const actifs={},anciens={};
  (S.teams||[]).forEach(T=>T.joueurs.forEach(p=>{if(typeof p.tete==='string'){const b=teteBase(p.tete);actifs[b]=(actifs[b]||0)+1}}));
  (S.marche||[]).forEach(p=>{if(typeof p.tete==='string'){const b=teteBase(p.tete);actifs[b]=(actifs[b]||0)+1}});
  if(S.evt&&S.evt.p&&typeof S.evt.p.tete==='string')actifs[teteBase(S.evt.p.tete)]=1;
  /* aussi les joueurs du vivier de draft, des marchés de chaque club (ligue) et des clubs invités de la coupe */
  const vu=p=>{if(p&&typeof p.tete==='string'){const b=teteBase(p.tete);actifs[b]=(actifs[b]||0)+1}};
  if(S.draft&&S.draft.vivier)S.draft.vivier.forEach(vu);(S.teams||[]).forEach(T=>{if(T.gest&&T.gest.marche)T.gest.marche.forEach(vu)});if(S.coupe&&S.coupe.invites)S.coupe.invites.forEach(T=>(T.joueurs||[]).forEach(vu));
  (S._recents||[]).forEach(k=>{actifs[k]=(actifs[k]||0)+1}); /* visages tout juste distribués (joueurs pas encore rangés dans une liste) */
  (S.fame||[]).concat(S.morts||[]).forEach(f=>{if(typeof f.tete==='string')anciens[teteBase(f.tete)]=1});
  const miens={};((S.teams||[])[0]||{joueurs:[]}).joueurs.forEach(p=>{if(typeof p.tete==='string')miens[teteBase(p.tete)]=1});
  return{actifs,anciens,miens};
}
/* LABO : deux portraits par espèce de mastodonte */
const PORTRAITS_MASTO={ogre:["pilier_ogre1","pilier_ogre2","pilier_ogre3"],sanglier:["pilier_sanglier1","pilier_sanglier2","pilier_sanglier3"],troll:["pilier_troll1","pilier_troll2","pilier_troll3"],crapaud:["pilier_crapaud1","pilier_crapaud2","pilier_crapaud3"],golem:["pilier_golem1","pilier_golem2","pilier_golem3"],ours:["pilier_ours1","pilier_ours2","pilier_ours3","pilier_ours4"],minotaure:["pilier_minotaure1","pilier_minotaure2","pilier_minotaure3","pilier_minotaure4","pilier_minotaure5"],geant:["pilier_geant1","pilier_geant2"],arbre:["pilier_arbre1","pilier_arbre2"],cerf:["pilier_cerf1","pilier_cerf2","pilier_cerf3"],gargouille:["pilier_gargouille1","pilier_gargouille2","pilier_gargouille3","pilier_gargouille4"]};
const PORTRAITS_F={"orque":{"std":["orque_fs0","orque_fs1","orque_fs2","orque_fs3","orque_fs4","orque_fs5","orque_fs6","orque_fs7","orque_fs8","orque_fs9"],"jeune":["orque_fj0","orque_fj1","orque_fj2","orque_fj3"],"veteran":["orque_fv0","orque_fv1","orque_fv2"]},"humain":{"std":["humain_fs0","humain_fs1","humain_fs2","humain_fs3","humain_fs4","humain_fs5","humain_fs6","humain_fs7","humain_fs8"],"jeune":["humain_fj0","humain_fj1","humain_fj2"],"veteran":["humain_fv0","humain_fv1","humain_fv2","humain_fv3","humain_fv4"]},"nain":{"std":["nain_fs0","nain_fs1","nain_fs2","nain_fs3","nain_fs4","nain_fs5","nain_fs6"],"jeune":["nain_fj0","nain_fj1","nain_fj2","nain_fj3"],"veteran":["nain_fv0","nain_fv1","nain_fv2","nain_fv3","nain_fv4"]},"elfe":{"std":["elfe_fs0","elfe_fs1","elfe_fs2","elfe_fs3","elfe_fs4","elfe_fs5","elfe_fs6","elfe_fs7","elfe_fs8","elfe_fs9","elfe_fs10","elfe_fs11","elfe_fs12"],"jeune":["elfe_fj0","elfe_fj1","elfe_fj2","elfe_fj3","elfe_fj4"],"veteran":["elfe_fv0","elfe_fv1","elfe_fv2","elfe_fv3"]},"elfenoir":{"std":["elfenoir_fs0","elfenoir_fs1","elfenoir_fs2","elfenoir_fs3","elfenoir_fs4","elfenoir_fs5","elfenoir_fs6","elfenoir_fs7"],"jeune":["elfenoir_fj0","elfenoir_fj1","elfenoir_fj2","elfenoir_fj3"],"veteran":["elfenoir_fv0","elfenoir_fv1","elfenoir_fv2","elfenoir_fv3","elfenoir_fv4"]},"gobelin":{"std":["gobelin_fs0","gobelin_fs1","gobelin_fs2","gobelin_fs3","gobelin_fs4","gobelin_fs5","gobelin_fs6","gobelin_fs7","gobelin_fs8"],"jeune":["gobelin_fj0","gobelin_fj1","gobelin_fj2","gobelin_fj3"],"veteran":["gobelin_fv0","gobelin_fv1","gobelin_fv2","gobelin_fv3"]}};
/* LABO (12/12) : portraits du Chaos, rangés par créature */
const PORTRAITS_CHAOS={demon:{m:['chaos/demon_m1','chaos/demon_m2'],f:['chaos/demon_f1','chaos/demon_f2']},tentacule:{m:['chaos/tent_m1','chaos/tent_m2'],f:['chaos/tent_f1','chaos/tent_f2','chaos/tent_f3']},bouc:{m:['chaos/bouc_m1','chaos/bouc_m2'],f:['chaos/bouc_f1','chaos/bouc_f2']},possede:{m:['chaos/poss_m1','chaos/poss_m2'],f:['chaos/poss_f1','chaos/poss_f2']},instable:{m:['chaos/mut_m1','chaos/mut_m2'],f:['chaos/mut_f1','chaos/mut_f2']}};
PORTRAITS.chaos={std:[].concat(...MUT_IDS.map(k=>PORTRAITS_CHAOS[k].m)),jeune:[],veteran:[]};
PORTRAITS_F.chaos={std:[].concat(...MUT_IDS.map(k=>PORTRAITS_CHAOS[k].f)),jeune:[],veteran:[]};
/* LABO (08/12) : portraits des halfelins */
PORTRAITS.halfelin={std:['halfelin_m1','halfelin_m3','halfelin_m4','halfelin_m5','halfelin_m6','halfelin_m8','halfelin_m10','halfelin_m11'],jeune:['halfelin_m2','halfelin_m7'],veteran:['halfelin_m9','halfelin_m3']};
PORTRAITS.rat={std:['rat/m1','rat/m2','rat/m3','rat/m4','rat/m5','rat/m6','rat/m7','rat/m8','rat/m9','rat/m10','rat/m11','rat/m12','rat/m13'],jeune:[],veteran:[]}; /* LABO (13/12) */
PORTRAITS_F.rat={std:['rat/f1','rat/f2','rat/f3','rat/f4','rat/f5','rat/f6','rat/f7','rat/f8','rat/f9','rat/f10','rat/f11','rat/f12','rat/f13'],jeune:[],veteran:[]};
PORTRAITS_F.halfelin={std:['halfelin_f1','halfelin_f4','halfelin_f5','halfelin_f6','halfelin_f8','halfelin_f9','halfelin_f11'],jeune:['halfelin_f2','halfelin_f4'],veteran:['halfelin_f3','halfelin_f7','halfelin_f10']};
function aPortraitF(race,type){const R0=PORTRAITS_F[race];return!!(R0&&((R0[type]&&R0[type].length)||(type==='std'&&R0.std.length)))}
/* LABO (08/12) : portraits des magiciens (un jeu par peuple et par sexe) */
const PORTRAITS_MAGE={humain:{m:['mage/humain_m'],f:['mage/humain_f']},orque:{m:['mage/orque_m'],f:['mage/orque_f']},nain:{m:['mage/nain_m'],f:['mage/nain_f']},elfe:{m:['mage/elfe_m'],f:['mage/elfe_f']},elfenoir:{m:['mage/elfenoir_m'],f:['mage/elfenoir_f']},gobelin:{m:['mage/gobelin_m'],f:['mage/gobelin_f']},halfelin:{m:['mage/halfelin_m'],f:['mage/halfelin_f']}};
PORTRAITS_MAGE.rat={m:['mage/rat_m'],f:['mage/rat_f']}; /* LABO (13/12) : le sorcier et la sorcière des égouts */
const typePortrait=p=>p.poste==='Magicien'?'mage':p.veteran?'veteran':p.jeune&&!p.saisons?'jeune':'std';
function choisirPortrait(S,race,type,sexe,espece,mut){
  if(race==='chaos'&&mut&&PORTRAITS_CHAOS[mut]){const M=PORTRAITS_CHAOS[mut],pool=(M[sexe]&&M[sexe].length)?M[sexe]:M.m;const{actifs}=portraitsPris(S);const mn=Math.min(...pool.map(k=>actifs[k]||0));return pick(pool.filter(k=>(actifs[k]||0)===mn))} /* LABO (12/12) : le visage suit la créature */
  if(type==='mage'&&!PORTRAITS_MAGE[race])type='std';
  if(type==='mage'){const M=PORTRAITS_MAGE[race];const pool=(M[sexe]&&M[sexe].length)?M[sexe]:M.m;const{actifs}=portraitsPris(S);const mn=Math.min(...pool.map(k=>actifs[k]||0));return pick(pool.filter(k=>(actifs[k]||0)===mn))}
  if(race==='mastodonte'){const pool=PORTRAITS_MASTO[espece]||[].concat(...Object.values(PORTRAITS_MASTO));const{actifs}=portraitsPris(S);const m=Math.min(...pool.map(k=>actifs[k]||0));return pick(pool.filter(k=>(actifs[k]||0)===m))}
  const R0=(sexe==='f'&&PORTRAITS_F[race]&&PORTRAITS_F[race].std.length?PORTRAITS_F[race]:PORTRAITS[race])||PORTRAITS.humain;let pool=(R0[type]&&R0[type].length)?R0[type]:R0.std;
  const{actifs,anciens,miens}=portraitsPris(S);
  const score=k=>(actifs[k]||0)*10+(miens[k]?5:0)+(anciens[k]?1:0); /* en dernier recours, on évite surtout les visages de VOTRE équipe */
  if(Math.min(...pool.map(score))>=10){const tous=[].concat(R0.std||[],R0.jeune||[],type==='veteran'?(R0.veteran||[]):[]);if(Math.min(...tous.map(score))<10)pool=tous} /* plutôt un visage d'une autre catégorie qu'un doublon */
  const m=Math.min(...pool.map(score));
  const k=pick(pool.filter(k=>score(k)===m));(S._recents||(S._recents=[])).push(k);if(S._recents.length>160)S._recents.shift();return k;
}
/* 27/12 (Juju : « les nouveaux joueurs jeunes, ne pas leur mettre des têtes de vieillards ») : un visage qui va avec l'âge.
   VISAGES_JEUNES = les portraits qui font vraiment 18-22 ans (vus un par un, quelle que soit leur réserve) ; VISAGES_AGES = ceux qui ne vont JAMAIS à un jeune.
   Aucun tirage au sort de plus (le choix dépend du numéro du joueur). Le jeu tire déjà un visage quand deux joueurs ont le même : comparer deux versions avec ce tirage isolé (identique, vérifié le 27/12). Un portrait redessiné en jeune s'ajoute ici. */
const AGE_JEUNE=22;
const VISAGES_JEUNES={
  humain:{m:['humain_j0','humain_j2','humain4','humain2','humain_j4','humain_j6'],f:['humain_fj0','humain_fj1','humain_fj2','humain_fs0','humain_fs1','humain_fs2','humain_fs3','humain_fs6']},
  orque:{m:['orque_j0','orque_j1','orque_j2','orque_j3','orque_j4','orque4'],f:['orque_fj0','orque_fj1','orque_fs0','orque_fs1','orque_fs2','orque_fs3','orque_fj2','orque_fj3']},
  elfe:{m:['elfe_j0','elfe_j1','elfe_j2','elfe_s0','elfe2','elfe3','elfe_j3','elfe_j4'],f:['elfe_fj0','elfe_fj1','elfe_fs0','elfe_fs1','elfe_fs2','elfe_fs3','elfe_fs4','elfe_fs7','elfe_fs9','elfe_fj2','elfe_fj3','elfe_fj4','elfe_fs12','elfe_fs10']},
  elfenoir:{m:['elfenoir_j3','elfenoir3','elfenoir5','elfenoir6','elfenoir_s0','elfenoir_s1','elfenoir_j1','elfenoir_j2'],f:['elfenoir_fj0','elfenoir_fj1','elfenoir_fs0','elfenoir_fs1','elfenoir_fs2','elfenoir_fs3','elfenoir_fs4','elfenoir_fs6','elfenoir_fj3','elfenoir_fj2']},
  nain:{m:['nain_j0','nain_j1','nain_j2','nain_j3','nain_j4'],f:['nain_fj0','nain_fj1','nain_fs0','nain_fs1','nain_fs2','nain_fj3','nain_fj2']},
  gobelin:{m:['gobelin_j0','gobelin_j1','gobelin_j2','gobelin_j3','gobelin5'],f:['gobelin_fj0','gobelin_fj1','gobelin_fs0','gobelin_fs1','gobelin_fs2','gobelin_fs3','gobelin_fj2','gobelin_fj3']}};
const VISAGES_AGES=['humain0','humain5','humain_s0','humain_s6','humain_s8','humain_s11','orque_s9','orque_s10','orque_s11','orque_fs5','elfe_s5','elfe_s8','elfenoir1','elfenoir4','elfenoir_s7','elfenoir_s12','elfenoir_fs7',
  'nain2','nain6','nain_s8','nain_s9','nain_s10','nain_s11','nain_s12','nain_fs5','nain_fs6','gobelin2','gobelin_s8','gobelin_s9','gobelin_s10','gobelin_j4','gobelin_fs5','gobelin_fs8'];
const visageAge=t0=>{const t=teteBase(t0);return typeof t==='string'&&!(typeof t0==='string'&&t0.endsWith('_j'))&&(VISAGES_AGES.includes(t)||/^[a-z]+_f?v\d+$/.test(t))};
/* rend le visage qui convient à un jeune (ou null s'il a déjà le bon) ; un visage libre seulement, sauf si le sien est celui d'un ancien */
function visagePourJeune(S,p){
  if(!p||p.leg||p.ressuscite||p.veteran||p.poste==='Magicien'||typeof p.tete!=='string'||!(p.age<=AGE_JEUNE))return null;
  const R0=VISAGES_JEUNES[p.race],L=R0&&R0[p.sexe==='f'?'f':'m'];if(!L||L.includes(teteBase(p.tete)))return null;if(VISAGES_VIEILLISSENT&&teteA(p.tete,'j'))return null; /* 29/12 : le même visage existe en jeune (ageJuste le posera) */
  const{actifs}=portraitsPris(S),libre=L.filter(k=>!actifs[k]),n=Math.abs(Math.round(p.id||0));
  if(libre.length)return libre[n%libre.length];
  if(!visageAge(p.tete))return null;
  const P0=(p.sexe==='f'?PORTRAITS_F:PORTRAITS)[p.race],autres=[].concat(P0.std,P0.jeune).filter(k=>!actifs[k]&&!visageAge(k));
  if(autres.length)return autres[n%autres.length];
  const m=Math.min(...L.map(k=>actifs[k]||0)),A=L.filter(k=>(actifs[k]||0)===m);return A[n%A.length];
}
function visageJeune(S,p){const k=visagePourJeune(S,p);if(!k){if(p.age<=AGE_JEUNE)ageJuste(p);return p}const r=S._recents,i=r?r.lastIndexOf(p.tete):-1;if(i>=0)r[i]=k;p.tete=k;return p}
/* une seule fois par partie : les jeunes encore à recruter prennent un visage de leur âge ; un joueur déjà sous contrat garde le sien, sauf s'il a la tête d'un ancien */
const VISAGE_FRERE={orque_s11:'orque_j4'}; /* La Chiquenaude (21 ans, vraie ligue) : le même maillot en jeune */
/* tous les joueurs de la partie par numéro : {L: ses copies, contrat} */
function visagesPar(S){
  const par={},met=(p,contrat,humain)=>{if(!p||typeof p!=='object'||p.id===undefined||p.mort)return;const x=par[p.id]||(par[p.id]={L:[],contrat:false});x.L.push(p);if(contrat)x.contrat=true;if(humain)x.humain=true};
  S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>met(p,true,estH(T))));if(S.evt)met(S.evt.p);if(S.draft&&S.draft.vivier)S.draft.vivier.forEach(p=>met(p));if(S.coupe&&S.coupe.invites)S.coupe.invites.forEach(T=>(T.joueurs||[]).forEach(p=>met(p,true)));(S.marche||[]).forEach(p=>met(p));if(S.draftE&&S.draftE.vivier)S.draftE.vivier.forEach(p=>met(p));
  [S].concat(S.teams.map(T=>T.gest)).forEach(g=>{if(!g)return;['marche','marcheP'].forEach(k=>{if(g!==S||k!=='marche')(Array.isArray(g[k])?g[k]:[]).forEach(p=>met(p))});if(g.inter&&g.inter.arrivees)g.inter.arrivees.forEach(a=>met(a&&a.p));if(g.prets&&g.prets.liste)g.prets.liste.forEach(p=>met(p));met(g.attente);if(g!==S&&g.evt)met(g.evt.p)});
  return par}
/* 28/12 (Juju : « que des têtes différentes quand c'est des joueurs différents ») : UNE TÊTE PAR JOUEUR dans toute la partie : clubs, marché, offres privées, prêts, espoirs, arrivées.
   Qui garde la sienne : légende, puis joueur d'un humain, puis joueur de l'ordinateur, puis joueur à recruter (le plus ancien numéro d'abord). L'autre prend une tête LIBRE de son peuple, de son sexe et de son âge.
   Aucun tirage au sort (choix selon le numéro) : l'écran et le serveur font le même choix. S'il n'y a plus de tête libre (créatures : peu de portraits par espèce), rien ne change. */
const VISAGE_SOEUR={elfe_fs7:'elfe_fs9'};
function teteLibre(p,pris){
  if(p.race==='mastodonte')return(PORTRAITS_MASTO[p.espece]||[]).filter(k=>!pris[k]);
  if(p.race==='chaos'){const M=PORTRAITS_CHAOS[p.mut];return M?((M[p.sexe]&&M[p.sexe].length)?M[p.sexe]:M.m).filter(k=>!pris[k]):[]}
  const P=(p.sexe==='f'&&PORTRAITS_F[p.race]&&PORTRAITS_F[p.race].std.length?PORTRAITS_F:PORTRAITS)[p.race];if(!P)return[];
  const V=VISAGES_JEUNES[p.race],jeunes=(V&&V[p.sexe==='f'?'f':'m'])||[],std=(P.std||[]).concat(P.jeune||[]),vieux=P.veteran||[],libre=L=>[...new Set(L)].filter(k=>!pris[k]);
  const rangs=p.age<=AGE_JEUNE?[jeunes,std.filter(k=>!visageAge(k)),std]:p.veteran||p.age>=32?[vieux.concat(std.filter(visageAge)),std,vieux]:[std.filter(k=>!jeunes.includes(k)),std,vieux];
  for(const L of rangs){const x=libre(L);if(x.length)return x}
  return[];
}
function separerVisages(S){if(!S||!Array.isArray(S.teams))return 0;poserCamAmis(S);
  const par=visagesPar(S),J=Object.values(par),fixe=p=>!!(p.leg||p.ressuscite||p.mythe||p.krom||p.poste==='Magicien'||typeof p.tete!=='string'||p.tete.includes('/')&&!p.tete.startsWith('age/')&&p.race!=='chaos'&&p.race!=='rat');
  const rang=x=>fixe(x.L[0])?0:x.humain?1:x.contrat?2:x.L[0].teteC?2.5:3; /* teteC : portrait choisi par le commissaire, avant les autres joueurs à recruter */
  J.sort((a,b)=>rang(a)-rang(b)||a.L[0].id-b.L[0].id);
  const pris={},tenues={},fait=new Set(),neufs=new Set(),propres=Object.values(VISAGE_SOEUR).concat(Object.keys(VISAGE_SOEUR));J.forEach(x=>{const t=teteBase(x.L[0].tete);if(typeof t==='string')tenues[t]=1});let n=0;
  J.forEach(x=>{const p=x.L[0],t=teteBase(p.tete);if(typeof t!=='string'||fait.has(x))return;if(!pris[t]||fixe(p)){pris[t]=1;return}
    let L=teteLibre(p,tenues);
    if(!L.length&&p.age<=AGE_JEUNE){ /* il ne reste que des têtes d'ancien : un adulte (jamais celui d'un ami) en prend une et laisse la sienne au jeune */
      const y=J.find(y=>{const q=y.L[0];return y!==x&&!fait.has(y)&&!propres.includes(teteBase(q.tete))&&rang(y)>1&&q.race===p.race&&q.sexe===p.sexe&&!(q.age<=AGE_JEUNE)&&typeof q.tete==='string'&&!visageAge(q.tete)&&J.filter(z=>teteBase(z.L[0].tete)===teteBase(q.tete)).length===1&&teteLibre(q,tenues).length});
      if(y){const q=y.L[0],A=teteLibre(q,tenues),a=A[Math.abs(Math.round(q.id||0))%A.length],o=teteBase(q.tete);y.L.forEach(z=>{z.tete=a});fait.add(y);neufs.add(y);pris[a]=1;tenues[a]=1;L=[o];n++}}
    if(!L.length&&x.contrat)L=teteLibre(p,pris);if(!L.length)return; /* un joueur sous contrat passe avant un joueur à recruter */
    const s=VISAGE_SOEUR[t],k=s&&L.includes(s)?s:L[Math.abs(Math.round(p.id||0))%L.length];x.L.forEach(q=>{q.tete=k});neufs.add(x);pris[k]=1;tenues[k]=1;n++});
  J.forEach(x=>{if(!x.contrat||neufs.has(x))x.L.forEach(ageJuste)}); /* 29/12 : un joueur à recruter a la tête de son âge */
  return n}
/* 29/12 (Juju) : le caractère des légendes des copains (la camaraderie, première note cachée dévoilée) est toujours au moins « Bon camarade » : elles représentent
   de vrais amis et restent longtemps au club. Plancher propre à chacune (76 et plus : « Boute-en-train »), jamais de baisse de ce qu'elles ont déjà ; aucun tirage. */
const CAM_AMIS={A01:72,A02:64,A03:80,A04:70,A05:66,A06:78,A07:80,A08:68,A09:66,A10:64};
const camPlancher=p=>CAM_AMIS[p.leg]||1;
function poserCamAmis(S){(S.teams||[]).forEach(T=>[...(T.joueurs||[]),T.gest&&T.gest.evt&&T.gest.evt.p].concat(T.id===0&&S.evt?[S.evt.p]:[]).forEach(p=>{if(p&&p.h&&typeof p.h.k==='number'&&CAM_AMIS[p.leg])p.h.k=Math.max(p.h.k,CAM_AMIS[p.leg])}))}
function rajeunirVisages(S){if(!S||!S.teams)return false;const deja=!!S.visagesV1;if(!deja)rajeunirUneFois(S);separerVisages(S);return!deja}
function rajeunirUneFois(S){S.visagesV1=1;
  const par=visagesPar(S);
  Object.keys(par).map(Number).sort((a,b)=>a-b).forEach(id=>{const x=par[id],p=x.L[0];if(x.contrat&&!visageAge(p.tete))return;
    let k=visagePourJeune(S,p);if(!k)return;const f=VISAGE_FRERE[p.tete];if(x.contrat&&f&&!portraitsPris(S).actifs[f])k=f;x.L.forEach(q=>{q.tete=k})})}
function varierTetes(T,p){
  const S=window_S();if(!S)return;
  const autres=j=>{let n=0;const vu=new Set([j]);const c=x=>{if(x&&!vu.has(x)&&x.id!==j.id&&teteBase(x.tete)===teteBase(j.tete))n++;if(x)vu.add(x)};(S.teams||[]).forEach(T=>T.joueurs.forEach(c));(S.marche||[]).forEach(c);if(S.evt&&S.evt.p)c(S.evt.p);return n};
  /* on ne change le visage d'un joueur que si quelqu'un d'AUTRE le porte déjà (un joueur acheté garde le sien) */
  const tenants=j=>{const out=[];(S.teams||[]).forEach(T=>T.joueurs.forEach(x=>{if(x!==j&&x.id!==j.id&&teteBase(x.tete)===teteBase(j.tete))out.push([x,T.id])}));(S.marche||[]).forEach(x=>{if(x!==j&&x.id!==j.id&&teteBase(x.tete)===teteBase(j.tete))out.push([x,-1])});return out};
  if(p&&T&&estH(T)&&typeof p.tete==='string'&&!p.leg){const t=tenants(p);if(t.length&&t.every(([x,id])=>!estHId(S,id)&&!x.leg)){t.forEach(([x])=>{x.tete=null;x.tete=choisirPortrait(S,x.race,x.poste==='Magicien'?'mage':x.veteran?'veteran':x.jeune&&x.saisons===0?'jeune':'std',x.sexe,x.espece,x.mut);visageJeune(S,x)});return}}
  const faire=j=>{if(j.leg)return;if(typeof j.tete==='string'&&autres(j)===0)return;
    const old=j.tete;j.tete=null;j.tete=choisirPortrait(S,j.race,typePortrait(j),j.sexe,j.espece,j.mut);visageJeune(S,j)};
  if(p)faire(p);else T.joueurs.forEach(faire);
}
let _S=null;const window_S=()=>_S;function courant(S){_S=S;return S}


/* ---------- Calendrier ---------- */
function calendrier(n){
  const ids=[...Array(n).keys()];const fixe=ids.shift();for(let i=ids.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
  const aller=[];
  for(let r=0;r<n-1;r++){const tour=[fixe,...ids];const m=[];for(let i=0;i<n/2;i++){const a=tour[i],b=tour[n-1-i];m.push(r%2?[b,a]:[a,b])}aller.push(m);ids.unshift(ids.pop())}
  return aller.concat(aller.map(m=>m.map(([a,b])=>[b,a])));
}
/* en ligue, le commissaire peut choisir une saison en matchs aller simples */
function calendrierSaison(S){const c=calendrier(S.teams.length);return S.multi&&S.reglages&&S.reglages.allerSimple?c.slice(0,S.teams.length-1):c}
function remiseAZero(T){Object.assign(T,{pts:0,j:0,g:0,n:0,p:0,bp:0,bc:0,sst:{},serie:0})}
function classement(S){return S.teams.slice().sort((a,b)=>b.pts-a.pts||(b.bp-b.bc)-(a.bp-a.bc)||b.bp-a.bp||a.id-b.id)}
const rangDe=(S,id)=>classement(S).findIndex(T=>T.id===id)+1;
function tousLesJoueurs(S){return S.teams.flatMap(T=>T.joueurs.map(p=>({p,T})))}

/* ---------- Nouvelle partie ---------- */
/* un club de l'ordinateur recrute une légende : elle remplace son joueur le plus faible au même poste */
function legendeIA(S){
  const T=pick(clubsIA(S));if(!T)return null;const p=tirerLegende(S,l=>archDe(T).races.includes(l.race));if(!p)return null;
  const meme=T.joueurs.filter(x=>x.poste===p.poste&&!x.leg).sort((a,b)=>puissance(a)-puissance(b))[0];
  if(meme&&T.joueurs.length>=EFF_IA-1)T.joueurs.splice(T.joueurs.indexOf(meme),1);
  T.joueurs.push(p);return{T,p};
}
/* un club de l'ordinateur démarre avec 9 joueurs : ses 7 peuples d'origine, placés pour que ses peuples favoris tiennent leurs postes de prédilection */
function racesDepart(c){const r=c.races;return[r[0],r[1],r[5%r.length],r[2],r[3],r[4],r[6%r.length],r[0],r[1],r[2]]} /* 17/12 : 10 joueurs (EFF_IA) */
/* Labo 10/10 (tour 4) : la graine de la partie (solo). Le hasard d'une journée (et de l'intersaison) se tire de S.graine, de la saison et de la journée :
   rejouer la même journée depuis la même sauvegarde donne le même résultat (on ne « triche » plus en rechargeant). Seulement quand personne
   n'a déjà semé le hasard (le serveur de ligue et les tests le font eux-mêmes) ; les effets purement visuels gardent Math.random. */
function graineDe(o){let h=2166136261;const t=(o.teams||[]).map(T=>T.nom).join('|')+'#'+(o.nextId||0);for(let k=0;k<t.length;k++){h^=t.charCodeAt(k);h=Math.imul(h,16777619)}return h>>>0}
function avecGraine(S,cle,f){if(!S||S.multi||R!==Math.random)return f();if(S.graine==null)S.graine=graineDe(S);
  let h=(S.graine^Math.imul((S.saison||1)*1000+(S.jour||0)+1,0x9E3779B1))|0;for(let k=0;k<cle.length;k++)h=Math.imul(h^cle.charCodeAt(k),16777619);
  R=graine(h);try{return f()}finally{R=Math.random}}
/* 01/01/2027 (Juju : « que la première saison se passe facilement ») : la division d'un débutant est un peu plus faible. Mesure (90 saisons, sans rien régler) : 35 % de victoires → 52 %. */
const DEBUT_IA=5;
function adoucirDebut(S){S.teams.slice(1).forEach(T=>T.joueurs.forEach(p=>{if(p.leg)return;['f','v','t'].forEach(k=>{if(typeof p[k]==='number')p[k]=Math.max(5,p[k]-DEBUT_IA)})}));return S}
function nouvellePartie(nomClub,race){NOMS_RECENTS.length=0;
  const S={v:3,maitV2:1,autoV1:1,varV1:1,pmV1:1,brasV1:1,nextId:1,saison:1,jour:0,fini:false,phase:'saison',teams:[],gazettes:[],marche:[],morts:[],fame:[],vus:[],histOr:[],
    choix:{consigne:'normal',pot:false,marque:null,tactique:'equilibre'},sponsor:null,offresSponsor:offresSponsor(),candidats:candidatsStaff(),inter:null,opts:null,rapport:null,missions:{}};
  S.entrMode='conseil'; /* LABO (15/12) : une nouvelle partie démarre avec l'entraînement conseillé */
  S._noms=new Set();
  const moi={id:0,nom:nomClub,court:nomClub,couleur:'#2f5fa8',or:50,pop:35,joueurs:[],dernier:'',staff:{},liste:[]};
  const autres=RACE_IDS.filter(r=>r!==race);
  if(race==='rat'){/* LABO (13/12) : un club de rats démarre avec 12 rats (6 places) et deux renforts */
    POSTES_DEPART.slice(0,6).concat(POSTES_DEPART.slice(0,6)).forEach(po=>moi.joueurs.push(nouveauJoueur(S,'rat',0,{poste:po})));[pick(autres),pick(autres)].forEach((r,i)=>moi.joueurs.push(nouveauJoueur(S,r,0,{poste:POSTES_DEPART[6+i]})))}
  else [race,race,race,race,race,race,pick(autres),pick(autres)].forEach((r,i)=>moi.joueurs.push(nouveauJoueur(S,r,0,{poste:POSTES_DEPART[i]})));
  remiseAZero(moi);S.teams.push(moi);
  const sty=tirerStyles(CLUBS_IA.length);
  CLUBS_IA.forEach((c,i)=>{
    const T={id:i+1,nom:c.nom,court:c.court,couleur:c.couleur,ia:c.ia,rep:c.rep,or:0,pop:40,joueurs:[],dernier:'',staff:staffIA(),liste:[]};poserStyle(T,sty[i]);
    racesDepart(c).forEach((r,k)=>T.joueurs.push(nouveauJoueur(S,r,ri(-4,-1),{poste:postesClub(T)[k]})));
    remiseAZero(T);S.teams.push(T);
  });
  courant(S);if(R()<.5)legendeIA(S);S.teams.forEach(T=>{varierTetes(T);choisirTitulaires(T)});marquerCadors(S);
  S.calendrier=calendrier(6);S.div=4;S.divMax=4;
  nouvelleCoupe(S);
  S.marche=nouveauMarche(S);
  delete S._noms;
  preparerJournee(S);
  return S;
}

/* ---------- Marché des agents libres ---------- */
function jeuneDuPays(S,race){
  const p=nouveauJoueur(S,race||pick(RACE_IDS),-9,{jeune:true,portrait:'jeune'});
  STATS.forEach(k=>{p.cap[k]=clamp(p.cap[k]+8,p[k],95)});p.jeune=true;p.sal=1;p.gratuit=true;return p;
}
/* ---------- LABO : l'attractivité du club ----------
   Elle ne dépend pas du classement : elle vient du stade, de la ferveur, de la fidélité (garder ses joueurs) et d'un jeu qui a du caractère.
   Elle donne du CHOIX (plus de candidats au marché et à l\'encadrement), jamais de meilleurs candidats. */
function attractivite(S,T){
  const stade=Math.min(35,STADE_IDS.reduce((s,k)=>s+nivStade(T,k),0)*5);
  const ferveur=Math.round((T.pop||0)*.25);
  const viv=T.joueurs.filter(p=>!p.mort);const fid=Math.min(20,Math.round((viv.length?viv.reduce((s,p)=>s+Math.min(4,p.saisons||0),0)/viv.length:0)*6));
  const et=etatsDe(T,onzeDe(T).tit);const style=et.some(e=>e.style||e.id==='pur'||e.id==='clan'||e.id==='bric'||e.id==='sixpeuples')?10:0;
  const score=clamp(stade+ferveur+fid+style,0,100);
  return{score,palier:score>=60?2:score>=32?1:0,detail:[['Stade',stade,35],['Ferveur du public',ferveur,25],['Fidélité (ancienneté des joueurs)',fid,20],['Jeu de caractère (style ou état de peuple)',style,10]]};
}
/* 18/12 (MAJ inter saison 1-2, décision de Juju, version solo) : contre le power creep, le marché complet n'ouvre qu'au GRAND MERCATO de mi-saison
   (après la journée du milieu, 4 joueurs de plus) et à l'intersaison ; le reste de la saison, seulement les trouvailles du chineur (2 + son niveau),
   sa pépite, le jeune prometteur et le centre de formation. S.marcheQuotidien (réglage) rend l'ancien marché de chaque journée. */
function fenetreSolo(S){if(S.fini||S.phase==='inter'||!(S.jour>0))return'inter';if(!S.po&&!jourCoupe(S)&&(S.jour||0)===Math.floor((S.calendrier||[]).length/2))return'grand';return S.marcheQuotidien?'quotidien':null}
function nouveauMarche(S){
  const T=S.teams[0];const attr=attractivite(S,T);const fen=fenetreSolo(S);let n=kk(T,'chin','marche')+attr.palier+(petitAFaim(S,T)?1:0);
  if(fen==='grand')n+=4;else if(!fen)n=Math.min(n,2+Math.max(0,niv(T,'chin')));const nv=niv(T,'chin');const manque=postesManquants(T);const out=[];
  for(let i=0;i<n;i++){
    /* tirés selon la demande ; les trois premiers sont de postes différents, pour qu'on ait toujours le choix */
    let poste=nv>=1&&i>=3&&manque.length&&R()<.6?pick(manque):wpick(POSTE_IDS,x=>DEMANDE[x]);
    if(i<3){let g=0;while(out.some(q=>q.poste===poste)&&g++<20)poste=wpick(POSTE_IDS,x=>DEMANDE[x])}
    out.push(nouveauJoueur(S,pick(RACE_IDS),ri(-3,3)+Math.max(0,nv)+divDe(S).marche,{poste,jeune:R()<.25}));
  }
  /* rarement, une légende se présente au marché */
  if(R()<.06+.02*Math.max(0,nv)||legendeGarantie(S)){const L=tirerLegende(S);if(L)out.push(L)}
  const b=kk(T,'chin','bruit');
  /* LABO : joueurs libres et joueurs sous contrat.
     Sous contrat ailleurs : on paie un transfert (plus cher), mais ses notes sont sûres, il joue en ligue.
     Libre : pas de transfert, une simple prime d'embauche, mais ses notes sont floues, et son prix est fixé sur ce flou. */
  out.forEach(p=>{
    if(p.leg){p.vu={};STATS.forEach(k=>{p.vu[k]=clamp(p[k]+ri(-b,b),10,99)});p.vu.m=Math.max(0,marge(p)+ri(-Math.ceil(b/2),Math.ceil(b/2)));return}
    if(R()<.4){p.club=pick(CLUBS_IA.filter(c=>!S.teams.some(X=>X.nom===c.nom)).concat(CLUBS_IA)).court;p.flou=0;p.vu={m:Math.max(0,marge(p)+ri(-Math.ceil(b/2),Math.ceil(b/2)))};STATS.forEach(k=>{p.vu[k]=p[k]})}
    else{p.libre=true;const bb=Math.round(b*1.25)+1;p.flou=bb;p.vu={};STATS.forEach(k=>{p.vu[k]=clamp(p[k]+ri(-bb,bb),10,99)});p.vu.m=Math.max(0,marge(p)+ri(-Math.ceil(bb/2),Math.ceil(bb/2)));
      p.demande=Math.max(5,Math.round((valeur(p)+STATS.reduce((s,k)=>s+p.vu[k]-p[k],0)/5+(p.vu.m-marge(p))/3)*.72))}
  });
  /* le contrepoids : un club mal classé attire un jeune prometteur qui veut du temps de jeu */
  if(S.jour>=3&&rangDe(S,T.id)>S.teams.length/2&&R()<.5){const y=nouveauJoueur(S,pick(RACE_IDS),ri(-6,-1)+divDe(S).marche,{poste:wpick(POSTE_IDS,x=>DEMANDE[x]),jeune:true});STATS.forEach(k=>{y.cap[k]=clamp(y.cap[k]+7,y[k],95)});
    y.promesse=true;y.libre=true;y.flou=b;y.vu={};STATS.forEach(k=>{y.vu[k]=clamp(y[k]+ri(-b,b),10,99)});y.vu.m=Math.max(0,marge(y)+ri(-Math.ceil(b/2),Math.ceil(b/2)));y.demande=Math.max(5,Math.round(valeur(y)*.6));out.push(y)}
  /* LABO : la pépite du chineur. Un jeune aux notes modestes mais au très gros potentiel, vu jouer par votre chineur
     (notes exactes), vendu au prix de ce qu'il vaut aujourd'hui. Plus le chineur est bon, plus il en trouve. */
  if(nv>=0&&R()<[.05,.12,.2,.3,.42][nv]){const y=nouveauJoueur(S,pick(RACE_IDS),ri(-3,0)+divDe(S).marche,{poste:wpick(POSTE_IDS,x=>DEMANDE[x]),jeune:true});const prix=valeurBase(y)+3;
    STATS.forEach(k=>{y.cap[k]=clamp(y.cap[k]+10+nv*2,y[k],CAP_K.max)});y.pepite=T.staff.chin.nom;y.libre=true;y.flou=0;y.vu={f:y.f,v:y.v,t:y.t,m:marge(y)};y.demande=Math.max(5,Math.round(prix));out.push(y)}
  /* le centre de formation propose toujours un jeune gratuit quand l'effectif est court */
  if(T.joueurs.length<EFF_IA){const y=jeuneDuPays(S,T.joueurs.length?pick(T.joueurs).race:null);y.vu={f:y.f,v:y.v,t:y.t,m:marge(y)};out.unshift(y)}
  if(nv>=1){
    const cible=manque.length?out.filter(p=>manque.includes(p.poste)):out;
    const best=cible.filter(p=>!p.gratuit).sort((a,b)=>(b.f+b.v+b.t+marge(b)*2)/valeur(b)-(a.f+a.v+a.t+marge(a)*2)/valeur(a))[0];
    if(best)best.coeur=true;
  }
  return out;
}
/* LABO (15/12) : les joueurs à acheter coûtent 20 % de moins */
const PRIX_MARCHE=.8;
/* 15/12 (Juju) : le prix suit le cadre RÉEL du joueur (sa note au poste, jamais le cadre affiché), avec un petit bruit propre à chaque joueur (±8 %) :
   le prix est un indice, pas une preuve. Les légendes gardent leur propre coefficient ; les salaires ne changent pas. */
const COEF_CADRE={bois:.85,fer:.88,bronze:.95,argent:1.2,or:1.6,mythril:2}; /* 18/12 : recalé sur la nouvelle échelle des cadres (avant .85/.85/.9/1/1.3/1.7 sur 48/56/64/72/80) : à notes égales, prix moyen du marché quasi inchangé */
function bruitPrix(p){let h=2166136261;const s=String(p.nom||'')+'|'+(p.race||'')+'|'+(p.poste||'');for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%1601-800)/10000}
function coefPrix(p){if(!p||p.leg)return 1;return(COEF_CADRE[rangCadre(notePoste(p)).k]||1)*(1+bruitPrix(p))}
/* LABO (15/12, axe rattrapage) : « le petit a faim ». Un club de la seconde moitié du classement voit un joueur de plus au marché
   (une offre privée de plus en ligue) et paie 10 % de moins. Rien avant la 3e journée (le classement ne veut encore rien dire). */
/* LABO (15/12, axe rattrapage) : les vedettes du premier réclament leur part du titre (n joueurs, +k de salaire) */
const AUGMENT={n:3,k:.2};
/* 28/12 (audit, Juju : aucun club ne doit écraser la ligue) : en LIGUE, la cible vaut pour les `rang` premiers et grandit avec l'écart : `pas` par point d'avance, de k à `max`. Le solo garde CIBLE.ecart et CIBLE.k. */
const CIBLE_L={ecart:3,rang:2,pas:.0125,max:1.1};
const cibleK=(S,moi,eux)=>{const d=(eux.pts||0)-(moi.pts||0),r=rangDe(S,eux.id);if(!S.multi)return d>=CIBLE.ecart&&r===1?CIBLE.k:1;return d>=CIBLE_L.ecart&&r<=CIBLE_L.rang?Math.min(CIBLE_L.max,1+CIBLE_L.pas*d):1};
const CIBLE={ecart:4,k:1.05}; /* écart et bonus réglés par mesure (/tmp/sim/ratt.js) */
/* LABO (15/12) : le marqueur. Par défaut, le coach prend le meilleur défenseur (cogneurs et piliers d'abord, FOR + VIT) */
const qualiteMarqueur=m=>clamp((eff(m,'v')*.6+eff(m,'f')*.4)/62,.5,1.5);
/* 27/12 (Juju) : UNE SEULE MISSION PAR JOUEUR. Viser (ou assassiner), protéger, marquer : un joueur n'en porte qu'une, la dernière donnée (donnerMission).
   ordres = les ordres en vigueur ({id:{k:'cible'|'garde',id}}). Un joueur qui a un ordre ne marque pas : le marquage passe au meilleur joueur libre ;
   si personne n'est libre, il est abandonné. Un marqueur choisi à la main mais absent du terrain : le marquage tombe, comme avant. */
function marqueurDe(terrain,id,ordres){const pris=p=>!!(ordres&&ordres[p.id]),T0=terrain.filter(p=>!p.temp);
  if(id){const m=T0.find(p=>p.id===id);if(!m)return null;if(!pris(m))return m}
  const L=T0.filter(p=>!pris(p));
  const D=L.filter(p=>p.poste==='Cogneur'||p.poste==='Pilier');return(D.length?D:L).slice().sort((a,b)=>(b.f+b.v)-(a.f+a.v))[0]||null}
/* donner une mission : c = les choix du match (ordres, marque, marqueur) ; k = 'cible' | 'garde' | 'marque'. Rend l'ancienne mission remplacée ({k,id}) ou null. */
function donnerMission(c,id,k,vers){id=Number(id);const O=c.ordres||(c.ordres={});let av=O[id]?{k:O[id].k,id:O[id].id}:c.marque&&c.marqueur===id?{k:'marque',id:c.marque}:null;
  if(k==='marque'){delete O[id];c.marque=vers;c.marqueur=id}
  else{if(c.marqueur===id){c.marque=null;c.marqueur=null}O[id]={k,id:vers}}
  return av&&(av.k!==k||av.id!==vers)?av:null}
/* anciennes sauvegardes, anciens ordres de ligue : un joueur qui visait (ou protégeait) ET marquait garde son ordre ; le marquage va à un joueur libre */
function uneMission(c){if(c&&c.marqueur&&c.ordres&&c.ordres[c.marqueur])c.marqueur=null;return c}
const MARQ_OFF=0.5,MARQ_TIR=0.4; /* part de son attaque que le marqueur garde ; poids de ses tirs et passes décisives (réglé par mesure, /tmp/sim/marq.js : ne pas marquer est le meilleur choix dans 31 % des situations) */
/* LABO (15/12) : le marqueur agit selon son poste. Un cogneur cogne la star qu'il marque (il la vise, frappe plus fort, prend plus de cartons) ;
   un pilier la colle (marquage le plus fort) et ne charge plus qu'à moitié. Les autres postes marquent comme avant. Réglé par mesure (/tmp/sim/marq2.js). */
const MARQ_ROLE={Cogneur:{r:'cogne',q:.9,vise:.8,coup:1.3,choix:1.8,carton:.05},Pilier:{r:'colle',q:1.2,choix:.6}};
const RELAIS_K={on:true}; /* 29/12 : à false, une cible absente du terrain = mission perdue, comme avant */
const MARQ_K={x:1.5,min:.45,cout:.98}; /* marquage : effet sur le joueur marqué (×1,5 de l'écart, plancher .45 ; mesuré +2,5 points face à leur menace), coût pour sa propre attaque */
const LEVE={ecart:2,k:.6}; /* réglé par mesure (tour 2 : −40 %) : à partir de 2 buts d'avance, −40 % sur ses tirs ; 3 buts d'écart et plus : 32 % → 24 % des matchs */ /* moins d'écrasements : attaque d'une équipe qui mène de LEVE.ecart buts */
function petitAFaim(S,T){if((!S)||S.phase!=='saison'||(S.jour||0)<3||!T)return false;const n=S.teams.length;return rangDe(S,T.id)>n/2}
const PETIT_REMISE=.9;
const prixMarche=(S,p)=>p.gratuit?0:Math.max(5,Math.round((p.demande||valeur(p)*(p.leg?1.6:p.club?1.15:1))*PRIX_MARCHE*coefPrix(p)*(1-kk(S.teams[0],'chin','remise')/100)*(petitAFaim(S,S.teams[0])?PETIT_REMISE:1)));

/* ---------- Entraînement ---------- */
const ENTR={repos:{nom:'Repos',court:'Repos'},f:{nom:'Force',court:'FOR'},v:{nom:'Vitesse',court:'VIT'},t:{nom:'Adresse',court:'ADR'},sp:{nom:'Spécialité',court:'SPÉ'}};
/* LABO (13/12) : l'aperçu de l'entraînement, avant de valider : la forme au coup d'envoi et le progrès espéré */
function apercuEntr(T,p,k){const g=kk(T,'prep','gain')*TERRAIN_K[nivStade(T,'terrain')]*(adjointActif(T)?RATTRAPAGE_K.prog:1),fat=kk(T,'prep','fatigue'),rec=kk(T,'prep','recup');
  const base=clamp(p.forme+FATIGUE.recup+rec,5,100);if(k==='repos'||!k)return{forme:clamp(base+18,5,100),min:0,max:0};
  const reste=(p.cap[k]||0)-(p[k]||0);const f=clamp(base-(p.espece==='golem'?0:fat),5,100);if(reste<=0)return{forme:f,min:0,max:0};
  if(PROG_K.on){const e=attenteEntr(T,p,k,reste,g)*((p.age||25)-(p.ami?3:0)<=22?PROG_K.parrain:1); /* 18/12 : l'aperçu suit le vrai calcul */
    return{forme:f,min:Math.min(reste,Math.floor(attenteEntr(T,p,k,reste,g))),max:Math.min(reste,PROG_K.max,Math.ceil(e))}}
  const gx=x=>Math.min(reste,Math.max(1,Math.min(5,Math.round(reste/4*x*g))));let mn=gx(.6),mx=gx(1.2);
  if(p.trait==='vedette'){mn=Math.round(mn*1.25);mx=Math.round(mx*1.25+1)}if(p.race==='humain')mx++;if(p.mentore>0){mn=Math.round(mn*1.5);mx=Math.round(mx*1.5+1)}
  return{forme:f,min:Math.min(mn,reste),max:Math.min(mx,reste)}}
function texteApercu(T,p,k){const a=apercuEntr(T,p,k);return(k==='repos'||!k?'Repos':ENTR[k].court+' '+(a.max?'+'+a.min+(a.max>a.min?' à +'+a.max:''):'au plafond'))+' · forme '+a.forme+' au coup d\'envoi'}
/* t7 : l'équilibre fatigue/récupération. Un match coûtait 16 de forme (nain 13) et la semaine en rendait 10 : un titulaire bien géré par défaut
   jouait toute la saison vers 61-65 de forme et la prime « fatigue » était conseillée une journée sur trois. Un match coûte 14 (nain 12), la semaine rend 12. */
const FATIGUE={match:14,nain:12,recup:12};
/* ================= 19/12 : LE CAP À LONG TERME (décision de Juju) =================
   Le jeu est SANS FIN. Une ligue neuve part de 50 de moyenne, monte progressivement (≈ 55 fin S1, 62 en S3, 68 en S5, 77 en S10), puis devient STABLE
   vers les saisons 12-15 : chaque saison ressemble à la précédente et l'effectif se renouvelle par générations (montée, pic vers 25-29 ans, déclin à
   partir de 30-31, retraite vers 33-35 : carriere.js). À l'état stable, un club d'ami compte 2 ou 3 mythril (90 et plus), l'or (80-89) fait la colonne
   vertébrale, aucun joueur normal ne dépasse 95 (CAP_K.max). Mesures : labo10/cap_long_terme.md.
   Les réglages qui font ce cap (et rien d'autre) :
   - ECHELLE_K (ci-dessous) : L'ÉCHELLE ANCRÉE de la ligue entre amis = le niveau des joueurs qui ARRIVENT (marché, offres privées, chineur, pépites,
     loterie des jeunes, jokers, espoirs, curieux). Ancrée une fois sur la moyenne des amis (S.refMarche, ligue.js), elle monte chaque saison de
     de ECHELLE_K.pas par saison jusqu'à ECHELLE_K.plafond, puis ne bouge plus (une ligue ancrée au-dessus redescend vers lui au même pas). Elle ne suit plus le niveau du moment :
     c'est ce qui arrête la montée sans fin (avant : loterie et jokers calés sur noteMediane).
   - ECHELLE_K.depart : la draft d'ouverture et l'ordinateur partent 7 points plus bas qu'avant (≈ 50 au lieu de 57). Ligues neuves seulement.
   - PROG_K.base (vitesse de progression) et PROG_K.frein (plus une note est haute, plus elle monte lentement : c'est aussi ce qui permet aux
     derniers de rattraper les premiers) ; PROG_K.solo garde le solo à son rythme.
   Le solo n'utilise pas l'échelle ancrée : ses divisions font la montée (noteMediane). */
const ECHELLE_K={depart:-7,ancre:-5,pas:4,plafond:74,loterie:[-4,10,20,25],joker:0,curieux:-8,espoir:-14,pepite:12,pepiteMax:85};
/* de combien l'échelle s'est déplacée n saisons après son ancrage a0 : elle va vers ECHELLE_K.plafond d'au plus ECHELLE_K.pas par saison, puis n'en bouge plus.
   Une ligue neuve monte (45 → 70 en 10 saisons) ; une ligue ancrée au-dessus du plafond (la vraie ligue, vers 75) redescend doucement vers lui :
   ce sont les ARRIVÉES qui se calent, aucune note de joueur ne baisse. */
const monteeEchelle=(a0,n)=>{const d=ECHELLE_K.plafond-a0,m=ECHELLE_K.pas*Math.max(0,n||0);return Math.sign(d)*Math.min(Math.abs(d),m)};
/* le niveau de référence des arrivées : en ligue, l'échelle ancrée (tous postes) ; en solo (ou avant la draft), null */
function echelleLigue(S,poste){if(!S||!S.multi||S.phase==='draft'||typeof refMarchePoste!=='function')return null;const r=refMarchePoste(S,poste||'tous');return r||null}
/* amène la note au poste d'un joueur neuf vers une cible (sans toucher aux plafonds : on les repose ensuite) */
function calerNote(p,cible){for(let k=0;k<40&&Math.abs(notePoste(p)-cible)>1;k++){const d=notePoste(p)<cible?1:-1;STATS.forEach(x=>{p[x]=clamp(p[x]+d,10,95)})}return p}
/* 17/12 (étape 3, proposition à valider par Juju) : LA VITESSE DE PROGRESSION. Les plafonds ne bougent pas ; seule la vitesse change.
   Chaque séance a un gain ATTENDU e = base × staff/terrain × (reste / ref, au plus 1) × les bonus (humain, vedette, jeunesse, parrain, mentor,
   philosophie, loi), multipliés entre eux au lieu de s'ajouter (+1 ici, +1 là : c'est ce qui faisait les +5 à +8). Le gain réel est e arrondi
   au hasard (1,3 → 1 sept fois sur dix, 2 trois fois sur dix), jamais plus de PROG_K.max. Mesures : labo10/progression.md. */
/* 18/12 (décision de Juju : « monter plus haut, pas plus lentement ») : vitesse rendue proche de l'ancienne (base 1,5 → PROG_K.base), même forme des gains
   (surtout +1/+2/+3, +4 rare, jamais +8) ; rendements décroissants près du plafond (reste / ref) ET en haut de l'échelle (PROG_K.haut : une note déjà
   très haute monte moins vite) ; le solo (saisons de 10 journées) a son coefficient PROG_K.solo. */
/* 18/12 (MAJ inter saison 1-2, étape 0, décision de Juju : « vise 3 % de mythril ») : ref 20 → 9 (seuls les 9 derniers points avant le plafond ralentissent),
   haut adouci ([85,.8],[90,.6] → [90,.85]) ; et CAP_K.tiers des prometteurs/pépites relevés ([38,48]→[40,50], [46,56]→[50,60]). Mesures : labo10/progression.md (étape 0). */
/* 19/12 (cap à long terme) : base 1,6 → PROG_K.base en ligue (montée progressive sur 10-15 saisons au lieu de 3) ; le solo a sa propre base PROG_K.solo (2,56 = 1,6 × 1,6 d'avant : même rythme) ;
   PROG_K.haut remplacé par PROG_K.frein = [a, m] : une note v progresse × (100 − v) / a, au plus × 1, au moins × m (avec [25, ,25] : jusqu'à 75 → ×1,
   80 → ×0,8, 85 → ×0,6, 90 → ×0,4, 94 et plus → ×0,25). Le haut de l'échelle se mérite, et les clubs déjà forts progressent moins vite que ceux qui reviennent. */
/* 19/12 (courbe de Juju) : PROG_K.frein devient une table de paliers [note, ×] (interpolée entre deux paliers) : ×1 sous 80, net ralentissement
   au-dessus de 80, plus fort au-dessus de 90 ; et PROG_K.ages une table [âge, ×] (jeune ×, pic, puis de plus en plus lent avec l'âge). */
const PROG_K={on:true,base:.5,ref:9,max:4,solo:2.56,frein:[[80,1],[83,.7],[87,.45],[91,.27],[95,.12]],humain:1.2,vedette:1.2,mentore:1.4,loiJeunes:1.6,formation:1.3,vitrine:.8,parrain:1.2,
  ages:[[22,1.25],[27,1],[29,.85],[31,.6],[99,.45]]};
const interpK=(L,x)=>{if(x<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(x<=L[i][0]){const[a,u]=L[i-1],[b,w]=L[i];return u+(w-u)*(x-a)/(b-a)}return L[L.length-1][1]};
const freinProg=v=>interpK(PROG_K.frein,v);
/* le gain attendu d'une séance (sans le parrain, tiré au hasard) */
function attenteEntr(T,p,k,reste,g){const K=PROG_K;if(reste<=0)return 0;
  let e=(_S&&!_S.multi&&!_S.enLigue?K.solo:K.base)*g*Math.min(1,reste/K.ref);const ph=philoDe(T),a=(p.age||25)-(p.ami?3:0); /* 19/12 : PROG_K.solo = la base du solo (avant : 1,6 × 1,6) */
  if(k!=='sp')e*=freinProg(p[k]||0);
  if(ph==='formation'&&p.age&&p.age<=22)e*=K.formation;else if(ph==='vitrine')e*=K.vitrine;
  if(p.trait==='vedette')e*=K.vedette;if(p.race==='humain')e*=K.humain;if(p.mentore>0)e*=K.mentore;if(loiAct()==='jeunes'&&p.age<23)e*=K.loiJeunes;
  e*=parAge(K.ages,a);if(jourCoupe(_S))e*=COUPE_K.entr; /* 27/12, 6h (Juju) : demi-entraînement les jours de coupe, pour garder la courbe de progression */
  return e}
function gainEntr(T,p,reste,g,k){if(reste<=0)return{gain:0,mentor:null};const K=PROG_K;
  let e=attenteEntr(T,p,k,reste,g),mentor=null;const a=(p.age||25)-(p.ami?3:0);
  if(a<=22){const m=T.joueurs.find(x=>x!==p&&!x.mort&&x.blesse===0&&(x.age||0)>=29&&x.poste===p.poste);if(m&&R()<.45){e*=K.parrain;mentor=m.nom}}
  const b=Math.floor(e);let gain=b+(R()<e-b?1:0);
  return{gain:Math.max(0,Math.min(gain,K.max,reste)),mentor:gain>0?mentor:null}}
/* 18/12 (étape 8, Juju) : le rattrapage. Les derniers amis du classement final de la saison précédente (21/12 : voir nbAdjoints) progressent DEUX fois plus vite
   à l'entraînement pendant toute la saison suivante (« un entraîneur adjoint vient prêter main-forte ») ; les plafonds ne bougent pas. Mesuré :
   labo10/analyse_saison1.md (recommandation 2). */
const RATTRAPAGE_K={prog:2};
const adjointActif=T=>!!(T&&_S&&(_S.multi||_S.enLigue)&&((T.adjoint&&T.adjoint===_S.saison)||(Array.isArray(T.pouceAdj)&&T.pouceAdj.includes(_S.saison)))); /* 19/12 : aussi l'adjoint du repreneur (coupDePouce, ligue.js) */
/* 21/12 (Juju) : l'adjoint va aux DERNIERS AMIS du classement final (clubs humains seulement, l'ordinateur ne compte plus) : 3 dans une ligue de 6 amis.
   Autre taille : round(0,45 × nombre d'amis), au moins 1, au plus 3, et jamais tous (2 amis → 1, 3 → 1, 4-5 → 2, 6 et plus → 3). */
const nbAdjoints=nh=>nh<2?0:Math.min(3,nh-1,Math.max(1,Math.round(.45*nh)));
/* 28/12 (Juju : « il est considéré comme deuxième moitié des amis, c'est ça l'arnaque ») : il faut être en bas du classement ET avoir une équipe
   dans la moitié la plus faible des amis (moyenne de ses six meilleurs, sans les achats de la grande foire). Une équipe finie en trombe n'est plus aidée. */
const forceSix=T=>{const L=(T.joueurs||[]).filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!p.krom&&!p.foire).map(p=>notePoste(p)).sort((a,b)=>b-a).slice(0,6);return L.length?L.reduce((a,b)=>a+b,0)/L.length:0};
const equipesFaibles=S=>{const H=humains(S).map(T=>({id:T.id,f:forceSix(T)})).sort((a,b)=>a.f-b.f);return new Set(H.slice(0,Math.ceil(H.length/2)).map(x=>x.id))};
function poserAdjoints(S){if(!S.multi)return;const cl=classement(S).filter(estH),n=cl.length,k=nbAdjoints(n),F=equipesFaibles(S);S.adjV2=S.saison||1;cl.forEach((T,i)=>{if(i>=n-k&&F.has(T.id)){T.adjoint=(S.saison||1)+1;
  const t='Un entraîneur adjoint vient prêter main-forte à '+T.court+' pour la saison '+T.adjoint+' : à l\'entraînement, les joueurs progresseront deux fois plus vite. La ligue ne laisse personne au fond du trou.';
  const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)}else delete T.adjoint});
  const L=cl.filter(T=>estH(T)&&T.adjoint===(S.saison||1)+1);if(L.length&&typeof ligueNews==='function')ligueNews(S,'LE COUP DE POUCE DE LA LIGUE : '+L.map(T=>T.court).join(', ')+' reçoi'+(L.length>1?'vent':'t')+' un entraîneur adjoint pour la saison prochaine (progression deux fois plus rapide à l\'entraînement).')}
/* l'intersaison en cours, ouverte avec l'ancienne règle : on retire l'adjoint à qui n'en a pas besoin (une fois) */
function reverifierAdjoints(S){if(!S||!S.multi||S.phase!=='inter'||S.adjV2===(S.saison||1)||!S.teams.some(T=>T.adjoint))return[];S.adjV2=S.saison||1;const F=equipesFaibles(S);
  const L=humains(S).filter(T=>T.adjoint===(S.saison||1)+1&&!F.has(T.id));L.forEach(T=>{delete T.adjoint});
  if(L.length&&typeof ligueNews==='function')ligueNews(S,'LE COUP DE POUCE REVU : l\'entraîneur adjoint est réservé aux équipes qui en ont vraiment besoin. '+L.map(T=>T.court).join(', ')+', revenu'+(L.length>1?'s':'')+' au niveau des meilleurs, le rend'+(L.length>1?'ent':'')+' à la ligue.');
  return L.map(T=>T.id)}
function entrainer(T){
  const g=kk(T,'prep','gain')*TERRAIN_K[nivStade(T,'terrain')]*(adjointActif(T)?RATTRAPAGE_K.prog:1),fat=kk(T,'prep','fatigue'),rec=kk(T,'prep','recup'),gue=Math.min(.8,kk(T,'prep','guerison')+INFIRM_K[nivStade(T,'infirmerie')]);
  T.joueurs.forEach(p=>{
    if(p.mort)return;
    p.gain=null;bornerJoueur(p); /* 18/12 : plafond d'un joueur normal ≤ CAP_K.max */
    p.forme=clamp(p.forme+FATIGUE.recup+rec,5,100);
    if(p.blesse>0){if(estH(T)){const I=infraDe(T);I.bl++;I.gue=gue}if(gue&&R()<gue){p.blesse--;p.soigne=true;if(estH(T)&&INFIRM_K[nivStade(T,'infirmerie')])infraAjout(T,'infirmerie',INFIRM_K[nivStade(T,'infirmerie')]/gue)}if(p.espece==='troll'&&p.blesse>0&&R()<.5)p.blesse--;return}
    if(p.cohesion>0){p.cohesion--;p.forme=clamp(p.forme+8,5,100);return} /* 18/12 : en stage de cohésion, pas d'entraînement cette semaine */
    const e=estH(T)?p.entr:(p.forme<58?'repos':iaEntrPour(p));
    if(e==='repos'||!e){p.forme=clamp(p.forme+18,5,100);return}
    const prot=!!(p.protege&&estH(T)); /* 25/12 : le protégé du coach */
    if(p.espece!=='golem')p.forme=clamp(p.forme-fat*(p.fatigueMV||1)*(prot?PROTEGE_K.fat:1),5,100); /* 18/12 : un mort-vivant se fatigue plus vite (os raides) */
    const reste=p.cap[e]-p[e];
    let gain,pa={mentor:null};
    if(PROG_K.on){const r=gainEntr(T,p,reste,g*(prot?PROTEGE_K.gain:1),e);gain=r.gain;pa.mentor=r.mentor}
    else{ /* l'ancien réglage (avant le 17/12), gardé pour comparer : PROG_K.on=false */
    gain=reste>0?Math.max(1,Math.min(5,Math.round(reste/4*U(.6,1.2)*g))):0;
    {const ph=philoDe(T);if(gain&&ph==='formation'&&p.age&&p.age<=22)gain=Math.round(gain*1.35+.3);else if(gain&&ph==='vitrine')gain=Math.max(1,Math.round(gain*.75))}
    if(gain&&p.trait==='vedette')gain=Math.round(gain*1.25+(R()<.25?1:0));
    if(gain&&p.race==='humain'&&R()<.5)gain++;
    if(gain&&p.mentore>0)gain=Math.round(gain*1.5+(R()<.5?1:0));
    if(gain&&loiAct()==='jeunes'&&p.age<23)gain*=2;
    gain=Math.min(gain,reste);
    pa=progresAge(T,p,gain,reste);gain=pa.gain}
    gain=gainPiece(T,p,gain); /* 19/12 : la Jambe droite pèse sur les deux meilleurs */
    if(gain>0&&estH(T)){const I=infraDe(T),nT=nivStade(T,'terrain');I.gain+=gain;if(nT)infraAjout(T,'terrain',gain*(1-1/TERRAIN_K[nT]))} /* 18/12 (étape 5) : la part du terrain d'entraînement */
    p[e]+=gain;p.gain={k:e,n:gain};if(prot)p.gain.prot=true;if(pa.mentor)p.gain.mentor=pa.mentor;
    if(estH(T)&&p[e]>=p.cap[e]){const n=conseilEntr(p);p.gain.max={de:e,vers:n};p.entr=n}
    if(e==='sp'&&p.race==='humain'){let n=0;STATS.forEach(k=>{if(p[k]<p.cap[k]&&R()<.35+p.sp/200){p[k]++;n++}});if(n)p.gain.tout=n}
  });
}
const STAT_POSTE={Cogneur:'f',Coureur:'v',Passeur:'t',Pilier:'f',Magicien:'t','Trois-quarts':'v'};
function iaEntrPour(p){const r=R();const k=r<.5?STAT_POSTE[p.poste]:r<.75?'sp':pick(STATS);return p[k]>=p.cap[k]?pick(STATS.filter(x=>p[x]<p.cap[x]).concat(['sp'])):k}
function iaEntrainement(T){const r=R();return r<.5?T.ia.focus:r<.75?'sp':pick(STATS)}

/* ---------- Préparation d'une journée : intentions adverses et rapport du stratège ---------- */
/* les matchs du jour vus depuis l'écran d'un ami en ligue : avant la 1re journée, c'est le match amical (S.amicalCal, posé par ligue-ui) ;
   le vrai calendrier n'est jamais modifié (bug du 08/12 : l'amical remplaçait la journée 1 dans le calendrier affiché) */
const calJour=S=>(S.enLigue&&S.amicalCal&&(S.jour||0)===0&&S.amicalDu!==S.saison)?S.amicalCal:S.calendrier[S.jour];
function prochainMatch(S,T){
  if(S.fini||S.phase!=='saison')return null;
  const id=T?T.id:0;
  {const J=jourCoupe(S);if(J){const adv=J.adv(id);return adv?{adv,dom:J.dom(id),coupe:J.tour}:null}} /* 27/12 : journée de coupe : l'adversaire du tour, ou personne (journée blanche) */
  const m=calJour(S).find(([h,a])=>h===id||a===id);const dom=m[0]===id;
  return{adv:S.teams[dom?m[1]:m[0]],dom};
}
function menaceDe(T){const{tit}=onzeDe(T);return tit.filter(p=>p.poste!=='Cogneur').sort((a,b)=>(b.v+2*b.t)-(a.v+2*a.t))[0]||tit[0]||null}
function conseilIdeal(S,adv,o,T){
  const moi=moiDe(S,T);const a=onzeDe(moi).tit,b=onzeDe(adv).tit;
  const pm=a.reduce((s,p)=>s+puissance(p),0),pa=b.reduce((s,p)=>s+puissance(p),0)||1;
  /* Labo 10/10 (tour 2) : le conseil suit les situations mesurées de chaque consigne */
  const frelesEux=b.filter(FRELE).length,dursEux=b.filter(DUR).length;
  /* 18/12 : plus de cycle (le stratège ne « contre » plus leur consigne) : il conseille selon les joueurs des deux équipes */
  if(dursEux>=3)return'normal';                         /* des durs à cuire ne s'impressionnent pas */
  if(frelesEux>=3||pm<pa*.9)return'brutal';             /* des frêles, ou un outsider qui doit bousculer */
  if(pm>pa*1.12)return'prudent';                        /* favori : ménager ses vedettes, fermer quand on mène */
  return'normal';                                       /* rien de particulier : l'équilibre */
}
/* ---------- Prêt d'urgence : quand il vous reste moins de 7 joueurs valides ---------- */
const PRIX_PRET=6,PRIME_SOLIDARITE=5;
/* 12/12 : un club en détresse (pas assez de joueurs valides) qui n'a pas de quoi payer le prêt d'urgence : la ligue paie */
const prixPretPour=(T,p)=>T.or<p.prix?0:p.prix;
function besoinPret(S,M){const moi=moiDe(S,M);return Math.max(0,Math.ceil(NB_TIT-places(moi.joueurs.filter(dispo))-EPS_PL))}
function offresPret(S,M){
  if(S.phase!=='saison'||S.fini)return[];
  const g=G(S,moiDe(S,M));
  const jp=S.jour+(jourCoupe(S)?.5:0);if(g.prets&&g.prets.jour===jp&&g.prets.saison===S.saison)return g.prets.liste;
  if(S.enLigue)return[]; /* 30/12 : en ligue, seul le serveur tire la liste : un joueur inventé par le téléphone n'existerait pas là-bas */
  let adv=null;try{adv=prochainMatch(S,M).adv}catch(e){}
  let clubs=clubsIA(S).filter(T=>T!==adv);const D=typeof divDe==='function'?divDe(S):{ia:[-4,-1],argent:1};
  /* en ligue, il peut ne rester aucun club de l'ordinateur : les prêtés viennent alors des clubs des tavernes */
  if(!clubs.length)clubs=CLUBS_IA.map((c,i)=>({court:c.court,nom:c.nom,couleur:c.couleur,arch:i}));
  const liste=POSTE_IDS.map(po=>{const T=pick(clubs);const p=nouveauJoueur(S,pick(archDe(T).races),Math.round((D.ia[0]+D.ia[1])/2)-3,{poste:po});
    p.pret={club:T.court,clubNom:T.nom,couleur:T.couleur};p.prix=Math.round(PRIX_PRET*(D.argent||1));p.sal=0;return p});
  g.prets={jour:jp,saison:S.saison,liste};return liste;
}
function emprunterJoueur(S,id,M){
  const moi=moiDe(S,M);const L=offresPret(S,moi);const p=L.find(x=>x.id===id);
  if(!p)return'Ce joueur n\'est plus disponible.';
  if(!besoinPret(S,moi))return'Vous avez déjà 7 joueurs valides : pas de prêt d\'urgence.';
  moi.or-=prixPretPour(moi,p);ceder(moi,p);p.titulaire=true;moi.joueurs.push(p);varierTetes(moi,p);G(S,moi).prets.liste=L.filter(x=>x!==p);
  return null;
}
function preparerJournee(S){const r=avecGraine(S,'preparerJournee',()=>preparerJournee0(S));try{murmureCasque(S)}catch(e){}return r} /* 19/12 : le crâne murmure (sans hasard) */
function preparerJournee0(S){
  const H=humains(S);
  S.opts={};H.forEach(T=>{G(S,T).rapport=null});
  if(S.fini||S.phase!=='saison')return;
  /* 27/12 : avant une journée de coupe, rien de ce qui arrive « chaque journée » (événements, vestiaire, président, renforts) : cela attend la journée de championnat */
  {const J=jourCoupe(S);if(J){H.forEach(T=>retoursConge(S,T));J.paires.forEach((id,i)=>{const T=equipeCoupe(S,id);if(!estH(T))S.opts[id]=id<100?optsIA(S,id,J.paires[i%2?i-1:i+1]):optsCoupe(T)});
    S.teams.forEach(T=>{if(!estH(T))T.iaEntr=iaEntrainement(T)});H.forEach(T=>{if(J.dans(T.id))preparerRapport(S,T)});return}}
  if(S.jour===0)H.forEach(T=>fixerObjectif(S,T));
  happeningsJournee(S);
  H.forEach(T=>{journeeVestiaire(S,T);tirerEvenement(S,T);essaisTaverne(S,T);tirerVestiaire(S,T);presidentInvestit(S,T)});
  if(S.multi&&S.jour>0&&S.jour%IA_FAIRPLAY.tous===0)renfortEteIA(S,1); /* Labo 10/10 (tour 2) : l'ordinateur recrute aussi en cours de saison */
  if(S.multi&&typeof livrerLegAmis==='function')livrerLegAmis(S);
  S.calendrier[S.jour].forEach(m=>m.forEach((id,i)=>{if(!estH(S.teams[id]))S.opts[id]=optsIA(S,id,m[1-i])}));
  try{annonceIA(S)}catch(e){} /* 28/12 : l'adversaire du solo parle à la presse */
  S.teams.forEach(T=>{if(!estH(T))T.iaEntr=iaEntrainement(T)});
  H.forEach(T=>preparerRapport(S,T));
}
/* ---------- LABO : le stratège qui enquête ----------
   Chaque match laisse une trace (S.hist) : la composition des deux équipes, leur consigne, leur plan, le score.
   Les entraîneurs de l'ordinateur ont des habitudes (T.coach) : un plan préféré selon le genre d'équipe d'en face,
   une fidélité à ces habitudes, la mémoire du match aller, et l'humeur du classement.
   Le stratège cherche les matchs de l'adversaire contre des équipes qui ressemblent à la vôtre, et en déduit ses choix.
   Plus il est bon, plus il fouille loin ; sa confiance vient de ce qu'il a trouvé, plafonnée par son niveau. */
const GENRES={Cogneur:'de cogneurs',Coureur:'de coureurs',Passeur:'de passeurs',equilibre:'classique'};
function profilClub(T){
  const tit=onzeDe(T).tit.filter(p=>!p.temp);const p=compterPostes(tit);
  const genre=p.Cogneur>=4?'Cogneur':p.Coureur>=3?'Coureur':p.Passeur>=2?'Passeur':'equilibre';
  const n={};tit.forEach(x=>{if(x.race!=='mastodonte')n[x.race]=(n[x.race]||0)+1});
  const race=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||null;
  return{genre,race,cog:p.Cogneur,cou:p.Coureur,pas:p.Passeur,pil:p.Pilier};
}
function ressemblance(a,b,fin){
  if(!a||!b)return .3;
  let s=a.genre===b.genre?1:.35;
  if(fin){s*=1-.08*(Math.abs(a.cog-b.cog)+Math.abs(a.cou-b.cou)+Math.abs(a.pas-b.pas))/2;if(a.race&&a.race===b.race)s+=.15}
  return Math.max(.05,s);
}
function coachDe(S,T){
  if(T.coach)return T.coach;
  const ia=T.ia||IA_NEUTRE;const cp=compterPostes(onzeDe(T).tit);
  const w={equilibre:1.5,sol:cp.Coureur>=2?2.5:.3,aerien:cp.Passeur>=1?2:.3,pressing:1.2,mur:cp.Cogneur>=3?2:1,contre:1.2};
  const cons=()=>{const r=R();return r<ia.brutal?'brutal':r<ia.brutal+ia.prudent?'prudent':'normal'};
  /* une habitude de fond, et une exception face à un genre d'équipe qu'il n'aime pas */
  const fond={t:wpick(TACTIQUE_IDS,k=>w[k]),c:cons()};const bete=pick(Object.keys(GENRES));
  const regles={};Object.keys(GENRES).forEach(g=>{regles[g]=g===bete?{t:pick(TACTIQUE_IDS.filter(k=>k!==fond.t)),c:pick(['prudent','normal','brutal'])}:Object.assign({},fond)});
  T.coach={fidele:U(.8,.95),regles,rancunier:R()<.5};
  return T.coach;
}
function rangActuel(S,T){const cl=S.teams.slice().sort((a,b)=>(b.pts||0)-(a.pts||0)||(b.bp-b.bc)-(a.bp-a.bc));return cl.indexOf(T)+1}
/* LABO : l'ordinateur sort parfois un schéma qu'il a découvert, et prévoit parfois un plan de mi-temps */
function optsIA(S,id,advId){const o=optsIA0(S,id,advId),T=S.teams[id];
  if(T&&T.strat&&T.strat.carnet.length){const m=(calJour(S)||[]).find(x=>x.includes(id));const P=onzeDe(T).tit.filter(p=>!p.temp);const L=schemasPossibles(T,P,{dom:m?m[0]===id:true});if(L.length&&R()<.7)o.tactique=wpick(L,k=>1+maitPct(T,k)/10)} /* 21/12 : l'ordinateur revient à ses signatures rodées */
  if(R()<.3)o.mt={mene:pick(['pressing','sol','aerien']),devant:'mur'};
  if(S.multi&&S.reglages&&S.reglages.iaFairplay){o.consigne='normal';o.ordres={};o.marque=null;o.fairplay=true;const rt=retardIA(S,T);if(rt>0)o.plan=1+Math.min(IA_FAIRPLAY.prepMax,rt*IA_FAIRPLAY.prep)} /* Labo 10/10 (t4) : battu trop souvent par les amis, l'entraîneur de l'ordinateur prépare mieux ses matchs (comme un stratège). ligue : clubs de l'ordinateur fair-play (Labo 10/10 tour 2 : consigne normale, mais ils retiennent leurs coups, voir IA_FAIRPLAY ; avant : prudent, qui les rendait inoffensifs ET battus d'avance) */
  return o}
/* 21/12 : contrer un plan avec ce qu'on maîtrise : parmi les plans de base qui le battent (pleine force), le plus rodé (à égalité : celui du tour, contreDe) */
function contreMaitrise(T,t){const d=contreDe(t);if(!MAITRISE_K.on||!TACTIQUES[t])return d;const L=['sol','contre','pressing','aerien','mur'].filter(c=>forceBat(c,t)>=1);
  return L.reduce((b,c)=>maitPct(T,c)>maitPct(T,b)+5?c:b,L.includes(d)?d:(L[0]||d))}
const IA_MALIN=[0,.65,.45,.25,0]; /* solo : par division (1 → 4), la part des matchs où l'ordinateur cherche à contrer votre dernier plan */
function optsIA0(S,id,advId){
  const T=S.teams[id];const ia=T.ia||IA_NEUTRE;const c=coachDe(S,T);
  if(advId===undefined){const m=(calJour(S)||[]).find(x=>x.includes(id));if(m)advId=m[0]===id?m[1]:m[0]}
  const A=advId!=null?S.teams[advId]:null;const g=A?profilClub(A).genre:'equilibre';
  let tac=c.regles[g].t,con=c.regles[g].c;
  /* le match aller : on garde ce qui a marché, on change ce qui a perdu */
  const aller=A&&(S.hist||[]).filter(h=>h.s===S.saison&&((h.d===id&&h.e===advId)||(h.e===id&&h.d===advId))).pop();
  if(aller){const k=aller.d===id?0:1;const gagne=aller.sc[k]>=aller.sc[1-k];
    if(gagne){tac=aller.o[k].t;con=aller.o[k].c}else if(c.rancunier){tac=contreMaitrise(T,aller.o[1-k].t);con='brutal'}}
  /* l'humeur du classement, en deuxième moitié de saison */
  if(S.jour>=S.calendrier.length/2){const r=rangActuel(S,T);if(r>S.teams.length/2&&R()<.6)con='brutal';else if(r===1&&R()<.6)tac='mur'}
  if(R()>c.fidele){tac=wpick(TACTIQUE_IDS,k=>1+maitPct(T,k)/20); /* 21/12 : même ses écarts penchent vers ce qu'il maîtrise */con=pick(['prudent','normal','brutal'])}
  /* l'ennemi juré joue dur contre vous et cherche à contrer votre dernier plan */
  if(!S.multi&&S.nemesis===id&&A&&estH(A)){con='brutal';const der=(S.hist||[]).filter(h=>h.d===A.id||h.e===A.id).pop();if(der)tac=contreMaitrise(T,der.o[der.d===A.id?0:1].t);return{consigne:con,pot:R()<ia.pot,marqueAuto:true,tactique:tac}}
  /* LABO : plus on monte, plus l'ordinateur est malin contre vous (et les cadors encore plus) */
  if(!S.multi&&A&&estH(A)){const malin=S.diff==='tranquille'?0:Math.max(S.diff==='coriace'?.35:0,IA_MALIN[S.div||4]+(T.cador?.15:0)+(S.diff==='coriace'?.1:0));
    if(malin>0&&R()<malin){const der=(S.hist||[]).filter(h=>h.d===A.id||h.e===A.id).pop();if(der)tac=contreMaitrise(T,der.o[der.d===A.id?0:1].t);
      const enjeu=S.jour>=S.calendrier.length-3||rangActuel(S,T)<=2;return{consigne:con,pot:R()<Math.max(ia.pot,enjeu?.5:0),marqueAuto:true,tactique:tac}}}
  return{consigne:con,pot:R()<ia.pot,marqueAuto:R()<.35,tactique:tac};
}
function noterMatch(S,res,prof,opts){
  S.hist=(S.hist||[]).filter(h=>h.s>=S.saison-1);
  S.hist.push({s:S.saison,j:S.jour,d:res.dom,e:res.ext,x:prof,o:opts.map(o=>({c:o.consigne,t:o.tactique||'equilibre',p:!!o.pot})),sc:res.score.slice()});
}
/* 27/12 (Juju) : LE STRATÈGE PAR NIVEAU, en solo et en ligue. Chaque niveau garde ce que donnent les précédents. Tout ce qui se montre du match à venir passe par là
   (rapport, terrain, orbites, barre « Vos chances », conseil du coach) : jamais plus que le niveau du stratège. Sans stratège : ni plan probable, ni verdict. */
const STRAT_DIT=['leur dernier plan joué','leur plan probable','qui ils visent d\'habitude, et lequel de vos joueurs est menacé','leurs habitudes face à une équipe comme la vôtre','le meilleur réglage complet contre eux (plan, consigne, qui viser, qui protéger), à suivre en un geste'];
const FOUILLE=['ne regarde que leur dernier match','étudie leurs trois derniers matchs','étudie toute leur saison','compare votre équipe à celles qu\'ils ont affrontées','compare votre équipe à celles qu\'ils ont affrontées, se souvient du match aller et lit le classement'];
function enquete(S,T,adv,n){
  const moi=profilClub(T);const tous=(S.hist||[]).filter(h=>h.d===adv.id||h.e===adv.id);
  let L=n<=2?tous.filter(h=>h.s===S.saison):tous;
  L=L.slice(-[1,3,99,99,99][n]);
  const votes={c:{},t:{},p:{}};let total=0;const traces=[];
  /* Labo 10/10 (t8) : retour à l'appli : le stratège lit les plans joués (ils sont publics après le match), amis compris */
  L.forEach(h=>{const k=h.d===adv.id?0:1;const face=h.x[1-k];const contreMoi=(k===0?h.e:h.d)===T.id;
    const age=(S.saison-h.s)*S.calendrier.length+(S.jour-h.j);
    let w=Math.pow(.93,age)*(n>=3?ressemblance(moi,face,true):1) /* 27/12 : comparer avec une équipe comme la vôtre, c'est le savoir d'un stratège Excellent (avant : dès Bon) */;if(contreMoi)w*=n>=4?3:1.5;
    const o=h.o[k];votes.c[o.c]=(votes.c[o.c]||0)+w;votes.t[o.t]=(votes.t[o.t]||0)+w;votes.p[o.p]=(votes.p[o.p]||0)+w;total+=w;
    traces.push({w,o,contreMoi,club:S.teams[k===0?h.e:h.d].court,genre:face.genre,j:h.j,s:h.s})});
  const top=v=>{const k=Object.keys(v).sort((a,b)=>v[b]-v[a])[0];return k===undefined?null:{k,part:v[k]/(total||1)}};
  let c=top(votes.c),t=top(votes.t),p=top(votes.p);
  /* le légendaire lit aussi le classement : en bas de tableau, on s'énerve */
  let humeur=null;
  if(n>=4&&S.jour>=S.calendrier.length/2&&rangActuel(S,adv)>S.teams.length/2){humeur='mal classés, ils risquent de durcir le jeu';if(!c||c.k!=='brutal')c={k:'brutal',part:Math.max(.5,c?c.part*.8:.5)}}
  /* le légendaire connaît le caractère de l'entraîneur : après l'aller, il garde ce qui a marché, ou il se venge */
  let allerTxt=null;
  if(n>=4){const al=tous.filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id)).pop();
    if(al){const k=al.d===adv.id?0:1;const gagne=al.sc[k]>=al.sc[1-k];const co=coachDe(S,adv);
      if(gagne){t={k:al.o[k].t,part:.9};c={k:al.o[k].c,part:.9};allerTxt='vainqueurs à l\'aller, ils referont la même chose'}
      else if(co.rancunier){t={k:contreDe(al.o[1-k].t),part:.85};c={k:'brutal',part:.85};allerTxt='battus à l\'aller, ils veulent leur revanche et contreront votre plan d\'alors'}}
    if(S.jour>=S.calendrier.length/2&&rangActuel(S,adv)===1&&!allerTxt){humeur='en tête, ils vont fermer le jeu';t={k:'mur',part:Math.max(.5,t?t.part:.5)}}}
  const cap=K.fiab[n+1];
  if(!c||!t){const ia=adv.ia||IA_NEUTRE;return{consigne:ia.brutal>ia.prudent?'brutal':ia.prudent>ia.brutal?'prudent':'normal',tactique:null,pot:null,conf:Math.round(cap*30)/100,traces:[],vide:true,humeur}}
  const couverture=allerTxt?1:Math.min(1,total/(n>=3?2.2:1.2));
  const conf=Math.min(cap,(.25+.75*(c.part+t.part)/2*couverture)*cap/.97*[1,1,1,.93,.9][n]);
  /* un stratège moyen lit mal ses notes : il se trompe parfois dans ses conclusions */
  if(R()<[.35,.25,.15,.07,0][n]){if(R()<.5)t={k:pick(TACTIQUE_IDS.filter(x=>x!==t.k)),part:t.part};else c={k:pick(['prudent','normal','brutal'].filter(x=>x!==c.k)),part:c.part}}
  traces.sort((a,b)=>b.w-a.w);
  const appuis=traces.filter(x=>x.o.t===t.k||x.o.c===c.k).slice(0,2);
  return{consigne:c.k,tactique:t.k,pot:p?p.k==='true':null,conf:Math.round(conf*100)/100,traces:allerTxt?[]:appuis,humeur:allerTxt||humeur,nb:L.length};
}
/* LABO : le stratège face aux schémas secrets et à la maîtrise adverse */
function lireSchema(S,T,adv,r,n){const t=r.tacPrediction;if(!t)return;
  const nm=maitrise(adv,t);if(nm>=2)r.conf=Math.min(K.fiab[n+1],Math.round((r.conf+.1)*100)/100); /* une stratégie maîtrisée se lit mieux */
  if(t==='equilibre'&&nm>=3)r.conf=Math.round(r.conf*.7*100)/100; /* signature « insondable » */
  r.maitAdv=nm>=3?3:null;
  /* (le faux plan de la Lecture du jeu n'existe plus) */
  if(!TACTIQUES[t].secret)return;
  const st=stratDe(T);
  if(!connaitTac(T,t)&&n>=3){st.vus.push(t);r.devine=true}
  if(!connaitTac(T,t)){r.inconnue=true;r.genre=TACTIQUES[t].genre;r.tacConseil=n>=2?contreDe(t):null;r.tacPrediction='?'}
}
function completerRapport(S,T,adv,r,n){const d=dernierPlanDe(S,adv);r.dernier=d;if(n===0){r.tacPrediction=d&&connaitTac(T,d.t)?d.t:d?'?':null;r.tacConseil=d&&connaitTac(T,d.t)?contreDe(d.t):null}
  if(n>=2)r.vises=visesHabituels(adv,T);if(n>=3)r.face=habitudesFace(S,adv,T)}
/* une sauvegarde d'avant le 27/12 : le rapport en cours est complété, sans rien retirer au sort */
function migrerRapport(S){try{if(!S||S.multi||S.phase!=='saison'||S.fini||!S.rapport||S.rapport.dernier!==undefined)return;const T=S.teams[0],n=niv(T,'strat'),pm=n>=0&&prochainMatch(S,T);if(pm&&pm.adv.id===S.rapport.adv){S.rapport.niv=n;completerRapport(S,T,pm.adv,S.rapport,n)}}catch(e){}}
/* leur dernier plan joué (public après le match) : {t, contre, sc:[eux, l'autre]} */
function dernierPlanDe(S,adv){const h=(S.hist||[]).filter(h=>h.d===adv.id||h.e===adv.id).pop();if(!h||!h.o)return null;const k=h.d===adv.id?0:1,V=S.teams[k?h.d:h.e];return TACTIQUES[h.o[k].t]?{t:h.o[k].t,contre:V?V.court:'?',sc:[h.sc[k],h.sc[1-k]]}:null}
/* CE QU'ON A VU D'EUX : après chaque match (coupe comprise), qui ils ont visé et marqué (les ordres se voient sur le terrain) et qui leurs coups visés ont touché.
   T.vus = VUS_MAX derniers matchs : {s,j,v:{poste:n},st:1 si leur meilleur joueur était visé,m:poste marqué}. Reste au serveur en ligue (vuePour) : seul le rapport d'un
   stratège au moins Bon en parle. Aucun tirage : les matchs ne changent pas. */
const VUS_MAX=8;
function noterVus(S,res,eqDe,coupe){if(!res||!res.vises)return;[res.dom,res.ext].forEach((id,i)=>{const T=eqDe(id);if(!T)return;const x={s:S.saison||1,j:(S.jour||0)+(coupe?.5:0),v:{}};
  const voir=(po,st)=>{if(po)x.v[po]=(x.v[po]||0)+1;if(st)x.st=1};
  res.vises[i].forEach(o=>{if(o.k==='marque')x.m=o.poste;voir(o.poste,o.star)});
  res.ev.forEach(e=>{if(e.c===i&&(e.vise||e.asn)&&e.vposte)voir(e.vposte,e.v===res.stars[1-i])});
  (T.vus=T.vus||[]).push(x);if(T.vus.length>VUS_MAX)T.vus=T.vus.slice(-VUS_MAX)})}
/* niveau Bon : qui ils visent d'habitude, et lequel de mes joueurs est le plus menacé. {n matchs vus, vise: matchs où ils ont visé quelqu'un, cible:'star'|poste|null, k, moi:id|null} */
function visesHabituels(adv,T){const L=(adv.vus||[]).slice(-VUS_MAX),n=L.length,A=L.filter(x=>x.st||Object.keys(x.v).length);const r={n,vise:A.length,cible:null,k:0,moi:null};if(!A.length)return r;
  const c={};let st=0;A.forEach(x=>{Object.keys(x.v).forEach(p=>{c[p]=(c[p]||0)+1});if(x.st)st++});const po=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];
  if(st*2>=A.length&&st>=(c[po]||0)*.7){r.cible='star';r.k=st}else if(po){r.cible=po;r.k=c[po]}
  const M=onzeDe(T).tit.filter(p=>!p.temp),rg=M.slice().sort((a,b)=>puissance(b)-puissance(a));if(!M.length)return r;
  const danger=p=>(c[p.poste]||0)/A.length+(p===rg[0]?st/A.length:0)+puissance(p)/2000;const m=M.slice().sort((a,b)=>danger(b)-danger(a))[0];if(danger(m)>=.3)r.moi=m.id;return r}
/* niveau Excellent : leurs habitudes face à une équipe comme la mienne (même genre). {genre, n, plan, kp, cons, kc, coach: ce que dit la réputation de leur entraîneur} */
function habitudesFace(S,adv,T){const g=profilClub(T).genre,L=(S.hist||[]).filter(h=>(h.d===adv.id||h.e===adv.id)&&h.x&&h.o).map(h=>{const k=h.d===adv.id?0:1;return{o:h.o[k],g:h.x[1-k]&&h.x[1-k].genre}}).filter(x=>x.g===g).slice(-8);
  const top=q=>{const c={};L.forEach(x=>{const k=x.o[q];c[k]=(c[k]||0)+1});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k?[k,c[k]]:[null,0]},[p,kp]=top('t'),[c,kc]=top('c');
  return{genre:g,n:L.length,plan:p,kp,cons:c,kc,coach:!estH(adv)&&adv.coach&&adv.coach.regles&&adv.coach.regles[g]?adv.coach.regles[g].t:null}}
/* niveau Légendaire : le meilleur réglage complet contre eux. Il rejoue le match avec ce que le stratège sait (jamais leurs choix secrets) : d'abord le plan, puis la consigne,
   puis qui viser et qui protéger (une mission par joueur). N = matchs rejoués par essai. {tactique, consigne, ordres, vise:{par,id}|null, garde:{par,id}|null, v} */
function conseilComplet(S,M,N){const moi=moiDe(S,M),pm=prochainMatch(S,moi);if(!pm||niv(moi,'strat')<4)return null;N=N||120;const adv=pm.adv,g=G(S,moi),r=g.rapport||{};
  const P=onzeDe(moi).tit.filter(p=>!p.temp),ctx={dom:pm.dom,S,adv},ok=k=>tacPermise(moi,k,P,ctx);
  const base={consigne:r.conseil||'normal',pot:!!g.choix.pot,prime:!!g.choix.prime,marque:null,marqueur:null,ordres:{}};
  const essai=c=>{const x=pronostic(S,Object.assign({},base,c),N,null,moi);return x?x.v+x.n/2-.015*x.bl:-1};
  const pred=r.tacPrediction&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null;
  const plans=TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret&&ok(k)).concat(schemasPossibles(moi,P,ctx).filter(k=>connaitTac(moi,k)&&ok(k))).sort((a,b)=>(pred?forceBat(b,pred)-forceBat(pred,b)-forceBat(a,pred)+forceBat(pred,a):0)+(maitPct(moi,b)-maitPct(moi,a))/200).slice(0,5);
  const cur=g.choix.tactique||'equilibre';if(ok(cur)&&!plans.includes(cur))plans.push(cur);
  let best=null;plans.forEach(k=>{const v=essai({tactique:k});if(!best||v>best.v)best={tactique:k,consigne:base.consigne,ordres:{},v}});if(!best)return null;
  ['prudent','normal','brutal'].filter(k=>k!==base.consigne).forEach(k=>{const v=essai({tactique:best.tactique,consigne:k});if(v>best.v+.01)best=Object.assign({},best,{consigne:k,v})});
  const eux=onzeDe(adv).tit.filter(p=>!p.temp),cible=eux.filter(p=>p.poste!=='Pilier').sort((a,b)=>puissance(b)-puissance(a))[0],asn=p=>p.race==='elfenoir'&&(p.sp||0)>=20;
  const tueurs=P.filter(p=>p.poste==='Cogneur'||asn(p)).sort((a,b)=>(asn(b)?b.sp*1.5:0)+b.f-(asn(a)?a.sp*1.5:0)-a.f),vis=tueurs[0]&&cible?{par:tueurs[0].id,id:cible.id}:null;
  const mv=(r.vises&&r.vises.moi&&P.find(p=>p.id===r.vises.moi))||null,ga=mv&&P.filter(p=>p.poste==='Cogneur'&&p.pv!=='quartier'&&p!==mv&&(!vis||p.id!==vis.par)).sort((a,b)=>b.f-a.f)[0],gar=ga?{par:ga.id,id:mv.id}:null;
  const O=(a,b)=>Object.assign({},a?{[a.par]:{k:'cible',id:a.id}}:{},b?{[b.par]:{k:'garde',id:b.id}}:{});
  [[vis,null],[null,gar],[vis,gar]].forEach(([a,b])=>{if(!a&&!b||(a&&b&&a.par===b.par))return;const v=essai({tactique:best.tactique,consigne:best.consigne,ordres:O(a,b)});if(v>best.v)best=Object.assign({},best,{ordres:O(a,b),vise:a,garde:b,v})});
  return best}
/* le rapport du stratège d'un club humain sur son prochain adversaire */
function preparerRapport(S,T){
  const g=G(S,T);
  const pm=prochainMatch(S,T);if(!pm){g.rapport=null;return} /* 27/12 : journée blanche */if(g.choix.marque&&!pm.adv.joueurs.some(p=>p.id===g.choix.marque))g.choix.marque=null;
  const n=niv(T,'strat');if(n<0)return;
  const adv=pm.adv,o=S.opts[adv.id];const E=enquete(S,T,adv,n);const menace=menaceDe(adv);
  const vrai=conseilIdeal(S,adv,{consigne:E.consigne},T);
  g.rapport={adv:adv.id,niv:n,conf:E.conf,fiable:o?o.consigne===E.consigne:null,conseil:vrai,prediction:E.consigne,pot:n>=1?E.pot:null,menace:menace?menace.id:null,
    humain:!o,tacPrediction:E.tactique,tacConseil:E.tactique?contreDe(E.tactique):null,traces:E.traces.map(x=>({c:x.o.c,t:x.o.t,moi:x.contreMoi,club:x.club,genre:x.genre,j:x.j,s:x.s})),humeur:E.humeur,vide:!!E.vide,nb:E.nb||0};
  /* 27/12 : par niveau. Médiocre : leur dernier plan, un fait, pas une prédiction */
  completerRapport(S,T,adv,g.rapport,n);
  /* LABO : le Marionnettiste devine toujours le plan d'un adversaire de l'ordinateur */
  if(o&&T.joueurs.some(p=>p.pv==='marionnette'&&dispo(p))){g.rapport.tacPrediction=o.tactique;g.rapport.tacConseil=contreDe(o.tactique);g.rapport.marionnette=true}
  /* 12/12 : le Marionnettiste d'en face brouille votre stratège : une fois sur deux, il annonce un faux plan (hasard à part : les matchs ne changent pas) */
  else if(adv.joueurs.some(p=>p.pv==='marionnette'&&dispo(p))&&g.rapport.tacPrediction&&g.rapport.tacPrediction!=='?'&&!(TACTIQUES[g.rapport.tacPrediction]||{}).secret){
    const r=hasardDe('mario',S.saison,S.jour,T.id,adv.id);if(r()<.5){const faux=TACTIQUE_IDS.filter(k=>k!==g.rapport.tacPrediction&&k!=='equilibre');const t=faux[Math.floor(r()*faux.length)];g.rapport.tacPrediction=t;g.rapport.tacConseil=contreDe(t)}}
  /* le stratège connaît son vestiaire : il signale les joueurs qui ne s'entendent avec personne (ceux qui refroidissent le vestiaire) */
  if(n>=1)g.rapport.froids=T.joueurs.filter(p=>!p.temp&&!p.mort&&p.h&&typeof p.h.k==='number'&&p.h.k<=40).sort((a,b)=>a.h.k-b.h.k).slice(0,n>=3?3:2).map(p=>p.id);
  /* 17/12 (étape 2) : la Feinte se déguise en Mur défensif aux yeux de l'éclaireur et du stratège */
  if(g.rapport.tacPrediction==='feinte'){g.rapport.tacPrediction='mur';g.rapport.tacConseil=contreDe('mur')}
  if(n>0||g.rapport.marionnette)lireSchema(S,T,adv,g.rapport,n);
}

/* ---------- Match ---------- */
const eff=(p,k)=>p[k]*(.8+.2*p.forme/100)*(p._marque||1)*(p._jour||1);
/* la place occupée pendant le match (sinon, le poste du joueur) */
const pj=p=>p._role||(p.poste===TQ?roleLibreTQ(p):p.poste); /* 17/12 : un trois-quarts joue le rôle qu'on lui a donné au coup d'envoi (_role) */
/* hors match (aucun rôle donné), un trois-quarts est compté à son meilleur poste de base */
function roleLibreTQ(p){let b='Coureur',bv=-1;POSTES_BASE.forEach(po=>{const v=notePoste(p,null,po);if(v>bv){bv=v;b=po}});return b}
function apport(p,place){
  const f=eff(p,'f'),v=eff(p,'v'),t=eff(p,'t');place=place||pj(p);
  if(place==='Cogneur')return{a:(v+t)/2*.55,d:(2*f+v)/3*1.2};
  if(place==='Coureur')return{a:(2*v+t)/3,d:(f+2*v)/3*.66};
  if(place==='Pilier')return{a:(v+t)/2*.35,d:(3*f+v)/4*1.05};
  if(place==='Magicien')return{a:(v+t)/2*.45,d:(f+v)/2*.35};
  return{a:(v+3*t)/4*.93,d:(f+v)/2*.67};
}
/* LABO : un joueur qui vient de changer de poste réapprend (−10 % pendant trois matchs) */
const apport0=apport;apport=function(p,place){if(p.poste===TQ&&(!place||place===TQ))place=pj(p);const r=apport0(p,place);
  let k=p.reapp>0?.9:1;if(p.poste===TQ&&POSTES_BASE.includes(place))k*=TROISQ_K.eff; /* 17/12 : le trois-quarts, presque un spécialiste */
  if(p.apprend>0)k*=1-RECONV.malus*p.apprend/RECONV.matchs; /* 17/12 : reconversion, −15 % qui fond match après match */
  return k===1?r:{a:r.a*k,d:r.d*k}};
/* qui joue où : on essaie toutes les répartitions des 7 places et on garde celle où l'équipe est la plus forte */
function placer(tit){
  /* à valeur presque égale, chacun reste à son poste : ce petit coup de pouce ne sert qu'à choisir les places, il ne change rien aux notes en match */
  const n=tit.length,val=tit.map(p=>{const o={};POSTE_IDS.forEach(po=>{const x=apport(p,po);o[po]=x.a+x.d+(po===p.poste?4:0)});return o});
  const libre={};PLACES.forEach(po=>{libre[po]=(libre[po]||0)+1});
  let best=-1,sol=[];const cur=[];
  (function aller(i,tot){
    if(i===n){if(tot>best+1e-9){best=tot;sol=cur.slice()}return}
    let pose=false;
    for(const po of POSTE_IDS){if(!libre[po])continue;pose=true;libre[po]--;cur[i]=po;aller(i+1,tot+val[i][po]);libre[po]++}
    if(!pose){cur[i]=tit[i].poste;aller(i+1,tot)}
  })(0,0);
  return sol;
}
/* la place prévue de chaque titulaire, pour l'afficher au vestiaire */
function placesPrevues(T){const{tit}=onzeDe(T);const sol=placer(tit);const out={};tit.forEach((p,i)=>{out[p.id]=sol[i]});return out}
/* ---------- Ce qui compte pour chaque poste (tiré directement des formules ci-dessus) ---------- */
const POIDS_POSTE={Cogneur:{f:.667,v:.608,t:.275},Coureur:{v:1.107,t:.333,f:.22},Passeur:{t:.75,v:.585,f:.335},Pilier:{f:.79,v:.44,t:.175},Magicien:{t:.5,v:.4,f:.2},'Trois-quarts':{f:.5,v:.5,t:.5}}; /* le trois-quarts : toutes ses notes comptent autant */
const ORDRE_POSTE={Cogneur:['f','v','t'],Coureur:['v','t','f'],Passeur:['t','v','f'],Pilier:['f','v','t'],Magicien:['t','v','f'],'Trois-quarts':['v','f','t']};
const rangStat=(p,k)=>{const w=POIDS_POSTE[p.poste],o=ORDRE_POSTE[p.poste];return!w[k]?4:w[k]>=w[o[0]]-.001?1:o.indexOf(k)+1}; /* 1 principale, 2 secondaire, 3 moins importante, 4 ne sert pas à ce poste */
function notePoste(p,vu,place){const w=POIDS_POSTE[place||p.poste],s=vu||p;let n=0,d=0;STATS.forEach(k=>{n+=w[k]*s[k];d+=w[k]});return Math.round(n/d)}
function conseilEntr(p){
  const w=POIDS_POSTE[p.poste];let best=null,sc=0;
  /* 18/12 : le conseil vise le plus gros progrès de NOTE AU POSTE par séance (poids × vitesse attendue : rendements décroissants près du plafond et en haut de l'échelle) */
  if(PROG_K.on){STATS.forEach(k=>{const reste=p.cap[k]-p[k];if(reste<=0)return;const v=w[k]*Math.min(1,reste/PROG_K.ref)*freinProg(p[k])*Math.min(1,reste/1.5);if(v>sc){sc=v;best=k}});
    if(best&&sc>=.6/8)return best}
  else STATS.forEach(k=>{const reste=p.cap[k]-p[k];const v=w[k]*Math.min(reste,8);if(reste>0&&v>sc){sc=v;best=k}});
  if(!PROG_K.on&&best&&sc>=.6)return best;
  if((p.sp||0)<(p.cap.sp||0))return 'sp';
  return best||'repos';
}
/* LABO (15/12) : l'entraînement en un seul choix. « conseil » : chaque joueur suit le conseil du coach (repos sous 55 de forme),
   recalculé à chaque journée ; « repos » : tout le monde se repose ; sinon (« libre ») : le choix de chaque joueur est gardé. */
const entrConseille=p=>p.forme<55?'repos':conseilEntr(p);
/* 25/12 (Juju) : LE PROGRAMME DE LA SEMAINE. Mode « prog » : un travail par POSTE (g.entrProg : {Cogneur:'f',…}) et UN protégé
   (g.entrProt : {id,k}) qui travaille ce qu'on lui choisit, progresse plus vite et se fatigue davantage (PROTEGE_K).
   Sous 55 de forme on se repose d'office, sauf le protégé (c'est le choix du coach). Une note au plafond : le conseil prend le relais. */
const PROTEGE_K={gain:1.5,fat:1.3};
const entrValide=(p,k)=>!ENTR[k]?conseilEntr(p):(k!=='repos'&&p[k]>=p.cap[k])?conseilEntr(p):k;
/* le travail qui sert le plus de joueurs du poste (pour démarrer un programme, et pour le point doré de l'écran) */
function conseilPoste(T,poste){const n={};T.joueurs.forEach(p=>{if(p.poste!==poste||p.temp||p.mort)return;const k=conseilEntr(p);if(k!=='repos')n[k]=(n[k]||0)+1});let b='f',m=0;Object.keys(n).forEach(k=>{if(n[k]>m){m=n[k];b=k}});return b}
function progDepart(T){const q={};POSTE_IDS.forEach(k=>{if(T.joueurs.some(p=>p.poste===k&&!p.temp&&!p.mort))q[k]=conseilPoste(T,k)});return q}
function entrSelonMode(S,T){const g0=G(S,T),m=g0.entrMode||'conseil'; /* un club d'avant le choix unique est en « Conseillé » */
  if(m==='prog'){const q=g0.entrProg||(g0.entrProg=progDepart(T));let pr=g0.entrProt;if(pr&&!T.joueurs.some(p=>p.id===pr.id&&!p.mort&&!p.temp)){delete g0.entrProt;pr=null}
    T.joueurs.forEach(p=>{if(p.temp||p.mort)return;const moi=!!(pr&&p.id===pr.id);if(moi)p.protege=true;else delete p.protege;
      p.entr=moi?entrValide(p,pr.k):p.forme<55?'repos':entrValide(p,q[p.poste]||conseilEntr(p))});return}
  if(m==='conseil'||m==='repos')T.joueurs.forEach(p=>{if(!p.temp&&!p.mort)p.entr=m==='repos'?'repos':entrConseille(p)});
  entrProteger(S,T)}
/* 25/12 (ateliers) : le protégé vit aussi hors du programme par poste (réglage par joueur, Barnabus décide) ; « tout au repos » le met au repos avec les autres,
   sans l'oublier. Sans protégé (g.entrProt absent), rien ne change. */
function entrProteger(S,T){const g0=G(S,T),m=g0.entrMode||'conseil';let pr=g0.entrProt;
  if(pr&&!T.joueurs.some(p=>p.id===pr.id&&!p.mort&&!p.temp)){delete g0.entrProt;pr=null}
  if(m==='repos'||(pr&&(!ENTR[pr.k]||pr.k==='repos')))pr=null;
  T.joueurs.forEach(p=>{if(pr&&p.id===pr.id&&!p.temp&&!p.mort){p.protege=true;p.entr=entrValide(p,pr.k)}else delete p.protege})}
function stagiaire(){return{id:-ri(1,1e6),nom:'un stagiaire',race:'humain',poste:'Coureur',f:40,v:40,t:40,forme:80,trait:'aucun',blesse:0,mort:false,temp:true,cicatrices:0,buts:0,victimes:0,matchs:0}}
function camp(T,opt,dom){
  const{tit,reste}=onzeDe(T);
  tit.concat(reste).forEach(p=>{p._jour=formeDuJour(p);if(p.levePied&&!EXPL_OFF&&_S&&p.levePied===_S.saison*100+_S.jour)p._jour*=.6;
    delete p._mutJ;if(p.pv==='metamorphose'&&!p.temp)p.mut=pick(['demon','tentacule','bouc','possede']);
    if((p.mut==='instable'||p.pv==='metamorphose')&&!p.temp){const d=(MUT_K.instMin+(MUT_K.instMax-MUT_K.instMin)*R())*(p.pv==='metamorphose'?1:Math.min(1.5,kMut(p)));p._mutJ=p.pv==='metamorphose'?1+d:R()<.5?1+d:1-d;p._jour*=p._mutJ}}); /* LABO (12/12) : le corps instable du Chaos */
  tit.concat(reste).forEach(p=>{delete p._role});{const ro=rolesTQ(tit,T);tit.forEach(p=>{if(ro[p.id])p._role=ro[p.id]})} /* 17/12 : le rôle des trois-quarts au coup d'envoi */
  let stag=0;while(places(tit)<NB_TIT-EPS_PL){const s=stagiaire();if(places(tit)>NB_TIT-1+EPS_PL){s.race='rat';s.nom='un raton stagiaire'}tit.push(s);stag++}
  /* LABO : un schéma secret n'est joué que s'il est découvert et que les titulaires le permettent */
  const P0=tit.filter(p=>!p.temp),ctx={dom,T};
  let tac=TACTIQUES[opt.tactique]?opt.tactique:'equilibre';
  if(TACTIQUES[tac].secret&&!tacPermise(T,tac,P0,ctx))tac='equilibre';
  const fx=TACTIQUES[tac].fx||{};
  let et=etatsDe(T,tit);
  if(fx.milice)et=et.filter(e=>!e.mal);if(fx.belier)et=et.filter(e=>e.id!=='bouchon');
  {const roi=tit.find(p=>p.pv==='roiRats'&&!p.temp);if(roi){const nr=tit.filter(p=>p.race==='rat'&&!p.temp&&p!==roi).length;if(nr)et=et.concat([{id:'roirats',nom:'La cour du Roi des Rats ('+nr+' sujets)',att:1+Math.min(.12,.012*nr),def:1+Math.min(.12,.012*nr)}])}} /* LABO (13/12) */
  if((T.serie||0)>=SERIE_FEU&&!opt.coupe)et=et.concat([{id:'feu',nom:'En feu ('+T.serie+' victoires de suite)',att:1.03,def:1.03}]);
  const m=k=>et.reduce((x,e)=>x*(e[k]||1),1);
  return{T,dom,bonus:opt.bonus||null,ordres:{},libres:[],pression:!!opt.pression,tactique:tac,tac0:tac,mt:opt.mt||null,coupe:!!opt.coupe,schOk:schemasPossibles(T,P0,ctx),schVus:SCHEMA_IDS.filter(k=>SCHEMAS[k].test(P0,ctx)),maitN:maitrise(T,tac),mait:maitPct(T,tac),mait0:maitPct(T,tac),tacMult:1,consigne:opt.consigne,pot:opt.pot,plan:opt.plan||1,discret:et.some(e=>e.discret),fam:(et.find(e=>e.fam)||{}).fam||null,famN:(et.find(e=>e.fam)||{}).style||0,poss:et.reduce((s,e)=>s+(e.poss||0),0)+(fxPilier(tit).poss||0),peur:fxPilier(tit).peur||0,antiplan:Math.max(0,...et.map(e=>e.antiplan||0)),marqueur:opt.marque?.97:1,terrain:tit,banc:reste,joue:new Set(tit),avertis:new Set(),score:0,stag,
    etats:et.map(e=>e.nom),etatsMal:et.filter(e=>e.mal).map(e=>e.nom),mAtt:m('att'),mDef:m('def'),mCast:m('cast'),depart:tit.map(p=>p.id).sort((a,b)=>a-b).join(','),
    st:{occ:0,tirs:0,coups:0,blInfl:0,blSubies:0,expuls:0,jaunes:0,aveugle:0,scandale:false,penalty:0,formeMoy:Math.round(tit.reduce((s,p)=>s+p.forme*placeDe(p),0)/NB_TIT),postes:compterPostes(tit)}};
}
const BAT={Cogneur:'Passeur',Passeur:'Coureur',Coureur:'Cogneur'},BAT_K={Cogneur:[1,.97],Coureur:[1.03,1.05],Passeur:[1.02,.95]};
/* rec (facultatif) : on note chaque multiplicateur par famille, pour l'explication d'après-match */
/* LABO : philosophie du club, choisie à l'intersaison (solo seulement) */
const PHILOS={formation:{nom:'Centre de formation',effet:'Les joueurs de 22 ans ou moins progressent 35 % plus vite.',prix:'Billetterie −15 %.'},
  vitrine:{nom:'La vitrine',effet:'Billetterie +20 % : le public vient voir les vedettes.',prix:'Les joueurs progressent 25 % moins vite.'},
  forteresse:{nom:'La forteresse',effet:'+4 % en attaque et en défense à domicile.',prix:'−4 % à l\'extérieur.'}};
function philoDe(T){return T&&_S&&!_S.multi&&estH(T)&&PHILOS[_S.philo]?_S.philo:null}
function notes(c,rec){
  const P=c.terrain,n=places(P);c._vpP=1;c._vpD=1;c._rod=null;if(!P.length)return{att:1,def:1,cast:1};
  const X=(k,ma,md)=>{if(rec){const r=rec[k]||(rec[k]={a:1,d:1});r.a*=ma;r.d*=md}};
  /* un pilier debout ouvre les côtés : ses coureurs attaquent mieux. Le deuxième pilier ne sert à rien de plus. */
  const pilier=P.some(p=>p.poste==='Pilier'&&!p.temp);
  let A=0,D=0,F=0,A0=0,D0=0,Am=0,Dm=0;P.forEach(p=>{const x=apport(p);const mm=mentalMult(p,c)*placeDe(p)*(p._intim||1);const pc=(pilier&&p.poste==='Coureur'?1.1:1)*(p._marqueur?MARQ_OFF:1)*(p.don==='pointe'&&p.forme>=80&&!p.temp?DONS_K.pointe:1);A+=x.a*mm*pc;D+=x.d*mm;F+=eff(p,'f')*({Pilier:1.9,Cogneur:1.4}[pj(p)]||.6)*(p.espece&&ESPECES[p.espece].fx.cast||1)*placeDe(p);
    if(rec){const sv=[p.forme,p._jour,p._marque];p._marque=1;const z=apport(p);p.forme=100;p._jour=1;const y=apport(p);p.forme=sv[0];p._jour=sv[1];p._marque=sv[2];A0+=y.a*mm*pc;D0+=y.d*mm;Am+=z.a*mm*pc;Dm+=z.d*mm}});
  if(rec){rec._talent={a:A0/NB_TIT*1.40,d:D0/NB_TIT};X('forme',Am/(A0||1),Dm/(D0||1));X('marque',A/(Am||1),D/(Dm||1))}
  const comp=n<NB_TIT?Math.pow(NB_TIT/n,.35):1;
  /* face à un Pack ou à un Bloc, l'avantage du plan de jeu fond */
  let plan=c.adv&&c.adv.antiplan&&c.plan>1?1+(c.plan-1)*(1-c.adv.antiplan):c.plan;
  if(plan>1&&((TACTIQUES[c.tactique]||{}).fx||{}).cerveaux)plan=1+2*(plan-1);
  let att=A/NB_TIT*1.40*comp*c.mAtt*plan*c.marqueur,def=D/NB_TIT*comp*c.mDef*plan;
  X('effectif',comp,comp);X('etats',c.mAtt,c.mDef);X('strat',plan,plan);X('marquage',c.marqueur,1);
  c._autoK=AUTO_K.on&&c.T?autoK(c.T,P):1;c._grp=AUTO_K.on&&c.T&&!EXPL_OFF?autoInfo(c.T,P).g:0; /* 21/12 : les automatismes des titulaires (AUTO_K), appliqués avec le rodage (plus bas) */
  const tc=TACTIQUES[c.tactique]||TACTIQUES.equilibre;const cp=compterPostes(P);const actif=(typeof tc.cond!=='function'||tc.cond(cp))&&!((c.planOff||0)>(c.phase||0));
  if(actif){let ta=tc.att||1,td=tc.def||1;const N=c.maitN||0,fx=tc.fx||{},ph=c.phase||0;
    /* LABO : la signature d'une tactique de base */
    if(N>=3){if(c.tactique==='mur')ta=.96;else if(c.tactique==='contre'){ta=1;td=1.05}else if(c.tactique==='sol'||c.tactique==='aerien')ta=1.07}
    /* LABO : les effets des schémas secrets */
    const dSc=c.adv?(c.score||0)-(c.adv.score||0):0,sn=c.sigN||0;
    if(fx.ballet)ta*=1+.02*(c.lectures||0);
    if(fx.belier)ta*=ph<=1?1.16:ph>=6?.88:1;
    if(fx.curee&&c.st){const v=Math.min(4,c.st.blInfl);ta*=1+(sn>=2?.08:.07)*v;td*=.97}
    if(fx.orchestre){ta*=1.005*(1+.04*Math.min(4,c.pdec||0)); /* t5 : 1,02 et +5 % → 1,005 et +4 % (57,9 % mesurés) */ /* Labo 10/10 tour 2 : 1,04 et +7 % par passe décisive → 1,02 et +5 % (58-59 % de victoires, hors cible) */if(!P.some(p=>pj(p)==='Passeur'))ta*=.85}
    if(fx.verrou&&c.adv){if(dSc>0||(dSc===0&&ph>=6&&sn>=2))ta*=VERROU_ATT;else td*=VERROU_DEF}
    if(fx.septieme){const b=Math.min(3,c.butsSept||0);ta*=1+(c.dom?1:.5)*(sn>=2?.05:.04)*b;if(sn>=3&&ph>=6&&dSc===-1)ta*=1.10}
    if(fx.commando)ta*=c.blitzFin!=null&&ph<=c.blitzFin?1.35:.97;
    if(fx.academie){if(ph<=1)td*=.97;if(ph>=(sn>=3?5:6))ta*=sn>=2?1.10:1.08}
    if(fx.lecture&&(c.luPh||99)<99&&!(ph>=c.luPh))ta*=.97; /* 18/12 (étape 7) : contre Équilibré ou Chaos, rien à lire, donc pas de malus de lecture (c'était la cause des liens des jokers trop forts contre elle) */
    if(fx.vieille){if(ph<=1)ta*=.95;if(ph>=6&&(dSc===0||dSc===-1||(sn>=3&&dSc===-2)))ta*=sn>=2?1.14:1.10}
    if(fx.cousins){ta*=1+.05*(c.cousN||0);if(c.chamaille&&ph<=1)ta*=.95}
    /* 17/12 (étape 2) : les six nouvelles signatures */
    if(fx.feinte){if(ph<4){ta*=SIG2_K.feinteAtt1;td*=sn>=3?SIG2_K.feinteDef3:SIG2_K.feinteDef1}else ta*=sn>=2?SIG2_K.feinteAtt2b:SIG2_K.feinteAtt2}
    if(fx.capitaine){if(c.bras&&c.bras.sorti){const k=sn>=3?SIG2_K.capSorti3:SIG2_K.capSorti;ta*=k;td*=k}else if(c.adv){const r=Math.min(3,Math.max(0,-dSc)),b=1+r*(sn>=2?SIG2_K.capBut2:SIG2_K.capBut);ta*=b;td*=b}}
    if(fx.banc){if(sn>=2){ta*=1.01;td*=1.01}if(sn>=3&&ph>=6)ta*=1.04}
    if(fx.bouclier&&sn>=3)ta*=.99/.98;
    if(VAR_K[c.tactique]&&VARIANTES_K.on){ta*=VAR_K[c.tactique];td*=VAR_K[c.tactique]} /* 21/12 : coup de pouce des variantes faibles */
    const ta0=ta,td0=td; /* 21/12 : le plan seul (verdict du plan) ; le RODAGE (exécutants, maîtrise hors contre, automatismes) est un facteur à part, borné (RODAGE_K) */
    let rA=1,rD=1;
    const mk=MAITRISE_K.on?(c.tactique==='lecture'?Math.max(1,horsContre(c.mait)):horsContre(c.mait)):1+.01*N; /* la Lecture : bonus de rodage oui, malus jamais (Juju) */rA*=mk;rD*=mk; /* 21/12 : la maîtrise hors contre, de −0,6 % à +0,6 % (avant : +1 % par niveau) */
    c._rod={a:rA,d:rD,mk,ex:Math.sqrt(rA*rD)/mk};
    if(EXE_K.on&&c.exe&&c.exe.e&&c.exe.k===c.tactique){const q=1+c.exe.e;att*=q;def*=q;X('executants',q,q)} /* 01/01 (Juju) : les hommes du plan, à part du collectif */
    att*=ta0;def*=td0;X('plan',ta0,td0);c._vpP=Math.sqrt(ta0*td0)}
  {const r=c._rod||{a:1,d:1,mk:1,ex:1},ak=c._autoK||1,ra=clamp(r.a*ak,RODAGE_K.min,RODAGE_K.max),rd=clamp(r.d*ak,RODAGE_K.min,RODAGE_K.max);att*=ra;def*=rd;X('rodage',ra,rd);c._rodD={mk:r.mk,ex:r.ex,au:ak,g:c._grp||0}}
  {const z=styleK(c);if(z){att*=z[0];def*=z[1];X('style',z[0],z[1])}} /* 21/12 : LE STYLE (spécialisations des plans, SPE_K) */ /* 21/12 : LE RODAGE = maîtrise hors contre × exécutants × automatismes, borné (RODAGE_K) */
  {const amp=c.tactique==='capitaine'&&actif?BRAS_K.varK[Math.min(2,Math.max(0,(c.sigN||1)-1))]:1,[ka,kd]=brasEffet(c,amp);if(ka!==1||kd!==1){att*=ka;def*=kd}X('capitaine',ka,kd)} /* 21/12 : le capitaine, COMPTÉ À PART du plafond du rodage ; la variante « Capitaine » l'amplifie */
  if(c.secrets&&c.secrets.includes('briscards')&&(c.phase||0)>=6){att*=1.08;def*=1.08;X('etats',1.08,1.08)}
  {const v=c.adv;if(v&&((TACTIQUES[v.tactique]||{}).fx||{}).verrou){const d=(v.score||0)-(c.score||0);if(d>0||(d===0&&(c.phase||0)>=6&&(v.sigN||0)>=2)){const k=(v.sigN||0)>=3?VERROU_K[1]:VERROU_K[0];att*=k;X('verrou',k,1)}}}
  {const v=c.adv;if(v&&v.tactique==='septieme'&&(v.butsSept||0)>0)c.possMoins=.008*Math.min(3,v.butsSept)*(v.dom?1:.5)}
  att*=c.tacMult;def*=c.tacMult;X('duel',c.tacMult,c.tacMult);c._vpD=c.tacMult; /* 18/12 : pour le verdict unique du plan (verdictsPlan) */
  if(c.effondre){att*=.93;def*=.93} /* le pilier est sorti : tout le monde recule */
  /* la particularité du mastodonte en jeu, et la peur que fait la gargouille d'en face */
  /* LABO : les styles se tiennent en respect, comme pierre-feuille-ciseaux.
     Les cogneurs attrapent les coureurs, les coureurs débordent les passeurs, les passeurs font tourner les cogneurs en bourrique. */
  if(c.fam&&c.adv&&c.adv.fam){if(BAT[c.fam]===c.adv.fam){const k=BAT_K[c.fam][c.famN-1];att*=k;def*=k;X('styles',k,k)}else if(BAT[c.adv.fam]===c.fam){const k=BAT_K[c.adv.fam][c.adv.famN-1];att/=k;def/=k;X('styles',1/k,1/k)}}
  const a1=att,d1=def;
  const fx=fxPilier(P);att*=(fx.att||1)*(fx.domAtt&&c.dom?fx.domAtt:1);def*=fx.def||1;if(c.adv&&c.adv.peur)att*=c.adv.peur;
  const nb=r=>Math.min(3,P.filter(p=>p.race===r).length);
  def*=1+PEUPLE_K.nain*nb('nain');att*=1+PEUPLE_K.orque*nb('orque');def*=1+PEUPLE_K.orque*nb('orque');{const hs=P.filter(p=>p.race==='humain'&&!p.temp).sort((a,b)=>(b.sp||0)-(a.sp||0)).slice(0,3).reduce((a,p)=>a+EQ_K.humBase+(p.sp||0)/SPE.humain,0);att*=1+hs;def*=1+hs}{const g=nb('gobelin'),e=nb('elfe');att*=(1+EQ_K.gobAtt*g)*(1+EQ_K.elfeAtt*e)*(1+EQ_K.nainAtt*nb('nain'));def*=(1+EQ_K.gobDef*g)*(1+EQ_K.elfeDef*e)}
  const nL=P.filter(p=>p.leg).length;if(nL){att*=1+.02*nL;def*=1+.02*nL} /* une légende inspire toute l'équipe */
  if(aPouvoir(P,'rempart'))def*=1.10;if(aPouvoir(P,'eclair'))att*=1.08;if(aPouvoir(P,'capitaine')){att*=1.05;def*=1.05}
  if(aPouvoir(P,'sangfroid')&&(c.phase||0)>=5)att*=1.15;if(c.adv&&aPouvoir(c.adv.terrain,'terreur'))att*=.93;
  /* LABO : pouvoirs des légendes des amis */
  if(aPouvoir(P,'delire')&&(c.outsider||(c.adv&&(c.score||0)<(c.adv.score||0)))){att*=LEG_K.delire;def*=LEG_K.delire}
  if(aPouvoir(P,'sang')&&c.tactique==='pressing')att*=LEG_K.sangAtt;
  if(aPouvoir(P,'folie'))att*=LEG_K.folieAtt;
  if(aPouvoir(P,'carapace')){def*=LEG_K.carapaceDef;att*=LEG_K.carapaceAtt}
  /* LABO : remise à niveau des pouvoirs du bas du classement (chacun dans son style) */
  {const B=LEG_B,ph=c.phase||0;
    if(aPouvoir(P,'esquive'))att*=B.esquive;                       /* on ne le rattrape pas, même ballon sous le bras */
    if(aPouvoir(P,'punk'))att*=B.punk;                             /* le spectacle galvanise */
    if(aPouvoir(P,'charmeur')){att*=B.charmeur;def*=B.charmeur}    /* l'arbitre penche un peu pour son équipe */
    if(aPouvoir(P,'idole'))att*=c.dom?B.idoleDom:B.idoleExt;      /* le public pousse */
    if(aPouvoir(P,'souffle')&&ph>=5)att*=B.souffle;                /* le second souffle */
    if(aPouvoir(P,'artificier'))att*=B.artificier;                 /* les explosions désorganisent */
    if(aPouvoir(P,'boucher'))def*=B.boucher;                       /* personne n'ose l'approcher */
    if(aPouvoir(P,'roc'))def*=B.roc;                               /* un roc en défense */
    if(aPouvoir(P,'sang')&&c.tactique!=='pressing'){def*=B.sang;att*=B.sangAtt2}    /* il harcèle quand même */
    if(aPouvoir(P,'quartier'))att*=B.quartier;
    if(aPouvoir(P,'ombre'))def*=B.ombre;
    if(aPouvoir(P,'marionnette')){att*=B.mario;def*=B.mario}}      /* les fils invisibles : chacun est à sa place */                           /* le danger rôde : l'adversaire n'ose plus s'avancer */                     /* la peur qu'il inspire */
  if(c.punk)att*=1+LEG_K.punkAtt*Math.min(2,c.punk);
  /* La Jambe : plus on s'acharne sur lui (adversaires sur le terrain qui le ciblent), plus son équipe en profite */
  if(c.adv){const J=P.find(p=>p.pv==='maitre'&&!p.temp);if(J){att*=LEG_K.maitreBase;def*=LEG_K.maitreBase;const n=c.adv.terrain.filter(q=>(c.adv.ordres[q.id]&&c.adv.ordres[q.id].k==='cible'&&c.adv.ordres[q.id].id===J.id)||((q.rancunes||[]).some(r=>r.sev==='serment'&&r.id===J.id&&rancuneActive(r)))).length;if(n)c.jambeCible=true;else{const s=Math.min(LEG_K.maitreSereinMax,J.serein||0);att*=(1+LEG_K.maitreSerein*s)*(1+LEG_K.maitreSereinAtt*s);def*=1+LEG_K.maitreSerein*s} /* la sérénité : laissé tranquille match après match, il brille de plus en plus */const k=(1+LEG_K.maitreAtt*n)*(1+LEG_K.maitreFeu*Math.min(c.feu||0,8));att*=k;def*=k}}
  /* 28/12 (audit) : en ligue, l'empilement des atouts (peuples, piliers, légendes) est dégressif : aucun atout n'est baissé, c'est leur somme qui plafonne. Ni le plan, ni la Lecture, ni le collectif n'y entrent. */
  if(_S&&_S.multi&&ATOUTS_K.on){const f=x=>x>ATOUTS_K.seuil?ATOUTS_K.seuil+(x-ATOUTS_K.seuil)*ATOUTS_K.pente:x;att=a1*f(att/a1);def=d1*f(def/d1)}
  X('atouts',att/a1,def/d1);
  if(c.dom){att*=1.05;def*=1.05;X('domicile',1.05,1.05)}
  /* LABO (15/12, axe rattrapage) : la cible dans le dos. Face au premier du classement, quand il a au moins CIBLE.ecart points d'avance (4 points, +5 %), on se sublime. */
  if(c.adv&&_S&&_S.phase==='saison'&&!c.coupe){const k=EXPL_OFF?(c._ck!==undefined?c._ck:(c._ck=cibleK(_S,c.T,c.adv.T))):cibleK(_S,c.T,c.adv.T);if(k>1){att*=k;def*=k;c.cible=true;c.cibleK=k;X('cible',k,k)}}
  /* LABO : la philosophie du club (solo) */
  {const ph=philoDe(c.T);if(ph==='forteresse'){const k=c.dom?1.04:.96;att*=k;def*=k;X('philo',k,k)}}
  /* Labo 10/10 (tour 4) : chaque consigne a ses situations. Prudent : on ferme la boutique quand on mène (et on contre-attaque), on esquive les brutes ; mais des durs à cuire (3 nains ou orques) enfoncent une défense qui recule.
     Brutal : la rage de celui qui est mené ; mais on se découvre. Normal : rien de spécial, le bon choix quand aucune de ces situations ne se présente. */
  /* 18/12 (MAJ inter saison 1-2, étape 8, décision de Juju) : les consignes ne se battent plus en pierre-feuille-ciseaux : aucun bonus « consigne contre consigne ».
     Ce sont des IDENTITÉS : Prudent (moins de coups reçus et donnés, défense, attaque timide, plus frais), Brutal (coups, blessures, cartons, rage quand on est mené,
     défense découverte, plus de fatigue ; l'adversaire hésite, quelle que soit sa consigne), Normal (équilibré : un peu plus de maîtrise du ballon, CONS_K.norm). */
  if(c.consigne==='normal'){const k=CONS_K.norm;att*=k;def*=k;X('consigne',k,k)}
  if(c.consigne==='prudent'){const mene=c.adv&&(c.score||0)>(c.adv.score||0),esq=1,durs=c.adv&&(c.adv.terrain||[]).filter(p=>!p.temp&&DUR(p)).length>=3?CONS_K.prudDurs:1;const ka=mene?CONS_K.prudAttMene:CONS_K.prudAtt,kd=CONS_K.prudDef*(mene?CONS_K.prudMene:1)*esq*durs;att*=ka;def*=kd;X('consigne',ka,kd)}
  if(c.consigne==='brutal'){const mene=c.adv&&(c.score||0)<(c.adv.score||0)?CONS_K.brutRage:1;att*=mene;def*=CONS_K.brutDef;X('consigne',mene,CONS_K.brutDef)}
  if(c.adv&&c.adv.consigne==='brutal'&&!c.T.joueurs.some(p=>p.pv==='maitre'&&!p.temp)){const k=intimDe(c);att*=k;X('consigne',k,1)} /* Labo 10/10 : on hésite face à des brutes (les frêles beaucoup, les durs à cuire pas du tout ; une équipe prudente garde ses distances) */
  const mal=1-.03*P.filter(p=>p.trait==='maladroit').length;att*=mal;X('atouts',mal,1);
  if(P.some(p=>p.don==='bulldozer'&&!p.temp)){att*=DONS_K.bull;X('atouts',DONS_K.bull,1)} /* LABO (15/12) : le pilier bulldozer */
  if(P.some(p=>p.pv==='gardecorps'&&!p.temp)){def*=SUPER_K.gardeDef;X('atouts',1,SUPER_K.gardeDef)} /* LABO (15/12) : le garde du corps rassure la défense */
  /* LABO : lois de la saison et artefact maudit */
  const L0=loiAct();
  /* 19/12 (Juju) : les pièces de Krom ne touchent plus au match (dons et malédictions hors du terrain : PIECES_K) */
  /* LABO : le tonneau de bière naine (bonus à usage unique) */
  if(c.bonus==='tonneau'){att*=1.12;def*=.94;X('bonus',1.12,.94)}
  /* LABO : les bonus se cumulent de façon dégressive au-delà de +35 % (seuil mesuré : 9 matchs sur 10 restent en dessous ; une équipe qui empile tout reste forte, sans devenir injouable) */
  {const a0=A/NB_TIT*1.40*comp,d0=D/NB_TIT*comp,cap=x=>x>CUMUL.seuil?CUMUL.seuil+(x-CUMUL.seuil)*CUMUL.pente:x;
    if(a0>0){const ka=att/a0;if(typeof CUMUL.mesure==='function')CUMUL.mesure(ka,'a');const ca=cap(ka);if(ca!==ka){att=a0*ca;X('cumul',ca/ka,1)}}
    if(d0>0){const kd=def/d0;if(typeof CUMUL.mesure==='function')CUMUL.mesure(kd,'d');const cd=cap(kd);if(cd!==kd){def=d0*cd;X('cumul',1,cd/kd)}}}
  if(c.tmp)for(const t of c.tmp)if(c.phase<t.j){att*=t.a||1;def*=t.d||1}
  const cast=F/NB_TIT*.976*comp*c.mCast*(RIV.cast[c.rival||0]||1)*(TACTIQUES[c.tactique].cast||1)*(c.tactique==='pressing'?PLAN_K.pressCast:1)*(L0==='sang'?1.25:1)*(aPouvoir(P,'sang')&&c.tactique==='pressing'?LEG_K.sangCast:1)*(aPouvoir(P,'punk')?LEG_K.punkCast:1)*(aPouvoir(P,'quartier')?LEG_K.quartierCast:1);
  if(rec)noterHorsForce(c,P,cast,X);
  return{att,def,cast};
}
/* 18/12 (bug signalé par Juju : la gazette annonçait 47 % de victoires au club du joueur pour 37 % réels, en solo).
   Plusieurs choses pèsent sur le match sans passer par l'attaque et la défense du coup d'envoi, et la gazette les oubliait :
   - les coups : ils coûtent des cartons et des ripostes, mais font très mal quand l'adversaire n'a pas de banc pour remplacer les blessés ;
   - la vraie valeur des consignes (brutale, prudente) au-delà de leur effet sur l'attaque et la défense ;
   - l'arbitre acheté (penalty, fautes oubliées) ;
   - la possession (Fanfare, piliers, meneur, chapardage…), qui s'ajoute directement à la part de ballon ;
   - les stagiaires alignés faute de joueurs valides (pire que leurs notes) ;
   - un plan de rechange prévu pour la mi-temps.
   L'ordinateur s'en sert davantage contre le joueur (consigne brutale, pot-de-vin, plan de mi-temps), et le club du joueur a souvent
   un banc plus court : sans eux, ses chances étaient surestimées. On les note pour l'explication d'après-match SEULEMENT (rien ne change
   dans le match) ; poids en « z » mesurés sur 77 000 matchs simulés en solo et en ligue (labo10/calibrage_gazette.md). */
const HORS_FORCE_K={coups:-.109,coupsBanc:.0864,brutal:.0335,prudent:.0255,pot:.0379,poss:.743,stag:-.0221,mt:.0106};
/* 23/12 (pronostics, labo10/pronostics.md) : le POUVOIR d'une légende agit surtout pendant le match (un but sauvé, un ballon chipé, un coup de folie),
   pas par l'attaque et la défense du coup d'envoi : la gazette n'en comptait presque rien. Mesure : chaque pouvoir donné à un titulaire de chaque club
   de la vraie ligue, mêmes matchs avec et sans (161 000 matchs, labo10/prono/pouvoirs.js) ; on ne garde que les écarts nets (plus de 2 points de chances).
   En « z », ajouté au facteur « atouts » de l'explication seulement : aucun match ne change. */
const POUVOIR_Z={delire:.042 /* mesuré .072 en duel ; ramené à .042 d'après la saison 2 simulée de la vraie ligue (jeu de réglage) : annoncé − réel du club porteur passait de −6,6 à +4,8 points */,millebras:.050,festin:.022,sangfroid:.021,loup:.020,filou:.017,souffle:.016,roublard:.015,chapardage:.013,metamorphose:.010,envol:.009,
  rempart:-.011,carapace:-.009,sang:-.0085,capitaine:-.0075};
/* 01/01/2027 : depuis que les atouts se tassent en ligue (ATOUTS_K), ce poids était trop fort : le club d'Hugo, favori, était annoncé à 75 % pour 68 réels (600 matchs rejoués 300 fois) */
const POUVOIR_Z_LIGUE={delire:.010};
/* et, quel que soit son pouvoir, une légende sur le terrain pèse un peu plus que ses notes (mesuré dans les trois contextes : +0,06 à +0,09 en logit) */
const LEGENDE_Z=.008;
function noterHorsForce(c,P,cast,X){const K=HORS_FORCE_K,Z=(k,z)=>{if(z)X(k,Math.exp(z),Math.exp(z))};
  const coups=(({prudent:.08,normal:.16,brutal:CONS_K.brutCoup}[c.consigne]||.16)*SPE.coup+(aPouvoir(P,'boucher')?.10:0))*(c.tactique==='cousins'?1+.06*(c.cousE||0):1)*(iaFairplay(c)?IA_FAIRPLAY.coups:1)*Math.pow(Math.max(cast,0)/45,.8);
  Z('rudesse',coups*(K.coups+K.coupsBanc*Math.max(0,2-((c.adv&&c.adv.banc)||[]).length)));
  Z('consigne',c.consigne==='brutal'?K.brutal:c.consigne==='prudent'?K.prudent:0);
  Z('arbitre',c.pot?K.pot:0);
  Z('possession',K.poss*((c.poss||0)+possPilier(P)+possAmis(P)-(c.possMoins||0)+(aPouvoir(P,'meneur')?.045:0)));
  Z('effectif',K.stag*(c.stag||0));
  Z('mitemps',c.mt&&Object.values(c.mt).some(t=>t&&TACTIQUES[t])?K.mt:0);
  {let zp=0;const vus={};P.forEach(p=>{if(p.temp)return;if(p.leg)zp+=LEGENDE_Z;if(p.pv&&POUVOIR_Z[p.pv]&&!vus[p.pv]){vus[p.pv]=1;zp+=p.pv==='delire'&&_S&&_S.multi?POUVOIR_Z_LIGUE.delire:POUVOIR_Z[p.pv]}});Z('atouts',zp)} /* 23/12 : les pouvoirs des légendes sur le terrain */
}
/* Labo 10/10 : réglages du cœur du match (bruit des duels, poids de la possession) */
const MATCH_K={bruit:.25,poss:3,comp:.6,seuil:1.04}; /* 21/12 (mesure, labo10/reglages_2112.md) : comp revenu à .6 (valeur de l'appli) ; l'essai .9 du 17/12 faisait passer les Guiboles premiers de 54 à 65 % en S2 de la vraie ligue, avec un peu plus de hasard */ /* Labo 10/10 tour 2 : bruit ±28 %, possession ×3 l'écart, tir comprimé (rapport^0,6, seuil 1,04) : les équipes très déséquilibrées (6 cogneurs…) marquent encore un peu ; 0–0 6,7 % → 2 %, raclées 16,6 % → 7 % */
const attTir=(att,def)=>def*Math.pow(att/def,MATCH_K.comp); /* avant : bruit ±45 %, possession ×1 */
/* Labo 10/10 : les consignes ont un effet net sur le match ET un prix lisible.
   Brutal : l'adversaire hésite (−intim en attaque), mais ça répond (riposte : ses charges sont plus fréquentes), plus de cartons, fatigue en plus.
   Prudent : on ferme et on se ménage (moins de fatigue, moins de coups reçus), mais on attaque moins. */
const CONS_K={norm:1.005,prudIntim:0,intim:.98,intimFrag:.045,intimDur:.03,intimMin:.88,intimMax:1.10,prudMene:1.28,prudAttMene:.96,prudEsquive:1.13,prudArb:3.5,brutCoup:.24,brutMult:1.25,riposte:1.2,fatBrutal:5,fatPrudent:-5,prudProt:.65,vuBrutal:.30,prudAtt:.91,prudDef:1.06,brutRage:1.12,brutDef:.925,prudDurs:.93};
/* Labo 10/10 (tour 2) : l'intimidation dépend de ceux qu'on veut intimider. Elfes, gobelins, halfelins et joueurs « en verre » hésitent ;
   nains et orques ne bronchent pas ; une équipe prudente, qui ne cherche pas le contact, hésite moitié moins. */
const FRELE=p=>p.race==='elfe'||p.race==='gobelin'||p.race==='halfelin'||p.trait==='verre',DUR=p=>p.race==='nain'||p.race==='orque';
/* Labo 10/10 (tour 2) : en ligue, l'ordinateur « fair-play » joue en consigne normale mais retient ses coups (charges ×0,45) : un adversaire honnête,
   pas une boucherie ni des points gratuits. Et chaque été, il se renforce (renfortEteIA) pour rester dans le coup face aux amis qui achètent. */
const IA_FAIRPLAY={coups:.45,ecartEte:{sparring:0,normal:-2},nbEte:3,tous:2,banc:9,memo:10,vise:.38,pente:60,prep:.012,prepMax:.08};
const iaFairplay=c=>!!(_S&&_S.multi&&_S.reglages&&_S.reglages.iaFairplay&&c&&c.T&&!estH(c.T));
/* Labo 10/10 (tour 4) : l'ordinateur regarde ses résultats contre les amis (ses IA_FAIRPLAY.memo derniers matchs, toutes saisons).
   Les amis gagnent en force par ce que la note des titulaires ne voit pas (légendes, encadrement, stade, entraînement, plans) :
   s'il gagne moins de IA_FAIRPLAY.vise, il vise plus haut au recrutement suivant (jusqu'à +10 points) ; s'il gagne trop, il lève le pied. */
function retardIA(S,T){const n=S.teams.length,haut=id=>rangDe(S,id)<=n/2; /* 18/12 (étape 8) : l'ordinateur ne se renforce que d'après ses matchs contre les amis de la 1re moitié du classement (il n'écrase plus les derniers) */
  const L=(S.hist||[]).filter(h=>{const adv=h.d===T.id?h.e:h.d;return(h.d===T.id||h.e===T.id)&&estH(S.teams[adv])&&haut(adv)&&h.sc}).slice(-IA_FAIRPLAY.memo);
  if(L.length<4)return 0;const v=L.filter(h=>{const k=h.d===T.id?0:1;return h.sc[k]>h.sc[1-k]}).length/L.length;
  return clamp(Math.round((IA_FAIRPLAY.vise-v)*IA_FAIRPLAY.pente),-4,10)}
function renfortEteIA(S,nb){if(!S.multi)return;nb=nb||IA_FAIRPLAY.nbEte;const H=S.teams.filter(estH),I=S.teams.filter(T=>!estH(T));if(!H.length||!I.length)return;
  const moyTit=T=>{const t=onzeDe(T).tit.filter(p=>!p.temp&&!p.mort);return t.length?t.reduce((x,p)=>x+notePoste(p),0)/t.length:0};
  const cible0=H.reduce((x,T)=>x+moyTit(T),0)/H.length-(S.reglages&&S.reglages.iaDouce?IA_FAIRPLAY.ecartEte.sparring:IA_FAIRPLAY.ecartEte.normal);
  I.forEach(T=>{const cible=cible0+retardIA(S,T),nbT=nb+(retardIA(S,T)>=3?1:0);for(let k=0;k<nbT&&moyTit(T)<cible;k++){const t=onzeDe(T).tit.filter(p=>!p.temp&&!p.mort&&!p.leg).sort((a,b)=>notePoste(a)-notePoste(b));const v=t[0];if(!v)break;
    let q=null;for(let b=0;b<=24;b+=2){q=nouveauJoueur(S,v.race,b,{poste:v.poste});if(notePoste(q)>=cible+2)break}
    if(!q||notePoste(q)<=notePoste(v))break;T.joueurs=T.joueurs.filter(x=>x!==v);T.joueurs.push(q);varierTetes(T,q);choisirTitulaires(T)}
    /* un banc pour souffler : jusqu'à IA_FAIRPLAY.banc joueurs valides (sinon la fatigue et les blessés l'achèvent en fin de saison) */
    for(let k=0;k<3&&T.joueurs.filter(p=>!p.mort&&!(p.blesse>0)).length<IA_FAIRPLAY.banc&&T.joueurs.filter(p=>!p.mort&&!p.pret&&!p.mercenaire&&!p.krom).reduce((x,p)=>x+(p.race==='rat'?.5:1),0)<=MAX_EFFECTIF-1;k++){const t=onzeDe(T).tit.filter(p=>!p.temp);const m=t.sort((a,b)=>notePoste(a)-notePoste(b))[0]||T.joueurs.find(p=>!p.mort);if(!m)break;
      let q=null;for(let b=0;b<=24;b+=2){q=nouveauJoueur(S,m.race,b,{poste:m.poste});if(notePoste(q)>=cible-2)break}q.titulaire=false;T.joueurs.push(q);varierTetes(T,q)}
    choisirTitulaires(T)});
}
function intimDe(c){const P=(c.terrain||[]).filter(p=>!p.temp);const k=clamp(CONS_K.intim-CONS_K.intimFrag*Math.min(3,P.filter(FRELE).length)+CONS_K.intimDur*Math.min(2,P.filter(DUR).length),CONS_K.intimMin,CONS_K.intimMax);return k} /* 18/12 : plus d'exception pour une équipe prudente (pas de consigne contre consigne) */
/* Labo 10/10 : l'identité des plans de base, visible dans le match.
   Contre : après une attaque adverse ratée, une chance de « contre éclair ». Sol : les coureurs marquent, mais prennent les coups.
   Pressing : le ballon se récupère haut (possession), au prix de fautes. Aérien : le passeur fait marquer (passes longues). Mur : peu de buts des deux côtés. */
/* 30/12 (Juju : « on a utilisé les deux plans, les deux doivent faire leurs effets ») : la fatigue d'un match se compte par MI-TEMPS, chacune avec le plan qui y a été joué
   (le sien et celui d'en face). Avant, seul le plan de la fin du match comptait. Sans changement à la pause, rien ne change. */
function fatigueMi(c,o,p,t,to){return((p.race==='nain'?FATIGUE.nain:FATIGUE.match)+(c.consigne==='brutal'?CONS_K.fatBrutal:c.consigne==='prudent'?CONS_K.fatPrudent:0)+(t==='pressing'&&!(maitrise(c.T,t)>=3)&&!aPouvoir([...c.joue],'sang')?8:0)+(t==='banc'?SIG2_K.bancFat:0)+(to==='pelote'?SIG2_K.peloteFat:0)+(t==='troupeau'?12:0)+(t==='commando'?16:0))*(t==='academie'?.5:1)}
const fatigueMatch=(c,o,p)=>(fatigueMi(c,o,p,c.tac0||c.tactique,o.tac0||o.tactique)+fatigueMi(c,o,p,c.tactique,o.tactique))/2;
const PLAN_K={eclair:.35,eclairK:1.05,solVise:1.6,solTir:2.2,murBloc:.2,aerPasse:.88,pressCarton:1.3,pressPoss:.008,pressCast:1.15};
const ATOUTS_K={on:true,seuil:1.08,pente:.3};
const CUMUL={seuil:1.35,pente:.5,mesure:null};
let EXPL_OFF=false;
/* LABO : réglages des pouvoirs des légendes des amis (équilibrés en simulation) */
const LEG_OMBRE=.17;
const LEG_B={esquive:1.04,punk:1.11,charmeur:1.03,idoleDom:1.05,idoleExt:1.02,souffle:1.10,artificier:1.04,boucher:1.04,roc:1.04,sang:1.07,sangAtt2:1.04,quartier:1.05,ombre:1.03,mario:1.03};
const LEG_K={memoireVu:1.04,memoireRancune:1.03,memoireBrutal:.98,memoireTrompe:2,delire:1.155,sangAtt:1.10,sangCast:1.2,folieAtt:1.15,foliePoss:.005,carapaceDef:1.16,carapaceAtt:1.025,carapaceInter:.25,punkAtt:.08,punkCast:1.3,punkCoup:2.09,quartierCast:1.12,quartierCoup:1.88,chapPoss:.015,chapReussite:.33,envolDef:.65,envolEsq:.25,maitreAtt:.03,maitreEsq:.5,maitreNul:1,maitreBase:1,maitrePoss:0,maitreSerein:.007,maitreSereinAtt:.003,maitreSereinMax:6,maitreFeu:.04,marioSwitch:.7};
const possAmis=P=>(aPouvoir(P,'chapardage')?LEG_K.chapPoss:0)+(aPouvoir(P,'maitre')?LEG_K.maitrePoss:0)-(aPouvoir(P,'folie')?LEG_K.foliePoss:0);
/* ---------- LABO (08/12) : les magiciens et leurs sorts ----------
   Un sort est un moment du match (raconté par la gazette) : sur le terrain, un sort à chaque mi-temps (2e et 6e temps forts) ;
   depuis le banc, un seul (au 4e), à 60 % de sa puissance, et l'arbitre peut le voir (1 fois sur 6, 1 sur 20 si l'arbitre est payé).
   Un sort rate et se retourne contre son camp : 11 % pour un jeune magicien, jusqu'à 3 % pour un vieux maître (potion gobeline : 20 %).
   Puissance : sa magie (la spécialité) et son âge (+2 % par an après 30 ans, au plus +40 %). */
const SORTS={humain:{nom:'Boule de feu'},orque:{nom:'Cri de guerre'},nain:{nom:'Rune de bouclier'},elfe:{nom:'Bourrasque'},elfenoir:{nom:'Malédiction'},gobelin:{nom:'Potion douteuse'},halfelin:{nom:'Tisane miracle'},rat:{nom:'Déferlante'}};
const SORT_K={banc:.6,terrain:2.4,arbitre:1/6,arbitrePaye:1/20,fiasco:.11,fiascoMin:.03,fiascoGob:.15};
const puissanceMage=p=>clamp(((p.sp||0)+20)/100*(1+clamp(((p.age||25)-30)*.02,0,.4))*(p.leg?1.25:1),.15,1.6);
const fiascoMage=p=>p.race==='gobelin'?SORT_K.fiascoGob:clamp(SORT_K.fiasco-(puissanceMage(p)-.5)*.12,SORT_K.fiascoMin,SORT_K.fiasco);
const sortDe=p=>p.pv==='archimage'?pick(['humain','elfe','nain']):SORTS[p.race]?p.race:'humain';
/* 27/12 (Juju : « les cogneurs devraient compter par leur défense, leur impact, les protections ; c'est jamais eux les joueurs du match ») : LA NOTE DU MATCH.
   En plus des buts, passes, occasions et sorties : coups détournés (garde du corps, pilier), adversaires sonnés, star adverse sortie, attaques repoussées
   (chacune partagée entre les défenseurs présents selon leur part dans la défense), star marquée restée muette, match sans but encaissé.
   Aucun tirage nouveau : les matchs ne changent pas. Réglé sur la vraie ligue (labo10/retours_2712/mesure_notes.js). */
const NOTE_K={sansFait:9,prot:1.3,protPil:.2,sonne:.85,sort:1.3,star:.8,rep:2.5,repBase:.36,marq:.8,zero:{Cogneur:1.1,Pilier:.7,x:.2},part:{Cogneur:1.25,Pilier:1.45,x:.8}};
function noteMatch(x,q){const Z=NOTE_K,def=q.place==='Cogneur'||q.place==='Pilier';
  return Z.prot*(x.prot||0)+Z.protPil*(x.protP||0)+Z.sonne*(x.sonne||0)+Z.sort*(x.sort||0)+Z.star*(x.star||0)+Z.rep*((x.rep||0)-Z.repBase)*(def?1:.5)+(x.marqOk?Z.marq:0)+(q.contre===0?(Z.zero[q.place]||Z.zero.x):0)}
function simMatch(S,TA,TB,opts){_S=S;
  const C=[camp(TA,opts[0],true),camp(TB,opts[1],false)];C[0].adv=C[1];C[1].adv=C[0];
  /* LABO : l'esprit de revanche de la Lanterne rouge, pour son premier match de la saison suivante contre le premier de la ligue */
  /* LABO : Barrigou, l'éléphant rose (pouvoir « memoire ») : mémoire d'éléphant, rancune, et les adversaires brutaux voient encore plus d'éléphants roses */
  C.forEach((c,i)=>{const e=c.terrain.find(p=>p.pv==='memoire'&&!p.temp);if(!e)return;const o=C[1-i];
    if(o.consigne==='brutal')c.peur=(c.peur||1)*LEG_K.memoireBrutal;
    const M=e.mem;if(!M||M.saison!==S.saison)return;
    if(M.vus.includes(o.T.id)){c.mAtt*=LEG_K.memoireVu;c.mDef*=LEG_K.memoireVu;c.etats=c.etats.concat(["Mémoire d'éléphant"])}
    if(M.rancune.includes(o.T.id)){c.mAtt*=LEG_K.memoireRancune;c.mDef*=LEG_K.memoireRancune;c.etats=c.etats.concat(["Rancune d'éléphant"])}});
  /* LABO : le magicien du match (le plus puissant sur le terrain, sinon le plus puissant du banc) */
  C.forEach(c=>{const dispo=p=>p.poste==='Magicien'&&!p.temp&&!p.mort&&!(p.blesse>0)&&!(p.suspendu>0);const best=L=>L.sort((a,b)=>puissanceMage(b)-puissanceMage(a))[0];
    const t=c.terrain.filter(dispo),b=c.T.joueurs.filter(p=>dispo(p)&&!p.reserve&&!c.terrain.includes(p));c.tmp=[];
    if(t.length){c.mage=best(t);c.mageBanc=false}else if(b.length){c.mage=best(b);c.mageBanc=true}});
  C.forEach((c,i)=>{if(revancheDue(S,c.T.id,C[1-i].T.id)){c.mAtt*=1.05;c.mDef*=1.05;c.etats=c.etats.concat(['Esprit de revanche'])}});
  /* LABO (13/12) : « Rien à perdre » : le dernier du classement qui affronte un club du podium joue libéré (+5 % en attaque) */
  /* 15/12 : Krom, divin. L'Offrande décide de son humeur ; le Jugement et la Résurrection jouent toujours */
  C.forEach((c,i)=>{const k=c.terrain.find(p=>p.krom&&!p.temp);if(!k)return;c.kromK=k;c.kromPaye=(c.T.or||0)>=KROM_K.offrande;
    if(c.kromPaye){c.mAtt*=KROM_K.dieu;c.mDef*=KROM_K.dieu;c.etats=c.etats.concat(['Le Dieu du Wood Bowl'])}else c.etats=c.etats.concat(['Krom boude'])});
  C.forEach((c,i)=>{const o=C[1-i];if(o.kromK&&o.kromPaye){c.mAtt*=KROM_K.effroi;c.poss-=KROM_K.poss;c.etats=c.etats.concat(['Effroi'])}});
  C.forEach(c=>{if(c.terrain.some(p=>p.pv==='avatar')){c.mAtt*=PACTE.att;c.etats=c.etats.concat(['Le Grand Dessein']);c.avatarPh=R()<PACTE.but?ri(2,8):-1}});
  C.forEach(c=>{if(S&&S._traitre&&S._traitre[c.T.id]){c.mAtt*=1.05;c.etats=c.etats.concat(['Coup de poignard'])}});
  C.forEach((c,i)=>{if(rienAPerdre(S,c.T,C[1-i].T)){c.mAtt*=1.05;c.etats=c.etats.concat(['Rien à perdre'])}});
  /* LABO : la rivalité entre les deux clubs (plus de coups) */
  {const rv=rivNiv(S,TA.id,TB.id);C[0].rival=C[1].rival=rv}
  /* LABO : les états secrets (passifs) et les effets d'avant-match des schémas */
  C.forEach((c,i)=>{const o=C[1-i],P0=c.terrain.filter(p=>!p.temp);
    c.secrets=SECRET_IDS.filter(k=>testSecret(k,c.T,P0,{S,dom:c.dom,adv:o.T,coupe:c.coupe}));
    c.secrets.forEach(k=>{const e=ETATS_SECRETS[k];c.mAtt*=e.att||1;c.mDef*=e.def||1;c.mCast*=e.cast||1;c.etats.push(e.nom)});
    c.poss+=TACTIQUES[c.tactique].poss||0;if(c.tactique==='pressing'||c.tactique==='banc')c.poss+=PLAN_K.pressPoss;if(c.tactique==='pelote')c.poss+=maitrise(c.T,'pelote')>=2?SIG2_K.pelotePoss2:SIG2_K.pelotePoss;
    if(speC(c).length){c.poss+=speP(c);if(aSpe(c,'metronome'))c.terrain.concat(c.banc).forEach(p=>{if(p._jour)p._jour=1+(p._jour-1)*SPE_N.metronome.jour})}}); /* 21/12 : les styles (possession, Métronome) */
  /* LABO : les signatures (palier, gestes du jour, effets d'avant-match) */
  const majSig=c=>{c.sigN=TACTIQUES[c.tactique]&&TACTIQUES[c.tactique].secret?sigNiv(c.T,c.tactique,c.terrain):0};
  const sig=[];/* moments des signatures, racontés dans la gazette */
  C.forEach((c,i)=>c.terrain.forEach(p=>{if(p.pv==='metamorphose')sig.push({m:1,c:i,k:'metamorphose',j:p.nom,v:MUTS[p.mut].nom});else if(p._mutJ)sig.push({m:1,c:i,k:p._mutJ>1?'instableHaut':'instableBas',j:p.nom})}));
  C.forEach((c,i)=>{majSig(c);const op=opts[i]||{},o=C[1-i],P0=c.terrain.filter(p=>!p.temp);c.sigVue=!!TACTIQUES[c.tactique].secret;
    if(c.tactique==='belier'){const id=op.charge;const t=(id&&o.terrain.find(q=>q.id===id))||o.terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a))[0];c.cibleCharge=t?t.id:null}
    /* 17/12 (étape 2) : le brassard (une légende Capitaine le prend d'office, sinon le plus ancien du club), la Catapulte (un lancer par mi-temps), la chorale du banc */
    poserBrassard(c); /* 21/12 : le brassard, pour tous les clubs (capitaine choisi, sinon vice-capitaine) */if(c.tactique==='capitaine'&&c.bras)sig.push({m:0,c:i,k:'capBrassard',j:c.bras.p.nom});
    if(c.tactique==='banc'&&c.banc.length)sig.push({m:0,c:i,k:'bancChante',n:c.banc.length});
    if(c.tactique==='pelote')sig.push({m:0,c:i,k:'pelote'});
    if(c.tactique==='cousins'){c.cousE=c.cousN=c.sigN>=3?1:0;c.chamaille=R()<1/6;if(c.chamaille)sig.push({m:0,c:i,k:'chamaille'})}
    if(c.tactique==='ombres'){let L=(op.contrats||[]).filter(id=>o.terrain.some(q=>q.id===id)||(o.banc||[]).some(q=>q.id===id));
      if(!L.length){const t=o.terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a));L=t.slice(0,2).map(q=>q.id)}c.contrats=L.slice(0,c.sigN>=2?2:1)}
    if(c.tactique==='nuee'){let g=(op.gadgets||[]).filter(x=>GADGETS[x]);if(!g.length)g=[pick(Object.keys(GADGETS))];c.gadgets=g.slice(0,c.sigN>=2?2:1);
      if(c.gadgets.includes('colle'))o.poss-=.04;if(c.gadgets.includes('filet'))c.filet=c.sigN>=3?.8:.5;if(c.gadgets.includes('fumigene'))c.douceX=2;if(c.gadgets.includes('bombe'))c.bombe=c.sigN>=3?.9:.7;
      sig.push({m:0,c:i,k:'gadgets',t:c.gadgets.map(x=>GADGETS[x].nom).join(' et ')})}
  });
  C.forEach((c,i)=>{const o=C[1-i],fx=TACTIQUES[c.tactique].fx||{};if(c.secrets.includes('chaudron'))o.mAtt*=.95;if(fx.troupeau)o.planOff=c.sigN>=2?3:2;if(fx.planOff)o.planOff=fx.planOff;if(fx.effroi)o.mAtt*=.96;});
  const fxDe=c=>TACTIQUES[c.tactique].fx||{};
  const ev=[],pre=[],perf={};
  const P=p=>{if(p.temp)return{};return perf[p.id]||(perf[p.id]={b:0,pd:0,occ:0,sort:0,cj:0,cr:0,bl:0,mort:0})};
  // marquages
  const marques=[];
  const starId=C.map(c=>{const t=c.terrain.filter(p=>!p.temp).sort((a,b)=>puissance(b)-puissance(a)||a.id-b.id)[0];return t?t.id:null}); /* 27/12 : le meilleur joueur de chaque équipe au coup d'envoi (note du match) */
  /* 29/12 (Juju) : LE RELAIS. La cible visée (ou marquée) n'est pas sur le terrain, au coup d'envoi ou en cours de match (réserve, banc, blessée, expulsée) :
     la mission passe au plus fort des leurs AU MÊME POSTE ; à défaut à celui qui l'a remplacé ; à défaut au plus fort de tous. Si la cible choisie entre en jeu, on revient sur elle.
     Vaut aussi pour PROTÉGER (le protégé sorti : son garde du corps passe à un coéquipier, même règle). La Jambe n'est pas à part (Juju : « les gens veulent cibler La Jambe ») ;
     seul Filou, qu'on ne peut pas viser, est sauté. Aucun tirage. */
  const posteDe=(o,id)=>{const p=o.terrain.concat(o.banc||[],o.T.joueurs).find(q=>q.id===id);return p?p.poste:null};
  const relaisDe=(o,id,ok)=>{const po=posteDe(o,id);if(!po||!RELAIS_K.on)return null;const L=o.terrain.filter(q=>!q.temp&&q.id!==id&&ok(q)).sort((a,b)=>puissance(b)-puissance(a)||a.id-b.id),meme=L.find(q=>q.poste===po);if(meme)return meme;
    let r=id,n=0;while(o.rempl&&o.rempl[r]!=null&&n++<12){r=o.rempl[r];const q=L.find(z=>z.id===r);if(q)return q}
    return L[0]||null};
  const visable=(o,q)=>!(o.tactique==='orchestre'&&o.sigN>=3&&q.poste==='Passeur'),marquable=(o,q)=>!(o.sigN>=3&&((o.tactique==='ballet'&&q.race==='elfe')||(o.tactique==='orchestre'&&q.poste==='Passeur')));
  const reports=[];
  const relayer=m=>RELAIS_K.on&&C.forEach((c,i)=>{Object.keys(c.ordres).forEach(id=>{const x=c.ordres[id];if(!x||x.de==null)return;const k0=x.k0||(x.k0=x.k),g=k0==='garde',o=g?c:C[1-i];
    const t=o.terrain.find(q=>q.id===x.de);let but=t?t.id:null;
    if(!t){const act=x.id!=null&&x.id!==x.de&&o.terrain.find(q=>q.id===x.id),q=act||relaisDe(o,x.de,g?z=>z.id!==+id:z=>visable(o,z)&&z.pv!=='filou');but=q?q.id:null;
      if(q&&!act){const p=c.terrain.find(z=>z.id===+id),w=o.terrain.concat(o.banc||[],[...o.joue],o.T.joueurs).find(z=>z.id===x.de);if(p&&w)reports.push({m,c:i,k:k0,par:p.nom,de:w.nom,a:q.nom,parti:o.joue.has(w)})}}
    x.id=but;x.k=but==null?'attente':k0})});
  /* ordres spéciaux : cibler un adversaire, ou protéger un coéquipier (garde du corps) */
  C.forEach((c,i)=>{const op=opts[i]||{},o=C[1-i];
    if(op.ordres)Object.entries(op.ordres).forEach(([id,x])=>{const p=c.terrain.find(q=>q.id===+id);if(!p||!x)return;
      if(x.k==='cible'&&posteDe(o,x.id)&&!o.terrain.some(q=>q.id===x.id&&!visable(o,q)))c.ordres[p.id]={k:'cible',id:x.id,de:x.id};/* 29/12 : absent du terrain, voir relayer() */
      if(x.k==='garde'&&p.poste==='Cogneur'&&p.pv!=='quartier'&&x.id!==p.id&&posteDe(c,x.id))c.ordres[p.id]={k:'garde',id:x.id,de:x.id}});
    else if(!estH(c.T)||op.ordresAuto){/* l'ordinateur donne parfois des ordres à ses cogneurs */
      const star=o.terrain.filter(q=>!q.temp&&q.poste!=='Pilier').sort((a,b)=>puissance(b)-puissance(a))[0],maStar=c.terrain.filter(q=>!q.temp&&q.poste!=='Cogneur').sort((a,b)=>puissance(b)-puissance(a))[0];
      c.terrain.filter(p=>!p.temp&&(p.poste==='Cogneur'||(p.race==='elfenoir'&&(p.sp||0)>=20))).forEach(p=>{const r=R();
        if(star&&r<.22)c.ordres[p.id]={k:'cible',id:star.id,de:star.id};else if(maStar&&p.poste==='Cogneur'&&p.pv!=='quartier'&&r<.36)c.ordres[p.id]={k:'garde',id:maStar.id,de:maStar.id}})}
    if(c.contrats&&c.contrats.length){let k=0;c.terrain.filter(p=>!p.temp&&(p.poste==='Cogneur'||p.race==='elfenoir')).forEach(p=>{if(!c.ordres[p.id]||c.ordres[p.id].k!=='garde'){{const v=c.contrats[k%c.contrats.length];c.ordres[p.id]={k:'cible',id:v,de:v}}k++}})}
  });
  relayer(0);
  /* attacher un marqueur m (camp i) à t ; w = celui qu'il devait suivre, si c'est un relais */
  const attacher=(i,m,t,mn,w)=>{const c=C[i],MR=MARQ_ROLE[pj(m)]||null,x=P(t);t._marque=Math.max(MARQ_K.min,1-(1-kk(c.T,'strat','marquage'))*MARQ_K.x*qualiteMarqueur(m)*(MR?MR.q:1));m._marqueur=1;m._mcible=t.id;if(MR)m._mrole=MR.r;
    if(w){sig.push({m:mn,c:i,k:'marqRelais',j:m.nom,v:t.nom,w:w.nom,deb:mn===0});reports.push({m:mn,c:i,k:'marque',par:m.nom,de:w.nom,a:t.nom,parti:mn>0})}else if(MR&&mn===0)sig.push({m:0,c:i,k:MR.r==='cogne'?'marqCogne':'marqColle',j:m.nom,v:t.nom});
    marques.push({c:i,id:t.id,nom:t.nom,par:m.id,parNom:m.nom,role:MR?MR.r:null,des:mn,b0:x.b||0,pd0:x.pd||0,occ0:x.occ||0,...(mn>0?{relais:mn}:{})})};
  C.forEach((c,i)=>{const o=1-i;let cible=null,prevu=null;const op=opts[i];
    if(op.marque){cible=C[o].terrain.find(p=>p.id===op.marque);if(!cible){cible=relaisDe(C[o],op.marque,q=>marquable(C[o],q));prevu=cible&&C[o].T.joueurs.find(q=>q.id===op.marque)||null}}
    else if(op.marqueAuto)cible=C[o].terrain.filter(p=>!p.temp).sort((a,b)=>puissance(b)-puissance(a))[0];
    if(cible&&!marquable(C[o],cible)){sig.push({m:0,c:o,k:'insaisissable',j:cible.nom});cible=null}
    if(cible){/* LABO (15/12) : « qui le marque ? ». L'efficacité dépend du marqueur (VIT pour suivre, FOR pour gêner) ; le marqueur ne pense plus qu'à ça : il n'attaque presque plus.
         Plus de coût forfaitaire : le prix du marquage, c'est le marqueur. Si le marqueur choisi n'est pas sur le terrain, ou si tous ont déjà un ordre, le marquage tombe. */
      const m=marqueurDe(c.terrain,op&&op.marqueur,c.ordres) /* 27/12 : une seule mission par joueur : le marqueur est pris parmi ceux qui n'ont pas d'ordre */;
      if(m){m._mde=op.marque||cible.id;attacher(i,m,cible,0,prevu)}}
    c.marqueur=1});
  /* LABO (15/12) : l'intimidant. Sa cible (ordre « cibler »), sinon la star adverse, perd une partie de ses moyens tout le match. */
  C.forEach((c,i)=>{const o=C[1-i];c.terrain.filter(p=>p.don==='intimidant'&&!p.temp).forEach(p=>{const oc=c.ordres[p.id];let t=oc&&oc.k==='cible'?o.terrain.find(q=>q.id===oc.id):null;
    if(!t||t._intim)t=o.terrain.filter(q=>!q.temp&&!q._intim).sort((a,b)=>puissance(b)-puissance(a))[0];if(t){t._intim=DONS_K.intim;sig.push({m:0,c:i,k:'intimide',j:p.nom,v:t.nom})}})});
  C.forEach((c,i)=>{if(!aSpe(c,'pressCible'))return;const t=C[1-i].terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a))[0];if(t){t._intim=(t._intim||1)*SPE_N.pressCible.star;c.speFx=c.speFx||{};c.speFx.pressCible=t.nom}}); /* 21/12 : Pressing ciblé (style) */
  /* LABO : le sorcier de passage (bonus à usage unique) foudroie le meilleur adversaire avant le coup d'envoi */
  C.forEach((c,i)=>{if(c.bonus!=='sorcier')return;const o=C[1-i];const zap=(cc,p)=>{cc.terrain=cc.terrain.filter(x=>x!==p);if(cc.banc.length){const r=cc.banc.shift();(cc.rempl=cc.rempl||{})[p.id]=r.id;if(r.poste===TQ)r._role=baseRole(pj(p));cc.terrain.push(r);cc.joue.add(r)}};
    const t=o.terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a))[0],x=R();
    if(t&&x<.6){zap(o,t);pre.push({k:'sorcier',c:i,v:t.nom})}else if(x<.9||!c.terrain.length)pre.push({k:'sorcierRate',c:i,v:t?t.nom:''});else{const p=pick(c.terrain.filter(q=>!q.temp))||c.terrain[0];zap(c,p);pre.push({k:'sorcierRetour',c:i,v:p.nom})}});
  C.forEach((c,i)=>{
    c.terrain.forEach(p=>{if(p.trait==='fetard'&&R()<.3){p.forme=clamp(p.forme-16,5,100);pre.push({k:'fetard',c:i,j:p.nom})}});
    if(c.pot&&R()<.12){c.pot=false;c.st.scandale=true;pre.push({k:'scandale',c:i})}
  });
  /* duel de plans de jeu */
  C.forEach((c,i)=>{c.exe=executants(c.T,c.tactique,c.terrain,C[1-i].terrain)}); /* 21/12 : les exécutants du plan */
  const duel=[0,0];
  /* LABO : le Marionnettiste corrige le plan à la volée, une fois sur trois */
  C.forEach((c,i)=>{const o=C[1-i];if(aPouvoir(c.terrain,'marionnette')&&!(TACTIQUES[c.tactique]||{}).secret&&!batT(c.tactique,o.tactique)&&R()<LEG_K.marioSwitch){c.tactique=contreDe(o.tactique);pre.push({k:'marionnette',c:i,j:c.terrain.find(p=>p.pv==='marionnette').nom})}});
  const coupAvance=()=>C.forEach((c,i)=>{const o=C[1-i];if(duel[i]&&c.tacMult>1&&aPouvoir(o.terrain,'maitre')){c.tacMult=1+(c.tacMult-1)/2;if(!o.coupAv){o.coupAv=1;ev.push({m:1,k:'coupAvance',c:1-i,j:o.terrain.find(p=>p.pv==='maitre').nom})}}}); /* La Jambe : l'adversaire qui le contre n'en tire que la moitié */
  /* LABO : le duel des plans, recalculé à chaque temps fort (le Ballet et la Lecture du jeu lisent l'adversaire en cours de match ; 17/12 : le Chaos suit le graphe, à demi-bonus) */
  /* la minute (en temps forts) où la Lecture de c perce le plan de o */
  const luDe=(c,o)=>{const chg=o.chgPh!=null?o.chgPh:-9;let l=Math.max((c.sigN||0)>=2?1:2,(c.sigN||0)>=3?-9:chg+2);if(o.terrain.some(p=>p.pv==='memoire'&&!p.temp))l+=LEG_K.memoireTrompe;return speC(c).length?luSpe(c,l):l}; /* 21/12 : Lecture éclair / patiente (style) */ /* « Ça trompe énormément » : 20 minutes de plus */
  const duelPh=ph=>{duel[0]=duel[1]=0;C.forEach(c=>{c.tacMult=1});
    C.forEach((c,i)=>{const o=C[1-i];c.kC=kContre(c.mait,o.mait)*exeContre(c,o);const f=forceBat(c.tactique,o.tactique);if(f){c.tacMult=1+(CONTRE_BONUS-1)*f*c.kC;duel[i]=f;if(speC(o).length){if(aSpe(o,'tempete'))c.tacMult=1+(c.tacMult-1)*SPE_N.tempete.contre;if(c.tactique==='chaos'&&aSpe(o,'contreLecture')){c.tacMult=1;duel[i]=0}}}}); /* 21/12 : Tempête, Contre-lecture (styles) */ /* 17/12 : les liens des jokers à demi-bonus (duel = force du lien) ; 21/12 : le contre selon la maîtrise des deux plans (kContre), plus de bonus pour contrer une signature « Parfaite » */
    C.forEach((c,i)=>{const o=C[1-i],chg=o.chgPh!=null?o.chgPh:-9;
      if(c.tactique==='ballet'&&TACTIQUES[o.tactique]&&!['equilibre','mur','chaos'].includes(o.tactique)){
        const lu=Math.max(1,chg+((c.sigN||0)>=2?.5:1));const k=ph>=lu?1:(ph>=1&&ph>=lu-.5?.5:0);
        if(k){c.tacMult=Math.max(c.tacMult,1+(CONTRE_BONUS-1)*k*BALLET_K*c.kC);duel[i]=1;const tag=o.tactique+'@'+chg;if(k===1&&c.luTag!==tag){c.luTag=tag;c.lectures=(c.lectures||0)+1;sig.push({m:ph*10+3,c:i,k:'balletLu',t:TACTIQUES[o.tactique].nom})}}}
      if(c.tactique==='lecture'){
        if(o.tactique==='equilibre'||o.tactique==='chaos'){c.luPh=99;return}
        c.luPh=luDe(c,o);
        /* Lecture contre Lecture : seul celui qui lit le premier en profite ; à égalité, les deux lectures s'annulent */
        if(o.tactique==='lecture'){const lo=luDe(o,c);if(c.luPh>=lo)return}
        if(ph>=c.luPh){const ret=!!duel[1-i];if(ret){o.tacMult=1;duel[1-i]=0}c.tacMult=Math.max(c.tacMult,1+(CONTRE_BONUS-1)*LECTURE_K*(speC(c).length?lecK(c):1));duel[i]=1; /* 21/12 (consigne ferme de Juju) : la Lecture du jeu n'est JAMAIS diminuée : sa lecture garde tout son bonus, quelle que soit la maîtrise */if(c.luFait!==chg){c.luFait=chg;sig.push({m:ph*10+3,c:i,k:'lecture',retourne:ret})}}}});
    coupAvance()};
  duelPh(0);const vpE=[duel[0],duel[1]],vpA=[{p:0,d:0,n:0,c:0,k:0,b:0},{p:0,d:0,n:0,c:0,k:0,b:0}]; /* 18/12 : le verdict unique du plan, sur tout le match */
  const rec0=EXPL_OFF?null:[{},{}];
  const n0=[notes(C[0],rec0&&rec0[0]),notes(C[1],rec0&&rec0[1])];
  C.forEach((c,i)=>{c.outsider=n0[i].att+n0[i].def<(n0[1-i].att+n0[1-i].def)*.97;c.chapPh=aPouvoir(c.terrain,'chapardage')?ri(0,7):9});
  const rapport=[n0[0].att/n0[1].def,n0[1].att/n0[0].def];
  const minutes=[];for(let i=0;i<8;i++)minutes.push(ri(i*10+1,i*10+10));
  const penaltyPhase=C.map(c=>c.pot&&R()<.35?ri(0,7):-1);
  C.forEach((c,i)=>{if(penaltyPhase[i]<0&&c.secrets.includes('silence')&&R()<.25)penaltyPhase[i]=ri(0,7)});
  C.forEach((c,i)=>{if(penaltyPhase[i]<0&&c.tactique==='pacte'&&c.sigN>=2&&R()<.5){penaltyPhase[i]=ri(0,7);sig.push({m:0,c:i,k:'penaltyOffert'})}});
  const sc=()=>[C[0].score,C[1].score];
  const blitzPoss=(c,ph)=>c.tactique==='commando'&&c.sigN>=3&&c.blitzFin!=null&&ph<=c.blitzFin?.03:0;
  const sortir=(c,p)=>{c.terrain=c.terrain.filter(x=>x!==p);c._sortRole=baseRole(pj(p));c._sorti=p.id;if(p.poste==='Pilier'&&!c.terrain.some(x=>x.poste==='Pilier'))c.effondre=true};
  const remplacer=c=>{if(c.banc.length){const r=c.banc.shift();if(c._sorti!=null)(c.rempl=c.rempl||{})[c._sorti]=r.id;if(r.poste===TQ)r._role=c._sortRole||roleLibreTQ(r); /* 17/12 : il prend le rôle du sortant */c.terrain.push(r);c.joue.add(r);return r.nom}return null};
  const rouge=(c,i,p,m,k,honte)=>{if(p.pv==='punk'&&!honte)c.punk=(c.punk||0)+1;c.st.expuls++;if(c.bras&&c.bras.p===p&&!c.bras.sorti){c.bras.sorti='rouge';sig.push({m,c:i,k:'capRouge',j:p.nom})} /* 21/12 : capitaine exclu */sortir(c,p);P(p).cr++;if(!p.temp){p.cr++;p.suspendu=1;p.frais2=true}ev.push({m,k,c:i,j:p.nom})};
  /* honte : un carton pris pour avoir raté La Jambe ne compte pas pour le Punk (on ne s'enflamme pas d'avoir frappé dans le vide) */
  const jaune=(c,i,p,m,honte)=>{
    {const adv=C[1-i];if(adv.tactique==='pacte'&&adv.sigN>=3&&!adv.pacteRouge){adv.pacteRouge=true;P(p).cj++;rouge(c,i,p,m,'rouge');sig.push({m,c:1-i,k:'pacteRouge',j:p.nom});return}}
    if(c.avertis.has(p)){P(p).cj++;rouge(c,i,p,m,'rouge2',honte);return}
    if(p.pv==='punk'&&!honte)c.punk=(c.punk||0)+1;c.avertis.add(p);c.st.jaunes++;P(p).cj++;const e={m,k:'jaune',c:i,j:p.nom};
    if(!p.temp){p.cj++;p.sj++;if(p.sj%3===0){p.suspendu=1;p.frais2=true;e.susp=true}}
    ev.push(e);
  };
  /* LABO (15/12) : le râleur conteste les jaunes de son équipe : parfois l'arbitre recule, parfois c'est lui qui prend le carton (en plus) */
  const raleur=(i,p,m)=>{const r=C[i].terrain.find(q=>q.trait==='raleur'&&!q.temp);if(!r||R()>=TRAITS_K.ralTente)return false;
    if(R()<TRAITS_K.ralAnnule){ev.push({m,k:'raleurAnnule',c:i,j:r.nom,v:p.nom});return true}
    if(r!==p){ev.push({m,k:'raleurJaune',c:i,j:r.nom,v:p.nom});jaune(C[i],i,r,m)}return false};
  const infliger=(h,o,fr,vi,sev,e)=>{
    e.vid=vi.id;
    if(vi.krom){e.sev=e.k='sonne';e.krom=true;return} /* Krom : déjà mort, rien ne l'abîme */
    if(sev==='mort'&&!vi.temp&&C[o].kromK&&C[o].kromK!==vi&&C[o].terrain.includes(C[o].kromK)){delete vi.mortInfo;const K=C[o].kromK;K.resus=(K.resus||0)+1; /* Résurrection (compte dans les stats de Krom) */
      if(SQUELETTES_PRETS&&vi.race!=='mortvivant'){ressusciter(_S,vi);sig.push({m:e.m,c:o,k:'kromResu',j:K.nom,v:vi.nom,squelette:true});e.sev=e.k='sonne';e.resu=true;return} /* il se relève, os et rage */
      sev=e.k='grave';sig.push({m:e.m,c:o,k:'kromResu',j:K.nom,v:vi.nom})}
    fr.victimes++;if(!fr.temp)fr.sv++;P(fr).sort++;P(vi).bl++;if(sev==='mort')P(vi).mort=1;C[h].st.blInfl++;C[o].st.blSubies++;
    if(!vi.temp){
      if(C[o].rune&&(sev==='grave'||sev==='mort')){sev='blesse';C[o].rune=false;e.rune=true} /* LABO : rune de bouclier */
      if(!C[o].loupCible&&[...C[o].joue].some(q=>q.pv==='loup'&&q!==vi)&&!fr.temp)C[o].loupCible=fr; /* LABO : l'esprit du loup d'Ourgha */
      /* LABO : Barnabus, joueur mythique — sous sa garde, une mort devient une blessure grave, une blessure grave une simple blessure ; lui-même ne tombe pas */
      if(vi.mythe==='barnabus'||[...C[o].joue].some(q=>q.mythe==='barnabus')){if(vi.mythe==='barnabus'||sev==='grave')sev='blesse';else if(sev==='mort')sev='grave';e.barnabus=true}
      if(vi.espece==='golem'&&sev!=='mort'&&R()<.4)sev='blesse';if(vi.espece==='cerf'&&sev==='blesse'&&R()<.3)sev='grave';
      if(sev==='blesse'){vi.blesse=ri(1,2)}
      else if(sev==='grave'){vi.blesse=ri(3,4);vi.cicatrices++;const k=pick(STATS);vi[k]=Math.max(10,vi[k]-ri(3,6));vi.cap[k]=Math.max(vi[k],vi.cap[k]-ri(2,5))}
      else vi.mort=true;
      if(vi.espece==='troll'&&vi.blesse>1)vi.blesse=Math.ceil(vi.blesse/2);
      vi.frais=true;e.n=vi.blesse;
    }else e.n=sev==='grave'?ri(3,4):ri(1,2);
    e.sev=sev;sortir(C[o],vi);e.r=remplacer(C[o]);
    if(C[o].bras&&C[o].bras.p===vi&&!C[o].bras.sorti){C[o].bras.sorti='blesse';sig.push({m:e.m,c:o,k:'capSorti',j:vi.nom})} /* 21/12 : le capitaine sort, l'équipe perd ses repères */
    /* LABO : les signatures qui prolongent les blessures, et les contrats des Ombres */
    if(C[h].tactique==='cousins'&&fr.race==='elfenoir'&&C[h].cousN<(C[h].sigN>=2?4:3)){C[h].cousN++;sig.push({m:e.m,c:h,k:'cousinsN',j:fr.nom})}
    if(C[h].contrats&&C[h].contrats.includes(vi.id)&&!(C[h].contratsOk||[]).includes(vi.id)){(C[h].contratsOk=C[h].contratsOk||[]).push(vi.id);if(!vi.temp&&sev!=='mort'){vi.blesse++;e.n=vi.blesse}sig.push({m:e.m,c:h,k:'contrat',j:vi.nom,mort:sev==='mort'})}
  };
  const butDe=(i,p,m,k,extra)=>{
    /* LABO : les signatures qui réagissent aux buts (riposte du Commando, stade du Septième Homme, surenchère des Cousins) */
    const apres=()=>{const c=C[i],o=C[1-i];
      if(o.tactique==='commando'){o.blitzFin=(o.phase||0)+(o.sigN>=2?2:1);sig.push({m,c:1-i,k:'riposte'})}
      if(c.tactique==='septieme'){c.butsSept=(c.butsSept||0)+1;if(c.butsSept<=3)sig.push({m,c:i,k:'septieme',n:c.butsSept})}
      if(c.tactique==='cousins'&&p.race==='elfe'&&c.cousE<(c.sigN>=2?4:3)){c.cousE++;sig.push({m,c:i,k:'cousinsE',j:p.nom})}
      if(o.tactique==='capitaine'&&o.bras&&!o.bras.sorti&&!o.capCri&&(o.score||0)<(c.score||0)){o.capCri=true;sig.push({m,c:1-i,k:'capCri',j:o.bras.p.nom})}};
    {const o=C[1-i];if(k==='but'){const used=o.tentUse||{},t=o.terrain.find(q=>!q.temp&&(q.mut==='tentacule'||q.pv==='millebras')&&(used[q.id]||0)<(q.pv==='millebras'?2:1));
      if(t&&R()<(t.pv==='millebras'?.3:MUT_K.tentacule*kMut(t))){used[t.id]=(used[t.id]||0)+1;o.tentUse=used;sig.push({m,c:1-i,k:'tentacule',j:t.nom,v:p.nom});ev.push({m,k:'occasion',c:i,j:p.nom});return}}} /* LABO (12/12) : les tentacules du Chaos */
    {const o=C[1-i];if(o.filet&&!o.filetPris){o.filetPris=true;if(R()<o.filet){sig.push({m,c:1-i,k:'filet',j:p.nom});ev.push({m,k:'occasion',c:i,j:p.nom});return}}}
    const c=C[i];c.score++;c.st.occ++;P(p).b++;if(!p.temp){p.buts++;p.sb++}
    const e=Object.assign({m,k,c:i,j:p.nom,poste:p.poste,s:sc()},extra||{});
    if(k==='but'){const pas=c.terrain.filter(x=>x!==p&&pj(x)==='Passeur'&&!x.temp);
      if(pas.length&&R()<(c.tactique==='aerien'?(c.maitN>=3?.95:PLAN_K.aerPasse):.6)){const q=wpick(pas,x=>x.t*(x._marqueur?MARQ_TIR:1));e.p=q.nom;P(q).pd++;q.pd++;q.spd++;c.pdec=(c.pdec||0)+1;if(c.tactique==='orchestre'&&c.sigN>=2&&c.pdec<=4)c.poss+=.012}}
    ev.push(e);apres();
  };
  relayer(0);
  for(let ph=0;ph<8;ph++){if(ph)relayer(ph*10);
    const m=minutes[ph];C[0].phase=C[1].phase=ph;
    if(ph===0||ph===4)C.forEach((c,i)=>{if(aSpe(c,'folie')){c.folieK=R()<.5?SPE_N.folie.bon:SPE_N.folie.mal;sig.push({m,c:i,k:'speFolie',bon:c.folieK>1})}}); /* 21/12 : Folie (style) : chaque mi-temps tire un bonus ou un malus */
    /* LABO : le supporter fou (bonus à usage unique) envahit le terrain dès qu'on mène en fin de match */
    {const k=ph>=6?C.findIndex((c,i)=>c.bonus==='supporter'&&!c.supFait&&c.score>C[1-i].score):-1;if(k>=0){C[k].supFait=true;ev.push({m,k:'supporter',c:k,sup:sc()});break}}
    /* LABO : les moments des signatures */
    C.forEach((c,i)=>{const o=C[1-i],oi=1-i;
      const frappe=(fr,k)=>{const vis=o.terrain.filter(q=>!q.temp&&q.pv!=='maitre');if(!vis.length||!fr)return;const vi=pickVictime(vis);const e={m,k:'blesse',c:i,j:fr.nom,fid:fr.id,v:vi.nom,vposte:vi.poste};infliger(i,oi,fr,vi,'blesse',e);ev.push(e);sig.push({m,c:i,k,j:fr.nom,v:vi.nom})};
      if(ph===0&&c.tactique==='troupeau'&&c.sigN>=3&&R()<1/3)frappe(c.terrain.find(p=>p.race==='mastodonte')||c.terrain[0],'troupeauCharge');
      if(ph===2)c.terrain.filter(p=>p.mut==='bouc'&&!p.temp).forEach(b=>{const vis=o.terrain.filter(q=>!q.temp&&q.pv!=='maitre');if(!vis.length)return;const vi=pick(vis); /* LABO (12/12) : tête de bouc */
        if(R()<MUT_K.boucBless*kMut(b)*(o.consigne==='prudent'?.7:1)*(vi.espece?.5:1)){const e={m,k:'blesse',c:i,j:b.nom,fid:b.id,v:vi.nom,vposte:vi.poste};infliger(i,oi,b,vi,'blesse',e);ev.push(e);sig.push({m,c:i,k:'bouc',j:b.nom,v:vi.nom})}
        else{o.tmp=o.tmp||[];o.tmp.push({j:ph+2,a:MUT_K.boucSonne,d:MUT_K.boucSonne});sig.push({m,c:i,k:'boucSonne',j:b.nom,v:vi.nom})}
        if(R()<MUT_K.boucCarton&&!c.pot)jaune(c,i,b,m)});
      if(ph===c.avatarPh){const a=c.terrain.find(p=>p.pv==='avatar');if(a){butDe(i,a,m,'but');sig.push({m,c:i,k:'avatarBut',j:a.nom})}}
      if(ph===3&&c.bombe&&!c.bombeFaite){c.bombeFaite=true;const g=c.terrain.find(p=>p.race==='gobelin')||c.terrain[0];if(R()<c.bombe)frappe(g,'bombe');else sig.push({m,c:i,k:'bombeRate',j:g&&g.nom})}
      if(ph===4&&c.tactique==='feinte'&&!((c.planOff||0)>ph))sig.push({m,c:i,k:'feinte'}); /* 17/12 : la Feinte tombe le masque à la pause */
      if(c.tactique==='chaos'&&R()<(aSpe(c,'chaosTotal')?SPE_N.chaosTotal.p:.2)){const cs=speC(c).length>0,pour=R()<(c.sigN>=3?.7:c.sigN>=2?.6:.5)+((c.score||0)<(o.score||0)?.15:0)+(cs&&aSpe(c,'chaosRuse')?SPE_N.chaosRuse.pour:0),/* l'arme de celui qui est mené */cible=pour?i:oi,autre=1-cible,x=R(),xb=cs?(aSpe(c,'chaosRuse')?SPE_N.chaosRuse.but:aSpe(c,'chaosBrutal')?SPE_N.chaosBrutal.but:.4):.4,xm=cs&&aSpe(c,'chaosBrutal')?SPE_N.chaosBrutal.melee:.7,tk=cs&&aSpe(c,'chaosTotal')?SPE_N.chaosTotal.tour:[1.06,.95];
        if(x<xb&&C[cible].terrain.length){const p=pick(C[cible].terrain);butDe(cible,p,m,'but');sig.push({m,c:i,k:'chaosBut',j:p.nom,pour})}
        else if(x<xm){const vis=C[autre].terrain.filter(q=>!q.temp&&q.pv!=='maitre'),fr=C[cible].terrain[0];if(vis.length&&fr){const vi=pick(vis);const e={m,k:'blesse',c:cible,j:fr.nom,fid:fr.id,v:vi.nom,vposte:vi.poste};infliger(cible,autre,fr,vi,'blesse',e);ev.push(e);sig.push({m,c:i,k:'chaosMelee',v:vi.nom,pour})}}
        else{C[cible].mAtt*=tk[0];C[autre].mAtt*=tk[1];sig.push({m,c:i,k:'chaosTour',pour})}}
      if(ph===2&&c.tactique==='belier'&&c.sigN>=2&&!c.belierFait&&(c.score||0)>(o.score||0)){c.belierFait=true;o.mAtt*=.93;o.mDef*=.93;sig.push({m,c:i,k:'belier'})}
      if(c.tactique==='curee'&&c.sigN>=2&&!c.peurFaite&&c.st.blInfl>=2&&o.consigne!=='prudent'){c.peurFaite=true;o.consigne='prudent';sig.push({m,c:i,k:'cureePeur'})}
      /* LABO (08/12) : les sorts des magiciens */
      if(c.mage&&!c.sortCoupe){const mg=c.mage,arch=mg.pv==='archimage',banc=c.mageBanc;
        const quand=banc&&!arch?ph===4:(ph===2||ph===6);
        if(quand&&(banc||c.terrain.includes(mg))){
          const k=banc&&!arch?SORT_K.banc:1,pw=puissanceMage(mg)*k*(banc?1:SORT_K.terrain),r=sortDe(mg),du=banc?2:3;
          const self=(vi,kk)=>{if(!vi)return;const e={m,k:'blesse',c:i,j:mg.nom,fid:mg.id,v:vi.nom,vposte:vi.poste,ami:true};infliger(i,i,mg,vi,'blesse',e);ev.push(e);sig.push({m,c:i,k:kk,j:mg.nom,v:vi.nom})};
          const coeq=()=>pick(c.terrain.filter(q=>!q.temp&&q!==mg))||null;
          if(banc&&!arch&&R()<(c.pot?SORT_K.arbitrePaye:SORT_K.arbitre)){c.tmp.push({j:ph+1,a:.97});sig.push({m,c:i,k:'sortArbitre',j:mg.nom});c.sortCoupe=true}
          else if(o.mage&&o.mage.pv==='archimage'&&mg.pv!=='archimage'&&!o.contreFait&&(o.mageBanc||o.terrain.includes(o.mage))){o.contreFait=true;sig.push({m,c:i,k:'sortContre',j:mg.nom,v:o.mage.nom})}
          else if(arch&&R()<.05){sig.push({m,c:i,k:'sortCrapaud',j:mg.nom});c.sortCoupe=true}
          else if(R()<fiascoMage(mg)){c.st.fiascos=(c.st.fiascos||0)+1;
            if(r==='humain'){if(!banc&&R()<.5)self(mg,'feuRate');else self(coeq(),'feuAmi')}
            else if(r==='orque'){const fr=c.terrain.find(q=>q.poste==='Cogneur'&&!q.temp)||mg;const vi=pick(c.terrain.filter(q=>q!==fr&&!q.temp));if(vi){const e={m,k:'blesse',c:i,j:fr.nom,fid:fr.id,v:vi.nom,vposte:vi.poste,ami:true};infliger(i,i,fr,vi,'blesse',e);ev.push(e)}sig.push({m,c:i,k:'rageFiasco',j:mg.nom,v:vi&&vi.nom,f:fr.nom})}
            else if(r==='nain'){c.tmp.push({j:ph+1,d:.95});sig.push({m,c:i,k:'runeFiasco',j:mg.nom})}
            else if(r==='elfe'){const t=wpick(o.terrain,q=>q.v+q.t);if(t&&R()<.3)butDe(oi,t,m,'but');sig.push({m,c:i,k:'ventFiasco',j:mg.nom,v:t&&t.nom})}
            else if(r==='elfenoir'){c.tmp.push({j:ph+2,a:.92,d:.92});sig.push({m,c:i,k:'maleFiasco',j:mg.nom})}
            else if(r==='gobelin'){self(mg,'potionBoum')}
            else if(r==='rat'){c.tmp.push({j:ph+1,a:.94});sig.push({m,c:i,k:'deferlanteFiasco',j:mg.nom})}
            else{c.tmp.push({j:ph+1,a:.95,d:.95});sig.push({m,c:i,k:'tisaneFiasco',j:mg.nom,v:(coeq()||mg).nom})}}
          else{
            if(r==='humain'){const vis=o.terrain.filter(q=>!q.temp&&q.pv!=='maitre');const vi=vis.length?pickVictime(vis):null;
              if(vi&&vi.race==='elfe'&&R()<(vi.sp||0)/SPE.esquive)sig.push({m,c:i,k:'feuEsquive',j:mg.nom,v:vi.nom});
              else if(vi&&R()<.45+.35*pw){const e={m,k:'blesse',c:i,j:mg.nom,fid:mg.id,v:vi.nom,vposte:vi.poste};infliger(i,oi,mg,vi,R()<.2*pw?'grave':'blesse',e);ev.push(e);o.tmp=o.tmp||[];o.tmp.push({j:ph+du,a:1-.06*pw,d:1-.06*pw});sig.push({m,c:i,k:'feu',j:mg.nom,v:vi.nom})}
              else sig.push({m,c:i,k:'feuRoussi',j:mg.nom,v:vi?vi.nom:''})}
            else if(r==='orque'){c.rage=ph+du;c.rageK=.6+.8*pw;c.tmp.push({j:ph+du,a:1+.12*pw});sig.push({m,c:i,k:'rage',j:mg.nom})}
            else if(r==='nain'){c.rune=true;c.tmp.push({j:ph+du,d:1+.16*pw});sig.push({m,c:i,k:'rune',j:mg.nom})}
            else if(r==='elfe'){const t=wpick(c.terrain.filter(q=>!q.temp),q=>Math.pow(q.v+q.t,2));if(t&&R()<.22+.2*pw)butDe(i,t,m,'but');else if(t){c.st.occ++;ev.push({m,k:'occasion',c:i,j:t.nom})}sig.push({m,c:i,k:'vent',j:mg.nom,v:t&&t.nom})}
            else if(r==='elfenoir'){const st=o.terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a))[0];o.tmp=o.tmp||[];o.tmp.push({j:ph+du,a:1-.1*pw,d:1-.1*pw});sig.push({m,c:i,k:'male',j:mg.nom,v:st?st.nom:''})}
            else if(r==='gobelin'){if(R()<.5){o.tmp=o.tmp||[];o.tmp.push({j:ph+du-1,a:1-.12*Math.max(pw,.6),d:1-.12*Math.max(pw,.6)});sig.push({m,c:i,k:'potionCrapaud',j:mg.nom,v:(pick(o.terrain)||{}).nom||''})}else{c.tmp.push({j:ph+du,a:1+.1*Math.max(pw,.6)});sig.push({m,c:i,k:'potionVite',j:mg.nom})}}
            else if(r==='rat'){const nr=c.terrain.filter(q=>q.race==='rat'&&!q.temp).length;c.tmp.push({j:ph+du,a:1+(.07+.01*Math.min(nr,8))*pw});sig.push({m,c:i,k:'deferlante',j:mg.nom,n:nr})} /* LABO (13/12) : la Déferlante, plus forte avec beaucoup de rats */
            else{const bl=c.T.joueurs.find(q=>q.frais&&q.blesse>0&&!q.mort&&!q.temp);if(bl&&R()<.5+.4*pw){bl.blesse=0;bl.tisane=true;sig.push({m,c:i,k:'tisane',j:mg.nom,v:bl.nom})}else{c.tmp.push({j:ph+du,a:1+.1*pw,d:1+.1*pw});sig.push({m,c:i,k:'tisaneForme',j:mg.nom})}}
          }
          if(banc&&!arch)c.sortCoupe=true;
        }}
      /* LABO (08/12) : Mère Tartine sert le goûter à la pause (sur le terrain ou depuis le banc) */
      if(ph===4&&!c.gouterFait){const mt=c.T.joueurs.find(q=>q.pv==='festin'&&!q.mort&&!(q.blesse>0)&&!(q.suspendu>0));if(mt){c.gouterFait=true;
        if(R()<.05){c.tmp.push({j:8,a:.97});sig.push({m,c:i,k:'gouterLourd',j:mt.nom})}else{c.terrain.forEach(q=>{q.forme=clamp((q.forme||70)+8,5,100)});c.tmp.push({j:8,a:1.03,d:1.03});sig.push({m,c:i,k:'gouter',j:mt.nom})}}}
      /* LABO (10/12) : le goûter des halfelins du banc (deux cuisiniers au plus), sans tirage au sort */
      if(ph===4&&!c.cuisineFaite){c.cuisineFaite=true;const cu=c.T.joueurs.filter(q=>q.race==='halfelin'&&!q.temp&&!q.mort&&!q.reserve&&!(q.blesse>0)&&!(q.suspendu>0)&&!c.terrain.includes(q)&&!c.joue.has(q)).sort((a,b)=>(b.sp||0)-(a.sp||0)).slice(0,2);
        if(cu.length){const k=cu.reduce((x,q)=>x*(1.02+.005*Math.min(3,Math.floor((q.sp||0)/25))),1);c.tmp.push({j:8,a:k,d:k});c.cuisineK=k;sig.push({m,c:i,k:'cuisine',j:cu.map(q=>q.nom).join(' et '),n:cu.length})}}
      /* LABO (08/12) : Filou file entre les jambes (une fois par mi-temps) */
      if(ph===1||ph===5){const fi=c.terrain.find(q=>q.pv==='filou');if(fi){if(R()<.05){const pil=o.terrain.find(q=>q.poste==='Pilier'||q.poste==='Cogneur');if(pil){const e={m,k:'blesse',c:oi,j:pil.nom,fid:pil.id,v:fi.nom,vposte:fi.poste};infliger(oi,i,pil,fi,'blesse',e);ev.push(e)}sig.push({m,c:i,k:'filouChute',j:fi.nom})}
        else if(R()<.26){butDe(i,fi,m,'but');sig.push({m,c:i,k:'filou',j:fi.nom})}}}
      /* LABO (08/12) : l'esprit du loup d'Ourgha (au premier blessé de son camp) */
      if(ph===5&&!c.loupCible&&!c.loupFait&&c.terrain.some(q=>q.pv==='loup')){const cb=o.terrain.filter(q=>!q.temp).sort((a,b)=>(b.v+b.t)-(a.v+a.t))[0];if(cb){c.loupCible=cb;c.loupChasse=true}}
      if(c.loupCible&&!c.loupFait){const ou=[...c.joue].find(q=>q.pv==='loup');c.loupFait=true;if(ou){
        if(R()<.05){const vi=pick(c.terrain.filter(q=>q!==ou&&!q.temp));if(vi){const e={m,k:'blesse',c:i,j:ou.nom,fid:ou.id,v:vi.nom,vposte:vi.poste,ami:true};infliger(i,i,ou,vi,'blesse',e);ev.push(e)}sig.push({m,c:i,k:'loupAmi',j:ou.nom,v:vi&&vi.nom})}
        else{const fr=c.loupCible;if(o.terrain.includes(fr)&&R()<.6){const e={m,k:'blesse',c:i,j:ou.nom,fid:ou.id,v:fr.nom,vposte:fr.poste};infliger(i,oi,ou,fr,'blesse',e);ev.push(e)}c.tmp.push({j:8,a:1.08});sig.push({m,c:i,k:c.loupChasse?'loupChasse':'loup',j:ou.nom,v:fr.nom})}}}
    });
    /* (l'ancien Ballet qui changeait de plan à la 60e minute est remplacé par la lecture continue, voir duelPh) */
    /* LABO : La Jambe ne change plus le plan à la pause (il écraserait une signature) : il a désormais « toujours un coup d'avance » sur le pierre-feuille-ciseaux (voir plus haut) */
    if(ph===4){let chg=false;
      C.forEach((c,i)=>{const o=C[1-i];let t=null,qui='miTemps';
        if(c.mt){const d=(c.score||0)-(o.score||0);t=c.mt[d>0?'devant':d<0?'mene':'egal']||null;if(t&&(t===c.tactique||!TACTIQUES[t]||(TACTIQUES[t].secret&&!c.schOk.includes(t))))t=null}
        if(t){c.tactique=t;c.mtT=t;c.maitN=maitrise(c.T,t);c.mait=maitPct(c.T,t);c.exe=executants(c.T,t,c.terrain,C[1-i].terrain);c.chgPh=4;majSig(c);chg=true;ev.push({m:m-1,k:qui,c:i,t,secret:!!TACTIQUES[t].secret,nt:TACTIQUES[t].nom})}});
    }
    if(ph===4)C.forEach((c,i)=>{if(!aSpe(c,'relais')||c.relaisFait||!c.banc.length)return;const t=c.terrain.filter(p=>!p.temp&&p.poste!=='Pilier').sort((a,b)=>(a.forme||70)-(b.forme||70))[0];if(!t)return;
      const k=c.banc.findIndex(p=>pj(p)===pj(t)),r=c.banc.splice(k>=0?k:0,1)[0];c.terrain=c.terrain.filter(x=>x!==t);if(r.poste===TQ)r._role=baseRole(pj(t));c.terrain.push(r);c.joue.add(r);c.relaisFait=true;c._fusee=0;ev.push({m:m-1,k:'relais',c:i,j:r.nom,v:t.nom})}); /* 21/12 : Relais (style) */
    duelPh(ph);
    /* 27/12 (note du match) : une attaque repoussée se partage entre les défenseurs présents */
    const repousser=c=>{const L=c.terrain.map(p=>[p,Math.max(0,apport(p).d)*(NOTE_K.part[pj(p)]||NOTE_K.part.x)]),t=L.reduce((s,z)=>s+z[1],0);c.st.repoussees=(c.st.repoussees||0)+1;if(t)L.forEach(([p,w])=>{const x=P(p);x.rep=(x.rep||0)+w/t})};
    const N=[notes(C[0]),notes(C[1])];C.forEach((c,i)=>{if(c._spe&&c._spe.length||(C[1-i]._spe&&C[1-i]._spe.length)){const z=styleK(c);c._stZ=(c._stZ||0)+(z?.5*(Math.log(z[0])+Math.log(z[1])):0);c._stN=(c._stN||0)+1}const a=vpA[i];a.p+=Math.log(c._vpP||1);a.d+=Math.log(c._vpD||1);a.n++;if(duel[i]>0){a.c+=duel[i];a.k++;a.b+=Math.max(0,(c.tacMult||1)-1)} /* 31/12 (Juju) : b = le bonus de contre RÉELLEMENT joué (maîtrise du moment, demi-lien, La Jambe) */});
    const pA=clamp(.5+((N[0].att+N[0].def)/(N[0].att+N[0].def+N[1].att+N[1].def)-.5)*MATCH_K.poss+(aPouvoir(C[0].terrain,'meneur')?.045:0)-(aPouvoir(C[1].terrain,'meneur')?.045:0)+C[0].poss-C[1].poss-(C[0].possMoins||0)+(C[1].possMoins||0)+possAmis(C[0].terrain)-possAmis(C[1].terrain)+possPilier(C[0].terrain)-possPilier(C[1].terrain)+blitzPoss(C[0],ph)-blitzPoss(C[1],ph),.05,.95);
    const a=R()<pA?0:1,d=1-a;
    const murBloque=(C[d].tactique==='mur'&&!((C[d].planOff||0)>ph)&&R()<PLAN_K.murBloc*(aSpe(C[a],'mainFerme')?SPE_N.mainFerme.inter:1))||(aSpe(C[d],'anticipation')&&R()<SPE_N.anticipation.p); /* 21/12 : Main ferme, Anticipation (styles) */ /* Labo 10/10 : le mur repousse l'attaque avant le tir */
    const pelotePerd=!murBloque&&C[a].tactique==='pelote'&&!((C[a].planOff||0)>ph)&&R()<(C[a].sigN>=3?SIG2_K.pelotePerd3:SIG2_K.pelotePerd); /* 17/12 : la Pelote tricote, et oublie parfois de tirer */
    if(pelotePerd)C[a].st.pelote=(C[a].st.pelote||0)+1;
    if(murBloque){C[d].st.blocs=(C[d].st.blocs||0)+1;repousser(C[d])}
    const spA=C[a].terrain.length&&!murBloque&&!pelotePerd&&speC(C[a]).length?speAttaque(C[a],a,ph,m):null; /* 21/12 : Coup de poker, Finition (styles) */
    if(spA&&spA.poker){sig.push({m,c:a,k:spA.but?'pokerBut':'pokerRate',j:spA.j});if(spA.but)butDe(a,spA.but,m,'but',{poker:true})}
    if(C[a].terrain.length&&!murBloque&&!pelotePerd&&!spA){
      const chance=C[a].terrain.some(p=>p.trait==='chanceux')?1.04:1;
      /* 17/12 (étape 2) : la Catapulte. Une fois par mi-temps, à sa première attaque, le cogneur lance le coureur par-dessus la défense (qui ne compte plus qu'en partie) */
      let cat=null;{const c=C[a],mi=ph<4?0:1;if(c.tactique==='catapulte'&&!((c.planOff||0)>ph)&&!(c.catFait||(c.catFait=[0,0]))[mi]){const cg=c.terrain.filter(p=>p.poste==='Cogneur'&&!p.temp).sort((x,y)=>y.f-x.f)[0],cr=c.terrain.filter(p=>p.poste==='Coureur').sort((x,y)=>y.v-x.v)[0];
        if(cg&&cr){c.catFait[mi]=1;cat={cg,cr,k:1-(c.sigN>=2?SIG2_K.catIgn2:SIG2_K.catIgn)}}}}
      const dk=cat?cat.k:1,bA=MATCH_K.bruit*speBruit(C[a],true),bD=MATCH_K.bruit*speBruit(C[d]),xa=attTir(N[a].att,N[d].def*dk)*U(1-bA,1+bA)*chance*(((C[a].score||0)-(C[d].score||0)>=LEVE.ecart)?LEVE.k:1),xd=N[d].def*dk*U(1-bD,1+bD); /* LABO (15/12) : qui mène de 2 buts lève un peu le pied */
      const tireur=cat?cat.cr:wpick(C[a].terrain,p=>(p._marqueur?MARQ_TIR:1)*Math.pow((p.v+2*p.t)/3,2)*({Coureur:3,Passeur:1.4,Cogneur:.45,Pilier:.25,Magicien:.3}[pj(p)])*(p.trait==='chanceux'?1.3:1)*(C[a].tactique==='sol'?(pj(p)==='Coureur'?PLAN_K.solTir:.6):1)*(p._marque?p._marque*p._marque:1)*(p.pv==='finisseur'?1.8:p.don==='finition'?1.35:1));
      C[a].st.tirs++;const sc0=C[a].score;
      let xd2=xd;if(tireur.pv==='envol'&&!C[a].envol){C[a].envol=true;xd2=xd*LEG_K.envolDef}
      if(xa>xd2*(tireur.pv==='finisseur'?1.05:tireur.don==='finition'?1.12:MATCH_K.seuil)*(aSpe(C[a],'finition')?SPE_N.finition.seuil:1)*(tireur.poste==='Coureur'&&C[a].terrain.some(p=>p.don==='millimetre'&&!p.temp&&p!==tireur)?DONS_K.milli:1))butDe(a,tireur,m,'but');
      else if(xa>xd2*.95){C[a].st.occ++;P(tireur).occ++;ev.push({m,k:'occasion',c:a,j:tireur.nom})}
      else if(C[a].score===sc0)repousser(C[d]);
      if(cat){const c=C[a],cr=cat.cr,cg=cat.cg;sig.push({m,c:a,k:c.score>sc0?'catapulteBut':'catapulteRate',j:cg.nom,v:cr.nom});
        if(c.terrain.includes(cr)&&R()<(c.sigN>=3?SIG2_K.catMal3:SIG2_K.catMal)){if(R()<.5||cr.temp){cr.forme=clamp((cr.forme||70)-12,5,100);sig.push({m,c:a,k:'catapulteSonne',j:cg.nom,v:cr.nom})}
          else{const e={m,k:'blesse',c:a,j:cg.nom,fid:cg.id,v:cr.nom,vposte:cr.poste,ami:true};infliger(a,a,cg,cr,'blesse',e);ev.push(e);sig.push({m,c:a,k:'catapulteBlesse',j:cg.nom,v:cr.nom})}}}
      /* Labo 10/10 : le contre éclair. Une attaque adverse qui échoue, et la Contre-attaque file à l'autre bout. */
      if(C[a].score===sc0&&eclairPlan(C[d])&&!((C[d].planOff||0)>ph)&&C[d].terrain.length&&R()<(speC(C[d]).length||speC(C[a]).length?eclairP(C[d],C[a]):PLAN_K.eclair)){ /* 21/12 : Contre éclair / assassin, Mur qui respire, Main ferme (styles) */
        const t=wpick(C[d].terrain,p=>Math.pow(p.v/50,3)*({Coureur:3,Passeur:1,Cogneur:.4,Pilier:.2,Magicien:.3}[pj(p)]||1)*(p._marque?p._marque*p._marque:1));C[d].st.tirs++;C[d].st.eclairs=(C[d].st.eclairs||0)+1;
        if(attTir(N[d].att,N[a].def)*PLAN_K.eclairK*U(1-MATCH_K.bruit,1+MATCH_K.bruit)>N[a].def*U(1-MATCH_K.bruit,1+MATCH_K.bruit)*(speC(C[d]).length?eclairSeuil(C[d]):1.18)){butDe(d,t,m+1,'but',{eclair:true});C[d].st.butsEclair=(C[d].st.butsEclair||0)+1}
        else{C[d].st.occ++;P(t).occ++;ev.push({m:m+1,k:'occasion',c:d,j:t.nom,eclair:true})}}
    }
    for(const i of[0,1]){
      if(penaltyPhase[i]===ph&&C[i].terrain.length){
        const t=wpick(C[i].terrain,p=>p.t);C[i].st.aveugle++;C[i].st.penalty++;
        if(R()<.7)butDe(i,t,m+1,'penalty');else{C[i].st.occ++;ev.push({m:m+1,k:'penaltyRate',c:i,j:t.nom})}
      }
    }
    for(const h of[0,1]){
      const o=1-h;if(!C[h].terrain.length||!C[o].terrain.length)continue;
      /* LABO (15/12) : le démolisseur, une fois par match : il met hors de combat le meilleur adversaire ; une fois sur trois, l'arbitre le voit */
      if(C[h].kromK&&!C[h].kromAnnonce){C[h].kromAnnonce=true;sig.push({m:0,c:h,k:C[h].kromPaye?'kromDieu':'kromBoude',j:C[h].kromK.nom})}
      /* 15/12 : le Jugement de Krom, une fois par match : la star adverse (ou sa cible) est foudroyée, sonnée, et sort */
      if(C[h].kromK&&!C[h].kromFait&&ph>=1&&C[h].terrain.includes(C[h].kromK)&&R()<KROM_K.foudre){C[h].kromFait=true;const k=C[h].kromK,od=C[h].ordres&&C[h].ordres[k.id];
        const t=(od&&od.k==='cible'&&C[o].terrain.find(q=>q.id===od.id))||C[o].terrain.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a))[0];
        if(t){sortir(C[o],t);const r=remplacer(C[o]);sig.push({m,c:h,k:'kromFoudre',j:k.nom,v:t.nom,r:r||''});P(k).sort=(P(k).sort||0);if(!C[h].terrain.length||!C[o].terrain.length)continue}}
      if(!C[h].demoFait&&ph>=1){const dm=C[h].terrain.find(p=>p.pv==='demolisseur'&&!p.temp);
        if(dm&&R()<SUPER_K.demoP){C[h].demoFait=true;const t=C[o].terrain.filter(q=>!q.temp&&q.pv!=='filou').sort((a,b)=>puissance(b)-puissance(a))[0];
          if(t){/* une seule tentative : elle peut rater (défenses de la star, garde du corps, roc, ou simplement manquée) ; l'arbitre ne sanctionne que si le coup porte */
            let rate=null;const gc=C[o].terrain.find(p=>p.pv==='gardecorps'&&!p.temp&&p!==t);
            if((t.pv==='maitre'&&R()<LEG_K.maitreEsq)||(t.race==='elfe'&&R()<(t.sp||0)/SPE.esquive)||(t.pv==='esquive'&&R()<.5)||(t.don==='esquive'&&R()<.22)||(t.mut==='possede'&&R()<MUT_K.possede*kMut(t)))rate='esquive';
            else if(gc&&R()<SUPER_K.garde)rate='garde';
            else if((t.race==='nain'&&R()<Math.min(SPE.nainMax,(t.sp||0)/90))||(t.pv==='roc'&&R()<.85))rate='increvable';
            else if(R()>SUPER_K.demoOk*(aPouvoir(C[o].terrain.filter(q=>q!==t),'roc')?.7:1))rate='rate';
            if(rate){ev.push({m,k:'demoRate',c:h,j:dm.nom,v:t.nom,f:gc?gc.nom:'',demoRate:rate});C[h].st.coups++;
              if(R()<SUPER_K.demoJaune*(dm.don==='discipline'?.5:1)&&!C[h].pot)jaune(C[h],h,dm,m)}
            else{const sev=R()<SUPER_K.demoGrave?'grave':'blesse';const e={m,k:sev,c:h,j:dm.nom,fid:dm.id,v:t.nom,vposte:t.poste,demo:true};C[h].st.coups++;infliger(h,o,dm,t,sev,e);e.k=e.sev||sev;ev.push(e);
              if(R()<SUPER_K.demoRouge*(dm.don==='discipline'?.5:1)){if(C[h].pot){C[h].st.aveugle++;ev.push({m,k:'aveugle',c:h,j:dm.nom})}else{ev.push({m,k:'demoVu',c:h,j:dm.nom,v:t.nom});rouge(C[h],h,dm,m,'rouge')}}}}
          if(!C[h].terrain.length||!C[o].terrain.length)continue}}
      const cous=C[h].tactique==='cousins'?1+.06*(C[h].cousE||0):1;
      const base=({prudent:.08,normal:.16,brutal:CONS_K.brutCoup}[C[h].consigne]*SPE.coup+(aPouvoir(C[h].terrain,'boucher')?.10:0))*cous*(C[h].rage>ph?1+C[h].rageK:1)*(iaFairplay(C[h])?IA_FAIRPLAY.coups:1)*(speC(C[h]).length||speC(C[o]).length?speCoups(C[h]):1); /* 21/12 : styles (Rugueux, Massue, Rempart, Discipliné, Chaos brutal) */ /* Labo 10/10 : la riposte face aux brutes ; l'ordinateur fair-play de la ligue retient ses coups */
      /* spécialité elfe noir : l'assassinat */
      let asn=null;if((C[h].nAsn||0)<PEUPLES_K.asnMax)C[h].terrain.forEach(p=>{const om=C[h].tactique==='ombres',spe=om?Math.max(25,p.sp||0):(p.sp||0);if(!asn&&!p.temp&&p.race==='elfenoir'&&spe>=20&&R()<spe/SPE.asn*cous)asn=p});
      if(!asn&&(C[h].nAsn||0)<PEUPLES_K.asnMax){const o=C[h].terrain.find(p=>p.pv==='ombre');if(o&&R()<LEG_OMBRE)asn=o}if(asn)C[h].nAsn=(C[h].nAsn||0)+1;/* 27/12 : un seul assassinat tenté par match et par équipe */
      const force1=ph===0&&(aPouvoir(C[h].terrain,'quartier')||(C[h].tactique==='belier'&&C[h].sigN>=3));
      if(asn||force1||R()<base*Math.pow(notes(C[h]).cast/45,.8)){
        const ord=p=>C[h].ordres[p.id]&&C[h].ordres[p.id].k;
        const fr=asn||wpick(C[h].terrain,p=>p.f*({Pilier:2.8,Cogneur:2.2}[pj(p)]||.7)*(p.trait==='brute'?2:1)*(p.race==='orque'?1+(p.sp||0)/SPE.orque:1)*(p.mut==='demon'||p.pv==='fournaise'?MUT_K.demonChoix:1)*(p.pv==='boucher'?2.5:p.pv==='delire'?2:p.pv==='quartier'&&force1?50:1)*(p._mrole==='cogne'&&C[o].terrain.some(q=>q.id===p._mcible)?MARQ_ROLE.Cogneur.choix:p._mrole==='colle'?MARQ_ROLE.Pilier.choix:1)*(ord(p)==='garde'?.5:ord(p)==='cible'?1.25:1)*(rancuneDe(p,C[h].T,C[o].terrain)?4:1));
        let vi=(asn||fr.race==='elfenoir')?wpick(C[o].terrain,p=>Math.pow(puissance(p)/100,3)):C[o].tactique==='sol'?wpick(C[o].terrain,p=>(p.race==='halfelin'?.5:1)*(pj(p)==='Coureur'?PLAN_K.solVise:1)):pickVictime(C[o].terrain); /* Labo 10/10 : au sol, les coureurs prennent les coups */
        let vise=false,garde=false;
        const oc=C[h].ordres[fr.id];
        if(oc&&oc.k==='cible'){const t=C[o].terrain.find(p=>p.id===oc.id);if(t&&t.pv!=='filou'&&(asn||R()<(fxDe(C[h]).ombres?.85:.65))){
          if(!asn&&C[o].tactique==='bouclier'&&!((C[o].planOff||0)>ph)&&R()<(C[o].sigN>=2?SIG2_K.boucPare2:SIG2_K.boucPare)){if(!C[o].boucDit){C[o].boucDit=1;const pi=C[o].terrain.find(p=>p.poste==='Pilier'&&!p.temp);sig.push({m,c:o,k:'bouclierPare',j:pi?pi.nom:'',v:t.nom})}} /* 17/12 : le Bouclier détourne le ciblage */
          else{vi=t;vise=true}}}
        let mc=false;if(!vise&&!asn&&fr._mrole==='cogne'){const t=C[o].terrain.find(p=>p.id===fr._mcible);if(t&&t.pv!=='filou'&&R()<MARQ_ROLE.Cogneur.vise){vi=t;vise=true;mc=true}}
        if(!vise&&fr.pv==='quartier'&&C[o].touches){const t=C[o].terrain.filter(p=>C[o].touches.has(p.id));if(t.length&&R()<.7){vi=pick(t);vise=true}}
        /* LABO : le serment de vengeance */
        /* LABO : les rancunes (il cherche celui qui l'a blessé, ou celui qui a tué un des siens) */
        let ranc=null;if(!vise&&!asn){const x=rancuneDe(fr,C[h].T,C[o].terrain);if(x&&R()<(x.jure?.8:x.perso?.75:.5)){vi=x.t;ranc=x}}
        /* LABO : le Bélier envoie sa première charge sur l'adversaire choisi */
        if(C[h].tactique==='belier'&&!C[h].chargeFaite&&ph<=1&&C[h].cibleCharge){const t=C[o].terrain.find(p=>p.id===C[h].cibleCharge);C[h].chargeFaite=true;if(t){vi=t;vise=true;sig.push({m,c:h,k:'charge',j:fr.nom,v:t.nom})}}
        /* LABO : la tête mise à prix attire les coups */
        if(!vise&&!asn){const pr=(S.primes||[]).find(x=>C[o].terrain.some(q=>q.id===x.cible));if(pr&&R()<.35){vi=C[o].terrain.find(q=>q.id===pr.cible);vise=true}}
        /* LABO : la Curée se rabat sur un joueur sans protection */
        if(!vise&&!asn&&C[h].tactique==='curee'){const L=C[o].terrain.filter(p=>!C[o].terrain.some(g=>g!==p&&C[o].ordres[g.id]&&C[o].ordres[g.id].k==='garde'&&C[o].ordres[g.id].id===p.id));if(L.length)vi=pick(L)}
        /* LABO (15/12) : le chambreur attire les coups */
        if(!vise&&!asn){const ch=C[o].terrain.find(p=>p.trait==='chambreur'&&!p.temp);if(ch&&ch!==vi&&R()<TRAITS_K.chambVise)vi=ch}
        /* 17/12 (étape 3) : La Jambe. Ce qui compte, c'est l'INTENTION de le frapper : on compte ici, sur la cible voulue, avant toute redirection
           (garde du corps, pilier, carapace) ; un ordre de ciblage sur lui compte même si le coup part ailleurs, ou est détourné par un Bouclier. */
        const voulu=vi,ocJ=oc&&oc.k==='cible'&&C[o].terrain.find(p=>p.id===oc.id&&p.pv==='maitre');
        const jambe=!!(ocJ||(voulu.pv==='maitre'&&(vise||asn||ranc)));if(jambe)C[o].feu=(C[o].feu||0)+1;
        /* le garde du corps s'interpose */
        const g=C[o].terrain.find(p=>p!==vi&&C[o].ordres[p.id]&&C[o].ordres[p.id].k==='garde'&&C[o].ordres[p.id].id===vi.id);
        if(g&&R()<(asn?PEUPLES_K.gardeAsn:.45+g.f/400)){ev.push({m,k:'garde',c:o,j:g.nom,v:vi.nom,f:fr.nom});{const x=P(g);x.prot=(x.prot||0)+1}vi=g;garde=true}
        /* le pilier encaisse les coups destinés à ses coéquipiers */
        /* 17/12 (étape 3) : il protège tout le monde, même des coups visés (une fois sur trois) */
        if(!garde&&vi.poste!=='Pilier'){const pil=C[o].terrain.find(p=>p.poste==='Pilier'&&!p.temp&&p!==vi);if(pil&&R()<(vise||asn||ranc?PILIER_K.proteVise:PILIER_K.prote)*(aSpe(C[o],'tranchee')?SPE_N.tranchee.prote:1)){if(vise||asn)ev.push({m,k:'garde',c:o,j:pil.nom,v:vi.nom,f:fr.nom,pilier:true});{const x=P(pil);if(vise||asn)x.prot=(x.prot||0)+1;else x.protP=(x.protP||0)+1}vi=pil}}
        /* LABO (15/12) : la super-capacité Garde du corps : même les coups ciblés sur son passeur ou sa star sont détournés une fois sur deux */
        if(!garde){const gc=C[o].terrain.find(p=>p.pv==='gardecorps'&&!p.temp&&p!==vi);if(gc){const star=C[o].terrain.filter(q=>!q.temp&&q!==gc).sort((a,b)=>puissance(b)-puissance(a))[0];
          if((vi.poste==='Passeur'||vi===star)&&R()<(asn?SUPER_K.gardeAsn:SUPER_K.garde)){ev.push({m,k:'garde',c:o,j:gc.nom,v:vi.nom,f:fr.nom});{const x=P(gc);x.prot=(x.prot||0)+1}vi=gc;garde=true}}}
        let inter=false;const tor=C[o].terrain.find(p=>p.pv==='carapace'&&!p.temp);
        if(tor&&tor!==vi&&!asn&&R()<LEG_K.carapaceInter){vi=tor;inter=true;ev.push({m,k:'carapace',c:o,j:tor.nom,f:fr.nom})}
        C[h].st.coups++;
        /* LABO : La Jambe déjoue l'acharnement */
        if(vi.pv==='maitre'&&R()<LEG_K.maitreEsq){ev.push({m,k:'esquive',c:o,j:vi.nom,f:fr.nom,jambe:true,feu:C[o].feu});if(!C[h].pot&&R()<.5)jaune(C[h],h,fr,m,true);continue}
        if(vi.pv==='envol'&&R()<LEG_K.envolEsq){ev.push({m,k:'esquive',c:o,j:vi.nom,f:fr.nom});continue}
        /* spécialité elfe : le pas de danse */
        if((vi.race==='elfe'&&!vi.temp&&R()<(vi.sp||0)/SPE.esquive)||(vi.pv==='esquive'&&R()<.5)||(vi.don==='esquive'&&R()<.22)){ev.push({m,k:'esquive',c:o,j:vi.nom,f:fr.nom});if(vi.race==='elfe'&&EQ_K.elfeRepart)(C[o].tmp=C[o].tmp||[]).push({j:ph+2,a:1+EQ_K.elfeRepart});continue}
        if(vi.mut==='possede'&&!vi.temp&&R()<MUT_K.possede*kMut(vi)){ev.push({m,k:'esquive',c:o,j:vi.nom,f:fr.nom});sig.push({m,c:o,k:'troisiemeOeil',j:vi.nom,v:fr.nom});continue} /* LABO (12/12) : le troisième œil */
        let mult=1;
        if(fr.race==='orque')mult*=1.25*(1+(fr.sp||0)/SPE.orque);if(C[h].tactique==='curee')mult*=1.3;if(fr.trait==='brute')mult*=1.2;if(fr.don==='cogne')mult*=1.3;if(fr.mut==='demon')mult*=MUT_K.demonCoup*(1+(fr.sp||0)/200);if(fr.pv==='fournaise')mult*=1.5;if(fr.pv==='quartier')mult*=LEG_K.quartierCoup;if(fr.pv==='punk')mult*=LEG_K.punkCoup;if(vi.don==='cuir')mult*=.7;if(fr.pv==='boucher')mult*=1.6;if(aPouvoir(C[o].terrain,'roc'))mult*=.7;
        if(asn)mult*=1.4+asn.sp/60;
        if(garde)mult*=.75*(vi.pv==='gardecorps'?SUPER_K.gardeCoup:1);if(vise)mult*=1.1;if(mc&&vi.id===fr._mcible)mult*=MARQ_ROLE.Cogneur.coup;if(ranc&&vi===ranc.t)mult*=1.25;
        if(C[h].rage>ph)mult*=1+.25*C[h].rageK;if(vi.race==='elfe')mult*=EQ_K.elfeFrele;if(vi.race==='gobelin')mult*=EQ_K.gobFrele;if(vi.race==='nain')mult*=.8;if(vi.trait==='verre')mult*=1.5;if(vi.trait==='coriace')mult*=.55;
        if(vi.forme<30)mult*=1.9;else if(vi.forme<50)mult*=1.4;
        if(C[h].consigne==='brutal')mult*=CONS_K.brutMult;if(C[o].consigne==='prudent')mult*=CONS_K.prudProt;
        mult*=clamp(eff(fr,'f')/Math.max(15,eff(vi,'f')),.6,1.6);
        mult*=robMult(vi);if(speC(C[h]).length||speC(C[o]).length)mult*=speGrav(C[h],C[o]); /* 21/12 : styles (Venin, Rugueux, Massue, Mains propres, Rempart, Discipliné, Chaos brutal) */
        /* LABO : le cuir épais des mastodontes (le golem est de pierre, le cerf reste fragile) */
        if(vi.espece&&!vi.temp)mult*=vi.espece==='golem'?.25:vi.espece==='cerf'?.6:.35;
        const x=R()/mult;
        let sev=x<SPE.mort?'mort':x<SPE.grave?'grave':x<SPE.blesse?'blesse':x<.5?'sonne':null;
        if(sev==='mort'&&!vi.temp&&R()<kk(C[o].T,'prep','sauvetage')){sev='grave';ev.push({m,k:'sauvetage',c:o,j:vi.nom})}
        if(inter&&sev)sev='sonne';
        if(sev&&C[o].tactique==='bouclier'&&!((C[o].planOff||0)>ph))sev={mort:'grave',grave:'blesse',blesse:'sonne',sonne:null}[sev]; /* 17/12 : le Bouclier amortit d'un cran */
        if(vi.pv==='maitre'&&sev)sev={mort:'grave',grave:'blesse',blesse:'sonne',sonne:'sonne'}[sev];
        if(sev&&vi.poste==='Pilier'&&!vi.temp)sev={mort:'grave',grave:'blesse',blesse:'sonne',sonne:'sonne'}[sev]; /* 17/12 (étape 3) : le pilier encaisse d'un cran moins grave */
        if(vi.krom&&sev)sev='sonne'; /* Krom est déjà mort */
        if(vi.pv==='maitre'&&sev==='sonne'){ev.push({m,k:'jambeRate',c:h,j:vi.nom,f:fr.nom});sev=null}
        if(vi.pv==='maitre'&&sev==='mort')sev='grave';
        if(sev)(C[o].touches||(C[o].touches=new Set())).add(vi.id);
        /* LABO : les soins au bord du terrain : le préparateur remet sur pied un joueur qui semblait blessé */
        if(sev==='blesse'&&!vi.temp&&C[o].T.staff&&R()<kk(C[o].T,'prep','bord'))sev='sonne';
        /* spécialité nain : tête de pioche */
        /* (le Verrou ne protège plus des blessures graves : ses paliers sont désormais sur le terrain) */
        if(sev&&sev!=='sonne'&&((vi.race==='nain'&&!vi.temp&&R()<Math.min(SPE.nainMax,(vi.sp||0)/90))||(vi.pv==='roc'&&R()<.85))){ev.push({m,k:'increvable',c:o,j:vi.nom,f:fr.nom});sev=null}
        if(sev&&sev!=='sonne'&&vi.trait==='chanceux'&&R()<.45){sev='sonne';ev.push({m,k:'miracle',c:o,j:vi.nom,f:fr.nom})}
        else if(sev){
          const e={m,k:sev,c:h,j:fr.nom,fid:fr.id,v:vi.nom,vposte:vi.poste,asn:!!asn,vise};if(ranc&&vi===ranc.t)e.ranc={perso:ranc.perso,nom:ranc.r.vnom||null,s:ranc.r.s};
          if(sev==='mort')vi.mortInfo={par:fr.nom,parPoste:fr.poste,parRace:fr.race,club:C[h].T.court,clubNom:C[h].T.nom,m,forme:Math.round(vi.forme),brutal:C[h].consigne==='brutal',prudent:C[o].consigne==='prudent',asn:!!asn,rapport:Math.round(100*eff(fr,'f')/Math.max(15,eff(vi,'f')))/100,rob:vi.h?vi.h.c:57,boucher:fr.pv==='boucher'};
          if(sev!=='sonne')infliger(h,o,fr,vi,sev,e);if(e.k==='sonne'){const x=P(fr);x.sonne=(x.sonne||0)+1}else if(starId[o]===vi.id){const x=P(fr);x.star=(x.star||0)+1}
          if(mc&&vi.id===fr._mcible){e.marq=true;if(sev!=='sonne')sig.push({m,c:h,k:'marqCogneBless',j:fr.nom,v:vi.nom,mort:sev==='mort'})}
          ev.push(e);
        }
        const grave=sev==='grave'||sev==='mort';
        let vu={prudent:.07,normal:.15,brutal:CONS_K.vuBrutal}[C[h].consigne]+(fr.trait==='brute'?.08:0)+(sev&&sev!=='sonne'?.1:0)+(fr.race==='elfenoir'?.04:0)+(fr.race==='orque'?.03+(fr.sp||0)/700:0)+(fr.mut==='demon'||fr.pv==='fournaise'?MUT_K.demonCarton:0)+(mc?MARQ_ROLE.Cogneur.carton:0);
        if(asn)vu=.25-asn.sp/800;
        if(asn&&C[h].tactique==='ombres'&&C[h].sigN>=3)vu=0;
        if(fr.pv==='charmeur')vu=0;else if(fr.don==='discipline')vu*=.5;else if(fr.pv==='punk')vu=Math.min(.9,vu*1.5);
        const vu2=(C[h].discret?vu*.8:vu)*(fxDe(C[h]).ombres?.6:1)*(fxDe(C[h]).cartons||1)*(C[h].tactique==='pacte'?.5:1)*(C[h].tactique==='vieillegarde'?.5:1)*(C[h].tactique==='capitaine'?SIG2_K.capCartons:1)*brasCartons(C[h],C[o],fr) /* 21/12 : le sang-froid du capitaine */*(C[h].tactique==='pressing'?PLAN_K.pressCarton:1)*(C[o].tactique==='pacte'?1.5:1)*(S&&estH(C[h].T)&&G(S,C[h].T).surveille>0?1.6:1)*(C[o].terrain.some(p=>p.trait==='chambreur'&&!p.temp)?TRAITS_K.chambCarton:1)*(speC(C[h]).length?speCarte(C[h]):1);
        if(sev&&R()<vu2){
          if(C[h].pot){C[h].st.aveugle++;ev.push({m,k:'aveugle',c:h,j:fr.nom})}
          else if(sev==='mort'||(grave&&R()<.5)||R()<.06)rouge(C[h],h,fr,m,'rouge');
          else if(!raleur(h,fr,m))jaune(C[h],h,fr,m);
        }
      }
    }
    /* 29/12 (Juju) : la star marquée a quitté le terrain : son marqueur passe au plus fort du même poste (sinon au remplaçant, sinon au plus fort) ; celui qu'on voulait marquer entre en jeu : il revient sur lui.
       Plus personne à marquer : il reprend son jeu (15/12). */
    C.forEach((c,i)=>c.terrain.forEach(p=>{if(!p._mcible)return;const o=C[1-i],act=o.terrain.find(q=>q.id===p._mcible),voulu=p._mde!==p._mcible&&RELAIS_K.on?o.terrain.find(q=>q.id===p._mde&&marquable(o,q)):null;if(act&&!voulu)return;
      const av=[...o.joue,...o.terrain].find(q=>q.id===p._mcible),bm=marques.filter(x=>x.c===i&&x.id===p._mcible).pop();
      if(bm){bm.libre=m;const x=perf[bm.id]||{};bm.fin={b:x.b||0,pd:x.pd||0,occ:x.occ||0}}if(act)delete act._marque;
      const t=voulu||relaisDe(o,p._mcible,q=>marquable(o,q));delete p._marqueur;delete p._mrole;delete p._mcible;
      if(t){if(voulu)attacher(i,p,t,m,null);else attacher(i,p,t,m,av)}else sig.push({m,c:i,k:'marqLibre',j:p.nom})}));
    /* spécialité gobelin : l'arme secrète, une fois par match */
    for(const i of[0,1]){
      const o=1-i;const art=C[i].terrain.find(p=>p.pv==='artificier');if((C[i].arme||0)>=(art?2:1)||!C[o].terrain.length)continue;
      const g=(art&&R()<.14)?art:C[i].terrain.find(p=>!p.temp&&p.race==='gobelin'&&(p.sp||0)>=20&&R()<p.sp/SPE.arme);if(!g)continue;
      C[i].arme=(C[i].arme||0)+1;const r=g.pv==='artificier'?R()*.85:R();
      if(r<.5){const vi=pick(C[o].terrain);const sev=R()<.22?'grave':'blesse';const e={m:m+1,k:'armeOk',c:i,j:g.nom,v:vi.nom,vposte:vi.poste};infliger(i,o,g,vi,sev,e);ev.push(e);
        if(R()<.35){if(C[i].pot){C[i].st.aveugle++;ev.push({m:m+1,k:'aveugle',c:i,j:g.nom})}else jaune(C[i],i,g,m+1)}}
      else if(r<.78)ev.push({m:m+1,k:'armeRate',c:i,j:g.nom});
      else{const e={m:m+1,k:'armeBoum',c:i,j:g.nom};g.blesse=ri(1,2);g.frais=true;P(g).bl++;C[i].st.blSubies++;e.n=g.blesse;sortir(C[i],g);e.r=remplacer(C[i]);ev.push(e)}
    }
    for(const i of[0,1]){
      const bo=C[i].terrain.find(p=>p.pv==='chapardage');
      if(bo&&!C[i].chap&&ph>=C[i].chapPh){C[i].chap=true;
        if(R()<LEG_K.chapReussite){if(!C[i].pot&&R()<1/4){ev.push({m:m+2,k:'douceAnnule',c:i,j:bo.nom});jaune(C[i],i,bo,m+2)}else{if(C[i].pot)C[i].st.aveugle++;butDe(i,bo,m+2,'douce')}}
        else ev.push({m:m+2,k:'occasion',c:i,j:bo.nom})}
      const rb=C[i].terrain.find(p=>p.pv==='roublard');
      if(rb&&R()<.06){if(C[i].pot||R()<.5){if(C[i].pot)C[i].st.aveugle++;butDe(i,rb,m+2,'douce')}else ev.push({m:m+2,k:'douceAnnule',c:i,j:rb.nom});continue}
      const F=C[i].terrain.filter(p=>p.trait==='fourbe'||(p.race==='gobelin'&&R()<PEUPLE_K.gob+(p.sp||0)/400));
      const dz=(fxDe(C[i]).douce||1)*(C[i].douceX||1);
      if(F.length&&R()<Math.min(.07*dz,.025*F.length*dz)){
        const p=pick(F);
        if(C[i].pot||R()<.5){if(C[i].pot)C[i].st.aveugle++;butDe(i,p,m+2,'douce')}
        else{ev.push({m:m+2,k:'douceAnnule',c:i,j:p.nom});jaune(C[i],i,p,m+2)}
      }
    }
    for(const i of[0,1]){const M=C[i].terrain.filter(p=>p.trait==='maladroit');if(M.length&&R()<.07)ev.push({m:m+3,k:'maladroit',c:i,j:pick(M).nom})}
  }
  C.forEach((c,i)=>{if(c.bonus==='supporter'&&!c.supFait)ev.push({m:80,k:'supporterRate',c:i})});
  ev.sort((x,y)=>x.m-y.m);
  // marquage : bilan avant de retirer l'effet
  const bilanMarq=marques.map(x=>{const pf=x.fin||perf[x.id]||{},o={};['b','pd','occ'].forEach(k=>{o[k]=(pf[k]||0)-x[k+'0'];delete x[k+'0']});delete x.fin;return Object.assign(x,o)}); /* 29/12 : seulement pendant qu'il était marqué */
  /* 27/12 : la star marquée est restée muette (ni but ni passe) : bon point pour celui qui la collait */
  marques.forEach(x=>{if(x.par!=null&&perf[x.par]&&!x.b&&!x.pd&&[...C[1-x.c].joue].some(p=>p.id===x.id))perf[x.par].marqOk=1});
  C.forEach(c=>c.terrain.concat(c.banc,[...c.joue]).forEach(p=>{delete p._intim;delete p._marque;delete p._jour;delete p._marqueur;delete p._mrole;delete p._mcible;delete p._mde;delete p._role}));
  const placeDe={};C.forEach(c=>c.terrain.concat(c.banc,[...c.joue]).forEach(p=>{if(p._pl)placeDe[p.id]=p._pl;delete p._pl}));
  // notes de la rédaction
  const res=[C[0].score,C[1].score];const notesM={};
  C.forEach((c,i)=>{const o=1-i;const r=res[i]>res[o]?.5:res[i]<res[o]?-.4:0;
    c.joue.forEach(p=>{if(p.temp)return;const x=P(p);
      let n=5.5+1.5*x.b+.9*x.pd+.25*x.occ+.6*x.sort-.7*x.cj-2*x.cr+r+((placeDe[p.id]||p.poste)==='Cogneur'&&res[o]<=1?.5:0)+(p.forme-60)/50+U(-.5,.5)-(x.bl?.4:0);
      x.n0=Math.round(clamp(n,2,10)*2)/2;if(res[o]===0&&['Cogneur','Pilier'].includes(placeDe[p.id]||p.poste))x.zero=1; /* l'ancienne note : seul « le déclic » des jeunes la lit encore (suitesEspoir), pour que la progression ne change pas */
      {const q=noteMatch(x,{place:placeDe[p.id]||p.poste,contre:res[o]});if(q>0&&!(x.b||x.pd||x.sort||x.prot))n=Math.max(n,Math.min(n+q,NOTE_K.sansFait));else n+=q} /* sans rien de spectaculaire, une belle défense plafonne à 9 : le 10 se mérite */
      n=Math.round(clamp(n,2,10)*2)/2;notesM[p.id]=n;p.sn+=n;p.snb++})});
  const liens=C.map(c=>lierJoueurs(c.T,[...c.joue]));
  C.forEach((c,i)=>{c.T.dr=res[i]<res[1-i]?'d':res[i]>res[1-i]?'v':'n'});
  C.forEach(c=>{{const J=[...c.joue].find(p=>p.pv==='maitre');if(J)J.serein=c.jambeCible?0:Math.min(LEG_K.maitreSereinMax,(J.serein||0)+1)}c.T.dernier=c.depart;const souf=[...c.joue].some(p=>p.pv==='souffle');c.idole=[...c.joue].some(p=>p.pv==='idole');c.T.joueurs.forEach(p=>{if(p.mort)return;if(typeof p.arr==='number')p.arr++;if(typeof p.jc==='number'&&c.joue.has(p))p.jc++;p.dj=c.joue.has(p)?1:0;tempsJeu(S,c.T,p,c.joue.has(p));if(c.joue.has(p)){p.matchs++;p.sm++;if(p.espece==='golem')p.forme+=6;p.forme=clamp(p.forme-fatigueMatch(c,C[1-C.indexOf(c)],p)*(p.poste!=='Pilier'&&[...c.joue].some(q=>q.poste==='Pilier'&&!q.temp)?PILIER_K.fatigue:1)*(p.pv==='carapace'?.5:p.pv==='envol'?.75:1)+(souf&&p.pv!=='souffle'?5:0)+(p.don==='increvable'?6:0),5,100)}else p.forme=clamp(p.forme+8,5,100)})});
  C.forEach((c,i)=>{const o=C[1-i];if(!speC(c).length&&!speC(o).length)return;const x=speFat(c,o);if(x)c.joue.forEach(p=>{if(!p.temp&&!p.mort)p.forme=clamp(p.forme-x,5,100)})}); /* 21/12 : la fatigue des styles (Tranchée, Pressing haut/tournant, Relais, Mur collant, Usure, Sobre, La fête) */
  /* 17/12 (étape 2) : Le Banc qui chante. Chaque remplaçant resté sur le banc boude un peu (un sur deux à partir de « Rodée ») */
  C.forEach((c,i)=>{if(c.tac0!=='banc'&&c.tactique!=='banc')return;let n=0;(c.banc||[]).forEach(p=>{if(p.temp||p.mort||c.joue.has(p))return;n++;if(c.sigN>=2&&n%2===0)return;camar(p,-1)})});
  /* LABO (12/12) : après le match, un joueur du Chaos peut encore muter (plus souvent avec la spécialité) */
  C.forEach((c,i)=>[...c.joue].forEach(p=>{if(p.race!=='chaos'||p.temp||p.mort||p.leg||!(R()<MUT_K.muter*kMut(p)))return;
    if(!p.don&&R()<MUT_K.muterBon){p.don=pick(donsPoste(posteDon(p)));sig.push({m:90,c:i,k:'mutationDon',j:p.nom,v:DONS[p.don].nom})}
    else if(p.trait==='aucun'&&R()<.5){p.trait=pick(['maladroit','verre','brute','coriace']);sig.push({m:90,c:i,k:'mutationTrait',j:p.nom,v:TRAITS[p.trait].nom})}
    else{const k=pick(STATS),d=R()<.6?ri(3,6):-ri(2,5);p[k]=clamp(p[k]+d,15,Math.max(p[k],horsEchelle(p)?97:CAP_K.max));p.cap[k]=clamp(Math.max(p.cap[k],p[k]),p[k],Math.max(p[k],capMax(p)));sig.push({m:90,c:i,k:'mutationStat',j:p.nom,v:ENTR[k].nom.toLowerCase(),n:d})}}));
  /* LABO (08/12) : la cuisine des halfelins du banc (deux cuisiniers au plus) et le festin de Mère Tartine (banc ou terrain) */
  C.forEach(c=>{const cu=c.T.joueurs.filter(p=>!p.mort&&!p.reserve&&!(p.blesse>0)&&!(p.suspendu>0)&&((p.race==='halfelin'&&!c.joue.has(p))||p.pv==='festin')); /* 17/12 : la réserve ne cuisine pas */if(!cu.length)return;
    const bonus=cu.map(p=>p.pv==='festin'?8:3+Math.floor((p.sp||0)/25)).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);
    c.joue.forEach(p=>{if(!p.temp&&!p.mort)p.forme=clamp(p.forme+bonus,5,100)});c.cuisine=bonus});
  const joueursDe=i=>[...C[i].joue].filter(p=>!p.temp).map(p=>({id:p.id,nom:p.nom,poste:p.poste,place:placeDe[p.id]||p.poste,race:p.race,tete:p.tete,sexe:p.sexe,leg:p.leg,note:notesM[p.id],perf:perf[p.id]||{}}));
  return{bonus:[C[0].bonus||null,C[1].bonus||null],rival:C[0].rival||0,sig,sigN:[C[0].sigN||0,C[1].sigN||0],dom:TA.id,ext:TB.id,liens,score:res,ev,pre,rapport,etats:[C[0].etats,C[1].etats],etatsMal:[C[0].etatsMal,C[1].etatsMal],
    st:[C[0].st,C[1].st],stag:[C[0].stag,C[1].stag],consigne:[C[0].consigne,C[1].consigne],pot:[opts[0].pot,opts[1].pot],prime:[!!opts[0].prime,!!opts[1].prime],plan:[C[0].plan,C[1].plan],tactique:[C[0].tactique,C[1].tactique],mtT:[C[0].mtT||null,C[1].mtT||null],tac0:[C[0].tac0,C[1].tac0],schVus:[C[0].schVus,C[1].schVus],secrets:[C[0].secrets,C[1].secrets],kC:[C[0].kC||1,C[1].kC||1],spe:C.map(c=>{const L=speDe(c.T,c.tac0);return L.length?L.slice():null}),styleZ:C.map(c=>c._stN?Math.round(c._stZ/c._stN*1e4)/1e4:0),bras:C.map(brasRes) /* 21/12 */,exe:C.map(c=>c.exe&&c.exe.e?{k:c.tac0,s:c.exe.s}:null),rodD:C.map(c=>{const d=c._rodD;if(!d)return null;const sg=x=>x>1.004?'+':x<.996?'-':'=';return{mk:sg(d.mk),ex:sg(d.ex),au:sg(d.au),g:d.g||0}}),duel,vp:vpMaitrise(verdictsPlan(vpA,vpE,duel),C),
    vises:C.map((c,i)=>{const o=C[1-i],tous=[...o.joue],L=Object.values(c.ordres).filter(x=>x&&x.k==='cible').map(x=>({k:'cible',id:tous.some(q=>q.id===x.de)?x.de:x.id})).concat(marques.filter(x=>x.c===i&&!x.relais).map(x=>({k:'marque',id:x.id})));return L.map(x=>{const p=tous.find(q=>q.id===x.id);return p?{k:x.k,poste:p.poste,star:p.id===starId[1-i]}:null}).filter(Boolean)}),stars:C.map((c,i)=>{const p=[...c.joue].find(q=>q.id===starId[i]);return p?p.nom:null}), /* 27/12 : qui a été visé ou marqué, tel que tout le stade l'a vu (noterVus) */
    facteurs:rec0,styles:[C[0].fam,C[1].fam],marques:bilanMarq,reports,idole:[!!C[0].idole,!!C[1].idole],joueurs:[joueursDe(0),joueursDe(1)],rangs:[rangDe(S,TA.id),rangDe(S,TB.id)],public:300+(TA.pop||40)*55+ri(0,600)};
}

/* ---------- 18/12 (MAJ inter saison 1-2, étape 2) : LE VERDICT DU PLAN, une seule source de vérité ----------
   Les amis lisaient « votre plan était moins fort que le leur » puis l'inverse une page plus loin : chaque page lisait un instantané différent
   (le duel au coup d'envoi, le duel de la dernière minute, le plan de base…). Désormais le verdict est calculé UNE fois, à la fin de simMatch, sur TOUT le match
   (les 8 temps forts : bonus de base du plan × bonus de contre, des deux côtés), et rangé dans res.vp. Toutes les pages (comptes de la une, analyse, bilan du plan,
   Pourquoi ?, Coulisses, tournant, tribune) passent par vpDe / textePlan.
   - etat : 'pour' (votre plan a pesé plus lourd), 'contre' (le leur), 'egal' (écart < VP_K.seuil en log) ;
   - contre : qui a contré qui le plus longtemps ('pour' / 'contre' / null) ; f : force moyenne du lien ; envoi / fin : le contre au coup d'envoi et à la fin. */
const VP_K={seuil:.006,part:.25};
function verdictsPlan(A,E,D){return[0,1].map(i=>{const o=1-i,a=A[i],b=A[o],n=Math.max(1,a.n);
  const x=((a.p+a.d)-(b.p+b.d))/n,ci=a.c/n,co=b.c/n;
  const contre=ci>co&&ci>=VP_K.part?'pour':co>ci&&co>=VP_K.part?'contre':null;
  const f=contre==='pour'?a.c/Math.max(1,a.k):contre==='contre'?b.c/Math.max(1,b.k):0;
  const bo=contre==='pour'?a.b/Math.max(1,a.k):contre==='contre'?b.b/Math.max(1,b.k):null;
  const etat=x>VP_K.seuil?'pour':x<-VP_K.seuil?'contre':'egal';
  const sens=(u,v)=>u>0?'pour':v>0?'contre':null;
  return{etat,x:Math.round(x*1000)/1000,bo,contre,f:Math.round(f*100)/100,envoi:sens(E[i],E[o]),fin:sens(D[i],D[o])}})}
/* 21/12 : ce que la maîtrise a pesé, en mots (jamais le chiffre) : rod / rodAdv = indiceRodage au coup d'envoi ;
   mt = 'manque' (votre contre manquait de rodage), 'encaisse' (votre plan rodé a encaissé leur contre), 'leurManque' (leur contre mal rodé), 'ilsEncaissent' */
const MAIT_VP={bas:35,haut:75};
function vpMaitrise(V,C){if(!MAITRISE_K.on)return V;return V.map((v,i)=>{const o=1-i,a=C[i].mait0||0,b=C[o].mait0||0;let mt=null;
  if(v.contre==='pour')mt=a<MAIT_VP.bas&&C[i].kC<.6?'manque':b>=MAIT_VP.haut?'ilsEncaissent':null;
  else if(v.contre==='contre')mt=b<MAIT_VP.bas&&C[o].kC<.6?'leurManque':a>=MAIT_VP.haut?'encaisse':null;
  const x=v.contre==='pour'?i:v.contre==='contre'?o:-1,pc=x<0?null:v.bo!=null?Math.max(1,Math.round(v.bo*100)):Math.round((CONTRE_BONUS-1)*100*(v.f>0&&v.f<1?v.f:1)*(C[x].kC||1)); /* 31/12 : avant, le chiffre lisait la maîtrise de la FIN du match, même si le plan contré avait été quitté à la pause */delete v.bo;
  return Object.assign(v,{rod:indiceRodage(a),rodAdv:indiceRodage(b),mt,pc})})}
/* pour un vieux résultat (sauvegarde d'avant) : on reconstruit un verdict à partir du duel de la fin */
function vpDe(res,i){if(res&&res.vp&&res.vp[i])return res.vp[i];const o=1-i,d=(res&&res.duel)||[0,0];const c=d[i]?'pour':d[o]?'contre':null;
  return{etat:c||'egal',x:0,contre:c,f:c==='pour'?d[i]:c==='contre'?d[o]:0,envoi:c,fin:c}}
const VP_TXT={pour:'votre plan a pesé plus lourd que le leur',contre:'leur plan a pesé plus lourd que le vôtre',egal:'les deux plans se sont neutralisés'};
/* le texte canonique : { court, long, signe } ; masque le nom du plan d'un ami (ligue) */
/* 18/12 (étape 4) : une tournure SANS HASARD (les matchs ne bougent pas) : la première de la réserve que CE lecteur n'a pas encore lue (mémoire de la gazette) */
function gzTour(S,cat,pool){if(!pool||!pool.length)return'';if(!S)return pool[0];const M=S.memo||(S.memo={});const ck=typeof gzCle==='function'?gzCle('T'+cat):'T'+cat;const v=M[ck]||(M[ck]=[]);
  const d=((S.saison||1)*7+(S.jour||0)*3)%pool.length;let i=-1;for(let k=0;k<pool.length;k++){const j=(d+k)%pool.length;if(!v.includes(j)){i=j;break}}
  if(i<0){v.length=0;i=d}v.push(i);return pool[i]}
/* « votre verrou », « vos ombres », « leur plan équilibré » */
function possPlan(n,qui){const pl=qui==='votre'?'vos':'leurs';if(!n||n==='plan')return qui+' plan';if(n==='équilibré')return qui+' plan équilibré';
  let m=n.match(/^les (.*)$/);if(m)return pl+' '+m[1];m=n.match(/^(le|la|un|une) (.*)$/);if(m)return qui+' '+m[2];m=n.match(/^l'(.*)$/);if(m)return qui+' '+m[1];return qui+' '+n}
const VP_TOTAL={pour:['Au total, votre plan a pesé plus lourd que le leur.','Sur la balance du tableau noir : avantage pour vous.','Additionnez tout, et c\'est avantage pour vous.','Bilan de la craie : votre plan a pesé plus lourd que le leur.','Quand la poussière retombe, avantage pour vous sur le plan de jeu.','Le tableau noir rend son verdict : avantage pour vous.','Tout compte fait, votre plan a pesé plus lourd que le leur.','À la pesée finale, avantage pour vous.','Le duel des plans se solde par un avantage pour vous.','Fin de partie au tableau noir : votre plan a pesé plus lourd que le leur.','Les stratèges de la tribune de presse sont formels : avantage pour vous.'],
  contre:['Au total, leur plan a pesé plus lourd que le vôtre.','Sur la balance du tableau noir : avantage pour eux.','Additionnez tout, et c\'est avantage pour eux.','Bilan de la craie : leur plan a pesé plus lourd que le vôtre.','Quand la poussière retombe, avantage pour eux sur le plan de jeu.','Le tableau noir rend son verdict : avantage pour eux.','Tout compte fait, leur plan a pesé plus lourd que le vôtre.','À la pesée finale, avantage pour eux.','Le duel des plans se solde par un avantage pour eux.','Fin de partie au tableau noir : leur plan a pesé plus lourd que le vôtre.','Les stratèges de la tribune de presse sont formels : avantage pour eux.'],
  egal:['Au total, les deux plans se sont neutralisés.','Match nul sur le tableau noir.','Sur la craie, aucun des deux n\'a pris l\'ascendant.','Duel de plans sans vainqueur : tout s\'est joué ailleurs.','Les deux tableaux noirs se valaient : les plans se sont neutralisés.','Ni d\'un côté ni de l\'autre, aucun des deux n\'a pris l\'ascendant.','Les deux entraîneurs peuvent ranger leur craie : les plans se sont neutralisés.','Égalité parfaite entre les deux plans.']};
/* 21/12 : la maîtrise dans le verdict du plan (vpMaitrise) */
const VP_MAIT={
  manque:['mais votre contre n\'était encore qu\'au Brouillon : il a moins mordu que prévu','mais vos joueurs n\'avaient pas encore {mt} dans les jambes : le contre n\'a pas tout donné','mais vos joueurs découvraient encore {mt}, au Brouillon : un contre à moitié','mais un contre qu\'on ne maîtrise pas reste un demi-contre','mais la craie de {mt} était encore fraîche : le contre a mordu à moitié','mais un contre au Brouillon n\'a pas fait tout le mal espéré'],
  ilsEncaissent:['mais ils jouent {lu} les yeux fermés, au palier Parfaite : ils ont encaissé mieux que prévu','mais ils connaissent {lu} par cœur : le contre a glissé','mais un plan au palier Parfaite encaisse mieux un contre','mais à force de répéter {lu}, ils savent où ça fait mal et se protègent'],
  leurManque:['heureusement, leur contre n\'était qu\'au Brouillon','heureusement pour vous, ils découvraient encore {lu}','leur contre a mordu, mais à moitié : ils le découvraient','par chance, ils ne maîtrisaient pas encore leur contre'],
  encaisse:['mais vos joueurs connaissent {mt} par cœur : vous avez encaissé mieux que d\'autres','votre maîtrise Parfaite a amorti le choc : vos joueurs jouent {mt} les yeux fermés','à force de répéter {mt}, vos joueurs ont tenu bon sous le contre','un plan aussi rodé que le vôtre ne se laisse pas démonter si facilement']};
function textePlan(S,res,i){const v=vpDe(res,i),o=1-i;
  const vw=S.teams[i===0?res.dom:res.ext],adv=S.teams[i===0?res.ext:res.dom];const cache=!!((S.multi||S.amicalMasque)&&adv&&estH(adv));
  const tac=res.tac0||res.tactique||[];const nm=k=>{try{return(nomTacPour(vw,k)||'').toLowerCase()}catch(e){return(TACTIQUES[k]||{nom:k}).nom.toLowerCase()}};
  const t=S.amicalMasque?'plan':nm(tac[i]),u=cache?'plan':nm(tac[o]);
  const pc=v.pc!=null?v.pc:Math.round((CONTRE_BONUS-1)*100*(v.f>0&&v.f<1?v.f:1));
  const mt=possPlan(t,'votre'),lu=possPlan(u,'leur'),plur=/^vos /.test(mt);
  const L=[];
  const VC={pour:['{Mt} {a} contré {lu} (+{p} % pour vous)','Contre réussi : {mt} {a} contré {lu} (+{p} % pour vous)','Bien vu : {mt} {a} contré {lu} (+{p} % pour vous)','Au tableau noir, {mt} {a} contré {lu} (+{p} % pour vous)','Piège refermé : {mt} {a} contré {lu} (+{p} % pour vous)','Sur le papier comme sur l\'herbe, {mt} {a} contré {lu} (+{p} % pour vous)'],
    contre:['{Lu} {b} contré {mt} (+{p} % pour eux)','Aïe : {lu} {b} contré {mt} (+{p} % pour eux)','Pris à revers : {lu} {b} contré {mt} (+{p} % pour eux)','Mauvaise pioche : {lu} {b} contré {mt} (+{p} % pour eux)','Au tableau noir, {lu} {b} contré {mt} (+{p} % pour eux)','Sur le papier comme sur l\'herbe, {lu} {b} contré {mt} (+{p} % pour eux)']};
  const fv=y=>y.replace(/\{Mt\}/g,majInit(mt)).replace(/\{mt\}/g,mt).replace(/\{Lu\}/g,majInit(lu)).replace(/\{lu\}/g,lu).replace(/\{a\}/g,plur?'ont':'a').replace(/\{b\}/g,/^leurs /.test(lu)?'ont':'a').replace(/\{p\}/g,pc);
  if(v.contre==='pour'||v.contre==='contre')L.push(fv(gzTour(S,'vpC'+v.contre,VC[v.contre])));
  if(v.envoi&&v.envoi!==v.contre)L.push(v.envoi==='pour'?'au coup d\'envoi, c\'est vous qui les contriez':'au coup d\'envoi, ce sont eux qui vous contraient');
  else if(!v.envoi&&v.contre)L.push('le contre est venu en cours de match');
  if(v.mt&&VP_MAIT[v.mt])L.push(fv(gzTour(S,'vpM'+v.mt,VP_MAIT[v.mt]))); /* 21/12 : la maîtrise a pesé */
  const court=majInit(VP_TXT[v.etat])+'.';
  const nuance=v.contre&&v.contre!==v.etat&&v.etat!=='egal'?(v.etat==='pour'?' Votre plan servait si bien vos joueurs qu\'il l\'a emporté quand même.':' Leur plan servait si bien leurs joueurs qu\'il l\'a emporté quand même.'):'';
  const long=(L.length?L.join(' ; ')+'. ':'')+gzTour(S,'vpTot'+v.etat,VP_TOTAL[v.etat])+nuance;
  return{court,long,signe:v.etat==='pour'?'+':v.etat==='contre'?'−':'·',v}}

/* ---------- LABO : l'explication d'après-match ----------
   Au coup d'envoi, notes() a noté chaque multiplicateur par famille (talent, forme, plan de jeu…).
   On compare les deux camps famille par famille, on traduit chaque écart en points de chances de victoire
   (courbe mesurée sur 6 660 matchs simulés), puis on ajoute ce qui s'est passé pendant le match et une leçon. */
const sigm=x=>1/(1+Math.exp(-x));
/* Labo 10/10 (tour 2) : la courbe tient compte de la « tension » t du match (somme des log des rapports attaque/défense) : deux équipes qui se neutralisent
   (attaques faibles contre défenses de fer) font beaucoup plus de nuls. Recalée sur 4 440 matchs du moteur du tour 2 (labo10/moteur2.md). */
/* 18/12 : z ×1,14 : la courbe du tour 2 était devenue trop prudente avec le moteur du 17/12 (tir moins comprimé) ; mesuré avec les facteurs ci-dessus */
/* 23/12 (pronostics, labo10/pronostics.md) : courbe remesurée sur le moteur actuel (tir revenu à .6 le 21/12, maîtrise, collectif, capitaine, styles),
   85 000 lignes de réglage (solo, ligue neuve, saison 2 de la vraie ligue), vérifiée sur d'autres graines. Trois causes d'écart corrigées à la source :
   - plan : le bonus propre d'un plan (son attaque/défense au coup d'envoi) ne prédit RIEN (coefficient mesuré 0 ± 0,7 quand tous les autres facteurs
     valent ≈ 10) : les plans sont équilibrés par construction (48-52 %) et certains bonus ne durent qu'un quart de match (Bélier, Commando).
     Il ne compte plus dans le pourcentage (poids CHANCES_K.plan) ; le duel des plans (le contre), lui, compte toujours ;
   - brutal, pot : une consigne brutale ou un arbitre acheté ajoutent du hasard (blessés, cartons, penalties) : le favori l'est un peu moins ;
   - les pouvoirs des légendes (POUVOIR_Z, plus haut).
   v = sigm(a + pente × z), d = sigm(a − pente × z), a = a0 + t × tension + absZ × |z| + tNeg × min(0, tension)². */
const CHANCES_K={pente:9.66,a0:-.41,t:.045,absZ:-.35,tNeg:-.737,plan:0,brutal:.085,pot:.053};
const chancesZ=(z,t,k)=>{t=t||0;const K=CHANCES_K,a=K.a0+K.t*t+K.absZ*Math.abs(z)+K.tNeg*Math.min(0,t)*Math.min(0,t),u=K.pente*z*(k==null?1:k),v=sigm(a+u),d=sigm(a-u);return{v,d,n:Math.max(0,1-v-d)}};
/* la part de hasard du match (brutalité, arbitre acheté) : multiplie la pente */
const chancesHasard=res=>{let n=0,m=0;[0,1].forEach(k=>{if(res.consigne&&res.consigne[k]==='brutal')n++;if(res.pot&&res.pot[k])m++});return Math.max(.5,1-CHANCES_K.brutal*n-CHANCES_K.pot*m)};
/* trois pourcentages entiers qui font toujours 100 (plus fort reste) */
function pctVND(ch){const x=[ch.v*100,ch.n*100,ch.d*100],s=x[0]+x[1]+x[2]||1,y=x.map(q=>q*100/s),f=y.map(Math.floor);let r=100-f[0]-f[1]-f[2];
  [0,1,2].sort((a,b)=>(y[b]-f[b])-(y[a]-f[a])||a-b).forEach(k=>{if(r>0){f[k]++;r--}});return{v:f[0],n:f[1],d:f[2]}}
const NOM_CONS={prudent:'prudente',normal:'normale',brutal:'brutale'};
const EXPL_NOMS={capitaine:'Le capitaine',rodage:'Le collectif' /* 21/12 (lisibilité) : avant « Le rodage », qui se confondait avec le palier « Rodée » */,executants:'Vos joueurs clés' /* 21/12 (lisibilité) : pas de jargon */,automatismes:'Les automatismes',talent:'Le talent',forme:'La fraîcheur',marque:'Les marquages',effectif:'L\'effectif complet',etats:'La composition',strat:'Le stratège',
  plan:'Le plan de jeu',duel:'Le duel des plans',styles:'Le duel des styles',atouts:'Peuples, piliers et légendes',domicile:'Le terrain',verrou:'Le verrou adverse',philo:'La philosophie du club',cible:'La cible dans le dos',consigne:'La consigne',rudesse:'Les coups',arbitre:'L\'arbitre',possession:'La possession',mitemps:'Le plan de mi-temps',bonus:'Le bonus du jour'};
/* Labo 10/10 (tour 4) : le fait du match qui explique le résultat (vu du camp i) : une expulsion, une blessure, un joueur en feu, un plan contré,
   l'arbitre, le réalisme, et à défaut le but décisif (ou l'égalisation) avec son buteur et sa minute. Jamais « le ballon a rebondi ». */
/* Labo 10/10 (t5) : chaque fait porte le camp qu'il AVANTAGE (pour) et ses événements (evs). On ne retient que les faits qui vont dans le sens
   du titre : victoire → un fait pour vous ; défaite → pour eux ; nul décevant (vous étiez favoris) → pour eux ; nul arraché → pour vous ;
   nul entre équipes proches → n'importe lequel. Il y en a toujours un (à défaut : ouverture du score, réalisme, défenses). Vérifié par multijoueur/test_pourquoi.js. */
/* t7 : « la 1re minute » (et non « 1e ») ; le sexe d'un joueur cité dans un événement (camp k du match res), pour accorder « sorti(e) » */
const ordM=m=>{m=m||1;return m===1?'1re':m+'e'};
function sexeEv(S,res,k,nom){const T=S&&S.teams&&S.teams[k===0?res.dom:res.ext];const p=T&&T.joueurs.find(q=>q.nom===nom);return p?p.sexe:null}
function faitDuMatch(S,res,i,r,fac,want){const o=1-i,ev=res.ev||[];const W=r==='v'?i:r==='d'?o:null;
  if(want===undefined)want=W;
  const vous=k=>k===i,de=(k,a,b)=>vous(k)?a:b;
  const buts=ev.filter(e=>e.k==='but'||e.k==='penalty'||e.k==='douce');
  const rg=k=>ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2'));
  const civ=k=>ev.filter(e=>e.c!==k&&e.v&&['blesse','grave','mort'].includes(e.k)); /* les joueurs du camp k sortis sur blessure */
  const L=[];const add=(k,p,pour,t,evs)=>L.push({k,p,pour,t:elid(t),evs:evs||[]});
  /* ce que le fait a coûté au camp k (qui l'a subi) */
  const cout=(k,plur)=>W!=null?de(k,plur?' vous ont coûté le match':' vous a coûté le match',plur?' leur ont coûté le match':' leur a coûté le match')
    :want===o&&k===i?(plur?' vous ont privés de la victoire':' vous a privés de la victoire'):want===i&&k===o?(plur?' les ont privés de la victoire':' les a privés de la victoire'):(plur?' ont pesé':' a pesé');
  [i,o].forEach(k=>{const R_=rg(k);if(R_.length)add('rouge',30-Math.min(R_[0].m,60)/4+(R_.length-1)*10+(W==null?0:5),1-k,(R_.length>1?pl(R_.length,'expulsion')+' '+de(k,'chez vous','chez eux'):'l\'expulsion de '+R_[0].j+' ('+ordM(R_[0].m)+' minute)')+cout(k,R_.length>1),R_);
    const C_=civ(k),G_=C_.filter(e=>e.k==='grave'||e.k==='mort');const Co=civ(1-k).length;
    if(G_.length)add('blessure',24,1-k,G_[0].v+' est sorti'+(sexeEv(S,res,k,G_[0].v)==='f'?'e':'')+(G_[0].k==='mort'?' pour ne plus revenir':' sur civière')+' à la '+ordM(G_[0].m)+' minute'+(W==null?de(k,' (chez vous)',' (chez eux)'):de(k,' et vous ne vous en êtes pas remis',' et ils ne s\'en sont pas remis')),[G_[0]]);
    else if(C_.length>=Co+2)add('blessure',20,1-k,de(k,'vous avez','ils ont')+' fini à bout de bras ('+C_.length+' sortis sur blessure, dont '+C_[0].v+')',C_);
    /* occasions manquées par un joueur du camp k */
    {const rat={};ev.filter(e=>e.k==='occasion'&&e.c===k&&e.j).forEach(e=>{rat[e.j]=(rat[e.j]||0)+1});const mal=Object.keys(rat).sort((a,b)=>rat[b]-rat[a])[0];
      if(mal&&rat[mal]>=2)add('manque',9+2*rat[mal],1-k,mal+de(k,' (chez vous)',' (chez eux)')+' a manqué '+rat[mal]+' occasions',ev.filter(e=>e.k==='occasion'&&e.c===k&&e.j===mal))}});
  if(W!=null){const bw=buts.filter(e=>e.c===W),n={};bw.forEach(e=>{n[e.j]=(n[e.j]||0)+1});const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
    if(top&&n[top]>=2)add('eclat',18+6*(n[top]-2),W,(n[top]>=3?'le triplé':'le doublé')+' de '+top+de(W,' a fait la différence',' a fait la différence pour eux'),bw.filter(e=>e.j===top));
    const vv=vpDe(res,i),dl=(fac||[]).find(f=>f.c==='plan'&&(W===i?f.pts>0:f.pts<0))&&vv.contre===(W===i?'pour':'contre')&&vv.etat===vv.contre;if(dl)add('plan',14,W,typeof VP_DUEL_CL!=='undefined'?gzTour(S,'vpDl'+(vous(W)?1:0),VP_DUEL_CL[vous(W)?'pour':'contre']):de(W,'votre plan contrait le leur','leur plan contrait le vôtre')); /* 21/12 : tournures variées */ /* 18/12 : seulement si le verdict unique le dit */
    const sW=res.st[W],sL=res.st[1-W];if(sW&&sW.aveugle&&!sW.scandale)add('arbitre',16,W,'l\'arbitre a fermé les yeux sur '+pl(sW.aveugle,'faute')+de(W,' (pour vous)',' (pour eux)'));
    const fin=k=>{const x=res.st[k];return x&&x.occ?res.score[k]/x.occ:0};if(sW&&sL&&sL.occ>sW.occ&&res.score[W]-res.score[1-W]<=2)add('domination',11,W,de(W,'ils ont eu plus d\'occasions ('+sL.occ+' contre '+sW.occ+') mais vous avez été plus tranchants devant','vous avez eu plus d\'occasions ('+sL.occ+' contre '+sW.occ+') mais ils ont été plus tranchants devant : '+pl(res.score[W],'but')+' sur '+pl(sW.occ,'occasion')));
    if(sW&&sL&&sW.occ&&fin(W)>fin(1-W)+.15)add('realisme',12,W,de(W,'vous avez été plus réalistes','ils ont été plus réalistes')+' ('+pl(res.score[W],'but')+' sur '+pl(sW.occ,'occasion')+')')}
  /* les buts : le décisif (victoire/défaite), l'égalisation et l'ouverture du score (nul) */
  {let a=0,b=0,dec=null,eg=null,ouv=null;buts.slice().sort((x,y)=>(x.m||0)-(y.m||0)).forEach(e=>{if(!ouv)ouv=e;if(e.c===0)a++;else b++;if(a===b)eg=e;if(W!=null&&((W===0&&a===res.score[1]+1&&e.c===0)||(W===1&&b===res.score[0]+1&&e.c===1)))dec=dec||e});
    if(dec)add('but',5,W,'le but de '+dec.j+' à la '+ordM(dec.m)+' minute'+de(W,' a fait la différence',' a fait la différence pour eux'),[dec]);
    if(W==null&&eg)add('but',5,eg.c,(eg.c===i?'votre':'leur')+' égalisation, signée '+eg.j+' à la '+ordM(eg.m)+' minute',[eg]);
    if(W==null&&ouv&&eg&&ouv.c!==eg.c&&!(want===i&&ouv.c===i))add('ouverture',4,ouv.c,(ouv.c===i?'vous avez':'ils ont')+' même mené au score (but de '+ouv.j+' à la '+ordM(ouv.m)+' minute)',[ouv])}
  /* le réalisme et les défenses (toujours disponibles pour un nul) */
  if(W==null){const sa=res.st[i]||{},sb=res.st[o]||{},oa=sa.occ||0,ob=sb.occ||0;
    if(!buts.length&&want==null)add('defense',4,null,'les deux défenses ont tout fermé ('+nbTxt(oa+ob,'occasion','occasions','aucune occasion')+' en tout)');
    add('realisme',3,o,(res.score[i]?(res.score[i]<oa?'vous n\'avez marqué que '+pl(res.score[i],'but')+' sur '+pl(oa,'occasion'):'leur défense ne vous a laissé que '+pl(oa,'occasion')) /* 22/12 : plus de « 3 buts sur 3 occasions » présenté comme un manque */:(oa?'leur défense a tenu ('+pl(oa,'occasion')+' pour vous, aucune au fond)':'leur défense ne vous a laissé aucune occasion')));
    add('realisme',3,i,(res.score[o]?(res.score[o]<ob?'ils n\'ont marqué que '+pl(res.score[o],'but')+' sur '+pl(ob,'occasion'):'votre défense ne leur a laissé que '+pl(ob,'occasion')):(ob?'votre défense a tenu ('+pl(ob,'occasion')+' pour eux, aucune au fond)':'votre défense ne leur a laissé aucune occasion')))}
  const ok=L.filter(f=>want==null?true:f.pour===want);ok.sort((x,y)=>y.p-x.p);return ok[0]||null}
/* 01/01/2027 (Juju : « que la barre de la gazette soit la vraie… trop décevant quand les joueurs voient autre chose ») : LES VRAIES CHANCES.
   Juste avant le coup d'envoi, on rejoue CE match (mêmes joueurs, mêmes plans, mêmes ordres des deux côtés) des dizaines de fois sur des copies, avec un hasard à part,
   et on compte. La gazette annonce ce compte, mêlé à la formule d'avant (qui vaut une quarantaine de matchs rejoués : mesure labo10/barre_0101.md).
   Aucun tirage pris au vrai match : les résultats ne changent pas. En solo, le téléphone rejoue le match (80 fois). En ligue, une fonction du serveur a 2 secondes de calcul :
   avant la journée, `matchsAPrevoir` relève les matchs, chacun est rejoué 250 fois par une AUTRE fonction (« chances », en parallèle : chancesMatch), et `VRAI.pre` les rend ici.
   Si l'une ne répond pas à temps : la formule seule, et la journée se joue quand même. */
const VRAI_K={on:true,ligue:0 /* rejoués sur place (mesures) */,serveur:250,solo:80,formule:45,sans:['album','marcheP','vest','candidats','attente','prets','deuils','virements','regP','gazettes','histOr','cadeaux','inter']};
const VRAI={pre:null,capt:null}; /* pre = {'dom-ext':{n,v,d}} ; capt = la liste où l'on relève les matchs (puis on s'arrête : vraiFin) */
const vraiGel=T=>T&&T.gest?Object.assign({},T,{gest:Object.fromEntries(Object.entries(T.gest).filter(([k])=>!VRAI_K.sans.includes(k)))}):T;
const vraiFin=()=>{if(VRAI.capt)throw VRAI};
function vraiRejouer(S,a,b,o,n,g){const vraiR=R,vS=_S,off=EXPL_OFF;let v=0,d=0;
  try{EXPL_OFF=true;_S=S;for(let k=0;k<n;k++){R=graine(7919*k+g);const r=simMatch(S,JSON.parse(a),JSON.parse(b),JSON.parse(o));if(r.score[0]>r.score[1])v++;else if(r.score[0]<r.score[1])d++}return{n,v,d}}
  catch(e){return null}finally{R=vraiR;_S=vS;EXPL_OFF=off}}
function vraiesChances(S,A,B,oo){if(!VRAI_K.on||EXPL_OFF||!A||!B||!(estH(A)||estH(B)))return null;
  const a=JSON.stringify(vraiGel(A)),b=JSON.stringify(vraiGel(B)),o=JSON.stringify(oo),g=(S.saison||1)*100003+(S.jour||0)*1009+(A.id||0)*31+(B.id||0)*77;
  if(VRAI.capt){VRAI.capt.push({cle:A.id+'-'+B.id,a,b,o,g});return null}
  if(VRAI.pre&&VRAI.pre[A.id+'-'+B.id])return VRAI.pre[A.id+'-'+B.id];
  const n=S.multi?VRAI_K.ligue:VRAI_K.solo;return n?vraiRejouer(S,a,b,o,n,g):null}
/* ligue, au serveur : les matchs d'amis de la journée qui vient, sans la jouer (sur une copie, hasard rendu) ; chacun est un paquet autonome pour chancesMatch */
function matchsAPrevoir(S,ordres){const vraiR=R,vS=_S,L=[];
  try{const X=JSON.parse(JSON.stringify(S));_S=X;VRAI.capt=L;R=graine((S.saison||1)*977+(S.jour||0)*31+5);jouerJournee(X,JSON.parse(JSON.stringify(ordres||{})))}catch(e){if(e!==VRAI)return[]}finally{VRAI.capt=null;R=vraiR;_S=vS}
  const maigre={};Object.keys(S).forEach(k=>{if(k==='teams'||k==='srv'||S[k]===undefined)return;const j=JSON.stringify(S[k]);if(j&&(j.length<4000||k==='calendrier'))maigre[k]=S[k]});
  maigre.teams=S.teams.map(T=>({id:T.id,nom:T.nom,court:T.court,humain:T.humain,pts:T.pts,j:T.j,g:T.g,n:T.n,p:T.p,bp:T.bp,bc:T.bc,serie:T.serie,joueurs:[],gest:{}}));
  return L.map(x=>Object.assign({S:maigre},x))}
function chancesMatch(q,n){return q&&q.S&&q.a&&q.b?vraiRejouer(q.S,q.a,q.b,q.o,Math.min(300,n||VRAI_K.serveur),q.g|0):null}
function melerChances(res,i,f){const q=res.vraies;if(!q||!q.n)return f;const K=VRAI_K.formule,N=q.n+K,v=((i?q.d:q.v)+K*f.v)/N,d=((i?q.v:q.d)+K*f.d)/N;return{v,d,n:Math.max(0,1-v-d)}}
function expliquerMatch(S,res,i){
  const F=res.facteurs;if(!F)return null;const o=1-i;
  /* des tournures qui varient d'un match à l'autre, sans toucher au hasard des matchs */
  const h0=(res.public||0)+res.score[0]*7+res.score[1]*13;let hk=0;const vr=L=>L[(h0+(hk++)*5)%L.length];
  const lg=x=>x?.5*(Math.log(x.a)+Math.log(x.d)):0;
  const cles=new Set(['talent']);[0,1].forEach(k=>Object.keys(F[k]).forEach(c=>{if(c!=='_talent')cles.add(c)}));
  const val=(k,c)=>c==='talent'?lg(F[k]._talent):lg(F[k][c]);
  const contrib={};let z=0;cles.forEach(c=>{contrib[c]=val(i,c)-val(o,c);z+=contrib[c]});
  if(contrib.plan)z-=contrib.plan*(1-CHANCES_K.plan); /* 23/12 : le bonus propre du plan ne compte plus dans le pourcentage (voir CHANCES_K) */
  /* 18/12 : « le plan de jeu » = UN facteur (plan de base × contre, sur tout le match), lu dans le verdict unique (res.vp) */
  if(cles.has('plan')||cles.has('duel')){const vv=vpDe(res,i);contrib.plan=res.vp?vv.x:(contrib.plan||0)+(contrib.duel||0);delete contrib.duel;cles.delete('duel');cles.add('plan')}
  if(res.styleZ&&(res.styleZ[0]||res.styleZ[1])){z-=contrib.style||0;contrib.style=res.styleZ[i]-res.styleZ[o];z+=contrib.style;cles.add('style')} /* 21/12 : le style, sur tout le match */
  const tz=res.rapport?Math.log(res.rapport[i])+Math.log(res.rapport[o]):0;const kh=chancesHasard(res),chF=chancesZ(z,tz,kh),ch=melerChances(res,i,chF); /* 01/01 : chF = la formule (le poids de chaque facteur), ch = le chiffre annoncé (le match rejoué) */
  const st=res.st[i],so=res.st[o];const TA=S.teams[i===0?res.dom:res.ext],TB=S.teams[i===0?res.ext:res.dom];
  const F2={Cogneur:'cogneurs',Coureur:'coureurs',Passeur:'passeurs'};
  const fort=x=>Math.abs(x)>=.12?'nettement ':Math.abs(x)>=.05?'':'un peu ';
  const texte=(c,x)=>{const pour=x>0;
    switch(c){
      case'talent':return pour?vr(['Joueur pour joueur, vos titulaires étaient '+fort(x)+'plus forts que les leurs.','Sur le papier, votre équipe était '+fort(x)+'meilleure que la leur.','Poste par poste, vos joueurs avaient '+(Math.abs(x)>=.12?'nettement ':'')+'l\'avantage.','Vos titulaires valaient '+(Math.abs(x)>=.12?'bien ':'un peu ')+'plus que les leurs.']):vr(['Joueur pour joueur, leurs titulaires étaient '+fort(x)+'plus forts que les vôtres.','Sur le papier, leur équipe était '+fort(x)+'meilleure que la vôtre.','Poste par poste, leurs joueurs avaient '+(Math.abs(x)>=.12?'nettement ':'')+'l\'avantage.','Leurs titulaires valaient '+(Math.abs(x)>=.12?'bien ':'un peu ')+'plus que les vôtres.']);
      case'forme':{/* t5 : l'écart de forme moyenne n'est cité comme cause que s'il dépasse 3 points ; sinon, c'est la forme DU JOUR qui a parlé */const df=st.formeMoy-so.formeMoy,net=Math.abs(df)>3;
        if(!net)return(df===0?'Même forme moyenne au coup d\'envoi ('+st.formeMoy+' de chaque côté) : ':'Forme moyenne presque égale au coup d\'envoi ('+st.formeMoy+' contre '+so.formeMoy+') : ')+(pour?(df<0?'vos joueurs ont pourtant mieux tenu physiquement ce jour-là.':'vos joueurs ont mieux tenu physiquement ce jour-là.'):(df>0?'les leurs ont pourtant mieux tenu physiquement ce jour-là.':'les leurs ont mieux tenu physiquement ce jour-là.'));
        return'Forme moyenne au coup d\'envoi : '+st.formeMoy+' chez vous, '+so.formeMoy+' chez eux. '+(pour?(df<0?'Mais vos joueurs étaient dans un grand jour, eux moins.':vr(['Vos jambes étaient plus fraîches.','Vos joueurs avaient plus de souffle.','Ils ont fini le match en tirant la langue, pas vous.','La fraîcheur était de votre côté.'])):(df>0?'Mais vos joueurs n\'étaient pas dans un grand jour.':vr(['Vos joueurs étaient plus fatigués.','Vos jambes étaient plus lourdes que les leurs.','Ils avaient plus de souffle que vous.','La fatigue a pesé dans votre camp.'])))}
      case'marque':{const L=res.marques.filter(m=>!m.relais).map(m=>m.c===i?'vous avez marqué '+m.nom+(m.parNom?' (avec '+m.parNom+(m.role==='cogne'?', qui l\'a cogné':m.role==='colle'?', qui l\'a collé':'')+')':''):'votre joueur '+m.nom+' était '+(m.role==='cogne'?'cogné':m.role==='colle'?'collé':'marqué')+(m.parNom?' par '+m.parNom:' par eux'));return(L.length?L.join(', ').replace(/^./,x=>x.toUpperCase())+'. ':'')+(pour?'Le marquage a tourné à votre avantage.':'Le marquage vous a plutôt coûté.')}
      case'effectif':return pour?'Ils ont dû aligner '+pl(res.stag[o],'stagiaire')+' faute de joueurs valides.':'Vous avez dû aligner '+pl(res.stag[i],'stagiaire')+' faute de joueurs valides.';
      case'etats':{/* LABO (15/12) : un malus n'est plus présenté comme un apport */const bon=k=>[...new Set(res.etats[k]||[])].filter(n=>!(res.etatsMal[k]||[]).includes(n)),mal=k=>[...new Set(res.etatsMal[k]||[])];
        return pour?(bon(i).length?'Votre composition vous donnait : '+bon(i).join(', ')+(mal(i).length?' ; mais '+mal(i).join(', ')+' vous a coûté':'')+'.':'Leur composition était déséquilibrée'+(mal(o).length?' ('+mal(o).join(', ')+')':'')+'.')
          :(mal(i).length?'Votre composition était déséquilibrée : '+mal(i).join(', ')+(bon(i).length?' (malgré '+bon(i).join(', ')+')':'')+'.':'Leur composition leur donnait : '+(bon(o).length?bon(o).join(', '):'plus que la vôtre')+'.')}
        return pour?(res.etats[i].length?'Votre composition vous donnait : '+[...new Set(res.etats[i])].join(', ')+'.':'Leur composition était déséquilibrée'+(res.etatsMal[o].length?' ('+[...new Set(res.etatsMal[o])].join(', ')+')':'')+'.'):(res.etatsMal[i].length?'Votre composition était déséquilibrée : '+[...new Set(res.etatsMal[i])].join(', ')+'.':'Leur composition leur donnait : '+[...new Set(res.etats[o])].join(', ')+'.');
      case'rodage':{const d=(res.rodD||[])[i]||{},e=(res.rodD||[])[o]||{};const L=[];if(d.au==='+')L.push(d.g>=NB_TIT?'toute votre équipe joue ensemble les yeux fermés':d.g>=2?d.g+' de vos titulaires jouent ensemble les yeux fermés':'vos titulaires jouent ensemble depuis longtemps');if(d.ex==='+')L.push('vos joueurs clés connaissent leur affaire');else if(d.ex==='-')L.push('votre plan reposait sur vos postes les moins forts');if(d.mk==='+')L.push('votre plan est bien maîtrisé');else if(d.mk==='-')L.push('votre plan n\'était encore qu\'au Brouillon');
        const tx=L.length?majInit(L.join(', '))+'.':'';return pour?vr(['Un collectif bien huilé : ','Le collectif a parlé : ','Ça se voit quand une équipe a ses habitudes : '])+(tx||'votre collectif était plus huilé que le leur.'):vr(['Un collectif moins huilé que le leur : ','Le collectif était de leur côté : ','Ils avaient plus d\'habitudes que vous : '])+(tx||'leur collectif était plus huilé que le vôtre.')}
      case'capitaine':{const b=(res.bras||[])[i],a=(res.bras||[])[o],pn=x=>x?x.nom.split(' ')[0]:'';const lui=b?pn(b)+(b.vice?' (vice-capitaine)':''):'';
        return pour?(b?vr(['Le brassard au bras de '+lui+' : vos joueurs savaient qui suivre.','Un vrai capitaine, '+lui+' : ça tient une équipe.','Avec '+lui+' au brassard, votre équipe avait une voix.']):'Leur capitaine n\'a pas pesé.')
          :(a?vr(['Leur capitaine, '+pn(a)+', tenait mieux son équipe que le vôtre.','Le brassard pesait plus lourd chez eux ('+pn(a)+').']):'Votre capitaine n\'a pas pesé.')+(b&&b.sorti?' Et '+lui+' est sorti'+(b.sexe==='f'?'e':'')+' en cours de match : vos joueurs ont perdu leurs repères.':'')} /* 21/12 */
      case'executants':{const x=(res.exe||[])[i],tq=x&&x.k===res.tactique[i]?hommesTexte(x.k):'',M=tq?majInit(tq):''; /* 01/01 : le plan d'en face n'est jamais nommé */
        return pour?(x&&x.s>1&&tq?vr([M+' a porté votre plan.','Votre plan avait les bons joueurs : '+tq+' a fait la différence.','Un plan taillé pour votre équipe : '+tq+' y a compté.','Le plan reposait sur '+tq+', et ça tenait debout.',
            'Vous avez choisi un plan qui vous ressemble : '+tq+', ça ne s\'invente pas.',M+' : voilà ce que votre plan demandait, et vous l\'aviez.','Avec '+tq+', ce plan-là prend une autre allure.','En face, ils ont surtout découvert '+tq+'.'])
          :vr(['Leur plan demandait des qualités que leurs joueurs n\'ont pas.','Leurs joueurs n\'étaient pas faits pour ce plan-là.','Leur idée était bonne, mais pas pour cette équipe-là.','Leur plan méritait d\'autres joueurs.','Ils ont demandé à leurs joueurs ce qu\'ils ne savent pas faire.']))
          :(x&&x.s<-1&&tq?vr(['Votre plan repose sur '+tq+' : ce soir, c\'était un peu court.',M+' n\'a pas suffi à porter votre plan.','Ce plan vit par '+tq+', et il en manquait ce soir.',
            'Le plan était bon, mais '+tq+' ne suivait pas.','Pour jouer comme ça, il faudrait travailler '+tq+'.'])
          :vr(['Leur plan collait mieux à leurs joueurs que le vôtre aux vôtres.','Ils avaient exactement les joueurs qu\'il fallait pour leur plan.','Leur plan était fait pour eux, et ça s\'est vu.','Chacun chez eux faisait ce qu\'il sait faire de mieux.','Leurs joueurs semblaient nés pour ce plan-là.']))}
      case'automatismes':return pour?vr(['Vos titulaires jouent ensemble depuis longtemps : ils se trouvent les yeux fermés, pas eux.','Des automatismes que l\'argent n\'achète pas : vos joueurs se connaissent par cœur.','Vos joueurs savaient où était le coéquipier avant même de lever la tête.']):vr(['Leurs titulaires jouent ensemble depuis longtemps : ils se trouvent les yeux fermés.','Ils se connaissent par cœur ; vos joueurs, eux, se cherchaient encore.','Leur équipe tourne ensemble depuis des mois : ça s\'est vu.']); /* 21/12 */
      case'style':{const L=(res.spe||[])[i]||[],nm=L.map(x=>STYLE[x]?STYLE[x].nom:'').filter(Boolean),aLeur=!!((res.spe||[])[o]||[]).length; /* 21/12 : le style (spécialisations) ; celui de l'adversaire n'est jamais nommé */
        return(pour?(nm.length?majInit(vr(SPE_TXT_MOI)(etListeM(nm)))+(aLeur?' Le leur, moins.':'.'):vr(['Leur jeu avait une patte bien à eux, et elle vous a moins réussi qu\'à eux.','Leur style de jeu ne leur a pas réussi ce soir.'])):(aLeur?vr(['Leur jeu avait une patte bien à eux, et elle a pesé.','Ils ont un style à eux, travaillé à force de matchs : il a fait la différence.']):'')+(nm.length?' Votre « '+etListeM(nm)+' » vous a coûté ce soir : '+STYLE[L[L.length-1]].moins.toLowerCase().replace(/\.$/,'')+'.':'')).trim()||'Le style de jeu a pesé.'}
      case'strat':return pour?'Votre stratège avait vu juste sur leur consigne, et vous l\'avez suivi.':'Leur stratège avait vu juste sur votre consigne.';
      case'plan':return textePlan(S,res,i).long; /* 18/12 : le verdict unique */
      case'duel':{const vw=S.teams[i===0?res.dom:res.ext],cacheU=(S.amicalMasque||S.multi)&&estH(S.teams[i===0?res.ext:res.dom]) /* Labo 10/10 (t4) : le secret ne vaut que pour un ami, jamais pour l'ordinateur (même à l'amical) */,t=(S.amicalMasque?'plan tenu secret':nomTacPour(vw,(res.tac0||res.tactique)[i])).toLowerCase(),u=(cacheU?'plan':nomTacPour(vw,(res.tac0||res.tactique)[o])).toLowerCase(); /* Labo 10/10 : le plan d'un ami n'est jamais nommé */const fq=res.duel&&res.duel[pour?i:o],pc=Math.round((CONTRE_BONUS-1)*100*(fq>0&&fq<1?fq:1)*((res.kC||[])[pour?i:o]||1)); /* 21/12 : selon la maîtrise (kContre) */return pour?'Votre '+t+' contrait leur '+u+' : +'+pc+' % pour vous.':'Leur '+u+' contrait votre '+t+' : +'+pc+' % pour eux.'}
      case'styles':{const a=res.styles&&res.styles[i],b=res.styles&&res.styles[o];return a&&b?(pour?'Vos '+F2[a]+' avaient l\'ascendant sur leurs '+F2[b]+'.':'Leurs '+F2[b]+' avaient l\'ascendant sur vos '+F2[a]+'.'):(pour?'Votre style de jeu prenait le dessus sur le leur.':'Leur style de jeu prenait le dessus sur le vôtre.')}
      case'cumul':return pour?'Leurs bonus s\'empilaient tellement qu\'ils ont perdu en efficacité (au-delà de +35 %, chaque bonus compte moitié).':'Vos bonus s\'empilaient tellement qu\'ils ont perdu en efficacité (au-delà de +35 %, chaque bonus compte moitié).';
      case'atouts':return pour?'Vos peuples, vos piliers et vos légendes pesaient plus lourd que les leurs.':'Leurs peuples, leurs piliers et leurs légendes pesaient plus lourd que les vôtres.';
      case'philo':return pour?'Votre philosophie de forteresse : +4 % devant votre public.':'Votre philosophie de forteresse : −4 % loin de chez vous.';
      case'cible':if(S.multi)return pour?'Ils sont en haut du classement : vos joueurs voulaient se payer un gros, et ça s\'est vu.':'Vous êtes en haut du classement : tout le monde veut se payer votre club, et ils ont joué au-dessus de leur niveau.';return pour?'Face au leader, vos joueurs se sont sublimés : +'+Math.round((CIBLE.k-1)*100)+' %, la cible dans le dos.':'Le leader avait une cible dans le dos : l\'outsider s\'est sublimé (+'+Math.round((CIBLE.k-1)*100)+' %).';
      case'domicile':return pour?'Vous jouiez à domicile : +5 % devant votre public.':'Ils jouaient à domicile : +5 % devant leur public.';
      case'consigne':return'Consignes : '+NOM_CONS[res.consigne[i]]+' pour vous, '+NOM_CONS[res.consigne[o]]+' pour eux. '+(res.consigne[o]==='brutal'&&res.consigne[i]!=='brutal'?'Leurs brutes faisaient hésiter vos attaquants. ':res.consigne[i]==='brutal'&&res.consigne[o]!=='brutal'?'Vos brutes faisaient hésiter leurs attaquants. ':'')+(pour?'L\'équilibre attaque-défense penchait de votre côté.':'L\'équilibre attaque-défense penchait du leur.');
      case'rudesse':return pour?vr(['Les coups du match ont tourné à votre avantage : leur banc était trop court pour remplacer les blessés, ou leurs brutes ont pris des cartons.','Le match a été rude, et c\'est vous qui en avez profité.']):vr(['Les coups du match ont tourné à leur avantage : votre banc était trop court pour remplacer les blessés, ou vos brutes ont pris des cartons.','Le match a été rude, et c\'est eux qui en ont profité.']);
      case'arbitre':return pour?'L\'arbitre penchait de votre côté.':'L\'arbitre semblait pencher de leur côté.';
      case'possession':return pour?'Vous aviez le ballon plus souvent qu\'eux.':'Ils avaient le ballon plus souvent que vous.';
      case'mitemps':return pour?'Vous aviez prévu un plan de rechange pour la mi-temps.':'Ils avaient prévu un plan de rechange pour la mi-temps.';
    }return''};
  const fac=[...cles].map(c=>{const x=contrib[c];const dv=chF.v-chancesZ(z-x,tz,kh).v;return{c,nom:EXPL_NOMS[c]||c,x,pts:Math.round(dv*100),t:texte(c,x),detail:c==='rodage'?'Le collectif réunit deux choses qui viennent en jouant : la maîtrise de votre plan (son palier : Brouillon, Rodée, Maîtrisée, Parfaite) et les automatismes (des titulaires qui jouent ensemble depuis longtemps). Le tout est plafonné : un effectif plus fort reste ce qui compte le plus.':null}})
    .filter(f=>Math.abs(f.pts)>=3).sort((a,b)=>Math.abs(b.pts)*(b.c==='domicile'?.5:1)-Math.abs(a.pts)*(a.c==='domicile'?.5:1)).slice(0,4);
  /* pendant le match */
  const pend=[];
  const sortis=k=>res.ev.filter(e=>(e.c!==k&&['blesse','grave','mort'].includes(e.k))||(e.c===k&&e.k==='armeBoum')).length;
  const rouges=k=>res.ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2')).length;
  const bi=sortis(i),bo=sortis(o),ri_=rouges(i),ro=rouges(o);
  if(bi||bo)pend.push({s:bo-bi,t:'Sortis sur blessure : '+(bi||'aucun')+' chez vous, '+(bo||'aucun')+' chez eux.'+(bi>bo+1?' Votre équipe a fini le match affaiblie.':bo>bi+1?' Ils ont fini le match affaiblis.':'')});
  if(ri_||ro)pend.push({s:ro-ri_,t:'Expulsions : '+(ri_||'aucune')+' chez vous, '+(ro||'aucune')+' chez eux.'});
  const vol=k=>res.ev.filter(e=>e.c===k&&(e.k==='penalty'||e.k==='douce')).length;
  if(res.pot[i]&&!st.scandale)pend.push({s:vol(i)+st.aveugle*.3,t:st.aveugle?'L\'arbitre acheté a fermé les yeux '+pl(st.aveugle,'fois','fois')+(vol(i)?', dont '+pl(vol(i),'but litigieux','buts litigieux'):'')+'.':'Votre pot-de-vin n\'a servi à rien : l\'arbitre n\'a rien eu à ignorer.'});
  if(st.scandale)pend.push({s:-1,t:'Votre pot-de-vin a été découvert : pas d\'arbitre complice ce jour-là.'});
  if(res.prime&&res.prime[i])pend.push({s:.5,t:'La prime de match a fait son effet : +'+PRIME.forme+' de forme au coup d\'envoi et un vestiaire remonté (+'+Math.round((PRIME.plan-1)*100)+' %).'});
  if(res.pot[o]&&so.aveugle&&!so.scandale)pend.push({s:-vol(o)-so.aveugle*.3,t:'L\'arbitre semblait très ami avec eux : '+pl(so.aveugle,'faute oubliée','fautes oubliées')+'.'});
  /* le verdict : logique, ou coup du sort ? */
  const nous=res.score[i],eux=res.score[o];const r=nous>eux?'v':nous<eux?'d':'n';
  const pRes=r==='v'?ch.v:r==='d'?ch.d:ch.n;
  const fin=k=>{const s=res.st[k];return s.occ?res.score[k]/s.occ:0};
  let verdict;
  if(pRes>=.5)verdict=vr(['Un résultat logique : c\'était l\'issue la plus probable.','Pas de surprise : c\'était le résultat le plus attendu.','Le match a suivi la logique du papier.','Rien d\'étonnant : c\'est ce qui arrivait le plus souvent.']);
  else if(pRes>=.3)verdict=vr(['Un résultat dans l\'ordre des choses, sans être écrit d\'avance.','Un résultat plausible, mais qui aurait pu tourner autrement.','Ni surprise ni évidence : une issue parmi d\'autres.']);
  else if(pRes>=.18)verdict=r==='v'?'Une victoire arrachée : vous n\'étiez pas favoris.':r==='d'?'Une défaite contre le cours des choses : vous étiez favoris.':'Un nul surprenant.';
  else verdict=r==='v'?'Un exploit : sur le papier, vous gagniez ce match moins d\'une fois sur cinq.':r==='d'?'Un vrai coup du sort : sur le papier, vous perdiez ce match moins d\'une fois sur cinq.':'Un nul très inattendu.';
  if(pRes<.3&&st.occ+so.occ>0){const fi=fin(i),fo=fin(o);if(r==='d'&&fo>fi+.25)verdict+=' Ils ont été bien plus réalistes devant le but ('+pl(res.score[o],'but')+' sur '+pl(so.occ,'occasion')+').';else if(r==='v'&&fi>fo+.25)verdict+=' Vous avez été bien plus réalistes devant le but ('+pl(nous,'but')+' sur '+pl(st.occ,'occasion')+').'}
  /* la leçon : le levier le plus coûteux que l'entraîneur pouvait toucher */
  const LECON={forme:'Faites souffler vos titulaires fatigués : repos à l\'entraînement, ou un remplaçant frais.',
    duel:'Changez de plan de jeu : l\'éclaireur lit leur style avant le match (qui marque, comment), et « Qui bat qui ? » dit lequel le contre.',
    plan:vpDe(res,i).mt==='manque'?gzTour(S,'leconMait',['Un contre se rode : jouez-le plusieurs fois avant de compter dessus, ou contrez avec un plan de votre répertoire.','Contrer, c\'est bien ; contrer avec un plan qu\'on maîtrise, c\'est mieux : regardez les jauges des disques.','Votre contre était trop neuf : choisissez de préférence un plan déjà rodé (la jauge des disques).']):vpDe(res,i).rod==='decouvre'&&vpDe(res,i).etat==='contre'?gzTour(S,'leconMait2',['Un plan qu\'on découvre coûte un peu : mieux vaut 2 ou 3 plans bien rodés que changer à chaque match.','Changer de plan à chaque match a un prix : vos joueurs le découvraient. Construisez votre répertoire (Club › Mon répertoire).']):gzTour(S,'leconPlan',['Essayez un autre plan de jeu : celui-ci profitait peu à vos titulaires.','Changez de plan : celui-ci n\'allait pas à vos titulaires.','Ce plan-là ne servait guère vos joueurs : piochez-en un autre sur le tableau noir.','Le plan ne collait pas à votre équipe : regardez lequel profite à vos titulaires avant le match.','Votre plan était un costume trop grand pour vos titulaires : changez de tailleur.','Vos joueurs ne savaient pas quoi faire de ce plan : essayez-en un qui leur ressemble.','Ce plan tirait peu de vos titulaires : la roue des plans vous en propose d\'autres.','Plan mal taillé pour vos titulaires : la prochaine fois, choisissez-en un qui met leurs forces en avant.']),
    etats:res.etatsMal[i].length?vr(['Revoyez la composition : « '+res.etatsMal[i][0]+' » vous a coûté cher (onglet Équipe).','La composition est à revoir : « '+res.etatsMal[i][0]+' » vous a plombés (onglet Équipe).','Changez un ou deux titulaires : « '+res.etatsMal[i][0]+' » a pesé contre vous (onglet Équipe).','« '+res.etatsMal[i][0]+' » vous a coûté des points : la composition se corrige dans l\'onglet Équipe.']):'Leurs états d\'équipe pesaient plus que les vôtres : des titulaires du même peuple, ou qui jouent ensemble depuis longtemps, en créent (onglet Équipe).',
    effectif:'Il vous manquait des joueurs : recrutez, ou empruntez un joueur (prêt d\'urgence) avant le match.',
    styles:'Votre style tombait mal contre le leur : mélangez davantage les postes, ou choisissez le style qui bat le leur.',
    consigne:'Une autre consigne aurait mieux équilibré votre jeu ; la barre « Vos chances » le montre avant le match.',
    marque:res.marques.some(m=>m.c===o)?'Ils ont muselé un de vos meilleurs joueurs : marquez le leur à votre tour, le duel s\'équilibre.':'Votre marquage a coûté plus qu\'il n\'a rapporté : essayez sans, ou marquez un autre joueur.',
    strat:'Un stratège plus fin aurait pu deviner leur consigne.',
    capitaine:'Un capitaine se construit : gardez le même brassard longtemps, sur un joueur ancien au club, solide dans sa tête et bien entouré.',
    rodage:'Le collectif se construit : gardez vos titulaires ensemble, rejouez souvent les mêmes 2 ou 3 plans, et choisissez-les selon vos meilleurs postes.',
    executants:(()=>{const x=(res.exe||[])[i],q=x?hommesTexte(x.k):'';return gzTour(S,'leconHommes',q?['Votre plan repose sur '+q+' : travaillez-la à l\'entraînement, ou changez de plan.'.replace('travaillez-la',/^le /.test(q)?'faites-les progresser':'travaillez-la'),'Touchez « Repose sur… » sous vos plans : l\'un d\'eux va peut-être mieux à vos joueurs.','Pour que ce plan prenne toute sa puissance, il faut relever '+q+'.','Un plan se choisit aussi selon ses joueurs : lequel est « solide » dans votre fenêtre du plan ?','Une recrue bien choisie peut changer ce plan : regardez '+q+'.']
      :['Chaque plan repose sur une qualité de certains joueurs : c\'est écrit sous le plan.','Choisissez le plan qui va avec vos joueurs : la fenêtre du plan vous dit lequel est « solide ».'])})(),
    automatismes:'Les automatismes viennent en jouant ensemble : gardez plus longtemps la même équipe titulaire.',
    rudesse:'Les coups vous ont coûté cher : gardez au moins deux remplaçants valides sur le banc, ou choisissez une consigne prudente.',
    talent:'L\'écart de talent se comble au marché et à l\'entraînement : visez les points forts du poste.'};
  const ok=c=>c==='forme'?st.formeMoy<so.formeMoy-3||st.formeMoy<60:c==='talent'?contrib[c]<-.06:c==='consigne'?contrib[c]<-.02:c==='rudesse'?(bi>0||ri_>0) /* 22/12 (relecture) : « les coups vous ont coûté cher » seulement si vous avez eu un blessé ou un expulsé */:true;
  const neg=[...cles].map(c=>({c,x:contrib[c]})).filter(f=>f.x<-.015&&LECON[f.c]&&ok(f.c)).sort((a,b)=>a.x-b.x)[0];
  /* Labo 10/10 : le bilan du plan et de la consigne (ce que le plan a fait sur le terrain) */
  let bp=null;try{bp=bilanPlan(S,res,i);if(bp)bp.lignes.forEach(t=>pend.push({s:0,t,plan:true}))}catch(e){}
  /* Labo 10/10 (tour 4) : la phrase-résumé part de l'écart entre l'attendu et ce qui s'est passé, et nomme un fait du match */
  const P=x=>Math.round(x*100),att=ch.v>ch.d+.12?'v':ch.d>ch.v+.12?'d':'=';
  const fait=faitDuMatch(S,res,i,r,fac,r==='v'?i:r==='d'?o:att==='v'?o:att==='d'?i:null);let phrase;
  if(r==='n'){phrase=(att==='v'?'Match nul décevant : vous étiez favoris ('+P(ch.v)+' chances sur 100 de gagner, '+P(ch.d)+' de perdre)':att==='d'?'Match nul arraché : ils étaient favoris ('+P(ch.d)+' chances sur 100 de vous battre, '+P(ch.v)+' de perdre)':'Match nul entre deux équipes proches ('+(P(ch.v)===P(ch.d)?P(ch.v)+' chances sur 100 de gagner de chaque côté':P(ch.v)+' contre '+P(ch.d))+')')+(fait?' ; '+fait.t:'')+'.'}
  else{const pr=P(pRes),vic=r==='v';
    phrase=(pRes>=.55?(vic?'Victoire logique':'Défaite logique')+' : '+(vic?'vous étiez favoris':'ils étaient favoris')+' ('+pr+' chances sur 100)'
      :pRes>=.3?(vic?'Victoire':'Défaite')+(vic?' : on vous la donnait '+pr+' fois sur 100':' : on vous voyait perdre '+pr+' fois sur 100')
      :(vic?(pRes<.18?'Exploit':'Victoire arrachée'):(pRes<.18?'Coup du sort':'Défaite contre le cours du jeu'))+(vic?' : on ne vous la donnait que '+pr+' fois sur 100':' : on ne vous voyait perdre que '+pr+' fois sur 100'))
      +(fait?' ; '+fait.t:'')+(pRes<.18&&(!fait||fait.k==='but')?' : rien de grave dans votre jeu, juste un de ces soirs qui arrivent environ une fois sur '+Math.max(2,Math.round(100/Math.max(1,pr))):'')+'.'}
  /* Labo 10/10 (t5) : toute la typographie passe par typoFr() (élisions, majuscule en tête de phrase) ; fait.phrase = le fait seul, en phrase */
  fac.forEach(f=>{f.t=typoFr(f.t)});pend.forEach(x=>{x.t=typoFr(x.t)});verdict=typoFr(verdict);phrase=typoFr(phrase);
  if(fait){fait.t=elid(fait.t);fait.phrase=typoFr(fait.t)+'.';fait.sens=fait.pour==null?0:fait.pour===i?1:-1;fait.titre=r==='n'?(att==='v'?'decevant':att==='d'?'arrache':'proches'):r}
  const pc=pctVND(ch);
  return{v:pc.v,n:pc.n,d:pc.d,_b:{z:Math.round(z*1e4)/1e4,t:Math.round(tz*1e3)/1e3,k:kh},fac,pend,verdict,phrase,fait,surprise:pRes<(r==='n'?.18:.3),lecon:typoFr(neg?LECON[neg.c]:(bp&&bp.conseil&&r!=='v'?bp.conseil:null)),r,plan:bp};
}

/* ---------- Labo 10/10 : l'éclaireur et le bilan du plan ----------
   Pour choisir un plan en connaissance de cause, il faut lire l'adversaire. L'éclaireur ne regarde QUE ce qui est public :
   la composition probable (postes, peuples), et le style vu dans ses derniers comptes rendus (qui marque, sur passe ou non,
   les buts en contre, les cartons, les blessés, le nombre de buts). Il en déduit des tendances, comme un observateur
   dans la tribune ; la précision (le plan probable, appris des plans joués, publics après le match) est l'affaire du stratège. */
const OBS_MAX=6;
/* le résumé public d'un match, gardé pour chaque club (T.obs, 6 derniers matchs officiels) */
function noterObs(S,T,res,k){if(!T||!res||!res.ev)return;const o=1-k;
  const buts=res.ev.filter(e=>e.c===k&&(e.k==='but'||e.k==='penalty'||e.k==='douce'));
  const x={s:S.saison,j:S.jour||0,g:(()=>{try{return profilClub(S.teams[k===0?res.ext:res.dom]).genre}catch(e){return null}})(),b:res.score[k],e:res.score[o],bc:buts.filter(e=>e.poste==='Coureur'&&e.k==='but').length,bp:buts.filter(e=>e.p).length,
    ecl:buts.filter(e=>e.eclair).length+res.ev.filter(e=>e.c===k&&e.k==='occasion'&&e.eclair).length,
    cr:res.ev.filter(e=>e.c===k&&e.k==='jaune').length+2*res.ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2')).length,
    bl:res.ev.filter(e=>e.c===k&&['blesse','grave','mort'].includes(e.k)&&!e.ami).length,tirs:(res.st[k]||{}).tirs||0};
  (T.obs=T.obs||[]).push(x);if(T.obs.length>OBS_MAX)T.obs=T.obs.slice(-OBS_MAX)}
const OBS_SIG={equilibre:{pc:.66,pp:.42,ecl:.01,cr:.42,tot:4.1},sol:{pc:.81,pp:.47,ecl:.01,cr:.46,tot:4},aerien:{pc:.52,pp:.7,ecl:.01,cr:.37,tot:4.55},
  mur:{pc:.63,pp:.45,ecl:.01,cr:.5,tot:3.38},pressing:{pc:.63,pp:.42,ecl:.01,cr:.72,tot:3.9},contre:{pc:.61,pp:.43,ecl:.73,cr:.48,tot:4}};
const ECL_NOMS={sol:'au sol',aerien:'par les airs',pressing:'en pressant haut',mur:'regroupés derrière (le mur)',contre:'en contre-attaque',equilibre:'sans style marqué (Équilibré)'};
/* tendances de l'adversaire : chances (sur 100) qu'il joue chaque plan, et pourquoi. Trois sources, toutes publiques :
   1. sa composition (ce qu'elle permet, y compris une formation spéciale de peuple : trois elfes, trois nains…) ;
   2. son style vu dans ses derniers matchs (surtout contre des équipes qui ressemblent à la vôtre) ;
   3. votre propre dernier match : un entraîneur rusé l'a peut-être étudié pour le contrer. */
function tendancesAdv(S,adv,T){const P=onzeDe(adv).tit.filter(p=>!p.temp),cp=compterPostes(P),L=(adv.obs||[]).filter(x=>x.s===S.saison||x.s===S.saison-1).slice(-5),n=L.length;
  const monGenre=T&&niv(T,'strat')>=3?profilClub(T).genre:null; /* 27/12 : comparer avec une équipe comme la mienne (et la réputation de leur entraîneur) : stratège Excellent */
  const w={equilibre:1.2,sol:cp.Coureur>=2?2:.3,aerien:cp.Passeur>=1?1.6:.3,pressing:1.1,mur:cp.Cogneur>=3?1.5:1,contre:1.1}; /* l'a priori : ce que permet sa composition */
  const ind={};
  if(n){const pw=x=>x.g&&x.g===monGenre?2:1,W=L.reduce((s,x)=>s+pw(x),0),sum=k=>L.reduce((s,x)=>s+(x[k]||0)*pw(x),0)*n/W;
    const B=sum('b'),Ec=sum('ecl'),pc=B?sum('bc')/B:0,pp=B?sum('bp')/B:0,cr=sum('cr')/n,tot=(B+sum('e'))/n;
    if(Ec>=.9){w.contre*=1+3*Ec/n;ind.contre=pl(Math.round(Ec),'contre éclair','contres éclairs')}
    if(pc>=.74&&B>=2){w.sol*=1+5*(pc-.62);ind.sol=Math.round(pc*100)+' % de leurs buts marqués par des coureurs'}
    if(pp>=.58&&B>=2){w.aerien*=1+5*(pp-.45);ind.aerien=Math.round(pp*100)+' % de leurs buts sur une passe'}
    if(cr>=.6){w.pressing*=1+1.6*(cr-.4);ind.pressing=String(Math.round(cr*10)/10).replace('.',',')+' carton(s) par match'}
    if(tot<=3.4){w.mur*=1+.9*(3.8-tot);ind.mur='seulement '+String(Math.round(tot*10)/10).replace('.',',')+' buts par match (les deux équipes)'}
    if(L.some(x=>x.g===monGenre))ind.genre='ils ont déjà affronté des équipes comme la vôtre'}
  /* la lecture fine : la vraisemblance de chaque plan de base au vu des comptes rendus (signatures mesurées sur 2 000 matchs simulés) */
  if(n){const pw=x=>x.g&&x.g===monGenre?3:1,lf=(k,v)=>Math.log(Math.max(1e-9,v)),poi=(x,l)=>x*Math.log(l)-l;
    Object.keys(w).forEach(k=>{const g=OBS_SIG[k];let ll=0;L.forEach(x=>{const b=x.b||0;ll+=pw(x)*(x.bc*lf(k,g.pc)+(b-x.bc)*lf(k,1-g.pc)+x.bp*lf(k,g.pp)+(b-x.bp)*lf(k,1-g.pp)+poi(x.ecl||0,g.ecl)+poi(x.cr||0,g.cr)+poi(b+(x.e||0),g.tot))});w[k]*=Math.exp(.7*ll)});
    const m=Math.max(...Object.values(w));Object.keys(w).forEach(k=>{w[k]=Math.max(w[k]/m,1e-4)})}
  let t0=Object.values(w).reduce((a,b)=>a+b,0);const p={};Object.keys(w).forEach(k=>{p[k]=.55*w[k]/t0});
  /* la formation spéciale que sa composition permet (un ami, comme l'ordinateur, la sort souvent) */
  const sch=schemasPossibles(adv,P,{dom:true,xpEst:maitriseEstimee(S,adv)}); /* 21/12 : variantes ouvertes d'après ce qu'on a vu jouer */if(sch.length){Object.keys(p).forEach(k=>{p[k]*=.45/.55});sch.forEach(k=>{p[k]=.55/sch.length});ind.schema=sch.length}
  /* l'entraîneur de l'ordinateur a une réputation (la gazette la connaît) : contre un genre d'équipe donné, il a ses habitudes. Un ami n'en a pas : seul son jeu parle. */
  if(!estH(adv)&&!adv.enLigueHumain&&adv.coach&&monGenre&&adv.coach.regles&&adv.coach.regles[monGenre]){const h=adv.coach.regles[monGenre].t;if(TACTIQUES[h]){Object.keys(p).forEach(k=>{p[k]*=.55});p[h]=(p[h]||0)+.45;ind.coach=h}
    const al=(S.hist||[]).filter(x=>x.s===S.saison&&((x.d===adv.id&&x.e===T.id)||(x.e===adv.id&&x.d===T.id))).pop();
    if(al){const k=al.d===adv.id?0:1;if(al.sc[k]>=al.sc[1-k]){const t=al.o[k].t;Object.keys(p).forEach(x=>{p[x]*=.6});p[t]=(p[t]||0)+.4;ind.aller={gagne:true,t}}else if(adv.coach.rancunier){const t=contreDe(al.o[1-k].t);Object.keys(p).forEach(x=>{p[x]*=.6});p[t]=(p[t]||0)+.4;ind.aller={gagne:false,t}}}}
  /* le piège du rusé : contrer votre dernier plan */
  let dernier=null;if(T){const h=(S.hist||[]).filter(x=>x.d===T.id||x.e===T.id).pop();if(h)dernier=h.o[h.d===T.id?0:1].t}
  if(dernier&&dernier!=='equilibre'){const c=contreDe(dernier);if(c&&c!=='equilibre'){Object.keys(p).forEach(k=>{p[k]*=.82});p[c]=(p[c]||0)+.18;ind.ruse=dernier}}
  if(S.jour>=(S.calendrier||[]).length/2&&rangDe(S,adv.id)===1){Object.keys(p).forEach(k=>{p[k]*=.8});p.mur=(p.mur||0)+.2;ind.leader=true}
  const tot=Object.values(p).reduce((a,b)=>a+b,0);Object.keys(p).forEach(k=>{p[k]=Math.round(100*p[k]/tot)});
  return{p,ind,n,dernier}}
/* le rapport de l'éclaireur, pour l'écran de préparation du match (à afficher tel quel) */
/* Labo 10/10 (tour 2) : les réglages conseillés en un geste (bouton « Régler comme le coach ») : le stratège s'il y en a un et qu'il a lu l'adversaire,
   sinon l'éclaireur (gratuit, public). Ne tire pas au sort : l'appeler ne change pas les matchs. */
/* Labo 10/10 (tour 4) : effectif trop court. Ce qui manque et comment s'en sortir, du moins cher au plus cher :
   un valide resté sur le banc (même fatigué), un joueur prêté (prêt d'urgence de la ligue, payé par elle si la caisse est vide),
   une recrue bon marché du marché (solo). Sans rien faire, des stagiaires complètent l'équipe.
   → {manque, valides, absents:[{nom,pourquoi}], phrase, options:[{k:'banc'|'pret'|'marche', id, nom, poste, prix, t}]} ou null si l'équipe est complète.
   L'interface affiche .phrase et un bouton par option ; appliquerSolutionEffectif(S,T,opt) fait 'banc' et 'pret' (le marché passe par l'achat habituel). */
function solutionEffectif(S,T){T=moiDe(S,T);if(!T||S.phase!=='saison'||S.fini)return null;
  const tit=onzeDe(T).tit,pl0=places(tit);const manque=Math.max(0,Math.ceil(NB_TIT-pl0-EPS_PL));
  const titReg=T.joueurs.filter(p=>p.titulaire&&!p.mort),absents=titReg.filter(p=>!dispo(p)).map(p=>({nom:p.nom,pourquoi:p.blesse>0?(p.sexe==='f'?'blessée':'blessé')+' pour '+pl(p.blesse,'match'):p.suspendu?'suspendu':p.conge>0?'en congé':p.attendMatch?'arrive au prochain match':'indisponible'}));
  const banc=T.joueurs.filter(p=>dispo(p)&&!tit.includes(p)&&!p.mort).sort((a,b)=>puissance(b)-puissance(a));
  if(!manque&&!(absents.length&&banc.length&&places(titReg.filter(dispo))<NB_TIT-EPS_PL))return null;
  const opts=[];
  banc.slice(0,2).forEach(p=>opts.push({k:'banc',id:p.id,nom:p.nom,poste:p.poste,prix:0,t:'Aligner '+p.nom+' ('+String(p.poste).toLowerCase()+', forme '+Math.round(p.forme)+(p.forme<55?' : fatigué, mais il tiendra':'')+')'}));
  if(manque>0){let L=[];try{L=offresPret(S,T)||[]}catch(e){}
    const pret=L.slice().sort((a,b)=>notePoste(b)-notePoste(a))[0];
    if(pret){const prix=prixPretPour(T,pret);opts.push({k:'pret',id:pret.id,nom:pret.nom,poste:pret.poste,prix,t:'Emprunter '+pret.nom+' ('+String(pret.poste).toLowerCase()+', prêt d\'urgence'+(prix?', '+prix+' po':', payé par la ligue')+')'})}
    if(!S.multi&&!S.enLigue&&typeof prixMarche==='function'){const M=(S.marche||[]).filter(p=>!p.leg&&!p.mythe&&!p.pret).map(p=>({p,prix:prixMarche(S,p)})).filter(x=>x.prix<=T.or).sort((a,b)=>a.prix-b.prix)[0];
      if(M)opts.push({k:'marche',id:M.p.id,nom:M.p.nom,poste:M.p.poste,prix:M.prix,t:'Recruter '+M.p.nom+' au marché ('+String(M.p.poste).toLowerCase()+', '+M.prix+' po)'})}}
  const phrase=manque>0?'Il vous manque '+pl(manque,'joueur valide','joueurs valides')+(absents.length?' : '+absents.map(a=>a.nom+', '+a.pourquoi).join(' ; '):'')+'. '+(opts.length?'Solution : '+opts[0].t.replace(/^./,c=>c.toLowerCase())+'.':'Sans renfort, '+pl(manque,'stagiaire')+' compléter'+(manque>1?'ont':'a')+' l\'équipe (bien plus faibles).')
    :'Des titulaires manquent ('+absents.map(a=>a.nom+', '+a.pourquoi).join(' ; ')+') : le banc peut les remplacer.';
  return{manque,valides:T.joueurs.filter(dispo).length,absents,phrase,options:opts}}
function appliquerSolutionEffectif(S,T,o){T=moiDe(S,T);if(!o)return'Rien à faire.';
  if(o.k==='banc'){const p=T.joueurs.find(x=>x.id===o.id);if(!p||!dispo(p))return'Ce joueur n\'est plus disponible.';T.joueurs.forEach(x=>{if(x.titulaire&&!dispo(x)){x.etaitTit=true;x.titulaire=false}});p.titulaire=true;delete p.reserve;return null}
  if(o.k==='pret')return emprunterJoueur(S,o.id,T);
  return'Passez par le marché pour cette recrue.'}
function planMaison(T){const L=TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret&&tacPermise(T,k)),n=k=>maitPct(T,k)+(EXE_K.on?700*executants(T,k,onzeDe(T).tit,null).e:0);const k=L.sort((a,b)=>n(b)-n(a))[0];return k&&n(k)>5?k:'equilibre'}
function reglagesConseilles(S,T){T=moiDe(S,T);const g=G(S,T),rc=g&&g.rapport,e=rapportEclaireur(S,T);
  const okT=t=>t&&TACTIQUES[t]&&(!TACTIQUES[t].secret||connaitTac(T,t));
  /* 27/12 : sans stratège (ou avec un Médiocre qui n'a rien vu), le conseil ne lit pas l'adversaire : le plan de base que vos joueurs jouent le mieux */
  const tactique=(rc&&okT(rc.tacConseil)&&rc.tacConseil)||(niv(T,'strat')>=1&&e&&okT(e.conseil)&&e.conseil)||planMaison(T);
  /* Labo 10/10 (tour 3) : la consigne du stratège d'abord (il lit la vraie consigne adverse, et la suivre donne son bonus de préparation), puis la situation vue par l'éclaireur */
  const rcOk=rc&&rc.conseil&&e&&rc.adv===e.adv;
  const consigne=(rcOk&&rc.conseil)||(e&&e.consigne&&e.consigne.k)||'normal';
  let effectif=null;try{effectif=solutionEffectif(S,T)}catch(x){effectif=null}
  let rotation=null;try{rotation=alerteFatigue(S,T)}catch(x){rotation=null}
  let prime=null;try{prime=primeConseillee(S,T)}catch(x){prime=null}
  return{tactique,consigne,source:rc&&rc.tacConseil?'strat':'eclaireur',consSource:rcOk?'strat':e&&e.consigne?'eclaireur':null,pourquoi:e&&e.consigne?e.consigne.t:null,pourquoiCourt:e&&e.consigne?e.consigne.c||null:null,effectif,rotation,prime}}
/* la consigne qu'un club joue le plus souvent (3 derniers matchs ; visible sur le terrain, donc connue de tous) */
function habitudeConsigne(S,T){const L=(S.hist||[]).filter(h=>h.o&&(h.d===T.id||h.e===T.id)).slice(-3).map(h=>h.o[h.d===T.id?0:1].c);if(L.length<2)return null;
  const n={};L.forEach(c=>{n[c]=(n[c]||0)+1});const k=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return n[k]>=2?k:null}
function rapportEclaireur(S,T,adv){if(!S||!T)return null;if(!adv){const pm=prochainMatch(S,T);adv=pm&&pm.adv}if(!adv||adv===T)return null;
  const P=onzeDe(adv).tit.filter(p=>!p.temp),cp=compterPostes(P);const nb={};P.forEach(p=>{nb[p.race]=(nb[p.race]||0)+1});
  const peuple=Object.keys(nb).sort((a,b)=>nb[b]-nb[a])[0]||null;const td=tendancesAdv(S,adv,T);
  const tri=Object.keys(td.p).sort((a,b)=>td.p[b]-td.p[a]);const top=tri[0],p1=td.p[top];
  const nomP=k=>TACTIQUES[k].secret?(connaitTac(T,k)?'la formation « '+TACTIQUES[k].nom+' »':'une formation spéciale encore inconnue'):'le plan « '+TACTIQUES[k].nom+' »';
  const menace=menaceDe(adv);
  /* le conseil : le plan qui rapporte le plus EN MOYENNE contre ces chances (contrer leur plan probable, sans tomber dans ce qui le bat) */
  const gain=k=>tri.reduce((s,x)=>s+td.p[x]*(forceBat(k,x)-forceBat(x,k)),0);
  const choix=TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret).sort((a,b)=>gain(b)-gain(a));const conseil=gain(choix[0])>6?choix[0]:'equilibre';
  const lignes=[];
  lignes.push('Composition probable : '+[cp.Cogneur&&pl(cp.Cogneur,'cogneur'),cp.Coureur&&pl(cp.Coureur,'coureur'),cp.Passeur&&pl(cp.Passeur,'passeur'),cp.Pilier&&pl(cp.Pilier,'pilier')].filter(Boolean).join(', ')+(peuple&&nb[peuple]>=3?' ; surtout des '+(RACES[peuple]?RACES[peuple].pl.toLowerCase():peuple)+' ('+nb[peuple]+')':'')+'.');
  if(menace)lignes.push('Le joueur à surveiller : '+menace.nom+' ('+menace.poste.toLowerCase()+').');
  if(!td.n)lignes.push('Aucun match d\'eux observé : il ne juge que sur la composition.');
  else{const I=['contre','sol','aerien','pressing','mur'].filter(k=>td.ind[k]);const sur=td.n>1?'Sur leurs '+td.n+' derniers matchs':'Sur leur dernier match';lignes.push(I.length?sur+' : '+I.map(k=>td.ind[k]).join(' ; ')+(td.ind.genre?' ('+td.ind.genre+')':'')+'.':sur+', rien de marquant : un jeu sans signature.')}
  if(td.ind.schema){const sk=tri.filter(k=>TACTIQUES[k].secret),con=sk.filter(k=>connaitTac(T,k)),inc=sk.length-con.length;lignes.push('Leur composition leur permet '+[con.map(nomP).join(', '),inc?(inc>1?inc+' formations spéciales que vous ne connaissez pas encore':'une formation spéciale que vous ne connaissez pas encore'):''].filter(Boolean).join(' et ')+'.')}
  if(td.ind.coach)lignes.push('Leur entraîneur a sa réputation : contre les équipes comme la vôtre, il aime '+nomP(td.ind.coach)+'.');
  if(td.ind.aller)lignes.push(td.ind.aller.gagne?'Invaincus lors de votre dernière rencontre, ils referont sans doute la même chose.':(td.ind.aller.t==='equilibre'?'Battus lors de votre dernière rencontre, leur entraîneur est rancunier ; mais votre Équilibré ne se contre pas : il devrait jouer Équilibré lui aussi.':'Battus lors de votre dernière rencontre, leur entraîneur est rancunier : il voudra contrer votre plan de ce jour-là.'));
  if(td.ind.ruse)lignes.push('Ils ont vu votre dernier match (vous jouiez '+TACTIQUES[td.ind.ruse].nom.toLowerCase()+') : un entraîneur rusé chercherait à le contrer.');
  if(td.ind.leader)lignes.push('En tête du classement, ils pourraient fermer le jeu.');
  lignes.push(p1>=30?'Le plus probable : '+nomP(top)+' ('+p1+' chances sur 100).':'Difficile de dire comment ils joueront : '+tri.slice(0,2).map(k=>nomP(k)+' ('+td.p[k]+' %)').join(' ou ')+'.');
  lignes.push(conseil==='equilibre'?'Conseil : rien ne se dégage, l\'Équilibré ne prend aucun risque.':'Conseil : '+TACTIQUES[conseil].nom+' (il contre '+tri.filter(x=>batT(conseil,x)).map(nomP).join(' et ')+').');
  /* 21/12 : la maîtrise. Celle de l'adversaire n'est qu'un indice (d'après ses plans joués, vus de tous) ; la vôtre, vous la connaissez */
  let rodage=null;if(MAITRISE_K.on){const est=maitriseEstimee(S,adv),mx=k=>maitPct(null,k,est);
    const fav=Object.keys(est).filter(k=>TACTIQUES[k]).sort((a,b)=>mx(b)-mx(a))[0],iT=indiceRodage(mx(top)),iF=fav?indiceRodage(mx(fav)):null;rodage={top:iT,fav:iF==='aveugle'||iF==='rode'?fav:null};
    const h=(S.saison||1)*3+(S.jour||0);const vr=L=>L[h%L.length];
    if(p1>=30&&iT==='aveugle')lignes.push(vr([majInit(nomP(top))+' semble chez eux au palier Parfaite : ils le jouent les yeux fermés, un contre leur fera moins mal qu\'à d\'autres.','À force de répéter '+nomP(top)+', ils le récitent par cœur (palier Parfaite) : contrez-le avec un plan que vous maîtrisez.']));
    else if(p1>=30&&iT==='rode')lignes.push(vr([majInit(nomP(top))+' semble chez eux au palier Maîtrisée : un contre mordra un peu moins.',majInit(nomP(top))+' paraît au palier Maîtrisée chez eux.']));
    else if(p1>=30&&td.n>=2&&iT==='decouvre')lignes.push(vr(['S\'ils sortent '+nomP(top)+', ce sera au Brouillon : un contre bien maîtrisé leur ferait mal.','Ils n\'ont presque jamais joué '+nomP(top)+' (Brouillon) : s\'ils s\'y risquent, ce sera sans filet.']));
    if(fav&&fav!==top&&(iF==='aveugle'||iF==='rode'))lignes.push('Leur plan fétiche : '+nomP(fav)+(iF==='aveugle'?' (palier Parfaite, joué les yeux fermés).':' (palier Maîtrisée).'));
    if(T&&conseil!=='equilibre'&&maitPct(T,conseil)<25){const alt=TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret&&k!==conseil&&batT(k,top)&&maitPct(T,k)>=50).sort((a,b)=>maitPct(T,b)-maitPct(T,a))[0];
      lignes.push(alt?'Votre '+TACTIQUES[conseil].nom.toLowerCase()+' n\'est qu\'au Brouillon ; '+TACTIQUES[alt].nom+', que vous maîtrisez, contre aussi '+nomP(top)+'.':'Votre '+TACTIQUES[conseil].nom.toLowerCase()+' n\'est encore qu\'au Brouillon : le contre sera moins fort.')}}
  const obs3=(adv.obs||[]).slice(-3),durs=obs3.reduce((s,x)=>s+x.bl+x.cr,0)/Math.max(1,obs3.length);
  /* Labo 10/10 (tour 2) : chaque consigne a SA situation (mesurée : voir labo10/moteur2.md) */
  const fragiles=P.filter(FRELE).length,coriaces=P.filter(DUR).length;
  const moiP=T?onzeDe(T).tit.reduce((x,p)=>x+puissance(p),0):0,euxP=P.reduce((x,p)=>x+puissance(p),0)||1,favori=moiP>euxP*1.12;
  /* 18/12 (étape 8) : plus de cycle des consignes : l'éclaireur conseille selon les joueurs et le rapport de forces, et dit ce qu'il attend d'eux (leur habitude), sans « contre » */
  const hab=habitudeConsigne(S,adv),outsider=euxP>moiP*1.12;
  const cons=fragiles>=3?{k:'brutal',c:'leurs joueurs sont frêles',t:'Leurs joueurs sont frêles : une consigne brutale peut les faire douter (gare aux cartons et à la fatigue).'}
    :coriaces>=3||durs>=2.2?{k:'normal',c:'des durs à cuire en face',t:'Des durs à cuire : la consigne brutale ne les impressionnera pas. Restez en normal, et gardez le ballon.'}
    :favori?{k:'prudent',c:'vous êtes favoris',t:'Sur le papier, vous êtes favoris : la consigne prudente ménage vos vedettes et ferme la boutique dès que vous menez.'}
    :outsider?{k:'brutal',c:'ils sont plus forts',t:'Sur le papier, ils sont plus forts : en brutal, vos joueurs jettent leurs tripes quand ils sont menés (gare aux cartons).'}
    :hab==='brutal'?{k:'prudent',c:'ils jouent brutal',t:'Ils jouent brutal d\'habitude : en prudent, vos joueurs prennent moins de coups (et vos vedettes finissent le match).'}:null;
  if(cons)lignes.push(cons.t);
  return{adv:adv.id,nom:adv.nom,court:adv.court,postes:cp,peuple,nbPeuple:peuple?nb[peuple]:0,menace:menace?{id:menace.id,nom:menace.nom,poste:menace.poste}:null,
    tendances:td.p,indices:td.ind,matchsVus:td.n,rodage,probable:p1>=30?top:null,conseil,conseilNom:TACTIQUES[conseil].nom,consigne:cons,lignes,
    fiabilite:Math.min(85,30+10*td.n)};
}
/* la réputation d'un entraîneur de l'ordinateur (pour la fiche du club, la gazette ou l'éclaireur) : ses habitudes, publiques. null pour un club d'ami. */
function reputationCoach(S,T){if(!T||estH(T)||!T.coach)return null;const c=T.coach, /* jamais coachDe ici : il tirerait au sort et changerait les matchs */G0=Object.keys(c.regles);const cnt={};G0.forEach(g=>{const t=c.regles[g].t;cnt[t]=(cnt[t]||0)+1});
  const fond=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],bete=G0.find(g=>c.regles[g].t!==fond),nomG={Cogneur:'les équipes de cogneurs',Coureur:'les équipes de coureurs',Passeur:'les équipes de passeurs',equilibre:'les équipes classiques'};
  const cons=c.regles[G0.find(g=>c.regles[g].t===fond)].c;
  const t='Chez '+T.court+', l\'entraîneur '+(fond==='equilibre'?'ne prend pas de risques (Équilibré)':'ne jure que par '+(fond==='mur'?'le Mur défensif':fond==='contre'?'la Contre-attaque':fond==='sol'?'le Jeu au sol':fond==='aerien'?'le Jeu aérien':'le Pressing'))
    +(cons==='brutal'?', et il aime que ça cogne':cons==='prudent'?', en ménageant ses joueurs':'')+'.'+(bete?' Mais contre '+nomG[bete]+', il change de plan.':'')+(c.rancunier?' Rancunier : battez-le à l\'aller, il voudra se venger au retour.':'');
  return{plan:fond,consigne:cons,bete:bete||null,rancunier:!!c.rancunier,texte:t}}
/* après le match : pourquoi votre plan a marché ou non (privé au club i ; le nom du plan d'un AMI adverse n'est jamais écrit) */
function bilanPlan(S,res,i){if(!res||!res.tactique)return null;const o=1-i,t=res.tactique[i],u=res.tactique[o],st=res.st[i]||{},so=res.st[o]||{};
  const advT=S.teams[i===0?res.ext:res.dom],moiT=S.teams[i===0?res.dom:res.ext];
  const cache=!!(S.multi&&estH(advT))||!!S.amicalMasque;const nomU=cache?'leur plan':'leur '+nomTacPour(moiT,u).toLowerCase(),nomT=(TACTIQUES[t]||TACTIQUES.equilibre).nom;
  const pctF=f=>Math.round((CONTRE_BONUS-1)*100*(f>0&&f<1?f:1));const L=[];let s=0;
  /* 18/12 : le verdict unique (res.vp), dit avec les mêmes mots que partout ailleurs */
  const tp=textePlan(S,res,i),vv=tp.v;L.push(tp.long);if(vv.contre==='pour')s+=2*(vv.f||1);else if(vv.contre==='contre')s-=2*(vv.f||1);
  const buts=res.ev.filter(e=>e.c===i&&(e.k==='but'||e.k==='penalty'||e.k==='douce'));
  /* 21/12 (Juju) : des tournures variées pour une équipe qui joue toujours le même plan (gzTour : sans hasard, mémoire par lecteur ; BP_TXT dans gazette2.js) */
  const BT=(k,o)=>{const P=typeof BP_TXT!=='undefined'&&BP_TXT[k];if(!P)return null;let x=gzTour(S,'bp'+k,P);Object.keys(o||{}).forEach(z=>{x=x.split('{'+z+'}').join(o[z])});return x};
  if(t==='contre'){const n=st.eclairs||0,b=st.butsEclair||0;if(n)L.push(BT('ctrEcl',{n:pl(n,'contre lancé','contres lancés'),b:nbTxt(b,'but','buts')})||'Contre éclair : '+pl(n,'contre lancé','contres lancés')+', '+nbTxt(b,'but','buts')+'.');else L.push(BT('ctrVide')||'Ils ont peu attaqué : votre contre-attaque n\'a pas trouvé d\'espace.');s+=b-(n?0:.5)}
  if(t==='sol'){const bc=buts.filter(e=>e.poste==='Coureur').length,bl=res.ev.filter(e=>e.c===o&&['blesse','grave','mort'].includes(e.k)&&e.vposte==='Coureur').length;{const x0=(bc?BT('solBut',{n:pl(bc,'but','buts')}):BT('solRien'))||('Au sol : '+(bc?pl(bc,'but','buts')+' de vos coureurs':'vos coureurs n\'ont pas marqué')+'.');L.push(bl?x0.replace(/\.$/,'')+', mais '+pl(bl,'coureur','coureurs')+' sorti'+(bl>1?'s':'')+' sur blessure (au sol, on prend les coups).':x0)}s+=bc*.7-bl*.7}
  if(t==='aerien'){const bp=buts.filter(e=>e.p).length;L.push((bp?BT('aerBut',{n:pl(bp,'but','buts')}):BT('aerRien'))||'Par les airs : '+(bp?pl(bp,'but','buts')+' sur une passe de vos passeurs':'aucun but sur une passe de vos passeurs')+'.');s+=bp*.6}
  if(t==='pressing'){const cj=res.ev.filter(e=>e.c===i&&e.k==='jaune').length;L.push((cj?BT('presC',{c:pl(cj,'carton jaune','cartons jaunes')}):BT('pres0'))||'Le pressing a récupéré des ballons haut'+(cj?', au prix de '+pl(cj,'carton jaune','cartons jaunes'):'')+'. Vos joueurs finissent épuisés.');s+=.3-cj*.3}
  if(t==='mur'){L.push((res.score[o]<=1?BT('murTenu',{n:nbTxt(res.score[o],'but encaissé','buts encaissés')}):BT('murCede',{n:res.score[o]}))||(res.score[o]<=1?'Le mur a tenu : '+nbTxt(res.score[o],'but encaissé','buts encaissés')+'.':'Le mur a cédé '+res.score[o]+' fois.'));s+=res.score[o]<=1?1:-1}
  if(u==='contre'&&(so.butsEclair||0))L.push('Attention : '+pl(so.butsEclair,'but encaissé','buts encaissés')+' en contre éclair, après vos attaques manquées.');
  const c=res.consigne[i],co=res.consigne[o];
  if(c==='brutal'){const bi=res.ev.filter(e=>e.c===i&&['blesse','grave','mort'].includes(e.k)).length,bs=res.ev.filter(e=>e.c===o&&['blesse','grave','mort'].includes(e.k)).length,cr=res.ev.filter(e=>e.c===i&&(e.k==='jaune'||e.k==='rouge'||e.k==='rouge2')).length;
    const cout=[cr?pl(cr,'carton','cartons'):null,bs?pl(bs,'blessé','blessés')+' chez vous (ça a répondu)':null].filter(Boolean);
    L.push('Consigne brutale : '+(bi?'ils ont plié ('+pl(bi,'adversaire sorti','adversaires sortis')+')':'vos coups n\'ont fait sortir personne')+(cout.length?(bi?', mais ':', et ')+cout.join(' et '):'')+'. Vos joueurs récupéreront moins vite.')}
  else if(c==='prudent')L.push('Consigne prudente : moins de coups reçus et des joueurs plus frais, mais une attaque timide.');
  if(co==='brutal')L.push('Ils ont joué dur : votre attaque a hésité.'); /* 18/12 : l'hésitation face aux brutes vaut pour tout le monde (plus de consigne contre consigne) */
  const r=res.score[i]>res.score[o]?'v':res.score[i]<res.score[o]?'d':'n';
  /* 22/12 (relecture) : le verdict du plan tient compte du RÉSULTAT (plus de « mission accomplie » après une défaite), et les mots forts sont réservés aux vrais contres (vPourS / vContreS : un plan a pesé un peu plus lourd, sans contre) */
  const kv=vv.etat==='pour'?(r==='d'?'vPourMal':vv.contre==='pour'?'vPour':'vPourS'):vv.etat==='contre'?(r==='v'?'vContreBien':vv.contre==='contre'?'vContre':'vContreS'):(s>=1.5?'vEgalBon':s<=-1.5?'vEgalMal':'vEgal');
  const verdict=BT(kv)||(vv.etat==='pour'?(r!=='d'?'Le plan a marché.':'Le plan était le bon ; le match, beaucoup moins.'):vv.etat==='contre'?(r!=='v'?'Le plan s\'est retourné contre vous.':'Leur plan pesait plus lourd, mais vos joueurs ont fait le reste.'):(s>=1.5?'Le plan a bien servi vos joueurs, sans écraser le leur.':s<=-1.5?'Les plans se valaient, mais le vôtre vous a coûté sur le terrain.':'Le plan n\'a pas fait la différence.'));
  const conseil=vv.contre==='contre'?(BT('cContre')||'L\'éclaireur lit leur style avant le match : choisissez le plan qui contre leur plan probable.'):t==='mur'&&r!=='v'?(BT('cMur')||'Le mur sert à tenir un plus fort : contre un égal, osez un plan qui attaque.'):null;
  return{plan:t,nomPlan:nomT,contre:vv.contre,etat:vv.etat,lignes:L,score:Math.round(s*10)/10,verdict,conseil}}
const majInit=x=>x?x.charAt(0).toUpperCase()+x.slice(1):x;

/* ---------- LABO : le temps de jeu ----------
   Chaque joueur d'un club humain garde la trace de ses 8 derniers matchs au club (1 joué, 0 sur le banc ;
   les matchs manqués sur blessure ou suspension ne comptent pas). À 1 match joué ou moins sur 8, il s'impatiente ;
   s'il reste sur le banc pendant le délai que lui donne sa camaraderie, il demande à partir.
   Ne se plaignent pas : les jeunes (20 ans ou moins, ou jeunes du pays) pendant leur première saison au club, les joueurs prêtés. Aucune note n'est jamais perdue. */
const TJ_FENETRE=8,TJ_SEUIL=1;
const delaiPatience=p=>{const k=p.h&&typeof p.h.k==='number'?p.h.k:57;return k>=70?5:k<=40?2:3};
const tjExempt=p=>!!(p.temp||p.pret||p.loc||p.accepte>0||p.conge>0||((p.jeune||p.age<=20)&&!p.saisons));
const tjJoues=p=>(p.tj||[]).reduce((s,x)=>s+x,0);
function tempsJeu(S,T,p,joue){
  if(!estH(T))return;
  if(p.promis){delete p.promis;if(joue){p.tj=[1];delete p.impat;delete p.depart;p._tjMsg=p.nom+' a eu sa chance, comme promis. Il ne parle plus de partir.';return}
    p._depart=true;return}
  if(joue)(p.tj=p.tj||[]).push(1);else if(!dispo(p))return;else (p.tj=p.tj||[]).push(0);
  if(p.tj.length>TJ_FENETRE)p.tj.shift();
  if(tjExempt(p)){delete p.impat;delete p.depart;return}
  if(p.tj.length<TJ_FENETRE||tjJoues(p)>TJ_SEUIL){if(p.impat||p.depart)p._tjMsg=p.nom+' a retrouvé du temps de jeu : il est de nouveau content.';delete p.impat;delete p.depart;return}
  if(p.depart)return;
  if(!p.impat){p.impat={reste:delaiPatience(p)};p._tjMsg=p.nom+" s'impatiente : "+tjJoues(p)+' match joué sur ses '+TJ_FENETRE+' derniers. Faites-le jouer dans les '+p.impat.reste+' prochains matchs, sinon il demandera à partir.';return}
  if(!joue)p.impat.reste--;
  if(p.impat.reste<=0){delete p.impat;p.depart=true;p._tjMsg=p.nom+' en a assez du banc et demande à partir. Promettez-lui du temps de jeu, vendez-le, ou laissez-le filer.'}
}
/* ce que l'entraîneur décide pour un joueur qui veut partir */
function decisionDepart(S,p,choix,M){
  const T=M||S.teams[0];if(!p||!p.depart||!T.joueurs.includes(p))return'';
  if(choix==='promettre'){p.promis=true;delete p.depart;return p.nom+' reste, à condition de jouer au prochain match. Sinon, il partira.'}
  if(T.joueurs.length<=MIN_EFFECTIF)return'Il vous faut au moins '+MIN_EFFECTIF+' joueurs.';
  const prix=choix==='vendre'?Math.round(valeur(p)*.6):0;
  T.joueurs=T.joueurs.filter(x=>x!==p);T.or+=prix;T.liste=(T.liste||[]).filter(id=>id!==p.id);
  /* il ira tenter sa chance ailleurs : on le revoit parfois au marché */
  delete p.depart;delete p.impat;delete p.tj;p.titulaire=false;p.libre=true;
  return choix==='vendre'?p.nom+' est vendu à un autre club pour '+prix+' po.':p.nom+' quitte le club, libre de tout contrat.';
}

/* ---------- Une journée ---------- */
/* guérisseur : une seule visite par joueur entre deux matchs */
const cleSoin=S=>(S.saison||0)+'-'+((S.jour||0)+(jourCoupe(S)?.5:0)),dejaSoigne=(S,p)=>p.soinJ===cleSoin(S);
const COUT_POT=15,COUT_SOIN=10,DETTE_MAX=-60,MAX_EFFECTIF=14 /* 17/12 : 6 + banc de 4 + réserve de 4 */,MIN_EFFECTIF=6,MAX_ECHANGES=3;
const PRIX_FIN=[60,45,35,28,24,22];
/* prime de fin de saison selon le rang ; à 8 ou 10 clubs, on étire le même barème du premier au dernier */
function prixFin(rang,n){if(!n||n===6)return PRIX_FIN[rang-1]||0;if(rang<1||rang>n)return 0;const x=(rang-1)*5/(n-1),i=Math.floor(x),f=x-i;return Math.round(PRIX_FIN[i]+(i<5?(PRIX_FIN[i+1]-PRIX_FIN[i])*f:0))}
const DROITS_TV=4;
const TRESOR={seuil:500,textes:['Les supporters râlent : « '+'{or} po dans les caisses, et on joue avec des bouts de ficelle ! Construisez quelque chose ! »','Un tag sur le mur du stade : « Le trésor dort, la tribune pleure ». La ferveur baisse un peu ({or} po en caisse).','L\'Écho du Gourdin ironise : « Le club le plus riche du quartier ({or} po) investit… dans un coffre plus grand. » Les supporters grognent.']};
const tirerTexte=(L,k)=>L[Math.abs(k||0)%L.length];
/* Labo 10/10 (économie) : le prix de la gloire. Un club populaire paie ses joueurs plus cher (ils savent ce qu'ils valent) : jusqu'à +20 % à 100 de popularité.
   Pas de règle à apprendre : la hausse apparaît dans la liste des salaires de l'intersaison. */
const GLOIRE={dès:50,pente:1/250};
const gloireSal=T=>1+Math.max(0,((T&&T.pop)||0)-GLOIRE.dès)*GLOIRE.pente;
/* Labo 10/10 (économie) : les clubs de l'ordinateur ont une caisse vivante, sans s'enrichir sans fin.
   Recette de la journée = un peu plus quand la caisse est basse, rien au-dessus de la cible.
   En ligue, la cible reste sous le seuil où l'ordinateur s'offre des vedettes aux enchères (il peut remplacer un mort, pas faire flamber les prix). */
const ECO_IA={cible:120,cibleLigue:140,pas:12};
function recetteIA(S,T){const c=S.multi?ECO_IA.cibleLigue:ECO_IA.cible;const or=T.or||0;return or>=c?0:Math.min(ECO_IA.pas,Math.ceil((c-or)/8))} /* versés à chaque club à chaque journée */
/* LABO (13/12, idée de Juju) : les droits télé « en cuvette » : on regarde le haut et le bas du classement, moins le ventre mou.
   Le premier et le dernier touchent 5 po, le milieu 3 po (avant la 3e journée, tout le monde touche 4 po). */
function droitsTV(S,T){return droitsTV0(S,T)+(PAIE_K.on&&S&&(S.multi||S.enLigue)?PAIE_K.tv:0)}
function droitsTV0(S,T){if(!S||!S.teams||!T||(S.jour||0)<2)return DROITS_TV;const cl=classement(S),n=cl.length,r=cl.findIndex(x=>x.id===T.id)+1;if(n<3||r<1)return DROITS_TV;
  const d=Math.abs(2*r-(n+1))/(n-1);return Math.round(DROITS_TV-1+2*d)}
/* LABO (13/12) : le prêt de la ligue remplace le banquier : 40 po sans intérêts, une fois par saison,
   remboursés 10 po après chaque victoire seulement (rien après un nul ou une défaite). */
const PRET={montant:40,parVictoire:10};
/* les prêts d'avant (10 remboursements de 5 po) deviennent un reste à payer en po */
function normPret(T){if(T&&T.pret&&T.pret.po===undefined){T.pret={po:(T.pret.reste||0)*5}}if(T&&T.pret&&!(T.pret.po>0))T.pret=null;return T&&T.pret}
const pretPossible=(S,T)=>!normPret(T)&&T.pretS!==S.saison;
const huissiers=(S,T)=>moiDe(S,T).or<0;
/* ---------- Le stade : investissements durables ---------- */
/* les gains du stade par niveau ; LABO (15/12, axe économie) : tribunes et buvette plus rentables */
const GAIN_TRIB=()=>[0,5,11,18,26,36],GAIN_BUV=()=>[0,2,4,7,10,14]; /* Labo 10/10 : un 5e niveau, le « monument », pour l'argent des grandes années */
const TERRAIN_K=[1,1.12,1.24,1.36,1.48,1.60] /* 18/12 (Juju) : effet du terrain doublé (avant 1 / 1,06 / 1,12 / 1,2 / 1,28 / 1,36) */,INFIRM_K=[0,.1,.2,.3,.4,.5];
const STADE={
  tribunes:{nom:'Tribunes',niv:['Talus en terre battue','Gradins en bois','Tribune couverte','Arène de pierre','Colisée des Royaumes','Le Chaudron des Mille Gourdins'],cout:[45,95,170,320,600],effet:n=>n?'+'+GAIN_TRIB()[n]+' po de billetterie à domicile':'Aucun bonus pour l\'instant'},
  buvette:{nom:'Buvette',niv:['Tonneau sur tréteaux','Comptoir de planches','Taverne du stade','Brasserie royale','Grande Taverne des Légendes','La Fontaine à bière éternelle'],cout:[35,75,140,280,520],effet:n=>n?'+'+GAIN_BUV()[n]+' po par match'+(n>=2?', et la ferveur baisse moins après une défaite':''):'Aucun bonus pour l\'instant'},
  infirmerie:{nom:'Infirmerie',niv:['Seau et éponge','Cabane du rebouteux','Infirmerie','Hospice des champions','Temple des guérisseurs','Sanctuaire des rebouteux immortels'],cout:[40,90,160,300,560],effet:n=>!n?'Aucun bonus pour l\'instant':Math.round(INFIRM_K[n]*100)+' % de chances par semaine d\'écourter chaque blessure (en plus du préparateur)'},
  terrain:{nom:"Terrain d'entraînement",niv:['Champ de patates','Pré clôturé','Terrain damé','Centre de formation','Académie royale','L\'Université du Gourdin'],cout:[50,110,190,340,640],effet:n=>n?'Progrès ×'+TERRAIN_K[n].toString().replace('.',',')+' à l\'entraînement':'Aucun bonus pour l\'instant'}
};
const STADE_IDS=Object.keys(STADE);
const nivStade=(T,k)=>(T.stade&&T.stade[k])||0;
/* ---------- 18/12 (MAJ inter saison 1-2, étape 5) : LES INFRASTRUCTURES VISIBLES ----------
   Chaque installation note ce qu'elle a rapporté cette saison (T.infra[saison]) : tribunes = la part de billetterie due aux gradins (à domicile),
   buvette = sa recette, infirmerie = les semaines de blessure qu'elle a fait gagner, terrain = les points de progression en plus.
   Le cumul depuis la construction (T.infraTot) dit si elle est déjà remboursée. Le délai de remboursement du PROCHAIN niveau est estimé
   sur la saison en cours (po par match ; infirmerie en salaires de blessés épargnés, terrain en valeur des joueurs). Aucun tirage : les matchs ne bougent pas. */
function infraDe(T,s){T.infra=T.infra||{};const k=String(s||(_S&&_S.saison)||1);Object.keys(T.infra).forEach(x=>{if(+x<+k-1)delete T.infra[x]});
  return T.infra[k]||(T.infra[k]={tribunes:0,buvette:0,infirmerie:0,terrain:0,m:0,dom:0,bl:0,gain:0,gue:0})}
function infraAjout(T,k,v){if(!v)return;const I=infraDe(T);I[k]=(I[k]||0)+v;T.infraTot=T.infraTot||{};T.infraTot[k]=(T.infraTot[k]||0)+v}
/* valeur en po d'un point de progression (moyenne sur l'effectif) et d'une semaine de blessure en moins (un salaire de titulaire) */
function poParPoint(T){const J=T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.leg);if(!J.length)return 2;let d=0;J.forEach(p=>{const q=JSON.parse(JSON.stringify(p));STATS.forEach(k=>{q[k]=Math.min(99,q[k]+2);q.cap[k]=Math.min(99,(q.cap[k]||q[k])+2)});const vv=x=>valeur(x)*PRIX_MARCHE*coefPrix(x);d+=Math.max(0,vv(q)-vv(p))/(2*STATS.length)});return Math.max(.3,d/J.length)}
function poParSemaine(T){const t=T.joueurs.filter(p=>p.titulaire&&!p.mort);return t.length?t.reduce((s,p)=>s+(p.sal||0),0)/t.length:5}
function infraBilan(S,T){const I=infraDe(T,S.saison),m=Math.max(1,I.m),nM=(S.calendrier||[]).length||14,ppp=poParPoint(T),pps=poParSemaine(T),tot=T.infraTot||{};
  return STADE_IDS.map(k=>{const B=STADE[k],n=nivStade(T,k),cout=B.cout.slice(0,n).reduce((a,b)=>a+b,0);let vu,po,inc=0;
    if(k==='tribunes'){po=I.tribunes;vu=Math.round(I.tribunes)+' po de billetterie en plus';if(n<B.cout.length)inc=(GAIN_TRIB()[n+1]-GAIN_TRIB()[n])*coefBillet(T)*divDe(S).argent/2}
    else if(k==='buvette'){po=I.buvette;vu=Math.round(I.buvette)+' po de recettes';if(n<B.cout.length)inc=GAIN_BUV()[n+1]-GAIN_BUV()[n]}
    else if(k==='infirmerie'){const sem=I.infirmerie;po=sem*pps;vu=(sem>=.5?nbTxtInfra(sem,'semaine de blessure en moins','semaines de blessure en moins'):'aucune blessure écourtée pour l\'instant')+(sem>=.5?' (≈ '+Math.round(po)+' po de salaires qui ont servi à quelque chose)':'');
      if(n<B.cout.length){const base=I.bl/m;inc=base*(INFIRM_K[n+1]-INFIRM_K[n])}}
    else{const pts=I.terrain;po=pts*ppp;vu=(pts>=.5?nbTxtInfra(pts,'point de progression en plus','points de progression en plus'):'pas encore de progrès en plus')+(pts>=.5&&I.m?' (≈ '+String(Math.round(pts/Math.max(1,I.m)*10)/10).replace('.',',')+' par match)':'');
      if(n<B.cout.length){const base=I.gain/TERRAIN_K[n]/m;inc=base*(TERRAIN_K[n+1]-TERRAIN_K[n])}}
    /* tribunes et buvette se remboursent en po ; l'infirmerie et le terrain sont des investissements sportifs : on dit ce qu'ils apportent par saison */
    const enPo=k==='tribunes'||k==='buvette';
    const prochain=n<B.cout.length?(enPo?{cout:B.cout[n],parMatch:Math.round(inc*10)/10,matchs:inc>0?Math.ceil(B.cout[n]/inc):null,saisons:inc>0?Math.round(B.cout[n]/inc/nM*10)/10:null}
      :{cout:B.cout[n],parSaison:Math.round(inc*nM*10)/10,unite:k==='terrain'?'points de progression':'semaines de blessure en moins'}):null;
    return{k,nom:B.nom,niv:n,saison:vu,po:Math.round(po||0),parMatch:Math.round((po||0)/m*10)/10,cout,enPo,rembourse:enPo&&cout?Math.min(999,Math.round(100*(tot[k]||0)/cout)):null,prochain}})}
const nbTxtInfra=(x,s,p)=>{const v=Math.round(x*10)/10;return String(v).replace('.',',')+' '+(v>=2?p:s)};
/* une ligne de texte par installation, pour le bilan de fin de saison (« Votre stade vous a rapporté 34 po cette saison ») */
function infraLignes(S,T){const B=infraBilan(S,T);const L=[];const po=B.filter(b=>b.k==='tribunes'||b.k==='buvette').reduce((s,b)=>s+b.po,0);
  if(po>0)L.push('Votre stade vous a rapporté '+po+' po cette saison (tribunes et buvette).');
  B.forEach(b=>{if(!b.niv)return;L.push(b.nom+' ('+STADE[b.k].niv[b.niv]+') : '+b.saison+(b.rembourse!==null?(b.rembourse>=100?' · déjà remboursée':' · remboursée à '+b.rembourse+' %'):' · un investissement sportif')+'.')});
  const pr=B.filter(b=>b.prochain&&b.prochain.matchs).sort((a,b)=>a.prochain.matchs-b.prochain.matchs)[0];
  if(pr)L.push('Le meilleur placement pour la suite : '+pr.nom.toLowerCase()+' ('+pr.prochain.cout+' po, remboursé en '+pl(pr.prochain.matchs,'match')+' environ).');
  return L}
/* 28/12 (audit, durée de vie) : LE PRESTIGE, de quoi dépenser une caisse pleine quand les travaux sont finis. AUCUN effet sur les matchs, c'est de la gloire :
   baptiser son stade, statues (figées avec le nom, le portrait et la saison), blason couronné d'or. T.prestige={stade, statues:[{nom,race,tete,poste,s}], or} : public. */
const PRESTIGE_K={stade:60,statues:[90,160,260],or:350};
function prestigeCout(T,o){const p=T.prestige||{};return o==='stade'?PRESTIGE_K.stade:o==='or'?(p.or?null:PRESTIGE_K.or):o==='statue'?(PRESTIGE_K.statues[(p.statues||[]).length]||null):null}
function acheterPrestige(S,T,a){const c=prestigeCout(T,a.o);if(!c)return'Votre club a déjà tout ce prestige-là.';if(huissiers(S,T))return'Les huissiers surveillent votre caisse.';if(T.or<c)return'Il vous faut '+c+' po, vous en avez '+Math.floor(T.or)+'.';
  const P=T.prestige||(T.prestige={});
  if(a.o==='stade'){const n=String(a.nom||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);if(n.length<2)return'Donnez un nom à votre stade.';P.stade=n}
  else if(a.o==='statue'){const j=T.joueurs.find(q=>q.id===a.id&&!q.temp&&!q.pret&&!q.mercenaire);if(!j)return'Choisissez un joueur de votre effectif.';if((P.statues||[]).some(x=>x.pid===j.id))return'Il a déjà sa statue.';(P.statues=P.statues||[]).push({pid:j.id,nom:j.nom,race:j.race,tete:j.tete,poste:j.poste,s:S.saison||1})}
  else P.or=true;
  T.or-=c;return null}
function ameliorerStade(S,k,M){const T=moiDe(S,M);T.stade=T.stade||{};const n=nivStade(T,k);if(n>=STADE[k].cout.length)return'Niveau maximum atteint.'; /* 15/12 : le 4e niveau était bloqué (n>=3) */const c=STADE[k].cout[n];if(T.or<c)return'Il vous faut '+c+' po.';if(huissiers(S,T))return'Les huissiers bloquent les travaux.';T.or-=c;T.stade[k]=n+1;return null}
function coefBillet(T){const L0=loiAct(),ph=philoDe(T);return(ph==='vitrine'?1.2:ph==='formation'?.85:1)*(L0==='ferveur'?1.3:1)*(1+.05*((_S&&!_S.multi&&estH(T)&&_S.prestige)||0))}
function billetterie(T,dom,buts){const k=coefBillet(T);return Math.round((dom?12+T.pop*.3+GAIN_TRIB()[nivStade(T,'tribunes')]:6+T.pop*.12)*k)+2*buts}
/* 31/12 (Juju : « ça n'a aucun intérêt d'avoir 14 places si on ne peut pas les payer… il faut que ça tienne financièrement ») : en ligue, le club paie DIX salaires au plus
   (les plus gros), et jamais celui d'un blessé : la ligue prend le reste à sa charge. Un banc et une réserve complets ne coûtent donc plus rien de plus.
   `tv` : droits de retransmission en plus par match, en ligue. Le solo garde son économie (divisions). */
const PAIE_K={payes:10,tv:6,on:true};
const paieLigue=()=>!!(PAIE_K.on&&_S&&(_S.multi||_S.enLigue));
function paieDe(T){const J=T.joueurs.filter(p=>!p.mort),tout=J.reduce((s,p)=>s+p.sal,0);if(!paieLigue())return{du:tout,aide:0,n:0};
  const L=J.filter(p=>!(p.blesse>0)).map(p=>p.sal).sort((a,b)=>b-a).slice(0,PAIE_K.payes),du=L.reduce((s,x)=>s+x,0);return{du,aide:tout-du,n:J.length-L.length}}
function masseSalariale(T){return paieDe(T).du}
function coutStaff(T){return ROLE_IDS.reduce((s,r)=>s+(T.staff[r]?T.staff[r].sal:0),0)}
function previsionParMatch(S,M){
  const T=moiDe(S,M);const sp=sponsorDe(G(S,T).sponsor);
  const bil=Math.round((billetterie(T,true,1.5)+billetterie(T,false,1.5))/2);
  const pr=0,tv=droitsTV(S,T);const bv=GAIN_BUV()[nivStade(T,'buvette')];return{buvette:bv,billetterie:bil,tv,sponsor:sp?sp.fixe:0,salaires:-masseSalariale(T),staff:-coutStaff(T),pret:pr,solde:bil+bv+tv+(sp?sp.fixe:0)-masseSalariale(T)-coutStaff(T)+pr};
}
/* LABO (13/12) : la projection de caisse. Combien de matchs de salaires tient la caisse, hors primes de victoire ? */
const REVENU_TYPE=20; /* recettes d'un match moyen d'un club qui débute (billetterie, droits télé, sponsor) : sert avant le premier match */
function projCaisse(S,M,delta){const T=moiDe(S,M);const pr=previsionParMatch(S,M);delta=delta||{};const solde=pr.solde-(delta.sal||0),or=T.or-(delta.prix||0);return{solde,or,n:solde<0?Math.max(0,Math.floor(Math.max(0,or)/-solde)):null}}
function projDraft(or,masse){const s=REVENU_TYPE-masse;return{solde:s,or,n:s<0?Math.max(0,Math.floor(Math.max(0,or)/-s)):null}}
function texteCaisse(c,qui){qui=qui||'Avec ces salaires';return c.n===null?qui+', votre caisse grandit d\'environ '+c.solde+' po par match (hors primes de victoire).':c.n===0?qui+', votre caisse ne tient plus un seul match de salaires : il faudra vendre, gagner ou emprunter.':qui+', votre caisse tient environ '+c.n+' match'+(c.n>1?'s':'')+' de salaires (hors primes de victoire).'}
let mortsDeLaJournee=0;
/* un de vos joueurs est mort : on garde tout ce qu'il faut pour lui rendre hommage et comprendre */
function noterDeuil(S,p,jour,coupe,M){
  const i=p.mortInfo||{};const g=G(S,moiDe(S,M));
  (g.deuils||(g.deuils=[])).push({nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,sexe:p.sexe,age:p.age,saisons:p.saisons||0,matchs:p.matchs||0,buts:p.buts||0,sb:p.sb||0,leg:p.leg,etoiles:p.etoiles||0,saison:S.saison,jour,coupe,info:i,vu:false});
  if(g.deuils.length>20)g.deuils.shift();
}
/* ordres spéciaux du joueur : on ne garde que ceux qui ont encore un sens pour le prochain match */
function ordresValides(S,M){
  const moi=moiDe(S,M);let adv=null;try{adv=prochainMatch(S,moi).adv}catch(e){}
  return filtrerOrdres(moi,adv,G(S,moi).choix.ordres||{})}
function filtrerOrdres(moi,adv,O){const out={};
  Object.entries(O).forEach(([id,x])=>{const p=moi.joueurs.find(q=>q.id===+id);if(!p||!x)return;
    if(x.k==='cible'&&adv&&adv.joueurs.some(q=>q.id===x.id))out[id]=x;
    if(x.k==='garde'&&moi.joueurs.some(q=>q.id===x.id&&q!==p))out[id]=x});
  return out;
}
/* les réglages de match d'un club humain, tels qu'il les a choisis */
function optsHumain(S,T,pr){
  const g=G(S,T),rap=g.rapport;
  const o={consigne:g.choix.consigne,pot:g.choix.pot&&T.or>=coutPot(T,S),marque:g.choix.marque,marqueur:g.choix.marqueur||null,plan:1,tactique:g.choix.tactique||'equilibre',mt:g.choix.mt||null,pression:pr,ordres:ordresValides(S,T),contrats:(g.choix.sig||{}).contrats||[],gadgets:(g.choix.sig||{}).gadgets||[],charge:(g.choix.sig||{}).charge||null,bonus:(g.choix.bonus&&(g.bonus||[]).includes(g.choix.bonus)&&BONUS[g.choix.bonus]&&BONUS[g.choix.bonus].quand==='match')?g.choix.bonus:null};
  /* le bonus du stratège : il a vu juste sur la consigne adverse, et vous suivez son conseil */
  if(rap&&rap.humain&&S.teams[rap.adv]&&estH(S.teams[rap.adv]))rap.fiable=G(S,S.teams[rap.adv]).choix.consigne===rap.prediction;
  if(rap&&rap.fiable&&g.choix.consigne===rap.conseil)o.plan=1+K.plan[rap.niv+1]/100;
  if(g.galva)o.plan=(o.plan||1)*1.03;
  if(g.choix.prime&&T.or>=coutPrime(S,T)){o.prime=true;o.plan=(o.plan||1)*PRIME.plan}
  if(g.fantome)o.plan=(o.plan||1)*1.06;
  if(g.greve)o.plan=(o.plan||1)*.95;
  if(S.multi&&g.auto){o.ordres=null;o.ordresAuto=true} /* pilote automatique : les cogneurs reçoivent parfois des ordres, comme chez l'ordinateur */
  return o;
}
/* ce qu'un tour de coupe a donné pour un club humain précis */
function vueCoupe(S,cup,T){
  const p=cup.par[T.id]||{};const mien=p.mien||null;
  return{tour:cup.tour,matchs:S.multi?cup.matchs.map(m=>Object.assign({},m,{moi:m.ida===T.id||m.idb===T.id})):cup.matchs,mien,gain:p.gain||0,finaliste:!!p.finaliste,libelle:cup.libelle,
    fin:cup.fin?{vainqueur:cup.fin.vainqueur,moi:cup.fin.id===T.id}:null,elimine:!!(mien&&!mien.gagne)};
}
/* En solo : jouerJournee(S). En ligue : jouerJournee(S,ordres), où ordres[id du club] contient les ordres de ce club
   (voir appliquerOrdres dans ligue.js) ; un club sans ordres passe en pilote automatique. */
function jouerJournee(S,ordres){const r=jourCoupe(S)?avecGraine(S,'jourCoupe',()=>jouerJourCoupe(S,ordres)):avecGraine(S,'jouerJournee',()=>jouerJournee0(S,ordres)); /* 27/12 : les tours de coupe sont des journées à part */try{coachEntreMatchs(S)}catch(e){}if(S.multi&&typeof avancerPrets==='function')avancerPrets(S); /* 01/01 : prêts entre amis et paiements en plusieurs fois */return r}
/* Labo 10/10 (t5) : le coach automatique (débutant, ou après « Régler comme le coach ») compose aussi : après chaque journée, il refait la compo
   (rotation des épuisés) et l'entraînement, tant que l'entraîneur n'a pas retouché lui-même la compo du coach (S.compoCoach = ses titulaires). */
const idsTit=T=>T.joueurs.filter(p=>p.titulaire&&!p.temp).map(p=>p.id).sort((a,b)=>a-b).join(',');
function coachEntreMatchs(S){if(!S||S.multi||S.enLigue||!S.coachAuto||S.fini)return;const T=S.teams[0];if(!T)return;
  if(S.compoCoach){const vus=new Set(S.compoCoach.split(',').map(Number)),now=T.joueurs.filter(p=>p.titulaire&&!p.temp);
    if(now.some(p=>!vus.has(p.id)))return} /* un titulaire que le coach n'avait pas choisi : l'entraîneur a pris la main */
  compoCoach(S,T);S.compoCoach=idsTit(T);} /* t5 : le coach ne verse PAS la prime lui-même (mesuré : elle mange l'argent que le président investit, 18 % → 32 % encore en division 4) */
/* en ligue : les ordres reçus de chaque ami, ou l'intendant pour ceux qui ne sont pas passés */
function recevoirOrdres(S,ordres,titre,auRepos){
  humains(S).forEach(T=>{const g=G(S,T),o=ordres&&ordres[T.id];
    if(o){g.derniersOrdres=o;g.absent=0;g.barnabus=[];appliquerOrdres(S,T,o);return} /* de retour aux commandes : le carnet de Barnabus est rangé */
    if(auRepos&&auRepos(T)){T.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':conseilEntr(p)});return} /* 27/12 : une journée blanche ne compte pas comme une absence */
    g.absent=(g.absent||0)+1;
    /* LABO (13/12, demande de Juju) : les réglages durent jusqu'à ce qu'on les change. Sans nouvel ordre, on garde la composition, le plan,
       la consigne, l'entraînement et les gardes du corps ; seuls tombent ce qui vise l'adversaire du jour (marquage, cibles) et le pot-de-vin.
       Garde-fou : un joueur à bout de forces (moins de 40) passe au repos. */
    if(g.derniersOrdres&&g.absent<=2){appliquerOrdres(S,T,Object.assign({},g.derniersOrdres,{entr:null,pot:false,marque:null,marqueur:null,ordres:{}}));T.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':conseilEntr(p)});choisirTitulairesSiVide(T);g.repris=(g.repris||0)+1;const pt=typeof appliquerPermanentes==='function'?appliquerPermanentes(S,T):''; /* 18/12 : consignes permanentes */
      (g.barnabus=g.barnabus||[]).push(titre+' : vous n\'étiez pas passé, j\'ai repris vos derniers réglages (et l\'entraînement conseillé).'+pt)}
    else appliquerOrdres(S,T,null)});
}
/* la fin d'une journée pour un club : les morts, les blessures et suspensions, l'infirmerie. 27/12 : commune au championnat et à la coupe.
   joue=false (journée blanche) : les blessures avancent, une suspension ne se purge pas, un mercenaire ou un joueur prêté attend toujours son match. */
function finDeJournee(S,T,{jour,coupe,joue}){
  const infirmerie=[];
    T.joueurs.filter(p=>p.mort).forEach(p=>{funeraillesPiece(S,T,p); /* 19/12 : la Jambe gauche */const m={nom:p.nom,club:T.court,saison:S.saison,jour,buts:p.buts,race:p.race,tete:p.tete,leg:p.leg,par:p.mortInfo&&p.mortInfo.par,moi:estH(T)};if(coupe)m.coupe=coupe;if(S.multi)m.cid=T.id;S.morts.push(m);if(estH(T))noterDeuil(S,p,jour,coupe,T);try{enterrer(S,T,p,jour)}catch(e){} /* 18/12 : le Cimetière (et, après le réveil de Krom, le relevé) */});
    T.joueurs=T.joueurs.filter(p=>!p.mort&&(!joue||(!p.mercenaire&&!p.pret)));
    /* le titulaire qui avait cédé sa place à un mercenaire ou à un joueur prêté la retrouve */
    T.joueurs.forEach(p=>{if(joue&&p.cedePour){if(!T.joueurs.some(q=>q.id===p.cedePour)&&!p.mort){p.titulaire=true;delete p.auBanc}delete p.cedePour}});
    const nichee=T.joueurs.some(q=>q.pv==='nichee'&&!q.mort); /* LABO (13/12) : la Mère Vermine soigne ses petits */
    T.joueurs.forEach(p=>{
      guerisonPiece(S,T,p); /* 19/12 : le Bras droit */
      if(p.frais)delete p.frais;else if(p.blesse>0){p.blesse--;if((p.espece==='troll'||(nichee&&p.race==='rat'))&&p.blesse>0)p.blesse--}
      if(p.frais2)delete p.frais2;else if(p.suspendu>0&&joue)p.suspendu--;
      delete p.soigne;
    });
    if(!estH(T)){while(T.joueurs.length<EFF_IA-1){const manque=postesManquants(T);const n=jeuneDuPays(S,pick(archDe(T).races));if(manque.length){n.poste=manque[0]}T.joueurs.push(n);varierTetes(T,n)}}
    else T.joueurs.forEach(p=>{
      if(dispo(p))delete p.etaitTit;else if(p.titulaire)p.etaitTit=1; /* LABO : on se souvient du poste à remplacer */
      if(p.blesse>0){p.titulaire=false;infirmerie.push(p.nom+' : blessé, encore '+pl(p.blesse,'match'))}
      else if(p.suspendu){p.titulaire=false;infirmerie.push(p.nom+' : suspendu au prochain match')}
    });
  return infirmerie}
function jouerJournee0(S,ordres){
  courant(S);
  if(S.fini||S.phase!=='saison')return null;
  humains(S).forEach(T=>rangerReserve(T)); /* 17/12 : la feuille de match (4 remplaçants au plus), le reste en réserve */
  /* Labo 10/10 (tour 2) : ce que chaque club humain a dépensé depuis la préparation de la journée (le président s'en souvient) */
  humains(S).forEach(T=>{const g=G(S,T);if(g&&typeof g.presVu==='number'&&T.or<g.presVu-5)g.presDep=true});
  /* LABO : en ligue, chaque saison commence par un match amical qui ne compte pas */
  if(S.multi&&S.jour===0&&S.amicalDu!==S.saison&&!(S.reglages&&S.reglages.amical===false))return jouerAmical(S,ordres);
  const H=humains(S);const jour=S.jour;
  const po=!!(S.po&&jour>=S.po.debut); /* LABO : un tour de la Semaine du Gourdin (playoffs) */
  /* LABO : un ami qui n'a rien réglé pour ce match garde ses derniers réglages (sans limite depuis le 13/12) */
  if(S.multi)recevoirOrdres(S,ordres,'Journée '+(jour+1));
  if(jour===0)H.forEach(T=>fixerObjectif(S,T));
  H.forEach(T=>entrSelonMode(S,T)); /* LABO (15/12) : l'entraînement en un seul choix */
  S.teams.forEach(T=>entrainer(T));
  /* 16/12 (Juju) : la médaille du Traînaillon 🐌, grasse matinée au premier match de la saison suivante (ligue entre amis) */
  if(S.multi&&jour===0)H.forEach(T=>{if(T.escargot&&T.escargot===S.saison-1&&T.grasse!==S.saison){T.grasse=S.saison;T.joueurs.forEach(p=>{if(!p.mort)p.forme=clamp(p.forme-5,5,100)});echo(G(S,T),'🐌 Grasse matinée : porteurs de la médaille du Traînaillon, vos joueurs démarrent la saison à −5 de forme.')}});
  S.teams.forEach(T=>{if(!estH(T))choisirTitulaires(T)});
  const pr=po||jour>=S.calendrier.length-2; /* les deux dernières journées (et les playoffs) se jouent sous pression */
  const mes={};H.forEach(T=>{mes[T.id]=optsHumain(S,T,pr)});
  H.forEach(T=>{if(mes[T.id].prime)onzeDe(T).tit.forEach(p=>{if(!p.temp)p.forme=clamp(p.forme+PRIME.forme,5,100)})}); /* t5 : la prime de match */
  const optsDe=id=>mes[id]||Object.assign({},S.opts[id],{pression:pr});
  if(S.multi&&!PACTES_COACHS_EN_PAUSE)preparerPactes(S,jour);
  const resultats=S.calendrier[jour].map(([h,a])=>{const prof=[profilClub(S.teams[h]),profilClub(S.teams[a])],oo=[optsDe(h),optsDe(a)];const vc=vraiesChances(S,S.teams[h],S.teams[a],oo),r=simMatch(S,S.teams[h],S.teams[a],oo);if(vc)r.vraies=vc;noterMatch(S,r,prof,oo);return r});
  vraiFin();
  piecesAuCoupDeSifflet(S,resultats); /* 19/12 : qui détenait quoi au coup d'envoi ; l'offrande et le miracle du Buste */
  reglerSocial(S,jour,resultats); /* 15/12 : taverne, pronostics et face-à-face en essai */
  festinAvatar(S,jour);
  S.teams.forEach(T=>T.joueurs.forEach(p=>{delete p.attendMatch})); /* LABO (15/12) : les recrues des enchères sont là pour le prochain match */
  /* LABO : la mémoire de Barrigou (clubs déjà affrontés cette saison, et ceux qui ont blessé un de ses coéquipiers) */
  resultats.forEach(r=>[0,1].forEach(s=>{const T=S.teams[s?r.ext:r.dom],adv=s?r.dom:r.ext;const e=T.joueurs.find(p=>p.pv==='memoire'&&!p.mort);if(!e)return;
    if(!e.mem||e.mem.saison!==S.saison)e.mem={saison:S.saison,vus:[],rancune:[]};if(!e.mem.vus.includes(adv))e.mem.vus.push(adv);
    if((r.ev||[]).some(x=>x.k==='blesse'&&x.c===1-s)&&!e.mem.rancune.includes(adv))e.mem.rancune.push(adv)}));
  /* LABO : l'album du club (clubs humains) — la meilleure note de chaque joueur, sans toucher au hasard */
  resultats.forEach(r=>[0,1].forEach(i=>{const T=S.teams[i?r.ext:r.dom];if(T&&estH(T))try{albumMatch(S,T,r,i,jour)}catch(e){}}));
  suitesVestiaire(S,resultats,jour);suitesLabo3(S,resultats,mes);primesApres(S,resultats);suitesReliques(S,resultats);kromApres(S,resultats);
  resultats.forEach(res=>apresStrat(S,res,id=>S.teams[id]));rumeurs(S);
  const matchDe={};
  resultats.forEach(res=>{
    const A=S.teams[res.dom],B=S.teams[res.ext];const[a,b]=res.score;
    matchDe[res.dom]=res;matchDe[res.ext]=res;
    if(po)return; /* LABO : les playoffs ne touchent pas au classement de la saison */
    A.j++;B.j++;A.bp+=a;A.bc+=b;B.bp+=b;B.bc+=a;
    /* LABO : les à-côtés de la saison (trophées de fin de saison sans rapport avec le classement) */
    try{noterVus(S,res,id=>S.teams[id])}catch(e){}
    [A,B].forEach((T,k)=>{try{noterObs(S,T,res,k)}catch(e){}}); /* Labo 10/10 : ce que l'éclaireur pourra lire */
    [A,B].forEach((T,k)=>{const x=T.sst||(T.sst={}),st=res.st[k];x.sortis=(x.sortis||0)+st.blInfl;x.cartons=(x.cartons||0)+st.jaunes+2*st.expuls;x.buts=(x.buts||0)+a+b;
      if(res.pot[k]&&!st.scandale)x.pots=(x.pots||0)+1;x.jeunes=(x.jeunes||0)+res.joueurs[k].filter(j=>{const p=T.joueurs.find(q=>q.id===j.id);return p&&p.age<=21}).length});
    if(a>b){A.g++;A.pts+=3;B.p++}else if(a<b){B.g++;B.pts+=3;A.p++}else{A.n++;B.n++;A.pts++;B.pts++}
    /* LABO : la série. 3 victoires de suite ou plus : l'équipe est « en feu » (+3 % au match suivant) ; elle s'éteint au premier faux pas */
    A.serie=a>b?(A.serie||0)+1:0;B.serie=b>a?(B.serie||0)+1:0;
  });
  const infPar={};
  S.teams.forEach(T=>{infPar[T.id]=finDeJournee(S,T,{jour:jour+1,coupe:false,joue:true})});
  const cup=po?null:jouerCoupe(S,jour,mes);
  if(S.lanterne)revancheFaite(S,resultats);
  /* LABO (10/12) : feuilletons de saison et matchs de revanche (récits.js) — sans tirage du moteur */
  if(typeof suitesRecits==='function')try{suitesRecits(S,resultats,jour,po)}catch(e){if(typeof console!=='undefined')console.warn('récits',e)}
  const cache=S.multi?{}:null;const nums={},vueCoupeDe={};
  H.forEach(T=>{vueCoupeDe[T.id]=cup?vueCoupe(S,cup,T):null;nums[T.id]=bilanClub(S,T,{jour,res:matchDe[T.id],ailleurs:resultats.filter(r=>r!==matchDe[T.id]),infirmerie:infPar[T.id],cup:vueCoupeDe[T.id],potPaye:mes[T.id].pot,primePayee:mes[T.id].prime,cache})});
  {const M=(S.morts||[]).filter(m=>m.saison===S.saison&&m.jour===jour+1).map(m=>({nom:m.nom,club:m.club,race:m.race,tete:m.tete,leg:m.leg,par:m.par,moi:m.moi,cid:m.cid}));if(M.length)H.forEach(T=>{nums[T.id].morts=M.map(m=>Object.assign({},m,{moi:S.multi?m.cid===T.id:m.moi}))})} /* LABO (15/12) : les morts de la journée, en portrait gris à la une */
  H.forEach(T=>{const x=presseDe(S,jour,matchDe[T.id]);if(x)nums[T.id].presse=x}); /* 28/12 : la conférence de presse */
  H.forEach(T=>{try{majDefi(S,T,matchDe[T.id])}catch(e){}});
  H.forEach(T=>{const res=matchDe[T.id];if(res)missionsApres(S,T,res,mes[T.id],optsDe(res.dom===T.id?res.ext:res.dom),res.dom===T.id?0:1)});
  if(!po)clubsIA(S).forEach(T=>{T.or=(T.or||0)+recetteIA(S,T)}); /* Labo 10/10 : la recette des clubs de l'ordinateur */
  S.jour++;H.forEach(T=>{const g=G(S,T);g.choix.pot=false;g.choix.marque=null;g.choix.marqueur=null});
  if(po){const fin=suitePO(S,resultats);H.forEach(T=>{nums[T.id].po=vuePO(S,T,jour);if(fin)nums[T.id].poFin=vuePOFin(S,T)});if(fin){S.fini=true;passerIntersaison(S);pepiteLanterne(S,nums)}H.forEach(T=>{nums[T.id].solde=T.or})}
  else if(S.jour>=S.calendrier.length){
    const avecPO=poActif(S);if(!avecPO)S.fini=true;const cl=classement(S);const nT=S.teams.length;const AR=divDe(S).argent;let tro=null,cote=null;
    H.forEach(T=>{
      const g=G(S,T),num=nums[T.id];const sp=sponsorDe(g.sponsor);
      const rang=cl.indexOf(T)+1;
      const prix=Math.round(prixFin(rang,nT)*AR);T.or+=prix;
      /* en ligue entre amis : une seule division, personne ne monte ni ne descend */
      const mouv=S.multi?{k:rang===1?'sacre':'reste',de:S.div||4,vers:S.div||4}:bilanDivision(S,rang);let primeMontee=0;if(mouv.k==='monte'){primeMontee=Math.round(30*DIVS[mouv.vers].argent);T.or+=primeMontee}
      const bonusSp=sp&&sp.fin?sp.fin(rang,nT):0;T.or+=bonusSp;
      const objPres=solderObjectif(S,T,rang,AR);
      if(rang===1)g.titres=(g.titres||0)+1;
      if(!tro)tro=trophees(S);if(!cote)cote=tropheesCote(S);
      num.final={infra:(()=>{try{return infraLignes(S,T)}catch(e){return[]}})() /* 18/12 (étape 5) */,champion:cl[0].nom,rang,prix,mouv,primeMontee,division:divDe(S).nom,vers:DIVS[mouv.vers].nom,bonusSp,sponsor:sp?sp.nom:null,podium:cl.slice(0,3).map(T=>T.nom),trophees:tro,cote:cote.map(c=>Object.assign({moi:c.id===T.id},c)),ambitions:ambitionsDuBilan(S,T),objPres};
      if(!S.multi&&rang===1&&(S.div||4)===1&&T===S.teams[0])num.final.legendes=matchDesLegendes(S,T);num.solde=T.or;
    });
    if(avecPO){lancerPO(S,cl);H.forEach(T=>{nums[T.id].final.po=vuePO(S,T,null)})}else passerIntersaison(S);
  }
  H.forEach(T=>{
    const g=G(S,T),num=nums[T.id];
    if(cup)num.coupe=vueCoupeDe[T.id];
    const deuils=(g.deuils||[]).filter(d=>d.saison===S.saison&&d.jour===jour+1);if(deuils.length){num.deuils=deuils;mortsDeLaJournee=deuils.length}
    if(!S.multi){S.gazettes.push(num);if(S.gazettes.length>14)S.gazettes.shift()}
  });
  let commune=null;
  if(S.multi){commune=gazetteAPart(S,'c',jour*131+999,()=>editionCommune(S,resultats,cache,jour+1));if(cup)commune.coupe={tour:cup.tour,matchs:cup.matchs,fin:cup.fin};if(S.fini)commune.final=true;
    if(S.po&&(po||S.po.tour===1&&!po)){commune.po=vuePO(S,{id:-1},po?jour:null);if(po&&S.po.fin)commune.poFin=vuePOFin(S,{id:-1})}}
  delete S.annonceEchelle; /* 18/12 : la brève de la nouvelle échelle des cadres ne paraît qu'une fois */
  if(!S.multi)ventesSolo(S); /* 18/12 : les offres de l'ordinateur pour vos joueurs en vente */
  S.marche=S.multi?marcheCommun(S):nouveauMarche(S);if(S.multi&&typeof renouvelerPrives==='function')renouvelerPrives(S);
  if(!S.multi)mvAuMarcheSolo(S); /* 18/12 : les morts-vivants (après le réveil de Krom) */
  rumeurMarche(S);
  avancerChine(S);majLivre(S);
  preparerJournee(S);
  if(S.multi)preparerPrets(S);
  humains(S).forEach(T=>rangerAttente(S,T)); /* LABO (15/12) : une place libérée pendant la journée accueille le joueur en attente */
  humains(S).forEach(T=>{const g=G(S,T);if(g.entrMode==='repos')g.entrMode='conseil';entrSelonMode(S,T)}); /* LABO (15/12) : le plan de la semaine suivante, déjà prêt ; « tout au repos » ne vaut que pour une journée */
  if(S._relEvts&&S._relEvts.length){H.forEach(T=>{if(nums[T.id])nums[T.id].reliques=S._relEvts.slice()});if(S.multi&&commune)commune.reliques=S._relEvts.slice()}S._relEvts=[]; /* LABO (15/12) : les reliques dans la gazette */
  delete S._detPieces;
  return S.multi?{par:nums,commune}:nums[H[0].id];
}
/* ---------- LABO (08/12, idée de Juju) : la Semaine du Gourdin, les playoffs de fin de saison en ligue ----------
   Le classement de la saison ne bouge pas : le premier reste premier de la ligue (Bol de Bois, prime, Casque de Krom la 1re saison, +5 de ferveur).
   Ensuite, deux tours en match simple (le mieux classé reçoit ; nul : prolongation, légèrement à l'avantage du mieux classé) :
   - tableau d'honneur, les 4 premiers : demi-finales 1-4 et 2-3, puis finale et match pour la 3e place. Le vainqueur est « champion de la Semaine du Gourdin ».
   - tableau du bas, la Coupe de la Cuillère : les 4 derniers à 8 ou 10 clubs (demi-finales puis finale) ; à 6 clubs, le 5e et le 6e en aller-retour.
     À 10 clubs, le 5e et le 6e jouent un match de classement en aller-retour.
   - le dernier de la saison reçoit la Lanterne rouge : un trophée pour rire, une pépite (jeune à 5 étoiles, gratuit), la priorité aux égalités
     d'enchères jusqu'à la 1re journée suivante, et l'esprit de revanche (+5 %) pour son premier match contre le premier de la ligue. */
const poActif=S=>!!S.multi&&!(S.reglages&&S.reglages.playoffs===false)&&S.teams.length>=4;
const PO_PRIME={champion:30,argent:15,bronze:8,cuillere:10};
/* 15/12 (Juju) : les médailles de la Semaine du Gourdin. Le premier de la ligue garde son titre ; les médaillés repartent avec une prime,
   de la ferveur, une médaille affichée à côté de leur nom toute la saison suivante, et, pour l'or, une offre privée de plus à chaque journée. */
const MEDAILLES_PO={or:{nom:'Médaille d\'or',ico:'🥇',pop:3},argent:{nom:'Médaille d\'argent',ico:'🥈',pop:2},bronze:{nom:'Médaille de bronze',ico:'🥉',pop:1}};
function medailler(S,T,k,po){(T.medailles=T.medailles||[]).push({s:S.saison,k});T.or+=po;T.pop=Math.min(100,(T.pop||0)+MEDAILLES_PO[k].pop);palmares(S,T,MEDAILLES_PO[k].nom+' de la Semaine du Gourdin')}
/* la médaille gagnée à la fin de la saison précédente (affichée toute la saison suivante) */
const medailleDe=(S,T)=>{const L=(T&&T.medailles)||[];const x=L.filter(m=>m.s===(S.saison||1)-1||(S.phase==='inter'&&m.s===S.saison)).pop();return x?x.k:null};
function palmares(S,T,t){if(!T||!estH(T))return;const g=G(S,T);(g.palmares=g.palmares||[]).push({t,saison:S.saison})}
function lancerPO(S,cl){
  const ids=cl.map(T=>T.id),haut=ids.slice(0,4),reste=ids.slice(4),bas=reste.length>=4?reste.slice(-4):[],milieu=reste.length>=4?reste.slice(0,reste.length-4):reste;
  const M=[{k:'demi',lab:'Demi-finale',dom:haut[0],ext:haut[3]},{k:'demi',lab:'Demi-finale',dom:haut[1],ext:haut[2]}];
  if(bas.length)M.push({k:'cdemi',lab:'Coupe de la Cuillère · demi-finale',dom:bas[0],ext:bas[3]},{k:'cdemi',lab:'Coupe de la Cuillère · demi-finale',dom:bas[1],ext:bas[2]});
  if(milieu.length===2)M.push(bas.length?{k:'classA',lab:'Match de classement (aller)',dom:milieu[0],ext:milieu[1]}:{k:'cfinA',lab:'Coupe de la Cuillère · finale aller',dom:milieu[0],ext:milieu[1]});
  S.po={debut:S.calendrier.length,tour:1,cl:ids,matchs:M,res:[],fin:null};S.calendrier.push(M.map(m=>[m.dom,m.ext]));
  /* le premier de la ligue et la Lanterne rouge */
  const prem=S.teams[ids[0]],der=S.teams[ids[ids.length-1]];
  prem.pop=Math.min(100,(prem.pop||0)+5);palmares(S,prem,'Premier de la ligue (Bol de Bois)');
  palmares(S,der,'Cuillère de bois (dernier de la ligue)');
  tropheesSaison(S);S.lanterne={club:der.id,champion:prem.id,saison:S.saison,revanche:false,pepite:false};
}
const rangPO=(S,id)=>S.po.cl.indexOf(id);
/* qui passe ? (aller-retour : on additionne les buts du match aller) */
function issuePO(S,m,score,aller){
  let a=score[0],b=score[1];if(aller){a+=aller[1];b+=aller[0]} /* au retour, les rôles sont inversés */
  if(a!==b)return{v:a>b?m.dom:m.ext,pen:false};
  const meilleur=rangPO(S,m.dom)<rangPO(S,m.ext)?m.dom:m.ext,autre=meilleur===m.dom?m.ext:m.dom;
  return{v:R()<.55?meilleur:autre,pen:true};
}
function suitePO(S,resultats){
  const P=S.po,M=P.matchs;const out=M.map((m,i)=>{const r=resultats[i];const x=Object.assign({},m,{score:r.score.slice(),tour:P.tour});
    if(m.k==='classA'||m.k==='cfinA'){x.aller=true;P.res.push(x);return x}
    const is=issuePO(S,m,r.score,m.allerScore);x.v=is.v;x.pen=is.pen;x.p=x.v===m.dom?m.ext:m.dom;P.res.push(x);return x});
  if(P.tour===1){
    const dm=out.filter(x=>x.k==='demi'),cd=out.filter(x=>x.k==='cdemi');const tri=(a,b)=>rangPO(S,a)<rangPO(S,b)?[a,b]:[b,a];
    const M2=[];{const[w1,w2]=tri(dm[0].v,dm[1].v),[l1,l2]=tri(dm[0].p,dm[1].p);M2.push({k:'finale',lab:'Finale de la Semaine du Gourdin',dom:w1,ext:w2},{k:'petite',lab:'Match pour la 3e place',dom:l1,ext:l2})}
    if(cd.length){const[w1,w2]=tri(cd[0].v,cd[1].v),[l1,l2]=tri(cd[0].p,cd[1].p);M2.push({k:'cfinale',lab:'Coupe de la Cuillère · finale',dom:w1,ext:w2},{k:'cpetite',lab:'Coupe de la Cuillère · petite finale',dom:l1,ext:l2})}
    out.filter(x=>x.aller).forEach(x=>M2.push({k:x.k==='classA'?'classR':'cfinR',lab:x.k==='classA'?'Match de classement (retour)':'Coupe de la Cuillère · finale retour',dom:x.ext,ext:x.dom,allerScore:x.score}));
    P.tour=2;P.matchs=M2;S.calendrier.push(M2.map(m=>[m.dom,m.ext]));return false}
  /* fin de la Semaine du Gourdin */
  const AR=divDe(S).argent,f=out.find(x=>x.k==='finale'),c=out.find(x=>x.k==='cfinale'||x.k==='cfinR');
  const pe=out.find(x=>x.k==='petite');
  P.fin={champion:f.v,finaliste:f.p,bronze:pe?pe.v:null,cuillere:c?c.v:null};P.tour=3;P.matchs=[];
  const Ch=S.teams[f.v];medailler(S,Ch,'or',Math.round(PO_PRIME.champion*AR));
  medailler(S,S.teams[f.p],'argent',Math.round(PO_PRIME.argent*AR));
  if(pe)medailler(S,S.teams[pe.v],'bronze',Math.round(PO_PRIME.bronze*AR));
  if(c){const Cu=S.teams[c.v];Cu.or+=Math.round(PO_PRIME.cuillere*AR);palmares(S,Cu,'Coupe de la Cuillère')}
  return true;
}
const nomC=(S,id)=>S.teams[id]?S.teams[id].court:'?';
function vuePO(S,T,jour){const P=S.po;if(!P)return null;
  const res=P.res.map(x=>({lab:x.lab,dom:nomC(S,x.dom),ext:nomC(S,x.ext),score:x.score,v:x.v!=null?nomC(S,x.v):null,pen:!!x.pen,aller:!!x.aller,moi:x.dom===T.id||x.ext===T.id,tour:x.tour}));
  const prochain=(P.matchs||[]).map(m=>({lab:m.lab,dom:nomC(S,m.dom),ext:nomC(S,m.ext),moi:m.dom===T.id||m.ext===T.id}));
  const dernier=jour==null?null:res.filter(x=>x.moi&&x.tour===P.tour-(P.fin?0:1)).pop()||null;
  return{tour:jour==null?0:(P.fin?2:P.tour-1),res,prochain,dernier,lanterne:S.lanterne&&S.lanterne.saison===S.saison?nomC(S,S.lanterne.club):null,premier:nomC(S,P.cl[0])};
}
function vuePOFin(S,T){const f=S.po&&S.po.fin;if(!f)return null;
  return{champion:nomC(S,f.champion),finaliste:nomC(S,f.finaliste),bronze:f.bronze!=null?nomC(S,f.bronze):null,cuillere:f.cuillere!=null?nomC(S,f.cuillere):null,premier:nomC(S,S.po.cl[0]),lanterne:S.lanterne?nomC(S,S.lanterne.club):null,
    moi:{champion:f.champion===T.id,finaliste:f.finaliste===T.id,bronze:f.bronze===T.id,cuillere:f.cuillere===T.id,premier:S.po.cl[0]===T.id,lanterne:!!(S.lanterne&&S.lanterne.club===T.id)},
    primes:{champion:Math.round(PO_PRIME.champion*divDe(S).argent),argent:Math.round(PO_PRIME.argent*divDe(S).argent),bronze:Math.round(PO_PRIME.bronze*divDe(S).argent),cuillere:Math.round(PO_PRIME.cuillere*divDe(S).argent)}};
}
/* la pépite de la Lanterne rouge : un jeune à 5 étoiles de potentiel, gratuit, qui arrive à l'intersaison */
function pepiteLanterne(S,nums){const L=S.lanterne;if(!L||L.pepite)return;L.pepite=true;const T=S.teams[L.club];if(!T)return;
  const p=jeuneDuPays(S,pick(RACE_IDS));STATS.forEach(k=>{p.cap[k]=clamp(p[k]+22,p[k],95)});p.pepite=true;arriver(p,0);
  let txt;if(!effectifPlein(T)){T.joueurs.push(p);varierTetes(T,p);txt=p.nom+', une jeune pépite ('+p.poste.toLowerCase()+', '+p.age+' ans, 5 étoiles de potentiel), rejoint votre club gratuitement. On croit en vous.'}
  else{T.or+=20;txt='Une jeune pépite voulait vous rejoindre, mais votre effectif est complet : son club formateur vous verse 20 po de dédommagement.'}
  L.pepiteTxt=txt;if(nums&&nums[T.id]&&nums[T.id].poFin)nums[T.id].poFin.pepite=txt}
/* priorité aux égalités d'enchères pour la Lanterne rouge, jusqu'à la 1re journée de la saison suivante */
const prioLanterne=(S,T)=>!!(S.lanterne&&T&&S.lanterne.club===T.id&&(S.saison===S.lanterne.saison||(S.saison===S.lanterne.saison+1&&S.jour<1)));
function rienAPerdre(S,T,A){if(!S||!S.teams||S.phase!=='saison'||(S.jour||0)<3||(S.po&&S.jour>=S.po.debut)||!T||!A)return false;const cl=classement(S),n=cl.length;if(n<6)return false;
  return cl[n-1].id===T.id&&cl.slice(0,3).some(x=>x.id===A.id)}
const revancheDue=(S,a,b)=>!!(S&&S.lanterne&&!S.lanterne.revanche&&S.saison===S.lanterne.saison+1&&S.phase==='saison'&&S.lanterne.club===a&&S.lanterne.champion===b);
function revancheFaite(S,resultats){const L=S.lanterne;if(!L||L.revanche||S.saison!==L.saison+1)return;if(resultats.some(r=>(r.dom===L.club&&r.ext===L.champion)||(r.ext===L.club&&r.dom===L.champion)))L.revanche=true}
/* LABO : le match amical de début de saison. Il se joue sur une copie de la ligue : ni points, ni blessures, ni argent, ni fatigue.
   On affronte l'adversaire de la dernière journée (pas celui de la première), avec les réglages envoyés pour ce match. */
/* LABO : les stages individuels, payants (idée de Juju). Un par joueur et par saison.
   Stage de note : gros progrès dans une note et plafond relevé (souvent). Stage de talent : un don, version modeste d'un pouvoir de légende (parfois). */
const DONS={
  finition:{nom:'Finition',desc:'Tente sa chance un peu plus souvent et conclut plus facilement ses offensives.'},
  esquive:{nom:'Esquive',desc:'Évite environ un coup sur cinq.'},
  cuir:{nom:'Cuir épais',desc:'Les coups qu\'il reçoit font 30 % moins mal.'},
  cogne:{nom:'Gros bras',desc:'Ses coups font 30 % plus mal.'},
  increvable:{nom:'Increvable',desc:'Perd 6 points de forme de moins à chaque match.'},
  discipline:{nom:'Discipliné',desc:'L\'arbitre le remarque deux fois moins quand il cogne.'}
};
/* le tirage tient compte du poste : uniquement des capacités utiles là où il joue */
/* LABO (15/12, choix de Juju) : une capacité de plus par poste */
DONS.millimetre={nom:'Passe millimétrée',desc:'Ses coureurs concluent plus facilement les actions qu\'il lance.'};
DONS.intimidant={nom:'Intimidant',desc:'Le joueur qu\'il cible (à défaut, la star adverse) perd 10 % de ses moyens pendant tout le match.'};
DONS.bulldozer={nom:'Bulldozer',desc:'Ouvre la voie : +2 % en attaque pour toute l\'équipe.'};
DONS.pointe={nom:'Pointe de vitesse',desc:'Bien reposé (forme 80 ou plus), il apporte nettement plus en attaque.'};
const DONS_K={milli:.97,intim:.90,bull:1.02,pointe:1.15};
const DONS_POSTE={Coureur:['finition','esquive','cuir','increvable'],Passeur:['finition','esquive','cuir','increvable'],Cogneur:['cogne','cuir','discipline','increvable'],Pilier:['cogne','cuir','discipline','increvable'],Magicien:['esquive','cuir','increvable','finition'],'Trois-quarts':['cuir','increvable','esquive','discipline']}; /* 17/12 : le trois-quarts, des capacités génériques */
const SUPER_POSTE={Magicien:['souffle','idole','sangfroid','capitaine'],Coureur:['eclair','finisseur','sangfroid','esquive','roublard'],Passeur:['meneur','capitaine','souffle','sangfroid','idole'],Cogneur:['rempart','terreur','boucher','roc'],Pilier:['rempart','roc','terreur','capitaine'],'Trois-quarts':['sangfroid','capitaine','souffle','roc']};
const STAGES={
  f:{nom:'Stage de force',cout:30,note:'f',lieu:'chez les forgerons nains'},
  v:{nom:'Stage de vitesse',cout:30,note:'v',lieu:'avec les messagers elfes'},
  t:{nom:'Stage d\'adresse',cout:30,note:'t',lieu:'chez les jongleurs de la foire'},
  sp:{nom:'Stage de spécialité',cout:30,note:'sp',lieu:'chez les anciens de son peuple'},
  talent:{nom:'Stage de talent',cout:60,talent:true,lieu:'chez un vieux maître dont personne ne connaît le nom'}
};
const posteDon=p=>DONS_POSTE[p.poste]?p.poste:'Cogneur';
const DONS_LABO={Coureur:['pointe'],Passeur:['millimetre'],Cogneur:['intimidant'],Pilier:['bulldozer']};
const SUPER_LABO={Cogneur:['demolisseur'],Pilier:['gardecorps']};
const donsPoste=po=>DONS_POSTE[po].concat(DONS_LABO[po]||[]);
const superPoste=po=>SUPER_POSTE[po].concat(SUPER_LABO[po]||[]);
const SUPER_K={demoP:.3,demoOk:.42,demoGrave:.2,demoRouge:.25,demoJaune:.2,garde:.5,gardeAsn:.25,gardeCoup:.7,gardeDef:1.04};
function stagesPossibles(S,T,p){
  return Object.keys(STAGES).filter(k=>{const x=STAGES[k];if(x.talent)return!p.leg&&(!p.don||!p.pv);return x.note!=='sp'||!p.espece})}
/* 24/12 (Juju, cadeau de Noël) : BON DE STAGE. `G(S,T).bonStage` = nombre de bons ; le prochain stage (de note ou de talent) est gratuit et consomme un bon. */
/* 31/12 (Juju : « le premier stage après avoir reçu le cadeau, il faut qu'il soit gratuit ») : un paquet reçu mais PAS ENCORE DÉBALLÉ vaut déjà un bon ; le stage le déballe tout seul. */
const paquetsStage=g=>((g&&g.cadeaux)||[]).filter(c=>!c.ouvert&&(!c.bon||c.bon==='stage'));
function bonStage(S,T){try{const g=G(S,T||S.teams[0]);return Math.max(0,g.bonStage|0)+paquetsStage(g).length}catch(e){return 0}}
function prendreBon(S,T){const g=G(S,T);if((g.bonStage|0)>0){g.bonStage=(g.bonStage|0)-1;return true}const c=paquetsStage(g)[0];if(c){c.ouvert=true;return true}return false}
/* 31/12 (Juju : « le prochain stage de tous les copains, c'est gratuit, et on ne s'occupe plus du cadeau ») : UNE FOIS par ligue où le cadeau de Noël a été déposé,
   chaque ami a exactement un bon, que son paquet soit fermé, ouvert ou déjà utilisé. Appelée avant chaque geste, à chaque étape et pour l'affichage. */
function offrirStages(S){if(!S||!S.multi||S.stagesOfferts||!Array.isArray(S.teams))return false;const H=S.teams.filter(estH);if(!H.some(T=>((T.gest||{}).cadeaux||[]).some(c=>(c.s==null?1:c.s)<(S.saison||1))))return false; /* le cadeau de l'intersaison passée ; un cadeau déposé plus tard se déballe normalement */
  S.stagesOfferts=1;H.forEach(T=>{const g=G(S,T);(g.cadeaux||[]).forEach(c=>{if((c.s==null?1:c.s)<(S.saison||1))c.ouvert=true});g.bonStage=1});return true}
function stageRefus(S,T,p,k){
  if(!p||!STAGES[k])return'Stage inconnu.';if(p.temp||p.pret)return'Il ne fait que passer au club.';
  if(S.phase!=='saison'&&S.phase!=='inter')return'Pas de stage pour l\'instant.';
  if(p.stageS===S.saison)return'Un seul stage par joueur et par saison.';
  if(p.blesse>0)return'Il est blessé : il faut d\'abord qu\'il guérisse.';if(p.conge>0)return'Il est déjà absent.';
  if(!stagesPossibles(S,T,p).includes(k))return'Ce stage ne lui convient pas.';
  if(bonStage(S,T))return null; /* 31/12 : gratuit, donc possible même caisse vide ou dans le rouge */
  if(huissiers(S,T))return'Les huissiers bloquent les dépenses.';
  if(T.or<STAGES[k].cout)return'Il vous faut '+STAGES[k].cout+' po.';return null}
function envoyerEnStage(S,k,id,T){
  T=T||S.teams[0];const p=T.joueurs.find(x=>x.id===id);const e=stageRefus(S,T,p,k);if(e)return{erreur:e};
  const x=STAGES[k],bon=prendreBon(S,T);if(!bon)T.or-=x.cout;p.stageS=S.saison;p.conge=x.talent?2:1;p.enStage=true;
  const il=p.sexe==='f'?'Elle':'Il',e_=p.sexe==='f'?'e':'';let msg=(bon?'Bon de stage utilisé : rien à payer. ':'')+p.nom+' part '+x.lieu+'. ';
  if(x.note){const n=x.note;p[n]=p[n]||0;p.cap[n]=Math.max(p.cap[n]||0,p[n]);
    if(R()<.75){const g=PROG_K.on?ri(2,4):ri(4,7),c=ri(3,6); /* 17/12 : un stage fait gagner +2 à +4 (avant +4 à +7) ; le plafond monte pareil */p.cap[n]=Math.min(Math.max(p.cap[n],n==='sp'?99:capMax(p)),p.cap[n]+c);p[n]=Math.min(p.cap[n],p[n]+g);msg+=il+' revient transformé'+e_+' : +'+g+' en '+ENTR[n].nom.toLowerCase()+', et son plafond monte de '+c+'.'}
    else{const g1=PROG_K.on?1:3;p.cap[n]=Math.min(Math.max(p.cap[n],n==='sp'?99:capMax(p)),p.cap[n]+2);p[n]=Math.min(p.cap[n],p[n]+g1);msg+=il+' a surtout découvert les tavernes du coin. +'+g1+' en '+ENTR[n].nom.toLowerCase()+' quand même, et son plafond monte de 2.'}}
  else{const t=R(),po=posteDon(p);
    if(t<.1&&!p.pv){p.pv=pick(superPoste(po));p.pvStage=true;msg+='Incroyable ! '+il+' revient avec une SUPER capacité : '+POUVOIRS[p.pv].nom+'. '+POUVOIRS[p.pv].desc}
    else if(t<.6&&!p.don){p.don=pick(donsPoste(po));msg+='Surprise ! '+il+' revient avec une nouvelle capacité : '+DONS[p.don].nom+'. '+DONS[p.don].desc}
    else{const m={Coureur:'v',Passeur:'t'}[p.poste]||'f';const g=PROG_K.on?ri(3,5):ri(5,8),c=ri(4,6);p.cap[m]=Math.min(Math.max(p.cap[m]||0,p[m]||0,capMax(p)),Math.max(p.cap[m]||0,p[m]||0)+c);p[m]=Math.min(p.cap[m],(p[m]||0)+g);msg+='Pas de nouvelle capacité cette fois, mais le vieux maître l\'a fait travailler dur : +'+g+' en '+ENTR[m].nom.toLowerCase()+', et son plafond monte de '+c+'.'}}
  return{ok:true,msg:msg+' '+il+' manquera '+(x.talent?'les deux prochains matchs':'le prochain match')+'.'}}
/* ---------- 18/12 (MAJ inter saison 1-2, étape 5) : LE STAGE DE COHÉSION, en duo ou en trio ----------
   Depuis l'écran Équipe : 2 ou 3 joueurs partent ensemble (COHESION.prix : 12 po à deux, 18 po à trois). Ils manquent l'entraînement de la semaine
   (pas le match). Effet : leur camaraderie monte (+COHESION.k chacun), celle du reste de l'équipe un peu (+1) : ça peut dégeler un « vestiaire glacial » ;
   les brouilles entre eux s'effacent et ils deviennent « Inséparables » (lien d'amitié, +1,5 % alignés ensemble). Une fois sur six, ça tourne mal :
   deux d'entre eux reviennent brouillés (lien « Brouille »). Un stage tous les COHESION.periode matchs. Hasard à part (les matchs ne changent pas). */
const COHESION={prix:{2:12,3:18},k:[4,8],equipe:1,rate:1/6,periode:3};
function cohesionRefus(S,T,ids){const g=G(S,T);if(!Array.isArray(ids))return'Choisissez 2 ou 3 joueurs.';const P=[...new Set(ids)].map(id=>T.joueurs.find(p=>p.id===id));
  if(P.length<2||P.length>3||P.some(p=>!p))return'Choisissez 2 ou 3 joueurs de votre club.';
  if(P.some(p=>p.mort||p.temp||p.pret||p.mercenaire||p.enStage||p.cohesion>0))return'Un de ces joueurs n\'est pas disponible pour un stage.';
  const prix=COHESION.prix[P.length];if(T.or<prix)return'Il vous faut '+prix+' po.';if(typeof huissiers==='function'&&huissiers(S,T))return'Les huissiers bloquent les dépenses.';
  const c=g.cohesionJ;if(c&&c.s===S.saison&&(S.jour||0)-c.j<COHESION.periode)return'Un stage de cohésion tous les '+COHESION.periode+' matchs : le prochain dans '+pl(COHESION.periode-((S.jour||0)-c.j),'match')+'.';
  return null}
const COHESION_OK=[
  (n,l)=>n+' sont partis '+l+'. Ils reviennent en se tapant dans le dos, avec des surnoms que personne d\'autre ne comprend.',
  (n,l)=>'Stage de cohésion '+l+' pour '+n+'. Ils ont construit une cabane, l\'ont brûlée, et en sont très fiers.',
  (n,l)=>n+' rentrent '+l.replace(/^(à|au|aux|dans|en|sur) /,'de ')+' soudés comme les doigts d\'un gant de cogneur.',
  (n,l)=>'Trois jours '+l+' : '+n+' ont partagé une tente, une marmite et une chanson à boire. Le vestiaire n\'est plus le même.',
  (n,l)=>n+' reviennent du stage '+l+' en finissant les phrases les uns des autres. C\'est touchant, et un peu inquiétant.'];
const COHESION_RATE=[
  (a,b,l)=>'Stage de cohésion '+l+' : '+a+' a mangé la part de '+b+'. Ils ne se parlent plus.',
  (a,b,l)=>a+' et '+b+' sont revenus du stage '+l+' par deux chemins différents. Une histoire de canoë renversé.',
  (a,b,l)=>'Le stage de cohésion '+l+' a tourné au pugilat : '+a+' accuse '+b+' d\'avoir triché aux osselets.',
  (a,b,l)=>a+' et '+b+' rentrent brouillés : il paraît que l\'un ronfle et que l\'autre parle en dormant.'];
const COHESION_LIEUX=['au bord du lac de Mornebouse','dans les grottes des Trois-Chèvres','à la ferme du père Tabourin','en forêt, sans carte ni boussole','au monastère des Moines Cogneurs','dans une auberge de montagne'];
function stageCohesion(S,ids,T){if(COHESION_EN_PAUSE)return{erreur:'Le stage de cohésion est en pause pour l\'instant.'};T=T||humains(S)[0];const e=cohesionRefus(S,T,ids);if(e)return{erreur:e};
  const P=[...new Set(ids)].map(id=>T.joueurs.find(p=>p.id===id)),prix=COHESION.prix[P.length];
  const r=graine(((S.saison||1)*7919+(S.jour||0)*131+P.reduce((s,p)=>s+p.id*13,0)+777)>>>0),rk=(a,b)=>a+Math.floor(r()*(b-a+1)),pk=a=>a[Math.floor(r()*a.length)];
  T.or-=prix;G(S,T).cohesionJ={s:S.saison,j:S.jour||0};const lieu=pk(COHESION_LIEUX);
  P.forEach(p=>{p.cohesion=1;camar(p,rk(COHESION.k[0],COHESION.k[1]))});T.joueurs.forEach(p=>{if(!P.includes(p)&&!p.mort)camar(p,COHESION.equipe)});
  T.liens=T.liens||[];const paire=(a,b)=>L=>(L.a===a.id&&L.b===b.id)||(L.a===b.id&&L.b===a.id);
  const nomsDe=L=>L.length===2?L[0]+' et '+L[1]:L[0]+', '+L[1]+' et '+L[2];const noms=nomsDe(P.map(p=>p.nom.split(' ')[0]));
  let msg,rate=r()<COHESION.rate;
  if(rate){const a=P[0],b=P[1+Math.floor(r()*(P.length-1))];T.liens=T.liens.filter(L=>!paire(a,b)(L));T.liens.push({a:a.id,b:b.id,k:'brouille'});camar(a,-5);camar(b,-5);
    msg=pk(COHESION_RATE)(a.nom.split(' ')[0],b.nom.split(' ')[0],lieu)}
  else{for(let i=0;i<P.length;i++)for(let k=i+1;k<P.length;k++){const a=P[i],b=P[k];T.liens=T.liens.filter(L=>!paire(a,b)(L));if(k===i+1)T.liens.push({a:a.id,b:b.id,k:'ami'})}
    while(T.liens.length>5)T.liens.shift();msg=pk(COHESION_OK)(noms,lieu)}
  const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(msg);
  return{ok:true,rate,msg:msg+(rate?'':' '+(P.every(p=>p.sexe==='f')?'Elles':'Ils')+' manqueront l\'entraînement de la semaine, pas le match.')}}

/* LABO (17/12, idée d'un ami, validée par Juju) : LA RECONVERSION. Une fois par carrière, définitive : un stage (RECONV.mois salaires, RECONV.min po au moins),
   un match d'absence, puis RECONV.matchs matchs à apprendre le poste (−15 %, puis −11 %, −8 %, −4 %). Un mastodonte reste pilier ; personne d'autre ne devient pilier.
   La note au poste suit d'office (calculée avec les notes du joueur et la formule du nouveau poste). */
const RECONV={matchs:4,malus:.15,mois:4,min:15};
const coutReconv=p=>Math.max(RECONV.min,Math.round(RECONV.mois*(p.sal||0)));
function postesReconv(p){if(TROISQ_EN_PAUSE||!p||p.race==='mastodonte'||p.espece)return[];return POSTE_IDS.filter(po=>po!==p.poste&&po!=='Pilier'&&po!=='Magicien')}
function reconvRefus(S,T,p,vers){
  if(TROISQ_EN_PAUSE)return'La reconversion est en pause pour l\'instant.';
  if(!p||!T||!T.joueurs.includes(p))return'Joueur introuvable.';if(p.temp||p.pret||p.mercenaire)return'Il ne fait que passer au club.';
  if(p.leg||p.mythe||p.krom)return'Une légende ne change pas de poste : c\'est le poste qui s\'adapte à elle.';
  if(p.reconverti)return(p.sexe==='f'?'Elle':'Il')+' a déjà changé de poste une fois : c\'est définitif.';
  if(p.race==='mastodonte'||p.espece)return'Un mastodonte reste pilier : on ne le fera pas courir.';
  if(S.phase!=='saison'&&S.phase!=='inter')return'Pas de reconversion pour l\'instant.';
  if(p.mort)return'Trop tard.';if(p.blesse>0)return'Il est blessé : il faut d\'abord qu\'il guérisse.';if(p.conge>0)return'Il est déjà absent.';
  if(vers!==undefined&&!postesReconv(p).includes(vers))return'Ce poste ne lui est pas ouvert.';
  if(huissiers(S,T))return'Les huissiers bloquent les dépenses.';
  const c=coutReconv(p);if(T.or<c)return'Il vous faut '+c+' po.';return null}
const BREVES_RECONV=[
  (n,de,vers,e)=>n+', ex-'+de+', se découvre '+vers+'. « J\'ai toujours su que c\'était ma vocation », jure-t-'+(e?'elle':'il')+', sans convaincre personne.',
  (n,de,vers,e)=>'Reconversion express : '+n+' range sa tenue de '+de+' et part apprendre le métier de '+vers+'. Ses coéquipiers parient déjà sur la date du retour en arrière (il n\'y en aura pas).',
  (n,de,vers,e)=>'On a vu '+n+' courir dans le mauvais sens à l\'entraînement. Normal : '+(e?'elle':'il')+' passe de '+de+' à '+vers+'. Le coach parle de « période d\'adaptation ».',
  (n,de,vers,e)=>n+' a signé sa reconversion au dos d\'une note de taverne : '+de+' hier, '+vers+' demain. Les supporters ont déjà commandé le maillot (avec une faute d\'orthographe).',
  (n,de,vers,e)=>'Stage de reconversion pour '+n+' : de '+de+' à '+vers+'. « Le ballon est rond partout », philosophe '+(e?'l\'intéressée':'l\'intéressé')+'. Le ballon est ovale.'];
function reconvertir(S,id,vers,T){
  T=T||S.teams[0];const p=T.joueurs.find(x=>x.id===id);const e=reconvRefus(S,T,p,vers===undefined?null:vers);if(e)return{erreur:e};
  if(!postesReconv(p).includes(vers))return{erreur:'Ce poste ne lui est pas ouvert.'};
  const c=coutReconv(p),de=p.poste;T.or-=c;p.reconverti={de,vers,saison:S.saison||1};p.poste=vers;delete p._role;delete p.reapp;
  p.conge=Math.max(p.conge||0,1);p.enStage=true;p.apprend=RECONV.matchs;if(p.entr&&p.entr!=='repos'&&typeof conseilEntr==='function')p.entr=conseilEntr(p);
  const f=p.sexe==='f',lo=x=>String(x).toLowerCase();
  const t=BREVES_RECONV[Math.floor(R()*BREVES_RECONV.length)](p.nom,lo(de),lo(vers),f);
  const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t);if(S.multi&&typeof ligueNews==='function')ligueNews(S,T.court+' : '+t);
  return{ok:true,cout:c,msg:p.nom+' part en stage de reconversion ('+c+' po) : '+lo(de)+' hier, '+lo(vers)+' demain. '+(f?'Elle':'Il')+' manquera le prochain match, puis jouera '+RECONV.matchs+' matchs à apprendre son nouveau poste (−15 %, de moins en moins). Au poste de '+lo(vers)+', '+(f?'elle':'il')+' vaut '+notePoste(p)+'.'}}
/* LABO : le défi entre amis. Chacun exporte son équipe en code ; le match se joue sur le téléphone de celui qui colle le code.
   Sans enjeu : tout se passe sur des copies. Même paire de codes = même match (graine tirée des deux équipes). */
function equipeDefi(S,T){T=T||S.teams[0];const g=G(S,T),c=g.choix||{};const x=JSON.parse(JSON.stringify(T));
  x.joueurs=x.joueurs.filter(p=>!p.temp&&!p.pret&&!p.mort);['liste','dr','dernier'].forEach(k=>delete x[k]);
  return{v:1,saison:S.saison||1,eq:x,choix:{consigne:c.consigne||'normal',tactique:c.tactique||'equilibre'}}}
function hachage(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function defiEntreAmis(S,da,db,N){
  /* ordre fixe entre les deux équipes : les deux amis voient exactement le même match */
  if(hachage(JSON.stringify(da))>hachage(JSON.stringify(db))){const r=defiEntreAmis(S,db,da,N),t=r.stats;
    return Object.assign(r,{moiDom:false,stats:{v:t.d,n:t.n,d:t.v,bp:t.bc,bc:t.bp,N:t.N}})}
  N=N||100;const prep=(d,id,dec)=>{const T=JSON.parse(JSON.stringify(d.eq));T.id=id;T.humain=true;
    if(dec)T.joueurs.forEach(p=>{p.id+=dec});T.joueurs.forEach(p=>{if(p.blesse>0||p.suspendu>0){p.blesse=0;p.suspendu=0}});
    if(places(onzeDe(T).tit)<NB_TIT-EPS_PL)choisirTitulaires(T);return T};
  const ids=new Set(da.eq.joueurs.map(p=>p.id)),dec=db.eq.joueurs.some(p=>ids.has(p.id))?1000000:0;
  const A0=prep(da,0,0),B0=prep(db,1,dec);
  const S2=Object.assign({},S,{teams:[A0,B0],memo:JSON.parse(JSON.stringify(S.memo||{})),multi:false,enLigue:false});
  const opts=(d,T)=>({consigne:d.choix.consigne,pot:false,marque:null,plan:1,tactique:d.choix.tactique,pression:false,ordres:{}});
  const g0=hachage(JSON.stringify([da.eq.nom,db.eq.nom,da.eq.joueurs.map(p=>[p.id,p.f,p.v,p.t]),db.eq.joueurs.map(p=>[p.id,p.f,p.v,p.t])].sort()));
  const vraiR=R,vS=_S;let v=0,n=0,d=0,bp=0,bc=0,res=null,A=null,B=null;
  try{EXPL_OFF=true;
    for(let k=0;k<N;k++){R=graine(g0+7919*k);const a=JSON.parse(JSON.stringify(A0)),b=JSON.parse(JSON.stringify(B0));
      const dom=k%2===0;const r=dom?simMatch(S2,a,b,[opts(da),opts(db)]):simMatch(S2,b,a,[opts(db),opts(da)]);
      const x=dom?r.score[0]:r.score[1],y=dom?r.score[1]:r.score[0];bp+=x;bc+=y;if(x>y)v++;else if(x<y)d++;else n++}
    EXPL_OFF=false;R=graine(g0);A=JSON.parse(JSON.stringify(A0));B=JSON.parse(JSON.stringify(B0));
    res=simMatch(S2,A,B,[opts(da),opts(db)]);
  }finally{R=vraiR;_S=vS;EXPL_OFF=false}
  S2.teams=[A,B];
  let art=null;try{art=articleDe(S2,res,null)}catch(e){art=null}
  return{res,art,A,B,moiDom:true,stats:{v:v/N,n:n/N,d:d/N,bp:bp/N,bc:bc/N,N}}}
function jouerAmical(S,ordres){
  S.amicalDu=S.saison;
  const C=JSON.parse(JSON.stringify(S));C.amicalDu=S.saison;C.amicalMasque=true; /* la gazette de l'amical ne nomme ni plans ni signatures */C.calendrier[0]=C.calendrier[C.calendrier.length-1].map(x=>x.slice());
  const out=jouerJournee(C,ordres);courant(S);
  if(!out)return null;
  ['memo','memoC','memoG','memoR'].forEach(k=>{if(C[k])S[k]=C[k]}); /* 18/12 (gazette 2c) : ce que les amis ont lu dans la gazette de l'amical compte dans leur mémoire anti-répétition */
  if(S.multi&&typeof marcheCommun==='function'){S.marche=marcheCommun(S);if(typeof renouvelerPrives==='function')renouvelerPrives(S)} /* le mercato de la journée 1 rouvre après l'amical */
  const H=humains(S);
  H.forEach(T=>{const g=G(S,T),o=ordres&&ordres[T.id];if(o){g.derniersOrdres=o;g.absent=0}});
  const prochain=id=>{const m=S.calendrier[0].find(([a,b])=>a===id||b===id);return m?(m[0]===id?'Vous recevez ':'Vous vous déplacez chez ')+S.teams[m[0]===id?m[1]:m[0]].nom+'.':null};
  Object.keys(out.par).forEach(id=>{const g=out.par[id];g.amical=true;g.jour=0;
    ['comptes','solde','infirmerie','vente','pop','mini','coupe','deuils','vestEcho'].forEach(k=>delete g[k]);
    if(g.coulisses)delete g.coulisses.avant;g.prochain=prochain(+id);
    if(g.pourquoi)g.pourquoi.lecon=g.pourquoi.lecon||null});
  out.commune.amical=true;out.commune.jour=0;delete out.commune.coupe;out.commune.classement=null;
  delete S.annonceEchelle; /* 18/12 : la brève de la nouvelle échelle a paru dans la gazette de l'amical */return out;
}
/* comptes, ferveur, dettes et gazette d'un club humain après sa journée */

/* ================= LABO (13/12, lot 4) : la vie sociale de la ligue =================
   Paris (un par journée, sur un match où l'on ne joue pas, 5 po au plus, le bookmaker gobelin garde 10 %),
   pronostics sans argent (classement des devins), déclarations d'avant-match, pactes entre coachs,
   trophées de fin de saison, action de la saison votée par tous, bilan de fin de saison à cocher, statistiques d'usage. */
const PARI_MAX=5;
function forceClub(T){const P=onzeDe(T).tit.filter(p=>!p.temp);return P.length?P.reduce((s,p)=>s+notePoste(p),0)/P.length:50}
/* les cotes d'un match de la journée : favori payé peu, outsider payé gros (marge du bookmaker : 10 %) */
function cotesMatch(S,jour,m){const M=S.calendrier[jour]&&S.calendrier[jour][m];if(!M)return null;const A=S.teams[M[0]],B=S.teams[M[1]];
  /* réglé par simulation (13/12, 1 200 matchs) : l'avantage du terrain pèse, l'écart de niveau un peu moins qu'on ne croit */
  const d=clamp((forceClub(A)+2-forceClub(B))/8,-3,3);let pH=.47+.042*d,pA=.33-.038*d,pN=Math.max(.14,1-pH-pA);const t=pH+pA+pN;pH/=t;pA/=t;pN/=t;
  const c=x=>Math.max(1.1,Math.round(.9/x*10)/10);return{'1':c(pH),'N':c(pN),'2':c(pA)}}
const issueMatch=r=>r.score[0]>r.score[1]?'1':r.score[0]<r.score[1]?'2':'N';
const PARIS_FERMES='Les paris sont fermés.';
/* 27/12 : une mise posée avant la fermeture revient dans la caisse, une seule fois (le pari est effacé dans le même geste), avec une ligne dans la gazette suivante */
function rembourserParis(S){if(!PARIS_EN_PAUSE||!S||!S.teams)return 0;let n=0;humains(S).forEach(T=>{const g=G(S,T);if(!g)return;if(Array.isArray(g.pronos))registreDe(g);
  const m=g.pari?Math.max(0,Math.floor(Number(g.pari.mise)||0)):0;if(g.pari){g.pari=null;if(m){T.or+=m;n++;(g.lignesGaz=g.lignesGaz||[]).push('Le bookmaker gobelin a fermé boutique : vos '+m+' po de mise vous sont rendus.')}}
  if(g.pronos)g.pronos=null});return n}
function parier(S,T,m,choix,mise){if(PARIS_EN_PAUSE)return PARIS_FERMES;const g=G(S,T),jour=S.jour||0;if(S.phase!=='saison')return'Pas de pari pour l\'instant.';
  const M=S.calendrier[jour]&&S.calendrier[jour][m];if(!M)return'Match introuvable.';if(M[0]===T.id||M[1]===T.id)return'On ne parie pas sur son propre match.';
  if(!['1','N','2'].includes(choix))return'Pari invalide.';mise=Math.floor(Number(mise)||0);if(mise<1||mise>PARI_MAX)return'La mise va de 1 à '+PARI_MAX+' po.';
  const ancien=g.pari&&g.pari.jour===jour?g.pari:null;const dispo=T.or+(ancien?ancien.mise:0);if(dispo<mise)return'Il vous faut '+mise+' po.';
  if(ancien)T.or+=ancien.mise;const cote=cotesMatch(S,jour,m)[choix];T.or-=mise;g.pari={jour,m,choix,mise,cote};return null}
function annulerPari(S,T){const g=G(S,T);if(PARIS_EN_PAUSE&&g.pari){rembourserParis(S);return null}if(g.pari&&g.pari.jour===(S.jour||0)){T.or+=g.pari.mise;g.pari=null;return null}return'Aucun pari en cours.'}
function pronostiquer(S,T,liste){if(PARIS_EN_PAUSE)return PARIS_FERMES;const g=G(S,T),jour=S.jour||0;if(S.phase!=='saison')return'Pas de pronostic pour l\'instant.';const L={};
  (S.calendrier[jour]||[]).forEach((M,m)=>{const c=liste&&liste[m];if(['1','N','2'].includes(c)&&M[0]!==T.id&&M[1]!==T.id)L[m]=c});registreDe(g);g.pronos={jour,L};return null}
const DECL={chambre:['{moi} va manger {adv} tout cru. Prévenez leur kiné.','J\'ai déjà réservé la taverne pour fêter ça. {adv} peut venir, ils paieront la tournée.','{adv} ? Connais pas. On verra s\'ils existent encore après le match.'],
  respect:['Respect à {adv}. Ce sera un beau match, que le meilleur gagne.','{adv} joue bien au ballon. Il faudra être sérieux.','Grand respect pour {adv}. Mais on vient pour gagner.'],
  mystere:['Je ne dirai rien. Mais regardez bien la douzième minute.','Nous avons préparé quelque chose. Je n\'en dirai pas plus.','Ils croient savoir ce qu\'on va faire. Ils se trompent.']};
function declarer(S,T,v){if(!DECL[v])return'Déclaration inconnue.';const pm=prochainMatch(S,T);if(!pm)return'Pas de match en vue.';
  const t=pick(DECL[v]).replace(/\{moi\}/g,T.court).replace(/\{adv\}/g,pm.adv.court);((S.decl=S.decl||{})[S.jour||0]=S.decl[S.jour||0]||{})[T.id]={v,t};return null}
const declDe=(S,id,jour)=>{const d=((S.decl||{})[jour==null?(S.jour||0):jour]||{})[id]||null;return d&&d.s&&d.s!==(S.saison||1)?null:d};
/* 28/12 (audit, Juju : « OK pour la conférence de presse ») : LA CONFÉRENCE DE PRESSE. Avant un match, un coach annonce à tous le plan qu'il va jouer. Vrai ou bluff :
   la gazette le dit après, et chaque club garde sa réputation (T.presse = {t : paroles tenues, b : bluffs}). Une annonce ne se reprend pas. Rien les jours de coupe ni à l'amical.
   En ligue, aucun effet sur le match : c'est l'autre ami qui y croit ou pas. En solo, l'entraîneur d'en face parle aussi, et il croit d'autant plus vos annonces que vous tenez parole
   (PRESSE_K) : s'il y croit, il prépare le contre du plan annoncé. */
/* 28/12, 11h41 (Juju : « enlève l'annonce du plan à la presse, ça complique les choses ») : EN PAUSE, code gardé. Plus d'annonce, ni de l'ordinateur, ni d'un ami, et une annonce déjà faite ne se montre plus. L'almanach reste. */
const PRESSE_EN_PAUSE=true;
const PRESSE_K={parle:.55,francs:[.9,.65,.4],croit:.3,croitR:.4,jour:2};
const PRESSE_PLANS=['sol','contre','pressing','aerien','mur','equilibre'];
const PRESSE_NOM={sol:'le Jeu au sol',contre:'la Contre',pressing:'le Pressing',aerien:'le Jeu aérien',mur:'le Mur',equilibre:'l\'Équilibré'};
const presseFam=t=>FAMILLE_V[t]||t||'equilibre';
const presseH=(...a)=>{let h=2166136261;a.forEach(x=>{const t=String(x);for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)});h^=h>>>15;h=Math.imul(h,0x5bd1e995);h^=h>>>13;return(h>>>0)/4294967296};
const presseAmical=S=>!!((S.multi||S.enLigue)&&(S.jour||0)===0&&S.amicalDu!==S.saison&&!(S.reglages&&S.reglages.amical===false));
const presseOuverte=(S,T)=>!!(!PRESSE_EN_PAUSE&&S&&T&&S.phase==='saison'&&!S.fini&&!presseAmical(S)&&!jourCoupe(S)&&(S.multi||S.enLigue||(S.saison||1)>1||(S.jour||0)>=PRESSE_K.jour)&&prochainMatch(S,T));
const presseVoix=T=>{const L=(T.joueurs||[]).filter(p=>!p.mort&&!p.pret);const p=L.find(x=>x.id===T.brassard)||L.find(x=>x.titulaire)||L[0];return p?{nom:p.nom,race:p.race,tete:p.tete}:null};
function poserAnnonce(S,T,plan,adv){const f=[['Au prochain match, nous jouerons {p}. Que tout le monde le note.'],['Nous n\'avons rien à cacher : ce sera {p}.'],['Vous pouvez l\'écrire : contre {a}, nous sortirons {p}.']],k=Math.floor(presseH('ph',S.saison,S.jour,T.id)*f.length);
  ((S.decl=S.decl||{})[S.jour||0]=S.decl[S.jour||0]||{})[T.id]={v:'plan',p:plan,s:S.saison||1,t:f[k][0].replace('{p}',PRESSE_NOM[plan]).replace('{a}',adv.court),par:presseVoix(T)}}
function annoncerPlan(S,T,plan){if(!PRESSE_PLANS.includes(plan))return'Plan inconnu.';if(!presseOuverte(S,T))return'Pas de conférence de presse pour ce match.';
  const d=declDe(S,T.id);if(d&&d.v==='plan')return'Vous avez déjà parlé à la presse : une annonce ne se reprend pas.';const adv=prochainMatch(S,T).adv;poserAnnonce(S,T,plan,adv);
  if(!S.multi&&!S.enLigue&&S.opts&&S.opts[adv.id]){const r=T.presse||{},n=(r.t||0)+(r.b||0),conf=n?(r.t||0)/n:.5;if(presseH('croit',S.graine||0,S.saison,S.jour,plan)<PRESSE_K.croit+PRESSE_K.croitR*conf)S.opts[adv.id].tactique=contreMaitrise(adv,plan)}
  return null}
/* solo : mon prochain adversaire parle à la presse un match sur deux ; chaque club est plus ou moins franc, toute la saison */
function annonceIA(S){if(S.multi||S.enLigue)return;const T=S.teams[0];if(!presseOuverte(S,T))return;const adv=prochainMatch(S,T).adv,o=S.opts&&S.opts[adv.id];if(!o||declDe(S,adv.id)||presseH('parle',S.graine||0,S.saison,S.jour,adv.id)>PRESSE_K.parle)return;
  const franc=PRESSE_K.francs[Math.floor(presseH('franc',S.graine||0,S.saison,adv.id)*3)],vrai=presseFam(o.tactique);
  let p=vrai;if(presseH('vrai',S.graine||0,S.saison,S.jour,adv.id)>franc||!PRESSE_PLANS.includes(vrai)){const L=PRESSE_PLANS.filter(k=>k!==vrai);p=L[Math.floor(presseH('faux',S.graine||0,S.saison,S.jour,adv.id)*L.length)]}
  poserAnnonce(S,adv,p,T)}
/* après les matchs : parole tenue ou bluff (sans jamais nommer le vrai plan d'un bluffeur) */
function presseApres(S,jour,resultats){const D=(S.decl||{})[jour];if(!D)return;resultats.forEach(r=>[0,1].forEach(i=>{const id=i?r.ext:r.dom,d=D[id];if(!d||d.v!=='plan'||(d.s&&d.s!==(S.saison||1)))return;
  const T=S.teams[id],joue=presseFam((r.tac0||r.tactique||[])[i]);d.ok=joue===d.p;const x=T.presse=T.presse||{t:0,b:0};x[d.ok?'t':'b']++;
  if(S.multi&&estH(T)&&typeof ligueNews==='function')ligueNews(S,T.court+' avait annoncé '+PRESSE_NOM[d.p]+' à la presse. '+(d.ok?'Promesse tenue.':'C\'était du bluff.'))}))}
function presseDe(S,jour,r){if(PRESSE_EN_PAUSE)return null;const D=(S.decl||{})[jour];if(!D||!r)return null;const L=[r.dom,r.ext].map(id=>({id,d:D[id]})).filter(x=>x.d&&x.d.v==='plan'&&x.d.ok!==undefined).map(x=>({club:S.teams[x.id].court,t:x.d.t,ok:x.d.ok,par:x.d.par,n:Object.assign({},S.teams[x.id].presse)}));return L.length?L:null}
/* 28/12 (audit, Juju : « OK pour l'almanach ») : L'ALMANACH DE LA SAISON, un petit livre souvenir fabriqué avec les vrais résultats. Rangé dans S.almanachs (un par saison),
   avec des noms et des portraits seulement (jamais de numéro de club : rien à traduire à l'écran). Aucun tirage. */
function almanachDe(S){if(!S||!S.classFinal||!S.classFinal.length)return null;const s=S.saison||1,nom=id=>((S.teams.find(T=>T.id===id)||{}).court)||'?',carte=p=>p?{nom:p.nom,race:p.race,tete:p.tete,poste:p.poste}:null;
  const fame=(S.fame||[]).filter(f=>f.saison===s),de=t=>fame.find(f=>f.titre===t);
  const M=(S.hist||[]).filter(h=>h.s===s).map(h=>({j:h.j,a:h.d,b:h.e,x:h.sc[0],y:h.sc[1]}));const lig=m=>m?{a:nom(m.a),b:nom(m.b),x:m.x,y:m.y,j:m.j+1}:null;
  const nj=Math.max(1,...S.classFinal.map(c=>c.j||0)),reg=M.filter(m=>m.j<nj),der=nj-Math.floor(nj/2);
  const large=reg.slice().sort((a,b)=>Math.abs(b.x-b.y)-Math.abs(a.x-a.y)||(b.x+b.y)-(a.x+a.y))[0],fou=reg.filter(m=>m!==large).sort((a,b)=>(b.x+b.y)-(a.x+a.y)||Math.abs(a.x-a.y)-Math.abs(b.x-b.y))[0];
  let serie=null,fin=null;S.teams.forEach(T=>{let n=0,p=0,k=0;reg.filter(m=>m.a===T.id||m.b===T.id).sort((a,b)=>a.j-b.j).forEach(m=>{const g=m.a===T.id?m.x-m.y:m.y-m.x;n=g>0?n+1:0;if(!serie||n>serie.n)serie={club:T.court,n};if(m.j>=der){p+=g>0?3:g===0?1:0;k++}});if(k&&(!fin||p>fin.p))fin={club:T.court,p,k}});
  const po=S.po&&S.po.fin&&S.po.fin.champion!=null?nom(S.po.fin.champion):null,fpo=S.po&&(S.po.res||[]).find(r=>r.k==='finale');
  const cp=S.coupe&&S.coupe.tours&&S.coupe.tours.length?S.coupe.tours[S.coupe.tours.length-1].matchs[0]:null,cv=S.coupe&&S.coupe.vainqueurNom||(de('Coupe du Gourdin')||{}).club||null;
  const vit=nomClub=>{const T=S.teams.find(x=>x.court===nomClub);if(!T)return null;const L=T.joueurs.filter(p=>!p.mort&&!p.pret&&!p.krom),m=p=>p.snb?p.sn/p.snb:0;return carte(L.slice().sort((a,b)=>m(b)-m(a)||a.id-b.id)[0])};
  const premier=S.classFinal[0];
  return{s,ligue:S.nom||'',champ:{nom:po||premier.court||premier.nom,titre:po?'Champion de la Semaine du Gourdin':'Premier du championnat',carte:vit(po||premier.court||premier.nom)},
    cl:S.classFinal.map(c=>({nom:c.court||c.nom,pts:c.pts,g:c.g,n:c.n,p:c.p,couleur:c.couleur})),
    titres:[['Championnat',premier.court||premier.nom,premier.pts+' points'],cv?['Coupe du Gourdin',cv,cp&&cp.score?'finale '+Math.max(...cp.score)+' à '+Math.min(...cp.score)+(cp.tab?', aux tirs au but':''):'']:null,po?['Semaine du Gourdin',po,fpo?'finale '+Math.max(...fpo.score)+' à '+Math.min(...fpo.score)+(fpo.pen?', aux tirs au but':''):'']:null].filter(Boolean),
    etoiles:fame.filter(f=>!/Coupe du Gourdin/.test(f.titre)&&!f.krom).slice(0,6).map(f=>Object.assign(carte(f),{titre:f.titre,club:f.club,detail:f.detail||''})),
    matchs:{large:lig(large),fou:lig(fou),serie,fin},
    morts:(S.morts||[]).filter(m=>m.saison===s).map(m=>Object.assign(carte(m),{club:m.club,par:/Krom|Avatar/.test(m.par||'')?'':m.par||'',jour:m.jour,buts:m.buts||0})),
    prix:((S.trophees&&S.trophees.saison===s&&S.trophees.liste)||[]).map(t=>({nom:t.nom,qui:t.joueur||t.club,club:t.joueur?t.club:'',txt:t.txt||''}))}}
function rangerAlmanach(S){if(!S||S.phase!=='inter'||!S.classFinal)return;const L=S.almanachs=S.almanachs||[];if(L.some(a=>a.s===(S.saison||1)))return;const a=almanachDe(S);if(a){L.push(a);if(L.length>12)S.almanachs=L.slice(-12)}}
/* les pactes : deux coachs promettent de jouer propre l'un contre l'autre (pas de consigne brutale, aucune cible) jusqu'à leur prochain match */
function proposerPacte(S,T,avec){const B=S.teams[avec];if(!B||!estH(B)||B===T)return'Pacte impossible.';const L=S.pactes=(S.pactes||[]).filter(x=>x.saison===S.saison&&!x.fini);
  if(L.some(x=>(x.a===T.id&&x.b===avec)||(x.a===avec&&x.b===T.id)))return'Un pacte existe déjà entre vous.';L.push({a:T.id,b:avec,saison:S.saison,ok:false,fini:false});return null}
function repondrePacte(S,T,de,oui){const x=(S.pactes||[]).find(x=>x.a===de&&x.b===T.id&&!x.ok&&!x.fini);if(!x)return'Pas de proposition.';if(oui){x.ok=true;ligueNews(S,'Pacte signé : '+S.teams[x.a].court+' et '+T.court+' promettent de jouer propre lors de leur prochain match.')}else x.fini=true;return null}
/* avant les matchs : qui trahit son pacte ? (le traître gagne l'effet de surprise : +5 % en attaque) */
function preparerPactes(S,jour){S._traitre={};(S.pactes||[]).forEach(x=>{if(!x.ok||x.fini||x.saison!==S.saison)return;const M=(S.calendrier[jour]||[]).find(m=>(m[0]===x.a&&m[1]===x.b)||(m[0]===x.b&&m[1]===x.a));if(!M)return;
  x.jour=jour;x.traitres=[x.a,x.b].filter(id=>{const c=G(S,S.teams[id]).choix||{},adv=id===x.a?x.b:x.a;return c.consigne==='brutal'||Object.values(c.ordres||{}).some(o=>o&&o.k==='cible'&&S.teams[adv].joueurs.some(p=>p.id===o.id))});
  x.traitres.forEach(id=>{S._traitre[id]=true})})}
/* après les matchs : paris, pronostics, déclarations, pactes */
function reglerSocial(S,jour,resultats){rembourserParis(S);const H=humains(S);const ligne=(T,t)=>{const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)};
  H.forEach(T=>{const g=G(S,T);
    if(g.pari&&g.pari.jour===jour){const P=g.pari,M=S.calendrier[jour][P.m],r=M&&resultats.find(r=>r.dom===M[0]&&r.ext===M[1]);if(r){const nom=S.teams[M[0]].court+' – '+S.teams[M[1]].court,ch={'1':'victoire de '+S.teams[M[0]].court,'N':'match nul','2':'victoire de '+S.teams[M[1]].court}[P.choix];
      if(issueMatch(r)===P.choix){const gain=Math.round(P.mise*P.cote);T.or+=gain;g.parisGain=(g.parisGain||0)+gain-P.mise;ligne(T,'Le bookmaker gobelin vous paie '+gain+' po : votre pari ('+ch+' dans '+nom+', '+P.mise+' po à '+String(P.cote).replace('.',',')+') était le bon.')}
      else{g.parisGain=(g.parisGain||0)-P.mise;ligne(T,'Pari perdu ('+ch+' dans '+nom+') : le bookmaker gobelin garde vos '+P.mise+' po en ricanant.')}}g.pari=null}
    if(g.pronos&&g.pronos.jour===jour){let n=0,tot=0;Object.entries(g.pronos.L).forEach(([m,c])=>{const M=S.calendrier[jour][+m],r=M&&resultats.find(r=>r.dom===M[0]&&r.ext===M[1]);if(r){tot++;if(issueMatch(r)===c)n++}});
      if(tot){const d=g.devin=g.devin&&g.devin.saison===S.saison?g.devin:{saison:S.saison,pts:0,n:0};d.pts+=n;d.n+=tot;ligne(T,'Vos pronostics : '+n+' sur '+tot+' justes ('+d.pts+' points de devin cette saison).')}g.pronos=null}});
  /* les déclarations : qui avait raison ? */
  const D=(S.decl||{})[jour];if(D)resultats.forEach(r=>[0,1].forEach(i=>{const id=i?r.ext:r.dom,d=D[id];if(!d||d.v==='plan')return;const T=S.teams[id],A=S.teams[i?r.dom:r.ext],a=r.score[i],b=r.score[1-i];
    const v=d.v==='chambre'?(a>b?'Il avait raison, et il le fera savoir.':a<b?'Il a mangé son chapeau. Avec la plume.':'Ni raison ni tort : match nul, et ça ne lui plaît pas.'):d.v==='respect'?(a>=b?'Le respect, ça paie.':'Le respect n\'a pas suffi.'):(a>b?'Le mystère a payé.':'Le mystère reste entier, le score aussi.');
    const t='Avant le match, '+T.court+' avait déclaré : « '+d.t+' » ('+a+'-'+b+' contre '+A.court+'). '+v;if(estH(T))ligne(T,t);if(estH(A))ligne(A,t);if(S.multi&&estH(T)&&d.v==='chambre')ligueNews(S,t)}));
  presseApres(S,jour,resultats); /* 28/12 */
  if(S.decl)Object.keys(S.decl).forEach(k=>{if(+k<jour-1||(+k>jour))delete S.decl[k]});
  /* les entraîneurs de l'ordinateur parlent aussi à la presse (pour la journée suivante) */
  
  /* les pactes joués */
  (S.pactes||[]).forEach(x=>{if(!x.ok||x.fini||x.jour!==jour)return;x.fini=true;const A=S.teams[x.a],B=S.teams[x.b];
    if(!x.traitres.length){[A,B].forEach(T=>{T.pop=Math.min(100,(T.pop||0)+2);ligne(T,'Pacte respecté avec '+(T===A?B:A).court+' : un match propre, et le public a applaudi (+2 de ferveur).')});ligueNews(S,'Pacte tenu : '+A.court+' et '+B.court+' ont joué propre, comme promis.')}
    else{const tr=x.traitres.map(id=>S.teams[id]);tr.forEach(T=>{T.pop=Math.max(0,(T.pop||0)-3)});const noms=tr.map(T=>T.court).join(' et ');
      ligueNews(S,'Trahison ! '+noms+(tr.length>1?' ont':' a')+' rompu le pacte signé. Toute la ligue s\'en souviendra.');[A,B].forEach(T=>ligne(T,tr.includes(T)?'Vous avez trahi le pacte : effet de surprise (+5 % en attaque), mais le public n\'aime pas ça (−3 de ferveur).':(T===A?B:A).court+' a trahi le pacte. La gazette en fait sa une.'))}});
  S._traitre=null}
/* fin de la saison régulière : les trophées variés (en plus des trophées classiques : meilleur buteur, passeur, cogneur, moyenne) */
function tropheesSaison(S){const H=humains(S);const out=[];const tous=[];S.teams.forEach(T=>T.joueurs.forEach(p=>{if(!p.temp)tous.push({p,T})}));
  const top=(f,min)=>{let b=null;tous.forEach(o=>{const v=f(o.p);if(v>=(min||1)&&(!b||v>b.v))b={o,v}});return b};
  const add=(nom,b,txt)=>{if(!b)return;out.push({nom,joueur:b.o.p.nom,club:b.o.T.court,txt:txt(b)});palmares(S,b.o.T,nom+' : '+b.o.p.nom)};
  add('La Chope de la fidélité',top(p=>p.saisons||0,2),b=>b.v+' saisons au club');
  {const f=top(p=>p.cout>=20&&p.arr!=null&&p.arr<=30?Math.round(p.cout/Math.max(1,(p.sm||0)+(p.sb||0)*3)):0,3);add('Le Navet d\'argent (flop du mercato)',f,b=>'acheté '+b.o.p.cout+' po, pour '+(b.o.p.sm||0)+' match(s) et '+(b.o.p.sb||0)+' but(s)')}
  if(!PARIS_EN_PAUSE){let b=null;H.forEach(T=>{const d=G(S,T).devin;if(d&&d.saison===S.saison&&d.pts>0&&(!b||d.pts>b.d.pts))b={T,d}});if(b){out.push({nom:'La Boule de cristal (devin de la saison)',joueur:'',club:b.T.court,txt:b.d.pts+' pronostics justes'});palmares(S,b.T,'Devin de la saison')}}
  if(!PARIS_EN_PAUSE){let b=null;H.forEach(T=>{const x=G(S,T).parisGain||0;if(x>0&&(!b||x>b.x))b={T,x}});if(b)out.push({nom:'Le Sac du bookmaker (meilleur parieur)',joueur:'',club:b.T.court,txt:'+'+b.x+' po de bénéfice'})}
  S.trophees={saison:S.saison,liste:out};out.forEach(t=>ligueNews(S,'Trophée : '+t.nom+' pour '+(t.joueur?t.joueur+' ('+t.club+')':t.club)+', '+t.txt+'.'));
  /* les candidats à l'action de la saison, pour le vote */
  const C=[];const h=(S.hist||[]).filter(x=>x.s===S.saison);
  const ecart=h.slice().sort((a,b)=>Math.abs(b.sc[0]-b.sc[1])-Math.abs(a.sc[0]-a.sc[1]))[0];if(ecart)C.push({id:'ecart',t:'La correction : '+S.teams[ecart.d].court+' '+ecart.sc[0]+'-'+ecart.sc[1]+' '+S.teams[ecart.e].court+' (journée '+(ecart.j+1)+')'});
  const fou=h.slice().sort((a,b)=>(b.sc[0]+b.sc[1])-(a.sc[0]+a.sc[1]))[0];if(fou&&fou!==ecart)C.push({id:'fou',t:'Le match fou : '+S.teams[fou.d].court+' '+fou.sc[0]+'-'+fou.sc[1]+' '+S.teams[fou.e].court+' (journée '+(fou.j+1)+')'});
  (S.morts||[]).filter(m=>m.saison===S.saison).slice(-2).forEach((m,i)=>C.push({id:'mort'+i,t:'La tragédie : la mort '+deNom(m.nom)+' ('+m.club+'), journée '+m.jour}));
  out.slice(0,2).forEach((t,i)=>C.push({id:'tr'+i,t:t.nom.replace(/ \(.*\)/,'')+' : '+(t.joueur||t.club)+', '+t.txt}));
  S.vote={saison:S.saison,candidats:C.slice(0,5),voix:{}};return out}
function voter(S,T,id){if(!S.vote||!S.vote.candidats.some(c=>c.id===id))return'Ce vote est clos.';S.vote.voix[T.id]=id;return null}
function depouillerVote(S){const V=S.vote;if(!V||V.fini)return;V.fini=true;const n={};Object.values(V.voix).forEach(id=>{n[id]=(n[id]||0)+1});const best=V.candidats.slice().sort((a,b)=>(n[b.id]||0)-(n[a.id]||0))[0];
  if(best&&n[best.id]){V.gagnant=best.id;ligueNews(S,'L\'action de la saison '+V.saison+', votée par les coachs ('+n[best.id]+' voix) : '+best.t+'.')}}
/* le bilan de fin de saison, à cocher (rien à écrire) */
const BILAN_QUESTIONS=[{id:'garder',q:'Ce que je garde à tout prix',choix:['La gazette','Les enchères','La préparation du match','Les légendes','Le direct du match','Les primes sur la tête','Les paris et pronostics','Les missions de rachat','Les échanges entre amis','Les stages','Le stade','Le staff'],multi:true},
  {id:'couper',q:'Ce que je couperais sans regret',choix:['Les états d\'équipe','Les plans de signature','Les notes cachées','Le staff','Le stade','Les sponsors','Les rancunes','Les pactes','Les paris'],multi:true},
  {id:'temps',q:'Le temps que je passe par journée',choix:['Moins de 2 minutes','2 à 5 minutes','5 à 15 minutes','Plus de 15 minutes']},
  {id:'regles',q:'Les règles, pour moi',choix:['Claires','Un peu trop nombreuses','Beaucoup trop nombreuses']},
  {id:'rythme',q:'Le rythme des journées',choix:['Trop lent','Bien','Trop rapide']},
  {id:'envie',q:'Envie de rejouer une saison',choix:['Oui, vite !','Oui','Bof','Non']}];
if(PARIS_EN_PAUSE)BILAN_QUESTIONS.forEach(Q=>{Q.choix=Q.choix.filter(c=>!/^Les paris/.test(c))});
function repondreBilan(S,T,rep){if(!rep||typeof rep!=='object')return'Réponses vides.';const o={};BILAN_QUESTIONS.forEach(Q=>{const v=rep[Q.id];if(Q.multi){if(Array.isArray(v))o[Q.id]=v.filter(x=>Q.choix.includes(x)).slice(0,12)}else if(Q.choix.includes(v))o[Q.id]=v});
  (S.bilans=S.bilans||{})[T.id]={saison:S.saison,rep:o};return null}
/* LABO (13/12) : les missions de rachat, pour les clubs humains du dernier tiers du classement, un match sur trois */
const MISSIONS_RACHAT={victoire:{txt:'Gagner le prochain match',po:20},zero:{txt:'Ne pas encaisser de but au prochain match',po:25},trois:{txt:'Marquer au moins 2 buts au prochain match',po:20},podium:{txt:'Ne pas perdre contre un club du podium',po:30}};
function nouvelleMission(S,T,g,jour){if(!S.calendrier||jour>=S.calendrier.length||jour<2||(S.po&&jour>=S.po.debut))return;if(g.missionJ!=null&&jour-g.missionJ<3)return;
  const cl=classement(S),n=cl.length,r=cl.findIndex(x=>x.id===T.id)+1;if(r<=n-Math.max(1,Math.floor(n/3)))return;
  const m=S.calendrier[jour].find(x=>x[0]===T.id||x[1]===T.id);if(!m)return;const adv=m[0]===T.id?m[1]:m[0];
  const k=cl.slice(0,3).some(x=>x.id===adv)?'podium':pick(['victoire','zero','trois']);g.mission={k,txt:MISSIONS_RACHAT[k].txt,po:MISSIONS_RACHAT[k].po,jour}}
function gazetteAPart(S,lecteur,sel,f){const R0=R,L0=typeof GZ_LEC!=='undefined'?GZ_LEC:null;
  R=graine(((S.saison||1)*7919+(sel|0)*31+((S.nextId||0)%997)*7+12345)>>>0);if(typeof GZ_LEC!=='undefined')GZ_LEC=lecteur;
  try{return f()}finally{R=R0;if(typeof GZ_LEC!=='undefined')GZ_LEC=L0}}
function bilanClub(S,moi,x){
  const g=G(S,moi);const jour=x.jour,monMatch=x.res,cup=x.cup,infirmerie=x.infirmerie;
  const i=monMatch.dom===moi.id?0:1,bm=monMatch.score[i],be=monMatch.score[1-i];
  const mortsMatch=monMatch.ev.filter(e=>e.k==='mort').length;
  /* temps de jeu : les impatiences, les demandes de départ et les promesses non tenues */
  moi.joueurs.slice().forEach(p=>{if(p._tjMsg){infirmerie.push(p._tjMsg);delete p._tjMsg}if(p._depart){delete p._depart;delete p.impat;delete p.tj;moi.joueurs=moi.joueurs.filter(x=>x!==p);infirmerie.push(p.nom+" n'a pas joué malgré votre promesse : il claque la porte et quitte le club.")}});
  const lien=monMatch.liens&&monMatch.liens[i];if(lien)infirmerie.push(lien.k==='ami'?lien.a+' et '+lien.b+' ne se quittent plus depuis ce match : on les a vus partager la même chope. Alignés ensemble, ils jouent mieux.':lien.a+' et '+lien.b+' en sont venus aux mains dans le vestiaire. Alignés ensemble, ils jouent moins bien : la brouille passera avec le temps.');
  if(g.lignesGaz&&g.lignesGaz.length){infirmerie.push(...g.lignesGaz);g.lignesGaz=null}
  /* LABO (13/12) : la mission de rachat (bas de tableau) : évaluée sur ce match, puis une nouvelle tous les trois matchs */
  if(g.mission&&g.mission.jour===jour&&!x.amical){const M=g.mission,ok=M.k==='victoire'?bm>be:M.k==='zero'?be===0:M.k==='trois'?bm>=2:M.k==='podium'?bm>=be:false;
    if(ok){moi.or+=M.po;infirmerie.push('Mission de rachat réussie : « '+M.txt+' ». La ligue vous verse '+M.po+' po, et toute la taverne en parle.');if(S.multi)ligueNews(S,moi.court+' a réussi sa mission de rachat : '+M.txt.charAt(0).toLowerCase()+M.txt.slice(1)+'. Les derniers n\'ont pas dit leur dernier mot.')}
    else infirmerie.push('Mission de rachat manquée (« '+M.txt+' »). Une autre viendra.');g.mission=null;g.missionJ=jour}
  if(!x.amical&&!x.coupeJ&&!g.mission)nouvelleMission(S,moi,g,jour+1);
  /* LABO (13/12) : le joueur qui se souvient : ses grands moments s'inscrivent sur sa carte et dans la gazette */
  if(!x.amical)(monMatch.joueurs[i]||[]).forEach(j=>{const p=moi.joueurs.find(q=>q.id===j.id);if(!p||p.temp||p.mort)return;const J=p.jalons=p.jalons||[];const a=(k,t)=>{if(J.some(x=>x.k===k))return;J.push({k,t,s:S.saison,j:Math.floor(jour+1)});infirmerie.push(t)};
    if([50,100,150,200,300].includes(p.matchs))a('m'+p.matchs,p.nom+' dispute son '+p.matchs+'e match. On lui doit une chope.');
    if(p.buts===1&&j.perf&&j.perf.b)a('b1',p.nom+' marque son tout premier but ! Le ballon est déjà sous verre.');
    [10,25,50,100].forEach(n=>{if(p.buts>=n&&p.buts-((j.perf&&j.perf.b)||0)<n)a('b'+n,p.nom+' atteint les '+n+' buts. Les tribunes scandent son nom.')})});
  if(g.surveille>0&&!x.amical){g.surveille--;if(!g.surveille)infirmerie.push('Les gourdins cloutés du marchand ont quitté le bord du terrain : l\'arbitre vous lâche enfin.')}
  if(g.plumes){infirmerie.push(pick(['Toute l\'équipe a joué coiffée de chapeaux à plumes, offerts par le baron de Moisy-sur-Fange. Les adversaires ont ri. Pas longtemps.','Chapeaux à plumes au vent : '+moi.nom+' a vendu sa dignité au baron de Moisy-sur-Fange. Les tribunes caquettent encore.','On a compté 214 plumes sur le terrain. Toutes sur les têtes '+deNom(moi.nom)+'. Le baron, ravi, applaudissait depuis sa loge.']));if(S.multi)ligueNews(S,moi.court+' a joué coiffé de chapeaux à plumes, pour quelques pièces du baron. Toute la ligue en glousse encore.');g.plumes=false}
  // comptes du club
  const sp=sponsorDe(g.sponsor);const comptes=[];
  const AR=divDe(S).argent;
  comptes.push(['Billetterie'+(i===0?' (à domicile)':' (part visiteur)'),Math.round(billetterie(moi,i===0,bm)*AR)]);
  if(!x.amical&&detient(S,moi,'brasg')){const p=Math.round(billetterie(moi,i===0,bm)*AR*(1-PIECES_K.brasgRecette));if(p)comptes.push(['Les supporters ont peur de la main (billetterie −'+Math.round((1-PIECES_K.brasgRecette)*100)+' %)',-p])} /* 19/12 : Bras gauche */
  const prime=Math.round((bm>be?10:bm===be?4:0)*AR);if(prime)comptes.push([bm>be?'Prime de victoire':'Prime de match nul',prime]);
  if(sp){let s=sp.fixe;const det=[];
    if(sp.sorti){s+=sp.sorti*monMatch.st[i].blInfl}
    if(sp.mort){s+=sp.mort*mortsMatch}
    if(sp.rouge){s+=sp.rouge*monMatch.st[i].expuls}
    if(sp.but){s+=Math.round(sp.but*bm)}
    if(sp.zero&&be===0){s+=sp.zero}
    if(sp.jeune){s+=sp.jeune*Math.min(sp.jeuneMax||4,(monMatch.joueurs[i]||[]).filter(j=>{const p=moi.joueurs.find(q=>q.id===j.id);return p&&p.age<=(sp.ageMax||21)}).length)}
    if(sp.defaite&&bm<be){s+=sp.defaite}
    if(sp.victoire&&bm>be){s+=sp.victoire}
    if(sp.carton){s+=sp.carton*(monMatch.st[i].jaunes+monMatch.st[i].expuls)}
    comptes.push(['Sponsor : '+sp.nom,s])}
  comptes.push(['Droits de retransmission'+(droitsTV0(S,moi)>DROITS_TV?' (on regarde les extrêmes du classement)':droitsTV0(S,moi)<DROITS_TV?' (ventre mou du classement)':''),Math.round(droitsTV(S,moi)*AR)]);
  /* 12/12, demande de Juju : en ligue entre amis, la ligue soutient les deux derniers du classement (pour casser le cercle vicieux) */
  if(S.multi&&!x.amical&&rangDe(S,moi.id)>=S.teams.length-1)comptes.push(['Prime de solidarité de la ligue (deux derniers)',PRIME_SOLIDARITE]);
  /* LABO : le fonds de soutien de la ligue, pour les clubs du dernier tiers (à partir de la 3e journée) : les petits ne décrochent pas */
  {const cl=classement(S),r=cl.findIndex(T=>T.id===moi.id)+1,n=cl.length;if((S.jour||0)>=2&&r>n-Math.max(1,Math.floor(n/3)))comptes.push(['Fonds de soutien de la ligue (bas de tableau)',Math.round(6*AR)])}
  if(cup&&cup.gain)comptes.push([cup.libelle,cup.gain]);
  /* LABO (10/12) : la prime d'un match de revanche */
  let popRev=0;if(Array.isArray(moi._rev)){moi._rev.forEach(x=>{comptes.push([x.lib,x.po]);popRev+=x.pop||0});delete moi._rev}
  {const rv=rivNiv(S,monMatch.dom,monMatch.ext);if(rv&&i===0)comptes.push(['Recette du derby ('+RIV.noms[rv].toLowerCase()+')',Math.round(RIV.recette[rv]*AR)])}
  if(nivStade(moi,'buvette'))comptes.push(['Buvette',GAIN_BUV()[nivStade(moi,'buvette')]]);
  if(!x.amical){const I=infraDe(moi,S.saison);I.m++;if(i===0){I.dom++;infraAjout(moi,'tribunes',Math.round(GAIN_TRIB()[nivStade(moi,'tribunes')]*coefBillet(moi)*AR))}infraAjout(moi,'buvette',GAIN_BUV()[nivStade(moi,'buvette')])} /* 18/12 (étape 5) */
  if(monMatch.idole&&monMatch.idole[i])comptes.push(['Produits dérivés de votre idole',4]);
  /* 17/12 (Juju) : la Semaine du Gourdin (playoffs) : la ligue paie les salaires (joueurs et encadrement) ; recettes et primes restent au club */
  const poPaye=!!(S.po&&jour>=S.po.debut&&!x.amical);
  if(poPaye)comptes.push(['Salaires de la Semaine du Gourdin : payés par la ligue',0]);else{const pa=paieDe(moi);comptes.push(['Salaires des joueurs'+(pa.aide?' (la ligue en paie '+pa.aide+' po pour vous)':''),-pa.du])}
  if(normPret(moi)&&bm>be&&!x.amical){const r=Math.min(PRET.parVictoire,moi.pret.po);moi.pret.po-=r;comptes.push(['Remboursement du prêt de la ligue (après victoire'+(moi.pret.po>0?', reste '+moi.pret.po+' po':', soldé')+')',-r]);if(!(moi.pret.po>0))moi.pret=null}
  const cs=poPaye?0:coutStaff(moi);if(cs)comptes.push(['Salaires de l\'encadrement',-cs]);
  {const cp=poPaye||x.amical?0:staffPiece(S,moi);if(cp)comptes.push(['Prime de risque du préparateur (il se méfie du Bras droit)',-cp])} /* 19/12 : Bras droit */
  if(x.potPaye){const cp=coutPot(moi,S);comptes.push([potsSaison(S,moi)?'Pot-de-vin (l\'arbitre a pris goût à vos pièces)':'Pot-de-vin',-cp]);compterPot(S,moi)}
  if(x.primePayee){const c=coutPrime(S,moi);if(!PRIME.siVictoire||(bm>be&&!x.amical))comptes.push(['Prime de match'+(PRIME.siVictoire?' (victoire)':''),-c]);compterPrime(S,moi);G(S,moi).choix.prime=false} /* t7 : versée seulement si on gagne ; le prix monte à chaque prime PROMISE */
  if(monMatch.st[i].scandale)comptes.push(['Amende pour corruption',-20]);
  const exp=monMatch.st[i].expuls;if(exp)comptes.push(['Amendes pour carton rouge',-5*exp]);
  moi.or+=comptes.reduce((s,c)=>s+c[1],0);
  // ferveur du public
  const avant=moi.pop;let dp=bm>be?3:bm===be?1:-2;if(bm>=3)dp++;if(monMatch.st[i].blInfl>=2)dp++;if(mortsMatch)dp+=2;if(monMatch.st[i].scandale)dp-=4;
  if(dp<0&&nivStade(moi,'buvette')>=2)dp+=1;dp+=popRev;if(monMatch.idole&&monMatch.idole[i])dp+=1;
  /* Labo 10/10 (économie) : le trésor qui dort. Au-delà de TRESOR.seuil po en caisse, les supporters râlent (−1 de popularité un match sur deux) : l'argent est fait pour servir. */
  if(moi.or>TRESOR.seuil&&!x.amical&&(jour%2===1)){dp-=1;infirmerie.push(tirerTexte(TRESOR.textes,jour+moi.id).replace('{or}',moi.or))}
  moi.pop=clamp(moi.pop+dp,5,100);
  // dettes
  let vente=null;
  if(moi.or<DETTE_MAX&&moi.joueurs.length>MIN_EFFECTIF){
    const{tit}=onzeDe(moi);const cand=moi.joueurs.filter(p=>!tit.includes(p)&&!p.loc).sort((a,b)=>valeur(b)-valeur(a));
    const p=cand[0]||moi.joueurs.filter(p=>!p.loc).sort((a,b)=>valeur(b)-valeur(a))[0]; /* 01/01 : jamais un joueur prêté */
    const prix=Math.round(valeur(p)*.6);moi.joueurs=moi.joueurs.filter(x=>x!==p);moi.or+=prix;
    vente={nom:p.nom,prix};comptes.push(['Vente forcée '+deNom(p.nom)+' par les huissiers',prix]);
  }
  (g.histOr||(g.histOr=[])).push({s:S.saison,j:jour+1,or:moi.or});if(g.histOr.length>60)g.histOr.shift();
  const rap=g.rapport;
  const rapStrat=rap?Object.assign({},rap,{tacReel:monMatch.tactique[1-i],suivi:g.choix.consigne===rap.conseil,reel:monMatch.consigne[1-i],potReel:monMatch.pot[1-i]}):null;
  const o={infirmerie,comptes,solde:moi.or,pop:[avant,moi.pop],vente,rapStrat,marque:g.choix.marque,jour:jour+1};
  if(S.multi){o.moi=moi.id;o.cache=x.cache}
  /* 18/12 (MAJ inter saison 1-2) : la gazette a sa propre graine (écrire une phrase de plus ne change plus jamais les matchs) et, en ligue, la mémoire
     anti-répétition de CE lecteur (GZ_LEC, gazette.js) */
  const gz=gazetteAPart(S,S.multi?moi.id:null,jour*131+moi.id*17,()=>x.coupeJ?gazetteCoupe(S,moi,monMatch,o,x.coupeJ,cup):gazette(S,monMatch,x.ailleurs,o));
  try{noterProno(S,moi,gz,x)}catch(e){}
  return gz;
}
/* 18/12 (ergonomie, étape 4, validé par Juju) : LE REGISTRE DES PRONOSTICS. À chaque match officiel d'un club humain, on note le pourcentage
   victoire / nul / défaite annoncé par la gazette (expliquerMatch, page « Pourquoi ? », celui que lit le coach) et le résultat réel.
   Solo : G(S,moi).regP (= S.regP). Ligue : T.gest.regP (privé, pour « Club ») + S.registre (tous les clubs humains, pour le commissaire ;
   vuePour n'en envoie que le tableau agrégé et les 15 derniers matchs). Aucun hasard tiré : les matchs ne changent pas. */
const REG_TRANCHES=[0,15,30,45,60,75,90,101];
/* 21/12 : le registre s'appelait g.pronos, comme les pronostics de la taverne ({jour,L}) : l'un écrasait l'autre (registre effacé, puis plus rien
   de noté ; en ligue, « Oups (g.pronos || []).slice is not a function » à chaque rafraîchissement). Il vit désormais dans g.regP ;
   un ancien registre rangé dans g.pronos y est déplacé ici, au premier passage. */
function registreDe(g){if(!g)return[];if(Array.isArray(g.pronos)){g.regP=(Array.isArray(g.regP)?g.regP:[]).concat(g.pronos);delete g.pronos}if(!Array.isArray(g.regP))g.regP=[];return g.regP}
function noterProno(S,moi,gz,x){const q=gz&&gz.pourquoi;if(!q||x.amical||q.v==null||!q.r)return;const m=x.res,i=m.dom===moi.id?0:1,adv=S.teams[i?m.dom:m.ext];
  const e={c:moi.id,s:S.saison,j:(x.jour|0)+1,v:q.v,n:q.n,d:q.d,r:q.r,sc:[m.score[i],m.score[1-i]],a:adv?adv.court:''};if(x.cup||S.po&&(x.jour|0)>=S.po.debut)e.k=1;
  const R0=registreDe(G(S,moi));R0.push(e);if(R0.length>300)R0.splice(0,R0.length-300);
  if(S.multi){(S.registre||(S.registre=[])).push(Object.assign({cl:moi.court},e));if(S.registre.length>1500)S.registre.splice(0,S.registre.length-1500)}}
/* le tableau : par tranche de pourcentage annoncé, combien de fois c'est vraiment arrivé (victoire, nul, défaite) */
function registreAgr(L){L=(L||[]).filter(e=>e&&e.r&&e.v!=null);const tr=k=>{const T=REG_TRANCHES.slice(0,-1).map((a,x)=>({a,b:REG_TRANCHES[x+1],n:0,ok:0,somme:0}));L.forEach(e=>{const p=e[k],t=T.find(t=>p>=t.a&&p<t.b);if(t){t.n++;t.somme+=p;if(e.r===k)t.ok++}});return T};
  const moy=k=>L.length?Math.round(L.reduce((s,e)=>s+e[k],0)/L.length):0,reel=k=>L.length?Math.round(L.filter(e=>e.r===k).length/L.length*100):0;
  return{n:L.length,v:tr('v'),n_:tr('n'),d:tr('d'),annonce:{v:moy('v'),n:moy('n'),d:moy('d')},reel:{v:reel('v'),n:reel('n'),d:reel('d')},
    favori:(()=>{const F=L.filter(e=>Math.max(e.v,e.d)>=50);const ok=F.filter(e=>(e.v>=e.d?'v':'d')===e.r).length;return{n:F.length,ok}})()}}

/* ---------- Rebondissements : plus fréquents et plus généreux quand le club va mal ---------- */
function detresse(S,M){const T=moiDe(S,M);let d=0;if(T.or<20)d++;if(T.or<0)d++;if(T.joueurs.length<NB_TIT+1)d++;if(T.joueurs.filter(dispo).length<NB_TIT)d++;return d}
const EVTS={
  veteran:{titre:'Un vétéran sort de sa retraite',poids:(d,S,T)=>!effectifPlein(T)?1+d:0,cree(S,T){const p=nouveauJoueur(S,pick(RACE_IDS),4,{portrait:'veteran'});STATS.forEach(k=>p.cap[k]=p[k]);p.sal=2;p.veteran=true;
    return{p,texte:p.nom+", "+(p.sexe==='f'?'ancienne gloire des tavernes, s\'ennuie à la retraite. Elle':'ancienne gloire des tavernes, s\'ennuie à la retraite. Il')+" jouera pour vous jusqu'à la fin de la saison pour 2 po par match, sans prime d'arrivée. "+(p.sexe==='f'?'Elle':'Il')+" ne progressera plus et raccrochera à l'intersaison.",oui:'Signer le vétéran',non:'Non merci'}}},
  mercenaire:{titre:'Un mercenaire à louer',poids:(d,S,T)=>effectifPlein(T)?0:d>=1?1+d:.4,cree(S,T){const p=nouveauJoueur(S,pick(['orque','humain','nain']),6,{poste:'Cogneur'});p.sal=0;p.mercenaire=true;
    return{p,cout:8,texte:p.nom+" propose ses poings pour le prochain match seulement : 8 po, payés d'avance. "+(p.sexe==='f'?'Elle':'Il')+" repart ensuite vers d'autres bagarres.",oui:'Louer pour 8 po',non:'Pas besoin'}}},
  barnabus:{titre:'Barnabus remet les épaulières',poids:()=>0,cree(S,T){if(S.teams.some(U=>U.joueurs.some(p=>p.mythe==='barnabus')))return null;const p=joueurBarnabus(S);
    return{p,cout:0,texte:"L'intendant du club descend de sa réserve, les épaulières sur le dos. « J'ai été pilier avant vous tous, patron. Un match, un seul, et personne ne mourra sous ma garde. » Joueur mythique : il joue le prochain match, puis retourne à ses fûts.",oui:'Faire entrer Barnabus',non:'Le laisser à ses fûts'}}},
  collecte:{titre:'Les supporters font la quête',poids:d=>d>=1?2+d:0,cree(S,T){const po=10+Math.round(T.pop/4)+ri(0,8);
    return{po,texte:'Émus par vos malheurs, vos supporters ont fait passer le casque à la buvette. Ils vous offrent '+po+" po, en échange d'une tournée générale de remerciements.",oui:'Accepter les '+po+' po',non:'Refuser par fierté'}}},
  guerisseur:{titre:'Un guérisseur ambulant',poids:(d,S,T)=>T.joueurs.some(p=>p.blesse>0)?1.5+d*.5:0,cree(S,T){const p=T.joueurs.filter(p=>p.blesse>0).sort((a,b)=>b.blesse-a.blesse)[0];
    if(!p)return null;
    return{cible:p.id,texte:'Un vieux rebouteux de passage propose de remettre '+p.nom+' sur pied, gratuitement, pour tester une pommade « révolutionnaire ». Il pourra jouer tout de suite, un peu fatigué. Seul risque : la pommade sent très fort.',oui:'Tenter la pommade',non:'Non, trop louche'}}},
  transfuge:{titre:'Un joueur adverse veut changer de camp',poids:(d,S,M)=>clubsIA(S).length&&!effectifPlein(M)?.6+d*.5:0,cree(S,M){const T=pick(clubsIA(S));if(!T)return null;const p=T.joueurs.slice().sort((a,b)=>valeur(a)-valeur(b))[ri(0,2)];if(!p)return null;
    return{p:p.id,de:T.id,texte:p.nom+' ('+p.poste.toLowerCase()+', '+T.court+") ne supporte plus son entraîneur et veut vous rejoindre. Pas d'indemnité : vous reprenez juste son contrat à "+p.sal+' po par match.',oui:"L'accueillir",non:'Refuser'}}},
  mecene:{titre:'Un mécène excentrique',poids:d=>.5+d*.6,cree(S,T){const po=ri(20,35);
    return{po,texte:'Le baron de Moisy-sur-Fange vous offre '+po+' po à une condition : que votre équipe joue le prochain match avec des chapeaux à plumes. Il n\'a pas voulu dire ce que ça changerait.',oui:'Accepter (et les plumes)',non:'Garder sa dignité'}}},
  /* LABO (13/12) : le marchand d'armes louche : de l'or, mais l'arbitre a l'œil sur le club pendant trois matchs */
  armes:{titre:'Un marchand d\'armes louche',poids:d=>.35+d*.3,cree(S,T){const po=ri(25,40);
    return{po,texte:'Un marchand au manteau trop grand propose '+po+' po pour « une petite publicité » : ses gourdins cloutés au bord du terrain. L\'arbitre, lui, n\'aime pas beaucoup ce genre de sponsor.',oui:'Prendre l\'or',non:'Refuser poliment'}}},
  banquier:{titre:'La ligue vous tend la main',poids:(d,S,T)=>0, /* LABO (15/12) : retiré, doublon du prêt de la ligue */cree(S,T){
    return{texte:'La ligue vous avance '+PRET.montant+' po, sans intérêts. Vous rembourserez '+PRET.parVictoire+' po après chaque victoire, et rien après un nul ou une défaite. Un seul prêt par saison.',oui:'Accepter les '+PRET.montant+' po',non:'Pas de dettes'}}}
};
/* ---------- LABO : les grands happenings (jamais en première saison) ----------
   Lois de la saison, artefact maudit, marché de minuit, Vieilles Gloires en coupe, contrôle des pots-de-vin. */
const LOIS={
  jeunes:{nom:'Saison des jeunes',effet:'Les joueurs de moins de 23 ans progressent deux fois plus vite.'},
  veterans:{nom:'Saison des vétérans',effet:'Personne ne décline avec l\'âge à la fin de cette saison.'},
  sang:{nom:'Année du sang',effet:'25 % de charges en plus sur tous les terrains. Les infirmeries débordent.'},
  ferveur:{nom:'Grande Ferveur',effet:'Les tribunes sont pleines : la billetterie rapporte 30 % de plus.'},
  arbitres:{nom:'Arbitres vénaux',effet:'Les pots-de-vin coûtent moitié prix.'}
};
const loiAct=()=>_S&&_S.loi;
/* LABO (15/12) : l'arbitre devient gourmand. Chaque pot-de-vin de la saison coûte 5 po de plus que le précédent (15, 20, 25…), remis à zéro chaque saison.
   coutPot(T,S) : le prix pour ce club ; potsSaison(S,T) : combien il en a déjà payé cette saison. */
const POT_HAUSSE=5;
const potsSaison=(S,T)=>{if(!S||!T||false)return 0;const g=G(S,T),p=g.potS;return p&&p.s===S.saison?p.n:0};
const coutPot=(T,S0)=>{const S=S0||_S;const base=S&&aMise(S,'arbitres')?99999:(S&&S.loi)==='arbitres'?Math.ceil(COUT_POT/2):COUT_POT;return base>=99999?base:base+POT_HAUSSE*potsSaison(S,T)};
/* Labo 10/10 (t5) : la PRIME DE MATCH. Le trésor sert à motiver les joueurs avant un match qui compte : +10 de forme pour les titulaires et
   +3 % de préparation (comme un vestiaire galvanisé). Le prix monte à chaque prime de la saison (25, 30, 35…), remis à zéro chaque saison :
   on ne la verse pas à chaque match, on choisit LES matchs (coupe, rival, haut de tableau, équipe fatiguée). Solo et ligue. */
/* t7 : la prime n'est VERSÉE qu'en cas de victoire (comme une vraie prime de match) ; le conseil est plus rare et ciblé (voir labo10/moteur7.md) */
const PRIME={forme:15,plan:1.05,base:25,hausse:10,siVictoire:true,fatigue:58,ecartPts:6};
const primesSaison=(S,T)=>{const p=G(S,T).primeS;return p&&p.s===S.saison?p.n:0};
const coutPrime=(S,T)=>PRIME.base+PRIME.hausse*primesSaison(S,T);
function compterPrime(S,T){const g=G(S,T);if(!g.primeS||g.primeS.s!==S.saison)g.primeS={s:S.saison,n:0};g.primeS.n++}
/* le conseil : verser la prime quand le match compte et que la caisse le permet sans se priver (au moins 4 fois le prix) */
function primeConseillee(S,T){T=moiDe(S,T);const c=coutPrime(S,T);if(T.or<4*c)return null;const pm=prochainMatch(S,T);if(!pm||!pm.adv)return null;
  const tit=onzeDe(T).tit.filter(p=>!p.temp),fm=tit.length?tit.reduce((a,p)=>a+p.forme,0)/tit.length:100;
  const cl=S.teams.slice().sort((a,b)=>(b.pts||0)-(a.pts||0)),rgA=cl.indexOf(pm.adv)+1,rgM=cl.indexOf(T)+1;
  const proche=Math.abs((pm.adv.pts||0)-(T.pts||0))<=PRIME.ecartPts,nJ=S.calendrier?S.calendrier.length:0,j=S.jour||0;
  const derniers=nJ&&j>=nJ-3,mi=nJ&&j>=Math.floor(nJ/2);
  /* t7 : seulement les matchs qui comptent : choc direct contre un voisin de tête (au moins à mi-saison), fin de saison serrée, ou équipe vraiment fatiguée */
  const raison=fm<PRIME.fatigue?'vos titulaires sont à bout (forme '+Math.round(fm)+')'
    :mi&&rgA<=2&&rgA!==rgM&&proche&&rgM<=4?'un choc direct contre le '+(rgA===1?'leader':'deuxième')+', à '+nbTxt(Math.abs((pm.adv.pts||0)-(T.pts||0)),'point','points','égalité de points')
    :derniers&&rgM<=3&&proche?'la fin de saison se joue maintenant, contre un voisin de classement':null;
  return raison?{cout:c,raison,t:'Prime de match conseillée ('+c+' po, versée seulement en cas de victoire) : '+raison+'.'}:null}
function compterPot(S,T){const g=G(S,T);if(!g.potS||g.potS.s!==S.saison)g.potS={s:S.saison,n:0};g.potS.n++}
const happActif=S=>S.saison>=2||!!S.laboHapp;
function tirerLois(S){const ids=Object.keys(LOIS).filter(k=>k!==S.loi).sort(()=>R()-.5);S.loisChoix=ids.slice(0,3)}
function choisirLoi(S,k){if(!S.loisChoix||!S.loisChoix.includes(k))return null;S.loiProchaine=k;S.loisChoix=null;
  if(S.phase==='saison'&&!S.loi){S.loi=k;S.loiProchaine=null;return'Loi en vigueur dès maintenant : '+LOIS[k].nom+'.'}
  return'La saison prochaine sera placée sous la loi : '+LOIS[k].nom+'.'}
/* ---------- LABO (15/12, idée de Juju) : les reliques de Krom ----------
   18/12 (Juju) : SIX pièces (Casque, Buste, Bras gauche, Bras droit, Jambe gauche, Jambe droite), UNE PAR TITRE à chaque fin de saison (premier de la saison
   régulière, vainqueur de la Coupe du Gourdin, champion de la Semaine du Gourdin) : 3 en jeu à la fin de la saison 1, les 6 à la fin de la saison 2 (attribuerRelique). On vole une relique (la plus récemment acquise) au club qui la détient en le battant en match officiel.
   Le club qui réunit les six réveille Krom : Krom joue pour lui jusqu'à la fin de la saison suivante, les reliques se dispersent (la chasse
   recommence, une relique par saison), et les morts-vivants sont débloqués pour toute la ligue (en attente des portraits). */
/* 19/12 (décision de Juju) : les pièces ne donnent PLUS AUCUN bonus de match. Chacune a un DON et une MALÉDICTION, nécrotiques, hors du terrain.
   Les chiffres (modestes) sont tous ici. Ce qui dépend du match se juge sur le club qui détenait la pièce AU COUP D'ENVOI (S._detPieces). */
const PIECES_K={
  cauchemar:4,            /* Casque, malédiction : chaque journée, un joueur du club (tiré sans toucher au hasard du jeu) perd 4 de forme */
  offrande:1,             /* Buste, malédiction : 1 po par match officiel ; caisse incapable de payer → pas de miracle ce jour-là */
  busteParSaison:1,       /* Buste, don : un sauvetage par saison et par pièce (au-delà, c'était trop fort : une mort sur deux évitée sur une saison chargée) */
  busteBlesse:4,          /* Buste, don : le miraculé passe 4 matchs à l'infirmerie (une blessure grave), avec une cicatrice */
  brasgPop:1,             /* Bras gauche, don : +1 de ferveur pour le détenteur vainqueur, −1 pour le vaincu */
  brasgRecette:.92,       /* Bras gauche, malédiction : billetterie ×0,92 (−8 %) */
  brasdGuerison:1,        /* Bras droit, don : chaque nouvelle blessure dure un match de moins (une blessure d'un match ne fait rien manquer) */
  brasdStaff:.25,brasdStaffMin:1, /* Bras droit, malédiction : le préparateur physique (il soigne aussi) coûte +25 % (1 po au moins) */
  funerailles:5,          /* Jambe gauche, malédiction : 5 po par joueur du club mort */
  espoirCap:3,            /* Jambe droite, don : +3 de plafond sur chaque qualité pour les espoirs de la draft qui rejoignent le club */
  lourds:2,lourdsK:.7     /* Jambe droite, malédiction : les 2 meilleurs joueurs du club (à chaque séance) progressent 30 % moins vite */
};
const RELIQUES=[
  {k:'casque',nom:'le Casque de Krom',court:'Casque',ico:'⛑', /* 15/12 (Juju) : le Casque est la tête de Krom, première des pièces */
    don:'Le Casque murmure : avant chaque match, il vous souffle le plan favori de l\'adversaire et le secret d\'un de ses joueurs.',
    mal:'Cauchemars : chaque nuit, un de vos joueurs l\'entend ricaner et dort mal (−'+PIECES_K.cauchemar+' de forme).'},
  {k:'buste',nom:'le Buste de Krom',court:'Buste',ico:'⛨',
    don:'Le cœur bat encore : une fois par saison, un de vos joueurs qui devait mourir sur le terrain s\'en tire avec une blessure grave.',
    mal:'Le cœur réclame : '+PIECES_K.offrande+' po d\'offrande par match. Caisse vide, cœur muet : ce jour-là, pas de miracle.'},
  {k:'brasg',nom:'le Bras gauche de Krom',court:'Bras gauche',ico:'⚒',
    don:'La main qui prend : à chaque victoire, elle arrache un peu de ferveur au vaincu (+'+PIECES_K.brasgPop+' pour vous, −'+PIECES_K.brasgPop+' pour lui).',
    mal:'Les supporters ont peur : ils viennent moins volontiers, la billetterie rapporte '+Math.round((1-PIECES_K.brasgRecette)*100)+' % de moins.'},
  {k:'brasd',nom:'le Bras droit de Krom',court:'Bras droit',ico:'⚔',
    don:'La main qui bénit : vos blessés guérissent un match plus vite.',
    mal:'Les guérisseurs se méfient : votre préparateur physique réclame une prime de risque (+'+Math.round(PIECES_K.brasdStaff*100)+' % de salaire).'},
  {k:'jambeg',nom:'la Jambe gauche de Krom',court:'Jambe gauche',ico:'⚡', /* 18/12 (Juju) : six pièces, les Jambes deviennent deux */
    don:'Le pas des morts : vos défunts reposent sous une épitaphe de légende, et ils dorment d\'un sommeil plus léger que les autres.',
    mal:'Les funérailles coûtent : '+PIECES_K.funerailles+' po par joueur mis en terre. Le fossoyeur ne fait pas crédit.'},
  {k:'jambed',nom:'la Jambe droite de Krom',court:'Jambe droite',ico:'⚡',
    don:'Le pas des jeunes : les espoirs de la draft qui vous rejoignent arrivent avec un plafond plus haut (+'+PIECES_K.espoirCap+' partout).',
    mal:'La pièce pèse : vos '+PIECES_K.lourds+' meilleurs joueurs traînent la jambe à l\'entraînement (progression −'+Math.round((1-PIECES_K.lourdsK)*100)+' %).'}];
RELIQUES.forEach(r=>{r.effet='Don : '+r.don+' Prix : '+r.mal}); /* le texte complet (vitrine, fiche, brèves) */
const relique=k=>RELIQUES.find(r=>r.k===k);
const reliquesDe=(S,id)=>(kromMig(S),(S.reliques&&S.reliques.liste)||[]).filter(r=>r.club===id).map(r=>relique(r.k)).filter(Boolean);
const KROM_NOM='Krom, le Dieu endormi',KROM_TETE='leg/krom';
/* 15/12 (Juju) : Krom est DIVIN. Ses pouvoirs (réglés par simulation, /tmp/sim/krom_force.js) ; l'Offrande se paie après chaque match joué */
const KROM_K={dieu:1.04,effroi:.96,poss:.02,offrande:10,foudre:1,note:16,max:97}; /* mesuré : ~75 % de victoires contre un club de même niveau (55 % sans lui), 64 % s'il boude */
const krPouvoirs=()=>[['Le Dieu du Wood Bowl','toute son équipe joue +4 % en attaque et en défense'],['Déjà mort','il ne peut être ni blessé ni tué : au pire, sonné'],['Effroi','l\'adversaire perd 4 % en attaque et ses passeurs tremblent (moins de possession)'],['Jugement de Krom','une fois par match, il foudroie la star adverse (ou sa cible) : sonnée, elle sort pour le reste du match, sans blessure durable'],['Résurrection',SQUELETTES_PRETS?'si un coéquipier meurt pendant le match, Krom le relève en squelette : mort-vivant, il reste au club pour toujours':'si un coéquipier meurt pendant le match, Krom le relève : la mort devient une blessure grave'],['L\'Offrande','10 po par match joué. Si la caisse ne peut pas payer, il boude : ni Dieu du Wood Bowl ni Effroi ce jour-là']];
/* un seul système : l'ancien artefact « Casque de Krom » et l'ancienne relique « Tête » deviennent la pièce « Casque » */
function migrerKrom(S){if(!S)return;if(S.reliques&&S.reliques.liste)S.reliques.liste.forEach(r=>{if(r.k==='jambes')r.k=S.reliques.liste.some(x=>x.k==='jambeg')?'jambed':'jambeg'}); /* 18/12 : les Jambes deviennent la Jambe gauche */
  const A=S.artefact,R0=S.reliques;if(!(A&&A.id==='krom')&&!(R0&&R0.liste&&R0.liste.some(r=>r.k==='tete')))return;
  const R=S.reliques||(S.reliques={liste:[],prochaine:0,n:0,reveils:0,log:[]});R.liste=R.liste||[];
  if(A&&A.id==='krom'&&S.teams[A.club]){R.liste=R.liste.filter(r=>r.k!=='tete');if(!R.liste.some(r=>r.k==='casque'))R.liste.push({k:'casque',club:A.club,nom:S.teams[A.club].court,t:++R.n,j:A.n||0});R.prochaine=Math.max(R.prochaine||0,1);R.log=(S.artefactLog||[]).slice(0,2).concat(R.log||[]).slice(0,8)}
  R.liste.forEach(r=>{if(r.k==='tete')r.k=R.liste.some(x=>x.k==='casque')?null:'casque'});R.liste=R.liste.filter(r=>r.k);
  delete S.artefact;delete S.artefactLog}
/* 15/12 (Juju) : le coéquipier tué sous les yeux de Krom revient en squelette, pour toujours. Exception voulue : son portrait change.
   Tant que les 8 portraits (img/mv/<poste>_<m|f>.jpg) manquent, la mort devient une blessure grave. */
const SQUELETTES_PRETS=true;
const MV_POSTE={Cogneur:'cogneur',Coureur:'coureur',Passeur:'passeur',Pilier:'pilier',Magicien:'passeur','Trois-quarts':'coureur'};
function ressusciter(S,p){p.race='mortvivant';delete p.espece;p.tete=(typeof p.tete==='string'&&/^(leg|amis)\//.test(p.tete)&&!/^leg\/(krom|avatar)/.test(p.tete))?'mv/'+p.tete:'mv/'+(MV_POSTE[p.poste]||'cogneur')+'_'+(p.sexe==='f'?'f':'m'); /* 17/12 : une légende revient avec SON squelette (img/mv/leg, img/mv/amis) */p.ressuscite={s:(S&&S.saison)||1};p.mort=false;delete p.mortInfo}
function kromMig(S){if(true)migrerKrom(S)}
/* après chaque journée : Krom ne fatigue pas, ne se blesse pas ; l'Offrande est prélevée */
function kromApres(S,resultats){
  resultats.forEach(res=>{(res.sig||[]).forEach(x=>{if(x.k!=='kromDieu')return;const T=S.teams[x.c===0?res.dom:res.ext];if(T)T.or-=KROM_K.offrande})});
  S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.krom&&!p.mort){p.forme=100;p.blesse=0}}))} /* portrait choisi par Juju (15/12). Son rang (mythique ou divin) se branche dans creerKrom : p.mythe aujourd'hui */
/* Juju (15/12) : le premier du classement de la saison régulière (la Semaine du Gourdin ne compte pas) */
const premierSaison=S=>{const id=S.po&&S.po.cl&&S.po.cl.length?S.po.cl[0]:null;return id!=null&&S.teams[id]?S.teams[id]:classement(S)[0]};
function evtRelique(S,e){if(typeof corrigerClubs==='function')e.t=corrigerClubs(S,e.t);(S._relEvts=S._relEvts||[]).push(e);const R=S.reliques;(R.log=R.log||[]).unshift(e.t);R.log=R.log.slice(0,8)}
function suitesReliques(S,resultats){kromMig(S);const R=S.reliques;if((!R)||!R.liste.length)return;validerReliques(S);
  {const c=R.liste.find(r=>r.k==='casque'),P=c&&S.teams[c.club];if(c&&P&&resultats.some(res=>res.dom===c.club||res.ext===c.club))c.j=(c.j||0)+1}
  piecesApresMatch(S,resultats); /* 19/12 : Cauchemars (Casque), la main qui prend (Bras gauche) — avant les vols */
  resultats.forEach(res=>{if(!res||!res.score)return;const[a,b]=res.score;if(a===b)return;const W=a>b?res.dom:res.ext,P=a>b?res.ext:res.dom;
    const L=R.liste.filter(r=>r.club===P).sort((x,y)=>(y.t||0)-(x.t||0));if(!L.length)return;const r=L[0];r.club=W;r.nom=S.teams[W].court;r.t=++R.n;r.j=0;
    const fe=/^la /.test(relique(r.k).nom),tv=tirerTexte(PIECE_VOL,(S.saison||1)*977+(S.jour||0)*31+W*7+P).replace(/\{e\}/g,fe?'e':'').replace(/\{il\}/g,fe?'\'elle':'\'il').replace(/\{w\}/g,S.teams[W].court).replace(/\{p\}/g,S.teams[P].court).replace(/\{r\}/g,relique(r.k).nom).replace(/\{j\}/g,String(S.jour+1));
    evtRelique(S,{k:'vol',r:r.k,de:S.teams[P].court,vers:S.teams[W].court,t:tv+' Don : '+minPiece(relique(r.k).don)+' Prix : '+minPiece(relique(r.k).mal)})});
  reveilKrom(S)}
/* en solo, un club peut quitter la division (montée, descente) : sa relique reste dans la division, chez un cador (sinon un club de l'ordinateur) */
function validerReliques(S){const R=S.reliques;if(!R)return;R.liste.forEach(r=>{const T=S.teams[r.club];if(T&&(!r.nom||T.court===r.nom)){r.nom=T.court;return}
  const N=S.teams.find(X=>X.cador&&!estH(X))||S.teams.find(X=>!estH(X))||S.teams[0];if(!N)return;r.club=N.id;r.nom=N.court;evtRelique(S,{k:'transfert',r:r.k,vers:N.court,t:relique(r.k).nom.charAt(0).toUpperCase()+relique(r.k).nom.slice(1)+' a quitté la division avec son détenteur ; elle échoit à '+N.court+'.'})})}
/* ---------- 19/12 (Juju) : DONS ET MALÉDICTIONS des pièces (aucun effet sur le match ; chiffres dans PIECES_K) ---------- */
const minPiece=t=>t?t.charAt(0).toLowerCase()+t.slice(1):t;
const PIECE_VOL=['Journée {j} : victoire de {w} sur {p}, et {r} change de vitrine sans un bruit.','Journée {j} : {r} quitte la vitrine de {p} pour celle de {w}, enveloppé{e} dans un maillot sale.',
  'Dans le vestiaire de {p}, la vitrine est vide : {r} a suivi {w} (journée {j}). On dit qu{il} a ri.','Journée {j} : défaite de {p}, et {r} s\'en va chez {w}, sous le bras du capitaine.',
  'Journée {j} : {r} passe de {p} à {w}. Le magasinier de {p} jure qu{il} s\'est enfui{e} tout{e} seul{e}.'];
const CAUCHEMARS=['{n} a mal dormi : une voix sous le casque lui a compté les os toute la nuit (−{f} de forme).','{n} s\'est réveillé{e} en hurlant, persuadé{e} d\'avoir vu un crâne lui sourire (−{f} de forme).',
  'Cauchemar pour {n} : une tombe, un ballon, et un rire qui ne s\'arrête pas (−{f} de forme).','{n} a passé la nuit les yeux ouverts, à écouter le casque marmonner dans la vitrine (−{f} de forme).',
  '{n} raconte au petit-déjeuner un rêve de catacombes et de crampons rouillés. Personne ne finit son porridge (−{f} de forme).'];
const BRASG_TXT=['La main qui prend : après la victoire, {p} a laissé un peu de sa ferveur dans votre stade (+{n}).','La main qui prend : en sortant du stade, les supporters de {p} avaient l\'air vidés. Les vôtres chantaient plus fort (+{n} de ferveur).'];
const BRASG_VAINCU=['Étrange : après la défaite contre {w}, vos supporters sont rentrés chez eux sans chanter, le regard vide (−{n} de ferveur).','Vos supporters jurent qu\'une main froide leur a pris quelque chose au coup de sifflet final, contre {w} (−{n} de ferveur).'];
const BUSTE_TXT=['Le cœur bat encore : {n} devait y rester. Dans votre vitrine, le Buste a battu une fois, très fort, et {n} a rouvert les yeux. Blessure grave, mais vivant{e}.','Miracle ou malédiction ? {n} était parti{e}. Un battement sourd a traversé le vestiaire, et {n} respire de nouveau. Direction l\'infirmerie, pour longtemps.'];
const EPITAPHES_LEG=['Ici repose une légende. Elle se reposera moins longtemps que les autres.','Sous cette pierre, un géant du Wood Bowl. La pierre est lourde ; il le sait.','Repose, héros. Mais garde tes crampons à portée de main.','Les vers n\'osent pas y toucher. Par respect, disent-ils.','Mort debout, enterré debout. On ne sait jamais.'];
const hPiece=(S,sel)=>graine((((S&&S.saison)||1)*104729+((S&&S.jour)||0)*977+(sel|0)*131+60601)>>>0);
/* le club qui détient la pièce k (pendant une journée : au coup d'envoi ; sinon : maintenant) */
function detient(S,T,k){if(!S||!T||!S.reliques)return false;const D=S._detPieces;if(D&&D[k]!==undefined)return D[k]===T.id;const r=(S.reliques.liste||[]).find(x=>x.k===k);return!!(r&&r.club===T.id)}
const pieceDe=(S,k)=>S&&S.reliques&&(S.reliques.liste||[]).find(x=>x.k===k)||null;
/* un mouvement d'argent dû à une pièce : dans les comptes du match pour un club humain (T._rev, lu par bilanClub), directement en caisse pour l'ordinateur */
function pieceCompte(S,T,lib,po){if(!po)return;if(estH(T))(T._rev=T._rev||[]).push({lib,po});else T.or=(T.or||0)+po}
function lignePiece(S,T,t){if(!T||!estH(T)||!t)return;if(typeof corrigerClubs==='function')t=corrigerClubs(S,t);const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)}
const accE=(p,t)=>t.replace(/\{e\}/g,p&&p.sexe==='f'?'e':'');
/* juste après les matchs (avant tout le reste) : qui détenait quoi au coup d'envoi, l'offrande du Buste et son miracle */
function piecesAuCoupDeSifflet(S,resultats){const R=S.reliques;delete S._detPieces;if(!R||!(R.liste||[]).length)return;
  validerReliques(S);const D={};R.liste.forEach(r=>{D[r.k]=r.club});S._detPieces=D;
  const b=pieceDe(S,'buste');if(!b)return;const T=S.teams[b.club];if(!T)return;
  const res=resultats.find(x=>x&&(x.dom===T.id||x.ext===T.id));if(!res)return;const i=res.dom===T.id?0:1;
  const paye=(T.or||0)>=PIECES_K.offrande;if(paye)pieceCompte(S,T,'Offrande au Buste (le cœur réclame)',-PIECES_K.offrande);
  else{b.faim=(b.faim||0)+1;lignePiece(S,T,'Le Buste n\'a rien reçu ce soir : la caisse est vide. Dans la vitrine, le cœur s\'est tu.')}
  if(!paye||b.sauve===S.saison)return;
  const morts=new Set((res.ev||[]).filter(e=>e.k==='mort').map(e=>e.vid));
  const p=T.joueurs.find(q=>q.mort&&morts.has(q.id)&&!q.temp&&!q.krom&&!q.divin&&!(q.mortInfo&&(q.mortInfo.sacrifice||q.mortInfo.devore)));if(!p)return;
  p.mort=false;delete p.mortInfo;p.blesse=PIECES_K.busteBlesse;p.cicatrices=(p.cicatrices||0)+1;p.frais=true;p.titulaire=false;b.sauve=S.saison;
  (res.ev||[]).forEach(e=>{if(e.k==='mort'&&e.vid===p.id){e.k='grave';e.sev='grave';e.n=p.blesse;e.buste=true}});
  ((res.joueurs&&res.joueurs[i])||[]).forEach(j=>{if(j.id===p.id&&j.perf)delete j.perf.mort});
  lignePiece(S,T,accE(p,tirerTexte(BUSTE_TXT,(S.jour||0)+p.id)).replace(/\{n\}/g,p.nom));
  evtRelique(S,{k:'buste',r:'buste',vers:T.court,t:'On a cru '+p.nom+' ('+T.court+') perdu'+(p.sexe==='f'?'e':'')+' pour de bon. Ce matin, '+(p.sexe==='f'?'elle':'il')+' respire. Les guérisseurs refusent d\'en parler.'})}
/* après les matchs, avant les vols : Cauchemars (Casque) et la main qui prend (Bras gauche) */
function piecesApresMatch(S,resultats){
  const c=pieceDe(S,'casque'),C=c&&S.teams[c.club];
  if(C){const L=C.joueurs.filter(p=>!p.mort&&!p.krom&&!p.temp&&!p.mercenaire);if(L.length){const p=L[Math.floor(hPiece(S,C.id+7)()*L.length)];p.forme=clamp(p.forme-PIECES_K.cauchemar,5,100);
    lignePiece(S,C,accE(p,tirerTexte(CAUCHEMARS,(S.saison||1)*31+(S.jour||0)+p.id)).replace(/\{n\}/g,p.nom).replace(/\{f\}/g,PIECES_K.cauchemar))}}
  if(!pieceDe(S,'brasg'))return;
  resultats.forEach(res=>{if(!res||!res.score||res.score[0]===res.score[1])return;const W=S.teams[res.score[0]>res.score[1]?res.dom:res.ext],P=S.teams[res.score[0]>res.score[1]?res.ext:res.dom];
    if(!W||!P||!detient(S,W,'brasg'))return;const n=PIECES_K.brasgPop;W.pop=clamp((W.pop||50)+n,5,100);P.pop=clamp((P.pop||50)-n,5,100);
    lignePiece(S,W,tirerTexte(BRASG_TXT,(S.jour||0)+W.id).replace('{p}',P.court).replace('{n}',n));lignePiece(S,P,tirerTexte(BRASG_VAINCU,(S.jour||0)+P.id).replace('{w}',W.court).replace('{n}',n))})}
/* le Bras droit : une nouvelle blessure dure un match de moins (sur chaque joueur juste blessé, avant le décompte de la journée) */
function guerisonPiece(S,T,p){if(p.frais&&p.blesse>0&&detient(S,T,'brasd'))p.blesse=Math.max(0,p.blesse-PIECES_K.brasdGuerison)}
/* la Jambe gauche : les funérailles ; l'épitaphe de légende se pose dans enterrer(), l'ordre du relevé dans releverCimetiere() */
function funeraillesPiece(S,T,p){if(p.temp||p.pret||p.mercenaire||p.krom||p.divin)return;if(detient(S,T,'jambeg'))pieceCompte(S,T,'Funérailles '+deNom(p.nom)+' (le fossoyeur ne fait pas crédit)',-PIECES_K.funerailles)}
/* la Jambe droite : les deux meilleurs du club progressent moins vite (entrainer) ; les espoirs de la draft arrivent avec un plafond plus haut (depouillerEspoirs) */
function gainPiece(T,p,gain){if(!gain||!_S||!_S.reliques||!detient(_S,T,'jambed'))return gain;
  const L=T.joueurs.filter(q=>!q.mort&&!q.temp&&!q.krom&&!q.mercenaire).sort((a,b)=>notePoste(b)-notePoste(a)||a.id-b.id).slice(0,PIECES_K.lourds);
  return L.includes(p)?Math.round(gain*PIECES_K.lourdsK):gain}
function espoirPiece(S,T,q){if(!detient(S,T,'jambed')||!q.cap)return;STATS.forEach(k=>{q.cap[k]=Math.min(Math.max(CAP_K.max,q[k]),(q.cap[k]||q[k])+PIECES_K.espoirCap)});q.capPiece=true;
  lignePiece(S,T,'La Jambe droite a remué dans la vitrine quand '+q.nom+' a signé : '+(q.sexe==='f'?'elle':'il')+' ira plus loin que prévu (+'+PIECES_K.espoirCap+' de plafond partout).')}
/* le Bras droit : la prime de risque du préparateur physique (comptes d'un club humain) */
const staffPiece=(S,T)=>{if(!detient(S,T,'brasd'))return 0;const p=T.staff&&T.staff.prep;return p?Math.max(PIECES_K.brasdStaffMin,Math.round((p.sal||0)*PIECES_K.brasdStaff)):0};
/* le Casque : le crâne murmure. Avant chaque match, au SEUL détenteur (G(S,T) : privé en ligue, vuePour ne l'envoie qu'à lui) :
   le plan favori de l'adversaire (cette saison et la précédente) et une note cachée d'un de ses joueurs (de préférence une pas encore dévoilée). Sans hasard du jeu. */
function murmureCasque(S){if(!S||!S.teams||!S.reliques)return;S.teams.forEach(T=>{if(estH(T)){const g=G(S,T);if(g.murmure&&!detient(S,T,'casque'))delete g.murmure}});
  const c=pieceDe(S,'casque'),T=c&&S.teams[c.club];if(!T||!estH(T))return;const g=G(S,T);
  let pm=null;try{pm=prochainMatch(S,T)}catch(e){}if(!pm||!pm.adv){delete g.murmure;return}const A=pm.adv;
  if(g.murmure&&g.murmure.s===S.saison&&g.murmure.j===(S.jour||0)&&g.murmure.advNom===A.court)return;
  const cpt={};let n=0;(S.hist||[]).forEach(h=>{if(h.s!==S.saison&&h.s!==S.saison-1)return;const k=h.d===A.id?0:h.e===A.id?1:-1;if(k<0||!h.o||!h.o[k])return;cpt[h.o[k].t]=(cpt[h.o[k].t]||0)+1;n++});
  const plan=Object.keys(cpt).sort((a,b)=>cpt[b]-cpt[a]||a.localeCompare(b))[0]||null;
  const h=hPiece(S,A.id*13+T.id);const J=A.joueurs.filter(p=>!p.mort&&!p.temp&&!p.krom&&p.h);let note=null;
  if(J.length){const tit=J.filter(p=>p.titulaire),P=tit.length?tit:J,p=P[Math.floor(h()*P.length)];const ks=CACHE_IDS.filter(k=>typeof p.h[k]==='number'),cach=ks.filter(k=>!revele(S,k)),K=cach.length?cach:ks;
    if(K.length){const k=K[Math.floor(h()*K.length)];note={nom:p.nom,poste:p.poste,sexe:p.sexe,k,v:p.h[k],mot:motCache(k,p.h[k]),q:CACHE[k].nom}}}
  g.murmure={s:S.saison,j:S.jour||0,advNom:A.court,plan,planN:plan?cpt[plan]:0,n,note}}
/* 18/12 (étape 8, règle de Juju) : UNE PIÈCE PAR TITRE. Fin de saison : le premier de la saison régulière (le Casque s'il est libre, sinon une pièce au hasard),
   le vainqueur de la Coupe du Gourdin et le champion de la Semaine du Gourdin (playoffs) reçoivent chacun une pièce tirée au hasard parmi celles qui restent.
   Un club qui gagne plusieurs titres reçoit une pièce par titre. Fin de saison 1 : 3 pièces en jeu ; fin de saison 2 : les 6. Un titre sans détenteur
   dans la ligue (coupe gagnée par un invité, pas de playoffs) ne donne rien. Après un réveil de Krom, tout recommence au Casque. */
const titresSaison=S=>{const P=premierSaison(S);const C=S.coupe&&S.coupe.vainqueur?S.teams.find(X=>X.court===S.coupe.vainqueur||X.nom===S.coupe.vainqueurNom)||null:null;
  const id=S.po&&S.po.fin&&S.po.fin.champion!=null?S.po.fin.champion:(S.champPO&&S.champPO.s===S.saison?S.champPO.id:null);const Q=id!=null&&S.teams[id]?S.teams[id]:null;
  return[{k:'premier',T:P},{k:'coupe',T:C},{k:'po',T:Q}]};
const RELIQUE_BREVE={premier:['Dans la vitrine de {c}, à côté du trophée, un objet que personne n\'a commandé : {r}. Il est froid au toucher.','Le soir du sacre, un vieux colporteur sans visage a laissé un paquet à {c} : {r}. Il est reparti sans se faire payer.','On a retrouvé {r} dans le vestiaire de {c}, posé sur le banc. Personne n\'a la clé du vestiaire. Personne.'],
  coupe:['La Coupe du Gourdin de {c} pèse plus lourd que prévu : au fond, enveloppé dans un vieux drap, {r}.','En soulevant la Coupe du Gourdin, {c} a entendu quelque chose cliqueter dedans : {r}.','Le lendemain de la victoire en coupe, un corbeau a déposé {r} sur le toit du stade de {c}.'],
  po:['Le champion de la Semaine du Gourdin, {c}, a trouvé {r} au milieu des confettis. Les confettis, eux, ont noirci.','Après la finale de la Semaine du Gourdin, un brouillard vert est resté un moment sur la pelouse ; quand il s\'est levé, {r} attendait {c}.','On raconte qu\'en rentrant de la Semaine du Gourdin, le car de {c} a crevé devant un tumulus. Dans le fossé : {r}.']};
function donnerPieceTitre(S,R,titre,T,h){const L=RELIQUES.map(r=>r.k).filter(k=>!R.liste.some(x=>x.k===k));if(!L.length||!T)return null;
  const k=titre==='premier'&&L.includes('casque')?'casque':L[Math.floor(h()*L.length)];R.liste.push({k,club:T.id,nom:T.court,t:++R.n});R.prochaine=(R.prochaine||0)+1;
  const B=RELIQUE_BREVE[titre],tx=B[Math.floor(h()*B.length)].replace('{c}',T.court).replace('{r}',relique(k).nom);
  evtRelique(S,{k:'gagnee',r:k,vers:T.court,t:tx+' Don : '+minPiece(relique(k).don)+' Prix : '+minPiece(relique(k).mal)+' Qui battra son détenteur la lui prendra.'});return k}
function attribuerRelique(S){kromMig(S);const R=S.reliques||(S.reliques={liste:[],prochaine:0,n:0,reveils:0,log:[]});
  departKrom(S);if(S.po&&S.po.fin&&S.po.fin.champion!=null)S.champPO={s:S.saison,id:S.po.fin.champion}; /* le champion des playoffs reste connu après l'intersaison */
  const h=graine(((S.saison||1)*7919+(R.n||0)*131+4242)>>>0);R.titres=R.titres||{};
  titresSaison(S).forEach(x=>{if(donnerPieceTitre(S,R,x.k,x.T,h))R.titres[S.saison+':'+x.k]=1});
  R.regle6=S.saison;reveilKrom(S)}
/* la mise à jour passe pendant l'intersaison, après une remise à l'ancienne (le Casque seul, au premier) : on donne les pièces des autres titres,
   et on pose les entraîneurs adjoints. Une seule fois (R.regle6). */
/* 28/12 (audit, Juju) : LA CAISSE DE SOLIDARITÉ. À chaque intersaison, une fois, le dernier ami du classement final dont la caisse est presque vide
   est remonté à SOLIDARITE.vise po, pour pouvoir profiter de la foire et du mercato. Annoncé à toute la ligue. */
const SOLIDARITE={seuil:40,vise:80};
function caisseSolidarite(S){if(!S||!S.multi||S.phase!=='inter'||!S.classFinal||S.solidarite===S.saison)return null;
  const H=S.classFinal.map(x=>S.teams.find(T=>T.id===x.id)).filter(T=>T&&estH(T));if(H.length<3)return null;S.solidarite=S.saison;
  const T=H[H.length-1];if((T.or||0)>=SOLIDARITE.seuil)return null;const po=SOLIDARITE.vise-Math.round(T.or||0);T.or=(T.or||0)+po;const g=G(S,T);
  (g.virements=g.virements||[]).push({s:S.saison||1,j:S.jour||0,po,titre:'La caisse de solidarité',texte:'La ligue ne laisse personne au fond du trou : '+po+' po pour bien préparer la rentrée.',finS:(S.saison||1)+1,finJ:2});if(g.virements.length>6)g.virements=g.virements.slice(-6);
  if(typeof ligueNews==='function')ligueNews(S,'LA CAISSE DE SOLIDARITÉ : la ligue verse '+po+' po à '+T.court+', dernier des amis avec une caisse presque vide, pour préparer la rentrée.');
  return{id:T.id,po}}
function completerIntersaison(S){rangerMouvements(S);try{rangerAlmanach(S)}catch(e){} /* 28/12 */ /* 26/12 */ if(S&&S.teams&&typeof foireRentree==='function')try{foireRentree(S)}catch(e){} try{caisseSolidarite(S)}catch(e){} try{reverifierAdjoints(S)}catch(e){} /* 19/12 : la grande foire de la relève (une fois, ligue déjà commencée) */
  /* 22/12 (Juju) : une ligue entrée en intersaison AVANT la mise à jour n'a pas eu sa draft des espoirs : on l'ouvre (une fois) */
  if(S&&S.teams&&S.multi&&S.phase==='inter'&&S.classFinal&&!S.draftE&&S.espoirsRattr!==S.saison){try{creerDraftEspoirs(S);if(S.draftE)S.espoirsRattr=S.saison}catch(e){}}
  if(!S||!S.teams||S.phase!=='inter')return;const R=S.reliques;if(!R||R.regle6===S.saison||!R.liste.length)return;
  if(S.po&&S.po.fin&&S.po.fin.champion!=null)S.champPO={s:S.saison,id:S.po.fin.champion};
  R.regle6=S.saison;const h=graine(((S.saison||1)*7919+(R.n||0)*131+4242)>>>0);
  titresSaison(S).forEach(x=>{if(x.k==='premier')return; /* déjà servi par l'ancienne règle */donnerPieceTitre(S,R,x.k,x.T,h)});
  if(S.multi&&!S.teams.some(X=>X.adjoint))try{poserAdjoints(S)}catch(e){}
  reveilKrom(S)}
function creerKrom(S){const p=nouveauJoueur(S,'nain',0,{poste:'Cogneur',sexe:'m'});p.nom=KROM_NOM;p.tete=KROM_TETE;(S._sexe||(S._sexe={}))[p.nom]='m';
  ajusterNote(p,Math.min(KROM_K.max,noteMediane(S)+KROM_K.note));p.divin=true;STATS.forEach(k=>{p.cap[k]=Math.max(p.cap[k],p[k]+2)});
  p.mythe=true;p.krom=true;p.trait='aucun';p.age=33;p.sal=0;p.salFixe=0;p.kromFin=S.saison+1;if(typeof assurerCarriere==='function')assurerCarriere(p);return p}
function reveilKrom(S){const R=S.reliques;if(!R)return;
  const T=S.teams.find(X=>new Set(R.liste.filter(r=>r.club===X.id).map(r=>r.k)).size>=RELIQUES.length);if(!T)return;
  /* 15/12 (Juju) : Krom vient EN PLUS, hors limite d'effectif (comme le mercenaire d'un soir) : il ne chasse personne et ne prend pas la place en attente */
  const p=creerKrom(S);p.titulaire=false;arriver(p,0);T.joueurs.push(p);
  R.liste=[];R.prochaine=0;R.reveils++;const premierReveil=!S.mvDebloques;S.mvDebloques=true; /* les six pièces sont consommées : la chasse recommence au Casque */
  if(estH(T)){const g=G(S,T),e={k:'krom',titre:'Krom se réveille !',p,perso:true,oui:'Accueillir Krom',non:'',
    texte:'Le Casque, le Buste, les deux Bras et les deux Jambes tremblent dans votre vitrine, puis s\'assemblent. Les runes s\'embrasent, une lueur verte envahit le vestiaire. '+KROM_NOM+', le dieu du Wood Bowl, se dresse devant vous : « Vous m\'avez rendu mon corps. Je jouerai pour vous jusqu\'à la fin de la saison '+p.kromFin+'. Ne m\'oubliez pas à l\'offrande. » Il vient en plus de votre effectif : placez-le dans l\'équipe.'};
    if(g.evt)g.evtSuite=e;else g.evt=e}
  evtRelique(S,{k:'reveil',vers:T.court,t:'KROM SE RÉVEILLE ! '+T.court+' a réuni les six pièces de son corps. '+KROM_NOM+' joue pour eux jusqu\'à la fin de la saison '+p.kromFin+'. Les pièces se dispersent : la chasse recommence au Casque. Et dans les catacombes, les morts-vivants s\'agitent…'});
  releverCimetiere(S,premierReveil)} /* 18/12 (Juju) : Krom à la porte → les morts du Cimetière se relèvent */
function departKrom(S){S.teams.forEach(T=>{const k=T.joueurs.find(p=>p.krom&&!p.mort&&p.kromFin<=S.saison);if(!k)return;T.joueurs=T.joueurs.filter(p=>p!==k);
  if(S.reliques)evtRelique(S,{k:'depart',vers:T.court,t:KROM_NOM+' quitte '+T.court+' et retourne à son sommeil.'})})}
/* le marché de minuit : trois raretés pour une seule journée */
function marcheMinuit(S){
  const d=divDe(S).marche,out=[];
  let m=null;for(let i=0;i<40&&!m;i++){const x=nouveauJoueur(S,'humain',d+2,{poste:'Pilier'});if(['golem','gargouille','arbre','cerf'].includes(x.espece))m=x}
  if(m)out.push(m);
  const star=nouveauJoueur(S,pick(RACE_IDS),d+6,{poste:wpick(POSTES_BASE,x=>DEMANDE[x])});star.demande=Math.round(valeur(star)*1.3);out.push(star);
  /* le joueur du pacte : excellent et bradé, mais il prélève sa part à chaque victoire où il joue */
  const mau=nouveauJoueur(S,pick(RACE_IDS),d+7,{poste:wpick(POSTES_BASE,x=>DEMANDE[x])});mau.pacte=true;mau.demande=Math.max(5,Math.round(valeur(mau)*.4));out.push(mau);
  out.forEach(p=>{p.minuit=S.saison*100+S.jour;p.libre=true;p.flou=0;p.vu={f:p.f,v:p.v,t:p.t,m:marge(p)}});
  return out;
}
function happeningsJournee(S){
  if(!happActif(S))return;
  /* le marché de minuit (solo) : il repart à l'aube */
  if(!S.multi&&Array.isArray(S.marche)){
    S.marche=S.marche.filter(p=>!p.minuit||p.minuit===S.saison*100+S.jour);
    if(S.jour>0&&!S.marche.some(p=>p.minuit)&&R()<.12){S.marche=marcheMinuit(S).concat(S.marche);S.minuitOuvert=S.saison*100+S.jour;S.colporteur={k:BONUS_IDS[Math.floor(hz('colp',S.saison,S.jour)*BONUS_IDS.length)],prix:PRIX_COLPORTEUR,j:S.saison*100+S.jour}}
  }
}
/* les Vieilles Gloires : des légendes en fin de carrière, invitées à la coupe */
function equipeGloires(S,id){
  const T={id,nom:'Les Vieilles Gloires',court:'Gloires',couleur:'#8a7a5a',ia:IA_NEUTRE,rep:'légendes en fin de carrière',or:0,pop:60,joueurs:[],dernier:'',staff:{},liste:[],invite:true,gloires:true,div:S.div||4};
  const pris=new Set();S.teams.forEach(X=>X.joueurs.forEach(p=>{if(p.leg)pris.add(p.leg)}));
  const L=LEGENDES.filter(l=>!pris.has(l.id)&&legendeActive(l)).sort(()=>R()-.5);
  POSTES_DEPART.forEach((po,i)=>{const l=L[i];if(!l)return;const p=creerLegende(S,l);p.age=33+ri(0,3);p.forme=70;p.gloire=true;
    /* le poids des ans : plus la division est basse, plus les vieilles jambes pèsent */
    const kD=[1,1,.93,.86,.8][S.div||4];STATS.forEach(k=>{p[k]=Math.round(p[k]*kD);p.cap[k]=Math.max(p[k],Math.round(p.cap[k]*kD))});if(po)p.poste=po;T.joueurs.push(p)});
  ROLE_IDS.forEach(r=>{T.staff[r]=nouveauStaff(r,2)});
  remiseAZero(T);choisirTitulaires(T);return T;
}
function offreGloire(S,W,G0){
  /* le meilleur des Vieilles Gloires propose de rejoindre son vainqueur */
  const p=G0.joueurs.filter(x=>!x.mort).sort((a,b)=>valeur(b)-valeur(a))[0];if(!p)return;
  const q=JSON.parse(JSON.stringify(p));q.id=S.nextId++;q.titulaire=false;q.gloire=true;
  const g=G(S,W);g.vest={k:'gloire',titre:'Une Vieille Gloire frappe à la porte',p:q,texte:q.nom+' ('+q.age+' ans) a été impressionné par votre victoire en coupe. « Une dernière saison avec vous ? » Prime d\'arrivée : 20 po. Il raccrochera dans une ou deux saisons.',choix:[['oui','L\'accueillir (20 po)'],['non','Décliner']]};
}
/* ---------- LABO : le haut niveau (solo) ----------
   Ennemi juré, mécènes, ambitions, mises, Coupe des Contrées lointaines, musée, nouvelle dynastie. */
const AMBITIONS={
  podium:{nom:'Sur le podium',but:'Finir dans les trois premiers.'},
  sansmort:{nom:'Pas de cercueil',but:'Finir la saison sans perdre un seul joueur.'},
  buteur:{nom:'Feu à volonté',but:'Marquer au moins 20 buts en championnat.'},
  jeunes:{nom:'La relève',but:'Faire jouer au moins 5 matchs à deux joueurs de 21 ans ou moins.'},
  casque:{nom:'Le Casque à la maison',but:'Porter le Casque de Krom à la fin de la saison.'},
  coupe:{nom:'La coupe aux lèvres',but:'Gagner la coupe.'},
  honnete:{nom:'Mains propres',but:'Ne verser aucun pot-de-vin de la saison.'}
};
const AMB_PRIME=30;
/* LABO : les trophées d'à-côté, pour ceux qui jouent pour le plaisir autant que pour gagner */
const COTE={
  gourdin:{nom:'Le Marteau de fer',desc:'le club le plus brutal',val:x=>x.sortis||0,txt:v=>pl(v,'adversaire sorti','adversaires sortis'),min:3},
  plume:{nom:'La Colombe',desc:'le club le plus fair-play',val:x=>-(x.cartons||0)*10-(x.sortis||0)-(x.pots||0)*5,txt:(v,x)=>(x.cartons?pl(x.cartons,'point de carton','points de carton'):'aucun carton')+(x.pots?', mais '+pl(x.pots,'pot-de-vin'):''),min:-1e9},
  pot:{nom:'Le Pot-de-vin d\'honneur',desc:'le meilleur client des arbitres',val:x=>x.pots||0,txt:v=>pl(v,'arbitre acheté','arbitres achetés'),min:3},
  spectacle:{nom:'Le Grand Spectacle',desc:'le club dont les matchs font le plus de buts',val:x=>x.buts||0,txt:v=>pl(v,'but','buts')+' dans ses matchs',min:1},
  formateur:{nom:'Le Formateur',desc:'le club qui fait le plus jouer ses jeunes',val:x=>x.jeunes||0,txt:v=>pl(v,'match','matchs')+' joués par des 21 ans ou moins',min:5}
};
const COTE_PRIME=15;
function tropheesCote(S){
  const out=[];
  Object.keys(COTE).forEach(k=>{const C=COTE[k];const L=S.teams.map(T=>({T,v:C.val(T.sst||{})})).sort((a,b)=>b.v-a.v||a.T.id-b.T.id);const w=L[0];if(!w||w.v<C.min)return;
    w.T.or+=COTE_PRIME;out.push({k,nom:C.nom,desc:C.desc,club:w.T.court,id:w.T.id,detail:C.txt(w.v,w.T.sst||{})})});
  S.cote={s:S.saison,L:out};
  out.forEach(c=>{if(S.multi||estH(S.teams[c.id]))ligueNews(S,c.nom+' ('+c.desc+') : '+c.club+', '+c.detail+'. +'+COTE_PRIME+' po.')});
  return out;
}
/* LABO : le Match des Légendes. Champion de la Ligue des Rois, votre club affronte une sélection de légendes, en match de gala
   (sur une copie : personne ne se blesse pour de vrai). Victoire : 80 po, +5 popularité et une ligne au palmarès. */
function matchDesLegendes(S,T){try{
  const L=equipeInvitee(S,999,1);L.nom='La Sélection des Légendes';L.court='Légendes';L.couleur='#c9a227';
  const dispoL=LEGENDES.filter(x=>!T.joueurs.some(p=>p.leg===x.id)&&legendeActive(x));const choix=[];const pool=dispoL.slice();
  while(choix.length<8&&pool.length)choix.push(pool.splice(ri(0,pool.length-1),1)[0]);
  const sauvId=S.nextId;L.joueurs=choix.map(x=>creerLegende(S,x));S.nextId=sauvId+choix.length;remiseAZero(L);choisirTitulaires(L);
  const M=JSON.parse(JSON.stringify(T));M.joueurs.forEach(p=>{p.forme=90});
  const o={consigne:'normal',pot:false,marque:null,plan:1,tactique:(S.choix&&S.choix.tactique)||'equilibre',pression:false,ordres:{}};
  const res=simMatch(S,M,L,[o,{consigne:'normal',pot:false,marque:null,plan:1,tactique:pick(TACTIQUE_IDS),pression:false}]);
  const buts=res.ev.filter(e=>e.s).map(e=>({j:e.j,nous:e.c===0}));const v=res.score[0]>res.score[1];
  if(v){T.or+=80;T.pop=clamp((T.pop||50)+5,5,100)}
  return{score:res.score,buts,victoire:v,nul:res.score[0]===res.score[1],adv:choix.slice(0,4).map(x=>x.nom)}}catch(e){return null}}
/* LABO : l'objectif du président, fixé en début de saison d'après la force de l'effectif.
   Atteint : prime et popularité. Manqué de loin : le public gronde. */
function forceClub(T){return onzeDe(T).tit.filter(p=>!p.temp).reduce((s,p)=>s+puissance(p),0)}
/* Labo 10/10 (t8, décision de Juju) : LE DÉFI DE SAISON AU CHOIX (remplace le défi du peuple : les équipes sont mixtes).
   Chaque saison, solo ET ligue, le président tire 3 défis (sans hasard du moteur : tirage par la saison et le club) ; l'entraîneur en choisit 1 d'un geste
   (choisirDefi ; en ligue, l'action « defi » du serveur). Sans choix, le coach prend le premier au coup d'envoi de la 1re journée.
   Réussi en fin de saison : +DEFI_PO po, +DEFI_POP de popularité et une ligne au palmarès. Raté : une phrase drôle et consolante.
   Sortes : cumul (compter v jusqu'à n), serie (n d'affilée), jamais (au plus n fois, jugé en fin de saison), noms (n joueurs différents),
   hist (calculé sur l'historique). Les cibles marquées ech suivent la longueur de la saison (base 14 matchs). Réglé sur le coach automatique : labo10/moteur8.md. */
const DEFI_PO=25,DEFI_POP=3;
const DEFIS_SAISON={
  cadenas:{nom:'Le Cadenas',ico:'🔒',n:2,sorte:'cumul',u:'victoire sans encaisser',us:'victoires sans encaisser',f:x=>x.gagne&&x.eux===0?1:0,rate:'Le cadenas a sauté. Le serrurier du club est en arrêt maladie, paraît-il.'},
  choral:{nom:'Tout le monde marque',ico:'🎶',n:6,sorte:'noms',u:'buteur différent',us:'buteurs différents',rate:'Toujours les mêmes qui marquent. Les autres ont promis de tirer l\'an prochain. Promis.'},
  saint:{nom:'Le Saint du Bol',ico:'😇',n:0,sorte:'jamais',u:'expulsion permise',us:'expulsions permises',quoi:'expulsion',quoiS:'expulsions',f:x=>x.rouges,rate:'L\'auréole a glissé. Elle a fini dans la buvette, comme tout le monde.'},
  remontada:{nom:'La Remontada',ico:'🔄',n:1,sorte:'cumul',u:'victoire après avoir été mené à la pause',us:'victoires après avoir été mené à la pause',f:x=>x.gagne&&x.mt[0]<x.mt[1]?1:0,rate:'Menés à la pause, menés à la fin. Au moins, c\'était cohérent.'},
  enchainement:{nom:'L\'Enchaînement',ico:'⛓️',n:3,sorte:'serie',u:'victoire d\'affilée',us:'victoires d\'affilée',f:x=>x.gagne,rate:'La chaîne a cassé. Le forgeron accuse la qualité du fer, le fer ne dit rien.'},
  increvables:{nom:'Les Increvables',ico:'🪨',n:4,sorte:'serie',u:'match d\'affilée sans défaite',us:'matchs d\'affilée sans défaite',f:x=>!x.perd,rate:'Crevés, finalement. Une bonne sieste et ça repart.'},
  artifice:{nom:'Feu d\'artifice',ico:'🎆',n:4,sorte:'cumul',u:'match à 3 buts marqués ou plus',us:'matchs à 3 buts marqués ou plus',f:x=>x.nous>=3?1:0,rate:'Pétard mouillé. Le comité des fêtes garde les fusées pour l\'an prochain.'},
  fessee:{nom:'La Fessée',ico:'👋',n:1,sorte:'cumul',u:'victoire par 3 buts d\'écart',us:'victoires par 3 buts d\'écart',f:x=>x.nous-x.eux>=3?1:0,rate:'Pas de fessée cette saison. Les adversaires ont gardé leur dignité ; vous, votre bonne humeur.'},
  forteresse:{nom:'La Forteresse',ico:'🏰',n:1,sorte:'jamais',u:'défaite à domicile permise',us:'défaites à domicile permises',quoi:'défaite à domicile',quoiS:'défaites à domicile',f:x=>x.dom&&x.perd?1:0,rate:'Le pont-levis est resté ouvert. Le gardien jure qu\'il n\'a vu passer personne.'},
  sorteurs:{nom:'Les Déménageurs',ico:'🚑',n:6,sorte:'cumul',ech:true,u:'adversaire sorti sur blessure',us:'adversaires sortis sur blessure',f:x=>x.sortis,rate:'Trop gentils. Les brancardiers d\'en face vous envoient une carte de remerciement.'},
  tombeur:{nom:'Tombeur de géants',ico:'🪓',n:2,sorte:'hist',u:'victoire contre un club du podium',us:'victoires contre un club du podium',rate:'Les géants dorment tranquilles. Pour l\'instant.'},
  canonnade:{nom:'La Canonnade',ico:'💥',n:27,sorte:'cumul',ech:true,u:'but marqué',us:'buts marqués',f:x=>x.nous,rate:'Les canons ont toussé. Le Gourdin parle de « poudre mouillée » ; vous, de « malchance ».'},
  rempart:{nom:'Le Rempart',ico:'🧱',n:5,sorte:'cumul',ech:true,u:'match à 1 but encaissé ou moins',us:'matchs à 1 but encaissé ou moins',f:x=>x.eux<=1?1:0,rate:'Le rempart avait des trous. Les maçons ont promis du mortier plus épais.'}
};
const DEFI_IDS=Object.keys(DEFIS_SAISON);
/* les 3 défis proposés : sans tirer de hasard (le moteur reste identique), d'après la saison et le club */
function defisProposes(S,T){const s=(S.saison||1)*7919+(T.id||0)*104729+((Number(S.seed)||0)%9973);const L=DEFI_IDS.slice().sort((a,b)=>((DEFI_IDS.indexOf(a)*2654435761+s)%1009)-((DEFI_IDS.indexOf(b)*2654435761+s)%1009));return L.slice(0,3)}
const cibleDefi=(S,k)=>{const D=DEFIS_SAISON[k];if(!D)return 1;const nJ=(S.calendrier&&S.calendrier.length)||14;return D.n===0?0:Math.max(1,Math.round(D.n*(D.ech?nJ/14:1)*(D.ech?(S.diff==='tranquille'?.85:S.diff==='coriace'?1.15:1):1)))};
/* le texte du défi : « 3 victoires sans encaisser » ; pour un « jamais » : « au plus 1 expulsion » */
function butDefi(d){const D=DEFIS_SAISON[d.k]||{};if(D.sorte==='jamais')return d.n?'au plus '+pl(d.n,D.quoi,D.quoiS):'aucune '+D.quoi;return pl(d.n,d.u,d.us)}
const texteDefi=d=>d.k?'🎯 Défi « '+d.nom+' » : '+butDefi(d)+' ('+(DEFIS_SAISON[d.k].sorte==='jamais'?pl(d.v||0,DEFIS_SAISON[d.k].quoi,DEFIS_SAISON[d.k].quoiS)+' pour l\'instant':(d.v||0)+' pour l\'instant')+').':'Défi « '+d.nom+' » : '+pl(d.n,d.u,d.us)+' ('+(d.v||0)+' pour l\'instant).';
function nouveauDefiSaison(S,k){const D=DEFIS_SAISON[k];return{k,nom:D.nom,ico:D.ico,n:cibleDefi(S,k),u:D.u,us:D.us,sorte:D.sorte,v:0,serie:0,noms:D.sorte==='noms'?[]:undefined}}
function poserDefi(S,T,o){if(!estH(T))return;o.defiChoix=defisProposes(S,T);o.defi=null}
/* le choix de l'entraîneur (un geste) ; possible jusqu'au premier match de la saison */
function choisirDefi(S,k,T){T=T||humains(S)[0];const o=G(S,T).objPres;if(!o||o.s!==S.saison||o.fait)return null;if(!(o.defiChoix||[]).includes(k))return null;
  if(o.defi&&(o.defi.nm||0)>0)return null;o.defi=nouveauDefiSaison(S,k);o.defi.choisi=true;return'Défi de la saison : « '+o.defi.nom+' » ('+butDefi(o.defi)+'). Réussi : +'+DEFI_PO+' po et +'+DEFI_POP+' de popularité.'}
/* le point de vue d'un club sur un match, pour les défis */
function vueMatchDefi(res,k){const ev=res.ev||[],sc=res.score,o=1-k;let mt=[0,0];ev.forEach(e=>{if(e.s&&e.m<40)mt=k===0?[e.s[0],e.s[1]]:[e.s[1],e.s[0]]});
  return{nous:sc[k],eux:sc[o],gagne:sc[k]>sc[o],perd:sc[k]<sc[o],dom:k===0,mt,rouges:ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2')).length,
    sortis:ev.filter(e=>e.c===k&&['blesse','grave','mort'].includes(e.k)&&!e.ami).length,buteurs:ev.filter(e=>e.c===k&&e.s&&e.j&&!e.csc).map(e=>e.j)}}
function valeurHist(S,T,k){if(k!=='tombeur')return 0;const cl=classement(S).filter(x=>x.id!==T.id).slice(0,3).map(x=>x.id);
  return(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id)).filter(h=>{const i=h.d===T.id?0:1,adv=i?h.d:h.e;return cl.includes(adv)&&h.sc[i]>h.sc[1-i]}).length}
function defiReussi(S,T,d){const D=DEFIS_SAISON[d.k];if(!D)return d.v>=d.n;if(D.sorte==='jamais')return(d.v||0)<=d.n;if(D.sorte==='hist')return valeurHist(S,T,d.k)>=d.n;return(d.v||0)>=d.n}
function majDefi(S,T,res){const g=G(S,T),o=g.objPres;if(!o||o.fait||!res||o.s!==S.saison)return;
  /* sans choix, le coach prend le premier proposé (au premier match) */
  if(!o.defi&&o.defiChoix&&o.defiChoix.length){o.defi=nouveauDefiSaison(S,o.defiChoix[0]);o.defi.coach=true;echo(g,'Pas de défi choisi : le coach a pris « '+o.defi.nom+' » ('+butDefi(o.defi)+').')}
  const d=o.defi;if(!d)return;const k=res.dom===T.id?0:1,ev=res.ev||[],sc=res.score;d.nm=(d.nm||0)+1;
  if(d.race){ /* vieux défi du peuple (sauvegardes d'avant le 17/12) */
    if(d.c==='bl')d.v+=ev.filter(e=>e.c===k&&['blesse','grave','mort'].includes(e.k)&&!e.ami).length;
    else if(d.c==='mur')d.v+=sc[1-k]<=1?1:0;else if(d.c==='buts')d.v+=sc[k];else if(d.c==='douce')d.v+=ev.filter(e=>e.c===k&&e.k==='douce').length;
    else if(d.c==='serie'){d.serie=sc[k]>sc[1-k]?(d.serie||0)+1:0;d.v=Math.max(d.v,d.serie)}
    if(!d.ok&&d.v>=d.n){d.ok=true;echo(g,'Défi « '+d.nom+' » réussi ! Le président versera 30 po et le public en redemande (+3 de popularité) en fin de saison.')}
    o.txt=(o.txt0||o.txt)+' '+(d.ok?'Défi « '+d.nom+' » réussi !':texteDefi(d));return}
  avancerDefi(S,T,d,res,k,g)}
function avancerDefi(S,T,d,res,k,g){const D=DEFIS_SAISON[d.k];if(!D)return;const x=vueMatchDefi(res,k);const avant=d.ok;const echo_=(g2,t)=>{if(g)echo(g2,t)};
  if(D.sorte==='cumul')d.v+=D.f(x);
  else if(D.sorte==='serie'){d.serie=D.f(x)?(d.serie||0)+1:0;d.v=Math.max(d.v||0,d.serie)}
  else if(D.sorte==='jamais'){d.v+=D.f(x);if(d.v>d.n&&!d.rate){d.rate=true;echo_(g,'Défi « '+d.nom+' » : c\'est fichu. '+D.rate)}}
  else if(D.sorte==='noms'){x.buteurs.forEach(n=>{if(!d.noms.includes(n))d.noms.push(n)});d.v=d.noms.length}
  else if(D.sorte==='hist')d.v=valeurHist(S,T,d.k);
  if(D.sorte!=='jamais'&&D.sorte!=='hist'&&!avant&&d.v>=d.n){d.ok=true;echo_(g,'Défi « '+d.nom+' » réussi ! Le président versera '+DEFI_PO+' po en fin de saison, et le public en redemande (+'+DEFI_POP+' de popularité).')}}
function fixerObjectif(S,T){const g=G(S,T);if(g.objPres&&g.objPres.s===S.saison)return;
  const L=S.teams.slice().sort((a,b)=>forceClub(b)-forceClub(a)||a.id-b.id);let attendu=L.indexOf(T)+1;const n=S.teams.length;
  /* on tient aussi compte du classement de la saison passée (même division) : 2/3 la force de l'effectif, 1/3 le passé */
  const prec=(S.classFinal||[]).findIndex(x=>x.id===T.id);if(prec>=0&&S.classFinalDiv===divDe(S).nom)attendu=Math.ceil((2*attendu+(prec+1))/3);
  const rang=Math.max(1,Math.min(n-1,attendu+(S.diff==='tranquille'?1:S.diff==='coriace'?-1:0)));
  const txt=rang===1?'Le titre, rien d\'autre.':rang<=2&&!S.multi&&(S.div||4)>1?'Monter : finir dans les deux premiers.':'Finir '+rang+(rang===1?'er':'e')+' ou mieux.';
  g.objPres={s:S.saison,rang,txt,attendu};poserDefi(S,T,g.objPres)}
function solderObjectif(S,T,rangFinal,AR){const g=G(S,T),o=g.objPres;if(!o||o.s!==S.saison||o.fait)return null;o.fait=true;
  const prime=Math.round(40*(AR||1));let res;
  if(rangFinal<=o.rang){T.or+=prime;T.pop=clamp((T.pop||50)+5,5,100);res={ok:true,txt:o.txt,rang:rangFinal,prime}}
  else if(rangFinal>o.rang+2){T.pop=clamp((T.pop||50)-5,5,100);res={ok:false,txt:o.txt,rang:rangFinal,furieux:true}}
  else res={ok:false,txt:o.txt,rang:rangFinal};
  if(o.defi&&o.defi.race){const d=o.defi;res.txt=o.txt0||res.txt;res.defi={ok:!!(d.v>=d.n),nom:d.nom,v:d.v,n:d.n,race:d.race,u:d.u,us:d.us,po:30};if(res.defi.ok){T.or+=30;T.pop=clamp((T.pop||50)+3,5,100)}}
  else if(o.defi&&DEFIS_SAISON[o.defi.k]){const d=o.defi,D=DEFIS_SAISON[d.k];if(D.sorte==='hist')d.v=valeurHist(S,T,d.k);const ok=defiReussi(S,T,d);
    res.defi={ok,k:d.k,nom:d.nom,ico:d.ico,v:d.v||0,n:d.n,u:d.u,us:d.us,sorte:D.sorte,quoi:D.quoi,quoiS:D.quoiS,but:butDefi(d),coach:!!d.coach,rate:ok?null:D.rate,po:DEFI_PO};
    if(ok){T.or+=DEFI_PO;T.pop=clamp((T.pop||50)+DEFI_POP,5,100);palmares(S,T,(d.ico||'🎯')+' Défi « '+d.nom+' » réussi ('+butDefi(d)+')')}}
  g.objDernier=res;return res}
/* l'ambition d'un club humain : en solo, celle de S ; en ligue, celle de chaque ami (secrète) */
function ambitionReussie(S,T,k){
  const cl=S.classFinal||classement(S),r=cl.findIndex(x=>x.id===T.id)+1,bp=(cl.find(x=>x.id===T.id)||{}).bp||0;
  if(k==='podium')return r<=3;
  if(k==='sansmort')return!(S.morts||[]).some(m=>m.club===T.court&&m.saison===S.saison);
  if(k==='buteur')return bp>=20;
  if(k==='jeunes')return T.joueurs.filter(p=>p.age<=21&&(p.mS||0)>=5).length>=2;
  if(k==='casque')return!!(S.reliques&&reliquesDe(S,T.id).some(r=>r.k==='casque'));
  if(k==='coupe')return!!(S.coupe&&S.coupe.vainqueur===T.id);
  if(k==='honnete')return!(S.hist||[]).some(h=>h.s===S.saison&&((h.d===T.id&&h.o[0].p)||(h.e===T.id&&h.o[1].p)));
  return false;
}
/* au bilan de fin de saison : l'ambition de ce club, et en ligue celles de tous les amis, enfin révélées */
function ambitionsDuBilan(S,T){
  const L=[];humains(S).forEach(X=>{const g=G(S,X);if(!g.ambition||!AMBITIONS[g.ambition])return;if(!S.multi&&X!==T)return;
    const ok=ambitionReussie(S,X,g.ambition);L.push({club:X.court,nom:AMBITIONS[g.ambition].nom,but:AMBITIONS[g.ambition].but,ok,moi:X===T})});
  return L;
}
/* paie les ambitions réussies et les efface (appelé une seule fois, à l'intersaison) */
function solderAmbitions(S){
  humains(S).forEach(T=>{const g=G(S,T);if(!g.ambition||!AMBITIONS[g.ambition])return;const ok=ambitionReussie(S,T,g.ambition);
    if(ok){T.or+=AMB_PRIME;donnerBonus(S,T,null,'Ambition réussie')}g.ambBilan={s:S.saison,nom:AMBITIONS[g.ambition].nom,ok};
    if(S.multi)ligueNews(S,'Défi secret '+deClub(T.court)+' : « '+AMBITIONS[g.ambition].nom+' » ('+AMBITIONS[g.ambition].but.toLowerCase().replace(/\.$/,'')+'), '+(ok?'réussi ! +'+AMB_PRIME+' po.':'raté.'));
    g.ambition=null});
}
const deClub=n=>/^Les /.test(n)?'des '+n.slice(4):/^Le /.test(n)?'du '+n.slice(3):/^La /.test(n)?'de la '+n.slice(3):/^[AEÉÈIOUYaeéèiouy]/.test(n)?'d\''+n:'de '+n;
const MISES={
  caisse:{nom:'Caisse maigre',effet:'Chaque saison commence avec 30 po de moins.'},
  arbitres:{nom:'Arbitres incorruptibles',effet:'Plus aucun pot-de-vin possible.'},
  exigeant:{nom:'Vestiaire exigeant',effet:'Les salaires de vos joueurs augmentent de 15 %.'},
  rivaux:{nom:'Rivaux fortunés',effet:'Deux fois plus de clubs trouvent un mécène chaque saison.'}
};
const ROYAUMES=[['Les Lanciers de Valmor','Valmor','#5a7fa8'],['Les Corsaires d\'Ysmer','Ysmer','#2f6f6a'],['La Horde de Khar','Khar','#8a3b2a'],['Les Paladins d\'Ostrel','Ostrel','#b39a4a'],['Les Ombres de Nethis','Nethis','#4a3a5c']];
const aMise=(S,k)=>(S.mises||[]).includes(k);
function rangMoi(S){const moi=humains(S)[0];return(S.classFinal||classement(S)).findIndex(x=>x.id===moi.id)+1}
function hautIntersaison(S){
  if(S.hautS===S.saison)return;S.hautS=S.saison;
  const g0=S.multi?null:G(S,humains(S)[0]),amb0=g0&&g0.ambition;
  solderAmbitions(S);if(S.multi)return;
  const moi=humains(S)[0],d=S.div||4,r=rangMoi(S);
  const scoreBp=(S.classFinal.find(x=>x.id===moi.id)||{}).bp||0;
  /* l'ambition de la saison */
  let amb=null;if(amb0&&S.ambBilan&&S.ambBilan.s===S.saison)amb={nom:S.ambBilan.nom,ok:S.ambBilan.ok};
  /* les records et le musée */
  const rec=S.records=S.records||{};const best=moi.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.sb||0)-(a.sb||0))[0];
  if(best&&(best.sb||0)>((rec.buts&&rec.buts.v)||0))rec.buts={v:best.sb||0,nom:best.nom,s:S.saison};
  const pts=(S.classFinal.find(x=>x.id===moi.id)||{}).pts||0;if(pts>((rec.pts&&rec.pts.v)||0))rec.pts={v:pts,s:S.saison};
  if(scoreBp>((rec.bp&&rec.bp.v)||0))rec.bp={v:scoreBp,s:S.saison};
  const titreD1=r===1&&d===1;
  (S.musee=S.musee||[]).push({invaincu:d===1&&((S.classFinal.find(x=>x.id===moi.id)||{}).p===0),mises:(S.mises||[]).length,s:S.saison,club:moi.court,div:DIVS[d].nom,rang:r,coupe:!!(S.coupe&&S.coupe.vainqueur===moi.id),royaumes:!!(S.coupe&&S.coupe.royaumes),amb,titre:titreD1,cote:(S.cote&&S.cote.s===S.saison?S.cote.L.filter(c=>c.id===moi.id).map(c=>c.nom):[])});
  if(titreD1){S.titresD1=(S.titresD1||0)+1;S.misesChoix=Object.keys(MISES).filter(k=>!aMise(S,k))}
  /* l'ennemi juré : quand vous dominez, un club vous prend en grippe */
  if(r<=2&&!S.nemesis){const N=S.classFinal.find(x=>x.id!==moi.id);if(N){S.nemesis=N.id;ligueNews(S,N.court+' vous a juré une haine éternelle. Il recrutera pour vous battre, ciblera vos stars et voudra vous les acheter.')}}
  if(S.nemesis!=null){const N=S.teams[S.nemesis];if(N&&!estH(N)){/* il se renforce contre vous */
    const f=N.joueurs.slice().sort((a,b)=>valeur(a)-valeur(b))[0];if(f){const p=nouveauJoueur(S,pick(archDe(N).races),divDe(S).ia[1]+2,{poste:f.poste});N.joueurs=N.joueurs.map(x=>x===f?p:x);varierTetes(N,p)}}}
  majLivre(S);
}
function choisirMise(S,k){if(!S.misesChoix)return null;S.misesChoix=null;if(!k||!MISES[k])return'Pas de mise cette fois.';(S.mises=S.mises||[]).push(k);S.prestige=(S.prestige||0)+1;return'Mise relevée : '+MISES[k].nom+'. Prestige : '+'★'.repeat(S.prestige)+'.'}
function choisirAmbition(S,k,T){const g=T?G(S,T):S;if(!g.ambChoix||!g.ambChoix.includes(k))return null;g.ambition=k;g.ambChoix=null;return'Ambition de la saison : '+AMBITIONS[k].nom+' ('+AMBITIONS[k].but.toLowerCase()+' Prime : '+AMB_PRIME+' po.)'}
function ligueNews(S,t){(S.ligueNews=S.ligueNews||[]).unshift({s:S.saison,j:S.jour||0,t});S.ligueNews=S.ligueNews.slice(0,12)}
function hautNouvelleSaison(S){
  if(happActif(S))humains(S).forEach(T=>{const g=G(S,T);const ids=Object.keys(AMBITIONS).sort(()=>R()-.5);g.ambChoix=ids.slice(0,3);g.ambition=null});
  S.teams.forEach(T=>{T.sst={}});
  if(S.multi)return;
  const moi=humains(S)[0];
  if(aMise(S,'caisse'))moi.or-=30;
  moi.joueurs.forEach(p=>{p.mS=0});
  /* l'ennemi juré vous suit : s'il n'est plus dans votre division, le meilleur club d'ici prend le relais */
  if(S.nemesis!=null&&(!S.teams[S.nemesis]||estH(S.teams[S.nemesis]))){S.nemesis=null}
  if(S.nemesis!=null&&S.classFinal&&!S.classFinal.some(x=>x.id===S.nemesis)){const N=S.teams.filter(T=>!estH(T))[0];S.nemesis=N?N.id:null;if(N)ligueNews(S,N.court+' reprend le flambeau de la haine : c\'est votre nouvel ennemi juré.')}
  /* les mécènes : en première division, des clubs de plus en plus forts */
  if((S.div||4)===1){S.saisonsD1=(S.saisonsD1||0)+1;
    const nb=Math.min(3,(S.saisonsD1>=2?1:0)+(S.titresD1?1:0))*(aMise(S,'rivaux')?2:1);
    const ia=S.teams.filter(T=>!estH(T)).sort(()=>R()-.5).slice(0,nb);
    ia.forEach(T=>{const L=T.joueurs.slice().sort((a,b)=>valeur(a)-valeur(b)).slice(0,2);
      L.forEach(f=>{const p=nouveauJoueur(S,pick(archDe(T).races),divDe(S).ia[1]+2+Math.min(4,S.titresD1||0),{poste:f.poste});T.joueurs=T.joueurs.map(x=>x===f?p:x);varierTetes(T,p)});
      ligueNews(S,T.court+' a trouvé un mécène : deux recrues de grande classe débarquent.')});
  }
}
function equipeRoyaume(S,id,k){
  const T=equipeInvitee(S,id,1);const[nom,court,coul]=ROYAUMES[k%ROYAUMES.length];T.nom=nom;T.court=court;T.couleur=coul;T.royaume=true;
  T.joueurs=T.joueurs.map(f=>{const p=nouveauJoueur(S,pick(RACE_IDS),DIVS[1].ia[1]+3+Math.min(4,(S.titresD1||1)-1),{poste:f.poste});p.titulaire=f.titulaire;return p});
  choisirTitulaires(T);return T;
}
/* ---------- LABO : la vie du vestiaire ----------
   De temps en temps, un joueur vient voir l'entraîneur avec un dilemme. Aucun choix n'est gratuit, et le jeu s'en souvient :
   les suites arrivent quelques journées plus tard dans « Nouvelles du vestiaire ».
   Jamais pendant la première saison (elle reste standard), sauf si l'on active l'essai du Labo. */
const PACTE_PART=5,VEST_PROBA=.3,VEST_POIDS={offre:.7,bookmaker:.6,malpays:.7,mentor:1.6,cygne:2.5,releve:.8,entraineur:.9,formation:.6};
const vestActif=S=>S.saison>=2||!!S.laboHapp;
const jVest=T=>T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.mercenaire&&!p.pret);
const ieV=(p,M,f)=>p.sexe==='f'?f:M;
const camar=(p,d)=>{if(p.h&&typeof p.h.k==='number')p.h.k=clamp(p.h.k+d,camPlancher(p),99)};
const echo=(g,t)=>{(g.vestEcho=g.vestEcho||[]).push(typoFr(t))};
const VEST={
  offre:{titre:"L'offre du siècle",cond:(S,T)=>clubsIA(S).length&&jVest(T).length>NB_TIT,cree(S,T){
    const p=jVest(T).filter(x=>x.offreS!==S.saison).sort((a,b)=>valeur(b)-valeur(a))[0];if(!p)return null;
    const nem=S.nemesis!=null&&S.teams[S.nemesis]&&!estH(S.teams[S.nemesis])&&R()<.6?S.teams[S.nemesis]:null;
    const A=nem||pick(clubsIA(S)),prix=Math.round(valeur(p)*(nem?2:1.6));
    return{pid:p.id,de:A.id,prix,texte:(nem?'Votre ennemi juré, ':'')+A.court+' propose '+prix+' po pour '+p.nom+'. Une fortune. '+ieV(p,'Il','Elle')+' attend votre réponse dans le couloir, sans rien laisser paraître.',
      choix:[['vendre','Vendre pour '+prix+' po'],['refuser','Refuser'],['prolonger','Le prolonger (+40 % de salaire)']]}}},
  blesse:{titre:'Jouer blessé',cond:(S,T)=>jVest(T).some(p=>p.blesse>=1&&p.blesse<=2&&!p.douleur),cree(S,T){
    const p=jVest(T).filter(p=>p.blesse>=1&&p.blesse<=2).sort((a,b)=>valeur(b)-valeur(a))[0];
    return{pid:p.id,texte:p.nom+' serre les dents : « Je peux jouer, coach. Je VEUX jouer. » '+ieV(p,'Il','Elle')+' galvaniserait toute l\'équipe, mais un coup mal placé, et la blessure s\'aggrave (environ une fois sur trois).',
      choix:[['oui','Le laisser jouer'],['non','Repos forcé']]}}},
  /* LABO : le vieux briscard qui raccroche pour devenir entraîneur du club */
  entraineur:{titre:'Le vieux briscard raccroche',cond:(S,T)=>T.staffAncien!==S.saison&&jVest(T).some(p=>p.age>=32&&!p.leg&&!p.mercenaire)&&jVest(T).length>NB_TIT,cree(S,T){
    const p=jVest(T).filter(x=>x.age>=32&&!x.leg&&!x.mercenaire).sort((a,b)=>b.age-a.age)[0];
    const role=p.poste==='Passeur'||p.poste==='Coureur'?'strat':'prep',n=clamp(Math.round(puissance(p)/25),1,3),act=niv(T,role);
    return{pid:p.id,role,niv:n,texte:p.nom+' ('+p.age+' ans) sent que ses jambes ne '+ieV(p,'le','la')+' portent plus. '+ieV(p,'Il','Elle')+' propose de raccrocher dès maintenant pour devenir '+ROLES[role].nom.toLowerCase()+' du club, gratuitement cette saison (niveau '+NIV[n].toLowerCase()+(act>=0?', à la place de votre '+ROLES[role].court.toLowerCase()+' actuel, niveau '+NIV[act].toLowerCase():', un poste aujourd\'hui vacant')+').',
      choix:[['oui','Accepter : '+ieV(p,'il','elle')+' raccroche'],['non','Lui demander de continuer à jouer']]}}},
  /* LABO : le centre de formation (un gamin du coin frappe à la porte) */
  formation:{titre:'Le centre de formation',cond:(S,T)=>!effectifPlein(T)&&(S.jour||0)>=2,cree(S,T){
    const races={};jVest(T).forEach(p=>{if(RACES[p.race]&&p.race!=='mastodonte')races[p.race]=(races[p.race]||0)+1});const race=Object.keys(races).sort((a,b)=>races[b]-races[a])[0]||'humain';
    const p=nouveauJoueur(S,race,divDe(S).marche-3,{jeune:true});p.age=17;visageJeune(S,p);STATS.forEach(k=>p.cap[k]=clamp(p.cap[k]+8,p[k],95));p.sal=1;p.duCru=true;
    return{p,texte:ieV(p,'Un gamin','Une gamine')+' du coin traîne depuis des semaines autour de l\'entraînement : '+p.nom+', 17 ans, '+p.poste.toLowerCase()+'. Encore tendre, mais les anciens lui trouvent un sacré potentiel. '+ieV(p,'Il','Elle')+' ne demande qu\'un repas chaud : 1 po par match.',
      choix:[['oui','Le prendre au centre de formation'],['non','Lui dire de revenir l\'an prochain']]}}},
  mentor:{titre:'Le mentor',cond:(S,T)=>jVest(T).some(p=>p.age>=29&&!p.exige)&&jVest(T).some(p=>p.age<=21&&!p.mentore),cree(S,T){
    const v=pick(jVest(T).filter(p=>p.age>=29&&!p.exige)),j=pick(jVest(T).filter(p=>p.age<=21&&!p.mentore));
    return{pid:v.id,jid:j.id,texte:v.nom+' ('+v.age+' ans) propose de prendre '+j.nom+' sous son aile : le jeune progresserait bien plus vite pendant huit journées. En échange, '+v.nom+' exige de jouer : chaque match sur le banc le vexera.',
      choix:[['oui','Accepter le marché'],['non','Refuser poliment']]}}},
  places:{titre:'La guerre des places',cond:(S,T)=>!!pairePlaces(T),cree(S,T){
    const[a,b]=pairePlaces(T);
    return{pid:a.id,bid:b.id,texte:a.nom+' et '+b.nom+' veulent la même place de '+a.poste.toLowerCase()+'. Le ton monte dans le vestiaire. À vous de trancher.',
      choix:[['a','Garder '+a.nom],['b','Garder '+b.nom],['duel',"Un duel à l'entraînement"]]}}},
  poste:{titre:'Changer de poste',cond:(S,T)=>!!candidatPoste(T),cree(S,T){
    const[p,n]=candidatPoste(T);
    return{pid:p.id,vers:n,texte:p.nom+' ('+p.poste.toLowerCase()+') est persuadé'+(p.sexe==='f'?'e':'')+' d\'être fait'+(p.sexe==='f'?'e':'')+' pour jouer '+n.toLowerCase()+'. Il faudra réapprendre : trois matchs un peu en dessous, puis un joueur heureux.',
      choix:[['oui','Accepter le changement'],['non','Refuser']]}}},
  vengeance:{titre:'Le serment de vengeance',cond:(S,T)=>!!G(S,T).vengeance&&jVest(T).length>0,cree(S,T){
    const v=G(S,T).vengeance;G(S,T).vengeance=null;const A=S.teams[v.club];
    const p=jVest(T).filter(x=>x.nom!==v.victime&&dispo(x)).sort((a,b)=>b.f-a.f)[0];if(!p||!A)return null;
    return{pid:p.id,club:v.club,cible:v.cible,texte:'Depuis que '+v.par+' ('+A.court+') a '+(v.mort?'tué':'brisé')+' '+v.victime+', '+p.nom+' ne dort plus. '+ieV(p,'Il','Elle')+' jure de le lui faire payer au prochain match contre '+A.court+'.',
      choix:[['oui','Le laisser faire'],['non','Le calmer']]}}},
  malpays:{titre:'Le mal du pays',cond:(S,T)=>!!exile(T),cree(S,T){
    const p=exile(T);
    return{pid:p.id,texte:p.nom+' est le seul '+RACES[p.race].nom.toLowerCase()+' du club, et ça lui pèse. '+ieV(p,'Il','Elle')+' demande deux journées pour rentrer voir les siens.',
      choix:[['oui','Accorder le congé'],['non','Le garder au club']]}}},
  bookmaker:{titre:'Le bookmaker gobelin',cond:(S,T)=>!G(S,T).bookie&&jVest(T).length>0,cree(S,T){
    const p=jVest(T).slice().sort((a,b)=>((a.h&&a.h.m)||50)-((b.h&&b.h.m)||50))[0];
    return{pid:p.id,texte:'Snikkit, bookmaker gobelin, a été vu glissant une bourse '+aNom(p.nom)+' pour qu\''+ieV(p,'il','elle')+' « lève le pied » un de ces jours. Rien n\'est prouvé.',
      choix:[['denoncer','Le dénoncer à la Ligue'],['fermer','Fermer les yeux']]}}},
  cygne:{titre:'Le chant du cygne',cond:(S,T)=>S.jour>=S.calendrier.length/2&&jVest(T).some(p=>p.retraite&&!p.cygneQ),cree(S,T){
    const p=jVest(T).find(p=>p.retraite&&!p.cygneQ);
    return{pid:p.id,texte:p.nom+' joue sa dernière saison. '+ieV(p,'Il','Elle')+' rêve de finir en héros : être titulaire au dernier match. Tenez parole, et '+ieV(p,'il','elle')+' pourrait rester au club, dans le personnel.',
      choix:[['oui','Lui promettre'],['non','Ne rien promettre']]}}},
  taverne:{titre:'Le scandale de la taverne',cond:(S,T)=>happActif(S)&&jVest(T).length>NB_TIT,cree(S,T){
    const p=jVest(T).filter(dispo).sort((a,b)=>((a.h&&a.h.m)||50)-((b.h&&b.h.m)||50))[0];if(!p)return null;
    return{pid:p.id,texte:p.nom+' a été surpris'+(p.sexe==='f'?'e':'')+' à trois heures du matin, debout sur une table de la Chope Fendue, à chanter l\'hymne d\'un club rival.',
      choix:[['suspendre','Le suspendre un match'],['couvrir','Le couvrir']]}}},
  fantome:{titre:'Le fantôme',cond:(S,T)=>happActif(S)&&G(S,T).fantomeS!==S.saison&&(S.morts||[]).some(m=>m.club===T.court),cree(S,T){
    const m=pick((S.morts||[]).filter(m=>m.club===T.court));G(S,T).fantomeS=S.saison;
    return{nom:m.nom,texte:'Cette nuit, les gardiens ont vu une silhouette pâle courir sur le terrain : '+m.nom+', tombé au combat, est revenu hanter son club. Le laisser jouer au prochain match ?',
      choix:[['oui','Qu\'il joue avec nous (+6 % pour ce match)'],['non','Le laisser reposer en paix']]}}},
  greve:{titre:'La grève',cond:(S,T)=>happActif(S)&&S.jour>=2&&G(S,T).greveS!==S.saison,cree(S,T){
    const n=jVest(T).length;G(S,T).greveS=S.saison;
    return{prix:2*n,texte:'Avant ce match, le vestiaire se croise les bras : les joueurs réclament une prime collective de '+(2*n)+' po (2 po chacun). Sans elle, ils joueront sans entrain.',
      choix:[['payer','Payer ('+(2*n)+' po)'],['negocier','Négocier la moitié'],['refuser','Refuser']]}}},
  releve:{titre:'La relève',cond:(S,T)=>{if(effectifPlein(T))return false;const P=parentsPossibles(S,T);return P.actifs.length+P.anciens.length>0},cree(S,T){
    const par=parentDe(S,T);const sexe=R()<.5?'f':'m';const L=sexe==='f'?NOMS_F:NOMS;
    const p=nouveauJoueur(S,par.race,divDe(S).marche-2,{jeune:true,poste:par.poste,sexe});
    p.nom=pick(L[par.race][0])+' '+par.nom.split(' ').slice(1).join(' ');p.age=ageEnfant(par.age);visageJeune(S,p);STATS.forEach(k=>p.cap[k]=clamp(p.cap[k]+6,p[k],CAP_K.max));p.parent=par.nom;
    return{p,parent:par.nom,texte:(sexe==='f'?'La fille':'Le fils')+' '+deNom(par.nom)+(par.actif?', qui joue encore chez vous à '+par.age+' ans':', ancienne gloire du club')+', se présente au centre de formation. '+p.age+' ans, même regard, même caractère. Gratuit'+(sexe==='f'?'e':'')+', 1 po par match.',
      choix:[['oui','L\'accueillir'],['non','Pas de place']]}}}
};
function pairePlaces(T){
  const J=jVest(T).filter(p=>dispo(p)&&p.poste!=='Pilier'&&!p.accepte);
  for(const a of J)for(const b of J)if(a!==b&&a.poste===b.poste&&a.titulaire&&!b.titulaire&&b.dj===0&&valeur(b)>=valeur(a)*.88)return[a,b];
  return null;
}
function candidatPoste(T){
  for(const p of jVest(T)){if(p.poste==='Pilier'||p.reapp||p.posteDemande||p.reconverti||p.apprend>0)continue;
    const best=STATS.reduce((a,k)=>p[k]>p[a]?k:a,'f');const n={f:'Cogneur',v:'Coureur',t:'Passeur'}[best];
    if(n!==p.poste&&p[best]-p[STAT_POSTE[p.poste]]>=6)return[p,n]}
  return null;
}
function exile(T){const n={};const J=jVest(T);J.forEach(p=>{n[p.race]=(n[p.race]||0)+1});return J.find(p=>p.race!=='mastodonte'&&n[p.race]===1&&!p.conge&&!p.malpays&&dispo(p))||null}
/* 30/12 (Juju : « il faut que ce soit plausible… un joueur qui a 33-34 ans et son fils qui a 16 ans ») : l'enfant a 16 ans au moins, le parent PARENT_K.ecart ans de plus au moins.
   Un ancien dont on ne sait pas l'âge, ou qui joue encore quelque part (un trophée ne fait pas une « ancienne gloire »), n'a pas d'enfant. */
const PARENT_K={enfant:[16,19],ecart:17};
const ageEnfant=a=>ri(PARENT_K.enfant[0],Math.min(PARENT_K.enfant[1],a-PARENT_K.ecart));
function parentsPossibles(S,T){
  const deja=new Set(G(S,T).releves||[]),min=PARENT_K.enfant[0]+PARENT_K.ecart,bon=(nom,race)=>nom&&nom.indexOf(' ')>0&&!deja.has(nom)&&race&&race!=='mastodonte'&&race!=='mortvivant'&&race!=='rat';
  /* 30/12 (Juju : « il jouait avec sa fille ») : un ancien encore dans l'effectif, et ils jouent ensemble */
  const actifs=T.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.leg&&!p.mythe&&!p.krom&&(p.age||0)>=min&&bon(p.nom,p.race)).map(p=>({nom:p.nom,race:p.race,poste:p.poste||'Cogneur',age:p.age,actif:true}));
  const jouent=new Set();S.teams.forEach(t=>t.joueurs.forEach(p=>{if(!p.mort)jouent.add(p.nom)}));
  const anciens=[],vus=new Set(),voir=(nom,race,poste,age,s)=>{const a=age+Math.max(0,S.saison-s);if(!(a>=min)||!bon(nom,race)||jouent.has(nom)||vus.has(nom))return;vus.add(nom);anciens.push({nom,race,poste:poste||'Cogneur',age:a})};
  (S.fame||[]).forEach(e=>{const m=e.titre==='Jubilé'&&/^(\d+) ans/.exec(e.detail||'');if(m&&e.moi&&!e.legM&&(e.cid!==undefined?e.cid===T.id:e.club===T.court))voir(e.nom,e.race,e.poste,Number(m[1]),e.saison)});
  (S.cimetiere||[]).forEach(c=>{if(c.club===T.id&&c.p&&!c.p.leg&&!c.deja&&!c.releve)voir(c.p.nom,c.p.race,c.p.poste,c.p.age||0,c.s)});
  return{actifs,anciens};
}
function parentDe(S,T){
  const{actifs:A,anciens:L}=parentsPossibles(S,T);
  if(A.length&&(!L.length||R()<.5))return pick(A);
  return L.length?pick(L):null;
}
function tirerVestiaire(S,M){
  const T=moiDe(S,M),g=G(S,T);
  if(g.vest||!vestActif(S)||R()>VEST_PROBA)return;
  const ids=Object.keys(VEST).filter(k=>k!==g.vestDernier&&VEST[k].cond(S,T));
  if(G(S,T).vengeance&&ids.includes('vengeance')){const e=VEST.vengeance.cree(S,T);if(e){g.vest=Object.assign({k:'vengeance',titre:VEST.vengeance.titre},e);g.vestDernier='vengeance'}return}
  if(!ids.length)return;
  const k=wpick(ids,x=>VEST_POIDS[x]||1);const e=VEST[k].cree(S,T);if(!e)return;
  g.vest=Object.assign({k,titre:VEST[k].titre},e);g.vestDernier=k;
}
/* ---------- LABO : la tête mise à prix ----------
   Un club met une prime (10, 20 ou 30 po, payée tout de suite) sur un joueur adverse. Pendant trois journées, tous les cogneurs du championnat le visent plus souvent.
   Le club qui le blesse touche la prime (une fois et demie s'il meurt, le commanditaire paie le reste s'il le peut ; la Guilde double la mise pour les Ombres).
   Sans résultat après trois journées, la prime revient au commanditaire, moins 20 % de frais. Une seule prime active par club. L'avis est public, le commanditaire reste secret. */
const PRIMES=[10,20,30],PRIME_DUREE=3,PRIME_FRAIS=.2;
const primeDe=(S,T)=>(S.primes||[]).find(x=>x.par===T.id);
function trouverJ(S,id){for(const T of S.teams){const p=T.joueurs.find(q=>q.id===id);if(p)return{p,T}}return null}
function annoncer(S,t){humains(S).forEach(H=>echo(G(S,H),t))}
function poserPrime(S,M,cible,montant){const T=moiDe(S,M);montant=+montant;
  if(!PRIMES.includes(montant))return'Montant impossible.';if(primeDe(S,T))return'Vous avez déjà une prime en cours.';if(estH(T)&&T.or<montant)return'Il vous faut '+montant+' po.';
  const x=trouverJ(S,cible);if(!x||x.T===T)return'Ce joueur n\'est pas un adversaire.';if((S.primes||[]).some(y=>y.cible===cible))return'Sa tête est déjà mise à prix.';
  if(estH(T))T.or-=montant;(S.primes=S.primes||[]).push({par:T.id,cible,club:x.T.id,nom:x.p.nom,montant,fin:(S.jour||0)+PRIME_DUREE,saison:S.saison});
  annoncer(S,'AVIS DE RECHERCHE : '+montant+' po pour qui blessera '+x.p.nom+' ('+x.T.court+'). Le commanditaire reste dans l\'ombre.');
  return null}
function primesApres(S,resultats){if(!S.primes||!S.primes.length)return;
  const reste=[];
  S.primes.forEach(pr=>{let fait=null;
    resultats.forEach(res=>{if(fait)return;(res.ev||[]).forEach(e=>{if(!fait&&e.vid===pr.cible&&['blesse','grave','mort'].includes(e.k)){const id=e.c===0?res.dom:res.ext;fait={T:S.teams[id],mort:e.k==='mort'||e.sev==='mort',ombres:(res.tactique&&res.tactique[e.c]==='ombres')||(res.tac0&&res.tac0[e.c]==='ombres'),j:e.j}}})});
    const P=S.teams[pr.par];
    if(fait){let gain=pr.montant;if(fait.mort){const sup=estH(P)?Math.min(Math.round(pr.montant/2),Math.max(0,P.or)):Math.round(pr.montant/2);if(estH(P))P.or-=sup;gain+=sup}if(fait.ombres)gain*=2;
      if(estH(fait.T))fait.T.or+=gain;annoncer(S,'Prime touchée : '+pr.nom+(fait.mort?' ne se relèvera pas':' sort sur une civière')+', et '+fait.T.court+' encaisse '+gain+' po'+(fait.ombres?' (la Guilde des Ombres double la mise)':'')+'.');
      if(estH(P)&&P!==fait.T)echo(G(S,P),'Votre prime sur '+pr.nom+' a été réclamée par '+fait.T.court+'.');return}
    if((S.jour||0)+1>=pr.fin||pr.saison!==S.saison||!trouverJ(S,pr.cible)){const r=Math.floor(pr.montant*(1-PRIME_FRAIS));if(estH(P))P.or+=r;if(estH(P))echo(G(S,P),'Personne n\'a eu la peau '+deNom(pr.nom)+' : votre prime vous revient, moins les frais ('+r+' po).');return}
    reste.push(pr)});
  S.primes=reste;
  /* l'ordinateur pose parfois des primes sur les vedettes des clubs humains */
  clubsIA(S).forEach(T=>{if(primeDe(S,T)||R()>.03)return;const H=humains(S);if(!H.length)return;const cible=pick(H).joueurs.filter(p=>!p.temp&&!p.mort).sort((a,b)=>puissance(b)-puissance(a))[0];if(cible&&!(S.primes||[]).some(y=>y.cible===cible.id))poserPrime(S,T,cible.id,pick([10,20]))})}
function resoudreVestiaire(S,v,M){
  const T=moiDe(S,M),g=G(S,T);const e=g.vest;if(!e)return null;
  const p=e.pid!=null?T.joueurs.find(x=>x.id===e.pid):null;
  if(e.pid!=null&&!p&&e.k!=='releve'){g.vest=null;return"L'affaire s'est réglée d'elle-même."}
  g.vest=null;
  if(p&&p.loc&&(e.k==='offre'||e.k==='entraineur'))return p.nom+' n\'est que prêté'+(p.sexe==='f'?'e':'')+' : l\'affaire en reste là.';
  switch(e.k){
    case'offre':{p.offreS=S.saison;
      if(v==='vendre'){const A=S.teams[e.de];if(!A)return null;T.joueurs=T.joueurs.filter(x=>x!==p);T.or+=e.prix;p.titulaire=false;arriver(p,e.prix);A.joueurs.push(p);return p.nom+' part pour '+A.court+'. +'+e.prix+' po dans la caisse.'}
      if(v==='prolonger'){p.sal=Math.round(p.sal*1.4);p.forme=clamp(p.forme+10,5,100);camar(p,3);return p.nom+' prolonge, ravi'+(p.sexe==='f'?'e':'')+' : '+p.sal+' po par match.'}
      if(R()<.5){p.forme=clamp(p.forme-10,5,100);camar(p,-5);return p.nom+' rêvait de partir. '+ieV(p,'Il','Elle')+' boude.'}
      return p.nom+' hausse les épaules : '+ieV(p,'il','elle')+' reste, et c\'est très bien comme ça.'}
    case'blesse':if(v==='oui'){p.douleur=p.blesse;p.blesse=0;p.forme=Math.min(p.forme,65);g.galva=true;return p.nom+' jouera. Le vestiaire est en feu (+3 % au prochain match).'}
      camar(p,-2);return p.nom+' râle, mais reste au chaud.';
    case'entraineur':{if(v!=='oui'){camar(p,2);return p.nom+' rempile, touché'+(p.sexe==='f'?'e':'')+' qu\'on compte encore sur '+ieV(p,'lui','elle')+'.'}
      T.joueurs=T.joueurs.filter(x=>x!==p);const s=nouveauStaff(e.role,e.niv);s.nom=p.nom;s.sal=0;s.ancien=true;T.staff[e.role]=s;T.staffAncien=S.saison;
      (S.retires=S.retires||[]).push({nom:p.nom,poste:p.poste,race:p.race,tete:p.tete,saisons:p.saisons||0,club:T.nom});
      return p.nom+' raccroche les crampons sous les applaudissements et devient '+ROLES[e.role].nom.toLowerCase()+' du club. Sans salaire cette saison : '+ieV(p,'il','elle')+' fait ça pour le maillot.'}
    case'formation':if(v==='oui'){if(!peutRecruter(S,T,e.p))return MSG_ATTENTE;e.p.titulaire=false;arriver(e.p,0);return e.p.nom+(recruter(S,T,e.p)==='attente'?' attend une place dans l\'effectif.':' rejoint le centre de formation. Les anciens lui ont déjà trouvé un surnom.')}return e.p.nom+' repart en promettant de revenir.';
    case'mentor':{const j=T.joueurs.find(x=>x.id===e.jid);if(v==='oui'&&j){j.mentore=8;j.mentorNom=p.nom;p.exige=8;return j.nom+' suit '+p.nom+' comme son ombre. Progrès ×1,5 pendant huit journées.'}
      camar(p,-2);return p.nom+' est un peu vexé'+(p.sexe==='f'?'e':'')+'.'}
    case'places':{const b=T.joueurs.find(x=>x.id===e.bid);if(!b)return null;
      if(v==='duel'){const ga=R()<puissance(p)/(puissance(p)+puissance(b))?p:b,pe=ga===p?b:p;ga.titulaire=true;pe.titulaire=false;ga.forme=clamp(ga.forme+5,5,100);pe.accepte=6;camar(pe,2);return ga.nom+' remporte le duel. '+pe.nom+' accepte le verdict et attendra son tour sans se plaindre.'}
      const ga=v==='a'?p:b,pe=v==='a'?b:p;ga.titulaire=true;pe.titulaire=false;camar(pe,-6);pe.forme=clamp(pe.forme-8,5,100);return ga.nom+' garde la place. '+pe.nom+' claque la porte du vestiaire.'}
    case'poste':p.posteDemande=true;if(v==='oui'){const de=p.poste;p.poste=e.vers;p.reapp=3;camar(p,4);return p.nom+' passe de '+de.toLowerCase()+' à '+e.vers.toLowerCase()+'. Trois matchs pour prendre ses marques.'}
      camar(p,-5);return p.nom+' encaisse le refus, sans sourire.';
    case'vengeance':if(v==='oui'){const A=S.teams[e.club],q=A&&A.joueurs.find(x=>x.id===e.cible);p.rancunes=noterRancune(p.rancunes,{id:e.cible,nom:q?q.nom:'?',club:A?A.court:'',s:S.saison,sev:'serment'},3);return p.nom+' attend le prochain match contre '+S.teams[e.club].court+' avec impatience. Rancune jurée.'} /* LABO (13/12) : le serment de vengeance est désormais une rancune, la plus tenace */
      camar(p,-4);return p.nom+' ravale sa colère. Pour l\'instant.';
    case'malpays':if(v==='oui'){p.conge=2;p.malpays=true;p.retourGonfle=true;return p.nom+' part deux journées. '+ieV(p,'Il','Elle')+' reviendra en pleine forme.'}
      p.malpays=true;if(p.h&&typeof p.h.r==='number')p.h.r=clamp(p.h.r-8,1,99);return p.nom+' reste, mais la tête ailleurs : '+ieV(p,'il','elle')+' sera plus irrégulier'+(p.sexe==='f'?'e':'')+'.';
    case'bookmaker':if(v==='denoncer'){T.or+=15;camar(p,-4);return 'La Ligue vous remercie : +15 po. '+p.nom+' n\'apprécie pas d\'avoir été soupçonné'+(p.sexe==='f'?'e':'')+'.'}
      camar(p,3);p.levePied=S.saison*100+S.jour+ri(0,2);g.bookie={j:S.jour+ri(2,4),nom:p.nom};return 'Vous n\'avez rien vu. '+p.nom+' vous en est reconnaissant'+(p.sexe==='f'?'e':'')+'… mais lèvera peut-être le pied un de ces soirs.';
    case'cygne':p.cygneQ=true;if(v==='oui'){p.cygne=true;return'Promis : '+p.nom+' sera titulaire au dernier match.'}return p.nom+' comprend. Un peu.';
    case'taverne':if(v==='suspendre'){p.conge=1;jVest(T).forEach(x=>{if(x!==p)camar(x,1)});return p.nom+' est suspendu'+(p.sexe==='f'?'e':'')+' un match. Le vestiaire apprécie la fermeté.'}
      camar(p,5);if(R()<.4)g.taverne={j:S.jour+ri(1,3),nom:p.nom};return p.nom+' vous doit une fière chandelle.';
    case'fantome':if(v==='oui'){g.fantome=e.nom;return'Le fantôme '+deNom(e.nom)+' jouera le prochain match. Frissons garantis.'}return e.nom+' repose en paix.';
    case'greve':{const J=jVest(T);
      if(v==='payer'){T.or-=e.prix;J.forEach(x=>{x.forme=clamp(x.forme+5,5,100)});return'Prime versée. Le vestiaire chante.'}
      if(v==='negocier'){if(R()<.5){T.or-=Math.ceil(e.prix/2);return'Accord trouvé à '+Math.ceil(e.prix/2)+' po. Tout le monde sauve la face.'}g.greve=true;return'Les négociations échouent : ils joueront sans entrain (−5 % sur ce match).'}
      J.forEach(x=>camar(x,-4));g.greve=true;return'Refus net. Les joueurs traînent les pieds (−5 % sur ce match), et l\'ambiance s\'en ressent.'}
    case'gloire':{if(v!=='oui')return e.p.nom+' salue et repart vers sa retraite.';if(!peutRecruter(S,T,e.p))return MSG_ATTENTE;
      T.or-=20;const q=e.p;q.retraite=true;arriver(q,20);return q.nom+(recruter(S,T,q)==='attente'?' attend une place dans l\'effectif, pour une dernière saison de légende.':' rejoint le club pour une dernière saison de légende.')}
    case'essais':return choisirEssai(S,T,e,v);
    case'releve':(g.releves=g.releves||[]).push(e.parent);if(v==='oui'){if(!peutRecruter(S,T,e.p))return MSG_ATTENTE;e.p.sal=1;e.p.titulaire=false;arriver(e.p,0);return e.p.nom+(recruter(S,T,e.p)==='attente'?' attend une place dans l\'effectif.':' rejoint le club, sous le regard ému des anciens.')}return'Le centre de formation est plein.';
  }
  return null;
}
/* LABO : après un match officiel, la maîtrise progresse, les schémas et états secrets se découvrent,
   et on perce peu à peu les formations adverses */
function apresStrat(S,res,eqDe){
  [res.dom,res.ext].forEach((id,k)=>{const T=eqDe(id);if(!T||!res.tac0)return;const st=stratDe(T),o=1-k;
    const sc=res.score[k],so=res.score[o],gain=sc>so?1.5:sc===so?1:.5;
    const t0=res.tac0[k],t1=res.tactique[k];
    const spe0=SPE_K.on?spePendantes(T).map(x=>x.c+x.t):[]; /* 21/12 : les styles à choisir avant ce match */
    const avant={};[t0,t1].forEach(t=>{avant[t]=palierDe(T,t)}); /* 21/12 (lisibilité) : les paliers affichés */const pc0={};['sol','contre','pressing','aerien','mur','equilibre'].forEach(c=>{pc0[c]=maitPct(T,c)}); /* 21/12 : paliers des variantes = maîtrise de la couleur */
    /* 21/12 : la maîtrise des plans (MAITRISE_K) : le coup d'envoi compte 1 match (plus en gagnant), la mi-temps 0,4 ; les autres plans s'oublient un peu à chaque match */
    const mt=res.mtT&&res.mtT[k];st.max=st.max||{};const niv0={};Object.keys(st.xp).forEach(t=>{if(!estVariante(t))niv0[t]=palierDe(T,t)});
    gagnerXp(st.xp,st.max,t0,mt&&mt!==t0?mt:null,sc>so?1:sc<so?-1:0);gagnerXpPlan(st.xpPlan||(st.xpPlan={}),st.xpPlanMax||(st.xpPlanMax={}),t0,mt&&mt!==t0?mt:null,sc>so?1:sc<so?-1:0); /* 21/12 : la maîtrise de chaque stratégie (paliers des styles) */
    const oublis=Object.keys(niv0).filter(t=>TACTIQUES[t]&&palierDe(T,t)<niv0[t]);
    const quand=(S.saison||1)*100+(S.jour||0);st.der=st.der||{};[t0,mt].forEach(t=>{if(t)st.der[t]=quand});
    const cart=res.st[k].jaunes+res.st[k].expuls;st.silence=cart?0:(st.silence||0)+1;
    majCapitaine(S,T,res,k); /* 21/12 : le capitaine */const autoF=majAutomatismes(S,T,res,k); /* 21/12 : les automatismes */majPm(T,res,k); /* 21/12 (E) : ce que chaque joueur connaît des plans */
    const nouveaux=[];
    [t0,t1].filter((t,i,L)=>SCHEMAS[t]&&L.indexOf(t)===i).concat(res.secrets[k]||[]).forEach(x=>{if(!st.carnet.includes(x)){st.carnet.push(x);nouveaux.push(x)}}); /* une signature entre dans l'album le jour où on la joue */
    const dec=[];
    [res.tac0[o],res.tactique[o]].forEach(t=>{if(!TACTIQUES[t]||!TACTIQUES[t].secret||st.carnet.includes(t)||st.vus.includes(t)||dec.includes(t))return;
      st.dec[t]=(st.dec[t]||0)+1;const nS=T.staff&&T.staff.strat?niv(T,'strat'):-1;if(st.dec[t]>=1||nS>=3){st.vus.push(t);dec.push(t)}/* une signature se dévoile dès qu'on l'a affrontée */});
    if((res.secrets[k]||[]).includes('sage'))T.joueurs.filter(p=>(p.age||25)<=21&&res.joueurs[k].some(j=>j.id===p.id)).forEach(p=>{if(R()<.5){const s=pick(STATS);if(p[s]<p.cap[s])p[s]++}});
    /* LABO : l'Académie fait grandir ses jeunes titulaires */
    /* (l'Académie ne fait plus progresser après le match : une signature agit sur le terrain) */
    /* l'ordinateur adopte la première signature qu'il découvre */
    if(!estH(T)&&(st.adopt||[]).length<placesSig(T)){const n=st.carnet.find(x=>SCHEMAS[x]&&!(st.adopt||[]).includes(x));if(n)adopter(T,n)} /* l'ordinateur remplit ses places libres */
    if(SPE_K.on&&!estH(T)&&spePendantes(T).length)speAutoClub(S,T); /* 21/12 : l'ordinateur choisit ses styles selon son effectif */
    if(!estH(T)||!S.teams.includes(T))return;
    const g=G(S,T);
    if(SPE_K.on)spePendantes(T).filter(x=>!spe0.includes(x.c+x.t)).forEach(x=>echo(g,'« '+TACTIQUES[x.c].nom+' » atteint le palier « '+MAIT_NOMS[x.t===1?1:3]+' » : '+(x.t===1?'il est prêt à évoluer':'il peut prendre sa seconde évolution')+'. Choisissez-la sur le plateau des plans.'));
    nouveaux.forEach(x=>{if(SCHEMAS[x])echo(g,'Découverte ! Vos titulaires ont formé « '+SCHEMAS[x].nom+' » ('+SCHEMAS[x].cond+'). La signature rejoint votre album : adoptez-la pour en faire le style de votre club.');
      else echo(g,'Découverte ! « '+ETATS_SECRETS[x].nom+' » ('+ETATS_SECRETS[x].cond+') : '+ETATS_SECRETS[x].effet+'. Il jouera tout seul, chaque fois que ce sera le cas.')});
    if(VARIANTES_K.on)Object.keys(pc0).forEach(c=>{if(pc0[c]<VARIANTES_K.seuil&&maitPct(T,c)>=VARIANTES_K.seuil){const V=Object.keys(FAMILLE_V).filter(k=>FAMILLE_V[k]===c).map(k=>TACTIQUES[k].nom);echo(g,'« '+TACTIQUES[c].nom+' » atteint le palier « Maîtrisée » : ses variantes s\'ouvrent ('+V.join(', ')+'), si votre composition les permet.')}}); /* 21/12 : les variantes */
    [t0,t1].filter((t,i,a)=>a.indexOf(t)===i).forEach(t=>{const n=palierDe(T,t);if(n>avant[t]){const nom=TACTIQUES[t].nom;
      echo(g,n===3?'« '+nom+' » : c\'est désormais votre signature ! '+(SIGNATURE[t]||'Vos joueurs le récitent les yeux fermés.')+' Un contre ne vous fera plus aussi mal.':'« '+nom+' » passe au palier « '+MAIT_NOMS[n]+' ». '+(estVariante(t)||!PALIER_OUVRE[n]?'':PALIER_OUVRE[n]+' ')+'Mieux maîtrisé, il encaisse mieux les contres, et vos contres avec lui font plus mal.')}});
    if(AUTO_BARNABUS&&autoF&&autoF.g1>autoF.g0&&autoF.g1>=2){const L=AUTO_GRP(autoF.g1);echo(g,L[(S.jour+(S.saison||1)*3)%L.length])} /* 21/12 (Juju) : le groupe de titulaires qui se connaissent tous grandit */
    oublis.forEach(t=>echo(g,'Faute d\'être joué, « '+TACTIQUES[t].nom+' » s\'oublie un peu : il redescend au palier « '+MAIT_NOMS[palierDe(T,t)]+' ».')); /* 21/12 : l'oubli progressif */
    dec.forEach(t=>echo(g,'Votre stratège a percé le secret de la formation adverse : « '+TACTIQUES[t].nom+' ». '+TACTIQUES[t].desc));
  });
}
/* des rumeurs courent sur les schémas que vous n'avez pas encore découverts */
/* ---------- LABO : les missions d'apprentissage ----------
   Pour un club neuf (g.missions existe) : trois petites choses à faire, quelques po chacune, versées après le match qui suit. Sans hasard. */
const MISSIONS=[
  {k:'kine',t:'Embaucher un kiné : les joueurs progressent mieux et récupèrent plus vite.',po:10,ok:(S,T)=>!!(T.staff&&T.staff.prep)},
  {k:'sponsor',t:'Signer un sponsor : il paie à chaque match, sans rien vous coûter.',po:10,ok:(S,T)=>!!G(S,T).sponsor},
  {k:'contre',t:'Gagner un match avec un plan de jeu qui bat celui de l\'adversaire (la roue des couleurs).',po:15,ok:()=>false}
];
const SERIE_FEU=3;
/* ---------- LABO : les défis du sponsor ----------
   Un club sous contrat reçoit un défi (choisi sans hasard), valable 4 matchs, avec une prime. Réussi ou expiré : un autre arrive. */
const DEFIS=[
  {k:'deux',t:'Gagner deux matchs de suite',prime:20,ok:(T,x)=>(T.serie||0)>=2},
  {k:'quatre',t:'Marquer 4 buts dans un match',prime:20,ok:(T,x)=>x.pour>=4},
  {k:'serre',t:'Gagner en encaissant un but au plus',prime:15,ok:(T,x)=>x.pour>x.contre&&x.contre<=1},
  {k:'maison',t:'Gagner à domicile',prime:12,ok:(T,x)=>x.dom&&x.pour>x.contre},
  {k:'large',t:'Gagner avec 3 buts d\'écart',prime:25,ok:(T,x)=>x.pour-x.contre>=3},
  {k:'invaincu',t:'Ne pas perdre pendant 3 matchs',prime:20,ok:(T,x,d)=>(d.inv||0)>=3}];
function nouveauDefi(S,T){const D=DEFIS[((S.saison||1)*7+(S.jour||0)*3+T.id*5)%DEFIS.length];return{k:D.k,fin:(S.jour||0)+4,inv:0}}
function defiSponsor(S,T,res,k){const g=G(S,T);if(!g||!g.sponsor||res.amical)return;if(!g.defi){g.defi=nouveauDefi(S,T);return}
  const d=g.defi,D=DEFIS.find(x=>x.k===d.k);if(!D){delete g.defi;return}
  const x={pour:res.score[k],contre:res.score[1-k],dom:k===0};d.inv=x.pour>=x.contre?(d.inv||0)+1:0;
  if(D.ok(T,x,d)){T.or+=D.prime;g.defisReussis=(g.defisReussis||0)+1;echo(g,'Défi du sponsor réussi : '+D.t.toLowerCase()+'. Prime : +'+D.prime+' po.');g.defi=Object.assign(nouveauDefi(S,T),{fin:(S.jour||0)+5});g.defiOk={t:D.t,prime:D.prime,j:S.jour};return}
  if((S.jour||0)+1>=d.fin)g.defi=Object.assign(nouveauDefi(S,T),{fin:(S.jour||0)+5})}
function missionsApres(S,T,res,moi,eux,k){defiSponsor(S,T,res,k);const g=G(S,T);if(!g||!g.missions||res.amical)return;
  const gagne=res.score[k]>res.score[1-k],contre=!!(moi&&eux&&batT(moi.tactique,eux.tactique));
  MISSIONS.forEach(m=>{if(g.missions[m.k])return;const ok=m.k==='contre'?gagne&&contre:m.ok(S,T);if(!ok)return;
    g.missions[m.k]=1;T.or+=m.po;echo(g,'Mission accomplie : '+m.t.split(' :')[0].replace(/\.$/,'')+'. +'+m.po+' po.'+(MISSIONS.every(x=>g.missions[x.k])?' Les trois missions sont faites : vous connaissez l\'essentiel !':''))})}
/* ---------- LABO : la rumeur de la veille ----------
   Une fois sur quatre environ, la gazette annonce qu'un joueur de grand talent se présentera au prochain marché, sans dire lequel (seulement son poste et son peuple).
   Il arrive au marché suivant, notes sûres (tout le monde l'a vu jouer). Tiré avec son propre hasard : les matchs ne changent pas. */
/* 18/12 : le marché (commun en ligue, complet en solo) est-il ouvert à ce moment-là ? */
function marcheOuvertA(S,jour){const j0=S.jour;S.jour=jour;try{return S.multi?(typeof fenetreMercato==='function'?!!fenetreMercato(S):true):fenetreSolo(S)!==null}finally{S.jour=j0}}
function rumeurMarche(S){
  if(S.rumeurP&&(S.phase==='saison'||S.phase==='inter')&&!marcheOuvertA(S,S.jour))return; /* 18/12 : marché fermé, le grand talent attend son mercato */
  if(S.rumeurP){const p=S.rumeurP;delete S.rumeurP;p.rumeur=true;
    if(S.phase==='saison'||S.phase==='inter'){
      if(S.multi){p.plancher=plancherDe(p);p.vuPar={};humains(S).forEach(T=>{const v={};STATS.forEach(k=>{v[k]=p[k]});v.m=marge(p);p.vuPar[T.id]=v})}
      else{p.vu={m:marge(p)};STATS.forEach(k=>{p.vu[k]=p[k]})}
      S.marche.unshift(p)}}
  if(S.fini||S.phase!=='saison'||S.jour>=S.calendrier.length-1)return;
  if(!marcheOuvertA(S,S.jour+1))return; /* 18/12 : la rumeur n'annonce que le prochain mercato ouvert */
  const R0=R;R=graine(((S.saison*977+S.jour*131+(S.nextId%1009))*7919)|0);
  try{if(R()<.25){const poste=wpick(POSTE_IDS,x=>DEMANDE[x]);
    const p=nouveauJoueur(S,pick(RACE_IDS),ri(6,9)+divDe(S).marche,{poste});S.rumeurP=p;
    const peuple=p.espece&&ESPECES[p.espece]?ESPECES[p.espece].nom:RACES[p.race].nom;
    const t='On murmure dans les tavernes qu\'un grand talent cherchera un club au prochain '+(S.multi?'mercato':'marché')+' : '+String(poste).toLowerCase()+', '+String(peuple).toLowerCase()+'. Gardez de quoi '+(S.multi?'miser':'signer')+' !';
    ligueNews(S,t);humains(S).forEach(T=>echo(G(S,T),'Rumeur : '+t))}}finally{R=R0}}
function rumeurs(S){humains(S).forEach(T=>{const st=stratDe(T);st.rum=st.rum||[];if(R()>=.3)return;
  const L=SCHEMA_IDS.concat(SECRET_IDS).filter(k=>!st.carnet.includes(k)&&!st.rum.includes(k)&&(SCHEMAS[k]||ETATS_SECRETS[k]).rumeur);if(!L.length)return;
  const k=pick(L);st.rum.push(k);echo(G(S,T),'Rumeur : '+(SCHEMAS[k]||ETATS_SECRETS[k]).rumeur)})}
/* les suites, après chaque match */
function suitesVestiaire(S,resultats,jour){
  const der=jour===S.calendrier.length-1;
  resultats.forEach(res=>[0,1].forEach(k=>{const T=S.teams[k===0?res.dom:res.ext];if(!estH(T))return;const g=G(S,T);const adv=k===0?res.ext:res.dom;
    if(g.fantome){g.vestEcho=[];echo(g,'Le fantôme de '+g.fantome+' a joué son dernier match, puis s\'est dissipé dans la brume.');g.fantome=null}else g.vestEcho=[];
    g.galva=false;g.greve=false;
    /* un des nôtres gravement touché : un serment de vengeance se prépare */
    const grave=res.ev.find(e=>(e.k==='grave'||e.k==='mort')&&e.c===1-k&&e.fid!=null);
    if(grave&&vestActif(S)&&R()<.5)g.vengeance={club:adv,cible:grave.fid,par:grave.j,victime:grave.v,mort:grave.k==='mort'};
    T.joueurs.forEach(p=>{
      if(p.dj===1)p.mS=(p.mS||0)+1;
      if(p.pacte&&p.dj===1&&res.score[k]>res.score[1-k]){T.or-=PACTE_PART;echo(g,p.nom+' prélève sa part du pacte : '+PACTE_PART+' po.')}
      if(p.douleur!=null){if(R()<.35){p.blesse=p.douleur+2;echo(g,'La blessure '+deNom(p.nom)+' s\'est aggravée : '+pl(p.blesse,'match','matchs')+' d\'absence.')}else echo(g,p.nom+' a tenu bon malgré la douleur.');delete p.douleur}
      if(p.exige>0){if(p.dj===0){camar(p,-3);echo(g,p.nom+' a passé le match sur le banc : le mentor fait la tête.')}p.exige--}
      if(p.mentore>0)p.mentore--;if(p.reapp>0)p.reapp--;if(p.apprend>0&&!p.enStage)p.apprend--; /* 17/12 : la reconversion s'apprend en jouant les matchs suivants */if(p.accepte>0)p.accepte--;
      if(p.cygne&&der){if(p.dj===1){p.cygneOk=true;echo(g,p.nom+' a joué son dernier match. Ovation debout.')}else{camar(p,-10);echo(g,p.nom+' n\'a pas eu son dernier match. Promesse non tenue.')}delete p.cygne}
    })}));
}
/* Labo 10/10 (tour 2) : LE PRÉSIDENT S'IMPATIENTE. L'argent qui dort ne sert à rien : au-delà de PRESIDENT.seuil po en caisse,
   journée après journée sans rien dépenser, le président s'impatiente (avertissement à la 2e journée), puis à la 4e investit lui-même le surplus
   (jamais le coussin de PRESIDENT.garde po) :
   - d'abord, il remplace un membre de l'encadrement par un meilleur candidat (préparateur, puis stratège, puis chineur) ;
   - en solo, il signe sur le marché le joueur qui renforce le plus un poste (au moins +PRESIDENT.gain à la note du poste), s'il reste une place dans l'effectif ;
   - sinon (ou en ligue, où le marché passe par les enchères), il agrandit le stade (le niveau le moins cher qu'il peut payer).
   Rien à apprendre : c'est un événement, raconté dans les nouvelles du club. Un club qui dépense son argent ne le croise jamais.
   (G(S,T).presNon = true : le président laisse la caisse tranquille ; réglage possible pour l'interface.) */
const PRESIDENT={seuil:350,garde:200,avertir:2,agir:4,gain:4,coachMax:1,coachGain:3}; /* coachMax : signatures par saison pour un club confié au coach automatique */
function presidentUnAchat(S,T,g){
  const budget=T.or-PRESIDENT.garde;let fait=null;
  {const C=S.multi?g.candidats:S.candidats;if(C)for(const r of ['prep','strat','chin']){const cur=T.staff&&T.staff[r];const c=(C[r]||[]).filter(x=>x.niv>(cur?cur.niv:-1)&&x.niv>=1&&x.prime<=budget).sort((a,b)=>b.niv-a.niv)[0];
    if(c){const avant=T.or;T.or-=c.prime;T.staff=T.staff||{};T.staff[r]=c;C[r]=C[r].filter(x=>x!==c);if(r==='chin'&&!S.multi)S.marche=nouveauMarche(S);
      fait='il a engagé lui-même '+c.nom+', '+ROLES[r].nom.toLowerCase()+' '+NIV[c.niv].toLowerCase()+(cur?' (à la place '+deNom(cur.nom)+')':'')+' pour '+c.prime+' po';break}}}
  /* Labo 10/10 (t5) : un club confié au coach automatique (débutant qui ne touche à rien) laisse le président signer seul */
  const coachPres=!g.presAuto&&!S.multi&&!S.enLigue&&S.coachAuto,presAuto=g.presAuto||(coachPres&&!(g.presSign&&g.presSign.s===S.saison&&g.presSign.n>=PRESIDENT.coachMax));
  if(!fait&&!S.multi&&(presAuto||!g.presRefus)){const vivants=T.joueurs.filter(p=>!p.mort&&!p.temp);
    const best=(S.marche||[]).filter(p=>!p.leg&&!p.mythe&&!p.pret).map(p=>{const prix=prixMarche(S,p);const pire=vivants.filter(q=>q.poste===p.poste).sort((a,b)=>notePoste(a)-notePoste(b))[0];return{p,prix,gain:notePoste(p)-(pire?notePoste(pire):40)}})
      .filter(x=>x.prix>0&&x.prix<=budget&&x.gain>=PRESIDENT.gain+(coachPres?PRESIDENT.coachGain:0)&&!effectifPlein(T,x.p)&&peutRecruter(S,T,x.p)).sort((a,b)=>b.gain-a.gain||a.prix-b.prix)[0];
    /* Labo 10/10 (tour 3) : par défaut, le président PROPOSE la recrue (le joueur garde la main : bouton « D'accord » dans l'onglet Match) ; g.presAuto : il signe seul */
    if(best&&!presAuto){const p=best.p;g.presProp={s:S.saison,j:S.jour,id:p.id,nom:p.nom,poste:p.poste,prix:best.prix,gain:Math.round(best.gain)};return'PROP'}
    if(best){const p=best.p;T.or-=best.prix;g.depense=(g.depense||0)+best.prix;['vu','coeur','flou','demande','club','libre','promesse','pepite'].forEach(k=>delete p[k]);p.titulaire=false;p.sal=salaire(p);S.marche=S.marche.filter(x=>x!==p);arriver(p,best.prix);recruter(S,T,p);
      if(coachPres){if(!g.presSign||g.presSign.s!==S.saison)g.presSign={s:S.saison,n:0};g.presSign.n++}
      fait='il a signé lui-même '+p.nom+' ('+p.poste.toLowerCase()+', '+best.prix+' po)'}}
  if(!fait){const k=STADE_IDS.map(k=>({k,c:STADE[k].cout[nivStade(T,k)]})).filter(x=>x.c&&x.c<=budget).sort((a,b)=>a.c-b.c)[0];
    if(k){const avant=T.or;if(!ameliorerStade(S,k.k,T)){fait='il a lancé lui-même les travaux ('+STADE[k.k].nom.toLowerCase()+' : « '+STADE[k.k].niv[nivStade(T,k.k)]+' », '+k.c+' po)'}}}
  return fait}
function presidentInvestit(S,T){if(!S||!T||S.phase!=='saison'||S.fini||!estH(T)||S.enLigue)return null;const g=G(S,T);if(!g||g.presNon||(S.jour||0)<1)return null;
  /* la patience du président : chaque journée passée au-dessus du seuil sans dépenser la compte ; dépenser (la caisse baisse) la remet à zéro */
  const dep=g.presDep;delete g.presDep;g.presVu=T.or;
  if(g.presProp){delete g.presProp;if(!dep)g.presRefus=true} /* une proposition restée sans réponse : la prochaine fois, il ira au stade */
  if(T.or<=PRESIDENT.seuil||huissiers(S,T)||dep){g.presN=0;return null}
  g.presN=(g.presN||0)+1;
  if(g.presN===PRESIDENT.avertir){const t='Le président s\'impatiente : « '+T.or+' po qui dorment dans les caisses ! Si rien ne bouge d\'ici '+(PRESIDENT.agir-PRESIDENT.avertir)+' journées, j\'investirai moi-même'+(g.presAuto||S.multi?'':' (encadrement ou stade ; pour une recrue, je vous demanderai votre accord)')+'. »';g.presAvert={s:S.saison,j:S.jour,t};echo(g,t);return null}
  if(g.presN<PRESIDENT.agir)return null;
  const faits=[];const avant0=T.or;
  let prop=false;
  for(let tour=0;tour<3&&T.or>PRESIDENT.seuil;tour++){const f=presidentUnAchat(S,T,g);if(!f)break;if(f==='PROP'){prop=true;break}faits.push(f)}
  const fait=faits.length?'Le président en avait assez de voir dormir '+avant0+' po dans les caisses : '+faits.join(' ; ')+'. « Un club, ça se construit ! »':null;
  if(fait){g.presVu=T.or;g.president={s:S.saison,j:S.jour,t:fait};echo(g,fait)}
  if(prop){const x=g.presProp;echo(g,'Le président a repéré '+x.nom+' ('+x.poste.toLowerCase()+', +'+x.gain+' au poste) au marché, pour '+x.prix+' po. « Un mot de vous et je signe ! » (onglet Match, « Cette semaine »)')}
  if(fait||prop){g.presN=prop?PRESIDENT.avertir:0;if(fait)delete g.presRefus}
  return fait}
/* les congés et les stages d'une semaine s'achèvent (journée de coupe comprise : un stage pendant une journée blanche ne fait manquer aucun match) */
function retoursConge(S,T){const g=G(S,T);T.joueurs.forEach(p=>{if(p.conge>0){p.conge--;if(!p.conge&&p.enStage){delete p.enStage;echo(g,p.nom+' est rentré'+(p.sexe==='f'?'e':'')+' de stage.')}if(!p.conge&&p.retourGonfle){delete p.retourGonfle;p.forme=100;camar(p,5);echo(g,p.nom+' est de retour, regonflé'+(p.sexe==='f'?'e':'')+' à bloc.')}}})}
function journeeVestiaire(S,T){
  const g=G(S,T);retoursConge(S,T);
  if(g.taverne&&S.jour>=g.taverne.j){T.or-=15;T.pop=clamp(T.pop-4,5,100);echo(g,'La gazette a eu vent de l\'affaire '+g.taverne.nom+' à la Chope Fendue : amende de 15 po.');g.taverne=null}
  /* le contrôle de la Ligue : les clubs qui arrosent trop souvent l'arbitre */
  if(happActif(S)&&S.jour>0&&g.choix&&!(g.controleJ!=null&&g.controleS===S.saison&&S.jour-g.controleJ<4)){const L=(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id)).slice(-5);
    const pots=L.filter(h=>h.o[h.d===T.id?0:1].p).length;
    if(pots>=3&&R()<.35){g.controleJ=S.jour;g.controleS=S.saison;T.or-=25;const vis=jVest(T).filter(dispo);const p=vis.length?pick(vis):null;if(p)p.conge=1;
      echo(g,'Contrôle de la Ligue ! Trop de pots-de-vin ces dernières semaines : amende de 25 po'+(p?', et '+p.nom+' est suspendu'+(p.sexe==='f'?'e':'')+' un match pour l\'exemple':'')+'.')}}
  if(g.bookie&&S.jour>=g.bookie.j){if(R()<.4){T.or-=20;T.pop=clamp(T.pop-6,5,100);echo(g,'Scandale ! La gazette révèle l\'affaire '+g.bookie.nom+' et Snikkit. Amende de 20 po, et le public gronde.')}else{T.or+=10;echo(g,'Une enveloppe anonyme arrive au club : 10 po, « avec les compliments de Snikkit ». L\'affaire '+g.bookie.nom+' est enterrée.')}g.bookie=null}
}
/* LABO (15/12) : les poids des grands rebondissements en essai. Avant : mécène, marchand d'armes et guérisseur faisaient 98 % des tirages,
   les autres demandaient un effectif incomplet ou un club en détresse. Désormais l'effectif complet n'empêche plus rien (la recrue va dans la place en attente,
   le mercenaire ne reste qu'un match), et les poids sont rapprochés. */
const EVTS_ESSAI={
  veteran:(d,S,T)=>.7+d*.3,
  mercenaire:(d,S,T)=>.6+d*.4,
  collecte:(d,S,T)=>d>=1?1.2+d*.5:rangDe(S,T.id)>S.teams.length/2?.45:.15,
  guerisseur:(d,S,T)=>T.joueurs.some(p=>p.blesse>0)?.8+d*.3:0,
  transfuge:(d,S,M)=>clubsIA(S).length?.6+d*.4:0,
  mecene:d=>.45+d*.3,
  armes:d=>.4+d*.25,
  banquier:(d,S,T)=>0};
function tirerEvenement(S,M){
  const T=moiDe(S,M),g=G(S,T);
  if(g.evt&&g.evt.perso)return; /* un happening du créateur attend sa réponse : il ne s'efface pas */
  g.evt=null;const d=detresse(S,T);
  if(R()>(.22+d*.14)){if((S.phase==='saison')&&(S.jour||0)>=1)g.evt=tirerPetit(S,T,g);return} /* LABO (13/12) : sinon, un petit événement de la journée */
  const ids=Object.keys(EVTS);const der=g.evtDer||{},jj=S.jour||0;
  const poids=ids.map(k=>{let w=Math.max(0,EVTS_ESSAI[k]?EVTS_ESSAI[k](d,S,T):EVTS[k].poids(d,S,T));if((der[k]!==undefined)&&jj-der[k]<4&&der[k]<=jj)w=0;return w}); /* LABO (15/12) : plus de variété, chacun espacé de 4 journées */
  if(!poids.some(x=>x>0))return;
  const k=wpick(ids,(x,i)=>poids[i]);const e=EVTS[k].cree(S,T);if(!e)return;
  g.evt=Object.assign({k,titre:EVTS[k].titre},e);(g.evtDer=g.evtDer||{})[k]=S.jour||0;
}
/* ================= LABO (13/12, lot 6) : les petits événements de la journée =================
   Une petite décision à deux options à chaque journée (si aucun autre rebondissement ne tombe), tirée d'une grande réserve,
   sans repasser les mêmes trop souvent. Effets modestes : quelques po, un peu de forme, de camaraderie ou de ferveur. */
const PETITS=[
 {id:'noel',titre:'Le Père Gourdin passe au vestiaire',t:(p,T)=>'Un vieux bonhomme à barbe blanche, gourdin sur l\'épaule, frappe au vestiaire avec une hotte pleine. Il propose '+aNom(p.nom)+' de tirer un cadeau, ou de lui offrir une chope.',oui:'Tirer un cadeau',non:'Lui offrir une chope (1 po)',o:(S,T,p)=>{if(R()<.7){pForme(p,8);camar(p,2);return p.nom+' déballe des chaussettes en laine de troll : +8 de forme, et tout le vestiaire rit (+camaraderie).'}pForme(p,-3);return'Un morceau de charbon. '+p.nom+' boude un peu (−3 de forme).'},n:(S,T,p)=>{if(T.or>=1)T.or-=1;pPop(T,1);pVest(T).forEach(q=>camar(q,1));return'Le Père Gourdin lève sa chope à votre club. Le public apprécie (+1 de ferveur, −1 po, +camaraderie).'}},
 {id:'interview',titre:'Une interview pour L\'Écho du Gourdin',t:(p,T)=>'Un journaliste veut une interview '+deNom(p.nom)+'. Ça plaît au public, mais ça fatigue.',oui:'Accepter',non:'Refuser',o:(S,T,p)=>{pPop(T,2);pForme(p,-5);return'Le public adore. '+p.nom+' a parlé deux heures (−5 de forme, +2 de ferveur).'},n:(S,T,p)=>'Le journaliste repart bredouille. La gazette vous trouve un peu fermés.'},
 {id:'potion',titre:'Le sorcier ambulant',t:(p,T)=>'Un sorcier propose une potion « revigorante » pour '+p.nom+', 6 po.',oui:'Acheter (6 po)',non:'Le chasser',o:(S,T,p)=>{if(T.or<6)return'Pas assez d\'or.';T.or-=6;if(R()<.75){pForme(p,12);return'Ça pétille, ça marche : +12 de forme pour '+p.nom+'.'}pForme(p,-4);return'La potion avait un goût de chaussette. '+p.nom+' a vomi (−4 de forme).'},n:()=>'Le sorcier maudit votre club en partant. Personne n\'y croit. Presque.'},
 {id:'augmentation',titre:'Une demande d\'augmentation',t:(p,T)=>p.nom+' estime mériter 1 po de plus par match.',oui:'Accepter (+1 po par match)',non:'Refuser',o:(S,T,p)=>{p.sal=(p.sal||1)+1;camar(p,4);return p.nom+' est ravi'+(p.sexe==='f'?'e':'')+'. Salaire : '+p.sal+' po par match.'},n:(S,T,p)=>{camar(p,-3);return p.nom+' fait la tête (camaraderie en baisse).'}},
 {id:'fete',titre:'La fête au village',t:()=>'Les joueurs veulent aller à la fête au village la veille du match.',oui:'Les laisser y aller',non:'Couvre-feu !',o:(S,T)=>{pVest(T).forEach(p=>{camar(p,2);pForme(p,-3)});return'Grosse ambiance, petits yeux : +camaraderie, −3 de forme pour tous.'},n:(S,T)=>{pVest(T).forEach(p=>camar(p,-1));return'Couvre-feu respecté, en râlant.'}},
 {id:'enfants',titre:'Les enfants de l\'école',t:()=>'L\'école du village demande une séance de dédicaces.',oui:'Avec plaisir',non:'Pas le temps',o:(S,T)=>{pPop(T,3);return'Des dessins de vos joueurs sont accrochés partout : +3 de ferveur.'},n:(S,T)=>{pPop(T,-1);return'Les enfants sont déçus. Leurs parents aussi.'}},
 {id:'chope',titre:'La brasserie offre une tournée',t:()=>'La brasserie locale offre une tournée générale, en échange d\'une photo.',oui:'Trinquer',non:'Eau plate pour tout le monde',o:(S,T)=>{T.or+=4;pVest(T).forEach(p=>pForme(p,-2));return'+4 po pour la photo, −2 de forme pour tout le monde.'},n:()=>'Le brasseur range ses chopes, vexé.'},
 {id:'chien',titre:'Un chien sur le terrain',t:()=>'Un chien errant s\'est installé au vestiaire. Les joueurs l\'adorent.',oui:'L\'adopter comme mascotte',non:'Le confier au refuge',o:(S,T)=>{pVest(T).forEach(p=>camar(p,2));pPop(T,1);return'Il s\'appelle Gourdin. Le vestiaire est ravi.'},n:()=>'Le refuge le récupère. Le vestiaire est un peu triste.'},
 {id:'peintre',titre:'Un peintre de portraits',t:(p)=>'Un peintre veut faire le portrait '+deNom(p.nom)+' pour la taverne, 5 po.',oui:'Commander (5 po)',non:'Non merci',o:(S,T,p)=>{if(T.or<5)return'Pas assez d\'or.';T.or-=5;pPop(T,2);camar(p,3);return'Le portrait trône au-dessus du comptoir. +2 de ferveur.'},n:()=>'Le peintre part peindre des vaches.'},
 {id:'pluie',titre:'Le terrain est inondé',t:()=>'Il a plu toute la nuit : le terrain d\'entraînement est un marécage.',oui:'S\'entraîner quand même',non:'Séance de vidéo à la taverne',o:(S,T)=>{pVest(T).forEach(p=>pForme(p,-4));return'Boue jusqu\'aux genoux : −4 de forme pour tous, mais des joueurs endurcis.'},n:(S,T)=>{pVest(T).forEach(p=>pForme(p,3));return'On regarde les matchs des autres en mangeant des saucisses : +3 de forme.'}},
 {id:'superstition',titre:'Une superstition',t:(p)=>p.nom+' refuse de jouer sans ses chaussettes porte-bonheur, introuvables.',oui:'Fouiller tout le stade',non:'Lui en acheter d\'autres (2 po)',o:(S,T,p)=>{if(R()<.6){camar(p,3);return'Retrouvées dans la marmite du cuisinier. '+p.nom+' est rassuré'+(p.sexe==='f'?'e':'')+'.'}pForme(p,-3);return'Rien. '+p.nom+' a mal dormi (−3 de forme).'},n:(S,T,p)=>{T.or-=2;return'Nouvelles chaussettes. '+p.nom+' n\'y croit qu\'à moitié.'}},
 {id:'rival',titre:'La provocation',t:()=>'Le prochain adversaire a collé une affiche moqueuse sur votre porte.',oui:'Répondre par une affiche',non:'Ignorer',o:(S,T)=>{pVest(T).forEach(p=>camar(p,2));return'Votre affiche est plus drôle. Le vestiaire est remonté.'},n:()=>'Vous restez dignes. Le vestiaire bouillonne en silence.'},
 {id:'vieux',titre:'Un ancien du club',t:()=>'Un vieux joueur du club propose de donner des conseils gratuitement.',oui:'L\'écouter',non:'Poliment décliner',o:(S,T)=>{const j=pVest(T).filter(p=>p.age<=23);j.forEach(p=>camar(p,2));return j.length?'Les jeunes boivent ses paroles.':'Personne d\'assez jeune pour l\'écouter. Il raconte quand même.'},n:()=>'Il repart en grommelant que « de son temps… ».'},
 {id:'marchand',titre:'Le marchand de saucisses',t:()=>'Le marchand de saucisses veut s\'installer devant le stade et vous verser 1 po par match.',oui:'Accepter',non:'Refuser (l\'odeur…)',o:(S,T)=>{T.or+=5;return'+5 po d\'avance. Le stade sent la saucisse grillée.'},n:()=>'Le stade sent toujours la sueur. C\'est déjà ça.'},
 {id:'barde',titre:'Un barde compose une chanson',t:(p)=>'Un barde veut écrire une chanson sur '+p.nom+'.',oui:'Avec joie',non:'Surtout pas',o:(S,T,p)=>{pPop(T,2);camar(p,2);return'La chanson est affreuse mais tout le monde la chante. +2 de ferveur.'},n:(S,T,p)=>'Le barde écrit quand même une chanson. Sur votre avarice.'},
 {id:'cuisinier',titre:'Le cuisinier démissionne',t:()=>'Le cuisinier du club menace de partir si on ne lui achète pas un nouveau chaudron (4 po).',oui:'Acheter le chaudron',non:'Le laisser partir',o:(S,T)=>{if(T.or<4)return'Pas assez d\'or.';T.or-=4;pVest(T).forEach(p=>pForme(p,2));return'Ragoût de compétition : +2 de forme pour tous.'},n:(S,T)=>{pVest(T).forEach(p=>pForme(p,-2));return'Ce soir, c\'est pain sec : −2 de forme pour tous.'}},
 {id:'farce',titre:'Une farce au vestiaire',t:(p)=>p.nom+' a rempli les bottes de l\'équipe de crapauds.',oui:'En rire',non:'Le punir',o:(S,T,p)=>{pVest(T).forEach(q=>camar(q,1));return'Fou rire général. Les crapauds sont adoptés.'},n:(S,T,p)=>{camar(p,-4);return p.nom+' nettoie les bottes pendant une semaine. Il ne rit plus.'}},
 {id:'statue',titre:'Une statue au village',t:()=>'Le maire propose une statue de votre plus grand joueur, si le club paie la moitié (8 po).',oui:'Payer (8 po)',non:'Trop cher',o:(S,T)=>{if(T.or<8)return'Pas assez d\'or.';T.or-=8;pPop(T,4);return'La statue ressemble vaguement à quelqu\'un. +4 de ferveur.'},n:()=>'Le maire érige une statue de son cheval.'},
 {id:'espion',titre:'Un espion dans les tribunes',t:()=>'Un inconnu prend des notes à chaque entraînement.',oui:'Le chasser',non:'Lui montrer un faux entraînement',o:()=>'L\'espion détale. On ne saura jamais pour qui il travaillait.',n:(S,T)=>{pVest(T).forEach(p=>pForme(p,-1));return'Vous avez répété un plan absurde pendant une heure. Il y a cru, vous êtes épuisés.'}},
 {id:'mariage',titre:'Un mariage',t:(p)=>p.nom+' se marie ! Tout le vestiaire est invité.',oui:'Tout le monde y va',non:'Une délégation seulement',o:(S,T,p)=>{pVest(T).forEach(q=>{camar(q,3);pForme(q,-3)});return'Fête mémorable : camaraderie au sommet, jambes en coton (−3 de forme).'},n:(S,T,p)=>{camar(p,1);return'Une jolie délégation, un joli cadeau.'}},
 {id:'masseur',titre:'Un masseur de passage',t:()=>'Un masseur réputé passe en ville : 6 po la séance pour toute l\'équipe.',oui:'Réserver (6 po)',non:'Pas besoin',o:(S,T)=>{if(T.or<6)return'Pas assez d\'or.';T.or-=6;pVest(T).forEach(p=>pForme(p,6));return'Des muscles tout neufs : +6 de forme pour tous.'},n:()=>'Le masseur part dans le club d\'en face.'},
 {id:'pari',titre:'Le pari du vestiaire',t:(p)=>p.nom+' a parié avec tout le vestiaire qu\'il marquerait au prochain match. Il vous demande de miser une chope avec lui.',oui:'Miser une chope',non:'Laisser tomber',o:(S,T,p)=>{camar(p,2);return'Pari tenu. '+p.nom+' est motivé'+(p.sexe==='f'?'e':'')+'.'},n:()=>'Pas de pari. Le vestiaire vous trouve frileux.'},
 {id:'manif',titre:'Les supporters manifestent',t:()=>'Les supporters réclament un meilleur jeu, pancartes à l\'appui.',oui:'Les recevoir',non:'Fermer les grilles',o:(S,T)=>{pPop(T,2);return'Une heure de discussion, beaucoup de bière : +2 de ferveur.'},n:(S,T)=>{pPop(T,-2);return'Les pancartes restent dehors. −2 de ferveur.'}},
 {id:'tresor',titre:'Une trouvaille sous la pelouse',t:()=>'En creusant, le jardinier a trouvé un coffre. Le maire le réclame.',oui:'Le garder',non:'Le rendre au maire',o:(S,T)=>{const n=ri(3,10);T.or+=n;pPop(T,-1);return'+'+n+' po. Le maire ne vous parle plus.'},n:(S,T)=>{pPop(T,2);return'Le maire vous remercie publiquement. +2 de ferveur.'}},
 {id:'nouvellebague',titre:'Le nouveau ballon',t:()=>'Un artisan propose un ballon cousu main, plus rapide, pour 5 po.',oui:'L\'acheter',non:'Le vieux fera l\'affaire',o:(S,T)=>{if(T.or<5)return'Pas assez d\'or.';T.or-=5;pVest(T).forEach(p=>camar(p,1));return'Il rebondit comme une grenouille. Les joueurs adorent.'},n:()=>'Le vieux ballon, recousu pour la 14e fois, tient bon.'},
 {id:'insomnie',titre:'Une nuit blanche',t:(p)=>p.nom+' n\'a pas dormi de la nuit : un hibou sous la fenêtre.',oui:'Lui donner sa journée',non:'Entraînement normal',o:(S,T,p)=>{pForme(p,6);return p.nom+' fait la sieste. +6 de forme.'},n:(S,T,p)=>{pForme(p,-5);return p.nom+' s\'endort pendant les exercices (−5 de forme).'}},
 {id:'guerisseuse',titre:'La guérisseuse du village',t:()=>'La guérisseuse propose de passer voir l\'équipe, contre un panier d\'œufs (2 po).',oui:'Payer les œufs',non:'Non merci',o:(S,T)=>{T.or-=2;pVest(T).filter(p=>p.forme<70).forEach(p=>pForme(p,5));return'Ses tisanes font du bien aux plus fatigués (+5 de forme).'},n:()=>'Elle hausse les épaules et repart avec ses œufs.'},
 {id:'cheval',titre:'Le cheval du président',t:()=>'Le cheval du président s\'est échappé sur le terrain pendant l\'entraînement.',oui:'Le rattraper avec l\'équipe',non:'Attendre qu\'il parte',o:(S,T)=>{pVest(T).forEach(p=>camar(p,1));pPop(T,1);return'Une heure de course-poursuite. Meilleur entraînement de la saison.'},n:()=>'Le cheval a mangé la moitié de la pelouse.'},
 {id:'concurrent',titre:'Une offre de match amical',t:()=>'Un club de village propose un match amical contre 5 po.',oui:'Accepter',non:'Garder les forces',o:(S,T)=>{T.or+=5;pVest(T).forEach(p=>pForme(p,-3));return'+5 po, et une victoire 14-0 qui ne compte pour rien. −3 de forme.'},n:()=>'Vous gardez vos jambes pour les vrais matchs.'},
 {id:'chanson',titre:'L\'hymne du club',t:()=>'Les supporters veulent un nouvel hymne. Vous pouvez choisir.',oui:'Un hymne guerrier',non:'Une ballade émouvante',o:(S,T)=>{pPop(T,1);return'« Cognez, cognez ! » résonne dans tout le stade.'},n:(S,T)=>{pPop(T,1);return'Les supporters pleurent à chaque refrain. Ils adorent.'}},
 {id:'regime',titre:'Le régime du préparateur',t:()=>'Le préparateur veut imposer un régime sans gâteau à toute l\'équipe.',oui:'Valider le régime',non:'Gâteau pour tous !',o:(S,T)=>{pVest(T).forEach(p=>{pForme(p,2);camar(p,-1)});return'+2 de forme, mais des mines renfrognées.'},n:(S,T)=>{pVest(T).forEach(p=>camar(p,2));return'Fête du gâteau. Le préparateur boude.'}},
 {id:'portefaix',titre:'Le porteur d\'eau',t:()=>'Un gamin du village veut porter les gourdes, gratuitement, pour voir les matchs.',oui:'L\'engager',non:'Pas de place',o:(S,T)=>{pPop(T,1);return'Il court plus vite que vos coureurs. +1 de ferveur.'},n:()=>'Le gamin regarde par-dessus la palissade.'},
 {id:'brouillard',titre:'Le brouillard',t:()=>'Un brouillard épais tombe sur l\'entraînement.',oui:'Travailler les passes à l\'aveugle',non:'Annuler',o:(S,T)=>{pVest(T).forEach(p=>camar(p,1));return'On s\'appelle, on se trouve, on rigole : le vestiaire se soude.'},n:(S,T)=>{pVest(T).forEach(p=>pForme(p,2));return'Repos forcé : +2 de forme.'}},
 {id:'tatouage',titre:'Le tatouage',t:(p)=>p.nom+' veut se faire tatouer l\'écusson du club sur le front.',oui:'Bravo !',non:'Peut-être sur le bras ?',o:(S,T,p)=>{camar(p,3);pPop(T,1);return'Le front '+deNom(p.nom)+' fait la une. +1 de ferveur.'},n:(S,T,p)=>'Sur le bras, finalement. C\'est raté, mais c\'est plus discret.'},
 {id:'loterie',titre:'La loterie du village',t:()=>'Un billet de loterie pour 2 po. Le gros lot : 20 po.',oui:'Tenter sa chance',non:'Garder ses sous',o:(S,T)=>{T.or-=2;if(R()<.1){T.or+=20;return'GAGNÉ ! +20 po. Le vestiaire n\'en revient pas.'}return'Perdu. Le billet sert de marque-page.'},n:()=>'Vous gardez vos 2 po. Sage.'},
 {id:'conflit',titre:'Une dispute au vestiaire',t:(p,T,q)=>p.nom+' et '+(q?q.nom:'un coéquipier')+' se disputent la meilleure place au vestiaire.',oui:'Trancher pour '+'le plus ancien',non:'Les laisser régler ça',o:(S,T,p)=>{camar(p,-2);return'Décision prise. Il y a un vexé.'},n:(S,T,p)=>{if(R()<.5){camar(p,3);return'Ils ont fini par en rire autour d\'une chope.'}camar(p,-3);return'Ça a fini en bagarre de polochons. Ambiance tendue.'}},
 {id:'collection',titre:'Les cartes à collectionner',t:()=>'Un imprimeur veut faire des cartes à collectionner de vos joueurs. Il vous verse 6 po.',oui:'Signer',non:'Refuser',o:(S,T)=>{T.or+=6;pPop(T,1);return'+6 po. Les gamins s\'échangent déjà vos joueurs.'},n:()=>'Vos joueurs resteront rares. Et inconnus.'},
 {id:'nuit',titre:'La nuit avant le match',t:()=>'La veille du match, le vestiaire veut veiller pour se motiver.',oui:'Veillée de motivation',non:'Tout le monde au lit',o:(S,T)=>{pVest(T).forEach(p=>{camar(p,2);pForme(p,-2)});return'Chants guerriers jusqu\'à minuit. Motivés, un peu fatigués.'},n:(S,T)=>{pVest(T).forEach(p=>pForme(p,2));return'Une vraie nuit de sommeil : +2 de forme.'}},
 {id:'peinture',titre:'La peinture des tribunes',t:()=>'Les tribunes s\'écaillent. Les repeindre aux couleurs du club coûte 6 po.',oui:'Repeindre (6 po)',non:'Plus tard',o:(S,T)=>{if(T.or<6)return'Pas assez d\'or.';T.or-=6;pPop(T,3);return'Le stade brille. +3 de ferveur.'},n:()=>'Une écaille tombe sur la tête du président.'},
 {id:'admirateur',titre:'Un admirateur secret',t:(p)=>'Des lettres d\'amour arrivent chaque jour pour '+p.nom+'.',oui:'Les lui transmettre',non:'Les garder au secret',o:(S,T,p)=>{camar(p,2);pForme(p,2);return p.nom+' rougit et vole sur le terrain : +2 de forme.'},n:()=>'Le secrétaire du club les lit à voix haute. Tout le monde rit, sauf vous.'},
 {id:'orage',titre:'L\'orage',t:()=>'La foudre est tombée sur la buvette du stade.',oui:'Réparer tout de suite (5 po)',non:'Fermer la buvette un temps',o:(S,T)=>{if(T.or<5)return'Pas assez d\'or.';T.or-=5;return'La buvette rouvre, plus belle qu\'avant.'},n:(S,T)=>{pPop(T,-2);return'Pas de bière au prochain match : −2 de ferveur.'}},
 {id:'record',titre:'Le record du village',t:(p)=>p.nom+' veut battre le record du lancer de tonneau du village.',oui:'Allez !',non:'Pas avant le match',o:(S,T,p)=>{if(R()<.6){pPop(T,2);camar(p,2);return'Record battu ! +2 de ferveur.'}pForme(p,-6);return'Le tonneau a gagné. '+p.nom+' a mal au dos (−6 de forme).'},n:()=>'Le record attendra.'}
];
const pVest=T=>T.joueurs.filter(p=>!p.mort&&!p.temp);
const pForme=(p,n)=>{if(p)p.forme=clamp((p.forme||70)+n,5,100)};
const pPop=(T,n)=>{T.pop=clamp((T.pop||40)+n,0,100)};
/* LABO (15/12) : le petit événement de Noël n'existe qu'en décembre (date réelle) : le moteur tourne aussi sur le serveur,
   qui ignore le thème choisi sur chaque téléphone ; décembre vaut pour tous les clubs de la ligue en même temps. Poids faible. */
const noelReel=()=>{try{return new Date().getMonth()===11}catch(e){return false}};
function tirerPetit(S,T,g){const vus=g.petitsVus||[];const L=PETITS.filter(x=>!vus.includes(x.id)&&(x.id!=='noel'||(noelReel()&&R()<.35)));const x=pick(L.length?L:PETITS);const J=pVest(T);if(!J.length)return null;
  const p=pick(J),q=pick(J.filter(o=>o!==p))||null;g.petitsVus=vus.concat(x.id).slice(-25);
  return{k:'petit',id:x.id,titre:x.titre,pid:p.id,texte:x.t(p,T,q),oui:x.oui,non:x.non}}
/* LABO (15/12) : chaque choix d'un petit événement a un léger effet ; ceux qui n'en avaient pas en reçoivent un ici */
const tous=(T,f)=>pVest(T).forEach(f),vx=p=>p&&p.sexe==='f'?'e':'';
const PETITS_NON={interview:[(S,T)=>pPop(T,-1),()=>' (−1 de ferveur)'],potion:[(S,T)=>pPop(T,1),()=>' Le public a bien ri (+1 de ferveur).'],chope:[(S,T)=>tous(T,p=>pForme(p,1)),()=>' Eau plate : +1 de forme pour tous.'],
  chien:[(S,T)=>tous(T,p=>camar(p,-1)),()=>' (camaraderie en légère baisse)'],peintre:[(S,T,p)=>camar(p,-1),(p)=>' '+p.nom+' est un peu vexé'+vx(p)+'.'],rival:[(S,T)=>tous(T,p=>pForme(p,2)),()=>' Concentrés : +2 de forme pour tous.'],
  vieux:[(S,T)=>pPop(T,-1),()=>' Il raconte partout que le club oublie ses anciens (−1 de ferveur).'],marchand:[(S,T)=>tous(T,p=>pForme(p,1)),()=>' On respire mieux : +1 de forme pour tous.'],
  barde:[(S,T)=>pPop(T,-1),()=>' (−1 de ferveur)'],statue:[(S,T)=>pPop(T,-1),()=>' Les supporters sont déçus (−1 de ferveur).'],masseur:[(S,T)=>tous(T,p=>camar(p,1)),()=>' Vos joueurs se massent entre eux, fous rires compris (+camaraderie).'],
  pari:[(S,T,p)=>camar(p,-1),()=>' (camaraderie en légère baisse)'],nouvellebague:[(S,T)=>pPop(T,1),()=>' Les anciens adorent la tradition (+1 de ferveur).'],guerisseuse:[(S,T)=>pPop(T,-1),()=>' Le village jase (−1 de ferveur).'],
  cheval:[(S,T)=>tous(T,p=>pForme(p,-1)),()=>' Terrain abîmé : −1 de forme pour tous.'],concurrent:[(S,T)=>tous(T,p=>pForme(p,1)),()=>' (+1 de forme pour tous)'],portefaix:[(S,T)=>pPop(T,-1),()=>' (−1 de ferveur)'],
  tatouage:[(S,T,p)=>camar(p,-1),(p)=>' '+p.nom+' est un peu déçu'+vx(p)+'.'],loterie:[(S,T)=>{T.or+=1},()=>' Et vous trouvez 1 po dans la doublure de votre veste.'],collection:[(S,T)=>pPop(T,-1),()=>' (−1 de ferveur)'],
  peinture:[(S,T)=>pPop(T,-1),()=>' (−1 de ferveur)'],admirateur:[(S,T,p)=>camar(p,-2),(p)=>' '+p.nom+' est mortifié'+vx(p)+' (camaraderie en baisse).'],record:[(S,T,p)=>pForme(p,2),(p)=>' '+p.nom+' garde ses forces (+2 de forme).']};
const PETITS_OUI={espion:[(S,T)=>tous(T,p=>camar(p,1)),()=>' Le vestiaire s\'est serré les coudes (+camaraderie).']};
function resoudrePetit(S,T,e,oui){const x=PETITS.find(y=>y.id===e.id);if(!x)return null;const p=T.joueurs.find(q=>q.id===e.pid)||pVest(T)[0];let r=(oui?x.o:x.n)(S,T,p);
  const fx=(oui?PETITS_OUI:PETITS_NON)[x.id];if(fx&&typeof r==='string'&&!/^Pas assez/.test(r)){fx[0](S,T,p);r+=fx[1](p)}return r}
/* LABO (15/12) : refuser un grand rebondissement a aussi un léger effet */
function refusEvt(S,T,e){const tit=T.joueurs.filter(p=>p.titulaire&&!p.mort&&!p.temp);
  switch(e.k){
    case'veteran':tit.forEach(p=>pForme(p,3));return'Le vétéran repart, mais laisse quelques conseils : +3 de forme pour vos titulaires.';
    case'mercenaire':pVest(T).forEach(p=>camar(p,1));return'Vos joueurs apprécient votre confiance (+camaraderie).';
    case'barnabus':pPop(T,1);return'Barnabus retourne à ses fûts et offre une tournée au public (+1 de ferveur).';
    case'collecte':pPop(T,2);return'Les supporters admirent votre fierté (+2 de ferveur).';
    case'guerisseur':{const p=T.joueurs.find(x=>x.id===e.cible);if(p){pForme(p,8);return p.nom+' se repose sagement (+8 de forme pour sa reprise).'}return null}
    case'transfuge':pPop(T,1);return'Le public salue votre loyauté envers vos joueurs (+1 de ferveur).';
    case'mecene':pPop(T,2);return'Dignité préservée, plumes au placard : +2 de ferveur.';
    case'armes':pPop(T,1);return'Club propre, réputation propre : +1 de ferveur.';
    case'banquier':pVest(T).forEach(p=>camar(p,1));return'Le vestiaire admire votre fierté (+camaraderie).';
    case'invite':pPop(T,-1);return'Le public aurait adoré le voir jouer (−1 de ferveur).';
  }return null}
/* 15/12 : un rebondissement peut en attendre un autre (le réveil de Krom pendant qu'une décision est en cours) */
function resoudreEvenement(S,oui,M){const r=resoudreEvenement0(S,oui,M),T=moiDe(S,M),g=G(S,T);if(!g.evt&&g.evtSuite){g.evt=g.evtSuite;delete g.evtSuite}return r}
function resoudreEvenement0(S,oui,M){
  const T=moiDe(S,M),g=G(S,T);
  const e=g.evt;if(!e)return null;g.evt=null;if(e.k==='krom')return KROM_NOM+' prend place dans votre vestiaire. Les runes ne s\'éteindront qu\'à la fin de la saison '+((e.p&&e.p.kromFin)||'prochaine')+'.';if(e.k==='petit')return resoudrePetit(S,T,e,oui);if(!oui)return refusEvt(S,T,e);
  if(e.k==='veteran'){{if(!peutRecruter(S,T,e.p)){g.evt=e;return MSG_ATTENTE+' Il attend votre réponse.'}e.p.titulaire=false;arriver(e.p,0);return e.p.nom+(recruter(S,T,e.p)==='attente'?' attend une place dans l\'effectif.':' rejoint le club.')}if(!peutRecruter(S,T,e.p))return MSG_ATTENTE;e.p.titulaire=false;arriver(e.p,0);return e.p.nom+(recruter(S,T,e.p)==='attente'?' attend une place dans l\'effectif.':' rejoint le club.')}
  if(e.k==='mercenaire'){if(T.or<e.cout)return'Il vous faut '+e.cout+' po.';T.or-=e.cout;ceder(T,e.p);e.p.titulaire=true;T.joueurs.push(e.p);varierTetes(T,e.p);return e.p.nom+' jouera le prochain match, puis repartira.'}
  if(e.k==='barnabus'){if(T.joueurs.some(p=>p.mythe==='barnabus'))return'Il est déjà là.';ceder(T,e.p);e.p.titulaire=true;T.joueurs.push(e.p);return'Barnabus Crâne-Fêlé jouera le prochain match au poste de pilier, puis retournera à ses fûts.'}
  if(e.k==='collecte'||e.k==='mecene'){T.or+=e.po;if(e.k==='mecene')g.plumes=true;return'+'+e.po+' po dans la caisse.'}
  if(e.k==='guerisseur'){const p=T.joueurs.find(x=>x.id===e.cible);if(!p)return null;p.blesse=0;p.forme=Math.max(40,p.forme-10);
    /* LABO (15/12) : une fois sur 6, la pommade a un petit effet secondaire */
    if((R()<1/6)){p.forme=Math.max(30,p.forme-10);return p.nom+' est guéri'+(p.sexe==='f'?'e':'')+'… mais la pommade sent si fort que personne ne veut s\'entraîner à côté '+(p.sexe==='f'?'d\'elle':'de lui')+' (−10 de forme en plus).'}
    return p.nom+' est guéri (et sent la pommade).'}
  if(e.k==='transfuge'){const A=S.teams[e.de];const p=A&&A.joueurs.find(x=>x.id===e.p);if(!p)return"Il a changé d'avis.";{if(!peutRecruter(S,T,p)){g.evt=e;return MSG_ATTENTE+' Il attend votre réponse.'}A.joueurs=A.joueurs.filter(x=>x!==p);p.titulaire=false;arriver(p,0);return p.nom+(recruter(S,T,p)==='attente'?' attend une place dans l\'effectif.':' rejoint le club.')}if(effectifPlein(T))return'Effectif complet.';A.joueurs=A.joueurs.filter(x=>x!==p);p.titulaire=false;arriver(p,0);T.joueurs.push(p);varierTetes(T,p);return p.nom+' rejoint le club.'}
  if(e.k==='invite'){if(!peutRecruter(S,T,e.p)){g.evt=e;return MSG_ATTENTE+' Il attend à la porte.'}if(T.or<(e.cout||0)){g.evt=e;return'Il vous faut '+e.cout+' po.'}T.or-=(e.cout||0);e.p.titulaire=false;arriver(e.p,e.cout||0);return e.p.nom+(recruter(S,T,e.p)==='attente'?' attend une place dans l\'effectif.':' rejoint le club.')}
  if(e.k==='banquier'){return emprunter(S,T)?'+'+PRET.montant+' po. Remboursement : '+PRET.parVictoire+' po après chaque victoire.':null}
  if(e.k==='armes'){T.or+=e.po;G(S,T).surveille=3;return'+'+e.po+' po. L\'arbitre vous a à l\'œil pour trois matchs.'}
  return null;
}
function emprunter(S,M){const T=moiDe(S,M);if(!pretPossible(S,T))return false;T.or+=PRET.montant;T.pret={po:PRET.montant};T.pretS=S.saison;return true}

/* ---------- Trophées et mur des légendes ---------- */
const CRITERES=[
  {titre:'Joueur de la saison',crit:"meilleure moyenne de notes de la rédaction, avec au moins 5 matchs joués. Il gagne une étoile et 3 points dans chaque note.",grand:true},
  {titre:"Gourdin d'or",crit:'meilleur buteur de la saison (à égalité, celui qui a joué le moins de matchs).'},
  {titre:"Plume d'or",crit:'meilleur passeur décisif de la saison.'},
  {titre:'Boucher de la saison',crit:"plus grand nombre d'adversaires sortis sur civière."}
];
/* ---------- LABO : les légendes maison ----------
   Un joueur qui apparaît deux fois au mur des légendes (deux saisons, ou deux titres la même saison) devient une légende :
   cadre doré, une petite hausse de ses notes, un salaire de légende, et un pouvoir tiré de ce qu'il a accompli. */
const LEG_SEUIL=2;
function pouvoirMerite(p){
  if(p.capHon&&(p.capHon>=2||!(p.titres||[]).length))return'capitaine'; /* 21/12 : entré dans la légende par le brassard */
  const n=[0,0,0,0];(p.titres||[]).forEach(k=>n[k]++);
  /* le titre le plus souvent remporté ; à égalité, le plus spécifique (buteur, passeur, boucher) avant « joueur de la saison » */
  const k=[1,2,3,0].reduce((a,b)=>n[b]>n[a]?b:a,[1,2,3,0].find(i=>n[i]>0));
  const r=p.race,po=p.poste;
  if(k===1)return r==='gobelin'?'roublard':r==='elfenoir'?'ombre':po==='Coureur'?'finisseur':'sangfroid';
  if(k===2)return r==='humain'||r==='nain'?'capitaine':r==='elfe'?'eclair':'meneur';
  if(k===3)return r==='elfenoir'?'ombre':r==='orque'||po==='Pilier'?'boucher':'terreur';
  if(po==='Pilier')return'roc';if(po==='Cogneur')return r==='nain'?'roc':'rempart';if(po==='Coureur')return r==='elfe'||r==='elfenoir'?'esquive':'eclair';
  return r==='humain'?'capitaine':'meneur';
}
/* la fiche d'une légende maison : son pouvoir, et une petite biographie tirée de ses titres */
function legMaison(p){
  const n={};(p.titres||[]).forEach(k=>{const t=CRITERES[k].titre;n[t]=(n[t]||0)+1});
  const liste=Object.keys(n).map(t=>(n[t]>1?n[t]+' × ':'')+t);
  return{pv:p.pv,bio:'Né sur les terrains du Wood Bowl, pas dans les vieux grimoires : '+liste.join(', ')+'. Le public scande déjà son nom.'};
}
function promouvoirLegende(S,p,T){
  p.leg='M'+p.id;p.legM=true;p.pv=pouvoirMerite(p);
  STATS.forEach(k=>{p[k]=clamp(p[k]+3,10,99);p.cap[k]=Math.max(p.cap[k],p[k])});
  p.sal=Math.max(p.sal,Math.round(salaire(p)*1.5));
  const pv=POUVOIRS[p.pv];
  const e={titre:'Entre dans la légende',grand:true,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,club:T.court,couleur:T.couleur,moi:estH(T),saison:S.saison,detail:pl(p.tab,'tableau','tableaux')+' au mur · pouvoir : '+pv.nom,legM:true};
  if(S.multi)e.cid=T.id;S.fame.push(e);
  return e;
}
function trophees(S){
  const tous=tousLesJoueurs(S);const out=[];
  const moy=p=>p.snb?p.sn/p.snb:0;
  const regles=[
    [x=>x.p.snb>=5?moy(x.p):0,x=>'moyenne '+moy(x.p).toFixed(1).replace('.',',')+' sur '+pl(x.p.snb,'match')],
    [x=>x.p.sb,x=>pl(x.p.sb,'but')],
    [x=>x.p.spd,x=>pl(x.p.spd,'passe décisive','passes décisives')],
    [x=>x.p.sv,x=>pl(x.p.sv,'adversaire sorti','adversaires sortis')]
  ];
  regles.forEach(([f,txt],k)=>{
    const o=tous.slice().sort((a,b)=>f(b)-f(a)||a.p.sm-b.p.sm)[0];if(!o||f(o)<=0)return;
    const e={titre:CRITERES[k].titre,grand:!!CRITERES[k].grand,pid:o.p.id,nom:o.p.nom,race:o.p.race,tete:o.p.tete,poste:o.p.poste,club:o.T.court,couleur:o.T.couleur,moi:estH(o.T),saison:S.saison,detail:txt(o)};if(S.multi)e.cid=o.T.id;
    if(k===0){o.p.etoiles=(o.p.etoiles||0)+1;STATS.forEach(x=>{o.p[x]=clamp(o.p[x]+3,10,Math.max(o.p[x],horsEchelle(o.p)?99:CAP_K.max));o.p.cap[x]=Math.max(o.p.cap[x],o.p[x])})}
    S.fame.push(e);out.push(e);
    /* LABO : chaque titre compte pour devenir une légende maison */
    o.p.tab=(o.p.tab||0)+1;(o.p.titres=o.p.titres||[]).push(k);
  });
  /* LABO : la révélation de la saison (21 ans ou moins, au moins 5 matchs) : un prix de la remise des prix, sans place au mur des légendes */
  {const J=tous.filter(o=>(o.p.age||30)<=21&&o.p.snb>=5&&!out.some(e=>e.pid===o.p.id&&e.grand)).sort((a,b)=>moy(b.p)-moy(a.p)||a.p.id-b.p.id)[0];
    if(J){const e={titre:'Révélation de la saison',revel:true,pid:J.p.id,nom:J.p.nom,race:J.p.race,tete:J.p.tete,poste:J.p.poste,club:J.T.court,couleur:J.T.couleur,moi:estH(J.T),saison:S.saison,detail:J.p.age+' ans, moyenne '+moy(J.p).toFixed(1).replace('.',',')};if(S.multi)e.cid=J.T.id;out.push(e)}}
  /* 21/12 : un capitaine fidèle (3e et 6e saison avec le brassard) gagne un tableau au mur */
  if(typeof honneurCapitaines==='function')honneurCapitaines(S,tous).forEach(e=>out.push(e));
  /* deux tableaux, la même saison ou pas : le joueur entre dans la légende */
  const vus=new Set();
  tous.forEach(o=>{const p=o.p;if(vus.has(p)||p.leg||p.mort||(p.tab||0)<LEG_SEUIL)return;vus.add(p);
    const e2=promouvoirLegende(S,p,o.T);out.push(e2)});
  return out;
}

/* ---------- Intersaison : contrats, listes, échanges ---------- */
function passerIntersaison(S){return avecGraine(S,'passerIntersaison',()=>passerIntersaison0(S))}
function passerIntersaison0(S){
  if(S.multi&&typeof finirPrets==='function')finirPrets(S); /* 01/01 : les joueurs prêtés rentrent chez eux avant l'intersaison */
  S.phase='inter';
  attribuerRelique(S); /* LABO (15/12) : la relique de Krom de la saison */
  try{poserAdjoints(S)}catch(e){} /* 18/12 (étape 8) : le rattrapage de la saison suivante */
  /* LABO : trois lois sont proposées pour la saison prochaine */
  if(S.saison+1>=2||S.laboHapp)tirerLois(S);
  S.classFinal=classement(S).map(T=>({id:T.id,nom:T.nom,court:T.court,couleur:T.couleur,j:T.j,g:T.g,n:T.n,p:T.p,bp:T.bp,bc:T.bc,pts:T.pts}));S.classFinalDiv=divDe(S).nom;
  hautIntersaison(S);
  /* les cartons et suspensions s'effacent dès la fin de la saison */
  S.teams.forEach(T=>T.joueurs.forEach(p=>{p.sj=0;p.suspendu=0;p.frais2=false}));
  const H=humains(S);const partisDe={},haussesDe={};
  H.forEach(moi=>{
  const partis=partisDe[moi.id]=moi.joueurs.filter(p=>p.veteran).map(p=>p.nom);moi.joueurs=moi.joueurs.filter(p=>!p.veteran);
  const hausses=haussesDe[moi.id]=[];
  moi.joueurs.forEach(p=>{const n=Math.round((p.jeune&&p.saisons===0?Math.min(salaire(p),3):salaire(p))*(aMise(S,'exigeant')?1.15:1)*(p.jeune&&p.saisons===0?1:gloireSal(moi)));if(n!==p.sal){hausses.push({nom:p.nom,avant:p.sal,apres:n})}p.sal=n;p.saisons++;delete p.gratuit});
  });
  S.teams.forEach(T=>{
    T.joueurs.forEach(p=>{if(p.salTemp){p.sal=p.salTemp.avant;delete p.salTemp}}); /* fin des salaires changés par le commissaire pour la saison */
    T.pop=Math.round(T.pop+(40-T.pop)*.2);
    if(!estH(T)){
      T.joueurs.forEach(p=>{p.sal=p.pv==='avatar'?0:salaire(p);p.saisons++}); /* l'Avatar ne veut pas d'or */
      if(T.joueurs.length>EFF_IA-1&&R()<.6){const p=T.joueurs.slice().sort((a,b)=>valeur(a)-valeur(b))[0];T.joueurs=T.joueurs.filter(x=>x!==p)}
      while(T.joueurs.length<EFF_IA){const n=nouveauJoueur(S,pick(archDe(T).races),ri(divDe(S).ia[0]-1,divDe(S).ia[1]-1),{poste:postesManquants(T)[0]||null,jeune:true});T.joueurs.push(n);varierTetes(T,n)}
      if(R()<.4){const r=pick(ROLE_IDS);T.staff[r]=nouveauStaff(r,clamp(niv(T,r)+ri(-1,1),0,3))}
      T.liste=T.joueurs.slice().sort((a,b)=>valeur(a)-valeur(b)).slice(0,ri(1,3)).sort(()=>R()-.5).slice(0,2).map(p=>p.id);
      T.gourmandise=U(1.05,1.25);
    }
  });
  /* LABO (15/12, axe rattrapage) : les vedettes du premier du classement réclament leur part du titre (+20 % en plus de la révision) */
  let vedettesTitre=null;
  {const prem=classement(S)[0];if(prem){const V=prem.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire&&!p.mythe&&p.pv!=='avatar').sort((a,b)=>notePoste(b)-notePoste(a)).slice(0,AUGMENT.n);
    V.forEach(p=>{const av=p.sal;p.sal=Math.max(p.sal+1,Math.round(p.sal*(1+AUGMENT.k)));if(estH(prem)){const L=haussesDe[prem.id]=haussesDe[prem.id]||[],h=L.find(x=>x.nom===p.nom);if(h){h.apres=p.sal;h.titre=true}else L.push({nom:p.nom,avant:av,apres:p.sal,titre:true})}});
    vedettesTitre={club:prem.id,noms:V.map(p=>p.nom)}}}
  H.forEach(moi=>{moi.liste=[]});
  const carriere=vieillir(S);
  if(S.multi)S.mouv=null;
  const mv=S.mouv;if(mv&&mv.vers!==(S.div||4)){S.div=mv.vers;S.divMax=Math.min(S.divMax||4,mv.vers);peuplerDivision(S,mv.vers)}
  else if(!S.multi)renforcerCadors(S);
  H.forEach(moi=>{G(S,moi).inter={hausses:haussesDe[moi.id],partis:partisDe[moi.id],recues:[],faits:0,journal:[],carriere:S.multi?carriere.par[moi.id]:carriere,mouv:mv||null}});
  if(vedettesTitre)H.forEach(moi=>{if(moi.id===vedettesTitre.club)G(S,moi).inter.vedettes=vedettesTitre.noms});
  H.forEach(moi=>{const g=G(S,moi);
  g.inter.arrivees=genererArrivees(S,moi);
  g.sponsor=null;g.offresSponsor=offresSponsor();delete g.defi;delete g.defiOk;g.defisReussis=0;
  g.candidats=candidatsStaff(3+attractivite(S,moi).palier);
  g.rapport=null;if(S.multi)g.dep=0});
  S.opts={};
  try{creerDraftEspoirs(S)}catch(e){if(typeof console!=='undefined')console.warn('espoirs',e)} /* 18/12 : la draft des espoirs */
}
/* ---------- 18/12 (MAJ inter saison 1-2, étape 4) : LA DRAFT DES ESPOIRS, entre les saisons ----------
   À l'intersaison, un vivier d'espoirs (17 à 20 ans, notes modestes mais gros potentiel, trois-quarts possibles, tous les peuples actifs).
   Ordre de choix : l'inverse du classement final (le dernier choisit en premier) ; 1 tour (2 si la ligue le règle : reglages.espoirs2).
   Chaque club envoie une LISTE de vœux (jusqu'à 5 espoirs, dans l'ordre) ou passe son tour ; à la reprise (nouvelleSaison), on dépouille dans l'ordre :
   chacun reçoit son premier vœu encore libre. Sans liste (ami absent, ordinateur) : le pilote automatique prend le meilleur potentiel au poste qui manque.
   L'espoir rejoint l'effectif (en réserve s'il n'y a plus de place au banc : rangerReserve) ; effectif complet (MAX_EFFECTIF) : le tour passe.
   Salaire d'espoir : ESPOIRS.sal × le salaire normal (la première saison). Ligue : geste « espoirs » ; la gazette raconte « la soirée de la draft ». */
const ESPOIRS={parClub:2,age:[17,20],bonus:[-13,-7],marge:4,sal:.5,voeux:5};
function creerDraftEspoirs(S){if(!S.classFinal||!S.classFinal.length)return;
  const ids=S.classFinal.map(x=>x.id).filter(id=>{const T=S.teams.find(X=>X.id===id);return T&&(!S.multi||estH(T))});if(!ids.length)return;
  const tours=S.multi&&S.reglages&&S.reglages.espoirs2?2:1,n=ids.length*tours+Math.max(3,Math.ceil(ids.length/2))+2;
  const vivier=[];const postes=['Cogneur','Coureur','Passeur','Cogneur','Coureur','Passeur',TROISQ_EN_PAUSE?'Coureur':TQ];
  for(let i=0;i<n;i++){const po=i<postes.length?postes[i]:R()<.12&&!TROISQ_EN_PAUSE?TQ:pick(['Cogneur','Coureur','Passeur','Cogneur','Coureur']);
    const p=nouveauJoueur(S,pick(RACE_IDS),ri(ESPOIRS.bonus[0],ESPOIRS.bonus[1]),{poste:po,jeune:true});
    {const el=echelleLigue(S);if(el)calerNote(p,el+ECHELLE_K.espoir+ri(-3,3))} /* 19/12 : en ligue, sous l'échelle ancrée (gros potentiel quand même) */
    p.age=ri(ESPOIRS.age[0],ESPOIRS.age[1]);visageJeune(S,p);poserPlafonds(p,margeTiree(p,{jeune:true})+ESPOIRS.marge);p.espoir=S.saison+1;
    p.sal=Math.max(1,Math.round(salaire(p)*ESPOIRS.sal));p.titulaire=false;delete p.gratuit;vivier.push(p)}
  S.draftE={saison:S.saison,tours,vivier,ordre:ids.slice().reverse(),listes:{},faits:[],fini:false}}
/* un vœu de club : liste d'identifiants d'espoirs, ou « passe » */
function voeuxEspoirs(S,T,liste,passe){const D=S.draftE;if(!D||D.fini)return'La draft des espoirs n\'est pas ouverte.';if(!D.ordre.includes(T.id))return'Votre club ne participe pas à cette draft.';
  if(passe){D.listes[T.id]='passe';return null}
  const L=(Array.isArray(liste)?liste:[]).map(Number).filter((id,i,a)=>D.vivier.some(p=>p.id===id)&&a.indexOf(id)===i).slice(0,ESPOIRS.voeux);
  if(!L.length){delete D.listes[T.id];return null}D.listes[T.id]=L;return null}
/* le pilote automatique : le meilleur potentiel au poste qui manque, sinon le meilleur potentiel */
function choixAutoEspoir(S,T,libres){if(!libres.length)return null;const manque=postesManquants(T);
  const sc=p=>(manque.includes(p.poste)?1000:0)+marge(p)*2+notePoste(p);return libres.slice().sort((a,b)=>sc(b)-sc(a)||a.id-b.id)[0]}
function depouillerEspoirs(S){const D=S.draftE;if(!D||D.fini)return null;
  for(let t=1;t<=D.tours;t++)D.ordre.forEach((cid,k)=>{const T=S.teams.find(X=>X.id===cid);if(!T)return;const L=D.listes[cid];
    const libres=D.vivier.filter(p=>!p.pris);
    if(L==='passe'){D.faits.push({club:cid,clubNom:T.court,tour:t,rang:k+1,passe:true});return}
    if(effectifPlein(T)){D.faits.push({club:cid,clubNom:T.court,tour:t,rang:k+1,passe:true,plein:true});return}
    let p=Array.isArray(L)?L.map(id=>libres.find(x=>x.id===id)).find(Boolean):null,auto=false;
    if(!p&&!(Array.isArray(L)&&L.length&&estH(T)&&t>1)){p=choixAutoEspoir(S,T,libres);auto=true}
    if(!p){D.faits.push({club:cid,clubNom:T.court,tour:t,rang:k+1,passe:true});return}
    p.pris=cid;const q=p;delete q.pris;D.vivier=D.vivier.filter(x=>x!==q);
    q.titulaire=false;q.entr=typeof conseilEntr==='function'?conseilEntr(q):'repos';arriver(q,0);T.joueurs.push(q);espoirPiece(S,T,q); /* 19/12 : la Jambe droite */if(typeof varierTetes==='function')varierTetes(T,q);if(estH(T))rangerReserve(T);
    D.faits.push({club:cid,clubNom:T.court,tour:t,rang:k+1,id:q.id,nom:q.nom,poste:q.poste,race:q.race,age:q.age,sexe:q.sexe,auto:auto&&estH(T)})});
  D.fini=true;
  /* la soirée de la draft, dans la gazette et les nouvelles de la ligue */
  const t=soireeDraft(S,D);humains(S).forEach(T=>{const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)});if(S.multi&&typeof ligueNews==='function')ligueNews(S,t);
  D.resume=t;return D.faits}
const SOIREE_DRAFT=['La soirée de la draft, à la taverne du Gourdin, sous les lampions : ','Grande soirée de la draft des espoirs, entre deux tonneaux : ','Draft des espoirs : les jeunes pousses ont trouvé preneur, dans une ambiance de foire aux bestiaux. ','Les recruteurs ont tiré leurs plus beaux chapeaux pour la draft des espoirs. '];
const SOIREE_FIN=[' Les recalés sont repartis consoler leur mère.',' On a fini la soirée en chansons, puis en bagarre, puis en chansons.',' Le premier choix a reçu une chope gravée ; il l\'a déjà perdue.',' Les parents des espoirs ont réclamé un autographe aux recruteurs.'];
function soireeDraft(S,D){const L=D.faits.filter(f=>!f.passe);const k=(S.saison*7+L.length)%SOIREE_DRAFT.length;
  if(!L.length)return'Draft des espoirs : personne n\'a choisi personne. Les jeunes sont rentrés à la ferme.';
  return SOIREE_DRAFT[k]+L.slice(0,8).map(f=>f.clubNom+' choisit '+f.nom+' ('+f.poste.toLowerCase()+', '+f.age+' ans'+(f.auto?', choix de l\'intendant':'')+')').join(' ; ')+'.'+SOIREE_FIN[(k+L.length)%SOIREE_FIN.length]}

/* ---------- Intersaison : ça bouge au club ---------- */
const RAISONS={
  legende:["a lu dans la gazette le récit de votre saison et veut finir sa carrière « là où ça cogne pour de vrai »","a perdu un pari contre votre mascotte et doit jouer une saison chez vous","fuit un créancier gobelin et cherche un club discret, loin de sa banque","dit avoir reçu en rêve la visite de son grand-père, qui lui a montré votre écusson","veut prouver à son ancien entraîneur qu'il n'est pas « fini »","a été chassé de son village pour avoir mangé le gâteau du mariage, et a besoin d'un nouveau foyer","prétend que votre buvette sert la meilleure bière du royaume","veut battre le record de buts de son père avant ses vieux jours","a été banni de sa ligue pour avoir mordu un arbitre, et la vôtre est moins regardante","s'ennuie dans son château et cherche un peu d'animation","a entendu vos supporters chanter depuis l'autre bout de la vallée et veut savoir d'où vient ce boucan","doit de l'argent à votre président, et propose de rembourser en buts","a été viré de son club pour avoir peint le terrain en rose, et vous trouve « ouverts d'esprit »","cherche un dernier défi avant d'ouvrir une taverne","s'est fâché avec sa fanfare officielle et en veut une nouvelle","dit que les étoiles se sont alignées sur votre stade. Il est très sérieux."],
  migrant:["n'a presque pas joué cette saison et ronge son frein sur le banc","dit que son entraîneur ne connaît même pas son prénom","veut jouer dans un club où l'on parle sa langue au vestiaire","a vu vos {r} et pense qu'il y sera mieux compris","se dispute avec le capitaine de son équipe depuis l'histoire du casque volé","veut se rapprocher de sa vieille mère, qui habite près de votre stade","trouve que le maillot de son club gratte","a été surpris à chanter l'hymne de votre club dans les douches de son équipe","réclame du temps de jeu, et une chambre avec vue","jure qu'il vaut mieux qu'un remplaçant, et veut le prouver chez vous"],
  curieux:["a répondu à une annonce placardée sur la porte de la taverne","s'est présenté au stade avec ses crampons et une lettre de sa grand-mère","sort de l'école de brutball de la vallée, diplômé de justesse","était marchand de navets ; il a reçu trop de navets lancés et veut changer de camp","a gagné un concours de lancer de troncs à la foire","a suivi votre bus de supporters à pied pendant trois jours","est le neveu du cuisinier de la buvette, qui insiste beaucoup","a été recommandé par un barde qui lui devait de l'argent","veut une place dans l'équipe en échange de son silence sur « l'affaire de la chèvre »","a été trouvé endormi dans le vestiaire. Il dit qu'il fait partie de l'équipe depuis toujours"],
  depart:["n'a joué que {m} cette saison et veut un club qui lui fasse confiance","trouve qu'il chauffe le banc mieux que quiconque, et ça le vexe","a reçu une offre d'un club rival qui lui promet du temps de jeu","dit que le vestiaire sent trop la soupe et qu'il étouffe","veut rejoindre un club où jouent plus de {r}","a besoin de changer d'air après une saison passée en tribune"]
};
function genererArrivees(S,M){
  const moi=moiDe(S,M);const L=[];const rang=rangDe(S,moi.id);
  const races=onzeDe(moi).tit.map(p=>p.race);const raceMaj=races.sort((a,b)=>races.filter(x=>x===b).length-races.filter(x=>x===a).length)[0]||'humain';
  const raison=(k,o)=>remplir(pick(RAISONS[k]),o||{});
  /* une légende, rarement : plus probable si le club brille */
  if(R()<.15+(rang<=2?.1:0)+Math.min(.08,(moi.pop-40)/400)){
    const p=tirerLegende(S);
    if(p)L.push({k:'legende',p,prime:ri(35,55),texte:p.nom+(p.sexe==='f'?', joueuse légendaire, ':', joueur légendaire, ')+raison('legende')+'.'});
  }
  /* un joueur adverse en mal de temps de jeu */
  const candidats=[];clubsIA(S).forEach(T=>T.joueurs.forEach(p=>{if(!p.mort&&p.sm<=4&&T.joueurs.length>NB_TIT)candidats.push({p,T})}));
  if(candidats.length&&R()<.75){
    const o=wpick(candidats,x=>x.p.race===raceMaj?3:1);
    L.push({k:'migrant',p:o.p,de:o.T.id,prime:ri(0,8),texte:o.p.nom+' ('+o.T.court+') '+raison('migrant',{r:RACES[o.p.race].pl.toLowerCase()})+'.'});
  }
  /* LABO (13/12, idée de Juju) : le joker de la Cuillère de bois. Le dernier de la saison reçoit trois propositions de joueurs
     du niveau d'un titulaire moyen de la ligue (un par poste), à moitié prix : il en prend un, ou aucun. */
  if((S.lanterne&&S.lanterne.club===moi.id&&S.lanterne.saison===S.saison&&!S.lanterne.joker)){S.lanterne.joker=true;jokersCuillere(S,moi).forEach(o=>L.push(o))}
  /* LABO (15/12, axe rattrapage) : la loterie des jeunes. Trois jeunes de 18-19 ans, gratuits ; plus le club a fini bas, plus leur potentiel est grand. On en prend un. */
  loterieJeunes(S,moi).forEach(o=>L.push(o));
  /* un curieux qui se présente */
  if(R()<.8){const p=nouveauJoueur(S,pick(RACE_IDS),ri(-4,4),{});{const el=echelleLigue(S);if(el){calerNote(p,el+ECHELLE_K.curieux+ri(-4,4));poserPlafonds(p,margeTiree(p));p.sal=salaire(p)}} /* 19/12 : en ligue, sous l'échelle ancrée */L.push({k:'curieux',p,prime:0,texte:p.nom+' '+raison('curieux')+'.'})}
  /* vos joueurs sous-utilisés qui demandent à partir */
  moi.joueurs.filter(p=>!p.mort&&p.sm<=3&&p.saisons>=1&&!p.etoiles).forEach(p=>{if(R()<.6){const autre=RACE_IDS.filter(r=>r!==p.race&&r!==raceMaj);
    L.push({k:'depart',p,indem:Math.round(valeur(p)*.5),texte:p.nom+' '+raison('depart',{m:p.sm?pl(p.sm,'match'):'quelques minutes',r:RACES[p.race].pl.toLowerCase()})+'.'})}});
  return L;
}
/* la note au poste d'un titulaire « moyen » de la ligue (médiane de tous les titulaires) */
function noteMediane(S){const N=[];S.teams.forEach(T=>onzeDe(T).tit.forEach(p=>{if(!p.temp)N.push(notePoste(p))}));N.sort((a,b)=>a-b);return N.length?N[Math.floor(N.length/2)]:60}
function jeuneLoterie(S,rang,n,poste){const t=n>1?(rang-1)/(n-1):0,el=echelleLigue(S),L=ECHELLE_K.loterie,cible=el?el+L[0]+L[1]*t:noteMediane(S)-6+10*t /* 19/12 : en ligue, l'échelle ancrée (ECHELLE_K.loterie : [écart, pente, marge, pente de la marge]) */,marge0=el?L[2]+Math.round(L[3]*t):20+Math.round(25*t); /* 18/12 : 20 à 45 (avant 15 à 40) */const races=RACE_IDS.filter(r=>RACES[r]&&!['mastodonte','chaos'].includes(r));
  const p=nouveauJoueur(S,pick(races),0,{poste,jeune:true});p.age=ri(18,19);visageJeune(S,p);
  for(let k=0;k<40&&Math.abs(notePoste(p)-cible)>1;k++){const d=notePoste(p)<cible?1:-1;STATS.forEach(x=>{p[x]=clamp(p[x]+d,10,95)})}
  STATS.forEach(x=>{p.cap[x]=clamp(p[x]+Math.round(marge0*freinHaut(p[x]))+ri(-3,3),p[x],CAP_K.max)});p.capV2=1;if(typeof assurerCarriere==='function')assurerCarriere(p);p.loterie=true;return p}
function loterieJeunes(S,moi){const n=S.teams.length,rang=rangDe(S,moi.id);if(rang<=n/2)return[]; /* seulement la seconde moitié du classement */
  const deux=(rang===n); /* LABO (15/12) : la Lanterne rouge en prend deux */
  return['Cogneur','Coureur','Passeur'].map(po=>{const p=jeuneLoterie(S,rang,n,po);
    return{k:'loterie',p,prime:0,deux,texte:(deux?'Lanterne rouge, vous en prenez deux. ':'')+'Loterie des jeunes ('+rang+(rang===1?'er':'e')+' sur '+n+(rang===n?', vous choisissez en premier':rang===1?', vous choisissez en dernier':'')+') : '+p.nom+', '+po.toLowerCase()+', '+RACES[p.race].nom.toLowerCase()+', '+p.age+' ans, '+notePoste(p)+' au poste, potentiel '+'★'.repeat(etoilesPot(marge(p)))+'. Gratuit. '+(deux?'Deux des trois.':'Un seul des trois.')}})}
function jokersCuillere(S,moi){const el=echelleLigue(S),cible=el?el+ECHELLE_K.joker:noteMediane(S),out=[]; /* 19/12 : en ligue, l'échelle ancrée */const races=RACE_IDS.filter(r=>RACES[r]&&!['mastodonte','chaos'].includes(r));
  ['Cogneur','Coureur','Passeur'].forEach(po=>{const p=nouveauJoueur(S,pick(races),0,{poste:po});p.age=ri(22,27);
    for(let k=0;k<40&&Math.abs(notePoste(p)-cible)>1;k++){const d=notePoste(p)<cible?1:-1;STATS.forEach(s=>{p[s]=clamp(p[s]+d,10,95);p.cap[s]=Math.max(p.cap[s],p[s]+2)})}
    if(typeof assurerCarriere==='function')assurerCarriere(p);const prime=Math.max(5,Math.round(valeur(p)*.5));
    out.push({k:'joker',p,prime,texte:'Cuillère de bois : '+p.nom+' ('+po.toLowerCase()+', '+RACES[p.race].nom.toLowerCase()+', '+p.age+' ans, '+notePoste(p)+' au poste) accepte de vous rejoindre à moitié prix. Un seul des trois joueurs proposés.'})});
  return out}
/* 26/12 (Juju : « un joueur mis aux enchères, puis laissé partir, est toujours en vente ») : LES MOUVEMENTS D'UN JOUEUR.
   Un joueur parti (renvoyé, laissé partir, échangé, retraité…) n'est plus en vente : son annonce quitte le marché commun, sa marque aussi.
   Réparation (ligue) : avant ce correctif, « le laisser partir » à l'intersaison ne le retirait pas de l'effectif (au serveur, la copie de la demande n'est pas
   le joueur lui-même) : il se retrouvait à la fois chez son ancien club et chez le club de l'ordinateur. Il reste chez ce dernier : l'indemnité a été versée. */
function rangerMouvements(S){if(!S||!Array.isArray(S.teams))return;try{offrirStages(S)}catch(e){} try{calerGamins(S)}catch(e){} /* 31/12 : les gamins de la taverne déjà proposés, au nouveau niveau */const vrai=p=>p&&!p.mort&&!p.pret&&!p.temp&&!p.mercenaire;
  if(S.multi)S.teams.forEach(X=>{if(estH(X))return;X.joueurs.slice().forEach(q=>{if(!vrai(q))return;const T=S.teams.find(t=>estH(t)&&t.joueurs.some(p=>vrai(p)&&p.id===q.id&&p.nom===q.nom));if(!T)return;
    const I=T.gest&&T.gest.inter,cede=!!(I&&(I.journal||[]).some(t=>String(t).startsWith(q.nom+' part chez ')));
    if(cede){T.joueurs=T.joueurs.filter(p=>p.id!==q.id);T.liste=(T.liste||[]).filter(k=>k!==q.id)}
    else X.joueurs=X.joueurs.filter(p=>p!==q)})}); /* passé depuis chez un autre ami (échange) : c'est lui qui le garde */
  S.teams.forEach(T=>{if(!estH(T))T.joueurs.forEach(p=>{delete p.enVente;delete p.offreV})});
  if(Array.isArray(S.marche))S.marche=S.marche.filter(x=>{if(!x||!x.vente)return true;const V=S.teams[x.vente.club];return!!V&&V.joueurs.some(p=>p.id===x.id&&p.enVente&&!p.mort)})}
function reponseArrivee(S,idx,oui,M){
  const moi=moiDe(S,M);const I=G(S,moi).inter,a=I.arrivees[idx];if(!a)return null;
  /* 26/12 : après un aller-retour par la sauvegarde, a.p n'est qu'une copie : on reprend le vrai joueur, dans son club */
  if(a.k==='depart'){const p=moi.joueurs.find(x=>x.id===a.p.id&&!x.mort);if(!p){I.arrivees.splice(idx,1);return a.p.nom+' a déjà quitté le club.'}a.p=p;if(oui){delete p.enVente;delete p.offreV}}
  else if(a.k==='migrant'){const V=S.teams[a.de],p=V&&V.joueurs.find(x=>x.id===a.p.id&&!x.mort);if(p)a.p=p}
  if(a.k==='depart'){
    I.arrivees.splice(idx,1);
    if(oui&&!clubsIA(S).length){/* ligue sans club de l'ordinateur : le joueur quitte la ligue */moi.joueurs=moi.joueurs.filter(x=>x!==a.p);moi.or+=a.indem;I.journal.push(a.p.nom+' quitte la ligue (+'+a.indem+' po)');return a.p.nom+' part tenter sa chance ailleurs. Vous touchez '+a.indem+' po.'}
    if(oui){moi.joueurs=moi.joueurs.filter(x=>x!==a.p);moi.or+=a.indem;const T=pick(clubsIA(S));a.p.titulaire=false;T.joueurs.push(a.p);I.journal.push(a.p.nom+' part chez '+T.court+' (+'+a.indem+' po)');return a.p.nom+' rejoint '+T.court+'. Vous touchez '+a.indem+' po.'}
    a.p.forme=Math.max(30,a.p.forme-25);a.p.boude=true;const il=a.p.sexe==='f'?'elle':'il';return a.p.nom+' reste, mais '+il+' boude : '+il+' commencera la saison sans entrain.';
  }
  if(!oui){I.arrivees.splice(idx,1);return null}
  if(a.k==='loterie'){/* LABO (15/12) : le jeune de la loterie peut prendre la place en attente si l'effectif est complet */
    if(!peutRecruter(S,moi,a.p))return MSG_ATTENTE;a.p.titulaire=false;a.p.entr='repos';a.p.sal=salaire(a.p);arriver(a.p,0);const ou=recruter(S,moi,a.p);
    {const reste=I.arrivees.filter(x=>x.k==='loterie'&&x!==a);if(a.deux&&reste.length){reste.forEach(x=>{x.deux=false;x.texte=x.texte.replace('Lanterne rouge, vous en prenez deux. ','Lanterne rouge, votre second choix. ').replace('Deux des trois.','Un des deux restants.')});I.arrivees=I.arrivees.filter(x=>x!==a)}else I.arrivees=I.arrivees.filter(x=>x.k!=='loterie')}I.journal.push(a.p.nom+' (loterie des jeunes) '+(ou==='attente'?'attend une place':'rejoint le club'));
    return a.p.nom+(ou==='attente'?' attend une place dans l\'effectif : libérez-en une, '+(a.p.sexe==='f'?'elle':'il')+' arrive tout de suite.':' rejoint le club !')}
  if(!peutRecruter(S,moi,a.p))return MSG_ATTENTE; /* 18/12 (Juju) : une arrivée peut prendre la place en attente */
  if(moi.or<a.prime)return'Il vous faut '+a.prime+' po.';
  if(a.k==='migrant'){const T=S.teams[a.de];if(!T||!T.joueurs.includes(a.p)){I.arrivees.splice(idx,1);return'Il a déjà signé ailleurs.'}T.joueurs=T.joueurs.filter(x=>x!==a.p)}
  moi.or-=a.prime;a.p.titulaire=false;a.p.entr='repos';if(a.k!=='migrant')a.p.sal=salaire(a.p);
  arriver(a.p,a.prime);const ouA=recruter(S,moi,a.p);I.arrivees.splice(idx,1);I.journal.push(a.p.nom+' rejoint le club'+(a.k==='joker'?' (le joker de la Cuillère de bois)':''));
  if(a.k==='joker')I.arrivees=I.arrivees.filter(x=>x.k!=='joker');
  if(a.k==='loterie')I.arrivees=I.arrivees.filter(x=>x.k!=='loterie');
  return a.p.nom+(ouA==='attente'?' attend une place dans l\'effectif : libérez-en une, '+(a.p.sexe==='f'?'elle':'il')+' arrive tout de suite.':' rejoint le club !');
}
function equipeDe(S,id){return S.teams.find(T=>T.joueurs.some(p=>p.id===id))||null}
function evalIA(T,donnes,recus,po){
  const manque=postesManquants({joueurs:T.joueurs.filter(p=>!donnes.includes(p)).concat(recus)});
  const avantManque=postesManquants(T);
  const vR=recus.reduce((s,p)=>s+valeur(p)+(avantManque.includes(p.poste)?5:0),0)+po;
  const vD=donnes.reduce((s,p)=>s+valeur(p)*(p.etoiles?1.2:1),0)*(T.gourmandise||1.15)+manque.filter(x=>!avantManque.includes(x)).length*6;
  return{score:vR-vD,vD};
}
const REPONSES={
  oui:["Marché conclu. Ne venez pas pleurer après.","Topez là ! Le notaire est déjà ivre, signons vite.","Ça nous va. On vous l'emballe dans du papier journal."],
  contre:["Pas mal, mais ajoutez {po} po et on signe.","Votre offre nous fait sourire. Avec {po} po de plus, on rirait franchement.","Pour {po} po de plus, on vous tient la porte."],
  non:["Vous voulez nous voler ? On est des voleurs, pas des pigeons.","Notre président a ri si fort qu'il s'est démis la mâchoire. C'est non.","Revenez avec une offre sérieuse, ou avec un meilleur joueur."]
};
function proposerEchange(S,cibleId,donneIds,po,M){
  const moi=moiDe(S,M);const I=G(S,moi).inter;const T=equipeDe(S,cibleId);if(!T||estH(T))return{statut:'erreur',msg:'Ce joueur n\'est plus disponible.'};
  if(I.faits>=MAX_ECHANGES)return{statut:'erreur',msg:'Vous avez déjà fait '+MAX_ECHANGES+' échanges cette intersaison.'};
  const cible=T.joueurs.find(p=>p.id===cibleId);const donnes=moi.joueurs.filter(p=>donneIds.includes(p.id));
  if(po>0&&po>moi.or)return{statut:'erreur',msg:'Votre caisse ne contient pas '+po+' po.'};
  const effMoi=moi.joueurs.length-donnes.length+1,effIA=T.joueurs.length-1+donnes.length;
  if(effPlaces(moi)-places(donnes,placeBanc)+placeBanc(cible||{})>MAX_EFFECTIF+EPS_PL)return{statut:'erreur',msg:'Votre effectif dépasserait '+MAX_EFFECTIF+' places.'};
  if(effMoi<MIN_EFFECTIF)return{statut:'erreur',msg:'Votre effectif tomberait sous 5 joueurs.'};
  if(effIA>9||effIA<6)return{statut:'non',club:T.court,msg:T.court+' : « Nous n\'avons pas la place pour autant de monde. »'};
  const{score,vD}=evalIA(T,[cible],donnes,po);
  if(score>=0)return{statut:'oui',club:T.court,msg:pick(REPONSES.oui)};
  if(-score<=vD*.3){const manque=Math.ceil(-score)+ri(0,3);return{statut:'contre',club:T.court,po:po+manque,msg:pick(REPONSES.contre).replace('{po}',manque)}}
  return{statut:'non',club:T.court,msg:pick(REPONSES.non)};
}
function executerEchange(S,cibleId,donneIds,po,M){
  const moi=moiDe(S,M);const I=G(S,moi).inter;const T=equipeDe(S,cibleId);const cible=T.joueurs.find(p=>p.id===cibleId);
  const donnes=moi.joueurs.filter(p=>donneIds.includes(p.id));
  T.joueurs=T.joueurs.filter(p=>p!==cible).concat(donnes);moi.joueurs=moi.joueurs.filter(p=>!donnes.includes(p)).concat([cible]);
  donnes.forEach(p=>{p.titulaire=false;p.entr='repos'});cible.titulaire=false;cible.entr='repos';cible.sal=salaire(cible);arriver(cible,valeur(cible));
  moi.or-=po;T.liste=T.liste.filter(id=>id!==cibleId);moi.liste=moi.liste.filter(id=>!donneIds.includes(id));
  I.recues=I.recues.filter(o=>!donneIds.includes(o.veut)&&o.donne!==cibleId);
  varierTetes(moi,cible);donnes.forEach(p=>varierTetes(T,p));
  I.faits++;I.journal.push(cible.nom+' arrive de '+T.court+(donnes.length?' contre '+donnes.map(p=>p.nom).join(' et '):'')+(po>0?(donnes.length?' et ':' contre ')+po+' po':po<0?', avec '+(-po)+' po en plus':''));
}
/* ---------- Garde-fous : pas d'argent facile ----------
   On note ce qu'un joueur a coûté et quand il est arrivé. Un renvoi rapporte la moitié de la valeur actuelle du joueur
   (07/12, demande de Juju : même un joueur venu gratuitement doit valoir quelque chose), mais rien du tout avant 5 matchs
   du club (qu'il les ait joués ou non) ; un joueur venu gratuitement, dès qu'il a joué un match pour le club.
   Un joueur qui n'a pas encore joué pour le club ne peut pas non plus être mis sur la liste des transferts. */
const MATCHS_AVANT_REVENTE=2; /* 01/01 (Juju) : 5 → 2 */
/* ---------- 18/12 (MAJ inter saison 1-2, étape 6, corrigée le 18/12 avec Juju) : LE CIMETIÈRE ET LES MORTS-VIVANTS DE KROM ----------
   Les RELIQUES, ce sont UNIQUEMENT les six pièces du corps de Krom (S.reliques). Le nécromancien n'a pas de reliques à lui.
   Chaque joueur mort va au Cimetière (S.cimetiere : sa fiche complète, son épitaphe). Tant que Krom dort, il ne s'y passe RIEN (aucun texte
   n'évoque de résurrection, de nécromancien ni de Krom).
   Quand un club réunit les six pièces, Krom se présente à sa porte (reveilKrom) : à partir de là (S.mvDebloques, pour toujours), les morts se relèvent.
   Au réveil, tout le Cimetière d'un coup ; ensuite chaque nouveau mort, la nuit qui suit sa mort. Vorgath l'Exhumeur, SERVITEUR de Krom, mène le cortège.
   Les relevés deviennent des MORTS-VIVANTS (race « mortvivant », portrait img/mv/<poste>_<m|f>.jpg, ou le squelette d'une légende img/mv/leg, img/mv/amis ;
   même poste, force et robustesse en hausse, vitesse en baisse, fatigue plus lourde, salaire bas) et passent au mercato suivant ; leur ancien club a un rabais (NECRO.rabais).
   Un mort-vivant qui remeurt ne revient plus (on ne tue pas deux fois un mort… sauf au Wood Bowl). */
const NECRO={nom:'Vorgath l\'Exhumeur',rabais:.3,f:6,v:-6,rob:12,sal:.5,tours:4};
const EPITAPHES=['Il est mort comme il a joué : la tête la première.','Ici repose un joueur qui n\'a jamais reculé. Il n\'a jamais esquivé non plus.','Parti trop tôt, plaqué trop fort.','Il voulait finir sa carrière en beauté. Il l\'a finie en morceaux.','« J\'ai touché le ballon, monsieur l\'arbitre. » Ses derniers mots.','À notre regretté, qui a enfin trouvé un adversaire à sa taille : la mort.','Le vestiaire ne sera plus jamais aussi mal rangé.','Mort au champ d\'honneur, entre la ligne des 22 et la buvette.','Il a donné son corps au Wood Bowl. Le Wood Bowl l\'a gardé.','Un dernier plaquage, et puis plus rien.'];
const EPITAPHES_F=['Elle est morte comme elle a joué : la tête la première.','Ici repose une joueuse qui n\'a jamais reculé. Elle n\'a jamais esquivé non plus.','Partie trop tôt, plaquée trop fort.','Elle a donné son corps au Wood Bowl. Le Wood Bowl l\'a gardé.','« J\'ai touché le ballon, monsieur l\'arbitre. » Ses derniers mots.','Morte au champ d\'honneur, entre la ligne des 22 et la buvette.','Elle voulait finir sa carrière en beauté. Elle l\'a finie en morceaux.'];
/* les textes du serviteur de Krom (seulement après le réveil) */
const MV_RELEVE=[n=>'Cette nuit, une lueur verte a traversé le Cimetière. '+NECRO.nom+', serviteur de Krom, a frappé trois fois sur une tombe : '+n+' a quitté sa tombe, os et rancune compris. Au prochain mercato.',
  n=>NECRO.nom+' est passé au Cimetière avec sa lanterne et sa pelle. Quand il est reparti, la tombe de '+n+' était vide. On le reverra au mercato.',
  n=>'« Krom a besoin de bras », a grincé '+NECRO.nom+' devant la tombe de '+n+'. La terre a bougé. '+n+' sera au prochain mercato, avec moins de chair et plus de rancune.',
  n=>'Les gardiens du Cimetière jurent avoir entendu cliqueter des crampons cette nuit. La tombe de '+n+' est ouverte : direction le mercato, sous la conduite de '+NECRO.nom+'.'];
const mvActifs=S=>!!(S&&(S.mvDebloques||(S.reliques&&S.reliques.reveils>0)));
const hNecro=(S,sel)=>graine(((S.saison||1)*7919+(S.jour||0)*131+(sel|0)*17+9001)>>>0);
function necroDe(S){const N=S.necro||(S.necro={log:[],nuits:0});delete N.reliques;delete N.N;N.log=N.log||[];return N}
function necroLigne(S,t){const N=necroDe(S);N.log.unshift({s:S.saison,j:(S.jour||0)+1,t});N.log=N.log.slice(0,10);humains(S).forEach(T=>{const g=G(S,T);(g.lignesGaz=g.lignesGaz||[]).push(t)});if(S.multi&&typeof ligueNews==='function')ligueNews(S,t)}
function enterrer(S,T,p,jour){if(!p||p.temp||p.pret||p.mercenaire||p.krom||p.divin||p.pv==='avatar')return;
  const r=hNecro(S,p.id);const f=p.sexe==='f';const leg=detient(S,T,'jambeg') /* 19/12 : la Jambe gauche */;const ep=leg?EPITAPHES_LEG[Math.floor(r()*EPITAPHES_LEG.length)]:(f?EPITAPHES_F:EPITAPHES)[Math.floor(r()*(f?EPITAPHES_F:EPITAPHES).length)];
  const fiche=JSON.parse(JSON.stringify(p));['titulaire','auBanc','reserve','entr','gain','tj','impat','depart','enVente','offreV','cohesion','mortInfo'].forEach(k=>delete fiche[k]);
  (S.cimetiere=S.cimetiere||[]).push(Object.assign({p:fiche,club:T.id,clubNom:T.court,s:S.saison,j:jour,ep,deja:p.race==='mortvivant'},leg?{legende:true}:{}));
  if(p.race!=='mortvivant'&&mvActifs(S))releverCimetiere(S,false)} /* après le réveil de Krom seulement */
/* le relevé : un mort devient mort-vivant (sans passer par Krom ni son pouvoir : on reprend la règle des squelettes) */
function releverMort(S,c){const p=JSON.parse(JSON.stringify(c.p));ressusciter(S,p);
  /* 18/12 : une légende ou une légende de copain garde son squelette à elle (img/mv/leg, img/mv/amis) ; les autres prennent le portrait de leur poste */
  delete p.ressuscite;p.mortVivant={s:S.saison,club:c.club,clubNom:c.clubNom};p.mvOrigine=c.club;
  p.f=clamp((p.f||40)+NECRO.f,15,Math.max(p.f||0,95));p.v=clamp((p.v||40)+NECRO.v,10,99);p.cap=p.cap||{};STATS.forEach(k=>{p.cap[k]=Math.max(p.cap[k]||0,p[k])});
  if(p.h&&typeof p.h.c==='number')p.h.c=clamp(p.h.c+NECRO.rob,1,99);p.fatigueMV=1.25;p.forme=80;p.blesse=0;p.suspendu=0;p.titulaire=false;delete p.mort;
  p.sal=Math.max(1,Math.round(salaire(p)*NECRO.sal));p.age=(p.age||25);p.mvTours=NECRO.tours;return p}
/* les morts du Cimetière se relèvent (au réveil de Krom : tous ; ensuite : chaque nouveau mort). Rien tant que Krom dort. */
function releverCimetiere(S,reveil){if(!mvActifs(S))return null;const N=necroDe(S);const C=(S.cimetiere||[]).filter(c=>!c.releve&&!c.deja).sort((a,b)=>(b.legende?1:0)-(a.legende?1:0)); /* 19/12 : la Jambe gauche, ses morts d'abord */
  if(!C.length){if(reveil)necroLigne(S,'Au Cimetière du Wood Bowl, un vieil homme maigre a planté sa lanterne entre les tombes : '+NECRO.nom+', serviteur de Krom. « Le maître est revenu. Ceux qui tomberont désormais se relèveront. » Les fossoyeurs ont demandé une augmentation.');return null}
  const L=C.map(c=>{c.releve=S.saison;return releverMort(S,c)});(S.mvAttente=S.mvAttente||[]).push(...L);N.nuits=(N.nuits||0)+1;
  const noms=L.map(p=>p.nom).join(', ');
  if(reveil)necroLigne(S,'LA NUIT DES MORTS. Krom s\'est réveillé, et son serviteur '+NECRO.nom+' a fait le tour du Cimetière avec sa lanterne. La terre a craché ses morts : '+noms+' marche'+(L.length>1?'nt':'')+' de nouveau, os et rancune compris. Ils seront au prochain mercato. Leurs anciens clubs ont un rabais ; les autres, des cauchemars.');
  else L.forEach(p=>necroLigne(S,MV_RELEVE[Math.floor(hNecro(S,p.id*3+1)()*MV_RELEVE.length)](p.nom)));
  return L}
/* 18/12 : les sauvegardes du premier nécromancien (jauge de reliques à lui, Nuit du Nécromancien) : la jauge disparaît ; tant que Krom dort, personne ne s'est relevé */
function migrerNecro(o){if(!o||!o.teams)return;if(o.necro){delete o.necro.reliques;delete o.necro.N}
  if(!mvActifs(o)){o.mvAttente=[];(o.cimetiere||[]).forEach(c=>{delete c.releve});if(o.marche)o.marche=o.marche.filter(p=>!p.mortVivant);if(o.necro)o.necro.log=[]}}
/* SOLO : les morts-vivants s'ajoutent au marché (rabais pour leur ancien club), quelques tours au plus */
function mvAuMarcheSolo(S){if(!S.mvAttente||!S.mvAttente.length)return;const T=S.teams[0];
  S.mvAttente=S.mvAttente.filter(p=>!S.teams.some(X=>X.joueurs.some(q=>q.id===p.id))&&(p.mvTours=(p.mvTours||NECRO.tours)-1)>=0);
  S.mvAttente.forEach(p=>{const q=JSON.parse(JSON.stringify(p));q.libre=true;q.flou=0;q.vu={f:q.f,v:q.v,t:q.t,m:marge(q)};q.demande=Math.max(5,Math.round(valeur(q)*.7*(q.mvOrigine===T.id?1-NECRO.rabais:1)));(S.marche=S.marche||[]).push(q)})}

/* ---------- 18/12 (MAJ inter saison 1-2, étape 3) : VENDRE UN JOUEUR AU MERCATO, À SON PRIX ----------
   Avant, on ne récupérait presque rien (renvoi : la moitié de la valeur ; vente forcée). Désormais, depuis la fiche d'un de ses joueurs :
   « Mettre en vente » avec un prix de départ choisi entre 50 % et 150 % de sa valeur au marché (valeurVente).
   - LIGUE : le joueur entre au marché commun, aux enchères à l'aveugle, marqué « mis en vente par <club> » ; mise minimale = prix de départ ;
     il reste dans l'effectif (il joue) jusqu'au dépouillement ; on peut le retirer avant la clôture ; on ne mise pas sur son propre joueur.
     Au dépouillement : le gagnant (règle habituelle : 2e offre + 1, au moins le prix de départ) le reçoit, le VENDEUR touche le prix moins la commission
     de la ligue (VENTE.comm, 10 %). Sans mise valable, il reste au club (et reste en vente).
   - SOLO : les clubs de l'ordinateur font une offre de temps en temps, au prix ou en dessous selon sa valeur ; au prix, la vente se fait ; en dessous,
     l'offre attend votre réponse sur la fiche jusqu'au match suivant.
   Limites : 2 joueurs en vente à la fois, l'effectif minimum reste garanti, ni légende de copain, ni prêté, ni joueur de passage ; un joueur acheté ne se revend pas plus cher que son prix avant 2 matchs (bornesVente), un joueur arrivé autrement attend 1 match. */
const VENTE={min:.5,max:1.5,comm:.1,maxEnVente:2,chance:.55,offre:[.8,1.15]};
const valeurVente=p=>Math.max(5,Math.round(valeur(p)*PRIX_MARCHE*coefPrix(p)));
const bornesVente=p=>{const v=valeurVente(p),a=Math.max(1,Math.ceil(v*VENTE.min)),b=Math.max(2,Math.round(v*VENTE.max));if(!prixBloque(p))return[a,b];const m=Math.max(2,Math.min(b,p.cout));return[Math.min(a,m),m]};
const enVenteDe=T=>(T&&T.joueurs||[]).filter(p=>p.enVente&&!p.mort);
const legCopain=p=>!!(p&&p.leg&&typeof LEG_AMIS!=='undefined'&&LEG_AMIS.some(l=>l.id===p.leg));
function venteImpossible(S,T,p){if(!T||!p||!T.joueurs.includes(p))return'Ce joueur n\'est pas à vous.';
  if(p.loc)return p.nom+' est prêté par '+p.loc.nom+' : il n\'est pas à vous.';
  if(p.mort||p.pret||p.temp||p.mercenaire||p.krom||p.divin||p.pv==='avatar'||p.nouveau)return'Ce joueur ne peut pas être mis en vente.';
  if(legCopain(p))return'Une légende de copain ne se vend pas : elle est trop attachée au club.';
  if(tropRecent(p))return'Il vient d\'arriver : il pourra être vendu après le prochain match du club.';
  if(!p.enVente&&enVenteDe(T).length>=VENTE.maxEnVente)return'Deux joueurs en vente au plus à la fois.';
  if(!p.enVente&&T.joueurs.filter(x=>!x.mort).length-enVenteDe(T).length-1<MIN_EFFECTIF)return'Il vous faut au moins '+MIN_EFFECTIF+' joueurs qui ne sont pas en vente.';
  if(typeof huissiers==='function'&&huissiers(S,T))return'Les huissiers ont la main sur vos joueurs : pas de vente pour l\'instant.';
  return null}
function mettreEnVente(S,id,prix,T){T=T||humains(S)[0];const p=T.joueurs.find(x=>x.id===id);const e=venteImpossible(S,T,p);if(e)return{erreur:e};
  const[a,b]=bornesVente(p);const px=clamp(Math.round(Number(prix)||valeurVente(p)),a,b);
  p.enVente={prix:px,s:S.saison,j:S.jour||0};delete p.offreV;
  if(S.multi&&Array.isArray(S.marche)&&S.marche.length&&typeof annonceVente==='function'){S.marche=S.marche.filter(x=>!(x.vente&&x.id===p.id));S.marche.push(annonceVente(S,T,p))}
  return{ok:true,msg:p.nom+' est en vente : '+(S.multi?'mise minimale '+px+' po au marché commun.':'les clubs de l\'ordinateur ont jusqu\'aux prochains matchs pour faire une offre ('+px+' po demandés).')}}
function retirerVente(S,id,T){T=T||humains(S)[0];const p=T.joueurs.find(x=>x.id===id);if(!p||!p.enVente)return{erreur:'Ce joueur n\'est pas en vente.'};
  delete p.enVente;delete p.offreV;if(Array.isArray(S.marche))S.marche=S.marche.filter(x=>!(x.vente&&x.id===id));return{ok:true,msg:p.nom+' est retiré de la vente.'}}
const BREVES_VENTE=[
  (n,a,b,px)=>n+' quitte '+a+' pour '+b+' contre '+px+' po. Au vestiaire, on a organisé un pot de départ ; il n\'est resté que le pot.',
  (n,a,b,px)=>'Vente conclue : '+n+' passe de '+a+' à '+b+' pour '+px+' po. Le trésorier de '+a+' a compté les pièces trois fois.',
  (n,a,b,px)=>a+' encaisse '+px+' po : '+n+' file chez '+b+'. Les supporters ont gardé son maillot, par principe.',
  (n,a,b,px)=>n+' fait ses valises : '+b+' a sorti '+px+' po. '+a+' promet de bien dépenser l\'argent, c\'est-à-dire à la buvette.',
  (n,a,b,px)=>'Mercato : '+n+' change de vestiaire ('+a+' → '+b+', '+px+' po). Personne n\'a pleuré, sauf sa logeuse.',
  (n,a,b,px)=>b+' s\'offre '+n+' pour '+px+' po. Chez '+a+', on parle d\'une « affaire » ; chez '+b+', aussi. L\'un des deux se trompe.'];
function breveVente(S,n,a,b,px,k){return BREVES_VENTE[Math.abs((k|0)+(S.jour||0)+(S.saison||0)*7)%BREVES_VENTE.length](n,a,b,px)}
/* une vente conclue (ligue ou solo) : l'acheteur paie, le vendeur touche le prix moins la commission */
function conclureVente(S,V,A,p,prix){const comm=Math.round(prix*VENTE.comm),net=prix-comm;
  V.joueurs=V.joueurs.filter(x=>x!==p);V.liste=(V.liste||[]).filter(i=>i!==p.id);V.or+=net;A.or-=prix;
  delete p.enVente;delete p.offreV;delete p.reserve;delete p.auBanc;p.titulaire=false;p.entr='repos';if(!p.gratuit&&!p.leg)p.sal=salaire(p);arriver(p,prix);
  if(estH(A)){if(S.multi)recruter(S,A,p);else{A.joueurs.push(p);varierTetes(A,p)}}else A.joueurs.push(p);
  const t=breveVente(S,p.nom,V.court,A.court,prix,p.id);
  if(estH(V)){const g=G(S,V);(g.lignesGaz=g.lignesGaz||[]).push(t+' (vous touchez '+net+' po, commission '+(S.multi?'de la ligue':'de l\'agent')+' : '+comm+' po)')}
  if(estH(A)&&A!==V){const g=G(S,A);(g.lignesGaz=g.lignesGaz||[]).push(t)}
  if(S.multi&&typeof ligueNews==='function')ligueNews(S,t);
  return{net,comm,t}}
/* SOLO : les offres des clubs de l'ordinateur, une fois par journée (hasard à part : les matchs ne bougent pas) */
function ventesSolo(S){if(S.multi)return;const T=humains(S)[0];if(!T)return;
  enVenteDe(T).forEach(p=>{const r=graine(((S.saison||1)*7919+(S.jour||0)*131+p.id*17+4242)>>>0);delete p.offreV;
    if(T.joueurs.filter(x=>!x.mort).length-1<MIN_EFFECTIF)return;
    const ach=S.teams.filter(X=>!estH(X)&&X.joueurs.length<(typeof EFF_IA!=='undefined'?EFF_IA+2:12));if(!ach.length||r()>=VENTE.chance)return;
    const A=ach[Math.floor(r()*ach.length)],off=Math.round(valeurVente(p)*(VENTE.offre[0]+(VENTE.offre[1]-VENTE.offre[0])*r()));
    if(off>=p.enVente.prix)conclureVente(S,T,A,p,p.enVente.prix);
    else if(off>=p.enVente.prix*.7)p.offreV={club:A.id,clubNom:A.court,montant:off,s:S.saison,j:S.jour||0}})}
function accepterOffreVente(S,id,T){T=T||humains(S)[0];const p=T.joueurs.find(x=>x.id===id);if(!p||!p.offreV)return{erreur:'Plus d\'offre pour ce joueur.'};
  const A=S.teams.find(X=>X.id===p.offreV.club);if(!A)return{erreur:'Le club acheteur a disparu.'};if(T.joueurs.filter(x=>!x.mort).length-1<MIN_EFFECTIF)return{erreur:'Il vous faut au moins '+MIN_EFFECTIF+' joueurs.'};
  const r=conclureVente(S,T,A,p,p.offreV.montant);return{ok:true,msg:r.t}}
function arriver(p,cout){p.arr=0;p.jc=0;p.cout=Math.max(0,Math.round(cout||0));return p}
/* un joueur venu gratuitement : il suffit qu'il ait joué un match pour le club ; les autres attendent 5 matchs du club */
const gratuitDe=p=>!!p&&p.cout===0;
/* 01/01 (Juju) : ce sont les matchs du CLUB qui comptent depuis son arrivée (p.arr), plus ceux qu'il a joués lui-même (p.jc) : un joueur resté en réserve était
   invendable toute la saison (« attendez encore un match »). Un joueur ACHETÉ se revend tout de suite, mais pas plus cher qu'il n'a coûté avant 2 matchs ;
   un joueur arrivé autrement attend un match du club. */
const tropRecent=p=>!!p&&typeof p.arr==='number'&&p.arr<1&&!(p.cout>0);
const prixBloque=p=>!!p&&p.cout>0&&typeof p.arr==='number'&&p.arr<MATCHS_AVANT_REVENTE;
function indemnite(p){if(tropRecent(p)||p.pv==='avatar')return 0; /* l'Avatar repart sans rien demander */const v=Math.round(valeur(p)*.5);return typeof p.arr==='number'&&p.arr<MATCHS_AVANT_REVENTE&&!gratuitDe(p)?Math.min(v,p.cout||0):v}
function offresRecues(S,M){
  const moi=moiDe(S,M);const I=G(S,moi).inter;const out=[];
  /* chaque joueur n'est proposé qu'une fois aux autres clubs par intersaison : réécouter ne retire pas de nouvelles offres */
  I.tires=I.tires||[];I.recues=I.recues||[];
  moi.liste.forEach(id=>{const p=moi.joueurs.find(x=>x.id===id);if(!p||tropRecent(p)||I.tires.includes(id))return;I.tires.push(id);
    clubsIA(S).forEach(T=>{
      if(R()>.4)return;
      const manque=postesManquants(T).includes(p.poste);const v=valeur(p)*(manque?1.1:.92)/(T.gourmandise||1.15);
      const leur=T.liste.map(i=>T.joueurs.find(x=>x.id===i)).filter(Boolean).filter(x=>valeur(x)<=v+4);
      if(leur.length&&R()<.5){const q=pick(leur);out.push({de:T.id,club:T.court,veut:p.id,donne:q.id,po:Math.max(0,Math.round(v-valeur(q)))})}
      else out.push({de:T.id,club:T.court,veut:p.id,donne:null,po:Math.max(5,Math.round(v))});
    })});
  I.recues=I.recues.concat(out).slice(0,8);
  return I.recues;
}
function accepterOffre(S,k,M){
  const moi=moiDe(S,M);const I=G(S,moi).inter;
  const o=I.recues[k];if(!o)return'Offre introuvable.';
  const T=S.teams[o.de];const p=moi.joueurs.find(x=>x.id===o.veut);if(!p)return'Joueur introuvable.';
  const q=o.donne?T.joueurs.find(x=>x.id===o.donne):null;
  /* le joueur promis en échange a quitté ce club entre-temps : l'offre ne tient plus (sinon on céderait son joueur contre rien) */
  if(o.donne&&!q){I.recues=I.recues.filter(x=>x!==o);return'Le joueur proposé en échange n\'est plus dans ce club : l\'offre est annulée.'}
  if(moi.joueurs.length-1+(q?1:0)<MIN_EFFECTIF)return'Votre effectif tomberait sous 5 joueurs.';
  if(q&&effPlaces(moi)-placeBanc(p)+placeBanc(q)>MAX_EFFECTIF+EPS_PL)return'Votre effectif dépasserait '+MAX_EFFECTIF+' places : libérez-en une d\'abord.'; /* 13/12 : un rat (demi-place) échangé contre un joueur entier */
  if(I.faits>=MAX_ECHANGES)return'Vous avez déjà fait '+MAX_ECHANGES+' échanges cette intersaison.';
  moi.joueurs=moi.joueurs.filter(x=>x!==p);T.joueurs.push(p);p.titulaire=false;
  if(q){T.joueurs=T.joueurs.filter(x=>x!==q);arriver(q,valeur(q));moi.joueurs.push(q);q.titulaire=false;q.entr='repos';q.sal=salaire(q);varierTetes(moi,q);T.liste=T.liste.filter(i=>i!==q.id)}
  moi.or+=o.po;moi.liste=moi.liste.filter(i=>i!==p.id);I.recues=I.recues.filter(x=>x.veut!==p.id);I.faits++;
  I.journal.push(p.nom+' part à '+T.court+(q?' contre '+q.nom:'')+(o.po?(q?' et ':' contre ')+o.po+' po':''));
  return null;
}
/* 31/12 (Juju) : un joueur qui a fini la saison blessé a soigné sa blessure pendant la trêve : un match d'absence de moins à la reprise,
   mais il revient un peu moins en forme (convalescence, pas de préparation). Aucun tirage. */
const REPRISE_K={moins:1,forme:12};
function repriseBlesse(S,T,p){if(!p||p.mort||!(p.blesse>0))return;p.blesse=Math.max(0,p.blesse-REPRISE_K.moins);p.forme=clamp(p.forme-REPRISE_K.forme,5,90-REPRISE_K.forme);
  if(estH(T))echo(G(S,T),p.nom+' a passé la trêve à se soigner : '+(p.blesse?'encore '+pl(p.blesse,'match')+' d\'absence':(p.sexe==='f'?'elle est rétablie':'il est rétabli'))+', mais un peu court'+(p.sexe==='f'?'e':'')+' en forme.')}
function nouvelleSaison(S){return avecGraine(S,'nouvelleSaison',()=>nouvelleSaison0(S))}
function nouvelleSaison0(S){try{rangerAlmanach(S)}catch(e){} /* 28/12 */ try{S.teams.filter(estH).forEach(T=>majAlbum(S,T))}catch(e){}
  try{if(S.draftE&&!S.draftE.fini)depouillerEspoirs(S)}catch(e){if(typeof console!=='undefined')console.warn('espoirs',e)} /* 18/12 : la soirée de la draft, juste avant la reprise */
  if((S.vote&&S.multi))depouillerVote(S); /* LABO (13/12) : l'action de la saison, votée par les coachs */ /* LABO : l'album constate les départs de l'intersaison */
  const H=humains(S);
  if(S.po&&S.po.fin&&S.po.fin.champion!=null)S.champPO={s:S.saison,id:S.po.fin.champion}; /* 18/12 : le champion des playoffs reste connu */
  S.saison++;S.jour=0;S.fini=false;S.phase='saison';delete S.po;
  if(S.multi&&S.sansIA&&typeof enleverIA==='function')enleverIA(S); /* 30/12 (Juju) : la ligue sans club de l'ordinateur */
  /* LABO : l'ancien joueur devenu entraîneur touche son salaire à partir de sa deuxième saison */
  S.teams.forEach(T=>ROLE_IDS.forEach(r=>{const s=T.staff&&T.staff[r];if(s&&s.ancien&&!s.sal)s.sal=STAFF_SAL[s.niv]}));
  /* LABO : la loi de la saison (choisie à l'intersaison, sinon tirée au sort) */
  S.loi=null;if(happActif(S)){S.loi=S.loiProchaine||(S.loisChoix&&pick(S.loisChoix))||pick(Object.keys(LOIS))}S.loiProchaine=null;S.loisChoix=null;S.calendrier=S.multi?calendrierSaison(S):calendrier(6);H.forEach(T=>{G(S,T).inter=null});S.mouv=null;S.classFinal=null;
  S.teams.forEach(T=>{remiseAZero(T);T.dernier='';T.liste=[];T.joueurs.forEach(p=>{p.forme=clamp(p.forme+40,5,90);repriseBlesse(S,T,p);p.sb=0;p.sv=0;p.sm=0;p.sj=0;p.spd=0;p.sn=0;p.snb=0;p.suspendu=0})});
  H.forEach(T=>{G(S,T).choix={consigne:'normal',pot:false,marque:null,tactique:'equilibre'}});
  /* en ligue entre amis, les clubs de l'ordinateur ne recrutent pas de légende */
  if(!S.multi&&R()<.35){const r=legendeIA(S);if(r)choisirTitulaires(r.T)}
  H.forEach(T=>choisirTitulairesSiVide(T));
  hautNouvelleSaison(S);
  nouvelleCoupe(S);H.forEach(T=>{G(S,T).choix.coupeRot=false});
  S.marche=S.multi?marcheCommun(S):nouveauMarche(S);if(S.multi&&typeof renouvelerPrives==='function')renouvelerPrives(S);
  if(!S.multi)offresDeClubs(S);
  if(S.multi)renfortEteIA(S);
  preparerJournee(S);
}
/* LABO : la carrière d'entraîneur (solo). À chaque nouvelle saison, d'autres clubs de la division peuvent vous faire une offre :
   un club plus fort si votre dernier objectif est atteint, un club en détresse (mission sauvetage, avec prime) de temps en temps.
   Le coach part avec son encadrement, son carnet, sa maîtrise, son mur des légendes et son palmarès ; le club garde ses joueurs et sa caisse. */
function offresDeClubs(S){const moi=S.teams[0],o=S.objDernier;S.offresClub=null;if(S.saison<2)return;
  const autres=S.teams.filter(T=>T!==moi).sort((a,b)=>forceClub(b)-forceClub(a));if(!autres.length)return;const L=[];
  if(o&&o.ok&&forceClub(autres[0])>forceClub(moi))L.push({id:autres[0].id,type:'ambition'});
  if(R()<.5){const f=autres[autres.length-1];if(!L.some(x=>x.id===f.id))L.push({id:f.id,type:'sauvetage',prime:Math.round(60*(DIVS[S.div||4].argent||1))})}
  if(L.length)S.offresClub={saison:S.saison,liste:L}}
function accepterClub(S,id){const k=S.teams.findIndex(T=>T.id===id);if(k<1||!S.offresClub)return false;const off=S.offresClub.liste.find(x=>x.id===id);if(!off)return false;
  const A=S.teams[0],B=S.teams[k];const champs=['nom','court','couleur','or','pop','joueurs','liens','dr','liste','dernier'];
  champs.forEach(c=>{const t=A[c];A[c]=B[c];B[c]=t});
  A.joueurs.forEach(p=>{p.titulaire=false;delete p.temp});B.joueurs.forEach(p=>{p.titulaire=false});choisirTitulaires(A);choisirTitulaires(B);
  if(off.prime)A.or+=off.prime;
  S.coachCarriere=S.coachCarriere||[];S.coachCarriere.push({saison:S.saison,de:B.nom,vers:A.nom,type:off.type});
  S.offresClub=null;S.objPres=null;humains(S).forEach(T=>fixerObjectif(S,T));
  S.calendrier[S.jour].forEach(m=>m.forEach((id,i)=>{if(!estH(S.teams[id]))S.opts[id]=optsIA(S,id,m[1-i])}));humains(S).forEach(T=>preparerRapport(S,T));return true}
function choisirTitulairesSiVide(T){if(places(T.joueurs.filter(p=>p.titulaire&&dispo(p)&&!p.reserve))<NB_TIT-EPS_PL)choisirTitulaires(T)}

/* ---------- Ancienne sauvegarde (Brutball) ---------- */
function convertirPortraits(o){
  /* tous les portraits connus, joueurs ET joueuses (oublier les joueuses leur faisait perdre leur visage à chaque ouverture de la partie) */
  const tous=new Set(['humain_j5']); /* 27/12 (Juju) : ce visage est celui de La Jambe, plus donné à personne ; une vieille sauvegarde le garde */[PORTRAITS,PORTRAITS_F].forEach(P=>Object.values(P).forEach(d=>Object.values(d).forEach(l=>l.forEach(k=>tous.add(k)))));Object.values(PORTRAITS_MASTO).forEach(l=>l.forEach(k=>tous.add(k)));
  const conv=(race,t)=>{const k=typeof t==='string'?t:race+((race==='elfe'&&t===6)?2:(t||0));return tous.has(k)||k.includes('/')?k:race+'0'}; /* les légendes (leg/, amis/…) gardent toujours leur portrait */
  o.teams.forEach(T=>T.joueurs.forEach(p=>{p.tete=conv(p.race,p.tete)}));
  (o.marche||[]).forEach(p=>{p.tete=conv(p.race,p.tete)});
  (o.fame||[]).forEach(f=>{f.tete=conv(f.race,f.tete)});(o.morts||[]).forEach(f=>{if(f.race)f.tete=conv(f.race,f.tete)});
  /* doublons : on redistribue les visages */
  /* règle d'or : le visage d'un joueur d'un club humain ne change JAMAIS. Seuls les clubs de l'ordinateur cèdent le leur en cas de doublon. */
  const vus={};o.teams.forEach(T=>{if(estH(T))T.joueurs.forEach(p=>{vus[p.tete]=1})});
  o.teams.forEach(T=>{if(estH(T))return;T.joueurs.forEach(p=>{if(vus[p.tete]&&!p.leg&&!p.ressuscite){p.tete=null;p.tete=choisirPortrait(o,p.race,p.poste==='Magicien'?'mage':p.veteran?'veteran':'std',p.sexe,p.espece,p.mut)}vus[p.tete]=1})});
  /* réparation des parties abîmées par l'ancien défaut : une joueuse retrouve un portrait de joueuse (et un joueur, de joueur) */
  const estF=k=>/_f[sjv]\d+$/.test(k);
  const reparer=p=>{if(!p||p.leg||typeof p.tete!=='string'||!tous.has(p.tete))return;const f=p.sexe==='f';
    if(f!==estF(p.tete)&&(!f||aPortraitF(p.race,'std'))){p.tete=null;p.tete=choisirPortrait(o,p.race,typePortrait(p),p.sexe,p.espece,p.mut)}};
  o.teams.forEach(T=>T.joueurs.forEach(reparer));(o.marche||[]).forEach(reparer);
  /* une légende retrouve toujours son portrait (réparation : celles des amis perdaient le leur à l'ouverture de la partie) */
  const portraitLeg=p=>{if(p&&p.krom&&p.tete!==KROM_TETE)p.tete=KROM_TETE; /* Krom retrouve son portrait (15/12) */if(!p||!p.leg||typeof legendeDe!=='function')return;const L=legendeDe(p.leg);if(!L)return;const t=L.img||('leg/'+L.id);if(p.tete!==t)p.tete=t};
  o.teams.forEach(T=>T.joueurs.forEach(portraitLeg));(o.marche||[]).forEach(portraitLeg);(o.legAttente||[]).forEach(x=>portraitLeg(x&&x.p));
}
function vedettesV2(o){const f=p=>{if(p&&p.trait==='vedette'&&!p.vedV2&&!p.leg){p.vedV2=1;p.f=clamp(p.f+8,10,99);p.v=clamp(p.v+2,10,99);p.t=clamp(p.t+2,10,99);STATS.forEach(k=>{p.cap[k]=clamp(Math.max(p.cap[k]+8,p[k]),p[k],99)})}};(o.teams||[]).forEach(T=>T.joueurs.forEach(f));(o.marche||[]).forEach(f);if(o.inter&&o.inter.arrivees)o.inter.arrivees.forEach(a=>f(a&&a.p?a.p:a))}
function migrerCarriere(o){if(!o.teams)return;if(!o.div){o.div=4;o.divMax=4}(o.teams||[]).forEach(T=>T.joueurs.forEach(assurerCarriere));(o.marche||[]).forEach(assurerCarriere);if(o.inter&&o.inter.arrivees)o.inter.arrivees.forEach(a=>assurerCarriere(a.p));if(o.coupe===undefined){if(o.phase==='saison'&&(o.jour||0)<=2)nouvelleCoupe(o,true);else o.coupe=null}if(o.coupe&&o.coupe.invites)o.coupe.invites.forEach(T=>T.joueurs.forEach(assurerCarriere))}
/* LABO : les sauvegardes d'avant les 7 joueurs. La note Balle devient la Passe ; les Mains en sont déduites selon le poste et le peuple.
   Les clubs de l'ordinateur recrutent de quoi aligner leurs titulaires. */
const MN_POSTE={Cogneur:0,Coureur:6,Passeur:-8},MN_RACE={humain:0,orque:2,nain:-3,elfe:-1,elfenoir:3,gobelin:6};
/* la note Mains, essayée puis abandonnée dans le Labo : on l'efface des parties qui l'ont connue */
function mainsDe(p){if(!p)return;delete p.mn;if(p.cap)delete p.cap.mn;if(p.vu)delete p.vu.mn;if(p.entr==='mn')p.entr='t'}
/* LABO : chaque été, les cadors remplacent leur titulaire le plus faible par une recrue de haut niveau */
function renforcerCadors(S){if((S.div||4)>=4)return;const D=divDe(S);S.teams.forEach(T=>{if(estH(T)||!T.cador)return;
  const f=onzeDe(T).tit.filter(p=>!p.leg).sort((a,b)=>notePoste(a)-notePoste(b))[0];if(!f)return;
  const p=nouveauJoueur(S,pick(archDe(T).races),ri(D.ia[1]+2,D.ia[1]+5),{poste:f.poste});p.titulaire=f.titulaire;T.joueurs=T.joueurs.map(x=>x===f?p:x);varierTetes(T,p)})}
function marquerCadors(o){if(o&&!o.multi&&Array.isArray(o.teams)&&o.teams.length>2&&!o.teams.some(T=>T.cador)){const m=T=>T.joueurs.reduce((s,p)=>s+p.f+p.v+p.t,0)/Math.max(1,T.joueurs.length);o.teams.filter(T=>!estH(T)).sort((a,b)=>m(b)-m(a)).slice(0,2).forEach(T=>{T.cador=true})}}
/* LABO : des 41 schémas aux 13 signatures (carnets, maîtrise, plans en cours, historique) */
function migrerSig(o){const vrai=k=>!!TACTIQUES[k];const conv=k=>ALIAS_SIG[k]||k;
  (o.teams||[]).forEach(T=>{const st=T.strat;if(!st)return;
    if(!st.sigV){st.sigV=1;
      st.carnet=[...new Set((st.carnet||[]).map(conv))].filter(k=>SCHEMAS[k]||ETATS_SECRETS[k]);
      st.vus=[...new Set((st.vus||[]).map(conv))].filter(k=>SCHEMAS[k]);st.rum=[...new Set((st.rum||[]).map(conv))].filter(k=>SCHEMAS[k]||ETATS_SECRETS[k]);
      ['xp','max'].forEach(f=>{const n={};Object.entries(st[f]||{}).forEach(([k,v])=>{const c=conv(k);if(vrai(c))n[c]=Math.max(n[c]||0,v)});st[f]=n});
      const d={};Object.entries(st.der||{}).forEach(([k,v])=>{const c=conv(k);if(vrai(c))d[c]=Math.max(d[c]||0,v)});st.der=d}
    if(!st.adopt){const L=SCHEMA_IDS.filter(k=>st.carnet.includes(k)&&(st.xp[k]||0)>0).sort((a,b)=>(st.xp[b]||0)-(st.xp[a]||0));st.adopt=L.length?[L[0]]:(st.carnet.find(k=>SCHEMAS[k])&&!(T.humain)?[st.carnet.find(k=>SCHEMAS[k])]:[])}});
  const fixe=c=>{if(!c)return;if(c.tactique)c.tactique=vrai(conv(c.tactique))?conv(c.tactique):'equilibre';if(c.mt)Object.keys(c.mt).forEach(k=>{const t=conv(c.mt[k]);c.mt[k]=vrai(t)?t:null});if(!c.sig)c.sig={}};
  fixe(o.choix);(o.teams||[]).forEach(T=>{if(T.gest)fixe(T.gest.choix)});
  (o.hist||[]).forEach(h=>(h.o||[]).forEach(x=>{if(x&&x.t){const t=conv(x.t);x.t=vrai(t)?t:'equilibre'}}))}
/* 19/12 : les pièces de Krom passent aux dons et malédictions : plus de « +6 % en défense » dans le journal des pièces, pas de trace temporaire, le premier murmure du Casque */
function migrerPieces(o){if(!o||!o.teams)return;delete o._detPieces;if(o.reliques&&Array.isArray(o.reliques.log))o.reliques.log=o.reliques.log.map(t=>typeof t==='string'?t.replace(/\s*\([^()]*% en (?:défense|attaque)[^()]*\)/g,''):t);
  if(!o.enLigue)try{murmureCasque(o)}catch(e){}}
function migrerLabo(o){[o].concat(o.multi?(o.teams||[]).map(T=>T.gest).filter(Boolean):[]).forEach(g=>{if(g&&!g.sponsor&&g.offresSponsor&&(g.offresSponsor.length<4||g.offresSponsor.some(id=>{const x=sponsorDe(id);return!x||x.ancien})))g.offresSponsor=offresSponsor()}); /* 15/12 : une partie en cours retrouve les 4 sponsors */migrerSig(o);migrerNecro(o);try{completerIntersaison(o)}catch(e){} /* 18/12 (étape 8) */migrerPieces(o); /* 19/12 : pièces de Krom (dons et malédictions) */if(typeof remonterLegendes==='function')remonterLegendes(o);releverPlafonds(o); /* 18/12 : nouveaux plafonds, une fois */migrerMaitrise(o); /* 21/12 : maîtrise des plans 0-100, une fois (S.maitV2) */migrerAutomatismes(o); /* 21/12 : automatismes, une fois (S.autoV1) */migrerVariantes(o); /* 21/12 : variantes déjà jouées, une fois (S.varV1) */migrerNeutre(o); /* 21/12 : famille neutre (S.neutreV1) */migrerXpPlan(o); /* 21/12 : maîtrise par stratégie (S.xpPlanV1) */migrerPm(o); /* 21/12 (E) : plans connus des joueurs, une fois (S.pmV1) */migrerCapitaine(o); /* 21/12 : le capitaine, une fois (S.brasV1) */
  marquerCadors(o);
  if(!o.teams)return;
  /* LABO : le trois-quarts a disparu ; il devient cogneur ou coureur selon ce qu'il fait le mieux */
  /* on fouille toute la sauvegarde : joueurs, marché, coupe, intersaison, styles de club, filtres… */
  const vus=new Set();const fouille=x=>{if(!x||typeof x!=='object'||vus.has(x))return;vus.add(x);
    /* 17/12 : le trois-quarts est revenu (nouveau poste, polyvalent) : un ancien trois-quarts redevient simplement un trois-quarts. Seul le style d'un club de l'ordinateur est corrigé. */
    if(x.style==='Trois-quarts')x.style='Cogneur';
    (Array.isArray(x)?x:Object.values(x)).forEach(fouille)};
  fouille(o);
  /* LABO : les anciens tableaux comptent pour la légende maison */
  /* les tableaux gagnés avant les légendes maison comptent ; ceux qui en ont deux ou plus entrent tout de suite dans la légende */
  /* recompté à chaque ouverture : un joueur reconnu au mur (même nom et même portrait, sinon même nom s'il est le seul à le porter) */
  if(o.fame){const parNom={},parTete={};o.fame.forEach(e=>{if(e.legM)return;const k=CRITERES.findIndex(c=>c.titre===e.titre);if(k<0)return;if(e.pid!=null)return;(parNom[e.nom]=parNom[e.nom]||[]).push(e);(parTete[e.nom+'|'+e.tete]=parTete[e.nom+'|'+e.tete]||[]).push(e)});
    const parId={};o.fame.forEach(e=>{if(!e.legM&&e.pid!=null){const k=CRITERES.findIndex(c=>c.titre===e.titre);if(k>=0)(parId[e.pid]=parId[e.pid]||[]).push(k)}});
    const homonymes={};o.teams.forEach(T=>T.joueurs.forEach(p=>{homonymes[p.nom]=(homonymes[p.nom]||0)+1}));
    o.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.mort)return;const anciens=parTete[p.nom+'|'+p.tete]||(homonymes[p.nom]===1?parNom[p.nom]:null)||[];
      const t=anciens.map(e=>CRITERES.findIndex(c=>c.titre===e.titre)).concat(parId[p.id]||[]);if(!t.length)return;
      if(t.length>(p.tab||0)){p.titres=t;p.tab=t.length}
      if(p.tab>=LEG_SEUIL&&!p.leg)promouvoirLegende(o,p,T)}))}
  /* les piliers d'avant les mastodontes deviennent des mastodontes (avec un visage d'espèce) */
  const masto=p=>{if(p&&p.poste==='Pilier'&&!p.espece&&!p.leg){p.race='mastodonte';p.espece=pick(ESPECE_IDS);p.sexe='m';p.tete=choisirPortrait(o,'mastodonte','std','m',p.espece)}};
  o.teams.forEach(T=>T.joueurs.forEach(masto));(o.marche||[]).forEach(masto);const tous=p=>mainsDe(p);
  o.teams.forEach(T=>{T.joueurs.forEach(tous);const g=T.gest||{};[g.marche,g.prets&&g.prets.liste].forEach(L=>(L||[]).forEach(tous));if(g.inter&&g.inter.arrivees)g.inter.arrivees.forEach(a=>tous(a.p))});
  (o.marche||[]).forEach(tous);if(o.prets&&o.prets.liste)o.prets.liste.forEach(tous);if(o.inter&&o.inter.arrivees)o.inter.arrivees.forEach(a=>tous(a.p));
  if(o.coupe&&o.coupe.invites)o.coupe.invites.forEach(T=>(T.joueurs||[]).forEach(tous));if(o.evt&&o.evt.p)tous(o.evt.p);
  (o.fame||[]).concat(o.morts||[]).forEach(tous);
  if(!o.labo7){o.labo7=1;
    o.teams.forEach(T=>{if(estH(T))return;const a=archDe(T);if(!a)return;
      while(T.joueurs.filter(p=>!p.mort).length<EFF_IA){const manque=postesManquants(T);const moy=T.joueurs.length?Math.round(T.joueurs.reduce((s,p)=>s+somme3(p)/3,0)/T.joueurs.length-50):0;
        const n=nouveauJoueur(o,pick(a.races),clamp(moy,-8,25),{poste:manque[0]||null});T.joueurs.push(n);varierTetes(T,n)}
      choisirTitulaires(T)})}
}
function migrer(o){
  if(!o)return null;courant(o);
  if(o.choix)uneMission(o.choix); /* 27/12 : une seule mission par joueur */
  migrerRapport(o);
  if(!o.multi&&o.teams&&o.graine==null)o.graine=graineDe(o); /* Labo 10/10 (t4) : la graine de la partie (anciennes sauvegardes : tirée de la partie elle-même, donc la même à chaque chargement) */
  /* saison découverte : les anciennes parties ont déjà tout le jeu */
  if(o.decouverte===undefined){o.decouverte=false;o.decAnn=9}
  if(o.entrMode===undefined&&o.teams)o.entrMode='conseil'; /* l'entraînement en un seul choix : « Conseillé » pour les parties d'avant */
  /* un joueur venu gratuitement avant les garde-fous ne doit rien rapporter à son renvoi */
  (o.teams||[]).forEach(T=>T.joueurs.forEach(p=>{if(p.gratuit&&typeof p.cout!=='number')p.cout=0}));rembourserParis(o);rajeunirVisages(o);migrerLabo(o);vedettesV2(o);migrerCarriere(o);if(o.teams&&o.teams[0])o.teams[0].joueurs.forEach(p=>{if(p.entr&&p.entr!=='repos'&&p.cap&&p[p.entr]>=p.cap[p.entr])p.entr=conseilEntr(p)});if(o.v===3){o._sexe=o._sexe||{};o.teams.forEach(T=>T.joueurs.forEach(p=>{if(!p.sexe)p.sexe='m';o._sexe[p.nom]=p.sexe}));convertirPortraits(o);o.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.sp===undefined){p.sp=ri(5,25);p.cap.sp=clamp(p.sp+ri(30,65),p.sp,99)}}));(o.marche||[]).forEach(p=>{if(p.sp===undefined){p.sp=ri(5,25);p.cap.sp=p.sp+40}});if(o.inter&&!o.inter.arrivees)o.inter.arrivees=genererArrivees(o);if(o.choix&&!o.choix.tactique)o.choix.tactique='equilibre';if(o.phase==='inter')o.teams.forEach(T=>T.joueurs.forEach(p=>{p.sj=0;p.suspendu=0}));return o}if(o.v!==2)return null;
  o.v=3;o.phase='saison';o.vus=[];o.histOr=[];o.inter=null;o.sponsor=null;o.offresSponsor=offresSponsor();o.candidats=candidatsStaff();
  o.choix={consigne:(o.choix&&o.choix.consigne)||'normal',pot:false,marque:null};
  const up=p=>{
    if(!p.poste){const a=p.f,b=p.v,c=p.t;p.poste=a>=b&&a>=c?'Cogneur':(b>=c?'Coureur':'Passeur')}
    if(!p.cap){p.cap={};STATS.forEach(k=>{p.cap[k]=clamp(p[k]+ri(2,9),p[k],99)})}
    if(p.tete===undefined)p.tete=0;
    ['pd','spd','sn','snb','saisons'].forEach(k=>{if(p[k]===undefined)p[k]=0});
    if(!p.entr)p.entr='repos';p.sal=salaire(p);
  };
  o.teams.forEach(T=>{T.pop=T.id===0?35:40;T.staff=T.id===0?{}:staffIA();T.liste=[];T.joueurs.forEach(up)});
  (o.marche||[]).forEach(up);
  (o.fame||[]).forEach(f=>{if(f.tete===undefined)f.tete=0;if(!f.detail)f.detail=''});
  if(o.fini)passerIntersaison(o);
  o.marche=nouveauMarche(o);
  preparerJournee(o);
  try{calerGamins(o)}catch(e){} /* 31/12 */ return o;
}
if(typeof module!=='undefined')module.exports={};

/* ================= PRONOSTIC : simulation du prochain match =================
   On rejoue le prochain match des centaines de fois sur des copies des deux équipes,
   avec exactement le moteur du vrai match. Les choix secrets de l'adversaire sont tirés
   au sort comme le ferait l'ordinateur ; un stratège rend ce tirage plus précis. */
const PRONO_K={vrai:false,murmure:.5,contre:4,ami:'vu' /* 23/12 : 'hasard' = l'ancien tirage contre un ami (mesures) */}; /* 19/12 : voir optsAdvPronostic */
function optsAdvPronostic(S,adv,M){
  const moi=moiDe(S,M),g=G(S,moi),rap=g.rapport;const connu=!!(S.opts&&S.opts[adv.id]);
  /* 19/12 (Juju : « sans effort, ma barre ne descend pas sous 95 % ») : la barre, le « meilleur réglage » de Barnabus et les écarts affichés
     sur chaque plan lisaient les VRAIS choix secrets de l'ordinateur (S.opts) : il suffisait de prendre le plan qui montait la barre pour
     contrer à coup sûr son plan caché (+50 points). Désormais, pour un club de l'ordinateur, on ne sait que ce que sait l'éclaireur :
     son plan est tiré selon les tendances du rapport (tendancesAdv), sa consigne et ses ordres selon ses habitudes (un nouveau tirage, pas le vrai) ;
     le stratège (ci-dessous) et le murmure du Casque précisent ce tirage. PRONO_K.vrai = true rend l'ancien comportement (mesures). */
  let o;if(connu&&(PRONO_K.vrai||estH(adv)))o=Object.assign({},S.opts[adv.id]);
  else{o=(adv.id>=100?optsCoupe(adv):optsIA(S,adv.id,moi.id));if(niv(moi,'strat')<1){ /* 27/12 : sans stratège, ou avec un Médiocre, la barre ne sait rien de leur plan : un plan de base au hasard, une consigne au hasard (le dernier plan vu par le Médiocre vient plus bas) */
      const B=['equilibre','sol','contre','pressing','aerien','mur'];o.tactique=B[Math.floor(R()*B.length)];o.consigne=['prudent','normal','normal','brutal'][Math.floor(R()*4)];
      const mu=g.murmure;if(mu&&mu.plan&&TACTIQUES[mu.plan]&&mu.advNom===adv.court&&R()<PRONO_K.murmure)o.tactique=mu.plan}
    else if(!estH(adv)){if(niv(moi,'strat')<3){const w={prudent:1,normal:2,brutal:1};(S.hist||[]).filter(h=>h.d===adv.id||h.e===adv.id).slice(-6).forEach(h=>{const c=h.o&&h.o[h.d===adv.id?0:1].c;if(w[c]!=null)w[c]+=2});let x=R()*(w.prudent+w.normal+w.brutal);o.consigne=(x-=w.prudent)<0?'prudent':(x-=w.normal)<0?'normal':'brutal'} /* leurs consignes vues ; la réputation de leur entraîneur face à une équipe comme la vôtre : stratège Excellent */
      let td=null;try{td=tendancesAdv(S,adv,moi)}catch(e){td=null}
    const P=td&&td.p?Object.keys(td.p).filter(k=>TACTIQUES[k]&&td.p[k]>0):[],tot=P.reduce((s,k)=>s+td.p[k],0);
    if(tot>0){let x=R()*tot;o.tactique=P[P.length-1];for(const k of P){x-=td.p[k];if(x<=0){o.tactique=k;break}}}
    const mu=g.murmure;if(mu&&mu.plan&&TACTIQUES[mu.plan]&&mu.advNom===adv.court&&R()<PRONO_K.murmure)o.tactique=mu.plan}}
  /* 17/12 (Juju) : en ligue, on ne connaît pas les ordres d'un ami : la barre de chances envisage tous ses plans et toutes ses consignes,
     au lieu de supposer qu'il jouera comme l'ordinateur (c'est ce qui donnait des 85 % trop sûrs d'eux) */
  if(!connu&&typeof estH==='function'&&estH(adv)&&niv(moi,'strat')<1&&PRONO_K.ami!=='hasard')Object.assign(o,{pot:false,marque:null,marqueAuto:false,marqueur:null,plan:1,ordres:{}});
  else if(!connu&&typeof estH==='function'&&estH(adv)){
    if(PRONO_K.ami==='hasard'){o.tactique=TACTIQUE_IDS[Math.floor(R()*TACTIQUE_IDS.length)];o.consigne=['prudent','normal','brutal'][Math.floor(R()*3)]}
    else{/* 23/12 (pronostics, labo10/pronostics.md) : contre un ami, la barre était trop sombre (vraie ligue simulée : 36 % de victoires et 49 % de défaites annoncées
         pour 40,5 / 40,5 réelles). On lui prêtait les manies de l'ordinateur (marquage de votre meilleur joueur, pot-de-vin, préparation), un plan tiré parmi
         TOUS les plans du jeu et une consigne brutale une fois sur trois. Désormais : un coach sans a priori (ni marquage, ni pot-de-vin), et un plan et une
         consigne tirés d'après ce que tout le monde l'a vu jouer (ses 10 derniers matchs de l'historique public), avec un fond de plans de base. */
      const wt={},wc={prudent:1,normal:2,brutal:1};['equilibre','mur','contre','sol','aerien','pressing'].forEach(k=>{if(TACTIQUES[k])wt[k]=1});
      (S.hist||[]).filter(h=>(h.d===adv.id||h.e===adv.id)&&(h.s===S.saison||h.s===S.saison-1)).slice(-10).forEach(h=>{const x=h.o&&h.o[h.d===adv.id?0:1];if(!x)return;if(TACTIQUES[x.t])wt[x.t]=(wt[x.t]||0)+2;if(wc[x.c]!=null)wc[x.c]+=2});
      /* lui aussi prépare son match : le plan qui contre votre plan le plus joué récemment (vos 4 derniers matchs, publics) pèse davantage */
      {const n={};(S.hist||[]).filter(h=>h.d===moi.id||h.e===moi.id).slice(-4).forEach(h=>{const x=h.o&&h.o[h.d===moi.id?0:1];if(x&&TACTIQUES[x.t])n[x.t]=(n[x.t]||0)+1});
        const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];let c=null;try{c=top?contreDe(top):null}catch(e){c=null}if(c&&TACTIQUES[c]&&PRONO_K.contre>0)wt[c]=(wt[c]||0)+PRONO_K.contre}
      const tirer=W=>{const K=Object.keys(W),tot=K.reduce((a,k)=>a+W[k],0);let x=R()*tot;for(const k of K){x-=W[k];if(x<=0)return k}return K[K.length-1]};
      o={consigne:tirer(wc),tactique:tirer(wt),pot:false,marque:null,marqueur:null,plan:1,ordres:{}}}}
  /* la barre de chances croit le stratège à hauteur de sa confiance */
  if(rap&&rap.adv===adv.id&&R()<(rap.conf||0)){if(rap.tacPrediction&&TACTIQUES[rap.tacPrediction])o.tactique=rap.tacPrediction;if(rap.niv!==0)o.consigne=rap.prediction;if(rap.pot!==null&&rap.pot!==undefined)o.pot=rap.pot}
  return o;
}
function graine(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pronostic(S,choix,N,modif,M){const J=pronosticPas(S,choix,modif,M);if(!J)return null;for(let k=0;k<N;k++)J.pas();return J.bilan()}
/* 02/01/2027 (Juju : « que l'appli lag moins ») : le même calcul, match par match : l'écran le fait par petits morceaux sans se figer (calculDoux, jeu-rendu.js). Mêmes tirages, mêmes résultats. */
function pronosticPas(S,choix,modif,M){
  const moi=moiDe(S,M);
  const pm=prochainMatch(S,moi);if(!pm)return null;
  const adv=pm.adv,dom=pm.dom;
  const gelMoi=JSON.stringify(moi),gelAdv=JSON.stringify(adv),rap=G(S,moi).rapport;
  const xpAdv=PRONO_K.vrai?null:maitriseEstimeeProno(S,adv); /* 21/12 : leur maîtrise des plans, estimée d'après leurs plans joués (jamais leurs secrets) */
  const potOk=moi.or>=coutPot(moi,S)&&!huissiers(S,moi);
  let v=0,n=0,d=0,bp=0,bc=0,bl=0,k=0;
  const pas=()=>{const vraiR=R,off=EXPL_OFF;EXPL_OFF=true;
  try{
    R=graine(7919*k+13);k++; /* mêmes tirages d'un réglage à l'autre : on compare à hasard égal */
    const A=JSON.parse(gelMoi),B=JSON.parse(gelAdv);if(xpAdv){const st=B.strat||{carnet:[],vus:[],dec:{},silence:0};B.strat=Object.assign({},st,{xp:Object.assign({},xpAdv),max:{}})}
    entrainer(A);entrainer(B);if(!estH(B))choisirTitulaires(B);if(modif)modif(A,B);
    const mo={consigne:choix.consigne,pot:!!choix.pot&&potOk,marque:choix.marque,marqueur:choix.marqueur||null,plan:1,tactique:choix.tactique||'equilibre',pression:!!pm.coupe||S.jour>=S.calendrier.length-2,coupe:!!pm.coupe,ordres:choix.ordres&&choix!==G(S,moi).choix?filtrerOrdres(moi,adv,choix.ordres):ordresValides(S,moi)};
    if(rap&&rap.adv===adv.id&&choix.consigne===rap.conseil&&R()<(rap.conf||0))mo.plan=1+K.plan[rap.niv+1]/100;
    if(mo.marque&&!B.joueurs.some(p=>p.id===mo.marque))mo.marque=null;
    const oa=Object.assign({},optsAdvPronostic(S,adv,moi),{pression:!!pm.coupe||S.jour>=S.calendrier.length-2,coupe:!!pm.coupe});
    const r=dom?simMatch(S,A,B,[mo,oa]):simMatch(S,B,A,[oa,mo]);
    const a=dom?r.score[0]:r.score[1],b=dom?r.score[1]:r.score[0];
    bp+=a;bc+=b;if(a>b)v++;else if(a<b)d++;else n++;
    bl+=r.st[dom?0:1].blSubies;
  }finally{R=vraiR;EXPL_OFF=off}};
  return{pas,bilan:()=>({v:v/k,n:n/k,d:d/k,bp:bp/k,bc:bc/k,bl:bl/k,N:k})};
}
/* Rapport de forces : attaque et défense moyennes de chaque camp, avec et sans bonus */
function rapportForces(S,choix,M){
  const moi=moiDe(S,M);
  const pm=prochainMatch(S,moi);if(!pm)return null;
  const adv=pm.adv;
  /* 22/12 : calcul sur des copies et à hasard fixé (comme le pronostic) : avant, les états du jour étaient retirés au sort à chaque affichage
     (les forces de « Vos chances » bougeaient toutes seules d'un rafraîchissement à l'autre) et le club était modifié au passage */
  const vraiR=R,off=EXPL_OFF;
  try{R=graine(7919*((S.saison||1)*100+(S.jour||0))+13);EXPL_OFF=true;
    const A=JSON.parse(JSON.stringify(moi)),B=JSON.parse(JSON.stringify(adv));
    const c1=camp(A,{consigne:choix.consigne,tactique:choix.tactique||'equilibre',marque:choix.marque},pm.dom);
    const c2=camp(B,{consigne:'normal',tactique:'equilibre'},!pm.dom);
    const n1=notes(c1),n2=notes(c2);
    return{moi:{att:n1.att,def:n1.def,etats:c1.etats,mal:c1.etatsMal},adv:{att:n2.att,def:n2.def,etats:c2.etats,mal:c2.etatsMal}};
  }finally{R=vraiR;EXPL_OFF=off}
}
/* Leviers : on change un seul réglage à la fois et on mesure l'effet sur les chances de gagner */
function leviersPronostic(S,choix,N,M){const J=leviersPas(S,choix,N,M);if(!J)return null;while(J.pas());return J.bilan()}
function leviersPas(S,choix,N,M){
  const moi=moiDe(S,M);
  const pm=prochainMatch(S,moi);if(!pm)return null;
  let base=null;const L=[],F=[[choix,null,r=>{base=r}]]; /* la file des réglages à rejouer, N matchs chacun */
  const essai=(groupe,nom,ch,modif,app)=>{F.push([ch,modif,r=>L.push({groupe,nom,app,v:r.v,n:r.n,d:r.d,bp:r.bp,bc:r.bc,bl:r.bl,dv:r.v-base.v,dbl:r.bl-base.bl})])};
  ['prudent','normal','brutal'].forEach(c=>{if(c!==choix.consigne)essai('Consigne','Consigne '+c,Object.assign({},choix,{consigne:c}),null,{consigne:c})});
  TACTIQUE_IDS.forEach(t=>{if(t!==(choix.tactique||'equilibre'))essai('Plan de jeu',TACTIQUES[t].nom,Object.assign({},choix,{tactique:t}),null,{tactique:t})});
  if(moi.or>=coutPot(moi,S)&&!huissiers(S,moi))essai('Arbitre',choix.pot?'Arbitre honnête':'Pot-de-vin ('+coutPot(moi,S)+' po)',Object.assign({},choix,{pot:!choix.pot}),null,{pot:!choix.pot});
  const men=menaceDe(pm.adv);
  if(choix.marque)essai('Marquage','Aucun marquage',Object.assign({},choix,{marque:null}),null,{marque:null});
  else if(men)essai('Marquage','Marquer '+men.nom,Object.assign({},choix,{marque:men.id}),null,{marque:men.id});
  const avant=onzeDe(moi).tit.map(p=>p.id).sort().join(',');
  const copie=JSON.parse(JSON.stringify(moi));choisirTitulaires(copie);
  if(onzeDe(copie).tit.map(p=>p.id).sort().join(',')!==avant)essai('Composition','Composition auto',choix,A=>choisirTitulaires(A),{compo:true});
  let i=0,k=0,J=null;
  return{total:F.length*N,fait:()=>i*N+k,pas(){if(i>=F.length)return false;if(!J)J=pronosticPas(S,F[i][0],F[i][1],moi);J.pas();if(++k>=N){F[i][2](J.bilan());J=null;k=0;i++}return i<F.length},
    bilan(){L.sort((a,b)=>b.dv-a.dv);return{base,leviers:L}}};
}

/* =====================================================================================
   LABO (03/12/2026) : l'espoir, les bonus à usage unique, les rancunes
   Trois idées tirées de Football Manager (l'espoir), Blood Bowl (le pari) et MPG (le regard des autres).
   ===================================================================================== */
/* un hasard à part, tiré d'une clé : il ne déplace aucun tirage des matchs */
function hasardDe(){let h=hachage(Array.prototype.join.call(arguments,'|'))||1;return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hz=function(){return hasardDe.apply(null,arguments)()};
const hzI=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const gaz=(g,t)=>{(g.lignesGaz=g.lignesGaz||[]).push(t)};
const ilElleP=(p,M,F)=>p&&p.sexe==='f'?F:M;

/* ---------- 1. L'espoir : le destin caché des jeunes ----------
   Chaque joueur de 21 ans ou moins reçoit un destin secret : le déclic (ses plafonds bondissent d'un coup, après un grand match),
   le plafond précoce (il a déjà presque tout donné), ou rien de spécial. Rien ne l'annonce : on le découvre en le faisant jouer. */
const DESTIN_P={normal:[.2,.18],commun:[.35,.05],bon:[.25,.1],grand:[.12,.04],phenomene:[.05,.04]};
function poserDestin(p){if(!p||p.destin||p.temp||p.pret||p.mercenaire)return;
  if(p.leg||p.ami||(p.age||25)>21){p.destin='normal';return}
  const pr=DESTIN_P[p.essai]||DESTIN_P.normal,r=hz('destin',p.id,p.nom);
  p.destin=r<pr[0]?'declic':r<pr[0]+pr[1]?'precoce':'normal'}
/* encore tout à prouver : jeune, et ni déclic ni plafond déjà survenus */
const jeuneIncertain=p=>!!p&&!p.leg&&!p.temp&&(p.age||25)<=23&&!p.declic&&!p.plafond;
const NOM_NOTE={f:'force',v:'vitesse',t:'adresse',sp:'spécialité'};
function declic(S,T,p){const r=hasardDe('declicK',p.id,S.saison,S.jour),k=STAT_POSTE[p.poste]||'f';let gk=0;
  Object.keys(p.cap).forEach(s=>{const g=s===k?hzI(r,11,16):s==='sp'?hzI(r,3,6):hzI(r,4,8);if(s===k)gk=g;p.cap[s]=clamp(p.cap[s]+g,p[s],Math.max(p[s],s==='sp'?99:capMax(p)))});
  p[k]=clamp(p[k]+3,10,p.cap[k]);p.forme=100;p.declic={s:S.saison,j:S.jour+1};delete p.mystere;return{k,g:gk}}
function plafonner(S,T,p){const r=hasardDe('plafondK',p.id,S.saison,S.jour);
  Object.keys(p.cap).forEach(s=>{p.cap[s]=Math.max(p[s],Math.min(p.cap[s],p[s]+hzI(r,1,3)))});p.plafond={s:S.saison,j:S.jour+1};delete p.mystere}
const etoilesTxt=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function suitesEspoir(S,resultats){
  /* le potentiel des gamins de la taverne se dévoile ; 31/12 : un match sur la feuille compte (terrain OU banc), pour ne pas forcer à aligner un joueur encore trop tendre */
  resultats.forEach(res=>[res.dom,res.ext].forEach((id,k)=>{const T=S.teams[id];if(!T||!estH(T))return;const g=G(S,T),o=onzeDe(T),L=new Set([...o.tit,...(o.reste||[])].map(p=>p.id).concat((res.joueurs[k]||[]).map(j=>j.id)));
    T.joueurs.forEach(p=>{if(!p.mystere||p.mort||!L.has(p.id))return;p.mystereJ=(p.mystereJ||0)+1;if(p.mystereJ<(p.mystereN||5))return;const v=revelerGamin(S,T,p);echo(g,v.t);gaz(g,v.t);
      if(v.top&&S.multi)ligueNews(S,'Une révélation chez '+T.court+' : '+p.nom+', '+p.age+' ans, sorti'+(p.sexe==='f'?'e':'')+' des essais de la taverne.')})}));
  resultats.forEach(res=>[0,1].forEach(k=>{const T=S.teams[k?res.ext:res.dom];if(!T)return;const H=estH(T),g=H?G(S,T):null;
    (res.joueurs[k]||[]).forEach(j=>{const p=T.joueurs.find(q=>q.id===j.id);if(!p||p.mort||p.temp)return;poserDestin(p);
      if(!jeuneIncertain(p))return;
      const r=hz('espoir',p.id,S.saison,S.jour);
      if(p.destin==='declic'){const nD=j.perf&&j.perf.n0!=null?j.perf.n0:j.note,ch=.05+(nD>=8?.22:nD>=7?.1:nD>=6?.03:0); /* 27/12 : l'ancienne note, le rythme des déclics reste le même */if(r>=ch)return;
        const x=declic(S,T,p);
        if(H){const t='LE DÉCLIC ! Après ce match, quelque chose a changé chez '+p.nom+' ('+p.age+' ans) : '+ilElleP(p,'il','elle')+' joue comme jamais. Son plafond en '+NOM_NOTE[x.k]+' bondit de '+x.g+' points, et ses autres plafonds suivent.';echo(g,t);gaz(g,t);
          if(S.multi)ligueNews(S,'Le déclic pour '+p.nom+' ('+T.court+') : '+ilElleP(p,'le gamin','la gamine')+' vient de changer de dimension.')}
        else if(p.refusePar!=null){const X=S.teams.find(q=>q.id===p.refusePar);if(X&&estH(X)){const t='Aïe. '+p.nom+', '+ilElleP(p,'le gamin','la gamine')+' que vous aviez laissé'+(p.sexe==='f'?'e':'')+' partir aux essais de la taverne, vient d\'avoir le déclic chez '+T.court+'.';echo(G(S,X),t);gaz(G(S,X),t)}}}
      else if(p.destin==='precoce'&&(p.matchs||0)>=4&&r<.06){plafonner(S,T,p);
        if(H){const t='Déception : '+p.nom+' semble avoir trouvé ses limites. Ses plafonds redescendent tout près de ses notes actuelles. Les anciens disent que ça arrive, même aux plus prometteurs.';echo(g,t);gaz(g,t)}}
    })}));
}

/* ---------- 2. Les essais de la taverne ----------
   Une fois par saison (à partir de la saison 2, comme les autres happenings), trois gamins du coin se présentent.
   On ne connaît ni leur potentiel ni leur destin : seulement une rumeur, plus ou moins fiable selon qui la colporte,
   et, avec un chineur, une estimation large. On en prend un, gratuitement ; son potentiel se dévoile en jouant. */
const ESSAIS_TIERS={commun:{cap:[8,12],w:38},bon:{cap:[15,20],w:34},grand:{cap:[23,29],w:20},phenomene:{cap:[32,40],w:8}}; /* 18/12 : à l'échelle des nouveaux plafonds (avant 3-6, 9-13, 16-21, 25-32) */
const ESSAIS_SOURCES=[['Sa mère jure',.3],['Le forgeron, qui n\'exagère jamais, affirme',.9],['Le tavernier raconte',.6],['Son grand-père, un peu sourd, assure',.35],['Le garde champêtre a vu de ses yeux',.8],['Les gamins du village répètent',.5],['La rebouteuse du village dit',.7],['Le curé, qui ne ment pas le dimanche, affirme',.65]];
const ESSAIS_EXPLOITS={
  Cogneur:[['a assommé un sanglier à mains nues','a déraciné le vieux chêne de la place, pour un pari','a renversé la charrette du meunier, avec le meunier dessus','a fait reculer le taureau du père Gaston d\'un coup d\'épaule'],
    ['aide son père à porter les sacs de farine','a gagné le bras de fer des moins de douze ans','ne recule jamais devant une oie','casse beaucoup de bûches, et parfois le billot']],
  Coureur:[['court plus vite que le facteur à cheval','a rattrapé un lièvre, puis l\'a relâché par pitié','fait le tour du village avant que la cloche ait fini de sonner midi','a semé les chiens du bailli, deux fois'],
    ['arrive toujours le premier à la soupe','a gagné la course en sac de la fête du village','court vite quand il y a des guêpes','n\'est jamais en retard à la messe']],
  Passeur:[['lance une pomme dans un seau à trente pas','a fait tomber le chapeau du bailli d\'un caillou, depuis le clocher','jongle avec cinq œufs sans en casser un','envoie le pain aux canards pile dans le bec'],
    ['vise assez bien les poules','a cassé moins de carreaux que les autres','lance les fers à cheval un peu mieux que son oncle','sait viser le seau, les jours sans vent']]
};
const estimeChineur=n=>n<0?null:n<=1?2:1; /* 31/12 : même le meilleur chineur garde un doute (avant : 0, tout était dit) */
/* 31/12 (Juju : « assez régulièrement, que ce soit un très bon élément qui se révèle au bout de 5 matchs… les joueurs râlent qu'ils sont trop faibles ») :
   le niveau d'un gamin suit celui de la ligue (avant : ≈ 48 au poste dans une ligue à 80), et PLUS D'UNE FOIS SUR DEUX (grand + phenomene) c'est une révélation.
   Tirages à part (hasardDe) : aucun match ne bouge, et les gamins déjà proposés ou pris sont recalés une seule fois (p.gamV2). */
const GAMIN_K={ecart:[-15,-10],solo:-14,poids:[['commun',.13],['bon',.27],['grand',.38],['phenomene',.22]],cap:{commun:[10,14],bon:[18,23],grand:[27,32],phenomene:[34,42]},
  revele:{commun:[0,1,0,0],bon:[2,4,0,2],grand:[5,8,2,4],phenomene:[8,11,4,6]}}; /* bond à la révélation : note principale (de, à), autres notes (de, à) */
function calerGamin(S,T,p){if(!p||p.gamV2||!p.essai)return p;const r=hasardDe('gamin',p.id,p.nom),main=STAT_POSTE[p.poste]||'f';let x=r(),tier='bon';for(const[k,w]of GAMIN_K.poids){if(x<w){tier=k;break}x-=w}
  const el=echelleLigue(S),but=el?el+hzI(r,GAMIN_K.ecart[0],GAMIN_K.ecart[1]):noteMediane(S)+GAMIN_K.solo;if(notePoste(p)<but||(el&&notePoste(p)>el-5))calerNote(p,but);
  /* un gamin a de la marge dans sa note principale : jamais plus de 12 au-dessus de son niveau, le reste va dans ses autres notes */
  if(p[main]>but+12){p[main]=but+12;for(let k=0;k<60&&notePoste(p)<but-1;k++)STATS.forEach(z=>{if(z!==main)p[z]=clamp(p[z]+1,10,but+8)})}
  const c=GAMIN_K.cap[tier];Object.keys(p.cap).forEach(s=>{p.cap[s]=clamp(p[s]+hzI(r,c[0],c[1])+(s===main?3:0)-(s==='sp'?2:0),p[s],Math.max(p[s],s==='sp'?97:CAP_K.max))});
  p.essai=tier;p.capV2=1;p.gamV2=1;delete p.destin;poserDestin(p);
  const w=estimeChineur(niv(T,'chin'));if(w!=null){const s=clamp(etoilesPot(marge(p))+hzI(r,-1,1)*(w>1?1:0),1,5);p.estim=[Math.max(1,s-w),Math.min(5,s+w)]}else delete p.estim;
  return p}
function calerGamins(S){if(!S||!Array.isArray(S.teams)||S.phase==='draft')return;S.teams.forEach(T=>{if(!estH(T))return;const e=(G(S,T)||{}).vest;
  if(e&&e.k==='essais'&&Array.isArray(e.kids))e.kids.forEach(p=>calerGamin(S,T,p));T.joueurs.forEach(p=>{if(p.mystere&&p.essai)calerGamin(S,T,p)})})}
/* la révélation : au bout de quelques matchs sur la feuille, on sait enfin ce qu'il vaut, et les meilleurs font un bond */
function revelerGamin(S,T,p){const r=hasardDe('revele',p.id,p.nom),main=STAT_POSTE[p.poste]||'f',et=etoilesPot(marge(p)),b=GAMIN_K.revele[p.essai]||[0,0,0,0];let g=0;
  if(p.gamV2)STATS.forEach(s=>{const d=s===main?hzI(r,b[0],b[1]):hzI(r,b[2],b[3]),av=p[s];p[s]=clamp(p[s]+d,p[s],Math.max(p[s],p.cap[s]));if(s===main)g=p[s]-av});
  delete p.mystere;const il=ilElleP(p,'il','elle'),top=p.gamV2&&(p.essai==='grand'||p.essai==='phenomene');
  const t=top?'LA RÉVÉLATION ! '+p.nom+' ('+p.age+' ans), '+ilElleP(p,'le gamin','la gamine')+' de la taverne, cachait bien son jeu : potentiel '+etoilesTxt(et)+(g?', et déjà +'+g+' en '+NOM_NOTE[main]:'')+'. '+(p.essai==='phenomene'?'Un phénomène, à ne lâcher sous aucun prétexte.':'Un'+ilElleP(p,' très grand joueur','e très grande joueuse')+' en devenir.')
    :'On y voit plus clair : '+p.nom+' a un potentiel de '+etoilesTxt(et)+(g?', et '+il+' a déjà pris +'+g+' en '+NOM_NOTE[main]:'')+'.';
  if(top){p.forme=100;p.revele={s:S.saison,j:(S.jour||0)+1}}return{t,top}}
function creerEssais(S,T){
  const races={};jVest(T).forEach(p=>{if(RACE_IDS.includes(p.race))races[p.race]=(races[p.race]||0)+1});
  const fav=Object.keys(races).sort((a,b)=>races[b]-races[a])[0]||pick(RACE_IDS);
  const postes=['Cogneur','Coureur','Passeur'].sort(()=>R()-.5),nc=niv(T,'chin');
  return postes.map((poste,i)=>{const race=i===0?fav:pick(RACE_IDS);
    const p=nouveauJoueur(S,race,divDe(S).marche-7,{jeune:true,portrait:'jeune',poste});
    p.age=ri(16,18);visageJeune(S,p);const tier=wpick(Object.keys(ESSAIS_TIERS),x=>ESSAIS_TIERS[x].w),c=ESSAIS_TIERS[tier].cap,main=STAT_POSTE[poste];
    Object.keys(p.cap).forEach(s=>{p.cap[s]=clamp(p[s]+ri(c[0],c[1])+(s===main?3:0)-(s==='sp'?2:0),p[s],s==='sp'?97:CAP_K.max)});
    p.sal=1;p.essai=tier;p.mystere=true;p.mystereN=clamp(6-Math.max(0,nc),2,6);delete p.destin;poserDestin(p);
    const src=pick(ESSAIS_SOURCES),honnete=R()<src[1],fort=honnete?(tier==='grand'||tier==='phenomene'||(tier==='bon'&&R()<.5)):R()<.5;
    p.rumeur=src[0]+' qu\''+(p.sexe==='f'?'elle':'il')+' '+pick(ESSAIS_EXPLOITS[poste][fort?0:1])+'.';
    return calerGamin(S,T,p)})}
VEST.essais={titre:'Les essais de la taverne',cond:()=>false,cree(S,T){const kids=creerEssais(S,T);
  return{kids,texte:'Comme chaque saison, les gamins du coin se pressent à la Chope Fendue pour les essais. Trois sortent du lot. Ce qu\'ils valent vraiment ? Personne n\'en sait rien, mais plus d\'une fois sur deux, c\'est un futur grand qui se révèle après quelques matchs. Un seul peut rejoindre le club, gratuitement (1 po par match).',
    choix:kids.map((p,i)=>['k'+i,'Prendre '+p.nom]).concat([['non','Aucun cette année']])}}};
function essaisTaverne(S,M){const T=moiDe(S,M),g=G(S,T);
  if(g.vest||!vestActif(S)||g.essaisS===S.saison||S.phase!=='saison'||S.fini||((S.jour||0)<1&&!S.laboHapp))return false;
  g.essaisS=S.saison;const e=VEST.essais.cree(S,T);g.vest=Object.assign({k:'essais',titre:VEST.essais.titre},e);g.vestDernier='essais';return true}
function choisirEssai(S,T,e,v){const g=G(S,T);
  if(v==='non'){partirAilleurs(S,T,e.kids);return'Les trois gamins repartent vers la taverne. Peut-être que l\'un d\'eux fera carrière ailleurs…'}
  const q=e.kids[+String(v).slice(1)];if(!q)return null;
  if(effectifPlein(T)){g.vest=e;return'Effectif complet ('+MAX_EFFECTIF+' joueurs) : libérez une place, les gamins attendent jusqu\'au prochain match.'}
  q.titulaire=false;arriver(q,0);q.mystereJ=0;T.joueurs.push(q);varierTetes(T,q);
  partirAilleurs(S,T,e.kids.filter(x=>x!==q));
  return q.nom+' rejoint le club. Son vrai potentiel ? On le saura au bout de '+pl(q.mystereN,'match','matchs')+' sur la feuille (terrain ou banc).'}
/* un des gamins refusés tente sa chance ailleurs : on pourrait le regretter */
function partirAilleurs(S,T,L){const A=clubsIA(S).filter(X=>X.joueurs.length<EFF_IA+2);if(!L.length||!A.length)return;
  const q=pick(L),X=pick(A);q.refusePar=T.id;delete q.mystere;delete q.estim;q.titulaire=false;arriver(q,0);X.joueurs.push(q);varierTetes(X,q)}

/* ---------- 3. Les bonus à usage unique ----------
   Gagnés en coupe, après certaines victoires, avec une ambition réussie, ou achetés au colporteur de minuit.
   Le pari : quand les jouer. Trois au plus dans le sac. */
const BONUS={
  tonneau:{nom:'Tonneau de bière naine',quand:'match',desc:'Vos joueurs entrent sur le terrain en feu : +12 % en attaque, mais −6 % en défense.'},
  sorcier:{nom:'Sorcier de passage',quand:'match',desc:'Avant le coup d\'envoi, il foudroie le meilleur joueur adverse, qui manque le match (six fois sur dix). Trois fois sur dix il rate, et une fois sur dix l\'éclair revient sur un des vôtres.'},
  supporter:{nom:'Supporter fou',quand:'match',desc:'Dès que vous menez à partir de la 60e minute, il envahit le terrain : le match est arrêté, le score figé. Si vous ne menez jamais, il reste en tribune et le bonus est perdu.'},
  mercenaire:{nom:'Mercenaire d\'un soir',quand:'tout',desc:'Un solide cogneur rejoint l\'équipe pour le prochain match de championnat, puis repart. Gratuit.'},
  onguent:{nom:'Onguent du rebouteux',quand:'tout',desc:'Tout l\'effectif reprend 15 points de forme, et les blessés d\'un seul match sont remis sur pied.'}
};
const BONUS_IDS=Object.keys(BONUS),BONUS_MAX=3,PRIX_COLPORTEUR=25;
function donnerBonus(S,T,k,pourquoi){const g=G(S,T);if(!S.multi&&!S.enLigue&&S.decouverte&&S.saison===1&&(S.jour||0)<6)return null;/* saison découverte : le sac arrive avec les coups bas */g.bonus=g.bonus||[];g.bonusN=(g.bonusN||0)+1;
  k=k||BONUS_IDS[Math.floor(hz('bonusK',T.id,S.saison,S.jour,g.bonusN)*BONUS_IDS.length)];
  if(g.bonus.length>=BONUS_MAX){T.or+=8;const t=pourquoi+' : '+BONUS[k].nom+'. Votre sac est plein ('+BONUS_MAX+' bonus) : revendu 8 po.';echo(g,t);gaz(g,t);return null}
  g.bonus.push(k);g.bonusVu=true;const t=pourquoi+' : '+BONUS[k].nom+' rejoint votre sac de bonus (onglet Match).';echo(g,t);gaz(g,t);return k}
function retirerBonus(g,k){const i=(g.bonus||[]).indexOf(k);if(i>=0)g.bonus.splice(i,1);if(g.choix&&g.choix.bonus===k&&!(g.bonus||[]).includes(k))g.choix.bonus=null}
function utiliserBonus(S,k,M){const T=moiDe(S,M),g=G(S,T),b=BONUS[k];
  if(!b||!(g.bonus||[]).includes(k))return{erreur:'Ce bonus n\'est pas dans votre sac.'};
  if(S.phase!=='saison'||S.fini)return{erreur:'Les bonus se jouent pendant la saison.'};
  if(b.quand==='match'){if(g.choix.bonus===k){g.choix.bonus=null;return{msg:b.nom+' : on le garde pour plus tard.'}}
    const avant=g.choix.bonus;g.choix.bonus=k;return{msg:b.nom+' : prévu pour le prochain match de championnat.'+(avant&&BONUS[avant]?' ('+BONUS[avant].nom+' reste dans le sac : un seul bonus de match à la fois.)':'')}}
  if(k==='onguent'){let n=0;T.joueurs.forEach(p=>{if(p.mort)return;p.forme=clamp(p.forme+15,5,100);if(p.blesse===1){p.blesse=0;delete p.frais;n++}});retirerBonus(g,k);
    return{msg:'L\'onguent sent le chou et la menthe, mais il marche : +15 de forme pour tout le monde'+(n?', et '+pl(n,'blessé remis','blessés remis')+' sur pied':'')+'.'}}
  if(k==='mercenaire'){if(T.joueurs.some(p=>p.mercenaire))return{erreur:'Un mercenaire est déjà là.'};
    const p=nouveauJoueur(S,pick(['orque','humain','nain']),divDe(S).marche+6,{poste:'Cogneur'});p.sal=0;p.mercenaire=true;ceder(T,p);p.titulaire=true;T.joueurs.push(p);varierTetes(T,p);retirerBonus(g,k);
    return{msg:p.nom+' ('+RACES[p.race].nom.toLowerCase()+') jouera le prochain match de championnat, puis repartira.'}}
  return{erreur:'Bonus inconnu.'}}
/* le colporteur de minuit (solo) : il passe les nuits de marché de minuit */
function acheterBonus(S,M){const T=moiDe(S,M),c=S.colporteur;if(!c||c.j!==S.saison*100+S.jour)return{erreur:'Le colporteur est reparti.'};
  if(T.or<c.prix)return{erreur:'Il vous faut '+c.prix+' po.'};T.or-=c.prix;S.colporteur=null;donnerBonus(S,T,c.k,'Acheté au colporteur de minuit');return{msg:BONUS[c.k].nom+' est dans votre sac. Le colporteur disparaît dans la brume.'}}

/* ---------- 4. Les rancunes, qui naissent toutes seules ----------
   Un joueur blessé par un adversaire lui en veut (toujours après une blessure grave, une fois sur deux sinon) ;
   un joueur qui tue un des vôtres devient l'ennemi de tout votre vestiaire. Au match suivant, on le cherche.
   Entre deux clubs, la casse, les cartons et les matchs serrés font naître une rivalité, puis une haine : plus de coups, plus de public. */
const RIV={seuils:[10,20],noms:['','Rivalité','Haine féroce'],cast:[1,1.12,1.22],recette:[0,3,6],decroit:.65,
  desc:['','Les deux clubs ne se supportent plus : les coups pleuvent un peu plus (+12 % de charges), et le public vient en nombre.','Une haine qui dépasse le terrain : charges +22 %, recette record.']};
const cleRiv=(A,B)=>[A.nom,B.nom].sort().join('|');
function rivNiv(S,a,b){const A=S.teams[a],B=S.teams[b];if(!A||!B||!S.rivalites)return 0;const x=S.rivalites[cleRiv(A,B)];return x?x.niv||0:0}
const rancuneActive=r=>!!r&&(!_S||(r.s||0)>=(_S.saison||1)-1);
/* les anciens serments de vengeance (vendetta) deviennent des rancunes jurées */
function migrerVendetta(p){if(p&&p.vendetta){p.rancunes=noterRancune(p.rancunes,{id:p.vendetta.cible,nom:'?',club:'',s:(_S&&_S.saison)||1,sev:'serment'},3);delete p.vendetta}}
function rancuneDe(p,T,terrain){if(!p||p.temp)return null;
  migrerVendetta(p);for(const r of(p.rancunes||[]))if(rancuneActive(r)){const t=terrain.find(q=>q.id===r.id&&!q.temp);if(t)return{t,r,perso:true,jure:r.sev==='serment'}}
  if(T&&T.ennemis&&(p.poste==='Cogneur'||p.poste==='Pilier'||p.race==='elfenoir'))for(const r of T.ennemis)if(rancuneActive(r)){const t=terrain.find(q=>q.id===r.id&&!q.temp);if(t)return{t,r,perso:false}}
  return null}
function noterRancune(L,r,max){L=(L||[]).filter(x=>x.id!==r.id&&rancuneActive(x));L.unshift(r);return L.slice(0,max||3)}
function suitesRancunes(S,resultats){
  S.rivalites=S.rivalites||{};
  if(S.rivS!==S.saison){S.rivS=S.saison;Object.keys(S.rivalites).forEach(k=>{const x=S.rivalites[k];x.n=Math.round(x.n*RIV.decroit*10)/10;x.niv=x.n>=RIV.seuils[1]?2:x.n>=RIV.seuils[0]?1:0;if(x.n<1)delete S.rivalites[k]})}
  resultats.forEach(res=>{const Ts=[S.teams[res.dom],S.teams[res.ext]];let pts=Math.abs(res.score[0]-res.score[1])<=1?1:0;
    res.ev.forEach(e=>{
      if(e.k==='rouge'||e.k==='rouge2'){pts+=1;return}
      if(!['blesse','grave','mort'].includes(e.k)||e.fid==null||e.vid==null)return;
      const h=e.c,TA=Ts[h],TV=Ts[1-h];if(!TA||!TV)return;
      const fr=TA.joueurs.find(q=>q.id===e.fid),vi=TV.joueurs.find(q=>q.id===e.vid);
      pts+=e.k==='mort'?4:e.k==='grave'?2:1;
      /* une dette réglée */
      if(e.ranc){pts+=1;if(fr){if(e.ranc.perso)fr.rancunes=(fr.rancunes||[]).filter(r=>r.id!==e.vid);else TA.ennemis=(TA.ennemis||[]).filter(r=>r.id!==e.vid)}
        if(estH(TA))gaz(G(S,TA),e.ranc.perso?'Vengeance ! '+e.j+' n\'avait pas oublié ce que '+e.v+' lui avait fait. Dette réglée.':'Le vestiaire a vengé '+(e.ranc.nom||'les siens')+' : '+e.v+' sort sur civière.');
        if(estH(TV))gaz(G(S,TV),e.v+' a payé pour ce qu\''+'il avait fait à '+(e.ranc.perso?e.j:(e.ranc.nom||'l\'un des leurs'))+' : '+TA.court+' n\'oublie rien.')}
      if(!fr||!vi||vi.temp||fr.temp)return;
      if(e.k==='mort'){TV.ennemis=noterRancune(TV.ennemis,{id:fr.id,nom:fr.nom,club:TA.court,s:S.saison,vnom:vi.nom,mort:1},3);
        if(estH(TV))gaz(G(S,TV),'Le vestiaire n\'oubliera pas : '+fr.nom+' ('+TA.court+') a tué '+vi.nom+'. Tous vos cogneurs le chercheront au prochain match.')}
      else if(e.k==='grave'||hz('ranc',e.vid,e.fid,S.saison,S.jour)<.5){vi.rancunes=noterRancune(vi.rancunes,{id:fr.id,nom:fr.nom,club:TA.court,s:S.saison,sev:e.k},3);
        if(estH(TV)&&e.k==='grave')gaz(G(S,TV),vi.nom+' a une dent contre '+fr.nom+' ('+TA.court+'), qui l\'a envoyé'+(vi.sexe==='f'?'e':'')+' à l\'infirmerie. '+ilElleP(vi,'Il','Elle')+' ne l\'oubliera pas.')}
    });
    if(!Ts[0]||!Ts[1])return;const k=cleRiv(Ts[0],Ts[1]),x=S.rivalites[k]||(S.rivalites[k]={n:0,niv:0});x.n=Math.round((x.n+pts)*10)/10;
    const nv=x.n>=RIV.seuils[1]?2:x.n>=RIV.seuils[0]?1:0;
    if(nv>(x.niv||0)){x.niv=nv;const t=nv===2?'La rivalité entre '+Ts[0].court+' et '+Ts[1].court+' tourne à la haine féroce.':'Une rivalité est née : '+Ts[0].court+' et '+Ts[1].court+' ne se supportent plus.';
      Ts.forEach(T=>{if(estH(T))gaz(G(S,T),t+' '+RIV.desc[nv])});if(Ts.some(estH))ligueNews(S,t)}
    else x.niv=nv});
}
/* les comptes à régler avant un match (pour l'affiche et l'avant-match de la gazette) */
function comptesARegler(S,moi,adv){const L=[];if(!moi||!adv)return L;
  const niv=rivNiv(S,moi.id,adv.id);if(niv)L.push({k:'riv',t:RIV.noms[niv]+' avec '+adv.court+' : '+RIV.desc[niv]});
  const aj=adv.joueurs.filter(p=>!p.mort),mj=moi.joueurs.filter(p=>!p.mort);
  mj.forEach(p=>(p.rancunes||[]).filter(rancuneActive).forEach(r=>{const q=aj.find(x=>x.id===r.id);if(q)L.push({k:'nous',t:r.sev==='serment'?p.nom+' a juré de faire payer '+q.nom+' : rancune jurée, il le cherchera tout le match.':p.nom+' a une dent contre '+q.nom+', qui l\''+(r.sev==='grave'?'a gravement blessé':'a blessé')+' en saison '+r.s+'.'})}));
  (moi.ennemis||[]).filter(rancuneActive).forEach(r=>{const q=aj.find(x=>x.id===r.id);if(q)L.push({k:'nous',t:'Tout le vestiaire veut la peau '+deNom(q.nom)+', qui a tué '+r.vnom+'.'})});
  aj.forEach(p=>(p.rancunes||[]).filter(rancuneActive).forEach(r=>{const q=mj.find(x=>x.id===r.id);if(q)L.push({k:'eux',t:'Attention : '+p.nom+' en veut '+aNom(q.nom)+'.'})}));
  (adv.ennemis||[]).filter(rancuneActive).forEach(r=>{const q=mj.find(x=>x.id===r.id);if(q)L.push({k:'eux',t:'Attention : tout '+adv.court+' en veut '+aNom(q.nom)+', qui a tué '+r.vnom+'.'})});
  return L}

/* ---------- après chaque journée de championnat ---------- */
function suitesLabo3(S,resultats,mes){
  suitesEspoir(S,resultats);suitesRancunes(S,resultats);
  humains(S).forEach(T=>{const g=G(S,T),o=mes&&mes[T.id];
    /* le bonus joué est consommé, qu'il ait servi ou non */
    if(o&&o.bonus)retirerBonus(g,o.bonus);if(g.choix)g.choix.bonus=null;
    /* les cadeaux des supporters */
    const res=resultats.find(r=>r.dom===T.id||r.ext===T.id);if(!res)return;const i=res.dom===T.id?0:1,adv=i?res.dom:res.ext;
    if(res.score[i]<=res.score[1-i])return;
    const riv=rivNiv(S,T.id,adv)>=1||(!S.multi&&S.nemesis===adv),r=hz('cadeau',T.id,S.saison,S.jour);
    if(riv&&r<.4)donnerBonus(S,T,null,'Victoire contre votre rival : cadeau des supporters');
    else if(!riv&&r<(res.score[i]-res.score[1-i]>=3?.15:.06))donnerBonus(S,T,null,'Un supporter reconnaissant vous offre un cadeau');
  });
}

/* ===== LABO : fin de partie — la mission du chineur, les achats chez les rivaux, le Livre d'Or ===== */
/* La mission du chineur (solo) : contre une somme, votre chineur part chercher un joueur précis (poste, peuple),
   au niveau de VOTRE équipe. Il revient au bout de quelques journées avec deux candidats, à signer au prix du marché.
   Tirages sur une graine à part : les matchs ne changent pas. */
function niveauEquipe(T){const t=onzeDe(T).tit.filter(p=>!p.temp).map(p=>notePoste(p)).sort((a,b)=>b-a).slice(0,6);return t.length?Math.round(t.reduce((a,b)=>a+b,0)/t.length):50}
const chineDispo=(S,T)=>!S.multi&&!S.enLigue&&niv(T,'chin')>=0;
const delaiChine=T=>niv(T,'chin')>=3?1:2;
function coutChine(S,T){return 40+Math.round(Math.max(0,niveauEquipe(T)-50)*2.5)}
function lancerChine(S,T,poste,race){const g=G(S,T);if(!chineDispo(S,T))return'Il vous faut un chineur (onglet Club).';
  if(g.chine)return'Votre chineur est déjà en mission.';if(!POSTES[poste])return'Poste inconnu.';if(race&&!RACE_IDS.includes(race))race=null;
  if(poste==='Pilier')race=null;const c=coutChine(S,T);if(T.or<c)return'Il vous faut '+c+' po.';
  T.or-=c;g.chine={poste,race:race||null,fin:S.saison*100+(S.jour||0)+delaiChine(T),cout:c};g.depense=(g.depense||0)+c;return null}
function joueurSurMesure(S,T,poste,race,cible,sd){const R0=R,id0=S.nextId;let b=cible-55,p=null;
  const jeune=hz('chineJ',sd)<.3;try{for(let i=0;i<5;i++){R=graine(sd);S.nextId=id0;p=nouveauJoueur(S,race||pick(RACE_IDS),b,{poste,jeune});const d=cible-notePoste(p);if(Math.abs(d)<=1)break;b+=d}}
  finally{R=R0}S.nextId=id0+1;return p}
function avancerChine(S){if(S.multi)return;humains(S).forEach(T=>{const g=G(S,T),c=g.chine;if(!c||c.trouves)return;if(S.saison*100+(S.jour||0)<c.fin)return;
  const n=niv(T,'chin'),base=niveauEquipe(T),sd=(S.nextId||7)*31+S.saison*1009+(S.jour||0)*17;
  const L=[0,1].map(k=>{const h=hz('chine'+k,S.saison,S.jour||0);const p=joueurSurMesure(S,T,c.poste,c.race,base-2+Math.round(h*6)+n,sd+k*101);p.chine=true;return p});
  c.trouves=L;c.s=S.saison})}
const prixChine=p=>Math.round(valeur(p)*1.1);
function signerChine(S,T,id){const g=G(S,T),c=g.chine;if(!c||!c.trouves)return'Aucun candidat.';const p=c.trouves.find(x=>x.id===id);if(!p)return'Candidat introuvable.';
  if(!peutRecruter(S,T,p))return MSG_ATTENTE;const prix=prixChine(p);if(T.or<prix)return'Il vous faut '+prix+' po.';
  T.or-=prix;g.depense=(g.depense||0)+prix;delete p.chine;p.titulaire=false;p.sal=salaire(p);arriver(p,prix);recruter(S,T,p);g.chine=null;return null}

/* Acheter chez les rivaux (solo) : une offre qu'on ne refuse pas, mais chère, deux fois par saison au plus.
   Le club vendeur encaisse et recrute aussitôt un remplaçant ; il vous en garde rancune. */
const RIVAUX_MAX=2;
function prixRival(S,V,p){const top=V.joueurs.filter(x=>!x.temp).sort((a,b)=>puissance(b)-puissance(a)).slice(0,3).includes(p);
  const rg=(S.classFinal||classement(S)).findIndex(x=>x.id===V.id);return Math.round(valeur(p)*(2+(top?.6:0)+(rg>=0&&rg<3?.4:0)))+5*(p.etoiles||0)}
function achatRivalPossible(S,T,V,p){if(S.multi||S.enLigue)return'Pas en ligue entre amis.';if(!V||estH(V)||V===T)return'Ce joueur n\'est pas à vendre.';
  if(p.leg)return'Une légende ne se vend pas.';if(p.temp||p.pret)return'Il n\'est que de passage.';if(S.phase!=='saison'&&S.phase!=='inter')return'Le marché est fermé.';
  const g=G(S,T);if(((g.rivaux||{})[S.saison]||0)>=RIVAUX_MAX)return'Déjà '+RIVAUX_MAX+' achats chez les rivaux cette saison.';
  if(!peutRecruter(S,T,p))return MSG_ATTENTE;return null}
function acheterRival(S,T,V,id){const p=V&&V.joueurs.find(x=>x.id===id);if(!p)return'Joueur introuvable.';const e=achatRivalPossible(S,T,V,p);if(e)return e;
  const prix=prixRival(S,V,p);if(T.or<prix)return'Il vous faut '+prix+' po.';const g=G(S,T);
  T.or-=prix;V.or=(V.or||0)+Math.round(prix*.8);g.depense=(g.depense||0)+prix;(g.rivaux=g.rivaux||{})[S.saison]=((g.rivaux||{})[S.saison]||0)+1;
  V.joueurs=V.joueurs.filter(x=>x!==p);const R0=R;let q;try{R=graine((S.nextId||7)*13+p.id*7+S.saison);q=nouveauJoueur(S,pick(archDe(V).races),divDe(S).ia[1],{poste:p.poste})}finally{R=R0}
  q.titulaire=p.titulaire;V.joueurs.push(q);varierTetes(V,q);
  p.titulaire=false;delete p.auBanc;p.sal=salaire(p);arriver(p,prix);recruter(S,T,p);
  (V.rancune=V.rancune||{})[T.id]=S.saison;ligueNews(S,V.court+' lâche '+p.nom+' pour '+prix+' po : il file chez '+T.court+'. À '+V.court+', on ne pardonnera pas.');return null}

/* Le Livre d'Or : les grands exploits d'une carrière de coach, pour viser plus haut une fois tout gagné. */
const LIVRE=[
  {k:'roi',nom:'Le Roi',desc:'Gagner la Ligue des Rois.',test:S=>(S.titresD1||0)>=1},
  {k:'double',nom:'Le Doublé',desc:'Ligue des Rois et Coupe du Gourdin la même saison.',test:S=>(S.musee||[]).some(m=>m.titre&&m.coupe)},
  {k:'triple',nom:'Trois de suite',desc:'Trois titres de la Ligue des Rois d\'affilée.',test:S=>suiteTitres(S)>=3},
  {k:'cinq',nom:'La Main pleine',desc:'Cinq titres de la Ligue des Rois.',test:S=>(S.titresD1||0)>=5},
  {k:'dix',nom:'Le Siècle d\'or',desc:'Dix titres de la Ligue des Rois.',test:S=>(S.titresD1||0)>=10},
  {k:'invaincu',nom:'L\'Invaincu',desc:'Une saison de Ligue des Rois sans une seule défaite.',test:S=>(S.musee||[]).some(m=>m.invaincu)},
  {k:'handicap',nom:'Contre vents et marées',desc:'Champion de la Ligue des Rois avec au moins deux mises en jeu.',test:S=>(S.musee||[]).some(m=>m.titre&&(m.mises||0)>=2)},
  {k:'maestro',nom:'Le Maestro',desc:'Trois signatures au niveau « Signature ».',test:(S,T)=>SCHEMA_IDS.filter(k=>maitrise(T,k)>=3).length>=3},
  {k:'monde',nom:'Le Tour du monde',desc:'Six peuples différents dans l\'effectif.',test:(S,T)=>new Set(T.joueurs.filter(p=>!p.temp).map(p=>p.race)).size>=6},
  {k:'centurion',nom:'Le Centurion',desc:'Un joueur à 100 buts en carrière.',test:(S,T)=>T.joueurs.some(p=>(p.buts||0)>=100)},
  {k:'fidele',nom:'Le Fidèle',desc:'Un joueur dix saisons au club.',test:(S,T)=>T.joueurs.some(p=>(p.saisons||0)>=10)},
  {k:'mecene',nom:'Le Grand Train',desc:'2 000 po dépensées en missions du chineur et en achats chez les rivaux.',test:(S,T)=>(G(S,T).depense||0)>=2000,prog:(S,T)=>Math.min(2000,G(S,T).depense||0)+' / 2 000 po'}];
function suiteTitres(S){let n=0,b=0;(S.musee||[]).forEach(m=>{n=m.titre?n+1:0;b=Math.max(b,n)});return b}
function majLivre(S){if(S.multi||S.enLigue)return[];const T=humains(S)[0];if(!T)return[];const L=S.livre=S.livre||{},nv=[];
  LIVRE.forEach(x=>{if(L[x.k])return;let ok=false;try{ok=!!x.test(S,T)}catch(e){}if(ok){L[x.k]=S.saison;nv.push(x);T.pop=clamp((T.pop||50)+3,5,100)}});
  nv.forEach(x=>ligueNews(S,'Livre d\'Or : exploit « '+x.nom+' » pour '+T.court+'.'));return nv}

/* ===== LABO : l'album du club =====
   Chaque joueur qui a porté le maillot d'un club humain : sa carte, ses saisons, ses matchs et buts, son plus beau match, et son sort
   (toujours là, vendu ou parti, libéré, retraité, mort). Tenu dans G(S,T).album (en ligue : la gestion du club), mis à jour après chaque
   journée ; un départ est constaté à la journée suivante. Ne tire aucun nombre au hasard. */
function ficheAlbum(p,S){return{id:p.id,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,sexe:p.sexe,leg:p.leg||null,espece:p.espece||null,s0:S.saison,m:0,b:0}}
function majAlbum(S,T){const g=G(S,T),A=g.album||(g.album={}),ici=new Set();
  T.joueurs.forEach(p=>{if(p.temp||p.pret)return;ici.add(String(p.id));const a=A[p.id]||(A[p.id]=ficheAlbum(p,S));
    Object.assign(a,{nom:p.nom,tete:p.tete,poste:p.poste,m:Math.max(a.m||0,p.matchs||0),b:Math.max(a.b||0,p.buts||0),sais:p.saisons||0,et:p.etoiles||0,tab:p.tab||0,jal:(p.jalons||[]).map(x=>x.t).slice(-6)});delete a.fin;delete a.sort;delete a.chez});
  Object.values(A).forEach(a=>{if(ici.has(String(a.id))||a.fin)return;a.fin=S.saison;
    const mort=(S.morts||[]).find(m=>m.nom===a.nom&&(m.club===T.court||m.moi));
    const ret=(S.retires||[]).find(x=>x.nom===a.nom&&x.club===T.nom);
    const ailleurs=S.teams.find(U=>U!==T&&U.joueurs.some(q=>q.id===a.id));
    if(mort){a.sort='mort';if(mort.par)a.par=mort.par}else if(ret)a.sort='retraite';else if(ailleurs){a.sort='parti';a.chez=ailleurs.court}else a.sort='libere'});
  return A}
function albumMatch(S,T,r,i,jour){const A=majAlbum(S,T),adv=S.teams[i?r.dom:r.ext],sc=r.score||[0,0],moi=i?sc[1]:sc[0],eux=i?sc[0]:sc[1];
  (r.joueurs&&r.joueurs[i]||[]).forEach(j=>{const a=A[j.id];if(!a||typeof j.note!=='number')return;
    if(!a.top||j.note>a.top.n)a.top={n:j.note,s:S.saison,j:jour+1,adv:adv?adv.court:'?',sc:moi+'-'+eux}})}

/* LABO : Barnabus Crâne-Fêlé, joueur mythique (pilier, un match). Notes fixées, sans hasard ajouté au-delà de la création du joueur. */
function joueurBarnabus(S){const p=nouveauJoueur(S,'mastodonte',20,{poste:'Pilier',espece:'briscard',sexe:'m'});
  Object.assign(p,{nom:'Barnabus Crâne-Fêlé',f:93,v:52,t:68,sp:Math.max(p.sp||0,82),age:63,tete:'mythe/barnabus',mythe:'barnabus',mercenaire:true,sal:0,trait:'aucun',forme:100});
  if(p.cap){p.cap.f=93;p.cap.v=52;p.cap.t=68;p.cap.sp=Math.max(p.cap.sp||0,p.sp)}return p}
