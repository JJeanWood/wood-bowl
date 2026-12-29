// 29/12 (Juju) : les légendes des copains sont toujours au moins « Bon camarade ». node test_camarades_amis.js [fichier de ligue]
const fs=require('fs'),RC=__dirname+'/../';
const ev=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn s=>eval(s)')();
let n=0,ko=0;const v=(c,q)=>{n++;if(!c){ko++;console.log('  ÉCHEC :',q)}};
const A=ev('LEG_AMIS'),C=ev('CAM_AMIS'),niv=ev('niveauCache');A.forEach(L=>v(niv(C[L.id])>=3,L.nom+' : plancher positif'));
const S=JSON.parse(fs.readFileSync(process.argv[2]||'/mnt/user-data/uploads/21e61027-wood-bowl-la-ligue-hein-2026-12-29.json','utf8')),X=S.etat||S;ev('courant')(X);
const moy=T=>{const L=ev('onzeDe')(T).tit.filter(p=>p.h);return Math.round(L.reduce((s,p)=>s+p.h.k,0)/L.length)};
const av=X.teams.map(moy),k0={};X.teams.forEach(T=>T.joueurs.forEach(p=>k0[p.id]=p.h&&p.h.k));ev('separerVisages')(X);
X.teams.forEach((T,i)=>T.joueurs.forEach(p=>{if(C[p.leg]){console.log('  ',p.nom,k0[p.id],'→',p.h.k,ev('motCache')('k',p.h.k));v(niv(p.h.k)>=3&&p.h.k>=k0[p.id],p.nom+' positif et jamais baissé');for(let j=0;j<40;j++)ev('camar')(p,-3);v(p.h.k===C[p.leg],p.nom+' ne descend jamais sous son plancher')}else v(p.h==null||p.h.k===k0[p.id],'les autres ne bougent pas')}));
const X2=JSON.parse(JSON.stringify(S.etat||S));ev('separerVisages')(X2);console.log('   entente des titulaires, avant → après :',X2.teams.slice(0,6).map((T,i)=>T.nom+' '+av[i]+' → '+moy(T)).join(' · '));
console.log((n-ko)+' vérifications réussies, '+ko+' en échec');process.exit(ko?1:0);
