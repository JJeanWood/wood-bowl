globalThis.__MK=JSON.parse(process.env.MK||'{}');
const L={};const E=require('./lib.js')(process.env.WB,'schemasPossibles,onzeDe,maitrise,FAMILLE')(L);const K=+process.argv[2]||6;
const base=(t)=>({consigne:'normal',pot:false,marque:null,plan:1,tactique:t,mt:null,ordres:{},contrats:[],gadgets:[],charge:null,bonus:null});
const W=s=>s[0]>s[1]?1:s[0]==s[1]?.5:0;const R={};
for(let g=1;g<=+(process.argv[3]||8);g++){E.setR(E.graine(700+g));const S=E.nouvellePartie('Test',['orque','elfe','nain','gobelin','humain','elfenoir'][g%6]);E.courant(S);
 for(let s=0;s<3;s++){let j=0;while(S.phase==='saison'&&!S.fini&&j<200){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S);j++;
   if(j===5||j===10){const js=JSON.stringify(S);
    S.teams.forEach((T,ti)=>{if(ti===0)return;E.choisirTitulaires(T);const sch=E.schemasPossibles(T,E.onzeDe(T).tit,{dom:true});
     sch.forEach(F=>{for(let k=0;k<K;k++){const oi=1+((ti+k)%(S.teams.length-1));if(oi===ti)continue;
       for(const plan of [F,'equilibre',E.FAMILLE[F]||'equilibre']){const S2=JSON.parse(js);E.courant(S2);E.setR(E.graine(k*131+ti*17+g*7+j));const A=S2.teams[ti],B=S2.teams[oi];E.choisirTitulaires(A);E.choisirTitulaires(B);
         const dom=k%2===0;const r=dom?E.simMatch(S2,A,B,[base(plan),base('equilibre')]):E.simMatch(S2,B,A,[base('equilibre'),base(plan)]);const w=dom?W(r.score):1-W(r.score);
         const key=F+'|'+(plan===F?'F':plan==='equilibre'?'eq':'fam');const x=R[key]=R[key]||{n:0,w:0};x.n++;x.w+=w}}})});}}
  if(S.phase==='inter')E.nouvelleSaison(S)}}
const Fs=[...new Set(Object.keys(R).map(k=>k.split('|')[0]))];
Fs.forEach(F=>{const f=R[F+'|F'],e=R[F+'|eq'],m=R[F+'|fam'];console.log(F.padEnd(14),'n',f.n,'formation',(100*f.w/f.n).toFixed(1),'| équilibré',(100*e.w/e.n).toFixed(1),'| plan de base',(100*m.w/m.n).toFixed(1),'| effet vs équilibré',(100*(f.w/f.n-e.w/e.n)).toFixed(1))});
