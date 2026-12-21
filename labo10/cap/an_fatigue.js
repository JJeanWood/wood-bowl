/* 21/12 : node an_fatigue.js dossier [club] — points par match, place, 1re moitié, premier et blessures en S2 (sim.js FICHIER=… 1 saison) */
const fs=require('fs');const dir=process.argv[2];
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'))}catch(e){return null}}).filter(Boolean);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>x.toFixed(2).replace('.',',');
const noms=['Guiboles','Pigeons','Chiens','Chaos','Érudits','Tataneurs','Groslard (IA)','Sylvebrune (IA)'];
console.log('simulations',R.length,'erreurs',R.reduce((s,r)=>s+r.ev.erreurs.length,0));
for(let id=0;id<8;id++){const pm=[],pl=[],bl=[];let top=0,prem=0;
  R.forEach(r=>{const P=r.photos.find(P=>P.saison===2&&P.quand==='fin');if(!P)return;const c=P.clubs[id];pm.push(c.pts/Math.max(1,c.j));const k=P.cl.indexOf(id)+1;pl.push(k);if(k<=4)top++;if(k===1)prem++;bl.push((r.ev.bless||{})['2:'+id]||0)});
  console.log(noms[id].padEnd(16),'pts/match',f1(moy(pm)),'| place',f1(moy(pl)),'| 1re moitié',Math.round(100*top/pl.length)+' %','| premier',Math.round(100*prem/pl.length)+' %','| blessures',f1(moy(bl)))}
