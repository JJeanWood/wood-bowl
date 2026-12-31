// 31/12 : l'objectif de la saison de chaque joueur. node test_objectifs.js [racine]
const fs=require('fs'),RC=(process.argv[2]||__dirname+'/..')+'/';
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'').replace('const OBJECTIFS_EN_PAUSE=true','const OBJECTIFS_EN_PAUSE=false')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')(),ev=X.ev;
let ko=0;const v=(c,q)=>{if(!c)ko++;console.log(c?'  bon   ':'  ÉCHEC ',q)};let n=0,ok=0,tard=0,double=0;
for(let g=1;g<=14;g++){X.setR(ev('graine')(g*17));const S=ev('nouvellePartie')('T',['humain','orque','elfe'][g%3]);ev('courant')(S);S.coachAuto=true;const T=S.teams[0],vus={};let k=0;
  while(!S.fini&&k++<40){const av=T.joueurs.filter(p=>p.objS===1).map(p=>p.id);ev('jouerJournee')(S);T.joueurs.forEach(p=>{const o=ev('objectifDe')(S,p);if(o&&o.ok&&p.objS!==1)tard++;if(p.objS===1&&!av.includes(p.id)){vus[p.id]=(vus[p.id]||0)+1}})}
  Object.values(vus).forEach(x=>{if(x>1)double++});T.joueurs.filter(p=>!p.temp&&!p.mort&&(p.sm||0)>=S.calendrier.length*.6).forEach(p=>{n++;if(p.objS===1)ok++})}
v(!tard,'un objectif atteint est salué tout de suite ('+tard+')');v(!double,'une seule fois par saison');const t=Math.round(100*ok/n);v(t>=30&&t<=75,'ni trop facile ni impossible pour un habitué : '+t+' % ('+n+' joueurs)');
{const S=ev('nouvellePartie')('T','humain');v(ev('objectifDe')(S,Object.assign({},S.teams[0].joueurs[0],{temp:true}))===null,'rien pour un prêté')}
console.log(ko?ko+' échec(s)':'OBJECTIFS : bon');process.exit(ko?1:0);
