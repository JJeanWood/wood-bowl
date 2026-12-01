const fs=require('fs');const dir='/home/claude/wood-bowl';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+
 '\nreturn{nouvellePartie,courant,graine,setR:f=>{R=f},simMatch,choisirTitulaires,creerLegende,LEGENDES,LEG_AMIS,onzeDe,contreDe,TACTIQUE_IDS,setExpl:v=>{EXPL_OFF=v},notePoste,LEG_K}')();
E.setExpl(true);
const RACES=['humain','orque','nain','elfe','elfenoir','gobelin'];
const BASES=RACES.map((r,i)=>{E.setR(E.graine(21+i));const S=E.nouvellePartie('Test',r);E.courant(S);return{S,base:JSON.parse(JSON.stringify(S.teams[0])),advs:S.teams.slice(1).map(T=>JSON.parse(JSON.stringify(T)))}});
function equipeAvec(B,L,avecPv){const T=JSON.parse(JSON.stringify(B.base));const p=E.creerLegende(B.S,L);if(!avecPv)p.pv=null;
  const tit=E.onzeDe(T).tit;let v=tit.filter(x=>x.poste===L.poste).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];
  if(!v)v=tit.filter(x=>x.poste===(L.poste==='Pilier'?'Cogneur':'Coureur')).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];
  p.titulaire=true;T.joueurs=T.joueurs.map(x=>x===v?p:x);T.joueurs.forEach(x=>{x.forme=85});return{T,p}}
function serie(L,avecPv,mode,N){let pts=0,inf=0,bl=0;
  for(const B of BASES)for(let k=0;k<N;k++){const adv=B.advs[k%B.advs.length];
    E.setR(E.graine(1000+k));const {T,p}=equipeAvec(B,L,avecPv);const A=JSON.parse(JSON.stringify(adv));A.joueurs.forEach(x=>{x.forme=85});E.choisirTitulaires(A);
    const tacAdv=E.TACTIQUE_IDS[k%E.TACTIQUE_IDS.length];
    const oa={consigne:['prudent','normal','brutal'][k%3],pot:false,marque:null,plan:1,tactique:tacAdv,pression:false};
    let tac='equilibre';if(L.pv==='sang')tac='pressing';
    if(mode==='devin')tac=(avecPv||(k%2===0))?E.contreDe(tacAdv):'equilibre';
    if(mode==='sansCible')oa.ordres={};
    const mo={consigne:'normal',pot:false,marque:null,plan:1,tactique:tac,pression:false,ordres:{}};
    if(mode&&mode.startsWith('acharnement')){const nmax=mode==='acharnement1'?1:mode==='acharnement2'?2:9;let n=0;oa.ordres={};A.joueurs.forEach(x=>{if(n<nmax&&x.titulaire&&(x.poste==='Cogneur'||x.race==='elfenoir')){oa.ordres[x.id]={k:'cible',id:p.id};n++}});if(nmax===9)oa.consigne='brutal'}
    const dom=k%2===0;const r=dom?E.simMatch(B.S,T,A,[mo,oa]):E.simMatch(B.S,A,T,[oa,mo]);
    const a=dom?r.score[0]:r.score[1],b=dom?r.score[1]:r.score[0];pts+=a>b?3:a===b?1:0;inf+=r.st[dom?0:1].blInfl;if(p.blesse>0||p.mort)bl++}
  const M=N*BASES.length;return{pts:pts/M,inf:inf/M,bl:bl/M}}
function mesure(L,mode,N){const a=serie(L,true,mode,N),b=serie(L,false,mode,N);return{dpts:a.pts-b.pts,dinf:a.inf-b.inf,bl:[b.bl,a.bl]}}
module.exports={E,mesure};
if(require.main===module){const N=+process.argv[2]||800;const quoi=process.argv[3]||'amis';
  const L=quoi==='ref'?E.LEGENDES:E.LEG_AMIS;const f=x=>(x>=0?'+':'')+x.toFixed(3);
  for(const l of L){const m=mesure(l,l.pv==='marionnette'&&!process.env.SANSDEVIN?'devin':null,N);console.log((l.id+' '+l.nom).padEnd(34),l.pv.padEnd(12),'pts',f(m.dpts),'bless.inf',f(m.dinf))}
  if(quoi!=='ref'){const J=E.LEG_AMIS.find(l=>l.pv==='maitre');const m=mesure(J,'acharnement',N);console.log('La Jambe acharnement pts',f(m.dpts),'blessé',(m.bl[0]*100).toFixed(0)+'→'+(m.bl[1]*100).toFixed(0)+'%')}}
