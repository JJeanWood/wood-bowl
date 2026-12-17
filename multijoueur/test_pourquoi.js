/* Cohérence du « Pourquoi ? » (lancer : node multijoueur/test_pourquoi.js [nbMatchs=500])
   Pour chaque match simulé et pour chaque camp, expliquerMatch() doit donner une phrase dont le titre, le fait cité et le résultat vont dans le même sens :
   - victoire → le fait avantage le vainqueur ; défaite → il avantage l'adversaire ;
   - « Match nul décevant » (vous étiez favoris) → le fait vous a desservi ; « Match nul arraché » → il vous a servi ;
   - le fait est vérifié sur les événements du match (qui a été expulsé, qui est sorti blessé, qui a marqué, qui a manqué ses occasions),
     et ses mots (« chez vous », « votre égalisation »…) désignent le bon camp ;
   - typographie : pas de « de un », « 1 buts », « expulsions … a coûté », pas de minuscule en tête de phrase. */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');
const N=+process.argv[2]||500;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const E=new Function('__LOG',src+'\nconst __sm=simMatch;simMatch=function(S,A,B,o){const r=__sm(S,A,B,o);if(__LOG.f)__LOG.f(S,A,B,o,r);return r};return{nouvellePartie,jouerJournee,nouvelleSaison,courant,choisirTitulaires,conseilEntr,graine,setR:f=>{R=f},expliquerMatch};');
const LOG={};const M=E(LOG);
let n=0,err=0,sansFait=0;const vus={};const ex=[];
const ko=(m,pq)=>{err++;if(err<=15)console.log('✗ '+m+'\n   '+pq.phrase)};
function verifie(S,res){
  for(const i of[0,1]){const o=1-i;let pq;try{pq=M.expliquerMatch(S,res,i)}catch(e){ko('exception '+e.message,{phrase:''});continue}if(!pq)continue;n++;
    const ph=pq.phrase,f=pq.fait,sc=res.score,r=sc[i]>sc[o]?'v':sc[i]<sc[o]?'d':'n';
    /* titre */
    const titre=/^Match nul décevant/.test(ph)?'decevant':/^Match nul arraché/.test(ph)?'arrache':/^Match nul/.test(ph)?'proches':/^(Victoire|Exploit)/.test(ph)?'v':/^(Défaite|Coup du sort)/.test(ph)?'d':'?';
    if(r==='v'&&titre!=='v'||r==='d'&&titre!=='d'||r==='n'&&!['decevant','arrache','proches'].includes(titre))ko('titre « '+titre+' » pour un résultat '+r,pq);
    if(titre==='decevant'&&!(pq.v>pq.d))ko('nul décevant sans être favori',pq);
    if(titre==='arrache'&&!(pq.d>pq.v))ko('nul arraché sans être outsider',pq);
    if(!f){sansFait++;continue}
    vus[titre+':'+f.k]=(vus[titre+':'+f.k]||0)+1;
    /* sens du fait */
    const veut=titre==='v'||titre==='arrache'?i:titre==='d'||titre==='decevant'?o:undefined;
    if(veut!==undefined&&f.pour!==veut)ko('fait « '+f.k+' » dans le mauvais sens (titre '+titre+')',pq);
    /* le fait sur les événements */
    const evs=f.evs||[];
    if(f.k==='rouge'&&!evs.every(e=>e.c===1-f.pour&&(e.k==='rouge'||e.k==='rouge2')))ko('expulsion du mauvais camp',pq);
    if(f.k==='blessure'&&!evs.every(e=>e.c===f.pour&&e.v))ko('blessé du mauvais camp',pq);
    if((f.k==='but'||f.k==='eclat'||f.k==='ouverture')&&!(evs.length&&evs.every(e=>e.c===f.pour)))ko('but du mauvais camp',pq);
    if(f.k==='manque'&&!evs.every(e=>e.c===1-f.pour&&e.k==='occasion'))ko('occasions du mauvais camp',pq);
    /* les mots du fait désignent le bon camp */
    const t=f.t;
    if(/\(chez vous\)|chez vous (vous|a|ont)|^vous avez fini à bout|^\d+ expulsions chez vous/.test(t)&&f.pour!==o)ko('« chez vous » pour un fait qui vous avantage',pq);
    if(/\(chez eux\)|chez eux|^ils ont fini à bout/.test(t)&&f.pour!==i)ko('« chez eux » pour un fait qui les avantage',pq);
    if(/^votre égalisation|^vous avez même mené/.test(t)&&f.pour!==i)ko('« votre » but compté pour eux',pq);
    if(/^leur égalisation|^ils ont même mené/.test(t)&&f.pour!==o)ko('« leur » but compté pour vous',pq);
    /* typographie */
    const tout=[ph,pq.verdict,pq.lecon,f.phrase,...pq.fac.map(x=>x.t),...pq.pend.map(x=>x.t)].filter(Boolean).join(' | ');
    const typo=tout.match(/\b[Dd]e (un|une|[AEÉÈIOUaeéèiou])|\b1 (buts|occasions|expulsions|fautes)\b|expulsions [^|.;]*? a (coûté|pesé|privé)|(^|[.!?] )\p{Ll}|\b[Dd]e (Le|Les) |\bà (Le|Les) |(^|[^\d,])0 (but|carton|adversaire|blessé|occasion|faute|expulsion|contre)|: 0 chez/u);
    if(typo)ko('typographie : « '+typo[0]+' »',{phrase:tout.slice(0,300)});
    /* un écart de forme minime n'est jamais présenté comme une cause */
    pq.fac.filter(x=>x.c==='forme').forEach(x=>{const m=x.t.match(/(\d+) chez vous, (\d+) chez eux/);if(m&&Math.abs(m[1]-m[2])<=3)ko('écart de forme minime présenté comme une cause',{phrase:x.t})});
    /* t7 : ordinaux, écart nul, favori à 50, nul arraché mais « vous avez mené », accord sorti/sortie */
    if(/\b1e minute/.test(tout))ko('« 1e minute » au lieu de « 1re »',{phrase:tout.slice(0,300)});
    if(/\((\d+) contre \1\)/.test(tout))ko('écart nul cité (« X contre X »)',{phrase:tout.slice(0,300)});
    {const m=ph.match(/favoris \((\d+) chances sur 100\)/);if(m&&+m[1]<55)ko('« favoris » à '+m[1]+' chances sur 100',pq)}
    if(titre==='arrache'&&/vous avez même mené/.test(ph))ko('nul arraché alors que vous meniez',pq);
    if(f.k==='blessure'&&/ est sortie? /.test(t)){const ev0=evs[0],k=ev0.c===0?1:0,T=S.teams[k===0?res.dom:res.ext],pj=T&&T.joueurs.find(q=>q.nom===ev0.v);
      if(pj&&(pj.sexe==='f')!==/ est sortie /.test(t))ko('accord « sorti(e) » faux pour '+ev0.v,pq);if(pj)vus['accord:'+(pj.sexe||'m')]=(vus['accord:'+(pj.sexe||'m')]||0)+1}
    if(ex.length<12&&r==='n')ex.push(ph);
  }
}
LOG.f=(S,A,B,o,r)=>{if(LOG.S===S&&n<2*N)verifie(S,r)};
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
for(let g=1;n<2*N&&g<60;g++){M.setR(M.graine(7000+g));const S=M.nouvellePartie('Test',races[g%6]);LOG.S=S;M.courant(S);
  for(let s=0;s<3&&n<2*N;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200&&n<2*N){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':M.conseilEntr(p)});M.choisirTitulaires(S.teams[0]);M.jouerJournee(S)}if(S.phase==='inter')M.nouvelleSaison(S)}}
console.log('Exemples de nuls :\n  '+ex.join('\n  '));
console.log('Faits retenus :',Object.entries(vus).sort((a,b)=>b[1]-a[1]).map(x=>x[0]+' '+x[1]).join(', '));
console.log((err?'✗ ':'✓ ')+n+' explications ('+(n/2)+' matchs vus des deux camps), '+err+' incohérence(s), '+sansFait+' sans fait');
process.exit(err?1:0);
