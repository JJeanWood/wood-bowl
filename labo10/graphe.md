# Graphe complet des plans (17/12)

Demande de Juju : des plans façon pierre-feuille-ciseaux-lézard-Spock, un graphe complet plutôt qu'un simple cercle.

## Règles (moteur.js, autour de `ETOILE`)
- **Le tour** (inchangé, `TACTIQUES[x].bat`) : sol → contre → pressing → aérien → mur → sol.
- **L'étoile** (`ETOILE`), même force (`CONTRE_BONUS` = +8 %) : sol → pressing, contre → aérien, pressing → mur, aérien → sol, mur → contre.
  Chaque plan de base bat 2 plans et en craint 2 ; aucune paire ne se bat dans les deux sens.
- **Jokers, à demi-bonus** (`JOKER_K` = 0,5, soit +4 %) : Chaos bat Lecture et Mur ; Chaos craint Sol et Équilibré ;
  Lecture craint Chaos et Équilibré (elle garde sa lecture en cours de match) ; Équilibré ne touche à aucun plan de base mais bat les deux jokers.
- **Signatures** : elles héritent de leur couleur (`FAMILLE`), contre les plans de base, les jokers et entre elles (une signature « mur » est battue par le Chaos à demi-bonus).
- Tout passe par `forceBat(a,b)` (0, 0,5 ou 1) ; `batT` = `forceBat>0`. `res.duel[i]` vaut la force du lien (1 ou 0,5) : les textes « +8 % » deviennent « +4 % » pour un lien de joker.
- `contreDe` renvoie toujours le contre du tour (le Chaos → Jeu au sol, la Lecture → Équilibré). Le conseil du stratège prend le plan de base qui bat le plus fort (à égalité celui du tour) ; le conseil de l'éclaireur pèse chaque lien par sa force.
- Interface : roue du match et roue du guide avec l'étoile en pointillés ; « bat le X et le Y, craint le Z et le W » partout ; guide « Qui bat qui ? » avec une carte par joker.

## Équilibre (labo10/mesure_graphe.js, 80 × 2 côtés × 4 paires de clubs proches = 640 matchs par paire de plans, 22 plans)
Points (victoire 1, nul 0,5), plan adverse tiré au hasard parmi les 8 plans de référence (5 de base + 3 jokers) :

| Sol | Contre | Pressing | Aérien | Mur | Équilibré | Chaos | Lecture |
|---|---|---|---|---|---|---|---|
| 51,3 | 49,9 | 54,1 | 52,6 | 47,0 | 48,4 | 48,1 | 48,5 |

Contre les 22 plans : de 48,6 (Mur) à 55,1 (Pressing).
Signatures (contre les 8 plans de référence) : de 44,9 (Pacte) à 51,0 (Commando) ; contre les 22 plans : de 46,7 à 51,8.
Liens pleins : 66 à 75 points pour qui contre. Liens de joker : 49 à 54 (le demi-bonus se noie dans les effets propres du Chaos et de la Lecture ; écart type de la mesure ≈ 2 points).
Aucun réglage nécessaire : rien ne dépasse ~55.

Test : `node multijoueur/test_graphe.js`.
