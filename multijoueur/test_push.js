/* Test des notifications sur téléphone, sans Supabase ni vrai téléphone : node multijoueur/test_push.js
   - le chiffrement : un faux téléphone (ses propres clés) déchiffre chaque message reçu, selon la norme (RFC 8291) ;
   - la signature du serveur (RFC 8292) est vérifiée avec sa clé publique ;
   - une ligue entière tourne avec de faux amis abonnés : on regarde qui reçoit quoi, et quand. */
const J=require('./construire.js').charger(),W=J.Webpush;
const{fausseBase}=require('./fausse_base.js');
const sub=crypto.subtle,H=3600000;
let erreurs=0;const verifier=(c,m)=>{if(!c){erreurs++;if(erreurs<=30)console.log('  ✗',m)}};

/* un faux téléphone : il s'abonne et déchiffre ce qu'il reçoit */
async function telephone(nom){
  const kp=await sub.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const pub=new Uint8Array(await sub.exportKey('raw',kp.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
  return{nom,kp,endpoint:'https://fcm.googleapis.com/fcm/send/'+nom+'-'+Math.random().toString(36).slice(2),keys:{p256dh:W.b64u(pub),auth:W.b64u(auth)},recus:[],
    async dechiffrer(corps){const sel=corps.slice(0,16),idlen=corps[20],asPub=corps.slice(21,21+idlen),ct=corps.slice(21+idlen);
      const asKey=await sub.importKey('raw',asPub,{name:'ECDH',namedCurve:'P-256'},false,[]);
      const ecdh=new Uint8Array(await sub.deriveBits({name:'ECDH',public:asKey},kp.privateKey,256));
      const enc=new TextEncoder();
      const ikm=await W.hkdf(auth,ecdh,W.concat(enc.encode('WebPush: info\0'),pub,asPub),32);
      const cek=await W.hkdf(sel,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await W.hkdf(sel,ikm,enc.encode('Content-Encoding: nonce\0'),12);
      const k=await sub.importKey('raw',cek,'AES-GCM',false,['decrypt']);
      const clair=new Uint8Array(await sub.decrypt({name:'AES-GCM',iv:nonce},k,ct));
      let fin=clair.length-1;while(fin>0&&clair[fin]===0)fin--;verifier(clair[fin]===2,'bon délimiteur de fin de message');
      return JSON.parse(new TextDecoder().decode(clair.slice(0,fin)))}};
}

(async()=>{
  /* --- 1. chiffrement : vérifié aussi par une bibliothèque indépendante (http_ece), si elle est installée --- */
  const tel=await telephone('essai');
  const corps=await W.chiffrer(JSON.stringify({titre:'Bonjour é ✓'}),tel.keys.p256dh,tel.keys.auth);
  verifier((await tel.dechiffrer(corps)).titre==='Bonjour é ✓','le téléphone déchiffre le message');
  try{const ece=require(process.env.HTTP_ECE||'http_ece');const ecdh=require('crypto').createECDH('prime256v1');
    const jwk=await sub.exportKey('jwk',tel.kp.privateKey);ecdh.setPrivateKey(Buffer.from(jwk.d,'base64url'));
    const clair=ece.decrypt(Buffer.from(corps),{version:'aes128gcm',privateKey:ecdh,authSecret:tel.keys.auth});
    verifier(JSON.parse(clair.toString()).titre==='Bonjour é ✓','http_ece (bibliothèque de référence) déchiffre aussi');console.log('  (vérifié aussi avec http_ece)')}catch(e){if(!/Cannot find module/.test(e.message))verifier(false,'http_ece : '+e.message)}

  /* --- 2. signature du serveur --- */
  const cles=await W.genererCles();
  const jwt=await W.jetonVapid('https://fcm.googleapis.com/fcm/send/abc',cles,'https://exemple.fr/');
  const[t,cc,s]=jwt.split('.');const pk=await sub.importKey('raw',W.deb64u(cles.publique),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  verifier(await sub.verify({name:'ECDSA',hash:'SHA-256'},pk,W.deb64u(s),new TextEncoder().encode(t+'.'+cc)),'signature valide');
  const pl=JSON.parse(Buffer.from(cc,'base64url'));verifier(pl.aud==='https://fcm.googleapis.com'&&pl.exp>Date.now()/1000&&pl.sub,'jeton : destinataire, expiration, contact');
  verifier(W.deb64u(cles.publique).length===65,'clé publique au bon format');

  /* --- 3. une ligue entière, avec de faux téléphones --- */
  const tels={};let perime=null;
  globalThis.fetch=async(url,o)=>{const T=Object.values(tels).find(x=>x.endpoint===url);
    verifier(o.method==='POST'&&o.headers['Content-Encoding']==='aes128gcm'&&/^vapid t=.+, k=.+/.test(o.headers.Authorization),'en-têtes de l\'envoi');
    if(url===perime)return{status:410};if(!T)return{status:404};
    T.recus.push(await T.dechiffrer(new Uint8Array(o.body)));return{status:201}};
  const db=fausseBase(),B=db.B;let now=Date.UTC(2026,11,7,7);const D=(u,q)=>J.demande(db,u,q,now);
  const cle=await D('u0',{action:'push-cle'});verifier(cle.cle&&B.config.vapid.jwk.d,'le serveur fabrique ses clés et les range');
  verifier((await D('u1',{action:'push-cle'})).cle===cle.cle,'toujours la même clé');
  const c=await D('u0',{action:'creer',nom:'Ligue',pseudo:'Juju',club:{nom:'Les Gros Bras',peuple:'orque'},reglages:{amical:false}});
  for(let i=1;i<6;i++)await D('u'+i,{action:'rejoindre',code:c.code,pseudo:'Ami'+i,club:{nom:'FC '+i}});
  for(let i=0;i<6;i++){tels['u'+i]=await telephone('u'+i);
    const r=await D('u'+i,{action:'push-abonner',abo:{endpoint:tels['u'+i].endpoint,keys:tels['u'+i].keys},types:i===2?{gazette:false}:{}});verifier(r.ok,'abonnement '+i+' '+(r.erreur||''))}
  verifier((await D('u1',{action:'push-abonner',abo:{endpoint:'https://pirate.example/x',keys:tels.u1.keys}})).erreur,'adresse hors des services de notification refusée');
  verifier((await D('u1',{action:'push-abonner',abo:{endpoint:tels.u1.endpoint,keys:{p256dh:'x',auth:'y'}}})).erreur,'clés invalides refusées');
  const es=await D('u3',{action:'push-essai'});verifier(es.ok&&tels.u3.recus.length===1&&tels.u3.recus[0].titre==='Barnabus vous salue !'&&tels.u0.recus.length===0,'message d\'essai au seul demandeur');
  tels.u3.recus=[];
  await D('u0',{action:'demarrer',ligue:c.ligue});
  const pub=()=>B.ligues[0],priv=()=>B.etats[c.ligue].etat;
  /* rappel 2 h avant la fin de la draft, une seule fois */
  const ech=()=>Date.parse(pub().echeance);
  await J.tick(db,ech()-2*H-15*60000);verifier(tels.u1.recus.length===0,'pas de rappel trop tôt');
  await J.tick(db,ech()-2*H+30000);await J.tick(db,ech()-2*H+90000);
  verifier(tels.u1.recus.length===1&&/^La draft ferme/.test(tels.u1.recus[0].titre),'rappel « la draft ferme » 2 h avant, une seule fois : '+JSON.stringify(tels.u1.recus));
  /* clôture de la draft : chacun apprend ses signatures */
  const S=priv();S.draft.vivier.slice(0,12).forEach((p,k)=>B.encheres.push({ligue_id:c.ligue,club_index:k%6,tour:'draft-1',joueur_id:p.id,montant:10+k}));
  now=ech()+1000;Object.values(tels).forEach(x=>{x.recus=[]});await J.tick(db,now);
  verifier(Object.values(tels).every(x=>x.recus.some(m=>m.titre==='Draft : premier tour dépouillé')),'tous apprennent la fin du 1er tour');
  verifier(Object.values(tels).some(x=>/Signe chez vous|joueurs signent/.test(x.recus[0].corps)),'avec leurs signatures : '+Object.values(tels).map(x=>x.recus[0].corps).join(' | '));
  now=ech()+1000;await J.tick(db,now);verifier(pub().etape==='mercato','saison lancée');
  /* un téléphone désinstallé : l'abonnement est oublié au premier envoi refusé */
  perime=tels.u5.endpoint;
  /* une journée : rappel du match 1 h avant, puis la gazette avec le résultat */
  now=ech()+1000;await J.tick(db,now);verifier(pub().etape==='preparation','mercato clos');
  Object.values(tels).forEach(x=>{x.recus=[]});
  await J.tick(db,ech()-H+20000);
  verifier(tels.u1.recus.length===1&&/^Coup d'envoi/.test(tels.u1.recus[0].titre),'rappel du match 1 h avant : '+JSON.stringify(tels.u1.recus[0]));
  verifier(!(B.abos||[]).some(a=>a.user_id==='u5'),'abonnement périmé oublié');
  now=ech()+1000;Object.values(tels).forEach(x=>{x.recus=[]});await J.tick(db,now);
  const g=tels.u1.recus.find(m=>/^(Victoire|Défaite|Match nul) /.test(m.corps||'')); /* le titre est celui de la gazette du club */
  verifier(g&&/^(Victoire|Défaite|Match nul) \d+-\d+ (contre|chez) /.test(g.corps)&&g.ligue==='Ligue','gazette avec le résultat : '+JSON.stringify(g));
  verifier(!tels.u2.recus.some(m=>/Écho/.test(m.titre)),'qui a coupé la gazette ne la reçoit pas');
  /* 31/12 : une étape qui échoue trois minutes de suite prévient le commissaire, lui seul, une seule fois ; puis tout repart */
  {Object.values(tels).forEach(x=>{x.recus=[]});const lire=db.etat;db.etat=async()=>{throw new Error('panne simulée')};const t0=ech()+1000,lus=[];
   for(let k=0;k<6;k++){await J.tick(db,t0+k*60000);lus.push(tels.u0.recus.length)}db.etat=lire;
   verifier(lus.join()==='0,0,1,1,1,1','alerte de panne à la troisième minute, une fois : '+lus);verifier(/bloquée/.test((tels.u0.recus[0]||{}).titre||''),'texte de l\'alerte');
   verifier(Object.keys(tels).filter(u=>u!=='u0').every(u=>!tels[u].recus.length),'les autres amis ne reçoivent rien');
   const e0=ech();now=ech()+1000;await J.tick(db,now);verifier(ech()!==e0,'la ligue repart dès que la panne est finie')}
  /* soirée éclair : silence */
  const n0=Object.values(tels).reduce((s,x)=>s+x.recus.length,0);
  await D('u0',{action:'reglages',ligue:c.ligue,reglages:{rythmeMin:5}});
  for(let k=0;k<4;k++){now=ech()+1000;await J.tick(db,now)}
  verifier(Object.values(tels).reduce((s,x)=>s+x.recus.length,0)===n0,'aucune notification en soirée éclair');
  /* Barnabus et happening */
  const S2={phase:'saison',horaires:{},teams:[]};
  const msgs=J.messagesEtape(Object.assign(priv(),{}),{quoi:null},{},null,{rythmeMin:0});
  verifier(Array.isArray(msgs),'messages d\'une étape sans rien de neuf');
  const P=priv(),T=P.teams.find(x=>x.humain),gst=J.G(P,T);const av={};av[T.id]={b:0,evt:null};
  gst.barnabus=['Journée 3 : j\'ai repris vos derniers réglages.'];gst.evt={k:'don',titre:'Un mécène frappe à la porte'};
  const m2=J.messagesEtape(P,{quoi:null},av,null,{rythmeMin:0});
  verifier(m2.some(x=>x.type==='barnabus'&&x.club===T.id&&/derniers réglages/.test(x.corps))&&m2.some(x=>x.type==='happening'&&x.titre==='Un mécène frappe à la porte'),'Barnabus et happening signalés');
  verifier((await D('u1',{action:'push-desabonner',endpoint:tels.u1.endpoint})).ok&&!(B.abos||[]).some(a=>a.user_id==='u1'),'désabonnement');
  console.log(erreurs?'ÉCHEC : '+erreurs+' problème(s)':'Tout est bon : chiffrement, signature, abonnements, rappels (draft, match), signatures, gazette, Barnabus, happenings, soirée éclair silencieuse.');
  process.exit(erreurs?1:0);
})().catch(e=>{console.log('ERREUR',e.stack);process.exit(1)});
