/* 21/12 : le RODAGE total (maîtrise du club + exécutants + connaissance des joueurs + automatismes), plafonné (RODAGE_K), sur les vrais clubs de la ligue « HEIN?! »
   (paires de force proche, domicile/extérieur équilibrés). node labo10/mesure_rodage.js [N]
   - équipe NEUVE : maîtrise 0, aucun automatisme, joueurs qui découvrent le plan ;
   - équipe RODÉE : le même effectif, plan le mieux servi par ses joueurs, maîtrise 100, toutes les paires à 40 matchs ensemble, joueurs qui le connaissent par cœur.
   Points de victoire de A (neuve puis rodée) contre B (neutre : Équilibré, maîtrise 50, automatismes moyens), sans contre puis quand A contre B.
   Et la RECRUE : dans l'équipe rodée, un titulaire remplacé par une recrue de +5 de note (aucun rodage avec le club). */
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),N=+process.argv[2]||40;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a));
const log=console.log;console.log=()=>{};console.warn=()=>{};
const S0=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json','utf8')).etat;try{ev('migrer')(S0)}catch(e){}ev('courant')(S0);S0.teams.forEach(t=>{ev('choisirTitulaires')(t)});
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);const P=S0.teams.map((t,i)=>({i,nom:t.court,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const p2x=ev('pctVersXp'),cle=ev('autoCle'),exe=ev('executants'),onze=ev('onzeDe');const BASE=['sol','contre','pressing','aerien','mur'];
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
function regler(T,etat,plan){T.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};T.auto={};const J=T.joueurs.filter(p=>!p.mort);J.forEach(p=>{delete p.pm});
  if(etat==='neutre'){['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{T.strat.xp[k]=p2x(50)});for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=12}
  if(etat==='rodee'){T.strat.xp[plan]=36;for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=40;J.forEach(p=>{p.pm={[plan]:30}})}}
let seed=1;
function jouer(JS,ia,ib,tA,tB,etat,plan,recrue,n){let pts=0,m=0;seed=1;for(let k=0;k<n;k++)for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));const TA=S.teams[ia],TB=S.teams[ib];
  regler(TA,etat,plan);regler(TB,'neutre');if(recrue){const tit=onze(TA).tit.filter(p=>!p.temp);const v=tit[recrue.i%tit.length];const q=JSON.parse(JSON.stringify(v));q.id=99000+recrue.i;delete q.pm;['f','v','t'].forEach(s=>{q[s]+=recrue.d});
    TA.joueurs[TA.joueurs.indexOf(v)]=q;Object.keys(TA.auto).forEach(c=>{if(c.split('-').includes(String(v.id)))delete TA.auto[c]})}
  const r=dom?ev('simMatch')(S,TA,TB,[base(tA),base(tB)]):ev('simMatch')(S,TB,TA,[base(tB),base(tA)]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return 100*pts/m}
const JS=JSON.stringify(S0);const L={sans:[0,0],contre:[0,0],rec:[0,0,0],n:0};const out=[];
PAIRES.forEach(([a,b])=>[[a,b],[b,a]].forEach(([ia,ib])=>{const T=S0.teams[ia],U=S0.teams[ib];const X=BASE.map(k=>({k,s:exe(T,k,onze(T).tit,onze(U).tit).s})).sort((u,v)=>v.s-u.s)[0].k;const vic=ev('TACTIQUES')[X].bat;
  const n0=jouer(JS,ia,ib,X,'equilibre','neuve',X,null,N),r0=jouer(JS,ia,ib,X,'equilibre','rodee',X,null,N),n1=jouer(JS,ia,ib,X,vic,'neuve',X,null,N),r1=jouer(JS,ia,ib,X,vic,'rodee',X,null,N);
  let rc=0;for(let i=0;i<3;i++)rc+=jouer(JS,ia,ib,X,'equilibre','rodee',X,{i,d:5},Math.max(4,N>>1))/3;const rb=jouer(JS,ia,ib,X,'equilibre','rodee',X,null,Math.max(4,N>>1));
  L.sans[0]+=n0;L.sans[1]+=r0;L.contre[0]+=n1;L.contre[1]+=r1;L.rec[0]+=rb;L.rec[1]+=rc;L.n++;
  out.push(T.court+' ('+X+') : neuve '+n0.toFixed(1)+' → rodée '+r0.toFixed(1)+' ; en contrant : '+n1.toFixed(1)+' → '+r1.toFixed(1)+' ; recrue +5 : '+rb.toFixed(1)+' → '+rc.toFixed(1))}));
const m=x=>(x/L.n).toFixed(1);out.push('MOYENNE : sans contre, neuve '+m(L.sans[0])+' → rodée '+m(L.sans[1])+' (+'+m(L.sans[1]-L.sans[0])+') ; en contrant, '+m(L.contre[0])+' → '+m(L.contre[1])+' (+'+m(L.contre[1]-L.contre[0])+') ; recrue de +5 dans l\'équipe rodée : '+m(L.rec[0])+' → '+m(L.rec[1])+' ('+(L.rec[1]>=L.rec[0]?'+':'')+m(L.rec[1]-L.rec[0])+') · RODAGE_K '+JSON.stringify(ev('RODAGE_K')));
console.log=log;console.log(out.join('\n'));
if(process.env.RECRUE_NEUVE){let a=0,b=0,n=0;PAIRES.forEach(([x,y])=>[[x,y],[y,x]].forEach(([ia,ib])=>{const T=S0.teams[ia],U=S0.teams[ib];const X=BASE.map(k=>({k,s:exe(T,k,onze(T).tit,onze(U).tit).s})).sort((u,v)=>v.s-u.s)[0].k;
  a+=jouer(JS,ia,ib,X,'equilibre','neuve',X,null,N);let r=0;for(let i=0;i<3;i++)r+=jouer(JS,ia,ib,X,'equilibre','neuve',X,{i,d:5},N)/3;b+=r;n++}));console.log('Recrue +5 dans une équipe NEUVE (aucun rodage) : '+(a/n).toFixed(1)+' → '+(b/n).toFixed(1))}
