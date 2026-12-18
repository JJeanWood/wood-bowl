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

# Étape 6 du 18/12 (refonte demandée par Juju, d'après sa capture) — un plateau « juicy »

Ce qui n'allait pas : on ne comprenait pas qu'il fallait prendre les disques en bas pour les poser en haut ; les disques ne montraient que leur nom ; en glissant, seul le MOT bougeait (fantôme transparent du texte).

## Ce qui change (jeu.js : `plateauStrat`, `disqueHTML`, `embDisque`, `deposerDisque`, `cibleDisque`, `ciblesValides`, `etincelles`, `majMain` ; style.css en fin de fichier)
- **Chaque disque EST son emblème** : l'image `img/embl/<id>.webp` remplit tout le disque, sans texte dessus ; le nom en petit dessous ; seul le **contour** a la couleur du sommet (Verrou = contour gris du Mur, Catapulte = contour jaune de l'Aérien ; jokers : contour gris foncé). Les six plans de base ont maintenant leur image (`EMBL_IMG` : sol, contre, pressing, aerien, mur, equilibre) ; un plan sans image garde son emblème dessiné (SVG) et prendra l'image dès qu'elle est ajoutée à `EMBL_IMG`. La roue (pentagone) montre aussi les emblèmes des plans de base.
- **Tous les disques sous les yeux, rangés par sommet** : une bande par couleur (« VERT · JEU AU SOL » : le plan de base puis ses signatures, puis les verrouillées grisées avec leur condition), et les jokers à part (« JOKERS (HORS DE LA ROUE) »).
- **On dépose** un disque dans un réceptacle (coup d'envoi ; à la pause : si on mène / à égalité / si on est mené) **ou sur la roue** : poser la Catapulte sur le rond jaune la range dans ce rond (le rond prend son emblème) et la choisit pour le coup d'envoi. Un rond d'une autre couleur refuse le disque.
- **Glisser = le disque entier sous le doigt** : clone opaque, agrandi ×1,15, ombre portée, il penche selon la vitesse (jusqu'à ±14°). Les réceptacles et le rond valide s'allument (vert) ; celui qu'on survole « aspire » (zoom, halo doré, micro-vibration). Lâché sur une cible : le disque y glisse, s'enclenche (rebond, « clac » de son.js, vibration courte si « Vibrations », étincelles dorées si « Animations ») ; lâché ailleurs : il revient en glissant à sa place.
- **Toucher-toucher** : toucher un disque le met « en main » (il se soulève, ses cibles s'allument, consigne « Catapulte en main : touchez un réceptacle, ou le rond de sa couleur sur la roue ») ; toucher ensuite un réceptacle ou le rond. Ou l'inverse : toucher un réceptacle, puis un disque. Consigne courte permanente : « Glissez un disque sur la roue ou sur un réceptacle (ou touchez un disque, puis sa place). »
- Survol, toucher ou glisser : victimes en vert, bourreaux en rouge (disques et roue) et la ligne « Pressing bat jaune et gris · craint bleu et vert ».
- Fluide : transform/opacity seulement, pointer events ; « Animations : Réduites » ou l'appareil en mouvement réduit = pas d'étincelles ni de glissé de retour ; « Vibrations : Non » respecté.
- Corrigé au passage : deux fonctions du glisser portaient le même nom que celles de la composition d'équipe (`cibleSous`, `deposer`) ; renommées.

## Vérifications
`python3 multijoueur/test_plateau.py` (390 × 844, tactile) : disque = image pleine sans texte, 6 bandes ; fantôme = disque entier opaque à ×1,15, 4 réceptacles allumés ; glisser sur « si on est mené » ; toucher réceptacle puis disque ; vider ; survol (victimes, bourreaux, roue) ; **glisser sur le rond de la roue** (plan choisi et rangé) ; **toucher un disque puis un réceptacle** ; **toucher un disque puis son rond** ; **lâché ailleurs** (rien ne change, le disque revient, plus de fantôme). Captures : `labo10/plateau2_ecran.png`, `labo10/plateau2_glisser.png`, `labo10/plateau2_roue.png`.
