# Ergonomie : mise en œuvre (18/12, branche `labo-10`)

D'après l'audit validé par Juju (`labo10/ergonomie.md`, maquettes `labo10/ergonomie/maquettes/`).
Captures avant/après en 390 × 844 tactile : `labo10/ergonomie/apres/` (`avant_*` = labo-10 au commit 1422f23, `e1_*` = après l'étape 1, etc. ; `_haut` = ce qu'on voit en ouvrant l'écran, `_entier` = toute la page, barres fixes remises dans le flux).
Script de mesure (non versionné) : `/home/claude/outils_ergo/captures.py <jeu> <sortie> <préfixe>` (partie solo graine 5, 7 journées jouées, toutes notions affichées).

## Étape 1 : améliorations rapides

| Ce qui change | Où |
|---|---|
| L'affiche (contre qui ?) et l'éclaireur passent EN TÊTE de l'écran du match ; puis ① plan, ② ordres (juste sous le plan), ③ consigne ; les nouvelles (pastilles) ensuite | `ongletMatch()` (`teteH` / `nvH`) |
| La mi-temps n'est plus dans les ordres (elle reste sur le plateau des disques) ; « pour les passionnés, on peut très bien s'en passer » retiré ; « Ordres avancés » devient « ② Ordres » | `ongletMatch()` |
| Carnet « Cette semaine » replié en une ligne : « 1 chose à régler · 🎯 défi 2/4 · 4 conseils › » + « Régler comme le coach » ; seuls l'alerte bloquante, la lettre et un défi à choisir restent visibles | `carnetSemaine()` (`.carnet.c1`) |
| Consigne en une phrase (`CONS_COURT`), le texte complet derrière « ? » ; prime de match en une ligne (« Prime ? [Pas de prime] [Promettre 25 po] ») | `consS`, `blocPrimeMatch()` |
| Vos chances DANS le bouton Jouer (« 22 % de victoire », `pctJouer()`), barre du bas 94 → 64 px ; « Vos chances » en bas réduit à une ligne + la barre (toucher = détail) ; en ligue, le pourcentage s'affiche aussi à côté de l'heure du coup d'envoi | `vueVestiaire()`, `blocChances()`, `LigueSolo.habiller()` (regex du bouton Jouer élargie) |
| En-tête sur une ligne : petit logo, club, « Saison 1 · J8/10 · 2e », caisse, ?, ⚙ (115 → 58 px) | `entete()` (`.entete.e1`) |
| Cibles tactiles ≥ 44 px : « qui bat qui ? », « 4 conseils › », « Votre plan, la semaine dernière », « Vos chances », noms du classement, logo, ?, ⚙ ; flèches ▲▼ de la compo : zone de toucher élargie à 44 px (le dessin garde 28 px pour ne pas casser la grille) | `style.css` (bloc « ERGONOMIE, étape 1 ») |
| « Préparer le prochain match › » à la fin de la gazette (dernière page, sous « À suivre ») | `vueGazette()`, action `preparer` |
| Ligue, « Les matchs » : une ligne par match ; un toucher montre titre + chapeau + homme du match ; le récit entier reste derrière « Tout le récit » (et « Lire dans la gazette » pour son match) | `vueMatchs()` (ligue-ui.js, `edRecit`) |

Mesures (solo, milieu de saison, 390 × 844, haut de page en px) :

| | avant | après |
|---|---|---|
| Hauteur de la page du match | 1 453 | 1 333 |
| En-tête / barre Jouer | 115 / 94 | 58 / 64 |
| Affiche (contre qui ?) | 777 | 315 |
| Plan de jeu | 388 | 542 |
| Ordres | 1 078 (sous la consigne et les nouvelles) | 656 (juste sous le plan) |
| Consigne | 502 | 720 |
| Vos chances | 1 142 (bas de page) | dans le bouton Jouer, toujours visible |
| Cibles < 40 px sur l'écran du match | 6 | 1 (une puce de forme sans texte) |

Tests : `test_ecrans.py` adapté (« Les matchs » : ligne compacte, puis « Tout le récit »).
