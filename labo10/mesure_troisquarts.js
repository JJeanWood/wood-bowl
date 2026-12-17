// Valeur d'un trois-quarts (17/12). node labo10/mesure_troisquarts.js [N] [dossier]
// 1) « même joueur » : un titulaire passe de son poste de spécialiste à trois-quarts (le reste ne bouge pas : le 3/4 reprend le trou qu'il laisse).
// 2) « trou » : le seul passeur (ou un coureur) est blessé ; le même remplaçant entre à son propre poste (hors du poste manquant : malus « sans passeur »), ou en trois-quarts aux notes équilibrées (même total).
const fs=require('fs');const N=+process.argv[2]||60,dir=process.argv[3]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,courant,choisirTitulaires,graine,simMatch,setR:f=>{R=f},etatsDe,onzeDe};')();
const base=()=>({consigne:'normal',plan:1,tactique:'equilibre',ordres:{}});
const pts=(sc,k)=>sc[k]>sc[1-k]?1:sc[k]===sc[1-k]?.5:0;
function duel(js,hote,adv,prep){const r={};for(const [nom,f] of Object.entries(prep)){let a=0,n=0;
  for(const o of adv)for(let s=0;s<N;s++)for(const dom of [0,1]){const S=JSON.parse(js);E.courant(S);const T=S.teams[hote];f(T);
    E.setR(E.graine(1000+s*7+o*31+dom));const A=dom?S.teams[o]:T,B=dom?T:S.teams[o];const x=E.simMatch(S,A,B,[base(),base()]);a+=pts(x.score,dom);n++}
  r[nom]=100*a/n}return r}
const clubs=[];
{const x=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json','utf8'));const S=x.etat;E.courant(S);S.teams.forEach(T=>{T.joueurs.forEach(p=>{p.blesse=0;p.suspendu=0;p.conge=0});E.choisirTitulaires(T)});
  S.teams.forEach((T,h)=>{if(T.humain&&h<4)clubs.push([JSON.stringify(S),h,S.teams.map((_,i)=>i).filter(i=>i!==h).slice(0,4),T.nom])})}
for(const sd of [3,4,5]){E.setR(E.graine(sd));const S=E.nouvellePartie('Test',['orque','nain','humain','elfe'][sd%4]);E.courant(S);S.teams.forEach(T=>E.choisirTitulaires(T));
  for(const h of [1,2,3,4,5])if(!S.teams[h].style||h===2)clubs.push([JSON.stringify(S),h,S.teams.map((_,i)=>i).filter(i=>i!==h).slice(0,4),'test'+sd+'-'+S.teams[h].nom])}
const R1=[],R2=[];
for(const [js,h,adv,nom] of clubs){const S=JSON.parse(js),T=S.teams[h];const tit=T.joueurs.filter(p=>p.titulaire&&!p.mort);
  // 1) même joueur : le meilleur coureur et le meilleur cogneur titulaires, l'un après l'autre
  for(const po of ['Coureur','Cogneur','Passeur']){const p=tit.filter(q=>q.poste===po).sort((a,b)=>b.f+b.v+b.t-a.f-a.v-a.t)[0];if(!p)continue;
    const r=duel(js,h,adv,{spe:T=>{},tq:T=>{T.joueurs.find(q=>q.id===p.id).poste='Trois-quarts'}});R1.push(r.tq-r.spe);console.log('1',nom,po,p.nom,'spé',r.spe.toFixed(1),'3/4',r.tq.toFixed(1),'écart',(r.tq-r.spe).toFixed(1))}
  // 2) trou au passeur : le passeur titulaire est blessé ; un remplaçant au même niveau (même total de notes) entre, façonné en passeur (spécialiste), en trois-quarts (notes égales) ou en cogneur (hors poste : malus « sans passeur »)
  if(!T.style){const po='Passeur';const abs=tit.filter(q=>q.poste===po);const banc=T.joueurs.filter(q=>!q.titulaire&&!q.mort&&q.poste!=='Pilier'&&!q.leg).sort((a,b)=>b.f+b.v+b.t-a.f-a.v-a.t)[0];
    if(abs.length===1&&banc){const m=Math.round((banc.f+banc.v+banc.t)/3);
    const mk=(poste,d)=>T=>{T.joueurs.find(q=>q.id===abs[0].id).blesse=3;const b=T.joueurs.find(q=>q.id===banc.id);b.poste=poste;b.titulaire=true;b.f=m+d[0];b.v=m+d[1];b.t=m+d[2]};
    const S2=JSON.parse(js);const T2=S2.teams[h];mk('Cogneur',[13,-5,-8])(T2);const mal=E.etatsDe(T2,E.onzeDe(T2).tit).some(e=>e.id==='sanspas');
    const r=duel(js,h,adv,{spe:mk('Passeur',[-7,-2,9]),tq:mk('Trois-quarts',[0,0,0]),hors:mk('Cogneur',[13,-5,-8])});R2.push([r.tq-r.hors,r.spe-r.tq,r.spe-r.hors,!/^test/.test(nom)]);
    console.log('2',nom,'sans passeur, remplaçant de niveau',m,': passeur',r.spe.toFixed(1),'3/4',r.tq.toFixed(1),'cogneur hors poste',r.hors.toFixed(1),mal?'(malus « sans passeur » actif)':'(malus « sans passeur » masqué : un autre malus plus lourd, ou un style)')}}}
function MIN(po){return po==='Passeur'?1:2}
const moy=L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1);
console.log('MOYENNE 1) 3/4 − spécialiste (même joueur) :',moy(R1),'points de victoire sur',R1.length);
{const A=R2.filter(x=>x[3]);console.log('MOYENNE 2bis) clubs de la vraie ligue : 3/4 − hors poste',moy(A.map(x=>x[0])),'; passeur − 3/4',moy(A.map(x=>x[1])),'(sur',A.length+')')}
console.log('MOYENNE 2) trou au passeur : 3/4 − hors poste',moy(R2.map(x=>x[0])),'; passeur − 3/4',moy(R2.map(x=>x[1])),'; passeur − hors poste',moy(R2.map(x=>x[2])),'(sur',R2.length+')');
