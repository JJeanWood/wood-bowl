// node simDefi.js DOSSIER N : réussite du défi du peuple en saison 1 (coach automatique)
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(process.argv[2],'')({});const N=+process.argv[3]||60;
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];const out={};let ex=null;
for(let g=1;g<=N;g++){const r=races[g%6];E.setR(E.graine(6000+g));const S=E.nouvellePartie('Test',r);S.coachAuto=true;E.courant(S);
 let k=0;while(S.phase==='saison'&&!S.fini&&k++<50){E.jouerJournee(S);if(!ex&&S.objPres&&S.jour===5)ex=S.objPres.txt}
 const o=S.objDernier||S.objPres;const d=o&&(o.defi||o.defi);const B=out[r]=out[r]||{n:0,ok:0,v:[]};B.n++;if(d&&(d.ok||d.v>=d.n))B.ok++;if(d)B.v.push(d.v)}
console.log('ex. :',ex);for(const r in out){const B=out[r];console.log(r,'réussi',B.ok+'/'+B.n,'valeurs',B.v.sort((a,b)=>a-b).join(','))}
