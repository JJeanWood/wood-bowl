# Solo trop facile (19/12) — « ma barre ne descend pas sous 95 % »

## Cause
La barre « Vos chances », le **meilleur réglage de Barnabus** (« Jeu aérien : +50 points de victoire ») et les écarts affichés sur chaque disque
de plan étaient calculés par `pronostic` → `optsAdvPronostic`, qui prenait les **vrais choix secrets de l'ordinateur** (`S.opts[adv.id]`,
tirés dès `preparerJournee`). Il suffisait de cliquer « Appliquer » ou de prendre le disque qui montait la barre pour contrer à coup sûr
le plan caché de l'adversaire. Le défaut existait déjà dans l'appli, mais il ne coûtait presque rien : depuis le graphe des plans
(`CONTRE_BONUS` 1,11, lecture), un contre vaut ~60-75 % de victoires et un plan contré ~15-25 %, d'où la barre à 90-99 %.

## Ce qui n'est PAS en cause (mesuré)
- Progression du solo, `CAP_K`, `ECHELLE_K`, marché : l'écart de note club − ordinateur reste entre −5 et +4 sur 10 saisons (`passif.js`, MODE=actif).
- Une partie de l'appli rechargée dans le Labo (`migrer`, `releverPlafonds`) n'est pas plus facile qu'une partie neuve (`mig.js` : 51/38 % de victoires après chargement).
- Fatigue : ne JAMAIS reposer coûte cher (27 % puis 9 % de victoires, contre 32/22 %) ; forme 45 au lieu de 75 ≈ −15 points. Mais
  l'entraînement « Conseillé » (par défaut) met lui-même au repos les joueurs sous 55 de forme, sans les sortir de l'équipe : c'est
  pour ça qu'on « n'a même pas à reposer ». Choix de conception laissé à Juju (essai mesuré puis retiré : « repos » à l'entraînement
  qui rend 8 au lieu de 18 à un joueur qui a joué → coach passif 52 → 46 % en S1, mais tout le monde, ordinateur compris, s'use pareil).

## Correctif (`optsAdvPronostic`, moteur.js)
Pour un club de l'ordinateur, la barre ne sait que ce que sait l'éclaireur : plan tiré selon `tendancesAdv` (les pourcentages du rapport),
consigne et ordres selon ses habitudes (nouveau tirage d'`optsIA`, pas le vrai) ; le stratège (`rapport.conf`) et le murmure du Casque
(`PRONO_K.murmure` .5) précisent ce tirage. `PRONO_K.vrai = true` rend l'ancien calcul (mesures). Les matchs ne changent pas
(`test_non_regression` : identique), la ligue non plus (la barre des amis n'est pas simulée par le serveur ; `test_ligue`, `test_foire` OK).
Au passage : `IA_MALIN` (part des matchs où l'ordinateur contre votre dernier plan, par division) sort en constante, valeurs inchangées.
Test : `multijoueur/test_prono_secret.js` (dans `MAJ`).

## Mesures (outils `labo10/cap/passif.js`, `choix.js`, `mig.js`)
Mesure appariée (`choix.js`, 60 matchs de division 4, saison 1, mêmes situations) — vraie chance de victoire selon le réglage :

| réglage | chance réelle | barre affichée | barre ≥ 85 % | ≥ 95 % |
|---|---|---|---|---|
| rien (Équilibré, normal) | 40,8 % | | | |
| coach automatique | 57,1 % | | | |
| Barnabus AVANT (lisait le plan secret) | **67,7 %** | 68,8 % | 30 % | 12 % |
| Barnabus APRÈS | 59,7 % | 56,1 % | 17 % | 3 % |

Joueur passif (coach automatique, aucun achat), parties neuves, % de victoires / barre moyenne / matchs à ≥ 85 % :

| | S1 (div. 4) | S2 (div. 3-4) |
|---|---|---|
| appli (main) | 37 % / 32 / 0 % | 22 % / 19 / 1 % |
| Labo avant | 52 % / 51 / 15 % (≥95 : 5 %) | 34 % / 36 / 6 % |
| Labo après | 56 % / 51 / 5 % (≥95 : 1 %) | 34 % / 35 / 3 % |

Barre recalibrée (coach, 400 matchs) : annoncé 6/24/44/64/79/92 → réel 5/29/49/61/88/73 %.
Joueur actif (achats, staff, terrain) : 59-63 % en S1, monte en division 2 vers la S5-S6 : la montée reste possible.
