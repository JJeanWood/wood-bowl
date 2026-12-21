// node anaMix.js FICHIER : clubs mélangés (aucun peuple à 4 titulaires) contre clubs à peuple dominant, bruts et à force égale
const {M}=JSON.parse(require('fs').readFileSync(process.argv[2]));
const W=(s,i)=>s[i]>s[1-i]?1:s[i]==s[1-i]?.5:0;const G={};const add=(k,v)=>{(G[k]=G[k]||[0,0])[0]+=v;G[k][1]++};
M.forEach(m=>{[[m.a,m.b,0,m.hA],[m.b,m.a,1,m.hB]].forEach(([x,y,i,h])=>{const mix=x.nr<4?'mix':'dom';const d=x.str-y.str;
  add(mix,W(m.sc,i));add(mix+(h?':humain':':ordi'),W(m.sc,i));add(mix+':nr'+Math.min(x.nr,6),W(m.sc,i));
  const b=d<-6?'faible':d>6?'fort':'egal';add(mix+':'+b,W(m.sc,i));
  if(x.nr<4&&y.nr>=4&&Math.abs(d)<=4)add('duel mix/dom à force égale (±4)',W(m.sc,i));
  add('écart force '+mix,d)})});
Object.keys(G).sort().forEach(k=>console.log(k.padEnd(36),G[k][1],(G[k][0]/G[k][1]).toFixed(3)));
