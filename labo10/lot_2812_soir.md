# Lot du 28/12 au soir : ce qui pouvait se régler sans Juju

## Équilibre des clubs (fichier de la ligue du 28/12, 60 saisons 2 simulées par essai, incertitude ± 6 points)
| réglage | Guiboles 1ers | Érudits 1ers | dernier ami le plus fréquent |
|---|---|---|---|
| ancien coach (190 saisons) | 37 % | 49 % | Chiens 39 % |
| nouveau coach (`COMPO_K`, `meilleureCompo`) | 45 | 40 | Chiens 47 % |
| + bonus contre les deux premiers renforcé | 42 | 42 | Chiens 48 % |
| + `ATOUTS_K` {1,06 ; .15} | 45 | 32 | Chiens 43 % |
| **nouveau coach + réserve (`COMPO_K.res`)** : CODÉ dans le Labo | 47 | 28 | Chaos 37 % (Chiens 20 %) |
| + `ATOUTS_K` {1,04 ; 0} : PROPOSÉ, pas codé | 37 | 22 | Chaos 35 % |

Causes : nombre de légendes (Guiboles 4, Érudits 2, les autres 1), niveau de l'effectif (Chaos 77, Chiens 75, les autres 82-83), compositions du coach. Pas en cause : automatismes, capitaine, maîtrise, postes.
Les simulations supposent que chacun joue comme le coach ; ce que font vraiment les amis pèse au moins autant.
Outils : `mesure_clubs.js`, `mesure_compo.js`, `mesure_postes.js`, `mesure_qui_pese.js`.

## Reste
- Lancement (4G lente, `rapidite/mesure.py`, trois mesures chacun) : 6,0 s → 4,9 s. Le moteur (275 Ko) reste devant l'écran titre.
- Mercato de la vraie ligue : 2,6 → 1,6 écran.
