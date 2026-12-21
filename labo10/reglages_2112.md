# Réglages du 21/12 (décisions de Juju) : entraîneur adjoint, fatigue, tir et terrain

## 1. Entraîneur adjoint : les derniers AMIS
`poserAdjoints` (moteur.js) ne regarde plus que les clubs humains du classement final : l'ordinateur ne compte plus.
Nombre d'adjoints : `nbAdjoints(n)` = round(0,45 × n), au moins 1, au plus 3, jamais tous les amis.
1 ami → 0 ; 2 → 1 ; 3 → 1 ; 4-5 → 2 ; 6 et plus → 3.
Vraie ligue (fichier du 18/12, classement final S1 : Tataneurs, Pigeons, Guiboles, Érudits, Sylvebrune, Groslard, Chiens, Chaos) :
**Érudits, Chiens, Chaos Gringos**. C'est vérifié avec `completerIntersaison`, et la brève « LE COUP DE POUCE DE LA LIGUE » les nomme tous les trois.
Les textes du jeu ne parlaient pas de « seconde moitié », donc rien n'est à changer dans l'aide. `test_etape8` a été mis à jour.

## 2. Fatigue
Avant : l'entraînement « Conseillé », réglé par défaut, met au repos tout joueur sous 55, et ce repos rend +18 (+30 sur la semaine).
Un titulaire qui joue chaque semaine restait donc vers 55-65 sans que personne s'en occupe.
Pour la même raison, « faire tourner » ne rapportait rien : en solo, coach passif 37,9 % de victoires contre 38,6 % quand il tourne.

Ce qui change (tête de la fatigue dans moteur.js) :
- `REPOS_K` : le repos à l'entraînement rend **+18 à qui n'a pas joué** le dernier match, **+6 à qui vient de jouer** (`p.dj`). Au repos, il tient. Il ne se refait plus.
- Le vrai remède, c'est **un match sur le banc** : +8 le jour du match, puis le plein repos.
  « Conseillé » met désormais au repos tout remplaçant sous 70 (`FRAIS.reposBanc`, dans `entrConseille`).
  Le coach (`compoCoach`) et le pilote compose maintenant l'équipe avant de régler l'entraînement.
- `FORME_K` : un joueur **cuit** (sous 55) perd 0,5 % de plus par point de forme (`kForme`, dans `puissance` et `eff`). À 45 : −5 %.
- La rotation se déclenche plus tôt : `FRAIS.seuil` passe de 50 à 55 et `FRAIS.ecart` de 25 à 20.
  **L'ordinateur fait tourner lui aussi** (`ROT_IA`, dans `choisirTitulaires`). L'IA a gardé son repos sous 58.
- Barnabus prévient. Sur le match, un titulaire cuit sans remplaçant frais : « X est cuit (forme N). Le repos à l'entraînement ne rend presque rien à qui joue chaque semaine : un match sur le banc, et ça repart. »
  Avec un remplaçant frais, l'alerte « Faire tourner » apparaît aussi dans les conseils de Barnabus de la boîte aux lettres.
  Les textes de la fiche (pastille « Fatigué/Épuisé ») et l'aide du repos ont été mis à jour.

### Mesures en solo
Outil : `labo10/cap/fatigue.js`, 150 parties, 2 saisons. Plan et consigne de Barnabus dans les trois modes, aucun achat.
Les modes : « passif » = « Conseillé » seul, titulaires jamais touchés ; « tourne » = « Faire tourner » chaque semaine ; « jamais » = jamais de repos.

| % de victoires (forme des titulaires) | S1 avant | S1 après | S2 avant | S2 après |
|---|---|---|---|---|
| tourne | 38,6 (64) | 37,1 (60) | 24,4 (68) | 23,1 (63) |
| passif | 37,9 (61) | 34,5 (55) | 24,7 (67) | 20,4 (60) |
| jamais de repos | 29,3 (45) | 22,3 (44) | 12,4 (42) | 9,5 (42) |
| **tourner − passif** | **+0,7** | **+2,6** | **−0,3** | **+2,7** |

Lecture :
- Le coach attentif reste à peu près où il était (−1,5 point).
- Le coach passif perd 3 à 4 points.
- Ne jamais reposer coûte 15 points.
- Blessures : 4,3-4,8 par saison, sans écart net entre les modes (jamais : 5,1).

Essais écartés :
- Repos à +0 ou +2 pour qui a joué : tout le monde perd 6 points, y compris le coach attentif (trop pénible), et l'écart passif/tourne ne grandit pas.
- Cuit sous 60 à 0,8 % : pas mieux.
- Repos à +8 sans malus « cuit » : écart nul.

### Mesures en ligue (saison 2 de la vraie ligue, 60 à 100 simulations, pilote automatique)
Trois amis (Pigeons, Chaos, Tataneurs) ne font jamais tourner (`PASSIF=1,3,5` dans sim.js), contre la version où tous tournent. Points par match :

| | Pigeons | Chaos | Tataneurs |
|---|---|---|---|
| tournent | 1,27 | 1,07 | 1,49 |
| ne tournent jamais | 1,32 | 1,13 | 1,49 |

Les blessures sont les mêmes. **En ligue, ne jamais tourner ne coûte toujours rien** (écart dans le bruit, ±0,04).
Deux raisons : des effectifs de 14 avec un kiné, qui rend +3 à +9 par semaine et suffit à tenir la forme ; et une rotation du pilote qui fait entrer un remplaçant jusqu'à 28 % plus faible (`FRAIS.ratio` .72). Avec un ratio de .82, ce n'était pas mieux.
**Objectif atteint en solo, pas en ligue.** Leviers possibles, à trancher par Juju :
- baisser la récupération du kiné (`KIT.prep.recup`) ;
- donner plus de poids à la forme dans la force (aujourd'hui 20 %).

## 3. Tir moins comprimé et terrain doublé
Saison 2 de la vraie ligue (fichier du 18/12), 100 simulations par réglage, avec les nouveautés 1 et 2.
« Écart » = écart-type des points par match moyens entre clubs (plus grand = la force compte plus).
« Hasard » = écart-type d'une simulation à l'autre.

| `MATCH_K.comp` / `TERRAIN_K` | Guiboles 1ers | Guiboles pts/match | Érudits 1re moitié | Chiens 1re m. | Chaos 1re m. | Écart | Hasard |
|---|---|---|---|---|---|---|---|
| .9 / doublé (Labo) | **69 %** | 2,07 | 80 % | 48 % | 21 % | 0,32 | 0,36 |
| .6 / doublé | 56 % | 1,98 | 85 % | 52 % | 19 % | 0,30 | 0,34 |
| .9 / ancien | 61 % | 2,05 | 81 % | 52 % | 16 % | 0,32 | 0,36 |
| .6 / ancien (appli) | 53 % | 1,96 | 89 % | 52 % | 20 % | 0,29 | 0,34 |

- **Tir moins comprimé (.9) : remis à .6 (valeur de l'appli).** Il donne aux Guiboles +13 points de chances d'être premiers avec le terrain doublé et +8 avec l'ancien, soit 65 % contre 54,5 % en moyenne. Il ajoute aussi un peu de hasard (0,36 contre 0,34). Il creuse l'écart en faveur du plus fort, ce qui est le cas de retrait prévu.
- **Terrain doublé : gardé.** Il ne change ni le hasard (0,36/0,36 et 0,34/0,34) ni l'écart entre clubs (0,32/0,32 et 0,30/0,29). Les points des Guiboles ne bougent que de 0,02 par match. L'effet sur leurs chances d'être premiers (+8 et +3) reste dans le bruit (±7). Dans la vraie ligue, seuls les Tataneurs ont un terrain (niveau 1). L'effet est neutre au départ, et c'est un investissement à la portée de tous.
- Rappel : `TERRAIN_K` est le **terrain d'entraînement**, qui accélère la progression. L'avantage de jouer à domicile (+5 %) n'a jamais été doublé et ne change pas.

Outils : `labo10/cap/lancer.sh dossier N` (simulations de la S2 réelle ; `EVAL='MATCH_K.comp=.6'`, `TERRAIN_OLD=1`, `PASSIF=1,3,5`) et `labo10/cap/an_fatigue.js dossier`.
Test : `multijoueur/test_fatigue.js` (dans `MAJ`).
