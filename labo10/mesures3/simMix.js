// node simMix.js DOSSIER N SAISONS : d'où vient le retard des clubs mélangés (aucun peuple à 4 titulaires) ? facteurs du match comparés à force égale
const L={};const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(process.argv[2],'onzeDe,etatsDe')(L);const N=+process.argv[3]||20,SA=+process.argv[4]||2;
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];const A={};const add=(k,v)=>{(A[k]=A[k]||[0,0]);A[k][0]+=v;A[k][1]++};
const info=P=>{const t=P.filter(p=>!p.temp);const c={};t.forEach(p=>c[p.race]=(c[p.race]||0)+1);const nr=Math.max(0,...Object.values(c));return{nr,nb:Object.keys(c).length,str:t.reduce((s,p)=>s+p.f+p.v+p.t,0)/Math.max(1,t.length),temp:P.length-t.length}};
const lg=x=>x?.5*(Math.log(x.a)+Math.log(x.d)):0;
L.f=(S,Ta,Tb,o,r)=>{if(!r.facteurs||!r.joue)return;};
const W=(s,i)=>s[i]>s[1-i]?1:s[i]==s[1-i]?.5:0;
L.f=(S,Ta,Tb,o,r)=>{if(!r.facteurs)return;[0,1].forEach(i=>{const T=i?Tb:Ta,U=i?Ta:Tb;const P=E.onzeDe?null:null;
  const tit=E.onzeDe(T).tit,x=info(tit),y=info(E.onzeDe(U).tit);const cle=Object.entries(tit.filter(p=>!p.temp).reduce((c,p)=>(c[p.race]=(c[p.race]||0)+1,c),{})).map(e=>e[1]).sort((a,b)=>b-a).join('+')+(x.temp?' +'+x.temp+'stag':'');
  const g=x.nr<4?'mix'+(x.nb>=3?'3+':'2'):'dom';if(Math.abs(x.str-y.str)>5)return;
  add(g+' victoires',W(r.score,i));if(x.nr<4){add('compo '+cle,W(r.score,i));E.etatsDe(T,tit).forEach(e=>add('etat '+g+' '+e.id,W(r.score,i)))}add(g+' stagiaires',x.temp);
  const F=r.facteurs[i],F2=r.facteurs[1-i];Object.keys(F).forEach(c=>add(g+' f:'+c,lg(F[c])-lg(F2[c])))})};
for(let g=1;g<=N;g++){E.setR(E.graine(4000+g));const S=E.nouvellePartie('Test',races[g%6]);L.S=S;E.courant(S);
  for(let s=0;s<SA;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}if(S.phase==='inter')E.nouvelleSaison(S)}}
const ks=Object.keys(A).sort();ks.forEach(k=>{const[a,n]=A[k];if(n>30)console.log(k.padEnd(28),n,(a/n).toFixed(3))});
