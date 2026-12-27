# Les règles du 27/12 (Juju) — branche `regles-2712`, LABO SEULEMENT

Partie de `retours-2712`. Un commit par point. Rien dans `main`, `labo-10`, `retours-2712` ni dans l'artefact. Captures 390 × 844 et mesures : `labo10/regles_2712/` ; peuples : `labo10/equilibre2712/`.

## A. Les peuples
| Réglage | Avant | Après | Où |
|---|---|---|---|
| Tentatives d'assassinat par équipe et par match | 2 | 1 | `PEUPLES_K.asnMax` |
| Garde du corps contre un assassinat | 1 fois sur 4 | 1 fois sur 2 | `PEUPLES_K.gardeAsn` |
| Esquive des elfes | spécialité ÷ 380 | spécialité ÷ 200 (presque le double) | `SPE.esquive` |
| Intimidant (attaque d'en face) | ×0,96 | ×0,90 | `DONS_K.intim` |

La légende « La lame dans l'ombre » compte dans cette tentative unique : elle est donc un peu moins forte. La super-capacité Garde du corps ne change pas.

**La casse** (une star visée, sur 100 matchs, combien de fois elle sort) :

| Star | visée par un elfe noir 60 | par un elfe noir 90 | par un orque 60 |
|---|---|---|---|
| humain 60 | 31,3 → 25,6 | 41,8 → 33,1 | 18,4 → 20,0 |
| humain 60 avec garde du corps | 22,1 → 13,3 | – | 9,6 → 8,8 |
| elfe 35 | 37,9 → 28,9 | 50,8 → 37,3 | 24,8 → 23,7 |
| elfe 90 | 32,8 → 18,8 | 44,6 → 24,7 | 21,4 → 16,8 |

Intimidant : +1,3 → +3,2 points de victoire.

**Les peuples entre eux** (`mono.js`, victoires en %, un nul compte pour une demi-victoire, 4 000 matchs par case ; avant → après) :

| Équipe d'un seul peuple | match simple, spé de départ | match simple, spé 70 | mini-saison avec la casse, spé de départ | mini-saison, spé 70 |
|---|---|---|---|---|
| humain | 59,1 → 59,3 | 62,8 → 62,8 | 63,4 → 63,6 | 67,0 → 66,6 |
| orque | 51,8 → 51,0 | 50,4 → 49,9 | 51,5 → 50,6 | 50,5 → 49,3 |
| nain | 43,3 → 43,0 | 42,2 → 42,3 | 46,5 → 46,0 | 46,5 → 46,3 |
| elfe | 48,1 → 47,6 | 46,0 → 46,0 | 45,8 → 47,6 | 45,6 → 46,7 |
| elfe noir | 52,2 → 52,9 | 51,8 → 52,2 | 55,7 → 55,2 | 55,3 → 54,7 |
| gobelin | 45,6 → 46,1 | 46,8 → 46,8 | 37,2 → 36,9 | 35,1 → 36,5 |

Vrais clubs : ils bougent de 1,5 point au plus, sauf Sylvebrune (cinq elfes) : 13,6 → 18,3 %.

Hors de 45-55 % : les **humains** (au-dessus), les **gobelins** (en dessous dès que la casse compte), les **nains** (en dessous en match simple) et, de justesse, les elfes noirs en mini-saison. C'était déjà le cas avant ces réglages, qui ne l'ont ni créé ni corrigé. **Rien n'a été touché. Proposition** : aucun ami de la vraie ligue n'a une équipe d'un seul peuple, donc attendre ; si Juju veut agir, commencer par les gobelins (moins de sorties subies : 0,82 par match contre 0,51 pour les humains), puis un petit retrait aux humains, chacun mesuré avec `mono.js`.

## B. Une seule mission par joueur
Viser, assassiner, marquer, protéger : la nouvelle mission remplace l'ancienne et l'écran le dit (« Il ne marque plus Grak. »). Valable au doigt, dans « Réglages » de l'ancien écran, dans les ordres de ligue et les sauvegardes. `donnerMission`, `uneMission`, `marqueurDe` (moteur.js).
- Le marqueur automatique est pris parmi ceux qui n'ont pas de mission. Si tous en ont une, personne ne marque.
- Anciens ordres avec deux missions : viser gagne, le marquage passe à un joueur libre, sinon il tombe.

## C. Les journées de coupe
- Chaque tour de coupe est une vraie journée, entre deux journées de championnat. Huit clubs : 3 journées. Dix clubs : 4 (des huitièmes, sans prime).
- `S.jour` compte toujours le championnat et ne bouge pas un jour de coupe. `jourCoupe(S)` dit si l'on est un jour de coupe ; le numéro de la gazette est `S.jour + 0,5` (dans la base du serveur, colonne `journee` × 10 pour les saisons à journées de coupe).
- Les clubs qui ne jouent pas ont une **journée blanche** : entraînement, récupération, +8 de forme (`COUPE_K.repos`), blessures qui avancent, pas de salaires. Une suspension attend le prochain match. Le joueur n'est jamais compté absent ni « à la traîne ».
- Gains **en tout** : vainqueur 120, finaliste 60, demi-finaliste 20, × l'argent de la division (`COUPE_K.gains`).
- Un jour de coupe ne fait avancer ni les défis, ni la mission, ni les primes de saison, ni les pièces à voler ; pas de nouvelles offres privées.
- « Faire tourner » est retiré.
- Une saison déjà commencée finit avec l'ancien système (`S.coupe.jours` absent) ; la suivante a les journées de coupe.
- La fatigue n'a pas été réglée.

**Ce que rapporte et coûte un long parcours** (`mesure_coupe.js`, vraie ligue du 21/12, saison 2 : 210 saisons d'un club, chacune rejouée 4 fois en imposant seulement l'issue en coupe, soit 840 saisons ; amis menés par le pilote automatique ; écart avec « éliminé en quart ») :

| Issue | argent net des jours de coupe | forme des titulaires ensuite | points de championnat ensuite |
|---|---|---|---|
| éliminé en quart | 3,5 po | 85,9 | 15,1 |
| demi-finaliste | +24,7 (± 1,3) | −2,3 | −0,5 (± 0,4) |
| finaliste | +68,8 (± 2,0) | −4,2 | −0,6 (± 0,4) |
| vainqueur | +128,8 (± 2,1) | −4,6 | −0,3 (± 0,4) |

L'argent net compte la prime, la recette, les salaires et le reste. Aller loin rapporte donc nettement, coûte 4 à 5 points de forme et au plus un demi-point de championnat, à la limite du mesurable ; le classement ne bouge pas (0,2 place au plus). Un peu plus de blessés : 0,67 par match au lieu de 0,56.

**Effet à connaître** : trois journées de plus, c'est trois entraînements de plus par saison. Vraie ligue simulée 12 fois, note des six meilleurs de chaque ami, fin de saison 2, 3 et 4 : 81,5 / 83,5 / 84,6 avec l'ancienne coupe, 82,0 / 84,3 / 85,8 avec les journées de coupe. La courbe voulue par Juju est donc un peu en avance (+0,5 à +1,2 point). Non corrigé. Proposition : un entraînement léger les jours de coupe (demi-gain), ou ne rien faire.

## D. Le stratège par niveau
| Niveau | Ce qu'il dit |
|---|---|
| sans | rien : ni plan probable, ni verdict ; la barre des chances ne révèle rien |
| Médiocre | leur dernier plan, annoncé comme tel |
| Correct | + leur plan probable, avec sa confiance |
| Bon | + qui ils visent, et lequel de vos joueurs est menacé |
| Excellent | + leurs habitudes face à une équipe comme la vôtre |
| Légendaire | + le meilleur réglage complet, bouton « Suivre ses conseils » |

La barre des chances et les orbites n'utilisent que ce que le niveau permet. La « Lecture du jeu » garde toute sa force. Ce qu'on a vu d'un adversaire (`T.vus`) reste privé et passe par `vueClub`. Le bonus de terrain quand sa consigne tombe juste existait déjà : il reste à tous les niveaux.

## Corrigé en route
- Deux clubs invités de la coupe pouvaient porter le même nom court : le vainqueur affiché pouvait être le mauvais.
- La fiche d'un joueur invité de la coupe ne s'ouvrait pas (trouvé par la suite de tests).

## Tests
Nouveaux, dans `tous_les_tests.sh` : `test_missions.js`, `test_coupe_jours.js`, `test_stratege_niveaux.js`, `test_coupe_ecran.py`. Adaptés aux journées de coupe : `test_ligue`, `test_serveur`, `test_infra`, `test_troisquarts`, `test_capitaine`, `test_gazette_sens`, `test_rapport_stratege`, `test_fleches_ecran`, `test_terrain_ecran`.
`MATCHS=1 test_non_regression` diffère d'avant : c'est voulu, les règles changent.

Suite complète lancée sur une copie figée avec le fichier de ligue du 21/12, puis tout ce qui avait échoué relancé sur la version finale.
- Réussis au bout du compte : tous sauf les deux ci-dessous (`test_bascule` sur le fichier du 21/12, `test_ligue`, `test_serveur`, `test_coupe_jours` 2 087 vérifications, `test_stabilite`…).
- `test_automatismes` : 1 échec, le même avant ce lot (Barnabus ne commente plus les automatismes depuis le 26/12).
- `test_liens` : « Votre club » dans la gazette a l'air cliquable et ne fait rien, comme avant ce lot.
- Capricieux, selon la ligue tirée au hasard : `test_fleches_ecran` (166 ou 164 sur 166), `test_vente_ecran` (un échec, puis réussi), `test_ecrans` (« Appliquer » du courrier : un échec sur quatre passages).

**Reste ouvert** : en ligue avec validation ET la ligne d'alerte « équipe incomplète », l'écran du match fait 852 px au lieu de 844 et la phrase d'aide des flèches peut mordre sur un portrait. Ce pire cas dépassait déjà (864 à 878 px mesurés le 26/12). Les autres cas tiennent dans 844 px.
