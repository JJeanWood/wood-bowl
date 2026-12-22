# Inventaire des réserves de phrases de la gazette (relecture du 22/12)

Produit par `node labo10/relecture/inventaire.js`. Trois états comparés : le 16/12 (la gazette que Juju trouvait « super »), le 21/12 (après la grande mise à jour, avant relecture) et aujourd'hui (après relecture).

- **déjà là le 16/12** : phrases de la réserve du 21/12 qui existaient mot pour mot le 16/12 (où qu'elles aient été rangées) ;
- **ajoutées** : phrases du 21/12 absentes le 16/12 (ajoutées ou modifiées entre-temps) ;
- **ajoutées gardées** : parmi elles, celles que la relecture a gardées telles quelles ;
- **retirées ou réécrites** : phrases du 21/12 qui ne sont plus là (retirées, ou corrigées : dans ce cas la forme corrigée est comptée dans la colonne suivante) ;
- **écrites ou corrigées** : phrases d'aujourd'hui qui n'existaient pas le 21/12 (corrections, et les rares phrases neuves) ;
- **aujourd'hui** : taille de la réserve après relecture.

Une « phrase » est ici une chaîne de texte (un morceau de phrase assemblée compte pour une chaîne). `GZC` : les recettes de phrases assemblées de l'analyse, coupées puis supprimées.

| réserve | déjà là le 16/12 | ajoutées | ajoutées gardées | retirées ou réécrites | écrites ou corrigées | aujourd'hui |
|---|---|---|---|---|---|---|
| `GAB` | 230 | 36 | 32 | 7 | 6 | 265 |
| `TITRES` | 100 | 8 | 8 | 2 | 2 | 108 |
| `CHAPOS` | 20 | 0 | 0 | 0 | 0 | 20 |
| `BREVES` | 55 | 0 | 0 | 0 | 0 | 55 |
| `VERDICTS` | 52 | 8 | 0 | 9 | 0 | 51 |
| `GZ_PLAN` | 10 | 44 | 43 | 1 | 1 | 54 |
| `REMPLACANT` | 10 | 8 | 8 | 0 | 0 | 18 |
| `PERSONNE` | 6 | 0 | 0 | 0 | 0 | 6 |
| `COMMENTS` | 6 | 0 | 0 | 0 | 0 | 6 |
| `COMPO` | 234 | 294 | 282 | 28 | 20 | 520 |
| `TITRES_COMPO` | 44 | 47 | 41 | 7 | 3 | 87 |
| `COMPO_BREVE` | 36 | 0 | 0 | 0 | 0 | 36 |
| `COMPO_CHAPO` | 23 | 16 | 14 | 2 | 0 | 37 |
| `ANA` | 76 | 45 | 45 | 1 | 0 | 120 |
| `GASPARD_DEBUT` | 5 | 17 | 16 | 1 | 0 | 21 |
| `GASPARD_FIN` | 3 | 30 | 30 | 0 | 0 | 33 |
| `GASPARD_COEUR` | 10 | 48 | 40 | 8 | 8 | 58 |
| `GASPARD_DETAIL` | 6 | 34 | 32 | 2 | 1 | 39 |
| `HOROSCOPE` | 20 | 113 | 109 | 4 | 0 | 129 |
| `LECTEURS` | 12 | 0 | 0 | 0 | 0 | 12 |
| `LIEUX` | 8 | 0 | 0 | 0 | 0 | 8 |
| `COURRIER` | 21 | 74 | 74 | 0 | 0 | 95 |
| `COURRIER_REP` | 6 | 15 | 15 | 0 | 0 | 21 |
| `RC_ARBITRES` | 0 | 7 | 5 | 2 | 2 | 7 |
| `RC_TXT` | 0 | 124 | 123 | 1 | 1 | 124 |
| `RC_RIV` | 0 | 48 | 45 | 3 | 0 | 45 |
| `GZ_COUP_OK` | 0 | 16 | 16 | 0 | 0 | 16 |
| `GZ_COUP_OK2` | 0 | 9 | 7 | 2 | 2 | 9 |
| `GZ_COURT` | 0 | 30 | 30 | 0 | 0 | 30 |
| `GZ_SURNOMS` | 1 | 20 | 20 | 0 | 0 | 21 |
| `GZ_SURNOM_TXT` | 0 | 9 | 9 | 0 | 0 | 9 |
| `GZ_SURNOMS_H` | 0 | 13 | 13 | 0 | 0 | 13 |
| `GZ_SURNOMS_H_TXT` | 0 | 15 | 11 | 4 | 0 | 11 |
| `GZ_JAL` | 0 | 41 | 41 | 0 | 0 | 41 |
| `GZ_VERDICTS` | 23 | 180 | 180 | 0 | 0 | 203 |
| `GZV` | 33 | 330 | 276 | 55 | 26 | 334 |
| `GZC` | 1 | 365 | 0 | 366 | 0 | 0 |
| `GZ_ITW` | 2 | 116 | 108 | 8 | 8 | 118 |
| `GZ_LET` | 0 | 27 | 27 | 0 | 0 | 27 |
| `GZ_SIGN` | 0 | 18 | 18 | 0 | 0 | 18 |
| `GZ_BR` | 20 | 32 | 32 | 0 | 0 | 52 |
| `GZ_CHIFFRES` | 30 | 31 | 31 | 0 | 0 | 61 |
| `GZ_ALLER` | 7 | 10 | 10 | 0 | 0 | 17 |
| `GZ_ENVEUT` | 0 | 9 | 9 | 0 | 0 | 9 |
| `GZ_HORO_R` | 0 | 42 | 42 | 0 | 0 | 42 |
| `GZ_DESSIN` | 0 | 14 | 14 | 0 | 0 | 14 |
| `TN_IMG` | 0 | 48 | 37 | 11 | 9 | 46 |
| `TN_SIG` | 0 | 5 | 5 | 0 | 0 | 5 |
| `TN_DUEL` | 0 | 50 | 29 | 21 | 18 | 47 |
| `TN_COMMENT` | 0 | 20 | 20 | 0 | 0 | 20 |
| `TN_ECL` | 0 | 25 | 7 | 18 | 18 | 25 |
| `TN_SIGNEW` | 0 | 8 | 5 | 3 | 3 | 8 |
| `TN_BILAN` | 0 | 44 | 7 | 37 | 37 | 44 |
| `TN_STRAT` | 0 | 20 | 20 | 0 | 0 | 20 |
| `TN_ATTR` | 0 | 6 | 6 | 0 | 0 | 6 |
| `TN_TITRES` | 0 | 6 | 6 | 0 | 0 | 6 |
| `TN_ECL_MAIT` | 0 | 11 | 0 | 11 | 6 | 6 |
| `TN_AUTO` | 0 | 16 | 16 | 0 | 0 | 16 |
| `TN_STYLE` | 0 | 31 | 31 | 0 | 0 | 31 |
| `TN_MAIT` | 0 | 27 | 6 | 21 | 7 | 13 |
| `TN_LIGUE` | 0 | 45 | 45 | 0 | 0 | 45 |
| `CAP_MOT` | 0 | 76 | 57 | 19 | 16 | 73 |
| `CAP_SORTI` | 0 | 6 | 5 | 1 | 0 | 5 |
| `CAP_INTRO` | 0 | 6 | 6 | 0 | 0 | 6 |
| `BP_TXT` | 0 | 172 | 162 | 10 | 10 | 172 |
| `GZ_SANS_CONTRE` | 0 | 22 | 3 | 19 | 11 | 14 |
| `TN_FIDELE` | 0 | 60 | 58 | 2 | 0 | 58 |
| `TN_PALIER` | 0 | 30 | 29 | 1 | 0 | 29 |
| `TN_VARIANTE` | 0 | 8 | 8 | 0 | 0 | 8 |
| `VP_DUEL_CL` | 0 | 20 | 20 | 0 | 0 | 20 |
| `VP_TOTAL` | 0 | 64 | 60 | 4 | 0 | 60 |
| `VP_MAIT` | 0 | 18 | 18 | 0 | 0 | 18 |
| `VP_TXT` | 0 | 3 | 3 | 0 | 0 | 3 |
| `analyse() dans gazette.js` | 63 | 1 | 1 | 0 | 2 | 66 |
| `choixComptes() dans gazette.js` | 32 | 22 | 22 | 0 | 2 | 56 |
| `phraseEvt() dans gazette.js` | 15 | 24 | 24 | 0 | 0 | 39 |
| `resume() dans gazette.js` | 8 | 1 | 1 | 0 | 0 | 9 |
| `phraseSig0() dans gazette.js` | 188 | 77 | 70 | 7 | 7 | 265 |
| `phraseSig() dans gazette.js` | 1 | 0 | 0 | 0 | 0 | 1 |
| `articleDe() dans gazette.js` | 3 | 13 | 13 | 0 | 0 | 16 |
| `tournantDe() dans gazette.js` | 4 | 0 | 0 | 0 | 0 | 4 |
| `coulisses() dans gazette2.js` | 238 | 4 | 4 | 0 | 1 | 243 |
| `rubriquesGazette() dans gazette2.js` | 7 | 1 | 1 | 0 | 0 | 8 |
| `rcSuite() dans gazette2.js` | 0 | 4 | 4 | 0 | 0 | 4 |
| `rcRivalites() dans gazette2.js` | 0 | 11 | 11 | 0 | 2 | 13 |
| `gzRaison() dans gazette2.js` | 2 | 40 | 40 | 0 | 0 | 42 |
| `gzBref() dans gazette2.js` | 5 | 9 | 9 | 0 | 0 | 14 |
| `gzSurnomH() dans gazette2.js` | 0 | 4 | 4 | 0 | 0 | 4 |
| `tableauNoir() dans gazette2.js` | 0 | 4 | 3 | 1 | 1 | 4 |
| `motCapitaine() dans gazette2.js` | 0 | 2 | 2 | 0 | 0 | 2 |
| `accordsFem() dans gazette2.js` | 2 | 7 | 7 | 0 | 0 | 9 |
| `faitDuMatch() dans moteur.js` | 1 | 58 | 58 | 0 | 2 | 61 |
| `expliquerMatch() dans moteur.js` | 120 | 121 | 119 | 2 | 3 | 242 |
| `bilanPlan() dans moteur.js` | 6 | 38 | 38 | 0 | 0 | 44 |
| `textePlan() dans moteur.js` | 1 | 17 | 17 | 0 | 0 | 18 |
| **TOTAL** | **1806** | **3648** | **2973** | **701** | **235** | **4988** |
