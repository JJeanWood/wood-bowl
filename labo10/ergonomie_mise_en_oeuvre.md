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

## Étape 2 : l'écran du match en 4 étapes repliables (maquette A_match) + plateau des plans « dans un seul écran »

- **Contre qui ?** en tête, sur papier (crème, filet double, « Prochain match · à l'extérieur ») : l'affiche et l'éclaireur (`.m-papier`).
- Puis **① Plan de jeu · ② Composition · ③ Ordres · ④ Consigne** (`.m-etapes`, `.m-etape[data-e]`). Chaque étape fermée = une ligne (rond : numéro = rien d'urgent, ✓ vert = réglé, ! rouge = à régler ; titre ; valeur choisie en or) + une ligne de résumé :
  - ① « Contre » · « Vous contrez leur Pressing (+6 %) · à la pause : Mur si on est mené » (! si leur plan probable vous contre, ✓ si vous les contrez) ;
  - ② « 2 / 6 » · « Il manque 4 titulaires. Compléter comme le coach » (le lien règle tout d'un toucher) ; les alertes de l'équipe (titulaires manquants, épuisés, poste vide) sont DANS cette étape, plus dans le carnet ; ouverte : la liste des alertes, les titulaires en puces, « Compo du coach » / « Changer » (la compo complète sur place viendra avec l'étape 4 de l'audit) ;
  - ③ « aucun » / « 2 actifs » · « marquage de Ugluk · 1 ordre aux joueurs » ; ouverte : marquage, arbitre, ordres aux joueurs (cibler, garde du corps) ;
  - ④ « Normal » · la phrase de la consigne, ou « Le stratège conseille brutal » (sans ✓), + « pas de prime / prime promise » ; ouverte : les trois boutons et la prime.
- Une seule étape ouverte à la fois (`mUI.etape`, action `etape`) ; en l'ouvrant, elle monte en haut de l'écran, sous les sous-onglets (`apresDessinMatch`). La visite guidée et le guide ouvrent l'étape qu'ils montrent.
- Le bouton JOUER garde le % de victoire (étape 1). Solo et ligue : en ligue, `LigueSolo.habiller()` n'a rien eu à changer de plus (le bouton est remplacé par l'heure du coup d'envoi, avec le %).

### Plateau des plans (retour de Juju : « les disques sont très loin sous la roue, il faut défiler, ça ne marche pas »)
- L'étape ① ouverte = **roue (224 px) + réceptacles (coup d'envoi + les 3 de la pause sur UNE rangée) + MAIN de disques**, le tout dans un seul écran de 390 × 844 une fois l'étape montée en haut (mesuré : tout entre 57 px, bas des sous-onglets, et 718 px, haut de la barre Jouer).
- La **main** (`.main-dq`) : une bande collée en bas de l'écran (`position:sticky`), les disques sur UNE ligne qui défile de gauche à droite (`.dq-strip`), groupés par sommet avec des pastilles de couleur pour sauter à un sommet (`.dq-onglets`, action `mainFam`) ; la position de la bande est gardée d'un dessin à l'autre (`mUI.dqX`). Au doigt : un geste horizontal fait défiler la main (`touch-action:pan-x`), un geste vers le haut soulève le disque. Le toucher-toucher reste possible.
- **Les flèches de la roue** (qui bat qui) ne sont plus dessinées en permanence : seulement les 4 flèches du disque POSÉ (2 victimes en vert, 2 bourreaux en rouge) ; pendant qu'on tient ou survole un disque, ce sont les siennes. Plan Équilibré (roue « vide ») : aucune flèche, juste les nœuds.
- `test_plateau.py` : vérifie que roue + réceptacles + main sont visibles ensemble après l'ouverture de ①, glisse réellement un disque de la main vers un réceptacle puis vers un nœud de la roue **sans que la page défile** (`scrollY` inchangé), compte les flèches (0 roue vide, 4 pour « sol » posé, 2 vertes + 2 rouges au survol). Captures `apres/plateau_un_ecran.jpg`, `plateau_glisser.jpg`, `plateau_pose.jpg`, `plateau_roue.jpg`.

Mesures (solo, 390 × 844) :
| | avant (labo-10) | étape 1 | étape 2 |
|---|---|---|---|
| Page du match, tout fermé | 1 453 px | 1 333 | 1 377 |
| Les 4 décisions visibles sans défiler | non (plan à 388, ordres à 1 078) | non | oui : ① 455, ② 545, ③ 653, ④ 743 (la barre Jouer commence à 780) |
| Plan ouvert : page | 2 832 | 2 713 | roue + disques dans un écran |
| Préparer un match (plan, compo, ordres, consigne, jouer) | ≈ 12-16 touchers, 2 changements d'onglet, 4 à 6 hauteurs d'écran défilées | | ≈ 9-10 touchers (① 1 + glisser 1, ② « Compléter » 1, ③ 1 + 1 + 2, ④ 1 + 1, Jouer 1), 0 changement d'onglet, l'étape ouverte monte toute seule |

Tests adaptés : `test_ecrans.py` (étapes fermées au départ, ④ puis ① ouvertes, une seule à la fois ; résumé « Brutal » sur la ligne de ④), `test_plateau.py` (ci-dessus).

## Étape 3 : la boîte aux lettres ✉ (maquette D_courrier)

- **✉ dans l'en-tête**, avec un compteur rouge (nouveautés non lues + ce qui attend une réponse) ; action `boite` (le nom `courrier` était déjà pris par le courrier des lecteurs).
- **Sur l'écran du match**, le carnet « Cette semaine » est remplacé par UNE ligne en papier (`ligneCourrier`, `.cr-ligne`) : « Le mot de l'intendant, une lettre, 2 nouvelles, le défi « Rempart » 2 / 4, 1 autre message » + le nombre ; un toucher ouvre la boîte. Plus rien d'autre au milieu du match (les pastilles de nouvelles, la lettre, le défi, le carnet de Barnabus en ligue ont quitté l'écran). « Régler comme le coach » devient « Tout régler comme le coach » sous les 4 étapes.
- **La boîte** (`vueCourrier`, `courrierItems`) : une feuille de papier plein écran, titre « Le courrier du vestiaire », filet double, « Saison 1 · Journée 8 · 3 nouveaux ». Dans l'ordre : ce qui attend une réponse (tampon « Réponse attendue » : la lettre / le rebondissement, un défi de saison à choisir, un défi d'honneur proposé, la coupe juste après, le pacte, la recrue proposée par le président), puis le non-lu, puis le déjà lu (pâli). Elle rassemble :
  - la lettre (`S.evt`, avec la carte du joueur et ses boutons),
  - le mot de l'intendant en ligue (« je me suis occupé du club », « Merci Barnabus »),
  - le défi de la saison,
  - les nouvelles du match (`nouvellesDuMatch` : comptes à régler, défi d'honneur, revanche, coupe, taverne et ses paris, mission de rachat, « rien à perdre », le kiné, le pacte du Chaos),
  - le conseil de Barnabus (conseils du carnet, découverte de la semaine, objectif du président, « Touchez le portrait… »),
  - les avis de la ligue (`LigueSolo.avis`, sans ceux qui renvoient au club lui-même),
  - les médailles de manager gagnées depuis moins de 14 jours (avec « Toutes mes médailles »).
- Lu / non lu : en refermant la boîte, tout ce qui ne demande pas de réponse est marqué lu (`pasVus`, préfixe `cr:`) ; le compteur ne garde que ce qui attend une réponse.
- Fermer : ×, toucher à côté, ou Échap.

Mesures : la page du match (tout fermé) passe à 1 309 px ; les 4 étapes commencent à 430 px (au lieu de 455) et tiennent dans le premier écran avec la ligne du courrier et l'affiche.
Tests : `test_ecrans.py` (la lettre et le don du commissaire s'ouvrent dans la boîte ; le mot de l'intendant annoncé sur la ligne puis lu dans la boîte, rangé par « Merci Barnabus ») ; `test_solo.py` parcourt désormais aussi les 4 étapes ouvertes et la boîte aux lettres pour les contrastes (stade et fer : tout bon ; les thèmes clairs gardent leurs défauts d'avant, rien de nouveau dans la boîte ni les étapes).

## Étape 4 : le registre des pronostics (validé par Juju)

- **Ce qui est noté** (`noterProno`, moteur.js, appelé à la fin de `bilanClub` juste après la gazette) : pour chaque match officiel d'un club humain (pas l'amical), le pourcentage victoire / nul / défaite **de la gazette** (page « Pourquoi ? », `expliquerMatch`, exactement celui que lit le coach), le résultat réel (v/n/d), le score, l'adversaire, la saison et la journée. Aucun hasard tiré : les matchs ne bougent pas (vérifié dans le test).
- **Où** : solo → `S.pronos` (300 derniers) ; ligue → `T.gest.pronos` (privé, envoyé seulement à son club) + `S.registre` au serveur pour tous les clubs humains (1 500 derniers). `vuePour` n'envoie que le tableau agrégé (`registreAgr`) et les 15 derniers matchs de la ligue.
- **Écrans** (`registreHTML`, jeu.js) :
  - Club → Le club → Souvenirs → « Le registre des pronostics » (le mien, solo et ligue : `construireSolo` recopie `g.pronos`) ;
  - ligue, onglet Commissaire → « Registre des pronostics · la gazette a-t-elle raison ? » (tous les amis ; visible de chacun, c'est un tableau agrégé).
  - Contenu : le petit texte « Comment lire un pourcentage ? » (sur 10 matchs annoncés à 70 %, on en gagne environ 7…) ; le résumé (annoncé en moyenne / réel, « le favori annoncé a gagné X fois sur Y ») ; le tableau « annoncé 0-15 %, 15-30 %… → victoires réelles X sur Y (Z %) », ✓ quand c'est à 12 points près, « peu de matchs » sous 8 ; les nuls et les défaites dans un volet ; « vos 15 derniers matchs : annoncé → résultat (le favori / surprise) ».
- Test `multijoueur/test_registre.js` (ajouté à `tous_les_tests.sh`) : une ligne par match officiel, pourcentage = celui de la gazette, résultat = score, 3 pourcentages ≈ 100, chaque match dans une tranche, même graine = mêmes scores, ligue : tous les humains au serveur, registre privé non envoyé aux autres, agrégé + 15 derniers dans `vuePour`.

### Première mesure (`labo10/mesure_registre.js`, 600 matchs solo, 60 graines) — à regarder (remarque de Juju sur la gazette)
Voir `labo10/mesure_registre.txt`. **La gazette est trop optimiste pour le club du joueur entre 15 et 60 %** : annoncé ~52 % → 40 % de victoires réelles, ~37 % → 20 %, ~23 % → 9 % ; et elle sous-estime les défaites (annoncé ~36 % → 53 %, ~53 % → 75 %, ~66 % → 97 %). En moyenne : annoncé 54 % de victoires, réel 45 %. Les nuls sont bien calibrés (19 % → 19 %). Au-dessus de 60 %, c'est juste (67 → 67 %, 81 → 78 %). Le pourcentage de la gazette est calculé APRÈS le match, à partir des facteurs notés au coup d'envoi (`chancesZ` dans `expliquerMatch`), pas par la même formule que la simulation : c'est probablement là que se loge l'écart. Rien n'a été corrigé ici (hors du périmètre) : le registre permettra de vérifier une correction.

## En plus (demande de Juju) : l'Entraînement dit qui joue

- Dans Vestiaire → Entraînement (modes « Conseillé », « Tout au repos » et « Au cas par cas », solo et ligue), la liste est rangée **Sur le terrain → Sur le banc → En réserve → En tribune → Absents ce soir → Aux soins**, avec un petit titre par groupe et une étiquette sur chaque joueur (« Titulaire » vert, « Banc » ambre, « Réserve » bleu-violet, « Absent » gris, « Soins » rouge), aux teintes des zones de la composition (`groupesEntr`, `GRP_ENTR`, `.e-role`, `.e-grp`).
- « Sur le terrain » = la vraie feuille de match (`onzeDe`) : si le coach doit compléter, ceux qui entreront y sont déjà.
- Captures `apres/avant_entr_conseil.jpg`, `e5_entr_conseil.jpg`, `e5_entr_banc.jpg` (avec banc et réserve), `avant_entr_libre.jpg`, `e5_entr_libre.jpg`. Test : `test_ecrans.py` (en ligue, autant d'étiquettes « Titulaire » que de joueurs sur la feuille, groupes dans l'ordre).
- `test_plateau.py` : le glisser attend que la page ait fini de se redessiner (une fois sur une dizaine, l'élément n'était pas encore là).
