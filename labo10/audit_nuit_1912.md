# Audit complet de Wood Bowl (nuit du 19/12)

Pour Juju. Un audit honnête, chiffré quand c'est possible, sans flatterie. Il s'appuie sur :
- le code du Labo (branche `labo-10`, avec la navigation en 5 onglets de cette nuit) ;
- deux parties solo jouées « au doigt » cette nuit (Playwright, 390 × 844, 6 journées chacune), l'une en coach pressé, l'autre en coach attentif : `labo10/nuit_1912/jouer_solo.py`, mesures et captures dans `labo10/nuit_1912/jeu/` ;
- une ligue simulée de bout en bout avec le faux serveur (draft, saison, mercato, commissaire) : captures dans `labo10/nuit_1912/ligue/` ;
- la **vraie ligue « HEIN?! »** (fichier de ce soir, fin de saison 1) : statistiques d'usage du serveur, plans et consignes réellement joués ;
- les comptes rendus du Labo : `analyse_saison1.md`, `analyse_apprentissage.md`, `ergonomie.md`, `calibrage_gazette.md`, `pilote.md`, `gazette_variete.md`, `mesure_registre.txt`, `progression.md` ;
- la simulation de 10 saisons de cette nuit (`/tmp/sim10/RAPPORT.md` : 16 ligues neuves × 10 saisons, amis au pilote automatique).

---

## En bref

1. **Le cœur du plaisir, c'est la gazette et le rendez-vous.** Tout le reste (plans, mercato, compo) sert à fabriquer de bonnes histoires à lire et à chambrer. C'est la vraie force du jeu, et elle est rare.
2. **Ce qui fait gagner, c'est l'effectif** (±5 à 7 points sur une saison), la **composition** (jusqu'à +17 points de victoire par match) et les **légendes** (+6 à +8 points sur la saison). Les plans, que les amis adorent, pèsent **peu** (+0,6 à +0,8 point sur la saison) et le pilote automatique les choisit presque aussi bien qu'un coach parfait. C'est la plus grosse tension du design.
3. **Temps de jeu** : 1 à 2 minutes par journée pour un coach pressé, une dizaine de minutes pour un coach attentif, dont **80 % de lecture**. C'est le bon format pour une ligue entre amis.
4. **Longévité** : la progression plafonne dès la saison 4 ; sans nouveautés, un groupe d'amis jouera vraisemblablement **3 à 5 saisons d'affilée**. Krom (vers la saison 6 en simulation) arrive après le moment où l'envie risque de retomber.
5. **Les 3 chantiers qui rapporteraient le plus** : donner du poids réel et *visible* aux plans (effets à chaque match), donner un but à l'argent et au long terme (prestige, dynasties), et faire revenir de la nouveauté **chaque saison** (et pas seulement à la saison 6).

---

## 1. Le plaisir de jouer

### Ce qui fait plaisir, et à quel moment

| Moment | Ce qui plaît | Preuve |
|---|---|---|
| **Après le match** | La gazette : une, « Pourquoi ? », récit, feuilletons, tableau noir, interviews. Une voix, une matière (le papier), des noms propres, de la mauvaise foi. | Les deux amis interrogés l'ont « adorée » ; c'est l'écran le plus réussi selon l'audit d'ergonomie. Coach attentif : **8,3 pages, ≈ 1 700 mots** par journée. |
| **Avant le match** | Le choix du plan sur la roue (disques, clac, vibration), la boule de cristal qui bouge, la mise secrète au mercato. | « Adore les plans de jeu », « enchères à l'aveugle appréciées ». |
| **Pendant l'attente** | Le rendez-vous à heure fixe (ou « dès que tout le monde est prêt »), la tribune, les défis d'honneur, chambrer dans WhatsApp. | Saison 1 : **aucun ami absent, jamais** (0 match laissé à l'intendant sur 16). C'est remarquable. |
| **Les surprises** | Légendes des copains, rebondissements (lettres), morts et deuils, rivalités, pacte du Chaos. | Les légendes pèsent lourd en match et en histoires ; le pacte du Chaos a marqué la saison (3 joueurs sacrifiés). |
| **Entre deux saisons** | Le bilan, la draft des espoirs, les arrivées, les lois de saison. | À venir (nouveautés de la MAJ inter saison 1-2). |

Le plaisir est donc surtout **narratif et social** : on décide un peu, on lit beaucoup, on en parle. C'est cohérent avec un jeu « entre amis, humoristique ». Il faut le protéger : chaque nouveauté devrait se demander « quelle phrase de gazette va-t-elle produire ? ».

### Ce qui frustre (ou risque de frustrer)

1. **« J'ai bien joué et j'ai perdu. »** Le hasard pur compte pour **un quart à un tiers** des écarts de points d'une saison (`analyse_saison1.md`). Les Chiens d'la Casse ont fait 7 nuls en 8 matchs serrés. C'est voulu (c'est un jeu de dés habillé), mais la gazette doit continuer de **dire** quand c'était de la malchance (la page « Pourquoi ? » le fait).
2. **« Mes plans ne servent à rien. »** C'est la frustration la plus probable à moyen terme : un ami attentif qui passe 5 minutes sur la roue gagne en moyenne **+2,5 points de victoire par match**, alors qu'une légende en apporte +15 à +20. Et le nouveau pilote automatique choisit son plan presque aussi bien qu'un coach parfait (1,98 contre 1,99 point par match, `pilote.md`). Dans la vraie ligue, les amis se sont d'ailleurs vite fixés sur **un plan fétiche** : les Guiboles ont joué la Lecture du jeu **14 matchs sur 16**, les Pigeons la Nuée 9 fois, les Tataneurs les Ombres 8 fois. Ce n'est pas un mal (une identité), mais ça montre que le choix du plan devient vite une habitude, pas une décision.
3. **« Je suis en bas et je ne peux rien y faire. »** Les derniers de la saison 1 restaient derniers en saison 2 dans les simulations (Chaos Gringos : 57 % de chances d'être dernier, `analyse_saison1.md`). L'entraîneur adjoint (×2) corrige en partie (de 13 % à 25 % de chances d'être dans la première moitié). Le rattrapage prend **deux saisons** : il faut le dire aux amis.
4. **L'impatience de fin de saison** (un joueur qui traîne) : traitée par le Traînaillon et le mode « dès que tout le monde est prêt ». En usage réel, le délai médian de validation va de **40 minutes à 8 heures** selon les amis : l'écart entre le plus rapide et le plus lent est structurel.
5. **« Je ne comprends pas cet écran. »** Beaucoup a été fait (match en étapes, boîte aux lettres, textes raccourcis, 5 onglets) ; il reste des écrans rares très longs (commissaire, draft).
6. **« Trop vite mythril »** (un ami) : confirmé par la simulation de 10 saisons : l'or arrive en saison 2-3, et un joueur sur trois est mythril en saison 10. Quand tout le monde est doré, le doré ne fait plus plaisir.

---

## 2. L'intérêt des joueurs (les cartes)

### L'attachement

Ce qui attache aujourd'hui : le **portrait** façon carte des années 80, le **nom** (la gazette le cite, l'interview le fait parler), les **traits** (Chambreur, Râleur…), l'**âge** (jeune qui pousse, vieux qui annonce sa dernière saison, jubilé), l'**album** et les vignettes, la **mort** (deuil, funérailles, cimetière, épitaphes), et les **légendes des copains** (le joueur qui porte le nom d'un ami : c'est probablement l'attachement le plus fort de tout le jeu).

Ce qui détache :
- le **renouvellement** : environ 7 retraites et 3 morts par ligue et par saison, des achats-reventes ; les Guiboles n'avaient plus que 2 joueurs de leur effectif de départ en fin de saison 1 ;
- le **plafond** : après 3-4 saisons, un joueur a atteint son plafond et ne bouge plus (`/tmp/sim10/RAPPORT.md`). Sa carte n'a plus d'histoire à raconter, sauf s'il lui arrive quelque chose ;
- la **banalisation** du haut de l'échelle (mythril courant, légendes à 85 quand les titulaires sont à 87 en saison 10).

### Les différences réelles entre joueurs

Mesurées dans le moteur :
- **La note au poste écrase tout.** Un point de note sur les 6 titulaires vaut ≈ +0,8 point au classement par saison. Deux joueurs de même note au même poste sont presque interchangeables.
- **Le pouvoir d'une légende vaut ≈ +10 points de note** (+11 à +14 points de victoire par match à notes égales). C'est la seule vraie « différence de nature » entre deux cartes.
- **Le poste** compte (pilier ≈ +4,5 points de victoire par rapport au même joueur en cogneur ; trois-quarts polyvalent mais jamais compté pour les signatures).
- **Les traits et capacités** sont petits (quelques %), souvent situationnels (Démolisseur, Garde du corps, Pointe de vitesse…) ; le **profil caché** (mental, régularité, robustesse) joue, mais on ne le voit qu'une note par saison en ligue.
- **Le peuple** compte surtout via les alliances/rivalités de vestiaire et les signatures (3 orques, 3 nains…).

### Qu'est-ce qu'un BON JOUEUR dans Wood Bowl ?

**Au sens de la carte :** une bonne note au poste, *de la marge sous son plafond*, un âge jeune (il progresse plus vite jusqu'à 22 ans), de la forme, et idéalement un pouvoir. Le meilleur achat n'est pas le plus fort, c'est **le plus loin de son plafond** : c'est ce que fait la loterie des jeunes (38 % des mythril en saison 10). Le jeu ne le montre pas assez clairement : la barre du plafond existe sur la fiche, mais rien ne dit « celui-là ira loin ».

**Au sens du coach humain**, voici les décisions, classées par poids mesuré :

| Décision | Poids mesuré | Le pilote automatique la fait-il ? |
|---|---|---|
| 1. **Recruter** (draft, mercato, offres privées, espoirs) | effectif = ±5 à 7 points de classement ; argent dépensé au mercato corrélé aux points (0,69) en saison 1 | à peine (il ne mise pas, sauf Barnabus) |
| 2. **Composer** (qui joue, où, pilier, rotation des fatigués) | jusqu'à **+10 à +17 points de victoire par match** (Tataneurs) | oui, correctement (« compo du coach ») |
| 3. **Gérer la forme** (repos, entraînement) | la forme multiplie tout : à 40, −12 % | oui (mode « Conseillé ») |
| 4. **Avoir une légende** | +6 à +8 points sur la saison | non (c'est un cadeau) |
| 5. **Investir au stade** (à partir de la saison 2) | +3 à +6 points sur 3 saisons, et de l'argent | non |
| 6. **Choisir le plan** | +2,5 points de victoire par match en moyenne (roue entière ≈ 7 points sur 100 = une victoire de plus par saison) | **oui, presque parfaitement** |
| 7. **Choisir la consigne** | ≈ ±1 point (identités sans cycle depuis le 18/12) | oui |
| 8. Ordres fins (marquage, cible, garde du corps, pot-de-vin, mi-temps) | non mesurés un par un ; petits et situationnels | non |

Conclusion franche : **le bon coach de Wood Bowl est un bon recruteur et un bon compositeur**, pas un bon tacticien. C'est l'inverse de ce que les amis croient et aiment. Il y a deux façons d'assumer : soit on le dit (et on assume que les plans sont surtout du « jeu de rôle » qui nourrit la gazette), soit on donne aux plans un vrai poids *visible* (voir les propositions).

---

## 3. Le temps de jeu

### Mesuré cette nuit (solo, 6 journées par profil, 390 × 844)

| Profil | Touchers par journée | Lu par journée | Temps estimé par journée |
|---|---|---|---|
| **Pressé** : « Tout régler comme le coach », Jouer, la une | 5 | une page de gazette (≈ 230 mots) + 160 mots d'écran | **≈ 1,5 min** |
| **Attentif** : courrier, plan ①, compo ②, ordres ③, consigne ④, entraînement, classement, toute la gazette | 24 | ≈ 1 700 mots de gazette (8,3 pages) + ≈ 1 400 mots d'écrans (8 écrans) | **≈ 11 min** |

(Hypothèses : gazette lue à 200 mots/min, un quart du texte des écrans vraiment lu, 2 s par toucher.)

**Temps utile contre temps de lecture**, pour le coach attentif : les décisions prennent ≈ 1 minute (24 touchers), la lecture ≈ 10 minutes, dont **≈ 8,5 minutes de gazette**. Ce n'est pas un défaut : la lecture *est* le plaisir. Le vrai temps « perdu » est ailleurs : la navigation entre écrans (réduite par les 5 onglets et le match en étapes) et les écrans rares très longs.

### Par saison (ligue entre amis)
- 14 journées + amical + coupe + Semaine du Gourdin ≈ **18 matchs** par club.
- Coach pressé : ≈ 30 minutes de jeu par saison. Coach attentif : ≈ 3 heures 30, plus ≈ 30 à 45 minutes de mercatos (grand mercato de mi-saison, intersaison), de draft des espoirs et de bilan.
- Usage réel de la saison 1 (statistiques du serveur, nombre de visites d'écrans par séance) : de **57 à 171 visites** selon les amis ; l'écran le plus visité est **Vestiaire** (le match), puis **Ligue** (le classement) et **Marché** ; la gazette est visitée moins souvent que le classement chez 4 amis sur 6 (mais lue longtemps). Délai médian de validation d'une étape : de 40 min à 8 h.

### Verdict
Le jeu tient dans les « temps morts » d'une journée (transports, pause), ce qui est exactement ce qu'il faut pour une ligue entre adultes occupés. Le risque n'est pas qu'il soit trop long, mais que la **partie décision** devienne trop courte (le pilote et « Régler comme le coach » font tout correctement) et que l'on « joue » sans décider.

---

## 4. La richesse des interactions entre les matchs

### Inventaire de ce qu'on peut faire aujourd'hui entre deux matchs

| Famille | Actions | Utilisé en saison 1 (vraie ligue) | Utile (mesuré) |
|---|---|---|---|
| **Préparer le match** | plan (+ mi-temps), consigne, compo (titulaires, banc, réserve), ordres (marquage, cibler, garde du corps), pot-de-vin, prime de match, consignes permanentes | plan et consigne : 100 % ; cibles : 2 amis sur 6 beaucoup (16 et 21 cibles), 3 peu ; pots-de-vin : 0 à 2 par ami | compo ●●● ; plan ● ; consigne ● ; ordres fins : petits |
| **Effectif** | entraînement (conseillé / repos / au cas par cas), stages de note ou de talent, stage de cohésion, reconversion, guérisseur, renvoyer, renommer, vendre à son prix | les **6 amis** ont réglé l'entraînement à la main au moins une fois (le mode enregistré est « au cas par cas » chez tous) ; stages : quelques-uns | forme ●●● ; stages ● |
| **Recruter** | draft, enchères à l'aveugle, offres privées, chineur, petites annonces, échanges entre amis (et avec l'ordinateur en solo), draft des espoirs, loterie des jeunes, arrivées d'intersaison | mercato : tout le monde ; annonces : 1 ami | ●●● (le levier n° 1) |
| **Club** | sponsor et son défi, encadrement (kiné, chineur, stratège), stade (4 installations), prêt de la ligue, philosophie du club | tout le monde a un sponsor ; prêt : 3 amis | stade ●● dès la saison 2 ; encadrement ●● |
| **Social** | défis d'honneur, réactions sous les matchs, courrier des lecteurs, déclarations et pactes, vote de fin de saison, prime sur une tête, paris et pronostics de taverne | paris : 5 amis sur 6 ; pronostics (trophée du devin) : 5 sur 6 ; primes : rares | plaisir ●●● ; effet en match : nul (et c'est bien) |
| **Collection** | album et vignettes, musée, médailles, registre des pronostics, cimetière | non mesuré | attachement |

Ce qui est **vraiment utilisé et utile** : la compo, le recrutement, la forme. Ce qui est **utilisé et aimé sans être utile** (et c'est très bien) : le plan, les paris, la tribune. Ce qui est **peu utilisé** : les ordres fins, les annonces, le prêt, les stages, les primes sur une tête. Ce qui **manque** : une raison de dépenser quand on est riche (700 à 900 po en fin de saison dans la simulation, rien à acheter), et un **projet à long terme** pour un joueur (une fois au plafond, plus rien à faire de lui).

### Ce qui est théoriquement envisageable (pistes concrètes)

Effort : ★ une petite séance · ★★ une à deux séances · ★★★ un gros chantier.

| Piste | Ce que ça change | Effort |
|---|---|---|
| **Relations de plans à effets visibles** (usure : l'adversaire perd 4 à 6 de forme de plus ; verrouillage : match fermé ; occasions) au lieu du seul « +11 % » | les plans laissent une trace à **chaque** match (apprentissage en 2 matchs au lieu de 40, `analyse_apprentissage.md`), donc ils comptent et se racontent | ★★★ |
| **Le stratège conseille AVANT le match** (« contre leur Pressing, j'essaierais le Mur »), fiable selon son niveau, spécialisé par famille | c'est là qu'il vaut quelque chose (+4 points sur 100 dès les premiers matchs) ; il existe en partie (rapport d'éclaireur) | ★★ |
| **Projet de joueur** : à l'intersaison, choisir 1 ou 2 joueurs « à faire grandir » (objectif de note, de poste, de pouvoir), avec une récompense narrative (trophée, gazette) | redonne une histoire aux joueurs au plafond ; un vrai choix entre deux matchs | ★★ |
| **Dépenses de prestige** pour les riches : statue d'un joueur, tribune à son nom, fête du club, mécène de la Coupe, rachat d'une légende retraitée comme entraîneur | l'argent sert après la saison 2 ; ça produit des phrases de gazette | ★★ |
| **Anciens joueurs devenus encadrement** (un retraité devient kiné, chineur ou stratège du club) | attachement au-delà de la retraite ; le cimetière et le musée prennent du sens | ★★ |
| **Conférence de presse d'avant-match** (une phrase à choisir parmi trois : provoquer, rassurer, se taire) avec un petit effet moral et une reprise dans la gazette adverse | une décision sociale par match, qui nourrit le chambrage | ★★ |
| **Événement de semaine** (un choix entre deux options entre chaque match, court) | une micro-décision régulière ; existe déjà sous forme de lettres, mais irrégulier | ★ |
| **Scouting ciblé** : envoyer le chineur observer le club d'un ami (ses titulaires, sa forme, son plan favori) | relie le chineur et le stratège à la rivalité entre amis | ★ |
| **Formats courts** (tournoi éclair, grand événement) déjà décidés | des pauses dans la routine des saisons | ★★★ |

(Le « joker de pause » n'est volontairement pas reproposé.)

---

## 5. La longévité théorique

### Ce que dit la simulation de 10 saisons
- La note moyenne des joueurs des amis : 57 (après la draft) → 68 (fin S1) → 77 (S2) → 80 (S3) → 81 (S4) → **82 à 84 de la saison 5 à la 10**. Trois saisons de vraie montée, puis un plateau.
- Mythril : 2 % en S2, 12 % en S3, 19 % en S4, **34 % en S10**. Légendes : 85 de moyenne en S10, sous les titulaires (87).
- L'écart entre clubs reste sain (7-8 points de note entre le meilleur et le moins bon ami ; 3,8 premiers différents en 10 saisons ; 42 % des clubs de la seconde moitié remontent l'année suivante) ; mais **4 ligues sur 16** ont un club qui finit premier 6 ou 7 fois.
- Krom se réveille dans 13 ligues sur 16, **vers la saison 6** le plus souvent (entre la 3 et la 10).
- Les clubs riches finissent à 700-900 po sans rien à acheter.

### Ce qui s'use
1. **La progression** : après la saison 4, les joueurs ne montent plus ; seul le renouvellement fait bouger l'effectif.
2. **Le prestige du haut de l'échelle** : quand un tiers des joueurs est mythril, le mythril ne dit plus rien.
3. **Les plans** : les amis se fixent sur un plan fétiche ; le pilote joue presque aussi bien ; la méta se stabilise.
4. **La gazette**, à long terme : la variété a été énormément travaillée (répétition par lecteur ramenée à 1 à 4 % par saison), mais les mémoires sont par saison ; au bout de 4-5 saisons, un lecteur assidu reconnaîtra les structures, même si les phrases changent.
5. **L'argent** : il devient inutile, donc les décisions de club disparaissent.
6. **Les clubs de l'ordinateur** deviennent des souffre-douleur dès la saison 3 (6e en moyenne).

### Ce qui renouvelle
- **Krom** (6 pièces, réveil, morts-vivants, cimetière qui se relève) : le plus gros renouvellement du jeu… mais il arrive tard (saison 6 en moyenne) ;
- les **peuples en pause** (halfelins, rats, chaos) et les **mages** : du contenu prêt à sortir ;
- les **lois de saison**, la **draft des espoirs**, les **légendes** qui arrivent par surprise, les **rivalités**, les **morts** ;
- les **saisons à thème** (fêtes) et les thèmes visuels.

### Combien de saisons d'affilée ?
Mon estimation, pour un groupe de 6 amis motivés et le contenu actuel du Labo :
- **Saisons 1 à 3 : l'envie est forte** (découverte, progression visible, mercatos, premières légendes, premières pièces de Krom).
- **Saisons 4 et 5 : zone de risque** (progression à plat, or et mythril partout, plans figés, argent inutile). C'est là qu'un ami décroche si rien de neuf n'arrive.
- **Au-delà : seulement si chaque saison apporte une nouveauté visible** (un peuple, une loi forte, un format court, Krom).

Donc **vraisemblablement 3 à 5 saisons d'affilée**, soit, au rythme actuel (mode « dès que tout le monde est prêt », intersaison de 14 jours), environ **4 à 8 mois**. Avec un rythme de nouveautés d'une par saison, 6 à 8 saisons sont plausibles.

### Ce qui pourrait prolonger
1. **Une nouveauté visible par saison**, planifiée : saison 2 la réserve et les espoirs (déjà prêts), saison 3 un peuple en pause, saison 4 un format court, saison 5 Krom ou les mages… (un calendrier de contenu, pas forcément du nouveau code).
2. **Ralentir le haut de l'échelle** (proposition D de la simulation : progression ×0,5 + loterie adoucie → mythril à 3,5 % en saison 4 au lieu de 19 %) **ou** l'accepter et ajouter des paliers *au-dessus* (prestige, records, Temple de la renommée) pour que la course continue ailleurs que dans les notes.
3. **Faire avancer Krom** si l'on veut qu'il tombe dans la zone de risque (saison 4-5) plutôt qu'en saison 6.
4. **Des dynasties** : un club qui gagne trop longtemps attire la « cible dans le dos » (existe) ; un club qui reconstruit est raconté comme une épopée (la gazette sait le faire).

---

## 6. Classement final

### Forces (ce qu'il ne faut surtout pas casser)
1. **La gazette** : une voix, de l'humour, des noms propres, une page « Pourquoi ? » honnête, une variété de phrases désormais très grande.
2. **Le format social** : un rendez-vous à heure fixe, des mises secrètes, des copains-légendes, du chambrage ; zéro absence en saison 1.
3. **Le temps de jeu** : de 1,5 à 11 minutes par journée, au choix du joueur ; un pilote qui ne pénalise personne.
4. **L'identité visuelle** : cartes années 80, roue et disques, thèmes.
5. **La robustesse** : 160 saisons simulées sans erreur ; anciennes sauvegardes et vraie ligue qui passent les mises à jour.

### Faiblesses
1. **Les plans comptent peu** et le pilote les choisit aussi bien qu'un humain : la décision préférée des amis est la moins décisive.
2. **La progression plafonne en saison 4** et le haut de l'échelle se banalise.
3. **L'argent devient inutile** à partir de la saison 2-3.
4. **Le rattrapage est lent** (deux saisons) et l'ordinateur devient un souffre-douleur.
5. **Les joueurs au plafond n'ont plus d'histoire**, sauf accident.
6. **Les gros renouvellements arrivent tard** (Krom vers la saison 6).

### 10 propositions, par priorité (impact sur le plaisir / effort)

| # | Proposition | Impact | Effort | Pourquoi maintenant |
|---|---|---|---|---|
| 1 | **Calendrier de contenu** : une nouveauté visible par saison (peuple en pause, loi forte, format court, mages), annoncée dans le message de saison | ●●● | ★ | c'est presque gratuit (le contenu existe) et c'est le meilleur antidote à la lassitude des saisons 4-5 |
| 2 | **Effets visibles des plans** (usure, verrouillage, occasions) en plus du bonus | ●●● | ★★★ | rend les plans décisifs, lisibles dans la gazette, et apprenables en 2 matchs |
| 3 | **Le stratège conseille avant le match** (piste à essayer contre leur plan favori, fiabilité selon son niveau) | ●● | ★★ | donne une raison d'embaucher un stratège et une vraie décision avant le match |
| 4 | **Ralentir le haut de l'échelle** (proposition D de `/tmp/sim10/RAPPORT.md`) **ou** ajouter des paliers de prestige au-dessus de 90 | ●●● | ★ (réglage) | l'ami l'a dit (« trop vite mythril ») et la simulation le confirme ; à décider avant que la vraie ligue n'y arrive (saison 3) |
| 5 | **Dépenses de prestige** pour les clubs riches (statue, tribune nommée, fête, mécénat de la coupe) | ●● | ★★ | l'argent dort dès la saison 2-3 ; chaque dépense produit une phrase de gazette |
| 6 | **Projet de joueur** à l'intersaison (1 ou 2 joueurs à faire grandir, objectif et récompense) | ●● | ★★ | redonne de l'histoire aux cartes et une décision d'intersaison |
| 7 | **Anciens joueurs devenus encadrement** | ●● | ★★ | l'attachement survit à la retraite |
| 8 | **Avancer Krom** d'une à deux saisons (ou une étape intermédiaire visible en saison 3-4) | ●● | ★ | pour qu'il tombe dans la zone de risque de lassitude |
| 9 | **Conférence de presse d'avant-match** (provoquer / rassurer / se taire) | ●● | ★★ | du chambrage dans le jeu, pas seulement dans WhatsApp |
| 10 | **Montrer le potentiel** : sur la carte et au marché, une mention claire « ira loin » / « au sommet » (selon la marge sous le plafond, floue selon le chineur) | ● | ★ | apprend aux amis ce qui fait vraiment un bon achat |

Ce que je ne recommande pas : rendre les plans plus forts **seulement** en augmentant le bonus (+11 % → +15 %) sans effet visible : le hasard resterait trop bruyant pour qu'on le sente, et l'écart entre amis se creuserait.

---

### Annexe : chiffres de cette nuit
- Partie solo jouée au doigt (`labo10/nuit_1912/jeu/mesure.txt`) : pressé 5 touchers / 1,5 min par journée ; attentif 24 touchers / 11 min par journée, 1 681 mots de gazette lus par journée en 8,3 pages ; 0 erreur de page.
- Vraie ligue « HEIN?! », saison 1 : 0 absence en 16 matchs pour les 6 amis ; plan le plus joué : Lecture du jeu ×14 (Guiboles), Nuée ×9 (Pigeons), Ombres ×8 (Tataneurs), Pressing ×7 (Chiens), Chaos ×7 (Chaos Gringos) ; les Érudits ont essayé 9 plans différents ; consignes : prudente majoritaire chez 2 amis, brutale chez 2 ; pots-de-vin 0 à 2 par ami ; paris chez 5 amis sur 6 ; entraînement réglé à la main au moins une fois chez les 6 (mode « au cas par cas » enregistré).
- Reprise d'un club de l'ordinateur (`labo10/nuit_1912/mesure_reprise.txt`) : un ami au pilote automatique fait moins bien que l'ordinateur (8,0e contre 5,8e), parce que l'ordinateur se renforce seul à l'intersaison. Le pilote ne recrute pas : c'est une limite de toutes les simulations « amis au pilote ».
