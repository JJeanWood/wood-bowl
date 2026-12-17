const {M}=JSON.parse(require('fs').readFileSync(process.argv[2]));const W=(s,i)=>s[i]>s[1-i]?1:s[i]==s[1-i]?.5:0;
const a={};const add=(k,v)=>{(a[k]=a[k]||[]).push(v)};
M.forEach(m=>{[m.ta,m.tb].forEach((t,i)=>{const who=m.h===i?'H':'IA';add(who+':'+t,W(m.sc,i));
 // force relative
 if(m.rap){const q=m.rap[i]/m.rap[1-i];add('Q '+who+':'+t,q)}})});
Object.keys(a).filter(k=>!k.startsWith('Q ')).sort().forEach(k=>{const x=a[k];if(x.length<60)return;const q=a['Q '+k];console.log(k.padEnd(20),String(x.length).padStart(6),(100*x.reduce((s,y)=>s+y,0)/x.length).toFixed(1)+'%','force rel',q?(q.reduce((s,y)=>s+y,0)/q.length).toFixed(3):'')});
