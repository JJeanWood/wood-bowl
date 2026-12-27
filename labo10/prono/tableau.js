/* 23/12 (pronostics) : tableau du compte rendu. node tableau.js <étiquette>=<dossier> …   (une ligne par contexte et par dossier ; clubs humains, championnat)
   Chaque case : annoncé/réel (%) pour la tranche de VICTOIRE annoncée ; « pire » = plus grand écart parmi les tranches victoire, nul, défaite d'au moins NMIN (300) matchs. */
const fs=require('fs');const TR=[0,15,30,45,60,75,90,101],NMIN=+process.env.NMIN||300;
/* RECALC=étiquette : les pourcentages de ce dossier sont recalculés avec la courbe du code actuel (CHANCES_K) à partir du z, de la tension, des consignes
   et des pots-de-vin relevés : utile quand seules les constantes de la courbe ont changé depuis la simulation (le z, lui, n'en dépend pas). */
const RECALC=process.env.RECALC;let ENG=null;
function recalc(L){if(!ENG)ENG=require('./charge.js')(require('path').join(__dirname,'../..'),[],['chancesZ','pctVND','CHANCES_K']).E;const K=ENG.CHANCES_K;
  for(let n=0;n+1<L.length;n+=2){const a=L[n],b=L[n+1];if(a.i!==0||b.i!==1||a.j!==b.j||a.z==null)throw new Error('lignes non appariées');
    const kh=Math.max(.5,1-K.brutal*((a.cons==='brutal')+(b.cons==='brutal'))-K.pot*(a.pot+b.pot));for(const r of[a,b]){const p=ENG.pctVND(ENG.chancesZ(r.z,r.t,kh));r.v=p.v;r.n=p.n;r.d=p.d}}return L}
const lire=(d,pre,et)=>{let L=[];fs.readdirSync(d).filter(f=>f.startsWith(pre)).forEach(f=>{let R=JSON.parse(fs.readFileSync(d+'/'+f,'utf8')).rows;if(RECALC&&RECALC===et)R=recalc(R);L=L.concat(R)});return L.filter(r=>r.k==='ligue')};
const f0=x=>Math.round(x),f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
function ligne(nom,L){if(!L.length)return;let pire=0,s='| '+nom+' | '+L.length+' |';const m=k=>L.reduce((a,r)=>a+r[k],0)/L.length,re=k=>100*L.filter(r=>r.r===k).length/L.length;
  for(const k of['v','n','d'])for(let x=0;x<TR.length-1;x++){const T=L.filter(r=>r[k]>=TR[x]&&r[k]<TR[x+1]);const a=T.length?T.reduce((q,r)=>q+r[k],0)/T.length:0,b=T.length?100*T.filter(r=>r.r===k).length/T.length:0;
    if(T.length>=NMIN)pire=Math.max(pire,Math.abs(a-b));if(k==='v')s+=' '+(T.length>=NMIN?f0(a)+'/'+f0(b):T.length>=60?'('+f0(a)+'/'+f0(b)+')':'–')+' |'}
  console.log(s+' '+f1(m('v'))+'/'+f1(re('v'))+' | '+f1(m('d'))+'/'+f1(re('d'))+' | '+f1(pire)+' |')}
console.log('| | matchs | 0-15 | 15-30 | 30-45 | 45-60 | 60-75 | 75-90 | 90+ | victoires (annoncé/réel) | défaites | pire écart |\n|---|---|---|---|---|---|---|---|---|---|---|---|');
const C=[['solo','solo_','le club du joueur',r=>r.h],['solo','solo_','le joueur à domicile',r=>r.h&&r.i===0],['solo','solo_','le joueur à l\'extérieur',r=>r.h&&r.i===1],['solo','solo_','ordinateur contre ordinateur',r=>!r.h&&!r.ah],
  ['ligue neuve','ligue_','les amis',r=>r.h],['ligue neuve','ligue_','amis à domicile',r=>r.h&&r.i===0],['ligue neuve','ligue_','amis à l\'extérieur',r=>r.h&&r.i===1],['ligue neuve','ligue_','ami contre ami',r=>r.h&&r.ah],['ligue neuve','ligue_','ami contre ordinateur',r=>r.h&&!r.ah],['ligue neuve','ligue_','ami favori (≥ 50 %)',r=>r.h&&r.v>=50],['ligue neuve','ligue_','ami outsider (< 35 %)',r=>r.h&&r.v<35],
  ['vraie ligue S2','vraie_','les amis',r=>r.h],['vraie ligue S2','vraie_','amis à domicile',r=>r.h&&r.i===0],['vraie ligue S2','vraie_','amis à l\'extérieur',r=>r.h&&r.i===1],['vraie ligue S2','vraie_','ami contre ami',r=>r.h&&r.ah],['vraie ligue S2','vraie_','ami contre ordinateur',r=>r.h&&!r.ah]];
const cache={};
for(const [ctx,pre,nom,fn] of C)for(const a of process.argv.slice(2)){const [et,d]=a.split('=');const k=d+pre;const L=cache[k]||(cache[k]=lire(d,pre,et));ligne(ctx+', '+nom+' — '+et,L.filter(fn))}
