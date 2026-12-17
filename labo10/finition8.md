# Labo 10/10 — tour 8 : finition et petits effets

Tout est dans `effets.js` (nouveau, chargé après `jeu.js`, ajouté au service worker, VERSION wb-15) et en fin de `style.css`. Aucun changement dans `jeu.js`, aucune règle ni sauvegarde touchée, onglet Match intact.

## Effets (où les voir)
1. **Coup de tampon sur la une** : « Victoire / Défaite / Match nul » à l'encre claque sur le score (Gazette → La une), une fois par numéro.
2. **Confettis de papier journal** (bandes imprimées, mots « GOURDIN », « HOURRA »…) à la première lecture d'une une gagnée.
3. **Carte qui s'imprime** à l'ouverture d'une fiche, puis **s'incline sous le doigt** avec un reflet (fiche joueur).
4. **Imprimante du club** : à l'arrivée d'une recrue, sa carte sort d'une fente en haut de l'écran (2 s, touchable pour fermer) ; sa ligne brille d'or.
5. **Rebond du bouton touché** (retour tactile qui survit au nouvel affichage) ; **l'icône de l'onglet choisi saute** dans la barre du bas.
6. **Rubans d'onglets qui dépassent** (Gazette : La une, Pourquoi ?, Feuilletons…) : fondu sur le bord + l'onglet choisi vient dans le champ.
7. **Interrupteur « Animations : Vivantes / Réduites »** dans Réglages (écran titre et Club → Options). « Réduites » coupe aussi toutes les animations existantes du jeu (CSS + `matchMedia` du jeu).

Tout respecte `prefers-reduced-motion`, ne bloque aucun geste (pointer-events: none), transform/opacity seulement, rien en boucle.

## Malléabilité
- Sonde de largeur : 0 élément trop large à 390, 430, 768, 1280, texte « Très grand ».
- **Téléphone en paysage (844×390)** : la barre du bas + « Jouer » + pager de la gazette mangeaient 40 % de l'écran → ramassés (même mise en page).

## Tests
test_solo.py --strict --themes stade,fer : tout est bon. Captures : /home/claude/captures_t8 (avant_*, apres_*).

## Reste
Petit chevauchement possible du tampon avec un score très long ; compteur de score qui roule au coup de sifflet (déjà un effet de pulsation dans le direct).
