# La courbe de Juju (19/12) et la grande foire de la relève

Ce document remplace les cibles chiffrées du « cap à long terme » de ce matin. L'architecture reste la même : l'échelle ancrée (`ECHELLE_K`), le frein en haut (`PROG_K.frein`) et le solo à part. Seuls les chiffres changent, plus un nouveau mercato de rentrée pour la vraie ligue.

## A. La courbe de progression (ligue neuve)

**Méthode.** J'ai simulé 16 ligues neuves de 8 clubs (6 amis au pilote automatique, 2 clubs de l'ordinateur) sur 15 saisons. J'ai comparé ce matin et maintenant, avec les mêmes graines. Il n'y a eu aucune erreur.

**Comment lire le tableau.**
- Les notes sont des notes au poste, pour les joueurs des amis, sans les légendes.
- « S0 » est le début de la saison 1 ; « S5 » est la fin de la saison 5.
- Chaque case donne la valeur de ce matin, puis la valeur de maintenant.
- La colonne « Légendes / club » compte les légendes en activité dans chaque club d'ami : les légendes maison et celles arrivées par offre.

| Moment | Effectif | Titulaires (cible) | % or | % mythril | Mythril / club d'ami | Légendes / club | Meilleur joueur (max) |
|---|---|---|---|---|---|---|---|
| S0 | 50,7 → 50,5 | 52,0 → **51,8** | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 67 → 67 (72) |
| S1 | 55,1 → 55,8 | 56,2 → **56,9** (56) | 0 → 0 | 0 → 0 | 0 → 0 | 0,3 → 0,3 | 70 → 72 (79) |
| S2 | 60,1 → 62,2 | 62,2 → **64,1** (62) | 0,1 → 0,3 | 0 → 0 | 0 → 0 | 0,5 → 0,5 | 75 → 77 (81) |
| S3 | 63,7 → 67,1 | 66,3 → **70,1** (68) | 0,8 → 2,8 | 0 → 0 | 0 → 0 | 0,8 → 0,7 | 80 → 83 (88) |
| S4 | 67,2 → 71,1 | 70,1 → **74,5** (74) | 4 → 11 | 0 → 0,4 | 0 → 0 | 1,1 → 0,9 | 84 → 87 (91) |
| S5 | 69,6 → 75,2 | 73,4 → **78,4** (80) | 11 → 31 | 0,3 → 1,1 | 0 → 0,1 | 1,2 → 1,2 | 86 → 90 (94) |
| S6 | 71,6 → 77,6 | 75,7 → **81,2** (≈ 83) | 19 → 48 | 0,3 → 2,5 | 0 → 0,2 | 1,4 → 1,4 | 87 → 91 (95) |
| S7 | 74,1 → 79,8 | 77,8 → **83,2** (83-85) | 28 → 57 | 0,9 → 4,0 | 0,1 → 0,4 | 1,4 → 1,5 | 90 → 93 (96) |
| S8 | 75,9 → 81,8 | 79,6 → **85,0** | 37 → 63 | 1,7 → 8,8 | 0,2 → 0,8 | 1,4 → 1,3 | 90 → 93 (96) |
| S9 | 77,6 → 82,8 | 81,0 → **86,1** | 46 → 62 | 2,1 → 13 | 0,2 → 1,2 | 1,4 → 1,1 | 92 → 94 (96) |
| S10 | 79,5 → 83,5 | 82,7 → **86,5** | 58 → 58 | 3,8 → 20 | 0,4 → 1,8 | 1,4 → 1,0 | 91 → 94 (96) |
| S12 | 80,9 → 84,2 | 84,1 → **87,2** | 60 → 57 | 8 → 23 | 0,8 → 2,1 | 1,1 → 1,0 | 92 → 94 (96) |
| S15 | 82,2 → 84,4 | 85,5 → **87,3** | 60 → 54 | 14 → 25 | 1,3 → **2,3** | 1,1 → 1,1 | 93 → 95 (96) |

**Ce que ça donne.**
- **La courbe colle à la tienne.** Les titulaires montent de +5 à +7 par saison jusqu'à S5 : 57, 64, 70, 75, 78. On a un peu d'avance en S2-S3 et environ 1,5 point de retard en S5.
- **Ensuite, ça ralentit nettement.** On passe à 81 en S6, puis 83 en S7 et 85 en S8.
- **Puis c'est le plateau.** Les titulaires sont à 86,5 en S10, 87,2 en S12 et 87,3 en S15, et la ligue n'explose pas. L'effectif plafonne vers 84.
- **Le mythril** apparaît en S4-S5, puis se stabilise à **2 à 2,3 par club d'ami** vers S12-S15. Ce matin, on était à 1,3 en S15, et ça montait encore.
- **Les joueurs à 85 et plus** ont 26 ans en moyenne. 20 à 30 % d'entre eux ont 30 ans ou plus. Les mythril ont aussi 26 ans en moyenne.
  - Un vieux joueur peut donc rester dans le haut du cadre or.
  - Le mythril reste surtout l'affaire des 23-29 ans.
- **Les légendes** : 7,6 légendes maison sont promues par ligue en 15 saisons, soit 0,5 par saison pour toute la ligue. En activité, on compte **environ 1 légende par club d'ami** (entre 0,3 et 1,5 selon la saison). En fin de S15, sur les 96 clubs d'amis simulés : 36 clubs n'en ont aucune, 29 en ont 1, 21 en ont 2, 9 en ont 3, et un seul club en a 5. Ça rejoint ton « 2-3 au maximum par club ».
- **La compétitivité est au moins aussi bonne que ce matin** (S1-S10, mêmes graines) :
  - premiers différents : 3,9 → **4,3** ;
  - champions différents de la Semaine du Gourdin : 4,2 → 4,3 ;
  - remontées de la 2e moitié vers la 1re moitié : 41,7 → **43,8 %** ;
  - ligues dominées (le même premier 6 fois ou plus sur 10) : 5/16 → 6/16. C'est la seule petite dégradation.
- **Le solo garde son rythme.** Joueurs de 27 ans et moins, 12 parties, gain de note en fin de S1/S2/S3/S4 :

| | S1 | S2 | S3 | S4 | Or fin S4 |
|---|---|---|---|---|---|
| Avant | +6,9 | +11,6 | +14,1 | +15,0 | 12 % |
| Après | +6,6 | +11,7 | +15,4 | +15,7 | 16 % |

## Les réglages changés (avant → après)

- `PROG_K.base` (vitesse en ligue) : 0,4 → **0,5**.
- `PROG_K.frein` devient une table de paliers interpolée.
  - Avant : × (100 − note) / 25, soit ×1 jusqu'à 75, ×0,8 à 80, ×0,6 à 85, ×0,4 à 90.
  - Après : **×1 jusqu'à 80, ×0,7 à 83, ×0,45 à 87, ×0,27 à 91, ×0,12 à 95**.
- `PROG_K.ages` (nouvelle table) : 22 ans et moins ×1,25 ; 28-29 ans ×0,85.
  - Avant : 30 ans et plus ×0,65.
  - Après : **30-31 ans ×0,6, 32 ans et plus ×0,45**.
- `CAP_K.ligue` (nouveau) : en ligue, **+20 de marge de potentiel** à la création d'un joueur. Avant, les plafonds d'un joueur de draft tournaient autour de 75 : impossible d'atteindre 80 en S5. Ils sont maintenant vers 86. Le solo n'est pas touché.
- `ECHELLE_K.pas` (montée des arrivées) : 2,5 → **4 par saison**.
- `ECHELLE_K.plafond` : 70 → **74**. Le marché reste « rarement au-dessus de 80 » : les pépites montent au plus à 85, et il n'y a jamais de mythril au marché. La vraie ligue, ancrée vers 75, ne redescend presque plus.
- `FOIRE_K` / `foireRentree` (nouveau) : la grande foire de la relève, décrite ci-dessous.

## B. La vraie ligue « HEIN?! » : saison 2

### Le rattrapage déjà en place

L'entraîneur adjoint (×2 à l'entraînement) est bien posé pour la saison 2. Il va aux **Chiens** et au **Chaos**, les deux amis de la seconde moitié du classement final (7e et 8e sur 8). Les **Érudits**, 4e, n'en ont pas, parce que les deux clubs de l'ordinateur sont 5e et 6e. Si tu veux les inclure, il faut le décider.

### La grande foire de la relève (nouveau, une seule fois)

**Quand.** La foire s'ouvre au passage de la MAJ pendant l'intersaison 1→2, ou au tout début de la saison 2 si la MAJ passe un peu tard. Elle reste ouverte **jusqu'à la 3e journée**. Elle ne se déclenche jamais dans une ligue neuve, et jamais une deuxième fois.

**Pour qui.** Chaque ami en retard sur le club le plus fort reçoit, dans ses **offres privées**, des joueurs confirmés de **78 à 86**. Ils sont calés sur le niveau de la tête (84 pour l'équipe type des Guiboles) et placés **à ses postes les plus faibles**. Il n'y a pas d'enchères : un riche ne peut pas tout rafler.

**Combien d'offres.** De 2 à 6, selon l'écart. Les Guiboles n'en reçoivent aucune et gardent leurs offres normales.

**Les prix.** Ils sont pensés pour la caisse de chacun : avec 60 % des offres, l'ami garde environ 40 po pour la saison. Un prix ne dépasse jamais 90 % du prix normal. Il faut payer et choisir.

**L'annonce.** Une ligne dans la gazette de chaque ami concerné, et une brève de la ligue (« LA GRANDE FOIRE DE LA RELÈVE s'installe pour la rentrée… »). Sur la carte de l'offre, une étiquette « Grande foire de la relève » et des notes sûres, sans fourchette du chineur.

**Exemple de ce que verraient les amis** (tirage de la simulation ; les vrais joueurs seront tirés au passage de la MAJ) :

| Club (caisse) | Offres de la foire (poste, note, prix ; prix normal) |
|---|---|
| Les Guiboles (152 po) | aucune (club de tête) |
| Pigeons (118 po) | Cogneur 85 à 24 po (82) · Coureur 83 à 29 po (79) · Pilier 83 à 24 po (72) · Passeur 83 à 26 po |
| Chiens (199 po) | Coureur 85 à 44 po (70) · Passeur 84 à 42 po (78) · Cogneur 83 à 39 po (77), et 3 autres |
| Chaos Gringos (87 po) | Coureur 85 à 11 po (82) · Cogneur 85 à 12 po (79) · Passeur 85 à 12 po (77), et 3 autres |
| Érudits (101 po) | Cogneur 85 à 21 po (73) · Coureur 85 à 19 po (76) · Coureur 83 à 22 po (72), et 1 autre |
| Tataneurs (67 po) | Passeur 84 à 9 po (79) · Pilier 85 à 9 po (73) · Pilier 82 à 9 po (75), et 1 autre |

### La mesure

**Méthode.** 200 simulations de la saison 2 depuis le vrai fichier du 18/12. Chaque ami achète intelligemment : à chaque achat, il prend l'offre qui monte le plus son équipe type, et il garde 40 po. L'« équipe type » est la moyenne de ses 6 meilleurs joueurs, légendes comprises. Avec cette mesure, les Guiboles sont à 84,3 (82,8 en ne comptant que les titulaires inscrits).

| Club | Équipe type fin S1 | Début S2, sans foire → avec foire | Achats (dépense) | Place moyenne S2, sans → avec | 1re moitié | Premier, sans → avec → avec + 2 légendes max |
|---|---|---|---|---|---|---|
| Guiboles | 84,3 | 84,3 → 84,3 | – | 1,5 → 1,5 | 98 → 99 % | **69 → 68 → 46 %** |
| Pigeons | 78,8 | 79,0 → **81,8** | 3,0 (78 po) | 4,2 → 4,2 | 61 → 57 % | 2 → 9 → 10 % |
| Chiens | 75,0 | 78,0 → **82,6** | 3,7 (147 po) | 5,3 → 4,9 | 39 → 41 % | 1 → 3 → 3 % |
| Chaos | 76,2 | 76,9 → **81,5** | 3,0 (35 po) | 6,2 → 6,1 | 21 → 20 % | 1 → 1 → 4 % |
| Érudits | 78,3 | 79,0 → 80,7 | 1,1 (21 po) | 3,2 → 3,5 | 79 → 72 % | 22 → 14 → 25 % |
| Tataneurs | 78,7 | 78,7 → **83,2** | 3,3 (29 po) | 4,6 → 4,1 | 49 → 64 % | 2 → 3 → 10 % |

**Ce que ça montre, honnêtement.**
- **La foire fait ce qu'on lui demande sur les notes.** Chaque ami peut, avec sa caisse, ramener son équipe type entre **81 et 83**, contre 84 pour les Guiboles. L'écart passe de 5-9 points à 1-3.
- **Mais elle ne suffit pas à ouvrir le titre.** Les Guiboles finissent encore premiers dans **68 %** des simulations (69 % sans la foire). Ce qui leur reste, ce n'est pas la note de leurs 6 meilleurs : ce sont **leurs 3 légendes et leurs pouvoirs**. Avec la variante « 2 légendes au plus sur la feuille de match » (mesurée, pas codée), ils tombent à **46 %**, et chaque ami a entre 3 et 25 % de chances d'être premier.
- **L'argent compte beaucoup.** Dans une variante où la foire serait gratuite, les Guiboles tombent à 55 % et le Chaos remonte de la 6,1e à la 4,8e place. Mais c'est un cadeau, et tu n'en veux pas.
- **Les Érudits achètent peu.** Dans la simulation, ils ont déjà dépensé leur caisse à l'intersaison (arrivées d'été). De vrais amis prévenus de la foire garderont leur argent pour elle.

**Ma recommandation.**
- Garder la foire telle quelle : elle rend tout le monde compétitif sur le papier sans donner de joueurs.
- Pour que la saison 2 soit vraiment ouverte, ajouter **« 2 légendes au plus sur la feuille de match »**. C'est le seul levier mesuré qui fait passer les Guiboles sous la barre des 50 %.
- Le dire aux amis comme une règle de ligue (« deux étoiles par feuille »), pas comme une punition.

### Vérifications

- **Test de la foire** (`test_foire`, sur le vrai fichier) :
  - aucune note des joueurs en place ne bouge ;
  - la foire n'a lieu qu'une fois ;
  - le club de tête n'a rien ;
  - chaque ami peut acheter 60 % des offres avec sa caisse ;
  - jamais plus cher que le prix normal ;
  - les offres sont visibles dans l'appli et ferment après la 3e journée ;
  - jamais de foire dans une ligue neuve.
- **Toute la suite** (`tous_les_tests.sh` avec le vrai fichier du 18/12) : **31 tests sur 31 réussis**, dont `bascule` (rien de perdu, aucune note baissée), `foire`, `solo` strict, `plateau` et `ecrans`. `test_infra` a été rendu robuste : une buvette peut changer de niveau en cours de saison.
