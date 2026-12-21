# Labo 10/10, tour 4 — INTERFACE & GAZETTE (nuit du 16 au 17 décembre 2026)

Branche `l10d-interface` (fusionnée avec `labo-10` après le moteur du tour 4). Fichiers : `jeu.js`, `style.css`, `gazette.js`, `gazette2.js`.
Captures 390 × 844 et 1280 × 800 : `/home/claude/captures_t4/` (`t4_*` partie jouée au clic, J1–J6 ; `fin_*` après fusion ; `cas_*` découverte, médaille, effectif court).
Outils : `/home/claude/outils_t4/partie.py` (joue N journées en cliquant, compte les gestes obligatoires, vérifie que rien ne couvre l'en-tête), `cas.py`, `genre.js` (copie dans `labo10/mesures2/t4_genre.js`).

## 1. Un seul geste après un match
Avant (audit, J1) : « Votre plan progresse » → « Ils ont progressé » → médaille → bulle : 3 à 4 fenêtres. Mesure `partie.py` avant : 3 gestes en J1, 2 ensuite.
Après : **une fenêtre « Retour au vestiaire »**, un bouton « Au boulot ! » (`vueRetour`, jeu.js). Le plus beau moment garde sa mise en scène en tête (signature découverte, sinon palier de plan) ; le reste suit en petit dans la même fenêtre : autres découvertes, paliers, barres d'expérience, **médailles**, 5 progrès de la semaine au plus (« Et N autres »). Le bouton reste collé en bas (on peut faire défiler). Mesure après : **1 geste à chaque journée** (J1–J6, deux largeurs).
- Un jour de **décès**, l'avis de décès est le seul geste : le retour au vestiaire ne s'ouvre pas par-dessus et se referme avec lui (pas de fête un jour de deuil).
- `suiteOk`/`decouvOk` ferment tout (`fermerRetour`) : le test d'écrans qui touche `suiteOk` marche toujours.

## 2. Rien ne recouvre l'en-tête, les aides se replient seules
- **Médaille hors match** : bandeau en bas d'écran (plus en haut : la boîte faisait 195 px de large, 6 lignes, à cause de `left:50%`), large, qui **s'en va seul après 6 s** ; il laisse passer les touchers (seul ✕ est cliquable). Vérifié : en-tête libre aux deux largeurs, bandeau parti après 7 s.
- **Aides vues une fois** (`aideUneFois`, `aideCourante`) : une astuce ou une carte de Barnabus reste sur l'écran où on l'a découverte (le temps de lire ou de toucher « Compris ») et ne revient plus quand on change d'écran ou de page. L'astuce « Touchez le nom d'un joueur adverse… » n'apparaît plus que sur la une du premier numéro qui la montre (avant : en haut de chaque page, tous les numéros). Les cartes « Les signatures » (J2–J3), « Les ordres » (J4–J5), les notions et « Saison découverte terminée » sont notées vues dès leur premier affichage : une par visite d'écran, plus de carte qui traîne 2 journées. Ligue : même mécanisme (`marquerNotionVue` écrit dans `wb-notionsL:<ligue>`).

## 3. Accords au féminin (gazette)
- `auFeminin` : « qu'il » → « qu'elle » (« qui jure qu'il visait »), « le même joueur » → « la même joueuse », « le/du joueur » ; plus d'accord après « avoir » (« elle a retrouvé du temps de jeu », avant « a retrouvée ») ; « content » s'accorde.
- `accordsFem` (passe finale de toute la gazette) : une phrase sans nom qui commence par « Il » parle du **sujet de la phrase d'avant** (ou de sa dernière proposition après « ; ») quand c'est sûr : « X se fait plier par Y. **Elle** ne sera plus jamais tout à fait **la même joueuse**. », « A lance ; B n'a qu'à courir. **Elle** court. **Elle** marque. », « X avait Y pour mission. **Elle** l'a remplie… ». Les « Il était temps », « Il reste… » ne bougent pas.
- `gzBref` : « sont tombées » si toutes sont des joueuses.
- jeu.js (hors gazette) : puces, tampons et bulles d'état accordés (Blessée, Suspendue, Épuisée, Fatiguée, Absente, « elle manquera », « la remettra »…).
- Mesure (`t4_genre.js`, 20 parties × 3 saisons, ~22 000 chaînes) : phrases où seules des joueuses sont nommées avec un masculin (il, qu'il, -il, le même joueur, sont tombés) **11 → 0** ; « Il » après une phrase dont le sujet est une joueuse **5 → 0** (reste 1 faux positif du détecteur). Contrôle élargi (blessé, seul, joueur…) : 30 signalements, tous corrects à la relecture (« X a blessé Y », « 1 autre blessé », « un stagiaire, seul au monde »).
- Textes venus de moteur.js qui passent par la gazette (corrigés par la passe finale, pas à la source) : infirmerie (« blessé, encore N matchs », « a retrouvé du temps de jeu : il est de nouveau content »), « Votre joueur X était cogné », phrase `pq.phrase` (« ils avez fini à bout de bras » → « ils ont » : corrigé à l'affichage, **à corriger dans `faitDuMatch`**).

## 4. Infirmerie
`gzBref` : sans nouveau blessé mais avec des pensionnaires, plus de « Infirmerie vide / Aucun blessé » : « Personne de plus sur civière. À l'infirmerie, on attend toujours le retour de Barduk Enclume. » (`GZ_COUP_OK2`, 3 tournures).

## 5. Pourquoi, en une phrase
`gzRaison` prend `pq.phrase` du moteur (attendu → arrivé → un fait) ; repli sans moteur : un nul parle de l'écart attendu/obtenu (« vous étiez favoris (61 chances sur 100 de gagner, 15 de perdre), ils ont tenu bon »), jamais d'un facteur pris au hasard. Page « Pourquoi ? » : la phrase en tête (`.pq-phrase`, liseré rouge si surprise), le verdict générique n'est plus répété.

## 6. Effectif trop court
`alerteEffectif` (« Cette semaine », conseils, écran Équipe) : la phrase de `solutionEffectif` + **un bouton par option** : banc → `appliquerSolutionEffectif` (geste `solEff`), prêt → `emprunter` (le geste du prêt d'urgence, routé au serveur en ligue), marché → `acheter` (fiche d'achat habituelle). Sans moteur : prêt d'urgence + « Au marché ». Vérifié (cas.py) : « Emprunter Snik (6 po) · Recruter Gontran (14 po) ».

## 7. Vedettes d'en face qu'on aime détester
`gzSurnomH` (gazette2.js) : un adversaire qui marque 2 buts contre vous, sort 2 des vôtres ou a 9/10 reçoit un surnom de **vos** tribunes (`p.surnomsH[votre club]`, le sien intact) : « le Cauchemar », « la Peste », « la Bouchère d'en face », « l'Insupportable »… Il apparaît dans le carnet du club (« La buvette a voté… On le hait cordialement »), à l'avant-match (« Leur danger numéro un : X, « le Cauchemar » pour nos tribunes » / « Il y aura aussi X : préparez les sifflets ») et, en solo, à sa première mention dans le récit (en ligue le récit est commun : seulement carnet et avant-match). Aucune règle, hasard à part (`hasardDe`).

## 8. « Un autre plan, tenu secret »
`planCache` (gazette.js) : seulement pour un club **humain** en ligue (amical compris), jamais l'ordinateur, jamais en solo. Mesure (4 ligues × 14 journées) : mi-temps de l'ordinateur « tenu secret » 1 → 0 ; solo 200 numéros : 0.

## Après fusion du moteur t4
`pourquoiCourt` remplace `COURT_CONS` dans le message du coach ; `CONSIGNES`, lexique, notion et tutoriel suivent le cycle (prudent > brutal > normal > prudent ; brutal contre normal, frêles, outsider) ; `.gp-m` en `#c0392b` (contraste).

## Tests
`test_solo.py . --strict --themes stade,fer` OK · `test_ecrans.py` OK · `test_ligue`, `test_plans_secrets`, `test_serveur`, `test_tribune`, `test_double_chemin`, `test_draft_auto`, `test_barnabus` OK · `test_bascule.js` (sans argument et `ligue.json`) OK.

## Reste
- Décès + retour au vestiaire : le retour peut s'afficher 0,6 s avant l'avis de décès (il disparaît alors sans geste).
- Le bandeau de médaille passe 6 s au-dessus du bouton « Jouer » (les touchers le traversent).
- Moteur : « ils avez » dans `faitDuMatch` ; les textes masculins de l'infirmerie à la source.
