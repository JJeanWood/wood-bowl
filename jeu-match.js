'use strict';
/* LABO 10/10 (t2) : l'équipe incomplète. Le moteur complète déjà avec les meilleurs remplaçants (onzeDe) : on le dit, et « Compléter » les rend titulaires. */
function aCompleter(T){if(!T||besoinPret(S))return null;const ch=T.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp);if(places(ch)>=NB_TIT-EPS_PL)return null;
  const{tit}=onzeDe(T);return{n:fmtPlaces(places(ch)),L:tit.filter(p=>!p.titulaire&&!p.temp)}}
/* LABO 10/10 (t4) : effectif trop court. Le moteur propose les solutions (solutionEffectif(S,T) → {phrase, options:[{k:'banc'|'pret'|'marche',id,nom,prix,t}]},
   aussi dans reglagesConseilles().effectif) : une alerte avec un bouton par option. banc → appliquerSolutionEffectif ; pret → « emprunter » (même geste que
   le prêt d'urgence, routé vers le serveur en ligue) ; marche → l'achat habituel (fiche de confirmation). Sans moteur : prêt d'urgence et marché. */
function solutionEff(){if(!S)return null;try{if(typeof solutionEffectif==='function')return solutionEffectif(S,moiT())||null}catch(e){}return null}
function boutonsEffectif(sol){const mkt=(typeof ouvertL!=='function'||ouvertL('marche'))?'<button class="discret" data-act="vue" data-v="marche">Au marché</button>':'';
  const O=(sol&&sol.options)||[];if(!O.length)return'<button class="discret or" data-act="pret">Prêt d\'urgence</button>'+mkt;
  return O.slice(0,3).map((o,k)=>{const lib=o.k==='banc'?'Aligner '+esc(String(o.nom).split(' ')[0]):o.k==='pret'?'Emprunter '+esc(String(o.nom).split(' ')[0])+(o.prix?' ('+o.prix+' po)':''):'Recruter '+esc(String(o.nom).split(' ')[0])+' ('+o.prix+' po)';
    const act=o.k==='banc'?'data-act="solEff" data-v="banc" data-id="'+o.id+'"':o.k==='pret'?'data-act="emprunter" data-id="'+o.id+'"':'data-act="acheter" data-id="'+o.id+'"';
    return'<button class="discret'+(k===0?' or':'')+'" '+act+' title="'+esc(o.t||'')+'">'+lib+'</button>'}).join('')+(O.some(o=>o.k==='marche')?'':mkt)}
function alerteEffectif(){const sol=solutionEff();const n=besoinPret(S);
  if(sol&&sol.phrase){ /* LABO 10/10 (t5) : une phrase courte (le détail est dans les boutons), lisible en 390 */
    const A=sol.absents||[],prn=x=>esc(String(x.nom).split(' ')[0]),qui=A.length?' ('+A.slice(0,3).map(prn).join(', ')+(A.length>3?' et '+pl(A.length-3,'autre'):'')+(A.every(a=>/bless/.test(a.pourquoi))?', à l\'infirmerie':'')+')':'';
    const t=sol.manque>0?'il manque '+pl(sol.manque,'joueur valide','joueurs valides')+qui+'. '+((sol.options||[]).length?(sol.manque>1?'Sans renfort, des stagiaires joueront. Pour commencer :':'Une seule touche suffit :'):'Sans renfort, des stagiaires joueront.'):'des titulaires manquent'+qui+' : le banc peut les remplacer.';
    return{t:'<b>Effectif '+(sol.manque>0?'trop court':'à compléter')+'</b> : '+t,b:boutonsEffectif(sol),banc:!(sol.manque>0)}}
  if(!n)return null;
  return{t:'<b>Effectif trop court</b> : il manque '+pl(n,'joueur valide','joueurs valides')+'. Sans renfort, des stagiaires (40 partout) joueront.',b:boutonsEffectif(null)}}
function completerEquipe(T){const a=aCompleter(T);if(!a||!a.L.length)return[];
  /* 28/12 : d'abord un poste qui manque (passeur, coureur, cogneur), s'il y en a un sur le banc ; ensuite le choix du moteur */
  {const la=T.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp),banc=T.joueurs.filter(p=>dispo(p)&&!p.titulaire&&!p.temp&&!p.reserve),L=a.L.slice();['Passeur','Coureur','Cogneur'].forEach(k=>{if(la.concat(L).some(p=>p.poste===k))return;const x=banc.filter(p=>p.poste===k&&!L.includes(p)).sort((u,v)=>notePoste(v)-notePoste(u))[0];if(!x)return;
    const o=L.slice().reverse().find(p=>placeDe(p)===placeDe(x)&&la.concat(L).filter(q=>q.poste===p.poste).length>1);if(o)L[L.indexOf(o)]=x});a.L=L}
  a.L.forEach(p=>{p.titulaire=true;delete p.auBanc});return a.L}
/* LABO 10/10 (t5) : faire tourner. Chaque titulaire épuisé (forme < 50) laisse sa place au remplaçant valide le plus frais (même poste d'abord),
   s'il a au moins 25 points de forme de plus (et 55 au moins). Utilisé par l'alerte « épuisés » (un geste) et par « Régler comme le coach ».
   Ne touche ni à la caisse ni à l'effectif : en ligue, la composition part au serveur comme toute composition. */
function fraisPour(T,p,pris){const banc=T.joueurs.filter(q=>dispo(q)&&!q.temp&&!q.titulaire&&!pris.has(q)&&q.forme>=Math.max(55,p.forme+25));
  return banc.filter(q=>q.poste===p.poste).sort((a,b)=>puissance(b)-puissance(a))[0]||null}
function epuisesRemplacables(T){/* Labo 10/10 (t5, agent moteur) : une seule règle, celle du moteur (planRotation) : l'alerte, « Faire tourner », « Régler comme le coach » et le coach automatique disent la même chose */if(typeof planRotation==='function')return planRotation(T,onzeDe(T).tit).sw.map(x=>[x.sort,x.entre]);const pris=new Set();return T.joueurs.filter(p=>p.titulaire&&dispo(p)&&!p.temp&&p.forme<50).sort((a,b)=>a.forme-b.forme).map(p=>{const q=fraisPour(T,p,pris);if(q)pris.add(q);return q?[p,q]:null}).filter(Boolean)}
function faireTourner(T){const L=epuisesRemplacables(T);L.forEach(([p,q])=>{p.titulaire=false;q.titulaire=true;delete q.auBanc});return L}
/* 30/12 (Juju : « un seul bouton, tout est prêt, qui signale les oublis ») : ce qui reste à voir avant de valider, en phrases courtes */
function oublis(){const O=[];try{const net=h=>h.replace(/<button[\s\S]*?<\/button>/g,'').replace(/<(?!\/?b>)[^>]*>/g,'').trim().replace(/\s*[^.]*:$/,'');
  feuilleDeMatch(true).forEach(x=>{if(x.startsWith('<li class="alerte')||/repos conseillé/.test(x))O.push(net(x))});
  const c=typeof courrierCompte==='function'?courrierCompte():0;if(c>0)O.push('Votre courrier attend '+pl(c,'réponse')+'.')}catch(e){}return O}
function feuilleDeMatch(brut){
  const moi=moiT(),{tit}=onzeDe(moi),L=[];
  const it=(cl,txt,btn)=>{const n=((btn||'').match(/<button/g)||[]).length;L.push('<li class="'+cl+(n>1?' multi':'')+'"><span>'+txt+'</span>'+(n>1?'<div class="lb">'+btn+'</div>':(btn||''))+'</li>')}; /* LABO 10/10 (t5) : plusieurs boutons → sous le texte */
  const bEq='<button class="discret" data-act="sous" data-v="vestiaire:equipe">Voir l\'équipe</button>';
  const cpF=compterPostes(tit);const manque=Math.max(...POSTES_BASE.map(po=>cpF[po]))>=5?[]:POSTES_BASE.filter(po=>!tit.some(p=>p.poste===po&&!p.temp)&&!couvertTQ(tit,po));
  {const ae=alerteEffectif();if(ae&&!(ae.banc&&aCompleter(moi)))it('alerte',ae.t,ae.b)} /* LABO 10/10 (t5) : un seul message quand le banc suffit (« Compléter ») */
  {const aj=aCompleter(moi);if(aj)it('alerte','Seulement <b>'+aj.n+' '+(aj.n>1?'titulaires':'titulaire')+' sur '+NB_TIT+'</b> : '+(aj.L.length?'le coach fera entrer '+aj.L.map(p=>'<b>'+esc(p.nom.split(' ')[0])+'</b>').join(', ')+'.':'personne de valide pour compléter.'),aj.L.length?'<button class="discret or" data-act="completer">Compléter</button>':bEq)} /* LABO 10/10 (t2) : jamais de faux « prête » */
  manque.forEach(po=>{const q=moi.joueurs.some(p=>dispo(p)&&!p.temp&&p.poste===po&&!tit.includes(p)); /* LABO 10/10 (t5) : sans remplaçant à ce poste, un simple conseil (le marché) */
    const frais=moi.joueurs.filter(p=>dispo(p)&&!p.temp&&p.poste===po&&!tit.includes(p)&&p.forme>=55); /* LABO 10/10 (t7) : un remplaçant épuisé que le coach laisse souffler n'est pas « à régler » */
    if(q&&!frais.length){const r=moi.joueurs.filter(p=>dispo(p)&&!p.temp&&p.poste===po&&!tit.includes(p)).sort((a,b)=>b.forme-a.forme)[0];it('conseil','Aucun <b>'+po.toLowerCase()+'</b> titulaire : <b>'+esc(r.nom.split(' ')[0])+'</b> est épuisé'+(r.sexe==='f'?'e':'')+' (forme '+Math.round(r.forme)+'), le coach '+(r.sexe==='f'?'la':'le')+' laisse souffler ('+(po==='Cogneur'?'−10 % en défense':'−8 % en attaque')+').',bEq)}
    else if(q)it('alerte','Aucun <b>'+po.toLowerCase()+'</b> titulaire : '+(po==='Cogneur'?'−10 % en défense':'−8 % en attaque')+'.',bEq);
    else it('conseil','Aucun <b>'+po.toLowerCase()+'</b> valide cette semaine ('+(po==='Cogneur'?'−10 % en défense':'−8 % en attaque')+') : le marché en a.','<button class="discret" data-act="vue" data-v="marche">Marché</button>')});
  const rot=epuisesRemplacables(moi); /* LABO 10/10 (t5) : l'alerte seulement s'il y a mieux sur le banc, et le geste qui règle tout */
  if(rot.length){const f=q=>esc(q.nom.split(' ')[0]),fem=rot.every(([p])=>p.sexe==='f');
    it('alerte','<b>'+rot.map(([p])=>f(p)).join(', ')+'</b> '+(rot.length>1?(fem?'sont épuisées':'sont épuisés'):(fem?'est épuisée':'est épuisé'))+' (forme '+rot.map(([p])=>Math.round(p.forme)).join(', ')+') : '+rot.map(([p,q])=>f(q)+' ('+Math.round(q.forme)+')').join(', ')+' '+(rot.length>1?'sont plus frais':'est plus frais')+'.','<button class="discret or" data-act="tourner">Faire tourner</button>')}
  const surmenes=moi.joueurs.filter(p=>dispo(p)&&p.forme<55&&p.entr&&p.entr!=='repos');
  if(surmenes.length)it('conseil',pl(surmenes.length,'joueur fatigué','joueurs fatigués')+' à l\'entraînement : repos conseillé.','<button class="discret" data-act="repos-fatigues">Les reposer</button>');
  const pc=prochainTourCoupe(S);if(pc&&!pc.jours&&pc.maintenant&&pc.enCourse)it('conseil','Match de <b>coupe</b> juste après : vos titulaires enchaîneront deux matchs.',''); /* saison commencée avant les journées de coupe */
  const riv=etatsDe(moi,tit).filter(e=>e.rival);
  riv.forEach(e=>it('conseil','Rivalité sur le terrain : <b>'+e.nom+'</b> ('+e.effet.split(':')[0]+').',bEq));
  const c=clePronostic();
  if(leviersCache.cle===c&&leviersCache.r){const top=leviersCache.r.leviers[0];
    if(top&&top.dv>=.03&&top.app)it('idee',phraseLevier(top),'<button class="discret or" data-act="levier" data-v="0">Appliquer</button>');
    else it('ok','Vos ordres sont déjà les meilleurs.')}
  else if(courrierVu||(vue==='vestiaire'&&sous.vestiaire==='match'&&!(typeof terrainActif==='function'&&terrainActif()))){ /* 02/01/2027 : cherché seulement là où le conseil se lit (le courrier, l'ancien écran du match) ; avant, à chaque réglage touché, l'appli se figeait pour une ligne qu'on ne voyait pas */
    it('calc','Le stratège cherche votre meilleur réglage…');leviersDoux(c,LEV_N,()=>clePronostic()===c&&(courrierVu||(vue==='vestiaire'&&sous.vestiaire==='match')))}
  if(!S.sponsor&&S.saison>=1&&S.offresSponsor&&S.offresSponsor.length)it('conseil','Aucun sponsor : il paie à chaque match, sans rien coûter.','<button class="discret" data-act="vue-club" data-v="'+(UN_ECRAN?'sponsor':'caisse')+'">Choisir</button>');
  if(!L.some(x=>x.startsWith('<li class="alerte')))L.unshift('<li class="ok"><span>Équipe complète et en état de jouer.</span></li>');
  {const o=S.objPres;if(o&&o.s===S.saison&&!o.fait){const r=rangDe(S,moiT().id);L.push('<li class="'+(r<=o.rang?'ok':'conseil')+'"><span>Objectif du président : <b>'+esc(o.txt)+'</b> Vous êtes '+r+(r===1?'er':'e')+'.</span></li>')}}
  {const moi2=moiT();ROLE_IDS.filter(r=>!moi2.staff[r]&&(S.candidats[r]||[]).length).slice(0,1).forEach(r=>it('conseil','Le poste de <b>'+ROLES[r].nom.toLowerCase()+'</b> est vacant.','<button class="discret" data-act="vue-club" data-v="staff">Candidats</button>'))}
  lignesPresident(it);
  {const g0=G(S,moiT());const a=(g0.presProp&&!g0.presNon)?null:argentQuiDort(moiT());if(a)it('conseil',a.t,a.b)}
  if(brut)return L;
  if(modeSimple()){const A=L.filter(x=>x.startsWith('<li class="alerte')||x.startsWith('<li class="ok')||x.includes('Objectif du président')),nC=L.length-A.length;
    return'<div class="feuille"><span class="t">'+(S.enLigue?'Vérification de l\'équipe':'Prêt pour le match ?')+'</span><ul>'+A.join('')+'</ul><button class="discret or coach" data-act="coach">Régler comme le coach</button>'+(nC?'<p class="note" style="margin:6px 0 0">'+pl(nC,'conseil')+' de plus en mode expert.</p>':'')+'</div>'}
  {const nA=L.filter(x=>x.startsWith('<li class="alerte')).length,nC=L.filter(x=>x.startsWith('<li class="conseil')).length;
  return'<details class="feuille"'+(nA?' open':'')+'><summary><span class="t">'+(S.enLigue?'Vérification de l\'équipe':'Prêt pour le match ?')+'</span> <small>'+(nA?pl(nA,'problème'):S.enLigue?'rien à corriger':'tout est prêt')+(nC?' · '+pl(nC,'conseil'):'')+'</small></summary><p class="note" style="margin:4px 0 8px">L\'essentiel tient en trois choses : <b>6 titulaires</b> en forme, l\'<b>entraînement</b> (repos sous 55 de forme) et la <b>consigne</b>. Pressé ? Le coach s\'occupe de tout.</p><button class="discret or coach" data-act="coach">Régler comme le coach</button><ul>'+L.join('')+'</ul><p class="note" style="margin:6px 0 0">Un mot inconnu ? <button class="lien petit" data-act="guide" data-v="lexique">Lexique</button></p></details>'}
}
/* LABO : en ligue, le premier match de chaque saison est un match amical (il ne compte pas) */
function amicalAVenir(S){return!!S&&(S.enLigue||S.multi)&&S.phase==='saison'&&(S.jour||0)===0&&S.amicalDu!==S.saison&&!(S.reglages&&S.reglages.amical===false)}
/* LABO : la mission du premier match, trois gestes cochés un à un */
const mission={equipe:false,plan:false,chances:false};
/* ---------- LABO 10/10 (t2) : le défi d'honneur en solo ----------
   La version solo de la tribune des coachs (ligue) : avant votre match contre l'ennemi juré (ou un club avec qui la rivalité est née),
   le club de l'ordinateur vous lance un défi d'honneur. Aucun argent, aucun effet sur le match : le perdant porte le bonnet d'âne 🫏
   (classement, gazette) jusqu'au match suivant, ou doit écrire un éloge public de l'autre (la gazette s'en charge). Décliner se paie en moqueries.
   Rien n'est tiré au hasard du moteur : l'enjeu dépend de la journée. Données : S.defiH (facultatif), S.bonnet (même forme qu'en ligue). */
const ENJEUX_H={bonnet:{ico:'🫏',t:'le perdant porte le bonnet d\'âne (au classement et dans la gazette) jusqu\'au match suivant'},eloge:{ico:'✍️',t:'le perdant publie un éloge du vainqueur au courrier des lecteurs'}};
function defiHonneur(){if(TRIBUNE_EN_PAUSE||!S||S.enLigue||S.multi||S.phase!=='saison'||S.fini||amicalAVenir(S)||jcS()||(S.saison===1&&(S.jour||0)<2))return null;const moi=moiT(),pm=prochainMatch(S,moi);if(!pm||!pm.adv||estH(pm.adv))return null;
  const adv=pm.adv,j=S.jour||0,ennemi=S.nemesis===adv.id,riv=typeof rivNiv==='function'?rivNiv(S,moi.id,adv.id):0;if(!ennemi&&riv<1)return null;
  if(!S.defiH||S.defiH.j!==j||S.defiH.s!==S.saison||S.defiH.adv!==adv.id)S.defiH={s:S.saison,j,adv:adv.id,enjeu:(j+adv.id)%2?'eloge':'bonnet',etat:'propose',ennemi};
  return S.defiH}
function blocDefiHonneur(adv){const d=defiHonneur();if(!d)return'';const E=ENJEUX_H[d.enjeu];
  const tete='<b>'+esc(adv.court)+'</b>'+(d.ennemi?', votre ennemi juré,':'')+' vous lance un défi d\'honneur. Enjeu : '+E.ico+' '+E.t+'.';
  if(d.etat==='propose')return'<p>'+tete+'</p><p class="note" style="margin:4px 0">Pas d\'argent, pas d\'effet sur le match : seulement l\'honneur, et la gazette.</p><div class="ligne-boutons"><button class="discret or" data-act="defiH" data-v="releve">Relever le défi</button><button class="discret" data-act="defiH" data-v="decline">Décliner</button></div>';
  return'<p>'+tete+'</p><p class="note" style="margin:4px 0">'+(d.etat==='releve'?'<b>Défi relevé.</b> Le Vieux Gaspard a déjà sorti son crayon.':'<b>Défi décliné.</b> On en parlera à la taverne, et pas en bien.')+'</p>'}
/* après le match : le défi est tranché, la gazette le publie (rubrique « La tribune des coachs ») */
function trancherDefiH(g){if(TRIBUNE_EN_PAUSE)return;const d=S.defiH;if(!d||!g||d.s!==(g.saison||S.saison)||d.j!==(S.jour||0)-1||d.etat==='propose'||d.fait)return;d.fait=true;const A=S.teams[d.adv];if(!A)return;const moi=moiT(),v=g.victoire;let t;
  if(d.etat==='decline')t=moi.court+' a décliné le défi d\'honneur de '+A.court+'. '+['Le Vieux Gaspard parle de « prudence de gallinacé ».','À la buvette, on a imité la poule pendant tout le match.','Les supporters adverses ont chanté « Cot cot » jusqu\'au coup de sifflet.'][(S.jour||0)%3];
  else if(!v)t='Défi d\'honneur entre '+moi.court+' et '+A.court+' : match nul, chacun garde sa tête et sa plume. Personne n\'est content.';
  else{const W=v>0?moi:A,L=v>0?A:moi;
    if(d.enjeu==='bonnet'){S.bonnet={club:L.id,s:S.saison,j:S.jour||0};t='Défi d\'honneur : '+W.court+' l\'emporte. '+L.court+' porte le bonnet d\'âne 🫏 jusqu\'au prochain match'+(v>0?', et le porte mal.':'. Le Vieux Gaspard a fait une photo.')}
    else t='Défi d\'honneur : '+W.court+' l\'emporte. '+(v>0?'Éloge public de '+A.court+', arraché à la plume : « '+['Vous êtes les meilleurs. Cette fois. Peut-être.','Bravo. Voilà, c\'est dit, on n\'en parle plus.','Respect. Et rendez-nous notre fierté au match retour.'][(S.jour||0)%3]+' »':'Votre éloge public de '+A.court+' paraît au courrier : « '+['Vous êtes les meilleurs. Cette fois. Peut-être.','Bravo. Voilà, c\'est dit, on n\'en parle plus.','Respect. Et rendez-nous notre fierté au match retour.'][(S.jour||0)%3]+' »')}
  if(typeof corrigerClubs==='function')t=corrigerClubs(S,t);g.rubriques=g.rubriques||{};(g.rubriques.tribune=g.rubriques.tribune||[]).push(t);
  if(g.bref){g.carnet=g.carnet||[];g.carnet.push({t,k:'defi'})}}
const bonnetHTML=T=>!TRIBUNE_EN_PAUSE&&S&&S.bonnet&&S.bonnet.club===T.id&&S.bonnet.s===S.saison&&(S.jour||0)<=S.bonnet.j?' <span class="bonnet"'+aide('Bonnet d\'âne : '+T.court+' a perdu un défi d\'honneur. Il le porte jusqu\'au prochain match.')+'>🫏</span>':'';
/* LABO : la philosophie du club, choisie à l'intersaison (ou avant le premier match) */
function blocPhilo(){if(S.enLigue||S.multi)return'';const libre=S.phase==='inter'||(S.saison===1&&!(S.jour||0));
  const cur=PHILOS[S.philo];
  if(!libre)return cur?'<p class="note philo-rappel">Philosophie du club : <b>'+cur.nom+'</b> ('+cur.effet+' '+cur.prix+') Vous pourrez en changer à l\'intersaison.</p>':'';
  return'<section class="bloc"><h2>Philosophie du club <small>'+(S.phase==='inter'?'pour la saison prochaine':'pour toute la saison')+'</small></h2><div class="panneau"><p class="note" style="margin-top:0">Un choix de fond, avec un avantage et un prix. On peut en changer chaque intersaison.</p><div class="philos">'
    +Object.keys(PHILOS).map(k=>{const P0=PHILOS[k];return'<button data-act="philo" data-v="'+k+'" aria-pressed="'+(S.philo===k)+'"><b>'+P0.nom+'</b><span class="plus">'+P0.effet+'</span><span class="moins">'+P0.prix+'</span></button>'}).join('')
    +'<button data-act="philo" data-v="" aria-pressed="'+(!S.philo)+'"><b>Sans philosophie</b><span>Ni avantage, ni prix.</span></button></div></div></section>'}
function blocMission(){if(S.enLigue||S.multi||S.saison!==1||(S.jour||0)>0)return'';try{if(localStorage.getItem('wb-mission')==='ok')return''}catch(e){}
  const E=[['equipe','Regardez votre <b>équipe</b> : 6 titulaires, les plus en forme.','<button class="discret" data-act="sous" data-v="vestiaire:equipe">Équipe</button>'],
    ['plan','Choisissez un <b>plan de jeu</b> (chaque plan en bat un autre).',''],
    ['chances','Ouvrez <b>vos chances</b> : le match rejoué 200 fois.','<button class="discret" data-act="prono">Ouvrir</button>']];
  const n=E.filter(e=>mission[e[0]]).length;
  return'<section class="bloc"><div class="panneau mission"><h3>Votre premier match <small>'+n+' / 3</small></h3><ol>'+E.map(([k,t,b])=>'<li class="'+(mission[k]?'fait':'')+'"><span>'+(mission[k]?'✔':'○')+'</span><span>'+t+'</span>'+(mission[k]?'':b)+'</li>').join('')+'</ol>'
    +(n===3?'<p class="ok">Parfait ! Lancez la journée tout en bas : le match se jouera sous vos yeux.</p>':'<p class="note">Rien d\'obligatoire : vous pouvez jouer tout de suite.</p>')+'</div></section>'}
/* LABO : la carte « Aujourd'hui » : en haut de l'onglet Match, la seule chose à faire maintenant, avec son bouton.
   Dessous, la ligne « Prêt pour le match » (coches) et « Régler comme le coach ». */
/* LABO : les missions d'apprentissage (clubs neufs) : la première pas encore faite, avec le bouton qui y mène */
const SPONSOR_ONG='sponsor'; /* 01/01/2027 : le sponsor a son écran (jeu-ecran.js) */
const BTN_MISSION={kine:'<button class="discret or" data-act="vue-club" data-v="staff">Encadrement</button>',sponsor:'<button class="discret or" data-act="vue-club" data-v="'+SPONSOR_ONG+'">Sponsors</button>',contre:'<button class="discret" data-act="guide" data-v="plans">Qui bat qui ?</button>'};
function missionAFaire(){try{const T=moiT(),g=G(S,T);if(!g||!g.missions||typeof MISSIONS==='undefined'||(S.saison===1&&!(S.jour||0)))return null;
  const n=MISSIONS.filter(m=>g.missions[m.k]).length;const m=MISSIONS.find(m=>!g.missions[m.k]&&(m.k==='contre'||!m.ok(S,T)));
  return m?{t:'('+(n+1)+' / '+MISSIONS.length+') '+m.t,po:m.po,b:BTN_MISSION[m.k]}:null}catch(e){return null}}
/* LABO : la série (« en feu » à 3 victoires de suite) et le défi du sponsor, en une ligne sous la carte « Aujourd'hui » */
const coulHex=k=>{const f=couleurPlan(k);return f&&COUL[f]?COUL[f].c:'#c9a26a'};
const flamme=T=>(T&&(T.serie||0)>=SERIE_FEU)?'<span class="flamme" title="'+T.serie+' victoires de suite : +3 % au prochain match">🔥'+T.serie+'</span>':'';
function ligneDefi(){const T=moiT(),g=G(S,T);let h='';
  if((T.serie||0)>=SERIE_FEU)h+='<span class="aj-feu">🔥 En feu : '+T.serie+' victoires de suite, +3 % au prochain match</span>';
  else if((T.serie||0)>=1)h+='<span class="aj-feu tiede">'+(T.serie===1?'1 victoire':'2 victoires')+' de suite : encore '+(SERIE_FEU-T.serie)+' pour être en feu</span>';
  if(g&&g.sponsor){const d=g.defi&&DEFIS.find(x=>x.k===g.defi.k);h+=d?'<span class="aj-defi">Défi du sponsor : '+esc(d.t.toLowerCase())+' · <b>+'+d.prime+' po</b> <small>(encore '+pl(Math.max(1,g.defi.fin-(S.jour||0)),'match')+')</small></span>':'<span class="aj-defi">Votre sponsor vous lancera un défi après le prochain match.</span>'}
  return h?'<div class="auj-defi">'+h+'</div>':''}
/* LABO (15/12, axe économie) : « l'argent qui dort ». Au-dessus de 150 po, Barnabus propose UN investissement concret, avec ce qu'il rapporte :
   d'abord l'encadrement (poste vacant, ou bien meilleur candidat abordable), sinon la tribune ou la buvette qui se rembourse le plus vite. */
function argentQuiDort(moi){if(!moi||moi.or<=150||S.phase!=='saison'||huissiers(S))return null;const or=moi.or,tete='<b>'+or+' po qui dorment</b> : ';
  let best=null;ROLE_IDS.forEach(r=>{const cur=moi.staff[r],C=(S.candidats&&S.candidats[r])||[];C.forEach(c=>{if(c.prime>or-30)return;const gain=c.niv-(cur?cur.niv:-2);if(gain<2)return;if(!best||gain>best.gain||(gain===best.gain&&c.prime<best.c.prime))best={r,c,gain}})});
  if(best)return{t:tete+(moi.staff[best.r]?'un meilleur '+ROLES[best.r].nom.toLowerCase():'un '+ROLES[best.r].nom.toLowerCase())+' '+NIV[best.c.niv].toLowerCase()+' ('+effetSimple(best.r,best.c.niv)+'), pour '+best.c.prime+' po.',b:'<button class="discret or" data-act="vue-club" data-v="staff">Encadrement</button>'};
  const nJ=(S.calendrier&&S.calendrier.length)||14;let st=null;
  [['tribunes',GAIN_TRIB(),nJ/2,'à domicile'],['buvette',GAIN_BUV(),nJ,'par match']].forEach(([k,G0,m,ou])=>{const n=nivStade(moi,k),B=STADE[k];if(n>=B.cout.length||B.cout[n]>or-30)return;const d=G0[n+1]-G0[n],sais=B.cout[n]/(d*m);if(!st||sais<st.sais)st={k,n,d,sais,ou,B}});
  if(st)return{t:tete+(st.k==='tribunes'?'les tribunes':'la buvette')+' ('+st.B.niv[st.n+1]+') '+(st.k==='tribunes'?'rapporteraient':'rapporterait')+' +'+st.d+' po '+(st.k==='tribunes'?'par match à domicile':'par match')+', '+(st.k==='tribunes'?'remboursées':'remboursée')+' en '+(st.sais<=1.05?'une saison':'environ '+fr(Math.round(st.sais*2)/2)+' saisons')+' ('+st.B.cout[st.n]+' po).',b:'<button class="discret or" data-act="vue-club" data-v="club">Le club</button>'};
  return null}
/* Labo 10/10 (t8) : le défi de saison au choix, en une ligne : 3 boutons avant le 1er match, puis la progression */
function ligneDefiSaison(){const o=S&&G(S,moiT()).objPres;if(!o||o.s!==S.saison||o.fait||S.phase!=='saison')return'';const d=o.defi;
  if(!d||(d.nm||0)===0&&!d.race&&o.defiChoix&&!d.choisi){const L=o.defiChoix||[];if(!L.length||typeof DEFIS_SAISON==='undefined')return'';
    return'<div class="carnet-defi choix"><span>🎯 Défi de la saison (+'+DEFI_PO+' po) :</span>'+L.map(k=>{const D=DEFIS_SAISON[k],x=nouveauDefiSaison(S,k);return'<button class="discret" data-act="defiSaison" data-v="'+k+'"'+aide(D.nom+' : '+butDefi(x)+'.')+'>'+D.ico+' '+esc(D.nom)+' <small>'+esc(butDefi(x))+'</small></button>'}).join('')+'<small>Sans choix, le coach prend le premier.</small></div>'}
  if(d.race){const v=Math.min(d.v||0,d.n);return'<p class="carnet-defi'+(d.ok?' ok':'')+'"><span>🎯 Défi « '+esc(d.nom)+' »</span><b>'+(d.ok?'réussi !':v+' / '+d.n)+'</b></p>'}
  const D=DEFIS_SAISON[d.k]||{},jam=D.sorte==='jamais',fichu=jam&&d.v>d.n;
  return'<p class="carnet-defi'+(d.ok?' ok':'')+'"'+aide(d.nom+' : '+butDefi(d)+' avant la fin de la saison. Réussi : +'+DEFI_PO+' po et +'+DEFI_POP+' de popularité, versés en fin de saison.')+'><span>'+(d.ico||'🎯')+' Défi « '+esc(d.nom)+' »</span><b>'+(d.ok?'réussi !':fichu?'raté':jam?(d.v||0)+' / '+d.n+' max':Math.min(d.v||0,d.n)+' / '+d.n)+'</b><small>'+esc(butDefi(d))+'</small></p>'}
/* LABO (15/12) : « Cette semaine », le carnet de Barnabus : les 3 choses à faire, chacune avec son bouton (remplace la carte « Aujourd'hui » et la feuille de match) */
let carnetTout=false;
function carnetSemaine(){const L=feuilleDeMatch(true),rang=x=>x.startsWith('<li class="alerte')?0:x.startsWith('<li class="idee')?1:x.startsWith('<li class="conseil')?2:x.startsWith('<li class="calc')?4:3;
  const A=L.filter(x=>!x.startsWith('<li class="ok')||x.includes('Objectif du président')).sort((a,b)=>rang(a)-rang(b)),obj=A.filter(x=>x.includes('Objectif du président')),T=A.filter(x=>!x.includes('Objectif du président'));let nA=T.filter(x=>rang(x)===0).length;
  if(decLigue()){const p=DEC_L.filter(x=>x.j<=(S.jour||0)).pop();if(p){const[a,b]=(p.b||'').split(':');T.unshift('<li class="nouveau"><span><b>Nouveau cette semaine :</b> '+p.t+'</span>'+(p.b?'<button class="discret or" data-act="'+(b?(a==='club'?'vue-club':'sous-vue'):'vue')+'" data-v="'+(b?(a==='club'?b:p.b):a)+'">Voir</button>':'')+'</li>')}} /* LABO (15/12) : découverte progressive en ligue */
  /* LABO 10/10 (t7) : la lettre n'est plus une « chose à régler » (sans réponse, elle s'efface d'elle-même à la journée suivante) :
     une ligne de courrier, visible d'office, qui ne compte pas dans l'alerte. */
  const lettre=S.evt&&!S.evt.fait?'<li class="lettre"><details class="lettre-d"><summary><span>✉️ Courrier : <b>'+esc(S.evt.titre)+'</b></span><span class="discret">Lire</span></summary>'+evtPanneau()+'</details></li>':''; /* 17/12 (Juju) : la lettre s'ouvre sur place */
  nA=T.filter(x=>rang(x)===0).length;
  const defiP=ligneDefiSaison(); /* Labo 10/10 (t8) : le défi de saison, visible d'office */
  if((!carnetTout)){/* LABO (15/12) : sans alerte, le carnet tient en une ligne ; avec une alerte, seulement les alertes */
    const AL0=T.filter(x=>rang(x)===0),AL=[],nC=T.length-AL0.length+(aApprendre()?1:0); /* deux alertes au plus, le reste d'un toucher */
    /* 18/12 (ergonomie, étape 1) : replié, le carnet tient en une ligne (« 1 chose à régler · défi 2/4 · 4 conseils › ») ; seules l'alerte bloquante, la lettre et un défi à choisir restent visibles */
    const dv=defiP&&!/choix/.test(defiP)?(defiP.match(/<b>([^<]*)<\/b>/)||[])[1]:'';
    return'<section class="bloc carnet compact c1"><div class="carnet-t"><img src="img/guide_barnabus.jpg" alt="" width="32" height="32"><div><small><b>Cette semaine</b>'+(dv?' · <span class="c1-defi">🎯 défi '+esc(dv)+'</span>':'')+(nC||dv?' <button class="lien petit c1-plus" data-act="carnetTout">'+(nC?pl(nC,'conseil'):'détail')+' ›</button>':'')+'</small></div><button class="discret or coach" data-act="coach">Régler comme le coach</button></div>'
      +(lettre?'<ul class="carnet-l">'+lettre+'</ul>':'')+(dv?'':defiP)+'</section>'} /* étape 2 : les alertes de l'équipe sont dans ② Composition */
  const nV=2,vis=carnetTout?T:T.slice(0,nV),reste=T.length-vis.length; /* LABO (15/12) : deux lignes visibles, le reste d'un toucher */
  const noel=noelTheme()?'<p class="carnet-noel">'+['Barnabus a mis son bonnet à pompon. Il dit que ça porte bonheur.','Barnabus a accroché une guirlande aux poteaux. L\'arbitre a pris ça pour une provocation.','Barnabus distribue du vin chaud. Avec modération, dit-il, en se resservant.'][(S.jour||0)%3]+'</p>':'';
  return'<section class="bloc carnet">'+noel+'<div class="carnet-t"><img src="img/guide_barnabus.jpg" alt="" width="40" height="40"><div><b>Cette semaine</b><small>'+(nA?'<span class="fp-r">'+pl(nA,'chose à régler','choses à régler')+'</span>':'<span class="fp-v">✓ équipe prête</span>')+'</small></div><button class="discret or coach" data-act="coach">Régler comme le coach</button></div>'
    +(vis.length||lettre?'<ul class="carnet-l">'+vis.join('')+lettre+'</ul>':'<p class="note" style="margin:6px 0 0">Rien à faire : '+(S.enLigue?'le match se jouera à l\'heure prévue.':'il ne reste qu\'à jouer.')+'</p>')
    +(reste>0?'<button class="lien petit" data-act="carnetTout">'+pl(reste,'autre conseil','autres conseils')+' ›</button>':carnetTout?'<button class="lien petit" data-act="carnetTout">Moins</button>':'')
    +(obj.length&&(carnetTout)?'<ul class="carnet-l obj">'+obj.join('')+'</ul>':defiP)+ligneDefi()+(()=>{const ap=aApprendre();return ap?'<div class="carnet-app"><span>💡 '+ap[1]+'</span>'+ap[3]+'<button class="lien petit" data-act="apprisOk" data-v="'+ap[0]+'" aria-label="C\'est vu">✕</button></div>':''})()+'</section>'}
/* LABO 10/10 : « Régler comme le coach » ne passe plus par une fenêtre : la carte le dit, et le résumé sous « Jouer » aussi */
let coachFait='';
function carteAujourdhui(F,nA,nC){let k='ok',titre,texte='',btn='';
  const al=F.match(/<li class="alerte"><span>([\s\S]*?)<\/span>([\s\S]*?)<\/li>/);const mi=typeof missionAFaire==='function'?missionAFaire():null;
  if(al){k='alerte';titre='À régler avant le match';texte=al[1];btn=al[2]}
  else if(mi){k='mission';titre='Mission d\'apprentissage';texte=mi.t+' <small>(+'+mi.po+' po)</small>';btn=mi.b||''}
  else{const c=!modeSimple()&&conseilsBarnabus()[0];
    if(c){k='conseil';titre='Le conseil de Barnabus';texte=c.t;btn=c.b||''}
    else{titre='Tout est prêt';texte=S.enLigue?'Le match se jouera à l\'heure prévue, avec ces réglages.':'Il ne reste qu\'à jouer '+(jcS()?nomTourCoupe(jcS().tour):'la journée '+(S.jour+1))+', tout en bas.'}}
  return'<section class="bloc m-auj"><div class="auj '+k+'"><span class="auj-k">Aujourd\'hui</span><b>'+titre+'</b>'+(coachFait?'<p class="auj-coach">✓ Réglé par le coach. '+esc(coachFait)+'</p>':'')+(texte?'<p>'+texte+'</p>':'')+(btn?'<div class="auj-b">'+btn+'</div>':'')
    +ligneDefi()+'<div class="auj-pied">'+((nC?'<button class="lien m-pret-t" data-act="voirFeuille">'+pl(nC,'conseil')+' du coach</button>':'<span></span>'))+'<button class="discret or coach" data-act="coach" data-v="vite">Régler comme le coach</button></div></div></section>'} /* LABO (15/12) : « n points à régler » n'apparaît plus qu'une fois, en bas, près du bouton */
/* LABO (15/12) : « qui le marque ? » : un de vos titulaires colle le joueur adverse */
function blocMarqueur(moi,c){const T=onzeDe(moi).tit.filter(p=>!p.temp),auto=marqueurDe(T,null,ordresValides(S)),q=p=>Math.round(qualiteMarqueur(p)*((MARQ_ROLE[p.poste]||{}).q||1)*100);
  return'<label style="display:block;margin-top:6px">Marqué par <select data-act="marqueur" aria-label="Votre joueur qui le marque"><option value="">Le coach choisit'+(auto?' ('+esc(auto.nom.split(' ')[0])+')':'')+'</option>'
    +T.slice().sort((a,b)=>q(b)-q(a)).map(p=>'<option value="'+p.id+'"'+(c.marqueur===p.id?' selected':'')+'>'+esc(p.nom)+' · '+p.poste.toLowerCase()+' · marquage '+(q(p)>=110?'excellent':q(p)>=95?'bon':q(p)>=80?'moyen':'faible')+'</option>').join('')+'</select></label>'+'<p class="note" style="margin:4px 0 0">Un cogneur cogne la star qu\'il marque (il peut la blesser, et prend plus de cartons). Un pilier la colle (le marquage le plus fort) et charge moins. Les autres la gênent un peu.</p>'}
/* 18/12 (ergonomie, étape 3) : les « nouvelles » du match (pastilles), fabriquées une fois pour l'écran et pour la boîte aux lettres */
function nouvellesDuMatch(moi,adv,garderAlertes){PASTILLES=[];try{const a=alertesVestiaire();if(garderAlertes)garderAlertes(a);if(adv){pas('rancune','rancune','Comptes à régler',false,blocRancunes(moi,adv));pas('defiH','epees','Défi d\'honneur',!!(S.defiH&&S.defiH.etat==='propose'&&defiHonneur()),blocDefiHonneur(adv));if(typeof blocRevanche==='function')pas('revanche','rancune','Match de revanche',false,blocRevanche(moi,adv));{pas('coupe','epees','Match de coupe juste après',true,encartCoupe());pas('taverne','chope','La taverne',false,blocTaverne().replace('<details class="panneau taverne"','<details open class="panneau taverne"'))} /* LABO (15/12) : coupe et taverne rangées dans les nouvelles */}}finally{}const P=PASTILLES;PASTILLES=null;return P}
/* 25/12 (le terrain) : le détail de l'affiche (club adverse, viseur, rapport du stratège), partagé par l'ancien écran et par la fenêtre « Avant le match » */
function afficheDetHTML(moi,adv,rang,r){return '<p><b>'+adv.nom+'</b>, '+rang+(rang===1?'er':'e')+' de la '+divDe(S).nom+'. '+adv.rep+(adv.cador&&!S.multi&&!S.enLigue?' <b>Un cador de la division</b> : mieux entouré, il se renforce chaque été et joue plus malin.':'')+' <button class="lien" data-act="club" data-id="'+adv.id+'">Observer</button></p>'+(()=>{const D=adv.joueurs.filter(p=>dangerDe(p.id)).sort((x,y)=>dangerDe(y.id)-dangerDe(x.id));return D.length?'<p class="note" style="margin:4px 0 0">Dans votre viseur : '+D.map(p=>'<button class="lien" data-act="danger" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+cranes(p.id)+(dispo(p)?'':' <small>(absent)</small>')).join(', ')+'</p>':''})()}
/* 25/12 (le terrain) : l'étape « Réglages avancés » (ordres : marquage, arbitre, ordres aux joueurs ; prime de match ; consignes permanentes), sortie telle quelle
   de ongletMatch pour servir aussi à la fenêtre « Réglages » du terrain. Renvoie l'étape ({k,t,v,e,res,corps}) ou null s'il n'y a rien à régler. */
function etapeReglages(moi,adv,c,r){const potOk=moi.or>=coutPot(moi,S)&&!huissiers(S),cible=onzeDe(adv).tit;
  /* les ordres, en étiquettes */
  const nbO=Object.keys(ordresValides(S)).length,mt=c.mt||{},nbMt=['devant','egal','mene'].filter(k=>mt[k]).length,oj=blocOrdresJoueurs(moi,cible,adv);
  const mq=c.marque?marqueurDe(onzeDe(moi).tit,c.marqueur,ordresValides(S)):null;const E=[['marque','cible','Marquage',c.marque?esc((adv.joueurs.find(p=>p.id===c.marque)||{nom:'?'}).nom.split(' ')[0])+(mq?' <small>par '+esc(mq.nom.split(' ')[0])+'</small>':''):'personne']];
  if(ouvert('coups'))E.push(['arbitre','loi','Arbitre',c.pot?'payé':'honnête']);
  if(oj)E.push(['joueurs','epees','Ordres',nbO?String(nbO):'aucun']);
  /* 26/12 (Juju) : sur le terrain, le marquage et les ordres se donnent par les flèches : plus de boutons ici (l'arbitre reste) */
  if(typeof terrainActif==='function'&&terrainActif())for(let i=E.length-1;i>=0;i--)if(E[i][0]==='marque'||E[i][0]==='joueurs')E.splice(i,1);
  if(typeof terrainActif==='function'&&terrainActif())for(let i=E.length-1;i>=0;i--)if(E[i][0]==='arbitre')E.splice(i,1); /* 27/12 (Juju) : l'arbitre et la prime sont sur le terrain, sous la consigne */
  /* 18/12 (ergonomie) : la mi-temps n'est plus ici : elle se règle sur le plateau des disques (plan de jeu) */
  if(!E.some(e=>e[0]===mUI.ord))mUI.ord=null;
  const panneauO={marque:()=>'<div><span class="t">Marquage individuel</span><select data-act="marque" aria-label="Joueur adverse à marquer"><option value="">Personne</option>'+adv.joueurs.filter(p=>dispo(p)&&!p.temp).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id)||puissance(b)-puissance(a)).map(p=>'<option value="'+p.id+'"'+(c.marque===p.id?' selected':'')+'>'+(dangerDe(p.id)?CRANE.repeat(dangerDe(p.id))+' ':'')+esc(p.nom)+' · '+p.poste.toLowerCase()+' · '+pl(p.sb,'but')+(r&&r.menace===p.id?' ★':'')+'</option>').join('')+'</select>'+(c.marque?blocMarqueur(moi,c):'')+'<p class="effet">'+(c.marque?'Un marqueur rapide et costaud gêne plus son homme, mais n\'attaque presque plus.':c.marque?'Le joueur marqué perd environ '+Math.round((1-kk(moi,'strat','marquage'))*100)+' % d\'efficacité ; votre attaque perd 3 %.':'Collez un adversaire : il perd en efficacité, vous un peu en attaque.')+'</p></div>',arbitre:()=>'<div><span class="t">Arbitre</span><div class="seg"><button data-act="pot" data-v="0" aria-pressed="'+(!c.pot)+'">Honnête</button><button data-act="pot" data-v="1" aria-pressed="'+(!!c.pot)+'" '+(potOk?'':'disabled')+'>Payé ('+coutPot(moi,S)+' po)</button></div><p class="effet">'+(potsSaison(S,moi)?'L\'arbitre a pris goût à vos pièces : '+coutPot(moi,S)+' po cette fois. ':'')+(c.pot?"Il gardera ses cartons en poche et accordera peut-être une pénalité pour vous. Petit risque de scandale.":potOk?'Vos fautes seront jugées normalement.':huissiers(S)?'Les huissiers surveillent votre caisse : pas de pot-de-vin.':'Caisse trop maigre pour corrompre qui que ce soit.')+'</p></div>',joueurs:()=>oj.replace(/^<section class="bloc"><details[^>]*><summary>[\s\S]*?<\/summary>/,'').replace(/<\/details><\/section>$/,''),mt:()=>blocMiTemps(c)};
  const surTerrain=typeof terrainActif==='function'&&terrainActif(); /* 26/12 : sur le terrain, le marquage et les ordres se voient en flèches : « Réglages » ne les compte plus */
  const nAct=surTerrain?0:(c.marque?1:0)+(c.pot?1:0)+nbO;
  {/* 25/12 (simplification, Juju) : ④ « Réglages avancés », fermée par défaut : ordres (marquage, arbitre, ordres aux joueurs), prime de match, consignes permanentes */
    const aOrd=!surTerrain&&ouvert('ordres'),primeH=!surTerrain&&typeof coutPrime==='function'&&typeof PRIME!=='undefined'&&notionVue('prime'),permH=!!S.enLigue; /* le contenu (prime conseillée…) n'est calculé que si l'étape est ouverte */
    if(aOrd||primeH||permH){const det=[];if(c.marque&&!surTerrain){const x=adv.joueurs.find(p=>p.id===c.marque);if(x)det.push('marquage de '+esc(x.nom.split(' ')[0]))}if(nbO)det.push(pl(nbO,'ordre aux joueurs','ordres aux joueurs'));if(c.pot)det.push('arbitre payé');
      let cp=0;try{cp=c.prime&&primeH?coutPrime(S,moi):0}catch(e){}if(cp)det.push('prime promise ('+cp+' po)');
      const P=S.permanentes||{},nPerm=permH?(P.plan?1:0)+(P.regles||[]).length+(P.consigne?1:0)+(P.rotation===false?1:0):0;if(nPerm)det.push(pl(nPerm,'consigne permanente','consignes permanentes'));
      const nA=(aOrd?nAct:0)+(cp?1:0),quoi=[aOrd?'Ordres aux joueurs':'',primeH?'prime de match':'',permH?'consignes permanentes':''].filter(Boolean).join(', ');
      return{k:'ordres',t:'Réglages avancés',v:nA?pl(nA,'actif','actifs'):'aucun',e:nA?'ok':'',res:det.join(' · ')||quoi,
        corps:()=>(aOrd&&E.length?'<div class="m-etiq">'+E.map(e=>'<button class="m-et'+(mUI.ord===e[0]?' on':'')+'" data-act="mOrd" data-v="'+e[0]+'" aria-expanded="'+(mUI.ord===e[0])+'">'+picto(e[1],15)+'<span>'+e[2]+' : <b>'+e[3]+'</b></span></button>').join('')+'</div>'+(mUI.ord?'<div class="m-ord-p">'+panneauO[mUI.ord]()+'</div>':''):'')+(primeH?blocPrimeMatch(moi,c):'')+(permH?blocPermanentes():'')}}}
  return null}
function ongletMatch(){if(journeeBlanche(S,moiT()))return ongletBlanche();coachDefaut();astuceBas='';if(typeof terrainActif==='function'&&terrainActif())return ongletMatchTerrain();if(typeof tUI!=='undefined')tUI.ancien=true; /* 25/12 : l'onglet Match devient « le terrain » (jeu-terrain.js, MATCH_TERRAIN) ; l'ancien écran reste pour le premier match guidé et la visite guidée */try{const gc=((tuto>=0?(tutoListe()[tuto]||{}):(guideActif()||{})).cible)||'';if(gc!==mUI.gc){mUI.gc=gc;if(/m-roue/.test(gc)){mUI.etape='plan';mUI.plan=true}else if(/m-cons/.test(gc)){mUI.etape='cons';mUI.plan=false}}}catch(e){} /* 21/12 : le guide ouvre l'étape qu'il montre UNE fois (avant : à chaque rendu, impossible d'en ouvrir une autre) */ /* le guide et la visite ouvrent l'étape qu'ils montrent */const moi=moiT();const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0); /* LABO 10/10 (t2) : au tout premier match, l'onglet ne montre que l'essentiel (le reste arrive après) */let h=(blocNouveau()||blocNotion())+blocMission()+(S.saison===1&&!(S.jour||0)&&!S.decouverte?blocPhilo():'')+blocOffresClub()+'';const{adv,dom}=prochainMatch(S);const rang=rangDe(S,adv.id);
  const c=S.choix;const potOk=moi.or>=coutPot(moi,S)&&!huissiers(S);const r=S.rapport;const cible=onzeDe(adv).tit;
  /* LABO : onglet Match compact. Les nouvelles, rebondissements et décisions deviennent des pastilles ; une seule s'affiche à la fois. */
  let alertes='';const P0=nouvellesDuMatch(moi,adv,x=>{alertes=x});const P=debut?[]:P0; /* 18/12 (ergonomie, étape 3) : les nouvelles vont dans la boîte aux lettres */
  h+=alertes+proposerModeSimple();
  if(amicalAVenir(S))h+='<section class="bloc"><div class="panneau lg-bandeau"><b>Match amical : il ne compte pas.</b> Ni points, ni blessures, ni argent, ni fatigue. Profitez-en pour tester votre équipe et vos réglages.</div></section>';
  /* l'affiche en une ligne, et le sac de bonus */
  const sac=(S.bonus||[]).length&&ouvert('coups');
  const avantTete=h.length; /* LABO (15/12) : l'affiche passe sous la consigne, pour garder le plan à l'écran */
  h+='<section class="bloc m-tete"><div class="m-affiche"><button class="m-aff" data-act="mAff" aria-expanded="'+!!mUI.aff+'">'+blason(dom?moi:adv,30)+'<span class="m-aff-t"><b>'+esc(adv.court)+'</b>'+flamme(adv)+' <small>'+rang+(rang===1?'er':'e')+'</small><small class="m-aff-s">'+[modeSimple()&&amicalAVenir(S)?'match amical':'',typeof revancheEntre==='function'&&!amicalAVenir(S)&&revancheEntre(S,moi.id,adv.id)?'<span class="m-aff-rev">⚔ revanche</span>':'',modeSimple()?(dom?'à domicile (+5 %)':'à l\'extérieur'):'',r&&r.tacPrediction&&!r.inconnue?'rapport du stratège':''].filter(Boolean).join(' · ')+'</small></span>'+blason(dom?adv:moi,30)+'<span class="m-chev">'+(mUI.aff?'▴':'▾')+'</span></button>'
    +(sac?'<button class="m-sac'+(mUI.sac?' on':'')+'" data-act="mSac" aria-label="Sac de bonus ('+S.bonus.length+')" aria-expanded="'+!!mUI.sac+'"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7c0-3 8-3 8 0"/><path d="M6 8h12l1 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M10 12h4"/></svg><b>'+S.bonus.length+'</b></button>':'')+'</div>'
    +(mUI.aff?'<div class="panneau m-aff-det">'+afficheDetHTML(moi,adv,rang,r)+'</div>':'')
    +(sac&&mUI.sac?blocBonus().replace(/^<section class="bloc"><h2>.*?<\/h2>/,'').replace(/<\/section>$/,''):'')+'</section>'+(debut?'':blocEclaireur(moi,adv));
  h+=affichesRecherche();
  /* les pastilles */
  const avantNv=h.length;
  if(P.length){{/* LABO (15/12) : les nouvelles restent fermées ; un toucher ouvre, un second referme */P.forEach(x=>pasConnus.add(x.k));const s0=mUI.pas&&P.find(x=>x.k===mUI.pas||x.k.startsWith(mUI.pas+':'));mUI.pas=s0?s0.k:null}const sel=P.find(x=>x.k===mUI.pas);
    h+='<section class="bloc m-nv"><div class="m-pas" role="tablist">'+P.map(x=>'<button class="m-pa'+(x.k===mUI.pas?' on':'')+(x.action?' act':'')+'" role="tab" aria-selected="'+(x.k===mUI.pas)+'" data-act="mPas" data-v="'+esc(x.k)+'" title="'+esc(x.rub)+'">'+picto(x.ico,19)+((x.action||!pasVus.has(x.k))&&x.k!==mUI.pas?'<span class="m-pt"></span>':'')+'</button>').join('')+'</div>'
      +(sel?'<div class="m-pas-c"><span class="m-rub">'+esc(sel.rub)+'</span>'+sel.html+'</div>':'<p class="m-pas-vide">'+pl(P.length,'nouvelle','nouvelles')+' : touchez une icône pour la lire.</p>')+'</section>';if(sel)noterPasVu(sel.k)}
  /* 18/12 (ergonomie, étape 1) : l'affiche et l'éclaireur EN TÊTE (contre qui ?), puis le plan, les ordres juste dessous, la consigne ; les nouvelles après */
  const teteH=h.slice(avantTete,avantNv),nvH=h.slice(avantNv);
  /* étape 2 (maquette A_match) : l'affiche et l'éclaireur sur papier, comme la gazette */
  h=h.slice(0,avantTete)+(modeSimple()?teteH:'<div class="m-papier"><p class="m-pap-k"><span>Prochain match · '+(amicalAVenir(S)?'amical, ':'')+(dom?'à domicile (+5 %)':'à l\'extérieur')+'</span><span>'+esc(divDe(S).court||'')+'</span></p>'+teteH+'</div>');
  const num=n=>'<i class="m-num">'+n+'</i>';
  const consS=(n,sansPrime)=>'<section class="bloc m-cons"><span class="t">'+num(n)+'Consigne</span><div class="seg">'+['prudent','normal','brutal'].map(k=>'<button data-act="consigne" data-v="'+k+'" aria-pressed="'+(c.consigne===k)+'">'+k.charAt(0).toUpperCase()+k.slice(1)+'</button>').join('')+'</div><p class="effet">'+(CONS_COURT[c.consigne]||'')+' '+qm(CONSIGNES[c.consigne].replace(/<[^>]+>/g,''))+ligneConseilConsigne(c)+'</p>'+(sansPrime?'':blocPrimeMatch(moi,c))+'</section>'; /* 18/12 (ergonomie) : une phrase, le reste derrière « ? » */
  if(!((!modeSimple())))h+=consS(1);
  {const B=notionsCachees().sort((a,b)=>a.j-b.j)[0];if(B&&!modeSimple()&&!debut)h+='<p class="note prochain-palier" style="margin:0 14px 10px"><b>Bientôt :</b> '+minus1(B.titre)+', après la '+B.j+'e journée. <button class="lien petit" data-act="toutAfficher">Tout afficher</button></p>'}
  const fin=()=>''; /* LABO : coupe et taverne sont dans les nouvelles */
  if(modeSimple())return h+blocModeSimple(c,r)+(blocChances()?'<section class="bloc m-ch">'+blocChances()+'</section>':'')+fin();
  const mt=c.mt||{};
  /* 18/12 (ergonomie, étape 2) : l'écran du match en 4 étapes repliables (maquette A_match) : ① plan, ② composition, ③ ordres, ④ consigne.
     Chaque étape fermée tient en une ligne (rond : numéro = rien d'urgent, ✓ = réglé, ! = à régler) + une ligne de résumé ; une seule ouverte à la fois ;
     les alertes vont à leur étape (titulaires manquants → ②). */
  const etapes=[];
  {/* ① plan */const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
    const lu=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,pmx=prochainMatch(S,moi),prono=pmx?pronoEux(pmx.adv):null,pred=prono||lu,ec=etatContre(cur,pred);
    const nomE=x=>esc(connaitTac(moi,x)?nomCourt(x):'plan');
    const face=pred?(ec==='v'?'<span class="fp-v">Vous contrez leur '+nomE(pred)+' (+'+pctFace(cur,pred)+' %)</span>':ec==='r'?'<span class="fp-r">Leur '+nomE(pred)+' vous contre (−'+pctFace(cur,pred)+' %)</span>':'Face à leur '+nomE(pred)+' : ni contre, ni contré'):''; /* 25/12 : « sans stratège » est déjà dit par l'éclaireur, juste au-dessus */
    const MT=[['mene','si on est mené'],['egal','à égalité'],['devant','si on mène']].filter(x=>mt[x[0]]&&(TACTIQUES[mt[x[0]]]||SCHEMAS[mt[x[0]]]));
    etapes.push({k:'plan',t:'Plan de jeu',v:esc(nomCourt(cur)),e:ec==='r'?'!':ec==='v'?'ok':'',res:[face,MT.length?'à la pause : '+MT.map(x=>'<b>'+esc(nomCourt(mt[x[0]]))+'</b> '+x[1]).join(', '):''].filter(Boolean).join(' · '),
      corps:()=>(PLATEAU_ORBITES?'':'<p class="m-et-aide"><button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button>'+(ouvert('sig')?' · <button class="lien petit" data-act="carnet">album '+esc(compteAlbum(moi).split(' · ')[0])+'</button>':'')+'</p>')+planDeJeu(moi,c,r)+blocPause(c)})} /* 25/12 : la mi-temps sort du plateau : une ligne repliée, fermée tant qu'on n'y a rien mis */
  {/* ② composition : les alertes de l'équipe viennent ici */const F=feuilleDeMatch(true),AL=F.filter(x=>x.startsWith('<li class="alerte')),aj=aCompleter(moi),P6=onzeDe(moi).tit.filter(p=>!p.temp),n6=fmtPlaces(Math.min(NB_TIT,places(P6.filter(p=>p.titulaire))));
    const fat=P6.filter(p=>p.forme<55).length;
    const res=aj?'<span class="fp-r">Il manque '+pl(Math.round(NB_TIT-places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp))),'titulaire')+'.</span> <button class="lien petit" data-act="completer">Compléter comme le coach</button>':AL.length?'<span class="fp-r">'+pl(AL.length,'point à régler','points à régler')+'</span>':fat?pl(fat,'titulaire fatigué','titulaires fatigués'):''; /* 25/12 : rien à dire = pas de ligne */
    etapes.push({k:'compo',t:'Composition',v:(aj?aj.n:n6)+' / '+NB_TIT,e:aj||AL.length?'!':'ok',res,
      corps:()=>(AL.length?'<ul class="carnet-l m-et-al">'+AL.join('')+'</ul>':'')+miniCompo(moi)})} /* 18/12 (Juju) : la composition de dernière minute, au doigt */
  {const eR=etapeReglages(moi,adv,c,r);if(eR)etapes.push(eR)}
  {/* ④ consigne (et la prime) */const cc=(()=>{try{return conseilCoach()}catch(e){return{}}})(),autre=cc&&cc.src&&cc.consigne!==c.consigne;const prime=''; /* 25/12 : la prime est dans « Réglages avancés » */
    etapes.push({k:'cons',t:'Consigne',v:{prudent:'Prudent',normal:'Normal',brutal:'Brutal'}[c.consigne]||'Normal',e:autre?'':'ok',res:(autre?'<span class="fp-r">'+(cc.src==='strat'?'Le stratège':'Barnabus')+' conseille '+esc(cc.consigne)+'</span>':'')+prime, /* 25/12 : la phrase de la consigne se lit dans l'étape ouverte */
      corps:()=>consS(0,true).replace(/^<section class="bloc m-cons"><span class="t">[\s\S]*?<\/span>/,'<div class="m-cons">').replace(/<\/section>$/,'</div>')})}
  {const ORD_ET=['compo','plan','cons','ordres'];etapes.sort((a,b)=>ORD_ET.indexOf(a.k)-ORD_ET.indexOf(b.k))} /* 21/12 (Juju) : Composition, Plan de jeu, Consigne, Ordres */
  if(mUI.etape&&!etapes.some(e=>e.k===mUI.etape))mUI.etape=null;
  h+='<section class="bloc m-etapes" aria-label="Préparer le match">'+etapes.map((e,i)=>{const o=mUI.etape===e.k,rond=e.e==='!'?'<i class="m-rond al" aria-label="à régler">!</i>':e.e==='ok'?'<i class="m-rond ok" aria-label="réglé">✓</i>':'<i class="m-rond">'+(i+1)+'</i>';
    return'<div class="m-etape'+(o?' ouverte':'')+(e.e==='!'?' alerte':'')+'" data-e="'+e.k+'"><button class="m-et-b" data-act="etape" data-v="'+e.k+'" aria-expanded="'+o+'">'+rond+'<span class="m-et-t">'+e.t+'</span><span class="m-et-v">'+e.v+'</span><span class="m-chev">'+(o?'▴':'▾')+'</span></button>'
      +(e.res?'<p class="m-et-res">'+e.res+'</p>':'')+(o?'<div class="m-et-corps">'+e.corps()+'</div>':'')+'</div>'}).join('')+'</section>';
  h+='<p class="m-coach"><button class="discret or coach" data-act="coach">Tout régler comme le coach</button></p>'; /* les nouvelles (pastilles) sont dans la boîte aux lettres ✉ (étape 3) */
  {const tv=blocTaverne();if(tv)h+=tv.replace('<section class="bloc">','<section class="bloc m-taverne">')} /* 21/12 (lisibilité) : la taverne est un jeu, pas un message : elle quitte le courrier pour l'écran du match, repliée */
  h+=blocChances()?'<section class="bloc m-ch">'+blocChances()+'</section>':'';
  return h+fin()+(astuceBas)}
/* LABO 10/10 (t6) : la prime de match (moteur : PRIME, coutPrime, primeConseillee) sous la consigne. Elle arrive avec sa notion (NOTIONS.prime) ;
   le choix est dans G(S,moi).choix.prime (en solo comme en ligue : S.choix), payé et remis à zéro par le bilan du match. */
function blocPrimeMatch(moi,c){if(typeof coutPrime!=='function'||typeof PRIME==='undefined'||!notionVue('prime'))return'';
  const cp=coutPrime(S,moi),ok=moi.or>=cp&&!huissiers(S,moi);if(c.prime&&!ok)c.prime=false;
  let rc=null;try{rc=reglagesConseilles(S,moi).prime}catch(e){rc=null}
  const eff='+'+PRIME.forme+' de forme et +'+Math.round((PRIME.plan-1)*100)+' %';
  /* 18/12 (ergonomie) : la prime tient en une ligne, l'explication derrière « ? » */
  const exp='Prime de match : '+eff+' sur le terrain. '+(c.prime?'Promis : vos titulaires toucheront la bourse s\'ils gagnent.':rc&&rc.t?String(rc.t).replace(/<[^>]+>/g,''):!ok?(huissiers(S,moi)?'Les huissiers surveillent votre caisse : pas de prime.':'Caisse trop maigre pour motiver qui que ce soit.'):'Versée seulement en cas de victoire ; le prix monte à chaque prime promise : gardez-la pour les matchs qui comptent.');
  return'<div class="m-prime m-prime1"><span class="t">Prime '+qm(exp)+'</span><div class="seg"><button data-act="primeMatch" data-v="0" aria-pressed="'+!c.prime+'">Pas de prime</button><button data-act="primeMatch" data-v="1" aria-pressed="'+!!c.prime+'"'+(ok?'':' disabled')+'>Promettre '+cp+' po'+(rc?' ★':'')+'</button></div></div>'}
/* Labo 10/10 (t8) : le défi de saison, soldé en fin de saison (objDernier.defi / final.objPres.defi) ; vieux défis du peuple compris */
/* le texte d'un bonus d'équipe, lu dans le moteur (ETATS) : « 3 peuples différents… : +5 % en attaque… » */
function bonusTxt(id){try{const L=typeof ETATS!=='undefined'?ETATS:[];const e=(Array.isArray(L)?L:Object.values(L)).find(x=>x.id===id);return e?esc(e.cond.charAt(0).toUpperCase()+e.cond.slice(1))+' : '+esc(e.effet)+'.':''}catch(x){return''}}
const DEFI_RATE=['Le président a soupiré, puis offert une tournée : « L\'an prochain, on le fera exprès. »','Les supporters ont chanté quand même. Faux, mais avec cœur.','Le Gourdin note : « Raté, mais avec panache. Enfin, avec un peu de panache. »'];
function ligneDefiPeuple(d){if(!d||!d.nom)return'';const v=d.v||0,po=d.po||30;
  if(d.sorte==='jamais')return d.ok?'Défi « '+d.nom+' » réussi ('+d.but+') : +'+po+' po, +3 popularité.':'Défi « '+d.nom+' » échoué ('+pl(v,d.quoi,d.quoiS)+'). '+(d.rate||DEFI_RATE[v%3]);
  const u=d.us||d.u?(v>1?(d.us||d.u):(d.u||d.us)):'';const compte=v+(u?' '+u:'')+' sur '+d.n;
  return d.ok?'Défi « '+d.nom+' » réussi : '+compte+' (+'+po+' po, +3 popularité).'
    :'Défi « '+d.nom+' » échoué : '+compte+'. '+(d.rate||DEFI_RATE[(v+d.n+String(d.nom).length)%DEFI_RATE.length])}
/* LABO (15/12) : « trois décisions par défaut ». 1. l'équipe en une ligne (compo du coach ou la vôtre) */
function blocEquipeMatch(moi,num){const{tit}=onzeDe(moi),P=tit.filter(p=>!p.temp),pl6=places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire)),fat=P.filter(p=>p.forme<55);
  const chip=p=>{const fc=p.forme>=65?'b':p.forme>=55?'m':'f';return'<button class="m-tj" data-act="fiche" data-id="'+p.id+'"><span class="m-tj-po p-'+p.poste.toLowerCase()+'">'+POSTES[p.poste].court+'</span>'+esc(p.nom.split(' ')[0])+'<i class="m-tj-fo '+fc+'" title="forme '+Math.round(p.forme)+'"></i></button>'};
  const vide=NB_TIT-pl6;
  return'<section class="bloc m-eq"><span class="t">'+num(1)+'Équipe <small>'+fmtPlaces(Math.min(NB_TIT,places(P)))+' / '+NB_TIT+'</small></span><div class="m-tjs">'+P.sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste)).map(chip).join('')+'</div>'
    +(fat.length?'<p class="effet fp-r">'+(fat.length>1?pl(fat.length,'titulaire fatigué','titulaires fatigués'):esc(fat[0].nom.split(' ')[0])+' est fatigué'+(fat[0].sexe==='f'?'e':''))+' (forme sous 55) : moins bien en match, et plus fragile.</p>':vide>EPS_PL?'<p class="effet">'+(vide>=1?pl(Math.round(vide),'place vide','places vides'):'Une demi-place vide')+' : les premiers du banc entreront.</p>':'')
    +'<div class="ligne-boutons"><button class="discret or" data-act="auto">Compo du coach</button><button class="discret" data-act="sous" data-v="vestiaire:equipe">Changer</button></div></section>'}
/* ================= 18/12 (Juju) : LA COMPOSITION DE DERNIÈRE MINUTE, dans l'étape ② de l'écran du match =================
   Terrain (la vraie feuille de match, onzeDe), banc (BANC_MAX) et réserve (RESERVE_MAX) en rangées de petites vignettes.
   Glisser une vignette sur une autre = échange ; sur une case vide = la place ; toucher l'une puis l'autre = échange aussi.
   Aucune règle nouvelle : tout passe par deposer / placerAvant / echangerJ / mettreJeu / mettreReserve / sortirReserve et rangerReserve,
   comme l'écran Équipe ; les absents (blessés, suspendus) ne bougent pas ; en ligue, sauver() envoie les ordres. */
let mcSel=null,mcDrag=null,mcFlash=[];
/* 27/12 (Juju : « on bouge quelque chose dans Match et dans Effectif c'est plus la même chose ») : UNE SEULE LECTURE de la composition, pour le terrain, la fenêtre
   « Toute la compo » et l'onglet Effectif. Titulaires = la vraie feuille de match (onzeDe), remplaçants entrés d'office compris (Z.remp : id → le titulaire absent
   qu'il remplace, ou null) ; banc et réserve dans l'ordre du club ; absents (hors réserve : tout le monde les voit au même endroit).
   Un titulaire de trop (un blessé guéri pendant que six autres jouaient) redescend pour de bon sur le banc : avant, il disparaissait du terrain et restait « en jeu » dans Effectif. */
function zonesMini(moi){const dire=L=>{if(L.length&&!compoMsg)compoMsg='Banc complet ('+BANC_MAX+' au plus) : '+L.map(p=>esc(p.nom.split(' ')[0])).join(', ')+' '+(L.length>1?'passent':'passe')+' en réserve.'};
  dire(rangerReserve(moi));const T=onzeDe(moi).tit.filter(p=>!p.temp),dansT=new Set(T.map(p=>p.id)),vrais=moi.joueurs.filter(p=>!p.temp&&!p.mort);
  const trop=vrais.filter(p=>p.titulaire&&dispo(p)&&!dansT.has(p.id));if(trop.length){trop.forEach(p=>{p.titulaire=false;p.auBanc=true});dire(rangerReserve(moi))}
  const jeu=vrais.filter(p=>dansT.has(p.id));if(!moi.ordreLibre)jeu.sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste));
  const manque=vrais.filter(p=>p.titulaire&&!dispo(p)),remp=new Map(),auto=jeu.filter(p=>!p.titulaire);
  auto.forEach(p=>{const k=manque.findIndex(q=>q.poste===p.poste);if(k>=0)remp.set(p.id,manque.splice(k,1)[0])});auto.forEach(p=>{if(!remp.has(p.id))remp.set(p.id,manque.shift()||null)});
  return{jeu:enTeteCapitaine(jeu,moi), /* 21/12 : le capitaine (ou le vice) en premier */
    banc:vrais.filter(p=>dispo(p)&&!p.titulaire&&!p.reserve&&!dansT.has(p.id)),
    reserve:vrais.filter(p=>p.reserve&&!p.titulaire&&!dansT.has(p.id)),
    absents:vrais.filter(p=>!dispo(p)&&!(p.reserve&&!p.titulaire)),remp,
    nBanc:vrais.filter(p=>dispo(p)&&!p.titulaire&&!p.reserve&&!dansT.has(p.id)).length}} /* 01/01 : les places prises = les joueurs qu'on voit sur le banc (surBanc, bancPris) */
const txtRemp=(Z,p)=>{const q=Z.remp.get(p.id);return Z.remp.has(p.id)?(q?'remplace '+q.nom.split(' ')[0]:'entre d\'office'):''};
function vignetteMini(p,z,B){const fo=Math.round(p.forme),fc=fo>=65?'b':fo>=55?'m':'f',sel=mcSel&&mcSel.id===p.id;
  return'<button class="mc-v '+cad(p)+(sel?' sel':'')+(z==='jeu'&&!p.titulaire?' auto':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="mcJ" data-id="'+p.id+'" data-z="'+z+'" aria-pressed="'+!!sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', '+notePoste(p)+' au poste, forme '+fo+'">'
    +'<span class="mc-img"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+badgeBras(p,B)+'</span><span class="mc-po p-'+p.poste.toLowerCase()+'">'+POSTES[p.poste].court+'</span><b class="mc-n">'+notePoste(p)+'</b>'+(z==='jeu'&&!p.titulaire?'<em class="mc-auto">auto</em>':'')+'<i class="mc-fo '+fc+'" style="width:'+Math.max(8,fo)+'%"></i></button>'}
function miniCompo(moi){
  const B=brasAffiche(moi),Z=zonesMini(moi),pl6=places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp));
  if(mcSel&&!moi.joueurs.some(p=>p.id===mcSel.id))mcSel=null;
  const vides=(z,n)=>n>0?Array.from({length:n},()=>'<button class="mc-vide" data-act="mcVide" data-v="'+z+'" aria-label="Place libre : '+(z==='jeu'?'terrain':z)+'">+</button>').join(''):'';
  /* une rangée vide (banc, réserve) tient en une bande ; sinon une seule place libre au bout, pour rester compact */
  const rang=(z,t,L,max,txt)=>'<div class="mc-z mc-'+z+'" data-z="'+z+'"><p class="mc-zt"><span>'+t+'</span><b>'+txt+'</b></p><div class="mc-r">'+(!L.length&&z!=='jeu'?'<button class="mc-vide large" data-act="mcVide" data-v="'+z+'">'+(z==='reserve'?'Glissez ici un joueur à mettre en réserve':'Glissez ici un joueur à mettre sur le banc')+'</button>':L.map(p=>vignetteMini(p,z,B)).join('')+vides(z,z==='jeu'?max-L.length:Math.min(1,max-L.length)))+'</div></div>';
  const nJ=Math.max(0,Math.round(NB_TIT-places(Z.jeu)));
  let h='<div class="mc'+(mcSel?' mc-pris':'')+'"><p class="mc-aide">'+(mcSel?'<b>'+esc((moi.joueurs.find(p=>p.id===mcSel.id)||{nom:''}).nom.split(' ')[0])+'</b> est pris : touchez le joueur avec qui l\'échanger, ou une place libre.':'Glissez un joueur sur un autre pour les échanger, ou touchez l\'un puis l\'autre.')+'</p>'
    +rang('jeu','Terrain',Z.jeu,Math.max(NB_TIT,Z.jeu.length)-0*nJ,fmtPlaces(Math.min(NB_TIT,places(Z.jeu)))+' / '+NB_TIT)
    +rang('banc','Banc',Z.banc,Math.max(BANC_MAX,Z.banc.length),Z.nBanc+' / '+BANC_MAX)
    +rang('reserve','Réserve',Z.reserve,Math.max(RESERVE_MAX,Z.reserve.length),Z.reserve.length+' / '+RESERVE_MAX);
  if(Z.absents.length)h+='<p class="mc-abs">Absents : '+Z.absents.map(p=>esc(p.nom.split(' ')[0])+' <small>('+(p.blesse>0?'soins '+p.blesse+' j':p.suspendu>0?'suspendu':'absent')+')</small>').join(', ')+'</p>';
  if(compoMsg)h+='<p class="compo-msg">'+compoMsg+'</p>';compoMsg='';
  if(Z.jeu.some(p=>!p.titulaire))h+='<p class="mc-abs">En pointillé, entré d\'office pour compléter : '+Z.jeu.filter(p=>!p.titulaire).map(p=>'<b>'+esc(p.nom.split(' ')[0])+'</b> '+(Z.remp.get(p.id)?txtRemp(Z,p):'')).join(', ')+'.</p>';
  return h+'<div class="ligne-boutons mc-b"><button class="discret or" data-act="auto">Compo du coach</button>'+(annulCompo?'<button class="discret" data-act="annulCompo">↶ Annuler</button>':'')+'<button class="discret" data-act="sous" data-v="vestiaire:equipe">Écran Équipe</button></div></div>'}
/* échange (ou déplacement vers une place libre) entre deux cases de la mini composition ; renvoie vrai si la composition a changé */
function mcEchanger(a,b){const moi=moiT(),pa=moi.joueurs.find(x=>x.id===a.id);if(!pa)return false;
  const avant=photoCompo();let ok=false;
  const pb=b.id!=null?moi.joueurs.find(x=>x.id===b.id):null;if(b.id!=null&&!pb)return false;
  /* 27/12 : un blessé ou un suspendu peut changer de place entre le banc et la réserve, jamais entrer en jeu */
  {const X=[[pa,b.z],[pb,a.z]].find(x=>x[0]&&!dispo(x[0])&&x[1]==='jeu');if(X){compoMsg=esc(X[0].nom.split(' ')[0])+' est '+(X[0].blesse>0?(X[0].sexe==='f'?'blessée':'blessé'):X[0].suspendu>0?(X[0].sexe==='f'?'suspendue':'suspendu'):(X[0].sexe==='f'?'absente':'absent'))+' : impossible de '+(X[0].sexe==='f'?'la':'le')+' faire jouer.';return false}}
  [pa,pb].forEach(p=>{if(p&&!dispo(p)&&p.titulaire&&a.z!==b.z)p.titulaire=false});
  /* un remplaçant qui entre tout seul (en pointillé) compte comme un titulaire, comme dans l'écran Équipe (choisirJ) */
  const fixer=(p,z)=>{if(p&&z==='jeu'&&!p.titulaire){p.titulaire=true;delete p.auBanc;delete p.reserve}};
  if(!pb){if(a.z!==b.z){fixer(pa,a.z);ok=deposer(pa.id,a.z,{type:b.z})}}
  else if(a.z===b.z){if(a.z==='banc')ok=placerAvant(moi,pa,pb);else if(a.z==='jeu'){const B=brasAffiche(moi),cap=x=>x.id===B.c||x.id===B.v;if(cap(pb)&&!cap(pa))ok=brasNommer(moi,pa.id);else if(cap(pa)&&!cap(pb))ok=brasNommer(moi,pb.id)}} /* 21/12 : sur le terrain, échanger avec le capitaine = lui passer le brassard */
  else{fixer(pa,a.z);fixer(pb,b.z);ok=deposer(pa.id,a.z,{type:'ligne',id:pb.id,zone:b.z})}
  rangerReserve(moi);
  const apres=photoCompo();ok=ok&&JSON.stringify(avant)!==JSON.stringify(apres);
  if(ok){suivreCompo(avant);mcFlash=[pa.id].concat(pb?[pb.id]:[]);S.coachAuto=false;Son.jouer('enclenche');vibrer(25)}
  else if(JSON.stringify(avant)!==JSON.stringify(apres))suivreCompo(avant);
  return ok}
function mcToucher(id,z){if(mcSel&&mcSel.id===id){mcSel=null;Son.jouer('clic');return}
  if(!mcSel){if(id==null){compoMsg='Touchez d\'abord un joueur, puis cette place (ou glissez-le jusqu\'ici).';return}mcSel={id,z};Son.jouer('prise');vibrer(8);return}
  const a=mcSel;mcSel=null;if(!mcEchanger(a,{id,z})){if(id!=null&&z===a.z&&z!=='banc'){mcSel={id,z};Son.jouer('prise')}else Son.jouer('clic')}}
/* glisser au doigt : la vignette suit le doigt, la cible s'allume, retour à sa place si on lâche ailleurs */
const MC_PRISE='.mc .mc-v[data-id],.tr-g[data-z]'; /* 25/12 : les ronds du terrain (titulaires et banc) se glissent comme les vignettes */
/* 26/12 (Juju : « on peut bouger les joueurs, mais on ne peut pas vraiment les placer ailleurs ») : plus besoin de lâcher pile sur un joueur.
   Remplaçant lâché n'importe où dans ma moitié du terrain : il prend la place du titulaire le plus proche (il s'allume). Titulaire lâché sur le banc :
   il s'échange avec le remplaçant qu'il touche, sinon il va s'asseoir à côté (banc plein : le plus proche). Fenêtre de la composition : toute la bande d'une zone compte. */
function cibleMini(x,y,d){const el=document.elementFromPoint(x,y);if(!el||!el.closest)return null;const c=el.closest(MC_PRISE+',.mc .mc-vide');if(c)return c;
  const zone=el.closest('.mc .mc-z');if(zone&&!zone.classList.contains('jt-z'))return d&&zone.dataset.z!==d.z?zone:null;
  const proche=(L,max)=>{let m=null,dm=max;L.forEach(e=>{const r=e.getBoundingClientRect(),k=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(k<dm){dm=k;m=e}});return m};
  if(zone)return!d||zone.dataset.z===d.z?null:zonePleine(moiT(),zone.dataset.z)?proche(zone.querySelectorAll('.jt[data-id]'),1e4):zone; /* 01/01/2027 : l'effectif en jetons, zone pleine = échange avec le plus proche */
  if(!d||!d.el.classList.contains('tr-g'))return null;
  const T=el.closest('.tr-terrain'),B=el.closest('.tr-banc');
  if(T&&d.z==='banc'){const r=T.getBoundingClientRect();return y>r.top+r.height*.5?proche(T.querySelectorAll('.tr-moi[data-z]'),1e4):null}
  if(B&&d.z==='jeu'){const L=B.querySelectorAll('.tr-b[data-z]');return proche(L,B.querySelectorAll('.tr-b').length>=BANC_MAX?1e4:34)||B}
  return null}
const mcVise=c=>c.classList.contains('mc-vide')?{id:null,z:c.dataset.v}:c.classList.contains('mc-z')?{id:null,z:c.dataset.z}:c.classList.contains('tr-banc')?{id:null,z:'banc'}:{id:+c.dataset.id,z:c.dataset.z};
const mcEteindre=()=>document.querySelectorAll('.mc .aspire,.tr-g.aspire,.tr-banc.aspire').forEach(e=>e.classList.remove('aspire'));
/* 29/12 : un doigt qui tremble un peu n'est pas un glissement. À 8 pixels, un toucher ordinaire soulevait le joueur puis le reposait sans rien choisir ; le téléphone compte un toucher jusqu'à 15. */
const SEUIL=ev=>ev.pointerType==='mouse'?8:14;
document.addEventListener('pointerdown',ev=>{const v=ev.target.closest&&ev.target.closest(MC_PRISE);if(!v||ev.button>0)return;mcDrag={id:+v.dataset.id,z:v.dataset.z,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=mcDrag;if(!d||ev.pointerId!==d.pid)return;const dx=ev.clientX-d.x0,dy=ev.clientY-d.y0;
  if(!d.actif){if(Math.hypot(dx,dy)<SEUIL(ev))return;d.actif=true;const r=d.el.getBoundingClientRect();d.r0=r;const g=d.el.cloneNode(true);g.classList.add('mc-fantome');g.style.width=r.width+'px';g.style.height=r.height+'px';
    document.body.appendChild(g);d.g=g;d.el.classList.add('souleve');document.body.classList.add('en-glisse');Son.jouer('prise');vibrer(10)}
  ev.preventDefault();d.g.style.transform='translate('+(ev.clientX-d.r0.width/2)+'px,'+(ev.clientY-d.r0.height/2)+'px) scale(1.15) rotate('+Math.max(-8,Math.min(8,dx/12)).toFixed(1)+'deg)';
  if(ev.clientY<70&&dy<0)window.scrollBy(0,-8);else if(ev.clientY>innerHeight-120&&dy>0)window.scrollBy(0,8);
  const c=cibleMini(ev.clientX,ev.clientY,d);mcEteindre();if(c&&c!==d.el){c.classList.add('aspire');if(d.c!==c){d.c=c;vibrer(5)}}else d.c=null},{passive:false});
function finMini(ev){const d=mcDrag;if(!d||ev.pointerId!==d.pid)return;mcDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  const c=ev.type==='pointerup'?cibleMini(ev.clientX,ev.clientY,d):null;mcEteindre();
  const fin=()=>{if(d.g)d.g.remove();d.el.classList.remove('souleve')};
  if(c&&c!==d.el){const w=mcVise(c),ok=mcEchanger({id:d.id,z:d.z},w);mcSel=null;if(!ok&&!compoMsg&&d.z==='jeu'&&w.z==='jeu'&&w.id!=null)compoMsg='Ces deux joueurs sont déjà sur le terrain. Pour en faire sortir un, glissez-le sur le banc.';
    if(ok){const r=c.getBoundingClientRect();fin();if(S)sauver();rendre();etincelles(r.left+r.width/2,r.top+r.height/2);return}}
  /* lâchée ailleurs (ou échange impossible) : la vignette revient à sa place */
  if(fxCalme()){fin();if(compoMsg){if(S)sauver();rendre()}return}d.g.classList.add('retour');d.g.style.transform='translate('+d.r0.left+'px,'+d.r0.top+'px) scale(1) rotate(0deg)';
  let fini=false;const f2=()=>{if(fini)return;fini=true;fin();if(compoMsg)rendre()};d.g.addEventListener('transitionend',f2);setTimeout(f2,400)}
document.addEventListener('pointerup',finMini);document.addEventListener('pointercancel',finMini);
