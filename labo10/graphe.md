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

**Correction (étape 2)** : dans cette première mesure, les signatures et les jokers dont la composition n'était pas réunie étaient joués… en Équilibré par le moteur (`tacPermise`). La mesure de l'étape 2 lève les conditions de composition : ce sont ses chiffres qui font foi.

Test : `node multijoueur/test_graphe.js`.

# Étape 2 (17/12, validée par Juju) : 4 signatures par sommet, conditions à 2, six nouvelles

## Rangement (FAMILLE)
- vert (sol) : Septième Homme, Orchestre, **Pelote**, Bélier
- bleu (contre) : Ballet, **Feinte**, Commando, Ombres
- rouge (pressing) : Curée, **Capitaine**, **Banc qui chante**, Pacte Sale
- jaune (aérien) : **Catapulte**, Cousins Ennemis, Nuée, Académie
- gris (mur) : Verrou, Muraille, Vieille Garde, **Bouclier**

## Conditions de peuple à 2
Septième 2 humains, Ballet 2 elfes, Nuée 2 gobelins, Curée 2 orques, Verrou 2 nains, Ombres 2 elfes noirs, Muraille 2 mastodontes ;
Pacte Sale : au moins 1 orque et 1 gobelin ; Cousins Ennemis : au moins 1 elfe et 1 elfe noir.

## Les six nouvelles (réglages dans `SIG2_K`, moteur.js)
- **La Pelote** (2 passeurs + 2 coureurs) : +5 pts de possession (+7 au palier 2), +6 de fatigue pour l'adversaire ; prix : une attaque sur dix se perd (1 sur 20 au palier 3).
- **La Feinte** (2 coureurs + 2 piliers) : 1re mi-temps +6 % déf / −6 % att et le rapport du stratège annonce « Mur défensif » ; 2e mi-temps +8 % att (+10 % au palier 2).
- **Le Capitaine** (un titulaire à 20 matchs au club ; une légende au pouvoir Capitaine prend le brassard d'office) : +3 % att/déf par but de retard (max +9 %), un quart de cartons en moins ; capitaine sorti sur blessure : −10 %.
- **Le Banc qui chante** (3 remplaçants valides) : un pressing (+3 %/+3 %, possession du pressing) à fatigue moitié moindre ; chaque remplaçant resté sur le banc perd 1 de camaraderie. NB : les clubs de l'ordinateur à 8 joueurs n'ont que 2 remplaçants.
- **La Catapulte** (un cogneur de force ≥ 20 et un coureur) : une fois par mi-temps, sa première attaque devient un lancer du coureur, défense comptée à 75 % (65 % au palier 2) ; 1 fois sur 6 le coureur atterrit mal (sonné ou blessé). *Réglé* : 30 % de défense ignorée et un tir en plus donnaient 68 % ; le lancer remplace désormais une attaque normale et ignore 25 %.
- **Le Bouclier** (2 piliers) : ciblages adverses ratés 1 fois sur 2 (2 sur 3), coups d'un cran moins graves. *Réglé* : prix −5 % → −2 % en attaque et +3 % en défense (36 % mesurés avec −5 %).
- Gazette : 3 à 5 phrases par moment (pelote, feinte, capBrassard, capCri, capSorti, bancChante, catapulteBut/Rate/Sonne/Blesse, bouclierPare), sans nommer le plan.
- Emblèmes : dessinés en SVG (`EMBLEMES`) en attendant des images `img/embl/<id>.webp`.

## Mesure (labo10/mesure_graphe.js, conditions de composition levées, 60 × 2 × 4 = 480 matchs par paire, 28 plans)
Points (V 1, N ½) contre les 8 plans de référence : Sol 52,4 · Contre 47,9 · Pressing 53,7 · Aérien 50,8 · Mur 43,9 · Équilibré 53,2 · Chaos 46,4 · Lecture 51,7.
Contre les 28 plans : la Lecture monte à 59,8 (elle lit toutes les signatures et prend le bonus entier : Juju a demandé de ne pas toucher à la Lecture pour l'instant, `LECTURE_K`), Pressing 55,6, les autres ≤ 53,3.
Liens : pleins 63 à 74 ; jokers (demi-bonus) 60 à 67.
Signatures (contre les 8 de référence) : Pelote 47,5 · Feinte 50,3 · Capitaine 47,0 · Banc 51,6 · Catapulte 51,9 (après réglage) · Bouclier 45,4 (après réglage) ;
anciennes : de 38 (Verrou, Pacte) à 52 (Muraille). Les anciennes signatures ont été réglées dans leur vraie composition (peuples, postes) : sans elle, certaines (Verrou, Pacte, Ballet, Nuée) tombent sous 45 ; elles ne sont pas retouchées ici.
