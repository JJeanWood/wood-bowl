# Labo 10/10 — chantier MOTEUR, tour 7 (matin du 17 décembre)

Branche `l10g-moteur`. Fichiers : `moteur.js`, `multijoueur/test_pourquoi.js` (étendu). Outils nouveaux : `labo10/mesures3/simPrime3.js` (A jamais / B conseil / C conseil gratuit / D toujours), `simForme.js` (forme au coup d'envoi), `simMix.js` et `anaMix.js` (clubs mélangés).
Les résultats des matchs changent (voulu) : `test_non_regression.js` échouera contre l'ancien moteur.

## 1. La prime de match devient rentable quand elle est conseillée
Constat (audit) : suivre le conseil faisait PERDRE (3,71 contre 4,14 victoires/saison).
Diagnostic (`simPrime3.js`, 40 parties × 4 saisons, coach automatique) :
- l'effet sur le terrain est réel : prime **gratuite** suivie au conseil → 4,84 victoires/saison, 8 % encore en division 4 (contre 4,12 et 38 %) ;
- c'est l'argent qui coûte : le président n'investit (encadrement, recrue, stade) qu'au-dessus de 350 po ; des primes payées à chaque conseil (17/partie, ~130 po/saison) gardent la caisse sous ce seuil, et le club ne se construit plus ;
- le conseil tombait presque toujours (« vos titulaires sont fatigués » sous 70 de forme : la moyenne était à 71).

Réglages retenus (`PRIME` en tête du bloc) :
- **La prime n'est versée qu'en cas de victoire** (comme une vraie prime de match). Le prix monte de **10 po à chaque prime promise** dans la saison (25, 35, 45…), versée ou non : primer à chaque match devient très cher.
- Effet : **+15 de forme** aux titulaires et **+5 %** de préparation (au lieu de +10 et +3 %).
- Conseil plus rare et ciblé (`primeConseillee`) : titulaires vraiment à bout (forme < 58), choc direct contre le 1er ou le 2e à 6 points ou moins (à partir de la mi-saison, en étant soi-même dans les 4 premiers), fin de saison serrée (3 dernières journées, dans les 3 premiers, adversaire à 6 points ou moins). Texte : « Prime de match conseillée (25 po, versée seulement en cas de victoire) : un choc direct contre le leader, à 2 points. »

Mesure finale (60 parties × 4 saisons, mêmes graines, avec la nouvelle fatigue du point 2) :
| | primes/partie | victoires/saison | encore en div. 4 | division moyenne | or final |
|---|---|---|---|---|---|
| A jamais | 0 | 4,25 | 28 % | 2,95 | 459 |
| **B suit le conseil** | 6,4 | **4,43** | **22 %** | **2,68** | 468 |
| D prime à chaque match | 32 | 4,07 | 42 % | 3,20 | 299 |
Suivre le conseil fait mieux que ne jamais primer ; primer à chaque match coûte (plus mauvais que A). Variantes mesurées en chemin : versée toujours (B 4,08) ; versée si victoire mais +5 po (D 4,26 > A : piège inverse) ; +10 po et +10 de forme (B ≈ A).

## 2. Fatigue : un club bien géré par défaut n'est plus usé en permanence
Constat (`simForme.js`, 16 parties × 2 saisons, réglages par défaut, entraînement « Conseillé ») : titulaires à **61–65** de forme au coup d'envoi en milieu et fin de saison (banc 85–95), prime « fatigue » conseillée **35 %** des journées.
Cause : un match coûtait 16 de forme (nain 13), la semaine n'en rendait que 10 (moins 5 si on s'entraîne) : −11 par semaine pour un titulaire qui s'entraîne.
Réglage (`FATIGUE`, à côté d'`entrainer`) : un match coûte **14** (nain **12**), la semaine rend **12** (aussi dans l'aperçu de l'entraînement). Tout le monde en profite (clubs de l'ordinateur compris) : l'équilibre relatif ne bouge pas.
| forme au coup d'envoi (titulaires) | S1 début / milieu / fin | S2 début / milieu / fin | prime « fatigue » conseillée | alerte fatigue |
|---|---|---|---|---|
| avant (défaut) | 65 / 61 / 61 | 73 / 63 / 63 | 35 % | 17 % |
| après (défaut) | 69 / 66 / 67 | 78 / 69 / 74 | 18 % (puis seuil 58) | 9 % |
| après (coach auto) | 72 / 67 / 68 | 78 / 72 / 74 | 13 % | 1 % |
Avec le seuil 58 de la prime, la fatigue ne motive plus qu'environ 1 conseil sur 6 (70 sur 282 en 60 parties).

## 3. Clubs sans peuple dominant : surtout un artefact
`anaMix.js` sur 60 × 4 : « mélangés » (aucun peuple à 4 titulaires) 38–39 % de victoires, 42 % à force égale. Mais `simMix.js` (composition réelle du onze) montre de quoi ils sont faits :
- les vrais clubs mélangés (3 peuples ou plus) gagnent **65 %** à force égale (n = 78) : pas de malus ;
- le creux vient des onzes **incomplets** (3 ou 4 joueurs valides + stagiaires, compos « 3 », « 2+1 », « 3+1 ») : 25–41 %, avec « Sans passeur / Sans cogneur ». Ce sont des clubs décimés (blessures, morts), pas des clubs mélangés par choix. Club humain « mélangé » : 30 %, pour la même raison.
Retouches quand même (pour que le mélange reste un vrai choix) :
- **Bric et broc** : « 3 peuples différents ou plus, aucun à 4 titulaires » → +5 % en attaque et +3 % en défense (avant : 4 peuples, +7 % en attaque). Le 3+2+1 a donc son bonus.
- **Esprit de clan** compte aussi « deux peuples à 3 titulaires chacun » (le 3+3 n'avait rien).
Équilibre des peuples inchangé (60 × 4) : elfes 53,8, nains 53,0, gobelins 51,1, elfes noirs 49,7, orques 49,5 (humains n = 337, bruit).

## 4. Page « Pourquoi ? »
- « à la 1re minute » (`ordM`), au lieu de « 1e ».
- « X est sortie sur civière » pour une joueuse (`sexeEv` retrouve le joueur par son nom dans son club).
- Écart de forme nul : « Même forme moyenne au coup d'envoi (79 de chaque côté) : les leurs ont mieux tenu physiquement ce jour-là. » (plus de « presque égale (79 contre 79) »).
- « Victoire/Défaite logique : vous étiez favoris » seulement à partir de 55 chances sur 100 ; nuls : « favoris (50 chances sur 100 de gagner, 22 de perdre) » ; équipes proches à égalité : « (38 chances sur 100 de gagner de chaque côté) ».
- « Nul arraché » ne cite plus « vous avez même mené au score ».
- `test_pourquoi.js` attrape ces cas (1e minute, « X contre X », favoris < 55, arraché + mené, accord sorti/sortie vérifié sur le sexe du joueur). Ancien moteur : **300 anomalies sur 2 000 explications** ; nouveau : **0 sur 2 000**.

## 5. Le Verrou
`VERROU_K` .97/.94 → **.98/.96**, défense avant de mener +2 % → **+1 %** (texte des paliers mis à jour).
Mesure brute (60 × 4) : 54,5 % (avant 52,7–54,5 % selon les tirages). **Mais à force égale (±4) : 44,6 %** (n = 203), et en mesure contrôlée (`simF.js`, même équipe) : −5,8 points contre Équilibré. Les clubs qui jouent le Verrou (3 nains) ont en moyenne +6,9 de note de plus que leur adversaire : le 54 % brut vient de qui le joue, pas du plan. Je n'ai pas affaibli davantage : il deviendrait mauvais à force égale. À trancher par l'auditeur (la cible ≤ 53 brut n'est pas atteinte).

## Pour l'agent interface (jeu.js, pas touché)
1. `blocPrimeMatch` : bouton « Verser X po » → « Promettre X po » ; phrase par défaut → « Versée seulement en cas de victoire. Le prix monte à chaque prime promise : gardez-la pour les matchs qui comptent. »
2. `NOTIONS.prime` (jeu.js ~2350) : « +10 de forme… +3 % » écrit en dur → utiliser `PRIME.forme` / `PRIME.plan` (+15, +5 %) et ajouter « versée seulement si vous gagnez ».
3. « Joyeux bazar / Bric et broc : 4 peuples différents : +7 % en attaque » écrit en dur (jeu.js 416, 2791, 2802) → « 3 peuples ou plus (aucun à 4) : +5 % en attaque, +3 % en défense ».
4. Bilan : la ligne s'appelle « Prime de match (victoire) » ; rien quand le match n'est pas gagné.

## Tests
OK : `sim3b.js 60 4` (8 880 matchs, sans erreur), test_pourquoi (1 000 et 2 000 explications, 0 anomalie), test_ligue, test_serveur, test_tribune, test_plans_secrets, test_bascule ligue.json, test_double_chemin, test_barnabus, `test_solo.py . --strict --themes stade,fer`.
