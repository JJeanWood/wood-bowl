// node simFatigue.js DOSSIER N SAISONS : club d'un débutant (coach automatique, on ne touche à rien), alertes « chose à régler » avant chaque journée
const fs=require('fs');const dir=process.argv[2],N=+process.argv[3]||12,SA=+process.argv[4]||1;
const E=require('/home/claude/wt-moteur/labo10/mesures2/lib.js')(dir,'onzeDe,compterPostes,NB_TIT,POSTES_BASE,alerteFatigue:typeof alerteFatigue!=="undefined"?alerteFatigue:null,places:typeof places!=="undefined"?places:null')({});
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];let J=0,JA=0,fat=0,fatMoy=0,nf=0,res={v:0,n:0,d:0};const parJ={};
for(let g=1;g<=N;g++){E.setR(E.graine(500+g));const S=E.nouvellePartie('Test',races[g%6]);S.coachAuto=true;E.courant(S);
  const T=S.teams[0];T.joueurs.forEach(p=>{if(!p.temp)p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(T);
  for(let s=0;s<SA;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){
    const tit=E.onzeDe(T).tit;const las=tit.filter(p=>!p.temp&&p.forme<50).length;const cp=E.compterPostes(tit);const manque=E.POSTES_BASE.filter(po=>!tit.some(p=>p.poste===po&&!p.temp)).length;
    const af=E.alerteFatigue?E.alerteFatigue(S,T):null;if(process.env.DBG&&(af&&af.aRegler||manque||tit.filter(p=>!p.temp).length<E.NB_TIT-1))console.log(S.jour,af&&af.aRegler?af.t:"",manque?"MANQUE":"",tit.filter(p=>!p.temp).length);const al=(E.alerteFatigue?(af&&af.aRegler?1:0):(las?1:0))+(manque?1:0)+(tit.filter(p=>!p.temp).length<E.NB_TIT-1?1:0);J++;if(al)JA++;if(las)fat++;
    const key=S.saison+'-'+(S.jour||0);parJ[key]=parJ[key]||[0,0];parJ[key][0]++;if(al)parJ[key][1]++;
    fatMoy+=tit.reduce((a,p)=>a+p.forme,0)/tit.length;nf++;
    const pts=T.pts;E.jouerJournee(S)}
    if(S.phase==='inter')E.nouvelleSaison(S)}}
console.log(dir.split('/').pop(),'journées',J,'avec alerte',JA,'('+Math.round(100*JA/J)+' %)','dont épuisé titulaire',fat,'forme moy. titulaires',Math.round(fatMoy/nf));
console.log(Object.entries(parJ).map(([k,v])=>k+':'+v[1]+'/'+v[0]).join(' '));
