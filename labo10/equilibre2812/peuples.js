// 28/12 : les six peuples en mini-saisons de 10 journées, blessés absents, morts remplacés. node peuples.js [N saisons] ['{"EQ_K":{...}}'] ; spécialités 10, 40 et 70 mélangées.
const fs=require('fs');const N=+process.argv[2]||60,RC=process.env.RACINE||__dirname+'/../..',GR=+process.env.GR||0;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const X=new Function(src+'\nreturn{ev:s=>eval(s),setR:f=>{R=f},x:v=>{EXPL_OFF=v}};')(),ev=X.ev;X.x(true);console.warn=()=>{};
const M=JSON.parse(process.argv[3]||'{}');Object.keys(M).forEach(k=>Object.assign(ev(k),M[k]));
const RA=['humain','orque','nain','elfe','elfenoir','gobelin'],PO=['Cogneur','Cogneur','Cogneur','Coureur','Coureur','Passeur','Cogneur','Coureur','Passeur','Coureur'],PL=['equilibre','sol','pressing','aerien','mur','contre'],CO=['normal','normal','prudent','brutal'];
X.setR(ev('graine')(1));const S0=ev('nouvellePartie')('T','humain');S0.jour=1;['hist','marche','gazettes'].forEach(k=>{S0[k]=[]});const js=JSON.stringify(S0),res={},D={};RA.forEach(r=>{res[r]={v:0,n:0,s:0}});
for(let s=0;s<N;s++){const S=JSON.parse(js);ev('courant')(S);const g=ev('graine')((s+GR)*7919+77);X.setR(g);const sp=[10,40,70][s%3],neuf=ra=>po=>{const p=ev('nouveauJoueur')(S,ra,14,{poste:po});p.forme=90;p.trait='aucun';p.don=null;p.pv=null;p.sp=sp;return p};
 RA.forEach((ra,i)=>{const T=S.teams[i];T.humain=false;T.strat={};T.staff={};T.auto={};T.brassard=null;T.pop=40;T.joueurs=PO.map(neuf(ra))});
 const J=[];for(let r=0;r<5;r++){const ids=[1,2,3,4,5];for(let k=0;k<r;k++)ids.unshift(ids.pop());const t=[0,...ids];J.push([0,1,2].map(i=>[t[i],t[5-i]]))}
 J.concat(J.map(m=>m.map(([a,b])=>[b,a]))).forEach(M2=>{M2.forEach(([a,b])=>{const A=S.teams[a],B=S.teams[b];[A,B].forEach(T=>ev('choisirTitulaires')(T));const o=()=>({consigne:CO[Math.floor(g()*4)],plan:1,tactique:PL[Math.floor(g()*6)],ordresAuto:true,marqueAuto:g()<.35,ordres:{},contrats:[],gadgets:[]});
   const r=ev('simMatch')(S,A,B,[o(),o()]);[[a,0],[b,1]].forEach(([t,k])=>{const x=r.score[k],y=r.score[1-k],z=res[RA[t]],v=x>y?1:x===y?.5:0;z.v+=v;z.n++;z.s+=r.st[1-k].blInfl;const c=RA[t]+'>'+RA[k?a:b];(D[c]=D[c]||[0,0])[0]+=v;D[c][1]++})});
  RA.forEach((ra,i)=>{const T=S.teams[i];T.joueurs=T.joueurs.map(p=>p.mort?neuf(ra)(p.poste):p);T.joueurs.forEach(p=>{p.forme=90;if(p.frais)delete p.frais;else if(p.blesse>0)p.blesse--;if(p.frais2)delete p.frais2;else if(p.suspendu>0)p.suspendu--})})})}
console.log(RA.map(r=>r+' '+(100*res[r].v/res[r].n).toFixed(1)).join(' · '),'| n',res.humain.n);
if(process.env.DUELS)RA.forEach(a=>console.log(a.padEnd(9),RA.filter(b=>b!==a).map(b=>b+' '+Math.round(100*D[a+'>'+b][0]/D[a+'>'+b][1])).join(' ')));
