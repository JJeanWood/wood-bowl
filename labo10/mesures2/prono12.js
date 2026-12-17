const L={};const E=require('./lib.js')('/home/claude/wt-moteur')(L);
const s=7;E.setR(E.graine(s*101));const S=E.nouvellePartie('Les Gourdins Fous','orque');E.courant(S);
const p=E.pronostic(S,S.choix,200);console.log('Vos chances',(p.v*100).toFixed(0),(p.n*100).toFixed(0),(p.d*100).toFixed(0),'score',p.bp.toFixed(1),p.bc.toFixed(1));
let res=null;L.f=(S2,A,B,o,r)=>{if(A===S.teams[0]||B===S.teams[0])res={r,i:A===S.teams[0]?0:1}};E.jouerJournee(S);
const x=E.expliquerMatch(S,res.r,res.i);console.log('Pourquoi ?',(x.v*100).toFixed(0),(x.n*100).toFixed(0),(x.d*100).toFixed(0),'score réel',res.r.score);
