const fs=require('fs');const dir='/home/claude/wood-bowl';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},x:v=>{EXPL_OFF=v}};')(),ev=E.ev;E.x(true);const log=console.log;console.log=()=>{};console.warn=()=>{};
const x=JSON.parse(fs.readFileSync('/tmp/ligue2912.json'));const S0=x.etat||x;E.setR(ev('graine')(3));ev('migrer')(S0);ev('courant')(S0);S0.phase='saison';
const M=60,xp=ev('pctVersXp')(M),np=ev('notePoste'),PL=['equilibre','sol','aerien','pressing','mur','contre','lecture','chaos'],NIV=+process.env.NIV||82;
S0.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=90});T.auto={};T.strat=T.strat||{carnet:[],vus:[],dec:{}};T.strat.xp={};PL.slice(0,6).forEach(k=>T.strat.xp[k]=xp);T.strat.max={};T.strat.xpPlan={};if(T.humain)ev('choisirTitulaires')(T)});
['gazettes','hist','marche','almanachs','archives','cimetiere'].forEach(k=>{if(Array.isArray(S0[k]))S0[k]=[]});
const RA=['humain','orque','nain','elfe','elfenoir','gobelin'],PO=['Cogneur','Coureur','Passeur','Pilier'];
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const ADV=S0.teams.filter(T=>T.humain&&T.id!==0).map(T=>T.id),AJ={};ADV.forEach(a=>AJ[a]=JSON.stringify(S0.teams[a]));
const C0=JSON.stringify({...S0.teams[0],joueurs:[],brassard:null,brasChoisi:null});const S=S0;let g;
const TPL={};S0.teams.forEach(T=>T.joueurs.forEach(p=>{if(!p.leg)(TPL[p.poste]=TPL[p.poste]||[]).push({f:p.f,v:p.v,t:p.t,n:np(p)})}));
PO.forEach(k=>{TPL[k]=TPL[k].sort((a,b)=>b.n-a.n).slice(0,Math.ceil(TPL[k].length*.6))});
const neuf=(po,ra)=>{const r=po==='Pilier'?RA[Math.floor(g()*6)]:ra||RA[Math.floor(g()*6)];const p=ev('nouveauJoueur')(S,r,14,{poste:po});p.forme=90;p.trait='aucun';p.don=null;p.pv=null;p.leg=null;p.sp=40;p.age=26;p.blesse=0;{const q=TPL[po][Math.floor(g()*TPL[po].length)];p.f=q.f;p.v=q.v;p.t=q.t}ev('calerNote')(p,NIV);return p};
// comp=[c,r,p,pil] ; race={Cogneur:[..],...} facultatif
function equipe(comp,race){const J=[];comp.forEach((n,i)=>{for(let k=0;k<n;k++){const p=neuf(PO[i],race&&race[PO[i]]&&race[PO[i]][k%race[PO[i]].length]);p.titulaire=true;J.push(p)}});['Cogneur','Coureur','Passeur','Cogneur'].forEach(po=>{const p=neuf(po);p.titulaire=false;J.push(p)});return J}
function mesure(comp,plan,n,g0,race,cons,pa0){let v=0,bp=0,bc=0,sv=0,sor=0,m=0,par={};for(let i=0;i<n;i++){g=ev('graine')(g0+i*37);E.setR(g);const T=JSON.parse(C0);T.joueurs=equipe(comp,race);S.teams[0]=T;const a=ADV[i%ADV.length];S.teams[a]=JSON.parse(AJ[a]);const pa=pa0||PL[Math.floor(i/5)%8],dom=Math.floor(i/40)%2;const o=base(plan);if(cons)o.consigne=cons;
 const A=T,B=S.teams[a];const r=dom?ev('simMatch')(S,A,B,[o,base(pa)]):ev('simMatch')(S,B,A,[base(pa),o]);const s=dom?r.score:[r.score[1],r.score[0]];const w=s[0]>s[1]?1:s[0]===s[1]?.5:0;v+=w;bp+=s[0];bc+=s[1];m++;S.teams[a]=JSON.parse(AJ[a]);
 sor+=T.joueurs.filter(p=>p.blesse>0||p.mort).length;(par[pa]=par[pa]||[0,0])[0]+=w;par[pa][1]++}
 return{v:100*v/m,bp:bp/m,bc:bc/m,sor:sor/m,par}}
module.exports={setR:E.setR,mesure,log,ev,PL,PO,RA,S0,np,base,AJ,ADV};
if(require.main===module){const C=[];for(let c=0;c<=6;c++)for(let r=0;r<=6;r++)for(let p=0;p<=6;p++){const q=6-c-r-p;if(q>=0&&q<=2)C.push([c,r,p,q])}
 const [i0,mod]=(process.argv[2]||'0/1').split('/').map(Number),N=+process.argv[3]||160;
 C.forEach((c,i)=>{if(i%mod!==i0)return;PL.forEach(k=>{if(k==='lecture'&&c[2]<2)return;const z=mesure(c,k,N,1e5,null);log(c.join(''),k,z.v.toFixed(1),z.bp.toFixed(2),z.bc.toFixed(2),z.sor.toFixed(2))})})}
