/* 18/12 (MAJ inter saison 1-2, mercato) : le power creep. Ligue de 8 (6 amis « acheteurs » + 2 ordinateurs), 3 saisons.
   Les amis achètent dès qu'un joueur (marché commun ou offre privée) dépasse de 3 points leur plus faible titulaire au poste, en gardant 40 po ;
   effectif plein : ils renvoient leur plus faible remplaçant. Mesure : niveau moyen des 10 meilleurs de chaque ami en fin de saison ; arrivées par club et par saison.
   node labo10/mesure_mercato.js [dossier du jeu] [nLigues] [saisons] */
const fs=require('fs');const dir=process.argv[2]||require('path').join(__dirname,'..');const N=+process.argv[3]||4,SAI=+process.argv[4]||3;
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{nouvelleLigue,depouillerDraft,depouillerMercato,jouerJournee,nouvelleSaison,humains,estH,graine,setR:f=>{R=f},notePoste,plancherDe,appliquerAction,G,effectifPlein:typeof effectifPlein==="function"?effectifPlein:null,MAX_EFFECTIF:typeof MAX_EFFECTIF!=="undefined"?MAX_EFFECTIF:14}')();
const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];
const niv=[],arr=[],mkt=[];const log=console.log;
for(let k=0;k<N;k++){E.setR(E.graine(500+k*37));console.log=()=>{};
  const S=E.nouvelleLigue({nom:'M',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:PEUPLES[i],couleur:'#123456'}))});
  E.depouillerDraft(S,[]);E.depouillerDraft(S,[]);
  const H=E.humains(S);
  const pire=(T,po)=>{const t=T.joueurs.filter(p=>!p.mort&&p.poste===po).map(p=>E.notePoste(p)).sort((a,b)=>b-a);return t.length>=2?t[1]:t.length?t[0]-5:0};
  const faire=()=>{const mises=[];H.forEach(T=>{
      (E.G(S,T).marcheP||[]).slice().forEach(p=>{if(E.notePoste(p)>=pire(T,p.poste)+3&&T.or-p.prixP>=40&&T.joueurs.length<E.MAX_EFFECTIF)E.appliquerAction(S,T,{k:'prive',id:p.id})});
      let budget=T.or-40;(S.marche||[]).filter(p=>!p.vente&&E.notePoste(p)>=pire(T,p.poste)+3).sort((a,b)=>E.notePoste(b)-E.notePoste(a)).slice(0,2).forEach(p=>{const m=Math.round(E.plancherDe(p)*1.3);if(m<=budget){budget-=m;mises.push({club:T.id,joueur:p.id,montant:m})}})});
    mkt.push((S.marche||[]).length);
    E.depouillerMercato(S,mises);
    H.forEach(T=>{while(T.joueurs.length>E.MAX_EFFECTIF-1){const q=T.joueurs.filter(p=>!p.titulaire&&!p.krom).sort((a,b)=>E.notePoste(a)-E.notePoste(b))[0];if(!q)break;T.joueurs=T.joueurs.filter(p=>p!==q)}})};
  for(let s=0;s<SAI;s++){const ids={};H.forEach(T=>ids[T.id]=new Set(T.joueurs.map(p=>p.id)));
    while(S.phase==='saison'&&!S.fini){faire();const j=S.jour;E.jouerJournee(S,{});if(S.jour===j&&S.phase==='saison')break}
    H.forEach(T=>{const top=T.joueurs.filter(p=>!p.mort&&!p.krom).map(p=>E.notePoste(p)).sort((a,b)=>b-a).slice(0,10);(niv[s]=niv[s]||[]).push(top.reduce((a,b)=>a+b,0)/top.length);
      (arr[s]=arr[s]||[]).push(T.joueurs.filter(p=>!ids[T.id].has(p.id)).length)});
    if(s<SAI-1){faire();E.nouvelleSaison(S)}}
  console.log=log}
const moy=L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1);
console.log('ligues',N,'| niveau moyen des 10 meilleurs (fin de saison) :',niv.map(moy).join(' / '),'| joueurs arrivés par club et par saison :',arr.map(moy).join(' / '),'| joueurs au marché commun par étape :',moy(mkt));
