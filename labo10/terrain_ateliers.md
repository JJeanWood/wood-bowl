# Le terrain et les ateliers (25/12, Juju) — LABO SEULEMENT

Branche `terrain` (partie de `labo-10`, 9cace29). Rien dans l'appli, rien dans l'artefact du Labo.
Juju a validé deux maquettes (`/home/claude/pistes-plan/vues/proposition.jpg`) : le match en un écran, l'entraînement en un écran.

Tout le code neuf est dans `jeu-terrain.js` (15e fichier `jeu-*.js`, chargé après `jeu-match.js`) et à la fin de `style.css`.
Deux interrupteurs en tête de `jeu-terrain.js` :

- `MATCH_TERRAIN=true` : l'onglet Match devient « le terrain ». À `false` : l'ancien écran en étapes (`ongletMatch`), intact.
- `ENTR_ATELIERS=true` : l'entraînement devient « les ateliers ». À `false` : l'ancien écran du programme (`ongletEntrProg`), intact.

Les tests des anciens écrans les rallument : `lever_pauses.anciens_ecrans(pg, racine, match, entr)` ou la variable `WB_ANCIENS_ECRANS=match,entr`
(lue par `stab_commun.ouvrir_page`).

Aucune règle ne change, aucun match ne change (`MATCHS=1 test_non_regression` identique).

## A. Le terrain (onglet Match)

Un écran, de haut en bas :

1. Une ligne mince du courrier, seulement s'il y a une décision à prendre ou une nouvelle de la semaine (`trLigneCourrier`).
2. Le terrain (`.tr-terrain`). En tête, le nom de l'adversaire, son rang, domicile ou extérieur, et ce qu'on sait de son plan.
   Moitié haute : ses titulaires probables (`onzeDe(adv).tit`) en ronds, vrai portrait, poste dessous, ou les têtes de mort (`cranesSvg`) s'il est noté.
   Sur la ligne médiane : le médaillon du plan (anneau doré), et dessous le verdict contre le plan attendu d'en face (`etatContre`).
   Moitié basse : mes titulaires (`onzeDe(moi).tit`), anneau vert / orange / rouge selon la forme (65 et 55, les seuils de la mini-composition), pastille C.
3. Le banc (les remplaçants de la feuille de match, puis les absents du banc), et « Toute la compo ».
4. La consigne en trois boutons, avec « ? » (le texte complet, et le conseil du stratège ou de l'éclaireur, marqué d'une étoile).
5. La barre « Vos chances » (`orbChances`), qui ouvre le détail.
6. Dans la barre du bas : « Réglages » à gauche de « Jouer » (en ligue : à gauche de l'heure du coup d'envoi et du bouton de validation).

Gestes :

- Toucher un adversaire : petite fiche (`trFenAdv`) avec les trois têtes de mort (`dangerFicheHTML`, même comportement), « Le viser » (un bouton par cogneur
  ou elfe noir assassin titulaire : écrit `S.choix.ordres[id]={k:'cible',id}`, comme la liste d'avant), « Le marquer » (`S.choix.marque`), « Voir sa fiche ».
  Le joueur visé est entouré d'or, étiqueté « visé », relié à mon joueur par un trait pointillé ; mon joueur porte « vise X ».
  Un joueur gardé porte « protégé par X » (l'ordre de garde du corps se donne toujours dans Réglages › Ordres).
- Toucher le médaillon : la fenêtre « Le plan de jeu » = `planDeJeu` (les orbites, inchangées).
- Toucher un de mes titulaires : sa fiche. Toucher un remplaçant le prend, toucher ensuite un titulaire les échange (`mcToucher`/`mcEchanger`).
  Glisser un rond sur un autre fait la même chose (le glisser de la mini-composition, étendu aux ronds : `MC_PRISE`).
- « Toute la compo » : la composition de dernière minute (`miniCompo` : terrain, banc, réserve, absents, « Écran Équipe »).
- « Réglages » : à la pause (`blocPause`), marquage, arbitre, ordres aux joueurs, prime de match, consignes permanentes (`etapeReglages`, sortie telle quelle de
  l'ancien écran), « Tout régler comme le coach », et la note « Bientôt : … » de la saison découverte.
- Le nom de l'adversaire : « Avant le match » (affiche et « Observer », viseur, rapport du stratège, rapport d'éclaireur, plan de la semaine dernière,
  sac de bonus, avis de recherche, taverne).

Les fenêtres s'ouvrent avec l'action `etape` d'avant (`plan`, `compo`, `ordres`, plus `pre`) et `mAff` ; elles se ferment par ×, le voile, Échap, le geste
« retour », ou en quittant l'onglet.

### Où est passé chaque élément de l'ancien écran du match

| Ancien écran | Sur le terrain |
|---|---|
| Ligne du courrier (`ligneCourrier`) | Ligne mince en tête, seulement s'il y a quelque chose à dire ; sinon l'enveloppe de l'en-tête (un toucher) |
| Présentation d'une nouveauté ou d'une notion (`blocNouveau`, `blocNotion`) | Au-dessus du terrain, comme avant (passager) |
| Mission du premier jour, philosophie du club, offres de sponsors | Ligne dorée « À voir avant le match » au-dessus du terrain, détail en fenêtre (un toucher) |
| Alertes du vestiaire (`alertesVestiaire` : prêt d'urgence, etc.) | Au-dessus du terrain, comme avant (passager) |
| Bandeau « Match amical » | « amical » dans la tête du terrain ; le bandeau complet dans « Avant le match » |
| Affiche (club, rang, domicile) | Tête du terrain |
| Détail de l'affiche, « Observer », « Dans votre viseur », rapport du stratège | « Avant le match » (un toucher sur le nom) |
| Rapport d'éclaireur, murmure, « Votre plan, la semaine dernière » | « Avant le match » |
| Sac de bonus | « Avant le match » |
| Avis de recherche | « Avant le match » |
| Étape Composition (alertes, mini-composition) | Titulaires et banc sur l'écran ; « Toute la compo » pour le reste ; alerte « Il manque … » + « Compléter comme le coach » sous le banc |
| Étape Plan de jeu (orbites, phrase, collectif, « tout sur les plans ») | Médaillon → fenêtre « Le plan de jeu » ; le verdict contre leur plan reste sur le terrain |
| « À la pause » (dans l'étape Plan) | Réglages |
| Étape Consigne | Sur l'écran ; la phrase et le conseil derrière « ? » |
| Étape Réglages avancés (marquage, arbitre, ordres, prime, consignes permanentes) | Réglages ; viser et marquer aussi depuis un adversaire |
| « Tout régler comme le coach » | Réglages |
| « Bientôt : … » (saison découverte) | Réglages |
| Taverne (paris) | « Avant le match » |
| « Vos chances » | Sur l'écran (barre), détail au toucher |
| « Jouer » / en ligue l'heure et la validation | Barre du bas, à droite de « Réglages » |
| Coupe, revanche, rancunes, défi d'honneur (les « nouvelles ») | Dans le courrier, comme avant (l'ancien écran ne les montrait déjà plus) |
| Intersaison | Inchangée (pas de terrain : l'écran de fin de saison) |

### Cas où l'ancien écran reste

- Premier match guidé du débutant (`S.guide`, gestes 1 à 3) et visite guidée (`tuto`) : leurs cadres dorés visent les étapes de l'ancien écran.
  Conséquence : le tout premier match d'un débutant se joue sur l'ancien écran, le deuxième sur le terrain.
- Pas de match à venir, intersaison : pas de terrain (rien de changé).

### Ce qui s'écarte de la maquette, et pourquoi

- Six adversaires sur une rangée (la maquette en montre trois) : ce sont les vrais titulaires probables.
- « joue souvent le … » n'apparaît qu'AVEC un stratège (ou si vous avez noté votre propre pronostic : « selon vous »). Sans stratège, le jeu ne donne
  aujourd'hui que des indices, pas le plan le plus probable (c'est ce que le stratège apporte) : la tête dit « plan inconnu, sans stratège » et le verdict
  « leur plan reste flou ». À trancher par Juju (voir plus bas).
- Sous un adversaire : son poste en trois lettres (COG, COU, PAS, PIL), remplacé par les têtes de mort s'il est noté. La maquette montrait un nom.
- La petite fiche d'un adversaire est une fenêtre (sous le terrain, elle aurait fait défiler l'écran).
- Le banc a un cinquième bouton, « Toute la compo ».
- La consigne a un « ? » à droite (le texte de la consigne ne tient pas sur l'écran).
- En ligue, « Jouer » est remplacé par l'heure du coup d'envoi et le bouton de validation, comme avant.
- Une ligne mince du courrier peut apparaître au-dessus du terrain (la maquette n'en a pas) : le terrain rétrécit d'autant.

### Hauteurs mesurées (390 × 844, `test_terrain_ecran.py`)

Le terrain prend la place qui reste (`trAjuster`, entre 336 et 500 px) : la page fait 844 px tant que le reste tient.

| Situation | Page | Terrain |
|---|---|---|
| Solo normal (10 joueurs) | 844 px, aucun défilement | 431 px |
| Solo, effectif de 14 (banc de 4) | 844 px | 395 px |
| Solo, équipe incomplète (ligne d'alerte sous le banc) | 844 px | plus petit d'une ligne |
| Solo, tout premier jour (ligne dorée « À voir avant le match » + ligne du courrier) | 844 px | plus petit de deux lignes |
| Ligue en saison (étape mercato, sans bouton de validation) | 844 px | 352 à 397 px selon la ligne du courrier |
| Ligue en saison avec validation (« Mercato et équipe prêts », comme la vraie ligue), ligne du courrier présente | 844 px | 338 px |
| Ligue, pire cas : validation + ligne du courrier + équipe incomplète | **878 px (34 px de défilement)** | 336 px (le minimum) |
| Ligue à l'intersaison | pas de terrain : l'écran de fin de saison d'avant (3 000 à 6 000 px, inchangé) | — |
| Avant (ancien écran, même ligue de test) | 1 416 px | — |

Quand une présentation de Barnabus (une nouveauté, une notion) ou une alerte du vestiaire s'affiche au-dessus du terrain, l'écran défile de la hauteur
de ce bloc (passager : il disparaît une fois lu).
Captures : `labo10/terrain/` (solo_1 à solo_14, ligue_1 à ligue_6, `theme_*` et `ligue_theme_*` pour les 4 thèmes, `avant_*` pour l'ancien écran).

## B. Les ateliers (Effectif › Entraînement)

Un habillage du programme de la semaine : mêmes données (`g.entrMode`, `g.entrProg`, `g.entrProt`, `p.entr`), mêmes actions (`entrProg`, `entrProt`,
`entrProtNon`, `entrMode`), mêmes ordres de ligue.

- Quatre ateliers en grille : La salle (Force), La piste (Vitesse), Les cibles (Adresse), Le pré (Spécialité). Dessous : La taverne (Repos), puis
  Travail spécifique (le protégé, bordure dorée, « Changer »).
- Chaque joueur est rangé là où il travaille VRAIMENT cette semaine (`p.entr`), par poste (« Les cogneurs », « Le passeur »…).
- Déplacer un poste entier : toucher le groupe puis l'atelier (`atGroupe`, `atDepot`), ou le glisser. Les deux appellent `entrProg`.
  Quand un groupe est pris, l'atelier que Barnabus conseille pour ce poste s'allume (« conseillé par Barnabus », `conseilPoste`).
- Le chiffre sur un portrait : le gain attendu cette semaine, calculé par `attenteEntr` du moteur avec les mêmes facteurs que `entrainer`
  (préparateur, terrain d'entraînement, adjoint, bonus du protégé), sans la part de hasard. En solo : « +2 », « +3 ». En ligue, où l'on progresse plus
  lentement : « +0,5 » (une demi-chance de gagner un point). « max » quand la note est au plafond. Non comptés : le parrainage d'un ancien (tirage) et
  tout ce qui est caché.
- La taverne dit pourquoi : « X est fatigué : il récupère » (forme sous 55), « Y est aux soins », ou le poste entier envoyé au repos.
- En bas : « Barnabus range tout » (mode `conseil`) et, selon le cas, « Comme la semaine passée » (reprend le programme gardé), « Faire mon programme »
  (première fois) ou « Tout au repos » (quand le programme est en place). Petit lien « Régler joueur par joueur » (l'écran d'avant, d'où l'on revient).
- Les sous-onglets Joueurs / Entraînement / Recruter ne changent pas. « Jouer » reste dans la barre du bas.
- En ligue, la barre du bas des ateliers est la version courte (heure du coup d'envoi, validation), comme sur le match ; avant, c'était un grand panneau
  en fin de page.
- La visite guidée (`tuto`) garde la liste d'avant.

### Ce qui s'écarte de la maquette, et pourquoi

- « Comme la semaine passée » n'apparaît que lorsqu'il y a un programme à reprendre (le programme se garde tout seul d'une semaine à l'autre) ;
  quand il est en place, le second bouton devient « Tout au repos », qui sinon aurait disparu.
- Le choix du protégé et de ce qu'il travaille se fait dans une fenêtre (« Changer » / « Choisir »).
- Un joueur dont la note est au plafond dans le travail de son poste part travailler ailleurs (règle d'avant, `entrValide`) : il apparaît dans l'autre
  atelier, en pointillé, avec « Force au maximum ».
- En mode « Barnabus range tout », un même poste peut être réparti sur deux ateliers (Barnabus choisit joueur par joueur).

### Hauteurs mesurées (390 × 844, `test_ateliers_ecran.py`)

| Situation | Page |
|---|---|
| Solo, 10 joueurs, à l'arrivée (« Barnabus range tout ») | 844 px, aucun défilement |
| Solo, 10 joueurs, programme + protégé | 844 px |
| Solo, 10 joueurs, programme + un fatigué + un blessé + un poste au repos + un protégé (avec l'alerte « points à régler » dans la barre du bas) | 844 px |
| Solo, 14 joueurs, programme (avec ou sans protégé) | 844 px |
| Solo, 14 joueurs, les quatre postes dans le même atelier | 846 px (2 px) |
| Solo, 14 joueurs, programme + un fatigué + un blessé + un poste au repos + un protégé + alerte dans la barre du bas | **899 px (55 px de défilement)** |
| Ligue (7 à 8 joueurs dans la ligue de test), à l'arrivée, avec programme, après rechargement | 844 px |
| Avant (ancien programme en lignes, ligue de test) | 954 px |

Les ateliers prennent la place qui reste (`atAjuster`). Au-delà de 5 portraits dans un atelier, les portraits rétrécissent (30 → 25 px).
Non mesuré : une ligue avec 14 joueurs par club (la ligue de test n'en a que 7 ou 8).
Captures : `labo10/ateliers/` (solo_10_*, solo_14_*, ligue_*, `theme_*`, `avant_*`).

## Tests

Deux tests neufs, dans `tous_les_tests.sh` :

- `python3 multijoueur/test_terrain_ecran.py [captures]` : 73 ou 74 vérifications selon la ligue tirée (solo, effectif de 14, 4 thèmes, premier match guidé,
  interrupteur levé, ligue en saison avec envoi des ordres au serveur, ligue à l'intersaison). Réussi.
- `python3 multijoueur/test_ateliers_ecran.py [captures]` : 91 vérifications (solo 10 et 14, interrupteur levé, ligue avec envoi au serveur). Réussi.

Tests adaptés (sans les affaiblir) :

- `test_simplification.py`, `test_styles.py`, `test_plateau_disques.py` : ils testent l'écran en étapes, ils le rallument (`MATCH_TERRAIN=false`).
- `test_programme_ecran.py` : il teste le programme en lignes, il le rallume (`ENTR_ATELIERS=false`).
- `test_plateau.py` : suit le terrain (le plan dans la fenêtre du médaillon, « À la pause » dans Réglages).
- `test_ecrans.py` : le début du parcours de ligue passe par le terrain (consigne sur l'écran, plan par le médaillon).
- `test_cadres_tuto.py` : « la page défile après le didacticiel » accepte une page qui tient dans l'écran.
- `test_stabilite.py` : part de l'écran nu avant l'appui « mangé » (les étapes sont des fenêtres).

Résultats (25/12, fichier de ligue du 21/12) :

| Test | Résultat |
|---|---|
| `node multijoueur/test_decoupage.js` | réussi (15 fichiers) |
| `python3 multijoueur/test_solo.py . --strict --themes stade,fer` | réussi (et les 4 thèmes dans la suite) |
| `python3 multijoueur/test_ecrans.py` | réussi |
| `python3 multijoueur/test_simplification.py` | réussi (ancien écran rallumé) |
| `python3 multijoueur/test_plateau.py` | réussi |
| `python3 multijoueur/test_programme_ecran.py` | réussi (ancien écran rallumé) |
| `python3 multijoueur/test_bienvenue.py` | réussi |
| `python3 multijoueur/test_cadres_tuto.py` | **échec**, relancé deux fois : « visite étape 12 (.e-liste) : cadre décalé ». Sur `labo-10` sans ce lot il échoue aussi (étapes 9 et 12) |
| `MATCHS=1 node multijoueur/test_non_regression.js . /home/claude/wood-bowl` | identique sur 6 parties de 3 saisons |
| `node multijoueur/test_ligue.js` | réussi |
| `node multijoueur/test_serveur.js` | réussi |
| `node multijoueur/test_bascule.js <ligue du 21/12>` | réussi |
| `LONGS=1 bash multijoueur/tous_les_tests.sh <ligue du 21/12>` | 62 réussis, 3 en échec : `cadres_tuto` (ci-dessus), `stabilite`, `liens` |
| `test_stabilite.py` | échec dans la suite (le test appuyait sur un bouton caché par une fenêtre du terrain restée ouverte) ; test corrigé, relancé seul : réussi |
| `test_liens.py` | **échec** : « solo · GAZETTE : pageG 5 « Votre club » a l'air cliquable mais ne fait rien ». Même échec sur `labo-10` sans ce lot (`--solo`). La partie ligue passe |

Après la suite complète, trois retouches (mention « revanche » dans « Avant le match », `test_stabilite.py`, mesures) ; relancés ensuite :
`test_stabilite`, `test_terrain_ecran`, `test_ateliers_ecran` (réussis). `test_liens` n'a pas été relancé après ces retouches.

## Ce qui n'a pas été vérifié

- Sur un vrai téléphone : le glisser est testé à la souris dans Chromium, pas au doigt.
- La vraie ligue « HEIN?! » À L'ÉCRAN : seule la ligue de test (3 amis) est passée par le navigateur ; le fichier du 21/12 n'est passé que par `test_bascule` (Node).
- Une ligue avec 14 joueurs par club dans les ateliers.
- Le verdict avec une variante au centre ou en face (« Les Ombres battent… ») : écrit, pas vu à l'écran.
- Le contrat des Ombres avec un ordre de viser (la phrase d'avertissement) : écrit, pas vu à l'écran.
- `test_liens` ne visite pas à dessein les fenêtres du terrain ; `test_stabilite` ne secoue pas leurs volets (ceux de « À la pause » le sont par `test_plateau`).
- Les lecteurs d'écran : les ateliers sont des zones `role="button"` sans gestion du clavier.

## À trancher par Juju

1. Sans stratège, faut-il quand même écrire « joue souvent le … » et le verdict du plan ? Aujourd'hui c'est ce que le stratège apporte ;
   la maquette le montrait d'office. J'ai gardé la règle du jeu.
2. Le premier match guidé du débutant reste sur l'ancien écran. Faut-il refaire les trois gestes du guide (et la visite guidée) sur le terrain ?
3. La ligne mince du courrier au-dessus du terrain : la garder, ou ne laisser que l'enveloppe de l'en-tête (comme la maquette) ?
4. Sous un adversaire : le poste en trois lettres, ou son prénom ?
5. Entraînement : « Jouer » est resté dans la barre du bas (la maquette ne le montre pas). Le garder ?
6. Le chiffre des ateliers en ligue (« +0,5 ») : assez clair, ou préférer des mots (« lent », « bon ») ?
7. « Comme la semaine passée » : proposé seulement quand on a quitté son programme (il se garde tout seul). Convient-il ?
8. L'artefact du Labo est limité à 512 fichiers : `jeu-terrain.js` en ajoute un (à mettre dans la liste publiée, en retirant autre chose si besoin).
