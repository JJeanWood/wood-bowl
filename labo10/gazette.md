# Chantier GAZETTE & RÉCIT (nuit « Labo 10/10 », 17/12)

Branche `l10-gazette`. Fichiers touchés : `gazette2.js` (l'essentiel), `gazette.js` (rien de structurel), `jeu.js` (affichage de la gazette, regroupé en un bloc « LABO 10/10 » juste avant `vueGazette`, plus 2 retouches d'une ligne), `style.css` (un bloc ajouté à la fin).

## Constat (mesuré avant)
- La une faisait **1 636 px** de haut sur un portable 390 × 844 (≈ 2,5 écrans, 229 mots) : au premier écran on ne voyait que le titre, le score et le haut de la photo. « Vos choix ont compté » et « Le tournant » étaient tout en bas.
- 11 pages par numéro, dans un ordre fixe : rien ne signalait ce qui était nouveau (coupe, carnet noir, feuilleton…).
- Répétition (20 parties × 3 saisons, phrases d'une même saison) : **36,4 %** des phrases « de plume » (récit, billets, horoscope, courrier, verdicts) apparaissaient plus d'une fois dans la saison ; 537 phrases distinctes par saison. L'horoscope n'avait que 20 prédictions pour 6 par numéro, le Vieux Gaspard 2 détails par cas, le courrier 2 à 3 lettres par sujet.
- Les feuilletons (`recits.js`) n'existaient que sur la branche `labo` : 0 numéro sur 10 en avait sur `main`.
- Le « pourquoi » existait (page 2) mais il fallait aller le chercher.

## Ce qui a été fait
1. **La une en un écran** (`uneBrefHTML`, données `g.bref` fabriquées dans `gazette2.js`) : titre, score, puis un encadré « Votre match » en trois lignes (résultat, votre héros ou héroïne avec son surnom s'il en a un, le coup dur ou « infirmerie vide »), la photo du joueur du match gardée en vignette à gauche (choix de Juju du 15/12 : la photo reste sous le score, en plus petit), puis **« Pourquoi, en une phrase »** (bouton vers la page Pourquoi ?), avec « Vos choix : 2 ont payé, 1 a coûté ». Morts, reliques de Krom, sommaire et carnet suivent. La devise du journal est masquée sur cette une compacte.
   - La phrase vient d'`expliquerMatch` (rien d'inventé) : le facteur qui a le plus pesé dans le sens du résultat ; si le résultat était improbable (< 30 %), la cause racontée est ce qui s'est passé sur le terrain (expulsion, civières, réalisme devant le but), « alors que » le facteur qui vous donnait favori. Si une fonction `pourquoiPlan(S,res,i)` existe (chantier moteur), sa phrase s'ajoute dessous ; sinon rien (testé avec `typeof`).
   - En ligue, `g.bref` est dans la gazette de CHAQUE club, pour lui seul : aucun plan n'est dévoilé à un autre club.
2. **Sommaire classé par intérêt** (`classerPages`, `interetPage`) : la une, puis « Pourquoi ? » (toujours en page 2, le guide en dépend), puis les autres pages triées (carnet noir, palmarès, Semaine du Gourdin, coupe vous concernant, huissiers, feuilleton qui vous touche, lettre d'un ami… passent devant). Sur la une, « Dans ce numéro » montre les 4 premières avec une accroche et une étiquette **Nouveau** ; les onglets des pages nouvelles portent un point « • ». Toutes les pages restent accessibles.
   - « Vos choix ont compté », « Le tournant » et l'historique du duel passent en tête de la page « Pourquoi ? ».
   - Les anciens numéros (sans `g.bref`) gardent l'ancienne une.
3. **Feuilletons et rivalités activés** : `recits.js` du Labo est intégré à la fin de `gazette2.js` (pas de nouveau `<script>`, donc rien à changer dans `index.html`, `sw.js`, `construire.js` ni les tests). Tous les branchements existaient déjà sur `main` (`suitesRecits`, `recitsGazette`, `blocRevanche`, `rivalitesHTML`). En ligue, les rivalités entre amis naissent de la même façon (vedette blessée, deux défaites, match perdu d'un rien) et la revanche paie une petite prime (déjà prévue par `T._rev` dans le moteur).
4. **Le carnet du club** (`gzCarnet`) sur la une : premier but (version spéciale pour un jeune de 21 ans ou moins), 10/25/50 buts, 50/100 matchs (les jalons du moteur, réécrits avec des variantes et retirés de l'infirmerie pour ne pas faire doublon), retour après 3 matchs ou plus d'infirmerie, **dernière journée d'un vétéran qui a annoncé sa retraite** (vrai : `p.retraite` part à coup sûr à l'intersaison), record de buts de l'histoire du club (d'après l'album), surnom gagné.
5. **Les surnoms** (`p.surnom`, attachement, aucune règle) : triplé, 3 adversaires sortis, 10 sur 10, 3 passes décisives ou 25e but sous le maillot. Une fois donné, il ne change plus ; jamais deux fois le même dans un club ; au féminin pour les joueuses. Visible sur la carte (bandeau du nom), dans les notes et sur la une.
6. **Moins de répétitions** : horoscope 20 → 60 prédictions, Vieux Gaspard (débuts, cœurs, détails, fins) et courrier élargis ; tirage « sans remise » (`gzTire`, mémoire `S.memoG`) : une tournure ne revient qu'après épuisement de sa réserve. Les phrases les plus fréquentes du « Pourquoi ? » (marquage, atouts, domicile, verdicts) ont 3 à 6 variantes de même sens (`gzVarie`).

Tout le nouveau hasard passe par `hasardDe` / la graine propre des rubriques : le moteur ne tire aucun nombre de plus. Données nouvelles : `p.surnom`, `S.memoG`, `S.recits.car` (facultatives : les anciennes sauvegardes se chargent telles quelles, `migrer()` n'a rien à faire).

## Mesures avant → après
| Mesure | Avant | Après |
|---|---|---|
| Hauteur de la une (390 × 844) | 1 636 px | ≈ 1 010 px, l'essentiel (titre, score, 3 lignes, pourquoi) dans le 1er écran |
| Mots sur la une | 229 | 187 |
| Phrases « de plume » distinctes par saison | 537 | 718 |
| Taux de répétition (plume) dans une saison | 36,4 % | 17,1 % |
| Taux de répétition (tout le texte) | 36,5 % | 27,2 % |
| Numéros avec une explication du résultat sur la une | 0 % (page 2 seulement) | 99 % (1 % : matchs sans feuille de notes, ancienne une) |
| Numéros avec feuilleton / rivalité | 0 % | 93 % (61 % qui concernent votre club) |
| Numéros avec un moment du carnet du club | – | 36 % |
| Surnoms gagnés | – | ≈ 0,7 par club et par saison |
Phrase « pourquoi » : 83 caractères en moyenne (157 au plus).

Captures 390 × 844 : `/home/claude/captures_gazette/avant_*.png` et `apres_*.png`.

## Tests
- 20 parties × 3 saisons (solo) sans erreur.
- `test_solo.py --strict --themes stade,fer`, `test_ecrans.py`, `test_ligue.js`, `test_bascule.js ligue.json`, `test_serveur.js`, `test_double_chemin.js` : OK.
- `test_non_regression.js` : différences voulues. Les scores des matchs sont identiques sur toute la première saison ; ensuite les primes de revanche des feuilletons (quelques po, +1/+2 de ferveur) changent un peu les caisses, donc les achats, donc la suite.

## Pour la fusion
- `index.html` : rien à ajouter (recits est dans `gazette2.js`).
- `jeu.js` : bloc « LABO 10/10 » avant `vueGazette` ; dans `pagesGazette`, la variable `BREF` ; une ligne dans la fiche (`bandeau-nom` : le surnom) et une dans la page des notes.
- `style.css` : bloc à la fin (« LABO 10/10, chantier gazette »).

## Ce qui reste
- Les surnoms ne sont donnés qu'aux joueurs des clubs humains (l'ordinateur n'en a pas).
- « Ses grands moments » sur la fiche reste refusé : rien n'a été remis.
- On pourrait faire lire le carnet dans le récit du match (« Brok, “le Fossoyeur”, remet ça ») : non fait, pour ne pas toucher aux gabarits qui consomment le hasard du moteur.
