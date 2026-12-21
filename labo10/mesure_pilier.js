// Valeur d'un pilier : le MÊME joueur titulaire en Pilier ou en Cogneur. node pilier.js [N] [dossier]
const fs=require('fs');const N=+process.argv[2]||100,dir=process.argv[3]||'.';
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvellePartie,courant,choisirTitulaires,graine,simMatch,setR:f=>{R=f},migrer:typeof migrer!=="undefined"?migrer:null};')();
const base=()=>({consigne:'normal',plan:1,tactique:'equilibre',ordres:{}});
const pts=(sc,k)=>sc[k]>sc[1-k]?1:sc[k]===sc[1-k]?.5:0;
function mesure(js,hote,pid,adv){let a=0,b=0,n=0;
  for(const poste of ['Pilier','Cogneur'])for(const o of adv)for(let s=0;s<N;s++)for(const dom of [0,1]){const S=JSON.parse(js);E.courant(S);const T=S.teams[hote],p=T.joueurs.find(x=>x.id===pid);p.poste=poste;
    E.setR(E.graine(1000+s*7+o*31+dom));const A=dom?S.teams[o]:T,B=dom?T:S.teams[o];const r=E.simMatch(S,A,B,[base(),base()]);const v=pts(r.score,dom);if(poste==='Pilier'){a+=v;n++}else b+=v}
  return{pilier:+(100*a/n).toFixed(1),cogneur:+(100*b/n).toFixed(1),ecart:+(100*(a-b)/n).toFixed(1)}}
const out={};
// 1) la vraie ligue
{const x=JSON.parse(fs.readFileSync('/mnt/user-data/uploads/de2f9296-wood-bowl-la-ligue-hein-2026-12-17.json','utf8'));let S=x.etat;E.courant(S);
  S.teams.forEach(T=>{E.choisirTitulaires(T)});
  for(const nom of ['pigeons','Tataneurs']){const h=S.teams.findIndex(T=>T.nom.toLowerCase().includes(nom.toLowerCase()));const T=S.teams[h];
    const pil=T.joueurs.filter(p=>p.poste==='Pilier'&&!p.mort);pil.forEach(p=>{p.titulaire=true;p.blesse=0;p.suspendu=0});
    // une seule fois le pilier le plus fort ; l'autre (s'il y en a) reste pilier
    const p=pil.sort((a,b)=>b.f-a.f)[0];const tit=T.joueurs.filter(q=>q.titulaire&&!q.mort);while(tit.length>6){const q=tit.find(q=>q!==p&&q.poste!=='Pilier'&&q.titulaire);q.titulaire=false;tit.splice(tit.indexOf(q),1)}
    const adv=S.teams.map((_,i)=>i).filter(i=>i!==h);
    out[T.nom]=Object.assign({titulaires:T.joueurs.filter(q=>q.titulaire&&!q.mort).map(q=>q.poste).join(',')},mesure(JSON.stringify(S),h,p.id,adv))}}
// 2) des équipes de test : un cogneur du club devient pilier
for(const sd of [3,4]){E.setR(E.graine(sd));const S=E.nouvellePartie('Test',['orque','nain','humain','elfe'][sd%4]);E.courant(S);S.teams.forEach(T=>E.choisirTitulaires(T));
  for(const h of [2,3,4]){const T=S.teams[h],tit=T.joueurs.filter(p=>p.titulaire&&!p.mort);const c=tit.filter(p=>p.poste==='Cogneur').sort((a,b)=>b.f-a.f)[0];if(!c)continue;
    const adv=S.teams.map((_,i)=>i).filter(i=>i!==h).slice(0,4);out['test'+sd+'-'+T.nom]=mesure(JSON.stringify(S),h,c.id,adv)}}
console.log(JSON.stringify(out,null,1));
