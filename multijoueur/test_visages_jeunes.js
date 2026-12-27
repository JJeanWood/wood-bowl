/* 27/12 (Juju) : un jeune joueur a une tête de jeune. node multijoueur/test_visages_jeunes.js [fichier de ligue] */
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n');
const M=new Function(src+';return{nouvellePartie,nouveauJoueur,graine,RACE_IDS,VISAGES_JEUNES,VISAGES_AGES,PORTRAITS,PORTRAITS_F,visageAge,rajeunirVisages,portraitsPris,AGE_JEUNE,vuePour,setR:f=>{R=f}}')();
let ko=[],n=0;const ok=(c,m)=>{n++;if(!c)ko.push(m)};
/* les listes ne citent que des portraits qui existent, du bon peuple et du bon sexe */
for(const r in M.VISAGES_JEUNES)for(const x of['m','f']){const P=(x==='f'?M.PORTRAITS_F:M.PORTRAITS)[r],T=[].concat(P.std,P.jeune);M.VISAGES_JEUNES[r][x].forEach(k=>{ok(T.includes(k),k+' : pas dans la réserve '+r+' '+x);ok(fs.existsSync(path.join(R0,'img',k+'.jpg')),k+' : image absente');ok(!M.visageAge(k),k+' : à la fois jeune et âgé')})}
M.VISAGES_AGES.forEach(k=>ok(fs.existsSync(path.join(R0,'img',k+'.jpg')),k+' : image absente'));
/* 400 jeunes et 400 adultes créés dans des parties neuves */
let j=0,bons=0;for(let g=1;g<=20;g++){M.setR(M.graine(g));const S=M.nouvellePartie('Essai','nain');
  for(let i=0;i<20;i++){const p=M.nouveauJoueur(S,M.RACE_IDS[i%M.RACE_IDS.length],0,{jeune:true,poste:['Cogneur','Coureur','Passeur'][i%3]});const L=M.VISAGES_JEUNES[p.race];if(!L||!(p.age<=M.AGE_JEUNE))continue;j++;ok(!M.visageAge(p.tete),p.nom+' ('+p.age+' ans) a une tête d’ancien : '+p.tete);if(L[p.sexe].includes(p.tete))bons++}}
ok(j>200,'assez de jeunes ('+j+')');console.log(j+' jeunes créés, '+Math.round(100*bons/j)+' % avec un visage de la liste jeune, aucun avec une tête d’ancien');
/* la vraie ligue */
const F=process.argv[2];if(F&&fs.existsSync(F)){const t=JSON.parse(fs.readFileSync(F,'utf8')).etat,av=JSON.stringify(t),S=JSON.parse(av);M.setR(M.graine(5));const V=M.vuePour(JSON.parse(av),0);M.rajeunirVisages(S);
  const A=JSON.parse(av);let c=[];A.teams.forEach((T,i)=>T.joueurs.forEach((p,k)=>{const q=S.teams[i].joueurs[k];if(p.tete!==q.tete)c.push(p.nom+' ('+p.age+' ans) '+p.tete+' → '+q.tete);ok(Object.assign({},p,{tete:0})&&JSON.stringify(Object.assign({},p,{tete:0}))===JSON.stringify(Object.assign({},q,{tete:0})),p.nom+' : autre chose que le visage a changé')}));
  console.log('sous contrat : '+(c.join(' ; ')||'aucun'));ok(c.length<=3,'trop de joueurs sous contrat changés');
  const tetes=S=>[...new Set([].concat(...S.teams.map(T=>T.joueurs.map(p=>p.id+':'+p.tete))))].sort().join();ok(tetes(V)===tetes(S),'l’écran et le serveur ne montrent pas les mêmes visages');
  let m=0;const d=(a,b)=>{(a||[]).forEach((p,k)=>{if(b[k]&&p.tete!==b[k].tete)m++})};d(A.marche,S.marche);d(A.draftE&&A.draftE.vivier,S.draftE&&S.draftE.vivier);A.teams.forEach((T,i)=>d(T.gest&&T.gest.marcheP,S.teams[i].gest&&S.teams[i].gest.marcheP));console.log('à recruter : '+m+' visages rajeunis');
  const s2=JSON.stringify(S);M.rajeunirVisages(S);ok(JSON.stringify(S)===s2,'une seule fois')}
/* 28/12 : une tête ne sert pas pour deux (Évandra elfe_fs7, Mirelle elfe_fs9) */
if(F&&fs.existsSync(F)){const S=JSON.parse(fs.readFileSync(F,'utf8')).etat;S.visagesV1=1;const qui=()=>{const o={};(function w(x){if(Array.isArray(x))x.forEach(w);else if(x&&typeof x==='object'){if(x.nom&&x.tete&&x.id!==undefined&&/^elfe_fs[79]$/.test(x.tete))(o[x.tete]=o[x.tete]||new Set()).add(x.nom);Object.values(x).forEach(w)}})(S);return Object.keys(o).sort().map(k=>k+':'+[...o[k]].join('+')).join(' ')};
  console.log('avant '+qui());M.rajeunirVisages(S);console.log('après '+qui());ok(!/\+/.test(qui()),'une tête sert encore pour deux : '+qui())}
if(ko.length){console.log('ÉCHEC ('+ko.length+')\n- '+ko.slice(0,20).join('\n- '));process.exit(1)}console.log('OK : '+n+' vérifications');
