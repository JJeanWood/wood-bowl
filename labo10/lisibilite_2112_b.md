# Lisibilité, lot B (21/12, décisions de Juju de 15h59)

Branche `labo-lisible2` (partie de `labo-10` à ccb4424), un commit par point, poussée sur `labo-10` et `maj-inter-saison-1-2`.
En parallèle, un autre lot (courrier « l'essentiel d'abord », vocabulaire de la maîtrise, nouveautés une par match, styles à un seul endroit, lexique, automatismes, Sang-froid) : ces zones n'ont pas été touchées ici.
Captures 390 × 844 avant/après : `labo10/lisibilite_2112/b/avant/`, `labo10/lisibilite_2112/b/apres/` (solo : plateau, disque touché, chances, intersaison), `labo10/lisibilite_2112/b/ligue_avant/`, `labo10/lisibilite_2112/b/ligue_apres/` (draft 1er et 2e tour, match en ligue, fenêtre de la foire, onglet Ligue › Commissaire).
Scripts de mesure : `labo10/lisibilite_2112/b/mesure_b.py` (solo), `mesure_ligue_b.py` (rejoue le test des écrans d'une copie du jeu et mesure chaque capture), `labo10/mesure_gazette_strat.js` (gazette).

**Matchs strictement inchangés** : `test_non_regression` identique sur 6 parties de 3 saisons pour tous les points d'interface ; pour la gazette (le texte est dans la sauvegarde), `labo10/lisibilite_2112/b/nonreg_matchs.js` compare tout sauf le texte : matchs, scores, notes, caisses identiques.

## A. Le plateau et la roue des plans

- **Un disque « +N » par famille** au lieu des disques gris répétés (21 disques gris → 6 disques « +4 »). Le toucher déplie les variantes de CETTE famille, chacune avec **seulement la condition qui manque encore** (« s'ouvre au palier Maîtrisée du Mur », vocabulaire de l'autre lot, ou « 1 sur 2 mastodontes » quand la maîtrise est déjà là). Les paquets n'apparaissent qu'une fois la nouveauté « variantes » ouverte (lot des nouveautés une par match). Retoucher le replie.
- **Plus de doublon « sans stratège »** : la ligne « Eux : inconnu (sans stratège) » disparaît (le résumé de l'étape le dit déjà).
- **Des noms, pas des couleurs** : « Pressing bat le Jeu aérien et le Mur · craint la Contre et le Jeu au sol » sous la roue, et la même chose (en noms courts) au toucher d'un disque. Les demi-bonus des jokers sont fondus dans la liste.
- **La roue lisible d'un coup d'œil** : les noms sous les ronds passent de 9,5 à 12,5 px (gras) ; plus d'anneaux, de couronnes ni d'étoiles de maîtrise sur la roue ; les flèches restent celles du disque choisi, tenu ou survolé.
- **Une seule jauge de maîtrise, sans chiffre** : celle sous chaque disque. La barre « BROUILLON » sous la roue et le « maîtrise 86/100 » au toucher sont retirés. L'explication de la jauge passe dans un « ? » au bout des pastilles de couleur.
- **Moins de texte autour** : l'aide « Glissez un disque… » tient en une ligne courte, la ligne « La jauge sous chaque disque : votre maîtrise » disparaît, l'album passe en petit lien à côté de « qui bat qui ? ».
- Le geste est intact : glisser, son « clac », vibration, étincelles, toucher-toucher (`test_plateau` passe, avec un essai de plus sur le paquet des variantes).
- Au toucher, le style s'appelle désormais « évolution » (consigne du jour).

| Plateau (étape ② ouverte, solo, 3 couleurs maîtrisées) | Avant | Après |
|---|---|---|
| Hauteur de l'étape | 939 px (1,1 écran) | 768 px (0,9 écran) : roue, réceptacles et main tiennent dans un seul écran sans défiler |
| Mots dans le plateau | 215 | 78 |
| Éléments touchables dans le plateau | 45 | 31 |
| Disques gris | 21 | 0 (6 disques « +4 ») |
| Page entière (match, étape ② ouverte) | 582 mots, 68 touchables, 2,3 écrans | 479 mots, 61 touchables, 2,2 écrans |

Reste dans le plateau, hors de ce lot : la carte « Choisissez votre style » (zone « styles à un seul endroit » de l'autre lot).

## B. La barre de chances

- Le **% de victoire n'est plus dans le bouton « Jouer »** (solo) **ni dans l'encadré du coup d'envoi** (ligue) : il n'apparaît que dans la barre « Vos chances ».
- **Le détail des chances** (toucher la barre) : la barre, une ligne « score moyen · le ballon N fois sur 10 », et **les 3 réglages qui aident le plus** (seulement ceux qui gagnent 2 points ou plus) avec « Essayer ». Tout le reste (les autres réglages essayés, le rapport de forces, les blessés, la note sur le stratège) est replié sous « Tout le détail ».

| Détail des chances | Avant | Après |
|---|---|---|
| Solo | 1,6 écran, 227 mots | 0,7 écran (tient sans défiler), 183 mots |
| Ligue (page entière derrière la fenêtre comprise) | 2,5 écrans, 798 mots, 89 touchables | 2,3 écrans, 577 mots, 69 touchables |

## C. La draft

- **En lignes, comme le mercato** : une ligne par joueur (portrait, nom, poste · peuple · âge · **repère ~N po**, note au poste, mise ou « dès N po ») ; la carte complète et la mise s'ouvrent au toucher.
- « Votre club » pendant la draft : une ligne par joueur (salaire, « acheté N po »), plus de cartes complètes.
- La règle des enchères tient en une ligne (« Mises secrètes : le plus offrant paie la 2e offre + 1 po. Cette caisse est celle de toute la saison. »), le détail au « ? ».
- Le conseiller : les besoins par poste + un conseil en clair, les autres repliés.
- **Plus de filtre « Magiciens »** tant que `MAGES_EN_PAUSE` (c'était aussi fait de son côté dans `labo-10` : les deux versions ont été fusionnées). Recherche faite : aucun autre texte visible ne parle des mages tant qu'ils sont en pause (les mentions restantes ne s'affichent que pour un joueur Magicien, qui n'existe pas).

| Draft (ligue, 3 amis, 36 joueurs, 390 × 844) | Avant | Après |
|---|---|---|
| 1er tour | 12,6 écrans, 1 554 mots, 94 touchables | **4,7 écrans**, 737 mots, 51 touchables |
| 2e tour (votre club déplié) | 8,8 écrans, 1 157 mots, 41 touchables | **4,2 écrans**, 673 mots, 28 touchables |

L'objectif « environ 3 écrans » n'est pas tout à fait atteint au 1er tour (36 lignes de 70 px) : le filtre par poste ramène chaque liste à 1-2 écrans.

## D. L'intersaison

- **En étapes repliables, comme le match** : ① la loi de la saison (si le choix est ouvert), ② le bilan de la saison (montée/descente, jubilés, départs, poids des ans, bouton vers la gazette), ③ ça bouge au club (les arrivées et départs à décider), ④ la draft des espoirs, ⑤ contrats, échanges, sponsor, ⑥ **la philosophie du club, AVANT le bouton « Lancer la saison »**. Chaque étape fermée tient en une ligne + un résumé (« 1 réponse attendue », « pas encore de vœux », « sponsor à choisir »…) ; une seule ouverte d'office : la première qui attend une réponse (numéro doré).
- La philosophie n'est plus en dessous du bouton : on ne peut plus lancer la saison sans l'avoir vue.

| Intersaison (solo, écran du match) | Avant | Après |
|---|---|---|
| Hauteur | 3,9 écrans (3 324 px) | 1,4 écran (1 188 px) |
| Mots visibles | 576 | 565 à 804 selon la partie (la seule étape ouverte, ici la loi, plus les nouvelles de la ligue au-dessus) |
| Petites cibles | 2 | 1 |

## E. La ligue : une seule navigation, les chances une seule fois

- **Une seule navigation** : une fois la saison lancée, ouvrir une ligue mène **tout droit dans son club** (les 5 onglets du bas). Les anciens écrans de la « coquille » (Les matchs, Membres, Commissaire, Guide) sont dans l'onglet **Ligue** du club (c'était déjà le cas depuis le 19/12 ; ils n'existent plus en double). Le bouton du bandeau devient **« ‹ Mes ligues »** (retour à la liste des ligues) au lieu de « ‹ nom de la ligue ». La coquille ne sert plus qu'avant la saison (salle d'attente, draft).
- **Les chances écrites une seule fois** : l'encadré « Coup d'envoi » ne répète plus « 43 % de victoire » sous la barre « Vos chances ».
- `test_ecrans` : les anciens gestes « onglet de la coquille » sont joués dans l'onglet Ligue du club, avec trois vérifications neuves (« ‹ Mes ligues », retour à la liste, ouvrir la ligue mène au club et rejoue le match pas encore vu).

## F. La grande foire de la relève

Pas de gazette à l'ouverture de la saison : une **petite fenêtre** s'ouvre au moment où les offres de la foire apparaissent, **une fois par club concerné** (clé `wb-foire-vu-<ligue>-<club>-<saison>` sur l'appareil) :

> **La grande foire de la relève !**
> Les forains ont planté leurs tréteaux devant votre stade. Une fois, et une seule, les clubs distancés la saison dernière reçoivent des joueurs confirmés, aux postes où ils en ont besoin, à prix d'ami et notes garanties. **Vous avez N offres** dans vos offres privées, ouvertes jusqu'à la 3e journée. Après, les tentes se replient.
> [ Voir mes offres ] [ Plus tard ]

« Voir mes offres » ouvre le mercato sur l'onglet Offres privées. Vérifié dans `test_ecrans` (fenêtre, bouton, une seule fois). Capture : `ligue_apres/ecran_foire.png`.

## G. La gazette et les stratégies

Juju : une équipe qui joue toujours la même stratégie (le but de la maîtrise) ne doit pas relire les mêmes phrases.

**Mesure** (`labo10/mesure_gazette_strat.js`) : chaque ami joue le MÊME plan toute la saison (consignes permanentes : Mur, Jeu au sol, Pressing, Jeu aérien, Contre, Équilibré), et en solo le même plan à chaque match ; on compte les phrases qui parlent de stratégie (plan, tableau noir, craie, rodage, maîtrise, automatismes, évolution, variante, contre…) déjà lues par le même lecteur dans la saison (noms et nombres remplacés). 3 graines.

| Phrases de stratégie déjà lues dans la saison | Avant | Après |
|---|---|---|
| Ligue, gazette de chaque ami | **17,4 %** (dont « Pourquoi ? » 34 %) | **2,0 %** (1,7 % avant le rebase sur les lots 2-3 de l'autre agent) |
| Ligue, édition commune | 7,7 % | 0,6 % |
| Solo | 13,6 % | 0,3 % |
| Phrases cassées (accolade, « votre votre », undefined) | 2 tournures fautives (« Votre votre… », « leur leur plan ») | 0 |

Les mesures générales (`labo10/mesure_gazette.js`, plans variés) ne bougent pas : ami 1,1 %, commune 3,1 → 3,0 %, solo 0,9 → 0,8 %.
Détails : `labo10/mesure_gazette_strat_avant.txt`, `..._apres.txt`. Test : `multijoueur/test_gazette_strat.js` (< 5 % partout, aucune phrase cassée), ajouté à la suite.

**Ce qui a été ajouté (≈ 450 tournures, toutes avec la mémoire par lecteur)** :
- « Pourquoi ? » : le bilan du plan (`bilanPlan`) n'avait qu'UNE phrase par cas, relue à chaque match (« Le plan s'est retourné contre vous. » 133 fois, « L'éclaireur lit leur style… » 97 fois). Désormais des réserves (`BP_TXT`, 172 tournures, tirées par `gzTour`, sans hasard) : verdicts (a marché / bon plan mais mauvais match / retourné contre vous / contré mais gagnant / neutre…), conseils, et les lignes propres à chaque plan (contre éclair ou piège vide, jeu au sol avec ou sans but des coureurs, jeu aérien, pressing avec ou sans cartons, mur tenu ou cédé).
- Le duel des plans sans contre dans l'analyse (`GZ_PLAN.tacPs`/`tacGs`, +12).
- Le contre dans « Pourquoi, en une phrase » (`VP_DUEL_CL`, 20), le verdict du plan (`VP_TOTAL`, 32 → 64), le plan sans contre dans les comptes (`GZ_SANS_CONTRE`, 22).
- Tableau noir : **l'identité d'une équipe qui rejoue la même famille de plan** (nouveau paragraphe `tnIdentite`) : par famille (`TN_FIDELE`, 10 par plan de base), par degré de maîtrise (`TN_PALIER` : découvre / en cours / rodé / les yeux fermés), et pour les **variantes** (`TN_VARIANTE`, qui rappellent leur famille). Réserves élargies : duel (32 → 50), bilan du plan sur la saison (14 → 44), commentaires (10 → 20), rodage dans un contre (13 → 27), automatismes (7 → 16), **évolutions** (13 → 31, avec le mot « évolution »).
- Édition commune : la mi-temps d'un club de l'ordinateur (3 → 13).
- Règle inchangée et vérifiée : le plan d'un ami n'est jamais nommé (`planCache` ; les nouveaux paragraphes sont dans la gazette privée du club, sur SON plan).

## Tests

- `bash multijoueur/tous_les_tests.sh /mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json` : 42 réussis ; `test_plateau` a d'abord échoué après le rebase (les variantes n'apparaissent plus qu'après la nouveauté « variantes » de l'autre lot) : corrigé, il passe.
- `test_solo` (4 thèmes) et `test_ecrans` : OK.
- `node multijoueur/test_non_regression.js . <copie de ccb4424>` : identique pour les points A à F ; depuis la gazette, le texte change (attendu) et `labo10/lisibilite_2112/b/nonreg_matchs.js` (tout sauf le texte) est identique sur 6 parties de 3 saisons.
- `LONGS=1` : `test_stabilite` OK (46 volets en solo, 56 en ligue) ; `test_liens` OK (785 éléments touchés, chacun mène quelque part).
