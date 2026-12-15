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
    ["{p} arme le bras et envoie une passe lobée ; ","Passe à ras de terre de {p} ; ","{p} trouve un angle impossible ; ","D'une passe en cloche, {p} lance l'attaque ; ","{p} se débarrasse de la balle juste avant d'être aplati ; ","{p} lance par-dessus la mêlée ; ","{p} glisse la balle entre deux paires de jambes ; ","{p} fixe la défense puis décale ; ","Sur un coup de génie de {p}, la balle file vers l'aile ; ","{p}, sans regarder, balance la balle vers l'avant ; ","{p} enroule une passe que les bardes chanteront longtemps ; ","Passe éclair de {p} ; ","{p} lance de toutes ses forces, en fermant les yeux ; ","{p} attend le dernier moment, puis libère la balle ; ","Longue passe de {p} d'un bout à l'autre du terrain ; ","{p} feinte de courir et lance ; "],
    ["{j} la cueille en pleine course et marque.","{j} n'a plus qu'à pousser la balle dans l'en-but.","{j} capte d'une main et file marquer.","{j} plonge, attrape, marque. Tout dans le même geste.","{j} contrôle de la poitrine et conclut.","{j} remercie d'un hochement de tête et aplatit.","{j} s'envole pour la saisir et retombe dans l'en-but.","{j} jongle deux fois, rattrape et marque.","{j} la reçoit sur le casque, puis dans les bras, puis dans l'en-but.","{j} termine le travail sans se poser de questions.","{j} conclut, puis désigne {p} du doigt pour partager la gloire.","{j} n'a qu'à courir. Il court. Il marque.","{j} l'attrape du bout des doigts et marque en équilibre.","{j} s'en saisit avant deux défenseurs {da} et marque.","{j} la bloque contre son ventre et fonce marquer.","{j} la récupère au rebond et va marquer."]
  ],
  occasion:[
    ["{j} se présente seul face à l'en-but","{j} file vers la ligne","{j} baisse l'épaule et fonce","{j} part en feintes","{j} récupère une balle en or","{j} s'échappe sur l'aile","{j} a la balle et le champ libre","{j} tente un coup de génie","{j} part à l'abordage","{j} déborde toute la défense","{j} surgit près de la ligne","{j} intercepte une passe {da}"],
    [", mais glisse sur une flaque suspecte.",", mais la balle lui file entre les doigts.",", mais se fait rattraper par un défenseur {da} en sabots.",", mais oublie de lever la tête et percute un poteau.",", mais s'arrête pour discuter avec un supporter.",", mais trébuche sur un casque abandonné.",", mais un défenseur {da} sort de nulle part et l'arrête.",", mais sa passe finit dans les mains de l'arbitre.",", mais lance si fort que la balle sort du stade.",", mais se retourne pour vérifier qu'on le regarde. Trop tard.",", mais la défense {da} referme la porte au dernier moment.",", mais s'emmêle les pieds de façon spectaculaire.",", mais un chien errant lui vole la balle.",", mais célèbre trop tôt et se fait reprendre la balle.",", mais trois défenseurs {da} lui tombent dessus en même temps.",", mais son lacet a d'autres projets."]
  ],
  sonne:[
    ["{j} envoie un coup d'épaule à {v}","{j} percute {v} de plein fouet","{j} décroche une gifle monumentale à {v}","{j} plaque {v} contre la palissade","{j} renverse {v} comme une quille","{j} offre un coup de casque à {v}","{j} s'assoit littéralement sur {v}","{j} cueille {v} au menton","{j} rentre dans {v} à pleine vitesse","{j} attrape {v} par le col et le secoue"],
    [", qui voit des étoiles un bon moment.",", qui reste au sol en fredonnant une berceuse.",", qui se relève en appelant sa mère.",", qui se relève et repart du mauvais côté.",", qui demande à l'arbitre de noter la plaque du chariot.",". Sonné, {v} reste quand même sur le terrain.",", qui met trois minutes à retrouver ses jambes.",", qui jure avoir vu un dragon.",", qui tient debout par pure fierté.",", qui compte les nuages avant de se relever.",", qui salue un poteau en le prenant pour son entraîneur.",", qui continue de jouer avec un regard très lointain."]
  ],
  blesse:[
    ["{j} retombe de tout son poids sur {v}","{j} broie {v} dans un plaquage","{j} fauche {v} à hauteur de genoux","{j} piétine {v}, « sans le faire exprès », dit-il","{j} écrase {v} contre un poteau","{j} tord le bras de {v}","{j} percute {v} en pleine course","{j} envoie {v} dans la tribune"],
    [". Sortie sur civière : {n} d'absence.",". Le guérisseur annonce {n} d'absence.",". {v} est évacué en brouette, absent pour {n}.",". Diagnostic du rebouteux : {n} au repos.",". {v} quitte le terrain en boitant, pour {n}.",". On le reverra dans {n}, avec un bandage.",". Les brancardiers, ravis, l'emportent pour {n}.",". {v} manquera {n}, et une partie de sa dignité."]
  ],
  jaune:[
    ["Carton jaune pour {j}","L'arbitre sort le jaune devant {j}","Avertissement pour {j}","{j} écope d'un jaune","Jaune pour {j}","L'arbitre note {j} dans son petit carnet"],
    [", coupable d'un croc-en-jambe vicieux.",", pour un coup de coude « involontaire ».",", après une morsure bien placée.",", pour avoir contesté avec un gourdin.",", pour avoir tiré un maillot jusqu'à le déchirer.",", pour une simulation digne du théâtre royal.",", qui avait confondu un genou et le ballon.",", pour avoir insulté l'arbitre en trois langues.",", pour un plaquage avec vingt pas d'élan.",", pour avoir chatouillé un adversaire pendant une mêlée.",", pour avoir caché la balle dans le casque d'un adversaire.",", pour un coup de tête qui a résonné jusqu'à la buvette."]
  ],
  ctx_ouvre:[["{e} ouvre le score","Premier sang pour {e}","{e} frappe le premier","Le tableau s'anime pour {e}","{e} prend les devants","{e} débloque la situation","{e} fait sauter le verrou","{e} allume la première mèche","{e} trouve la faille la première","Premier but du match pour {e}","{e} dégaine le premier"],[" : {s}."," : {s}, et le public se réveille."," : {s}, ça y est."," : {s}. Il était temps."," : {s}. Les tribunes sortent de leur sieste."," : {s}, et la buvette se vide d'un coup."," : {s}. Enfin quelque chose à raconter."," : {s}, au grand soulagement des parieurs."," : {s}. {a} n'a rien vu venir."," : {s}, et un tambour se met à battre."," : {s}. Les mouchoirs s'agitent en tribune."]],
  ctx_egalise:[["Tout est à refaire","{e} égalise","Retour à égalité","{e} recolle au score","{e} remet les compteurs à zéro","{e} revient à hauteur","{e} répond aussitôt","{e} rétablit l'équilibre","{e} efface son retard","Égalisation {de}"],[" : {s}."," : {s}, le match est relancé."," : {s}, et ça repart pour un tour."," : {s}. On efface tout et on recommence."," : {s}, le public ne sait plus pour qui crier."," : {s}. Les parieurs déchirent leurs tickets."," : {s}, et l'entraîneur {da} mâchonne son chapeau."," : {s}, et tout le stade se lève."]],
  ctx_avantage:[["{e} repasse devant","{e} prend l'avantage","{e} reprend la main","{e} fait pencher la balance","{e} passe devant","{e} prend les commandes","{e} renverse la vapeur","{e} reprend un temps d'avance"],[" : {s}."," : {s}, et ça se tend."," : {s}. Rien n'est joué."," : {s}. Le banc {da} se prend la tête à deux mains."," : {s}, et la tension monte d'un cran."," : {s}. Les ongles des supporters raccourcissent."," : {s}. Il reste du temps, et beaucoup de coups à donner."," : {s}. Quelqu'un en tribune a déjà commencé à chanter."]],
  ctx_ecart:[["{e} creuse l'écart","Le break pour {e}","{e} enfonce le clou","{e} s'envole","{e} prend le large","{e} déroule","{e} accélère","{e} met de la distance","{e} file vers la victoire","{e} ajoute une ligne au tableau"],[" : {s}."," : {s}. Ça sent le sapin pour {a}."," : {s}, et les supporters {da} rangent leurs drapeaux."," : {s}. {a} cherche ses jambes."," : {s}. Les supporters {da} regardent leurs chaussures."," : {s}, et quelqu'un en tribune réclame un remboursement."," : {s}. {a} ne sait plus où donner de la tête."," : {s}. Le gardien du stade commence à ranger les bancs."," : {s}, et la fanfare {de} attaque un air de fête."," : {s}. On sent {a} au bord de la rupture."," : {s}. Le reste ressemble à une formalité."," : {s}, et le bookmaker du coin ferme boutique."]],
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
  tardif:["{W} arrache tout au bout du temps","Coup de massue final pour {L}","Le but de la dernière chance pour {W}","{W} y a cru jusqu'au bout","Au bout du suspense, {W}"],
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
Object.keys(VERDICTS).forEach(k=>VERDICTS[k]=VERDICTS[k].map(t=>t.replace(/le brutball/g,'le Wood Bowl')));

/* assemble une phrase morceau par morceau, en évitant les morceaux vus récemment */
function composer(S,cat,table){
  const parts=(table||COMPO)[cat];
  return parts.map((pool,k)=>choisir(S,'C'+cat+k+'_',pool)).join('');
}
function variante(S,cat,pool,table,part){
  const T=table||COMPO;
  const p=part||({sonne:.8,ctx_ecart:.8,ctx_ouvre:.8,ctx_egalise:.75,ctx_avantage:.75,ctx_reduit:.75,blesse:.7,jaune:.7}[cat]||.6);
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
  'att-':["Rien ne passait : {o} seulement.","Votre attaque s'est cassé les dents sur leur défense ({o}).","Vos porteurs de balle ont fini le match sous un tas de cogneurs : {o}.","Panne sèche devant : {o}, et beaucoup de frustration."],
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
const PART_F=['évacué','sonné','suspendu','expulsé','renvoyé','averti','aplati','plié','piétiné','surpris','blessé','guéri','vexé','désolé','assommé','démoli','retourné','fracassé','cueilli','remarqué','marqué de près','sorti','parti','reparti','arrivé','aperçu','déguisé','épuisé','rincé','privé','seul','condamné','étendu','couché','retrouvé','resté','tombé','coiffé','fatigué','furieux','heureux','prêt'];
const FEM_IRR={furieux:'furieuse',heureux:'heureuse'};
function sexeDe(S,nom){if(!nom)return null;if(S._sexe&&S._sexe[nom])return S._sexe[nom];for(const T of S.teams){const p=T.joueurs.find(x=>x.nom===nom);if(p)return p.sexe||'m'}return 'm'}
const IMPERS=/\b([Ii]l)( (?:était temps|est temps|faisait|fait (?:froid|chaud|beau|nuit)|pleuvait|pleut|neigeait|y a|y avait|y eut|faut|fallait|faudra|reste|restait|paraît|semble que|s'agit|vaut mieux|suffit))/g;
function auFeminin(t){
  t=t.replace(IMPERS,(m,a,b)=>(a==='Il'?'§I':'§i')+b);
  t=t.replace(/s'il\b/g,'§S');
  t=t.replace(/\bIl\b/g,'Elle').replace(/\bil\b/g,'elle').replace(/\blui-même\b/g,'elle-même').replace(/\bSeul\b/g,'Seule');
  PART_F.forEach(w=>{const f=FEM_IRR[w]||(w.endsWith('é')||w.endsWith('i')||w.endsWith('u')||w.endsWith('t')||w.endsWith('l')?w+'e':w.endsWith('s')?w+'e':w);t=t.replace(new RegExp('\\b'+w+'(?=[ .,!;:]|$)','g'),f)});
  t=t.replace(/§I/g,'Il').replace(/§i/g,'il').replace(/§S/g,"s'il");
  return t.replace(/\bce joueur\b/g,'cette joueuse').replace(/\bun joueur\b/g,'une joueuse');
}
(function(){
  const base=phraseEvt;
  phraseEvt=function(S,res,e,prev){
    const t=base(S,res,e,prev);
    const sj=sexeDe(S,e.j),autres=[e.v,e.f].filter(Boolean).map(n=>sexeDe(S,n));
    /* on n'accorde que si toutes les personnes nommées sont des joueuses, pour ne pas fausser un « il » qui désigne l'autre */
    if(sj==='f'&&autres.every(x=>x==='f'))return auFeminin(t);
    if(!e.j&&e.v&&sexeDe(S,e.v)==='f')return auFeminin(t);
    return t;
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
  const tire=(cat,pool)=>{const vus=mem[cat]||(mem[cat]=[]);let L=pool.map((_,k)=>k).filter(k=>!vus.includes(k));if(!L.length){vus.length=0;L=pool.map((_,k)=>k)}const k=pk(L);vus.push(k);if(vus.length>40)vus.shift();return pool[k]};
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
  const TIC={orque:["GRAAAH. Pardon. ","",""],nain:["Par ma barbe, ","",""],elfe:["Naturellement, ","",""],elfenoir:["","Hmm. ",""],gobelin:["Hé hé. ","",""],humain:["","",""],halfelin:["Avec une tranche de cake, ","Mmh. ",""]};
  const nb=situ==='touche'||situ==='remontada'?1:situ==='triple'||situ==='expulse'||situ==='raclee'?2:2;
  const qr=[];
  if(situ!==r){const pool=ITW[situ].slice();for(let k=0;k<nb&&pool.length;k++)qr.push(pool.splice(Math.floor(rg()*pool.length),1)[0])}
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
  if(serie>=3&&hist[hist.length-1]==='v')chiffres.push({n:serie,t:'victoires de suite pour '+M.court+'. '+pk(['Les bookmakers commencent à transpirer.','On commence à tailler des statues.','Le président a fait repeindre le blason.','Plus personne ne veut parier contre eux.','La buvette a doublé ses commandes de mousse.']),p:3});
  else if(invaincu>=4)chiffres.push({n:invaincu,t:'matchs sans défaite pour '+M.court+'. '+pk(['Quelqu\'un a pensé à remercier le cordonnier ?','Les supporters n\'osent plus changer de chaussettes.','Le capitaine refuse de se couper la barbe tant que ça dure.','On touche du bois, beaucoup de bois.']),p:2});
  if(disette>=4)chiffres.push({n:disette,t:'matchs sans victoire pour '+M.court+'. '+pk(['Les supporters ont ressorti les cierges.','On murmure qu\'un sorcier a jeté un sort sur les poteaux.','Le président a fait venir un rebouteux. Pour l\'équipe entière.','La buvette propose désormais une tisane « courage ».','Même le chat du stade ne regarde plus les matchs.']),p:3});
  if(serie>=3&&hist[hist.length-1]==='d')chiffres.push({n:serie,t:'défaites d\'affilée. '+pk(['Au vestiaire, on ne parle plus, on soupire.','L\'entraîneur dort au stade, pour réfléchir. Ou pour ne pas rentrer.','Les supporters ont changé de chant : c\'est maintenant une complainte.','On a retrouvé le capitaine en train de parler aux poteaux.']),p:3});
  const tous=[].concat(...S.teams.map(T=>T.joueurs.filter(p=>!p.mort).map(p=>({p,T}))));
  const topB=tous.slice().sort((a,b)=>(b.p.sb||0)-(a.p.sb||0))[0];
  if(topB&&topB.p.sb>=4)chiffres.push({n:topB.p.sb,t:'buts cette saison pour '+topB.p.nom+' ('+topB.T.court+'), meilleur'+(topB.p.sexe==='f'?'e buteuse':' buteur')+' de la ligue.',p:1});
  const bless=res.st[0].blSubies+res.st[1].blSubies;if(bless>=3)chiffres.push({n:bless,t:'joueurs sortis sur civière pendant ce seul match. '+pk(['Le syndicat des brancardiers demande une prime.','Le guérisseur a dû emprunter des bandages au marchand de saucisses.','On manque de civières : certains sont partis en brouette.','L\'infirmerie affiche complet.']),p:2});
  chiffres.push({n:res.public.toLocaleString('fr-FR'),t:'spectateurs au stade, '+pk(['dont trois qui regardaient vraiment le match.','sans compter le chien qui a traversé le terrain en seconde mi-temps.','et pas un seul siège en état de marche à la fin.','pour une recette engloutie en tourtes à la buvette.']),p:0});
  if(M.pop>=80)chiffres.push({n:M.pop,t:'sur 100 : la ferveur du public '+deN(M.court)+'. '+pk(['On a vu des enfants se faire tatouer le blason.','Les tribunes chantent encore le lendemain matin.','Un supporter a renommé son cochon en l\'honneur du capitaine.','Les billets se revendent au prix d\'une vache.']),p:1});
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
  const rang=classement(S).findIndex(T=>T.id===moi)+1;
  const sujets=[r];if(res.consigne[i]==='brutal')sujets.push('brutal');if(res.consigne[i]==='prudent')sujets.push('prudent');if(res.pot[i])sujets.push('pot');if(S.jour>=3&&rang===1)sujets.push('haut');if(S.jour>=3&&rang===S.teams.length)sujets.push('bas');
  const lettres=[];const s1=pk(sujets);lettres.push(s1);if(sujets.length>1&&rg()<.6){const s2=pk(sujets.filter(s=>s!==s1));lettres.push(s2)}
  R0.push({id:'courrier',titre:'Le courrier des lecteurs',lettres:lettres.map(s=>({t:F(tire('let'+s,LET[s]),{best:best?best.nom:'notre capitaine',flop:flop?flop.nom:'le remplaçant',poste:best?best.poste.toLowerCase():'cogneur'}),sign:tire('sign',SIGN)})),poids:2});
  /* les bruits de taverne */
  const cl=classement(S);const autres=cl.filter(T=>T.id!==moi);
  const tete=autres[0],lanterne=autres[autres.length-1];
  const star=tous.filter(z=>z.T.id!==moi).sort((a,b)=>puissance(b.p)-puissance(a.p))[0];
  const BRUITS=[];
  if(star)BRUITS.push(F(pk(['On murmure que {s} ({c}) aurait été vu{e} à la terrasse d\'une auberge avec un recruteur. Ou avec sa cousine. Les témoins ne sont pas d\'accord.','{s} ({c}) aurait refusé une offre mirifique : trois cochons et un moulin. Son agent est inconsolable.','On aurait vu {s} ({c}) s\'entraîner seul{e} à l\'aube. Ou rentrer de la taverne. L\'heure est la même.','{s} ({c}) réclamerait une augmentation, payable en tourtes.','Un club rival aurait envoyé des fleurs à {s} ({c}). Avec un contrat caché dans le bouquet.']),{s:star.p.nom,c:star.T.court,e:star.p.sexe==='f'?'e':''}));
  if(lanterne&&S.jour>=3)BRUITS.push(F(pk(['Chez {c}, le président aurait offert un nouveau balai à l\'entraîneur. Dans le milieu, on appelle ça un avertissement.','À {c}, l\'entraîneur aurait demandé une bougie de plus pour son bureau. Il y passe ses nuits.','Le président {dc} aurait consulté une diseuse de bonne aventure. Elle a refusé de lire la suite.','On aurait vu l\'entraîneur {dc} lire les petites annonces. Rubrique « emplois ».']),{c:lanterne.court,dc:deN(lanterne.court)}));
  if(tete&&S.jour>=3)BRUITS.push(F(pk(['{c} aurait commandé ses médailles avant la fin de la saison. Le forgeron confirme, et propose une remise pour le deuxième.','Le président {dc} aurait déjà réservé la taverne pour la fête du titre. Le tavernier demande un acompte.','On dit que {c} a fait agrandir l\'armoire à trophées. Elle était vide, mais quand même.','Un barde composerait déjà la chanson du titre {dc}. Il lui manque juste la fin.']),{c:tete.court,dc:deN(tete.court)}));
  BRUITS.push(pk(['Un célèbre alchimiste prétend avoir inventé une potion qui rend la balle plus facile à attraper. Il l\'a bue. Il cherche maintenant ses mains.','Les marchands de chopes annoncent une hausse des prix. Le public annonce une hausse des jets de chopes.','Un ancien arbitre publie ses mémoires. Le livre est vendu avec une bourse vide, pour l\'authenticité.','La ligue envisagerait d\'interdire les catapultes en tribune. Les supporters orques ont déjà lancé une pétition, et une pierre.','Un barde prépare une ballade sur la saison en cours. Il attend de savoir qui meurt pour finir le troisième couplet.','Le comité des arbitres se réunira la semaine prochaine. À huis clos, et avec une escorte.','On aurait aperçu un troll rôder autour des terrains d\'entraînement. Personne n\'a osé lui demander s\'il cherchait un club.']));
  const nbB=Math.min(BRUITS.length,2);const bruits=[];const bb=BRUITS.slice();for(let k=0;k<nbB;k++)bruits.push(bb.splice(Math.floor(rg()*bb.length),1)[0]);
  R0.push({id:'bruits',titre:'Bruits de taverne',lignes:bruits,poids:1.5});
  /* le classement des buteurs et des bouchers */
  if(S.jour>=2){const tb=tous.filter(z=>z.p.sb>0).sort((a,b)=>b.p.sb-a.p.sb).slice(0,3),tv=tous.filter(z=>z.p.sv>0).sort((a,b)=>b.p.sv-a.p.sv).slice(0,3);
    if(tb.length)R0.push({id:'podiums',titre:'Les podiums de la saison',listes:[{t:'Buteurs',L:tb.map(z=>[z.p.nom,z.T.court,pl(z.p.sb,'but'),z.T.id===moi])}].concat(tv.length?[{t:'Bouchers',L:tv.map(z=>[z.p.nom,z.T.court,pl(z.p.sv,'victime'),z.T.id===moi])}]:[]),poids:1.2})}
  /* le carnet des records : jalons de vos joueurs */
  const jal=[];
  res.joueurs[i].forEach(j=>{const p=M.joueurs.find(q=>q.id===j.id);if(!p)return;const b=(j.perf&&j.perf.b)||0;
    if(b&&p.buts===b)jal.push(p.nom+' marque le premier but de sa carrière. Un brin d\'herbe de l\'en-but a été mis sous verre.');
    else if(b)[10,25,50,100].forEach(n=>{if(p.buts>=n&&p.buts-b<n)jal.push(p.nom+' passe la barre des '+n+' buts en carrière. Le club fait graver une chope.')});
    [50,100,150].forEach(n=>{if(p.matchs===n)jal.push(p.nom+' dispute son '+n+'e match. Ses genoux demandent une médaille aussi.')});
    if(p.victimes&&j.perf&&j.perf.sort)[10,25,50].forEach(n=>{if(p.victimes>=n&&p.victimes-j.perf.sort<n)jal.push(p.nom+' atteint '+n+' adversaires mis hors de combat. Les guérisseurs lui envoient une carte de vœux.')});
  });
  if(jal.length)R0.push({id:'carnet',titre:'Le carnet des records',lignes:jal.slice(0,3),poids:2.2});
  /* l'horoscope */
  const HORO={humain:['Humains : Mars est dans votre camp, Vénus dans celui d\'en face. Prévoyez un casque.','Humains : une rencontre importante. Probablement un poing.'],orque:['Orques : journée idéale pour tout casser. Comme hier. Comme demain.','Orques : Jupiter vous conseille la subtilité. Ignorez Jupiter.'],nain:['Nains : un trésor vous attend. Il est au fond d\'une chope.','Nains : évitez les escaliers et les elfes, dans cet ordre.'],elfe:['Elfes : votre beauté vous ouvrira des portes. Les défenses adverses, moins.','Elfes : la lune vous conseille de ne pas vous salir. La boue n\'est pas d\'accord.'],elfenoir:['Elfes noirs : une vengeance se prépare. Pour une fois, ce n\'est pas la vôtre.','Elfes noirs : le destin vous sourit. Méfiez-vous, c\'est souvent un piège.'],gobelin:['Gobelins : ce qui brille n\'est pas de l\'or. Volez-le quand même.','Gobelins : un objet perdu revient vers vous. Son propriétaire aussi, armé.'],halfelin:['Halfelins : une part de tarte vous attend quelque part. Trouvez-la avant le match.','Halfelins : votre appétit sera votre force. Et votre faiblesse.']};
  const peuples=Object.keys(HORO);const hp=[];const pp=peuples.slice();for(let k=0;k<3;k++)hp.push(pk(HORO[pp.splice(Math.floor(rg()*pp.length),1)[0]]));
  R0.push({id:'horoscope',titre:'L\'horoscope de Madame Grumelle',lignes:hp,poids:.8});
  /* le dessin de la semaine */
  const DESSIN={v:['On y voit {best} porté en triomphe par ses coéquipiers, qui l\'ont lâché dans la fontaine juste après. Légende : « La gloire, ça mouille. »','Un supporter {de} explique à son fils : « Tu vois, petit, un jour, tout ça sera à toi. » Le petit regarde la buvette.'],
    d:['On y voit l\'entraîneur {de} lire la gazette à l\'envers. Légende : « Dans ce sens-là, on a gagné. »','Un supporter {de} rend son écharpe au vendeur. Le vendeur lui rend sa monnaie en navets.'],
    n:['Deux capitaines se serrent la main en se marchant sur les pieds. Légende : « Match nul, rancune pleine. »','Le tableau d\'affichage montre deux chiffres identiques ; un supporter tente de les additionner. Légende : « Toujours rien. »']};
  DESSIN.v.push('L\'entraîneur {de} compte ses points sur ses doigts, puis sur ceux de son voisin. Légende : « Il nous faudra des orteils. »');
  DESSIN.d.push('Un joueur {de} cherche la balle dans le brouillard. Légende : « Elle est passée par là. Il y a une heure. »');
  R0.push({id:'dessin',titre:'Le dessin de la semaine',lignes:[F(tire('des'+r,DESSIN[r]),{best:best?best.nom:'le capitaine',de:deN(M.court)})],poids:.9});
  /* on garde deux rubriques : le carnet passe d'abord ; on évite celles du numéro précédent */
  const der=mem._rub||[];
  const cand=R0.map(z=>({z,w:z.poids*(der.includes(z.id)?.25:1)*(.6+rg())})).sort((a,b)=>b.w-a.w);
  const garde=cand.slice(0,2).map(c=>c.z);mem._rub=garde.map(z=>z.id);
  /* ---------- 3. L'avant-match ---------- */
  let avant=null;
  if(S.jour+1<S.calendrier.length){const m=S.calendrier[S.jour+1]&&S.calendrier[S.jour+1].find(([a,b])=>a===moi||b===moi);
    if(m){const adv=S.teams[m[0]===moi?m[1]:m[0]];
      const forme=(S.hist||[]).filter(hh=>hh.s===S.saison&&(hh.d===adv.id||hh.e===adv.id)).slice(-3).map(hh=>{const k=hh.d===adv.id?0:1;return hh.sc[k]>hh.sc[1-k]?'V':hh.sc[k]<hh.sc[1-k]?'D':'N'});
      const ab=adv.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.sb||0)-(a.sb||0))[0];
      const aller=(S.hist||[]).filter(hh=>hh.s===S.saison&&((hh.d===moi&&hh.e===adv.id)||(hh.e===moi&&hh.d===adv.id))).pop();
      const L=[];
      L.push((m[0]===moi?'Vous recevez ':'Vous vous déplacez chez ')+adv.nom.replace(/^(Les|La|Le) /,x=>x.toLowerCase())+', '+(cl.findIndex(T=>T.id===adv.id)+1)+'e du classement.');
      if(forme.length)L.push('Leur forme : '+forme.join(' ')+' (du plus ancien au plus récent).');
      if(ab&&ab.sb)L.push('Leur danger numéro un : '+ab.nom+' ('+ab.poste.toLowerCase()+', '+pl(ab.sb,'but')+' cette saison).');
      if(aller){const k=aller.d===moi?0:1;L.push('Au match aller : '+(aller.sc[k]>aller.sc[1-k]?'victoire':aller.sc[k]<aller.sc[1-k]?'défaite':'match nul')+' '+aller.sc[k]+' – '+aller.sc[1-k]+(aller.sc[k]<aller.sc[1-k]?'. '+pk(['Ils s\'en souviennent, vous aussi.','Une revanche à prendre.','Vous avez encore la défaite en travers de la gorge.','L\'heure de la revanche a sonné.']):aller.sc[k]>aller.sc[1-k]?'. '+pk(['Ils voudront se venger.','Ils n\'ont pas digéré.','Attention, ils ont la rancune tenace.']):'.'))}
      if(!S.multi&&S.nemesis===adv.id)L.push('Attention : c\'est votre ennemi juré. Il jouera dur.');
      if(typeof comptesARegler==='function')comptesARegler(S,S.teams.find(T=>T.id===moi),adv).slice(0,3).forEach(x=>L.push(x.t));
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
const GASPARD_DEBUT=['Moi qui vous parle, ','Je l\'ai déjà dit et je le redirai : ','Croyez-en un vieux de la tribune : ','Ma défunte mère le disait déjà : ','Entre deux gorgées de cervoise tiède, je vous le dis : '];
const GASPARD_FIN=['Et je ne dis pas ça pour rien.','Et je ne dis pas ça pour rien, je dis ça pour ma pension.','Et je ne dis pas ça pour rien. Enfin, presque.','Et je ne dis pas ça pour rien : on me paie à la ligne.'];
const GASPARD_COEUR={
  v_large:['un {s} comme ça, on le fêtait trois jours et on enterrait l\'arbitre le quatrième. Chez {moi}, on a joué comme avant : sans réfléchir.','une volée pareille ({s}), je n\'en avais plus vu depuis l\'incendie de la buvette. En face, on devrait changer de sport, ou de pays.'],
  v:['victoire {s} pour {moi}, et le public rentre content. Moi aussi : j\'avais parié une chèvre.','{s} pour {moi} : ce n\'était pas beau, mais le beau, ça ne remplit pas l\'armoire à trophées.'],
  n:['un nul {s}, on appelait ça une sieste payante. Personne n\'a gagné, sauf le vendeur de saucisses.','nul {s} entre {moi} et {eux} : deux équipes, zéro vainqueur, un vieux chroniqueur qui s\'endort.'],
  d:['défaite {s} pour {moi}, et ça ne m\'étonne pas : on ne met plus de clous dans les crampons, voilà le problème.','{s} pour {eux} : j\'ai vu des défenses de moulin mieux tenues. Chez {moi}, il faut se reprendre, et vite.'],
  d_large:['une raclée pareille ({s}), on la cachait à sa famille. Chez {moi}, on a joué comme un troupeau de moutons sans berger, et sans moutons.','{s}… Je cherche encore un point positif chez {moi}. Ah si : la pluie n\'est pas venue.']};
const GASPARD_DETAIL={
  heros:['Mention à {h}, qui jouait comme mon grand-oncle : vite, fort et sans demander la permission.','{h} mérite sa chope : un match à l\'ancienne.'],
  casse:['Et {c} sur civière : de mon temps, on appelait ça une petite soirée.','Avec {c} sur le carreau, l\'infirmerie va devoir pousser les murs.'],
  calme:['Pas un blessé : on se ramollit, je vous le dis.','Aucun blessé, aucun scandale : à mon âge, le cœur ne tient plus ces émotions-là… ni leur absence.']};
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
  'Une surprise vous attend à la mi-temps. Elle est verte et elle sautille.'];
function rubriquesGazette(S,res,x,i){const moi=x.moi||0,o=1-i,M=S.teams[moi],A=S.teams[i===0?res.ext:res.dom];
  let h=2166136261;('rub|'+S.saison+'|'+x.jour+'|'+moi+'|'+M.nom).split('').forEach(c=>{h=Math.imul(h^c.charCodeAt(0),16777619)});
  const rg=graine(h>>>0),pk=a=>a[Math.floor(rg()*a.length)];
  const nous=res.score[i],eux=res.score[o],ec=Math.abs(nous-eux),r=nous>eux?(ec>=3?'v_large':'v'):nous<eux?(ec>=3?'d_large':'d'):'n';
  const s=Math.max(nous,eux)+'-'+Math.min(nous,eux),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  const meil=(res.joueurs&&res.joueurs[i]||[]).slice().sort((a,b)=>b.note-a.note)[0];
  const sortis=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)).map(e=>e.j).filter(Boolean);
  const mi=n=>String(n).replace(/^(Les|La|Le) /,m=>m.toLowerCase());
  const rem=t=>t.replace(/\{Moi\}/g,M.court).replace(/\{moi\}/g,mi(M.court)).replace(/\{Eux\}/g,A.court).replace(/\{eux\}/g,mi(A.court)).replace(/\{s\}/g,s).replace(/\{h\}/g,meil?meil.nom.split(' ')[0]:'le capitaine').replace(/\{c\}/g,sortis.length>1?sortis.length+' joueurs':(sortis[0]||'').split(' ')[0]);
  let coeur=rem(pk(GASPARD_COEUR[r]));
  const det=sortis.length?pk(GASPARD_DETAIL.casse):meil&&rg()<.6?pk(GASPARD_DETAIL.heros):pk(GASPARD_DETAIL.calme);
  const debut=/^(un|une) /.test(coeur)?'De mon temps, ':pk(GASPARD_DEBUT); /* son tic : « de mon temps » devant les souvenirs */
  const texte=debut+coeur+' '+rem(det)+' '+pk(GASPARD_FIN);
  /* l'horoscope : une ligne par peuple de la ligue, tirées sans remise */
  const L=HOROSCOPE.map((_,k)=>k);for(let k=L.length-1;k>0;k--){const j=Math.floor(rg()*(k+1));[L[k],L[j]]=[L[j],L[k]]}
  const peuples=(typeof RACE_IDS!=='undefined'?RACE_IDS:[]).filter(k=>RACES[k]);
  const horo=peuples.map((k,n)=>[RACES[k].pl,HOROSCOPE[L[n%L.length]]]);
  /* LABO (15/12) : le courrier des lecteurs. 1 ou 2 lettres de supporters fictifs (même graine que les rubriques), parfois une réponse sèche
     de la rédaction ; en ligue, les lettres envoyées par les amis pour cette journée passent en premier, signées de leur pseudo. */
  const courrier=[];
  const amis=(S.courrier||[]).filter(l=>l.j===(x.amical?0:(x.jour||1)-1)).slice(0,4).map(l=>({de:l.pseudo||l.club||'Un lecteur',lieu:l.club?'coach de '+l.club:'',txt:l.txt,ami:true}));
  courrier.push(...amis);
  const rang=typeof rangDe==='function'?rangDe(S,moi):0,nT=S.teams.length,blesses=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)&&e.c===i).map(e=>e.j).filter(Boolean);
  const recrue=(M.joueurs||[]).find(p=>!p.temp&&!p.mort&&typeof p.arr==='number'&&p.arr<=1);
  const sujets=[r.startsWith('v')?'victoire':r.startsWith('d')?'defaite':'nul'];
  if(blesses.length)sujets.push('blessure');if(recrue)sujets.push('recrue');if(rang===1)sujets.push('premier');else if(rang===nT)sujets.push('dernier');
  if(S.evt)sujets.push('rebondissement');
  const nb=amis.length?(rg()<.5?1:0):(rg()<.5?1:2);
  for(let k=0;k<nb;k++){const suj=k===0?sujets[0]:pk(sujets.length>1?sujets.slice(1):sujets);
    const t=rem(pk(COURRIER[suj]).replace(/\{b\}/g,blesses.length?String(blesses[0]).split(' ')[0]:'notre gars').replace(/\{r\}/g,recrue?recrue.nom.split(' ')[0]:'le nouveau'));
    courrier.push({de:pk(LECTEURS),lieu:pk(LIEUX),txt:cap(t),rep:rg()<.4?pk(COURRIER_REP):null})}
  return{chron:{nom:GASPARD.nom,sig:GASPARD.sig,texte:cap(texte)},horo,courrier}}
const LECTEURS=['Gontran Pied-de-Cochon','Mémé Berthe','Un abonné depuis toujours','Firmin le Charron','Les jumeaux Tabourin','Ursule Trois-Mentons','Un nain en colère','Anonyme (mais je signe quand même)','Hector, ancien porteur d\'eau','La tante d\'un remplaçant','Léonce Cache-Bière','Un elfe qui préfère rester discret'];
const LIEUX=['de la taverne du Gourdin','du village de Mornebouse','de la tribune Est','de Groslard-sur-Boue','du marché aux bestiaux','de la buvette du stade','de la ferme des Trois-Chèvres','de la rue des Tonneliers'];
const COURRIER={
  victoire:['Enfin ! {Moi} a gagné et j\'ai embrassé mon voisin. Je ne le connaissais pas. Il s\'en souviendra.','Une victoire, ça va. Mais la prochaine fois, prévenez avant : j\'avais déjà vendu mon billet.','Bravo à {Moi}. Ma femme dit que je crie trop fort. Ma femme n\'y connaît rien.'],
  defaite:['Encore perdu. J\'ai rangé mon écharpe au fond du tiroir, à côté de mes espoirs.','Perdre contre {Eux}… Je demande le remboursement de mes cris.','Je ne dis pas que l\'entraîneur est nul. Je le pense très fort, c\'est tout.'],
  nul:['Un nul. Ni joie ni peine. Comme ma soupe.','Match nul : j\'ai dormi à la mi-temps et je n\'ai rien raté.','Un point, c\'est un point, répète mon beau-frère. Mon beau-frère se trompe sur tout.'],
  blessure:['Prompt rétablissement à {b} ! Je lui envoie une tourte. Qu\'il ne la partage pas avec l\'infirmier.','{b} sur civière, et personne n\'a puni le coupable ? Je réclame justice, ou au moins une chope.','Mon fils a pleuré en voyant {b} sortir. Moi aussi, mais j\'ai dit que c\'était le vent.'],
  recrue:['Ce {r}, d\'où il sort ? Il a l\'air costaud. Ou alors c\'est le maillot.','Bienvenue à {r} ! Qu\'il sache que la tribune Est ne pardonne rien. Mais elle applaudit fort.','On m\'a dit que {r} coûtait une fortune. J\'espère qu\'il sait au moins faire une passe.'],
  premier:['Premiers ! Je l\'avais dit dès la première journée. Bon, je l\'avais dit à mon chien, mais je l\'avais dit.','Premiers du classement : je fais encadrer la page. Et l\'arbitre, je le fais encadrer aussi.'],
  dernier:['Derniers. J\'ai l\'habitude, je suis supporter depuis trente ans.','Derniers du classement : au moins, on ne peut que monter. C\'est ce que je dis chaque année.'],
  rebondissement:['Ce qui se passe au vestiaire en ce moment, c\'est mieux qu\'au théâtre. Et c\'est moins cher.','On me raconte des choses sur les coulisses du club. Je n\'y crois pas. Racontez-m\'en d\'autres.']};
const COURRIER_REP=['La rédaction : nous transmettons.','La rédaction : non.','La rédaction : nous avons ri. Puis nous avons pleuré.','La rédaction : merci pour la tourte, elle était délicieuse.','La rédaction : écrivez plus lisiblement, cher lecteur.','La rédaction : le courrier des lecteurs n\'est pas un bureau des plaintes. Enfin, si.'];
