# Labo 10/10, tour 3 — INTERFACE (nuit du 16 au 17 décembre 2026)

Branche `l10c-interface`. Fichiers : `jeu.js`, `ligue-ui.js`, `gazette2.js`, `style.css`, `multijoueur/test_ecrans.py` ; **petits changements moteur/ligue** (voir 4 et 1).
Captures 390 × 844 : `/home/claude/captures_t3/` (solo : `solo_*`, `p_*` ; ligue : `ligue/ecran_lg_*`). Outils : `/home/claude/outils_t3/`.

## 1. « Régler comme le coach » = `reglagesConseilles`
- `conseilCoach()` (jeu.js) : consigne et plan de `reglagesConseilles` ; avec un stratège, le plan est celui de sa ligne « Pour les contrer » (`planStratege`, même fonction que l'affichage : bouton, rapport et roue disent la même chose). Le message du coach dit pourquoi (« brutal (leurs joueurs sont frêles), plan pressing (d'après ce que l'éclaireur a vu de leur jeu) »).
- **Moteur (1 ligne)** : `reglagesConseilles` prend d'abord la consigne du **stratège** (`rc.conseil`, s'il parle du bon adversaire), puis l'éclaireur. Raison : suivre le stratège donne son bonus de préparation (`K.plan`) ; avant, le bouton pouvait le contredire. Nouveau champ `consSource`. Mesure (`simEco`, 20 × 5, profil « conseillé ») : 5 % encore en division 4 après S5 (tour 2 : 10 % sur 40 parties).
- **Débutant** : un club neuf a `S.coachAuto=true` : tant que le joueur ne touche ni au plan ni à la consigne, le coach les règle à chaque journée (`coachDefaut`, à l'affichage de l'onglet Match et au lancement). Toucher l'un des deux rend la main ; « Régler comme le coach » la redonne. Solo seulement (en ligue, le bouton marche, pas l'automatisme). Anciennes sauvegardes : rien ne change (pas de `coachAuto`).

## 2. Consignes : QUAND chacune est la bonne
Textes alignés sur moteur2.md § 3 et sur l'éclaireur/stratège : prudent = favori, face à des brutes, ou pour tenir la saison (−11 % en attaque, 35 % de coups en moins) ; normal = contre nains/orques ; brutal = contre les frêles ou en outsider, pas toute la saison. Mis à jour : `CONSIGNES`, deux entrées du lexique/guide, la notion « La consigne », le tutoriel (« Conseil d'ancien » disait l'inverse ; −6 % → −11 %). Sous la consigne : « L'éclaireur conseille : brutal (leurs joueurs sont frêles). Appliquer » ou « Votre stratège conseille… », le même conseil que le bouton.

## 3. Plan d'un ami : « plan tenu secret »
- Roue « Leurs derniers matchs » : réaffichée pour un ami, avec « plan tenu secret » (le test du tour 2 `estH` ne reconnaissait pas un ami dans l'état reconstruit : `clubAmi`).
- Stratège : « Leur plan est tenu secret : il le devine à leur jeu » ; ses traces sans plan écrivent « un plan tenu secret ».
- `vueEquilibre` (commissaire) : colonne des plans tirée de `plansSaison` (bilan anonyme) + une ligne qui l'explique.

## 4. Le président s'impatiente (réglage « Le président et la caisse », ⚙ du club)
- **Il prévient et propose** (défaut) : avertissement, puis encadrement ou stade automatiques ; une **recrue seulement avec accord** (« Cette semaine » : « D'accord » → la fiche d'achat habituelle, « Non merci »). Sans réponse avant le match suivant, il passera au stade la fois d'après.
- **Il investit seul** (solo) : comme au tour 2. **Laissez-moi gérer la caisse** : `presNon`.
- Lignes claires : dans « Cette semaine » (il s'impatiente / il propose / il a investi : quoi), dans les nouvelles du vestiaire, et une brève dans le carnet du club de la gazette (« Le président a sorti le chéquier : … »).
- **Moteur** : `presidentUnAchat` → proposition `g.presProp` sauf `g.presAuto` ; `presRefus`. **Ligue** : geste `president` (ligue.js, 1 cas) ; `construireSolo` copie `presNon`, `presN`, `president`, `presAvert`.
- Coût mesuré (`simEco`, 20 × 5, club passif qui ne répond jamais) : 50 % encore en division 4 après S5 (« investit seul » : 15 %) ; caisse contenue (≈ 450 po en S5). Un joueur qui accepte retrouve l'effet du tour 2. C'est le prix du contrôle laissé à Juju.

## 5. Vérifié à l'œil
Onglet Match, carnet, gazette, équipe, réglages (solo) ; match, équipe, réglages (ligue). Corrigé au passage : les « bruits des boutons » élargissaient la page sur portable (626 px) : grille de 3.

## Tests
`test_solo.py . --strict --themes stade,fer`, `test_ecrans.py` (+ 3 vérifications : plan d'ami secret, 2 choix du président, réglage gardé au serveur), `test_ligue`, `test_plans_secrets`, `test_serveur`, `test_tribune`, `test_double_chemin`, `test_draft_auto`, `test_barnabus`, `test_bascule.js` (sans argument et `ligue.json`) : tout passe.

## Reste
- En ligue, `S.hist` n'est pas renuméroté par `construireSolo` (seul `histCal` l'est) : `derniersPlans`/l'éclaireur peuvent se tromper de club pour l'adversaire qui porte l'ancien numéro du mien (déjà là avant).
- L'automatisme « débutant » n'existe pas en ligue (il faudrait envoyer les ordres à chaque journée).
- La proposition du président est dans « Cette semaine » repliée (« +N conseils ») : pas une alerte.
