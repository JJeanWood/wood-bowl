# Labo 10/10 — chantier MOTEUR & LIGUE, tour 4 (nuit du 16 au 17 décembre)

Branche `l10d-moteur`. Fichiers : `moteur.js`, `ligue.js` (1 ligne), outils `labo10/mesures2/mesure_ia_phases.js`, `simC.js`.
Rien dans `jeu.js`, `gazette*.js`, `style.css`, `ligue-ui.js` : lignes d'affichage à faire en fin de fichier.
Les résultats des matchs changent (voulu) : `test_non_regression.js` échouera contre l'ancien moteur.

## 1. L'ordinateur en ligue ne s'effondre plus
Cause : les amis gagnent en force par ce que la note des titulaires ne voit pas (légendes, encadrement, stade, stratège). En fin de saison 2, l'ordinateur avait de MEILLEURES notes (84 contre 79) et gagnait 25 %.
- `retardIA(S,T)` : ses `IA_FAIRPLAY.memo`=10 derniers matchs contre des amis ; s'il gagne moins de `vise`=38 %, il vise plus haut (`pente` 60, de −4 à +10 points) ; s'il gagne trop, il vise plus bas.
- `renfortEteIA` : cible + retard, 3 recrues l'été (`nbEte`), toutes les 2 journées en saison (`tous`), une de plus si retard ≥ 3.
- `optsIA` : en retard, son entraîneur prépare mieux le match (`o.plan` +1,2 % par point, 8 % au plus), comme le bonus d'un stratège.
- `ligue.js` : départ des sparring-partners −7…−2 (au lieu de −4…0).

| `mesure_ia_phases.js` 16 ligues × 3 saisons | S1 début | S1 fin | S2 début | S2 fin | S3 début | S3 fin | total |
|---|---|---|---|---|---|---|---|
| avant | 49 % | 40 % | 36 % | **25 %** | 30 % | 32 % | 34 % |
| après | 51 % | 38 % | 43 % | 34 % | 37 % | 40 % | 39 % |
Tranches de ~110 matchs : bruit ±5 points. La chute est enrayée ; « début S1 » reste un peu haut (amis au pilote automatique).

## 2. Consignes : un cycle, chacune gagne nettement quelque part
**Prudent bat brutal, brutal bat normal, normal bat prudent** (`CONS_K`, `simC.js` 8 × 10 graines, score V=1 N=0,5) :

| Situation | Prudent | Normal | Brutal | Écart | Meilleure |
|---|---|---|---|---|---|
| Ils jouent brutal | **72** | 54 | 59 | 18 | prudent |
| Ils jouent prudent | 60 | **67** | 47 | 20 | normal |
| Ils jouent normal | 54 | 58 | **62** | 9 | brutal |
| Adversaire frêle (≥3 elfes/gobelins) | 55 | 57 | **68** | 13 | brutal |
| Adversaire dur (≥3 nains/orques) | 57 | **64** | 59 | 7 | normal |
| Outsider (contre normal) | 13 | 12 | **20** | 8 | brutal |
| Favori | **82** | 76 | 77 | 6 | prudent |
Avant : brutal meilleur 7 fois sur 9 (52/50/43). Mécanique : prudent ferme la boutique quand il mène (déf. ×1,35, attaque ×0,96 seulement), esquive les brutes (déf. ×1,18, arbitre ×3,5 sur leurs coups) mais −14 % d'attaque tant qu'il ne mène pas, et 3 durs enfoncent sa défense (×0,93) ; brutal : défense ×0,92, rage quand il est mené (+12 % d'attaque), cartons plus visibles (0,22 → 0,30) : **0,26 expulsion par match (0,11 avant), 2 cartons par match contre une équipe prudente** ; intimidation selon les frêles (−4,5 % chacun) et les durs (+3 % d'attaque pour eux).
Éclaireur (`rapportEclaireur`, nouvelle `habitudeConsigne`) et stratège (`conseilIdeal`) suivent le cycle. Chaque conseil a un libellé court `.c` → `reglagesConseilles().pourquoiCourt`.

## 3. Formations et peuples (120 parties × 4 saisons, `sim3`)
Formations 44,5 – 56,6 % (Nuée 50,2, Pressing 49,6 ; Orchestre 56,6 sur 318 matchs, Curée 44,5). Peuples : elfes 53,5 (base v 61→59, t 63→61), nains 52,5 (f 67→65, t 50→49), gobelins 53,0, orques 48,5 ; humains/elfes noirs non touchés. Bruit de mesure ±2.

## 4–5. Hasard et explication
- `MATCH_K.bruit` 0,28 → 0,25 : favori 10–20 % plus fort perd **15,9 %** (17,8), gagne 67,5 %.
- `expliquerMatch` renvoie `.phrase` (résumé fiable : attendu → arrivé → un fait), `.fait` {k,t}, `.surprise`. Ex. « Match nul décevant : vous étiez favoris (61 chances sur 100 de gagner) ; leur égalisation, signée Dagny la Têtue à la 72e minute. » `faitDuMatch` : expulsion, blessure grave, doublé/triplé, plan contré, arbitre, occasions manquées, réalisme, à défaut le but décisif nommé (150 matchs testés : toujours un fait).

## 6. Effectif trop court
`solutionEffectif(S,T)` → `{manque, valides, absents, phrase, options:[{k:'banc'|'pret'|'marche', id, nom, prix, t}]}` (null si complet) ; `appliquerSolutionEffectif(S,T,opt)` fait banc et prêt ; aussi dans `reglagesConseilles().effectif`.

## 7. Graine en solo
`avecGraine` enveloppe `jouerJournee`, `preparerJournee`, `passerIntersaison`, `nouvelleSaison` : hasard tiré de `S.graine` + saison + journée (seulement si R n'est pas déjà semé : serveur et tests inchangés). Même sauvegarde → même résultat (vérifié 3 fois). `migrer()` donne aux anciennes sauvegardes une graine tirée de la partie (la même à chaque chargement). Reste au hasard libre : ce que jeu.js tire hors de ces 4 fonctions (achats, chineur…).

## 8. « Plan tenu secret » de l'ordinateur à l'amical
Source : `gazette.js` l. 7, `planCache` masque tout le monde dès que `S.amicalMasque`. Corrigé dans moteur.js (`expliquerMatch` plan/duel). **À faire dans gazette.js** : `const planCache=(S,T)=>!!(S&&(S.amicalMasque||S.multi)&&T&&typeof estH==='function'&&estH(T));`

## Pour l'agent interface
1. Onglet Match : `reglagesConseilles(S,moi).effectif` → afficher `.phrase` + un bouton par `options` (`banc`/`pret` : `appliquerSolutionEffectif`, `marche` : l'achat habituel).
2. `conseilCoach` : `pqC = rc.pourquoiCourt` au lieu de `COURT_CONS`.
3. Gazette (`gzRaison`) et « Pourquoi ? » : afficher `pq.phrase` en tête (remplace « le ballon a rebondi… »).
4. `CONSIGNES` : prudent « fort contre les brutes et pour garder une avance, timide tant qu'on ne mène pas » ; normal « le bon choix contre une équipe prudente ou des durs à cuire » ; brutal « contre une équipe normale, des frêles, ou en outsider ; chaque carton coûte un joueur ».
5. `style.css` `.gp-m` : fond rgb(224,65,42) trop clair (4,23) → `#c0392b`. `test_solo.py --strict` le signale désormais (l'état du marché a changé).

## Tests
OK : test_ligue, test_serveur, test_tribune, test_plans_secrets, test_double_chemin, test_draft_auto, test_barnabus, test_bascule (sans argument et ligue.json), 60 parties × 4 saisons. test_solo.py --strict : 1 contraste (point 5 ci-dessus).
