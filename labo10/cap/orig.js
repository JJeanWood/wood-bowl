const fs=require('fs');const dir=process.argv[2];const s0=+process.argv[3]||20;
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>JSON.parse(fs.readFileSync(dir+'/'+f,'utf8')));
const c={},a={},ages={};R.forEach(r=>{const P=r.photos.find(P=>P.saison===s0&&P.quand==='fin');P.clubs.filter(C=>C.h).forEach(C=>C.joueurs.filter(j=>!j.leg).forEach(j=>{a[j.o]=(a[j.o]||0)+1;if(j.n>=90){c[j.o]=(c[j.o]||0)+1;ages[j.age]=(ages[j.age]||0)+1}}))});
const tot=Object.values(c).reduce((x,y)=>x+y,0),ta=Object.values(a).reduce((x,y)=>x+y,0);
Object.keys(a).sort((x,y)=>a[y]-a[x]).forEach(k=>console.log(k.padEnd(22),'joueurs',(100*a[k]/ta).toFixed(0)+'%','mythril',(100*(c[k]||0)/tot).toFixed(0)+'%',(c[k]||0)));console.log('âges des mythril',JSON.stringify(ages));
