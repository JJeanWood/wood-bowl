/* 18/12 (MAJ inter saison 1-2, étape 2a) : UNE seule source de vérité pour le verdict du plan.
   node multijoueur/test_verdict_plan.js [nbMatchs=400]
   Pour des centaines de matchs (solo et ligue), on fabrique la gazette complète des deux camps et on relève, sur TOUTES les pages
   (comptes de la une, analyse de la buvette, Pourquoi ? (facteurs, « pendant le match »), tournant, résumé « en bref », coulisses, rubriques),
   chaque phrase qui dit QUI A CONTRÉ QUI ou QUEL PLAN A PESÉ LE PLUS LOURD. Toutes doivent dire la même chose que res.vp, et les deux camps doivent être en miroir. */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');const N=+process.argv[2]||400;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
const E=new Function('__LOG',src+'\nconst __sm=simMatch;simMatch=function(S,A,B,o){const r=__sm(S,A,B,o);if(__LOG.f)__LOG.f(S,A,B,o,r);return r};return{nouvellePartie,jouerJournee,courant,choisirTitulaires,graine,setR:f=>{R=f},gazette,vpDe,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,humains,setR2:()=>R,TACTIQUES};')
const LOG={};const M=E(LOG);
let n=0,err=0,phr=0,gErr=0;const vu={pour:0,contre:0,egal:0,cP:0,cC:0,nuance:0};
const ko=(m,t)=>{err++;if(err<=15)console.log('✗ '+m+'\n   « '+t+' »')};
function textes(o,out){if(o==null)return out;if(typeof o==='string'){out.push(o);return out}if(typeof o!=='object')return out;if(Array.isArray(o))o.forEach(x=>textes(x,out));else Object.keys(o).forEach(k=>textes(o[k],out));return out}
const phrases=t=>t.split(/(?<=[.!?])\s+|\s;\s/);
function verifie(S,res){
  const v0=M.vpDe(res,0),v1=M.vpDe(res,1);const inv={pour:'contre',contre:'pour',egal:'egal',null:null};
  if(inv[v0.etat]!==v1.etat)ko('verdicts pas en miroir '+v0.etat+'/'+v1.etat,'');if(inv[String(v0.contre)]!==v1.contre)ko('contres pas en miroir '+v0.contre+'/'+v1.contre,'');
  for(const i of[0,1]){const T=S.teams[i===0?res.dom:res.ext];if(!T||T.id!==(i===0?res.dom:res.ext))continue;const v=i?v1:v0;n++;vu[v.etat]++;if(v.contre==='pour')vu.cP++;if(v.contre==='contre')vu.cC++;if(v.contre&&v.contre!==v.etat&&v.etat!=='egal')vu.nuance++;
    let g;const R0=M.setR2();try{g=M.gazette(S,res,[],{moi:T.id,jour:S.jour,infirmerie:[],comptes:[],solde:T.or,pop:[T.pop,T.pop]})}catch(e){gErr++;if(gErr<3&&process.env.DBG)console.log(e.stack.split('\n').slice(0,4).join(' | '));continue}finally{M.setR(R0)}
    const pages={une:g.article&&g.article.choix,analyse:g.analyse,pourquoi:g.pourquoi&&[g.pourquoi.fac,g.pourquoi.pend,g.pourquoi.phrase,g.pourquoi.fait],tournant:g.tournant,bref:g.bref,coulisses:g.coulisses,rubriques:g.rubriques};
    Object.keys(pages).forEach(pg=>textes(pages[pg],[]).forEach(t=>phrases(t).forEach(s=>{
      if(/au coup d'envoi/i.test(s))return; /* le rappel du coup d'envoi est explicitement daté */
      /* qui a pesé le plus lourd */
      let dit=null;if(/votre plan a pesé plus lourd|il a pesé plus lourd que le leur|avantage pour vous/i.test(s))dit='pour';else if(/leur plan a pesé plus lourd|le leur a pesé plus lourd|avantage pour eux/i.test(s))dit='contre';else if(/plans se sont neutralisés|aucun des deux n'a pris l'ascendant|match nul sur le tableau noir|égalité parfaite entre|Duel de plans sans vainqueur|n'a fait la différence\.$/i.test(s)&&/plan|tableau|ardoise/i.test(s))dit='egal';
      if(dit&&!/contrait|contré|contriez|contraient/.test(s)||dit&&/Au total|au total|pesé/.test(s)){phr++;if(dit!==v.etat)ko(pg+' : dit « '+dit+' », le verdict est « '+v.etat+' »',s)}
      /* qui a contré qui */
      let c=null;if(/^(Votre|votre) .{1,40} a contré (le leur|leur)|a contré le leur|^Vous les contriez|^vous les contriez|Bien vu : .* a désarmé|n'a rien pu contre|est tombé pile dans le piège|a pris le dessus sur (leur|\{lb\})/.test(s)&&!/attaque|défense/.test(s))c='pour';
      else if(/^(Leur|leur) .{1,40} a contré (le vôtre|votre)|a contré le vôtre|^Ils vous contraient|a croisé .*son pire ennemi|avait tout pour battre|s'est fracassé sur|a lu .* comme un livre|contrait \{va\}/.test(s))c='contre';
      if(c){phr++;if(c!==v.contre)ko(pg+' : dit que le contre est « '+c+' », le verdict dit « '+v.contre+' »',s)}
    })))}}
LOG.f=(S,A,B,o,r)=>{if(n<N*2&&r&&r.score&&!LOG.off){LOG.off=true;try{verifie(S,r)}finally{LOG.off=false}}};
for(let g=1;n<N*2&&g<40;g++){M.setR(M.graine(4000+g));
  if(g%2){const S=M.nouvellePartie('VP',['humain','orque','nain','elfe'][g%4]);M.courant(S);for(let k=0;k<12&&!S.fini&&n<N*2;k++){if(S.evt)S.evt=null;M.choisirTitulaires(S.teams[0]);const tac=Object.keys(M.TACTIQUES).filter(t=>!M.TACTIQUES[t].secret);S.choix=S.choix||{};S.choix.tactique=tac[(g+k)%tac.length];M.jouerJournee(S)}}
  else{const S=M.nouvelleLigue({nom:'VP',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:'C'+i,peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
    for(let t=0;t<3&&S.phase==='draft';t++){const Mi=[];M.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>Mi.push({club:T.id,joueur:p.id,montant:M.plancherDe(p)}))});M.depouillerDraft(S,Mi)}
    if(S.phase==='draft'){S.draft=null;M.demarrerSaison(S)}for(let k=0;k<6&&!S.fini&&n<N*2;k++)M.jouerJournee(S)}}
if(gErr>n/20)ko(gErr+' gazettes impossibles à fabriquer','');console.log(n+' gazettes (un camp = une gazette), '+phr+' phrases sur le plan relevées · verdicts : '+vu.pour+' pour, '+vu.contre+' contre, '+vu.egal+' égaux · contres : '+vu.cP+' / '+vu.cC+' · « plus lourd malgré le contre » : '+vu.nuance);
if(vu.pour+vu.contre<n/10)ko('trop peu de verdicts tranchés','');if(phr<n/2)ko('trop peu de phrases sur le plan relevées ('+phr+')','');
console.log(err?'✗ '+err+' incohérence(s)':'✓ le verdict du plan est le même sur toutes les pages');process.exit(err?1:0);
