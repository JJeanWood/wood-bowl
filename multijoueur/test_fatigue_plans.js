// 30/12 (Juju) : deux plans joués dans le match → chacun fatigue pour sa mi-temps. node test_fatigue_plans.js [racine]
const fs=require('fs'),RC=(process.argv[2]||__dirname+'/..')+'/';
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')(),ev=X.ev;
let ko=0;const v=(a,b,q)=>{const ok=a!==null&&Math.abs(a-b)<.01;if(!ok)ko++;console.log(ok?'  bon   ':'  ÉCHEC ',q,': attendu',b,', obtenu',a)};
X.setR(ev('graine')(3));const js=JSON.stringify(ev('nouvellePartie')('T','humain')),PO=['Cogneur','Cogneur','Coureur','Coureur','Passeur','Passeur'];
// forme perdue par un titulaire resté sans incident ; à la pause : t1 quel que soit le score
function perte(t0,t1,xp,eux){const S=JSON.parse(js);ev('courant')(S);X.setR(ev('graine')(12));
  const N=po=>Object.assign(ev('nouveauJoueur')(S,'humain',14,{poste:po}),{forme:90,trait:'aucun',don:null,pv:null,sp:0,f:50,v:50,t:50});
  const A=S.teams[0],B=S.teams[1];[A,B].forEach(T=>{T.humain=true;T.strat={xp:Object.assign({},T===A&&xp||{})};T.staff={};T.auto={};T.brassard=null;T.joueurs=PO.map(N);T.joueurs.forEach(p=>p.titulaire=true)});
  const b={consigne:'normal',plan:1,ordres:{}},mt=t=>t?{mene:t,egal:t,devant:t}:null;
  const r=ev('simMatch')(S,A,B,[Object.assign({tactique:t0,mt:mt(t1)},b),Object.assign({tactique:(eux||[])[0]||'equilibre',mt:mt((eux||[])[1])},b)]);
  if(r.tac0[0]!==t0||r.tactique[0]!==(t1||t0))return null;return 90-A.joueurs[2].forme}
v(perte('mur'),14,'Mur tout le match');
v(perte('pressing'),22,'Pressing tout le match');
v(perte('pressing','mur'),18,'Pressing puis Mur');
v(perte('mur','pressing'),18,'Mur puis Pressing');
const plein={pressing:200};v(perte('pressing',null,plein),14,'Pressing Parfaite');
v(perte('pressing','mur',plein),14,'Pressing Parfaite puis Mur');
console.log(ko?ko+' échec(s)':'FATIGUE PAR MI-TEMPS : bon');process.exit(ko?1:0);
