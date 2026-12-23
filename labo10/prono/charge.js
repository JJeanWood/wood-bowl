/* 23/12 (pronostics) : charge le moteur avec un mouchard sur simMatch. Pour chaque vrai match (pas ceux du pronostic), on relève pour les deux camps
   le pourcentage de la gazette (expliquerMatch), le z et la tension bruts, les contributions par facteur, et le résultat.
   Usage : const {E,rows}=require('./charge.js')(dossier, ['ligue.js'], ['noms','exportés']) */
const fs=require('fs');
module.exports=function(dir,plus,noms){
  let src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].concat(plus||[]).map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
  /* le z et la tension bruts : exposés par le code corrigé (champ _b) ; sur l'ancien code, on les fait sortir par un remplacement de texte */
  const a='return{v:Math.round(ch.v*100),n:Math.round(ch.n*100),d:Math.round(ch.d*100),';
  const b='let z=0;cles.forEach(c=>{contrib[c]=val(i,c)-val(o,c);z+=contrib[c]});';if(!src.includes(b))throw new Error('expliquerMatch a changé');src=src.split(b).join(b+'const __c0=Object.assign({},contrib);');
  if(src.includes(a))src=src.split(a).join('return{_b:{z,t:tz,c:__c0},'+a.slice(7)); /* ancien code */
  else{const c='_b:{z:Math.round(z*1e4)/1e4,';if(!src.includes(c))throw new Error('expliquerMatch a changé (2)');src=src.split(c).join('_b:{c:__c0,z:Math.round(z*1e4)/1e4,')}
  const rows=[];
  const hook=`
  {const __sm=simMatch;simMatch=function(S,A,B,o){let pre=null;if(!EXPL_OFF&&__REC.on){const vr0=R;try{R=graine(1);pre=[A,B].map(T=>{const z=onzeDe(T),m=L=>L.length?L.reduce((s,p)=>s+notePoste(p),0)/L.length:0,fm=L=>L.length?L.reduce((s,p)=>s+p.forme,0)/L.length:0;
      return{nl:z.tit.filter(p=>p.leg).length,nb:z.reste.length,qt:+m(z.tit).toFixed(1),qb:+m(z.reste).toFixed(1),fb:Math.round(fm(z.reste)),ag:+(z.tit.reduce((s,p)=>s+(p.age||25),0)/Math.max(1,z.tit.length)).toFixed(1)}})}catch(e){pre=null}finally{R=vr0}}
    const r=__sm(S,A,B,o);if(!EXPL_OFF&&r&&r.facteurs&&__REC.on){const vraiR=R;try{R=graine(1);
    const ia=S.teams.indexOf(A),ib=S.teams.indexOf(B);if(ia>=0&&ib>=0){const st=(new Error().stack||'').split('\\n').slice(2,5).map(l=>(l.match(/at (\\S+)/)||[])[1]||'').join('>');
      const kind=/Amical/i.test(st)?'amical':/Coupe/.test(st)?'coupe':/Array.map>jouerJournee0/.test(st)?'ligue':/[Pp]lay|Semaine|jouerPO|Serie|serie/.test(st)?'po':st;
      const w=r.score[0]>r.score[1]?0:r.score[0]<r.score[1]?1:2;
      for(const i of[0,1]){const T=i?B:A,U=i?A:B;const hum=S.multi?estH(T):T===S.teams[0],advH=S.multi?estH(U):U===S.teams[0];
        let x=null;try{x=expliquerMatch(S,r,i)}catch(e){}if(!x)continue;
        const c={};if(x._b&&x._b.c)Object.keys(x._b.c).forEach(k=>{if(x._b.c[k])c[k]=+x._b.c[k].toFixed(4)});const vx=(x.fac||[]).find(f=>f.c==='plan');
        __REC.rows.push({g:__REC.g,s:S.saison,j:S.jour,k:kind,i,h:hum?1:0,ah:advH?1:0,c:T.id,v:x.v,n:x.n,d:x.d,z:x._b?+x._b.z.toFixed(4):null,t:x._b?+x._b.t.toFixed(4):null,b:(kind==='ligue'&&__REC.att[T.id])||null,f:c,vp:vx?+vx.x.toFixed(4):0,nj:T.joueurs.length,pre:pre?pre[i]:null,cl:r.bras&&r.bras[i]?(r.bras[i].vice?.6:1)*r.bras[i].L:0,fm:r.st[i].formeMoy,pot:o[i]&&o[i].pot?1:0,
          r:w===2?'n':w===i?'v':'d',sc:[r.score[i],r.score[1-i]],
          rg:r.st[i].expuls||0,bl:r.st[i].blSubies||0,mt:(o[i]&&o[i].mt)?1:0,cons:o[i]&&o[i].consigne,tac:o[i]&&o[i].tactique})}
      if(kind==='ligue'){delete __REC.att[A.id];delete __REC.att[B.id]}}
    }finally{R=vraiR}}return r}
   /* la barre « Vos chances » : relevée pour chaque club humain juste avant l'entraînement de la journée (ordres posés, rien de joué) */
   const __es=entrSelonMode;entrSelonMode=function(S,T){const x=__es(S,T);if(__REC.barre&&!EXPL_OFF){const H=humains(S);if(H[H.length-1]===T)H.forEach(U=>{try{const g=G(S,U);const p=pronostic(S,g.choix,__REC.barre,null,U);if(p)__REC.att[U.id]={v:Math.round(p.v*100),n:Math.round(p.n*100),d:Math.round(p.d*100)}}catch(e){__REC.errB=(__REC.errB||0)+1}})}return x}}`;
  const REC={rows,on:true,g:0,att:{},barre:+process.env.BARRE||0};
  const E=new Function('__REC',src+hook+'\nreturn {'+noms.map(n=>n+':typeof '+n+'!=="undefined"?'+n+':null').join(',')+',setR:f=>{R=f},getR:()=>R,ev:s=>eval(s)};')(REC);
  return{E,rows,REC};
};
