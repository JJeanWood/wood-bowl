# Cacher la roue : peut-on apprendre « qui bat qui » en lisant la gazette ? (analyse du 18/12)

Question de Juju : si la roue des stratégies est cachée (au moins l'étoile, les jokers et les signatures), un coach peut-il découvrir les relations
en jouant et en lisant la gazette pendant une saison (14 matchs) ? Ou bien le hasard des matchs noie-t-il tout ?

Mesure faite avec le **vrai moteur** de la branche `labo-10` (copie à part, le code du jeu n'est pas touché), sur les **vrais clubs de la ligue « HEIN?! »**
(fichier du 17/12), en prenant les 6 paires de clubs les plus proches en force (1 à 8 % d'écart). 25 920 matchs : les 8 plans (5 de base + Équilibré, Chaos, Lecture)
les uns contre les autres, 60 fois de chaque côté pour chaque paire de clubs. Scripts et sorties complètes : `labo10/analyse_apprentissage/` (`lancer.sh` refait tout en 3 minutes).

## En une phrase

**Avec le moteur actuel, apprendre la roue en jouant est possible mais très lent : en une saison, un coach attentif récupère à peine un tiers de ce que vaut la roue,
et il a presque autant de fausses croyances que de vraies.** Le hasard du match ne laisse passer qu'un tout petit signal (+8 %) ; et surtout, chaque match ne
teste qu'**une** paire de plans sur 28. Pour que l'idée marche, il faut changer la nature des relations (des effets **visibles à chaque match**, comme la fatigue)
et donner au stratège un vrai rôle **avant** le match.

## 1. Ce que dit un match : le signal est minuscule

Quand mon plan contre le leur (lien plein, +8 %), comparé à une paire neutre :

| Ce qu'on regarde (moi − lui) | effet du contre | bruit d'un match | matchs de la même paire pour en être sûr |
|---|---|---|---|
| Résultat (V=1, N=½) | +0,12 | 0,45 | ~60 |
| Écart de buts | +0,5 but | 2,0 | ~55 |
| Écart d'occasions | +0,5 | 2,2 | ~80 |
| Part des attaques | +4 points de % | 21 | ~130 |
| Fatigue, blessures, cartons | **rien** | — | jamais |
| Tout ce que la gazette peut raconter, combiné au mieux | — | — | ~45 |

- Le contre ne change **que** la force de l'équipe ; les tirs, les occasions et la possession en découlent et sont **aussi bruités** que le score.
  Lire « plus finement » la gazette ne gagne presque rien (45 matchs au lieu de 60).
- Or un coach joue en une saison 14 matchs, répartis sur des dizaines de paires de plans : il voit rarement plus de 2 ou 3 fois la même paire.
- Bonus inattendu : dans la vraie ligue, la roue **dessinée** ne colle pas toujours au moteur. Sol, Contre et Pressing sont forts en eux-mêmes (55 à 57 points sur 100
  contre tout le monde), Chaos et Lecture faibles (44-45). Quelques liens de la roue sont presque nuls (Mur bat Sol : 53 ; Mur bat Contre : 52 ; Aérien bat Sol : 55)
  et un est **à l'envers** (Chaos « bat » Mur : 44). Un coach qui apprend par l'expérience apprendra donc d'abord « le Pressing, ça marche » plutôt que la roue.

## 2. Des coachs qui apprennent, sur 1 à 3 saisons

Chaque coach simulé ne voit que **ses** matchs (sauf mention). Ses 7 adversaires ont des habitudes (2 ou 3 plans favoris), et leurs plans sont visibles après chaque match.
Chiffre = points par match gagnés **en plus d'un coach qui choisit au hasard** (sur 100 ; +7 ≈ une victoire de plus par saison). 3 000 carrières par profil ;
les écarts de moins de 1 point ne sont pas significatifs.

| Coach | après 5 matchs | 1 saison (14) | 3 saisons (42) | relations justes, fin S1 / S3 (sur 19) | fausses croyances fin S1 / S3 |
|---|---|---|---|---|---|
| au hasard | 0 | 0 | 0 | — | — |
| a. retient seulement ses 3 derniers résultats | +0,8 | +1,1 | +1,8 | 3 % / 16 % | 0,7 / 2,9 |
| b. retient ce que raconte la gazette (tirs, occasions…) | +0,7 | +2,7 | +3,1 | 6 % / 17 % | 0,6 / 2,4 |
| c. carnet qui agrège tout | −0,4 | +2,7 | +3,8 | 14 % / 26 % | 1,3 / 3,1 |
| c. + lit la gazette de **toute** la ligue | +1,9 | +2,9 | +3,2 | 28 % / 43 % | 3,9 / 5,3 |
| d. carnet + bon stratège qui commente **après** le match (juste 80 %) | +0,6 | +2,4 | +3,6 | 18 % / 35 % | 1,1 / 1,8 |
| carnet + **cercle public** | +0,4 | +3,0 | +4,5 | 24 % / 35 % | 2,1 / 3,6 |
| carnet + phrase-indice dans la gazette (50 % des contres, 5 % de fausses) | +0,3 | +1,3 | +3,0 | 13 % / 27 % | 1,4 / 2,6 |
| carnet + phrase-indice **parfaite** (plafond) | +0,3 | +2,5 | +4,6 | 17 % / 34 % | 0,6 / 1,1 |
| carnet + stratège qui **conseille avant** le match (juste 75 %) | **+4,0** | +4,3 | +3,9 | 15 % / 25 % | 1,6 / 3,6 |
| phrase 50 % + cercle public + conseil avant le match | **+4,9** | **+5,3** | +4,6 | 25 % / 34 % | 1,9 / 2,9 |
| e. connaît la roue (comme aujourd'hui) | +5,0 | +7,5 | +8,6 | 58 % (la roue ≠ moteur) | 2,0 |
| connaît le vrai tableau du moteur (plafond absolu) | +8,1 | +9,6 | +10,1 | 100 % | 0 |

Ce qu'il faut en retenir :
1. **Le vrai goulot, ce n'est pas le bruit, c'est le nombre d'essais.** Même avec une phrase qui dit la vérité à chaque match (« plafond »), le coach ne gagne que +2,5 en une saison :
   chaque match n'éclaire qu'une paire, et pour trouver ce qui bat le Pressing d'un ami il faut avoir essayé les bons plans contre lui. Rendre les phrases plus
   fiables (30 % → 70 % → 100 %) change peu.
2. **Le résultat seul fabrique des superstitions** : le coach « a » finit la 3e saison avec ~3 relations justes et ~3 fausses. Le carnet et la gazette réduisent un peu ce
   rapport, sans l'éliminer. Juju trouvait ça drôle (« c'est peut-être le hasard, mais eux ne le savent pas ») : ce sera bien le cas, et souvent.
3. **Lire toute la ligue** double les relations connues (28 % au lieu de 14 %) mais **pas les points** (+2,9 au lieu de +2,7), et triple les fausses croyances :
   l'avantage au joueur qui a du temps existe, mais il est faible.
4. **Le stratège vaut quelque chose seulement s'il parle AVANT le match** (« contre leur Pressing, j'essaierais… ») : +4 dès les premiers matchs, soit la moitié
   de la roue. Un stratège qui commente après coup ne rapporte presque rien en points (il aide à remplir le carnet).
5. **Garder le cercle public** aide un peu (+0,3 à +0,9) et rassure les débutants. Attention : si le guide dit aussi « chaque plan de base bat 2 plans et en craint 2 »,
   le cercle public **trahit l'étoile** (il ne reste que deux sens possibles : un seul match bien lu suffit). Ne pas annoncer cette règle.
6. **Ordre de grandeur** : toute la roue vaut ~7 points sur 100 par match, **une victoire de plus par saison**. La cacher retire environ les deux tiers de cet avantage
   la première saison. Le classement dépendra un peu plus du hasard et des effectifs, un peu moins du choix des plans.

## 3. Des relations plus riches : PLUS faciles à apprendre, si elles se voient à chaque match

Modèle : le vrai bruit des matchs du moteur (écarts réels d'un match à l'autre, avec leurs liens), plus l'effet propre à chaque type de relation.

| Type de relation (pour le plan favorisé) | ce qui se voit | matchs pour en être sûr |
|---|---|---|
| Domination, comme aujourd'hui (+8 %) | le score | ~40 |
| Domination forte (+15 %) | le score | ~13 |
| **Usure** : égalité, mais l'adversaire perd 6 de forme de plus | la fatigue | **1** |
| Usure légère (+3 de forme) | la fatigue | 3 |
| **Occasions** : un peu moins de points, mais +1,5 occasion | les occasions | **2** |
| **Verrouillage** : 3 occasions de moins au total, plus de nuls | match fermé | **2** |
| Possession stérile (+10 % d'attaques, rien au score) | les attaques | 7 |
| Casse (+0,8 blessure infligée) | les blessures | 8 |

Le coach connaît la **liste** des types (le guide peut la décrire) mais pas qui fait quoi. Part des paires bien identifiées (bon type et bon sens) après avoir vu N fois la même paire :

| Monde | 1 match | 2 matchs | 3 matchs | 5 matchs |
|---|---|---|---|---|
| actuel : bat / craint / neutre (3 réponses possibles) | 39 % | 44 % | 47 % | 52 % |
| bat / craint avec un contre à +15 % | 45 % | 53 % | 58 % | 65 % |
| riche : 6 types × 2 sens + neutre (13 réponses possibles) | 42 % | 53 % | 61 % | 70 % |

Même avec 13 réponses possibles au lieu de 3, le monde riche s'apprend **mieux**, parce que l'usure (94 % après 2 matchs), les occasions (81 %) et le verrouillage (78 %)
laissent une trace nette à chaque match. La domination, elle, reste noyée (18 % après 2 matchs). Règle simple : **chaque relation doit laisser une trace d'au moins
1,5 « bruit de match » sur un chiffre que la gazette raconte** (fatigue ≥ +4 à +6 de forme, occasions ±1,5 à 3), sinon elle restera une rumeur.

## 4. Recommandations

1. **Cercle public : oui**, étoile, jokers et signatures cachés. Ne pas écrire nulle part la règle « chaque plan bat 2 et craint 2 ».
2. **Une phrase caractéristique par type de relation**, qui sort dans la moitié des cas où la relation joue, et presque jamais sinon (≤ 5 %). Viser plus haut n'apporte
   presque rien : c'est le nombre d'essais qui limite.
3. **Donner aux relations des effets visibles à chaque match** (usure, verrouillage, occasions) plutôt que seulement « +8 % » : ce sont eux qui rendent l'apprentissage
   possible en une demi-saison. Si la domination reste, la passer à ~+15 % pour qu'elle se sente (13 matchs au lieu de 40), ou l'accompagner d'un effet visible.
4. **Le stratège conseille avant le match** (une piste à essayer contre le plan favori de l'adversaire, juste 1 fois sur 2 à 3 sur 4 selon son niveau) :
   c'est là qu'il vaut quelque chose (+4 points sur 100, la moitié de la roue). Les **stratèges spécialisés** s'y prêtent bien : fiables sur leur famille de plans, flous ailleurs.
5. **Le carnet se remplit tout seul** pour tout le monde (rumeur → semble → confirmé), avec des seuils : « confirmé » seulement après 2 indices concordants.
   Cela limite l'avantage de celui qui a le temps de tout relire, et freine les superstitions sans les supprimer (elles font partie du charme).
6. **Avant de cacher la roue, rééquilibrer la force propre des plans** (Sol/Contre/Pressing 55-57 contre Chaos/Lecture 44-45 dans la vraie ligue), et revoir
   les liens presque nuls ou à l'envers (Mur > Sol, Mur > Contre, Chaos > Mur) : sinon ce que les coachs « découvriront », c'est surtout « jouez Pressing ».

## Limites
- Matchs entre clubs proches de la vraie ligue (6 paires) ; plans de base et jokers seulement (les signatures héritent de leur couleur).
- Coachs simulés : simples et réguliers ; un vrai ami raisonne mieux (il discute, déduit), mais oublie aussi plus. Les adversaires ne s'adaptent pas.
- La part « relations justes » est comptée par rapport au **moteur** (19 relations nettes à 57 % ou plus, 7 paires neutres), pas par rapport à la roue dessinée.
- Le monde riche (partie 3) est un modèle : effets ajoutés au vrai bruit du moteur, pas encore codés dans le jeu.
