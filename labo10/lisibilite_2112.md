# Lisibilité (21/12) : ce qui a été fait

Propositions de l'audit `labo10/audit_lisibilite_2112.md` validées par Juju : 1, 2, 3, 5, 6, 9 (et ses précisions de 15h59). Branche `labo-lisible` → `labo-10` / `maj-inter-saison-1-2`, un commit par étape. Mesures et captures 390 × 844 : `labo10/lisibilite_2112/` (`avant/` = code d'avant, `apres/` = même partie avec tout ouvert, `apres_neuf/` = la même partie le jour où elle découvre la mise à jour), script `mesure.py` (le mesureur de l'audit, corrigé pour ne plus compter le texte des volets fermés).

## Avant / après (partie solo de l'audit, journée 7, contenu identique)

| Écran | Mots | Boutons | Écrans à défiler |
|---|---|---|---|
| Courrier (J7) | 375 → **104** | 19 → **7** | 2,5 → **1,0** |
| Courrier (J8, après un match) | 403 → **96** | 20 → **6** | 2,9 → **1,0** |
| Courrier tout déplié (rien n'est perdu) | — | — | 1,4 à 1,5 |
| Mon répertoire | 288 → **52** | 9 → **3** | 1,8 → **0,4** |
| Club › Le club (stade + répertoire) | 440 → **204** | 31 → **25** | 3,4 → **2,0** |
| Plateau des plans (étape ② ouverte) | 370 → 398 | 67 → 68 | 2,3 → 2,4 (zone de l'autre chantier : seuls les mots ont changé) |

(L'audit annonçait 397 mots et 21 boutons pour le courrier : son mesureur comptait aussi le texte caché des volets fermés ; mesures refaites ici avec le même outil des deux côtés.)

## 1. Le courrier « l'essentiel d'abord »
- Trois zones : **À décider** (lettre, défi à choisir, évolution à choisir, proposition du président), **Cette semaine** (une ligne par nouvelle, icône gardée, détail au toucher), **Et aussi** replié (« 2 médailles, 5 rappels du club, 2 nouvelles »).
- **Un seul conseil de Barnabus** : le stratège d'abord, sinon le plus utile, jamais le même rappel deux semaines de suite ; les autres en une ligne sous « Et aussi ».
- La **taverne** quitte le courrier : repliée sur l'écran du match, sous « Tout régler comme le coach ».
- **Médailles** : une ligne « Nouvelles médailles (2) : … › » qui ouvre leur fenêtre, pendant 2 journées de jeu (et 14 jours au plus).
- **Ligue** : une rumeur ne passe qu'une fois (dépêche et vestiaire dédoublonnés) ; une décision du commissaire (amende…) va dans « Cette semaine », les rumeurs dans « Et aussi ».
- **Un seul compteur** (l'enveloppe), qui ne compte que « À décider » ; la ligne du match dit « 2 choses à décider · défi 3 / 4 · comptes à régler ».

## 2. Un seul vocabulaire pour la maîtrise
- **4 paliers, une jauge, aucun chiffre** : Brouillon, **Rodée** (25, ≈ 3 matchs), **Maîtrisée** (50, ≈ 7 matchs), **Parfaite** (85, ≈ une saison). Correspondance choisie pour que **chaque palier ouvre une chose** : Rodée = 1re évolution (avant 40), Maîtrisée = variantes (50, inchangé), Parfaite = 2e évolution (avant 80) et l'effet « signature » d'un plan de base (le niveau 3 du moteur, 16 matchs = 85 : inchangé). `PALIERS_MAIT`, `palierM`, `palierDe`, `PALIER_OUVRE` (moteur.js) ; `SPE_K.seuils` = [25, 85].
- Effet sur l'équilibre : seul le moment où l'on choisit une évolution bouge (les 72 combinaisons restent entre 48 et 53, l'ordinateur choisit aussi plus tôt) ; les matchs sans évolution sont identiques (`MATCHS=1 node multijoueur/test_non_regression.js` : identique, textes écartés).
- Plus aucun « 86/100 » : disque, répertoire, carte d'évolution, variantes verrouillées (« s'ouvre au palier Maîtrisée du Mur »), messages du vestiaire, fenêtre « Nouveau palier ! ».
- « Le rodage » du « Pourquoi ? » devient **« Le collectif »** ; « Les exécutants du plan » devient **« Vos joueurs clés »** (pas de jargon).
- Les indices sur l'adversaire gardent leurs images (« les yeux fermés ») avec les mots des paliers : « Le plan « Mur » semble chez eux au palier Parfaite : ils le jouent les yeux fermés », « ce sera au Brouillon ». `indiceRodage` suit les paliers.
- Les styles s'appellent **« évolutions »** dans tout ce qui se lit (mécanique inchangée : deux tours, Juju les garde).

## 3. Les nouveautés une par match (calendrier)
Compté en matchs depuis que le club voit la mise à jour (`NVX`, `nvxEtat`, `nvxOuvert`, `nvxCourrier` dans jeu.js ; solo `S.nvx`, ligue sur l'appareil). Chacune est annoncée par une ligne « Nouveau : … » du courrier (détail au toucher, bouton « Voir », « Tout montrer d'un coup »).

| Match | Nouveauté | Ce qui apparaît |
|---|---|---|
| 0 | La maîtrise des plans | jauges et paliers |
| 1 | La réserve | la rangée « Réserve » de la composition |
| 2 | Le capitaine | pastilles C / VC, « Donner le brassard », l'annonce du brassard |
| 3 | Les évolutions | dès qu'une stratégie est Rodée (au plus tard match 5) |
| 4 | Vendre et échanger | « Mettre en vente » sur la fiche (les échanges restent toujours visibles au marché) |
| 5 | Les automatismes | une annonce (rien à régler) |
| 6 | Les variantes | dès qu'une famille est Maîtrisée (pas avant le match 2, au plus tard le match 6) ; avant, les ~20 disques gris ne s'affichent pas |

**Tout est ouvert au 7e match (après 6 matchs joués), avant la mi-saison (14 journées).** Pourquoi cet ordre : la maîtrise d'abord (tout en découle), puis les deux choses simples de l'effectif, le capitaine (un vrai choix humain), les évolutions quand la première stratégie y arrive, la vente avant le grand mercato de mi-saison, les automatismes (cachés) puis les variantes, qui demandent la plus grande maîtrise.
Rien n'est bloqué : ce qu'un club utilise déjà est ouvert d'office (joueur en réserve ou effectif de plus de 10, capitaine choisi, évolution choisie, joueur en vente, variante jouée ou famille déjà Maîtrisée). **Vraie ligue « HEIN?! »** : les 6 amis ont déjà une famille Maîtrisée (migration) → variantes ouvertes dès le premier jour avec la maîtrise ; le reste arrive aux matchs 1 à 5. Test : `multijoueur/test_nouveautes.py`.

## 5. Les évolutions à un seul endroit
Carte repliée sur le plateau des plans (le seul endroit où l'on choisit) ; une ligne au courrier « Votre « Jeu aérien » est prêt à évoluer › » qui ouvre cette carte ; dans Mon répertoire, une ligne par stratégie (palier, évolution choisie ou « évolution à choisir › ») et, repliés, les changements payants (stage tactique).

## 6. Lexique et guide
Retiré : la consigne en pierre-feuille-ciseaux, « +11 % pour qui contre » (lexique et « Qui bat qui ? »), la mi-temps dans les ordres avancés, le carnet « Cette semaine », les seuils 4/10/20, « vestiaire soudé », « la mi-temps gagne autant qu'un match entier », « chaque plan en bat un autre » (guide de la ligue).
Ajouté : Maîtrise (paliers), Variantes, Évolutions, Famille neutre, Joueurs clés, Le collectif, Automatismes, Capitaine, Courrier (Réserve existait déjà).

## 9. Doublons
- **Vestiaire soudé supprimé** (Juju). **Automatismes revus** (Juju : « chaque joueur qui joue avec chaque autre ») : deux joueurs sont **liés dès 5 matchs ensemble** ; l'effet grandit avec le **nombre de titulaires liés entre eux** (somme des liens / 15 paires), plein quand les 6 se connaissent tous ; plus de « noyau » ni de paire nommée. Barnabus, le « Pourquoi ? » : « 4 de vos titulaires jouent ensemble les yeux fermés », « toute votre équipe… ». `AUTO_K.lien` 5, `AUTO_K.max` .03 → .035 pour compenser le Vestiaire soudé. Mesure (vrais clubs, 960 matchs par ligne, `mesure_automatismes_groupes_035.txt`) : équipe entière ensemble **+4,4 points de victoire à 1,5 saison, +5,1 à 2 saisons**. Plafond commun (`RODAGE_K`) inchangé. Vraie ligue après migration : bonus de départ de 0 à 0,2 % chez les amis, 1 à 1,7 % chez Groslard, Sylvebrune et les Tataneurs (avant : 0,1 à 0,5 % chez les amis, 1,4 à 1,5 % pour ces trois) : les liens de moins de 5 matchs estimés ne comptent pas encore.
- Ces deux changements modifient les matchs (voulu par Juju) : `test_non_regression` diffère depuis l'étape 9.
- **« Sang-froid »** existait 3 fois : style de la Contre → **« Mains propres »**, style de la Lecture → **« Tête froide »** ; le pouvoir de légende garde « Sang-froid ».

## Tests
`bash multijoueur/tous_les_tests.sh <ligue du 18/12>` (+ `test_nouveautes`) et `LONGS=1` (stabilité, liens). `test_non_regression.js` accepte `MATCHS=1` (compare les matchs, joueurs, clubs, caisses ; écarte la gazette et les messages). `test_reprise` : 16 tirages au lieu de 6 (le bruit cachait l'effet du coup de pouce).
Dernier passage complet (`LONGS=1`) : 42 réussis ; `test_liens` a signalé une fois en ligue « page 6 de la gazette ne fait rien », puis est passé sans erreur relancé seul (432 éléments) : passager. Le courrier de ligue n'a pas été remesuré au mot près (vérifié par `test_ecrans` : mot de l'intendant, « Appliquer », conseils repliés).
