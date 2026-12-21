/* Partie 3 : des relations plus riches que « bat / craint » sont-elles plus faciles ou plus difficiles à apprendre ?
   Modèle : on garde le VRAI bruit des matchs du moteur (on tire les écarts d'un vrai match à la moyenne de sa paire, avec toutes leurs corrélations)
   et on ajoute l'effet propre à chaque type de relation, sur les canaux que la gazette peut raconter.
   node riche.js /tmp/table.json */
const fs=require('fs');const T=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/table.json','utf8'));
const CAN=['points','écart de buts','écart d\'occasions','occasions au total','part des attaques','fatigue infligée (forme)','blessures infligées'];
// résidus : chaque match vu du côté A, moins la moyenne de sa paire ordonnée
const parP={};T.rows.forEach(r=>{const[x,y,pi,sw,bA,bB,tA,tB,oA,oB,aA,aB,pA,fA,fB,blA,blB]=r;const v=[bA>bB?1:bA===bB?.5:0,bA-bB,oA-oB,oA+oB,aA/Math.max(1,aA+aB),fB-fA,blB-blA];(parP[x+'|'+y]=parP[x+'|'+y]||[]).push(v)});
const RES=[];Object.values(parP).forEach(L=>{const m=CAN.map((_,k)=>L.reduce((s,v)=>s+v[k],0)/L.length);L.forEach(v=>RES.push(v.map((x,k)=>x-m[k])))});
const SD=CAN.map((_,k)=>Math.sqrt(RES.reduce((s,v)=>s+v[k]*v[k],0)/RES.length));
// covariance complète (les canaux sont liés : plus de buts = plus de points) et son inverse
const NC=CAN.length,COV=CAN.map((_,a)=>CAN.map((_,b)=>RES.reduce((s,v)=>s+v[a]*v[b],0)/RES.length));
const INV=(()=>{const A=COV.map((r,i)=>r.concat(CAN.map((_,j)=>i===j?1:0)));for(let i=0;i<NC;i++){let q=i;for(let r=i+1;r<NC;r++)if(Math.abs(A[r][i])>Math.abs(A[q][i]))q=r;[A[i],A[q]]=[A[q],A[i]];const d=A[i][i];for(let c=0;c<2*NC;c++)A[i][c]/=d;for(let r=0;r<NC;r++)if(r!==i){const f=A[r][i];for(let c=0;c<2*NC;c++)A[r][c]-=f*A[i][c]}}return A.map(r=>r.slice(NC))})();
const maha=d=>{let s=0;for(let a=0;a<NC;a++)for(let b=0;b<NC;b++)s+=d[a]*INV[a][b]*d[b];return s};
// types de relation (effet pour le côté « favorisé », sur chaque canal) ; le moteur actuel = « domination » (+8 %)
const TYPES={
  'neutre':                 [0,0,0,0,0,0,0],
  'domination (actuel, +8 %)':[.12,.55,.5,0,.04,0,0],
  'domination forte (+15 %)':[.22,1.0,.9,0,.07,0,0],
  'usure (égalité, mais fatigue +6)':[.01,0,0,0,0,6,0],
  'usure légère (fatigue +3)':[.01,0,0,0,0,3,0],
  'occasions (un peu moins de points, +1,5 occasion)':[-.04,-.15,1.5,0,0,0,0],
  'verrouillage (−3 occasions au total, plus de nuls)':[0,0,0,-3,0,0,0],
  'possession stérile (+10 % d\'attaques, rien au score)':[0,0,0,0,.10,0,0],
  'casse (+0,8 blessure infligée)':[0,0,0,0,0,0,.8]};
const sym={'neutre':1,'verrouillage (−3 occasions au total, plus de nuls)':1};
let seed=99;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const out=[];const f=(x,d)=>x.toFixed(d==null?2:d).replace('.',',');
out.push('Bruit par match (écart type) : '+CAN.map((c,k)=>c+' '+f(SD[k])).join(' · '));
out.push('\n| Type de relation | canal le plus parlant | signal/bruit par match | matchs pour y voir clair (2 écarts types) |');out.push('|---|---|---|---|');
Object.entries(TYPES).forEach(([nm,e])=>{if(nm==='neutre')return;let b=0,z=0;e.forEach((x,k)=>{const q=Math.abs(x)/SD[k];if(q>z){z=q;b=k}});
  // signal/bruit global (tous canaux, covariance ignorée sauf diagonale)
  const zt=Math.sqrt(maha(e));out.push('| '+nm+' | '+CAN[b]+' | '+f(zt)+' | '+Math.max(1,Math.ceil(4/zt/zt))+' |')});
// reconnaissance : le coach connaît la LISTE des types (le guide les décrit) mais pas qui fait quoi. Après n matchs d'une paire, devine-t-il le bon type et le bon sens ?
function classes(L){const C=[];L.forEach(nm=>{C.push([nm,1]);if(!sym[nm])C.push([nm,-1])});return C}
function reconnaissance(L,n,essais){const C=classes(L);let ok=0,faux=0;
  for(let t=0;t<essais;t++){const[c,s]=C[Math.floor(rnd()*C.length)];const e=TYPES[c];const ll=C.map(()=>0);
    for(let i=0;i<n;i++){const r=RES[Math.floor(rnd()*RES.length)];const o=r.map((x,k)=>x+(k===3?e[k]:s*e[k])); // « occasions au total » n'a pas de sens
      C.forEach(([c2,s2],j)=>{const e2=TYPES[c2];ll[j]+=-maha(o.map((x,k)=>x-(k===3?e2[k]:s2*e2[k])))/2})}
    let b=0;ll.forEach((x,j)=>{if(x>ll[b])b=j});if(C[b][0]===c&&C[b][1]===s)ok++;else if(!(C[b][0]==='neutre'))faux++}
  return{ok:ok/essais,faux:faux/essais}}
const MONDES={
  'monde actuel : bat / craint / neutre':['neutre','domination (actuel, +8 %)'],
  'bat / craint avec un contre plus fort (+15 %)':['neutre','domination forte (+15 %)'],
  'monde riche (domination, usure, occasions, verrouillage, possession, casse)':['neutre','domination (actuel, +8 %)','usure (égalité, mais fatigue +6)','occasions (un peu moins de points, +1,5 occasion)','verrouillage (−3 occasions au total, plus de nuls)','possession stérile (+10 % d\'attaques, rien au score)','casse (+0,8 blessure infligée)'],
  'monde riche, effets discrets (usure +3, etc.)':['neutre','domination (actuel, +8 %)','usure légère (fatigue +3)','possession stérile (+10 % d\'attaques, rien au score)']};
out.push('\nLe coach a vu N matchs de la MÊME paire de plans et lit tous les chiffres de la gazette. Part des paires dont il devine le bon type et le bon sens (et part où il se trompe en croyant voir quelque chose) :');
out.push('| Monde | hasard pur | après 1 match | 2 matchs | 3 matchs | 5 matchs | 10 matchs |');out.push('|---|---|---|---|---|---|---|');
Object.entries(MONDES).forEach(([nm,L])=>{const C=classes(L);const r=[1,2,3,5,10].map(n=>reconnaissance(L,n,4000));out.push('| '+nm+' | '+Math.round(100/C.length)+' % | '+r.map(x=>Math.round(100*x.ok)+' % (faux '+Math.round(100*x.faux)+' %)').join(' | ')+' |')});
// et par type, dans le monde riche, après 2 matchs
const LR=MONDES['monde riche (domination, usure, occasions, verrouillage, possession, casse)'];
out.push('\nDans le monde riche, après 2 matchs de la paire, type par type (bien reconnu) :');
const CR=classes(LR);const par={};for(let t=0;t<20000;t++){const[c,s]=CR[Math.floor(rnd()*CR.length)];const e=TYPES[c];const ll=CR.map(()=>0);
  for(let i=0;i<2;i++){const r=RES[Math.floor(rnd()*RES.length)];const o=r.map((x,k)=>x+(k===3?e[k]:s*e[k]));CR.forEach(([c2,s2],j)=>{const e2=TYPES[c2];ll[j]+=-maha(o.map((x,k)=>x-(k===3?e2[k]:s2*e2[k])))/2})}
  let b=0;ll.forEach((x,j)=>{if(x>ll[b])b=j});const p=par[c]=par[c]||[0,0];p[1]++;if(CR[b][0]===c&&CR[b][1]===s)p[0]++}
Object.entries(par).forEach(([c,[a,n]])=>out.push('- '+c+' : '+Math.round(100*a/n)+' %'));
console.log(out.join('\n'));
