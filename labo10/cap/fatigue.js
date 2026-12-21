/* 21/12 : la fatigue en solo. node fatigue.js [graines=40] [saisons=2]
   MODE=passif (entraînement « Conseillé », titulaires jamais touchés) | tourne (idem + « Faire tourner » chaque semaine) | jamais (jamais de repos)
   Plan et consigne : ceux de Barnabus dans les trois modes (seule la gestion de la fatigue change).
   EVAL='REPOS_K.joue=18' pour essayer un réglage. Sortie : % V/N/D, forme moyenne des titulaires au coup d'envoi, blessures subies par saison. */
const fs=require('fs'),path=require('path');const dir=process.env.DIR||path.join(__dirname,'../..');
const NG=+process.argv[2]||40,NS=+process.argv[3]||2,MODE=process.env.MODE||'passif';
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+`
return{ev:s=>eval(s),nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},onzeDe,choisirTitulaires,reglagesConseilles,appliquerRotation,prochainMatch};`)();
if(process.env.EVAL)E.ev(process.env.EVAL);
const moy=L=>(L=L.filter(x=>x===x),L.length?L.reduce((a,b)=>a+b,0)/L.length:NaN);
const par=[];for(let s=0;s<NS;s++)par.push({v:0,n:0,d:0,fo:[],bl:0,ia:[]});
const log=console.log;console.log=()=>{};
for(let g=1;g<=NG;g++){E.setR(E.graine(g*131+7));const S=E.nouvellePartie('Fatigue',['humain','orque','nain','elfe','gobelin'][g%5]);S.coachAuto=false;
  const T=S.teams[0];E.choisirTitulaires(T);
  for(let s=0;s<NS;s++){const P=par[s];let j=0;
    while(!S.fini&&S.phase==='saison'&&j++<60){
      try{const c=E.reglagesConseilles(S,T);S.choix.consigne=c.consigne;S.choix.tactique=c.tactique}catch(e){}
      if(MODE==='jamais'){S.entrMode='manuel';T.joueurs.forEach(p=>{if(!p.temp&&!p.mort&&(!p.entr||p.entr==='repos'))p.entr=['f','v','t'][p.id%3]})}
      if(MODE==='tourne')E.appliquerRotation(S,T);
      /* un titulaire mort ou parti : le trou se comble (comme le ferait n'importe qui) */
      if(E.onzeDe(T).tit.filter(p=>!p.temp).length<6)E.choisirTitulaires(T);
      const pm=E.prochainMatch(S,T);
      if(pm&&!S.po){P.fo.push(moy(E.onzeDe(T).tit.filter(p=>!p.temp).map(p=>p.forme)));P.ia.push(moy(E.onzeDe(pm.adv).tit.filter(p=>!p.temp).map(p=>p.forme)))}
      const g0=T.g,p0=T.p,j0=T.j,bl0=T.joueurs.filter(p=>p.blesse>0).length;
      E.jouerJournee(S);
      if(T.j>j0){if(T.g>g0)P.v++;else if(T.p>p0)P.d++;else P.n++}
      P.bl+=Math.max(0,T.joueurs.filter(p=>p.blesse>0).length-bl0)}
    if(s<NS-1){try{if(S.phase!=='inter')E.passerIntersaison(S)}catch(e){}try{E.nouvelleSaison(S)}catch(e){}E.choisirTitulaires(T)}}}
log(MODE+(process.env.EVAL?' ['+process.env.EVAL+']':'')+' '+NG+' graines');
par.forEach((P,s)=>{const m=P.v+P.n+P.d;log(`S${s+1} | V ${(100*P.v/m).toFixed(1)} N ${(100*P.n/m).toFixed(1)} D ${(100*P.d/m).toFixed(1)} | forme tit ${moy(P.fo).toFixed(1)} (adv ${moy(P.ia).toFixed(1)}) | blessures/saison ${(P.bl/NG).toFixed(1)}`)});
