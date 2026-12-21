# La famille neutre (Juju, 21/12)

La Lecture du jeu et le Chaos deviennent des **variantes de l'Équilibré**. La famille neutre rejoint les 5 couleurs : il y a 6 familles.
Aucune autre variante neutre n'est ajoutée.

## Ce qui change
- **Au départ, 6 plans** : les 5 plans de base et l'Équilibré. La Lecture et le Chaos s'ouvrent quand l'Équilibré est maîtrisé à 50 (`VARIANTES_K.seuil`), composition permettant, comme toutes les variantes.
- **Maîtrise partagée** : jouer la Lecture ou le Chaos fait monter la maîtrise de l'Équilibré. Une variante prend la maîtrise de sa famille (contres, rodage, paliers 50/70/85, styles 40/80).
- **Code** : `FAMILLE_V` (moteur.js) = `FAMILLE` + {lecture, chaos → equilibre}. C'est la famille de MAÎTRISE, utilisée par `estVariante`, `couleurMait`, `varianteOuverte`, `maitrise`, `maitPct`, `gagnerXp`, l'annonce « ses variantes s'ouvrent », le plateau et `migrerVariantes`.
  `FAMILLE` reste la couleur du GRAPHE et ne bouge pas.

## Les exceptions (voulues par Juju)
- **Relations de force propres** : `teintePlan` lit `FAMILLE`, donc la Lecture et le Chaos gardent leurs liens. L'Équilibré les bat toujours (demi-bonus). Le Chaos bat le Mur et la Lecture. La Lecture n'hérite d'aucun lien de l'Équilibré. Vérifié dans `test_variantes`.
- **Styles propres** : chacune garde ses 9 façons (`SPE_TOURS.lecture`, `SPE_TOURS.chaos`). Ses paliers 40/80 se lisent sur la maîtrise de la famille (voir l'étape 3 : maîtrise par plan).
- **Exécutants et connaissance des joueurs propres** : passeurs pour la Lecture, cogneurs et coureurs pour le Chaos (`EXE_K.cles`). `p.pm` est rangé par `pmCoul` : la Lecture et le Chaos gardent leur propre compteur.
- **Le Chaos garde lui aussi ses paliers d'avant** (personne ne perd rien) : `maitrise(T,'chaos')` = le meilleur entre ses paliers propres et celui de la famille.
- **La Lecture n'est jamais diminuée** :
  - aucun malus ;
  - `maitrise(T,'lecture')` = le meilleur des deux niveaux entre ses paliers d'avant (sa propre expérience, échelle des signatures) et le palier de la famille ;
  - sa maîtrise en % (celle de la famille) est toujours au moins égale à son ancienne maîtrise propre ;
  - verrouillée au départ seulement, comme toute variante.

## Écrans
- Plateau des disques : la bande « Neutre » (qui s'appelait « Jokers ») montre l'Équilibré, puis la Lecture et le Chaos.
  Tant qu'elles sont fermées, elles sont grisées avec « maîtrisez l'Équilibré à 50 ». Au toucher : « Une variante de la famille neutre… Elle garde ses propres forces et faiblesses (l'Équilibré la bat toujours). »
  Captures : `labo10/neutre_plateau_ferme.png`, `labo10/neutre_plateau_ouvert.png` (Équilibré à 55, deux passeurs : Lecture jouable ; Chaos grisé faute de composition).
- Guide « qui bat qui ? » et aide de la maîtrise : la famille neutre est expliquée.

## Vraie ligue : personne ne perd rien
Migration `migrerNeutre` (une fois, `S.neutreV1`), dans `migrer`, `vuePour` et au serveur, après `migrerVariantes` :
- une Lecture ou un Chaos joués (expérience ou historique) restent ouverts (`varLib`) ;
- la maîtrise de l'Équilibré est au moins la meilleure de ses membres, plafonnée à 60.

À la bascule du fichier du 18/12 (`test_variantes`), la maîtrise de la famille neutre vaut :
Guiboles 60, Chaos Gringos 51, Tataneurs 41, Pigeons 14, Chiens 14, Érudits 8, Groslard 0, Sylvebrune 0.

La Lecture et le Chaos restent ouverts pour :
- Guiboles : Lecture (et le Chaos par la famille à 60) ;
- Chaos Gringos : Chaos (et la Lecture par la famille à 51) ;
- Tataneurs : Lecture et Chaos ;
- Pigeons et Chiens : la Lecture, déjà jouée.

Toutes les variantes jouées en S1 restent ouvertes.

## Équilibre (méthode `labo10/mesure_plans.js`, vrais clubs de force proche, domicile/extérieur équilibrés)
`MAITALL=70`, 80 matchs par côté et par paire, soit 1 920 par duel. Force propre contre un tirage uniforme des 7 autres plans :

| | sol | contre | pressing | aérien | mur | équilibré | chaos | lecture |
|---|---|---|---|---|---|---|---|---|
| avant | 49 | 51 | 49 | 49 | 49 | 49 | 52 | 52 |
| après (1er jet) | 50 | 51 | 49 | 49 | 50 | 49 | 49 | 52 |
| après (final) | 50 | 51 | 49 | 49 | 49 | 49 | 52 | 51 |

- Tous les plans sont dans 49-52, et la Lecture ne bouge pas.
- Premier jet : le Chaos perdait 3 points à maîtrise 70 (49), car ses paliers de variante le mettaient « Maîtrisé » là où l'échelle des signatures le mettait déjà « Parfait ». Corrigé : il garde ses paliers propres. Mesure finale (`mesure_neutre_apres.txt`) : sol 50 · contre 51 · pressing 49 · aérien 49 · mur 49 · équilibré 49 · chaos 52 · lecture 51. Tout est dans 49-52, la Lecture et le Chaos sont au même niveau qu'avant (±1 de bruit).
- À maîtrise 90 partout (50 matchs, bruit ±1,5) : sol 49, contre 51, pressing 49, aérien 49, mur 52, équilibré 47, chaos 51, lecture 51.

Fichiers : `labo10/mesure_neutre_avant.txt`, `mesure_neutre_apres.txt`, `mesure_neutre_apres90.txt`.

## Tests
- `test_variantes` (22 variantes, 6 plans au départ, famille neutre, liens propres, Lecture intacte, vraie ligue).
- `test_bascule` compare les plans par famille (`FAMILLE_V`).
- `test_styles.py` : la famille neutre à 41 propose les styles de l'Équilibré, de la Lecture et du Chaos.
