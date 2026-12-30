/* LABO 10/10 (17/12) : la tribune des coachs et le départ anticipé, sans Supabase : node multijoueur/test_tribune.js
   - départ anticipé (heure fixe + « dès que tout le monde a validé », jamais avant le délai minimum) et notification « tout le monde est prêt » ;
   - défi d'honneur (lancer, relever, résultat dans la gazette, compteur des rancunes, notifications) ;
   - réactions à la journée précédente (dans le numéro suivant), refus de commenter son propre match ;
   - notifications sociales (défi, chambrage, courrier qui cite un club), préréglages du commissaire, clubs de l'ordinateur sparring-partners. */
/* 30/12 : la tribune est en pause (Juju) : on vérifie qu'elle est bien fermée, puis on lève l'interrupteur pour garder le code en état */
const C_=require('./construire.js'),J=new Function(C_.source().replace('const TRIBUNE_EN_PAUSE=true','const TRIBUNE_EN_PAUSE=false')+'\nreturn {'+C_.EXPORTS+'};')(),W=J.Webpush;
{const F=C_.charger(),S={multi:true,phase:'saison',jour:3,saison:1,defis:[{etat:'accepte'}],reactions:{},teams:[]};if(F.tribuneApres(S,{commune:{}}).length||S.defis.length){console.log('  ✗ tribune en pause : rien ne doit en sortir');process.exit(1)}}
const{fausseBase}=require('./fausse_base.js');
const H=3600000;let erreurs=0;const verifier=(c,m)=>{if(!c){erreurs++;if(erreurs<=30)console.log('  ✗',m)}};
const envoyes=[];W.envoyer=async(abo,msg)=>{envoyes.push({ep:abo.endpoint,msg});return{ok:true}};
(async()=>{
  const db=fausseBase(),B=db.B;let now=J.instantLocal(2026,12,14,9,0,'Europe/Paris'); /* lundi 14 décembre, 9 h */
  const D=(uid,q)=>J.demande(db,uid,q,now);
  const NOMS=['Juju','Hugo','Léa','Sam','Inès','Tom'];
  const c=await D('u0',{action:'creer',nom:'Tribune',pseudo:'Juju',club:{nom:'Les Gros Bras',peuple:'orque'},reglages:{amical:false,heure:20}});
  for(let i=1;i<NOMS.length;i++)await D('u'+i,{action:'rejoindre',code:c.code,pseudo:NOMS[i],club:{nom:'FC '+NOMS[i],peuple:'humain'}});
  const L=c.ligue,pub=()=>B.ligues[0],priv=()=>B.etats[L].etat;
  verifier(B.ligues[0].reglages.anticipe===true&&B.ligues[0].reglages.iaFairplay===true&&B.ligues[0].reglages.iaDouce===true,'nouvelle ligue : départ anticipé et ordinateur sparring par défaut');
  NOMS.forEach((n,i)=>B.abos=(B.abos||[]).concat([{user_id:'u'+i,endpoint:'https://fcm.googleapis.com/fcm/send/'+n,cles:{p256dh:'x'.repeat(60),auth:'y'.repeat(20)}}]));
  verifier((await D('u0',{action:'demarrer',ligue:L})).ok,'départ');
  await D('u0',{action:'lancer',ligue:L});await D('u0',{action:'lancer',ligue:L});
  verifier(pub().phase==='saison'&&pub().etape==='mercato','saison lancée, mercato ouvert');
  const uid=i=>B.clubs.find(x=>x.club_index===i).user_id;
  /* --- départ anticipé : tout le monde valide le mercato une heure après l'ouverture -> clôture à ouverture + 2 h, pas avant --- */
  const debut=priv().srv.debut,echFixe=priv().srv.echeance;now=debut+H;
  for(let i=0;i<6;i++){const r=await D(uid(i),{action:'valider',ligue:L,etape:'mercato'});verifier(r.ok,'validation '+i+' : '+(r.erreur||''));if(i===5)verifier(r.tous&&!r.avance,'tous prêts : pas encore parti (délai minimum)')}
  verifier(priv().srv.echeance===debut+2*H&&echFixe>debut+2*H,'clôture avancée à l\'ouverture + 2 h');
  verifier(envoyes.filter(e=>e.msg.titre==='Tout le monde est prêt !').length===6,'les 6 amis sont prévenus que ça part');
  now=debut+2*H+60000;let t=await J.tick(db,now);verifier(t[0]&&t[0].fait==='mercato'&&pub().etape==='preparation','mercato clos en avance');
  verifier(priv().srv.echeance===now+2*H&&pub().etat.nbPrets.n===6,'« prêt pour la journée » : la validation passe au match, qui part 2 h après la clôture du mercato');
  /* --- défi d'honneur sur le prochain match --- */
  const S=priv(),M=S.calendrier[S.jour].find(m=>m.includes(0)),adv=M[0]===0?M[1]:M[0];
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'defi',vers:(adv+1)%6===0?1:(adv+1)%6,enjeu:'bonnet'}})).erreur,'on ne défie que son prochain adversaire');
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'defi',vers:adv,enjeu:'gloire'}})).erreur,'enjeu inconnu refusé');
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'defi',vers:adv,enjeu:'bonnet'}})).ok,'défi lancé');
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'defi',vers:adv,enjeu:'eloge'}})).erreur,'un seul défi par match');
  verifier(envoyes.some(e=>/vous défie/.test(e.msg.titre)&&e.ep.endsWith(NOMS[B.clubs.find(x=>x.club_index===adv).user_id.slice(1)])),'l\'ami défié reçoit une notification');
  verifier((await D(uid(adv),{action:'gestion',ligue:L,geste:{k:'defiRep',de:0,oui:true}})).ok,'défi relevé');
  verifier(pub().etat.defis&&pub().etat.defis.some(d=>d.etat==='accepte'),'le défi est public (c\'est fait pour chambrer)');
  /* chambrage et courrier qui cite un club */
  const autre=S.calendrier[S.jour].find(m=>!m.includes(0)),x=autre[0];
  const n0=envoyes.length;await D(uid(x),{action:'gestion',ligue:L,geste:{k:'courrier',txt:'Les Gros Bras ? Des gros bras, pas de cerveau.'}});
  verifier(envoyes.slice(n0).some(e=>/courrier des lecteurs/.test(e.msg.titre)&&e.ep.endsWith('Juju')),'le club cité au courrier est prévenu');
  await D(uid(x),{action:'gestion',ligue:L,geste:{k:'courrier',txt:'Les Gros Bras, encore eux.'}});
  verifier(envoyes.filter(e=>/courrier des lecteurs/.test(e.msg.titre)).length===1,'une seule notification par journée et par sujet');
  /* --- la journée --- */
  now=priv().srv.echeance+60000;t=await J.tick(db,now);verifier(t[0]&&/journee/.test(t[0].fait),'journée jouée');
  const gz=B.gazettes.filter(g=>g.club_index===-1).pop().contenu;
  verifier(gz.tribune&&gz.tribune.some(l=>/Défi d'honneur/.test(l)),'le défi est dans la gazette : '+JSON.stringify(gz.tribune));
  const g0=B.gazettes.filter(g=>g.club_index===0).pop().contenu;verifier(g0.rubriques&&g0.rubriques.tribune&&g0.rubriques.tribune.length,'et dans le numéro de chaque club (page Rubriques)');
  verifier(envoyes.some(e=>/Défi d'honneur/.test(e.msg.titre)),'notification du résultat du défi');
  const d=priv().defis.find(d=>d.de===0);verifier(d.etat==='joue'&&priv().rancunes,'défi joué, compteur des rancunes ouvert');
  /* --- réactions à la journée qu'on vient de lire --- */
  const dj=pub().etat.dernJ;verifier(dj&&dj.matchs.length===3,'la journée jouée est commentable');
  const mien=dj.matchs.findIndex(m=>m.dom===0||m.ext===0),pasMien=dj.matchs.findIndex(m=>m.dom!==0&&m.ext!==0);
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'reagir',m:mien,r:'rire'}})).erreur,'on ne commente pas son propre match');
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'reagir',m:pasMien,r:'banane'}})).erreur,'réaction inconnue refusée');
  verifier((await D('u0',{action:'gestion',ligue:L,geste:{k:'reagir',m:pasMien,r:'clown'}})).ok,'réaction 🤡');
  const cible=dj.matchs[pasMien];const autreAmi=[0,1,2,3,4,5].find(i=>i!==0&&i!==cible.dom&&i!==cible.ext);
  await D(uid(autreAmi),{action:'gestion',ligue:L,geste:{k:'reagir',m:pasMien,r:'clown'}});
  verifier(envoyes.filter(e=>/La tribune réagit/.test(e.msg.titre)).length===2,'les deux clubs du match commenté sont prévenus, une seule fois');
  /* tout le monde valide la préparation suivante tout de suite après l'ouverture du mercato : la journée part à ouverture + 2 h */
  for(let k=0;k<2;k++){const deb=priv().srv.debut;now=deb+10*60000;for(let i=0;i<6;i++)await D(uid(i),{action:'valider',ligue:L,etape:pub().etape});now=deb+2*H+60000;await J.tick(db,now)}
  const gz2=B.gazettes.filter(g=>g.club_index===-1).pop().contenu;
  verifier(gz2.tribune&&gz2.tribune.some(l=>/🤡 ×2/.test(l)),'les réactions paraissent dans le numéro suivant : '+JSON.stringify(gz2.tribune));
  verifier(pub().version===2,'deux journées jouées en un peu plus de 6 h au lieu de 4 jours');
  /* --- préréglages --- */
  verifier((await D('u1',{action:'reglages',ligue:L,preset:'n_importe'})).erreur,'préréglage inconnu refusé');
  verifier((await D('u0',{action:'reglages',ligue:L,preset:'soiree'})).ok&&priv().reglages.mode==='valid'&&priv().reglages.delaiH===1,'préréglage « soirée »');
  verifier((await D('u0',{action:'reglages',ligue:L,preset:'tranquille'})).ok&&priv().reglages.mode==='fixe'&&priv().reglages.jours.join()==='2,5'&&priv().reglages.anticipe,'préréglage « tranquille »');
  verifier(!JSON.stringify(pub().etat).includes('"srv"'),'rien du serveur dans l\'état public');
  console.log(erreurs?'ÉCHEC : '+erreurs+' problème(s)':'Tout est bon : départ anticipé, défis d\'honneur, réactions, notifications sociales, préréglages.');
  process.exit(erreurs?1:0);
})().catch(e=>{console.log('ERREUR',e);process.exit(1)});
