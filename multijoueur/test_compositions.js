// 30/12 : aucune composition n'écrase les autres, et le pilier compte (saisons entières, joueurs de même niveau, sans fichier de ligue). node test_compositions.js [saisons]
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');const N=+process.argv[2]||260;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const X=new Function(src+'\nreturn{ev:s=>eval(s),setR:f=>{R=f},x:v=>{EXPL_OFF=v}};')(),ev=X.ev;X.x(true);const log=console.log;console.warn=()=>{};
const PO=['Cogneur','Coureur','Passeur','Pilier'],RA=['humain','orque','nain','elfe','elfenoir','gobelin'],PL=['equilibre','sol','aerien','pressing','mur','contre'],BASE={Cogneur:[92,72,62],Coureur:[52,95,65],Passeur:[52,80,95],Pilier:[95,60,55]};
X.setR(ev('graine')(1));const S=ev('nouvellePartie')('T','humain');S.jour=1;S.multi=true;const mod=JSON.stringify({...S.teams[1],joueurs:[]});
function saisons(CO){const Z={};CO.forEach(c=>Z[c]=[0,0]);for(let s=0;s<N;s++){const g=ev('graine')(s*7919+5);X.setR(g);
  const neuf=po=>{const p=ev('nouveauJoueur')(S,RA[Math.floor(g()*6)],14,{poste:po});[p.f,p.v,p.t]=BASE[po];ev('calerNote')(p,80);p.forme=88;p.trait='aucun';p.don=p.pv=p.leg=null;p.sp=40;p.age=26;return p};
  CO.forEach((c,i)=>{const T=JSON.parse(mod);T.id=i;T.humain=true;T.strat={xp:{}};T.auto={};T.brassard=null;const n=c.split('').map(Number);n.forEach((q,k)=>{for(let j=0;j<q;j++){const p=neuf(PO[k]);p.titulaire=true;T.joueurs.push(p)}});[n[3]?'Pilier':'Cogneur','Coureur','Passeur','Cogneur'].forEach(po=>{const p=neuf(po);p.titulaire=false;T.joueurs.push(p)});S.teams[i]=T});
  const J=[];for(let r=0;r<5;r++){const ids=[1,2,3,4,5];for(let k=0;k<r;k++)ids.unshift(ids.pop());const t=[0,...ids];J.push([0,1,2].map(i=>[t[i],t[5-i]]))}
  J.concat(J.map(m=>m.map(([a,b])=>[b,a]))).forEach(m=>{m.forEach(([a,b])=>{const o=()=>({consigne:'normal',plan:1,tactique:PL[Math.floor(g()*6)],ordres:{},contrats:[],gadgets:[]});const r=ev('simMatch')(S,S.teams[a],S.teams[b],[o(),o()]);[[a,0],[b,1]].forEach(([t,k])=>{const x=r.score[k],y=r.score[1-k];Z[CO[t]][0]+=x>y?1:x===y?.5:0;Z[CO[t]][1]++})});
   S.teams.slice(0,6).forEach(T=>{T.joueurs=T.joueurs.map(p=>{if(!p.mort)return p;const q=neuf(p.poste);q.titulaire=p.titulaire;return q});T.joueurs.forEach(p=>{p.forme=Math.min(95,p.forme+(p.dj?12:20));if(p.frais)delete p.frais;else if(p.blesse>0)p.blesse--;if(p.frais2)delete p.frais2;else if(p.suspendu>0)p.suspendu--})})})}
 const o={};CO.forEach(c=>o[c]=100*Z[c][0]/Z[c][1]);return o}
let ko=0;const ok=(c,m)=>{log((c?'✓ ':'✗ ')+m);if(!c)ko++};
const A=saisons(['2220','2211','3210','4110','5100','6000']),B=saisons(['2220','2211','3210','1221','2121','1320']);
log('cogneurs, coureurs, passeurs, piliers :',Object.entries(A).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '));log(Object.entries(B).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '));
['4110','5100','6000'].forEach(c=>ok(A[c]<54,c+' : pas de composition qui écrase ('+A[c].toFixed(1)+' %)'));
const gain=((B['2211']-B['3210'])+(B['1221']-B['1320']))/2;ok(gain>1.5&&gain<10,'un pilier apporte de l\'ordre de cinq points ('+gain.toFixed(1)+')');
log(ko?ko+' échec(s)':'✓ 4 vérifications sur 4');process.exit(ko?1:0);
