/* Les plans réellement joués en saison 1 : qui a contré qui (relation batT du moteur de l'appli), et le bilan dans chaque cas.
   node labo10/analyse/q1_plans.js [dossier du moteur=/tmp/wbmain] */
const E=require('./lib.js')(process.argv[2]||'/tmp/wbmain');const ev=E.ev;
const S=E.lireLigue('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json');ev('courant')(S);
const batT=ev('batT'),TAC=ev('TACTIQUES');
const st=S.teams.map(T=>({court:T.court,pour:[0,0,0],contre:[0,0,0],neutre:[0,0,0],plans:{},cons:{},pot:0}));
const tot={pour:[0,0,0],neutre:[0,0,0]};
S.hist.filter(h=>h.s===1&&h.sc).forEach(h=>[0,1].forEach(c=>{const id=c?h.e:h.d,o=h.o[c],a=h.o[1-c],x=st[id];
  x.plans[o.t]=(x.plans[o.t]||0)+1;x.cons[o.c]=(x.cons[o.c]||0)+1;if(o.p)x.pot++;
  const ec=h.sc[c]-h.sc[1-c],k=ec>0?0:ec===0?1:2;
  const moi=o.t!=='chaos'&&a.t!=='chaos'&&batT(o.t,a.t),lui=o.t!=='chaos'&&a.t!=='chaos'&&batT(a.t,o.t);
  if(moi&&!lui){x.pour[k]++;tot.pour[k]++}else if(lui&&!moi)x.contre[k]++;else{x.neutre[k]++;if(c===0)tot.neutre[k]++}}));
console.log('club                         | a contré (V-N-D) | a été contré (V-N-D) | ni l\'un ni l\'autre | plans joués | consignes | pots-de-vin');
st.forEach(x=>console.log(x.court.slice(0,28).padEnd(28)+' | '+x.pour.join('-').padEnd(16)+' | '+x.contre.join('-').padEnd(20)+' | '+x.neutre.join('-').padEnd(17)+' | '+Object.entries(x.plans).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', ')+' | '+Object.entries(x.cons).map(([k,n])=>k[0]+n).join(' ')+' | '+x.pot));
const s=tot.pour.reduce((a,b)=>a+b,0);console.log('Toute la ligue : le club qui contre gagne '+tot.pour[0]+' fois sur '+s+' ('+Math.round(100*tot.pour[0]/s)+' %), nul '+tot.pour[1]+', perd '+tot.pour[2]);
