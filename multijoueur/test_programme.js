/* 25/12 (Juju) : le programme de la semaine (un travail par poste) et le protégé.
   node multijoueur/test_programme.js */
const fs=require('fs'),path=require('path'),R0=path.join(__dirname,'..');
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(path.join(R0,f),'utf8')).join('\n');
const M=new Function(src+';return{nouvellePartie,jouerJournee,entrSelonMode,entrainer,G,graine,conseilEntr,progDepart,PROTEGE_K,ENTR,POSTE_IDS,setR:f=>{R=f}}')();
let ko=[];const ok=(c,m)=>{if(!c)ko.push(m)};
function partie(seed){M.setR(M.graine(seed));return M.nouvellePartie('Essai','nain')}
{ /* 1. le programme s'applique par poste ; les fatigués se reposent ; le protégé travaille ce qu'on lui dit */
  const S=partie(3),T=S.teams[0],g=M.G(S,T);
  g.entrMode='prog';g.entrProg=M.progDepart(T);g.entrProg.Cogneur='v';g.entrProg.Coureur='t';
  T.joueurs.forEach(p=>{p.forme=90});const fat=T.joueurs.find(p=>p.poste==='Cogneur');fat.forme=40;
  const pr=T.joueurs.find(p=>p.poste==='Coureur');pr.forme=40;g.entrProt={id:pr.id,k:'f'};
  M.entrSelonMode(S,T);
  ok(fat.entr==='repos','un fatigué doit se reposer');
  ok(T.joueurs.filter(p=>p.poste==='Cogneur'&&p!==fat&&p.v<p.cap.v).every(p=>p.entr==='v'),'les cogneurs travaillent la vitesse');
  ok(T.joueurs.filter(p=>p.poste==='Coureur'&&p!==pr&&p.t<p.cap.t).every(p=>p.entr==='t'),'les coureurs travaillent l\'adresse');
  ok(pr.entr==='f'&&pr.protege===true,'le protégé travaille la force, même fatigué');
  ok(T.joueurs.filter(p=>p.protege).length===1,'un seul protégé');
  /* une note au plafond : le conseil prend le relais */
  const c=T.joueurs.find(p=>p.poste==='Cogneur'&&p!==fat);c.v=c.cap.v;M.entrSelonMode(S,T);ok(c.entr!=='v','au plafond, on ne travaille plus cette note');
  /* quitter le programme retire le protégé */
  g.entrMode='conseil';M.entrSelonMode(S,T);ok(!T.joueurs.some(p=>p.protege),'plus de protégé hors programme');
}
{ /* 2. le protégé progresse plus vite et se fatigue plus (moyenne sur beaucoup de séances identiques) */
  let gA=0,gB=0,fA=0,fB=0,n=0;
  for(let s=1;s<=400;s++){for(const prot of [false,true]){const S=partie(100+s),T=S.teams[0];T.joueurs.forEach(p=>{p.entr='repos'});const p=T.joueurs[0];p.forme=90;p.entr='f';p.f=Math.min(p.f,p.cap.f-12);if(prot)p.protege=true;
      const f0=p.f,fo=p.forme;M.setR(M.graine(5000+s));M.entrainer(T);if(prot){gB+=p.f-f0;fB+=fo-p.forme}else{gA+=p.f-f0;fA+=fo-p.forme}}n++}
  const rg=gB/gA;console.log('gain protégé / normal :',rg.toFixed(2),'· forme perdue par séance :',(fA/n).toFixed(1),'→',(fB/n).toFixed(1));
  ok(rg>1.2&&rg<1.8,'gain du protégé hors de la fourchette ('+rg.toFixed(2)+')');ok(fB>fA+n,'le protégé doit se fatiguer plus');
}
{ /* 3. une saison entière en programme, sans erreur, et le programme tient d'une journée à l'autre */
  const S=partie(7),T=S.teams[0],g=M.G(S,T);g.entrMode='prog';g.entrProg=M.progDepart(T);g.entrProt={id:T.joueurs[1].id,k:'v'};M.entrSelonMode(S,T);
  let j=0;try{while(!S.fini&&j<40){M.jouerJournee(S);j++}}catch(e){ko.push('saison : '+e.message)}
  ok(g.entrMode==='prog'&&g.entrProg&&Object.keys(g.entrProg).length>=3,'le programme est gardé');ok(j>=10,'saison trop courte ('+j+')');
}
console.log(ko.length?'ÉCHECS : '+ko.join(' | '):'OK : programme de la semaine et protégé');process.exit(ko.length?1:0);
