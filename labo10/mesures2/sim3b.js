const L={};const E=require('/home/claude/mesures/lib.js')(process.env.WB)(L);
const N=+process.argv[2]||10, SAIS=+process.argv[3]||4;
const M=[];const eco=[];const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
const maj=(T)=>{const tit=T.joueurs.filter(p=>p.titulaire&&!p.mort);const c={};tit.forEach(p=>c[p.race]=(c[p.race]||0)+1);const k=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
 const q={};tit.forEach(p=>q[p.poste]=(q[p.poste]||0)+1);const kp=Object.entries(q).sort((a,b)=>b[1]-a[1])[0];
 const str=tit.reduce((s,p)=>s+p.f+p.v+p.t,0)/Math.max(1,tit.length);return{race:k?k[0]:'?',nr:k?k[1]:0,poste:kp?kp[0]:'?',np:kp?kp[1]:0,str,n:tit.length}};
L.f=(S,A,B,o,r)=>{if(S!==L.S)return;const a=maj(A),b=maj(B);let bl=[0,0],mo=[0,0],ro=0;(r.ev||[]).forEach(e=>{if(e.k==='blesse')bl[e.c]++;if(e.k==='mort')mo[e.c]++;if(e.k==='rouge')ro++});
 M.push({s:S.saison,a,b,ta:o[0].tactique,tb:o[1].tactique,ca:o[0].consigne,cb:o[1].consigne,sig:r.sig,sc:r.score,bl,mo,ro,hA:!!A.humain||A===S.teams[0],hB:B===S.teams[0]})};
const t0=Date.now();
for(let g=1;g<=N;g++){E.setR(E.graine(1000+g));const S=E.nouvellePartie('Test',races[g%6]);if(process.env.COACH)S.coachAuto=true;L.S=S;E.courant(S);
 for(let s=0;s<SAIS;s++){let guard=0;while(S.phase==='saison'&&!S.fini&&guard++<200){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
  const cl=S.teams.slice().sort((x,y)=>y.pts-x.pts);eco.push({g,s:S.saison,div:S.div,or:S.teams.map(t=>t.or),pts:S.teams.map(t=>t.pts),rang0:cl.indexOf(S.teams[0])+1,nb:S.teams.length,morts:(S.morts||[]).length});
  if(S.phase==='inter')E.nouvelleSaison(S)}}
fs=require('fs');fs.writeFileSync((process.env.OUT||'/tmp/m5_M.json'),JSON.stringify({M,eco}));console.log('matchs',M.length,'s',(Date.now()-t0)/1000);
