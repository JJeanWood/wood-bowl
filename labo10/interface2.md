# Labo 10/10, tour 2 — INTERFACE & GAZETTE (nuit du 16 au 17 décembre 2026)

Branche `l10b-interface` (partie de `labo-10`, tour 1 compris). Fichiers touchés : `jeu.js`, `gazette.js`, `gazette2.js`, `ligue-ui.js` (1 ligne), `style.css` (bloc à la fin), `multijoueur/test_ecrans.py` (une vérification ajoutée).
Pas touché : `moteur.js`, `ligue.js`, serveur. **Les matchs ne changent pas** : 8 parties solo × 2 saisons, mêmes scores, points et caisses qu'avant ce tour (`/tmp/t2_scores.js`). `test_non_regression` ne montre que des différences de texte (accords, articles).
Outils : `/home/claude/outils_t2/` (`capt.py` captures 390 × 844 et 1280 × 800 ; `textes.js` + `relire.py` moulinette des textes ; `ligue_dump.js` + `fuites.js` plans dévoilés en ligue). Captures : `/home/claude/captures_t2/` (`avant_*`, `apres_*`, `t2*`).

## Les 8 défauts de l'audit

### 1. Jamais de faux « équipe prête »
Constat : un titulaire blessé perd sa place (moteur) ; à 4/6 ou 5/6, la carte disait « ✓ équipe prête » et « Jouer » partait sans un mot (le moteur complétait en silence avec `onzeDe`).
- Nouvelle alerte dans « Cette semaine » : « Seulement **4 titulaires sur 6** : si vous lancez ainsi, le coach fera entrer **Clotilde, Xulia**. » + bouton **Compléter** (les remplaçants que le moteur choisirait deviennent titulaires). Elle compte comme « chose à régler » : plus de coche verte.
- Sous « Jouer la journée » : « 4/6, le coach complète » (souligné, contraste vérifié).
- Au lancement, ces remplaçants deviennent titulaires (ils auraient joué de toute façon : résultat identique).
- Marche en ligue (la composition part avec les ordres).

### 2. Éclaireur et stratège cohérents
Répartition retenue (à l'affichage, `blocEclaireur`) :
- **Éclaireur (gratuit)** : des **tendances** (composition probable, joueur à surveiller, ce qu'on a vu de leurs derniers matchs, formations permises, réputation de l'entraîneur). Plus de « plan le plus probable » chiffré ni de conseil. Titre replié : « 5 indices · sans stratège, pas de pronostic », et une ligne qui dit ce qu'un stratège apporterait.
- **Stratège** : « ils devraient jouer **contre-attaque** (sa lecture du match / 62 chances sur 100). Pour les contrer : **Jeu au sol** (+8 %) » + bouton « Jouer jeu au sol ». Le conseil **vise le plan le plus probable**, et c'est le même plan que la ligne « Face à leur… » du plan de jeu (la lecture du stratège `S.rapport.tacPrediction` d'abord, sinon la tendance la plus forte).
- Textes alignés : « Sans stratège, leur plan reste flou. » (plan de jeu, affiche).
- **À faire côté moteur** (agent moteur) : dans `rapportEclaireur`, le `conseil` est le plan au meilleur gain moyen, pas celui qui contre le plan le plus probable ; le faire viser `probable` (ou fournir les deux), et séparer dans l'objet les lignes « tendances » des lignes « pronostic » (aujourd'hui je les reconnais à leur début de phrase : « Le plus probable », « Difficile de dire », « Conseil : »).

### 3. La gazette ne nomme plus le plan d'un club ami
Constat mesuré (simulation `test_ligue` complète, 13 566 morceaux de gazette lus par des amis dont l'adversaire est un ami) : **1 106** nommaient le plan de l'adversaire. Après : **0**.
- `analyse` : en ligue, contre un ami, « leur plan » / « un plan tenu secret » (fonction `planCache`). Son propre plan reste nommé (gazette privée).
- Article commun (lu par tous) : plus de « X joue « Le Commando » » pour un club ami ; changements de plan à la mi-temps → « un autre plan, tenu secret » ; moments de signature racontés sans le nom (« Le Chaos de… » → « La folie de… », « le Bélier », « le verrou », « le commando », « le septième homme », « les danseurs »…) ; le ballet ne nomme plus le plan adverse.
- Onglet Match : « Leurs derniers matchs » (plans des 3 derniers matchs, dans la roue) ne s'affiche plus pour un club ami.
- Reste (moins explicite) : dire « votre plan a contré le leur » laisse deviner la couleur d'en face ; je l'ai gardé, c'est l'effet visible voulu par la grille.

### 4. Textes
- Bonus de contre lu dans le moteur (`CONTRE_BONUS`, 8 %) dans l'analyse et « Vos choix ».
- **Relecture automatique des accords au féminin** sur tous les textes de la gazette (`accordsFem`, passe finale, sans hasard) : participe collé au nom (« Kettla la Têtue est évacuée », « Rikika : blessée », « gravement blessée », « Votre joueuse … était cognée »), « qui l'a blessée », « a payé pour ce qu'elle avait fait », et « il / dit-il » quand toutes les personnes nommées sont des joueuses. Phrases mixtes : seules les tournures dont on sait qui elles désignent (« dit-elle », « Quand elle revient », « et la secoue », « On la reverra », « pour la remplacer », « si elle a de la famille »). Bug corrigé au passage : `\b` ne marche pas devant « é » (aucun « évacué », « épuisé »… n'était accordé) et « Mauvais-Œil » devenait « Mauvais-Œelle ».
- Noms de clubs : « chez **les** Tanneurs de Groslard », « Vous recevez **la** Cour de Sylvebrune », « Les Gourdins Fous **vont** chez… », « victoire **des** Gourdins Fous », « **aux** Gourdins Fous » (la règle « à Les » ne marchait pas : `\b` devant « à »), « un Gourdins Fous – Trouvase », et le verbe ne s'accorde plus quand le club n'est pas sujet (« La rivalité entre Groslard et les Gourdins Fous tourne… »).
- Revanche : « Si vous tenez bon et l'emportez » (plus de « gagnez encore » après un nul).
- Râleur qui conteste son propre carton : plus de « le carton de Bertrand la Tuile » répété.
- jeu.js : « À quel point est-elle dangereuse ? », « Elle manquera… » (stage), « Elle vous coûtera… » (rachat).
- Moulinette (20 parties × 3 saisons, 67 000 chaînes, 21 300 distinctes) : contractions fautives 79 → 0 (hors « jusqu'à le déchirer », correct) ; articles en majuscule au milieu d'une phrase 400+ → 0 ; accords douteux près d'un nom de joueuse 293 → une quarantaine, presque tous corrects (« Vous avez blessé Kettla », « a blessé Tordue ») ou à double sens.

### 5. Roue et onglet Match
- « Pressing » (et tout nom de 7 lettres ou plus) se resserre pour tenir dans sa pastille (`textLength`).
- **Tout premier match** (solo, saison 1, journée 1) : contenu allégé, mise en page inchangée : pas de rapport d'éclaireur (rien d'observé), pas de pastilles de nouvelles (taverne), pas de ligne « Bientôt », mission en trois lignes courtes. Hauteur à 390 px : 1 669 → 1 355 px ; mots : 214 → 158.

### 6. Dévoilement des règles en ligue
- Le registre `NOTIONS` marche aussi en ligue entre amis : **première saison, jusqu'à la 6e journée** ; ce qui a été vu est gardé sur l'appareil (`localStorage` `wb-notionsL:<ligue>`), car l'état de ligue est reconstruit à chaque ouverture.
- **Ligue déjà avancée** (7e journée passée, ou saison 2+) : tout est visible. La vraie ligue « HEIN?! » (J9) ne voit aucun changement.
- « Je connais : tout afficher » (sur chaque carte de Barnabus, sur « Bientôt » et dans ⚙) marche en ligue.
- Le marché et l'encadrement restent annoncés par `DEC_L` (réglage du commissaire) : pas de doublon.
- `test_ecrans.py` vérifie qu'une ligue neuve a des notions en attente et que « tout afficher » les lève.

### 7. Gazette : 8 pages au plus
Avant : 11 pages (une, pourquoi, récit 1, récit 2, analyse, notes, feuilletons, coulisses, rubriques, club, ligue).
Après (même contenu) : une · Pourquoi ? (+ l'analyse de l'expert) · le récit (une page, on fait défiler) · feuilletons · coulisses et rubriques · votre club (notes + infirmerie + comptes) · la ligue, et les pages du jour (coupe, carnet noir, palmarès avec la Semaine du Gourdin dedans).
Mesure : 30 numéros (3 saisons) : 6 pages (3), 7 pages (15), 8 pages (12), jamais plus. La une en un écran est intacte ; le sommaire « Dans ce numéro » suit (accroches mises à jour).

### 8. Le défi d'honneur en solo
- Avant un match contre **l'ennemi juré** (ou un club avec qui la rivalité est née), à partir de la 3e journée : une nouvelle « Défi d'honneur » dans l'onglet Match. Enjeu : 🫏 bonnet d'âne (jusqu'au match suivant, au classement et dans la gazette) ou ✍️ éloge public du vainqueur. « Relever » ou « Décliner » (on en parle à la buvette).
- La gazette tranche dans « La tribune des coachs » (rubrique de la ligue) et sur la une (carnet du club). Aucun argent, aucun effet sur le match, aucun tirage du moteur.
- Le bonnet 🫏 s'affiche au classement, en solo comme en ligue (`S.bonnet`, permuté dans `construireSolo`).

## Tests
- `test_solo.py . --strict --themes stade,fer` : OK. `test_ecrans.py` : OK.
- `test_ligue`, `test_tribune`, `test_serveur`, `test_double_chemin`, `test_barnabus`, `test_draft_auto`, `test_bascule.js ligue.json` : OK.
- `test_non_regression` : différences de texte seulement (scores, points, caisses identiques).

## Ce qui reste
- Côté moteur : conseil de `rapportEclaireur` (voir 2) ; l'infirmerie (« blessé, encore 2 matchs ») et quelques phrases du vestiaire sont écrites au masculin dans `moteur.js` : la passe de la gazette les rattrape dans les numéros, pas ailleurs.
- Un numéro de fin de saison avec coupe + carnet noir + palmarès peut encore atteindre 9 pages.
- Tournures composées un peu bancales (« renverse X comme une quille, qui tient debout… ») : gabarits à revoir un jour.
