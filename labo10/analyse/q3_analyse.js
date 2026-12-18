/* Lecture de q3_infra.js : node labo10/analyse/q3_analyse.js q3/infra_chiens.json
   1. Rendement en argent de chaque niveau (tribunes, buvette), calculé avec le nombre RÉEL de matchs par saison mesuré dans les simulations.
   2. Les jumeaux : mêmes graines, le club construit (niveaux 1+2) ou garde son argent pour des joueurs. Écarts moyens appariés ± erreur type. */
const fs=require('fs');const d=JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/q3/infra_chiens.json','utf8'));
const E=require('./lib.js')(d.dir);const ev=E.ev;const ST=ev('STADE'),TRIB=ev('GAIN_TRIB')(),BUV=ev('GAIN_BUV')(),TK=ev('TERRAIN_K'),IK=ev('INFIRM_K');
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),se=a=>{const m=moy(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/Math.max(1,a.length-1)/a.length)};
const rien=d.variantes.rien;const M=moy(rien.flatMap(r=>r.suivi.map(s=>s.matchs))),D=moy(rien.flatMap(r=>r.suivi.map(s=>s.dom)));
console.log('Matchs par saison (amical, ligue, coupe, Semaine du Gourdin) : '+M.toFixed(1)+' dont '+D.toFixed(1)+' à domicile ('+d.NB+' graines × 3 saisons)');
console.log('\nRendement en argent (par niveau, en plus du niveau précédent) :');
console.log('installation | niveau | coût | gain en plus     | po par saison | remboursé en');
[['tribunes',TRIB,D,'par match à domicile'],['buvette',BUV,M,'par match']].forEach(([k,G,n,lab])=>ST[k].cout.forEach((c,i)=>{const g=G[i+1]-G[i],an=g*n;
  console.log(k.padEnd(12)+' | '+(i+1)+'      | '+String(c).padStart(4)+' | +'+g+' po '+lab.padEnd(20)+' | '+an.toFixed(0).padStart(4)+'          | '+(c/an).toFixed(1)+' saisons')}));
console.log('terrain      : progrès ×'+TK.slice(1).join(' / ×')+' (coûts '+ST.terrain.cout.join(' / ')+')');
console.log('infirmerie   : +'+IK.slice(1).map(x=>Math.round(100*x)+' %').join(' / +')+' de chances par semaine d\'écourter chaque blessure (coûts '+ST.infirmerie.cout.join(' / ')+')');
console.log('\nJumeaux (club '+d.club+', '+rien.length+' graines) : écart avec « garder l\'argent pour des joueurs », moyenne ± erreur type');
console.log('variante (coût)        | pts S2        | pts S3        | pts S4        | pts cumulés 3 saisons | caisse fin S4  | note titulaires fin S4 | jours de blessure/saison');
const base=Object.fromEntries(rien.map(r=>[r.seed,r]));
Object.entries(d.variantes).forEach(([v,L])=>{const P=L.filter(r=>base[r.seed]&&r.suivi.length===3);
  const dif=f=>P.map(r=>f(r)-f(base[r.seed]));const fmt=a=>{const m=moy(a);return((m>=0?'+':'')+m.toFixed(1)+' ± '+se(a).toFixed(1)).padEnd(13)};
  const abs=f=>moy(P.map(f)).toFixed(1);
  console.log((v+' ('+(P[0]?P[0].cout:0)+' po)').padEnd(22)+' | '+(v==='rien'?abs(r=>r.suivi[0].pts).padEnd(13)+' | '+abs(r=>r.suivi[1].pts).padEnd(13)+' | '+abs(r=>r.suivi[2].pts).padEnd(13)+' | '+abs(r=>r.suivi.reduce((s,x)=>s+x.pts,0)).padEnd(21)+' | '+abs(r=>r.suivi[2].or).padEnd(14)+' | '+abs(r=>r.suivi[2].note).padEnd(22)+' | '+abs(r=>moy(r.suivi.map(s=>s.blessJ)))
    :fmt(dif(r=>r.suivi[0].pts))+' | '+fmt(dif(r=>r.suivi[1].pts))+' | '+fmt(dif(r=>r.suivi[2].pts))+' | '+fmt(dif(r=>r.suivi.reduce((s,x)=>s+x.pts,0))).padEnd(21)+' | '+fmt(dif(r=>r.suivi[2].or)).padEnd(14)+' | '+fmt(dif(r=>r.suivi[2].note)).padEnd(22)+' | '+fmt(dif(r=>moy(r.suivi.map(s=>s.blessJ))))))});
