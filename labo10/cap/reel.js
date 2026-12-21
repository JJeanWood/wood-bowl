/* Analyse des simulations à partir du vrai fichier de la ligue « HEIN?! » : node reel.js dossier */
const fs=require('fs');const dir=process.argv[2];
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'))}catch(e){return null}}).filter(Boolean);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
console.log('simulations',R.length,'erreurs',R.reduce((s,r)=>s+r.ev.erreurs.length,0));R.forEach(r=>r.ev.erreurs.slice(0,2).forEach(e=>console.log('  ',e.slice(0,300))));
const s0=R[0].photos[0].saison;const fins=R[0].photos.filter(P=>P.quand==='fin').map(P=>P.saison);
const noms=['Guiboles','Pigeons','Chiens','Chaos','Érudits','Tataneurs'];
console.log('fin de | moy eff amis | tit amis | % or | % myth | myth/club | max | titulaires (avec légendes) : '+noms.join(' / ')+' | écart Guiboles − moyenne des 5 autres | légendes Guiboles / autres');
const ecarts={};
fins.forEach(s=>{const Ps=R.map(r=>r.photos.find(P=>P.saison===s&&P.quand==='fin')).filter(Boolean);
  const all=[],tit=[];let c80=0,c90=0,mx=0;const parClub=[[],[],[],[],[],[]],leg=[[],[]];const ec=[];
  Ps.forEach(P=>{const t=[];P.clubs.forEach(C=>{if(!C.h)return;C.joueurs.forEach(j=>{if(j.leg)return;all.push(j.n);if(j.tit)tit.push(j.n);if(j.n>=80&&j.n<90)c80++;if(j.n>=90)c90++;mx=Math.max(mx,j.n)});
    const tt=C.joueurs.filter(j=>j.tit);const m=moy(tt.map(j=>j.n));t[C.id]=m;if(C.id<6)parClub[C.id].push(m);leg[C.id===0?0:1].push(C.joueurs.filter(j=>j.leg).length)});
    ec.push(t[0]-moy([1,2,3,4,5].map(i=>t[i])))});
  ecarts[s]=moy(ec);
  console.log('S'+s,'|',f1(moy(all)),'|',f1(moy(tit)),'|',f1(100*c80/all.length),'|',f1(100*c90/all.length),'|',f1(c90/Ps.length/6),'|',mx,'|',parClub.map(L=>f1(moy(L))).join(' / '),'|',f1(moy(ec)),'|',f1(moy(leg[0])),'/',f1(moy(leg[1])/5))});
const sous=Object.keys(ecarts).map(Number).find(s=>ecarts[s]<3);
console.log('écart Guiboles − autres sous 3 points à partir de la fin de la saison :',sous||'jamais');
/* rang moyen des Guiboles et titres */
{const pr=R.map(r=>r.ev.premiers);const g=[];for(let i=0;i<pr[0].length;i++)g.push(pr.filter(p=>p[i]===0).length/pr.length*100);console.log('Guiboles premiers (% des simulations), saison par saison :',g.map(x=>Math.round(x)).join(' '));
 const tot=pr.flat();const c={};tot.forEach(x=>c[x]=(c[x]||0)+1);console.log('premiers (toutes saisons) par club :',JSON.stringify(c))}
