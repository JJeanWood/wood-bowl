const fs=require('fs');const dir='/home/claude/wood-bowl';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')(),ev=E.ev;E.setExpl(true);const log=console.log;console.log=()=>{};console.warn=()=>{};
const x=JSON.parse(fs.readFileSync('/tmp/ligue2912.json'));const S0=x.etat||x;ev('migrer')(S0);ev('courant')(S0);S0.phase='saison';
S0.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=90});});
const C=S0.teams[0],np=ev('notePoste');
const M=+process.env.M||60,xp=ev('pctVersXp')(M),PL=['equilibre','sol','aerien','pressing','mur','contre','lecture','chaos'];
S0.teams.forEach(T=>{T.strat=T.strat||{xp:{},max:{},carnet:[],vus:[],dec:{}};T.strat.xp={};['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>T.strat.xp[k]=xp);T.strat.max={};T.strat.xpPlan={};if(T.humain)ev('choisirTitulaires')(T)});
const ID=process.env.PLANS.split(','),N=+process.env.N||150,noms=C.joueurs.map(p=>p.nom);
const J=C.joueurs.filter(p=>1);
if(process.env.NOTES)log(J.map(p=>p.nom+' '+p.poste+' '+np(p)).join('\n'));
// équipes candidates : les 14 meilleures sommes de notes + affinité du plan
const COMB=[];(function va(i,L){if(L.length===6){COMB.push(L.slice());return}if(i>=J.length)return;L.push(J[i]);va(i+1,L);L.pop();va(i+1,L)})(0,[]);
const FA=ev('FAMILLE'),EX=ev('EXE_K').cles;
const cand=k=>{const cl=EX[FA[k]||k]||[];const sc=COMB.filter(L=>{const po=new Set(L.map(p=>p.poste));if(po.size<(process.env.LIBRE?2:3))return false;const S_=ev('SCHEMAS')[k];if(S_&&k!=='lecture'){try{if(!S_.test(L,{T:C}))return false}catch(e){return false}}if(k==='lecture'&&L.filter(p=>p.poste==='Passeur').length<2)return false;return true}).map(L=>({L,s:L.reduce((a,p)=>a+np(p)+(p.leg?8:0)+(cl.includes(p.poste)?4:0),0)})).sort((a,b)=>b.s-a.s);return sc.slice(0,+process.env.K||8).map(z=>z.L)};
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const ADV=S0.teams.filter(T=>T.humain&&T.id!==0).map(T=>T.id);
function jouer(k,L,n,g0){S0.teams[0].joueurs.forEach(p=>{p.titulaire=L.includes(p);p.reserve=false});const JS=JSON.stringify(S0);let pts=0,m=0,par={};
 for(let i=0;i<n;i++)for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);const g=ev('graine')(g0+i*31+dom);E.setR(g);const a=ADV[i%ADV.length],pa=PL[Math.floor(i/ADV.length)%PL.length];const A=S.teams[0],B=S.teams[a];const r=dom?ev('simMatch')(S,A,B,[base(k),base(pa)]):ev('simMatch')(S,B,A,[base(pa),base(k)]);const s=dom?r.score:[r.score[1],r.score[0]];const v=s[0]>s[1]?1:s[0]===s[1]?.5:0;pts+=v;m++;(par[pa]=par[pa]||[0,0]);par[pa][0]+=v;par[pa][1]++}
 return{p:pts/m,par}}

const by=n=>n.map(q=>C.joueurs.find(p=>p.nom.startsWith(q)));
const xe=(x.etat||x),orig=JSON.parse(fs.readFileSync('/tmp/ligue2912.json'));const st0=(orig.etat||orig).teams[0].strat;
for(const q of ['equilibre','sol'])log('maitrise',q,ev('maitPct')({strat:st0},q,st0.xp));log('palier lecture',ev('maitPct')({strat:st0},'lecture',st0.xp));
const EQ={A:['Frida','Urzha','Lirian','Rurik','LaJambe','Nakka'],B:['Frida','Urzha','Lirian','Pétard','LaJambe','Nakka'],C:['Frida','Urzha','Lirian','Faëlys','LaJambe','Nakka'],D:['Frida','Urzha','Lirian','Rurik','LaJambe','Mathieu'],F:['Gorbag','Urzha','Lirian','Rurik','LaJambe','Nakka']};
for(const mode of['egal','reel']){if(mode==='reel'){S0.teams[0].strat.xp=st0.xp;S0.teams[0].strat.max=st0.max}
 for(const k of['lecture','contre','mur','equilibre'])for(const e of mode==='egal'?['A','B','C','D','F']:['A','C']){const z=jouer(k,by(EQ[e]),+process.env.N,5e6);log(mode,k,e,(100*z.p).toFixed(1),Object.entries(z.par).map(([q,v])=>q.slice(0,4)+Math.round(100*v[0]/v[1])).join(' '))}}
