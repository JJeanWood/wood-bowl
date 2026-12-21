/* Mesure appariée (19/12) : à chaque match d'une partie solo jouée par le coach automatique, on compare la VRAIE chance de victoire
   (pronostic qui connaît les choix secrets de l'ordinateur) de quatre façons de régler le match :
   rien (Équilibré, normal) / coach (réglages conseillés) / Barnabus « avant » (meilleur réglage calculé avec les choix secrets) / Barnabus « après » (calculé avec ce que sait l'éclaireur).
   node choix.js [graines=10] [saisons=1] ; NV = tirages du pronostic de vérité (100), NL = tirages des leviers (60) */
const fs=require('fs'),path=require('path');const dir=process.env.DIR||path.join(__dirname,'../..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n')+`
return{nouvellePartie,jouerJournee,passerIntersaison,nouvelleSaison,graine,setR:f=>{R=f},getR:()=>R,pronostic,leviersPronostic,reglagesConseilles,prochainMatch,choisirTitulaires,PRONO_K,notePoste,onzeDe};`)();
const NG=+process.argv[2]||10,NS=+process.argv[3]||1,NV=+process.env.NV||100,NL=+process.env.NL||60;
const moy=L=>L.reduce((a,b)=>a+b,0)/L.length;const res={rien:[],coach:[],avant:[],apres:[],barreAvant:[],barreApres:[]};
function barnabus(S,T,base,vrai){E.PRONO_K.vrai=vrai;const ch=Object.assign({},base);
  for(let it=0;it<2;it++){const r=E.leviersPronostic(S,ch,NL);const top=r&&r.leviers[0];if(!top||!(top.dv>=.03)||!top.app||top.app.compo)break;Object.assign(ch,top.app)}
  ch.pot=false;ch.marque=null; /* pot-de-vin et marquage laissés de côté : on compare le plan et la consigne */
  const b=E.pronostic(S,ch,NL);E.PRONO_K.vrai=false;return{ch,b:b.v}}
for(let g=1;g<=NG;g++){E.setR(E.graine(g*97+11));const S=E.nouvellePartie('P',['humain','orque','nain','elfe','gobelin'][g%5]);S.coachAuto=true;const T=S.teams[0];
  for(let s=0;s<NS;s++){let j=0;while(!S.fini&&S.phase==='saison'&&j++<40){const pm=E.prochainMatch(S,T);
      if(pm&&!S.po){const R0=E.getR();const c=E.reglagesConseilles(S,T);const coach=Object.assign({},S.choix,{consigne:c.consigne,tactique:c.tactique,pot:false,marque:null});
        const vrai=ch=>{E.PRONO_K.vrai=true;const r=E.pronostic(S,ch,NV).v;E.PRONO_K.vrai=false;return r};
        res.rien.push(vrai(Object.assign({},coach,{consigne:'normal',tactique:'equilibre'})));res.coach.push(vrai(coach));
        const a=barnabus(S,T,coach,true),b=barnabus(S,T,coach,false);res.avant.push(vrai(a.ch));res.apres.push(vrai(b.ch));res.barreAvant.push(a.b);res.barreApres.push(b.b);
        E.setR(R0);Object.assign(S.choix,{consigne:c.consigne,tactique:c.tactique})}
      E.jouerJournee(S)}
    if(s<NS-1){try{if(S.phase!=='inter')E.passerIntersaison(S)}catch(e){}try{E.nouvelleSaison(S)}catch(e){}}}}
const f=x=>(100*moy(x)).toFixed(1),q=(x,t)=>(100*x.filter(v=>v>=t).length/x.length).toFixed(0)+'%';
console.log(res.rien.length+' matchs. Vraie chance de victoire moyenne selon le réglage :');
console.log('  rien (Équilibré/normal) '+f(res.rien)+' | coach '+f(res.coach)+' | Barnabus avant (choix secrets lus) '+f(res.avant)+' | Barnabus après '+f(res.apres));
console.log('  barre affichée après le réglage de Barnabus : avant '+f(res.barreAvant)+' (≥85 : '+q(res.barreAvant,.85)+', ≥95 : '+q(res.barreAvant,.95)+') | après '+f(res.barreApres)+' (≥85 : '+q(res.barreApres,.85)+', ≥95 : '+q(res.barreApres,.95)+')');
console.log('  vraie chance ≥85 % : coach '+q(res.coach,.85)+' | avant '+q(res.avant,.85)+' | après '+q(res.apres,.85));
