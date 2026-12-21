# Le capitaine (21/12, décision de Juju)

Pour tous les clubs : solo, ligue entre amis, ordinateur. Branche `labo-capitaine` → `labo-10`.

## Le geste
- **Le brassard = le joueur EN TÊTE de la liste des titulaires.** Écran Équipe : on le glisse en haut par sa poignée ⠿ (le capitaine reste toujours affiché en premier, avec une pastille dorée **C**). Écran du match (composition de l'étape ②) : la vignette du capitaine est la première du terrain, avec un **C** ; glisser (ou toucher l'un puis l'autre) un titulaire sur le capitaine lui passe le brassard. Fiche du joueur : bouton « Donner le brassard ».
- Stocké sur le club : `T.brassard` (id), `T.brasChoisi` (choisi par le club). « Annuler » de la composition le remet aussi (`photoCompo`).
- **Vice-capitaine** automatique si le capitaine n'est pas sur le terrain au coup d'envoi (blessé, suspendu, au banc) : le titulaire au meilleur leadership, effet × 0,6 (`BRAS_K.vice`). Pastille grise **VC**.
- **Ligue** : champ `cap` des ordres (et le capitaine mis en tête de `titulaires`), relu par `appliquerOrdres` (`nommerCapitaine`) ; restauré dans l'appli au rafraîchissement ; le brassard vit sur le club, donc il passe l'intersaison (vérifié par le test).

## La valeur d'un capitaine : le leadership (0 à 1, `leadership(T,p,P)`)
- L'**ancienneté au club** (matchs joués au club : `p.jc`, ou `p.matchs` pour les fondateurs) **multiplie** tout le reste : `fA = 1 − exp(−matchs/25)`. Une star arrivée hier vaut ≈ 0.
- Le reste : mental 40 %, camaraderie 20 %, automatismes avec les autres titulaires 25 %, âge 15 % (20 → 30 ans). `L = fA × (0,3 + 0,7 × q)`.
- Une légende au pouvoir Capitaine : au moins 0,85.
- Affiché en mots sur la fiche (son club seulement) : tout neuf / léger / correct / solide / fort / exceptionnel. En ligue, l'appli n'a pas toutes les notes cachées : le serveur calcule le leadership de MON club dans `vuePour` (`p.capL`, jamais stocké sur le serveur).

## La personnalité (`p.capP`, fixée par joueur, sans toucher au hasard des matchs)
| | Effet |
|---|---|
| **Meneur** | le bonus va surtout à l'attaque (×1,5 att / ×0,5 déf) |
| **Roc** | surtout à la défense (×0,5 / ×1,5) |
| **Grande gueule** | bonus ×0,8 ; l'arbitre siffle +25 % × leadership de cartons contre l'adversaire, mais lui en prend ×1,5 |
| **Père tranquille** | bonus ×0,85 ; automatismes de TOUT le groupe +25 % × leadership plus vite, cartons d'équipe −20 % × leadership |

Découverte quand le club le nomme la première fois (`T.brasVus`), puis connue (fiche, message au moment de la nomination).

## L'effet (`BRAS_K` en tête du bloc dans moteur.js)
- Bonus attaque/défense = `0,021 × leadership^1,6` réparti selon la personnalité ; menés au score : encore `+0,9 % × leadership`.
- Sang-froid : cartons de l'équipe −25 % × leadership.
- Automatismes : les paires qui l'incluent montent +35 % × leadership plus vite.
- **Compté À PART du plafond du rodage** (`RODAGE_K` inchangé) : facteur « Le capitaine » du « Pourquoi ? » (texte + leçon).
- Revers : capitaine blessé ou exclu en cours de match → `1 − 0,03 × leadership` pour le reste du match (événements `capSorti` / `capRouge` dans la gazette). Changer de capitaine moins de 3 matchs après le précédent changement : −4 de forme et −1 de camaraderie pour tout l'effectif, et un mot de Barnabus (`majCapitaine`).
- Ordinateur et pilote : `assurerBrassard` donne le brassard au meilleur leadership et le garde (l'ordinateur ne le change que si son capitaine n'est plus titulaire alors qu'il est valide, ou s'il quitte le club).
- Légende au pouvoir Capitaine : **choix retenu** — elle prend le brassard d'office tant que le club n'a pas choisi lui-même de capitaine (`T.brasChoisi` faux) ; si le club en a nommé un autre, c'est lui qui le garde. Son pouvoir (+5 % att/déf) reste à part.

## Mesures (`node labo10/mesure_capitaine.js 80`, vrais clubs de « HEIN?! », 12 affiches × 160 matchs, `labo10/mesure_capitaine.txt`)
Points de victoire (victoire 1, nul ½, sur 100), à force égale :
- Capitaine **ordinaire** (25 matchs au club, mental et camaraderie moyens, 26 ans ; leadership 0,42) : **+1,0**.
- **Excellent** capitaine (80 matchs, mental 88, camaraderie 85, 30 ans, bien entouré ; leadership 0,92) : **+3,2** (mesuré contre le même entourage sans brassard : ses automatismes, +3,5, comptent dans le rodage).
- **Équipe parfaitement rodée + excellent capitaine contre une équipe neuve sans vrai capitaine : +10,1** (rodée sans capitaine : +3,9 dans ce protocole).
- Revers : excellent capitaine sorti DÈS le coup d'envoi (borne haute) : −9,5 par rapport à son match normal avec la perte à 4,5 % ; perte ramenée ensuite à **3 %** : −6,7 par rapport à son match normal, soit −3,5 sous une équipe sans brassard (au pire ; une sortie à la mi-temps coûte environ la moitié). Vestiaire agacé (−4 de forme) : −1,1 sur le match suivant.
- Vice-capitaine : le capitaine blessé manque aussi comme joueur, la mesure (−6,9) mélange les deux ; le brassard du vice vaut 60 % de son propre leadership.

## La variante rouge « Le Capitaine » (nom inchangé, Juju)
- Avant : elle créait son propre capitaine (le plus ancien, 20 matchs au club).
- Maintenant : condition « votre capitaine (le brassard) est titulaire » ; elle **amplifie l'effet du brassard** (×1,5 / ×1,75 / ×2 selon le palier) et **garde** son effet quand on est mené (+3 % puis +4 % par but de retard, un quart de cartons en moins). Son prix : capitaine sorti (blessure OU rouge) → −10 % (−5 % au palier 3) au lieu de la perte de repères habituelle (pas de double peine).
- Mesure (excellent capitaine, contre Équilibré) : palier 1 58,3, palier 3 60,8 ; le Pressing (sa couleur) avec le même capitaine : 58,5. Avec un capitaine ordinaire, elle vaut moins que le Pressing : c'est un plan pour les clubs fidèles à leur capitaine.

## Histoire
- **Le mot du capitaine** dans la gazette après chaque match (`motCapitaine`, gazette2.js) : 6 à 7 citations par personnalité et par résultat (84), 6 pour un capitaine sorti, 6 introductions ; tirage sans remise par lecteur (`gzTire`), graine à part (les autres rubriques ne bougent pas).
- **Tableau d'honneur** : une saison avec au moins 8 matchs au brassard compte ; à la 3e et à la 6e, un tableau au mur (« Capitaine fidèle », `honneurCapitaines`). Entré dans la légende par le brassard : pouvoir Capitaine.

## Vraie ligue (migration une fois, `migrerCapitaine`, `S.brasV1`)
Capitaine = une légende Capitaine titulaire, sinon le premier titulaire si le club a rangé lui-même ses titulaires, sinon le titulaire le plus ancien au club. Annonce dans le courrier de chaque ami : « Le brassard est à X (personnalité). Glissez un autre joueur en tête de vos titulaires pour le changer. » (rubrique « Le brassard », jusqu'à la 3e journée de la saison suivante). Confidentialité : les autres voient qui porte le brassard, jamais sa personnalité ni son leadership.

## Tests
`multijoueur/test_capitaine.js` (dans `MAJ`). `test_executants.js` corrigé : il rejouait 80 fois la même équipe épuisée (forme 5) et dépendait du hasard des fatigues ; chaque match part désormais d'une équipe fraîche aux cogneurs nettement faibles.
Captures : `labo10/capitaine/equipe_brassard.png`, `fiche_capitaine.png`.
