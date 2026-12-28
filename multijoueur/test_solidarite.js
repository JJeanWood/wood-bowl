// 28/12 : caisse de solidarité, entraîneur adjoint réservé aux équipes faibles, contre improvisé. node multijoueur/test_solidarite.js [fichier de ligue]
const fs=require('fs'),dir=__dirname+'/..';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^'use strict';\s*/,'')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s);')();console.warn=()=>{};let n=0;const ok=(c,t)=>{n++;if(!c){console.log('ÉCHEC : '+t);process.exitCode=1}};
const k=ev('kContre');ok(k(90,90)===.37+.0024*90-.0008*90,'spécialistes entre eux : inchangé');ok(k(50,60)>.44,'maîtrises proches : inchangé');ok(k(20,90)<.2,'contre improvisé : presque sans bonus');
const L=ev('nouvelleLigue')({nom:'Test',taille:8,reglages:{},clubs:['A','B','C','D','E','F'].map((x,i)=>({nom:'Club '+x,couleur:'#335577',peuple:'humain',pseudo:x}))});
ev('courant')(L);ev('depouillerDraft')(L,[]);if(L.phase==='draft')ev('depouillerDraft')(L,[]);
const H=L.teams.filter(T=>T.humain);H.forEach((T,i)=>{T.pts=30-i*4;T.or=100;T.joueurs.forEach(p=>['f','v','t','sp','c'].forEach(s=>{if(p[s]!=null)p[s]=i===3?88:i<2?80:60}))});L.teams.filter(T=>!T.humain).forEach(T=>{T.pts=0});
ev('poserAdjoints')(L);const A=H.filter(T=>T.adjoint).map(T=>T.id);ok(!A.includes(H[3].id),'la 4e du classement, devenue la plus forte, n\'a pas d\'adjoint');ok(A.includes(H[5].id)&&A.includes(H[4].id),'les deux derniers, faibles, en ont un');
L.phase='inter';L.classFinal=H.map(T=>({id:T.id,pts:T.pts}));H[5].or=6;ok((ev('caisseSolidarite')(L)||{}).po===74&&H[5].or===80,'le dernier ami est remonté à 80 po');ok(ev('caisseSolidarite')(L)===null,'une seule fois');
if(process.argv[2]){const S=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).etat;const or=S.teams.map(T=>T.or);ev('courant')(S);ev('completerIntersaison')(S);
  const nom=i=>S.teams.find(T=>T.id===i).court;console.log('vraie ligue : adjoints',S.teams.filter(T=>T.adjoint).map(T=>T.court).join(', '),'| aide',S.teams.filter((T,i)=>T.or!==or[i]).map((T,i)=>T.court+' '+T.or+' po').join(', '));
  ok(!S.teams.find(T=>/rudits/.test(T.nom)).adjoint,'les Érudits rendent l\'adjoint');ev('completerIntersaison')(S)}
console.log(process.exitCode?'':'Tout est bon : '+n+' vérifications.');
