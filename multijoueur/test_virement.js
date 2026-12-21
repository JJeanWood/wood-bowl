/* 21/12 (Juju) : un virement du commissaire (happening « don ») est immédiat, même à l'intersaison. node multijoueur/test_virement.js [fichier de ligue] */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+'\nreturn {ev:s=>eval(s)};')();
const ev=E.ev;let ko=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)ko++};
const fich=process.argv[2];let S;
if(fich&&fs.existsSync(fich))S=JSON.parse(fs.readFileSync(fich,'utf8')).etat;
else{S=ev('nouvelleLigue')({nom:'T',taille:6,reglages:{},clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,pseudo:'a'+i,peuple:'humain',couleur:'#123456'}))});ev('depouillerDraft')(S,[]);ev('depouillerDraft')(S,[])}
ev('courant')(S);const T=ev('humains')(S)[0],G=ev('G'),hap=ev('happening');
const essai=(nom,o)=>{Object.assign(S,o);const av=T.or;const m=hap(S,T,{k:'don',po:37,titre:'Pour la peine',texte:'Merci !'});const g=G(S,T),v=(g.virements||[]).slice(-1)[0];
  ok(!m&&T.or===av+37&&v&&v.po===37&&!(g.evt&&g.evt.k==='collecte'&&g.evt.po===37),nom+' : +37 po tout de suite ('+av+' → '+T.or+'), rien à accepter, noté au courrier');
  ok((g.lignesGaz||[]).some(l=>/VIREMENT : 37 po/.test(l)),nom+' : une ligne dans sa gazette')};
essai('intersaison',{phase:'inter',fini:true});
essai('pendant la saison',{phase:'saison',fini:false,jour:4});
essai('fin de saison',{phase:'saison',fini:true});
{const a=T.or;hap(S,T,{k:'don',po:9999});ok(T.or===a+500,'montant borné (500 po au plus)')}
console.log(ko?'ÉCHEC : '+ko+' problème(s)':'OK : virements du commissaire immédiats (intersaison, saison, fin de saison)');process.exit(ko?1:0);
