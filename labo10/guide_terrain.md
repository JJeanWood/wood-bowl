# Le guide sur le terrain, et les ateliers joueur par joueur (25-26/12, Juju) — LABO SEULEMENT

Branche `guide-terrain` (partie de `labo-10`, 3d5950c, puis fusion de `labo-10` e392cb6). Rien dans l'appli, rien dans l'artefact du Labo, rien de fusionné.
Captures : `labo10/guide_terrain/` (les gestes du premier match, les étapes refaites de la visite) et `labo10/ateliers2/` (les ateliers).

## A. Le premier match guidé, sur le terrain

Décision de Juju (25/12, 23h23) : « Le premier match guidé doit être fait avec les nouveaux écrans. »
`terrainActif()` ne met plus de côté ni `S.guide` ni la visite (`tuto`) : un club neuf joue son premier match sur le terrain.

Quatre gestes, dans l'ordre d'un match (`GUIDE` dans jeu-rendu.js). Le joueur fait lui-même chaque geste ; « Passer » enlève le guide.

| Geste | Cadre doré sur | Texte de Barnabus | Ce qui fait avancer |
|---|---|---|---|
| 1 | les six titulaires et le banc (`.tr-terrain .tr-moi, .tr-banc .tr-br` : un seul cadre autour de tous) | « **Geste 1 sur 4 : votre équipe.** Vos six titulaires sont sur votre moitié du terrain, et vos remplaçants attendent sur le banc, juste dessous. Touchez un titulaire pour voir sa carte. » | toucher un titulaire (sa carte s'ouvre ; refermée, on est au geste 2) |
| 2 | le médaillon du plan (`.tr-plan`) | « **Geste 2 sur 4 : le plan de jeu.** Le médaillon au milieu du terrain, c'est le plan que votre équipe va suivre. Touchez-le pour voir les autres plans. » | toucher le médaillon : la fenêtre s'ouvre, le guide continue dedans |
| 2, dans la fenêtre | les orbites et la phrase du bas (`.tr-fen-plan .orbites, .tr-fen-plan .orb-phrase`), bulle tout en haut pour laisser la croix libre | « Votre plan est au centre. Chaque plan a ses forces et ses faiblesses : la phrase du bas dit lesquels il bat et lesquels il craint. Touchez-en un autre si vous voulez, puis fermez avec la croix. » | refermer la fenêtre (croix ou voile), qu'on ait changé de plan ou non |
| 3 | les trois boutons de la consigne (`.tr-cons .seg`) | « **Geste 3 sur 4 : la consigne.** C'est la manière de jouer ce match. Prudente, votre équipe prend moins de coups. Brutale, elle fait plus mal, mais l'arbitre sort ses cartons. Touchez celle que vous voulez. » | toucher une consigne (même celle déjà choisie) |
| 4 | « Jouer » (`.barre-jouer .jouer-p`) | « **Geste 4 sur 4 : le coup d'envoi.** Tout est prêt. Touchez « Jouer » pour lancer le match. » | « Jouer » |
| puis, dans la gazette | la page (`.gazette`), bulle en bas | « Voici la page « Pourquoi ? » : je vous y explique ce qui a fait la différence dans ce match. Le reste du journal se feuillette. » | « Compris » |

Le guide ne parle ni des têtes de mort, ni de viser, ni de marquer, ni du plan d'en face (sans stratège le débutant ne le voit pas), ni de couleurs.
Les cadres se repèrent sur les classes stables du terrain (titulaires, banc, médaillon, consigne, « Jouer »), pas sur ce que la branche `fleches` pourrait déplacer.

Comment c'est fait :

- `S.guide = {e, v:2, pl}` : `e` de 0 à 3 pour les gestes, 4 pour la gazette (`GUIDE_FIN`). `guideAJour` reprend au même geste une sauvegarde prise au milieu de l'ancien guide (trois gestes).
- `guideGeste` (appelé par `noterGeste`, désormais AVANT son retour anticipé : un geste déjà « appris » sur l'appareil ne faisait pas avancer le guide, défaut d'avant) et `guideSuivre` (la fenêtre du plan ouverte puis refermée).
- Un geste fait en avance est suivi : la consigne touchée au geste 1 mène à « Jouer » ; « Jouer » touché à tout moment mène à la gazette.
- Une autre fenêtre ouverte pendant le guide (composition, réglages, fiche, courrier, chances) : le guide se tait, puis reprend au même geste.
- `guideRect` : un cadre autour de plusieurs cibles ; la bulle se met du côté où il y a le plus de place.
- L'écran d'avant (`MATCH_TERRAIN=false`) garde ses trois gestes (`GUIDE_AV`).

## B. La visite guidée

`tutoListe()` applique aux étapes un habillage « terrain » (`tr`) ou « ateliers » (`at`) quand les interrupteurs sont allumés.

| Étape | Avant | Maintenant |
|---|---|---|
| Le tableau noir | « les deux autres boutons font taire la fanfare ou les bruitages » (faux depuis longtemps) | l'enveloppe = le courrier, « ? » = les règles, la roue dentée = les réglages |
| L'affiche de la semaine | `.m-affiche` | la tête du terrain (`.tr-tete`), texte refait (« touchez le nom pour tout savoir avant le match ») |
| Ma boule de cristal | `.vos-chances` | la barre du terrain (`.tr-ch`) |
| Ce qu'on crie au vestiaire | l'étape Consigne | les trois boutons du terrain |
| Le plan de jeu, Les bottes secrètes | la roue de l'ancien écran | la visite OUVRE la fenêtre du plan (`tutoFen`) et encadre les orbites ; elle la referme en changeant d'étape ou en partant |
| Pressé ? Laissez faire le vieux (`.feuille`, absent du terrain) | « Prêt pour le match ? » | « Les réglages, et le vieux » : le bouton « Réglages » et « Tout régler comme le coach » |
| La forme, le piège n° 1 (`.e-liste`) | la liste d'entraînement en lignes | « Les ateliers » : un jeton par joueur, les quatre ateliers, la taverne, « Barnabus range tout » |
| Les coups bas | « Dans Ordres aux joueurs… » | « Touchez un adversaire sur le terrain… », protéger dans « Réglages » |
| La caisse | sous-onglet `finances` qui n'existe plus : la visite montrait « Le club » sans cadre (défaut d'avant) | sous-onglet `caisse`, cadre sur la caisse |
| Votre semaine, en cinq gestes | « Ordres », « essayez les meilleurs leviers » | « Match : le plan et la consigne », « touchez Vos chances » |

Le cadre de la visite colle à sa cible pendant un défilement (`tutoPlacer(suivre)` coupe la glissade d'un quart de seconde du cadre : c'était la cause de
« visite étape 12 : cadre décalé » et de l'étape 9 capricieuse dans `test_cadres_tuto`, le cadre était mesuré en retard de 3 à 4 px).

## C. Textes corrigés ailleurs

- Bienvenue (`introCartes`) : relue, rien à changer (elle ne décrit aucun écran).
- `NOTIONS.notes` : « Au cas par cas » → « glissez un joueur vers un atelier ». `NOTIONS.prime` : « Réglages avancés » → « bouton Réglages ».
- `NVX.maitrise` : « sous chaque disque » → « sous votre plan, au centre du plan de jeu ». `NVX.automatismes` : « au toucher d'un plan » → « au pied du plan de jeu ».
- `DEC_PALIERS` (les ordres) : « Ordres avancés » → « touchez un adversaire sur le terrain… le reste dans Réglages ».
- `DEC_L` et `APPRENDRE` (entraînement) : « Conseillé », « Au cas par cas » → « Barnabus range tout », « glissez un joueur vers un atelier ».
- Guide « Comment se gagne un match » : « le bouton Comprendre et améliorer mes chances » → « la barre Vos chances ».
- Guide « Plans de jeu : qui bat qui » : l'ancienne roue est remplacée par le dessin des orbites de VOTRE plan (`orbitesGuide`, rien n'y est touchable) et sa phrase.
  Les cartes par couleur dessous n'ont pas été refaites (elles parlent encore en couleurs, et leur mise en page déborde un peu à droite : défaut d'avant).

## D. Les ateliers, joueur par joueur (maquette `entrainement_v2`, Juju 25/12 23h28)

Ce que Juju a dit : « C'est marqué "le cogneur" pour un joueur qui est tout seul… Chaque joueur peut être déplacé comme on veut dans l'un des 4 endroits…
Il faut juste un petit encart entraînement spécifique. »

- Plus de groupes par poste. Chaque joueur est un jeton (`atJeton`) : portrait dont l'anneau donne la forme (65 / 55, comme sur le terrain), prénom, puis la
  note qu'il travaille et le gain attendu (« 64 +2 », « 71 max » ; en ligue « 59 +0,6 »).
- Il se déplace seul : glisser (le jeton suit le doigt, les lieux s'allument, retour à sa place si on lâche ailleurs), ou toucher le joueur puis le lieu.
  **Toucher une seconde fois le joueur pris ouvre sa fiche** (c'est le geste retenu ; pas de petit « i »).
- La taverne : « Pas de progrès, mais de la forme pour samedi. » Sous le prénom : la forme et ce qu'il va récupérer (« 48 +30 », `apercuEntr` du moteur, sans tirage).
  Un blessé y est avec « soins » ; il ne peut pas en sortir : au toucher ou au glisser, le jeu dit pourquoi (« … est aux soins encore 2 matchs »).
- L'encart « Entraînement spécifique » (bordure dorée) : un seul joueur, le protégé (`g.entrProt`). Glisser un joueur dessus en fait le protégé, son travail est
  l'atelier où il était ; « Changer » ouvre la fenêtre (son travail, un autre joueur, « Personne »). Pris dans l'encart puis envoyé dans un atelier : il rejoint les autres.
- En bas : « Barnabus range tout » (mode `conseil`) et « Tout le monde au repos » (mode `repos`, une journée).
- Au plafond : le joueur reste où on l'a mis et affiche « max ». En ligue, où le serveur l'envoie alors ailleurs (règle d'avant), c'est écrit sous son nom (« → Force »).
- Plus de lien « Régler joueur par joueur » : c'est cet écran. L'ancien écran en lignes et le programme par poste restent derrière `ENTR_ATELIERS=false`.

### La transition (mode `conseil` ou `prog` → réglage par joueur)

- L'écran montre toujours où chacun travaillera VRAIMENT (`atPlace`) : en `conseil`, ce que Barnabus décidera au début de la journée (`entrConseille`) ;
  en `prog` (sauvegarde ou ligue d'avant), ce que fait le programme (fatigué à la taverne, note au plafond redirigée) ; en `libre`, `p.entr`.
- Au premier déplacement (`atMettre` → `atFiger`) : chaque joueur reçoit dans `p.entr` la place que l'écran lui montrait, puis `g.entrMode='libre'`.
  Personne ne bouge sauf le joueur déplacé. `g.entrProg` reste dans la sauvegarde, sans effet. La phrase du haut devient
  « Vous réglez l'entraînement vous-même. Barnabus range tout : il reprend la main. »
- Solo : rien d'autre. Ligue : les ordres partent comme avant à chaque changement, avec `entrMode:'libre'`, `entr:{id: lieu}` pour chacun et `entrProt` ;
  le serveur les applique (`appliquerOrdres`), et un rechargement rend le même écran.

### Le protégé hors du programme (seul changement du moteur)

`entrSelonMode` enlevait le protégé hors du mode `prog`. Nouveau `entrProteger(S,T)` (moteur.js), appelé à la fin de `entrSelonMode` et par `appliquerOrdres` :
le protégé vaut en `conseil` et en `libre` (`p.protege`, `p.entr` = son travail) ; en `repos` il se repose avec les autres sans être oublié.
Sans `g.entrProt`, rien ne change : `MATCHS=1 test_non_regression` identique. Conséquence à connaître : une sauvegarde du Labo qui avait gardé un protégé
en revenant à « Barnabus décide » le retrouve actif.

### Les deux points demandés

- **848 px en ligue** : je n'ai pas isolé la cause exacte sur l'ancien écran (il a été refait avant). Sur le nouveau, la grille des ateliers prend la place qui
  reste (`atAjuster`), les jetons de 4 à 6 par atelier rétrécissent seulement si la page déborde (classe `serre`), et une marge d'un pixel absorbe les hauteurs
  arrondies (j'ai eu 845 px en solo avant de la mettre). Mesuré : 844 px en ligue à chaque passage du test.
- **La taverne du premier jour** : le texte mentait. Sur un club neuf (`graine(11)`, nains), les huit joueurs ont 72 à 90 de forme ; ils étaient à la taverne
  parce que `p.entr` vaut « repos » à la création et que le mode `conseil` ne le recalcule qu'au début de la journée (`entrSelonMode` dans `jouerJournee`) : au
  premier match ils travaillent tous (vérifié en Node : f f f v v t v v). L'écran lit maintenant ce que Barnabus fera (`atPlace`), et la taverne n'invente plus de raison.

### Hauteurs mesurées (390 × 844)

| Situation | Page |
|---|---|
| Solo, 10 joueurs, Barnabus range tout | 844 px |
| Solo, 10 joueurs, un blessé, alerte dans la barre du bas | 844 px |
| Solo, 10 joueurs, tous à la taverne | 844 px |
| Solo, 14 joueurs, répartis par Barnabus | 844 px |
| Solo, 14 joueurs, tous dans le même atelier (petits jetons, 5 par rangée) | 844 px |
| Solo, 14 joueurs, tous à la taverne | 844 px |
| Solo, 14 joueurs, réglage par joueur + fatigué + blessé + un au repos + protégé + alerte | 844 px |
| Ligue de test (6 à 7 joueurs), à l'arrivée et après rechargement | 844 px |

Avec plus de 8 joueurs dans un même atelier, les jetons font 32 px de large (sous les 44 px habituels) : c'est le prix pour tout voir sans défiler.

## Tests

- Nouveau : `multijoueur/test_guide_terrain.py` (119 vérifications, dans `tous_les_tests.sh`).
- Réécrit : `multijoueur/test_ateliers_ecran.py` (105 vérifications : vrais clics et glissers, solo 10 et 14, programme hérité, ligue avec ordres reçus par le
  faux serveur, rechargement, journée jouée par le serveur, ancien écran).
- Adaptés : `test_cadres_tuto.py` (les quatre gestes sur le terrain, défilement dans un écran bas et changements de taille), `test_bienvenue.py`
  (« Geste 1 sur 4 », sur le terrain), `test_terrain_ecran.py` (le guide se joue sur le terrain), `test_programme.js` (le protégé hors programme).

Dernière passe (26/12, une suite à la fois), tout réussi : `test_decoupage`, `MATCHS=1 test_non_regression . /home/claude/wood-bowl` (identique), `test_programme.js`,
`test_ligue.js`, `test_serveur.js`, `test_solo.py . --strict --themes stade,fer`, `test_ecrans.py`, `test_terrain_ecran.py`, `test_ateliers_ecran.py`,
`test_guide_terrain.py`, `test_bienvenue.py`, `test_cadres_tuto.py`, `test_nouveautes.py`, `test_programme_ecran.py`, `test_plateau.py`, `test_simplification.py`, `test_stabilite.py`.
`test_ateliers_ecran.py` a échoué 2 fois sur 9 avant correction du TEST : il soignait tous les joueurs sur l'appareil seulement, et au rechargement un joueur
vraiment blessé chez le serveur revenait à la taverne (« soins »), ce qui est juste ; le test en tient compte (5 passages réussis ensuite, dont un avec ce cas).
Non lancés : `LONGS=1 tous_les_tests.sh` en entier, `test_liens.py`, `test_bascule.js`.

## Ce qui n'a pas été vérifié

- Sur un vrai téléphone : les glissers sont testés à la souris dans Chromium, pas au doigt.
- La vraie ligue « HEIN?! » à l'écran (seule la ligue de test passe par le navigateur).
- Une ligue avec 14 joueurs par club dans les ateliers.
- Le premier match guidé avec le direct du match désactivé ou « Animations réduites ».
- La cohabitation avec la branche `fleches` (terrain du match), pas encore fusionnée.

## À trancher par Juju

1. Geste 1 : il faut toucher un titulaire (sa carte s'ouvre) pour avancer. Convient-il, ou préférer un simple bouton « Suite » ?
2. Toucher deux fois un joueur des ateliers ouvre sa fiche. Convient-il ?
3. Le protégé reste en place quand « Barnabus range tout » : voulu ainsi (l'encart ne dépend plus du mode). À confirmer.
4. En réglage par joueur, un joueur fatigué ne va pas se reposer tout seul (son anneau passe à l'orange puis au rouge). Convient-il ?
5. Les cartes par couleur du guide « qui bat qui » : les refaire en noms de plans ?
6. Quelques clubs de l'ordinateur alignent cinq passeurs (vu sur le terrain : c'est leur vraie composition, tirée par le moteur). À regarder ?
