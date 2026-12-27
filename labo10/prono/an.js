/* 23/12 (pronostics) : tableau annoncé / réel par tranche. node an.js fichier.json [fichier2…]   FILTRE='r.h&&!r.ah' (expression sur la ligne r) */
const fs=require('fs');let rows=[];process.argv.slice(2).forEach(f=>{const d=JSON.parse(fs.readFileSync(f,'utf8'));rows=rows.concat(d.rows||d)});
const TR=[0,15,30,45,60,75,90,101];
function table(L,nom){if(!L.length){console.log(nom,': aucun match');return}
  const m=k=>L.reduce((s,r)=>s+r[k],0)/L.length,re=k=>100*L.filter(r=>r.r===k).length/L.length,f=x=>x.toFixed(1);
  console.log('\n## '+nom+' : '+L.length+' lignes · annoncé V/N/D '+f(m('v'))+'/'+f(m('n'))+'/'+f(m('d'))+' · réel '+f(re('v'))+'/'+f(re('n'))+'/'+f(re('d')));
  for(const k of['v','n','d']){let s=' '+k+' :';for(let x=0;x<TR.length-1;x++){const T=L.filter(r=>r[k]>=TR[x]&&r[k]<TR[x+1]);if(T.length<30)continue;const a=T.reduce((q,r)=>q+r[k],0)/T.length,b=100*T.filter(r=>r.r===k).length/T.length;
    s+='  ['+TR[x]+'-'+TR[x+1]+'] '+f(a)+'→'+f(b)+' ('+(a-b>=0?'+':'')+f(a-b)+', n'+T.length+')'}console.log(s)}}
const F=process.env.FILTRE;if(F){const fn=new Function('r','return '+F);table(rows.filter(fn),F)}
else{const lg=rows.filter(r=>r.k==='ligue');
  table(lg.filter(r=>r.h),'club humain (championnat)');table(lg.filter(r=>r.h&&r.i===0),'humain à domicile');table(lg.filter(r=>r.h&&r.i===1),'humain à l\'extérieur');
  table(lg.filter(r=>r.h&&!r.ah),'humain contre ordinateur');table(lg.filter(r=>r.h&&r.ah),'humain contre humain');
  table(lg.filter(r=>!r.h&&!r.ah),'ordinateur contre ordinateur');table(rows.filter(r=>r.h&&r.k!=='ligue'&&r.k!=='amical'),'humain, coupe et phases finales');
  const kk={};rows.forEach(r=>kk[r.k]=(kk[r.k]||0)+1);console.log('\ntypes',JSON.stringify(kk))}
