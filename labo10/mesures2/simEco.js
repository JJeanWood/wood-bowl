// node simEco.js N SAIS profil  (profil: passif | conseil | actif)
globalThis.__MK=JSON.parse(process.env.MK||'{}');
const fs=require('fs');const dir=process.env.WB||'/home/claude/wt-moteur';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn {nouvellePartie,jouerJournee,nouvelleSaison,courant,conseilEntr,choisirTitulaires,graine,setR:f=>{R=f},prixMarche,notePoste,recruter,arriver,indemnite,ameliorerStade,STADE,STADE_IDS,nivStade,salaire,effectifPlein,masseSalariale,huissiers,G,rapportEclaireur:typeof rapportEclaireur!=="undefined"?rapportEclaireur:null,reglagesConseilles:typeof reglagesConseilles!=="undefined"?reglagesConseilles:null,TACTIQUES};')();
const N=+process.argv[2]||12,SAIS=+process.argv[3]||5,PR=process.argv[4]||'passif';const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
const out=[];let errs=0,achats=0,stade=0;
for(let g=1;g<=N;g++){E.setR(E.graine((+process.env.SEED||5000)+g));const S=E.nouvellePartie('Test',races[g%6]);E.courant(S);const moi=S.teams[0];let monte=0;
 for(let s=0;s<SAIS;s++){let guard=0;const div0=S.div||4;
  while(S.phase==='saison'&&!S.fini&&guard++<200){
   try{
   if(PR==='actif'&&!E.huissiers(S,moi)){const tit=moi.joueurs.filter(p=>!p.mort);
    const best=(S.marche||[]).map(p=>({p,prix:E.prixMarche(S,p)})).filter(x=>x.prix<=moi.or-40).map(x=>{const pire=tit.filter(q=>q.poste===x.p.poste).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];return Object.assign(x,{gain:E.notePoste(x.p)-(pire?E.notePoste(pire):40),pire})}).filter(x=>x.gain>=4).sort((a,b)=>b.gain-a.gain)[0];
    if(best){if(E.effectifPlein(moi,best.p)&&best.pire){const q=best.pire;moi.or+=E.indemnite(q);moi.joueurs=moi.joueurs.filter(x=>x!==q)}
     if(!E.effectifPlein(moi,best.p)){const p=best.p;moi.or-=best.prix;p.titulaire=false;p.sal=E.salaire(p);S.marche=S.marche.filter(x=>x!==p);E.arriver(p,best.prix);E.recruter(S,moi,p);achats++}}
    const k=E.STADE_IDS.map(k=>({k,c:E.STADE[k].cout[E.nivStade(moi,k)]})).filter(x=>x.c).sort((a,b)=>a.c-b.c)[0];
    if(k&&moi.or>k.c+80&&!E.ameliorerStade(S,k.k))stade++;}
   }catch(e){errs++;if(errs<3)console.error(e)}
   moi.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(moi);
   const ch=E.G(S,moi).choix;
   if(PR!=='passif'){if(E.reglagesConseilles){const r=E.reglagesConseilles(S,moi);ch.tactique=r.tactique;ch.consigne=r.consigne}else{const r=E.rapportEclaireur(S,moi);if(r){ch.tactique=r.conseil||'equilibre';ch.consigne=r.consigne?r.consigne.k:'normal'}}}
   E.jouerJournee(S)}
  const cl=S.teams.slice().sort((x,y)=>y.pts-x.pts);const rang=cl.indexOf(moi)+1;
  out.push({s:S.saison,or:moi.or,ia:S.teams.slice(1).map(t=>t.or),rang,div:div0,masse:E.masseSalariale(moi),deja:monte});
  if(S.phase==='inter'){E.nouvelleSaison(S);if((S.div||4)<div0)monte=1;out[out.length-1].monte=monte;out[out.length-1].divApres=S.div||4}}}
const by={};out.forEach(o=>{(by[o.s]=by[o.s]||[]).push(o)});const av=a=>(a.reduce((s,x)=>s+x,0)/a.length);
console.log('profil',PR,'parties',N);
Object.keys(by).forEach(s=>{const L=by[s];console.log(' saison',s,'or',av(L.map(o=>o.or)).toFixed(0),'(max',Math.max(...L.map(o=>o.or))+')','masse',av(L.map(o=>o.masse)).toFixed(0),'rang',av(L.map(o=>o.rang)).toFixed(1),'div jouée',av(L.map(o=>o.div)).toFixed(2),'| déjà monté au moins une fois',(100*av(L.map(o=>o.monte||0))).toFixed(0)+'%','| en div4 après',(100*av(L.map(o=>o.divApres===4?1:0))).toFixed(0)+'%','| IA or',av(L.map(o=>av(o.ia))).toFixed(0))});
console.log(' achats',achats,'stade',stade,'erreurs',errs);
