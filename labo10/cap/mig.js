/* Partie solo commencée avec le code de l'appli (DIR_A, défaut /tmp/solo_main), sauvegardée après N saisons, rechargée (migrer) avec le code du Labo (dépôt) ou de l'appli.
   node mig.js [graines=10] [saisons avant=3] [saisons après=2] ; MODE=actif|coach ; PRONO=n */
const fs=require('fs'),path=require('path');
const charge=dir=>new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].filter(f=>fs.existsSync(dir+'/'+f)).map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+`
return{nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},getR:()=>R,notePoste,onzeDe,pronostic,migrer,choisirTitulaires,prixMarche,recruter,arriver,salaire,
 peutRecruter:typeof peutRecruter==='function'?peutRecruter:()=>true,MAXE:typeof MAX_EFFECTIF!=='undefined'?MAX_EFFECTIF:10,prochainMatch,reglagesConseilles:typeof reglagesConseilles==='function'?reglagesConseilles:null};`)();
const A=charge(process.env.DIR_A||'/tmp/solo_main'),L=charge(path.join(__dirname,'../..')),M=A;
const NG=+process.argv[2]||10,NA=+process.argv[3]||3,NB=+process.argv[4]||2,NP=process.env.PRONO===undefined?40:+process.env.PRONO,MODE=process.env.MODE||'actif';
const moy=X=>X.length?X.reduce((a,b)=>a+b,0)/X.length:NaN;
function saison(E,S,P,actif){const T=S.teams[0],tit=T=>E.onzeDe(T).tit.filter(p=>!p.temp&&!p.mort),nt=T=>moy(tit(T).map(p=>E.notePoste(p)));let j=0;
  while(!S.fini&&S.phase==='saison'&&j++<60){
    if(E.reglagesConseilles){S.coachAuto=true;try{const c=E.reglagesConseilles(S,T);S.choix.consigne=c.consigne;S.choix.tactique=c.tactique}catch(e){}}
    if(actif){for(let k=0;k<3;k++){const viv=T.joueurs.filter(p=>!p.mort&&!p.temp);if(viv.length>=Math.min(12,E.MAXE))break;
      const b=(S.marche||[]).map(p=>{const prix=E.prixMarche(S,p),pire=viv.filter(q=>q.poste===p.poste).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];return{p,prix,gain:E.notePoste(p)-(pire?E.notePoste(pire):40)}}).filter(x=>x.prix<=T.or-20&&x.gain>=2&&E.peutRecruter(S,T,x.p)).sort((a,b)=>b.gain-a.gain)[0];if(!b)break;
      const p=b.p;T.or-=b.prix;['vu','coeur','flou','demande','club','libre','promesse','pepite'].forEach(k=>delete p[k]);p.titulaire=false;if(!p.gratuit)p.sal=E.salaire(p);S.marche=S.marche.filter(x=>x!==p);E.arriver(p,b.prix);E.recruter(S,T,p)}
      if(!E.reglagesConseilles){T.joueurs.forEach(p=>{if(!p.temp)p.entr=p.forme<55?'repos':p.entr});E.choisirTitulaires(T)}}
    const pm=E.prochainMatch(S,T);if(pm&&P){if(NP){const R0=E.getR();const r=E.pronostic(S,S.choix,NP);E.setR(R0);if(r)P.pr.push(r.v)}const e=nt(T)-nt(pm.adv);if(!isNaN(e))P.ec.push(e)}
    const g0=T.g,p0=T.p,j0=T.j;E.jouerJournee(S);if(P&&T.j>j0){if(T.g>g0)P.v++;else if(T.p>p0)P.d++;else P.n++}}
  if(P)P.div.push(S.div);
  try{if(S.phase!=='inter')E.passerIntersaison(S)}catch(e){}try{E.nouvelleSaison(S)}catch(e){console.error('NS',e.message)}}
const res={main:[],labo:[]};for(let s=0;s<NB;s++){res.main.push({v:0,n:0,d:0,pr:[],ec:[],div:[]});res.labo.push({v:0,n:0,d:0,pr:[],ec:[],div:[]})}
for(let g=1;g<=NG;g++){A.setR(A.graine(g*97+11));const S=A.nouvellePartie('Ancien',['humain','orque','nain','elfe','gobelin'][g%5]);
  for(let s=0;s<NA;s++)saison(A,S,null,true);
  const txt=JSON.stringify(S);
  {const S2=JSON.parse(txt);A.setR(A.graine(g*7+1));A.migrer(S2);for(let s=0;s<NB;s++)saison(A,S2,res.main[s],MODE==='actif')}
  {const S2=JSON.parse(txt);L.setR(L.graine(g*7+1));L.migrer(S2);for(let s=0;s<NB;s++)saison(L,S2,res.labo[s],MODE==='actif')}}
for(const k of ['main','labo']){console.log(k+' (partie de l\'appli, '+NA+' saisons, puis '+MODE+')');res[k].forEach((P,s)=>{const m=P.v+P.n+P.d;console.log(`  +S${s+1} div ${moy(P.div).toFixed(1)} V ${(100*P.v/m).toFixed(0)} N ${(100*P.n/m).toFixed(0)} D ${(100*P.d/m).toFixed(0)} barre ${(100*moy(P.pr)).toFixed(0)} ≥85 ${(100*P.pr.filter(x=>x>=.85).length/P.pr.length).toFixed(0)}% écart ${moy(P.ec).toFixed(1)}`)})}
