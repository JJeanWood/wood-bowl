# Étape 8 — Krom à six pièces, le coup de pouce aux derniers, l'ordinateur moins dur contre le bas, le terrain doublé (18/12, décisions de Juju)

## Krom : six pièces (moteur.js : `RELIQUES`, `attribuerRelique`, `completerIntersaison`, `migrerKrom`)
- Les pièces : **Casque, Buste, Bras gauche, Bras droit, Jambe gauche, Jambe droite** (les « Jambes » d'avant deviennent la Jambe gauche dans les sauvegardes). Effets des nouvelles : Jambe gauche +1 % en attaque et en défense à domicile, Jambe droite +1 % à l'extérieur.
- **À la fin de chaque saison** : le premier de la saison régulière reçoit une pièce (le Casque d'abord), le **vainqueur de la Coupe du Gourdin en reçoit deux, tirées au hasard** parmi celles qui restent (vainqueur hors ligue : le deuxième de la saison). Fin de saison 1 : 3 pièces en jeu ; fin de saison 2 : **les 6**. On les vole toujours en battant le détenteur.
- Quand un club réunit les **six**, Krom se présente à sa porte (texte : « les deux Bras et les deux Jambes ») et les morts-vivants arrivent (étape 1) : au plus tôt pendant la saison 3. Après un réveil, la distribution recommence au Casque.
- Si la mise à jour passe **pendant l'intersaison**, après une remise à l'ancienne (le Casque seul) : `completerIntersaison` remet les deux pièces du vainqueur de la coupe et pose les adjoints, une seule fois (appelée par `migrerLabo` et par le serveur à chaque étape).
- Vraie ligue (test de bascule, fichier du 17/12) : fin de saison 1 → Casque aux pigeons fringants, Buste et Bras gauche aux Guiboles (vainqueurs de la coupe).
- Toujours aucune image de Krom avant son réveil ; la vitrine ne montre que les pièces en jeu.

## Le coup de pouce aux derniers (`poserAdjoints`, `adjointActif`, `RATTRAPAGE_K.prog` = 2)
Recommandation 2 de `labo10/analyse_saison1.md` : les **amis de la seconde moitié du classement final** progressent **deux fois plus vite** à l'entraînement pendant toute la saison suivante (plafonds inchangés). Raconté : « Un entraîneur adjoint vient prêter main-forte à … » (brève de la ligue + ligne de la gazette du club). Ligue seulement. L'aperçu de l'entraînement en tient compte.

## L'ordinateur moins dur contre le bas (`retardIA`)
Recommandation 2b : l'ordinateur « fair-play » ne se renforce plus que d'après ses matchs contre les amis de la **1re moitié** du classement : les derniers qui le battent ne le rendent plus plus fort.

## Le terrain doublé (`TERRAIN_K`)
1 / 1,12 / 1,24 / 1,36 / 1,48 / 1,60 (avant 1 / 1,06 / 1,12 / 1,2 / 1,28 / 1,36) : ≈ +0,8 point de note par titulaire et par saison au niveau 2. L'écran du club (étape 5) affiche son apport automatiquement.

## Tests
`node multijoueur/test_etape8.js` (six pièces, remise fin S1 et S2, réveil à six, reprise au Casque, coupe gagnée hors ligue, migration des Jambes, MAJ pendant l'intersaison, adjoints et progression ×2, ordinateur, terrain, saison complète). `test_bascule` adapté (3 pièces à la fin de la saison 1). Toute la suite.
