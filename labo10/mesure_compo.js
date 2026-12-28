/* 28/12 : la compo du coach, ancienne contre nouvelle, et ses réglages : chaque club ami joue avec l'une puis l'autre contre tous les autres (compo nouvelle), plan équilibré.
   node labo10/mesure_compo.js [N] */
const fs=require('fs'),dir=require('path').join(__dirname,'..'),N=+process.argv[2]||60,F='/mnt/user-data/uploads/b5507d44-wood-bowl-la-ligue-hein-2026-12-28.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();ev('EXPL_OFF=true');const log=console.log;console.log=()=>{};
const S0=(x=>x.etat||x)(JSON.parse(fs.readFileSync(F,'utf8')));ev('courant')(S0);ev('R=graine(3)');try{ev('completerIntersaison')(S0)}catch(e){}
S0.teams.forEach(t=>t.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.susp=0;p.forme=95;delete p.reserve}));
const K=ev('COMPO_K'),base=()=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:'equilibre',mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const A=[0,1,2,3,4,5],ESS=[['ancienne',{on:false}],['pil 0 leg 0',{on:true,pil:0,leg:0}],['pil 3 leg 3',{on:true,pil:3,leg:3}],['pil 6 leg 3',{on:true,pil:6,leg:3}],['pil 3 leg 8',{on:true,pil:3,leg:8}],['pil 6 leg 8',{on:true,pil:6,leg:8}],['pil 10 leg 8',{on:true,pil:10,leg:8}],['pil 6 leg 14',{on:true,pil:6,leg:14}]];
const compo=(o)=>{Object.assign(K,o);const S=JSON.parse(JSON.stringify(S0));ev('courant')(S);S.teams.forEach(t=>ev('choisirTitulaires')(t));return S.teams.map(t=>t.joueurs.filter(p=>p.titulaire).map(p=>p.id))};
const ref=compo({on:true,pil:3,leg:3}),poser=(T,L)=>T.joueurs.forEach(p=>{p.titulaire=L.includes(p.id)});const js=JSON.stringify(S0);
for(const[nom,o]of ESS){const C=compo(o);const pts=A.map(()=>0);let m=0,g=1;
  for(const a of A){for(const b of A)if(a!==b)for(let i=0;i<N;i++){const S=JSON.parse(js);ev('courant')(S);ev('R=graine('+(g++)+')');poser(S.teams[a],C[a]);poser(S.teams[b],ref[b]);const dom=i%2,r=dom?ev('simMatch')(S,S.teams[a],S.teams[b],[base(),base()]).score:ev('simMatch')(S,S.teams[b],S.teams[a],[base(),base()]).score.slice().reverse();pts[a]+=r[0]>r[1]?1:r[0]===r[1]?.5:0}}
  log(nom.padEnd(14)+A.map(i=>(100*pts[i]/(5*N)).toFixed(0)).join('  ')+'   moyenne '+(100*pts.reduce((a,b)=>a+b)/(30*N)).toFixed(1))}
