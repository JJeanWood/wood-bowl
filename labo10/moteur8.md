# Labo 10/10 — tour 8 (moteur / game design)

## A. Plans visibles après le match (décision de Juju)
Retour au comportement de l'appli : `vuePour` ne masque plus les plans ni les pots-de-vin des amis (plus de `plansSaison`) ; le stratège (`enquete`) relit les plans joués, amis compris ; jeu.js : « Leurs derniers matchs » nomme les plans, plus de mention « plan tenu secret ». Seules les formations secrètes inconnues restent masquées (comme main).
La gazette (articles, comptes, Pourquoi ?) ne nomme toujours pas le plan d'un ami. Test : `node multijoueur/test_plans_visibles.js` (remplace test_plans_secrets).

## B. Défi de saison au choix (remplace le défi du peuple)
13 défis (`DEFIS_SAISON`, moteur.js) ; 3 proposés à chaque saison (tirage sans hasard du moteur : les matchs ne changent pas), un geste dans le carnet « Cette semaine » ; sans choix, le coach prend le premier au 1er match. Réussi : +25 po, +3 popularité, ligne au palmarès ; raté : phrase drôle propre au défi. Ligue : action `defiSaison` (ligue.js / ligue-ui.js) ; la ligue en cours n'a pas de défi avant la saison 2 (posé à la journée 0). Vieux défis du peuple : toujours comptés et soldés.
Réussite mesurée (coach auto, 54 saisons solo) : cadenas 31 %, choral 69 %, saint 59 %, remontada 22 %, enchaînement 30 %, increvables 41 %, artifice 56 %, fessée 44 %, forteresse ~43 %, déménageurs 63 %, tombeur 59 %, canonnade (27) à remesurer, rempart 43 %. Mesure : `/tmp/m8_mesure.js`.
À faire : remontada et enchaînement un peu durs ; mention dans la gazette.

## C. Textes
Prime : « Promettre », notion lue dans `PRIME` (forme, %, hausse, versée si victoire). « Joyeux bazar 4 peuples +7 % » → « Bric et broc », texte lu dans `ETATS` (`bonusTxt`).

Tests passés : test_ligue, test_bascule ligue.json, test_solo.py --strict, test_plans_visibles.
