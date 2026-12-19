# Wood Bowl : une ligue neuve sur 10 saisons (simulation du Labo, 19/12)

**Ce que j'ai simulé.** 16 ligues neuves avec le code actuel du Labo (branche `labo-10`), chacune avec une graine différente et jouée sur 10 saisons complètes : 8 clubs (6 « amis » + 2 clubs de l'ordinateur), comme la Ligue « HEIN?! ». Chaque ligue passe par la draft d'ouverture, le match amical, 14 journées, le grand mercato de mi-saison, la Semaine du Gourdin, l'intersaison (arrivées, loterie, draft des espoirs, mercato) et la saison suivante.
Les amis jouent au **pilote automatique** : plan, consigne, composition et entraînement conseillé. Un petit programme fait leur gestion « raisonnable » : enchères à la draft et aux mercatos, offres privées intéressantes, sponsor, staff, stade quand la caisse déborde, arrivées utiles, et ils promettent à un joueur qui veut partir.
Aucune erreur en 160 saisons. Les chiffres ci-dessous concernent **les joueurs des 6 amis, sans les légendes**. Les cadres sont ceux de la nouvelle échelle : fer 50, bronze 60, argent 70, or 80, mythril 90.

## Le tableau principal : le niveau des joueurs au fil des saisons

(moyenne des 16 ligues ; « meilleur joueur » = la moyenne des meilleurs joueurs de chaque ligue, avec entre parenthèses le meilleur toutes ligues confondues)

| Moment | Note moyenne (tout l'effectif) | Note moyenne des titulaires | % or | % mythril | Joueurs ≥ 90 par ligue | Meilleur joueur |
|---|---|---|---|---|---|---|
| Début saison 1 (après la draft) | 57,0 | 57,6 | 0 % | 0 % | 0 | 74 (79) |
| Fin saison 1 | 68,3 | 69,6 | 5 % | 0,1 % | 0,1 | 84 (90) |
| Fin saison 2 | 77,0 | 78,8 | 39 % | 2 % | 1 | 90 (95) |
| Fin saison 3 | 80,0 | 82,7 | 46 % | 12 % | 7 | 94 (95) |
| Fin saison 4 | 81,2 | 84,3 | 46 % | 19 % | 11 | 95 (96) |
| Fin saison 5 | 82,3 | 85,1 | 46 % | 21 % | 12 | 95 (97) |
| Fin saison 6 | 82,8 | 85,7 | 46 % | 24 % | 14 | 95 (96) |
| Fin saison 7 | 82,9 | 86,3 | 45 % | 26 % | 15 | 95 (97) |
| Fin saison 8 | 83,2 | 86,4 | 42 % | 30 % | 17 | 95 (97) |
| Fin saison 9 | 83,9 | 87,0 | 40 % | 33 % | 18 | 95 (96) |
| Fin saison 10 | 84,0 | 87,2 | 38 % | 34 % | 19 | 95 (97) |

**En une phrase :** la ligue progresse très vite pendant 3 saisons (+11, +9, +3 points de moyenne), puis presque plus (+0,5 par saison de la saison 5 à la saison 10). Les très hauts niveaux arrivent **dès la saison 3**, pas vers la saison 10. Ensuite, le mythril continue de grignoter (+2 à 3 points de pourcentage par saison) : un joueur sur trois est mythril à la fin de la saison 10.

Repères : avec l'ancienne mesure (étape 0, `mesure_cadres_mythril3.txt`), on obtenait 3 % de mythril en fin de saison 4. Ici, on en a **19 %**. Cette ancienne mesure ne faisait ni mercato, ni loterie des jeunes, ni arrivées d'intersaison : elle sous-estimait le rythme réel. D'ailleurs, sa partie « ligue » plante aujourd'hui (voir les problèmes).
Le début de chaque saison est 3 à 4 points plus bas que la fin de la précédente : retraites, déclin des plus de 28 ans, arrivée des jeunes. C'est normal et voulu.

## Les autres constats

**Progression des joueurs.** Les joueurs présents dès la draft gagnent +11 points la 1re saison, +19 au bout de 2 saisons et +23 au bout de 4. Ensuite ils plafonnent : ils ont atteint leurs plafonds. Un joueur sur trois touche son plafond en 3 à 4 saisons. Après la saison 4, l'évolution de la ligue ne vient presque plus que du renouvellement de l'effectif.

**D'où vient le mythril ?** En fin de saison 10 :
- **la loterie des jeunes**, avec 14 % des joueurs mais **38 % des mythril**. Ses jeunes de 18-19 ans arrivent au niveau médian de la ligue avec 20 à 45 points de marge, ce qui fait 93 de moyenne en fin de saison 10 ;
- les offres privées : 23 % des mythril ;
- les joueurs de la draft : 7 % ;
- les jeunes du pays et les curieux : 14 % ;
- le grand mercato et le mercato d'intersaison : 15 %.

La loterie est calée sur le niveau du moment (`noteMediane`), pas sur le niveau ancré : c'est la principale source de « power creep » qui reste.

**Écart entre clubs.** Il reste stable et sain :
- 7 à 8 points de note entre les titulaires du meilleur et du moins bon ami, quelle que soit la saison ;
- au classement, 17 points entre le 1er et le dernier en saison 1, 22 à 25 points ensuite ;
- en 10 saisons, 3,8 premiers différents et 4,3 champions de la Semaine du Gourdin différents par ligue ;
- le premier garde sa place la saison suivante 4 fois sur 10 ;
- **42 %** des amis de la seconde moitié remontent dans la première moitié la saison suivante : le rattrapage fonctionne.

Mais 4 ligues sur 16 ont un club qui finit premier 6 ou 7 fois sur 10 : une domination durable reste possible. Les 2 clubs de l'ordinateur suivent le niveau (51 au départ, 81-83 ensuite) mais finissent 6e de moyenne dès la saison 3. Ce sont eux, plus que les amis, qui occupent le bas du classement.

**Économie.** Pas de club ruiné : la caisse la plus basse jamais vue est de 44 po. La caisse moyenne des amis monte doucement : environ 104 po après la draft, 240 en fin de saison 1, 330 en saison 2, puis 310-370 jusqu'à la saison 10. Les plus riches finissent la saison entre 700 et 890 po et ne savent plus quoi en faire, car le marché est fermé hors grand mercato.
Prix stables : grand mercato 30-40 po, offres privées 37 → 47 po. La masse salariale passe de 38 à 57 po. Le marché ancré (`S.refMarche` : 57 au départ, +1,5 par saison) reste en dessous du niveau des amis : à partir de la saison 5, seuls les « pépites » et les offres privées les intéressent.

**Âge et renouvellement.** L'âge moyen passe de 23 ans (après la draft) à 26,5 ans (fin saison 10). Il y a environ 7 retraites et 3 morts par ligue et par saison, et 11 espoirs au vivier à chaque intersaison.
Les espoirs restent modestes : 73 de moyenne en saison 10, seulement 3 % des mythril.
Les légendes deviennent banales : 8 par ligue en saison 10, avec 85 de moyenne, alors que les titulaires sont à 87.

**Mécanismes du Labo vérifiés actifs :**
- cadres de dizaine en dizaine ;
- plafonds (aucun joueur normal au-dessus de 95 ; les 96-97 sont Krom et les légendes) ;
- réserve (effectif jusqu'à 13) ;
- grand mercato (1 par saison) ;
- marché ancré ;
- entraîneurs adjoints (3 amis par saison) ;
- loterie, jokers et draft des espoirs ;
- Krom à 6 pièces : 3 en jeu en fin de saison 1, 6 en saison 2. Krom se réveille dans 13 ligues sur 16, entre la saison 3 et la saison 10 (vers la saison 6 le plus souvent). Ensuite le cimetière se relève (25 morts-vivants par ligue) ;
- Cimetière : 30 morts par ligue en 10 saisons.

## Problèmes repérés (du plus grave au moins grave)

1. **Le rythme ne colle pas à l'objectif « des très hauts niveaux vers la saison 10 ».** L'or et le mythril arrivent en saison 2-3, puis la ligue plafonne : très peu d'évolution visible de la saison 5 à la 10. C'est aussi ce que disait un ami (« trop vite mythril »).
2. **Le mythril n'est plus « rarissime » et continue de monter** : 12 % en saison 3, 19 % en saison 4, 34 % en saison 10, sans se stabiliser. Il faudrait rééquilibrer à un moment, ce que Juju veut justement éviter. Cause principale : la loterie des jeunes, calée sur le niveau du moment avec une grosse marge.
3. **Les légendes perdent leur éclat** en fin de parcours (85 contre 87 pour les titulaires en saison 10). C'est une conséquence du point 2.
4. **Les clubs riches accumulent** (700-900 po) sans rien à acheter. Ce n'est pas grave, mais c'est à surveiller avec de vrais amis.
5. **Les clubs de l'ordinateur deviennent des souffre-douleur** à partir de la saison 3 (6e place en moyenne). Ce n'est pas grave : ils servent de plancher.
6. **Outil de mesure cassé :** la partie « ligue » de `labo10/mesure_cadres.js` plante avec le code actuel (erreur dans `renfortEteIA`). Le script utilise l'intersaison du solo (`passerIntersaison`) sur une ligue ; c'est donc le script qui est en cause, pas le jeu (aucune erreur dans mes 160 saisons).

**Limites de la simulation :**
- Les amis au pilote ne font pas de stages, de stages de cohésion, de ventes au mercato, d'échanges ou d'annonces.
- Leurs effectifs restent à 9-12 joueurs : la réserve de 4 est peu utilisée.
- Ils dépensent moins qu'un vrai joueur.
- Un vrai joueur attentif progressera un peu plus vite (entraînement ciblé, achats) : les problèmes 1 et 2 seraient donc plutôt plus marqués en vrai.

## Propositions de réglage (mesurées sur 8 ligues × 10 saisons, NON appliquées)

| Essai | Fin S1 | Fin S2 | Fin S3 | Fin S4 | Fin S5 | Fin S10 | Mythril S3 / S4 / S10 |
|---|---|---|---|---|---|---|---|
| Actuel | 68,5 | 77,1 | 79,9 | 81,1 | 82,1 | 84,5 | 13 / 17 / 36 % |
| A. Loterie adoucie | 68,5 | 77,0 | 80,0 | 80,8 | 81,8 | 82,8 | 9 / 11 / 25 % |
| B. Haut de l'échelle plus lent (`PROG_K.haut` [[85,.75],[90,.5]]) | 68,8 | 76,3 | 79,3 | 80,7 | 81,0 | 83,9 | 11 / 15 / 33 % (presque sans effet) |
| C. Plafonds plus bas + loterie adoucie | 68,6 | 76,2 | 78,8 | 79,5 | 79,8 | 82,8 | 7 / 9 / 22 % |
| **D. Progression ralentie (`PROG_K.base` 1,6 → 0,8) + loterie adoucie** | **64,4** | **71,9** | **75,7** | **77,7** | **79,4** | **82,1** | **2 / 3,5 / 19 %** |

- **A. Loterie adoucie :** dans `jeuneLoterie`, cible `noteMediane − 10 + 10t` (avant −6) et marge `10 + 15t` (avant `20 + 25t`).
- **C. Plafonds plus bas :** `CAP_K.tiers` [[12,20,25],[22,32,45],[32,42,22],[44,54,8]].

**Ma recommandation : D (progression ralentie + loterie adoucie).** C'est le seul réglage qui étale vraiment la montée :
- l'or devient courant vers la saison 4 ;
- le mythril est à 3,5 % en saison 4 (la cible de l'étape 0), puis à 9 % en saison 5 et à 19 % en saison 10 ;
- le meilleur joueur passe de 81 (fin S1) à 89 (S2), 91 (S3), puis à 93-94 à partir de la saison 5.

Il faut faire attention à trois points :
- Cela contredit en partie la décision du 18/12 (« monter plus haut, pas plus lentement »). C'est à Juju de trancher.
- Pour que le solo ne ralentisse pas, il faudrait doubler `PROG_K.solo` (1,6 → 3,2) en même temps.
- Même avec D, le mythril continue de monter lentement après la saison 5 (+2 points par an). Pour qu'il se stabilise, une piste reste à mesurer : caler la loterie, les jokers et les jeunes du pays sur le niveau ancré (`refMarchePoste`) au lieu du niveau du moment (`noteMediane`), comme on l'a fait pour le marché.

Un compromis possible si Juju veut garder plus de vitesse : `PROG_K.base` à 1,1 avec la loterie adoucie. On obtient 1 % de mythril en saison 2, 4 % en saison 3, 6,5 % en saison 4 et 22 % en saison 10.

Fichiers : `/tmp/sim10/sim.js` (simulation, `node sim.js <graine> 10`), `/tmp/sim10/analyse.js`, `/tmp/sim10/origines.js`, résultats bruts dans `/tmp/sim10/base/` (16 ligues), `/tmp/sim10/var/` (essais) et `/tmp/sim10/base/analyse.txt`.
