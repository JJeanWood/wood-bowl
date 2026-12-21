/* 21/12 : LE CAPITAINE, mesuré sur les vrais clubs de la ligue « HEIN?! » (paires de force proche, domicile/extérieur équilibrés).
   node labo10/mesure_capitaine.js [N]
   Référence : A et B sans vrai capitaine (personne n'a d'ancienneté au club : leadership 0). Puis A avec :
   - un capitaine ORDINAIRE (25 matchs au club, mental et camaraderie moyens, 26 ans, automatismes moyens) ;
   - un EXCELLENT capitaine (80 matchs au club, mental 88, camaraderie 85, 30 ans, bien entouré) ;
   - l'excellent capitaine absent (vice-capitaine ordinaire) ; l'excellent capitaine sorti dès le coup d'envoi (borne haute du revers) ;
   - le vestiaire agacé (changement trop fréquent : −4 de forme pour tous) ;
   - équipe parfaitement rodée + excellent capitaine contre B neuve sans capitaine (plafond de l'ensemble) ;
   - la variante « Capitaine » (palier 1 et 3) contre le Pressing, même excellent capitaine.
   Points de victoire de A (victoire 1, nul 0,5) sur 100. */
const fs=require('fs'),path=require('path');const dir=path.join(__dirname,'..'),N=+process.argv[2]||40;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {ev:s=>eval(s),setR:f=>{R=f},setExpl:v=>{EXPL_OFF=v}};')();const ev=E.ev;E.setExpl(true);
if(process.env.PATCH)process.env.PATCH.split(';').filter(Boolean).forEach(a=>ev(a));
const log=console.log;console.log=()=>{};console.warn=()=>{};
const S0=JSON.parse(fs.readFileSync(process.env.FICHIER||'/mnt/user-data/uploads/c43a40c5-wood-bowl-la-ligue-hein-2026-12-18.json','utf8')).etat;try{ev('migrer')(S0)}catch(e){}ev('courant')(S0);S0.teams.forEach(t=>{ev('choisirTitulaires')(t)});
const puis=ev('puissance'),pw=t=>t.joueurs.filter(p=>p.titulaire&&!p.mort).reduce((s,p)=>s+puis(p),0);const P=S0.teams.map((t,i)=>({i,pw:pw(t)}));
const cand=[];for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++)cand.push([a,b,Math.abs(P[a].pw-P[b].pw)/Math.max(P[a].pw,P[b].pw)]);
cand.sort((u,v)=>u[2]-v[2]);const used={},PAIRES=[];for(const c of cand){if(PAIRES.length>=6)break;if((used[c[0]]||0)>=2||(used[c[1]]||0)>=2)continue;used[c[0]]=(used[c[0]]||0)+1;used[c[1]]=(used[c[1]]||0)+1;PAIRES.push(c)}
const p2x=ev('pctVersXp'),cle=ev('autoCle'),onze=ev('onzeDe'),lead=ev('leadership'),BK=ev('BRAS_K');
const base=t=>({consigne:'normal',pot:false,marque:null,marqueur:null,plan:1,tactique:t,mt:null,pression:false,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
/* état de rodage (comme mesure_rodage.js) */
function regler(T,etat,plan){T.strat={xp:{},max:{},carnet:[],vus:[],dec:{},silence:0};T.auto={};const J=T.joueurs.filter(p=>!p.mort);J.forEach(p=>{delete p.pm});
  if(etat==='neutre'){['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{T.strat.xp[k]=p2x(50)});for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=12}
  if(etat==='neuve'){}
  if(etat==='rodee'){T.strat.xp[plan]=36;for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=40;J.forEach(p=>{p.pm={[plan]:30}})}
  if(etat==='variante'){['sol','contre','pressing','aerien','mur','equilibre'].forEach(k=>{T.strat.xp[k]=p2x(50)});T.strat.xp.pressing=p2x(70);T.strat.carnet=['capitaine'];for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)T.auto[cle(J[i].id,J[j].id)]=12}}
/* le capitaine : cap = null (personne n'a d'ancienneté : leadership 0), 'ord', 'exc' ; absent : le capitaine n'est pas sur la feuille */
function capitaine(T,cap,absent){T.joueurs.forEach(p=>{p.jc=0});T._capA=!!cap;T.brasChoisi=true;const tit=onze(T).tit.filter(p=>!p.temp);if(!cap){T.brassard=tit[0]?tit[0].id:null;return}
  const c=tit.slice().sort((a,b)=>puis(b)-puis(a))[2]||tit[0];c.h=Object.assign({},c.h||{});
  if(cap==='ord'){c.jc=25;c.h.m=57;c.h.k=57;c.age=26}else{c.jc=80;c.h.m=88;c.h.k=85;c.age=30;tit.forEach(q=>{if(q!==c)T.auto[cle(c.id,q.id)]=Math.max(T.auto[cle(c.id,q.id)]||0,40)})}
  if(cap==='ord')tit.forEach(q=>{if(q!==c)T.auto[cle(c.id,q.id)]=Math.max(T.auto[cle(c.id,q.id)]||0,12)});
  T.brassard=c.id;if(absent){const v=tit.find(q=>q!==c);v.jc=25;v.h=Object.assign({},v.h||{},{m:57,k:57});v.age=26;c.blesse=2}
  return lead(T,c,tit)}
let seed=1;const Ls={};
function jouer(JS,ia,ib,o,n){let pts=0,m=0;seed=1;for(let k=0;k<n;k++)for(const dom of[0,1]){const S=JSON.parse(JS);ev('courant')(S);E.setR(ev('graine')(seed++));const TA=S.teams[ia],TB=S.teams[ib];
  regler(TA,o.etat||'neutre',o.plan);regler(TB,o.etatB||'neutre');const L=capitaine(TA,o.cap,o.absent);if(o.cap&&L!=null)(Ls[o.cap]=Ls[o.cap]||[]).push(L);capitaine(TB,null);
  if(o.agace)TA.joueurs.forEach(p=>{p.forme=Math.max(5,p.forme-4)});
  ev('choisirTitulaires')(TA);ev('choisirTitulaires')(TB);
  const tA=o.tA||'equilibre',tB=o.tB||'equilibre';
  const r=dom?ev('simMatch')(S,TA,TB,[base(tA),base(tB)]):ev('simMatch')(S,TB,TA,[base(tB),base(tA)]);const s=dom?r.score:[r.score[1],r.score[0]];pts+=s[0]>s[1]?1:s[0]===s[1]?.5:0;m++}return 100*pts/m}
/* choisirTitulaires ne touche pas au brassard ni à jc/h : on le recalcule après pour être sûr du capitaine */
const JS=JSON.stringify(S0);const tot={};let nP=0;const out=[];
const SC={ref:{},excRef:{cap:'exc',off:true},ord:{cap:'ord'},exc:{cap:'exc'},vice:{cap:'exc',absent:true},sorti:{cap:'exc',sorti:true},agace:{cap:'ord',agace:true},
  neuve:{etat:'neuve',etatB:'neuve'},rodExc:{etat:'rodee',cap:'exc',etatB:'neuve'},rod:{etat:'rodee',etatB:'neuve'},
  presExc:{etat:'variante',cap:'exc',tA:'pressing'},var1:{etat:'variante',cap:'exc',tA:'capitaine',sig:1},var3:{etat:'variante',cap:'exc',tA:'capitaine',sig:3}};
globalThis.CAPX={sorti:false,sig:0};ev('poserBrassard=(function(f){return function(c){f(c);if(CAPX.off&&c.T&&c.T._capA)c.bras=null;if(CAPX.sorti&&c.bras&&!c.bras.vice&&c.T&&c.T._capA)c.bras.sorti="blesse"}})(poserBrassard);sigNiv=(function(f){return function(T,t,P){return t==="capitaine"&&CAPX.sig?CAPX.sig:f(T,t,P)}})(sigNiv)');
const jouer0=jouer;
PAIRES.forEach(([a,b])=>[[a,b],[b,a]].forEach(([ia,ib])=>{nP++;const ligne=[S0.teams[ia].court];
  Object.entries(SC).filter(([k])=>!process.env.SCEN||process.env.SCEN.split(',').includes(k)).forEach(([k,o])=>{o.plan='pressing';CAPX.sorti=!!o.sorti;CAPX.off=!!o.off;CAPX.sig=o.sig||0;
    const v=jouer(JS,ia,ib,o,N);tot[k]=(tot[k]||0)+v;ligne.push(k+' '+v.toFixed(1))});out.push(ligne.join(' · '))}));
const m=k=>(tot[k]||NaN)/nP,d=(k,r)=>{const x=m(k)-m(r||'ref');return(x>=0?'+':'')+x.toFixed(1)};
const moyL=k=>Ls[k]?(Ls[k].reduce((a,b)=>a+b,0)/Ls[k].length).toFixed(2):'?';
out.push('');
out.push('MOYENNES ('+nP+' affiches × '+(2*N)+' matchs) — référence sans vrai capitaine : '+m('ref').toFixed(1));
out.push('Capitaine ordinaire (leadership '+moyL('ord')+') : '+d('ord'));
out.push('Excellent capitaine (leadership '+moyL('exc')+') : '+d('exc','excRef')+' (le même entourage sans l\'effet du brassard : '+d('excRef')+', ce sont ses automatismes)');
out.push('Excellent capitaine absent (blessé), vice-capitaine ordinaire : '+d('vice','excRef')+' par rapport au même entourage sans brassard (il manque aussi un bon joueur)');
out.push('Excellent capitaine sorti dès le coup d\'envoi (borne haute du revers) : '+d('sorti','excRef')+' par rapport au même entourage sans brassard (soit '+d('sorti','exc')+' par rapport à son match normal)');
out.push('Vestiaire agacé (changement trop fréquent, −4 de forme) avec un capitaine ordinaire : '+d('agace','ord')+' par rapport au capitaine ordinaire');
out.push('Équipe NEUVE contre équipe neuve : '+m('neuve').toFixed(1)+' ; RODÉE sans capitaine : '+d('rod','neuve')+' ; RODÉE + excellent capitaine : '+d('rodExc','neuve'));
out.push('Variante « Capitaine » (excellent capitaine) contre Équilibré : palier 1 '+m('var1').toFixed(1)+', palier 3 '+m('var3').toFixed(1)+' ; le Pressing avec le même capitaine : '+m('presExc').toFixed(1));
out.push('BRAS_K '+JSON.stringify({base:BK.base,pow:BK.pow,mene:BK.mene,vice:BK.vice,cartons:BK.cartons,perte:BK.perte}));
console.log=log;console.log(out.join('\n'));
