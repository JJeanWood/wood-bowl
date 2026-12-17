globalThis.__MK=JSON.parse(process.env.MK||"{}");
// node sim.js N SAIS OUT  (env WB, SEED)
const fs=require('fs');const L={};const E=require('./lib.js')(process.env.WB)(L);
const N=+process.argv[2]||10,SAIS=+process.argv[3]||4,OUT=process.argv[4]||'/tmp/m2_sim.json';
const M=[],eco=[];const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
const st=T=>{const t=T.joueurs.filter(p=>p.titulaire&&!p.mort);return t.reduce((s,p)=>s+p.f+p.v+p.t,0)/Math.max(1,t.length)};
L.f=(S,A,B,o,r)=>{if(S!==L.S)return;let bl=[0,0],mo=[0,0],ro=0,cj=[0,0];(r.ev||[]).forEach(e=>{if(['blesse','grave'].includes(e.k)&&!e.ami)bl[e.c]++;if(e.k==='mort')mo[e.c]++;if(e.k==='rouge'||e.k==='rouge2'){ro++;cj[e.c]++}});
 M.push({s:S.saison,ta:o[0].tactique,tb:o[1].tactique,ca:o[0].consigne,cb:o[1].consigne,sig:r.sig,sc:r.score,bl,mo,ro,cj,rap:r.rapport,h:A===S.teams[0]?0:B===S.teams[0]?1:-1})};
const t0=Date.now();
for(let g=1;g<=N;g++){E.setR(E.graine((+process.env.SEED||1000)+g));const S=E.nouvellePartie('Test',races[g%6]);L.S=S;E.courant(S);
 for(let s=0;s<SAIS;s++){let guard=0;while(S.phase==='saison'&&!S.fini&&guard++<200){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
  const cl=S.teams.slice().sort((x,y)=>y.pts-x.pts);eco.push({g,s:S.saison,div:S.div,or:S.teams.map(t=>t.or),rang0:cl.indexOf(S.teams[0])+1,nb:S.teams.length});
  if(S.phase==='inter')E.nouvelleSaison(S)}}
fs.writeFileSync(OUT,JSON.stringify({M,eco}));console.log('matchs',M.length,'s',(Date.now()-t0)/1000);
