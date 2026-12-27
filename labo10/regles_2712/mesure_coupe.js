// node mesure_coupe.js [N saisons par club] : ce que rapporte ou coûte un long parcours en coupe, à saison égale.
// Vraie ligue du 21/12 reprise à la saison 2 (6 amis menés par le pilote automatique, 2 clubs de l'ordinateur). Pour un club d'ami et une graine, on rejoue la MÊME saison
// quatre fois en imposant seulement l'issue de ses matchs de coupe : battu en quart, battu en demie, battu en finale, vainqueur. Tout le reste est tiré normalement.
const fs=require('fs');const N=+process.argv[2]||10,RC=__dirname+'/../../';
let src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const a='    const W=g===0?A:B;vainqueurs.push(W.id);';if(!src.includes(a))throw'carriere.js a changé';
src=src.replace(a,'if(FORCE&&(A.id===FORCE.id||B.id===FORCE.id)){const gagne=n<FORCE.tours;g=(A.id===FORCE.id)===gagne?0:1}\n'+a).replace("function expliquerMatch(S,res,i){","function expliquerMatch(S,res,i){return null;");
const E=new Function('let FORCE=null;'+src+'\nreturn{courant,graine,setR:f=>{R=f},forcer:f=>{FORCE=f},nouvelleSaison,jouerJournee,jourCoupe,completerIntersaison,migrer,onzeDe,classement,COUPE_K,releverPlafonds};')();
const base=(()=>{const x=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json','utf8')),S=x.etat||x;E.courant(S);E.setR(E.graine(1));try{E.completerIntersaison(S)}catch(e){}try{E.releverPlafonds(S)}catch(e){}return JSON.stringify(S)})();
const CAS=['éliminé en quart','demi-finaliste','finaliste','vainqueur'],R=CAS.map(()=>[]);
function saison(id,gr,tours){const S=JSON.parse(base);E.courant(S);E.setR(E.graine(gr));E.nouvelleSaison(S);E.setR(E.graine(gr+17));E.forcer({id,tours});const T=S.teams[id];const o={net:0,prix:0,ptsAv:0,forme:[],nf:0,bl:0,or0:T.or};let vuQ=false,g=0;
 while(S.phase==='saison'&&!S.po&&g++<40){const J=E.jourCoupe(S);
  if(!J){if(vuQ){const F=E.onzeDe(T).tit;o.forme.push(F.reduce((s,p)=>s+p.forme,0)/Math.max(1,F.length));o.bl+=T.joueurs.filter(p=>p.blesse>0).length;o.nf++}const p0=T.pts;E.setR(E.graine(gr*31+S.jour*1009+7));E.jouerJournee(S,{});if(vuQ&&S.phase==='saison')o.ptsAv+=T.pts-p0}
  else{const n=J.n;E.setR(E.graine(gr*37+n*977+3));const out=E.jouerJournee(S,{}),G=out.par[id];if(n===0){vuQ=true;o.net+=G.comptes.reduce((s,c)=>s+c[1],0);o.prix+=G.coupe.gain}else{o.net+=G.comptes.reduce((s,c)=>s+c[1],0);o.prix+=G.coupe.gain}}}
 o.pts=T.pts;o.or=T.or;o.rang=E.classement(S).indexOf(T)+1;E.forcer(null);return o}
const moy=L=>L.reduce((a,b)=>a+b,0)/L.length,et=L=>{const m=moy(L);return Math.sqrt(moy(L.map(x=>(x-m)**2))/L.length)};
let nb=0;for(let k=0;k<N;k++)for(let id=0;id<6;id++){for(let c=0;c<4;c++)R[c].push(saison(id,1000+k*101+id*7,c));nb++}
console.log(nb+' saisons (club × graine), rejouées quatre fois, soit '+nb*4+' saisons de ligue\n');
console.log('issue en coupe'.padEnd(20),'argent net des jours de coupe','| dont primes','| caisse fin de saison régulière','| forme des titulaires ensuite','| blessés par match','| points de championnat ensuite','| rang');
CAS.forEach((c,i)=>{const L=R[i],d=k=>{const D=L.map((x,j)=>x[k]-R[0][j][k]);return i?' ('+(moy(D)>=0?'+':'')+moy(D).toFixed(k==='rang'||k==='ptsAv'?2:1)+' ± '+et(D).toFixed(k==='rang'||k==='ptsAv'?2:1)+')':''};
 L.forEach(x=>{x.f=moy(x.forme);x.b=x.bl/x.nf});console.log(c.padEnd(20),moy(L.map(x=>x.net)).toFixed(1)+d('net'),'|',moy(L.map(x=>x.prix)).toFixed(0),'|',moy(L.map(x=>x.or)).toFixed(0)+d('or'),'|',moy(L.map(x=>x.f)).toFixed(1)+d('f'),'|',moy(L.map(x=>x.b)).toFixed(2)+d('b'),'|',moy(L.map(x=>x.ptsAv)).toFixed(2)+d('ptsAv'),'|',moy(L.map(x=>x.rang)).toFixed(2)+d('rang'))});
