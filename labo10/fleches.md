# Les flèches du terrain (25/12, Juju) — LABO SEULEMENT

Branche `fleches` (partie de `labo-10`, e392cb6). Rien dans l'appli, rien dans l'artefact du Labo, rien de fusionné.

Demande de Juju : « tirer des flèches entre nos personnages et les autres : vers un adversaire pour le cogner ou le marquer, vers un partenaire
pour le protéger, avec des boutons sur le côté où l'on choisit la relation, puis on tire les liens ». Puis : « mets aussi l'ordre assassiner pour les elfes noirs ».

Aucune règle nouvelle, aucune donnée nouvelle, aucun changement du moteur : les flèches écrivent les ordres d'avant, aux mêmes endroits.
`MATCHS=1 node multijoueur/test_non_regression.js . /home/claude/wood-bowl` : identique.

Code : bloc « LES FLÈCHES » de `jeu-terrain.js` (entre le terrain et les ateliers), bloc du même nom à la fin de `style.css`,
une ligne dans `jeu-actions.js` (les actions `flMode`, `flMoi`, `flAdv`, `flBanc` renvoient à `flAction`) et quatre noms ajoutés à la liste des actions sans « clic ».

## 1. L'inventaire des ordres qui existaient

| Ordre | Donnée | Qui peut le donner | Vers qui | Combien | Ce qui annule quoi |
|---|---|---|---|---|---|
| Cibler un adversaire | `S.choix.ordres[id]={k:'cible',id}` | un cogneur titulaire, ou un elfe noir assassin titulaire (`race==='elfenoir'` et spécialité ≥ 20) : la règle de la liste « Ordres aux joueurs » | un adversaire disponible : titulaire probable, ou remplaçant (visé seulement s'il entre) | un ordre par joueur ; plusieurs joueurs peuvent viser le même | remplace l'ordre « protéger » du même joueur. Avec le plan des Ombres, le contrat passe avant la cible des cogneurs et des elfes noirs |
| Assassinat ciblé | le même ordre « cibler », porté par un elfe noir assassin | l'elfe noir assassin titulaire | comme « cibler » | un par assassin | s'il tente un assassinat, c'est sur sa cible (au plus deux tentatives par match et par équipe, règle du moteur inchangée) |
| Garde du corps | `S.choix.ordres[id]={k:'garde',id}` | un cogneur titulaire (un elfe noir assassin qui n'est pas cogneur ne peut pas) | un autre de mes titulaires | un ordre par cogneur | remplace l'ordre « cibler » du même joueur ; il cogne deux fois moins |
| Marquage individuel | `S.choix.marque` (l'adversaire), `S.choix.marqueur` (mon joueur, ou vide = « le coach choisit ») | n'importe lequel de mes titulaires | un adversaire disponible | UN seul marquage à la fois | un nouveau marquage remplace l'ancien ; il ne touche pas aux ordres des joueurs (un cogneur peut viser ET marquer) |

Il n'y a pas d'autre ordre de joueur à joueur. Le contrat des Ombres, la première charge du Bélier, l'arbitre et la prime de match ne sont pas des
relations entre deux joueurs : ils restent où ils étaient.

Écart trouvé dans l'existant (non corrigé, signalé) : la liste de « Réglages » propose « Protéger » à tout cogneur, mais le coup d'envoi (moteur.js)
ignore cet ordre pour le cogneur légendaire au pouvoir « Pas de quartier ». Les flèches suivent le moteur : ce joueur est refusé avec une phrase, et un
tel ordre donné par la liste n'a pas de flèche.

## 2. Les modes

Quatre boutons sur la ligne médiane du terrain, de part et d'autre du médaillon du plan : à gauche ce qui vise l'adversaire, à droite le reste.

| Bouton | Couleur et trait | Ordre écrit |
|---|---|---|
| Viser | or, trait plein | cibler (action `trViser`) |
| Marquer | bleu, tirets | marquage et marqueur (action `trMarquer`, plus `S.choix.marqueur`) |
| Protéger | vert d'eau, pointillés | garde du corps (comme la liste) |
| Assassiner | violet, trait-point | cibler, donné par un elfe noir assassin (action `trViser`) |

« Assassiner » n'apparaît que si un elfe noir assassin est titulaire. « Viser » est le mot que le terrain employait déjà (« Le viser », « visé ») :
Juju a dit « frapper » ou « cogner », à lui de choisir (une ligne à changer, `FL`).
Les boutons n'apparaissent que si les ordres sont ouverts (`ouvert('ordres')`, comme la liste d'avant).
Un cogneur qui est aussi elfe noir assassin peut recevoir l'ordre par l'un ou l'autre bouton : c'est le même ordre, sa flèche est violette.

## 3. Tracer, enlever

- Toucher un bouton : le mode s'ouvre, une phrase dit quoi faire à la place du verdict du plan ; ceux de mes joueurs qui n'ont pas le droit sont estompés,
  le banc aussi. Retoucher le bouton quitte le mode. Changer d'onglet le referme.
- Toucher-toucher : un de mes joueurs (il s'entoure de la couleur du mode, les cibles possibles s'allument), puis la cible.
- Glisser : poser le doigt sur mon joueur et tirer jusqu'à la cible ; une flèche suit le doigt, la cible sous le doigt grossit. Lâcher ailleurs ne fait rien.
- Un joueur qui n'a pas le droit, touché ou tiré : une phrase courte dit pourquoi (« Bofur n'est pas cogneur : il ne peut pas viser. »), aucun ordre.
- Le banc, en mode flèche : « … est sur le banc : les ordres vont aux titulaires. » ; aucun échange.
- Enlever : refaire le même lien, ou toucher le joueur puis le retoucher (la phrase le dit : « Retouchez … pour l'enlever »).
  Une autre cible remplace la première. Les listes de « Réglages » et la petite fiche d'un adversaire enlèvent aussi.
- Le mode reste ouvert après un lien, pour donner l'ordre suivant.
- Hors mode, rien ne change : petite fiche d'un adversaire, fiche d'un de mes joueurs, échange banc / titulaire au toucher et au glisser.
  En mode flèche, le glisser trace un lien ; hors mode, il échange (l'écouteur des flèches reprend le geste à celui de la mini-composition).
- Un remplaçant adverse (visé seulement s'il entre) ne se voit pas sur le terrain : on le vise par « Réglages » › Ordres, comme avant.
  Mon joueur porte alors l'étiquette « vise … (banc) », sans flèche.

## 4. Ce qu'on voit

- Une flèche par ordre en place, tout le temps, pointe à l'arrivée, de la couleur de son bouton (le bouton sert de légende), avec un liseré sombre.
  Elle part du bord du rond de mon joueur et s'arrête au bord de la cible (son rond, ou son étiquette quand elle arrive par dessous).
- Les flèches sont dessinées sous les portraits (`.tr-fil`, `pointer-events:none`) : elles ne cachent personne et ne prennent aucun toucher.
- Viser et marquer le même adversaire depuis le même joueur : deux flèches côte à côte.
- Marqueur laissé au coach : la flèche part de celui que le coach prendrait (`marqueurDe`), un peu plus pâle.
- Un mode ouvert : les flèches des autres relations pâlissent.
- Le visé garde son anneau doré, le marqué son anneau bleu, le protégé prend un anneau vert d'eau. Les étiquettes « visé », « marqué », « vise … »,
  « protégé par … » ont disparu (la flèche suffit ; mes joueurs retrouvent leur poste sous leur rond, ce qui aide à savoir qui peut donner quoi) ;
  elles restent dans les libellés lus par les lecteurs d'écran.
- « Animations réduites » : les cibles ne battent plus.

## 5. Hauteurs (390 × 844)

Les boutons sont posés sur le terrain (position absolue) : ils n'ajoutent aucune hauteur.

| Situation | Page | Terrain |
|---|---|---|
| Solo, 10 joueurs, 3 ou 4 boutons, toutes les flèches | 844 px | 431 px |
| Solo, effectif de 14 | 844 px | 395 à 431 px |
| Ligue en saison | 844 px | 352 à 368 px |
| Ligue avec validation | 844 px | 338 à 354 px |
| Ligue, équipe incomplète (ligne d'alerte) | 864 à 878 px, comme avant les flèches | 336 px |

Dans tous ces cas : boutons d'au moins 44 px, aucun bouton sur un joueur, la phrase sur aucun portrait.

## 6. Tests

`python3 multijoueur/test_fleches_ecran.py [dossier des captures]` (dans `tous_les_tests.sh`) : 109 vérifications, vrais clics et vrais glissers
(souris ; puis doigt simulé par le navigateur, écran tactile), solo et ligue (les ordres lus dans le faux serveur).
`test_terrain_ecran.py` adapté (flèches à la place du trait et des étiquettes).

Captures : `labo10/fleches/` (01 à 15 : boutons, chaque mode, pendant le geste, toutes les flèches, quatre relations, effectif de 14, doigt ;
`theme_*` : les 4 thèmes ; `ligue_*`).

## 7. Pas vérifié

- Le glisser sur un VRAI téléphone. Le doigt est simulé par le navigateur de test (événements tactiles) : la flèche se trace, la page ne défile pas.
- La touche Échap ne quitte pas le mode (il faut retoucher le bouton).
- Largeur de 360 px ou moins avec quatre boutons : non mesurée.
- Une phrase avec deux prénoms très longs peut finir par « … ».

## 8. Pour le guide (branche `guide-terrain`)

- En mode flèche, les ronds changent d'action : `data-act="flMoi"` (mes titulaires), `flAdv` (adversaires), `flBanc` (banc) au lieu de `trJ` / `trAdv`.
  Hors mode, rien n'a changé. Un cadre doré qui vise `.tr-moi`, `.tr-adv`, `.tr-plan`, `.tr-verdict` reste juste.
- Deux nouveaux blocs sur la ligne médiane : `.fl-modes.g` et `.fl-modes.d` (boutons `.fl-m[data-v=cible|marque|garde|asn]`). Ils n'existent que si
  `ouvert('ordres')`.
- En mode, `.tr-verdict` porte la classe `fl-dit` et contient la phrase d'aide, pas le verdict.
- Les étiquettes `.tr-tag`, `.tr-l.etq.garde` et le trait `.tr-vise` n'existent plus ; `.tr-l.etq.vise` seulement pour un remplaçant adverse visé.
- `trJoueurMoi`, `trJoueurAdv`, `trBancHTML`, `ongletMatchTerrain`, `vueTerrainFen` (une ligne) et `trAjuster` (appel de `flDessiner`) ont été retouchés.
- Si le guide veut présenter les flèches : `tUI.mode` ('cible', 'marque', 'garde', 'asn' ou null) et `tUI.src`.

## 9. À trancher par Juju

1. Le mot : « Viser » (celui du jeu) ou « Frapper » / « Cogner » (les siens).
2. Enlever un lien par « toucher le joueur puis le retoucher » : assez clair, ou faut-il un bouton « Enlever » ?
3. Garder ou non les mots « visé » / « marqué » sur les adversaires (retirés : l'anneau et la flèche restent).
4. Le cogneur « Pas de quartier » à qui la liste laisse donner un ordre de protéger que le match ignore : corriger la liste ?

## 10. Leur banc sur le terrain (26/12, Juju)

« Il faut absolument pouvoir viser les remplaçants adverses, sinon les joueurs vont les mettre remplaçants jusqu'au dernier moment. »
Depuis le retrait des listes de « Réglages » (26/12 au matin), un remplaçant adverse ne pouvait plus être visé. Il est maintenant sur le terrain.

- Où : en haut à droite, dans la bande du nom du club adverse (44 px de haut). C'est la seule place qui n'ajoute aucune hauteur : en ligue le terrain
  descend à 336 px et, entre la bande du nom et les boutons de la ligne médiane, il n'y a que la rangée des titulaires. Le nom, le rang et le plan
  d'en face tiennent à gauche, sur deux lignes.
- Qui : `onzeDe(adv).reste` sans les prêts, quatre au plus. La réserve d'en face ne joue pas et ne se montre pas.
- Comment : un rond de 28 px (44 px pour un titulaire), une cible de 44 × 44 px, le poste abrégé ou les têtes de mort dessous. Classe `.tr-rb`
  (les titulaires gardent `.tr-adv`). Hors mode : la petite fiche (« sur leur banc »). En mode Viser, Assassiner, Marquer : une cible comme les autres,
  au toucher-toucher et au glisser, avec une vraie flèche. L'étiquette « vise … (banc) » n'existe plus.
- L'ordre tient au joueur : s'il passe titulaire (ou l'inverse), la flèche le suit. S'il quitte leur feuille de match (réserve, blessure), l'ordre
  reste en place sans flèche ; retoucher mon joueur en mode Viser l'enlève.
- Règles inchangées : un remplaçant visé ne l'est que s'il entre en jeu ; le marquage ne joue que si le marqué débute le match.
  La phrase le dit simplement (« … vise X, dès qu'il entre en jeu. », « … marque X, s'il débute le match. »).
- Hauteurs (390 × 844) : solo 844 px (terrain 445 à 481 px), 14 joueurs des deux côtés 844 px ; ligue 844 px (terrain 338 à 352 px) ;
  ligue avec la ligne d'alerte 864 à 878 px (terrain 336 px), comme avant.
- Captures : `labo10/banc_adverse/` (`banc_*`).
