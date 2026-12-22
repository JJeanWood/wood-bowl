# Relecture de la gazette (22/12) — rapport du secrétaire de rédaction

Branche `relecture-gazette` (partie de `labo-10`, commit 7e72c4b). Rien n'est sur `main` ni sur `labo-10`, aucun artefact publié.
Plainte de Juju : « les phrases n'ont plus aucun sens […] mal accordées, et parfois les blagues inexistantes ».

## 1. Ce qui a été lu, franchement

**Lu en entier, ligne à ligne** (tout ce qui a été ajouté ou modifié depuis le 16/12, soit ≈ 3 500 chaînes listées par `nouveautes.js`) :
`gazette.js` (analyse, comptes de la une, événements, `GZ_PLAN`, signatures Pelote / Capitaine / Banc qui chante / Catapulte), et dans `gazette2.js` : `VERDICTS_PLUS`, `TITRES_COMPO`, tous les ajouts à `COMPO` (contexte du score, blessures, coups, cartons, passes, occasions), `ANA`, `GZV`, `GZ_VERDICTS`, Gaspard, horoscope, courrier, feuilletons (`RC_TXT`, `RC_RIV`), surnoms, carnet (`GZ_JAL`), coulisses (`GZ_ITW`, `GZ_LET`, `GZ_BR`, `GZ_CHIFFRES`, `GZ_HORO_R`…), tout le tableau noir (`TN_*`), `CAP_MOT`, `BP_TXT`, `GZ_SANS_CONTRE`, `TN_FIDELE`, `TN_PALIER`, `VP_DUEL_CL` ; dans `moteur.js` : `VP_TOTAL`, `VP_MAIT`, `textePlan`, `bilanPlan`, `faitDuMatch`, les textes d'`expliquerMatch`.

**Lu par sondage seulement** : les textes d'avant le 16/12 (≈ 1 800 chaînes : `GAB`, `TITRES`, `BREVES`, l'ancien `COMPO`, `phraseSig0` ancien, `coulisses()` ancien) — corrigés seulement quand une faute est apparue à la lecture des gazettes ; les textes des mages, des morts-vivants et des peuples en pause (jamais affichés aujourd'hui) ; l'édition commune de la ligue et la gazette d'un ami (une journée lue en entier, le reste couvert par les tests) ; les combinaisons d'assemblage : chaque MORCEAU a été relu une fois dans une phrase (`combinaisons.js morceaux`, club au pluriel, joueuse), mais les 300 combinaisons écrites par catégorie dans `combinaisons/*.txt` n'ont pas toutes été relues.

**Gazettes relues en entier à la fin** : 13 journées solo (graines 311, 77, 1234, 2024, 9 ; clubs « Les Guiboles », « La Horde », « Enclumes de Fer », « L'Ordre du Chou » ; victoires, nuls, défaites, 5-2, 0-0, morts, rouges) et une journée de ligue (un ami + édition commune).

## 2. Les chiffres (détail par réserve : `inventaire.md`)

| | chaînes |
|---|---|
| réserves du 21/12 déjà là le 16/12 | 1 806 |
| ajoutées entre le 16/12 et le 21/12 | 3 648 |
| … gardées telles quelles | 2 973 |
| retirées ou réécrites | 701 (dont 366 recettes `GZC` de phrases assemblées, supprimées) |
| écrites ou corrigées par la relecture | 235 |
| aujourd'hui | 4 988 |

Listes rejouables (`lot*.txt`) : 87 phrases retirées une à une, 50 corrigées ; le reste des réécritures est dans `corrections_a_la_main.md` (tableau noir, phrases sans contre, etc.). `gazette2.js` : 350 → 333 Ko. Phrases neuves écrites : une quarantaine, là où le sens manquait (duel des plans sans contre, « cela n'a pas suffi », éclaireur en clair, verdicts `vPourS` / `vContreS`).

## 3. Mécanismes coupés ou réparés

1. **Analyse (« Vu de la buvette »)** : attaque et défense étaient jugées sur le rapport de forces d'AVANT le match (`res.rapport`). Elles le sont sur le match : « des trous partout » exige ≥ 3 occasions, nettement plus qu'en face, et un but ; « rien ne passait » exige zéro but ; « passoire » exige d'avoir concédé nettement plus d'occasions. (Ce défaut existait déjà le 16/12.)
2. **Forme** : « frais », « l'entraînement a payé » se disent par rapport à la forme d'en face ET à la forme du jour que lit la page « Pourquoi ? » ; 10 points de moins qu'en face → « nettement moins frais qu'en face (98) » ; après une défaite → « frais et dispos : ce n'est pas là que le match s'est perdu ».
3. **Phrases assemblées de l'analyse (`GZC`)** : déjà coupées (7e72c4b), maintenant supprimées du fichier.
4. **Verdict de l'analyse** : 8 lettres de lecteurs s'étaient glissées dans `VERDICTS_PLUS` (« Avec ce que coûte le billet… ») : retirées. Idem 3 phrases finies dans les débuts de titres (« …Quelle soirée., 2 à 2 »).
5. **Tableau noir et bilan du plan** : le verdict « votre plan a pesé plus lourd » se déclenche pour un écart infime (`VP_K.seuil` .006) et sortait des phrases triomphales (« a trouvé la faille », « Mission accomplie pour le tableau noir ») même après une défaite 0-2 sans occasion. Désormais : mots forts réservés aux vrais CONTRES ; sans contre, phrases mesurées (« pas de contre, mais un petit avantage pour vous à la pesée ») ; si le résultat contredit le tableau noir, on le dit (« Sur l'herbe, cela n'a pas suffi. ») ; `bilanPlan` choisit son verdict selon le résultat.
6. **Genre et nombre des plans** : « votre contre-attaque […] il », « vos ombres a pris », « leur plan est Parfaite ». Nouvelle fonction `planMasc` : un plan est toujours nommé au masculin singulier (« votre plan de contre-attaque », « leur plan « La Curée » »). Les images du plan d'un ami (`TN_IMG`) ne sont plus jamais sujet d'un verbe.
7. **Éclaireur** : « Chez Groslard, la mode est à des ballons qui ne quittaient jamais l'herbe » → en solo (et contre l'ordinateur) le plan est nommé en clair : « depuis 2 matchs, c'est le jeu au sol ». Règle de la ligue inchangée : le plan d'un ami n'est jamais nommé.
8. **Même plan nommé partout** : l'analyse nommait le plan d'après la mi-temps, le tableau noir celui du coup d'envoi (« leur pressing » / « leur jeu au sol » pour le même match). Partout : le plan du coup d'envoi.
9. **Accords des clubs** (`corrigerClubs`) : sujet après « , et » (« et les Guiboles sentent le vent du boulet »), « s'en sortent », « n'y comprennent », « Menés, les Guiboles… », plus de verbe au pluriel après « d'Enclumes de Fer », une trentaine de verbes irréguliers ajoutés, article devant un duel (« ont assisté à Guiboles – Groslard », plus « aux Guiboles – Groslard »).
10. **Mot du capitaine** : une phrase qui affirme quelque chose sur le score ne sort que si c'est vrai (« On n'a pas encaissé grand-chose » ne sort plus après un 3-3).
11. **Rubriques** (défaut d'avant le 16/12) : Gaspard et le courrier plaignaient L'AUTEUR du coup au lieu de la victime (« Krâsh sur civière » alors que Krâsh avait blessé quelqu'un). Corrigé.
12. **Divers** : « 3 buts sur 3 occasions » présenté comme un manque de réalisme ; « ce sera pressing » → « ce sera le pressing » ; « 1e du classement » → « en tête du classement » ; « De mon temps, une humiliation (5-2) » ; deux « : » dans la même phrase ; « repasse devant » quand l'équipe n'avait jamais mené ; leçon « les coups vous ont coûté cher » après un match sans blessé ; arbitres des feuilletons tous au masculin (le texte dit « il ») ; Catapulte au féminin.
13. **Interface** (`jeu-gazette.js`, une ligne) : la buvette répétait la forme déjà dite à la une dès que la phrase ne commençait pas par « Forme » (d'où les deux phrases contradictoires lues par Juju).

## 4. Les 20 pires exemples (avant → après)

1. Défaite 2-4 : « La composition a payé : Esprit de clan. » → retirée ; reste « Votre composition : … », « Les atouts de votre composition : … ».
2. Forme 76 contre 98 : « Vos titulaires étaient à 76 de forme, même le porteur d'eau était impressionné » → « …76, nettement moins frais qu'en face (98). »
3. 2 occasions contre 4 : « Vos porteurs de balle ont trouvé des trous partout : 2 occasions. » → « Attaque correcte, sans éclat : 2 occasions. »
4. Victoire 4-1 : « Votre arrière-garde a pris l'eau de toutes parts (2 occasions). » → « Ni passoire ni forteresse : 2 occasions. »
5. Verdict d'une défaite : « Avec ce que coûte le billet, je demande au moins un but par moitié de saucisse. » → retirée (c'était une lettre de lecteur).
6. « Sylvebrune règle son compte de Barbefer » → « …règle son compte à Barbefer ».
7. « Sur un service de Rurik Pied-de-Plomb ; Grimbald contrôle… » → « Rurik Pied-de-Plomb sert sur un plateau ; Grimbald contrôle… »
8. « Un partout, balle au centre, et moi au lit. Quelle soirée., 2 à 2 » → retiré des titres.
9. « …en souvenir de ceci : Un 9 sur 10 sur notre pelouse. » / « depuis ceci : 2 buts contre nous » → gabarits retirés.
10. Défaite 0-2, zéro occasion : « Face à leur mur défensif, votre plan équilibré a trouvé la faille. » + « Mission accomplie pour le tableau noir. » → « Aucun contre ce soir, mais votre plan équilibré allait mieux à vos joueurs que leur mur défensif aux leurs. Dommage que le reste n'ait pas suivi. » + « Le tableau noir n'y est pour rien : c'est sur l'herbe que ça a coincé. »
11. « Chez Groslard, la mode est à des ballons qui ne quittaient jamais l'herbe depuis 4 matchs. Votre éclaireur bâille (le jeu au sol). » → « Votre éclaireur revient de chez Groslard : depuis 4 matchs, c'est le jeu au sol. »
12. « Entre votre plan équilibré et un plan en demi-teinte, la craie n'a pas tranché. » (solo : le plan adverse était connu) → « Au tableau noir, match nul : votre plan équilibré face à leur plan équilibré. »
13. « Match nul décevant […] ; vous n'avez marqué que 3 buts sur 3 occasions. » → « …leur défense ne vous a laissé que 3 occasions. »
14. Après un 3-3 : « On n'a pas encaissé grand-chose. Un point pris, c'est un point qu'ils n'ont pas. » → ne sort plus au-delà d'un but encaissé.
15. « De mon temps, une humiliation (5-2) : même le vendeur de soupe a eu pitié. » → « …5-2 : une humiliation. Même le vendeur de soupe a eu pitié. »
16. « Krâsh sur civière : je dédie ma chope de ce soir à l'infirmier. » (Krâsh venait de blesser un adversaire) → la victime est nommée.
17. « Le vestiaire de Groslard sent la craie fraîche : ce sera pressing. » → « …ce sera le pressing. »
18. « Trouvase repasse devant : 2-1 » (Trouvase n'avait jamais mené) → « passe devant », « prend la main », « prend un temps d'avance ».
19. « …et les Guiboles voit fondre son avance comme neige au soleil. » → « …et l'avance des Guiboles fond comme neige au soleil. » ; « et les Guiboles sent le vent du boulet » → « sentent ».
20. « Nouveau au carnet : « Le Grand Silence ». Votre stratège l'a punaisée au-dessus du banc. » → « …a punaisé le schéma au-dessus du banc. » ; « Bruga Dent-Seule est repartie porté par deux brancardiers » → « …sur les épaules de deux brancardiers ».

## 5. Répétition avant / après (`mesures/`)

| mesure (3 graines) | 21/12, avant relecture | après relecture |
|---|---|---|
| `mesure_gazette.js` : gazette d'un ami / édition commune / solo | 2,8 % / 6,0 % / 1,2 % | 3,5 % / 6,4 % / 1,9 % |
| `mesure_gazette_strat.js` (même plan toute la saison) : ami / commune / solo | 2,4 % / 0,0 % / 0,0 % | 4,3 % / 0,0 % / 1,1 % |

« Avant » = état 7e72c4b (assemblage `GZC` déjà coupé). Aucun seuil de test n'a dû être relevé ; `test_gazette_strat` passe à 4,2-4,3 % pour un seuil à 5 % : la marge est mince.

## 6. Tests

- `node multijoueur/test_gazette_sens.js` (nouveau, dans `tous_les_tests.sh`) : 300 matchs solo (30 graines, 8 noms de clubs), ≈ 47 000 textes : ✓ aucun contresens, aucun texte bancal. Il vérifie : phrase triomphale après une défaite, attaque / défense contredites par les occasions et les buts, « frais » contre la forme d'en face ou la page « Pourquoi ? », verdict du plan unique, ponctuation doublée, jeton oublié, élisions, « de les / à les », majuscules, titres bancals, point-virgule après un début de phrase.
- `test_gazette_textes` : ✓ (387 gazettes, 70 062 textes) ; `test_gazette_strat` : OK ; `test_tableau` : OK ; `test_verdict_plan` : ✓ ; `test_pourquoi` : ✓ (1 000 explications) ; `test_capitaine` : OK.
- `MATCHS=1 node multijoueur/test_non_regression.js . /home/claude/wood-bowl` : **identique sur 6 parties de 3 saisons**. Attention : ce test a dû être corrigé. Il comparait aussi `S.memoG`, `S.memoR`, `S.memoC` (mémoires anti-répétition des rubriques, des feuilletons et des coulisses), si bien qu'ajouter UNE phrase à l'horoscope de la version de base le faisait déjà échouer. Ces trois clés sont maintenant écartées avec `MATCHS=1`. Vérifié à part, état complet comparé journée par journée : les matchs sont identiques.
- `bash multijoueur/tous_les_tests.sh <ligue du 21/12>` : **47 réussis, 0 en échec** (bascule sur le vrai fichier de ligue comprise).

## 7. Ce qui reste douteux, à trancher par Juju

1. **« Avantage pour vous » après une défaite nette.** Le moteur déclare un plan vainqueur pour un écart minuscule. Les textes sont maintenant mesurés, mais le fond reste : faut-il relever `VP_K.seuil` (par exemple .02) pour dire « les plans se valaient » plus souvent ? C'est un réglage du moteur de la gazette, je n'y ai pas touché.
2. **Facteur « Les coups » du « Pourquoi ? »** : « votre banc était trop court pour remplacer les blessés, ou vos brutes ont pris des cartons » sort parfois dans un match sans blessé ni carton (c'est un facteur d'avant-match). Texte du moteur laissé tel quel ; la leçon associée, elle, est conditionnée.
3. **« Les gars »** dans le mot du capitaine, alors que les équipes sont mixtes. Laissé (registre de vestiaire).
4. **Phrases à effet de style sur un club** : « Trouvase assomme le match », « roule sur le match » à 2 buts d'écart, « répond aussitôt » quelle que soit la minute. Gardées (vieilles tournures pour la plupart) ; à retirer si Juju les trouve fausses.
5. **Identité au tableau noir** (`TN_FIDELE`, `TN_PALIER`) : jolies, mais elles ne regardent pas le résultat (« votre équipe attend, patiente, puis mord » après un 0-3). Gardées.
6. **Textes des mages, morts-vivants, peuples en pause** : non relus.
7. **L'édition commune et la gazette d'un ami** n'ont été relues en entier que sur une journée.
8. **Humour** : j'ai retiré les chutes qui ne tenaient pas (une trentaine), mais je n'ai pas réécrit l'humour des phrases neuves qui restent correctes et simplement moins drôles que celles du 16/12 (horoscope, réponses de la rédaction, fins de Gaspard). Si Juju veut retrouver exactement le ton d'avant, le levier le plus simple est de réduire ces réserves à leurs phrases du 16/12 (`inventaire.md` dit lesquelles).

## 8. Fichiers

- Code : `gazette.js`, `gazette2.js`, `moteur.js` (textes seulement), `jeu-gazette.js` (une condition), `multijoueur/test_gazette_sens.js`, `multijoueur/test_non_regression.js`, `multijoueur/tous_les_tests.sh`.
- Dossier `labo10/relecture/` : `rapport.md`, `inventaire.md` (+ `inventaire.js`), `echantillon.md` (+ `echantillon.js` : trois gazettes solo complètes, victoire / nul / défaite), `lire_gazette.js`, `lire_ligue.js`, `nouveautes.js`, `reserves.js`, `retoucher.js` et ses listes `lot*.txt`, `corrections_a_la_main.md`, `combinaisons.js` + `combinaisons/*.txt`, `mesures/*.txt`.
- `CLAUDE.md` n'a pas été mis à jour (non demandé).
