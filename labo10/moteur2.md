# Labo 10/10 — chantier MOTEUR & LIGUE, tour 2 (nuit du 16 au 17 décembre)

Branche `l10b-moteur` (partie de `labo-10`). Fichiers : `moteur.js`, `ligue.js`, `multijoueur/test_plans_secrets.js` (nouveau).
Rien dans `jeu.js`, `gazette*.js`, `style.css`, `ligue-ui.js` : les lignes d'affichage utiles sont listées à la fin.
Outils de mesure copiés dans `labo10/mesures2/` (originaux : `/home/claude/mesures/m2/`). « Tour 1 » = état de `labo-10` au départ ; « avant la nuit » = `main` (0427547).
Les résultats des matchs changent (c'est voulu) : `test_non_regression.js` échouera contre l'ancien moteur.

## Tableau de bord (60 parties × 4 saisons, mêmes graines, `sim.js` + `ana.js`)

| | avant la nuit | tour 1 | **tour 2** |
|---|---|---|---|
| Buts par match | 4,03 | 3,84 | **4,08** |
| 0–0 | 4,2 % | 7,2 % | **1,9 %** |
| Écart de 4 buts ou plus | 11,4 % | 15,4 % | **7,1 %** |
| Blessés / match | 1,13 | 1,37 | **1,13** |
| Morts / match | 0,071 | 0,088 | **0,073** |
| Favori 10–20 % plus fort, en saison : gagne / perd | 60 % / 22 % | 63 % / 17 % | **67 % / 17 %** |
| Même mesure, match isolé (`sim5.js`) | 61 % / 20 % | 71 % / 14 % | **71 % / 17 %** |
| Écart meilleur / pire plan (équipes proches) | — | 30 pts | 32 pts |

## 1. L'ordinateur en ligue : un adversaire honnête
**Constat (remesuré).** Avec le réglage « sparring » du tour 1, l'ordinateur gagnait 17 % contre les amis (16 ligues, 2 saisons), 22–24 % même en « normal » ; il démarrait bien (51 % de victoires sur les 5 premières journées) puis s'effondrait (13 % en fin de saison 2). Cause : effectif de 7 sans banc (fatigue, blessés), aucune recrue, et la consigne prudente qui lui coupait 11 % d'attaque.
**Choix.**
- Fair-play = consigne **normale**, sans ciblage, mais **coups retenus** (charges ×0,45, `IA_FAIRPLAY.coups`). Peu de casse, mais un vrai adversaire.
- **Renfort** (`renfortEteIA`) : chaque été (2 recrues au plus) et toutes les 3 journées (1 au plus), l'ordinateur remplace son titulaire le plus faible si sa moyenne est sous celle des amis (sparring : à égalité ; normal : 2 points au-dessus) ; et il garde un **banc de 9 joueurs valides** (jamais au-delà de l'effectif maximum).
- Sparring : départ −4…0 (au lieu de −5…0). Défaut d'une nouvelle ligue inchangé (sparring).

| (`labo10/mesures2/mesure_ia_phases.js`, 6 amis au pilote automatique) | Ordi gagne / nul / perd | Ami blessé face à l'ordi / face à un ami | Rang de l'ordi (S1 / S2) |
|---|---|---|---|
| Sparring, tour 1 | 17 / 9 / 74 % | 0,37 / 0,50 | 6,3 / 7,4 |
| **Sparring, tour 2** | **37 / 19 / 44 %** | **0,39 / 0,44** | **3,9 / 5,6** |
| Fair-play (pas un cran en dessous), tour 2 | 42 / 17 / 41 % | 0,37 / 0,48 | 3,0 / 5,7 |
| Normal, tour 2 | 47 / 15 / 39 % | 0,86 / 0,47 | 3,1 / 4,4 |
Reste : en saison 3, le sparring redescend vers 28 % (les amis ont légendes, staff, stade). À revoir avec la vraie ligue. La ligue réelle garde ses réglages ; si elle est en fair-play, elle passe d'office à « normal + coups retenus ».

## 2. Règle de Juju : le plan d'un ami ne sort jamais
- `vuePour` (ligue.js) : dans `V.hist`, le plan (`t`) d'un **autre ami** devient `'?'`, son pot-de-vin (`p`) et son plan de mi-temps disparaissent. Restent : son propre plan, ceux de l'ordinateur (cohérent avec l'éclaireur, qui cite la réputation de leurs entraîneurs), les scores, la consigne (elle se voit sur le terrain), le jeu observé (`T.obs`).
- Le commissaire garde un bilan **anonyme** des plans de la saison : `V.plansSaison` (nom du plan → matchs, victoires).
- Le stratège (`enquete`, calculé au serveur) ne lit plus le plan ni le pot-de-vin d'un ami : il devine son plan par son jeu observé (`tendancesAdv`, comme l'éclaireur) ; ses « traces » n'en montrent rien.
- Test : `node multijoueur/test_plans_secrets.js` (360 plans d'amis masqués vérifiés, 72 siens visibles, 144 de l'ordinateur, stratège sur 60 paires, éclaireur sur la vue de chaque ami sans erreur). Il échoue sur l'ancien code, passe sur le nouveau.

## 3. Consignes : chacune a SA situation (`CONS_K`, `intimDe`)
- **Brutal** : l'intimidation dépend de l'adversaire : −2 % d'attaque adverse par joueur frêle (elfe, gobelin, halfelin, « en verre »), +2 % par nain ou orque (`.98 − .02×frêles + .02×durs`, entre −10 % et 0). Coût : riposte, cartons, +5 de fatigue ; moins de massacre (charges 0,30 → 0,24, gravité ×1,35 → ×1,25).
- **Prudent** : −11 % en attaque, +4 % en défense, **+14 % en défense quand on mène** (on ferme la boutique), on prend 35 % de coups en moins, et face à des brutes on n'hésite pas et **l'arbitre voit 2,5 fois mieux leurs coups**.
- **Normal** : inchangé.

Score dans le match (`simC.js`, 3 600 matchs par consigne ; « bl » = blessés subis / infligés) :

| Situation | Prudent | Normal | Brutal | Meilleur choix |
|---|---|---|---|---|
| Adversaire frêle (≥ 3 elfes/gobelins) | 50 % | 56 % | **66 %** | Brutal |
| Adversaire coriace (≥ 3 nains/orques) | 59 % | **63 %** | 60 % (et 0,58 carton) | Normal |
| Adversaire brutal | 57,5 % (bl 0,43) | 57,7 % (bl 0,68) | 59 % (bl 0,81, 0,86 carton) | Prudent : même score, 37 % de blessés en moins |
| Favori (≥ 12 % plus fort) | 76 % (bl 0,26) | 77 % (bl 0,42) | 78 % (bl 0,52) | Prudent : −1 point, −40 % de blessés |
| Outsider | 22 % | 29 % | **31 %** | Brutal |
| Tenue toute une saison (`sim12`) | **52 %**, 0,42 blessé/m | 49 %, 0,64 | 41 %, 0,79, 0,76 carton/m | Prudent |
Tour 1 : prudent 44 / normal 54 / brutal 56 sans contexte. Aucune consigne n'est dominée : brutal pour le gros match contre des frêles (mais il ruine une saison), normal contre les durs, prudent pour durer, protéger ses vedettes et punir les brutes.
L'éclaireur (`rapportEclaireur`) et le stratège (`conseilIdeal`) disent maintenant exactement ces situations (« Leurs joueurs sont frêles… », « Des durs à cuire… restez en normal », « Ils cognent fort… », « Sur le papier, vous êtes favoris… »).

## 4. Plans et formations (60 × 4, tous clubs)
| | tour 1 (auditeur) | tour 2 |
|---|---|---|
| Équilibré | 43 % | 49,7 % |
| Vieille Garde | 66 % | 51–55 % (rare : 40 à 60 matchs) |
| Orchestre | 59 % | 50 % (100 × 5 : 55,8 %) |
| Pacte | 56 % | 53,9 % |
| Verrou | 56 % | 55,6 % |
| Curée | 55 % | 45,3 % |
| Toutes les autres | — | 44,5 – 52,7 % |
Seul réglage direct : Orchestre +4 % et +7 % par passe décisive → +2 % et +5 % (texte de la formation mis à jour). Le reste vient du nouveau cœur de match et du club humain qui n'est plus un poids mort (le « club automatique » jouait Équilibré et perdait : 36 % → 50 %). Mesure contrôlée (`simF.js`, même équipe, formation contre Équilibré) : effets entre −4 et +5 points ; les écarts bruts restants viennent surtout de qui les joue (Verrou : clubs 20 % plus forts).

## 5. Score et casse (`MATCH_K`, `LEVE`)
Le tour 1 avait réduit le bruit (±32 %) avec un seuil de tir fixe : un rapport attaque/défense sous ~0,6 ne marquait plus JAMAIS (les clubs « à style » de l'ordinateur, 6 cogneurs, ont 32 d'attaque et 95 de défense). D'où les 0–0.
- Tir comprimé : on compare `défense × (attaque/défense)^0,6` (au lieu de l'attaque brute), seuil 1,18 → 1,04 : les déséquilibrés marquent encore un peu, les écrasants un peu moins.
- Possession : l'écart à 50 % ×3 (au lieu de ×1,5), bruit ±28 % : la cohérence revient par le ballon, pas par la loterie du tir.
- Qui mène de 2 buts lève le pied : −30 % → −40 % sur ses tirs.
- La casse revient au niveau d'avant la nuit par les consignes (brutal moins boucher, prudent protège), sans toucher aux seuils de gravité. Voir tableau de bord.

## 6. « Vos chances » à la J1
**Trouvé.** Le pronostic (`pronostic`, moteur.js) n'a pas de bug : il rejoue fidèlement le moteur. Le cas de l'auditeur (orques contre Les Enclumes de Barbefer, 6 cogneurs nains) donnait vraiment 92 % de 0–0 sur 40 vrais matchs : c'était le moteur (point 5). C'est « Pourquoi ? » qui se trompait (41/28/31), car sa courbe ignorait qu'attaques faibles contre défenses de fer font des nuls.
**Corrigé.** (a) le moteur (point 5) : ce match passe de 0,1–0,1 / 92 % de nuls à 0,3–0,0 / 70 % ; sur 60 nouvelles parties, 5 J1 « verrouillées » au lieu de 9, et aucune sous 0,3 but. (b) `chancesZ(z,t)` tient compte de la tension t du match (log des deux rapports attaque/défense), recalée sur 4 440 matchs : nuls prévus / réels quand t < −0,8 : 23 % → 34 % (réel 31 %). Sur ce match, « Pourquoi ? » dit 34/50/16 (avant 48/28/24), dans le sens du pronostic. Rien à changer dans jeu.js.

## 7. Le trésor qui dort : le président s'impatiente (`PRESIDENT`, `presidentInvestit`)
Rien à apprendre : au-delà de 350 po, chaque journée passée sans dépenser use la patience du président ; à la 2e il prévient dans les nouvelles (« … j'investirai moi-même »), à la 4e il investit le surplus (jamais le coussin de 200 po), jusqu'à 3 achats : un meilleur membre de l'encadrement (préparateur d'abord), une recrue du marché qui renforce un poste d'au moins 4 points s'il reste une place (solo), sinon le stade. Dépenser soi-même remet la patience à zéro (`g.presDep`, noté au début de `jouerJournee`). En ligue : encadrement et stade seulement (le marché passe par les enchères), au serveur. `G(S,T).presNon` le fait taire (à exposer dans l'interface). Données nouvelles facultatives (`presN`, `presVu`, `president`, `presAvert`) : rien à migrer.

| Caisse moyenne en fin de saison (`simEco.js`, 40 parties) | S1 | S3 | S5 |
|---|---|---|---|
| Club passif, tour 1 | 261 | 693 | 1 146 (max 1 646) |
| **Club passif, tour 2** | 263 | 446 | **436 (max 566)** |
| Club actif (recrute, construit), tour 2 | 183 | 275 | 360 — le président ne le croise presque jamais |

## 8. Solo : un joueur peu actif progresse
| (`simEco.js`, 40 parties × 5 saisons) | Monté au moins une fois en S1 / S3 / S5 | En division 4 après S5 |
|---|---|---|
| Automatique (compo + entraînement conseillés), tour 1 | 40 / 55 / 57 % | 78 % (auditeur : 89 %) |
| **Automatique, tour 2** (le président investit) | 40 / 65 / 88 % | **15 %** |
| **Réglages conseillés** (+ plan et consigne de `reglagesConseilles`) | 57 / 78 / 90 % | **10 %** |
| Actif (recrute dès +4, construit) | 65 / 98 / 100 % | 0 % (division moyenne 1,5) |
La montée reste à gagner (les 2 premiers sur 6, deux cadors par division ; un promu redescend souvent une fois avant de s'installer). Nouvelle fonction `reglagesConseilles(S,T)` → `{tactique, consigne, source, pourquoi}` : stratège s'il a lu l'adversaire, sinon éclaireur ; ne tire pas au sort.

## 9. Nettoyage
Plus aucun crochet de mesure dans moteur.js, carriere.js, legendes.js, ligue.js, serveur.js : `globalThis.__MK`, `__l10g`, `MARQ_OFF/TIR/X/C` globaux retirés, valeurs écrites en dur.

## Tests (tous passent)
60 parties × 4 saisons sans erreur (et 100 × 5) ; `test_ligue`, `test_serveur`, `test_tribune`, `test_double_chemin`, `test_draft_auto`, `test_barnabus`, `test_plans_secrets` (nouveau), `test_bascule.js` (sans argument et `ligue.json`), `test_solo.py . --strict --themes stade,fer`.

## Pour l'agent interface / gazette (lignes à faire, hors de mes fichiers)
1. `jeu.js` `case'coach'` : remplacer le calcul de consigne/plan par `const rc=reglagesConseilles(S,moi);Object.assign(S.choix,{consigne:rc.consigne,tactique:tacDispo().includes(rc.tactique)?rc.tactique:'equilibre',pot:false,marque:null,ordres:{}})`.
2. `jeu.js` `CONSIGNES` (l. 363) : prudent « On ferme : moins de coups reçus (−35 %), l'arbitre punit les brutes d'en face, la défense se resserre quand on mène. Mais l'attaque est timide (−11 %). » ; brutal « On vise les genoux : les frêles (elfes, gobelins) hésitent, les nains et les orques s'en moquent. Ça riposte, l'arbitre voit, et les jambes paient au match suivant. »
3. `jeu.js` `derniersPlansHTML` : pour un ami en ligue (`x.t==='?'` et club humain), écrire « plan tenu secret » plutôt que « une formation inconnue ».
4. `ligue-ui.js` `vueEquilibre` : les plans des amis arrivent masqués ; utiliser `LG.L.etat.plansSaison` (bilan anonyme) pour la colonne des plans.
5. Le président : afficher `G(S,T).presAvert` / `president` (déjà dans les nouvelles via `vestEcho`) ; un interrupteur « Laissez-moi gérer la caisse » → `G(S,T).presNon=true` ; la gazette peut en faire une brève (« Le président a sorti le chéquier »).
