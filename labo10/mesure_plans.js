/* 18/12 (étape 7) : la force des plans et les liens de la roue, mesurés sur les VRAIS clubs de la ligue « HEIN?! » (paires de clubs de force proche).
   node labo10/mesure_plans.js [dossier du moteur] [N par côté et par paire] [fichier de ligue] [sig]
   Sortie : force propre de chaque plan (points V=1, N=½, contre un tirage uniforme des 7 autres plans), points de qui contre sur chaque lien, liens à l'envers.
   « sig » : mesure aussi chaque signature (sa condition est considérée remplie : approximation, voir le compte rendu) contre les 6 plans de base + Chaos + Lecture. */
const fs=require('fs');const dir=process.argv[2]||require('path').join(__dirname,'..'),N=+process.argv[3]||20;
const LIGUE=process.argv[4]||'/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json',AVEC_SIG=process.argv[5]==='sig';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a)); /* essais de réglages : PATCH='TACTIQUES.sol.att=1.03;PLAN_K.murBloc=.15' */
const log=console.log;console.log=()=>{};const warn=console.warn;console.warn=()=>{};
const x=JSON.parse(fs.readFileSync(LIGUE,'utf8'));const S0=x.etat||x;try{ev('migrer')(S0)}catch(e){}
ev('courant')(S0);S0.teams.forEach(t=>ev('choisirTitulaires')(t));
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);
const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const SCH=ev('SCHEMAS');ev('SCHEMA_IDS').forEach(k=>{SCH[k].test=()=>true});
if(process.env.MAIT){const xp=+process.env.MAIT;S0.teams.forEach(t=>{const st=t.strat||(t.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0});ev('SCHEMA_IDS').forEach(k=>{st.xp[k]=xp})})} /* MAIT=6 : signatures « Maîtrisées » pour tous les clubs */
if(process.env.MAITALL){const xp=ev('pctVersXp')(+process.env.MAITALL);S0.teams.forEach(t=>{const st=t.strat||(t.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0});st.xp={};['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'].forEach(k=>{st.xp[k]=xp});st.max={}})} /* 21/12 : même maîtrise (en %) pour tous les plans des deux clubs ; les variantes prennent celle de leur couleur */
const JS=JSON.stringify(S0);const fb=ev('forceBat');
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
let seed=1;
/* chaque club joue chaque plan, à domicile ET à l'extérieur (sinon l'avantage du terrain, ~7 points, fausse tout : c'était le cas de la première analyse) */
function duel(a,b,n){let pts=0,m=0;for(let pi=0;pi<PAIRES.length;pi++)for(let k=0;k<n;k++)for(const sw of[0,1])for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));
  const TA=S.teams[PAIRES[pi][sw]],TB=S.teams[PAIRES[pi][1-sw]];const r=dom?ev('simMatch')(S,TA,TB,[base(a),base(b)]):ev('simMatch')(S,TB,TA,[base(b),base(a)]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return pts/m}
const PL=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
if(process.env.DUEL){const[a,b]=process.env.DUEL.split(',');console.log=log;console.log(a+' contre '+b+' : '+Math.round(100*duel(a,b,N)));process.exit(0)}
const M={};PL.forEach(a=>M[a]={});
if(!process.env.SIGSEUL)for(let i=0;i<PL.length;i++)for(let j=i+1;j<PL.length;j++){const v=duel(PL[i],PL[j],N);M[PL[i]][PL[j]]=v;M[PL[j]][PL[i]]=1-v}
const out=[];const pc=v=>Math.round(v*100);
out.push('Paires de clubs : '+PAIRES.map(c=>P[c[0]].nom+'-'+P[c[1]].nom+' ('+Math.round(c[2]*100)+' %)').join(' ; ')+' · '+N+' matchs par côté et par paire ('+(N*4*PAIRES.length)+' par duel de plans, moitié à domicile)');
if(!process.env.SIGSEUL){out.push('\nForce propre (contre un tirage uniforme des 7 autres plans) :');
const force={};PL.forEach(a=>{force[a]=PL.filter(b=>b!==a).reduce((s,b)=>s+M[a][b],0)/7});out.push(PL.map(a=>a+' '+pc(force[a])).join(' · '));
out.push('\nLiens (points de celui qui contre) :');const L=[],env=[];
PL.forEach(a=>PL.forEach(b=>{const f=fb(a,b);if(f>0){L.push(a+'>'+b+(f<1?' (joker)':'')+' '+pc(M[a][b]));if(M[a][b]<.5)env.push(a+'>'+b)}}));out.push(L.join(' · '));
out.push('Liens à l\'envers : '+(env.join(', ')||'aucun'));
out.push('\nPaires sans lien : '+PL.flatMap((a,i)=>PL.slice(i+1).filter(b=>!fb(a,b)&&!fb(b,a)).map(b=>a+'/'+b+' '+pc(M[a][b]))).join(' · '));
}
if(AVEC_SIG){out.push('\nSignatures (condition supposée remplie) contre les 8 plans, et liens propres :');const sig=ev('SCHEMA_IDS').filter(k=>!PL.includes(k)&&ev('TACTIQUES')[k]&&(!process.env.SIGS||process.env.SIGS.split(',').includes(k)));
  sig.forEach(k=>{let s=0,lp=[],lm=[];PL.forEach(b=>{const v=duel(k,b,Math.max(4,N>>2));s+=v;const f=fb(k,b),g=fb(b,k);if(f>0)lp.push(b+' '+pc(v));if(g>0)lm.push(b+' '+pc(v))});out.push(k+' '+pc(s/PL.length)+'  (bat : '+lp.join(', ')+' ; craint : '+lm.join(', ')+')')})}
console.log=log;console.log(out.join('\n'));
try{if(!process.env.SIGSEUL)fs.writeFileSync('/tmp/mesure_plans.json',JSON.stringify({M}))}catch(e){}
