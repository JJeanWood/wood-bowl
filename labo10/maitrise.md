# Maîtrise des plans, exécutants et rodage (21/12, décisions de Juju)

## 1. Maîtrise des plans par club (`MAITRISE_K`, moteur.js)
- `T.strat.xp[plan]` = expérience en matchs (privée : `vuePour` retire `T.strat` des autres clubs). Maîtrise 0-100 sur la courbe `MAITRISE_K.courbe` : 10 après 1 match, 26 après 3, 62 après 10, 85 après 16, 100 à 36.
- Gain par match officiel (championnat, coupe) : plan du coup d'envoi 1 (×1,2 victoire, ×0,8 défaite), plan de mi-temps 0,4. Oubli : −2,5 % par match joué avec un autre plan, jamais sous 35 % du record. Rotation de 3 plans : ≈ 51 après 2 saisons, 65 après 3, 88 à la longue ; de 6 plans : ≈ 29 puis 50.
- Les niveaux (Rodée / Maîtrisée / Parfaite, galons, effets « Parfaite » des plans de base) suivent : 3 / 10 / 16 matchs.
- Contre : bonus × `kContre(contreur, victime)` = 0,37 + 0,0024 × m(contreur) − 0,0008 × m(victime), borné 0,25-0,75. Hors contre : `horsContre` ±0,6 % (dans le RODAGE, voir 4).
- La Lecture du jeu n'est jamais diminuée (consigne de Juju) : sa lecture garde tout son bonus, jamais de malus de rodage.
- Le pronostic (barre « Vos chances », Barnabus, écarts des disques) et l'éclaireur estiment la maîtrise adverse d'après ses plans joués visibles (`maitriseEstimee`), jamais d'après ses secrets.
- Éclaireur : « Ils jouent le Pressing les yeux fermés », « leur plan fétiche », « s'ils le sortent, ils le découvriront », « votre contre manque de rodage : X, que vous maîtrisez, contre aussi ». Verdict du plan (`vpMaitrise`) : « votre contre manquait de rodage », « ils ont encaissé mieux que prévu »… (textePlan, tableau noir, « Pourquoi ? », leçon). Messages du vestiaire : niveau atteint, plan qui s'oublie.
- Pilote et ordinateur : `meilleurPlan` pondère chaque lien par `kContre` (maîtrise adverse estimée), + maîtrise, + répertoire (3 meilleurs), + exécutants ; sans information, le plan le mieux maîtrisé. L'ordinateur revient à ses plans rodés (`contreMaitrise`, choix pondérés).
- Affichage : jauge sous chaque disque, « maîtrise X/100 · vos exécutants : … » au toucher, aide « ? » ; Club › Le club › « Mon répertoire ». Captures `labo10/maitrise_plateau.png`, `maitrise_repertoire.png`.
- Migration (`migrerMaitrise`, une fois, `S.maitV2`, dans `migrer`, au serveur et dans `vuePour`) : historique rejoué (saison en cours et précédente), plafond 60.

### Cibles du contre (`labo10/mesure_maitrise.js`, vrais clubs, 9 600 puis 7 200 matchs par case)
| contreur / victime | visé | mesuré (maîtrise seule) | mesuré (version finale, tout compris) |
|---|---|---|---|
| 90 / 20 | ~62 | 62,4 | 62,5 |
| 50 / 50 | ~57 | 57,3 | 57,5 |
| 20 / 90 | ~53 | 52,1 | 53,7 |
| 90 / 90 | ~58 | 58,2 | 58,7 |
Ancien jeu : 65 dans tous les cas.

## 2. Exécutants (D)
Postes clés (`EXE_K.cles`) : Sol piliers + coureurs, Contre coureurs, Pressing cogneurs (+ forme), Aérien passeur + coureurs, Mur piliers + cogneurs, Lecture passeurs, Chaos cogneurs + coureurs, Équilibré aucun ; variantes = leur couleur. s = note au poste des clés (+ connaissance du plan, voir E) − moyenne de ses titulaires ; f = 1 + 0,02 s, borné 0,85-1,15 ; agit sur la partie positive du bonus du plan, le contre donné (×f) et subi (×(2 − f)). Part absolue : essayée à 0,25, elle creusait l'écart des Guiboles → 0 (purement relatif : on récompense le « deck building », pas la richesse).
Mesure (`labo10/mesure_executants.js`) : plan le mieux servi − plan le plus mal servi, contre l'Équilibré +0,8 point ; quand le plan contre l'adversaire +3,5 points.

## 3. Connaissance des joueurs (E)
`p.pm[couleur]` (titulaire 1, entré en jeu 0,5, mi-temps 0,4 ; −2 % par match joué avec un autre plan ; suit le joueur) → jusqu'à +4 de note pour l'exécution, dans `executants` seulement. Fiche du joueur (son club) : « Connaît bien : … ». Privé. Vraie ligue : borne basse sm + n(couleur) − N, plafonnée à mi-chemin.

## 4. Le RODAGE plafonné
Maîtrise hors contre × exécutants × automatismes (noyau = 2/3 meilleures paires), bornés ensemble en attaque et en défense (`RODAGE_K` 0,97-1,04) ; un seul facteur « Le rodage » dans « Pourquoi ? » (détail au toucher).
Mesure (`labo10/mesure_rodage.js`, `mesure_rodage.txt`) : équipe parfaitement rodée (même plan maîtrisé à 100, mêmes titulaires depuis 40 matchs, joueurs qui le connaissent) contre la même équipe neuve : **+7,9 points** sans contre ; +12,5 quand elle contre (la part du contre suit la table de Juju ci-dessus). Recrue de +5 de note : +1,9 point dans l'équipe rodée (+1,7 sans rodage) : elle reste un renfort. (Deux des six paires de clubs sont très déséquilibrées dans le fichier, la moyenne reste parlante.)

## 5. Vraie ligue : maîtrise de départ (3 meilleures couleurs, plafond 60)
Guiboles Lecture 60, Sol 17, Chaos 8 · Pigeons Aérien 60, Pressing 20, Contre 15 · Chiens Pressing 40, Contre 31, Mur 15 · Chaos Gringos Chaos 48, Pressing 33 · Érudits Sol 42, Aérien 30, Contre 28 · Tataneurs Contre 60, Lecture 41, Pressing 30 · Groslard Mur 50, Sol 22 · Sylvebrune Aérien 53, Contre 44.

## 6. Répertoire contre zapping, saison 2 de la vraie ligue (`labo10/mesure_repertoire.js`, 102 paires de simulations appariées)
Club test qui garde 3 plans (« rep ») ou qui contre à chaque match le dernier plan adverse (« zap »), les autres au pilote :
- ancien jeu : zapping meilleur de 0,17 ± 0,07 pt/match ;
- nouveau jeu (tout compris) : répertoire +0,02 ± 0,04 pt/match (égalité). Le zapping n'est plus rentable, sans que garder ses plans écrase tout : l'effectif décide toujours.

## 7. Les Guiboles en S2 (30 simulations par ligne ; écart = points par match des Guiboles − moyenne des 5 autres amis)
| | rang moyen | 1ers | écart |
|---|---|---|---|
| ancien jeu, Guiboles au pilote | 1,76 | 76 % | +0,78 |
| nouveau jeu, Guiboles au pilote (exécutants purement relatifs) | 1,83 | 67 % | +0,77 |
| nouveau jeu, part absolue 0,25 (abandonnée) | 1,43 | 80 % | +0,93 |
| ancien jeu, Guiboles fidèles à leur Lecture (comme en S1) | 1,97 | 53 % | +0,68 |
| nouveau jeu, Guiboles fidèles à leur Lecture | 1,77 | 63 % | +0,68 |
Bruit ≈ ±0,1 pt/match et ±9 % sur « 1ers ». Leur Lecture (60 au départ, 97 en fin de S2) n'est pas diminuée ; elle encaisse mieux les contres, d'où un peu plus de titres quand ils y restent fidèles, sans écart moyen supplémentaire.
