/* Lecture des saisons 2 simulées : node labo10/analyse/q2_analyse.js q2/labo_pilote.json [q2/autre.json ...] */
const fs=require('fs');
const moy=a=>a.reduce((x,y)=>x+y,0)/(a.length||1),pc=x=>Math.round(100*x)+' %';
function lire(f){const d=JSON.parse(fs.readFileSync(f,'utf8'));const R=d.res.filter(r=>!r.err);const n=d.noms.length;
  const S={f,bot:d.bot,variante:d.variante,dir:d.dir,N:R.length,erreurs:d.res.length-R.length,clubs:[]};
  const H=[0,1,2,3,4,5];const rangAmi=(cl,i)=>cl.filter(x=>H.includes(x)).indexOf(i)+1;
  for(let i=0;i<n;i++){const ra=R.map(r=>rangAmi(r.cl2,i)),ra1=R.map(r=>rangAmi(r.cl1,i));const r2=R.map(r=>r.cl2.indexOf(i)+1),r1=R.map(r=>r.cl1.indexOf(i)+1),p2=R.map(r=>(r.pts2.find(x=>x[0]===i)||[0,0])[1]);
    S.clubs.push({id:i,nom:d.noms[i],rang1:moy(r1),rang2:moy(r2),moitie:moy(r2.map(x=>x<=n/2?1:0)),premier:moy(r2.map(x=>x===1?1:0)),dernier:moy(r2.map(x=>x===n?1:0)),
      remonte:moy(R.map((r,k)=>r2[k]<r1[k]?1:0)),pts:moy(p2),force:moy(R.map(r=>r.force[i])),or:moy(R.map(r=>r.or[i])),
      podium:moy(r2.map(x=>x<=3?1:0)),rangAmi:H.includes(i)?moy(ra):null,rangAmi1:H.includes(i)?moy(ra1):null,moitieAmis:H.includes(i)?moy(ra.map(x=>x<=3?1:0)):null,premierAmis:H.includes(i)?moy(ra.map(x=>x===1?1:0)):null,remonteAmis:H.includes(i)?moy(ra.map((x,k)=>x<ra1[k]?1:0)):null,medOr:moy(R.map(r=>(r.med2[i]||[]).includes('or')?1:0))})}
  /* les 3 derniers de la saison 1 (classement réel actuel) */
  return S}
const fichiers=process.argv.slice(2);
const L=fichiers.map(lire);
L.forEach(S=>{console.log('\n== '+S.f+' ('+S.N+' saisons 2, '+S.bot+', variante '+S.variante+', moteur '+S.dir+(S.erreurs?', '+S.erreurs+' en erreur':'')+')');
  console.log('club                        | rang S1 | rang S2 moyen | 1re moitié | 1er | podium | dernier | remonte | pts S2 | note titulaires fin S2 | caisse fin S2');
  S.clubs.slice().sort((a,b)=>a.rang1-b.rang1).forEach(c=>console.log(c.nom.slice(0,27).padEnd(27)+' | '+c.rang1.toFixed(1).padStart(4)+'    | '+c.rang2.toFixed(1).padStart(4)+'          | '+pc(c.moitie).padStart(5)+'      | '+pc(c.premier).padStart(4)+' | '+pc(c.podium).padStart(5)+'  | '+pc(c.dernier).padStart(5)+'   | '+pc(c.remonte).padStart(5)+'   | '+c.pts.toFixed(1).padStart(5)+'  | '+c.force.toFixed(1).padStart(5)+'                  | '+Math.round(c.or)));
  console.log('Entre amis seulement (6 clubs) : rang S1 → rang S2 moyen | 3 premiers des amis | 1er des amis | remonte d\'au moins une place parmi les amis');
  S.clubs.filter(c=>c.rangAmi!==null).sort((a,b)=>a.rangAmi1-b.rangAmi1).forEach(c=>console.log('  '+c.nom.slice(0,27).padEnd(27)+' '+c.rangAmi1.toFixed(1)+' → '+c.rangAmi.toFixed(1)+' | '+pc(c.moitieAmis).padStart(5)+' | '+pc(c.premierAmis).padStart(5)+' | '+pc(c.remonteAmis).padStart(5)));
  const bas=S.clubs.filter(c=>c.rang1>=6),amisBas=S.clubs.filter(c=>[2,3].includes(c.id));
  console.log('Chiens + Chaos (7e et 8e de la saison 1) : rang S2 moyen '+moy(amisBas.map(c=>c.rang2)).toFixed(2)+', 1re moitié '+pc(moy(amisBas.map(c=>c.moitie)))+', titre '+pc(moy(amisBas.map(c=>c.premier))))});
if(L.length>1){console.log('\nComparaison (Chiens + Chaos : rang S2 moyen / 1re moitié / titre ; écart de rang S2 entre le 1er et le dernier amis de S1) :');
  L.forEach(S=>{const b=S.clubs.filter(c=>[2,3].includes(c.id)),h=S.clubs.filter(c=>[0,1,5].includes(c.id));
    console.log((S.variante+' / '+S.bot+' / '+(S.dir.includes('wbmain')?'appli (main)':'Labo')).padEnd(40)+' bas : '+moy(b.map(c=>c.rang2)).toFixed(2)+' (entre amis '+moy(b.map(c=>c.rangAmi)).toFixed(2)+', 3 premiers des amis '+pc(moy(b.map(c=>c.moitieAmis)))+')'+' / '+pc(moy(b.map(c=>c.moitie)))+' / '+pc(moy(b.map(c=>c.premier)))+'   haut (Guiboles, Pigeons, Tataneurs) : '+moy(h.map(c=>c.rang2)).toFixed(2)+' / '+pc(moy(h.map(c=>c.moitie)))+' / '+pc(moy(h.map(c=>c.premier)))+'   pts S2 : bas '+moy(b.map(c=>c.pts)).toFixed(1)+', Guiboles '+S.clubs[0].pts.toFixed(1)+', note fin S2 bas '+moy(b.map(c=>c.force)).toFixed(1)+' / Guiboles '+S.clubs[0].force.toFixed(1)+'   ('+S.N+')')})}
