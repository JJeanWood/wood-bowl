/* 21/12 : la maîtrise des plans et le contre, mesurés sur les VRAIS clubs de la ligue « HEIN?! » (mêmes paires que mesure_plans.js, domicile/extérieur équilibrés).
   node labo10/mesure_maitrise.js [N par côté et par paire] [fichier de ligue]
   Pour chaque couple (maîtrise du contreur, maîtrise de la victime) : points de victoire (V=1, N=½) du contreur sur les 10 liens pleins des plans de base.
   Aussi : même plan des deux côtés (aucun contre) selon la maîtrise, pour mesurer l'effet hors contre. PATCH='MAITRISE_K.base=.4' pour essayer des réglages. */
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),N=+process.argv[2]||10;
const LIGUE=process.argv[3]||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a));
const log=console.log;console.log=()=>{};console.warn=()=>{};
const x=JSON.parse(fs.readFileSync(LIGUE,'utf8'));const S0=x.etat||x;try{ev('migrer')(S0)}catch(e){}
ev('courant')(S0);S0.teams.forEach(t=>ev('choisirTitulaires')(t));
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);
const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const JS=JSON.stringify(S0);const fb=ev('forceBat'),p2x=ev('pctVersXp'),K=ev('MAITRISE_K');
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const poser=(T,k,m)=>{T.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};if(m>0)T.strat.xp[k]=p2x(m)};
let seed=1;
function duel(a,b,ma,mb,n){let pts=0,m=0;for(let pi=0;pi<PAIRES.length;pi++)for(let k=0;k<n;k++)for(const sw of[0,1])for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));
  const TA=S.teams[PAIRES[pi][sw]],TB=S.teams[PAIRES[pi][1-sw]];poser(TA,a,ma);poser(TB,b,mb);
  const r=dom?ev('simMatch')(S,TA,TB,[base(a),base(b)]):ev('simMatch')(S,TB,TA,[base(b),base(a)]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return pts/m}
const BASE=['sol','contre','pressing','aerien','mur'],LIENS=[];BASE.forEach(a=>BASE.forEach(b=>{if(fb(a,b)===1)LIENS.push([a,b])}));
const cible={'90/20':62,'50/50':57,'20/90':53,'90/90':58};
const COUPLES=(process.env.COUPLES||'90/20,50/50,20/90,90/90,0/0,100/0,20/20,60/60').split(',');
const out=['Paires : '+PAIRES.map(c=>P[c[0]].nom+'-'+P[c[1]].nom).join(' ; ')+' · '+N+' matchs par côté, par paire et par lien ('+(N*4*PAIRES.length*LIENS.length)+' par couple)'];
if(!process.env.SANSREF){K.on=false;let s=0;LIENS.forEach(([a,b])=>{s+=duel(a,b,0,0,N)});K.on=true;out.push('Référence (sans maîtrise, l\'ancien jeu) : '+Math.round(100*s/LIENS.length))}
COUPLES.forEach(c=>{const[mc,mv]=c.split('/').map(Number);let s=0;LIENS.forEach(([a,b])=>{s+=duel(a,b,mc,mv,N)});const v=100*s/LIENS.length;
  out.push('contreur '+mc+' / victime '+mv+' : '+v.toFixed(1)+(cible[c]?'  (visé ~'+cible[c]+')':'')+'  kContre '+ev('kContre')(mc,mv).toFixed(2))});
if(!process.env.SANSHORS){out.push('Hors contre (même plan des deux côtés, maîtrise A / B) :');['90/20','60/30','50/50'].forEach(c=>{const[ma,mb]=c.split('/').map(Number);let s=0;BASE.forEach(a=>{s+=duel(a,a,ma,mb,N)});out.push('  '+c+' : '+(100*s/BASE.length).toFixed(1))})}
console.log=log;console.log(out.join('\n'));
