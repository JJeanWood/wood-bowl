// 31/12 (Juju) : « La Grande Tablée », six titulaires de six peuples. node test_six_peuples.js [racine]
const fs=require('fs'),RC=(process.argv[2]||__dirname+'/..')+'/';
const X=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(RC+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}};')(),ev=X.ev;
let ko=0;const v=(c,q)=>{if(!c)ko++;console.log(c?'  bon   ':'  ÉCHEC ',q)};X.setR(ev('graine')(3));const S=ev('nouvellePartie')('T','humain');ev('courant')(S);
const PO=['Cogneur','Cogneur','Coureur','Coureur','Passeur','Passeur'];
const ids=(R,pil,f)=>{const P=R.map((r,i)=>ev('nouveauJoueur')(S,r,14,{poste:i===5&&pil?'Pilier':PO[i]}));if(f)f(P);return ev('etatsDe')(S.teams[0],P).map(e=>e.id)};
const T=['humain','orque','nain','elfe','elfenoir','gobelin'];
let L=ids(T);v(L.includes('sixpeuples')&&!L.includes('bric'),'six peuples : la Tablée remplace Bric et broc');
L=ids(['humain','orque','nain','elfe','gobelin','humain'],true);v(L.includes('sixpeuples')&&!L.includes('bric'),'cinq peuples et un pilier : la Tablée');
L=ids(['humain','orque','nain','elfe','gobelin','gobelin']);v(!L.includes('sixpeuples')&&L.includes('bric'),'un peuple en double : Bric et broc');
L=ids(T,false,P=>{P[0].temp=true});v(!L.includes('sixpeuples'),'un prêt ne compte pas');
L=ids(T.slice(0,5));v(!L.includes('sixpeuples'),'à cinq joueurs : non');
console.log(ko?ko+' échec(s)':'SIX PEUPLES : bon');process.exit(ko?1:0);
