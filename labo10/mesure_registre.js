/* 18/12 : le registre des pronostics sur beaucoup de matchs solo (graines 1..N, une saison chacune) : la gazette est-elle bien calibrée ?
   node labo10/mesure_registre.js [N] */
const fs=require('fs');const N=+(process.argv[2]||60);
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn{nouvellePartie,jouerJournee,choisirTitulaires,graine,setR:f=>{R=f},registreAgr};')();console.log=(()=>()=>{})();
const L=[];for(let s=1;s<=N;s++){E.setR(E.graine(s*97));const S=E.nouvellePartie('M','humain');E.choisirTitulaires(S.teams[0]);for(let k=0;k<30&&S.phase==='saison'&&!S.fini;k++){E.jouerJournee(S);S.evt=null}L.push(...(S.pronos||[]))}
const A=E.registreAgr(L),o=process.stdout.write.bind(process.stdout);
o(A.n+' matchs · annoncé moyen V/N/D '+A.annonce.v+'/'+A.annonce.n+'/'+A.annonce.d+' · réel '+A.reel.v+'/'+A.reel.n+'/'+A.reel.d+' · favori '+A.favori.ok+'/'+A.favori.n+'\n');
[['v','victoire'],['n_','nul'],['d','défaite']].forEach(([k,l])=>{o(l+' :\n');A[k].filter(t=>t.n).forEach(t=>o('  annoncé '+t.a+'-'+t.b+' % (moy. '+Math.round(t.somme/t.n)+') → '+t.ok+'/'+t.n+' = '+Math.round(t.ok/t.n*100)+' %\n'))});
