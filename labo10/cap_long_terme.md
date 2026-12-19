# Le cap à long terme (19/12) : une ligue sans fin, qui monte puis se stabilise

**Le cap décidé par Juju.** Le jeu n'a pas de fin. Une ligue neuve monte petit à petit pendant une dizaine de saisons. Ensuite elle devient **stable** : chaque saison ressemble à la précédente. Les joueurs se renouvellent par **générations** : ils montent, atteignent leur pic, plafonnent, déclinent puis partent. Deux plaisirs cohabitent :
- **l'identité** : une équipe rodée et des joueurs qu'on garde longtemps ;
- **la collection** : des joueurs très forts, rares mais qu'on peut obtenir.

**Ce que j'ai mesuré.** J'ai simulé 16 ligues neuves de 8 clubs (6 amis au pilote automatique, avec une gestion « raisonnable », et 2 clubs de l'ordinateur), chacune sur 20 saisons. J'ai comparé :
- **avant** : le code du Labo de ce matin ;
- **après** : les nouveaux réglages.

J'ai aussi vérifié la stabilité sur 30 saisons (6 ligues) et simulé la vraie ligue « HEIN?! » sur 10 saisons, à partir du fichier du 18/12.

Toutes les notes ci-dessous sont des notes au poste, pour les joueurs des 6 amis, sans les légendes. Aucune erreur sur 16 × 20 saisons.

## 1. Le tableau principal (ligue neuve)

Dans le tableau, « S0 » est le début de la saison 1 (après la draft) et « S5 » la fin de la saison 5. Le « meilleur joueur » est la moyenne des meilleurs joueurs de chaque ligue ; entre parenthèses, le meilleur toutes ligues confondues.

| Moment | Note moyenne effectif (avant → après) | Titulaires | % or (80-89) | % mythril (90+) | Mythril par club d'ami | Meilleur joueur |
|---|---|---|---|---|---|---|
| S0 | 57,0 → **50,7** | 57,6 → **52,0** | 0 → 0 | 0 → 0 | 0 → 0 | 74 (79) → **67 (72)** |
| S1 | 68,3 → **55,1** | 69,6 → **56,2** | 5 → **0** | 0,1 → 0 | 0 → 0 | 84 (90) → **70 (79)** |
| S2 | 77,0 → **60,0** | 78,8 → **62,0** | 39 → **0,2** | 1,8 → 0 | 0,2 → 0 | 90 (95) → **76 (82)** |
| S3 | 80,0 → **64,1** | 82,7 → **66,7** | 46 → **1** | 12 → **0** | 1,2 → **0** | 94 (95) → **80 (83)** |
| S5 | 82,3 → **69,5** | 85,1 → **73,2** | 46 → **8** | 21 → **0,1** | 2,0 → **0** | 95 (97) → **86 (90)** |
| S8 | 83,2 → **76,2** | 86,4 → **79,8** | 42 → **37** | 30 → **1,8** | 2,8 → **0,2** | 95 (97) → **91 (96)** |
| S10 | 84,0 → **79,0** | 87,2 → **81,9** | 38 → **53** | 34 → **4** | 3,1 → **0,4** | 95 (97) → **92 (95)** |
| S12 | 85,2 → **81,0** | 88,5 → **84,0** | 38 → **58** | 41 → **9** | 3,7 → **0,9** | 95 (97) → **93 (95)** |
| S15 | 86,6 → **82,6** | 89,5 → **85,8** | 35 → **58** | 49 → **16** | 4,5 → **1,5** | 95 (96) → **94 (96)** |
| S20 | 87,5 → **83,2** | 90,1 → **86,9** | 34 → **55** | 53 → **21** | 5,0 → **2,0** | 95 (97) → **94 (96)** |

(Les 96 sont Krom, qui ne compte pas comme joueur normal ; aucun joueur normal ne dépasse 95.)

**Ce que ça donne :**
- **Départ à 50**, puis une montée régulière : **+4 à +5 par saison jusqu'à la saison 5**, +2 à +3 jusqu'à la saison 10, puis +1 vers les saisons 11-12. Avant, c'était +11, +9, +3, puis presque plus rien.
- **Plateau atteint vers les saisons 12-15**, autour de 82-83 pour l'effectif et 86 pour les titulaires. Sur 30 saisons (`cap/apres_6x30_stabilite.txt`), de la saison 15 à la saison 30, l'effectif reste entre 82,3 et 83,5, et le mythril entre 1,2 et 1,9 par club. **Il ne monte plus.** Avant, il montait encore de 2 à 3 points par saison.
- **L'or (80-89) devient la colonne vertébrale** des équipes à partir de la saison 8-10 (plus de la moitié de l'effectif).
- **Le mythril** est absent avant la saison 5. Ensuite il apparaît (premiers 90 vers les saisons 5-8) et se stabilise vers **1,5 à 2 par club** à l'état stable. Les titulaires du club de tête sont vers 86-89.

**Ce qui reste un peu en dessous de la cible :**
- Le mythril plafonne vers **1,5-2 par club**, alors que la cible était 2-3. Dans ces simulations, un effectif ne compte que 9 joueurs « normaux » : avec une réserve pleine (12-14 joueurs), la même proportion donnerait 2 à 3 mythril par club.
- Aucun des réglages essayés n'a donné 2,5 mythril sans faire monter toute la ligue (voir l'annexe). Si Juju veut plus de mythril, le levier, c'est `ECHELLE_K.plafond` : 72-74 au lieu de 70. Toute la ligue monte alors d'environ 1 point.

## 2. Les carrières

Je n'ai rien changé dans `carriere.js` : l'âge, le déclin et la retraite collaient déjà au cap. La progression moyenne d'un joueur, par saison, selon son âge (après) :

| Âge | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Points par saison | +6,4 | +5,1 | +4,2 | +3,5 | +2,8 | +1,6 | +1,7 | +1,6 | +1,5 | +1,4 | +1,0 | −0,3 | −0,5 | −1,9 | −1,7 | −3,2 | −3,0 |

- **Pic à 29-30 ans** : un joueur continue de progresser jusqu'à 29 ans. Il décline doucement à 30-31 ans, puis nettement à partir de 32 ans.
- **Retraite vers 33-34 ans** en moyenne. Elle s'annonce au plus tôt à 32 ans (15 %), puis à 33 ans (35 %), 34 ans (55 %) et 35 ans (80 %).
- **Un joueur pris à 24 ans** gagne environ +9 points jusqu'à 30 ans. Il est encore au-dessus de sa note de 24 ans à 33 ans, et il joue en moyenne **jusqu'à 33-34 ans, soit 9 à 10 saisons**. C'est le « joueur qu'on garde si on l'aime bien ».
- Les mythril ont surtout **23 à 30 ans** : la collection se renouvelle par générations.
- Dans la simulation, les amis gardent un joueur de 24 ans environ 4,5 saisons de plus. Ce n'est pas la carrière qui est courte : c'est le pilote de la simulation qui vend et renvoie beaucoup. De vrais amis attachés à leurs joueurs les garderont plus longtemps.

## 3. La compétitivité (16 ligues)

| | Avant | Après |
|---|---|---|
| Premiers différents en 10 saisons (S1-10 / S11-20) | 3,8 / 3,4 | **4,1 / 3,6** |
| Champions différents de la Semaine du Gourdin (S1-10 / S11-20) | 4,3 / 3,9 | **5,0 / 4,3** |
| Ligues où un club finit premier 6 fois ou plus sur 10 (S1-10 / S11-20) | 6/16 / 8/16 | **4/16 / 7/16** |
| Ami de la 2e moitié qui remonte dans la 1re moitié la saison suivante | 43 % | **45 %** |
| Écart de note entre les titulaires du meilleur et du moins bon ami (S1-5 / S16-20) | 7,9 / 5,3 | 8,2 / 6,5 |

Un peu mieux partout, mais **les dominations longues restent possibles** dans la 2e décennie (7 ligues sur 16). Elles viennent surtout de l'argent : voir le point suivant. C'est la piste à creuser pour la compétitivité à très long terme, avec plus de rattrapage ou des dépenses de prestige.

## 4. L'économie : le problème est noté, pas réglé

Caisse moyenne des amis en fin de saison :

| | S1 | S3 | S5 | S10 | S15 | S20 |
|---|---|---|---|---|---|---|
| Avant | 239 | 310 | 313 | 374 | 482 | 902 (max 4 476) |
| Après | 273 | 385 | 390 | 473 | 766 | **1 683 (max 5 471)** |

- **Ce qui se passe :** vers la saison 15, les quatre infrastructures sont presque au maximum (4,7 sur 5 en moyenne). Il n'y a plus rien à acheter, et l'argent s'accumule (+200 à +250 po par saison et par club). Avec des joueurs moins chers (notes plus basses dans les premières saisons), ça arrive un peu plus tôt qu'avant.
- **Ce que je propose (non codé) :** des **dépenses de prestige** sans fin pour les clubs riches : statue, tribune au nom d'un joueur, fête du club, mécénat de la Coupe, ancien joueur pris comme entraîneur. C'est la piste ★★ de l'audit (`audit_nuit_1912.md`). Une **taxe de luxe** au-delà d'une caisse donnée est une autre piste possible.
- Je ne l'ai pas réglé ici : il n'y a pas de correctif simple et sans risque, et l'audit le classe à part.

## 5. Le solo

- Le solo n'utilise pas l'échelle ancrée : ce sont ses divisions qui font la montée.
- Il garde sa propre vitesse (`PROG_K.solo` = 2,56, soit exactement la vitesse d'avant).
- Ce qui change en solo, c'est le frein en haut de l'échelle (voir les réglages). La mesure porte sur 12 parties × 4 saisons, pour les joueurs de 27 ans et moins présents au départ :

| | Fin S1 | Fin S2 | Fin S3 | Fin S4 | Or en fin de S4 |
|---|---|---|---|---|---|
| Avant | +7,0 | +11,7 | +14,7 | +14,6 | 13 % |
| Après | +6,9 | +11,5 | +14,2 | +14,9 | 5 % |

Le rythme est le même. L'or arrive un peu plus tard en solo (les joueurs au-dessus de 80 progressent moins vite) : c'est voulu.

## 6. La vraie ligue « HEIN?! » sur 10 saisons

**Le point de départ.** La ligue est à l'intersaison 1→2, et **aucune note ne baisse**. Son échelle s'ancre sur **son niveau réel**, environ 75 de moyenne. Comme 75 est au-dessus du plafond de l'échelle (70), l'échelle **redescend doucement** vers lui, au même pas de 2,5 par saison : il ne s'agit que du niveau des joueurs qui arrivent, pas des joueurs en place.

J'ai fait 12 simulations par version, à partir du fichier du 18/12. Les titulaires sont comptés avec les légendes ; la saison indiquée est la fin de saison.

**Après (nouveaux réglages) :**

| Fin de | Effectif amis | Titulaires amis | % or | Mythril par club | Guiboles | Pigeons | Chiens | Chaos | Érudits | Tataneurs | Écart Guiboles − 5 autres |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S1 (aujourd'hui) | 74,6 | 76,0 | 27 % | 0 | 82,8 | 75,8 | 77,3 | 71,5 | 74,3 | 77,0 | **7,7** |
| S2 | 77,2 | 78,9 | 38 % | 0,1 | 83,3 | 79,2 | 76,6 | 76,8 | 80,0 | 78,4 | 5,1 |
| S3 | 79,2 | 81,3 | 51 % | 0,2 | 84,4 | 81,1 | 80,0 | 80,3 | 81,9 | 80,7 | 3,6 |
| S4 | 79,4 | 82,1 | 58 % | 0,3 | 83,3 | 82,6 | 81,0 | 81,7 | 82,4 | 81,2 | **1,5** |
| S5 | 80,0 | 83,1 | 59 % | 0,4 | 83,0 | 83,6 | 82,5 | 82,5 | 83,9 | 82,9 | −0,1 |
| S7 | 80,2 | 83,9 | 57 % | 0,7 | 81,5 | 85,1 | 83,4 | 84,2 | 86,0 | 83,3 | −2,9 |
| S9 | 81,3 | 84,3 | 61 % | 1,0 | 82,0 | 85,4 | 82,9 | 85,3 | 86,7 | 83,6 | −2,8 |
| S11 | 81,5 | 84,5 | 62 % | 0,8 | 84,3 | 84,9 | 82,5 | 85,6 | 85,7 | 84,8 | −0,4 |

**Avant (code du Labo de ce matin), pour comparer :** l'écart passe de 7,7 à 3,1 (S2) puis 0,6 (S3), mais **parce que tout le monde fonce vers le haut**. En S3, les titulaires des amis sont déjà à 86,6, avec 2,3 mythril par club ; en S11, à 88,7, avec 3,7 mythril par club, et ça monte encore.

**Ce que ça veut dire pour Juju :**
- **Les autres rattrapent les Guiboles naturellement, sans toucher à leurs notes.** L'écart passe sous 3 points **à la fin de la saison 4** (3 saisons après la MAJ), puis s'annule. Ça vient de trois choses :
  - le **frein en haut de l'échelle** : les joueurs des Guiboles, déjà vers 84, progressent à ×0,6 quand ceux des autres, vers 75, progressent à ×1 ;
  - les **entraîneurs adjoints** (×2) pour la seconde moitié du classement ;
  - la **loterie** et la **draft inverse des espoirs**.
- **L'écart n'est pas figé.** Ralentir tout le monde ne l'a pas bloqué : le frein dépend de la hauteur de la note, il pèse donc plus sur les plus forts.
- **Attention, la saison 2 reste celle des Guiboles** : ils finissent premiers de la saison 2 dans **83 %** des simulations (avant : 67 %) et de la saison 3 dans 42 % (avant : 25 %). Ensuite, c'est 0 à 25 % selon la saison. Avec les nouveaux réglages, les autres rattrapent par l'entraînement et non plus par une montée générale. La première saison de rattrapage est donc encore dominée par l'écart de départ (5 points de titulaires en fin de S2). Si Juju veut une saison 2 plus ouverte, le levier ciblé, c'est le rattrapage (adjoint ×2 → ×3 pour la seconde moitié en S2, par exemple), pas la vitesse de tout le monde.
- Leurs légendes vieillissent : 3,2 en moyenne en S2, puis 1,4 en S10.
- **Le mythril reviendra lentement** dans la vraie ligue : environ 1 par club en saison 10. C'est moins que dans une ligue neuve, parce que son échelle redescend de 75 à 70. Si Juju veut retrouver 2-3 mythril par club plus vite dans SA ligue, le levier simple est `ECHELLE_K.plafond` (72-74).

## 7. Les réglages changés (avant → après)

- **Échelle ancrée** (`ECHELLE_K`, en tête de moteur.js) : elle remplace le « +1,5 par saison sans fin » (`MERCATO_K.parSaison`, supprimé). Elle va vers son plafond (`plafond` 70) d'au plus `pas` 2,5 points par saison, puis ne bouge plus. Une ligue ancrée au-dessus du plafond (la vraie ligue) redescend vers lui au même pas. Fonction `monteeEchelle`.
- **Ancrage d'une ligue neuve** (`ECHELLE_K.ancre`) : sur la moyenne des amis → **5 points sous la moyenne** (`S.capLT`, posé par `nouvelleLigue`). Une ligue déjà commencée reste ancrée sur sa moyenne.
- **Draft d'ouverture et clubs de l'ordinateur au départ** (`ECHELLE_K.depart`) : bonus ri(−5, 6) → **ri(−12, −1)** (ordinateur : −7 aussi). On démarre vers 50 au lieu de 57, dans les ligues neuves seulement.
- **Loterie des jeunes** en ligue (`ECHELLE_K.loterie`) : calée sur le niveau du moment (`noteMediane` − 6 + 10t) → sur **l'échelle ancrée − 4 + 10t**, avec une marge de 20 + 25t (inchangée). Le solo est inchangé.
- **Jokers de la Cuillère de bois** en ligue : `noteMediane` → **l'échelle ancrée**.
- **Curieux** en ligue : niveau fixe ri(−4, 4) → **l'échelle − 8 ± 4**.
- **Espoirs** en ligue : niveau fixe (bonus −13 à −7) → **l'échelle − 14 ± 3**, avec le même gros potentiel.
- **Pépites du marché** : toujours 80 (or) → **l'échelle + 12** (parfois + 17), au plus 85, jamais mythril.
- **Marché commun** : bonus borné à 0-20 → **−20 à 20**, pour que le marché puisse être sous le bonus 0 dans une ligue qui démarre à 50. `bonusPourNote` descend aussi sous le bonus 0.
- **Vitesse de progression en ligue** (`PROG_K.base`) : 1,6 → **0,4**.
- **Vitesse du solo** (`PROG_K.solo`) : multiplicateur 1,6 → **base propre de 2,56** (la même vitesse qu'avant).
- **Frein en haut de l'échelle** (`PROG_K.frein`) : `haut` [[90, ,85]] → **[25, ,25]**. Une note v progresse × (100 − v) / 25, entre ×0,25 et ×1 : ×1 jusqu'à 75, ×0,8 à 80, ×0,6 à 85, ×0,4 à 90, ×0,25 à partir de 94. Fonction `freinProg`, utilisée aussi par le conseil d'entraînement.
- **Correctif** : `nouveauJoueur` ne crée plus de joueur « mort-vivant ». Un remplaçant « de la même race » qu'un squelette plantait (pas de noms pour eux) dans `renfortEteIA`. C'était aussi la cause du plantage de la partie « ligue » de `mesure_cadres.js`.
- **Sans changement** : les cadres (50/60/70/80/90), le plafond absolu de 95 (`CAP_K.max`), les marges de potentiel, l'âge, le déclin et la retraite (carriere.js), la migration des anciens joueurs (`releverPlafonds` : aucune note ne baisse).

## 8. Les tests

- Adaptés :
  - `test_mercato` : l'échelle monte de `pas` par saison, plafonne, part 5 points sous les amis dans une ligue neuve, et redescend vers le plafond dans une ligue déjà au-dessus. Le seuil « le marché ne suit pas » passe de 4 à 6 points, parce que la pépite, désormais calée sur l'échelle, disperse plus le marché.
  - `test_chineur` : « au niveau de la ligue » = l'échelle ancrée, plus la moyenne des amis.
- Toute la suite (`bash multijoueur/tous_les_tests.sh` avec le fichier de la vraie ligue du 18/12) : **29 tests sur 29 réussis**, dont `bascule` sur la vraie ligue, `solo` (strict, thèmes stade et fer), `plateau` et `ecrans`.
- `test_tableau` a d'abord échoué. Une brève existante de l'édition commune, « {k} clubs ont bâti des murailles », contenait le nom du plan « La Muraille », et les nouveaux tirages l'ont fait sortir. Elle dit maintenant « des remparts ».

## Annexe : les essais (8 ligues × 20 saisons chacun)

| Essai | S3 | S5 | S10 | S15 | S20 | Mythril/club S15 → S20 |
|---|---|---|---|---|---|---|
| Échelle +1,5/saison sans fin (avant) | 80,0 | 82,3 | 84,0 | 86,6 | 87,5 | 4,5 → 5,0 (monte) |
| Vitesse 0,8, échelle vers 80 | 72,9 | 78,7 | 82,4 | 85,1 | 86,2 | 2,6 → 3,5 (monte) |
| Vitesse 0,5, échelle vers 74, ancre −5 | 66,5 | 72,2 | 79,7 | 82,7 | 84,0 | 1,1 → 1,9 |
| Frein plus fort ([40, ,1]) | 65,4 | 70,8 | 78,7 | 81,6 | 83,0 | 0,8 → 1,3 |
| Échelle linéaire +2,2 vers 70, vitesse 0,5 | 65,6 | 71,4 | 77,6 | 82,9 | 83,8 | 1,3 → 2,1 |
| **Retenu : +2,5 vers 70, vitesse 0,4, frein [25, ,25]** | **64,1** | **69,5** | **79,0** | **82,6** | **83,2** | **1,5 → 2,0 (stable sur 30 saisons)** |
| Plafond 66-68, frein plus doux ([15-20]) | 63,6-64,6 | 70,3-70,5 | 78,5-79,3 | 79,7-81,4 | 80,7-82,7 | 0,8-1,4 → 1,1-1,5 |
| Plafond 68, vitesse 0,5, frein [20, ,25] | 65,8 | 71,5 | 80,0 | 82,6 | 83,1 | 1,5 → 2,0 (plus de dominations : 5/8) |

**Le constat :** le niveau d'équilibre dépend surtout de l'échelle des arrivées. Les amis finissent environ **13 points au-dessus** de l'échelle, parce qu'ils gardent les meilleurs et les font progresser. Le nombre de mythril, lui, bouge peu avec les autres réglages.

**Outils** (`labo10/cap/`) :
- `sim.js` : `node labo10/cap/sim.js <graine> 20`. On peut ajouter `FICHIER=ligue.json` pour partir de la vraie ligue, et `PK`/`EK`/`CK` (en JSON) pour essayer d'autres réglages.
- `an.js` : le tableau, la compétitivité, l'économie et les carrières.
- `reel.js` : l'écart entre les Guiboles et les autres.
- `orig.js` : d'où viennent les mythril.
- Résultats : `avant_16x20.txt`, `apres_16x20.txt`, `apres_6x30_stabilite.txt`, `vraie_ligue_avant.txt`, `vraie_ligue_apres.txt`.
