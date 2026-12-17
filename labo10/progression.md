# Vitesse de progression (17/12, étape 3 — PROPOSITION, Juju décide)

Constat des amis : des joueurs beaucoup trop forts après une saison, des gains de +5 à +8 d'un coup, puis plus moyen de progresser.
Cause : à l'entraînement, le gain d'une séance valait « (plafond − note) / 4 », entre 1 et 5, puis s'AJOUTAIENT des +1 (humain 1 fois sur 2, jeune 4 fois sur 10, parrain, vedette, mentor…). Un joueur loin de son plafond prenait +5 à +8 par séance et touchait son plafond en une saison ; ensuite, plus rien.

## Réglage proposé (moteur.js, `PROG_K`, `gainEntr`)
- Les plafonds et potentiels NE CHANGENT PAS ; aucun joueur existant n'est retouché.
- Gain attendu d'une séance : `e = 1,5 × staff/terrain × min(1, reste / 12) × bonus` ; les bonus se MULTIPLIENT (humain ×1,2, vedette ×1,2, mentor ×1,4, jeune ≤ 22 ans ×1,25, parrain ×1,2, philosophie Formation ×1,3 / Vitrine ×0,8, loi des jeunes ×1,6, 28 ans ×0,85, 30 ans ×0,65).
- Gain réel : e arrondi au hasard (1,3 → +1 sept fois sur dix, +2 trois fois sur dix), au plus +4 (`PROG_K.max`), jamais au-delà du plafond.
- Près du plafond (moins de 12 points), on ralentit : un joueur continue de monter sur plusieurs saisons au lieu de buter d'un coup.
- Stages : note +2 à +4 (avant +4 à +7), raté +1 (avant +3), talent sans capacité +3 à +5 (avant +5 à +8) ; les plafonds montent comme avant. Textes du stage mis à jour.
- `PROG_K.on=false` remet l'ancien calcul (pour comparer ou revenir en arrière).

## Mesures (`node labo10/mesure_progression.js . 6` : 6 parties solo × 3 saisons ; 3 ligues de 6 amis au pilote automatique × 2 saisons)
Fichiers : `mesure_progression_avant.txt`, `mesure_progression_apres.txt`.

| | Avant | Après |
|---|---|---|
| Ligue — gains par séance | +1 39 %, +2 22 %, +3 12 %, +4 8 %, **+5 à +8 : 19 %** | **+1 63 %, +2 33 %, +3 4 %**, +4 < 1 % |
| Ligue — saison 1 : note au poste | **+9,5** | **+6,2** |
| Ligue — saison 1 : cadres gagnés (2 cadres ou plus) | +1,1 (32 %) | +0,7 (6 %) |
| Ligue — saison 1 : cadre moyen | Bronze 1,65 → Argent 2,73 | Bronze 1,65 → Bronze 2,36 |
| Ligue — fin de saison 1 : or et plus / mythril | 23 % / 8 % | 14 % / 5 % |
| Ligue — saison 2 : note au poste | +2,9 (déjà au plafond) | +3,2 (ça continue) |
| Ligue — fin de saison 2 : or et plus / mythril | 37 % / 15 % | 25 % / 10 % |
| Solo — gains par séance | +1 57 %, +2 24 %, +3 8 %, +4 5 %, +5/+6 7 % | +1 88 %, +2 11 %, +3 1 % |
| Solo — note au poste saison 1 / 2 / 3 (club humain, vieillissement compris) | +4,8 / +1,6 / −1,6 | +3,3 / +0,4 / −1,8 |

Lecture :
- Ligue : environ trois quarts de cadre la première saison (au lieu d'un cadre et plus, et d'un tiers des joueurs qui en prenaient deux), puis une progression qui continue la saison suivante au lieu de buter au plafond.
- Le mythril de fin de saison 1 (5 %) vient surtout de joueurs déjà presque mythril à la draft.
- Solo : saisons plus courtes (10 journées) et club vieillissant ; le solo progresse moins vite. Si Juju trouve le solo trop lent : `PROG_K.base` 1,5 → 1,8 (à mesurer), ou un réglage à part pour le solo.
- Les plafonds n'ont pas bougé : un joueur de départ a en moyenne une dizaine de points de marge par note, soit à peu près UN à DEUX cadres de carrière (hors jeunes qui gagnent du plafond chaque été, déclics et stages). Pour que les joueurs du début « grandissent longtemps », il faudra aussi parler des plafonds (décision de Juju : pas maintenant).
