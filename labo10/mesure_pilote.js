/* 18/12 (MAJ inter saison 1-2) : le pilote automatique. Ligue de 8 (6 amis + 2 ordinateurs), une saison. Le club n° 0 est tenu par :
   - « ancien » : le pilote d'avant (Équilibré, consigne normale, composition et rotation automatiques) ;
   - « nouveau » : le pilote malin (rapport d'éclaireur sur les 4 derniers plans, rotation, prudente si fatigués) ;
   - « parfait » : un coach qui connaît le plan que l'adversaire va jouer ce soir et prend le meilleur plan contre lui (même composition que le pilote).
   Les 5 autres amis jouent leur plan favori une fois sur deux, sinon un plan de base au hasard, consigne au hasard.
   Mesure : points par match (3/1/0) et % de victoires du club n° 0. node labo10/mesure_pilote.js [nLigues] */
const fs=require('fs'),dir=require('path').join(__dirname,'..');
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{meilleurPlan,PILOTE_K,piloteAuto,nouvelleLigue,depouillerDraft,jouerJournee,humains,graine,setR:f=>{R=f},forceBat,schemasPossibles,onzeDe,tacPermise,prochainMatch,G,PLANS_BASE}')();
const N=+process.argv[2]||20;const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];const log=console.log;
function partie(seed,pol){E.setR(E.graine(seed));E.PILOTE_K.malin=pol!=='ancien';console.log=()=>{};
  const S=E.nouvelleLigue({nom:'P',taille:8,reglages:{amical:false},clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:PEUPLES[i],couleur:'#123456'}))});
  E.depouillerDraft(S,[]);E.depouillerDraft(S,[]);const H=E.humains(S),moi=H[0];
  const alea=E.graine(seed*31+7),fav={};H.forEach(T=>fav[T.id]=E.PLANS_BASE[Math.floor(alea()*5)]);
  const st={pts:0,v:0,n:0};
  while(S.phase==='saison'&&!S.fini){const j=S.jour;const O={};
    H.slice(1).forEach(T=>{O[T.id]={tactique:alea()<.5?fav[T.id]:E.PLANS_BASE[Math.floor(alea()*6)],consigne:['prudent','normal','brutal'][Math.floor(alea()*3)]}});
    if(pol==='parfait'){const pm=E.prochainMatch(S,moi);E.piloteAuto(S,moi);const g=E.G(S,moi);const adv=pm&&pm.adv;
      const eux=adv&&O[adv.id]?O[adv.id].tactique:null;
      if(eux){const P=E.onzeDe(moi).tit.filter(p=>!p.temp),x={dom:pm.dom,S,adv};O[moi.id]={tactique:E.meilleurPlan(moi,P,x,[eux],0)[0],consigne:g.choix.consigne}}}
    E.jouerJournee(S,O);if(S.jour===j&&S.phase==='saison')break;
    (S.hist||[]).filter(h=>h.s===S.saison&&h.j===j&&(h.d===moi.id||h.e===moi.id)).forEach(h=>{const k=h.d===moi.id?0:1,a=h.sc[k],b=h.sc[1-k];st.n++;if(a>b){st.v++;st.pts+=3}else if(a===b)st.pts++})}
  console.log=log;return st}
const tot={};['ancien','nouveau','parfait'].forEach(pol=>{const t={pts:0,v:0,n:0};for(let k=0;k<N;k++){const s=partie(900+k*13,pol);t.pts+=s.pts;t.v+=s.v;t.n+=s.n}tot[pol]=t});
console.log('ligues',N,Object.entries(tot).map(([k,t])=>k+' : '+(t.pts/t.n).toFixed(2)+' pt/match, '+Math.round(t.v/t.n*100)+' % de victoires ('+t.n+' matchs)').join(' | '));
