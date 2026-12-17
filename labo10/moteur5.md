# Labo 10/10 — chantier MOTEUR, tour 5 (nuit du 16 au 17 décembre)

Branche `l10e-moteur` (+ fusion de `labo-10` avec l'interface t5). Fichiers : `moteur.js`, `ligue.js` (1 ligne), `multijoueur/test_pourquoi.js` (nouveau),
et deux retouches hors de mon périmètre, minimes et signalées : `jeu.js` (`epuisesRemplacables` délègue au moteur, 1 ligne) et `style.css` (contraste du badge « revanche »).
Outils : `labo10/mesures2/simFatigue.js`, `simPrime.js`, `simPrime2.js`, `simDefi.js`, `sim3b.js` (+ `COACH=1`, `OUT=`), `ana3.js`.
Les résultats des matchs changent (voulu) : `test_non_regression.js` échouera contre l'ancien moteur.

## 1. « Pourquoi ? » cohérent (100 %)
Constat (audit 4) : 6 phrases sur 21 citaient un fait contraire au titre (« Nul décevant » + blessure chez eux, « Nul décevant » + VOTRE égalisation).
- `faitDuMatch(S,res,i,r,fac,want)` : chaque fait porte `pour` (le camp qu'il avantage) et `evs` (ses événements). Seuls les faits dans le sens du titre sont retenus :
  victoire → pour vous ; défaite → pour eux ; **nul décevant → pour eux** ; **nul arraché → pour vous** ; nul entre équipes proches → n'importe lequel.
  Nouveaux faits de repli (il y en a toujours un) : ouverture du score (« ils ont même mené au score… »), occasions manquées pour un nul, réalisme, défenses.
- Expulsions au pluriel accordées (« 2 expulsions chez vous vous ont coûté le match / vous ont privés de la victoire »).
- Facteur « fraîcheur » : l'écart de forme moyenne n'est présenté comme cause que s'il dépasse 3 points ; sinon « Forme moyenne presque égale (85 contre 83) : vos joueurs étaient plus en jambes ce jour-là » (demande de l'interface).
- Plus jamais de compteur à 0 : « Consigne brutale : vos coups n'ont fait sortir personne, et 1 carton… », « Sortis sur blessure : aucun chez vous, 2 chez eux », « Le mur a tenu : aucun but encaissé », etc. (`nbTxt`).
- `fait.phrase` (le fait seul, en phrase avec majuscule et point), `fait.sens` (+1/−1/0), `fait.titre` ('v','d','decevant','arrache','proches').
- **Test** `node multijoueur/test_pourquoi.js [N=500]` : N matchs vus des deux camps ; vérifie titre/résultat, sens du fait, le fait sur les événements (qui expulsé, qui blessé, qui a marqué, qui a raté), les mots (« chez vous », « votre égalisation »), la typographie, les compteurs à 0, l'écart de forme minime.
  Avant (moteur t4, mêmes règles) : 705 anomalies sur 1 000 explications (sens + typographie). **Après : 0 sur 1 000, 0 sur 4 000 (2 000 matchs).**

## 2. Typographie à la source
`elid(t)` : de un → d'un, de + voyelle → d', de Le/Les → du/des, à Le/Les → au/aux, que + voyelle → qu'. `typoFr(t)` : elid + majuscule en tête de phrase et après un point. `deNom(n)`, `aNom(n)`, `maj1(t)`.
Passés dedans : toutes les sorties d'`expliquerMatch` (phrase, verdict, facteurs, pendant le match, leçon, fait), les 16 gabarits « de/à + nom » du moteur (morts, président, événements de vestiaire, primes…), et tous les `echo` (nouvelles du club).
« 1 buts sur 1 occasion » → `pl`. Vérifié par le test ci-dessus (2 000 matchs).
**Reste pour la gazette (gazette.js)** : phrases qui commencent par le nom du joueur (« un stagiaire slalome… ») : appliquer `maj1()` ou `typoFr()` au texte final (l'agent interface t5 l'a déjà fait pour les cas vus).

## 3. Fatigue : rotation, coach qui compose, alerte utile
Constat : après la J3 (coupe), titulaires à 22–44, remplaçants frais au banc ; « 1 chose à régler » 7 journées sur 10.
- `choisirTitulaires` (clubs humains) fait tourner : un titulaire sous 50 de forme laisse sa place à un remplaçant **≥ 55 et +25 de forme**, du même poste de préférence, qui vaut au moins 72 % du titulaire reposé (`FRAIS`, `planRotation`). Le titulaire sorti passe au repos.
- **Une seule règle** : `epuisesRemplacables` (jeu.js, bouton « Faire tourner » de l'interface t5) appelle maintenant `planRotation` : alerte, « Faire tourner », « Régler comme le coach » et coach automatique disent la même chose.
- `alerteFatigue(S,T)` → `{las, swaps, repos, aRegler, t}` : ce n'est une chose à régler que s'il y a un geste utile ; `appliquerRotation(S,T)`. Aussi dans `reglagesConseilles().rotation`.
- **Coach automatique** (`S.coachAuto`, débutant) : après chaque journée, `coachEntreMatchs` refait compo + entraînement (`compoCoach`) tant que l'entraîneur n'a pas mis un titulaire que le coach n'avait pas choisi (`S.compoCoach`).
- Mesure `simFatigue.js` (12 débutants, saison 1, on ne touche à rien) : journées avec alerte **60 % → 24 %** ; alerte « épuisé » **62 → 1** sur 120 journées. Le reste : « aucun passeur » quand l'unique passeur est blessé (vrai manque d'effectif : prêt/marché).

## 4. Équilibre fin (`sim3b.js` 120 parties × 4 saisons, ±1,5 point ; Orchestre ±2,7)
Réglages : Mur déf. 1,10 → 1,08 ; Orchestre 1,02 +5 %/passe déc. → 1,005 +4 % (texte des paliers mis à jour) ; nains f 65→64, t 49→48 ; gobelins v 66→65, t 49→48 ; prudent `prudMene` 1,35→1,28, `prudEsquive` 1,18→1,13.
| | avant | après |
|---|---|---|
| Mur | 55,1 % | 50,1 % |
| Orchestre | 58,8 % | 55,7 % (n=341, mesuré à 1,01 ; base ensuite ramenée à 1,005) |
| Nains | 51,8 % | 52,3 % |
| Gobelins | 53,9 % | 52,2 % |
| Elfes (non touchés) | 53,9 % | 53,2 % |
| Prudent / normal / brutal | 55,5 / 50,0 / 47,3 | 53,0 / 50,0 / 48,7 |
Cycle des consignes intact (`simC.js 8`) : contre prudent → normal 67 % ; contre normal → brutal 61 % ; contre brutal → prudent 68 %. Moyennes 59,4 / 61,3 / 56,4 (avant 61,8 / 59,9 / 56,3) : prudent n'est plus devant.

## 5. Économie : la prime de match
Choix : une **prime de match** — tout le monde comprend « on paie les joueurs pour qu'ils se défoncent ». +10 de forme aux titulaires au coup d'envoi et +3 % de préparation (comme le vestiaire galvanisé). Prix 25 po, +5 à chaque prime de la saison (remis à zéro). La décision : QUELS matchs (coupe, choc contre le leader, fin de saison, équipe fatiguée), et elle concurrence le président qui investit (stade, encadrement, recrue) : mesuré, un coach qui la verse à chaque conseil ralentit la montée (18 % → 32 % encore en division 4) — c'est un vrai arbitrage court terme / long terme.
- Moteur : `PRIME`, `coutPrime(S,T)`, `primeConseillee(S,T)` (→ `{cout, raison, t}` ou null ; aussi `reglagesConseilles().prime`), `G(S,T).choix.prime` (un coup : remis à false après le match), payée dans le bilan (« Prime de match »), ligne dans le Pourquoi (« La prime de match a fait son effet… »). Ligue : `appliquerOrdres` lit `o.prime`.
- Effet mesuré (`simPrime2.js`, 360 matchs rejoués à l'identique) : score 55,1 → **60,3** sur 100 avec la prime. Suivre le conseil : ~16 primes en 4 saisons, ~120 po dépensées (476 → 353 po en fin de partie).
- Le coach automatique ne la verse pas lui-même (le débutant garde l'argent pour le président).

## 6. Rejouabilité : le défi du peuple (saison 1, solo)
Le peuple dominant du club de départ reçoit un défi qui pousse vers son identité, ajouté à la ligne « Objectif du président » (déjà affichée, avec le compteur) : rien à apprendre.
Orques « Terreur des Tavernes » 6 adversaires sortis sur blessure ; Nains « La Muraille » 5 matchs à 1 but encaissé ou moins ; Elfes « Le Ballet » 23 buts ; Gobelins « Les Fourbes » 2 buts en douce (le pot-de-vin aide) ; Humains « Les Réguliers » 3 victoires d'affilée ; Elfes noirs « La Lame dans l'ombre » 5 adversaires sortis. Tranquille ×0,8, coriace ×1,2. Réussi : +30 po, +3 popularité, nouvelle du club. Aucun hasard tiré.
Réussite avec le coach automatique (`simDefi.js`, 120 saisons) : 35 % (gobelins) à 65 % (nains) ; un joueur qui « joue son peuple » fait mieux.
Idée pour la suite (non faite) : un défi par saison selon la division, et des effectifs de départ plus typés selon la difficulté.

## 7. Solo : le coach automatique monte
Le président signe lui-même la recrue (au lieu de la proposer) quand le club est confié au coach automatique : une par saison au plus (`PRESIDENT.coachMax`), et seulement un vrai renfort (+7 au poste).
`sim3b.js COACH=1`, 120 parties × 5 saisons, part encore en division 4 : **avant 66/58/49/47/48 % → après 61/48/34/20/16 %** (cible ~25 % : un peu en dessous, à la marge du bruit ±3,5). Pas automatique : 61 % restent en division 4 après la saison 1. Rotation seule (sans le président) : 42 %.

## Pour l'agent interface (lignes d'affichage)
1. Onglet Match : interrupteur « Prime de match (`coutPrime(S,moi)` po) : +10 de forme et +3 % » → `G(S,moi).choix.prime=true/false` ; afficher `reglagesConseilles(S,moi).prime.t` comme conseil. Bilan : la ligne « Prime de match » est déjà dans les comptes.
2. Ligue (ligue-ui.js) : ajouter `prime:!!G(S,moi).choix.prime` à l'objet d'ordres envoyé (le serveur le lit dans `appliquerOrdres`).
3. `case'coach'` (jeu.js) : après la compo, `S.compoCoach=idsTit(moi)` (ou appeler `compoCoach(S,moi)`), pour que le coach automatique continue à composer.
4. Fin de saison : `objDernier.defi` = `{ok, nom, v, n, race}` → « Défi « Le Ballet » réussi : 26 buts sur 23 (+30 po, +3 popularité) ».
5. Page Pourquoi : `pq.fait.phrase` si le fait est affiché seul (majuscule et point).

## Tests
OK : test_pourquoi (500 et 2 000 matchs), test_ligue, test_serveur, test_tribune, test_plans_secrets, test_double_chemin, test_draft_auto, test_barnabus, test_bascule (sans argument et ligue.json), 60 parties × 4 saisons sans erreur (`sim3b.js 60 4`), `test_solo.py . --strict --themes stade,fer` (après le correctif de contraste `.m-aff-rev`).
