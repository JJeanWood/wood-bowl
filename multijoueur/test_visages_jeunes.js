/* 27/12 (Juju) : un jeune joueur a une tête de jeune. node multijoueur/test_visages_jeunes.js [fichier de ligue] */
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n');
const M=new Function(src+';return{nouvellePartie,nouveauJoueur,graine,RACE_IDS,VISAGES_JEUNES,VISAGES_AGES,PORTRAITS,PORTRAITS_F,visageAge,rajeunirVisages,portraitsPris,AGE_JEUNE,vuePour,rangerMouvements,visagesPar,separerVisages,setR:f=>{R=f}}')();
let ko=[],n=0;const ok=(c,m)=>{n++;if(!c)ko.push(m)};
/* les listes ne citent que des portraits qui existent, du bon peuple et du bon sexe */
for(const r in M.VISAGES_JEUNES)for(const x of['m','f']){const P=(x==='f'?M.PORTRAITS_F:M.PORTRAITS)[r],T=[].concat(P.std,P.jeune);M.VISAGES_JEUNES[r][x].forEach(k=>{ok(T.includes(k),k+' : pas dans la réserve '+r+' '+x);ok(fs.existsSync(path.join(R0,'img',k+'.jpg')),k+' : image absente');ok(!M.visageAge(k),k+' : à la fois jeune et âgé')})}
M.VISAGES_AGES.forEach(k=>ok(fs.existsSync(path.join(R0,'img',k+'.jpg')),k+' : image absente'));
/* 400 jeunes et 400 adultes créés dans des parties neuves */
let j=0,bons=0;for(let g=1;g<=20;g++){M.setR(M.graine(g));const S=M.nouvellePartie('Essai','nain');
  for(let i=0;i<20;i++){const p=M.nouveauJoueur(S,M.RACE_IDS[i%M.RACE_IDS.length],0,{jeune:true,poste:['Cogneur','Coureur','Passeur'][i%3]});const L=M.VISAGES_JEUNES[p.race];if(!L||!(p.age<=M.AGE_JEUNE))continue;j++;ok(!M.visageAge(p.tete),p.nom+' ('+p.age+' ans) a une tête d’ancien : '+p.tete);if(L[p.sexe].includes(p.tete)||/^age\/.*_j$/.test(p.tete))bons++}}
ok(j>200,'assez de jeunes ('+j+')');console.log(j+' jeunes créés, '+Math.round(100*bons/j)+' % avec un visage jeune, aucun avec une tête d’ancien');
/* la vraie ligue */
const F=process.argv[2];if(F&&fs.existsSync(F)){const t=JSON.parse(fs.readFileSync(F,'utf8')).etat,av=JSON.stringify(t),S=JSON.parse(av);M.setR(M.graine(5));const V=M.vuePour(JSON.parse(av),0);M.rangerMouvements(S);M.rajeunirVisages(S);
  const A=JSON.parse(av);M.rangerMouvements(A);let c=[];A.teams.forEach((T,i)=>T.joueurs.forEach((p,k)=>{const q=S.teams[i].joueurs[k];if(p.tete!==q.tete)c.push(p.nom+' ('+p.age+' ans) '+p.tete+' → '+q.tete);ok(Object.assign({},p,{tete:0})&&JSON.stringify(Object.assign({},p,{tete:0}))===JSON.stringify(Object.assign({},q,{tete:0})),p.nom+' : autre chose que le visage a changé')}));
  console.log('sous contrat : '+(c.join(' ; ')||'aucun'));ok(c.length<=5,'trop de joueurs sous contrat changés');
  const tetes=S=>[...new Set([].concat(...S.teams.map(T=>T.joueurs.map(p=>p.id+':'+p.tete))))].sort().join();ok(tetes(V)===tetes(S),'l’écran et le serveur ne montrent pas les mêmes visages');
  let m=0;const d=(a,b)=>{(a||[]).forEach((p,k)=>{if(b[k]&&p.tete!==b[k].tete)m++})};d(A.marche,S.marche);d(A.draftE&&A.draftE.vivier,S.draftE&&S.draftE.vivier);A.teams.forEach((T,i)=>d(T.gest&&T.gest.marcheP,S.teams[i].gest&&S.teams[i].gest.marcheP));console.log('à recruter : '+m+' visages rajeunis');
  const s2=JSON.stringify(S);M.rajeunirVisages(S);ok(JSON.stringify(S)===s2,'une seule fois')}
/* 28/12 : une tête par joueur (vraie ligue, puis parties solo jouées) */
const doubles=S=>{const o={};Object.values(M.visagesPar(S)).forEach(x=>{const p=x.L[0];if(typeof p.tete==='string'&&p.poste!=='Magicien')(o[p.tete]=o[p.tete]||[]).push([p.nom,p.race,x.contrat])});return Object.entries(o).filter(([k,l])=>l.length>1)};
if(F&&fs.existsSync(F)){const E=()=>JSON.parse(fs.readFileSync(F,'utf8')).etat,S=E(),a=doubles(S).length;S.visagesV1=1;const av=E();M.rajeunirVisages(S);const d=doubles(S);
  console.log('têtes en double : '+a+' → '+d.length+(d.length?' ('+d.map(([k,l])=>k+' × '+l.length).join(', ')+')':''));
  ok(d.every(([k,l])=>l.filter(x=>x[2]).length<2),'doublon, ou deux joueurs sous contrat : '+JSON.stringify(d));
  av.teams.forEach((T,i)=>{if(T.humain)T.joueurs.forEach((p,k)=>ok(p.tete===S.teams[i].joueurs[k].tete,p.nom+' (club d’un ami) a changé de tête'))});
  const s1=JSON.stringify(S);M.rajeunirVisages(S);ok(s1===JSON.stringify(S),'séparation instable');
  const V=M.vuePour(E(),2),W=E();M.rangerMouvements(W);M.rajeunirVisages(W);const l=S=>S.teams.map(T=>T.joueurs.map(p=>p.id+p.tete).sort()).join();ok(l(V).length>0&&V.teams.every(T=>{const X=W.teams.find(y=>y.nom===T.nom);return X&&T.joueurs.every(p=>X.joueurs.find(q=>q.id===p.id).tete===p.tete)}),'écran et serveur différents')}
for(let g=1;g<=6;g++){M.setR(M.graine(g));const S=M.nouvellePartie('Essai','elfe');M.separerVisages(S);const d=doubles(S);ok(d.every(([k,l])=>l.every(x=>x[1]==='mastodonte')),'solo '+g+' : '+JSON.stringify(d))}
if(ko.length){console.log('ÉCHEC ('+ko.length+')\n- '+ko.slice(0,20).join('\n- '));process.exit(1)}console.log('OK : '+n+' vérifications');
