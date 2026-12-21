/* 21/12 : les automatismes mesurés sur les VRAIS clubs de la ligue « HEIN?! » (mêmes paires de force proche que mesure_plans.js, domicile/extérieur équilibrés,
   les deux en Équilibré). node labo10/mesure_automatismes.js [N par côté et par paire]
   Le club A a joué X matchs avec chacun de ses coéquipiers (toutes ses paires à X), le club B aucun : points de victoire de A (V=1, N=½). PATCH='AUTO_K.max=.03' pour essayer. */
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),N=+process.argv[2]||20;
const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a));
const log=console.log;console.log=()=>{};console.warn=()=>{};
const x=JSON.parse(fs.readFileSync(LIGUE,'utf8'));const S0=x.etat||x;try{ev('migrer')(S0)}catch(e){}
ev('courant')(S0);S0.teams.forEach(t=>{ev('choisirTitulaires')(t);t.auto={}});
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);
const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const JS=JSON.stringify(S0);const cle=ev('autoCle');
const base=()=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:'equilibre',mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const poser=(T,X)=>{T.auto={};const J=T.joueurs.filter(p=>!p.mort);if(X>0)for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=X};
let seed=1;
function duel(X,n){let pts=0,m=0;for(let pi=0;pi<PAIRES.length;pi++)for(let k=0;k<n;k++)for(const sw of[0,1])for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));
  const TA=S.teams[PAIRES[pi][sw]],TB=S.teams[PAIRES[pi][1-sw]];poser(TA,X);poser(TB,0);
  const r=dom?ev('simMatch')(S,TA,TB,[base(),base()]):ev('simMatch')(S,TB,TA,[base(),base()]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return pts/m}
const out=['Paires : '+PAIRES.map(c=>P[c[0]].nom+'-'+P[c[1]].nom).join(' ; ')+' · '+(N*4*PAIRES.length)+' matchs par ligne'];
(process.env.XS||'0,8,16,24,32,60').split(',').map(Number).forEach(X=>{seed=1;const v=duel(X,N);out.push('toutes les paires à '+X+' matchs ensemble (niveau '+ev('autoNiv')(X).toFixed(2)+', bonus +'+(100*ev('AUTO_K').max*ev('autoNiv')(X)).toFixed(2)+' %) : '+(100*v).toFixed(1)+' points de victoire')});
console.log=log;console.log(out.join('\n'));
