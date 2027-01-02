#!/bin/bash
# Lance toute la suite de tests du Labo (MAJ inter saison 1-2). bash multijoueur/tous_les_tests.sh [fichier de ligue réel]
cd "$(dirname "$0")/.."
F=${1:-/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json}
ok=0;ko=0;liste=""
LOGD=/tmp/wb_tests_$(basename "$PWD");mkdir -p "$LOGD" # 19/12 : un dossier de journaux par copie de travail (plusieurs suites peuvent tourner en même temps)
run(){ local nom="$1";shift; local t0=$(date +%s); if "$@" > $LOGD/test_$nom.log 2>&1; then ok=$((ok+1)); echo "OK  $nom ($(( $(date +%s)-t0 )) s)"; else ko=$((ko+1)); liste="$liste $nom"; echo "ÉCHEC $nom ($(( $(date +%s)-t0 )) s) : voir $LOGD/test_$nom.log"; tail -5 $LOGD/test_$nom.log; fi }
# tests de la MAJ inter saison 1-2 (un par nouveauté)
MAJ="decoupage mouvements virement pouvoir_secret verdict_plan gazette_textes vente espoirs cohesion necro chineur consignes mercato pilote tableau infra etape8 registre reprise pieces foire prono_secret maitrise en_pause automatismes variantes executants specialisations capitaine gazette_strat gazette_sens jambe_gazette visages_jeunes ages pronostic"
for t in ligue serveur pourquoi tribune plans_visibles graphe troisquarts reserve cadres $MAJ; do run $t node multijoueur/test_$t.js; done
run bascule node multijoueur/test_bascule.js "$F"
run espoirs_rattrapage node multijoueur/test_espoirs_rattrapage.js "$F" # 22/12
run solo python3 multijoueur/test_solo.py . --strict --themes stade,fer,orage,forge # 21/12 : les 4 thèmes du Labo, chaque article du courrier
run plateau python3 multijoueur/test_plateau.py . # 25/12 : le plan en orbites (maquette 40), solo et ligue
run plateau_disques python3 multijoueur/test_plateau_disques.py . # l'ancien dessin (roue + main de disques), gardé derrière PLATEAU_ORBITES=false
run styles python3 multijoueur/test_styles.py .
run nouveautes python3 multijoueur/test_nouveautes.py . # 21/12 (lisibilité) : une nouveauté par match
run bienvenue python3 multijoueur/test_bienvenue.py . # 23/12 : la bienvenue du solo (4 cartes avant le premier geste guidé)
run cadres_tuto python3 multijoueur/test_cadres_tuto.py . # 23/12 : les cadres dorés du didacticiel suivent leur cible au défilement
run classement_inter python3 multijoueur/test_classement_inter_ecran.py # 26/12 : pièces, ligne « moi » et forme sur le bon club, vus par un ami
run vente_ecran python3 multijoueur/test_vente_ecran.py # 23/12 : la vente se trouve au marché (« Vendre un de mes joueurs ») et sur la fiche (« Vendre ce joueur »)
run echange_ecran python3 multijoueur/test_echange_ecran.py # 24/12 : un échange entre amis se propose, se voit chez l'autre et se conclut (intersaison et saison)
run theme_impose python3 multijoueur/test_theme_impose.py # 24/12 : le commissaire impose une apparence (Noël) à toute la ligue, puis rend la main
run reserve_blesse python3 multijoueur/test_reserve_blesse.py # 24/12 : un blessé descend en réserve et libère sa place sur le banc
run ages_ecran python3 multijoueur/test_ages_ecran.py # 29/12 : l'équipe vieillit avec vous
run entree_ligue python3 multijoueur/test_entree_ligue.py # 29/12 : toujours la même page en ouvrant la ligue
run selection python3 multijoueur/test_selection.py # 29/12 : ce qu'on choisit reste choisi (doigt, serveur lent)
run programme node multijoueur/test_programme.js # 25/12 : le programme de la semaine (un travail par poste) et le protégé
run programme_ecran python3 multijoueur/test_programme_ecran.py # 25/12 : le programme à l'écran, solo et ligue
run danger_ecran python3 multijoueur/test_danger_ecran.py # 25/12 : têtes de mort en haut de la fiche adverse, depuis la gazette
run gamins node multijoueur/test_gamins.js # 31/12 : gamins de la taverne, blessés à la reprise
run prets node multijoueur/test_prets.js # 01/01 : prêts entre amis, paiement en plusieurs fois, règle de vente
run banc_places node multijoueur/test_banc_places.js
run vraies_chances node multijoueur/test_vraies_chances.js # 01/01 : la barre de la gazette = le match rejoué
run prets_ecran python3 multijoueur/test_prets_ecran.py
run eclat python3 multijoueur/test_eclat.py
run un_ecran python3 multijoueur/test_un_ecran.py
run fluidite python3 multijoueur/test_fluidite.py # 02/01/2027 : l'écran répond avant les calculs
run entr_doigt python3 multijoueur/test_entr_doigt.py
run notes_large python3 multijoueur/test_notes_large.py
run courrier_court python3 multijoueur/test_courrier_court.py
run lecons python3 multijoueur/test_lecons.py # 01/01 : la première saison en suivant les cadres de Barnabus
run stage_offert node multijoueur/test_stage_offert.js # 31/12 : un stage offert à tous, dix salaires au plus
run cadeau node multijoueur/test_cadeau.js "$F" # 24/12 : le cadeau du commissaire (bon pour un stage gratuit)
run cadeau_ecran python3 multijoueur/test_cadeau_ecran.py # 24/12 : le cadeau à l'écran (dépôt, courrier, déballage, stage gratuit)
run terrain_ecran python3 multijoueur/test_terrain_ecran.py # 25/12 : l'onglet Match en un écran, « le terrain » (solo, ligue, intersaison, premier match guidé, ancien écran)
run ateliers_ecran python3 multijoueur/test_ateliers_ecran.py # 25/12 : l'entraînement en ateliers, un jeton par joueur (solo 10 et 14 joueurs, programme hérité, ligue, ancien écran)
run fleches_ecran python3 multijoueur/test_fleches_ecran.py # 25/12 : les flèches du terrain (viser, marquer, protéger, assassiner : toucher-toucher, glisser, doigt simulé, ligue)
run guide_terrain python3 multijoueur/test_guide_terrain.py # 25/12 : le premier match guidé et la visite guidée sur le terrain et les ateliers
run hommes_ecran python3 multijoueur/test_hommes_ecran.py # 01/01 : « Repose sur la force de vos cogneurs » sous le plan, détail au doigt
run simplification python3 multijoueur/test_simplification.py # 25/12 : la simplification à l'écran, sur l'ancien écran du match en étapes (trois gestes, pause repliée, le collectif, trois portes ; vendre, échanger, offres, vœux en deux touchers)
run prestige node multijoueur/test_prestige.js # 28/12 : le prestige
run match_anime python3 multijoueur/test_match_anime.py # 28/12 : le nuage de bagarre et la musique du match
run gazette_nav python3 multijoueur/test_gazette_nav.py # 28/12 : points de la gazette et sortie de partout
run lignes python3 multijoueur/test_lignes_ecran.py # 28/12 : l'entraînement en lignes
run filtres python3 multijoueur/test_filtres_ecran.py # 28/12 : les filtres du mercato
run lisibilite python3 multijoueur/test_lisibilite.py # 28/12 : ni petit texte, ni petite cible
run paris_fermes node multijoueur/test_paris_fermes.js "$F" # 27/12 : plus de paris ni de pronostics sur les autres matchs, mise rendue une fois
run effectif_doigt python3 multijoueur/test_effectif_doigt.py # 27/12 : déplacer les joueurs dans Effectif, doigt simulé (appui long, poignée, échange) et souris
run compo_synchro python3 multijoueur/test_compo_synchro.py # 27/12 : la même équipe sur le terrain, dans la composition et dans Effectif (solo, ligue, aller-retour au serveur)
run rapport_stratege python3 multijoueur/test_rapport_stratege.py # 27/12 : un seul rapport, au nom du stratège
run joueur_sur_mesure python3 multijoueur/test_joueur_sur_mesure.py # 29/12
run offres_privees node multijoueur/test_offres_privees.js "$F" # 29/12
run camarades_amis node multijoueur/test_camarades_amis.js "$F" # 29/12
run reserve_adverse python3 multijoueur/test_reserve_adverse.py # 29/12
run relais node multijoueur/test_relais.js # 29/12 : cible absente du terrain → le plus fort du même poste
run releve node multijoueur/test_releve.js "$F" # 30/12 : enfants de joueurs plausibles
run compositions node multijoueur/test_compositions.js # 30/12 : cogneurs et pilier
run fatigue_plans node multijoueur/test_fatigue_plans.js # 30/12 : la fatigue de deux plans
run six_peuples node multijoueur/test_six_peuples.js # 31/12 : La Grande Tablée
run pret_urgence node multijoueur/test_pret_urgence.js "$F" # 30/12 : la liste des prêts vient du serveur
run sans_ia node multijoueur/test_sans_ia.js "$F" # 30/12 : la ligue sans les clubs de l'ordinateur
run mercato_ferme python3 multijoueur/test_mercato_ferme.py # 30/12 : pas de « mercato » à l'écran quand il est fermé ; légende en offre privée
run missions node multijoueur/test_missions.js # 27/12 : une seule mission par joueur ; un seul assassinat par match et par équipe
run coupe_jours node multijoueur/test_coupe_jours.js # 27/12 : les journées de coupe, solo et ligue jusqu'au bout (6, 8, 10 clubs, vraie ligue)
run stratege_niveaux node multijoueur/test_stratege_niveaux.js # 27/12 : le stratège par niveau (moteur, barre, ligue vue par un autre ami)
run coupe_ecran python3 multijoueur/test_coupe_ecran.py # 27/12 : match de coupe, journée blanche, calendrier et gazette à l'écran (solo, ligue vue par u2)
run ecrans python3 multijoueur/test_ecrans.py
run espoirs_ecran python3 multijoueur/test_espoirs_ecran.py # 22/12 : la liste de vœux tient en ligue
# 21/12 : chasse aux états d'écran qui se perdent (≈ 8 min) et aux liens morts (≈ 15 min) : LONGS=1 bash multijoueur/tous_les_tests.sh [fichier]
if [ -n "$LONGS" ]; then run stabilite python3 multijoueur/test_stabilite.py; run liens python3 multijoueur/test_liens.py; fi
echo "== $ok réussis, $ko en échec :$liste"
