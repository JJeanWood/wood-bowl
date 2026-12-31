// 31/12 (Juju) : un stage gratuit pour chaque ami, une fois, quoi qu'il soit arrivé à son cadeau ; et dix salaires au plus en ligue. node multijoueur/test_stage_offert.js
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(D,f),'utf8')).join('\n');
const ev=new Function(src+'\nreturn s=>eval(s)')();console.warn=()=>{};let ko=0;const v=(c,t)=>{console.log((c?'  ✓ ':'  ✗ ')+t);if(!c)ko++};
ev('R=graine(3)');const L=ev('nouvelleLigue')({nom:'T',taille:8,reglages:{},clubs:['A','B','C','D','E','F'].map(x=>({nom:'Club '+x,couleur:'#335577',peuple:'humain',pseudo:x}))});
ev('courant')(L);ev('depouillerDraft')(L,[]);if(L.phase==='draft')ev('depouillerDraft')(L,[]);
const H=L.teams.filter(T=>T.humain),g=T=>ev('G')(L,T),act=ev('appliquerAction');
ev('rangerMouvements')(L);v(H.every(T=>ev('bonStage')(L,T)===0)&&!L.stagesOfferts,'une ligue sans cadeau de Noël ne reçoit rien');
g(H[0]).cadeaux=[{id:'a',bon:'stage',s:0,ouvert:true}];g(H[0]).bonStage=0;g(H[1]).cadeaux=[{id:'b',bon:'stage',s:0}];g(H[2]).cadeaux=[{id:'c',bon:'stage',s:0,ouvert:true}];g(H[2]).bonStage=1;
const V=ev('vueClub')(L,H[0].id);v(V.club.gest.bonStage===1&&!L.stagesOfferts,'l\'écran montre le bon avant même le premier geste');
[0,1,2,3].forEach(i=>{const T=H[i];T.or=40;const p=T.joueurs.filter(p=>!ev('stageRefus')(L,T,p,'f')||1).filter(p=>!p.blesse&&!p.leg);const a=act(L,T,{k:'stage',v:'talent',id:p[0].id});
  const o=T.or,b=act(L,T,{k:'stage',v:'f',id:p[1].id});v(!a.erreur&&o===40&&!b.erreur&&T.or===10,['bon déjà utilisé','paquet fermé','bon en main','jamais eu de paquet'][i]+' : le premier stage est gratuit, le suivant se paie ('+(a.erreur||b.erreur||'')+T.or+' po)')});
v(L.stagesOfferts===1,'une seule fois');ev('rangerMouvements')(L);v(ev('bonStage')(L,H[0])===0,'pas de second bon');
const T=H[4];T.joueurs.forEach(p=>{p.sal=4;p.blesse=0});while(T.joueurs.length<14)T.joueurs.push(Object.assign({},T.joueurs[0],{id:9000+T.joueurs.length,sal:4}));
v(ev('masseSalariale')(T)===40,'14 joueurs à 4 po : dix salaires payés');T.joueurs.slice(0,6).forEach(p=>{p.blesse=2});v(ev('masseSalariale')(T)===32,'les blessés ne coûtent rien (8 valides)');
L.multi=false;L.enLigue=false;v(ev('masseSalariale')(T)===56,'le solo ne change pas');
console.log(ko?'ÉCHEC : '+ko:'OK : stage offert à tous, dix salaires au plus');process.exit(ko?1:0);
