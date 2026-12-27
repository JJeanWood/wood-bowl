# Retours de Juju du 27/12 (branche `retours-2712`, LABO SEULEMENT)

Partie de `labo-10` (de9a86a). Rien sur `main`, rien sur `labo-10`, rien dans l'artefact. Captures avant / après (390 × 844) : `labo10/retours_2712/avant/` et `apres/`, refaites par `capture.py`.

## 1. Paris retirés
- `PARIS_EN_PAUSE=true` (tête de moteur.js), code gardé. Plus de panneau « La taverne » (il ne contenait que les paris et les pronostics 1/N/2), plus de trophées du devin et du bookmaker, plus de questions sur les paris dans le bilan de fin de saison.
- `parier` et `pronostiquer` refusent (« Les paris sont fermés. »), donc les gestes `pari` et `pronos` du serveur aussi.
- `rembourserParis(S)` : une mise déjà posée revient dans la caisse une seule fois (chargement solo, chaque passage du serveur, jour du match), avec une ligne dans la gazette suivante.
- Restent : l'événement du bookmaker gobelin, le registre des pronostics de la gazette (`regP`).

## 2. Arbitre et prime sur l'écran du match
- `trLeviers` / `trLeviersHTML` / `trLevier` (action `trLev`) : deux interrupteurs sous la consigne, prix affiché, allumé en jaune ; grisé si impossible, et le toucher dit pourquoi. Sortis de « Réglages » (qui garde la pause, les consignes permanentes de ligue, « Tout régler comme le coach »). L'ancien écran garde les siens.
- L'étoile vient de `primeConseillee` (calcul court), jamais de `reglagesConseilles`.
- `trAjuster` : sous 372 px de terrain, classe `serre` : consigne et leviers sur une seule rangée, petites légendes cachées, terrain 322 px au moins.

## 3. Effectif : déplacer au doigt
- Appui long de 300 ms n'importe où sur la ligne (au doigt), glisser simple (à la souris), poignée ⠿ de 44 px prise tout de suite. Bouger avant 300 ms = défiler comme d'habitude. Près des bords, la page défile seule.
- Lâcher sur un joueur d'une autre zone = échange ; sur la zone = il y va ; zone pleine = échange avec le plus proche du doigt (il s'allume avant).
- Flèche ▲ ▼ sans place : le joueur est pris (`mcSel`, le même que sur le terrain), on touche l'autre. Un blessé change de place entre banc et réserve, n'entre jamais en jeu.
- Tout passe par `mcEchanger` : une seule règle d'échange pour le terrain, la fenêtre de composition et Effectif.

## 4. Flèches entre voisins
- `flArc` : quand les ronds sont proches, ou qu'un coéquipier est sur le chemin, la flèche « Protéger » passe en arc au-dessus des portraits (second calque `.tr-fil.haut`). Six arcs essayés, on garde celui qui cache le moins. Même chose pendant le glisser. Bouclier sur le protégé. Titulaires un peu plus écartés.

## 5. La même équipe partout
Causes trouvées :
1. le terrain montrait la feuille de match complétée d'office, Effectif seulement les titulaires disponibles ;
2. l'ordre choisi à la main (`ordreLibre`) n'était suivi que par Effectif ;
3. le terrain ne rangeait pas le banc (jusqu'à 8 remplaçants montrés, 4 au serveur) tant qu'on n'était pas passé par Effectif ;
4. un blessé guéri faisait un septième titulaire : « en jeu » dans Effectif, invisible sur le terrain ;
5. en ligue, l'ordre du banc ne survivait pas à l'aller-retour (un joueur sorti repassait derrière la réserve), et le serveur comptait un titulaire blessé dans les six places, donc écartait le dernier titulaire valide.

Désormais `zonesMini` est la seule lecture, pour les trois écrans. Les ordres de ligue portent `ordre` (l'ordre exact du club), lu par `construireSolo` et `appliquerOrdres` (`rangerSelon`). Un remplaçant entré d'office est titulaire partout, « remplace Untel ».

## 6. Rapport du stratège
- `rapportStratege` (jeu-equipe.js) remplace « Rapport d'éclaireur » et « Le rapport de votre stratège » : « Rapport de » + son nom, son niveau ; ce qu'ils préparent, son conseil, leur équipe, ce qui le fait dire, sa confiance. Le plan vient de `planStratege`, comme sur le terrain.
- Sans stratège : leurs derniers plans, leurs absents, un bouton vers l'encadrement. Aucun plan probable, aucun verdict.
- Le conseil de consigne donné sans stratège est désormais signé Barnabus. Aucun calcul changé.

## 7. Note du match
- `NOTE_K`, `noteMatch` (moteur.js) : protections, adversaires sonnés et sortis, star sortie, attaques repoussées (partagées selon la part de chacun dans la défense), marquage réussi, match sans but encaissé. Sans fait marquant (but, passe, sortie, protection), le bonus s'arrête à 9.
- `faitsPerf` (gazette.js) : trois faits au plus sous le joueur du match, jamais « 0 but ».

Mesure : vraie ligue du 21/12, 2 240 matchs, une équipe sur deux donne des ordres (`mesure_notes.js` ; sorties dans `notes_avant_ord1.txt`, `notes_apres_ord1.txt`) :

| Poste | Joueur du match avant | après | Note moyenne avant | après |
|---|---|---|---|---|
| Cogneur | 5,1 % | 24,6 % | 6,17 | 6,81 |
| Pilier | 0,7 % | 6,1 % | 6,12 | 6,93 |
| Coureur | 51,8 % | 36,1 % | 7,02 | 6,89 |
| Passeur | 42,3 % | 33,2 % | 7,15 | 7,02 |
| **Cogneurs + piliers** | **5,8 %** | **30,7 %** | | |

Un joueur qui marque au moins un but : 8,28 avant, 8,19 après. Sans aucun ordre donné : 5,1 % → 25,7 %.

Les matchs ne changent pas : même empreinte des 2 240 scores et de leurs événements, et mêmes scores sur 40 saisons solo. Avec `noteMatch` neutralisée, `MATCHS=1 test_non_regression` est identique sur 3 saisons.

**Effets de bord**
- Le joueur de la saison (meilleure moyenne) gagne +3 à ses quatre notes et un tableau. Sur 40 saisons solo : cogneur ou pilier 0 fois avant, 20 fois après (`trophees.txt`). À partir de la saison 2, les matchs peuvent donc différer d'une partie à l'autre : `MATCHS=1 test_non_regression` brut signale ces écarts (moyennes `sn`, tableaux, +3).
- Deux tableaux font une légende maison : un cogneur peut cumuler « meilleure moyenne » et « meilleur cogneur ».
- La révélation de la saison et les surnoms « 10 sur 10 » suivent la nouvelle note.
- Le déclic des jeunes lit encore l'ancienne note (`perf.n0`) : le rythme de progression ne bouge pas.
- Aucune prime ne dépend de la note.
