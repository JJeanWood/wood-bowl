# Le Labo

Le Labo est le brouillon de Wood Bowl : une copie du jeu, en solo, publiée comme artefact Claude privé, où Juju essaie ses idées avant de les mettre dans l'appli.

- Artefact : « Wood Bowl · Le Labo », slug `8120da6d-f7a7-44d5-b5ff-27a0ba3b7c29` (privé). Republier avec `publish_files` (slug + base_version) les seuls fichiers modifiés. Les tableaux du mur des légendes (`img/tableau/`) n'y sont pas : repli automatique sur les portraits.
- Branche git : `labo` (jamais déployée : GitHub Pages ne sert que `main`).
- Différences voulues avec l'appli : étiquette « LABO », pas de ligue entre amis (ni `ligue-ui.js` ni `multijoueur/config.js`), pas de manifeste d'installation.
- Méthode : une idée est d'abord formulée et discutée, puis mise dans le Labo si Juju le demande, puis reportée sur `main` s'il l'adopte (avec tous les tests), ou retirée.
- Remettre le Labo à niveau de l'appli de temps en temps : `git merge main` sur la branche `labo`.

## Idées

| Idée | État |
|---|---|
| 7 joueurs sur le terrain, effectif maximum 11 (minimum 7) | **dans le Labo** (28/11/2026) |
| Poste de trois-quarts (3/4), polyvalent : force et vitesse à parts égales | **dans le Labo** |
| Note « Balle » coupée en Passe et Mains | **retiré** (28/11/2026) : la Passe ne servait qu'aux passeurs. La note s'appelle maintenant **Adresse** (`t`) |
| 7 places fixes avec placement automatique | **retiré** (28/11/2026) : Juju préfère que chacun garde son poste et qu'on compose librement |
| Styles de poste : à partir de 5 titulaires du même poste (Bande de brutes / Le Rouleau, La Charge / La Cavalerie, La Fanfare / Le Grand Orchestre, Le Pack / Le Bloc), un point fort et un point faible ; le malus « sans tel poste » disparaît | **dans le Labo** |
| Chaque peuple joue chaque poste à sa façon | en discussion |
| Camaraderie (note cachée `h.k`) : états « Bande de copains » / « Vestiaire glacial », amitiés et brouilles entre deux joueurs (`T.liens`) | **dans le Labo** |
| Le Pilier : poste facultatif, un seul utile à la fois | **dans le Labo** |
| Joueurs libres (prime, notes floues) et sous contrat (transfert, notes sûres) | **dans le Labo** |
| Attractivité du club (stade, ferveur, fidélité, style) : plus de choix au marché et au staff ; jeune prometteur pour les clubs mal classés | **dans le Labo** |
| Marché tiré selon la demande des clubs (`DEMANDE`) | **dans le Labo** |
| Nouveaux peuples : Ratiers d'abord ; Mutants ; Suce-cervelle et Vampires en joueurs rares ; ogres, trolls, minotaures comme Piliers | en attente des portraits |

## Étape 1 : ce qui a changé dans le code (pour le report sur `main`)

- `moteur.js` : `NB_TIT=7`, `EFF_IA=9`, `PLACES`, `STATS=['f','v','t','mn']`, `somme3` (prix et salaires gardent leur échelle), `apport(p,place)`, `placer`, `placesPrevues`, `pj(p)` (place jouée pendant le match, `p._pl`), remplaçant choisi selon la place libérée, états d'équipe revus (sang pur à 7, clan à 5-6, bric et broc à 5 peuples, « Ligne de béliers », « Sans trois-quarts »), `migrerLabo` (déduit les Mains des anciennes sauvegardes, complète les clubs de l'ordinateur à 9).
- Réglages trouvés par simulation (60 parties de 3 saisons, comparées à `main`) : attaque ×1,08 pour garder environ 1,45 but par équipe et par match ; salaires ×0,76 pour garder la même caisse en fin de saison ; blessures par équipe inchangées, donc environ un quart de blessures en moins par joueur.
- `legendes.js` (Mains des légendes), `carriere.js` (effectifs de l'ordinateur, tirs au but), `gazette.js`, `jeu.js`, `style.css`.
- **Pas encore fait** : `ligue.js`, `ligue-ui.js` et le serveur ne connaissent pas les 7 joueurs (le Labo n'a pas de ligue) ; budget de draft et vivier à revoir au moment du report. Aucune légende n'est trois-quarts. Les tests `multijoueur/` ne passent donc plus sur cette branche.

## Étape 1 bis : styles de poste

- `ETATS` : huit entrées marquées `style` (1 = 5 ou 6 du même poste, 2 = les 7). Champs nouveaux : `poss` (part de possession ajoutée) et `antiplan` (part de l'avantage du plan de jeu adverse annulée). `x.maxP` coupe les malus « sans… » dès 5 joueurs du même poste.
- Réglés avec `/tmp/labo/styles.js` (à recopier si besoin : équipes de même talent, 1 500 à 2 000 matchs par cas) : contre une équipe équilibrée, chaque composition prend entre 1,26 et 1,51 point par match (équilibre contre équilibre : 1,40).
- Entre styles totaux : le Rouleau bat la Cavalerie et l'Orchestre (1,75 point), l'Orchestre bat nettement la Cavalerie, le Bloc fait jeu égal avec tous.
- Au passage : défense du coureur ×0,66 et du passeur ×0,67 (au lieu de 0,7), Jambes de feu +3 % / −4 %, Jeu léché +2 %, attaque générale ×1,10.
- **Pas fait** : aucun club de l'ordinateur ne joue un style ; `placer` et `placesPrevues` restent dans le code mais ne servent plus.

## Étape 2 (28/11/2026)

- Les deux failles (renvoi d'un joueur gratuit, offres retirées à volonté) sont corrigées **dans l'appli** (`main`) et reprises ici : `arriver`, `tropRecent`, `indemnite`, `I.tires`.
- Pilier : `POSTES.Pilier`, `POSTES_BASE` (les quatre postes qui comptent pour les styles et les manques), état « Embouteillage » à 2 piliers, salaire ×1,6, `c.effondre` quand il sort. Mesuré : une équipe avec un pilier vaut une équipe sans (1,40 à 1,46 point par match contre 1,44), 1,57 avec trois coureurs.
- Réglages : attaque ×1,14, salaires ×0,72, Cavalerie −18 % en défense, Orchestre −36 % en attaque, Rouleau +20 % / +20 %.
- **Pas fait** : camaraderie et défaites (encaisser mieux une défaite), piliers et joueurs libres en ligue entre amis, portraits propres aux piliers (ils portent ceux de leur peuple).

## Étape 3 (29/11/2026)

- **Clubs de l'ordinateur à style** : `tirerStyles`, `poserStyle`, `postesClub` ; `T.style` (poste) et `T.styleTotal`. Un club par division, deux une fois sur deux ; 40 % vont jusqu'aux 7. `choisirTitulaires` et `postesManquants` en tiennent compte. Mesuré sur 240 saisons : ils prennent environ 8 % de points de moins que les autres clubs de l'ordinateur.
- **Camaraderie et défaites** : `T.dr` (dernier résultat), états « Les coudes serrés » (+3 % après une défaite si la camaraderie moyenne des titulaires est d'au moins 60) et « Règlements de comptes » (−3 % si elle est de 49 ou moins).
- Fréquence mesurée sur 1 200 équipes : « Bande de copains » 14 %, « Vestiaire glacial » environ 15 %.
- La phrase en double de la gazette est corrigée **dans l'appli** et reprise ici.
- **En discussion** : le tableau « chaque peuple joue chaque poste à sa façon » (proposé à Juju le 29/11, pas codé).

## Images en cours (29/11/2026, nuit)

Lancées sur le ComfyUI de Juju (Qwen-Image 2512 Q4 + Lightning 4 étapes, 1024×1024), sortie réelle : `D:\Comfy-Desktop\ComfyUI-Shared\output`.
- **Piliers** (pas de peuple) : ogre, sanglier, troll, crapaud, golem, ours, minotaure, géant, arbre, cerf, gargouille, 2 chacun (`pilier_<espèce><n>_*.png`). L'araignée est abandonnée.
- **Portraits** pour éviter les visages en double à 11 joueurs par club : 75 joueuses et 55 joueurs (`wb_<peuple>_<f?><s|j|v>_<nn>_*.png`), objectif ~14 standard, 3 jeunes, 5 vétéranes par peuple côté femmes ; ~20/5/5 côté hommes.
- Scripts, liste et identifiants des tâches : dossier `labo_images/`. Workflows copiés sur le PC dans `user\default\workflows\woodbowl_lots` et `woodbowl_piliers`.
- **Reste à faire** : récupérer les images, les trier (écarter les ratées), les recadrer en 480×480 JPEG dans `img/`, les déclarer dans `PORTRAITS`/`PORTRAITS_F` ; donner aux Piliers une espèce (`p.espece`) et son portrait, son effet, et un bandeau au marché.

## Mastodontes intégrés (29/11/2026, midi)

- `RACES.mastodonte` (hors `RACE_IDS`, ne compte pour aucun peuple dans `etatsDe`), `ESPECES` (11 espèces, chacune `f/v/t` et un effet `fx` : `cast`, `att`, `def`, `domAtt`, `poss`, `peur`, `regen`, `infatigable`, `dur`, `protegeCou`, `fragile`), `fxPilier`, `PORTRAITS_MASTO`, `NOMS.mastodonte`.
- `nouveauJoueur` : tout pilier devient un mastodonte d'une espèce tirée au hasard. `migrerLabo` convertit les anciens piliers.
- 22 portraits `img/pilier_<espèce><1|2>.jpg` (recadrés sans le liseré). Bandeau « Un mastodonte se présente » au marché.
- Mesuré : pilier à la place d'un cogneur 1,39 point par match, d'un 3/4 1,35, avec 3 coureurs 1,51, deux piliers 1,13 (référence 1,44).

## Nouveaux portraits (29/11/2026, après-midi)

- Génération arrêtée à la demande de Juju après 8 lots sur 12 : 88 portraits, 9 écartés (deux personnages sur l'image, ou un humain à la place d'un elfe noir), 3 reclassés. **79 ajoutés** : 41 joueurs, 38 joueuses, dans `PORTRAITS` / `PORTRAITS_F`.
- Correctif du tirage des visages : `portraitsPris` voit aussi le vivier de draft, les marchés de chaque club et les invités de la coupe ; `S._recents` garde 160 visages au lieu de 24. **Ce défaut existe aussi dans l'appli** (doublons dans le vivier de draft).
- Mesuré sur 20 ligues de 10 amis : 22 visages en double par ligue avant, 1,2 après.

## Temps de jeu (29/11/2026, soir)

- `tempsJeu` (appelé après chaque match pour chaque joueur d'un club humain) : `p.tj` = 8 derniers matchs au club (1 joué, 0 banc ; blessure ou suspension ne comptent pas). À 1 match joué ou moins sur 8 : `p.impat={reste}` avec un délai de 5 matchs (camaraderie ≥ 70), 3, ou 2 (camaraderie ≤ 40). Délai écoulé sur le banc : `p.depart`.
- `decisionDepart` : promettre (il doit jouer au match suivant, sinon il part sans indemnité), vendre à 60 % de sa valeur, ou laisser filer. Messages dans la gazette du club (`p._tjMsg`).
- Exemptés : jeunes (20 ans ou moins, ou jeunes du pays) pendant leur première saison au club, joueurs prêtés. Aucune note n'est perdue.
- `MAX_EFFECTIF` passe à 14. Pastilles au vestiaire (« 2/5 », « IMPATIENT · 2 », « PROMESSE », « VEUT PARTIR ») et bloc « Temps de jeu » sur la carte du joueur.
- **Pas fait** : en ligue entre amis, la liste publique des joueurs qui veulent partir et les offres des autres clubs.

## Retours de Juju (29/11/2026, soir)

- Lisibilité : couleurs de texte claires codées en dur, illisibles dans les thèmes clairs (Carte à collectionner, Programme de match). Nouvelles variables `--txt-bon`, `--txt-mal`, `--txt-niv0/1/3`, `--sur-or`, redéfinies par ces thèmes. Vérifié par un contrôle automatique du contraste sur tous les onglets et sous-onglets des cinq thèmes, en saison et à l'intersaison (script `/tmp/labo/contraste.py`, à recopier). **Aussi corrigé dans l'appli.**
- Étoiles du stratège : normal, un stratège se trompe parfois (fiabilité 55 % à 97 % selon son niveau).
- Piliers : 3,7 par saison en moyenne au marché, aucune saison sans ; poids relevé de 0,45 à 0,65 (environ un toutes les deux journées).
- Renvoi d'un joueur gratuit : les garde-fous marchent pour les nouvelles recrues ; les joueurs gratuits recrutés avant eux reçoivent un coût nul à la reprise de la partie. **Aussi dans l'appli.**
- Notes cachées : Camaraderie révélée dès la 4e division, Mental en 3e, Régularité en 2e, Robustesse en 1re. Avant leur division : une ligne « Note mystère · ? · révélée en… » sans le nom de la note, et la pierre de brume sur le cadre (Juju tient à ces indices).
