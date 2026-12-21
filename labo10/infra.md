# Étape 5 — Les infrastructures visibles (18/12)

Chaque installation dit ce qu'elle a rapporté cette saison, si elle est remboursée, et combien de temps mettrait le niveau suivant à se rembourser.

## Comptes (moteur.js, `infraDe`, `infraAjout`, `infraBilan`, `infraLignes`)
- `T.infra[saison]` (la saison en cours et la précédente) : `tribunes` (part de la billetterie à domicile due aux gradins : `GAIN_TRIB × coefBillet × argent de la division`), `buvette` (sa recette par match), `infirmerie` (semaines de blessure gagnées : à chaque blessure écourtée, la part de l'infirmerie dans la chance de guérison), `terrain` (points de progression en plus : `gain × (1 − 1/TERRAIN_K)`), et de quoi estimer la suite (`m` matchs, `dom`, `bl` semaines de blessure, `gain` progrès totaux). `T.infraTot` : le cumul depuis toujours.
- Aucun tirage au sort : les matchs ne changent pas (vérifié : 6 parties solo de 3 saisons identiques à l'étape d'avant, hors ces comptes).
- Ligue : comptes privés (`vuePour` les retire pour les autres clubs).

## Ce qui s'affiche
- **Écran du club** (onglet Club et l'écran Caisse/stade) : sous chaque installation, « Cette saison : 33 po de billetterie en plus. Remboursée à 24 %. Niveau suivant remboursé en 49 matchs environ (+3,5 po par match). » Pour l'infirmerie et le terrain, qui ne rapportent pas de po, c'est un **investissement sportif** : « 8,6 points de progression en plus (≈ 1,4 par match). Niveau suivant : environ +9,5 points de progression par saison. » (Capture : `labo10/infra_club.png`.)
- **Bilan de fin de saison** (page Palmarès, `num.final.infra`) : « Votre stade vous a rapporté 75 po cette saison (tribunes et buvette). », une ligne par installation construite (remboursée à X % ou « un investissement sportif »), et « Le meilleur placement pour la suite : buvette (75 po, remboursé en 38 matchs environ). »

Note : le délai du niveau suivant se calcule sur la saison en cours (moitié des matchs à domicile pour les tribunes) ; en début de saison, l'infirmerie et le terrain n'ont pas encore de quoi estimer.

## Test
`node multijoueur/test_infra.js` : buvette = matchs × recette, part des tribunes, points du terrain, bilan des 4 installations, tribunes remboursées et délai du niveau suivant, terrain en investissement sportif, phrase « Votre stade vous a rapporté … po », bilan de fin de saison, anciennes sauvegardes, ligue (compte, privé, visible pour soi).
