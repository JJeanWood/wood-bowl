# Étape 7 — Rééquilibrer le moteur des plans pour que la roue dise vrai (18/12)

Mesure : `labo10/mesure_plans.js` sur les **vrais clubs** de la ligue « HEIN?! » (fichier du 17/12), les 6 paires de clubs les plus proches en force (0 à 5 % d'écart), 80 matchs par côté et par paire, **chaque plan joué autant à domicile qu'à l'extérieur** : 1 920 matchs par duel de plans (écart type ≈ 1 point). Points : victoire 1, nul ½. Sorties : `mesure_plans_avant.txt`, `mesure_plans_apres.txt`, `mesure_plans_apres_maitrisees.txt`.

## La découverte : l'avantage du terrain faussait la première analyse
L'analyse précédente (`analyse_apprentissage.md`, section 1 : Sol 57, Chaos 44, Lecture 45, « Chaos bat Mur » à l'envers) faisait toujours jouer **à domicile** le premier plan de chaque duel, et l'ordre de la liste mettait Sol en tête et Chaos/Lecture en dernier. L'avantage du terrain vaut ~7 points sur 100 : il fabriquait ces écarts. Avec domicile et extérieur équilibrés, le moteur d'avant était déjà juste sur les forces (48 à 51) et sans lien à l'envers ; il manquait surtout de **franchise** sur les liens (56 à 61).

## Réglages (moteur.js)
- `CONTRE_BONUS` 1,08 → **1,11** : chaque lien plein vaut désormais 61 à 68 points à celui qui contre (textes et aide passés à « +11 % »).
- `LECTURE_K` 1 → **0,75** (la Lecture lit tous les plans de base : avec le bonus à 1,11 elle serait montée à ~54) ; et **plus de malus de lecture (−3 %) contre Équilibré ou Chaos**, qu'elle ne lit jamais : c'était la cause des liens de jokers trop forts contre elle (Équilibré > Lecture 60).
- Signatures trop faibles même maîtrisées : **Verrou** (38-41 %) : attaque −10 % quand il mène (avant −30 %), +5 % en défense avant de mener (avant +1 %), attaque adverse −3 % / −5 % (`VERROU_ATT`, `VERROU_DEF`, `VERROU_K`) → 46 % ; **Ballet** (43 %) : `BALLET_K` 0,35 → 0,5 (son « demi-bonus ») → 45 %.

## Avant / après (vrais clubs)
| | Avant | Après |
|---|---|---|
| Force propre contre un tirage uniforme des 7 autres | Sol 50 · Contre 49 · Pressing 51 · Aérien 49 · Mur 48 · Équilibré 51 · Chaos 49 · Lecture 51 | Sol 50 · Contre 49 · Pressing 52 · Aérien 50 · Mur 48 · Équilibré 51 · Chaos 49 · Lecture 52 |
| Liens pleins (points de qui contre) | 56 à 61 (moyenne 59,3) : Contre > Pressing 56, Sol > Contre 59, Sol > Pressing 59… | **61 à 68 (moyenne 63,9)** : Sol > Pressing 61, Contre > Pressing 62, Sol > Contre 63, Mur > Contre 63, Mur > Sol 64, Aérien > Sol 65, Pressing > Aérien 65, Aérien > Mur 66, Pressing > Mur 68 |
| Liens de jokers | 54 à 60 | 55 à 59 |
| Liens à l'envers | aucun | aucun |
| Signatures (condition supposée remplie, « brouillon ») | 41 à 51 | 42 à 50 (Verrou 46, Ballet 45 après retouche) |
| Signatures « maîtrisées » | — | 45 à 55 (Verrou 46, Ballet 45, Pelote 54, Commando 55) |

Limite de la mesure des signatures : leur condition de composition est supposée remplie (les vrais clubs n'ont pas toujours 2 nains, 2 elfes…) ; leur force réelle dépend aussi de la composition qui les débloque. Objectif (4) tenu au niveau « maîtrisées » ; au premier match (« brouillon »), quelques-unes restent à 42-45 (Pacte, Curée, Nuée) : elles montent avec la maîtrise (3 / 6 / 10 matchs).

## Tests
Toute la suite verte (`tous_les_tests.sh`), dont `test_graphe`, `test_verdict_plan`, `test_pilote`, `test_consignes`.
