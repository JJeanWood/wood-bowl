// node simPrime.js DOSSIER N SAISONS : club en coach automatique, sans (A) ou avec (B) la prime conseillée ; or, victoires, division
const dir=process.argv[2],N=+process.argv[3]||24,SA=+process.argv[4]||4;
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(dir,'primeConseillee:typeof primeConseillee!=="undefined"?primeConseillee:null')({});
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
for(const mode of['A','B']){let v=0,m=0,np=0;const or=[],div=[];
 for(let g=1;g<=N;g++){E.setR(E.graine(900+g));const S=E.nouvellePartie('Test',races[g%6]);S.coachAuto=true;E.courant(S);const T=S.teams[0];
  for(let s=0;s<SA;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){
    if(mode==='B'&&E.primeConseillee){const c=E.primeConseillee(S,T);S.choix.prime=!!c;if(c)np++}
    const j=S.jour,av=T.g;E.jouerJournee(S)}
   or.push(T.or);v+=(T.g||0);if(S.phase==='inter')E.nouvelleSaison(S)}
  div.push(S.div)}
 const fin=or.filter((x,i)=>i%SA===SA-1);console.log(mode,'primes/partie',(np/N).toFixed(1),'or fin',Math.round(fin.reduce((a,b)=>a+b,0)/fin.length),'div4 fin',Math.round(100*div.filter(d=>d===4).length/N)+' %','victoires/saison',(v/N/SA).toFixed(2),'div moy',(div.reduce((a,b)=>a+b,0)/N).toFixed(2))}
