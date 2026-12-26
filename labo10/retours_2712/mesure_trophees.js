// node labo10/retours_2712/mesure_trophees.js [dossier] [parties] : effet de la nouvelle note sur la saison (solo, saison 1) : poste du joueur de la saison (meilleure
// moyenne, +3 à ses notes), de la révélation ; et empreinte de TOUS les scores de la saison (doit être la même avant et après).
const fs=require('fs'),path=require('path');const dir=path.resolve(process.argv[2]||path.join(__dirname,'../..')),N=+process.argv[3]||30;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn s=>eval(s)')();
const A={},B={};let sig='',som=0,nb=0;for(let g=1;g<=N;g++){E('R=graine('+g+')');const S=E('nouvellePartie')('T',['humain','orque','nain','elfe'][g%4]);E('courant')(S);while(S.phase==='saison'&&!S.fini){E('choisirTitulaires')(S.teams[0]);E('jouerJournee')(S)}
  sig+=JSON.stringify((S.hist||[]).map(h=>h.sc));
  const J=[];S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.snb>=5)J.push([p.sn/p.snb,p])}));J.sort((a,b)=>b[0]-a[0]);if(J[0]){A[J[0][1].poste]=(A[J[0][1].poste]||0)+1;som+=J[0][0];nb++}const r=J.find(x=>(x[1].age||30)<=21);if(r)B[r[1].poste]=(B[r[1].poste]||0)+1}
let h=0;for(let i=0;i<sig.length;i++)h=Math.imul(h^sig.charCodeAt(i),16777619)>>>0;
console.log(N+' saisons · empreinte des scores '+h+' · joueur de la saison',JSON.stringify(A),'moyenne',(som/nb).toFixed(2),'· révélation',JSON.stringify(B));
