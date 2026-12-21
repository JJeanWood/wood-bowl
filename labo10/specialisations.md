# Les spécialisations des plans : les « styles » (21/12, décision de Juju)

Chaque couleur (Sol, Contre, Pressing, Aérien, Mur, Équilibré, Chaos, Lecture) se spécialise en **deux tours de trois choix** : le 1er quand sa maîtrise atteint **40**, le 2e à **80**. Les trois choix du 2e tour sont les mêmes quel que soit le 1er : **9 façons de jouer chaque plan**. Le style vaut pour toute la couleur, variantes comprises. Les noms sont ceux de la liste validée par Juju.

## Règles (toutes tenues)
- (a) Un style n'agit **que pendant le match**, sur le jeu de l'équipe. Aucun ne donne d'information sur les choix d'un adversaire.
- (b) Chaque style a **un avantage et un coût** (une ligne chacun à l'écran). Mesure : les 72 combinaisons tombent entre 48 et 53, sans aucune dominante (voir le tableau).
- (c) **Lecture du jeu** : sans style, elle est strictement inchangée (`lecK` = 1, même moment de lecture ; test « 40/40 matchs identiques »). Lecture éclair et Contre-lecture réduisent un peu le bonus, en échange d'autre chose : c'est le choix du joueur.
- (d) Les styles restent dans l'esprit du plafond de RODAGE : un style déplace la force d'un plan de ±2 points en moyenne. Un style bien choisi pour son effectif rapporte surtout dans les situations qu'il vise (Fusée avec un bon duo, Le piège quand on est mené, Vent arrière à domicile…).
- (e) **Stage tactique** pour changer un style déjà choisi : **30 po, +20 po par stage déjà fait cette saison ou la précédente** (30, 50, 70…). La maîtrise de la couleur baisse de **5 points**. Choisir un style la première fois, au palier, est gratuit.
- Sans aucun style dans le match, le moteur ne fait aucun tirage de plus : `test_non_regression` est identique avec `SPE_K.on = false` (le test le règle de lui-même ; `SPE=1` laisse l'ordinateur choisir ses styles, et les parties divergent alors normalement).

## Données et code
- `T.strat.spe[couleur] = [style du 1er tour, style du 2e tour]`. C'est privé : `vuePour` retire `T.strat` des autres clubs. `T.strat.speStages` garde les saisons des stages, pour le prix.
- moteur.js, après `repertoire` : `SPE_K` (seuils, stage, auto), `SPE_COUL`, `SPE_TOURS`, `STYLE` (nom / plus / moins ; le nom `SPE` était déjà pris par les spécialités des peuples), `SPE_N` (tous les chiffres, commentés), `speDe`, `speC`/`aSpe` (dans le match, recalculés si le plan change à la mi-temps ou par le Marionnettiste), `styleK` (attaque / défense par temps fort, facteur `style`), `speP` (possession), `speBruit`, `speCoups`/`speGrav`/`speCarte`, `eclairPlan`/`eclairP`/`eclairSeuil`, `speFat` (fatigue d'après-match), `lecK`/`luSpe` (Lecture), `speAttaque` (Coup de poker, Finition), `spePendantes`, `prixStage`, `specialiser`, `speAuto`, `speAutoClub`.
- Points d'accroche dans `simMatch` / `notes` : possession au coup d'envoi, Métronome (forme du jour adoucie), Pressing ciblé (la star adverse ×0,88), Tempête et Contre-lecture (dans `duelPh`), moment et bonus de la Lecture, Folie (un tirage par mi-temps), Relais (remplacement à la pause), Mur bloque / Anticipation / Main ferme, Coup de poker / Finition, bruit des tirs, seuil de tir, contre éclair (Contre éclair / assassin, et aussi pour les variantes du Contre, Mur qui respire), coups, gravité, protection du pilier (Tranchée), cartons, événements du Chaos, fatigue d'après-match.
- `res.spe` (les styles des deux côtés, pour l'explication de SON club seulement) et `res.styleZ` (le poids du style sur tout le match).
- apresStrat : un message du vestiaire quand une couleur passe 40 ou 80 (« … est prêt à se spécialiser »). L'ordinateur choisit tout de suite (`speAutoClub`, selon son effectif, sans tirage). En ligue, un ami absent depuis 3 matchs (`SPE_K.auto`) : l'intendant choisit pour lui et le dit (`piloteAuto`). En solo, rien n'est jamais choisi à la place du joueur.
- Ligue : geste `specialiser` {c, t, id} dans `appliquerAction` : gratuit au palier, stage tactique sinon. Dans le Labo, l'écran appelle `LigueSolo.geste` (même chemin que le stage de cohésion).

## À l'écran
- **Plateau des plans** : en tête, une carte repliée « Choisissez votre style · « Mur défensif » maîtrisé à 46 : premier style à choisir ». Un toucher l'ouvre : 3 boutons (nom, + avantage, − coût), une confirmation, puis c'est fait. Au toucher d'un disque, la ligne du plan ajoute « · style : Mur de fer ».
- **Club › Le club › Mon répertoire** : les cartes en attente (ouvertes), le style à côté de chaque plan, puis « Vos styles » couleur par couleur. On peut déplier une couleur pour changer de style (prix affiché sur chaque bouton, confirmation « Stage tactique ? »).
- **Boîte aux lettres** : « Votre « Mur défensif » est prêt à se spécialiser », avec la carte.
- **« Pourquoi ? »** : un facteur « Le style », calculé sur tout le match. Il nomme SON style (« votre style « Rouleau » a donné sa couleur au match »). Celui de l'adversaire n'est jamais nommé (« Leur jeu avait une patte bien à eux »).
- **Gazette, Le tableau noir** : `TN_STYLE` (pour / contre / leur), mêmes règles. Le tirage vient de la graine de la gazette, donc les matchs ne changent pas.
- Captures 390×844 : `labo10/specialisations_carte.png` (plateau), `labo10/specialisations_repertoire.png`.

## Mesure (labo10/mesure_specialisations.js, mesure_specialisations.txt)
Méthode : vrais clubs de la ligue « HEIN?! », 6 paires de force proche, domicile et extérieur équilibrés, maîtrise 85 partout. Le plan avec style joue contre un tirage uniforme des 8 plans (adversaire sans style). Mêmes graines pour les 10 lignes d'une couleur. 7 680 matchs par ligne ; le bruit est d'environ ±0,6 point.

| Couleur | sans style | 9 combinaisons (min-max) | moyenne par style (1er tour · 2e tour) |
|---|---|---|---|
| Sol | 48,8 | 49,2 – 51,2 | Rouleau 49,6 · Une-deux 50,8 · Tranchée 49,8 — Usure 50,3 · Finition 49,6 · Patience 50,4 |
| Contre | 50,3 | 50,2 – 52,5 | Contre éclair 51,1 · Contre assassin 50,6 · Le piège 51,4 — Sang-froid 50,4 · Venin 50,8 · Dernier quart 51,8 |
| Pressing | 48,3 | 48,0 – 51,3 | Pressing haut 49,7 · ciblé 50,5 · tournant 48,9 — Étouffant 50,5 · Rugueux 48,8 · Relais 49,9 |
| Aérien | 49,2 | 50,0 – 52,3 | Bombe 50,7 · Fusée 51,9 · Pluie fine 50,6 — Main ferme 50,7 · Vent arrière 51,4 · Coup de poker 51,1 |
| Mur | 52,3 | 51,4 – 52,8 | Mur de fer 51,6 · qui respire 52,1 · collant 52,5 — Serrer les dents 52,2 · Rempart 52,2 · Coup de massue 51,7 |
| Équilibré | 48,4 | 48,4 – 50,5 | Polyvalent 49,7 · Discipliné 49,0 · Au score 49,9 — Métronome 49,7 · Sobre 48,8 · Opportuniste 50,1 |
| Chaos | 50,8 | 48,8 – 53,0 | Chaos total 51,8 · rusé 50,3 · brutal 50,0 — Folie 51,0 · Tempête 49,6 · La fête 51,6 |
| Lecture | 50,4 | 48,7 – 51,6 | Lecture éclair 50,3 · patiente 49,6 · collective 50,8 — Anticipation 50,3 · Contre-lecture 49,5 · Sang-froid 50,9 |

Les 72 combinaisons sont toutes entre 48,0 et 53,0. L'écart entre styles d'une même couleur ne dépasse jamais 3 points en moyenne. Les styles qui jouent sur la fatigue d'APRÈS le match (Pressing tournant, Sobre, Relais : moins de fatigue ; Pressing haut, Tranchée, Mur collant, La fête : plus) ont été laissés un peu sous ou au-dessus de leur couleur dans ce test d'un seul match, car il ne voit pas le match suivant.

**Style adapté à l'effectif** (`ADAPTE=1`, 1er tour) : pour un même club, l'écart entre son meilleur et son pire style va de 2,3 à 5,9 points selon la couleur, avec un bruit d'environ ±3 par club. Le choix automatique (`speAuto`) ne vaut vraiment que pour la Fusée : +1,3 point en moyenne, jusqu'à +4,9 pour Sylvebrune. Pour les autres couleurs, il fait à peu près comme la moyenne des trois (Pressing tournant −1,0, mais sa récupération ne se voit pas ici). Le choix est donc un vrai choix de style, pas un bonus à trouver.

### Ce qui a été ajusté (premiers jets → mesure)
- **Coup de poker** : la passe folle réussit à 70 % au lieu de 40 % (une attaque normale marque environ 65 % du temps : à 40 %, le style coûtait 6 points).
- **Finition** : seuil ×0,93, 10 % des attaques sans tir.
- Une-deux 1,045 · Rouleau ,965 · Tranchée (protection ×1,5, fin de match ,985) · Le piège 1,06/,98 · Dernier quart 1,06 · Bombe 1,08 · Pluie fine ,985 et +2,5 de possession · Vent arrière 1,035/,96 · Mur de fer ,95/1,05 · Mur qui respire ,985 · Mur collant ,98 sur l'adversaire / ,965 sur soi · Polyvalent 1,006 · Discipliné (subi ,8, attaque intacte) · Au score 1,045 · Sobre ,998 · Opportuniste 1,04/,98 · Chaos total ,24 / bruit 1,15 · Chaos rusé +4 % · Folie 1,045 · La fête ,96 + 0,01/temps fort · Lecture patiente ×1,7 · Contre-lecture ×,95 · Pressing tournant ,999 · Relais +5 % en 2e mi-temps · Rugueux (coups ×1,5, gravité ×1,25).

## Vraie ligue
Rien n'est spécialisé au départ. Les couleurs déjà à 40 ou plus (plafond 60 à la migration) peuvent choisir leur 1er style dès la reprise : Guiboles Lecture 60 · Pigeons Aérien 60 · Chiens Pressing 40 · Chaos Gringos Chaos 48 · Érudits Sol 42 · Tataneurs Contre 60, Lecture 41. Le 2e tour (80) viendra en jouant.

## Tests
- `multijoueur/test_specialisations.js` (dans `MAJ`) : catalogue, paliers, stage tactique (prix, maîtrise −5, redescente), aucun tirage de plus, Lecture intacte, 72 combinaisons et les variantes, effets visibles, ordinateur, intendant, geste de ligue, `vuePour`, gazette et « Pourquoi ? » sans le nom du style d'un adversaire (80 matchs).
- `multijoueur/test_styles.py` (Playwright, ajouté à `tous_les_tests.sh`) : carte repliée puis ouverte, 3 choix ≥ 44 px, choix gratuit, style au toucher du disque, courrier, répertoire, stage tactique payé.

## Un style par STRATÉGIE (Juju, 21/12, 13h07)
Les styles se choisissent maintenant séparément pour chaque stratégie : chaque plan de base et chaque variante, Équilibré, Lecture et Chaos compris.
Le choix se fait dans la liste de SA famille, et la Lecture et le Chaos gardent leurs propres listes.
Exemples : Jeu au sol « Rouleau + Usure », Orchestre « Une-deux + Finition », Bélier « Tranchée + Patience ».

### La maîtrise de chaque stratégie
- `T.strat.xpPlan[id]` (record `xpPlanMax`) utilise la même courbe, les mêmes gains et le même oubli (`gagnerXpPlan`, appelé avec `gagnerXp` après chaque match officiel).
- Elle ne compte que les matchs joués avec CE plan.
- Jouer une variante fait monter sa maîtrise propre et celle de sa famille (`T.strat.xp`, inchangé).
- La famille sert toujours à ouvrir les variantes à 50, aux contres et au rodage.
- La maîtrise propre sert seulement aux paliers des styles (40 / 80), lue par `pctPlan`.

### Le reste du fonctionnement
- **Données** : `T.strat.spe[id du plan]`.
  Les styles déjà choisis pour une couleur gardent la même clé : ils restent au plan de base de cette couleur. Une variante démarre sans style.
- **Les fonctions** : `speDe(T,k)` lit `spe[k]`, avec les styles de `couleurSpe(k)`. `spePendantes` passe en revue les stratégies jouées, et le champ `c` vaut l'id du plan. `specialiser(S,T,id,t,style)` est le geste `specialiser` en ligue, avec `c` = id du plan.
- **Stage tactique** : il se fait par stratégie, et c'est la maîtrise de CETTE stratégie qui baisse de 5. Le prix monte toujours avec le nombre de stages du club (saison et précédente).
- **Ordinateur, pilote, intendant** : `speAuto(T,id,t)` choisit pour chaque stratégie, dans la liste de sa famille.
- **Écrans** :
  - la carte « Choisissez votre style » nomme la stratégie : « Il ne vaut que pour cette stratégie (chaque variante a le sien) » ;
  - le toucher d'une variante affiche « maîtrise X/100 (la stratégie elle-même : Y) » ;
  - « Mon répertoire » garde la jauge de la famille, avec « le plan seul : N » si des variantes ont été jouées ;
  - chaque variante jouée y a une sous-ligne avec sa propre jauge et son style ;
  - « Vos styles » liste les choix par stratégie.

  Capture en 390×844 : `labo10/specialisations_par_strategie.png`.
- **Vraie ligue** : la migration `migrerXpPlan` (une fois, `S.xpPlanV1`) part de l'historique S1, plafonnée à 60, et donne :
  - Guiboles : Lecture 60, Équilibré 37 ;
  - Pigeons : Nuée 58 ;
  - Chiens : Pressing 40 ;
  - Chaos Gringos : Chaos 48 ;
  - Érudits : Commando 28, Bélier 27, Sol 25 ;
  - Tataneurs : Ombres 52, Pressing 30.

  Un 1er style est possible dès la reprise pour : Guiboles (Lecture), Pigeons (Nuée), Chiens (Pressing), Chaos Gringos (Chaos), Tataneurs (Ombres).
- **Effets** : ceux de la famille, inchangés. Aucun nouvel équilibrage n'a été fait, et le 4) de `test_specialisations` le vérifie : chaque variante joue avec son propre style, sans erreur.
- **Tests** : `test_specialisations` (styles par stratégie, paliers sur la stratégie, liste de la famille, stage par stratégie, migration), `test_styles.py` (sous-ligne de variante au répertoire).
