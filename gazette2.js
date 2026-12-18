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
  nul:[["Dos à dos","Partage des points","Ni vainqueur ni vaincu","Statu quo","Match nul",'Match nul : j\'ai économisé ma voix pour la semaine prochaine.','Un partout, balle au centre, et moi au lit. Quelle soirée.','Le nul, c\'est la soupe tiède du Wood Bowl. On la mange, mais on râle.'],[" entre {A} et {B}",", {s}"," : seuls les guérisseurs ont gagné",""]]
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
  victoire:["Bonne copie : du sérieux, de l'impact et ce qu'il fallait de réussite.","Victoire construite et méritée. L'entraîneur peut se servir une chope.","Une équipe qui joue juste et cogne au bon moment : c'était vous.",'Quelle victoire ! J\'ai crié si fort que mon âne s\'est enfui. Si vous le voyez, il s\'appelle Gustave.','Gagner, c\'est bien. Gagner contre {Eux}, c\'est mieux. Je retourne à mon champ en chantant.','Je n\'ai pas vu le match, j\'étais à la buvette. Mais d\'après les cris, c\'était beau.','Victoire ! Ce soir, je paie ma tournée. Enfin, ma femme paie ma tournée.'],
  victoireLarge:["Écrasant. Même vos remplaçants se sont amusés.","Vous avez joué avec eux comme un chat avec une souris un peu lente."],
  nul:["Ni gloire ni honte. Un nul qui laisse un léger goût de bière tiède.","Chacun son point, chacun ses bleus.","Un nul honnête, ce qui est rare dans ce stade."],
  defaiteDomine:["Le jeu était chez vous, la chance chez eux. Rien à changer, tout à recommencer.","Vous méritiez au moins le nul. Le destin avait d'autres projets."],
  defaite:["Ils étaient meilleurs, il faut le reconnaître en serrant les dents.","Défaite sans appel, mais sans drame. On repart au travail.","Un jour sans. Il y en a dans toutes les saisons.",'J\'ai vu des limaces défendre mieux que ça. Et j\'ai beaucoup observé les limaces.','Défaite. Je reste fidèle, mais je boude jusqu\'à mardi.','Avec ce que coûte le billet, je demande au moins un but par moitié de saucisse.','Perdre, passe encore. Mais perdre contre {Eux}, devant ma belle-mère…'],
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
  /* LABO 10/10 (t5) : une citation déjà finie (« …on râle. ») ne reçoit pas de suffixe (« entre A et B ») : on tire quand même, pour garder le hasard */
  return parts.map((pool,k)=>choisir(S,'C'+cat+k+'_',pool)).reduce((t,x,k)=>k&&table===TITRES_COMPO&&/[.!?…»]\s*$/.test(t)?t:t+x,'');
}
function variante(S,cat,pool,table,part){
  const T=table||COMPO;
  const p=part||(T===COMPO&&COMPO[cat]?.92:({sonne:.8,ctx_ecart:.8,ctx_ouvre:.8,ctx_egalise:.75,ctx_avantage:.75,ctx_reduit:.75,blesse:.7,jaune:.7}[cat]||.6)); /* 18/12 : les phrases assemblées (des centaines de combinaisons) presque toujours */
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
const PART_F=['évacué','sonné','suspendu','expulsé','renvoyé','averti','aplati','plié','piétiné','surpris','blessé','guéri','vexé','désolé','assommé','démoli','retourné','fracassé','cueilli','remarqué','marqué de près','sorti','parti','reparti','arrivé','aperçu','déguisé','épuisé','rincé','privé','seul','condamné','étendu','couché','retrouvé','resté','tombé','coiffé','fatigué','furieux','heureux','prêt','content','mécontent'];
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
const PART_RE=PART_F.concat(['marqué','cogné','touché','remplacé','chargé','visé','oublié','pris','lâché','vendu','acheté','prêté','titularisé','élu','nommé','surnommé']).filter(w=>!/ /.test(w)).sort((a,b)=>b.length-a.length).join('|');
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
    const JV=(k,o)=>F(tire('j'+k,GZV[k]),o); /* 18/12 : plus de tournures */
    if(b&&p.buts===b)jal.push(JV('premierBut',{j:p.nom}));
    else if(b)[10,25,50,100].forEach(n=>{if(p.buts>=n&&p.buts-b<n)jal.push(JV('barreButs',{j:p.nom,n}))});
    [50,100,150].forEach(n=>{if(p.matchs===n)jal.push(JV('nbMatchs',{j:p.nom,n}))});
    if(p.victimes&&j.perf&&j.perf.sort)[10,25,50].forEach(n=>{if(p.victimes>=n&&p.victimes-j.perf.sort<n)jal.push(JV('nbVict',{j:p.nom,n}))});
  });
  if(jal.length)R0.push({id:'carnet',titre:'Le carnet des records',lignes:jal.slice(0,3),poids:2.2});
  /* l'horoscope */
  const HORO={humain:['Humains : Mars est dans votre camp, Vénus dans celui d\'en face. Prévoyez un casque.','Humains : une rencontre importante. Probablement un poing.'],orque:['Orques : journée idéale pour tout casser. Comme hier. Comme demain.','Orques : Jupiter vous conseille la subtilité. Ignorez Jupiter.'],nain:['Nains : un trésor vous attend. Il est au fond d\'une chope.','Nains : évitez les escaliers et les elfes, dans cet ordre.'],elfe:['Elfes : votre beauté vous ouvrira des portes. Les défenses adverses, moins.','Elfes : la lune vous conseille de ne pas vous salir. La boue n\'est pas d\'accord.'],elfenoir:['Elfes noirs : une vengeance se prépare. Pour une fois, ce n\'est pas la vôtre.','Elfes noirs : le destin vous sourit. Méfiez-vous, c\'est souvent un piège.'],gobelin:['Gobelins : ce qui brille n\'est pas de l\'or. Volez-le quand même.','Gobelins : un objet perdu revient vers vous. Son propriétaire aussi, armé.'],halfelin:['Halfelins : une part de tarte vous attend quelque part. Trouvez-la avant le match.','Halfelins : votre appétit sera votre force. Et votre faiblesse.']};
  const peuples=Object.keys(HORO).filter(k=>typeof RACE_IDS==='undefined'||RACE_IDS.includes(k));const hp=[];const pp=peuples.slice();for(let k=0;k<3;k++)hp.push(pk(HORO[pp.splice(Math.floor(rg()*pp.length),1)[0]]));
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
      {const an=adv.nom.replace(/^(Les|La|Le) /,x=>x.toLowerCase());L.push(F(tire(m[0]===moi?'avRecoit':'avDeplace',m[0]===moi?GZV.recoit:GZV.deplace),{a:an,A:adv.nom,da:deN(adv.nom),r:cl.findIndex(T=>T.id===adv.id)+1}).replace(/^./,x=>x.toUpperCase()))} /* 18/12 : plus de tournures */
      if(forme.length)L.push(F(tire('avForme',GZV.forme),{f:forme.join(' ')}));
      if(ab&&ab.sb)L.push(F(tire('avDanger',GZV.danger),{j:ab.nom,s:typeof surnomH==='function'&&surnomH(ab,moi)?', « '+surnomH(ab,moi)+' » pour nos tribunes':'',p:ab.poste.toLowerCase(),b:pl(ab.sb,'but')}));if(false)L.push('Leur danger numéro un : '+ab.nom+(typeof surnomH==='function'&&surnomH(ab,moi)?', « '+surnomH(ab,moi)+' » pour nos tribunes':'')+' ('+ab.poste.toLowerCase()+', '+pl(ab.sb,'but')+' cette saison).');
      if(typeof surnomH==='function'){const bn=adv.joueurs.find(p=>!p.mort&&p!==(ab&&ab.sb?ab:null)&&surnomH(p,moi));if(bn)L.push('Il y aura aussi '+bn.nom+', « '+surnomH(bn,moi)+' » : préparez les sifflets.')}
      if(aller){const k=aller.d===moi?0:1;L.push(F(tire('avAller',GZV.aller),{r:aller.sc[k]>aller.sc[1-k]?'victoire':aller.sc[k]<aller.sc[1-k]?'défaite':'match nul',s:aller.sc[k]+' – '+aller.sc[1-k]}).replace(/\.$/,'')+(aller.sc[k]<aller.sc[1-k]?'. '+pk(['Ils s\'en souviennent, vous aussi.','Une revanche à prendre.','Vous avez encore la défaite en travers de la gorge.','L\'heure de la revanche a sonné.']):aller.sc[k]>aller.sc[1-k]?'. '+pk(['Ils voudront se venger.','Ils n\'ont pas digéré.','Attention, ils ont la rancune tenace.']):'.'))}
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
const GASPARD_DEBUT=['Moi qui vous parle, ','Je l\'ai déjà dit et je le redirai : ','Croyez-en un vieux de la tribune : ','Ma défunte mère le disait déjà : ','Entre deux gorgées de cervoise tiède, je vous le dis : ',
  'Écoutez un homme qui a vu jouer votre grand-père : ','Je vais être franc, comme toujours : ','Notez bien ce que je vais dire : ','Après mûre réflexion et trois chopes : ','Mes rhumatismes me l\'avaient annoncé : '];
const GASPARD_FIN=['Et je ne dis pas ça pour rien.','Et je ne dis pas ça pour rien, je dis ça pour ma pension.','Et je ne dis pas ça pour rien. Enfin, presque.','Et je ne dis pas ça pour rien : on me paie à la ligne.',
  'Voilà. Maintenant, qu\'on me rende ma chaise.','J\'ai parlé. Quelqu\'un peut me resservir ?','C\'est tout pour cette semaine, j\'ai rendez-vous chez le rebouteux.','Retenez bien ça, je ne le répéterai pas. Enfin si, la semaine prochaine.',
  'Mes respects aux brancardiers, les vrais héros du dimanche.','Sur ce, je retourne à ma tribune. Elle penche, mais elle tient.','Je signe, je persiste, et je demande une augmentation.','Et que personne ne vienne me contredire : je suis sourd de l\'oreille gauche.'];
const GASPARD_COEUR={
  v_large:['un {s} comme ça, on le fêtait trois jours et on enterrait l\'arbitre le quatrième. Chez {moi}, on a joué comme avant : sans réfléchir.','une volée pareille ({s}), je n\'en avais plus vu depuis l\'incendie de la buvette. En face, on devrait changer de sport, ou de pays.','un {s}, on appelait ça une leçon. Chez {moi}, on a donné le cours, et même les devoirs.','une démonstration ({s}) : {eux} n\'a rien vu passer, et moi non plus, j\'étais au comptoir.'],
  v:['victoire {s} pour {moi}, et le public rentre content. Moi aussi : j\'avais parié une chèvre.','{s} pour {moi} : ce n\'était pas beau, mais le beau, ça ne remplit pas l\'armoire à trophées.','{s} pour {moi} : une victoire à l\'ancienne, sale et méritée.','victoire de {moi}, {s}. Je n\'ai rien compris à la tactique, mais j\'ai tout compris au score.','{s}, et {moi} repart avec les points. Le reste, c\'est de la littérature.'],
  n:['un nul {s}, on appelait ça une sieste payante. Personne n\'a gagné, sauf le vendeur de saucisses.','nul {s} entre {moi} et {eux} : deux équipes, zéro vainqueur, un vieux chroniqueur qui s\'endort.','{s} : un nul. Ni pain ni sel, juste la soupe.','partage des points entre {moi} et {eux}, {s}. Tout le monde râle, donc c\'est juste.'],
  d:['défaite {s} pour {moi}, et ça ne m\'étonne pas : on ne met plus de clous dans les crampons, voilà le problème.','{s} pour {eux} : j\'ai vu des défenses de moulin mieux tenues. Chez {moi}, il faut se reprendre, et vite.','défaite {s} pour {moi}. De mon temps, on perdait aussi, mais avec du panache.','{s} pour {eux}, et {moi} rentre bredouille. On a vu pire. Hier, par exemple.','perdre {s}, ça arrive. Le refaire, ce serait une habitude.'],
  d_large:['une raclée pareille ({s}), on la cachait à sa famille. Chez {moi}, on a joué comme un troupeau de moutons sans berger, et sans moutons.','{s}… Je cherche encore un point positif chez {moi}. Ah si : la pluie n\'est pas venue.','{s} : j\'ai cru que le tableau d\'affichage avait le hoquet. Chez {moi}, il faut tout revoir, même les chaussettes.','une déroute ({s}). Chez {moi}, on a défendu comme on range un grenier : en laissant tout traîner.']};
const GASPARD_DETAIL={
  heros:['Mention à {h}, qui jouait comme mon grand-oncle : vite, fort et sans demander la permission.','{h} mérite sa chope : un match à l\'ancienne.','Je tire mon chapeau à {h}. Enfin, je le tirerais si on ne me l\'avait pas volé à la mi-temps.','{h} a joué comme on jouait avant : avec le cœur, les coudes et un peu les dents.','Un mot pour {h} : bravo. Deux mots : bravo, gamin.','{h}, si tu me lis : ma fille est célibataire.'],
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
  const sortis=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)).map(e=>e.j).filter(Boolean);
  const mi=n=>String(n).replace(/^(Les|La|Le) /,m=>m.toLowerCase());
  const rem=t=>t.replace(/\{Moi\}/g,M.court).replace(/\{moi\}/g,mi(M.court)).replace(/\{Eux\}/g,A.court).replace(/\{eux\}/g,mi(A.court)).replace(/\{s\}/g,s).replace(/\{h\}/g,meil?meil.nom.split(' ')[0]:'le capitaine').replace(/\{c\}/g,sortis.length>1?sortis.length+' joueurs':(sortis[0]||'').split(' ')[0]).replace(/\{x\}/g,sortis.length>1?'s':''); /* t7 : « 4 joueurs évacués » */
  let coeur=rem(gzTire(S,'gc'+r+moi,GASPARD_COEUR[r],rg));
  const det=sortis.length?gzTire(S,'gdc'+moi,GASPARD_DETAIL.casse,rg):meil&&rg()<.6?gzTire(S,'gdh'+moi,GASPARD_DETAIL.heros,rg):gzTire(S,'gdk'+moi,GASPARD_DETAIL.calme,rg);
  const debut=/^(un|une) /.test(coeur)?'De mon temps, ':gzTire(S,'gdeb'+moi,GASPARD_DEBUT,rg); /* son tic : « de mon temps » devant les souvenirs */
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
  const rang=typeof rangDe==='function'?rangDe(S,moi):0,nT=S.teams.length,blesses=(res.ev||[]).filter(e=>['blesse','grave','mort'].includes(e.k)&&e.c===i).map(e=>e.j).filter(Boolean);
  const recrue=(M.joueurs||[]).find(p=>!p.temp&&!p.mort&&typeof p.arr==='number'&&p.arr<=1);
  const sujets=[r.startsWith('v')?'victoire':r.startsWith('d')?'defaite':'nul'];
  if(blesses.length)sujets.push('blessure');if(recrue)sujets.push('recrue');if(rang===1)sujets.push('premier');else if(rang===nT)sujets.push('dernier');
  if(S.evt)sujets.push('rebondissement');
  const nb=amis.length?(rg()<.5?1:0):(rg()<.5?1:2);
  for(let k=0;k<nb;k++){const suj=k===0?sujets[0]:pk(sujets.length>1?sujets.slice(1):sujets);
    const t=rem(gzTire(S,'cour'+suj+moi,COURRIER[suj],rg).replace(/\{b\}/g,blesses.length?String(blesses[0]).split(' ')[0]:'notre gars').replace(/\{r\}/g,recrue?recrue.nom.split(' ')[0]:'le nouveau'));
    courrier.push({de:gzTire(S,'lect'+moi,LECTEURS,rg),lieu:pk(LIEUX),txt:cap(t),rep:rg()<.4?gzTire(S,'crep'+moi,COURRIER_REP,rg):null})}
  return{chron:{nom:GASPARD.nom,sig:typeof GZV!=='undefined'?gzTire(S,'gsig'+moi,GZV.gaspardSig,rg):GASPARD.sig,texte:cap(texte)},horo,courrier}}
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
const RC_ARBITRES=['Maître Gondulphe Siffle-Court','l\'arbitre Anselme Œil-de-Taupe','Dame Hildegarde Carton-Facile','Maître Rufus Poche-Pleine','l\'arbitre Gontran Deux-Bourses','Messire Aldebert Lunettes-Sales','l\'arbitre Ermeline Sourde-Oreille'];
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
      if(A&&B)L.push({k:'monte',t:rcF(RC_RIV.monte[0],{A:rcCourt(A),B:rcCourt(B),nom:RIV.noms[y.niv].toLowerCase()+' ('+RIV.desc[y.niv].replace(/\.$/,'').toLowerCase()+')'}),clubs:[A.id,B.id]})}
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

/* ---------- l'affichage (appelé par jeu.js ; esc, pl, blason y sont définis) ---------- */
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
  return'<section class="bloc"><div class="panneau revanche-bloc"><b class="rev-titre">⚔ Match de revanche !</b><p>'+(nous?'Ils vous doivent quelque chose : '+esc(x.txt)+'. ':''+esc(adv.court)+' vous en veut : '+esc(x.txt)+'. ')+'</p><p class="note" style="margin:0">Enjeu : '+(nous?'si vous gagnez, prime de revanche de <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b>.':'si vous l\'emportez, <b>+'+g.po+' po</b> et <b>+'+g.pop+' de ferveur</b> pour avoir tenu bon.')+' Le match lui-même se joue normalement.</p></div></section>'}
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
  reliques:['vos reliques de Krom vous portaient','leurs reliques de Krom les portaient'],
  casque:['le Casque de Krom tenait votre défense','le Casque de Krom tenait leur défense'],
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
  const faits=pf=>{pf=pf||{};const L=[];if(pf.b)L.push(pl(pf.b,'but'));if(pf.pd)L.push(pl(pf.pd,'passe décisive','passes décisives'));if(pf.sort)L.push(pl(pf.sort,'adversaire sorti','adversaires sortis'));return L};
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
  return{id:p.id,t:elide(remplir(gzPk(r,GZ_SURNOMS_H_TXT),{n:p.nom,c:A.court,s:sn,x:best.k==='note'?'Un '+best.x:x,le:gzG(p)?'la':'le'}))}}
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
  {const v0=g.pourquoi&&g.pourquoi.verdict;gzVerdict(S,g.pourquoi,S.saison+'|'+(x.jour||0)+'|'+moi);
   /* 18/12 : le tournant qui reprend le verdict suit la même tournure (un seul verdict, mêmes mots partout) */
   if(g.tournant&&v0&&g.pourquoi){if(g.tournant.t===v0)g.tournant.t=g.pourquoi.verdict;if(g.tournant.verdict===v0)g.tournant.verdict=g.pourquoi.verdict}}
  g.bref=gzBref(S,res,i,g.pourquoi,g.article&&g.article.choix);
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
  formeH:["l'entraînement et le repos ont payé.","ils avaient des jambes de vingt ans.","frais comme des gardons du lac.","le kiné a pu prendre sa journée.","ça courait encore au coup de sifflet final.","le programme de la semaine était le bon.","de quoi courir après un lièvre, et le rattraper.","le repos a fait des miracles.","pas un n'a demandé à sortir.","même le porteur d'eau était impressionné.","des mollets de bûcheron, des poumons de forgeron.","la semaine au calme a porté ses fruits.","on aurait dit qu'ils sortaient du lit, au bon sens du terme.","ils ont gambadé jusqu'au bout."],
  formeB:["ils étaient fatigués (pensez au repos).","ils traînaient les pieds (pensez au repos).","certains dormaient debout : un peu de repos ne ferait pas de mal.","les jambes en coton, le souffle court : repos conseillé.","on a vu des escargots plus vifs : pensez au repos.","ils ont fini à quatre pattes (le repos existe, il paraît).","l'entraînement les a essorés : une semaine au calme s'impose.","plus de souffle du tout en fin de match : pensez au repos.","le kiné a dû en porter deux jusqu'au vestiaire. Repos !"],
  formeM:[".",", ni frais ni rincés.",", dans la moyenne.",", de quoi tenir, sans plus.",", le minimum syndical.",", correct, sans plus.",", ni sprint ni sieste.",", juste ce qu'il faut.",", sans éclat ni panne."],
  compoBon:["Votre composition : {x}.","Ce que la composition vous a offert : {x}.","Votre composition tournait rond : {x}.","La composition a donné ses fruits : {x}.","Bien vu, la composition : {x}.","Les bons mélanges de la composition : {x}.","Dans la composition, tout s'emboîtait : {x}.","La composition a payé : {x}."],
  compoMal:["Point faible de la composition : {x}.","Ce qui a grincé dans la composition : {x}.","La composition a boité : {x}.","Le grain de sable de votre composition : {x}.","Votre composition traînait un boulet : {x}.","Dans la composition, ça coinçait : {x}.","La composition avait un talon d'Achille : {x}.","À revoir dans la composition : {x}."],
  consN:["Consigne normale : {b}, {c} pour vous.","Consigne normale, et pourtant : {b}, {c} pour vous.","Consigne normale respectée, à peu près : {b}, {c} pour vous.","Consigne normale : {b} en face, {c} de votre côté.","Consigne normale, match pas si normal : {b}, {c} pour vous.","Consigne normale, bilan du jour : {b}, {c} pour vous."],
  consB:["Consigne brutale : {b}, {c} pour vous.","Consigne brutale appliquée à la lettre : {b}, {c} pour vous.","Consigne brutale : {b} en face, et {c} pour la peine.","Consigne brutale, addition salée : {b}, {c} pour vous.","Consigne brutale : {b}, {c} dans votre carnet.","Consigne brutale, et ça s'est entendu : {b}, {c} pour vous."],
  consP0:["Consigne prudente : aucun blessé chez vous.","Consigne prudente : tout le monde rentre entier.","Consigne prudente, mission accomplie : personne sur civière.","Consigne prudente : pas une égratignure dans vos rangs.","Consigne prudente : l'infirmier s'est ennuyé, et c'est tant mieux."],
  consP1:["Consigne prudente : {b} quand même chez vous.","Consigne prudente, mais {b} quand même chez vous.","Consigne prudente : la prudence n'a pas suffi, {b} chez vous.","Consigne prudente, et pourtant : {b} dans vos rangs."],
  /* la buvette (analyse) */
  desequi:["Composition déséquilibrée ({c}) : {e} vous a coûté cher.","Une composition bancale ({c}) : {e} vous a coûté cher.","Avec {c}, l'équipe penchait : {e} vous a coûté cher.","{c} sur la feuille : {e}, et ça s'est payé.","Composition mal ficelée ({c}) : {e} a pesé dans le mauvais sens.","On a aligné {c} : {e}, et le terrain a rendu la monnaie."],
  sansEtat:["Composition : {c}, sans état d'équipe particulier.","{c} au coup d'envoi, sans mélange qui fasse la différence.","Avec {c}, pas d'état d'équipe à signaler.","Composition : {c}. Ni alchimie ni chamaille.","{c} sur le terrain, et aucun état d'équipe en jeu."],
  enFace:["En face, ils jouaient avec : {e}.","Chez eux, la composition donnait : {e}.","Leur composition, elle, apportait : {e}.","De leur côté : {e}.","Ils avaient aussi leurs atouts : {e}."],
  discipline:["Discipline : {c} contre vous.","Le carnet de l'arbitre : {c} contre vous.","Côté cartons : {c} contre vous.","L'arbitre a sorti la papeterie : {c} contre vous.","Discipline approximative : {c} contre vous.","Au chapitre des cartons : {c} contre vous."],
  prudent:["Consigne prudente : {b} dans vos rangs, au prix d'une attaque plus timide.","Prudence oblige : {b} dans vos rangs, et une attaque sur la pointe des pieds.","Vous avez joué serré : {b} dans vos rangs, peu de risques devant.","La consigne prudente a protégé vos joueurs ({b}) ; l'attaque, elle, a manqué d'audace.","Pas de folies : {b} dans vos rangs, une attaque raisonnable, un match propre."],
  /* les résumés des autres matchs (resume) */
  rbutA:["But décisif de {j}","Dernier but signé {j}","On retiendra le but de {j}","Le dernier mot est revenu à {j}","Ultime but de {j}","La dernière réalisation est l'œuvre de {j}","Dernière banderille signée {j}","{j} a porté l'estocade","Le coup de grâce est venu de {j}","{j} a mis le point final","C'est {j} qui a fermé la boutique","{j} a signé le dernier acte","Le dernier ballon a fini chez {j}","{j} a eu le mot de la fin","Le rideau est tombé sur un but de {j}","Le tableau d'affichage a fini sur un but de {j}"],
  rbutB:[".",", et la buvette a tremblé.",", sous les vivats.",", au nez et à la barbe de la défense.",", sans trembler.",", d'un geste sûr.",", comme à l'entraînement.",", et le public en redemandait.",", devant un gardien de chèvres médusé.",", en pleine mêlée.",", d'un coup de rein.",", et tout le monde est rentré."],
  rbutLarge:["{w} a déroulé : le dernier but est de {j}.","Promenade de santé pour {w} ; {j} a fermé le bal.","{w} n'a pas fait de quartier, {j} a ajouté la cerise.","Démonstration de {w}, conclue par {j}.","{w} a tout raflé, jusqu'au dernier but de {j}.","Fessée générale : {w} s'est régalé, {j} en dernier."],
  rbutSerre:["Tout s'est joué d'un rien : {j} a fait la différence.","Un but d'écart, et ce but-là porte le nom de {j}.","Il a fallu {j} pour départager tout ce petit monde.","Serré jusqu'au bout ; {j} a tranché.","Duel au couteau, et c'est {j} qui avait la lame.","Un match sur le fil, que {j} a fait basculer."],
  rbutNul:["Tout le monde repart avec un point ; le dernier but est de {j}.","Égalité au bout du compte, malgré le but de {j}.","{j} a remis les compteurs à égalité.","Partage des points, et {j} a eu le dernier mot.","Nul, et le dernier frisson est signé {j}.","Un point chacun ; {j} a marqué le dernier but de l'après-midi."],
  rzero:["Pas un but.","Zéro but, beaucoup de bleus.","Un match fermé à double tour.","Les poteaux n'ont pas tremblé une seule fois.","Aucun but : les filets sont rentrés secs.","Zéro partout, et le public a compté les nuages.","Pas de but, mais des bosses.","Le marqueur officiel a fait des mots croisés.","Deux défenses en béton, un tableau d'affichage endormi.","Un 0 – 0 à l'ancienne : du muscle, pas de buts."],
  rtriple:["Triplé de {j}.","{j} en a mis trois.","Trois buts pour {j}, rien que ça.","{j} s'offre un triplé.","Récital de {j} : trois buts.","{j} a fait coup triple.","Trois fois {j}, trois fois la buvette debout.","{j} repart avec le ballon sous le bras : triplé.","Un, deux, trois : {j} a fait le compte.","Triplé de {j}, et un collier de dents en souvenir."],
  rremo:["{c} revient de loin.","Remontada signée {c}.","{c} renverse le match.","{c} était mené, puis plus du tout.","Retournement de situation pour {c}.","{c} a ressuscité en seconde mi-temps.","Mené, {c} n'a rien lâché et a tout repris.","{c} a retourné la table, et la soupe avec.","On enterrait {c} trop tôt : remontée spectaculaire.","{c} a gagné le match qu'il était en train de perdre."],
  rgrave:["{v} gravement blessé.","{v} sort sur une civière, pour longtemps.","Coup dur pour {v}, gravement touché.","{v} ne rejouera pas de sitôt.","{v} a quitté le terrain allongé, et pour un bout de temps.","Longue convalescence en vue pour {v}.","{v} a pris un choc qui va le clouer au lit.","Les brancardiers ont dû porter {v} jusqu'au chariot."],
  rmort:["{v} y a laissé la vie.","Deuil : {v} ne s'est pas relevé.","{v} a joué son dernier match.","Le match a coûté la vie à {v}.","On porte le deuil de {v}.","{v} est tombé, et ne se relèvera plus.","Le Wood Bowl a pris {v}. Minute de silence au prochain coup d'envoi.","{v} est parti rejoindre les légendes du vestiaire d'en haut."],
  rrouge:["{n}.","{n} : l'arbitre a vidé sa poche.","Match houleux : {n}.","{n}, et des échanges peu courtois.","{n} : on a frôlé l'émeute.","{n}, et l'arbitre est reparti par la porte de derrière.","{n}, dans une ambiance de foire aux bestiaux."],
  /* l'avant-match (coulisses) */
  recoit:["Vous recevez {a}, {r}e du classement.","{A} vient chez vous ; {r}e au classement.","À domicile contre {a}, {r}e de la ligue.","Prochaine visite : {a} ({r}e du classement), dans votre jardin.","Vous accueillez {a}, actuellement {r}e.","Match à la maison contre {a}, {r}e du classement. Sortez les tambours."],
  deplace:["Vous vous déplacez chez {a}, {r}e du classement.","Direction le stade {da} ({r}e du classement).","Déplacement chez {a}, {r}e de la ligue. Prévoyez des navets de rechange.","Vous allez chez {a} ({r}e du classement) : chariot à l'heure, s'il vous plaît.","Match chez {a}, {r}e au classement, devant un public hostile.","On prend la route pour défier {a}, {r}e du classement."],
  danger:["Leur danger numéro un : {j}{s} ({p}, {b} cette saison).","Celui qu'il faudra surveiller : {j}{s} ({p}, {b} cette saison).","Le nom à souligner deux fois : {j}{s} ({p}, {b} cette saison).","Méfiance avec {j}{s} ({p}, {b} cette saison).","Leur meilleure arme : {j}{s} ({p}, {b} cette saison).","À marquer à la culotte : {j}{s} ({p}, {b} cette saison).","Le joueur qui empêche votre défense de dormir : {j}{s} ({p}, {b} cette saison)."],
  aller:["Au match aller : {r} {s}.","Souvenir du match aller : {r} {s}.","La dernière fois : {r} {s}.","Rappel du match aller : {r} {s}.","Au premier épisode : {r} {s}."],
  /* le carnet des records (coulisses) */
  premierBut:["{j} marque le premier but de sa carrière. Un brin d'herbe de l'en-but a été mis sous verre.","Premier but en carrière pour {j} ! Sa mère a fait encadrer la page.","{j} ouvre enfin son compteur en carrière. Le ballon est parti au musée du club.","Premier but de {j} : la buvette a offert une tournée, puis l'a fait payer.","{j} découvre la joie du premier but. Il a embrassé un poteau, par réflexe.","Il fallait bien un début : {j} marque le premier but de sa carrière.","{j} inscrit le premier but de sa vie. Le club a fait graver un petit bout de bois."],
  barreButs:["{j} passe la barre des {n} buts en carrière. Le club fait graver une chope.","{n} buts en carrière pour {j} : la chope gravée est commandée.","{j} atteint {n} buts en carrière. Le forgeron du club grave déjà son nom.","Cap des {n} buts franchi pour {j} ; la tribune a chanté sa chanson (elle n'a qu'un couplet)."],
  nbMatchs:["{j} dispute son {n}e match. Ses genoux demandent une médaille aussi.","{n}e match pour {j}. Le vestiaire lui a offert un tabouret neuf.","{j} fête son {n}e match. Le kiné, lui, fête ses {n} massages.","{n} matchs au compteur pour {j}, et toujours pas une dent en or."],
  nbVict:["{j} atteint {n} adversaires mis hors de combat. Les guérisseurs lui envoient une carte de vœux.","{n} adversaires à l'infirmerie depuis ses débuts : {j} est devenu le meilleur client des guérisseurs.","{j} passe la barre des {n} victimes. Les brancardiers le saluent avec respect, et de loin.","{n} adversaires sortis pour {j} en carrière. Il dit que c'est « involontaire, à chaque fois »."],
  /* la une en bref (gzBref) : le coup dur */
  civiere:["{j} sort sur civière{a}","{j} quitte le terrain sur un brancard{a}","{j} a fini le match allongé{a}","Civière pour {j}{a}","{j} est reparti porté par deux brancardiers{a}","{j} a pris un mauvais coup{a}"],
  /* la chronique : la signature de Gaspard */
  gaspardSig:["Gaspard Plume-de-Corbeau, quarante-trois ans de tribune et pas une dent de devant","Gaspard Plume-de-Corbeau, doyen de la tribune Est","Gaspard Plume-de-Corbeau, qui a tout vu, et deux fois","Gaspard Plume-de-Corbeau, chroniqueur, ancien porteur d'eau, futur légende","Gaspard Plume-de-Corbeau, rédigé entre deux chopes","Gaspard Plume-de-Corbeau, depuis son tabouret attitré","Gaspard Plume-de-Corbeau, qui n'a jamais eu tort (sauf une fois, en 1302)","Gaspard Plume-de-Corbeau, plume acérée, genoux rouillés","Gaspard Plume-de-Corbeau, à la lueur d'une chandelle qui fume","Gaspard Plume-de-Corbeau, la mémoire du Wood Bowl","Gaspard Plume-de-Corbeau, abonné à la tribune depuis avant l'invention de la tribune","Gaspard Plume-de-Corbeau, en direct de la buvette"]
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
  A('record.muet',['{j} reste bloqué{e} à {n} buts cette fois. Le record de {det} respire un peu.','Pas de but pour {j} aujourd\'hui ({n} au compteur). La plaque de {det} reste accrochée, pour l\'instant.','Muet cette semaine, {j} reste à {n} buts. {Il} promet de se rattraper, et les défenseurs le croient.','Le pied de {j} est resté froid : {n} buts, pas un de plus. {det} a dormi tranquille.']);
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
['Je l\'écris avec ma plus belle plume : ','Ceux qui me connaissent le savent : ','Je le dis sans détour, et sans dentier : ','Laissez parler l\'ancien : ','Retenez ceci, petits : ','Entre nous, et entre deux chopes : ','Je ne voulais pas en parler, mais : '].forEach(t=>{if(!GASPARD_DEBUT.includes(t))GASPARD_DEBUT.push(t)});
['Je retourne à ma soupe.','Fin de la leçon. Le prochain qui bâille paie la tournée.','Qu\'on se le dise, de la tribune à la buvette.','Voilà, c\'est écrit. Maintenant, c\'est vrai.','Je pose ma plume, elle a besoin de repos, moi aussi.','Sur ce, je vais me plaindre à la buvette.'].forEach(t=>{if(!GASPARD_FIN.includes(t))GASPARD_FIN.push(t)});
/* les buts racontés : plus de contextes de score */
(()=>{const A=(k,L)=>{if(GAB[k])L.forEach(t=>{if(!GAB[k].includes(t))GAB[k].push(t)})};
  A('ctx_ouvre',['{e} frappe le premier : {s}.','Le premier coup est pour {e} : {s}.','{s} : {e} montre les crocs.','Ça s\'allume pour {e} : {s}.']);
  A('ctx_egalise',['{s} : la balance revient au milieu.','{e} recolle au score : {s}.','{s}, et tout recommence.','Égalisation {de} : {s}.']);
  A('ctx_avantage',['{s} : {e} reprend la main.','{e} passe devant : {s}.','{s}, et {e} respire mieux.','Avantage {de} : {s}.']);
  A('ctx_ecart',['{s} : {e} prend le large.','{e} enfonce le clou : {s}.','{s}, et {a} commence à regarder l\'horloge.','{s} : l\'écart devient un fossé.','{e} déroule : {s}.']);
  A('ctx_reduit',['{s} : {e} n\'a pas dit son dernier mot.','{e} revient à portée : {s}.','{s}, et le suspense renaît.','{e} gratte un but : {s}.']);
  A('ctx_tardif',['{s} à la {m} : on n\'avait plus d\'ongles.','Coup de théâtre à la {m} : {s}.','{s} au bout du suspense, à la {m}.'])})();
/* 18/12 (étape 2b, suite) : horoscope, buvette, buts racontés */
HOROSCOPE.push('Une vieille dette refera surface. Payez-la en navets.','Les étoiles vous conseillent de lacer vos crampons à l\'endroit.','Vous trouverez une dent dans votre soupe. Ce n\'est pas la vôtre.','Votre chance du jour : un adversaire qui glisse.','La comète passe ce soir : faites un vœu, puis un plaquage.','Mercure rétrograde ; votre ailier aussi.','Jour faste pour les passes longues et les dettes courtes.','Un corbeau se posera sur votre banc. Ne le titularisez pas.','Votre porte-bonheur : une chaussette dépareillée.','Méfiez-vous des arbitres qui sourient.','La lune conseille la défense ; le soleil, la sieste.','Vous gagnerez un pari. Vous perdrez le suivant. Arrêtez après le premier.','Un inconnu vous offrira une chope. Elle sera tiède.','Votre étoile est voilée ; votre pilier, lui, est velu.','Excellente semaine pour réconcilier deux joueurs. Ou pour les séparer à coups de seau.','Les astres disent oui. La buvette dit peut-être.','Saturne vous trouve un peu mou du genou.','Un rêve de victoire vous attend. Réveil prévu à la mi-temps.','Évitez les échelles, les chats noirs et les cogneurs adverses.','Vous retrouverez un objet perdu : probablement une dent.','Jupiter vous prête sa force ; il la voudra rendue lundi.','Les nuages annoncent de la boue. Les cogneurs annoncent pire.','Un compliment inattendu viendra de l\'arbitre. Méfiance.','Votre nombre porte-bonheur : le nombre de vos titulaires debout à la fin.','La comète vous recommande les passes en cloche.','Un vieux rival vous écrira. Ne lisez pas à voix haute.','Semaine idéale pour tenter un plan audacieux. Ou pour s\'en vanter.','Le vent tourne. Votre casque aussi, si vous ne serrez pas la sangle.','Un oiseau de malheur survolera le stade. Ce sera un pigeon, rassurez-vous.','La chance sourit aux audacieux et aux gens bien protégés.','Grosse fatigue en vue : prévoyez une sieste réglementaire.','Vos ennemis complotent. Vos amis aussi, mais pour la tournée.','Un présage : la buvette sera à court de saucisses avant la mi-temps.','Bonne semaine pour les jeunes ; les vieux, gardez vos genoux au chaud.','Un mystère sera résolu : qui a mangé le ballon de rechange.','L\'horoscope est formel : vous ferez au moins un match.','Mars vous rend irritable. Visez l\'adversaire, pas le banc.','Votre ombre sera plus rapide que vous. Ne lui confiez pas la balle.');
Object.assign(GZV,{
  frais:["Vos titulaires étaient frais (forme moyenne {f}), et ça s'est vu en fin de match.","Forme moyenne de {f} au coup d'envoi : vos joueurs couraient encore à la dernière minute.","Des titulaires reposés (forme {f}) : l'entraînement a payé.","Avec une forme moyenne de {f}, vos joueurs avaient du jus jusqu'au bout.","Forme {f} au coup d'envoi : des jambes neuves, et ça s'est senti.","Vos joueurs sont arrivés pimpants (forme {f}) et sont repartis pareil.","Une forme moyenne de {f} : on aurait dit des chevreaux au printemps.","Forme {f} : la fraîcheur a fait la différence dans le dernier quart d'heure.","Des jambes légères (forme {f}) : l'adversaire, lui, tirait la langue.","Forme moyenne {f} : vos titulaires ont couru comme si la bière était au bout."],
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
