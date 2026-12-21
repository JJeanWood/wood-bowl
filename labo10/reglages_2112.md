# Réglages du 21/12 (décisions de Juju) : entraîneur adjoint, tir et terrain (fatigue annulée)

## 1. Entraîneur adjoint : les derniers AMIS
`poserAdjoints` (moteur.js) ne regarde plus que les clubs humains du classement final : l'ordinateur ne compte plus.
Nombre d'adjoints : `nbAdjoints(n)` = round(0,45 × n), au moins 1, au plus 3, jamais tous les amis.
1 ami → 0 ; 2 → 1 ; 3 → 1 ; 4-5 → 2 ; 6 et plus → 3.
Vraie ligue (fichier du 18/12, classement final S1 : Tataneurs, Pigeons, Guiboles, Érudits, Sylvebrune, Groslard, Chiens, Chaos) :
**Érudits, Chiens, Chaos Gringos**. C'est vérifié avec `completerIntersaison`, et la brève « LE COUP DE POUCE DE LA LIGUE » les nomme tous les trois.
Les textes du jeu ne parlaient pas de « seconde moitié », donc rien n'est à changer dans l'aide. `test_etape8` a été mis à jour.

## 2. Fatigue : ANNULÉ (Juju, 21/12, 13h06)
Le commit f9c0d01 (repos +6 pour qui vient de jouer, joueur « cuit » sous 55, fatigué au banc mis au repos, rotation dès 55, l'ordinateur qui fait tourner, alertes de Barnabus « cuit ») est **annulé en entier**.
Juju : « En ligue je n'ai pas remarqué de problème, ils étaient souvent fatigués, il y avait déjà un enjeu ; c'était bien comme c'était. » Le kiné n'est pas touché.
Retour exact à l'état d'avant : repos +18, `FRAIS` {seuil 50, écart 25, ratio .72}, pas de `REPOS_K`/`FORME_K`/`ROT_IA`, `compoCoach` et `piloteAuto` comme avant, textes d'aide et alertes d'avant.
Vérifié : `test_non_regression` entre cette version et 2d59b9e (avec `MATCH_K.comp` .6) → identique sur 6 parties de 3 saisons (avec et sans styles).
`test_fatigue` est retiré (et de `MAJ`). Les outils de mesure restent (`labo10/cap/fatigue.js`, qui compte aussi les repos par titulaire et les progrès de l'effectif, `lancer.sh`, `an_fatigue.js`, options `EVAL`/`PASSIF` de sim.js).

Pour mémoire, l'état actuel mesuré en solo (150 parties, 2 saisons, plan de Barnabus) :

| | % V S1 | forme tit. S1 | repos/titulaire S1 | % V S2 | repos/titulaire S2 |
|---|---|---|---|---|---|
| « Conseillé » seul | 39,9 | 61,6 | 2,8 | 27,2 | 1,9 |
| « Faire tourner » chaque semaine | 37,9 | 64,1 | 2,3 | 24,1 | 1,8 |
| jamais de repos | 28,5 | 45,2 | 0 | 12,9 | 0 |

## 3. Tir moins comprimé et terrain doublé
Saison 2 de la vraie ligue (fichier du 18/12), 100 simulations par réglage, avec les nouveautés 1 et 2 (la fatigue d'alors, annulée depuis).
« Écart » = écart-type des points par match moyens entre clubs (plus grand = la force compte plus).
« Hasard » = écart-type d'une simulation à l'autre.

| `MATCH_K.comp` / `TERRAIN_K` | Guiboles 1ers | Guiboles pts/match | Érudits 1re moitié | Chiens 1re m. | Chaos 1re m. | Écart | Hasard |
|---|---|---|---|---|---|---|---|
| .9 / doublé (Labo) | **69 %** | 2,07 | 80 % | 48 % | 21 % | 0,32 | 0,36 |
| .6 / doublé | 56 % | 1,98 | 85 % | 52 % | 19 % | 0,30 | 0,34 |
| .9 / ancien | 61 % | 2,05 | 81 % | 52 % | 16 % | 0,32 | 0,36 |
| .6 / ancien (appli) | 53 % | 1,96 | 89 % | 52 % | 20 % | 0,29 | 0,34 |

- **Tir moins comprimé (.9) : remis à .6 (valeur de l'appli).** Il donne aux Guiboles +13 points de chances d'être premiers avec le terrain doublé et +8 avec l'ancien, soit 65 % contre 54,5 % en moyenne. Il ajoute aussi un peu de hasard (0,36 contre 0,34). Il creuse l'écart en faveur du plus fort, ce qui est le cas de retrait prévu.
- **Terrain doublé : gardé.** Il ne change ni le hasard (0,36/0,36 et 0,34/0,34) ni l'écart entre clubs (0,32/0,32 et 0,30/0,29). Les points des Guiboles ne bougent que de 0,02 par match. L'effet sur leurs chances d'être premiers (+8 et +3) reste dans le bruit (±7). Dans la vraie ligue, seuls les Tataneurs ont un terrain (niveau 1). L'effet est neutre au départ, et c'est un investissement à la portée de tous.
- Rappel : `TERRAIN_K` est le **terrain d'entraînement**, qui accélère la progression. L'avantage de jouer à domicile (+5 %) n'a jamais été doublé et ne change pas.

Outils : `labo10/cap/lancer.sh dossier N` (simulations de la S2 réelle ; `EVAL='MATCH_K.comp=.6'`, `TERRAIN_OLD=1`, `PASSIF=1,3,5`) et `labo10/cap/an_fatigue.js dossier`.
