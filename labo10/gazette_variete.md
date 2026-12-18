# Étape 2 — Gazette beaucoup plus variée + une seule source de vérité pour le verdict du plan (18/12)

## (a) Le verdict du plan : UNE seule source de vérité
**Le problème** (retour d'un ami) : « votre plan était moins fort que le leur » puis l'inverse une page plus loin. Chaque page lisait un instantané différent :
le duel au coup d'envoi (« Pourquoi ? », facteurs notés au coup d'envoi), le duel de la DERNIÈRE minute (`res.duel` : comptes de la une, buvette, bilan du plan),
et le bonus de base du plan (« votre plan renforçait mieux votre jeu ») qui pouvait dire l'inverse du contre.

**La règle** (`moteur.js`, `verdictsPlan` / `vpDe` / `textePlan`, `VP_K`) :
- pendant le match, à chacun des 8 temps forts, on note pour chaque camp le bonus de base de son plan (`c._vpP`) et son bonus de contre (`c._vpD`) ;
- à la fin de `simMatch`, le verdict est calculé UNE fois et rangé dans le résultat : `res.vp = [vue du camp 0, vue du camp 1]`, toujours en miroir :
  - `etat` : `pour` (votre plan a pesé plus lourd), `contre` (le leur), `egal` (écart moyen < 0,6 %) ;
  - `contre` : qui a contré qui le plus longtemps (au moins un quart du match), `f` : force moyenne du lien (jokers à demi-bonus) ;
  - `envoi` / `fin` : le contre au coup d'envoi et à la fin (pour dire « au coup d'envoi, c'est vous qui les contriez »).
- `textePlan(S,res,i)` donne LA phrase (mêmes mots partout, plan d'un ami jamais nommé) ; `VP_TXT` : « votre plan a pesé plus lourd que le leur » / « leur plan a pesé plus lourd que le vôtre » / « les deux plans se sont neutralisés ».
- Toutes les pages lisent `res.vp` : comptes de la une (`choixComptes`), buvette (`analyse`, tournures rangées par verdict dans `GZ_PLAN`), bilan du plan (`bilanPlan`, son verdict suit l'état), « Pourquoi ? » (le plan et le duel ne font plus qu'UN facteur « Le plan de jeu », dont la valeur est `vp.x`), le fait du match, le tournant, la une en bref (`GZ_COURT.plan`). Les vieux résultats (sans `vp`) sont relus à partir du duel final (`vpDe`).
- La page « Pourquoi ? » (jeu.js) ne répète plus la ligne du duel quand le facteur du plan l'a déjà dite.

**Test** : `node multijoueur/test_verdict_plan.js [400]` : des centaines de matchs (solo et ligue), la gazette complète des deux camps, et chaque phrase qui dit qui a contré qui ou quel plan a pesé le plus lourd, sur TOUTES les pages (une, buvette, Pourquoi ?, tournant, en bref, coulisses, rubriques), doit dire la même chose que `res.vp` ; les deux camps doivent être en miroir.
Résultat : 800 gazettes, ~2 300 phrases sur le plan relevées, 0 incohérence (verdicts : ~31 % pour, ~31 % contre, ~38 % égaux).

## (b) La variété
### Mesure (`node labo10/mesure_gazette.js [dossier] [graines]`)
Une ligue de 8 clubs (6 amis au pilote automatique + 2 ordinateur) et une partie solo, chacune sur une saison complète, 3 graines. Chaque ami lit SA gazette ; on coupe en phrases,
on remplace les noms (joueurs, clubs) et les nombres par #/0 ; une phrase est « répétée » si le même lecteur l'a déjà lue dans la saison. Une phrase présente deux fois dans la même édition (le résumé et la fiche du match) compte une fois. Ne comptent pas : les rappels « précédemment », les signatures, les noms d'auteurs, et quelques lignes de données identiques par nature (en-tête « A 2 – 1 B », « 3e confrontation : … », chiffre de la journée, primes « +3 po et +1 de ferveur »), comptées à part. `TOP=60` affiche les phrases les plus répétées.

### Avant / après (3 saisons, `mesure_gazette_avant.txt` = commit de l'étape 1, `mesure_gazette_apres.txt`)
| Phrases déjà lues dans la saison, par lecteur | Avant | Après |
|---|---|---|
| **Solo** | 12,0 % | **4,4 %** |
| **Ligue, gazette de chaque ami** | 30,9 % | **11,5 %** |
| Ligue, édition commune (tous les matchs de la journée) | 40,7 % | 25,1 % |

Par rubrique (ligue, gazette de chaque ami) :
| Rubrique | Avant | Après |
|---|---|---|
| Récit du match (article) | 27,1 % | 10,9 % |
| Rubriques (chronique, horoscope, courrier) | 37,5 % | 9,7 % |
| Coulisses (avant-match, chiffres, records) | 31,1 % | 15,5 % |
| Buvette (analyse) | 35,7 % | 15,5 % |
| Feuilletons et rivalités | 27,4 % | 5,6 % |
| Résumés des autres matchs | 49,9 % | 2,6 % |
| Carnet (surnoms, jalons) | 26,4 % | 16,8 % |
| Tournant | 32,1 % | 14,8 % |
| La une en bref | 35,0 % | 16,9 % |

### Ce qui a été fait
1. **Mémoire anti-répétition par lecteur** : en ligue, chaque ami a sa mémoire (`GZ_LEC`, `gzCle` dans gazette.js ; `choisir`, `gzTire`, les tirages des coulisses) ; le récit d'un match, son titre et son résumé, partagés entre les deux clubs et l'édition commune, puisent dans une mémoire commune à la ligue (`gzPartage`) ; les feuilletons et rivalités ont maintenant une mémoire (`RC_MEM`, `S.memoR`) au lieu d'un tirage au hasard.
2. **Graine propre à la gazette** (`gazetteAPart` dans moteur.js, autour de la gazette de chaque club et de l'édition commune) : la gazette ne consomme plus le hasard des matchs ; ajouter une phrase ne change plus aucun match (ce lot change donc une fois les matchs simulés par rapport à avant : `test_non_regression` échoue, c'est voulu).
3. **Des centaines de tournures en plus** (`GZV` et compléments en fin de gazette2.js), en priorité les familles les plus lues : comptes de la une (forme, composition, consignes), buvette (composition, discipline, prudence, fraîcheur, fatigue), duel des plans (`GZ_PLAN`, par verdict), résumés des autres matchs (dernier but × fin de phrase, et selon l'écart : large / serré / nul ; triplé, remontée, blessure grave, deuil, cartons), avant-match (on reçoit / on se déplace, leur danger, le match aller, leur forme), carnet des records, la une en bref (civière, infirmerie vide), signature et tics de Gaspard, horoscope (+38 ; quatre peuples par numéro, ceux de la ligue d'abord), courrier des lecteurs et réponses de la rédaction, surnoms des tribunes, feuilletons (record, séries, retours) et rivalités (vedette, défaite d'un rien, revanche prise ou ratée), verdicts du « Pourquoi ? » (les verdicts de même sens partagent une seule grande réserve), leçons, buts racontés (contexte du score, passes, fins de phrase), coups, occasions, remplaçants. Les phrases assemblées en morceaux (des centaines de combinaisons) sont choisies 92 % du temps.
4. **Le contexte** : le dernier but est raconté selon l'écart (large, serré, nul), l'avant-match selon le lieu, la forme et le match aller, la chronique selon le score, les feuilletons selon la série, la rivalité et la revanche, les comptes selon la consigne et la forme.

### Ce qui reste (objectif < 5 % atteint en solo, pas encore en ligue)
En ligue, un ami lit beaucoup plus (son match raconté en entier, les résumés de trois autres matchs, l'édition commune) : la répétition restante est une longue traîne (aucune phrase ne revient plus de 16 fois sur 18 lecteurs × 14 journées) répartie sur des dizaines de petites réserves (fins de phrase des buts et des coups qui contiennent une deuxième phrase, analyse de l'attaque et de la défense, marquage, chiffres de la journée, bruits de taverne, courrier). Pour descendre sous 5 % en ligue, il faudrait encore environ ×3 sur ces réserves-là (liste : `TOP=80 node labo10/mesure_gazette.js . 3`).

## Étape 2c (18/12) — la gazette en LIGUE sous 5 % de phrases déjà lues, par lecteur
Objectif de Juju : moins de 5 % de phrases répétées dans une saison, par lecteur, AUSSI en ligue (gazette de chaque ami), et le plus bas possible pour l'édition commune (viser < 8 %).

### Avant / après (`node labo10/mesure_gazette.js . 3` ; avant = commit c0253d0, `mesure_gazette_avant2c.txt` ; après = `mesure_gazette_apres2c.txt`)
| Phrases déjà lues dans la saison, par lecteur | Avant | Après |
|---|---|---|
| **Ligue, gazette de chaque ami** | 12,0 % | **1,1 %** |
| **Ligue, édition commune** | 25,8 % | **3,3 %** |
| Solo | 4,1 % | **1,5 %** |
Sur 8 saisons (graines) au lieu de 3 : 1,1 % / 3,5 % / 0,9 %.

Par rubrique (ligue, gazette de chaque ami) :
| Rubrique | Avant | Après |
|---|---|---|
| Récit du match (article + comptes de la une) | 11,3 % | 0,4 % |
| Rubriques (chronique de Gaspard, horoscope, courrier) | 10,2 % | 0,0 % |
| Coulisses (interview, bruits, chiffres, avant-match) | 15,0 % | 2,4 % |
| Buvette (analyse) | 14,5 % | 0,4 % |
| Feuilletons et rivalités | 10,0 % | 2,4 % |
| Résumés des autres matchs | 8,2 % | 0,3 % |
| Titres des matchs | 13,4 % | 2,2 % |
| Carnet | 16,6 % | 2,8 % |
| Tournant | 11,7 % | 4,2 % |
| La une en bref | 15,3 % | 2,2 % |

### Ce qui a été fait
1. **Un vrai bug de mémoire** (le plus gros gain) : le match amical d'ouverture de chaque saison est joué sur une COPIE de la ligue (`jouerAmical`, moteur.js) ; tout ce que les amis lisaient dans la gazette de l'amical était oublié, et la journée 1 resservait les mêmes tournures (horoscope, chronique, courrier…). Les mémoires de la gazette (`memo`, `memoC`, `memoG`, `memoR`) sont maintenant recopiées après l'amical. Aucun effet sur les matchs.
2. **Le récit partagé d'un match pense à SES lecteurs** (`GZ_LECT`, `choisir` dans gazette.js) : le récit est lu par les deux clubs et par l'édition commune ; il puise toujours dans la mémoire de la ligue, mais évite d'abord ce que les deux amis du match ont déjà lu (avant, un ami relisait des tournures servies aux trois autres matchs de la journée).
3. **Les phrases assemblées ne redonnent plus une phrase déjà servie** (`composer` dans gazette2.js) : une petite empreinte de chaque phrase servie (sans noms ni chiffres, les 160 dernières par catégorie, 60 par lecteur) ; si l'assemblage retombe sur une phrase déjà lue, on retire les morceaux (6 essais).
4. **Les fins de phrase tiennent en une phrase** : contexte du score (ouverture, égalisation, avantage, écart, réduction : 25 à 36 fins chacun, 15 à 20 débuts), blessures (16 débuts de plus, 20 fins sans répéter le nom), coups (12 débuts, 10 fins), cartons, passes ; les vieilles réserves en deux phrases ne servent plus que 3 à 5 % du temps.
5. **`GZC` : des petites réserves deviennent des phrases assemblées** (début × milieu × fin, avec la mémoire du lecteur) : remplaçants (15 × 18), fêtards, attaque et défense de la buvette (6 réserves), composition déséquilibrée, sans état, états, en face, fraîcheur, fatigue, discipline, marquage, prudence ; comptes de la une (composition, forme, consignes normale / brutale / prudente). Nouvelles réserves `GZV` : forme du jour, garde du corps, cible désignée, marquage subi, danger d'en face, match aller, réception / déplacement.
6. **Les coulisses tirées avec mémoire** (au lieu du hasard pur) : interviews (+15 victoire, +11 nul, +15 défaite, situations spéciales), courrier des coulisses et 18 signatures, bruits de taverne (10 à 18 par sorte), chiffres de la journée, rappel du match aller, horoscope par peuple (+6 par peuple), dessin de la semaine, « X en veut à Y » (9 tournures).
7. **Chronique, courrier, horoscope** : cœur de la chronique de Gaspard (+5 à +9 par résultat), détails (héros, casse, calme), 15 fins et 5 débuts de plus (plus de « Et je ne dis pas ça pour rien. » en double), courrier des lecteurs (+10 victoire, +10 défaite, +7 nul…), 8 réponses de la rédaction, 36 horoscopes.
8. **Titres, résumés, feuilletons, carnet** : titres assemblés pour la remontée, la surprise, le but tardif, le triplé d'un match nul (+ débuts de m1/m2/m3) ; résumés (remontée +12, triplé +9…) ; rivalités (mort, vedette, deux défaites, défaite d'un rien) ; jalons du carnet ; surnoms d'en face tirés avec mémoire.
9. **« Pourquoi ? », tournant, une en bref : même sens, autres mots** (`GZ_VERDICTS`, `gzVarie` remplace maintenant CHAQUE passage connu, pas seulement le premier) : écart de talent (6 tournures par intensité, « nettement / un peu » respectés), équilibre attaque-défense, consignes, stratège, victoire arrachée, défaite contre le cours des choses, composition déséquilibrée, « Défaite logique / Victoire logique », « a fait la différence », « plus réalistes ». Le tournant tiré d'un facteur reprend les mots de la page « Pourquoi ? ».
10. Corrigés en passant : « {Eux} » restait tel quel dans deux verdicts de la buvette ; deux « ... » remplacés par « … ».

### La mesure
`labo10/mesure_gazette.js` : `DUMP=fichier.json` écrit toutes les phrases répétées ; le titre d'un feuilleton (en-tête qui revient à chaque épisode, comme le nom d'une rubrique) est ignoré dans l'édition commune comme il l'était déjà dans la gazette de l'ami (sans cela : 4,0 % au lieu de 3,3 % pour l'édition commune).

### Garanties
- **Les matchs ne changent pas** : mêmes scores, mêmes caisses, mêmes effectifs sur 2 saisons de ligue et 2 saisons solo, avant / après (empreinte identique).
- **Aucun texte cassé** : nouveau test `node multijoueur/test_gazette_textes.js [graines]` (dans `tous_les_tests.sh`) : saisons complètes en ligue (gazette de chaque ami + édition commune) et en solo, 516 gazettes et ~88 000 textes sur 4 graines : pas de « undefined / null / NaN », pas d'accolade oubliée, pas de double espace, pas d'espace avant une virgule ou un point, pas de « de le / à les » devant un nom, élisions faites, pas de ponctuation doublée, et KROM n'apparaît jamais avant la première pièce.
- Verdict du plan toujours cohérent (`test_verdict_plan`), « Pourquoi ? » cohérent (`test_pourquoi`), toute la suite passe (22 tests).
- Taille : les mémoires de la gazette pèsent ~70 Ko après une saison de ligue (contre ~15 Ko) ; l'état de la ligue passe de ~270 à ~320 Ko. Elles ne sont jamais envoyées aux amis (`vuePour` les retire).
