# Étape 5 — Le stage de cohésion en duo ou en trio (18/12)

Réglages : `COHESION` (moteur.js) ; fonctions `cohesionRefus`, `stageCohesion` ; écran : bloc repliable « Stage de cohésion » sous l'onglet Équipe du vestiaire (`blocCohesion`, jeu.js).

## Règles
- On choisit **2 ou 3 joueurs** de son club (portraits à toucher), on paie **12 po à deux, 18 po à trois**.
- Ils **manquent l'entraînement de la semaine** (pas le match) : pas de progrès cette semaine-là, un peu de forme en plus (+8).
- **Effets** (sur les notions existantes) : leur camaraderie cachée monte (+4 à +8 chacun), celle de tout le reste du vestiaire de +1 ; les brouilles entre eux s'effacent et deux d'entre eux deviennent **« Inséparables »** (lien d'amitié existant : +1,5 % alignés ensemble). La camaraderie moyenne des titulaires remontant, ça peut **dégeler un « Vestiaire glacial »** (vérifié dans le test).
- **Une fois sur six, ça tourne mal** : deux d'entre eux reviennent **brouillés** (lien « Brouille » existant, −2,5 % alignés ensemble, qui passe tout seul en quelques matchs) et perdent un peu de camaraderie.
- **Un stage tous les 3 matchs** (par club). Ni joueur de passage, ni prêté, ni joueur déjà en stage.
- Brève drôle dans la gazette (5 tournures si tout va bien, 4 si ça tourne mal, 6 lieux). Hasard à part (les matchs ne changent pas). Accords : « Elles » si ce ne sont que des joueuses.
- **Ligue** : geste `cohesion` {ids} (`appliquerAction` ; l'écran passe par `LigueSolo.geste`).

## Test
`node multijoueur/test_cohesion.js` : refus à un joueur, prix, camaraderie (stagiaires et reste du vestiaire), lien, période de 3 matchs, entraînement manqué mais pas le match, « ça tourne mal » ≈ 1 sur 6 (mesuré sur 300 stages : ~19 %), vestiaire glacial dégelé, geste de ligue, sauvegarde. Capture de l'écran vérifiée en largeur mobile.
