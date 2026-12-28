// 28/12 : le prestige (solo et ligue) : payé, borné, public, sans effet sur un match. node multijoueur/test_prestige.js
const fs=require('fs');const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n')+'\nreturn{ev:s=>eval(s),setR:f=>{R=f}}')();const ev=E.ev;let n=0,ko=0;const ok=(b,t)=>{n++;if(!b){ko++;console.log('ÉCHEC',t)}};
const S=ev('nouvelleLigue')({nom:'T',taille:6,reglages:{},clubs:[0,1,2,3,4,5].map(i=>({nom:'FC '+i,pseudo:'a'+i,peuple:'humain',couleur:'#123456'}))});ev('courant')(S);ev('depouillerDraft')(S,[]);ev('depouillerDraft')(S,[]);
const T=S.teams[0],A=a=>ev('appliquerAction')(S,T,Object.assign({k:'prestige'},a));T.or=50;ok(A({o:'stade',nom:'Le Trou'}).erreur||!A({o:'stade',nom:'Le Trou'}).ok,'pas assez de po');T.or=2000;
ok(A({o:'stade',nom:'<b>Le Trou'}).ok&&T.prestige.stade==='bLe Trou'&&T.or===1940,'stade baptisé, texte nettoyé');ok(!A({o:'stade',nom:' '}).ok&&T.or===1940,'nom vide refusé sans payer');
for(let i=0;i<3;i++)ok(A({o:'statue',id:T.joueurs[i].id}).ok,'statue '+i);ok(!A({o:'statue',id:T.joueurs[3].id}).ok,'trois statues au plus');ok(T.or===1940-510,'prix des statues');
ok(A({o:'or'}).ok&&!A({o:'or'}).ok&&T.or===1080,'blason une seule fois');const V=ev('vuePour')(S,S.teams[1].id);ok(V.teams[0].prestige.or&&V.teams[0].prestige.statues.length===3,'visible par un autre ami');
console.log(n-ko+' / '+n);process.exit(ko?1:0);
