#!/bin/bash
# Preuve de l'invariant du découpage : bash labo10/decoupage/verif.sh [commit de référence, par défaut 1b5351c]
# On recolle les fichiers de jeu_fichiers.json dans l'ordre, en retirant la ligne 'use strict'; en tête des fichiers 2 à N
# (seul ajout du découpage), et on compare octet pour octet à l'ancien jeu.js du commit de référence.
# Ne vaut que tant qu'on n'a pas retouché le code depuis le découpage (c'est la preuve du jour, pas un test permanent).
cd "$(dirname "$0")/../.."
REF=${1:-1b5351c}; T=$(mktemp)
n=0; for f in $(node -p "require('./jeu_fichiers.json').join(' ')"); do n=$((n+1))
  if [ $n = 1 ]; then cat "$f"; else [ "$(head -1 "$f")" = "'use strict';" ] || echo "PAS DE DIRECTIVE : $f" >&2; tail -n +2 "$f"; fi; done > "$T"
if cmp "$T" <(git show $REF:jeu.js); then echo "IDENTIQUE octet pour octet à $REF:jeu.js"; else echo "DIFFÉRENT"; fi
echo "recollé  : $(sha256sum < "$T")"; echo "d'origine : $(git show $REF:jeu.js | sha256sum)"; rm -f "$T"
