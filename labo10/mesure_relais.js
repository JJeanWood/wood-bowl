// 29/12 : ce que valent « marquer » et « viser » quand la cible est sur le terrain, ou absente (réserve), avant / après le relais. node mesure_relais.js [racine] [matchs]
const fs=require('fs'),RC=(process.argv[2]||__dirname+'/..')+'/',N=+process.argv[3]||6000;
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f},x:v=>{EXPL_OFF=v}};')(),ev=X.ev;X.x(true);
X.setR(ev('graine')(3));const js=JSON.stringify(ev('nouvellePartie')('T','humain')),PO=['Cogneur','Cogneur','Coureur','Coureur','Passeur','Pilier','Coureur','Cogneur'];
const R0={};['rien','marque','marqueAbs','vise','viseAbs'].forEach(k=>{let pts=0,bl=0;for(let g=0;g<N;g++){const S=JSON.parse(js);ev('courant')(S);X.setR(ev('graine')(g*13+1));
  const T2=[S.teams[0],S.teams[1]];T2.forEach(T=>{T.humain=true;T.strat={};T.staff={};T.auto={};T.brassard=null;T.joueurs=PO.map((po,i)=>{const p=ev('nouveauJoueur')(S,'humain',14,{poste:po});p.forme=90;p.trait='aucun';p.don=null;p.pv=null;p.sp=0;if(i<6)p.titulaire=true;else p.auBanc=true;return p});const st=ev('nouveauJoueur')(S,'humain',20,{poste:'Coureur'});st.forme=90;st.reserve=true;T.joueurs.push(st)});
  const d=g%2,A=T2[0],B=T2[1],co=B.joueurs.slice(2,4).sort((a,b)=>ev('puissance')(b)-ev('puissance')(a))[0],abs=B.joueurs[8],id=/Abs/.test(k)?abs.id:co.id,o={consigne:'normal',plan:1,tactique:'equilibre',ordres:{}},e=Object.assign({},o);
  if(/marque/.test(k))o.marque=id;if(/vise/.test(k))o.ordres={[A.joueurs[0].id]:{k:'cible',id}};X.setR(ev('graine')(g*7+5));
  const r=d?ev('simMatch')(S,B,A,[e,o]):ev('simMatch')(S,A,B,[o,e]),x=r.score[d],y=r.score[1-d];pts+=x>y?1:x===y?.5:0;if(co.blesse>0||co.mort)bl++}
 R0[k]=(100*pts/N).toFixed(1)+' % (coureur sorti '+(100*bl/N).toFixed(1)+' %)'});console.log(R0);
