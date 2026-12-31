// 31/12 : que vaut « six titulaires, six peuples » ? Équipes 2-2-2 et 2-2-1 + pilier, joueurs à 82, profils réels ; adversaires : équipes mélangées au hasard, clan (4), sang pur.
// node six_peuples.js N [solo]
const d=require('./d.js'),ev=d.ev,N=+process.argv[2]||2000,S=d.S0;S.multi=process.argv[3]==='solo'?0:S.multi;ev('courant')(S);
const src=JSON.stringify({...S.teams[0],joueurs:[],brassard:null,brasChoisi:null}),TPL={};S.teams.forEach(T=>T.joueurs.forEach(p=>{if(!p.leg)(TPL[p.poste]=TPL[p.poste]||[]).push({f:p.f,v:p.v,t:p.t,n:d.np(p)})}));d.PO.forEach(k=>TPL[k]=TPL[k].sort((a,b)=>b.n-a.n).slice(0,Math.ceil(TPL[k].length*.6)));
const E=ev('ETATS').find(e=>e.id==='sixpeuples');let g;const mel=L=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(g()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const COMP=[['Cogneur','Cogneur','Coureur','Coureur','Passeur','Passeur'],['Cogneur','Cogneur','Coureur','Coureur','Passeur','Pilier']];
function eq(id,races,po){const T=JSON.parse(src);T.id=id;T.humain=true;const nv=(r,k)=>{const p=ev('nouveauJoueur')(S,r,14,{poste:k}),q=TPL[k][Math.floor(g()*TPL[k].length)];p.f=q.f;p.v=q.v;p.t=q.t;ev('calerNote')(p,82);Object.assign(p,{forme:88,trait:'aucun',don:null,pv:null,leg:null,sp:40,age:26,blesse:0,suspendu:0});if(p.h)p.h.k=57;return p};
 T.joueurs=po.map((k,i)=>{const p=nv(races[i],k);p.titulaire=true;return p}).concat(['Cogneur','Coureur','Passeur'].map(k=>nv(d.RA[Math.floor(g()*6)],k)));return T}
const RACES={six:()=>mel(d.RA),melange:()=>{let L;do{L=[0,1,2,3,4,5].map(()=>d.RA[Math.floor(g()*6)])}while(new Set(L).size<3||new Set(L).size>5||d.RA.some(r=>L.filter(x=>x===r).length>=4));return L},clan:()=>{const [a,b,c]=mel(d.RA);return mel([a,a,a,a,b,c])},pur:()=>{const a=mel(d.RA)[0];return Array(6).fill(a)}};
const PL=['equilibre','sol','aerien','pressing','mur','contre'];
function serie(A,B,c,b){E.att=b[0];E.def=b[1];let v=0;for(let i=0;i<N;i++){g=ev('graine')(i*7919+11);d.setR(g);const x=eq(0,RACES[A](),COMP[c]),y=eq(1,RACES[B](),COMP[c]);S.teams[0]=x;S.teams[1]=y;const o=()=>d.base(PL[Math.floor(g()*6)]),h=i%2,r=ev('simMatch')(S,h?x:y,h?y:x,[o(),o()]),s=h?r.score:[r.score[1],r.score[0]];v+=s[0]>s[1]?1:s[0]===s[1]?.5:0}return(100*v/N).toFixed(1)}
for(const c of [0,1])for(const [n,b] of [['comme Bric et broc 5/3',[1.05,1.03]],['6/5',[1.06,1.05]],['6/3',[1.06,1.03]]])d.log(c?'2-2-1+pilier':'2-2-2',n,['melange','clan','pur'].map(B=>B+' '+serie('six',B,c,b)).join(' | '));
d.log('repère : mélangé contre clan',serie('melange','clan',0,[1.05,1.03]),'· pur',serie('melange','pur',0,[1.05,1.03]));
