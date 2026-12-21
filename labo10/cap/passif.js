/* Solo « joueur passif » (19/12) : node passif.js [graines=10] [saisons=3]
   DIR=<dossier du code> (défaut : le dépôt) ; MODE=coach (le coach automatique compose, comme une partie neuve) ou MODE=rien (rien ne bouge, jamais de repos).
   PRONO=n : barre « Vos chances » (pronostic à n tirages) avant chaque match (0 = pas de barre).
   Affiche par saison : division, rang, % V/N/D, barre moyenne, part des matchs où la barre ≥ 85/95 %, écart moyen de note (mes titulaires − titulaires adverses),
   forme moyenne de mes titulaires au coup d'envoi, blessures subies. */
const fs=require('fs'),path=require('path');const dir=process.env.DIR||path.join(__dirname,'../..');
const NG=+process.argv[2]||10,NS=+process.argv[3]||3,MODE=process.env.MODE||'coach',NP=process.env.PRONO===undefined?40:+process.env.PRONO;
const fichiers=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].filter(f=>fs.existsSync(dir+'/'+f));
const src=fichiers.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+`
return{ev:s=>eval(s),nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},getR:()=>R,notePoste,onzeDe,pronostic,
  choisirTitulaires,prixMarche,recruter,arriver,salaire,peutRecruter:typeof peutRecruter==='function'?peutRecruter:()=>true,MAXE:typeof MAX_EFFECTIF!=='undefined'?MAX_EFFECTIF:10,batT:typeof batT==='function'?batT:null,getOpts:S=>S.opts,ameliorerStade,nivStade,STADE,leviersPronostic:typeof leviersPronostic==='function'?leviersPronostic:null,coutPot:typeof coutPot==='function'?coutPot:null,conseilEntr:typeof conseilEntr==='function'?conseilEntr:null,prochainMatch:typeof prochainMatch==='function'?prochainMatch:null,
  reglagesConseilles:typeof reglagesConseilles==='function'?reglagesConseilles:null,
  compoCoach:typeof compoCoach==='function'?compoCoach:null,
  courant:typeof courant==='function'?courant:null};`)();
if(process.env.EVAL)E.ev(process.env.EVAL);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:NaN;
const tit=T=>E.onzeDe(T).tit.filter(p=>!p.temp&&!p.mort);
const noteT=T=>moy(tit(T).map(p=>E.notePoste(p)));
let NACH=0;const DUMP=[];const par=[];for(let s=0;s<NS;s++)par.push({v:0,n:0,d:0,pr:[],h85:0,h95:0,ec:[],fo:[],bl:0,div:[],rang:[],serie:0});
for(let g=1;g<=NG;g++){E.setR(E.graine(g*97+11));const S=E.nouvellePartie('Passif',['humain','orque','nain','elfe','gobelin'][g%5]);
  if(MODE==='coach'||MODE==='compo')S.coachAuto=true;
  const T=S.teams[0];
  for(let s=0;s<NS;s++){const P=par[s];P.div.push(S.div||4);let j=0,serie=0;
    while(!S.fini&&j++<60){
      if(S.phase!=='saison')break;
      if(MODE==='compo')S.coachAuto=true;if(MODE==='coach'&&E.reglagesConseilles){try{const c=E.reglagesConseilles(S,T);S.choix.consigne=c.consigne;S.choix.tactique=c.tactique}catch(e){}}
      if(MODE==='actif'){S.coachAuto=true;if(E.reglagesConseilles){try{const c=E.reglagesConseilles(S,T);S.choix.consigne=c.consigne;S.choix.tactique=c.tactique}catch(e){}}
        for(let k=0;k<3;k++){const viv=T.joueurs.filter(p=>!p.mort&&!p.temp);if(viv.length>=Math.min(12,E.MAXE))break;
          const b=(S.marche||[]).map(p=>{const prix=E.prixMarche(S,p),pire=viv.filter(q=>q.poste===p.poste).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];return{p,prix,gain:E.notePoste(p)-(pire?E.notePoste(pire):40)}})
            .filter(x=>x.prix<=T.or-20&&x.gain>=2&&E.peutRecruter(S,T,x.p)).sort((a,b)=>b.gain-a.gain)[0];if(!b)break;
          const p=b.p;T.or-=b.prix;['vu','coeur','flou','demande','club','libre','promesse','pepite'].forEach(k=>delete p[k]);p.titulaire=false;if(!p.gratuit)p.sal=E.salaire(p);S.marche=S.marche.filter(x=>x!==p);E.arriver(p,b.prix);E.recruter(S,T,p);NACH++}
        if(process.env.BATIR){for(const k of process.env.BATIR.split(',')){const n=E.nivStade(T,k),c=E.STADE[k].cout[n];if(c&&T.or>=c+20)E.ameliorerStade(S,k)}
          const C=S.candidats;for(const r of (process.env.STAFF||'prep').split(','))if(C&&C[r]){const cur=T.staff[r];const c=C[r].filter(x=>x.niv>(cur?cur.niv:-1)&&x.prime<=T.or-20).sort((a,b)=>b.niv-a.niv)[0];if(c){T.or-=c.prime;T.staff[r]=c;C[r]=C[r].filter(x=>x!==c)}}}
        if(!E.reglagesConseilles){T.joueurs.forEach(p=>{if(!p.temp)p.entr=p.forme<55?'repos':p.entr});E.choisirTitulaires(T)}}
      if(MODE==='levier'){S.coachAuto=true;if(E.reglagesConseilles){try{const c=E.reglagesConseilles(S,T);S.choix.consigne=c.consigne;S.choix.tactique=c.tactique}catch(e){}}
        if(E.leviersPronostic&&E.prochainMatch(S,T)){const R0=E.getR();for(let it=0;it<2;it++){const r=E.leviersPronostic(S,S.choix,+(process.env.NLEV||60));const top=r&&r.leviers[0];if(!top||!(top.dv>=.03)||!top.app)break;if(top.app.compo)E.choisirTitulaires(T);else Object.assign(S.choix,top.app);if(S.choix.pot&&E.coutPot&&T.or<E.coutPot(T,S))S.choix.pot=false}E.setR(R0)}}
      if(MODE==='jamais'){S.entrMode='manuel';T.joueurs.forEach(p=>{if(!p.temp&&!p.mort&&(!p.entr||p.entr==='repos'))p.entr=['f','v','t'][p.id%3]})}
      const pm=E.prochainMatch?E.prochainMatch(S,T):null;
      if(pm&&!S.po){if(NP){const R0=E.getR();const p=E.pronostic(S,S.choix,NP);E.setR(R0);if(p){(P.prg=P.prg||{})[g]=(P.prg[g]||[]).concat(p.v);P.pr.push(p.v);if(p.v>=.85)P.h85++;if(p.v>=.95)P.h95++}}
        P.ec.push(noteT(T)-noteT(pm.adv));P.fo.push(moy(tit(T).map(p=>p.forme)))}
      if(pm&&!S.po&&E.batT){const o=(S.opts||{})[pm.adv.id];if(o){const a=S.choix.tactique||'equilibre',b=o.tactique||'equilibre';P.lien=(P.lien||{c:0,x:0,m:0,cv:0,xv:0,mv:0});const k=E.batT(a,b)?'c':E.batT(b,a)?'x':'m';P.lien[k]++;P._k=k}}
      if(process.env.DUMP&&pm&&!S.po){const o=(S.opts||{})[pm.adv.id]||{};P._d={e:noteT(T)-noteT(pm.adv),b:P.pr[P.pr.length-1],k:P._k||'m',dom:pm.dom?1:0,div:S.div}}
      const g0=T.g,p0=T.p,n0=T.n,j0=T.j,bl0=T.joueurs.filter(p=>p.blesse>0).length;
      E.jouerJournee(S);
      if(T.j>j0){if(P._d){P._d.r=T.g>g0?1:T.p>p0?-1:0;DUMP.push(P._d);P._d=null}if(P._k&&T.g>g0)P.lien[P._k+'v']++;P._k=null;if(T.g>g0){P.v++;serie++;P.serie=Math.max(P.serie,serie)}else{serie=0;if(T.p>p0)P.d++;else P.n++}}
      P.bl+=Math.max(0,T.joueurs.filter(p=>p.blesse>0).length-bl0);
    }
    if(process.env.DET)console.log('graine',g,'barre',P.prg&&P.prg[g]?(100*moy(P.prg[g])).toFixed(0)+' min '+(100*Math.min(...P.prg[g])).toFixed(0):'-',S.teams[0].joueurs[0].race,'S'+(s+1),'div',S.div,'V-N-D',T.g+'-'+T.n+'-'+T.p,'eff',T.joueurs.length,'note',noteT(T).toFixed(1),'IA',moy(S.teams.slice(1).map(noteT)).toFixed(1));const cl=S.teams.slice().sort((a,b)=>b.pts-a.pts||(b.bp-b.bc)-(a.bp-a.bc));P.rang.push(cl.indexOf(T)+1);
    if(s<NS-1){try{if(!S.inter&&S.phase!=='inter')E.passerIntersaison(S)}catch(e){}try{E.nouvelleSaison(S)}catch(e){console.error('nouvelleSaison',e.message)}}}}
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,JSON.stringify(DUMP));console.log('achats/partie',(NACH/NG).toFixed(1));console.log(path.basename(path.resolve(dir))+' MODE='+MODE+' '+NG+' graines');
console.log('S | div moy | rang moy | %V %N %D | barre moy | ≥85 | ≥95 | écart note | forme tit | bless./club | plus longue série');
par.forEach((P,s)=>{const m=P.v+P.n+P.d;console.log(`S${s+1} | ${moy(P.div).toFixed(1)} | ${moy(P.rang).toFixed(1)} | ${(100*P.v/m).toFixed(0)} ${(100*P.n/m).toFixed(0)} ${(100*P.d/m).toFixed(0)} | ${P.pr.length?(100*moy(P.pr)).toFixed(0):'-'} | ${P.pr.length?(100*P.h85/P.pr.length).toFixed(0)+'%':'-'} | ${P.pr.length?(100*P.h95/P.pr.length).toFixed(0)+'%':'-'} | ${moy(P.ec).toFixed(1)} | ${moy(P.fo).toFixed(0)} | ${(P.bl/NG).toFixed(1)} | ${P.serie}`+(P.lien?` | contre ${P.lien.c} (${(100*P.lien.cv/P.lien.c).toFixed(0)}%V) contré ${P.lien.x} (${(100*P.lien.xv/P.lien.x).toFixed(0)}%V) neutre ${P.lien.m} (${(100*P.lien.mv/P.lien.m).toFixed(0)}%V)`:''))});
