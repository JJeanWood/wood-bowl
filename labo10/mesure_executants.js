/* 21/12 : les exécutants du plan (EXE_K), mesurés sur les vrais clubs de la ligue « HEIN?! » (paires de force proche, domicile/extérieur équilibrés, maîtrise 70 partout).
   node labo10/mesure_executants.js [N] : pour chaque club, son plan de base le mieux servi par ses joueurs (s le plus haut) et le plus mal servi (s le plus bas),
   joués contre l'Équilibré (ou, avec VICTIME=1, contre le plan qu'ils contrent) ; points de victoire avec et sans les exécutants. */
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),N=+process.argv[2]||40;
const LIGUE='/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
const log=console.log;console.log=()=>{};console.warn=()=>{};
const S0=JSON.parse(fs.readFileSync(LIGUE,'utf8')).etat;try{ev('migrer')(S0)}catch(e){}ev('courant')(S0);S0.teams.forEach(t=>ev('choisirTitulaires')(t));
const xp=ev('pctVersXp')(70);S0.teams.forEach(t=>{t.strat=t.strat||{carnet:[],vus:[],dec:{},silence:0};t.strat.xp={};['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'].forEach(k=>{t.strat.xp[k]=xp});t.auto={}});
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const JS=JSON.stringify(S0),K=ev('EXE_K'),exe=ev('executants'),onze=ev('onzeDe');
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const BASE=['sol','contre','pressing','aerien','mur'];
const VB=t=>process.env.VICTIME?ev('TACTIQUES')[t].bat:'equilibre'; /* VICTIME=1 : B joue le plan que A contre (le cercle) */
function jouer(ia,ib,t,n){let pts=0,m=0,seed=1;for(let k=0;k<n;k++)for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));const TA=S.teams[ia],TB=S.teams[ib];
  const r=dom?ev('simMatch')(S,TA,TB,[base(t),base(VB(t))]):ev('simMatch')(S,TB,TA,[base(VB(t)),base(t)]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return pts/m}
const out=[],tot={on:0,off:0,n:0};
PAIRES.forEach(([a,b])=>[[a,b],[b,a]].forEach(([ia,ib])=>{const T=S0.teams[ia],U=S0.teams[ib],tA=onze(T).tit,tB=onze(U).tit;
  const L=BASE.map(k=>({k,e:exe(T,k,tA,tB)})).filter(x=>x.e.n>0||x.k==='pressing').sort((u,v)=>v.e.s-u.e.s);const bo=L[0],wo=L[L.length-1];
  K.on=true;const b1=jouer(ia,ib,bo.k,N),w1=jouer(ia,ib,wo.k,N);K.on=false;const b0=jouer(ia,ib,bo.k,N),w0=jouer(ia,ib,wo.k,N);K.on=true;
  const d=(b1-w1)-(b0-w0);tot.on+=b1-w1;tot.off+=b0-w0;tot.n++;
  out.push(T.court+' vs '+U.court+' : mieux servi '+bo.k+' (s '+bo.e.s+', ×'+bo.e.f.toFixed(2)+') '+(100*b0).toFixed(0)+'→'+(100*b1).toFixed(0)+' ; plus mal servi '+wo.k+' (s '+wo.e.s+', ×'+wo.e.f.toFixed(2)+') '+(100*w0).toFixed(0)+'→'+(100*w1).toFixed(0)+' ; écart dû aux exécutants '+(100*d).toFixed(1))}));
out.push('MOYENNE (points de victoire) : écart « plan adapté − plan mal adapté » sans exécutants '+(100*tot.off/tot.n).toFixed(1)+', avec '+(100*tot.on/tot.n).toFixed(1)+' → '+(100*(tot.on-tot.off)/tot.n).toFixed(1)+' points dus aux exécutants ('+(N*2)+' matchs par case)');
console.log=log;console.log(out.join('\n'));
