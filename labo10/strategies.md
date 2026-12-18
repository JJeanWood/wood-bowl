# Étape 9 — Le nouvel écran des stratégies : des disques à glisser (18/12)

Demande de Juju (17/12) : choisir sa stratégie en faisant glisser des jetons du doigt, avec du son et des vibrations.

## Ce qui change (jeu.js : `plateauStrat`, `disqueHTML`, `surligner`, glisser au doigt ; son.js : `enclenche`, `prise` ; effets.js : réglage « Vibrations » ; style.css)
- Dans l'onglet Match → « Changer de plan » (`planDeJeu`), sous la roue des couleurs (le pentagone qui-bat-qui reste visible, et cliquable), le **plateau** remplace l'éventail des ronds :
  - **quatre emplacements** : le grand rond du **coup d'envoi**, et trois petits pour **la pause** (si on mène, à égalité, si on est mené) — le plan de mi-temps utilise le même composant (les menus déroulants d'avant sont retirés ; un × vide un emplacement de pause) ;
  - **les disques** : jetons ronds à la couleur de leur sommet (vert, bleu, rouge, jaune, gris ; jokers en gris foncé ; signatures avec leur emblème et leur couleur), galons de maîtrise, « nouveau » pour une signature jamais jouée, ★ pour le conseil du stratège ; rangés en « Plans de base », « Vos signatures » ;
  - **les disques verrouillés** : les signatures découvertes mais injouables avec les titulaires du soir, grisées avec leur condition (toucher = la condition en clair).
- **Glisser** (pointer events, marche au doigt et à la souris) : on soulève un disque (petit son « prise », vibration courte), un fantôme suit le doigt, l'emplacement visé s'allume ; on lâche : le disque **s'enclenche** (« clac » de bois synthétisé, vibration, petite onde et rebond sur l'emplacement).
- **Sans glisser** (accessibilité, clavier) : toucher un emplacement le rend actif (cadre doré), toucher un disque le pose dans l'emplacement actif. Les disques sont de vrais boutons.
- **Qui bat qui, en direct** : survoler, toucher ou porter un disque illumine ses **victimes en vert** et ses **bourreaux en rouge**, sur les autres disques ET sur la roue ; une ligne dit « Pressing bat jaune, gris · craint bleu, vert ».
- **Réglages respectés** : le son suit le réglage des bruitages (son.js) ; la vibration suit le nouveau réglage **« Vibrations »** (Oui / Non, dans les Réglages sous « Animations » ; aussi pour les vibrations des buts en direct) et la demande de moins de mouvement de l'appareil ; l'effet visuel suit l'interrupteur « Animations ».
- En ligue (« Mon club »), c'est le même écran : le choix part au serveur avec les ordres, comme avant.

## Vérifications
- `python3 multijoueur/test_plateau.py` (Playwright, 390 × 844, écran tactile) : glisser « Au sol » sur « si on est mené » → `S.choix.mt.mene = 'sol'` ; toucher l'emplacement du coup d'envoi puis le disque « Contre » → plan « contre » ; × → emplacement vidé ; survol de « Pressing » → victimes (Aérien, Mur, Catapulte) et bourreaux (Au sol, Contre, Septième Homme) illuminés, roue comprise ; aucune erreur de page.
- Captures : `labo10/plateau_mobile.png` (le plateau), `labo10/plateau_glisser.png` (un disque porté : la roue et les disques s'illuminent).
- `test_solo.py` (contrastes, deux thèmes) et `test_ecrans.py` passent.
