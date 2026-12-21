# Wood Bowl : analyse complète du jeu (21/12)

Pour Juju. Analyse faite en jouant vraiment, sur une copie figée du Labo (branche `labo-10`, commit `8db6961`, celui des réglages du 21/12). **Aucun fichier du jeu n'a été modifié.**

Comment j'ai joué :
- **Solo** : une partie neuve jouée au doigt dans un navigateur à la taille d'un téléphone (390 × 844), 7 journées, puis enrichie pour voir le jeu « plein » : trois couleurs bien maîtrisées (Aérien 86, Mur 64, Sol 46), donc des variantes ouvertes et trois styles à choisir, un capitaine, des automatismes, une lettre, le défi de saison, une revanche, la taverne, trois médailles. Une 2e partie a été poussée jusqu'à l'intersaison.
- **Ligue entre amis** : le scénario complet du test des écrans (faux serveur dans la page, 3 faux amis) : salle d'attente, draft en 2 tours, saison, mercato, offres privées, échanges, commissaire, gazette, courrier, retour après absence.
- Sur chaque écran clé, j'ai mesuré : mots visibles, éléments touchables, petites cibles (moins de 40 px), encadrés, tailles de texte différentes, hauteur en écrans de téléphone. Le tableau complet est en annexe.
- Je compare avec l'audit ergonomique du 18/12 et l'audit du 19/12.

---

## En bref

1. **Le cœur reste excellent** : la gazette, la carte du joueur, le match en 4 étapes. L'écran du match est passé de 1,8 à **1,3 écran** replié, la composition est sur place, et on peut tout régler en un geste.
2. **Le courrier du vestiaire est le point le plus faible aujourd'hui**, et tu as raison : 8 à 9 articles, **400 à 455 mots, 2,6 à 3,2 écrans, 21 boutons**, sans hiérarchie (tout a le même poids). Il mélange cinq natures de choses (décider, savoir, parier, être conseillé, être félicité), et la moitié revient à l'identique chaque semaine.
3. **La maîtrise des plans parle cinq langues** : un pourcentage (86/100), des paliers (Brouillon, Rodée, Maîtrisée, Parfaite), des formules (« joué les yeux fermés », « en rodage », « tout neuf »), la gazette (« ils découvraient encore leur pressing ») et un facteur « Le rodage » qui veut dire autre chose. Un ami ne pourra pas faire le lien.
4. **Trois jours de nouveautés (maîtrise, variantes, 48 styles, exécutants, connaissance des joueurs, automatismes, rodage, capitaine, pièces de Krom, foire, fatigue)** : chacune est bien pensée, mais ensemble elles forment trop pour une seule mise à jour. Celles qui sont **cachées et racontées** (automatismes, exécutants) passent bien ; celles qui demandent un **choix** (styles, variantes) arrivent toutes en même temps et encombrent.
5. **Le lexique du jeu est en retard sur les décisions** : il explique encore la consigne en pierre-feuille-ciseaux (« prudent contre une équipe brutale »), la mi-temps dans les ordres avancés, le carnet « Cette semaine », une maîtrise à 4/10/20 matchs, et ne parle ni des variantes, ni des styles, ni du capitaine.
6. Le plus rentable : **refaire le courrier en « l'essentiel d'abord »** (maquette au § 4), **un seul vocabulaire pour la maîtrise**, et **faire arriver les nouveautés une par une** (le jeu sait déjà le faire avec ses « notions »).

---

## 1. Ce qui est au top

**La gazette.** Toujours l'écran le plus réussi, et elle a encore progressé. La une tient sa promesse : titre, score, tampon « VICTOIRE », homme du match en grand portrait, puis « Pourquoi, en une phrase » (« les parieurs vous la donnaient 53 fois sur 100 ; l'expulsion d'Urzha Mâchoire-Folle leur a coûté le match ») et un sommaire. La page « Pourquoi ? » est honnête et chiffrée, le tableau noir raconte les plans sans jamais nommer celui d'un ami, l'interview et le Vieux Gaspard ont une voix. Sur une journée, j'ai lu **1 850 mots en 8 pages** sans ennui. Le papier crème au milieu du jeu sombre fonctionne parfaitement : on sait tout de suite qu'on est en train de *lire*. On n'y touche pas (sauf deux petites redites, § 2.9).

**L'écran du match en 4 étapes.** C'est une vraie réussite de l'audit du 18/12. Fermé, il tient en **1,3 écran** (1,8 le 18/12, et jusqu'à 3,4 avant), avec un rond par étape : ✓ vert = réglé, numéro = rien d'urgent. Le résumé d'une ligne est bien choisi (« 1 titulaire fatigué », « L'équilibre : on joue, on cogne un peu… »). Le pourcentage de victoire dans le bouton JOUER est clair et motivant.

**La composition sur place** (étape ① ouverte) : Terrain / Banc / Réserve en vignettes, la pastille « C » du capitaine, les barres de forme sous chaque portrait, « Compo du coach » à portée de doigt. 1,8 écran, une seule petite cible. Propre.

**La carte du joueur.** Le portrait années 80, le nom en bandeau, le carton crème avec FOR/VIT/ADR/FORME, le max sous chaque note, « Son atout » dans un cadre pointillé : c'est beau, lisible, et on s'attache. Le « Plus sur ce joueur » replié est la bonne idée.

**Le marché en lignes** (ligue et solo) : une ligne par joueur, note au poste, prix, l'écart avec votre titulaire (« −14 sur Faëlia »). C'est ce qu'il faut pour décider vite.

**Les systèmes cachés qui se racontent.** Les automatismes (jauge cachée par paire, signes par Barnabus, le tableau noir et le « Pourquoi ? ») et les exécutants (« vos exécutants : moyens » seulement quand on touche un disque) sont exactement la bonne façon d'ajouter de la profondeur sans charger l'écran : **le jeu calcule, la gazette raconte, le joueur devine.** C'est le modèle à suivre pour la suite.

**« Tout régler comme le coach » et le pilote.** Un ami pressé joue une journée en 5 touchers. Personne n'est puni de ne pas tout lire.

**La robustesse.** Sur toutes mes sessions (solo, intersaison, ligue complète), **0 erreur de page**, et le test complet des écrans de ligue passe sans un seul échec.

---

## 2. Ce qui va moins bien, classé par gravité

### 2.1 Le courrier du vestiaire (grave : c'est ce que tout le monde ouvre à chaque match)

Captures : `captures/solo/02_courrier_entier.png` (journée 7), `captures/solo/14_courrier_j12_haut.png` (après un match), `captures/ligue/audit_lg_courrier_entier.png` (ligue, journée 2).

**Ce qu'il contient**, mesuré à la journée 7 en solo (et ce que ça coûte) :

| # | Article | Mots | Boutons | Utile ? |
|---|---|---|---|---|
| 1 | ✉️ Lettre « La nuit avant le match » (Réponse attendue) | 24 | 2 | **Oui** : c'est une décision. |
| 2 | 📰 « Le tableau noir » : votre Jeu au sol peut se spécialiser, avec la carte « Choisissez votre style » dépliée (3 styles, leurs + et −) | 111 | 4 | Oui, mais **trop gros** : la même carte est aussi sur le plateau des plans et trois fois dans « Mon répertoire ». Elle revient « Réponse attendue » à chaque match tant qu'on n'a pas choisi. |
| 3 | 🎯 Défi de la saison « Le Rempart » 3/4 | 17 | 0 | Oui, en une ligne. Bien. |
| 4 | 😤 Match de revanche (enjeu +6 po, +2 ferveur) | 34 | 0 | Oui, bon à savoir avant le match. |
| 5 | 🍺 La taverne : pronostics et paris sur les 2 autres matchs | 49 | **6** | C'est un **jeu**, pas un message. Six gros boutons au milieu de la lecture. |
| 6 | 📋 Les conseils de Barnabus | **134** | **6** | **Le plus gros article, et le plus répétitif** : « Aucun sponsor », « le poste de préparateur-kiné est vacant », « 154 po qui dorment », « Touchez un portrait : sa carte dit tout », « Objectif du président » : ils reviennent à l'identique chaque semaine. Un seul est vraiment utile ce jour-là (« Le stratège conseille Jeu aérien, +11 points »). |
| 7-8 | 🏅 Médaille de manager ×2 (puis ×3 après le match suivant) | 10-17 chacun | 1 chacun | Agréable une fois. Mais **un article par médaille**, chacun avec le même bouton « Toutes mes médailles », et ils restent **14 jours réels** : en solo, toute la saison. |

**Total : 9 articles, 397 mots (455 après un match), 21 boutons, 2,6 à 3,2 écrans à faire défiler, environ 2 minutes de lecture.**

**En ligue**, la journée 2 : le mot de l'intendant (≈ 60 mots), une lettre qui contient une carte de joueur complète, le défi, « Autour du match » qui donne **deux fois la même rumeur** (« un grand talent cherchera un club… » en Dépêche puis en Vestiaire) et mélange une amende du commissaire avec les rumeurs, la taverne (3 matchs, 9 boutons de pari), les conseils de Barnabus, une médaille. 331 mots, 2,3 écrans.

**Le problème de hiérarchie.** Tous les articles ont la même forme : un cadre sombre, une petite rubrique dorée en capitales avec un emoji, du texte. Rien ne dit d'un coup d'œil « voilà ce qui compte cette semaine ». Les deux articles « À RÉGLER » portent la mention trois fois (« À RÉGLER · », le tampon « RÉPONSE ATTENDUE », le cadre rouge). Il y a 7 emojis différents, 16 tailles de texte, 13 encadrés. La lettre (l'article le plus important, 24 mots) pèse visuellement moins que les conseils de Barnabus (134 mots).

**Petites incohérences qui brouillent :**
- La ligne du match annonce « Une lettre, **2 nouvelles**, le défi…, **4 autres messages** » : on ne sait pas ce qu'est une « nouvelle » par rapport à un « message ».
- Le compteur apparaît deux fois (enveloppe de l'en-tête et ligne du courrier), avec le même chiffre ; il passe de 8 à 2 dès qu'on a ouvert, mais les articles « lus » restent affichés, pâlis.
- « Le tableau noir » est aussi le nom d'une page de la gazette.
- La lettre ne dit pas ce que coûte ou rapporte chaque choix (« Veillée de motivation » / « Tout le monde au lit ») : si c'est voulu (surprise), il faut au moins une ligne d'enjeu (« la forme ou le moral ? »).

**Ce qui est bien et qu'il faut garder** : l'idée d'un seul endroit pour « ce qui m'arrive », le classement « ce qui attend une réponse en haut », la phrase de pied « Rien ici n'empêche de jouer », le défi en une ligne, le bouton « Appliquer » d'un conseil qui laisse « ✅ Fait : … ».

**Diagnostic** : le courrier est devenu le tiroir où l'on range tout ce qui n'a pas de place ailleurs. Il faut le transformer en **une page qu'on lit en 20 secondes**, avec au plus 3 choses en haut (voir la maquette au § 4).

### 2.2 La maîtrise des plans : une seule idée, cinq vocabulaires (grave pour la compréhension)

Ce que voit un ami, pour la même notion « mon équipe connaît ce plan » :
- sur le disque touché : « **maîtrise 86/100** » ;
- sous le disque : une jauge, et sous le plan joué le mot **BROUILLON** ;
- dans Mon répertoire : « **Parfaite · joué les yeux fermés** », « **Maîtrisée · bien rodé** », « **Rodée · en rodage** », « **tout neuf** » (et le chiffre à droite : 86, 64, 46, 12) ;
- sur les variantes verrouillées : « maîtrisez le Jeu au sol **à 50** » ;
- sur la carte de style : « maîtrisé **à 46** : premier style à choisir » (palier 40) ;
- dans la gazette : « ils **découvraient encore** leur pressing », « rien n'est vraiment **rodé** » ;
- dans « Pourquoi ? » : un facteur **« Le rodage »**, qui est en fait maîtrise × exécutants × automatismes.

Donc le mot « rodé » désigne à la fois un palier (Rodée, à partir de 26), une formule (« bien rodé » = Maîtrisée) et un facteur qui mélange trois choses. Les seuils qui comptent (40 et 80 pour les styles, 50 pour les variantes, 26/62/85 pour les paliers) ne tombent pas sur les paliers nommés. Et le lexique annonce encore « Rodée (4 matchs), Maîtrisée (10), Signature (20), un plan délaissé toute une saison perd un niveau », alors que les seuils sont 3/10/16 et que l'oubli joue à chaque match.

**Ce qu'un ami retiendra** : « plus je joue un plan, mieux c'est ». C'est suffisant, à condition que le reste ne le contredise pas. Ce qu'il ne retiendra pas : les chiffres, la différence entre maîtrise et rodage, à quel moment s'ouvrent les variantes et les styles.

### 2.3 Le plateau des plans (moyen : beau, mais il en dit trop)

Captures : `captures/solo/03_etape_plan_entier.png`, `captures/solo/04_plateau_disque_touche_haut.png`, `captures/ligue/audit_lg_plan.png`.

Étape ② ouverte : **2,3 écrans, 572 mots, 67 éléments touchables, 20 tailles de texte**. En ligue : 642 mots, 75 touchables.

- **Les verrous se répètent.** Chaque couleur montre ses 4 variantes verrouillées, chacune avec sa phrase : « maîtrisez le Pressing à 50 » est écrit **4 fois**, « maîtrisez la Contre à 50 » 4 fois, etc. Environ **20 disques gris** pour 8 jouables. La main de disques est dominée par ce qu'on ne peut pas faire.
- **Deux sortes de verrous se mélangent** : certaines variantes demandent une maîtrise (« à 50 »), d'autres un peuple ou un âge (« 2 nains titulaires », « 4 titulaires de 21 ans ou moins »), et certaines les deux. Pour la Muraille, j'ai la maîtrise du Mur mais pas les mastodontes : rien ne dit quelle condition manque encore.
- **Les couleurs comme langue** : « Jeu aérien bat gris et vert · craint rouge et bleu ». C'est élégant une fois qu'on connaît la roue, mais un ami pense en *noms* de plans, pas en couleurs. La même phrase en noms (« bat le Mur et le Jeu au sol ») se comprendrait du premier coup.
- **La carte « Choisissez votre style »** s'intercale entre la roue et les réceptacles : on la voit à chaque match tant qu'on n'a pas choisi, en plus du courrier.
- « Sans stratège, leur plan reste flou » puis « Eux : inconnu (sans stratège) » : deux fois la même info l'une sous l'autre.
- « Album des signatures 0 / 22 » et « Mes consignes permanentes » (ligue) en bas de l'étape : utiles, mais ce sont des écrans à part, pas des réglages du match.

Le cœur (la roue, les flèches qui n'apparaissent que pour le disque tenu, le clac, la jauge sous les disques) est très bon. C'est **l'accumulation autour** qui fatigue.

### 2.4 Le lexique et l'aide disent des choses fausses (moyen, mais facile à corriger)

Dans le lexique (le « ? » et le guide) :
- **Consigne** : « Prudent (contre une équipe brutale…), normal (contre une équipe prudente…), brutal (contre une équipe normale…) ». C'est **l'ancien cycle**, que tu as supprimé le 17/12 (« des identités, pas de pierre-feuille-ciseaux »). Un ami qui lit ça jouera faux.
- **Plan** : « +11 % pour qui contre » : c'est maintenant variable selon les deux maîtrises (entre environ 53 et 63 sur 100).
- **Ordres avancés** : « repliés sous la consigne… et plan de mi-temps » : la mi-temps est sur le plateau, les ordres sont une étape.
- **Cette semaine** : « le carnet de Barnabus, en haut de l'onglet Match » : remplacé par le courrier.
- **Maîtrise** : seuils et oubli périmés (voir 2.2).
- **Absents** : Variantes, Styles, Exécutants, Automatismes, Rodage, Capitaine (brassard, vice-capitaine, leadership), Courrier, Répertoire.

### 2.5 Mon répertoire et l'onglet « Le club » (moyen)

Capture : `captures/solo/09_club_club_entier.png`. **1 201 mots, 46 encadrés, 3,4 écrans**, le plus dense des écrans « normaux ».

Quand trois couleurs sont prêtes à se spécialiser, Mon répertoire affiche **trois cartes de style dépliées l'une sous l'autre : 9 styles, 18 lignes de + et −**, avant même la liste des plans. Le répertoire proprement dit (la liste avec jauges, qui est claire) arrive tout en bas. La phrase « Deux plans bien rodés : un troisième, et le répertoire est complet » n'est pas comprise (complet de quoi ? avec quelle récompense ?).

Le stade, juste au-dessus, est bien fait (« Remboursé en ~18 matchs »), mais 4 installations × 4 lignes, c'est déjà un écran entier.

### 2.6 Les écrans rares mais très longs (moyen : tout le monde fait la draft)

- **Draft, 1er tour : 12,3 écrans, 1 545 mots, 88 boutons** (36 cartes complètes de 300 px). C'était 8,4 écrans le 18/12 : c'est pire. Le 2e tour : 7,4 écrans. Le mercato a pourtant trouvé la bonne forme (une ligne par joueur, la carte au toucher).
- Le filtre **« Magiciens »** est proposé à la draft alors que les mages sont en pause : il donne une liste vide.
- **Commissaire** : 4,8 écrans ; **Sauvegardes** : 6 écrans. Acceptable pour toi seul.
- **Intersaison** (`captures/solo_inter/01_match_ferme_entier.png`) : **5,6 écrans, 757 mots, 56 boutons**, dans l'ordre : loi de la saison, nouvelles de la ligue, rebondissement, liste de 4 tâches, 4 jeunes de la loterie (cartes complètes), draft des espoirs (12 espoirs), contrats, **le bouton LANCER LA SAISON 2**, et **en dessous**, la Philosophie du club (un choix pour toute la saison). On peut lancer la saison sans avoir vu ce choix.

### 2.7 La ligue entre amis : navigation et redites (moyen)

Captures : `captures/ligue/ecran_lg_match.png`, `captures/ligue/ecran_matchs.png`.
- **Deux navigations** restent : la « coquille » (Mon club / Les matchs / Membres / Commissaire / Guide) et la barre du bas, plus le bouton « ‹ Ligue de test » et le bandeau du mercato en haut. Un ami doit savoir que « Les matchs » n'est pas l'onglet « Ligue ».
- **Les chances sont écrites deux fois**, l'une sous l'autre, en bas de l'écran du match en ligue : « Vos chances » (43/17/40), puis l'encadré « Coup d'envoi : mercredi… 43 % de victoire ».
- « Les matchs » est bien plus court qu'avant (2,5 écrans), mais l'amical ouvert recopie encore un récit complet que la gazette raconte mieux.
- Le détail des chances (`ecran7b_prono.png`) : 786 mots, 87 boutons. Passionnant pour toi, illisible pour un ami pressé ; il est bien rangé derrière « détail », c'est l'essentiel.

### 2.8 Petites cibles et doigts (léger)

Effectif › Joueurs : **17 cibles sous 40 px** (27 en ligue). Après-match / gazette : jusqu'à 19 (les noms de joueurs touchables dans le récit, voulus pour les crânes). Fiche joueur : 7. Le reste est bon : l'écran du match et le courrier n'en ont presque plus (1 et 0).

### 2.9 Gazette : deux détails

- Le tableau noir peut dire deux fois la même chose dans le même paragraphe : « Chez Trouvase, le tableau noir change à chaque match. Votre éclaireur demande une augmentation. **Chez Trouvase, la craie change tous les jours** : rien n'est vraiment rodé. »
- La une montre l'homme du match deux fois (le grand portrait et « Votre héros, homme du match »).

### 2.10 Doublons de systèmes (léger aujourd'hui, gênant demain)

- **Vestiaire soudé** (+3 % si ce sont les 6 mêmes titulaires qu'au match précédent) et **automatismes** (jusqu'à +3 % pour des paires qui jouent longtemps ensemble) récompensent la même chose, avec deux noms et deux mécaniques.
- **Deux styles portent le même nom** : « Sang-froid » existe chez la Contre et chez la Lecture, avec des effets différents.
- **Le capitaine** est compté à part du rodage, mais une équipe rodée avec un excellent capitaine vaut ≈ +10 points : c'est un gros levier pour un réglage presque invisible (« Leadership : léger ? »). Ce n'est pas un problème de lisibilité, plutôt un point à surveiller dans la vraie ligue.

---

## 3. La charge mentale des nouveautés empilées (19-21/12)

En trois jours, le Labo a ajouté : maîtrise en %, variantes (20), styles (48 noms, 2 tours par couleur, stage tactique payant), exécutants, connaissance des joueurs, automatismes, rodage, capitaine (brassard, vice-capitaine, leadership, 4 personnalités, revers), six pièces de Krom (dons et malédictions), grande foire de la relève, fatigue revue, entraîneur adjoint, registre des pronostics, consignes permanentes. **Plus de nouveautés que toute la saison 1 n'en a apporté.**

| Nouveauté | Ce que l'ami voit | Ce qu'il comprendra vraiment | Recommandation |
|---|---|---|---|
| **Maîtrise** | jauge sous le disque, %, paliers, répertoire | « plus je joue un plan, mieux il marche » | **Montrer**, avec un seul vocabulaire (4 paliers nommés + jauge, sans chiffre) |
| **Variantes** | ~20 disques gris « maîtrisez … à 50 » | « il y a des plans à débloquer » | **Montrer moins** : un disque « +4 variantes » par couleur, détail au toucher |
| **Styles** | cartes de choix (3 × 2 tours × 8 couleurs = 48) dans le courrier, le plateau et le répertoire | « je choisis comment joue ma couleur » : oui, c'est le choix « deck Magic » que tu veux | **Garder le choix**, mais à **un seul endroit** (le plateau), un style à la fois, et une ligne dans le courrier |
| **Exécutants** | « vos exécutants : moyens » au toucher d'un disque | « ce plan va bien avec mes joueurs » | **Parfait tel quel** |
| **Connaissance des joueurs** | « Connaît bien : … » sur la fiche | rien, sauf s'il lit la fiche | **Laisser caché**, raconter dans la gazette (« Bertrand connaît ce Mur par cœur ») |
| **Automatismes** | rien, sauf Barnabus et la gazette | « garder la même équipe paie » | **Parfait** ; fusionner avec « Vestiaire soudé » |
| **Rodage** | un facteur du « Pourquoi ? » | rien (le mot désigne déjà un palier) | **Renommer** (« L'expérience du groupe ») |
| **Capitaine** | pastille C, brassard, « Leadership : léger ? » | « j'ai un capitaine » ; pas son poids | **Montrer davantage** : c'est un vrai choix humain, il mérite une phrase dans la gazette à chaque match (le « mot du capitaine » existe : le mettre sur la une) |
| **Pièces de Krom** | rien avant d'en gagner une (voulu) | la surprise | **Parfait** (ne rien changer) |
| **Foire de la relève** | offres privées étiquetées, une fois | « des renforts pour les distancés » | **Expliquer** en une brève de la gazette à l'ouverture |
| **Fatigue revue** | Barnabus prévient, repos +6/+18 | rien de neuf, tant que c'est discret | (décision à toi) |
| **Registre des pronostics** | dans Club › Le club | « la gazette se trompe parfois » | Bien rangé |

**Le risque de « trop »** est réel, mais il ne vient pas du nombre de systèmes : il vient de ce qu'ils **arrivent tous le même jour et tous sur le même écran** (le plateau des plans et le courrier). La bonne nouvelle : le jeu a déjà le bon outil, les « notions » qui s'ouvrent au fil des journées (« Bientôt : … après la 3e journée »). Une ligue qui reçoit la MAJ inter saison 1-2 pourrait découvrir : journée 1, la maîtrise ; journée 3, le capitaine ; dès qu'une couleur atteint 40, le premier style ; à 50, les variantes de cette couleur. Chaque fois, **une brève dans la gazette** plutôt qu'un paragraphe à l'écran.

**Ce qu'un ami comprendra à coup sûr** : jouer souvent le même plan rend meilleur ; garder la même équipe rend meilleur ; on peut choisir un style quand on maîtrise une couleur ; on a un capitaine. **C'est déjà beaucoup, et c'est assez.** Tout le reste peut rester sous le capot et sortir par la gazette.

---

## 4. Ce qui peut encore être amélioré : 10 propositions

Impact : ●●● fort · ●● moyen · ● léger. Effort : ★ une petite séance · ★★ une à deux séances · ★★★ gros chantier.

| # | Proposition | Impact | Effort |
|---|---|---|---|
| 1 | **Refaire le courrier en « l'essentiel d'abord »** (maquette ci-dessous) | ●●● | ★★ |
| 2 | **Un seul vocabulaire pour la maîtrise** : 4 paliers nommés + jauge, plus de pourcentage affiché ; les seuils des styles et des variantes alignés sur les paliers ; « Le rodage » du « Pourquoi ? » renommé | ●●● | ★ |
| 3 | **Faire arriver les nouveautés une par une** avec les notions existantes (maîtrise, puis capitaine, puis styles et variantes quand la couleur y arrive), chacune annoncée par une brève de gazette | ●●● | ★★ |
| 4 | **Alléger le plateau** : un seul disque « +4 variantes » par couleur (détail au toucher, avec la condition qui manque encore), « bat le Mur et le Jeu au sol » au lieu de « bat gris et vert », pas de doublon « sans stratège » | ●● | ★ |
| 5 | **Les styles à un seul endroit** : la carte de choix sur le plateau, repliée ; dans le courrier une ligne « 🎨 Votre Jeu au sol peut choisir son style › » ; dans le répertoire, une ligne par couleur prête | ●● | ★ |
| 6 | **Remettre le lexique à jour** (consigne sans cycle, contre variable, mi-temps, courrier, seuils de maîtrise) et ajouter Variantes, Styles, Exécutants, Automatismes, Capitaine | ●● | ★ |
| 7 | **Draft en lignes** comme le mercato (12 écrans → environ 3), fiche au toucher ; retirer le filtre « Magiciens » tant que les mages sont en pause | ●● | ★★ |
| 8 | **Intersaison en étapes** comme le match (① la loi, ② les arrivées, ③ les espoirs, ④ la philosophie, puis LANCER), la philosophie **avant** le bouton | ●● | ★★ |
| 9 | **Fusionner « Vestiaire soudé » et automatismes** (un seul nom, une seule mécanique) ; renommer un des deux « Sang-froid » | ● | ★ |
| 10 | **En ligue, une seule navigation** (la coquille devient l'onglet Ligue, comme proposé le 18/12) et les chances écrites une seule fois | ●● | ★★★ |

### Proposition 1 en détail : le courrier « l'essentiel d'abord »

**Principes**
1. **Trois étages**, toujours dans cet ordre : **À décider** (ce qui attend une réponse), **Cette semaine** (ce qui change quelque chose au prochain match), **Le reste** (replié en une ligne).
2. **Une ligne par chose**, le détail au toucher. Le courrier fermé se lit en 20 secondes ; ouvert en entier, il ne dépasse pas un écran.
3. **Ce qui n'est pas un message sort du courrier** : la taverne (un jeu) va sur l'affiche du match (« 🍺 Taverne : 2 paris possibles › ») ou dans la Ligue ; les médailles se regroupent en une ligne.
4. **Barnabus ne donne qu'un conseil**, le plus utile du jour (celui qui change le plus les chances), avec son bouton « Appliquer ». Les rappels permanents (sponsor, poste vacant, argent qui dort) ne reviennent qu'une fois par saison, ou quand ils changent.
5. **Pas de doublon** : une rumeur une seule fois ; la carte de style n'est pas recopiée.
6. **Les messages vivent en journées**, pas en jours réels : une médaille reste 2 journées, pas 14 jours.
7. **Un seul compteur** (sur l'enveloppe), qui ne compte que « À décider ».
8. Style sombre, comme aujourd'hui ; la lettre peut garder son cadre en bois, c'est le seul élément « objet ».

**Maquette (journée 7 de ma partie solo)**

```
┌──────────────────────────────────────────────┐
│ ✉ LE COURRIER                Journée 7   ✕   │
├──────────────────────────────────────────────┤
│ À DÉCIDER  (2)                               │
│ ┌──────────────────────────────────────────┐ │
│ │ ✉ La nuit avant le match                 │ │
│ │ Le vestiaire veut veiller pour se        │ │
│ │ motiver. Le moral ou la forme ?          │ │
│ │ [ Veillée de motivation ] [ Tous au lit ]│ │
│ └──────────────────────────────────────────┘ │
│ 🎨 Votre Jeu au sol peut choisir son style  › │
│                                              │
│ CETTE SEMAINE                                │
│ ⚔ Revanche contre Groslard : +6 po en cas   │
│   de victoire                                │
│ 🎯 Défi « Le Rempart » : 3 / 4               │
│ 📋 Barnabus : « Jeu aérien, +11 points de    │
│   chances. »                   [ Appliquer ] │
│                                              │
│ ▸ Et aussi : 2 médailles, 3 rappels du club  │
└──────────────────────────────────────────────┘
```

Soit **environ 70 mots et 5 boutons au lieu de 397 mots et 21 boutons**, et **moins d'un écran au lieu de 2,6**. « Et aussi » déplié donne les médailles (en une ligne chacune, un seul bouton « Toutes mes médailles ») et les rappels du club (sponsor, poste vacant, argent qui dort), chacun en une ligne avec son bouton.

**En ligue**, deux lignes en plus, en haut de « Cette semaine » quand elles existent :
```
│ 📒 Barnabus a tenu le club pendant votre      │
│   absence (journée 1)       [ Lire ] [ Merci ]│
│ 📣 Le commissaire : amende de 7 po (retard)   │
```
et les rumeurs passent dans la gazette (c'est leur place naturelle, et elles y font de meilleures phrases).

**La ligne sur l'écran du match** devient : « ✉ **2 choses à décider** · revanche · défi 3/4 ». Quand il n'y a rien à décider : « ✉ Rien à décider · revanche · défi 3/4 ».

---

## 5. Comparaison avec les audits des 18 et 19/12

| Point | 18-19/12 | 21/12 | Évolution |
|---|---|---|---|
| Écran du match replié | 1 501 px (1,8 écran), ordre incohérent | 1 105 px (1,3 écran), 4 étapes, compo sur place | **nettement mieux** |
| Messages du jour | carnet + pastilles + bandeaux, éparpillés | un seul courrier… mais 2,6 à 3,2 écrans | **mieux rangé, pas encore lisible** |
| Plan de jeu ouvert | 1 460 px | 2,3 écrans, 67 boutons, ~20 disques gris | **plus riche, plus chargé** |
| Draft | 7 115 px | ≈ 10 400 px (12 écrans) | **pire** |
| Temps d'un coach attentif | ≈ 11 min / journée | ≈ 12 min (gazette 1 850 mots + courrier 400 + match ≈ 600) | stable ; la lecture reste le plaisir |
| Coach pressé | 5 touchers, 1,5 min | inchangé | stable |
| Décisions offertes avant un match | non compté | jusqu'à **17** (lettre, style, pronostic, pari, conseils, compo, coup d'envoi, 3 mi-temps, consigne, prime, marquage, arbitre, ordres aux joueurs, entraînement), **aucune obligatoire**, 3 qui pèsent vraiment (composition, plan, forme) | plus de choix ; à surveiller |
| Petites cibles sur l'écran du match | plusieurs (« qui bat qui ? » 56 × 16, « 3 conseils », flèches de 28 px) | 1 | **réglé** |

---

## Annexe A : mesures de densité

Mesures dans la page : mots réellement visibles (texte affiché), éléments touchables (boutons, liens, menus), petites cibles (moins de 40 px de haut ou de large), encadrés (blocs avec fond ou bordure, hors boutons), tailles de texte différentes, hauteur totale divisée par la hauteur d'un téléphone (844 px). Solo en 390 × 844 ; ligue en 420 × 900 (format du test des écrans). La lecture est estimée à 200 mots par minute (en vrai, on ne lit pas tout).

| Écran | Mots visibles | Lecture (200 mots/min) | Éléments touchables | dont < 40 px | Encadrés | Tailles de texte | Hauteur (écrans) |
|---|---|---|---|---|---|---|---|
| Solo · Match (étapes fermées) | 339 | 1,7 min | 21 | 1 | 9 | 16 | 1,3 |
| Solo · Courrier (J7) | 397 | 2,0 min | 21 | 0 | 13 | 16 | 2,6 |
| Solo · Courrier (J8, après un match) | 455 | 2,3 min | 22 | 0 | 14 | 16 | 3,2 |
| Solo · Match, Composition ouverte | 390 | 1,9 min | 33 | 1 | 12 | 17 | 1,8 |
| Solo · Match, Plan ouvert (plateau) | 572 | 2,9 min | 67 | 8 | 12 | 20 | 2,3 |
| Solo · Match, Consigne ouverte | 360 | 1,8 min | 26 | 1 | 9 | 16 | 1,5 |
| Solo · Match, Ordres ouverts | 343 | 1,7 min | 24 | 1 | 9 | 16 | 1,4 |
| Solo · Fiche joueur | 403 | 2,0 min | 17 | 7 | 13 | 16 | 1,5 |
| Solo · Effectif › Joueurs | 173 | 0,9 min | 41 | 17 | 17 | 19 | 1,4 |
| Solo · Entraînement | 104 | 0,5 min | 24 | 0 | 3 | 13 | 1,1 |
| Solo · Marché | 96 | 0,5 min | 22 | 5 | 5 | 15 | 1,1 |
| Solo · Club › Caisse | 166 | 0,8 min | 17 | 1 | 7 | 16 | 1,2 |
| Solo · Club › Encadrement | 109 | 0,5 min | 18 | 0 | 3 | 11 | 1,0 |
| Solo · Club › Le club (stade + répertoire) | 1 201 | 6,0 min | 38 | 6 | 46 | 17 | 3,4 |
| Solo · Ligue (classement) | 274 | 1,4 min | 22 | 2 | 5 | 14 | 1,1 |
| Solo · Après-match (la une) | 228 | 1,1 min | 35 | 19 | 6 | 18 | 2,1 |
| Solo · Intersaison (écran Match) | 757 | 3,8 min | 56 | 5 | 11 | 21 | 5,6 |
| Solo · Gazette p. 1 (la une) | 169 | 0,8 min | 7 | 3 | 4 | 14 | 1,6 |
| Solo · Gazette p. 2 (Pourquoi ?) | 320 | 1,6 min | 2 | 2 | 8 | 12 | 2,1 |
| Solo · Gazette p. 3 (feuilletons) | 116 | 0,6 min | 1 | 1 | 2 | 9 | 0,8 |
| Solo · Gazette p. 4 (le récit) | 366 | 1,8 min | 15 | 15 | 1 | 5 | 1,9 |
| Solo · Gazette p. 5 (la ligue) | 260 | 1,3 min | 8 | 6 | 8 | 10 | 2,1 |
| Solo · Gazette p. 6 (coulisses) | 335 | 1,7 min | 0 | 0 | 2 | 11 | 1,8 |
| Solo · Gazette p. 7 (votre club) | 173 | 0,9 min | 0 | 0 | 3 | 9 | 1,3 |
| Solo · Gazette p. 8 (tableau noir) | 111 | 0,6 min | 1 | 0 | 1 | 6 | 0,8 |
| Ligue · Match (plan ouvert) | 642 | 3,2 min | 75 | 9 | 12 | 18 | 2,4 |
| Ligue · Courrier (J2) | 331 | 1,7 min | 17 | 0 | 12 | 17 | 2,3 |
| Ligue · Match, compo ouverte | 402 | 2,0 min | 39 | 1 | 14 | 16 | 2,0 |
| Ligue · Effectif | 223 | 1,1 min | 57 | 27 | 18 | 19 | 1,8 |
| Ligue · Détail des chances | 786 | 3,9 min | 87 | 10 | 26 | 23 | 2,5 |
| Ligue · Mercato (enchères) | 293 | 1,5 min | 34 | 7 | 10 | 18 | 2,3 |
| Ligue · Offres privées | 163 | 0,8 min | 18 | 0 | 5 | 13 | 1,2 |
| Ligue · Les matchs | 460 | 2,3 min | 16 | 0 | 12 | 8 | 2,5 |
| Ligue · Draft (1er tour) | 1 545 | 7,7 min | 88 | 0 | 41 | 15 | 12,3 |
| Ligue · Draft (2e tour) | 1 040 | 5,2 min | 33 | 0 | 24 | 16 | 7,4 |
| Ligue · Commissaire | 782 | 3,9 min | 72 | 11 | 14 | 13 | 4,8 |
| Ligue · Sauvegardes | 1 260 | 6,3 min | 73 | 19 | 19 | 15 | 6,0 |
| Ligue · Réglages | 281 | 1,4 min | 50 | 3 | 8 | 13 | 2,4 |

Repères : un écran de décision confortable sur téléphone, c'est moins de 150 mots, moins de 20 boutons, moins de 10 tailles de texte et moins de 1,5 écran. Aucun écran de décision du jeu n'y est entièrement, mais l'écran du match fermé, l'entraînement, le marché et les offres privées s'en approchent.

## Annexe B : captures citées

Toutes dans `/tmp/audit2/captures/`. `_haut` = ce qu'on voit en ouvrant ; `_entier` = toute la page (les barres fixes du bas peuvent masquer une bande au milieu).

**Solo, milieu de saison** (`solo/`)
- `01_match_ferme_haut.png`, `01_match_ferme_entier.png` : écran du match replié
- `02_courrier_haut.png`, `02_courrier_entier.png` : le courrier en entier (journée 7)
- `14_courrier_j12_haut.png` : le courrier après un match de plus
- `03_etape_compo_*`, `03_etape_plan_*`, `03_etape_cons_*`, `03_etape_ordres_*` : chaque étape ouverte
- `04_plateau_disque_touche_haut.png` : un disque touché (maîtrise, exécutants)
- `05_effectif_joueurs_*`, `06_fiche_joueur_haut.png`, `06_fiche_joueur_entier.png`, `07_entrainement_*`, `08_marche_*`
- `09_club_caisse_*`, `09_club_staff_*`, `09_club_club_entier.png` (stade + Mon répertoire)
- `10_ligue_*`, `11_apres_match_haut.png`, `12_gazette_p1` … `p8` (`_haut` et `_entier`), `13_match_j12_*`

**Solo, intersaison** (`solo_inter/`) : `01_match_ferme_entier.png` (5,6 écrans), et les mêmes écrans à l'intersaison.

**Ligue** (`ligue/` et `ligue2/`, même scénario joué deux fois) : `audit_lg_courrier_entier.png`, `audit_lg_courrier.txt` (texte du courrier), `audit_lg_plan.png`, `ecran_lg_match.png`, `ecran_matchs.png`, `ecran7b_prono.png`, `ecran3_draft.png`, `ecran4_draft2.png`, `ecran8_mercato.png`, `ecran_offres.png`, `ecran_barnabus.png`, `ecran_nav5_commissaire.png`, `ecran_sauvegardes.png`, et les autres écrans du test.

**Données** : `/tmp/audit2/tableau_densite.md`, `mesures_solo_b.json`, `mesures_inter.json`, `mesures_ligue.json`, `textes_solo.json` (textes des écrans et contenu de chaque article du courrier). **Scripts** : `/tmp/audit2/scripts/` (`solo.py`, `solo_b.py`, `ligue_ecrans.py`, `mesure.js`).
