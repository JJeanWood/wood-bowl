# Pronostics : la gazette et la barre « Vos chances » sont-elles justes ? (23/12)

Branche `pronostics` (partie de `labo-10`). Outils : `labo10/prono/`. Test : `multijoueur/test_pronostic.js`.

## En deux mots

- La mesure « annoncé 52 % → réel 40 % » (`labo10/mesure_registre.txt`) datait d'AVANT le calibrage du 18-19/12 (`labo10/calibrage_gazette.md`).
  Sur le code d'aujourd'hui, la gazette n'avait plus ce trou : en moyenne elle tombait déjà à 1 ou 2 points près. L'outil `mesure_registre.js` lui-même
  ne mesurait plus rien (il lisait `S.pronos`, devenu `regP` le 21/12).
- Il restait pourtant de vraies erreurs, et elles avaient des CAUSES. Quatre ont été trouvées et corrigées à la source (aucune table de recalage) :
  1. **le bonus propre du plan** comptait dans le pourcentage alors qu'il ne prédit rien ;
  2. **les pouvoirs des légendes** n'étaient presque pas comptés (un club était sous-estimé de 7 à 11 points à chaque match) ;
  3. **les matchs brutaux ou à arbitre acheté** sont plus hasardeux que la courbe ne le disait ;
  4. **la barre « Vos chances » contre un ami** était trop SOMBRE (36 % de victoires annoncées pour 40,5 % réelles, 49 % de défaites pour 40,5 %).
- Ce qui n'est PAS réglé : dans la saison 2 simulée de la vraie ligue, la courbe reste trop sûre d'elle pour les grands favoris (annoncé 81 → réel 76-79, annoncé 67 → réel 63-65 ; c'était déjà le cas avant, à 1 point près),
  alors que dans une ligue neuve simulée elle est un peu trop timide (annoncé 81 → réel 83-84, annoncé 93 → réel 97). Les deux écarts sont de sens contraire : aucune table
  de recalage ne peut corriger les deux à la fois, et je n'ai pas trouvé la cause de cette différence. L'objectif « 3 points dans chaque tranche » est
  tenu en solo pour le club du joueur (pire écart 2,5 sur la validation), presque en ligue neuve (tout sous 3 sauf la tranche 90 % et plus), PAS dans la vraie ligue simulée
  (pire écart 5,7, contre 4,6 avant : pas mieux par tranche, mais le biais club par club tombe de 3,1 à 1,4 points).

## Les sources de pronostic (elles ne font pas le même calcul)

| Où | Calcul | Quand |
|---|---|---|
| Gazette, page « Pourquoi ? », phrase « on vous la donnait 62 fois sur 100 », courbe des chances | `expliquerMatch` : somme des facteurs notés au coup d'envoi (`notes(c,rec)` + `noterHorsForce`), en « z », puis la courbe `chancesZ` | après le match |
| Registre des pronostics (Club, Commissaire) | recopie les trois pourcentages de la gazette (`noterProno`) | après le match |
| Barre « Vos chances », « meilleur réglage », écarts sur les disques | `pronostic` : rejoue le vrai match 200 fois sur des copies, les ordres adverses tirés par `optsAdvPronostic` | avant le match |
| Bouton « Jouer », éclaireur | plus aucun pourcentage (retirés le 21/12) ; l'éclaireur donne des tendances | – |

La gazette est une FORMULE (elle peut oublier quelque chose) ; la barre est une SIMULATION (elle n'oublie rien du moteur, mais elle doit deviner l'adversaire).

## Comment j'ai mesuré

`labo10/prono/charge.js` charge le moteur et pose un mouchard sur `simMatch` : pour chaque vrai match et chaque camp, le pourcentage de la gazette, le z,
la tension, chaque facteur, la consigne, le pot-de-vin, le résultat. Avec `BARRE=N`, la barre est relevée pour chaque club humain juste avant l'entraînement
de la journée. Rien n'est tiré dans le hasard du match (vérifié : mêmes résultats avec et sans).

- **Solo** (`solo.js`) : 300 parties de 2 saisons ; le « joueur » prend l'entraînement conseillé, la composition du coach, et change de plan et de consigne de temps en temps.
- **Ligue neuve** (`ligue.js`, copie de `labo10/cap/sim.js`) : ligues de 8 clubs (6 amis au pilote automatique + gestion raisonnable, 2 ordinateur), 4 saisons.
- **Vraie ligue** : le fichier du 21/12, saison 2 simulée. Le harnais applique les mêmes migrations que le serveur (maîtrise plafonnée, automatismes,
  capitaines…) : `labo10/cap/sim.js` ne le fait pas, ce qui change les résultats (voir « Ce qui reste imparfait »).
- **Deux jeux de graines** : RÉGLAGE (solo 1000-1149 et 2000-2149, ligues 1-60, vraie ligue 1-120) pour chercher et régler ; VALIDATION (solo 51000… et 52000…,
  ligues 5001-5040, vraie ligue 7001-7080) pour vérifier. Le test automatique utilise un troisième jeu (solo 70001…, ligues 90001…).
- Pour chercher les causes : régression (victoire / nul / défaite) sur les facteurs. Si la formule est juste, tous les facteurs ont le même coefficient (≈ 10).

## Les causes

### 1. Le bonus propre du plan ne prédit rien
`notes()` note l'attaque et la défense du plan au coup d'envoi (Jeu au sol ×1,06 / ×1,01, Bélier ×1,16 le premier quart, Commando ×1,35…) et la gazette
l'ajoutait au z : jusqu'à +8 points annoncés pour un Jeu au sol, bien plus pour une signature au départ canon. Or :

| Coefficient mesuré (jeu de réglage) | ligue neuve | vraie ligue | solo |
|---|---|---|---|
| tous les autres facteurs réunis | 10,6 ± 0,1 | 9,8 ± 0,2 | 8,7 ± 0,1 |
| le bonus propre du plan | 0,0 ± 0,7 | −0,8 ± 1,0 | −0,3 ± 0,6 |

Normal : les plans sont équilibrés par construction (48-52 %, `labo10/reequilibrage_plans.md`), leurs bonus se paient ailleurs, et plusieurs ne durent
qu'un quart de match. Ce facteur n'ajoutait que du bruit (± 4 points) et de l'optimisme pour qui choisit un plan « à gros bonus ».
**Correction** : `CHANCES_K.plan = 0`, le bonus propre du plan ne compte plus dans le pourcentage. Le duel des plans (le contre) compte toujours (coefficient mesuré 8,6 à 9,4).

### 2. Les pouvoirs des légendes
Régression par club sur la vraie ligue : les Érudits étaient sous-estimés de 7 à 11 points à CHAQUE match, les Guiboles de 4 à 6, les deux clubs de
l'ordinateur surestimés de 4 à 5. Point commun : les légendes. Leur pouvoir agit pendant le match, pas par l'attaque et la défense du coup d'envoi.
Mesure (`pouvoirs.js`, 161 000 matchs) : chaque pouvoir donné à un titulaire de chaque club de la vraie ligue, mêmes matchs avec et sans, et ce que la gazette en voyait.

| Pouvoir | chances oubliées par la gazette (logit) | | Pouvoir | |
|---|---|---|---|---|
| delire | +0,80 | | souffle | +0,18 |
| millebras | +0,56 | | roublard | +0,17 |
| festin | +0,24 | | chapardage | +0,15 |
| sangfroid | +0,23 | | metamorphose | +0,11 |
| loup | +0,22 | | envol | +0,10 |
| filou | +0,19 | | rempart −0,13, carapace −0,10, sang −0,10, capitaine −0,08 | (comptés en trop) |

Les 21 autres pouvoirs : moins de 0,08, laissés tels quels. S'y ajoute un petit effet commun à toute légende sur le terrain (+0,06 à +0,09 dans les trois contextes).
**Correction** : `POUVOIR_Z` et `LEGENDE_Z`, ajoutés au facteur « Peuples, piliers et légendes » de l'explication (`noterHorsForce`).
« delire » a été ramené de 0,072 à 0,042 d'après la saison 2 simulée de la vraie ligue (jeu de réglage) : mesuré en duel il surestimait le club porteur
(ce pouvoir est fort chez un outsider, faible chez un favori : un poids fixe reste une approximation).

### 3. Brutalité et arbitre acheté : plus de hasard
Une consigne brutale ou un pot-de-vin aplatit la courbe (coefficient du z : −0,8 par camp brutal, −0,5 par pot-de-vin, sur ≈ 9,7).
**Correction** : `CHANCES_K.brutal` et `CHANCES_K.pot` réduisent la pente (`chancesHasard`) : le favori l'est un peu moins dans un match rude.

### 4. La courbe elle-même
`CHANCES_ECHELLE = 1,14` avait été réglée le 18/12 avec le tir « moins comprimé » (`MATCH_K.comp` .9), revenu à .6 le 21/12, et avant la maîtrise, le collectif,
le capitaine et les styles. Courbe remesurée (`CHANCES_K` : pente 9,66, part du nul selon la tension et l'écart), à poids égal entre les trois contextes.
La recalibration « au-dessus de 75 % » du 17/12, elle, avait déjà été retirée le 18/12 (elle compensait le biais corrigé ce jour-là).

### 5. V + N + D = 100
Les trois pourcentages étaient arrondis chacun de son côté (99 ou 101 de temps en temps). `pctVND` : arrondi au plus fort reste, toujours 100.

### 6. La barre « Vos chances » contre un ami
Contre l'ordinateur la barre est juste en moyenne (solo : 35,3 % annoncés / 34,9 % réels ; vraie ligue : 53 / 53). Contre un AMI elle était trop sombre.
`optsAdvPronostic` lui prêtait les manies de l'ordinateur (marquage de votre meilleur joueur, pot-de-vin, préparation du match), un plan tiré parmi TOUS
les plans du jeu et une consigne brutale une fois sur trois.
**Correction** (voir le tableau de la barre plus bas, et sa réserve) : un coach sans a priori (ni marquage ni pot-de-vin), un plan et une consigne tirés d'après ce que tout le monde l'a vu jouer (ses 10 derniers
matchs de l'historique public) sur un fond de plans de base, et le plan qui contre votre plan habituel pèse davantage (`PRONO_K.contre`).
`PRONO_K.ami = 'hasard'` rend l'ancien tirage.

Fausse piste, gardée parce qu'elle est juste sur le fond : dans une ligue MIGRÉE, la vraie maîtrise a été plafonnée à 60 le jour de la migration, mais
l'estimation de la maîtrise adverse rejouait tout l'historique sans plafond. `maitriseEstimeeProno` (barre seulement) rejoue avec le plafond
(`S.maitDepuis`, posé à la migration ; `daterMaitrise` le retrouve pour une ligue déjà migrée). Effet mesuré sur la barre : 0,1 point, ce n'était pas la cause.

## Avant / après

Chaque case : annoncé / réel (en %) pour la tranche de VICTOIRE annoncée du registre, clubs humains, matchs de championnat. Entre parenthèses : moins de 300 matchs.
« Pire écart » : le plus grand écart parmi toutes les tranches (victoire, nul, défaite) d'au moins 300 matchs.
« Avant » = `labo-10` (1c77f30) ; « après » = cette branche. Mêmes graines avant et après.

### Jeu de RÉGLAGE
| | matchs | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75-90 | 90+ | victoires (annoncé/réel) | défaites | pire écart |
|---|---|---|---|---|---|---|---|---|---|---|---|
| solo, le club du joueur — avant | 6000 | 6/7 | 22/21 | 37/35 | 52/49 | 66/64 | 81/75 | (93/83) | 35,4/33,8 | 49,0/49,8 | 5,8 |
| solo, le club du joueur — après | 6000 | 7/7 | 22/20 | 37/36 | 52/52 | 66/64 | 80/80 | – | 34,8/33,8 | 48,1/49,8 | 4,1 |
| solo, le joueur à domicile — avant | 3000 | 6/8 | 22/21 | 37/36 | 52/52 | 67/64 | 81/75 | – | 44,1/42,7 | 39,6/39,7 | 6,7 |
| solo, le joueur à domicile — après | 3000 | 7/8 | 22/20 | 37/37 | 52/53 | 66/65 | (80/80) | – | 43,2/42,7 | 39,0/39,7 | 4,3 |
| solo, le joueur à l'extérieur — avant | 3000 | 6/6 | 22/21 | 37/34 | 52/44 | (66/63) | (80/78) | – | 26,6/24,8 | 58,4/59,8 | 7,0 |
| solo, le joueur à l'extérieur — après | 3000 | 7/6 | 22/19 | 37/34 | 51/49 | (66/64) | – | – | 26,3/24,8 | 57,2/59,8 | 5,7 |
| solo, ordinateur contre ordinateur — avant | 24000 | 8/9 | 22/23 | 37/37 | 52/50 | 67/61 | 81/77 | 93/89 | 41,6/40,5 | 41,6/40,5 | 10,5 |
| solo, ordinateur contre ordinateur — après | 24000 | 9/9 | 22/22 | 37/37 | 52/51 | 66/65 | 81/83 | 93/94 | 40,7/40,5 | 40,7/40,5 | 3,0 |
| ligue neuve, les amis — avant | 24480 | 9/7 | 22/22 | 37/38 | 52/55 | 67/70 | 81/84 | 93/94 | 41,5/42,5 | 42,3/42,0 | 3,2 |
| ligue neuve, les amis — après | 24480 | 9/7 | 22/22 | 37/37 | 52/54 | 67/70 | 81/84 | 93/95 | 41,4/42,5 | 42,0/42,0 | 3,8 |
| ligue neuve, amis à domicile — avant | 12239 | 9/9 | 23/22 | 37/39 | 52/56 | 67/70 | 81/85 | 93/94 | 51,4/53,7 | 32,4/30,8 | 3,7 |
| ligue neuve, amis à domicile — après | 12239 | 9/9 | 22/23 | 37/39 | 52/55 | 67/71 | 81/85 | 93/95 | 51,3/53,7 | 32,2/30,8 | 4,1 |
| ligue neuve, amis à l'extérieur — avant | 12241 | 9/6 | 22/21 | 37/36 | 51/54 | 66/67 | 80/82 | – | 31,5/31,3 | 52,2/53,2 | 2,7 |
| ligue neuve, amis à l'extérieur — après | 12241 | 8/6 | 22/21 | 37/36 | 51/53 | 66/69 | 80/82 | – | 31,5/31,3 | 51,9/53,2 | 3,7 |
| ligue neuve, ami contre ami — avant | 17514 | 9/7 | 22/20 | 37/37 | 52/53 | 67/70 | 81/84 | 93/92 | 41,9/42,3 | 41,9/42,3 | 3,3 |
| ligue neuve, ami contre ami — après | 17514 | 9/7 | 22/21 | 37/36 | 52/53 | 67/71 | 81/84 | 93/94 | 41,8/42,3 | 41,8/42,3 | 4,1 |
| ligue neuve, ami contre ordinateur — avant | 6966 | 8/7 | 22/24 | 37/39 | 52/59 | 67/68 | 81/84 | (93/99) | 40,4/42,9 | 43,4/41,2 | 7,9 |
| ligue neuve, ami contre ordinateur — après | 6966 | 8/7 | 22/24 | 37/40 | 52/57 | 67/70 | 81/85 | (92/97) | 40,5/42,9 | 42,8/41,2 | 5,1 |
| ligue neuve, ami favori (≥ 50 %) — avant | 9019 | – | – | – | 54/58 | 67/70 | 81/84 | 93/94 | 68,1/71,2 | 17,0/15,1 | 4,0 |
| ligue neuve, ami favori (≥ 50 %) — après | 9049 | – | – | – | 54/57 | 67/70 | 81/84 | 93/95 | 68,2/71,5 | 16,7/15,0 | 3,8 |
| ligue neuve, ami outsider (< 35 %) — avant | 10710 | 9/7 | 22/22 | 32/33 | – | – | – | – | 18,8/18,1 | 65,6/66,9 | 2,4 |
| ligue neuve, ami outsider (< 35 %) — après | 10725 | 9/7 | 22/22 | 32/32 | – | – | – | – | 18,6/17,8 | 65,4/67,2 | 3,0 |
| vraie ligue S2, les amis — avant | 12240 | 9/12 | 22/26 | 37/40 | 52/51 | 67/65 | 81/81 | (93/91) | 43,4/44,5 | 40,4/38,5 | 5,6 |
| vraie ligue S2, les amis — après | 12240 | 8/11 | 22/25 | 37/37 | 52/52 | 67/64 | 81/81 | (93/90) | 44,0/44,5 | 40,1/38,5 | 5,6 |
| vraie ligue S2, amis à domicile — avant | 6149 | (8/13) | 23/27 | 37/38 | 52/51 | 67/65 | 81/81 | (93/91) | 53,7/53,7 | 30,3/29,5 | 4,8 |
| vraie ligue S2, amis à domicile — après | 6149 | (8/13) | 23/27 | 37/36 | 52/53 | 67/64 | 81/81 | (93/89) | 53,9/53,7 | 30,4/29,5 | 4,9 |
| vraie ligue S2, amis à l'extérieur — avant | 6091 | 9/11 | 22/25 | 36/41 | 51/51 | 66/64 | (81/77) | – | 33,0/35,2 | 50,5/47,6 | 5,8 |
| vraie ligue S2, amis à l'extérieur — après | 6091 | 8/10 | 22/25 | 37/38 | 51/51 | 66/66 | (81/80) | – | 34,0/35,2 | 49,8/47,6 | 5,9 |
| vraie ligue S2, ami contre ami — avant | 8768 | 9/11 | 22/24 | 37/38 | 52/49 | 66/61 | 81/79 | (94/90) | 42,0/41,5 | 42,0/41,5 | 5,4 |
| vraie ligue S2, ami contre ami — après | 8768 | 8/10 | 22/25 | 37/36 | 52/50 | 66/61 | 81/80 | (94/88) | 42,2/41,5 | 42,2/41,5 | 5,6 |
| vraie ligue S2, ami contre ordinateur — avant | 3472 | (9/14) | 23/29 | 37/44 | 52/56 | 67/72 | 80/83 | – | 46,9/52,2 | 36,3/31,1 | 7,7 |
| vraie ligue S2, ami contre ordinateur — après | 3472 | (9/13) | 23/28 | 37/40 | 52/56 | 67/71 | 81/84 | – | 48,7/52,2 | 34,7/31,1 | 5,9 |

### Jeu de VALIDATION (graines jamais utilisées pour régler)
| | matchs | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75-90 | 90+ | victoires (annoncé/réel) | défaites | pire écart |
|---|---|---|---|---|---|---|---|---|---|---|---|
| solo, le club du joueur — avant | 6000 | 7/7 | 22/23 | 37/35 | 52/49 | 66/66 | 81/78 | (93/93) | 35,9/35,1 | 48,2/47,8 | 2,9 |
| solo, le club du joueur — après | 6000 | 7/7 | 22/21 | 37/35 | 51/51 | 66/67 | 80/83 | – | 35,2/35,1 | 47,3/47,8 | 2,5 |
| solo, le joueur à domicile — avant | 3000 | 7/7 | 22/24 | 37/33 | 52/52 | 67/67 | 81/79 | – | 44,6/43,9 | 38,9/38,5 | 4,0 |
| solo, le joueur à domicile — après | 3000 | 7/7 | 22/22 | 37/34 | 52/54 | 66/68 | (80/83) | – | 43,7/43,9 | 38,3/38,5 | 3,7 |
| solo, le joueur à l'extérieur — avant | 3000 | 7/8 | 22/22 | 37/36 | 51/44 | (66/63) | (80/76) | – | 27,2/26,3 | 57,5/57,1 | 7,0 |
| solo, le joueur à l'extérieur — après | 3000 | 7/8 | 22/21 | 36/36 | 51/47 | (66/66) | – | – | 26,8/26,3 | 56,4/57,1 | 3,7 |
| solo, ordinateur contre ordinateur — avant | 24000 | 8/10 | 22/23 | 37/37 | 52/50 | 67/64 | 81/78 | 93/89 | 41,6/41,0 | 41,6/41,0 | 8,2 |
| solo, ordinateur contre ordinateur — après | 24000 | 9/10 | 22/22 | 37/37 | 52/52 | 67/68 | 81/81 | 93/92 | 40,7/41,0 | 40,7/41,0 | 7,9 |
| ligue neuve, les amis — avant | 16320 | 9/7 | 22/22 | 37/37 | 52/53 | 67/67 | 81/84 | 93/97 | 41,8/42,1 | 42,1/41,6 | 3,8 |
| ligue neuve, les amis — après | 16320 | 9/7 | 22/22 | 37/37 | 52/53 | 67/68 | 81/83 | 93/97 | 41,8/42,1 | 41,8/41,6 | 4,1 |
| ligue neuve, amis à domicile — avant | 8136 | 9/9 | 22/22 | 37/38 | 52/53 | 67/68 | 81/85 | (93/97) | 51,9/53,2 | 31,9/30,5 | 3,6 |
| ligue neuve, amis à domicile — après | 8136 | 9/10 | 22/22 | 37/38 | 52/53 | 67/69 | 81/84 | (93/97) | 51,9/53,2 | 31,7/30,5 | 2,5 |
| ligue neuve, amis à l'extérieur — avant | 8184 | 9/6 | 22/22 | 36/36 | 51/53 | 66/64 | (81/80) | – | 31,7/31,1 | 52,2/52,6 | 3,8 |
| ligue neuve, amis à l'extérieur — après | 8184 | 8/6 | 22/22 | 37/36 | 51/53 | 66/65 | (81/81) | – | 31,7/31,1 | 51,9/52,6 | 3,9 |
| ligue neuve, ami contre ami — avant | 11682 | 9/7 | 22/21 | 37/37 | 52/51 | 67/68 | 81/84 | (93/97) | 41,9/41,8 | 41,9/41,8 | 2,6 |
| ligue neuve, ami contre ami — après | 11682 | 9/7 | 22/21 | 37/36 | 52/52 | 67/68 | 81/83 | (93/97) | 41,8/41,8 | 41,8/41,8 | 1,7 |
| ligue neuve, ami contre ordinateur — avant | 4638 | 9/8 | 22/23 | 37/38 | 52/57 | 67/66 | 81/85 | (93/98) | 41,4/43,0 | 42,5/41,2 | 4,9 |
| ligue neuve, ami contre ordinateur — après | 4638 | 8/6 | 22/24 | 37/39 | 52/55 | 67/68 | 81/84 | (92/98) | 41,6/43,0 | 41,9/41,2 | 3,4 |
| ligue neuve, ami favori (≥ 50 %) — avant | 6205 | – | – | – | 54/56 | 67/67 | 81/84 | 93/97 | 68,0/69,7 | 17,1/15,2 | 3,8 |
| ligue neuve, ami favori (≥ 50 %) — après | 6190 | – | – | – | 54/55 | 67/68 | 81/83 | 93/97 | 68,3/69,8 | 16,7/15,3 | 4,1 |
| ligue neuve, ami outsider (< 35 %) — avant | 7113 | 9/7 | 22/22 | 32/33 | – | – | – | – | 18,8/18,4 | 65,7/66,4 | 3,3 |
| ligue neuve, ami outsider (< 35 %) — après | 7068 | 9/7 | 22/22 | 32/33 | – | – | – | – | 18,5/18,1 | 65,7/66,7 | 3,9 |
| vraie ligue S2, les amis — avant | 8160 | 9/10 | 22/26 | 37/39 | 52/52 | 67/66 | 81/80 | (94/91) | 43,8/45,0 | 39,9/38,4 | 4,6 |
| vraie ligue S2, les amis — après | 8160 | 9/11 | 22/25 | 37/37 | 52/53 | 67/65 | 81/79 | (93/90) | 44,4/45,0 | 39,7/38,4 | 5,7 |
| vraie ligue S2, amis à domicile — avant | 4105 | (8/10) | 23/29 | 38/39 | 52/52 | 67/66 | 81/80 | (94/94) | 54,3/54,7 | 29,7/29,1 | 5,8 |
| vraie ligue S2, amis à domicile — après | 4105 | (8/11) | 23/28 | 38/38 | 52/53 | 67/65 | 81/79 | (93/92) | 54,5/54,7 | 29,8/29,1 | 5,3 |
| vraie ligue S2, amis à l'extérieur — avant | 4055 | 9/10 | 22/26 | 37/39 | 51/53 | 66/66 | (80/78) | – | 33,2/35,1 | 50,3/47,9 | 5,1 |
| vraie ligue S2, amis à l'extérieur — après | 4055 | 9/10 | 22/24 | 37/37 | 51/53 | 66/64 | (81/77) | – | 34,2/35,1 | 49,7/47,9 | 6,1 |
| vraie ligue S2, ami contre ami — avant | 5842 | 9/10 | 22/25 | 37/37 | 52/50 | 67/65 | 81/77 | (94/90) | 42,0/41,8 | 42,0/41,8 | 4,7 |
| vraie ligue S2, ami contre ami — après | 5842 | 9/10 | 22/25 | 37/36 | 52/53 | 67/63 | 81/76 | (94/89) | 42,2/41,8 | 42,2/41,8 | 5,8 |
| vraie ligue S2, ami contre ordinateur — avant | 2318 | (9/10) | 22/31 | 37/44 | 52/55 | 67/69 | (80/85) | – | 48,4/53,0 | 34,8/30,0 | 8,5 |
| vraie ligue S2, ami contre ordinateur — après | 2318 | (9/13) | 22/28 | 37/42 | 52/54 | 67/67 | 80/85 | – | 50,0/53,0 | 33,5/30,0 | 9,2 |

### Vraie ligue, club par club (saison 2 simulée, % de victoires annoncé − réel)
Jeu de réglage :

| Club | victoires réelles | annoncé avant | écart | annoncé après | écart |
|---|---|---|---|---|---|
| Guiboles | 63,1 | 57,1 | -6,0 | 60,9 | -2,2 |
| Pigeons | 36,6 | 35,7 | -1,0 | 34,6 | -2,1 |
| Chiens | 41,8 | 44,8 | +3,0 | 42,8 | +1,0 |
| Chaos | 34,3 | 34,8 | +0,5 | 34,7 | +0,4 |
| Érudits | 52,2 | 45,6 | -6,6 | 51,7 | -0,5 |
| Tataneurs | 39,2 | 42,4 | +3,2 | 39,4 | +0,3 |
| Groslard (ordi) | 30,2 | 34,7 | +4,4 | 32,8 | +2,6 |
| Sylvebrune (ordi) | 35,0 | 39,4 | +4,4 | 38,6 | +3,7 |
écart moyen par club : avant 3,6 après 1,6

Jeu de validation :

| Club | victoires réelles | annoncé avant | écart | annoncé après | écart |
|---|---|---|---|---|---|
| Guiboles | 62,1 | 56,2 | -5,8 | 60,0 | -2,1 |
| Pigeons | 35,6 | 37,1 | +1,5 | 36,3 | +0,7 |
| Chiens | 43,6 | 44,8 | +1,2 | 42,7 | -0,9 |
| Chaos | 37,3 | 36,5 | -0,8 | 36,3 | -1,0 |
| Érudits | 51,5 | 46,4 | -5,1 | 51,9 | +0,4 |
| Tataneurs | 39,8 | 41,8 | +2,0 | 39,1 | -0,7 |
| Groslard (ordi) | 28,6 | 33,3 | +4,7 | 31,4 | +2,8 |
| Sylvebrune (ordi) | 35,0 | 38,3 | +3,3 | 37,8 | +2,8 |
écart moyen par club : avant 3,1 après 1,4

### La barre « Vos chances » (vraie ligue migrée, saison 2, 12 simulations, mêmes graines)
| Contre un ami (882 matchs) | victoires | nuls | défaites |
|---|---|---|---|
| réel | 40,5 | 19,0 | 40,5 |
| barre avant | 35,8 | 15,4 | 48,8 |
| barre après (ami « vu », sans contre probable) | 44,6 | 15,8 | 39,6 |
| barre après (réglage retenu, `PRONO_K.contre` 4) | 44,4 | 15,9 | 39,7 |
| barre après (`PRONO_K.contre` 10) | 44,0 | 16,0 | 40,1 |

Contre l'ordinateur (342 matchs), inchangé : barre 53,1 / 16,7 / 30,3, réel 52,9 / 18,1 / 28,9.
Solo (1 800 matchs, graines 61000… et 62000…), inchangé : barre 35,3 / 16,4 / 48,3, réel 34,9 / 16,7 / 48,3 ; par tranche, écarts de 1 à 5 points (tranches de 100 à 400 matchs).

**À lire avec prudence** : la barre contre un ami passe de trop sombre (défaites +8) à un peu trop claire (victoires +3,5 à +4, les nuls restent sous-estimés de 3 points).
L'erreur totale est divisée par deux, mais elle penche maintenant du côté optimiste, et ces 882 matchs ont servi à la fois à choisir et à mesurer (pas de jeu de validation
séparé pour la barre : chaque mesure coûte 5 minutes). Si tu préfères l'ancien comportement : `PRONO_K.ami = 'hasard'`.

## Ce qui a changé dans le code

- `moteur.js`
  - `CHANCES_K` remplace `CHANCES_ECHELLE` ; `chancesZ(z, tension, hasard)`, `chancesHasard(res)`, `pctVND(ch)`.
  - `POUVOIR_Z`, `LEGENDE_Z` dans `noterHorsForce` (facteur « atouts »). Notés seulement pour l'explication.
  - `expliquerMatch` : le bonus propre du plan sort du z ; renvoie aussi `_b` (z, tension, hasard) pour les mesures.
  - `PRONO_K.ami`, `PRONO_K.contre`, tirage de l'ami dans `optsAdvPronostic` ; `maitriseEstimeeProno`, `daterMaitrise`, `S.maitDepuis`.
- `multijoueur/test_pronostic.js` (ajouté à `tous_les_tests.sh`) : somme 100 ; aucun match changé quand on consulte la barre ; calibration sur un troisième jeu de graines ;
  le plan ne pèse plus, un pouvoir de légende pèse.
- `multijoueur/test_non_regression.js` (mode `MATCHS=1`) : le registre garde le pourcentage ANNONCÉ, qui n'est pas le match ; on compare le reste de chaque ligne
  (résultat, score, adversaire), plus ces trois chiffres. Résultat : identique sur 6 parties de 3 saisons.
- Aucun texte de la gazette n'a été ajouté ni modifié. Les phrases qui commentent le pronostic comparent le pourcentage à des seuils (favori si ≥ 55, « arraché » sous 30,
  « exploit » sous 18, « une fois sur N ») : elles lisent les nouveaux chiffres et restent vraies par construction. `test_pourquoi`, `test_verdict_plan`, `test_gazette_sens`,
  `test_registre` passent.
- Rien sur la fatigue, la force des plans, la Lecture du jeu, Krom. Aucun tirage du match n'est touché.

## Ce qui reste imparfait (à lire avant de fusionner)

1. **Vraie ligue : la courbe est trop sûre d'elle.** Dans la saison 2 simulée (avec les migrations), tous les facteurs pèsent ≈ 15 % de moins que dans une ligue neuve
   (domicile 8,5 contre 10,9, talent 8,9 contre 11,1…). Le solo est entre les deux (≈ 9,4). J'ai testé sans succès : niveau des équipes, nombre de légendes, leadership,
   bancs courts, tension, blessés et cartons du match. La courbe retenue est un compromis : un peu timide en ligue neuve, un peu trop sûre dans la vraie ligue.
   Le vrai registre de la saison 2 dira qui a raison ; si les favoris à 80 % ne gagnent que 75 fois sur 100, baisser `CHANCES_K.pente` vers 9.
2. **Les amis contre l'ordinateur restent sous-estimés** en ligue (≈ 1,5 à 2,5 points de victoires). Cause non trouvée.
3. **La page « Pourquoi ? » affiche encore des points pour « Le plan de jeu »** calculés sur le verdict unique du plan (bonus propre + contre), alors que le pourcentage
   ne compte plus que le contre. Je n'ai pas touché au verdict du plan (une seule source de vérité, décision du 18/12). À trancher : le verdict doit-il ne juger que le contre ?
4. **L'éclaireur et le pilote automatique** utilisent toujours l'estimation de maîtrise sans plafond (`maitriseEstimee`) : dans la vraie ligue ils croient les adversaires
   plus rodés qu'ils ne le sont. Non modifié (le pilote changerait ses choix, donc des matchs).
5. **La barre contre un ami** : mesurée avec des amis au pilote automatique. De vrais amis marquent, paient l'arbitre, changent de plan : la barre ne peut pas le deviner.
6. **Le joueur simulé en solo** ne recrute pas ; les amis simulés sont au pilote. Les chiffres « club du joueur » sont ceux d'un joueur peu actif.
7. **`labo10/cap/sim.js`** (outil du cap à long terme) charge la vraie ligue SANS les migrations du serveur : ses simulations de la saison 2 partent d'une maîtrise non plafonnée,
   sans automatismes ni capitaines migrés. À corriger avant de s'en resservir (trois lignes, voir `labo10/prono/ligue.js`).
8. Les tableaux « après » du solo et de la ligue neuve sont recalculés avec la courbe finale à partir du z relevé pendant la simulation (`RECALC` de `tableau.js`) ;
   ceux de la vraie ligue sont rejoués avec le code final. Vérifié sur 150 parties solo rejouées avec le code final : mêmes résultats, 2 pourcentages sur 19 846 s'écartent de plus d'un point.
   La partie « vraie ligue » du jeu de validation a été regardée une fois avant le dernier réglage (poids de « delire », décidé sur le jeu de réglage) : elle n'est plus tout à fait vierge.
   Le troisième jeu de graines du test automatique, lui, n'a servi à aucun réglage (solo : pire écart 1,1 point sur tous les matchs, 2,8 pour le club du joueur ; ligue neuve 2,7).
9. Tranches peu fournies (moins de 1 000 matchs) : ± 3 points d'une série de graines à l'autre.

## Refaire les mesures

```
bash labo10/prono/lot.sh . /tmp/prono/apres_v validation          # ≈ 8 min (NL=40 NV=80 pour aller plus vite)
bash labo10/prono/lot.sh /chemin/ancien/code /tmp/prono/avant_v validation
node labo10/prono/tableau.js avant=/tmp/prono/avant_v après=/tmp/prono/apres_v
node labo10/prono/an.js /tmp/prono/apres_v/solo_*.json             # détail par tranche (FILTRE='r.h&&r.i===1')
BARRE=60 SORTIE=/tmp/b.json FICHIER=ligue.json node labo10/prono/ligue.js 1 1 && node labo10/prono/an_barre.js /tmp/b.json
node labo10/prono/pouvoirs.js . ligue.json /tmp/pv_0.json 0 40     # poids des pouvoirs (parts 0 et 1)
```
