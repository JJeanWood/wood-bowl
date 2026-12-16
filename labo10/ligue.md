# Labo 10/10 — chantier LIGUE (rythme, dimension sociale, rejouabilité)

Branche `l10-ligue`. Fichiers touchés : `ligue.js`, `ligue-ui.js`, `multijoueur/serveur.js`, `multijoueur/construire.js` (exports pour les tests),
`multijoueur/test_tribune.js` (nouveau), `multijoueur/test_ecrans.py` (une ligne), `.github/workflows/serveur.yml` (le nouveau test),
`style.css` (8 lignes à la fin), `jeu.js` (UNE ligne dans `rubriquesHTML` : la rubrique « La tribune des coachs »). Rien dans `moteur.js`.
Aucune base de données à changer (pas de `supabase5.sql`) : tout vit dans l'état de la ligue et dans les tables existantes.

## Constat (mesuré)
- Ligue réelle en « jours et heure fixes » (lun., mer., ven. 20 h, mercato clos la veille) : **56 h par journée**, et un ami qui a fini
  de préparer attend en moyenne **22,7 h** avant que ça bouge (simulation avec le vrai serveur, `labo10/mesure_attente.js`).
- Le mode « dès que tout le monde a validé » existait (32 h par journée) mais il abandonne l'heure fixe et compte le Traînaillon : pas adopté.
- Clubs de l'ordinateur (`labo10/mesure_ia.js`, 40 ligues de 8, 6 amis au pilote automatique) : un ami se blesse **0,61 fois par match contre
  l'ordinateur, contre 0,39 entre amis** (+56 % ; 0,84 contre 0,50 sur trois saisons). L'ordinateur gagne 34 % de ses matchs contre les amis en saison 1
  (rang moyen 4,9 sur 8), puis s'effondre (rang 7,1 puis 7,3 : il n'a pas d'argent).
- Social : courrier des lecteurs, pronostics, paris de taverne, déclarations d'avant-match, primes, échanges, vote existaient ; mais **rien à faire
  « avec » un ami précis en attendant**, rien qui réponde à la gazette, et le commissaire voyait seul « qui est prêt ».

## Choix (et pourquoi)
1. **Départ anticipé** (`anticipe`, `departMinH`) : on garde l'heure fixe comme règle (rien à faire pour qui n'a pas le temps), et la validation
   devient un **bonus facultatif** : si tous les amis sont prêts, l'étape part plus tôt, jamais avant `departMinH` h après son ouverture
   (le temps de lire la gazette et de chambrer), jamais la nuit (23 h–8 h, si la ligue dort). Tout le monde reçoit « Tout le monde est prêt ! ».
   - **« Prêt pour la journée »** : en départ anticipé, valider au mercato vaut aussi pour le match. Si tous sont prêts, le mercato se clôt
     et le match suit `departMinH` h plus tard (le temps de placer ses recrues). **Un seul geste par journée.**
   - Le Traînaillon ne compte PAS dans ce mode (valider n'y est pas un devoir ; la médaille et son −5 de forme restent pour le mode « dès que tout
     le monde a validé »). Cohérent avec la médaille existante, sans honte en plus.
   - « Déjà au vestiaire : Hugo, Léa » : on montre qui est prêt (positif), jamais la liste des retardataires ni les heures.
2. **Préréglages du commissaire** (un toucher, l'heure du coup d'envoi ne bouge pas) ; le détail est replié dessous :
   - *Tranquille* : mar. + ven., départ anticipé au plus tôt 12 h après l'ouverture ;
   - *Normal* : lun., mer., ven., départ anticipé au plus tôt 2 h après ; **réglage par défaut d'une nouvelle ligue** ;
   - *Soirée* : tous présents, chaque journée part dès que tous ont validé, 1 h au plus, une validation par journée.
   Les trois mettent l'ordinateur en fair-play. Juju (< 3 h/semaine) n'a plus rien à lancer à la main.
3. **La tribune des coachs** (onglet Ligue › « Les matchs », sans argent, sans effet sur les matchs : le moteur n'en sait rien) :
   - **Défi d'honneur** : avant un match officiel contre un ami, un toucher, un enjeu de prestige : 🫏 bonnet d'âne (affiché dans la gazette et la
     tribune), ✍️ éloge public (au courrier des lecteurs), 🍺 la tournée (en vrai, à la prochaine soirée). L'ami relève ou décline d'un toucher.
     La gazette tranche ; le **compteur des rancunes** garde chaque duel ; le **Gant de l'honneur** (palmarès + nouvelles de la ligue) va au club qui a
     gagné le plus de défis dans la saison (au moins 2). Pas de défi contre l'ordinateur (« il n'a pas d'honneur »), ni pendant la Semaine du Gourdin.
   - **Réactions** : sous chaque match de la dernière journée où l'on ne jouait pas, 😂 🔥 👏 🤡 😱 (un toucher, retouchable). Elles paraissent,
     signées, dans le numéro suivant.
   - La gazette les publie dans une rubrique **« La tribune des coachs »** (page Rubriques de chaque numéro + rappel sous la journée dans « Les matchs »).
     C'est la gazette qui fait le sel : chaque geste y finit.
4. **Notifications** : nouveau type `social` (réglable comme les autres) : « X vous défie ! », « X relève votre défi », résultat du défi,
   « X vous chambre dans la presse » (déclaration « chambre »), « La tribune réagit à votre match », « On parle de vous au courrier des lecteurs »
   (lettre qui cite le nom, le nom court ou le pseudo du club). Une seule par sujet et par journée (`marquerEnvoi`). Plus « Tout le monde est prêt ! »
   (type `match`). Les abonnés actuels reçoivent `social` par défaut.
5. **Clubs de l'ordinateur « sparring-partners »** (nouvelles ligues, par défaut ; au choix avant le départ : normaux / fair-play / sparring) :
   fair-play (Prudent, sans ciblage — réglage existant) + un cran en dessous à la création (niveau −5 au lieu de +0…+5). Ils gardent leur rôle
   (calendrier pair, Cuillère de bois possible) sans gâcher. Une ligue lancée garde ses réglages ; le commissaire peut y passer en fair-play d'un toucher.

## Avant / après
Temps d'attente (`node labo10/mesure_attente.js`, vrai serveur, 6 amis aux profils rapide → lent, une saison, 4 tirages) :

| Rythme | Saison | Par journée | Attente après validation | Étapes parties en avance |
|---|---|---|---|---|
| Fixe (ligue réelle aujourd'hui) | 37,5 j | 56,2 h | 22,7 h | 0 % |
| **Normal** (fixe + départ anticipé, 2 h, prêt pour la journée) | **22,7 j** | **34,1 h** | **14,7 h** | 46 % |
| Tranquille (mar. + ven., 12 h) | 35,0 j | 52,5 h | 20,2 h | 41 % |
| Dès que tout le monde a validé (24 h max.) | 21,5 j | 32,2 h | 24,4 h | 52 % |
| Soirée (tous présents) | 1,1 j | 1,6 h | 1,2 h | 38 % |

Clubs de l'ordinateur (`node labo10/mesure_ia.js 30 '<réglages>'`, saison 1) :

| | Ordinateur gagne contre un ami | Ami blessé / match face à l'ordinateur | face à un ami | Rang moyen de l'ordinateur |
|---|---|---|---|---|
| Normaux (avant) | 33,5 % | 0,61 | 0,39 | 4,9 |
| Fair-play | 36,7 % | 0,33 | 0,37 | 4,5 |
| **Sparring** (défaut des nouvelles ligues) | **27 %** | **0,25** | 0,38 | **6,3** |

Gestes possibles entre amis pendant l'attente d'une journée (ligue de 8, 6 amis) : avant ≈ 5 (une lettre, des pronostics, un pari, une déclaration,
une prime de temps en temps) ; après ≈ 9 (+ un défi ou une réponse à un défi, + jusqu'à 3 réactions), et chaque nouveau geste paraît dans la gazette.
Notifications « sociales » possibles : 0 → 6 sortes.

## Règles respectées
Stats cachées : rien de nouveau n'en parle. Aucun plan ni composition dévoilé (défis et réactions ne portent que sur des scores publics).
Pas d'argent en jeu (enjeux d'honneur). Médaille du Traînaillon inchangée dans son mode. Écrans : les ajouts sont des panneaux dans l'onglet
« Les matchs » de la ligue (mise en place inchangée). Anciennes ligues : nouvelles données facultatives (`S.defis`, `S.rancunes`, `S.dernJ`,
`S.reactions`, `S.bonnet`, `S.gants`), rien à migrer ; `test_bascule ligue.json` passe.

## Tests
`node multijoueur/test_tribune.js` (nouveau : départ anticipé, « prêt pour la journée », défis, réactions, notifications sociales, préréglages, défauts
d'une nouvelle ligue) ; `test_ligue`, `test_serveur` (et `--module`), `test_push`, `test_barnabus`, `test_draft_auto`, `test_bascule ligue.json`,
`test_ecrans.py`, `test_solo.py --strict` : voir le compte rendu.

## Pour l'agent interface (solo)
- La tribune n'a de sens qu'entre amis. Version solo possible : l'**ennemi juré** (ordinateur) lance un défi d'honneur au joueur avant leur match
  (même rubrique de gazette, mêmes enjeux sauf la tournée). Non fait ici (touche `jeu.js`/`moteur.js`).
- Le bonnet d'âne pourrait s'afficher (🫏) à côté du nom dans le classement de « Mon club » : `S.bonnet = {club, s, j}` (public).
- La lettre d'« éloge public » : `G(S,T).eloge = {pour, j}` est posé chez le perdant ; le formulaire du courrier (jeu.js `courrierForm`) pourrait le rappeler.

## Ce qui reste / à décider par Juju
- Ligue réelle : rien ne change tant que Juju ne choisit pas un préréglage. Conseil : « Normal » (même jours, même heure, départ anticipé)
  et « Clubs de l'ordinateur : fair-play » (blessures contre l'ordinateur divisées par ~2).
- Petits événements de ligue pendant l'attente : non ajoutés (les happenings du commissaire et les rubriques de la gazette couvrent déjà ce rôle).
