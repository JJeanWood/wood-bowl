# Étape 8 — Les consignes sans cycle (18/12)

Décision de Juju (17/12) : Prudent / Normal / Brutal ne se battent plus en pierre-feuille-ciseaux ; ce sont des IDENTITÉS.

## Ce qui a été retiré (tout bonus « consigne contre consigne »)
- Prudent qui esquive les brutes (`CONS_K.prudEsquive`, +13 % en défense contre une équipe brutale) ;
- l'arbitre qui voit 3,5 fois plus les coups d'une équipe brutale contre une équipe prudente (`prudArb`) ;
- la riposte (+20 % de coups contre une équipe brutale, sauf en prudent, `riposte`) ;
- l'exception de l'intimidation pour une équipe prudente (`prudIntim`) : désormais, face à des brutes, tout le monde hésite un peu (les frêles beaucoup, les durs à cuire pas du tout) ;
- le stratège et l'éclaireur qui conseillaient « la consigne qui bat la leur » (prudent contre brutal, normal contre prudent, brutal contre normal) : ils conseillent selon les joueurs et le rapport de forces (frêles → brutal ; durs à cuire → normal ; favori → prudent ; outsider → brutal ; sinon normal).
Les constantes retirées restent dans `CONS_K` (inutilisées) pour qu'on puisse revenir en arrière.

## Les identités (`CONS_K`, `notes`, `simMatch`)
- **Prudente** : moins de coups donnés (8 % par temps fort contre 16 %) et reçus moins graves (`prudProt`), moins de cartons, défense ×1,06 (bien plus quand on mène), attaque ×0,91 (×0,96 quand on mène), récupération (+5 de forme), mais les durs à cuire enfoncent une défense qui recule.
- **Normale** : l'équilibre, avec un petit plus de maîtrise du ballon (×1,005 en attaque et en défense, `CONS_K.norm`).
- **Brutale** : plus de coups (24 %) et plus graves (×1,25), plus de cartons (30 % des coups vus), l'adversaire hésite (intimidation), la rage quand on est mené (+12 % en attaque), défense ×0,925, plus de fatigue (−5 de forme).

## Mesures (`node labo10/mesure_consignes.js 72`, 3 504 matchs par consigne : clubs de la vraie ligue et de trois parties de test, chacun reçoit autant qu'il se déplace)
Avant (`mesure_consignes_avant.txt`) : un vrai cycle
| ligne contre colonne | prudent | normal | brutal |
|---|---|---|---|
| prudent | 53 | 44 | **60** |
| normal | **54** | 49 | 49 |
| brutal | 40 | 51 | 51 |
Contre un tirage uniforme : prudent 52,6 %, normal 50,5 %, brutal 47,1 %.

Après (`mesure_consignes_apres.txt`) : plus de cycle
| ligne contre colonne | prudent | normal | brutal |
|---|---|---|---|
| prudent | 49,0 | 49,1 | 48,7 |
| normal | 51,5 | 50,6 | 50,0 |
| brutal | 50,5 | 48,5 | 47,9 |
Contre un tirage uniforme : **prudent 48,9 %, normal 50,7 %, brutal 49,0 %** (le bruit d'une mesure est d'environ ±1,5 point).
Identités par match : blessés infligés 0,18 / 0,32 / 0,58 ; blessés subis 0,26 / 0,40 / 0,41 ; cartons 0,16 / 0,31 / 0,76 ; buts pour 1,9 / 2,3 / 2,4 ; buts contre 1,9 / 2,3 / 2,4 (prudent / normal / brutal). Sur une saison, la brutale paie aussi en fatigue et en suspensions, la prudente gagne en fraîcheur.

## Textes
Aide (« Consigne », guide « La consigne »), descriptions des consignes au vestiaire (`CONSIGNES`), conseils de l'éclaireur, bilan du plan (« Ils ont joué dur : votre attaque a hésité » vaut maintenant pour tous). Le « Pourquoi ? », la gazette et la barre « Vos chances » lisent le moteur : rien à changer. L'ordinateur garde ses habitudes de consigne (profil de chaque club).

## Test
`node multijoueur/test_consignes.js` : plus de bonus consigne contre consigne dans le code, plus de conseil « qui contre », plus de « cycle » dans l'aide ; chaque consigne entre 46 et 54 % contre un tirage uniforme ; aucune case de la matrice à plus de 6 points de 50 ; identités (blessés, cartons).
