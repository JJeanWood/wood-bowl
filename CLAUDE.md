# Wood Bowl : consignes pour Claude

Jeu privé et non commercial de Juju (JJeanWood) : team manager médiéval-fantastique humoristique façon « Bol de Bois », entre amis.
Matchs simulés, gazette « L'Écho du Gourdin », portraits façon cartes de baseball des années 80, équipement de football américain. Joueurs et joueuses.

## Communication
- Juju écrit en français : répondre en français, accents écrits directement (jamais de codes d'échappement).
- Il n'est pas développeur : guider pas à pas, tout expliciter (où cliquer, quoi coller), donner les textes complets à copier.

## Mise en ligne
- Appli installable (PWA) servie par GitHub Pages : https://jjeanwood.github.io/wood-bowl/ (branche `main`, racine).
- Chaque push sur `main` met l'appli à jour en une à deux minutes.
- Le service worker (`sw.js`) charge le code réseau d'abord et les médias cache d'abord. Changer `VERSION` dans `sw.js` pour forcer le renouvellement du cache des images/musiques.
- **Le Labo** : brouillon du jeu où Juju essaie ses idées avant l'appli. Branche `labo` (jamais déployée) + artefact Claude privé ; mode d'emploi et liste des idées dans `LABO.md` sur cette branche. Ne rien mettre sur `main` tant que Juju n'a pas dit « passe-le dans l'appli ».
- Une copie de test existe aussi comme artefact Claude (slug c334b891-b0fb-4f92-ae2b-a14971b98965, public : republier avec `shared_live:"public"` et `artifact_title:"Wood Bowl"`).

## État au 16/12 (après la grande mise à jour)
- L'appli (`main`) contient désormais presque tout le Labo : les conditions `essai()` ont été retirées pour ce qui est passé. Il ne reste derrière `essai()` que : « Ses grands moments » sur la fiche (refusé), le panneau « Labo : essais » (Invoquer l'Avatar…), et ce qui dépend de `window.LABO` (feuilletons `recits.js`).
- La branche `labo` a gardé ses `essai()` : elle diverge de `main` dans la forme, pas dans le fond. Proposition en attente de Juju : refaire partir le Labo de `main` pour ne plus coder en double.
- L'artefact du Labo (slug 8120da6d-f7a7-44d5-b5ff-27a0ba3b7c29) montre en ce moment « l'appli de demain » : les fichiers de `main` avec l'`index.html` de l'appli et `multijoueur/config.js` neutralisé (copie locale `/home/claude/demain`). Pour le republier : `publish_files` avec `base_version` = la version en ligne (via `get_artifact`).
- `main` et `labo` : toute correction de l'appli se fait aussi dans le Labo.
- En tête de `moteur.js` : `PEUPLES_EN_PAUSE`, `MAGES_EN_PAUSE`, `PACTES_COACHS_EN_PAUSE`, `LEG_EN_PAUSE`, `MORTS_VIVANTS_PRETS=false`, `SQUELETTES_PRETS=false`.

### Ligue réelle « La Ligue "HEIN?!" »
- 8 clubs (6 amis + 2 ordinateur : Groslard, Sylvebrune), Juju commissaire, saison 1, mise à jour passée après la 9e journée (5 restantes).
- Avant toute mise à jour risquée : demander à Juju de télécharger la ligue (onglet Commissaire → « Sauvegardes de la ligue » → « Télécharger la ligue » → bouton doré « Enregistrer le fichier »), puis `node multijoueur/test_bascule.js <fichier.json>` sur ce fichier. Le serveur garde aussi les 10 dernières étapes (« Revenir ici ») et « Restaurer depuis un fichier ».
- Le déploiement du serveur (workflow « Serveur de ligue ») échoue parfois pour une raison passagère (limite GitHub, test de notification `test_push` capricieux) : relancer avec `gh run rerun <id> --failed`.

### Décisions récentes (dans l'appli)
- Marché de ligue : réglé poste par poste à 5 points sous la moyenne de la ligue à ce poste (`refLigue`, `NOTE_MARCHE`) [Labo 18/12 : niveau ancré, voir « Mercato contre le power creep »], pépite garantie 1 mercato sur 4 ; prix selon le cadre RÉEL (fer ×0,85 … mythril ×1,7) avec ±8 % de flou ; les faux cadres (chineur) restent voulus.
- Marqueur selon son poste (cogneur cogne, pilier colle) ; Démolisseur (1 tentative/match, ~1/3, rouge seulement si réussi 1 fois sur 4) ; Garde du corps ; nouveaux traits Chambreur, Râleur ; capacités Pointe de vitesse, Passe millimétrée, Intimidant, Bulldozer. Ils ne viennent qu'avec les nouveaux joueurs.
- Krom (divin, cogneur, portrait `img/leg/krom.jpg`) : SURPRISE ABSOLUE, rien d'écrit avant la première pièce. Cinq pièces : Casque (= sa tête, au premier de la saison régulière à la fin de la saison 1), puis Buste, Bras gauche, Bras droit, Jambes, une par saison ; chacune se vole en battant le détenteur ; la vitrine ne montre que les pièces déjà gagnées ; réunir les 5 → carte « Krom se réveille ! », Krom hors effectif, +4 %/−4 %, Jugement, invulnérable, Offrande 10 po. Résurrection en squelette prête mais attend les 8 portraits `img/mv/<poste>_<m|f>.jpg` (réglages ComfyUI `wb_squelette_*.json` dans `output/_reglages_woodbowl`, modèle « edit » seul disponible) puis `SQUELETTES_PRETS=true`.
- Coupe : lot du finaliste (+12 po, +2 popularité, mur). Médaille du Traînaillon 🐌 (dernier à valider le plus souvent ; −5 forme au 1er match suivant, escargot une saison).
- Elfes noirs et humains : on ne touche pas, on attend les retours de la vraie saison. Rattrapage, économie, boucle : idem.

### À faire plus tard
Portraits des squelettes puis morts-vivants (16 portraits) ; Lecture du jeu ; autres fêtes ; retours de fin de saison (rattrapage, économie, équilibre des peuples) ; découper `jeu.js` (trop gros, coûteux à relire).

## Nuit « Labo 10/10 » (17/12) — branche `labo-10`
- Branche `labo-10` partie de `main` (la branche `labo` d'origine n'est pas touchée). Artefact du Labo = `labo-10` + `multijoueur/config.js` neutralisé. « Passe-le dans l'appli » = fusionner `labo-10` dans `main` (après téléchargement de la ligue et `test_bascule`).
- Comptes rendus par tour dans `labo10/*.md` (moteur, interface, gazette, ligue, finition). Tests ajoutés : `test_tribune`, `test_pourquoi`, `test_plans_visibles`.
- Décisions de Juju du 17/12 : les plans de chacun restent visibles APRÈS le match (le stratège les apprend) ; seule la gazette ne nomme pas le plan d'un ami. Paris de taverne en po : voulus. « En feu » : à garder. Pas de défi lié au peuple (équipes mixtes) → défi de saison au choix (3 sur 13).
- Squelettes : `img/mv/*.jpg` tirés des vraies cartes (modèle edit + carte de référence), `SQUELETTES_PRETS=true` dans le Labo.
- Nouveau fichier `effets.js` (petits effets, interrupteur « Animations »).
- **Nom du lot : « MAJ inter saison 1-2 »** (branche `maj-inter-saison-1-2` = `labo-10`). À passer dans l'appli entre la saison 1 et la saison 2 de la ligue « HEIN?! » ; si Juju oublie de le demander, le lui rappeler à l'intersaison. Test de bascule réussi sur le vrai fichier de ligue du 17/12 (J13/14). Déjà dans l'appli le 17/12 : la ligue paie les salaires des playoffs ; barre « Vos chances » en ligue qui envisage les ordres inconnus d'un ami ; courbe des chances de la gazette recalée au-dessus de 75 %. Dans le Labo seulement : tir moins comprimé (`MATCH_K.comp` .9) pour que les vrais favoris gagnent (et puissent mettre 5-0).

### Retours des amis sur la saison 1 (à traiter dans la MAJ inter saison 1-2)
- Adore les plans de jeu mais bloqué par l'effectif (10 joueurs) → une seule stratégie, toujours les mêmes joueurs : idée de RÉSERVE de joueurs.
- Gazette excellente, mais phrases qui reviennent et contradictions (« votre plan était moins fort que le leur » puis l'inverse une page après) : une seule source de vérité pour le verdict du plan.
- Le chineur n'apporte que du médiocre : à revoir.
- Rythme OK, impatience en fin de saison (un joueur qui traîne).
- Envie d'une draft entre les saisons.
- Envie de morts-vivants qui reprennent les joueurs décédés (lien avec la résurrection de Krom).
- 2e ami : gazette adorée (Juju veut une variété de textes TRÈS conséquente, ne plus retomber sur les mêmes phrases) ; enchères à l'aveugle appréciées ; idée : un joueur vendu part au mercato avec un prix de départ fixé par le club vendeur, qui touche la vente (aujourd'hui on ne récupère presque rien) ; adore les stratégies mais certaines « sortent du cercle » ; rythme très bon ; progression des joueurs un poil trop rapide (trop vite mythril, on ne sait plus comment progresser).
- Graphe complet des plans (17/12) : étoile à force égale, jokers à demi-bonus (`ETOILE`, `JOKER_K`, `forceBat` ; compte rendu `labo10/graphe.md`, test `test_graphe.js`).
- Étape 2 (17/12) : 4 signatures par sommet (FAMILLE), conditions de peuple à 2 (Pacte/Cousins : 1+1), six nouvelles : Pelote, Feinte, Capitaine, Banc qui chante, Catapulte, Bouclier (`SIG2_K`, emblèmes SVG en attendant des images) — `labo10/graphe.md`.
- Étape 3 (17/12) : refonte du pilier (`PILIER_K` : +4,5 pts de possession par pilier, 2 au plus ; protège tous les coéquipiers, 1 fois sur 3 même les coups visés ; un cran moins grave ; coéquipiers −15 % de fatigue ; Embouteillage à 3 piliers ; salaire ×1,3 supprimé) ; La Jambe compte l'INTENTION (avant redirection). Pilier ≈ +4,5 pts de victoire vs le même joueur en cogneur — `labo10/pilier.md`.
- Étape 4 (17/12, essai) : nouveau poste TROIS-QUARTS (« 3/4 », `TQ`, `TROISQ_K` eff .88 / part .13 ; rôle du poste qui manque au coup d'envoi via `rolesTQ`/`_role`/`pj`, ne compte JAMAIS pour les conditions de poste des signatures, compte pour peuple/âge/ancienneté/banc) et RECONVERSION (une fois par carrière, `RECONV`, 4 salaires, 1 match de stage, −15 % décroissant sur 4 matchs, geste de ligue `reconversion`) — `labo10/troisquarts.md`, test `test_troisquarts.js`.
- Étape 5 (17/12, décision de Juju) : RÉSERVE. Effectif 14 (`MAX_EFFECTIF`) = 6 titulaires + banc de 4 (`BANC_MAX`, la feuille de match : `onzeDe` coupe à 4) + réserve de 4 (`RESERVE_MAX`, `p.reserve`). La réserve ne joue pas, n'entre jamais, aucun bonus (Banc qui chante, goûter), s'entraîne, salaire plein, râle (tempsJeu). `rangerReserve(T)` (début de journée, compo du coach, ordres de ligue, écran Équipe) fait descendre le surplus du banc. Zone « Réserve » dans la composition (glisser, ▲, bouton de la fiche). Ordres de ligue : champ `reserve`. Ordinateur : `EFF_IA` 10 (`racesDepart` à 10). Test `test_reserve.js` ; test_ligue (vivier vide au 2e tour toléré) et test_bascule (14 places avec le nouveau code) adaptés.
- Étape 6 (18/12, décision de Juju « monter plus haut, pas plus lentement ») : CADRES de dizaine en dizaine (fer 50, bronze 60, argent 70, or 80, mythril 90+ ; `CADRES`, `minCadre`) ; plafonds `CAP_K` (max 95 pour un joueur normal, marge selon le potentiel/l'âge/la hauteur, `poserPlafonds`, `bornerJoueur`) ; vitesse `PROG_K` (base 1,6, ralenti sur les 20 derniers points et au-dessus de 85/90, solo ×1,6, max +4 ; `PROG_K.on` gardé ; `conseilEntr` vise la note au poste) ; `COEF_CADRE` recalé, pépite de ligue à 80 ; joueurs d'avant relevés UNE fois sans toucher aux notes (`releverPlafonds`, `p.capV2`, dans `migrer` et au serveur) + brève « nouvelle échelle des cadres » une fois (`BREVE_ECHELLE`, `S.annonceEchelle`). Vraie ligue : 47 joueurs sur 63 changent de cadre au passage (plus aucun mythril), Juju doit l'annoncer. `labo10/progression.md`, `labo10/mesure_cadres.js`, test `test_cadres.js`.
- Étape 2c (18/12) : GAZETTE EN LIGUE sous 5 % de phrases déjà lues par lecteur : ami 12,0 % → 1,1 %, édition commune 25,8 % → 3,3 %, solo 4,1 % → 1,5 % (`labo10/gazette_variete.md`). Mémoires de la gazette recopiées après l'amical (`jouerAmical`), récit partagé qui évite ce que SES lecteurs ont lu (`GZ_LECT`), phrases assemblées avec empreinte anti-redite (`composer`), petites réserves assemblées (`GZC`, hook dans `choisir`), `gzVarie` sur tous les passages connus ; test `test_gazette_textes.js` (aucun texte cassé, pas de Krom). Matchs inchangés.
- Juju (17/12) : consignes Normal/Brutal/Prudent sans cycle (identités, pas de pierre-feuille-ciseaux) ; méta à diversifier sur plus d'axes ; stratégies à glisser du doigt (jetons, son, vibration) ; vampires comme idée de joueurs ; pas de « mercato coup de poker ».

### Lot du 18/12 (Juju : « tout ce qui a été décidé mais pas encore codé ») — branche `labo-10`, un commit par étape
Toute la suite : `bash multijoueur/tous_les_tests.sh [fichier de ligue]` (tests du lot dans la variable `MAJ` du script).
- Étape 0 : mythril un peu moins rare (~3 % après 4 saisons d'une ligue neuve, 0 après 1 saison, max 94) : `PROG_K.ref` 20 → 9, `PROG_K.haut` [[90,.85]], `CAP_K.tiers` prometteurs [40,50] et pépites [50,60] — `labo10/progression.md` (étape 0), `labo10/mesure_cadres_mythril3.txt`.
- Étape 1 : pouvoir secret (La Jambe, tout pouvoir `secret`) « ??? » partout sauf pour son club (`pvCache`/`pvVu` dans jeu.js : marché, enchères, vivier, échanges, album, fiche) — `labo10/pouvoir_secret.md`, test `test_pouvoir_secret`.
- Étape 2 : (a) verdict du plan UNIQUE, calculé une fois sur tout le match (`res.vp`, `verdictsPlan`/`vpDe`/`textePlan`/`VP_TXT` dans moteur.js), lu par toutes les pages (une, buvette `GZ_PLAN`, bilan du plan, « Pourquoi ? » où plan + duel = un seul facteur, tournant, en bref) — test `test_verdict_plan` ; (b) gazette variée : mémoire anti-répétition PAR LECTEUR (`GZ_LEC`/`gzCle`, articles partagés `gzPartage`, feuilletons `RC_MEM`), graine propre à la gazette (`gazetteAPart`, les matchs ne bougent plus quand on ajoute une phrase), des centaines de tournures (`GZV` et compléments en fin de gazette2.js). Répétition par lecteur et par saison : solo 12,0 → 4,4 %, ligue (gazette de chaque ami) 30,9 → 11,5 %, édition commune 40,7 → 25,1 % — `labo10/gazette_variete.md`, `labo10/mesure_gazette.js`.
- Étape 3 : vendre un joueur au mercato à son prix (fiche : curseur 50-150 % de `valeurVente`) ; ligue : annonce au marché commun « mis en vente par », enchères à l'aveugle, le vendeur touche le prix − 10 %, 2 en vente au plus, pas de mise sur soi, gestes `mettreEnVente`/`retirerVente` ; solo : offres de l'ordinateur (`ventesSolo`) — `labo10/vente.md`, test `test_vente`.
- Étape 4 : draft des espoirs à l'intersaison (`ESPOIRS`, vivier 17-20 ans à gros potentiel, ordre inverse du classement, liste de vœux ou « passer », intendant pour l'absent, dépouillée au début de `nouvelleSaison`, geste `espoirs`, soirée de la draft dans la gazette) — `labo10/espoirs.md`, test `test_espoirs`.
- Étape 5 : stage de cohésion en duo/trio (`COHESION` : 12/18 po, entraînement manqué, camaraderie ↑, « Inséparables », 1 sur 6 brouille, un stage tous les 3 matchs, peut dégeler le vestiaire glacial ; geste `cohesion`) — `labo10/cohesion.md`, test `test_cohesion`.
- Étape 6 (corrigée le 18/12, Juju : « tu mélanges ») : Cimetière (`S.cimetiere`, épitaphes) ; les RELIQUES = uniquement les 5 pièces de Krom ; plus de jauge du nécromancien ni de Nuit du Nécromancien. Tant que Krom dort, rien (aucun texte de résurrection/nécromancien/Krom). Au réveil de Krom (`S.mvDebloques`, `mvActifs`) : tout le Cimetière se relève (`releverCimetiere`), puis chaque nouveau mort ; Vorgath l'Exhumeur = serviteur de Krom ; morts-vivants au mercato suivant (`S.mvAttente`, rabais 30 % ancien club) ; `migrerNecro` nettoie les vieilles sauvegardes — `labo10/necro.md`, test `test_necro`.
- Étape 7 : chineur revu (offres privées de ligue : profils normal / bonne affaire / prometteur / pépite cachée / flop selon son niveau, au niveau de la ligue (`refPoste`), prix sur ce qu'il voit, fourchette d'estimation affichée ; bonnes affaires ~25 % avec un bon chineur, avant 0 %) — `labo10/chineur.md`, `labo10/mesure_chineur.js`, test `test_chineur`.
- Étape 8 : consignes sans cycle (plus de bonus consigne contre consigne : esquive, arbitre, riposte, exception d'intimidation, conseil « qui contre » ; identités : prudente protège, normale ×1,005, brutale fait mal ; `CONS_K`) : prudent 48,9 / normal 50,7 / brutal 49,0 % contre un tirage uniforme (avant 52,6 / 50,5 / 47,1 avec un cycle 60-40) — `labo10/consignes.md`, `labo10/mesure_consignes.js`, test `test_consignes`.
- Étape 9 : écran des stratégies en DISQUES à glisser (`plateauStrat` dans `planDeJeu` : 4 emplacements coup d'envoi + 3 de mi-temps, disques couleur/emblème, verrouillés grisés avec condition, toucher = choisir, victimes vert / bourreaux rouge sur disques et roue ; son `enclenche`, réglage « Vibrations » (effets.js, `wb-vibre`), effet selon « Animations ») — `labo10/strategies.md`, test Playwright `test_plateau.py`.
- Mercato contre le power creep (18/12, décision de Juju) : en ligue, marché commun FERMÉ entre deux mercatos (offres privées + chineur toute la saison), GRAND MERCATO de mi-saison (`estGrandMercato`, `jourGrandMercato`, 12-20 joueurs, pépites, 3 jours via `planifier`), niveau ANCRÉ (`S.refMarche`, `refMarchePoste`, +1,5/saison), réglages commissaire `marcheQuotidien`/`jourGM`/`joursGM`, ÉCHANGES ENTRE AMIS dans l'appli (gestes `echPropose`/`echRepond`, `S.propEch`) ; solo : `fenetreSolo`. Mesure : arrivées par club S2/S3 2,5/1,0 → 0,9/0,6 — `labo10/mercato.md`, test `test_mercato`.

## Architecture
- `moteur.js` : règles, création des joueurs, simulation (`simMatch`), journée (`jouerJournee`), intersaison, marché, prêt d'urgence, ordres (cibler / garde du corps).
- `ligue.js` : ligue entre amis (draft, enchères, marché commun, ordres, pilote automatique, vue de chaque joueur). Utilisé par le serveur ; pas chargé par `index.html`.
- `ligue-ui.js` : écrans de la ligue entre amis (écran « multi » de l'écran titre). Boutons en `data-l`, traités dans ce fichier. « Mon club » en ligue = les écrans du solo : `construireSolo()` fabrique un état de forme solo (mon club en n° 0, `S.enLigue`), `window.LigueSolo` intercepte dans `jeu.js` les actions qui doivent passer par le serveur, remplace le marché par les enchères et envoie les ordres à chaque changement. Toute nouveauté du solo arrive donc d'office en ligue ; si elle modifie la caisse ou l'effectif, lui ajouter un cas dans `LigueSolo.action` et un geste dans `appliquerAction` (ligue.js). Seul l'objet `API` parle à Supabase ; les tests le remplacent (`window.__API_LIGUE`). Test : `python3 multijoueur/test_ecrans.py` (navigateur, faux serveur dans la page).
- `legendes.js` : 36 joueurs légendaires et leurs pouvoirs.
- `carriere.js` : divisions (4 → 1), âge, déclin, retraite, parrainage, profil caché (mental, régularité, robustesse), cadres de portrait, Coupe du Gourdin.
- `gazette.js`, `gazette2.js` : textes de la gazette. Page « Pourquoi ? » (`expliquerMatch` dans moteur.js, à partir des facteurs notés par `notes(c,rec)` au coup d'envoi) et page « Coulisses » (`coulisses` dans gazette2.js, avec sa propre graine pour ne pas changer les matchs).
- `son.js` : musiques (mus/*.mp3 avec 1 s de marge en boucle) et bruitages synthétisés.
- `jeu.js`, `style.css` : interface. La sauvegarde est en localStorage (plusieurs parties, export/import).
- Les anciennes sauvegardes doivent toujours se charger : toute nouvelle donnée passe par `migrer()`.

## Projet en cours : multijoueur
Ligue entre amis, sans compte Claude : appli + serveur Supabase (gratuit).
Décisions prises avec Juju :
- draft d'ouverture aux enchères secrètes, même budget pour tous, pas de mise au-delà de sa caisse, le gagnant paie la 2e offre + 1 po, égalité à l'avantage du club qui a le moins dépensé, deuxième tour court ;
- marché commun en enchères secrètes, clôture du mercato avant le match (par ex. la veille), puis temps de composition ;
- matchs lancés automatiquement à heure fixe par le serveur, plus un bouton « Lancer la journée » et « Pause » pour le commissaire (Juju) ;
- pilote automatique pour les absents ; notifications web push ;
- échanges entre amis, courrier des lecteurs dans la gazette.
Notes cachées en ligue : une dévoilée par saison (camaraderie, mental, régularité, robustesse ; `revele` dans carriere.js, `vuePour` n'envoie que celles-là). Pas de légendes au départ (elles arrivent plus tard, par surprise) ; stats cachées toujours cachées en multi ; une seule division ; formats ligue / tournoi éclair / grand événement (chacun avec son club, renforts « de passage » qui repartent à la fin).
Taille : 6 à 8 amis au départ, 10 au maximum (ligue de 6 à 10 clubs, l'ordinateur complète si impair). Rythme de départ proposé : voir MULTIJOUEUR.md.

Test de bascule (ancienne version → nouvelle, ou sur un fichier de ligue réel) : `node multijoueur/test_bascule.js [fichier.json]`. Écrans solo et contrastes : `python3 multijoueur/test_solo.py . --strict --themes stade,fer`.
Plan détaillé, base de données et suivi du chantier : `multijoueur/MULTIJOUEUR.md` et `multijoueur/supabase.sql`.
Le moteur est déterministe avec `R=graine(seed)` ; `estH(T)` distingue un club humain (`T.humain`) d'un club de l'ordinateur.
En ligue (`S.multi`), la gestion de chaque club humain est dans `T.gest` (en solo : dans `S`) ; toujours passer par `G(S,T)`. Attention : `T.g` est le nombre de victoires.
Test de non-régression du solo : `node multijoueur/test_non_regression.js <nouveau> <ancien>` (mêmes graines, même résultat).
Test de la ligue : `node multijoueur/test_ligue.js` (simulation avec de faux amis). Test du serveur : `node multijoueur/test_serveur.js` (fausse base en mémoire).
Serveur : logique dans `multijoueur/serveur.js`, fonctions Supabase dans `supabase/functions/` (déployées par `.github/workflows/serveur.yml` à chaque push sur `main`).

## Vérifier avant de livrer
- Tests moteur en Node (concaténer moteur.js, legendes.js, carriere.js, gazette.js, gazette2.js dans `new Function`) : simuler plusieurs saisons sans erreur.
- Tests d'interface avec Playwright sur un serveur local (`python3 -m http.server`).
- Légendes des copains (17/12, décision de Juju) : on remonte les plus faibles SANS baisser les fortes, et DISCRÈTEMENT (aucune ligne dans les nouveautés de la MAJ, seules les descriptions changent). Fait dans le Labo : La Jambe (sérénité +0,7 % déf / +1 % att par match non ciblé, max 6 : ses passes) ; Boucles d'Or (chapardage 1 fois sur 3, arbitre 1 sur 4, +1,5 pt de possession). Mesures sur 3 clubs hôtes (Érudits, Chiens, Chaos), en points de victoire : toutes les légendes entre +3 et +6 en moyenne, La Jambe sereine ~+5, Boucles d'Or ~+3. Les mesures varient beaucoup selon le club hôte (±4) : Hugo Délire est situationnel (fort dans un club outsider).
