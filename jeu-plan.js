'use strict';
/* 2. le plan en une ligne : celui de la semaine dernière reste choisi ; la roue s'ouvre sur demande */
function planCompact(moi,c,r,num){const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  const lu=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,pmx=prochainMatch(S,moi),prono=pmx?pronoEux(pmx.adv):null,pred=prono||lu,ec=etatContre(cur,pred);
  const face=pred?(ec==='v'?'<span class="fp-v">Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : vous les contrez (+'+pctFace(cur,pred)+' %).</span>':ec==='r'?'<span class="fp-r">Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : vous êtes contré (−'+pctFace(cur,pred)+' %).</span>':'Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : ni contre, ni contré.')
    :niv(moi,'strat')<0?'Sans stratège, leur plan reste flou.':'Leur plan n\'est pas encore lu.';
  return'<section class="bloc m-plan m-plan-c"><span class="t">'+num(1)+'Plan de jeu <button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button></span>'
    +'<div class="m-plan-l">'+pointCoul(cur)+'<b>'+esc(nomCourt(cur))+'</b><button class="discret" data-act="mPlan" aria-expanded="'+!!mUI.plan+'">'+(mUI.plan?'Fermer la roue':'Changer de plan')+'</button></div><p class="effet">'+face+'</p>'
    +((mUI.plan||(S.guide&&S.guide.e===1))?planDeJeu(moi,c,r):'')+'</section>'}
/* LABO : le plan de jeu, en boutons tous pareils ; chacun a sa pastille de couleur et dit ce qu'il donne face au plan attendu d'en face */
const pointCoul=k=>{const f=couleurPlan(k);return f?'<span class="m-dot" style="background:'+COUL[f].c+'"></span>':'<span class="m-dot neutre" title="neutre"></span>'};
/* LABO : la roue de l'onglet Match, qui sert aussi à choisir : on touche une couleur pour jouer ce plan de base, le centre pour Équilibré.
   Ma couleur « NOUS » (cerclée d'or), celle d'en face « EUX » ; flèche verte vers ce que je bats, rouge depuis ce qui me bat ;
   en pointillés verts les couleurs qui contreraient le plan d'en face, en rouge celles qui se feraient contrer. */
/* LABO (07/12) : la roue rangée. Chaque rond de couleur contient le plan qu'on y a installé (le plan de base, ou une signature de cette couleur) ;
   le centre range les plans neutres (Équilibré, la Lecture du jeu, le Chaos). Un toucher choisit le rond, un deuxième ouvre son éventail.
   Côté adversaire : un petit badge rouge sur les couleurs où ses titulaires permettent une signature, « EUX » sur le plan lu par le stratège,
   ou « EUX ? » sur votre propre pronostic. */
const FAM_K=k=>couleurPlan(k)||'centre';
function roueCle(){return(S.enLigue?'L':partieId||'')+':'+moiT().nom}
function presets(){try{return JSON.parse(localStorage.getItem('wb-roue:'+roueCle())||'{}')||{}}catch(e){return{}}}
function setPreset(f,k){const P=presets();P[f]=k;try{localStorage.setItem('wb-roue:'+roueCle(),JSON.stringify(P))}catch(e){}}
function pronoCle(adv){return'wb-pron:'+roueCle()+':'+adv.nom+':'+S.saison+':'+(S.jour||0)}
function pronoEux(adv){try{const k=adv&&localStorage.getItem(pronoCle(adv));return k&&TACTIQUES[k]?k:null}catch(e){return null}}
/* ce qui se range dans un rond, pour moi : le plan de base, les signatures connues (ou jouables ce soir), le nombre qui reste à découvrir */
function rangement(f){const moi=moiT(),pm=prochainMatch(S,moi),P0=onzeDe(moi).tit.filter(p=>!p.temp);
  const carnet=(moi.strat||{}).carnet||[],poss=ouvert('sig')?schemasPossibles(moi,P0,{dom:pm?pm.dom:true}):[];
  const sch=SCHEMA_IDS.filter(k=>FAM_K(k)===f&&TACTIQUES[k]),connus=ouvert('sig')?sch.filter(k=>carnet.includes(k)||poss.includes(k)):[];
  return{base:f==='centre'?'equilibre':f,connus,inconnus:ouvert('sig')?sch.length-connus.length:0,poss,P0}}
function presetDe(f){const R=rangement(f),k=presets()[f];return k&&(k===R.base||R.connus.includes(k))?k:R.base}
const jouable=(k,R)=>!SCHEMAS[k]||R.poss.includes(k);
/* les signatures que les titulaires adverses permettent, rangées par couleur (le nom n'apparaît que si on la connaît) */
function sigsAdverses(){const moi=moiT(),pm=prochainMatch(S,moi);if(!pm||!ouvert('sig'))return{};const A=pm.adv,P=onzeDe(A).tit.filter(p=>!p.temp),o={};
  schemasPossibles(A,P,{dom:!pm.dom,xpEst:xpAdvEst()}).forEach(k=>{(o[FAM_K(k)]=o[FAM_K(k)]||[]).push(k)});return o}
function roueMatch(cur,pred,devine){const mf=couleurPlan(cur),mk=FAM_K(cur),ef=pred?couleurPlan(pred):null,et=pred?teintePlan(pred):null,nxt=f=>TACTIQUES[f].bat;
  const cx=120,cy=118,pos=ROUE5.map((f,i)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[cx+84*Math.cos(a),cy+84*Math.sin(a)]}),n=v=>v.toFixed(1),adv=sigsAdverses(),moi=moiT();
  let h='<svg class="m-roue rangee" viewBox="-6 -16 252 276" role="group" aria-label="Roue des couleurs : touchez une couleur pour jouer le plan qui y est rangé, touchez-la encore pour changer ce plan ; chaque couleur bat les deux couleurs vers lesquelles pointent ses flèches (le tour et l\'étoile)">'
    +'<defs>'+[['n','#6b5a48'],['v','#9fd36b'],['r','#f09595']].map(([k,c])=>'<marker id="mr'+k+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0L10,5L0,10z" fill="'+c+'"/></marker>').join('')
    +'<clipPath id="mrclip"><circle cx="0" cy="0" r="21"/></clipPath><clipPath id="mrclipg"><circle cx="0" cy="0" r="25"/></clipPath></defs>';
  ROUE5.forEach((f,i)=>{const[a,b]=pos[i],[c,d]=pos[(i+1)%5],L=Math.hypot(c-a,d-b),ux=(c-a)/L,uy=(d-b)/L,k=mf&&f===mf?'v':mf&&nxt(f)===mf?'r':'n';
    h+='<line x1="'+n(a+ux*29)+'" y1="'+n(b+uy*29)+'" x2="'+n(c-ux*31)+'" y2="'+n(d-uy*31)+'" class="mr-f '+k+'" data-a="'+f+'" data-b="'+ROUE5[(i+1)%5]+'" data-k="'+k+'" marker-end="url(#mr'+k+')"/>'});
  /* 17/12 : l'étoile (chaque couleur bat aussi celle d'après la suivante), à force égale */
  ROUE5.forEach((f,i)=>{const[a,b]=pos[i],[c,d]=pos[(i+2)%5],L=Math.hypot(c-a,d-b),ux=(c-a)/L,uy=(d-b)/L,k=mf&&f===mf?'v':mf&&ETOILE[f]===mf?'r':'n';
    h+='<line x1="'+n(a+ux*29)+'" y1="'+n(b+uy*29)+'" x2="'+n(c-ux*31)+'" y2="'+n(d-uy*31)+'" class="mr-f etoile '+k+'" data-a="'+f+'" data-b="'+ROUE5[(i+2)%5]+'" data-k="'+k+'" marker-end="url(#mr'+k+')"/>'});
  /* LABO : le plan choisi se voit de loin (plus gros, halo d'or qui respire, étiquette « NOUS ») ; la maîtrise se lit sur chaque rond :
     Rodée = anneau d'argent, Maîtrisée = anneau d'or qui brille, Signature = double anneau d'or, couronne qui tourne et étoiles. */
  const noeud=(f,x,y)=>{const pk=presetDe(f),R=rangement(f),ok=jouable(pk,R),moiIci=mk===f,lui=(f==='centre'?pred&&!ef:f===ef),vs=!et||f==='centre'?'':forceTeinte(f,et)>0?'v':forceTeinte(et,f)>0?'r':'';
    const sig=!!SCHEMAS[pk],nomR=f==='centre'?'Neutre':COUL[f].nom,ouvre=mUI.fan===f,mt=palierDe(moi,pk),rr=moiIci?27:23;
    let g='<g class="mr-n'+(f==='centre'?' mr-centre':'')+(moiIci?' moi':'')+(ouvre?' ouvre':'')+(ok?'':' pale')+' mt'+mt+'" data-act="roueC" data-v="'+f+'" role="button" tabindex="0" aria-pressed="'+moiIci+'" aria-label="'+esc(nomR)+' : '+esc(nomCourt(pk))+', maîtrise '+MAIT_NOMS[mt]+(moiIci?' (choisi, touchez encore pour changer)':'')+'">';
    if(moiIci)g+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+(rr+9)+'" class="mr-halo"/>';
    if(vs)g+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+(rr+6)+'" class="mr-vs '+vs+'"/>';
    /* 21/12 (Juju) : plus d'anneaux de maîtrise sur la roue : la seule jauge est sous le disque */
    g+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+rr+'" '+(f==='centre'?'class="mr-c mr-cc"':'fill="'+COUL[f].c+'" class="mr-c"')+'/>';
    if(sig||EMBL_IMG.has(pk))g+='<g transform="translate('+n(x)+' '+n(y)+')">'+(EMBL_IMG.has(pk)?'<image href="img/embl/'+pk+'.webp" x="-'+(rr-2)+'" y="-'+(rr-2)+'" width="'+(2*rr-4)+'" height="'+(2*rr-4)+'" clip-path="url(#mrclip'+(moiIci?'g':'')+')" preserveAspectRatio="xMidYMid slice"/>':'<svg x="-'+(rr-6)+'" y="-'+(rr-6)+'" width="'+(2*rr-12)+'" height="'+(2*rr-12)+'" viewBox="0 0 24 24" fill="none" stroke="#2a1d10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(EMBLEMES[pk]||'')+'</svg>')+'</g>'
      +'<text x="'+n(x)+'" y="'+n(y+rr+13)+'" class="mr-l">'+esc(nomCourt(pk))+'</text>';
    else{const lab=nomCourt(pk),lim=moiIci?6:7; /* LABO 10/10 (t2) : un nom long (« Pressing ») reste dans sa pastille */
      g+='<text x="'+n(x)+'" y="'+n(y+4)+'"'+(moiIci?' class="mr-big"':'')+(lab.length>=lim?' textLength="'+(2*rr-7)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(lab)+'</text>'}

    if(moiIci||lui){const t=moiIci&&lui?(devine?'NOUS · EUX ?':'NOUS · EUX'):moiIci?'NOUS':devine?'EUX ?':'EUX',w=t.length*6+12;
      g+='<g class="mr-tag '+(moiIci?'nous':'eux')+'"><rect x="'+n(x-w/2)+'" y="'+n(y-rr-19)+'" width="'+w+'" height="13" rx="6.5"/><text x="'+n(x)+'" y="'+n(y-rr-9.5)+'">'+t+'</text></g>'}
    if(moiIci&&(R.connus.length||R.inconnus))g+='<text x="'+n(x+rr-3)+'" y="'+n(y+rr-1)+'" class="mr-ch">▾</text>';
    const na=(adv[f]||[]).length;if(na){const ax=x+rr-2,ay=y-rr+4;g+='<g class="mr-adv"><title>'+pl(na,'signature','signatures')+' que leurs titulaires permettent dans cette couleur</title><rect x="'+n(ax-12)+'" y="'+n(ay-7)+'" width="24" height="13" rx="6.5"/><text x="'+n(ax)+'" y="'+n(ay+3)+'">eux'+(na>1?' '+na:'')+'</text></g>'}
    return g+'</g>'};
  ROUE5.forEach((f,i)=>{h+=noeud(f,...pos[i])});h+=noeud('centre',cx,cy);
  return h+'</svg>'}
/* LABO : « Où sont mes signatures ? » : une petite ligne sous la roue, chaque signature connue avec le rond où elle se range ; la toucher ouvre ce rond */
function indexSigs(moi){if(!ouvert('sig'))return'';const carnet=(moi.strat||{}).carnet||[],poss=rangement('centre').poss;
  const L=SCHEMA_IDS.filter(k=>TACTIQUES[k]&&(carnet.includes(k)||poss.includes(k)));if(!L.length)return'';
  const ord=ROUE5.concat(['centre']);L.sort((a,b)=>ord.indexOf(FAM_K(a))-ord.indexOf(FAM_K(b)));
  return'<div class="m-index" aria-label="Où sont rangées vos signatures"><span class="mi-t">Où sont mes signatures ?</span><div class="mi-l">'+L.map(k=>{const f=FAM_K(k),ok=poss.includes(k);
    return'<button class="mi-s'+(ok?'':' off')+'" data-act="roueOuvre" data-v="'+f+'" title="'+esc(nomCourt(k))+' : '+(f==='centre'?'au centre (neutre)':'dans le '+COUL[f].nom)+(ok?'':' · pas jouable ce soir')+'">'
      +'<span class="mi-e" style="--c:'+(f==='centre'?'#8a8378':COUL[f].c)+'"'+(f==='centre'?' data-centre="1"':'')+'>'+embleme(k,22)+'</span><span class="mi-n">'+esc(nomCourt(k))+'<small>'+(f==='centre'?'centre':COUL[f].nom)+'</small></span></button>'}).join('')+'</div></div>'}
/* l'éventail d'un rond : mes plans de cette couleur, puis ceux de l'adversaire et mon pronostic */
/* LABO : l'effet de chaque plan sur vos chances de victoire, tiré du calcul du stratège (s'il est déjà fait pour vos réglages actuels) */
function deltaPlan(k,cur){if(k===cur||leviersCache.cle!==clePronostic()||!leviersCache.r)return'';const l=leviersCache.r.leviers.find(x=>x.app&&x.app.tactique===k);if(!l)return'';
  const d=Math.round(l.dv*100);return'<small class="delta '+(d>=2?'v':d<=-2?'r':'')+'">'+(Math.abs(d)<2?'Chances de victoire : à peu près pareil':'Chances de victoire : '+(d>0?'+':'−')+pl(Math.abs(d),'point'))+'</small>'}
function eventail(f,pred){const R=rangement(f),moi=moiT(),pm=prochainMatch(S,moi),pk=presetDe(f),carnet=(moi.strat||{}).carnet||[],cur=S.choix.tactique||'equilibre';
  const coul=f==='centre'?'#8a8378':COUL[f].c,nomR=f==='centre'?'Le centre (plans neutres)':'Le '+COUL[f].nom;
  const tete=f==='centre'?'Hors de la roue, avec des liens à demi-bonus : l\'Équilibré bat le Chaos et la Lecture du jeu ; le Chaos bat la Lecture et le gris, craint le vert et l\'Équilibré.':majL(liensTxt(f,true))+'.';
  const opt=k=>{const ok=jouable(k,R),neuf=SCHEMAS[k]&&!carnet.includes(k),e=etatContre(k,pred);
    return'<button class="fan-o'+(k===pk?' range':'')+(cur===k?' on':'')+(ok?'':' off')+'" data-act="roueMet" data-v="'+f+'|'+k+'">'
      +(SCHEMAS[k]?embleme(k,40):'<span class="fan-rond" style="background:'+coul+'"></span>')
      +'<span class="fan-tx"><b>'+esc(nomCourt(k))+(neuf?'<i class="m-neuf">nouvelle</i>':'')+(k===pk?'<i class="fan-ici">dans le rond</i>':'')+'</b>'
      +(SCHEMAS[k]?preuveHTML(preuveSig(k,R.P0)):'<small>'+(k==='equilibre'?'Aucun risque, aucun bonus.':esc(TACTIQUES[k].desc||''))+'</small>')
      +(e?'<small class="'+e+'">'+(e==='v'?'contre leur plan prévu':'contré par leur plan prévu')+'</small>':'')+deltaPlan(k,cur)+'</span></button>'};
  let h='<div class="m-fan" style="--c:'+coul+'"><div class="fan-t"><b>'+nomR+'</b><button class="fermer-x" data-act="roueFerme" aria-label="Fermer">×</button></div><p class="fan-s">'+tete+'</p>'
    +'<div class="fan-l">'+[R.base].concat(R.connus).map(opt).join('')+'</div>'
    +(R.inconnus?'<p class="note fan-n">Encore '+pl(R.inconnus,'signature','signatures')+(f==='centre'?(R.inconnus>1?' neutres':' neutre'):' de cette couleur')+' à découvrir.</p>':'');
  /* côté adversaire */
  if(pm){const A=pm.adv,eux=(sigsAdverses()[f]||[]),pr=pronoEux(A),cands=(f==='centre'?['equilibre']:[f]).concat(eux);
    h+='<div class="fan-eux"><span class="fan-e-t">Votre pronostic sur '+esc(A.court)+' :</span><div class="fan-e-l">'
      +cands.map(k=>{const connu=connaitTac(moi,k);return'<button class="fan-e'+(pr===k?' on':'')+'" data-act="roueEux" data-v="'+k+'">'+(SCHEMAS[k]?(connu?embleme(k,26):'<span class="fan-q">?</span>'):'<span class="fan-rond petit" style="background:'+coul+'"></span>')
        +'<span>'+esc(connu?nomCourt(k):'Une formation inconnue')+(SCHEMAS[k]?'<small>leurs titulaires la permettent</small>':'')+'</span>'+(pr===k?'<em>mon pronostic</em>':'')+'</button>'}).join('')
      +'</div>'+derniersPlansHTML(A)+'<p class="note" style="margin:4px 0 0">'+(pr?'<b>Pronostic noté : '+esc(connaitTac(moi,pr)?nomCourt(pr):'une formation inconnue')+'.</b> Vos plans qui le battent sont marqués « contre leur plan prévu ». Touchez-le de nouveau pour l\'effacer.':'Touchez le plan que vous pensez qu\'ils joueront : la roue montre alors qui contre qui.'+(pred?' (Votre stratège a déjà sa lecture.)':''))+' Ici, seuls les plans de cette couleur : ouvrez une autre couleur pour pronostiquer un autre plan.</p></div>'}
  return h+'</div>'}
/* LABO : ce que tout le monde peut voir sans stratège, comme on regarde les matchs d'un adversaire : ses derniers plans de jeu */
function derniersPlans(A,n){return(S.hist||[]).filter(h=>h.d===A.id||h.e===A.id).slice(-(n||3)).reverse().map(h=>{const k=h.d===A.id?0:1,o=S.teams[k?h.d:h.e];
  return{t:h.o[k].t,c:h.o[k].c,club:o?o.court:'?',r:h.sc[k]>h.sc[1-k]?'gagné':h.sc[k]<h.sc[1-k]?'perdu':'nul',j:h.j,s:h.s}})}
/* Labo 10/10 (t8, décision de Juju) : les plans sont publics après le match, amis compris (le stratège les apprend) */
function derniersPlansHTML(A){const L=derniersPlans(A,3);if(!L.length)return'';
  return'<p class="note derniers-plans"><b>Leurs derniers matchs :</b> '+L.map(x=>'<span>'+(x.t==='?'||!TACTIQUES[x.t]||(TACTIQUES[x.t].secret&&!connaitTac(moiT(),x.t))?'une formation inconnue':esc(nomCourt(x.t)))+' <small>(contre '+esc(x.club)+', '+x.r+')</small></span>').join(' · ')+'</p>'}
/* ce que donne un plan face au plan supposé d'en face */
function etatContre(k,pred){if(!pred||!TACTIQUES[k]||!TACTIQUES[pred])return null;if(batT(k,pred))return'v';if(batT(pred,k))return'r';return null} /* 17/12 : le graphe complet (jokers compris, à demi-bonus : voir pctFace) */
/* la maîtrise du plan choisi, en une ligne */
/* le compte de l'album, partout le même : les signatures sur 16, et les états secrets à part */
function compteAlbum(T){const c=(T&&T.strat&&T.strat.carnet)||[],n=SECRET_IDS.filter(k=>c.includes(k)).length;return SCHEMA_IDS.filter(k=>c.includes(k)).length+' / '+SCHEMA_IDS.length+(n?' · '+pl(n,'état secret','états secrets'):'')}
/* LABO : la preuve qu'une signature est jouable (ou ce qui lui manque), condition par condition, avec les titulaires du soir */
function preuveSig(k,P0){const P=P0.filter(p=>!p.temp),nR=r=>P.filter(p=>p.race===r).length,nPo=po=>P.filter(p=>p.poste===po).length,pr=p=>esc(String(p.nom).split(' ')[0]);
  const c=(n,b,mot,mots)=>[n>=b,(n>=b?'':n+' sur ')+b+' '+(b>1?mots:mot)];
  const R3={ballet:['elfe','elfes'],curee:['orque','orques'],verrou:['nain','nains'],septieme:['humain','humains'],ombres:['elfe noir','elfes noirs'],nuee:['gobelin','gobelins']},RID={ballet:'elfe',curee:'orque',verrou:'nain',septieme:'humain',ombres:'elfenoir',nuee:'gobelin'};
  if(R3[k])return[c(nR(RID[k]),2,...R3[k])]; /* 17/12 : deux du même peuple suffisent */
  switch(k){
    case'belier':return[c(nPo('Cogneur'),3,'cogneur','cogneurs'),c(nPo('Pilier'),1,'pilier','piliers')];
    case'commando':{const pi=nPo('Pilier');return[[pi===0,pi?pi+' pilier'+(pi>1?'s':'')+' : il n\'en faut aucun':'aucun pilier'],c(nPo('Coureur'),3,'coureur','coureurs')]}
    case'academie':return[c(P.filter(p=>(p.age||25)<=21).length,4,'titulaire de 21 ans ou moins','titulaires de 21 ans ou moins')];
    case'lecture':return[c(nPo('Passeur'),2,'passeur','passeurs')];
    case'vieillegarde':return[c(P.filter(p=>(p.age||25)>=30).length,3,'titulaire de 30 ans ou plus','titulaires de 30 ans ou plus')];
    case'pacte':return[[nR('orque')>0,'au moins un orque'],[nR('gobelin')>0,'au moins un gobelin']];
    case'troupeau':return[c(nR('mastodonte'),2,'mastodonte','mastodontes')];
    case'chaos':{const np=new Set(P.map(p=>p.race)).size,nc=nR('chaos');return nc>=2?[[true,'2 joueurs du Chaos']]:[c(np,4,'peuple différent','peuples différents')].concat(nc?[[false,'ou '+nc+' joueur du Chaos sur 2']]:[])}
    case'orchestre':{const Q=P.filter(p=>p.poste==='Passeur'),out=[];
      if(Q.length===1){const n=notePoste(Q[0]);out.push([true,'un seul passeur : '+pr(Q[0])]);out.push([n>=60,'sa note de poste : '+n+(n>=60?'':', il faut 60')])}
      else out.push([false,Q.length?Q.length+' passeurs : il en faut un seul':'aucun passeur : il en faut un']);
      out.push(c(nPo('Coureur'),3,'coureur','coureurs'));return out}
    case'cousins':return[[nR('elfe')>0,'au moins un elfe'],[nR('elfenoir')>0,'au moins un elfe noir']];
    case'pelote':return[c(nPo('Passeur'),2,'passeur','passeurs'),c(nPo('Coureur'),2,'coureur','coureurs')];
    case'feinte':return[c(nPo('Coureur'),2,'coureur','coureurs'),c(nPo('Pilier'),2,'pilier','piliers')];
    case'bouclier':return[c(nPo('Pilier'),2,'pilier','piliers')];
    case'capitaine':{const m=moiT(),cp=m&&P.find(p=>!p.temp&&p.id===m.brassard);return[[!!cp,cp?pr(cp)+' porte le brassard ('+pl(ancClub(cp),'match')+' au club)':'votre capitaine (le brassard) n\'est pas titulaire']]} /* 21/12 : « Capitaine » */
    case'banc':{const n=bancValide(moiT(),P);return[[n>=3,(n>=3?'':n+' sur ')+'3 remplaçants valides']]}
    case'catapulte':{const cg=P.some(p=>p.poste==='Cogneur'&&(p.f||0)>=20);return[[cg,'un cogneur de force 20 ou plus'],c(nPo('Coureur'),1,'coureur','coureurs')]}
  }
  return[[!!(SCHEMAS[k]&&SCHEMAS[k].test(P0,{})),(SCHEMAS[k]||{}).cond||'']]}
const preuveHTML=L=>'<span class="m-preuve">'+L.map(([ok,t])=>'<span class="'+(ok?'ok':'ko')+'">'+(ok?'✓':'✗')+' '+t+'</span>').join('')+'</span>';
function maitriseLigne(T,k){if(SCHEMAS[k]||!TACTIQUES[k]||k==='equilibre')return'';return'<div class="m-mait">'+barreXP(T,k)+'</div>';const n=maitrise(T,k),xp=((T.strat||{}).xp||{})[k]||0,sd=seuilsDe(k),av=n?sd[n-1]:0,suiv=sd[n];
  /* LABO : la maîtrise en barre, avec ses trois crans : on voit le prochain niveau approcher */
  const pct=n>=3?100:Math.max(3,Math.min(100,Math.round(100*(xp-av)/((suiv||1)-av))));
  return'<div class="m-mait"><div class="mm-t"><span>Maîtrise : <b>'+MAIT_NOMS[n]+'</b>'+(n?' (+'+n+' %)':'')+'</span><small>'+(n<3&&suiv?'« '+MAIT_NOMS[n+1]+' » dans environ '+pl(Math.max(1,Math.ceil(suiv-xp)),'match'):'au sommet')+'</small></div>'
    +'<div class="mm-barre n'+n+'" style="--c:'+coulHex(k)+'"><i style="width:'+pct+'%"></i>'+[1,2,3].map(x=>'<em class="'+(n>=x?'ok':'')+'"></em>').join('')+'</div></div>'}
function planDeJeu(moi,c,r){const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  const lu=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,pmx=prochainMatch(S,moi),prono=pmx?pronoEux(pmx.adv):null;
  const pred=prono||lu,devine=!!prono;
  let eux;if(prono)eux='<span class="m-eux-l">Eux, selon vous :</span>'+pointCoul(prono)+'<b>'+esc(connaitTac(moi,prono)?nomCourt(prono):'une formation inconnue')+'</b>'+(lu&&lu!==prono?' <small>(le stratège lit '+esc(nomCourt(lu))+')</small>':'');
  else if(pred)eux='<span class="m-eux-l">Eux :</span>'+pointCoul(pred)+'<b>'+esc(nomCourt(pred))+'</b>'+(r.conf?' <small>sûr à '+Math.round(r.conf*100)+' %</small>':'');
  else if(r&&r.inconnue)eux='<span class="m-eux-l">Eux :</span> une formation inconnue'+(r.genre?', plutôt '+esc(r.genre):'');
  else eux=''; /* 21/12 (Juju, lisibilité) : « sans stratège » est déjà dit dans le résumé de l'étape : plus de doublon */
  const mf=couleurPlan(cur),ec=etatContre(cur,pred),lt=liensDe(teintePlan(cur)),pv=L0=>L0.map(nomLien).join(' et ');
  /* 21/12 (Juju) : en NOMS de plans (« bat le Mur et le Jeu au sol »), pas en couleurs ; les demi-bonus fondus dans la liste */
  const nP=x=>esc(NOM_PLAN_L[x]||nomLien(x)),pvN=L0=>etListe(L0.map(nP))||'personne';
  const phrase='<b>'+esc(nomCourt(cur))+'</b> <span class="fp-v">bat '+pvN(lt.b.concat(lt.bh))+'</span> · <span class="fp-r">craint '+pvN(lt.c.concat(lt.ch))+'</span>'
    +(ec==='v'?'<br><span class="fp-v">Face à leur '+esc(nomCourt(pred))+' : vous les contrez (+'+pctFace(cur,pred)+' %).</span>':ec==='r'?'<br><span class="fp-r">Face à leur '+esc(nomCourt(pred))+' : vous êtes contré (−'+pctFace(cur,pred)+' %).</span>':'');
  const st=moi.strat||{},carnet=st.carnet||[],sigs=L.filter(k=>!TACTIQUE_IDS.includes(k)),autres=SCHEMA_IDS.concat(SECRET_IDS||[]).filter(k=>carnet.includes(k)&&!L.includes(k)&&TACTIQUES[k]);
  const P0=onzeDe(moi).tit;
  const chip=k=>{const e=etatContre(k,pred),neuf=!carnet.includes(k);return'<button class="m-sig'+(cur===k?' on':'')+'" data-act="tactique" data-v="'+k+'" aria-pressed="'+(cur===k)+'">'+pointCoul(k)+'<span><b class="m-sig-n">'+esc(nomCourt(k))+(neuf?'<i class="m-neuf">nouvelle</i>':'')+(e?'<small class="'+e+'">'+(e==='v'?'les contre':'contré')+'</small>':'')+'</b>'+preuveHTML(preuveSig(k,P0))+'</span></button>'};
  const nSig=sigs.length;
  if(PLATEAU_ORBITES)return(eux?'<p class="m-eux">'+eux+'</p>':'')+orbitesPlan(moi,c,L,cur,r)+(SCHEMAS[cur]?blocSignature():''); /* 25/12 (Juju, maquette 40) : le plan en orbites */
  return(eux?'<p class="m-eux">'+eux+'</p>':'')+'<div class="plan-table">'+roueMatch(cur,pred,devine)
    +plateauStrat(c,L,cur,r)+'</div>' /* 18/12 (étape 9) : le plateau des disques ; (ergonomie) roue + réceptacles + main de disques dans un seul écran */
    +'<p class="m-roue-p">'+phrase+'</p>' /* 21/12 (Juju) : une seule jauge de maîtrise, sous chaque disque ; l'album passe dans la ligne « qui bat qui ? » */
    +(SCHEMAS[cur]?blocSignature():'')} /* 25/12 : les consignes permanentes sont dans « Réglages avancés » */
/* 18/12 (MAJ inter saison 1-2) : « Mes consignes permanentes », pour les amis pressés. Envoyées avec les ordres (perm) ; l'intendant s'en sert
   quand vous n'avez rien réglé pour un match. */
const PERM_BASES=['sol','contre','pressing','aerien','mur','equilibre'];
function blocPermanentes(){const P=S.permanentes||{},R0=P.regles||[],L=tacDispo().filter(k=>!TACTIQUES[k].secret||(moiT().strat&&(moiT().strat.carnet||[]).includes(k)));
  const opt=(liste,v,vide)=>(vide?'<option value="">'+vide+'</option>':'')+liste.map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(nomCourt(k))+'</option>').join('');
  const regle=i=>{const x=R0[i]||{};return'<div class="perm-regle">Si l\'adversaire joue souvent <select data-act="perm" data-v="si'+i+'" aria-label="Plan de l\'adversaire, règle '+(i+1)+'">'+opt(PERM_BASES,x.si,'—')+'</select> je joue <select data-act="perm" data-v="alors'+i+'" aria-label="Ma réponse, règle '+(i+1)+'">'+opt(L,x.alors,'—')+'</select></div>'};
  const n=(P.plan?1:0)+R0.length+(P.consigne?1:0)+(P.rotation===false?1:0);
  return'<details class="regles perm"><summary>Mes consignes permanentes <small>'+(n?pl(n,'réglage'):'pour les soirs où vous oubliez')+'</small></summary>'
    +'<p class="note" style="margin-top:6px">Si vous ne passez pas avant un match, l\'intendant reprend vos derniers réglages en suivant ces consignes ; au-delà de deux matchs, il pilote seul, avec elles. Sans consigne, il lit les derniers plans de l\'adversaire et choisit le sien.</p>'
    +'<label class="lg-mini large">Plan par défaut<select data-act="perm" data-v="plan">'+opt(L,P.plan,'Automatique : l\'intendant lit l\'adversaire')+'</select></label>'
    +regle(0)+regle(1)+regle(2)
    +'<label class="lg-mini large">Consigne par défaut<select data-act="perm" data-v="consigne">'+opt([],null,'Automatique (prudente si plusieurs fatigués)')+['prudent','normal','brutal'].map(k=>'<option value="'+k+'"'+(P.consigne===k?' selected':'')+'>'+{prudent:'Prudente',normal:'Normale',brutal:'Brutale'}[k]+'</option>').join('')+'</select></label>'
    +'<label class="lg-mini large">Les fatigués<select data-act="perm" data-v="rotation"><option value="1"'+(P.rotation!==false?' selected':'')+'>les faire souffler (rotation)</option><option value="0"'+(P.rotation===false?' selected':'')+'>garder mon équipe type</option></select></label></details>'}
/* les signatures déjà découvertes mais pas jouables avec les titulaires de ce soir, et ce qu'il leur faut */
function autresSignatures(moi,L){const st=moi.strat||{},A=SCHEMA_IDS.filter(k=>(st.carnet||[]).includes(k)&&!L.includes(k)),n=(st.carnet||[]).length,tot=SCHEMA_IDS.length+SECRET_IDS.length;
  return'<div class="m-autres">'+(A.length?'<span class="m-autres-t">Vos autres signatures, pas jouables ce soir :</span>'+A.map(k=>'<span class="m-sig-off">'+pointCoul(k)+'<b>'+esc(nomCourt(k))+'</b><small>il faut '+esc(SCHEMAS[k].cond)+'</small></span>').join(''):'')
    +'<button class="m-et" data-act="carnet">'+picto('etoile',15)+'<span>Album des signatures <b>'+n+' / '+tot+'</b></span></button></div>'}
/* la roue des couleurs, en simple dessin (pour « qui bat qui ? ») */
/* 17/12 : les flèches de l'étoile, d'une boîte à l'autre (droites, en pointillés : même force que le tour) */
function flechesEtoile(pos,haut){const ctr=i=>[pos[i][0],pos[i][1]+16],rect=i=>[pos[i][0]-56,pos[i][1],pos[i][0]+56,pos[i][1]+(haut?haut[i]:32)];
  const sortie=(ax,ay,dx,dy,r)=>{let t=Infinity;if(dx>0)t=Math.min(t,(r[2]-ax)/dx);if(dx<0)t=Math.min(t,(r[0]-ax)/dx);if(dy>0)t=Math.min(t,(r[3]-ay)/dy);if(dy<0)t=Math.min(t,(r[1]-ay)/dy);return t};
  return ROUE5.map((f,i)=>{const j=(i+2)%5,[ax,ay]=ctr(i),[cx,cy]=ctr(j),dx=cx-ax,dy=cy-ay,L=Math.hypot(dx,dy),t1=sortie(ax,ay,dx,dy,rect(i))+4/L,t2=1-sortie(cx,cy,-dx,-dy,rect(j))-9/L;
    return'<path class="etoile" d="M'+(ax+dx*t1).toFixed(1)+' '+(ay+dy*t1).toFixed(1)+' L'+(ax+dx*t2).toFixed(1)+' '+(ay+dy*t2).toFixed(1)+'"/>'}).join('')}
function roueStatique(){const pos=[[170,6],[282,108],[246,236],[94,236],[58,108]];
  return'<svg class="roue5" viewBox="0 -4 340 290" role="img" aria-label="Chaque couleur bat les deux couleurs vers lesquelles pointent ses flèches : la suivante sur le tour, et celle d\'après par l\'étoile"><defs><marker id="rcs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path class="rc-pt" d="M0,0L10,5L0,10z"/></marker></defs>'
    +'<g class="rc-f" marker-end="url(#rcs)"><path d="M228 22 Q268 50 280 102"/><path d="M296 140 Q302 196 276 232"/><path d="M188 252 L152 252"/><path d="M64 232 Q38 196 44 140"/><path d="M60 102 Q72 50 112 22"/>'+flechesEtoile(pos)+'</g>'
    +'<circle cx="170" cy="150" r="34" fill="#2c2c2a" stroke="#888780"/><text x="170" y="154" fill="#d3d1c7" font-size="12">Équilibré</text>'
    +ROUE5.map((f,i)=>{const C=COUL[f],[x,y]=pos[i];return'<rect x="'+(x-56)+'" y="'+y+'" width="112" height="32" rx="9" fill="'+C.f+'" stroke="'+C.c+'" stroke-width="2"/><text x="'+x+'" y="'+(y+21)+'" fill="'+C.t+'" font-size="14" font-weight="800">'+esc(nomCourt(f))+'</text>'}).join('')+'</svg>'}
/* LABO : l'état des volets de l'onglet Match (affiche, sac, pastille choisie, ordre ouvert) */
const mUI={aff:false,sac:false,pas:null,ord:null,autres:false,fan:null,plan:false,adv:false,etape:null,fam:null,dqX:null};let etapeVisee=null;
/* 18/12 (ergonomie) : après chaque dessin, l'étape qu'on vient d'ouvrir monte en haut de l'écran (sous les sous-onglets) ; la main de disques garde sa position */
function apresDessinMatch(){if(typeof UN_ECRAN==='undefined'||!UN_ECRAN)try{if(typeof trAjuster==='function')trAjuster()}catch(e){} /* sinon ueAjuster s'en charge juste après */try{if(typeof orbitesApres==='function')orbitesApres()}catch(e){}try{const st=document.querySelector('.main-dq .dq-strip');
  if(st){if(mUI.fam&&mUI.dqX===null){const g=st.querySelector('.dq-fam[data-fam="'+mUI.fam+'"]');if(g)mUI.dqX=g.offsetLeft-st.offsetLeft}if(mUI.dqX!==null)st.scrollLeft=mUI.dqX;st.addEventListener('scroll',()=>{mUI.dqX=st.scrollLeft},{passive:true})}
  if(etapeVisee){const e=document.querySelector('.m-etape[data-e="'+etapeVisee+'"]');etapeVisee=null;if(e){const so=document.querySelector('.vue>.sous');const y=e.getBoundingClientRect().top+scrollY-((so&&so.offsetHeight)||0)-6;window.scrollTo(0,Math.max(0,y))}}}catch(e){}}const pasVus=new Set(),pasConnus=new Set();
/* LABO (13/12) : les pastilles déjà lues le restent d'une visite à l'autre */
try{JSON.parse(localStorage.getItem('wb-pasvus')||'[]').forEach(k=>pasVus.add(k))}catch(e){}
function noterPasVu(k){if(pasVus.has(k))return;pasVus.add(k);try{localStorage.setItem('wb-pasvus',JSON.stringify([...pasVus].slice(-200)))}catch(e){}}
function blocMiTemps(c){const L=tacDispo(),mt=c.mt||{},opt=v=>'<option value="">Ne rien changer</option>'+[...new Set(L.concat(v&&TACTIQUES[v]?[v]:[]))].map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(TACTIQUES[k].nom)+'</option>').join('');
  return'<p class="note" style="margin:0 0 6px">Ce que votre équipe fera à la pause, selon le score. Un plan joué après la pause progresse aussi, un peu moins qu\'au coup d\'envoi.</p>'
    +[['devant','Si on mène'],['egal','À égalité'],['mene','Si on est mené']].map(([k,l])=>'<label class="lg-mini large">'+l+' <select data-act="mt" data-v="'+k+'">'+opt(mt[k])+'</select></label>').join('')}
function tacOuverte(c){return true;let v=null;try{v=localStorage.getItem('wb-tac')}catch(e){}
  if(v==='1')return true;return(c.tactique&&c.tactique!=='equilibre')||!!c.marque||!!c.pot||Object.keys(ordresValides(S)).length>0}
/* cibler un adversaire, ou protéger un coéquipier */
function blocOrdresJoueurs(moi,cible,adv){
  const{tit}=onzeDe(moi);const O=S.choix.ordres||{};const valide=ordresValides(S);
  const elig=tit.filter(p=>!p.temp&&(p.poste==='Cogneur'||(p.race==='elfenoir'&&(p.sp||0)>=20)));
  if(!elig.length)return'';
  /* les Ombres : le contrat remplace le ciblage des cogneurs et des elfes noirs (sauf garde du corps), comme au coup d'envoi */
  const ombres=S.choix.tactique==='ombres';let chasse={};
  if(ombres){const L2=adv?onzeDe(adv).tit.concat(onzeDe(adv).reste).filter(q=>!q.temp):cible;let ct=((S.choix.sig||{}).contrats||[]).filter(id=>L2.some(q=>q.id===id));
    if(!ct.length)ct=cible.filter(q=>!q.temp).sort((a,b)=>puissance(b)-puissance(a)).slice(0,2).map(q=>q.id);
    ct=ct.slice(0,sigNiv(moi,'ombres',tit)>=2?2:1);let k=0;
    if(ct.length)tit.filter(p=>!p.temp&&(p.poste==='Cogneur'||p.race==='elfenoir')).forEach(p=>{const o=valide[p.id];if(!o||o.k!=='garde'){const q=L2.find(z=>z.id===ct[k%ct.length]);chasse[p.id]=q?q.nom:'';k++}})}
  const lignes=elig.map(p=>{const x=valide[p.id];const v=x?(x.k==='cible'?'c:':'g:')+x.id:'';
    const assassin=p.race==='elfenoir'&&(p.sp||0)>=20;
    const protegeables=tit.filter(q=>q!==p&&!q.temp);
    const sel='<select data-act="ordre" data-id="'+p.id+'" aria-label="Ordre pour '+esc(p.nom)+'"><option value="">Jeu normal</option>'
      +'<optgroup label="'+(assassin?'Cibler (assassinat ciblé)':'Cibler un adversaire')+'">'+cible.filter(q=>!q.temp).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id)).map(q=>'<option value="c:'+q.id+'"'+(v==='c:'+q.id?' selected':'')+'>🎯 '+(dangerDe(q.id)?CRANE.repeat(dangerDe(q.id))+' ':'')+esc(q.nom)+' · '+q.poste.toLowerCase()+'</option>').join('')+'</optgroup>'
      +(()=>{const bancAdv=(adv?adv.joueurs:[]).filter(q=>dispo(q)&&!q.temp&&!cible.includes(q)).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id));return bancAdv.length?'<optgroup label="Pas titulaire (sinon, leur meilleur joueur du même poste)">'+bancAdv.map(q=>'<option value="c:'+q.id+'"'+(v==='c:'+q.id?' selected':'')+'>🎯 '+(dangerDe(q.id)?CRANE.repeat(dangerDe(q.id))+' ':'')+esc(q.nom)+' · '+q.poste.toLowerCase()+' · banc</option>').join('')+'</optgroup>':''})()
      +(p.poste==='Cogneur'?'<optgroup label="Protéger un coéquipier">'+protegeables.map(q=>'<option value="g:'+q.id+'"'+(v==='g:'+q.id?' selected':'')+'>🛡 '+esc(q.nom)+' · '+q.poste.toLowerCase()+'</option>').join('')+'</optgroup>':'')+'</select>';
    const eff=!x?'Il cogne au hasard des mêlées.':x.k==='cible'?(assassin?'S\'il tente un assassinat, ce sera sur sa cible. ':'')+'Ses coups visent surtout sa cible (2 fois sur 3), un peu plus fort. Il cogne aussi un peu plus souvent.':'Quand on frappe son protégé, il s\'interpose souvent (environ une fois sur deux, plus s\'il est fort) et encaisse à sa place, en amortissant. Il arrête aussi un assassinat une fois sur deux. En échange, il cogne deux fois moins.';
    return'<div class="ordre-j"><span class="mini-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><div><b>'+esc(p.nom)+'</b><small>'+p.poste.toLowerCase()+(assassin?' · assassin':'')+' · FOR '+p.f+'</small>'+sel+(chasse[p.id]!==undefined?'<p class="effet contrat-ombres"><b>Remplacé par le contrat des Ombres</b> : au coup d\'envoi, il chasse '+(chasse[p.id]?esc(chasse[p.id]):'la victime du contrat')+(x&&x.k==='cible'?' au lieu de sa cible.':'.')+' Seul l\'ordre de protéger reste prioritaire.</p>':'<p class="effet">'+eff+'</p>')+'</div></div>'}).join('');
  const nb=Object.keys(valide).length;
  return'<section class="bloc"><details class="avance ordres-j"'+(nb?' open':'')+'><summary>Ordres aux joueurs <small>'+(nb?pl(nb,'ordre donné','ordres donnés'):'cibler ou protéger')+'</small></summary><p class="note" style="margin:6px 0 8px">Vos cogneurs peuvent <b>cibler</b> un adversaire pour lui faire mal, ou <b>protéger</b> un coéquipier en garde du corps. Vos elfes noirs assassins peuvent choisir leur victime. Les ordres restent valables tant que la cible est là.</p>'+(ombres&&Object.keys(chasse).length?'<p class="note contrat-ombres" style="margin:0 0 8px">Vous jouez <b>les Ombres</b> : vos cogneurs et vos elfes noirs chassent la victime du contrat, quel que soit leur ciblage. Pour viser quelqu\'un d\'autre, passez par un joueur qui n\'est ni cogneur ni elfe noir.</p>':'')+lignes+'</details></section>';
}
/* 01/01 (Juju : « mon Jojo a la supercapacité Boucher, je veux que ça apparaisse ») : la super capacité d'un joueur qui n'est pas une légende */
const superCap=p=>p&&p.pvStage&&!p.leg&&POUVOIRS[p.pv]?pvVu(p.pv,p):null;
function pucesC(p){
  const P=(cl,k,txt)=>'<span class="puce '+cl+'"'+aide(aidePuce(k,p))+'>'+txt+'</span>';let h='';
  if(p.blesse>0)h+=P('alerte','blesse','✚ '+(p.blesse>1?p.blesse+' matchs':'1 match'));
  if(p.conge>0)h+=P('alerte','conge',(p.enStage?'En stage ':'Absent ')+(p.conge>1?p.conge+' matchs':'1 match'));
  if(p.suspendu)h+=P('alerte','susp','Suspendu');
  if(p.sj%3)h+=P('jaune','jaune','🟨 '+p.sj%3);
  if(p.pret)h+='<span class="puce alerte"'+aide('Prêté par '+p.pret.clubNom+' pour un seul match.')+'>Prêté</span>';if(p.veteran)h+=P('trait','veteran','Vétéran');if(p.jeune&&!p.saisons)h+=P('gain','jeune','Recrue');if(p.mercenaire)h+=p.mythe?'<span class="puce or">Mythique</span>':P('alerte','mercenaire','Mercenaire');
  if(p.leg){const L=(legendeDe(p.leg)||legMaison(p));h+='<span class="puce leg"'+aide('Légende du Wood Bowl. Pouvoir « '+pvVu(L.pv,p).nom+' » : '+pvVu(L.pv,p).desc+' Une légende inspire aussi toute son équipe (+2 % en attaque et en défense).')+'>✦ '+pvVu(L.pv,p).nom+'</span>'}
  {const v=superCap(p);if(v)h+='<span class="puce sup"'+aide('Super capacité. '+v.nom+' : '+v.desc)+'>⚡ '+esc(v.nom)+'</span>'}
  if(!p.leg&&p.etoiles)h+=P('trait','legende','★'.repeat(p.etoiles));
  if(p.trait!=='aucun')h+=P('trait','trait',TRAITS[p.trait].nom);
  if((p.sp||0)>=25)h+='<span class="puce spe"'+aide(SPECIALITES[p.race].nom+' niveau '+NIV_SPE(p.sp)+' : '+SPECIALITES[p.race].desc)+'>'+SPECIALITES[p.race].nom+'</span>';
  if(p.gain&&p.gain.n)h+=P('gain','gain','+'+p.gain.n+' '+ENTR[p.gain.k].court);if(p.gain&&p.gain.max)h+=P('maxi','max',ENTR[p.gain.max.de].court+' au max');
  return h;
}
/* 25/12 (simplification, Juju) : « Le collectif », UN seul indicateur sans chiffre (maîtrise du plan + joueurs clés + automatismes, voir collectifDe dans moteur.js) ;
   le détail seulement au toucher (bulle d'aide). Sert au toucher d'un plan et sur la fiche d'un plan ; ne dépend pas du dessin du plateau. */
function collectifInfo(k){const moi=moiT();if(typeof collectifDe!=='function'||!moi||!TACTIQUES[k])return null;let adv=null;try{const pm=S?prochainMatch(S,moi):null;adv=pm&&pm.adv||null}catch(e){}
  let c;try{c=collectifDe(moi,k,adv)}catch(e){return null}
  const liens=c.g>=NB_TIT?'toute l\'équipe se connaît':c.g>=2?c.g+' titulaires se connaissent bien':'vos titulaires se découvrent encore';
  c.mot=COLLECTIF_NOMS[c.n];c.detail='Le collectif avec ce plan, ce soir. Maîtrise du plan : '+MAIT_NOMS[c.p]+'. '+'Automatismes : '+liens+'. Il se construit en gardant ses titulaires et en rejouant ses plans ; un effectif plus fort reste ce qui compte le plus.';return c}
function collectifHTML(k){const c=collectifInfo(k);if(!c)return'';return'<span class="collectif c'+c.n+'" role="button" aria-label="Le collectif : '+c.mot+' (toucher pour le détail)"'+aide(c.detail)+'>Le collectif : <b>'+c.mot+'</b><i aria-hidden="true">?</i></span>'}
/* 25/12 (simplification, Juju) : le plan de la mi-temps n'est plus sur le plateau (trois réceptacles) : UNE ligne repliée « À la pause » dans l'étape Plan,
   fermée tant qu'on n'y a rien mis ; dedans, les trois choix de blocMiTemps (action « mt », envoyée avec les ordres en ligue). */
function blocPause(c){const mt=(c&&c.mt)||{},MT=[['devant','si on mène'],['egal','à égalité'],['mene','si on est mené']].filter(x=>mt[x[0]]&&TACTIQUES[mt[x[0]]]);
  return'<details class="regles m-pause"'+(MT.length?' open':'')+'><summary>À la pause <small>'+(MT.length?MT.map(x=>esc(nomCourt(mt[x[0]]))+' '+x[1]).join(', '):'rien de prévu : on garde le plan')+'</small></summary>'+blocMiTemps(c)+'</details>'}
