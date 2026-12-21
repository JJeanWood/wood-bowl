# Les variantes (21/12, décision de Juju)

Les 20 signatures colorées deviennent des **variantes de leur couleur**, débloquées par la maîtrise (`VARIANTES_K` dans moteur.js).

- Au départ : 8 plans (5 de base + Équilibré, Chaos, Lecture ; le Chaos et la Lecture gardent leurs conditions de composition).
- Une couleur maîtrisée à **50** ouvre ses 4 variantes (`varianteOuverte`), si la composition le permet (conditions inchangées). La règle passe par `schemasPossibles` / `tacPermise` : interface, ordinateur, pilote, éclaireur (qui l'estime d'après les plans vus) la suivent. Une variante verrouillée demandée retombe en Équilibré.
- Une variante fait progresser **la maîtrise de sa couleur** (`gagnerXp`) et en profite : contres, résistance, rodage = maîtrise de la couleur (`maitPct`). Ses paliers (Rodée / Maîtrisée / Parfaite) suivent la couleur : 50 / 70 / 85 (`VARIANTES_K.paliers`). Une seule notion visible : la maîtrise de la couleur. (Le partage « famille » à 40 % de la maîtrise est supprimé, devenu inutile.)
- Mêmes contres que la couleur, effets propres inchangés.
- Plateau : toutes les variantes s'affichent ; verrouillées = grisées avec « maîtrisez le Mur à 50 » (toucher : explication et maîtrise actuelle). Message du vestiaire quand une couleur passe 50.
- Vraie ligue (`migrerVariantes`, une fois, `S.varV1`) : un club garde les variantes qu'il jouait (`T.strat.varLib`), même si sa couleur est sous 50 ; sa couleur a reçu la maîtrise correspondante (rejouée sur l'historique, plafonnée à 60). Gardées : Guiboles Orchestre ; Pigeons Nuée ; Chiens Ombres ; Érudits Nuée, Septième, Orchestre, Commando, Bélier, Académie ; Tataneurs Ombres ; Sylvebrune Ballet. Couleurs déjà ouvertes : Pigeons Aérien, Tataneurs Contre, Groslard Mur, Sylvebrune Aérien.

## Équilibre (consigne de Juju : remonter les faibles sans baisser personne ; la Lecture jamais diminuée)
Mesure : `MAITALL=70 node labo10/mesure_plans.js . 80 <ligue> [sig]` (vrais clubs de force proche, domicile/extérieur équilibrés, maîtrise 70 partout ; variantes : condition supposée remplie). Bruit ≈ ±1 point.

| | avant | après |
|---|---|---|
| Jeu au sol | 49 | 49 (att 1,05 → 1,06, +1 % déf) |
| Contre-attaque | 48 | 50 (att .98 → 1, déf 1,03 → 1,04) |
| Pressing | 51 | 50 |
| Aérien | 49 | 48-49 |
| Mur | 48 | 50 (att .9 → .92, déf 1,08 → 1,09 ; Parfaite .96) |
| Équilibré | 50 | 49 |
| Chaos | 53 | 52 |
| Lecture du jeu | 52 | 52 (inchangée : elle n'est pas faible ; la maîtrise ne réduit jamais sa lecture et ne lui donne jamais de malus) |

Variantes (avant → après) : Ballet 44 → 48, Curée 45 → 48, Verrou 45 → 48, Septième 50 → 50, Ombres 46 → 49, Nuée 43 → 48, Bélier 50 → 49, Commando 54 → 54, Académie 47 → 49, Vieille Garde 45 → 49, Pacte 43 → 49, Troupeau 50 → 51, Orchestre 49 → 49, Pelote 50 → 49, Feinte 49 → 49, Capitaine 47 → 49, Banc 53 → 53, Catapulte 48 → 49, Bouclier 46 → 49, Cousins 46 → 49.
Moyen : `VAR_K` (petit bonus attaque + défense, de +0,4 % à +3,6 %), effets propres intacts. Commando (54) et Banc qui chante (53) restent au-dessus : on ne baisse personne.
Fichiers : `labo10/mesure_variantes_base.txt`, `labo10/mesure_variantes_sig.txt`, capture `labo10/variantes_plateau.png`. Test : `multijoueur/test_variantes.js`.
