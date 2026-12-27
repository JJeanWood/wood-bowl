// node mono.js [N] : les peuples entre eux. RACINE=<copie> pour mesurer une autre version.
//  1) équipes d'un seul peuple (joueurs créés au même niveau, 6 titulaires + 4 remplaçants, spécialité telle quelle, puis poussée à 70), tous contre tous, aller-retour ;
//  2) les vrais clubs de la ligue du 21/12, tous contre tous. Victoire = 1, nul = 1/2. Casse subie / infligée par match.
const fs=require('fs');const N=+process.argv[2]||60,RC=process.env.RACINE||__dirname+'/../..';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+'/'+f,'utf8')).join('\n')+'\nreturn{courant,choisirTitulaires,graine,simMatch,setR:f=>{R=f},migrer,nouveauJoueur,onzeDe,poserPlafonds,remiseAZero,optsIA};')();
const d=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/11bc2b57-wood-bowl-la-ligue-hein-2026-12-21.json','utf8'));let S0=d.etat||d;E.courant(S0);try{E.migrer(S0)}catch(e){}
S0.phase='saison';S0.jour=1;S0.po=null;['hist','marche','gazettes','archives','inter','encheres','cimetiere'].forEach(k=>delete S0[k]);
S0.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.forme=85;delete p.frais;delete p.attendMatch;p.conge=0;delete p.rancunes});T.ennemis=[];E.choisirTitulaires(T)});
const js=JSON.stringify(Object.assign({},S0,{teams:S0.teams.map(T=>Object.assign({},T,{gest:undefined}))}));
const PO=['Cogneur','Cogneur','Cogneur','Coureur','Coureur','Passeur','Cogneur','Coureur','Passeur','Coureur'],RA=['humain','orque','nain','elfe','elfenoir','gobelin'];
const PLANS=['equilibre','sol','pressing','aerien','mur','contre'],CONS=['normal','normal','prudent','brutal'];
const nv=()=>({n:0,v:0,sub:0,inf:0});const pts=(s,k)=>s[k]>s[1-k]?1:s[k]===s[1-k]?.5:0;
function note(r,R,k){r.n++;r.v+=pts(R.score,k);r.inf+=R.st[k].blInfl;r.sub+=R.st[1-k].blInfl}
const dit=(t,r)=>console.log(t.padEnd(22),'victoires',(100*r.v/r.n).toFixed(1),' sortis infligés / match',(r.inf/r.n).toFixed(2),' subis',(r.sub/r.n).toFixed(2),' n',r.n);
for(const sp of[null,70]){const res={},duel={};RA.forEach(r=>res[r]=nv());
 for(let s=0;s<N;s++)for(const a of RA)for(const b of RA)if(a!==b){const S=JSON.parse(js);E.courant(S);const g=E.graine(s*7919+RA.indexOf(a)*101+RA.indexOf(b)*1009+5);E.setR(g);
  const [A,B]=[[a,0],[b,1]].map(([ra,i])=>{const T=S.teams[i];T.gest={choix:{}};T.strat={};T.staff={};T.auto={};T.brassard=null;delete T.reliques;T.joueurs=PO.map(po=>{const p=E.nouveauJoueur(S,ra,14,{poste:po});p.forme=90;p.trait='aucun';p.don=null;p.pv=null;if(sp)p.sp=sp;return p});E.choisirTitulaires(T);return T});S.reliques=null;
  const o=()=>({consigne:CONS[Math.floor(g()*4)],plan:1,tactique:PLANS[Math.floor(g()*6)],ordresAuto:true,marqueAuto:g()<.35});const R=E.simMatch(S,A,B,[o(),o()]);note(res[a],R,0);note(res[b],R,1);const k=a+'>'+b;duel[k]=duel[k]||nv();note(duel[k],R,0);}
 console.log('\n=== équipes d\'un seul peuple, spécialité '+(sp||'de départ'));RA.forEach(r=>dit(r,res[r]))}
{const S1=JSON.parse(js),res=S1.teams.map(nv);for(let s=0;s<N;s++)for(let a=0;a<res.length;a++)for(let b=0;b<res.length;b++)if(a!==b){const S=JSON.parse(js);E.courant(S);S.teams.forEach(T=>{T.gest={choix:{}}});const g=E.graine(s*7919+a*101+b*1009+5);E.setR(g);
 const o=()=>({consigne:CONS[Math.floor(g()*4)],plan:1,tactique:PLANS[Math.floor(g()*6)],ordresAuto:true,marqueAuto:g()<.35});const R=E.simMatch(S,S.teams[a],S.teams[b],[o(),o()]);note(res[a],R,0);note(res[b],R,1)}
 console.log('\n=== vrais clubs (ligue du 21/12)');S1.teams.forEach((T,i)=>{const c={};E.courant(S1);E.onzeDe(T).tit.forEach(p=>c[p.race]=(c[p.race]||0)+1);dit(T.court,res[i]);console.log('    ',Object.entries(c).map(x=>x[1]+' '+x[0]).join(', '))})}
/* 3) casse comprise : mini-saisons de 10 journées entre les six peuples, les blessés manquent, les morts sont remplacés par un jeune du même peuple */
for(const sp of[null,70]){const res={};RA.forEach(r=>res[r]=nv());
 for(let s=0;s<N;s++){const S=JSON.parse(js);E.courant(S);const g=E.graine(s*7919+77);E.setR(g);const neuf=ra=>po=>{const p=E.nouveauJoueur(S,ra,14,{poste:po});p.forme=90;p.trait='aucun';p.don=null;p.pv=null;if(sp)p.sp=sp;return p};
  RA.forEach((ra,i)=>{const T=S.teams[i];T.gest={choix:{}};T.strat={};T.staff={};T.auto={};T.brassard=null;T.joueurs=PO.map(neuf(ra))});S.reliques=null;
  const J=[];for(let r=0;r<5;r++){const ids=[1,2,3,4,5];for(let k=0;k<r;k++)ids.unshift(ids.pop());const t=[0,...ids];J.push([0,1,2].map(i=>[t[i],t[5-i]]))}
  J.concat(J.map(m=>m.map(([a,b])=>[b,a]))).forEach(M=>{M.forEach(([a,b])=>{const A=S.teams[a],B=S.teams[b];[A,B].forEach(T=>E.choisirTitulaires(T));
    const o=()=>({consigne:CONS[Math.floor(g()*4)],plan:1,tactique:PLANS[Math.floor(g()*6)],ordresAuto:true,marqueAuto:g()<.35});const R=E.simMatch(S,A,B,[o(),o()]);note(res[RA[a]],R,0);note(res[RA[b]],R,1)});
   RA.forEach((ra,i)=>{const T=S.teams[i];T.joueurs=T.joueurs.map(p=>p.mort?neuf(ra)(p.poste):p);T.joueurs.forEach(p=>{p.forme=90;if(p.frais)delete p.frais;else if(p.blesse>0)p.blesse--;if(p.frais2)delete p.frais2;else if(p.suspendu>0)p.suspendu--})})})}
 console.log('\n=== mini-saisons, casse comprise, spécialité '+(sp||'de départ'));RA.forEach(r=>dit(r,res[r]))}
