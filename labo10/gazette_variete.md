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
