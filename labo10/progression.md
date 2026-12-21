# Progression, plafonds et cadres (18/12 — décision de Juju : « monter plus haut, pas plus lentement »)

## Historique en bref
- **Avant le 17/12** : gain d'une séance = (plafond − note) / 4, de 1 à 5, plus des +1 qui s'ajoutaient (humain, jeune, parrain, vedette…). Des +5 à +8 d'un coup, un cadre et plus dès la saison 1, puis plus rien : les joueurs touchaient leur plafond en une saison (marge moyenne d'un joueur neuf : 13).
- **17/12 (proposition `PROG_K`)** : vitesse ralentie (gains +1/+2), plafonds inchangés. **Rejetée en partie par Juju** : la progression ne doit pas être lente ; le vrai problème, c'est qu'on ne peut pas monter plus haut et que les cadres sont mal réglés.
- **18/12 (ce réglage)** : vitesse revenue près de l'ancienne, plafonds bien plus hauts mais bornés à 95, cadres décalés de dizaine en dizaine.

## Les règles finales
### 1. Les cadres (`carriere.js`, `CADRES`)
| Cadre | Avant | Maintenant |
|---|---|---|
| Bois | moins de 48 | moins de 50 |
| Fer | 48 | **50** |
| Bronze | 56 | **60** |
| Argent | 64 | **70** |
| Or | 72 | **80** |
| Mythril | 80 | **90 et plus** (rarissime) |

Ce qui suit les cadres : prix du marché selon le cadre réel (`COEF_CADRE` recalé : bois ,85 · fer ,88 · bronze ,95 · argent 1,2 · or 1,6 · mythril 2 ; à notes égales, le prix moyen du marché bouge de −2 %) ; faux cadres du chineur (calculés sur les notes estimées, donc sur la nouvelle échelle) ; pépite garantie du marché de ligue (une pépite a le cadre or : 80, parfois 85 ; jamais mythril) ; lexique, aide « Cadres », légende des cadres de l'aide.

### 2. Les plafonds (`moteur.js`, `CAP_K`)
- **Plafond absolu : 95** pour toute note d'un joueur normal (`CAP_K.max`). Légendes, Krom et mythiques à part (99). Une note déjà au-dessus de 95 (vieux joueurs de la vraie ligue) n'est pas retouchée : elle ne monte plus.
- **Marge de départ selon le potentiel** (tirée à la création, `CAP_K.tiers`) : 20 % plafonnent tôt (+16 à +24), 45 % normaux (+30 à +40), 25 % prometteurs (+38 à +48), 10 % pépites (+46 à +56) ; jeune +6, vedette +8.
- **Selon l'âge** (`CAP_K.age`) : jusqu'à 25 ans ×1, 26-27 ans ×0,85, 28-29 ans ×0,6, 30 ans et plus ×0,4.
- **Selon la hauteur déjà atteinte** : × (100 − note) / 70, au moins ×0,5 (une note de 85 n'a plus que la moitié de la marge d'une note de 50).
- Résultat : marge moyenne d'un joueur neuf ≈ 25 (avant 13) ; étoiles de potentiel recalées (`CAP_K.etoiles` 11/18/24/30) : 4 % / 19 % / 24 % / 31 % / 23 % de 1 à 5 étoiles (avant 5/17/25/29/25) ; dans le prix, la marge compte pour marge/6 (avant /3 : même valeur moyenne).
- Les jeunes (22 ans et moins) gagnent toujours 0 à 2 de plafond par note chaque été ; le déclin avec l'âge est inchangé.
- Autres sources de plafond remises à l'échelle : essais du village (8-12 / 15-20 / 23-29 / 32-40), loterie des jeunes (20 à 45), stages et déclics bornés à 95.

### 3. La vitesse (`moteur.js`, `PROG_K`, interrupteur `PROG_K.on` gardé)
- Gain attendu d'une séance : `1,6 × staff/terrain × min(1, reste/20) × bonus` (bonus multipliés comme le 17/12 : humain, vedette, jeune, parrain, mentor, philosophie, loi, âge).
- **Rendements décroissants** : près du plafond (les 20 derniers points ralentissent) ET en haut de l'échelle (`PROG_K.haut` : une note de 85 et plus progresse ×0,8, de 90 et plus ×0,6).
- Gain réel arrondi au hasard, au plus +4 : **+1 58 %, +2 37 %, +3 5 %, +4 < 1 %** en ligue ; jamais +8.
- Solo : saisons de 10 journées, coefficient `PROG_K.solo` 1,6.
- Le conseil d'entraînement vise la note qui fait le plus monter la NOTE AU POSTE par séance (poids × vitesse attendue), et l'aperçu (« +1 à +2 ») suit le vrai calcul.

### 4. Les joueurs d'avant (migration douce, `releverPlafonds`, une seule fois par joueur, marque `p.capV2`)
- Chaque plafond monte de **+28 (22 ans et moins), +22 (23-25), +16 (26-27), +8 (28-29), +3 (30 et plus)**, avec la même réduction en hauteur, sans jamais dépasser 95 ; un plafond au-dessus de 95 redescend à 95 (ou à la note actuelle si elle est plus haute). **Aucune note ne bouge.** L'estimation du potentiel (étoiles « estimées ») suit.
- Appliquée dans `migrer()` (solo) et par le serveur à la première étape de la ligue avec le nouveau code (à côté de `remonterLegendes`). Vérifiée par `test_bascule` (tous les joueurs normaux relevés, plafonds ≤ 95) et `test_cadres`.
- **Annonce** : dans une partie ou une ligue déjà commencée, la première gazette après la mise à jour publie la brève (une seule fois, solo et ligue, amical compris) et l'écran d'intersaison l'affiche : « Nouvelle échelle des cadres : la Guilde des Encadreurs, lassée de voir du mythril jusque dans les vestiaires, décale tout d'une dizaine (fer dès 50, bronze 60, argent 70, or 80, mythril 90 et plus) ; vos joueurs n'ont pas baissé, c'est le plafond qui a pris de la hauteur, et eux avec. »

## Mesures (`node labo10/mesure_cadres.js . 6 <fichier de ligue>`, cohorte = joueurs de 24 ans et moins au départ)
Fichiers : `mesure_cadres_avant.txt` (code d'avant le 17/12), `mesure_cadres_proposition17.txt` (proposition du 17/12), `mesure_cadres_apres.txt` (ce réglage).
Pour comparer à notes égales, les cadres sont comptés sur la NOUVELLE échelle dans les trois colonnes.

### Ligue de 8 clubs (6 amis au pilote automatique en entraînement conseillé + 2 ordinateur), 3 ligues × 4 saisons
| Note au poste de la cohorte (gain dans la saison) | Avant le 17/12 | Proposition du 17/12 | **18/12** |
|---|---|---|---|
| Saison 1 | +13,3 | +9,1 | **+10,7** |
| Saison 2 | +2,9 | +4,0 | **+5,8** |
| Saison 3 | +0,5 | +1,7 | **+3,7** |
| Saison 4 | −0,7 | +0,5 | **+2,1** |
| Total sur 4 saisons | +16,0 | +15,3 | **+22,3** |
| Marge restante au poste / moyenne, fin saison 4 | 0,0 / 0,1 | 0,5 / 1,4 | **3,2 / 5,4** |
| Gains par séance | +5 à +8 : 21 % | +1 63 %, +2 34 % | **+1 58 %, +2 37 %, +3 5 %** |

| Cadres de tout l'effectif des amis (nouvelle échelle) | Bois | Fer | Bronze | Argent | Or | Mythril |
|---|---|---|---|---|---|---|
| Début (draft) | 24 % | 47 % | 26 % | 4 % | 0 | 0 |
| Fin saison 1 | 3 % | 21 % | 52 % | 25 % | 0 | 0 |
| Fin saison 2 | 2 % | 9 % | 39 % | 45 % | 6 % | 0 |
| Fin saison 3 | 2 % | 8 % | 32 % | 41 % | 17 % | 0 |
| Fin saison 4 | 2 % | 5 % | 30 % | 35 % | 27 % | **1 %** |
Note la plus haute en 4 saisons : 91 ; aucune note de joueur normal au-dessus de 95.
(Avant le 17/12, sur la même échelle : or 7 % dès la saison 1, 13 % en saison 2, puis plus rien ne bouge ; mythril 0,5 %.)

### Solo (6 parties × 4 saisons, club humain en entraînement conseillé)
| Cohorte | Avant le 17/12 | Proposition du 17/12 | **18/12** |
|---|---|---|---|
| Saison 1 / 2 / 3 / 4 | +6,6 / +2,3 / +1,1 / −1,3 | +3,9 / +1,8 / +1,5 / −0,2 | **+6,8 / +4,6 / +3,3 / +1,4** |
| Marge restante au poste fin saison 4 | 0,4 | 1,3 | **3,6** |
Le solo reste plus lent que la ligue (10 journées, division 4, club vieillissant) mais progresse maintenant sur 4 saisons.

### La vraie ligue « HEIN?! » (fichier du 17/12, J13 sur 14) : bascule puis 3 saisons
| | Bois | Fer | Bronze | Argent | Or | Mythril | Note moyenne (max) |
|---|---|---|---|---|---|---|---|
| Avant bascule, ANCIENNE échelle | 0 | 0 | 16 % | 35 % | 25 % | **25 %** | |
| Après bascule, nouvelle échelle | 0 | 6 % | 35 % | 35 % | 25 % | **0** | 71,8 (86) |
| Fin saison 1 | 0 | 4 % | 31 % | 42 % | 23 % | 0 | 72,7 (87) |
| Fin saison 2 | 2 % | 2 % | 16 % | 36 % | 42 % | 2 % | 76,4 (90) |
| Fin saison 3 | 2 % | 4 % | 8 % | 33 % | 47 % | 6 % | 78,2 (92) |
| Fin saison 4 | 2 % | 2 % | 7 % | 30 % | 55 % | 4,5 % | 78,8 (92) |
Joueurs de 24 ans et moins de la vraie ligue : +2,0 à la fin de la saison 1, puis +5,0, +3,1, +0,8 (avec l'ancien code : +4,5 la saison 2, puis plus rien). Leur note principale est souvent déjà à 95-99 : ils progressent surtout par leurs notes secondaires. Marge moyenne après bascule : 8,7 → 18,6.

### Changements de cadre au passage (vraie ligue, mêmes notes, nouvelle échelle) — à annoncer : « nouvelle échelle des cadres »
| Club | Changent | Détail |
|---|---|---|
| Les Guiboles | 6 sur 7 | 6 Mythril → Or (+ 3 légendes, cadre doré inchangé) |
| Les pigeons fringants | 6 sur 8 | 1 Mythril → Or, 5 Or → Argent |
| Les Chiens d'la Casse | 7 sur 9 | 5 Argent → Bronze, 2 Or → Argent |
| Chaos Gringos | 6 sur 7 | 3 Argent → Bronze, 2 Bronze → Fer, 1 Mythril → Or |
| Les Érudits de Vifs-Poings | 6 sur 9 | 2 Mythril → Or, 2 Or → Argent, 2 Argent → Bronze |
| Les Tataneurs | 8 sur 9 | 2 Mythril → Or, 3 Or → Argent, 2 Argent → Bronze, 1 Bronze → Fer |
| Groslard (ordinateur) | 5 sur 7 | |
| Sylvebrune (ordinateur) | 3 sur 7 | |
| **Total** | **47 sur 63** (39 chez les amis) | plus aucun mythril au passage (il y en avait 12) |
Chiffres à la J13 : ils bougeront un peu d'ici l'intersaison.

## À surveiller
- La forme reste « en pente » : la saison 1 va plus vite que la saison 2 (la note principale touche 95 plus vite que les autres), mais il reste des progrès en saisons 3 et 4.
- Mythril après 4 saisons : environ 1 % en ligue neuve (cible 2-5 %), 5 % dans la vraie ligue (des joueurs déjà forts). Pour plus de mythril : `PROG_K.haut` plus doux (par ex. [[85,.85],[90,.7]]).
- Pépite garantie du marché de ligue désormais à 80 (cadre or) au lieu de 72 : plus forte en début de ligue neuve.
- Outils : `PK='{"base":1.8}' CK='{"max":95}' node labo10/mesure_cadres.js . 6 fichier.json` pour essayer d'autres réglages sans toucher au code ; `AGE=27` pour une cohorte plus large.

## Étape 0 de la MAJ inter saison 1-2 (18/12, Juju : « assouplis un peu et vise 3 % » de mythril)
Constat : avec le réglage du 18/12, ~1 % de mythril (note au poste ≥ 90) après 4 saisons d'une ligue neuve. Adoucir seulement `PROG_K.haut` ne change presque rien
(essais : haut .9/.75, .95/.85, 1/.9 → 0,4 à 0,8 %) : ce qui bloque, c'est le ralentissement près du plafond (`PROG_K.ref` = 20 derniers points) et la marge des meilleurs potentiels.

**Réglage retenu** (`moteur.js`) :
- `PROG_K.ref` 20 → **9** : seuls les 9 derniers points avant le plafond ralentissent (avant : les 20 derniers) ;
- `PROG_K.haut` [[85, ,8], [90, ,6]] → **[[90, ,85]]** : plus de frein à 85, un frein léger à 90 ;
- `CAP_K.tiers` : prometteurs [38, 48] → **[40, 50]**, pépites [46, 56] → **[50, 60]** (les autres inchangés).
- Rien d'autre ne bouge : plafond absolu 95, cadres 50/60/70/80/90, gains au plus +4, `PROG_K.on`.

Essais (ligue de 8 clubs, mythril en fin de saison 4, 6 à 8 ligues par essai ; le bruit d'un essai à l'autre est d'environ ±1 point) :
| Essai | Mythril S4 |
|---|---|
| réglage du 18/12 | 1,0 % |
| haut adouci seul | 0,4 – 0,8 % |
| tiers relevés seuls, ou + `tete`/`teteMin` | 0,3 – 0,8 % |
| ref 12 | 2,5 % |
| ref 10 + haut adouci | 2,1 – 2,4 % |
| ref 10 + tiers relevés + haut [90, ,85] | 2,8 % |
| ref 8 (idem) | 5,9 % (trop) |
| **ref 9 + tiers relevés + haut [90, ,85] (retenu)** | **3,1 %** (24 parties, `mesure_cadres_mythril3.txt`) |

Mesure finale (`node labo10/mesure_cadres.js . 24 <fichier de ligue>` → `labo10/mesure_cadres_mythril3.txt`) :
| Ligue de 8 clubs (12 ligues × 4 saisons) | Bois | Fer | Bronze | Argent | Or | Mythril | Note max |
|---|---|---|---|---|---|---|---|
| Fin saison 1 | 1,4 % | 16,2 % | 48,9 % | 30,7 % | 2,8 % | **0** | 86 |
| Fin saison 2 | 0,3 % | 5,1 % | 27,3 % | 50,7 % | 16,5 % | 0,1 % | 91 |
| Fin saison 3 | 1,3 % | 5,3 % | 20,1 % | 43,8 % | 28,1 % | 1,5 % | 94 |
| Fin saison 4 | 2,2 % | 5,3 % | 18,4 % | 37,8 % | 33,2 % | **3,1 %** | 94 |
- Presque personne après une saison (0 mythril, 2,8 % d'or) ; aucune note de joueur normal au-dessus de 95.
- Gains par séance (ligue) : +1 41 %, +2 50 %, +3 7 %, +4 1 % (avant : +1 58 %, +2 37 %, +3 5 %). La cohorte de départ gagne +11,5 en saison 1 (avant +10,7) et +21,1 en 4 saisons (avant +22,3 en 4 saisons avec plus de marge restante : la marge au poste restante tombe à 1,2 en fin de saison 4, contre 3,2).
- Solo (24 parties) : cohorte +6,8 / +4,9 / +2,6 / +0,0 par saison ; or 7,6 % en fin de saison 4, pas de mythril (le solo reste plus lent : 10 journées, division 4).
- La vraie ligue « HEIN?! » (bascule puis 3 saisons) : mythril 0 → 4 % (saison 2) → 12 % (saisons 3-4), note max 93 : c'est une ligue déjà avancée (25 % de mythril sur l'ancienne échelle avant la bascule), ses meilleurs joueurs retrouvent le haut de l'échelle en 2 à 3 saisons.
