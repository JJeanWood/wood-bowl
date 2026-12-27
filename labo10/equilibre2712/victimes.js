// node peuples.js <etape> [N] : ce que vaut le MÊME joueur (mêmes notes) selon son peuple / sa capacité, points de victoire ET casse. Vraie ligue du 21/12.
const fs=require('fs');const etape=process.argv[2],N=+process.argv[3]||40;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync((process.env.RACINE||__dirname+'/../..')+'/'+f,'utf8')).join('\n')+'\nreturn{courant,choisirTitulaires,graine,simMatch,setR:f=>{R=f},migrer,puissance,onzeDe,DONS_K,MARQ_ROLE};')();
const d=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json','utf8'));let S0=d.etat||d;E.courant(S0);
try{E.migrer(S0)}catch(e){}
S0.phase='saison';S0.jour=1;S0.po=null;['hist','marche','gazettes','archives','inter','encheres','cimetiere','calendrier'].forEach(k=>{if(k!=='calendrier')delete S0[k]});
S0.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=85;delete p.frais;delete p.attendMatch;p.conge=0;delete p.rancunes});T.ennemis=[];E.choisirTitulaires(T)});
const js=JSON.stringify(Object.assign({},S0,{teams:S0.teams.map(T=>Object.assign({},T,{gest:undefined}))}));
const H=[1,2,3,4,5],A=[0,1,2,3,4,5]; // hôtes / adversaires : clubs d'amis
const pts=(s,k)=>s[k]>s[1-k]?1:s[k]===s[1-k]?.5:0;

const R_=(p,o)=>Object.assign(p,o);
// victime : le testé (passeur 45/75/90) est visé par un cogneur (ou un elfe noir assassin) d'en face ; combien de fois sort-il ?
function victime(race,sp,att,garde){const r={n:0,b:0,g:0,m:0,abs:0};
 for(const h of H)for(const a of A)if(a!==h)for(let s=0;s<N;s++)for(const dom of[0,1]){const S=JSON.parse(js);E.courant(S);S.teams.forEach(T=>{T.gest={choix:{}}});const T=S.teams[h],O=S.teams[a];
  const tit=E.onzeDe(T).tit,c=tit.filter(p=>p.poste==='Passeur')[0]||tit[tit.length-1];R_(c,{nom:'VICTIME',pv:null,don:null,trait:'aucun',mut:null,espece:null,leg:null,poste:'Passeur',f:45,v:75,t:90,race,sp});
  const ot=E.onzeDe(O).tit,k=ot.filter(p=>p.poste!=='Pilier'&&!p.leg)[0]||ot[0];if(att)R_(k,{poste:'Cogneur',f:85,v:65,t:52,pv:null,don:null,trait:'aucun',mut:null,espece:null,race:att[0],sp:att[1]});
  const gd={};if(garde){const g=tit.filter(p=>p!==c&&!p.leg)[0]||tit.filter(p=>p!==c)[0];R_(g,{poste:'Cogneur',f:82,race:'humain',pv:null});gd[g.id]={k:'garde',id:c.id}}
  const b={consigne:'normal',plan:1,tactique:'equilibre'},mi=Object.assign({},b,{ordres:gd}),eu=Object.assign({},b,{ordres:att?{[k.id]:{k:'cible',id:c.id}}:{}});
  E.setR(E.graine(9+s*13+a*101+h*1009+dom*7));const R=E.simMatch(S,dom?O:T,dom?T:O,dom?[eu,mi]:[mi,eu]);r.n++;
  R.ev.forEach(e=>{if(e.vid!==c.id||!['blesse','grave','mort','armeOk'].includes(e.k))return;const v=e.sev||e.k;if(v==='mort')r.m++;else{v==='grave'?r.g++:r.b++;r.abs+=e.n||0}})}
 const f=x=>(100*x/r.n).toFixed(1).padStart(5);console.log((race+' '+sp+(att?' visé par '+att.join(' '):' non visé')+(garde?' GARDÉ':'')).padEnd(44),'sort',f(r.b+r.g+r.m),'bless',f(r.b),'grav',f(r.g),'morts',f(r.m),'abs',f(r.abs))}
if(etape==='victime'){for(const at of[null,['orque',60],['elfenoir',30],['elfenoir',60],['elfenoir',90]])for(const[ra,sp]of[['humain',60],['elfe',35],['elfe',90],['nain',35],['nain',90],['gobelin',60]])victime(ra,sp,at);
 for(const at of[['orque',60],['elfenoir',60]])victime('humain',60,at,true)}
// ce que coûte l'absence de la star au(x) match(s) suivant(s)
if(etape==='absence'){let av=0,ap=0,n=0;for(const h of A)for(const a of A)if(a!==h)for(let s=0;s<N;s++)for(const dom of[0,1])for(const ab of[0,1]){const S=JSON.parse(js);E.courant(S);S.teams.forEach(T=>{T.gest={choix:{}}});const T=S.teams[h],O=S.teams[a];
  if(ab){const st=E.onzeDe(T).tit.slice().sort((x,y)=>E.puissance(y)-E.puissance(x))[0];st.blesse=3;E.choisirTitulaires(T)}
  const b={consigne:'normal',plan:1,tactique:'equilibre',ordres:{}};E.setR(E.graine(s*13+a*101+h*1009+dom*7));const R=E.simMatch(S,dom?O:T,dom?T:O,[b,b]);const v=pts(R.score,dom);if(ab){ap+=v}else{av+=v;n++}}
 console.log('avec la star',(100*av/n).toFixed(1),'sans',(100*ap/n).toFixed(1),n)}
