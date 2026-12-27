/* 23/12 (pronostics) : la barre « Vos chances » (pronostic à N tirages relevé avant le match, champ b) contre le résultat. node an_barre.js fichiers… */
const fs=require('fs');let rows=[];process.argv.slice(2).forEach(f=>{rows=rows.concat(JSON.parse(fs.readFileSync(f,'utf8')).rows)});
const L=rows.filter(r=>r.b&&r.k==='ligue'&&r.h);const TR=[0,15,30,45,60,75,90,101],f=x=>x.toFixed(1);
function table(L,nom){if(!L.length)return;const m=k=>L.reduce((s,r)=>s+r.b[k],0)/L.length,re=k=>100*L.filter(r=>r.r===k).length/L.length;
  console.log('\n## '+nom+' : '+L.length+' matchs · barre V/N/D '+f(m('v'))+'/'+f(m('n'))+'/'+f(m('d'))+' · réel '+f(re('v'))+'/'+f(re('n'))+'/'+f(re('d'))+' · gazette (même matchs) V '+f(L.reduce((s,r)=>s+r.v,0)/L.length));
  for(const k of['v','d']){let s=' '+k+' :';for(let x=0;x<TR.length-1;x++){const T=L.filter(r=>r.b[k]>=TR[x]&&r.b[k]<TR[x+1]);if(T.length<60)continue;const a=T.reduce((q,r)=>q+r.b[k],0)/T.length,b=100*T.filter(r=>r.r===k).length/T.length;
    s+='  ['+TR[x]+'-'+TR[x+1]+'] '+f(a)+'→'+f(b)+' ('+(a-b>=0?'+':'')+f(a-b)+', n'+T.length+')'}console.log(s)}}
table(L,'tous');table(L.filter(r=>r.i===0),'à domicile');table(L.filter(r=>r.i===1),'à l\'extérieur');table(L.filter(r=>r.ah),'contre un ami');table(L.filter(r=>!r.ah),'contre l\'ordinateur');
