/* 18/12 (MAJ inter saison 1-2, étape 8) : les consignes sans cycle. node labo10/mesure_consignes.js [N=72, multiple de 18 : chaque club reçoit autant qu'il se déplace] [dossier]
   Des clubs de la vraie ligue et des clubs de test s'affrontent ; le club A joue avec la consigne X, son adversaire avec Y (les trois, à parts égales).
   - points de A (victoire 1, nul 0,5) pour chaque X contre chaque Y : la matrice montre s'il reste un pierre-feuille-ciseaux ;
   - X contre un tirage uniforme : chaque consigne doit être autour de 50 % ;
   - l'identité de chaque consigne : blessés infligés / subis, cartons, buts pour / contre, forme perdue. */
const fs=require('fs');const N=+process.argv[2]||40,dir=process.argv[3]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,courant,choisirTitulaires,graine,simMatch,setR:f=>{R=f},CONS_K};')();if(process.env.CK)Object.assign(E.CONS_K,JSON.parse(process.env.CK));
const C=['prudent','normal','brutal'];const o=c=>({consigne:c,plan:1,tactique:'equilibre',ordres:{}});
const etats=[];
{const x=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json','utf8'));const S=x.etat;E.courant(S);S.teams.forEach(T=>{E.choisirTitulaires(T);T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=85})});etats.push(JSON.stringify(S))}
for(const sd of [3,4,5]){E.setR(E.graine(sd));const S=E.nouvellePartie('Test',['orque','nain','humain','elfe'][sd%4]);E.courant(S);S.teams.forEach(T=>{E.choisirTitulaires(T);T.joueurs.forEach(p=>p.forme=85)});etats.push(JSON.stringify(S))}
const M={},I={};C.forEach(x=>{M[x]={};C.forEach(y=>M[x][y]={p:0,n:0});I[x]={bi:0,bs:0,cart:0,bp:0,bc:0,n:0}});
let s0=0;
etats.forEach((js,ei)=>{const S0=JSON.parse(js);const nT=S0.teams.length;
  for(let a=0;a<nT;a++)for(let b=0;b<nT;b++){if(a===b)continue;for(let s=0;s<N;s++){s0++;const X=C[s%3],Y=C[Math.floor(s/3)%3],dom=Math.floor(s/9)%2; /* A reçoit une fois sur deux */
    const S=JSON.parse(js);E.courant(S);E.setR(E.graine(5000+s0*13));const r0=E.simMatch(S,dom?S.teams[a]:S.teams[b],dom?S.teams[b]:S.teams[a],dom?[o(X),o(Y)]:[o(Y),o(X)]);
    const r=dom?r0:{score:[r0.score[1],r0.score[0]],ev:r0.ev.map(e=>Object.assign({},e,{c:1-e.c}))};
    const pts=r.score[0]>r.score[1]?1:r.score[0]===r.score[1]?.5:0;M[X][Y].p+=pts;M[X][Y].n++;
    const sort=(c)=>r.ev.filter(e=>e.c===c&&['blesse','grave','mort'].includes(e.k)).length,cart=c=>r.ev.filter(e=>e.c===c&&['jaune','rouge','rouge2'].includes(e.k)).length;
    const i=I[X];i.bi+=sort(0);i.bs+=sort(1);i.cart+=cart(0);i.bp+=r.score[0];i.bc+=r.score[1];i.n++}}});
const f=x=>(100*x).toFixed(1);
console.log('Matrice : points de la consigne en ligne contre la consigne en colonne (%)');console.log('            '+C.map(c=>c.padStart(9)).join(''));
C.forEach(x=>console.log(x.padEnd(12)+C.map(y=>f(M[x][y].p/M[x][y].n).padStart(9)).join('')));
console.log('\nContre un tirage uniforme des trois consignes :');C.forEach(x=>{const t=C.reduce((s,y)=>s+M[x][y].p,0),n=C.reduce((s,y)=>s+M[x][y].n,0);console.log('  '+x.padEnd(9)+f(t/n)+' %  ('+n+' matchs)')});
console.log('\nIdentités (par match) :');C.forEach(x=>{const i=I[x],n=i.n||1;console.log('  '+x.padEnd(9)+'blessés infligés '+(i.bi/n).toFixed(2)+' · subis '+(i.bs/n).toFixed(2)+' · cartons '+(i.cart/n).toFixed(2)+' · buts pour '+(i.bp/n).toFixed(2)+' · contre '+(i.bc/n).toFixed(2))});
