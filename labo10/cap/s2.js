/* Saison 2 de la vraie ligue (sim.js FICHIER=… avec 1 saison) : node s2.js dossier
   Équipe type (6 meilleurs, légendes comprises) avant / après la foire, place moyenne en S2, chance d'être dans la 1re moitié, chance d'être premier. */
const fs=require('fs');const dir=process.argv[2];
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'))}catch(e){return null}}).filter(Boolean);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const noms={0:'Guiboles',1:'Pigeons',2:'Chiens',3:'Chaos',4:'Érudits',5:'Tataneurs',6:'Groslard (IA)',7:'Sylvebrune (IA)'};
const err=R.reduce((s,r)=>s+r.ev.erreurs.length,0);console.log('simulations',R.length,'erreurs',err);R.forEach(r=>r.ev.erreurs.slice(0,1).forEach(e=>console.log('  ',e.slice(0,200))));
console.log('| Club | Équipe type fin S1 | Début S2 (après foire) | Achats à la foire | Dépensé | Place moyenne S2 | 1re moitié | Premier |');console.log('|---|---|---|---|---|---|---|---|');
for(let id=0;id<8;id++){const a=[],b=[],pl=[],nA=[],dep=[];let top=0,prem=0;
  R.forEach(r=>{const P0=r.photos.find(P=>P.saison===1&&P.quand==='fin'),P1=r.photos.find(P=>P.saison===2&&P.quand==='debut'),P2=r.photos.find(P=>P.saison===2&&P.quand==='fin');if(!P1||!P2)return;
    a.push(P0.top6[id]);b.push(P1.top6[id]);const k=P2.cl.indexOf(id)+1;pl.push(k);if(k<=4)top++;if(k===1)prem++;const F=(r.ev.foire||[]).filter(x=>x.c===id);nA.push(F.length);dep.push(F.reduce((s,x)=>s+x.prix,0))});
  console.log('| '+noms[id]+' | '+f1(moy(a))+' | '+f1(moy(b))+' | '+f1(moy(nA))+' | '+Math.round(moy(dep))+' po | '+f1(moy(pl))+' | '+Math.round(100*top/pl.length)+' % | '+Math.round(100*prem/pl.length)+' % |')}
{const ch={};R.forEach(r=>{const c=r.ev.champions[0];ch[c]=(ch[c]||0)+1});console.log('champion de la Semaine du Gourdin S2 :',Object.entries(ch).map(([k,v])=>(noms[k]||k)+' '+Math.round(100*v/R.length)+' %').join(', '))}
