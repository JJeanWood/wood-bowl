/* Rythme du solo (19/12) : node solo.js [parties=12] — joueurs de 27 ans et moins présents au départ, gain de note au poste en fin de S1..S4, or/mythril fin S4.
   ANCIEN=1 : réglages du matin (frein [75..94], âges sans palier 31). */
const fs=require('fs');const dir=require('path').join(__dirname,'../..');const NP=+process.argv[2]||12;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},notePoste,PROG_K};')();
if(process.env.ANCIEN)Object.assign(E.PROG_K,{frein:[[75,1],[80,.8],[85,.6],[90,.4],[94,.25]],ages:[[22,1.25],[27,1],[29,.85],[99,.65]]});
const g=[[],[],[],[]];let or=0,my=0,n=0;
for(let k=1;k<=NP;k++){E.setR(E.graine(k*31+7));const S=E.nouvellePartie('Solo',['humain','orque','nain','elfe'][k%4]);const T=S.teams[0];
  const d={};T.joueurs.filter(p=>!p.leg&&p.age<=27).forEach(p=>d[p.id]=E.notePoste(p));
  for(let s=0;s<4;s++){let j=0;while(!S.fini&&j++<40)E.jouerJournee(S);T.joueurs.forEach(p=>{if(p.id in d)g[s].push(E.notePoste(p)-d[p.id])});
    if(s===3)T.joueurs.filter(p=>!p.leg).forEach(p=>{n++;const v=E.notePoste(p);if(v>=90)my++;else if(v>=80)or++});
    if(s<3){E.passerIntersaison(S);try{E.nouvelleSaison(S)}catch(e){}}}}
const m=L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1);
console.log((process.env.ANCIEN?'ancien':'nouveau')+' : gain fin S1..S4',g.map(m).join(' / '),'| or fin S4',Math.round(100*or/n)+' %','mythril',Math.round(100*my/n)+' %');
