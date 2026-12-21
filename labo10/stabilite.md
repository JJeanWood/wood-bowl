# Chasse aux états d'écran qui se perdent, aux liens morts et aux textes illisibles (21/12)

Juju : « Quand on clique sur un onglet / un volet, il se referme derrière. » — « On peut cliquer sur toutes les médailles, ça ramène au stade, ça n'a aucun sens. » — « Les défis dans le courrier du vestiaire sont invisibles. »

## Les outils

- `multijoueur/test_stabilite.py` (≈ 8 min) : solo puis ligue (faux serveur dans la page), 390×844. Pour chaque onglet du bas, chaque sous-onglet, chaque étape du match et chaque fenêtre (fiche d'un joueur, club adverse, boîte aux lettres, guide, chances, album) :
  ouvre chaque volet, défile à mi-page, puis « secoue » l'écran (rendre(), rafraîchissement de la ligue après un geste d'un autre ami, rafraîchissement après un geste à soi) et vérifie : volets toujours ouverts, refermés toujours fermés, défilement en place, saisie en cours gardée (et le curseur dans le champ), toucher pas « mangé » quand l'écran se redessine pendant l'appui, chaque bouton de l'écran suivi d'un rafraîchissement IMMÉDIAT (< 350 ms, avant l'envoi des ordres) ne défait rien. En ligue ensuite : un match tombe, une lettre arrive.
- `multijoueur/test_liens.py` (≈ 15 min, `--liste FICHIER` pour le relevé complet) : touche TOUT ce qui se touche (boutons, data-act, data-l, liens, résumés, éléments au curseur « main ») et note où ça mène. Échoue sur : « a l'air cliquable mais ne fait rien », une médaille qui ne mène pas à sa description, un nom de joueur qui ne mène pas à sa fiche, une erreur de page.
- `multijoueur/stab_commun.py` : serveur local, faux serveur de ligue, partie solo, ligue de 3 amis en pleine saison, outils glissés dans la page. `WB_RACINE=<dossier>` pour tester une autre copie (l'appli).
- `test_solo.py` : la boîte aux lettres est ouverte avec CHAQUE sorte d'article (lettre, bienvenue, tableau noir, défi en cours ET défi à choisir, nouvelles du match, taverne, conseils de Barnabus, médaille) ; la suite le lance sur les 4 thèmes du Labo (stade, fer, orage, forge).
- Dans la suite : `LONGS=1 bash multijoueur/tous_les_tests.sh [fichier]` ajoute test_stabilite et test_liens (trop longs pour chaque passage).

## Ce qui cassait, et pourquoi

| Écran | Geste | Cause | Correctif |
|---|---|---|---|
| Fiche d'un joueur, club adverse, guide, chances, album (solo et ligue, Labo et appli) | défiler dans la fenêtre, puis un rafraîchissement | `$app.innerHTML` recrée la fenêtre : son défilement repartait à 0 | `rendre()` note le défilement de chaque fenêtre et le remet (seul celui du courrier était gardé) |
| Match › plan de jeu, longues pages | rafraîchissement | la page raccourcissait le temps de rouvrir les volets mémorisés : le défilement sautait | `rendre()` remet le défilement de la page après avoir rouvert les volets ; un défilement voulu par le code (`scrollTo`, `scrollIntoView`) passe toujours |
| Tous les onglets (solo, ligue, Labo, appli) | toucher un bouton pendant qu'un rafraîchissement / le direct / une minuterie redessine | le bouton était remplacé sous le doigt : le toucher était « mangé » | un rendu qui tombe pendant un appui attend que le doigt se lève (1,5 s au plus) |
| Volets de même titre (album « Ce qu'elle fait », « Le détail »…) | en ouvrir un, puis rafraîchir | la clé du volet (classe + titre) était la même : tous s'ouvraient | clé = écran ou fenêtre + titre + rang parmi les volets de même titre |
| Club › Le club (code d'un défi entre amis), Commissaire | taper sans valider, puis rafraîchir | le champ était recréé vide, et perdait le curseur | `SAISIES` : un texte tapé survit tant que le champ n'a pas été validé (un bouton du même bloc vide la mémoire) ; le curseur revient dans le champ |
| Ligue · consigne, plan, compo, réserve, entraînement, « Tout régler comme le coach », « Compo du coach », « Compléter » | rafraîchissement dans les 350 ms qui suivent le geste (réponse d'un autre geste, rafraîchissement silencieux) | `recharger` reconstruisait l'écran depuis les ordres du serveur, pas encore mis à jour : le choix était DÉFAIT à l'écran, puis renvoyé défait au serveur | les ordres pas encore partis priment sur la copie du serveur (`attente` dans `recharger`, ligue-ui.js) |
| Ligue · « Prêt d'urgence » | rafraîchissement | les joueurs proposés étaient tirés à nouveau à chaque reconstruction | la liste calculée par l'appareil survit pour la même journée |
| Ligue · Effectif (réserve) | rafraîchissement | l'ordre de la réserve se mêlait à la tribune | la réserve garde son ordre à la reconstruction |
| Ligue · après une prono de taverne | chaque rafraîchissement | « Oups (g.pronos || []).slice is not a function » : le registre des pronostics (18/12) et les pronostics de taverne partageaient `g.pronos` ; l'un effaçait l'autre, et le registre cessait d'être noté (erreur avalée) | registre dans `g.regP` (`registreDe`, migration douce de l'ancien) — Labo seulement (le registre n'est pas dans l'appli) |
| Match (Labo) · étapes | guide de Barnabus actif | le guide rouvrait SON étape à chaque rendu : impossible d'en ouvrir une autre ; `mUI.plan` ramenait aussi le plan | le guide ouvre son étape une fois (quand sa cible change) ; plus de forçage par `mUI.plan` |
| Éclaireur (ligue) | toujours | « Leur entraîneur a sa réputation… » pour le club d'un AMI (lu comme un club de l'ordinateur) | pas de « réputation d'entraîneur » pour un ami (`enLigueHumain`) |

## Liens morts, mauvaises destinations, faux boutons

| Écran | Élément | Avant | Maintenant |
|---|---|---|---|
| Boîte aux lettres (Labo) | « Toutes mes médailles » de chaque médaille | Club › Le club, ouvert sur le stade, médailles repliées (« ça ramène au stade ») | « Voir la médaille » : fenêtre de la médaille (description, date) avec tout le tableau |
| Bandeau « Médaille de manager » (Labo et appli) | le texte du bandeau | rien | ouvre la fenêtre de la médaille |
| Gazette (Labo et appli) | nom d'un joueur adverse | fenêtre « dangerosité » | sa fiche (où l'on note aussi sa dangerosité) |
| Encadrement (Labo et appli) | « Embaucher » du poste ouvert d'office | rien au premier toucher (il fallait toucher deux fois pour refermer) | referme au premier toucher |
| Mon répertoire / courrier (Labo) | en-tête « Choisissez votre style » d'une carte toujours ouverte | bouton qui ne fait rien | simple titre |
| Effectif (Labo et appli) | case vide à droite d'un joueur sorti | curseur « main », rien | plus de curseur |
| Composition (Labo) | place vide touchée sans joueur choisi | rien | « Touchez d'abord un joueur, puis cette place » |
| Composition (Labo et appli) | « Compo du coach » / « Compléter » déjà appliqués | rien de visible | une phrase répond (« C'était déjà la compo du coach »…) ; « Compléter » depuis une autre étape ouvre la composition |

Relevés complets : `python3 multijoueur/test_liens.py --liste /tmp/liens.txt`. Restent « sans effet » de façon assumée : l'onglet déjà ouvert, l'option déjà choisie, « Tout régler comme le coach » déjà fait (l'encadré « Réglé par le coach » reste), « Ajouter à mon agenda » (télécharge un fichier).

## Contraste (courrier et écran du match)

- Les vieilles règles « papier » du courrier (encre #1d1b18 sur crème) restaient sous les règles du thème et ressortaient dès qu'une manquait (le défi de la saison illisible). Nettoyées : le bloc ne garde que la mise en page, les couleurs viennent du thème ; les surcharges du 21/12 y sont fondues.
- Les 4 thèmes du Labo passent `test_solo --strict` avec chaque article du courrier. Fêtes : bouton « Jouer » de Pâques, Poisson d'avril, Été et Saint-Patrick foncé ; texte du bouton qui suit sa couleur (Halloween, Nouvel An : blanc sur or) ; « Sans passeur » sur le vert de Noël / Saint-Patrick ; or foncé des feuilletons (Nouvel An, Saint-Patrick).

## Appli (main)

Mêmes correctifs centraux (rendre, ligue-ui : ordres pas encore partis, prêt d'urgence, réserve), médaille du bandeau, nom de la gazette → fiche, encadrement, case vide, « Compo du coach ». Pas de boîte aux lettres ni d'étapes du match dans l'appli : test_stabilite et test_liens s'y adaptent seuls (ils parcourent les onglets présents).

## À savoir

- Le test de stabilité a vu une fois (sur 4 passages) l'étape « plan » se fermer en ligue : c'est le guide de Barnabus qui ouvre l'étape qu'il montre quand il avance (voulu, une fois). Pas reproduit ensuite.
- En ligue, le club d'un ami est vu comme un club de l'ordinateur dans « Mon club » (`humain=false`) : sa « composition probable » est donc devinée par la force, pas lue. Non touché.
