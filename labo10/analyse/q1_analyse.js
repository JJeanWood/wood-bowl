/* Lecture des rejeux de la saison 1 (q1_rejouer.js) : node labo10/analyse/q1_analyse.js q1_main.json */
const d=JSON.parse(require('fs').readFileSync(process.argv[2]||__dirname+'/q1_main.json','utf8'));
const C=d.clubs,nC=C.length,M=d.matchs,N=d.N;
const pts=(p,c)=>c===0?3*p[0]+p[1]:3*p[2]+p[1],vic=(p,c)=>c===0?p[0]:p[2];
const z=()=>C.map(()=>0);
const trou=z(),pouv=z(),vtrou=z(),vpouv=z(),serr=C.map(()=>[0,0,0]),large=C.map(()=>[0,0,0]);
const reel=z(),xr=z(),plan=z(),leg=z(),force=z(),best=z(),worst=z(),act=z(),nM=z(),vleg=z(),vplan=z(),vbest=z(),spread=z(),nPl=z();
M.forEach(m=>[0,1].forEach(c=>{const id=c?m.e:m.d;nM[id]++;
  const r=m.sc[c]>m.sc[1-c]?3:m.sc[c]===m.sc[1-c]?1:0;reel[id]+=r;
  xr[id]+=pts(m.reel,c);plan[id]+=pts(m.reel,c)-pts(c?m.neutreE:m.neutreD,c);leg[id]+=pts(m.reel,c)-pts(c?m.sansLegE:m.sansLegD,c);
  vleg[id]+=vic(m.reel,c)-vic(c?m.sansLegE:m.sansLegD,c);vplan[id]+=vic(m.reel,c)-vic(c?m.neutreE:m.neutreD,c);
  force[id]+=pts(m.force,c);
  if(m.trouLegD){trou[id]+=pts(m.reel,c)-pts(c?m.trouLegE:m.trouLegD,c);pouv[id]+=pts(m.reel,c)-pts(c?m.sansPvE:m.sansPvD,c);vtrou[id]+=vic(m.reel,c)-vic(c?m.trouLegE:m.trouLegD,c);vpouv[id]+=vic(m.reel,c)-vic(c?m.sansPvE:m.sansPvD,c)}
  {const ec=m.sc[c]-m.sc[1-c],L=Math.abs(ec)<=1?serr[id]:large[id];L[ec>0?0:ec===0?1:2]++}
  const P=Object.values(m.plans[c]);if(P.length>1){const mx=Math.max(...P),mn=Math.min(...P),a=m.plans[c][(c?m.oE:m.oD).t];best[id]+=mx-(a!==undefined?a:mx);spread[id]+=mx-mn;nPl[id]++}}));
const f1=x=>(x>=0?'+':'')+x.toFixed(1),f0=x=>x.toFixed(1);
console.log('Rejeux : '+M.length+' matchs × '+N+' tirages, moteur '+d.dir);
console.log('\nclub                         | pts réels | attendus | chance | force pure (sans légende, plans neutres) | apport plans+consignes | apport légende(s) | plan parfait aurait ajouté');
C.forEach((T,i)=>console.log((T.court+(T.coach?' ('+T.coach+')':'')).padEnd(28)+' | '+String(reel[i]).padStart(4)+'      | '+f0(xr[i]).padStart(5)+'    | '+f1(reel[i]-xr[i]).padStart(5)+'  | '+f0(force[i]).padStart(5)+'                                   | '+f1(plan[i]).padStart(5)+'                  | '+f1(leg[i]).padStart(5)+'             | '+f1(best[i]).padStart(5)));
/* légende et plans en points de victoire par match */
console.log('\nEn points de victoire (chances de gagner un match, en points de pourcentage, moyenne par match) :');
C.forEach((T,i)=>console.log(T.court.padEnd(28)+' légende(s) '+f1(100*vleg[i]/nM[i])+'  |  ses choix de plan/consigne '+f1(100*vplan[i]/nM[i])+'  |  écart meilleur-pire plan possible (pts/match) '+(nPl[i]?f0(spread[i]/nPl[i]):'-')+'  | légendes : '+T.legendes.map(l=>l.nom+(l.perso?' (copain)':'')+' '+l.matchs+' m').join(', ')));
/* dispersion : saisons rejouées */
const sais=[];for(let k=0;k<N;k++){const p=z();M.forEach(m=>{const i=m.iss[k];if(i===0)p[m.d]+=3;else if(i===2)p[m.e]+=3;else{p[m.d]++;p[m.e]++}});sais.push(p)}
const moy=a=>a.reduce((x,y)=>x+y,0)/a.length,va=a=>{const m=moy(a);return moy(a.map(x=>(x-m)**2))};
const rangDe=(p,i)=>1+p.filter((x,j)=>x>p[i]||(x===p[i]&&j<i)).length;
const rgReel=C.map((T,i)=>rangDe(reel,i));
console.log('\nLa légende décomposée (pts sur la saison | points de victoire par match) : contre un titulaire moyen de la ligue au même poste / son pouvoir seul (mêmes notes sans pouvoir) / contre une place vide :');
C.forEach((T,i)=>{if(!T.legendes.length)return;console.log(T.court.padEnd(28)+' vs titulaire moyen '+f1(leg[i])+' | '+f1(100*vleg[i]/nM[i])+'   ;   pouvoir seul '+f1(pouv[i])+' | '+f1(100*vpouv[i]/nM[i])+'   ;   vs place vide '+f1(trou[i])+' | '+f1(100*vtrou[i]/nM[i]))});
if(d.legNotes)console.log('Notes au poste des légendes et de leur remplaçant moyen : '+d.legNotes.flat().map(l=>l.nom.split(' ')[0]+' '+l.note+' (remplaçant '+l.remplacant+')').join(', '));
console.log('\nMatchs serrés (0 ou 1 but d\'écart) et matchs nets, bilan V-N-D réel (indice de chance qui ne dépend pas des effectifs) :');
C.forEach((T,i)=>console.log(T.court.padEnd(28)+' serrés '+serr[i].join('-')+'  |  nets '+large[i].join('-')+'  |  buts '+T.bp+'-'+T.bc));
console.log('\nSaisons rejouées ('+N+') avec les mêmes effectifs et les mêmes plans :');
C.forEach((T,i)=>{const P=sais.map(s=>s[i]),Rg=sais.map(s=>rangDe(s,i));console.log(T.court.padEnd(28)+' pts '+f0(moy(P))+' ± '+Math.sqrt(va(P)).toFixed(1)+' | rang réel '+rgReel[i]+', rang moyen rejoué '+f0(moy(Rg))+' | 1er '+Math.round(100*Rg.filter(r=>r===1).length/N)+' % | dernier '+Math.round(100*Rg.filter(r=>r===nC).length/N)+' % | rang réel ou mieux '+Math.round(100*Rg.filter(r=>r<=rgReel[i]).length/N)+' %')});
const vReel=va(reel),vLuck=moy(C.map((T,i)=>va(sais.map(s=>s[i])))),vX=va(xr);
console.log('\nPart du hasard dans les écarts de points : variance des points réels '+f0(vReel)+', hasard pur (variance moyenne d\'un club d\'une saison rejouée à l\'autre) '+f0(vLuck)+' → '+Math.round(100*vLuck/vReel)+' % ; variance des points attendus '+f0(vX));
/* décomposition des points attendus : écart à la moyenne */
const mx=moy(xr),mf=moy(force);
console.log('\nDécomposition de l\'écart à la moyenne des points attendus (moyenne '+f0(mx)+') :');
C.forEach((T,i)=>console.log(T.court.padEnd(28)+' écart '+f1(xr[i]-mx)+' = force '+f1(force[i]-mf)+' + plans '+f1(plan[i])+' + légende '+f1(leg[i])+' + reste (interactions, plans adverses) '+f1(xr[i]-mx-(force[i]-mf)-plan[i]-leg[i])));
const sd=a=>Math.sqrt(va(a));
console.log('\nÉcart-type entre clubs : force '+f0(sd(force))+' pts, plans '+f0(sd(plan))+', légendes '+f0(sd(leg))+', chance '+f0(sd(C.map((T,i)=>reel[i]-xr[i])))+' (et hasard attendu '+Math.sqrt(vLuck).toFixed(1)+')');
console.log('\nComposition propre (titulaires de fin de saison) contre composition automatique, % de victoires moyen contre tous les adversaires :');
Object.entries(d.compo).forEach(([id,c])=>console.log(C[id].court.padEnd(28)+' propre '+(100*c.propre).toFixed(1)+' % | auto '+(100*c.auto).toFixed(1)+' % | écart '+f1(100*(c.propre-c.auto))));
console.log('\nArgent et installations :');
C.forEach((T,i)=>{const st=T.stade?Object.entries(T.stade).map(([k,v])=>k+' '+v).join(', '):'-';console.log(T.court.padEnd(28)+' caisse '+String(T.or).padStart(4)+' | dépensé au mercato '+String(T.dep||0).padStart(4)+' | prix payés pour l\'effectif '+String(T.cout).padStart(4)+' | salaires/match '+T.sal+' | installations '+st+' | staff '+JSON.stringify(T.staff))});
const cor=(a,b)=>{const ma=moy(a),mb=moy(b);let s=0,x=0,y=0;a.forEach((v,i)=>{s+=(v-ma)*(b[i]-mb);x+=(v-ma)**2;y+=(b[i]-mb)**2});return s/Math.sqrt(x*y)};
const Hm=C.map((T,i)=>i).filter(i=>C[i].humain);
console.log('Corrélations (6 amis) avec les points réels : dépenses au mercato '+cor(Hm.map(i=>C[i].dep||0),Hm.map(i=>reel[i])).toFixed(2)+', prix payés '+cor(Hm.map(i=>C[i].cout),Hm.map(i=>reel[i])).toFixed(2)+', niveaux d\'installations '+cor(Hm.map(i=>Object.values(C[i].stade||{}).reduce((a,b)=>a+b,0)),Hm.map(i=>reel[i])).toFixed(2)+', force pure '+cor(Hm.map(i=>force[i]),Hm.map(i=>reel[i])).toFixed(2));
