#!/bin/bash
# Refait toute l'analyse « apprendre la roue par l'expérience » (18/12). ~3 minutes.
# 1) copie du moteur de la branche (on ne touche pas au code du jeu) + un mouchard de possession qui ne tire aucun hasard
set -e;D=$(cd "$(dirname "$0")" && pwd);R=$(cd "$D/../.." && pwd)
rm -rf /tmp/wbana && mkdir /tmp/wbana && (cd "$R" && git archive HEAD | tar -x -C /tmp/wbana)
python3 - <<'PY'
p='/tmp/wbana/moteur.js';s=open(p).read();old="const a=R()<pA?0:1,d=1-a;";assert s.count(old)==1
s=s.replace(old,old+"C[0].st.pA=(C[0].st.pA||0)+pA;C[0].st.nph=(C[0].st.nph||0)+1;C[1].st.pA=(C[1].st.pA||0)+1-pA;C[1].st.nph=(C[1].st.nph||0)+1;C[a].st.att=(C[a].st.att||0)+1;/*ANALYSE*/");open(p,'w').write(s)
PY
node "$D/gen.js" /tmp/wbana 60 /tmp/table.json
node "$D/effets.js" /tmp/table.json /tmp/wbana > "$D/effets.txt"
node "$D/apprendre.js" /tmp/table.json 3000 > "$D/apprendre.txt"
node "$D/riche.js" /tmp/table.json > "$D/riche.txt"
