# Simplification (25/12, Juju : « le jeu est devenu trop compliqué »)

Branche `simplification` (partie de `labo-10` à 7361360), un commit par étape. **Labo seulement : rien n'est dans l'appli, ni dans `labo-10`, ni dans l'artefact.**
Critère : une règle reste visible si le joueur prend une décision grâce à elle ou la voit agir.
Mesures et captures 390 × 844 : `labo10/simplification/avant/` (code de `labo-10`) et `labo10/simplification/apres/`, script `labo10/simplification/mesure.py` (solo de l'audit J7 ; ligue de test de 3 amis en saison puis à l'intersaison ; vraie ligue « HEIN?! » du 21/12 rechargée dans le faux serveur, à l'intersaison, vue des Érudits).

## Étape 1 — les évolutions des plans EN PAUSE
- `EVOLUTIONS_EN_PAUSE=true` en tête de `moteur.js` (à côté de `TROISQ_EN_PAUSE`) ; `SPE_K.on = !EVOLUTIONS_EN_PAUSE`. Le code est conservé.
- Effet : plus aucun style en match (`speDe` vide), plus de carte « Choisissez son évolution » sur le plateau, plus de ligne au courrier (ni les anciens messages « prêt à évoluer » d'une sauvegarde), plus de stage tactique (`specialiser` refuse : « en pause »), plus de nouveauté « évolutions » (`NVX` : 6 nouveautés au lieu de 7), plus de sous-ligne ni de mention au répertoire, au « Pourquoi ? », au tableau noir, au lexique, à l'aide de la jauge ; l'ordinateur, le pilote et l'intendant ne choisissent plus rien.
- Les choix déjà enregistrés (`T.strat.spe`) restent dans la sauvegarde, inertes. La maîtrise par stratégie (`xpPlan`) continue d'être tenue mais ne s'affiche plus nulle part : une seule jauge, celle de la famille.
- Texte des paliers (`PALIER_OUVRE`) : Rodée n'annonce plus rien, Parfaite dit seulement « Un contre vous fera moins mal ».
- Tests : `test_specialisations`, `test_styles.py`, `mesure_specialisations.js` lèvent l'interrupteur (`multijoueur/lever_pauses.js` / `.py`) ; `test_nouveautes.py` adapté (6 nouveautés) ; `test_en_pause` vérifie la pause.

## Étape 2 — la connaissance du plan par joueur EN PAUSE
- `CONNAISSANCE_EN_PAUSE=true` ; `PM_K.on = !CONNAISSANCE_EN_PAUSE` : `p.pm` ne compte plus (plus de +4 de note effective pour les joueurs clés), ne bouge plus, ne s'affiche plus (« Connaît bien : … » retiré de la fiche). Capitaine, automatismes, joueurs clés et maîtrise de famille : inchangés.
- **Équilibre, mesuré avec et sans** (`labo10/simplification/equilibre/`) :

| Mesure | Avec la connaissance | Sans (étape 2) |
|---|---|---|
| Équipe parfaitement rodée contre la même équipe neuve, sans contre (`mesure_rodage.js`, 200 matchs par case) | 48,8 → 56,5 (**+7,7**) | 49,1 → 56,8 (**+7,7**) |
| La même, en contrant | +12,0 | +11,2 |
| Recrue de +5 dans l'équipe rodée | +0,0 | +0,1 |
| Force propre de la Lecture (`mesure_plans.js`, vraie ligue du 21/12) | 51 | 51 |
| Forces propres des 8 plans | 49 à 53 | 47 à 53 (Chaos 49 → 47, dans le bruit de ±2) |
| Liens pleins de la roue | 53 à 63 | 53 à 62, aucun à l'envers |
| Joker Chaos > Mur | 49 | 47 (150 matchs par côté : **48 dans les deux cas**) |

- Lecture : inchangée (51). Aucun lien plein ne s'inverse. Le plafond commun (`RODAGE_K`) absorbe l'effet : une équipe parfaitement rodée vaut toujours ≈ +7,7 points sans contre.
- **Signalé, non recalibré** : le demi-lien joker « Chaos bat le Mur » est légèrement à l'envers (48), **avant comme après** l'étape 2 (il l'était déjà dans `labo-10`). Proposition si Juju veut le corriger : retirer ce demi-lien du graphe plutôt que gonfler le Chaos. Rien n'a été touché.
- Les évolutions n'entrent pas dans ces mesures (aucun club n'en avait) : l'étape 1 ne change l'équilibre que pour un club qui en aurait choisi une. Dans la vraie ligue, personne n'en a encore.

## Étape 3 — « Le collectif », un seul indicateur
- `collectifDe(T,k,adv)` (moteur.js) : le facteur « rodage » du match recalculé avant le coup d'envoi (maîtrise hors contre × joueurs clés × automatismes, borné par `RODAGE_K`), rendu en 4 mots sans chiffre : fragile / en construction / solide / bien huilé (`COLLECTIF_NOMS`, seuils `COLLECTIF_SEUILS`). Aucun tirage, aucun effet sur le match.
- `collectifHTML(k)` (jeu-plan.js) : « Le collectif : solide ? » ; le détail (palier de maîtrise, joueurs clés, titulaires liés) seulement au toucher.
- Au toucher d'un plan : « Mur défensif bat … · craint … · Le collectif : solide » (avant : « maîtrise : Rodée · vos exécutants : solides · évolution : … »). Sur la fiche d'un plan : pareil. La jauge de maîtrise de famille reste sous le disque.
- Lexique : « Joueurs clés », « Le collectif », « Automatismes » → une seule entrée « Le collectif ». La nouveauté « Les automatismes » s'appelle « Le collectif ». Le « Pourquoi ? » avait déjà un seul facteur « Le collectif » ; son détail ne parle plus de ce que les joueurs « connaissent ».
- Le capitaine reste à part. Les phrases de Barnabus et de la gazette sur les automatismes restent (on les voit agir).

## Étape 4 — l'avant-match en trois gestes
- Écran du match : **Composition, Plan de jeu, Consigne**, puis une quatrième étape fermée, **« Réglages avancés »** : ordres (marquage, arbitre, ordres aux joueurs), prime de match (sortie de la Consigne), consignes permanentes (sorties du Plan ; ligue). Son contenu n'est calculé que lorsqu'elle est ouverte.
- **« À la pause »** : une ligne repliée dans l'étape Plan (`blocPause`, jeu-plan.js), fermée tant qu'on n'y a rien mis, avec les trois choix (si on mène / à égalité / si on est mené) en listes ; elles proposent tous les plans jouables ce soir, variantes ouvertes comprises.
- Vérifié à l'écran en ligue : la pause, la prime et les consignes permanentes partent au serveur avec les ordres.

## Étape 5 — le plan en orbites (maquette n° 40 « L'essentiel », choisie par Juju le 25/12)
La roue et la main de disques sont remplacées par l'écran de la maquette 40. Interrupteur en tête de `jeu-plateau.js` : `PLATEAU_ORBITES=true` ; à `false`, l'ancien plateau revient tel quel (il garde son test : `test_plateau_disques.py`).
Captures (390 × 844, vrais touchers) : `labo10/simplification/plateau_orbites/` — `01` plan de base (Mur), `02` après un toucher (Pressing), `03` Équilibré au centre, `04` volet de la famille neutre, `05` volet des variantes du Mur, `06` une variante au centre, `07` mi-temps dépliée, `08_theme_*` les 4 thèmes du Labo et Noël, `09` en ligue. Script : `capture.py`.

Ce qui est fait, comme sur la maquette :
- cadre nuit (dégradé radial #1b2f3a → #070f14, coins arrondis), rien d'autre dedans que les deux cercles et six médaillons ;
- au centre le plan du coup d'envoi (emblème `img/embl/<plan>.webp`, anneau doré, halo de sa couleur, nom dessous) ; sur le cercle vert les plans qu'il bat (anneau vert) ; sur le cercle rouge pointillé, en haut, ceux qui le battent (anneau rouge) ; en bas, estompé à anneau gris, l'Équilibré ; l'Équilibré au centre : les cinq autres autour, tous gris ;
- toucher un médaillon le choisit : il passe au centre et tout se réorganise (glissement de 0,38 s si « Animations » est activé, son « enclenche » et vibration existants) ;
- sous le cadre : une phrase en noms de plans, puis la barre « Jouer » existante. Ni légende, ni flèches, ni disques, ni glisser.

Ce que la maquette ne montrait pas, et où c'est logé :
- **Variantes** : toucher le médaillon CENTRAL ouvre sous le cadre le volet de sa famille (« La famille du Mur ») : le plan de base, les variantes jouables ce soir (touchables), les autres grisées avec la seule condition qui manque (« 0 sur 2 nains », « s'ouvre au palier Maîtrisée du Mur ») ; les toucher ouvre l'explication existante. Une variante choisie reste au centre avec son emblème ; le plan de base de la famille se retrouve dans le volet. Lecture et Chaos sont dans le volet de l'Équilibré. Repère sous le centre : « 4 variantes › ».
- **Maîtrise** : une seule jauge fine sous le nom du plan central, sans chiffre.
- **Mi-temps** : la ligne repliée « À la pause » de l'étape 4, sous le cadre.
- **Un seul lien** : « tout sur les plans › » (le guide « qui bat qui », qui reçoit en tête un lien vers l'album). « Le collectif » (étape 3) est sur la même petite ligne.
- **Adversaire** : rien dans le cadre (l'éclaireur reste au-dessus des étapes). Le dessin est séparé en trois fonctions pour pouvoir ajouter une couche plus tard (le rayon de la maquette 36, non codé) : `orbitesDonnees` (qui est où, sans HTML), `orbitesCadre` (le dessin : le `<svg>` où irait le rayon), `orbitesPlan` (cadre + volet + phrase + lien) ; `orbitesApres` fait glisser.
- Logique inchangée : plans permis (`tacDispo`), liens (`liensDe`), variantes ouvertes (`varianteOuverte`, `preuveSig`), préréglage par famille (`setPreset`), consignes permanentes, envoi des ordres en ligue (action générique → `sauver` → `LigueSolo`). Nouvelle action `orbite`.
- Guide et visite guidée : leurs cadres dorés visent `.orbites`, leurs textes parlent des deux cercles.

**Ce qui diffère de la maquette, et pourquoi** :
1. Le cadre est moins haut (356 × 480 au lieu de 356 × 560, soit 340 × 458 px à l'écran) et les médaillons un peu plus petits (118 et 57 px au lieu de 124 et 60) : l'écran vit dans l'étape « Plan de jeu », sous l'en-tête et au-dessus de la barre « Jouer » ; ainsi cadre et phrase tiennent dans un écran.
2. Pas de titre « Plan de jeu / Votre plan » ni de bouton « Jouer : Mur défensif » : l'en-tête de l'étape et la barre « Jouer » du jeu font déjà ce travail.
3. La phrase dit aussi les demi-liens, parce qu'ils existent dans le moteur : « Le Mur bat le Jeu au sol et la Contre. Il craint le Jeu aérien, le Pressing et le Chaos. » Pour l'Équilibré : « L'Équilibré bat le Chaos et la Lecture. Aucun plan ne le bat. » (la maquette disait « ne bat aucun plan », ce qui est faux dans le jeu).
4. Lecture ou Chaos au centre : leurs VRAIS liens sont montrés (le Chaos bat le Mur, craint le Jeu au sol et l'Équilibré), pas « ceux de leur famille » : sinon l'écran mentirait. Pour les variantes des cinq couleurs, les liens sont bien ceux de la famille.
5. Une variante au centre : une seule phrase sans pronom (« Le Verrou bat … et craint … », « Les Ombres battent … »), pour ne pas se tromper de genre.
6. Toucher un médaillon du tour choisit le plan DE BASE de cette famille, pas la dernière variante jouée (on voit au centre ce qu'on a touché).
7. Un nom long au centre passe sur deux lignes (« Septième / Homme ») pour ne pas mordre sur les médaillons voisins.
8. Ajoutés sous le nom du centre, comme demandé : la jauge et le repère « N variantes › ».

Limites connues : le guide « qui bat qui » dessine encore l'ancienne roue statique et parle de couleurs ; la barre « Jouer » écrit « un plan inconnu » pour une variante jamais jouée (c'était déjà le cas) ; le glissement des médaillons est vérifié « lancé » par le test (5 glissements), **je ne l'ai pas vu bouger** (les captures sont des images fixes).

## Étape 6 — les arrivées de joueurs en trois portes
Inventaire avant (Effectif › Recruter) : en ligue, trois onglets « Enchères » (ou « Grand mercato ») / « Offres privées » / « Échanges », avec dedans « Mercato ouvert », « Vendre un joueur », « Les petites annonces » ; la draft des espoirs seulement dans l'intersaison (onglet Match) ; la foire de la relève dans les offres privées. En solo : « Vendre un joueur », « Agents libres », le lien « Mission du chineur », « Bourse aux échanges » à l'intersaison.

Après, **trois portes, les mêmes en solo et en ligue** :
- **Le mercato** : marché commun / grand mercato / agents libres, « Vendre un de mes joueurs », et (ligue) « Échanges entre amis » (une ligne avec pastille ; l'ancien onglet s'ouvre depuis là, avec « ‹ Le mercato » pour revenir) ; en solo la bourse aux échanges de l'intersaison.
- **Le chineur** : en ligue les offres privées (titre « Le chineur : vos offres privées »), foire de la relève et petites annonces comprises ; en solo la mission du chineur.
- **Les espoirs** : la porte dit où en est la draft (rang, nombre de vœux) et y mène (« Faire ma liste de vœux › » → l'étape de l'intersaison, ouverte et amenée à l'écran) ; hors intersaison, une phrase dit quand elle a lieu. La draft elle-même n'existe qu'à un endroit (l'étape de l'intersaison).
- Rien n'est retiré du moteur ; `LG.mercOng` garde ses valeurs (`ench`, `prive`, `ech`) + `esp`.
- **Vérifié à l'écran, en ligue à l'intersaison, depuis Effectif › Recruter** (`test_simplification.py`, vrais clics) : vendre = 2 touchers (bouton, joueur → fiche ouverte sur « Mettre en vente ») ; échanger = 1 ; offres privées = 1 ; vœux des espoirs = 2 (porte, bouton → la draft à l'écran ; un vœu touché arrive au serveur, la porte le relit par `vueClub`).

## Étape 7 — moins à lire
- Écran du match : une étape fermée tient en **une ligne** ; la ligne de résumé n'apparaît que si elle apprend quelque chose (titulaire manquant ou fatigué, contre annoncé, conseil différent, réglage actif). « Sans stratège… » n'est plus répété sous le plan. Le lieu du match est écrit une fois (« Prochain match · à domicile (+5 %) »).
- Club › Le club : le stade en deux lignes par installation (« Ensuite : … » et le remboursement ; l'effet actuel et le nom du niveau suivant derrière « ? ») ; le répertoire en une ligne par famille, titre raccourci.
- Draft des espoirs : l'explication en une ligne, le reste derrière « ? ».
- Aucune action retirée (les éléments touchables en moins sont ceux des évolutions).

## Chiffres avant → après (mots visibles · éléments touchables · hauteur en écrans)

| Écran (solo, partie de l'audit, déterministe) | Mots | Touchables | Écrans |
|---|---|---|---|
| Match, étapes repliées | 132 → **109** (−17 %) | 21 → 21 | 1,4 → 1,3 |
| Match, étape Plan ouverte (plan en orbites) | 232 → **153** (−34 %) | 54 → **30** | 2,2 → 2,0 |
| La même, plan touché (avant : un disque en main ; après : le volet de la famille ouvert) | 248 → 188 | 54 → 35 | 2,2 → 2,4 |
| L'écran du plan seul (après : cadre + volet ouvert + phrase) | 74 → 69 | 24 → 13 | 0,4 → 1,0 |
| Courrier | 102 → 91 | 7 → 6 | 1,0 → 1,0 |
| Club › Le club | 204 → **149** (−27 %) | 25 → 22 | 2,0 → 1,8 |
| Club › Caisse / Encadrement | 99 / 109, inchangés | | |
| Effectif, fiche d'un joueur, Ligue | inchangés (133, 155, 97 à 180) | | |
| Recruter | 114 → 117 | 22 → 24 (les trois portes) | 1,2 → 1,3 |

| Écran (vraie ligue du 21/12, intersaison, Érudits) | Mots | Écrans |
|---|---|---|
| Club › Le club | 295 → **178** (−40 %) | 2,3 → 1,8 |
| Recruter › Le mercato | 308 → 317 | 2,6 → 2,7 |
| Recruter › Le chineur (offres privées) | 304 → 308 | 2,3 → 2,3 |
| Recruter › Les espoirs (nouveau) | 64 | 1 |
| Match à l'intersaison | 474 → 430 | 3,3 → 3,2 |

Ligue de test (3 amis) : match replié 227 → 191, plan ouvert 323 → 238 (touchables 57 → 33). **Attention** : cette ligue de test n'est pas jouée à l'identique d'un passage à l'autre (les matchs et les nouvelles diffèrent), ses chiffres ont quelques dizaines de mots de bruit ; seuls le solo et la vraie ligue se comparent au mot près. Tous les chiffres : `avant/mesures.json`, `apres/mesures.json`.

**Cible indicative de −30 % : atteinte sur le club dans la vraie ligue (−40 % ; −27 % en solo) et sur le match avec l'étape Plan ouverte (−34 %) ; pas sur le match replié (−17 %).**

## Ce qui change les matchs
- `MATCHS=1 node multijoueur/test_non_regression.js . <labo-10>` : **étape 1** identique dans ce test (il coupait déjà les styles) ; avec `SPE=1` (l'ordinateur d'avant choisit ses styles) les 6 parties diffèrent, comme attendu. **Étape 2** : les 6 parties diffèrent (voulu).
- **Étapes 3 à 7** : comparées à une copie de l'étape 2 (commit 3519a11), identiques sur 6 parties de 3 saisons (matchs, joueurs, clubs, textes écartés). Sans écarter les textes : seule la phrase de détail du « collectif » diffère (étape 3).

## Ce qui reste discutable (à trancher par Juju)
1. Les quatre mots du collectif (fragile / en construction / solide / bien huilé) et leurs seuils.
2. La pause en listes déroulantes (ligne repliée sous le cadre) : sobre, mais ce n'est plus le même geste que le reste de l'écran (toucher un médaillon).
3. La porte « Les espoirs » toujours visible, vide dix mois sur douze : on peut ne la montrer qu'à l'intersaison (mais alors deux portes en saison).
4. La barre « Jouer » répète « Pressing · normal · 6/6 », maintenant visible juste au-dessus : gardée comme dernier contrôle avant de jouer ; l'enlever gagnerait encore quelques mots.
5. Le demi-lien « Chaos bat le Mur » à l'envers (48), déjà là avant.
6. `xpPlan` continue de s'accumuler en silence (prêt si les évolutions reviennent) ; `p.pm` est figé.
7. Le guide « qui bat qui » montre encore l'ancienne roue et parle de couleurs : à redessiner dans l'esprit des orbites si Juju garde cet écran.
8. L'écran du match à l'intersaison reste long (3,3 écrans dans la vraie ligue quand l'étape de la draft est ouverte) : il n'a reçu que le raccourci de la draft.

## Ce qui n'a PAS été vérifié
- Rien n'a été essayé sur un vrai téléphone ni dans l'artefact du Labo (non republié, comme demandé).
- Étape 7 : Effectif, fiche du joueur, Ligue, Caisse, Encadrement n'ont pas été allégés (seulement mesurés).
- Le glissement des médaillons n'a pas été vu en mouvement (le test compte 5 glissements lancés, aucun quand « Animations » est coupé) ; le son et la vibration n'ont pas été entendus ni sentis.
- Le plan en orbites n'a été vu que dans un navigateur de bureau en 390 × 844 : ni vrai doigt, ni petit écran (360 px), ni tablette.
- La vraie ligue n'a été vue qu'à l'intersaison et que depuis un club (les Érudits) ; ses écrans de saison n'ont pas été vus avec ces changements.
- Le guide pas à pas et la visite guidée du solo n'ont pas été rejoués à la main ; seuls les tests automatiques (`test_bienvenue`, `test_cadres_tuto`, `test_solo`) les couvrent.
- L'équilibre n'a pas été remesuré sur une saison entière (rang des clubs en S2) après l'étape 2 : seulement les mesures de plans et de collectif ci-dessus.

## Tests (dernier passage, code final)
- `LONGS=1 bash multijoueur/tous_les_tests.sh <ligue du 21/12>` lancé juste après le plan en orbites : 54 réussis, 5 en échec, repris un par un :
  - `ecrans` : il cherchait encore la roue (`roueC`) → adapté aux orbites, relancé seul : tout est bon ;
  - `simplification` : la ligue de test, tirée au hasard, n'avait aucun joueur vendable (club à 6 joueurs) → le test le dit et passe ce 2e toucher (couvert par `test_vente_ecran`) ; relancé : bon. `test_vente_ecran` a échoué une fois pour la même raison au premier passage de la suite, puis réussi 3 fois ;
  - `cadres_tuto` et `reserve_blesse` : capricieux (réussi / échoué d'un lancement à l'autre). `cadres_tuto` échoue aussi 1 fois sur 3 sur `labo-10` intact (« cadre décalé après défilement ») : pas lié à ce lot. `reserve_blesse` : 1 échec (erreur du script de test, joueur introuvable) puis 2 réussites ; non comparé à `labo-10` ;
  - `stabilite` : plantait sur `labo-10` aussi, depuis le 23/12 (la carte « Bienvenue », rouverte par le guide, couvrait l'écran) → `stab_commun.toutFermer` la referme. Relancé : **solo sans aucun cas** (plan en orbites compris) ; **ligue : 8 cas, tous le même** : le joueur proposé par « Emprunter X (6 po) » (équipe incomplète) change à chaque rafraîchissement du serveur. Ce bloc n'a pas été touché ici ; sur `labo-10` le même test est passé, mais dans une ligue tirée au hasard où le cas ne s'est peut-être pas présenté : **origine non établie, à regarder**.
- `test_liens` (premier passage, avant les orbites) : solo bon ; ligue : « page 6 de la gazette ne fait rien », déjà noté comme passager le 21/12. Dernier passage, code final (plan en orbites) : **tout est bon, 763 éléments touchés, solo et ligue**.
- `node multijoueur/test_bascule.js <ligue du 21/12>` : bon (dans la suite et seul). `test_solo --strict` sur les 4 thèmes : bon (dans la suite).
- `MATCHS=1 test_non_regression` contre la copie de l'étape 2 : identique (code final).
- Nouveaux tests : `test_simplification.py`, `test_plateau.py` (orbites, solo et ligue), `test_plateau_disques.py` (ancien dessin derrière son interrupteur), vérifications des deux pauses dans `test_en_pause.js`.
