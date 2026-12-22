# Découpage de `jeu.js` (22/12)

Branche `decoupage-jeu`, partie de `labo-10` (1b5351c). Chantier purement mécanique : aucune réécriture, aucun renommage, aucun reformatage.
L'ancien `jeu.js` (4 245 lignes, 694 973 octets) est remplacé par 14 fichiers `jeu-*.js`, tranches contiguës de l'ancien fichier, dans le même ordre.

## Les fichiers (ordre de chargement = `jeu_fichiers.json`)

| Fichier | Octets | Lignes | Lignes de l'ancien `jeu.js` | Contenu |
|---|---|---|---|---|
| `jeu-base.js` | 63 688 | 408 | 1-408 | état global, sauvegardes, nuage, icônes, aide, lexique, défi partagé, blocs de la fiche, pouvoir secret, bulles, jauges, puces, carte de joueur, en-tête |
| `jeu-intersaison.js` | 35 176 | 180 | 409-587 | textes des consignes, rapport, familles et liens de peuples, états, espoirs, cohésion, Cimetière, intersaison, ancien vestiaire |
| `jeu-gazette.js` | 58 176 | 384 | 588-970 | la gazette |
| `jeu-marche.js` | 52 139 | 320 | 971-1289 | légendes, reliques, classement, calendrier, marché, vente, Barnabus, album, chineur, échanges |
| `jeu-fiche.js` | 39 399 | 199 | 1290-1487 | club complet, fiche de joueur, club adverse, offre, écran titre, solo, accueil, multi, réglages, thèmes |
| `jeu-vestiaire.js` | 36 658 | 219 | 1488-1705 | sous-onglets, médailles, livre, musée, happenings, vestiaire, dépêches, bonus, pacte, alertes, taverne, vote du bilan |
| `jeu-match.js` | 60 454 | 336 | 1706-2040 | effectif à compléter, feuille de match, mission, défis, carnet de la semaine, écran du match, prime, mini-composition |
| `jeu-plan.js` | 36 202 | 238 | 2041-2277 | plan en une ligne, roue, préréglages, éventail, preuves, plan de jeu, consignes permanentes, mi-temps, ordres |
| `jeu-plateau.js` | 69 041 | 451 | 2278-2727 | avis de décès, tiroir, prêt, coupe, division, couleurs et liens des plans, plateau des disques, emblèmes, carnet des signatures, primes, danger |
| `jeu-equipe.js` | 60 354 | 354 | 2728-3080 | saison découverte, notions, nouveautés, conseil du coach, éclaireur, mode simple, aides, composition, entraînement, carnet de Barnabus |
| `jeu-courrier.js` | 19 295 | 125 | 3081-3204 | boîte aux lettres, `vueVestiaire` |
| `jeu-club.js` | 41 340 | 222 | 3205-3425 | attractivité, caisse, encadrement, infrastructures, évolutions, répertoire, registre, président, club, ligue, guide |
| `jeu-rendu.js` | 62 520 | 423 | 3426-3847 | pronostic, tutoriel, onglets, stabilité de l'écran, `rendre`, navigation, `lancerJournee`, après-match, cérémonie, direct |
| `jeu-actions.js` | 60 713 | 399 | 3848-4245 | `action`, `action0`, glisser-déposer de la composition, écouteurs du document, démarrage |

Total : 695 155 octets = 694 973 + 13 × 14 (la ligne `'use strict';` ajoutée en tête des 13 fichiers qui suivent le premier). Le plus gros fait 69 Ko.
Les thèmes sont parfois mêlés (par exemple les avis de décès en tête de `jeu-plateau.js`) : l'ordre d'origine n'a pas été touché.

## L'invariant, et sa seule entorse

`bash labo10/decoupage/verif.sh` recolle les fichiers dans l'ordre et compare à `git show 1b5351c:jeu.js` :

    IDENTIQUE octet pour octet à 1b5351c:jeu.js
    sha256 des deux côtés : 77dc8b969401b74eb7b3ea4683fc2bbcca53d62622698482ceb446526d627134

**Entorse assumée** : la comparaison se fait après avoir retiré la première ligne `'use strict';` des fichiers 2 à 14.
L'ancien fichier commençait par `'use strict';`, et une directive ne vaut que pour SON script : sans elle, 13 fichiers sur 14 seraient passés en mode laxiste
(une affectation à une variable non déclarée crée une globale au lieu de lever une erreur, `this` vaut `window` dans une fonction simple…), ce qui est un changement de comportement.
Entre « octet pour octet » et « aucun changement de comportement », c'est le comportement qui a été gardé. Vérifié dans le navigateur : les fonctions des fichiers 2 à 14 sont bien en mode strict, comme avant.
C'est le seul ajout ; aucun commentaire d'en-tête.

## Pourquoi aucun point de coupe ne casse (analyse statique, `labo10/decoupage/dependances.js`, avec acorn)

Entre scripts classiques, `const`/`let`/`function` de premier niveau restent partagés ; ce qui change, c'est que la remontée des `function` ne joue plus qu'à l'intérieur d'un fichier.
Seul le code exécuté au chargement (hors fonction) peut donc casser, s'il atteint une fonction déclarée dans un fichier chargé plus tard.
- 772 énoncés de premier niveau, dont 480 `function`. Aucune fonction déclarée deux fois.
- Seuls trois énoncés APPELLENT une fonction du jeu au chargement : la reprise du thème (`themeActuel`, `appliquerTheme`, l. 1487), `enteteCompo3` (`aide`, l. 3000), et le démarrage (`demarrer`, dernière ligne). Fermeture transitive faite : aucune fonction atteinte n'est déclarée plus loin que l'appel.
- Aucune référence directe au chargement vers une `function` déclarée plus loin (les `addEventListener(…, finMini)` etc. suivent la déclaration).
- Conclusion : n'importe quelle coupe entre deux énoncés était sûre ; les coupes ont été choisies par thème. Chaque coupe est en début de ligne, après la fin de l'énoncé précédent et hors de tout commentaire (vérifié par `labo10/decoupage/coupe.js`), les commentaires de section partant avec le fichier qu'ils annoncent.

## Ce qui a été modifié en dehors du découpage

- `index.html` : la balise `jeu.js` remplacée par 14 balises, au même rang (après `lz-string.js`, avant `effets.js`, `multijoueur/config.js`, `ligue-ui.js`).
- `sw.js` : `'./jeu.js'` remplacé par les 14 fichiers dans `CODE`. `VERSION` NON changée (le code est « réseau d'abord » ; changer la version aurait fait retélécharger images et musiques pour rien). Le nouveau `sw.js` s'installe tout seul et ajoute les 14 fichiers au cache hors ligne.
- `jeu_fichiers.json` (nouveau) : la liste ordonnée de référence.
- `multijoueur/jeu_source.js` (nouveau) : `lire(dossier)` rend le texte recollé (identique à l'ancien `jeu.js`) pour les tests qui lisaient le fichier : `test_consignes`, `test_double_chemin`, `test_necro`, `test_pouvoir_secret` (une ligne changée dans chacun).
- `multijoueur/test_decoupage.js` (nouveau, ajouté à `tous_les_tests.sh`) : liste / `index.html` / `sw.js` d'accord, fichiers présents, directive, syntaxe.
- Commentaires seulement (aucune ligne de code) : `effets.js` (1 commentaire), `gazette2.js` (1), `ligue-ui.js` (4) citaient « jeu.js » ; ils nomment maintenant le bon fichier.
- `CLAUDE.md` : section Architecture.
- `supabase/functions/_shared/jeu.js` n'a RIEN à voir : c'est le paquet du serveur fabriqué par `multijoueur/construire.js` (moteur + ligue), il garde son nom.

## Vérifications

Fichier de ligue : celui du 21/12 (`11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json`).

1. Invariant : identique octet pour octet (voir plus haut).
2. Syntaxe : chaque fichier passe seul `new Function(...)` ; les 14 recollés aussi.
3. `bash multijoueur/tous_les_tests.sh <fichier>` : **44 réussis, 0 en échec** (les 43 d'avant + `decoupage`). Après rebase sur `labo-10` (04f1e60, qui ajoute `test_espoirs_rattrapage` sans toucher à `jeu.js`) : **45 réussis, 0 en échec**, et l'invariant tient aussi contre `04f1e60:jeu.js`.
   `python3 multijoueur/test_solo.py . --strict --themes stade,fer` : tout est bon. `python3 multijoueur/test_ecrans.py` : tout est bon.
   `LONGS=1 …` : 44 réussis, **2 en échec : `stabilite` et `liens`**. Ces deux échecs existent AUSSI sans le découpage : les mêmes tests lancés sur une copie de 1b5351c avec l'ancien `jeu.js` donnent
   - `test_stabilite` : le même cas, mot pour mot (« solo · Vos chances : après "Essayer" (levier 3), le rafraîchissement défait l'écran : "42" → "44" ») ;
   - `test_liens` : le même cas (« solo · Boîte aux lettres : data-act=nvxTout a l'air cliquable mais ne fait rien »), plus un second en ligue sur la copie d'origine (« GAZETTE : pageG v=6 "Votre club" ») qui n'est pas sorti sur la version découpée (sans doute capricieux).
   Ils ne viennent donc pas du découpage et n'ont pas été corrigés ici (chantier sans changement de comportement) : à traiter à part.
   `node multijoueur/test_double_chemin.js` (hors suite) échoue aussi avant comme après, sur le même cas (« cohGo » / `stageCohesion`).
4. Navigateur réel (`labo10/decoupage/parcours_reel.py`, vrais clics) : 24 scripts chargés, aucune erreur ni avertissement de console ; création d'un club depuis l'écran titre, match joué (direct, puis « Retour au vestiaire »), gazette (une, « Pourquoi ? », tableau noir), effectif, fiche d'un joueur, club, ligue, courrier : aucune erreur.
   Comparaison avant/après (`labo10/decoupage/compare_ecrans.py`, mêmes graines, hasard et horloge figés) : écran titre + 29 écrans d'une partie jouée 6 journées (vestiaire, étapes du match, plateau des plans, équipe, entraînement, ligue, marché, club, 9 pages de gazette, courrier, fiche, club adverse) : HTML **identique au caractère près**, même état de partie, même nombre de fonctions globales (1 074), mode strict identique.
5. `git grep "jeu\.js"` hors `labo10/` et hors .md : il ne reste que `supabase/functions/_shared/jeu.js` (paquet du serveur, autre fichier).

## Pièges et points d'attention

- La directive `'use strict';` par fichier (voir plus haut).
- `try{…}catch(e){}` de premier niveau : une erreur d'ordre de chargement y serait passée sans bruit, d'où l'analyse statique plutôt qu'un simple « ça se charge ».
- Trois endroits à tenir d'accord à la main (`jeu_fichiers.json`, `index.html`, `sw.js`) : `test_decoupage` les compare.
- L'artefact du Labo se publie avec une liste de fichiers : y mettre les 14 `jeu-*.js` et retirer `jeu.js` (sinon écran blanc).
- Les numéros de ligne cités dans les anciens comptes rendus (`jeu.js` l. 363…) ne valent plus.
