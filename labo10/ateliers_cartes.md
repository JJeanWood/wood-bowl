# Les ateliers en cartes (26/12, Juju, maquette n° 109) — LABO SEULEMENT, branche `ateliers-cartes`

Juju : « j'aime bien cette disposition, mais on n'a pas les stats de chaque joueur, donc on ne sait pas quelle stat on veut lui faire augmenter. »
Il a choisi la maquette n° 109 « Les cartes, un joueur pris » (`labo10/ateliers3/109.png`, au repos `107.png`). Si elle ne lui plaît pas, il essaiera la 106.

Branche `ateliers-cartes`, partie de `labo-10` (4f3e0b5). Rien de fusionné, rien dans l'artefact, rien dans l'appli.

## Ce qui change à l'écran

- Les quatre ateliers sont quatre **bandes** sur toute la largeur, l'une sous l'autre : La salle (Force), La piste (Vitesse), Les cibles (Adresse), L'atelier (Spécialité).
  Une bande vide reste basse (44 px, de quoi la toucher), une bande occupée prend la place. Puis La taverne, l'encart « Entraînement spécifique » et les deux boutons.
- Chaque joueur est une **carte** : portrait avec l'anneau de forme (65 / 55), prénom, ses **quatre notes** en grille 2 × 2, toujours dans le même ordre
  (Force, Vitesse / Adresse, Spécialité), chacune de la couleur de son atelier. La note qu'il travaille est en **pastille pleine**. Le gain attendu (`atGain`,
  « max » au plafond) est dans le coin en haut à droite. Les notes sont celles du joueur, arrondies comme sur les jetons d'avant (`Math.round(p.f)`…).
- À la taverne : les quatre notes sans pastille pleine, et « forme 48 +30 » (la forme et la récupération d'`apercuEntr`, comme avant). Blessé : « soins », il ne sort pas.
- Un joueur **pris** (touché, ou pendant le glisser) : sa carte s'entoure d'or, les autres pâlissent, et chaque bande dit en jaune dans son titre
  « Kettla ici : 38, +2 » (sa note dans cet atelier, et ce qu'elle y gagnerait cette semaine : `atGain` pour cet atelier, sans tirage, sans rien changer),
  avec « · conseillé » là où Barnabus la mettrait (`entrConseille` : la taverne si elle est fatiguée). La taverne dit « Kettla ici : forme 71, puis 86 au match ».
  Toucher une bande l'y envoie ; retoucher le joueur ouvre sa fiche.
- Gestes, données, modes, protégé, ordres de ligue : inchangés (mêmes actions `atJ`, `atDepot`, `atPose`, même `atMettre` / `atFiger`). Aucune règle ne change.

## Un écran, sans défiler : les crans de taille

L'écran laisse 580 px aux ateliers (530 quand la barre du bas porte une alerte, moins encore en ligue). La carte de la maquette fait 97 px de haut : elle ne tient
que si deux ou trois bandes sont occupées. `atAjusterCartes` part donc de la maquette et serre TOUTES les cartes d'un cran tant que la page déborde :

| Cran | Carte | Quand |
|---|---|---|
| 0 | celle de la maquette (64 × 97 px, portrait 34) | deux bandes occupées (mesuré : 10 joueurs dans deux ateliers) |
| 1 | la même en plus petit (62 × 74 px, portrait 26) | 10 joueurs rangés dans trois ateliers, taverne vide |
| 2 | portrait à gauche des notes, prénom au-dessus (68 à 82 × 49 px) | le cas courant dès qu'il y a du monde à la taverne, ou quatre ateliers occupés |
| 3 | les cartes du cran 2 sur UNE rangée par bande, qui défile de côté ; la bande le dit (« 6 joueurs : faites défiler › ») | barre du bas haute + cinq lieux occupés + plus de cinq joueurs dans une bande |
| serré | en plus : la phrase d'aide passe à sa version courte, l'encart ne garde que son titre | dernier recours |

Toutes les cartes font au moins 44 × 44 px à tous les crans. La place qui reste va aux bandes occupées.

## Hauteurs mesurées (390 × 844)

| Situation | Page | Cran |
|---|---|---|
| Solo, 10 joueurs, Barnabus range tout | 844 px | 1 |
| Solo, 10 joueurs, un joueur pris | 844 px | 1 |
| Solo, 10 joueurs, blessé + alerte | 844 px | 2 |
| Solo, 10 joueurs, tous à la taverne | 844 px | 1 |
| Solo, 10 joueurs dans deux ateliers | 844 px | 0 |
| Solo, 14 joueurs, répartis par Barnabus | 844 px | 2 |
| Solo, 14 joueurs, tous dans le même atelier | 844 px | 2 (trois rangées de cinq, rien ne défile) |
| Solo, 14 joueurs, tous à la taverne | 844 px | 2 |
| Solo, 14 joueurs, fatigué + blessé + un au repos + protégé + alerte | 844 px | 3, serré |
| Solo, 14 joueurs, pire cas (alerte, cinq lieux, encart, six dans une bande) | 844 px | 3 |
| Le même sur un écran de 812 px de haut | 812 px | 3, serré |
| Ligue de test (6 à 7 joueurs), à l'arrivée et après rechargement | 844 px | 2 |
| Ligue, 10 joueurs (ajoutés sur l'appareil pour la mesure) : rangés / tous à la piste / cinq lieux / cinq lieux + alerte | 844 px | 2 / 1 / 2 / 3 serré |
| Ligue, 14 joueurs : rangés / tous à la piste / cinq lieux / cinq lieux + alerte | 844 px | 2 / 2 / 2 / 3 serré |

## Comment c'est fait

- `jeu-terrain.js` : interrupteur `ATELIERS_CARTES=true` en tête du bloc des ateliers (à `false` : les jetons du 25/12, intacts, vérifié par le test) ; deux
  aiguillages d'une ligne (`ongletAteliers`, `atAjuster`) ; tout le reste dans un bloc ajouté en fin de fichier, « LES ATELIERS EN CARTES » : `atIci` (les étiquettes),
  `atCarte`, `ongletAteliersCartes`, `atAjusterCartes`, et deux petits écouteurs qui posent / retirent les étiquettes pendant un glisser (l'écran n'est pas redessiné).
- `style.css` : bloc du même nom en fin de fichier, tout sous `.ateliers.cartes` ou `.at-k` (les styles des jetons ne sont pas touchés).
- `jeu-rendu.js` : le texte de l'étape « Les ateliers » de la visite guidée parle de cartes quand l'interrupteur est allumé (la cible `.ateliers` ne change pas).
- Les classes d'avant sont gardées (`.ateliers`, `.at-grille`, `.at[data-k]`, `.at-repos`, `.at-spec`, `.at-j[data-id]`, `.at-bas`, `.at-aide`) : le glisser, les actions,
  le guide et `test_ecrans` n'ont pas eu à changer.

## Tests (26/12, un à la fois)

- `test_ateliers_ecran.py` adapté : **154 vérifications réussies, 0 en échec** (vrais clics, glisser à la souris, doigt simulé, solo 10 et 14, programme hérité,
  ligue avec ordres reçus par le faux serveur et rechargement, quatre thèmes, `ATELIERS_CARTES=false`, `ENTR_ATELIERS=false`). Ajouts : les quatre notes de chaque
  carte, leur ordre et leurs couleurs ; la pastille pleine ; le gain dans le coin ; joueur pris → cinq étiquettes exactes, « conseillé » une seule fois ;
  `S` identique au caractère près tant qu'on n'a pas déposé ; bandes vides basses ; cartes d'au moins 44 px ; le dernier cran et l'écran de 812 px.
- `test_guide_terrain.py` 119 réussies ; `test_cadres_tuto.py` OK ; `test_ecrans.py` tout bon ; `test_solo.py . --strict --themes stade,fer` tout bon ;
  `test_programme_ecran.py` OK ; `test_programme.js` OK ; `test_decoupage.js` OK ; `MATCHS=1 test_non_regression . /home/claude/wt-guide` identique.

Captures : `labo10/ateliers3/` (`solo_10_au_repos`, `solo_10_joueur_pris`, `solo_14`, `solo_14_meme_atelier`, `protege_blesse_max`, `ligue`, `ligue_joueur_pris`,
`ligue_14`) et toutes celles du test dans `labo10/ateliers3/ecran/` (dont `theme_*`, `doigt_*`, `solo_14_10_rangee_qui_defile`, `ligue_14_10_alerte`).

## Ce qui n'a pas été vérifié

- Sur un vrai téléphone (le doigt est simulé dans Chromium). Au cran 3, faire défiler une rangée du doigt en partant d'une carte n'est pas testé.
- La vraie ligue « HEIN?! » à l'écran ; une ligue dont le serveur a vraiment 10 à 14 joueurs par club (ils sont ajoutés sur l'appareil pour la mesure).
- La suite complète, `test_liens`, `test_stabilite`, `test_terrain_ecran`, `test_fleches_ecran` (pas touchés par ce lot, non relancés).

## À trancher par Juju

1. La carte de la maquette (portrait au-dessus) n'apparaît que lorsqu'il y a de la place ; le plus souvent c'est la carte serrée (portrait à gauche des notes).
   Pour revoir plus souvent la grande : réduire l'encart « Entraînement spécifique » à une ligne, ou le sortir de cet écran.
2. À la taverne, la carte dit « forme 48 +30 » sous le prénom (au cran serré : « 48 +30 » dans le coin, sans le mot).
3. « conseillé » suit le conseil pour CE joueur (taverne s'il est sous 55 de forme), pas le conseil par poste.
4. La phrase du haut, quand Barnabus a tout rangé : « Touchez un joueur pour voir ce qu'il gagnerait ailleurs. »
5. Les prénoms longs sont coupés sur la carte serrée (« GROS-BIDON », 8 à 9 lettres au plus).
