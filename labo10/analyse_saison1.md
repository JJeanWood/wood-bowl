# Analyse de la saison 1 de la ligue « HEIN?! » (18/12)

Trois questions de Juju, des réponses chiffrées. Fichier analysé : la vraie ligue téléchargée le 17/12 (saison 1, 13 journées jouées sur 14).
Rien n'a été changé dans le jeu : ce sont des mesures. Scripts et résultats bruts dans `labo10/analyse/`.

**Comment on a mesuré (en deux mots).** Le moteur est déterministe : avec une « graine » donnée, un match donne toujours le même score.
On peut donc rejouer un même match des centaines de fois avec des graines différentes, et changer UNE chose à la fois (le plan, la légende, la composition…) pour voir ce qu'elle change.
- Question 1 : les 52 matchs réels rejoués 400 fois chacun, avec le moteur de l'appli (celui qui a joué la saison 1), et vérifiés avec celui du Labo.
- Question 2 : la vraie ligue passée au code du Labo (copie figée du commit `dd5bda5`, qui contient le grand mercato de mi-saison), puis la fin de la saison 1, l'intersaison et toute la saison 2 jouées **150 à 200 fois** ; même chose avec le code de l'appli.
- Le nouveau pilote automatique « malin » (`planPilote`), arrivé dans le Labo pendant les mesures, n'est PAS dans la copie figée : les amis simulés jouent avec l'ancien pilote (équilibré, consigne normale) + un acheteur simple.
- Question 3 : deux clubs « jumeaux » (mêmes graines), l'un construit, l'autre garde l'argent pour des joueurs, sur 3 saisons, 30 fois.

**Une limite à connaître.** Le fichier ne garde que les effectifs de FIN de saison : on ne sait pas qui jouait à la journée 3. Or les effectifs ont énormément bougé
(les Guiboles n'ont plus que 2 joueurs de leur effectif de départ, Chaos Gringos a perdu 3 joueurs dans le pacte du Chaos, les légendes des copains sont arrivées vers la 5e journée).
Les rejeux de la question 1 disent donc surtout « ce qui pèse avec les effectifs d'aujourd'hui », c'est-à-dire pour la saison 2. Pour la chance de la vraie saison, on s'appuie sur un indice qui ne dépend pas des effectifs : les matchs serrés.

---

## 1. Qu'est-ce qui a fait gagner en saison 1 ?

### La réponse courte
| Ce qui pèse | Écart typique entre deux clubs, sur une saison de 13 matchs |
|---|---|
| **La force de l'effectif** (notes des joueurs) | **± 5 à 7 points** : c'est de loin le plus gros |
| **Le hasard pur** (même effectif, même plan, autre tirage) | **± 3,5 à 4 points** : environ **un quart à un tiers** des écarts de points de la saison |
| **La légende** | **+3 à +11 points** pour son club (moyenne **+6 à +8**) face à un bon titulaire ordinaire |
| **La composition** (qui on aligne) | de **−9 à +17 points de victoire** par match selon le club |
| **Les plans et consignes réellement choisis** | **+0,6 à +0,8 point** en moyenne sur la saison (de −0,3 à +1,7) |
| **L'argent dépensé au mercato** | lié aux points (corrélation 0,69 chez les 6 amis), mais seulement parce qu'il achète de la force |
| **Les installations** (stade) | aucun effet sur les matchs ; elles ne jouent que sur la caisse (voir la question 3) |

« Points de victoire » = les chances de gagner un match, en points de pourcentage (+10 points de victoire : on passe par exemple de 45 % à 55 % de chances de gagner).

### Le débat « une légende pèse plus qu'une bonne composition / un bon plan »
| | En points sur la saison | En points de victoire par match |
|---|---|---|
| Une légende, comparée à un titulaire moyen de la ligue au même poste | **+6 à +8** (de +3 à +11) | **+15 à +20** (de +8 à +29) |
| … dont son pouvoir seul (mêmes notes, sans le pouvoir) | **+4 à +5** | **+11 à +14** |
| Les plans et consignes que les amis ont réellement choisis | **+0,6 à +0,8** | **+2,5** |
| Le meilleur plan possible à chaque match (en connaissant le plan adverse : impossible en vrai) | +1 à +2,5 de plus | |
| Le meilleur plan contre le pire plan possible, sur UN match | 0,3 à 0,7 point du match | ≈ 10 à 20 |
| Une composition bien pensée (celle des Tataneurs contre la composition automatique) | | **+10,5 à +17** |

**Verdict : l'ami a raison pour les plans, pas forcément pour la composition.** Une légende pèse **environ 8 fois plus** que les choix de plans réellement faits sur la saison,
et son pouvoir seul vaut à peu près un joueur de +10 points de note. Mais une composition bien pensée (les Tataneurs) pèse **autant qu'une légende**.
À noter : Hugo Vifs-Poings (Érudits) est la légende qui pèse le plus (+9 à +11 points sur la saison, ≈ +24 à +29 points de victoire par match),
Corbak la Crête (Pigeons) celle qui pèse le moins (+3 à +4 points). Une légende pèse plus dans un club faible (Grexouille chez Chaos : +8 à +10 points).

Sur la vraie saison, contrer le plan adverse n'a presque jamais eu lieu (24 fois sur 104), et le club qui contrait a fait 8 victoires, 7 nuls, 9 défaites :
le bonus de contre (+7 %) existe, mais il est noyé dans les écarts d'effectifs. Les plans servent surtout entre clubs de force proche.

### Club par club (moteur de l'appli ; entre parenthèses, le moteur du Labo)
| Club (pseudo) | Points réels | Rejoué avec l'effectif d'aujourd'hui | Matchs serrés (0 ou 1 but d'écart) V-N-D | Matchs nets V-N-D | Légende vs titulaire moyen | Choix de plans | Sa compo vs compo auto |
|---|---|---|---|---|---|---|---|
| Les Tataneurs (Xenicle) | **27** | 18 (19) | 2-3-0 | 6-0-2 | +4,9 pts | +0,6 | **+10,5 (+17)** |
| Les pigeons fringants (City Bird) | **26** | 19 (18) | **3-2-1** | 5-0-2 | +2,9 | +0,6 | −8,8 (−4,5) |
| Les Guiboles (La Jambe) | **25** | **30 (35)** | **0-4-2** | **7-0-0** | +4,2 (3 légendes) | +1,6 | +7,2 (+5,3) |
| Les Érudits de Vifs-Poings (Hugo) | 19 | 25 (28) | 2-4-1 | 3-0-3 | **+9,4** | −0,3 | +1,2 (−2,5) |
| Les Chiens d'la Casse (WDM) | 10 | 20 (20) | **0-7-1** | 1-0-4 | +5,6 | +0,8 | −0,9 (−5,0) |
| Chaos Gringos (Akoli) | 8 | 19 (20) | 0-2-3 | 2-0-6 | +7,7 | +1,7 | −0,5 (−4,3) |
| Groslard (ordinateur) | 12 | 7 | 1-3-0 | 2-0-7 | – | −0,7 | – |
| Sylvebrune (ordinateur) | 15 | 9 (4) | 1-3-1 | 3-0-5 | – | +0,3 | – |

Lecture : « Rejoué avec l'effectif d'aujourd'hui » = les points moyens si on rejouait les 13 mêmes matchs avec les effectifs de fin de saison (± 4 points de hasard).
Un écart avec les points réels vient du hasard OU d'un effectif qui a changé en route ; les matchs serrés, eux, ne dépendent que du hasard (un match serré se joue presque à pile ou face).

### Petits portraits (sans méchanceté)
- **Les Tataneurs (Xenicle), 1ers.** Ont gagné grâce à la meilleure composition de la ligue (deux piliers, une défense de fer : 17 buts encaissés), un préparateur excellent, et pas un seul match serré perdu. Leur effectif de fin de saison est moins fort que celui du début (des départs, Nyssar tombé à la J10) : pour la saison 2, il faudra le reconstruire.
- **Les pigeons fringants (City Bird), 2es.** Le meilleur bilan de la ligue dans les matchs serrés (3 gagnés sur 6) : la chance a souri, et le stratège excellent a été bien utilisé. Leur composition actuelle fait un peu moins bien que la composition automatique quand ils ne jouent pas la Nuée. Avec l'effectif d'aujourd'hui, ils seraient plutôt 4es.
- **Les Guiboles (La Jambe), 3es.** L'effectif le plus fort aujourd'hui (rejoué, il est 1er 3 fois sur 4) et le plus gros investissement (151 po au mercato, 3 légendes, dont 2 arrivées à la toute fin). Ont perdu le titre à cause de la malchance : **aucune victoire dans les 6 matchs serrés**, alors que les 7 matchs nets ont tous été gagnés. Favoris de la saison 2.
- **Les Érudits de Vifs-Poings (Hugo), 4es.** Hugo Vifs-Poings est la légende qui pèse le plus de toute la ligue. Le club a essayé 9 plans différents en 13 matchs : c'est amusant, mais ça n'a rien rapporté. Aujourd'hui, 2e effectif de la ligue : à surveiller en saison 2.
- **Les Chiens d'la Casse (WDM), 7es.** Les plus malchanceux : **7 nuls en 8 matchs serrés**. Leur effectif a peu changé pendant la saison, donc le calcul est fiable : avec la même équipe, une saison « normale » rapporte environ 20 points (4e place en moyenne). 10 points, c'est presque le pire tirage possible.
- **Chaos Gringos (Akoli), 8es.** L'effectif de départ le plus faible, 3 joueurs sacrifiés dans le pacte du Chaos (J9), le moins dépensé au mercato (55 po) mais 155 po mis dans le stade (buvette 2, tribunes 1), et pas de réussite (0 victoire en 5 matchs serrés ; les 4 fois où ils contraient le plan adverse, ils ont perdu). Bonne nouvelle : avec les recrues du Chaos et Grexouille, l'effectif d'aujourd'hui vaut un milieu de tableau (~19 points rejoués).

---

## 2. Le rattrapage marche-t-il ?

### La réponse courte : **non, pas assez.** Les derniers de la saison 1 restent derniers en saison 2.
Saison 2 simulée avec le code du Labo (copie figée `dd5bda5`), amis joués par un « acheteur raisonnable » (pilote automatique + une mise par mercato sur le joueur qui renforce son poste le plus faible, loterie et joker de la Cuillère pris), 200 saisons :

| Club | Rang S1 | Rang S2 moyen | 1re moitié (4 premiers) | Titre | Dernier | 3 premiers des amis |
|---|---|---|---|---|---|---|
| Les Guiboles | 2 | **1,8** | 96 % | **51 %** | 0 % | 93 % |
| Les Érudits | 4 | **2,2** | 94 % | 36 % | 0 % | 90 % |
| Les Tataneurs | 1-3 | 3,7 | 70 % | 8 % | 2 % | 55 % |
| Les pigeons fringants | 1-2 | 4,2 | 60 % | 5 % | 3 % | 45 % |
| Sylvebrune (ordinateur) | 5 | 5,1 | 32 % | 1 % | 6 % | – |
| Groslard (ordinateur) | 6 | 5,9 | 22 % | 0 % | 11 % | – |
| **Les Chiens d'la Casse** | 7 | **6,1** | **20 %** | **1 %** | 22 % | **12 %** |
| **Chaos Gringos (Greg's)** | 8 | **7,0** | **6 %** | **0 %** | **57 %** | **2 %** |

(Avec le pilote automatique seul, ou avec un acheteur qui utilise aussi les offres privées du chineur : mêmes résultats à ±1 point près — Chiens + Chaos : 13 à 16 % de chances d'être dans la 1re moitié, titre 0 à 2 %.)

**Pourquoi ?** Au début de la saison 2, les titulaires des Guiboles valent 80 de moyenne, ceux des Chiens et de Chaos 71 : **9 points de note d'écart**.
Un point de note sur les 6 titulaires vaut ≈ +0,8 point au classement par saison (mesuré) : l'écart vaut donc ≈ 7 points de classement, plus que tous les rattrapages réunis.
L'écart se resserre tout seul (fin de saison 2 : 85 contre 78-80) parce que **les joueurs faibles progressent plus vite** (ils sont loin de leur plafond : +9 de note en une saison chez Chaos contre +5 aux Guiboles). C'est le seul rattrapage qui pèse vraiment… mais il faut 2 à 3 saisons.

### Quel mécanisme de rattrapage pèse quoi ?
On a coupé chaque mécanisme, un par un, et rejoué (60 saisons par mécanisme, 150 pour « tous ») :

| Mécanisme coupé | Chiens + Chaos : rang moyen S2 | 1re moitié | Points S2 (Chiens + Chaos, moyenne) |
|---|---|---|---|
| aucun (le jeu actuel) | 6,56 | 13 % | 13,4 |
| **tous les rattrapages coupés** | 6,69 | 9 % | 12,7 |
| la cible dans le dos (+5 % contre un premier qui s'envole) | 6,83 | 12 % | 12,2 |
| le « petit a faim » (offre privée en plus, −10 %) | 6,70 | 8 % | 12,6 |
| le joker de la Cuillère de bois | 6,70 | 11 % | 13,0 |
| la loterie des jeunes | 6,70 | 8 % | 13,4 |
| la Lanterne rouge (pépite, revanche) | 6,63 | 11 % | 13,2 |
| la prime de solidarité et le fonds de soutien | 6,58 | 10 % | 13,3 |
| les vedettes du champion plus chères | 6,46 | 16 % | 13,7 |
| la draft des espoirs | 6,33 | 15 % | 14,1 |
| les primes de fin de saison (toutes à 35 po au lieu de 60 → 22) | 6,41 | 14 % | 14,0 |
| **l'ordinateur « fair-play »** (il se renforce quand les amis le battent) | **5,22** | **24 %** | **18,1** |
| *Proposition : les clubs de la 2e moitié progressent ×1,5 à l'entraînement* | 6,35 | 18 % | 14,6 |
| *Proposition : … ×2* | **5,84** | **25 %** | **15,8** |

**Tous les rattrapages ensemble valent à peine +0,7 point par saison pour les clubs du bas** (et coûtent 1 à 2 points au premier). Pris un par un, aucun ne sort du hasard des mesures (± 0,25 de rang, ± 1 point).
Les moins inutiles : la cible dans le dos, le « petit a faim » et la loterie des jeunes ; **la draft des espoirs ne change rien en saison 2** (ce sont des jeunes à 60-65 de note : ils serviront dans 2 ou 3 saisons) ;
**l'argent ne sert à rien** pour remonter : à la fin de la saison 2, Chiens et Chaos ont 150 à 450 po en caisse, mais le marché (réglé 5 points sous le niveau de la ligue, et fermé entre deux mercatos) n'a rien à leur vendre qui soit meilleur que leurs titulaires.

### Comparaison avec l'appli actuelle (main)
Avec le code de l'appli, Chiens + Chaos remontent beaucoup plus (rang moyen 4,6 à 5,0, 1re moitié 32 à 43 %)… mais **surtout parce que les deux clubs de l'ordinateur s'effondrent** (Groslard et Sylvebrune finissent 7e et 8e, titulaires à 68 de note).
**Entre amis seulement**, la différence est petite : les Chiens et Chaos finissent dans les 3 premiers des amis 12 à 24 % du temps avec l'appli, 2 à 12 % avec le Labo.
**Le vrai frein, c'est l'ordinateur « fair-play »** : quand il se renforce après avoir été battu, ce sont surtout les derniers qu'il bat (sans lui : +4,7 points pour Chiens et Chaos, 24 % de chances d'être dans la 1re moitié au lieu de 13 %). Entre amis, il ne change rien.
Le Labo a rendu l'ordinateur plus coriace (c'était voulu), et il a fermé le marché commun entre deux mercatos (voulu aussi : on garde ses joueurs) : l'un et l'autre enlèvent les « marches » sur lesquelles les derniers remontaient.

### Recommandations (réglages chiffrés)
1. **Accepter que le rattrapage prenne 2 saisons**, et le dire aux amis : la progression des joueurs ferme l'écart (9 points de note → 5 en une saison).
2. **Faire progresser plus vite les clubs de la seconde moitié du classement précédent** (un rattrapage invisible, qui ne casse pas l'attachement aux joueurs) : mesuré : **×2 sur la vitesse d'entraînement** (`PROG_K.base`) pour les amis de la seconde moitié du classement final de la saison précédente, pendant toute la saison suivante → Chiens + Chaos passent de 13,4 à **15,8 points**, de 13 % à **25 %** de chances d'être dans la 1re moitié, de 7 % à **17 %** de finir dans les 3 premiers des amis ; la note de leurs titulaires monte de 78,3 à 81,8 (les Guiboles restent à 84,4, le titre leur échappe un peu plus souvent). ×1,5 ne suffit pas (+1,2 point). Les plafonds ne bougent pas : pas de mythril plus rapide, on rattrape seulement plus vite.
   Ça fait **plus que tous les rattrapages actuels réunis**. Pour le raconter : « un entraîneur adjoint vient prêter main-forte aux clubs du bas ».
2b. **Adoucir l'ordinateur fair-play contre les derniers** : qu'il ne se renforce que contre les amis de la 1re moitié du classement (`retardIA` ne compte que les matchs contre eux).
3. **Rendre l'argent utile aux derniers** : au grand mercato de mi-saison, une pépite réservée aux 2 derniers du classement (cadre or, à leur prix plancher), ou la priorité de la Lanterne rouge étendue aux 2 derniers pour toute la saison.
4. **Renforcer la loterie des jeunes** (le seul mécanisme qui a un effet visible) : note visée médiane −2 au lieu de −6 pour le dernier (`jeuneLoterie`), pour un jeune titulaire tout de suite.
5. Ne pas compter sur la draft des espoirs pour la saison 2 : elle sert le long terme (c'est très bien ainsi).

---

## 3. Les infrastructures rapportent-elles ?

### Ce qu'elles coûtent et rapportent (par niveau, en plus du niveau précédent)
Un club joue ≈ **18,7 matchs par saison** (amical, 14 de ligue, coupe, Semaine du Gourdin), dont **9,3 à domicile** (mesuré).

| Installation | Niv. 1 | Niv. 2 | Niv. 3 | Niv. 4 | Niv. 5 |
|---|---|---|---|---|---|
| **Tribunes** : coût | 45 | 95 | 170 | 320 | 600 |
| rapporte par saison (+5/+6/+7/+8/+10 po par match à domicile) | +46 | +56 | +65 | +74 | +93 |
| **remboursé en** | **1 saison** | **1,7** | **2,6** | 4,3 | 6,5 |
| **Buvette** : coût | 35 | 75 | 140 | 280 | 520 |
| rapporte par saison (+2/+2/+3/+3/+4 po par match) | +37 | +37 | +56 | +56 | +75 |
| **remboursé en** | **0,9 saison** | **2** | **2,5** | 5 | 6,9 |
| **Terrain** : coût | 50 | 110 | 190 | 340 | 640 |
| progrès à l'entraînement | ×1,06 | ×1,12 | ×1,20 | ×1,28 | ×1,36 |
| **Infirmerie** : coût | 40 | 90 | 160 | 300 | 560 |
| blessures écourtées (chance par semaine) | +10 % | +20 % | +30 % | +40 % | +50 % |

- **Terrain** : mesuré sur les 6 effectifs réels, le niveau 2 (160 po) donne **+0,4 point de note par titulaire et par saison** (un titulaire gagne ≈ 7 points de note par saison sans terrain, 7,4 avec). Ça fait ≈ +0,3 point au classement la 1re saison, et ça s'accumule (≈ +2 points sur 3 saisons). Petit, parce que la progression est surtout bornée par le plafond de chaque joueur.
- **Infirmerie** (niveaux 1+2, 130 po) : **−14 % de jours de blessure** (−3,3 jours de blessure par saison).
- Les installations n'ont **aucun effet direct sur les matchs** ; elles augmentent l'attractivité (+5 par niveau, jusqu'à 35 : une offre privée de plus aux paliers 32 et 60).

### Jumeaux sur 3 saisons (les Chiens, sans installation et 250 po au départ, 30 tirages)
| Choix au début de la saison 2 | Points sur 3 saisons (écart avec « garder l'argent ») | Caisse à la fin de la saison 4 | Note des titulaires fin S4 |
|---|---|---|---|
| Garder l'argent pour des joueurs | 51,4 pts (référence) | 257 po | 82,4 |
| Tribunes 1+2 (140 po) | +2,9 ± 1,9 | **+123 po** | +0,8 |
| Buvette 1+2 (110 po) | +6,1 ± 1,9 | +70 po | +0,5 |
| Infirmerie 1+2 (130 po) | +3,5 ± 1,7 | −41 po | +0,4 |
| Terrain 1+2 (160 po) | +3,2 ± 2,1 | −76 po | +0,3 |

**Verdict : oui, c'est un vrai choix, et à partir de la saison 2 c'est même le meilleur usage de l'argent.** Construire n'a jamais fait moins bien que garder l'argent (+3 à +6 points sur 3 saisons, à ±2 près),
parce que l'argent gardé ne trouve presque rien de mieux à acheter (le marché reste sous le niveau des titulaires) et que les achats-renvois cassent l'effectif.
**Tribunes et buvette niveaux 1 à 3 se remboursent en 1 à 2,5 saisons** : à faire. Les niveaux 4 et 5 (4 à 7 saisons) sont des trophées pour clubs riches.
En revanche, **en saison 1, quand la caisse est vide, acheter des joueurs passe avant** (chez les amis, l'argent dépensé au mercato suit les points : corrélation 0,69 ; les installations, non : −0,24).
Chaos Gringos l'a appris à ses dépens : 155 po dans le stade en saison 1, l'effectif le plus faible.

**Recommandation :** rien d'urgent. Si Juju veut rendre le terrain plus attirant : doubler son effet (`TERRAIN_K` = 1 / 1,12 / 1,24 / 1,36 / 1,48 / 1,60), ce qui donnerait ≈ +0,8 point de note par titulaire et par saison au niveau 2 (sans toucher aux plafonds, donc sans « mythril trop vite »).

---

## Fichiers
- `labo10/analyse/lib.js` : chargement du moteur (dossier au choix).
- Question 1 : `q1_rejouer.js` (rejeux), `q1_analyse.js` (tableaux), `q1_plans.js` (qui a contré qui) ; résultats `q1_main.txt` (moteur de l'appli), `q1_labo.txt` (moteur du Labo), `q1_plans.txt`.
- Question 2 : `q2_saison2.js` (saisons 2 : pilote / acheteur, variantes sans un mécanisme), `q2_saison2b.js` (acheteur qui utilise aussi le chineur), `q2_analyse.js` ; résultats `q2/*.json` ; lancement `q_lancer_fige.sh`.
- Question 3 : `q3_infra.js` (jumeaux), `q3_analyse.js`, `q3_terrain.js` (progrès du terrain), `q_valeur_note.js` (ce que vaut un point de note) ; résultats `q3/*.txt`.
- Les mesures « Labo » ont été faites sur une copie figée du commit `dd5bda5` (d'autres travaux modifiaient le Labo en même temps).
