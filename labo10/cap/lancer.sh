#!/bin/bash
# 21/12 : lance N simulations de la saison 2 de la vraie ligue dans un dossier. bash lancer.sh dossier N [variables d'env déjà exportées]
D=$1;N=${2:-100};mkdir -p $D;cd "$(dirname "$0")"
F=${FICHIER:-/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json}
seq 1 $N | xargs -P 8 -I{} sh -c "FICHIER=$F node sim.js {} 1 > $D/r{}.json 2>/dev/null"
