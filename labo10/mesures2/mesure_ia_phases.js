/* Mesure de l'effet des clubs de l'ordinateur dans une ligue de 8 (6 amis au pilote automatique + 2 ordinateurs).
   node labo10/mesure_ia.js [nLigues] [reglagesJSON] */
const fs=require('fs'),dir='/home/claude/wt-moteur';
const F=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'];
const E=new Function(F.map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+'\nreturn{reglerIA:typeof reglerIA=="function"?reglerIA:null,nouvelleLigue,depouillerDraft,depouillerMercato,jouerJournee,nouvelleSaison,humains,estH,graine,classement,setR:f=>{R=f}}')();
const N=+process.argv[2]||6,reg=JSON.parse(process.argv[3]||'{}'),SAISONS=+process.argv[4]||1;
const PEUPLES=['humain','orque','nain','elfe','elfenoir','gobelin'];
const st={iaH:{v:0,n:0,d:0,m:0},bIA:0,bH:0,mIA:0,mH:0,mHH:0,rangIA:[],parS:[]};
const origLog=console.log;
for(let k=0;k<N;k++){
  E.setR(E.graine(1000+k*31));
  const S=E.nouvelleLigue({nom:'M',taille:8,reglages:Object.assign({amical:false},reg),clubs:['A','B','C','D','E','F'].map((n,i)=>({nom:'FC '+n,pseudo:n,peuple:PEUPLES[i],couleur:'#123456'}))});
  E.depouillerDraft(S,[]);E.depouillerDraft(S,[]);
  for(let s=0;s<SAISONS;s++){
  while(S.phase==='saison'&&!S.fini){
    E.depouillerMercato(S,[]);
    const jour=S.jour,cal=(S.calendrier[jour]||[]).slice();
    const avant={};S.teams.forEach(T=>T.joueurs.forEach(p=>{avant[p.id]=p.blesse||0}));const morts0=(S.morts||[]).length;
    const h0=(S.hist||[]).length;
    if(process.env.CAP)S.teams.forEach(T=>{if(E.estH(T))return;const adv=cal.find(m=>m.includes(T.id));if(!adv)return;const o=S.teams[adv[0]===T.id?adv[1]:adv[0]];if(!E.estH(o))return;T.joueurs.forEach(p=>{p.forme=Math.min(p.forme,+process.env.CAP)})});
    E.jouerJournee(S,{});
    if(S.jour===jour&&S.phase==='saison')break;
    const res=(S.hist||[]).filter(h=>h.s===S.saison&&h.j===jour);
    res.forEach(h=>{const A=S.teams[h.d],B=S.teams[h.e];const ia=[A,B].filter(T=>!E.estH(T)).length;
      if(ia===1){const I=E.estH(A)?B:A,k=I===A?0:1;st.iaH.n++;const q=(jour<5?"deb":"fin")+s;st[q]=st[q]||{n:0,v:0};st[q].n++;if(h.sc[k]>h.sc[1-k])st[q].v++;const a=h.sc[k],b=h.sc[1-k];if(a>b)st.iaH.v++;else if(a<b)st.iaH.d++;else st.iaH.m++}
      if(ia===0)st.mHH++;
      [[A,B],[B,A]].forEach(([V,X])=>{if(!E.estH(V))return;let nb=0;V.joueurs.forEach(p=>{if((p.blesse||0)>(avant[p.id]||0))nb++});
        if(E.estH(X))st.bH+=nb;else st.bIA+=nb;if(E.estH(X))st.mH++;else st.mIA++;})});
  }
  const cl=S.teams.slice().sort((a,b)=>(b.pts||0)-(a.pts||0)||((b.bp||0)-(b.bc||0))-((a.bp||0)-(a.bc||0)));
  cl.forEach((T,i)=>{if(!E.estH(T)){st.rangIA.push(i+1);(st.parS[s]=st.parS[s]||[]).push(i+1)}});
  if(s<SAISONS-1){E.depouillerMercato(S,[]);E.nouvelleSaison(S);if(E.reglerIA)E.reglerIA(S)}
  }
}
const p=x=>Math.round(x*1000)/10;
console.log(Object.keys(st).filter(k=>/deb|fin/.test(k)).map(k=>k+" "+(100*st[k].v/st[k].n).toFixed(0)+"%").join(" "));console.log(JSON.stringify(reg),'ligues',N,
 '| ordi contre amis : V',p(st.iaH.v/st.iaH.n)+'%','N',p(st.iaH.m/st.iaH.n)+'%','D',p(st.iaH.d/st.iaH.n)+'%','(',st.iaH.n,'matchs)',
 '| blessés d\'un ami par match : face à l\'ordi',(st.bIA/st.mIA).toFixed(2),'face à un ami',(st.bH/st.mH).toFixed(2),
 '| rang moyen ordi',(st.rangIA.reduce((a,b)=>a+b,0)/st.rangIA.length).toFixed(2),'par saison',st.parS.map(L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(2)).join(' / '));
