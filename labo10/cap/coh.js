const fs=require('fs');const dir=process.argv[2];
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(dir+'/'+f,'utf8')));
for(const s of [1,2,3,4,5]){let d=[],keep=0,tot=0,newN=[],out=[];R.forEach(r=>{const A=r.photos.find(P=>s===1?P.saison===1&&P.quand==='debut':P.saison===s-1&&P.quand==='fin'),B=r.photos.find(P=>P.saison===s&&P.quand==='fin');
 A.clubs.filter(C=>C.h).forEach(C=>{const Bc=B.clubs[C.id];const m=new Map(Bc.joueurs.map(j=>[j.id,j]));C.joueurs.forEach(j=>{if(j.leg)return;tot++;const b=m.get(j.id);if(b){keep++;d.push(b.n-j.n)}else out.push(j.n)});
 const ids=new Set(C.joueurs.map(j=>j.id));Bc.joueurs.forEach(j=>{if(!j.leg&&!ids.has(j.id))newN.push(j.n)})})});
 const moy=L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1);console.log('S'+s,'restés',keep+'/'+tot,'gain moyen',moy(d),'| partis note',moy(out),'| arrivés note',moy(newN),'n',newN.length/R.length/6)}
