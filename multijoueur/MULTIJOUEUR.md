# Wood Bowl en ligue entre amis : plan technique

## Principe
- L'appli (GitHub Pages) reste la même pour tout le monde. En mode multijoueur, elle lit et écrit dans un serveur **Supabase** (gratuit).
- Le serveur est la seule autorité : c'est lui qui dépouille les enchères et joue les journées. Les joueurs n'envoient que des **ordres**.
- Le moteur de jeu est le même qu'en solo (`moteur.js`, `legendes.js`, `carriere.js`, `gazette*.js`). Le serveur le télécharge depuis le site et l'exécute avec un tirage au sort **à graine** (`graine(seed)`) : une journée rejouée avec la même graine donne exactement le même résultat. On peut donc la vérifier.

## Comptes (aucun compte Claude, aucun e-mail)
- À l'arrivée, on choisit un **pseudo**. L'appli crée un compte Supabase « pseudo + code secret » (adresse fictive `pseudo-xxxx@woodbowl.invalid`, confirmation d'e-mail désactivée).
- Le **code secret** (4 mots, par ex. `gourdin-orque-bière-lune`) est affiché une fois et gardé sur l'appareil. Il permet de se reconnecter sur un autre téléphone ou ordinateur.

## Déroulé d'une ligue
1. **Création** par le commissaire (Juju) : nom, nombre de clubs humains (les places vides sont prises par l'ordinateur), réglages du rythme. Un **code d'invitation** de 6 lettres est généré.
2. **Inscriptions** : chaque ami entre le code, crée son club (nom, couleur, peuple de départ).
3. **Draft** (durée réglable, par ex. 24 h) : vivier commun d'environ 12 joueurs par club. Enchères secrètes. À l'échéance : chaque joueur va au plus offrant, qui paie la **2e offre + 1 po**. Égalité : le club qui a le moins dépensé, puis tirage. Pas de mise au-delà de sa caisse. Deuxième tour court pour les invendus et les clubs à moins de 5 joueurs (sinon jeunes du pays gratuits).
4. **Saison**, pour chaque journée :
   - **Mercato** : marché commun, enchères secrètes jusqu'à la clôture (par ex. la veille à 21 h). Dépouillement, notification.
   - **Préparation** : composition, entraînement, consignes, ordres aux joueurs, propositions d'échange entre amis.
   - **Match** à heure fixe (par ex. 21 h) : le serveur joue la journée pour tous. Absents : pilote automatique (composition auto, entraînement conseillé, consigne normale).
   - **Gazette** : un numéro par club (sa propre une), plus les articles de tous les matchs, avec les portraits des hommes et femmes du match.
5. **Commissaire** : boutons « Lancer la journée maintenant », « Pause », « Reprendre », et réglage du rythme.

## Décisions de jeu (validées par Juju)
- **Pas de légendes au départ** : aucune dans la draft. Elles apparaissent plus tard, rarement, au mercato, pour créer la surprise.
- **Stats cachées** (mental, régularité, robustesse) : toujours cachées en multijoueur (le cadre « brume » reste visible). On pourra un jour prévoir une façon rare de les dévoiler.
- **Une seule division** en multijoueur pour commencer. Poules ou divisions plus tard, si on est plus nombreux.
- **Ordres aux joueurs** (cogneurs : cibler ou protéger ; elfes noirs assassins : choisir leur victime) : font partie des ordres envoyés avant chaque match.

## Formats de partie (même moteur, minuteries différentes)
| Format | Durée | Rythme |
|---|---|---|
| Ligue | 3 à 5 semaines | 3 matchs par semaine à 21 h, mercato la veille |
| Tournoi éclair | une soirée (2 à 3 h) | un match toutes les 10 à 15 min, poules puis élimination directe |
| Grand événement (Coupe du Monde, Jeux du Bol…) | un week-end ou une soirée | voir ci-dessous |

**Grands événements** : chacun joue avec **son propre club**, celui de la ligue. Au début de l'événement, des joueurs « de passage » se présentent (renforts proposés à tous, par exemple aux enchères rapides). Ils jouent l'événement puis **repartent à la fin** : ils ne restent jamais dans l'équipe multijoueur.
Pas d'import de joueurs depuis les parties solo.
En soirée, tout le monde est présent : pas de pilote automatique ni de notifications nécessaires. Le serveur vérifie les échéances chaque minute, et le commissaire peut lancer chaque tour à la main.

## Taille de la ligue
- 6 à 8 amis pour commencer, 10 au maximum. Chaque ami a son club ; si le nombre est impair, l'ordinateur prend une place pour que chacun joue à chaque journée.
- Le moteur doit donc gérer une ligue de 6 à 10 clubs (aujourd'hui : 6 en solo) : calendrier, classement, coupe (tableau à 8 ou 16 avec invités), primes.
- Saison en matchs aller simple (7 à 9 journées) ou aller-retour (14 à 18 journées), au choix du commissaire.

## Rythme (réglable par ligue)
| Réglage | Valeur de départ proposée |
|---|---|
| Durée de la draft | 48 h (le temps que tout le monde passe) |
| Matchs | 3 par semaine : lundi, mercredi et vendredi à 21 h (heure de Paris) |
| Clôture du mercato | la veille du match à 21 h |
| Saison | aller-retour : 14 journées à 8 clubs, soit environ 5 semaines |
| Intersaison | 3 jours |

## Données (Supabase, voir `supabase.sql`)
- `ligues` : réglages, phase, **état public** du jeu (classement, effectifs, calendrier…), prochaine échéance.
- `clubs_ligue` : qui possède quel club (index de club dans l'état du jeu).
- `ordres` : ordres d'un club pour une journée. **Privés** : seul le club et le serveur les lisent.
- `encheres` : mises secrètes (draft et mercato). **Privées**.
- `gazettes` : numéros publiés : l'édition commune est lisible par tous les membres, celle d'un club par ce club seulement (`gazettes_privees.sql`).
- `echanges` : propositions entre clubs humains, lisibles par les deux clubs concernés.
- `courrier` : courrier des lecteurs (petits messages publiés dans la gazette).
- `abonnements_push` : pour les notifications.

## Serveur
- Fonction **`tick`** (Edge Function), appelée toutes les 10 minutes par `pg_cron` : pour chaque ligue dont l'échéance est passée, elle fait avancer la phase (dépouillement de la draft ou du mercato, journée, intersaison), écrit le nouvel état et les gazettes, puis envoie les notifications.
- Fonction **`commissaire`** : actions réservées au commissaire (lancer, pause, reprise, réglages).
- La clé « service_role » ne sert qu'au serveur. Elle n'apparaît **jamais** dans l'appli ni dans le dépôt.

## Moteur de ligue : fait (27 nov. 2026)
Le moteur sait jouer une ligue de 6, 8 ou 10 clubs avec plusieurs clubs humains. En solo, rien ne change : à graine égale, les parties sont identiques à l'ancien moteur.

Comment c'est rangé :
- `S.multi = true` en ligue. Chaque club humain a `T.humain = true` et un tiroir de gestion `T.gest` (choix de match, sponsor, candidats au staff, rapport du stratège, rebondissement, intersaison, historique de caisse, deuils). En solo, ces mêmes données restent dans `S`. `G(S,T)` renvoie le bon tiroir dans les deux cas ; `humains(S)` et `clubsIA(S)` donnent les listes de clubs.
- Presque toutes les fonctions du moteur acceptent le club concerné en dernier paramètre (par défaut : le club 0 du solo).
- `ligue.js` (nouveau fichier, utilisé seulement en ligue) :
  - `nouvelleLigue({nom, taille, reglages, clubs:[{nom, couleur, peuple, pseudo}]})` : phase « draft » ;
  - `depouillerDraft(S, mises)` : 1er tour, puis 2e tour, puis la saison démarre ;
  - `depouillerMercato(S, mises)` : clôture du marché commun ;
  - `miseValide(S, T, joueurId, montant)` : pour prévenir le joueur avant l'envoi ;
  - `appliquerOrdres(S, T, ordres)` et `piloteAuto(S, T)` : appelés par `jouerJournee(S, ordres)` ;
  - `appliquerAction(S, T, action)` : stade, staff, sponsor, rebondissement, soins, renvoi, prêt d'urgence, intersaison ;
  - `appliquerEchange(S, e)` : échange entre deux amis, une fois accepté ;
  - `vuePour(S, id)` : la copie de l'état qu'un joueur a le droit de voir.
- `jouerJournee(S, ordres)` renvoie en ligue `{par: {id du club: sa gazette}, commune: l'édition commune}`. Deux amis qui s'affrontent lisent le même récit.
- Une mise : `{club, joueur, montant}`. Les ordres d'un club : `{titulaires, banc, entr, consigne, tactique, pot, marque, ordres, coupeRot}` (détail en tête de `appliquerOrdres`).

Tests : `node multijoueur/test_ligue.js` (ligues de 1 à 10 amis, 2 saisons, enchères, ordres farfelus, absents, déterminisme, secrets) et `node multijoueur/test_non_regression.js . <ancien moteur>`.

### Choix faits dans le moteur, à confirmer par Juju
- **Enchères** : on attribue d'abord le joueur le plus disputé. Une mise ne compte que si le club a encore la somme en caisse à ce moment-là : on peut donc miser sur beaucoup de joueurs, chaque mise étant limitée par sa caisse. Prix plancher = la moitié de la valeur du joueur (c'est le prix payé quand on est seul à miser).
- **Draft** : budget de 260 po, vivier de 12 joueurs par club humain, notes visibles sans erreur, ce qui reste du budget devient la caisse de départ. Après le 2e tour, un club à moins de 5 joueurs (ou sans passeur, etc.) reçoit des jeunes du pays de son peuple.
- **Mercato** : 6 à 12 joueurs par journée selon le nombre d'amis ; chacun voit les notes à travers son propre chineur ; la remise du chineur s'applique au prix payé. Un club à moins de 6 joueurs reçoit automatiquement un jeune de son centre de formation. Les clubs de l'ordinateur ne misent pas.
- **Légendes** : jamais à la draft ; au mercato, 5 % de chances par journée à partir de la mi-saison de la première année ; possibles aussi parmi les arrivées d'intersaison.
- **Stratège face à un ami** : il juge le rapport de forces et désigne la menace, mais ne prédit ni consigne ni plan (les ordres de l'ami ne sont pas encore donnés).
- **Coupe** : tableau à 8 (6 ou 8 clubs) ou à 16 (10 clubs), complété par des invités ; tours répartis sur la saison.
- **Primes** : barème de fin de saison étiré à 8 ou 10 clubs ; sponsors « première moitié » et « deux derniers » adaptés.
- **Secrets** : la vue d'un joueur ne contient ni profil caché (seule la pierre de brume), ni la caisse, la composition, l'entraînement et la gestion des autres amis. Réglage `caissesVisibles` pour montrer les caisses.

## Serveur de ligue : écrit (27 nov. 2026), à mettre en service
- `multijoueur/serveur.js` : toute la logique (calendrier réel à l'heure de Paris, `avancer`, `tick`, `demande`). Elle ne touche la base qu'à travers un objet `db`, ce qui permet de la tester sans Supabase : `node multijoueur/test_serveur.js` (fausse base en mémoire, une ligue complète heure par heure).
- `multijoueur/construire.js` assemble moteur + ligue + serveur dans `supabase/functions/_shared/jeu.js` (fichier fabriqué, non enregistré dans le dépôt).
- `supabase/functions/tick` (horloge) et `supabase/functions/ligue` (demandes des joueurs et du commissaire) ; `_shared/base.ts` traduit `db` en requêtes Supabase. Ces trois fichiers n'ont pas pu être exécutés ici (pas d'accès à Supabase) : première vérification réelle à la mise en service.
- `.github/workflows/serveur.yml` : à chaque publication sur `main`, tests puis déploiement des fonctions. Secret nécessaire dans le dépôt : `SUPABASE_ACCESS_TOKEN`.
- `multijoueur/supabase2.sql` : tables privées `etats_prives` et `reprises`, table `vues_club`, adjoints, enchères verrouillées sur le tour en cours, horloge `pg_cron`. Toujours le recoller après `supabase.sql`.

Où sont les données : `etats_prives.etat` = état complet (serveur seul) ; `ligues.etat` = `vuePour(S,-1)` (tous les membres) ; `vues_club.vue` = `{club, marche}` du propriétaire. `ligues.etat.encheres.tour` donne le nom du tour d'enchères ouvert (`draft-1`, `draft-2`, `mercato-N`, `inter-S`) ; les ordres d'une journée s'écrivent avec `journee = ligues.version + 1`.

Demandes à la fonction `ligue` (`{action, ligue, …}`) : `creer`, `rejoindre` (code d'invitation ou code de reprise), `gestion` (`geste` = action de `appliquerAction`), `echange` (`id`, `oui`), `quitter` ; commissaire et adjoints : `demarrer`, `lancer`, `pause`, `reprendre`, `reglages` (+ `echeance` pour repousser) ; commissaire seul : `adjoint`, `exclure`, `confier` (donne un code de reprise), `happening` (`don`, `joueur` sur mesure, ou un rebondissement du jeu).

Notifications push : faites (LABO, `multijoueur/webpush.js`, `supabase3.sql`, `test_push.js`). Reste à faire côté serveur : légendes sur mesure des premiers testeurs (le happening `joueur` existe, il manque leurs fiches et leurs portraits).

## Ordre de travail
1. Supabase : création du projet par Juju (pas à pas), collage de `supabase.sql`, réglages Auth (« Confirm email » désactivé dans Authentication › Sign In / Providers › bloc User Signups).
2. Moteur multi : **fait** (voir plus haut).
   Supabase : projet créé par Juju le 27 nov. 2026, base collée, « Confirm email » désactivé ; adresse et clé publique dans `multijoueur/config.js`.
3. Fonctions serveur `tick` et `ligue` : **écrites**, mise en service en cours (jeton Supabase dans GitHub, collage de `supabase2.sql`).
4. Écrans de l'appli (`ligue-ui.js`). **Fait** : compte anonyme + code secret, créer, rejoindre, salle d'attente, membres, draft, accueil de ligue, mercato aux enchères, commissaire (rythme, soirée éclair, repousser), Créateur (happenings). **Mon club et la gazette en ligue utilisent tous les écrans du solo** (demande de Juju : « tout en ligne comme en solo ») : vestiaire, équipe, entraînement, pronostic détaillé, fiches, observation des clubs, gazette avec archives, club (finances, stade, staff, sponsor), légendes, intersaison. **Reste** : échanges entre amis et courrier (écrans), notifications, portraits sur mesure des légendes des amis ; l'onglet « Ligue » du solo parle encore de divisions.
   Comptes : connexion anonyme Supabase (« Allow anonymous sign-ins » activé) ; le code secret est haché côté appareil et rangé dans la table privée `comptes` ; `retrouver` réunit l'ancien compte et le nouvel appareil.
5. Notifications.
6. Ligue d'essai Juju + un compte de test, puis invitation des amis.


## Passé du Labo à l'appli (30/11/2026)
- Commissaire : loi de la saison (`loi`), « Qui est prêt ? » (`suivi`, sans montants ni ordres), corriger une caisse (`caisse`, annoncé dans les nouvelles de la Ligue).
- Onglet « Guide » (mode d'emploi), conseiller de draft avec repère de prix, notifications dans l'appli (en haut de l'onglet Ligue, et nombre sur l'icône).
- Notes cachées : une dévoilée par saison.
- Notifications quand l'appli est fermée (web push) : dans le Labo (branche labo), clés VAPID fabriquées par le serveur (table config_serveur), rappels dédoublonnés (table notifs_envoyees).

## Préparation du lancement (04/12/2026) — branche `lancement`, pas encore sur `main`
- **Pilote automatique de la draft** (`misesAuto` dans ligue.js) : un club humain qui n'a rien misé à la clôture d'un tour mise comme le conseiller (postes manquants d'abord, meilleurs joueurs abordables, 1,3 × le prix plancher au 1er tour, 35 po gardés). Sans hasard. Le club est prévenu dans ses nouvelles. Mesuré sur 40 ligues de 8 clubs (absent toute la saison) : dernier 27 fois sur 40 avant, 10 fois sur 40 après. Test : `node multijoueur/test_draft_auto.js` (ajouté au déploiement).
- **Visite guidée de Barnabus en ligue** : elle se lance à la première entrée dans « Mon club » (si elle n'a jamais été vue sur l'appareil) ; nombre de journées réel ; l'étape du marché parle des enchères. Mode simple par défaut pour un appareil qui n'a jamais choisi.
- **Rappels de sûreté** (un seul à la fois) : ouvert dans le navigateur de WhatsApp/Facebook → ouvrir dans Safari/Chrome ; noter son code secret (une fois) ; installer sur l'écran d'accueil (sur iPhone, Safari efface les données d'un site non installé au bout de 7 jours sans visite).
- Draft : boutons de filtre sur trois colonnes (« Cogneurs » ne déborde plus).
- **Sauvegardes à trois niveaux** : les 10 dernières étapes (existant) ; **une copie par jour** gardée 30 jours (clé `jour-AAAA-MM-JJ`, `jourLocal` dans serveur.js) ; **fichier** : Commissaire › Sauvegardes › « Télécharger la ligue » (action `exporter`) et « Restaurer depuis un fichier » (action `restaurerFichier`, refuse un fichier d'une autre ligue ou qui n'est pas une ligue). Tout retour en arrière garde d'abord l'état d'avant (`avant-retour-…`). **La table `sauvegardes` doit exister dans Supabase** (bloc SQL dans supabase.sql, à coller s'il a été collé avant le 03/12).
- **Délais du commissaire** : « Déplacer la prochaine étape » (− 1 jour, − 1 h, + 1 h, + 1 jour) et « Fixer cette date » (date et heure précises, pour un match, la clôture du mercato, de la draft ou le début de la nouvelle saison). La date de la nouvelle saison suit (`horaires.reprise`).
- **Mercato de fin de saison** : l'intersaison s'appelle ainsi en ligue ; de 1 jour à 3 semaines ; « Lancer la nouvelle saison maintenant » existait déjà.
- **Barnabus au pilote automatique** : deux matchs avec les derniers réglages repris, puis Barnabus gère (composition, entraînement, un kiné s'il n'y en a pas à 20 po au plus, une mise au mercato si l'effectif fond ou si la caisse dépasse 220 po). Il note tout dans `g.barnabus` ; le joueur le lit dans « Mon club » (« Merci Barnabus » le range sur l'appareil) ; vidé au premier match réglé soi-même. Mesuré : rang moyen d'un absent toute la saison 6,1 → 5,3 sur 8, les amis actifs restent loin devant (3,5). Test : `node multijoueur/test_barnabus.js` (ajouté au déploiement).

### Décisions du 04/12 pour la suite
- **Club au vestiaire** : c'est une **copie** (le club continue dans sa ligue d'origine). À la création d'une ligue : départ « draft », « clubs existants » (court mercato d'ouverture) ou « au choix ». Garde-fous : caisse ramenée au budget, 10 joueurs au plus, légendes selon réglage, club équivalent pour un nouveau venu.
- **Barnabus en happening** : joueur **mythique**, au poste de **pilier**, pour un match. Portrait ComfyUI à faire.
- **Notifications web** (match dans 1 h, mercato qui ferme, gazette, happenings, carnet de Barnabus) : première semaine de ligue, après les clés VAPID dans Supabase.
- **Barnabus conseiller** : bulles en mode simple et 3 conseils avant la première journée.

## Labo 10/10 (17/12) — rythme et tribune (branche `l10-ligue`, détail dans `labo10/ligue.md`)
- **Départ anticipé** (`anticipe`, `departMinH`) en heure fixe : si tous les amis valident, l'étape part plus tôt (jamais avant `departMinH` h, jamais la nuit) ; « prêt pour la journée » : la validation du mercato vaut pour le match. Traînaillon seulement en mode « dès que tout le monde a validé ».
- **Préréglages** du commissaire : `reglages` avec `preset` = `tranquille` / `normal` / `soiree` (`PRESETS` dans serveur.js). Nouvelle ligue : « normal » + ordinateur sparring (`iaFairplay`, `iaDouce`).
- **Tribune des coachs** (ligue.js, `tribuneApres` appelé par le serveur après chaque journée) : gestes `defi`, `defiRep`, `reagir` ; rubrique `tribune` dans les gazettes. Notifications `social` (`notifsSociales`). Test : `node multijoueur/test_tribune.js`.
