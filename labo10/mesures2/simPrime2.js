// effet d'une prime sur le même match (même graine) : node simPrime2.js DOSSIER N
const dir=process.argv[2],N=+process.argv[3]||40;
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(dir,'')({});
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];let a=0,b=0,n=0;
const sc=(S)=>{const h=(S.hist||[]).filter(x=>x.d===0||x.e===0).pop();if(!h)return null;const k=h.d===0?0:1;return h.sc[k]>h.sc[1-k]?1:h.sc[k]===h.sc[1-k]?.5:0};
for(let g=1;g<=N;g++){E.setR(E.graine(300+g));const S=E.nouvellePartie('Test',races[g%6]);S.graine=12345+g;S.coachAuto=true;E.courant(S);
  for(let j=0;j<9&&S.phase==='saison';j++){const txt=JSON.stringify(S);
    const S1=JSON.parse(txt);S1.choix.prime=false;E.jouerJournee(S1);const S2=JSON.parse(txt);S2.choix.prime=true;S2.teams[0].or=Math.max(S2.teams[0].or,200);E.jouerJournee(S2);
    const x=sc(S1),y=sc(S2);if(x!=null&&y!=null){a+=x;b+=y;n++}E.jouerJournee(S)}}
console.log('matchs',n,'score sans prime',(100*a/n).toFixed(1),'avec',(100*b/n).toFixed(1));
