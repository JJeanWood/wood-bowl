# Étape 8 — Krom à six pièces, le coup de pouce aux derniers, l'ordinateur moins dur contre le bas, le terrain doublé (18/12, décisions de Juju)

## Krom : six pièces (moteur.js : `RELIQUES`, `attribuerRelique`, `completerIntersaison`, `migrerKrom`)
- Les pièces : **Casque, Buste, Bras gauche, Bras droit, Jambe gauche, Jambe droite** (les « Jambes » d'avant deviennent la Jambe gauche dans les sauvegardes). Effets des nouvelles : Jambe gauche +1 % en attaque et en défense à domicile, Jambe droite +1 % à l'extérieur.
- **Une pièce par titre** (règle de Juju, corrigée le 18/12) : à la fin de chaque saison, le premier de la saison régulière (le Casque s'il est libre), le vainqueur de la Coupe du Gourdin et le champion de la Semaine du Gourdin (playoffs) reçoivent chacun une pièce, tirée au hasard parmi celles qui restent (`titresSaison`, `donnerPieceTitre`). Un club qui gagne plusieurs titres reçoit une pièce par titre ; un titre sans détenteur dans la ligue (coupe gagnée par un invité, pas de playoffs) ne donne rien. Fin de saison 1 : 3 pièces en jeu ; fin de saison 2 : les 6. On les vole toujours en battant le détenteur.
- Chaque pièce est annoncée par une brève mystérieuse selon le titre (« La Coupe du Gourdin des Guiboles pèse plus lourd que prévu : au fond, enveloppé dans un vieux drap, le Bras gauche de Krom… », « …a trouvé le Buste de Krom au milieu des confettis. Les confettis, eux, ont noirci. »).
- Le champion des playoffs reste connu après l'intersaison (`S.champPO`, posé par `attribuerRelique` et `nouvelleSaison`).
- Quand un club réunit les **six**, Krom se présente à sa porte (texte : « les deux Bras et les deux Jambes ») et les morts-vivants arrivent (étape 1) : au plus tôt pendant la saison 3. Après un réveil, la distribution recommence au Casque.
- **La vraie ligue finira sa saison 1 avec l'appli actuelle**, qui ne donne que le Casque. Au passage de la mise à jour pendant l'intersaison, `completerIntersaison` (appelée par le serveur à chaque étape et par `migrerLabo`) donne la pièce du vainqueur de la coupe et celle du champion des playoffs, et pose les adjoints, une seule fois.
- Vérifié dans `test_bascule` sur le vrai fichier (J13) : fin de saison + Semaine du Gourdin jouées avec le code de `main`, puis bascule → Casque aux pigeons fringants (premiers), Bras gauche aux Guiboles (Coupe du Gourdin), Buste aux pigeons fringants (champions des playoffs dans ce tirage), et adjoints posés pour la saison 2.
- Toujours aucune image de Krom avant son réveil ; la vitrine ne montre que les pièces en jeu.

## Le coup de pouce aux derniers (`poserAdjoints`, `adjointActif`, `RATTRAPAGE_K.prog` = 2)
Recommandation 2 de `labo10/analyse_saison1.md` : les **amis de la seconde moitié du classement final** progressent **deux fois plus vite** à l'entraînement pendant toute la saison suivante (plafonds inchangés). Raconté : « Un entraîneur adjoint vient prêter main-forte à … » (brève de la ligue + ligne de la gazette du club). Ligue seulement. L'aperçu de l'entraînement en tient compte.

## L'ordinateur moins dur contre le bas (`retardIA`)
Recommandation 2b : l'ordinateur « fair-play » ne se renforce plus que d'après ses matchs contre les amis de la **1re moitié** du classement : les derniers qui le battent ne le rendent plus plus fort.

## Le terrain doublé (`TERRAIN_K`)
1 / 1,12 / 1,24 / 1,36 / 1,48 / 1,60 (avant 1 / 1,06 / 1,12 / 1,2 / 1,28 / 1,36) : ≈ +0,8 point de note par titulaire et par saison au niveau 2. L'écran du club (étape 5) affiche son apport automatiquement.

## Tests
`node multijoueur/test_etape8.js` (six pièces, une par titre fin S1 et S2, plusieurs titres = plusieurs pièces, réveil à six, reprise au Casque, coupe gagnée hors ligue, migration des Jambes, MAJ pendant l'intersaison, adjoints et progression ×2, ordinateur, terrain, saison complète). `test_bascule` : fin de saison avec le code de `main` puis bascule (une pièce par titre). Toute la suite.
