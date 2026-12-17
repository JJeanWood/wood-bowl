# Labo 10/10, tour 5 — INTERFACE (nuit du 16 au 17 décembre 2026)

Branche `l10e-interface`. Fichiers : `jeu.js`, `style.css`, `gazette.js`, `gazette2.js`, `ligue-ui.js`.
Captures : `/home/claude/captures_t5/` (`av_*` avant, `ap_*`/`ap1_*` après, `t5_*` cas précis, `t5m_*` partie jouée au clic en portable émulé).
Outils : `/home/claude/outils_t5/` — `sonde.py` (16 écrans × 2 largeurs : éléments plus larges que la fenêtre), `sondegz.py` (toutes les pages de 10 gazettes, portable émulé), `a4/partie.py` (le parcours de l'audit 4, avec la largeur de mise en page à chaque étape), `alertes.py` (carnet avant/après « Régler comme le coach »), `pq.py`/`pqjson.py` (page Pourquoi), `relis.js` (5 800 textes de gazette, motifs fautifs), `direct.py` (en-tête pendant le direct).

## 1. Alertes en 390 px
- Avant : dans le carnet, un `li` en flex sans retour à la ligne : le texte écrasé dans ~80 px, « Recruter… » à 357→542 px (la page faisait 542 px de large).
- Après : une ligne d'alerte à plusieurs boutons met le texte sur toute la largeur et les boutons dessous (`li.multi`, `.lb`) ; les boutons peuvent passer à la ligne. Texte court : « Effectif trop court : il manque 5 joueurs valides (Durba, Durbak, Grak et 1 autre, à l'infirmerie). Sans renfort, des stagiaires joueront. Pour commencer : » + boutons (le détail est dans le `title` des boutons). Avec 1 joueur manquant : « Une seule touche suffit : ».
- Le « · » orphelin sous « N choses à régler » : la ligne est en flex qui passe à la ligne, plus de séparateur.
- Sonde (16 écrans × 390 et 1280, + 10 gazettes toutes pages en portable émulé, + parcours de l'audit) : **0 élément qui dépasse**.

## 2. Page « Pourquoi ? »
- La page faisait 438 px en portable : la page qui tourne (animation `translateX(40px)`) élargissait la mise en page et la barre du bas sortait de l'écran. La gazette est maintenant dans `.gz-cadre` (`overflow-x:clip`). Mesuré : 438 → 390 à chaque journée du parcours de l'audit.
- Nouvelle page (`pageQuoi`, numéros avec `g.bref` ; les anciens gardent la leur) : une seule mention par fait, une seule unité (chances sur 100), l'essentiel d'abord :
  phrase → « sur 100 matchs : 38 victoires · 31 nuls · 31 défaites » → le tournant → ce qui a pesé (du plus lourd au plus léger, sans le tournant, étiquette « votre choix ») → vos choix sur le terrain (sans ce que la liste a déjà dit) → pendant le match → la leçon (une fois) → la buvette (seulement ce qui est neuf, grâce à `g.analyseK`, la nature de chaque ligne de l'analyse).
- Les « +8 % » disparaissent des textes (`sansPct`) : le chiffre en chances est à côté. Avant (J1 de l'audit) : phrase ×2, duel des plans ×5, composition ×3–4 ; après : 1 chacun.
- Tournant : faute de choix qui pèse, le fait le plus lourd (un « −3 fraîcheur » n'est plus le tournant quand le talent pèse −12).

## 3. Textes
- « …on râle. entre A et B » : un titre déjà fini ne reçoit plus de suffixe (le tirage a lieu quand même : hasard inchangé).
- « Seulement 1 titulaires », « 1 buts marqués », « 1 points », « 🏅 1 matchs » : accordés.
- Halfelins : retirés de la consigne brutale, des alliances (aide et guide) et des listes d'états (Banquet, Garde-manger, Nid), et de l'horoscope, tant que `PEUPLES_EN_PAUSE`.
- Relecture sur 5 843 textes de gazette : « le but de un stagiaire » (6) → « d'un stagiaire », minuscule en début de phrase (« un stagiaire quitte… », « Hier, par exemple. un évacué ») → majuscule, « un stagiaire est évacuée » → masculin. Restent des faux positifs (« siffle... une faute », « 0 blessé »).

## 4. En-tête pendant le direct
`instantane().ent` (or, rang, journée) avant le match ; pendant le direct l'en-tête affiche ces valeurs et « Journée 4 · en direct ». Mesuré : avant 90 po · 2e, pendant 90 po · 2e (le moteur a déjà 91), après 91 po. En ligue : la même chose depuis l'instantané de l'appareil (seulement si on n'a manqué qu'un match).

## 5. Rond « COGNEUR »
Police 10,5 px, centrée, plus rognée ; « N° 1 » ne passe plus à la ligne.

## 6. « Choses à régler » utiles, et le geste qui règle tout
- Mesure `alertes.py` (graine 11, 9 journées, on ne touche qu'à « Régler comme le coach ») : avant, après le coach il restait une alerte « épuisés » 6 journées sur 9 (formes 5, 5, 16, 20 !) et « Aucun passeur » sans passeur valide. Après : **0 alerte après le coach, sauf l'effectif trop court (qui demande de l'or)**.
- `faireTourner` : un titulaire épuisé (< 50) cède sa place au remplaçant valide le plus frais du même poste (≥ 55 et +25 de forme). Bouton « Faire tourner » dans l'alerte, et « Régler comme le coach » le fait aussi. L'alerte n'apparaît que s'il y a mieux sur le banc. Composition seulement : en ligue, partie au serveur comme toute composition.
- « Aucun passeur titulaire » sans passeur valide → simple conseil avec « Marché ».
- Plus de double alerte « Effectif à compléter » + « Seulement 5 titulaires » ; la lettre compte dans « N choses à régler ».
- Si l'agent moteur rend `choisirTitulaires` plus malin, `faireTourner` devient sans effet (rien à faire tourner) : pas de conflit.

## 7. Bonus : « À revoir » dans l'album
En tête de l'album du club (jamais sur la fiche) : le plus beau match d'un joueur rejoué en 3 lignes du récit (minutes, buts surlignés). Toucher l'étoile ★ d'une carte change de joueur. En solo, les lignes sont mises de côté le jour du match (`S.revoir`, facultatif, les gazettes ne gardent que 14 numéros) ; en ligue, prises dans les numéros reçus.

## Tests
`test_solo.py . --strict --themes stade,fer` OK · `test_ecrans.py` OK · `test_ligue` OK (une erreur de ma part corrigée en route : variable `K` qui masquait `K` du moteur dans `analyse`) · `test_plans_secrets`, `test_serveur`, `test_tribune`, `test_double_chemin`, `test_draft_auto`, `test_barnabus` OK · `test_bascule.js` sans argument et `ligue.json` OK.
Résultats des matchs : inchangés par l'interface (gazette : les tirages de texte gardent leur ordre). « Régler comme le coach » fait désormais tourner les épuisés : les matchs d'un joueur qui s'en sert changent (en mieux).

## Reste / pour l'agent moteur
- Textes du moteur vus sur la page Pourquoi : « Forme : 85 chez vous, 83 chez eux. Vos joueurs étaient plus fatigués » (contradiction), « Consigne brutale : ils ont hésité (0 adversaire sorti), mais 0 carton et 1 blessé… : ça a répondu ».
- « Seulement N titulaires » reste une alerte même quand le lancement complète tout seul (décision du tour 2 : jamais de faux « prête »).
