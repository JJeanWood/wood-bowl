# Les automatismes (21/12, décision de Juju)

**Idée** : deux joueurs qui jouent souvent ensemble finissent par se trouver les yeux fermés. Rien à gérer, rien d'affiché : ça vient en gardant une équipe.

## Règle (moteur.js, `AUTO_K`)
- Une jauge cachée par paire de joueurs d'un club (`T.auto['idA-idB']`, en matchs joués ensemble ; privée en ligue : `vuePour` la retire des autres clubs).
- Elle monte à chaque match officiel (championnat, coupe) joué **ensemble sur le terrain** : 1 si les deux étaient titulaires, 0,5 si l'un est entré en cours de match ; ×1,2 après une défaite, ×1,15 après un nul, ×1 après une victoire.
- Elle s'érode de 2 % à chaque match officiel du club où la paire n'a pas joué ensemble ; elle disparaît si l'un des deux quitte le club ou meurt.
- Niveau d'une paire = 1 − exp(−x / 17). Effet : attaque et défense × (1 + 3 % × moyenne des niveaux des paires parmi les joueurs sur le terrain), recalculé à chaque temps fort (un remplaçant qui entre fait baisser la moyenne).

## Mesure (`labo10/mesure_automatismes.js`, 3 600 matchs par ligne, vrais clubs de force proche, domicile/extérieur équilibrés)
| Matchs joués ensemble (toutes les paires) | Bonus | Points de victoire |
|---|---|---|
| 0 | 0 | 50,2 |
| 8 (une demi-saison) | +1,1 % | 52,4 |
| 16 (une saison) | +1,8 % | 53,6 |
| 24 (1,5 saison) | +2,3 % | 54,3 |
| 32 (2 saisons) | +2,5 % | 54,8 |
| 60 | +2,9 % | 55,6 |

Cible de Juju : +3 à +5 points pour une équipe inchangée depuis 1,5-2 saisons → **+4,1 à +4,6**. Modeste : l'effectif décide toujours.

## Ce qu'on en voit
- Barnabus (courrier, « Nouvelles du vestiaire ») quand une paire franchit un palier (niveau 0,5 puis 0,8) : « X et Y commencent à se trouver », puis « jouent les yeux fermés ».
- Le tableau noir de la gazette, une fois sur quatre environ : « vos joueurs se trouvent les yeux fermés » (équipe très rodée) ou « vos joueurs se cherchent encore » (équipe qui change tout le temps).
- La page « Pourquoi ? » cite le facteur « Les automatismes » quand il a pesé (≥ 3 points), avec une leçon (« gardez plus longtemps la même équipe »).

## Vraie ligue
La saison 1 n'a pas gardé les compositions match par match. Estimation prudente (`migrerAutomatismes`, une fois, `S.autoV1`, dans `migrer`, au serveur et dans `vuePour`) : deux joueurs qui ont joué sm_a et sm_b des N matchs de la saison ont forcément joué au moins sm_a + sm_b − N matchs ensemble ; plafonné à mi-chemin (niveau 0,5). Les amis ont beaucoup tourné : moyenne des paires des titulaires au départ Guiboles 0,08, Pigeons 0,03, Chiens 0,10, Chaos 0,06, Érudits 0,08, Tataneurs 0,43 (Groslard et Sylvebrune 0,49). Ligue ou partie neuve : 0.

Test : `multijoueur/test_automatismes.js`.
