const E=require('./lib.js')(process.env.WB,'optsIA')({});
const R=['humain','orque','elfe','nain','gobelin','elfenoir'];let low=[];
for(let s=1;s<=60;s++){E.setR(E.graine(s*101));const S=E.nouvellePartie('Les Gourdins Fous',R[s%6]);E.courant(S);
const p=E.pronostic(S,S.choix,60);if(p.bp+p.bc<1.2){const pm=E.prochainMatch(S,S.teams[0]);low.push([s,R[s%6],p.bp,p.bc,p.n,pm.adv.nom,E.optsIA(S,pm.adv.id,0).tactique])}}
console.log(low.length);low.forEach(x=>console.log(JSON.stringify(x)));
