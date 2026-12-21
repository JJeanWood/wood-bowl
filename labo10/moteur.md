# Labo 10/10 — chantier MOTEUR (nuit du 16 au 17 décembre)

Branche `l10-moteur`. Fichiers : `moteur.js` (presque tout), 4 lignes de texte dans `jeu.js` (descriptions des consignes, « +8 % » du duel), 1 ligne dans `gazette.js` (« +8 % »).
Outils de mesure : `/home/claude/mesures/moteur/` (sim5 = poids des plans/consignes/hasard, sim3+ana3 = saisons complètes, sim6 = club « actif » qui recrute et construit, sim7 = éclaireur, sim12 = consigne tenue toute une saison, sim13 = surprises).
Tous les chiffres « avant » sont mesurés avec les mêmes outils sur `/home/claude/wood-bowl` (= main au départ).

## 1. Le cœur du match : moins de loterie, plus de logique
**Constat.** Chaque temps fort tirait l'attaque ET la défense dans ±45 % : un club nettement supérieur (10 à 35 % plus fort au coup d'envoi) gagnait 61-66 % et perdait 17-20 %.
**Choix.** Bruit des duels ramené à ±32 % (`MATCH_K.bruit`), et la possession suit davantage le rapport de forces (`MATCH_K.poss` = 1,5 : l'écart à 50 % est amplifié de moitié). Le nombre de buts ne change pas (3,8-3,9 par match).
**Courbe « Pourquoi ? »** recalée sur 2 220 matchs du nouveau moteur (`chancesZ` : −0,58 + 9,1 z au lieu de −0,47 + 6,2 z).

| Le plus fort au coup d'envoi | avant : gagne / perd | après : gagne / perd |
|---|---|---|
| 10-20 % plus fort | 61 % / 20 % | 71 % / 14 % |
| 20-35 % plus fort | 66 % / 17 % | 82 % / 8 % |
| (ancienne mesure « ≥ 12 points de stats », saisons) | 61 % / 22 % | 62 % / 22 % (cette mesure ne voit ni la forme ni les blessures : peu parlante) |

Surprises (favori à ≥ 60 % battu) : 10,4 % → 8,9 % des matchs de favoris ; 81 % d'entre elles ont une cause racontée dans « Pourquoi ? » ou le bilan du plan (blessés, expulsion, but en douce/penalty, plan contré, contre éclair, signature, réalisme).

## 2. Les plans : un effet chiffré ET une identité visible
**Constat.** Contrer rapportait déjà ~14 points (et non 7 : l'ancienne mesure opposait tout à « Équilibré », qui ne se contre pas). Mais les plans ne se voyaient pas sur le terrain : part des buts des coureurs identique au sol ou en équilibré (66-67 %), passes décisives presque pareilles… donc impossible de lire l'adversaire.
**Choix.**
- Contre : +7 % → **+8 %** (`CONTRE_BONUS`).
- Une signature de jeu par couleur (`PLAN_K`) :
  - **Au sol** : les coureurs tirent ×2,2 (les autres ×0,6) → 81 % des buts par les coureurs ; risque : au sol, ce sont les coureurs qui prennent les coups (×1,6).
  - **Aérien** : 88 % des buts sur une passe (au lieu de 80) → 70 % des buts sur passe contre 43 % ailleurs.
  - **Pressing** : un peu plus de ballons (+0,8 pt de possession), mais plus de fautes (×1,15) et de cartons (×1,3), fatigue inchangée (+8).
  - **Mur** : −10 % en attaque (au lieu de −8), et une attaque adverse sur cinq est repoussée avant le tir → 3,4 buts par match au lieu de 4,1.
  - **Contre-attaque** : chaque attaque adverse ratée peut lancer un **contre éclair** (35 %), un tir immédiat du plus rapide → 0,73 contre par match, des buts marqués `eclair:true` (la gazette peut les raconter).
  - **Équilibré** : +1 % partout (il était à 43,8 % de victoires, sous la cible).
- Ballet (lit tout) : seulement 35 % du bonus de contre ; Verrou : l'attaque adverse perd 3 % / 6 % (au lieu de 20/25) ; Pacte Sale : −6 % en attaque, cartons adverses ×1,5 (au lieu de ×2). Textes des paliers mis à jour.

| Entre équipes proches (rapport de forces ±6 %) | avant | après |
|---|---|---|
| Bon contre vs Équilibré | +13,8 pts | +18,8 pts |
| Contrer vs être contré (même adversaire) | ~23 pts | ~31 pts |
| Moyenne de chaque plan de base, toutes oppositions | 48,5-54,6 % | 49,4-54,1 % |
| En saison : score quand je contre / rien / je suis contré | — | 58 % / 44 % / 32 % |

Plans en saison (60-80 parties × 4 saisons) : plans de base 50-54 %, Équilibré 44 %, signatures 48-56 % (Verrou 55-56 %, Curée 54-56 % : à surveiller ; l'Orchestre, rare, est bruyant).

## 3. Lire l'adversaire : l'éclaireur (`rapportEclaireur`)
Un choix fort n'a de sens que si on peut deviner l'adversaire. L'éclaireur n'utilise QUE du public :
1. la composition probable (postes, peuple majoritaire, formations spéciales que cette composition permet — nommées seulement si le joueur les connaît) ;
2. le style vu dans les 5 derniers matchs (`T.obs`, nouveau, rempli par `noterObs` à chaque journée : buts des coureurs, buts sur passe, contres éclairs, cartons, blessés infligés, total de buts, genre de l'adversaire affronté). Vraisemblance de chaque plan à partir des signatures mesurées (`OBS_SIG`), les matchs contre des équipes du même genre que la vôtre comptent triple ;
3. pour un club de l'ordinateur seulement : la **réputation de son entraîneur** (`reputationCoach`) et le match aller (vainqueur → il refait pareil ; battu et rancunier → il contre votre plan d'alors) ;
4. votre propre dernier match (un entraîneur rusé cherche à le contrer).
Jamais le nom du plan joué par un ami : pour un ami, seuls la composition et son jeu observé parlent.

Mesure (club qui suit le conseil, 80 parties × 2 saisons) : plan annoncé juste 51 % du temps (6 à 9 plans possibles) ; on contre l'adversaire 38 % des matchs et on est contré 14 % (au hasard : 14 % / 18 %). Score moyen : 47,7 % en suivant le conseil, 45,7 % toujours Équilibré, 44,6 % au hasard.

## 4. Les consignes : un vrai effet, un vrai prix (`CONS_K`)
**Constat.** Brutal ne servait à rien dans le match (46,9 % contre 50,2 % en normal) ; prudent était le meilleur choix partout.
**Choix.**
- **Brutal** : l'adversaire hésite (−7 % en attaque, sauf avec La Jambe en face). Prix : ça riposte (charges adverses ×1,2), l'arbitre voit 22 % des coups (normal 15 %, prudent 7 % ; avant 28 %), +5 de fatigue après le match.
- **Prudent** : −12 % en attaque, +5 % en défense ; prix payé en échange : on vous blesse moins (×0,8), −5 de fatigue (des jambes fraîches au match suivant).

| | avant (match) | après (match) | après (consigne tenue toute la saison) |
|---|---|---|---|
| Prudent | 50,8 % | 42,9 % | 46,0 % — 0,62 blessé subi/match, 0,41 mort/saison |
| Normal | 50,2 % | 52,7 % | 45,3 % — 0,77 / 0,60 |
| Brutal | 46,9 % | 56,0 % | 43,7 % — 0,87 / 0,74, 0,79 carton/match |

Écart dans le match : 13 points (avant : 4, et à l'envers). Sur une saison, les trois se tiennent à 2 points : brutal pour le match qu'il faut gagner, prudent pour protéger avant un gros match. C'est le dilemme voulu.

## 5. Équilibre des peuples (`PEUPLE_K` et réglages)
Orques +1,7 % (att. et déf.) par orque titulaire (au lieu de 1,5) ; nains : +1 % en défense par nain (au lieu de 2), blessures ×0,8 (au lieu de 0,6), tête de pioche plafonnée à 60 % (au lieu de 75), fatigue 13 (au lieu de 11) ; elfes : esquive plus rare (sp/380 au lieu de /200), blessures ×1,5 (au lieu de 1,3) ; gobelins : buts en douce 10 % (au lieu de 25), blessures ×1,35 (au lieu de 1,15). Humains et elfes noirs : non touchés.

| Club à ≥ 4 titulaires d'un peuple (moyenne de 3 lots de 60-80 parties × 4 saisons) | avant | après |
|---|---|---|
| Orques | 43,7 % | 52,7 % |
| Elfes | 58,8 % | 52,5 % |
| Nains | 55,8 % | 53,7 % |
| Gobelins | 53,1 % | 53,7 % |
| Elfes noirs (non touchés) | 47,2 % | 50,3 % |
Le bruit d'un lot à l'autre est d'environ ±1,5 point. (Cette mesure compte le club humain, plus fort : la moyenne tourne autour de 52 %.)

## 6. Économie
**Constat.** Les clubs de l'ordinateur ne payaient rien et ne touchaient que les primes de fin de saison : 1 à 20 po (impossible de remplacer un mort aux enchères de la ligue). Un club humain actif (pilote qui recrute dès qu'un joueur améliore un titulaire de 4 points et construit le stade) plafonnait à ~380 po en saison 6 avec un stade presque fini : ensuite, plus rien à acheter.
**Choix.**
- **Recette des clubs de l'ordinateur** (`recetteIA`, `ECO_IA`) : chaque journée, jusqu'à 12 po tant que la caisse est sous 120 po (140 en ligue : de quoi remplacer un mort, jamais de quoi flamber aux enchères, seuil 220 dans ligue.js). → 90-130 po.
- **Le monument** : un 5e niveau à chaque bâtiment (Le Chaudron des Mille Gourdins 600 po, La Fontaine à bière éternelle 520, Sanctuaire des rebouteux immortels 560, L'Université du Gourdin 640). L'argent des grandes années a un but.
- **Le prix de la gloire** (`gloireSal`) : à l'intersaison, un club populaire paie plus cher (jusqu'à +20 % à 100 de popularité) ; visible dans la liste des hausses de salaire, rien à apprendre.
- **Le trésor qui dort** (`TRESOR`) : au-delà de 500 po, les supporters râlent (−1 de popularité un match sur deux, message drôle dans les nouvelles).

| | avant | après |
|---|---|---|
| Clubs de l'ordinateur, caisse moyenne (min) S1→S4 | 13 (1) → 53 (17) | 102 (89) → 157 (127) |
| Club actif S1→S6 | 158 → 379 po, stade 14/16 niveaux | 141 → 326 po, masse salariale 32 → 52, 12/20 niveaux |
| Club qui n'achète rien, S5 | 1 245 po | 1 158 po (il accumule encore : c'est un club qui ne joue pas au manager) |

## 7. Ce qui se voit
- `notes(c,rec)` note la consigne adverse (l'hésitation) dans la famille « La consigne ».
- `expliquerMatch` : textes « +8 % », plan d'un ami jamais nommé (`tenu secret` / « leur plan »), plans du coup d'envoi (avant : il nommait parfois le plan d'après la pause), consigne brutale racontée, et le **bilan du plan** ajouté à « Pendant le match » + `x.plan`.
- Nouvelle leçon du duel : « l'éclaireur lit leur style avant le match… ».

## Fonctions exposées pour l'interface et la gazette
- `rapportEclaireur(S,T,adv?)` → `{lignes[], tendances{plan:%}, probable, conseil, conseilNom, consigne{k,t}|null, menace, postes, peuple, matchsVus, fiabilite}`. `lignes` est prêt à afficher (5 à 9 phrases).
- `bilanPlan(S,res,i)` → `{plan, nomPlan, contre:'pour'|'contre'|null, lignes[], verdict, conseil}` (aussi dans `expliquerMatch(...).plan`).
- `reputationCoach(S,T)` → `{plan, consigne, bete, rancunier, texte}` (null pour un ami, ou tant que l'entraîneur n'a pas encore choisi). Aucune de ces fonctions ne tire au sort : les appeler depuis l'interface ne change pas les matchs (vérifié).
- `tendancesAdv(S,adv,T)`, `noterObs` (interne), `T.obs` (6 derniers matchs, public).
- Événements : but ou occasion `eclair:true` ; `res.st[i].eclairs`, `butsEclair`, `blocs` (attaques repoussées par le mur).
- Constantes : `MATCH_K`, `CONS_K`, `PLAN_K`, `PEUPLE_K`, `ECO_IA`, `GLOIRE`, `TRESOR`, `BALLET_K`, `VERROU_K`, `OBS_SIG`.

## Tests
- 60 parties × 4 saisons (et 80 × 4, 3 lots) sans erreur.
- `test_ligue.js`, `test_serveur.js`, `test_bascule.js` (sans argument et `ligue.json`), `test_solo.py . --strict --themes stade,fer` : tout passe.
- `test_non_regression.js` échouera : les résultats des matchs changent volontairement (bruit, consignes, plans, peuples).
- Pas de nouvelle donnée obligatoire : `T.obs` et `T.coach` se créent seuls ; aucune migration nécessaire.

## Ce qui reste / à surveiller
- Les signatures Verrou et Curée sont vers 55-56 % : à revoir avec les vraies parties.
- Un club qui n'achète rien accumule encore ; la vraie réponse est dans l'interface (montrer le monument, l'usage de l'argent).
- L'éclaireur est un texte : à l'interface de lui donner une place (écran de préparation du match), et à la gazette de raconter les contres éclairs, les murs qui repoussent, la réputation des entraîneurs.
- En ligue, l'ordinateur avec 140 po peut désormais remplacer un mort aux enchères (seuil de ligue.js) : vérifier avec Juju que ça lui va.

## Remarque pour le chef d'orchestre (hors de mon chantier)
`vuePour` (ligue.js) envoie à chaque ami `S.hist`, où `h.o[].t` contient le plan de base joué par chaque club, amis compris (seules les formations secrètes inconnues sont masquées). Le stratège (`enquete`) s'en sert. Si la règle « jamais le plan d'un ami » doit être stricte, il faudrait masquer `h.o[].t` des autres amis dans `vuePour` (l'éclaireur, lui, n'en a pas besoin).
