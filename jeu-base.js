'use strict';
/* ================= WOOD BOWL · INTERFACE ================= */
const CLE='woodbowl-v3',ANCIENNE='brutball-v2';
let HERITAGE=null,S=null,vue='vestiaire',numero=-1,fiche=null,clubVu=null,offre=null,confirmation=null,message=null,accueil={nom:'',race:'humain'},tombe=false,finJournee=0;
const $app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- Sauvegardes : plusieurs équipes, chacune dans son emplacement ---------- */
/* LABO : sauvegardes compressées (environ 6 fois plus petites) ; les anciennes, en clair, se lisent toujours */
function lsLire(k){const t=localStorage.getItem(k);if(t&&t.startsWith('LZ1')&&window.LZString){const d=LZString.decompressFromUTF16(t.slice(3));return d==null?null:d}return t}
function lsEcrire(k,t){if(window.LZString&&t&&t.length>2000){const z=LZString.compressToUTF16(t);if(z&&LZString.decompressFromUTF16(z)===t){localStorage.setItem(k,'LZ1'+z);return}}localStorage.setItem(k,t)}
const INDEX='woodbowl-parties',PFX='woodbowl-p-',DERN='woodbowl-derniere';
let partieId=null,ecran='titre',importErreur='';
function lireIndex(){try{const L=JSON.parse(localStorage.getItem(INDEX)||'null');return Array.isArray(L)?L:null}catch(e){return null}}
function ecrireIndex(L){try{localStorage.setItem(INDEX,JSON.stringify(L))}catch(e){}}
const nouvelId=()=>Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
function peupleDe(T){const n={};T.joueurs.forEach(p=>{if(!p.mort)n[p.race]=(n[p.race]||0)+1});return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'humain'}
function resumePartie(id,X){const T=X.teams[0];const vedette=T.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.f+b.v+b.t)-(a.f+a.v+a.t))[0];
  return{id,nom:T.nom,couleur:T.couleur,peuple:peupleDe(T),saison:X.saison,jour:X.jour,coupe:!!(typeof jourCoupe==='function'&&jourCoupe(X)),nbJours:X.calendrier?X.calendrier.length:10,phase:X.phase,fini:!!X.fini,rang:rangDe(X,0),or:T.or,
    titres:X.titres||0,div:X.div||4,coupes:X.coupes||0,tete:vedette?[vedette.race,vedette.tete]:null,maj:Date.now(),
    cartes:T.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.leg?100:0)+b.f+b.v+b.t-(a.leg?100:0)-a.f-a.v-a.t).slice(0,3).map(p=>{let c='';try{c=cadreDe(X,p).cls}catch(e){}return[p.race,p.tete,c,p.nom.split(' ')[0],p.poste]}),
    une:(()=>{const g=(X.gazettes||[])[X.gazettes.length-1];return g&&g.article?{t:g.article.titre,s:g.article.score,j:g.jour,sa:g.saison}:null})()}}
function sauver(){if(S&&!S.enLigue&&S.teams&&attenteDe(S,S.teams[0])){const a=rangerAttente(S,S.teams[0]);if(a)setTimeout(()=>informer('Bienvenue au club',a.nom+' quitte la place en attente : '+(a.sexe==='f'?'elle':'il')+' rejoint l\'équipe.'),50)}
  if(S&&S.enLigue){if(window.LigueSolo)LigueSolo.synchroniser();return}if(!S||!partieId)return;try{separerVisages(S)}catch(e){}/* 28/12 : une tête par joueur */sauverNet(partieId,S)}
/* 02/01/2027 (Juju : « que l'appli lag moins ») : compresser toute la partie à chaque toucher retardait l'écran (≈ 0,3 s sur un téléphone). Désormais la partie est écrite telle quelle,
   juste après l'affichage (sauverTot), et compressée seulement quand on la quitte ou que l'appli passe derrière. lsLire lit les deux formes ; stockage plein : on compresse aussitôt. */
let sauveT=null,sauveBrut=null;
function sauverNet(id,X,serre){clearTimeout(sauveT);sauveT=null;try{const J=JSON.stringify(X);if(serre){lsEcrire(PFX+id,J);sauveBrut=null}else{try{localStorage.setItem(PFX+id,J);sauveBrut=id}catch(e){lsEcrire(PFX+id,J);sauveBrut=null}}copieSecours(id,J);const L=lireIndex()||[];const r=resumePartie(id,X);const i=L.findIndex(x=>x.id===id);if(i>=0)L[i]=r;else L.push(r);ecrireIndex(L);localStorage.setItem(DERN,id)}catch(e){}programmerEnvoi(id)}
function sauverFinir(serre){if(!S||S.enLigue||!partieId)return;if(sauveT||(serre&&sauveBrut===partieId))sauverNet(partieId,S,serre)}
if(typeof addEventListener==='function'){addEventListener('pagehide',()=>sauverFinir(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)sauverFinir(true)})}
/* après un toucher : l'écran d'abord, l'écriture tout de suite après */
function sauverTot(){if(!S||S.enLigue||!partieId){sauver();return}if(S.teams&&attenteDe(S,S.teams[0])){sauver();return}try{separerVisages(S)}catch(e){}
  if(sauveT)return;const X=S,id=partieId;sauveT=setTimeout(()=>{sauveT=null;if(S===X&&partieId===id)sauverNet(id,X)},60)}
function preparerSauvegardes(){ /* l'ancienne partie unique devient le premier emplacement */
  if(lireIndex())return;const L=[];const old=charger();
  if(old){const id=nouvelId();try{lsEcrire(PFX+id,JSON.stringify(old));localStorage.setItem(DERN,id)}catch(e){}courant(old);L.push(resumePartie(id,old))}
  ecrireIndex(L);
}
function ouvrirPartie(id){sauverFinir(true);try{const t=lsLire(PFX+id);if(!t)return false;const o=migrer(JSON.parse(t));if(!o)return false;S=courant(o);partieId=id;vue='vestiaire';numero=-1;fiche=null;clubVu=null;offre=null;pageG=0;prono=false;guide=false;localStorage.setItem(DERN,id);return true}catch(e){return false}}
function quitterPartie(){sauver();sauverFinir(true);S=null;partieId=null;ecran='titre';vue='vestiaire';fiche=null;clubVu=null;offre=null;prono=false;guide=false;tuto=-1}
function supprimerPartie(id){if(NUAGE){aEnvoyer.delete(id);NUAGE.doc('p-'+id).delete().catch(()=>{})}try{localStorage.removeItem(PFX+id);localStorage.removeItem(PFX+id+'~secours');localStorage.removeItem(PFX+id+'~secours-info');if(localStorage.getItem(DERN)===id)localStorage.removeItem(DERN)}catch(e){}ecrireIndex((lireIndex()||[]).filter(x=>x.id!==id))}
async function exporterPartie(id){sauverFinir();try{const t=lsLire(PFX+id);const r=(lireIndex()||[]).find(x=>x.id===id);if(!t||!r)return;
  const nom='WoodBowl - '+r.nom.replace(/[\\/:*?"<>|]/g,'')+' - S'+r.saison+'J'+(r.jour+1)+'.json',data=JSON.stringify({jeu:'Wood Bowl',format:1,partie:JSON.parse(t)});
  let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){}
  if(dl){try{await dl.save({filename:nom,data});return}catch(e){}}
  const blob=new Blob([data],{type:'application/json'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=nom;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}catch(e){}}
/* ---------- Sauvegarde en ligne : le stockage de l'artifact, privé à chaque joueur ---------- */
let NUAGE=null,nuageEtat='local',aEnvoyer=new Set(),envoi=null;
async function brancherNuage(){
  try{if(!window.claude||!window.claude.use)return;const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
    const uid=await user.id();if(!uid)return;const col=db.collection('data/users/'+uid);
    const snap=await Promise.race([col.get(),new Promise((_,ko)=>setTimeout(()=>ko('lent'),10000))]);
    NUAGE=col;nuageEtat='nuage';const L=lireIndex()||[];
    snap.docs.forEach(d=>{const b=d.data();if(!b||!b.resume||typeof b.partie!=='string'||!d.id.startsWith('p-'))return;const id=d.id.slice(2);const loc=L.find(x=>x.id===id);
      if(!loc||(b.resume.maj||0)>(loc.maj||0)){try{lsEcrire(PFX+id,b.partie)}catch(e){}if(loc)Object.assign(loc,b.resume);else L.push(Object.assign({},b.resume,{id}))}});
    ecrireIndex(L);
    const distants=new Set(snap.docs.map(d=>d.id));L.forEach(r=>{const d=snap.docs.find(x=>x.id==='p-'+r.id);if(!distants.has('p-'+r.id)||(d&&(d.data().resume.maj||0)<(r.maj||0)))aEnvoyer.add(r.id)});
    envoyer();if(!S)rendre();
  }catch(e){NUAGE=null;nuageEtat='local'}
}
/* LABO : une copie de secours de chaque club, refaite toutes les trois journées (si la sauvegarde principale s'abîme, on repart de là) */
const secoursFait={};
function copieSecours(id,J){if(!S||S.phase!=='saison'&&S.phase!=='inter')return;const k=(S.saison||1)*100+(S.jour||0);if(k%3!==0&&S.phase==='saison')return;if(secoursFait[id]===k)return;secoursFait[id]=k;const info=JSON.stringify({saison:S.saison,jour:S.jour,phase:S.phase,maj:Date.now()});
  setTimeout(()=>{try{if(!(lireIndex()||[]).some(x=>x.id===id))return;lsEcrire(PFX+id+'~secours',J);localStorage.setItem(PFX+id+'~secours-info',info)}catch(e){}},1500)} /* 02/01/2027 : hors du moment où l'on touche l'écran */
function infoSecours(id){try{return JSON.parse(localStorage.getItem(PFX+id+'~secours-info')||'null')}catch(e){return null}}
function programmerEnvoi(id){if(!NUAGE)return;aEnvoyer.add(id);clearTimeout(envoi);envoi=setTimeout(envoyer,1500)}
let envoiEnCours=false;
async function envoyer(){if(!NUAGE||envoiEnCours)return;envoiEnCours=true;
  try{for(const id of[...aEnvoyer]){aEnvoyer.delete(id);const t=lsLire(PFX+id);const r=(lireIndex()||[]).find(x=>x.id===id);if(!t||!r)continue;
      if(t.length>250000)continue;
      try{await NUAGE.doc('p-'+id).set({resume:r,partie:t})}catch(e){if(e&&e.code==='unavailable'){aEnvoyer.add(id);setTimeout(envoyer,4000)}else if(e&&(e.code==='invalid_argument'||e.code==='revoked'||e.code==='not_granted')){NUAGE=null;nuageEtat='local'}}}}
  finally{envoiEnCours=false}}
function importerFichier(f){const lr=new FileReader();lr.onload=()=>{try{let o=JSON.parse(lr.result);if(o&&o.partie)o=o.partie;o=migrer(o);if(!o||!o.teams)throw 0;
    const id=nouvelId();lsEcrire(PFX+id,JSON.stringify(o));courant(o);const L=lireIndex()||[];L.push(resumePartie(id,o));ecrireIndex(L);programmerEnvoi(id);importErreur='';S=null;informer('Équipe importée',esc(o.teams[0].nom)+' a rejoint vos sauvegardes.','fanfare')}
  catch(e){importErreur='Ce fichier n\'est pas une sauvegarde de Wood Bowl.';Son.jouer('refus')}rendre()};lr.readAsText(f)}
function charger(){
  try{let t=localStorage.getItem(CLE);if(t)return migrer(JSON.parse(t));t=localStorage.getItem(ANCIENNE);if(t){const o=migrer(JSON.parse(t));if(o)localStorage.setItem(CLE,JSON.stringify(o));return o}}catch(e){}
  return null;
}
const teteOk=(race,t)=>typeof t==='string'?t:race+((race==='elfe'&&t===6)?2:(t||0));
try{if(window.self!==window.top)document.documentElement.classList.add('dans-cadre')}catch(e){document.documentElement.classList.add('dans-cadre')}
const IMG_PEUPLE={halfelin:'halfelin_m1',chaos:'chaos/demon_m1',rat:'rat/m1'}; /* LABO : visage du peuple dans « Nouveau club » quand il n'y a pas d'image race0 */
const img=(race,tete)=>{const t=teteOk(race,tete);return window.AGE_IMG?window.AGE_IMG(t):'img/'+t+'.jpg'}; /* AGE_IMG : la copie du Labo (512 fichiers au plus) range les portraits des trois âges dans quatre paquets */
const tableau=img; /* 28/12 : le Mur des légendes montre le portrait actuel (les anciens « portraits peints », img/tableau, montraient l'ancienne tête ou rien) */
const moiT=()=>S.teams[0];
const fr=x=>String(x).replace('.',',');

/* ---------- Dessins ---------- */
const LOGOS=[['encre','L\'encre (nouveau)'],['enseigne','L\'enseigne'],['patine','Nuit patinée'],['nuit','Nuit de match'],['affiche','Vieille affiche'],['cuir','Cuir et clous'],['1','Le nain casqué']];
function logoActuel(){let v=null;try{if(!localStorage.getItem('woodbowl-logo-v4')){localStorage.setItem('woodbowl-logo','encre');localStorage.setItem('woodbowl-logo-v4','1')}v=localStorage.getItem('woodbowl-logo')}catch(e){}return LOGOS.some(l=>l[0]===v)?v:'encre'}
const srcLogo=k=>k==='1'?'img/logo1.webp':'img/logo_'+k+'.webp';
function logo(cls){return cls==='grand'?'<img class="logo-img grand" alt="Wood Bowl" src="'+srcLogo(logoActuel())+'">':'<img class="logo-img" alt="Wood Bowl" src="img/titre.png">'}
const ICO={crane:'<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M12 1.8C6.9 1.8 3 5.4 3 10.1v.6h18v-.6c0-4.7-3.9-8.3-9-8.3zM11.1 2.9h1.8v6.6h-1.8z"/><path stroke="none" fill="currentColor" fill-rule="evenodd" d="M5.3 11.6h13.4c0 2.6-.6 4.3-1.9 5.3v3.3c0 .6-.4 1-1 1H8.2c-.6 0-1-.4-1-1v-3.3C5.9 15.9 5.3 14.2 5.3 11.6zM6.9 12.7a2.1 2.1 0 1 0 4.2 0zM12.9 12.7a2.1 2.1 0 1 0 4.2 0zM12 14.9l-1.1 1.9h2.2zM9.6 18.6h1v2h-1zM11.5 18.6h1v2h-1zM13.4 18.6h1v2h-1z"/><path stroke-width="1.3" d="M3.6 10.6v4.6c0 1.3 1 2.3 2.3 2.3h12.2c1.3 0 2.3-1 2.3-2.3v-4.6"/>',ampoule:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2V16h5v-.1c0-.8.3-1.5 1-2A6 6 0 0 0 12 3z"/>',
  vestiaire:'<path d="M3 15a9 9 0 0 1 18 0v2H3z"/><path d="M12 15h9M15 15v4h6"/>',
  /* 19/12 (navigation en 5 onglets) : un ballon pour le Match, deux joueurs pour l'Effectif */
  match:'<ellipse cx="12" cy="12" rx="9.5" ry="6" transform="rotate(-35 12 12)"/><path d="M9 15l6-6M10.2 11.4l2.4 2.4M11.6 10l2.4 2.4"/>',
  effectif:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c3 .1 5.5 2 5.5 5.3"/>',
  gazette:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  ligue:'<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
  marche:'<path d="M8 7l1-3h6l1 3"/><path d="M5 9h14l-1 11H6z"/><path d="M10 13h4"/>',
  legendes:'<rect x="4" y="3" width="16" height="18" rx="1"/><rect x="7" y="6" width="10" height="9"/><path d="M9 18h6M12 8.5a1.6 1.6 0 1 0 0 .1M9.5 14c.5-1.6 4.5-1.6 5 0"/>',
  club:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 7v10M8 11h8"/>',
  musique:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  sons:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[k]+'</svg>';

/* ---------- Aide contextuelle ---------- */
const listeP=a=>a.length?a.map(r=>RACES[r].pl.toLowerCase()).join(' et '):'personne';
function ficheRace(r){const R0=RACES[r];return R0.pl+'. Atout : '+R0.atout+' Faiblesse : '+R0.faible+(R0.pouvoir?' '+R0.pouvoir:'')+' Spécialité : '+SPECIALITES[r].nom+', '+SPECIALITES[r].desc.charAt(0).toLowerCase()+SPECIALITES[r].desc.slice(1)+' Alliés : '+listeP(R0.allies)+'. Rivaux : '+listeP(R0.rivaux)+'.'}
const aide=t=>' data-aide="'+esc(t)+'" tabindex="0"';
const NOM_STAT={f:'Force',v:'Vitesse',t:'Adresse',sp:'Spécialité',repos:'Repos'};const RANG_NOM=['','principale','secondaire','moins importante','qui ne sert pas à ce poste'];const RANG_MARQ=['','▲▲','▲','',''];
const AIDE={
  poste:"Valeur au poste : ce que le joueur apporte vraiment à son poste. Elle mélange ses notes selon leur importance pour ce poste : ▲▲ la note principale, ▲ la secondaire, et les notes grisées comptent peu ou pas du tout. Un coureur à 99 en vitesse a une excellente valeur même avec peu de force.",
  FOR:'Force : cogner, encaisser les coups et protéger le porteur. Essentielle pour un cogneur et un pilier.',
  VIT:'Vitesse : percer la défense, filer au but, rattraper les fuyards. Essentielle pour un coureur.',
  ADR:'Adresse : passes, réceptions et lancers. Essentielle pour un passeur, utile à un coureur.',
  Forme:"Forme : l'énergie du joueur. Elle baisse à chaque match et à l'entraînement, remonte au repos. Sous 40, il joue nettement moins bien et se blesse plus.",
  plafond:"La barre claire derrière la note est le plafond du joueur : il ne pourra pas monter au-delà, et plus il s'en approche, plus ses progrès ralentissent. Tout en haut (85 et plus), chaque point se gagne plus lentement, et aucune note ne dépasse 95.",
  potentiel:"Potentiel : la marge de progression qui lui reste avant ses plafonds. 5 étoiles = beaucoup à gagner à l'entraînement.",
  repos:"Repos : pas de progrès, mais la forme remonte nettement. Idéal pour un joueur fatigué (forme sous 60) ou avant un gros match.",
  sp:'Entraînement de la spécialité de peuple (voir la jauge SPÉ). Fatigue comme les autres entraînements.',
  f:"Musculation : la force progresse, mais le joueur se fatigue.",v:"Sprints : la vitesse progresse, mais le joueur se fatigue.",t:"Ateliers ballon : l'adresse progresse, mais le joueur se fatigue.",
  titulaire:"Touchez pour faire passer le joueur de titulaire à remplaçant. Six titulaires commencent le match, chacun à son poste ; le banc entre, dans l'ordre, quand quelqu'un sort blessé ou expulsé. Si un titulaire manque au coup d'envoi, on prend un remplaçant du même poste, et jamais un rival de vos titulaires (elfe et elfe noir, nain et orque, nain et gobelin) quand on peut l'éviter.",
};
/* LABO : lexique des mots du jeu (Guide du solo et Guide de la ligue) */
const LEXIQUE=[
  ['FOR, VIT, ADR',"Les trois notes d'un joueur : force (cogner, encaisser), vitesse (percer, marquer), adresse (passes, réceptions)."],
  ['SPÉ','La spécialité de son peuple (esquive elfe, coups tordus gobelins…). Elle se travaille à l\'entraînement.'],
  ['Valeur au poste','La note qui résume ce que le joueur apporte à son poste. C\'est elle qui fixe la couleur du cadre du portrait.'],
  ['Forme','L\'énergie du joueur, de 0 à 100. Elle baisse en jouant et en s\'entraînant, remonte au repos. Sous 55 : repos.'],
  ['Potentiel','Les étoiles : la marge de progression qui lui reste. Un jeune à 5 étoiles peut devenir très bon.'],
  ['Titulaires','Les 6 joueurs qui commencent le match. Les autres attendent sur le banc et entrent en cas de blessure ou d\'expulsion.'],
  ['Postes',"Cogneur (défend et fait mal), coureur (marque), passeur (fait jouer les autres), pilier (garde le ballon, protège toute l'équipe, la fatigue moins)"+(TROISQ_EN_PAUSE?"":", trois-quarts (bouche-trou de luxe : il prend la place qui manque, mais ne compte pour aucune combinaison de postes)")+". Repère : 3 cogneurs, 2 coureurs, 1 passeur."],
  ['Consigne','Trois identités, aucune ne bat une autre : prudente (moins de coups reçus et donnés, la défense se resserre, l\'attaque est timide, des joueurs plus frais), normale (l\'équilibre, avec un peu plus de maîtrise du ballon), brutale (des coups, des blessés en face, des cartons, la rage quand on est mené, une défense découverte, plus de fatigue). Prudente pour garder une avance ou ménager ses vedettes ; brutale contre des joueurs frêles (elfes, gobelins) ou en outsider ; normale contre les durs à cuire (nains, orques) ou quand rien ne s\'impose.'],
  ['Tactique avancée','Le plan de jeu (chaque plan en bat un autre), le marquage d\'un adversaire, l\'arbitre et les ordres aux cogneurs. Facultatif : « Équilibré » et rien d\'autre, ça marche très bien.'],
  ['Consigne, plan, ordres','Les trois niveaux de réglage du match. La consigne dit à quel point on cogne (prudent, normal, brutal). Le plan de jeu dit comment on joue (une tactique classique ou votre signature). Les missions visent des joueurs précis : viser, assassiner, marquer ou protéger, une seule par joueur. Si la cible n\'est pas (ou plus) sur le terrain, la mission passe à leur meilleur joueur du même poste.'],
  ['Signature','Un plan de jeu spécial (16 en tout), jouable dès que vos titulaires le permettent : il apparaît alors sur le plan de jeu de l\'onglet Match, avec ce qu\'il demande. La première fois qu\'on le joue en match officiel, il entre dans l\'album des signatures. Il change une règle du match et gagne un pouvoir à chaque palier de maîtrise.'],
  ['Maîtrise','Un plan progresse à force d\'être joué : Brouillon, Rodée, Maîtrisée, Parfaite.'],
  ['Pot-de-vin','Payer l\'arbitre : moins de cartons pour vous, parfois une pénalité entre les poteaux. Petit risque de scandale. Vaut pour le prochain match, coupe comprise.'],
  ['États d\'équipe','Des bonus ou malus selon la composition (même peuple, alliances, rivalités…). Ils s\'affichent sous « Vos chances ».'],
  ['Cadres','La couleur du cadre du portrait dit le niveau au poste, de dizaine en dizaine : bois, fer (50), bronze (60), argent (70), or (80), et le mythril, rarissime, à partir de 90. Doré ouvragé : une légende.'],
  ['Pierres','Au coin du portrait : améthyste = expert de sa spécialité, émeraude = un atout, brume = un mystère encore caché.'],
  ['Notes cachées','Mental, régularité, robustesse, camaraderie : elles comptent dès le début, mais ne se dévoilent qu\'avec le temps.'],
  ['Stratège, staff','Le stratège devine le plan adverse et donne des conseils (★). L\'encadrement coûte un salaire à chaque match.'],
];
/* LABO (13/12) : le lexique au toucher. Les mots de règle soulignés en pointillé s'expliquent d'un toucher, là où on les lit. */
LEXIQUE.push(
  ['Caisse',"L'argent du club pour toute la saison : il paie les salaires à chaque match, les recrues, le staff et le stade. En ligue, la caisse de la draft est la même : ce qui n'est pas dépensé reste au club."],
  ['Réserve de draft',"En ligue, une petite somme mise à part pendant la draft : on ne peut pas la miser, elle reste au club pour payer les premiers salaires."],
  ['Effectif',"14 places au plus : 6 titulaires, un banc de 4 (eux seuls peuvent entrer en jeu) et une réserve de 4 (un rat prend une demi-place, parfois un tiers). Un joueur prêté n'en occupe une que le temps de son unique match."],
  ['Réserve',"4 joueurs au plus. Ils s'entraînent avec tout le monde et touchent leur salaire, mais ne jouent pas le match, n'entrent jamais en remplacement et n'apportent aucun bonus d'équipe. Comme un remplaçant qui ne joue jamais, un joueur trop longtemps en réserve finit par râler."],
  ['Joueur prêté',"Prêté par un autre club pour un seul match, quand il vous reste moins de 7 joueurs valides. Il repart juste après le match."],
  ['Prêt de la ligue',"40 po avancés sans intérêts, une fois par saison. On rembourse 10 po après chaque victoire, rien après un nul ou une défaite."],
  ['Huissiers',"Quand la caisse passe dans le rouge : plus de recrutement payant, d'embauche ni de pot-de-vin. Sous -60 po, ils vendent un joueur."],
  ['Droits télé',"Versés à chaque journée : 5 po pour le haut et le bas du classement (on les regarde), 3 po pour le ventre mou, 4 po pour tous avant la 3e journée."],
  ['Indemnité de renvoi',"Ce qu'on paie pour renvoyer un joueur : la moitié de sa valeur (au plus son prix d'achat s'il vient d'arriver). Gratuit s'il n'a encore joué aucun match."]);
/* LABO (15/12) : le lexique réécrit à partir du jeu actuel, un mot par idée (plan, signature, bonus d'équipe, Ambiance, encadrement) */
const LEXIQUE_ESSAI=[
  ['FOR, VIT, ADR',"Les trois notes d'un joueur : force (cogner, encaisser), vitesse (percer, marquer), adresse (passes, réceptions)."],
  ['SPÉ',"La spécialité de son peuple (esquive elfe, coups tordus gobelins…). Elle se travaille à l'entraînement comme une note."],
  ['Valeur au poste',"La note qui résume ce que le joueur apporte à son poste. Elle fixe la couleur du cadre de son portrait."],
  ['Forme',"L'énergie du joueur, de 0 à 100 : elle baisse en jouant et en s'entraînant, remonte au repos. Sous 55, il joue moins bien et se blesse plus."],
  ['Potentiel',"Les étoiles : la marge de progression qui lui reste. Un jeune à 5 étoiles peut devenir très bon."],
  ['Titulaires',"Les 6 joueurs qui commencent le match. Le banc entre, dans l'ordre choisi, en cas de blessure ou d'expulsion."],
  ['Postes',"Cogneur (défend et fait mal), coureur (marque), passeur (fait jouer les autres), pilier (garde le ballon, protège toute l'équipe, la fatigue moins)"+(TROISQ_EN_PAUSE?"":", trois-quarts (bouche-trou de luxe : il prend la place qui manque, mais ne compte pour aucune combinaison de postes)")+". Repère : 3 cogneurs, 2 coureurs, 1 passeur."],
  ['Effectif',"14 places au plus (6 titulaires, un banc de 4, une réserve de 4 ; un rat prend une demi-place, parfois un tiers), 6 au moins. Un joueur prêté n'occupe une place que le temps de son match."],
  ['Réserve',"4 joueurs au plus : ils s'entraînent et sont payés, mais ne jouent pas, n'entrent jamais en remplacement et n'apportent aucun bonus. Trop longtemps en réserve, ils râlent."],
  ['Entraînement',"Conseillé (chacun suit le conseil du coach, repos sous 55 de forme), tout au repos (une journée), ou au cas par cas. Travailler une note fatigue."],
  ['Consigne',"Trois identités, aucune ne bat l'autre : la prudente protège (moins de blessés, défense serrée, attaque timide), la normale équilibre (un peu plus de ballon), la brutale fait mal (des blessés en face, mais des cartons et de la fatigue). Choisissez-la selon votre équipe et le match, pas pour « contrer » celle d'en face."],
  ['Plan',"La façon de jouer : chacun des cinq grands plans en bat deux et en craint deux. Qui contre prend nettement l'avantage, d'autant plus qu'il maîtrise son plan ; mais un plan bien maîtrisé encaisse mieux les contres. « Équilibré » n'a de lien avec aucun des cinq ; il déjoue seulement le Chaos et la Lecture du jeu."],
  ['Variantes',"Au palier Maîtrisée, une famille de plans ouvre ses variantes (le Verrou pour le Mur, la Curée pour le Pressing…), jouables si vos titulaires les permettent. Jouer une variante fait progresser toute sa famille ; la première fois, elle entre dans l'album."],
  ['Maîtrise',"Un plan progresse à force d'être joué : Brouillon, Rodée (environ 5 matchs), Maîtrisée (environ 7), Parfaite (environ une bonne saison). "+(EVOLUTIONS_EN_PAUSE?"Ce":"Chaque palier ouvre quelque chose ; ce")+" qui est appris ne se perd pas."],
  ...(EVOLUTIONS_EN_PAUSE?[]:[['Évolutions',"Au palier Rodée, une stratégie peut évoluer : trois façons de la jouer, une à choisir (gratuit). Au palier Parfaite, une seconde évolution. En changer coûte un stage tactique."]]),
  ['Famille neutre',"L'Équilibré et ses deux variantes, la Lecture du jeu et le Chaos : à part des cinq grands plans, avec des liens plus légers. Elles s'ouvrent quand l'Équilibré est Maîtrisé."],
  ['Les hommes du plan',"Chaque plan repose sur une qualité de certains joueurs : la force des cogneurs et des piliers pour le Bélier, la vitesse des coureurs pour la Contre-attaque, l'adresse des passeurs pour le Jeu aérien… Meilleurs ils sont dans cette qualité, plus le plan est puissant et mieux il contre. C'est écrit sous le plan ; touchez la ligne pour voir qui."],
  ['Le collectif',"Ce qui vient en jouant, réuni en un seul indicateur : la maîtrise de votre plan et les automatismes (des titulaires qui jouent ensemble depuis longtemps). Touchez-le pour le détail. Il pèse quelques points, jamais plus qu'un effectif plus fort."],
  ['Réglages',"Facultatifs, le bouton à gauche de « Jouer » : ce que votre équipe change à la pause et, en ligue, vos consignes permanentes. Le marquage et les ordres se donnent par les flèches du terrain ; l'arbitre et la prime de match sont sous la consigne."],
  ['Missions',"Une seule par joueur ; en donner une nouvelle remplace l'ancienne. Viser : un cogneur frappe surtout sa cible. Assassiner : un elfe noir garde sa lame pour elle. Marquer : un joueur colle un adversaire et le gêne. Protéger : un cogneur prend les coups à la place d'un coéquipier."],
  ['Marquage',"Un de vos joueurs colle un adversaire, qui perd en efficacité (plus votre stratège est bon, plus c'est serré). Votre marqueur, lui, n'attaque presque plus. Si vous ne choisissez pas, le coach prend un joueur qui n'a pas d'autre mission."],
  ['Pot-de-vin',"Payer l'arbitre (15 po) : moins de cartons pour vous, parfois une pénalité. Petit risque de scandale. Vaut aussi en coupe."],
  ['Bonus d\'équipe',"Des bonus ou malus selon la composition, en trois familles : Peuples (même peuple, alliances, rivalités), Postes (combien de cogneurs, coureurs, passeurs) et Ambiance. Un seul malus compte à la fois, le plus lourd."],
  ['Ambiance',"La famille de bonus qui vient du groupe : camaraderie des titulaires, amitiés et brouilles."],
  ['Capitaine',"Le joueur en tête des titulaires porte le brassard (C). Ancien au club, solide dans sa tête, il tire toute l'équipe ; absent, un vice-capitaine (VC) le remplace, en moins bien. En changer trop souvent agace le vestiaire."],
  ['Cible dans le dos',"Face au premier du classement, quand il a au moins 4 points d'avance sur vous, vos joueurs se subliment : +5 % en attaque et en défense."],
  ['Cadres',"La couleur du cadre du portrait dit le niveau au poste, de dizaine en dizaine : bois, fer (50), bronze (60), argent (70), or (80), et le mythril, rarissime, à partir de 90. Doré ouvragé : une légende."],
  ['Pierres',"Au coin du portrait : améthyste = expert de sa spécialité, émeraude = un atout, brume = un mystère encore caché."],
  ['Notes cachées',"Mental, régularité, robustesse, camaraderie : elles comptent dès le début, mais ne se dévoilent qu'avec le temps."],
  ['Encadrement',"Préparateur-kiné (progrès et soins), chineur (plus de joueurs au marché, notes plus précises) et stratège (lit le plan adverse, conseille). Chacun coûte un salaire à chaque match."],
  ['Caisse',"L'argent du club : il paie les salaires à chaque match, les recrues, l'encadrement et le stade. En ligue, ce qui n'est pas dépensé à la draft reste au club."],
  ['Réserve de draft',"En ligue, une petite somme mise à part pendant la draft : on ne peut pas la miser, elle reste au club pour payer les premiers salaires."],
  ['Ferveur',"L'enthousiasme du public, de 0 à 100 : +3 par victoire, −2 par défaite, plus les gros scores et les drames. Elle remplit la billetterie à domicile."],
  ['Attractivité',"Le prestige du club (stade, ferveur, fidélité des joueurs, jeu de caractère). À 32 puis 60 : un joueur de plus au marché, et plus de candidats pour l'encadrement."],
  ['Droits télé',"Versés à chaque journée : 5 po pour le haut et le bas du classement (on les regarde), 3 po pour le ventre mou, 4 po pour tous avant la 3e journée."],
  ['Stade',"Tribunes, buvette, infirmerie, terrain d'entraînement : des travaux définitifs, sans entretien. C'est là que va l'argent des bonnes saisons."],
  ['Enchères',"En ligue, on mise en secret. À la clôture, le plus offrant gagne le joueur et paie la deuxième offre + 1 po. La mise minimale est le prix plancher du joueur."],
  ['Offres privées',"En ligue, la porte « Le chineur » de Recruter : des joueurs proposés à vous seul, à prix fixe, achetés tout de suite. Plus votre chineur est bon et votre club attractif, plus il y en a."],
  ['Place en attente',"Une place hors de l'effectif, sans salaire : un joueur acheté quand l'effectif est complet y attend, et rejoint l'équipe dès qu'une place se libère."],
  ['Le petit a faim',"À partir de la 3e journée, un club de la seconde moitié du classement voit un joueur de plus au marché (une offre privée de plus en ligue) et paie 10 % de moins."],
  ['Loterie des jeunes',"À l'intersaison, les clubs de la seconde moitié du classement reçoivent trois jeunes gratuits et en prennent un. Plus on a fini bas, meilleurs ils sont."],
  ['Courrier',"Le courrier du vestiaire (✉) : en haut ce qui attend une décision, puis les nouvelles de la semaine en une ligne chacune, le reste replié. Rien n'y empêche de jouer."],
  ['Semaine du Gourdin',"La fin de saison : les 4 premiers jouent les demi-finales puis la finale (médailles d'or, d'argent et de bronze), les 4 derniers la Coupe de la Cuillère."],
  ['Coupe du Gourdin',"À élimination directe. Chaque tour est une journée à part, entre deux journées de championnat : demi-finaliste 20 po en tout, finaliste 60, vainqueur 120 (davantage dans les divisions supérieures)."],
  ['Journée blanche',"Un jour de coupe où vous ne jouez pas. Ni salaires ni recette ; l'entraînement compte pour moitié, les joueurs récupèrent davantage et les blessures avancent d'une semaine. Une suspension, elle, attend le prochain match."],
  ['Prêt de la ligue',"40 po avancés sans intérêts, une fois par saison. On rembourse 10 po après chaque victoire, rien après un nul ou une défaite."],
  ['Joueur prêté',"Prêté par un autre club pour un seul match, quand il vous reste trop peu de joueurs valides. Il repart juste après."],
  ['Huissiers',"Quand la caisse passe dans le rouge : plus de recrutement payant, d'embauche ni de pot-de-vin. Sous −60 po, ils vendent un joueur."],
  ['Indemnité de renvoi',"Ce que vous récupérez en renvoyant un joueur : la moitié de sa valeur (au plus son prix d'achat s'il est arrivé depuis moins de 5 matchs). Rien s'il vient d'arriver."]];
{LEXIQUE.length=0;LEXIQUE_ESSAI.forEach(e=>LEXIQUE.push(e))}
const glo=(mot,txt)=>{const e=LEXIQUE.find(x=>x[0].toLowerCase()===mot.toLowerCase());return e?'<span class="glo"'+aide(e[0]+' : '+e[1])+'>'+(txt||mot)+'</span>':(txt||mot)};
function lexiqueHTML(){return'<ul>'+LEXIQUE.map(([t,d])=>'<li><b>'+t+'</b><span>'+d+'</span></li>').join('')+'</ul>'}
/* LABO : défi entre amis (onglet Club › Défi) */
let defi={code:'',res:null,adv:null,err:'',occupe:false};
const b64u={de:u=>{let s='';u.forEach(x=>{s+=String.fromCharCode(x)});return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  vers:t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t);return Uint8Array.from(s,c=>c.charCodeAt(0))}};
async function flux(octets,Cl,mode){const st=new Blob([octets]).stream().pipeThrough(new Cl(mode));return new Uint8Array(await new Response(st).arrayBuffer())}
async function codeDefi(){const txt=JSON.stringify(equipeDefi(S,moiT())),oct=new TextEncoder().encode(txt);
  if(typeof CompressionStream==='function'){try{return'WB1.'+b64u.de(await flux(oct,CompressionStream,'deflate-raw'))}catch(e){}}
  return'WB0.'+b64u.de(oct)}
async function lireDefi(code){const m=/WB([01])\.([A-Za-z0-9_-]+)/.exec(code.replace(/\s+/g,''));if(!m)throw new Error('Ce code ne ressemble pas à un code de défi Wood Bowl.');
  let oct=b64u.vers(m[2]);if(m[1]==='1'){if(typeof DecompressionStream!=='function')throw new Error('Votre navigateur est trop ancien pour lire ce code.');oct=await flux(oct,DecompressionStream,'deflate-raw')}
  const d=JSON.parse(new TextDecoder().decode(oct));if(!d||!d.eq||!Array.isArray(d.eq.joueurs)||!d.choix)throw new Error('Code incomplet : demandez-le à nouveau.');return d}
function vueDefi(){const moi=moiT();
  let h='<section class="bloc"><h2>Défi entre amis</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Un match <b>pour le plaisir</b> contre l\'équipe d\'un ami : ni points, ni argent, ni blessures, ni fatigue. Envoyez-lui votre code (par message), il vous envoie le sien. Chacun colle le code de l\'autre : vous voyez <b>le même match</b>, et 100 matchs simulés pour comparer. Vos titulaires, votre consigne et votre plan de jeu actuels sont dans le code : changez-les et refaites un code pour essayer autre chose.</p>'
    +'<div class="ligne-boutons"><button class="discret or" data-act="defi-code">'+(defi.code?'Refaire mon code':'Créer mon code d\'équipe')+'</button>'+(defi.code?'<button class="discret" data-act="defi-copier">Copier</button>'+(navigator.share?'<button class="discret" data-act="defi-partager">Envoyer…</button>':''):'')+'</div>'
    +(defi.code?'<textarea class="defi-code" readonly rows="3" onclick="this.select()">'+esc(defi.code)+'</textarea>':'')
    +'<label for="defi-in" style="display:block;margin-top:12px;font-weight:700;font-size:14px">Le code de votre ami</label><textarea id="defi-in" class="defi-code" rows="3" placeholder="Collez ici le code reçu (il commence par WB1.)"></textarea>'
    +'<div class="ligne-boutons"><button class="gros" data-act="defi-jouer"'+(defi.occupe?' disabled':'')+'>Jouer le défi</button></div>'
    +(defi.err?'<p class="alerte-bloc" style="margin-top:8px">'+esc(defi.err)+'</p>':'')+'</div></section>';
  const r=defi.res;if(!r)return h;
  const res=r.res,A=r.A,B=r.B,moiA=r.moiDom,sc=res.score,st=r.stats;const mien=moiA?sc[0]:sc[1],sien=moiA?sc[1]:sc[0];
  h+='<section class="bloc"><h2>'+(mien>sien?'Victoire':mien<sien?'Défaite':'Match nul')+' <small>contre '+esc((moiA?B:A).nom)+'</small></h2><div class="panneau affiche"><div class="duel">'+sc[0]+' – '+sc[1]+'</div><p style="text-align:center;margin:0 0 6px"><b>'+esc(A.nom)+'</b> contre <b>'+esc(B.nom)+'</b></p>'
    +'<p class="note">Sur '+st.N+' matchs simulés (moitié chez l\'un, moitié chez l\'autre) : <b>'+Math.round(st.v*100)+' % de victoires</b>, '+Math.round(st.n*100)+' % de nuls, '+Math.round(st.d*100)+' % de défaites. Score moyen '+st.bp.toFixed(1).replace('.',',')+' – '+st.bc.toFixed(1).replace('.',',')+'.</p>'
    +barreChances({v:st.v,n:st.n,d:st.d})+'</div></section>';
  if(r.art)h+='<section class="bloc"><h2>Le récit</h2><div class="panneau lg-recit">'+r.art.paras.map(p=>'<p'+(p.but?' class="but"':p.bl?' class="bl"':'')+'><b>'+esc(p.m)+'</b> '+esc(p.t)+'</p>').join('')+'</div></section>';
  return h}
async function actionDefi(act){
  if(act==='defi-code'){defi.code=await codeDefi();defi.err='';rendre();return}
  if(act==='defi-copier'){try{await navigator.clipboard.writeText(defi.code);informer('Code copié','Collez-le dans un message à votre ami.')}catch(e){informer('Copie impossible','Touchez le code pour le sélectionner, puis copiez-le.','refus')}return}
  if(act==='defi-partager'){try{await navigator.share({title:'Défi Wood Bowl',text:'Défi Wood Bowl : colle ce code dans Club › Défi.\n'+defi.code})}catch(e){}return}
  if(act==='defi-jouer'){const t=(document.getElementById('defi-in')||{}).value||'';if(!t.trim()){defi.err='Collez d\'abord le code de votre ami.';rendre();return}
    defi.occupe=true;defi.err='';rendre();
    try{const adv=await lireDefi(t);await new Promise(r=>setTimeout(r,30));const moiD=equipeDefi(S,moiT());defi.res=defiEntreAmis(S,moiD,adv);courant(S);Son.jouer('sifflet')}
    catch(e){defi.err=e.message||'Code illisible.';defi.res=null}
    defi.occupe=false;rendre();setTimeout(()=>{const x=document.querySelector('.lg-recit');if(x)x.closest('section').previousElementSibling.scrollIntoView({behavior:'smooth'})},50)}}
/* LABO : stages individuels */
function texteStage(k){const x=STAGES[k];return x.note?'3 chances sur 4 : +2 à +4 en '+ENTR[x.note].nom.toLowerCase()+' et un plafond plus haut. Sinon, +1 et un plafond un peu plus haut.':'Il revient peut-être avec une <b>capacité surprise</b>, choisie parmi celles utiles à son poste (1 chance sur 2). Parfois, une <b>super capacité</b> digne d\'une légende (1 chance sur 10). Sinon, le maître le fait travailler dur : +3 à +5 dans sa note principale, et un plafond plus haut.'}
function blocStage(p,moi){if(p.temp||p.pret||modeSimple())return'';
  const fait=p.stageS===S.saison,ks=stagesPossibles(S,moi,p),bon=bonStage(S,moi)>0; /* 24/12 : avec un bon, le stage est gratuit */
  const bt=k=>{const x=STAGES[k],e=stageRefus(S,moi,p,k);return'<button class="discret'+(x.talent?' or':'')+'" data-act="stage-go" data-v="'+k+'"'+(e?' disabled title="'+esc(e)+'"':'')+'>'+x.nom.replace('Stage ','')+' · '+(bon?'gratuit':x.cout+' po')+'</button>'};
  return'<details class="avance stage"><summary>Envoyer en stage <small>'+(fait?'déjà parti cette saison':bon?'🎁 un bon de stage à utiliser : gratuit':'payant, un par saison')+'</small></summary>'+(bon&&!fait?'<p class="note bon-stage">🎁 <b>Bon de stage</b> : le stage que vous choisissez ici ne coûte rien, même un stage de talent. Le bon sert une fois.</p>':'')
    +'<p class="note" style="margin:4px 0 8px">Un stage coûte cher et le joueur manque des matchs (1 pour un stage de note, 2 pour un stage de talent), mais il peut progresser d\'un coup. <b>Notes</b> (30 po) : souvent un gros progrès. <b>Talent</b> (60 po) : une capacité surprise, adaptée à son poste, pour toujours… et parfois une super capacité.</p>'
    +'<div class="actions">'+ks.filter(k=>STAGES[k].note).map(bt).join('')+ks.filter(k=>STAGES[k].talent).map(bt).join('')+'</div>'
    +((p.don||p.pvStage)&&!ks.includes('talent')?'<p class="note">Plus rien à apprendre en stage de talent.</p>':'')+'</details>'}
/* LABO (17/12) : la reconversion (changer de poste, une fois par carrière, définitif) */
function texteReconv(p,v){const il=p.sexe==='f'?'elle':'il',Il=p.sexe==='f'?'Elle':'Il';
  return'C\'est <b>définitif</b>, et une seule fois par carrière. Stage de reconversion : <b>'+coutReconv(p)+' po</b>. '+Il+' manque le prochain match, puis joue '+RECONV.matchs+' matchs à apprendre son nouveau poste (−15 %, puis de moins en moins). Au poste de '+esc(v.toLowerCase())+', '+il+' vaudrait <b>'+notePoste(p,null,v)+'</b> (contre '+notePoste(p)+' aujourd\'hui).'+(v==='Trois-quarts'?'<br>'+POSTES[v].role:'')}
/* 21/12 (décision de Juju) : LE CAPITAINE. Le brassard « C » (capitaine choisi) ou « VC » (vice-capitaine : le capitaine n'est pas sur la feuille de match) */
function brasAffiche(T){T=T||(S&&moiT());if(!T||typeof assurerBrassard!=='function')return{c:null,v:null};assurerBrassard(T);const b=brassardDe(T,onzeDe(T).tit);return{c:T.brassard,v:b&&b.vice?b.p.id:null}}
const badgeBras=(p,B)=>!B||!nvxOuvert('capitaine')?'':p.id===B.c?'<span class="brassard" title="Capitaine : porte le brassard" aria-label="capitaine">C</span>':p.id===B.v?'<span class="brassard vc" title="Vice-capitaine : le capitaine n\'est pas sur la feuille de match" aria-label="vice-capitaine">VC</span>':'';
/* nommer le capitaine depuis l'écran (glisser en tête, ou « Donner le brassard ») : message, et la personnalité découverte la première fois */
function brasNommer(T,id){if(T.brassard===id&&T.brasChoisi)return false;const avant=T.brassard,trop=avant!=null&&T.brasPrec!=null&&id!==T.brasPrec&&(T.brasJ||0)<BRAS_K.changeMin;const r=nommerCapitaine(T,id);if(!r)return false;
  const p=r.p,pr=esc(p.nom.split(' ')[0]),pe=capPerso(p);
  compoMsg='<b>'+pr+'</b> porte le brassard. '+(r.nouveau?'Personnalité découverte : <b>'+BRAS_NOM[pe]+'</b> ('+BRAS_DESC[pe]+').':BRAS_NOM[pe]+' : '+BRAS_DESC[pe]+'.')+(trop?' <i>Attention : changer de capitaine moins de '+BRAS_K.changeMin+' matchs après le précédent agace le vestiaire.</i>':'');
  if(S)S.coachAuto=false;return true}
function blocCapitaine(p,moi){if(!nvxOuvert('capitaine')||!moi||!moi.joueurs.includes(p)||p.temp||p.mort||typeof leadership!=='function')return'';const tit=onzeDe(moi).tit,est=moi.brassard===p.id,L=leadership(moi,p,tit.includes(p)?tit:tit.concat([p]));
  const pe=persoConnue(moi,p)?capPerso(p):null,f=p.sexe==='f';
  return'<div class="fe-cap"><p class="note">'+(est?'<span class="brassard">C</span> <b>Capitaine</b> du club'+(p.capM?' ('+pl(p.capM,'match')+' avec le brassard)':'')+'. ':'')+'Leadership : <b>'+BRAS_NIV[nivLeader(L)]+'</b> '+qm('Ce qui fait un capitaine : l\'ancienneté au club (le plus important : un capitaine arrivé hier vaut peu), le mental, la camaraderie, les automatismes avec les autres titulaires et l\'âge.')+' · '+pl(ancClub(p),'match')+' au club.'
    +(pe?' Personnalité : <b>'+BRAS_NOM[pe]+'</b> ('+BRAS_DESC[pe]+').':' Sa personnalité de capitaine se découvre quand on '+(f?'la':'le')+' nomme.')+'</p>'
    +(est?'':'<div class="actions"><button class="discret" data-act="brassard" data-id="'+p.id+'">Donner le brassard</button></div>')+'</div>'}
/* 21/12 (E) : ce que le joueur connaît des plans (seulement pour son propre club, sans chiffre) */
function blocConnait(p,moi){if(typeof pmConnus!=='function'||!moi||!moi.joueurs.includes(p))return'';const L=pmConnus(p);if(!L.length)return'';
  return'<p class="note">Connaît bien : '+L.slice(0,3).map(k=>esc(TACTIQUES[k].nom)).join(', ')+'.</p>'}
function blocReconv(p,moi){if(p.temp||p.pret||p.mercenaire)return'';const f=p.sexe==='f';
  if(p.reconverti)return'<p class="note">Reconverti'+(f?'e':'')+' : ex-'+esc(String(p.reconverti.de).toLowerCase())+' (saison '+p.reconverti.saison+')'+(p.apprend>0?' · apprend encore son poste : '+pl(p.apprend,'match')+' à −'+Math.round(RECONV.malus*p.apprend/RECONV.matchs*100)+' %':'')+'.</p>';
  const L=postesReconv(p);if(!L.length||p.leg||p.mythe||p.krom)return'';const e=reconvRefus(S,moi,p);
  return'<details class="avance reconv"><summary>Reconversion <small>changer de poste, une fois par carrière</small></summary>'
    +'<p class="note" style="margin:4px 0 8px">Définitif. Stage de reconversion : <b>'+coutReconv(p)+' po</b>, un match d\'absence, puis '+RECONV.matchs+' matchs à apprendre le poste (−15 %, de moins en moins). Sa valeur au nouveau poste se calcule avec ses notes actuelles :</p>'
    +'<div class="actions">'+L.map(po=>'<button class="discret" data-act="reconv-go" data-v="'+po+'"'+(e?' disabled title="'+esc(e)+'"':'')+(po==='Trois-quarts'?' title="'+esc(POSTES[po].role)+'"':'')+'>'+po+' · '+notePoste(p,null,po)+'</button>').join('')+'</div>'
    +(e?'<p class="note">'+esc(e)+'</p>':'')+'</details>'}
/* LABO : un pouvoir secret ne se dévoile qu'à son propriétaire */
/* 18/12 (MAJ inter saison 1-2) : un pouvoir SECRET (La Jambe, tout pouvoir secret d'ami) reste « ??? » partout (marché, enchères, vivier de draft, échanges,
   fiche d'un autre club, album, gazette), sauf pour le club qui possède le joueur. */
const PV_SECRET={nom:'???',desc:'Un pouvoir secret. Il a toujours un plan.'};
function pvCache(pv,p){const P=typeof POUVOIRS!=='undefined'&&POUVOIRS[pv];if(!P||!P.secret)return false;
  try{const T=typeof S!=='undefined'&&S&&S.teams&&moiT();return!(T&&p&&T.joueurs.some(x=>(p.id!==undefined&&x.id===p.id)||(p.leg&&x.leg===p.leg)))}catch(e){return true}}
function pvVu(pv,p){const P=POUVOIRS[pv]||{nom:'?',desc:''};return pvCache(pv,p)?PV_SECRET:P}
function aidePuce(k,p){
  if(k==='conge'){const il=p.sexe==='f'?'elle':'il';return p.enStage?'En stage : '+il+' manque encore '+pl(p.conge,'match')+', puis '+il+' revient avec ses progrès.':'Absent'+(p.sexe==='f'?'e':'')+' : '+il+' manque encore '+pl(p.conge,'match')+'.'}
  if(k==='blesse')return(p.sexe==='f'?'Blessée : elle':'Blessé : il')+' manquera encore '+pl(p.blesse,'match')+' (le chiffre baisse de 1 à chaque journée). '+(p.sexe==='f'?'Elle':'Il')+' ne joue pas et ne s\'entraîne pas. Un guérisseur (10 po, dans sa fiche) peut '+(p.sexe==='f'?'la':'le')+' faire revenir un match plus tôt, une fois entre deux matchs.';
  if(k==='susp')return(p.sexe==='f'?'Suspendue : elle':'Suspendu : il')+' purge un match de suspension (carton rouge, ou 3 jaunes accumulés). Il revient au match suivant.';
  if(k==='jaune')return pl(p.sj%3,'carton jaune')+' accumulé'+(p.sj%3>1?'s':'')+' cette saison. Au 3e, '+(p.sexe==='f'?'elle est suspendue':'il est suspendu')+' un match. Le compteur repart à zéro à chaque nouvelle saison.';
  if(k==='legende')return'Élu '+pl(p.etoiles,'fois')+' joueur de la saison. Chaque titre lui a donné +3 dans toutes les notes. Il demande un salaire de vedette.';
  if(k==='max')return'Plafond atteint en '+ENTR[p.gain.max.de].nom.toLowerCase()+' : impossible de progresser plus dans cette note. Son entraînement est passé automatiquement '+(p.gain.max.vers==='repos'?'au repos':'en '+ENTR[p.gain.max.vers].nom.toLowerCase())+'.';
  if(k==='gain')return'Progrès de la dernière semaine d\'entraînement : +'+p.gain.n+' en '+ENTR[p.gain.k].nom.toLowerCase()+(p.gain.tout?', et +1 dans '+pl(p.gain.tout,'autre note','autres notes')+' grâce au touche-à-tout':'')+'.';
  if(k==='veteran')return(p.sexe==='f'?auFemininUI:x=>x)('Vétéran sorti de sa retraite : solide tout de suite, mais il ne progressera plus et raccrochera à la fin de la saison.');
  if(k==='jeune')return'Recrue du centre de formation : faible pour l\'instant, mais avec beaucoup de marge de progression. Petit salaire pendant sa première saison.';
  if(k==='mercenaire')return(p.sexe==='f'?auFemininUI:x=>x)('Mercenaire loué pour un seul match. Il repart juste après.');
  if(k==='poste')return p.poste+' : '+POSTES[p.poste].role;
  if(k==='race')return p.espece?ESPECES[p.espece].nom+' : un mastodonte, pas un peuple. '+ESPECES[p.espece].effet+' Il ne compte pour aucun peuple dans les états d\'équipe.':ficheRace(p.race);
  if(k==='trait')return TRAITS[p.trait].nom+' : '+TRAITS[p.trait].desc;
  return'';
}
const auFemininUI=t=>t.replace(/\bIl\b/g,'Elle').replace(/\bil\b/g,'elle').replace(/Vétéran sorti/,'Vétérane sortie').replace(/Mercenaire loué/,'Mercenaire louée');
let bulle=null;
function montrerBulle(el){
  cacherBulle();const t=el.getAttribute('data-aide');if(!t)return;
  bulle=document.createElement('div');bulle.className='bulle';bulle.textContent=t;document.body.appendChild(bulle);
  const r=el.getBoundingClientRect(),w=Math.min(290,innerWidth-16);bulle.style.width=w+'px';
  let x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8);bulle.style.left=x+'px';
  const h=bulle.offsetHeight;let y=r.top-h-8;if(y<8){y=r.bottom+8;bulle.classList.add('bas')}bulle.style.top=(y+scrollY)+'px';
  bulle.style.setProperty('--fl',(r.left+r.width/2-x)+'px');
}
function cacherBulle(){if(bulle){bulle.remove();bulle=null}}

/* ---------- Morceaux d'écran ---------- */
function jauge(v,cl,cap){return'<div class="jauge '+(cl||'')+'">'+(cap?'<b style="width:'+Math.round(cap)+'%"></b>':'')+'<i class="'+(cl==='forme'?(v>=65?'b':v>=40?'m':'f'):'')+'" style="width:'+Math.round(v)+'%"></i></div>'}
const etoiles=n=>'<span class="etoiles" aria-label="'+n+' sur 5"'+aide(AIDE.potentiel)+'>'+'★'.repeat(n)+'<span style="opacity:.3">'+'★'.repeat(5-n)+'</span></span>';
function puces(p,opt){
  const P=(cl,k,txt)=>'<span class="puce '+cl+'"'+aide(aidePuce(k,p))+'>'+txt+'</span>';
  let h=P('poste'+(p.poste==='Magicien'?' mage':''),'poste',(p.poste==='Magicien'?'🪄 ':'')+p.poste)+P('','race',nomPeuple(p))+(p.poste==='Magicien'&&typeof SORTS!=='undefined'&&SORTS[p.race]?'<span class="puce spe mage"'+aide('Sort du magicien : '+SORTS[p.race].nom+'. Sa puissance suit sa magie (spécialité) et grandit avec l\'âge.')+'>✨ '+SORTS[p.race].nom+((p.sp||0)>=25?' · '+NIV_SPE(p.sp):'')+'</span>':(p.sp||0)>=25?'<span class="puce spe"'+aide(SPECIALITES[p.race].nom+' niveau '+NIV_SPE(p.sp)+' : '+SPECIALITES[p.race].desc)+'>'+SPECIALITES[p.race].nom+' · '+NIV_SPE(p.sp)+'</span>':'');
  if(p.race==='rat'&&!p.temp)h+='<span class="puce rat"'+aide('Rat : ne prend qu\'une demi-place sur le terrain, et '+(placeBanc(p)<.4?'un tiers':'une demi')+'-place dans l\'effectif. Il compte pour un demi-joueur.')+'>½ place</span>';
  if(p.mut&&typeof MUTS!=='undefined'&&MUTS[p.mut])h+='<span class="puce mut"'+aide('Créature du Chaos : '+MUTS[p.mut].nom+'. '+MUTS[p.mut].desc)+'>✺ '+MUTS[p.mut].nom+'</span>';
  if(p.trait!=='aucun')h+=P('trait','trait',TRAITS[p.trait].nom);
  if(p.leg){const L=(legendeDe(p.leg)||legMaison(p));h+='<span class="puce leg"'+aide('Légende du Wood Bowl. Pouvoir « '+pvVu(L.pv,p).nom+' » : '+pvVu(L.pv,p).desc+' Une légende inspire aussi toute son équipe (+2 % en attaque et en défense).')+'>✦ '+pvVu(L.pv,p).nom+'</span>'}
  else if(p.etoiles)h+=P('trait','legende','★'.repeat(p.etoiles)+' Légende');
  {const pr=(S&&S.primes||[]).find(x=>x.cible===p.id&&x.saison===S.saison&&(S.jour||0)<x.fin);if(pr)h+='<span class="puce alerte"'+aide('Tête mise à prix : '+pr.montant+' po pour le club qui le blessera, encore '+Math.max(1,pr.fin-(S.jour||0))+' match(s).')+'>◎ '+pr.montant+' po</span>'}
  if(p.loc)h+='<span class="puce alerte"'+aide('Prêté par '+p.loc.nom+' : vous le faites jouer et payez son salaire. Il rentrera tout seul à la fin du prêt ; vous ne pouvez ni le vendre, ni le renvoyer.')+'>Prêté'+(p.sexe==='f'?'e':'')+' : '+(p.loc.reste>=99?'fin de saison':'encore '+pl(p.loc.reste,'journée'))+'</span>'; /* 01/01 : prêt entre amis */
  if(p.pret)h+='<span class="puce alerte"'+aide('Joueur prêté : par '+p.pret.clubNom+', pour un seul match. Il repart juste après, et ne prend une place dans votre effectif que le temps de ce match.')+'>Prêté · 1 match</span>';
  if(p.veteran)h+=P('trait','veteran','Vétéran');
  if(p.jeune&&!p.saisons)h+=P('gain','jeune','Recrue');
  if(p.mercenaire)h+=p.mythe?'<span class="puce or" title="Joueur mythique : un match, et personne ne meurt sous sa garde">Mythique</span>':P('alerte','mercenaire','Mercenaire');
  if(p.sj%3)h+=P('jaune','jaune','🟨 '+pl(p.sj%3,'jaune'));
  if(p.blesse>0)h+=P('alerte','blesse','✚ Blessé'+(p.sexe==='f'?'e':'')+' · '+(p.blesse>1?'absent '+p.blesse+' matchs':'absent 1 match'));
  if(p.conge>0)h+=P('alerte','conge',(p.enStage?'En stage':'Absent')+' · '+(p.conge>1?p.conge+' matchs':'1 match'));
  if(p.suspendu)h+=P('alerte','susp','Suspendu 1 match');
  if(opt&&opt.gain&&p.gain&&p.gain.n)h+=P('gain','gain','+'+p.gain.n+' '+ENTR[p.gain.k].court);if(opt&&opt.gain&&p.gain&&p.gain.max)h+=P('maxi','max',ENTR[p.gain.max.de].court+' au max');
  if(p.age)h+='<span class="puce"'+aide(etapeAge(p.age)[1]+' : '+etapeAge(p.age)[2]+'.')+'>'+p.age+' ans</span>';
  h+=pucesCarriere(p)+pucesCache(p);
  return h;
}
/* LABO : ce que la spécialité fait concrètement, au niveau actuel du joueur (estimations mesurées sur des milliers de matchs simulés) */
function effetSpe(p){const sp=p.sp||0,tous=n=>n<=1?'chaque match':'environ un match sur '+n;
  if(p.poste==='Magicien'&&typeof puissanceMage==='function'){const S0=SORTS[p.pv==='archimage'?'humain':p.race]||SORTS.humain;return'Sa magie : '+(p.pv==='archimage'?'deux sorts au choix':'« '+S0.nom+' »')+', à '+Math.round(puissanceMage(p)*100)+' % de puissance (elle grandit avec la spécialité et avec l\'âge). Un sort à chaque mi-temps sur le terrain, un seul depuis le banc (60 %, et l\'arbitre peut le voir). Risque de fiasco : '+Math.round(fiascoMage(p)*100)+' %.'}
  switch(p.race){
    case'chaos':return p.mut&&MUTS[p.mut]?'Créature : '+MUTS[p.mut].nom+'. '+MUTS[p.mut].desc+' Sa spécialité renforce ce pouvoir de '+sp+' % et le fait muter '+(sp>=50?'souvent':'parfois')+' après les matchs.':'Personne ne sait ce que fait cette note. Lui non plus.';
    case'rat':return'Ne prend qu\'une demi-place sur le terrain et dans l\'effectif'+(sp>=RAT_SP_TIERS?', et seulement un tiers de place dans l\'effectif (spécialité 60 atteinte)':' (un tiers dans l\'effectif à partir de 60 de spécialité)')+'. Il ne compte que pour un demi-joueur.';
    case'halfelin':return'Depuis le banc, son goûter de la mi-temps donne +'+String(2+.5*Math.min(3,Math.floor(sp/25))).replace('.',',')+' % en attaque et en défense en 2e mi-temps, et ses titulaires récupèrent '+(3+Math.floor(sp/25))+' points de forme de plus après le match (deux cuisiniers au plus). Les coups au hasard le visent deux fois moins.';
    case'humain':return'À chaque séance de spécialité, '+Math.round(35+sp/2)+' % de chances de gagner un point en FOR, en VIT et en ADR. En match : +'+(1.2+sp/50).toFixed(1)+' % en attaque et en défense (3 humains au plus comptent).';
    case'orque':return'Ses charges blessent environ '+(1.25*(1+sp/SPE.orque)).toFixed(1).replace('.',',')+' fois plus que celles d\'un joueur ordinaire, et il charge plus souvent. L\'arbitre le voit un peu plus.';
    case'nain':return'Il se relève d\'une blessure '+Math.round(100*Math.min(SPE.nainMax,sp/90))+' fois sur 100'+(sp/90>=SPE.nainMax?' (le maximum)':'')+'.';
    case'elfe':return'Il esquive complètement '+Math.max(0,Math.round(sp/SPE.esquive*100))+' % des charges qui le visent.';
    case'elfenoir':{if(sp<20)return'Pas encore d\'assassinat : il faut 20 en spécialité.';const t=1-Math.pow(1-sp/SPE.asn,8),ok=Math.max(.02,.0052*sp-.07);return'Il tente un assassinat dans '+Math.round(100*t)+' % des matchs, sur le meilleur adversaire (ou sur sa cible si vous lui en donnez une). Un seul par match pour toute l\'équipe, et un garde du corps l\'arrête une fois sur deux. Un assassinat qui fait vraiment mal : '+tous(Math.round(1/ok))+'.'}
    case'gobelin':{if(sp<20)return'Pas encore d\'arme secrète : il faut 20 en spécialité.';const t=1-Math.pow(1-sp/SPE.arme,8);return'Il sort son arme secrète '+tous(Math.round(1/t))+' : une fois sur deux elle blesse un adversaire, sinon elle fait pschitt ou lui explose au nez. Il tente aussi des buts en douce.'}
    default:return SPECIALITES[p.race]?SPECIALITES[p.race].desc:''}}
function jaugesJoueur(p,vu,bruit){
  const ligne=(lab,k)=>{if(vu&&bruit){const a=clamp(vu[k]-bruit,10,99),b=clamp(vu[k]+bruit,10,99);const r=rangStat(p,k);return'<span class="r'+r+'"'+aide(AIDE[lab]+' Pour un '+p.poste.toLowerCase()+', c\'est la note '+RANG_NOM[r]+'. Note estimée par votre chineur : la vraie valeur est quelque part entre '+a+' et '+b+'.')+'>'+lab+(RANG_MARQ[r]?'<i>'+RANG_MARQ[r]+'</i>':'')+'</span>'+jauge(vu[k],'flou')+'<span>'+a+'–'+b+'</span>'}
    const v=vu?vu[k]:p[k];const r=rangStat(p,k);return'<span class="r'+r+'"'+aide(AIDE[lab]+' Pour un '+p.poste.toLowerCase()+', c\'est la note '+RANG_NOM[r]+'.'+(vu?'':p.mystere?' Plafond inconnu : il faut le voir jouer.':' Plafond de ce joueur : '+p.cap[k]+'. '+AIDE.plafond))+'>'+lab+(RANG_MARQ[r]?'<i>'+RANG_MARQ[r]+'</i>':'')+'</span>'+jauge(v,'',vu||p.mystere?0:p.cap[k])+'<span>'+v+'</span>'};
  return'<div class="jauges num">'+ligne('FOR','f')+ligne('VIT','v')+ligne('ADR','t')+'<span'+aide('Spécialité de peuple : '+SPECIALITES[p.race].nom+' ('+NIV_SPE(p.sp||0)+'). '+(vu?SPECIALITES[p.race].desc:effetSpe(p))+' Elle se développe avec l\'entraînement SPÉ.')+'>SPÉ</span>'+jauge(p.sp||0,'spe',vu||p.mystere?0:(p.cap.sp||0))+'<span>'+(p.sp||0)+'</span><span'+aide(AIDE.Forme)+'>Forme</span>'+jauge(p.forme,'forme')+'<span>'+Math.round(p.forme)+'</span><span class="vp"'+aide(AIDE.poste)+'>Poste</span>'+jauge(notePoste(p,vu),'poste')+'<span class="vp">'+(vu&&bruit?'~':'')+notePoste(p,vu)+'</span></div>';
}
/* LABO : la place que le joueur occupera sur le terrain, d'après la composition du moment */
function pastillePlace(p,mode){if(mode!=='equipe')return'';return tjPastille(p);const pl=p.poste,hors=false;
  return'<span class="place'+(hors?' hors':'')+'"'+aide(hors?'Il jouera à une place de '+pl.toLowerCase()+', pas à son poste de '+p.poste.toLowerCase()+' : il y vaut '+notePoste(p,null,pl)+' (contre '+notePoste(p)+' à son poste). Aucune pénalité : seules ses notes comptent. L\'entraîneur répartit les 7 titulaires pour que l\'équipe soit la plus forte possible.':'Il jouera à son poste : une place de '+pl.toLowerCase()+'.')+'>'+(hors?'joue ':'')+POSTES[pl].court+(hors?' · '+notePoste(p,null,pl):'')+'</span>'}
/* LABO : les styles de poste, expliqués dans les conseils de composition */
/* LABO 10/10 (t5) : les états d'un peuple en pause (halfelins, rats) n'apparaissent pas dans les listes de règles */
const etatVu=e=>!(typeof PEUPLES_EN_PAUSE!=='undefined'&&/halfelin|\brats?\b/.test(e.cond||''));
const LI_STYLES='<li><b>Les styles de poste</b><span>Avec 5 cogneurs, 4 coureurs ou 4 passeurs titulaires, l\'équipe joue à sa façon et le malus des postes absents disparaît. Les styles se tiennent comme pierre-feuille-ciseaux : <b>les coureurs</b> sont trop vifs pour les cogneurs, <b>les cogneurs</b> écrasent les passeurs, <b>les passeurs</b> confisquent le ballon aux coureurs. Face à une équipe classique, aucun style ne vaut mieux qu\'un autre. '+ETATS.filter(e=>e.style).map(e=>'<b>'+e.nom+'</b> ('+e.cond.replace(' titulaires','')+') : '+e.effet+'.').join(' ')+'</span></li>';
/* LABO : un club de l'ordinateur qui joue un style de poste l'annonce */
function styleClub(T){if(!T.style)return'';const e=etatsDe(T,onzeDe(T).tit).find(x=>x.style);return' <b>Un club à part : il aligne presque uniquement des '+(POSTES[T.style]||POSTES.Cogneur).pl.toLowerCase()+(e?' ('+esc(e.nom)+')':'')+'.</b>'}
const nomPeuple=p=>p&&p.espece?ESPECES[p.espece].nom:RACES[p.race].nom;
/* LABO : le temps de jeu, affiché sur chaque joueur */
function tjTexte(p){const n=(p.tj||[]).length;if(!n)return'pas encore de match au club';return tjJoues(p)+' match'+(tjJoues(p)>1?'s':'')+' joué'+(tjJoues(p)>1?'s':'')+' sur '+n}
function tjPastille(p){
  if(p.depart)return'<span class="place tj-rouge"'+aide('Il demande à partir : touchez son nom pour décider (promettre du temps de jeu, le vendre ou le laisser filer).')+'>VEUT PARTIR</span>';
  if(p.promis)return'<span class="place tj-orange"'+aide('Vous lui avez promis du temps de jeu : il doit jouer au prochain match, sinon il partira.')+'>PROMESSE</span>';
  if(p.impat)return'<span class="place tj-orange"'+aide('Temps de jeu : '+tjTexte(p)+'. Il s\'impatiente : faites-le jouer dans les '+p.impat.reste+' prochains matchs, sinon il demandera à partir.')+'>IMPATIENT · '+p.impat.reste+'</span>';
  const n=(p.tj||[]).length;if(n<3||tjExempt(p))return'';const j=tjJoues(p);
  return j<=2?'<span class="place tj-gris"'+aide('Temps de jeu : '+tjTexte(p)+'. À 1 match ou moins sur les '+TJ_FENETRE+' derniers, il s\'impatientera.')+'>'+j+'/'+n+'</span>':'';
}
function tjBloc(p,mien){
  if(!mien)return'';
  const ex=tjExempt(p)?' <span class="note">'+(p.pret?'Joueur prêté':'Jeune en formation')+' : il accepte le banc sans se plaindre.</span>':'';
  let h='<p class="note" style="margin:6px 0 0"><b>Temps de jeu</b> : '+tjTexte(p)+' (sur ses '+TJ_FENETRE+' derniers matchs au club).'+ex+'</p>';
  if(p.impat)h+='<p class="note alerte">Il s\'impatiente : faites-le jouer dans les '+p.impat.reste+' prochains matchs, sinon il demandera à partir. Sa patience dépend de sa camaraderie.</p>';
  if(p.promis)h+='<p class="note alerte">Vous lui avez promis du temps de jeu : il doit jouer au prochain match.</p>';
  if(p.depart)h+='<div class="panneau" style="margin-top:6px"><p class="note alerte" style="margin-top:0">'+esc(p.nom)+' demande à partir.</p><div class="actions"><button class="btn" data-act="tjdecide" data-v="promettre">Lui promettre du temps de jeu</button><button class="btn" data-act="tjdecide" data-v="vendre">Le vendre ('+Math.round(valeur(p)*.6)+' po)</button><button class="btn" data-act="tjdecide" data-v="filer">Le laisser filer</button></div></div>';
  return h;
}
function hierarchie(p){return ORDRE_POSTE[p.poste].map(k=>{const r=rangStat(p,k);return NOM_STAT[k]+(r===1?' ▲▲ (principale)':r===2?' ▲ (secondaire)':r===3?' (compte peu)':' (ne sert pas)')}).join(' · ')}
function texteConseil(p){const k=conseilEntr(p);if(p.mystere&&(k==='repos'||k==='sp'))return'travaillez sa note principale : son plafond reste un mystère.';if(k==='repos')return'toutes ses notes sont au plafond : du repos lui suffit.';if(k==='sp')return'ses notes utiles sont presque au plafond : travaillez sa spécialité.';const r=rangStat(p,k);return'travaillez la '+NOM_STAT[k].toLowerCase()+' (note '+RANG_NOM[r]+(p.mystere?', jusqu\'où ? personne ne le sait encore).':', encore '+(p.cap[k]-p[k])+' points à gagner).')}
const tamponDe=p=>p.blesse>0?'Blessé'+(p.sexe==='f'?'e':''):p.suspendu?'Suspendu'+(p.sexe==='f'?'e':''):'';
/* LABO : la carte brillante. Un joueur qui a fait un 10/10 sous votre maillot garde une carte qui brille, pour toujours (album compris) */
function brille(p){try{const T=moiT(),a=T&&(G(S,T).album||{})[p.id];return!!(a&&a.top&&a.top.n>=10&&T.joueurs.some(x=>x.id===p.id))}catch(e){return false}}
/* 01/01 (Juju : « que ce soit vraiment les images des personnages sur leur jeton qui scintillent ») : reflet doré DANS le portrait rond, et trois étincelles au bord */
const eclat=p=>brille(p)?'<span class="eclat" aria-hidden="true"><i></i><i></i><i></i></span>':'';
function vignette(p,couleur){const t=tamponDe(p);return'<div class="vignette '+cad(p,p.vu)+(t?' gris':'')+(p.leg||p.mythe?' leg':'')+(S&&brille(p)?' brille':'')+'" style="--c:'+couleur+'"><img alt="" src="'+img(p.race,p.tete)+'"><span class="pp">'+POSTES[p.poste].court+'</span>'+(t?'<span class="tampon'+(tamponNeuf(p,t)?' claque':'')+'">'+t+'</span>':'')+'</div>'}
function carteJoueur(p,T,rang,nb,entrainement){
  const out=!dispo(p);const tit=p.titulaire&&!out;
  let cmd='<button class="poste-btn" data-act="titulaire" data-id="'+p.id+'" aria-pressed="'+tit+'" title="'+esc(AIDE.titulaire)+'" '+(out?'disabled':'')+'>'+(out?(p.blesse>0?'Infirmerie':'Tribune'):tit?'Titulaire':rang===0?'Titulaire (auto)':'Banc '+rang)+'</button>';
  if(!out&&!tit&&rang>0)cmd+='<div class="ordre"><button data-act="monter" data-id="'+p.id+'" aria-label="Faire entrer plus tôt" '+(rang<=1?'disabled':'')+'>▲</button><button data-act="descendre" data-id="'+p.id+'" aria-label="Faire entrer plus tard" '+(rang>=nb?'disabled':'')+'>▼</button></div>';
  let entr='';
  if(entrainement){
    if(p.blesse>0)entr='<div class="entr"><span>Entraîn.</span><span style="grid-column:2/-1;text-transform:none;letter-spacing:0;font-weight:500">Aux soins'+(niv(T,'prep')>=0?' du préparateur':'')+'</span></div>';
    else entr='<div class="entr"><span>Entraîn.</span>'+Object.keys(ENTR).map(k=>'<button data-act="entr" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(p.entr===k)+'"'+(k===conseilEntr(p)?' class="conseil"':'')+' title="'+esc((k===conseilEntr(p)?'Conseillé. ':'')+AIDE[k]+(k!=='repos'&&p[k]>=p.cap[k]?' Plafond atteint : plus de progrès possible ici.':''))+'"'+(k!=='repos'&&p[k]>=p.cap[k]?' disabled data-max="1"':'')+'>'+ENTR[k].court+(k!=='repos'&&p[k]>=p.cap[k]?'<small>MAX</small>':'')+'</button>').join('')+'</div>';
    if(p.blesse<=0&&!modeSimple())entr+='<div class="apercu-entr note">'+esc(texteApercu(T,p,p.entr||'repos'))+(p.entr&&p.entr!=='repos'?' <span class="sourd">(repos : forme '+apercuEntr(T,p,'repos').forme+')</span>':'')+'</div>';
  }
  return'<div class="carte '+(out?'out':'')+'">'+vignette(p,T.couleur)
    +'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><div class="puces">'+puces(p,{gain:true})+'</div>'+jaugesJoueur(p)+'</div>'
    +'<div class="cmd">'+cmd+'</div>'+entr+'</div>';
}
/* 27/12 (Juju) : les journées de coupe à l'écran. jcS() = la journée de coupe en cours (ou null) ; titreJour() = son nom, ou « Journée n » */
const jcS=()=>{try{return S?jourCoupe(S):null}catch(e){return null}};
const courtTour=t=>nomTourCoupe(t||'').replace(/^(le |la )/,'');
const titreJour=()=>{const J=jcS();return J?'Coupe, '+courtTour(J.tour):'Journée '+((S.jour||0)+1)};
/* le nom d'un numéro de gazette */
const nomNumero=g=>g.amical?'Match amical':g.po&&g.po.tour?'Semaine du Gourdin':g.coupeJ?'Coupe, '+courtTour(g.coupeJ.tour):'Journée '+g.jour;
/* 01/01 (Juju) : le petit logo de l'en-tête est DANS le code : le Labo n'a pas le dossier icones/, l'image y était cassée */
const LOGO_MINI='data:image/webp;base64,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';
function entete(){
  const moi0=moiT(),av=direct&&direct.avant&&(direct.avant.ent||direct.avant);const moi=av?Object.assign(Object.create(moi0),{or:av.or}):moi0;const rang=av&&av.rang?av.rang:rangDe(S,0);
  /* 18/12 (ergonomie, étape 1) : l'en-tête tient sur une ligne (≈ 56 px) : logo, club, saison · journée · rang, caisse, ?, ⚙ */
  const etat=av?(av.po?'Semaine du Gourdin':av.coupe?'Coupe':'J'+((av.jour||0)+1))+' · en direct':S.phase==='inter'?'Intersaison':S.po&&S.jour>=S.po.debut?'Semaine du Gourdin':jcS()?'Coupe':'J'+(S.jour+1)+'/'+(S.po?S.po.debut:S.calendrier.length);
  const tient=(function(){const c=S.phase==='saison'?projCaisse(S):{n:null};return c.n!==null&&c.n<=10?'tient '+pl(c.n,'match'):''})();
  return'<header class="entete e1"><div class="l1"><button class="logo-btn" data-act="titre" aria-label="Écran titre"><img class="logo-mini" alt="Wood Bowl" src="'+LOGO_MINI+'" width="36" height="36"></button>'
    +'<div class="e1-id"><h1 class="'+(moi.nom.length>17?'n3':moi.nom.length>8?'n2':'')+'">'+esc(moi.nom)+'</h1><div class="sous">S'+S.saison+' · '+etat+' · '+rang+(rang===1?'er':'e')+'</div></div>'
    +'<div class="droite"><div class="bourse'+(moi.or<0?' dette':'')+'"'+(S.phase==='saison'?aide(texteCaisse(projCaisse(S))):'')+'><b class="num" data-roule="or" data-v="'+moi.or+'">'+moi.or+' po</b>'+(tient?'<small>'+tient+'</small>':'')+'</div>'
    +(av?'':(()=>{let n=0;try{n=courrierNeuf()}catch(e){}return'<button class="icone cr-ic" data-act="boite" aria-label="Le courrier'+(n?' ('+n+' à décider)':'')+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/></svg>'+(n?'<b class="cr-n">'+n+'</b>':'')+'</button>'})()) /* 18/12 (ergonomie, étape 3) : la boîte aux lettres */
    +'<button class="icone" data-act="guide" aria-label="Guide des règles"><b style="font:800 18px var(--etroit)">?</b></button>'+('<button class="icone" data-act="reglages" aria-label="Réglages"><b style="font:400 20px sans-serif">⚙</b></button>')+'</div></div></header>';
}
