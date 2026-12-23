/* 23/12 : LES POURCENTAGES DE LA GAZETTE SONT-ILS JUSTES ? (labo10/pronostics.md)
   1. victoire + nul + défaite = 100, toujours ;
   2. calculer un pronostic (barre « Vos chances », rapport de forces, explication d'après-match) ne change AUCUN match ;
   3. calibration sur des graines de VALIDATION (jamais celles du réglage : 1000-2299 en solo, 1-60 en ligue neuve, 1-120 sur la vraie ligue) :
      dans chaque tranche du registre assez fournie, annoncé − réel ≤ 3 points, à la marge d'échantillonnage près (2 écarts types) ;
   4. le bonus propre d'un plan ne pèse plus dans le pourcentage ; le pouvoir d'une légende, si.
   node multijoueur/test_pronostic.js          (≈ 2 min ; COURT=1 : sans la partie ligue) */
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const dir=path.join(__dirname,'..'),charge=require(path.join(dir,'labo10/prono/charge.js'));
let ko=0;const ok=(c,m)=>{if(!c){ko++;console.log('ÉCHEC : '+m)}else if(process.env.VERBEUX)console.log('ok : '+m)};
const NOMS=['nouvellePartie','jouerJournee','nouvelleSaison','courant','conseilEntr','choisirTitulaires','graine','pronostic','rapportForces','leviersPronostic','pctVND','chancesZ','CHANCES_K','POUVOIR_Z','simMatch','expliquerMatch','registreAgr','REG_TRANCHES','G'];

/* ---- 1. somme = 100 ---- */
{const {E}=charge(dir,[],NOMS);const al=E.graine(42);let mauvais=0;
  for(let k=0;k<20000;k++){const z=(al()-.5)*1.2,t=(al()-.3)*2,c=E.chancesZ(z,t,.7+al()*.3),p=E.pctVND(c);
    if(p.v+p.n+p.d!==100||p.v<0||p.n<0||p.d<0||Math.abs(p.v-c.v*100)>1.01||Math.abs(p.d-c.d*100)>1.01)mauvais++}
  ok(!mauvais,'pctVND : '+mauvais+' triplets sur 20 000 ne font pas 100 (ou s\'écartent de plus d\'un point de la courbe)');
  {const p=E.pctVND({v:.335,n:.33,d:.335});ok(p.v+p.n+p.d===100,'pctVND(33,5/33/33,5) = '+JSON.stringify(p))}}

/* ---- 2. le pronostic ne change aucun match ---- */
function partie(avecProno,seed){const {E}=charge(dir,[],NOMS);E.setR(E.graine(seed));const S=E.nouvellePartie('Test',['humain','orque','nain','elfe'][seed%4]);E.courant(S);
  for(let s=0;s<2;s++){while(S.phase==='saison'&&!S.fini){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);
      if(avecProno){E.pronostic(S,S.choix,12);E.rapportForces(S,S.choix);if(S.jour%5===0)E.leviersPronostic(S,S.choix,4)}
      E.jouerJournee(S)}if(S.phase==='inter')E.nouvelleSaison(S)}
  return JSON.stringify(S)}
for(const seed of[3,8]){const a=partie(false,seed),b=partie(true,seed);ok(a===b,'graine '+seed+' : la partie change quand on consulte « Vos chances » avant chaque match')}

/* ---- 3. calibration, graines de validation ---- */
function solo(g0,n){const {E,rows,REC}=charge(dir,[],NOMS.concat(['TACTIQUE_IDS','tacPermise','onzeDe']));
  for(let g=g0;g<g0+n;g++){REC.g=g;E.setR(E.graine(g*101+7));const alea=E.graine(g*31+5);const S=E.nouvellePartie('T',['humain','orque','nain','elfe','elfenoir','gobelin'][g%6]);E.courant(S);
    for(let s=0;s<2;s++){let garde=0;while(S.phase==='saison'&&!S.fini&&garde++<60){const T=S.teams[0];T.joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(T);
        if(alea()<.34){const P=E.TACTIQUE_IDS.filter(k=>{try{return E.tacPermise(T,k,E.onzeDe(T).tit)}catch(e){return false}});if(P.length)S.choix.tactique=P[Math.floor(alea()*P.length)]}
        if(alea()<.3)S.choix.consigne=['prudent','normal','normal','brutal'][Math.floor(alea()*4)];
        E.jouerJournee(S)}if(S.phase==='inter')E.nouvelleSaison(S)}}
  return rows}
function tranches(L,nom,nMin){const TR=[0,15,30,45,60,75,90,101];let pire=0;const lignes=[];
  for(const k of['v','n','d'])for(let x=0;x<TR.length-1;x++){const T=L.filter(r=>r[k]>=TR[x]&&r[k]<TR[x+1]);if(T.length<nMin)continue;
    const a=T.reduce((s,r)=>s+r[k],0)/T.length,b=100*T.filter(r=>r.r===k).length/T.length,se=100*Math.sqrt(Math.max(.01,b/100*(1-b/100))/T.length),e=a-b;
    lignes.push(k+' '+TR[x]+'-'+TR[x+1]+' : '+a.toFixed(1)+' → '+b.toFixed(1)+' ('+(e>=0?'+':'')+e.toFixed(1)+', n '+T.length+')');
    ok(Math.abs(e)<=3+2*se,nom+', '+({v:'victoire',n:'nul',d:'défaite'})[k]+' annoncée '+TR[x]+'-'+TR[x+1]+' % : annoncé '+a.toFixed(1)+', réel '+b.toFixed(1)+' (n '+T.length+', marge '+(3+2*se).toFixed(1)+')');pire=Math.max(pire,Math.abs(e))}
  console.log(nom+' : '+L.length+' lignes, pire écart '+pire.toFixed(1)+' point(s)');if(process.env.VERBEUX)lignes.forEach(l=>console.log('   '+l));return pire}
const S0=solo(70001,90).filter(r=>r.k==='ligue');
ok(S0.every(r=>r.v+r.n+r.d===100),'solo : un pourcentage de la gazette ne fait pas 100');
tranches(S0,'solo, tous les matchs de championnat',500);
tranches(S0.filter(r=>r.h),'solo, le club du joueur',250);
{const m=k=>S0.reduce((s,r)=>s+r[k],0)/S0.length,H=S0.filter(r=>r.h),mh=k=>H.reduce((s,r)=>s+r[k],0)/H.length,rh=k=>100*H.filter(r=>r.r===k).length/H.length;
  ok(Math.abs(mh('v')-rh('v'))<=3.5&&Math.abs(mh('d')-rh('d'))<=3.5,'solo, club du joueur : annoncé V/D '+mh('v').toFixed(1)+'/'+mh('d').toFixed(1)+' contre réel '+rh('v').toFixed(1)+'/'+rh('d').toFixed(1))}
if(!process.env.COURT){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wb_prono_'));const seeds=[90001,90002,90003,90004,90005,90006,90007,90008,90009,90010];
  const lancer=s=>new Promise(res=>{const p=cp.spawn(process.execPath,[path.join(dir,'labo10/prono/ligue.js'),String(s),'3'],{env:Object.assign({},process.env,{DIR:dir,SORTIE:path.join(tmp,'l'+s+'.json')}),stdio:'ignore'});p.on('exit',()=>res())});
  (async()=>{for(let k=0;k<seeds.length;k+=2)await Promise.all(seeds.slice(k,k+2).map(lancer));
    let L=[];seeds.forEach(s=>{try{L=L.concat(JSON.parse(fs.readFileSync(path.join(tmp,'l'+s+'.json'),'utf8')).rows)}catch(e){ok(false,'ligue '+s+' : simulation en échec')}});
    L=L.filter(r=>r.k==='ligue'&&r.h);ok(L.length>2000,'ligue : trop peu de matchs ('+L.length+')');ok(L.every(r=>r.v+r.n+r.d===100),'ligue : un pourcentage ne fait pas 100');
    tranches(L,'ligue neuve, clubs des amis',400);fs.rmSync(tmp,{recursive:true,force:true});fin()})()}
else fin();

/* ---- 4. le plan ne pèse plus, le pouvoir d'une légende pèse ---- */
function fin(){const {E}=charge(dir,[],NOMS);ok(E.CHANCES_K.plan===0,'CHANCES_K.plan devrait valoir 0 (bonus propre du plan hors du pourcentage)');
  E.setR(E.graine(11));const S=E.nouvellePartie('T','humain');E.courant(S);const gel=S.teams.map(T=>JSON.stringify(T));
  const joue=(tac,pv)=>{const A=JSON.parse(gel[0]),B=JSON.parse(gel[1]);if(pv){const p=A.joueurs.filter(q=>q.titulaire)[0];p.pv=pv}E.setR(E.graine(5));
    const r=E.simMatch(S,A,B,[{consigne:'normal',tactique:tac,plan:1},{consigne:'normal',tactique:'equilibre',plan:1}]);return E.expliquerMatch(S,r,0)};
  const e=joue('equilibre'),s=joue('sol');ok(e&&s&&e._b&&s._b,'expliquerMatch ne renvoie pas le z');
  if(e&&s&&e._b&&s._b){const planS=((s.fac||[]).find(f=>f.c==='plan')||{x:0}).x;
    ok(Math.abs(s._b.z-e._b.z)<.02,'jouer Au sol (attaque ×1,06 au coup d\'envoi) déplace encore le pourcentage : z '+e._b.z+' → '+s._b.z+' (plan affiché '+planS+')')}
  const d=joue('equilibre','delire');ok(d&&e&&d._b.z-e._b.z>.03,'le pouvoir « delire » devrait ajouter ≈ '+E.POUVOIR_Z.delire+' au z ('+(e&&e._b.z)+' → '+(d&&d._b.z)+')');
  console.log(ko?'\n'+ko+' ÉCHEC(S)':'\nPronostics : tout est bon (somme 100, aucun match changé, calibration sur graines de validation).');process.exit(ko?1:0)}
