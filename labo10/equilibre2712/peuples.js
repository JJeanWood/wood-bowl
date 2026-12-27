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
// modif(p,T,O) agit sur le joueur testé ; ord(p,star) -> ordres
function mesure(modif,ord,o2){const r={n:0,v:0,bs:0,gr:0,mo:0,abs:0,star:0,starAbs:0,rge:0,note:0,homme:0};
 for(const h of H)for(const a of A)if(a!==h)for(let s=0;s<N;s++)for(const dom of[0,1]){
  const S=JSON.parse(js);E.courant(S);S.teams.forEach(T=>{T.gest={choix:{}}});const T=S.teams[h],O=S.teams[a];
  const tit=E.onzeDe(T).tit;let c=tit.filter(p=>p.poste==='Cogneur'&&!p.leg)[0]||tit.filter(p=>p.poste!=='Pilier'&&!p.leg)[0]||tit[0];
  c.nom='TESTEUR';c.pv=null;c.don=null;c.trait='aucun';c.mut=null;c.espece=null;c.poste='Cogneur';c.f=82;c.v=66;c.t=52;c.sp=30;c.race='humain';
  const LT=[c];modif&&modif(c,T,LT,tit);
  const star=E.onzeDe(O).tit.slice().sort((x,y)=>E.puissance(y)-E.puissance(x))[0];
  const base={consigne:'normal',plan:1,tactique:'equilibre'};
  const mien=Object.assign({},base,{ordres:ord?ord(LT,star):{}},o2||{}),eux=Object.assign({},base,{ordres:{}});
  E.setR(E.graine(77+s*13+a*101+h*1009+dom*7));
  const R=E.simMatch(S,dom?O:T,dom?T:O,dom?[eux,mien]:[mien,eux]);const k=dom;
  r.n++;r.v+=pts(R.score,k);
  R.ev.forEach(e=>{if(e.c!==k||!e.j)return;if(!['blesse','grave','mort','armeOk'].includes(e.k))return;const sv=e.sev||e.k;
   if(e.j==='TESTEUR'||LT.some(q=>q.nom===e.j)){const n=sv==='mort'?0:(e.n||0);if(sv==='mort')r.mo++;else if(sv==='grave')r.gr++;else r.bs++;r.abs+=n;
    if(e.vid===star.id){r.star++;r.starAbs+=n}}});
  r.rge+=R.ev.filter(e=>e.c===k&&(e.k==='rouge'||e.k==='rouge2')&&LT.some(q=>q.nom===e.j)).length;
  const J=R.joueurs[k].find(x=>x.nom==='TESTEUR');if(J)r.note+=J.note;const top=R.joueurs[0].concat(R.joueurs[1]).sort((x,y)=>y.note-x.note)[0];if(top.nom==='TESTEUR')r.homme++;
 }return r}
let ref=null;
function ligne(nom,r){const f=(x,d=1)=>(100*x/r.n).toFixed(d).padStart(6);if(!ref)ref=r;
 console.log(nom.padEnd(38),'vict',(100*r.v/r.n).toFixed(1),'écart',((r.v/r.n-ref.v/ref.n)*100).toFixed(1).padStart(5),'| /100 m : bless',f(r.bs),'grav',f(r.gr),'morts',f(r.mo,2),'abs',f(r.abs,0),'| star sortie',f(r.star),'| rouges',f(r.rge),'| note',(r.note/r.n).toFixed(2),'homme%',f(r.homme))}
const cible=(L,s)=>{const o={};L.forEach(p=>o[p.id]={k:'cible',id:s.id});return o};
const R_=(race,sp)=>p=>{p.race=race;p.sp=sp};
if(etape==='peuples'){ligne('humain 30',mesure());
 for(const race of['humain','orque','nain','elfe','elfenoir','gobelin'])for(const sp of[35,60,90])ligne(race+' '+sp,mesure(R_(race,sp)))}
if(etape==='cible'){ligne('humain 30 sans ordre',mesure());
 for(const race of['humain','orque','elfenoir','gobelin'])for(const sp of[35,60,90])ligne(race+' '+sp+' vise la star',mesure(R_(race,sp),cible));
 for(const n of[2,3])for(const race of['orque','elfenoir'])for(const sp of[35,60,90])ligne(n+' '+race+' '+sp+' visent la star',mesure((p,T,L,tit)=>{p.race=race;p.sp=sp;tit.filter(q=>q!==p&&q.poste!=='Pilier'&&!q.leg).slice(0,n-1).forEach((q,i)=>{q.race=race;q.sp=sp;q.nom='TEST'+i;q.pv=null;if(race==='orque')q.poste='Cogneur';L.push(q)})},cible))}
if(etape==='dons'){ligne('sans',mesure());
 for(const d of['cogne','cuir','discipline','increvable','intimidant'])ligne('don '+d,mesure(p=>{p.don=d}));
 for(const k of[.92,.88,.85,.8]){E.DONS_K.intim=k;ligne('intimidant '+k,mesure(p=>{p.don='intimidant'}))}E.DONS_K.intim=.96;
 for(const t of['brute','coriace','verre','chanceux','fourbe','fetard','maladroit','chambreur','raleur'])ligne('trait '+t,mesure(p=>{p.trait=t}));
 for(const v of['rempart','terreur','boucher','roc','demolisseur'])ligne('super '+v,mesure(p=>{p.pv=v}))}
