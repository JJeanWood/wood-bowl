/* ================= WOOD BOWL · LES LÉGENDES =================
   36 joueurs et joueuses uniques : deux par peuple et par poste. Chacun n'existe qu'une fois
   par partie, porte une carte dorée et un pouvoir qui n'appartient qu'à lui. */
const POUVOIRS={
  /* LABO (14/12) : l'Avatar du Chaos (pacte) */
  avatar:{nom:'Le Grand Dessein',desc:"+4 % en attaque pour toute l'équipe, et parfois un but que personne n'a vu venir. Mais il a faim : environ un match sur six, il dévore un joueur de son propre club."},
  rempart:{nom:'Rempart',desc:"+10 % en défense pour toute l'équipe tant qu'il ou elle est sur le terrain."},
  terreur:{nom:'Terreur',desc:"Fait trembler l'adversaire : son attaque perd 7 %."},
  eclair:{nom:'Éclair',desc:"Entraîne toute l'équipe dans sa course : +8 % en attaque."},
  finisseur:{nom:'Finisseur',desc:"Ne rate rien : tente sa chance plus souvent, et il lui suffit de dépasser la défense de 5 % pour marquer (au lieu de 18 %)."},
  meneur:{nom:'Meneur de jeu',desc:"Confisque le ballon : votre équipe a la possession plus souvent (+4,5 points)."},
  capitaine:{nom:'Capitaine',desc:"Galvanise les siens : +5 % en attaque et en défense pour toute l'équipe."},
  boucher:{nom:'Boucher',desc:"Son équipe frappe plus souvent (+10 %), et ses propres coups font bien plus mal. Personne n'ose l'approcher : +4 % en défense."},
  roc:{nom:'Roc',desc:"Presque impossible à blesser (85 % de ses blessures deviennent un simple sonné), et il couvre ses coéquipiers : les coups adverses font 30 % moins mal. Un roc en défense : +4 % en défense pour son équipe."},
  sangfroid:{nom:'Sang-froid',desc:"Grand dans les fins de match : +15 % en attaque pour l'équipe dans les trois derniers temps forts."},
  souffle:{nom:'Second souffle',desc:"Ses coéquipiers se fatiguent moins : 5 points de forme en moins perdus par match. Et dans le dernier tiers du match, le second souffle : +10 % en attaque."},
  idole:{nom:'Idole des foules',desc:"Le public l'adore : +4 po à chaque match joué et la ferveur grimpe plus vite. Le public pousse : +5 % en attaque à domicile, +2 % à l'extérieur."},
  esquive:{nom:'Insaisissable',desc:"Esquive un coup sur deux, et on ne le rattrape pas, même ballon sous le bras : +4 % en attaque."},
  charmeur:{nom:'Charmeur',desc:"L'arbitre ne lui met jamais de carton, et penche un peu pour son équipe : +3 % en attaque et en défense."},
  ombre:{nom:"Lame dans l'ombre",desc:"À chaque temps fort, 17 % de chances de tenter d'éliminer discrètement un adversaire (une seule tentative par match pour toute l'équipe). Le danger rôde : son équipe gagne +3 % en défense, l'adversaire n'ose plus s'avancer."},
  roublard:{nom:'Roublard',desc:"Marque en douce : 6 % de chances à chaque temps fort, et l'arbitre ne voit rien une fois sur deux."},
  artificier:{nom:'Artificier',desc:"Arme secrète deux fois par match, et elle rate rarement. Ses explosions désorganisent l'adversaire : +4 % en attaque."}
};
/* 15/12 (choix de Juju) : deux super-capacités de plus */
POUVOIRS.demolisseur={nom:'Démolisseur',desc:"Une fois par match, il fonce sur la star adverse. Ça porte environ une fois sur trois (elle peut l'esquiver, être protégée ou encaisser). Quand ça porte, la star sort ; mais une fois sur quatre, l'arbitre a tout vu : carton rouge."};
POUVOIRS.gardecorps={nom:'Garde du corps',desc:"Les coups visant son passeur ou sa star, même ciblés, sont détournés une fois sur deux : c'est lui qui encaisse, et il encaisse bien. La défense joue rassurée : +4 % en défense."};
/* bf, bv, bt : bonus de force, vitesse, balle par rapport à un joueur moyen de son peuple et de son poste */
const LEGENDES=[
 {id:'L01',nom:'Sire Gontran le Mur',sexe:'m',race:'humain',poste:'Cogneur',b:[24,8,14],pv:'rempart',bio:"Ancien chevalier, il a tenu seul un pont pendant trois jours. Le pont, depuis, porte son nom."},
 {id:'L02',nom:'Mathilde Brise-Lance',sexe:'f',race:'humain',poste:'Cogneur',b:[22,14,10],pv:'terreur',bio:"A brisé onze lances en tournoi, puis les chevaliers qui les tenaient."},
 {id:'L03',nom:'Lancelin Pied-Léger',sexe:'m',race:'humain',poste:'Coureur',b:[8,24,14],pv:'eclair',bio:"Personne ne l'a jamais vu courir : on le voit seulement arriver."},
 {id:'L04',nom:'Aliénor la Flèche',sexe:'f',race:'humain',poste:'Coureur',b:[10,22,16],pv:'finisseur',bio:"Archère reconvertie. Elle vise toujours le cœur de l'en-but."},
 {id:'L05',nom:"Maître Anselme Main-d'Or",sexe:'m',race:'humain',poste:'Passeur',b:[8,12,24],pv:'meneur',bio:"Sa main gauche est en or massif depuis un pari perdu contre un dragon. Elle lance mieux qu'avant."},
 {id:'L06',nom:'Dame Ysolde la Stratège',sexe:'f',race:'humain',poste:'Passeur',b:[10,12,22],pv:'capitaine',bio:"A gagné trois guerres sur le papier, et une vraie avec un ballon."},
 {id:'L07',nom:'Grakkus Brise-Tout',sexe:'m',race:'orque',poste:'Cogneur',b:[22,6,8],pv:'boucher',bio:"Sa mâchoire de fer lui a été posée par un forgeron nain. Le forgeron ne s'en est jamais remis."},
 {id:'L08',nom:'Mama Ghorza',sexe:'f',race:'orque',poste:'Cogneur',b:[20,8,10],pv:'terreur',bio:"Matriarche de dix-sept fils, tous joueurs, tous terrifiés par elle."},
 {id:'L09',nom:'Throk le Bélier',sexe:'m',race:'orque',poste:'Coureur',b:[16,20,8],pv:'finisseur',bio:"Il ne contourne pas les défenseurs. Il passe au travers."},
 {id:'L10',nom:'Urzha Sabot-de-Fer',sexe:'f',race:'orque',poste:'Coureur',b:[12,22,10],pv:'eclair',bio:"Ses bottes ferrées laissent des sillons fumants sur la pelouse."},
 {id:'L11',nom:'Krâsh Lance-Crâne',sexe:'m',race:'orque',poste:'Passeur',b:[14,10,22],pv:'meneur',bio:"Son ballon porte-bonheur a une forme de crâne. Personne n'ose demander pourquoi."},
 {id:'L12',nom:'Shagra la Hurleuse',sexe:'f',race:'orque',poste:'Passeur',b:[14,12,20],pv:'capitaine',bio:"Sa voix porte à trois lieues. Ses consignes aussi."},
 {id:'L13',nom:'Thrain Enclume-de-Fer',sexe:'m',race:'nain',poste:'Cogneur',b:[22,6,10],pv:'roc',bio:"Un troll lui est tombé dessus en 1412. Le troll a eu mal."},
 {id:'L14',nom:"Hildur Barbe-d'Acier",sexe:'f',race:'nain',poste:'Cogneur',b:[20,8,12],pv:'rempart',bio:"Ses tresses cerclées d'acier ont déjà assommé deux arbitres. Par accident, jure-t-elle."},
 {id:'L15',nom:'Brokk Tonnerre-Court',sexe:'m',race:'nain',poste:'Coureur',b:[10,24,10],pv:'sangfroid',bio:"Le nain le plus rapide de l'histoire. Il l'est surtout dans les dernières minutes."},
 {id:'L16',nom:'Dagna Roule-Tonneau',sexe:'f',race:'nain',poste:'Coureur',b:[12,22,12],pv:'eclair',bio:"Elle s'entraîne en poussant des tonneaux pleins dans les galeries. En montée."},
 {id:'L17',nom:'Ormund le Vieux Renard',sexe:'m',race:'nain',poste:'Passeur',b:[10,8,24],pv:'souffle',bio:"Quatre-vingt-dix saisons au compteur. Il connaît toutes les ruses, il en a inventé la moitié."},
 {id:'L18',nom:'Skalda Trois-Pintes',sexe:'f',race:'nain',poste:'Passeur',b:[12,10,22],pv:'idole',bio:"Chante, boit, passe, gagne. Le public la suit de taverne en taverne."},
 {id:'L19',nom:'Thirandil Gant-de-Soie',sexe:'m',race:'elfe',poste:'Cogneur',b:[22,14,12],pv:'esquive',bio:"N'a jamais taché ses gants blancs. Ni pris un coup."},
 {id:'L20',nom:'Faëlys Ronce',sexe:'f',race:'elfe',poste:'Cogneur',b:[22,12,14],pv:'charmeur',bio:"Douce comme une rose, piquante comme sa tige. Les arbitres ne voient que la rose."},
 {id:'L21',nom:'Aelindor Vent-du-Nord',sexe:'m',race:'elfe',poste:'Coureur',b:[8,22,16],pv:'finisseur',bio:"On dit qu'il a dépassé une tempête. La tempête conteste."},
 {id:'L22',nom:"Sylvaël l'Insaisissable",sexe:'f',race:'elfe',poste:'Coureur',b:[8,24,14],pv:'esquive',bio:"Cent matchs, zéro plaquage subi. Une feuille dans le vent, avec un ballon."},
 {id:'L23',nom:'Célandre Œil-de-Faucon',sexe:'f',race:'elfe',poste:'Passeur',b:[8,14,24],pv:'meneur',bio:"Voit une ouverture avant qu'elle n'existe. Et la passe y arrive."},
 {id:'L24',nom:'Lirian Mille-Printemps',sexe:'m',race:'elfe',poste:'Passeur',b:[8,12,24],pv:'sangfroid',bio:"Mille ans de calme. Il a vu passer trois empires et autant de défenses."},
 {id:'L25',nom:'Vhaëris la Veuve',sexe:'f',race:'elfenoir',poste:'Cogneur',b:[20,14,12],pv:'ombre',bio:"Sept maris, sept accidents. Ses adversaires évitent de lui serrer la main."},
 {id:'L26',nom:'Malzhor Lame-Grise',sexe:'m',race:'elfenoir',poste:'Cogneur',b:[22,12,10],pv:'boucher',bio:"Chaque cicatrice rituelle de son visage raconte un match. Aucun ne finit bien pour l'adversaire."},
 {id:'L27',nom:'Nyx Sans-Bruit',sexe:'f',race:'elfenoir',poste:'Coureur',b:[8,22,16],pv:'roublard',bio:"Elle marque, et l'arbitre cherche encore le ballon."},
 {id:'L28',nom:"Zaeryn l'Éclipse",sexe:'m',race:'elfenoir',poste:'Coureur',b:[10,24,12],pv:'finisseur',bio:"Passe dans l'ombre des défenseurs comme la lune devant le soleil."},
 {id:'L29',nom:'Ilvara Langue-de-Vipère',sexe:'f',race:'elfenoir',poste:'Passeur',b:[8,12,24],pv:'charmeur',bio:"Elle convainc l'arbitre, ses adversaires et parfois ses propres coéquipiers."},
 {id:'L30',nom:'Kaelith le Tisseur',sexe:'m',race:'elfenoir',poste:'Passeur',b:[10,12,22],pv:'terreur',bio:"Tisse ses passes comme une araignée sa toile. On s'y prend, on n'en sort plus."},
 {id:'L31',nom:'Snikkit Gros-Bras',sexe:'m',race:'gobelin',poste:'Cogneur',b:[24,10,10],pv:'artificier',bio:"Son bras mécanique a été bricolé dans une baratte. Il cogne, il fume, parfois il explose."},
 {id:'L32',nom:'Mère Grizzla',sexe:'f',race:'gobelin',poste:'Cogneur',b:[20,8,12],pv:'boucher',bio:"Armée de son rouleau à pâtisserie, elle a mis à terre une ligne entière d'orques."},
 {id:'L33',nom:'Zip le Fusé',sexe:'m',race:'gobelin',poste:'Coureur',b:[8,26,10],pv:'eclair',bio:"Attaché à une fusée de feu d'artifice. Il sait démarrer, pas encore s'arrêter."},
 {id:'L34',nom:'Nakka Doigts-Collants',sexe:'f',race:'gobelin',poste:'Coureur',b:[10,22,14],pv:'roublard',bio:"Le ballon colle à ses gants. Les montres des spectateurs aussi."},
 {id:'L35',nom:"Grotz l'Inventeur",sexe:'m',race:'gobelin',poste:'Passeur',b:[8,12,22],pv:'artificier',bio:"Son sac à dos fume, siffle et lance des ballons tout seul. Il prétend le contrôler."},
 {id:'L36',nom:"Pipka Bouche-d'Or",sexe:'f',race:'gobelin',poste:'Passeur',b:[10,14,20],pv:'idole',bio:"Sa dent en or brille sous les projecteurs. La foule chante son nom à chaque passe."},
 /* LABO (08/12) : la légende demandée par Juju, un pilier éléphant rose */
 {id:'L37',nom:"Barrigou l'Éléphant rose",sexe:'m',race:'mastodonte',espece:'elephant',poste:'Pilier',b:[22,6,10],pv:'memoire',bio:"Personne ne sait d'où il vient. Ceux qui l'ont vu jouer jurent qu'ils n'avaient rien bu."},
 /* LABO (08/12) : halfelins et magiciens légendaires */
 {id:'L38',nom:'Mère Tartine',sexe:'f',race:'halfelin',poste:'Passeur',b:[8,12,20],pv:'festin',bio:"Ses tartes ont réconcilié deux clubs ennemis et un dragon. Elle joue passeuse entre deux fournées."},
 {id:'L39',nom:'Filou Pied-Velu',sexe:'m',race:'halfelin',poste:'Coureur',b:[8,22,14],pv:'filou',bio:"Personne ne l'a jamais plaqué. Certains jurent qu'il passe entre les jambes des trolls sans se baisser."},
 {id:'L40',nom:'Grand Mage Albéric',sexe:'m',race:'humain',poste:'Magicien',b:[6,6,18],pv:'archimage',age:68,bio:"Doyen de l'Académie des Arcanes, il a rejoint le Wood Bowl « pour la recherche ». On le soupçonne surtout d'aimer la bagarre."},
 {id:'L41',nom:'Grand-Mère Ourgha',sexe:'f',race:'orque',poste:'Magicien',b:[12,6,12],pv:'loup',age:61,bio:"Chamane de la tribu des Crocs-Gris. Son loup l'accompagne partout, y compris dans les vestiaires."},
 /* LABO (12/12) : les légendes du Chaos */
 {id:'L42',nom:'Vorgath Trois-Cornes',sexe:'m',race:'chaos',poste:'Cogneur',b:[16,8,8],pv:'fournaise',mut:'demon',bio:"Il est sorti d'un volcan en pleine finale. On n'a jamais su s'il était venu jouer ou juste se réchauffer."},
 {id:'L43',nom:'Mère Tentacule',sexe:'f',race:'chaos',poste:'Passeur',b:[6,12,20],pv:'millebras',mut:'tentacule',age:44,bio:"Elle a élevé douze mutants et ne lâche jamais rien. Surtout pas un ballon."},
 {id:'L44',nom:'Le Grand Muté',sexe:'m',race:'chaos',poste:'Cogneur',b:[12,12,10],pv:'metamorphose',mut:'instable',bio:"Personne ne sait à quoi il ressemblera au prochain match. Lui non plus. Il a des cornes, des écailles, une pince et un œil de trop, pour commencer."},
 {id:'L45',nom:'Sa Majesté Raton Ier',sexe:'m',race:'rat',poste:'Passeur',b:[6,14,14],pv:'roiRats',bio:"Roi autoproclamé de tous les égouts du royaume. Sa couronne vient d'une poubelle de château, ses sujets sont innombrables, et il les connaît tous par leur nom. Enfin, presque."},
 {id:'L46',nom:'Mère Vermine',sexe:'f',race:'rat',poste:'Cogneur',b:[14,8,8],pv:'nichee',age:41,bio:"Elle a élevé trois cents petits, dont une bonne moitié joue encore. Elle a toujours un bouillon de cave sur le feu, et un coup de queue qui ne pardonne pas."},
];
/* LABO : les légendes des amis. Elles ne sont jamais tirées au hasard : elles arrivent par un happening du créateur.
   Pouvoir secret (La Jambe) : les autres joueurs ne voient que « ??? ». */
Object.assign(POUVOIRS,{
  delire:{nom:"Qu'attendons-nous ?!",desc:"Quand son équipe est menée ou part outsider : +15 % en attaque et en défense. Il charge deux fois plus souvent."},
  maitre:{nom:"Toujours un coup d'avance",secret:true,desc:"Il voit le jeu avant tout le monde : quand l'adversaire choisit le plan qui contre celui de son équipe, il n'en tire que la moitié du bonus. Et on ne l'attrape jamais : il esquive un coup sur deux, visé ou non (l'agresseur raté prend un jaune une fois sur deux) ; un coup qui le touche est d'un cran moins grave ; bombes, charges et mêlées générales passent à côté de lui ; il ne meurt jamais. Plus on s'acharne sur lui, plus son équipe en profite : chaque adversaire qui le cible donne +3 % en attaque et en défense, et chaque coup qu'on lui destine encore +4 %, même détourné par un pilier ou un garde du corps, esquivé ou raté : c'est l'intention qui compte (jusqu'à +32 %). Et si on le laisse tranquille, il prend de l'assurance : chaque match d'affilée sans être ciblé ajoute un peu de défense et encore plus d'attaque, car ses passes trouvent toujours preneur (jusqu'à +4 % en défense et +6 % en attaque après six matchs). Le jour où on le cible, cette assurance retombe à zéro."},
  sang:{nom:'Dans le sang',desc:"Avec le plan Pressing : pas de fatigue du pressing, +20 % de charges et +10 % en attaque. Avec un autre plan, il harcèle quand même : +7 % en défense et +4 % en attaque."},
  folie:{nom:'Passes folles',desc:"+15 % en attaque, mais un demi-point de possession en moins : ça part dans tous les sens."},
  quartier:{nom:'Pas de quartier',desc:"Son équipe charge un peu plus souvent (+12 %) et à coup sûr au premier temps fort. Ses coups sont presque deux fois plus violents, et il achève en priorité un adversaire déjà touché. La peur qu'il inspire donne +5 % en attaque à son équipe. Jamais garde du corps."},
  chapardage:{nom:'Chapardage',desc:"Une fois par match, il tente un but en douce : réussi une fois sur trois, et repéré par l'arbitre une fois sur quatre. Mine de rien, il chipe aussi quelques ballons au passage."},
  festin:{nom:'Pause goûter',desc:"À la mi-temps, elle sert ses tartes (sur le terrain ou depuis le banc) : ses coéquipiers reprennent 8 points de forme et jouent mieux en 2e mi-temps (+3 %). Après le match, son festin rend 8 points de forme à toute l'équipe. Une fois sur vingt, la tarte est trop lourde (−3 % en attaque)."},
  filou:{nom:'Entre les jambes',desc:"Une fois par mi-temps, il file entre les jambes d'un adversaire et tente un but presque sans défense (un peu moins d'une fois sur trois). Les ordres de ciblage contre lui échouent toujours. Rarement, un gros lui marche dessus."},
  archimage:{nom:'Archimagie',desc:"Lance deux sorts par match, même depuis le banc et à pleine puissance (boule de feu, bourrasque ou rune), et l'arbitre ne le voit jamais. Il contre le premier sort d'un magicien adverse. Une fois sur vingt, il se change en crapaud."},
  fournaise:{nom:'Fournaise',desc:"Démon parmi les démons : ses charges blessent beaucoup plus fort (×1,5, en plus de ses cornes). L'arbitre le surveille de près."},
  millebras:{nom:'Mille Bras',desc:"Ses tentacules arrachent le ballon au moment où l'adversaire va marquer : jusqu'à deux fois par match, 3 fois sur 10."},
  roiRats:{nom:'Le Roi des Rats',desc:"Chaque autre rat titulaire de son équipe lui jure fidélité : +1,2 % en attaque et en défense par rat sur le terrain, jusqu'à +12 %."},
  nichee:{nom:'La Nichée',desc:"Elle soigne ses petits : les rats blessés de son club guérissent deux fois plus vite, même quand elle est sur le banc."},
  metamorphose:{nom:'Métamorphose',desc:"À chaque coup d'envoi, il devient une autre créature (cornes, tentacules, tête de bouc ou troisième œil) avec son pouvoir, et son corps est toujours dans un bon jour (+6 à +16 % sur toutes ses notes)."},
  loup:{nom:"L'Esprit du loup",desc:"En plus de son cri de guerre, au premier blessé de son camp, son loup mord le fautif (6 fois sur 10) et toute l'équipe attaque plus fort jusqu'à la fin du match (+8 %). Rarement, le loup se trompe de cible."},
  memoire:{nom:"Mémoire d'éléphant",desc:"Il n'oublie rien : +4 % en attaque et en défense contre un club déjà affronté cette saison, +3 % de plus contre un club qui a blessé un de ses coéquipiers. Ça trompe énormément : la Lecture adverse met 20 minutes de plus. Et les adversaires voient des éléphants roses : −5 % en attaque, −7 % s'ils jouent Brutal."},
  carapace:{nom:'Carapace de Jade',desc:"+16 % en défense, et +2,5 % en attaque : la carapace avance. Il intercepte un coup sur quatre destiné à un coéquipier, sans jamais être blessé en interceptant. Il se fatigue deux fois moins."},
  punk:{nom:'Le Punk',desc:"Son équipe charge plus souvent (+30 %) et ses coups sont deux fois plus violents. Chaque carton qu'il prend enflamme son équipe (sauf ceux pris pour avoir raté un adversaire insaisissable) : +8 % en attaque jusqu'à la fin du match (au plus +16 %). L'arbitre le repère une fois et demie plus souvent. Le spectacle galvanise son équipe : +11 % en attaque."},
  envol:{nom:"L'Envol",desc:"Une fois par match, sa tentative ignore 35 % de la défense. Les coups contre lui ratent une fois sur quatre. Il se fatigue un quart de moins."},
  marionnette:{nom:'Le Marionnettiste',desc:"Il brouille les stratèges adverses : une fois sur deux, leur rapport annonce un faux plan pour son équipe. Contre un club de l'ordinateur, avec un stratège, il devine toujours son plan. En match, il corrige le plan de son équipe pour contrer celui d'en face (7 fois sur 10). Ses fils invisibles mettent chacun à sa place : +3 % en attaque et en défense."}
});
const LEG_AMIS=[
 {id:'A01',ami:'Hugo',nom:'Hugo Délire',sexe:'m',race:'humain',poste:'Cogneur',b:[22,10,12],pv:'delire',img:'amis/hugo_delire',bio:"« Une mort certaine ? De faibles chances de survie ? Qu'attendons-nous ?! »"},
 {id:'A02',ami:'Juju',nom:'La Jambe',sexe:'m',race:'humain',poste:'Passeur',b:[8,20,22],pv:'maitre',img:'amis/la_jambe',bio:"Il a toujours un plan. Personne ne sait lequel."},
 {id:'A03',ami:'Toy Toy',nom:'Toy Toy',sexe:'m',race:'orque',poste:'Cogneur',b:[24,10,8],pv:'sang',img:'amis/toy_toy',bio:"« Le pressing brutal est dans notre sang ! »"},
 {id:'A04',ami:"Greg's",nom:'Grexouille la Fripouille',sexe:'m',race:'chaos',poste:'Passeur',b:[6,16,30],pv:'folie',img:'amis/greg_chaos',bio:"Il veut le chaos. Il a aussi un plan. Les deux se disputent souvent."},
 {id:'A05',ami:'Thomas',nom:"Thorgrim Frappe-d'Abord",sexe:'m',race:'nain',poste:'Cogneur',b:[24,8,12],pv:'quartier',img:'amis/thomas_nain',bio:"« Hit first, hit hard, no mercy. »"},
 {id:'A06',ami:'Nathan',nom:"Boucles d'Or",sexe:'m',race:'gobelin',poste:'Coureur',b:[8,15,6],pv:'chapardage',img:'amis/nathan_gobelin',bio:"Ses boucles blondes dépassent du casque. Le ballon, lui, dépasse de son maillot."},
 {id:'A07',ami:'Adrien',nom:"Adrakor l'Inébranlable",sexe:'m',race:'mastodonte',espece:'tortue',poste:'Pilier',b:[22,6,10],pv:'carapace',img:'amis/adrien_tortue',bio:"Il a vu naître le Wood Bowl. Il compte bien le voir mourir."},
 {id:'A08',ami:'Citybird',nom:'Corbak la Crête',sexe:'m',race:'orque',poste:'Cogneur',b:[24,12,6],pv:'punk',img:'amis/citybird_orque',bio:"L'arbitre ? Connais pas."},
 {id:'A09',ami:'Albert',nom:"Albéran Plume-d'Argent",sexe:'m',race:'elfe',poste:'Coureur',b:[10,24,14],pv:'envol',img:'amis/albert_elfe',bio:"Il ne court pas : il plane. Il reste toujours une plume derrière lui."},
 {id:'A10',ami:'V2M',nom:'Vaelmorn le Marionnettiste',sexe:'m',race:'elfenoir',poste:'Passeur',b:[10,14,24],pv:'marionnette',img:'amis/v2m_elfenoir',bio:"Vous croyez jouer votre plan. Vous jouez le sien."}
];
const legendeDe=id=>LEGENDES.find(l=>l.id===id)||LEG_AMIS.find(l=>l.id===id);
function legendesLibres(S){const pris=new Set();(S.teams||[]).forEach(T=>T.joueurs.forEach(p=>{if(p.leg&&!p.mort)pris.add(p.leg)}));(S.marche||[]).forEach(p=>{if(p.leg)pris.add(p.leg)});(S.teams||[]).forEach(T=>{const g=T.gest;if(g&&g.marcheP)g.marcheP.forEach(p=>{if(p.leg)pris.add(p.leg)})});
  (S.fame||[]).concat(S.morts||[]).forEach(f=>{if(f.leg)pris.add(f.leg)});const inters=S.multi?S.teams.map(T=>T.gest&&T.gest.inter):[S.inter];inters.forEach(I=>{if(I&&I.arrivees)I.arrivees.forEach(a=>{if(a.p&&a.p.leg)pris.add(a.p.leg)})});if(S.draft&&S.draft.vivier)S.draft.vivier.forEach(p=>{if(p.leg)pris.add(p.leg)});
  return LEGENDES.filter(l=>!pris.has(l.id)&&legendeActive(l))}
/* 15/12 : légendes en pause (peuples et magiciens en pause) ou en essai (Labo seulement) */
const legendeActive=l=>(!LEG_EN_PAUSE.includes(l.id));
function vueLegende(S,id){S.legVues=S.legVues||[];if(!S.legVues.includes(id))S.legVues.push(id)}
const LEG_BOOST=[10,6];
/* LABO (07/12) : des légendes vraiment au-dessus du lot, partout. Chaque note monte selon son poids pour le poste
   (un cogneur gagne en force et en vitesse, un passeur en adresse, vitesse et force) : LEG_BOOST[0] points sur la note la plus utile,
   plus LEG_BOOST[1] par division au-dessus de la 4e. Plafonds relevés d'autant, notes jusqu'à 99. Une seule fois par légende (p.legB). */
function boostLegende(p,S){if(!p||!p.leg||p.legB||!POIDS_POSTE[p.poste])return false;
  const w=POIDS_POSTE[p.poste],wm=Math.max(...STATS.map(k=>w[k])),dv=Math.max(0,4-((S&&S.div)||4)),B=LEG_BOOST[0]+LEG_BOOST[1]*dv;
  p.cap=p.cap||{};STATS.forEach(k=>{const b=Math.round(B*w[k]/wm);p[k]=clamp(p[k]+b,40,99);p.cap[k]=clamp((p.cap[k]||p[k])+b,p[k],99)});p.legB=1;return true}
/* les légendes déjà en jeu (anciennes sauvegardes, ligue en cours) reçoivent le même renfort, une seule fois */
function remonterLegendes(S){if(!S||!S.teams)return 0;let n=0;const L=[];S.teams.forEach(T=>(T.joueurs||[]).forEach(p=>L.push(p)));(S.marche||[]).forEach(p=>L.push(p));
  if(S.inter&&S.inter.arrivees)S.inter.arrivees.forEach(a=>a&&L.push(a.p));(S.teams||[]).forEach(T=>{const g=T.gest;if(g&&g.inter&&g.inter.arrivees)g.inter.arrivees.forEach(a=>a&&L.push(a.p))});
  L.forEach(p=>{if(boostLegende(p,S))n++});return n}
function creerLegende(S,L){
  const b=RACES[L.race].base,m=POSTES[L.poste].mod;
  const st=(k,i)=>clamp(Math.round((L.espece?b[k]+ESPECES[L.espece][k]:b[k])+m[k]+(typeof i==='number'?L.b[i]:0)+(L.poste==='Cogneur'&&k==='f'?5:0)),40,97);
  const p={id:S.nextId++,sexe:L.sexe,nom:L.nom,race:L.race,poste:L.poste,f:st('f',0),v:st('v',1),t:st('t',2),forme:ri(80,95),trait:'aucun',tete:L.img||('leg/'+L.id),
    blesse:0,suspendu:0,mort:false,cicatrices:0,etoiles:0,titulaire:false,entr:'repos',gain:null,saisons:3,
    buts:0,victimes:0,matchs:0,pd:0,cj:0,cr:0,sb:0,sv:0,sm:0,sj:0,spd:0,sn:0,snb:0,leg:L.id,pv:L.pv};if(L.mut)p.mut=L.mut;
  p.cap={};STATS.forEach(k=>{p.cap[k]=clamp(p[k]+ri(2,5),p[k],99)});
  p.sp=ri(70,85);p.cap.sp=clamp(p.sp+ri(5,10),p.sp,99);
  if(L.espece)p.espece=L.espece;
  /* LABO : les légendes des amis arrivent à 22 ans, un cran sous leur sommet, avec une vraie marge de progression */
  if(L.ami){p.ami=true;p.age=22;const pr={Cogneur:'f',Pilier:'f',Coureur:'v',Passeur:'t'}[L.poste];
    STATS.forEach(k=>{if(k===pr)p[k]=clamp(p[k]-5,40,97);p.cap[k]=clamp(p[k]+(k===pr?12:8),p[k],99)});p.cap.sp=clamp(p.sp+12,p.sp,99)}
  boostLegende(p,S);
  p.sal=Math.round(salaire(p)*1.5);
  (S._sexe||(S._sexe={}))[p.nom]=p.sexe;S._noms&&S._noms.add(p.nom);
  vueLegende(S,L.id);
  completerJoueur(p,{leg:true});
  if(L.age)p.age=L.age; /* LABO : les vieux magiciens légendaires */
  return p;
}
/* une légende libre, au hasard (on peut filtrer par peuple ou par poste) */
function tirerLegende(S,filtre){const L=legendesLibres(S).filter(l=>!filtre||filtre(l));if(!L.length)return null;const p=creerLegende(S,pick(L));if(p&&S)S._legS=S.saison;return p} /* _legS : saison où une légende s'est présentée */
/* LABO (15/12) : au moins une légende par saison. À mi-saison, si aucune ne s'est encore présentée, la prochaine fournée du marché en contient une. */
const legendeGarantie=S=>S&&S.phase==='saison'&&S._legS!==S.saison&&(S.jour||0)>=Math.ceil(((S.calendrier||[]).length||14)/2);
const aPouvoir=(liste,pv)=>liste.some(p=>p.pv===pv&&!p.temp);

/* LABO (15/12) : le pouvoir de l'Avatar dit ce qu'il gagne quand il dévore */
if(POUVOIRS.avatar)POUVOIRS.avatar.desc="+4 % en attaque pour toute l'équipe, et parfois un but que personne n'a vu venir. Mais il a faim : environ un match sur six, il dévore l'âme d'un joueur de son propre club, et il en sort plus fort (+3 sur chacune de ses notes).";
