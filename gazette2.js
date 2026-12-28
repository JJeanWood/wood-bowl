'use strict';
/* ================= WOOD BOWL · GAZETTE, LA FABRIQUE À PHRASES =================
   Les phrases sont assemblées à partir de morceaux interchangeables (début, action, fin).
   Chaque morceau est suivi par la mémoire anti-répétition : sur plusieurs saisons,
   on ne relit pas deux fois la même phrase. */

/* --- morceaux interchangeables, par catégorie --- */
const COMPO={
  but:[
    ["Sur une contre-attaque éclair, ","À la suite d'un cafouillage monumental, ","Profitant d'une bagarre générale, ","Après un rebond capricieux, ","Dans un nuage de poussière, ","Alors que l'arbitre renouait ses lacets, ","Sous une pluie de navets, ","Au terme d'une action confuse, ","Sur un ballon perdu par la défense {da}, ","Pendant que le public réclamait des saucisses, ","Au bout d'une chevauchée de quarante pas, ","Contre toute logique, ","Sans prévenir personne, ","Dans le dos d'une défense {da} occupée à se disputer, ","Au milieu des hurlements, ","Sur une relance hasardeuse {da}, ","Alors que la pluie redoublait, ","À peine la mêlée dispersée, ","Sur une touche jouée trop vite, ","Après trois rebonds sur des casques, ",""],
    ["{j} s'arrache","{j} jaillit de la mêlée","{j} fonce tête baissée","{j} se faufile entre deux colosses","{j} enjambe un défenseur à terre","{j} accélère comme un lièvre poursuivi par un orque","{j} encaisse un coup d'épaule sans broncher","{j} évite un plaquage d'un pas de danse","{j} récupère la balle à la lutte","{j} trottine tranquillement","{j} rebondit sur un adversaire","{j} traverse la défense {da} comme une flèche","{j} écarte un défenseur d'un revers de main","{j} feinte la passe","{j} se jette en avant","{j} déboule à toute vitesse","{j} surgit de nulle part","{j} file le long de la palissade","{j} se débarrasse de deux poursuivants","{j} coupe à travers le terrain"],
    [" et aplatit dans l'en-but."," et dépose la balle derrière la ligne."," et marque sous les hurlements."," et inscrit le point sans trembler."," et termine dans l'en-but, la balle collée au torse."," et marque, avant de saluer la foule d'un geste grossier."," et marque. Même le vendeur de bière applaudit."," et va marquer, à la stupéfaction générale."," et franchit la ligne en roulant sur lui-même."," et conclut d'un plongeon disgracieux mais efficace."," et marque en traînant un défenseur accroché à sa jambe."," et marque, puis embrasse un poteau."," et trouve l'en-but. Simple, brutal, efficace."," et marque avec un calme de moine."," et marque, puis fait trois fois le tour du terrain pour fêter ça."," et marque en tirant la langue à la tribune adverse."," et marque, sous le regard désabusé de la défense {da}."," et marque. Le barde officiel improvise déjà une chanson."," et marque, puis exige qu'on note la date."," et marque en glissant sur le ventre jusqu'aux pieds du public."]
  ],
  butPasse:[
    ["{p} arme le bras et envoie une passe lobée ; ","Passe à ras de terre de {p} ; ","{p} trouve un angle impossible ; ","D'une passe en cloche, {p} lance l'attaque ; ","{p} se débarrasse de la balle juste avant le plaquage ; ","{p} lance par-dessus la mêlée ; ","{p} glisse la balle entre deux paires de jambes ; ","{p} fixe la défense puis décale ; ","Sur un coup de génie de {p}, la balle file vers l'aile ; ","{p}, sans regarder, balance la balle vers l'avant ; ","{p} enroule une passe que les bardes chanteront longtemps ; ","Passe éclair de {p} ; ","{p} lance de toutes ses forces, en fermant les yeux ; ","{p} attend le dernier moment, puis libère la balle ; ","Longue passe de {p} d'un bout à l'autre du terrain ; ","{p} feinte de courir et lance ; "],
    ["{j} la cueille en pleine course et marque.","{j} n'a plus qu'à pousser la balle dans l'en-but.","{j} capte d'une main et file marquer.","{j} plonge, attrape, marque. Tout dans le même geste.","{j} contrôle de la poitrine et conclut.","{j} remercie d'un hochement de tête et aplatit.","{j} s'envole pour la saisir et retombe dans l'en-but.","{j} jongle deux fois, rattrape et marque.","{j} la reçoit sur le casque, puis dans les bras, puis dans l'en-but.","{j} termine le travail sans se poser de questions.","{j} conclut, puis désigne {p} du doigt pour partager la gloire.","{j} n'a qu'à courir. Il court. Il marque.","{j} l'attrape du bout des doigts et marque en équilibre.","{j} s'en saisit avant deux défenseurs {da} et marque.","{j} la bloque contre son ventre et fonce marquer.","{j} la récupère au rebond et va marquer."]
  ],
  occasion:[
    ["{j} se présente seul face à l'en-but","{j} file vers la ligne","{j} baisse l'épaule et fonce","{j} part en feintes","{j} récupère une balle en or","{j} s'échappe sur l'aile","{j} a la balle et le champ libre","{j} tente un coup de génie","{j} part à l'abordage","{j} déborde toute la défense","{j} surgit près de la ligne","{j} intercepte une passe {da}"],
    [", mais glisse sur une flaque suspecte.",", mais la balle lui file entre les doigts.",", mais se fait rattraper par un défenseur {da} en sabots.",", mais oublie de lever la tête et percute un poteau.",", mais s'arrête pour discuter avec un supporter.",", mais trébuche sur un casque abandonné.",", mais un défenseur {da} sort de nulle part et l'arrête.",", mais sa passe finit dans les mains de l'arbitre.",", mais lance si fort que la balle sort du stade.",", mais se retourne pour vérifier qu'on le regarde. Trop tard.",", mais la défense {da} referme la porte au dernier moment.",", mais s'emmêle les pieds de façon spectaculaire.",", mais un chien errant lui vole la balle.",", mais célèbre trop tôt et se fait reprendre la balle.",", mais trois défenseurs {da} lui tombent dessus en même temps.",", mais son lacet a d'autres projets."]
  ],
  sonne:[
    ["{j} envoie un coup d'épaule à {v}","De plein fouet, {j} percute {v}","{j} décroche une gifle monumentale à {v}","Contre la palissade, {j} plaque {v}","Comme une quille, {j} renverse {v}","{j} offre un coup de casque à {v}","{j} s'assoit littéralement sur {v}","{j} cueille au menton {v}","À pleine vitesse, {j} rentre dans {v}","{j} secoue {v} par le col"],
    [", qui voit des étoiles un bon moment.",", qui reste au sol en fredonnant une berceuse.",", qui se relève en appelant sa mère.",", qui se relève et repart du mauvais côté.",", qui demande à l'arbitre de noter la plaque du chariot.",". Sonné, {v} reste quand même sur le terrain.",", qui met trois minutes à retrouver ses jambes.",", qui jure avoir vu un dragon.",", qui tient debout par pure fierté.",", qui compte les nuages avant de se relever.",", qui salue un poteau en le prenant pour son entraîneur.",", qui continue de jouer avec un regard très lointain."]
  ],
  blesse:[
    ["{j} retombe de tout son poids sur {v}","{j} broie {v} dans un plaquage","{j} fauche {v} à hauteur de genoux","{j} piétine {v}, « sans le faire exprès », dit-il","{j} écrase {v} contre un poteau","{j} tord le bras de {v}","{j} percute {v} en pleine course","{j} envoie {v} dans la tribune"],
    [". Sortie sur civière : {n} d'absence.",". Le guérisseur annonce {n} d'absence.",". {v} est évacué en brouette, absent pour {n}.",". Diagnostic du rebouteux : {n} au repos.",". {v} quitte le terrain en boitant, pour {n}.",". On le reverra dans {n}, avec un bandage.",". Les brancardiers, ravis, l'emportent pour {n}.",". {v} manquera {n}, et une partie de sa dignité."]
  ],
  jaune:[
    ["Carton jaune pour {j}","L'arbitre sort le jaune devant {j}","Avertissement pour {j}","{j} écope d'un jaune","Jaune pour {j}","L'arbitre note {j} dans son petit carnet"],
    [", coupable d'un croc-en-jambe vicieux.",", pour un coup de coude « involontaire ».",", après une morsure bien placée.",", pour avoir contesté avec un gourdin.",", pour avoir tiré un maillot jusqu'à le déchirer.",", pour une simulation digne du théâtre royal.",", pour avoir confondu un genou et le ballon.",", pour avoir insulté l'arbitre en trois langues.",", pour un plaquage avec vingt pas d'élan.",", pour avoir chatouillé un adversaire pendant une mêlée.",", pour avoir caché la balle dans le casque d'un adversaire.",", pour un coup de tête qui a résonné jusqu'à la buvette."]
  ],
  ctx_ouvre:[["{e} ouvre le score","Premier sang pour {e}","{e} frappe d'abord","Le tableau s'anime pour {e}","{e} prend les devants","{e} débloque la situation","{e} fait sauter le verrou","{e} allume la première mèche","{e} trouve enfin la faille","Premier but du match pour {e}","{e} dégaine d'abord"],[" : {s}."," : {s}, et le public se réveille."," : {s}, ça y est."," : {s}. Il était temps."," : {s}. Les tribunes sortent de leur sieste."," : {s}, et la buvette se vide d'un coup."," : {s}. Enfin quelque chose à raconter."," : {s}, au grand soulagement des parieurs."," : {s}. {a} n'a rien vu venir."," : {s}, et un tambour se met à battre."," : {s}. Les mouchoirs s'agitent en tribune."]],
  ctx_egalise:[["Tout est à refaire","{e} égalise","Retour à égalité","{e} recolle au score","{e} remet les compteurs à zéro","{e} revient à hauteur","{e} répond aussitôt","{e} rétablit l'équilibre","{e} efface le retard","Égalisation {de}"],[" : {s}."," : {s}, le match est relancé."," : {s}, et ça repart pour un tour."," : {s}. On efface tout et on recommence."," : {s}, le public ne sait plus pour qui crier."," : {s}. Les parieurs déchirent leurs tickets."," : {s}, et l'entraîneur {da} mâchonne son chapeau."," : {s}, et tout le stade se lève."]],
  ctx_avantage:[["{e} prend l'avantage","{e} prend la main","{e} fait pencher la balance","{e} passe devant","{e} prend les commandes","{e} prend un temps d'avance"],[" : {s}."," : {s}, et ça se tend."," : {s}. Rien n'est joué."," : {s}. Le banc {da} se prend la tête à deux mains."," : {s}, et la tension monte d'un cran."," : {s}. Les ongles des supporters raccourcissent."," : {s}. Il reste du temps, et beaucoup de coups à donner."," : {s}. Quelqu'un en tribune a déjà commencé à chanter."]],
  ctx_ecart:[["{e} creuse l'écart","Le break pour {e}","{e} enfonce le clou","{e} s'envole","{e} prend le large","{e} déroule","{e} accélère","{e} met de la distance","{e} file vers la victoire","{e} ajoute une ligne au tableau"],[" : {s}."," : {s}. Ça sent le sapin pour {a}."," : {s}, et les supporters {da} rangent leurs drapeaux."," : {s}. on cherche ses jambes du côté {da}."," : {s}. Les supporters {da} regardent leurs chaussures."," : {s}, et quelqu'un en tribune réclame un remboursement."," : {s}. {a} ne sait plus où donner de la tête."," : {s}. Le gardien du stade commence à ranger les bancs."," : {s}, et la fanfare {de} attaque un air de fête."," : {s}. On sent {a} au bord de la rupture."," : {s}. Le reste ressemble à une formalité."," : {s}, et le bookmaker du coin ferme boutique."]],
  ctx_reduit:[["{e} réduit l'écart","{e} relève la tête","{e} y croit encore","{e} revient doucement","{e} sauve l'honneur","{e} grappille un but","{e} se rapproche","{e} refuse de mourir","{e} sonne la révolte"],[" : {s}."," : {s}, tout est encore possible."," : {s}. Le match n'est pas mort."," : {s}. Il reste un peu d'espoir."," : {s}, et les tribunes {de} se remettent à chanter."," : {s}. Ce n'est peut-être pas fini."," : {s}, et {a} commence à trembler."," : {s}. Les plus optimistes y croient."," : {s}, mais le temps presse."]]
};

/* --- titres assemblés --- */
const TITRES_COMPO={
  m1:[["Courte victoire {dW}","{W} s'impose d'un rien","{W} gagne sur le fil","{W} passe de justesse","Victoire étriquée {dW}","{W} l'emporte d'un souffle","Un but d'écart, et la joie {dW}","{W} gagne à l'économie"],[" face {aL}"," contre {L}"," devant {L}",""]],
  m2:[["Nette victoire {dW}","{W} s'impose sans trembler","Succès solide {dW}","{W} fait le travail","{W} maîtrise son sujet","Victoire propre {dW}"],[" face {aL}"," contre {L}",", {L} sans réponse",""]],
  m3:[["Démonstration {dW}","{W} sans pitié","Correction en règle","{W} roule sur tout le monde","Leçon de jeu {dW}","{W} déroule","Carnage signé {W}"],[" : {L} en charrette"," face {aL}",", {L} humilié"," : {L} rentre à pied",""]],
  nul:[["Dos à dos","Partage des points","Ni vainqueur ni vaincu","Statu quo","Match nul"],[" entre {A} et {B}",", {s}"," : seuls les guérisseurs ont gagné",""]]
};
const TITRES_PLUS={
  mort:["Le stade pleure {v}","{v} rejoint la grande tribune céleste","Adieu {v}, briseur de lignes","Larmes et chopes levées pour {v}","La ligue en deuil après la chute de {v}","Un dernier plaquage pour {v}"],
  remontada:["{W} revient de l'enfer face {aL}","Le grand retournement {dW}","Mené, {W} renverse tout","{L} se fait remonter, {W} jubile","Personne n'y croyait, sauf {W}","Remontada à la sauce {W}"],
  triple:["{j} signe un triplé","Trois buts pour {j}, la ligue à ses pieds","{j} franchit la ligne trois fois","Le récital de {j}","Coup du chapeau et chopes offertes : {j} régale"],
  tardif:["{W} arrache tout au bout du temps","Coup de massue final pour {L}","Le but de la dernière chance pour {W}","{W} y a cru jusqu'au bout","{W} s'impose au bout du suspense"],
  surprise:["Séisme : {W} fait tomber {L}","Petit poucet, grand cœur : {W} bat {L}","L'exploit {dW}","{L} glisse sur une peau de banane nommée {W}","Personne ne l'avait vu venir : {W} gagne"],
  rouges:["Les cartons pleuvent, {W} s'en sort","Un arbitre, des cartons, une victoire pour {W}","{W} gagne un match d'expulsions","Le rouge est mis, {W} l'emporte"],
  boucherie:["Champ de bataille : {W} reste debout","Les brancardiers ont fait des heures sup","{W} gagne, l'infirmerie déborde","Match de boucherie, victoire {dW}","On a joué au milieu des civières"],
  nul0:["Zéro à zéro, ronflements en tribune","Pas un but, pas un frisson","{A} – {B} : le néant","Les buts ont pris congé"],
  nulFou:["{s} : un match à ne pas montrer aux défenseurs","Feu d'artifice sans vainqueur entre {A} et {B}","But, but, but, et personne ne gagne","Les défenses en vacances, {s}"]
};
const CHAPOS_PLUS=["{n} spectateurs, deux bagarres en tribune et un match : {A} – {B}.","Il y avait {n} curieux, un ciel de plomb et une odeur de friture pour {A} – {B}.","{A} recevait {B} devant {n} spectateurs, dont un tiers à jeun.","Le stade affichait {n} entrées, et autant d'opinions sur l'arbitre, pour {A} – {B}.","Pour {A} – {B}, {n} spectateurs avaient apporté leurs propres légumes à lancer.","{n} spectateurs et une chèvre égarée ont assisté à {A} – {B}.","Ciel menaçant, bière tiède, {n} fidèles : décor planté pour {A} – {B}.","On s'est battu pour les places : {n} spectateurs ont vu {A} – {B}.","{A} – {B}, devant {n} spectateurs et une fanfare qui ne connaissait qu'un air.","{n} braves ont bravé la boue pour {A} – {B}. Ils ne l'ont pas regretté.","Le chroniqueur s'est installé entre deux ivrognes et {n} autres spectateurs pour {A} – {B}.","Le stade sentait la sueur et la soupe aux choux : {n} spectateurs pour {A} – {B}."];
const BREVES_PLUS=["Recherche : bénévoles pour ramasser les dents après les matchs. Gants fournis.","L'école de brancardiers recrute. Bras solides exigés, estomac aussi.","Un nain a déposé une réclamation : la balle est « trop ronde ».","Avis aux supporters : les catapultes restent interdites en tribune.","Le comité rappelle que l'arbitre n'est pas une cible. Officiellement.","Vente aux enchères d'un casque ayant appartenu à une légende. Odeur incluse.","Nouveau à la buvette : la saucisse de troll. Ne demandez pas.","Un elfe a écrit au journal pour se plaindre de la boue. Nous lui avons répondu par écrit, avec de la boue.","Les gobelins de la tribune sud ont volé le panneau de score. Retour espéré d'ici la fin de saison.","Rappel : il est interdit de parier sur son propre carton rouge.","Mariage en tribune samedi dernier. Le marié est reparti sur une civière, comme le veut la tradition.","Le guérisseur de la ligue est en vacances. Évitez de vous blesser jusqu'à mardi.","Concours du plus beau coquard : les inscriptions sont ouvertes.","Le stade va être repeint. En rouge, par économie.","Un ballon a été retrouvé dans la rivière. Personne ne le réclame.","Horoscope des cogneurs : Taureau, frappez. Bélier, frappez aussi.","La taverne du Gourdin Fêlé offre une chope à tout joueur qui marque. Les défenseurs boivent de l'eau.","Erratum : le joueur décédé la semaine dernière allait très bien. Il dormait.","Les bardes de la ligue annoncent un album. Douze chansons sur les genoux brisés.","Petite annonce : arbitre cherche amis. Sérieux s'abstenir.","Un supporter orque a appris à lire grâce à notre gazette. Il demande plus d'images.","Météo des tribunes : averses de bière en fin de match.","La ligue étudie l'interdiction des épées. Les orques étudient la ligue.","On recherche le propriétaire d'une jambe de bois oubliée au vestiaire visiteur.","Le vendeur de soupe propose une nouvelle recette : la soupe. Encore.","Club de lecture : ce mois-ci, « Mille façons de plaquer un elfe ».","Un gobelin a été élu supporter de l'année. Le jury était composé de gobelins.","Un nain réclame la propriété du terrain : son arrière-grand-père y aurait creusé un trou en 112.","Rubrique jardinage : comment faire repousser une pelouse piétinée par six orques.","Les mères des joueurs se sont constituées en association. Les arbitres tremblent."];
const VERDICTS_PLUS={
  victoireDomine:["Vous gagnez sans briller. Retenez le score, oubliez le reste.","Une victoire de voleur, mais les voleurs aussi ont des points.","Le match était à eux, le résultat est à vous. Ça arrive, et ça fait du bien."],
  victoire:["Bonne copie : du sérieux, de l'impact et ce qu'il fallait de réussite.","Victoire construite et méritée. L'entraîneur peut se servir une chope.","Une équipe qui joue juste et cogne au bon moment : c'était vous."],
  victoireLarge:["Écrasant. Même vos remplaçants se sont amusés.","Vous avez joué avec eux comme un chat avec une souris un peu lente."],
  nul:["Ni gloire ni honte. Un nul qui laisse un léger goût de bière tiède.","Chacun son point, chacun ses bleus.","Un nul honnête, ce qui est rare dans ce stade."],
  defaiteDomine:["Le jeu était chez vous, la chance chez eux. Rien à changer, tout à recommencer.","Vous méritiez au moins le nul. Le destin avait d'autres projets."],
  defaite:["Ils étaient meilleurs, il faut le reconnaître en serrant les dents.","Défaite sans appel, mais sans drame. On repart au travail.","Un jour sans. Il y en a dans toutes les saisons."],
  defaiteLarge:["Sévère leçon. Le vestiaire risque d'être silencieux ce soir.","Une soirée à oublier très vite, et à analyser très longtemps."]
};

/* --- branchement sur la gazette d'origine --- */
Object.keys(TITRES_PLUS).forEach(k=>{TITRES[k]=(TITRES[k]||[]).concat(TITRES_PLUS[k])});
CHAPOS.push(...CHAPOS_PLUS);BREVES.push(...BREVES_PLUS);
Object.keys(VERDICTS_PLUS).forEach(k=>{if(VERDICTS[k])VERDICTS[k].push(...VERDICTS_PLUS[k])});
Object.keys(VERDICTS).forEach(k=>VERDICTS[k]=VERDICTS[k].map(t=>t.replace(/le brutball/g,'le Wood Bowl').replace(/\{Eux\}/g,'eux'))); /* 18/12 (2c) : « {Eux} » restait tel quel à la buvette */

/* assemble une phrase morceau par morceau, en évitant les morceaux vus récemment */
function composer0(S,cat,table){
  const parts=(table||COMPO)[cat];
  /* LABO 10/10 (t5) : une citation déjà finie (« …on râle. ») ne reçoit pas de suffixe (« entre A et B ») : on tire quand même, pour garder le hasard */
  return parts.map((pool,k)=>choisir(S,'C'+cat+k+'_',pool)).reduce((t,x,k)=>k&&table===TITRES_COMPO&&/[.!?…»]\s*$/.test(t)?t:t+x,'');
}
/* 18/12 (étape 2c) : une phrase assemblée ne doit pas redonner, mot pour mot, une phrase déjà servie au même lecteur (ou, pour un récit partagé, à la ligue) :
   on retient la « forme » des phrases servies (sans les noms ni les chiffres : une petite empreinte, les 160 dernières) et on retire au besoin les morceaux (6 essais au plus). */
const gzEmpreinte=s=>{const k=s.toLowerCase().replace(/\{\w+\}/g,'').replace(/[^a-zàâäçéèêëîïôöûùüÿœæ]/g,'');let h=5381;for(let i=0;i<k.length;i++)h=((h*33)^k.charCodeAt(i))>>>0;return h.toString(36)};
const gzPhrases=t=>String(t).split(/(?<=[.!?…])\s+/).map(x=>x.trim()).filter(x=>x.length>=12);
function gzDejaLu(S,cle,t){const M=S.memo||(S.memo={});const v=M[cle]||[];return gzPhrases(t).filter(x=>v.includes(gzEmpreinte(x))).length}
function gzRetenir(S,cle,t,max){const M=S.memo||(S.memo={});const v=M[cle]||(M[cle]=[]);gzPhrases(t).forEach(x=>{const h=gzEmpreinte(x);const i=v.indexOf(h);if(i>=0)v.splice(i,1);v.push(h)});if(v.length>(max||160))v.splice(0,v.length-(max||160))}
function composer(S,cat,table){
  const cle=(typeof gzCle==='function'?gzCle('Z'+cat):'Z'+cat);const lect=typeof GZ_LECT!=='undefined'&&GZ_LECT?GZ_LECT.map(l=>'Z'+cat+'@'+l):[];
  let best=null,bn=1e9;
  for(let essai=0;essai<6;essai++){const t=composer0(S,cat,table);const n=gzDejaLu(S,cle,t)*2+lect.reduce((a,c)=>a+gzDejaLu(S,c,t),0)*3;if(n<bn){best=t;bn=n}if(!n)break}
  gzRetenir(S,cle,best);lect.forEach(c=>gzRetenir(S,c,best,60));return best;
}
function variante(S,cat,pool,table,part){
  const T=table||COMPO;
  const p=part||(T===COMPO&&COMPO[cat]?.92:({sonne:.9,ctx_ecart:.97,ctx_ouvre:.97,ctx_egalise:.97,ctx_avantage:.97,ctx_reduit:.97,blesse:.95,jaune:.9,occasion:.85}[cat]||.6)); /* 18/12 : les phrases assemblées (des centaines de combinaisons) presque toujours */
  if(T[cat]&&R()<p)return composer(S,cat,T);
  return choisir(S,cat,pool);
}

/* --- renforts pour les petites réserves de phrases (ajoutés au moment du tirage) --- */
const ANA={
  maladroit:["{j} tente une roulade de célébration et s'assomme sur le poteau.","{j} lance la balle à l'arbitre, par habitude.","{j} oublie dans quel sens il attaque, pendant dix bonnes minutes.","{j} se plaque lui-même. Les spécialistes cherchent encore comment.","{j} s'arrête net pour refaire son lacet au milieu d'une action.","{j} confond le ballon avec le casque d'un adversaire. Il marque presque.","{j} rate son entrée sur le terrain et finit dans la tribune.","{j} glisse sur une peau de banane lancée par ses propres supporters.","{j} prend un temps mort que personne ne lui a accordé.","{j} fait une passe parfaite. À un adversaire.","{j} perd son casque, puis sa chaussure, puis le fil du match.","{j} salue la foule au mauvais moment et se fait aplatir."],
  fetard:["{j} ({e}) a passé la nuit à chanter sous les fenêtres du maire. Il a joué en baillant.","{j} ({e}) s'est présenté avec un chapeau de paille et une chope. On lui a retiré la chope.","{j} ({e}) a fêté son anniversaire. Trois jours durant.","{j} ({e}) a perdu un pari à la taverne et joué avec une perruque.","{j} ({e}) sentait la bière à trente pas. Les adversaires l'évitaient.","{j} ({e}) a confondu le coup d'envoi avec le dernier verre."],
  grave:["{j} retourne {v} comme une crêpe. Le guérisseur sort sa grosse trousse : longue absence.","{v} rencontre {j} à pleine vitesse. Le choc s'entend jusqu'au village. Plusieurs semaines d'arrêt.","{j} ne laisse rien de {v}, ou presque. Cicatrice garantie, absence prolongée.","Collision effroyable entre {j} et {v}. Seul {j} se relève."],
  miracle:["{f} écrase {j}, qui se relève en demandant si c'était tout.","{j} reçoit {f} en pleine poitrine et ne bouge pas d'un pouce. {f} rebondit.","Le public grimace en voyant {f} percuter {j}. {j} sourit."],
  rouge:["{j} est expulsé pour avoir tenté de vendre l'arbitre à un marchand d'esclaves. Rouge, suspendu.","Rouge direct pour {j}, qui a mordu un adversaire, puis l'arbitre, puis un poteau.","{j} prend le rouge et part bouder en tribune, au milieu des supporters adverses.","Exclusion de {j}, qui a confondu plaquage et étranglement. Suspendu au prochain match."],
  rouge2:["{j} collectionne : deuxième jaune, donc rouge. Il sera suspendu au prochain match.","Deuxième avertissement pour {j}. L'arbitre sort le rouge avec un plaisir non dissimulé."],
  aveugle:["L'arbitre éternue au moment précis où {j} assomme un adversaire. Pas vu.","{j} commet une agression en pleine lumière. L'arbitre consulte ses comptes.","L'arbitre fixe intensément un nuage pendant le coup de {j}."],
  douce:["{j} marque pendant que l'arbitre signe des autographes.","Personne ne surveillait {j}. Personne. But.","{j} profite d'un lâcher de pigeons pour marquer."],
  penalty:["L'arbitre accorde une pénalité pour « intention de faute ». {j} remercie et la passe entre les poteaux.","Pénalité pour {e} après une chute de {j} digne d'un saltimbanque. Entre les poteaux."],
  sauvetage:["Le kiné de {e} réanime {j} avec une potion qui sent le marécage. Il survivra, mais la saison est finie pour lui."],
  scandale:["Coup de théâtre : l'arbitre est surpris avec une bourse marquée aux armes {de}. Remplacé sur-le-champ, et 20 po d'amende."],
  'att+':["Devant, vous avez fait mal : {o}.","Votre attaque a joué juste et vite, {o} à la clé.","Leur défense a passé l'après-midi à courir derrière vous ({o}).","Vos coureurs ont trouvé l'espace : {o}."],
  'att-':["Rien ne passait : {o} seulement.","Votre attaque s'est cassé les dents sur leur défense ({o}).","Vos porteurs de balle ont fini le match sous un tas de cogneurs : {o}."],
  'att=':["Votre attaque a fait jeu égal avec leur défense ({o}).","Attaque correcte, sans éclat : {o}.","Ni brillant ni ridicule devant : {o}."],
  'def-':["Votre défense a ressemblé à une passoire : {o}.","Ils sont passés comme ils voulaient : {o}.","Derrière, il manquait du muscle : {o}.","Votre arrière-garde a pris l'eau de toutes parts ({o})."],
  'def+':["Votre défense a fait un mur : {o}.","Derrière, personne ne passait ({o}).","Vos cogneurs ont fait le ménage : {o} seulement.","Solide comme une porte de forteresse : {o}."],
  'def=':["Défense honnête : {o}.","Votre défense a plié sans rompre : {o}.","Ni passoire ni forteresse : {o}."],
  etats:["Composition alignée : {c}. Bonus actifs : {e}.","{c} au coup d'envoi, avec ces bonus pour vous porter : {e}.","Vous avez aligné {c}, et profité de ces bonus : {e}.","Avec {c} sur le terrain, l'équipe tournait avec {e}."],
  fat:["Vos titulaires arrivaient rincés (forme {f}). L'entraînement a été trop dur.","Forme moyenne de {f} : vos joueurs ont fini le match à genoux.","Fatigue visible (forme {f}) : pensez au repos cette semaine."],
  brut:["Consigne brutale : {b} sorti(s) en face, contre {c} pour vous.","Vous avez cogné fort : {b} en face, et {c} récoltés.","Le plan « genoux » : {b} chez eux, {c} pour vous."],
  marqOk:["{n} n'a pas vu le jour, tant votre marquage était serré.","Bien joué : {n} n'a pas touché un ballon utile.","{n} a passé le match à se plaindre d'être suivi. Pas un but."]
};
const COMPO_BREVE=[
  ["Un supporter orque","La grand-mère d'un défenseur","Le mage de la ligue","Un troll de passage","Le cuisinier de la buvette","Un nain du comité","Le président d'un club rival","Un barde ivre","Une délégation de gobelins","Le gardien du stade","Un elfe noir en vacances","L'ancien arbitre de la ligue","Le vendeur de saucisses","Un sorcier à la retraite","La fanfare municipale","Un chevalier errant"],
  [" a été surpris à dévorer le ballon de rechange."," réclame l'interdiction des elfes le mardi."," propose un match en armure complète."," a volé la mascotte d'un club rival."," exige un stade couvert, « pour la soupe »."," milite pour un dragon comme arbitre."," voudrait des remises en jeu au trébuchet."," a parié sa maison sur le prochain match nul."," a écrit au journal pour se plaindre des cris."," jure avoir vu un ballon pondre un œuf."," a été retrouvé endormi dans l'en-but."," vend des morceaux de poteau « authentiques »."," a demandé la main de la mascotte."," lance une école de plaquage pour poneys."," a été élu « supporter le plus bruyant » par ses voisins."," propose de remplacer la balle par un chat. Refusé."," a perdu son dentier en tribune. Le premier qui le rapporte gagne une soupe."," a peint la ligne d'en-but en rose. Enquête en cours."," réclame une minute de silence pour sa chèvre."," a déposé une plainte contre la boue."]
];
const COMPO_CHAPO=[
  ["Sous un ciel bas,","Par un froid de canard,","Dans une odeur de saucisse grillée,","Sous une bruine tenace,","Au son d'une fanfare désaccordée,","Entre deux averses,","Par un soleil de plomb,","Dans un vacarme de cornemuses,","Sous les croassements des corbeaux,","Dans une brume à couper au couteau,","Par un vent à décorner les orques,","Dans la lumière rasante du soir,"],
  [" {n} spectateurs ont vu"," {n} braves ont assisté à"," {n} curieux se sont pressés pour"," les {n} fidèles du stade ont suivi"," {n} spectateurs, chope en main, ont suivi"," {n} supporters ont donné de la voix pour"],
  [" {A} – {B}."," le choc {A} – {B}."," l'affrontement entre {A} et {B}."," la rencontre {A} – {B}, sans regretter le voyage."," un {A} – {B} qui fera parler."," {A} – {B}, et quelques bagarres en prime."]
];
/* le tirage puise aussi dans les renforts, et la brève ou le chapeau sont parfois assemblés */
(function(){
  const base=choisir;
  choisir=function(S,cat,pool){
    if(cat==='breve'&&R()<.55)return COMPO_BREVE.map((p,k)=>base(S,'Cbr'+k+'_',p)).join('');
    if(cat==='chapo'&&R()<.55)return COMPO_CHAPO.map((p,k)=>base(S,'Cch'+k+'_',p)).join('').replace(/ à le /g,' au ').replace(/ à les /g,' aux ');
    const extra=ANA[cat];return base(S,cat,extra?pool.concat(extra):pool);
  };
})();

/* --- spécialités de peuple --- */
Object.assign(GAB,{
  garde:["{f} fonce sur {v}, mais {j} s'interpose et encaisse le choc à sa place.","{j} se jette devant {v} : la charge de {f} finit dans ses côtes. Garde du corps exemplaire.","« Pas lui ! » hurle {j}, qui prend le coup de {f} destiné à {v}.","{j} colle {v} comme une ombre. Quand {f} arrive, c'est {j} qui ramasse."],
  assassinat:["Dans l'ombre d'une mêlée, une lame brille un instant.","Personne n'a rien vu venir, et c'était tout l'intérêt.","Un sourire, une ombre, un geste bref :","{j} s'éclipse quelques secondes de l'action. Quand il revient,","Profitant d'un nuage de poussière,","Avec l'élégance d'un notaire qui signe un testament,","Un murmure dans le dos de {v}, puis plus rien :","Le public regarde le ballon. {j}, lui, regarde {v}."],
  esquive:["{f} charge {j}, qui fait un petit pas de côté. {f} finit dans la palissade.","{j} esquive la charge de {f} d'une pirouette, et salue la tribune.","{f} plonge sur {j}, qui n'est déjà plus là. Le public applaudit le ballet.","{j} se dérobe sous le bras de {f} comme une feuille au vent.","{f} fonce sur {j} et ne trouve que de l'air. Beaucoup d'air.","{j} évite {f} avec un entrechat que l'opéra royal lui envierait.","{f} frappe là où était {j} il y a une demi-seconde. Raté, et vexé.","{j} se baisse au dernier moment ; {f} plaque un spectateur."],
  increvable:["{f} démolit {j}, qui se relève, crache un caillou et reprend sa place.","{j} encaisse la charge de {f} sans un mot. Il demande juste qu'on recommence, pour vérifier.","{f} rebondit sur {j} comme sur une enclume.","{j} se fait aplatir par {f}, se redresse et réajuste sa barbe. Rien de cassé.","« C'était tout ? » demande {j} à {f}, qui se tient l'épaule.","{f} percute {j} de toutes ses forces. Seul {f} grimace.","Les brancardiers accourent pour {j}, qui les renvoie d'un geste agacé.","{j} prend le coup de {f} sur le casque. Le casque est mort, pas {j}."],
  armeOk:["{j} sort de son maillot une catapulte de poche. {v} reçoit une marmite en pleine tête : {n} d'absence.","{j} lâche un furet enragé dans les jambières de {v}. Évacuation, et {n} d'arrêt.","{j} allume une mèche et s'enfuit en ricanant. {v} n'a pas eu le temps : {n} à l'infirmerie.","Un piège à ours, posé par {j} pendant la mi-temps, se referme sur {v}. Absent {n}.","{j} actionne un soufflet à poivre géant au visage de {v}, qui sort en pleurant pour {n}.","Une pierre lancée par la fronde à ressort de {j} assomme {v} : {n} d'absence.","{j} fait rouler un tonneau de clous vers {v}. Le tonneau gagne : {n} d'arrêt."],
  armeRate:["{j} sort une machine pleine de ressorts. Elle fait « pschitt », puis un petit drapeau sort. Tout le monde attend. Rien.","La bombe de {j} fait long feu. Il la secoue, souffle dessus, et finit par la manger.","{j} brandit un engin terrifiant qui se transforme en parapluie. Il pleuvait, au moins.","L'arme secrète de {j} libère une nuée de papillons. Le public est ému.","{j} active son invention, qui joue une petite musique et s'arrête. L'arbitre applaudit poliment.","Le lance-pétard de {j} part dans la buvette. Le vendeur de soupe porte plainte."],
  armeBoum:["{j} allume sa bombe à l'envers. Un grand boum, et il sort pour {n}, les sourcils en moins.","L'arme secrète de {j} lui explose au nez. Il quitte le terrain en fumant, pour {n}.","{j} se prend dans son propre piège. Les brancardiers rient en l'emportant pour {n}.","La catapulte de {j} se retourne contre lui : {n} d'absence et une leçon de mécanique.","{j} tire sur la mauvaise ficelle. Boum. Absent {n}."]
});
(function(){
  const base=phraseEvt;
  phraseEvt=function(S,res,e,prev){
    let t=base(S,res,e,prev);
    if(e.asn){const A=S.teams[res.dom],B=S.teams[res.ext];t=elide(remplir(choisir(S,'assassinat',GAB.assassinat),{j:e.j,v:e.v}))+' '+t}
    if((e.k==='armeOk'||e.k==='armeBoum')&&e.r===null)t+=' Personne sur le banc pour le remplacer.';
    return t;
  };
})();

/* --- accords au féminin : quand le joueur principal est une joueuse --- */
const PART_F=['évacué','sonné','suspendu','prévenu','expulsé','renvoyé','averti','aplati','plié','piétiné','surpris','blessé','guéri','vexé','désolé','assommé','démoli','retourné','fracassé','cueilli','remarqué','marqué de près','sorti','parti','reparti','arrivé','aperçu','déguisé','épuisé','rincé','privé','seul','condamné','étendu','couché','retrouvé','resté','tombé','coiffé','fatigué','furieux','heureux','prêt','content','mécontent'];
const FEM_IRR={furieux:'furieuse',heureux:'heureuse'};
function sexeDe(S,nom){if(!nom)return null;if(S._sexe&&S._sexe[nom])return S._sexe[nom];for(const T of S.teams){const p=T.joueurs.find(x=>x.nom===nom);if(p)return p.sexe||'m'}return 'm'}
const IMPERS=/\b([Ii]l)( (?:était temps|est temps|faisait|fait (?:froid|chaud|beau|nuit)|pleuvait|pleut|neigeait|y a|y avait|y eut|faut|fallait|faudra|reste|restait|paraît|semble que|s'agit|vaut mieux|suffit))/g;
function auFeminin(t){
  t=t.replace(IMPERS,(m,a,b)=>(a==='Il'?'§I':'§i')+b);
  t=t.replace(/s'il\b/g,'§S');
  t=t.replace(/(^|[^\wÀ-ÿŒœ'-])Il(?![\wÀ-ÿ])/g,'$1Elle').replace(/(^|[^\wÀ-ÿŒœ'])il(?![\wÀ-ÿ])/g,'$1elle').replace(/-il(?![\wÀ-ÿ])/g,'-elle') /* LABO 10/10 (t2) : pas dans « Mauvais-Œil » */.replace(/\blui-même\b/g,'elle-même').replace(/\bSeul\b/g,'Seule');
  PART_F.forEach(w=>{const f=FEM_IRR[w]||(w.endsWith('é')||w.endsWith('i')||w.endsWith('u')||w.endsWith('t')||w.endsWith('l')?w+'e':w.endsWith('s')?w+'e':w);t=t.replace(new RegExp('(^|[^\\wÀ-ÿ])'+w+'(?=[ .,!;:]|$)','g'),(x,a,off,tout)=>/(?:^|[^\wÀ-ÿ])(?:a|ai|as|avait|aura|avoir|ayant|ont|avez|avons)(?: (?:déjà|encore|bien|vite|enfin|jamais|pas|plus|toujours|tout))? $/.test(tout.slice(Math.max(0,off-22),off+a.length))?x:a+f)}); /* LABO 10/10 (t4) : pas d'accord après « avoir » (« elle a retrouvé ») */ /* LABO 10/10 (t2) : \\b ne marche pas devant « é » */
  t=t.replace(/§I/g,'Il').replace(/§i/g,'il').replace(/§S/g,"s'il");
  t=t.replace(/([Qq]u)'il(?![\wÀ-ÿ])/g,"$1'elle") /* LABO 10/10 (t4) : « qui jure qu'il visait » */;
  return t.replace(/\bce joueur\b/g,'cette joueuse').replace(/\bun joueur\b/g,'une joueuse').replace(/\ble même joueur\b/g,'la même joueuse').replace(/\b([Ll])e joueur\b/g,'$1a joueuse').replace(/\bdu joueur\b/g,'de la joueuse');
}
/* LABO 10/10 (t2) : une joueuse face à un joueur : on n'accorde que les tournures dont on sait qui elles désignent ({j} : l'auteur, {v} : la victime) */
function accordsMixtes(t,fj,fv){if(fj)t=t.replace(/dit-il\b/g,'dit-elle').replace(/Quand il revient/g,'Quand elle revient').replace(/qui jure qu'il visait/g,'qui jure qu\'elle visait').replace(/Il le cherchait/g,'Elle le cherchait');
  if(fv)t=t.replace(/ et le secoue/g,' et la secoue').replace(/On le reverra/g,'On la reverra').replace(/s'il a de la famille/g,'si elle a de la famille').replace(/Sonné, /g,'Sonnée, ').replace(/(Il|Elle) le cherchait/g,'$1 la cherchait');
  return t}
/* LABO 10/10 (t2) : relecture des accords au féminin sur tous les textes de la gazette (passe finale, sans hasard).
   1. collé au nom d'une joueuse : « Kettla la Têtue est évacué » → « évacuée », « Rikika : blessé » → « blessée » ;
   2. phrase qui commence par une joueuse : « …, qui l'a blessé » → « blessée » ;
   3. phrase où toutes les personnes nommées sont des joueuses (et rien d'autre qui puisse être « il ») : « dit-il » → « dit-elle », etc. */
const _femCache=new WeakMap();
function nomsSexes(S){const cle=(S.saison||0)+'|'+(S.jour||0)+'|'+(S.teams||[]).length;let c=_femCache.get(S);if(c&&c.cle===cle)return c;
  const F=new Set(),M=new Set();(S.teams||[]).forEach(T=>(T.joueurs||[]).forEach(p=>{if(p&&p.nom)(p.sexe==='f'?F:M).add(p.nom)}));(S.morts||[]).forEach(p=>{if(p&&p.nom)(p.sexe==='f'?F:M).add(p.nom)});
  if(S._sexe)Object.keys(S._sexe).forEach(n=>(S._sexe[n]==='f'?F:M).add(n));
  const pm=new Set([...M].map(n=>n.split(' ')[0]));const pf=[...F].map(n=>n.split(' ')[0]).filter(x=>x.length>=3&&!pm.has(x));
  const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  c={cle,F:[...F].sort((a,b)=>b.length-a.length),M:[...M],re:F.size?new RegExp('('+[...F].concat(pf).sort((a,b)=>b.length-a.length).map(esc).join('|')+')(?![\\wÀ-ÿ])'):null,reM:M.size?new RegExp('(^|[^\\wÀ-ÿ])('+[...M].concat([...pm].filter(x=>x.length>=3)).map(esc).join('|')+')(?![\\wÀ-ÿ-])'):null};
  _femCache.set(S,c);return c}
const PART_RE=PART_F.concat(['marqué','cogné','collé','touché','remplacé','chargé','visé','oublié','pris','lâché','vendu','acheté','prêté','titularisé','élu','nommé','surnommé']).filter(w=>!/ /.test(w)).sort((a,b)=>b.length-a.length).join('|');
const femW=w=>FEM_IRR[w]||(w==='prêt'?'prête':w.endsWith('s')||/[éiutl]$/.test(w)?w+'e':w);
const AUTRES_IL=/\b(arbitre|entraîneur|coach|kiné|public|ballon|président|sponsor|médecin|journaliste|Barnabus|Gaspard|chroniqueur|supporter|cuisinier|loup|troll|dieu|Krom)\b/i;
/* LABO 10/10 (t4) : de qui parle une phrase sans nom qui commence par « Il » ? Du sujet de la phrase d'avant (« X se fait plier par Y. Il ne sera plus
   jamais le même joueur. »), ou du sujet de sa dernière proposition (« A lance ; B n'a qu'à courir. Il court. »). On ne tranche que si c'est sûr :
   sujet au début, et pas d'homme nommé ensuite, sauf comme complément d'agent (« par Y ») ou de mission (« avait Y pour mission »). */
function refPhrase(c,ph){const prop=ph.split(/ ; /).pop().replace(/^[«"\s]+/,'');const nF=c.F.find(n=>prop.indexOf(n)===0);
  if(!nF){const nM=c.M.find(n=>prop.indexOf(n)===0);return nM?'m':null}
  const reste=prop.slice(nF.length);if(!(c.reM&&c.reM.test(reste)))return'f';
  if(/^ (?:se fait|s'est fait|est|a été|était|finit) [^ ,.;]+(?: [^ ,.;]+)? par /.test(reste)||/^ avait .+ pour mission/.test(reste))return'f';return null}
function accordsFem(S,t){if(typeof t!=='string'||t.length<6)return t;let c;try{c=nomsSexes(S)}catch(e){return t}if(!c.re||!c.re.test(t))return t;
  let ref=null;
  return t.split(/(?<=[.!?…])\s+/).map(ph=>{const m=ph.match(c.re);
    if(!m){const avant=ref;if(!(c.reM&&c.reM.test(ph))&&/^(?:[«"]\s*)?Il /.test(ph)){if(avant==='f'&&!AUTRES_IL.test(ph))ph=auFeminin(ph)}else ref=c.reM&&c.reM.test(ph)?refPhrase(c,ph):null;return ph}
    ref=refPhrase(c,ph);
    const tous=[...new Set((ph.match(new RegExp(c.re.source,'g'))||[]))];
    tous.forEach(n=>{const reAdj=new RegExp('('+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')((?:,| :| est| a été| était| soit| sera| sort| reste| finit| repart| file)?(?: (?:gravement|légèrement|sérieusement|vite|encore|déjà|bien))? )('+PART_RE+')(?![\\wÀ-ÿ])','g');
      ph=ph.replace(reAdj,(x,n,mid,w)=>n+mid+femW(w))});
    if(ph.indexOf(m[1])===0)ph=ph.replace(/(qui l'a (?:gravement )?)(blessé|envoyé|sorti)(?![\wÀ-ÿ])/g,(x,a,w)=>a+w+'e').replace(/(a payé pour ce qu')il /g,'$1elle ');
    tous.forEach(n=>{ph=ph.replace(new RegExp('([Jj])oueur '+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),'$1oueuse '+n)});
    if(!(c.reM&&c.reM.test(ph))&&!AUTRES_IL.test(ph)&&!/Quelqu'un|[Cc]hacun|[Pp]ersonne ne/.test(ph)&&/(^|[^\wÀ-ÿ])([Ii]l|lui-même)(?![\wÀ-ÿ])|-il\b/.test(ph))ph=auFeminin(ph);
    return ph}).join(' ')}
(function(){
  const base=phraseEvt;
  phraseEvt=function(S,res,e,prev){
    let t=base(S,res,e,prev);
    if(e.k==='raleurAnnule'&&e.j&&e.j===e.v)t=['{j} se plante devant l\'arbitre et proteste si fort que son propre carton retourne dans la poche.','L\'arbitre sort le jaune pour {j}… qui lui tombe dessus, les bras au ciel. Le carton disparaît. Personne ne sait comment.','{j} conteste, argumente, supplie. L\'arbitre cède : pas de carton.'][(e.m||0)%3].replace(/\{j\}/g,e.j); /* LABO 10/10 (t2) : le râleur qui se défend lui-même */
    if(e.v&&sexeDe(S,e.v)==='f')t=t.replace(/pour le remplacer/g,'pour la remplacer');
    const sj=sexeDe(S,e.j),autres=[e.v,e.f].filter(Boolean).filter(n=>!/^(un|une|le|la) /.test(n)).map(n=>sexeDe(S,n));
    /* on n'accorde que si toutes les personnes nommées sont des joueuses, pour ne pas fausser un « il » qui désigne l'autre */
    if(sj==='f'&&autres.every(x=>x==='f'))return auFeminin(t);
    if(!e.j&&e.v&&sexeDe(S,e.v)==='f')return auFeminin(t);
    return accordsMixtes(t,sj==='f',!!e.v&&sexeDe(S,e.v)==='f');
  };
})();

/* ================= LABO : LES COULISSES DE LA GAZETTE =================
   Une page de plus à chaque numéro : l'interview d'après-match, puis deux rubriques tirées parmi celles
   qui ont quelque chose à dire ce jour-là (chiffre du jour, courrier des lecteurs, bruits de taverne,
   classement des buteurs et des bouchers, carnet des records, horoscope, dessin de la semaine).
   Et l'avant-match du prochain adversaire, en page « La ligue ».
   Tirages avec leur propre graine : le moteur ne consomme pas un tirage de plus, les matchs restent identiques. */
function coulisses(S,res,x,i){
  const moi=x.moi||0,o=1-i,M=S.teams[moi],A=S.teams[i===0?res.ext:res.dom];
  let h=2166136261;(S.saison+'|'+x.jour+'|'+moi+'|'+res.score.join('-')+'|'+M.nom).split('').forEach(c=>{h=Math.imul(h^c.charCodeAt(0),16777619)});
  const rg=graine(h>>>0),pk=a=>a[Math.floor(rg()*a.length)];
  const mem=S.memoC||(S.memoC={});
  const tire=(cat,pool)=>{cat=typeof gzCle==='function'?gzCle(cat):cat;const vus=mem[cat]||(mem[cat]=[]); /* 18/12 : par lecteur */let L=pool.map((_,k)=>k).filter(k=>!vus.includes(k));if(!L.length){vus.length=0;L=pool.map((_,k)=>k)}const k=pk(L);vus.push(k);if(vus.length>40)vus.shift();return pool[k]};
  const F=(t,v)=>elide(remplir(t,v));
  const nous=res.score[i],eux=res.score[o],r=nous>eux?'v':nous<eux?'d':'n',ecart=Math.abs(nous-eux);
  const fem=nom=>sexeDe(S,nom)==='f';
  const mesJ=res.joueurs[i].slice().sort((a,b)=>b.note-a.note);
  const best=mesJ[0],flop=mesJ[mesJ.length-1];
  const prenom=n=>n?n.split(' ')[0]:'';
  const leurs=res.ev.filter(e=>e.c===o&&e.s).length;
  const f=faitsDuMatch(res);
  /* ---------- 1. L'interview ---------- */
  const expulse=res.ev.find(e=>e.c===i&&(e.k==='rouge'||e.k==='rouge2'));
  const touche=res.ev.find(e=>e.c===o&&(e.k==='grave'||e.k==='mort'));
  const triple=f.triple&&f.triple.c===i?f.triple.nom:null;
  let qui=best,situ=r;
  if(triple){qui=mesJ.find(j=>j.nom===triple)||best;situ='triple'}
  else if(expulse&&rg()<.5){qui=mesJ.find(j=>j.nom===expulse.j)||best;situ='expulse'}
  else if(touche&&rg()<.6&&touche.k!=='mort'){situ='touche'}
  else if(r==='v'&&f.remontada&&f.W===i)situ='remontada';
  else if(r==='d'&&ecart>=3)situ='raclee';
  const ITW={
    v:[["Qu'est-ce qui a fait la différence ?","On a joué simple : on cogne, on court, on marque. Dans cet ordre-là, de préférence."],["Vous vous attendiez à gagner ?","Moi oui. Le reste de l'équipe, je ne sais pas, ils ne m'ont pas dit."],["Un mot pour vos supporters ?","Merci d'être venus. Et pardon à celui qui a reçu la balle sur la tête : c'était pour {prenomB}."],["Comment allez-vous fêter ça ?","Une chope. Peut-être deux. Le coach a dit une, alors disons une grande."],["Le match a-t-il été facile ?","Facile, non. J'ai encore l'empreinte d'un crampon {deA} sur la joue. Mais on l'a voulu plus qu'eux."],
      ["Le secret de cette victoire ?","La soupe aux choux du cuisinier. Je ne dis pas que c'est légal, je dis que ça marche."],["Un moment fort ?","Quand le public a chanté mon nom. Enfin, je crois que c'était mon nom. Ça rimait avec."],["Vous avez eu peur ?","Une fois, quand j'ai vu leur pilier courir vers moi. Puis il est tombé tout seul."],["Une dédicace ?","À ma grand-mère, qui m'a appris à plaquer. Sur les poules, mais quand même."],["Combien de bleus ce soir ?","Je n'ai pas encore compté. Demain matin, ils seront plus faciles à voir."],["Vous pensez au titre ?","Je pense au prochain match. Et un peu au titre. Et beaucoup au repas de ce soir."],["Votre adversaire vous a-t-il surpris ?","Oui, au début. Ensuite on l'a surpris aussi, et plus fort."],["Qu'a dit le coach à la mi-temps ?","Des choses que je ne peux pas répéter dans un journal sérieux. Ni dans celui-ci."],["Vous êtes en forme en ce moment ?","Je mange bien, je dors bien, je cogne bien. La sainte trinité."],["Un mot pour {nomA} ?","Bien joué, et bon retour. Faites attention dans la descente, les nids-de-poule sont à nous."]],
    n:[["Un point, c'est bien payé ?","Un point, c'est un point. On aurait préféré trois, mais on n'a pas trouvé les deux autres."],["Frustré ?","Un peu. On a eu nos occasions. Eux aussi. Le poteau, lui, n'a rien eu, et il est content."],["Que retenir de ce match ?","Qu'on ne lâche rien. Et qu'il faudra changer de crampons, ceux-là glissent dans la boue."],["Le partage est-il logique ?","Logique, je ne sais pas. Il y avait de la boue partout, même dans la logique."],
      ["Qu'a-t-il manqué ?","Un but. C'est souvent ça, au fond, qui manque."],["Le match vous a-t-il plu ?","Il m'a plu à moitié. Comme le résultat, en somme."],["Un nul à l'extérieur, c'est un bon résultat ?","À l'extérieur, un nul, c'est presque une victoire. À domicile, c'est presque une défaite. Je ne sais plus où on jouait."],["Vous avez eu peur à la fin ?","Peur, non. Un peu chaud, oui. J'ai encore les mains moites."],["Content de ce point ?","Content, non. Pas mécontent non plus. Disons tiède, comme la soupe de la buvette."],["Le public a-t-il pesé ?","Il a surtout pesé sur la buvette. Mais il a chanté, et ça, ça aide."],["Votre adversaire méritait-il mieux ?","Il méritait ce qu'il a eu. Nous aussi. C'est ça, l'injustice parfaite."]],
    d:[["Que s'est-il passé ?","Ils ont été meilleurs. Ça arrive. Rarement, mais ça arrive."],["Inquiet pour la suite ?","Non. On va regarder le match, on va comprendre, et on va revenir. Sauf {prenomFlop}, qui a demandé à ne pas le regarder."],["Un mot sur l'arbitre ?","Je n'ai rien à dire sur l'arbitre. Absolument rien. Notez bien que je n'ai rien dit."],["Comment rebondir ?","En travaillant. Et en dormant, aussi : on avait des jambes en bois, et pas du bon bois."],["Ce résultat est-il mérité ?","Sur le tableau, oui. Dans mon cœur, non. Mais c'est le tableau qui compte, paraît-il."],
      ["Vous avez manqué de quoi, ce soir ?","De jambes, de chance, et d'une balle qui accepte d'entrer. Le reste était là."],["Le terrain était-il en cause ?","Le terrain, les crampons, la lune, et un peu nous aussi. Surtout nous, en fait."],["Ça fait mal ?","Au genou, oui. À l'orgueil, encore plus. Le genou guérira plus vite."],["Que dire aux supporters ?","Qu'on est désolés. Et qu'on rembourse les navets qu'ils nous ont lancés, s'ils les veulent."],["Le vestiaire est-il touché ?","Personne ne parle. Même pas le troll de l'intendance, et lui ne parle jamais, alors c'est dire."],["Une revanche au match retour ?","On la prépare déjà. J'ai noté des noms. Au crayon, mais j'ai noté."],["Qu'allez-vous changer ?","Tout. Ou rien. Le coach décidera. Moi, je change de chaussettes, c'est déjà ça."],["{nomA} était-il trop fort ?","Trop fort, non. Plus fort, ce soir, oui. Nuance importante pour mon moral."]],
    triple:[["Trois buts : votre plus beau match ?","Le plus beau, je ne sais pas. Le plus fatigant, sûrement. Je dédie le troisième à ma mère, qui ne l'a pas vu : elle était à la buvette."],["Vous gardez la balle en souvenir ?","Je l'ai déjà mise sous mon lit. Le règlement dit qu'il en faut une pour le prochain match ? On verra."],["Vous avez compté vos buts ?","Jusqu'à deux, oui. Après, on m'a aidé."],["Un triplé, ça se fête comment ?","Trois chopes. Une par but. C'est mathématique."],["Le troisième était-il le plus beau ?","Le troisième était surtout le plus douloureux. J'ai marqué avec le genou, puis avec la tête de quelqu'un d'autre."],["Vos coéquipiers vont-ils être jaloux ?","Ils m'ont déjà caché mes bottes. Ça veut dire oui."]],
    expulse:[["Votre carton rouge était-il mérité ?","J'ai touché la balle. Puis le joueur. Puis un peu l'arbitre. Mais d'abord la balle."],["Un message pour vos coéquipiers ?","Désolé, les gars. La prochaine fois, je cogne moins fort, ou plus discrètement."],["Qu'avez-vous dit à l'arbitre ?","Bonjour. Puis d'autres mots, moins polis. C'est surtout les autres mots qu'il a retenus."],["Vous regrettez ?","Je regrette qu'il m'ait vu. Le reste, je l'assume."],["Comment avez-vous vécu la fin du match ?","Depuis la buvette. On voit très bien, d'ailleurs. Et la soupe est chaude."]],
    touche:[["Vous avez blessé gravement {victime}. Un regret ?","C'est un sport de contact. Je lui enverrai des fleurs. Des fleurs qui piquent, mais des fleurs."],["{victime} est à l'infirmerie. Un mot pour lui ?","Bon rétablissement. Et la prochaine fois, qu'il regarde où il court. C'est-à-dire pas vers moi."],["Ce choc était-il volontaire ?","Volontaire, non. Bien visé, oui. Ce n'est pas pareil."],["Allez-vous lui rendre visite ?","J'irai, avec un panier de fruits. Je les lancerai doucement, promis."]],
    remontada:[["Menés, vous n'avez jamais douté ?","Si, tout le temps. Mais on a fait semblant, et ça a marché."],["Qu'avez-vous changé pour revenir ?","On a arrêté de regarder le tableau. C'est fou ce que ça aide."],["Le coach a-t-il crié à la pause ?","Il n'a rien dit. Il nous a juste regardés. C'était pire."],["C'est votre plus belle victoire ?","La plus belle, je ne sais pas. La plus folle, sûrement. Mon cœur bat encore trop vite."]],
    raclee:[["Comment expliquer une telle défaite ?","Je n'explique pas. Je subis. Demain, j'expliquerai, peut-être."],["Que va dire le coach ?","Il va crier. Il a raison. Je vais crier avec lui, ça fera moins seul."],["Avez-vous compté les buts ?","J'ai arrêté à trois. Par politesse envers moi-même."],["Quelle est la suite ?","Une soupe, un bain chaud, et l'oubli. Dans cet ordre."],["Avez-vous vu le même match que nous ?","J'espère que non. Le vôtre était peut-être moins pire."],["Quelque chose à sauver ?","Les maillots. Ils sont encore à peu près blancs. Enfin, gris."],["Les supporters vous en veulent ?","Ils m'ont lancé des navets. J'en ai fait une soupe. Il faut voir le bon côté."]]
  };
  if(typeof GZ_ITW!=='undefined')Object.keys(GZ_ITW).forEach(k=>{ITW[k]=(ITW[k]||[]).concat(GZ_ITW[k])}); /* 18/12 (2c) : plus de questions, tirées avec la mémoire du lecteur */
  const TIC={orque:["GRAAAH. Pardon. ","",""],nain:["Par ma barbe, ","",""],elfe:["Naturellement, ","",""],elfenoir:["","Hmm. ",""],gobelin:["Hé hé. ","",""],humain:["","",""],halfelin:["Avec une tranche de cake, ","Mmh. ",""]};
  const nb=situ==='touche'||situ==='remontada'?1:situ==='triple'||situ==='expulse'||situ==='raclee'?2:2;
  const qr=[];
  if(situ!==r){for(let k=0;k<nb*2&&qr.length<nb;k++){const q=tire('itw'+situ,ITW[situ]);if(!qr.includes(q))qr.push(q)}}
  while(qr.length<2){const q=tire('itw'+r,ITW[r]);if(!qr.includes(q))qr.push(q)}
  const vars={nomA:A.court,prenomB:prenom((res.joueurs[o][0]||{}).nom)||'leur capitaine',deA:deN(A.court),prenomFlop:flop&&flop!==qui?prenom(flop.nom):'le gardien de la buvette',victime:touche?touche.v:''};
  if(situ==='touche'){const fr=mesJ.find(j=>j.nom===touche.j);if(fr)qui=fr}
  const tic=qui?pk(TIC[qui.race]||TIC.humain):'';
  let itw=qui?{nom:qui.nom,poste:qui.poste,note:qui.note,qr:qr.map(([q,a],k)=>{let t=F(a,vars);if(!k&&tic)t=tic+(/, $/.test(tic)?t.charAt(0).toLowerCase()+t.slice(1):t);if(fem(qui.nom))t=t.replace(/\bJe suis content\b/g,'Je suis contente');return[F(q,vars),t]})}:null;
  /* ---------- 2. Les rubriques ---------- */
  const R0=[];
  /* le chiffre de la journée */
  const hist=(S.hist||[]).filter(hh=>hh.s===S.saison&&(hh.d===moi||hh.e===moi)).map(hh=>{const k=hh.d===moi?0:1;return hh.sc[k]>hh.sc[1-k]?'v':hh.sc[k]<hh.sc[1-k]?'d':'n'});
  let serie=0;for(let k=hist.length-1;k>=0&&hist[k]===hist[hist.length-1];k--)serie++;
  let invaincu=0;for(let k=hist.length-1;k>=0&&hist[k]!=='d';k--)invaincu++;
  let disette=0;for(let k=hist.length-1;k>=0&&hist[k]!=='v';k--)disette++;
  const chiffres=[];
  if(serie>=3&&hist[hist.length-1]==='v')chiffres.push({n:serie,t:'victoires de suite pour '+M.court+'. '+tire('chV',GZ_CHIFFRES.serieV),p:3});
  else if(invaincu>=4)chiffres.push({n:invaincu,t:'matchs sans défaite pour '+M.court+'. '+tire('chI',GZ_CHIFFRES.invaincu),p:2});
  if(disette>=4)chiffres.push({n:disette,t:'matchs sans victoire pour '+M.court+'. '+tire('chDi',GZ_CHIFFRES.disette),p:3});
  if(serie>=3&&hist[hist.length-1]==='d')chiffres.push({n:serie,t:'défaites d\'affilée. '+tire('chD',GZ_CHIFFRES.serieD),p:3});
  const tous=[].concat(...S.teams.map(T=>T.joueurs.filter(p=>!p.mort).map(p=>({p,T}))));
  const topB=tous.slice().sort((a,b)=>(b.p.sb||0)-(a.p.sb||0))[0];
  if(topB&&topB.p.sb>=4)chiffres.push({n:topB.p.sb,t:'buts cette saison pour '+topB.p.nom+' ('+topB.T.court+'), meilleur'+(topB.p.sexe==='f'?'e buteuse':' buteur')+' de la ligue.',p:1});
  const bless=res.st[0].blSubies+res.st[1].blSubies;if(bless>=3)chiffres.push({n:bless,t:'joueurs sortis sur civière pendant ce seul match. '+tire('chB',GZ_CHIFFRES.bless),p:2});
  chiffres.push({n:res.public.toLocaleString('fr-FR'),t:'spectateurs au stade, '+tire('chP',GZ_CHIFFRES.public),p:0});
  if(M.pop>=80)chiffres.push({n:M.pop,t:'sur 100 : la ferveur du public '+deN(M.court)+'. '+tire('chPop',GZ_CHIFFRES.pop),p:1});
  chiffres.sort((a,b)=>b.p-a.p);const ch=chiffres[0].p>0?chiffres[0]:pk(chiffres);
  R0.push({id:'chiffre',titre:'Le chiffre de la journée',grand:String(ch.n),lignes:[ch.t],poids:1+ch.p});
  /* le courrier des lecteurs */
  const SIGN=['Gertrude, abonnée depuis l\'âge du bronze','Un orque qui sait lire (et qui en est fier)','Maître Bidule, notaire à Fange-sur-Boue','Une mère inquiète','Le vendeur de soupe, tribune nord','Un nain, tribune sud, place 12, rang des petits','Anonyme (mais tout le monde sait que c\'est le maire)','Grobul, ancien joueur, deux genoux en moins','Une elfe de passage, très déçue par la propreté du stade','Un gobelin qui n\'a rien volé, c\'est promis'];
  const LET={v:["Enfin une équipe qui nous ressemble : sale, têtue et gagnante. Je renouvelle mon abonnement, et celui de mon cochon.","Bravo à {best} ! Je propose qu'on donne son nom à une rue. Ou au moins à une ruelle. Ou à une flaque.","Je suis venu pour la bagarre, je suis resté pour la victoire. Le contraire de la semaine dernière.","Mon fils veut devenir {poste} comme {best}. Je préférais notaire, mais bon, au moins il saura se défendre.","J'ai crié si fort que j'ai perdu ma voix. Ma femme vous remercie chaleureusement.","Victoire ! J'ai embrassé un inconnu dans la tribune. C'était un nain. Il ne s'en est pas remis."],
    n:["Un match nul, c'est comme une soupe sans sel : ça nourrit, mais on ne s'en souvient pas.","J'ai compté les occasions : autant de chaque côté. J'ai compté les chopes : bien plus de mon côté.","Un point. Je l'encadre ? Je l'encadre.","Un nul. J'ai fait trois heures de charrette pour un nul. La prochaine fois, je reste à la maison regarder mes poules, elles au moins se décident.","Match nul, soupe tiède, bière éventée : tout était à l'unisson. Bravo pour la cohérence.","J'ai parié sur un nul. Je n'y croyais pas moi-même. Merci, sincèrement, de votre absence d'ambition.","Ni victoire ni défaite. Comme mon mariage. Au moins, le match a duré moins longtemps."],
    d:["Je demande solennellement que {flop} soit remplacé par un épouvantail. Il ferait aussi peur et coûterait moins cher.","Encore une défaite. Mon mari a mangé son chapeau. C'était son seul chapeau. Faites quelque chose.","On a perdu, d'accord. Mais avez-vous vu notre charge en seconde mi-temps ? Moi non plus. Je pose la question.","Je ne reviendrai plus au stade. Sauf samedi. Et peut-être mardi. Mais c'est bien la dernière fois.","Mes navets étaient prêts pour fêter la victoire. Je les ai lancés quand même. Pardon au vendeur de soupe.","Quelqu'un peut-il expliquer à {flop} de quel côté se trouve l'en-but adverse ? Je propose une flèche peinte sur le terrain."],
    brutal:["Monsieur l'entraîneur, je trouve qu'on cogne trop. Ma voisine trouve qu'on ne cogne pas assez. Pouvez-vous trancher ? Nous ne nous parlons plus.","Enfin du vrai jeu ! J'ai entendu un os craquer depuis la tribune nord. Je n'avais pas vécu ça depuis mes noces.","Je suis guérisseur. Je vous remercie pour votre consigne brutale : ma clientèle a doublé.","Cogner, oui, mais avec élégance. Le coup de coude de la quarantième minute manquait de grâce."],
    prudent:["Jouer prudent ? Au Wood Bowl ? Mon grand-père se retourne dans sa tombe, et il n'est pas encore mort.","Prudents ? J'ai payé ma place pour voir des dents voler, pas des joueurs qui s'excusent.","Bravo pour la prudence. Mon fils est dans l'équipe, et il est rentré avec tous ses doigts. Merci.","À force d'être prudents, vous allez finir par vous dire bonjour avec l'adversaire."],
    pot:["Qui a vu l'arbitre ouvrir une bourse en seconde mi-temps ? Personne ? Moi non plus. Je ne dis rien. Je n'écris même pas cette lettre.","L'arbitre avait un manteau neuf à la mi-temps. Je pose la question, simplement.","Je suis arbitre. Je n'ai rien reçu. Je le jure sur ma nouvelle maison.","Mon voisin dit que l'arbitre était acheté. Mon voisin a perdu son pari. Je laisse les lecteurs juger."],
    haut:["Premiers du classement ! Je l'ai toujours dit, même quand je disais le contraire.","En tête ! J'ai réveillé toute la rue pour l'annoncer. La rue n'a pas apprécié.","Premiers. Je vous préviens : si on finit deuxièmes, je ne renouvelle pas.","Tout en haut du classement. Le vertige me guette, mais je tiens bon."],
    bas:["Derniers. Bon. Au moins, on ne peut plus descendre. Ah si ? Ah.","Derniers du classement. J'ai découpé le tableau pour le mettre à l'envers dans ma cuisine. C'est plus joli.","Tout en bas. Mais attention : vu d'en bas, on voit très bien les autres tomber.","Lanterne rouge ? Au moins, on la voit de loin. C'est déjà ça."]};
  if(typeof GZ_LET!=='undefined')Object.keys(GZ_LET).forEach(k=>{LET[k]=(LET[k]||[]).concat(GZ_LET[k])});if(typeof GZ_SIGN!=='undefined')SIGN.push(...GZ_SIGN);
  const rang=classement(S).findIndex(T=>T.id===moi)+1;
  const sujets=[r];if(res.consigne[i]==='brutal')sujets.push('brutal');if(res.consigne[i]==='prudent')sujets.push('prudent');if(res.pot[i])sujets.push('pot');if(S.jour>=3&&rang===1)sujets.push('haut');if(S.jour>=3&&rang===S.teams.length)sujets.push('bas');
  const lettres=[];const s1=pk(sujets);lettres.push(s1);if(sujets.length>1&&rg()<.6){const s2=pk(sujets.filter(s=>s!==s1));lettres.push(s2)}
  R0.push({id:'courrier',titre:'Le courrier des lecteurs',lettres:lettres.map(s=>({t:F(tire('let'+s,LET[s]),{best:best?best.nom:'notre capitaine',flop:flop?flop.nom:'le remplaçant',poste:best?best.poste.toLowerCase():'cogneur'}),sign:tire('sign',SIGN)})),poids:2});
  /* les bruits de taverne */
  const cl=classement(S);const autres=cl.filter(T=>T.id!==moi);
  const tete=autres[0],lanterne=autres[autres.length-1];
  const star=tous.filter(z=>z.T.id!==moi).sort((a,b)=>puissance(b.p)-puissance(a.p))[0];
  const BRUITS=[];
  if(star)BRUITS.push(F(tire('brStar',GZ_BR.star),{s:star.p.nom,c:star.T.court,e:star.p.sexe==='f'?'e':''}));
  if(lanterne&&S.jour>=3)BRUITS.push(F(tire('brLant',GZ_BR.lant),{c:lanterne.court,dc:deN(lanterne.court)}));
  if(tete&&S.jour>=3)BRUITS.push(F(tire('brTete',GZ_BR.tete),{c:tete.court,dc:deN(tete.court)}));
  BRUITS.push(tire('brGen',GZ_BR.gen));
  const nbB=Math.min(BRUITS.length,2);const bruits=[];const bb=BRUITS.slice();for(let k=0;k<nbB;k++)bruits.push(bb.splice(Math.floor(rg()*bb.length),1)[0]);
  R0.push({id:'bruits',titre:'Bruits de taverne',lignes:bruits,poids:1.5});
  /* le classement des buteurs et des bouchers */
  if(S.jour>=2){const tb=tous.filter(z=>z.p.sb>0).sort((a,b)=>b.p.sb-a.p.sb).slice(0,3),tv=tous.filter(z=>z.p.sv>0).sort((a,b)=>b.p.sv-a.p.sv).slice(0,3);
    if(tb.length)R0.push({id:'podiums',titre:'Les podiums de la saison',listes:[{t:'Buteurs',L:tb.map(z=>[z.p.nom,z.T.court,pl(z.p.sb,'but'),z.T.id===moi])}].concat(tv.length?[{t:'Bouchers',L:tv.map(z=>[z.p.nom,z.T.court,pl(z.p.sv,'victime'),z.T.id===moi])}]:[]),poids:1.2})}
  /* le carnet des records : jalons de vos joueurs */
  const jal=[];
  res.joueurs[i].forEach(j=>{const p=M.joueurs.find(q=>q.id===j.id);if(!p)return;const b=(j.perf&&j.perf.b)||0;
    const JV=(k,o)=>F(tire('j'+k,GZV[k]),o); /* 18/12 : plus de tournures */
    if(b&&p.buts===b)jal.push(JV('premierBut',{j:p.nom}));
    else if(b)[10,25,50,100].forEach(n=>{if(p.buts>=n&&p.buts-b<n)jal.push(JV('barreButs',{j:p.nom,n}))});
    [50,100,150].forEach(n=>{if(p.matchs===n)jal.push(JV('nbMatchs',{j:p.nom,n}))});
    if(p.victimes&&j.perf&&j.perf.sort)[10,25,50].forEach(n=>{if(p.victimes>=n&&p.victimes-j.perf.sort<n)jal.push(JV('nbVict',{j:p.nom,n}))});
  });
  if(jal.length)R0.push({id:'carnet',titre:'Le carnet des records',lignes:jal.slice(0,3),poids:2.2});
  /* l'horoscope */
  const HORO={humain:['Humains : Mars est dans votre camp, Vénus dans celui d\'en face. Prévoyez un casque.','Humains : une rencontre importante. Probablement un poing.'],orque:['Orques : journée idéale pour tout casser. Comme hier. Comme demain.','Orques : Jupiter vous conseille la subtilité. Ignorez Jupiter.'],nain:['Nains : un trésor vous attend. Il est au fond d\'une chope.','Nains : évitez les escaliers et les elfes, dans cet ordre.'],elfe:['Elfes : votre beauté vous ouvrira des portes. Les défenses adverses, moins.','Elfes : la lune vous conseille de ne pas vous salir. La boue n\'est pas d\'accord.'],elfenoir:['Elfes noirs : une vengeance se prépare. Pour une fois, ce n\'est pas la vôtre.','Elfes noirs : le destin vous sourit. Méfiez-vous, c\'est souvent un piège.'],gobelin:['Gobelins : ce qui brille n\'est pas de l\'or. Volez-le quand même.','Gobelins : un objet perdu revient vers vous. Son propriétaire aussi, armé.'],halfelin:['Halfelins : une part de tarte vous attend quelque part. Trouvez-la avant le match.','Halfelins : votre appétit sera votre force. Et votre faiblesse.']};
  const peuples=Object.keys(HORO).filter(k=>typeof RACE_IDS==='undefined'||RACE_IDS.includes(k));if(typeof GZ_HORO_R!=='undefined')Object.keys(GZ_HORO_R).forEach(k=>{if(HORO[k])HORO[k]=HORO[k].concat(GZ_HORO_R[k])});const hp=[];const pp=peuples.slice();for(let k=0;k<3;k++){const pe=pp.splice(Math.floor(rg()*pp.length),1)[0];hp.push(tire('horoR'+pe,HORO[pe]))}
  R0.push({id:'horoscope',titre:'L\'horoscope de Madame Grumelle',lignes:hp,poids:.8});
  /* le dessin de la semaine */
  const DESSIN={v:['On y voit {best} porté en triomphe par ses coéquipiers, qui l\'ont lâché dans la fontaine juste après. Légende : « La gloire, ça mouille. »','Un supporter {de} explique à son fils : « Tu vois, petit, un jour, tout ça sera à toi. » Le petit regarde la buvette.'],
    d:['On y voit l\'entraîneur {de} lire la gazette à l\'envers. Légende : « Dans ce sens-là, on a gagné. »','Un supporter {de} rend son écharpe au vendeur. Le vendeur lui rend sa monnaie en navets.'],
    n:['Deux capitaines se serrent la main en se marchant sur les pieds. Légende : « Match nul, rancune pleine. »','Le tableau d\'affichage montre deux chiffres identiques ; un supporter tente de les additionner. Légende : « Toujours rien. »']};
  DESSIN.v.push('L\'entraîneur {de} compte ses points sur ses doigts, puis sur ceux de son voisin. Légende : « Il nous faudra des orteils. »');
  DESSIN.d.push('Un joueur {de} cherche la balle dans le brouillard. Légende : « Elle est passée par là. Il y a une heure. »');
  if(typeof GZ_DESSIN!=='undefined')Object.keys(GZ_DESSIN).forEach(k=>DESSIN[k].push(...GZ_DESSIN[k]));
  R0.push({id:'dessin',titre:'Le dessin de la semaine',lignes:[F(tire('des'+r,DESSIN[r]),{best:best?best.nom:'le capitaine',de:deN(M.court)})],poids:.9});
  /* on garde deux rubriques : le carnet passe d'abord ; on évite celles du numéro précédent */
  const der=mem._rub||[];
  const cand=R0.map(z=>({z,w:z.poids*(der.includes(z.id)?.25:1)*(.6+rg())})).sort((a,b)=>b.w-a.w);
  const garde=cand.slice(0,2).map(c=>c.z);mem._rub=garde.map(z=>z.id);
  /* ---------- 3. L'avant-match ---------- */
  let avant=null;
  if(!coupeEnsuite(S)&&S.jour+1<S.calendrier.length){ /* 27/12 : si un tour de coupe vient d'abord, on n'annonce pas le championnat */const m=S.calendrier[S.jour+1]&&S.calendrier[S.jour+1].find(([a,b])=>a===moi||b===moi);
    if(m){const adv=S.teams[m[0]===moi?m[1]:m[0]];
      const forme=(S.hist||[]).filter(hh=>hh.s===S.saison&&(hh.d===adv.id||hh.e===adv.id)).slice(-3).map(hh=>{const k=hh.d===adv.id?0:1;return hh.sc[k]>hh.sc[1-k]?'V':hh.sc[k]<hh.sc[1-k]?'D':'N'});
      const ab=adv.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.sb||0)-(a.sb||0))[0];
      const aller=(S.hist||[]).filter(hh=>hh.s===S.saison&&((hh.d===moi&&hh.e===adv.id)||(hh.e===moi&&hh.d===adv.id))).pop();
      const L=[];
      {const an=adv.nom.replace(/^(Les|La|Le) /,x=>x.toLowerCase());L.push(F(tire(m[0]===moi?'avRecoit':'avDeplace',m[0]===moi?GZV.recoit:GZV.deplace),{a:an,A:adv.nom,da:deN(adv.nom),r:(n=>n===1?'en tête':n+'e')(cl.findIndex(T=>T.id===adv.id)+1)}) /* 22/12 (relecture) : « en tête du classement », pas « 1e » */.replace(/^./,x=>x.toUpperCase()))} /* 18/12 : plus de tournures */
      if(forme.length)L.push(F(tire('avForme',GZV.forme),{f:forme.join(' ')}));
      if(ab&&ab.sb)L.push(F(tire('avDanger',GZV.danger),{j:ab.nom,s:typeof surnomH==='function'&&surnomH(ab,moi)?', « '+surnomH(ab,moi)+' » pour nos tribunes':'',p:ab.poste.toLowerCase(),b:pl(ab.sb,'but')}));if(false)L.push('Leur danger numéro un : '+ab.nom+(typeof surnomH==='function'&&surnomH(ab,moi)?', « '+surnomH(ab,moi)+' » pour nos tribunes':'')+' ('+ab.poste.toLowerCase()+', '+pl(ab.sb,'but')+' cette saison).');
      if(typeof surnomH==='function'){const bn=adv.joueurs.find(p=>!p.mort&&p!==(ab&&ab.sb?ab:null)&&surnomH(p,moi));if(bn)L.push('Il y aura aussi '+bn.nom+', « '+surnomH(bn,moi)+' » : préparez les sifflets.')}
      if(aller){const k=aller.d===moi?0:1;L.push(F(tire('avAller',GZV.aller),{r:aller.sc[k]>aller.sc[1-k]?'victoire':aller.sc[k]<aller.sc[1-k]?'défaite':'match nul',s:aller.sc[k]+' – '+aller.sc[1-k]}).replace(/\.$/,'')+(aller.sc[k]<aller.sc[1-k]?'. '+tire('alP',GZ_ALLER.perdu):aller.sc[k]>aller.sc[1-k]?'. '+tire('alG',GZ_ALLER.gagne):'.'))}
      if(!S.multi&&S.nemesis===adv.id)L.push('Attention : c\'est votre ennemi juré. Il jouera dur.');
      if(typeof comptesARegler==='function')comptesARegler(S,S.teams.find(T=>T.id===moi),adv).slice(0,3).forEach(x=>{const m=typeof GZ_ENVEUT!=='undefined'&&x.t.match(/^Attention : (.+?) en veut ((?:à|au|aux|à l') ?.+)\.$/);L.push(m&&!/^tout /.test(m[1])?F(tire('enveut',GZ_ENVEUT),{a:m[1],b:m[2]}):x.t)});
      if(typeof revancheEntre==='function'){const rv=revancheEntre(S,moi,adv.id);if(rv)L.splice(1,0,rv.vn===M.nom?'Match de revanche ! Vous leur devez ceci : '+rv.txt+'. Une victoire rapporte une prime de revanche.':'Match de revanche : ils veulent effacer l\'affront ('+rv.txt+'). Tenez bon, il y a une petite prime à la clé.')}
      avant={club:adv.nom,lignes:L}}}
  return{itw,rub:garde,avant};
}

/* LABO (03/12/2026) : les bonus à usage unique */
Object.assign(GAB,{
  sorcier:["Avant le coup d'envoi, un sorcier en robe mitée, payé par {e}, lève son bâton : la foudre tombe sur {v}, qui quitte le terrain en fumant des bottes.","Un éclair dans un ciel sans nuage : {v} ({a}) est foudroyé avant même le coup d'envoi. Le sorcier engagé par {e} salue la foule.","Le sorcier de passage, réglé rubis sur l'ongle par {e}, marmonne trois mots. {v} s'effondre, les cheveux dressés sur la tête. Il ne jouera pas."],
  sorcierRate:["Le sorcier engagé par {e} lève son bâton… et foudroie un pigeon. {v} n'a rien senti.","Le sorcier de {e} rate son sort : l'éclair frappe la buvette. La bière est chaude, {v} est intact.","Le sorcier payé par {e} éternue en plein sort. Il ne se passe rien, sauf une odeur de soufre."],
  sorcierRetour:["Catastrophe : l'éclair du sorcier engagé par {e} revient en boomerang sur {v}, son propre joueur, qui ne jouera pas.","Le sorcier de {e} se trompe de cible : {v}, de son propre camp, est foudroyé à l'échauffement. Le sorcier a déjà filé avec l'argent."],
  supporter:["{m} : un supporter de {e}, torse nu et peint aux couleurs du club, envahit le terrain avec une chèvre. L'arbitre, débordé, siffle la fin du match.","{m} : un énergumène de {e} saute la barrière, s'empare du ballon et refuse de le rendre. Match arrêté !","{m} : invasion de terrain ! Un supporter de {e} se suspend à la barre transversale en chantant. L'arbitre renonce et rentre chez lui."],
  supporterRate:["Le supporter fou de {e} attendait son heure en tribune. Elle n'est jamais venue : il est rentré bredouille.","En tribune, le supporter fou de {e} est resté sagement assis tout le match. Pas l'occasion."]
});

/* ===== LABO (15/12) : les rubriques récurrentes de la gazette =====
   Le billet du Vieux Gaspard (chroniqueur attitré, toujours les mêmes tics) et l'horoscope du Wood Bowl.
   Leur propre graine (saison, journée, club) : elles ne touchent jamais au hasard des matchs. */
const GASPARD={nom:'Gaspard Plume-de-Corbeau',sig:'Gaspard Plume-de-Corbeau, quarante-trois ans de tribune et pas une dent de devant'};
const GASPARD_DEBUT=['Moi qui vous parle, ','Je l\'ai déjà dit et je le redirai : ','Croyez-en un vieux de la tribune : ','Ma défunte mère le disait déjà : ','Entre deux gorgées de cervoise tiède, je vous le dis : ',
  'Écoutez un homme qui a vu jouer votre grand-père : ','Je vais être franc, comme toujours : ','Notez bien ce que je vais dire : ','Après mûre réflexion et trois chopes : ','Mes rhumatismes me l\'avaient annoncé : '];
const GASPARD_FIN=['Et je ne dis pas ça pour rien.','Et je ne dis pas ça pour rien, je dis ça pour ma pension.','Et je ne dis pas ça pour rien. Enfin, presque.','Et je ne dis pas ça pour rien : on me paie à la ligne.',
  'Voilà. Maintenant, qu\'on me rende ma chaise.','J\'ai parlé. Quelqu\'un peut me resservir ?','C\'est tout pour cette semaine, j\'ai rendez-vous chez le rebouteux.','Retenez bien ça, je ne le répéterai pas. Enfin si, la semaine prochaine.',
  'Mes respects aux brancardiers, les vrais héros du dimanche.','Sur ce, je retourne à ma tribune. Elle penche, mais elle tient.','Je signe, je persiste, et je demande une augmentation.','Et que personne ne vienne me contredire : je suis sourd de l\'oreille gauche.'];
const GASPARD_COEUR={
  v_large:['un {s} comme ça, on le fêtait trois jours et on enterrait l\'arbitre le quatrième. Chez {moi}, on a joué comme avant : sans réfléchir.','une volée pareille ({s}), je n\'en avais plus vu depuis l\'incendie de la buvette. En face, on devrait changer de sport, ou de pays.','un {s}, on appelait ça une leçon. Chez {moi}, on a donné le cours, et même les devoirs.','{s} : une démonstration. En face, on n\'a rien vu passer, et moi non plus, j\'étais au comptoir.'],
  v:['victoire {s} pour {moi}, et le public rentre content. Moi aussi : j\'avais parié une chèvre.','{s} pour {moi} : ce n\'était pas beau, mais le beau, ça ne remplit pas l\'armoire à trophées.','{s} pour {moi} : une victoire à l\'ancienne, sale et méritée.','victoire de {moi}, {s}. Je n\'ai rien compris à la tactique, mais j\'ai tout compris au score.','{s}, et {moi} repart avec les points. Le reste, c\'est de la littérature.'],
  n:['un nul {s}, on appelait ça une sieste payante. Personne n\'a gagné, sauf le vendeur de saucisses.','nul {s} entre {moi} et {eux} : deux équipes, zéro vainqueur, un vieux chroniqueur qui s\'endort.','{s} : un nul. Ni pain ni sel, juste la soupe.','partage des points entre {moi} et {eux}, {s}. Tout le monde râle, donc c\'est juste.'],
  d:['défaite {s} pour {moi}, et ça ne m\'étonne pas : on ne met plus de clous dans les crampons, voilà le problème.','{s} pour {eux} : j\'ai vu des défenses de moulin mieux tenues. Chez {moi}, il faut se reprendre, et vite.','défaite {s} pour {moi}. De mon temps, on perdait aussi, mais avec du panache.','{s} pour {eux}, et {moi} rentre bredouille. On a vu pire. Hier, par exemple.','perdre {s}, ça arrive. Le refaire, ce serait une habitude.'],
  d_large:['une raclée pareille ({s}), on la cachait à sa famille. Chez {moi}, on a joué comme un troupeau de moutons sans berger, et sans moutons.','{s}… Je cherche encore un point positif chez {moi}. Ah si : la pluie n\'est pas venue.','{s} : j\'ai cru que le tableau d\'affichage avait le hoquet. Chez {moi}, il faut tout revoir, même les chaussettes.','{s} : une déroute. Chez {moi}, on a défendu comme on range un grenier : en laissant tout traîner.']};
const GASPARD_DETAIL={
  heros:['Mention à {h}, qui jouait comme mon grand-oncle : vite, fort et sans demander la permission.','{h} mérite sa chope : un match à l\'ancienne.','Je tire mon chapeau à {h}. Enfin, je le tirerais si on ne me l\'avait pas volé à la mi-temps.','{h} a joué comme on jouait avant : avec le cœur, les coudes et un peu les dents.','Un mot pour {h} : bravo. Deux mots : bravo, bravo.','{h}, si tu me lis : ma fille est célibataire.'],
  casse:['Et {c} sur civière : de mon temps, on appelait ça une petite soirée.','Avec {c} sur le carreau, l\'infirmerie va devoir pousser les murs.','{c} sorti{x} sur civière : les brancardiers ont fait des heures supplémentaires.','Et {c} à l\'infirmerie. Le kiné m\'a dit qu\'il n\'avait plus de bandes. Il lui reste de la ficelle.','{c} évacué{x} : je souhaite un prompt rétablissement, et une meilleure défense.'],
  calme:['Pas un blessé : on se ramollit, je vous le dis.','Aucun blessé, aucun scandale : à mon âge, le cœur ne tient plus ces émotions-là… ni leur absence.','Pas une civière de tout le match. Les brancardiers ont joué aux osselets.','Zéro blessé. De mon temps, on aurait remboursé les billets.','Un match propre. Trop propre. Je me méfie.']};
const HOROSCOPE=[
  'Une rencontre importante vous attend. Probablement un poteau.',
  'Vénus est en Bélier, votre pilier aussi : évitez de le contrarier.',
  'Le destin vous sourit. Il lui manque deux dents, mais il sourit.',
  'Journée propice aux grandes décisions. Et aux petites siestes.',
  'Un inconnu vous tendra la main. Comptez vos doigts ensuite.',
  'Les astres conseillent la prudence. Les supporters, la brutalité.',
  'Votre chiffre porte-bonheur : 3. Votre chiffre malheureux : le score adverse.',
  'Une vieille rancune refait surface. Elle a apporté des amis.',
  'Évitez les escaliers, les arbitres et les promesses de votre chineur.',
  'Votre santé est excellente. Celle de vos adversaires, moins, si tout va bien.',
  'Un message important arrive par pigeon. Ne mangez pas le pigeon.',
  'Mars favorise vos ambitions. Votre caisse, beaucoup moins.',
  'Les étoiles sont alignées. Votre défense, pas du tout.',
  'Bonne semaine pour investir. Mauvaise semaine pour le dire à votre trésorier.',
  'Quelqu\'un pense à vous. C\'est l\'huissier.',
  'Tendance à la mélancolie le soir : prenez une soupe, pas un carton.',
  'Votre étoile brille. Ce n\'est peut-être qu\'une torche de supporter.',
  'Le hasard fait bien les choses. L\'arbitre, beaucoup moins.',
  'Chance au jeu, malchance aux vestiaires : cachez vos bottes.',
  'Une surprise vous attend à la mi-temps. Elle est verte et elle sautille.',
  'Saturne vous conseille de lacer vos bottes. Les deux.',
  'Un ami vous doit de l\'argent. Un ennemi aussi. Devinez lequel paiera.',
  'La lune est pleine, votre infirmerie aussi.',
  'Jupiter vous promet la gloire. Jupiter promet beaucoup de choses.',
  'Méfiez-vous des passes en retrait et des beaux-frères.',
  'Votre couleur porte-bonheur : le bleu. Comme les bleus de lundi.',
  'Les planètes approuvent votre plan de jeu. Votre arrière gauche, moins.',
  'Un voyage est à prévoir. Sur civière, de préférence en descente.',
  'Votre charme opère. Sur l\'arbitre, hélas, pas du tout.',
  'Semaine idéale pour se faire des amis. Évitez le cogneur d\'en face.',
  'Mercure rétrograde : vos passes aussi.',
  'Un secret sera révélé. Il concerne la recette de la tourte.',
  'Les astres sont formels : il pleuvra. Ils se trompent rarement sur la pluie.',
  'Évitez les décisions hâtives. Et les chopes hâtives.',
  'Un nouveau talent se révèle. C\'est le vendeur de saucisses.',
  'Votre patience sera récompensée. Vers la 79e minute.',
  'Vous croiserez un chat noir. Il jouera pour l\'adversaire.',
  'Votre énergie est au sommet. Votre classement, un peu moins.',
  'Prenez soin de vos genoux, ils ont des choses à vous dire.',
  'Une dispute éclate au vestiaire. Elle portera sur les chaussettes.',
  'Le vent tourne. Il emporte aussi le chapeau du président.',
  'Bonne période pour les cogneurs. Mauvaise pour ceux qu\'ils croisent.',
  'Votre étoile filante est en fait le ballon, dégagé très haut.',
  'Les astres vous déconseillent de compter sur la chance. Comptez sur vos cogneurs.',
  'Un rêve étrange vous visitera : un arbitre qui s\'excuse.',
  'Votre élan est irrésistible. Votre souffle, lui, résiste mal.',
  'La fortune sourit aux audacieux. Elle grimace devant les imprudents.',
  'Votre nombre de la semaine : 7. Le nombre de points de suture : aussi.',
  'Un admirateur secret vous observe depuis la tribune. Il a une fourche.',
  'Les astres vous voient en tête du classement. Les astres ont bu.',
  'Évitez le poisson vendredi et le pressing défensif samedi.',
  'Vous recevrez un cadeau inattendu. Un carton jaune, sans doute.',
  'Neptune vous recommande l\'eau. La buvette recommande le contraire.',
  'Votre intuition est bonne. Votre jeu de tête, à revoir.',
  'Les augures annoncent un match serré. Comme vos crampons.',
  'Un vieux grimoire vous conseille la prudence. Il a été écrit par un défenseur.',
  'Une alliance inattendue se noue. Entre votre pilier et le poteau.',
  'Votre moral remonte. Votre défense, elle, redescend.',
  'Le grand sorcier de Mornebouse vous voit champion. Il voit aussi des fées.'];
function rubriquesGazette(S,res,x,i){const moi=x.moi||0,o=1-i,M=S.teams[moi],A=S.teams[i===0?res.ext:res.dom];
  let h=2166136261;('rub|'+S.saison+'|'+x.jour+'|'+moi+'|'+M.nom).split('').forEach(c=>{h=Math.imul(h^c.charCodeAt(0),16777619)});
  const rg=graine(h>>>0),pk=a=>a[Math.floor(rg()*a.length)];
  const nous=res.score[i],eux=res.score[o],ec=Math.abs(nous-eux),r=nous>eux?(ec>=3?'v_large':'v'):nous<eux?(ec>=3?'d_large':'d'):'n';
  const s=Math.max(nous,eux)+'-'+Math.min(nous,eux),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  const meil=(res.joueurs&&res.joueurs[i]||[]).slice().sort((a,b)=>b.note-a.note)[0];
  const sortis=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)).map(e=>e.v).filter(n=>n&&!/^(un|une) /.test(n)); /* 22/12 (relecture) : la victime (e.v) ; avant, on plaignait l'auteur du coup */
  const mi=n=>String(n).replace(/^(Les|La|Le) /,m=>m.toLowerCase());
  const rem=t=>t.replace(/\{Moi\}/g,M.court).replace(/\{moi\}/g,mi(M.court)).replace(/\{Eux\}/g,A.court).replace(/\{eux\}/g,mi(A.court)).replace(/\{s\}/g,s).replace(/\{h\}/g,meil?meil.nom.split(' ')[0]:'le capitaine').replace(/\{c\}/g,sortis.length>1?sortis.length+' joueurs':(sortis[0]||'').split(' ')[0]).replace(/\{x\}/g,sortis.length>1?'s':''); /* t7 : « 4 joueurs évacués » */
  let coeur=rem(gzTire(S,'gc'+r+moi,GASPARD_COEUR[r],rg));
  const det=sortis.length?gzTire(S,'gdc'+moi,GASPARD_DETAIL.casse,rg):meil&&rg()<.6?gzTire(S,'gdh'+moi,GASPARD_DETAIL.heros,rg):gzTire(S,'gdk'+moi,GASPARD_DETAIL.calme,rg);
  let debut=/^(un|une) /.test(coeur)?'De mon temps, ':gzTire(S,'gdeb'+moi,GASPARD_DEBUT,rg);if(/ : $/.test(debut)&&/^[^.!?]* : /.test(coeur))debut=debut.replace(/ : $/,', '); /* 22/12 (relecture) : jamais deux « : » dans la même phrase ; « De mon temps, » ne va que devant un souvenir (les phrases qui commencent par « un / une ») */ /* son tic : « de mon temps » devant les souvenirs */
  const texte=debut+coeur+' '+rem(det)+' '+gzTire(S,'gfin'+moi,GASPARD_FIN,rg);
  /* l'horoscope : une ligne par peuple de la ligue, tirées sans remise */
  /* LABO 10/10 : 60 prédictions, aucune ne revient avant que la réserve soit épuisée (gzTire) */
  const peuples=(typeof RACE_IDS!=='undefined'?RACE_IDS:[]).filter(k=>RACES[k]);
  /* 18/12 : les peuples présents dans la ligue d'abord, quatre au plus par numéro (avant : tous, et la réserve s'épuisait en cinq numéros) */
  const pres=new Set((S.teams||[]).map(T=>T.race||T.peuple).filter(Boolean));const pp=peuples.filter(k=>pres.has(k)).concat(peuples.filter(k=>!pres.has(k)));
  const horo=pp.slice(0,4).map(k=>[RACES[k].pl,gzTire(S,'horo'+moi,HOROSCOPE,rg)]);
  /* LABO (15/12) : le courrier des lecteurs. 1 ou 2 lettres de supporters fictifs (même graine que les rubriques), parfois une réponse sèche
     de la rédaction ; en ligue, les lettres envoyées par les amis pour cette journée passent en premier, signées de leur pseudo. */
  const courrier=[];
  const amis=(S.courrier||[]).filter(l=>l.j===(x.amical?0:(x.jour||1)-1)).slice(0,4).map(l=>({de:l.pseudo||l.club||'Un lecteur',lieu:l.club?'coach de '+l.club:'',txt:l.txt,ami:true}));
  courrier.push(...amis);
  const rang=typeof rangDe==='function'?rangDe(S,moi):0,nT=S.teams.length,blesses=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)&&e.c===o).map(e=>e.v).filter(n=>n&&!/^(un|une) /.test(n)); /* 22/12 : NOS blessés (coup porté par l'adversaire) */
  const recrue=(M.joueurs||[]).find(p=>!p.temp&&!p.mort&&typeof p.arr==='number'&&p.arr<=1);
  const sujets=[r.startsWith('v')?'victoire':r.startsWith('d')?'defaite':'nul'];
  if(blesses.length)sujets.push('blessure');if(recrue)sujets.push('recrue');if(rang===1)sujets.push('premier');else if(rang===nT)sujets.push('dernier');
  if(S.evt)sujets.push('rebondissement');
  const nb=amis.length?(rg()<.5?1:0):(rg()<.5?1:2);
  for(let k=0;k<nb;k++){const suj=k===0?sujets[0]:pk(sujets.length>1?sujets.slice(1):sujets);
    const t=rem(gzTire(S,'cour'+suj+moi,COURRIER[suj],rg).replace(/\{b\}/g,blesses.length?String(blesses[0]).split(' ')[0]:'notre gars').replace(/\{r\}/g,recrue?recrue.nom.split(' ')[0]:'le nouveau'));
    courrier.push({de:gzTire(S,'lect'+moi,LECTEURS,rg),lieu:pk(LIEUX),txt:cap(t),rep:rg()<.4?gzTire(S,'crep'+moi,COURRIER_REP,rg):null})}
  let capMot=null;try{capMot=motCapitaine(S,res,i,moi,hasardDe('capitaine',S.saison,x.jour,moi,M.nom))}catch(e){} /* 21/12 : le mot du capitaine (graine à part : les autres rubriques ne bougent pas) */
  return{chron:{nom:GASPARD.nom,sig:typeof GZV!=='undefined'?gzTire(S,'gsig'+moi,GZV.gaspardSig,rg):GASPARD.sig,texte:cap(texte)},horo,courrier,capMot}}
const LECTEURS=['Gontran Pied-de-Cochon','Mémé Berthe','Un abonné depuis toujours','Firmin le Charron','Les jumeaux Tabourin','Ursule Trois-Mentons','Un nain en colère','Anonyme (mais je signe quand même)','Hector, ancien porteur d\'eau','La tante d\'un remplaçant','Léonce Cache-Bière','Un elfe qui préfère rester discret'];
const LIEUX=['de la taverne du Gourdin','du village de Mornebouse','de la tribune Est','de Groslard-sur-Boue','du marché aux bestiaux','de la buvette du stade','de la ferme des Trois-Chèvres','de la rue des Tonneliers'];
const COURRIER={
  victoire:['Enfin ! {Moi} a gagné et j\'ai embrassé mon voisin. Je ne le connaissais pas. Il s\'en souviendra.','Une victoire, ça va. Mais la prochaine fois, prévenez avant : j\'avais déjà vendu mon billet.','Bravo à {Moi}. Ma femme dit que je crie trop fort. Ma femme n\'y connaît rien.'],
  defaite:['Encore perdu. J\'ai rangé mon écharpe au fond du tiroir, à côté de mes espoirs.','Perdre contre {Eux}… Je demande le remboursement de mes cris.','Je ne dis pas que l\'entraîneur est nul. Je le pense très fort, c\'est tout.'],
  nul:['Un nul. Ni joie ni peine. Comme ma soupe.','Match nul : j\'ai dormi à la mi-temps et je n\'ai rien raté.','Un point, c\'est un point, répète mon beau-frère. Mon beau-frère se trompe sur tout.'],
  blessure:['Prompt rétablissement à {b} ! Je lui envoie une tourte. Qu\'il ne la partage pas avec l\'infirmier.','{b} sur civière, et personne n\'a puni le coupable ? Je réclame justice, ou au moins une chope.','Mon fils a pleuré en voyant {b} sortir. Moi aussi, mais j\'ai dit que c\'était le vent.','Pour {b} : courage. Pour celui qui l\'a blessé : on se reverra.','{b} à l\'infirmerie, et moi qui avais brodé son nom sur mon bonnet.'],
  recrue:['Ce {r}, d\'où il sort ? Il a l\'air costaud. Ou alors c\'est le maillot.','Bienvenue à {r} ! Qu\'il sache que la tribune Est ne pardonne rien. Mais elle applaudit fort.','On m\'a dit que {r} coûtait une fortune. J\'espère qu\'il sait au moins faire une passe.','{r} a l\'air gentil. On va vite lui apprendre à ne plus l\'être.','Bienvenue {r} ! Le vestiaire sent mauvais, mais on s\'y fait.'],
  premier:['Premiers ! Je l\'avais dit dès la première journée. Bon, je l\'avais dit à mon chien, mais je l\'avais dit.','Premiers du classement : je fais encadrer la page. Et l\'arbitre, je le fais encadrer aussi.','Premiers ! J\'en ai renversé ma soupe sur le chat. Le chat est content aussi.','Tout en haut du classement. Le vertige, c\'est agréable, finalement.'],
  dernier:['Derniers. J\'ai l\'habitude, je suis supporter depuis trente ans.','Derniers du classement : au moins, on ne peut que monter. C\'est ce que je dis chaque année.','Derniers. Mais derniers avec panache, c\'est ce qui compte.','Le fond du classement a ses avantages : on voit bien les étoiles d\'en bas.'],
  rebondissement:['Ce qui se passe au vestiaire en ce moment, c\'est mieux qu\'au théâtre. Et c\'est moins cher.','On me raconte des choses sur les coulisses du club. Je n\'y crois pas. Racontez-m\'en d\'autres.','Il se passe tellement de choses dans ce club qu\'on devrait vendre des billets pour le vestiaire.']};
const COURRIER_REP=['La rédaction : nous transmettons.','La rédaction : non.','La rédaction : nous avons ri. Puis nous avons pleuré.','La rédaction : merci pour la tourte, elle était délicieuse.','La rédaction : écrivez plus lisiblement, cher lecteur.','La rédaction : le courrier des lecteurs n\'est pas un bureau des plaintes. Enfin, si.'];

/* ================= LABO (10/12/2026) : FEUILLETONS DE SAISON ET RIVALITÉS =================
   1. Les feuilletons : deux ou trois fils narratifs par saison, repérés tout seuls dans les vrais faits
      (chasse au record, série noire, série d'invincibilité, retour de blessure d'une vedette,
      transfert qui fâche, arbitre soupçonné). Chaque journée, la gazette donne la suite, puis le dénouement.
   2. Les rivalités qui naissent toutes seules : une vedette blessée, deux défaites contre le même club,
      un match perdu d'un rien… Le prochain match entre les deux clubs devient un « match de revanche »,
      avec un petit enjeu (une prime modeste et un peu de ferveur), sans toucher au moteur de match.
   Tout est tiré avec un hasard à graine propre (hasardDe) : le moteur ne consomme aucun tirage de plus,
   les matchs restent identiques. Les vieilles sauvegardes sans ces données démarrent simplement à vide. */

const FEUIL={maxSaison:3,maxOuverts:2,duree:4,recDefaut:{n:12,nom:'Grobul Mâche-Fer',club:'les Brise-Tibias',s:0}};
const REV={venge:{po:6,pop:2},tient:{po:3,pop:1},maxEnCours:6,points:2};

/* ---------- petits outils ---------- */
const rcR=function(){return hasardDe.apply(null,['recits'].concat(Array.prototype.slice.call(arguments)))};
/* 18/12 : les feuilletons et les rivalités ne reprennent une tournure qu'après avoir fait le tour de la réserve (mémoire dans S.memoR, posée par suitesRecits) */
let RC_MEM=null;const rcPk=(r,a)=>{if(!RC_MEM||!a||a.length<2)return a[Math.floor(r()*a.length)];const k=String(a[0]).slice(0,40);const vus=RC_MEM[k]||(RC_MEM[k]=[]);let L=a.map((_,i)=>i).filter(i=>!vus.includes(i));if(!L.length){vus.length=0;L=a.map((_,i)=>i)}const i=L[Math.floor(r()*L.length)];vus.push(i);return a[i]};
/* [singulier|pluriel@clé] : accord du verbe avec le nom du club (« Les Testeurs récidivent », « Trouvase récidive ») */
const rcAcc=(t,o)=>t.replace(/\[([^|\]]*)\|([^@\]]*)@(\w+)\]/g,(_,a,b,k)=>/^(Les|Des) /.test(String(o[k]||''))?b:a);
const rcMaj=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
const rcArt=t=>t.replace(/([a-zàâçéèêëîïôûùüÿœ,]) (Les|La|Le) (?=[A-ZÀ-Ý])/g,(m,a,b)=>a+' '+b.toLowerCase()+' ').replace(/\bde Les /g,'des ').replace(/\bà Les /g,'aux ').replace(/\bde Le /g,'du ').replace(/\bà Le /g,'au ');
const rcF=(t,o)=>rcMaj(rcArt(elide(remplir(rcAcc(t,o),o))));
const rcA=n=>rcMaj(aN(n));
const rcAR=S=>{try{return typeof divDe==='function'?divDe(S).argent||1:1}catch(e){return 1}};
const rcCourt=T=>T?(T.court||T.nom):'?';
function rcEtat(S){
  let X=S.recits;
  if(!X||typeof X!=='object')X=S.recits={};
  if(!Array.isArray(X.fils))X.fils=[];
  if(!X.rec)X.rec=Object.assign({},FEUIL.recDefaut);
  if(!X.rev||typeof X.rev!=='object')X.rev={};
  if(!X.rivVus||typeof X.rivVus!=='object'){X.rivVus={};Object.keys(S.rivalites||{}).forEach(k=>{X.rivVus[k]=(S.rivalites[k]&&S.rivalites[k].niv)||0})}
  if(X.s!==S.saison){X.s=S.saison;X.n=0;X.fils=[];X.eff=null;X.der=null;X.cles=[]}
  if(!Array.isArray(X.cles))X.cles=[];
  return X}
function rcJoueur(S,pid){for(const T of S.teams){const p=(T.joueurs||[]).find(q=>q.id===pid);if(p)return{p,T}}return null}
function rcGenre(p){const f=p&&p.sexe==='f';return{e:f?'e':'',il:f?'elle':'il',Il:f?'Elle':'Il',le:f?'la':'le',eux:f?'euse':'eur'}}
/* résultats de la saison d'un club, du plus ancien au plus récent : 'v', 'n' ou 'd' */
function rcForme(S,id){return(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===id||h.e===id)).map(h=>{const k=h.d===id?0:1;return h.sc[k]>h.sc[1-k]?'v':h.sc[k]<h.sc[1-k]?'d':'n'})}
function rcSerie(F,test){let n=0;for(let k=F.length-1;k>=0&&test(F[k]);k--)n++;return n}
function rcScore(res,id){const k=res.dom===id?0:1;return res.score[k]+' – '+res.score[1-k]}
function rcResDe(resultats,id){return resultats.find(r=>r.dom===id||r.ext===id)||null}
function rcAdv(S,res,id){return S.teams[res.dom===id?res.ext:res.dom]}
function rcIssue(res,id){const k=res.dom===id?0:1;return res.score[k]>res.score[1-k]?'v':res.score[k]<res.score[1-k]?'d':'n'}
function rcJoue(res,T,pid){if(!res)return null;const k=res.dom===T.id?0:1;return(res.joueurs[k]||[]).find(j=>j.id===pid)||null}
/* une vedette : légende, buteur en vue, ou l'un des deux meilleurs joueurs de son club */
function rcVedette(T,p){if(!T||!p||p.temp||p.mercenaire||p.pret)return false;if(p.leg||(p.sb||0)>=3)return true;
  const top=(T.joueurs||[]).filter(q=>!q.temp&&!q.mort).sort((a,b)=>puissance(b)-puissance(a)).slice(0,2);return top.includes(p)}

/* ================= 1. LES FEUILLETONS ================= */
const RC_ARBITRES=['Maître Gondulphe Siffle-Court','l\'arbitre Anselme Œil-de-Taupe','Maître Hildebert Carton-Facile','Maître Rufus Poche-Pleine','l\'arbitre Gontran Deux-Bourses','Messire Aldebert Lunettes-Sales','l\'arbitre Ermelin Sourde-Oreille'];
const RC_TXT={
  record:{
    titre:['{j} à l\'assaut du record','La chasse au record de {j}','{j} et la plaque de {det}'],
    annonce:['{j} ({c}) en est déjà à {n} buts cette saison. Le record de la ligue, {rec} buts, détenu par {det}, commence à transpirer.','Avec {n} buts au compteur, {j} ({c}) lorgne le record de {rec} buts de {det}. Le graveur de la ligue affûte déjà son burin, au cas où.','{n} buts pour {j} ({c}) : le record de {det} ({rec} buts) n\'est plus très loin. Dans les tavernes, on ressort les vieux registres.'],
    but:['{j} marque encore ({k}) et monte à {n} buts. Plus que {r} pour rejoindre {det}.','Et de {n} pour {j} ! Il en manque {r}. Dans les tavernes, on parie des cochons entiers.','{j} ajoute {k} à sa collection : {n} au total. Le record n\'est plus qu\'à {r}. {det} a fait savoir qu\'il dormait mal.'],
    egal:['{j} égale le record : {n} buts ! Un de plus, et son nom remplace celui de {det} sur la plaque.','{n} buts : {j} rejoint {det} au sommet. La plaque de la ligue n\'a de place que pour un seul nom.'],
    muet:['Journée blanche pour {j}, toujours bloqué{e} à {n} buts. {Il} jure avoir visé les poteaux exprès, pour ménager le suspense.','Pas de but pour {j} cette fois. Son entraîneur lui a confisqué la gazette, à cause de la pression.','{j} reste à {n} buts : les défenses adverses se relaient pour {le} marquer, à trois s\'il le faut.','Rien pour {j} cette journée. On {le} dit nerveu{x}. {Il} dit que c\'est la soupe.'],
    absent:['{j} n\'a pas joué cette journée. Le record attend, {det} respire.','Sans {j} sur le terrain, la chasse au record fait une pause. Le graveur range son burin.'],
    bat:['C\'est fait ! {j} ({c}) passe à {n} buts et efface {det} des tablettes. On a dû réveiller le graveur.','Record battu ! {j} monte à {n} buts. {det} a fait savoir qu\'il contestait, depuis sa retraite, au fond d\'une chope.','{n} buts : {j} entre dans l\'histoire de la ligue. La plaque de {det} servira de dessous-de-plat à la buvette.'],
    fin:['Rideau : {j} termine à {n} buts. Le record de {det} ({rec}) tient bon, pour cette fois.','La saison s\'achève et {j} reste à {n} buts. Le record de {det} a eu chaud : on l\'a vu s\'éponger le front.'],
    parti:['{j} n\'est plus là pour poursuivre la chasse. Le record de {det} respire, mais personne n\'a envie de fêter ça.']},
  noire:{
    titre:['La malédiction {dc}','{c} au fond du puits','{c}, la chute sans fin'],
    annonce:['{c} [vient|viennent@c] d\'enchaîner {n} défaites. Au club, on cherche un coupable : le cuisinier, la lune ou le gazon, qui pousse de travers.','{n} défaites de suite pour {c}. Le président a fait venir un rebouteux. Pour l\'équipe entière.','{c} [a|ont@c] perdu [ses|leurs@c] {n} derniers matchs. Les supporters ont ressorti les cierges, et les navets.'],
    encore:['Et de {n} : {c} [perd|perdent@c] encore, contre {adv} ({s}). On a vu le capitaine parler aux poteaux, pour leur demander conseil.','{n}e défaite d\'affilée ({s} contre {adv}). {c} [a|ont@c] fait bénir les crampons par un ermite. L\'ermite a demandé à être payé d\'avance.','Toujours rien pour {c}, battu[|s@c] par {adv} ({s}). Les supporters ont troqué leurs chants contre une complainte en dix-huit couplets.','{c} [s\'incline|s\'inclinent@c] encore ({s}). L\'entraîneur dort désormais au stade, « pour réfléchir ». Ou pour ne pas rentrer.','Défaite n° {n}, contre {adv} ({s}). Une chèvre porte-bonheur a été achetée. Elle a mangé le tableau d\'affichage.'],
    nul:['Un nul ! {c} [arrache|arrachent@c] un point contre {adv} ({s}). Larmes de joie en tribune : la série noire est rompue, à moitié.','{c} [tient|tiennent@c] {adv} en échec ({s}). Ce n\'est pas une victoire, mais le rebouteux réclame déjà une prime.'],
    gagne:['Délivrance ! {c} [bat|battent@c] {adv} ({s}) et [brise|brisent@c] la malédiction. La chèvre a été promue mascotte officielle.','{c} [gagne|gagnent@c] enfin, contre {adv} ({s}) ! Fin de la série noire. Le rebouteux exige sa part de la prime de match.','Victoire de {c} contre {adv} ({s}) : la malédiction est levée. Le capitaine a remercié les poteaux, qui n\'ont rien dit.'],
    lasse:['La gazette renonce à compter : {c} [est|sont@c] toujours en crise, mais nos lecteurs réclament d\'autres nouvelles. On vous préviendra s\'ils gagnent un jour.'],
    fin:['La saison s\'achève sans délivrance pour {c}. L\'été servira à brûler de l\'encens dans le vestiaire.']},
  invaincu:{
    titre:['Qui arrêtera {c} ?','{c}, l\'invincible armada','La série {dc}'],
    annonce:['{c} [reste|restent@c] sur {n} matchs sans défaite. Dans la ligue, on cherche la recette ; le cuisinier {dc} refuse de la donner.','{n} matchs sans perdre pour {c}. Les autres clubs commencent à envoyer des espions, déguisés en vendeurs de saucisses.'],
    encore:['{n} matchs sans défaite pour {c}, cette fois contre {adv} ({s}). Les joueurs refusent de changer de chaussettes. L\'odeur fait partie de la tactique.','La série continue : {c} [n\'a|n\'ont@c] plus perdu depuis {n} matchs ({s} contre {adv}). Un barde a commencé la ballade ; il lui manque la fin.','{c} [tient|tiennent@c] toujours ({s} contre {adv}) : {n} matchs sans défaite. Les bookmakers ont fermé boutique.'],
    perd:['Fin de l\'invincibilité ! {adv} [fait|font@adv] tomber {c} ({s}) après {n} matchs sans défaite. Les chaussettes vont enfin pouvoir être lavées.','{adv} l\'[a|ont@adv] fait : {c} [perd|perdent@c] ({s}), et la série s\'arrête à {n}. Le barde a trouvé la fin de sa ballade ; elle est triste.'],
    lasse:['La gazette s\'est lassée de compter : {n} matchs sans défaite. À ce stade, c\'est {c} qui [devrait|devraient@c] écrire le journal.'],
    fin:['La saison se termine et {c} [n\'a|n\'ont@c] toujours pas rompu : {n} matchs sans défaite. La ballade aura une suite.']},
  retour:{
    titre:['Le retour de {j}','{j}, la longue convalescence','{j} et le plâtre'],
    annonce:['Coup de tonnerre : {j}, la vedette {dc}, est à l\'infirmerie pour {b}, après un choc avec {f} ({fc}). Le club retient son souffle, et les bandages.','{j} ({c}) sort sur civière, victime de {f} ({fc}). Diagnostic du guérisseur : {b} d\'absence, et une soupe d\'ortie matin et soir.'],
    soins:['Nouvelles de l\'infirmerie : {j} a remué un orteil. Tout le vestiaire a applaudi. Encore {b}.','{j} suit une rééducation de pointe : soulever des tonneaux, puis les vider. Encore {b}.','Le guérisseur {dc} prescrit à {j} des chansons et du bouillon. Retour prévu dans {b}.','On a vu {j} trottiner autour du stade. Trois pas, puis une sieste. Encore {b}.'],
    banc:['{j} est guéri{e}, mais n\'a pas joué. Les supporters grondent, l\'entraîneur parle de « prudence ».','Toujours pas de {j} sur la feuille de match. Officiellement : « une gêne ». Officieusement : le kiné a perdu ses bandages.'],
    lasse:['La gazette referme le dossier médical : on reparlera de {j} le jour où {il} remettra les crampons.'],
    top:['{j} est de retour, et quel retour : {note} sur 10 contre {adv}{buts}. L\'infirmerie a fait encadrer le plâtre.','Retour triomphal de {j} contre {adv} : {note} sur 10{buts}. Le public a chanté son nom jusqu\'à la buvette.'],
    moyen:['{j} a rejoué contre {adv} ({note} sur 10). Pas encore sa meilleure forme, mais le public a chanté son nom pendant tout l\'échauffement.'],
    bof:['Retour difficile pour {j} ({note} sur 10 contre {adv}). Les jambes sont revenues ; la tête est encore à l\'infirmerie.'],
    fin:['La saison se termine sans le retour de {j}. Rendez-vous à la reprise, avec des genoux neufs.'],
    parti:['Triste épilogue : {j} ne reviendra pas sous le maillot {dc}.']},
  transfert:{
    titre:['L\'affaire {j}','{j}, le transfert qui fâche','{j} change de crèmerie'],
    annonce:['{j} a quitté {anc} pour {nouv}. Chez {anc}, on brûle les maillots à son nom ; chez {nouv}, on les vend deux fois plus cher.','Transfert polémique : {j} passe de {anc} à {nouv}. Les supporters {danc} parlent de trahison ; ceux {dnouv}, d\'affaire du siècle.'],
    but:['{j} marque pour {nouv} ({k}). Chez {anc}, on fait semblant de ne pas avoir lu la gazette.','Premier coup d\'éclat de {j} sous ses nouvelles couleurs : {k} contre {adv}. {aanc}, le silence est assourdissant.'],
    joue:['{j} a joué pour {nouv} ({note} sur 10 contre {adv}). Les sifflets {danc} se sont entendus jusqu\'ici.','{j} découvre le vestiaire {dnouv} : {note} sur 10 contre {adv}. On attend mieux, pour le prix.'],
    absent:['{j} n\'a pas encore joué pour {nouv}. Ses anciens supporters ricanent, ses nouveaux s\'impatientent.'],
    retrouve:['Retrouvailles explosives : {j} affrontait {anc} ({s}). Bilan : {note} sur 10{buts}. {sif}','Le grand soir : {j} face à son ancien club, {anc} ({s}). {note} sur 10{buts}. {sif}'],
    bilanBon:['Bilan de l\'affaire : {k} avec {nouv}. Les critiques se sont tues ; {anc} a rangé les allumettes.'],
    bilanBof:['Bilan de l\'affaire : pas grand-chose sous le maillot {dnouv}. {aanc}, on rit sous cape.'],
    parti:['L\'affaire {j} s\'arrête là : {il} n\'est plus à {nouv}.']},
  arbitre:{
    titre:['L\'affaire {a}','{A} dans la tourmente','Le sifflet de la discorde'],
    annonce:['Pendant {dom} – {ext} ({s}), {a} n\'a pas vu {av} de {c}. Une enquête est ouverte ; {a} jure avoir eu une poussière dans l\'œil. Dans chaque œil.','{c} [a|ont@c] gagné {dom} – {ext} ({s}) avec un arbitre très compréhensif : {a} a manqué {av}. La ligue ouvre une enquête, et ses registres.'],
    scandale:['Scandale ! Une bourse a été découverte dans la chaussette de {a} pendant {dom} – {ext}. {c} [nie|nient@c] tout, même ce qu\'on ne lui reproche pas.'],
    enquete:['La commission d\'éthique s\'est réunie, à la taverne. Elle a commandé trois tournées et ajourné la séance.','Rebondissement : on a vu {a} au marché avec un manteau neuf et un cheval neuf. « Un héritage. » De qui ? « D\'un oncle. » Lequel ? « Le riche. »','Un témoin affirme avoir vu quelqu\'un {dc} remettre une tourte à {a}. Une tourte pleine de pièces, précise le témoin, qui s\'est cassé une dent dessus.','{a} a été entendu par la commission. Il a répondu à toutes les questions par « Pardon ? ». Sa défense plaide la surdité.'],
    blanchi:['Verdict : {a} est blanchi, faute de preuves. Il a offert une tournée à la commission. Personne n\'y voit malice.','Fin de l\'enquête : rien de prouvé contre {a}, qui repart avec son sifflet et un deuxième cheval.'],
    suspendu:['Verdict : {a} est suspendu et condamné à arbitrer les matchs de poussins jusqu\'à l\'été. Les poussins ont fait appel.','{a} est rayé des feuilles de match pour le reste de la saison. Il ouvre une auberge. Les prix y sont, paraît-il, négociables.']}
};

/* --- la détection : qui mérite un feuilleton ce jour-là ? --- */
function rcCandidats(S,X,resultats,jour,nbJ){
  const C=[],H=new Set(S.teams.filter(estH).map(T=>T.id)),bonusH=ids=>ids.some(i=>H.has(i))?.6:0;
  /* la chasse au record */
  S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(p.temp||p.mort)return;const n=p.sb||0,rec=X.rec.n;
    if(n>=Math.max(4,rec-4)&&n<=rec&&jour<nbJ-1)C.push({type:'record',cle:'record:'+p.id,score:1+n/rec+bonusH([T.id]),clubs:[T.id],pid:p.id,d:{n0:n}})}));
  /* séries noires et séries d'invincibilité */
  S.teams.forEach(T=>{const F=rcForme(S,T.id);const d=rcSerie(F,x=>x==='d'),u=rcSerie(F,x=>x!=='d');
    if(d>=3)C.push({type:'noire',cle:'noire:'+T.id+':'+(F.length-d),score:.9+d*.12+bonusH([T.id]),clubs:[T.id],d:{n:d}});
    if(u>=4&&F.length>=4)C.push({type:'invaincu',cle:'invaincu:'+T.id+':'+(F.length-u),score:.8+u*.1+bonusH([T.id]),clubs:[T.id],d:{n:u}})});
  /* la vedette blessée */
  resultats.forEach(res=>res.ev.forEach(e=>{if(!['blesse','grave'].includes(e.k)||e.vid==null)return;
    const TV=S.teams[e.c===0?res.ext:res.dom],TA=S.teams[e.c===0?res.dom:res.ext];const p=TV&&(TV.joueurs||[]).find(q=>q.id===e.vid);
    if(!p||p.mort||!(p.blesse>=2)||!rcVedette(TV,p))return;
    C.push({type:'retour',cle:'retour:'+p.id,score:1.1+(p.leg?.3:0)+Math.min(.4,p.blesse*.08)+bonusH([TV.id]),clubs:[TV.id],pid:p.id,d:{f:e.j||'un adversaire',fc:rcCourt(TA),b0:p.blesse}})}));
  /* le transfert qui fâche (dans la saison : on compare avec l'effectif de la journée précédente) */
  if(X.eff)S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(p.temp||p.mercenaire||p.pret)return;const av=X.eff[p.id];
    if(av==null||av===T.nom)return;const A=S.teams.find(t=>t.nom===av);if(!A)return;
    if(!(p.leg||(p.sb||0)>=2||(p.buts||0)>=8||rcVedette(T,p)))return;
    C.push({type:'transfert',cle:'transfert:'+p.id,score:1.2+bonusH([T.id,A.id]),clubs:[T.id,A.id],pid:p.id,d:{anc:A.nom,ancId:A.id,sb0:p.sb||0}})}));
  /* l'arbitre soupçonné */
  resultats.forEach(res=>[0,1].forEach(k=>{const st=res.st[k];if(!res.pot||!res.pot[k])return;const T=S.teams[k?res.ext:res.dom];
    const gagne=res.score[k]>res.score[1-k];if(!(st.scandale||(gagne&&(st.aveugle||0)>=2)))return;
    C.push({type:'arbitre',cle:'arbitre:'+res.dom+':'+res.ext+':'+jour,score:.95+(st.scandale?.3:0)+bonusH([res.dom,res.ext]),clubs:[T.id],d:{dom:rcCourt(S.teams[res.dom]),ext:rcCourt(S.teams[res.ext]),s:res.score[0]+' – '+res.score[1],av:st.aveugle||0,scandale:!!st.scandale}})}));
  return C}

function rcVars(S,fil){
  const v={};const X=S.recits;
  if(fil.pid!=null){const o=rcJoueur(S,fil.pid);const p=o?o.p:null;v.j=p?p.nom:fil.d.nom||'?';Object.assign(v,rcGenre(p||{sexe:fil.d.sexe}));v.x=p&&p.sexe==='f'?'se':'x';
    if(o){v.c=rcCourt(o.T);v.dc=deN(rcCourt(o.T))}}
  const T=S.teams[fil.clubs[0]];if(T&&!v.c){v.c=rcCourt(T);v.dc=deN(rcCourt(T))}
  v.rec=X.rec.n;v.det=X.rec.nom;
  return Object.assign(v,fil.d||{})}

function rcOuvrir(S,X,c,jour,r){
  const o=c.pid!=null?rcJoueur(S,c.pid):null;
  const fil={id:c.cle,type:c.type,clubs:c.clubs,pid:c.pid,deb:jour+1,d:Object.assign({},c.d),ep:[],fin:null};
  if(o){fil.d.nom=o.p.nom;fil.d.sexe=o.p.sexe||null}
  const T=RC_TXT[c.type];let v=rcVars(S,fil);
  if(c.type==='record'){v.n=o?o.p.sb:0;fil.d.n=v.n}
  if(c.type==='retour'){v.b=pl(o?o.p.blesse:fil.d.b0,'match')}
  if(c.type==='transfert'){const N=o?o.T:null;fil.d.nouv=N?N.nom:'?';fil.d.nouvId=N?N.id:null;v=rcVars(S,fil);v.anc=fil.d.anc;v.nouv=fil.d.nouv;v.danc=deN(fil.d.anc);v.dnouv=deN(fil.d.nouv);v.aanc=rcA(fil.d.anc)}
  if(c.type==='arbitre'){const a=rcPk(r,RC_ARBITRES);fil.d.a=a;v.a=a;v.A=a.charAt(0).toUpperCase()+a.slice(1);v.av=pl(c.d.av,'faute');fil.d.c=v.c}
  fil.titre=rcF(rcPk(r,T.titre),v);
  fil.ep.push({j:jour+1,t:rcF(rcPk(r,c.type==='arbitre'&&c.d.scandale?T.scandale:T.annonce),v),k:'annonce'});
  return fil}

/* la suite d'un fil ouvert : renvoie {t, fin, k} ou null s'il n'y a rien à dire cette journée */
function rcSuite(S,X,fil,resultats,jour,nbJ,r){
  const T=RC_TXT[fil.type],v=rcVars(S,fil),dernier=jour>=nbJ-1,nEp=fil.ep.length;
  const o=fil.pid!=null?rcJoueur(S,fil.pid):null;
  /* on ne ressert pas deux fois la même tournure dans un même feuilleton */
  const u=fil.u||(fil.u={});
  const tire=k=>{const pool=T[k]||[''],vus=u[k]||(u[k]=[]);let L=pool.map((_,i)=>i).filter(i=>!vus.includes(i));if(!L.length){vus.length=0;L=pool.map((_,i)=>i)}const i=L[Math.floor(r()*L.length)];vus.push(i);return rcF(pool[i],v)};
  switch(fil.type){
    case'record':{
      if(!o||o.p.mort)return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id),n=o.p.sb||0,k=n-(fil.d.n||0);fil.d.n=n;v.n=n;
      if(res)v.adv=rcCourt(rcAdv(S,res,o.T.id));
      if(n>X.rec.n){const vieux=X.rec;v.det=vieux.nom;X.rec={n,nom:o.p.nom,club:rcCourt(o.T),s:S.saison};return{t:tire('bat'),fin:true,k:'heureux'}}
      if(k>0){v.k=pl(k,'but');v.r=pl(Math.max(1,X.rec.n-n),'but');if(n===X.rec.n)return{t:tire('egal'),fin:dernier,k:dernier?'triste':null};
        return{t:tire('but')+(dernier?' '+tire('fin'):''),fin:dernier,k:dernier?'triste':null}}
      if(dernier)return{t:tire('fin'),fin:true,k:'triste'};
      return{t:j?tire('muet'):tire('absent'),fin:false}}
    case'noire':{
      const Tm=S.teams[fil.clubs[0]],res=Tm&&rcResDe(resultats,Tm.id);if(!res)return dernier?{t:tire('fin'),fin:true,k:'triste'}:null;
      const is=rcIssue(res,Tm.id);v.adv=rcCourt(rcAdv(S,res,Tm.id));v.s=rcScore(res,Tm.id);
      if(is==='v')return{t:tire('gagne'),fin:true,k:'heureux'};
      if(is==='d'){fil.d.n=(fil.d.n||0)+1;v.n=fil.d.n}
      const txt=is==='n'?tire('nul'):tire('encore');
      if(dernier)return{t:txt+' '+tire('fin'),fin:true,k:'triste'};
      if(nEp>=FEUIL.duree)return{t:txt+' '+tire('lasse'),fin:true,k:'triste'};
      return{t:txt,fin:false}}
    case'invaincu':{
      const Tm=S.teams[fil.clubs[0]],res=Tm&&rcResDe(resultats,Tm.id);if(!res)return dernier?{t:tire('fin'),fin:true,k:'heureux'}:null;
      const is=rcIssue(res,Tm.id);v.adv=rcCourt(rcAdv(S,res,Tm.id));v.s=rcScore(res,Tm.id);
      if(is==='d'){v.n=fil.d.n;return{t:tire('perd'),fin:true,k:'triste'}}
      fil.d.n=(fil.d.n||0)+1;v.n=fil.d.n;const txt=tire('encore');
      if(dernier)return{t:txt+' '+tire('fin'),fin:true,k:'heureux'};
      if(nEp>=FEUIL.duree+1)return{t:tire('lasse'),fin:true,k:'heureux'};
      return{t:txt,fin:false}}
    case'retour':{
      if(!o||o.p.mort||(fil.clubs[0]!=null&&o.T.id!==fil.clubs[0]))return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id);
      if(j&&!(o.p.blesse>0&&!j.note)){const b=(j.perf&&j.perf.b)||0;v.note=String(j.note).replace('.',',');v.adv=rcCourt(rcAdv(S,res,o.T.id));v.buts=b?' et '+pl(b,'but'):'';
        return{t:tire(j.note>=7?'top':j.note>=5.5?'moyen':'bof'),fin:true,k:j.note>=5.5?'heureux':'triste'}}
      if(o.p.blesse>0){v.b=pl(o.p.blesse,'match');if(dernier)return{t:tire('fin'),fin:true,k:'triste'};if(nEp>=FEUIL.duree+1)return{t:tire('soins')+' '+tire('lasse'),fin:true,k:'triste'};return{t:tire('soins'),fin:false}}
      if(dernier)return{t:tire('banc')+' '+tire('fin'),fin:true,k:'triste'};
      if(nEp>=FEUIL.duree)return{t:tire('banc')+' '+tire('lasse'),fin:true,k:'triste'};
      return{t:tire('banc'),fin:false}}
    case'transfert':{
      v.anc=fil.d.anc;v.nouv=fil.d.nouv;v.danc=deN(fil.d.anc);v.dnouv=deN(fil.d.nouv);v.aanc=rcA(fil.d.anc);
      if(!o||o.p.mort||o.T.nom!==fil.d.nouv)return{t:tire('parti'),fin:true,k:'triste'};
      const res=rcResDe(resultats,o.T.id),j=rcJoue(res,o.T,o.p.id);const tot=(o.p.sb||0)-(fil.d.sb0||0);
      if(res){const adv=rcAdv(S,res,o.T.id);v.adv=rcCourt(adv);v.s=rcScore(res,o.T.id);
        if(adv&&adv.nom===fil.d.anc&&j){const b=(j.perf&&j.perf.b)||0;v.note=String(j.note).replace('.',',');v.buts=b?' et '+pl(b,'but'):'';
          v.sif=b?rcPk(r,['Il a célébré devant la tribune adverse. Mauvaise idée, excellente photo.','Les anciens supporters ont lancé des navets ; il les a ramassés pour la soupe.']):rcPk(r,['Ses anciens supporters l\'ont sifflé du début à la fin, par principe.','On l\'a vu saluer son ancien vestiaire. Personne n\'a répondu, sauf le chat.']);
          return{t:tire('retrouve'),fin:true,k:b||j.note>=7?'heureux':'triste'}}}
      const bilan=()=>{v.k=pl(tot,'but');return tire(tot>=2?'bilanBon':'bilanBof')};
      let txt;if(j&&j.perf&&j.perf.b){v.k=pl(j.perf.b,'but');txt=tire('but')}else if(j){v.note=String(j.note).replace('.',',');txt=tire('joue')}else txt=tire('absent');
      if(dernier||nEp>=FEUIL.duree)return{t:txt+' '+bilan(),fin:true,k:tot>=2?'heureux':'triste'};
      return{t:txt,fin:false}}
    case'arbitre':{
      v.a=fil.d.a;v.dc=deN(fil.d.c||'');
      if(nEp>=3||dernier)return{t:tire(fil.d.scandale?'suspendu':'blanchi'),fin:true,k:fil.d.scandale?'triste':'heureux'};
      return{t:tire('enquete'),fin:false}}
  }
  return null}

function rcFeuilletons(S,X,resultats,jour,nbJ){
  const eps=[];
  /* 1. la suite des fils en cours */
  X.fils.filter(f=>!f.fin).forEach(f=>{const r=rcR(S.saison,jour,f.id);let s=null;try{s=rcSuite(S,X,f,resultats,jour,nbJ,r)}catch(e){s=null}
    if(!s)return;f.ep.push({j:jour+1,t:s.t,k:s.fin?'fin':'suite'});if(f.fin==null&&s.fin)f.fin={j:jour+1,k:s.k||'triste'};eps.push(f.id)});
  /* 2. un nouveau fil, au plus un par journée, deux en même temps, trois par saison */
  if(X.n<FEUIL.maxSaison&&jour<nbJ-1&&X.fils.filter(f=>!f.fin).length<FEUIL.maxOuverts){
    const r=rcR(S.saison,jour,'nouveau');
    const pris=new Set(X.fils.filter(f=>!f.fin).flatMap(f=>f.clubs.concat(f.pid!=null?['p'+f.pid]:[])));
    const types=new Set(X.fils.map(f=>f.type));
    const C=rcCandidats(S,X,resultats,jour,nbJ).filter(c=>!X.cles.includes(c.cle)&&!(c.pid!=null&&pris.has('p'+c.pid))&&!c.clubs.every(id=>pris.has(id)))
      .map(c=>Object.assign(c,{w:c.score*(types.has(c.type)?.55:1)*(.85+r()*.3)})).sort((a,b)=>b.w-a.w);
    /* en début de saison on est plus exigeant, pour garder de la place aux belles histoires */
    const seuil=jour<2?1.25:1;
    if(C.length&&C[0].w>=seuil){const f=rcOuvrir(S,X,C[0],jour,r);X.fils.push(f);X.cles.push(C[0].cle);X.n++;eps.push(f.id)}
  }
  return eps}

/* ================= 2. LES RIVALITÉS ET LES MATCHS DE REVANCHE ================= */
const RC_RIV={
  vedette:['Une rivalité est née : {f} ({X}) a envoyé {v}, la vedette {dV}, à l\'infirmerie. {aV}, on a affiché son portrait au vestiaire. Pour viser.','Une rivalité est née : en blessant {v}, {f} ({X}) s\'est fait un ennemi juré, et tout le club {dV} avec. Le prochain match entre eux sentira la poudre.'],
  tue:['Une rivalité est née : {f} ({X}) a tué {v}, de {V}. {aV}, on a mis les maillots en berne, et la rancune en bouteille.','Une haine est née : {v} ({V}) ne se relèvera pas du coup de {f} ({X}). Le prochain match entre eux sentira la poudre, et le deuil.'],
  deux:['Une rivalité est née : {X} [bat|battent@X] {V} pour la deuxième fois de suite ({s}). {aV}, on ne prononce plus leur nom : on crache par terre.','Deux défaites de suite contre {X} ({s}) : {V} ne le [supporte|supportent@V] plus. Le président a fait graver la date du prochain match sur sa chope.'],
  serre:['Une rivalité est née : {V} [a|ont@V] perdu d\'un rien contre {X} ({s}){det}. Le prochain match entre eux sentira la poudre.','{V} [s\'incline|s\'inclinent@V] d\'un souffle face à {X} ({s}){det}. Au vestiaire, on parle déjà de revanche.'],
  venge:['Revanche prise ! {V} [bat|battent@V] {X} ({s}) et lave l\'affront. Prime de revanche : +{po} po et +{pop} de ferveur.','{V} [tenait|tenaient@V] [sa|leur@V] revanche, et l\'[a|ont@V] prise : {s} contre {X}. Le public chante encore. Prime : +{po} po, +{pop} de ferveur.'],
  tient:['{X} [récidive|récidivent@X] ({s}) : {V} [voulait|voulaient@V] [sa|leur@V] revanche, et [repart|repartent@V] avec une humiliation de plus. {X} [empoche|empochent@X] +{po} po et +{pop} de ferveur.','{V} [a|ont@V] raté [sa|leur@V] revanche contre {X} ({s}). {X} [savoure|savourent@X] : +{po} po et +{pop} de ferveur.'],
  nul:['Match de revanche sans vainqueur entre {V} et {X} ({s}). Rien n\'est réglé ; les deux présidents se sont quittés sans se serrer la main.'],
  duelVenge:['Et {v} a rendu la monnaie à {f}, qui finit sur civière.','Le duel {v} contre {f} a tourné à l\'avantage du premier : {f} est sorti{e2} sur civière.'],
  monte:['La rivalité entre {A} et {B} monte d\'un cran : {nom}.'],
};
const rcCle=(a,b)=>[a,b].sort().join('|');
/* la revanche en attente entre deux clubs (dans un sens ou dans l'autre), avec ses deux noms pour éviter les confusions d'une division à l'autre */
function revancheEntre(S,a,b){const X=S&&S.recits;if(!X||!X.rev)return null;const A=S.teams[a],B=S.teams[b];if(!A||!B)return null;
  const x=X.rev[rcCle(A.nom,B.nom)];if(!x)return null;return x}
function rcPrime(S,k){const AR=rcAR(S);return{po:Math.max(1,Math.round(REV[k].po*AR)),pop:REV[k].pop}}
function rcDonner(S,T,lib,g){if(!T)return;if(estH(T)){(T._rev=T._rev||[]).push({lib,po:g.po,pop:g.pop})}else{T.or=(T.or||0)+g.po;T.pop=clamp((T.pop||0)+g.pop,5,100)}}
function rcRivalites(S,X,resultats,jour,po){
  const L=[],R0=rcR(S.saison,jour,'riv'),regles=new Set();let nes=0;const nesClub={};
  const enAttente=id=>{const T=S.teams[id];return T?Object.values(X.rev).filter(x=>x.vn===T.nom||x.xn===T.nom).length:0};
  /* les revanches d'une ancienne saison s'éteignent ; celles dont un club a disparu aussi */
  Object.keys(X.rev).forEach(k=>{const x=X.rev[k];const ok=S.teams.some(T=>T.nom===x.vn)&&S.teams.some(T=>T.nom===x.xn);if(!ok||x.s<S.saison-1)delete X.rev[k]});
  resultats.forEach(res=>{const A=S.teams[res.dom],B=S.teams[res.ext];if(!A||!B)return;const cle=rcCle(A.nom,B.nom);
    /* a. la revanche se joue */
    const x=X.rev[cle];
    if(x){const V=S.teams.find(T=>T.nom===x.vn),Xc=S.teams.find(T=>T.nom===x.xn);
      if(V&&Xc){const is=rcIssue(res,V.id),v={V:rcCourt(V),X:rcCourt(Xc),dV:deN(rcCourt(V)),s:rcScore(res,V.id)};let t,k;
        if(is==='v'){const g=rcPrime(S,'venge');Object.assign(v,g);t=rcF(rcPk(R0,RC_RIV.venge),v);k='venge';rcDonner(S,V,'Prime de revanche contre '+rcCourt(Xc),g);
          if(x.duel){const e=res.ev.find(e=>['blesse','grave','mort'].includes(e.k)&&e.vid===x.duel.fid&&e.fid===x.duel.vid);if(e){const p=rcJoueur(S,x.duel.fid);t+=' '+rcF(rcPk(R0,RC_RIV.duelVenge),{v:x.duel.v,f:x.duel.f,e2:p&&p.p.sexe==='f'?'e':''})}}}
        else if(is==='d'){const g=rcPrime(S,'tient');Object.assign(v,g);t=rcF(rcPk(R0,RC_RIV.tient),v);k='tient';rcDonner(S,Xc,'Revanche repoussée face à '+rcCourt(V),g)}
        else{t=rcF(rcPk(R0,RC_RIV.nul),v);k='nul'}
        L.push({k,t,clubs:[V.id,Xc.id]})}
      delete X.rev[cle];regles.add(cle)}
    if(po)return;
    /* b. une rivalité naît-elle ? */
    [0,1].forEach(i=>{const Vc=i?B:A,Xc=i?A:B;if(X.rev[cle])return;
      const st=res.st[i],perdu=res.score[i]<res.score[1-i];let motif=null,duel=null,det='';
      const ev=res.ev.find(e=>e.c===1-i&&['blesse','grave','mort'].includes(e.k)&&e.vid!=null&&(()=>{const p=(Vc.joueurs||[]).find(q=>q.id===e.vid);if(!p)return e.k==='mort'&&!!e.v&&!/^(un|une) /.test(e.v);return(e.k==='grave'||(e.n||0)>=2||p.blesse>=2)&&rcVedette(Vc,p)})());
      if(ev){motif='vedette';duel={vid:ev.vid,v:ev.v,fid:ev.fid,f:ev.j};if(ev.k==='mort')duel.mort=1}
      else if(perdu){const H=(S.hist||[]).filter(h=>h.s===S.saison&&((h.d===Vc.id&&h.e===Xc.id)||(h.e===Vc.id&&h.d===Xc.id)));
        const dd=H.slice(-2).filter(h=>{const k=h.d===Vc.id?0:1;return h.sc[k]<h.sc[1-k]}).length;
        if(H.length>=2&&dd===2)motif='deux';
        else if(res.score[1-i]-res.score[i]===1){const tard=res.ev.filter(e=>e.k==='but'&&e.c===1-i).pop();
          if(st.expuls){motif='serre';det=', après une expulsion très discutée'}
          else if(res.pot&&res.pot[1-i]&&(res.st[1-i].aveugle||0)>=1){motif='serre';det=', avec un arbitre bien aimable'}
          else if(tard&&tard.m>=75){motif='serre';det=', sur un but à la '+tard.m+'e minute'}}}
      if(!motif)return;
      /* pas trop de rivalités à la fois : deux naissances par journée au plus, une par club, deux revanches en attente par club,
         et pas de « revanche de la revanche » le jour même (sauf vedette blessée) */
      if(nes>=2||nesClub[Vc.id]||nesClub[Xc.id]||enAttente(Vc.id)>=2||enAttente(Xc.id)>=2)return;
      if(regles.has(cle)&&motif!=='vedette')return;
      /* hors clubs humains, une sur deux seulement : la gazette garde de la place pour vous */
      if(!estH(Vc)&&!estH(Xc)&&R0()<.5)return;
      if(Object.keys(X.rev).length>=REV.maxEnCours&&!estH(Vc)&&!estH(Xc))return;
      const v={V:rcCourt(Vc),X:rcCourt(Xc),dV:deN(rcCourt(Vc)),aV:rcA(rcCourt(Vc)),s:rcScore(res,Vc.id),det,f:duel&&duel.f,v:duel&&duel.v};
      X.rev[cle]={vn:Vc.nom,xn:Xc.nom,motif,duel,s:S.saison,j:jour+1,txt:motif==='vedette'?duel.f+(duel.mort?' a tué ':' a blessé ')+duel.v:motif==='deux'?'deux défaites de suite contre eux':'battus d\'un rien'+det};
      L.push({k:'nait',t:rcF(rcPk(R0,RC_RIV[duel&&duel.mort?'tue':motif]),v),clubs:[Vc.id,Xc.id]});nes++;nesClub[Vc.id]=nesClub[Xc.id]=1;
      /* la rivalité « officielle » (moteur) grandit un peu : les deux camps sont touchés pareil */
      try{S.rivalites=S.rivalites||{};const kk=cleRiv(Vc,Xc),y=S.rivalites[kk]||(S.rivalites[kk]={n:0,niv:0});y.n=Math.round((y.n+REV.points)*10)/10;const nv=y.n>=RIV.seuils[1]?2:y.n>=RIV.seuils[0]?1:0;if(nv>(y.niv||0))y.niv=nv}catch(e){}
    })});
  /* c. les rivalités du moteur qui changent de niveau */
  try{Object.keys(S.rivalites||{}).forEach(k=>{const y=S.rivalites[k],av=X.rivVus[k]||0;if((y.niv||0)>av){const[a,b]=k.split('|');const A=S.teams.find(T=>T.nom===a),B=S.teams.find(T=>T.nom===b);
      if(A&&B)L.push({k:'monte',t:rcF(RC_RIV.monte[0],{A:rcCourt(A),B:rcCourt(B),nom:y.niv>=2?'on parle désormais de haine féroce':'les deux clubs ne se supportent plus'} /* 22/12 (relecture) : une phrase, pas la notice de la règle */),clubs:[A.id,B.id]})}
    X.rivVus[k]=y.niv||0})}catch(e){}
  return L}

/* ================= 3. APRÈS CHAQUE JOURNÉE (appelé par jouerJournee) ================= */
function suitesRecits(S,resultats,jour,po){
  RC_MEM=S.memoR||(S.memoR={});try{return suitesRecits0(S,resultats,jour,po)}finally{RC_MEM=null}}
function suitesRecits0(S,resultats,jour,po){
  const X=rcEtat(S);const nbJ=(S.calendrier||[]).length;
  let eps=[];if(!po){try{eps=rcFeuilletons(S,X,resultats,jour,nbJ)}catch(e){eps=[]}}
  let riv=[];try{riv=rcRivalites(S,X,resultats,jour,po)}catch(e){riv=[]}
  /* le record de la saison est vérifié à la dernière journée, même sans feuilleton */
  if(!po&&jour>=nbJ-1)S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if((p.sb||0)>X.rec.n&&!p.temp)X.rec={n:p.sb,nom:p.nom,club:rcCourt(T),s:S.saison}}));
  /* la photo des effectifs, pour repérer les transferts de la prochaine journée */
  X.eff={};S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>{if(!p.temp&&!p.mercenaire&&!p.pret)X.eff[p.id]=T.nom}));
  X.der={s:S.saison,j:jour+1,eps,riv};
}

/* ================= 4. CE QUE LIT LA GAZETTE ================= */
/* moi : l'id du club qui lit (-1 pour l'édition commune de la ligue) */
function recitsGazette(S,moi,jourAff){
  const X=S&&S.recits;if(!X||!X.der||X.der.s!==S.saison||X.der.j!==jourAff)return null;
  const ids=new Set(X.der.eps);
  const fils=X.fils.filter(f=>ids.has(f.id)).map(f=>{const ep=f.ep[f.ep.length-1],prec=f.ep.length>1?f.ep[f.ep.length-2]:null;
    return{titre:f.titre,type:f.type,n:f.ep.length,t:ep.t,prec:prec&&prec.j<ep.j?prec.t:null,annonce:ep.k==='annonce',fin:f.fin&&f.fin.j===jourAff?f.fin.k:null,moi:f.clubs.includes(moi)}});
  const mesRiv=X.der.riv.filter(x=>x.clubs.includes(moi)),autres=X.der.riv.filter(x=>!x.clubs.includes(moi));
  const riv=mesRiv.concat(autres.slice(0,Math.max(0,3-mesRiv.length))).map(x=>({k:x.k,t:x.t,moi:x.clubs.includes(moi)}));
  /* le prochain match de revanche du lecteur */
  let avenir=null;
  if(moi>=0&&S.teams[moi]){const cal=S.calendrier||[],T=S.teams[moi];
    for(let j=jourAff;j<cal.length&&!avenir;j++){const m=(cal[j]||[]).find(([a,b])=>a===moi||b===moi);if(!m)continue;const adv=m[0]===moi?m[1]:m[0];const x=revancheEntre(S,moi,adv);
      if(x){const nous=x.vn===T.nom,g=rcPrime(S,nous?'venge':'tient');avenir={adv:rcCourt(S.teams[adv]),jour:j+1,nous,txt:x.txt,po:g.po,pop:g.pop}}}}
  const enCours=X.fils.filter(f=>!f.fin&&!ids.has(f.id)).map(f=>f.titre);
  if(!fils.length&&!riv.length&&!avenir)return null;
  return{fils,riv,avenir,enCours}}

/* les lignes de rivalité d'un club, pour sa fiche */
function rivalitesDe(S,T){
  const out={clubs:[],revanches:[],duels:[]};if(!S||!T)return out;
  Object.keys(S.rivalites||{}).forEach(k=>{const[a,b]=k.split('|');if(a!==T.nom&&b!==T.nom)return;const autre=a===T.nom?b:a;const A=S.teams.find(x=>x.nom===autre);const y=S.rivalites[k];
    if(A&&(y.n||0)>=3)out.clubs.push({id:A.id,nom:rcCourt(A),couleur:A.couleur,niv:y.niv||0,n:y.n,seuil:(y.niv||0)>=1?RIV.seuils[1]:RIV.seuils[0]})});
  out.clubs.sort((a,b)=>b.n-a.n);
  const X=S.recits;if(X&&X.rev)Object.keys(X.rev).forEach(k=>{const x=X.rev[k];if(x.vn!==T.nom&&x.xn!==T.nom)return;const nous=x.vn===T.nom;const A=S.teams.find(y=>y.nom===(nous?x.xn:x.vn));if(!A)return;
    out.revanches.push({id:A.id,nom:rcCourt(A),nous,txt:x.txt,s:x.s,j:x.j})});
  const vivants=new Map();S.teams.forEach(U=>(U.joueurs||[]).forEach(p=>vivants.set(p.id,{p,U})));
  (T.joueurs||[]).forEach(p=>(p.rancunes||[]).forEach(r=>{if(typeof rancuneActive==='function'&&!rancuneActive(r))return;const q=vivants.get(r.id);if(!q||q.U.id===T.id)return;
    out.duels.push({a:p.nom,b:q.p.nom,club:rcCourt(q.U),t:r.sev==='grave'?'l\'a gravement blessé'+(p.sexe==='f'?'e':''):'l\'a blessé'+(p.sexe==='f'?'e':''),s:r.s})}));
  (T.ennemis||[]).forEach(r=>{if(typeof rancuneActive==='function'&&!rancuneActive(r))return;const q=vivants.get(r.id);if(!q)return;out.duels.push({a:'Tout le vestiaire',b:q.p.nom,club:rcCourt(q.U),t:'a tué '+r.vnom,s:r.s})});
  return out}

/* ---------- l'affichage (appelé par les fichiers jeu-*.js ; esc, pl, blason y sont définis) ---------- */
function recitsHTML(r){
  if(!r)return'';const E=typeof esc==='function'?esc:String;let h='<h3 class="rub">Les feuilletons de la saison</h3>';
  if(r.fils.length)h+=r.fils.map(f=>'<article class="feuil'+(f.fin?' fini '+f.fin:'')+(f.moi?' moi':'')+'"><p class="feuil-k">'+(f.annonce?'Nouveau feuilleton':f.fin?'Dénouement':'Épisode '+f.n)+'</p><h4>'+E(f.titre)+'</h4>'
    +(f.prec?'<p class="feuil-prec"><b>Précédemment :</b> '+E(f.prec)+'</p>':'')+'<p class="feuil-t">'+E(f.t)+'</p>'+(f.fin?'<p class="feuil-fin">'+(f.fin==='heureux'?'Fin heureuse':'Fin amère')+'</p>':f.annonce?'<p class="feuil-fin suite">À suivre…</p>':'<p class="feuil-fin suite">La suite au prochain numéro.</p>')+'</article>').join('');
  else h+='<p class="petit">Pas de nouvel épisode cette journée.'+(r.enCours&&r.enCours.length?' En cours : '+r.enCours.map(E).join(', ')+'.':'')+'</p>';
  if(r.fils.length&&r.enCours&&r.enCours.length)h+='<p class="petit">Toujours en cours : '+r.enCours.map(E).join(', ')+'.</p>';
  if(r.riv.length||r.avenir){h+='<h3>Rivalités</h3>';
    h+=r.riv.map(x=>'<p class="riv-l '+x.k+(x.moi?' moi':'')+'"><span class="riv-ico" aria-hidden="true">'+({nait:'⚔',venge:'✊',tient:'🛡',nul:'＝',monte:'🔥'}[x.k]||'⚔')+'</span><span>'+E(x.t)+'</span></p>').join('');
    if(r.avenir){const a=r.avenir;h+='<div class="encadre revanche-gz"><h3>Match de revanche · journée '+a.jour+'</h3><p>'+(a.nous?'Contre <b>'+E(a.adv)+'</b>, l\'heure de la revanche ('+E(a.txt)+'). Si vous gagnez : <b>+'+a.po+' po</b> et <b>+'+a.pop+' de ferveur</b>.':'<b>'+E(a.adv)+'</b> veut sa revanche ('+E(a.txt)+'). Si vous tenez bon et l\'emportez : <b>+'+a.po+' po</b> et <b>+'+a.pop+' de ferveur</b>.')+'</p></div>'}}
  return h}
/* le bandeau d'avant-match */
function blocRevanche(moi,adv){if(!S||S.phase!=='saison')return'';const x=revancheEntre(S,moi.id,adv.id);if(!x)return'';const nous=x.vn===moi.nom,g=rcPrime(S,nous?'venge':'tient');
  return'<section class="bloc"><div class="panneau revanche-bloc"><b class="rev-titre">⚔ Match de revanche !</b><p>'+(nous?'Ils vous doivent quelque chose : '+esc(x.txt)+'. ':''+esc(adv.court)+' vous en veut : '+esc(x.txt)+'. ')+'</p><p class="note" style="margin:0">Enjeu : '+(nous?'si vous gagnez, prime de revanche de <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b>.':'si vous l\'emportez, <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b> pour avoir tenu bon.')+'</p></div></section>'}
/* la section « Rivalités » d'une fiche de club (la vôtre, onglet Club › Stade ; celle d'un adversaire, en fenêtre) */
function rivalitesCorps(T,moiId){const R=rivalitesDe(S,T);const E=esc;let h='';
  if(!R.clubs.length&&!R.revanches.length&&!R.duels.length)return'<p class="note" style="margin:0">Aucune rivalité pour l\'instant. Elles naissent toutes seules : une vedette blessée, deux défaites contre le même club, un match perdu d\'un rien…</p>';
  const nous=T.id===moiId;
  if(R.revanches.length)h+='<span class="t">Matchs de revanche</span><ul class="riv-liste">'+R.revanches.map(x=>'<li class="'+(x.nous?'nous':'eux')+'"><b>'+E(x.nom)+'</b> · '+(x.nous?'revanche à prendre':'veut sa revanche')+(x.id===moiId?' <small>(vous)</small>':'')+' <small>('+E(x.txt)+', saison '+x.s+', journée '+x.j+')</small></li>').join('')+'</ul>';
  if(R.clubs.length)h+='<span class="t">Entre clubs</span><ul class="riv-liste">'+R.clubs.map(c=>'<li><span class="pastille" style="background:'+c.couleur+'"></span><b>'+E(c.nom)+'</b>'+(c.id===moiId?' <small>(vous)</small>':'')+' · '+(c.niv?'<span class="riv-niv n'+c.niv+'">'+E(RIV.noms[c.niv])+'</span>':'tension')+'<span class="riv-jauge" title="Tension : '+c.n+'"><i style="width:'+Math.min(100,Math.round(c.n/c.seuil*100))+'%"></i></span></li>').join('')+'</ul>';
  if(R.duels.length)h+='<span class="t">Duels entre joueurs</span><ul class="riv-liste">'+R.duels.slice(0,6).map(d=>'<li><b>'+E(d.a)+'</b> en veut à <b>'+E(d.b)+'</b> ('+E(d.club)+'), qui '+E(d.t)+'.</li>').join('')+'</ul>';
  if(nous)h+='<p class="note" style="margin:8px 0 0">La tension monte avec les blessés, les cartons et les matchs serrés. Une rivalité déclarée fait pleuvoir les coups et remplit les tribunes ; un match de revanche gagné rapporte une petite prime et un peu de ferveur.</p>';
  return h}
function rivalitesHTML(T,moiId){const R=rivalitesDe(S,T),n=R.clubs.filter(c=>c.niv).length+R.revanches.length;
  return'<section class="bloc"><h2>Rivalités <small>'+(n?n+' en cours':'aucune déclarée')+'</small></h2><div class="panneau rivalites">'+rivalitesCorps(T,moiId)+'</div></section>'}
function rivalitesFiche(T,moiId){const R=rivalitesDe(S,T);if(!R.clubs.length&&!R.revanches.length&&!R.duels.length)return'';
  return'<div class="rivalites riv-fiche"><h3>Rivalités</h3>'+rivalitesCorps(T,moiId)+'</div>'}

/* ================= LABO 10/10 (17/12) : LA UNE EN BREF, LE CARNET DU CLUB, LES SURNOMS =================
   1. La une en bref : votre match en trois lignes (le score, votre héros, le coup dur) et UNE phrase qui dit pourquoi.
      Tout vient des faits du match et de l'explication d'après-match (expliquerMatch) : rien d'inventé.
   2. Le carnet du club : les petits moments de VOS joueurs (premier but d'un jeune, 100e match, retour de blessure,
      dernier match d'un vétéran qui raccroche, record du club, surnom gagné).
   3. Les surnoms : un exploit hors du commun (triplé, 3 adversaires sortis, 10 sur 10, 3 passes décisives) donne un surnom
      pour toujours (p.surnom). Aucune règle : c'est pour la gloire.
   Tout est tiré avec hasardDe (graine propre) : le moteur ne consomme aucun tirage de plus, les matchs restent identiques. */
const gzPk=(r,a)=>a[Math.floor(r()*a.length)];
const gzG=p=>p&&p.sexe==='f';
/* une tournure jamais répétée avant d'avoir fait le tour de la réserve (mémoire dans S.memoG, sans toucher au hasard des matchs) */
function gzTire(S,cat,pool,r){const M=S.memoG||(S.memoG={});cat=typeof gzCle==='function'?gzCle(cat):cat;const vus=M[cat]||(M[cat]=[]); /* 18/12 : par lecteur */let L=pool.map((_,k)=>k).filter(k=>!vus.includes(k));
  if(!L.length){const der=vus[vus.length-1];vus.length=0;L=pool.map((_,k)=>k).filter(k=>k!==der);if(!L.length)L=[0]}const k=L[Math.floor(r()*L.length)];vus.push(k);return pool[k]}
const GZ_COUP_OK=['Aucun blessé chez vous : tout le monde rentre entier.','Pas un bobo chez vous : l\'infirmier a fait des mots croisés.','Personne sur civière chez vous. Les brancardiers s\'ennuient.','Tout le monde rentre sur ses deux jambes. C\'est rare, profitez-en.','Infirmerie vide après le match : le kiné rentre tôt.'];
const GZ_COUP_OK2=['Pas de nouveau blessé chez vous. L\'infirmerie ne désemplit pas pour autant : {N}.','Personne de plus sur civière. À l\'infirmerie, on attend toujours le retour de {N}.','Aucun nouveau bobo. Le kiné, lui, a toujours du travail : {N}.'];
const GZ_COURT={
  talent:['vos titulaires étaient plus forts','leurs titulaires étaient plus forts'],
  forme:['vos joueurs avaient plus de jambes','vos joueurs manquaient de fraîcheur'],
  duel:['votre plan contrait le leur','leur plan contrait le vôtre'],
  plan:['votre plan a pesé plus lourd que le leur','leur plan a pesé plus lourd que le vôtre'], /* 18/12 : les mots du verdict unique (VP_TXT) */
  etats:['votre composition tournait bien','votre composition était moins soudée que la leur'],
  marque:['le marquage a tourné en votre faveur','le marquage a tourné en leur faveur'],
  consigne:['votre consigne équilibrait mieux votre jeu','votre consigne déséquilibrait votre jeu'],
  styles:['votre style de jeu prenait le dessus','leur style de jeu prenait le dessus'],
  atouts:['vos peuples et vos piliers pesaient plus lourd','leurs peuples et leurs piliers pesaient plus lourd'],
  domicile:['votre public vous portait','leur public les portait'],
  cible:['vous jouiez le leader, et ça vous a sublimés','le leader avait une cible dans le dos'],
  philo:['votre forteresse a tenu','votre forteresse ne voyage pas bien'],
  strat:['votre stratège avait vu juste','leur stratège avait vu juste'],
  effectif:['ils manquaient de joueurs valides','il vous manquait des joueurs valides'],
  cumul:['leurs bonus s\'empilaient sans effet','vos bonus s\'empilaient sans effet']};
/* la phrase qui dit pourquoi, en une ligne */
function gzRaison(S,res,i,pq){
  if(!pq)return null;
  /* Labo 10/10 (t4) : si le moteur écrit lui-même la phrase (champ-phrase d'expliquerMatch), c'est elle qui fait foi */
  {const ph=[pq.phrase,pq.unePhrase,pq.enUnePhrase,pq.resume].find(x=>typeof x==='string'&&x.trim());if(ph)return ph.trim().replace(/\bils avez\b/g,'ils ont').replace(/\bvous ont\b/g,'vous avez')}
  const o=1-i,r=pq.r,p=r==='v'?pq.v:r==='d'?pq.d:pq.n;
  /* un nul ne s'explique pas par un facteur pris au hasard : on dit l'écart entre ce qui était attendu et ce qui est arrivé */
  if(r==='n'&&pq.v!=null&&pq.d!=null){const e=pq.v-pq.d,ch=' ('+pq.v+' chances sur 100 de gagner, '+pq.d+' de perdre)';
    return(p>=18?'Match nul':'Match nul inattendu')+' : '+(e>=12?'vous étiez favoris'+ch+', ils ont tenu bon.':e<=-12?'ils étaient favoris ('+pq.d+' chances sur 100 de vous battre, '+pq.v+' pour vous), vous avez tenu bon.':'les deux équipes se valaient'+ch+' : le partage était dans l\'ordre des choses.')}
  const st=res.st[i],so=res.st[o];
  const large=Math.abs(res.score[i]-res.score[o])>=3;
  const tete=r==='v'?(p>=50?(large?'Large victoire, logique':'Victoire logique'):p>=30?(large?'Large victoire':'Victoire'):p>=18?'Victoire arrachée':'Exploit'):r==='d'?(p>=50?(large?'Lourde défaite, logique':'Défaite logique'):p>=30?(large?'Lourde défaite':'Défaite'):p>=18?'Défaite contre le cours du jeu':'Coup du sort'):(p>=18?'Match nul':'Match nul inattendu');
  const fac=(pq.fac||[]).slice();
  const dansLeSens=r==='v'?fac.filter(f=>f.pts>0).sort((a,b)=>b.pts-a.pts):r==='d'?fac.filter(f=>f.pts<0).sort((a,b)=>a.pts-b.pts):fac.slice().sort((a,b)=>Math.abs(b.pts)-Math.abs(a.pts));
  const court=f=>{const c=GZ_COURT[f.c];if(!c)return f.nom.toLowerCase();let t=c[f.pts>0?0:1];
    if(f.c==='etats'&&f.pts<0&&res.etatsMal&&res.etatsMal[i]&&res.etatsMal[i].length)t='« '+res.etatsMal[i][0]+' » a plombé votre composition';
    const fm=f.c==='forme'&&st.formeMoy!=null&&so.formeMoy!=null?'forme '+st.formeMoy+' contre '+so.formeMoy+', ':'';
    return t+' ('+fm+(f.pts>0?'+':'−')+Math.abs(f.pts)+' chances sur 100)'};
  let cause=null;
  if(p<(r==='n'?18:30)){/* la surprise a une cause racontée : ce qui s'est passé sur le terrain */
    const fin=k=>{const s=res.st[k];return s.occ?res.score[k]/s.occ:0};
    const sort=k=>res.ev.filter(e=>(e.c!==k&&['blesse','grave','mort'].includes(e.k))).length,rg=k=>res.ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2')).length;
    if(r==='v'){if(rg(o)>rg(i))cause='leur expulsion a ouvert le match';else if(sort(o)>sort(i)+1)cause='ils ont fini le match décimés ('+sort(o)+' sortis sur civière)';else if(fin(i)>fin(o)+.2)cause='vous avez été plus réalistes devant le but ('+pl(res.score[i],'but')+' sur '+pl(st.occ,'occasion')+')'}
    else if(r==='d'){if(rg(i)>rg(o))cause='votre expulsion a tout changé';else if(sort(i)>sort(o)+1)cause='vous avez fini le match décimés ('+sort(i)+' sortis sur civière)';else if(fin(o)>fin(i)+.2)cause='ils ont été plus réalistes devant le but ('+pl(res.score[o],'but')+' sur '+pl(so.occ,'occasion')+')'}
    if(!cause)cause=r==='n'?'personne n\'a su faire la différence':'le ballon a rebondi du mauvais côté'+(r==='v'?' pour eux':' pour vous');
    const fav=r==='d'?fac.filter(f=>f.pts>0).sort((a,b)=>b.pts-a.pts)[0]:r==='v'?fac.filter(f=>f.pts<0).sort((a,b)=>a.pts-b.pts)[0]:null;
    return tete+' : '+cause+(fav?', alors que '+court(fav).replace(/ \([^)]*\)$/,'')+'.':'.')}
  /* le facteur « domicile » ne passe en tête que s'il pèse nettement plus que les autres */
  if(dansLeSens.length>1&&dansLeSens[0].c==='domicile'&&Math.abs(dansLeSens[1].pts)>=Math.abs(dansLeSens[0].pts)*.6)dansLeSens.push(dansLeSens.shift());
  if(dansLeSens.length)cause=court(dansLeSens[0]);
  else cause=r==='n'?'rien ne séparait les deux équipes':'tout s\'est joué sur le terrain';
  return tete+' : '+cause+'.'}
/* le match en trois lignes */
function gzBref(S,res,i,pq,choix){
  const o=1-i,nous=res.score[i],eux=res.score[o],r=nous>eux?'v':nous<eux?'d':'n',A=S.teams[i===0?res.ext:res.dom],M=S.teams[i===0?res.dom:res.ext];
  const J=(res.joueurs&&res.joueurs[i])||[];if(!J.length)return null;
  const joueur=id=>(M.joueurs||[]).find(q=>q.id===id);
  const faits=pf=>faitsPerf(pf); /* 27/12 : protections, sonnés, attaques repoussées comptent aussi */
  const h=J.filter(j=>!(j.perf&&j.perf.mort)).slice().sort((a,b)=>b.note-a.note||faits(b.perf).length-faits(a.perf).length)[0]||J[0];
  const hp=joueur(h.id);
  const heros={nom:h.nom,id:h.id,note:h.note,f:h.sexe==='f',faits:faits(h.perf),surnom:hp&&hp.surnom?hp.surnom.t:null};
  /* le coup dur : un mort, sinon la plus longue blessure, sinon une expulsion */
  let coup=null;const morts=J.filter(j=>j.perf&&j.perf.mort),bl=J.filter(j=>j.perf&&j.perf.bl&&!j.perf.mort),cr=J.filter(j=>j.perf&&j.perf.cr);
  if(morts.length)coup={k:'mort',t:morts.map(j=>j.nom).join(' et ')+(morts.length>1?' sont tombé'+(morts.every(j=>j.sexe==='f')?'es':'s'):' est tombé'+(morts[0].sexe==='f'?'e':''))+' au combat.'};
  else if(bl.length){const L=bl.map(j=>({j,n:(joueur(j.id)||{}).blesse||0})).sort((a,b)=>b.n-a.n);const x=L[0];
    {const a=(x.n?' : '+pl(x.n,'match')+' d\'absence':'')+(L.length>1?', et '+pl(L.length-1,'autre blessé','autres blessés')+'.':'.');coup={k:'bl',t:typeof GZV!=='undefined'?gzTire(S,'civ',GZV.civiere,hasardDe('civ',S.saison,S.jour,M.id)).replace('{j}',x.j.nom).replace('{a}',a):x.j.nom+' sort sur civière'+a}}}
  else if(cr.length)coup={k:'cr',t:cr[0].nom+' a été expulsé'+(cr[0].sexe==='f'?'e':'')+(cr.length>1?', avec '+pl(cr.length-1,'autre','autres'):'')+'.'};
  else{/* Labo 10/10 (t4) : pas de nouveau blessé, mais l'infirmerie n'est pas forcément vide */
    const restent=(M.joueurs||[]).filter(q=>!q.mort&&!q.temp&&(q.blesse||0)>0);
    coup=restent.length?{k:'ok',t:gzTire(S,'coupOk2',GZ_COUP_OK2,hasardDe('coupok',S.saison,S.jour,M.id)).replace('{N}',restent.length>3?pl(restent.length,'blessé'):restent.length>1?restent.slice(0,-1).map(p=>p.nom.split(' ')[0]).join(', ')+' et '+restent[restent.length-1].nom.split(' ')[0]:restent[0].nom).replace(/\bde ([AEIOUYÉÈÊÂÎÔ][a-zà-ÿ])/g,'d\'$1')} /* t7 : plus de « pensionnaires : 2 pensionnaires » */
      :{k:'ok',t:gzTire(S,'coupOk',GZ_COUP_OK,hasardDe('coupok',S.saison,S.jour,M.id))}}
  let plan=null;try{if(typeof pourquoiPlan==='function'){const x=pourquoiPlan(S,res,i);plan=typeof x==='string'?x:x&&x.t?x.t:null}}catch(e){plan=null}
  const ch=choix||[],pos=ch.filter(c=>c[0]==='+').length,neg=ch.filter(c=>c[0]==='−').length;
  return{r,sc:[nous,eux],adv:A.court,dom:i===0,heros,coup,raison:gzRaison(S,res,i,pq),plan,choix:[pos,neg]}}

/* ---------- les surnoms gagnés ---------- */
const GZ_SURNOMS={
  triple:{m:['la Foudre','le Canonnier','Trois-Coups','le Tonnerre','la Mitraille'],f:['la Foudre','la Canonnière','Trois-Coups','la Tornade','la Mitraille']},
  casse:{m:['le Fossoyeur','l\'Équarrisseur','le Bûcheron','Brise-Os','le Rouleau'],f:['la Fossoyeuse','l\'Équarrisseuse','la Bûcheronne','Brise-Os','la Faucheuse']},
  dix:{m:['le Phénomène','l\'Intouchable','le Magnifique'],f:['la Phénomène','l\'Intouchable','la Magnifique']},
  passes:{m:['l\'Horloger','le Métronome','Main-d\'Or'],f:['l\'Horlogère','la Métronome','Main-d\'Or']},
  canon:{m:['le Bourreau des filets','la Gâchette'],f:['la Bourrelle des filets','la Gâchette']}};
const GZ_SURNOM_TXT={
  triple:['Trois buts dans le même match : la tribune Est a trouvé un nom à {n}. Ce sera « {s} », et c\'est pour la vie.','Après son triplé, {n} ne s\'appelle plus tout à fait {n}. Pour la taverne, c\'est désormais « {s} ».'],
  casse:['{x} adversaires sortis à {lui} {seul} : les brancardiers ont baptisé {n} « {s} ». Le surnom est resté.','On ne dit plus « {n} » à la buvette, on dit « {s} ». {x} adversaires sur civière, ça marque les esprits.'],
  dix:['Un 10 sur 10. La rédaction a vérifié deux fois. {n} sera désormais « {s} ».','Dix sur dix : depuis ce soir, le public appelle {n} « {s} ».'],
  passes:['{x} passes décisives : {n} a distribué les ballons comme du pain. On l\'appelle déjà « {s} ».','Trois caviars, et la tribune a parlé : {n} devient « {s} ».'],
  canon:['{x} buts sous le maillot : la tribune appelle désormais {n} « {s} ».']};
function gzSurnom(S,p,j,T){if(!p||p.surnom||p.temp||p.mort)return null;const pf=j.perf||{};let k=null,x=0;
  if(pf.b>=3){k='triple';x=pf.b}else if(pf.sort>=3){k='casse';x=pf.sort}else if(j.note>=10){k='dix'}else if(pf.pd>=3){k='passes';x=pf.pd}else if((p.buts||0)>=25&&(p.buts-(pf.b||0))<25){k='canon';x=p.buts}
  if(!k)return null;const r=hasardDe('surnom',p.id,p.nom,k);const L=GZ_SURNOMS[k][gzG(p)?'f':'m'];
  /* pas deux fois le même surnom dans un club */
  const pris=new Set((T.joueurs||[]).map(q=>q.surnom&&q.surnom.t).filter(Boolean));const libres=L.filter(s=>!pris.has(s));if(!libres.length)return null;
  const s=gzPk(r,libres);p.surnom={t:s,k,s:S.saison,j:S.jour+1};
  return elide(remplir(gzPk(r,GZ_SURNOM_TXT[k]),{n:p.nom,s,x,lui:gzG(p)?'elle':'lui',seul:gzG(p)?'seule':'seul'}))}
/* ---------- LABO 10/10 (t4) : les vedettes d'en face qu'on aime détester ----------
   Un adversaire qui vous fait très mal (deux buts ou plus contre vous, deux de vos joueurs sortis, ou 9 sur 10) reçoit un surnom
   de VOS tribunes (p.surnomsH[votre club], le sien reste intact). Il revient dans la gazette : carnet du club, avant-match, récit.
   Aucune règle : c'est pour chambrer. Tirages par hasardDe (le match ne change pas). */
const GZ_SURNOMS_H={
  buts:{m:['le Cauchemar','la Plaie','le Fléau','l\'Empoisonneur'],f:['le Cauchemar','la Plaie','la Peste','l\'Empoisonneuse']},
  casse:{m:['le Boucher d\'en face','la Bête','le Croque-Mitaine'],f:['la Bouchère d\'en face','la Bête','la Croque-Mitaine']},
  note:{m:['l\'Insupportable','le Poison','le Sans-Gêne'],f:['l\'Insupportable','la Vipère','la Sans-Gêne']}};
const GZ_SURNOMS_H_TXT=['{x} : nos tribunes ont trouvé un nom à {n} ({c}). Ce sera « {s} », et on adore {le} détester.',
  'Chez nous, on ne dit plus {n} : on dit « {s} ». {x}, ça ne s\'oublie pas. Les sifflets sont prêts pour le match retour.',
  'La buvette a voté : {n} ({c}) sera désormais « {s} ». {x}. On {le} hait cordialement.'];
function gzSurnomH(S,res,i,M,A){const o=1-i,J=(res.joueurs&&res.joueurs[o])||[];let best=null;
  J.forEach(j=>{const p=(A.joueurs||[]).find(q=>q.id===j.id);if(!p||p.temp||p.mort||p.leg)return;if(p.surnomsH&&p.surnomsH[M.id])return;const pf=j.perf||{};
    let k=null,x='',w=0;if((pf.b||0)>=2){k='buts';x=pl(pf.b,'but')+' contre nous';w=pf.b*2}else if((pf.sort||0)>=2){k='casse';x=pl(pf.sort,'des nôtres','des nôtres')+' sur civière';w=pf.sort*2}else if((j.note||0)>=9){k='note';x=String(j.note).replace('.',',')+' sur 10 sur notre pelouse';w=j.note-7}
    if(k&&(!best||w>best.w))best={p,k,x,w}});
  if(!best)return null;const p=best.p,r=hasardDe('surnomH',p.id,M.id,S.saison,S.jour);
  const pris=new Set();(A.joueurs||[]).forEach(q=>{if(q.surnomsH&&q.surnomsH[M.id])pris.add(q.surnomsH[M.id].t)});
  const L=GZ_SURNOMS_H[best.k][gzG(p)?'f':'m'].filter(t=>!pris.has(t));if(!L.length)return null;const sn=gzPk(r,L);
  (p.surnomsH||(p.surnomsH={}))[M.id]={t:sn,s:S.saison,j:(S.jour||0)+1};
  const x=best.x.charAt(0).toUpperCase()+best.x.slice(1);
  return{id:p.id,t:elide(remplir(gzTire(S,'snH',GZ_SURNOMS_H_TXT,r),{n:p.nom,c:A.court,s:sn,x:best.k==='note'?'Un '+best.x:x,le:gzG(p)?'la':'le'}))}}
/* le surnom « maison » d'un adversaire, vu par le club moiId */
function surnomH(p,moiId){return p&&p.surnomsH&&p.surnomsH[moiId]?p.surnomsH[moiId].t:null}
/* ---------- le carnet du club ---------- */
const GZ_JAL={
  b1:['{n} marque son tout premier but ! Le ballon est déjà sous verre.','{n} marque pour la première fois. {Il} a embrassé le poteau, puis l\'arbitre, qui n\'a pas apprécié.','Premier but en carrière pour {n} : le club a fait sonner la cloche de la buvette.','Premier but pour {n} ! {Il} a fait le tour du terrain en courant, puis un deuxième tour parce que personne ne l\'arrêtait.','{n} ouvre enfin son compteur. Sa mère, en tribune, a perdu sa voix et son chapeau.','Premier but de {n}. Le filet a été découpé et vendu aux enchères à la buvette.'],
  b1j:['À {a} ans, {n} marque son premier but chez les grands. On tient peut-être quelque chose.','{n}, {a} ans, premier but en carrière. Les anciens du vestiaire lui ont fait payer sa tournée. En jus de pomme.','Le gamin {n} ({a} ans) marque son premier but. Le club garde le ballon pour le futur musée.'],
  b:['{n} atteint les {x} buts sous nos couleurs. Les tribunes scandent son nom.','{x} buts pour {n} ! Le comptable du club a dû acheter un nouveau boulier.','{n} passe la barre des {x} buts. On commence à graver une plaque.'],
  m:['{n} dispute son {x}e match. On lui doit une chope.','{x} matchs au compteur pour {n}. Le club lui offre un tabouret à son nom à la buvette.','{n} fête son {x}e match. {Il} a encore toutes ses dents, ou presque.'],
  retour:['Retour de {n} après {x} matchs à l\'infirmerie. Le kiné a pleuré, de soulagement ou de fatigue.','{n} est de retour sur le terrain après {x} matchs d\'absence. Le public lui a réservé une ovation, et une soupe.','Après {x} matchs sur le flanc, {n} rejoue enfin. {Il} jure que la cicatrice lui donne du charme.'],
  adieu:['Dernière journée de championnat pour {n}, qui raccroche en fin de saison : {m} et {b} sous le maillot. La tribune s\'est levée.','{n} a joué sa dernière journée de championnat avant la retraite. {m}, {b}, et pas un regret. Enfin, peut-être un ou deux.'],
  record:['{n} devient le meilleur buteur de l\'histoire du club ({x} buts) et dépasse {d}. Le club refait la peinture de la plaque.','Record ! Avec {x} buts, {n} passe devant {d} : personne n\'a marqué autant sous ce maillot.']};
function gzCarnet(S,res,i,x){
  const M=S.teams[i===0?res.dom:res.ext];if(!M||x.amical)return null;const J=(res.joueurs&&res.joueurs[i])||[];
  const X=S.recits||(S.recits={});const C=(X.car||(X.car={}))[M.id]||(X.car[M.id]={inf:{}});
  const jour=x.jour||((S.jour||0)+1),L=[],enlever=new Set();
  const r=hasardDe('carnet',S.saison,jour,M.id);
  const F=(cat,o,p)=>{const G=gzG(p);return elide(remplir(gzTire(S,'car_'+cat,GZ_JAL[cat],r),Object.assign({Il:G?'Elle':'Il'},o)))};
  /* record du club : le meilleur buteur de l'album (sans le joueur lui-même) */
  let album=null;try{album=typeof G==='function'?(G(S,M).album||null):null}catch(e){album=null}
  J.forEach(j=>{const p=(M.joueurs||[]).find(q=>q.id===j.id);if(!p||p.temp||p.mort)return;const pf=j.perf||{};
    (p.jalons||[]).filter(e=>e.s===S.saison&&e.j===jour).forEach(e=>{
      let t=null;if(e.k==='b1')t=(p.age<=21?F('b1j',{n:p.nom,a:p.age},p):F('b1',{n:p.nom},p));
      else if(/^b\d+$/.test(e.k))t=F('b',{n:p.nom,x:e.k.slice(1)},p);else if(/^m\d+$/.test(e.k))t=F('m',{n:p.nom,x:e.k.slice(1)},p);
      if(t){L.push({k:e.k==='b1'?'but1':e.k[0]==='b'?'buts':'matchs',t,id:p.id});enlever.add(e.t)}});
    if(C.inf[p.id]){L.push({k:'retour',t:F('retour',{n:p.nom,x:C.inf[p.id]},p),id:p.id});delete C.inf[p.id]}
    const sn=gzSurnom(S,p,j,M);if(sn)L.push({k:'surnom',t:sn,id:p.id});
    if(album&&pf.b){const autres=Object.values(album).filter(a=>a.id!==p.id&&a.id!==String(p.id));const best=autres.sort((a,b)=>(b.b||0)-(a.b||0))[0];
      if(best&&(best.b||0)>=8&&p.buts>best.b&&p.buts-pf.b<=best.b)L.push({k:'record',t:F('record',{n:p.nom,x:p.buts,d:best.nom},p),id:p.id})}
    if(p.retraite&&!x.po&&(S.calendrier||[]).length&&jour===(S.calendrier||[]).length)L.push({k:'adieu',t:F('adieu',{n:p.nom,m:pl(p.matchs||0,'match'),b:pl(p.buts||0,'but')},p),id:p.id})});
  /* l'infirmerie du club : ceux qui partent pour 2 matchs ou plus seront fêtés à leur retour */
  Object.keys(C.inf).forEach(id=>{if(!(M.joueurs||[]).some(q=>String(q.id)===id&&!q.mort))delete C.inf[id]});
  (M.joueurs||[]).forEach(p=>{if(!p.temp&&!p.mort&&p.blesse>=3&&!C.inf[p.id])C.inf[p.id]=p.blesse});
  const ordre={surnom:0,adieu:1,record:2,but1:3,retour:4,buts:5,matchs:6};L.sort((a,b)=>ordre[a.k]-ordre[b.k]);
  return L.length?{L:L.slice(0,4),enlever:[...enlever]}:null}
/* les verdicts du « Pourquoi ? », plus variés (même sens, autres mots) */
const GZ_VERDICTS={
  'Un nul surprenant.':['Un nul surprenant.','Un nul que personne n\'avait vu venir.','Un nul qui a fait tousser les parieurs.','Match nul, et quelques sourcils levés en tribune.'],
  'Un nul très inattendu.':['Un nul très inattendu.','Un nul tombé du ciel.','Un nul que même la voyante de la buvette n\'avait pas prédit.']};
Object.assign(GZ_VERDICTS,{
  'Le marquage vous a plutôt coûté.':['Le marquage vous a plutôt coûté.','Le jeu du chat et de la souris a tourné en leur faveur.','Ce duel-là, vous l\'avez perdu.','Au petit jeu du marquage, ils ont été plus malins.','Le marquage a penché de leur côté.','Sur ce duel, l\'avantage était pour eux.'],
  'Le marquage a tourné à votre avantage.':['Le marquage a tourné à votre avantage.','Ce duel-là, vous l\'avez gagné.','Au petit jeu du marquage, vous avez été plus malins.','Le marquage a penché de votre côté.'],
  'Leurs peuples, leurs piliers et leurs légendes pesaient plus lourd que les vôtres.':['Leurs peuples, leurs piliers et leurs légendes pesaient plus lourd que les vôtres.','Leurs atouts de peuple et leurs piliers faisaient pencher la balance.','Côté atouts (peuples, piliers, légendes), ils étaient mieux armés.','Leurs atouts naturels valaient plus que les vôtres.'],
  'Vos peuples, vos piliers et vos légendes pesaient plus lourd que les leurs.':['Vos peuples, vos piliers et vos légendes pesaient plus lourd que les leurs.','Vos atouts de peuple et vos piliers faisaient pencher la balance.','Côté atouts (peuples, piliers, légendes), vous étiez mieux armés.','Vos atouts naturels valaient plus que les leurs.'],
  'Vous jouiez à domicile : +5 % devant votre public.':['Vous jouiez à domicile : +5 % devant votre public.','À domicile, votre public vaut 5 % de plus.','Chez vous, la tribune pousse : +5 %.'],
  'Ils jouaient à domicile : +5 % devant leur public.':['Ils jouaient à domicile : +5 % devant leur public.','Chez eux, leur public vaut 5 % de plus.','Leur tribune poussait : +5 % pour eux.'],
  'Un résultat logique : c\'était l\'issue la plus probable.':['Un résultat logique : c\'était l\'issue la plus probable.','Le papier l\'avait prévu, le terrain a confirmé.','Logique : c\'était l\'issue la plus probable.'],
  'Rien d\'étonnant : c\'est ce qui arrivait le plus souvent.':['Rien d\'étonnant : c\'est ce qui arrivait le plus souvent.','Sans surprise : ce résultat sortait le plus souvent.'],
  'Le match a suivi la logique du papier.':['Le match a suivi la logique du papier.','Pas de miracle : le favori a tenu son rang.'],
  'Pas de surprise : c\'était le résultat le plus attendu.':['Pas de surprise : c\'était le résultat le plus attendu.','Les parieurs ont encaissé sans trembler : résultat attendu.']});
/* même sens, autres mots : appliqué au verdict et aux phrases de « Ce qui a pesé » (le premier mot du dictionnaire trouvé est remplacé) */
function gzVarie(S,t,cle){if(!t)return t;for(const k of Object.keys(GZ_VERDICTS)){const at=t.indexOf(k);if(at>=0)return t.slice(0,at)+gzTire(S,'v_'+String(GZ_VERDICTS[k][0]).slice(0,24),GZ_VERDICTS[k],hasardDe('verdict',cle,k.length))+t.slice(at+k.length)}return t}
function gzVerdict(S,pq,cle){if(!pq)return;pq.verdict=gzVarie(S,pq.verdict,cle);(pq.fac||[]).forEach((f,n)=>{f.t=gzVarie(S,f.t,cle+'|'+n)})}
/* branché sur la gazette : la une en bref, le carnet, les jalons réécrits */
{const g1=gazette;gazette=function(S,res,ailleurs,x){const g=g1(S,res,ailleurs,x);try{
  const moi=(x&&x.moi)||0,i=res.dom===moi?0:1;
  {const v0=g.pourquoi&&g.pourquoi.verdict,f0=((g.pourquoi&&g.pourquoi.fac)||[]).map(f=>f.t);gzVerdict(S,g.pourquoi,S.saison+'|'+(x.jour||0)+'|'+moi);
   /* 18/12 (2c) : le tournant tiré d'un facteur du « Pourquoi ? » reprend les mêmes mots que cette page */
   if(g.tournant&&g.pourquoi){const k=f0.indexOf(g.tournant.t);if(k>=0&&g.pourquoi.fac[k])g.tournant.t=g.pourquoi.fac[k].t}
   /* 18/12 : le tournant qui reprend le verdict suit la même tournure (un seul verdict, mêmes mots partout) */
   if(g.tournant&&v0&&g.pourquoi){if(g.tournant.t===v0)g.tournant.t=g.pourquoi.verdict;if(g.tournant.verdict===v0)g.tournant.verdict=g.pourquoi.verdict}}
  g.bref=gzBref(S,res,i,g.pourquoi,g.article&&g.article.choix);
  if(g.bref&&typeof g.bref.raison==='string')g.bref.raison=gzVarie(S,g.bref.raison,S.saison+'|'+(x.jour||0)+'|'+moi+'|b'); /* 18/12 (2c) */
  const c=gzCarnet(S,res,i,x||{});if(c){g.carnet=c.L;if(Array.isArray(g.infirmerie))g.infirmerie=g.infirmerie.filter(l=>!c.enlever.includes(l))}
  /* LABO 10/10 (t4) : la vedette d'en face qu'on aime détester (surnom de nos tribunes), et les surnoms déjà donnés, à leur première mention dans le récit */
  try{const M=S.teams[i===0?res.dom:res.ext],A=S.teams[i===0?res.ext:res.dom];if(M&&A&&!(x&&x.amical)){
    const h=gzSurnomH(S,res,i,M,A);if(h)g.carnet=[{k:'surnomH',t:h.t,id:h.id}].concat(g.carnet||[]).slice(0,5);
    const vus=new Set();if(!S.multi)/* en ligue, le récit est le même pour les deux clubs : le surnom reste dans le carnet et l'avant-match */(A.joueurs||[]).forEach(p=>{const sn=surnomH(p,M.id);if(!sn||vus.has(p.nom))return;
      ((g.article&&g.article.paras)||[]).some(pa=>{if(!pa||typeof pa.t!=='string'||pa.t.indexOf(p.nom)<0)return false;if(pa.t.indexOf('« '+sn+' »')>=0)return true;pa.t=pa.t.replace(p.nom,p.nom+' « '+sn+' »');vus.add(p.nom);return true})})}}catch(e){}
  /* LABO 10/10 (t3) : le président a sorti le chéquier avant ce match : une brève dans le carnet du club */
  try{const M=S.teams[i===0?res.dom:res.ext],gg=M&&typeof G==='function'?G(S,M):null,pr=gg&&gg.president,jour=(x&&x.jour)||((S.jour||0)+1);
    if(pr&&pr.s===S.saison&&pr.j===jour-1&&!(x&&x.amical)){const fait=String(pr.t||'').replace(/^.*? dans les caisses : /,'').replace(/ « Un club, ça se construit ! »$/,'');g.carnet=(g.carnet||[]).concat([{k:'president',t:'Le président a sorti le chéquier : '+fait+' « Un club, ça se construit ! », a-t-il lancé à la buvette.'}]).slice(0,5)}}catch(e){}
  {const M=S.teams[i===0?res.dom:res.ext];(g.notes||[]).forEach(n=>{const p=(M.joueurs||[]).find(q=>q.nom===n.nom);if(p&&p.surnom&&p.surnom.t)n.surnom=p.surnom.t})}
  if(typeof corrigerObjet==='function'){if(g.bref)corrigerObjet(S,g.bref);if(g.carnet)corrigerObjet(S,g.carnet)}
}catch(e){if(typeof console!=='undefined')console.warn('une en bref',e)}return g}}

/* ===== 18/12 (MAJ inter saison 1-2, étape 2b) : LA GAZETTE BEAUCOUP PLUS VARIÉE =====
   Mesure avant/après : labo10/gazette_variete.md (node labo10/mesure_gazette.js).
   1. Mémoire anti-répétition PAR LECTEUR (en ligue, chaque ami a la sienne : gzCle dans gazette.js) et graine propre à la gazette (bilanClub, moteur.js) :
      écrire une phrase de plus ne change plus jamais les matchs.
   2. Beaucoup plus de tournures pour les familles les plus lues (comptes de la une, résumés des autres matchs, avant-match, records, courrier, chronique,
      surnoms, feuilletons, verdicts) ; certaines suivent le contexte (écart au score, série, rivalité, saison, peuple). */
const GZV={
  /* les comptes de la une (choixComptes) : la forme des titulaires */
  formeH:["l'entraînement et le repos ont payé.","ils avaient des jambes de vingt ans.","frais comme des gardons.","le kiné a pu prendre sa journée.","ça courait encore au coup de sifflet final.","le programme de la semaine était le bon.","de quoi courir après un lièvre, et le rattraper.","le repos a fait des miracles.","des mollets de bûcheron, des poumons de forgeron.","la semaine au calme a porté ses fruits.","ils ont gambadé jusqu'au bout."],
  formeB:["ils étaient fatigués (pensez au repos).","ils traînaient les pieds (pensez au repos).","certains dormaient debout : un peu de repos ne ferait pas de mal.","les jambes en coton, le souffle court : repos conseillé.","on a vu des escargots plus vifs : pensez au repos.","ils ont fini à quatre pattes (le repos existe, il paraît).","l'entraînement les a essorés : une semaine au calme s'impose.","plus de souffle du tout en fin de match : pensez au repos.","le kiné a dû en porter deux jusqu'au vestiaire. Repos !"],
  formeM:[".",", ni frais ni rincés.",", dans la moyenne.",", de quoi tenir, sans plus.",", correct, sans plus.",", ni sprint ni sieste.",", juste ce qu'il faut.",", sans éclat ni panne."],
  compoBon:["Votre composition : {x}.","Ce que la composition vous a offert : {x}.","Les bons mélanges de la composition : {x}.","Les atouts de votre composition : {x}."],
  compoMal:["Point faible de la composition : {x}.","Ce qui a grincé dans la composition : {x}.","La composition a boité : {x}.","Le grain de sable de votre composition : {x}.","Votre composition traînait un boulet : {x}.","Dans la composition, ça coinçait : {x}.","La composition avait un talon d'Achille : {x}.","À revoir dans la composition : {x}."],
  consN:["Consigne normale : {b}, {c} pour vous.","Consigne normale, et pourtant : {b}, {c} pour vous.","Consigne normale respectée, à peu près : {b}, {c} pour vous.","Consigne normale : {b} en face, {c} de votre côté.","Consigne normale, match pas si normal : {b}, {c} pour vous.","Consigne normale, bilan du jour : {b}, {c} pour vous."],
  consB:["Consigne brutale : {b}, {c} pour vous.","Consigne brutale : {b}, {c} dans votre carnet.","Consigne brutale, le bilan : {b}, {c} pour vous."],
  consP0:["Consigne prudente : aucun blessé chez vous.","Consigne prudente : tout le monde rentre entier.","Consigne prudente, mission accomplie : personne sur civière.","Consigne prudente : pas une égratignure dans vos rangs.","Consigne prudente : l'infirmier s'est ennuyé, et c'est tant mieux."],
  consP1:["Consigne prudente : {b} quand même chez vous.","Consigne prudente, mais {b} quand même chez vous.","Consigne prudente : la prudence n'a pas suffi, {b} chez vous.","Consigne prudente, et pourtant : {b} dans vos rangs."],
  /* la buvette (analyse) */
  desequi:["Composition déséquilibrée ({c}) : {e} vous a coûté cher.","Une composition bancale ({c}) : {e} vous a coûté cher.","Avec {c}, l'équipe penchait : {e} vous a coûté cher.","{c} sur la feuille : {e}, et ça s'est payé.","Composition mal ficelée ({c}) : {e} a pesé dans le mauvais sens.","On a aligné {c} : {e}, et le terrain a rendu la monnaie."],
  sansEtat:["Composition : {c}, sans état d'équipe particulier.","{c} au coup d'envoi, sans mélange qui fasse la différence.","Avec {c}, pas d'état d'équipe à signaler.","Composition : {c}. Ni alchimie ni chamaille.","{c} sur le terrain, et aucun état d'équipe en jeu."],
  enFace:["En face, ils jouaient avec : {e}.","Chez eux, la composition donnait : {e}.","Leur composition, elle, apportait : {e}.","De leur côté : {e}.","Ils avaient aussi leurs atouts : {e}."],
  discipline:["Discipline : {c} contre vous.","Le carnet de l'arbitre : {c} contre vous.","Côté cartons : {c} contre vous.","L'arbitre a sorti la papeterie : {c} contre vous.","Discipline approximative : {c} contre vous.","Au chapitre des cartons : {c} contre vous."],
  prudent:["Consigne prudente : {b} dans vos rangs, au prix d'une attaque plus timide.","Prudence oblige : {b} dans vos rangs, et une attaque sur la pointe des pieds.","Vous avez joué serré : {b} dans vos rangs, peu de risques devant.","La consigne prudente a protégé vos joueurs ({b}) ; l'attaque, elle, a manqué d'audace.","Pas de folies : {b} dans vos rangs, une attaque raisonnable, un match propre."],
  /* les résumés des autres matchs (resume) */
  rbutA:["Dernier but signé {j}","On retiendra le but de {j}","Le dernier mot est revenu à {j}","Ultime but de {j}","La dernière réalisation est l'œuvre de {j}","Dernière banderille signée {j}","{j} a mis le point final","C'est {j} qui a fermé la boutique","{j} a signé le dernier acte","Le dernier ballon a fini chez {j}","{j} a eu le mot de la fin","Le rideau est tombé sur un but de {j}","Le tableau d'affichage a fini sur un but de {j}"],
  rbutB:[".",", et la buvette a tremblé.",", sous les vivats.",", au nez et à la barbe de la défense.",", sans trembler.",", d'un geste sûr.",", comme à l'entraînement.",", et le public en redemandait.",", en pleine mêlée.",", d'un coup de rein."],
  rbutLarge:["{w} a déroulé : le dernier but est de {j}.","Promenade de santé pour {w} ; {j} a fermé le bal.","{w} n'a pas fait de quartier, {j} a ajouté la cerise.","Démonstration de {w}, conclue par {j}.","{w} a tout raflé, jusqu'au dernier but de {j}.","Fessée générale : {w} s'est régalé, {j} en dernier."],
  rbutSerre:["Tout s'est joué d'un rien : {j} a fait la différence.","Un but d'écart, et ce but-là porte le nom de {j}.","Il a fallu {j} pour départager tout ce petit monde.","Serré jusqu'au bout ; {j} a tranché.","Duel au couteau, et c'est {j} qui avait la lame.","Un match sur le fil, que {j} a fait basculer."],
  rbutNul:["Tout le monde repart avec un point ; le dernier but est de {j}.","Égalité au bout du compte, malgré le but de {j}.","{j} a remis les compteurs à égalité.","Partage des points, et {j} a eu le dernier mot.","Nul, et le dernier frisson est signé {j}.","Un point chacun ; {j} a marqué le dernier but de l'après-midi."],
  rzero:["Pas un but.","Zéro but, beaucoup de bleus.","Un match fermé à double tour.","Les poteaux n'ont pas tremblé une seule fois.","Aucun but : les filets sont rentrés secs.","Zéro partout, et le public a compté les nuages.","Pas de but, mais des bosses.","Le marqueur officiel a fait des mots croisés.","Deux défenses en béton, un tableau d'affichage endormi.","Un 0 – 0 à l'ancienne : du muscle, pas de buts."],
  rtriple:["Triplé de {j}.","{j} en a mis trois.","Trois buts pour {j}, rien que ça.","{j} s'offre un triplé.","Récital de {j} : trois buts.","{j} a fait coup triple.","Trois fois {j}, trois fois la buvette debout.","{j} repart avec le ballon sous le bras : triplé.","Un, deux, trois : {j} a fait le compte."],
  rremo:["{c} revient de loin.","Remontada signée {c}.","{c} renverse le match.","Retournement de situation pour {c}.","{c} a ressuscité en seconde mi-temps.","{c} a retourné la table, et la soupe avec.","On enterrait {c} trop tôt : remontée spectaculaire."],
  rgrave:["{v} gravement blessé.","{v} sort sur une civière, pour longtemps.","Coup dur pour {v}, gravement touché.","{v} ne rejouera pas de sitôt.","{v} a quitté le terrain allongé, et pour un bout de temps.","Longue convalescence en vue pour {v}.","{v} a pris un choc, et le lit pour longtemps.","Les brancardiers ont dû porter {v} jusqu'au chariot."],
  rmort:["{v} y a laissé la vie.","Deuil : {v} ne s'est pas relevé.","{v} a joué son dernier match.","Le match a coûté la vie à {v}.","On porte le deuil de {v}.","{v} est tombé, et ne se relèvera plus.","Le Wood Bowl a pris {v}. Minute de silence au prochain coup d'envoi.","{v} est parti rejoindre les légendes du vestiaire d'en haut."],
  rrouge:["{n}.","{n} : l'arbitre a vidé sa poche.","Match houleux : {n}.","{n}, et des échanges peu courtois.","{n} : on a frôlé l'émeute.","{n}, et l'arbitre est reparti par la porte de derrière.","{n}, dans une ambiance de foire aux bestiaux."],
  /* l'avant-match (coulisses) */
  recoit:["Vous recevez {a}, {r} du classement.","{A} vient chez vous ; {r} au classement.","À domicile contre {a}, {r} de la ligue.","Prochaine visite : {a} ({r} du classement), dans votre jardin.","Vous accueillez {a}, actuellement {r}.","Match à la maison contre {a}, {r} du classement. Sortez les tambours."],
  deplace:["Vous vous déplacez chez {a}, {r} du classement.","Direction le stade {da} ({r} du classement).","Déplacement chez {a}, {r} de la ligue. Prévoyez des navets de rechange.","Vous allez chez {a} ({r} du classement) : chariot à l'heure, s'il vous plaît.","Match chez {a}, {r} au classement, devant un public hostile.","On prend la route pour défier {a}, {r} du classement."],
  danger:["Leur danger numéro un : {j}{s} ({p}, {b} cette saison).","À surveiller de près : {j}{s} ({p}, {b} cette saison).","Le nom à souligner deux fois : {j}{s} ({p}, {b} cette saison).","Méfiance avec {j}{s} ({p}, {b} cette saison).","Leur meilleure arme : {j}{s} ({p}, {b} cette saison).","À marquer à la culotte : {j}{s} ({p}, {b} cette saison)."],
  aller:["Au match aller : {r} {s}.","Souvenir du match aller : {r} {s}.","La dernière fois : {r} {s}.","Rappel du match aller : {r} {s}.","Au premier épisode : {r} {s}."],
  /* le carnet des records (coulisses) */
  premierBut:["{j} marque le premier but de sa carrière. Un brin d'herbe de l'en-but a été mis sous verre.","Premier but en carrière pour {j} ! Sa mère a fait encadrer la page.","{j} ouvre enfin son compteur en carrière. Le ballon est parti au musée du club.","Premier but de {j} : la buvette a offert une tournée, puis l'a fait payer.","{j} découvre la joie du premier but. Il a embrassé un poteau, par réflexe.","Il fallait bien un début : {j} marque le premier but de sa carrière.","{j} inscrit le premier but de sa vie. Le club a fait graver un petit bout de bois."],
  barreButs:["{j} passe la barre des {n} buts en carrière. Le club fait graver une chope.","{n} buts en carrière pour {j} : la chope gravée est commandée.","{j} atteint {n} buts en carrière. Le forgeron du club grave déjà son nom.","Cap des {n} buts franchi pour {j} ; la tribune a chanté sa chanson (elle n'a qu'un couplet)."],
  nbMatchs:["{j} dispute son {n}e match. Ses genoux demandent une médaille aussi.","{n}e match pour {j}. Le vestiaire lui a offert un tabouret neuf.","{j} fête son {n}e match. Le kiné, lui, fête ses {n} massages.","{n} matchs au compteur pour {j}, et toujours pas une dent en or."],
  nbVict:["{j} atteint {n} adversaires mis hors de combat. Les guérisseurs lui envoient une carte de vœux.","{n} adversaires à l'infirmerie depuis ses débuts : {j} est devenu le meilleur client des guérisseurs.","{j} passe la barre des {n} victimes. Les brancardiers le saluent avec respect, et de loin.","{n} adversaires sortis pour {j} en carrière. Il dit que c'est « involontaire, à chaque fois »."],
  /* la une en bref (gzBref) : le coup dur */
  civiere:["{j} sort sur civière{a}","{j} quitte le terrain sur un brancard{a}","{j} a fini le match allongé{a}","Civière pour {j}{a}","{j} est reparti sur les épaules de deux brancardiers{a}","{j} a pris un mauvais coup{a}"],
  /* la chronique : la signature de Gaspard */
  gaspardSig:["Gaspard Plume-de-Corbeau, quarante-trois ans de tribune et pas une dent de devant","Gaspard Plume-de-Corbeau, doyen de la tribune Est","Gaspard Plume-de-Corbeau, qui a tout vu, et deux fois","Gaspard Plume-de-Corbeau, chroniqueur, ancien porteur d'eau, future légende","Gaspard Plume-de-Corbeau, rédigé entre deux chopes","Gaspard Plume-de-Corbeau, depuis son tabouret attitré","Gaspard Plume-de-Corbeau, qui n'a jamais eu tort (sauf une fois, en 1302)","Gaspard Plume-de-Corbeau, plume acérée, genoux rouillés","Gaspard Plume-de-Corbeau, à la lueur d'une chandelle qui fume","Gaspard Plume-de-Corbeau, la mémoire du Wood Bowl","Gaspard Plume-de-Corbeau, abonné à la tribune depuis avant l'invention de la tribune","Gaspard Plume-de-Corbeau, en direct de la buvette"]
};
/* les compléments ajoutés aux réserves existantes */
GZ_SURNOMS_H_TXT.push('{x} : la tribune a tranché, {n} ({c}) s\'appellera « {s} ». On {le} déteste avec affection.','Désormais, chez nous, {n} ({c}) répond au doux nom de « {s} ». {x}, ça laisse des traces.','« {s} » : c\'est ainsi que nos supporters ont rebaptisé {n} ({c}). {x}. Le prochain match sera chaud.','{x} : {n} ({c}) a gagné un surnom chez nous, « {s} ». Ce n\'est pas un compliment.','{n} ({c}) ? Chez nous, c\'est « {s} » maintenant. {x}. La rancune a de la mémoire.','Nos tribunes ont un nouveau souffre-douleur : {n} ({c}), alias « {s} ». {x}, on n\'oublie pas.');
Object.keys(GZ_VERDICTS).forEach(k=>{const P={
  'Rien d\'étonnant : c\'est ce qui arrivait le plus souvent.':['Rien de surprenant : c\'était l\'issue la plus fréquente.','Les dés ont roulé du côté prévu.','Aucune surprise : le scénario le plus courant s\'est joué.','Résultat attendu : la buvette n\'a même pas levé un sourcil.','La logique a eu le dernier mot.'],
  'Le match a suivi la logique du papier.':['Le terrain a recopié le papier, sans faute d\'orthographe.','Pas de miracle : le favori a tenu son rang.','Le papier avait raison, le terrain n\'a pas discuté.','La hiérarchie a été respectée, à la lettre.','Tout s\'est passé comme écrit dans le grimoire.'],
  'Pas de surprise : c\'était le résultat le plus attendu.':['Pas de surprise : la plupart des parieurs avaient vu juste.','Résultat conforme aux pronostics de la buvette.','Les bookmakers n\'ont rien perdu cette fois.'],
  'Un résultat logique : c\'était l\'issue la plus probable.':['Résultat logique : c\'était le scénario le plus probable.','Le plus probable est arrivé. Ça arrive souvent, c\'est même le principe.','La logique, tout simplement.']}[k];if(P)P.forEach(t=>{if(!GZ_VERDICTS[k].includes(t))GZ_VERDICTS[k].push(t)})});
/* les feuilletons : plus de tournures pour les étapes qui reviennent souvent */
(()=>{const A=(chemin,L)=>{const [a,b]=chemin.split('.');if(RC_TXT[a]&&RC_TXT[a][b])L.forEach(t=>{if(!RC_TXT[a][b].includes(t))RC_TXT[a][b].push(t)})};
  A('record.absent',['{j} n\'a pas joué cette journée : le compteur reste bloqué à {n}. {det} s\'accorde une chope de répit.','Pas de {j} sur la feuille de match, pas de but. Le record de {det} gagne une semaine de plus.','{j} a regardé le match depuis le banc ou le lit : la chasse au record attendra.','Journée sans {j}. Le graveur a rangé ses outils, en grognant.']);
  A('record.muet',['{j} reste bloqué{e} à {n} buts cette fois. Le record de {det} respire un peu.','Pas de but pour {j} aujourd\'hui ({n} au compteur). La plaque de {det} reste accrochée, pour l\'instant.','Rien cette semaine pour {j}, toujours à {n} buts. {Il} promet de se rattraper, et les défenseurs le croient.','Le pied de {j} est resté froid : {n} buts, pas un de plus. {det} a dormi tranquille.']);
  A('record.but',['{j} trouve encore le chemin des filets ({k}) : {n} buts. Il en manque {r} pour atteindre {det}.','Encore un pour {j} ({k}) : {n} au compteur, {r} de moins que {det}. Le graveur affûte son burin.','{j} marque ({k}) et grimpe à {n} buts. Le record de {det} commence à suer à grosses gouttes.']);
  A('invaincu.encore',['La série de {c} continue : {n} matchs sans défaite, le dernier contre {adv} ({s}). Le capitaine a juré de ne pas se raser avant la fin.','Toujours invaincu[|s@c] ! {c} [enchaîne|enchaînent@c] un {n}e match sans défaite contre {adv} ({s}). On commence à parler de sortilège.','{n} matchs sans perdre : {c} [a|ont@c] encore tenu contre {adv} ({s}). Les autres clubs cherchent un rebouteux.','{adv} n\'a pas trouvé la faille ({s}) : {c} [reste|restent@c] invaincu[|s@c] depuis {n} matchs. Le porte-bonheur du vestiaire (une botte) est vénéré.']);
  A('noire.encore',['Encore une : {c} [tombe|tombent@c] contre {adv} ({s}), {n}e défaite d\'affilée. Le vestiaire a fait venir un exorciste.','{n} défaites de suite pour {c}, la dernière contre {adv} ({s}). Le président a menacé de jouer lui-même.','La série noire continue ({s} contre {adv}) : {n} défaites. On dit que le blason porte malheur ; il a été retourné.']);
  A('retour.soins',['{j} a fait trois pas sans béquilles. Le vestiaire a sorti les tambours. Encore {b}.','L\'infirmier affirme que {j} va mieux : {il} s\'est plaint de la soupe. Encore {b}.','{j} trottine autour du terrain, très lentement. Encore {b} avant de rejouer.']);
  A('retour.banc',['{j} est guéri{e}, mais l\'entraîneur l\'a gardé{e} au chaud. La tribune s\'impatiente.','Guéri{e}, et pourtant pas de {j} sur le terrain. On murmure que {il} a peur des cogneurs, ce qu\'{il} dément en grognant.','{j} a regardé le match en civil, guéri{e} mais pas aligné{e}. Les théories fleurissent à la buvette.'])})();
(()=>{const A=(k,L)=>{if(RC_RIV[k])L.forEach(t=>{if(!RC_RIV[k].includes(t))RC_RIV[k].push(t)})};
  A('vedette',['Une rivalité est née : {f} ({X}) a mis {v}, la vedette {dV}, au fond d\'un lit. {aV}, on a punaisé son portrait au mur des rancunes.','La guerre est déclarée : {f} ({X}) a envoyé {v} ({V}) à l\'infirmerie. {aV}, le nom de {f} est désormais interdit à la buvette.','{f} ({X}) a blessé {v}, la vedette {dV}. {aV}, on affûte la mémoire en attendant le match retour.']);
  A('serre',['Une rivalité est née : {V} [s\'est|se sont@V] incliné[|s@V] d\'un souffle face à {X} ({s}){det}. Au retour, ça va cogner.','Défaite d\'un rien pour {V} contre {X} ({s}){det} : la rancune a commencé à fermenter.','{X} [a|ont@X] battu {V} sur le fil ({s}){det}. Le prochain duel entre eux se jouera au couteau.']);
  A('deux',['Deux fois de suite que {X} [bat|battent@X] {V} ({s}). {aV}, on a décidé que c\'était personnel.','{V} [vient|viennent@V] de perdre une deuxième fois contre {X} ({s}). La rivalité est officielle, la buvette a ouvert un registre.'])})();
(()=>{const A=(k,L)=>{if(COURRIER[k])L.forEach(t=>{if(!COURRIER[k].includes(t))COURRIER[k].push(t)})};
  A('victoire',['Victoire ! J\'ai dansé sur la table de la taverne. La table n\'a pas survécu, mon honneur non plus.','On a gagné. Je l\'écris en grand pour que ma belle-mère le lise sans lunettes.','{Moi} gagne, et mon coq a chanté à minuit. Même lui était content.','Une victoire comme ça, je la raconterai à mes petits-enfants. Je n\'ai pas d\'enfants, mais j\'ai le temps.','Gagné ! J\'ai payé ma tournée. Deux fois, parce que j\'avais oublié la première.','Je ne dis pas que nous sommes les meilleurs. Je le crie, c\'est différent.']);
  A('defaite',['Défaite. J\'ai donné mon écharpe au chien. Il l\'a enterrée. Il a du goût.','Perdu contre {Eux}. J\'exige qu\'on rejoue le match, mais seulement la partie où on gagnait.','Encore une défaite. Ma femme m\'a conseillé de supporter un autre club. Je lui ai conseillé un autre mari. On est quittes.','J\'ai vu le match en entier. Je voudrais rendre les deux heures, si c\'est possible.','On a perdu, mais on a bien chanté. Je propose qu\'on compte les chansons dans le classement.','Perdre, d\'accord. Mais contre {Eux} ? Ma rancune est rangée avec soin, à côté des navets.']);
  A('nul',['Un nul. Mon voisin dit que c\'est mieux que rien. Mon voisin dit beaucoup de choses.','Match nul : j\'ai applaudi d\'une seule main, pour être juste.','Un point. J\'en ferai une soupe.','Nul ! Personne n\'a gagné, personne n\'a perdu, tout le monde a bu.','Un nul, et un mal de crâne : j\'ai crié pour rien pendant deux heures.']);
  A('blessure',['{b} à l\'infirmerie : je propose de jouer avec son casque sur le banc, pour qu\'il soit un peu là.','Courage, {b} ! Toute la tribune Est t\'envoie une soupe. Elle est froide, mais elle est sincère.','{b} sur civière : j\'ai retrouvé un de ses crampons dans la boue. Je le garde, au cas où.']);
  A('premier',['Premiers ! J\'ai acheté un deuxième drapeau, le premier était trop petit pour ma fierté.','En tête du classement : je l\'ai écrit sur la porte de la grange. Les vaches sont au courant.']);
  A('dernier',['Derniers. Mais on rit plus fort que les premiers, et ça, ça ne se compte pas.','Derniers ! Je reste fidèle. Par principe, et parce que personne ne veut de moi ailleurs.'])})();
/* la chronique de Gaspard : plus de manières de commencer et de finir */
['Je l\'écris avec ma plus belle plume : ','Ceux qui me connaissent le savent : ','Je le dis sans détour, et sans dentier : ','Laissez parler l\'ancien : ','Retenez ceci, petits : ','Entre nous, et entre deux chopes : '].forEach(t=>{if(!GASPARD_DEBUT.includes(t))GASPARD_DEBUT.push(t)});
['Je retourne à ma soupe.','Fin de la leçon. Le prochain qui bâille paie la tournée.','Qu\'on se le dise, de la tribune à la buvette.','Voilà, c\'est écrit. Maintenant, c\'est vrai.','Je pose ma plume, elle a besoin de repos, moi aussi.','Sur ce, je vais me plaindre à la buvette.'].forEach(t=>{if(!GASPARD_FIN.includes(t))GASPARD_FIN.push(t)});
/* les buts racontés : plus de contextes de score */
(()=>{const A=(k,L)=>{if(GAB[k])L.forEach(t=>{if(!GAB[k].includes(t))GAB[k].push(t)})};
  A('ctx_ouvre',['{e} frappe d\'abord : {s}.','Le premier coup est pour {e} : {s}.','{s} : {e} montre les crocs.','Ça s\'allume pour {e} : {s}.']);
  A('ctx_egalise',['{s} : la balance revient au milieu.','{e} recolle au score : {s}.','{s}, et tout recommence.','Égalisation {de} : {s}.']);
  A('ctx_avantage',['{s} : {e} prend la main.','{e} passe devant : {s}.','{s}, et {e} respire mieux.','Avantage {de} : {s}.']);
  A('ctx_ecart',['{s} : {e} prend le large.','{e} enfonce le clou : {s}.','{s}, et {a} commence à regarder l\'horloge.','{s} : l\'écart devient un fossé.','{e} déroule : {s}.']);
  A('ctx_reduit',['{s} : {e} n\'a pas dit son dernier mot.','{e} revient à portée : {s}.','{s}, et le suspense renaît.','{e} gratte un but : {s}.']);
  A('ctx_tardif',['{s} à la {m} : on n\'avait plus d\'ongles.','Coup de théâtre à la {m} : {s}.','{s} au bout du suspense, à la {m}.'])})();
/* 18/12 (étape 2b, suite) : horoscope, buvette, buts racontés */
HOROSCOPE.push('Une vieille dette refera surface. Payez-la en navets.','Les étoiles vous conseillent de lacer vos crampons à l\'endroit.','Vous trouverez une dent dans votre soupe. Ce n\'est pas la vôtre.','Votre chance du jour : un adversaire qui glisse.','La comète passe ce soir : faites un vœu, puis un plaquage.','Jour faste pour les passes longues et les dettes courtes.','Un corbeau se posera sur votre banc. Ne le titularisez pas.','Votre porte-bonheur : une chaussette dépareillée.','Méfiez-vous des arbitres qui sourient.','La lune conseille la défense ; le soleil, la sieste.','Vous gagnerez un pari. Vous perdrez le suivant. Arrêtez après le premier.','Un inconnu vous offrira une chope. Elle sera tiède.','Excellente semaine pour réconcilier deux joueurs. Ou pour les séparer à coups de seau.','Les astres disent oui. La buvette dit peut-être.','Saturne vous trouve un peu mou du genou.','Un rêve de victoire vous attend. Réveil prévu à la mi-temps.','Évitez les échelles, les chats noirs et les cogneurs adverses.','Vous retrouverez un objet perdu : probablement une dent.','Jupiter vous prête sa force ; il la voudra rendue lundi.','Les nuages annoncent de la boue. Les cogneurs annoncent pire.','Un compliment inattendu viendra de l\'arbitre. Méfiance.','Votre nombre porte-bonheur : le nombre de vos titulaires debout à la fin.','Un vieux rival vous écrira. Ne lisez pas à voix haute.','Semaine idéale pour tenter un plan audacieux. Ou pour s\'en vanter.','Le vent tourne. Votre casque aussi, si vous ne serrez pas la sangle.','Un oiseau de malheur survolera le stade. Ce sera un pigeon, rassurez-vous.','La chance sourit aux audacieux et aux gens bien protégés.','Grosse fatigue en vue : prévoyez une sieste réglementaire.','Vos ennemis complotent. Vos amis aussi, mais pour la tournée.','Un présage : la buvette sera à court de saucisses avant la mi-temps.','Bonne semaine pour les jeunes ; les vieux, gardez vos genoux au chaud.','Un mystère sera résolu : qui a mangé le ballon de rechange.','Mars vous rend irritable. Visez l\'adversaire, pas le banc.','Votre ombre sera plus rapide que vous. Ne lui confiez pas la balle.');
Object.assign(GZV,{
  frais:["Vos titulaires étaient frais (forme moyenne {f}), et ça s'est vu en fin de match.","Forme moyenne de {f} au coup d'envoi : vos joueurs couraient encore à la dernière minute.","Des titulaires reposés (forme {f}) : l'entraînement a payé.","Avec une forme moyenne de {f}, vos joueurs avaient du jus jusqu'au bout.","Forme {f} au coup d'envoi : des jambes neuves, et ça s'est senti.","Une forme moyenne de {f} : on aurait dit des chevreaux au printemps.","Des jambes légères (forme {f}) : l'adversaire, lui, tirait la langue.","Forme moyenne {f} : vos titulaires ont couru comme si la bière était au bout."],
  fat:["Vos titulaires étaient éreintés (forme moyenne {f}) : l'entraînement de la semaine les a rincés.","Jambes lourdes : forme moyenne de {f} au coup d'envoi. Un peu de repos ne ferait pas de mal.","Forme {f} au coup d'envoi : on a vu des limaces plus fringantes.","Vos joueurs ont joué avec du plomb dans les bottes (forme {f}). Pensez au repos.","Forme moyenne {f} : le dernier quart d'heure a ressemblé à une marche funèbre.","Une équipe à bout de souffle (forme {f}) : le repos n'est pas une insulte."]});
GZ_VERDICTS['Un résultat dans l\'ordre des choses, sans être écrit d\'avance.']=['Un résultat dans l\'ordre des choses, sans être écrit d\'avance.','Rien d\'écrit, mais rien de choquant non plus.','Une issue plausible : ni surprise, ni évidence.','Ce résultat-là, on l\'imaginait sans y parier sa chemise.','Un résultat raisonnable, qui aurait pu basculer.'];
GZ_VERDICTS['Un résultat plausible, mais qui aurait pu tourner autrement.']=['Un résultat plausible, mais qui aurait pu tourner autrement.','Plausible, sans plus : un ballon de travers et tout changeait.','Une issue possible parmi d\'autres, et c\'est celle-là qui est sortie.'];
(()=>{const A=(cat,k,L)=>{const P=COMPO[cat]&&COMPO[cat][k];if(P)L.forEach(t=>{if(!P.includes(t))P.push(t)})};
  A('butPasse',0,["{p} ouvre le jeu d'une passe vissée ; ","{p} sert en aveugle ; ","Long ballon de {p} ; ","{p} trouve la seule fenêtre de la défense ; ","D'un revers du poignet, {p} décale ; ","{p} feinte la passe, puis la fait vraiment ; ","{p} relance d'une passe de quarante pas ; ","Passe plongeante de {p} ; "]);
  A('butPasse',1,["{j} file aplatir sans se retourner.","{j} conclut d'une roulade.","{j} se laisse tomber dans l'en-but, la balle sous le bras.","{j} attrape, esquive un dernier plaquage et marque.","{j} n'a qu'à courir. Il court. Il marque.","{j} reçoit, sourit, marque.","{j} conclut sans même transpirer.","{j} termine le travail en force."]);
  A('ctx_ecart',1,[" : {s}, et ça commence à piquer pour {a}."," : {s}, l'affaire se décante."," : {s}, et la tribune d'en face se vide."," : {s}, et {a} ne sait plus où se mettre."," : {s}, sous les olés."]);
  A('ctx_egalise',1,[" : {s}, tout est à reconstruire."," : {s}, et l'arbitre regarde sa montre."," : {s}, et chacun retient son souffle."," : {s}, retour à la case départ."]);
  A('ctx_avantage',1,[" : {s}, et l'étau se resserre."," : {s}, sous les cris de la tribune."," : {s}, et le banc adverse s'agite."," : {s}, pour l'instant."]);
  A('ctx_ouvre',1,[" : {s}, et la tribune s'embrase."," : {s}, premier coup de tonnerre."," : {s}, déjà."," : {s}, et ça ne fait que commencer."]);
  A('ctx_reduit',1,[" : {s}, le suspense est relancé."," : {s}, et le banc reprend des couleurs."," : {s}, on n'abandonne pas."," : {s}, et tout le monde se rapproche du bord du siège."])})();
/* 18/12 (étape 2b, fin) : revanches, infirmerie vide, réponses de la rédaction, leçons, verdicts « logiques » mis en commun */
(()=>{const A=(k,L)=>{if(RC_RIV[k])L.forEach(t=>{if(!RC_RIV[k].includes(t))RC_RIV[k].push(t)})};
  A('venge',['Affront lavé : {V} [bat|battent@V] {X} ({s}). La prime de revanche tombe : +{po} po et +{pop} de ferveur.','{V} [a|ont@V] attendu, et {V} [a|ont@V] frappé : {s} contre {X}. Revanche prise, +{po} po, +{pop} de ferveur.','La revanche est un plat qui se mange chaud : {V} [écrase|écrasent@V] {X} ({s}). +{po} po et +{pop} de ferveur au passage.']);
  A('tient',['{X} [remet|remettent@X] ça ({s}) : la revanche {dV} tombe à l\'eau. {X} [ramasse|ramassent@X] +{po} po et +{pop} de ferveur.','Deuxième gifle : {X} [bat|battent@X] encore {V} ({s}). Pour la revanche, il faudra repasser. +{po} po et +{pop} de ferveur pour {X}.','{V} [voulait|voulaient@V] laver l\'affront ; {X} [a|ont@X] rajouté une tache ({s}). Prime pour {X} : +{po} po et +{pop} de ferveur.']);
  A('vedette',['La rancune est née sur une civière : {f} ({X}) a mis {v}, la vedette {dV}, au tapis. {aV}, on ne l\'oubliera pas.','{f} ({X}) a envoyé {v} ({V}) se faire recoudre. {aV}, la vengeance est inscrite au tableau noir, entre deux schémas.'])})();
GZ_COUP_OK.push('Pas une égratignure chez vous : l\'infirmier a rangé ses bandages.','Zéro blessé chez vous. Le rebouteux s\'est remis au tricot.','Aucun de vos joueurs sur le flanc : la civière a pris la poussière.','Tout le monde debout chez vous à la fin. Même le porteur d\'eau.','Pas de casse chez vous cette semaine. Touchez du bois.','Vos joueurs rentrent entiers : le kiné a fait une sieste.');
COURRIER_REP.push('La rédaction : c\'est noté, au crayon.','La rédaction : nous avons transmis à l\'entraîneur, qui a fait semblant de lire.','La rédaction : votre lettre a été lue à voix haute à la buvette. Applaudissements.','La rédaction : non, et c\'est définitif. Sauf si vous insistez.','La rédaction : merci. Nous l\'avons punaisée au-dessus de l\'imprimerie.','La rédaction : on vous a reconnu, Gontran.','La rédaction : pas de commentaire, mais un clin d\'œil.');
/* les verdicts du « Pourquoi ? » qui disent la même chose (résultat attendu / résultat plausible) partagent une seule grande réserve */
(()=>{const fam={logique:['Un résultat logique : c\'était l\'issue la plus probable.','Rien d\'étonnant : c\'est ce qui arrivait le plus souvent.','Le match a suivi la logique du papier.','Pas de surprise : c\'était le résultat le plus attendu.'],
  plausible:['Un résultat dans l\'ordre des choses, sans être écrit d\'avance.','Un résultat plausible, mais qui aurait pu tourner autrement.','Ni surprise ni évidence : une issue parmi d\'autres.']};
  GZ_VERDICTS['Ni surprise ni évidence : une issue parmi d\'autres.']=['Ni surprise ni évidence : une issue parmi d\'autres.','Ni miracle ni formalité.','Une issue parmi d\'autres, ni plus ni moins.'];
  Object.keys(fam).forEach(f=>{const U=[];fam[f].forEach(k=>(GZ_VERDICTS[k]||[k]).forEach(t=>{if(!U.includes(t))U.push(t)}));fam[f].forEach(k=>{GZ_VERDICTS[k]=U})})})();
/* 18/12 (étape 2b) : plus de fins de phrase d'une seule phrase pour les buts, les coups et les écarts, plus de remplaçants */
(()=>{const A=(cat,k,L)=>{const P=COMPO[cat]&&COMPO[cat][k];if(P)L.forEach(t=>{if(!P.includes(t))P.push(t)})};
  A('but',2,[" et aplatit sous le nez de l'arbitre."," et marque, les bras levés vers les nuages."," et file marquer en sautillant."," et s'écroule dans l'en-but, balle comprise."," et inscrit un but qu'on racontera longtemps à la buvette."," et conclut d'un plongeon de canard."," et marque en emportant un drapeau de coin au passage."," et dépose la balle comme on pose une couronne."," et termine sa course dans l'en-but, puis dans les bras du public."," et marque sans demander la permission."," et marque, avant de mordre le ballon pour fêter ça."," et franchit la ligne au ralenti, pour le plaisir."," et marque en criant le nom de sa mère."," et va aplatir, sous une pluie de chapeaux."," et marque d'une glissade dans la boue."]);
  A('sonne',1,[", qui réclame sa maman et un tabouret.",", qui compte jusqu'à douze sur ses doigts, et s'arrête à neuf.",", qui salue un poteau en le prenant pour l'arbitre.",", qui reste un instant à quatre pattes, puis repart.",", qui se relève en chantant une comptine.",", qui a besoin de trois essais pour retrouver son casque.",", qui demande l'heure à un pigeon.",", qui se relève les yeux en spirale."]);
  A('ctx_ecart',1,[" : {s}, et les supporters {da} regardent leurs chaussures."," : {s}, la messe est presque dite."," : {s}, et {a} prie pour la pluie."," : {s}, le trou se creuse."," : {s}, et le banc {da} soupire en chœur."]);
  A('ctx_avantage',1,[" : {s}, et le stade gronde."," : {s}, et personne ne s'assoit."]);
  A('occasion',1,[", mais glisse au pire moment.",", mais un défenseur {da} se jette et sauve tout.",", mais tire droit sur la buvette.",", mais la balle rebondit sur un caillou et s'en va.",", mais l'arbitre siffle un hors-jeu imaginaire.",", mais se fait arracher la balle à deux pas de la ligne."])})();
REMPLACANT.push('{r} enfile son casque à l\'envers et entre en jeu.','{r} se lève du banc, enfin.','{r} remplace au pied levé.','{r} quitte la chaleur du banc pour la boue du terrain.','{r} entre, avec la mission de ne pas faire pire.','{r} prend le relais, un morceau de saucisse encore à la main.','{r} s\'élance sur le terrain, plein d\'enthousiasme.','{r} entre en jeu sous les applaudissements polis.');
Object.assign(GZV,{forme:['Leur forme : {f} (du plus ancien au plus récent).','Leurs derniers résultats : {f}, du plus ancien au plus récent.','Leur série en cours : {f} (le plus récent à droite).','Ce qu\'ils ont fait dernièrement : {f} (du plus ancien au plus récent).']});

/* ================= 18/12 (MAJ inter saison 1-2, étape 2c) : la gazette en LIGUE, moins de 5 % de phrases déjà lues par lecteur =================
   1. GZC : des phrases assemblées en morceaux pour les petites réserves tirées par choisir() (buvette, comptes de la une, remplaçants, fêtards…) :
      quand une catégorie a sa recette dans GZC, on assemble (85 % du temps, ou GZC_P), sinon on puise dans la réserve d'origine.
   2. Les fins de phrase des buts (contexte du score) et des blessures tiennent en UNE phrase (plus de seconde phrase qui revient seule).
   3. Des centaines de tournures en plus (récit des matchs, buvette, coulisses, chronique, courrier, horoscope, feuilletons, titres, résumés).
   Tout passe par la mémoire anti-répétition par lecteur ; le hasard est celui de la gazette (gazetteAPart) : les matchs ne changent pas. */
const GZC={},GZC_P={};
/* 22/12 (Juju : « les phrases n'ont plus de sens ») : les phrases ASSEMBLÉES morceau par morceau sont COUPÉES. Un début tiré au sort collé à une fin tirée au sort
   donnait des contresens (« la recette a pris » après une défaite, « des jambes de vingt ans » avec des jambes lourdes). On ne sert plus que des phrases écrites en entier. */
const GZ_ASSEMBLE=false;
(function(){const base=choisir;choisir=function(S,cat,pool){if(GZ_ASSEMBLE&&GZC[cat]&&R()<(GZC_P[cat]||.85))return composer(S,cat,GZC);return base(S,cat,pool)}})();
(()=>{const A=(cat,k,L)=>{const P=COMPO[cat]&&COMPO[cat][k];if(P)L.forEach(t=>{if(!P.includes(t))P.push(t)})};
  /* --- le contexte du score : des fins en une seule phrase --- */
  COMPO.ctx_ouvre[1]=[" : {s}."," : {s}, et le public se réveille."," : {s}, et le match commence enfin pour de vrai."," : {s}, il était temps."," : {s}, et les tribunes sortent de leur sieste."," : {s}, et la buvette se vide d'un coup."," : {s}, enfin quelque chose à raconter."," : {s}, au grand soulagement des parieurs."," : {s}, et {a} n'a rien vu venir."," : {s}, et un tambour se met à battre."," : {s}, et les mouchoirs s'agitent en tribune."," : {s}, et la tribune s'embrase."," : {s}, premier coup de tonnerre."," : {s}, déjà."," : {s}, et ça ne fait que commencer.",
    " ({s}), et le marqueur officiel trouve enfin une utilité à sa craie."," ({s}) : le vendeur de saucisses en lâche sa pince."," : {s}, sous les cris d'une tribune qui n'attendait que ça."," : {s}, et l'entraîneur {da} griffonne nerveusement sur son ardoise."," : {s}, et les cornemuses repartent de plus belle."," : {s}, de quoi réchauffer les pieds gelés du public."," : {s}, et un supporter {de} lance son chapeau, puis court le rechercher."," : {s}, et les corbeaux s'envolent du toit de la tribune."," ({s}), et {a} doit déjà courir derrière le score."," : {s}, ce qui réveille même l'arbitre."," : {s}, et le chroniqueur renverse son encrier."," : {s}, et la cloche du village se met à sonner, on ne sait pas pourquoi."," : {s}, et le premier pari de la journée tombe dans la bonne poche."," ({s}) : le ton est donné."," : {s}, et le stade gronde comme une forge."," : {s}, et le banc {de} saute de joie, tabourets compris."," : {s}, et les supporters {da} font semblant de ne pas avoir vu."];
  A('ctx_ouvre',0,["{e} sort du bois","{e} brise la glace","{e} tire la première flèche","{e} plante le premier drapeau","{e} fait parler la poudre","{e} ouvre la marque","{e} donne le premier coup de pioche","{e} frappe d'entrée","{e} lance les hostilités au tableau"]);
  COMPO.ctx_egalise[1]=[" : {s}."," : {s}, le match est relancé."," : {s}, et ça repart pour un tour."," : {s}, on efface tout et on recommence."," : {s}, et le public ne sait plus pour qui crier."," : {s}, et les parieurs déchirent leurs tickets."," : {s}, et l'entraîneur {da} mâchonne son chapeau."," : {s}, et tout le stade se lève."," : {s}, tout est à reconstruire."," : {s}, et l'arbitre regarde sa montre."," : {s}, et chacun retient son souffle."," : {s}, retour à la case départ.",
    " : {s}, et la balance revient au milieu."," : {s}, et l'avance {da} fond comme neige au soleil."," ({s}) : tout le monde retourne à la case boue."," : {s}, et le preneur de paris révise ses cotes à la craie."," : {s}, et le banc {da} se lève d'un bond, puis se rassoit, vexé."," : {s}, et la tribune {de} chante faux, mais fort."," ({s}), et l'histoire de ce match reste à écrire."," : {s}, et {a} n'a plus rien d'acquis."," : {s}, et l'air sent soudain la poudre."," : {s}, et plus personne ne pense à la soupe."," : {s}, on prend les mêmes et on recommence."," : {s}, et le chroniqueur barre le titre qu'il avait déjà écrit."," ({s}) : le bras de fer reprend."," : {s}, et les deux bancs se jaugent du regard."," : {s}, et une vieille dame en tribune réclame un remontant."," : {s}, de quoi rendre chèvres les comptables de la buvette."];
  A('ctx_egalise',0,["{e} comble le retard","{e} rend coup pour coup","{e} répare l'affront","{e} refait surface","{e} remet les pendules à l'heure","{e} rétablit la parité"]);
  COMPO.ctx_avantage[1]=[" : {s}."," : {s}, et ça se tend."," : {s}, rien n'est joué."," : {s}, et le banc {da} se prend la tête à deux mains."," : {s}, et la tension monte d'un cran."," : {s}, et les ongles des supporters raccourcissent."," : {s}, il reste du temps, et beaucoup de coups à donner."," : {s}, et quelqu'un en tribune a déjà commencé à chanter."," : {s}, et l'étau se resserre."," : {s}, sous les cris de la tribune."," : {s}, et le banc adverse s'agite."," : {s}, pour l'instant."," : {s}, et le stade gronde."," : {s}, et personne ne s'assoit.",
    " ({s}), et {a} doit tout reprendre à zéro."," : {s}, et la pression change de camp."," : {s}, de quoi faire suer {a} à grosses gouttes."," : {s}, et les tambours {de} doublent la cadence."," ({s}) : le match bascule, au moins pour un temps."," : {s}, et {a} accuse le coup."," : {s}, et l'entraîneur {de} se permet un demi-sourire."," : {s}, et la buvette prend les paris pour la suite."," : {s}, mais l'affaire est loin d'être pliée."," : {s}, et les supporters {da} se rongent les sangs."];
  A('ctx_avantage',0,["{e} prend le dessus","{e} met le nez devant","{e} prend un pas d'avance","{e} passe en tête"]);
  COMPO.ctx_ecart[1]=[" : {s}."," : {s}, et ça sent le sapin pour {a}."," : {s}, et les supporters {da} rangent leurs drapeaux."," : {s}, et on cherche ses jambes du côté {da}."," : {s}, et les supporters {da} regardent leurs chaussures."," : {s}, et quelqu'un en tribune réclame un remboursement."," : {s}, et {a} ne sait plus où donner de la tête."," : {s}, et le gardien du stade commence à ranger les bancs."," : {s}, et la fanfare {de} attaque un air de fête."," : {s}, et on sent {a} au bord de la rupture."," : {s}, le reste ressemble à une formalité."," : {s}, et le bookmaker du coin ferme boutique."," : {s}, et ça commence à piquer pour {a}."," : {s}, l'affaire se décante."," : {s}, et la tribune d'en face se vide."," : {s}, et {a} ne sait plus où se mettre."," : {s}, sous les olés."," : {s}, la messe est presque dite."," : {s}, et {a} prie pour la pluie."," : {s}, le trou se creuse."," : {s}, et le banc {da} soupire en chœur.",
    " : {s}, et l'entraîneur {da} cherche déjà des excuses pour la gazette."," ({s}) : chez {a}, on commence à compter les minutes plutôt que les buts."," : {s}, et un supporter {da} échange son écharpe contre une saucisse."," : {s}, et le porte-drapeau {da} baisse les bras, drapeau compris."," : {s}, de quoi faire rire jaune le président {da}."," : {s}, et les chants {de} redoublent."," ({s}), et la défense {da} prend l'eau comme une barque percée."," : {s}, et le scribe de la ligue taille une nouvelle plume."," : {s}, et {a} a la tête des mauvais jours."," : {s}, et les bardes {de} accordent déjà leurs luths."," : {s}, et les corbeaux tournent au-dessus du banc {da}."," : {s}, et le score commence à ressembler à une addition de taverne."," ({s}) : la marée monte, et {a} n'a pas de barque."," : {s}, et on entend des « encore » du côté {de}."," : {s}, et même la mascotte {da} fait grise mine."];
  A('ctx_ecart',0,["{e} assomme le match","{e} alourdit la note","{e} fait le trou","{e} creuse un fossé","{e} roule sur le match","{e} en remet une couche","{e} appuie là où ça fait mal","{e} corse l'addition","{e} ne fait pas de quartier"]);
  COMPO.ctx_reduit[1]=[" : {s}."," : {s}, tout est encore possible."," : {s}, et le match n'est pas mort."," : {s}, il reste un peu d'espoir."," : {s}, et les tribunes {de} se remettent à chanter."," : {s}, ce n'est peut-être pas fini."," : {s}, et {a} commence à trembler."," : {s}, et les plus optimistes y croient."," : {s}, mais le temps presse."," : {s}, le suspense est relancé."," : {s}, et le banc reprend des couleurs."," : {s}, on n'abandonne pas."," : {s}, et tout le monde se rapproche du bord du siège.",
    " : {s}, et {a} sent le vent du boulet."," ({s}) : rien n'est fini, hurle quelqu'un en tribune."," : {s}, et le banc {de} se remet à y croire."," : {s}, et l'entraîneur {da} arrête de sourire."," : {s}, de quoi rallumer la flamme {de}."," : {s}, et la remontée devient une rumeur."," ({s}), et la tribune {de} appelle à la révolte."," : {s}, et un vent d'espoir souffle sur le banc {de}."," : {s}, et {a} vérifie nerveusement le sablier."," : {s}, mais il reste une montagne à gravir."];
  A('ctx_reduit',0,["{e} rend un peu de la monnaie","{e} se rebiffe","{e} relève le menton","{e} reprend espoir","{e} sonne le réveil","{e} gratte un but"]);
  /* --- les blessures : une seule phrase --- */
  COMPO.blesse[1]=[" : sortie sur civière, {n} d'absence."," ; le guérisseur annonce {n} d'absence."," : évacuation en brouette, {n} d'absence."," ; diagnostic du rebouteux : {n} au repos."," : sortie en boitant, pour {n}."," : retour prévu dans {n}, avec un bandage."," ; les brancardiers, ravis, s'en chargent : {n} d'absence."," : {n} d'absence, et un peu de dignité en moins."," : {n} d'infirmerie au programme."," ; verdict de l'infirmerie : {n}."," ; il faudra s'en passer pendant {n}."," : sortie sur une porte de grange, pour {n}."," ; le rebouteux parle de {n}, en grimaçant."," : {n} d'arrêt, et un plâtre à signer."," ; direction l'infirmerie, pour {n}."," : sortie entre deux coéquipiers, {n} d'arrêt."," ; {n} au lit, prescrit le guérisseur, et de la soupe."," : {n} d'arrêt, d'après la sage-femme de la tribune Est."," ; départ en civière, pour {n}."," : {n} de repos forcé."];
  A('blesse',0,["{j} plie {v} en deux","{j} cueille {v} d'un plaquage à retardement","{j} écrase le pied de {v} de tout son poids","{j} propulse {v} contre la palissade","{j} retourne {v} comme une crêpe","{j} percute {v} genou en avant","{j} fait tournoyer {v} par le casque","{j} charge {v} avec l'élan d'un taureau","{j} tombe sur {v} comme un sac d'enclumes","{j} écrabouille {v} sous une mêlée","{j} cogne {v} au moment où personne ne regarde","{j} accroche {v} par la cheville en pleine course","{j} bouscule {v} jusque dans les panneaux","{j} réceptionne {v} d'un coup d'épaule terrible","{j} envoie valser {v}","{j} prend {v} en tenaille avec un coéquipier"]);
  /* --- les coups qui sonnent, les cartons --- */
  A('sonne',0,["{j} aplatit sans pitié {v}","D'un coup de coude, {j} sonne {v}","D'un revers de bras, {j} cueille {v}","Dans la boue, {j} plaque {v}","Sans ménagement, {j} bouscule {v}","En pleine course, {j} télescope {v}","D'un coup d'épaule, {j} fait valdinguer {v}","Casque contre casque, {j} percute {v}","D'un coup de hanche, {j} renverse {v}","D'une manchette, {j} étourdit {v}","{j} fonce tête baissée sur {v}","{j} prend son élan et emboutit {v}"]);
  A('sonne',1,[", qui cherche ses dents dans l'herbe.",", qui confond un instant les deux en-buts.",", qui se relève en saluant la mauvaise tribune.",", qui voit trois ballons au lieu d'un.",", qui reprend sa place en titubant.",", qui demande à l'arbitre le nom du stade.",", qui met un temps fou à se souvenir de son poste.",", qui repart en zigzag, mais repart.",", qui se frotte la mâchoire en jurant vengeance.",", qui chante un air de taverne pendant cinq bonnes minutes."]);
  A('jaune',0,["L'arbitre brandit le jaune sous le nez de {j}","{j} reçoit un avertissement","Le carton jaune tombe sur {j}","Un jaune vient punir {j}","L'arbitre siffle et sort le jaune pour {j}","{j} se fait sermonner, jaune à l'appui"]);
  A('jaune',1,[", pour un plaquage à retardement.",", pour avoir mordu un bout de maillot adverse.",", pour un croche-pied pendant que l'arbitre se mouchait.",", pour avoir lancé de la boue dans les yeux d'un adversaire.",", pour avoir salué l'arbitre d'un geste que la gazette ne décrira pas.",", après un coup de genou très mal placé.",", pour s'être assis sur un adversaire, et y être resté.",", pour avoir caché le sifflet de l'arbitre.",", pour une manchette à hauteur de casque.",", pour avoir tenté de corrompre l'arbitre avec une tourte."]);
  A('butPasse',0,["{p} déclenche une passe en cloche ; ","{p} attend que trois défenseurs l'entourent, puis lâche la balle ; ","{p} sert sur un plateau ; ","{p} lance la balle par-dessus un troll ; ","D'une passe tendue, {p} trouve la brèche ; ","{p} vise un coéquipier et, miracle, le trouve ; "]);
  A('butPasse',1,["{j} la cueille au vol et file aplatir.","{j} attrape la balle, puis la ligne.","{j} s'échappe et termine dans l'en-but.","{j} file sans se retourner jusqu'à l'en-but.","{j} conclut d'un plongeon dans la boue.","{j} se jette et marque."]);
  A('occasion',0,["{j} file seul vers l'en-but","{j} s'infiltre entre deux colosses","{j} prend tout le monde de vitesse","{j} hérite d'une balle perdue"]);
  /* --- les remplaçants, les fêtards et autres petites réserves : assemblés --- */
  Object.assign(ANA,{
    garde:(ANA.garde||[]).concat(["{j} s'interpose entre {f} et {v}, et encaisse le choc sans un mot.","{f} voulait {v} ; {j} lui barre la route d'un coup d'épaule.","Quand {f} fonce sur {v}, {j} est déjà là, les bras croisés.","{j} veille sur {v} comme un chien de garde : {f} repart bredouille.","{f} s'élance vers {v}, mais tombe nez à nez avec {j}.","{j} sert de rempart à {v} : la charge de {f} s'écrase sur lui.","{v} peut dire merci à {j}, qui a pris pour lui la charge de {f}.","{j} détourne {f} d'un revers : personne ne touche à {v}."]),
    assassinat:(ANA.assassinat||[]).concat(["Une ombre passe derrière {v}, et la mêlée se referme.","Un éclat de lame dans la boue, puis plus rien.","Le geste est si discret que même le public n'a rien vu.","Personne ne regardait {j} : c'était précisément le problème.","{j} glisse dans la mêlée comme un chat dans une cave.","Un pas de côté, un geste bref, et {j} reprend sa place.","On jurerait que {j} n'a pas bougé. Pourtant.","Dans la confusion d'un regroupement, {j} trouve son ouverture.","Le coup part de nulle part, et {j} est déjà ailleurs.","Un murmure, un éclair, et {j} essuie ses gants."]),
    grave:(ANA.grave||[]).concat(["{j} écrase {v} dans un fracas de casques : le guérisseur parle de longues semaines.","{v} ne se relève pas sous la charge de {j} : absence longue, très longue.","{j} broie {v} contre la palissade ; la saison de {v} vient peut-être de s'achever.","Un craquement sinistre : {j} a démoli {v}, qui part pour un long séjour à l'infirmerie.","{j} plie {v} d'une façon que les rebouteux n'aiment pas : longue convalescence.","{v} encaisse le choc de {j} et reste au sol ; on parle déjà de plusieurs semaines.","{j} retombe de tout son poids sur la jambe de {v} : absence prolongée.","{j} expédie {v} dans la tribune ; il faudra du temps, beaucoup de temps."]),
    butCogneur:(ANA.butCogneur||[]).concat(["{j}, cogneur de son état, ramasse la balle par hasard et fonce dans l'en-but. But !","{j} marque, puis demande à l'arbitre si c'est permis.","On ne sait pas comment, mais {j}, le cogneur, vient de marquer.","{j} renverse deux défenseurs, oublie de s'arrêter et franchit la ligne. But !","{j} marque un but de cogneur : tout droit, à travers tout le monde.","Le cogneur {j} trouve l'en-but et célèbre en cognant le poteau.","{j} aplatit dans l'en-but avec la délicatesse d'un bélier. Ça compte."]),
    sinstb:(ANA.sinstb||[]).concat(["{j} a le corps qui hésite aujourd'hui, et ça se voit.","Mauvaise journée pour le corps instable de {j} : tout tremble, rien ne suit.","{j} se cherche, et ses muscles aussi."]),
    smcogne:(ANA.smcogne||[]).concat(["{j} a reçu {v} en cadeau. Un cadeau qu'on déballe à coups d'épaule.","Mission pour {j} : faire comprendre à {v} que le terrain est petit.","{j} ne lâche pas {v} : chaque contact est une conversation musclée.","{j} suit {v} partout, coude en avant.","Pour {v}, la journée s'appellera {j}. Et elle sera longue.","{j} a une seule consigne : {v}. Et une seule méthode : le choc.","{j} s'occupe de {v} comme un forgeron s'occupe d'une enclume."]),
    maladroit:(ANA.maladroit||[]).concat(["{j} essaie de botter la balle et botte l'arbitre.","{j} attrape la balle à l'envers, ce qui n'existe pas, mais il y arrive."])
  });
  /* la mise en scène des petites réserves de contexte */
  COMPO_CHAPO[0].push("Sous un ciel couleur de bouillie,","Par un temps à ne pas mettre un gobelin dehors,","Dans un stade qui sentait la sueur et le chou,","Au milieu des bannières délavées,","Sous la grêle et les insultes,","Dans le grincement des tribunes en bois,","Par une chaleur à faire fondre un nain,","Au son des tambours et des estomacs vides,");
  COMPO_CHAPO[1].push(" {n} paires d'yeux ont suivi"," {n} supporters, écharpe au cou, ont vu");
  COMPO_CHAPO[2].push(" un {A} – {B} sans pitié."," le duel {A} – {B}, de la première à la dernière minute."," {A} – {B}, un match qui a laissé des traces."," un {A} – {B} plein de bosses.");
  /* les contextes ne retombent presque plus sur les vieilles phrases en deux morceaux */
})();
/* --- la buvette (analyse) et les comptes de la une : assemblés --- */
(()=>{
  /* les comptes de la une */
  GZV.formeL=["Forme de vos titulaires : {f}","Forme moyenne au coup d'envoi : {f}","Vos titulaires affichaient {f} de forme","Côté forme : {f}","La forme du jour : {f}","Forme des titulaires au coup d'envoi : {f}","Bulletin de forme de vos titulaires : {f}","Forme moyenne de l'équipe : {f}","Au coup d'envoi, la forme de vos titulaires : {f}","Vos titulaires étaient à {f} de forme"];
  GZV.gardeC=["Votre garde du corps {j} a protégé {v}.","{j} a joué les gardes du corps pour {v}, et bien joué.","{v} a pu compter sur son garde du corps, {j}.","Mission accomplie pour {j}, garde du corps de {v}.","{j} a servi de bouclier à {v}.","Personne n'a touché {v} sans passer par {j}, son garde du corps.","{j} veillait sur {v} : contrat rempli.","Le garde du corps {j} a pris les coups destinés à {v}.","{j} n'a pas quitté {v} d'une semelle, et {v} a fini entier."];
  GZV.visesC=["Vos ordres ont été suivis : {x} hors de combat.","Consigne exécutée : {x} hors de combat.","Votre cible ({x}) a fini à l'infirmerie.","Le contrat est rempli : {x} sur la touche.","Ordre du banc exécuté : {x} ne finira pas le match.","La liste du banc est cochée : {x} à l'infirmerie.","Vos joueurs ont fait ce qu'on leur a dit : {x} hors de combat."];
})();
/* --- les coulisses : interviews, courrier, bruits de taverne, chiffres, avant-match (tirés avec la mémoire de chaque lecteur) --- */
const GZ_ITW={
  v:[["Vous vous sentiez en forme ce soir ?","Comme un taureau au printemps. Un taureau un peu courbaturé, mais un taureau."],["Quel a été le tournant ?","Le moment où leur meilleur joueur a regardé la tribune au lieu du ballon. On ne lui a pas pardonné."],["La victoire était-elle facile ?","Rien n'est facile ici. Même ouvrir une chope demande de l'entraînement."],["Que vous a dit l'entraîneur après le match ?","Rien. Il a souri. Ça ne lui arrive jamais, alors on a eu un peu peur."],["Un mot sur le public ?","Il a chanté plus fort que d'habitude. J'ai même reconnu l'air, une fois."],["Vous dédiez cette victoire à quelqu'un ?","À mon forgeron. Il a refait mes crampons hier soir, et ils tiennent encore."],["Vous avez senti le match basculer ?","Oui, à la mi-temps : la soupe était chaude. Ça change tout, une soupe chaude."],["La clé de la rencontre ?","Courir plus qu'eux, cogner plus fort qu'eux, et râler moins qu'eux. Le dernier point était le plus dur."],["Vous attendiez-vous à un match si engagé ?","Engagé ? On s'est à peine touchés. Enfin, eux, on les a touchés."],["Un message pour le prochain adversaire ?","Qu'il dorme bien. Le plus longtemps possible. Surtout le jour du match."],["Où allez-vous ranger ces trois points ?","À côté des autres, dans l'armoire du vestiaire. Elle commence à fermer mal, c'est bon signe."],["Ça fait du bien de gagner ?","Ça fait du bien partout, sauf au genou gauche. Le genou gauche ne gagne jamais."],["La recette de ce soir ?","Deux tranches de pain, une de lard, et beaucoup de coups d'épaule."],["Vous avez douté à un moment ?","Une seconde. Puis j'ai vu la tête de leur entraîneur, et ça allait mieux."],["Qu'allez-vous dire à votre famille ?","Que j'ai gagné, et que la tache sur le maillot, c'est de la boue. C'est de la boue."]],
  n:[["Vous repartez avec un point. Ça vous va ?","À moitié, comme un repas sans dessert."],["Le nul est-il juste ?","Juste, oui. Agréable, non. La justice n'a jamais été très drôle."],["Qu'a-t-il manqué pour gagner ?","Un pas de plus, une passe de mieux, et un arbitre de moins."],["Vous avez cru à la victoire ?","Jusqu'à la dernière seconde. Puis la dernière seconde est passée."],["Comment jugez-vous votre match ?","Ni bon ni mauvais. Tiède, comme la bière de la buvette quand il pleut."],["Le point du nul vous suffit-il ?","Un point, c'est mieux que rien, et rien, on connaît déjà."],["Qui a été le meilleur sur le terrain ?","La boue. Elle a gagné tous ses duels."],["Un regret ?","Cette occasion à la fin. Je la revois encore, et elle rate encore."],["Le vestiaire est-il déçu ?","Le vestiaire est silencieux. Chez nous, c'est plutôt bon signe, sauf quand c'est mauvais."],["Que dire de l'adversaire ?","Coriace. Comme la viande du cuisinier."],["Vous signez pour ce point au match retour ?","Je ne signe rien. La dernière fois que j'ai signé, j'ai atterri dans cette équipe."]],
  d:[["Comment expliquer cette défaite ?","Ils ont marqué plus que nous. Je sais, c'est un peu court, mais c'est la vérité."],["Vous avez manqué de quoi ?","D'un peu de tout. Surtout de buts."],["Le moral est-il atteint ?","Il est par terre, mais on le relève. Comme nos joueurs."],["Un mot pour vos supporters ?","Merci d'être restés jusqu'au bout. Enfin, merci à ceux qui sont restés."],["L'adversaire était-il plus fort ?","Plus fort, plus rapide, plus méchant. À part ça, on était au niveau."],["Avez-vous un reproche à vous faire ?","Plusieurs. Le premier, c'est d'avoir mangé trois saucisses avant le match."],["Que retenir de ce match ?","Qu'il faut l'oublier vite. C'est déjà presque fait."],["La défaite est-elle méritée ?","On ne mérite jamais de perdre. Mais là, on a beaucoup travaillé pour."],["Allez-vous changer des choses ?","Mes crampons, déjà. Et peut-être ma façon de jouer, si le coach insiste."],["Comment va le vestiaire ?","Il sent la défaite et le cuir mouillé. Rien de nouveau."],["Le match retour sera-t-il différent ?","Il sera chez nous. Et chez nous, la soupe est meilleure."],["Avez-vous trouvé l'arbitre juste ?","Je ne parle pas des arbitres. Ma mère m'a appris à ne pas dire de gros mots."],["Que s'est-il passé en seconde période ?","Je cherche encore. Si vous trouvez, écrivez-moi."],["Vous avez eu froid ?","Froid, faim et des coups. Le dimanche classique, sans la victoire."],["Comment allez-vous rebondir ?","Comme d'habitude : en mangeant, en dormant et en râlant. Dans cet ordre."]],
  triple:[["Trois buts, ça change une vie ?","Ça change une soirée. La vie, on verra demain."],["Quel but préférez-vous ?","Le deuxième. Le premier était trop facile, le troisième trop fatigant."],["Vous saviez que vous alliez marquer trois fois ?","Ma grand-mère me l'avait prédit. Elle prédit ça à chaque match, elle devait bien tomber juste un jour."],["Qu'allez-vous faire du ballon ?","Le mettre sous mon oreiller, et dormir dessus, par précaution."]],
  expulse:[["Que s'est-il passé avant le rouge ?","On m'a parlé de travers. J'ai répondu de travers aussi, mais avec les coudes."],["Votre équipe vous en veut-elle ?","Ils ne m'ont pas encore parlé. Je prends ça pour un pardon."],["Allez-vous faire appel ?","Auprès de qui ? L'arbitre est aussi le juge, le greffier et le témoin."],["Ce carton est-il injuste ?","Il est mérité, mais injuste. Les deux, oui, c'est possible."]],
  touche:[["Avez-vous vu {victime} sortir ?","Oui. Je lui ai fait un petit signe. Pas de réponse : sommeil profond."],["Regrettez-vous ce choc ?","Je regrette surtout le bruit. Les chevaux ont eu peur."],["On dit que c'était prémédité. Vrai ?","Je cible le ballon. Parfois, il y a quelqu'un autour."]],
  remontada:[["Menés au score, qu'avez-vous ressenti ?","De la colère, puis de la faim. La faim nous a fait courir."],["Le déclic, c'était quand ?","Quand leur capitaine a souri. On n'aime pas qu'on nous sourie."],["Vous y croyiez encore ?","Moi non. Mais le coach oui, et c'est lui qui crie le plus fort."]],
  raclee:[["Que retenir d'une telle soirée ?","Que la soupe de l'auberge est bonne. C'est le seul bon souvenir."],["Votre équipe a-t-elle abandonné ?","Pas abandonné. Disons qu'on a laissé faire, poliment."],["Comment remonter le moral des troupes ?","Une tournée générale. Si le président paie, ça ira mieux."],["Le score est-il trop sévère ?","Il est exact, c'est ça le pire."]]};
const GZ_LET={v:["Je n'ai pas dormi de la nuit tellement j'étais content. Mon voisin non plus, à cause de moi.","Victoire ! J'ai repeint ma charrette aux couleurs du club. Mon âne refuse de la tirer.","Bravo à toute l'équipe, et surtout à {best}. Ma fille veut l'épouser, ma femme aussi.","Merci pour cette victoire. Je l'avais promise à ma grand-mère, elle a dansé sur la table.","On a gagné et j'ai tout vu, sauf le but : j'étais parti chercher des saucisses.","Une victoire comme ça, ça vaut bien trois semaines de boue sur mes bottes.","Je propose qu'on érige une statue de {best} sur la place. En bois, on n'est pas riches."],
  n:["Un nul, c'est comme une chope à moitié pleine. Ou à moitié vide. Je n'ai pas tranché.","J'ai crié pendant tout le match pour un point. Ma gorge exige le remboursement.","Personne n'a perdu, donc personne n'a gagné, donc j'ai perdu mon pari.","Un nul. Ma belle-mère dit que c'est la faute de l'arbitre. Pour une fois, je suis d'accord avec elle.","Match nul : je propose qu'on rejoue la fin, avec plus de buts et moins de boue."],
  d:["Je demande qu'on vende {flop} à un cirque. Au moins, on rirait.","Défaite. J'ai jeté mon chapeau sur le terrain. Quelqu'un l'a marqué. C'était notre seul but.","J'ai fait le voyage à pied pour voir ça. Le retour sera long.","Je ne critique jamais mon équipe. Je fais une exception aujourd'hui, en majuscules.","Encore perdu. Mon chien ne veut plus porter son petit maillot. Je le comprends.","Avec tout le respect que je dois à l'entraîneur, et il n'en reste plus beaucoup : changez quelque chose !","Mon grand-père a vu jouer ce club pendant soixante ans. Il n'a jamais vu ça. Il est content d'être sourd."],
  brutal:["Merci pour les coups. Mon fils a appris trois nouveaux mots en tribune.","La consigne brutale, c'est bien. Mais pensez aux guérisseurs, ils ont des familles."],
  prudent:["Prudents, prudents… À ce rythme, on va finir par serrer la main de l'arbitre.","J'ai payé pour voir du sang et j'ai vu des excuses. Rendez-moi mes navets."],
  haut:["En tête du classement : j'ai acheté un deuxième bonnet pour mes deux oreilles.","Premiers ! Je préviens tout le monde, même ceux qui ne demandent rien."],
  bas:["Derniers, mais vivants. C'est déjà quelque chose, dans cette ligue.","Tout en bas du classement : au moins, la vue sur les autres est imprenable."]};
const GZ_SIGN=["Maître Gourmelin, tavernier et philosophe","Une supportrice de la première heure, et de la dernière","Barnabé, vendeur de navets à la sauvette","Un troll de la tribune Ouest (il a dicté)","Les sœurs Croquemitaine, abonnées au troisième rang","Un ancien arbitre, sous un faux nom","Le cordonnier du stade, qui recoud les crampons","Un gobelin qui a appris l'alphabet tout seul","Dame Hortense, qui tricote pendant les matchs","Un supporter adverse, égaré dans la mauvaise tribune","Le sonneur de cloches du village","Un nain qui ne voit rien mais crie quand même","Un étudiant de l'académie de magie, recalé deux fois","La veuve Grosbec, qui n'a pas raté un match en quarante ans","Un elfe qui jure ne jamais venir au stade","Le palefrenier du club, qui en a vu d'autres","Un orque mélomane","Le boucher de la place, fidèle depuis toujours"];
const GZ_BR={
  star:["On murmure que {s} ({c}) aurait été vu{e} à la terrasse d'une auberge avec un recruteur. Ou avec sa cousine. Les témoins ne sont pas d'accord.","{s} ({c}) aurait refusé une offre mirifique : trois cochons et un moulin. Son agent est inconsolable.","On aurait vu {s} ({c}) s'entraîner seul{e} à l'aube. Ou rentrer de la taverne. L'heure est la même.","{s} ({c}) réclamerait une augmentation, payable en tourtes.","Un club rival aurait envoyé des fleurs à {s} ({c}). Avec un contrat caché dans le bouquet.",
    "{s} ({c}) se serait fait tailler une statue en beurre par un admirateur. Elle a fondu au premier soleil.","On dit que {s} ({c}) dort avec son casque, au cas où.","{s} ({c}) aurait été aperçu{e} au marché, en train de négocier trois choux pendant une heure.","La rumeur prête à {s} ({c}) un régime secret à base de lard et de racines amères.","{s} ({c}) aurait signé un autographe sur le crâne d'un supporter. Le supporter ne se lave plus.","On raconte que {s} ({c}) s'entraîne en courant derrière les poules du voisin. Les poules gagnent encore.","{s} ({c}) aurait demandé que son nom soit écrit en plus gros sur le tableau. La ligue étudie la question.","Un barde jure que {s} ({c}) lui a commandé une chanson. Douze couplets, tous sur {s}.","{s} ({c}) aurait été vu{e} chez le rebouteux, pour un genou, ou pour une potion. Le rebouteux reste muet."],
  lant:["Chez {c}, le président aurait offert un nouveau balai à l'entraîneur. Dans le milieu, on appelle ça un avertissement.","À {c}, l'entraîneur aurait demandé une bougie de plus pour son bureau. Il y passe ses nuits.","Le président {dc} aurait consulté une diseuse de bonne aventure. Elle a refusé de lire la suite.","On aurait vu l'entraîneur {dc} lire les petites annonces. Rubrique « emplois ».",
    "Le vestiaire {dc} aurait fait venir un sorcier pour chasser le mauvais œil. Il est reparti avec les ballons.","On raconte qu'à {c}, on s'entraîne désormais la nuit, pour que personne ne voie.","Le président {dc} aurait promis une chèvre par victoire. Les chèvres dorment tranquilles.","À {c}, le cuisinier aurait été remplacé. Le nouveau a été vu en train de pleurer dans la soupe.","Un supporter {dc} aurait rendu son abonnement. Puis il l'a racheté, par habitude.","On dit que l'entraîneur {dc} a caché le tableau du classement dans le vestiaire. Derrière une armoire."],
  tete:["{c} aurait commandé ses médailles avant la fin de la saison. Le forgeron confirme, et propose une remise pour le deuxième.","Le président {dc} aurait déjà réservé la taverne pour la fête du titre. Le tavernier demande un acompte.","On dit que {c} a fait agrandir l'armoire à trophées. Elle était vide, mais quand même.","Un barde composerait déjà la chanson du titre {dc}. Il lui manque juste la fin.",
    "Le capitaine {dc} aurait été vu en train d'essayer une couronne chez l'orfèvre. Pour voir.","On raconte que {c} refuse désormais de jouer les mardis, par superstition.","Le président {dc} aurait fait graver son nom sur le trophée. Au crayon, au cas où.","Un peintre aurait été engagé pour le portrait officiel {dc}. Il attend la fin de la saison pour finir les sourires.","Chez {c}, on aurait déjà goûté le vin de la fête du titre. Il manque encore le titre.","On dit que les joueurs {dc} ne se lavent plus, pour ne pas laver la chance."],
  gen:["Un célèbre alchimiste prétend avoir inventé une potion qui rend la balle plus facile à attraper. Il l'a bue. Il cherche maintenant ses mains.","Les marchands de chopes annoncent une hausse des prix. Le public annonce une hausse des jets de chopes.","Un ancien arbitre publie ses mémoires. Le livre est vendu avec une bourse vide, pour l'authenticité.","La ligue envisagerait d'interdire les catapultes en tribune. Les supporters orques ont déjà lancé une pétition, et une pierre.","Un barde prépare une ballade sur la saison en cours. Il attend de savoir qui meurt pour finir le troisième couplet.","Le comité des arbitres se réunira la semaine prochaine. À huis clos, et avec une escorte.","On aurait aperçu un troll rôder autour des terrains d'entraînement. Personne n'a osé lui demander s'il cherchait un club.",
    "Le fabricant de ballons de la ligue aurait changé de cuir. Les nains jurent que le nouveau sent le lapin.","Une sorcière de la vallée vendrait des porte-bonheur à tous les clubs. Ils ne marchent que sur les autres.","La ligue songerait à agrandir les tribunes. Le charpentier demande d'abord qu'on lui paie les anciennes.","On raconte qu'un dragon a survolé le stade pendant l'entraînement. Le gardien jure que c'était un gros corbeau.","Un marchand ambulant vend des « reliques de champions ». Ce sont des chaussettes.","Le guérisseur de la ligue aurait commandé dix civières neuves. Il sait des choses.","On dit qu'un club cherche un mage pour souffler sur le ballon. Le règlement ne dit rien contre.","La taverne du Gourdin Fêlé aurait inventé une bière qui rend invincible. Pendant dix minutes, puis on dort.","Les corbeaux du stade auraient été dressés par un club rival. Personne ne sait lequel, les corbeaux non plus.","Un vieux joueur à la retraite réclame qu'on lui rende son genou, laissé sur le terrain en saison 1.","Le tailleur de la ligue annonce de nouveaux maillots, garantis sans trous pendant trois matchs."]};
const GZ_CHIFFRES={
  serieV:["Les bookmakers commencent à transpirer.","On commence à tailler des statues.","Le président a fait repeindre le blason.","Plus personne ne veut parier contre eux.","La buvette a doublé ses commandes de mousse.","Le forgeron du club a commandé du métal pour les médailles.","Les supporters ne dorment plus, ils chantent.","Même les corbeaux du stade paradent.","On parle d'eux jusqu'aux villages voisins.","Les adversaires commencent à trouver des excuses avant les matchs."],
  invaincu:["Quelqu'un a pensé à remercier le cordonnier ?","Les supporters n'osent plus changer de chaussettes.","Le capitaine refuse de se couper la barbe tant que ça dure.","On touche du bois, beaucoup de bois.","Le vestiaire a interdit qu'on prononce le mot « défaite ».","L'entraîneur porte le même manteau depuis le début. Il commence à sentir.","Un supporter a tatoué la série sur son bras, avec de la place pour la suite.","Personne n'ose déplacer le banc du vestiaire, par superstition."],
  disette:["Les supporters ont ressorti les cierges.","On murmure qu'un sorcier a jeté un sort sur les poteaux.","Le président a fait venir un rebouteux. Pour l'équipe entière.","La buvette propose désormais une tisane « courage ».","Même le chat du stade ne regarde plus les matchs.","Le vestiaire a essayé de changer de couleur de lacets, sans résultat.","On a vu l'entraîneur prier devant le tableau d'affichage.","Les supporters ont lancé une collecte pour acheter de la chance.","Le capitaine a juré de ne plus manger de lard avant la prochaine victoire. Il a faim."],
  serieD:["Au vestiaire, on ne parle plus, on soupire.","L'entraîneur dort au stade, pour réfléchir. Ou pour ne pas rentrer.","Les supporters ont changé de chant : c'est maintenant une complainte.","On a retrouvé le capitaine en train de parler aux poteaux.","Le président a interdit qu'on lise la gazette au vestiaire.","Les joueurs arrivent au stade par la porte de derrière.","On a vu un supporter rendre son écharpe en pleurant."],
  bless:["Le syndicat des brancardiers demande une prime.","Le guérisseur a dû emprunter des bandages au marchand de saucisses.","On manque de civières : certains sont partis en brouette.","L'infirmerie affiche complet.","Le rebouteux a annulé ses vacances.","On a dû réquisitionner la charrette du boulanger.","Le stock d'attelles de la ligue est épuisé.","Les brancardiers ont fini le match à genoux, eux aussi."],
  public:["dont trois qui regardaient vraiment le match.","sans compter le chien qui a traversé le terrain en seconde mi-temps.","et pas un seul siège en état de marche à la fin.","pour une recette engloutie en tourtes à la buvette.","dont une bonne moitié venue pour la buvette.","et autant de chopes renversées.","dont un barde qui n'a pas arrêté de chanter faux.","et quelques chèvres, qu'on n'a pas fait payer.","dont plusieurs ont dormi debout.","et une fanfare qui jouait un autre match.","dont un nain qui n'a rien vu de la journée.","et une grand-mère qui a sifflé l'arbitre du début à la fin."],
  pop:["On a vu des enfants se faire tatouer le blason.","Les tribunes chantent encore le lendemain matin.","Un supporter a renommé son cochon en l'honneur du capitaine.","Les billets se revendent au prix d'une vache.","Le village a repeint ses volets aux couleurs du club.","Même le curé a porté l'écharpe à la messe.","On fait la queue dès l'aube pour entrer au stade."]};
const GZ_ALLER={perdu:["Ils s'en souviennent, vous aussi.","Une revanche à prendre.","Vous avez encore la défaite en travers de la gorge.","L'heure de la revanche a sonné.","Le vestiaire n'a pas oublié.","Une dette à régler, avec les intérêts.","La rancune a eu le temps de mûrir.","On a gardé le score punaisé au vestiaire.","Il y a des comptes à rendre."],
  gagne:["Ils voudront se venger.","Ils n'ont pas digéré.","Attention, ils ont la rancune tenace.","Ils viendront avec des idées noires.","Méfiance : ils ont dû réviser leurs leçons.","Ils ont eu tout le temps de ruminer.","Ils ont promis de vous rendre la monnaie.","Leur entraîneur a, dit-on, encadré le score pour ne pas l'oublier."]};
const GZ_ENVEUT=["Attention : {a} en veut {b}.","{a} en veut toujours {b} : ça risque de chauffer.","Rancune tenace : {a} en veut {b}.","Gare aux coups bas : {a} en veut {b}.","Dans le vestiaire d'en face, {a} en veut encore {b}.","Ça couve : {a} en veut {b}, et pas qu'un peu.","Une vieille histoire : {a} en veut {b}.","{a} en veut {b}, et compte bien le faire savoir.","Le compte n'est pas soldé : {a} en veut {b}."];
const GZ_HORO_R={humain:["Humains : Jupiter vous conseille d'écouter votre entraîneur. Jupiter ne l'a jamais rencontré.","Humains : votre ambition grandit. Votre tour de taille aussi.","Humains : un ami de longue date vous trahira. C'est votre genou.","Humains : semaine idéale pour un nouveau départ. Ou pour un vieux plaquage.","Humains : la fortune frappe à votre porte. Ouvrez, c'est peut-être l'huissier.","Humains : les astres vous voient briller. Surtout votre crâne, sous la pluie."],
  orque:["Orques : Mars est rouge, comme vous aimez. Fêtez ça en cassant quelque chose.","Orques : un rival vous provoque. Vous savez quoi faire, et vous le ferez deux fois.","Orques : réfléchir n'est pas interdit cette semaine. Mais rien ne vous y oblige.","Orques : une chope vous attend. Puis une autre. Puis une bagarre.","Orques : la lune conseille la douceur. Mangez-la.","Orques : votre force est grande, votre patience minuscule. Rien de neuf."],
  nain:["Nains : un filon d'or croisera votre route. Il appartient à quelqu'un d'autre.","Nains : votre barbe pousse, votre rancune aussi.","Nains : un elfe vous adressera la parole. Respirez profondément.","Nains : semaine idéale pour creuser. Pas le score, de préférence.","Nains : la bière sera bonne. C'est déjà une victoire.","Nains : vos jambes sont courtes, mais votre mémoire est longue. Servez-vous-en."],
  elfe:["Elfes : votre grâce fera des jaloux. Surtout parmi les orques.","Elfes : un brin d'herbe vous fera trébucher. Accusez le vent.","Elfes : les étoiles chantent pour vous. Faux, mais avec cœur.","Elfes : la boue vous guette. Vous l'éviterez, puis elle vous retrouvera.","Elfes : semaine favorable aux passes longues et aux poèmes courts.","Elfes : un nain vous complimentera. Méfiez-vous."],
  elfenoir:["Elfes noirs : un complot réussira. Le vôtre ou un autre, à vous de voir.","Elfes noirs : la nuit vous protège. Le jour, mettez un chapeau.","Elfes noirs : votre poignard est aiguisé, votre humour aussi.","Elfes noirs : un sourire vous trahira. Ne souriez pas.","Elfes noirs : semaine idéale pour les coups fourrés et les tartes aux mûres.","Elfes noirs : un ennemi d'hier sera votre allié de demain. Pas longtemps."],
  gobelin:["Gobelins : une poche pleine vous attend. Elle est sur quelqu'un d'autre.","Gobelins : la chance vous sourit. Vous lui volez son sourire.","Gobelins : semaine idéale pour courir vite. Surtout après.","Gobelins : un piège fonctionnera enfin. Sur vous, hélas.","Gobelins : votre plan est brillant. Ne l'expliquez à personne.","Gobelins : un trésor caché ? C'est votre propre cachette, oubliée."],
  halfelin:["Halfelins : un deuxième petit-déjeuner vous portera chance.","Halfelins : un géant vous marchera dessus. Pardonnez-lui, il ne vous a pas vu.","Halfelins : semaine propice aux tartes et aux esquives.","Halfelins : votre ruse vaut mieux que vos jambes. Utilisez la première.","Halfelins : un pique-nique se profile. Prévoyez trois paniers.","Halfelins : la chance est dans votre poche. Avec les miettes."]};
const GZ_DESSIN={v:["On y voit l'entraîneur {de} porté en triomphe, puis lâché dans la boue. Légende : « Il fallait bien que quelqu'un reste propre. »","Une tribune entière fait la vague, sauf un nain qui ne voit rien. Légende : « Il a quand même applaudi. »","Le président {de} compte la recette de la buvette en souriant. Légende : « La victoire, ça donne soif. »","{best} signe des autographes sur des navets. Légende : « On fait avec ce qu'on a. »","Un supporter {de} serre la main de l'arbitre. Légende : « Une fois n'est pas coutume. »"],
  d:["L'entraîneur {de} cache sa tête dans un seau. Légende : « Je réfléchis. »","Les joueurs {de} rentrent au vestiaire en file indienne, tête basse. Légende : « La procession du dimanche. »","Un supporter {de} essore son écharpe trempée de larmes. Légende : « Ça repousse, l'espoir. »","Le tableau d'affichage tombe en panne pile sur le score. Légende : « Même lui a honte. »","Le capitaine {de} demande son chemin vers l'en-but adverse. Légende : « Il l'a cherché tout le match. »"],
  n:["Deux supporters se disputent un point sur une balance. Légende : « Chacun sa moitié. »","L'arbitre coupe le ballon en deux d'un coup de hache. Légende : « Partage équitable. »","Le marqueur officiel dort sur son tableau. Légende : « Rien à écrire de plus. »","Deux entraîneurs se tournent le dos, bras croisés. Légende : « Match nul, bouderie égale. »"]};
/* --- la chronique de Gaspard, le courrier des lecteurs, l'horoscope --- */
(()=>{const P=(arr,L)=>L.forEach(t=>{if(!arr.includes(t))arr.push(t)});
  P(GASPARD_COEUR.v,['{s} pour {moi} : j\'ai vu des victoires plus belles, mais jamais plus utiles que celle-là.','victoire {s} de {moi} : le genre de match qui réchauffe un vieux cœur et refroidit une chope.','victoire {s} pour {moi}, et je retrouve enfin le sourire, même sans dents.','{s} pour {moi} : on a gagné à la sueur, comme on gagnait jadis.','succès {s} contre {eux} : c\'était laborieux, mais le laborieux paie aussi les tournées.','{s}, et les points sont pour {moi} : mes voisins de tribune m\'ont embrassé, je porte plainte.','{s} pour {moi} : je n\'avais pas crié aussi fort depuis la grève des brasseurs.','{s} pour {moi} : une victoire comme je les aime, avec de la boue jusqu\'aux oreilles.','succès {s} pour {moi} : ce n\'était pas du grand art, c\'était de l\'artisanat, et du bon.']);
  P(GASPARD_COEUR.v_large,['{s} : on a joué comme une meute affamée devant un troupeau perdu.','{s} : une correction pareille, je la raconterai à mes petits-enfants, en ajoutant deux buts.','{s} : les uns sont repartis en charrette, les autres en chantant.','{s}, une boucherie joyeuse : il n\'est resté que des miettes en face.','{s} : un score qui restera dans les annales, et dans les genoux de l\'adversaire.']);
  P(GASPARD_COEUR.n,['{s} entre {moi} et {eux} : deux heures de boue pour un point chacun, la vie est mal faite.','nul {s} : j\'ai dormi un peu, je n\'ai rien raté, ou si peu.','{s}, et personne ne rentre content : c\'est la justice des chiffres ronds.','match nul {s} : on s\'est rendu les coups, pas les points.','{moi} et {eux} se quittent sur un {s} : ni vainqueur, ni panache, ni regret.','{s} : un nul qui sent le chou réchauffé.','partage {s} : chacun ses bleus, chacun son point, et chacun chez soi.','{s} : un nul sans saveur. J\'ai mis du sel, ça n\'a rien changé.']);
  P(GASPARD_COEUR.d,['{s} pour {eux}, et chez {moi}, on a joué avec le frein à main serré.','défaite {s} pour {moi} : j\'ai connu des enterrements plus gais.','défaite {s} de {moi} : il faudra plus que des prières pour remonter.','{s} pour {eux}, et chez {moi}, on a regardé passer le train.','{s} pour {eux}, et je m\'en vais noyer ma colère dans une soupe aux pois.','{s} pour {eux}, et chez {moi}, on a couru, mais dans tous les sens.','défaite {s}, et chez {moi}, on avait laissé ses idées au vestiaire, et ses jambes à la taverne.','défaite {s} : je n\'ai rien à dire, et je vais le dire longtemps.','{s} pour {eux} : le genre de défaite qu\'on rumine jusqu\'au mardi.']);
  P(GASPARD_COEUR.d_large,['{s} : j\'ai vu des moutons mieux défendre leur pré.','{s} : une gifle pareille, on la sent encore la semaine suivante.','{s} : on est rentré par la petite porte, celle des cuisines.','{s} : chez {moi}, il faudra recompter les joueurs, et les dents.','{s} : une humiliation. Même le vendeur de soupe a eu pitié.']);
  P(GASPARD_DETAIL.heros,['Chapeau à {h} : on dirait qu\'on lui a mis du feu dans les bottes.','{h} a tout donné, et même un peu plus.','Je réclame une chope pour {h}, et une deuxième pour moi, pour avoir tout vu.','Si {h} continue comme ça, je vais devoir apprendre à écrire son nom sans faute.','{h} a joué comme un vieux de la vieille, sans les rhumatismes.','Mention spéciale à {h}, qui a couru pour trois et cogné pour quatre.','{h} : retenez ce nom, moi je l\'ai déjà gravé sur ma canne.']);
  P(GASPARD_DETAIL.casse,['Avec {c} à l\'infirmerie, le guérisseur va pouvoir s\'acheter un deuxième âne.','{c} sur civière : je dédie ma chope de ce soir à l\'infirmier.','{c} évacué{x} : un match sans civière, ce n\'est plus un match, mais là, c\'était trop.','{c} au tapis : on parlera longtemps de ce choc à la buvette.','Pour {c}, c\'est l\'infirmerie : je reconnais là la grande tradition de notre ligue.','{c} parti{x} se faire recoudre : le fil coûte cher, cette saison.','{c} à l\'infirmerie : de mon temps, on rentrait à pied, avec la jambe sous le bras.','{c} sorti{x} sur civière : les brancardiers mériteraient une prime de match.','Et {c} sur le flanc : la ligue devrait vendre des abonnements à l\'infirmerie.','{c} sur civière : le rebouteux a souri, c\'est mauvais signe.','{c} au repos forcé : envoyez des fruits, pas des conseils.']);
  P(GASPARD_DETAIL.calme,['Pas une civière, pas un drame : je me suis presque ennuyé, et j\'en ai honte.','Tout le monde est rentré entier : le rebouteux a fait ses comptes en grognant.','Pas de blessé : les brancardiers ont joué aux dés tout l\'après-midi.','Un match sans blessé, c\'est comme une soupe sans lard. Ça nourrit, mais quand même.','Aucun joueur sur le flanc : la jeunesse ne sait plus plaquer.']);
  GASPARD_FIN[2]='Je ne dis pas ça pour rien, enfin presque.';
  P(GASPARD_FIN,['Je vais maintenant me coucher, il est presque huit heures.','La suite au prochain numéro, si mon cœur tient.','Que les jeunes en prennent de la graine, et les vieux, une chope.','Sur ce, ma soupe refroidit.','C\'est tout, et c\'est déjà beaucoup pour mon encrier.','Je signe ici, en bas, là où l\'encre a coulé.','Allez, je retourne compter mes dents. Il en manque une.','Et si quelqu\'un n\'est pas d\'accord, qu\'il vienne me le dire en face, côté oreille droite.','Je l\'écris, donc c\'est gravé. Ou presque.','Bonne nuit aux braves, et bon courage aux autres.','Je retourne à ma tribune, ma place est chaude encore.','Voilà, j\'ai fini ; la plume me tremble, pas l\'avis.','On en reparlera, entre deux chopes et trois rancunes.','Et maintenant, qu\'on m\'apporte ma pipe.','Je pose ma plume ; elle a assez souffert pour aujourd\'hui.']);
  P(GASPARD_DEBUT,['À mon âge, on n\'a plus le temps de mentir : ','Laissez-moi vous raconter, avant que j\'oublie : ','Mon médecin m\'interdit de m\'énerver, alors je l\'écris : ','Le vieux Gaspard a vu, le vieux Gaspard raconte : ','Je vous le dis comme je le pense, et je pense fort : ']);
  P(COURRIER.victoire,['Gagné ! J\'ai offert une tournée à toute la rue. La rue m\'en doit une maintenant.','Une victoire, enfin. J\'avais fini par croire que c\'était une légende.','Bravo à {Moi} ! J\'ai embrassé ma belle-mère. Ça vous donne une idée de ma joie.','On a battu {Eux}. Je l\'ai crié si fort que les vaches du voisin ont donné du beurre.','Victoire ! Mon chat a eu droit à du lard. Il ne sait pas pourquoi, mais il approuve.','Gagner contre {Eux}, c\'est mon cadeau d\'anniversaire. Mon anniversaire est en juin, mais je le prends quand même.','Quelle joie ! J\'ai dansé avec un inconnu sur la place. Il dansait mal, mais il était content aussi.','Victoire de {Moi} : je réclame que ce jour devienne férié. Au moins dans mon village.','J\'ai pleuré de bonheur. Puis j\'ai pleuré parce que la buvette fermait. Belle journée quand même.','{Moi} gagne, et je retrouve l\'appétit. Ma femme me demande de le reperdre un peu.']);
  P(COURRIER.defaite,['Perdu. J\'ai brûlé mon écharpe. Puis j\'ai eu froid. Puis j\'en ai racheté une.','Encore une défaite. Je ne lis plus la gazette en famille, les enfants posent des questions.','Perdre contre {Eux} ? Je ne m\'en remettrai pas avant jeudi.','J\'ai assisté à la défaite. Je demande qu\'on m\'efface la mémoire, comme au village d\'en face.','Défaite. Mon âne a refusé de me ramener du stade. Même lui a honte.','Je n\'en veux à personne. Si, à tout le monde, mais surtout au poteau gauche.','Encore perdu : je propose qu\'on remplace le ballon par quelque chose qui nous aime.','Défaite contre {Eux}. J\'ai mangé mon chapeau, il était en feutre, je ne conseille pas.','Je supporte {Moi} depuis trente ans. Aujourd\'hui, j\'ai supporté, au sens propre.','Perdu. J\'exige des excuses écrites. Lisibles, de préférence.']);
  P(COURRIER.nul,['Match nul. J\'ai mangé la moitié de ma tourte, par solidarité.','Un nul : j\'ai applaudi une fois sur deux, pour être juste.','Ni gagné ni perdu : je reste assis, en attendant de savoir quoi penser.','Un point. Mon voisin dit que c\'est bien. Mon voisin trouve tout bien, il est suspect.','Nul. J\'ai parié une chèvre sur la victoire. La chèvre est contente, moi moins.','Un nul, et un mal de dos à force de me lever pour rien.','Match nul : je propose qu\'on tire au sort le vainqueur, avec la chèvre de l\'intendant.']);
  P(COURRIER.blessure,['{b} sur civière : j\'ai tricoté une écharpe pour son bandage.','Courage à {b} ! Ma grand-mère propose son onguent à la graisse d\'oie. Il guérit tout, sauf l\'odeur.','J\'ai vu {b} tomber, et j\'ai senti mon genou craquer par solidarité.','{b} blessé : je demande une minute de silence. Puis une minute de cris, pour le coupable.','Pour {b} : reviens vite, la tribune Est n\'est pas la même sans toi.']);
  P(COURRIER.premier,['Premiers ! J\'ai sonné les cloches de l\'église. Le curé est moins content que moi.','En tête ! Je garde la page du classement sous mon oreiller.','Premiers du classement : j\'ai osé le dire à mon beau-frère, qui supporte un autre club. Il ne me parle plus. Parfait.']);
  P(COURRIER.dernier,['Derniers, mais fidèles. Comme mon chien, qui lui non plus ne gagne jamais rien.','Lanterne rouge : au moins, on sait où se trouver dans le tableau.','Derniers du classement. Je l\'ai annoncé à mes poules, elles ont continué à pondre. Exemple à suivre.']);
  P(COURRIER.recrue,['{r} a l\'air solide. On verra au premier plaquage.','Bienvenue à {r}, qui a déjà plus de supporters que de matchs joués.','Ce {r} me plaît : il a la tête de quelqu\'un qui ne s\'excuse jamais.']);
  P(COURRIER_REP,['La rédaction : votre remarque a été transmise au vestiaire, qui l\'a utilisée pour allumer le feu.','La rédaction : nous publions, mais nous ne cautionnons pas.','La rédaction : nous en avons parlé en conférence. Puis nous sommes allés manger.','La rédaction : merci pour votre fidélité, et pour vos fautes d\'orthographe, qui nous rendent plus humbles.','La rédaction : réponse la semaine prochaine, si le pigeon revient.','La rédaction : vous n\'êtes pas le seul à le penser. Vous êtes le seul à l\'écrire.','La rédaction : nous avons lu votre lettre trois fois. Elle n\'est pas devenue plus claire.','La rédaction : bien reçu. Le chien de l\'imprimeur a mangé la suite.']);
  P(HOROSCOPE,['Une porte s\'ouvre. Fermez-la, il y a du vent.','Votre ennemi juré pense à vous. Pensez à autre chose.','Les astres vous déconseillent les paris. Ils ont vu vos derniers.','Un bon repas vous attend avant le match. Un mauvais vous attend après.','Votre poignée de main fera mal. Évitez l\'arbitre.','La pleine lune rend les cogneurs nerveux. Et les autres jours aussi.','Vous gagnerez un pari stupide. Perdez le suivant, par élégance.','Un nuage vous suivra toute la journée. C\'est votre réputation.','Saturne vous trouve en forme. Saturne ne vous a pas vu courir.','Vos rêves sont prophétiques. Arrêtez de rêver de défaites.','Une vieille connaissance réapparaît. Elle vous doit trois navets.','Bonne semaine pour le jeu de jambes. Mauvaise pour le jeu de mains.','Évitez les ponts, les promesses et les passes en travers.','Vous recevrez un compliment sincère. Ne le croyez pas.','Le vent du nord apporte du changement. Et des rhumes.','Les étoiles vous suggèrent un nouveau lacet. Les étoiles ont vu l\'ancien.','Votre courage impressionnera. Votre précision, moins.','Une cloche sonne au loin. Ce n\'est pas pour vous, rassurez-vous.','Un corbeau se posera sur votre épaule. C\'est bon signe chez les elfes noirs.','Votre jour de chance est mardi. Le match est samedi.','Les astres annoncent une passe décisive. Ils n\'ont pas précisé pour quelle équipe.','Une dispute éclatera au sujet d\'une tourte. Gardez la plus grosse part.','Votre étoile est voilée. Soufflez dessus.','Vous vous ferez un ami dans la mêlée. Il vous mordra quand même.','Prudence avec les chiens errants et les arrières droits.','Votre intuition vous trompera une fois. Une seule, mais au mauvais moment.','La journée sera longue. Le match, plus encore.','Un plat épicé vous donnera des ailes. Puis des regrets.','Le destin vous tend la main. Méfiez-vous, il a un gourdin dans l\'autre.','Vous trouverez une pièce dans la boue. Puis la boue la reprendra.','Évitez les miroirs ce matin. Après le match, aussi.','Votre réputation vous précède. Elle court plus vite que vous.','La fortune vous attend au coin de la tribune. Avec un huissier.','Un sorcier vous lancera un regard. Rien d\'autre, heureusement.','Mangez léger. Plaquez lourd.','Les astres vous trouvent bavard. Les arbitres aussi.']);
})();
/* --- les titres, les résumés des autres matchs, les feuilletons, le carnet --- */
(()=>{const P=(arr,L)=>{if(arr)L.forEach(t=>{if(!arr.includes(t))arr.push(t)})};
  TITRES_COMPO.remontada=[["{W} revient de loin","{W} renverse la vapeur","Mené, {W} retourne la table","{W} sort du tombeau","Le grand retournement {dW}","{W} refuse de mourir","{W} remonte la pente","Remontée fantastique {dW}","{W} ressuscite"],[" face {aL}"," contre {L}",", {L} en reste bouche bée",", {L} ne comprend plus rien"," : {L} s'effondre",""]];
  TITRES_COMPO.surprise=[["Séisme : {W} fait tomber {L}","Le petit poucet {W} terrasse {L}","{W} renverse la hiérarchie","Coup de tonnerre {dW}","{W} crée la surprise","L'exploit {dW}","{L} trébuche sur {W}","{W} déjoue les pronostics"],[""," devant une tribune médusée",", les parieurs en pleurs",", et personne ne l'avait vu venir"]];
  TITRES_COMPO.tardif=[["{W} arrache tout au bout du temps","Le but de la dernière chance pour {W}","{W} gagne sur le gong","{W} s'impose au bout du suspense","{W} frappe au dernier moment","{W} y a cru jusqu'au bout","Le coup de grâce tardif {dW}"],[" face {aL}"," contre {L}",", {L} assommé",""]];
  TITRES_COMPO.tripleNul=[["Triplé de {j}, mais pas de victoire","{j} marque trois fois pour un match nul","Trois buts de {j} pour rien","{j} triple la mise, le score reste égal","Un triplé de {j} ne suffit pas"],["",", {s} au final"]];
  P(TITRES_COMPO.m2&&TITRES_COMPO.m2[0],["{W} prend le meilleur","{W} s'impose avec autorité","Succès net {dW}","{W} fait respecter la hiérarchie","{W} ne tremble pas","Victoire sans bavure {dW}","{W} met les choses au clair"]);
  P(TITRES_COMPO.m1&&TITRES_COMPO.m1[0],["{W} s'en sort de justesse","{W} gagne au forceps","{W} arrache la victoire","{W} passe par le chas d'une aiguille"]);
  P(TITRES_COMPO.m3&&TITRES_COMPO.m3[0],["{W} écrase tout","Fessée magistrale {dW}","{W} ne laisse que des miettes","Rouleau compresseur {dW}"]);
  P(TITRES.remontada,["{W} revient de l'enfer face {aL}","Le grand retournement {dW}","Mené, {W} renverse tout","Personne n'y croyait, sauf {W}","{W} ressuscite et renverse {L}","{L} se fait remonter par {W}","{W} sort du tombeau face {aL}"]);
  P(TITRES.surprise,["{W} crée la sensation face {aL}","L'outsider {W} fait tomber {L}","{L} piégé par {W}"]);
  P(TITRES.tripleNul,["Trois buts de {j}, et pourtant le nul","{j} en met trois, le tableau reste égal"]);
  /* les résumés des autres matchs */
  P(GZV.rremo,["{c} a retourné la situation après la pause.","{c} a renversé un match mal embarqué.","{c} a remonté son retard à la force des bras.","{c} a refusé la défaite et l'a rendue à l'envoyeur.","{c} a tout repris, but après but.","{c} a fait mentir le tableau d'affichage.","{c} a ressorti la tête de l'eau, puis tout le reste.","{c} a renversé la table au bon moment.","{c} a transformé une défaite annoncée en victoire."]);
  P(GZV.rtriple,["{j} a planté trois buts.","Trois fois {j} au tableau.","{j} a mis le feu : triplé.","Coup du chapeau pour {j}.","{j} a signé un triplé de patron.","Triplé maison pour {j}.","{j} a régalé avec trois buts.","Trois buts de {j}, et la tribune en redemande."]);
  P(GZV.rbutSerre,["Un seul but d'écart, et il porte la signature de {j}.","Tout s'est décidé sur un but de {j}.","{j} a fait pencher la balance d'un rien.","Le match s'est joué à un cheveu, coupé par {j}."]);
  P(GZV.rbutLarge,["{w} a écrasé la concurrence ; {j} a mis le dernier.","{w} s'est promené, {j} a conclu la balade.","Large victoire de {w}, et {j} a fermé la marque.","{w} a déroulé jusqu'au bout ; dernier but signé {j}."]);
  P(GZV.rbutNul,["Chacun son point ; {j} a eu le dernier mot.","Match nul, et le dernier but est pour {j}.","Les deux équipes se quittent à égalité, {j} a marqué le dernier."]);
  P(GZV.rgrave,["{v} a quitté le terrain pour longtemps.","{v} est parti à l'infirmerie, pour un bail.","Grosse blessure pour {v}.","{v} va devoir s'armer de patience à l'infirmerie."]);
  /* la une en bref : l'infirmerie */
  P(GZ_COUP_OK2,["Pas de nouvelle civière chez vous. Mais l'infirmerie garde ses pensionnaires : {N}.","Aucun blessé de plus. Toujours à l'infirmerie : {N}.","Rien de neuf à l'infirmerie, où l'on attend toujours {N}.","Pas de casse supplémentaire ; l'infirmerie héberge toujours {N}.","Personne de plus à soigner. Encore à l'infirmerie : {N}.","Bonne nouvelle, pas de nouveau blessé ; moins bonne, {N} toujours sur le flanc."]);
  P(GZ_COUP_OK,["Aucune civière pour vous ce soir.","Vos joueurs rentrent au complet.","Pas une égratignure dans vos rangs, ou si peu.","L'infirmier a pu rentrer tôt chez lui.","Tout le monde est debout chez vous, même ceux qui ne le méritaient pas."]);
  /* les feuilletons et rivalités */
  P(RC_RIV.tue,["{f} ({X}) a pris la vie de {v} ({V}) : le prochain match entre eux sera un règlement de comptes.","{aV}, on a cloué le maillot de {v} au mur du vestiaire, à côté du nom de {f} ({X}).","Deuil {dV} : {v} a succombé aux coups de {f} ({X}), et la rancune a pris racine."]);
  P(RC_RIV.vedette,["{f} ({X}) a mis {v}, la vedette {dV}, sur le flanc ; son nom est déjà gravé sur la liste noire du club.","La vedette {dV}, {v}, est à l'infirmerie par la faute de {f} ({X}) : on prépare la réponse.","{aV}, on n'a pas digéré le coup de {f} ({X}) sur {v} : rendez-vous au prochain match.","{f} ({X}) a blessé {v}, et toute la tribune {dV} a juré de s'en souvenir.","Un nom circule dans le vestiaire {dV} : celui de {f} ({X}), qui a envoyé {v} à l'infirmerie.","{v} ({V}) a plié sous les coups de {f} ({X}), et la vengeance se prépare à feu doux."]);
  P(RC_RIV.deux,["{X} [a|ont@X] encore battu {V} ({s}) : deux fois, c'est une habitude, et les habitudes, chez {V}, on les déteste.","{aV}, on a commencé à tenir les comptes après une deuxième défaite contre {X} ({s})."]);
  P(RC_RIV.serre,["Battu d'un rien par {X} ({s}){det}, {V} [rumine|ruminent@V] déjà la suite.","{aV}, on n'a pas avalé ce but d'écart ({s}){det}."]);
  /* le carnet des records, les surnoms */
  P(GZ_JAL.b1,["Le premier but de {n} est tombé ! Le club en fera une tapisserie.","{n} marque enfin : un premier but qu'on racontera à la buvette pendant des années.","Premier but pour {n}, qui a couru saluer chaque supporter, un par un.","{n} inscrit son premier but et oublie de revenir en défense. Pardonné.","Le compteur de {n} est ouvert ! La tribune a lancé des chapeaux.","Enfin un premier but pour {n}. Le guérisseur a dû soigner trois supporters, trop émus."]);
  P(GZ_JAL.b1j,["À peine {a} ans, et déjà buteur : {n} marque son premier but.","{n} ({a} ans) découvre la joie du premier but. Le vestiaire lui a offert un vrai casque.","Premier but pour le jeune {n}, {a} ans : les anciens ont fait semblant de ne pas être émus.","{n}, du haut de ses {a} ans, marque son premier but. Sa mère a envahi le terrain."]);
  P(GZ_JAL.b,["Cap des {x} buts pour {n} : le forgeron grave une chope.","{n} atteint {x} buts sous ce maillot. La tribune a sorti la grosse caisse.","{x} buts : {n} entre dans la légende du club, par la grande porte."]);
  P(GZ_JAL.m,["{x} matchs pour {n} : une chope offerte, et une médaille en fer blanc.","{n} dispute son {x}e match ; le vestiaire a chanté faux en son honneur.","{x}e match pour {n}, et toujours debout."]);
  P(GZ_JAL.retour,["{n} revient après {x} matchs d'absence, et le vestiaire respire.","Après {x} matchs à l'infirmerie, {n} retrouve le terrain et la boue.","{n} est de retour ({x} matchs d'absence) : le kiné peut enfin dormir."]);
  P(GZ_SURNOMS_H_TXT,["Nos supporters ont trouvé un nom à {n} ({c}) : « {s} ». {x}, ça se paie.","Pour notre tribune, {n} ({c}) s'appelle désormais « {s} ». {x}, et une rancune toute neuve."]);
})();
/* --- le « Pourquoi ? », le tournant et la une en bref : même sens, autres mots (gzVarie remplace désormais chaque passage connu, pas seulement le premier) --- */
(()=>{const lie=(cles,alt)=>{const U=cles.concat(alt.filter(t=>!cles.includes(t)));cles.forEach(k=>{GZ_VERDICTS[k]=U})};
  [['nettement ','bien ','nettement '],['','',''],['un peu ','un peu ','un peu ']].forEach(([F,F2,F3])=>{
    lie(['Joueur pour joueur, vos titulaires étaient '+F+'plus forts que les leurs.','Sur le papier, votre équipe était '+F+'meilleure que la leur.','Vos titulaires valaient '+(F2||'un peu ')+'plus que les leurs.'].concat(F==='un peu '?[]:['Poste par poste, vos joueurs avaient '+F+'l\'avantage.']),
      ['Sur le papier, vous étiez '+F3+'au-dessus.','Vos titulaires avaient '+F3+'plus de talent que les leurs.','Le talent penchait '+F3+'de votre côté.','Côté talent, vous étiez '+F3+'mieux armés.','Poste par poste, votre équipe valait '+F3+'plus que la leur.','Sur la feuille de match, vous partiez '+F3+'devant.']);
    lie(['Joueur pour joueur, leurs titulaires étaient '+F+'plus forts que les vôtres.','Sur le papier, leur équipe était '+F+'meilleure que la vôtre.','Leurs titulaires valaient '+(F2||'un peu ')+'plus que les vôtres.'].concat(F==='un peu '?[]:['Poste par poste, leurs joueurs avaient '+F+'l\'avantage.']),
      ['Sur le papier, ils étaient '+F3+'au-dessus.','Leurs titulaires avaient '+F3+'plus de talent que les vôtres.','Le talent penchait '+F3+'de leur côté.','Côté talent, ils étaient '+F3+'mieux armés.','Poste par poste, leur équipe valait '+F3+'plus que la vôtre.','Sur la feuille de match, ils partaient '+F3+'devant.'])});
  lie(['L\'équilibre attaque-défense penchait de votre côté.'],['Votre dosage entre attaque et défense était le bon.','Entre l\'attaque et la défense, vous aviez trouvé le bon curseur.','Le juste milieu entre attaque et défense, c\'était vous.','Votre jeu était mieux réglé, devant comme derrière.','Attaque et défense : votre balance était la plus juste.']);
  lie(['L\'équilibre attaque-défense penchait du leur.'],['Leur dosage entre attaque et défense était le meilleur.','Entre l\'attaque et la défense, ils avaient trouvé le bon curseur.','Le juste milieu entre attaque et défense, c\'était eux.','Leur jeu était mieux réglé, devant comme derrière.','Attaque et défense : leur balance était la plus juste.']);
  lie(['Consignes : '],['Les consignes du jour : ','Côté consignes : ','Consignes données : ','Sur le tableau des consignes : ']);
  lie(['Leur stratège avait vu juste sur votre consigne.'],['Leur stratège avait deviné votre consigne.','Votre consigne n\'avait pas échappé à leur stratège.','Leur stratège avait lu votre consigne comme dans un livre.','Leur stratège avait flairé votre consigne.']);
  lie(['Votre stratège avait vu juste sur leur consigne, et vous l\'avez suivi.'],['Votre stratège avait deviné leur consigne, et vous l\'avez écouté.','Leur consigne n\'avait pas échappé à votre stratège, et vous l\'avez suivi.','Votre stratège avait flairé leur consigne : bien vu de l\'avoir suivi.']);
  lie(['Une défaite contre le cours des choses : vous étiez favoris.'],['Une défaite à rebours du papier : vous étiez favoris.','Vous étiez favoris, et pourtant : défaite.','Défaite surprise : le papier vous donnait favoris.','Une défaite qui défie la logique : vous étiez favoris.']);
  lie(['Une victoire arrachée : vous n\'étiez pas favoris.'],['Une victoire arrachée au destin : vous n\'étiez pas favoris.','Vous n\'étiez pas favoris, et pourtant vous avez gagné.','Victoire au culot : le papier ne vous donnait pas favoris.','Une victoire contre les pronostics : vous n\'étiez pas favoris.']);
  lie(['Votre composition était déséquilibrée : '],['Votre composition boitait : ','Votre composition avait un défaut : ','Dans votre composition, ça coinçait : ','Votre composition penchait du mauvais côté : ']);
  lie(['Leurs états d\'équipe pesaient plus que les vôtres'],['Leurs états d\'équipe valaient plus que les vôtres','Leur alchimie d\'équipe pesait plus lourd que la vôtre','Côté états d\'équipe, ils étaient mieux lotis']);
  /* la une en bref */
  lie(['Défaite logique : ils étaient favoris'],['Défaite attendue : ils partaient favoris','Pas de miracle : ils étaient favoris','Défaite dans l\'ordre des choses : ils étaient favoris','Le papier l\'annonçait : ils étaient favoris','Défaite sans surprise : ils étaient favoris']);
  lie(['Victoire logique : vous étiez favoris'],['Victoire attendue : vous partiez favoris','Pas de surprise : vous étiez favoris','Victoire dans l\'ordre des choses : vous étiez favoris','Le papier l\'annonçait : vous étiez favoris','Victoire sans surprise : vous étiez favoris']);
  lie(['Victoire : on vous la donnait'],['Victoire : les parieurs vous la donnaient','Victoire : la buvette vous la promettait','Victoire : le papier vous la donnait']);
  lie(['Défaite : on vous voyait perdre'],['Défaite : la buvette vous voyait perdre','Défaite : le papier vous voyait perdre','Défaite : les parieurs vous voyaient perdre']);
  lie([' a fait la différence pour eux.'],[' a fait pencher la balance pour eux.',' a tout changé pour eux.',' a fait basculer le match pour eux.']);
  lie([' a fait la différence.'],[' a fait pencher la balance.',' a tout changé.',' a fait basculer le match.']);
  lie(['ils ont été plus réalistes'],['ils ont été plus efficaces','ils ont mieux converti leurs occasions','ils ont eu le pied plus sûr']);
  lie(['vous avez été plus réalistes'],['vous avez été plus efficaces','vous avez mieux converti vos occasions','vous avez eu le pied plus sûr']);
})();
gzVarie=function(S,t,cle){if(!t||typeof t!=='string')return t;const K=Object.keys(GZ_VERDICTS).sort((a,b)=>b.length-a.length),pris=[];
  K.forEach(k=>{const at=t.indexOf(k);if(at<0)return;if(pris.some(([a,b])=>at<b&&at+k.length>a))return;pris.push([at,at+k.length,k])});
  if(!pris.length)return t;pris.sort((a,b)=>b[0]-a[0]);
  pris.forEach(([a,b,k])=>{t=t.slice(0,a)+gzTire(S,'v_'+String(GZ_VERDICTS[k][0]).slice(0,24),GZ_VERDICTS[k],hasardDe('verdict',cle,k.length))+t.slice(b)});return t};
/* --- l'avant-match et le marquage subi : encore quelques tournures --- */
(()=>{const P=(arr,L)=>{if(arr)L.forEach(t=>{if(!arr.includes(t))arr.push(t)})};
  P(GZV.danger,["À surveiller comme le lait sur le feu : {j}{s} ({p}, {b} cette saison).","Gare à {j}{s} ({p}, {b} cette saison).","Leur fer de lance : {j}{s} ({p}, {b} cette saison).","Le nom qui revient dans toutes les conversations : {j}{s} ({p}, {b} cette saison).","Leur arme fatale : {j}{s} ({p}, {b} cette saison).","Le danger viendra de {j}{s} ({p}, {b} cette saison)."]);
  P(GZV.aller,["À l'aller : {r} {s}.","La dernière fois qu'on s'est croisés : {r} {s}.","Le premier round : {r} {s}.","Souvenir de l'aller : {r} {s}."]);
  P(GZV.recoit,["{A} vient vous rendre visite, {r} du classement.","Réception de {a} ({r} du classement) : la maison doit tenir.","Chez vous, contre {a}, {r} de la ligue."]);
  P(GZV.deplace,["En route pour le stade {da}, {r} du classement.","Visite chez {a} ({r} de la ligue) : gardez vos bourses à l'œil.","Match à l'extérieur contre {a}, {r} du classement."]);
  GZV.marqueSubi=["{n} était marqué de près par l'adversaire et n'a rien pu faire.","{n} a eu un adversaire collé à ses basques tout le match, sans rien pouvoir faire.","Avec un marquage à la culotte sur le dos, {n} n'a rien pu faire.","{n} n'a pas eu un mètre de liberté : leur marquage a tout éteint.","Leur marquage a muselé {n}.","{n} a passé le match avec une ombre sur le dos, et rien de bon n'en est sorti."];
  GZV.marqueSubiB=["{n} était marqué de près par l'adversaire, mais a marqué quand même.","Même marqué à la culotte, {n} a trouvé le chemin de l'en-but.","Leur marquage n'a pas suffi : {n} a marqué quand même.","{n} a échappé à son ombre le temps d'un but."];
})();

/* ---------- 18/12 (MAJ inter saison 1-2, étape 4) : LE TABLEAU NOIR, la chronique des stratégies ----------
   Une page de la gazette de chaque club : le duel des plans raconté de façon imagée, la lecture du stratège sur le prochain adversaire,
   les signatures nouvellement au carnet, le bilan de votre plan sur la saison, le mot du stratège. Et, dans l'édition commune, une brève du tableau noir.
   RÈGLE : la gazette ne nomme JAMAIS le plan d'un club ami (planCache) : on en parle à mots couverts (TN_IMG, par couleur du plan).
   Tout passe par choisir (mémoire anti-répétition par lecteur) et le hasard de la gazette (gazetteAPart) : les matchs ne bougent pas. */
const TN_IMG={ /* 22/12 (relecture) : des groupes nominaux sans verbe conjugué, qui vont après « c'est », « face à », « ils avaient sorti » */
  sol:['un jeu ras de terre, à la gratte','des passes à hauteur de crampons','un rouleau compresseur au ras du gazon','un jeu de taupes, tout en bas','des ballons collés à l\'herbe','un labourage méthodique de la pelouse','un jeu de tranchées'],
  aerien:['des ballons envoyés jusqu\'aux pigeons','un jeu perché dans les nuages','des chandelles à décrocher la lune','des passes à cacher le soleil','un ciel encombré de cuir','une pluie de ballons tombés du ciel','un jeu à attraper les étoiles'],
  contre:['un piège à loups tendu en contre','une défense à l\'affût de la moindre faute','des contres en embuscade','un jeu de chat qui guette la souris','une porte entrouverte, et une massue derrière','des ripostes éclair au premier ballon perdu','une patience de crocodile','une toile d\'araignée bien tendue'],
  pressing:['un étau serré dès la relance','des chiens lâchés sur le porteur','une meute lâchée très haut','un harcèlement de chaque instant','des crampons dans les talons de chaque porteur','une course-poursuite de quatre-vingts minutes','un essaim de frelons','une pression à faire sauter un tonneau'],
  mur:['un rempart de chair et d\'os','un rempart planté devant l\'en-but','une forteresse aux portes closes','une herse baissée','un mur d\'écus cabossés','une digue sans la moindre fuite','un barrage de nains têtus','une citadelle aux volets clos'],
  equilibre:['un plan sans aspérité','un jeu tiède comme une soupe de taverne','un plan sans rien à lire','un jeu prudent, sans parti pris','un plan passe-partout','une copie propre, sans rature','un jeu de bon élève','un plan en demi-teinte']};
const TN_SIG=[', avec une touche maison qu\'on n\'a pas su nommer',', relevé d\'une recette secrète',', assaisonné d\'un tour de passe-passe maison',', signé d\'une griffe qu\'on reconnaîtra',', avec un petit quelque chose en plus'];
const TN_DUEL={ /* 22/12 (relecture) : « pour » / « contre » = quand il y a eu un CONTRE ; pourS / contreS = un plan a pesé un peu plus lourd, sans contre ; pourM / contreM = malgré le contre d'en face */
  pour:['{Mien} a eu raison de {leur} : {img}, ça ne vous a pas fait peur.','Face à {leur}, {mien} a trouvé la faille.','{Mien} a pris le dessus : en face, {leur} n\'a jamais trouvé la parade.','{Leur} contre {mien} : la craie a choisi votre camp.','Ils avaient sorti {img} ; vous aviez la réponse au tableau noir.','Le duel des tableaux noirs est pour vous : {mien} a dicté le tempo.','{Mien} contre {leur} : une leçon de craie.','Votre entraîneur a dessiné la bonne flèche : {mien} a eu raison de {leur}.','Face à {img}, {mien} avait la parade toute prête.','{Leur} n\'a rien pu contre {mien} : c\'était écrit au tableau.'],
  contre:['{Leur} a eu raison de {mien} : {img}, et vous n\'aviez pas la réponse.','Face à {leur}, {mien} a buté.','{Mien} n\'a jamais trouvé la parade à {leur}.','{Leur} contre {mien} : la craie a choisi leur camp.','Ils ont sorti {img} ; votre tableau noir est resté muet.','Le duel des tableaux noirs est pour eux : {leur} a dicté le tempo.','{Mien} s\'est cassé les dents sur {img}.','{Leur} contre {mien} : une leçon de craie, mais pas pour vous.','La flèche était dessinée dans le mauvais sens : {leur} a eu raison de {mien}.','Face à {img}, {mien} n\'avait pas de parade.'],
  pourS:['Aucun contre ce soir, mais {mien} allait mieux à vos joueurs que {leur} aux leurs.','{Mien} n\'a rien contré ; il a simplement un peu mieux servi votre équipe que {leur} la leur.','Pas de piège au tableau noir : {mien} a juste pesé un peu plus lourd que {leur}.','Entre {mien} et {leur}, pas de contre, mais un petit avantage pour vous à la pesée.'],
  contreS:['Aucun contre ce soir, mais {leur} allait mieux à leurs joueurs que {mien} aux vôtres.','{Mien} n\'a pas été contré ; il a simplement un peu moins bien servi votre équipe que {leur} la leur.','Pas de piège au tableau noir : {leur} a juste pesé un peu plus lourd que {mien}.','Entre {mien} et {leur}, pas de contre, mais un petit avantage pour eux à la pesée.'],
  pourM:['{Leur} contrait {mien}, mais votre plan servait si bien vos joueurs qu\'au total, il a pesé plus lourd.','Contré au tableau noir, et pourtant devant à la pesée : {mien} portait vos joueurs mieux que {leur} ne les gênait.'],
  contreM:['{Mien} contrait {leur}, mais leur plan servait si bien leurs joueurs qu\'au total, il a pesé plus lourd.','Vous aviez le contre, eux avaient les épaules : au total, {leur} a pesé plus lourd que {mien}.'],
  egal:['{Mien} et {leur} se sont regardés en chiens de faïence.','{Img} d\'un côté, {mien} de l\'autre : aucun tableau noir n\'a gagné.','Duel de craie sans vainqueur : {mien} n\'a ni gagné ni perdu contre {leur}.','{Leur} et {mien} se sont neutralisés : tout s\'est joué sur l\'herbe.','Ni {mien} ni {leur} n\'a fait la différence ce soir.','Au tableau noir, match nul : {mien} face à {leur}.','Les stratèges ont posé leur craie : {mien} et {leur} se valaient.','Entre {mien} et {img}, la craie n\'a pas tranché.','Pas de vainqueur au tableau noir entre {mien} et {leur} : les joueurs ont dû trancher eux-mêmes.'],
  /* le résultat du match va contre le tableau noir : on le dit, pour ne pas laisser croire que le plan a tout fait (ou tout gâché) */
  malgreD:[' Sur l\'herbe, cela n\'a pas suffi.',' Le tableau noir ne marque pas de buts : le match, lui, est perdu.',' Dommage que le reste n\'ait pas suivi.'],
  malgreV:[' Vos joueurs s\'en sont passés : la victoire est là.',' Sur l\'herbe, vos joueurs ont fait mentir la craie.',' La victoire est venue d\'ailleurs.']};
const TN_COMMENT=['Votre entraîneur a effacé le tableau en sifflotant.','Dans le vestiaire, le tableau noir est encore couvert de flèches.','La craie, elle, n\'a pas survécu à la soirée.','On a retrouvé l\'éponge du tableau dans la buvette. Personne ne sait comment.','Le tableau noir sera exposé au musée du club. Ou jeté. On hésite.','Le concierge du stade a dû repeindre le tableau noir. Encore.','« Un plan, c\'est comme une chope : ça se vide vite », philosophe le soigneur.','Les remplaçants ont recopié le schéma sur leurs genoux. Les flèches sont un peu tordues.','Un supporter a demandé une photo du tableau noir. On la lui a refusée.','Le stratège adverse a jeté un œil à votre tableau en partant. On l\'a vu prendre des notes.'];
const TN_ECL={ /* 22/12 (relecture) : fideleN = le plan est nommé ({p} : « le jeu au sol ») quand on a le droit de le nommer ; fidele / change = à mots couverts ({img}, un groupe nominal) */
  fideleN:['Votre stratège revient de chez {N} : depuis {k} matchs, c\'est {p}.','Rapport du stratège sur {N} : {p}, encore et toujours ({k} matchs de suite).','Chez {N}, on ne change pas une recette qui marche : {p}, {k} fois d\'affilée.','Le stratège est formel : chez {N}, on joue {p}. Il a compté {k} matchs de suite.','Prochain adversaire, {N} : toujours {p}. Votre stratège dit qu\'il pourrait réciter leur jeu les yeux fermés.','Chez {N}, on a ses habitudes : {p}. Votre stratège a noté ça sur un coin de nappe.','Votre stratège a vu {N} sortir {k} fois de suite {p}. Prévisible, ou piège ?','Le carnet du stratège sur {N} tient en une ligne : {p}.'],
  fidele:['Votre stratège revient de chez {N} : depuis {k} matchs, c\'est {img}.','Rapport du stratège sur {N} : {img}, encore et toujours ({k} matchs de suite).','Chez {N}, on ne change pas une recette qui marche : {img}, {k} fois d\'affilée.','Le stratège est formel : chez {N}, il a vu {img}, {k} matchs de suite.','Chez {N}, on a ses habitudes : {img}. Votre stratège a noté ça sur un coin de nappe.','Votre stratège a vu {N} jouer {k} fois : {img}, toujours. Prévisible, ou piège ?','Le carnet du stratège sur {N} tient en une ligne : {img}.'],
  change:['Votre stratège revient de chez {N} les yeux ronds : là-bas, on change de plan comme de chaussettes.','Impossible de lire le jeu de {N} : {img} un soir, tout autre chose le suivant.','Chez {N}, on brouille les pistes : votre stratège a vu {k} plans différents en {n} matchs.','Rapport du stratège sur {N} : « Aucune idée. » Il a rendu son carnet vide.','Avec {N}, rien n\'est sûr : votre stratège a noté {img}, puis a tout rayé.','Chez {N}, le tableau noir change à chaque match. Votre stratège demande une augmentation.','Chez {N}, on varie les plaisirs : {k} plans en {n} matchs. Prudence.','Votre stratège a suivi {N} sans voir deux fois le même plan. Il soupçonne un tirage au sort.','Le carnet du stratège sur {N} ressemble à un brouillon d\'écolier : {k} plans en {n} matchs.','Votre stratège a usé deux crayons pour rien : le jeu de {N} ne se laisse pas lire.']};
const TN_SIGNEW=['Nouveau au carnet : « {s} ». Votre stratège a punaisé le schéma au-dessus du banc.','Une signature de plus dans votre carnet : « {s} ». Les joueurs veulent l\'essayer tout de suite.','Découverte de la semaine : « {s} ». Elle rejoint votre album des signatures.','Le carnet s\'épaissit : « {s} » y entre ce soir.','« {s} » : votre équipe vient de l\'inventer sans le faire exprès. C\'est noté au carnet.','Signature débloquée : « {s} ». Le vestiaire a fêté ça au jus de chaussette.','On a griffonné « {s} » sur le tableau noir, et personne n\'ose l\'effacer : nouvelle signature au carnet.','Votre stratège jubile : « {s} » rejoint le carnet du club.'];
const TN_BILAN={
  bon:['Avec {mien}, vous en êtes à {v} victoire{s} en {n} matchs cette saison. Ça commence à ressembler à une identité.','{Mien} cette saison : {v} victoire{s} en {n} matchs. Les autres clubs commencent à le dessiner sur leurs propres tableaux.','{v} victoires en {n} matchs avec {mien} : on ne change pas une recette qui gagne.','Bilan de {mien} cette saison : {v} victoire{s} en {n} matchs. Votre entraîneur dort mieux.','{Mien}, c\'est {v} victoire{s} en {n} matchs cette saison. Le public commence à le chanter.'],
  moyen:['Avec {mien}, vous en êtes à {v} victoire{s} en {n} matchs cette saison : ni chair ni poisson.','{Mien} cette saison : {v} victoire{s} en {n} matchs. Correct, sans plus.','{v} victoires en {n} matchs avec {mien} : de quoi réfléchir, pas de quoi paniquer.','Bilan de {mien} cette saison : {v} victoire{s} en {n} matchs. Il faudra peut-être varier.'],
  mauvais:['Avec {mien}, vous en êtes à {v} victoire{s} en {n} matchs cette saison. Le tableau noir pleure.','{Mien} cette saison : {v} victoire{s} en {n} matchs. Les adversaires ont l\'air de l\'avoir compris.','{v} victoire{s} en {n} matchs avec {mien} : il est peut-être temps d\'effacer le tableau.','Bilan de {mien} cette saison : {v} victoire{s} en {n} matchs. Même la craie fait la grimace.','{Mien}, c\'est {v} victoire{s} en {n} matchs cette saison. Le vestiaire réclame autre chose.']};
const TN_STRAT=['Un plan qui marche deux fois devient un plan qu\'on attend.','Le meilleur plan, c\'est celui que l\'autre n\'a pas lu.','Contre un mur, on ne pousse pas : on passe au-dessus.','Qui presse tout le match finit par souffler à la buvette.','Le contre, c\'est l\'art d\'avoir l\'air perdu au bon moment.','Un ballon en l\'air, c\'est un ballon que tout le monde peut attraper.','Au ras du sol, on ne perd jamais le ballon. On perd juste ses dents.','L\'équilibre, c\'est ce qu\'on joue quand on n\'a pas d\'idée. Ou quand on en a trop.','Changez de plan avant qu\'ils changent d\'avis.','Une signature, ça se mérite : dix matchs de sueur pour trois minutes de génie.','La craie ne ment jamais. Les joueurs, si.','Je dessine des flèches, ils courent dans l\'autre sens. C\'est ça, le métier.','Le plan de mi-temps, c\'est la deuxième chance des entraîneurs distraits.','Un stratège sans carnet, c\'est un touriste.','Ils ont joué le même plan trois fois : soit ils sont bêtes, soit ils nous attendent.','Le meilleur tableau noir du monde ne remplace pas un pilier.','Battre un plan, c\'est bien. Le battre en le voyant venir, c\'est mieux.','Quand ils vous lisent, écrivez plus petit.','Si votre plan ne leur fait pas peur, il fera peut-être peur à vos joueurs.','Je ne crois pas au hasard. Sauf quand on perd.'];
const TN_ATTR=['« {c} », grogne {s}, votre stratège.','Le mot du stratège, {s} : « {c} »','{s}, votre stratège, l\'a écrit à la craie : « {c} »','« {c} » (signé {s}, au dos d\'un sous-bock)','Votre stratège {s} a lâché, entre deux bouchées : « {c} »','Pensée du jour de {s} : « {c} »'];
const TN_TITRES=['Le tableau noir','Craie et flèches','La chronique du stratège','Les plans de la semaine','Au tableau !','Le coin des stratèges'];
const TN_ART={'jeu au sol':'le jeu au sol','jeu aérien':'le jeu aérien','pressing':'le pressing','mur défensif':'le mur défensif','contre-attaque':'la contre-attaque','équilibré':'le plan équilibré'};
const avecArticle=n=>TN_ART[n]||n;
const tnMaj=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
function tnImg(S,k){const c=(typeof couleurPlan==='function'&&couleurPlan(k))||'equilibre';return choisir(S,'tnI'+c,TN_IMG[c]||TN_IMG.equilibre)+(SCHEMAS[k]&&R()<.5?choisir(S,'tnSig',TN_SIG):'')}
/* 21/12 : la maîtrise des plans au tableau noir (jamais de chiffre pour l'adversaire) */
const TN_ECL_MAIT={ /* 22/12 (relecture) : les paliers entre guillemets, « chez {N}, on… » pour ne pas accorder un verbe avec un nom de club */
  aveugle:['À force de répétitions, on joue ce plan les yeux fermés chez {N} (maîtrise « Parfaite », à vue de nez) : un contre leur fera moins mal qu\'à d\'autres.','Chez {N}, ce plan est devenu une seconde nature (maîtrise « Parfaite », dit votre stratège) : ne comptez pas sur un contre improvisé.','Chez {N}, on connaît cette partition sur le bout des crampons : maîtrise « Parfaite », note votre stratège.'],
  zappe:['À force de changer de plan, on reste au « Brouillon » partout chez {N} : un contre bien maîtrisé leur ferait mal.','Chez {N}, la craie change tous les jours : rien ne dépasse le « Brouillon ».','Un plan différent à chaque match : chez {N}, on surprend, mais on reste au « Brouillon ».']};
const TN_AUTO={
  haut:['Vos joueurs se trouvent les yeux fermés : des mois ensemble sur le terrain, ça ne s\'invente pas.','Une passe sans regarder, un appel sans un mot : vos titulaires se connaissent par cœur.','Ce qui ne se voit pas sur le tableau noir : vos joueurs savent où est le coéquipier avant de lever la tête.','Les automatismes de votre équipe font des envieux : on dirait qu\'ils jouent ensemble depuis l\'école.'],
  bas:['Vos joueurs se cherchent encore : à force de changer l\'équipe, personne ne sait où est l\'autre.','Des passes dans le vide, deux joueurs sur le même ballon : votre équipe manque d\'automatismes.','Une équipe neuve à chaque match, et ça se voit : vos titulaires ne se connaissent pas encore.']};
/* 21/12 : le style (spécialisations des plans) : le mien est nommé ({s}), celui d'un adversaire jamais */
const TN_STYLE={
  pour:['Votre « {s} » a donné le ton : on a reconnu votre patte sur le terrain.','La touche « {s} », travaillée match après match, a fait pencher la balance.','Le style se travaille : ce soir, votre « {s} » a payé.','On reconnaît une équipe à sa manière de jouer : la vôtre, « {s} », a parlé.','Votre « {s} » a fait exactement ce qu\'on attendait de lui.'],
  contre:['Votre « {s} » a montré son revers ce soir : chaque style a son prix.','Le « {s} » ne vous a pas réussi ce soir : le prix d\'un style, c\'est aussi ça.','Ce soir, votre « {s} » a coûté plus qu\'il n\'a rapporté.','Le revers de votre « {s} » s\'est vu : un style n\'est jamais gratuit.'],
  leur:['Ils ont un style à eux, travaillé à force de matchs : il a pesé ce soir.','En face, une manière de jouer bien rodée, avec sa patte : elle a fait mal.','On a reconnu chez eux un style maison : il leur a réussi.','Leur jeu avait une signature bien à eux. Votre stratège prend des notes.']};
const TN_MAIT={
  manque:['Le contre était bien vu, mais vos joueurs découvraient encore {mien} (« Brouillon ») : il n\'a mordu qu\'à moitié.','Bonne idée, exécution timide : vos joueurs n\'avaient pas encore {mien} dans les jambes.','Sur le papier, le piège était parfait ; sur l\'herbe, {mien} sortait à peine du « Brouillon ».','Le contre était dessiné, mais pas encore appris : {mien} n\'a mordu qu\'à moitié.'],
  ilsEncaissent:['Le contre était juste, mais ils connaissent {leur} par cœur : ils ont tenu le choc.','À force de jouer {leur}, ils savent où ça fait mal : votre contre a été amorti.','Contre un plan aussi bien maîtrisé, même un bon contre ne fait qu\'égratigner.'],
  leurManque:['Leur contre était bien vu, mais leurs joueurs le découvraient encore : vous vous en tirez à bon compte.','Ils vous ont contré avec un plan qu\'ils découvraient (« Brouillon ») : ça aurait pu être pire.','Ils avaient trouvé la parade, pas encore la manière : leur contre n\'a mordu qu\'à moitié.'],
  encaisse:['Ils vous ont contré, mais vos joueurs connaissent {mien} par cœur : le choc a été amorti.','Contrés, oui, mais pas démontés : vos joueurs connaissent {mien} sur le bout des crampons.','Vos joueurs jouent {mien} les yeux fermés : même contrés, ils savaient où aller.']};
function tableauNoir(S,res,x,i){if(S.amicalMasque||!res||!res.tactique)return null;const o=1-i;
  const moiT=S.teams[i===0?res.dom:res.ext],U=S.teams[i===0?res.ext:res.dom];if(!moiT||!U)return null;const g=G(S,moiT);
  const tac=res.tac0||res.tactique,t=tac[i],u=tac[o];const nm=(V,k)=>{try{return(nomTacPour(V,k)||'').toLowerCase()}catch(e){return((TACTIQUES[k]||{}).nom||'').toLowerCase()}};
  const mien=planMasc(nm(moiT,t),'votre'); /* 22/12 (relecture) : toujours au masculin singulier, voir planMasc (gazette.js) */
  const img=tnImg(S,u),cache=planCache(S,U);const leur=cache?'leur plan':planMasc(nm(moiT,u),'leur'); /* le plan d'un ami : « leur plan », et l'image {img} seulement en complément */
  const imgc=img.replace(/^(un|une|des|le|la|les) /,'');
  const paras=[];const vp=typeof vpDe==='function'?vpDe(res,i):{etat:'egal'};
  const R2=y=>remplir(y,{mien,Mien:tnMaj(mien),leur,Leur:tnMaj(leur),img,Img:tnMaj(img),imgc});
  {/* 22/12 (relecture) : les mots forts (« a trouvé la faille », « leçon de craie ») sont réservés aux vrais contres ; et quand le résultat va contre le tableau noir, on le dit */
    const cd=vp.etat==='egal'?'egal':vp.contre===vp.etat?vp.etat:vp.contre?vp.etat+'M':vp.etat+'S',nous=res.score[i],eux=res.score[o];
    const suite=vp.etat==='pour'&&nous<eux?choisir(S,'tnMD',TN_DUEL.malgreD):vp.etat==='contre'&&nous>eux?choisir(S,'tnMV',TN_DUEL.malgreV):(R()<.45?' '+choisir(S,'tnC',TN_COMMENT):'');
    paras.push({k:'duel',t:R2(choisir(S,'tnD'+cd,TN_DUEL[cd]))+suite})}
  /* 21/12 (Juju) : l'identité d'une équipe qui rejoue la même famille de plan (par famille, par degré de maîtrise, variante) */
  if(typeof tnIdentite==='function'){const id=tnIdentite(S,res,i,moiT,t,mien);if(id)paras.push({k:'identite',t:id})}
  /* l'éclaireur : le prochain adversaire */
  if(!coupeEnsuite(S)&&S.jour+1<(S.calendrier||[]).length){const m=(S.calendrier[S.jour+1]||[]).find(z=>z.includes(moiT.id));const N=m&&S.teams[m[0]===moiT.id?m[1]:m[0]];
    if(N){const vus=(S.hist||[]).filter(h=>h.d===N.id||h.e===N.id).slice(-4).map(h=>h.o[h.d===N.id?0:1].t).filter(k=>TACTIQUES[k]);
      if(vus.length>=2){const coul=k=>(typeof couleurPlan==='function'&&couleurPlan(k))||'equilibre';const der=vus[vus.length-1];let k=0;for(let j=vus.length-1;j>=0&&coul(vus[j])===coul(der);j--)k++;
        const nb=new Set(vus.map(coul)).size,im=tnImg(S,der);
        const pN=!planCache(S,N)&&!/inconnue/.test(nm(moiT,der))?avecArticle(nm(moiT,der)):null; /* 22/12 : le plan est nommé en clair quand on en a le droit */
        let tx=k>=2?(pN?remplir(choisir(S,'tnEfN',TN_ECL.fideleN),{N:N.court,p:pN,k}):remplir(choisir(S,'tnEf',TN_ECL.fidele),{N:N.court,img:im,k})):remplir(choisir(S,'tnEc',TN_ECL.change),{N:N.court,img:im,k:nb,n:vus.length});
        /* 21/12 : la maîtrise, en indice seulement (estimée d'après leurs plans joués) */
        if(typeof maitriseEstimee==='function'&&MAITRISE_K.on){const ir=indiceRodage(maitPct(null,der,maitriseEstimee(S,N)));
          if(k>=2&&ir==='aveugle')tx+=' '+remplir(choisir(S,'tnEm',TN_ECL_MAIT.aveugle),{N:N.court,img:im});else if(nb>=3)tx+=' '+remplir(choisir(S,'tnEz',TN_ECL_MAIT.zappe),{N:N.court})}
        paras.push({k:'eclaireur',t:tx})}}}
  /* 21/12 : le rodage a pesé sur le duel des plans */
  if(vp.mt&&TN_MAIT[vp.mt]&&R()<.6)paras.push({k:'rodage',t:R2(choisir(S,'tnM'+vp.mt,TN_MAIT[vp.mt]))});
  /* 21/12 : les automatismes, de temps en temps (jamais de chiffre) */
  if(typeof autoMoy==='function'&&AUTO_K.on&&R()<.25){let m=0;try{m=autoMoy(moiT,moiT.joueurs.filter(p=>(res.joueurs[i]||[]).some(j=>j.id===p.id)))}catch(e){m=0}
    if(m>=.7)paras.push({k:'automatismes',t:choisir(S,'tnAu',TN_AUTO.haut)});else if(m<.2&&(S.jour||0)>=4)paras.push({k:'automatismes',t:choisir(S,'tnAb',TN_AUTO.bas)})}
  /* 21/12 : le style (spécialisations), quand il a pesé : le mien nommé, celui d'en face jamais */
  {const F=res.facteurs,lg=z=>z?.5*(Math.log(z.a)+Math.log(z.d)):0,mS=(res.spe||[])[i],lS=(res.spe||[])[o];
    if(mS||lS){const x=res.styleZ?res.styleZ[i]-res.styleZ[o]:(F&&F[i]&&F[o]?lg(F[i].style)-lg(F[o].style):0);
      if(mS&&Math.abs(x)>=.01&&R()<.7)paras.push({k:'style',t:remplir(choisir(S,x>0?'tnSp':'tnSm',x>0?TN_STYLE.pour:TN_STYLE.contre),{s:STYLE[mS[mS.length-1]].nom})});
      else if(lS&&x<=-.01&&R()<.5)paras.push({k:'style',t:choisir(S,'tnSl',TN_STYLE.leur)})}}
  /* les signatures nouvellement au carnet */
  const st=moiT.strat;let neuf=false;if(st&&Array.isArray(st.carnet)){if(!g.carnetVu)g.carnetVu=st.carnet.slice();else{const N2=st.carnet.filter(k=>!g.carnetVu.includes(k)&&(SCHEMAS[k]||ETATS_SECRETS[k]));
    N2.slice(0,2).forEach(k=>{neuf=true;paras.push({k:'signature',t:remplir(choisir(S,'tnS',TN_SIGNEW),{s:(SCHEMAS[k]||ETATS_SECRETS[k]).nom})})});g.carnetVu=st.carnet.slice()}}
  /* le bilan de votre plan sur la saison (même couleur) */
  {const coul=k=>(typeof couleurPlan==='function'&&couleurPlan(k))||'equilibre',c0=coul(t);let n=0,v=0;
    (S.hist||[]).filter(h=>h.s===S.saison&&(h.d===moiT.id||h.e===moiT.id)).forEach(h=>{const kk=h.d===moiT.id?0:1;if(coul(h.o[kk].t)!==c0)return;n++;if(h.sc[kk]>h.sc[1-kk])v++});
    if(n>=3&&R()<.6){const cat=v/n>=.6?'bon':v/n>=.35?'moyen':'mauvais';paras.push({k:'bilan',t:remplir(choisir(S,'tnB'+cat,TN_BILAN[cat]),{mien,Mien:tnMaj(mien),v,n,s:v>1?'s':''})})}}
  /* le mot du stratège */
  if(moiT.staff&&moiT.staff.strat&&R()<.55)paras.push({k:'stratege',t:remplir(choisir(S,'tnA',TN_ATTR),{c:choisir(S,'tnQ',TN_STRAT),s:moiT.staff.strat.nom})});
  return{titre:choisir(S,'tnT',TN_TITRES),paras,neuf}}
/* l'édition commune : la brève du tableau noir (chiffres de la journée, jamais le plan d'un club ami nommé) */
const TN_LIGUE0={
  poids:['Au tableau noir de la journée : sur {n} matchs, {k} ont été gagnés par le camp dont le plan pesait le plus lourd.','Les stratèges ont eu leur mot à dire : {k} victoires sur {n} pour le meilleur tableau noir.','Craie et résultats : {k} matchs sur {n} sont allés au plan le plus lourd.','La journée des stratèges : le meilleur plan l\'a emporté {k} fois sur {n}.','Sur {n} matchs, {k} fois le plan le plus lourd a gagné ; les autres fois, les joueurs ont désobéi.','Le tableau noir a eu raison {k} fois sur {n} cette journée.','Bilan des tableaux noirs : {k} victoires sur {n} pour le plan le plus lourd.','{k} fois sur {n}, la craie a dit vrai cette journée.','Les tableaux noirs ont visé juste {k} fois sur {n}.','Cette journée, {k} matchs sur {n} ont donné raison au plan le plus lourd.','Le plan le plus lourd l\'a emporté dans {k} matchs sur {n} : les stratèges boivent à l\'œil.','Statistique de la buvette : {k} sur {n} pour le meilleur plan.'],
  aucun:['Journée sans stratège : aucun match n\'a été gagné par le meilleur plan. Les joueurs ont fait ce qu\'ils voulaient.','Le tableau noir n\'a servi à rien cette journée : aucun plan plus lourd n\'a gagné.','Les entraîneurs peuvent ranger leur craie : cette journée, le meilleur plan n\'a jamais gagné.'],
  mode:{sol:['{k} clubs ont labouré la pelouse au ras du sol cette journée.','La mode est au ras du gazon : {k} clubs ont joué à la gratte.'],aerien:['Le ciel était encombré : {k} clubs ont fait voler le ballon.','{k} clubs ont visé les nuages cette journée. Les pigeons protestent.'],contre:['{k} clubs ont joué en embuscade cette journée. Beaucoup d\'attente, quelques morsures.','La mode est au piège à loups : {k} clubs ont attendu la faute adverse.'],pressing:['{k} clubs ont lâché les chiens dès la relance cette journée.','Journée de harcèlement : {k} clubs ont pressé haut.'],mur:['{k} clubs ont bâti des remparts cette journée. Les maçons se frottent les mains.','La mode est aux remparts : {k} clubs ont fermé la porte à double tour.'],equilibre:['{k} clubs ont joué sans parti pris cette journée.','Journée tiède : {k} clubs n\'ont rien montré au tableau noir.']}};
const TN_LIGUE=TN_LIGUE0;Object.assign(TN_LIGUE.mode,{});
['sol','aerien','contre','pressing','mur','equilibre'].forEach(c=>TN_LIGUE.mode[c].push(...({sol:['Au ras des pâquerettes : {k} clubs ont joué à la gratte cette journée.','{k} clubs ont gardé le ballon collé à l\'herbe. Les jardiniers sont furieux.','Journée de laboureurs : {k} clubs au ras du sol.'],aerien:['{k} clubs ont joué la tête dans les nuages cette journée.','Il a plu du cuir : {k} clubs ont fait voler le ballon.','Journée aérienne : {k} clubs ont visé haut.'],contre:['{k} clubs ont tendu des pièges cette journée. Les renards approuvent.','Journée de chasseurs : {k} clubs ont attendu en embuscade.','{k} clubs ont laissé venir pour mieux mordre.'],pressing:['{k} clubs ont mordu les mollets dès la relance cette journée.','Journée essoufflante : {k} clubs ont pressé tout le match.','{k} clubs ont harcelé le porteur. Les soigneurs comptent les crampes.'],mur:['{k} clubs ont posé des briques devant leur en-but cette journée.','Journée de bâtisseurs : {k} remparts dressés.','{k} clubs ont baissé la herse. Les attaquants ont trouvé le temps long.'],equilibre:['{k} clubs ont joué en demi-teinte cette journée.','Journée sans relief au tableau noir : {k} clubs ont joué sans parti pris.','{k} clubs ont rangé leur craie et joué « normal ».']}[c])));
function tableauLigue(S,resultats){const L=[];if(!resultats||!resultats.length)return L;let n=0,k=0;const c={};
  resultats.forEach(r=>{const v=typeof vpDe==='function'?vpDe(r,0):null;[0,1].forEach(j=>{const t=(r.tac0||r.tactique||[])[j];const cc=(typeof couleurPlan==='function'&&couleurPlan(t))||'equilibre';c[cc]=(c[cc]||0)+1});
    if(!v||v.etat==='egal'||r.score[0]===r.score[1])return;n++;if((v.etat==='pour')===(r.score[0]>r.score[1]))k++});
  if(n>=2&&R()<.4)L.push(remplir(choisir(S,k?'tnLp':'tnL0',k?TN_LIGUE.poids:TN_LIGUE.aucun),{n,k}));
  const top=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(top&&c[top]>=3&&R()<.5)L.push(remplir(choisir(S,'tnLm'+top,TN_LIGUE.mode[top]),{k:c[top]}));
  return L}
/* ================= 21/12 (décision de Juju) : LE MOT DU CAPITAINE =================
   Après chaque match, le capitaine (celui qui portait le brassard) dit quelques mots, selon sa personnalité (Meneur, Roc, Grande gueule,
   Père tranquille) et le résultat. Première personne, sans accord de genre. Tirage sans remise par lecteur (gzTire), graine propre à la gazette. */
const CAP_MOT={
  meneur:{
    v:['On a attaqué du premier au dernier coup de sifflet. C\'est comme ça que je veux qu\'on joue.','J\'ai dit aux gars : on prend le ballon, on ne le rend pas. Ils ont écouté, pour une fois.','Devant, on a osé. Quand on ose, on marque. C\'est pas plus compliqué que ça.','On a couru plus qu\'eux, on a tenté plus qu\'eux, on a gagné. La recette ne change pas.','Je veux des joueurs qui regardent vers l\'en-but adverse. Ce soir, ils regardaient tous dans la bonne direction.','Le match se gagnait en avançant. On a avancé.','J\'ai crié « devant ! » pendant quatre-vingts minutes. J\'ai plus de voix, mais on a les points.'],
    n:['{n<2}On a attaqué, mais il manquait le dernier geste. La semaine prochaine, on le trouvera.','Un nul, c\'est un match où personne n\'a osé assez.','{n<2}On a eu les occasions. Il faudra être plus méchants devant.','Je préfère perdre en attaquant que faire nul en reculant. Là, on a fait nul en attaquant : c\'est déjà ça.','{n<2}Ils ont fermé la porte. On reviendra avec un bélier.','{n<2}Pas assez de folie devant. Je vais en remettre.'],
    d:['On a perdu, mais on a attaqué. Je ne regrette pas d\'avoir tenté.','On a trop reculé en deuxième mi-temps. Ce n\'est pas notre jeu.','Il fallait aller les chercher plus haut. C\'est ma faute, j\'aurais dû entraîner tout le monde.','{n<2}On n\'a pas assez tiré. Un ballon qu\'on ne tente pas, c\'est un but qu\'on ne marque pas.','On va revoir le film du match. Enfin, le croquis du match. Et on va repartir devant.','Défaite. On s\'en relève en attaquant, pas en pleurant.']},
  roc:{
    v:['{e<2}Derrière, personne n\'est passé. Le reste, c\'est du bonus.','On a tenu. Quand on tient, le but finit toujours par venir.','J\'ai dit aux gars : pas un pas en arrière. Ils n\'en ont pas fait un seul.','{e<2}Un bon match, c\'est un match où le gardien de la buvette s\'ennuie. Ce soir, il s\'est ennuyé.','On n\'a pas besoin de briller. On a besoin de ne pas plier.','{e<2}Ils ont tapé contre un mur. Le mur, c\'était nous.','La défense, ça ne fait pas rêver. Mais ça fait gagner.'],
    n:['{e<2}On n\'a pas encaissé grand-chose. Un point pris, c\'est un point qu\'ils n\'ont pas.','{e<2}Solides, comme d\'habitude. Il manquait juste un peu de mordant devant.','{e<2}On a fermé la boutique. La prochaine fois, on ouvrira la vitrine.','{e<2}Un nul propre. Je prends.','{e<2}Personne ne nous a bousculés. Ça, c\'est la base.','On reste debout. C\'est ce qui compte en premier.'],
    d:['On a pris des buts qu\'on ne prend pas d\'habitude. Ça, ça m\'énerve.','On a laissé des trous derrière. Je vais les reboucher moi-même s\'il le faut.','Ils sont passés là où personne ne passe. On va retravailler ça dès demain.','Une défaite, ça se répare à l\'entraînement. En silence et en sueur.','On a reculé d\'un pas de trop. Un seul, mais un de trop.','Pas assez solides. C\'est sur moi.']},
  gueule:{
    v:['Je l\'avais dit ! Je l\'avais dit à tout le monde ! Et à l\'arbitre aussi, deux fois.','L\'arbitre a enfin ouvert les yeux. Il faut parfois l\'aider un peu, à voix haute.','Qu\'ils viennent me chercher la semaine prochaine, je les attends. Avec le ballon.','On a parlé fort, on a joué fort, on a gagné fort.','Je ne crie pas pour rien. Je crie pour gagner. Et ça marche.','Écrivez-le en gros : on les a mangés. En plus gros que ça.'],
    n:['Un nul ? Avec l\'arbitre qu\'on avait ? C\'est presque une victoire.','On méritait mieux. Je l\'ai dit à l\'arbitre. Il n\'a pas eu l\'air d\'accord.','Si on m\'avait écouté, on gagnait. On ne m\'a pas écouté.','J\'ai perdu ma voix et on n\'a pas gagné. Double peine.','On reviendra. Plus fort. Et plus bruyants.','Match nul, mais j\'ai gagné le concours de cris. Ça compte pour quelque chose ?'],
    d:['Je ne dirai rien sur l\'arbitrage. Enfin si : c\'était un scandale.','On a perdu et je suis encore en colère. Tant mieux : la colère, ça se garde pour la semaine prochaine.','Les gars ont baissé la tête. Moi jamais. Je vais les leur relever, une par une.','Je vais être poli : non, je ne vais pas être poli.','On a perdu. Ça arrive. Mais ça ne va pas arriver souvent, je vous le promets.']},
  tranquille:{
    v:['Les gars ont bien joué ensemble. Moi, j\'ai juste rappelé où était le ballon.','Une victoire tranquille, comme je les aime. On rentre, on mange, on dort.','On se connaît de mieux en mieux. Ça se voit sur le terrain, et ça se voit à la soupe.','J\'ai demandé aux plus jeunes de garder la tête froide. Ils l\'ont gardée.','Une équipe, c\'est une famille qui se dispute un peu et qui gagne beaucoup.','On a joué les uns pour les autres. Le score a suivi.'],
    n:['Un nul. On en reparlera autour d\'une soupe, sans s\'énerver.','Ce n\'est pas grave. On était ensemble, on le restera.','Il manquait un petit quelque chose. On le trouvera, à force de jouer ensemble.','Un point, c\'est mieux que rien, et rien, c\'est déjà pas si mal, disait ma grand-mère.','Les gars sont déçus. Je leur ai dit que la saison est longue.','On a gardé notre calme. Le reste viendra.'],
    d:['On a perdu, mais on a perdu ensemble. C\'est déjà quelque chose.','Pas de panique. Une défaite, ça se digère, comme un ragoût trop lourd.','Je ne vais pas crier sur les gars. Ils savent ce qui n\'a pas marché.','On va rester soudés. C\'est dans ces moments-là qu\'on voit qui est là.','Demain, on se retrouve, on rigole un peu, et on recommence.','On a trop voulu chacun de son côté. Ensemble, on est meilleurs.']}};
const CAP_SORTI=['J\'ai vu la fin du match depuis le banc. C\'est le pire endroit pour un capitaine.','Sans moi sur le terrain, ils ont un peu perdu le nord. Je reviens vite.','J\'aurais dû rester sur le terrain. J\'aurais dû. Voilà.','Le brassard, je l\'ai laissé à un coéquipier. Il était trop grand pour lui ce soir.','Le pire, ce n\'est pas de sortir : c\'est de regarder sans pouvoir crier dans le bon sens.'];
const CAP_INTRO=['{n}, {t}, au micro de L\'Écho : ','Le brassard encore au bras, {n} : ','À la sortie du vestiaire, {n}, {t} : ','{n}, qui portait le brassard : ','À la buvette, {n}, {t} : ','Le mot de {n}, {t} : '];
function motCapitaine(S,res,i,moi,rg){const b=res&&res.bras&&res.bras[i];if(!b||!CAP_MOT[b.perso])return null;
  const nous=res.score[i],eux=res.score[1-i],r=nous>eux?'v':nous<eux?'d':'n';
  /* 22/12 (relecture) : « {e<2} » = seulement si l'adversaire a marqué moins de 2 buts, « {n<2} » = si nous en avons marqué moins de 2 */
  const vrai=t=>{const m=t.match(/^\{([en])([<>])(\d)\}/);if(!m)return true;const x=m[1]==='e'?eux:nous;return m[2]==='<'?x<+m[3]:x>+m[3]};
  const P=CAP_MOT[b.perso][r].filter(vrai),cle=P.length===CAP_MOT[b.perso][r].length?'':'f';
  const corps=(b.sorti?gzTire(S,'capS'+moi,CAP_SORTI,rg):gzTire(S,'capM'+cle+b.perso+r+moi,P,rg)).replace(/^\{[en][<>]\d\}/,'');
  const intro=gzTire(S,'capI'+moi,CAP_INTRO,rg).replace(/\{n\}/g,b.nom.split(' ')[0]).replace(/\{t\}/g,b.vice?'vice-capitaine':'capitaine').replace(/^./,c=>c.toUpperCase());
  return{nom:b.nom,perso:b.perso,vice:!!b.vice,txt:intro+'« '+corps+' »'}}

/* ================= 21/12 (décision de Juju) : BEAUCOUP DE VARIÉTÉ DANS LES PHRASES DE STRATÉGIE =================
   Une équipe qui joue toujours la même stratégie (c'est le but de la maîtrise) ne doit pas relire les mêmes phrases.
   Toutes ces réserves passent par les mémoires par lecteur (choisir / gzTour / gzTire) : chaque ami fait le tour d'une réserve avant d'en relire une phrase.
   RÈGLE inchangée : le plan d'un club ami n'est jamais nommé (planCache) ; les styles s'appellent désormais « évolutions » dans les textes neufs. */
/* --- « Pourquoi ? » : le bilan du plan (bilanPlan, moteur.js), sans hasard (gzTour) --- */
const BP_TXT={
  vPour:['Le plan a marché.','Le plan a fait son travail.','Le tableau noir avait raison, pour une fois.','Ce qui était dessiné à la craie s\'est vu sur l\'herbe.','Plan respecté, plan récompensé.','La craie a parlé, les crampons ont suivi.','Le plan a tenu ses promesses.','Ce soir, la théorie et la pratique se sont serré la main.','Tout ce qu\'on avait répété s\'est produit. Ou presque.','Mission accomplie pour le tableau noir.','Le plan a payé, et pas en monnaie de singe.'],
  vPourS:['Sans rien contrer, le plan a bien servi vos joueurs.','Un plan sans coup d\'éclat, mais à la bonne taille pour votre équipe.','Pas de contre, mais un plan qui allait bien à vos joueurs.','Le plan n\'a piégé personne ; il a simplement pesé un peu plus lourd que le leur.'],
  vContreS:['Sans être contré, le plan a moins bien servi vos joueurs que le leur.','Pas de piège en face, mais leur plan leur allait mieux que le vôtre.','Le plan n\'a pas été contré ; il a simplement pesé un peu moins lourd que le leur.','Rien de grave au tableau noir : leur plan était juste un peu mieux taillé.'],
  vPourMal:['Le plan était le bon ; le match, beaucoup moins.','Bon plan, mauvaise soirée.','La craie avait raison, les jambes ont eu tort.','Le tableau noir n\'y est pour rien : c\'est sur l\'herbe que ça a coincé.','Le plan était juste. Le reste, beaucoup moins.','On ne reprochera rien au plan. Aux joueurs, peut-être un peu.'],
  vContre:['Le plan s\'est retourné contre vous.','Le tableau noir vous a joué un tour.','La craie a dessiné votre propre piège.','Le plan s\'est fracassé sur le leur.','Ce plan-là vous a coûté cher ce soir.','Ce soir, le tableau noir jouait pour l\'adversaire.','Votre plan a fait exactement ce qu\'ils espéraient.','Mauvais soir pour la craie : le plan s\'est retourné.','On a dessiné les flèches dans le mauvais sens.'],
  vContreBien:['Leur plan pesait plus lourd, mais vos joueurs ont fait le reste.','Le tableau noir était contre vous ; vos joueurs ne l\'ont pas lu.','Plan perdant, joueurs gagnants : le Wood Bowl a ses mystères.','Ils avaient le meilleur plan ; vous aviez de meilleures jambes.','Le plan était perdant, les joueurs ont refusé de perdre.'],
  vEgalBon:['Le plan a bien servi vos joueurs, sans écraser le leur.','Pas de victoire au tableau noir, mais un plan qui allait bien à vos joueurs.','Le plan n\'a battu personne ; il a juste mis vos joueurs dans leur élément.','Aucun plan n\'a pris le dessus, mais le vôtre allait comme un gant à vos joueurs.','Un plan taillé sur mesure : il n\'a rien contré, il a tout servi.','Le plan n\'a pas gagné le duel ; il a fait briller vos joueurs.'],
  vEgalMal:['Les plans se valaient, mais le vôtre vous a coûté sur le terrain.','Égalité au tableau noir, mais le plan a laissé des traces chez vous.','Le duel des plans est nul ; la facture, elle, est pour vous.','Personne n\'a gagné à la craie, mais vous avez payé le prix de votre plan.','Le plan n\'a rien perdu au tableau noir ; il a coûté sur l\'herbe.','Match nul des stratèges, mais votre plan a laissé des bleus.'],
  vEgal:['Le plan n\'a pas fait la différence.','Le plan n\'a ni gagné ni perdu le match.','Ce soir, le tableau noir est resté neutre.','Le plan a fait de la figuration.','Le plan n\'a pesé ni dans un sens ni dans l\'autre.','La craie n\'a rien décidé : tout s\'est joué ailleurs.','Le plan a été un spectateur comme un autre.','Ni coupable, ni héros : le plan est resté discret.','Les tableaux noirs se sont neutralisés.','Le plan n\'a rien changé. Le reste, si.'],
  cContre:['Un stratège lit leur style avant le match : son rapport donne le plan qui contre leur plan probable.','Avant le match, leurs derniers plans disent ce qu\'ils jouent d\'habitude : c\'est le moment de choisir celui qui les contre.','Écoutez votre stratège, ou embauchez-en un : connaître leurs habitudes, c\'est connaître le plan qui les bat.','Un coup d\'œil à leurs derniers matchs avant le coup d\'envoi évite ce genre de surprise.','Leur plan se devinait : la prochaine fois, prenez celui qui le contre.','Pour ne plus être contré : regardez ce qu\'ils jouent souvent, et choisissez le plan qui le bat.','Le meilleur antidote à un contre : savoir avant le match ce qu\'ils vont jouer.','Leur jeu se lit dans leurs derniers matchs : un bon stratège vous le dira.','Un plan bien maîtrisé encaisse mieux les contres : continuez à le roder.','Être contré, ça arrive. Deux fois de suite, ça s\'évite : regardez leurs derniers matchs.'],
  cMur:['Le mur sert à tenir un plus fort : contre un égal, osez un plan qui attaque.','Un mur, c\'est pour résister à plus fort que soi. Contre un égal, mieux vaut attaquer.','Le mur protège, mais il ne marque pas : contre un adversaire à votre portée, osez davantage.','Contre une équipe de votre niveau, le mur ne suffit pas : il faut aussi aller marquer.','Le mur fait des nuls ; pour gagner contre un égal, il faut sortir de derrière les remparts.','Un rempart ne gagne pas les matchs serrés : il les empêche juste d\'être perdus.'],
  solBut:['Au sol : {n} de vos coureurs.','Au ras du gazon, vos coureurs ont marqué {n}.','Le jeu au sol a rapporté {n} à vos coureurs.','Labourage récompensé : {n} pour vos coureurs.','Par le sol, vos coureurs ont trouvé l\'en-but : {n}.'],
  solRien:['Au sol : vos coureurs n\'ont pas marqué.','Le rouleau compresseur a avancé, mais vos coureurs n\'ont pas conclu.','Beaucoup d\'herbe retournée, aucun but de vos coureurs.','Au ras du gazon, vos coureurs sont restés muets.','Le jeu au sol a avancé centimètre par centimètre, sans que vos coureurs ne marquent.','Vos coureurs ont mangé de la pelouse, pas de but.'],
  aerBut:['Par les airs : {n} sur une passe de vos passeurs.','Vos passeurs ont fait pleuvoir le ballon : {n} au bout.','Le ciel était à vous : {n} sur une passe.','Chandelles payantes : {n} sur une passe de vos passeurs.','Le jeu aérien a rapporté {n} sur une passe venue d\'en haut.','Vos passeurs ont visé juste depuis les nuages : {n}.'],
  aerRien:['Par les airs : aucun but sur une passe de vos passeurs.','Beaucoup de ballons en l\'air, aucun n\'est retombé au bon endroit.','Le ciel est resté vide de buts : vos passeurs n\'ont rien trouvé.','Les chandelles sont montées, aucune n\'a fini dans l\'en-but.','Les pigeons ont vu passer beaucoup de ballons, mais pas de but sur une passe.','Jeu aérien sans récompense : vos passeurs ont tiré dans les nuages.'],
  presC:['Le pressing a récupéré des ballons haut, au prix de {c}. Vos joueurs finissent épuisés.','Vous avez harcelé chaque porteur, pour {c}. Les jambes sont lourdes.','La meute a mordu haut, et l\'arbitre a sorti {c}. Repos conseillé.','Pressing de tous les instants, payé {c}. Vos joueurs dorment déjà.','Ballons volés au nez de la relance, mais {c} au passage. Et des jambes en coton.','Ça a mordu, ça a récupéré, ça a pris {c}. Vos joueurs soufflent comme des forges.'],
  pres0:['Le pressing a récupéré des ballons haut. Vos joueurs finissent épuisés.','Vous avez harcelé chaque porteur sans un carton. Les jambes, elles, sont lourdes.','La meute a mordu haut, proprement. Repos conseillé.','Pressing de tous les instants, sans une faute sifflée. Vos joueurs dorment déjà.','Ballons volés au nez de la relance, et l\'arbitre n\'a rien vu à redire. Mais quelle fatigue.','Ça a mordu, ça a récupéré, et sans carton : du travail propre. Épuisant, mais propre.'],
  murTenu:['Le mur a tenu : {n}.','Les remparts n\'ont pas bougé : {n}.','La forteresse a fermé ses portes : {n}.','Le mur a encaissé les assauts : {n}.','Pas une brèche digne de ce nom : {n}.','La digue a résisté : {n}.'],
  murCede:['Le mur a cédé {n} fois.','Les remparts se sont fissurés : {n} brèches.','La forteresse a ouvert ses portes {n} fois.','Le mur a pris l\'eau à {n} reprises.','{n} fois, la herse s\'est levée au mauvais moment.','La digue a lâché {n} fois.'],
  ctrEcl:['Contre éclair : {n}, {b}.','En contre : {n}, {b}.','Vos ripostes : {n}, {b}.','Le piège s\'est refermé : {n}, {b}.','Embuscades tendues : {n}, {b}.','Les contres sont partis : {n}, {b}.'],
  ctrVide:['Ils ont peu attaqué : votre contre-attaque n\'a pas trouvé d\'espace.','Ils n\'ont jamais attaqué assez pour que votre contre puisse mordre.','Votre piège est resté vide : ils ne se sont pas découverts.','Pas d\'espace dans leur dos : votre contre-attaque n\'a rien eu à se mettre sous la dent.','Ils ont gardé le ballon sans s\'exposer : votre embuscade a attendu pour rien.','La porte était entrouverte, mais personne n\'est entré : pas de contre possible.']};
/* --- les « comptes » (gazette.js, analyse) : un plan sans contre --- */
const GZ_SANS_CONTRE={ /* 22/12 (relecture) : toujours « votre plan ({p}) » : le nom du plan peut être féminin ou pluriel */
  pour:['Votre plan ({p}) n\'a croisé ni parade ni proie : au total, il a pesé plus lourd que le leur.','Ni contre ni contré : votre plan ({p}) a simplement pesé un peu plus lourd que le leur.','Votre plan ({p}) n\'a contré personne ; il a juste mieux servi vos joueurs.','Pas de duel au tableau noir, mais votre plan ({p}) a fait pencher la balance.','Sans contre d\'un côté ni de l\'autre, votre plan ({p}) a pris l\'avantage.'],
  contre:['Votre plan ({p}) n\'a croisé ni parade ni proie : au total, le leur a pesé plus lourd.','Ni contre ni contré : votre plan ({p}) a tout de même pesé un peu moins lourd que le leur.','Votre plan ({p}) n\'a pas été contré ; il a juste moins bien servi vos joueurs que le leur.','Pas de duel au tableau noir, mais la balance a penché de leur côté, malgré votre plan ({p}).','Sans contre d\'un côté ni de l\'autre, leur plan a pris l\'avantage sur le vôtre ({p}).'],
  egal:['Votre plan ({p}) n\'a croisé ni parade ni proie : effet normal.','Votre plan ({p}) n\'a rien contré et n\'a pas été contré : match nul au tableau noir.','Ni proie ni prédateur en face de votre plan ({p}) : effet normal.','Votre plan ({p}) a tourné tranquillement, sans duel.']};
/* --- le tableau noir : de nouvelles tournures dans les réserves existantes --- */
(()=>{const A=(L,X)=>X.forEach(t=>{if(!L.includes(t))L.push(t)});
  A(TN_BILAN.bon,['{Mien} : {v} victoire{s} en {n} matchs cette saison. Les tribunes connaissent la chanson par cœur.','{v} victoire{s} en {n} matchs avec {mien} : le genre de chiffre qu\'on encadre au-dessus du bar.','Cette saison, {mien} affiche {v} victoire{s} en {n} matchs. On ne touche à rien.','{Mien} tourne à {v} victoire{s} en {n} matchs : à force de le jouer, on finit par le jouer bien.','{v} victoires en {n} matchs avec {mien} : vos adversaires le voient venir et n\'y peuvent rien.','Avec {mien}, c\'est {v} victoire{s} en {n} matchs. Votre stratège ne sort plus sans le dessin dans sa poche.','{Mien} cette saison : {v} victoire{s} en {n} matchs. Une recette maison, et elle a du goût.','{v} victoire{s} en {n} matchs pour {mien} : le cuisinier ne change pas une soupe qui plaît.','Bilan de {mien} : {v} victoire{s} en {n} matchs. Les remplaçants le récitent même en dormant.','{Mien}, {v} fois vainqueur en {n} sorties : ça commence à ressembler à une marque de fabrique.']);
  A(TN_BILAN.moyen,['{Mien} : {v} victoire{s} en {n} matchs cette saison. Ça tient debout, sans plus.','{v} victoire{s} en {n} matchs avec {mien} : ni triomphe, ni naufrage.','Avec {mien}, vous en êtes à {v} victoire{s} en {n} matchs. Le chantier avance.','{Mien} tourne à {v} victoire{s} en {n} matchs : du solide, pas encore du brillant.','{v} victoires en {n} matchs avec {mien}. On cherche encore la vitesse de croisière.','Bilan de {mien} : {v} victoire{s} en {n} matchs. Le plan a du potentiel, le tableau en témoigne.','{Mien} cette saison : {v} victoire{s} en {n} matchs. Ça demande encore un peu de rodage.','{v} victoire{s} en {n} matchs pour {mien} : le genre de bilan qui fait réfléchir sans faire peur.','{Mien}, {v} victoire{s} en {n} matchs : à mi-chemin entre la recette et l\'expérience.','Avec {mien}, {v} victoire{s} en {n} matchs. Les murs du vestiaire ont vu pire.']);
  A(TN_BILAN.mauvais,['{Mien} : {v} victoire{s} en {n} matchs cette saison. Le tableau noir réclame des vacances.','{v} victoire{s} en {n} matchs avec {mien} : il serait peut-être temps de changer de craie.','Avec {mien}, vous en êtes à {v} victoire{s} en {n} matchs. Les adversaires ont trouvé la clé.','{Mien} tourne à {v} victoire{s} en {n} matchs : à force de le voir, ils l\'ont appris par cœur.','{v} victoire{s} en {n} matchs avec {mien}. L\'éponge du tableau se tient prête.','Bilan de {mien} : {v} victoire{s} en {n} matchs. Le stratège dort mal.','{Mien} cette saison : {v} victoire{s} en {n} matchs. On s\'accroche, mais ça glisse.','{v} victoire{s} en {n} matchs pour {mien} : le vestiaire commence à regarder ailleurs.','{Mien}, {v} victoire{s} en {n} matchs : la fidélité, c\'est beau, mais ça coûte des points.','Avec {mien}, {v} victoire{s} en {n} matchs. Même les supporters dessinent d\'autres flèches sur les murs.']);
  A(TN_COMMENT,['Le stratège a fait encadrer la feuille de match. Ou il l\'a mangée, on n\'a pas bien vu.','Un gamin des tribunes a recopié vos flèches sur un mur. La mairie n\'a pas apprécié.','Le tableau noir a perdu un pied dans la bagarre d\'après-match. Il tient avec un tabouret.','On a retrouvé des flèches à la craie jusque dans les douches.','La craie s\'use plus vite que les crampons, cette saison.','Le soigneur jure qu\'il a vu le tableau bouger tout seul pendant la mi-temps.','« Les flèches, c\'est joli, mais c\'est les jambes qui courent », grogne le cuisinier.','Votre stratège a demandé un deuxième tableau. On lui a donné une ardoise.','Le président a demandé ce que voulaient dire les ronds. Personne n\'a osé lui répondre.','Le tableau noir sera effacé demain. Peut-être.']);
  A(TN_AUTO.haut,['Une équipe qui joue ensemble depuis longtemps, ça se voit : vos joueurs se passent le ballon sans se regarder.','Chez vous, chacun sait où sera l\'autre trois secondes avant lui.','Vos titulaires se connaissent si bien qu\'ils se disputent en silence.','Les mêmes visages, match après match : et sur le terrain, des automatismes de vieille horloge.','Vos joueurs se trouvent d\'instinct : le fruit de longues soirées sur la même pelouse.','On dirait que vos titulaires ont signé un pacte : ils jouent comme un seul gaillard.']);
  A(TN_AUTO.bas,['Vos joueurs se présentent encore les uns aux autres en plein match.','Des appels que personne ne voit, des passes que personne n\'attend : il faut du temps ensemble.','Trop de changements dans l\'équipe : personne ne sait encore où courir.']);
  A(TN_STYLE.pour,['Votre évolution « {s} » a parlé ce soir : on a reconnu votre manière.','L\'évolution « {s} » n\'est pas qu\'un mot au tableau : ce soir, elle a fait la différence.','Le « {s} », votre évolution maison, a mis l\'adversaire mal à l\'aise.','Ce soir, l\'évolution « {s} » a montré pourquoi vous l\'avez choisie.','Votre jeu a désormais un accent, « {s} », et ce soir il s\'est entendu.','On reconnaît votre « {s} » de loin : ce soir, il a pesé.','L\'évolution « {s} » a donné du relief à votre plan habituel.','« {s} » : votre plan a pris de l\'âge, et du caractère.']);
  A(TN_STYLE.contre,['Votre évolution « {s} » a montré son revers : chaque choix a son prix.','L\'évolution « {s} » a coûté plus qu\'elle n\'a rapporté ce soir.','Le revers du « {s} » s\'est payé ce soir : rien n\'est gratuit au tableau noir.','Ce soir, votre « {s} » a joué contre vous.','L\'évolution « {s} » a ses jours sans : c\'en était un.','Le « {s} » vous a donné une identité ; ce soir, il vous a aussi coûté des points.']);
  A(TN_STYLE.leur,['Leur plan avait évolué, ça se voyait : une patte bien à eux.','En face, un plan qui a vécu et qui a pris son propre accent : il a pesé.','Ils ont fait évoluer leur plan à leur façon : votre stratège a pris des notes.','Leur jeu avait des habitudes nouvelles, bien travaillées : ça a fait mal.']);
})();
/* --- le tableau noir : l'IDENTITÉ d'une équipe qui joue toujours le même plan (par famille et par degré de maîtrise) --- */
const TN_FIDELE={
  sol:['Encore le jeu au sol, et encore de la terre sous les ongles : votre équipe ne connaît pas d\'autre chemin vers l\'en-but.','Au ras du gazon, toujours : vos joueurs ont fini par connaître chaque motte de la pelouse.','Le jardinier du stade a abandonné : votre jeu au sol laboure la même ligne à chaque match.','Vos piliers poussent, vos coureurs suivent, le gazon souffre : la routine du jeu au sol.','Votre équipe joue au sol comme on respire : sans y penser, en avançant d\'un pas à chaque fois.','On reconnaît votre jeu au sol de la tribune : une mêlée qui avance, et personne qui lève la tête.','Le ballon n\'a pas quitté l\'herbe de la soirée : votre marque de fabrique.','Vos joueurs ont des genoux verts et des idées claires : au sol, toujours au sol.','Le rouleau compresseur est passé une fois de plus : vos adversaires commencent à s\'y habituer, sans trouver la parade.','Votre jeu au sol, c\'est une recette de grand-mère : simple, lente, et ça nourrit.'],
  aerien:['Encore des ballons dans les nuages : votre équipe a la tête en l\'air, et c\'est voulu.','Vos passeurs visent les étoiles à chaque match ; vos coureurs ont appris à les attraper.','Le ciel du stade connaît vos ballons par leur nom.','Toujours le jeu aérien : les pigeons du quartier ont déménagé.','Vos joueurs ont pris l\'habitude de lever les yeux : c\'est là-haut que tout se passe.','Une chandelle, une course, un but : votre jeu aérien a ses rituels.','Le jeu aérien est devenu une seconde nature : vos passeurs pourraient lancer les yeux bandés.','On reconnaît votre équipe à son ombre portée : des ballons partout dans le ciel.','À force de jouer en l\'air, vos joueurs ont le cou tordu et le sourire aux lèvres.','Votre jeu aérien fait lever la tête aux tribunes à chaque match. Elles en redemandent.'],
  contre:['Encore la contre-attaque : votre équipe attend, patiente, puis mord.','Vos joueurs ont appris à aimer l\'attente : chaque ballon perdu en face est une invitation.','La contre, toujours : vos coureurs dorment debout jusqu\'au moment de partir comme des flèches.','Votre équipe joue en embuscade à chaque match ; l\'adversaire le sait, et tombe quand même dedans.','On reconnaît votre contre de loin : beaucoup de calme, puis un éclair.','Vos joueurs ont la patience d\'un pêcheur : ils laissent venir, ils ferrent.','La contre-attaque est devenue votre langue : on la parle sans accent.','Le piège est toujours le même, et il prend toujours : c\'est tout l\'art de la contre.','Vos coureurs connaissent par cœur la route vers l\'en-but adverse, dans le dos de la défense.','Attendre, attendre, et frapper : votre équipe a fait de la patience une arme.'],
  pressing:['Encore le pressing : vos joueurs mordent à chaque relance, comme d\'habitude.','La meute a repris ses habitudes : harceler, récupérer, recommencer.','Votre pressing ne surprend plus personne ; il fatigue toujours autant.','Vos joueurs pressent comme ils respirent : vite, fort, et sans s\'arrêter.','L\'adversaire relance en tremblant : il sait que votre équipe sera dans ses talons.','Le pressing, encore et toujours : vos jambes souffrent, leurs relances aussi.','On reconnaît votre équipe à son souffle court et à ses ballons volés.','À force de presser, vos joueurs ont des réflexes de chiens de berger.','Votre pressing a ses rituels : trois joueurs sur le porteur, et un sourire carnassier.','Vos joueurs ne savent pas laisser respirer l\'adversaire. C\'est devenu un art.'],
  mur:['Encore le mur : votre équipe ferme les portes, et ne les rouvre qu\'à regret.','Les remparts sont reconstruits à chaque match, pierre par pierre.','Votre mur défensif a ses habitudes : personne ne passe, et tout le monde le sait.','On reconnaît votre équipe à sa muraille : immobile, patiente, têtue.','Vos joueurs ont appris à aimer l\'ennui de l\'adversaire qui cherche une brèche.','Le mur, toujours : vos défenseurs ont des épaules de maçon.','La forteresse est désormais une seconde maison pour vos joueurs.','Votre équipe défend comme d\'autres font la sieste : naturellement.','À force de bâtir des remparts, vos joueurs connaissent chaque pierre par son prénom.','Le mur défensif est devenu votre signature : on le voit, on le contourne, on s\'y cogne quand même.'],
  equilibre:['Encore le plan équilibré : votre équipe ne prend pas de risque, et elle le fait bien.','Ni trop, ni trop peu : votre équipe a fait de la mesure une habitude.','Vos joueurs jouent l\'équilibre comme on marche sur une poutre : sans regarder ses pieds.','Votre équipe ne choisit pas son camp, et c\'est un choix.','On reconnaît votre équipe à sa sagesse : jamais contrée, jamais folle.','La prudence est devenue une seconde peau : votre plan équilibré ne se dément pas.','À force d\'équilibre, vos joueurs tiennent debout même dans la tempête.','Votre plan équilibré ne fait rêver personne, sauf peut-être votre comptable.']};
const TN_PALIER={
  decouvre:['Vos joueurs découvrent encore {mien} : ils comptent leurs pas comme à la leçon de danse.','{Mien} sent encore la peinture fraîche : chaque match l\'apprend un peu mieux.','Pour l\'instant, {mien} est un dessin au tableau ; il deviendra une habitude.','Vos joueurs tâtonnent dans {mien} comme dans une maison neuve, la nuit.','{Mien} est encore tout jeune : il lui faut des matchs, et de la patience.','Les flèches de {mien} sont encore toutes fraîches : on hésite, on se trompe, on apprend.','Chaque match avec {mien} est une leçon : vos joueurs prennent des notes, au crayon.','{Mien} commence à peine à rentrer dans les jambes.'],
  rode:['{Mien} commence à rouler tout seul : vos joueurs n\'ont plus besoin de regarder le tableau.','Match après match, {mien} s\'est installé : on sent une équipe qui sait ce qu\'elle fait.','{Mien} est désormais bien rodé : les automatismes remplacent les consignes.','Vos joueurs ont {mien} dans les jambes : ça se voit à la façon dont ils se placent.','{Mien} n\'est plus un dessin, c\'est une habitude : votre stratège peut ranger sa craie.','À force de le répéter, {mien} est devenu un vieux compagnon.','{Mien} a trouvé son rythme : on n\'invente plus, on joue.'],
  aveugle:['Vos joueurs jouent {mien} les yeux fermés : ils pourraient le réciter à l\'envers.','{Mien} est devenu une seconde nature : même contrés, vos joueurs savent où aller.','On ne vous apprend plus rien sur {mien} : c\'est vous qui pourriez donner des cours.','{Mien}, c\'est votre langue maternelle : la grammaire, les accents, tout.','Vos joueurs connaissent {mien} par cœur, jusqu\'à la place des cailloux sur la pelouse.','{Mien} est rodé comme une vieille charrette : il grince un peu, mais il avance toujours.','Il y a des plans qu\'on joue, et des plans qu\'on est : {mien} fait partie de votre équipe.','Les anciens racontent {mien} aux recrues comme une légende du club.'],
  autre:['Vos joueurs reprennent {mien} là où ils l\'avaient laissé : l\'apprentissage continue.','{Mien} prend ses marques : ni neuf, ni vraiment rodé.','{Mien} s\'apprend match après match : votre équipe est sur la bonne voie.','Encore {mien} : chaque match ajoute une couche de vernis.','{Mien} se rode doucement, comme une paire de crampons neufs.','Vos joueurs commencent à prendre leurs habitudes dans {mien}.']};
/* une variante (signature colorée) : elle rode sa famille */
const TN_VARIANTE=['Votre « {v} » est une variante de {fam} : en la jouant, vos joueurs rodent toute la famille.','« {v} » : la même racine que {fam}, avec une branche de plus.','La variante « {v} » a pris ses quartiers dans votre répertoire, juste à côté de {fam}.','Votre « {v} », c\'est {fam} avec un accent : la famille s\'agrandit.','« {v} » ce soir : une variante qu\'on n\'ouvre qu\'après avoir dompté {fam}.','Votre équipe a sorti « {v} » : on voit qu\'elle connaît {fam} sur le bout des doigts.','« {v} », la variante maison, rappelle à tout le monde d\'où vous venez : {fam}.','La variante « {v} » tient debout parce que {fam} est solide en dessous.'];
const NOM_FAM_TN={sol:'votre jeu au sol',aerien:'votre jeu aérien',contre:'votre contre-attaque',pressing:'votre pressing',mur:'votre mur défensif',equilibre:'votre plan équilibré'};
/* le paragraphe « identité » : quand le club rejoue la même famille de plan qu'au match précédent */
function tnIdentite(S,res,i,moiT,t,mien){const coul=k=>(typeof couleurPlan==='function'&&couleurPlan(k))||'equilibre',c0=coul(t);
  const H=(S.hist||[]).filter(h=>h.d===moiT.id||h.e===moiT.id);const prec=H.length>=2?H[H.length-2]:null;if(!prec)return null;const kk=prec.d===moiT.id?0:1;if(coul(prec.o[kk].t)!==c0)return null;
  const R2=y=>remplir(y,{mien,Mien:tnMaj(mien)});const L=[];
  if(typeof SCHEMAS!=='undefined'&&SCHEMAS[t]&&typeof FAMILLE_V!=='undefined'&&FAMILLE_V[t]&&R()<.5)L.push(remplir(choisir(S,'tnVar',TN_VARIANTE),{v:SCHEMAS[t].nom,fam:NOM_FAM_TN[FAMILLE_V[t]]||'sa famille'}));
  else if(R()<.5)L.push(choisir(S,'tnFi'+c0,TN_FIDELE[c0]||TN_FIDELE.equilibre));
  else{let p='autre';try{if(typeof maitPct==='function'&&MAITRISE_K.on)p=indiceRodage(maitPct(moiT,t))||'autre'}catch(e){}L.push(R2(choisir(S,'tnPa'+p,TN_PALIER[p])))}
  return L.join(' ')}
/* 21/12 : encore des tournures (verdict du plan, contre dans « Pourquoi ? », mi-temps de l'édition commune, bilans du plan) */
const VP_DUEL_CL={pour:['votre plan contrait le leur','votre plan était taillé pour démonter le leur','vous aviez le plan qui bat le leur','votre tableau noir tenait la parade','votre plan était le prédateur du leur','vous les contriez au tableau noir','leur plan était la proie du vôtre','votre craie avait trouvé leur point faible','vous aviez dessiné exactement ce qui les gêne','votre plan leur coupait l\'herbe sous le pied'],
  contre:['leur plan contrait le vôtre','leur plan était taillé pour démonter le vôtre','ils avaient le plan qui bat le vôtre','leur tableau noir tenait la parade','leur plan était le prédateur du vôtre','ils vous contraient au tableau noir','votre plan était la proie du leur','leur craie avait trouvé votre point faible','ils avaient dessiné exactement ce qui vous gêne','leur plan vous coupait l\'herbe sous le pied']};
(()=>{const A=(L,X)=>X.forEach(t=>{if(!L.includes(t))L.push(t)});
  A(VP_TOTAL.pour,['Au tableau des stratèges, la ligne est pour vous.','Les comptes de la craie sont faits : le plan penche de votre côté.','Plan contre plan, c\'est vous qui repartez avec la mise.','Côté tableau noir, la soirée vous appartient.','À la fin, la balance des plans a penché vers vous.','Le combat des tableaux noirs s\'achève à votre avantage.','Si l\'on ne comptait que les plans, vous auriez gagné.','Pesée faite, votre plan l\'emporte.','La craie rend sa sentence : le plan est pour vous.','Votre plan sort vainqueur de la partie d\'échecs.','Sur la feuille du stratège, une croix de votre côté.']);
  A(VP_TOTAL.contre,['Au tableau des stratèges, la ligne est pour eux.','Les comptes de la craie sont faits : le plan penche de leur côté.','Plan contre plan, ce sont eux qui repartent avec la mise.','Côté tableau noir, la soirée leur appartient.','À la fin, la balance des plans a penché vers eux.','Le combat des tableaux noirs s\'achève à leur avantage.','Si l\'on ne comptait que les plans, ils auraient gagné.','Pesée faite, leur plan l\'emporte.','La craie rend sa sentence : le plan est pour eux.','Leur plan sort vainqueur de la partie d\'échecs.','Sur la feuille du stratège, une croix de leur côté.']);
  A(VP_TOTAL.egal,['Les deux tableaux noirs se sont regardés en chiens de faïence.','Au tableau des stratèges, la ligne reste blanche.','Plan contre plan, personne ne repart avec la mise.','La balance des plans n\'a pas bougé d\'un poil.','Pesée faite, les deux plans se valent.','La craie rend sa sentence : match nul entre les plans.','Sur la feuille du stratège, aucune croix de part et d\'autre.','Partie d\'échecs nulle entre les deux tableaux noirs.']);
  A(GAB.miTemps,['Retour des vestiaires : {e} a changé de partition. Ce sera {t}.','Changement de cap à la pause pour {e} : {t}.','{e} sort de la mi-temps avec une autre idée en tête : {t}.','On a entendu des chaises voler dans le vestiaire de {e}. Résultat : {t}.','Le stratège de {e} a retourné son ardoise à la pause : {t}.','Deuxième période, deuxième plan pour {e} : {t}.','{e} change de costume à la mi-temps : {t}.','Le vestiaire de {e} sent la craie fraîche : ce sera {t}.','Nouvelle consigne pour {e} au retour des vestiaires : {t}.']);
  A(BP_TXT.aerBut,['Vos passeurs ont mis le ballon sur orbite : {n}.','Passe haute, réception propre : {n} par les airs.','Le ballon est tombé du ciel au bon endroit : {n}.','Les nuages ont rendu ce qu\'on leur avait confié : {n}.']);
  A(BP_TXT.aerRien,['Vos passeurs ont arrosé le ciel sans faire pousser de but.','Rien n\'est retombé dans l\'en-but : le jeu aérien est resté en l\'air.','Les ballons hauts ont tous trouvé une main adverse ou un pigeon.','Jeu aérien sans atterrissage ce soir.']);
  A(BP_TXT.solBut,['Les crampons dans la boue, vos coureurs ont trouvé le chemin : {n}.','À force de pousser, la ligne a cédé : {n} pour vos coureurs.','Le jeu au sol a fini par percer : {n} de vos coureurs.','Pied à pied jusqu\'à l\'en-but : {n} pour vos coureurs.']);
  A(BP_TXT.solRien,['Le jeu au sol a buté sur la dernière ligne, sans but de vos coureurs.','Vos coureurs ont poussé jusqu\'au bout, sans franchir la ligne.','Beaucoup de terrain gagné, mais aucun coureur n\'a conclu.','La mêlée a avancé, l\'en-but est resté vierge.']);
  A(BP_TXT.murTenu,['Rien à signaler sur les remparts : {n}.','Le mur a fait le dos rond : {n}.','Les maçons peuvent être fiers : {n}.','La herse est restée baissée : {n}.']);
  A(BP_TXT.murCede,['Des pierres sont tombées des remparts : {n} buts encaissés, c\'est trop.','Le mur s\'est lézardé {n} fois.','La citadelle a été prise d\'assaut {n} fois.','Le rempart a laissé passer {n} buts.']);
  A(BP_TXT.pres0,['La pression haute a payé sans un coup de sifflet de trop. Les jambes, elles, ont trinqué.','Vos joueurs ont étouffé la relance adverse, proprement. Ils sont rincés.','Un pressing sans bavure, mais pas sans sueur.','Les chiens ont été lâchés, et ils sont revenus bredouilles de cartons. Mais crevés.']);
  A(BP_TXT.presC,['La pression haute a payé, avec {c} en souvenir. Les jambes ont trinqué.','Vos joueurs ont étouffé la relance adverse, en récoltant {c}. Ils sont rincés.','Un pressing efficace, mais {c} et des jambes de plomb.','Les chiens ont été lâchés : {c} et une grosse fatigue au retour.']);
  A(BP_TXT.ctrEcl,['Vos contres : {n}, {b} au bout.','La riposte a fonctionné : {n}, {b}.','Patience récompensée : {n}, {b}.','Le piège à loups a claqué : {n}, {b}.']);
})();
/* 21/12 : le duel des plans sans contre (analyse), pour une équipe fidèle à son plan */
(()=>{const A=(L,X)=>X.forEach(t=>{if(!L.includes(t))L.push(t)});
  A(GZ_PLAN.tacPs,["{va} n'avait pas d'ennemi en face, mais {lb} servait mieux leur équipe.","Pas de piège ce soir : simplement, {lb} allait mieux à leurs joueurs que {va} aux vôtres.","{lb} et {va} ne se sont pas croisés ; le leur tirait juste mieux parti de leur effectif.","Aucun contre, mais {lb} collait à leurs joueurs comme un gant : avantage pour eux.","{va} a joué sans encombre, mais {lb} était mieux taillé pour leur équipe.","Ni proie ni prédateur : {lb} servait mieux les siens que {va} les vôtres."]);
  A(GZ_PLAN.tacGs,["{va} n'avait pas d'ennemi en face, et il servait mieux votre équipe que {lb} la leur.","Pas de piège ce soir : simplement, {va} allait mieux à vos joueurs que {lb} aux leurs.","{va} et {lb} ne se sont pas croisés ; le vôtre tirait juste mieux parti de votre effectif.","Aucun contre, mais {va} collait à vos joueurs comme un gant : avantage pour vous.","{lb} a joué sans encombre, mais {va} était mieux taillé pour votre équipe.","Ni proie ni prédateur : {va} servait mieux les vôtres que {lb} les leurs."]);
})();

/* ================= 27/12 (Juju) : LA GAZETTE DES JOURNÉES DE COUPE =================
   Un numéro court : le match de coupe (récit, notes, « Pourquoi ? », comptes du club) et les autres affiches du tour ; ou, pour un club au repos, une seule page.
   Aucun texte du championnat ici (ni points, ni classement, ni rubriques). Peu de phrases, chacune vraie dans sa situation : {a} = l'adversaire, {s} = le score
   (le nôtre d'abord), {v} le même, le leur d'abord, {t} / {tv} = les coups de pied au but, {r} = le tour suivant, {g} = la prime touchée, {k} = le nom de la coupe. */
const GZ_COUPE={
  passe:{titre:['Direction {r} !','Rendez-vous pour {r}','La route continue : place à {r}'],
    chapo:['{s} contre {a} : vous passez le tour et empochez {g} po.','{a} rentre à la maison, vous continuez. {s}, et {g} po de prime dans la caisse.','Une manche de moins avant le trophée : {s} contre {a}, et {g} po de prime.'],
    chapo0:['{s} contre {a} : vous passez le tour.','{a} rentre à la maison, vous continuez : {s}.'],
    chapoT:['{s} contre {a} au coup de sifflet, puis {t} aux coups de pied au but : vous passez en serrant les dents.','Rien n\'a séparé les deux équipes ({s}), sauf les coups de pied au but : {t} pour vous.']},
  sort:{titre:['La coupe s\'arrête là','Fin du voyage en coupe','La coupe, ce sera pour l\'an prochain'],
    chapo:['{a} l\'emporte {v} : vous quittez la coupe. Il reste le championnat.','{a} passe, pas vous : {v}. Au prochain tour, vos joueurs auront une journée blanche pour souffler.','Battus {v} par {a}, vous regarderez la suite depuis la buvette.'],
    chapoT:['{s} contre {a}, puis {tv} pour eux aux coups de pied au but : la coupe s\'arrête sur le fil.']},
  gagne:{titre:['La {k} est à vous !','La {k} rentre à la maison'],
    chapo:['{s} contre {a} en finale : vous soulevez la {k} et touchez {g} po de plus.','{a} s\'incline {s} en finale. Le trophée est à vous, avec {g} po de prime.'],
    chapoT:['{s} contre {a}, puis {t} aux coups de pied au but : la {k} est à vous, au bout du suspense, avec {g} po de prime.']},
  perdF:{titre:['Finalistes, la tête haute','Si près du trophée'],
    chapo:['{a} l\'emporte {v} : la {k} vous échappe en finale. Votre parcours vous aura tout de même rapporté {tot} po.'],
    chapoT:['{s} contre {a}, puis {tv} pour eux aux coups de pied au but : la {k} vous échappe d\'un rien. Votre parcours vous aura tout de même rapporté {tot} po.']},
  blanche:{titre:['Journée blanche','Une semaine pour souffler','Pas de match, pas de bleus'],
    chapo:['Pas de match pour vous cette semaine : la coupe s\'est jouée sans vous. Vos joueurs se sont entraînés et ont repris des forces.','La coupe occupait les terrains, vous aviez congé. Entraînement léger dans les jambes, longue sieste ensuite.','Pendant que d\'autres se battaient pour la coupe, vos joueurs ont soigné leurs bosses et travaillé leurs gammes.']},
  breve:['Le trophée a été astiqué deux fois cette semaine. On ne sait jamais.','Les jours de coupe, la buvette ouvre une heure plus tôt.','Un supporter a apporté sa propre coupe, au cas où. Elle contenait de la soupe.','Le gardien du trophée dort avec. Il assure que c\'est pour la sécurité.']};
const gzMaj1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const nomCoupeS=S=>S.coupe&&S.coupe.royaumes?'Coupe des Contrées lointaines':'Coupe du Gourdin';
/* ce que le parcours a rapporté en tout à un club (gains totaux de COUPE_K) */
function gainParcours(S,der){const G_=COUPE_K.gains,k=divDe(S).argent*(S.coupe&&S.coupe.royaumes?2:1);return Math.round((der===0?G_.finale:der===1?G_.demi:0)*k)}
function gazetteCoupe(S,moi,res,o,cup,vue){const i=res.dom===moi.id?0:1,m=vue.mien,A=equipeCoupe(S,i?res.dom:res.ext),gagne=m.gagne,der=cup.der;
  const cas=gagne?(der===0?'gagne':'passe'):der===0?'perdF':'sort',T=GZ_COUPE[cas],suite=(S.coupe.plan[S.coupe.plan.length-der]||{}).nom;
  const tab=m.tab?(i?[m.tab[1],m.tab[0]]:m.tab):null,rem=t=>remplir(t,{a:A.court,s:res.score[i]+' à '+res.score[1-i],v:res.score[1-i]+' à '+res.score[i],t:tab?tab[0]+' à '+tab[1]:'',tv:tab?tab[1]+' à '+tab[0]:'',r:suite?nomTourCoupe(suite):'la suite',g:vue.gain,k:nomCoupeS(S),tot:gainParcours(S,der)});
  const art=articleDe(S,res,o.cache),paras=art.paras.map(p=>{const q={m:p.m,t:p.t};if(p.bl){q.bl=p.bl;if(p.v){q.v=p.v;q.vNous=p.c!==i}}if(p.sig){q.sig=true;q.nous=p.c===i}if(p.but!==undefined){q.but=p.but;q.nous=p.c===i}if(p.k){q.k=p.k;q.nous=p.c===i}if(p.j)q.j=p.j;if(p.ek)q.ek=p.ek;return q});
  const pq=typeof expliquerMatch==='function'?expliquerMatch(S,res,i):null,choix=choixComptes(S,res,i);
  const g={feuille:feuilleDirect(res,i),saison:S.saison,jour:o.jour,coupeJ:{tour:cup.tour,joue:true},article:{titre:rem(choisir(S,'cpT'+cas,T.titre)),score:(i?A.court:moi.court)+' '+res.score[0]+' – '+res.score[1]+' '+(i?moi.court:A.court),chapo:rem(choisir(S,'cpC'+cas+(tab?'t':''),tab?T.chapoT:gagne&&!vue.gain&&T.chapo0?T.chapo0:T.chapo)),paras,bilan:bilanCasse(res),choix,histo:null},
    pourquoi:pq,tournant:tournantDe(S,res,i,pq),coulisses:null,rubriques:null,notes:res.joueurs[i].slice().sort((a,b)=>b.note-a.note).map(j=>({nom:j.nom,poste:j.poste,note:j.note,com:commentaire(j)})),homme:hommeDe(S,res,moi.id),
    ailleurs:[],matchs:null,mini:null,prochain:null,infirmerie:o.infirmerie,comptes:o.comptes,solde:o.solde,pop:o.pop,vente:o.vente,breve:choisir(S,'cpB',GZ_COUPE.breve),victoire:gagne?1:-1,recits:null,tableau:null,coupe:vue};
  try{g.bref=gzBref(S,res,i,pq,choix)}catch(e){}
  return corrigerObjet({teams:S.teams.slice().concat(S.coupe.invites)},g)}
/* un club au repos : une page */
function gazetteBlanche(S,moi,cup,vue,jour,infirmerie){const T=GZ_COUPE.blanche;
  return gazetteAPart(S,S.multi?moi.id:null,jour*131+moi.id*17,()=>corrigerObjet({teams:S.teams.slice().concat(S.coupe.invites)},{saison:S.saison,jour,coupeJ:{tour:cup.tour,joue:false},article:{titre:choisir(S,'cpTb',T.titre),score:'',chapo:choisir(S,'cpCb',T.chapo),paras:[],choix:[],histo:null},
    pourquoi:null,notes:[],homme:null,ailleurs:[],matchs:null,mini:null,infirmerie:infirmerie.concat(((g=>{const L=g.lignesGaz||[];g.lignesGaz=null;return L})(G(S,moi)))),comptes:[],solde:moi.or,pop:null,vente:null,breve:choisir(S,'cpB',GZ_COUPE.breve),victoire:0,recits:null,tableau:null,coupe:vue}))}
/* l'édition commune de la ligue, un jour de coupe */
function communeCoupe(S,cup,jour,C){return gazetteAPart(S,'c',jour*131+999,()=>{const cl=classement(S);return corrigerObjet({teams:S.teams.slice().concat(S.coupe.invites)},{saison:S.saison,jour,coupeJ:{tour:cup.tour},
  matchs:cup.resultats.map((r,k)=>{const a=articleDe(S,r,C),A=equipeCoupe(S,r.dom),B=equipeCoupe(S,r.ext),m=cup.matchs[k];
    return{dom:r.dom,ext:r.ext,nomDom:A.court,nomExt:B.court,cd:A.couleur,ce:B.couleur,score:r.score,tab:m.tab||null,titre:(m.v===r.dom?A:B).court+(cup.fin?' remporte la '+nomCoupeS(S):' passe')+(m.tab?' aux coups de pied au but':''),chapo:a.chapo,
      paras:a.paras.map(p=>{const q={m:p.m,t:p.t};if(p.bl)q.bl=p.bl;if(p.but!==undefined){q.but=p.but;q.c=p.c}return q}),homme:hommeDe(S,r,-1),public:r.public}}),
  classement:cl.map((T,k)=>({rang:k+1,id:T.id,nom:T.court,couleur:T.couleur,j:T.j,g:T.g,n:T.n,p:T.p,bp:T.bp,bc:T.bc,pts:T.pts})),breve:choisir(S,'cpB',GZ_COUPE.breve),recits:null,tableau:[],coupe:{tour:cup.tour,matchs:cup.matchs,fin:cup.fin}})})}

/* 28/12 (audit) : la feuille du match, pour le direct en images : les six titulaires puis les entrés en jeu, à moi d'abord. Aucun tirage. */
const feuilleDirect=(res,i)=>[i,1-i].map(k=>(res.joueurs[k]||[]).slice(0,10).map(j=>({nom:j.nom,race:j.race,tete:j.tete,poste:j.poste})));
