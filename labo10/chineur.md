# Étape 7 — Le chineur revu (18/12)

Retour d'un ami : « le chineur n'apporte que du médiocre ». En ligue, le chineur, ce sont les **offres privées** (`offrePrivee`, ligue.js) : avant, elles étaient tirées SOUS le niveau de la ligue (comme le marché commun, 5 points sous la moyenne) et vendues 15 % PLUS CHER que le marché : jamais une bonne affaire.

## La nouvelle règle (`CHINE_K`, `profilChine`, `fourchetteChine`, `offrePrivee`)
Chaque trouvaille a un **profil**, tiré selon le niveau du chineur (aucun → légendaire) :
| Profil | Notes réelles (par rapport à la moyenne de la ligue à ce poste) | Ce que voit le chineur | Poids (aucun → légendaire) |
|---|---|---|---|
| Normal | −3 à +2 | à peu près juste | le reste |
| Bonne affaire | −1 à +4 | à peu près juste, **prix × 0,7** | 12 → 32 % |
| Prometteur | −3, 19-23 ans, +8 de marge | à peu près juste | 10 → 15 % |
| Pépite cachée | −6, 18-21 ans, +16 de marge | **potentiel sous-estimé** (10 à 16 de moins), donc pas chère | 5 → 12 % |
| Flop | −8 | **notes gonflées de 5 à 9** : faux cadre, voulu | 30 → 5 % |
+ un bonus de niveau (+0,6 par niveau de chineur) et +4 pour une réponse à une annonce soignée. Le **prix suit toujours ce que le chineur voit** (notes et potentiel estimés, prix du marché × 1,05, remise du chineur comprise).
La carte d'une offre affiche la **fourchette d'estimation** de la note au poste (« Estimation du chineur : 61 à 67 au poste ») : ± 60 % de l'incertitude du chineur (±7 sans chineur, ±4 correct, ±2 bon, ±1 excellent, exact légendaire). Le profil reste secret (jamais envoyé au client).

## Mesures (`node labo10/mesure_chineur.js . 400` ; ligue de 6 amis après la draft et 6 journées ; « bonne affaire » = prix ≤ 80 % du prix de marché de ce joueur sur ses VRAIES notes ; « flop » = prix ≥ 130 % ou notes réelles 5 points sous l'estimation)
Avant (`mesure_chineur_avant.txt`) :
| Chineur | Note réelle (écart à la ligue) | Prix / prix de marché | Bonnes affaires | Flops | Pépites |
|---|---|---|---|---|---|
| aucun | 55,9 (−4,1) | 1,15 | 0 % | 22 % | 7 % |
| correct | 56,5 (−3,5) | 1,15 | 0 % | 7 % | 6 % |
| bon | 58,1 (−2,0) | 1,09 | 0 % | 0 % | 4 % |
| légendaire | 59,6 (−0,4) | 0,98 | 0 % | 0 % | 3 % |

Après (`mesure_chineur_apres.txt`) :
| Chineur | Note réelle (écart à la ligue) | Prix / prix de marché | Bonnes affaires | Flops | Pépites | Fourchette |
|---|---|---|---|---|---|---|
| aucun | 58,2 (−2,0) | 1,07 | 10 % | 32 % | 9 % | ±7 |
| médiocre | 58,4 (−1,8) | 1,07 | 13 % | 30 % | 14 % | ±6 |
| correct | 59,2 (−1,0) | 1,01 | 20 % | 19 % | 12 % | ±4 |
| bon | 59,6 (−0,6) | 0,93 | 25 % | 13 % | 11 % | ±2 |
| excellent | 60,4 (+0,2) | 0,87 | 27 % | 8 % | 14 % | ±1 |
| légendaire | 60,4 (+0,2) | 0,81 | 29 % | 4 % | 15 % | exact |
(Marché commun : 56,7 de moyenne au poste ; effectifs de la ligue : 60,2.) Les trouvailles d'un chineur correct sont maintenant au-dessus du marché commun et au niveau de la ligue ; une sur quatre environ est une bonne affaire ; sans chineur, c'est un vrai pari (un tiers de flops).

Le solo n'est pas touché (le chineur y règle la taille et le flou du marché, et sa « mission » ramène déjà des joueurs au niveau de l'équipe).

## Test
`node multijoueur/test_chineur.js` : bonnes affaires vers 1 sur 4 (correct, bon, légendaire), niveau de la ligue, flops, pépites cachées, presque plus de flops au niveau légendaire, fourchette qui se resserre, profil secret dans la vue.
