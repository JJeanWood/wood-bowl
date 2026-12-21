# Labo 10/10 — chantier INTERFACE (nuit du 16 au 17 décembre 2026)

Axes visés : Clarté des règles (4), Ergonomie (6), Solo (7), Visuel côté interface (8).
Fichiers touchés : `jeu.js`, `style.css`, `ligue-ui.js` (2 lignes, même mise en place en ligue), `multijoueur/test_ecrans.py` (1 clic ajouté, voir plus bas).
Le moteur n'est pas touché : **toutes les règles restent actives**, seul l'affichage change. Aucun résultat de match ne bouge.

## Mesures avant / après (portable 390 × 844, mêmes graines)
Outils : `/home/claude/outils_interface/mesure.py`, `capt.py`, `saison1.py` (Playwright).

| Mesure | Avant | Après |
|---|---|---|
| Notions visibles, saison 1 découverte, avant le 1er match | 25 | 14 (12 de base + sponsor + onglet Rivaux) |
| … après la 3e journée | 25 | 20 |
| … après la 6e journée | 24 | 23 (tout est dévoilé) |
| Chiffres par joueur, liste d'équipe | 7 (note, FOR, VIT, ADR, SPÉ, forme, âge) | 2 + 1 symbole d'état (note, forme, état) |
| Chiffres à l'écran Équipe (J1) | 68 | 28 |
| Chiffres / boutons à l'écran Entraînement (J1, « Conseillé ») | 46 / 71 | 18 / 22 |
| Gestes pour jouer une journée sans souci | 1 | 1 |
| Gestes pour jouer une journée avec « 2 points à régler » | 3 (coach → fenêtre OK → Jouer) | 2 (coach → Jouer), ou le bouton rouge « le coach s'en charge » |
| Saison 1 jouée au doigt (10 journées) | — | 1 à 2 gestes par journée, 11 présentations de Barnabus, 0 erreur |
| Sous-onglets visibles (Vestiaire + Ligue + Club), saison 1 J1 | 10 | 7 (8 à la J3, 10 à la J6) |
| Indicateurs sans aide au toucher (écrans principaux + fiche) | une dizaine (en-têtes, poste, équilibre, pastilles en `title` invisible au doigt) | 0 hors étiquettes déjà nommées (lignes de la caisse, numéros d'étapes) |

Captures : `/home/claude/captures_interface/avant_*.png` et `apres_*.png` (J0 et J5 : match, équipe, entraînement, marché, club, ligue, fiche) ; `mix_j5_match.png` (avec le moteur du chantier moteur : rapport d'éclaireur et bilan du plan) ; `ligue_apres/` (écrans de la ligue, test_ecrans).

## Ce qui a été fait, et pourquoi

### 1. Les règles se dévoilent quand elles deviennent utiles (solo, saison découverte)
Constat : un débutant voyait 25 notions dès le premier écran (traits, bonus d'équipe, quatre notes, âge, stage, ordres avancés, encadrement, stade, légendes…). Les amis se plaignent de « trop de règles ».
- Nouveau registre `NOTIONS` (jeu.js, après `prochainPalier`) qui complète les trois paliers existants (`DEC_PALIERS` : signatures J2, ordres J4, coups bas J6) :
  marché J1 · coupe J2 · bonus d'équipe J3 · quatre notes J3 · encadrement J4 · caractères (traits, savoir-faire de peuple, dons) J5 · stade et public J5 · légendes J6.
- **Déclic** : après chaque match, si une règle encore cachée a pesé (≥ 4 points de chances dans la page « Pourquoi ? » : `etats`, `atouts`, `strat`), elle se dévoile tout de suite et Barnabus commence par « Samedi, la composition a pesé sur le match sans que vous le sachiez. » (`declicsNotions`, appelé dans `lancerJournee`). Sur 12 graines, la composition se dévoile dès la J1 dans 8 cas, les caractères dans 3.
- **Barnabus vous présente…** : une carte courte et drôle, une à la fois, une seule fois (`S.notionsVues`), en haut de l'onglet Match. Les trois anciens paliers ont pris le même habit (textes raccourcis).
- **Tout afficher d'un geste** : « Je connais : tout afficher » sur chaque carte, sur la ligne « Bientôt », et dans les Réglages (⚙). Équivaut au mode expert existant (`S.decouverte=false`).
- Ce qui attend son tour reste accessible si on le cherche : le marché affiche « ouvre après la 1re journée » avec un bouton « Ouvrir le marché tout de suite ».
- Données : `S.notions`, `S.notionsVues` sont facultatives (absentes = rien de spécial) ; une ancienne sauvegarde se charge telle quelle, sans passer par `migrer()`. Hors saison découverte, en ligue et dès la saison 2 : `notionVue()` renvoie toujours vrai.

### 2. Trois repères par joueur
- Liste d'équipe : **Note** (au poste), **Forme**, **État** (un symbole : ● prêt, ▾ fatigué, ! épuisé, 🟨 menacé de suspension, ✚ blessé, ⛔ suspendu, ✈ absent), chacun avec son aide au toucher. Les pastilles « blessé 2 matchs », « 3 jaunes », l'âge passent dans l'état ou la fiche.
- « Notes détaillées » (bouton de l'onglet Équipe, ou Réglages › Listes de joueurs) remet les sept colonnes, sur cet appareil.
- Marché : l'âge n'apparaît plus que pour les 30 ans et plus (c'est un avertissement).
- La DA cartes années 80 n'est pas touchée (portraits, cadres, couleurs).

### 3. Une journée en 1 à 3 gestes
- Sous « Jouer la journée » : le résumé de ce qui est réglé (« Équilibré · normal · 6/6 · entraînement conseillé »). En ligue, la même ligne s'affiche sous l'heure du coup d'envoi.
- « Régler comme le coach » ne passe plus par une fenêtre à fermer : la carte « Cette semaine » écrit « ✓ Réglé par le coach… » et le résumé change.
- Sur les autres sous-onglets, le bouton rouge « ⚠ 2 points à régler » devient « … · le coach s'en charge » (un geste).
- Entraînement en « Conseillé » ou « Tout au repos » : une ligne par joueur (forme + ce qu'il travaille), plus de grille de 5 boutons chiffrés ; « Au cas par cas » garde la grille complète.
- L'onglet Match garde sa mise en page (décision de Juju) ; « Ordres avancés » n'apparaît qu'au palier des ordres en saison découverte.

### 4. Rapport d'éclaireur et bilan du plan (emplacement prévu pour le chantier moteur)
Sous l'affiche du match, deux volets repliés, seulement si le moteur les fournit :
- « 🔭 Rapport d'éclaireur » : `rapportEclaireur(S,moi,adv)` (objet avec `lignes`, `conseil`, `conseilNom`, `fiabilite`, ou texte/liste). Le titre replié donne déjà le conseil et la fiabilité ; un bouton « Jouer pressing » applique le conseil.
- « Votre plan, la semaine dernière » : lu dans `g.pourquoi.plan` de la dernière gazette (`bilanPlan` du moteur : verdict, lignes, conseil), ou `explicationPlan(S,moi)` si elle existe. Privé : seul son propre club.
Vérifié avec le `moteur.js` du chantier moteur (copie dans /tmp/iface_mix) : affichage correct, aucune erreur.

### 5. Aide au toucher
Les pastilles sous les noms utilisaient `title` (invisible au doigt) : elles passent par `aide()` comme le reste. Ajouts : en-têtes Note/Forme/État, symbole d'état, poste dans l'entraînement, équilibre des postes. Sonde : plus aucun indicateur chiffré sans aide sur les écrans principaux et la fiche (hors lignes de la caisse, déjà nommées).

### 6. Navigation
Saison découverte : Encadrement, Coupe, Légendes, le stade et les jauges ferveur/attractivité arrivent à leur journée (7 sous-onglets au lieu de 10 au départ). Rien n'est supprimé.

## Tests
- `python3 multijoueur/test_solo.py . --strict --themes stade,fer` : passe.
- `python3 multijoueur/test_ecrans.py` : passe. Modification du test : avant de choisir « Repos » pour un joueur, il touche « Au cas par cas » (en « Conseillé », la grille n'existe plus : c'est voulu).
- `node multijoueur/test_bascule.js ligue.json` : passe (le moteur n'est pas touché).
- `saison1.py` : une saison découverte complète au doigt, 0 erreur, 0 « Oups ».

## Ce qui reste
- Ligue entre amis en saison découverte (réglage du commissaire) : elle garde son propre dévoilement (`DEC_L`, J0–J4) ; les nouvelles notions (caractères, bonus d'équipe, stade…) n'y sont pas encore échelonnées (il faudrait garder `notionsVues` sur l'appareil, l'état de ligue étant reconstruit à chaque ouverture). La vraie ligue « HEIN?! » en est à la J9 : rien ne change pour elle, sauf les listes à trois repères, l'entraînement compact, le résumé et l'aide.
- La fiche du joueur reste riche (c'est « le détail au toucher »).
- L'onglet Match reste long au tout premier match (carte « Cette semaine » + mission « Votre premier match ») : on n'a pas réorganisé, par décision de Juju.
