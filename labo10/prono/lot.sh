#!/bin/bash
# 23/12 (pronostics) : lance un lot de mesures. bash lot.sh <dossier du jeu> <dossier de sortie> <reglage|validation>
# solo : 2 × 150 parties de 2 saisons ; ligue neuve : NL=60 ligues de 4 saisons ; vraie ligue : NV=120 saisons 2 (fichier du 21/12).
# SEUL=vraie : seulement la vraie ligue.
# Graines : réglage = solo 1000-1149 et 2000-2149, ligues 1-60, vraie ligue 1-120 ; validation = solo 51000… et 52000…, ligues 5001…, vraie ligue 7001…
D=$(cd "$1";pwd);O=$2;J=$3;mkdir -p $O;cd "$(dirname "$0")"
F=${FICHIER:-/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json}
if [ "$J" = reglage ]; then S1=1000;S2=2000;L0=1;V0=1; else S1=51000;S2=52000;L0=5001;V0=7001; fi
[ -z "$SEUL" ] && ( node solo.js $D $S1 150 $O/solo_1.json 2 >/dev/null & node solo.js $D $S2 150 $O/solo_2.json 2 >/dev/null & wait )
[ -z "$SEUL" ] && seq $L0 $((L0+${NL:-60}-1)) | xargs -P 2 -I{} sh -c "DIR=$D SORTIE=$O/ligue_{}.json node ligue.js {} 4 >/dev/null 2>&1"
seq $V0 $((V0+${NV:-120}-1)) | xargs -P 2 -I{} sh -c "DIR=$D FICHIER=$F SORTIE=$O/vraie_{}.json node ligue.js {} 1 >/dev/null 2>&1"
