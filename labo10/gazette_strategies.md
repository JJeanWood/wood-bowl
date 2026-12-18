# Étape 4 — Plus de textes sur les stratégies dans la gazette (18/12)

## Nouveau : la page « Le tableau noir » (gazette de chaque club, `tableauNoir` en fin de gazette2.js, page `tableau` dans jeu.js)
Titres tournants (« Le tableau noir », « Craie et flèches », « La chronique du stratège »…). Jusqu'à cinq paragraphes :
- **Le duel des plans**, imagé (`TN_DUEL` : 12 tournures par verdict, d'après `res.vp`, la source unique) + parfois un commentaire du vestiaire (`TN_COMMENT`, 10).
- **L'éclaireur** sur le PROCHAIN adversaire : ses 4 derniers plans → « fidèle à … depuis k matchs » (10) ou « change de plan comme de chaussettes » (12) ; le nom du plan n'est ajouté que pour un club de l'ordinateur.
- **Nouveau au carnet** : signature ou état secret découvert ce soir (`TN_SIGNEW`, 8 ; `g.carnetVu`) — la page passe alors en tête du sommaire (« Nouvelle signature au carnet ! »).
- **Le bilan de votre plan** sur la saison (même couleur, 3 matchs au moins) : bon / moyen / mauvais (`TN_BILAN`).
- **Le mot du stratège** (si vous en avez un) : 20 maximes × 6 attributions (`TN_STRAT`, `TN_ATTR`).
**Règle tenue** : le plan d'un club ami n'est JAMAIS nommé : on le décrit par sa couleur, de façon imagée (`TN_IMG`, 8 images par couleur : « des ballons qui montaient jusqu'aux pigeons », « un étau qui serrait dès la relance », « une herse baissée »… ; une signature ajoute « avec une touche maison… »). Aucune image ne reprend le nom d'une signature (muraille, bouclier, ombres évités).

## Édition commune : « Le tableau noir de la journée » (`tableauLigue`)
Chiffres de la journée sans nommer personne : combien de matchs le plan le plus lourd a gagnés (14 tournures, 4 fois sur 10), la couleur à la mode (5 tournures par couleur, une fois sur deux).

## Plus de tournures là où le plan revenait toujours pareil
- Tournant / « Pourquoi ? » / bilan du plan : « Au total, … » → 12 tournures par verdict (`VP_TOTAL`) ; la ligne du contre → 6 tournures (sans hasard des matchs : `gzTour`, mémoire du lecteur) ; la leçon « Essayez un autre plan » → 8.
- Grammaire corrigée : « votre les ombres » → « vos ombres », « leur verrou », « votre plan équilibré » (`possPlan`).
- Une de la gazette (choix de l'entraîneur) : lignes du contre 8 + 8 tournures ; « X joue « signature » » (club de l'ordinateur) 8 + 5 tournures ; moments de la Catapulte (+20), du Banc qui chante (+6), de la Pelote (+5).

## Répétition (`labo10/mesure_gazette.js`, 3 ligues de 8 et 3 parties solo ; `mesure_gazette_avant4.txt` / `mesure_gazette_apres4.txt`)
| Lecteur | Avant l'étape 4 | Après |
|---|---|---|
| Gazette de chaque ami | 2,2 % | 1,1 % |
| Édition commune | 6,2 % | 4,3 % |
| Solo | 0,8 % | 0,8 % |
(La hausse avant l'étape venait du pilote malin : les amis au pilote jouent enfin des plans variés, et les phrases sur le plan, peu nombreuses, revenaient — tournant à 18,6 %, désormais 4,0 %.) Page tableau noir : 0,4 % de phrases déjà lues.

## Tests
`node multijoueur/test_tableau.js` (page dans toutes les gazettes, plan d'un ami jamais nommé dans le duel ni chez l'éclaireur, aucun plan nommé dans l'édition commune, toutes les rubriques vues, signatures nouvelles, « vos ombres »). `test_verdict_plan` et `test_gazette_textes` verts. Capture : `labo10/tableau_noir.png`.
