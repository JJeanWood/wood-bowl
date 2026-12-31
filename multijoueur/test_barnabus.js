/* Barnabus au pilote automatique : node multijoueur/test_barnabus.js
   Absent : derniers réglages repris deux fois, puis Barnabus gère (kiné, mercato si la caisse déborde) et tient son carnet ; rangé au retour. */
const fs=require('fs');const dir=process.argv[2]||'.';
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=()=>new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn {nouvelleLigue,depouillerDraft,depouillerMercato,jouerJournee,humains,graine,setR:f=>{R=f},G};')();
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}};
function partie(J,seed){J.setR(J.graine(seed));
  const S=J.nouvelleLigue({nom:'T',taille:6,reglages:{amical:false,marcheQuotidien:true},clubs:['humain','orque','nain','elfe'].map((p,i)=>({nom:'C'+i,pseudo:'p'+i,peuple:p,couleur:'#123'}))});
  J.depouillerDraft(S,[]);J.depouillerDraft(S,[]);const H=J.humains(S),T=H[0],g=J.G(S,T);T.or+=250;T.staff.prep=null;
  const present=T2=>({titulaires:T2.joueurs.filter(p=>p.titulaire).map(p=>p.id)});
  /* présent au 1er match, puis absent */
  J.depouillerMercato(S,[]);J.jouerJournee(S,{[T.id]:present(T)});
  for(let j=0;j<4;j++){J.depouillerMercato(S,[]);J.jouerJournee(S,{})}
  const B=g.barnabus||[];
  ok(B.filter(t=>t.includes('derniers réglages')).length===2,'deux matchs avec les derniers réglages repris');
  ok(B.some(t=>t.includes('j\'ai composé l\'équipe')),'puis Barnabus compose l\'équipe');
  ok(T.staff.prep&&B.some(t=>t.includes('embauché un kiné')),'il embauche un kiné');
  ok(B.some(t=>t.startsWith('Mercato :')),'il mise au mercato quand la caisse déborde');
  ok(T.or>=0,'sans dette ('+T.or+')');
  /* retour aux commandes */
  J.depouillerMercato(S,[]);J.jouerJournee(S,{[T.id]:present(T)});ok(!(g.barnabus||[]).length,'carnet rangé au retour');
  return JSON.stringify(S.teams.map(x=>[x.or,x.joueurs.map(p=>p.id)]))}
for(let s=1;s<=8;s++){const a=partie(E(),s),b=partie(E(),s);ok(a===b,'rejouable à l\'identique (graine '+s+')')}
console.log(err?'ÉCHECS : '+err:'Tout est bon : Barnabus reprend, gère, embauche, recrute, raconte, puis rend la main.');
process.exit(err?1:0);
