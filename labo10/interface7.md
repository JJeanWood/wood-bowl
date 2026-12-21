# Labo 10/10 : tour 7, interface

Ce tour répond aux points « interface » du 6e audit (8,5/10). Captures dans `/home/claude/captures_t7/` (390×844 et 1280×800), outils dans `/home/claude/outils_t7/`.

## 1. Le défi du peuple, visible d'office
- Constat : la ligne « Objectif du président » (qui contient le défi) n'apparaissait qu'avec « tout afficher » (`carnetTout`).
- Solution : `ligneDefiSaison()` (jeu.js) ajoute une ligne courte sous le carnet « Cette semaine », en mode compact comme en mode complet : `🎯 Défi « Terreur des Tavernes » 2 / 6 adversaires sortis sur blessure` (« réussi ! » une fois atteint). Le détail (prime de 30 po, +3 de popularité) est dans la bulle d'aide. Elle s'affiche en solo, saison 1, tant que le défi n'est pas soldé. En ligue, il n'y a pas de défi, donc pas de ligne.

## 2. L'alerte « 1 chose à régler »
J'ai fait le recensement sur 10 journées avec 4 graines (orque, elfe, gobelin, humain), en cliquant sur « Régler comme le coach » à chaque journée (`alertes2.py`).
- **Faux positif n° 1, la lettre** (le cas de l'audit, presque à chaque journée) : un rebondissement sans réponse s'efface tout seul à la journée suivante (moteur.js, `g.evt=null`). Ce n'est donc pas une chose à régler. La lettre devient une ligne « ✉️ Courrier : … [Lire] », toujours visible, qui ne compte plus dans l'alerte. Sur l'onglet Match, la pastille « ! » devient « ✉ ».
- **Faux positif n° 2, « Aucun passeur titulaire »** (orques, journées 4 et 6) : le seul passeur du banc était épuisé (forme 46–47), le coach le laissait souffler et l'alerte restait même après « Régler comme le coach ». S'il n'y a sur le banc aucun remplaçant à ce poste avec au moins 55 de forme, c'est désormais un conseil : « Aucun passeur titulaire : Urzog est épuisé (forme 46), le coach le laisse souffler (−8 % en attaque). »
- Les alertes restantes ont toutes un geste utile : « Effectif trop court » (emprunter ou recruter), « X est épuisé, Y est plus frais » (Faire tourner, qui disparaît après le coach) et « Seulement n titulaires » (Compléter).
- Après correction, il n'y a plus aucune alerte sur 10 journées pour les orques. Pour les autres peuples, seules les alertes d'effectif trop court restent (de vrais trous dans l'effectif : blessés et suspendus).

## 3. Bourse aux échanges : 3 repères
`reperes3(p)` affiche la note au poste, la forme (colorée) et l'état (●, ▾, !, ✚, ⛔, ✈, avec une bulle). Ces repères remplacent « âge · FOR · VIT · ADR » sur la liste « Vos joueurs à l'échange », les jauges FOR/VIT/ADR/SPÉ/Forme des cartes « Joueurs proposés » et l'en-tête de « Faire une offre » (avec sa liste « Vous donnez »). Le détail se trouve sur la fiche (toucher le nom d'une carte).

## 4. La pagination de la gazette tient sur une ligne
Les points ne passent plus à la ligne (`flex-wrap:nowrap`). En dessous de 480 px, « ‹ Préc. » et « Suiv. › » sont plus étroits. Mesure : une seule rangée de 14 px de haut, en 390 comme en 1280.

## 5. « À revoir » : un vrai temps fort
`tempsFort(a)` garde un match seulement dans ces cas : une victoire notée 7 ou plus, un nul noté 8 ou plus avec un but du joueur, ou un 9 ou plus avec un but. Classement : les victoires d'abord, puis la note, puis le but. Sinon, rien ne s'affiche. Vérification : quand tous les « meilleurs matchs » deviennent des défaites 0-2 à 6/10, le bloc est vide. Si le joueur touche lui-même une étoile ★, on lui montre ce match quoi qu'il arrive (c'est son choix). La mention « plus beau match du club » n'apparaît qu'à partir de 7/10.

## 6. Relecture des textes (390, 10 journées, 3 graines, tous les écrans et les 9 pages de gazette)
Corrigé dans gazette2.js :
- « 4 joueurs évacué » et « 2 joueurs sorti » deviennent « évacués » et « sortis » (Vieux Gaspard).
- « L'infirmerie garde ses pensionnaires : 2 pensionnaires » devient « L'infirmerie ne désemplit pas pour autant : Durin et Gudrun » (prénoms jusqu'à 3, puis « 5 blessés »).
- « le retour de Ysmaël » devient « d'Ysmaël ».

Le reste des signalements est de faux positifs (h aspiré, « évitez de le contrarier », points de suspension). Je n'ai rien trouvé dans les fichiers des autres agents. Deux remarques hors de mon périmètre ou que j'ai laissées en l'état :
- en-tête de la caisse : « 337po » est collé pendant l'intersaison (sur l'onglet Marché) ;
- onglet Match : « aucun : votre équipe joue sans » passe sur 2 lignes en 390. Je n'y ai pas touché, car Juju veut garder la mise en page de cet onglet.

## Tests
test_solo `--strict --themes stade,fer` OK · test_ecrans OK · test_ligue OK · test_plans_secrets OK · test_pourquoi OK (0 incohérence) · test_bascule ligue.json OK · sonde « aucun élément > 390 px » : 0 débordement (16 écrans × 2 largeurs, plus la bourse aux échanges, l'album et la gazette).
Le moteur n'est pas touché : les résultats ne changent pas.
