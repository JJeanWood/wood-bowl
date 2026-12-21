# Le trois-quarts et la reconversion (17/12, essai dans le Labo)

## Le trois-quarts (« 3/4 », pluriel « Trois-quarts »)
Bouche-trou de luxe : il prend la place qui manque.
- **Notes** : modificateur de poste +1 / +1 / +1 (aucune note forte, aucune effondrée). Valeur au poste = moyenne des trois notes (toutes « principales »). Note travaillée par défaut (déclic) : vitesse.
- **Rôle au coup d'envoi** (`rolesTQ`, sans hasard) : d'abord un poste sous le minimum (3 cogneurs, un pilier comptant pour un cogneur ; 2 coureurs ; 1 passeur) qui est aussi celui d'un titulaire absent ; puis le plus gros manque ; puis le poste d'un titulaire absent ; sinon le poste le plus faible (note moyenne de ses spécialistes). Pilier absent → rôle de cogneur. Deux 3/4 se répartissent les manques.
- **Efficacité** : `TROISQ_K.eff` = 0,88 × l'apport d'un spécialiste aux mêmes notes, dans le rôle tenu (attaque, défense, tirs, passes, fautes suivent le rôle via `pj`).
- **Entrée en cours de match** : il prend le rôle du sortant (même coefficient, pas de perte en plus).
- **Malus « sans passeur / cogneur / coureur »** : un poste tenu par un 3/4 n'est pas vide (`postesTenus`).
- **Signatures** : il ne compte JAMAIS pour les conditions de poste (2 passeurs, 3 coureurs, Orchestre, Lecture, Commando, Pelote, Feinte, Catapulte, Bouclier, Bélier…), même quand il joue ce rôle. Il compte normalement pour les peuples (Ballet, Enfants du pays…), l'âge (Académie, Vieille Garde), l'ancienneté (Capitaine) et le banc (Banc qui chante). Écrit dans l'infobulle, la fiche, le lexique, le tutoriel, l'album et le guide des plans.
- **Remplaçant automatique** : un 3/4 convient à n'importe quel poste manquant, après un spécialiste du bon poste. L'ordinateur donne d'abord une place restée vide à un 3/4.
- **Capacités** : génériques (cuir, increvable, esquive, discipline ; super : sang-froid, capitaine, souffle, roc). Salaire normal (sur les notes). Demande au marché 0,9. MIN_POSTE 0. Squelette : portrait de coureur.
- **Apparition** : environ 13 % des joueurs créés au hasard (`TROISQ_K.part`, mesuré 13,1 %) : marché solo, marché commun et offres privées de la ligue, intersaison, ordinateur ; à la draft, la 12e place du gabarit (le plus souvent un 3/4). Jamais mastodonte. Repère du marché de ligue : `NOTE_MARCHE['Trois-quarts']` = 51,4 / 56,3 / 61,6 / 66,4 / 71,2.
- Ancienne sauvegarde : l'ancienne conversion des trois-quarts d'avant (devenus cogneurs/coureurs) est retirée : un 3/4 reste un 3/4.

## Mesures (`labo10/mesure_troisquarts.js 40`, résultats dans `mesure_troisquarts.txt`)
Points de victoire (V 1, N ½), 4 adversaires × 40 graines × domicile/extérieur.
| Situation | Écart |
|---|---|
| Même joueur, titulaire en 3/4 plutôt que dans son poste (42 cas, vraie ligue + clubs de test) | **−4,3** (de −0,4 à −7,7) |
| Trou au passeur, vraie ligue : 3/4 − joueur hors poste (malus « sans passeur ») | **+5,4** |
| Trou au passeur, vraie ligue : vrai passeur − 3/4 | +3,2 |
| Trou au passeur, tous clubs (13) : 3/4 − hors poste | −5,6 |
Constat : dans la vraie ligue, le 3/4 fait ce qu'on veut (moins bon qu'un spécialiste, nettement meilleur qu'un trou). Dans les clubs de l'ordinateur de division 4, un COGNEUR hors poste vaut déjà autant qu'un vrai passeur (−0,7 : le malus « sans passeur », −8 % en attaque, pèse moins qu'un cogneur en défense) : ce n'est pas le 3/4, c'est la valeur du passeur à bas niveau. À revoir avec l'équilibre des postes si Juju le souhaite.

## La reconversion (une fois par carrière, définitive)
- Fiche d'un joueur de mon club → « Reconversion » → un bouton par poste ouvert, avec sa valeur au nouveau poste (notes actuelles, formule du nouveau poste).
- Postes ouverts : tous sauf Pilier (et Magicien en pause) ; un mastodonte reste pilier ; une légende ne change pas de poste.
- Coût : `RECONV.mois` = 4 salaires (un mois), au moins 15 po. Refusé : blessé, déjà absent, huissiers, caisse insuffisante, déjà reconverti.
- Un match de stage (absent), puis 4 matchs à apprendre le poste : −15 %, −11,25 %, −7,5 %, −3,75 % (`p.apprend`, décompté après chaque match hors stage).
- `p.reconverti = {de, vers, saison}` : impossible de recommencer (ni par l'événement de vestiaire « changer de poste »).
- Gazette : une brève parmi cinq ; en ligue, aussi dans les nouvelles de la ligue.
- Ligue : geste `reconversion` (ligue.js `appliquerAction`, contrôle : mon joueur, pas déjà reconverti, caisse) ; bouton intercepté dans ligue-ui.js (`reconv-go`).

Test : `node multijoueur/test_troisquarts.js` (rôles, malus, signatures de poste fermées / peuple-âge-ancienneté-banc ouvertes, remplaçant automatique, matchs complets, reconversion, malus décroissant, sauvegarde, geste de ligue).
