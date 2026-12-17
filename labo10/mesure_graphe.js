// Graphe complet des plans (17/12) : chaque plan contre chaque plan, symétrisé (chaque plan joue des deux côtés, à domicile et à l'extérieur).
// node sim.js [N par côté] [dossier]
const fs=require('fs');const dir=process.argv[3]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,jouerJournee,courant,conseilEntr,choisirTitulaires,graine,simMatch,setR:f=>{R=f},TACTIQUES,SCHEMA_IDS,SCHEMAS,FAMILLE,forceBat,puissance};')();
const N=+process.argv[2]||40;
// les conditions de composition sont levées pour la mesure (sinon un schéma non permis devient Équilibré)
E.SCHEMA_IDS.forEach(k=>{E.SCHEMAS[k].test=()=>true});
const OUT=process.argv[4]||'resultat.json';
const REF=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
const SIG=E.SCHEMA_IDS.filter(k=>E.FAMILLE[k]);
const ALL=REF.concat(SIG);
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
function etat(seed){E.setR(E.graine(seed));const S=E.nouvellePartie('Test',['orque','elfe','nain','humain'][seed%4]);E.courant(S);
  for(let j=0;j<2;j++){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}
  S.teams.forEach(t=>E.choisirTitulaires(t));
  // deux clubs les plus proches en puissance
  const pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+E.puissance(p),0);
  const mixte=t=>{const q=t.joueurs.filter(p=>p.titulaire&&!p.mort).map(p=>p.poste);return q.includes('Cogneur')&&q.includes('Coureur')&&q.includes('Passeur')};
  let best=null;for(let a=0;a<S.teams.length;a++)for(let b=a+1;b<S.teams.length;b++){if(!mixte(S.teams[a])||!mixte(S.teams[b]))continue;const d=Math.abs(pw(S.teams[a])-pw(S.teams[b]));if(!best||d<best[2])best=[a,b,d]}
  return{js:JSON.stringify(S),a:best[0],b:best[1]}}
const ETATS=[21,22,23,24].map(etat);
const pts=sc=>sc[0]>sc[1]?1:sc[0]===sc[1]?.5:0,vic=sc=>sc[0]>sc[1]?1:0;
const M={},W={};let seedc=1;
function duel(x,y){if(M[x+'|'+y]!=null)return;let p=0,w=0,n=0;
  for(const st of ETATS){const S0=JSON.parse(st.js);
    for(let k=0;k<N;k++){for(const sw of [0,1]){const S=JSON.parse(st.js);E.courant(S);E.setR(E.graine(seedc++));
      const o=sw?[base(y),base(x)]:[base(x),base(y)];const r=E.simMatch(S,S.teams[st.a],S.teams[st.b],o);const sc=sw?[r.score[1],r.score[0]]:r.score;p+=pts(sc);w+=vic(sc);n++}}}
  M[x+'|'+y]=p/n;W[x+'|'+y]=w/n;M[y+'|'+x]=1-p/n;W[y+'|'+x]=null}
const t0=Date.now();
for(let i=0;i<ALL.length;i++)for(let j=i;j<ALL.length;j++){if(i===j){M[ALL[i]+'|'+ALL[i]]=.5;continue}duel(ALL[i],ALL[j])}
// victoires pures : recalcul de W[y|x] = 1 - W[x|y] - nuls ; on garde les points (V=1, N=.5) comme mesure principale
const moy=(x,L)=>L.filter(y=>y!==x).reduce((s,y)=>s+M[x+'|'+y],0)/L.filter(y=>y!==x).length;
const out={N,matchsParPaire:N*2*ETATS.length,secondes:Math.round((Date.now()-t0)/1000),ref:{},sig:{},sigVsTout:{},liens:{}};
REF.forEach(x=>{out.ref[x]=+(moy(x,REF)*100).toFixed(1)});
SIG.forEach(x=>{out.sig[x]=+(moy(x,REF)*100).toFixed(1);out.sigVsTout[x]=+(moy(x,ALL)*100).toFixed(1)});
REF.forEach(x=>REF.forEach(y=>{if(x!==y&&E.forceBat(x,y))out.liens[x+'>'+y]=+(M[x+'|'+y]*100).toFixed(1)}));
const neutres=[];REF.forEach((x,i)=>REF.forEach((y,j)=>{if(j>i&&!E.forceBat(x,y)&&!E.forceBat(y,x))neutres.push(+(M[x+'|'+y]*100).toFixed(1))}));out.neutres=neutres;
out.refAll={};REF.forEach(x=>{out.refAll[x]=+(moy(x,ALL)*100).toFixed(1)});
fs.writeFileSync(__dirname+'/'+OUT,JSON.stringify({out,M},null,1));
console.log(JSON.stringify(out,null,1));
