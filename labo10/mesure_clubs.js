/* 28/12 : ce qui fait la force de chaque club ami, à plan égal : tous contre tous, à domicile et à l'extérieur, en retirant une cause à la fois.
   node labo10/mesure_clubs.js [N par rencontre] [fichier de ligue] ; PATCH='...' = réglage à l'essai ; SEUL=nom d'essai */
const fs=require('fs'),dir=require('path').join(__dirname,'..'),N=+process.argv[2]||40,F=process.argv[3]||'/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();ev('EXPL_OFF=true');if(process.env.PATCH)ev(process.env.PATCH);
const log=console.log;console.log=()=>{};
const S0=(x=>x.etat||x)(JSON.parse(fs.readFileSync(F,'utf8')));ev('courant')(S0);ev('R=graine(3)');try{ev('completerIntersaison')(S0)}catch(e){}
S0.teams.forEach(t=>{t.joueurs.forEach(p=>{p.blesse=0;p.susp=0;p.suspendu=0;p.forme=95;delete p.reserve});ev('choisirTitulaires')(t)});
const JS=JSON.stringify(S0),A=[0,1,2,3,4,5],NOM=['Guiboles','Pigeons','Chiens','Chaos','Érudits','Tataneurs'];
const sansPouvoir=S=>S.teams.forEach(t=>t.joueurs.forEach(p=>{if(p.leg){p.leg=0;p.pv=null}}));
const ESS={tel:S=>{},'atouts pente 0':S=>{},'atouts seuil 1.05 pente 0':S=>{},'atouts seuil 1.04 pente .15':S=>{},'atouts seuil 1.02 pente 0':S=>{},'sans pouvoir de légende':sansPouvoir,'sans automatismes':S=>S.teams.forEach(t=>{t.auto={}}),'sans capitaine':S=>S.teams.forEach(t=>t.joueurs.forEach(p=>{p.jc=0})),
 'sans maîtrise':S=>S.teams.forEach(t=>{if(t.strat){t.strat.xp={};t.strat.max={}}}),'sans spécialité de peuple':S=>S.teams.forEach(t=>t.joueurs.forEach(p=>{if(p.poste!=='Pilier')p.sp=0})),'sans pilier':S=>S.teams.forEach(t=>t.joueurs.forEach(p=>{if(p.poste==='Pilier'){p.poste='Cogneur';p.espece=null}}))};
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const T0={};
for(const k in ESS){if(process.env.SEUL&&process.env.SEUL!==k)continue;const pts=A.map(()=>0),m=A.map(()=>0);let g=1;
  const AK=ev('ATOUTS_K');Object.assign(AK,{seuil:1.08,pente:.3});{const m=k.match(/seuil ([\d.]+)/),q=k.match(/pente ([\d.]+)/);if(m)AK.seuil=+m[1];if(q)AK.pente=+q[1]}const J=JSON.parse(JS);ESS[k](J);J.teams.forEach(t=>ev('choisirTitulaires')(t));const js=JSON.stringify(J);
  for(const a of A)for(const b of A)if(a!==b)for(let i=0;i<N;i++){const S=JSON.parse(js);ev('courant')(S);ev('R=graine('+(g++)+')');const r=ev('simMatch')(S,S.teams[a],S.teams[b],[base('equilibre'),base('equilibre')]).score;
    pts[a]+=r[0]>r[1]?3:r[0]===r[1]?1:0;pts[b]+=r[1]>r[0]?3:r[0]===r[1]?1:0;m[a]++;m[b]++}
  const v=A.map(i=>pts[i]/m[i]);if(k==='tel')J.teams.slice(0,6).forEach((t,i)=>{const P=t.joueurs.filter(p=>p.titulaire);log('  '+NOM[i]+' '+(P.reduce((s,p)=>s+ev('notePoste')(p),0)/6).toFixed(1)+' : '+P.map(p=>p.nom.split(' ')[0]+(p.leg?'*':'')+' '+ev('notePoste')(p)).join(', '))});log(k.padEnd(28)+A.map(i=>NOM[i]+' '+v[i].toFixed(2)).join('  ')+'  écart-type '+Math.sqrt(v.reduce((s,x)=>s+(x-v.reduce((a,b)=>a+b)/6)**2,0)/6).toFixed(2))}
