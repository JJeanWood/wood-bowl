const d=require('./d.js'),ev=d.ev,log=d.log,fs=require('fs'),S0=d.S0,adv=d.ADV,AJ=d.AJ,W=process.argv[2],N=+process.argv[3]||1600;
const x=JSON.parse(fs.readFileSync('/tmp/ligue2912.json')),J=(x.etat||x).teams[0];const g0=ev('graine')(1);d.setR(g0);
const T0=JSON.parse(JSON.stringify(J));T0.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=88;p.titulaire=false});
const M=(pct)=>{const xp=ev('pctVersXp')(pct),o={};d.PL.slice(0,6).forEach(k=>o[k]=xp);return o};
function run(noms,rec,plan,o={},n=N){let v=0,sj=0;for(let i=0;i<n;i++){const g=ev('graine')(9e6+i*37);d.setR(g);const T=JSON.parse(JSON.stringify(T0));T.auto={};T.strat.xp=o.reel?J.strat.xp:M(o.m||60);T.strat.max={};T.strat.xpPlan={};T.strat.varLib=Object.keys(ev('SCHEMAS'));
 rec.forEach(([po,niv],k)=>{const p=ev('nouveauJoueur')(S0,['humain','gobelin','orque'][k%3],14,{poste:po});if(po==='Pilier'){p.f=95;p.v=62;p.t=52}else{p.f=94;p.v=70;p.t=64}p.don=null;p.pv=null;p.trait='aucun';p.sp=40;p.age=26;p.forme=88;p.blesse=0;p.jc=o.anc||0;ev('calerNote')(p,niv);p.titulaire=true;T.joueurs.push(p)});
 T.joueurs.forEach(p=>{if(noms.some(q=>p.nom.startsWith(q)))p.titulaire=true;if(p.nom==='LaJambe'){p.serein=o.vise?0:6}if(o.anc)p.jc=(p.jc||0)+o.anc});
 T.joueurs=T.joueurs.filter(p=>p.titulaire).concat(T.joueurs.filter(p=>!p.titulaire).sort((a,b)=>d.np(b)-d.np(a)).slice(0,4));
 const c=T.joueurs.find(p=>p.nom.startsWith(o.cap||'Frida'));T.brassard=c?c.id:null;T.brasChoisi=true;
 S0.teams[0]=T;const a=adv[i%5],B=S0.teams[a]=JSON.parse(AJ[a]);const pa=o.pa||d.PL[Math.floor(i/5)%8],dom=Math.floor(i/40)%2,oa=d.base(pa),J1=T.joueurs.find(p=>p.nom==='LaJambe');
 if(o.vise)ev('onzeDe')(B).tit.filter(p=>p.poste==='Cogneur'||p.race==='elfenoir').slice(0,o.vise).forEach(p=>{oa.ordres[p.id]={k:'cible',id:J1.id}});
 const r=dom?ev('simMatch')(S0,T,B,[d.base(plan),oa]):ev('simMatch')(S0,B,T,[oa,d.base(plan)]);const s=dom?r.score:[r.score[1],r.score[0]];v+=s[0]>s[1]?1:s[0]===s[1]?.5:0}return(100*v/n).toFixed(1)}
const P=['Pilier',+process.env.NP||80],C=['Cogneur',+process.env.NC||80];
const E={'0 actuelle 1-2-3':[['Frida','Urzha','Lirian','Rurik','LaJambe','Nakka'],[]],
'1 1-2-2+pil':[['Frida','Urzha','Nakka','LaJambe','Rurik'],[P]],
'2 2-2-1+pil':[['Frida','Urzha','Nakka','LaJambe'],[C,P]],
'2b 2-2-1+pil Gorbag':[['Frida','Gorbag','Urzha','Nakka','LaJambe'],[P]],
'3 1-3-1+pil':[['Frida','Urzha','Nakka','Mathieu','LaJambe'],[P]],
'4 3-1-1+pil':[['Frida','Urzha','LaJambe'],[C,C,P]],
'5 3-2-1':[['Frida','Urzha','Nakka','LaJambe'],[C,C]],
'6 2-2-2':[['Frida','Urzha','Nakka','LaJambe','Rurik'],[C]],
'7 2-1-2+pil':[['Frida','Urzha','LaJambe','Rurik'],[C,P]]};
module.exports={run,E,P,C};
if(require.main===module){const K=Object.keys(E),PL=['mur','contre','lecture','pressing','capitaine','banc','equilibre','sol','orchestre','aerien'];K.forEach((k,i)=>{if(i%2!==+W)return;log(k.padEnd(22),PL.map(p=>p==='lecture'&&E[k][0].filter(n=>/LaJ|Rur|Lir/.test(n)).length<2?'lecture  - ':p+' '+run(E[k][0],E[k][1],p)).join(' '))})}
