# Audit ergonomique et visuel de Wood Bowl (18/12)

Audit fait sur une copie figée de la branche `labo-10` (commit `eb9435f`). **Aucune ligne du jeu n'a été modifiée.**
Tout a été vu dans un vrai navigateur, à la taille d'un téléphone (390 × 844), avec un passage en tablette (768).

- Captures : `labo10/ergonomie/captures/` (91 images, dans l'ordre d'un tour de jeu, voir § 1)
- L'écran du match d'aujourd'hui, annoté : `labo10/ergonomie/avant_match_annote.jpg`
- Maquettes de la proposition : `labo10/ergonomie/maquettes/` (`A_match.png` … `G_style.png`, et `maquettes.html` à ouvrir dans un navigateur)

> Petite précision : sur ces captures, les polices sont les vraies (Bowlby One, Barlow Condensed, Alegreya). Sur les captures les plus anciennes du dépôt, c'étaient des polices de remplacement.

---

## En bref (pour Juju)

**Ce qui ne va pas.** L'écran du match ne suit pas l'ordre dans lequel un coach réfléchit. Aujourd'hui, de haut en bas :
messages du jour → plan → consigne → *contre qui on joue* → éclaireur → encore des messages → ordres avancés → vos chances.
La **composition** n'y est même pas (elle est dans l'onglet Équipe). Résultat : pour préparer un match, on monte et on descend trois fois dans une page qui fait **2 à 3,4 hauteurs d'écran**, et on change deux fois d'onglet.

**Ce qu'on propose.** Un principe simple : *l'écran du match suit la décision*.
1. **Contre qui ?** (l'affiche et l'éclaireur, sur papier comme la gazette)
2. **① Plan** (la roue, les disques, ET la mi-temps)
3. **② Composition** (les 6 titulaires et le banc, sur place)
4. **③ Ordres** (cibler, garde du corps, marquage, arbitre)
5. **④ Consigne** (et la prime)
6. **JOUER**, avec vos chances écrites dans le bouton

Tout ce qui « arrive » (lettre, nouvelles, défi, taverne, conseils de Barnabus, coupe) part dans **une boîte aux lettres** ✉, en papier, ouverte d'un toucher depuis le haut de l'écran.
Côté visuel : **deux matières**, l'ardoise du vestiaire pour décider et le papier de la gazette pour lire ; **4 polices au lieu d'une quinzaine**, **3 sortes de boutons au lieu de 19** ; l'or ne sert plus qu'à montrer *ce qui est choisi*.

![Aujourd'hui](ergonomie/avant_match_annote.jpg)

| Proposition (fermée) | Plan ouvert | Compo + ordres | Boîte aux lettres |
|---|---|---|---|
| ![](ergonomie/maquettes/A_match.png) | ![](ergonomie/maquettes/B_plan.png) | ![](ergonomie/maquettes/C_compo.png) | ![](ergonomie/maquettes/D_courrier.png) |

---

## 1. Les captures, dans l'ordre d'un tour

Dossier `labo10/ergonomie/captures/`. `_haut` = ce qu'on voit en ouvrant l'écran ; `_entier` = toute la page (barres fixes du bas masquées pour qu'on voie tout).

**Solo**
| N° | Écran | Fichier(s) |
|---|---|---|
| 0 | Écran titre | `solo_00_ecran_titre` |
| 1 | Match, 1re journée (débutant) | `solo_01_match_1re_journee_*` |
| 2 | Match, milieu de saison (cas normal) | `solo_02_match_milieu_saison_*` |
| 3 | Match, affiche de l'adversaire ouverte | `solo_03_match_adversaire_ouvert_*` |
| 4 | Match, plan de jeu ouvert (roue + disques) | `solo_04_match_plan_ouvert_*` |
| 5-6 | Match, ordres avancés (ordres aux joueurs, mi-temps) | `solo_05_*`, `solo_06_*` |
| 7 | Match, carnet « Cette semaine » déplié | `solo_07_match_carnet_complet_*` |
| 8 | Match, une nouvelle ouverte | `solo_08_match_une_nouvelle_*` |
| 9 | Mes chances (détail) | `solo_09_mes_chances_*` |
| 10-12 | Équipe, fiche d'un joueur, entraînement | `solo_10_*`, `solo_11_*`, `solo_12_*` |
| 13-14 | Le match en direct, l'après-match | `solo_13_direct_haut`, `solo_14_apres_match_haut` |
| 15 | La gazette, 8 pages | `solo_15_gazette_p1` … `p8` |
| 16-19 | Ligue : classement, coupe, rivaux, légendes | `solo_16_*` … `solo_19_*` |
| 20 | Fiche d'un club adverse | `solo_20_club_adverse_haut` |
| 21 | Marché | `solo_21_marche_*` |
| 22-25 | Club : caisse, encadrement, le club, réglages ⚙ | `solo_22_*` … `solo_25_*` |
| 26-28 | Guide, album des signatures, album | `solo_26_*` … `solo_28_*` |
| t768 | Six écrans en largeur tablette | `t768_*` |

**Ligue entre amis** (avec le faux serveur des tests) : `ligue_01_1_attente` (salle d'attente) → `02_membres` → `03_draft_conseil` → `04_3_draft` → `05_4_draft2` (second tour) → `06_5_saison` (Les matchs) → `07_avis` → `08_barnabus` → `09_7_club` (Mon club) → `10_lg_match` (le match en ligue) → `11_7c_permanentes` → `12_lg_equipe` → `13_7b_prono` → `14_8_mercato` → `15_offres` → `16_8b_echanges` → `17_matchs` (résultats) → `18_10_gazette` → `19_9_happening` → `20_commissaire_outils` → `21_sauvegardes` → `22_guide` → `23_lg_options` → `24_6_fin` → `25-27` (départ « vestiaire » d'une ligue).

---

## 2. La carte de l'information

Fréquence : ●●● à chaque match · ●● de temps en temps · ● rarement. Hauteurs mesurées à 390 px (un écran de téléphone ≈ 844 px, dont ~630 utiles une fois retirées les barres fixes).

### Le cadre commun à tous les écrans
| Bloc | Fonction | Hauteur | Remarque |
|---|---|---|---|
| En-tête (logo, caisse, ?, ⚙, nom du club, journée, frise) | `entete()` | 115 px | prend 14 % de l'écran ; ne défile pas avec la page mais pousse le contenu |
| Sous-onglets (Match / Équipe / Entraînement…) | `barreSous()` | 57 px | collés en haut quand on défile |
| Barre « Jouer la journée » | `vueVestiaire()` → `.barre-jouer` | 94 px (144 px avec « ⚠ 1 point à régler ») | fixe en bas |
| Onglets du bas (Vestiaire, Gazette, Ligue, Marché, Club) | `rendre0()` → `nav.onglets` | 61 px | fixe en bas |

**Le « cadre » occupe 327 px sur 844 au premier coup d'œil (39 %)**, et 212 px (25 %) une fois qu'on défile. Le contenu du match commence à 200 px du haut.

### Vestiaire → Match (●●●, action principale : préparer puis Jouer)
Ordre réel, milieu de saison, tout replié (page : **1 501 px = 1,8 écran**) :
| # | Bloc | Fonction | Haut. | But | Fréq. |
|---|---|---|---|---|---|
| 1 | « Cette semaine » : alertes (titulaires manquants), courrier, défi de saison, « Régler comme le coach » | `carnetSemaine()` (+ `feuilleDeMatch`, `evtPanneau`, `ligneDefiSaison`, `aApprendre`) | 216 (426 déplié) | prévenir, messages | ●●● |
| 2 | ① Plan de jeu (une ligne + « Changer de plan ») | `planCompact()` → `planDeJeu()` (roue, `plateauStrat`, `blocPermanentes`) | 94 (**1 460** ouvert) | décision 1 | ●●● |
| 3 | ② Consigne + Prime de match | `consS()` dans `ongletMatch()` + `blocPrimeMatch()` | 255 | décision 4 | ●●● |
| 4 | L'affiche (adversaire, domicile) + sac de bonus | `.m-tete` dans `ongletMatch()`, `rapportHTML()`, `blocBonus()` | 55 (252 ouverte) | savoir contre qui | ●●● |
| 5 | Rapport d'éclaireur + « Votre plan, la semaine dernière » | `blocEclaireur()` | 108 | lire l'adversaire | ●● |
| 6 | Affiches « recherché » (primes) | `affichesRecherche()` | 0-? | primes de la taverne | ● |
| 7 | Les nouvelles en pastilles (rancunes, défi d'honneur, revanche, coupe, taverne) | `PASTILLES` dans `ongletMatch()` (`blocRancunes`, `blocDefiHonneur`, `blocRevanche`, `encartCoupe`, `blocTaverne`) | 78 | messages | ●● |
| 8 | Ordres avancés : marquage, arbitre, ordres aux joueurs, mi-temps | `.m-adv` dans `ongletMatch()` (`blocMarqueur`, `blocOrdresJoueurs`) | 44 (**833** ouvert) | décision 3 | ●● |
| 9 | Vos chances | `blocChances()` | 101 | voir l'effet de ses choix | ●●● |

À la **1re journée**, s'ajoutent avant le plan : `blocMission()` (250 px) et `blocPhilo()` (327 px, choix pour toute la saison) → le plan arrive à 1 118 px, **sous le premier écran et demi**.
En **ligue**, s'ajoutent tout en haut : `carnetBarnabusHTML()` (« je me suis occupé du club ») et `LigueSolo.bandeau()` ; la lettre peut s'ouvrir *dans* le carnet avec une carte de joueur entière (capture `ligue_10_lg_match` : **3 836 px = 4,5 écrans**).

### Vestiaire → Équipe (●●●, action : choisir les titulaires)
`ongletEquipe()` : modes « Compo du coach / Conseils / Notes détaillées », En jeu (6), Banc (4), Réserve (4), bonus d'équipe ; puis `blocCohesion()`. 1 268 px. Flèches ▲▼ de 28 px (trop petites pour un doigt).

### Vestiaire → Entraînement (●, action : rien, le mode « Conseillé » suffit)
`ongletEntr()` / `ongletEntrCompact()` / `ongletEntrDetail()` : 3 modes + une ligne par joueur. 952 px. En ligue, le mode « au cas par cas » fait 5 boutons par joueur.

### Gazette (●●●, action : lire) — la référence
`vueGazette()` : sommaire en pastilles (`gz-haut`), page de papier (`gz-cadre`), flèches et points (`gz-nav`). 8 pages : la une (1 845 px), Pourquoi ?, le récit, feuilletons, ailleurs dans la ligue, interview, notes, tableau noir. Une seule matière, une seule voix, une hiérarchie nette : **c'est l'écran le plus réussi du jeu**.

### Ligue (●● ; action : regarder)
`vueLigue()` → classement (`vueLigueComplet`, + Cimetière + calendrier repliés), Coupe, Rivaux (1 131 px), Légendes. Fiche d'un club : `vueClubAdv()`.

### Marché (●● en période de mercato ; action : recruter)
Solo : `vueMarche()` / `vueMarcheEssai()`. Ligue : `LigueSolo.marche` (sous-onglets enchères / offres privées / échanges, `vueMercato`, `vueOffres`, `vueEchangesAmis`). Bouton flottant 👥 (`btn-tiroir`) qui recouvre la liste.

### Club (● ; action : gérer l'argent et l'encadrement)
`vueClubEssai()` : Caisse (graphique, sponsor, ferveur/attractivité), Encadrement (embaucher), Le club (stade 606 px, souvenirs : musée, **médailles de manager**, rivalités ; défi entre amis), Réglages ⚙ (9 panneaux, 2 153 px).

### Ligue entre amis : la « coquille » (ligue-ui.js)
`vueLigueOuverte()` : onglets sur 2 rangées **Mon club / Les matchs / Membres / Commissaire / Guide** ; `vueMatchs()` (avis `blocAvis()`, `etatSaison()`, tribune, résultats avec **le récit complet de chaque match recopié** : 2 416 px) ; `vueMembres()` ; `vueCommissaire()` (4 403 px) ; `vueSauvegardes()` (5 171 px) ; `vueDraft()` (second tour : 7 115 px). Une fois « dans son club », on retrouve les écrans du solo avec leur propre barre du bas, et un bouton « ‹ Ligue de test » pour ressortir.

---

## 3. Diagnostic, du plus important au moins important

### P1 — L'écran du match ne suit pas l'ordre de la décision (c'est la remarque de Juju)
- La décision naturelle : *contre qui → quel plan → avec qui → quels ordres → quelle attitude → jouer*. L'écran fait : *messages → plan → attitude → contre qui → éclaireur → messages → ordres → chances*.
- **Les ordres avancés sont à 690 px sous le plan** (2 060 px si la roue est ouverte) : on choisit son plan en haut, on descend une page et demie pour les ordres, puis on remonte pour la consigne.
- **La mi-temps existe deux fois** : dans le plateau des plans (« À la pause : si on mène / à égalité / si on est mené ») ET dans « Ordres avancés → Mi-temps ».
- **La composition n'est pas sur l'écran du match** : il faut aller dans « Équipe », puis revenir. L'alerte « 3 titulaires sur 6 » est pourtant affichée en haut du match.
- **L'adversaire arrive APRÈS le plan et la consigne.** Le conseil de l'éclaireur (« brutal : leurs joueurs sont frêles ») apparaît dans la consigne, mais le rapport de l'éclaireur est plus bas.
- « Vos chances » est tout en bas, loin des choix qu'il juge, alors que le bouton Jouer (fixe) répète déjà un résumé des réglages.

### P2 — La « fiche du jour » et les petits messages au milieu
Le carnet « Cette semaine » (`carnetSemaine`) mélange 4 natures différentes : une **alerte bloquante** (titulaires manquants), une **lettre** (le courrier du jour, qui s'ouvre sur place et peut contenir une carte de joueur entière), un **objectif** (défi de saison), des **conseils**. Plus bas, une 2e famille de messages (les pastilles : rancunes, défi d'honneur, revanche, coupe, taverne). En ligue, une 3e (Barnabus « je me suis occupé du club »), et des avis dans « Les matchs ». **Il n'existe pas d'endroit unique pour « ce qui m'arrive »**, donc tout s'empile sur l'écran de décision.

### P3 — Parcours du coach entre deux matchs (mesuré, solo, milieu de saison)
| Tâche | Aujourd'hui | Proposition |
|---|---|---|
| Lire le match | Jouer → direct (1 toucher « Passer au résultat ») → la une (2,2 écrans) → « Pourquoi ? » (1 toucher) | inchangé, + un bouton « Préparer le prochain match › » en fin de gazette |
| Revenir au vestiaire | 1 toucher (onglet) | 1 toucher (ou le bouton de fin de gazette) |
| Choisir le plan | « Changer de plan » (1) → défiler ~1 écran jusqu'aux disques → glisser (1) | ouvrir ① (1) → glisser (1), sans défiler |
| Composer | onglet Équipe (1) → 2 à 6 touchers sur des flèches de 28 px → onglet Match (1) | ouvrir ② (1) → toucher deux joueurs pour les échanger (2) |
| Donner des ordres | défiler 1,5 écran → « Ordres avancés » (1) → étiquette (1) → un menu par joueur (2 par ordre) | ouvrir ③ (1) → un menu par ordre (2) |
| Consigne | remonter 1,5 écran → 1 toucher | ouvrir ④ (1) → 1 toucher |
| Vérifier ses chances | défiler tout en bas | dans le bouton Jouer |
| Valider | 1 toucher | 1 toucher |
| **Total** | **≈ 12-16 touchers, 2 changements d'onglet, 4 à 6 hauteurs d'écran défilées, 3 allers-retours haut/bas** | **≈ 8-11 touchers, 0 changement d'onglet, moins d'un écran défilé** |

### P4 — Trop de « cadre », pas assez de contenu
327 px de barres sur 844 au premier regard. L'en-tête (115 px) répète la journée et le classement que l'affiche dit aussi ; la barre Jouer fait 94 px (144 avec l'alerte). En ligue, on a **deux systèmes d'onglets** (la coquille en 2 rangées + la barre du bas), et l'onglet « Ligue » du bas n'est pas « Les matchs » de la coquille.

### P5 — Cohérence visuelle
- **19 styles de boutons différents** sur l'écran du match (21 avec la roue), 15 sur Équipe ; **18 tailles de texte** sur un seul écran.
- **Polices** : 5 polices dans le premier lot chargé + 10 dans le second (Abril Fatface, Oswald, Cinzel, UnifrakturMaguntia, Spectral, Zilla Slab, Graduate, Big Shoulders ×2, Crimson Pro), pour les thèmes ; `style.css` fait 315 Ko et compte 371 arrondis différents réglés à la main.
- **Le jaune-or fait tout** : titres de section, onglet choisi, bouton choisi, boutons secondaires (contour or), liens, chiffres, défi. Rien ne ressort, donc on ne sait pas où regarder.
- **Trois familles de titres** qui se mélangent : petites capitales or avec barre (PLAN DE JEU), grands titres italiques blancs (PHILOSOPHIE DU CLUB, CHOISISSEZ UN SPONSOR, CLASSEMENT, AGENTS LIBRES), titres en gras simples (Cette semaine, Le Cimetière).
- **La gazette** a, elle, *une* matière (papier crème), *une* voix (serif Alegreya, petites capitales, filets doubles, tampon « MATCH NUL »), *une* hiérarchie. C'est ce qu'il faut étendre.

### P6 — Textes trop longs là où l'on décide
La consigne seule fait 92 mots (description + conseil + prime + explication de la prime). Les ordres aux joueurs répètent sous chaque menu « Il cogne au hasard des mêlées. » ; « Ordres avancés » commence par « pour les passionnés, on peut très bien s'en passer » (ce qui décourage la fonction que les amis adorent). Règle déjà écrite dans le code (15/12) mais pas appliquée partout : *un choix fait tient en une ligne, l'explication passe derrière un « ? »*.

### P7 — Lisibilité et doigts
- Cibles trop petites (< 40 px) : « qui bat qui ? » (56×16), « 3 conseils › » (52×18), « Votre plan, la semaine dernière » (22 px de haut), flèches ▲▼ de la compo (28×28), noms des clubs du classement (21 px), 19 cibles trop petites sur la première page de la gazette.
- Le bouton flottant 👥 du marché et la barre de navigation de la gazette recouvrent le contenu.
- Une notification (« Nouvelle recrue ») passe par-dessus l'en-tête du marché en ligue.

### P8 — Débutant : le premier match est enfoui
À la 1re journée, la mission d'apprentissage et la « Philosophie du club » (un choix pour toute la saison, qui a sa place dans « Club ») poussent le plan à 1 118 px.

### P9 — Ligue entre amis
- Deux étages de navigation, et un bouton « ‹ Ligue » pour passer de l'un à l'autre.
- « Les matchs » recopie le récit entier de chaque match (2 416 px) alors que la gazette le raconte mieux.
- Écrans rares mais très longs (commissaire 4 403 px, sauvegardes 5 171 px, draft 7 115 px) : acceptable pour le commissaire, pénible pour la draft, que tout le monde fait.
- À l'arrivée dans son club, un grand bloc de Barnabus (300 px) passe avant tout le reste.

### P10 — Tablette (768 px)
Le jeu reste une colonne de 512 px au milieu, avec du vide de chaque côté. On pourrait mettre deux colonnes (plan à gauche, compo et ordres à droite).

### Ce qui marche (à garder)
La gazette (matière, voix, sommaire en pastilles, « Pourquoi en une phrase ») ; le plateau des disques et la roue ; les cartes de joueurs façon années 80 ; le bouton « Régler comme le coach » ; le résumé des réglages dans le bouton Jouer ; le classement compact ; l'écran Entraînement en mode « Conseillé ».

---

## 4. La proposition

### Principe directeur
**Un onglet = une question. L'écran du match suit l'ordre de la décision. Ce qui arrive se lit dans la boîte aux lettres, ce qui se décide se règle sur l'ardoise.**

### Navigation (barre du bas, 5 onglets)
| Onglet | Question | Contenu |
|---|---|---|
| **Match** (ex-Vestiaire → Match) | « Comment je joue le prochain ? » | affiche + éclaireur, ① plan, ② compo, ③ ordres, ④ consigne, Jouer |
| **Effectif** (ex-Équipe + Entraînement + Marché) | « Avec qui ? » | Joueurs (titulaires, banc, réserve, fiches) · Entraînement · Recruter (marché / enchères / chineur / échanges) ; pastille rouge quand le mercato est ouvert |
| **Gazette** | « Que s'est-il passé ? » | inchangée ; un bouton « Préparer le prochain match › » à la fin |
| **Ligue** | « Où en est-on ? » | Résultats · Classement · Coupe · Rivaux/Légendes ; **en ligue entre amis : aussi Tribune, Membres, Commissaire, Guide** (la coquille disparaît) |
| **Club** | « Mon club » | Caisse, Encadrement, Stade, Souvenirs (musée, médailles), Philosophie du club, Réglages |

En haut : un en-tête d'une ligne (≈ 56 px) : nom du club, journée, caisse, **✉ (boîte aux lettres, avec le nombre de nouveautés)**, ⚙.
Variante prudente si Juju ne veut pas toucher la barre du bas : garder Vestiaire/Gazette/Ligue/Marché/Club et ne faire que l'écran du match et la boîte aux lettres (étapes 1 à 3 du plan).

### Maquettes (fil de fer, 390 px) — `labo10/ergonomie/maquettes/`
- `A_match.png` : l'écran du match replié. Tient en **un seul écran** : affiche + éclaireur (papier), puis 4 étapes d'une ligne chacune (« ① Plan : Contre-attaque — vous contrez leur Pressing (+6 %) », « ② Composition 3/6 ! », « ③ Ordres : aucun », « ④ Consigne : Normal »), puis JOUER avec « 41 % de victoire ».
- `B_plan.png` : l'étape ① ouverte : roue, disques, et les 3 réceptacles de la pause **au même endroit**. Une seule étape ouverte à la fois.
- `C_compo.png` : ② et ③ ouvertes : 6 cartes de titulaires (toucher deux joueurs = les échanger), le banc en vignettes, et les ordres en lignes (« Héloïse cible Ugluk », « Gudule protégé par Clotilde ») avec une petite icône 🎯/🛡 sur la carte du joueur concerné.
- `D_courrier.png` : la boîte aux lettres, en papier : ce qui attend une réponse en haut (lettre avec tampon « Réponse attendue »), puis défi, nouvelles, conseils de Barnabus, coupe ; les choses lues pâlissent.
- `E_effectif.png` : l'onglet Effectif.
- `F_ligue.png` : la ligue entre amis sans coquille : Résultats en lignes (le récit est dans la gazette), tribune, calendrier, commissaire.
- `G_style.png` : la planche de style.

**Règles de l'écran du match**
1. Chaque étape fermée tient en **une ligne + une ligne d'effet** ; un rond dit son état : numéro (à faire), ✓ vert (réglé), ! rouge (à régler).
2. Une seule étape ouverte à la fois.
3. Les alertes vont **à leur étape** (titulaires manquants → ②), pas en haut.
4. La prime de match devient une ligne de la consigne (« Pas de prime · promettre 25 po »).
5. « Vos chances » est dans le bouton Jouer ; un toucher sur le pourcentage ouvre le détail.
6. Débutant : la mission d'apprentissage devient la petite aide de chaque étape (« ① Choisissez un plan »), la Philosophie du club va dans Club (avec un rappel dans la boîte aux lettres en début de saison).

### Direction visuelle : « l'ardoise et le papier »
- **Deux matières.** *Papier* (crème `#efe7d2`, encre `#1d1b18`) pour tout ce qui se **lit** : gazette, affiche de l'adversaire, éclaireur, lettres, fiches. *Ardoise* (vert-noir `#17231f`, traits de craie `#ece6d6`) pour tout ce qui se **décide** : les 4 étapes. Ça prolonge naturellement la page « Le tableau noir » de la gazette.
- **Quatre polices** : Bowlby One (logo, score, JOUER — rien d'autre), Barlow Condensed (titres d'étapes, étiquettes, chiffres), Alegreya Sans (interface), Alegreya (ce qui a une voix : gazette, Barnabus, éclaireur, lettres). Les autres polices restent seulement pour les thèmes qui en ont besoin.
- **Six couleurs, chacune un rôle** : nuit (fond), ardoise, papier, **or = ce qui est choisi (et rien d'autre)**, rouge = à régler / le bouton Jouer, vert = avantage.
- **Trois boutons** : principal (rouge plein, un seul par écran : JOUER, Signer, Miser), choix (contour craie ; l'élu devient or plein), lien (souligné). Toute cible tactile ≥ 44 px.
- **Un seul modèle de titre** : rond de craie numéroté + petites capitales + valeur choisie à droite. Les en-têtes de papier reprennent le filet double de la gazette.
- Les thèmes (Stade, Fer, Noël, Royaume…) continuent de marcher : ils ne changent que les variables de couleur.

### 8 améliorations rapides à fort effet (chacune ≈ une petite séance)
1. **Remonter l'affiche et l'éclaireur au-dessus du plan**, et **les ordres avancés juste sous le plan** (simple changement d'ordre dans `ongletMatch()`).
2. **Supprimer le doublon de la mi-temps** dans « Ordres avancés » (elle est déjà dans le plateau).
3. **Plier le carnet « Cette semaine » en une ligne** (« ✉ 1 lettre, 3 nouvelles, défi 2/4 ») ; garder visible seulement l'alerte bloquante.
4. **Prime de match en une ligne** dans la consigne ; description de la consigne en une phrase + « ? ».
5. **« Vos chances » dans le bouton Jouer** (pourcentage à droite) et la barre Jouer ramenée à ~64 px.
6. **En-tête sur une ligne** (≈ 56 px au lieu de 115).
7. **Cibles ≥ 44 px** : « qui bat qui ? », « 3 conseils », flèches de la compo, noms du classement.
8. **Bouton « Préparer le prochain match › » en dernière page de la gazette**, et en ligue, résultats en lignes dans « Les matchs » avec « Lire dans la gazette ».
9. (bonus) Retirer « pour les passionnés, on peut très bien s'en passer » d'Ordres avancés : les amis adorent les stratégies.

---

## 5. Plan de mise en œuvre (du plus utile au moins utile)

Difficulté : ★ facile · ★★ moyen · ★★★ gros · ★★★★ très gros. Chaque étape passe par le Labo, avec `test_solo.py --strict` (contrastes, tous les thèmes), `test_ecrans.py` (ligue), `test_plateau.py`, et des captures avant/après.

| Étape | Contenu | Difficulté | Risque |
|---|---|---|---|
| 1 | **Les 8 améliorations rapides** ci-dessus | ★ (1 séance) | faible : surtout de l'ordre d'affichage ; mettre à jour les tests qui cherchent `.m-adv` / `mPlan` |
| 2 | **L'écran du match en 4 étapes repliables** (affiche → ① → ② → ③ → ④ → Jouer, une étape ouverte à la fois, états ✓ / ! ) — sans encore la compo sur place | ★★ (1-2 séances) | moyen : `ongletMatch()` est un très long bloc ; en ligue, `LigueSolo.habiller()` retouche ce HTML |
| 3 | **La boîte aux lettres ✉** (carnet, lettre, pastilles, défi, taverne, conseils, coupe, messages de Barnabus en ligue, avis de la ligue) | ★★ (2 séances) | moyen : beaucoup de petites sources à rassembler ; ne rien perdre (le défi d'honneur a une échéance) |
| 4 | **La composition sur l'écran du match** (6 cartes + banc, échange par deux touchers ; icônes d'ordres sur les cartes) | ★★★ (2-3 séances) | moyen : réutiliser la logique de `ongletEquipe()` (réserve, `rangerReserve`), et les gestes de ligue |
| 5 | **Direction visuelle** : variables de couleur à 6 rôles, 3 boutons, 1 modèle de titre, papier/ardoise, 4 polices | ★★★ (3 séances, écran par écran) | moyen : 315 Ko de CSS et une dizaine de thèmes ; avancer écran par écran avec le test de contraste |
| 6 | **Nouvelle navigation** : Match / Effectif / Gazette / Ligue / Club ; en ligue, la coquille devient l'onglet Ligue | ★★★ (2-3 séances) | plus élevé : touche ligue-ui.js et les habitudes des amis → à faire à l'intersaison, avec une note dans les nouveautés |
| 7 | **Raccourcir les textes de décision** (une ligne + « ? ») partout | ★★ (au fil de l'eau) | faible |
| 8 | **Tablette en deux colonnes** | ★ | faible |
| 9 | **Écrans rares de la ligue** (draft plus compacte, commissaire et sauvegardes en volets) | ★★ | faible |

Conseil d'ordre : étapes 1 → 2 → 3 d'abord (c'est exactement ce que Juju a remarqué : ordres loin du plan, fiche du jour et messages au milieu), puis 5 (le « quelque chose à faire visuellement »), puis 4 et 6, qui changent le plus les habitudes, idéalement avec la MAJ inter saison 1-2.

---

## Annexe : méthode
- Copie figée (`git worktree`) servie en local ; Playwright Chromium, 390 × 844 (écran tactile) et 768 × 1024.
- Partie solo : graine 5, 7 journées jouées, notions toutes dévoilées ; 1re journée : graine 7. Ligue : le scénario de `multijoueur/test_ecrans.py` (faux serveur dans la page, 3 faux amis).
- Mesures (positions, hauteurs, nombre de boutons et de mots de chaque bloc, styles de boutons et tailles de texte, cibles < 40 px) relevées dans la page. Scripts de l'audit : non versionnés (dans `/tmp`), faciles à refaire.
