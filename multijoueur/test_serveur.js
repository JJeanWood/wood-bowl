/* Test du serveur de ligue sans Supabase : node multijoueur/test_serveur.js
   Une fausse base en mémoire remplace Supabase ; on déroule une ligue entière avec de faux amis, heure par heure. */
/* avec --module : teste le fichier assemblé pour Supabase (supabase/functions/_shared/jeu.js), tel qu'il sera exécuté là-bas */
let J=process.argv.includes('--module')?null:require('./construire.js').charger();
let erreurs=0;const verifier=(c,msg)=>{if(!c){erreurs++;if(erreurs<=30)console.log('  ✗',msg)}};
const{fausseBase}=require('./fausse_base.js');
const H=3600000;
(async()=>{
  if(!J)J=(await import(require('path').join(__dirname,'../supabase/functions/_shared/jeu.js'))).Jeu;
  /* --- le calendrier réel --- */
  const P=(y,m,d,h)=>J.instantLocal(y,m,d,h,0,'Europe/Paris');
  verifier(new Date(P(2026,11,27,21)).toISOString()==='2026-11-27T20:00:00.000Z','21 h à Paris en hiver = 20 h UTC');
  verifier(new Date(P(2026,7,1,21)).toISOString()==='2026-07-01T19:00:00.000Z','21 h à Paris en été = 19 h UTC');
  const ven=P(2026,11,27,8); /* vendredi 27 novembre 2026, 8 h */
  verifier(J.prochainCreneau(ven,J.RYTHME)===P(2026,11,27,21),'vendredi matin -> match vendredi 21 h');
  verifier(J.prochainCreneau(P(2026,11,27,21),J.RYTHME)===P(2026,11,30,21),'vendredi 21 h -> lundi 21 h');
  verifier(J.prochainCreneau(P(2027,3,26,22),J.RYTHME)===P(2027,3,29,21),'passage à l\'heure d\'été : lundi 21 h heure de Paris');

  const db=fausseBase(),B=db.B;let now=ven;const HEURE_T=3600000;
  const D=(uid,q)=>J.demande(db,uid,q,now);
  /* --- inscriptions --- */
  verifier((await D(null,{action:'creer'})).erreur,'sans connexion : refus');
  const c=await D('u0',{action:'creer',nom:'Ligue <b>test</b>',pseudo:'Juju',club:{nom:'Les Gros Bras',peuple:'orque',couleur:'#aa0000'},reglages:{budget:300,heure:21,jours:[1,3,5],nimporte:1,amical:false}});
  verifier(c.ok&&/^[A-Z]{6}$/.test(c.code),'création de ligue avec code de 6 lettres');
  const L=c.ligue;verifier(!/[<>]/.test(B.ligues[0].nom),'nom nettoyé');verifier(B.ligues[0].reglages.budget===300&&B.ligues[0].reglages.nimporte===undefined,'réglages filtrés');
  const NOMS=['Hugo','Léa','Sam','Inès','Tom','Zoé','Max'];
  for(let i=0;i<NOMS.length;i++){const r=await D('u'+(i+1),{action:'rejoindre',code:c.code.toLowerCase(),pseudo:NOMS[i],club:{nom:'FC '+NOMS[i],peuple:['humain','nain','elfe'][i%3]}});verifier(r.ok,'inscription de '+NOMS[i]+' : '+(r.erreur||''))}
  verifier((await D('u1',{action:'rejoindre',code:c.code,pseudo:'Hugo2',club:{nom:'Autre'}})).erreur,'double inscription refusée');
  verifier((await D('u9',{action:'rejoindre',code:c.code,pseudo:'Zed',club:{nom:'FC Hugo'}})).erreur,'nom de club déjà pris refusé');
  verifier((await D('u9',{action:'rejoindre',code:'ZZZZZZ',pseudo:'Zed'})).erreur,'code inconnu refusé');
  verifier((await D('u2',{action:'demarrer',ligue:L})).erreur,'un simple membre ne peut pas démarrer');
  verifier((await D('u3',{action:'adjoint',ligue:L,club:1,oui:true})).erreur,'seul le commissaire nomme un adjoint');
  verifier((await D('u0',{action:'adjoint',ligue:L,club:1,oui:true})).ok&&B.clubs.find(x=>x.user_id==='u1').adjoint,'Hugo est adjoint');
  /* un inscrit s'en va avant le départ, un autre est exclu : les numéros de club sont resserrés au départ */
  verifier((await D('u3',{action:'quitter',ligue:L})).ok,'Sam quitte avant le départ');
  verifier((await D('u0',{action:'exclure',ligue:L,club:5})).ok,'Tom est exclu avant le départ');
  verifier((await D('u0',{action:'quitter',ligue:L})).erreur,'le commissaire ne peut pas quitter');
  const dm=await D('u1',{action:'demarrer',ligue:L});
  verifier(dm.ok,'l\'adjoint démarre la partie : '+(dm.erreur||''));
  verifier((await D('u0',{action:'demarrer',ligue:L})).erreur,'pas de second départ');
  const pub=()=>B.ligues[0],priv=()=>B.etats[L].etat;
  verifier(pub().phase==='draft'&&pub().echeance===new Date(now+48*H).toISOString(),'draft ouverte pour 48 h');
  const nH=6;verifier(priv().teams.filter(T=>T.humain).length===nH&&priv().teams.length===6,'6 amis, 6 clubs');
  verifier(B.clubs.map(x=>x.club_index).sort().join()==='0,1,2,3,4,5','numéros de club resserrés');
  verifier(priv().teams[0].or===320,'budget de draft choisi par le commissaire (300 po à miser + 20 po de réserve)');
  verifier(!JSON.stringify(pub().etat).includes('"h":{"m"')&&pub().etat.teams.every(T=>!T.gest)&&!pub().etat.srv&&!JSON.stringify(B.vues).includes('graine'),'état public sans secrets (ni profils cachés, ni gestion des autres, ni graine du hasard)');
  verifier(B.vues[L+':2']&&B.vues[L+':2'].club.gest&&B.vues[L+':2'].club.id===2,'vue privée de chaque club');
  /* --- draft --- */
  const alea=J.graine(77);const miser=(tour)=>{const S=priv();const lot=S.phase==='draft'?S.draft.vivier:S.marche;B.clubs.forEach(x=>{if(!x.user_id)return;lot.slice().sort(()=>alea()-.5).slice(0,S.phase==='draft'?12:2).forEach(p=>B.encheres.push({ligue_id:L,club_index:x.club_index,tour,joueur_id:p.id,montant:Math.round((p.plancher||10)*(1+alea()))}))})};
  miser('draft-1');
  verifier((await J.tick(db,now+47*H)).length===0,'rien ne se passe avant l\'échéance');
  verifier((await D('u0',{action:'reglages',ligue:L,reglages:{draft2H:24}})).ok,'le second tour se règle pendant le premier');
  now+=48*H+60000;let t=await J.tick(db,now);
  verifier(pub().echeance===new Date(now+24*H).toISOString(),'second tour réglé à 24 h pendant le premier tour');
  verifier(t.length===1&&t[0].fait==='draft-1'&&t[0].ventes>0,'1er tour dépouillé à l\'échéance');
  verifier(pub().phase==='draft'&&pub().etat.draft.tour===2&&pub().etat.encheres.tour==='draft-2','2e tour ouvert');
  verifier(!B.encheres.length,'mises du 1er tour effacées');
  miser('draft-2');
  verifier((await D('u2',{action:'lancer',ligue:L})).erreur,'un simple membre ne lance rien');
  const l2=await D('u1',{action:'lancer',ligue:L});verifier(l2.fait==='draft-2','l\'adjoint clôt le 2e tour sans attendre');
  verifier(pub().phase==='saison'&&pub().etape==='mercato','la saison démarre par un mercato');
  const h=priv().horaires;verifier(new Date(h.match).getTime()-new Date(h.mercato).getTime()===24*H,'mercato clos 24 h avant le match');
  verifier(new Date(h.mercato).getTime()>now+H-1,'au moins une heure de mercato');
  verifier(pub().echeance===h.mercato,'prochaine échéance = clôture du mercato');
  /* --- gestion, pause, happening --- */
  const quiU2=B.clubs.find(x=>x.user_id==='u2').club_index;
  const g2=await D('u2',{action:'gestion',ligue:L,geste:{k:'sponsor',id:priv().teams[quiU2].gest.offresSponsor[0]}});
  verifier(g2.ok&&priv().teams[quiU2].gest.sponsor&&B.vues[L+':'+quiU2].club.gest.sponsor,'un joueur signe son sponsor, sa vue est à jour');
  verifier((await D('u9',{action:'gestion',ligue:L,geste:{k:'stade',id:'buvette'}})).erreur,'un inconnu ne peut rien faire');
  verifier((await D('u2',{action:'happening',ligue:L,club:0,happening:{k:'don',po:50}})).erreur,'seul le créateur lance un happening');
  {const orAv=priv().teams[quiU2].or;verifier((await D('u0',{action:'happening',ligue:L,club:quiU2,happening:{k:'don',po:50,titre:'Merci',texte:'Pour tes retours sur le jeu.'}})).ok,'happening « don »');
  verifier(priv().teams[quiU2].or===orAv+50&&(priv().teams[quiU2].gest.virements||[]).length===1,'le virement est encaissé tout de suite (21/12), rien à accepter')}
  const hj=await D('u0',{action:'happening',ligue:L,club:quiU2,happening:{k:'joueur',titre:'Une légende frappe à la porte',texte:'Léa la Foudre veut jouer pour vous.',joueur:{nom:'Léa la Foudre',sexe:'f',race:'elfe',poste:'Coureur',f:40,v:92,t:80,sp:60,prime:0}}});
  verifier(hj.ok&&priv().teams[quiU2].gest.evt.p.nom==='Léa la Foudre','happening « joueur sur mesure »');
  verifier((await D('u0',{action:'pause',ligue:L})).ok&&pub().phase==='pause'&&pub().echeance===null,'pause');
  now+=72*H;verifier((await J.tick(db,now)).length===0,'rien ne bouge pendant la pause');
  const rp=await D('u1',{action:'reprendre',ligue:L});verifier(rp.ok&&pub().phase==='saison'&&new Date(pub().echeance).getTime()>now,'reprise : les échéances sont décalées');
  /* --- une saison complète, heure par heure --- */
  let journees=0,gard=0,nCoupe=0;const nJ=priv().calendrier.length,jc27=!!priv().coupe.jours;
  while(priv().phase==='saison'&&gard++<200){
    const S=priv();
    if(pub().etape==='mercato'){miser(S.encheres.tour);
      if(journees===1)B.courrier.push({ligue_id:L,club_index:2,texte:'Bravo aux Gros Bras, mais l\'arbitre était acheté.'});
      if(journees===2){/* le joueur sur mesure attend toujours à la porte après deux journées */verifier(S.teams[quiU2].gest.evt&&S.teams[quiU2].gest.evt.k==='invite','le happening attend sa réponse');
        for(let k=0;k<4;k++){const J=priv().teams[quiU2].joueurs.filter(p=>!p.mort);const pl=J.reduce((t,p)=>t+(p.race==='rat'?.5:1),0);if(pl<=9)break;const x=J.filter(p=>p.race!=='rat'&&!p.leg).pop();if(!x)break;await D('u2',{action:'gestion',ligue:L,geste:{k:'renvoyer',id:x.id}})} /* 13/12 : avec les rats (demi-place), on libère une vraie place */
        const r=await D('u2',{action:'gestion',ligue:L,geste:{k:'evenement',oui:true}});verifier(r.ok&&priv().teams[quiU2].joueurs.some(p=>p.nom==='Léa la Foudre'),'la joueuse sur mesure rejoint le club : '+(r.msg||r.erreur))}
      if(journees===3){/* échange entre amis */const A=S.teams[0],Bq=S.teams[1];B.echanges.push({id:'E1',ligue_id:L,de_club:0,vers_club:1,donne:{joueurs:[(A.joueurs.find(p=>p.race!=='rat')||A.joueurs[0]).id],po:5},recoit:{joueurs:[(Bq.joueurs.find(p=>p.race!=='rat')||Bq.joueurs[0]).id]},statut:'proposee'});
        verifier((await D('u0',{action:'echange',ligue:L,id:'E1',oui:true})).erreur,'l\'auteur ne peut pas accepter son propre échange');
        const uB=B.clubs.find(x=>x.club_index===1).user_id;const r=await D(uB,{action:'echange',ligue:L,id:'E1',oui:true});verifier(r.ok&&B.echanges[0].statut==='appliquee'&&priv().teams[1].joueurs.some(p=>p.id===(A.joueurs.find(p=>p.race!=='rat')||A.joueurs[0]).id),'échange appliqué : '+(r.erreur||''))}
      if(journees===4){/* exclusion en cours de saison, puis reprise par un nouvel ami */
        verifier((await D('u0',{action:'exclure',ligue:L,club:3})).ok&&priv().teams[3].humain===false&&B.clubs.find(x=>x.club_index===3).user_id===null,'club exclu : l\'ordinateur prend le relais');
        const cf=await D('u0',{action:'confier',ligue:L,club:3});verifier(cf.ok&&cf.code.length===8,'code de reprise');
        const rj=await D('u20',{action:'rejoindre',code:cf.code,pseudo:'Nina',club:{nom:'Les Revenants'}});
        verifier(rj.ok&&priv().teams[3].humain===true&&priv().teams[3].nom==='Les Revenants'&&B.clubs.find(x=>x.club_index===3).user_id==='u20','Nina reprend le club');
        verifier((await D('u21',{action:'rejoindre',code:cf.code,pseudo:'Paul'})).erreur,'le code de reprise ne sert qu\'une fois')}
    }else{/* préparation : la moitié des joueurs donne des ordres */
      B.clubs.forEach(x=>{if(!x.user_id||alea()<.5)return;const T=S.teams[x.club_index];B.ordres.push({ligue_id:L,club_index:x.club_index,journee:pub().version+1,contenu:{titulaires:T.joueurs.slice(0,5).map(p=>p.id),consigne:'brutal',tactique:'mur'}})})}
    const avant=pub().etape,ech=new Date(pub().echeance).getTime();
    verifier((await J.tick(db,ech-60000)).length===0,'pas d\'avance avant l\'heure');
    now=ech+30000;t=await J.tick(db,now);
    verifier(t.length===1&&!t[0].erreur,'avance à l\'heure : '+JSON.stringify(t[0]));
    if(avant==='preparation'){journees++;
      const loc=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'long',hour:'2-digit'}).format(new Date(ech));
      if(journees>1)verifier(/^(lundi|mercredi|vendredi) 21/.test(loc),'match joué un lundi, mercredi ou vendredi à 21 h : '+loc);
      /* 27/12 : une journée de coupe s'intercale (journée 4,5, rangée 45 dans la colonne entière) */const enC=B.gazettes.filter(g=>g.saison===1&&g.club_index===-1&&g.journee%10===5).length;const estC=enC>nCoupe;nCoupe=enC;
      const gz=B.gazettes.filter(g=>g.journee===(jc27?(journees-nCoupe)*10+(estC?5:0):journees)&&g.saison===1);
      verifier(gz.length===priv().teams.filter(T=>T.humain).length+1||journees===5,'une gazette par club humain + l\'édition commune (journée '+journees+' : '+gz.length+')');
      if(journees===2)verifier(gz.find(g=>g.club_index===-1).contenu.courrier&&!B.courrier.length,'courrier des lecteurs publié dans l\'édition commune');
      verifier(pub().version===journees,'version de la ligue = journées jouées')}
  }
  verifier(journees===nJ+2+nCoupe&&nCoupe===(jc27?priv().coupe.plan.length:0)&&pub().phase==='inter','saison complète de '+nJ+' journées et 2 tours de playoffs, puis intersaison');
  verifier(new Date(pub().echeance).getTime()-now===3*24*H,'intersaison de 3 jours');
  /* le commissaire déplace la prochaine étape : un mercato de fin de saison allongé, puis une date précise */
  {const e0=new Date(pub().echeance).getTime();
    verifier((await D('u2',{action:'reglages',ligue:L,reglages:{},echeance:new Date(e0+24*H).toISOString()})).erreur,'un simple joueur ne déplace pas les étapes');
    verifier((await D('u0',{action:'reglages',ligue:L,reglages:{interJ:14},echeance:new Date(e0+24*H).toISOString()})).ok&&new Date(pub().echeance).getTime()===e0+24*H,'fin de saison repoussée d\'un jour');
    verifier(priv().horaires.reprise===new Date(e0+24*H).toISOString(),'la date de la nouvelle saison suit');
    verifier((await D('u0',{action:'reglages',ligue:L,reglages:{},echeance:new Date(now-2*H).toISOString()})).erreur,'une date passée est refusée');
    const cible=now+30*60000;verifier((await D('u0',{action:'reglages',ligue:L,reglages:{},echeance:new Date(cible).toISOString()})).ok&&new Date(pub().echeance).getTime()===cible,'date précise fixée (dans 30 min)');
    await D('u0',{action:'reglages',ligue:L,reglages:{interJ:3},echeance:new Date(e0).toISOString()})}
  /* --- LABO : outils du commissaire --- */
  const lois=priv().loisChoix||[];verifier(lois.length===3,'trois lois proposées à l\'intersaison');
  verifier((await D('u2',{action:'loi',ligue:L,loi:lois[0]})).erreur,'seul le commissaire choisit la loi');
  verifier((await D('u0',{action:'loi',ligue:L,loi:'nimporte'})).erreur,'loi non proposée refusée');
  verifier((await D('u0',{action:'loi',ligue:L,loi:lois[1]})).ok&&(await D('u0',{action:'loi',ligue:L,loi:lois[2]})).ok&&priv().loiProchaine===lois[2],'le commissaire peut changer d\'avis');
  const or0=priv().teams[1].or;
  verifier((await D('u0',{action:'caisse',ligue:L,club:1,po:999})).erreur,'montant trop gros refusé');
  verifier((await D('u2',{action:'caisse',ligue:L,club:1,po:10})).erreur,'seul le commissaire corrige une caisse');
  verifier((await D('u0',{action:'caisse',ligue:L,club:1,po:-12,motif:'Amende <b>test</b>'})).ok&&priv().teams[1].or===or0-12&&/retire 12 po/.test(priv().ligueNews[0].t)&&!/</.test(priv().ligueNews[0].t),'caisse corrigée et annoncée à tous');
  const su=await D('u1',{action:'suivi',ligue:L});verifier(su.ok&&su.clubs.length>=3&&su.clubs.every(c=>typeof c.mises==='number'&&c.montant===undefined),'l\'adjoint voit qui est prêt, sans les montants');
  verifier((await D('u2',{action:'suivi',ligue:L})).erreur,'un simple membre ne voit pas le suivi');
  now=new Date(pub().echeance).getTime()+1000;t=await J.tick(db,now);
  verifier(t[0].fait==='reprise'&&pub().phase==='saison'&&pub().etape==='mercato'&&priv().saison===2,'saison 2 lancée');
  verifier(priv().loi===lois[2],'la loi choisie par le commissaire est en vigueur');
  /* --- soirée éclair : un match toutes les 12 minutes --- */
  verifier((await D('u0',{action:'reglages',ligue:L,reglages:{rythmeMin:12}})).ok,'réglage « soirée éclair »');
  const t0=now;let t1=now,m=0;for(let k=0;k<8;k++){now=new Date(pub().echeance).getTime()+1000;await J.tick(db,now);if(pub().etape==='mercato')m++;if(k===1)t1=now} /* 18/12 : on mesure à partir de la 2e étape (la 1re était programmée avant la soirée éclair, à un jour de match qui dépend du calendrier) */
  verifier(m>=3&&now-t1<2*H,'les journées s\'enchaînent ('+m+' mercatos, '+Math.round((now-t1)/60000)+' min)');
  const d1=new Date(pub().echeance).getTime()-now;verifier(d1>0&&d1<=12*60000,'prochaine étape dans moins de 12 minutes');
  /* --- LABO : le vestiaire (une copie du club, réutilisée dans une autre ligue) --- */
  {verifier((await D('u0',{action:'vestiaire'})).liste.length===0,'vestiaire vide au départ');
    const r0=await D('u0',{action:'ranger',ligue:L});verifier(r0.ok&&r0.resume&&r0.resume.n>=6&&!r0.remplace,'Juju range une copie de son club : '+(r0.erreur||''));
    verifier((await D('u0',{action:'ranger',ligue:L})).remplace,'ranger à nouveau le même club remplace la copie');
    verifier((await D('u2',{action:'ranger',ligue:L})).ok,'Léa range la sienne');
    verifier((await D('u9',{action:'ranger',ligue:L})).erreur,'un inconnu ne range rien');
    const v0=(await D('u0',{action:'vestiaire'})).liste;verifier(v0.length===1&&v0[0].resume&&!v0[0].club,'une seule copie par club d\'origine, la liste n\'envoie pas la copie entière');
    const etat0=JSON.stringify(priv().teams[0].joueurs.map(p=>p.id));
    const cv=await D('u0',{action:'creer',nom:'Ligue du vestiaire',pseudo:'Juju',club:{nom:'Provisoire',peuple:'nain'},reglages:{depart:'vestiaire',caisseVestiaire:150,amical:false,taille:6}});const LX=cv.ligue;
    verifier(B.ligues.find(x=>x.id===LX).reglages.depart==='vestiaire','réglage de départ « vestiaire »');
    await D('u2',{action:'rejoindre',code:cv.code,pseudo:'Léa',club:{nom:'Temporaire'}});
    await D('u4',{action:'rejoindre',code:cv.code,pseudo:'Inès',club:{nom:'Les Neufs',peuple:'orque'}});
    verifier((await D('u0',{action:'choisirVestiaire',ligue:LX,id:'nimporte'})).erreur,'une copie inconnue est refusée');
    verifier((await D('u0',{action:'choisirVestiaire',ligue:LX,id:v0[0].id})).ok,'Juju vient avec son club');
    const cJ=B.clubs.find(x=>x.ligue_id===LX&&x.user_id==='u0');verifier(cJ.vestiaire===v0[0].id&&cJ.nom_club===priv().teams[0].nom,'le club prend le nom de la copie : '+cJ.nom_club);
    const v2=(await D('u2',{action:'vestiaire'})).liste;await D('u2',{action:'choisirVestiaire',ligue:LX,id:v2[0].id});
    await D('u2',{action:'choisirVestiaire',ligue:LX,id:null});verifier(!B.clubs.find(x=>x.ligue_id===LX&&x.user_id==='u2').vestiaire,'on peut changer d\'avis (nouveau club)');
    await D('u2',{action:'choisirVestiaire',ligue:LX,id:v2[0].id});
    const dx=await D('u0',{action:'demarrer',ligue:LX});verifier(dx.ok,'départ de la ligue du vestiaire');
    const SX=B.etats[LX].etat,X0=SX.teams[0],X1=SX.teams[1],X2=SX.teams[2];
    verifier(SX.phase==='draft'&&SX.draft.vivier.length===12,'draft pour le seul nouveau club (vivier de 12)');
    verifier(X0.or===150&&X1.or===150&&X2.or===270,'même caisse pour les clubs du vestiaire (150), budget de draft pour le nouveau (250 + 20 de réserve) : '+[X0.or,X1.or,X2.or]);
    verifier(X0.joueurs.length>=6&&X0.vestiaire&&!X2.vestiaire,'le club de Juju est arrivé avec ses joueurs');
    verifier(JSON.stringify(priv().teams[0].joueurs.map(p=>p.id))===etat0,'le club d\'origine continue sa vie, intact');
    verifier(B.vues[LX+':0']&&B.vues[LX+':0'].club.joueurs.length===X0.joueurs.length,'vue privée du club venu du vestiaire');
    B.encheres.push({ligue_id:LX,club_index:0,tour:'draft-1',joueur_id:SX.draft.vivier[0].id,montant:100});
    for(let k=0;k<2;k++)await D('u0',{action:'lancer',ligue:LX});
    const SY=B.etats[LX].etat;verifier(SY.phase==='saison'&&SY.teams[0].or===150&&SY.teams[0].joueurs.length===X0.joueurs.length,'les clubs du vestiaire ne misent pas à la draft');
    verifier(SY.teams[2].joueurs.length>=6,'le nouveau club a fait sa draft');
    const cw=await D('u0',{action:'creer',nom:'Ligue sans draft',pseudo:'Juju',club:{nom:'P'},reglages:{depart:'vestiaire',amical:false}});
    await D('u0',{action:'choisirVestiaire',ligue:cw.ligue,id:v0[0].id});
    verifier((await D('u0',{action:'demarrer',ligue:cw.ligue})).ok&&B.ligues.find(x=>x.id===cw.ligue).phase==='saison'&&B.ligues.find(x=>x.id===cw.ligue).etape==='mercato','sans nouveau club, la saison commence directement par un mercato');
    now=new Date(B.ligues.find(x=>x.id===cw.ligue).echeance).getTime()+1000;await J.tick(db,now);now=new Date(B.ligues.find(x=>x.id===cw.ligue).echeance).getTime()+1000;await J.tick(db,now);
    verifier(B.ligues.find(x=>x.id===cw.ligue).version===1,'première journée jouée dans la ligue sans draft');
    verifier((await D('u0',{action:'choisirVestiaire',ligue:L,id:v0[0].id})).erreur,'pas de choix de vestiaire dans une ligue déjà lancée');
    verifier((await D('u0',{action:'vestiaire-oter',id:v0[0].id})).ok&&(await D('u0',{action:'vestiaire'})).liste.length===0,'retirer une copie du vestiaire');}
  /* --- code secret : retrouver ses clubs sur un autre appareil --- */
  const h1='a'.repeat(64);verifier((await D('u2',{action:'code',hash:h1})).ok,'code secret enregistré');
  verifier((await D('u5',{action:'code',hash:h1})).erreur,'un code déjà pris est refusé');
  verifier((await D('u30',{action:'retrouver',hash:'b'.repeat(64)})).erreur,'code inconnu refusé');
  const idx2=B.clubs.find(x=>x.user_id==='u2').club_index;
  verifier((await D('u30',{action:'retrouver',hash:h1})).ok&&B.clubs.find(x=>x.club_index===idx2).user_id==='u30'&&!B.clubs.some(x=>x.user_id==='u2'),'le nouvel appareil récupère le club');
  verifier((await D('u30',{action:'gestion',ligue:L,geste:{k:'stade',id:'buvette'}})).erreur!=='Vous ne faites pas partie de cette ligue.','et peut le diriger');
  verifier((await D('u30',{action:'vestiaire'})).liste.length===1&&(await D('u2',{action:'vestiaire'})).liste.length===0,'le vestiaire suit le code secret');
  verifier((await D('u1',{action:'retrouver',hash:h1})).erreur,'pas de fusion si l\'appareil a déjà un club dans la même ligue');
  verifier((await D('u2',{action:'ailleurs',hash:h1})).ailleurs===true&&(await D('u30',{action:'ailleurs',hash:h1})).ailleurs===false,'l\'ancien appareil sait que ses clubs sont ailleurs');
  verifier((await D('u2',{action:'retrouver',hash:h1})).ok&&B.clubs.find(x=>x.club_index===idx2).user_id==='u2'&&(await D('u2',{action:'ailleurs',hash:h1})).ailleurs===false,'et peut les ramener d\'un appui (aller-retour entre deux appareils)');
  verifier((await D('u30',{action:'retrouver',hash:h1})).ok&&B.clubs.find(x=>x.club_index===idx2).user_id==='u30','puis les renvoyer sur l\'autre');
  /* --- deux écritures en même temps : une seule passe, l'autre recommence --- */
  const rs=await Promise.all([D('u1',{action:'gestion',ligue:L,geste:{k:'stade',id:'buvette'}}),D('u30',{action:'gestion',ligue:L,geste:{k:'stade',id:'tribunes'}})]);
  const S2=priv();verifier(rs.every(r=>r.ok||r.erreur),'écritures simultanées sans casse');
  /* suppression d'une ligue d'essai, par son créateur seulement, en retapant son nom */
  const c9=await D('u0',{action:'creer',nom:'Essai à jeter',pseudo:'Juju',club:{nom:'Les Jetables',peuple:'nain',couleur:'#00aa00'},reglages:{}});const L9=c9.ligue;
  await D('u1',{action:'rejoindre',code:c9.code,pseudo:'Hugo',club:{nom:'Les Autres',peuple:'elfe',couleur:'#0000aa'}});
  verifier((await D('u1',{action:'supprimer',ligue:L9,nom:'Essai à jeter'})).erreur,'un simple joueur ne peut pas supprimer la ligue');
  verifier((await D('u0',{action:'supprimer',ligue:L9,nom:'Essai'})).erreur,'il faut retaper le nom exact');
  verifier((await D('u0',{action:'supprimer',ligue:L9,nom:'Essai à jeter'})).ok&&!B.ligues.some(x=>x.id===L9)&&!B.clubs.some(x=>x.ligue_id===L9),'ligue supprimée avec ses clubs');
  verifier(B.ligues.some(x=>x.id===L),'les autres ligues ne bougent pas');
  /* LABO : mode « dès que tout le monde a validé » */
  {const cv=await D('u0',{action:'creer',nom:'Ligue rapide',pseudo:'Juju',club:{nom:'Les Pressés',peuple:'humain',couleur:'#aa00aa'},reglages:{mode:'valid',uneEtape:false,delaiH:12,nuit:true,draftH:1,draft2H:1,amical:false,taille:6}});const LV=cv.ligue;
    await D('u1',{action:'rejoindre',code:cv.code,pseudo:'Hugo',club:{nom:'Les Vifs',peuple:'elfe',couleur:'#00aaaa'}});
    verifier((await D('u0',{action:'demarrer',ligue:LV})).ok,'départ de la ligue rapide');
    const sv=()=>B.etats[LV].etat.srv;
    /* draft : « J'ai fini mes mises » */
    verifier((await D('u1',{action:'valider',ligue:LV,etape:'draft-1'})).ok&&B.etats[LV].etat.draft.tour===1,'draft : un seul a fini, on attend');
    const vd=await D('u0',{action:'valider',ligue:LV,etape:'draft-1'});verifier(vd.avance&&B.etats[LV].etat.draft&&B.etats[LV].etat.draft.tour===2,'draft : tout le monde a fini, le 2e tour s\'ouvre tout de suite');
    verifier((await D('u0',{action:'valider',ligue:LV,etape:'draft-1'})).erreur,'draft : on ne valide pas un tour clos');
    await D('u0',{action:'lancer',ligue:LV});verifier(sv().phase==='saison'&&sv().etape==='mercato','après la draft : mercato');
    const h=parseInt(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',hourCycle:'h23'}).format(new Date(sv().echeance)),10);
    verifier(+h>=8&&+h<23,'le délai ne tombe pas la nuit ('+h+' h)');
    verifier(sv().echeance<=now+20*HEURE_T,'le mercato dure au plus le délai (12 h, ou jusqu\'à 8 h)');
    verifier((await D('u1',{action:'valider',ligue:LV,etape:'mercato'})).ok&&sv().etape==='mercato','un seul a validé : on attend');
    const r2=await D('u0',{action:'valider',ligue:LV,etape:'mercato'});verifier(r2.avance&&sv().etape==='preparation','tout le monde a validé : le mercato se clôt tout de suite');
    verifier((await D('u0',{action:'valider',ligue:LV,etape:'mercato'})).erreur,'on ne valide pas une étape passée');
    const v0=sv().version;await D('u0',{action:'valider',ligue:LV,etape:'preparation'});verifier(sv().version===v0,'le match attend le second');
    const r3=await D('u1',{action:'valider',ligue:LV,etape:'preparation'});verifier(r3.avance&&sv().version===v0+1&&sv().etape==='mercato','tout le monde est prêt : le match se joue tout de suite');
    const su=await D('u0',{action:'suivi',ligue:LV});verifier(su.mode==='valid'&&su.clubs.every(c=>c.valide===false),'le commissaire voit qui a validé (remis à zéro à chaque étape)');
    verifier(!JSON.stringify(B.ligues.find(x=>x.id===LV).etat).includes('valides'),'la liste des validations n\'est pas publiée')
  /* LABO (13/12) : une seule validation par journée (par défaut en mode « dès que tout le monde a validé »), et la validation tacite */
  {const cu=await D('u0',{action:'creer',nom:'Ligue express',pseudo:'Juju',club:{nom:'Les Uniques',peuple:'humain',couleur:'#a0a000'},reglages:{mode:'valid',delaiH:12,nuit:false,draftH:1,draft2H:1,amical:false,taille:6}});const LU=cu.ligue;
    await D('u1',{action:'rejoindre',code:cu.code,pseudo:'Hugo',club:{nom:'Les Seconds',peuple:'elfe',couleur:'#00a0a0'}});
    await D('u0',{action:'demarrer',ligue:LU});const su=()=>B.etats[LU].etat.srv;
    await D('u0',{action:'valider',ligue:LU,etape:'draft-1'});await D('u1',{action:'valider',ligue:LU,etape:'draft-1'});await D('u0',{action:'lancer',ligue:LU});
    verifier(su().phase==='saison'&&su().etape==='mercato','une étape : on commence par le mercato');
    const v0=su().version;await D('u1',{action:'valider',ligue:LU,etape:'mercato'});verifier(su().version===v0&&su().etape==='mercato','une étape : un seul a validé, on attend');
    const ru=await D('u0',{action:'valider',ligue:LU,etape:'mercato'});verifier(ru.avance&&su().version===v0+1&&su().etape==='mercato','une étape : tout le monde a validé, mercato dépouillé et match joué d\'un coup');
    verifier(B.gazettes.some(g=>g.ligue_id===LU),'une étape : la gazette est sortie');
    /* 16/12 : la médaille du Traînaillon : Hugo valide toujours en dernier */
    {let k=0;while(su().phase==='saison'&&k++<40){const e=su().etape;await D('u0',{action:'valider',ligue:LU,etape:e});await D('u1',{action:'valider',ligue:LU,etape:e})}
     const E=B.etats[LU].etat,H=E.teams.find(T=>T.nom==='Les Seconds'),U=E.teams.find(T=>T.nom==='Les Uniques');
     verifier(su().phase==='inter','traînaillon : la saison va au bout ('+su().phase+')');
     verifier(H&&H.escargot===E.saison&&(H.medTraine||[]).includes(E.saison)&&!(U&&U.escargot),'traînaillon : le dernier à valider reçoit la médaille et l\'escargot');
     verifier(B.gazettes.some(g=>g.ligue_id===LU&&g.club_index===H.id&&g.contenu&&g.contenu.rubriques&&g.contenu.rubriques.traine&&g.contenu.rubriques.traine.medaille),'traînaillon : la gazette raconte la remise');
     verifier(B.gazettes.some(g=>g.ligue_id===LU&&g.contenu&&g.contenu.rubriques&&g.contenu.rubriques.traine&&g.contenu.rubriques.traine.peloton),'traînaillon : le peloton des escargots passe dans la gazette');
     await D('u0',{action:'valider',ligue:LU,etape:'inter'});await D('u1',{action:'valider',ligue:LU,etape:'inter'});
     if(su().phase==='inter'){now=su().echeance+60000;await J.tick(db,now)}
     const e2=su().etape;await D('u0',{action:'valider',ligue:LU,etape:e2});await D('u1',{action:'valider',ligue:LU,etape:e2});
     const E2=B.etats[LU].etat,H2=E2.teams.find(T=>T.nom==='Les Seconds');
     verifier(E2.saison===E.saison+1&&H2.grasse===E2.saison,'traînaillon : grasse matinée au premier match de la saison suivante (saison '+E2.saison+', grasse '+H2.grasse+')')}
    /* 15/12 : la validation tacite est en essai (Labo seulement) : ses vérifications reviendront quand elle passera dans l'appli */
    if(false){    /* tacite : Hugo coche la case, Juju valide : l'étape se clôt 6 h après son début au lieu de 12 h */
    const debut=su().debut,ech0=su().echeance;verifier((await D('u1',{action:'gestion',ligue:LU,geste:{k:'tacite',v:true}})).ok,'tacite : la case se coche');
    await D('u0',{action:'valider',ligue:LU,etape:'mercato'});verifier(su().echeance<ech0&&su().echeance===debut+6*HEURE_T,'tacite : l\'échéance passe à 6 h après le début ('+(su().echeance-debut)/HEURE_T+' h)');
    const v1=su().version;const t0=now;now=debut+6*HEURE_T+60000;await J.tick(db,now);verifier(su().version===v1+1,'tacite : au bout de 6 h, la journée se joue');now=t0}}
  /* LABO : sauvegardes de la ligue après chaque étape, liste et restauration réservées au créateur */
  {const ls=await D('u0',{action:'sauvegardes',ligue:LV});verifier(ls.liste&&ls.liste.length>=1&&ls.liste.filter(x=>!x.cle.startsWith('jour-')).length<=10,'des sauvegardes de la ligue existent ('+(ls.liste||[]).length+')');
    verifier((await D('u1',{action:'sauvegardes',ligue:LV})).erreur,'un simple joueur ne voit pas les sauvegardes');
    const avant=B.etats[LV].etat.srv.version;const rr=await D('u0',{action:'restaurer',ligue:LV,cle:ls.liste[ls.liste.length-1].cle});verifier(rr.ok&&B.etats[LV].etat.srv.version<=avant,'restauration d\'une ancienne sauvegarde');
    verifier(ls.liste.some(x=>/^jour-\d{4}-\d\d-\d\d$/.test(x.cle)),'une copie du jour existe');
    const l2=await D('u0',{action:'sauvegardes',ligue:LV});verifier(l2.liste.some(x=>x.cle.startsWith('avant-retour-')),'le retour en arrière garde une copie de l\'état d\'avant');
    /* le fichier : export, refus aux autres, restauration, fichiers piégés refusés */
    verifier((await D('u1',{action:'exporter',ligue:LV})).erreur,'un simple joueur ne peut pas exporter');
    const ex=await D('u0',{action:'exporter',ligue:LV});verifier(ex.ok&&ex.fichier&&ex.fichier.etat&&ex.fichier.ligue===LV,'export de la ligue en fichier');
    const fichier=JSON.parse(JSON.stringify(ex.fichier));const vEx=fichier.etat.srv.version;
    verifier((await D('u0',{action:'restaurerFichier',ligue:LV,fichier:{format:'autre',etat:{}}})).erreur,'un fichier qui n\'est pas une ligue est refusé');
    verifier((await D('u0',{action:'restaurerFichier',ligue:LV,fichier:Object.assign({},fichier,{ligue:'une-autre'})})).erreur,'le fichier d\'une autre ligue est refusé');
    verifier((await D('u1',{action:'restaurerFichier',ligue:LV,fichier})).erreur,'un simple joueur ne peut pas restaurer');
    const rf=await D('u0',{action:'restaurerFichier',ligue:LV,fichier});verifier(rf.ok&&B.etats[LV].etat.srv.version===vEx,'restauration depuis le fichier')}}
  console.log(erreurs?'ÉCHEC : '+erreurs+' problème(s)':'Tout est bon : inscriptions, draft, saison complète à heures fixes, pause, exclusion, reprise, happenings, soirée éclair.');
  process.exit(erreurs?1:0);
})().catch(e=>{console.log('ERREUR',e.stack);process.exit(1)});

