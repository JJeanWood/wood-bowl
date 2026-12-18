# Étape 6 — Le Cimetière, le nécromancien et les morts-vivants (18/12)

Envie d'un ami : des morts-vivants qui reprennent les joueurs décédés. Réglages : `NECRO` (moteur.js) ; fonctions `enterrer`, `necroApres`, `nuitNecromancien`, `releverMort`, `mvAuMarcheSolo` ; ligue : `marcheCommun` et `depouiller` (ligue.js) ; écran : `blocCimetiere` (jeu.js, onglet Ligue → Classement).

## Règles
- **Le Cimetière** (`S.cimetiere`) : à chaque décès (pas les joueurs de passage, prêtés, mercenaires, ni le joueur mythique), la fiche complète du joueur, son club, la date et une **épitaphe** (10 tournures, 7 au féminin). Écran : jauge, dernière nouvelle du nécromancien, portraits en gris, noms barrés, épitaphes ; « revenu d'entre les morts » pour ceux qui se sont relevés.
- **Le nécromancien** : `NECRO.nom` = « Vorgath l'Exhumeur », personnage de la ligue (aucun lien écrit avec quoi que ce soit d'autre). Il cherche des **reliques** :
  - une à chaque décès (« a ramassé la dent de X sur la pelouse ») ;
  - après un match très violent (au moins 4 joueurs sur civière, les deux camps), une fois sur trois environ (`pViolent` .35) ;
  - une trouvaille au fil de la saison, 5 % par journée (`pTrouve`) ;
  - chaque relique fait une brève (gazette de chaque club, nouvelles de la ligue). Hasard à part : les matchs ne bougent pas.
- **Jauge commune** « Reliques réunies X / 5 » (`NECRO.N`).
- **La Nuit du Nécromancien** : jauge pleine ET au moins un mort au cimetière (sinon il attend) → brève dramatique ; tous les morts du cimetière se relèvent en **morts-vivants** (`releverMort`, qui reprend la règle existante `ressusciter` sans la toucher) :
  race « mortvivant » (base et spécialité « Déjà mort » existantes), portrait générique `img/mv/<poste>_<m|f>.jpg` (même pour une légende, tant que `img/mv/leg` et `img/mv/amis` n'existent pas), même poste, force +6, vitesse −6, robustesse cachée +12, fatigue à l'entraînement ×1,25, salaire ×0,5.
  Puis la jauge repart à zéro. Un mort-vivant qui remeurt reste au cimetière, sans relique.
- **Au mercato suivant** (`S.mvAttente`, 4 mercatos au plus, ensuite ils retournent sous terre) :
  - ligue : aux enchères du marché commun (une copie par mercato, mise minimale habituelle) ; **leur ancien club paie 30 % de moins** s'il gagne (`NECRO.rabais`) ; vendu, il ne revient plus ;
  - solo : au marché, libre (notes exactes), prix ×0,7, encore −30 % pour l'ancien club.
- La résurrection en squelette existante (autre mécanisme) n'est pas touchée ; aucun texte du nécromancien ne la mentionne (vérifié par le test).

## Test
`node multijoueur/test_necro.js` : cimetière et épitaphes, une relique par décès, relique des matchs violents (~1 sur 3), pas de nuit sans morts, la Nuit (jauge remise à zéro, brève), morts-vivants (race, portrait existant, notes, salaire, fatigue), marché solo avec rabais, ligue (enchères, rabais de l'ancien club, plus jamais au marché une fois vendu, nouvelles), aucun mot sur Krom, sauvegarde. Capture de l'écran vérifiée.
