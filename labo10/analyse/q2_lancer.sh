#!/bin/bash
# Lance les saisons 2 simulées (Q2). File A : bases ; file B : variantes (un mécanisme de rattrapage coupé à la fois).
cd "$(dirname "$0")"
MAIN=${MAIN:-/tmp/wbmain}; LABO=/home/claude/wood-bowl
if [ "$1" = A ]; then
  [ -s q2/labo_pilote.json ] || node q2_saison2.js $LABO 200 pilote 1 > q2/labo_pilote.json
  node q2_saison2.js $LABO 200 actif 1 > q2/labo_actif.json
  node q2_saison2.js $MAIN 200 pilote 1 > q2/main_pilote.json
  node q2_saison2.js $MAIN 200 actif 1 > q2/main_actif.json
else
  node q2_saison2.js $LABO 200 actif 1 sansRattrapage > q2/var_sansRattrapage.json
  for v in sansDraftEspoirs sansLoterie sansSoutien sansPetitAFaim sansCible sansLanterne sansJoker sansVedettesTitre primesPlates sansFairplayIA; do
    node q2_saison2.js $LABO 60 actif 1 $v > q2/var_$v.json
  done
fi
