// node simForme.js DOSSIER N SAISONS [coach] : forme au coup d'envoi (titulaires / banc) d'un club laissé aux réglages par défaut
const dir=process.argv[2],N=+process.argv[3]||12,SA=+process.argv[4]||2,COACH=process.argv[5]==='coach';
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(dir,'onzeDe,primeConseillee,alerteFatigue,dispo')({});
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];const parJ={};let nP=0,nPF=0,nA=0,nJ=0;
for(let g=1;g<=N;g++){E.setR(E.graine(700+g));const S=E.nouvellePartie('Test',races[g%6]);if(COACH)S.coachAuto=true;E.courant(S);const T=S.teams[0];
 for(let s=0;s<SA;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){
   const {tit}=E.onzeDe(T),t=tit.filter(p=>!p.temp),b=T.joueurs.filter(p=>!p.mort&&!p.temp&&!t.includes(p)&&E.dispo(p));
   const key='S'+S.saison+(S.jour<4?'a':S.jour<8?'b':'c');const x=parJ[key]=parJ[key]||{t:0,nt:0,b:0,nb:0};
   t.forEach(p=>{x.t+=p.forme;x.nt++});b.forEach(p=>{x.b+=p.forme;x.nb++});
   const c=E.primeConseillee&&E.primeConseillee(S,T);nJ++;if(c){nP++;if(/bout|fatig/.test(c.raison))nPF++}const a=E.alerteFatigue&&E.alerteFatigue(S,T);if(a&&a.aRegler)nA++;
   E.jouerJournee(S)}
  if(S.phase==='inter')E.nouvelleSaison(S)}}
console.log((COACH?'coach auto':'réglages par défaut')+' — forme au coup d\'envoi (début/milieu/fin de saison) :');
Object.keys(parJ).forEach(k=>{const x=parJ[k];console.log(' ',k,'titulaires',Math.round(x.t/x.nt),'banc',x.nb?Math.round(x.b/x.nb):'-')});
console.log('  prime conseillée',Math.round(100*nP/nJ)+' % des journées (dont fatigue '+Math.round(100*nPF/nJ)+' %), alerte fatigue à régler',Math.round(100*nA/nJ)+' %');
