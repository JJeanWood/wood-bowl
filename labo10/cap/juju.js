/* Courbe de Juju (19/12) : node juju.js dossier — tableau S0, S1…S10, S12, S15 pour les ligues neuves simulées par sim.js
   (effectif, titulaires, % or, % mythril, mythril par club d'ami, légendes par club d'ami, nouvelles légendes maison par saison, meilleur joueur),
   âge des joueurs ≥ 85 et ≥ 90, compétitivité (premiers différents, remontées). Notes au poste des amis, sans les légendes. */
const fs=require('fs');const dir=process.argv[2];
const R=fs.readdirSync(dir).filter(f=>/^r\d+\.json$/.test(f)).map(f=>{try{return JSON.parse(fs.readFileSync(dir+'/'+f,'utf8'))}catch(e){return null}}).filter(Boolean);
const moy=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:0,f1=x=>(Math.round(x*10)/10).toFixed(1).replace('.',',');
const NS=Math.min(...R.map(r=>r.photos.filter(P=>P.quand==='fin').length));
console.log('ligues',R.length,'saisons',NS,'erreurs',R.reduce((s,r)=>s+r.ev.erreurs.length,0));R.forEach(r=>r.ev.erreurs.slice(0,1).forEach(e=>console.log('  ',r.seed,e.slice(0,300))));
const cles=[['S0',P=>P.saison===1&&P.quand==='debut']];for(let s=1;s<=NS;s++)cles.push(['S'+s,P=>P.saison===s&&P.quand==='fin']);
const voulu=['S0','S1','S2','S3','S4','S5','S6','S7','S8','S9','S10','S12','S15'];
console.log('| Moment | Effectif | Titulaires | Titulaires du 1er club | % or | % mythril | Mythril / club d\'ami | Légendes / club d\'ami | Nouvelles légendes maison (ligue, saison) | Meilleur joueur (max) | Âge ≥85 | Âge ≥90 |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
const res={};let prevLeg=null;
for(const [k,fn] of cles){const Ps=R.map(r=>r.photos.find(fn));if(Ps.some(x=>!x))continue;
  const all=[],tit=[],best=[],mx=[],a85=[],a90=[];let c80=0,c90=0,leg=0,newLeg=0;
  Ps.forEach((P,i)=>{let m=0;const tc=[];P.clubs.forEach(C=>{if(!C.h)return;leg+=C.joueurs.filter(j=>j.leg).length;const J=C.joueurs.filter(j=>!j.leg);
    const t=J.filter(j=>j.tit).map(j=>j.n);if(t.length)tc.push(moy(t));
    J.forEach(j=>{all.push(j.n);if(j.tit)tit.push(j.n);m=Math.max(m,j.n);if(j.n>=80&&j.n<90)c80++;if(j.n>=90){c90++;a90.push(j.age)}if(j.n>=85)a85.push(j.age)})});
    mx.push(m);best.push(Math.max(...tc));
    const tot=Object.values(P.legM||{}).reduce((a,b)=>a+b,0);newLeg+=tot});
  const nl=newLeg/Ps.length;const d=prevLeg==null?nl:nl-prevLeg;prevLeg=nl;
  const L={moy:moy(all),tit:moy(tit),best:moy(best),or:100*c80/all.length,my:100*c90/all.length,myc:c90/Ps.length/6,leg:leg/Ps.length/6,nleg:d,cumLeg:nl,mx:moy(mx),mxx:Math.max(...mx),a85:moy(a85),a90:moy(a90),v85:a85.filter(a=>a>=30).length/Math.max(1,a85.length)*100,n85:a85.length/Ps.length/6};res[k]=L;
  if(voulu.includes(k))console.log('| '+k+' | '+f1(L.moy)+' | **'+f1(L.tit)+'** | '+f1(L.best)+' | '+f1(L.or)+' | '+f1(L.my)+' | '+f1(L.myc)+' | '+f1(L.leg)+' | '+f1(L.nleg)+' | '+f1(L.mx)+' ('+L.mxx+') | '+(a85.length?f1(L.a85)+' ('+Math.round(L.v85)+' % ≥30 ans)':'–')+' | '+(a90.length?f1(L.a90):'–')+' |')}
/* compétitivité */
const diff=R.map(r=>new Set(r.ev.premiers.slice(0,10)).size);const dom=R.filter(r=>{const c={};r.ev.premiers.slice(0,10).forEach(x=>c[x]=(c[x]||0)+1);return Math.max(...Object.values(c))>=6}).length;
let rem=0,n=0;R.forEach(r=>{for(let s=1;s<NS;s++){const a=r.photos.find(P=>P.saison===s&&P.quand==='fin'),b=r.photos.find(P=>P.saison===s+1&&P.quand==='fin');a.cl.slice(4).forEach(id=>{if(!a.clubs[id].h)return;n++;if(b.cl.indexOf(id)<4)rem++})}});
const ch=R.map(r=>new Set(r.ev.champions.slice(0,10).filter(x=>x!=null)).size);
console.log('\npremiers différents S1-10',f1(moy(diff)),'| un club premier ≥6 fois sur 10 :',dom+'/'+R.length,'| champions Semaine du Gourdin différents S1-10',f1(moy(ch)),'| remontées',f1(100*rem/n)+' %');
/* légendes maison par club d'ami à la fin */
{const k='S'+NS;const Ps=R.map(r=>r.photos.find(P=>P.saison===NS&&P.quand==='fin'));const parClub=[];Ps.forEach(P=>P.clubs.filter(C=>C.h).forEach(C=>parClub.push(C.joueurs.filter(j=>j.leg).length)));
 const h={};parClub.forEach(x=>h[x]=(h[x]||0)+1);console.log('légendes en activité par club d\'ami en fin de S'+NS+' :',JSON.stringify(h),'| promues au total par ligue :',f1(res[k].cumLeg))}
/* caisse */
{const o=[];R.forEach(r=>{const P=r.photos.find(P=>P.saison===Math.min(NS,10)&&P.quand==='fin');P.clubs.filter(C=>C.h).forEach(C=>o.push(C.or))});console.log('caisse moyenne des amis fin S'+Math.min(NS,10)+' :',Math.round(moy(o)))}
fs.writeFileSync(dir+'/juju.json',JSON.stringify(res));
