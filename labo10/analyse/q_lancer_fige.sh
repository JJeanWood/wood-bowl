#!/bin/bash
# 18/12 : d'autres travaux modifiaient le Labo pendant les mesures : toutes les mesures « Labo » sont refaites sur une copie figée
# du commit dd5bda5 (git archive dd5bda5 | tar -x -C /tmp/wblabo). File 1 : saisons 2 de base ; file 2 : variantes puis infrastructures.
cd "$(dirname "$0")"; L=/tmp/wblabo
if [ "$1" = 1 ]; then
  node q2_saison2.js $L 200 actif 1 > q2/labo_actif.json
  node q2_saison2b.js $L 150 chineur 1 > q2/labo_chineur.json
  node q2_saison2.js $L 150 pilote 1 > q2/labo_pilote.json
  node q2_saison2.js $L 150 actif 1 sansRattrapage > q2/var_sansRattrapage.json
  node q2_saison2b.js $L 150 chineur 1 sansRattrapage > q2/var_chineur_sansRattrapage.json
else
  node q3_infra.js $L 30 2 q3/infra_chiens.json
  for v in sansDraftEspoirs sansLoterie sansSoutien sansPetitAFaim sansCible sansLanterne sansJoker sansVedettesTitre primesPlates sansFairplayIA; do
    node q2_saison2.js $L 60 actif 1 $v > q2/var_$v.json
  done
fi
