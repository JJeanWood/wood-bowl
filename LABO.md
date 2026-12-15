# Le Labo

Le Labo est le brouillon de Wood Bowl : une copie du jeu, en solo, publiée comme artefact Claude privé, où Juju essaie ses idées avant de les mettre dans l'appli.

- Artefact : « Wood Bowl · Le Labo », slug `8120da6d-f7a7-44d5-b5ff-27a0ba3b7c29` (privé). Republier avec `publish_files` (slug + base_version) les seuls fichiers modifiés. Les tableaux du mur des légendes (`img/tableau/`) n'y sont pas : repli automatique sur les portraits.
- Branche git : `labo` (jamais déployée : GitHub Pages ne sert que `main`).
- Différences voulues avec l'appli : étiquette « LABO », pas de ligue entre amis (ni `ligue-ui.js` ni `multijoueur/config.js`), pas de manifeste d'installation.
- Méthode : une idée est d'abord formulée et discutée, puis mise dans le Labo si Juju le demande, puis reportée sur `main` s'il l'adopte (avec tous les tests), ou retirée.
- Remettre le Labo à niveau de l'appli de temps en temps : `git merge main` sur la branche `labo`.

## Idées

| Idée | État |
|---|---|
| 6 joueurs sur le terrain (repère : 3 cogneurs, 2 coureurs, 1 passeur, ou 1 pilier à la place d'un cogneur), effectif de 6 à 10 | **dans le Labo** (29/11/2026 ; 7 joueurs avant) |
| Poste de trois-quarts (3/4), polyvalent : force et vitesse à parts égales | **retiré** (29/11/2026) : les anciens deviennent cogneurs ou coureurs |
| Note « Balle » coupée en Passe et Mains | **retiré** (28/11/2026) : la Passe ne servait qu'aux passeurs. La note s'appelle maintenant **Adresse** (`t`) |
| 7 places fixes avec placement automatique | **retiré** (28/11/2026) : Juju préfère que chacun garde son poste et qu'on compose librement |
| Styles de poste : à partir de 5 titulaires du même poste (Bande de brutes / Le Rouleau, La Charge / La Cavalerie, La Fanfare / Le Grand Orchestre), un point fort et un point faible ; le malus « sans tel poste » disparaît | **dans le Labo** |
| Chaque peuple joue chaque poste à sa façon | en discussion |
| Camaraderie (note cachée `h.k`) : états « Bande de copains » / « Vestiaire glacial », amitiés et brouilles entre deux joueurs (`T.liens`) | **dans le Labo** |
| Le Pilier : poste facultatif, un seul utile à la fois | **dans le Labo** |
| Joueurs libres (prime, notes floues) et sous contrat (transfert, notes sûres) | **dans le Labo** |
| Attractivité du club (stade, ferveur, fidélité, style) : plus de choix au marché et au staff ; jeune prometteur pour les clubs mal classés | **dans le Labo** |
| Marché tiré selon la demande des clubs (`DEMANDE`) | **dans le Labo** |
| Légendes maison : deux apparitions au mur des légendes (même saison ou non), joueurs de l'ordinateur compris → cadre de légende, +3 partout, salaire ×1,5, pouvoir tiré de ses titres | **dans le Labo** (29/11/2026) |
| Happenings (choisis par Juju le 29/11/2026, jamais en première saison) : **lois de la saison** (une règle tirée pour toute la saison, dont « Saison des jeunes ») ; **les Vieilles Gloires** (équipe de vieilles légendes invitée à la coupe ; un club qui la bat se voit proposer un de ses joueurs) ; **marché de minuit** ; **artefact maudit** (objet qui passe au club qui bat son détenteur) ; aussi **scandale de la taverne**, **fantôme**, **grève**, **contrôle des potions** | en discussion (règles à écrire) |
| Remplaçant automatique : même poste, jamais un rival des titulaires | **dans le Labo** (04/12/2026) |
| Nouveaux peuples qui débarquent par surprise | plus tard, un par un, avec Juju |
| Nouveaux peuples : Ratiers d'abord ; Mutants ; Suce-cervelle et Vampires en joueurs rares ; ogres, trolls, minotaures comme Piliers | en attente des portraits |

## Étape 1 : ce qui a changé dans le code (pour le report sur `main`)

- `moteur.js` : `NB_TIT=7`, `EFF_IA=9`, `PLACES`, `STATS=['f','v','t','mn']`, `somme3` (prix et salaires gardent leur échelle), `apport(p,place)`, `placer`, `placesPrevues`, `pj(p)` (place jouée pendant le match, `p._pl`), remplaçant choisi selon la place libérée, états d'équipe revus (sang pur à 7, clan à 5-6, bric et broc à 5 peuples, « Ligne de béliers », « Sans trois-quarts »), `migrerLabo` (déduit les Mains des anciennes sauvegardes, complète les clubs de l'ordinateur à 9).
- Réglages trouvés par simulation (60 parties de 3 saisons, comparées à `main`) : attaque ×1,08 pour garder environ 1,45 but par équipe et par match ; salaires ×0,76 pour garder la même caisse en fin de saison ; blessures par équipe inchangées, donc environ un quart de blessures en moins par joueur.
- `legendes.js` (Mains des légendes), `carriere.js` (effectifs de l'ordinateur, tirs au but), `gazette.js`, `jeu.js`, `style.css`.
- **Pas encore fait** : `ligue.js`, `ligue-ui.js` et le serveur ne connaissent pas les 7 joueurs (le Labo n'a pas de ligue) ; budget de draft et vivier à revoir au moment du report. Aucune légende n'est trois-quarts. Les tests `multijoueur/` ne passent donc plus sur cette branche.

## Étape 1 bis : styles de poste

- `ETATS` : huit entrées marquées `style` (1 = 5 ou 6 du même poste, 2 = les 7). Champs nouveaux : `poss` (part de possession ajoutée) et `antiplan` (part de l'avantage du plan de jeu adverse annulée). `x.maxP` coupe les malus « sans… » dès 5 joueurs du même poste.
- Réglés avec `/tmp/labo/styles.js` (à recopier si besoin : équipes de même talent, 1 500 à 2 000 matchs par cas) : contre une équipe équilibrée, chaque composition prend entre 1,26 et 1,51 point par match (équilibre contre équilibre : 1,40).
- Entre styles totaux : le Rouleau bat la Cavalerie et l'Orchestre (1,75 point), l'Orchestre bat nettement la Cavalerie, le Bloc fait jeu égal avec tous.
- Au passage : défense du coureur ×0,66 et du passeur ×0,67 (au lieu de 0,7), Jambes de feu +3 % / −4 %, Jeu léché +2 %, attaque générale ×1,10.
- **Pas fait** : aucun club de l'ordinateur ne joue un style ; `placer` et `placesPrevues` restent dans le code mais ne servent plus.

## Étape 2 (28/11/2026)

- Les deux failles (renvoi d'un joueur gratuit, offres retirées à volonté) sont corrigées **dans l'appli** (`main`) et reprises ici : `arriver`, `tropRecent`, `indemnite`, `I.tires`.
- Pilier : `POSTES.Pilier`, `POSTES_BASE` (les quatre postes qui comptent pour les styles et les manques), état « Embouteillage » à 2 piliers, salaire ×1,6, `c.effondre` quand il sort. Mesuré : une équipe avec un pilier vaut une équipe sans (1,40 à 1,46 point par match contre 1,44), 1,57 avec trois coureurs.
- Réglages : attaque ×1,14, salaires ×0,72, Cavalerie −18 % en défense, Orchestre −36 % en attaque, Rouleau +20 % / +20 %.
- **Pas fait** : camaraderie et défaites (encaisser mieux une défaite), piliers et joueurs libres en ligue entre amis, portraits propres aux piliers (ils portent ceux de leur peuple).

## Étape 3 (29/11/2026)

- **Clubs de l'ordinateur à style** : `tirerStyles`, `poserStyle`, `postesClub` ; `T.style` (poste) et `T.styleTotal`. Un club par division, deux une fois sur deux ; 40 % vont jusqu'aux 7. `choisirTitulaires` et `postesManquants` en tiennent compte. Mesuré sur 240 saisons : ils prennent environ 8 % de points de moins que les autres clubs de l'ordinateur.
- **Camaraderie et défaites** : `T.dr` (dernier résultat), états « Les coudes serrés » (+3 % après une défaite si la camaraderie moyenne des titulaires est d'au moins 60) et « Règlements de comptes » (−3 % si elle est de 49 ou moins).
- Fréquence mesurée sur 1 200 équipes : « Bande de copains » 14 %, « Vestiaire glacial » environ 15 %.
- La phrase en double de la gazette est corrigée **dans l'appli** et reprise ici.
- **En discussion** : le tableau « chaque peuple joue chaque poste à sa façon » (proposé à Juju le 29/11, pas codé).

## Images en cours (29/11/2026, nuit)

Lancées sur le ComfyUI de Juju (Qwen-Image 2512 Q4 + Lightning 4 étapes, 1024×1024), sortie réelle : `D:\Comfy-Desktop\ComfyUI-Shared\output`.
- **Piliers** (pas de peuple) : ogre, sanglier, troll, crapaud, golem, ours, minotaure, géant, arbre, cerf, gargouille, 2 chacun (`pilier_<espèce><n>_*.png`). L'araignée est abandonnée.
- **Portraits** pour éviter les visages en double à 11 joueurs par club : 75 joueuses et 55 joueurs (`wb_<peuple>_<f?><s|j|v>_<nn>_*.png`), objectif ~14 standard, 3 jeunes, 5 vétéranes par peuple côté femmes ; ~20/5/5 côté hommes.
- Scripts, liste et identifiants des tâches : dossier `labo_images/`. Workflows copiés sur le PC dans `user\default\workflows\woodbowl_lots` et `woodbowl_piliers`.
- **Reste à faire** : récupérer les images, les trier (écarter les ratées), les recadrer en 480×480 JPEG dans `img/`, les déclarer dans `PORTRAITS`/`PORTRAITS_F` ; donner aux Piliers une espèce (`p.espece`) et son portrait, son effet, et un bandeau au marché.

## Mastodontes intégrés (29/11/2026, midi)

- `RACES.mastodonte` (hors `RACE_IDS`, ne compte pour aucun peuple dans `etatsDe`), `ESPECES` (11 espèces, chacune `f/v/t` et un effet `fx` : `cast`, `att`, `def`, `domAtt`, `poss`, `peur`, `regen`, `infatigable`, `dur`, `protegeCou`, `fragile`), `fxPilier`, `PORTRAITS_MASTO`, `NOMS.mastodonte`.
- `nouveauJoueur` : tout pilier devient un mastodonte d'une espèce tirée au hasard. `migrerLabo` convertit les anciens piliers.
- 22 portraits `img/pilier_<espèce><1|2>.jpg` (recadrés sans le liseré). Bandeau « Un mastodonte se présente » au marché.
- Mesuré : pilier à la place d'un cogneur 1,39 point par match, d'un 3/4 1,35, avec 3 coureurs 1,51, deux piliers 1,13 (référence 1,44).

## Nouveaux portraits (29/11/2026, après-midi)

- Génération arrêtée à la demande de Juju après 8 lots sur 12 : 88 portraits, 9 écartés (deux personnages sur l'image, ou un humain à la place d'un elfe noir), 3 reclassés. **79 ajoutés** : 41 joueurs, 38 joueuses, dans `PORTRAITS` / `PORTRAITS_F`.
- Correctif du tirage des visages : `portraitsPris` voit aussi le vivier de draft, les marchés de chaque club et les invités de la coupe ; `S._recents` garde 160 visages au lieu de 24. **Ce défaut existe aussi dans l'appli** (doublons dans le vivier de draft).
- Mesuré sur 20 ligues de 10 amis : 22 visages en double par ligue avant, 1,2 après.

## Temps de jeu (29/11/2026, soir)

- `tempsJeu` (appelé après chaque match pour chaque joueur d'un club humain) : `p.tj` = 8 derniers matchs au club (1 joué, 0 banc ; blessure ou suspension ne comptent pas). À 1 match joué ou moins sur 8 : `p.impat={reste}` avec un délai de 5 matchs (camaraderie ≥ 70), 3, ou 2 (camaraderie ≤ 40). Délai écoulé sur le banc : `p.depart`.
- `decisionDepart` : promettre (il doit jouer au match suivant, sinon il part sans indemnité), vendre à 60 % de sa valeur, ou laisser filer. Messages dans la gazette du club (`p._tjMsg`).
- Exemptés : jeunes (20 ans ou moins, ou jeunes du pays) pendant leur première saison au club, joueurs prêtés. Aucune note n'est perdue.
- `MAX_EFFECTIF` passe à 14. Pastilles au vestiaire (« 2/5 », « IMPATIENT · 2 », « PROMESSE », « VEUT PARTIR ») et bloc « Temps de jeu » sur la carte du joueur.
- **Pas fait** : en ligue entre amis, la liste publique des joueurs qui veulent partir et les offres des autres clubs.

## Retours de Juju (29/11/2026, soir)

- Lisibilité : couleurs de texte claires codées en dur, illisibles dans les thèmes clairs (Carte à collectionner, Programme de match). Nouvelles variables `--txt-bon`, `--txt-mal`, `--txt-niv0/1/3`, `--sur-or`, redéfinies par ces thèmes. Vérifié par un contrôle automatique du contraste sur tous les onglets et sous-onglets des cinq thèmes, en saison et à l'intersaison (script `/tmp/labo/contraste.py`, à recopier). **Aussi corrigé dans l'appli.**
- Étoiles du stratège : normal, un stratège se trompe parfois (fiabilité 55 % à 97 % selon son niveau).
- Piliers : 3,7 par saison en moyenne au marché, aucune saison sans ; poids relevé de 0,45 à 0,65 (environ un toutes les deux journées).
- Renvoi d'un joueur gratuit : les garde-fous marchent pour les nouvelles recrues ; les joueurs gratuits recrutés avant eux reçoivent un coût nul à la reprise de la partie. **Aussi dans l'appli.**
- Notes cachées : Camaraderie révélée dès la 4e division, Mental en 3e, Régularité en 2e, Robustesse en 1re. Avant leur division : une ligne « Note mystère · ? · révélée en… » sans le nom de la note, et la pierre de brume sur le cadre (Juju tient à ces indices).

## Six joueurs et légendes maison (29/11/2026, nuit)

- **Six titulaires**, le trois-quarts disparaît. `NB_TIT=6`, `EFF_IA=8`, effectif de 6 à 10 (`MIN_EFFECTIF`, `MAX_EFFECTIF`). Départ : 3 cogneurs, 2 coureurs, 1 passeur et 2 remplaçants. `DEMANDE` : Cogneur 3, Coureur 2, Passeur 1, Pilier 0,65. Un ancien trois-quarts devient cogneur (si sa force ≥ sa vitesse) ou coureur (`migrerLabo`).
- États revus : sang pur à 6, clan à 4-5, bric et broc à 4 peuples ; Mur de brutes à 4 cogneurs, Jambes de feu à 3 coureurs, Jeu léché à 2-3 passeurs ; styles : Bande de brutes 5 cogneurs, Rouleau 6 ; Charge 4-5 coureurs, Cavalerie 6 ; Fanfare 4-5 passeurs, Orchestre 6. « Ligne de béliers », « Le Pack », « Le Bloc » et « Sans trois-quarts » supprimés. Les malus « sans tel poste » sautent dès qu'un style est en place.
- Rééquilibrage : défense du cogneur ×1,2 (sinon 2 cogneurs valaient mieux que 3), attaque du passeur ×0,93, attaque générale ×1,40 (1,40 but par équipe et par match). Brutes 1,06/1,08, Rouleau 1,14/1,14, Cavalerie −14 % en défense, Fanfare −11 % en attaque, Orchestre −32 %. Résultat face à une équipe de base : toutes les compositions entre 1,35 et 1,47 point par match (base 1,39) ; pilier à la place d'un cogneur 1,36 ; deux piliers 0,96. Entre styles extrêmes, les cogneurs battent coureurs et passeurs, les passeurs battent les coureurs.
- **Légendes maison** (`LEG_SEUIL=2`) : chaque titre du mur ajoute 1 à `p.tab` et son numéro dans `p.titres`. À 2, `promouvoirLegende` : `p.leg='M'+id`, `p.legM`, +3 partout, salaire ×1,5, pouvoir choisi par `pouvoirMerite` (titre le plus fréquent, puis peuple et poste : buteur → Finisseur, Roublard pour un gobelin, Lame dans l'ombre pour un elfe noir, Sang-froid sinon ; passeur → Capitaine, Éclair ou Meneur de jeu ; boucher → Boucher, Terreur ou Lame dans l'ombre ; joueur de la saison → selon le poste). Une ligne « Entre dans la légende » s'ajoute au mur (elle ne compte pas). Fiche : `legMaison(p)` (pouvoir et biographie tirée des titres). Carte d'un joueur sur le chemin : « Au mur des légendes : 1 tableau. Encore 1… ». Les anciens tableaux sont recomptés à la reprise d'une partie (`o.tabV1`).
- Fréquence mesurée : environ 0,6 légende maison par saison dans toute la division (91 sur 150 saisons simulées), dont une sur huit chez le joueur ; la première arrive en général dès la saison 1 ou 2 (un joueur peut faire deux titres la même saison).

## Pierre-feuille-ciseaux entre styles (29/11/2026, nuit)

- Retour de Juju : une équipe de cogneurs battait à la fois les coureurs et les passeurs. Maintenant les styles se tiennent en respect : **les coureurs battent les cogneurs** (trop vifs), **les cogneurs battent les passeurs** (ils les écrasent), **les passeurs battent les coureurs** (ils confisquent le ballon). Sens choisi parce qu'il colle à ce que le moteur faisait déjà naturellement pour deux des trois duels.
- Code : `fam` et `famN` sur les états de style ; `BAT` (qui bat qui) et `BAT_K` (bonus en attaque et en défense pour le gagnant, malus inverse pour le perdant, réglé séparément pour 5 et pour 6 joueurs du même poste) appliqués dans `notes(c)`.
- Mesures (2 500 matchs par duel) : le style favori prend 1,60 à 1,72 point par match, le style défavorisé 1,07 à 1,23. Face à une équipe classique, rien ne change (1,41 à 1,48). Buts : 1,43 par équipe et par match.
- Interface : l'aide des styles explique le triangle ; sous la composition, une ligne dit contre quel style on a l'avantage et lequel on craint. Le marqueur de poste manquant tient compte des nouveaux seuils (5 cogneurs, 4 coureurs, 4 passeurs).
- Lisibilité : les listes déroulantes (ordres aux joueurs, marquage, filtres) s'ouvraient en blanc dans les thèmes sombres. `html{color-scheme:dark}` par défaut, et `select`/`option` aux couleurs du thème (`--planche`, `--creme`). Les thèmes clairs gardent leurs listes claires. **Aussi dans l'appli.**
- Reprise des parties en cours (retour de Juju, « Super Buteur ») : un joueur déjà présent deux fois ou plus au mur avant l'arrivée des légendes maison devient légende dès l'ouverture de la partie (`o.tabV2` : titres recomptés depuis le mur, reconnus au nom et au portrait, ou au nom et au peuple si le portrait a changé).
- Super Buteur n'était toujours pas légende : la reprise exigeait le même nom **et** le même portrait (ou le même peuple), et ne tournait qu'une fois. Maintenant le mur est recompté à chaque ouverture ; un joueur est reconnu à son nom et à son portrait, ou à son seul nom s'il est le seul à le porter. Les nouveaux tableaux retiennent l'identifiant du joueur (`e.pid`), et « Renommer le joueur » renomme aussi ses tableaux.

## Solidité des piliers (29/11/2026, soir)

- Retour de Juju : deux piliers sortis sur civière à deux matchs d'écart. Mesure : le pilier sortait tous les 12 matchs environ, comme un coureur, car il encaisse les coups destinés à ses passeurs, sans aucune protection propre. Pire : quatre effets d'espèce annoncés n'étaient pas branchés (troll, golem « encaisse », golem infatigable à l'entraînement, cerf fragile).
- Maintenant : cuir de mastodonte (coups ×0,45 ; golem ×0,3 ; cerf ×0,8). Le troll guérit deux fois plus vite (blessure −2 par match au lieu de −1, et une chance sur deux de plus par semaine). Le golem ne perd pas de forme à l'entraînement. Mesure sur 120 parties de 3 saisons : un pilier sort tous les 33 matchs (cogneur 16, passeur 13, coureur 12). L'équilibre des compositions avec pilier ne bouge pas (1,37 point par match).

## Le personnel rééquilibré (29/11/2026, nuit)

- **Stratège enquêteur** (idée de Juju) : chaque match est noté dans `S.hist` (profil des deux équipes, consigne, plan, pot-de-vin, score ; saison en cours et précédente). Les entraîneurs de l'ordinateur ont des habitudes (`T.coach` : un plan et une consigne de fond, une exception face à un genre d'équipe, fidélité 80 à 95 %, mémoire du match aller : on garde ce qui a gagné, ou on se venge si l'entraîneur est rancunier ; en seconde moitié de saison, un club mal classé durcit le jeu, le leader ferme le jeu). `enquete()` cherche les matchs de l'adversaire contre des équipes semblables à la vôtre (`profilClub`, `ressemblance`) : médiocre = dernier match, correct = trois derniers, bon = la saison, excellent = ressemblance fine sur deux saisons, légendaire = en plus le match aller et le classement. Les stratèges moyens lisent parfois mal leurs notes (35 % à 0 %).
- **La barre de confiance reste** : elle vient de l'enquête (part des précédents qui vont dans le même sens, nombre de précédents), plafonnée par le niveau (55 à 97 %). Mesurée honnête : confiance affichée 44 / 55 / 57 / 63 / 71 % pour une justesse réelle de 49 / 51 / 58 / 63 / 70 %. Le rapport montre « Ce qui le fait dire » (deux précédents au plus, ou la raison du match aller). Bonus si l'on suit sa consigne et qu'il a vu juste : +1, 2, 3, 5, 8 % (8 au lieu de 6 pour le légendaire). La barre de chances croit le stratège à hauteur de sa confiance.
- **Chineur : les pépites.** Une chance par journée (5, 12, 20, 30, 42 % selon le niveau) de proposer un jeune aux notes modestes mais au potentiel énorme (+31 à +38 contre +13 en moyenne), notes exactes, au prix de ce qu'il vaut aujourd'hui (environ 30 po).
- **Préparateur** : soins renforcés (8 à 60 % de chances par semaine d'écourter une blessure) et soins au bord du terrain : 5 à 38 % des « blessés » se relèvent simplement sonnés (`K.bord`).
- **Salaires** : 1, 2, 3, 5, 7 po par match (au lieu de 1, 2, 4, 6, 9) ; primes 4, 10, 20, 35, 55 (au lieu de 4, 10, 22, 40, 70).
- Mesures (100 parties de 2 saisons, joueur automatique) : stratège de aucun à légendaire 15,7 → 16,2 → 16,4 → 16,5 → 17,7 → 19,3 points par saison ; préparateur 14,5 → 15,4 → 15,9 → 16,1 → 16,9 → 16,9 points, et blessés en moyenne 7,9 → 5,4.

## Happenings : décisions de Juju (29/11/2026, 23 h)

- **Jamais en première saison** : elle reste standard. Tout commence à la saison 2.
- **Lois de la saison** : une loi par saison ; trois lois tirées au sort, le commissaire (en solo : le joueur) en choisit une à l'intersaison, avant le mercato. Liste de départ : Saison des jeunes, Saison des vétérans, Année du sang, Ballon de plomb, Grande Ferveur, Or dévalué, Arbitres vénaux.
- **Vieilles Gloires** : seulement en coupe, comme invitées. Le club qui les bat se voit proposer un de leurs joueurs (celui qui a le mieux joué contre lui), qui le rejoint à l'intersaison. Joueurs âgés : une ou deux saisons avant la retraite. C'est aussi par là que les légendes arrivent en ligue.
- **Artefact maudit** : un seul en jeu à la fois ; il passe au club qui bat son détenteur ; malédiction qui grandit avec le temps de détention ; on ne s'en débarrasse qu'en perdant. Objet(s) à définir avec Juju (pistes : Casque de Krom, Gourdin de Grognak, Corne de Brume, Chope sans fond, Balle du Roi Mort).
- **Contrôle des potions** : version simple, liée aux pots-de-vin (les clubs qui en ont beaucoup versé risquent amende et suspension). Pas de vraies potions.
- **Marché de minuit, scandale de la taverne, fantôme, grève** : retenus, règles proposées dans la conversation (à reprendre au moment de coder).

## La vie du vestiaire (30/11/2026, matin)

Dix dilemmes de joueurs retenus par Juju (pas le vieux casque ni l'interview). Jamais en première saison ; bouton « L'essayer dès maintenant » dans le vestiaire du Labo (`S.laboHapp`). Environ un dilemme toutes les trois journées (`VEST_PROBA`, poids `VEST_POIDS`), jamais deux fois le même de suite. Les suites arrivent dans « Nouvelles du vestiaire » (`g.vestEcho`).

- **L'offre du siècle** : un club de l'ordinateur offre 1,6 × la valeur de votre meilleur joueur. Vendre / refuser (une fois sur deux il boudait : −10 forme, −5 camaraderie) / prolonger (+40 % de salaire, +10 forme, +3 camaraderie).
- **Jouer blessé** (blessure d'un ou deux matchs) : il joue, l'équipe gagne +3 % sur ce match ; 35 % de chances que la blessure s'aggrave (+2 matchs).
- **Le mentor** (vétéran de 29 ans et plus, jeune de 21 ans et moins) : progrès du jeune ×1,5 pendant huit journées ; chaque match du mentor sur le banc lui coûte 3 de camaraderie.
- **La guerre des places** (même poste, valeurs proches, le remplaçant n'a pas joué) : garder l'un (l'autre perd 6 de camaraderie et 8 de forme) ou duel à l'entraînement (le perdant accepte : pas d'impatience pendant six journées).
- **Changer de poste** (sa meilleure note dépasse de 6 celle de son poste) : accepter = −10 % pendant trois matchs puis heureux ; refuser = −5 de camaraderie.
- **Le serment de vengeance** (une fois sur deux après qu'un des vôtres a été gravement blessé ou tué) : au prochain match contre ce club, il vise le coupable (80 %) et charge bien plus souvent ; ou on le calme (−4 de camaraderie).
- **Le mal du pays** (seul de son peuple au club) : deux journées de congé puis retour à 100 de forme et +5 de camaraderie ; ou il reste mais devient plus irrégulier (régularité −8).
- **Le bookmaker gobelin** : dénoncer (+15 po, le joueur vexé) ou fermer les yeux (40 % de scandale deux à quatre journées plus tard : −20 po et le public gronde).
- **Le chant du cygne** (joueur qui a annoncé sa dernière saison, en seconde moitié de saison) : si on promet et qu'il est titulaire au dernier match, il devient préparateur (ou stratège pour un passeur), niveau Bon ou Excellent selon son mental, à moitié prix, si c'est mieux que le personnel actuel. Promesse non tenue : −10 de camaraderie.
- **La relève** : le fils ou la fille d'un ancien du club (mur des légendes, jubilé ou mort au combat) se présente : 18 ans, même nom de famille, potentiel +6, gratuit, 1 po par match.

Ligue : geste `vestiaire {v}` (ligue.js) et relais `vest` dans `LigueSolo`. À noter pour le passage dans l'appli : `node multijoueur/test_ligue.js` échoue déjà sur le Labo (cas d'une ligue à un seul ami, vivier de draft), avant ce chantier.

## Légendes sur mesure des amis (30/11/2026)

Portraits dans `img/amis/` (pas encore branchés dans le jeu). Futures légendes piliers de l'ordinateur (aucune légende pilier pour l'instant) : `img/legendes_piliers/` (rhinocéros, yéti, saurien). Pouvoirs à équilibrer avec les autres légendes pendant la phase d'ajustement.

| Légende | Peuple, poste | Devise / caractère | Pouvoir retenu |
|---|---|---|---|
| **Hugo Délire** (`hugo_delire.jpg`) | humain, cogneur | « Une mort certaine ? De faibles chances de survie ? Qu'attendons-nous ?! » — grand, solide, cheveux noirs frisés, petite moustache, lunettes | à choisir entre « Qu'attendons-nous ?! » (+10 % attaque et défense quand l'équipe part perdante ou est menée, +15 % si les deux, il charge deux fois plus) et « Le Dernier Carré » (+4 % par coéquipier sorti sur civière, jusqu'à +16 %, et lui ne sort jamais) |
| **La Jambe** (`la_jambe.jpg`) | humain, passeur | le personnage de Juju : leader, toujours un plan en tête, redoutable, rapide et insaisissable, difficile à blesser | « Le Maître du jeu » : insaisissable (les charges contre lui ratent une fois sur deux, blessure moins grave d'un cran) + un coup d'avance (menée à la mi-temps, l'équipe passe au plan qui contre l'adversaire). Notes : vitesse et adresse très hautes, force moyenne |
| **Toy Toy** (`toy_toy.jpg`) | orque, cogneur | « Le pressing brutal est dans notre sang ! » — grand et robuste | « Dans le sang » : avec le plan Pressing, pas de fatigue du pressing, +25 % de charges pour toute l'équipe, +5 % en attaque |
| **Grexouille la Fripouille** (légende de Greg's, `greg_chaos.jpg`) | Chaos (peuple qui n'existe dans le jeu que par lui), passeur | le chaos : il veut être chaotique, mais aime jouer sa stratégie | « Passes folles » : +8 % en attaque, −3 % de possession. Seul de son peuple : jamais de sang pur ni de clan, compte comme un peuple pour « bric et broc ». Notes de passeur dans la moyenne des légendes passeurs. Clin d'œil possible : « mal du pays » avec texte spécial (l'appel des dieux sombres) |
| **Thorgrim Frappe-d'Abord** (légende de Thomas, `thomas_nain.jpg`) | nain, cogneur | « Hit first, hit hard, no mercy » — bourru | « Pas de quartier » : au 1er temps fort, son équipe charge à coup sûr ; ses coups font +40 % ; il cible en priorité un adversaire déjà sonné ou blessé ; jamais garde du corps |
| **Boucles d'Or** (légende de Nathan, `nathan_gobelin.jpg`) | gobelin, coureur (à confirmer) | espiègle, jeune, boucles blondes ; devise à venir | « Chapardage », version modérée (à surveiller, Juju craint qu'il soit redoutable) : +2 points de possession (moitié du Meneur de jeu) ; une seule tentative de but en douce par match, réussie 1 fois sur 3, et l'arbitre la voit 1 fois sur 2 (but refusé, jaune) |
| **Légende d'Adrien** (nom à choisir, `adrien_tortue.jpg`) | tortue-dragon (espèce unique), pilier | mur vivant, lent et inébranlable | « Carapace de Jade » (mélange retenu, à équilibrer) : +8 % en défense pour l'équipe tant qu'il est sur le terrain ; intercepte 1 coup sur 3 destiné à n'importe quel coéquipier (en plus de la protection normale des passeurs) et n'est jamais blessé en interceptant (sonné au pire) ; ne perd que la moitié de la forme normale à chaque match |
| **Légende de Citybird** (nom à choisir, `citybird_orque.jpg`) | orque, cogneur | punk, crête, méprise l'arbitre | « Le Punk » : ses coups font +30 % ; quand il prend un carton, l'équipe s'enflamme (+6 % en attaque jusqu'à la fin du match) ; il prend deux fois plus de cartons |
| **Légende d'Albert** (nom à choisir, `albert_elfe.jpg`) | elfe, coureur | cheveux d'argent, casque ailé, plumes | « L'Envol » (mélange) : une fois par match, sa tentative de but ignore 25 % de la défense ; les coups contre lui ratent 1 fois sur 4 ; il perd un quart de forme en moins par match |
| **Légende de V2M** (nom à choisir, `v2m_elfenoir.jpg`) | elfe noir, passeur | rusé, lit le jeu adverse | « Le Marionnettiste » : son équipe devine toujours le plan adverse (comme un stratège parfait) et gagne +5 % quand elle le contre |

Génération des images : lancer **une image à la fois** sur ComfyUI (les lots de 3-4 images restaient bloqués longtemps).

## Les grands happenings (30/11/2026, fin d'après-midi)

Choix de Juju : tout, sauf les lois « Or dévalué » et « Ballon de plomb ». Jamais en première saison (`happActif`) ; bouton du vestiaire « Les essayer dès maintenant » (`S.laboHapp`), qui tire aussi trois lois, pose l'artefact et invite les Vieilles Gloires à la coupe en cours si elle n'a pas commencé.

- **Lois de la saison** (`LOIS`, `S.loi`) : à l'intersaison, trois lois tirées (`tirerLois`), le joueur choisit (`choisirLoi`, bloc « La loi de la saison prochaine ») ; sans choix, tirage au sort. En ligue, tirage au sort pour l'instant (choix du commissaire à faire). Saison des jeunes (progrès ×2 avant 23 ans), Saison des vétérans (pas de déclin à l'intersaison), Année du sang (charges ×1,25), Grande Ferveur (billetterie ×1,3), Arbitres vénaux (pot-de-vin à moitié prix, `coutPot()`).
- **Artefact maudit** (`S.artefact`, un seul en jeu : le Casque de Krom, remis au champion de la première saison, puis il se gagne en battant son porteur ; le vestiaire prévient avant un match contre le porteur, ou quand on le porte) : +6 % en défense ; malédiction CACHÉE (rien dans l'interface, à la demande de Juju) : après chaque match, ceux qui ont joué perdent 1 + nombre de journées gardées de forme en plus (jusqu'à 10) ; passe au club qui bat son détenteur (`suitesArtefact`, journal `S.artefactLog`). Bloc « Les nouvelles de la Ligue ».
- **Marché de minuit** (solo) : environ une journée sur huit, trois raretés pour une seule journée (mastodonte rare, star de passage +30 % de prix, joueur du pacte à 40 % du prix, qui prélève 5 po à chaque victoire où il joue (`PACTE_PART`)). Bandeau 🌙 au marché.
- **Vieilles Gloires** (`equipeGloires`) : remplacent un invité de la coupe ; légendes de 33 à 36 ans, forme 70, notes réduites selon la division (×0,8 en D4 … ×1 en D1) ; battues environ une fois sur quatre. Le club humain qui les bat reçoit un dilemme « Une Vieille Gloire frappe à la porte » (20 po, dernière saison).
- **Contrôle des pots-de-vin** : trois pots-de-vin ou plus sur les cinq derniers matchs → 35 % de contrôle à chaque journée (pas plus d'un tous les quatre journées) : amende de 25 po et un joueur suspendu un match.
- **Nouveaux dilemmes du vestiaire** : scandale de la taverne (suspendre un match / couvrir, 40 % d'amende de 15 po plus tard), fantôme (un mort du club revient : +6 % sur un match, une fois par saison), grève (une fois par saison : payer 2 po par joueur et +5 de forme / négocier, une chance sur deux / refuser : −5 % sur le match et −4 de camaraderie).

Tests : 30 parties de 3 saisons avec tout actif, aucune erreur ; contrôle d'écran (lois, nouvelles de la Ligue, marché de minuit).
- 30/11/2026 : effectif maximum ramené à **10 joueurs** (6 sur le terrain, 4 remplaçants), à la demande de Juju (`MAX_EFFECTIF=10`). Une partie en cours à 11 ou 12 joueurs reste valable, mais on ne peut plus recruter avant d'être repassé sous 10.
- 30/11/2026 : **panne du Labo sur le téléphone de Juju** (boutons qui font « clic » sans rien faire). Cause probable : une ancienne partie gardait des traces du trois-quarts (style d'un club de l'ordinateur, joueurs de la coupe…), et l'affichage plantait en silence. `migrerLabo` fouille maintenant toute la sauvegarde ; et si un écran ou un bouton plante, un bandeau rouge l'affiche (`signalerPanne`) au lieu de rester bloqué.

## Décisions de Juju (30/11/2026, soir)

- **Rythme de la ligue** : match à 20 h ; le lendemain à 20 h, clôture des enchères du marché (chacun reçoit ses joueurs) ; puis 24 h pour préparer la stratégie avant le match suivant (donc un match tous les deux jours). Environ 10 amis.
- **Légendes des amis** : après le lancement, une par joueur ; équilibrage plus tard.
- **Loi de la saison en ligue** : choisie par Juju (commissaire) parmi plusieurs proposées.
- **Rattrapage** : pas de mécanisme dédié ; les meilleurs joueurs coûtent cher et les leaders sont ciblés par les autres.
- **À faire** : explication d'après-match (très important) ; gazette beaucoup plus variée ; notifications dans l'appli ; outils de commissaire ; mode d'emploi court et pédagogique + draft guidée pour la première ligue ; peuple×poste à développer ; club ennemi juré et équipes de plus en plus fortes au sommet ; les systèmes cachés (camaraderie, etc.) se dévoilent au fil des saisons et des divisions.
- **Labo → appli** avant la première ligue.

## Le haut niveau (30/11/2026, soir) — tout ce que Juju a retenu

Solo seulement (la ligue entre amis a sa propre logique).

- **Ennemi juré** (`S.nemesis`) : dès qu'on finit dans les deux premiers, le meilleur autre club vous prend en grippe. Il joue toujours « brutal » contre vous, avec le plan qui contre votre dernier plan, marque automatiquement votre star ; il se renforce à chaque intersaison ; il fait la plupart des « offres du siècle » pour vos joueurs (à 2 × la valeur). S'il quitte votre division, un autre club reprend le flambeau.
- **Mécènes** : en première division, chaque saison, des clubs de l'ordinateur remplacent leurs deux plus faibles par deux recrues de grande classe (d'autant plus fortes que vous avez de titres). 1 club dès la 2e saison en D1, +1 après un titre, ×2 avec la mise « Rivaux fortunés ».
- **Ambitions** (`AMBITIONS`) : en début de saison (dès la saison 2), trois défis tirés, on en choisit un ; réussi : 30 po et une ligne au musée. Sur le podium, Pas de cercueil, Feu à volonté (20 buts), La relève (deux joueurs de 21 ans ou moins à 5 matchs), Le Casque à la maison, La coupe aux lèvres, Mains propres.
- **Mises** (`MISES`, `S.mises`, `S.prestige`) : après chaque titre de D1, on peut ajouter une difficulté permanente : Caisse maigre (−30 po par saison), Arbitres incorruptibles (plus de pot-de-vin), Vestiaire exigeant (salaires +15 %), Rivaux fortunés (mécènes ×2). Chaque mise = une étoile de prestige = +5 % de billetterie.
- **Coupe des Contrées lointaines** (« Royaumes » était déjà le nom de la D2) : après un titre de D1, les invités de la coupe deviennent des clubs étrangers bien plus forts ; primes de coupe ×2.
- **Musée du club** (onglet Stade du Club) : chaque saison (rang, titre, coupe, ambition), records (buteur, points, buts), numéros retirés (joueurs partis à la retraite après 5 saisons, ou passés au mur, ou légendes).
- **Bâtir le club** : un 5e niveau pour chaque bâtiment (Colisée des Royaumes 320 po, Grande Taverne des Légendes 280, Temple des guérisseurs 300, Académie royale 340).
- **Nouvelle dynastie** : après un titre de D1, bouton au musée : nouvelle partie en D4 avec un nouveau club ; le musée, les records et les numéros retirés suivent, le meilleur joueur devient préparateur (niveau 3), +40 po. L'ancienne partie reste sauvegardée.

Tests : 12 parties de 5 saisons en D1 avec un club dominant (7 titres, mises, ennemis jurés, mécènes, coupes des Contrées) sans erreur ; contrôle d'écran (mise, ambition, musée).

## L'explication d'après-match et le filtre de cadre (30/11/2026, soir)

- **Page « Pourquoi ? »** dans la gazette, juste après la une (solo et ligue) :
  - les chances au coup d'envoi (victoire / nul / défaite), calculées avec les vrais choix des deux camps ;
  - un verdict : résultat logique, surprise, exploit ou coup du sort (et le réalisme devant le but quand il a fait la différence) ;
  - « Ce qui a pesé » : les 3 ou 4 facteurs qui ont le plus compté, chacun avec son poids en points de chances de victoire sur 100 (talent, fraîcheur, marquages, composition, plan de jeu, duel des plans, duel des styles, stratège, peuples-piliers-légendes, terrain, consigne, Casque de Krom, stagiaires) ;
  - « Pendant le match » : sortis sur blessure, expulsions, arbitre acheté ;
  - « La leçon » : le levier le plus coûteux que l'entraîneur pouvait toucher.
- Calcul : `notes(c,rec)` note chaque multiplicateur par famille au coup d'envoi ; `expliquerMatch(S,res,i)` compare les deux camps. Courbe des chances mesurée sur 6 660 matchs simulés. Les stats cachées restent cachées (le mental est compté dans le talent, la régularité dans la fraîcheur : « pas dans un grand jour »).
- Le moteur ne change pas : mêmes graines, mêmes résultats (test de non-régression identique, hors nouvelle page).
- **Marché** : troisième filtre « Cadre » à côté de Poste et Peuple : Tous, Fer +, Bronze +, Argent +, Or +, Mythril, Légendes. Les légendes passent tous les filtres. Le cadre est celui que voit votre chineur. Aussi dans le mercato de la ligue.
- Remarque : `test_ecrans.py` (ligue) échouait déjà sur le Labo avant ce changement, comme `test_ligue.js` ; à réparer au passage dans l'appli.

## La gazette plus riche : les coulisses (30/11/2026, soir)

- **Nouvelle page « Coulisses »** à chaque numéro (après les notes) :
  - **L'interview d'après-match** : le meilleur joueur du match parle (ou le triple buteur, l'expulsé, celui qui a démoli un adversaire). Questions et réponses selon la victoire, le nul, la défaite, la raclée ou la remontada ; quelques tics de peuple (« GRAAAH. Pardon. », « Par ma barbe… »).
  - **Deux rubriques tournantes**, choisies parmi celles qui ont quelque chose à dire, en évitant celles du numéro précédent : le chiffre de la journée (séries de victoires ou de défaites, meilleur buteur, civières, affluence, ferveur), le courrier des lecteurs (réagit au résultat, à la consigne, au pot-de-vin, au classement, au meilleur et au plus mauvais joueur), les bruits de taverne (la star d'un autre club, le président du dernier, le leader trop sûr de lui), les podiums de la saison (buteurs et bouchers), le carnet des records (premier but, 10/25/50/100 buts, 50/100/150 matchs, 10/25/50 victimes), l'horoscope de Madame Grumelle, le dessin de la semaine.
- **L'avant-match** en page « La ligue » : le prochain adversaire, son rang, sa forme sur trois matchs, son meilleur buteur, le score du match aller, l'ennemi juré.
- Tirages avec leur propre graine : les matchs ne changent pas (test de non-régression identique). Fonctionne aussi en ligue (chaque ami a ses coulisses).

## Les notes cachées dévoilées au fil du temps (30/11/2026, soir) — décision de Juju

- **Solo** : inchangé, on les découvre en montant les divisions (camaraderie dès la D4, mental en D3, régularité en D2, robustesse en D1).
- **Ligue entre amis** : une de plus à chaque saison, dans le même ordre : saison 1 camaraderie, saison 2 mental, saison 3 régularité, saison 4 robustesse.
  - Le serveur n'envoie à chacun que les notes déjà dévoilées (`vuePour`) ; les autres restent secrètes, seule la pierre de brume signale un talent caché exceptionnel.
  - Sur la fiche : « Note mystère · révélée à la saison N ».
  - En début de saison, les nouvelles de la Ligue annoncent la note dévoilée.
  - Dans l'appli, une note pas encore dévoilée compte comme « correcte » (57) pour la barre des chances, sans jamais s'afficher.

## Peuple×poste : abandonné (30/11/2026, soir) — décision de Juju

Pas de bonus ou de malus de peuple par poste. Le peuple compte déjà par les synergies d'équipe et par sa spécialité (assassinat des elfes noirs, tête de pioche des nains, etc.), ce qui suffit à construire des équipes à thème et des stratégies spéciales.

## Ligue entre amis : préparation du test (30/11/2026, soir)

- **Outils du commissaire** (onglet Commissaire), en plus de ceux qui existaient (lancer l'étape, pause, rythme, repousser, adjoints, exclure, confier un club, happenings) :
  - **La loi de la saison** : le commissaire choisit parmi les trois lois proposées, et peut changer d'avis jusqu'à la reprise. Sans choix, tirage au sort. Les joueurs voient les trois lois proposées, puis celle qui est choisie.
  - **Qui est prêt ?** : qui a réglé son équipe pour le prochain match, combien de mises chacun a posées, quand chacun est passé. Jamais le contenu des ordres ni le montant des mises.
  - **Corriger une caisse** (−300 à +300 po, avec un motif) : annoncé à tous dans les nouvelles de la Ligue.
- **Tests réparés** : `test_ligue.js` (règle des notes cachées par saison ; les amendes du vestiaire tombent après la gazette) et `test_ecrans.py` (le Labo ne charge pas les écrans de ligue : le test les ajoute ; une page plantait faute de partie solo).
- **Mode d'emploi** : onglet « Guide » dans chaque ligue, sept rubriques dépliables (calendrier réel de la ligue, enchères secrètes, avant le match, la gazette, l'argent, ce qui se découvre, cinq conseils). Bandeau « Première ligue ? » tant qu'il n'a pas été lu.
- **Draft guidée** : « Le conseiller de draft » montre les postes acquis et misés (3 cogneurs, 2 coureurs, 1 passeur, pilier facultatif), le budget par joueur restant, des conseils selon le tour, et un **repère de prix** sous chaque joueur. Filtre « Piliers » ajouté. Minimum de 6 joueurs en fin de draft (au lieu de 5).
- **Notifications dans l'appli** (en haut de l'onglet Ligue) : gazette sortie, joueurs remportés ou perdus de peu au mercato, mercato qui ferme bientôt sans mise, équipe pas réglée avant le match (12 h avant), draft qui se termine sans mise, décision qui attend (rebondissement, vestiaire), sponsor à choisir. Le nombre s'affiche aussi sur l'icône de l'appli installée quand le téléphone le permet.
- Reste à faire plus tard : notifications quand l'appli est fermée (web push).

## Jouer pour le plaisir (30/11/2026, soir)

- **Les trophées d'à-côté**, en fin de saison, sans rapport avec le classement (15 po chacun, une ligne au musée en solo, annoncés à tous) :
  - Le Marteau de fer : le club le plus brutal (adversaires sortis, 3 au moins) ;
  - La Colombe : le club le plus fair-play (le moins de cartons, puis le moins de blessés infligés et de pots-de-vin) ;
  - Le Pot-de-vin d'honneur : le meilleur client des arbitres (3 au moins) ;
  - Le Grand Spectacle : le club dont les matchs font le plus de buts ;
  - Le Formateur : le club qui fait le plus jouer ses 21 ans ou moins.
  - Tous les clubs y ont droit, ceux de l'ordinateur compris. Page « Le palmarès » de la gazette de fin de saison.
- **Les ambitions aussi en ligue** (dès la saison 2) : chaque ami choisit son **défi secret** parmi trois. Personne d'autre ne le voit ; tous les défis sont révélés dans la gazette de fin de saison (réussi : 30 po).

## Prise en main des nouveaux (01/12/2026) — dans le Labo, pas encore dans l'appli
- **Match amical** en ligue : le premier match de chaque saison ne compte pas (ni points, ni argent, ni blessures, ni fatigue). Joué sur une copie de l'état (`jouerAmical` dans moteur.js), gazette marquée « Match amical ». Réglage commissaire « Match amical » (oui/non), `reglages.amical`.
- **Absents** : sans nouveaux ordres, les derniers réglages sont repris pendant deux matchs (`g.derniersOrdres`, `g.absent`), puis pilote automatique.
- **« Prêt pour le match ? »** : la feuille de match rappelle les trois essentiels (titulaires, entraînement, consigne) et propose **« Régler comme le coach »** (`data-act="coach"`).
- **Tactique avancée** repliable : plan de jeu, marquage, arbitre, ordres aux joueurs. Ouverte si on l'a ouverte (`localStorage wb-tac`) ou si un réglage n'est pas celui par défaut.
- **Lexique** dans le Guide (`LEXIQUE`, `lexiqueHTML`), lien « Un mot inconnu ? » sur la feuille de match.
- Onglets de la ligue sur deux lignes sur téléphone.

## Stages et défi entre amis (01/12/2026, après-midi) — dans le Labo
- **Stages individuels** (fiche du joueur › « Envoyer en stage ») : un par joueur et par saison, absent 1 match (note) ou 2 matchs (talent) via `p.conge` et `p.enStage`.
  - Stages de note (30 po) : 3 chances sur 4 de +4 à +7 dans la note et +3 à +6 au plafond ; sinon +2.
  - Stages de don (60 po), 4 chances sur 10 : Finition (coureur, passeur), Esquive (1 coup sur 5 environ), Cuir épais (−30 % aux coups reçus), Gros bras (cogneur, pilier : +30 % à ses coups). Pas pour les légendes, un seul don par joueur.
  - Code : `STAGES`, `DONS`, `envoyerEnStage` (moteur.js), geste `stage` (ligue.js), `blocStage` (jeu.js).
- **Défi entre amis** (Club › Défi) : code d'équipe compressé (`WB1.` + deflate en base64), à envoyer par message. Le match se joue sur des copies, sans enjeu ; ordre des équipes fixé par un hachage, donc les deux amis voient le même match. 100 matchs simulés en plus (moitié à domicile). Code : `equipeDefi`, `defiEntreAmis` (moteur.js), `vueDefi`, `codeDefi`, `lireDefi` (jeu.js).
- Correctif : un happening pouvait planter dans une ligue sans club de l'ordinateur (`transfuge`, `legendeIA`).

## Divisions plus dures (01/12/2026, après-midi) — dans le Labo
- Écarts : adversaires à +4/+8 (Comtés), +12/+16 (Royaumes), +20/+24 (Grand Bol) au lieu de +2/+6, +8/+12, +14/+18 (`DIVS` dans carriere.js). La ligue entre amis (division 4) ne change pas.
- Cadors : 2 clubs de l'ordinateur par division (`T.cador`), effectif plus fort (+2 à +5 au-dessus du haut de la fourchette), staff d'un cran au-dessus ; chaque été hors Tavernes, ils remplacent leur titulaire le plus faible (`renforcerCadors`). Anciennes parties : les 2 clubs les plus forts deviennent cadors (`marquerCadors`).
- Ordinateur plus malin contre vous : 25 % (Comtés), 45 % (Royaumes), 65 % (Grand Bol), +15 % pour un cador, il contre votre dernier plan, marque votre meilleur joueur et paie l'arbitre une fois sur deux quand l'enjeu est gros (`optsIA`).

## Légendes des amis : noms proposés et rééquilibrage (01/12/2026, soir) — proposition, à valider
Repère : un pouvoir de légende vaut environ +8 à 10 % sur un côté (Rempart, Éclair) ou +5/+5 (Capitaine) ; un pouvoir conditionnel peut être un peu plus fort, un pouvoir individuel se mesure à son effet sur l'équipe.
| Ami | Légende | Pouvoir rééquilibré |
|---|---|---|
| Hugo | Hugo Délire | « Qu'attendons-nous ?! » : menée au score ou outsider, +10 % attaque et défense ; il charge deux fois plus |
| Juju | La Jambe | « Toujours un coup d'avance » — POUVOIR SECRET (les autres voient « ??? » et « La Jambe a toujours un plan », jusque dans le serveur : `vuePour` ne l'envoie qu'à Juju ; la gazette raconte les effets sans nommer le pouvoir). Toujours : menée à la mi-temps, l'équipe passe au plan qui contre l'adversaire. Contre l'acharnement, quand un adversaire le vise (ordre de cible, assassinat, vendetta) : 1 coup visé sur 2 esquivé (assassinat compris) ; un coup visé qui le touche quand même est d'un cran moins grave (mort → grave, grave → blessé, blessé → sonné) ; ne peut jamais mourir ; robustesse cachée haute ; l'attaquant qui le rate prend un jaune 1 fois sur 2 ; tant qu'au moins un adversaire le cible, son équipe a +6 % en attaque (la diversion). Sans acharnement, pouvoir modeste : il ne vaut que ce qu'on lui oppose |
| Toy Toy | Toy Toy | « Dans le sang » : avec le Pressing, pas de fatigue du pressing, +20 % de charges (au lieu de +25), +5 % en attaque |
| Greg's | Grexouille la Fripouille | « Passes folles » : +8 % attaque, −3 points de possession (inchangé) |
| Thomas | Thorgrim Frappe-d'Abord | « Pas de quartier » : 1er temps fort, charge assurée ; ses coups +30 % (au lieu de +40) ; cible en priorité un adversaire déjà touché ; jamais garde du corps |
| Nathan | Boucles d'Or | « Chapardage » : +3 points de possession ; une tentative de but en douce par match, réussie 1 fois sur 2, vue par l'arbitre 1 fois sur 3 (remonté, jugé trop faible) |
| Adrien | Adrakor l'Inébranlable | « Carapace de Jade » : +8 % défense ; intercepte 1 coup sur 4 destiné à un coéquipier (au lieu de 1 sur 3), jamais blessé en interceptant ; moitié de fatigue |
| Citybird | Corbak la Crête | « Le Punk » : coups +30 % ; chaque carton reçu, +6 % attaque jusqu'à la fin (max +12 %) ; deux fois plus de cartons |
| Albert | Albéran Plume-d'Argent | « L'Envol » : une fois par match, tentative qui ignore 25 % de la défense ; coups contre lui ratés 1 fois sur 4 ; un quart de fatigue en moins |
| V2M | Vaelmorn le Marionnettiste | « Le Marionnettiste » : devine toujours le plan adverse ; +4 % quand l'équipe le contre (au lieu de +5) |
Équilibrage final à mesurer en simulation une fois les pouvoirs codés.

## Légendes des amis codées et équilibrées (01/12/2026, soir) — dans le Labo
- Données : `LEG_AMIS` et pouvoirs dans `legendes.js` (A01 à A10), jamais tirées au hasard. Arrivée : happening du créateur « Une légende des amis frappe à la porte » (ligue) ; dans le Labo, Club › Options › « Labo : légendes des amis ».
- Nouveautés moteur : peuple `chaos` (Grexouille, hors tirage), espèce `tortue` (Adrakor, hors tirage), crochets dans `notes`, `simMatch` (charges, interception, esquives, cartons, mi-temps, fatigue), `preparerRapport` (Marionnettiste).
- Pouvoir secret de La Jambe : `secret:true`, affiché « ??? » aux autres (`pvVu` dans jeu.js). Le code étant public sur GitHub, un ami qui lit le code pourrait le trouver.
- Mesure : `/tmp/labo/equil.js` (4000 matchs avec / sans le pouvoir, même légende). Repères des légendes existantes : pouvoirs de match +0,06 à +0,18 point par match ; pouvoirs de coups +0,21 à +0,55 blessure infligée par match.
- Rééquilibrage 2 (01/12/2026, soir) : mesure sur 6 clubs de base (un par peuple) au lieu d'un, 7 200 matchs par côté. Cibles : moyenne des pouvoirs de match existants (+0,155 point par match) et moyenne des Bouchers et de l'Ombre (+0,30 blessure infligée par match). Réglages dans `LEG_K` (moteur.js), réglés par dichotomie (`labo_outils/tune.js`, `labo_outils/equil2.js`).
- Âge et progression (01/12/2026, soir) : arrivée à 22 ans, note principale −5 et plafond +12 (+8 ailleurs), vieillissement décalé de 3 ans (`p.ami`). Décision de Juju : elles peuvent mourir sur le terrain (sauf La Jambe), le risque est léger ; une légende morte peut être renvoyée par le happening.

## Offres privées et légendes programmées (01/12/2026, soir) — dans le Labo, ligue seulement
- Offres privées : à chaque renouvellement du marché commun, chaque club humain reçoit `G(S,T).marcheP` = 1 + (niveau du chineur + 1) + palier d'attractivité (0 à 2) joueurs, un peu meilleurs avec un bon chineur. Achat immédiat au prix affiché (valeur × 1,15, remise du chineur), geste `prive`. Visibles du seul club concerné, notes vues par son chineur.
- Légendes des amis programmées : happening « légende » avec `dans` (nombre de matchs, par défaut jusqu'à la mi-saison en cours). File `S.legAttente`, livrée par `livrerLegAmis` dans `preparerJournee`, jamais envoyée aux clients (`vuePour`). Si un autre happening attend, elle patiente un match.

## Rythme « dès que tout le monde a validé » (01/12/2026, soir) — dans le Labo, ligue seulement
- Réglage `mode` : 'fixe' (jours et heure) ou 'valid'. En 'valid', chaque étape (mercato, préparation, intersaison) dure au plus `delaiH` heures (6, 12, 24, 48) ; si `nuit`, une échéance entre 23 h et 8 h attend 8 h (`sansNuit`, `delaiEtape`, `planifier` dans serveur.js).
- Action `valider` {etape} : le club est noté dans `S.srv.valides` (jamais publié) et `G(S,T).valide` (pour son propre écran) ; quand tous les clubs humains ont validé, `avancer` est lancé tout de suite. Remise à zéro à chaque étape.
- Boutons : « J'ai fini mon mercato » (Mercato), « Mon équipe est prête » (sous l'heure du coup d'envoi), « Je suis prêt pour la reprise » (intersaison). Le tableau « Qui est prêt ? » du commissaire a une colonne « Validé ».
- Réglage « aller simple » proposé avant le départ (existait dans le moteur).
- Croix de fermeture sur les fiches (passée directement dans l'appli).

## Stratégies approfondies (01/12/2026, nuit) — dans le Labo
- **Schémas secrets (actifs)** : 15 schémas qui se choisissent comme plan de jeu (boutons dorés), seulement si les titulaires du jour le permettent et une fois découverts. Découverte : jouer un match officiel avec la bonne composition. La Tortue, La Nuée, Le Ballet, La Curée, Les Ombres, La Milice, Le Troupeau, Le Bélier, Le Chef d'orchestre, Les Deux Cerveaux, Le Leurre, Le Pacte Sale, Les Gamins, La Pleine Lune, Le Commando. Chacun contre certains plans et en craint d'autres. Équilibrés en simulation : environ +0,10 à +0,20 point par match par rapport à « Équilibré » (le pressing fait +0,17, mais fatigue).
- **États secrets (passifs)** : 8 états qui jouent tout seuls (Briscards, Vieux Sage et les Mômes, Balafrés, Chaudron, Revanche, Dernière Chance, Grand Silence, Immortels). Les « Frères d'armes » existaient déjà : ce sont les Inséparables.
- **Maîtrise** : chaque club progresse dans chaque stratégie (Brouillon, Rodée à 4 matchs, Maîtrisée à 10, Signature à 20 ; victoire 1,5, nul 1, défaite 0,5). +1 % par niveau. Signature des plans classiques : un vrai pouvoir. Oubli : une stratégie qu'on ne joue pas pendant toute une saison (en nombre de matchs) perd un niveau, puis un autre après une nouvelle saison sans elle ; jamais sous « Rodée » une fois atteint. Revers : une stratégie maîtrisée se lit mieux, et contrer une signature rapporte +3 % de plus.
- **Plan de mi-temps** : si on mène / à égalité / si on est mené → changer de plan à la pause. Une mi-temps compte pour un demi-match de maîtrise.
- **Lecture** : les schémas adverses inconnus restent des « formations inconnues » (gazette, Pourquoi, stratège). Le stratège en donne le genre ; à partir de « confirmé » il propose une parade ; un excellent stratège la reconnaît. Après 3 rencontres, la formation est percée. Le Leurre trompe tous les stratèges sauf un légendaire.
- **Carnet des schémas** (bouton sous le plan de jeu) : cases vides pour ce qui reste à découvrir, rumeurs du vestiaire.
- L'ordinateur découvre et utilise aussi ses schémas, et prévoit parfois un plan de mi-temps.
- **Schémas de légende** (26) : un par pouvoir de légende (Citadelle, Cri de guerre, Fusée, Dernier Geste, Métronome, Serment, Abattoir, Montagne, Glace, Marathon, Ferveur, Feu Follet, Séduction, Nuit Noire, Tour de Passe-Passe, Feu d'Artifice) et un par légende des amis (Charge Folle, Coup de Jambe, Sang Chaud, Chaos Total, Hit First, Doigts de Fée, Carapace Totale, Pogo, Grand Envol, Fils Invisibles). Condition : la légende titulaire avec les bons partenaires. Équilibrés autour de +0,15 à +0,20 point par match (un peu plus que les autres schémas : ils sont rares). Section à part dans le carnet.

## Joueurs adverses dangereux (01/12/2026, nuit) — dans le Labo
- Dans la gazette, les noms des joueurs adverses sont soulignés en pointillé : un tap ouvre une petite bulle pour noter leur dangerosité (☠, ☠☠ ou ☠☠☠), la retirer, ou voir leur fiche. Aussi depuis la fiche d'un joueur adverse et la fiche du club adverse (bouton ☠ à côté de chaque nom).
- Les crânes s'affichent : sous l'affiche du prochain match (« Dans votre viseur »), dans le menu du marquage et des ordres « cibler » (les plus dangereux en tête), sur la fiche du club adverse, au marché.
- Pense-bête personnel, sans effet sur les règles. En solo dans la sauvegarde ; en ligue avec les ordres de votre club (privé, suit d'un appareil à l'autre). 80 joueurs au plus.

## Grand chantier « tout à 10 » (02/12/2026, nuit) — dans le Labo
- **Mode simple / expert** (réglage de l'appareil, dans Réglages et Club › Options) : en simple, l'onglet Match ne garde que titulaires, consigne et plan de jeu ; marquage, ordres, pot-de-vin, plan de mi-temps, stages et carnet sont cachés. Les nouveaux joueurs démarrent en simple ; les autres restent en expert. Un message propose le mode expert une fois les bases acquises.
- **Astuces** affichées une seule fois (gazette : noms cliquables). **Lexique** : consigne / plan / ordres, schéma secret, maîtrise. « Tactique avancée » devient « Plan de jeu et ordres ».
- **Crânes dessinés** (plus d'emoji qui change selon le téléphone) ; caractère texte dans les menus déroulants.
- **Terrain de composition** en haut de l'onglet Équipe : vos 6 titulaires placés (attaque en haut, défense en bas), contour selon la forme, tap = fiche.
- **Match en direct** : après « Jouer la journée », le récit de votre match défile minute par minute avec le score (désactivable dans Réglages). En ligue, le dernier match pas encore vu se rejoue à l'ouverture du club.
- **« Vos choix ont compté »** sur la une : plan contré ou contrant, plan de mi-temps, marquage, ordres suivis, garde du corps, stratège, pot-de-vin, consigne, composition (+ / − / ·).
- **Objectif du président** fixé en début de saison d'après la force de l'effectif (visible dans « Prêt pour le match ? ») ; atteint : prime de 40 po et +5 popularité ; manqué de loin : −5 popularité. Bilan au palmarès.
- **Cumuls dégressifs** : au-delà de +35 % de bonus (seuil mesuré : 9 matchs sur 10 restent en dessous), chaque bonus compte moitié. Page « Pourquoi ? » l'explique.
- **Fonds de soutien** : les clubs du dernier tiers touchent 6 po par match (à partir de la 3e journée).
- **Hasard mesuré** (pas modifié) : à force égale, l'équipe à domicile gagne 50 % ; avec 10 à 15 % de force en plus, 60 % de victoires et 22 % de défaites ; au-delà de 15 %, environ 70 %.
- **Agenda** : en ligue, bouton « Ajouter à mon agenda » (fichier .ics avec rappel 2 h avant le match et 1 h avant la clôture du mercato).
- **Copie de secours** en solo toutes les 3 journées, restaurable depuis la liste des équipes (bouton « Secours »).
- **Carnet** : les 29 états d'équipe visibles y figurent aussi (en doré, ceux de vos titulaires actuels).
- **Commissaire** : tableau « Équilibre de la saison » (clubs, peuple dominant, bilan, plans les plus joués et leur taux de victoire ; schémas anonymes).
- **Carrière d'entraîneur** (solo) : à chaque nouvelle saison, d'autres présidents peuvent appeler : un club plus fort si votre dernier objectif est atteint, un club en détresse (mission sauvetage, prime de 60 po) une fois sur deux. On part avec staff, carnet, maîtrise, palmarès et mur des légendes ; le club garde ses joueurs et sa caisse. Offres valables jusqu'au premier match.
- **Match des Légendes** : champion de la Ligue des Rois, votre club affronte une sélection de légendes en match de gala (sans blessure réelle). Victoire : 80 po et +5 popularité. Raconté au palmarès.
- **Stages au même endroit que l'entraînement** (mode expert) : liste des joueurs disponibles dans l'onglet Entraînement.
- **Sauvegardes de la ligue** côté serveur : copie après chaque étape jouée (10 dernières), liste et retour en arrière pour le créateur (Commissaire › Sauvegardes). Demande la table `sauvegardes` (supabase.sql) au moment du passage dans l'appli ; sans elle, le serveur continue sans sauvegarder.
- **Nouveaux portraits** de Hugo Délire, Toy Toy et Grexouille (même style que les autres légendes des amis), à valider avant l'appli.
- **Finitions (02/12, matin)** : marché en liste compacte (une ligne par joueur, toucher = carte complète ; choix Liste / Cartes) ; en mode simple, « Vos chances » tient en une ligne et « Prêt pour le match ? » ne garde que les alertes ; terrain : × pour mettre un joueur sur le banc, remplaçants automatiques en pointillé ; détail des titulaires replié quand l'équipe est complète ; bandeau Labo refermable ; carnet accessible en mode simple ; « Vos choix ont compté » ajoute consigne normale et forme ; « staff » devient « encadrement » ; match en direct plus rapide quand il y a beaucoup d'actions ; objectif du président = 2/3 force de l'effectif + 1/3 classement de la saison passée (même division).
- **Finitions (02/12, après-midi)** :
  - intersaison allégée (plus de doublon loi/nouvelles, « Nouvelles de la Ligue », « Poids des ans » et « Contrats revus » repliés) et photo de l'effectif en haut ;
  - bouton « Mon équipe » devenu une petite pastille ronde, et marge sous « Vos choix ont compté » pour que la barre de pages ne la cache plus ;
  - découvertes : une ligne dans le vestiaire (avec « Voir »), et après le match une **carte qui se retourne** avec fanfare ;
  - **cérémonie de fin de saison** écran par écran : podium, joueur de la saison, vos trophées, verdict du président, montée/descente, Match des Légendes (bouton « Passer ») ;
  - **historique des confrontations** sous chaque article de la une (« 3e confrontation : … ») ;
  - poids : logos en WebP (6,7 Mo → 1,3 Mo), pronostic sur 200 matchs au lieu de 300 (un tiers plus rapide).
- **Boucle d'améliorations (02/12, fin de matinée)** :
  - **Mission du premier match** (3 gestes cochés : équipe, plan, chances), en plus de la visite guidée ;
  - **Le conseil de la semaine** en dernière page de gazette pendant la première saison (une notion par journée, avec un bouton qui y mène) ;
  - **La semaine prochaine** : adversaire, enjeu au classement, revanche à prendre, objectif du président, bouton « Préparer le match » ;
  - **Médailles de manager** (17, gagnées pour de bon sur l'appareil) : Club › Stade, avec une annonce à l'obtention ;
  - **Animation de but** dans le direct (BUT !, confettis, score qui bondit, barre du temps de jeu) ;
  - **Difficulté** à la création du club : Tranquille, Normale, Coriace (président, caisse de départ, ruse de l'ordinateur) ;
  - **Philosophie du club** (solo) : Centre de formation, Vitrine, Forteresse, chacune avec un avantage et un prix ; choisie avant le premier match puis à chaque intersaison ; expliquée dans « Pourquoi ? » ;
  - **Forme récente** (4 pastilles) sous chaque club au classement ;
  - **Taille du texte** (Normal, Grand, Très grand) dans Réglages et Club › Options ; retour visuel au toucher ; repère clavier ;
  - **Sauvegardes compressées** (5 fois plus petites) ; les anciennes se lisent toujours ;
  - transitions douces entre les onglets ; **blasons** des clubs (classement, affiche du prochain match).
- **Onglet Équipe au toucher (02/12, après-midi)** : on peut aussi **glisser** un joueur (au doigt ou à la souris) du terrain vers le banc, du banc vers le terrain, ou sur un coéquipier pour échanger ; bouton « ↶ Annuler » pour le dernier changement ; les joueurs qui viennent de bouger rebondissent. un seul écran. Le terrain (portraits, note au poste, contour de forme), le banc en rangée dessous (ordre d'entrée, blessés grisés), et la fiche courte du joueur touché. Touchez un joueur, puis un autre : ils s'échangent (titulaire ↔ remplaçant, ou ordre du banc). Retouchez pour annuler. L'ancienne vue reste dans « Liste détaillée », repliée en bas.
- **Équipe, suite (02/12)** : tout l'effectif est visible (le banc passe à la ligne au lieu de défiler) ; on glisse dans tous les sens, depuis le terrain comme depuis le banc ; la fiche du joueur touché s'ouvre en volet en bas de l'écran (× pour fermer), sans rien décaler ; le bouton « Jouer la journée » s'efface tant que le volet est ouvert.
- **Équipe, d'après la capture de Juju (02/12)** : plus de joueurs « en pointillé » (le terrain montre toujours les 6 qui jouent, tous titulaires) ; sous le terrain, **tout l'effectif** : remplaçants (#1, #2… ordre d'entrée), joueurs en jeu (▶), indisponibles (✚) ; on glisse n'importe lequel ; « Au banc » remplace par le premier remplaçant, ou explique qu'il n'y a personne pour le remplacer.
- **Équipe, version « deux listes » (02/12, demande de Juju)** : plus de terrain. Deux listes, **En jeu (n/6)** et **Banc** (ordre d'entrée #1, #2… puis indisponibles grisés). Chaque joueur sur une ligne avec toutes ses notes en colonnes (Poste, FOR, VIT, ADR, SPÉ, Forme ; la note principale du poste en or). ▲/▼ pour faire entrer ou sortir d'une touche ; poignée ⠿ pour glisser (vers l'autre liste, sur un joueur pour échanger, dans le banc pour changer l'ordre). Moins de 6 en jeu, c'est permis : au coup d'envoi, les premiers du banc complètent. Portrait ou nom : fiche complète.
- **Crânes (02/12)** : un adversaire non noté n'affiche plus un crâne rouge (trompeur) mais un petit « +☠ » gris et discret ; seuls les joueurs que vous avez notés ont des crânes rouges.
- **Équipe et crânes (02/12, fin d'après-midi)** : portrait de chaque ligne cerclé de la couleur de son cadre ; sur grand écran, le poste écrit en toutes lettres et en couleur entre le nom et les notes (le téléphone garde l'abréviation) ; nouveau symbole « joueur dangereux » : une **tête de mort casquée** (casque à bande, grille de protection), dessinée en vectoriel pour rester nette en tout petit.
  - Blessés et suspendus : portrait barré d'un bandeau en biais (rouge « Blessé », gris « Suspendu »).
- **Cibler un remplaçant adverse (02/12)** : la liste « Cibler » propose aussi les joueurs de leur banc (groupe « Sur leur banc ») ; l'ordre ne joue que si le joueur entre en jeu (sur blessure d'un titulaire). Avant, seuls les 6 titulaires probables étaient ciblables.
- **Tour des spécialités de peuple (02/12)** : mesures sur des milliers de matchs simulés, puis réglages (constantes `SPE` en tête de moteur.js) :
  - blessures : environ 0,4 par équipe et par match (avant 0,23) ; clubs à court de joueurs 16 % des matchs (avant 11 %) ;
  - elfe noir : assassinat bien plus fréquent (chance par phase SPÉ/450 au lieu de SPÉ/3000) : un elfe noir à 50 réussit un assassinat environ tous les 5 matchs (avant : tous les 40) ; au plus 2 tentatives par équipe et par match ;
  - gobelin : arme secrète deux fois plus fréquente (SPÉ/1200) ;
  - orque : charges plus dangereuses quand la SPÉ monte (÷90 au lieu de ÷160) ;
  - elfe : esquive SPÉ/200 (avant /260) ;
  - nain : « tête de pioche » plafonnée à 75 % (avant : invulnérable à 90) ;
  - humain : la SPÉ compte enfin en match (+SPÉ/50 % en attaque et défense, 3 humains au plus), en plus du bonus d'entraînement ;
  - la fiche de chaque joueur dit ce que fait sa spécialité à son niveau, en chiffres.
- **Cérémonie (02/12)** : un titre en première division affichait « Descente » ; il affiche maintenant « Sacrés ! » (et la montée, la descente disent clairement où l'on jouera).
- **Direct en ligue (02/12, soir)** : à la fin du direct (ou si on le passe), on arrive sur la gazette du match, à la une ; si plusieurs journées ont été manquées, le direct l'annonce (« Vous avez manqué 3 journées : voici la dernière… ») ; correction : un ami qui ouvrait son club avant le tout premier match ne voyait jamais son premier direct.

## Les 13 signatures (02/12/2026, soir) — refonte des stratégies spéciales, décidée avec Juju
- **41 schémas → 13 signatures** (`SCHEMAS` dans moteur.js, toujours des plans `secret` dans `TACTIQUES`) : Ballet, Curée, Troupeau, Bélier, Orchestre, Ombres, Nuée, Pacte Sale, Lecture du jeu, Verrou, Commando, Académie, Chaos. Les anciens schémas et schémas de légende sont fondus (`ALIAS_SIG`, `migrerSig` : carnets, maîtrise, plans en cours, historique). États secrets : Immortels et Balafrés retirés.
- **Adopter** : une signature découverte se joue seulement si elle est adoptée (`T.strat.adopt`, `adopter`, `delaisser`, `placesSig`) : une place, deux dès qu'une signature est Maîtrisée ; en changer remet sa maîtrise à zéro. L'ordinateur adopte la première qu'il découvre et la joue 7 fois sur 10.
- **Paliers** : `sigNiv` = maîtrise (Rodée 4, Maîtrisée 10, Signature 20) + 1 si une légende qui la renforce est titulaire (`renforts`). Chaque palier ajoute une règle (voir `paliers` de chaque signature). Au dernier, la gazette donne le surnom du club.
- **Gestes du jour** (`S.choix.sig`, envoyés en ligue dans les ordres `sig`) : contrats des Ombres (victimes désignées, 15 po et un match d'absence de plus), gadgets de la Nuée (bombe, colle, filet, fumigène), blitz du Commando (quart d'heure à +35 %).
- **Visible partout** : bandeau « Votre signature » en tête de l'onglet Match (palier, barre de progression, geste du jour, ce qu'elle fait, le prix) ; album de 13 cartes façon années 80 (retourner une carte montre ses paliers) ; carte de découverte avec « L'adopter » ; moments racontés dans le récit de la gazette et le direct (◆) ; une signature adverse se dévoile dès qu'on l'a affrontée.
- **Équilibre** mesuré (1 500 matchs par cas, contre le même club sans signature) : de +0,05 à +0,27 point par match au palier Rodée, de +0,04 à +0,35 au palier Signature (bruit ±0,06). Les effets de long terme (blessures prolongées, contrats, jeunes qui progressent) n'apparaissent pas dans ces chiffres.
- **Ligue** : actions `adopter` / `delaisser` (ligue.js), ordres `sig` validés dans `appliquerOrdres`.
- **Deuxième passe (analyse, 02/12 soir)** : chaque signature a un profil (style, puissance, difficulté, hasard) affiché sur sa carte. Retouches : Curée plus brutale (plus de charges, coups plus graves), Ombres (tous les elfes noirs assassinent, ×2 dès Maîtrisée), Chaos (coups de folie pendant le match : ballon fou, mêlée, retournement), Verrou (adversaire −20 % en attaque quand on mène), Académie (+6 % en fin de match). Album redessiné : cartes illustrées (`img/sig/<id>.jpg`, dégradé de la couleur en attendant l'image), médaillon d'emblème, bandeau du nom, reflet sur les cartes adoptées. Analyse complète dans le doc « Wood Bowl : les stratégies spéciales ».
- **Le style du club (trois places)** : une place de signature au départ, une de plus pour chaque signature adoptée qui atteint « Maîtrisée » (au moins une fois), trois au plus (`placesSig`). Les signatures ont leurs propres paliers (`SIG_SEUILS` = 3, 6, 10 : Rodée en 3 matchs, Maîtrisée en une demi-saison, Signature en une saison entière ; les plans classiques gardent 4, 10, 20). Une signature garde tout le crédit du match même si elle change de plan en cours de route (Ballet). Portée au sommet, elle ne retombe jamais sous « Maîtrisée ». Adopter quand tout est plein remplace la moins avancée. Bandeau « Le style du club » en tête de l'album (titres : en quête de style, en rodage, un style affirmé, deux visages, trois visages), médailles « Deux visages » et « Trois visages ». L'ordinateur remplit aussi ses places libres.
- **Illustrations** : 13 workflows `wb_sig_<id>.json` dans le dossier woodbowl_lots de ComfyUI, à lancer pour remplir `img/sig/`.
- **À venir** : la tête mise à prix (validée par Juju ; les paris sont abandonnés).


## Les 16 signatures, version 3 (02/12/2026, nuit) — validées par Juju
- **Une signature est un plan de jeu** (à la place des six plans classiques, aussi dans le plan de mi-temps). Elle **apparaît d'elle-même** dès que les titulaires la permettent (« Nouveau ! » dans l'onglet Match) et entre dans l'album le jour où on la joue. Plus d'étape « Adopter » (`schemasPossibles`, `tacPermise`). Le style du club = les 3 signatures les plus maîtrisées (`styleSigs`).
- **Tout se passe pendant le match** : plus d'effets hors du terrain (Académie, Pacte, Ombres : plus d'argent, de popularité ni de progression). Paliers : base, puis Maîtrisée, puis Signature. Plus de renforts par les légendes.
- **Rien à payer** : le revers vient de la forme du plan. Chaque carte a son revers, sa parade et son moment (ouverture, fin de match, tout le match).
- **Pierre-feuille-ciseaux recalculé à chaque temps fort** (`duelPh`) : le Ballet relit l'adversaire 10 minutes après chacun de ses changements, la Lecture du jeu lit le plan adverse à la 20e minute (relit 20 minutes après un changement), le Chaos échappe à la règle. La Jambe et le Marionnettiste ne remplacent plus une signature.
- **Les 16** : Ballet, Curée, Verrou (3 nains), Septième Homme (nouveau, 3 humains), Ombres, Nuée, Bélier (2 piliers, choix de la cible de la première charge), Commando (riposte éclair après un but encaissé, fatigue doublée), Académie, Lecture du jeu, Vieille Garde (nouvelle, 3 titulaires de 30 ans et plus), Pacte Sale (provocations, plus de pot-de-vin), Muraille (ex-Troupeau), Chaos (aussi avec 2 joueurs du Chaos), Orchestre (passeur d'au moins 70), Cousins Ennemis (nouveau, 2 elfes et 2 elfes noirs).
- **Gestes** : contrat (Ombres), gadget (Nuée), première charge (Bélier) ; en ligue dans les ordres `sig` (`contrats`, `gadgets`, `charge`).
- **Mesure** (1 500 matchs, gain au niveau Signature contre le même club sans) : de +0,06 (Verrou) à +0,26 (Muraille, Cousins). La Curée ne gagne presque pas de points sur une équipe déjà forte, mais marque +0,18 but par match et blesse 50 % de plus.
- **À venir** : happenings « le vétéran qui raccroche devient entraîneur », « le centre de formation », « la transmission » ; illustrations des 3 nouvelles (workflows wb_sig_septieme, wb_sig_vieillegarde, wb_sig_cousins).

## Happenings et tête mise à prix (02/12/2026, nuit)
- **Le vieux briscard raccroche** (`VEST.entraineur`) : un joueur de 32 ans ou plus propose de raccrocher pour devenir préparateur (cogneur, pilier) ou stratège (coureur, passeur) du club, gratuitement la première saison, niveau selon sa valeur. Une fois par saison.
- **Le centre de formation** (`VEST.formation`) : un ou une jeune de 17 ans du peuple principal du club, beaucoup de potentiel, 1 po par match.
- **La transmission** existait déjà : c'est « Le mentor » (un vétéran prend un jeune sous son aile, progrès ×1,5 pendant huit journées).
- **La tête mise à prix** (`poserPrime`, `primesApres`, `S.primes`) : depuis la fiche d'un joueur adverse, 10, 20 ou 30 po payées tout de suite. Pendant trois journées, tous les cogneurs du championnat le visent plus souvent (35 % des coups). Le club qui le blesse touche la prime (une fois et demie s'il meurt, le commanditaire paie le reste s'il le peut ; la Guilde double la mise pour un club qui jouait les Ombres). Sinon, remboursement moins 20 % de frais. Une prime active par club. Avis public (« AVIS DE RECHERCHE » au vestiaire de tous), commanditaire secret (`vuePour` efface `par`). L'ordinateur en pose sur les vedettes des clubs humains (3 % par journée et par club). En ligue : action `prime` (`cible`, `montant`). Mesuré : la prime est réclamée environ deux fois sur trois.
- **Contrôle « une équipe d'un seul peuple »** (03/12) : chaque peuple a sa signature dès le départ (Septième Homme, Curée, Verrou, Ballet, Ombres, Nuée), et peut viser avec ses propres joueurs Bélier, Commando, Lecture du jeu, Vieille Garde et Académie ; l'Orchestre demande un vrai passeur (note de poste 60 ou plus : presque toujours chez les elfes, rarement chez les orques). Les piliers sont tous des mastodontes : le Bélier demande donc désormais 3 cogneurs et un pilier (+16 % à l'ouverture), pour ne plus se confondre avec la Muraille (2 mastodontes).

## Écran titre vivant, DA, Curée, didacticiel (03/12)
- Écran titre : fond animé (une illustration de signature au hasard, floutée, qui respire), deux torches, phrase d'accroche qui change à chaque visite, vos 3 meilleurs joueurs en éventail, et la une de L'Écho du Gourdin pour reprendre la partie.
- DA : titres de panneaux en plaque de bois peint, affiche du match et fenêtres bordées de cuir clouté.
- Curée : la meute prend 50 % de cartons en plus (jaunes 0,37 → 0,62 par match, rouges ×2 environ). Bilan quasi neutre (−0,03 pt/match en moyenne), à toi de la placer au bon moment.
- Commando : sa grosse fatigue (+16) reste.
- Didacticiel : 18 étapes au lieu de 14 (signatures, coach, pastilles, cibler / protéger / tête mise à prix).
## L'espoir, le pari, les rivalités (03/12/2026) — dans le Labo
Tiré de l'analyse « ce qui marche dans Football Manager, Blood Bowl, MPG et Hattrick ». Choisi par Juju.
- **Les essais de la taverne** (`VEST.essais`, `essaisTaverne`, `creerEssais`, `choisirEssai`) : une fois par saison, dès la saison 2 (ou tout de suite avec « Les essayer dès maintenant »), après le premier match. Trois gamins de 16 à 18 ans (un cogneur, un coureur, un passeur ; le premier du peuple principal du club). Potentiel caché, tiré au sort : commun 38 %, bon 34 %, grand 20 %, phénomène 8 %. Une rumeur du village (« Le forgeron, qui n'exagère jamais, affirme qu'il a assommé un sanglier à mains nues ») plus ou moins fiable selon qui la colporte (30 à 90 %). Avec un chineur, une fourchette d'étoiles (±2, ±1, exacte au niveau légendaire). Gratuit, 1 po par match. Potentiel « ? » (`p.mystere`) jusqu'à 2 à 6 matchs joués selon le chineur : plafonds cachés partout (jauges, fiche, conseil d'entraînement). Un des gamins refusés part dans un club de l'ordinateur (`p.refusePar`) : s'il a le déclic là-bas, la gazette vous le reproche.
- **Le destin des jeunes** (`poserDestin`, `suitesEspoir`) : tout joueur de 21 ans ou moins reçoit un destin secret : **déclic** 20 % (gamins de la taverne : 35 % pour un commun, 8 % pour un phénomène), **plafond précoce** 18 % (5 à 30 %), sinon rien. Déclic : après un match, 5 % de chances, +3 à +22 % selon la note du match ; plafond de la note principale +11 à +16, autres +4 à +8, spécialité +3 à +6, note principale +3, forme 100. Plafond précoce : après 4 matchs, 6 % par match : plafonds ramenés à 1 à 3 points des notes. Jusqu'à 23 ans. Fiche : « rien n'est écrit » tant que rien n'est arrivé. Hasard à part (`hasardDe`) : ne change aucun tirage de match.
- **Bonus à usage unique** (`BONUS`, `donnerBonus`, `utiliserBonus`, sac de 3, `S.bonus` / `G(S,T).bonus`, choix `choix.bonus`) : Tonneau de bière naine (+12 % attaque, −6 % défense), Sorcier de passage (meilleur adversaire foudroyé avant le match 1 fois sur 2, raté 3 sur 10, retour sur un des vôtres 2 sur 10), Supporter fou (match arrêté dès que vous menez à partir de la 60e minute ; sinon perdu), Mercenaire d'un soir (cogneur pour un match), Onguent du rebouteux (+15 de forme, blessés d'un match guéris). Les trois premiers se jouent au prochain match de championnat (un seul à la fois, consommé qu'il marche ou non) ; les deux autres tout de suite. Gagnés : chaque tour de coupe passé, victoire contre un rival ou l'ennemi juré (40 %), autre victoire (6 %, 15 % avec 3 buts d'écart), ambition réussie, colporteur de minuit (25 po, les nuits de marché de minuit, solo). Sac plein : revendu 8 po. Ligue : geste `bonus {v}`.
- **Les rancunes** (`rancuneDe`, `suitesRancunes`, `p.rancunes`, `T.ennemis`) : un joueur blessé garde une rancune contre son agresseur (toujours après une blessure grave, 1 fois sur 2 sinon), deux saisons au plus. Un joueur qui tue un des vôtres devient l'ennemi de tous vos cogneurs, piliers et elfes noirs. Sur le terrain : le rancunier charge 4 fois plus souvent et vise sa cible 3 fois sur 4 (1 fois sur 2 pour un ennemi de club), coups +25 %. Mesuré : un tiers des occasions se soldent par une dette réglée (souvent suivie d'une rancune en retour). Gazette : récit (« Une vieille dette… »), vie du club, avant-match ; onglet Match : « Des comptes à régler » ; fiche : « Rancunes ».
- **Rivalités de clubs** (`S.rivalites`, clé = noms des deux clubs, `RIV`) : casse (1, grave 2, mort 4), cartons rouges, matchs serrés et dettes réglées s'accumulent ; −35 % à chaque nouvelle saison. 10 points : Rivalité (charges +12 %, recette du derby +3 po), 20 : Haine féroce (+22 %, +6 po). Annoncé dans les nouvelles et la gazette. Mesuré : environ 2,5 rivalités et 0,4 haine par division à la fin d'une saison.
- Tests : 12 parties de 4 saisons sans erreur ; `test_ligue.js` et `test_ecrans.py` passent ; contrôle d'écran (essais, sac, rancunes, fiche).

## Saison découverte (03/12)
- À la création d'un club : « Découverte » (par défaut) ou « Tout de suite ». Pas de découverte pour un club héritier ni en ligue.
- Journée 1 : équipe, consigne, plan de jeu de base. Journée 3 (après la 2e) : les signatures. Journée 5 : ordres aux joueurs, marquage, mi-temps, stages. Journée 7 : arbitre, tête mise à prix, sac de bonus, colporteur, rancunes. Saison 2 : tout.
- Chaque nouveauté arrive avec un panneau « Nouveau cette semaine ». « Bientôt : … » annonce la suivante. Bouton « Je connais : tout débloquer ».
- Philosophie du club proposée à la première intersaison seulement. Tutoriel de départ : 14 étapes au lieu de 18 (les autres arrivent avec leur palier).
- Bouton du bas : « ⚠ 2 points à régler » au-dessus de « Jouer la journée » s'il y a un problème (ouvre la feuille de match).
- Anciennes parties : tout reste débloqué (migrer).
- Équilibre des bonus de la taverne (2 000 matchs × 4 peuples, gain sur le match joué) : supporter fou +0,16 pt, tonneau +0,08, sorcier +0,02 → renforcé à +0,05 (il réussit 6 fois sur 10 et ne se retourne contre vous qu'1 fois sur 10). Aucun n'est indispensable.

## Le tournant du match (03/12)
- Après chaque match, une carte « Le tournant du match » (fin du direct et une de la gazette) : le choix de l'entraîneur qui a le plus pesé (plan, duel des plans, consigne, fraîcheur, marquage, composition, bonus…), avec « +11 chances de victoire sur 100 ». À défaut, la signature jouée (la vôtre ou la leur), sinon le verdict. Après une défaite : « La prochaine fois : … ».
- Sa propre graine et sa propre mémoire de tournures : matchs, classements et joueurs identiques (test sur 6 parties de 3 saisons).
- Gazette : les points de pages tenaient sur une colonne (largeur minimale des boutons) : corrigé. Les états d'équipe ne s'affichent plus en double dans « Pourquoi ? ».

## Tutoriel incarné (03/12)
- Le tutoriel est présenté par Barnabus Crâne-Fêlé, vieux nain, ancien pilier devenu intendant du club (portrait ComfyUI `wb_guide_barnabus`, même style que les légendes des amis). Ses 18 étapes sont réécrites dans sa voix, avec les mêmes règles et les mêmes chiffres.
- Une flèche jaune encrée fait des allers-retours entre la bulle et la partie de l'écran dont il parle. La bulle ne recouvre plus la cible : la page défile si besoin, et pour une très grande cible seul le haut est éclairé.

## Maîtrise en galons (03/12)
- Un chevron doré cerné d'encre par niveau (Rodée, Maîtrisée), trois chevrons et une étoile pour « Signature ». Ils remplacent le « I / II / III » encadré et les traits gris.
- Plans de jeu : écusson cousu sur le bord du bouton. Signature jouée, album, carnet, style du club : galons devant le nom du niveau. Barres de progression dorées.

## Quatre identités en thème (03/12)
- Réglages › Apparence : quatre nouveaux thèmes tirés des maquettes : « La Gazette du Royaume » (parchemin, gothique, tickets), « Programme du tournoi » (encre d'or sur pierre noire), « La Carte » (cartes crème sur la pelouse de nuit), « Le Stade aux torches » (bois, tuiles au pochoir, flamme). Maquettes : canevas « Wood Bowl : maquettes d'ambiance ».

## Roue des plans et fin de partie (03/12, soir) — dans le Labo
- **La roue des cinq couleurs** (validée par Juju) : Au sol = vert, Contre = bleu, Pressing = rouge, Aérien = jaune, Mur = gris ; chaque couleur bat la suivante. Chaque signature prend une couleur (`FAMILLE` dans moteur.js) et bat/craint exactement comme son plan de base ; Chaos et Lecture neutres comme Équilibré. L'ordre des genres est abandonné. Écran : phrase du stratège (« jouez jaune : Aérien ou Ombres, évitez le vert »), la roue où l'on touche le plan pour le choisir (étiquettes « eux », « à jouer », « à éviter »), puis la fiche du plan. « Qui bat qui ? » : une carte par couleur avec ses signatures.
- **Mission du chineur** (Marché, solo, avec un chineur embauché) : on choisit poste et peuple, on paie (40 po + 2,5 po par point de niveau d'équipe au-dessus de 50), il revient en 2 journées (1 au niveau Excellent) avec deux candidats au niveau de l'équipe, notes sûres, à signer au prix du marché + 10 %.
- **Acheter chez les rivaux** (fiche d'un joueur d'un club de l'ordinateur) : 2 à 3 fois sa valeur, 2 achats par saison au plus, pas les légendes. Le vendeur touche 80 %, recrute un remplaçant et garde rancune.
- **Le Livre d'Or** (Club › Défi) : 12 grands exploits de carrière (titres, doublé, trois de suite, invaincu, champion avec deux mises, Maestro, Tour du monde, Centurion, Fidèle, Grand Train…). +3 de popularité chacun, et la gazette en parle.
- **Hiérarchie des textes** : les intertitres des panneaux (« Consigne », « Plan de jeu »…) passent en couleur de repère (or, ou bleu/rouge sur les thèmes clairs) avec une petite barre ; les volets dépliables (Ordres avancés, Plan de mi-temps…) en texte clair avec une flèche qui tourne. Variable `--repere` par thème.
- **Dépêches et objets** : les nouvelles de la Ligue en dépêches (rubrique en capitales + pictogramme : Ambition, Livre d'Or, Mercato, La loi, Le Casque…), le sac de bonus en objets (médaillon dessiné, nom en capitales, « pour un match » / « effet immédiat », +/− en vert/rouge), les rumeurs en italique d'encre avec un filet.

## Onglets Match et Entraînement compacts (03/12, nuit) — dans le Labo
- **Match** : l'affiche tient sur une ligne (on la touche pour le détail et le rapport du stratège) ; le **sac de bonus** est un petit sac dessiné à côté, avec le nombre de bonus, qui s'ouvre au toucher. Les nouvelles de la Ligue, nouvelles du vestiaire, rebondissements, décisions (loi, ambition, mise, essais) et comptes à régler deviennent une **rangée de pastilles** (pictogrammes dessinés) : une seule s'affiche à la fois, point rouge = pas encore lu ou décision à prendre ; une nouvelle décision s'ouvre d'elle-même. Puis Vos chances, la Consigne, le **Plan de jeu** en boutons tous pareils (pastille de couleur + « le contre +7 % » / « contré −7 % » / « neutre », le choix toujours rempli en jaune), « Eux : … » ; la roue est dans « qui bat qui ? ». Les **ordres** (marquage, arbitre, ordres aux joueurs, mi-temps) en étiquettes qui résument le réglage et s'ouvrent au toucher. Code : `ongletMatch`, `pas()`/`PASTILLES`, `planDeJeu`, `mUI`.
- **Entraînement** : deux lignes par joueur (portrait, nom, poste, barre de forme, stage ; cinq boutons qui montrent la note travaillée, point doré = conseil du coach). « Tous » en une rangée, « Reposer les fatigués », l'aide repliée.
- Pastilles : elles passent à la ligne au lieu de sortir de l'écran. Plan de jeu : sous les boutons, « Vos autres signatures, pas jouables ce soir » (grisées, avec ce qu'il leur faut) et le bouton « Album des signatures n / 22 ».

## Remplaçant automatique plus malin (04/12) — dans le Labo
- Quand un titulaire manque au coup d'envoi (blessé, suspendu, en congé), le remplaçant est choisi place par place, dans cet ordre : 1. il ne crée pas de rivalité entre peuples avec les titulaires (elfe / elfe noir, nain / orque, nain / gobelin, d'après `RACES[r].rivaux`) ; 2. pas de second pilier ; 3. même poste qu'un titulaire absent ; 4. pas mis au banc exprès ; 5. ordre du banc. Si tout le banc est rival, il entre quand même (mieux vaut un malus qu'une place vide).
- Code : `onzeDe`, `meilleurRemplacant`, `cleRemplacant`, `creeRivalite` (moteur.js). Un titulaire blessé ou suspendu perdait son étiquette après le match : il garde maintenant `p.etaitTit` jusqu'à son retour, pour qu'on sache quel poste remplacer. Clubs de l'ordinateur inchangés ; la ligue en profite d'office (même `onzeDe`).
- Écran : onglet Équipe, « Thrain (cogneur) entrera : même poste que l'absent si possible… » à la place de « les premiers du banc compléteront » ; légende du petit terrain et aide du bouton titulaire complétées.
- Pas changé : les entrées en cours de match (blessé, expulsé) suivent toujours l'ordre du banc.
- Mesures (24 parties de 3 saisons, composition jamais retouchée) : rivalités créées alors qu'on pouvait l'éviter 15 → 0 ; même poste que l'absent dans 21 % des remplacements (souvent le banc n'en a pas). Matchs identiques quand la composition est refaite chaque journée. `test_ligue.js`, `test_serveur.js`, `test_ecrans.py` passent.

## Où on en est (07/12, fin de la discussion du lancement) — À LIRE EN PREMIER
- Lancement de la ligue le lundi 07/12 : **8 amis, réglage « 8 clubs »** (aucun club de l'ordinateur), mercato de fin de saison réglé sur 2 semaines (le commissaire peut raccourcir : « Lancer la nouvelle saison maintenant » ou −24 h / date précise).
- Tout le Labo est passé dans l'appli (rien en attente sur la branche labo). Réveil du serveur tous les 3 jours : `.github/workflows/reveil.yml` (Supabase gratuit se met en pause après 7 jours sans activité).
- Bouton « Je suis prêt » : en mode heure fixe il n'avance rien (simple coche), en mode « dès que tout le monde a validé » l'étape passe quand les 8 ont validé (pas pendant la draft).
- Légendes des amis mesurées (gain de victoires, même équipe avec/sans) : Vaelmorn +21, Adrakor +19, La Jambe +17, Hugo Délire / Corbak / Toy Toy +17, Grexouille +15, Thorgrim +15, Albéran +10, Boucles d'Or +5. Juju : pas besoin de renforcer les deux derniers (ces deux amis ne jouent pas).
- Stratégie de Juju (pour info) : club elfe ; draft 3–4 elfes coureurs, 2 passeurs elfes (note ≥ 60), 2 nains cogneurs ; titulaires 3 coureurs + 1 passeur + 2 nains, plan Orchestre, à la mi-temps si mené : Ballet (contre Pressing) ou Aérien (contre Mur) ; un nain garde du corps du meilleur elfe (deux gardes sur le même joueur ne s'additionnent pas : seul le premier compte). Mesures : avec La Jambe + Orchestre 75–78 % de victoires contre l'ordinateur.

### À faire ensuite (dans le Labo, rien ne presse)
1. ~~Le vestiaire~~ : **fait le 07/12** sur la branche labo (voir la section « Le vestiaire »).
2. **Les 18 nouveaux joueurs mythiques** (un par peuple et par poste, sans armes, chacun : pouvoir fort + prix + parade). Portraits : 2 versions chacun dans ComfyUI `output\_reglages_woodbowl\apercus\m18` (réglages `wb_m18_<peuple>_<poste>_<nom>_<1|2>.json`) ; Juju n'a pas encore choisi. À refaire : la Capitaine (logo façon Wonder Woman sur le maillot) ; Gros Boum peut-être (engin qui ressemble à un pistolet → bombe ronde à mèche). Doublons à régler avec les légendes des amis : la Marionnettiste (Vaelmorn le Marionnettiste de V2M), la Flèche d'argent (Albéran Plume-d'Argent d'Albert). Ensuite : coder dans le Labo, puis simulations d'équilibrage (cible : environ +10 points de victoires, moitié moins quand l'adversaire utilise la parade).
   - Humains : Capitaine (cogneuse) — le Pressing ne fatigue plus son équipe / parade Contre-attaque ou la cibler. Increvable (coureur) — jamais fatigué, blessures légères effacées après le match / parade Mur, le cibler (blessures graves). Mentor (passeur, ex-« Maître d'armes ») — après chaque match un joueur de moins de 23 ans gagne +1 / parade le blesser, l'arracher aux enchères.
   - Elfes : Ballerine (cogneuse) — une charge sur deux contre elle fait tomber l'attaquant, frappe peu / parade l'ignorer, jouer aérien. Flèche d'argent (coureuse) — les 2 premières charges contre elle échouent, blessures deux fois plus longues / parade Mur, 3 cogneurs. Oracle (passeur) — pas de malus quand votre plan est contré, fragile / parade Équilibré ou schéma secret, le cibler.
   - Elfes noirs : Veuve (cogneuse) — sa cible a 1 chance sur 2 d'être absente, sinon carton / parade garde du corps, kiné. Ombre (coureur) — inciblable tant qu'il n'a pas marqué, marque en douce contre Pressing/Aérien / parade Mur ou Équilibré. Marionnettiste (passeuse) — vole des ballons, surtout contre les équipes à passeur / parade jeu au sol, garde du corps sur son passeur.
   - Orques : Briseur de saisons (cogneur) — blessures graves (3–5 journées), carton rouge tous les 3 matchs environ / parade kiné, garde, Contre-attaque. Bélière (coureuse) — implacable au sol, chaque but blesse légèrement un adversaire / parade Mur, pilier. Chef de guerre (passeur) — cogneurs +20 %, aucun carton tant qu'il est debout / parade le cibler.
   - Nains : Roc (cogneur) — en Mur, l'attaque adverse perd encore 15 %, beaucoup de nuls / parade Aérien, le faire tomber. Locomotive (coureuse) — +40 % dans le dernier quart d'heure, lente au début / parade Pressing puis Mur. Maître brasseur (passeur) — personne n'arrive fatigué au match, 1 fois sur 5 un coéquipier éméché (−10 %) / parade le cibler.
   - Gobelins : Gros Boum (cogneur) — arme secrète deux fois par match, sans retour de flamme, 1 chance sur 3 de rouge par engin / parade Contre-attaque, garde. Fusée (coureuse) — après le premier but de son équipe, 1 fois sur 2 un deuxième, 1 chance sur 8 d'exploser (absente au match suivant) / parade Mur. Roi des farces (passeur) — le premier but adverse a 1 chance sur 3 de compter pour lui, ses buts parfois annulés / parade garde du corps sur lui.
3. Halfelins (futur peuple) : 3 portraits d'essai (A, B, C) dans `apercus`, à choisir ; oreilles rondes ou pointues à décider.
4. Idées déjà validées, pas encore faites : carte brillante (match à 10/10), remise des prix de fin de saison dans la gazette, nouveaux peuples.

## Légendes en offre privée (07/12, 19 h 15) — passé dans l'appli à 19 h 15 (commit ae45078)
Juju veut que chacun puisse recruter régulièrement seul, et que les légendes ne soient pas toujours dans le pot commun (où les plus riches les raflent).
- Vérifié : chaque club reçoit après chaque match environ 1,1 offre privée en moyenne sans chineur (1 + niveau du chineur + palier d'attractivité, +1 avec une petite annonce), achat immédiat au prix affiché.
- Nouveau : à partir de la mi-saison de la première année, une **légende peut frapper à la porte d'un seul club**, en offre privée : 2,5 % par journée et par club (`LEG_PRIVEE`), ×1,5 pour un club de la moitié basse du classement, divisé par deux pour chaque légende déjà au club (les légendes des amis ne comptent pas, à la demande de Juju). Prix fixe : sa valeur +10 % (environ 50-60 po), notes sûres, bandeau « Une légende frappe à votre porte, rien que pour vous ». Elle garde son salaire de légende.
- Une légende proposée à un club n'est proposée nulle part ailleurs (`legendesLibres` regarde aussi les offres privées).
- Simulation (8 clubs, 10 ligues × 2 saisons) : environ 2,6 légendes en offre privée par saison, plus 0,4 au marché commun.

## Passé dans l'appli (07/12, 18 h 35)
Tout ce qui est noté ci-dessous jusqu'au vestiaire inclus (vestiaire, carte « Aujourd'hui », flèche au marché, missions, vignettes, carte brillante, remise des prix, rumeur, compte à rebours, révélation de signature, niveau supérieur, bilan d'entraînement, série en feu, défis du sponsor, roue rangée, « Où sont mes signatures ? », légendes plus fortes, plan de mi-temps, correctifs de la visite guidée) est sur `main` (commit 0546fcf). Juju a collé `supabase4.sql` dans Supabase avant. Serveur et site redéployés avec succès.

## Maîtrise et plan de mi-temps (07/12, 18 h 20) — dans le Labo
- Demande de Juju : le plan joué après la pause (plan de mi-temps) gagne autant de maîtrise que celui du coup d'envoi (avant : un demi-match chacun). Victoire 1,5, nul 1, défaite 0,5, pour chacun des deux plans. Une signature qui change de plan d'elle-même (le Ballet) garde tout le crédit, comme avant. `c.mtT`, `res.mtT`, `apresStrat` (moteur.js).

## Des légendes plus fortes (07/12, 18 h) — dans le Labo
Juju trouvait les légendes « pas folles ». Mesure : à l'arrivée, note de poste médiane 71 (65 à 85), soit le haut d'une 4e division mais un joueur ordinaire dès la 3e (titulaires : médiane 64, top 10 % 74, meilleur 80 ; en 1re : médiane 78, top 10 % 86-88).
- Désormais, à la création d'une légende, chaque note monte selon son poids pour le poste (`POIDS_POSTE`) : 10 points sur la note la plus utile, plus 6 par division au-dessus de la 4e ; plafonds relevés d'autant ; notes jusqu'à 99. `LEG_BOOST=[10,6]` (legendes.js).
- Résultat (note de poste médiane des 36 légendes, contre le top 10 % des titulaires de la division) : 4e : 79 (contre 64) ; 3e : 83 (74) ; 2e : 86 (83) ; 1re : 87 (86), max 94. La légende médiane est partout dans le top 10 %.
- Légendes des amis (en ligue, division unique) : de 72 à 86, l'écart entre elles ne change pas. Salaires presque inchangés (6 po, jusqu'à 8 en 1re division).
- **Les légendes déjà en jeu** reçoivent le même renfort, une seule fois (`remonterLegendes`, marque `p.legB`) : au chargement d'une sauvegarde solo (`migrerLabo`), et côté serveur à chaque chargement de l'état d'une ligue (quand ce sera passé dans l'appli). Le renfort dépend de la division où l'on est au moment de la mise à jour.

## La roue rangée (07/12, 17 h) — dans le Labo
Idée de Juju : ranger les stratégies dans les ronds de la roue, et y préparer aussi celles de l'adversaire.
- Chaque **rond de couleur contient un plan** : le plan de base, ou une signature de cette couleur (son emblème remplace la pastille, son nom dessous). Le **centre** range les plans neutres : Équilibré, la Lecture du jeu, le Chaos.
- **Un toucher** sur un rond joue le plan qui y est rangé (s'il n'est pas jouable ce soir, le rond est pâle et c'est le plan de base qui joue). **Un deuxième toucher** sur le rond choisi (petit ▾) ouvre son **éventail** : le plan de base et les signatures connues (ou jouables ce soir) de cette couleur, avec ce qu'il leur faut (✓ / ✗) ; en choisir une la range dans le rond (et la joue si elle est jouable). « Encore n signatures de cette couleur à découvrir ».
- **Côté adversaire** : un badge rouge sur les couleurs où ses titulaires permettent une signature (son nom seulement si on la connaît) ; dans l'éventail, « Eux, dans cette couleur » : toucher un plan le note comme **mon pronostic** (« EUX ? » sur la roue, flèches et cercles en pointillés qui montrent qui contre qui, phrase « vous les contrez / vous êtes contré »). Le pronostic passe avant la lecture du stratège (qui reste affichée à côté) et vaut pour ce match seulement.
- Les rangements et pronostics sont gardés sur l'appareil (localStorage `wb-roue:` et `wb-pron:`), ils ne changent rien aux règles.
- **« Où sont mes signatures ? »** (demandé par Juju, qui ne retrouvait plus la Lecture du jeu) : sous la roue, une ligne de petites pastilles, chaque signature connue avec la couleur de son rond (cerclée de sa couleur, ou en pointillés gris pour le centre) ; pâle si pas jouable ce soir ; la toucher ouvre l'éventail de ce rond. `indexSigs`.
- **Le plan choisi se voit de loin** (demande de Juju) : rond plus gros, contour doré lumineux, halo d'or qui respire, étiquette « NOUS » en pastille ; les autres ronds légèrement atténués.
- **La maîtrise se lit sur chaque rond** (pour le plan rangé dedans) : Brouillon = rien ; Rodée = anneau d'argent ; Maîtrisée = anneau d'or qui brille ; Signature = anneau d'or éclatant, couronne pointillée qui tourne et trois étoiles qui scintillent.
- Le badge adverse (avant : un « 1 » rouge qu'on prenait pour un niveau) devient une pastille rouge « eux » (« eux 2 » s'il y en a plusieurs).
- La liste « Vos signatures jouables ce soir » sous la roue disparaît (environ deux fois moins de place). La visite guidée (« Les bottes secrètes ») explique la nouvelle roue.

## Correctifs (07/12, 15 h 30) — dans le Labo
- Fonder un club : l'écran s'ouvrait au milieu de la page (il gardait le défilement du formulaire), la présentation de Barnabus commençait coupée. Il s'ouvre maintenant en haut de l'onglet Match, avec les fenêtres d'un ancien club refermées.
- Visite guidée, étape « La forme, le piège n° 1 » : la flèche ne trouvait plus sa cible (`.entr-mini` n'existe plus) ; elle montre la liste d'entraînement (`.e-liste`).
- Ces deux défauts existent aussi dans l'appli : à reporter au prochain « passe-le dans l'appli ».

## Rendre les progrès visibles (07/12, fin d'après-midi) — dans le Labo
Choisi par Juju : tout, sauf « le joueur à suivre ».
- **Révélation d'une signature** retravaillée : écran sombre teinté de sa couleur, l'emblème jaillit (rayons qui tournent, étincelles), la carte se retourne avec un « clac », le nom s'écrit lettre par lettre, puis le texte et le bouton. Ne se rejoue pas si l'écran se redessine (`decouvJouee`). Respecte « réduire les animations ».
- **« Niveau supérieur ! »** après le match quand un plan gagne un palier de maîtrise : emblème (ou pastille de couleur du plan) dans les rayons, barre qui se remplit, « Brouillon → Rodée », le nouveau pouvoir (palier de signature, pouvoir de « Signature » des plans classiques, ou +n %).
- **Barre de maîtrise** sous la roue (onglet Match), avec ses trois crans et « « Rodée » dans environ 3 matchs » ; dorée et brillante au sommet.
- **Bilan de la semaine d'entraînement** après le match : jusqu'à 8 joueurs, « +2 VIT » qui pulse, « ★ note de poste 60 » (dizaine franchie à partir de 50), « plafond atteint », et les **paliers de carrière** (10, 25, 50, 100, 150, 200, 300 matchs ; premier but, 10, 25, 50, 100, 150 buts). Plusieurs journées sans ouvrir la gazette : les bilans se cumulent en un seul. En ligue : comparé à ce que l'appareil avait vu la dernière fois (`wb-snap-<ligue>`).
- **Badges de carrière** sur la carte du joueur (🏅 25 matchs, ⚽ 10 buts).
- **Chiffres qui roulent** : la caisse défile vers sa nouvelle valeur (vert si ça monte, rouge si ça baisse), avec un petit bruit de pièce. **Tampons** « Blessé » / « Suspendu » qui claquent sur la carte la première fois qu'on les voit. (Les transitions entre onglets existaient déjà.)
- **La série (gameplay)** : 3 victoires de suite ou plus en championnat → l'équipe est « en feu » (🔥3 au classement et sur l'affiche) : +3 % en attaque et en défense, expliqué dans « Pourquoi ? » (composition). S'éteint au premier nul ou à la première défaite ; remise à zéro chaque saison. Vaut aussi pour les clubs de l'ordinateur.
- **Défis du sponsor (gameplay)** : un club sous contrat reçoit un défi valable 4 matchs, choisi sans hasard (gagner 2 de suite, marquer 4 buts, gagner en encaissant 1 but au plus, gagner à domicile, gagner de 3 buts, ne pas perdre 3 fois de suite), prime 12 à 25 po. Réussi ou expiré, un autre arrive. Affiché dans la carte « Aujourd'hui » et dans Club › Sponsor. Environ 1,5 défi réussi par saison.
- Non-régression du solo : les parties diffèrent seulement par la série et les défis (vérifié en les désactivant : identique).

## Ergonomie et envie de revenir (07/12, après-midi) — dans le Labo
Choisi par Juju parmi les pistes proposées (tout sauf le face-à-face entre amis). Le match en accéléré reste tel quel.
- **Carte « Aujourd'hui »** en tête de l'onglet Match : la seule chose à faire maintenant, avec son bouton (décision en attente › point à régler › mission d'apprentissage › conseil de Barnabus › « Tout est prêt »). Dessous : « ✓ Prêt pour le match » / « ⚠ n points à régler » (ouvre la feuille de match) et « Régler comme le coach ». `carteAujourdhui` (jeu.js).
- **Flèche au marché** (liste compacte, et enchères en ligue) : « ↑ +7 sur Grob », « ↓ −3 sur Perrin », « ≈ Durbak » ou « ✚ poste vide chez vous », par rapport au meilleur joueur du club au même poste (note de poste). `flecheCompare`.
- **Missions d'apprentissage** (clubs neufs seulement : solo créé maintenant, ou nouvelle ligue ; pas les vieilles sauvegardes ni les clubs venus du vestiaire) : embaucher un kiné (+10 po), signer un sponsor (+10 po), gagner avec un plan qui bat celui d'en face (+15 po). Payées après le match suivant, annoncées dans le vestiaire, affichées dans la carte « Aujourd'hui » à partir de la 2e journée (la 1re a déjà sa mission du premier match). `MISSIONS`, `missionsApres` (moteur.js), `g.missions`.
- **Album à vignettes** façon Panini (en haut de l'album, compteur dans Club › Stade) : 16 cases, un joueur de chaque peuple, un mastodonte, une légende, une joueuse, un 9/10, un 10/10, trois saisons au club, 10 buts, 50 matchs, une retraite chez nous, tombé au combat (sépia). `VIGNETTES`, `pageVignettes`.
- **Carte brillante** : un joueur qui a fait un 10/10 sous le maillot a une carte à reflet animé (équipe, cartes, album), pour toujours. Calculé depuis l'album, rien à sauver. `brille(p)`.
- **Remise des prix** : nouvelle page de la cérémonie de fin de saison avec tous les prix de la ligue et leurs portraits (les vôtres surlignés), et un prix de plus : **Révélation de la saison** (21 ans ou moins, au moins 5 matchs ; pas de place au mur des légendes).
- **Rumeur de la veille** : une journée sur quatre environ, la gazette et le vestiaire annoncent « un grand talent cherchera un club au prochain marché : coureur, elfe ». Il arrive au marché suivant, notes sûres, marqué « la rumeur disait vrai ». Tiré avec son propre hasard (les matchs ne changent pas) ; en ligue, il reste secret jusqu'au mercato (`vuePour`). `rumeurMarche`, `S.rumeurP`.
- **Compte à rebours en ligue** : si l'appli est ouverte sur le club au moment où le match tombe, 3 secondes « Coup d'envoi dans 3… 2… 1… » (tambour, sifflet), puis le match en accéléré comme avant. Rien ne change si on ouvre l'appli après coup.
- Non-régression du solo : les parties diffèrent seulement à cause des missions, de la rumeur et de la révélation (vérifié en les désactivant : identique sur 6 parties de 3 saisons).

## Le vestiaire (07/12) — sur la branche labo, pas testable dans le Labo (il n'y a pas de ligue)
Décidé avec Juju : une **copie** du club, le même budget pour tous, les légendes et mythiques suivent le club (sauf réglage contraire).
- **Ranger** : dans une ligue lancée (après la draft), onglet « Membres », sur son club : « Ranger une copie dans mon vestiaire ». On range nom, couleurs, peuple, ferveur, stade, staff, maîtrise des plans, liens du vestiaire, album et joueurs (ni morts, ni prêtés, ni joueurs de passage, ni Barnabus). Une copie par club d'origine (ranger à nouveau la remplace), 6 au plus. Le club d'origine continue sa vie.
- **Mes ligues › Mon vestiaire** : la liste des copies (3 meilleurs portraits, ligue et saison d'origine, légendes), bouton « Retirer ». Le vestiaire suit le code secret.
- **Créer la ligue** : onglet Commissaire, avant le départ, « Comment commence la ligue ? » : draft classique, ou **chacun peut venir avec un club de son vestiaire** ; alors deux réglages : caisse des clubs venus du vestiaire (0 à 200 po, 100 par défaut, la même pour tous) et légendes/mythiques (suivent leur club, ou restent au vestiaire).
- **Salle d'attente** : chacun choisit « Venir avec ce club » ou « Un nouveau club » (il fera la draft). Le club prend le nom et les couleurs de la copie. La copie est lue au moment du départ (la plus récente).
- **Au départ** : les clubs du vestiaire arrivent tels quels (blessures et suspensions oubliées, forme à 100, nouveaux numéros de joueurs, un nom déjà pris reçoit « II »), sans passer par la draft. Les nouveaux clubs font la draft entre eux (vivier de 12 par nouveau club, budget de draft normal). Si personne n'est nouveau : pas de draft, la saison commence par un mercato. Une légende ne joue que dans un club (le doublon reste au vestiaire) ; un effectif trop court est complété par le centre de formation ; un message dans le vestiaire raconte tout.
- Code : `copieClub`, `resumeCopie`, `installerCopie` (ligue.js) ; actions `ranger`, `vestiaire`, `vestiaire-oter`, `choisirVestiaire` (serveur.js) ; réglages `depart`, `caisseVestiaire`, `vestLegendes`. Tests : test_serveur.js et test_ecrans.py (parties « vestiaire »).
- **Pour la mise en ligne** : coller `multijoueur/supabase4.sql` dans Supabase (SQL Editor) AVANT le passage dans l'appli (nouvelle table `vestiaire`, colonne `clubs_ligue.vestiaire`, et le transfert du code secret qui emporte le vestiaire).

## Roue à gauche du plan de jeu (04/12, choix A + phrase de B) — dans le Labo
- Onglet Match › Plan de jeu : la petite roue des cinq couleurs à gauche (`roueMatch` dans jeu.js), les plans en une colonne à droite, triés du meilleur au pire face au plan supposé d'en face.
- Sur la roue : ma couleur marquée « NOUS » (cerclée d'or), celle d'en face « EUX » ; flèche verte vers la couleur que je bats, rouge depuis celle qui me bat ; les deux autres s'estompent. Au centre, un cercle en pointillés « neutre ».
- Sous la roue, la phrase : « Votre plan est vert · il bat le bleu · il craint le gris » (le mot double la couleur).
- Les plans neutres (Équilibré, Lecture, Chaos) ont une pastille vide en pointillés : le gris ne désigne plus que le Mur.

## Onglet Match en trois étapes (04/12 soir) — dans le Labo
- En haut, sous l'affiche : une ligne « ⚠ 1 point à régler · 3 conseils » (touchez-la pour ouvrir le détail) et le bouton « Régler comme le coach ».
- Étapes numérotées : 1 Consigne, 2 Plan de jeu, 3 Ordres ; « Vos chances » juste avant la feuille de match et le bouton Jouer.
- **La roue sert de sélecteur** (remplace la liste de boutons) : on touche une couleur pour jouer ce plan de base, le centre pour Équilibré. NOUS / EUX, flèches verte et rouge, pointillés verts autour des couleurs qui contreraient le plan d'en face, rouges autour de celles qui seraient contrées.
- Sous la roue : la phrase (« Pressing est rouge · bat le jaune · craint le bleu », et « Face à leur Mur : vous êtes contré (−7 %) ») et la maîtrise en une ligne. La fiche du plan disparaît (le détail reste dans « qui bat qui ? »).
- **Les signatures à part** : « Vos signatures jouables ce soir » en pastilles (étiquette « nouvelle » si pas encore dans l'album) ; « Vos autres signatures (n) › » les liste avec ce qu'il leur faut ; puis l'album.
- La visite guidée pointe sur la roue et les signatures.

## Preuve sous chaque signature (05/12) — dans le Labo
- Sous chaque signature jouable, ce qui la rend jouable (« ✓ 3 elfes », « ✓ un seul passeur : Sylvaëlle · ✓ sa note de poste : 64 · ✓ 3 coureurs ») ; dans « Vos autres signatures », ce qui manque en rouge (« ✗ sa note de poste : 54, il faut 60 · ✗ 2 sur 3 coureurs »). `preuveSig` dans jeu.js, vérifiée contre la vraie règle (`SCHEMAS[k].test`) sur 23 040 compositions : aucun désaccord.
- Textes remis d'accord avec la règle : plus d'« adopter » une signature (lexique, mode simple) ; « 16 en tout ».
- L'album compte partout « 2 / 16 · 1 état secret » (avant : 3 / 22, signatures et états secrets mélangés).

## Passé dans l'appli le 05/12/2026 (commit 354fcc6 sur main)
Tout ce qui était dans le Labo au 05/12 : roue des cinq couleurs, onglet Match en trois étapes (roue sélecteur, signatures jouables avec leur preuve), entraînement compact, remplaçant automatique plus malin, mission du chineur, achat chez les rivaux, Livre d'Or, dépêches, thèmes, album 2 / 16 + états secrets. Avec la branche `lancement` (draft automatique, Barnabus au pilote automatique, visite guidée en ligue, rappels, sauvegardes, délais du commissaire, mercato de fin de saison). Ce qui reste propre au Labo (badge, happenings à essayer dès la saison 1, légendes des amis à faire venir) reste derrière `window.LABO`.

## Album du club, conseils de Barnabus, Barnabus mythique (05/12 soir) — dans le Labo
- **Album du club** (Club › Stade › « Ouvrir l'album ») : chaque joueur qui a porté le maillot, avec saisons, matchs, buts, plus beau match (« ★ 9/10 contre Barbefer (2-0, saison 1) ») et son sort (Parti chez…, Libéré, Retraité, Mort au combat, carte sépia). Filtres Tous / Effectif / Anciens / 8/10 et plus. Moteur : `majAlbum`, `albumMatch` (dans `G(S,T).album`, après chaque journée et en début de saison), sans hasard : matchs identiques. En ligue : envoyé avec la gestion du club (`E.album`).
- **Conseils de Barnabus** : avant la première journée de chaque saison, trois conseils (kiné absent, signature jouable, rivalité, joueur épuisé, stratège…) avec un bouton d'action chacun, rangés par « Merci Barnabus ». En mode simple, une bulle de Barnabus en haut de Match (le conseil le plus utile), Équipe, Entraînement et Marché.
- **Barnabus, joueur mythique** : pilier (93 / 52 / 68, spécialité 82), un seul match. Sous sa garde (tant qu'il est sur le terrain), une mort devient une blessure grave, une blessure grave une simple blessure, et lui ne tombe pas. Rebondissement `barnabus` (jamais tiré au hasard) : happening du créateur en ligue (« Barnabus, joueur mythique, joue un match pour ce club »), et bouton d'essai dans Club › Options du Labo. Mesuré : 450 matchs avec lui, 3 morts (quand il n'était plus sur le terrain) contre 11 sans. Portrait `img/mythe/barnabus.jpg` (version A ; B et C à venir).
- Portraits en cours sur ComfyUI (réglages dans output/_reglages_woodbowl) : 6 mythiques × 3 versions, Barnabus pilier × 3, 3 halfelins.

## Passé dans l'appli le 06/12 : album du club, conseils de Barnabus, Barnabus mythique, notifications sur téléphone (main e28aee0). supabase3.sql collé par Juju, notifications essayées sur son téléphone : ça marche. Portrait de Barnabus : C4 (img/mythe/barnabus.jpg).

## Notifications sur téléphone (05/12 soir) — sur la branche labo, pas testables dans le Labo (il n'y a pas de serveur)
- Écran « Mes ligues » : panneau « Notifications sur ce téléphone » (Activer, puis cinq cases : match dans 1 h, mercato ou draft qui ferme dans 2 h et ses signatures, gazette avec son résultat, happening à décider, Barnabus a tenu le club ; « M'envoyer un essai », « Désactiver »). Dans la ligue, un bandeau propose une fois d'activer.
- iPhone : seulement avec le jeu installé sur l'écran d'accueil (iOS 16.4+), le panneau l'explique. Refus : le panneau dit où changer d'avis.
- Serveur : les clés sont fabriquées par le serveur et rangées dans la base (personne n'a de secret à recopier). Rappels une seule fois par échéance ; rien en soirée éclair ; un téléphone désinstallé est oublié au premier envoi refusé ; une signature de mercato n'est notifiée que si on a signé quelqu'un.
- Pour la mise en ligne : coller `multijoueur/supabase3.sql` dans Supabase (SQL Editor) AVANT le passage dans l'appli. Test : `node multijoueur/test_push.js`.

## Idées en attente (04/12, fin de la discussion)
- **Album du club** (validé le 04/12, à faire) : chaque joueur qui a porté le maillot, avec sa carte, ses matchs joués, son plus beau match et son sort final (vendu, retraité, mort).
- **Carte brillante** (validé le 04/12, à faire) : quand un joueur fait un 10/10, sa carte devient brillante pour toujours (reflet animé), gardée dans l'album.
- **Remise des prix dans la gazette** (validé le 04/12, à faire) : à la fin de chaque saison, commune à toute la ligue (meilleur buteur, boucher, révélation…), pour faire des vedettes chez les amis aussi.
- **Joueurs mythiques** : un seul par peuple dans le monde du jeu, un cran au-dessus des légendes (ils cassent une règle). Maître d'armes (humain : un coéquipier gagne +1 définitif après chaque match), Flèche d'argent (elfe : intouchable, un but imparable par match), la Veuve (elfe noir : la victime désignée ne se présente pas ; ratée si elle a un garde du corps), Briseur de saisons (orque : blessé = absent jusqu'à la fin de saison ; rouge fréquent), le Roc (nain : pas plus de 2 buts encaissés), Roi des farces (gobelin : premier but adverse compté pour soi). Arrivée en scène (une de gazette, carte holographique), rareté (après des exploits du Livre d'Or ; un par ligue aux enchères), prix énorme, 1 à 2 saisons. Portraits : workflows `wb_mythe_*` (A, B, C par peuple) dans woodbowl_lots, images `wb_mythe_*_00001_.png` dans output ComfyUI. Choix des portraits à faire par Juju.
- **Nouveaux peuples** (réflexion) : une race doit posséder un mécanisme que personne n'a. Pistes : halfelins (soutien, rendent les autres meilleurs), morts-vivants ou trolls (blessures à l'envers), gnomes ou hommes-rats (économie du club), hommes-lézards (météo), lycanthropes (pleine lune). À éviter : ogres, hauts-elfes, barbares, démons.
- **Conseils de compo autour de La Jambe** (simulations) : 3 elfes + pilier + cogneur nain ≈ 3 elfes noirs + cogneur orque + cogneur nain ≈ 2 elfes noirs + coureur gobelin + cogneur orque + pilier (2,15 à 2,2 pts/match, écarts dans le bruit). Orchestre ou Pressing, consigne Normal, ne rien changer à la mi-temps. Scripts : /tmp/sp/compo*.js (non conservés).

## Draft : bouton « J'ai fini mes mises » (07/12 soir), sur la branche labo, à passer dans l'appli quand Juju le dit
- Demande de Juju pendant la vraie draft : les deux tours de draft n'avaient pas de bouton « j'ai fini », il fallait attendre l'heure limite.
- Écran de draft : bouton « J'ai fini mes mises » (toujours proposé, quel que soit le rythme de la ligue). Quand tous les clubs humains ont fini, le tour se clôt tout de suite.
- Serveur : `valider` accepte l'étape `draft-1` / `draft-2` (refusée si le tour est déjà clos) ; le pilote automatique ne mise pas à la place d'un club qui a dit « j'ai fini » sans miser.
- Tests : test_serveur (+3 vérifications), test_ecrans (bouton visible), test_ligue.
- Texte du pouvoir Insaisissable corrigé : « même ballon sous le bras » (au lieu de « balle au pied », on joue au football américain).
- Le réglage « Second tour de draft » reste modifiable pendant le premier tour (choix jusqu'à 48 h) ; passé dans l'appli le 07/12 au soir.

## Renvoi d'un joueur : la moitié de sa valeur (08/12, nuit), sur la branche labo
- Demande de Juju : même un joueur venu gratuitement doit valoir quelque chose ; un renvoi rapporte la moitié de la valeur actuelle du joueur (avant : 40 % de la valeur, plafonné à 40 % du prix payé).
- Garde-fou conservé : rien avant 5 matchs du club (1 match joué pour un joueur gratuit). La moitié de la valeur d'un joueur de draft ≈ son prix de départ : on ne gagne de l'argent que si le joueur a progressé.

## Ligue : « Prêt pour le match » renommé (08/12 matin), sur la branche labo
- Juju croyait être annoncé « prêt » sans avoir validé : c'était la ligne de vérification de l'équipe (« ✓ Prêt pour le match » = aucun problème de composition), pas une validation.
- En ligue, la ligne s'appelle « Vérification de l'équipe » et affiche « ✓ Rien à corriger ». Solo inchangé.

## La Semaine du Gourdin : playoffs de fin de saison en ligue (08/12), sur la branche labo
- Idée de Juju : que le dernier ait une note sucrée et de quoi repartir, et un dernier acte à la saison sans changer le classement.
- Le classement de la saison ne bouge pas : le premier de la ligue garde le Bol de Bois (prime, Casque de Krom la 1re saison) et gagne +5 de ferveur et une ligne au palmarès.
- Deux tours en match simple après la dernière journée (le mieux classé reçoit ; nul = prolongation, 55 % pour le mieux classé) :
  - tableau d'honneur (4 premiers) : demi-finales 1-4 et 2-3, puis finale et match pour la 3e place ; le vainqueur est « champion de la Semaine du Gourdin » (+30 po, +3 de ferveur, palmarès) ;
  - Coupe de la Cuillère : les 4 derniers à 8 ou 10 clubs (demi-finales, finale, petite finale) ; à 6 clubs, 5e contre 6e en aller-retour ; à 10 clubs, 5e et 6e jouent un match de classement en aller-retour. Vainqueur : +10 po, palmarès.
- Le dernier reçoit la Lanterne rouge (le nom « Bol de Bois » est déjà le trophée du champion) : palmarès, une pépite (jeune à 5 étoiles, gratuit, ou 20 po si l'effectif est plein), la priorité aux égalités d'enchères jusqu'à la 1re journée suivante, et l'esprit de revanche (+5 % attaque et défense) pour son premier match de la saison suivante contre le premier de la ligue.
- Les matchs des playoffs sont de vrais matchs (blessures, recettes, salaires, expérience des stratégies) mais ne touchent pas au classement.
- Gazette : page « Semaine du Gourdin » (tableau, résultats, palmarès final, ce que vous gagnez) ; écran de la ligue : bandeau du tour en cours.
- Réglage serveur `playoffs` (activé par défaut). Code : `lancerPO`, `suitePO`, `vuePO`, `vuePOFin`, `pepiteLanterne`, `prioLanterne`, `revancheDue` dans moteur.js.
- Tests : test_ligue (playoffs à 6, 8 et 10 clubs, Lanterne, palmarès), test_serveur (saison + 2 tours), test_ecrans, non-régression du solo identique.

## Bug corrigé (08/12 soir) : l'amical remplaçait la journée 1 dans le calendrier affiché
- En ligue, l'écran du club (construireSolo) recopiait la dernière journée à la place de la journée 1 pour montrer l'adversaire de l'amical : le calendrier et le classement affichaient alors l'adversaire de l'amical en journée 1 (le vrai match restait bon côté serveur).
- Désormais le vrai calendrier n'est plus touché : l'adversaire de l'amical passe par `S.amicalCal` et `calJour(S)` (moteur.js) ; le bandeau de la ligue annonce « Match amical : vous recevez… » avant la 1re journée.

## Barrigou l'Éléphant rose, légende pilier (08/12 soir), sur la branche labo
- Demande de Juju : un pilier légendaire éléphant rose, avec un pouvoir bien à lui (portrait A choisi : `img/leg/L37.jpg`, réglages ComfyUI `wb_leg_elephant_A.json`).
- `L37` dans `LEGENDES` (mastodonte, espèce unique `elephant`, b:[22,6,10]), pouvoir `memoire` « Mémoire d'éléphant », qui réunit les trois idées :
  - mémoire : +4 % attaque et défense contre un club déjà affronté cette saison, +3 % de plus contre un club qui a blessé un de ses coéquipiers (`p.mem` = {saison, vus, rancune}, tenu à jour dans `jouerJournee`) ;
  - « Ça trompe énormément » : la Lecture adverse met 20 minutes de plus (`LEG_K.memoireTrompe`) ;
  - « Éléphant rose » : l'adversaire attaque −5 % (espèce, `fx.peur`), −7 % s'il joue Brutal.
- Mesuré (1 500 matchs, équipe Lecture) : 2,40 points par match au premier match contre un club, 2,50 au retour, 2,57 contre un club rancunier ; Adrakor 2,48, Toy Toy 2,52, Hugo Délire 2,56. Il monte en puissance au fil de la saison (matchs retour, Semaine du Gourdin).
- Album des légendes : rubrique « Mastodontes ». La non-régression du solo change uniquement parce que la réserve de légendes compte une légende de plus (vérifié : identique sans L37).

## Petits conforts de la ligue (08/12 soir), passés dans l'appli le soir même (main 1f79c12)
- Match amical sans fuite : la copie de l'amical porte `amicalMasque` ; gazette (articles, comptes rendus) et page « Pourquoi ? » ne nomment ni plans ni signatures (« un plan tenu secret »), les paragraphes de signatures sont retirés.
- Double appui : un appui sur un bouton de validation dans la seconde et demie qui suit l'apparition de l'étape est ignoré (`noterEtape`) ; « Mon équipe est prête » demande une confirmation.
- Clubs de l'ordinateur fair-play : réglage du commissaire (Rythme de la ligue › Clubs de l'ordinateur) ; `S.reglages.iaFairplay` → consigne Prudent, aucun ordre, aucun marquage (`optsIA`).
- Reporté : un code pour plusieurs appareils (il faut changer les règles d'accès de la base Supabase, à faire à tête reposée).

## Halfelins, magiciens et 4 légendes (09/12, nuit), sur la branche labo
- **Halfelins** (peuple « bon ») : F 30 / V 52 / T 57, petits donc moins visés par les coups (moitié moins souvent choisis comme victimes). Spécialité Cuisine : les halfelins du banc préparent le casse-croûte d'après-match, la forme des joueurs remonte un peu. Bonne entente avec tout le monde (sauf chaos et mastodontes, qui ne s'en soucient pas).
- **Magicien** : nouveau poste pour tous les peuples. Faible en force et vitesse ; sa magie (spécialité) grandit avec l'âge (jusqu'à +40 % à 50 ans).
  - Sur le terrain : deux sorts (2e et 6e phase), pleine puissance, mais fragile.
  - Sur le banc : un sort à 60 %, et 1 chance sur 6 que l'arbitre le voie (pénalité, sort annulé).
  - Retour de flamme : environ 1 fois sur 10 (moins avec l'expérience, plus chez les gobelins).
  - Sorts par peuple : humain boule de feu (blesse), orque rage (coups plus durs), nain rune (bouclier, absorbe une blessure), elfe vent (but), elfe noir malédiction (l'adversaire s'affaiblit), gobelin potion (au hasard : vitesse, crapaud… ou explosion), halfelin tisane (soigne un blessé léger ou requinque l'équipe).
  - Tout est raconté dans la gazette (sort réussi, esquive, raté, sort qui touche un coéquipier, arbitre).
- **Légendes** : L38 Mère Tartine (halfelin, goûter à la mi-temps), L39 Filou Pied-Velu (halfelin, chipe le ballon, insaisissable aux ordres), L40 Grand Mage Albéric (humain, trois écoles de magie, contre le premier sort adverse, transforme parfois en crapaud), L41 Grand-Mère Ourgha (orque, rage + esprit du loup qui venge un blessé ou chasse le meilleur adversaire).
- Équilibrage (800 matchs par cas, équipe de référence 2,12 pts/match) : un mage de 45 ans à magie 50 sur le terrain à la place d'un coureur donne 1,9 à 2,2 ; sur le banc 2,2 à 2,35. Légendes : Mère Tartine 2,42, Filou 2,55, Albéric 2,42 (2,49 du banc), Ourgha 2,37 (les autres légendes sont vers 2,48–2,56).

## Le Chaos, nouveau peuple (12/12, nuit), sur la branche labo
- **Un peuple, cinq créatures.** Chaque joueur du Chaos naît avec une mutation tirée selon son poste, qui retouche ses notes et lui donne un pouvoir en match :
  - **Démon à cornes** : charge plus souvent, ses coups blessent 40 % plus fort (plus avec la spécialité), l'arbitre le voit un peu plus ;
  - **Tentacules** : arrache le ballon au moment où l'adversaire va marquer (une fois par match, environ 1 chance sur 5) ;
  - **Tête de bouc** : une fois par match (3e temps fort), fonce tête baissée sur un adversaire, même un pilier ou un joueur protégé : il le blesse, ou le sonne (−4 % pour l'adversaire un moment) ; risque de carton ;
  - **Troisième œil** : esquive environ un coup sur quatre ;
  - **Corps instable** : au coup d'envoi, toutes ses notes montent ou baissent de 6 à 16 %.
- **Spécialité « Mutation »** : +1 % de pouvoir par point, et des mutations plus fréquentes.
- **Mutations après le match** (environ 5 % par match joué) : une nouvelle capacité, un trait (maladroit, en verre, brute, coriace), ou une note qui monte ou baisse. La gazette raconte tout.
- **Le revers** : camaraderie −8 (on se méfie d'eux), alliés seulement des orques et des gobelins.
- **Légendes** : L42 Vorgath Trois-Cornes (démon cogneur, « Fournaise »), L43 Mère Tentacule (passeuse, « Mille Bras » : deux ballons arrachés par match au plus), L44 Le Grand Muté (« Métamorphose » : une créature différente à chaque match, toujours dans un bon jour).
- La légende de Greg's (Grexouille) garde exactement ses notes malgré la nouvelle base du Chaos.
- **Équilibrage** (600 matchs par cas, équipe de référence 2,12) : un joueur du Chaos à la place d'un joueur ordinaire donne 1,93 à 2,07 (l'orque ou l'humain équivalent : 2,07 à 2,14) ; une équipe 100 % Chaos 1,95 en Lecture (100 % orque : 1,70) ; légendes 2,32 à 2,37 (repères : 2,17 à 2,52).
- Portraits : 20 visages répartis par créature, plus les 3 légendes (fond rayonnant). Les visages suivent toujours la créature.
- Les magiciens se reconnaissent : cadre violet étoilé, baguette 🪄, nom du sort ; portraits avec chapeau pointu étoilé.

## Recette : ajouter un peuple (12/12/2026)
Tout est encore dans le code ; voici les endroits à toucher, dans l'ordre (exemple : les halfelins, le Chaos).
1. `moteur.js` : `RACES.<peuple>` (stats de base, atout, alliés/rivaux), `RACE_IDS` si besoin, `SPECIALITES.<peuple>`, `AFF.<peuple>` (affinités de poste, 5 colonnes avec le magicien).
2. `moteur.js` : `NOMS.<peuple>` et `NOMS_F.<peuple>` ; `PORTRAITS` / `PORTRAITS_F` (après la déclaration de `PORTRAITS_F`) ; `PORTRAITS_MAGE` et `SORTS` pour son magicien.
3. `moteur.js` : les effets en match (dans `camp()` ou la boucle des temps forts), chacun avec son `sig` pour la gazette.
4. `gazette.js` : les phrases de chaque `sig` (`phraseSig`) ; `gazette2.js` : `TIC` (courrier des lecteurs) et `HORO` (horoscope).
5. `legendes.js` : ses légendes et leurs pouvoirs (`POUVOIRS`).
6. `jeu.js` : `IMG_PEUPLE` (visage dans « Nouveau club »), `effetSpe` (texte de la spécialité), `ICO_SPE`.
7. Images : `img/<peuple>_m1…`, `img/leg/Lxx.jpg`, `img/mage/<peuple>_<m|f>.jpg`.
8. Vérifier : `node /tmp/sim/saisons.js`-like (plusieurs saisons sans erreur), `node multijoueur/test_ligue.js`, `node multijoueur/test_double_chemin.js`.

## Garde-fou solo / ligue (12/12/2026)
`node multijoueur/test_double_chemin.js` vérifie que chaque geste de ligue a son cas au serveur, et que chaque action du solo qui touche à la caisse ou à l'effectif passe par `LigueSolo` (ou est notée solo seulement, avec la raison). Il a trouvé un vrai trou : en ligue, la décision sur un joueur qui demande à partir (promettre, vendre, laisser filer) ne changeait que l'écran du joueur. Elle passe maintenant par le serveur (`depart`).

## Les rats (13/12/2026, idée de Juju)
- Pouvoir du peuple : **une demi-place**. Un rat ne prend qu'une demi-place sur le terrain (jusqu'à 12 rats en jeu) et dans l'effectif (20 rats pour 10 places) ; à 60 de spécialité (« Nuée »), un tiers de place dans l'effectif. Chaque rat compte pour un demi-joueur dans la force de l'équipe. Salaire divisé par deux.
- Tout ce qui comptait des joueurs compte des places : composition (« En jeu 5,5 / 6 »), effectif (« 9,5 / 10 places »), draft, mercato, échanges, prêts d'urgence, stagiaires (un « raton stagiaire » bouche une demi-place).
- Un joueur entier qui remplace un rat fait aussi sortir le rat le plus faible.
- Profil : force 44, vitesse 63, adresse 48 ; surtout des coureurs. Alliés gobelins, rivaux halfelins (« Le garde-manger », −4 % en attaque). « Le Nid » : 6 rats titulaires ou plus, +4 % partout.
- Magicien : « Déferlante » (+7 % en attaque, +1 % de plus par rat sur le terrain, jusqu'à 8).
- Légendes : L45 Sa Majesté Raton Ier (passeur, le Roi des Rats : +1,2 % par rat titulaire, jusqu'à +12 %), L46 Mère Vermine (cogneuse, la Nichée : ses rats blessés guérissent deux fois plus vite).
- Équilibrage (500 matchs contre une équipe mixte de même niveau) : 12 rats 1,27 point par match, 6 rats + 3 joueurs 1,48 ; repères : équipe mixte 1,41, 100 % humains 1,17, 100 % orques 0,95.
- Sans rats, le moteur donne exactement les mêmes matchs qu'avant (test de non-régression sur 6 parties de 3 saisons).

## 13/12 : les six lots de l'audit (tout est au Labo, rien dans l'appli)
1. Argent et clarté : réserve de draft (250 po à miser + 20 po gardés), projection « votre caisse tient N matchs », prêt de la ligue (40 po, sans intérêts, 10 po remboursés après chaque victoire, un par saison), droits télé en cuvette (5/3/5 po), marchand d'armes louche (l'arbitre surveille 3 matchs), plumes moquées dans la gazette (contrepartie cachée), aperçu de l'entraînement, lexique au toucher, bouton « ?! » (Je ne comprends pas clairement) lu par le commissaire.
2. Rythme : une seule validation par journée en mode « dès que tout le monde a validé » (réglage uneEtape), validation tacite après 6 h, réglages qui durent sans limite (Barnabus en plus après 3 absences).
3. Le dernier : Cuillère de bois (ex-Lanterne rouge) + joker (3 joueurs du niveau médian, moitié prix), missions de rachat (bas de tableau, un match sur trois), « Rien à perdre » (+5 % en attaque contre le podium), le mot du kiné, les grands moments des joueurs.
4. Social : la taverne (paris plafonnés à 5 po, cotes réglées sur 1 200 matchs, pronostics et devin), face-à-face d'avant-match, pactes et trahisons (+5 % au traître), trophées variés, action de la saison votée, bilan à cocher, statistiques d'usage du commissaire.
5. Allègement : serment de vengeance fondu dans la Rancune, 4 sponsors (Banque des Nains, Brasserie du Gourdin, Cirque Brindezingue, École des Jeunes Pousses), bonus en 3 familles + schéma des liens, un seul malus à la fois, Lecture à 60 % du bonus de contre, curseur pourcentages / mots.
6. Plaisir : direct plus intense (civière, but décisif au ralenti), 41 petits événements de la journée, gazette en suspens, grands moments dans l'album.
Aussi : avis de recherche visibles, pronostic plus clair, dépêches qui s'effacent après 2 journées, 45 gazettes consultables en ligue.
Mesuré : orques 1,36 pt/match, nains 1,35, humains 1,48, elfes 1,29 (900 matchs chacun) : pas de retouche des orques.

## 15/12 : recrutement plus souple (idées de Juju)
- **Offres privées en ligue** : 3 sans chineur, puis 4, 5, 6, 7, 8 selon le chineur (Médiocre → Légendaire), plus l'attractivité. Les offres du nouveau chineur arrivent dès son embauche. En solo, deux joueurs de plus au marché.
- **Prix −20 %** : marché solo, offres privées, mises minimales des enchères (hors draft : la draft garde ses règles d'effectif).
- **Place en attente** (une seule, sans limite de temps, sans salaire) : avec un effectif complet, on peut encore acheter ou enchérir ; le joueur attend et rejoint l'équipe dès qu'une place se libère. Tant qu'elle est prise, pas de recrutement avec un effectif complet. Bouton « Le laisser partir ».
- **Validation unique** : un joueur gagné aux enchères arrive pour le match suivant ; un joueur acheté en offre privée peut jouer tout de suite.
- **Chances en mots** : le bouton marche (le clic ouvrait la bulle d'aide).
- **Le marché suit le niveau de la ligue** (ligue uniquement : le solo a ses divisions) : bonus = note moyenne au poste des effectifs humains − 55. Au départ +2 environ, puis il monte avec vos équipes (≈ +10 en saison 2 dans les simulations). Au mercato, les deux derniers joueurs du lot sont un cran au-dessus (+4) ; les offres privées ajoutent en plus le niveau du chineur.

## 15/12 : un seul Labo, et ce qui passe dans l'appli (décisions de Juju)
- **Un seul Labo** : le code fait dans l'artefact (feuilletons, rivalités, récits.js, fêtes, goûter, Banquet) est maintenant sur la branche labo. On ne travaille plus qu'ici.
- **En pause** (ni Labo ni appli, code gardé) : halfelins, rats, Chaos comme peuple (il reste pour le pacte et Grexouille), magiciens, pactes entre coachs, et leurs légendes (L38 à L46). Réglages en tête de moteur.js : `PEUPLES_EN_PAUSE`, `MAGES_EN_PAUSE`, `PACTES_COACHS_EN_PAUSE`, `LEG_EN_PAUSE`.
- **En essai** (Labo seulement, `essai()` = `window.LABO`, jamais sur le serveur) : taverne (paris, pronostics, devin), face-à-face, déclarations, trophées variés, vote, bilan, petits événements, missions de rachat, joker de la Cuillère, kiné de Barnabus, réglages qui durent sans limite, validation tacite, réserve de draft, bouton « ?! », direct plus intense, gazette à suspense, grands moments de l'album, thèmes de fêtes, Barrigou (L37), feuilletons (recits.js n'est chargé que par le Labo).
- **Lecture du jeu** : revenue à son effet d'origine (LECTURE_K = 1).
- **Passé dans l'appli** : Semaine du Gourdin et Coupe de la Cuillère, avec médailles (or 30 po +3 ferveur et une offre privée de plus la saison suivante, argent 15 po +2, bronze 8 po +1 ; affichées à côté du nom dans le classement), projection de caisse, prêt de la ligue, droits télé, aperçu de l'entraînement, lexique, « Rien à perdre », allègement (Rancune fusionnée, 4 sponsors, bonus en familles, un seul malus), avis de recherche visibles, marché qui suit la ligue, 3 à 8 offres privées, prix −20 %, place en attente, recrues des enchères au match suivant, validation unique.
- Vérifié : ligue simulée, serveur, écrans, double chemin, 30 saisons solo (appli et Labo), et 6 ligues commencées avec l'ancien code puis terminées avec le nouveau (/tmp/sim/bascule.js).

## 15/12 après-midi : tri de Juju
- **Retirés** : face-à-face d'avant-match, déclarations, vote de l'action de la saison, bilan à cocher, validation tacite (le commissaire valide comme il veut), réglages sans limite pour un absent (inutile), feuilletons et récits (recits.js n'est plus chargé), bouton « ?! », chances en mots (les pourcentages suffisent).
- **Restent en essai dans le Labo** : taverne (paris plafonnés, pronostics, devin), kiné de Barnabus, missions de rachat, joker de la Cuillère, petits événements, direct plus intense, gazette à suspense, grands moments de l'album, thèmes de fêtes (à étoffer), Barrigou, bouton « Invoquer l'Avatar ».
- **Passé dans l'appli** : la réserve de draft (250 po à miser + 20 po gardés).
- **Idée à développer (trophées)** : les reliques de Krom. Le Casque de Krom existe déjà (1re saison) ; ensuite, une relique par saison : bras gauche, bras droit, jambe gauche, jambe droite, buste. Chacune donne un petit bonus à son détenteur ; un club qui bat le détenteur la lui prend. Le club qui réunit les six reliques réveille Krom, joueur mort-vivant mythique aux pouvoirs à part, et débloque le recrutement de joueurs morts-vivants. À reprendre quand les axes seront à 8.


## 15/12 : axe 1, la complexité (A et B en essai)
- **A, décisions par défaut** (onglet Match ; la ligne Équipe retirée à la demande de Juju : elle doublait l'onglet Équipe) : 1. Plan de jeu (le plan gardé de la semaine d'avant ; la roue s'ouvre avec « Changer de plan »), 2. Consigne. Marquage, arbitre, ordres aux joueurs et mi-temps passent dans « Ordres avancés », replié.
- **Entraînement en un seul choix** : Conseillé (recalculé à chaque journée, repos sous 55 de forme), Tout au repos (une journée, puis retour au conseillé), Au cas par cas (l'ancien écran). Toucher un joueur passe en « au cas par cas ». Nouvelle partie : « Conseillé » d'office. Donnée : `entrMode` dans `G(S,T)` ; en ligue il faudra l'ajouter aux ordres envoyés au serveur au moment du passage.
- **B, moins à lire** : onglet Équipe, un seul chiffre net du vestiaire et les deux états qui pèsent le plus (détail replié) ; fiche du joueur, spécialité, trait et capacité de stage réunis dans « Son atout ». Les sponsors : déjà fait (seuls les 4 nouveaux sont proposés).

- 15/12 : les morts de la journée en portrait gris à la une de la gazette (essai).

- 15/12 : C (« n points à régler » une seule fois, en bas ; le rebondissement n'est plus annoncé deux fois), D (un seul mode : plus de simple / expert), E (marché de la ligue en liste courte, la carte s'ouvre d'un toucher ; une phrase par onglet : prix fixe / mise secrète ; « ira en attente » dit une fois). En essai.

## 15/12 : axe 1 vers 10/10 (essai)
- Club en 3 sous-onglets (Caisse, Encadrement, Le club) ; réglages (son, texte, apparence, essais du Labo, partie) dans la roue dentée ⚙ en haut, qui remplace les boutons musique et bruitages.
- Encadrement : une ligne par poste, les candidats en comparaison sous « Changer » / « Embaucher » ; sponsors en 4 tuiles, puis une ligne une fois signé.
- Prêt affiché seulement sous 20 po (ou en cours) ; ferveur et attractivité en deux jauges, détail derrière « ? ».
- Onglet Match : « Cette semaine », le carnet de Barnabus (3 choses à faire au plus, chacune avec son bouton) remplace la carte Aujourd'hui, la feuille de match et les conseils ; le rebondissement arrive comme une lettre (fenêtre, « Plus tard » possible).
- 5 onglets en bas : les Légendes passent dans Ligue (galerie serrée) ; le calendrier se replie sous le classement ; « Adversaires » devient « Rivaux ».
- Un mot par idée : plan / signature (plus de schéma ni de formation), bonus d'équipe (plus d'états), famille « Ambiance » (au lieu de Vestiaire), dernier niveau de maîtrise « Parfaite » (au lieu de Signature).
- Explications derrière un « ? » (rond) au lieu de paragraphes.

## 15/12 : axe 2, le rattrapage (essai)
- A, la loterie des jeunes : à l'intersaison, les clubs de la seconde moitié du classement reçoivent 3 jeunes de 18-19 ans, gratuits, et en prennent un (place en attente possible). Plus le club a fini bas, plus ils sont bons (le dernier : au niveau d'un titulaire moyen, gros potentiel).
- C, le petit a faim : à partir de la 3e journée, un club de la seconde moitié voit un joueur de plus au marché (une offre privée de plus en ligue) et paie 10 % de moins.
- Mesure (60 ligues de 8 clubs, 3 saisons, /tmp/sim/ratt.js) : classement d'une saison à l'autre 0,50 → 0,40 ; champion qui conserve 31 % → 26 % ; dernier dans les 4 premiers la saison suivante 18 % → 23 %.
- E, la cible dans le dos : face au premier quand il a au moins 4 points d'avance, +5 % en attaque et en défense (page « Pourquoi ? » de la gazette). Effet mesuré faible : écart 1er-dernier 21,9 → 20,3 points.
- Repère : avec le hasard seul (8 clubs égaux, 14 journées), corrélation mi-saison → fin 0,62 et écart 1er-dernier 14,8 points. Mesuré : 0,74 et 21,9. Le gros de la persistance est d'une saison à l'autre (0,50).

## 15/12 : économie, stade, rebouteux, happenings
- Bug corrigé (Labo et appli à venir) : le 4e niveau du stade était bloqué (3 achats au plus alors que 4 prix existent).
- Économie A (essai) : « l'argent qui dort » dans le carnet « Cette semaine » : au-dessus de 150 po, Barnabus propose un investissement (meilleur encadrement abordable, sinon la tribune ou la buvette qui se rembourse le plus vite).
- Économie B (essai) : tribunes +5/+11/+18/+26 po par match à domicile (au lieu de +3/+7/+12/+18), buvette +2/+4/+7/+10 (au lieu de +1/+2/+4/+6).
- Rebouteux (essai) : une fois sur 6, la pommade guérit mais coûte 10 de forme de plus (l'odeur).
- Happenings (essai) : chaque choix a maintenant un léger effet. 23 petits événements avaient un « non » sans effet, l'espion un « oui » sans effet ; les 10 grands rebondissements n'avaient aucun effet au refus.

## 15/12 : gazette (essai)
- Le match en un coup d'œil : une frise de 80 minutes sous le score de la une (buts, civières, morts, cartons), une ligne par équipe ; aussi dans l'image partagée.
- Rubriques récurrentes (page « Rubriques ») : le billet du Vieux Gaspard (Gaspard Plume-de-Corbeau, ses tics « de mon temps » et « je ne dis pas ça pour rien ») et l'horoscope du Wood Bowl (une ligne par peuple). Leur propre graine : le hasard des matchs n'est pas touché.
- Notifications de fin de journée : le titre est celui de la gazette du club (serveur, sans essai).
- La une en image existait déjà (bouton « Partager la une en image »).
## 15/12 : prise en main (essai)
- Premier match guidé : à la création d'un club, choix « Didacticiel : premier match guidé / sans ». Trois gestes dans le vrai écran (plan, consigne, jouer), une bulle courte de Barnabus et un halo sur l'élément à toucher, puis la gazette s'ouvre sur « Pourquoi ? ». Remplace la longue visite guidée en essai. Donnée : S.guide={e:0..3}.
- Découverte progressive en ligue : case à la création de la ligue (et réglage du commissaire pendant les inscriptions), réglage decouverte (serveur : reglagesPropres). Première saison : J1 équipe + consigne, J2 entraînement, J3 marché, J4 encadrement, J5 signatures ; onglets cachés avant, pastille « Nouveau », phrase de Barnabus dans le carnet.
- Barre d'expérience des plans : barre qui se remplit avec les matchs, trois crans, nom du palier, sans nombre de matchs (roue, fiche du plan, bandeau de signature, album, après-match « Votre plan progresse » avec la barre qui avance).
- Barnabus apprend une chose à la fois dans le carnet (première saison) ; option « Conseils de Barnabus : oui / non » dans ⚙.

## 15/12 : clarté (essai)
- Lexique réécrit à partir du jeu actuel (42 entrées, un mot par idée : plan, signature, bonus d'équipe, Ambiance, Parfaite, encadrement), avec les nouveautés du Labo (offres privées, enchères, place en attente, loterie des jeunes, cible dans le dos, ferveur, attractivité, Semaine du Gourdin…). Indemnité de renvoi corrigée : on récupère la moitié de la valeur.
- Guide : « Tous les bonus d'équipe », « Plans » au lieu de « Formations », « Bric et broc » au lieu de « Joyeux bazar », la cible dans le dos dans les bonus.
- Fiche du joueur allégée : notes, « Son atout », âge, contrat ou prix, potentiel et valeur au poste visibles ; le reste replié dans « Plus sur ce joueur » ; « Renommer » replié. Mots visibles : 306 → 137 (son joueur), 282 → 137 (un adversaire), 231 → 115 (au marché).
## 15/12 : solidité
- Nouveau test des écrans du solo : `python3 multijoueur/test_solo.py [dossier] [--strict] [--themes stade,fer,fete-noel,royaume] [--captures DOSSIER]`. Lance son propre serveur, parcourt 23 écrans par thème (Labo) ou 21 (appli), vérifie erreurs, ressources 404 et contraste WCAG (avertit ; échoue avec --strict).
- 24 anciens logos inutilisés (logo2 à logo10, et les .png des logos affichés en .webp) rangés dans `archives/img/` (7,3 Mo).
## 15/12 : moteur (essai)
- Marquage : effet sur le joueur marqué ×1,5 (plancher 0,45), coût pour sa propre attaque 2 % au lieu de 3 %. Mesuré : +0,4 → +2,5 points de chances face à leur menace (36 situations, 300 matchs par levier, /tmp/sim/choix.js).
- Grands rebondissements : poids rapprochés (EVTS_ESSAI), chacun espacé de 4 journées ; vétéran et transfuge possibles même avec un effectif complet (place en attente, sinon ils attendent la réponse) ; le mercenaire ne reste qu'un match.
- Au moins une légende par saison : à mi-saison, si aucune ne s'est présentée, la prochaine fournée du marché en contient une (legendeGarantie).
- Moins d'écrasements : qui mène de 2 buts tire 30 % moins bien (LEVE). Matchs à 3 buts d'écart ou plus : 32 % → 22 %.

- 15/12 : Avatar du Chaos (essai) : cadre MYTHIQUE (pourpre, rouge et or, lueur qui pulse) au-dessus du légendaire, aussi pour Barnabus ; carte « ✦ MYTHIQUE ✦ » ; un peu plus fort à l'arrivée ; +3 sur chaque note et +15 de forme à chaque âme dévorée (mesuré sur 30 saisons : note au poste 70 à l'arrivée, 78 en fin de saison, 1,3 âme par saison, max 87).
- 15/12 : « Qui le marque ? » (essai) : on choisit aussi le titulaire qui marque (par défaut le coach prend le meilleur défenseur, cogneurs et piliers d'abord). Efficacité selon VIT et FOR du marqueur ; le marqueur garde la moitié de son attaque et tire/passe 2,5 fois moins ; plus de coût forfaitaire. Passe dans les ordres de ligue (marqueur). Mesure (/tmp/sim/marq.js, 58 situations, 300 matchs par réglage) : ne pas marquer meilleur dans 31 %, meilleur défenseur 53 %, joueur moyen 16 %, star offensive 0 % (effet moyen −6 points). Banquier retiré des rebondissements (doublon du prêt de la ligue).


## 15/12 : les reliques de Krom (essai, idée de Juju)
- Cinq reliques : Tête (☠, +2 % attaque), Buste (⛨, +2 % défense), Bras gauche (⚒, +3 % défense à l'extérieur), Bras droit (⚔, +3 % attaque à l'extérieur), Jambes (⚡, +1 % attaque et défense).
- Une par saison : à l'intersaison, le premier du classement de la saison régulière (pas le champion de la Semaine du Gourdin, précision de Juju) gagne la relique de la saison.
- Vol : battre le détenteur en match officiel lui prend sa relique la plus récente. La gazette (une) annonce vols, relique gagnée, réveil et départ de Krom.
- Réveil : le club qui réunit les cinq reçoit « Krom, le Dieu endormi » (cadre mythique, très fort, ne vieillit pas) jusqu'à la fin de la saison suivante ; les reliques se dispersent (la chasse recommence à zéro, une relique par saison) ; les morts-vivants sont débloqués pour toute la ligue (S.mvDebloques).
- Morts-vivants (on verra plus tard, dit Juju) : peuple défini (RACES.mortvivant, spécialité « Déjà mort ») mais en attente derrière MORTS_VIVANTS_PRETS=false (ni marché ni centre de formation) tant que les portraits n'existent pas.
- Portraits à produire (ComfyUI) : morts-vivants, 4 postes (cogneur, coureur, passeur, pilier), 2 hommes et 2 femmes par poste = 16 portraits + leurs tableaux ; Krom : 1 portrait (dieu nain colossal, casque cornu, armure de pierre fendue, lueur dorée), aujourd'hui il prend un portrait de nain.
- Le Casque de Krom (artefact maudit) existe toujours à part.
- Mesure (/tmp/sim/krom.js, 20 à 30 ligues de 8 clubs, 6 saisons) : Krom se réveille dans 8 ligues sur 20 en 6 saisons (premier réveil vers la 6e saison) ; environ 8 changements de mains par saison (55 acquisitions par ligue en 6 saisons) ; rattrapage quasi inchangé (corrélation saison → saison 0,45 → 0,48, dans le bruit).

## 15/12 : pot-de-vin croissant et courrier des lecteurs (essai)
- L'arbitre devient gourmand : chaque pot-de-vin de la saison coûte 5 po de plus (15, 20, 25…), remis à 15 chaque saison (coutPot(T,S), compteur G(S,T).potS). Bouton et « meilleur réglage » au vrai prix ; « L'arbitre a pris goût à vos pièces : 25 po cette fois. » Mesure (/tmp/sim/pot.js, 20 saisons solo, règle : payer si prix ≤ 25 po et caisse ≥ prix + 30) : 7,7 → 3,0 pots-de-vin par saison. Serveur : essai() faux, prix fixe de 15 po tant que ce n'est pas passé dans l'appli.
- Le courrier des lecteurs (page Rubriques) : 1 ou 2 lettres de supporters fictifs selon le match (victoire, défaite, nul, blessure, recrue, premier ou dernier, rebondissement), parfois une réponse sèche de la rédaction, graine des rubriques. En ligue : geste « courrier » (140 caractères, une lettre par ami et par journée, remplaçable), qui paraît dans la gazette du prochain match signée du pseudo ; formulaire « Écrire au courrier des lecteurs » sous la rubrique. À noter pour le passage : les rubriques ne sont générées qu'en essai, donc pas encore côté serveur.
- 15/12 : rattrapage, suite (essai) : les 3 vedettes du premier du classement réclament +20 % de salaire à l'intersaison (en plus de la révision, annoncé dans l'écran de fin de saison) ; la Lanterne rouge prend deux jeunes à la loterie. Mesure (/tmp/sim/ratt2.js, 60 et 120 ligues) : aucun effet mesurable, car les faux amis ont trop d'argent (500 po en caisse) pour que le salaire pèse, et un second jeune joue rarement. Réglages mesurables : globalThis.RATT_OFF=['augment','double'], AUGMENT_N, AUGMENT_K.

- 15/12 : thème de Noël (essai, seulement quand il est choisi) : la neige tombe doucement (arrêtée si le téléphone demande moins d'animations) ; « Édition de Noël » à la une et sur l'image partagée ; une ligne de saison dans le billet du Vieux Gaspard et l'horoscope ; une phrase de Barnabus en tête du carnet. Petit événement « Le Père Gourdin passe au vestiaire » : en décembre réel seulement (le serveur ne connaît pas le thème de chaque téléphone), poids faible.

- 15/12 : onglet Match, plan et consigne visibles sans défiler (carnet replié en une ligne sans alerte, deux alertes au plus, affiche et nouvelles sous la consigne, astuce du Labo en bas, plus de « points à régler » en double sur cet onglet) ; marché en une ligne d'en-tête (mission du chineur repliée) ; page « Pourquoi ? » : un malus de composition n'est plus présenté comme un apport.

- 15/12 : thèmes du Labo réduits à Stade de nuit, Fer et sang, Nuit d'orage, La Forge (L'Arène et La Taverne retirées) ; fêtes repliées dans les réglages (2,83 → 2,27 écrans). Marché (solo, enchères et offres privées en ligue) rangé par poste (le poste qui manque en premier, « il vous en manque »), trié par note au poste, avec un rang de pastilles de peuple ; le filtre de cadre est replié.
## 15/12 : la langue des noms de clubs (gazette)
- corrigerClubs (gazette.js) : contractions « de Les » → « des », « à Les » → « aux », « de Le » → « du », « à Le » → « au », élision devant voyelle (« d'Orques »), accord du verbe après un nom pluriel (« Les Pigeons fringants prennent »), participe en fin de titre (« Les Gros Bras humiliés », « La Horde humiliée »). Appliqué après coup sur gazette() et editionCommune() et sur les nouvelles des reliques : le hasard des matchs ne change pas (test de non-régression identique). Pluriel : nom en « Les … », ou nom de plusieurs mots dont le premier est au pluriel ; un nom d'un seul mot reste au singulier.

### Le marqueur agit selon son poste (15/12, essai)
- **Cogneur** : il cogne la star qu'il marque. Il charge plus souvent (×1,8) et la vise 8 fois sur 10, ses coups sont plus forts (×1,3), et il risque plus de cartons (+5 points). Son marquage est un peu moins serré (×0,9).
- **Pilier** : il colle la star, avec le marquage le plus fort (×1,2). Il charge moins (×0,6), mais garde toute sa défense.
- **Autres postes** : rien ne change.
- Quand la star quitte le terrain (blessée, tuée, expulsée), son marqueur reprend son jeu normal.
- **Où ça se voit** :
  - dans le direct et la gazette (« X colle Y », « X est chargé de Y. Pas pour lui faire des guillis », « Y ne se relève pas du marquage de X », « Plus personne à marquer ») ;
  - dans le « Pourquoi ? » (« avec X, qui l'a cogné ») ;
  - dans une note sous le choix du marqueur.
- **Mesure** (`/tmp/sim/marq2.js` : 134 situations, 150 matchs par réglage) :

| Marqueur | Star blessée ou tuée par match | Buts encaissés | Victoires (par rapport à sans marquage) | Meilleur choix |
|---|---|---|---|---|
| Sans marquage | 4,2 % | 1,76 | — | 46 % |
| Cogneur | **15,0 %** (avant : 5,5 %) | 1,65 | +0,6 | 43 % |
| Pilier | 5,3 % | **1,62** | **+3,2** | 71 % des 17 cas avec pilier (avant : 87 %) |
| Coureur ou passeur | 4,4 % | 1,65 | −5,0 | 3 % |

- Le cogneur blesse la star 2,8 fois plus souvent que le pilier. Le gain se voit surtout sur les matchs suivants, quand la star est absente.
- Le pilier reste le meilleur pour éteindre la star.
- Ne pas marquer reste le meilleur choix dans près d'une situation sur deux.

## 15/12 : nouveaux traits, capacités et super-capacités (essai, choix de Juju)
- Traits : **Chambreur** (ceux qui le cognent prennent 35 % de cartons en plus ; il attire 22 % des coups non ciblés) et **Râleur** (sur un jaune de son équipe, il conteste une fois sur deux : 45 % le carton est annulé, sinon il en prend un lui-même). Tirés seulement pour les nouveaux joueurs (`TRAIT_IDS_LABO`).
- Capacités : Coureur **Pointe de vitesse** (forme ≥ 80 : apport offensif ×1,15), Passeur **Passe millimétrée** (seuil de but de ses coureurs ×0,97), Cogneur **Intimidant** (sa cible, sinon la star adverse : attaque et défense ×0,96 tout le match), Pilier **Bulldozer** (+2 % en attaque pour l'équipe). Gagnées en stage ou par mutation (`donsPoste`). Mains sûres : non retenue.
- Super-capacités : Cogneur **Démolisseur** (une fois par match, à partir du 2e temps fort, 30 % par temps fort : blessure de la star adverse, grave 1 fois sur 4 ; rouge 1 fois sur 3), Pilier **Garde du corps** (coups sur son passeur ou sa star, même ciblés, détournés 1 fois sur 2, 1 sur 4 pour un assassinat ; il encaisse 30 % moins fort ; +4 % en défense). Chaque poste a 5 super-capacités (`superPoste`).
- Mesure `/tmp/sim/pouv.js` (40 situations × 150 matchs, gain de victoires sur 100 en donnant la capacité au meilleur titulaire du poste) : finition coureur +1,2 / pointe +0,7 ; finition passeur +0,9 / millimétrée +1,2 ; cogne cogneur +0,1 / intimidant +1,5 ; cogne pilier 0 / bulldozer +1,4 ; boucher +3,4, terreur +5,0 / démolisseur +2,4 (et la star absente aux matchs suivants) ; rempart +6,2, roc +4,4 / garde du corps +2,8 (et −0,06 blessé subi par match) ; traits : chambreur −0,3, râleur −0,5 à −0,2 (comme brute : un défaut et une qualité).
- Rien ne change pour les joueurs déjà au club : seuls les nouveaux tirages (création, stage, mutation) peuvent donner ces nouveautés.
- Au passage : le prochain adversaire de « La semaine prochaine » est souligné à sa couleur au lieu d'être écrit en couleur (illisible sur le papier crème).

## 15/12 : mercato raisonnable (décision de Juju, essai)
- Les faux cadres restent (le flou des notes piège le mauvais chineur).
- Ligue : le marché suit le niveau des amis moins 4 (plafond +20 au lieu de +25) ; seul le dernier joueur du lot a +3. Une vraie pépite (or, rarement mythril) passe environ un mercato sur quatre quand le lot n'en a pas (`PEPITE=.25`).
- Prix selon le cadre RÉEL (note au poste, jamais le cadre affiché) : bois/fer ×0,85, bronze ×0,9, argent ×1, or ×1,3, mythril ×1,7 (`COEF_CADRE`, `coefPrix`), plus un bruit propre au joueur de ±8 % : le prix est un indice, pas une preuve. Partout : marché solo, plancher des enchères, offres privées. Légendes et salaires inchangés.

## 15/12 : le marché de ligue poste par poste (essai, décision de Juju)
- Chaque joueur proposé (marché commun, offres privées) est réglé sur la moyenne de la ligue **à son poste** (tout l'effectif des amis ; moins de 3 joueurs à un poste : moyenne générale), **5 points en dessous** (au lieu de 4 points sous la moyenne tous postes mélangés). Plafond +20 et dernier joueur du lot +3 inchangés ; la pépite est calée sur son poste, hors règle des 5 points.
- Table `NOTE_MARCHE` (note moyenne au poste selon le bonus) mesurée par `/tmp/mkt/base2.js`.
- Mesure (10 ligues × 2 saisons, `/tmp/mkt/finalP.js`) : écart marché − amis par poste de −4,0 à −5,3 (avant : pilier +4,8, cogneur −1,5). Vraie ligue « HEIN?! » : cogneurs visés à 57 (amis 62,6), coureurs 67 (72,5), passeurs 63 (68,1), piliers 63 (67,8).

## 15/12 : Krom divin, son corps en cinq pièces (Juju)
- Les cinq pièces : Casque (= sa tête, +6 % en défense, malédiction cachée de forme), Buste, Bras gauche, Bras droit, Jambes. Fin de saison 1 : le premier du classement de la saison régulière reçoit le Casque ; puis une pièce par saison. Chaque pièce se vole en battant son détenteur en match officiel (une par victoire, la plus récente). Réunir les cinq réveille Krom ; les pièces sont consommées, la chasse recommence au Casque.
- Un seul système : l'ancien artefact « Casque de Krom » et l'ancienne relique « Tête » sont convertis en pièce Casque (migrerKrom, appelé partout où les reliques sont lues). Au Labo, hors essai(), l'ancien artefact reste tel quel (non-régression).
- Révélation : carte « Krom se réveille ! » dans le composant des rebondissements (portrait en grand, cadre divin, bouton unique « Accueillir Krom ») ; si une décision est déjà en attente, elle passe après (g.evtSuite). Les autres clubs l'apprennent par la une.
- Krom vient en plus : hors limite d'effectif (effPlaces), sans la place en attente, ne chasse personne.
- Joueur DIVIN (cadre cad-divin, carte .c80.divin), portrait img/leg/krom.jpg. Cogneur, médiane +16 (plafond 97), ne vieillit pas, ne fatigue pas, jamais blessé (sonné au pire), pas de salaire, repart à la fin de la saison suivante.
- Pouvoirs (KROM_K) : Dieu du Wood Bowl +4 % att/déf ; Effroi −4 % att adverse et −0,02 de possession ; Jugement (la star adverse ou sa cible, foudroyée, sort sans blessure durable, 1 fois par match) ; Résurrection ; Offrande 10 po par match (caisse vide : il boude, Dieu et Effroi tombent).
- Résurrection v2 (squelettes) derrière SQUELETTES_PRETS=false : quand les 8 portraits img/mv/<cogneur|coureur|passeur|pilier>_<m|f>.jpg existent, le coéquipier tué devient mort-vivant (même joueur, portrait squelette, « Ressuscité par Krom (saison X) »). D'ici là, la mort devient une blessure grave.
- Mesure (/tmp/krom_force.js, 3 000 matchs) : sans Krom 54,6 % de victoires ; avec Krom 74,6 % ; Krom qui boude 64,2 %. Avec les chiffres demandés au départ (+8 %, −8 %, médiane +20) : 96 %, trop.
