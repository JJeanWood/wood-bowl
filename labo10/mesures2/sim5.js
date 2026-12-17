globalThis.__MK=JSON.parse(process.env.MK||'{}');
// Poids des plans (adversaire qui joue X) et des consignes, entre équipes proches ; hasard entre équipes inégales.
const L={};const E=require('/home/claude/mesures/m2/lib.js')(process.env.WB)(L);
const PL=['equilibre','sol','contre','pressing','aerien','mur'];const CONS=['prudent','normal','brutal'];
const K=+process.argv[2]||30;
function etat(seed,jours){E.setR(E.graine(seed));const S=E.nouvellePartie('Test',['orque','elfe','nain','gobelin','humain'][seed%5]);E.courant(S);
 for(let j=0;j<jours;j++){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
 S.teams.forEach(t=>{t.joueurs.forEach(p=>{p.forme=85});E.choisirTitulaires(t)});return JSON.stringify(S)}
function jouer(js,ia,ib,oa,ob,seed){const S=JSON.parse(js);E.courant(S);E.setR(E.graine(seed));const r=E.simMatch(S,S.teams[ia],S.teams[ib],[oa,ob]);
 let bl=[0,0],cj=[0,0];(r.ev||[]).forEach(e=>{if(['blesse','grave','mort'].includes(e.k)){bl[1-e.c]++}if(e.k==='jaune'||e.k.startsWith('rouge'))cj[e.c]+=e.k==='jaune'?1:2});return{sc:r.score,bl,cj}}
const base=t=>({consigne:'normal',pot:false,marque:null,plan:1,tactique:t,mt:null,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const W=s=>s[0]>s[1]?1:s[0]==s[1]?.5:0;
const str=(S,i)=>{const t=S.teams[i].joueurs.filter(p=>p.titulaire&&!p.mort);return t.reduce((s,p)=>s+p.f+p.v+p.t,0)/t.length};
let ecarts=[],gainContre=[],consR={},close=0,mat={};PL.forEach(a=>{mat[a]={};PL.forEach(b=>mat[a][b]=[])});
let bins={};function jouer2(js,ia,ib,seed){const S=JSON.parse(js);E.courant(S);E.setR(E.graine(seed));return E.simMatch(S,S.teams[ia],S.teams[ib],[base('equilibre'),base('equilibre')])}
for(const seed of [21,22,23,24,25,26,27,28]){const js=etat(seed,2);const S=JSON.parse(js);const n=S.teams.length;
 for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const d=str(S,a)-str(S,b);
  for(let k=0;k<10;k++){const sw=k%2;const r=jouer2(js,sw?b:a,sw?a:b,seed*100+k);const q=Math.sqrt(r.rapport[0]/r.rapport[1]);const fort=q>=1?0:1,qq=q>=1?q:1/q;const bin=qq<1.1?'<1.10':qq<1.2?'1.10-1.20':qq<1.35?'1.20-1.35':'>1.35';const B=bins[bin]=bins[bin]||{n:0,v:0,d:0};B.n++;if(r.score[fort]>r.score[1-fort])B.v++;else if(r.score[fort]<r.score[1-fort])B.d++}
  {const r=jouer2(js,a,b,seed*7);const q=Math.sqrt(r.rapport[0]/r.rapport[1])/1.05;if(Math.abs(q-1)>.06||close>=14)continue}close++;
  for(const pb of PL){const sc={};for(const pa of PL){let w=0;for(let k=0;k<K;k++)w+=k%2?1-W(jouer(js,b,a,base(pb),base(pa),k*977+seed).sc):W(jouer(js,a,b,base(pa),base(pb),k*977+seed).sc);sc[pa]=w/K;mat[pa][pb].push(w/K)}
   const v=Object.values(sc);ecarts.push(Math.max(...v)-Math.min(...v));
   if(pb!=='equilibre'){const c=PL.find(x=>({sol:'contre',aerien:'mur',pressing:'aerien',mur:'sol',contre:'pressing'})[x]===pb);gainContre.push(sc[c]-sc.equilibre)}}
  for(const c of CONS){const r0=consR[c]=consR[c]||{w:0,n:0,blM:0,blA:0,cj:0};for(let k=0;k<K*2;k++){const o=base('equilibre');o.consigne=c;const sw=k%2;const r=sw?jouer(js,b,a,base('equilibre'),o,k*331+seed):jouer(js,a,b,o,base('equilibre'),k*331+seed);const I=sw?1:0;r0.w+=sw?1-W(r.sc):W(r.sc);r0.n++;r0.blM+=r.bl[I];r0.blA+=r.bl[1-I];r0.cj+=r.cj[I]}}
 }}
const av=a=>a.reduce((s,x)=>s+x,0)/a.length;
console.log('paires proches',close,'| écart meilleur/pire plan (adversaire fixé):',av(ecarts).toFixed(3),'| gain du bon contre vs Équilibré:',av(gainContre).toFixed(3));
console.log('matrice (ligne=mon plan, colonne=plan adverse) :');console.log('          '+PL.map(p=>p.slice(0,7).padStart(8)).join(''));
PL.forEach(a=>console.log(a.padEnd(10)+PL.map(b=>av(mat[a][b]).toFixed(2).padStart(8)).join('')+'   moy '+av(PL.map(b=>av(mat[a][b]))).toFixed(3)));
Object.entries(consR).forEach(([c,r])=>console.log('consigne',c.padEnd(8),'score',(r.w/r.n).toFixed(3),'blessés subis',(r.blM/r.n).toFixed(2),'infligés',(r.blA/r.n).toFixed(2),'cartons(pts)',(r.cj/r.n).toFixed(2)));
Object.keys(bins).sort().forEach(k=>{const B=bins[k];console.log('force',k.padEnd(10),'n',B.n,'le fort gagne',(B.v/B.n).toFixed(3),'perd',(B.d/B.n).toFixed(3))});
