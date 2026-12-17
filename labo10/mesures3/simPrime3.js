// node simPrime3.js DOSSIER N SAISONS MODES : A jamais, B conseil, C conseil gratuit, D toujours (si la caisse le permet)
const dir=process.argv[2],N=+process.argv[3]||24,SA=+process.argv[4]||4,MODES=(process.argv[5]||'ABCD').split('');
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(dir,'primeConseillee,coutPrime,PRIME,onzeDe')({});
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];const P0=Object.assign({},E.PRIME);
for(const mode of MODES){Object.assign(E.PRIME,P0);if(process.env.PV==='0')E.PRIME.siVictoire=false;if(process.env.H)E.PRIME.hausse=+process.env.H;if(process.env.FAT)E.PRIME.fatigue=+process.env.FAT;if(process.env.F)E.PRIME.forme=+process.env.F;if(process.env.PL)E.PRIME.plan=+process.env.PL;if(process.env.EC)E.PRIME.ecartPts=+process.env.EC;if(mode==='C'){E.PRIME.base=0;E.PRIME.hausse=0}
 let v=0,np=0,fm=0,nfm=0,fin=0,nfin=0;const or=[],div=[],raisons={};
 for(let g=1;g<=N;g++){E.setR(E.graine(900+g));const S=E.nouvellePartie('Test',races[g%6]);S.coachAuto=true;E.courant(S);const T=S.teams[0];
  for(let s=0;s<SA;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){
    let c=null;if(mode==='B'||mode==='C'){c=E.primeConseillee(S,T);if(c)raisons[c.raison.split(' ')[0]]=(raisons[c.raison.split(' ')[0]]||0)+1}
    if(mode==='D')c=T.or>=E.coutPrime(S,T)+20;
    S.choix.prime=!!c;if(c)np++;
    const tit=E.onzeDe(T).tit.filter(p=>!p.temp);if(tit.length){const f=tit.reduce((a,p)=>a+p.forme,0)/tit.length;fm+=f;nfm++;if(S.calendrier&&S.jour>=S.calendrier.length-3){fin+=f;nfin++}}
    E.jouerJournee(S)}
   v+=(T.g||0);if(S.phase==='inter')E.nouvelleSaison(S)}
  or.push(T.or);div.push(S.div)}
 console.log(mode+(process.env.PV==='0'?' (toujours payée)':'')+(process.env.H?' h'+process.env.H:'')+(process.env.F?' f'+process.env.F+' pl'+process.env.PL+' ec'+process.env.EC:''),'primes/partie',(np/N).toFixed(1),'or fin',Math.round(or.reduce((a,b)=>a+b,0)/N),'div4 fin',Math.round(100*div.filter(d=>d===4).length/N)+' %','victoires/saison',(v/N/SA).toFixed(2),'div moy',(div.reduce((a,b)=>a+b,0)/N).toFixed(2),'forme tit',Math.round(fm/nfm),'fin saison',Math.round(fin/Math.max(1,nfin)),JSON.stringify(raisons))}
