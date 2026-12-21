'use strict';
/* ================= WOOD BOWL · INTERFACE ================= */
const CLE='woodbowl-v3',ANCIENNE='brutball-v2';
let HERITAGE=null,filtreR='tous',filtreC='tous',S=null,vue='vestiaire',numero=-1,fiche=null,clubVu=null,offre=null,confirmation=null,message=null,filtre='tous',accueil={nom:'',race:'humain'},tombe=false,finJournee=0;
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
  return{id,nom:T.nom,couleur:T.couleur,peuple:peupleDe(T),saison:X.saison,jour:X.jour,nbJours:X.calendrier?X.calendrier.length:10,phase:X.phase,fini:!!X.fini,rang:rangDe(X,0),or:T.or,
    titres:X.titres||0,div:X.div||4,coupes:X.coupes||0,tete:vedette?[vedette.race,vedette.tete]:null,maj:Date.now(),
    cartes:T.joueurs.filter(p=>!p.mort).sort((a,b)=>(b.leg?100:0)+b.f+b.v+b.t-(a.leg?100:0)-a.f-a.v-a.t).slice(0,3).map(p=>{let c='';try{c=cadreDe(X,p).cls}catch(e){}return[p.race,p.tete,c,p.nom.split(' ')[0],p.poste]}),
    une:(()=>{const g=(X.gazettes||[])[X.gazettes.length-1];return g&&g.article?{t:g.article.titre,s:g.article.score,j:g.jour,sa:g.saison}:null})()}}
function sauver(){if(S&&!S.enLigue&&S.teams&&attenteDe(S,S.teams[0])){const a=rangerAttente(S,S.teams[0]);if(a)setTimeout(()=>informer('Bienvenue au club',a.nom+' quitte la place en attente : '+(a.sexe==='f'?'elle':'il')+' rejoint l\'équipe.'),50)}
  if(S&&S.enLigue){if(window.LigueSolo)LigueSolo.synchroniser();return}if(!S||!partieId)return;try{const J=JSON.stringify(S);lsEcrire(PFX+partieId,J);copieSecours(partieId,J);const L=lireIndex()||[];const r=resumePartie(partieId,S);const i=L.findIndex(x=>x.id===partieId);if(i>=0)L[i]=r;else L.push(r);ecrireIndex(L);localStorage.setItem(DERN,partieId)}catch(e){}programmerEnvoi(partieId)}
function preparerSauvegardes(){ /* l'ancienne partie unique devient le premier emplacement */
  if(lireIndex())return;const L=[];const old=charger();
  if(old){const id=nouvelId();try{lsEcrire(PFX+id,JSON.stringify(old));localStorage.setItem(DERN,id)}catch(e){}courant(old);L.push(resumePartie(id,old))}
  ecrireIndex(L);
}
function ouvrirPartie(id){try{const t=lsLire(PFX+id);if(!t)return false;const o=migrer(JSON.parse(t));if(!o)return false;S=courant(o);partieId=id;vue='vestiaire';numero=-1;fiche=null;clubVu=null;offre=null;pageG=0;prono=false;guide=false;localStorage.setItem(DERN,id);return true}catch(e){return false}}
function quitterPartie(){sauver();S=null;partieId=null;ecran='titre';vue='vestiaire';fiche=null;clubVu=null;offre=null;prono=false;guide=false;tuto=-1}
function supprimerPartie(id){if(NUAGE){aEnvoyer.delete(id);NUAGE.doc('p-'+id).delete().catch(()=>{})}try{localStorage.removeItem(PFX+id);localStorage.removeItem(PFX+id+'~secours');localStorage.removeItem(PFX+id+'~secours-info');if(localStorage.getItem(DERN)===id)localStorage.removeItem(DERN)}catch(e){}ecrireIndex((lireIndex()||[]).filter(x=>x.id!==id))}
async function exporterPartie(id){try{const t=lsLire(PFX+id);const r=(lireIndex()||[]).find(x=>x.id===id);if(!t||!r)return;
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
function copieSecours(id,J){if(!S||S.phase!=='saison'&&S.phase!=='inter')return;const k=(S.saison||1)*100+(S.jour||0);if(k%3!==0&&S.phase==='saison')return;if(secoursFait[id]===k)return;secoursFait[id]=k;
  try{lsEcrire(PFX+id+'~secours',J);localStorage.setItem(PFX+id+'~secours-info',JSON.stringify({saison:S.saison,jour:S.jour,phase:S.phase,maj:Date.now()}))}catch(e){}}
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
const img=(race,tete)=>'img/'+teteOk(race,tete)+'.jpg';
const tableau=(race,tete)=>'img/tableau/'+teteOk(race,tete)+'.jpg';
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
  ['Consigne, plan, ordres','Les trois niveaux de réglage du match. La consigne dit à quel point on cogne (prudent, normal, brutal). Le plan de jeu dit comment on joue (une tactique classique ou votre signature). Les ordres visent des joueurs précis (marquage, cibler, garde du corps).'],
  ['Signature','Un plan de jeu spécial (16 en tout), jouable dès que vos titulaires le permettent : il apparaît alors sous la roue de l\'onglet Match, avec ce qu\'il demande. La première fois qu\'on le joue en match officiel, il entre dans l\'album des signatures. Il change une règle du match et gagne un pouvoir à chaque palier de maîtrise.'],
  ['Maîtrise','Un plan progresse à force d\'être joué : Brouillon, Rodée, Maîtrisée, Parfaite.'],
  ['Pot-de-vin','Payer l\'arbitre : moins de cartons pour vous, parfois une pénalité entre les poteaux. Petit risque de scandale. Ne vaut que pour le match de championnat : l\'arbitre de la Coupe du Gourdin reste honnête.'],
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
  ['Plan',"La façon de jouer, choisie sur la roue des couleurs : chaque couleur en bat deux et en craint deux. Qui contre prend l'avantage, d'autant plus qu'il maîtrise son plan. « Équilibré » ne touche à aucune couleur ; il déjoue seulement le Chaos et la Lecture du jeu."],
  ['Variantes',"Au palier Maîtrisée, une famille de plans ouvre ses variantes (le Verrou pour le Mur, la Curée pour le Pressing…), jouables si vos titulaires les permettent. Jouer une variante fait progresser toute sa famille ; la première fois, elle entre dans l'album."],
  ['Maîtrise',"Un plan progresse à force d'être joué : Brouillon, Rodée (environ 5 matchs), Maîtrisée (environ 7), Parfaite (environ une bonne saison). Chaque palier ouvre quelque chose ; un plan délaissé redescend doucement."],
  ['Évolutions',"Au palier Rodée, une stratégie peut évoluer : trois façons de la jouer, une à choisir (gratuit). Au palier Parfaite, une seconde évolution. En changer coûte un stage tactique."],
  ['Famille neutre',"L'Équilibré et ses deux variantes, la Lecture du jeu et le Chaos : hors de la roue, avec des liens plus légers. Elles s'ouvrent quand l'Équilibré est Maîtrisé."],
  ['Joueurs clés',"Chaque plan repose sur quelques postes (des piliers et des coureurs pour le Jeu au sol, un passeur pour l'Aérien…). Si ces joueurs-là sont vos meilleurs, le plan est plus fort ; s'ils connaissent bien le plan, encore plus."],
  ['Le collectif',"Dans « Pourquoi ? » : la maîtrise de votre plan, vos joueurs clés et les automatismes, réunis. Il pèse quelques points, jamais plus qu'un effectif plus fort."],
  ['Ordres avancés',"Facultatifs, l'étape « Ordres » du match : marquage d'un adversaire, arbitre, ordres aux joueurs (cibler, garde du corps). Le plan de la mi-temps se prépare sur le plan de jeu."],
  ['Marquage',"Un de vos joueurs colle un adversaire : celui-ci perd en efficacité (plus votre stratège est bon, plus c'est serré), votre attaque perd 3 %."],
  ['Pot-de-vin',"Payer l'arbitre (15 po) : moins de cartons pour vous, parfois une pénalité. Petit risque de scandale. En coupe, l'arbitre reste honnête."],
  ['Bonus d\'équipe',"Des bonus ou malus selon la composition, en trois familles : Peuples (même peuple, alliances, rivalités), Postes (combien de cogneurs, coureurs, passeurs) et Ambiance. Un seul malus compte à la fois, le plus lourd."],
  ['Ambiance',"La famille de bonus qui vient du groupe : camaraderie des titulaires, amitiés et brouilles."],
  ['Automatismes',"Deux joueurs qui ont joué plusieurs matchs ensemble se trouvent les yeux fermés. Plus vos titulaires se connaissent tous entre eux, plus l'équipe est forte : à six, l'effet est plein. Rien à régler, sinon garder l'équipe ensemble."],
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
  ['Offres privées',"En ligue, des joueurs proposés à vous seul, à prix fixe, achetés tout de suite. Plus votre chineur est bon et votre club attractif, plus il y en a."],
  ['Place en attente',"Une place hors de l'effectif, sans salaire : un joueur acheté quand l'effectif est complet y attend, et rejoint l'équipe dès qu'une place se libère."],
  ['Le petit a faim',"À partir de la 3e journée, un club de la seconde moitié du classement voit un joueur de plus au marché (une offre privée de plus en ligue) et paie 10 % de moins."],
  ['Loterie des jeunes',"À l'intersaison, les clubs de la seconde moitié du classement reçoivent trois jeunes gratuits et en prennent un. Plus on a fini bas, meilleurs ils sont."],
  ['Courrier',"Le courrier du vestiaire (✉) : en haut ce qui attend une décision, puis les nouvelles de la semaine en une ligne chacune, le reste replié. Rien n'y empêche de jouer."],
  ['Semaine du Gourdin',"La fin de saison : les 4 premiers jouent les demi-finales puis la finale (médailles d'or, d'argent et de bronze), les 4 derniers la Coupe de la Cuillère."],
  ['Coupe du Gourdin',"À élimination directe, glissée entre les journées. On peut y faire tourner l'effectif."],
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
  const fait=p.stageS===S.saison,ks=stagesPossibles(S,moi,p);
  const bt=k=>{const x=STAGES[k],e=stageRefus(S,moi,p,k);return'<button class="discret'+(x.talent?' or':'')+'" data-act="stage-go" data-v="'+k+'"'+(e?' disabled title="'+esc(e)+'"':'')+'>'+x.nom.replace('Stage ','')+' · '+x.cout+' po</button>'};
  return'<details class="avance stage"><summary>Envoyer en stage <small>'+(fait?'déjà parti cette saison':'payant, un par saison')+'</small></summary>'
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
    case'elfenoir':{if(sp<20)return'Pas encore d\'assassinat : il faut 20 en spécialité.';const t=1-Math.pow(1-sp/SPE.asn,8),ok=Math.max(.02,.0052*sp-.07);return'Il tente un assassinat dans '+Math.round(100*t)+' % des matchs, sur le meilleur adversaire (ou sur sa cible si vous lui en donnez une). Un assassinat qui fait vraiment mal : '+tous(Math.round(1/ok))+'.'}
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
function entete(){
  const moi0=moiT(),av=direct&&direct.avant&&(direct.avant.ent||direct.avant);const moi=av?Object.assign(Object.create(moi0),{or:av.or}):moi0;const rang=av&&av.rang?av.rang:rangDe(S,0);
  /* 18/12 (ergonomie, étape 1) : l'en-tête tient sur une ligne (≈ 56 px) : logo, club, saison · journée · rang, caisse, ?, ⚙ */
  const etat=av?(av.po?'Semaine du Gourdin':'J'+((av.jour||0)+1))+' · en direct':S.phase==='inter'?'Intersaison':S.po&&S.jour>=S.po.debut?'Semaine du Gourdin':'J'+(S.jour+1)+'/'+(S.po?S.po.debut:S.calendrier.length);
  const tient=(function(){const c=S.phase==='saison'?projCaisse(S):{n:null};return c.n!==null&&c.n<=10?'tient '+pl(c.n,'match'):''})();
  return'<header class="entete e1"><div class="l1"><button class="logo-btn" data-act="titre" aria-label="Écran titre"><img class="logo-mini" alt="Wood Bowl" src="icones/icone-192.png" width="36" height="36"></button>'
    +'<div class="e1-id"><h1>'+esc(moi.nom)+'</h1><div class="sous">S'+S.saison+' · '+etat+' · '+rang+(rang===1?'er':'e')+'</div></div>'
    +'<div class="droite"><div class="bourse'+(moi.or<0?' dette':'')+'"'+(S.phase==='saison'?aide(texteCaisse(projCaisse(S))):'')+'><b class="num" data-roule="or" data-v="'+moi.or+'">'+moi.or+' po</b>'+(tient?'<small>'+tient+'</small>':'')+'</div>'
    +(av?'':(()=>{let n=0;try{n=courrierCompte()}catch(e){}return'<button class="icone cr-ic" data-act="boite" aria-label="Le courrier'+(n?' ('+n+' à décider)':'')+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/></svg>'+(n?'<b class="cr-n">'+n+'</b>':'')+'</button>'})()) /* 18/12 (ergonomie, étape 3) : la boîte aux lettres */
    +'<button class="icone" data-act="guide" aria-label="Guide des règles"><b style="font:800 18px var(--etroit)">?</b></button>'+('<button class="icone" data-act="reglages" aria-label="Réglages"><b style="font:400 20px sans-serif">⚙</b></button>')+'</div></div></header>';
}
const CONSIGNES={prudent:'On ferme : moins de coups donnés et reçus, la défense se resserre (surtout quand on mène), des joueurs plus frais. Mais l\'attaque reste timide. <b>Le bon choix</b> pour garder une avance, ménager vos vedettes quand vous êtes favori, ou face à une équipe qui fait mal.',normal:'L\'équilibre : on joue, on cogne un peu, et on garde un peu mieux le ballon que les autres (+1 %). Ni fou ni sage. <b>Le bon choix</b> contre des durs à cuire (nains, orques) qui ne s\'impressionnent pas, ou quand rien ne s\'impose.',brutal:"On vise les genoux : plus de coups, plus de blessés en face, et l'adversaire hésite (surtout les frêles) ; quand on est mené, la rage pousse à l'attaque. Mais la défense s'ouvre, l'arbitre sort les cartons (chaque rouge coûte un joueur) et vos joueurs se fatiguent plus. <b>Le bon choix</b> contre des frêles (elfes, gobelins) ou en outsider."}; /* 18/12 : trois identités, plus de cycle (labo10/consignes.md) */
const CONS_COURT={prudent:'On ferme : moins de coups donnés et reçus, une défense resserrée, une attaque timide.',normal:'L\'équilibre : on joue, on cogne un peu, on garde mieux le ballon (+1 %).',brutal:'On vise les genoux : plus de blessés en face, mais des cartons et une défense ouverte.'};
const NOM_CONSIGNE={prudent:'prudente',normal:'normale',brutal:'brutale'};
const CITATIONS=[["« J'ai rêvé de ce match cette nuit. Faites-moi confiance. »","« Mon petit doigt me dit des choses. Il se trompe parfois. »"],["« J'ai jeté un œil à leurs derniers matchs, entre deux chopes. »","« Rien de sûr, mais je sens quelque chose. »"],["« J'ai mes informateurs à la buvette adverse. »","« Le vent tourne, et je sais dans quel sens. »"],["« J'ai lu leurs carnets d'entraînement. Ne me demandez pas comment. »","« Tout est écrit. Il suffit de savoir lire les bleus. »"],["« Je connais ce match. Je l'ai déjà gagné trois fois dans ma tête. »","« Ils ne le savent pas encore, mais ils ont déjà perdu. »"]];
/* ce qui fait dire au stratège ce qu'il dit */
const DIT_TAC=t=>!t||t==='?'||!TACTIQUES[t]?'une formation inconnue':nomTacPour(moiT(),t).toLowerCase();
function raisonsHTML(r){
  const L=[];
  if(r.vide)L.push('Aucun match à étudier : il se fie à leur réputation.');
  (r.traces||[]).forEach(x=>L.push((x.moi?'À l\'aller contre vous (journée '+(x.j+1)+')':'Contre '+esc(x.club)+(r.niv>=2&&x.genre?', une équipe '+GENRES[x.genre]:'')+' (journée '+(x.j+1)+(x.s!==S.saison?', saison passée':'')+')')+', ils ont joué <b>'+DIT_TAC(x.t)+'</b>, consigne '+NOM_CONSIGNE[x.c]+'.'));
  if(r.humeur)L.push(L.length?'Et puis : '+r.humeur+'.':r.humeur.charAt(0).toUpperCase()+r.humeur.slice(1)+'.');
  if(!L.length)return'';
  return'<p class="note" style="margin:4px 0 0"><b>Ce qui le fait dire</b> (il '+FOUILLE[r.niv]+') :</p><ul class="raisons">'+L.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
}
const listeEt=L=>L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:(L[0]||'');
function rapportHTML(adv){
  const r=S.rapport;const moi=moiT();
  if(!r)return'<div class="rapport"><span class="qui">Aucun stratège</span><p class="note" style="margin-top:4px">Embauchez un stratège dans l\'onglet Club pour connaître les intentions adverses et recevoir des conseils.</p></div>';
  const st=moi.staff.strat;const men=adv.joueurs.find(p=>p.id===r.menace);
  return'<div class="rapport"><span class="qui">Rapport de '+esc(st.nom)+' · '+NIV[st.niv]+'</span><p class="note" style="margin:3px 0 0;font-style:italic">'+pick(CITATIONS[st.niv])+'</p><ul>'
    +'<li>Ils devraient jouer de façon <b>'+NOM_CONSIGNE[r.prediction]+'</b>.</li>'
    +(r.pot!==null?'<li>Pot-de-vin adverse : <b>'+(r.pot?'probable':'peu probable')+'</b>.</li>':'')
    +(men?'<li>Homme à surveiller : <b>'+esc(men.nom)+'</b> ('+men.poste.toLowerCase()+', '+pl(men.sb,'but')+' cette saison).</li>':'')
    +(r.tacPrediction?'<li>Plan de jeu adverse attendu : <b>'+(r.inconnue?'une formation inconnue'+(r.genre?', plutôt '+r.genre:''):nomTacPour(moi,r.tacPrediction).toLowerCase())+'</b>'+(r.devine?' (il l\'a reconnue : un schéma secret, notez-le dans votre carnet)':'')+(r.inconnue?(r.tacConseil?'. Il a une idée de la parade':'. Il ne sait pas comment la contrer'):'')+(r.maitAdv?'. C\'est leur signature : ils la jouent les yeux fermés':'')+'.</li>':'')
    +((r.froids||[]).map(id=>moi.joueurs.find(p=>p.id===id)).filter(Boolean).length?'<li>Dans le vestiaire : <b>'+listeEt((r.froids||[]).map(id=>moi.joueurs.find(p=>p.id===id)).filter(Boolean).map(p=>esc(p.nom)))+'</b> '+((r.froids||[]).length>1?'ne s\'entendent':'ne s\'entend')+' avec personne. Trop de joueurs comme ça parmi les titulaires, et c\'est le vestiaire glacial.</li>':'')
    +'<li>Conseil : consigne <b>'+NOM_CONSIGNE[r.conseil]+'</b>'+(r.tacConseil?', plan <b>'+TACTIQUES[r.tacConseil].nom.toLowerCase()+'</b>':'')+(men?', marquer '+esc(men.nom):'')+'.</li></ul>'
    +raisonsHTML(r)
    +'<div class="confiance"><div class="barre-conf"><i style="width:'+Math.round((r.conf||0)*100)+'%"></i></div><span>Confiance : <b>'+Math.round((r.conf||0)*100)+' %</b> <small>(au mieux '+Math.round(K.fiab[st.niv+1]*100)+' % pour ce stratège)</small></span></div>'
    +'<p class="note" style="margin-top:4px">S\'il a vu juste sur leur consigne et que vous suivez la sienne : +'+K.plan[st.niv+1]+' % sur le terrain.</p></div>';
}
/* LABO (13/12) : les bonus en trois familles (un chiffre chacune), et le schéma des liens entre les titulaires */
const pctF=x=>{const v=Math.round((x-1)*100);return(v>0?'+':v<0?'−':'')+Math.abs(v)+' %'};
function famillesHTML(actifs){const F=famillesEtats(actifs);const nom={peuple:'Peuples',poste:'Postes',vestiaire:'Ambiance'};
  return'<div class="familles">'+['peuple','poste','vestiaire'].map(k=>{const f=F[k],vide=!f.L.length;return'<div class="fam'+(vide?' vide':'')+(f.L.some(e=>e.mal)?' mal':'')+'"'+(vide?'':aide(nom[k]+' : '+f.L.map(e=>e.nom+' ('+e.effet+')').join(' ; ')))+'><b>'+nom[k]+'</b><span>'+(vide?'—':pctF(f.att)+' att · '+pctF(f.def)+' déf')+'</span><small>'+(vide?'aucun bonus':f.L.map(e=>esc(e.nom)).join(', '))+'</small></div>'}).join('')+'</div>'}
const LIENS_PEUPLE=[['alliance','humain','nain','#EF9F27'],['ouest','humain','elfe','#378ADD'],['horde','orque','gobelin','#639922'],['tordus','elfenoir','gobelin','#7F77DD'],['montagnes','nain','orque','#E24B4A',1],['mine','nain','gobelin','#E24B4A',1],['rancune','elfe','elfenoir','#E24B4A',1],['gardemanger','rat','halfelin','#E24B4A',1]];
function schemaLiens(tit,actifs){const ids=new Set(actifs.map(e=>e.id));const P=tit.filter(p=>!p.temp).slice(0,8);if(P.length<2)return'';
  const n=P.length,W=320,H=170,pos=P.map((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return{x:W/2+Math.cos(a)*118,y:H/2+Math.sin(a)*62}});
  const L=[];LIENS_PEUPLE.forEach(([id,a,b,c,riv])=>{if(!ids.has(id))return;const i=P.findIndex(p=>p.race===a),j=P.findIndex(p=>p.race===b);if(i<0||j<0)return;L.push('<line x1="'+pos[i].x+'" y1="'+pos[i].y+'" x2="'+pos[j].x+'" y2="'+pos[j].y+'" stroke="'+c+'" stroke-width="'+(riv?3:4)+'"'+(riv?' stroke-dasharray="7 5"':'')+'/>')});
  if(!L.length)return'';
  return'<svg class="liens" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Les liens entre vos titulaires">'+L.join('')+P.map((p,i)=>'<g><circle cx="'+pos[i].x+'" cy="'+pos[i].y+'" r="19" fill="#2a1f17" stroke="#c9b48a" stroke-width="1.5"/><text x="'+pos[i].x+'" y="'+(pos[i].y+4)+'" text-anchor="middle" font-size="11" fill="#f3e6c8">'+esc(p.nom.split(' ')[0].slice(0,7))+'</text></g>').join('')+'</svg>'
    +'<p class="note liens-l">'+LIENS_PEUPLE.filter(x=>ids.has(x[0])).map(x=>'<span style="color:'+x[3]+'">'+(x[4]?'- - ':'—— ')+'</span>'+esc((ETATS.find(e=>e.id===x[0])||{}).nom||x[0])).join(' · ')+'</p>'}
/* 17/12 : un poste tenu par un trois-quarts n'est pas vide (pas de malus « sans … »), mais il ne compte pas pour les signatures */
function couvertTQ(tit,po){try{return Object.values(rolesTQ(tit,typeof moiT==='function'?moiT():null)).includes(po)}catch(e){return false}}
function rolesTQTexte(tit){try{const r=rolesTQ(tit,moiT());return Object.values(r).map(x=>'→ '+x.toLowerCase()).join(', ')}catch(e){return''}}
function blocEtats(T){
  const{tit}=onzeDe(T);const actifs=etatsDe(T,tit);const ids=new Set(actifs.map(e=>e.id));const n=compterPostes(tit);
  return famillesHTML(actifs)+schemaLiens(tit,actifs)+'<p class="note" style="margin:4px 0 8px">Un seul malus compte à la fois : le plus lourd.</p>'+'<div class="equilibre"'+aide('Le nombre de titulaires à chaque poste. En rouge : un poste vide, qui coûte un malus.')+'>'+POSTE_IDS.map(po=>'<div class="'+(n[po]||po==='Pilier'||po==='Magicien'||po==='Trois-quarts'||couvertTQ(tit,po)||actifs.some(e=>e.fam)?'':'manque')+'"><b>'+n[po]+'</b><span>'+POSTES[po].pl+(po==='Trois-quarts'&&n[po]?' <small>'+rolesTQTexte(tit)+'</small>':'')+'</span></div>').join('')+'</div>'
    +'<div class="etats">'+(actifs.length?actifs.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'. Condition : '+e.cond+'.')+'>'+e.nom+'</span>').join(''):'<span class="note" style="margin:0">Aucun état actif avec ces titulaires.</span>')+'</div>'
    +(()=>{const st=actifs.find(e=>e.fam);if(!st)return'';const F={Cogneur:'cogneurs',Coureur:'coureurs',Passeur:'passeurs'};const bat=BAT[st.fam],craint=Object.keys(BAT).find(k=>BAT[k]===st.fam);return'<p class="note" style="margin:6px 0 0">Style '+F[st.fam]+' : avantage face à une équipe de '+F[bat]+', difficultés face à une équipe de '+F[craint]+'.</p>'})()
    +'<details class="regles"><summary>Tous les états d\'équipe et leurs conditions</summary><ul>'+ETATS.filter(etatVu).map(e=>'<li class="'+(ids.has(e.id)?'actif':'')+'"><b>'+e.nom+(ids.has(e.id)?' · actif':'')+'</b><span>'+e.cond+' : '+e.effet+'.</span></li>').join('')+'</ul></details>'
    +'<details class="regles"><summary>Peuples : atouts, faiblesses, alliés et rivaux</summary><ul>'+RACE_IDS.map(k=>'<li><b>'+RACES[k].pl+'</b><span>'+esc(ficheRace(k).replace(RACES[k].pl+'. ',''))+'</span></li>').join('')+'</ul></details>'
    +'<details class="regles"><summary>Conseils de composition</summary><ul>'
    +'<li><b>La base</b><span>Six titulaires : 3 cogneurs, 2 coureurs, 1 passeur. Ou, si vous en avez un, 1 pilier, 2 cogneurs, 2 coureurs, 1 passeur. Sans cogneur, coureur ou passeur, vous prenez un malus de 8 à 10 %.</span></li><li><b>Le pilier</b><span>Facultatif. '+POSTES.Pilier.role.replace(/'/g,'’')+' Il prend en général la place d\'un cogneur.</span></li>'
    +'<li><b>Le pari du sang pur</b><span>6 titulaires du même peuple : +8 % partout. Simple et fort, mais vous héritez de toutes les faiblesses du peuple (des elfes purs se cassent vite, des nains purs n\'avancent pas).</span></li>'
    +'<li><b>Le jeu des alliances</b><span>Mélangez des alliés pour cumuler les petits bonus : un humain avec un nain et un elfe active la Vieille alliance et le Pacte de l\'Ouest. Un orque, un gobelin et un elfe noir activent la Horde et les Coups tordus.'+(typeof PEUPLES_EN_PAUSE!=='undefined'&&PEUPLES_EN_PAUSE.includes('halfelin')?'':' Un nain titulaire et un halfelin, même sur le banc, font le Banquet.')+'</span></li>'
    +'<li><b>Bric et broc</b><span>'+bonusTxt('bric')+'</span></li>'
    +'<li><b>Les rivalités</b><span>Elfe et elfe noir, nain et orque, nain et gobelin se gênent sur le terrain. Évitez-les, ou alignez un humain médiateur.</span></li>'
    +'<li><b>Les formations</b><span>4 cogneurs (Mur de brutes) pour un plan Mur défensif ; 3 coureurs (Jambes de feu) pour le Jeu au sol ; 2 passeurs (Jeu léché) pour le Jeu aérien.</span></li>'+LI_STYLES+'</ul></details>'
    +'<details class="regles"><summary>Le rôle de chaque poste</summary><ul>'+POSTE_IDS.map(po=>'<li><b>'+po+'</b><span>'+POSTES[po].role+'</span></li>').join('')+'</ul></details>';
}
/* 18/12 (MAJ inter saison 1-2, étape 4) : la draft des espoirs, à l'intersaison. On touche un espoir pour l'ajouter à sa liste de vœux (dans l'ordre), on retouche pour le retirer. */
function blocEspoirs(){const D=S.draftE;if(!D||D.fini||!D.vivier)return'';const moi=moiT();const rang=D.ordre.indexOf(moi.id);if(rang<0)return'';
  const L=D.listes&&D.listes[moi.id],passe=L==='passe',V=Array.isArray(L)?L:[];const nom=id=>{const T=S.teams.find(X=>X.id===id);return T?T.court:'?'};
  let h='<h3 style="margin:14px 0 6px">La draft des espoirs <small>'+(D.tours>1?'2 tours':'1 tour')+'</small></h3><div class="panneau espoirs">'
    +'<p class="note" style="margin-top:0">Des jeunes de 17 à 20 ans, encore verts mais pleins de potentiel. Le dernier du classement choisit en premier. Touchez des espoirs pour faire votre liste de vœux, dans l\'ordre (5 au plus) : à la reprise, vous recevrez le premier encore libre. Sans liste, votre intendant choisira pour vous (le meilleur potentiel au poste qui vous manque). Salaire d\'espoir : la moitié d\'un salaire normal.</p>'
    +'<p class="esp-ordre"><b>Ordre de choix</b> : '+D.ordre.map((id,k)=>'<span'+(id===moi.id?' class="moi"':'')+'>'+(k+1)+'. '+esc(nom(id))+'</span>').join(' ')+'</p>'
    +(effectifPlein(moi)?'<p class="note alerte">Effectif complet ('+MAX_EFFECTIF+' places) : libérez une place avant la reprise, sinon votre tour passera.</p>':'')
    +'<p class="esp-etat">'+(passe?'Vous passez votre tour.':V.length?'Vos vœux : '+V.map((id,k)=>{const p=D.vivier.find(x=>x.id===id);return(k+1)+'. '+(p?esc(p.nom):'?')}).join(' · '):'Pas encore de vœux.')+'</p>'
    +'<div class="esp-liste">'+D.vivier.map(p=>{const k=V.indexOf(p.id);return'<button class="esp'+(k>=0?' on':'')+'" data-act="espVoeu" data-id="'+p.id+'" aria-pressed="'+(k>=0)+'"><span class="esp-n">'+(k>=0?k+1:'')+'</span><img class="'+cad(p)+'" alt="" src="'+img(p.race,p.tete)+'"><span class="esp-c"><b>'+esc(p.nom)+'</b><small>'+p.poste+' · '+nomPeuple(p)+' · '+p.age+' ans</small><small>Note au poste '+notePoste(p)+' · potentiel '+etoiles(etoilesPot(marge(p)))+'</small></span></button>'}).join('')+'</div>'
    +'<div class="actions"><button class="discret" data-act="espPasse">'+(passe?'Finalement, je choisis':'Passer mon tour')+'</button>'+(V.length?'<button class="discret" data-act="espVider">Vider ma liste</button>':'')+'</div></div>';
  return h}
function voeuEspoir(act,id){const D=S.draftE,moi=moiT();if(!D||D.fini)return null;D.listes=D.listes||{};let L=D.listes[moi.id];
  if(act==='espPasse'){if(L==='passe')delete D.listes[moi.id];else D.listes[moi.id]='passe';return D.listes[moi.id]||null}
  if(act==='espVider'){delete D.listes[moi.id];return null}
  L=Array.isArray(L)?L.slice():[];const k=L.indexOf(id);if(k>=0)L.splice(k,1);else if(L.length<ESPOIRS.voeux)L.push(id);if(L.length)D.listes[moi.id]=L;else delete D.listes[moi.id];return D.listes[moi.id]||null}
/* 18/12 (MAJ inter saison 1-2, étape 5) : le stage de cohésion en duo ou en trio */
let cohSel=[];
function blocCohesion(){if(typeof stageCohesion!=='function'||COHESION_EN_PAUSE||S.phase!=='saison')return'';const moi=moiT();const J=moi.joueurs.filter(p=>!p.mort&&!p.temp&&!p.pret&&!p.mercenaire);
  cohSel=cohSel.filter(id=>J.some(p=>p.id===id));const n=cohSel.length,prix=COHESION.prix[n]||COHESION.prix[2];const c=G(S,moi).cohesionJ,attend=c&&c.s===S.saison&&(S.jour||0)-c.j<COHESION.periode;
  const err=n>=2?cohesionRefus(S,moi,cohSel):null;
  return'<details class="regles cohesion"><summary>Stage de cohésion <small>duo ou trio · '+COHESION.prix[2]+' à '+COHESION.prix[3]+' po</small></summary>'
    +'<p class="note" style="margin-top:6px">Envoyez 2 ou 3 joueurs en stage ensemble : ils manquent l\'entraînement de la semaine (pas le match) et reviennent plus soudés (camaraderie en hausse, tout le vestiaire en profite un peu, de quoi dégeler un vestiaire glacial ; souvent, ils deviennent inséparables). Une fois sur six, ça tourne mal et deux d\'entre eux reviennent brouillés. Un stage tous les '+COHESION.periode+' matchs.</p>'
    +(attend?'<p class="note alerte">Prochain stage possible dans '+pl(COHESION.periode-((S.jour||0)-c.j),'match')+'.</p>':'<div class="coh-liste">'+J.map(p=>{const on=cohSel.includes(p.id),ko=p.cohesion>0||p.enStage;return'<button class="coh'+(on?' on':'')+'" data-act="cohSel" data-id="'+p.id+'" aria-pressed="'+on+'"'+(ko?' disabled':'')+'><img class="'+cad(p)+'" alt="" src="'+img(p.race,p.tete)+'"><span>'+esc(p.nom.split(' ')[0])+'</span></button>'}).join('')+'</div>'
      +(err?'<p class="note alerte">'+esc(err)+'</p>':'')+'<div class="actions"><button class="discret or" data-act="cohGo"'+(n<2||err?' disabled':'')+'>'+(n<2?'Choisissez 2 ou 3 joueurs':'Envoyer en stage ('+prix+' po)')+'</button></div>')+'</details>'}
/* 18/12 (MAJ inter saison 1-2, étape 6, corrigée) : le Cimetière du Wood Bowl. Tant que Krom dort : un cimetière, des épitaphes, rien d'autre.
   Après son réveil : le serviteur de Krom relève les morts (morts-vivants au mercato suivant). */
function blocCimetiere(){const C=S.cimetiere||[];const vivants=typeof mvActifs==='function'&&mvActifs(S);if(!C.length&&!vivants)return'';const N=S.necro;
  return'<section class="bloc"><details class="panneau cimetiere"><summary><b>Le Cimetière</b> <small>'+pl(C.length,'tombe')+'</small></summary>'
    +(vivants?'<p class="note" style="margin-top:6px">Depuis que Krom s\'est réveillé, '+esc(NECRO.nom)+', son serviteur, fait le tour des tombes avec sa lanterne : les morts se relèvent et passent au mercato suivant en morts-vivants. Leur ancien club les reprend '+Math.round(NECRO.rabais*100)+' % moins cher.</p>'+(N&&N.log&&N.log.length?'<p class="note">'+esc(N.log[0].t)+'</p>':'')
      :'<p class="note" style="margin-top:6px">Ici reposent les joueurs et joueuses tombés sur les pelouses de la ligue. Le fossoyeur a des ampoules, le marbrier une résidence secondaire.</p>')
    +(C.length?'<div class="tombes">'+C.slice().reverse().map(c=>'<div class="tombe'+(c.releve?' releve':'')+'"><img class="mort" alt="" src="'+img(c.p.race,c.p.tete)+'"><div><b class="barre">'+esc(c.p.nom)+'</b><small>'+esc(c.clubNom)+' · saison '+c.s+', journée '+c.j+(c.releve&&vivants?' · <span class="mv">tombe vide</span>':'')+'</small><i>'+esc(c.ep)+'</i></div></div>').join('')+'</div>':'<p class="note">Personne n\'est encore tombé. Le fossoyeur s\'ennuie.</p>')
    +'</details></section>'}
/* 21/12 (Juju, lisibilité) : l'intersaison EN ÉTAPES repliables, comme le match : la loi, le bilan, les arrivées, les espoirs,
   les contrats, la philosophie (AVANT le bouton), puis « Lancer la saison ». Une seule étape ouverte d'office : la première qui attend un choix. */
function blocInter(){
  const moi=moiT();const I=S.inter||{hausses:[],faits:0,journal:[]};
  const lu=S.gazettes.length&&S.gazettes[S.gazettes.length-1].final;
  const ET=[];
  if(!S.enLigue&&S.loisChoix&&S.loisChoix.length)ET.push({k:'loi',t:'La loi de la saison',res:'à choisir parmi '+S.loisChoix.length,todo:true,
    corps:'<p class="note" style="margin:0 0 6px">Le Conseil de la Ligue vous laisse choisir :</p>'+S.loisChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="loi" data-v="'+k+'"><b>'+esc(LOIS[k].nom)+'</b><br><small>'+esc(LOIS[k].effet)+'</small></button>').join('')});
  {let c='',n=0;
    if(I.mouv&&I.mouv.k!=='reste'){const mv=I.mouv;n++;c+='<div class="encadre mouv '+mv.k+'"><b>'+({monte:'Montée en '+DIVS[mv.vers].nom+' !',descend:'Descente en '+DIVS[mv.vers].nom,sacre:'Champions du Grand Bol de Bois !'}[mv.k])+'</b><p class="note" style="margin:4px 0 0">'+(mv.k==='monte'?'Nouveaux adversaires, plus forts. Le marché propose de meilleurs joueurs et les recettes augmentent.':mv.k==='descend'?'Des adversaires plus abordables pour reprendre confiance.':'Le trophée suprême est à vous.')+'</p>'
      +(mv.k==='monte'?CACHE_IDS.filter(k=>CACHE[k].div===mv.vers&&(S.divMax||4)===mv.vers).map(k=>'<p class="note revele"><b>Nouveau : le '+CACHE[k].nom.toLowerCase()+' de chaque joueur est révélé.</b> '+CACHE[k].desc+' Regardez la fiche de vos joueurs.</p>').join(''):'')+'</div>'}
    if(S.annonceEchelle&&typeof BREVE_ECHELLE!=='undefined'){n++;c+='<p class="note revele"><b>Nouvelle échelle des cadres</b> : '+esc(BREVE_ECHELLE.replace(/^Nouvelle échelle des cadres : /,''))+'</p>'} /* 18/12 : MAJ inter saison 1-2 */
    const ca=I.carriere;
    if(ca){
      if(ca.retraites.length){n+=ca.retraites.length;c+='<div class="encadre jubile"><b>Jubilé</b>'+ca.retraites.map(r=>'<p style="margin:4px 0 0"><b>'+esc(r.nom)+'</b> raccroche les crampons à '+r.age+' ans, après '+pl(r.matchs,'match')+' et '+pl(r.buts,'but')+'. Le public l\'ovationne (+2 de ferveur). Son portrait rejoint le mur des légendes.</p>').join('')+'</div>'}
      if(ca.annonces.length){n++;c+='<p class="note"><b>Dernière saison annoncée</b> : '+ca.annonces.map(a=>esc(a.nom)+' ('+a.age+' ans)').join(', ')+'. Ils partiront à la fin de la saison prochaine : préparez la relève.</p>'}
      if(ca.anciensStaff&&ca.anciensStaff.length)c+='<p class="note revele"><b>Promesse tenue</b> : '+ca.anciensStaff.map(esc).join(' ; ')+'.</p>';
      if(ca.declins.length){n++;c+='<details class="regles"><summary>Le poids des ans <small>('+ca.declins.length+')</small></summary><ul>'+ca.declins.map(d=>'<li><b>'+esc(d.nom)+' ('+d.age+' ans)</b><span>'+Object.entries(d.perte).map(([k,n2])=>ENTR[k].court+' −'+n2).join(', ')+'</span></li>').join('')+'</ul></details>'}
    }
    if(I.partis&&I.partis.length){n++;c+='<p class="note">Fin de contrat : '+I.partis.map(esc).join(', ')+'.</p>'}
    c+='<p style="margin:8px 0 0"><button class="discret" data-act="vue" data-v="gazette">'+(lu?'Relire':'Lire')+' le bilan dans la gazette</button></p>';
    ET.push({k:'bilan',t:'Le bilan de la saison',res:(lu?'gazette lue':'la gazette du bilan')+(n?' · '+pl(n,'nouvelle'):''),corps:c})}
  if(I.arrivees&&I.arrivees.length)ET.push({k:'arr',t:'Ça bouge au club',res:pl(I.arrivees.length,'réponse attendue','réponses attendues'),todo:true,corps:I.arrivees.map((a,k)=>{const dep=a.k==='depart';const tag={legende:'Légende',migrant:'Transfuge',curieux:'Candidat spontané',depart:'Demande de départ',joker:'Joker de la Cuillère',loterie:'Loterie des jeunes'}[a.k];
    return'<div class="carte arrivee '+a.k+'" style="margin-bottom:8px">'+vignette(a.p,dep?moiT().couleur:'#7a6650')+'<div style="min-width:0"><span class="puce '+(a.k==='legende'?'trait':dep?'alerte':'gain')+'">'+tag+'</span> <button class="nom" data-act="fiche" data-id="'+a.p.id+'">'+esc(a.p.nom)+'</button><div class="puces">'+puces(a.p)+'</div>'+jaugesJoueur(a.p)+(dep?'':chezVous(a.p))+'<p style="font-size:14px;margin:6px 0 0">'+esc(a.texte)+'</p>'
      +'<p class="note" style="margin:4px 0 0">'+(dep?'Le laisser partir vous rapporte '+a.indem+' po. Le retenir le fera bouder un moment.':(a.prime?'Prime de signature : '+a.prime+' po, puis ':'Sans prime, puis ')+(a.k==='migrant'?a.p.sal:salaire(a.p))+' po par match.')+'</p>'
      +'<div class="seg" style="margin-top:8px"><button data-act="arrivee" data-v="1" data-id="'+k+'">'+(dep?(a.p.sexe==='f'?'La laisser partir':'Le laisser partir'):(a.p.sexe==='f'?'L\'engager':'L\'engager'))+'</button><button data-act="arrivee" data-v="0" data-id="'+k+'">'+(dep?(a.p.sexe==='f'?'La retenir':'Le retenir'):'Refuser')+'</button></div></div></div>'}).join('')});
  {const esp=blocEspoirs();if(esp){const D=S.draftE,L0=D.listes&&D.listes[moi.id];ET.push({k:'esp',t:'La draft des espoirs',res:L0==='passe'?'vous passez votre tour':Array.isArray(L0)&&L0.length?pl(L0.length,'vœu'):'pas encore de vœux',todo:!L0,corps:esp.replace(/^<h3[^>]*>[\s\S]*?<\/h3>/,'')})}}
  {let c='',n=0;
    if(I.vedettes&&I.vedettes.length){n+=I.vedettes.length;c+='<div class="alerte-bloc" style="margin:0 0 8px"><b>Vos vedettes réclament leur part du titre.</b> '+I.vedettes.map(esc).join(', ')+' demandent '+Math.round(AUGMENT.k*100)+' % de plus sur leur salaire, en plus de la révision. Payez, ou mettez-les sur la liste des transferts.</div>'} /* LABO (15/12) */
    if(I.hausses.length){n+=I.hausses.length;c+='<ul class="raisons">'+I.hausses.map(x=>'<li><b>'+esc(x.nom)+'</b> : '+x.avant+' → '+x.apres+' po par match'+(x.titre?' (part du titre)':'')+'</li>').join('')+'</ul>'}
    c+='<p class="note">Échanges avec les autres clubs : '+I.faits+' sur '+MAX_ECHANGES+'.'+(I.journal.length?' '+I.journal.map(esc).join(' · '):'')+' '+(S.sponsor?'Sponsor : <b>'+esc(sponsorDe(S.sponsor).nom)+'</b>.':'Pas encore de sponsor pour la saison.')+' De nouveaux candidats à l\'encadrement se présentent.</p><div class="ligne-boutons"><button class="discret" data-act="vue" data-v="marche">Bourse aux échanges</button><button class="discret" data-act="vue" data-v="club">Sponsor et encadrement</button></div>';
    ET.push({k:'contrats',t:'Contrats, échanges, sponsor',res:(n?pl(n,'contrat revu','contrats revus')+' · ':'')+(S.sponsor?'sponsor choisi':'sponsor à choisir'),corps:c})}
  if(!S.enLigue&&!S.multi){const cur=PHILOS[S.philo];ET.push({k:'philo',t:'La philosophie du club',res:cur?esc(cur.nom):'aucune pour l\'instant',corps:'<p class="note" style="margin-top:0">Un choix de fond pour toute la saison, avec un avantage et un prix.</p><div class="philos">'
    +Object.keys(PHILOS).map(k=>{const P0=PHILOS[k];return'<button data-act="philo" data-v="'+k+'" aria-pressed="'+(S.philo===k)+'"><b>'+P0.nom+'</b><span class="plus">'+P0.effet+'</span><span class="moins">'+P0.prix+'</span></button>'}).join('')
    +'<button data-act="philo" data-v="" aria-pressed="'+(!S.philo)+'"><b>Sans philosophie</b><span>Ni avantage, ni prix.</span></button></div>'})}
  const premier=(ET.find(e=>e.todo)||{}).k;
  let h=boutonTiroir()+'<section class="bloc inter-b"><h2>Intersaison <small>avant la saison '+(S.saison+1)+'</small></h2><div class="effectif-photo" aria-label="Votre effectif">'+moi.joueurs.filter(p=>!p.temp).slice(0,14).map(p=>'<button data-act="fiche" data-id="'+p.id+'" title="'+esc(p.nom)+'"><img class="'+cad(p)+'" alt="'+esc(p.nom)+'" src="'+img(p.race,p.tete)+'"></button>').join('')+'</div>'
    +'<div class="inter-etapes">'+ET.map((e,i)=>'<details class="panneau inter-et'+(e.todo?' a-faire':'')+'" data-et="'+e.k+'"'+(e.k===premier?' open':'')+'><summary><span class="ie-n">'+(i+1)+'</span><span class="ie-t"><b>'+e.t+'</b><small>'+e.res+'</small></span></summary><div class="ie-c">'+e.corps+'</div></details>').join('')+'</div>';
  h+='<button class="gros" data-act="lancer"'+(moi.joueurs.length<MIN_EFFECTIF?' disabled':'')+'>Lancer la saison '+(S.saison+1)+'</button>';
  if(moi.joueurs.length<MIN_EFFECTIF)h+='<p class="note alerte">Il vous faut au moins 6 joueurs : recrutez au marché.</p>';
  return h+'</section>';
}
function vueVestiaireAncien(){
  const moi=moiT();let h='';
  h+=vestiaireHTML();
  if(S.evt)h+='<section class="bloc"><h2>Rebondissement</h2><div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(S.evt.titre)+'</div>'+(S.evt.k==='krom'?'<div class="krom-revele"><div class="c80 legendaire mythique divin" style="--c:#1f6b3a"><div class="haut"><span class="marque">✦ DIVIN ✦</span><span class="peuple">Dieu du Wood Bowl</span></div><img alt="Portrait de Krom" src="img/leg/krom.jpg"></div></div>':S.evt.p&&S.evt.p.nom?'<div class="carte" style="margin-top:10px;box-shadow:none">'+vignette(S.evt.p,'#7a6650')+'<div style="min-width:0"><b>'+esc(S.evt.p.nom)+'</b><div class="puces">'+puces(S.evt.p)+'</div>'+jaugesJoueur(S.evt.p)+'</div></div>':'')+'<p style="margin-top:10px">'+esc(S.evt.texte)+'</p><div class="seg" style="margin-top:10px"><button data-act="evt" data-v="1">'+esc(S.evt.oui)+'</button>'+(S.evt.non?'<button data-act="evt" data-v="0">'+esc(S.evt.non)+'</button>':'')+'</div></div></section>';
  if(moi.or<0||moi.joueurs.length<6){const cs=[];
    if(moi.joueurs.length<7)cs.push('Signez un <b>jeune du pays</b> au marché : gratuit, 1 po par match, et il progresse vite.');
    if(pretPossible(S,moi))cs.push('La <b>ligue</b> (onglet Club) avance '+PRET.montant+' po sans intérêts, remboursés '+PRET.parVictoire+' po après chaque victoire seulement.');
    if(coutStaff(moi)>=8)cs.push('Votre encadrement coûte '+coutStaff(moi)+' po par match : un membre moins cher, ou aucun, soulagera la caisse.');
    const cher=moi.joueurs.slice().sort((a,b)=>b.sal-a.sal)[0];if(cher&&cher.sal>=6&&moi.joueurs.length>NB_TIT)cs.push('<b>'+esc(cher.nom)+'</b> coûte '+cher.sal+' po par match : le renvoyer rapporte '+Math.round(valeur(cher)*.4)+' po.');
    cs.push('Jouez « Prudent » : moins de blessés et de cartons chez vous.');
    h+='<section class="bloc"><div class="alerte-bloc"><b>Plan de survie</b><ul style="margin:6px 0 0;padding-left:18px">'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ul></div></section>'}
  if(moi.or<0)h+='<section class="bloc"><div class="alerte-bloc"><b>Les '+glo('Huissiers','huissiers')+' sont à la porte.</b> Caisse dans le rouge : plus de recrutement, d\'embauche ni de pot-de-vin (les jeunes du pays restent possibles). Sous '+DETTE_MAX+' po, ils vendent un joueur d\'office.</div></section>';
  if(S.phase==='inter')h+=blocInter()+'' /* 15/12 : vote et bilan retirés */; /* 15/12 : vote et bilan en essai */
  else{
    const{adv,dom}=prochainMatch(S);const rang=rangDe(S,adv.id);
    h+='<section class="bloc"><h2>Prochain match <small>'+(dom?'à domicile':"à l'extérieur")+'</small></h2><div class="panneau affiche"><div class="duel-blasons">'+(dom?blason(moi,40)+'<b>VS</b>'+blason(adv,40):blason(adv,40)+'<b>VS</b>'+blason(moi,40))+'</div><div class="duel">'+(dom?esc(moi.court)+' – '+adv.court:adv.court+' – '+esc(moi.court))+'</div>'
      +'<p><b>'+adv.nom+'</b>, '+rang+(rang===1?'er':'e')+' de la ligue. '+adv.rep+styleClub(adv)+(adv.cador&&!S.multi&&!S.enLigue?' <b>Un cador de la division</b> : mieux entouré, il se renforce chaque été et joue plus malin.':'')+'</p><button class="discret" data-act="club" data-id="'+adv.id+'" style="margin-top:8px">Observer cette équipe</button>'+rapportHTML(adv)+'</div></section>';
    const c=S.choix;const potOk=moi.or>=coutPot(moi,S)&&!huissiers(S);const r=S.rapport;
    const cible=onzeDe(adv).tit;
    h+='<section class="bloc"><h2>Vos ordres</h2><div class="panneau choix">'+blocChances()
      +'<div><span class="t">Consigne de match</span><div class="seg">'+['prudent','normal','brutal'].map(k=>'<button data-act="consigne" data-v="'+k+'" aria-pressed="'+(c.consigne===k)+'">'+k.charAt(0).toUpperCase()+k.slice(1)+(r&&r.conseil===k?' ★':'')+'</button>').join('')+'</div><p class="effet">'+CONSIGNES[c.consigne]+(r?' ★ = conseil du stratège.':'')+'</p></div>'
      +'<div><span class="t">Plan de jeu</span>'+blocTactiques(c,r)
        +'<details class="regles"><summary>Qui bat qui ?</summary><p class="note" style="margin:6px 0 0">Chaque plan en bat deux et en craint deux ; celui qui contre prend l\'avantage, d\'autant plus qu\'il maîtrise son plan. Le cercle : Jeu au sol → bat la Contre-attaque → qui bat le Pressing → qui bat le Jeu aérien → qui bat le Mur défensif → qui bat le Jeu au sol. L\'étoile : Jeu au sol → bat le Pressing → qui bat le Mur défensif → qui bat la Contre-attaque → qui bat le Jeu aérien → qui bat le Jeu au sol. « Équilibré » ne gagne ni ne perd contre ces cinq plans. Votre stratège peut deviner le plan adverse.</p></details></div>'
      +'<div><span class="t">Marquage individuel</span><select data-act="marque" aria-label="Joueur adverse à marquer"><option value="">Personne</option>'+adv.joueurs.filter(p=>dispo(p)&&!p.temp).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id)||puissance(b)-puissance(a)).map(p=>'<option value="'+p.id+'"'+(c.marque===p.id?' selected':'')+'>'+(dangerDe(p.id)?CRANE.repeat(dangerDe(p.id))+' ':'')+esc(p.nom)+' · '+p.poste.toLowerCase()+' · '+pl(p.sb,'but')+(r&&r.menace===p.id?' ★':'')+'</option>').join('')+'</select>'+(c.marque?blocMarqueur(moi,c):'')+'<p class="effet">'+(c.marque?'Un marqueur rapide et costaud gêne plus son homme, mais n\'attaque presque plus.':c.marque?'Le joueur marqué perd environ '+Math.round((1-kk(moi,'strat','marquage'))*100)+' % d\'efficacité ; votre attaque perd 3 %.':'Collez un joueur aux basques du meilleur adversaire. Plus votre stratège est bon, plus le marquage est serré.')+'</p></div>'
      +'<div><span class="t">Arbitre</span><div class="seg"><button data-act="pot" data-v="0" aria-pressed="'+(!c.pot)+'">Honnête</button><button data-act="pot" data-v="1" aria-pressed="'+(!!c.pot)+'" '+(potOk?'':'disabled')+'>Pot-de-vin ('+coutPot(moi,S)+' po)</button></div><p class="effet">'+(c.pot?"L'arbitre gardera ses cartons en poche, et sifflera peut-être en votre faveur. Petit risque de scandale.":potOk?'Vos fautes seront jugées normalement.':huissiers(S)?'Les huissiers surveillent votre caisse : pas de pot-de-vin.':'Caisse trop maigre pour corrompre qui que ce soit.')+'</p></div>'
      +'</div></section>';
  }
  h+='<section class="bloc"><h2>Composition <small>selon vos 6 titulaires</small></h2><div class="panneau">'+blocEtats(moi)+'</div></section>';
  const{tit,reste}=onzeDe(moi);const marques=places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire));const valides=places(moi.joueurs.filter(dispo));
  const out=moi.joueurs.filter(p=>!dispo(p));const ent=S.phase==='saison';
  h+='<section class="bloc"><h2>Effectif <small>'+moi.joueurs.length+' joueurs · '+Math.min(5,tit.length)+' titulaires</small></h2>';
  h+='<div class="tous"><button class="discret or" data-act="auto" title="Choisit 6 titulaires équilibrés : un joueur de métier à chaque place si possible, les plus en forme et les plus forts.">Composition automatique</button></div>';
  if(ent)h+='<div class="tous"><span>Entraînement de tous :</span>'+Object.keys(ENTR).map(k=>'<button data-act="entr-tous" data-v="'+k+'">'+ENTR[k].nom+'</button>').join('')+'</div>';
  h+='<div class="effectif">'+tit.slice().sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste)||puissance(b)-puissance(a)).map(p=>carteJoueur(p,moi,0,0,ent)).join('')
    +(reste.length?'<p class="soustitre">Banc, dans l\'ordre d\'entrée en jeu</p>'+reste.map((p,i)=>carteJoueur(p,moi,i+1,reste.length,ent)).join(''):'')
    +(out.length?'<p class="soustitre">Indisponibles</p>'+out.map(p=>carteJoueur(p,moi,0,0,ent)).join(''):'')+'</div>'+blocAttente(moi);
  if(ent){
    if(marques<5&&valides>=5)h+='<p class="note alerte">Vous n\'avez rempli que '+fmtPlaces(marques)+' places sur 6 : les premiers du banc complètent l\'équipe.</p>';
    if(valides<NB_TIT){const ae=alerteEffectif();h+='<p class="note alerte">'+(ae?ae.t+' <span class="ligne-boutons">'+ae.b+'</span>':'Moins de 6 joueurs disponibles : des stagiaires compléteront l\'équipe.')+'</p>'}
    if(marques>NB_TIT+EPS_PL)h+='<p class="note alerte">Trop de titulaires désignés : seuls les 6 meilleurs débuteront. Retirez-en un.</p>';
    h+='<p class="note">L\'entraînement de chaque joueur est gardé d\'une semaine à l\'autre. La barre claire derrière chaque note montre son plafond : plus on s\'en approche, plus les progrès ralentissent.</p>';
    h+='<button class="gros" data-act="jouer">Jouer la journée '+(S.jour+1)+'</button>';
  }
  return h+'</section>';
}
/* ================= GAZETTE : un journal qu'on feuillette, page par page ================= */
let pageG=0,sensG=0;
/* la carte de l'homme ou de la femme du match, façon vignette de journal */
function carteHomme(h){
  if(!h)return'';const p=h.perf||{};const faits=[];if(p.b)faits.push(pl(p.b,'but'));if(p.pd)faits.push(pl(p.pd,'passe décisive','passes décisives'));if(p.sort)faits.push(pl(p.sort,'adversaire sorti','adversaires sortis'));
  return'<div class="homme-carte'+(h.moi?' moi':'')+'"><div class="hc-photo" style="--c:'+(h.couleur||'#333')+'">'+(h.tete||h.race?'<img alt="" src="'+img(h.race,h.tete)+'">':'')+'</div>'
    +'<div class="hc-txt"><small>'+(h.f?'Femme':'Homme')+' du match</small><b>'+esc(h.nom)+'</b><span>'+(h.poste?h.poste.toLowerCase()+' · ':'')+esc(h.club)+'</span><span class="hc-note">'+fr(h.note)+' / 10'+(faits.length?' · '+faits.join(', '):'')+'</span></div></div>';
}
/* LABO : ce qui est en jeu la semaine prochaine (pour donner envie de rejouer) */
/* LABO : un conseil par semaine pendant la première saison, une notion à la fois */
const CONSEILS=[
  ['La forme','Un joueur sous 50 de forme joue moins bien et se blesse plus. Faites tourner : le banc entre dans l\'ordre que vous avez choisi.','vestiaire:equipe','Équipe'],
  ['Les plans de jeu','Chaque plan en bat un autre, comme pierre-feuille-ciseaux. Un stratège devine le plan adverse et marque son conseil d\'une étoile.','vestiaire:match','Match'],
  ['L\'entraînement','Chaque joueur travaille une note. Le conseil du coach vise la note la plus utile à son poste ; les jeunes progressent plus vite.','vestiaire:entrainement','Entraînement'],
  ['L\'encadrement','Préparateur, chineur, stratège : chacun coûte un salaire mais rapporte sur la durée. Le préparateur est souvent le premier à prendre.','club:staff','Encadrement'],
  ['Le marché','Regardez le potentiel (étoiles) autant que les notes : un jeune à 4 étoiles devient vite meilleur qu\'un vieux briscard.','marche','Marché'],
  ['La consigne','Trois identités, sans pierre-feuille-ciseaux : la prudente protège (moins de blessés, défense, attaque timide), la normale équilibre (un peu plus de maîtrise du ballon), la brutale fait mal (blessés en face, cartons, fatigue). Brutale contre des frêles ou en outsider ; normale contre les nains et les orques ; prudente pour garder une avance.','vestiaire:match','Match'],
  ['Les signatures','Certaines compositions révèlent une signature, le style d\'un club : 2 elfes, 2 orques, 2 piliers, 2 passeurs, un bric et broc de peuples… Adoptez-la dans l\'album pour la jouer.','vestiaire:match','Match'],
  ['L\'argent','Les salaires augmentent quand les joueurs progressent. 7 ou 8 joueurs suffisent souvent : un gros effectif coûte cher.','club:finances','Finances'],
  ['La fin de saison','Les deux premiers montent, le dernier descend. Le président juge sur son objectif, pas sur le titre.','ligue','Classement']];
function conseilSemaine(){if(S.enLigue||S.saison!==1||modeExpertVeteran())return'';const c=CONSEILS[(S.jour||1)-1];if(!c)return'';
  const[a,b2]=c[2].split(':');return'<div class="encadre conseil-sem"><h3>Le conseil de la semaine : '+c[0]+'</h3><p>'+c[1]+'</p><button class="discret" data-act="'+(b2?'sous-vue':'vue')+'" data-v="'+(b2?c[2]:a)+'">'+c[3]+' ›</button></div>'}
const modeExpertVeteran=()=>{try{return Object.keys(medaillesGagnees()).length>=8}catch(e){return false}};
function semaineProchaine(){const pm=S&&prochainMatch(S,moiT());if(!pm)return'';const moi=moiT(),A=pm.adv,cl=classement(S),r=rangDe(S,moi.id),ra=rangDe(S,A.id);
  const L=[];const ecart=A.pts-moi.pts;
  if(ra===1&&r!==1)L.push('Vous recevez le chef : '+(ecart<=3?'une victoire vous met à sa hauteur.':'l\'occasion de le freiner.'));
  else if(r===1)L.push(ecart>=-3?'Vous êtes premier, mais '+esc(A.court)+' n\'est qu\'à '+pl(-ecart,'point')+'.':'Premier, vous devez tenir votre rang face à un '+ra+'e.');
  else if(Math.abs(ecart)<=3)L.push('Un concurrent direct : '+pl(Math.abs(ecart),'point')+' d\'écart au classement.');
  else L.push(ecart>0?'Un gros morceau : '+pl(ecart,'point')+' d\'avance sur vous.':'Sur le papier, un match à votre portée.');
  const H=(S.hist||[]).filter(h=>(h.d===moi.id&&h.e===A.id)||(h.d===A.id&&h.e===moi.id));const dh=H[H.length-1];
  if(dh){const nous=dh.d===moi.id?dh.sc[0]:dh.sc[1],eux=dh.d===moi.id?dh.sc[1]:dh.sc[0];L.push(nous<eux?'Ils vous avaient battus '+eux+'–'+nous+' : revanche à prendre.':nous>eux?'Vous les aviez battus '+nous+'–'+eux+'.':'Dernier match : '+nous+'–'+eux+'.')}
  const o=S.objPres;if(o&&o.s===S.saison&&!o.fait)L.push('Objectif du président : '+esc(o.txt)+' Vous êtes '+r+(r===1?'er':'e')+'.');
  const rest=(S.po?S.po.debut:S.calendrier.length)-S.jour;if(rest>=1&&rest<=3)L.push(rest===1?'Dernière journée de la saison !':'Plus que '+rest+' journées.');
  return'<div class="encadre semaine"><h3>La semaine prochaine</h3><p class="sp-aff"><b>'+esc(moi.court)+'</b> '+(pm.dom?'reçoit':'va chez')+' <b class="sp-adv" style="--c:'+A.couleur+'">'+esc(A.nom)+'</b> ('+ra+(ra===1?'er':'e')+')</p><ul>'+L.map(l=>'<li>'+l+'</li>').join('')+'</ul><button class="gros" data-act="preparer">Préparer le match</button></div>'}
function tournantHTML(x){if(!x||!x.t)return'';return'<div class="tournant '+(x.pour?'pour':'contre')+'"><span class="tq-tag">Le tournant du match</span><p class="tq-t">'+esc(x.t)+'</p><p class="tq-pts">'+esc(x.tag)+'</p>'+(x.lecon?'<p class="tq-lecon"><b>La prochaine fois :</b> '+esc(x.lecon)+'</p>':'')+'</div>'}
/* LABO : la page des playoffs (tableau, résultats, palmarès final) */
/* 15/12 : la médaille de la saison passée, à côté du nom du club */
/* 16/12 (Juju) : la médaille du Traînaillon 🐌, affichée toute la saison suivante */
const escargotHTML=T=>T&&T.escargot&&S&&T.escargot===S.saison-1?' <span class="escargot"'+aide('Médaille du Traînaillon (saison '+T.escargot+') : le club a souvent fait attendre les autres pour valider.')+'>🐌</span>':'';
const medailleHTML=T=>escargotHTML(T)+(()=>{const k=medailleDe(S,T);return k?' <span class="medaille" title="'+MEDAILLES_PO[k].nom+' de la Semaine du Gourdin (saison passée)">'+MEDAILLES_PO[k].ico+'</span>':''})();
function semaineGourdinHTML(po,fin){let h='';
  if(!po.tour)h+='<h2>Place à la Semaine du Gourdin !</h2><p class="chapo">La saison régulière est finie et '+esc(po.premier)+' repart avec le Bol de Bois. Mais rien n\'est fini : les quatre premiers se disputent le titre de champion de la Semaine du Gourdin, et les autres la Coupe de la Cuillère.'+(po.lanterne?' '+esc(po.lanterne)+' hérite de la Cuillère de bois, et de quoi repartir de plus belle.':'')+'</p>';
  const ligne=x=>'<li'+(x.moi?' style="font-weight:700"':'')+'><small>'+esc(x.lab)+'</small><br>'+esc(x.dom)+(x.score?' <b>'+x.score[0]+' – '+x.score[1]+'</b> ':' contre ')+esc(x.ext)+(x.v?' → <b>'+esc(x.v)+'</b>'+(x.pen?' (après prolongation)':''):'')+'</li>';
  if(po.res&&po.res.length)h+='<h3>Résultats</h3><ul class="po-liste">'+po.res.map(ligne).join('')+'</ul>';
  if(po.prochain&&po.prochain.length)h+='<h3>'+(po.tour?'Le dernier tour':'Le premier tour')+'</h3><ul class="po-liste">'+po.prochain.map(ligne).join('')+'</ul>';
  if(fin){h+='<h2>'+esc(fin.champion)+', champion de la Semaine du Gourdin !</h2><p class="chapo">Vainqueur en finale contre '+esc(fin.finaliste)+' (argent)'+(fin.bronze?', bronze pour '+esc(fin.bronze):'')+'. '+esc(fin.premier)+' garde son titre de premier de la ligue et le Bol de Bois.'+(fin.cuillere?' La Coupe de la Cuillère revient à '+esc(fin.cuillere)+'.':'')+(fin.lanterne?' Et '+esc(fin.lanterne)+', Lanterne rouge, repartira avec l\'esprit de revanche.':'')+'</p>';
    const m=fin.moi,L=[];if(m.champion)L.push('Médaille d\'or 🥇 : champions de la Semaine du Gourdin, +'+fin.primes.champion+' po, +3 de ferveur, et une offre privée de plus à chaque journée la saison prochaine.');if(m.finaliste)L.push('Médaille d\'argent 🥈 : +'+fin.primes.argent+' po et +2 de ferveur.');if(m.bronze)L.push('Médaille de bronze 🥉 : +'+fin.primes.bronze+' po et +1 de ferveur.');if(m.premier)L.push('Premier de la ligue : le Bol de Bois et +5 de ferveur.');if(m.cuillere)L.push('La Coupe de la Cuillère est à vous : +'+fin.primes.cuillere+' po.');
    if(m.lanterne)L.push('La Cuillère de bois : un trophée pour rire, une pépite, '+('trois joueurs « joker » à moitié prix à l\'intersaison (vous en prenez un), ')+'la priorité aux égalités d\'enchères jusqu\'à la 1re journée, et +5 % lors de votre premier match contre le premier de la ligue.');
    if(fin.pepite)L.push(fin.pepite);if(L.length)h+='<h3>Pour vous</h3><ul>'+L.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'}
  return h}
/* LABO : la une de la gazette en image, à partager sur le groupe (1080 × 1350, le format des réseaux) */
function uneCanvas(g){return new Promise(ok=>{
  const a=g.article||{},W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const cs=getComputedStyle(document.documentElement),v=(k,d)=>(cs.getPropertyValue(k)||d).trim(),FG=v('--gazette','Georgia'),FT=v('--article','Georgia'),FE=v('--etroit','Arial Narrow'),FX=v('--article','Georgia');
  const encre='#231a10',papier='#efe2c4',rouge='#9a2b1c';
  const lignes=(t,max,font)=>{x.font=font;const mots=String(t||'').split(/\s+/),L=[];let l='';mots.forEach(m=>{const e=l?l+' '+m:m;if(x.measureText(e).width>max&&l){L.push(l);l=m}else l=e});if(l)L.push(l);return L};
  const dessiner=photo=>{
    x.fillStyle=papier;x.fillRect(0,0,W,H);
    /* grain du papier */
    const r=hasardDe('une',g.saison,g.jour);for(let i=0;i<2600;i++){x.fillStyle='rgba(80,55,20,'+(r()*.07)+')';x.fillRect(r()*W,r()*H,1+r()*2,1+r()*2)}
    x.fillStyle=encre;x.textAlign='center';x.textBaseline='alphabetic';
    x.font='400 120px '+FG;x.fillText('L\'Écho du Gourdin',W/2,152,W-80);
    x.font='italic 30px '+FX;x.fillText('Le journal officiel du Wood Bowl, qui frappe avant de poser les questions',W/2,200,W-100);
    x.fillRect(50,226,W-100,6);x.fillRect(50,240,W-100,2);
    x.font='600 30px '+FE;x.textAlign='left';x.fillText(('SAISON '+g.saison+' · '+(g.amical?'MATCH AMICAL':g.po&&g.po.tour?'SEMAINE DU GOURDIN':'JOURNÉE '+g.jour)).toUpperCase(),56,282);
    x.textAlign='right';if(noelTheme())x.fillStyle='#9a2b1c';x.fillText(noelTheme()?'✦ ÉDITION DE NOËL ✦':'PRIX : 2 SOUS',W-56,282);x.fillStyle=encre;x.fillRect(50,300,W-100,2);
    /* le titre */
    x.textAlign='center';let y=385;const TL=lignes(a.titre,W-120,'700 68px '+FT).slice(0,3);TL.forEach(l=>{x.font='700 68px '+FT;x.fillText(l,W/2,y,W-100);y+=78});
    /* le score */
    y+=6;x.fillStyle=rouge;x.font='800 58px '+FE;x.fillText(String(a.score||'').toUpperCase(),W/2,y,W-100);x.fillStyle=encre;y+=34;
    
    x.fillRect(W/2-120,y,240,3);y+=30;
    const h=g.homme,top=y;
    if(photo){
      /* la une : le joueur du match en grand à gauche, sa légende, le chapeau et le mort éventuel à droite */
      const px=60,pw=600,ph=Math.max(420,Math.min(660,H-112-top)),sw=photo.naturalWidth||photo.width,sh=photo.naturalHeight||photo.height,cr=Math.min(sw/pw,sh/ph),cw0=pw*cr,ch0=ph*cr;
      x.fillStyle='#1c1a17';x.fillRect(px-6,top-6,pw+12,ph+12);
      x.save();x.filter='contrast(1.06) saturate(.92) sepia(.12)';x.drawImage(photo,(sw-cw0)/2,Math.max(0,(sh-ch0)*.22),cw0,ch0,px,top,pw,ph);x.restore();
      x.fillStyle='#9a2b1c';x.font='800 26px '+FE;const lab=((h.f?'Femme':'Homme')+' du match').toUpperCase(),lw=x.measureText(lab).width+36;x.fillRect(px,top+22,lw,44);x.fillStyle='#fff4dc';x.textAlign='left';x.fillText(lab,px+18,top+53);
      const cx=px+pw+40,cw=W-60-cx;let yy=top+44;x.fillStyle=encre;
      let fz=44;while(fz>26){x.font='800 '+fz+'px '+FT;if(String(h.nom).split(/\s+/).every(m=>x.measureText(m).width<=cw))break;fz-=2}lignes(h.nom,cw,'800 '+fz+'px '+FT).slice(0,3).forEach(l=>{x.font='800 '+fz+'px '+FT;x.fillText(l,cx,yy,cw);yy+=fz+6});
      yy+=4;lignes((h.poste?h.poste.toLowerCase()+' · ':'')+h.club,cw,'italic 27px '+FX).slice(0,2).forEach(l=>{x.font='italic 27px '+FX;x.fillStyle='#3a2c1c';x.fillText(l,cx,yy);yy+=34});
      const p=h.perf||{},faits=[];if(p.b)faits.push(pl(p.b,'but'));if(p.pd)faits.push(pl(p.pd,'passe déc.','passes déc.'));if(p.sort)faits.push(pl(p.sort,'sorti','sortis'));
      x.fillStyle='#9a2b1c';x.font='700 30px '+FE;x.fillText(String(h.note).replace('.',',')+' / 10',cx,yy+4);yy+=40;if(faits.length){lignes(faits.join(', '),cw,'600 25px '+FE).slice(0,2).forEach(l=>{x.font='600 25px '+FE;x.fillText(l,cx,yy);yy+=32})}
      x.fillStyle=encre;x.fillRect(cx,yy,cw,2);yy+=44;
      const D=dessinerMort,basM=D?top+ph-150:top+ph;
      lignes(a.chapo,cw,'italic 27px '+FX).forEach(l=>{if(yy>basM-20)return;x.font='italic 27px '+FX;x.fillStyle=encre;x.fillText(l,cx,yy);yy+=36});
      {const recit=(a.paras||[]).map(q=>q&&q.t).filter(Boolean).join(' ');yy+=8;if(recit&&yy<basM-40){const RL=lignes(recit,cw,'25px '+FX);let k=0;while(k<RL.length&&yy<=basM-40){x.font='25px '+FX;x.fillText(k<RL.length-1&&yy+33>basM-40?RL[k].replace(/\s*\S*$/,'')+'…':RL[k],cx,yy);yy+=33;k++}}}
      if(D){const mw=110,mh=130,my=top+ph-mh;x.fillStyle='#1c1a17';x.fillRect(cx-3,my-3,mw+6,mh+6);x.save();x.filter='grayscale(1) contrast(1.15) brightness(.9)';x.drawImage(D.im,cx,my,mw,mh);x.restore();
        const tx=cx+mw+16,tw=cw-mw-16;x.fillStyle='#9a2b1c';x.font='800 20px '+FE;x.fillText('TOMBÉ AU COMBAT',tx,my+24,tw);x.fillStyle=encre;let ty=my+56;
        lignes(D.m.nom,tw,'italic 23px '+FX).slice(0,3).forEach(l=>{x.font='italic 23px '+FX;x.fillText(l,tx,ty);ty+=28})}
    }else{
      x.textAlign='left';x.fillStyle=encre;const cx=60,cw=W-120;let yy=top+26;const fond=top+300;
      lignes(a.chapo,cw,'italic 31px '+FX).forEach(l=>{if(yy>fond)return;x.font='italic 31px '+FX;x.fillText(l,cx,yy);yy+=40});
      yy+=10;const recit=(a.paras||[]).map(q=>q&&q.t).filter(Boolean).join(' ');
      if(recit&&yy<fond){const RL=lignes(recit,cw,'28px '+FX);let k=0;while(k<RL.length&&yy<=fond){x.font='28px '+FX;x.fillText(k<RL.length-1&&yy+38>fond?RL[k]+'…':RL[k],cx,yy);yy+=38;k++}}
      if(dessinerMort){const D=dessinerMort,mw=140,mh=165,mx=W-60-mw,my=top+320;x.fillStyle='#fff8e6';x.fillRect(mx-8,my-8,mw+16,mh+70);x.save();x.filter='grayscale(1) contrast(1.15) brightness(.9)';x.drawImage(D.im,mx,my,mw,mh);x.restore();x.strokeStyle=encre;x.lineWidth=3;x.strokeRect(mx,my,mw,mh);
        x.fillStyle=encre;x.textAlign='center';x.font='600 22px '+FE;x.fillText('TOMBÉ AU COMBAT',mx+mw/2,my+mh+28,mw+10);x.font='italic 22px '+FX;x.fillText(D.m.nom,mx+mw/2,my+mh+54,mw+10);
        x.textAlign='left';x.font='italic 26px '+FX;const RIP=lignes('Le Wood Bowl salue la mémoire de '+D.m.nom+' ('+D.m.club+')'+(D.m.par?', tombé sous les coups de '+D.m.par:'')+'.',W-140-mw-60,'italic 26px '+FX).slice(0,6);RIP.forEach((l,i)=>x.fillText(l,60,my+30+i*36));yy=my+mh+70}
      /* les autres matchs de la journée */
      let yb=yy+34;const M=(g.matchs||[]).slice(0,4);
      if(M.length&&yb<H-200){x.fillRect(50,yb-26,W-100,2);x.font='600 30px '+FE;x.textAlign='center';x.fillText('AILLEURS DANS LA LIGUE',W/2,yb+12);yb+=58;
        M.forEach(m=>{if(yb>H-104)return;x.font='30px '+FX;x.textAlign='right';x.fillText(m.dom||m.nomDom,W/2-60,yb);x.textAlign='left';x.fillText(m.ext||m.nomExt,W/2+60,yb);x.textAlign='center';x.font='700 32px '+FE;x.fillText(m.score[0]+' – '+m.score[1],W/2,yb);yb+=44})}
    }
    x.textAlign='center';
    x.fillStyle=encre;x.fillRect(50,H-86,W-100,2);x.font='600 26px '+FE;x.textAlign='center';x.fillText('WOOD BOWL · LE TEAM MANAGER QUI COGNE · JJEANWOOD.GITHUB.IO/WOOD-BOWL',W/2,H-48,W-100);
    ok(cv)};
  const charger=(o,f)=>{if(!o||!(o.tete||o.race))return f(null);const im=new Image();im.onload=()=>f(im);im.onerror=()=>f(null);im.src=img(o.race,o.tete)};
  const mort=g.morts&&g.morts[0];
  charger(g.homme,ph=>charger(mort,pm=>{dessinerMort=pm&&mort?{im:pm,m:mort}:null;dessiner(ph)}))})}
let dessinerMort=null;
async function partagerUne(g){
  try{if(document.fonts){const cs=getComputedStyle(document.documentElement);await Promise.all(['--gazette','--article','--etroit'].map(k=>document.fonts.load('40px '+cs.getPropertyValue(k).trim()).catch(()=>0)).concat(document.fonts.load('italic 40px '+cs.getPropertyValue('--article').trim()).catch(()=>0)));await document.fonts.ready}}catch(e){}
  const cv=await uneCanvas(g),nom='Echo du Gourdin - saison '+g.saison+' journee '+g.jour+'.jpg';
  const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));if(!blob){informer('La une','Impossible de fabriquer l\'image sur cet appareil.');return}
  const f=typeof File==='function'?new File([blob],nom,{type:'image/jpeg'}):null;
  try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'L\'Écho du Gourdin',text:(g.article&&g.article.titre)||''});return}}catch(e){if(e&&e.name==='AbortError')return}
  const u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=nom;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);informer('La une est prête','Image enregistrée dans vos téléchargements : envoyez-la sur le groupe !')}
/* LABO (15/12) : le match en un coup d'œil. Une frise de 80 minutes, une ligne par équipe : buts, blessés, morts, cartons. */
function frisePoints(g){const a=g.article||{},P=(a.paras||[]).filter(p=>p&&/^\d+/.test(String(p.m||'')));const out=[];
  P.forEach(p=>{const m=Math.min(80,parseInt(p.m,10)||0);
    if(p.but)out.push({m,nous:!!p.nous,k:'but'});
    if(p.bl)out.push({m,nous:p.v?!!p.vNous:!p.nous,k:p.bl===2?'mort':'bl'});
    if(p.k==='jaune')out.push({m,nous:!!p.nous,k:'jaune'});
    if(p.k==='rouge'||p.k==='rouge2')out.push({m,nous:!!p.nous,k:'rouge'})});
  return out}
function friseNoms(g){const sc=(g.article&&g.article.score)||'',mm=sc.match(/^(.*) (\d+) – (\d+) (.*)$/),moi=moiT().court;if(!mm)return{nous:moi,eux:'',sn:0,se:0};const dom=mm[1]===moi;return{nous:moi,eux:dom?mm[4]:mm[1],sn:+(dom?mm[2]:mm[3]),se:+(dom?mm[3]:mm[2])}}
const FRISE_ICO={but:'●',bl:'✚',mort:'†',jaune:'',rouge:''};
const FRISE_NOM={but:'but',bl:'sortie sur civière',mort:'mort',jaune:'carton jaune',rouge:'carton rouge'};
/* LABO (15/12, Juju) : sous le score, à la place de la frise : la photo du joueur du match, et les morts en noir et blanc */
/* la une : le joueur du match en grand, comme une vraie photo de journal ; les morts en petit, en noir et blanc */
function unePhoto(h){if(!h||!h.race)return'';const p=h.perf||{};const faits=[];if(p.b)faits.push(pl(p.b,'but'));if(p.pd)faits.push(pl(p.pd,'passe décisive','passes décisives'));if(p.sort)faits.push(pl(p.sort,'adversaire sorti','adversaires sortis'));
  return'<figure class="une-photo'+(h.moi?' moi':'')+'"><div class="up-cadre"><img alt="'+esc(h.nom)+'" src="'+img(h.race,h.tete)+'"><span class="up-sur">'+(h.f?'Femme':'Homme')+' du match</span></div>'
    +'<figcaption><b>'+esc(h.nom)+'</b><span>'+(h.poste?esc(h.poste.toLowerCase())+' · ':'')+esc(h.club)+'</span><span class="up-note">'+fr(h.note)+' / 10'+(faits.length?' · '+faits.join(', '):'')+'</span></figcaption></figure>'}
function uneEnTete(g){const h=unePhoto(g.homme);const M=g.morts&&g.morts.length?'<div class="une-morts"><span class="une-morts-t">'+(g.morts.length>1?'Tombés au combat':'Tombé au combat')+'</span><div class="une-morts-l">'+g.morts.slice(0,4).map(m=>'<figure class="une-mort'+(m.moi?' moi':'')+'"><img alt="" src="'+img(m.race,m.tete)+'"><figcaption><b>'+esc(m.nom)+'</b><small>'+esc(m.club)+(m.par?' · par '+esc(m.par):'')+'</small></figcaption></figure>').join('')+'</div></div>':'';
  return{h,M}}
function friseMatch(g){const E=frisePoints(g);if(!E.length)return'';const N=friseNoms(g);
  const ligne=(nous,nom)=>'<div class="fr-l"><span class="fr-n">'+esc(nom)+'</span><div class="fr-t">'+E.filter(e=>e.nous===nous).map(e=>'<i class="fr-e fr-'+e.k+'" style="left:'+(e.m/80*100).toFixed(1)+'%" title="'+e.m+'e : '+FRISE_NOM[e.k]+'">'+FRISE_ICO[e.k]+'</i>').join('')+'</div></div>';
  return'<div class="frise" aria-label="Le match en un coup d\'œil">'+ligne(true,N.nous)+ligne(false,N.eux)+'<div class="fr-axe"><span>1re</span><span>mi-temps</span><span>80e</span></div><div class="fr-leg"><span><i class="fr-e fr-but">●</i> but</span><span><i class="fr-e fr-bl">✚</i> civière</span><span><i class="fr-e fr-jaune"></i> jaune</span><span><i class="fr-e fr-rouge"></i> rouge</span></div></div>'}
/* LABO (15/12) : en ligue, chaque ami peut écrire une courte lettre (140 caractères) par journée ; elle paraît dans la gazette du prochain match */
function courrierForm(){const deja=S.courrierJ===S.jour;return'<details class="courrier-ecrire"><summary>Écrire au courrier des lecteurs</summary><p class="note-gz">'+(deja?'Votre lettre est partie : elle paraîtra après le prochain match. Vous pouvez la remplacer.':'Une lettre par journée, 140 caractères au plus. Elle paraîtra après le prochain match, signée de votre pseudo.')+'</p><textarea id="courrier-txt" maxlength="140" rows="3"></textarea><button class="discret" data-act="courrier">Envoyer la lettre</button></details>'}
/* LABO (15/12) : le thème de Noël, quelques touches de saison (seulement quand il est choisi) */
const noelTheme=()=>(typeof themeActuel==='function')&&themeActuel()==='fete-noel';
const NOEL_GASPARD=['Et que le Père Gourdin vous apporte une défense, à défaut d\'autre chose.','De mon temps, à Noël, on jouait dans la neige jusqu\'aux genoux, et personne ne se plaignait.','Joyeux Noël quand même, et que le Père Gourdin garde vos chevilles.'];
const NOEL_HORO=['Une chaussette pleine de charbon vous attend. Ou pleine de buts. Le Père Gourdin n\'a pas encore décidé.','Évitez le vin chaud avant le coup d\'envoi. Après, c\'est vous qui voyez.','Un cadeau inattendu arrive par le marché. Vérifiez qu\'il n\'a pas de cornes.'];
function rubriquesHTML(r){if(!r)return'';let h='';
  if(noelTheme()&&r.chron&&!r._noel){const k=(r.chron.texte||'').length;r=Object.assign({},r,{_noel:1,chron:Object.assign({},r.chron,{texte:r.chron.texte+' '+NOEL_GASPARD[k%NOEL_GASPARD.length]}),horo:(r.horo||[]).concat([['Spécial Noël',NOEL_HORO[k%NOEL_HORO.length]]])})}
  if(r.chron)h+='<h3 class="rub">Le billet du Vieux Gaspard</h3><div class="billet"><p class="lettrine">'+esc(r.chron.texte)+'</p><p class="billet-sig">— '+esc(r.chron.sig)+'</p></div>';
  if(r.capMot&&r.capMot.txt)h+='<h3 class="rub">Le mot du capitaine</h3><p class="cap-mot">'+esc(r.capMot.txt)+'</p>'; /* 21/12 */
  if(r.courrier&&r.courrier.length||(S&&S.enLigue))h+='<h3 class="rub">Le courrier des lecteurs</h3><div class="courrier">'+(r.courrier||[]).map(l=>'<div class="lettre-l'+(l.ami?' ami':'')+'"><p>« '+esc(l.txt)+' »</p><p class="lettre-sig">— '+esc(l.de)+(l.lieu?', '+esc(l.lieu):'')+'</p>'+(l.rep?'<p class="lettre-rep">'+esc(l.rep)+'</p>':'')+'</div>').join('')+'</div>'+(S&&S.enLigue&&window.LigueSolo&&LigueSolo.courrier?courrierForm():'');
  if(r.tribune&&r.tribune.length)h+='<h3 class="rub">La tribune des coachs</h3><ul class="horo">'+r.tribune.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'; /* LABO 10/10 (ligue) : défis d\'honneur et réactions des amis */
  if(r.traine&&r.traine.peloton)h+='<h3 class="rub">Le peloton des escargots 🐌</h3><p class="note-gz">'+esc(r.traine.peloton)+'</p>';
  if(r.traine&&r.traine.medaille){const M=r.traine.medaille;h+='<h3 class="rub">La médaille du Traînaillon 🐌</h3><p>'+esc(M.clubs.join(' et '))+(M.clubs.length>1?' reçoivent':' reçoit')+' la médaille du Traînaillon de la saison '+M.saison+' : '+M.n+' fois le dernier à valider. Toujours là… mais jamais le premier. Un escargot ornera '+(M.clubs.length>1?'leur nom':'son nom')+' toute la saison prochaine, et une grasse matinée attend ses joueurs au premier match.</p>'}
  if(r.horo&&r.horo.length)h+='<h3 class="rub">L\'horoscope du Wood Bowl</h3><p class="note-gz">Prédictions garanties par la voyante de la buvette, remboursées en tourte.</p><ul class="horo">'+r.horo.map(([p,t])=>'<li><b>'+esc(p)+'</b> '+esc(t)+'</li>').join('')+'</ul>';
  return h}
function pagesGazette(g){
  const a=g.article,P=[];
  const tete=(rub)=>'<div class="tete-page"><span>L\'Écho du Gourdin</span><span>'+rub+'</span></div>';
  /* 1. La une */
  const BREF=!!(g.bref&&g.pourquoi); /* LABO 10/10 : la une qui tient en un écran (voir uneBrefHTML) */
  let une='<div class="manchette'+(BREF?' compacte':'')+'"><div class="titre">L\'Écho du Gourdin</div><div class="devise">Le journal officiel du Wood Bowl, qui frappe avant de poser les questions</div>'+(noelTheme()?'<div class="edition-noel">✦ Édition de Noël ✦</div>':'')+'</div>'
    +'<div class="dateline"><span>Saison '+g.saison+' · '+(g.amical?'Match amical (ne compte pas)':g.po&&g.po.tour?'Semaine du Gourdin · '+(g.po.tour===1?'premier tour':'dernier tour'):'Journée '+g.jour)+'</span><span>Prix : 2 sous</span></div>';
  if(g.final)une+='<p class="surtitre">Numéro spécial fin de saison</p>';
  if(g.po&&g.po.dernier){const d=g.po.dernier;une+='<p class="surtitre">'+esc(d.lab)+(d.v?' · '+esc(d.v)+(d.pen?' passe en prolongation':' passe'):' · match aller')+'</p>'}
  const UT=uneEnTete(g);if(BREF)une+='<h2>'+esc(a.titre)+'</h2><p class="score">'+esc(a.score)+'</p>'+UT.h+uneBrefHTML(g)+UT.M;else une+='<h2>'+esc(a.titre)+'</h2><p class="score">'+esc(a.score)+'</p>'+UT.h+'<p class="chapo">'+esc(a.chapo)+(a.bilan?' <small class="casse">('+(a.bilan.bl||a.bilan.morts?[a.bilan.bl?pl(a.bilan.bl,'blessé'):'',a.bilan.morts?pl(a.bilan.morts,'mort'):''].filter(Boolean).join(', '):'aucun blessé')+')</small>':'')+'</p>'+UT.M+(a.histo?'<p class="histo-duel">'+esc(a.histo)+'</p>':'')+(a.choix&&a.choix.length?'<div class="choix-comptes"><span class="t">Vos choix ont compté</span>'+a.choix.map(([sg,t])=>'<p class="'+(sg==='+'?'pos':sg==='−'?'neg':'neu')+'"><b>'+sg+'</b> '+esc(t)+'</p>').join('')+'</div>':'');
  une+=relGazetteHTML(g);
  if(BREF&&g.carnet&&g.carnet.length)une+=carnetHTML(g.carnet);
   /* LABO (15/12) : le portrait des morts, en gris, à la une */
  if(!BREF&&g.homme&&!(g.homme.race))une+=g.homme.race?carteHomme(g.homme):'<p class="homme">'+(g.homme.f?'Femme':'Homme')+' du match : <b>'+esc(g.homme.nom)+'</b> ('+esc(g.homme.club)+'), '+fr(g.homme.note)+' sur 10.</p>';
  if(g.tournant&&!BREF)une+=tournantHTML(g.tournant);
  une+='<div class="ligne-boutons partage-une"><button class="discret or" data-act="partageUne">Partager la une en image</button></div>';
  P.push({id:'une',court:'La une',html:une});
  if(g.pourquoi)P.push({id:'pourquoi',court:'Pourquoi ?',html:tete('Pourquoi ?')+(BREF?pageQuoi(g):pourquoiHTML(g.pourquoi))});
  /* LABO : la Semaine du Gourdin (playoffs) */
  {const po=g.po||(g.final&&g.final.po);if(po)P.push({id:'gourdin',court:'Semaine du Gourdin',html:tete('La Semaine du Gourdin')+semaineGourdinHTML(po,g.poFin)})}
  /* 2. Fin de saison */
  if(g.final){let h=tete('Le palmarès')+'<h2>Le Bol de Bois pour '+esc(g.final.champion)+'</h2><p class="chapo">Le rideau tombe sur la saison. Podium : '+g.final.podium.map(esc).join(', ')+'. Votre club termine à la '+g.final.rang+(g.final.rang===1?'re':'e')+' place'+(g.final.prix?' et empoche '+g.final.prix+' po de prime.':'.')+(g.final.bonusSp?' Le sponsor '+(g.final.bonusSp>0?'verse '+g.final.bonusSp:'réclame '+(-g.final.bonusSp))+' po.':'')+'</p>';
    if(g.final.infra&&g.final.infra.length)h+='<h3>Vos installations cette saison</h3><ul>'+g.final.infra.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'; /* 18/12 (étape 5) */
    if(g.final.trophees&&g.final.trophees.length)h+='<h3>Les trophées de la saison</h3><ul>'+g.final.trophees.map(t=>'<li><b>'+esc(t.titre)+'</b> : '+esc(t.nom)+' ('+esc(t.club)+'), '+esc(t.detail)+'.</li>').join('')+'</ul><p class="petit">Les lauréats entrent au mur des légendes (sauf la révélation, qui a toute la vie devant elle).</p>';
    if(g.final.cote&&g.final.cote.length)h+='<h3>Les trophées d\'à-côté</h3><ul>'+g.final.cote.map(c=>'<li'+(c.moi?' style="font-weight:700"':'')+'><b>'+esc(c.nom)+'</b> ('+esc(c.desc)+') : '+esc(c.club)+', '+esc(c.detail)+'.'+(c.moi?' +'+COTE_PRIME+' po pour vous !':'')+'</li>').join('')+'</ul>';
    if(g.final.legendes){const m=g.final.legendes;h+='<h3>Le Match des Légendes</h3><p>Champion de la Ligue des Rois, votre club affronte une sélection de légendes ('+m.adv.map(esc).join(', ')+'…) en match de gala : <b>'+m.score[0]+' – '+m.score[1]+'</b>. '+(m.victoire?'Victoire historique ! 80 po et la reconnaissance éternelle du public.':m.nul?'Un nul face aux légendes : on en parlera longtemps.':'Défaite honorable : on ne bat pas les légendes si facilement.')+(m.buts.length?' Buts : '+m.buts.map(b=>esc(b.j)+(b.nous?'':' (légendes)')).join(', ')+'.':'')+'</p>'}
    if(g.final.objPres){const o=g.final.objPres;h+='<h3>L\'objectif du président</h3><p>« '+esc(o.txt)+' » '+(o.ok?'<b>Atteint</b> ('+o.rang+(o.rang===1?'er':'e')+') : +'+o.prime+' po et le public vous adore.':o.furieux?'<b>Manqué de loin</b> ('+o.rang+'e) : le président est furieux, la popularité baisse.':'<b>Manqué de peu</b> ('+o.rang+'e). Le président fronce les sourcils, sans plus.')+'</p>';if(o.defi)h+='<p class="'+(o.defi.ok?'ok':'')+'">'+esc(ligneDefiPeuple(o.defi))+'</p>'}
    if(g.final.ambitions&&g.final.ambitions.length)h+='<h3>'+(g.final.ambitions.length>1?'Les défis secrets, enfin révélés':'Votre ambition')+'</h3><ul>'+g.final.ambitions.map(a=>'<li>'+(g.final.ambitions.length>1?'<b>'+esc(a.club)+'</b> : ':'')+'« '+esc(a.nom)+' » ('+esc(a.but.replace(/\.$/,'').toLowerCase())+') : '+(a.ok?'<b>réussi</b>, +'+AMB_PRIME+' po':'raté')+'.</li>').join('')+'</ul>';
    if(g.final.mouv){const mv=g.final.mouv;h+='<div class="encadre mouv '+mv.k+'"><h3>'+({monte:'Promus !',descend:'Relégués',reste:'Maintien',sacre:'Champions de l\'élite !'}[mv.k])+'</h3><p>'+({monte:'Votre club quitte la '+esc(g.final.division)+' pour la <b>'+esc(g.final.vers)+'</b>. Adversaires plus forts, recettes plus grosses'+(g.final.primeMontee?', et une prime de montée de '+g.final.primeMontee+' po':'')+'.',descend:'Dernier de la '+esc(g.final.division)+', votre club redescend en <b>'+esc(g.final.vers)+'</b>. On se refait la cerise, et on remonte.',reste:'Votre club reste en '+esc(g.final.division)+'. Il faut finir dans les 2 premiers pour monter.',sacre:'Vous dominez le Grand Bol de Bois, le sommet du Wood Bowl. Restez-y.'}[mv.k])+'</p></div>'}
    {const gi=BREF?P.findIndex(x=>x.id==='gourdin'):-1;if(gi>=0)h+=P.splice(gi,1)[0].html.replace(tete('La Semaine du Gourdin'),'')} /* LABO 10/10 (t2) : 8 pages au plus, même en fin de saison */
    P.push({id:'saison',court:'Palmarès',html:h})}
  /* 1 bis. Le carnet noir */
  if(g.deuils&&g.deuils.length)P.push({id:'necro',court:'† Carnet noir',html:pageNecro(g)});
  /* 2 bis. La Coupe du Gourdin */
  if(g.coupe){const c=g.coupe,m=c.mien;let h=tete('La coupe')+'<h3 class="rub">'+nomCoupe()+' · '+esc(c.tour)+'</h3>';
    if(m)h+='<h2>'+(m.gagne?(c.fin?'Vous remportez la '+nomCoupe()+' !':'Qualifiés !'):(c.finaliste?'Finalistes, la tête haute':'Éliminés de la coupe'))+'</h2><p class="chapo">'+esc(m.a)+' '+m.score[0]+' – '+m.score[1]+' '+esc(m.b)+(m.tab?' (coups de pied au but '+m.tab[0]+'-'+m.tab[1]+')':'')+'.'+(m.buts.length?' Buts : '+m.buts.map(esc).join(', ')+'.':'')+(m.blesses.length?' Touchés chez vous : '+m.blesses.map(esc).join(', ')+'.':'')+(m.rot?' L\'équipe bis a démarré la rencontre.':'')+'</p>';
    else h+='<p class="chapo">Vous n\'êtes plus en course. Les résultats du tour :</p>';
    h+='<ul>'+c.matchs.filter(x=>!x.moi).map(x=>'<li>'+esc(x.a)+' '+x.score[0]+' – '+x.score[1]+' '+esc(x.b)+(x.tab?' (t.a.b. '+x.tab[0]+'-'+x.tab[1]+')':'')+'</li>').join('')+'</ul>';
    if(c.fin)h+='<p class="homme">🏆 '+esc(c.fin.vainqueur)+' remporte la Coupe du Gourdin.</p>';
    if(c.finaliste)h+='<p>La coupe vous échappe d\'un rien, mais le club entre au palmarès : <b>finaliste de la '+nomCoupe()+'</b>.</p>';if(c.gain)h+='<p class="petit">Prime de coupe : +'+c.gain+' po.</p>';
    P.push({id:'coupe',court:'La coupe',html:h})}
  /* 3. Le récit, coupé en deux mi-temps s'il est long */
  const para=p=>'<p class="'+(p.but?'but':'')+(p.bl?' bl'+(p.bl>1?' mort':''):'')+(p.sig?' sig-p':'')+'">'+(p.m?'<span class="min">'+p.m+'</span>':'')+(p.sig?'<span class="sig-m">◆</span> ':'')+esc(p.t)+'</p>';
  /* récit long : coupé en deux pages de longueur voisine */
  const ps=a.paras,tot=ps.reduce((x,p)=>x+p.t.length,0);let coupe=-1;
  if(tot>900&&ps.length>3&&!BREF){let c=0;coupe=ps.findIndex(p=>(c+=p.t.length)>=tot/2);coupe=Math.min(ps.length-1,Math.max(1,coupe+1))} /* LABO 10/10 (t2) : 8 pages au plus : le récit tient en une page (on fait défiler) */
  if(coupe>0&&coupe<ps.length){
    P.push({id:'r1',court:'Le récit',html:tete('Le récit · 1')+'<h3 class="rub">Le récit du match</h3>'+ps.slice(0,coupe).map(para).join('')+'<p class="suite">Suite page suivante ›</p>'});
    P.push({id:'r2',court:'Récit, suite',html:tete('Le récit · 2')+'<h3 class="rub">Le récit, suite et fin</h3>'+ps.slice(coupe).map(para).join('')});
  }else P.push({id:'recit',court:'Le récit',html:tete('Le récit')+'<h3 class="rub">Le récit du match</h3>'+ps.map(para).join('')});
  /* 4. L'analyse et les notes */
  let an='';
  if(g.analyse)an+='<div class="encadre"><h3>L\'analyse de notre expert, qui était à la buvette</h3><ul>'+g.analyse.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></div>';
  {const pq=BREF&&P.find(x=>x.id==='pourquoi');if(an&&pq){/* déjà dans pageQuoi, sans redites */}else if(an)P.push({id:'analyse',court:'L\'analyse',html:tete('L\'analyse')+an})} /* LABO 10/10 (t2) : l'analyse rejoint « Pourquoi ? » */
  if(g.notes&&g.notes.length){let h=tete('Les notes')+'<h3 class="rub">Les notes de la rédaction</h3><table class="notes">'+g.notes.map(n=>'<tr><td>'+esc(n.nom)+(n.surnom?' <i class="surnom-n">« '+esc(n.surnom)+' »</i>':'')+'<small>'+n.poste+'</small></td><td class="c">'+esc(n.com)+'</td><td class="n">'+fr(n.note)+'</td></tr>').join('')+'</table>';
    if(g.homme)h+=g.homme.race?carteHomme(g.homme):'<p class="homme">'+(g.homme.f?'Femme':'Homme')+' du match : <b>'+esc(g.homme.nom)+'</b> ('+esc(g.homme.club)+'), '+fr(g.homme.note)+' sur 10.</p>';
    P.push({id:'notes',court:'Les notes',html:h,_notes:h})}
  /* LABO (10/12) : feuilletons de saison et rivalités */
  if(g.recits&&typeof recitsHTML==='function'){P.push({id:'feuilleton',court:'Feuilletons',html:tete('Feuilletons et rivalités')+recitsHTML(g.recits)});
    if(!BREF){const r=g.recits,ev=r.fils.find(f=>f.fin&&f.moi)||r.fils.find(f=>f.annonce&&f.moi)||r.fils.find(f=>f.fin)||r.fils.find(f=>f.annonce),rv=r.riv.find(x=>x.moi&&x.k!=='monte'),ix=P.length-1;
    if(ev||rv||r.avenir)P[0].html+='<button class="une-feuil" data-act="pageG" data-v="'+ix+'"><span class="k">'+(ev?(ev.fin?'Dénouement':'Nouveau feuilleton'):rv?(rv.k==='nait'?'Rivalité':'Match de revanche'):'Revanche à venir')+'</span><b>'+esc(ev?ev.titre:rv?(rv.k==='nait'?'Une rivalité est née':rv.k==='venge'?'Revanche prise !':rv.k==='tient'?'Revanche manquée':'Rien n\'est réglé'):'Contre '+r.avenir.adv+', journée '+r.avenir.jour)+'</b><span class="s">Lire en page Feuilletons ›</span></button>'}}
  /* LABO : les coulisses (interview et rubriques tournantes) */
  if(g.tableau&&g.tableau.paras&&g.tableau.paras.length)P.push({id:'tableau',court:'Tableau noir',html:tete('Le tableau noir')+'<h3 class="rub">'+esc(g.tableau.titre)+'</h3>'+g.tableau.paras.map(p=>'<p class="tn-'+p.k+'">'+(p.k==='signature'?'<span class="sig-m">◆</span> ':'')+esc(p.t)+'</p>').join('')}); /* 18/12 (étape 4) : la chronique des stratégies */
  if(g.coulisses&&(g.coulisses.itw||g.coulisses.rub.length))P.push({id:'coulisses',court:'Coulisses',html:tete('Les coulisses')+coulissesHTML(g.coulisses)});
  if(g.rubriques){const co=BREF&&P.find(x=>x.id==='coulisses');if(co){co.html+=rubriquesHTML(g.rubriques);co.court='Coulisses et rubriques';co._rub=true}else P.push({id:'rubriques',court:'Rubriques',html:tete('Les rubriques')+rubriquesHTML(g.rubriques)})} /* LABO 10/10 (t2) : une page de moins */ /* LABO (15/12) : le billet du Vieux Gaspard et l'horoscope */
  /* 5. La vie du club */
  if(!g.amical){let cl=tete('La vie du club');
  if(g.vente)cl+='<h3>Huissiers</h3><p>Les huissiers ont vendu <b>'+esc(g.vente.nom)+'</b> pour '+g.vente.prix+' po afin de renflouer la caisse.</p>';
  if(g.infirmerie.length)cl+='<h3>Infirmerie et tribune du club</h3><ul>'+g.infirmerie.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';
  cl+='<h3>Les comptes du club</h3><table class="comptes">'+g.comptes.map(c=>'<tr><td>'+esc(c[0])+'</td><td>'+(c[1]>0?'+':'')+c[1]+' po</td></tr>').join('')+(g.final&&g.final.prix?'<tr><td>Prime de fin de saison</td><td>+'+g.final.prix+' po</td></tr>':'')+(g.final&&g.final.bonusSp?'<tr><td>Sponsor, fin de saison</td><td>'+(g.final.bonusSp>0?'+':'')+g.final.bonusSp+' po</td></tr>':'')+'<tr class="total"><td>En caisse</td><td>'+g.solde+' po</td></tr></table>';
  if(g.pop)cl+='<p class="petit">Ferveur du public : '+g.pop[0]+' → <b>'+g.pop[1]+'</b> sur 100.</p>';
  {const nt=BREF&&P.findIndex(x=>x.id==='notes');if(BREF&&nt>=0){const N=P.splice(nt,1)[0];cl=N._notes.replace(tete('Les notes'),tete('Votre club'))+cl.replace(tete('La vie du club'),'<h3 class="rub">La vie du club</h3>')} /* LABO 10/10 (t2) : les notes et la vie du club, sur la même page */
  P.push({id:'club',court:BREF&&nt>=0?'Votre club':'Le club',html:cl,_nt:BREF&&nt>=0})}}
  /* 6. La ligue */
  let lg=tete('La ligue')+'<h3 class="rub">Ailleurs dans la ligue</h3>'+(g.matchs?g.matchs.map(m=>'<article class="autre-match"><h4>'+esc(m.titre)+'</h4><p class="am-score"><span style="--c:'+m.cd+'">'+esc(m.dom)+'</span> '+m.score[0]+' – '+m.score[1]+' <span style="--c:'+m.ce+'">'+esc(m.ext)+'</span></p>'+(m.texte?'<p class="am-txt">'+esc(m.texte)+'</p>':'')+carteHomme(m.homme)+'</article>').join(''):'<ul>'+g.ailleurs.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>');
  if(g.mini)lg+='<h3>Le classement</h3><table class="classt">'+g.mini.map(t=>'<tr class="'+(t.moi?'moi':'')+'"><td>'+t.rang+'. '+esc(t.nom)+'</td><td>'+pl(t.pts,'pt')+'</td></tr>').join('')+'</table>';
  if(g.coulisses&&g.coulisses.avant)lg+='<div class="encadre"><h3>L\'avant-match</h3><ul>'+g.coulisses.avant.lignes.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></div>';
  else if(g.prochain)lg+='<p class="petit"><b>Prochain match :</b> '+esc(g.prochain)+'</p>';

  lg+='<p class="breve">'+esc(g.breve)+'</p>';
  if(g===S.gazettes[S.gazettes.length-1])lg+=conseilSemaine()+semaineProchaine();
  P.push({id:'ligue',court:'La ligue',html:lg});
  return BREF?classerPages(g,P):P;
}
/* LABO : les coulisses de la gazette */
function coulissesHTML(c){
  let h='';
  if(c.itw)h+='<h3 class="rub">L\'interview d\'après-match</h3><p class="itw-qui"><b>'+esc(c.itw.nom)+'</b> · '+c.itw.poste.toLowerCase()+' · '+fr(c.itw.note)+' sur 10</p>'+c.itw.qr.map(([q,a])=>'<p class="itw-q">— '+esc(q)+'</p><p class="itw-r">— '+esc(a)+'</p>').join('');
  c.rub.forEach(r=>{h+='<h3>'+esc(r.titre)+'</h3>';
    if(r.grand)h+='<div class="chiffre-j"><b>'+esc(r.grand)+'</b><span>'+esc(r.lignes[0])+'</span></div>';
    else if(r.lettres)h+=r.lettres.map(l=>'<blockquote class="lettre">« '+esc(l.t)+' »<cite>'+esc(l.sign)+'</cite></blockquote>').join('');
    else if(r.listes)h+='<div class="podiums">'+r.listes.map(x=>'<div><b>'+esc(x.t)+'</b><ol>'+x.L.map(([n,cl,v,m])=>'<li'+(m?' class="moi"':'')+'>'+esc(n)+' <small>('+esc(cl)+')</small> · '+esc(v)+'</li>').join('')+'</ol></div>').join('')+'</div>';
    else h+=(r.id==='dessin'?'<p class="dessin">':'<ul><li>')+r.lignes.map(esc).join(r.id==='dessin'?'</p><p class="dessin">':'</li><li>')+(r.id==='dessin'?'</p>':'</li></ul>')});
  return h;
}
/* LABO : l'explication d'après-match */
function pourquoiHTML(x){
  const lib={v:'la victoire',n:'le nul',d:'la défaite'};
  let h='<h3 class="rub">Pourquoi ce résultat ?</h3>'+(typeof x.phrase==='string'&&x.phrase?'<p class="pq-phrase'+(x.surprise?' surprise':'')+'">'+esc(x.phrase)+'</p>':'')+faitSeul(x,x.phrase) /* LABO 10/10 (t4) : la phrase du moteur (attendu → arrivé → un fait), en tête */
    +'<p class="pq-intro">Au coup d\'envoi, avec les choix réels des deux camps, ce match se terminait :</p>'
    +'<div class="pq-barre"><i class="v" style="width:'+x.v+'%">'+(x.v>=14?x.v+' %':'')+'</i><i class="n" style="width:'+x.n+'%">'+(x.n>=14?x.n+' %':'')+'</i><i class="d" style="width:'+x.d+'%">'+(x.d>=14?x.d+' %':'')+'</i></div>'
    +'<div class="pq-leg"><span>Victoire '+x.v+' %</span><span>Nul '+x.n+' %</span><span>Défaite '+x.d+' %</span></div>'
    +(x.phrase?'':'<p class="pq-verdict">'+esc(x.verdict)+'</p>');
  if(x.fac.length)h+='<h3>Ce qui a pesé avant le coup d\'envoi</h3><ul class="pq-fac">'+x.fac.map(f=>'<li class="'+(f.pts>0?'pour':'contre')+'"><span class="pq-pts">'+(f.pts>0?'+':'−')+Math.abs(f.pts)+'</span><div><b'+(f.detail?aide(f.detail):'')+'>'+esc(f.nom)+'</b> '+esc(f.t)+'</div></li>').join('')+'</ul>'
    +'<p class="petit">Le chiffre : combien de chances de victoire sur 100 ce point vous a fait gagner (+) ou perdre (−).</p>';
  else h+='<p>Rien ne séparait vraiment les deux équipes avant le match : tout s\'est joué sur le terrain.</p>';
  if(x.pend.length)h+='<h3>Pendant le match</h3><ul>'+x.pend.map(p=>'<li>'+esc(p.t)+'</li>').join('')+'</ul>';
  if(x.lecon)h+='<div class="encadre pq-lecon"><h3>'+(x.r==='v'?'Pour la suite':'La leçon')+'</h3><p>'+esc(x.lecon)+'</p></div>';
  return h;
}
/* ================= LABO 10/10 (17/12) : la une qui tient en un écran =================
   Le titre, le score, VOTRE match en trois lignes (résultat, héros, coup dur), une phrase qui dit pourquoi,
   puis le sommaire classé par intérêt (ce qui est nouveau d'abord). Le détail (vos choix, le tournant) passe en page « Pourquoi ? ».
   Les données viennent de g.bref et g.carnet (gazette2.js) ; les anciens numéros, sans g.bref, gardent l'ancienne une. */
function uneBrefHTML(g){const b=g.bref,h=g.homme;if(!b)return'';
  const res={v:'Victoire',n:'Match nul',d:'Défaite'}[b.r],sc=b.sc[0]+' – '+b.sc[1];
  const hr=b.heros||{},faits=(hr.faits||[]).join(', '),memeH=h&&h.moi&&h.nom===hr.nom;
  const photo=h&&h.race?'<figure class="ub-photo'+(h.moi?' moi':'')+'"><img alt="'+esc(h.nom)+'" src="'+img(h.race,h.tete)+'"><figcaption>'+(h.f?'Femme':'Homme')+' du match<b>'+esc(h.nom)+'</b><small>'+fr(h.note)+' / 10 · '+esc(h.club)+'</small></figcaption></figure>':'';
  let x='<div class="une-bref r-'+b.r+'"><ul class="ub-l">' /* 17/12 (Juju) : la grande photo de l'homme du match revient en tête (uneEnTete), plus de vignette ici */
    +'<li><span class="ub-k">Votre match</span><b>'+res+' '+sc+'</b> '+(b.dom?'contre ':'chez ')+esc(b.adv)+'</li>'
    +'<li><span class="ub-k">'+(memeH?(hr.f?'Votre héroïne, femme du match':'Votre héros, homme du match'):hr.f?'Votre héroïne':'Votre héros')+'</span><b>'+esc(hr.nom||'')+'</b>'+(hr.surnom?' « '+esc(hr.surnom)+' »':'')+', '+fr(hr.note)+' / 10'+(faits?' · '+esc(faits):'')+'</li>'
    +'<li class="ub-coup '+(b.coup&&b.coup.k||'ok')+'"><span class="ub-k">'+(b.coup&&b.coup.k!=='ok'?'Coup dur':'Infirmerie')+'</span>'+esc(b.coup?b.coup.t:'')+'</li></ul></div>';
  if(b.raison){const c=b.choix||[0,0];const ch=c[0]||c[1]?'Vos choix : '+(c[0]?pl(c[0],'a payé','ont payé'):'')+(c[0]&&c[1]?', ':'')+(c[1]?pl(c[1],'a coûté','ont coûté'):'')+' · ':'';
    x+='<button class="ub-pq '+b.r+'" data-act="pageG" data-v="1"><span class="ub-k">Pourquoi, en une phrase</span><b>'+esc(b.raison)+'</b>'+(b.plan?'<span class="ub-plan">'+esc(b.plan)+'</span>':'')+'<span class="s">'+ch+'le détail ›</span></button>'}
  return x}
function carnetHTML(L){return'<div class="carnet-club"><span class="cc-t">Le carnet du club</span><ul>'+L.map(c=>'<li class="cc-'+c.k+'">'+esc(c.t)+'</li>').join('')+'</ul></div>'}
/* LABO 10/10 (t5) : la page « Pourquoi ? » sans redites. Une seule mention par fait, une seule unité (les chances de victoire sur 100),
   l'essentiel d'abord : la phrase → les chances au coup d'envoi → le tournant → ce qui a pesé (du plus lourd au plus léger, le tournant en moins)
   → vos choix sur le terrain (sans ce qui est déjà dans la liste) → pendant le match → la leçon (une fois) → la buvette (ce qui reste de neuf).
   Les « +8 % » du moteur disparaissent des textes : le chiffre en chances est à côté. Anciens numéros (sans g.bref) : page d'avant. */
const PQ_CHOIX=['duel','plan','consigne','forme','etats','strat','bonus','philo','effectif','styles'];
function sansPct(t){t=String(t||'').replace(/votre public vaut \d+ ?% de plus/,'votre public vous portait').replace(/\s*\([+−-]?\d+(?:[,.]\d+)? ?%\)/g,'')
  .replace(/\s*:\s*(?:bonus de )?[+−-]?\d+(?:[,.]\d+)? ?%[^.;]*(?=[.;]|$)/g,'').replace(/\s*:\s*\.$/,'.').trim();return t&&!/[.!?…»]$/.test(t)?t+'.':t}
/* LABO 10/10 (t6) : le fait du match en phrase (pq.fait.phrase), seulement s'il n'est pas déjà dans la phrase affichée (vieilles gazettes, phrase de repli) */
function faitSeul(x,dite){const f=x&&x.fait;if(!f||!f.t)return'';const t=String(f.t).toLowerCase();if(dite&&String(dite).toLowerCase().includes(t.slice(0,Math.min(40,t.length))))return'';
  const ph=f.phrase||(typeof typoFr==='function'?typoFr(f.t)+'.':f.t.charAt(0).toUpperCase()+f.t.slice(1)+'.');return'<p class="pq-fait'+(f.sens>0?' pour':f.sens<0?' contre':'')+'">'+esc(ph)+'</p>'}
function pageQuoi(g){const x=g.pourquoi,a=g.article,b=g.bref||{},tr=g.tournant;let h='';
  const phrase=b.raison||x.phrase||x.verdict;if(phrase)h+='<p class="pq-phrase '+(b.r||x.r||'')+(x.surprise?' surprise':'')+'">'+esc(phrase)+'</p>';
  h+=faitSeul(x,phrase);
  const nb=(n,un,des)=>n+' '+(n>1?des:un);
  h+='<p class="pq-intro">Au coup d\'envoi, sur 100 matchs joués avec les choix des deux camps :</p>'
    +'<div class="pq-barre" role="img" aria-label="'+nb(x.v,'victoire','victoires')+', '+nb(x.n,'nul','nuls')+', '+nb(x.d,'défaite','défaites')+' sur 100"><i class="v" style="width:'+x.v+'%">'+(x.v>=10?x.v:'')+'</i><i class="n" style="width:'+x.n+'%">'+(x.n>=10?x.n:'')+'</i><i class="d" style="width:'+x.d+'%">'+(x.d>=10?x.d:'')+'</i></div>'
    +'<div class="pq-leg"><span>'+nb(x.v,'victoire','victoires')+'</span><span>'+nb(x.n,'nul','nuls')+'</span><span>'+nb(x.d,'défaite','défaites')+'</span></div>';
  const fac=(x.fac||[]).slice(),ftr=tr&&/chances/.test(tr.tag||'')?fac.find(f=>f.t===tr.t):null;
  const cats=new Set(fac.map(f=>f.c));
  if(tr&&tr.t)h+='<div class="tournant '+(tr.pour?'pour':'contre')+'"><span class="tq-tag">Le tournant du match</span><p class="tq-t">'+esc(sansPct(tr.t))+'</p><p class="tq-pts">'+esc(tr.tag)+'</p></div>';
  const L=fac.filter(f=>f!==ftr).sort((p,q)=>Math.abs(q.pts)-Math.abs(p.pts));
  if(L.length)h+='<h3>Ce qui a pesé avant le match</h3><ul class="pq-fac">'+L.map(f=>'<li class="'+(f.pts>0?'pour':'contre')+'"><span class="pq-pts">'+(f.pts>0?'+':'−')+Math.abs(f.pts)+'</span><div><b>'+esc(f.nom)+(PQ_CHOIX.includes(f.c)&&!/^Leur/.test(f.t)?' <small class="pq-vc">votre choix</small>':'')+'</b> '+esc(sansPct(f.t))+'</div></li>').join('')+'</ul>'
    +'<p class="petit">Le chiffre : les chances de victoire sur 100 que ce point vous a fait gagner (+) ou perdre (−).</p>';
  else if(!ftr)h+='<p>Rien ne séparait vraiment les deux équipes avant le match : tout s\'est joué sur le terrain.</p>';
  /* vos choix, sur le terrain : sans ce que la liste vient de dire */
  const C=(a.choix||[]).filter(([sg,t])=>!((cats.has('etats')&&/composition/i.test(t))||(cats.has('forme')&&/^Forme de vos titulaires/.test(t))||((cats.has('duel')||cats.has('plan'))&&/a contré (le leur|le vôtre)|^Au total, /.test(t)) /* 18/12 : le verdict du plan (une seule source) n'est dit qu'une fois */||(cats.has('strat')&&/stratège/.test(t))));
  const consL=C.some(([sg,t])=>/^Consigne/.test(t));
  if(C.length)h+='<div class="choix-comptes pq-choix"><span class="t">Vos choix, sur le terrain</span>'+C.map(([sg,t])=>'<p class="'+(sg==='+'?'pos':sg==='−'?'neg':'neu')+'"><b>'+sg+'</b> '+esc(sansPct(t))+'</p>').join('')+'</div>';
  const vu=new Set();
  const pend=(x.pend||[]).map(p=>sansPct(p.t)).filter(t=>!((cats.has('duel')||cats.has('plan'))&&/contr|Au total, /.test(t))&&!(consL&&/^Sortis sur blessure/.test(t))&&!vu.has(t)&&vu.add(t));
  if(pend.length)h+='<h3>Pendant le match</h3><ul>'+pend.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
  const lec=x.lecon||(tr&&tr.lecon);if(lec)h+='<div class="encadre pq-lecon"><h3>'+(x.r==='v'?'Pour la suite':'La leçon')+'</h3><p>'+esc(lec)+'</p></div>';
  /* la buvette : seulement ce qui n'a pas été dit plus haut */
  const A=g.analyse||[],K=g.analyseK;let B;
  if(K&&K.length===A.length){const dit={verdict:1,compo:cats.has('etats')||C.some(([s0,t])=>/composition/i.test(t))||(a.choix||[]).some(([s0,t])=>/composition/i.test(t)),forme:cats.has('forme')||(a.choix||[]).some(([s0,t])=>/^Forme/.test(t)),consigne:consL,plan:cats.has('duel')||cats.has('plan')||(a.choix||[]).some(([s0,t])=>/plan|signature/i.test(t)),strat:cats.has('strat')||(a.choix||[]).some(([s0,t])=>/stratège/.test(t)),marque:(a.choix||[]).some(([s0,t])=>/^Votre marquage/.test(t))};
    B=A.filter((l,k)=>!dit[K[k]]||(K[k]==='marque'&&!/votre marquage|Le marquage de|collé à ses basques|marqué de près, n'a/.test(l)))}
  else B=A.slice(1);
  B=B.map(sansPct);
  if(B.length)h+='<div class="encadre"><h3>Vu de la buvette, par notre expert</h3><ul>'+B.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul></div>';
  if(a.histo)h+='<p class="histo-duel">'+esc(a.histo)+'</p>';
  return h}
/* la page « Pourquoi ? » commence par la phrase, puis ce qui était sur l'ancienne une : vos choix, le tournant, l'historique du duel */
function pourquoiTeteHTML(g){const a=g.article,b=g.bref;let h='';
  if(b&&b.raison)h+='<p class="pq-phrase '+b.r+'">'+esc(b.raison)+'</p>';
  if(g.tournant)h+=tournantHTML(g.tournant);
  if(a.choix&&a.choix.length)h+='<div class="choix-comptes pq-choix"><span class="t">Vos choix ont compté</span>'+a.choix.map(([sg,t])=>'<p class="'+(sg==='+'?'pos':sg==='−'?'neg':'neu')+'"><b>'+sg+'</b> '+esc(t)+'</p>').join('')+'</div>';
  if(a.histo)h+='<p class="histo-duel">'+esc(a.histo)+'</p>';
  return h}
/* le sommaire : chaque page a un intérêt (ce qui est rare ou vous concerne passe devant) et une accroche */
function interetPage(g,x){const a=g.article,r=g.recits,c=g.coulisses,ru=g.rubriques;
  const evMoi=r&&((r.fils||[]).some(f=>f.moi&&(f.fin||f.annonce))||(r.riv||[]).some(v=>v.moi)),ev=r&&((r.fils||[]).find(f=>f.fin&&f.moi)||(r.fils||[]).find(f=>f.annonce&&f.moi)||(r.fils||[]).find(f=>f.fin)||(r.fils||[]).find(f=>f.annonce));
  const nbBut=(a.paras||[]).filter(p=>p.but).length,nbBl=(a.paras||[]).filter(p=>p.bl).length;
  const ami=ru&&(ru.courrier||[]).find(l=>l.ami);
  switch(x.id){
    case'necro':return{n:100,neuf:1,t:'Le carnet noir : '+pl(g.deuils.length,'joueur tombé','joueurs tombés')+' au combat'};
    case'saison':return{n:98,neuf:1,t:'Le palmarès : '+(g.final&&g.final.champion?esc(g.final.champion)+' remporte le Bol de Bois':'la saison est finie')};
    case'gourdin':return{n:95,neuf:1,t:'La Semaine du Gourdin'};
    case'coupe':{const m=g.coupe&&g.coupe.mien;return{n:m?90:55,neuf:m?1:0,t:m?(m.gagne?(g.coupe.fin?'Vous remportez la coupe !':'Qualifiés en coupe !'):(g.coupe.finaliste?'Finalistes de la coupe':'Éliminés de la coupe')):'La coupe : les résultats du tour'}}
    case'feuilleton':return{n:evMoi?85:62,neuf:ev&&(ev.fin||ev.annonce)?1:0,t:ev?(ev.fin?'Dénouement : ':ev.annonce?'Nouveau feuilleton : ':'')+esc(ev.titre):(r.riv||[]).length?'Rivalités : la ligue s\'échauffe':'Les feuilletons de la saison'};
    case'r1':case'recit':return{n:75,t:'Le récit du match'+(nbBut||nbBl?' ('+[nbBut?pl(nbBut,'but'):'',nbBl?pl(nbBl,'civière'):''].filter(Boolean).join(', ')+')':'')};
    case'ligue':{const m=(g.mini||[]).find(t=>t.moi);return{n:60,t:'Ailleurs dans la ligue'+(m?' · vous êtes '+m.rang+(m.rang===1?'er':'e'):'')}}
    case'coulisses':return x._rub&&ami?{n:85,neuf:1,t:'Courrier des lecteurs : une lettre de '+esc(ami.de)}:{n:58,t:(c&&c.itw?'L\'interview de '+esc(c.itw.nom):'Les coulisses')+(x._rub?', le Vieux Gaspard et l\'horoscope':'')};
    case'notes':{const n=(g.notes||[])[0];return{n:55,t:'Les notes'+(n?' · '+esc(n.nom)+' en tête ('+fr(n.note)+')':'')}}
    case'rubriques':return{n:ami?85:48,neuf:ami?1:0,t:ami?'Courrier des lecteurs : une lettre de '+esc(ami.de):'Le billet du Vieux Gaspard et l\'horoscope'};
    case'club':{const n0=x._nt&&(g.notes||[])[0];return{n:g.vente?88:n0?55:45,neuf:g.vente?1:0,t:g.vente?'Les huissiers ont vendu '+esc(g.vente.nom):n0?'Les notes · '+esc(n0.nom)+' en tête ('+fr(n0.note)+'), et les comptes':'Les comptes du club · '+g.solde+' po en caisse'}}
    case'analyse':return{n:35,t:'L\'analyse de l\'expert'};
    case'tableau':return{n:g.tableau&&g.tableau.neuf?80:50,neuf:g.tableau&&g.tableau.neuf?1:0,t:g.tableau&&g.tableau.neuf?'Nouvelle signature au carnet !':'Le tableau noir : la chronique des plans'};
  }return{n:40,t:x.court}}
function classerPages(g,P){
  const une=P[0],pq=P.find(x=>x.id==='pourquoi'),r2=P.find(x=>x.id==='r2');
  const reste=P.filter(x=>x!==une&&x!==pq&&x!==r2).map((x,k)=>Object.assign(x,{_i:interetPage(g,x),_k:k}));
  reste.sort((a,b)=>b._i.n-a._i.n||a._k-b._k);
  const Q=[une].concat(pq?[pq]:[]);reste.forEach(x=>{Q.push(x);if(x.id==='r1'&&r2)Q.push(r2)});
  const som='<nav class="une-som" aria-label="Dans ce numéro"><span class="us-t">Dans ce numéro</span>'+Q.map((x,k)=>({x,k})).filter(o=>o.x._i).slice(0,4)
    .map(o=>'<button data-act="pageG" data-v="'+o.k+'"'+(o.x._i.neuf?' class="neuf"':'')+'>'+(o.x._i.neuf?'<span class="us-neuf">Nouveau</span>':'')+'<span class="us-l">'+o.x._i.t+'</span><span class="us-p">p. '+(o.k+1)+' ›</span></button>').join('')
    +(()=>{const L=Q.filter(x=>x._i).slice(4).map(x=>x.court);return L.length?'<span class="us-plus">Et aussi : '+L.join(' · ')+'</span>':''})()+'</nav>';
  const mk='<div class="ligne-boutons partage-une">',at=une.html.indexOf('<div class="carnet-club">')>=0?'<div class="carnet-club">':mk;
  if(une.html.indexOf(at)>=0)une.html=une.html.replace(at,som+at);else une.html+=som;
  Q.forEach(x=>{if(x._i&&x._i.neuf&&x.court.indexOf('•')<0)x.court='• '+x.court;delete x._i;delete x._k});
  return Q}
function vueGazette(){
  if(!S.gazettes.length)return'<section class="bloc"><div class="panneau"><p style="margin:0">Aucun numéro pour l\'instant. La gazette paraît après chaque journée.</p></div></section>';
  const idx=numero<0||numero>=S.gazettes.length?S.gazettes.length-1:numero;const g=S.gazettes[idx];
  const P=pagesGazette(g);pageG=Math.max(0,Math.min(P.length-1,pageG));const pg=P[pageG];
  /* LABO (13/12, lot 6) : la gazette finit en suspens : l'affiche du prochain match et un bruit de taverne */
  if((pageG===P.length-1)&&idx===S.gazettes.length-1&&S.phase==='saison'&&!S.fini){const moi=moiT(),pm=prochainMatch(S,moi);if(pm){ /* 15/12 : gazette à suspense en essai */
    const carnet=(moi.strat&&moi.strat.carnet)||[],inc=SCHEMA_IDS.filter(k=>!carnet.includes(k)&&SCHEMAS[k].rumeur),ru=inc.length?SCHEMAS[inc[((S.jour||0)*7+S.saison)%inc.length]].rumeur:null;
    pg.html+='<div class="gz-suspens"><span class="gz-s-t">À suivre</span><p class="gz-s-aff"><b>'+esc(pm.dom?moi.court:pm.adv.court)+'</b> – <b>'+esc(pm.dom?pm.adv.court:moi.court)+'</b><small>journée '+((S.jour||0)+1)+(declDe(S,pm.adv.id)?' · '+esc(pm.adv.court)+' a déjà parlé à la presse':'')+'</small></p>'+(ru?'<p class="gz-s-ru"><b>Bruit de taverne :</b> '+esc(ru)+'</p>':'')+'<button class="gz-preparer" data-act="preparer">Préparer le prochain match ›</button></div>'}} /* 18/12 (ergonomie) : de la dernière page au vestiaire en un toucher */
  let h=(S.gazettes.length>=2?astuce('gazette-noms','Touchez le nom d\'un joueur adverse dans la gazette pour noter sa dangerosité (1 à 3 crânes) : vous le retrouverez avant chaque match.'):'')+'<div class="gz-haut"><div class="sommaire" role="tablist" aria-label="Sommaire">'+P.map((x,i)=>'<button role="tab" data-act="pageG" data-v="'+i+'" aria-selected="'+(i===pageG)+'">'+x.court+'</button>').join('')+'</div>'
    +'</div>';
  if(pageG===0&&idx===S.gazettes.length-1&&primesActives().length)pg.html+=affichesRecherche('Avis de recherche du Gourdin').replace('<section class="bloc">','<section class="bloc gz-wanted">');
  if(pageG===0&&S.gazettes.length>1)pg.html+='<label class="archives-l">Lire un ancien numéro <select class="archives" data-act="numeroSel">'+S.gazettes.map((x,i)=>'<option value="'+i+'"'+(i===idx?' selected':'')+'>Saison '+x.saison+', journée '+x.jour+(i===S.gazettes.length-1?' (dernier)':'')+'</option>').slice().reverse().join('')+'</select></label>';
  h+='<div class="gz-cadre"><article class="gazette pages'+(tombe?' tombe':'')+(sensG>0?' tourne-g':sensG<0?' tourne-d':'')+'" aria-live="polite">'+pg.html
    +'<div class="folio">— '+(pageG+1)+' / '+P.length+' —</div></article></div>';
  const der=pageG===P.length-1;
  h+='<div class="gz-nav"><button class="discret" data-act="pageG" data-v="'+(pageG-1)+'" '+(pageG?'':'disabled')+' aria-label="Page précédente">‹ Préc.</button>'
    +'<div class="points">'+P.map((x,i)=>'<button class="pt'+(i===pageG?' on':'')+'" data-act="pageG" data-v="'+i+'" aria-label="Page '+(i+1)+'"'+(x.titre?' title="'+esc(x.titre)+'"':'')+'></button>').join('')+'</div>'
    +(der&&S.phase==='saison'&&!S.fini&&idx===S.gazettes.length-1?'<button class="discret or" data-act="vue" data-v="vestiaire">Au vestiaire ›</button>':'<button class="discret or" data-act="pageG" data-v="'+(pageG+1)+'" '+(der?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button>')+'</div>';
  sensG=0;
  return h;
}
function tournerPage(n,seul){const g=S.gazettes[numero<0?S.gazettes.length-1:numero];if(!g)return;const N=pagesGazette(g).length;if(n<0||n>=N||n===pageG)return;sensG=n>pageG?1:-1;pageG=n;Son.toucher();Son.jouer('journal');if(seul)rendre();window.scrollTo(0,0)}
function podium(titre,f,unite,min){
  const L=tousLesJoueurs(S).filter(o=>f(o.p)>0&&(!min||o.p.snb>=min)).sort((a,b)=>f(b.p)-f(a.p)).slice(0,5);
  return'<div><h3>'+titre+'</h3>'+(L.length?'<ol>'+L.map(o=>'<li><button class="lien" data-act="fiche" data-id="'+o.p.id+'">'+esc(o.p.nom)+'</button> ('+esc(o.T.court)+') : '+unite(f(o.p))+'</li>').join('')+'</ol>':'<p class="note" style="margin:0">Personne pour l\'instant.</p>')+'</div>';
}
function albumLegendes(){
  const vus=new Set(S.legVues||[]);const ou={};S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.leg)ou[p.leg]=T}));
  let h='<section class="bloc"><h2>Les légendes du Wood Bowl <small>'+vus.size+' sur '+LEGENDES.filter(legendeActive).length+' rencontrées</small></h2><p class="note" style="margin-top:0">Des joueurs et joueuses de légende, uniques, chacun avec son pouvoir. On les croise au marché, à l\'intersaison ou chez un adversaire. Chacun n\'existe qu\'une fois par partie.</p><div class="album">';
  RACE_IDS.concat(LEGENDES.some(l=>l.race==='mastodonte')?['mastodonte']:[]).forEach(r=>{h+='<h3 class="album-r">'+(r==='mastodonte'?'Mastodontes':RACES[r].pl)+'</h3><div class="album-l">'+LEGENDES.filter(l=>l.race===r&&legendeActive(l)).map(L=>{
    if(!vus.has(L.id))return'<div class="leg-carte cachee"><div class="sil">?</div><b>???</b><small>'+L.poste+'</small></div>';
    const T=ou[L.id];return'<button class="leg-carte" data-act="legende" data-v="'+L.id+'"><img alt="" src="img/leg/'+L.id+'.jpg"><b>'+esc(L.nom)+'</b><small>'+L.poste+' · '+pvVu(L.pv,{leg:L.id}).nom+'</small><small class="ou">'+(T?(T.id===0?'Dans votre club':esc(T.court)):'Libre')+'</small></button>'}).join('')+'</div>'});
  return h+'</div></section>';
}
function vueFicheLegende(){
  const L=legendeDe(legVue);if(!L){legVue=null;return''}
  return'<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Légende"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><div class="c80 legendaire" style="--c:#c99a2e"><div class="haut"><span class="marque">✦ LÉGENDE ✦</span><span class="peuple">'+RACES[L.race].nom+'</span></div><div class="photo"><img alt="Portrait de '+esc(L.nom)+'" src="img/leg/'+L.id+'.jpg"><div class="rond">'+L.poste+'</div></div><div class="bandeau-nom"><b>'+esc(L.nom)+'</b></div><div class="club"><span>'+RACES[L.race].nom+'</span><span>'+L.id+'</span></div></div>'
    +'<div class="dos"><div class="pouvoir"><small>Pouvoir légendaire</small><b>'+pvVu(L.pv,{leg:L.id}).nom+'</b> : '+pvVu(L.pv,{leg:L.id}).desc+'<p class="bio">'+L.bio+'</p></div></div><div class="actions"><button class="discret" data-act="fermer">Fermer</button></div></div></div>';
}
/* LABO (15/12) : les Légendes, sous-onglet de Ligue, en galerie serrée */
/* LABO (15/12) : les reliques de Krom, à l'écran */
const relPastille=T=>{if((!S)||!S.reliques)return'';const L=reliquesDe(S,T.id);return L.length?'<span class="rel-past" title="'+esc(L.map(r=>r.court).join(', '))+'">'+L.map(r=>r.ico).join('')+'</span>':''};
function vitrineReliques(){if((!S))return'';const R=S.reliques||{liste:[],prochaine:0,log:[]};
  if(!R.liste.length&&!R.reveils&&!R.prochaine&&!(R.log&&R.log.length))return''; /* Juju : la vitrine reste cachée tant qu'aucune pièce n'a été gagnée (surprise à la fin de la saison 1) */
  const det=k=>{const x=R.liste.find(r=>r.k===k);if(!x)return null;const T=S.teams[x.club];return T&&(!x.nom||T.court===x.nom)?T:{id:-1,court:x.nom||'?'}};
  return'<section class="bloc"><h2>Les reliques de Krom '+qm('Un ancien dieu du Wood Bowl, dit-on. Chaque pièce a un don et une malédiction, loin du terrain : sur la pelouse, elle ne change rien. Battez son détenteur en match officiel pour la lui prendre.')+'</h2><div class="panneau rel-vitrine">'
    +RELIQUES.filter(r=>det(r.k)).map((r,i)=>{const T=det(r.k),venir=false;return'<div class="rel'+(T?' prise':'')+(T&&T.id===moiT().id?' moi':'')+'"><span class="rel-i">'+r.ico+'</span><b>'+esc(r.court)+'</b><small>'+(T?esc(T.court):venir?'saison '+(Math.max(S.saison,2)+(i-R.prochaine))+(i===R.prochaine&&S.phase!=='inter'&&S.saison>=2?' (en jeu)':''):'—')+'</small></div>'}).join('')
    +'</div>'+piecesDonsHTML(RELIQUES.filter(r=>det(r.k)))+(R.log&&R.log.length?'<p class="note rel-log">'+esc(R.log[0])+'</p>':'')+(R.reveils?'<p class="note">Krom s\'est déjà réveillé '+pl(R.reveils,'fois')+' dans cette ligue.</p>':'')+'</section>'}
/* 19/12 : le don et la malédiction de chaque pièce, une ligne chacun */
function piecesDonsHTML(L){return L&&L.length?'<ul class="rel-dons">'+L.map(r=>'<li><span class="rel-i">'+r.ico+'</span><div><b>'+esc(r.court)+'</b><p><i>Don</i> · '+esc(r.don)+'</p><p class="mal"><i>Prix</i> · '+esc(r.mal)+'</p></div></li>').join('')+'</ul>':''}
/* 19/12 : le crâne murmure (don du Casque) : seulement au détenteur, pour le prochain adversaire */
function murmureVu(adv){const m=S&&S.murmure;if(!m||m.s!==S.saison||m.j!==(S.jour||0)||!adv||m.advNom!==adv.court)return null;if(!(S.reliques&&reliquesDe(S,moiT().id).some(r=>r.k==='casque')))return null;return m}
function murmureHTML(adv,court){const m=murmureVu(adv);if(!m)return'';const moi=moiT();
  const plan=m.plan?(TACTIQUES[m.plan]&&TACTIQUES[m.plan].secret&&!connaitTac(moi,m.plan)?'une formation que vous ne connaissez pas':'<b>'+esc(nomTacPour(moi,m.plan).toLowerCase())+'</b>')+' ('+m.planN+' fois sur '+m.n+')':null;
  const n=m.note;
  return'<p class="murmure">'+(court?'':'💀 <b>Le Casque murmure.</b> ')+(plan?'Leur plan favori : '+plan+'. ':'Ils n\'ont encore rien montré : le Casque n\'a pas de plan à vous souffler. ')
    +(n?'Et il chuchote un secret sur '+esc(n.nom)+' ('+esc(n.poste.toLowerCase())+') : '+esc(n.q.toLowerCase())+' <b>« '+esc(n.mot)+' »</b>. Comment il le sait ? Mieux vaut ne pas demander.':'')+'</p>'}
function relGazetteHTML(g){if((!g.reliques)||!g.reliques.length)return'';const rev=g.reliques.find(e=>e.k==='reveil');
  return'<div class="rel-gaz'+(rev?' reveil':'')+'"><span class="rel-gaz-t">'+(rev?'Krom se réveille !':'Les reliques de Krom')+'</span>'+g.reliques.map(e=>'<p>'+(e.r&&relique(e.r)?relique(e.r).ico+' ':'')+esc(e.t)+'</p>').join('')+'</div>'}
function vueLegendesEssai(){const vus=new Set(S.legVues||[]),ou={};S.teams.forEach(T=>T.joueurs.forEach(p=>{if(p.leg)ou[p.leg]=T}));
  const A=LEGENDES.filter(legendeActive),V=A.filter(l=>vus.has(l.id)),I=A.length-V.length;
  let h='<section class="bloc"><h2>Les légendes <small>'+V.length+' sur '+A.length+' rencontrées</small> '+qm('Des joueurs uniques, chacun avec son pouvoir. On les croise au marché, à l\'intersaison ou chez un adversaire. Chacun n\'existe qu\'une fois par partie.')+'</h2><div class="galerie">'
    +V.map(L=>{const T=ou[L.id];return'<button class="gal-c" data-act="legende" data-v="'+L.id+'"><img alt="" src="img/leg/'+L.id+'.jpg"><b>'+esc(L.nom.split(' ')[0])+'</b><small>'+(T?(T.id===0?'chez vous':esc(T.court)):'libre')+'</small></button>'}).join('')
    +(I?'<div class="gal-c cachee"><span class="sil">+'+I+'</span><small>à découvrir</small></div>':'')+'</div></section>';
  if(S.fame.length)h+='<section class="bloc"><h2>Mur des légendes '+qm('Chaque fin de saison, les meilleurs joueurs de la ligue entrent au mur. '+CRITERES.map(c=>c.titre+' : '+c.crit).join(' ; ')+'.')+'</h2><div class="galerie mur-g">'+S.fame.slice().sort((x,y)=>(y.saison-x.saison)||((y.grand?1:0)-(x.grand?1:0))).map(f=>'<figure class="gal-c'+(f.grand?' grand':'')+'"><img alt="" src="'+tableau(f.race,f.tete)+'"><b>'+esc(f.nom.split(' ')[0])+'</b><small>'+esc(f.titre)+' · s'+f.saison+'</small></figure>').join('')+'</div></section>';
  else h+='<section class="bloc"><h2>Mur des légendes</h2><p class="note">Vide pour l\'instant : les meilleurs joueurs y entrent à la fin de chaque saison.</p></section>';
  if(S.morts.length)h+='<section class="bloc"><details class="regles"><summary>Tombés au champ d\'honneur <small>('+S.morts.length+')</small></summary><ul style="margin:6px 0 0;padding-left:18px">'+S.morts.slice().reverse().map(m=>'<li'+(m.moi?' class="mien"':'')+'>'+(m.moi?'† <b>'+esc(m.nom)+'</b>':esc(m.nom))+' ('+esc(m.club)+'), saison '+m.saison+', journée '+m.jour+(m.par?', par '+esc(m.par):'')+'</li>').join('')+'</ul></details></section>';
  return h}
function vueLegendes(){
  let h=albumLegendes()+'<section class="bloc"><p class="note" style="margin-top:0">Chaque fin de saison, les meilleurs joueurs de la ligue entrent au mur, avec leur portrait peint. Le joueur de la saison a droit au grand cadre doré.</p></section>';
  h+='<section class="bloc"><h2>Mur des légendes</h2>'+(S.fame.length?'<div class="mur">'+S.fame.slice().sort((x,y)=>(y.saison-x.saison)||((y.grand?1:0)-(x.grand?1:0))).map(f=>'<figure class="tableau'+(f.grand?' grand':'')+'" style="margin:0"><div class="cadre'+(f.grand?'':' bois')+'"><img alt="Portrait peint de '+esc(f.nom)+'" src="'+tableau(f.race,f.tete)+'"></div><figcaption class="plaque"><div class="prix">'+esc(f.titre)+' · saison '+f.saison+'</div><div class="qui">'+esc(f.nom)+'</div><div class="ou">'+esc(f.club)+(f.detail?' · '+esc(f.detail):'')+'</div></figcaption></figure>').join('')+'</div>':'<div class="panneau"><p class="note" style="margin:0">Le mur attend ses premières légendes. Leurs portraits peints y seront accrochés à la fin de chaque saison.</p></div>')
    +'<ul class="criteres">'+CRITERES.map(c=>'<li><b>'+c.titre+'</b> : '+c.crit+'</li>').join('')+'</ul></section>';
  if(S.morts.length)h+='<section class="bloc"><h2>Tombés au champ d\'honneur</h2><div class="panneau"><ul style="margin:0;padding-left:18px">'+S.morts.slice().reverse().map(m=>'<li'+(m.moi?' class="mien"':'')+'>'+(m.moi?'† <b>'+esc(m.nom)+'</b>':esc(m.nom))+' ('+esc(m.club)+'), saison '+m.saison+', journée '+m.jour+(m.par?', sous les coups de '+esc(m.par):'')+'</li>').join('')+'</ul></div></section>';
  return h;
}
function vueLigueComplet(){
  const fige=S.phase==='inter'&&S.classFinal;const cl=fige?S.classFinal:classement(S);const d=S.div||4;const nT=cl.length;
  const zone=i=>{if(fige&&S.inter&&S.inter.mouv){const dd=S.inter.mouv.de;return i<MONTEES&&dd>1?' monte':i===nT-1&&dd<4?' descend':''}return i<MONTEES&&d>1?' monte':i===nT-1&&d<4?' descend':''};
  let h='<section class="bloc"><h2>Classement <small>'+(fige?'final · '+esc(S.classFinalDiv||'')+' · touchez un club pour l\'observer':'touchez un club pour l\'observer')+'</small></h2>'+(fige?'':bandeauDivision())+'<div class="panneau" style="padding:6px 10px"><table class="classement"><thead><tr><th></th><th>Club</th><th>J</th><th>G</th><th>N</th><th>P</th><th>Diff</th><th>Pts</th></tr></thead><tbody>'
    +cl.map((T,i)=>'<tr class="'+(T.id===0?'moi':'')+zone(i)+'"><td>'+(i+1)+'</td><td>'+blason(T,16)+' '+((()=>{const V=fige?S.teams.find(t=>t.nom===T.nom):T,k=V?S.teams.indexOf(V):-1; /* 21/12 (Juju) : à l'intersaison aussi, on touche un club pour voir son effectif (échanges) */
      return k<0?esc(T.court):'<button class="lien" data-act="club" data-id="'+k+'">'+esc(T.court)+'</button>'})())+medailleHTML(T)+bonnetHTML(T)+relPastille(T)+flamme(T)+'<span class="forme" aria-label="Forme récente">'+formeClub(T)+'</span></td><td>'+T.j+'</td><td>'+T.g+'</td><td>'+T.n+'</td><td>'+T.p+'</td><td>'+(T.bp-T.bc>0?'+':'')+(T.bp-T.bc)+'</td><td class="pts">'+T.pts+'</td></tr>').join('')+'</tbody></table></div></section>';
  h+='<section class="bloc"><h2>De qui se méfier <small>cette saison</small></h2><div class="panneau palmares">'
    +podium('Meilleures notes',p=>p.snb?Math.round(p.sn/p.snb*10)/10:0,x=>fr(x)+' de moyenne',3)
    +podium('Buteurs',p=>p.sb,x=>pl(x,'but'))+podium('Passeurs décisifs',p=>p.spd,x=>pl(x,'passe','passes'))
    +podium('Bouchers',p=>p.sv,x=>pl(x,'adversaire sorti','adversaires sortis'))+podium('Abonnés aux cartons',p=>p.sj,x=>pl(x,'jaune'))+'</div></section>';
  h+=blocCoupe();
  if(S.phase==='saison')h+='<section class="bloc"><h2>Votre calendrier</h2><p class="note"><a href="#cal-autres" class="lien-cal">Voir le calendrier des autres clubs ↓</a></p><div class="panneau calendrier">'+S.calendrier.map((m,j)=>{const x=m.find(([a,b])=>a===0||b===0);const adv=S.teams[x[0]===0?x[1]:x[0]];
    return'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini?'moi':'')+'">'+(x[0]===0?'Domicile':'Extérieur')+' · '+adv.nom+(j<S.jour?' (joué)':'')+'</span></div>'}).join('')+'</div></section>'+calendrierComplet();
  
  return h;
}
/* toutes les journées de la saison, avec les scores des matchs déjà joués (utile en ligue pour prévoir) */
let calClub=-1; /* calendrier d'un autre club (-1 : toutes les journées) */
function calendrierComplet(){if(!S.calendrier||!S.calendrier.length)return'';const H=S.histCal||S.hist||[];
  const nom=id=>{const T=S.teams[id];return T?esc(T.court||T.nom):'?'};
  const ids=S.teams.map((T,k)=>k).filter(k=>S.calendrier.some(J=>J.some(m=>m[0]===k||m[1]===k)));
  if(calClub>=0&&!ids.includes(calClub))calClub=-1;
  const choix='<label class="cal-choix">Voir : <select data-act="calClub" aria-label="Calendrier de quel club"><option value="-1"'+(calClub<0?' selected':'')+'>toutes les journées</option>'+ids.filter(k=>k!==0).map(k=>'<option value="'+k+'"'+(calClub===k?' selected':'')+'>le calendrier de '+nom(k)+'</option>').join('')+'</select></label>';
  const score=(j,a,b)=>j<S.jour?H.find(x=>x.s===S.saison&&x.j===j&&x.d===a&&x.e===b):null;
  let corps;
  if(calClub>=0)corps=S.calendrier.map((J,j)=>{const m=J.find(([a,b])=>a===calClub||b===calClub);if(!m)return'<div class="jr"><b>J'+(j+1)+'</b><span>exempt</span></div>';const[a,b]=m,h=score(j,a,b),adv=a===calClub?b:a;
    return'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini?'moi':'')+'"'+(adv===0?' style="font-weight:700"':'')+'>'+(a===calClub?'Domicile':'Extérieur')+' · '+(adv===0?'contre vous':nom(adv))+(h?' <b>'+h.sc[0]+'–'+h.sc[1]+'</b>':'')+'</span></div>'}).join('');
  else corps=S.calendrier.map((J,j)=>'<div class="jr"><b>J'+(j+1)+'</b><span class="'+(j===S.jour&&!S.fini?'moi':'')+'">'+J.map(([a,b])=>{
      const h=score(j,a,b);const mien=a===0||b===0;
      return'<span style="display:block'+(mien?';font-weight:700':'')+'">'+nom(a)+(h?' <b>'+h.sc[0]+'–'+h.sc[1]+'</b> ':' – ')+nom(b)+'</span>'}).join('')+'</span></div>').join('');
  return'<section class="bloc"><h2>Calendrier des autres clubs<a id="cal-autres"></a></h2>'+choix+'<div class="panneau calendrier">'+corps+'</div></section>'}
function relationMarche(p){const moi=moiT();const races=new Set(onzeDe(moi).tit.map(x=>x.race));let h='';
  const al=RACES[p.race].allies.filter(r=>races.has(r)),ri2=RACES[p.race].rivaux.filter(r=>races.has(r));
  if(al.length)h+='<span class="puce gain"'+aide('Ce joueur est l\'allié de vos titulaires '+listeP(al)+' : le titulariser avec eux active un bonus d\'équipe.')+'>Allié de vos '+listeP(al)+'</span>';
  if(ri2.length)h+='<span class="puce alerte"'+aide('Rival de vos titulaires '+listeP(ri2)+' : les aligner ensemble déclenche un malus, sauf si un humain fait le médiateur.')+'>Rival de vos '+listeP(ri2)+'</span>';
  return h}
/* LABO : libre ou sous contrat */
function statutMarche(p){
  if(p.minuit)return'<div class="coeur-txt" style="color:var(--or)">🌙 Marché de minuit'+(p.pacte?' · joueur du pacte : excellent et bradé, mais à chaque victoire où il joue, il prélève '+PACTE_PART+' po pour lui':p.espece?' · mastodonte rare':' · une star de passage, plus chère')+' · parti à l\'aube</div>';
  if(p.pepite)return'<div class="coeur-txt" style="color:var(--or)"'+aide('Votre chineur l\'a vu jouer en cachette : ses notes sont exactes. Il ne vaut pas grand-chose aujourd\'hui, mais son potentiel est énorme. Il coûte le prix de ce qu\'il vaut maintenant, pas de ce qu\'il deviendra.')+'>✦ Pépite dénichée par '+esc(p.pepite)+' · gros potentiel</div>';
  if(p.promesse)return'<div class="coeur-txt" style="color:var(--bon)"'+aide('Un jeune prometteur qui cherche du temps de jeu : il préfère un club mal classé où il jouera vite. Il ne se présente que chez les clubs de la seconde moitié du classement. Gros potentiel, prime réduite.')+'>Jeune prometteur · veut du temps de jeu</div>';
  if(p.club)return'<div class="coeur-txt" style="color:var(--creme)"'+aide('Il joue déjà en ligue : ses notes sont sûres, vous voyez les vraies. En échange, il faut payer son transfert à son club, plus cher qu\'une simple prime.')+'>Sous contrat à '+esc(p.club)+' · notes sûres</div>';
  if(p.libre)return'<div class="coeur-txt" style="color:var(--creme-sourde)"'+aide('Sans club : pas de transfert à payer, seulement une prime d\'embauche, moins chère. Mais personne ne l\'a vu jouer en ligue : ses notes sont floues (à '+p.flou+' points près), et son prix est fixé sur ces notes floues. Bonne ou mauvaise surprise, vous le saurez à la signature.')+'>Joueur libre · notes floues (± '+p.flou+')</div>';
  return'';
}
function carteMarche(p,T){
  const moi=moiT();const b=kk(moi,'chin','bruit');const prix=prixMarche(S,p);const plein=!peutRecruter(S,moi,p);const bloque=huissiers(S)&&!p.gratuit;
  return'<div class="carte'+(p.coeur?' coeur':'')+(p.leg?' leg':'')+(p.espece?' leg':'')+'">'+(p.leg?'<div class="bandeau-leg">✦ Légende de passage au marché ✦</div>':'')+(p.espece?'<div class="bandeau-leg">✦ Un mastodonte se présente ✦</div>':'')+vignette(p,'#7a6650')+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+cranes(p.id)+(p.espece?'<div class="coeur-txt" style="color:var(--or);text-transform:none;letter-spacing:0;font-size:13.5px;font-weight:600">'+esc(ESPECES[p.espece].nom)+' : '+esc(ESPECES[p.espece].effet)+'</div>':'')+(p.coeur?'<div class="coeur-txt">Coup de cœur de votre chineur</div>':'')+(p.gratuit?'<div class="coeur-txt" style="color:var(--bon)"'+aide('Jeune du pays : le centre de formation vous le propose gratuitement tant que votre effectif compte moins de 7 joueurs, même si la caisse est dans le rouge. Il est faible au départ mais a un gros potentiel, et ne coûte que 1 po par match pendant sa première saison.')+'>Jeune du pays · gratuit</div>':'')+statutMarche(p)+'<div class="puces">'+puces(p)+relationMarche(p)+'</div>'+jaugesJoueur(p,p.vu,p.gratuit?0:(typeof p.flou==='number'?p.flou:b))
    +'<div style="font-size:12.5px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(p.vu.m))+(b?' <span style="opacity:.8">(estimé)</span>':'')+' · '+ageCourt(p)+'</div>'+chezVous(p,p.vu)+'</div>'
    +'<div class="achat"><div class="prix-po num">'+(prix?prix+' po':'Gratuit')+'</div>'+(p.club?'<div style="font-size:11px;color:var(--creme-sourde);text-align:center">transfert</div>':p.libre?'<div style="font-size:11px;color:var(--creme-sourde);text-align:center">prime d\'embauche</div>':'')+'<div style="font-size:12px;color:var(--creme-sourde);text-align:center">'+(p.gratuit?p.sal:salaire(p))+' po/match</div><button class="discret" data-act="acheter" data-id="'+p.id+'" '+((prix>0&&moi.or<prix)||plein||bloque?'disabled':'')+'>Recruter</button>'+(!plein&&effectifPlein(moi,p)?'<div style="font-size:11px;color:var(--creme-sourde);text-align:center">ira en attente</div>':'')+'</div></div>';
}
/* les filtres du marché : poste, peuple, et LABO : cadre minimum (le cadre tel que votre chineur le voit) */
const FILTRE_CADRE=[['tous','Tous'],['fer','Fer +'],['bronze','Bronze +'],['argent','Argent +'],['or','Or +'],['mythril','Mythril'],['leg','Légendes']];
function passeFiltres(p){
  if(filtre!=='tous'&&p.poste!==filtre)return false;if(filtreR!=='tous'&&p.race!==filtreR)return false;
  if(filtreC==='tous'||p.leg)return true;if(filtreC==='leg')return false;
  const ordre=CADRES.map(c=>c.k);return ordre.indexOf(cadreDe(S,p,p.vu||null).tier.k)>=ordre.indexOf(filtreC);
}
/* LABO : le marché en liste compacte (une ligne par joueur) ; toucher une ligne déplie sa carte complète */
let marcheOuvert=null;
function vueCompacte(){try{return localStorage.getItem('wb-marche-det')!=='1'}catch(e){return true}}
/* LABO : au marché, d'un coup d'œil : mieux ou moins bien que mon meilleur joueur au même poste */
function flecheCompare(p,vu){const moi=moiT();if(!moi)return'';const v=notePoste(p,vu||null);
  const L=moi.joueurs.filter(x=>x.id!==p.id&&x.poste===p.poste&&!x.mort&&!x.pret&&!x.temp);
  if(!L.length)return'<span class="cmp neuf" title="Vous n\'avez aucun joueur à ce poste">✚ poste vide chez vous</span>';
  const b=L.reduce((a,x)=>notePoste(x)>notePoste(a)?x:a),d=v-notePoste(b);
  return'<span class="cmp '+(d>=3?'mieux':d<=-3?'moins':'egal')+'" title="Comparé à '+esc(b.nom)+', votre meilleur '+p.poste.toLowerCase()+' ('+notePoste(b)+')">'+(d>=3?'↑ +'+d+' sur ':d<=-3?'↓ '+d+' sur ':'≈ ')+esc(String(b.nom).split(' ')[0])+'</span>'}
/* 16/12 : une légende au marché se voit en clair dans la liste (mot « Légende » et son pouvoir, expliqué d'un toucher) */
/* 18/12 (MAJ inter saison 1-2, étape 3) : vendre un joueur à son prix, depuis sa fiche (ligue : au marché commun aux enchères ; solo : offres de l'ordinateur) */
function blocVente(p,moi){if(!nvxOuvert('vente')&&!p.enVente||typeof valeurVente!=='function'||!moi||!moi.joueurs.includes(p))return'';
  const v=valeurVente(p),[a,b]=bornesVente(p),EL=!!S.enLigue;
  if(p.enVente){const o=p.offreV;return'<div class="panneau vente-bloc"><p style="margin-top:0"><b>En vente</b> : prix de départ '+p.enVente.prix+' po'+(EL?' (mise minimale au marché commun, au prochain grand mercato ou à l\'intersaison ; '+(p.sexe==='f'?'elle':'il')+' joue chez vous jusqu\'au dépouillement).':'.')+'</p>'
    +(o?'<p class="note">'+esc(o.clubNom)+' propose <b>'+o.montant+' po</b> (moins 10 % de commission : '+(o.montant-Math.round(o.montant*VENTE.comm))+' po pour vous). L\'offre tient jusqu\'au prochain match.</p><div class="actions"><button class="discret or" data-act="venteAccepter">Accepter '+o.montant+' po</button></div>':(!EL?'<p class="note">Aucune offre au prix pour l\'instant : les clubs de l\'ordinateur regardent après chaque match.</p>':''))
    +'<div class="actions"><button class="discret" data-act="venteRetirer">Retirer de la vente</button></div></div>'}
  const e=venteImpossible(S,moi,p);
  return'<details class="regles vente-bloc"><summary>Vendre '+(EL?'au mercato':'à un autre club')+' <small>(conseillé : bien mieux que le renvoi)</small></summary>'
    +(e?'<p class="note">'+esc(e)+'</p>':'<p class="note" style="margin-top:6px">Valeur estimée au marché : <b>'+v+' po</b>. '+(EL?'Il entre au marché commun (au grand mercato de mi-saison ou à l\'intersaison) aux enchères à l\'aveugle, marqué « mis en vente par '+esc(moi.court)+' » ; mise minimale = votre prix ; vous touchez le prix final moins 10 % de commission de la ligue. Sans mise, il reste chez vous.':'Les clubs de l\'ordinateur font une offre de temps en temps : au prix, la vente se fait toute seule ; en dessous, vous choisissez. Commission de l\'agent : 10 %.')+'</p>'
      +'<label for="vente-prix" class="vente-l">Prix de départ : <b id="vente-aff">'+v+'</b> po <small>('+a+' à '+b+')</small></label><input type="range" id="vente-prix" min="'+a+'" max="'+b+'" step="1" value="'+v+'" oninput="document.getElementById(\'vente-aff\').textContent=this.value" aria-label="Prix de départ">'
      +'<div class="actions"><button class="discret or" data-act="venteGo">Mettre en vente</button></div>')+'</details>'}
function legLigne(p){if(!p||!p.leg)return'';const P=(typeof POUVOIRS!=='undefined'&&p.pv&&POUVOIRS[p.pv])?pvVu(p.pv,p):null;return'<span class="lm-leg"'+(P?aide(P.nom+' : '+P.desc):'')+'>✦ Légende'+(P?' · '+esc(P.nom):'')+'</span>'}
function ligneMarche(p){const prix=prixMarche(S,p),v=p.vu||p;
  return'<button class="ligne-marche'+(p.leg||p.espece?' leg':'')+'" data-act="ouvrirMarche" data-id="'+p.id+'"><span class="lm-img '+cad(p,p.vu)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><span class="lm-c"><b>'+(p.leg?'✦ ':'')+esc(p.nom)+'</b>'+cranes(p.id)+'<small>'+p.poste+' · '+nomPeuple(p)+(notesDetaillees()||(p.age||25)>=30?' · '+ageCourt(p):'')+(p.coeur?' · coup de cœur':'')+(p.rumeur?' · <span style="color:var(--or)">la rumeur disait vrai</span>':'')+'</small>'+legLigne(p)+flecheCompare(p,p.vu)+'</span><span class="lm-n"><b>'+notePoste(p,v)+'</b><small>poste</small></span><span class="lm-p">'+(prix?prix+' po':'Gratuit')+'</span></button>'}
function filtresMarche(){
  const sel=(v,cur,L)=>'<select data-act="filtreSel" data-v="'+v+'">'+L.map(([k,l])=>'<option value="'+k+'"'+(cur===k?' selected':'')+'>'+l+'</option>').join('')+'</select>';
  return'<div class="filtres trois"><label>Poste '+sel('poste',filtre,[['tous','Tous']].concat(POSTE_IDS.map(x=>[x,POSTES[x].pl])))+'</label>'
    +'<label>Peuple '+sel('race',filtreR,[['tous','Tous']].concat(RACE_IDS.map(r=>[r,RACES[r].pl])))+'</label>'
    +'<label>Cadre '+sel('cadre',filtreC,FILTRE_CADRE)+'</label></div>';
}
/* LABO : les conseils de Barnabus. Trois conseils avant la première journée de chaque saison (onglet Match), et, en mode simple,
   une bulle d'aide en haut de chaque onglet. Calculés à partir de l'état du club, sans rien changer au jeu. */
function conseilsBarnabus(){const moi=moiT(),{tit}=onzeDe(moi),C=[],pr=p=>esc(String(p.nom).split(' ')[0]);
  const add=(t,b)=>{if(C.length<6)C.push({t,b:b||''})};
  const bEq='<button class="discret" data-act="sous" data-v="vestiaire:equipe">Équipe</button>',bStaff='<button class="discret" data-act="vue-club" data-v="staff">Encadrement</button>';
  {const ae=alerteEffectif();if(ae)add(ae.t,ae.b)}
  const cpF=compterPostes(tit);POSTES_BASE.filter(po=>!tit.some(p=>p.poste===po&&!p.temp)&&!couvertTQ(tit,po)).slice(0,1).forEach(po=>{if(Math.max(...POSTES_BASE.map(x=>cpF[x]))<5)add('Pas de '+po.toLowerCase()+' titulaire : mettez-en un.',bEq)});
  const las=tit.filter(p=>!p.temp&&p.forme<50);if(las.length)add('<b>'+las.map(pr).join(', ')+'</b> '+(las.length>1?'sont épuisés':'est épuisé')+' : au banc.',bEq);
  if(!moi.staff.prep)add('Pas de kiné : c\'est la première embauche à faire.',bStaff);
  etatsDe(moi,tit).filter(e=>e.rival).slice(0,1).forEach(e=>add('Attention, <b>'+esc(e.nom)+'</b> sur le terrain : ces peuples ne se supportent pas.',bEq));
  const sigs=tacDispo().filter(k=>!TACTIQUE_IDS.includes(k)&&k!==S.choix.tactique);if(sigs.length)add('Avec vos titulaires, la signature <b>'+esc(nomCourt(sigs[0]))+'</b> est jouable (① Plan de jeu).');
  if(!moi.staff.strat)add('Sans stratège, on joue à l\'aveugle sur le plan d\'en face.',bStaff);
  const surm=moi.joueurs.filter(p=>dispo(p)&&p.forme<55&&p.entr&&p.entr!=='repos');if(surm.length)add(pl(surm.length,'joueur fatigué','joueurs fatigués')+' s\'entraîne'+(surm.length>1?'nt':'')+' encore : repos conseillé.','<button class="discret" data-act="repos-fatigues">Les reposer</button>');
  add('Dans le doute : <b>Équilibré</b>, au centre de la roue. Rien ne le contre.');
  add('Pas le temps ? « Régler comme le coach » règle tout en un geste.','<button class="discret or" data-act="coach">Régler comme le coach</button>');
  return C}
const bulleBarnabus=(txt,btn,cl)=>'<div class="bulle-barn'+(cl?' '+cl:'')+'"><img src="img/guide_barnabus.jpg" alt="" width="40" height="40"><div><b>Barnabus</b><p>'+txt+'</p>'+(btn?'<div class="ligne-boutons">'+btn+'</div>':'')+'</div></div>';
function cleConseils(){return'wb-conseils:'+(S.enLigue?'L':partieId||'')+':'+moiT().nom+':'+S.saison}
function conseilsAvantJ1(){if(S.phase!=='saison'||(S.jour||0)!==0)return'';try{if(localStorage.getItem(cleConseils()))return''}catch(e){}
  const C=conseilsBarnabus().slice(0,3);
  return'<section class="bloc"><div class="panneau carnet-barnabus"><div class="tuto-qui"><img src="img/guide_barnabus.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>trois conseils avant le coup d\'envoi</small></div></div>'
    +'<ol class="raisons conseils-barn">'+C.map(c=>'<li>'+c.t+(c.b?'<div class="ligne-boutons">'+c.b+'</div>':'')+'</li>').join('')+'</ol>'
    +'<div class="ligne-boutons"><button class="discret or" data-act="conseilsLu">Merci Barnabus</button></div></div></section>'}
const BULLES_SIMPLES={equipe:'Les <b>titulaires</b> jouent ; le <b>banc</b> entre si quelqu\'un se blesse.',
  entr:'Sous 55 de forme : <b>repos</b>. Sinon, on travaille une note.',
  marche:'Une recrue qui <b>s\'entend avec la bande</b> vaut mieux qu\'une vedette fâchée avec tous.'};
function bulleSimple(onglet){if(!modeSimple())return'';if(onglet==='match'){const c=conseilsBarnabus()[0];return c?bulleBarnabus(c.t,c.b):''}return BULLES_SIMPLES[onglet]?bulleBarnabus(BULLES_SIMPLES[onglet]):''}
/* LABO : l'album du club — tous ceux qui ont porté le maillot */
const SORT_ALB={parti:'Parti',libere:'Libéré',retraite:'Retraité',mort:'Mort au combat'};
function albumDe(T){const g=G(S,T),A=Object.assign({},g.album||{});
  T.joueurs.forEach(p=>{if(p.temp||p.pret)return;const a=Object.assign({},A[p.id]||{id:p.id,s0:S.saison},{nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,sexe:p.sexe,leg:p.leg||null,espece:p.espece||null,m:p.matchs||0,b:p.buts||0,ici:true});delete a.sort;A[p.id]=a});
  return Object.values(A)}
/* LABO : les vignettes de l'album, façon Panini. Des emplacements à remplir avec les joueurs qui ont porté le maillot. */
const saisonsClub=a=>((a.ici?S.saison:(a.fin||a.s0||1))-(a.s0||1)+1);
function VIGNETTES(){return RACE_IDS.map(r=>({k:'r-'+r,t:'Un'+(RACES[r].f?'e':'')+' '+String(RACES[r].nom).toLowerCase(),f:a=>a.race===r&&!a.espece}))
  .concat([{k:'masto',t:'Un mastodonte',f:a=>!!a.espece},{k:'leg',t:'Une légende',f:a=>!!a.leg},{k:'joueuse',t:'Une joueuse',f:a=>a.sexe==='f'},
    {k:'n9',t:'Un match à 9/10',f:a=>!!(a.top&&a.top.n>=9)},{k:'n10',t:'Un 10/10 : carte brillante',f:a=>!!(a.top&&a.top.n>=10),brille:true},
    {k:'fidele',t:'Trois saisons au club',f:a=>saisonsClub(a)>=3},{k:'buteur',t:'10 buts',f:a=>(a.b||0)>=10},{k:'m50',t:'50 matchs',f:a=>(a.m||0)>=50},
    {k:'retraite',t:'Une retraite chez nous',f:a=>a.sort==='retraite'},{k:'mort',t:'Tombé au combat',f:a=>a.sort==='mort'}])}
function vignettesAlbum(L){return VIGNETTES().map(v=>{const x=L.filter(v.f).sort((a,b)=>(b.top?b.top.n:0)-(a.top?a.top.n:0)||(b.m||0)-(a.m||0))[0];return Object.assign({a:x||null},v)})}
function pageVignettes(L){const V=vignettesAlbum(L),n=V.filter(v=>v.a).length;
  return'<div class="vig-page"><h3>Les vignettes <small>'+n+' / '+V.length+'</small></h3><div class="vig-grille">'+V.map(v=>v.a
    ?'<div class="vig on'+(v.brille?' brille':'')+(v.a.sort==='mort'?' sepia':'')+'" title="'+esc(v.a.nom)+'"><img alt="" loading="lazy" src="'+img(v.a.race,v.a.tete)+'"><span>'+esc(v.t)+'</span><b>'+esc(String(v.a.nom).split(' ')[0])+'</b></div>'
    :'<div class="vig vide"><i>?</i><span>'+esc(v.t)+'</span></div>').join('')+'</div>'
    +(n===V.length?'<p class="ok" style="margin:6px 0 0">Page complète ! Votre album est un collector.</p>':'<p class="note" style="margin:6px 0 0">Chaque joueur qui porte le maillot peut remplir une case, même après son départ.</p>')+'</div>'}
function carteAlbum(a){const peuple=a.espece&&ESPECES[a.espece]?ESPECES[a.espece].nom:(RACES[a.race]||{nom:''}).nom,ans=a.ici?'depuis la saison '+a.s0:'saison'+(a.fin>a.s0?'s '+a.s0+' à '+a.fin:' '+a.s0);
  const sort=a.ici?'':'<span class="alb-sort '+a.sort+'">'+(a.sort==='mort'?'✝ ':'')+SORT_ALB[a.sort]+(a.sort==='parti'&&a.chez?' chez '+esc(a.chez):'')+'</span>';
  return'<div class="alb-carte'+(a.ici?'':' passe')+(a.leg?' leg':'')+(a.top&&a.top.n>=10?' brille':'')+'"><div class="alb-img"><img alt="" loading="lazy" src="'+img(a.race,a.tete)+'">'+sort+'</div>'
    +'<b>'+esc(a.nom)+'</b><small>'+esc(a.poste||'')+' · '+esc(peuple)+'</small><small>'+ans+'</small>'
    +'<small>'+pl(a.m||0,'match')+' · '+pl(a.b||0,'but')+'</small>'
    +(a.top?(revoirDe(a)?'<button class="alb-top lien" data-act="albRev" data-id="'+a.id+'" aria-label="Revoir ce match">★ '+fr(a.top.n)+'/10 contre '+esc(a.top.adv)+' ('+a.top.sc+', saison '+a.top.s+') ›</button>':'<small class="alb-top">★ '+fr(a.top.n)+'/10 contre '+esc(a.top.adv)+' ('+a.top.sc+', saison '+a.top.s+')</small>'):'')+((a.jal||[]).length?'<small class="alb-jal"'+aide(a.jal.join(' · '))+'>✦ '+pl(a.jal.length,'grand moment','grands moments')+'</small>':'')+'</div>'}
/* LABO 10/10 (t5) : « À revoir » dans l'album (jamais sur la fiche : Juju a refusé « Ses grands moments » sur la fiche).
   Le plus beau match d'un joueur, rejoué en trois lignes tirées du récit de la gazette. Les gazettes ne gardent que 14 numéros :
   en solo, les trois lignes sont mises de côté le jour du match (S.revoir, facultatif, rien à migrer) ; en ligue, on les cherche dans les numéros reçus. */
function lignesRevoir(g,nom){if(!g||!g.article||!nom)return null;const pr=String(nom).split(' ')[0],re=new RegExp('(^|[^\\wÀ-ÿ])('+nom.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'|'+pr.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\wÀ-ÿ])');
  const P=(g.article.paras||[]).filter(x=>x&&x.t&&re.test(x.t)),fort=P.filter(x=>x.but!==undefined||x.bl||x.sig),L=(fort.length>=3?fort:fort.concat(P.filter(x=>!fort.includes(x)))).slice(0,3);
  L.sort((a,b)=>(parseInt(a.m)||0)-(parseInt(b.m)||0));return L.length?L.map(x=>({m:x.m||'',t:x.t,but:x.but!==undefined&&x.nous!==false})):null}
function gazetteDu(s,j){return(S.gazettes||[]).find(x=>x.saison===s&&x.jour===j&&!x.amical&&x.article)||null}
function noterRevoir(){if(!S||S.enLigue||S.multi)return;const T=moiT(),g=G(S,T),A=g&&g.album;if(!A)return;const gz=S.gazettes[S.gazettes.length-1];if(!gz||gz.amical)return;
  const R0=S.revoir||{};Object.values(A).forEach(a=>{if(!a.top||a.top.s!==gz.saison||a.top.j!==gz.jour)return;const L=lignesRevoir(gz,a.nom);if(L)R0[a.id]={s:a.top.s,j:a.top.j,n:a.top.n,titre:gz.article.titre||'',sc:gz.article.score||'',L}});
  const ids=new Set(Object.keys(A));Object.keys(R0).forEach(k=>{if(!ids.has(k))delete R0[k]});if(Object.keys(R0).length)S.revoir=R0}
let albRev=null;
function revoirDe(a){if(!a||!a.top)return null;const r=S.revoir&&S.revoir[a.id];if(r&&r.s===a.top.s&&r.j===a.top.j)return r;
  const gz=gazetteDu(a.top.s,a.top.j),L=lignesRevoir(gz,a.nom);return L?{s:a.top.s,j:a.top.j,n:a.top.n,titre:gz.article.titre||'',sc:gz.article.score||'',L}:null}
/* LABO 10/10 (t7) : « À revoir » ne montre qu'un vrai temps fort : une victoire (note 7 ou plus), ou un nul à 8+, ou un 9/10 quel que soit le score,
   et seulement si le joueur y marque ou si le match est gagné. Sinon rien (pas de défaite 0–2 à 6/10). Les victoires passent devant, puis la note, puis les buts. */
function tempsFort(a){if(!a||!a.top)return 0;const m=String(a.top.sc||'').match(/(\d+)\s*[-–]\s*(\d+)/),r=revoirDe(a);if(!m||!r)return 0;
  const nous=+m[1],eux=+m[2],n=a.top.n||0,but=r.L.some(x=>x.but);
  if(nous>eux&&n>=7)return 300+n*10+(but?5:0);if(nous===eux&&n>=8&&but)return 200+n*10;if(n>=9&&but)return 100+n*10;return 0}
function blocRevoir(L){const avec=L.filter(a=>tempsFort(a)>0),choisi=albRev!==null&&L.find(x=>String(x.id)===String(albRev)&&x.top&&revoirDe(x));if(!avec.length&&!choisi)return'';
  const a=choisi||avec.sort((x,y)=>tempsFort(y)-tempsFort(x)||(y.m||0)-(x.m||0))[0],r=revoirDe(a);
  return'<div class="alb-revoir"><span class="ar-k">À revoir</span><div class="ar-tete"><img alt="" src="'+img(a.race,a.tete)+'"><div><b>'+esc(a.nom)+'</b><small>'+fr(r.n)+'/10 · saison '+r.s+', journée '+r.j+'</small><small class="ar-sc">'+esc(r.sc)+'</small></div></div>'
    +'<ol class="ar-l">'+r.L.map(x=>'<li'+(x.but?' class="but"':'')+'>'+(x.m?'<span class="min">'+esc(String(x.m))+'</span>':'')+esc(x.t)+'</li>').join('')+'</ol>'
    +(avec.length>1?'<p class="note" style="margin:4px 0 0">Touchez une étoile ★ sous un joueur pour revoir son plus beau match.</p>':'')+'</div>'}
function vueAlbum(){const moi=moiT(),L=albumDe(moi),ici=L.filter(a=>a.ici),passes=L.filter(a=>!a.ici);
  const F={tous:L,ici,passes,top:L.filter(a=>a.top&&a.top.n>=8)};const V=(F[albF]||L).slice().sort((x,y)=>(y.ici?1:0)-(x.ici?1:0)||(y.fin||99)-(x.fin||99)||(y.m||0)-(x.m||0));
  const best=L.filter(a=>a.top&&a.top.n>=7).sort((x,y)=>y.top.n-x.top.n||(y.m||0)-(x.m||0))[0],morts=passes.filter(a=>a.sort==='mort').length;
  let h='<div class="voile haut" data-act="voile"><div class="fiche guide album alb" role="dialog" aria-label="Album du club"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'
    +'<h2>Album du club</h2><p class="alb-sous">'+pl(L.length,'joueur a porté','joueurs ont porté')+' le maillot</p>'
    +'<p class="note" style="margin-top:0">'+pl(ici.length,'dans l\'effectif','dans l\'effectif')+' · '+pl(passes.length,'ancien','anciens')+(morts?' · '+morts+' tombé'+(morts>1?'s':'')+' au combat':'')+(best?' · plus beau match du club : <b>'+esc(best.nom)+'</b>, '+best.top.n+'/10':'')+'</p>'
    +blocRevoir(L)+pageVignettes(L)
    +'<div class="seg alb-f">'+[['tous','Tous'],['ici','Effectif'],['passes','Anciens'],['top','8/10 et plus']].map(([k,t])=>'<button data-act="albF" data-v="'+k+'" aria-pressed="'+(albF===k)+'">'+t+'</button>').join('')+'</div>'
    +(V.length?'<div class="alb-grille">'+V.map(carteAlbum).join('')+'</div>':'<p class="note">Personne pour l\'instant.</p>')
    +'<p class="note">L\'album se remplit tout seul : chaque joueur qui porte le maillot y entre et y reste, même après son départ. Son plus beau match est retenu après chaque journée.</p></div></div>';
  return h}
/* LABO : la mission du chineur */
let chineP='Cogneur',chineR='';
function blocChine(moi){if(S.multi||S.enLigue||!ouvert('coups'))return'';const g=G(S,moi),c=g.chine;
  let h='<section class="bloc"><h2>Mission du chineur <small>un joueur sur mesure</small></h2><div class="panneau chine">';
  if(!chineDispo(S,moi))return h+'<p class="note" style="margin:0">Embauchez un chineur (onglet Club) : il pourra partir chercher pour vous un joueur précis, au niveau de votre équipe.</p></div></section>';
  if(c&&c.trouves){h+='<p style="margin:0 0 8px">'+esc(moi.staff.chin.nom)+' est rentré avec deux candidats '+(c.race?esc(RACES[c.race].pl.toLowerCase())+' ':'')+'au poste de '+c.poste.toLowerCase()+'. Ses notes sont sûres : il les a vus jouer.</p><div class="effectif">'
      +c.trouves.map(p=>'<div class="carte">'+vignette(p,'#c9a227')+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><div style="font-size:13px;color:var(--creme-sourde)">'+p.poste+' '+esc(nomPeuple(p).toLowerCase())+' · note '+notePoste(p)+' · FOR '+p.f+' · VIT '+p.v+' · ADR '+p.t+'</div><div style="font-size:12.5px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(marge(p)))+' · '+ageCourt(p)+'</div></div>'
        +'<div class="achat"><div class="prix-po num">'+prixChine(p)+' po</div><button class="discret or" data-act="chine-signer" data-id="'+p.id+'"'+(moi.or<prixChine(p)||!peutRecruter(S,moi,p)?' disabled':'')+'>Signer</button></div></div>').join('')
      +'</div><p class="note">Vous ne pouvez en signer qu\'un. <button class="lien" data-act="chine-renoncer">Renoncer aux deux</button></p>';
    return h+'</div></section>'}
  if(c){const rest=Math.max(1,c.fin-(S.saison*100+(S.jour||0)));return h+'<p style="margin:0">'+esc(moi.staff.chin.nom)+' est parti chercher '+(c.race?'un '+c.poste.toLowerCase()+' '+esc(RACES[c.race].nom.toLowerCase()):'un '+c.poste.toLowerCase())+'. Retour dans '+pl(rest,'journée')+'.</p></div></section>'}
  const cout=coutChine(S,moi);
  h+='<p style="margin:0 0 8px">Votre chineur part chercher <b>exactement</b> le joueur qu\'il vous faut, au niveau de votre équipe (note '+niveauEquipe(moi)+'), parfois mieux. Il revient au bout de '+pl(delaiChine(moi),'journée')+' avec deux candidats, à signer au prix du marché.</p>'
    +'<div class="ligne-boutons"><label class="lg-mini">Poste <select data-act="chine-p">'+POSTE_IDS.map(k=>'<option'+(k===chineP?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'
    +'<label class="lg-mini">Peuple <select data-act="chine-r"'+(chineP==='Pilier'?' disabled':'')+'><option value="">Peu importe</option>'+RACE_IDS.map(k=>'<option value="'+k+'"'+(k===chineR?' selected':'')+'>'+esc(RACES[k].nom)+'</option>').join('')+'</select></label></div>'
    +'<button class="discret or" data-act="chine-go" style="margin-top:8px"'+(moi.or<cout?' disabled':'')+'>Envoyer en mission ('+cout+' po)</button>';
  return h+'</div></section>'}
/* LABO : acheter chez un rival */
function blocRival(p,T){const moi=moiT(),e=achatRivalPossible(S,moi,T,p),prix=prixRival(S,T,p);
  if(e&&/légende|passage|amis/.test(e))return'';
  return'<div class="panneau compact rival-achat" style="margin-top:10px"><b>L\'acheter à '+esc(T.court)+'</b><p class="note" style="margin:4px 0 8px">Une offre qu\'on ne refuse pas : '+prix+' po. '+esc(T.court)+' recrutera un remplaçant et vous en gardera rancune. '+RIVAUX_MAX+' achats de ce genre par saison au plus.</p>'
    +(e?'<p class="note alerte" style="margin:0">'+esc(e)+'</p>':'<button class="discret or" data-act="rival-acheter" data-id="'+p.id+'"'+(moi.or<prix?' disabled':'')+'>Acheter pour '+prix+' po</button>')+'</div>'}
/* LABO (15/12) : le marché tient en une ligne d'en-tête : ce qui manque, un « ? » pour le détail, la mission du chineur repliée */
let chineOuv=false;
/* LABO (15/12, Juju) : le marché rangé par poste (le poste qui manque en premier) et filtré par peuple d'un toucher */
function pastillesPeuple(L){const ord=r=>{const i=RACE_IDS.indexOf(r);return i<0?99:i};const rs=[...new Set(L.map(p=>p.race))].sort((a,b)=>ord(a)-ord(b));
  if(filtreR!=='tous'&&!rs.includes(filtreR))filtreR='tous';filtre='tous';
  const cad=FILTRE_CADRE.find(c=>c[0]===filtreC);
  return'<div class="pastilles-peuple" role="group" aria-label="Filtrer par peuple">'+[['tous','Tous']].concat(rs.map(r=>[r,(RACES[r]||{pl:r}).pl])).map(([k,l])=>'<button class="pp" data-act="filtreR" data-v="'+k+'" aria-pressed="'+(filtreR===k)+'">'+esc(l)+'</button>').join('')+'</div>'
    +'<details class="regles plus-filtres"'+(filtreC!=='tous'?' open':'')+'><summary>Filtrer par cadre'+(filtreC!=='tous'&&cad?' : '+cad[1]:'')+'</summary><select data-act="filtreSel" data-v="cadre" aria-label="Cadre minimum">'+FILTRE_CADRE.map(([k,l])=>'<option value="'+k+'"'+(filtreC===k?' selected':'')+'>'+l+'</option>').join('')+'</select></details>'}
function groupesPoste(L,ligne,moi){let manque=[];try{manque=postesManquants(moi)||[]}catch(e){}
  const postes=[...new Set(L.map(p=>p.poste))].sort((a,b)=>(manque.includes(b)-manque.includes(a))||POSTE_IDS.indexOf(a)-POSTE_IDS.indexOf(b));
  return postes.map(po=>{const G=L.filter(p=>p.poste===po).sort((a,b)=>notePoste(b,b.vu||null)-notePoste(a,a.vu||null));
    return'<div class="gp-t">'+esc((POSTES[po]||{pl:po}).pl)+' <small>'+G.length+'</small>'+(manque.includes(po)?' <span class="gp-m">il vous en manque</span>':'')+'</div>'+G.map(ligne).join('')}).join('')}
function vueMarcheEssai(){if(!notionVue('marche'))return'<section class="bloc">'+bulleBarnabus('Le marché ouvre après la <b>'+NOTIONS.marche.j+'e journée</b>. D\'ici là, apprenez à connaître vos gars : on ne remplace pas quelqu\'un qu\'on n\'a pas vu jouer.','<button class="discret" data-act="notionForce" data-v="marche">Ouvrir le marché tout de suite</button>')+'</section>';
  const moi=moiT(),manque=postesManquants(moi),n=niv(moi,'chin'),g=G(S,moi),c=g.chine;
  let h=boutonTiroir()+bulleSimple('marche');if(S.phase==='inter')h+=vueEchanges();
  const info=(n>=0?esc(moi.staff.chin.nom)+' ('+NIV[n].toLowerCase()+') vous propose '+K.marche[n+1]+' joueurs aux mercatos, notes estimées à ±'+K.bruit[n+1]+'.':'Sans chineur, vous voyez peu de joueurs et leurs notes sont très approximatives (±'+K.bruit[0]+').')+' '+(huissiers(S)?'Les huissiers bloquent les recrutements payants tant que la caisse est dans le rouge.':effectifPlein(moi)?'Effectif complet : une recrue ira en attente (1 place).':'Une recrue arrive tout de suite et peut jouer dès le prochain match.')+' Entre deux mercatos, seulement ses trouvailles. Repère : 3 cogneurs, 2 coureurs, 1 passeur.';
  const chineVisible=!S.multi&&!S.enLigue&&ouvert('coups'),chineAuto=c&&c.trouves;
  /* 18/12 (MAJ inter saison 1-2) : solo, contre le power creep : le grand mercato à la mi-saison, sinon les seules trouvailles du chineur */
  if(!S.enLigue&&!S.multi&&typeof fenetreSolo==='function'){const fen=fenetreSolo(S),mi=Math.floor((S.calendrier||[]).length/2);
    h+='<div class="panneau'+(fen==='grand'?' lg-grand':'')+'" style="margin-bottom:8px">'+(fen==='grand'?'<b>Le grand mercato de mi-saison</b> : beaucoup plus de joueurs, jusqu\'au prochain match '+qm('Ensuite, seulement les trouvailles de votre chineur jusqu\'à l\'intersaison.')
      :fen==='inter'?'<b>Mercato ouvert</b> : le marché complet, jusqu\'au premier match de la saison.'
      :'<b>Entre deux mercatos</b> : seulement les trouvailles de votre chineur. Le grand mercato ouvre '+((S.jour||0)<mi?'après la journée '+mi:'à l\'intersaison')+'. On garde ses joueurs et on s\'y attache !')+'</div>'}
  h+='<section class="bloc"><h2>Agents libres</h2><div class="marche-tete"><span>'+(manque.length?'Il vous manque : <b>'+manque.map(x=>x.toLowerCase()).join(', ')+'</b>':'Tous les postes sont couverts')+' '+qm(info)+'</span>'
    +(chineVisible&&!chineAuto?'<button class="lien petit" data-act="chineOuv" aria-expanded="'+chineOuv+'">'+(c?'Chineur en mission':'Mission du chineur')+(chineOuv?' ▴':' ›')+'</button>':'')+'</div>';
  if(chineVisible&&(chineOuv||chineAuto))h+=blocChine(moi).replace(/^<section class="bloc"><h2>[\s\S]*?<\/h2>/,'').replace(/<\/section>$/,'');
  h+=pastillesPeuple(S.marche);
  const liste=S.marche.filter(passeFiltres);
  h+='<div class="effectif">'+(liste.length?groupesPoste(liste,p=>marcheOuvert!==p.id?ligneMarche(p):carteMarche(p),moi):'<div class="panneau">Personne ne correspond à ces filtres cette semaine.</div>')+'</div></section>';
  return h}
function vueMarche(){
  return vueMarcheEssai();
  const moi=moiT();let h=boutonTiroir()+bulleSimple('marche');
  if(S.phase==='inter')h+=vueEchanges();
  h+=blocChine(moi);
  const manque=postesManquants(moi);const n=niv(moi,'chin');
  h+='<section class="bloc"><h2>Agents libres <small>renouvelés à chaque journée</small></h2>';
  h+='<div class="panneau" style="margin-bottom:10px"><p style="margin:0;font-size:14.5px">'+(manque.length?'Il vous manque : <b>'+manque.map(x=>x.toLowerCase()).join(', ')+'</b> (repère : 3 cogneurs, 2 coureurs, 1 passeur).':'Votre effectif couvre tous les postes.')+'</p>'
    +((' '+qm((n>=0?esc(moi.staff.chin.nom)+' ('+NIV[n].toLowerCase()+') vous propose '+K.marche[n+1]+' joueurs, notes estimées à ±'+K.bruit[n+1]+'.':'Sans chineur, vous voyez peu de joueurs et leurs notes sont très approximatives (±'+K.bruit[0]+'). Embauchez-en un dans l\'onglet Club.'))))+'</div>';
  h+=filtresMarche();
  const liste=S.marche.filter(passeFiltres);
  const compact=vueCompacte();h+='<div class="seg vue-marche" style="margin:8px 0"><button data-act="vueMarche" data-v="1" aria-pressed="'+compact+'">Liste compacte</button><button data-act="vueMarche" data-v="0" aria-pressed="'+!compact+'">Cartes détaillées</button></div>';
  h+='<div class="effectif">'+(liste.length?liste.map(p=>compact&&marcheOuvert!==p.id?ligneMarche(p):carteMarche(p)).join(''):'<div class="panneau">Personne ne correspond à ces filtres cette semaine. Élargissez la recherche, ou revenez après la prochaine journée.</div>')+'</div>';
  h+='<p class="note">'+(huissiers(S)?'Les huissiers bloquent les recrutements payants tant que la caisse est dans le rouge. Les jeunes du pays restent possibles.':effectifPlein(moi)?'Effectif complet ('+MAX_EFFECTIF+' joueurs) : renvoyez quelqu\'un avant de recruter.':'Une recrue arrive tout de suite : elle participe à l\'entraînement et peut jouer dès le prochain match. Ses notes réelles se révèlent à la signature.')+'</p></section>';
  return h;
}
/* LABO 10/10 (t7) : trois repères par joueur, comme ailleurs (note au poste, forme, état) ; le détail est sur la fiche (toucher le nom) */
function reperes3(p){const e=etatJ(p),f=Math.round(p.forme);
  return'<span class="rep3"><span'+aide(AIDE.poste)+'>poste <b>'+notePoste(p)+'</b></span><span'+aide(AIDE.Forme)+'>forme <b class="'+(f>=65?'b':f>=55?'m':'f')+'">'+f+'</b></span><span class="et '+e.c+'"'+aide(e.t)+'>'+e.s+'</span></span>'}
function vueEchanges(){
  const moi=moiT();const I=S.inter;
  let h='<section class="bloc"><h2>Bourse aux échanges <small>'+I.faits+' sur '+MAX_ECHANGES+' échanges</small></h2>';
  h+='<div class="panneau" style="margin-bottom:10px"><span class="t">1. Vos joueurs à l\'échange</span><p class="note" style="margin:0 0 8px">Cochez ceux que vous êtes prêt à céder. Eux seuls peuvent entrer dans une offre, et les autres clubs peuvent faire des offres dessus.</p><div class="cases">'
    +moi.joueurs.map(p=>'<label><input type="checkbox" data-act="lister" data-id="'+p.id+'"'+(moi.liste.includes(p.id)?' checked':'')+(tropRecent(p)?' disabled':'')+'> '+esc(p.nom)+(tropRecent(p)?' <span class="note">('+'vient d\'arriver : pas de transfert avant son premier match joué pour le club'+')</span>':'')+' <span style="color:var(--creme-sourde);font-size:13px">· '+p.poste.toLowerCase()+'</span>'+reperes3(p)+'</label>').join('')+'</div>'
    +'<button class="discret or" data-act="ecouter" style="margin-top:10px"'+(moi.liste.length?'':' disabled')+'>Écouter les offres des autres clubs</button>';
  if(I.recues.length)h+='<div class="cases" style="margin-top:10px">'+I.recues.map((o,k)=>{const p=moi.joueurs.find(x=>x.id===o.veut);const q=o.donne?S.teams[o.de].joueurs.find(x=>x.id===o.donne):null;if(!p)return'';
      return'<div class="offre"><div><b>'+esc(o.club)+'</b> veut <b>'+esc(p.nom)+'</b> contre '+(q?'<button class="lien" data-act="fiche" data-id="'+q.id+'">'+esc(q.nom)+'</button> ('+q.poste.toLowerCase()+')'+(o.po?' et '+o.po+' po':''):o.po+' po')+'.</div><div class="boutons"><button class="discret or" data-act="accepter-offre" data-v="'+k+'">Accepter</button><button class="discret" data-act="refuser-offre" data-v="'+k+'">Refuser</button></div></div>'}).join('')+'</div>';
  else if(I.ecoute)h+='<p class="note">Aucune offre pour l\'instant. Ajoutez des joueurs ou réessayez.</p>';
  h+='</div>';
  h+='<div class="panneau"><span class="t">2. Joueurs proposés par les autres clubs</span><div class="effectif" style="margin-top:6px">';
  S.teams.slice(1).forEach(T=>T.liste.forEach(id=>{const p=T.joueurs.find(x=>x.id===id);if(!p)return;
    h+='<div class="carte">'+vignette(p,T.couleur)+'<div style="min-width:0"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><div style="font-size:13px;color:var(--creme-sourde)"><span class="pastille" style="background:'+T.couleur+'"></span>'+esc(T.court)+' · '+p.poste.toLowerCase()+' · valeur '+valeur(p)+'</div>'+reperes3(p)+chezVous(p)+'</div>'
      +'<div class="cmd"><button class="discret or" data-act="offre" data-id="'+p.id+'"'+(I.faits>=MAX_ECHANGES?' disabled':'')+'>Faire une offre</button></div></div>'}));
  h+='</div></div></section>';
  return h;
}
function courbe(){
  const d=S.histOr.map(x=>x.or);if(d.length<2)return'';
  const w=300,hh=70,mn=Math.min(0,...d),mx=Math.max(10,...d);const X=i=>i/(d.length-1)*w,Y=v=>hh-6-(v-mn)/(mx-mn||1)*(hh-12);
  const pts=d.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
  return'<svg class="courbe" viewBox="0 0 '+w+' '+hh+'" preserveAspectRatio="none" role="img" aria-label="Évolution de la caisse sur les dernières journées"><line x1="0" x2="'+w+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#e8735c" stroke-dasharray="4 4" stroke-width="1"/><polyline points="0,'+hh+' '+pts+' '+w+','+hh+'" fill="rgba(232,184,78,.15)" stroke="none"/><polyline points="'+pts+'" fill="none" stroke="#e8b84e" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="'+X(d.length-1)+'" cy="'+Y(d[d.length-1])+'" r="4" fill="#e8b84e"/></svg><p class="note" style="margin-top:2px">Caisse sur les '+d.length+' dernières journées (pointillés : zéro).</p>';
}
const POURQUOI_STAFF={prep:'Vos joueurs récupèrent plus vite, progressent plus et guérissent plus tôt.',chin:'Le marché vous propose plus de joueurs, avec des notes plus précises, et il vous déniche des pépites : des jeunes au très gros potentiel, vendus au prix de ce qu\'ils valent aujourd\'hui.',strat:'Il épluche les matchs de votre adversaire, devine son plan et sa consigne, et vous conseille. Plus il est bon, plus il fouille loin.'};
function effetSimple(r,n){const f=['un peu','correctement','bien','très bien','remarquablement'][n];
  if(r==='prep')return'Soins et progrès : '+f+' · relève '+Math.round(K.bord[n+1]*100)+' % des blessés'+(n>=2?' · peut sauver un mourant':'');
  if(r==='chin')return K.marche[n+1]+' joueurs au marché, notes à ±'+K.bruit[n+1]+(K.remise[n+1]?', '+K.remise[n+1]+' % de remise':'')+', une pépite '+['une journée sur 20','une journée sur 8','une journée sur 5','une journée sur 3','deux journées sur 5'][n];
  return FOUILLE[n].charAt(0).toUpperCase()+FOUILLE[n].slice(1)+' ; confiance jusqu\'à '+Math.round(K.fiab[n+1]*100)+' %, +'+K.plan[n+1]+' % si vous suivez son conseil';}
function vueClubComplet(){
  const moi=moiT();const pr=previsionParMatch(S);const sp=sponsorDe(S.sponsor);
  const lig=(l,v)=>'<tr><td>'+l+'</td><td class="'+(v>0?'pos':v<0?'neg':'')+'">'+(v>0?'+':'')+v+' po</td></tr>';
  let h='<section class="bloc"><h2>Trésorerie</h2><div class="panneau clous"><div class="caisse"><div><span class="t" style="margin:0">'+glo('Caisse')+'</span><b class="num'+(moi.or<0?' dette':'')+'">'+moi.or+' po</b></div><div style="text-align:right;font-size:14px;color:var(--creme-sourde)">Masse salariale : '+masseSalariale(moi)+' po/match<br>Encadrement : '+coutStaff(moi)+' po/match</div></div>';
  if(moi.or<0)h+='<div class="alerte-bloc" style="margin-top:10px"><b>Huissiers.</b> Tant que la caisse est négative : pas de recrutement, d\'embauche ni de pot-de-vin. Sous '+DETTE_MAX+' po, ils vendent d\'office votre meilleur remplaçant à 60 % de sa valeur.</div>';
  h+='<p class="note" style="margin:10px 0 0"><b>'+texteCaisse(projCaisse(S))+'</b></p>';
  h+='<table class="prev"><tbody>'+lig('Billetterie moyenne (selon la ferveur)',pr.billetterie)+lig('Droits de retransmission',pr.tv)+(pr.buvette?lig('Buvette',pr.buvette):'')+lig('Sponsor, part fixe',pr.sponsor)+(pr.pret?lig('Remboursement du prêt',pr.pret):'')+lig('Salaires des joueurs',pr.salaires)+lig('Salaires de l\'encadrement',pr.staff)+'<tr class="total"><td>Solde prévu par match, hors primes</td><td class="'+(pr.solde>=0?'pos':'neg')+'">'+(pr.solde>0?'+':'')+pr.solde+' po</td></tr></tbody></table>'
    +'<p class="note">En plus : victoire +10, nul +4, 2 po par but à la billetterie, primes du sponsor. Fin de saison : '+PRIX_FIN.join(', ')+' po selon le rang.</p>'+courbe()
    +'<div class="sponsor" style="margin-top:12px"><div><b>Le prêt de la ligue</b><p>'+(normPret(moi)?'Prêt en cours : encore '+moi.pret.po+' po à rembourser, '+PRET.parVictoire+' po après chaque victoire.':moi.pretS===S.saison?'Vous avez déjà eu votre prêt cette saison.':'La ligue vous avance '+PRET.montant+' po tout de suite, sans intérêts. Vous remboursez '+PRET.parVictoire+' po après chaque victoire, et rien après un nul ou une défaite. Un prêt par saison.')+'</p></div>'+(pretPossible(S,moi)?'<button class="discret or" data-act="banque">Emprunter</button>':'')+'</div>'
    +'<details class="regles"><summary>Comment gérer son argent</summary><ul>'
    +'<li><b>Ce qui rapporte</b><span>Les '+glo('Droits télé','droits de retransmission')+' ('+(DROITS_TV-1)+' à '+(DROITS_TV+1)+' po par journée : on regarde surtout le haut et le bas du classement, moins le milieu), la billetterie (surtout à domicile, et d\'autant plus que le public est fervent), les primes de match, le sponsor, la prime de fin de saison, et les ventes de joueurs à l\'intersaison.</span></li>'
    +'<li><b>Ce qui coûte</b><span>Les salaires, fixés à la signature et revus à chaque intersaison selon les progrès du joueur ; l\'encadrement ; les recrues ; les pots-de-vin, soins et amendes.</span></li>'
    +'<li><b>Le piège</b><span>Un joueur qui progresse demandera plus à la fin de la saison. Un gros effectif coûte cher : 7 ou 8 joueurs suffisent souvent.</span></li>'
    +'<li><b>Pour s\'en sortir</b><span>Jeunes du pays gratuits au marché, prêt du banquier, rebondissements (supporters, vétérans, mécènes) plus fréquents quand le club va mal. Les clubs de l\'ordinateur suivent les mêmes règles : eux aussi ne reçoivent que des jeunes quand ils perdent des joueurs.</span></li><li><b>La dette</b><span>Caisse négative : les huissiers bloquent recrutements payants, embauches et pots-de-vin. Sous '+DETTE_MAX+' po, ils vendent un joueur.</span></li></ul></details></div></section>';
  h+='<section class="bloc"><h2>Le stade <small>investissements durables</small></h2><div class="panneau stade">'+STADE_IDS.map(k=>{const B=STADE[k],n=nivStade(moi,k);
    return'<div class="batiment"><div class="niveaux">'+B.niv.map((_,x)=>'<i class="'+(x<=n?'ok':'')+'"></i>').join('')+'</div><div><b>'+B.nom+'</b> <span class="niv niv'+Math.min(4,n+1)+'">'+esc(B.niv[n])+'</span><p>'+esc(B.effet(n))+'</p>'+(n<B.cout.length?'<p class="note" style="margin:2px 0 0">Prochain niveau, '+esc(B.niv[n+1])+' : '+esc(B.effet(n+1))+'</p>':'<p class="note" style="margin:2px 0 0">Niveau maximum.</p>')+infraLigne(k,moi)+'</div>'
      +(n<B.niv.length-1?'<button class="discret or" data-act="stade" data-v="'+k+'"'+(moi.or<B.cout[n]||huissiers(S)?' disabled':'')+'>'+B.cout[n]+' po</button>':'')+'</div>'}).join('')+'<p class="note" style="margin:6px 0 0">Les travaux sont définitifs et ne coûtent rien à l\'entretien : c\'est là que va l\'argent des bonnes saisons.</p></div></section>';
  h+=museeHTML()+medaillesHTML();
  if(typeof rivalitesHTML==='function')h+=rivalitesHTML(moi,moi.id);
  h+='<section class="bloc"><h2>Ferveur du public <small>'+moi.pop+' sur 100</small></h2><div class="panneau"><div class="ferveur"><i style="width:'+moi.pop+'%"></i></div><p class="note" style="margin:0">Monte avec les victoires (+3), les gros scores, les adversaires sortis sur civière et les drames ; baisse avec les défaites (−2) et les scandales. Chaque point rapporte environ 0,3 po par match à domicile.</p></div></section>';
  h+=blocAttractivite(moi);
  h+='<section class="bloc"><h2>Sponsor <small>'+(sp?'sous contrat':'à choisir')+'</small></h2><div class="panneau"><div class="sponsors">';
  if(sp){const gd=G(S,moi),dd=gd.defi&&DEFIS.find(x=>x.k===gd.defi.k);h+='<div class="sponsor actif"><div><b>'+esc(sp.nom)+'</b><p>'+esc(sp.desc)+'</p></div><span class="niv niv2">Signé</span></div>'
    +'<p class="note" style="margin:0 0 4px"><b>Défi en cours :</b> '+(dd?esc(dd.t)+' (prime '+dd.prime+' po, encore '+pl(Math.max(1,gd.defi.fin-(S.jour||0)),'match')+')':'il arrive après le prochain match')+'. '+(gd.defisReussis?pl(gd.defisReussis,'défi réussi','défis réussis')+' cette saison. ':'')+'Réussi ou expiré, un autre le remplace.</p><p class="note" style="margin:0">Le contrat court jusqu\'à la fin de la saison.</p>'}
  else h+='<p class="note" style="margin:0 0 4px">Quatre maisons vous proposent un contrat pour la saison. Un seul choix, sans retour.</p>'+S.offresSponsor.map(id=>{const s=sponsorDe(id);return'<div class="sponsor"><div><b>'+esc(s.nom)+'</b><p>'+esc(s.desc)+'</p></div><button class="discret or" data-act="sponsor" data-v="'+id+'">Signer</button></div>'}).join('');
  h+='</div></div></section>';
  h+='<section class="bloc"><h2>Apparence <small>au choix</small></h2><div class="panneau"><div class="themes">'+THEMES.map(([k,n,d])=>(k==='fete-noel'?'<span class="themes-sep">Les fêtes · purement visuel</span>':'')+'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeActuel()===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div></div></section>';
  h+='<section class="bloc"><h2>Encadrement</h2><div class="panneau staff">'+ROLE_IDS.map(r=>{
    const cur=moi.staff[r];const cand=S.candidats[r]||[];
    let x='<div class="role"><h3>'+ROLES[r].nom+'</h3><p class="pitch">'+POURQUOI_STAFF[r]+'</p>';
    x+=cur?'<div class="ligne-staff"><div><b>'+esc(cur.nom)+'</b> <span class="niv niv'+cur.niv+'"'+aide('Niveau '+NIV[cur.niv].toLowerCase()+' sur 5 (de médiocre à légendaire). Plus il est haut, plus l\'effet est fort, et plus le salaire aussi.')+'>'+NIV[cur.niv]+'</span><p'+aide(effetStaff(r,cur.niv))+'>'+effetSimple(r,cur.niv)+' · '+cur.sal+' po/match</p></div><button class="discret" data-act="licencier" data-v="'+r+'">Renvoyer</button></div>'
      :'<p class="note" style="margin:4px 0">Poste vacant. '+(r==='prep'?'Vos joueurs progressent moins vite et ne reçoivent aucun soin.':r==='chin'?'Vous voyez peu d\'agents libres, et leurs notes sont floues.':'Pas de rapport d\'avant-match ni de conseil.')+'</p>';
    if(cand.length)x+='<details class="regles"'+(cur?'':' open')+'><summary>'+pl(cand.length,'candidat')+' disponibles</summary>'+cand.map((c,k)=>'<div class="ligne-staff"><div><b>'+esc(c.nom)+'</b> <span class="niv niv'+c.niv+'"'+aide('Niveau '+NIV[c.niv].toLowerCase()+' sur 5 (de médiocre à légendaire). Plus il est haut, plus l\'effet est fort, et plus le salaire aussi.')+'>'+NIV[c.niv]+'</span><p'+aide(effetStaff(r,c.niv))+'>'+effetSimple(r,c.niv)+'</p><p class="prix">'+c.prime+' po à l\'embauche, puis '+c.sal+' po par match</p></div><button class="discret or" data-act="embaucher" data-v="'+r+'" data-id="'+k+'"'+(moi.or<c.prime||huissiers(S)?' disabled':'')+'>'+(cur?'Remplacer':'Embaucher')+'</button></div>').join('')+'</details>';
    return x+'</div>'}).join('')+'</div></section>';
  return h;
}
function rancunesFiche(p){const L=(p.rancunes||[]).filter(rancuneActive);if(!L.length)return'';
  return'<div class="savoir"><small>Rancunes</small>'+L.map(r=>'Contre <b>'+esc(r.nom)+'</b> ('+esc(r.club)+'), qui l\'a '+(r.sev==='grave'?'gravement blessé':'blessé')+(p.sexe==='f'?'e':'')+' en saison '+r.s+'.').join('<br>')+'<br><span style="font-style:italic">Quand ils se retrouvent sur le terrain, '+ilElleP(p,'il','elle')+' le cherche.</span></div>'}
function trouver(id){for(const T of S.teams){const p=T.joueurs.find(p=>p.id===id);if(p)return{p,T}}const p=S.marche.find(p=>p.id===id);if(p)return{p,T:null};const c=S.teams[0]&&!S.multi?(G(S,S.teams[0]).chine||{}).trouves:null;const q=c&&c.find(x=>x.id===id);return q?{p:q,T:null}:null}
/* LABO (15/12) : « Son atout » : spécialité, trait et capacité de stage réunis en un seul encart */
function atoutHTML(p,vu,mien){const L=[];const sp=SPECIALITES[p.race];
  if(sp&&!vu)L.push('<b style="color:inherit">'+esc(sp.nom)+'</b> <span class="atout-niv" style="color:inherit;opacity:.7">(spécialité '+NIV_SPE(p.sp||0).toLowerCase()+', '+(p.sp||0)+(mien?' / max '+(p.cap.sp||0):'')+')</span> : '+effetSpe(p));
  else if(sp)L.push('<b style="color:inherit">'+esc(sp.nom)+'</b> <span class="atout-niv" style="color:inherit;opacity:.7">(spécialité)</span> : '+sp.desc);
  if(p.trait&&p.trait!=='aucun'&&TRAITS[p.trait])L.push('<b style="color:inherit">'+esc(TRAITS[p.trait].nom)+'</b> : '+TRAITS[p.trait].desc);
  if(p.don&&DONS[p.don])L.push('<b style="color:inherit">'+esc(DONS[p.don].nom)+'</b> <span class="atout-niv" style="color:inherit;opacity:.7">(ramené de stage)</span> : '+DONS[p.don].desc);
  return L.length?'<div class="savoir atout"><small>Son atout</small>'+L.join('<br>')+'</div>':''}
/* LABO (15/12) : la fiche allégée. Visibles : notes, « Son atout », âge, contrat ou prix, potentiel. Le reste se replie dans « Plus sur ce joueur ». */
function ficheDosEssai(p,T,mien,vu,b,note4){
  const pouv=p.leg?(()=>{const L=(legendeDe(p.leg)||legMaison(p));return'<div class="pouvoir"><small>Pouvoir légendaire</small><b>'+pvVu(L.pv,p).nom+'</b> : '+pvVu(L.pv,p).desc+'</div>'})():p.pv==='avatar'?'<div class="pouvoir"><small>Joueur mythique</small><b>'+POUVOIRS.avatar.nom+'</b> : '+POUVOIRS.avatar.desc+'</div>':p.krom?'<div class="pouvoir krom-pv"><small>Joueur divin · il repart à la fin de la saison '+p.kromFin+'</small>'+krPouvoirs().map(x=>'<p style="margin:3px 0"><b>'+x[0]+'</b> : '+x[1]+'.</p>').join('')+'</div>':'';
  const pot=p.mystere&&!vu?(p.estim?etoilesFourchette(p.estim):'<b class="mystere">?</b>'):etoiles(etoilesPot(vu?vu.m:marge(p)))+(vu&&b?' <small>(estimé)</small>':'');
  const ligne='<p class="fe-l"><b>'+p.age+' ans</b>'+(p.retraite?' (dernière saison)':'')+' · '+(T?p.sal+' po par match':'<b>'+prixMarche(S,p)+' po</b>, puis '+salaire(p)+' po par match')+'<br>Potentiel '+pot+' · au poste <b>'+(vu&&b?'~':'')+notePoste(p,vu)+'</b></p>';
  const plus=badgesCarriere(p)+(p.leg?(()=>{const L=(legendeDe(p.leg)||legMaison(p));return'<p class="bio">'+L.bio+'</p>'})():'')
    +'<p>'+POSTES[p.poste].role+'<br>'+(p.espece?'<b>'+esc(ESPECES[p.espece].nom)+'</b> : '+ESPECES[p.espece].effet+' '+RACES.mastodonte.faible:RACES[p.race].atout+' '+RACES[p.race].faible)+(p.etoiles?'<br>'+pl(p.etoiles,'titre')+' de joueur de la saison':'')+'</p>'
    +'<p>'+etapeAge(p.age||25)[1]+' ('+etapeAge(p.age||25)[2]+')'+(p.mystere&&!vu?' · potentiel révélé après '+pl(Math.max(1,(p.mystereN||5)-(p.mystereJ||0)),'match joué','matchs joués'):'')+(jeuneIncertain(p)?' · <i>rien n\'est écrit</i>':'')+(p.declic?' · <b>a eu le déclic</b>':'')+(p.snb?' · moyenne de notes '+fr((p.sn/p.snb).toFixed(1)):'')+'</p>'
    +'<table><thead><tr><th></th><th>Matchs</th><th>Buts</th><th>Passes</th><th>Sortis</th><th>Cartons</th></tr></thead><tbody>'
    +'<tr><td>Saison</td><td>'+p.sm+'</td><td>'+p.sb+'</td><td>'+p.spd+'</td><td>'+p.sv+'</td><td>'+p.sj+'</td></tr>'
    +'<tr><td>Carrière</td><td>'+p.matchs+'</td><td>'+p.buts+'</td><td>'+p.pd+'</td><td>'+p.victimes+'</td><td>'+(p.cj+p.cr)+'</td></tr></tbody></table>'
    +'<div class="savoir poste"><small>Au poste de '+p.poste.toLowerCase()+'</small>'+hierarchie(p)+(p.poste==='Trois-quarts'?'<br>Bouche-trou de luxe : il prend la place qui manque, mais il ne compte pour aucune combinaison de postes.'+(mien&&T?(()=>{try{const tit=onzeDe(T).tit;const r=rolesTQ(tit,T)[p.id];return r?' <b>Ce soir</b> : au poste de '+r.toLowerCase()+'.':''}catch(e){return''}})():''):'')+(mien&&p.blesse<=0?'<br><b>Conseil d\'entraînement :</b> '+texteConseil(p):'')+'</div>'
    +'<div class="savoir cadre-txt"><small>Son cadre</small>'+texteCadre(p,vu&&b?vu:null)+'</div>'+profilCacheHTML(p)+rancunesFiche(p)
    +(p.rumeur&&p.mystere?'<div class="savoir"><small>Aux essais de la taverne</small>« '+esc(p.rumeur)+' »</div>':'')
    +(p.cicatrices?'<div class="savoir"><small>Le saviez-vous ?</small>'+pl(p.cicatrices,'cicatrice')+' de guerre, et une note abîmée à chaque fois.</div>':'')
    +(!p.leg&&p.tab?'<p class="note revele">Au mur des légendes : '+pl(p.tab,'tableau','tableaux')+'. Encore '+(LEG_SEUIL-p.tab)+' pour entrer dans la légende.</p>':'')
    +(p.legM?'<p class="note revele">Légende née sur les terrains : '+pl(p.tab,'tableau','tableaux')+' au mur. Pouvoir : <b>'+POUVOIRS[p.pv].nom+'</b>, '+POUVOIRS[p.pv].desc.charAt(0).toLowerCase()+POUVOIRS[p.pv].desc.slice(1)+'</p>':'')
    +(p.pvStage&&!p.leg&&POUVOIRS[p.pv]?'<p class="note revele">Super capacité ramenée de stage : <b>'+POUVOIRS[p.pv].nom+'</b>, '+POUVOIRS[p.pv].desc.charAt(0).toLowerCase()+POUVOIRS[p.pv].desc.slice(1)+'</p>':'');
  return'<div class="dos">'+pouv+'<div class="notes4">'+note4('FORCE','f')+note4('VITESSE','v')+note4('ADRESSE','t')+'<div>FORME<b>'+Math.round(p.forme)+'</b></div></div>'+atoutHTML(p,vu,mien)+ligne
    +(!T?'<div class="savoir"><small>Comparé à votre effectif</small>'+chezVous(p,vu)+'</div>':'')
    +'<details class="regles fe-plus"><summary style="color:inherit">Plus sur ce joueur</summary>'+plus+'</details></div>'}
function vueFiche(){
  const moi=moiT();const o=trouver(fiche);if(!o){fiche=null;return''}
  const p=o.p,T=o.T,mien=T&&T.id===0;const c=T?T.couleur:'#7a6650';const t=tamponDe(p);
  const vu=!T?p.vu:null;const b=!T?kk(moi,'chin','bruit'):0;
  const note4=(lab,k)=>'<div class="r'+rangStat(p,k)+'">'+lab+(RANG_MARQ[rangStat(p,k)]?' '+RANG_MARQ[rangStat(p,k)]:'')+'<b>'+(vu&&b?'~'+vu[k]:p[k])+'</b>'+(mien?(p.mystere?'<small>max ?</small>':p[k]>=p.cap[k]?'<small>max atteint</small>':'<small>max '+p.cap[k]+'</small>'):'')+'</div>';
  let h='<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Carte du joueur"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'
    +'<div class="c80'+(p.divin?' legendaire mythique divin':p.mythe?' legendaire mythique':p.leg?' legendaire':'')+'" style="--c:'+(p.divin?'#1f6b3a':p.mythe?'#8a1730':p.leg?'#c99a2e':c)+'"><div class="haut"><span class="marque">'+(p.divin?'✦ DIVIN ✦':p.mythe?'✦ MYTHIQUE ✦':p.leg?'✦ LÉGENDE ✦':'WOOD BOWL')+'</span><span class="peuple">'+nomPeuple(p)+' · Saison '+S.saison+'</span></div>'
    +'<div class="photo '+cad(p,vu)+(t?' gris':'')+'"><img alt="Portrait de '+esc(p.nom)+'" src="'+img(p.race,p.tete)+'"><div class="rond">'+p.poste+'</div>'+(t?'<span class="tampon">'+t+'</span>':'')+'</div>'
    +'<div class="bandeau-nom"><b>'+esc(p.nom)+'</b>'+(p.surnom&&p.surnom.t?'<small class="surnom" title="Surnom gagné en saison '+p.surnom.s+'">« '+esc(p.surnom.t)+' »</small>':'')+'</div><div class="club"><span>'+(T?esc(T.court):'Agent libre')+'</span><span>N° '+p.id+'</span></div></div>'
    +(ficheDosEssai(p,T,mien,vu,b,note4));
  /* LABO : le chemin vers la légende maison */
  
  
  
  
  
  if(mien){
    h+=tjBloc(p,true);
    h+=('<details class="regles fe-renom"><summary>Renommer</summary>')+'<label for="renom" style="display:block;margin-top:14px;font-weight:700;font-size:14px">Renommer le joueur</label><input type="text" id="renom" maxlength="28" value="'+esc(p.nom)+'">'
      +'<div class="actions"><button class="discret" data-act="renommer">Enregistrer le nom</button>'
      +'</div>'+('</details>')+blocStage(p,moi)+blocCapitaine(p,moi)+blocConnait(p,moi)+blocReconv(p,moi)+blocVente(p,moi)+'<div class="actions">'+(!p.pret&&!p.temp&&!p.krom&&(nvxOuvert('reserve')||p.reserve)?'<button class="discret" data-act="reserveJ" data-id="'+p.id+'">'+(p.reserve&&!p.titulaire?'Remonter au banc':'Mettre en réserve')+'</button>':'')
      +(p.blesse>0?(dejaSoigne(S,p)?'<span class="note">Le guérisseur est déjà passé : il reviendra après le prochain match.</span>':'<button class="discret" data-act="soigner" '+(moi.or<COUT_SOIN?'disabled':'')+'>Guérisseur ('+COUT_SOIN+' po, 1 match de moins)</button>'):'')
      +(p.pret?'<span class="note">Prêté pour un match : il repartira tout seul.</span></div>':'<button class="discret" data-act="renvoyer" '+(moi.joueurs.length<=MIN_EFFECTIF?'disabled':'')+'>Renvoyer (+'+indemnite(p)+' po)</button></div>');
  }
  if(essai()&&(p.jalons||[]).length)h+='<details class="regles"><summary>Ses grands moments <small>('+p.jalons.length+')</small></summary><ul>'+p.jalons.slice().reverse().map(x=>'<li><b>Saison '+x.s+', journée '+x.j+'</b><span>'+esc(x.t)+'</span></li>').join('')+'</ul></details>'; /* LABO (13/12) : le joueur qui se souvient */
  if(!mien)h+=blocPrime(p)+(T&&!S.multi&&!S.enLigue&&!estH(T)?blocRival(p,T):'');
  if(!mien)h+='<div class="actions"><button class="discret" data-act="danger" data-id="'+p.id+'">'+(dangerDe(p.id)?'Dangerosité notée : '+cranesSvg(dangerDe(p.id))+' · changer':cranesSvg(1)+' Noter comme dangereux')+'</button></div>';
  return h+'<div class="actions"><button class="discret" data-act="fermer">Fermer</button></div></div></div>';
}
function vueClubAdv(){
  const T=S.teams[clubVu];if(!T){clubVu=null;return''}
  const rang=rangDe(S,T.id);const{tit}=onzeDe(T);const et=etatsDe(T,tit);const setTit=new Set(tit);
  let h='<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Fiche du club"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2><span class="pastille" style="background:'+T.couleur+'"></span>'+esc(T.nom)+(T.cador&&!S.multi&&!S.enLigue?' <small>· cador</small>':'')+'</h2>'
    +'<p class="note" style="margin:4px 0 0">'+rang+(rang===1?'er':'e')+' · '+pl(T.g,'victoire')+', '+pl(T.n,'nul')+', '+pl(T.p,'défaite')+' · '+pl(T.bp,'but marqué','buts marqués')+', '+T.bc+' '+(T.bc>1?'encaissés':'encaissé')+(T.rep?'<br>'+T.rep:'')+'</p>'
    +'<div class="etats" style="margin-top:10px">'+(et.length?et.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'.')+'>'+e.nom+'</span>').join(''):'<span class="note" style="margin:0">Aucun état d\'équipe actif.</span>')+'</div>'+(reliquesDe(S,T.id).length?'<p class="note" style="margin:8px 0 0">Reliques de Krom : '+reliquesDe(S,T.id).map(r=>r.ico+' '+esc(r.court)).join(', ')+'. Battez-les pour en prendre une.</p>':'')+(typeof rivalitesFiche==='function'?rivalitesFiche(T,moiT().id):'')+'<div style="margin-top:10px">';
  h+=T.joueurs.slice().sort((a,b)=>(setTit.has(b)-setTit.has(a))||puissance(b)-puissance(a)).map(p=>'<div class="ligne-joueur" style="--c:'+T.couleur+'"><img class="'+cad(p)+'" alt="" src="'+img(p.race,p.tete)+'"><div><button data-act="fiche" data-id="'+p.id+'">'+(p.leg?'✦ ':'')+esc(p.nom)+'</button><button class="danger-mini" data-act="danger" data-id="'+p.id+'" aria-label="Noter la dangerosité de '+esc(p.nom)+'"'+(dangerDe(p.id)?'':' data-vide="1" title="Pas encore noté : touchez pour le marquer dangereux"')+'>'+(dangerDe(p.id)?cranesSvg(dangerDe(p.id)):'<span class="danger-vide">+'+svg('crane')+'</span>')+'</button><small>'+(p.leg?'Légende · '+pvVu(p.pv,p).nom+' · ':'')+p.poste+' · '+nomPeuple(p)+(p.trait!=='aucun'?' · '+TRAITS[p.trait].nom:'')+' · '+(p.blesse>0?'blessé':p.suspendu?'suspendu':setTit.has(p)?'titulaire probable':'banc')+(T.liste&&T.liste.includes(p.id)&&S.phase==='inter'?' · à l\'échange':'')+'</small></div>'
    +'<div class="chiffres">'+p.f+' · '+p.v+' · '+p.t+'<br>'+pl(p.sb,'but')+', '+p.sv+' sortis</div></div>').join('');
  return h+'</div><p class="note">Les trois nombres sont la force, la vitesse et l\'adresse.</p><div class="actions"><button class="discret" data-act="fermer">Fermer</button></div></div></div>';
}
function vueOffre(){
  const moi=moiT();const o=trouver(offre.cible);if(!o){offre=null;return''}
  const p=o.p,T=o.T;const mes=moi.joueurs.filter(x=>moi.liste.includes(x.id));
  let h='<div class="voile haut" data-act="voile"><div class="fiche" role="dialog" aria-label="Faire une offre"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Offre pour '+esc(p.nom)+'</h2><p class="note">'+esc(T.court)+' · '+p.poste.toLowerCase()+' '+reperes3(p)+'</p>'+chezVous(p);
  h+='<span class="t" style="margin-top:12px">Vous donnez</span>'+(mes.length?'<div class="cases">'+mes.map(x=>'<label><input type="checkbox" data-act="offre-donne" data-id="'+x.id+'"'+(offre.donne.includes(x.id)?' checked':'')+'> '+esc(x.nom)+' <span style="color:var(--creme-sourde);font-size:13px">· '+x.poste.toLowerCase()+'</span>'+reperes3(x)+'</label>').join('')+'</div>':'<p class="note">Aucun joueur sur votre liste d\'échange : l\'offre se fera en pièces d\'or seulement.</p>');
  h+='<span class="t" style="margin-top:12px">Et en pièces d\'or</span><div class="seg"><button data-act="offre-po" data-v="-5">−5</button><button disabled style="opacity:1">'+offre.po+' po</button><button data-act="offre-po" data-v="5">+5</button></div>';
  if(offre.rep)h+='<p style="margin-top:12px;font-size:15px"><b>'+esc(offre.rep.club||'')+' :</b> « '+esc(offre.rep.msg)+' »</p>';
  h+='<div class="actions">';
  if(offre.rep&&offre.rep.statut==='contre')h+='<button class="gros" data-act="offre-contre">Accepter : '+offre.rep.po+' po</button>';
  h+='<button class="gros" data-act="offre-proposer"'+(huissiers(S)&&offre.po>0?' disabled':'')+'>Proposer</button><button class="discret" data-act="fermer">Annuler</button></div></div></div>';
  return h;
}
function vueConfirm(){return'<div class="voile haut"><div class="fiche" role="alertdialog" aria-label="Confirmation"><h2>'+esc(confirmation.titre)+'</h2><p>'+confirmation.texte+'</p><div class="actions"><button class="gros" data-act="oui">'+esc(confirmation.ok||'Confirmer')+'</button><button class="discret" data-act="non">'+esc(confirmation.non||'Annuler')+'</button></div></div></div>'}
function vueMessage(){return'<div class="voile haut"><div class="fiche" role="alertdialog" aria-label="Message"><h2>'+esc(message.titre)+'</h2><p>'+message.texte+'</p><div class="actions"><button class="gros" data-act="ok">D\'accord</button></div></div></div>'}
function dateCourte(t){const d=new Date(t),j=Math.round((Date.now()-t)/864e5);return j<=0?'aujourd\'hui':j===1?'hier':j<7?'il y a '+j+' jours':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
function etatPartie(r){return r.phase==='inter'?'Saison '+r.saison+' · intersaison':r.fini?'Saison '+r.saison+' terminée':'Saison '+r.saison+' · journée '+(r.jour+1)+' sur '+r.nbJours}
/* LABO : l'écran titre vivant (illustration du jour, éventail de vos vedettes, la une de votre partie, accroche tournante, torches) */
const ACCROCHES=["Le sport médiéval où les arbitres s'achètent<br>et où les joueurs finissent à l'infirmerie.","Le seul sport où l'arbitre a un tarif.","Ici, on compte les buts. Et les dents.","Un ballon, deux en-buts, et beaucoup de civières.","Où les orques chargent, les elfes dansent<br>et les gobelins trichent.","Le règlement tient sur une page. La liste des blessés, sur trois.","Les nains ne courent pas. Ils arrivent quand même.","Prenez une gourde, un casque, et votre testament.","La seule ligue où le public parie sur les civières.","Le Gourdin d'Or ne s'offre pas. Il s'arrache.","Ici, un plan de jeu vaut mieux qu'un bras en plus.","Un elfe noir ne rate jamais un rendez-vous.","Gagner, c'est bien. Gagner avec style, c'est une signature.","Même les mastodontes ont peur du mercato.","L'Écho du Gourdin : toutes les nouvelles, surtout les mauvaises.","Six joueurs, un ballon, et aucune pitié.","Les légendes ne meurent jamais. Sauf sur le terrain.","Bienvenue au seul sport où l'infirmier est une vedette.","Ici, on paie l'arbitre en pièces d'or, et le reste en os.","Fondez un club. Écrivez sa légende. Évitez les bombes."];
const TITRE_FOND=(L=>L[Math.floor(Math.random()*L.length)])(['ballet','curee','verrou','septieme','ombres','nuee','belier','commando','academie','lecture','vieillegarde','pacte','troupeau','chaos','orchestre','cousins']),TITRE_ACC=ACCROCHES[Math.floor(Math.random()*ACCROCHES.length)];
function vueTitre(){
  const L=(lireIndex()||[]).slice().sort((a,b)=>b.maj-a.maj);let der=null;try{der=localStorage.getItem(DERN)}catch(e){}
  const r=L.find(x=>x.id===der)||L[0];
  const C=r&&r.cartes&&r.cartes.length===3?r.cartes:null;
  const cartes=C?C.map((x,i)=>'<div class="carte-titre c'+i+' '+(x[2]||'')+'"><img alt="" src="'+img(x[0],x[1])+'"><span>'+esc(x[3])+'<small>'+esc((x[4]||'').toLowerCase())+'</small></span></div>').join('')
    :['orque_s3','nain_v1','elfe_fs1'].map((k,i)=>'<img class="carte-fond c'+i+'" alt="" src="img/'+k+'.jpg">').join('');
  const une=r&&r.une?'<button class="une-titre" data-act="ouvrir" data-v="'+r.id+'"><span class="une-tete">L\'Écho du Gourdin <small>saison '+r.une.sa+' · journée '+((r.une.j||0)+1)+'</small></span><b>'+esc(r.une.t)+'</b>'+(r.une.s?'<span class="une-score">'+esc(r.une.s)+'</span>':'')+'<span class="une-suite">Reprendre la partie ›</span></button>':'';
  return'<section class="titre-ecran"><div class="titre-fond" style="background-image:url(img/sig/'+TITRE_FOND+'.jpg)"></div><div class="torche g"></div><div class="torche d"></div><div class="eventail'+(C?' vrai':'')+'" aria-hidden="true">'+cartes+'</div>'+logo('grand')
    +'<p class="accroche">'+TITRE_ACC+'</p>'+une
    +'<div class="menu">'
    +(r?(une?'':'<button class="gros" data-act="ouvrir" data-v="'+r.id+'">Continuer<small>'+esc(r.nom)+' · '+etatPartie(r)+'</small></button>'):'<button class="gros" data-act="ecran" data-v="nouvelle">Fonder mon premier club</button>')
    +'<button class="menu-btn" data-act="ecran" data-v="solo"><b>Partie solo</b><small>'+(L.length?pl(L.length,'équipe enregistrée','équipes enregistrées')+' · nouvelle équipe':'Votre club contre 5 clubs de l\'ordinateur')+'</small></button>'
    +(window.LABO?'<button class="menu-btn" data-act="ecran" data-v="multi"><b>Multijoueur <span class="bientot">dans l\'appli</span></b><small>Le Labo ne se joue qu\'en solo</small></button>':'<button class="menu-btn" data-act="ecran" data-v="multi"><b>Multijoueur</b><small>Une ligue entre amis : créer, rejoindre, draft</small></button>')
    +'<button class="menu-btn" data-act="ecran" data-v="reglages"><b>Réglages</b><small>Son, apparence, tutoriel</small></button>'
    +'</div><p class="pied">Jeu privé entre amis · aucune publicité · sauvegardes gardées sur cet appareil</p></section>';
}
function retourTitre(t){return'<div class="barre-retour"><button class="discret" data-act="ecran" data-v="titre">‹ Écran titre</button><h2>'+t+'</h2></div>'}
function vueSolo(){
  const L=(lireIndex()||[]).slice().sort((a,b)=>b.maj-a.maj);
  let h='<section class="ecran-menu">'+retourTitre('Partie solo')+'<button class="gros" data-act="ecran" data-v="nouvelle">+ Fonder un nouveau club</button>';
  h+='<h3 class="soustitre">Vos équipes '+(L.length?'<small>('+L.length+')</small>':'')+'</h3>';
  if(!L.length)h+='<p class="note">Aucune équipe enregistrée pour l\'instant. Chaque club que vous fondez est sauvegardé automatiquement, à chaque action.</p>';
  h+=L.map(r=>'<div class="sauvegarde" style="--c:'+(r.couleur||'#7a6650')+'">'+(r.tete?'<img alt="" src="'+img(r.tete[0],r.tete[1])+'">':'<span class="vide"></span>')
    +'<div class="info"><b>'+esc(r.nom)+'</b><span>'+RACES[r.peuple].pl+' · '+etatPartie(r)+'</span><span>'+(r.phase==='saison'||r.fini?r.rang+(r.rang===1?'er':'e')+' · '+DIVS[r.div||4].court+' · ':'')+r.or+' po'+(r.titres?' · '+'🏆'.repeat(Math.min(5,r.titres)):'')+'</span><small>Joué '+dateCourte(r.maj)+'</small></div>'
    +'<div class="actions-s"><button class="discret or" data-act="ouvrir" data-v="'+r.id+'">Jouer</button><button class="discret" data-act="exporter" data-v="'+r.id+'" aria-label="Exporter '+esc(r.nom)+'">Exporter</button>'+(infoSecours(r.id)?'<button class="discret" data-act="restaurer" data-v="'+r.id+'" title="Revenir à la copie de secours">Secours</button>':'')+'<button class="discret danger" data-act="suppr" data-v="'+r.id+'" aria-label="Supprimer '+esc(r.nom)+'">Supprimer</button></div></div>').join('');
  h+='<p class="etat-sauv '+nuageEtat+'">'+(nuageEtat==='nuage'?'☁ Vos équipes sont sauvegardées dans votre compte Claude : vous les retrouvez sur tous vos appareils.':'Vos équipes sont sauvegardées dans ce navigateur. Exportez-les de temps en temps pour ne pas les perdre.')+'</p>';
  h+='<div class="panneau import"><b>Garder ou transférer une équipe</b><p class="note">« Exporter » télécharge un fichier de sauvegarde. Gardez-le précieusement, ou envoyez-le sur un autre appareil et importez-le ici.</p>'
    +'<label class="discret fichier">Importer une sauvegarde<input type="file" accept=".json,application/json" data-act="importer"></label>'+(importErreur?'<p class="note alerte">'+importErreur+'</p>':'')+'</div>';
  return h+'</section>';
}
const DIFFS=[['tranquille','Tranquille','Président patient, 60 po de plus au départ, adversaires moins rusés.'],['normal','Normale','Le jeu tel qu\'il est pensé.'],['coriace','Coriace','Président exigeant, 30 po de moins, l\'ordinateur cherche à vous contrer dès le début.']];
function vueAccueil(){
  return'<section class="accueil">'+retourTitre('Nouveau club')
    +'<label for="club">Nom de votre club</label><input type="text" id="club" maxlength="26" placeholder="Les Gros Bras de Varoque" value="'+esc(accueil.nom)+'">'
    +'<span class="lab">Peuple dominant de votre effectif de départ</span><div class="peuples">'+RACE_IDS.map(k=>'<button data-act="peuple" data-v="'+k+'" aria-pressed="'+(accueil.race===k)+'"><img alt="" src="'+(IMG_PEUPLE[k]?'img/'+IMG_PEUPLE[k]+'.jpg':img(k,0))+'"><span><b>'+RACES[k].pl+'</b><small>'+RACES[k].atout+'</small></span></button>').join('')+'</div>'
    +'<span class="lab">Difficulté</span><div class="choix-diff">'+DIFFS.map(([k,n,d])=>'<button data-act="diff" data-v="'+k+'" aria-pressed="'+((accueil.diff||'normal')===k)+'"><b>'+n+'</b><small>'+d+'</small></button>').join('')+'</div>'
    +'<span class="lab">Première saison</span><div class="seg choix-decouv"><button data-act="accDecouv" data-v="1" aria-pressed="'+(accueil.decouv!==false)+'"><b>Découverte</b><small>les règles arrivent au fil des journées</small></button><button data-act="accDecouv" data-v="0" aria-pressed="'+(accueil.decouv===false)+'"><b>Tout de suite</b><small>tout le jeu dès le départ</small></button></div>'
    +(('<span class="lab">Didacticiel</span><div class="seg choix-decouv"><button data-act="accGuide" data-v="1" aria-pressed="'+(accueil.guide!==false)+'"><b>Premier match guidé</b><small>trois gestes avec Barnabus</small></button><button data-act="accGuide" data-v="0" aria-pressed="'+(accueil.guide===false)+'"><b>Sans</b><small>je connais déjà</small></button></div>'))
    +'<button class="gros" data-act="creer">Fonder le club</button><p class="note">Vous recevez 6 joueurs de ce peuple et 2 d\'ailleurs : 3 cogneurs, 2 coureurs, 1 passeur et 2 remplaçants. Une saison compte 10 journées face à 5 clubs dirigés par l\'ordinateur. Votre club est sauvegardé automatiquement.</p></section>';
}
function vueMulti(){
  if(typeof vueLigueAmis==='function')return vueLigueAmis(); /* les écrans de ligue sont dans ligue-ui.js */
  return'<section class="ecran-menu">'+retourTitre('Multijoueur')+'<div class="panneau multi"><span class="bientot grand">Le Labo</span>'
    +'<p>Ici, c\'est <b>le Labo</b> : le brouillon où l\'on essaie les idées avant de les mettre dans l\'appli. Il ne se joue qu\'en solo.</p><p class="note">La ligue entre amis se joue dans l\'appli, pas ici.</p></div></section>';
}
function vueReglages(){
  return'<section class="ecran-menu">'+retourTitre('Réglages')
    +'<div class="panneau reglages"><span class="t">Niveau de détail</span>'+blocChoixMode()+'<span class="t" style="margin-top:12px">Taille du texte</span>'+blocTexte()+'</div>'
    +'<div class="panneau reglages"><span class="t">Match en direct</span><div class="seg"><button data-act="directReg" data-v="1" aria-pressed="'+directActif()+'">Oui</button><button data-act="directReg" data-v="0" aria-pressed="'+!directActif()+'">Non</button></div><p class="note" style="margin:4px 0 0">Après « Jouer la journée », votre match défile minute par minute avant la gazette.</p></div>'
    +'<div class="panneau reglages"><span class="t">Son</span><div class="seg"><button data-act="son" data-v="musique" aria-pressed="'+Son.reg.musique+'">Musique</button><button data-act="son" data-v="sons" aria-pressed="'+Son.reg.sons+'">Bruitages</button></div>'+curseursSon()
    +'<span class="t">Musique pendant la partie</span><div class="modes-mus">'+[['lieux','Selon le lieu','L\'Hymne à l\'écran titre, la Marche des Gourdins au vestiaire, et une même musique pour tout le reste du jeu.'],['continue','Bande-son continue','Les morceaux s\'enchaînent tranquillement, sans changer quand vous changez d\'onglet.']].map(([k,n,d])=>'<button data-act="mode-mus" data-v="'+k+'" aria-pressed="'+(Son.reg.mode2===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div><span class="petit">Ou un seul morceau en boucle :</span><div class="seg seg-mus">'+Object.keys(Son.NOMS_M).map(k=>'<button data-act="mode-mus" data-v="'+k+'" aria-pressed="'+(Son.reg.mode2===k)+'">'+Son.NOMS_M[k]+'</button>').join('')+'</div>'
    +'<span class="t">Apparence</span><div class="themes">'+THEMES.map(([k,n,d])=>(k==='fete-noel'?'<span class="themes-sep">Les fêtes · purement visuel</span>':'')+'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeActuel()===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div>'
    +'<span class="t">Logo de l\'écran titre</span><div class="logos-choix">'+LOGOS.map(([k,n])=>'<button data-act="logo" data-v="'+k+'" aria-pressed="'+(logoActuel()===k)+'"><img alt="" src="'+srcLogo(k)+'"><small>'+n+'</small></button>').join('')+'</div>'
    +'<span class="t">Tutoriel</span><button class="discret" data-act="tuto-raz">'+(tutoVu()?'Revoir la visite guidée au prochain club':'La visite guidée se lancera au prochain club')+'</button></div></section>';
}
const tutoVu=()=>{try{return localStorage.getItem('woodbowl-tuto')==='vu'}catch(e){return false}};
const THEMES_TOUS=[['stade','Stade de nuit','Projecteurs et pelouse'],['carte','Carte à collectionner','Carton crème, encre noire'],['tele','Retransmission télé','Plateau bleu des années 80'],['programme','Programme de match','Papier journal et encre rouge'],['fer','Fer et sang','Pierre noire et or gothique'],['royaume','La Gazette du Royaume','Parchemin, gothique et sceaux'],['tournoi','Programme du tournoi','Encre d\'or sur pierre noire'],['collection','La Carte','Cartes sur la pelouse de nuit'],['torches','Le Stade aux torches','Tableau de bois et flammes'],['torchesfer','Le Stade, fer et sang','Tableau de fer, sang et or'],
  /* LABO (10/12) : les thèmes de fêtes, purement visuels (les ligues à thème viendront plus tard avec leurs règles) */
  /* LABO (15/12) : quatre nouveaux thèmes dans l'esprit de « Fer et sang » */
  ['forge','La Forge','Braises, enclume et charbon'],['arene','L\'Arène','Pierre taillée et sable doré'],['taverne','La Taverne','Bois sombre, cuir et cuivre'],['orage','Nuit d\'orage','Ciel d\'encre et éclairs'],
  ['fete-noel','Noël','Sapin, houx et neige'],['fete-halloween','Halloween','Citrouilles et nuit violette'],['fete-stpatrick','Saint-Patrick','Trèfles et or du lutin'],['fete-carnaval','Carnaval','Masques, violet, or et vert'],['fete-nouvelan','Nouvel An','Minuit, or et feux d\'artifice'],['fete-paques','Pâques','Pastels et œufs peints'],['fete-ete','Fête de la musique','Coucher de soleil et notes'],['fete-poisson','1er avril','Poissons et tout de travers']];
/* 15/12 : les thèmes de fêtes sont en essai (Labo seulement) */
const THEMES_LABO=['stade','fer','orage','forge']; /* 15/12 (Juju) : Stade de nuit, Fer et sang, Nuit d'orage, et La Forge pour les amateurs */
const THEMES=THEMES_TOUS.filter(([k])=>(THEMES_LABO.includes(k)||k.startsWith('fete-'))); /* LABO (15/12) : une vraie identité, peu de thèmes */
function themeActuel(){let k='stade';try{k=localStorage.getItem('woodbowl-theme')||'stade'}catch(e){}return THEMES.some(t=>t[0]===k)?k:'stade'} /* un ancien thème masqué retombe sur Stade de nuit */
function appliquerTheme(k){try{localStorage.setItem('woodbowl-theme',k)}catch(e){}const c=document.documentElement.classList;[...c].filter(x=>x.startsWith('theme-')).forEach(x=>c.remove(x));if(k!=='stade')c.add('theme-'+k)}
if(typeof document!=='undefined')document.documentElement.classList.add('ui2'); /* crochet des styles de l'interface du 15/12 (tailles de boutons, onglet Match) */
try{const k0=localStorage.getItem('woodbowl-theme');if(k0&&k0!=='stade'&&themeActuel()!==k0)appliquerTheme('stade')}catch(e){} /* LABO : un ancien thème masqué revient à Stade de nuit */

/* ================= ERGONOMIE : sous-onglets, lignes compactes, guide ================= */
let sous={vestiaire:null,club:'finances',ligue:'classement'},guide=false,carnetVu=false,albumVu=false,albF='tous';
function barreSous(v,items){return'<div class="sous" role="tablist">'+items.map(([k,l,b])=>'<button role="tab" data-act="sous" data-v="'+v+':'+k+'" aria-selected="'+(sous[v]===k)+'">'+l+(b?'<i>'+b+'</i>':'')+'</button>').join('')+'</div>'}
function sections(html,garder){
  const parts=html.split('<section class="bloc">');let out=parts[0];
  for(const p of parts.slice(1)){const m=p.match(/<h2>([^<]*)/);if(m&&garder.test(m[1]))out+='<section class="bloc">'+p}
  return out;
}
const nomCoupe=()=>S&&S.coupe&&S.coupe.royaumes?'Coupe des Contrées lointaines':'Coupe du Gourdin';
/* LABO : le musée du club */
/* LABO : médailles de manager, gagnées une fois pour toutes sur cet appareil (toutes parties confondues) */
const MEDAILLES=[
  ['premiere','Premier pas','Gagner un premier match.',S=>moiT().g>=1],
  ['serie3','Sur sa lancée','Gagner 3 matchs de suite.',S=>serieV(S)>=3],
  ['serie5','Inarrêtable','Gagner 5 matchs de suite.',S=>serieV(S)>=5],
  ['carton','Le carton','Gagner un match avec 4 buts d\'écart ou plus.',S=>dernierEcart(S)>=4],
  ['podium','Sur la boîte','Finir une saison sur le podium.',S=>fin(S)&&fin(S).rang<=3],
  ['montee','L\'ascenseur','Monter de division.',S=>fin(S)&&fin(S).mouv&&fin(S).mouv.k==='monte'],
  ['titre','Champion !','Finir premier d\'une saison.',S=>fin(S)&&fin(S).rang===1],
  ['rois','La Ligue des Rois','Atteindre la première division.',S=>(S.div||4)===1],
  ['president','Le chouchou','Réussir l\'objectif du président.',S=>fin(S)&&fin(S).objPres&&fin(S).objPres.ok],
  ['riche','Coffre plein','Avoir 600 po en caisse.',S=>moiT().or>=600],
  ['carnet3','Fin stratège','Découvrir 3 signatures ou états secrets.',S=>((moiT().strat||{}).carnet||[]).length>=3],
  ['carnet10','Le grimoire','Découvrir 10 signatures ou états secrets.',S=>((moiT().strat||{}).carnet||[]).length>=10],
  ['maitre','Maître tacticien','Porter un plan de jeu au plus haut niveau de maîtrise.',S=>Object.values(((moiT().strat||{}).xp)||{}).some(x=>nivMait(x)>=3)],
  ['visages2','Deux visages','Porter deux signatures adoptées au niveau « Maîtrisée ».',S=>((moiT().strat||{}).adopt||[]).filter(k=>maitrise(moiT(),k)>=2).length>=2],
  ['visages3','Trois visages','Porter trois signatures adoptées au niveau « Signature ».',S=>((moiT().strat||{}).adopt||[]).filter(k=>maitrise(moiT(),k)>=3).length>=3],
  ['legende','Faiseur de légendes','Voir un de vos joueurs entrer dans la légende.',S=>moiT().joueurs.some(p=>p.legM)],
  ['peuples','Melting-pot','Aligner 4 peuples différents parmi vos titulaires.',S=>new Set(onzeDe(moiT()).tit.filter(p=>!p.temp).map(p=>p.race)).size>=4],
  ['fidele','Les vieux de la vieille','Entamer une 5e saison avec le même club.',S=>(S.saison||1)>=5],
  ['legendes','Le gala','Battre la sélection des légendes.',S=>fin(S)&&fin(S).legendes&&fin(S).legendes.victoire]];
const histMoi=S=>(S.enLigue?S.histCal:S.hist)||[]; /* 18/12 : en ligue, l'historique dans la numérotation de mon écran */
const fin=S=>{const g=(S.gazettes||[])[(S.gazettes||[]).length-1];return g&&g.final};
function serieV(S){const id=moiT().id;let n=0;for(let i=(histMoi(S)).length-1;i>=0;i--){const h=histMoi(S)[i];if(h.d!==id&&h.e!==id)continue;const a=h.d===id?h.sc[0]:h.sc[1],b=h.d===id?h.sc[1]:h.sc[0];if(a>b)n++;else break}return n}
function dernierEcart(S){const id=moiT().id;for(let i=(histMoi(S)).length-1;i>=0;i--){const h=histMoi(S)[i];if(h.d!==id&&h.e!==id)continue;return(h.d===id?h.sc[0]:h.sc[1])-(h.d===id?h.sc[1]:h.sc[0])}return 0}
function medaillesGagnees(){try{return JSON.parse(localStorage.getItem('wb-medailles')||'{}')||{}}catch(e){return{}}}
let medNouv=[];
function verifierMedailles(){if(!S||S.multi)return;const M=medaillesGagnees();let n=0;
  MEDAILLES.forEach(([k,,,f])=>{if(M[k])return;let ok=false;try{ok=!!f(S)}catch(e){}if(ok){M[k]=Date.now();medNouv.push(k);n++}});
  if(n)try{localStorage.setItem('wb-medailles',JSON.stringify(M))}catch(e){}}
function medaillesHTML(sel){const M=medaillesGagnees(),n=MEDAILLES.filter(m=>M[m[0]]).length;const ms=sel&&MEDAILLES.find(m=>m[0]===sel);
  return'<section class="bloc"><h2>Médailles de manager <small>'+n+' / '+MEDAILLES.length+'</small></h2><div class="panneau">'+(ms?'<div class="med-une"><span class="med-ico">'+(M[ms[0]]?'🏅':'🔒')+'</span><div><b>'+ms[1]+'</b><p>'+ms[2]+'</p>'+(M[ms[0]]?'<small>Gagnée le '+new Date(M[ms[0]]).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})+'</small>':'')+'</div></div>':'')+'<p class="note" style="margin-top:0">Gagnées pour de bon, toutes parties confondues.</p><div class="medailles">'+MEDAILLES.map(([k,t,d])=>'<div class="medaille'+(M[k]?' oui':'')+(k===sel?' sel':'')+'"><span class="med-ico">'+(M[k]?'🏅':'🔒')+'</span><b>'+t+'</b><small>'+d+'</small></div>').join('')+'</div></div></section>'}
/* LABO 10/10 (t4) : la médaille ne bloque plus rien : un bandeau en bas d'écran, qui s'en va seul au bout de 6 s (ou au toucher) */
let medT=null,medFixe=null,medVu=null; /* 21/12 (Juju : « on clique sur une médaille, ça ramène au stade ») : une médaille ouvre sa fenêtre */
function vueMedailles(){return'<div class="voile haut" data-act="voile"><div class="fiche med-fiche" role="dialog" aria-label="Médailles de manager"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'+medaillesHTML(medVu)+'</div></div>'}
function vueMedaille(){const m=MEDAILLES.find(x=>x[0]===medNouv[0]);if(!m){medNouv.shift();return''}
  const fixe=medFixe===m[0];if(!fixe){medFixe=m[0];clearTimeout(medT);medT=setTimeout(()=>{medT=null;if(medNouv[0]===m[0])medNouv.shift();const e=document.querySelector('.toast-med');if(e)e.remove();if(medNouv.length)rendre()},6000)}
  return'<div class="toast-med'+(fixe?' fixe':'')+'" role="status"><span class="med-ico">🏅</span><button class="med-voir" data-act="medailles" data-v="'+m[0]+'"><small>Médaille de manager</small><b>'+m[1]+'</b><i>'+m[2]+'</i></button><button class="discret" data-act="medOk" aria-label="Fermer">✕</button></div>'}
/* LABO : le Livre d'Or, les grands exploits d'une carrière */
function livreHTML(){if(S.multi||S.enLigue)return'';majLivre(S);const L=S.livre||{},moi=moiT(),n=LIVRE.filter(x=>L[x.k]).length;
  return'<section class="bloc"><h2>Le Livre d\'Or <small>'+n+' / '+LIVRE.length+' exploits</small></h2><div class="panneau livre">'
    +'<p class="note" style="margin:0 0 8px">Les grands exploits d\'une carrière. Chacun rapporte de la popularité, et la gazette en parle.</p><div class="livre-grille">'
    +LIVRE.map(x=>{const ok=L[x.k];return'<div class="exploit'+(ok?' ok':'')+'"><b>'+(ok?'🏆 ':'')+esc(x.nom)+'</b><small>'+esc(x.desc)+(ok?' · saison '+ok:x.prog?' · '+x.prog(S,moi):'')+'</small></div>'}).join('')
    +'</div></div></section>'}
function museeHTML(){
  if(S.enLigue)return'';
  const M=S.musee||[],R0=S.records||{},RT=S.retires||[];
  let h='<section class="bloc"><h2>Le musée du club'+(S.prestige?' <small>prestige '+'★'.repeat(S.prestige)+'</small>':'')+'</h2><div class="panneau">';
  if(S.heritage)h+='<p class="note" style="margin:0 0 6px">Dynastie fondée après '+esc(S.heritage.club)+(S.heritage.titres?' ('+pl(S.heritage.titres,'titre','titres')+' de première division)':'')+'.</p>';
  if(!M.length)h+='<p class="note" style="margin:0">Le musée est encore vide. Chaque saison terminée y laissera sa trace.</p>';
  else h+='<ul class="raisons">'+M.slice().reverse().map(m=>'<li>Saison '+m.s+(m.ancien?' ('+esc(m.ancien)+')':'')+' : '+(m.titre?'<b>🏆 champion de '+esc(m.div)+'</b>':m.rang+'e de '+esc(m.div))+(m.coupe?' · <b>vainqueur de la '+(m.royaumes?'Coupe des Contrées lointaines':'coupe')+'</b>':'')+(m.amb?' · ambition « '+esc(m.amb.nom)+' » '+(m.amb.ok?'réussie':'manquée'):'')+(m.cote&&m.cote.length?' · '+m.cote.map(esc).join(', '):'')+'</li>').join('')+'</ul>';
  const rec=[];if(R0.buts)rec.push('Meilleur buteur sur une saison : '+esc(R0.buts.nom)+', '+pl(R0.buts.v,'but','buts')+' (saison '+R0.buts.s+')');if(R0.pts)rec.push('Plus de points sur une saison : '+R0.pts.v+' (saison '+R0.pts.s+')');if(R0.bp)rec.push('Plus de buts marqués sur une saison : '+R0.bp.v+' (saison '+R0.bp.s+')');
  if(rec.length)h+='<p style="margin:8px 0 2px"><b>Records</b></p><ul class="raisons">'+rec.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
  if(RT.length)h+='<p style="margin:8px 0 2px"><b>Numéros retirés</b></p><ul class="raisons">'+RT.map(r=>'<li>'+esc(r.nom)+' ('+esc(r.poste.toLowerCase())+', '+pl(r.saisons,'saison','saisons')+(r.leg?', légende':'')+')</li>').join('')+'</ul>';
  if((S.titresD1||0)>=1)h+='<button class="btn" style="margin-top:10px;width:100%" data-act="dynastie">Fonder une nouvelle dynastie</button>';
  return h+'</div></section>';
}
/* LABO : les grands happenings */
function happeningsHTML(){
  let h='';
  if(S.enLigue&&S.loisChoix&&S.loisChoix.length)h+=pas('loi','loi','La loi',true,'<section class="bloc"><h2>La loi de la saison'+(S.phase==='saison'&&!S.loi?'':' prochaine')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Le commissaire choisira parmi :</p><ul class="raisons">'+S.loisChoix.map(k=>'<li><b>'+esc(LOIS[k].nom)+'</b>'+(S.loiProchaine===k?' (choisie)':'')+' : '+esc(LOIS[k].effet)+'</li>').join('')+'</ul></div></section>');
  else if(S.loisChoix&&S.loisChoix.length&&S.phase!=='inter')h+=pas('loi','loi','La loi',true,'<section class="bloc"><h2>La loi de la saison'+(S.phase==='saison'&&!S.loi?'':' prochaine')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Le Conseil de la Ligue vous laisse choisir parmi trois lois :</p>'+S.loisChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="loi" data-v="'+k+'"><b>'+esc(LOIS[k].nom)+'</b><br><small>'+esc(LOIS[k].effet)+'</small></button>').join('')+'</div></section>');
  if(S.ambChoix&&S.ambChoix.length)h+=pas('amb','drapeau',S.enLigue?'Défi secret':'Ambition',true,'<section class="bloc"><h2>'+(S.enLigue?'Votre défi secret de la saison':'Votre ambition pour la saison')+'</h2><div class="panneau"><p class="note" style="margin:0 0 8px">'+(S.enLigue?'Choisissez un défi. Personne d\'autre ne le voit : tous les défis seront révélés dans la gazette de fin de saison. Réussi : '+AMB_PRIME+' po.':'Choisissez un défi. Réussi en fin de saison : '+AMB_PRIME+' po et une ligne au musée du club.')+'</p>'+S.ambChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="ambition" data-v="'+k+'"><b>'+esc(AMBITIONS[k].nom)+'</b><br><small>'+esc(AMBITIONS[k].but)+'</small></button>').join('')+'</div></section>');
  if(S.misesChoix&&S.misesChoix.length)h+=pas('mise','etoile','La mise',true,'<section class="bloc"><h2>Relever la mise ?</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Champion de première division ! Pour la gloire, vous pouvez vous imposer une difficulté de plus, pour toujours. Chaque mise vaut une étoile de prestige (+5 % de billetterie par étoile).</p>'+S.misesChoix.map(k=>'<button class="btn" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="mise" data-v="'+k+'"><b>'+esc(MISES[k].nom)+'</b><br><small>'+esc(MISES[k].effet)+'</small></button>').join('')+'<button class="btn" style="display:block;width:100%;margin:6px 0" data-act="mise" data-v="">Pas de mise cette fois</button></div></section>');
  const info=[];
  {const nk=nouveauCache(S);if(nk&&S.phase==='saison'&&(S.jour||0)<3)info.push('<b>Nouveau cette saison : '+(nk==='m'?'le ':'la ')+CACHE[nk].nom.toLowerCase()+' de chaque joueur est dévoilé'+(nk==='m'?'':'e')+'.</b> '+esc(CACHE[nk].desc)+' Regardez la fiche de vos joueurs.'+(CACHE_ORDRE.indexOf(nk)<3?' Une autre note cachée sera dévoilée la saison prochaine.':' Tout est dévoilé.'))}
  if(S.ambition)info.push('<b>'+(S.enLigue?'Votre défi secret : ':'Ambition de la saison : ')+esc(AMBITIONS[S.ambition].nom)+'.</b> '+esc(AMBITIONS[S.ambition].but));
  if(S.prestige)info.push('<b>Prestige '+'★'.repeat(S.prestige)+'</b> : '+(S.mises||[]).map(k=>esc(MISES[k].nom)).join(', ')+'.');
  if(S.nemesis!=null&&S.teams[S.nemesis]&&!S.multi)info.push('<b>Ennemi juré : '+esc(S.teams[S.nemesis].court)+'.</b> Il joue toujours dur contre vous, contre votre dernier plan, et veut vos stars.');
  (S.ligueNews||[]).filter(n=>n.s===S.saison&&typeof n.j==='number'&&(S.jour||0)-n.j<=2).slice(0,3).forEach(n=>info.push(esc(n.t)));
  if(S.loi)info.push('<b>Loi de la saison : '+esc(LOIS[S.loi].nom)+'.</b> '+esc(LOIS[S.loi].effet));
  if(S.loiProchaine)info.push('Loi choisie pour la saison prochaine : '+esc(LOIS[S.loiProchaine].nom)+'.');
  {const R=S.reliques,cq=R&&R.liste&&R.liste.find(r=>r.k==='casque'),T=cq&&S.teams[cq.club],moi=moiT();if(T){
    info.push('<b>⛑ Le Casque de Krom</b> : porté par <b>'+esc(T.court)+'</b>'+(T===moi?' (vous !)':'')+' depuis '+pl(cq.j||0,'journée','journées')+'. Il murmure à son porteur les secrets de l\'adversaire, et lui donne des cauchemars. <b>Le club qui bat son détenteur lui prend sa pièce de Krom la plus récente.</b>');
    const pm=S.phase==='saison'&&!S.fini&&prochainMatch(S,moi);
    if(pm&&pm.adv.id===cq.club)info.push('<b>Votre prochain adversaire porte le Casque de Krom. Battez-le, et une pièce de Krom est à vous !</b>');
    else if(pm&&cq.club===moi.id)info.push('<b>Attention : si vous perdez contre '+esc(pm.adv.court)+', il vous prend une pièce de Krom.</b>')}}
  if(S.minuitOuvert===S.saison*100+S.jour)info.push('<b>Le marché de minuit est ouvert cette nuit !</b> Trois raretés au marché, parties à l\'aube.');
  if(S.colporteur&&S.colporteur.j===S.saison*100+S.jour&&!S.enLigue&&ouvert('coups')){const b=BONUS[S.colporteur.k];info.push('<b>Le colporteur de minuit</b> vend un bonus à usage unique : <b>'+esc(b.nom)+'</b>, '+S.colporteur.prix+' po. '+esc(b.desc)+' <button class="lien" data-act="acheterBonus">L\'acheter</button>')}
  if(PASTILLES)info.forEach(t=>{const r=rubriqueDe(t);PASTILLES.push({k:'nv:'+t.replace(/<[^>]+>/g,'').slice(0,40),ico:r[2],rub:r[0],action:false,html:'<p class="pas-ligne">'+texteDepeche(t)+'</p>'})});
  else if(info.length)h+='<section class="bloc"><details class="panneau repli-nv"'+(S.phase==='inter'?'':' open')+'><summary><span class="nv-titre">Les nouvelles de la Ligue</span> <small>'+pl(info.length,'dépêche')+'</small></summary><ul class="depeches">'+info.map(depeche).join('')+'</ul></details></section>';
  return h;
}
/* LABO : la vie du vestiaire */
let astuceBas=''; /* LABO (15/12) : l'astuce du Labo descend en bas de l'onglet Match */
function vestiaireHTML(){
  let h='';const moi=moiT();
  if(window.LABO&&!S.enLigue&&!vestActif(S))((x=>{astuceBas=x}))(astuce('laboHapp','Labo : les happenings commencent à la saison 2. <button class="lien" data-act="laboHapp">Les essayer dès maintenant</button>'));
  h+=happeningsHTML();
  if(S.vestEcho&&S.vestEcho.length)h+=pas('vecho','lettre','Vestiaire',false,'<section class="bloc"><h2>Nouvelles du vestiaire</h2><div class="panneau"><ul class="raisons">'+S.vestEcho.map(t=>{const m=/^Découverte ! .*?« (.+?) »/.exec(t);return'<li>'+(m?'<b>Découverte</b> : « '+esc(m[1])+' » rejoint votre album. <button class="lien" data-act="carnet">Voir</button>':esc(t))+'</li>'}).join('')+'</ul></div></section>');
  const e=S.vest;if(!e)return h;
  if(e.kids)return h+pas('essais','chope','Les essais',true,essaisHTML(e));
  const p=e.p&&e.p.nom?e.p:(e.pid!=null?moi.joueurs.find(x=>x.id===e.pid):null);
  return h+pas('vest','vestiaire','Vestiaire',true,'<section class="bloc"><h2>Dans le vestiaire</h2><div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(e.titre)+'</div>'
    +(p?'<div class="carte" style="margin-top:10px;box-shadow:none">'+vignette(p,'#7a6650')+'<div style="min-width:0"><b>'+esc(p.nom)+'</b><div class="puces">'+puces(p)+'</div>'+jaugesJoueur(p)+'</div></div>':'')
    +'<p style="margin-top:10px">'+esc(e.texte)+'</p><div class="seg" style="margin-top:10px;flex-wrap:wrap">'+e.choix.map(([v,t])=>'<button data-act="vest" data-v="'+v+'">'+esc(t)+'</button>').join('')+'</div></div></section>');
}
/* LABO : les essais de la taverne (trois gamins au potentiel inconnu) */
function essaisHTML(e){
  return'<section class="bloc"><h2>Dans le vestiaire</h2><div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(e.titre)+'</div><p style="margin-top:8px">'+esc(e.texte)+'</p>'
    +'<div class="essais">'+e.kids.map((p,i)=>'<div class="carte essai" style="box-shadow:none">'+vignette(p,'#7a6650')+'<div style="min-width:0"><b>'+esc(p.nom)+'</b> <small>'+p.age+' ans</small><div class="puces"><span class="puce">'+esc(p.poste)+'</span><span class="puce">'+esc(nomPeuple(p))+'</span></div>'
      +jaugesJoueur(p)+'<p class="rumeur">« '+esc(p.rumeur)+' »</p>'
      +'<p class="petit">Potentiel : '+(p.estim?etoilesFourchette(p.estim)+' <span style="opacity:.8">selon votre chineur</span>':'<b class="mystere">?</b> <span style="opacity:.8">(sans chineur, impossible à dire)</span>')+'</p>'
      +'<button class="btn" data-act="vest" data-v="k'+i+'">Prendre '+esc(p.nom)+'</button></div></div>').join('')+'</div>'
    +'<div class="seg" style="margin-top:10px"><button data-act="vest" data-v="non">Aucun cette année</button></div>'
    +'<p class="note" style="margin-top:8px">Le gamin choisi coûte 1 po par match. Son vrai potentiel se dévoile après quelques matchs joués. Les rumeurs du village ne sont pas toujours fiables… et un gamin peut aussi avoir un déclic, ou plafonner tôt.</p></div></section>';
}
const etoilesFourchette=([a,b])=>a===b?etoiles(a):'<span class="etoiles">'+'★'.repeat(a)+'<span style="opacity:.55">'+'★'.repeat(b-a)+'</span><span style="opacity:.2">'+'★'.repeat(5-b)+'</span></span> <small>('+a+' à '+b+')</small>';
/* LABO : les nouvelles de la Ligue en dépêches : une rubrique en capitales, un pictogramme, le texte */
const RUBRIQUES=[[/^<b>Nouveau cette saison/,'Nouveauté','✦','etincelle'],[/^<b>(Ambition|Votre défi)/,'Ambition','⚑','drapeau'],[/^<b>Prestige/,'Prestige','★','etoile'],[/^<b>Ennemi juré/,'Ennemi juré','⚔','epees'],
  [/^Livre d(?:'|&#39;)Or : /,'Livre d\'Or','✪','laurier'],[/il file chez|lâche .* po/,'Mercato','⇄','echange'],[/^<b>Loi de la saison|^Loi choisie/,'La loi','⚖','loi'],[/⛑|casque/i,'Le Casque','⛨','casque'],[/marché de minuit/i,'Minuit','☾','lune'],[/colporteur/i,'Colporteur','◆','bourse']];
/* LABO : les pictogrammes des pastilles (traits simples, couleur du thème) */
const PICTOS={drapeau:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',etoile:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',epees:'<path d="M4 4l10 10M14 14l2 4 2-2-4-2M20 4L10 14M10 14l-2 4-2-2 4-2"/>',
  loi:'<path d="M12 4v16M7 20h10M5 8h14M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z"/>',casque:'<path d="M4 15a8 8 0 0 1 16 0v2H4zM12 7v4M9 17v3M15 17v3"/>',lune:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',bourse:'<path d="M9 4h6l-2 3h-2zM7 9h10l2 8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M12 12v5M10 14h4"/>',
  laurier:'<path d="M12 20c-5-2-7-7-6-13M12 20c5-2 7-7 6-13M6 9c2 0 3 1 3 3M7 13c2 0 3 1 3 3M18 9c-2 0-3 1-3 3M17 13c-2 0-3 1-3 3"/>',echange:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',etincelle:'<path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  plume:'<path d="M20 4C10 4 6 10 5 19M20 4c-1 6-5 10-11 11M9 15l-4 4"/>',lettre:'<path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/>',vestiaire:'<path d="M8 4h8l3 4-3 2v10H8V10L5 8z"/>',eclair:'<path d="M13 2L6 13h5l-1 9 7-11h-5z"/>',chope:'<path d="M5 7h10v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M15 10h2a2 2 0 0 1 0 6h-2M5 7c0-2 2-3 5-3s5 1 5 3"/>',
  cible:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',sablier:'<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
  rancune:'<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'};
const picto=(k,t)=>'<svg viewBox="0 0 24 24" width="'+(t||20)+'" height="'+(t||20)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(PICTOS[k]||PICTOS.plume)+'</svg>';
let PASTILLES=null;
function evtPanneau(){if(!S.evt)return'';return'<div class="panneau affiche evt"><div class="duel" style="font-size:20px">'+esc(S.evt.titre)+'</div>'+(S.evt.k==='krom'?'<div class="krom-revele"><div class="c80 legendaire mythique divin" style="--c:#1f6b3a"><div class="haut"><span class="marque">✦ DIVIN ✦</span><span class="peuple">Dieu du Wood Bowl</span></div><img alt="Portrait de Krom" src="img/leg/krom.jpg"></div></div>':S.evt.p&&S.evt.p.nom?'<div class="carte" style="margin-top:10px;box-shadow:none">'+vignette(S.evt.p,'#7a6650')+'<div style="min-width:0"><b>'+esc(S.evt.p.nom)+'</b><div class="puces">'+puces(S.evt.p)+'</div>'+jaugesJoueur(S.evt.p)+'</div></div>':'')+'<p style="margin-top:10px">'+esc(S.evt.texte)+'</p><div class="seg" style="margin-top:10px"><button data-act="evt" data-v="1">'+esc(S.evt.oui)+'</button>'+(S.evt.non?'<button data-act="evt" data-v="0">'+esc(S.evt.non)+'</button>':'')+'</div></div>'}
const pas=(k,ico,rub,action,html)=>{if(PASTILLES&&html){PASTILLES.push({k:action?k+':'+html.replace(/<[^>]+>/g,'').slice(0,50):k,ico,rub,action,html});return''}return html};
function rubriqueDe(t){for(const r of RUBRIQUES)if(r[0].test(t))return[r[1],r[2],r[3]];return['Dépêche','✎','plume']}
const texteDepeche=t=>t.replace(/^Livre d(?:'|&#39;)Or : /,'').replace(/^<b>(?:Ambition de la saison|Votre défi secret) : /,'<b>');
function depeche(t){const r=rubriqueDe(t);return'<li class="depeche"><span class="dp-ico" aria-hidden="true">'+picto(r[2],16)+'</span><div><span class="dp-rub">'+r[0]+'</span><span class="dp-txt">'+texteDepeche(t)+'</span></div></li>'}
/* LABO : le sac de bonus à usage unique (onglet Match) */
const ICO_BONUS={tonneau:'<path d="M7 4h10c1.5 3 1.5 13 0 16H7C5.5 17 5.5 7 7 4z"/><path d="M6.2 9h11.6M6.2 15h11.6"/>',sorcier:'<path d="M13 2L6 13h5l-1 9 7-11h-5z"/>',
  supporter:'<path d="M3 10v4l11 5V5z"/><path d="M14 8c2 1 2 7 0 8M17 6c3 2 3 10 0 12"/>',mercenaire:'<path d="M14 3l7 7-3 1-7 7-4 1 1-4 7-7z"/><path d="M5 19l-2 2"/>',onguent:'<path d="M9 2h6v4l3 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10l3-4z"/><path d="M9 14h6M12 11v6"/>'};
const icoBonus=k=>'<span class="bonus-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICO_BONUS[k]||'<circle cx="12" cy="12" r="8"/>')+'</svg></span>';
const effetsColores=t=>esc(t).replace(/(\+\d+(?:[,.]\d+)?\s?%)/g,'<b class="eff-p nw">$1</b>').replace(/([−-]\d+(?:[,.]\d+)?\s?%)/g,'<b class="eff-m nw">$1</b>');
function blocBonus(){const L=S.bonus||[];if(!L.length||!ouvert('coups'))return'';const pris=new Set();
  return'<section class="bloc"><h2>Le sac de bonus <small>'+L.length+' sur '+BONUS_MAX+'</small></h2><div class="panneau sac-bonus">'+L.map(k=>{const b=BONUS[k];const arme=S.choix.bonus===k&&!pris.has(k);pris.add(k);
    return'<div class="bonus-l'+(arme?' arme':'')+'"><div class="bonus-corps">'+icoBonus(k)+'<div><b class="bonus-nom">'+esc(b.nom)+'</b><span class="bonus-tag">'+(b.quand==='match'?'pour un match':'effet immédiat')+'</span><p class="effet">'+effetsColores(b.desc)+'</p></div></div><button class="btn'+(arme?' or':'')+'" data-act="bonus" data-v="'+k+'" aria-pressed="'+arme+'">'+(b.quand==='match'?(arme?'Prévu pour ce match ✓':'Le jouer au prochain match'):'L\'utiliser maintenant')+'</button></div>'}).join('')
    +'<p class="note" style="margin:6px 0 0">Un bonus de match ne sert qu\'une fois, au prochain match de championnat (pas en coupe), qu\'il marche ou non. Un seul à la fois.</p></div></section>'}
/* LABO : rivalités et comptes à régler avant le match */
function blocRancunes(moi,adv){if(!ouvert('coups'))return'';const L=comptesARegler(S,moi,adv);if(!L.length)return'';const niv=rivNiv(S,moi.id,adv.id);
  return'<section class="bloc"><div class="panneau rancunes'+(niv?' riv'+niv:'')+'"><b>'+(niv?esc(RIV.noms[niv])+' !':'Des comptes à régler')+'</b><ul class="raisons">'+L.map(x=>'<li class="'+x.k+'">'+esc(x.t)+'</li>').join('')+'</ul></div></section>'}
/* LABO (13/12) : la phrase du kiné. Il regarde les titulaires qui risquent le plus gros sur un coup (forme basse, elfe, trait « En verre »).
   Sans kiné, personne ne prévient ; un kiné expert voit aussi la robustesse cachée. */
function motDuKine(T){if(!T.staff||!T.staff.prep||S.phase!=='saison')return'';const exp=niv(T,'prep')>=2;
  const L=onzeDe(T).tit.filter(p=>!p.temp).map(p=>{let r=1,why=[];if(p.forme<30){r*=1.9;why.push('à '+p.forme+' de forme')}else if(p.forme<50){r*=1.4;why.push('à '+p.forme+' de forme')}
    if(p.race==='elfe'){r*=1.3;why.push('elfe, donc fragile')}if(p.trait==='verre'){r*=1.5;why.push('« en verre »')}if(exp&&typeof robMult==='function'){const m=robMult(p);if(m>1.15){r*=m;why.push('pas bien solide')}}return{p,r,why}}).filter(x=>x.r>=1.6).sort((a,b)=>b.r-a.r).slice(0,2);
  if(!L.length)return'';return'« '+L.map(x=>'<b>'+esc(x.p.nom)+'</b> ('+x.why.join(', ')+')').join(' et ')+(L.length>1?' sont':' est')+' à surveiller ce soir : un coup mal placé et c\'est l\'infirmerie. »'+(L.some(x=>x.p.forme<50)?' Un tour au repos, ou un garde du corps, limiterait les dégâts.':' Un garde du corps limiterait les dégâts.')}
let pacteSel=[];
function blocPacte(T){const J=T.joueurs.filter(p=>!p.leg&&!p.temp&&!p.pret&&!p.mercenaire&&!p.mort&&p.pv!=='avatar');pacteSel=pacteSel.filter(id=>J.some(p=>p.id===id));const n=pacteSel.length;
  /* 14/12 (idée de Juju) : le club ne sait pas ce qu'il recevra en échange. Il sait seulement ce qu'il donne. */
  return'<p class="pas-ligne"><b>'+esc(AVATAR_NOM)+'</b> sort d\'un nuage de soufre : « Donne-moi des âmes, je te donnerai la victoire. Plus tu m\'en donnes, plus je te donne. »</p>'
    +'<p class="note">Choisissez de 1 à 3 âmes (jamais une légende). Les joueurs sacrifiés quittent le club pour toujours. Ce que le Chaos vous enverra en échange, lui seul le sait.</p>'
    +'<div class="bl-c">'+J.map(p=>{const on=pacteSel.includes(p.id);return'<button class="puce-btn'+(on?' on':'')+'" data-act="pacteJ" data-id="'+p.id+'" aria-pressed="'+on+'">'+esc(p.nom)+' <small>'+POSTES[p.poste].court+' '+notePoste(p)+'</small></button>'}).join('')+'</div>'
    +'<div class="pas-actions" style="margin-top:10px"><button class="discret or" data-act="pacteSigner"'+(n?'':' disabled')+'>Signer le pacte'+(n?' ('+pl(n,'âme')+')':'')+'</button> <button class="discret" data-act="pacteRefus">Refuser</button></div>'}
function alertesVestiaire(){const moi=moiT();let h='';
  h+=vestiaireHTML();
  /* LABO (14/12) : le pacte du Chaos (happening du commissaire) */
  if(S.pacteChaos&&S.pacteChaos.propose&&!S.pacteChaos.fait)h+=pas('pacte','eclair','Un pacte avec le Chaos',true,blocPacte(moi));
  /* LABO (13/12) : mission de rachat, « Rien à perdre », et le mot du kiné */
  {const g=S,M=g.mission;if(M&&S.phase==='saison'&&M.jour===(S.jour||0))h+=pas('mission','drapeau','Mission de rachat',false,'<p class="pas-ligne"><b>Votre mission : '+esc(M.txt)+'.</b> Réussie, elle rapporte '+M.po+' po et fait parler toute la taverne.</p>')}
  {const pm=S.phase==='saison'&&prochainMatch(S,moi);if(pm&&rienAPerdre(S,moi,pm.adv))h+=pas('rien','eclair','Rien à perdre',false,'<p class="pas-ligne"><b>Rien à perdre !</b> Derniers face à un club du podium : votre équipe joue libérée, +5 % en attaque ce soir.</p>')}
  {const k=motDuKine(moi);if(k)h+=pas('kine:'+k.replace(/<[^>]+>/g,'').slice(0,30),'casque','Le kiné prévient',false,'<p class="pas-ligne">'+k+'</p>')}
  if(S.evt)h+=pas('evt','eclair','Rebondissement',true,'<section class="bloc"><h2>Rebondissement</h2>'+evtPanneau()+'</section>');
  if(moi.or<0||moi.joueurs.length<6){const cs=[];
    if(moi.joueurs.length<7)cs.push('Signez un <b>jeune du pays</b> au marché : gratuit, 1 po par match, et il progresse vite.');
    if(pretPossible(S,moi))cs.push('La <b>ligue</b> (onglet Club) avance '+PRET.montant+' po sans intérêts, remboursés '+PRET.parVictoire+' po après chaque victoire seulement.');
    if(coutStaff(moi)>=8)cs.push('Votre encadrement coûte '+coutStaff(moi)+' po par match : un membre moins cher, ou aucun, soulagera la caisse.');
    const cher=moi.joueurs.slice().sort((a,b)=>b.sal-a.sal)[0];if(cher&&cher.sal>=6&&moi.joueurs.length>NB_TIT)cs.push('<b>'+esc(cher.nom)+'</b> coûte '+cher.sal+' po par match : le renvoyer rapporte '+Math.round(valeur(cher)*.4)+' po.');
    cs.push('Jouez « Prudent » : moins de blessés et de cartons chez vous.');
    h+='<section class="bloc"><div class="alerte-bloc"><b>Plan de survie</b><ul style="margin:6px 0 0;padding-left:18px">'+cs.map(c=>'<li>'+c+'</li>').join('')+'</ul></div></section>'}
  if(moi.or<0)h+='<section class="bloc"><div class="alerte-bloc"><b>Les '+glo('Huissiers','huissiers')+' sont à la porte.</b> Caisse dans le rouge : plus de recrutement, d\'embauche ni de pot-de-vin (les jeunes du pays restent possibles). Sous '+DETTE_MAX+' po, ils vendent un joueur d\'office.</div></section>';
  {/* LABO : la trajectoire de la caisse, avant qu'il ne soit trop tard (sans compter primes de victoire et buts) */
    const sol=previsionParMatch(S).solde;
    if(sol<0){const n=k=>Math.max(1,Math.ceil((moi.or-k)/-sol));
      if(moi.or>=0&&moi.or+3*sol<0)h+='<section class="bloc"><div class="alerte-bloc"><b>La caisse fond.</b> Au rythme actuel ('+sol+' po par match, hors primes de victoire), elle passe dans le rouge dans '+pl(n(-1),'match')+'.</div></section>';
      else if(moi.or<0&&moi.or>=DETTE_MAX&&moi.or+3*sol<DETTE_MAX)h+='<section class="bloc"><div class="alerte-bloc"><b>Vente forcée en vue.</b> Au rythme actuel ('+sol+' po par match, hors primes de victoire), les huissiers vendront un joueur dans '+pl(n(DETTE_MAX-1),'match')+'.</div></section>'}}
  return h}
/* ---------- Feuille de match : ce qu'il reste à faire avant le coup d'envoi ---------- */

/* ================= LABO (13/12, lot 4) : la taverne (paris, pronostics), le face-à-face, les pactes ================= */
let taverne={m:null,choix:null,mise:2,pronos:{}};
function blocTaverne(){if(S.phase!=='saison'||amicalAVenir(S))return'';const moi=moiT(),jour=S.jour||0,M=(S.calendrier[jour]||[]).map((x,m)=>({x,m})).filter(o=>o.x[0]!==moi.id&&o.x[1]!==moi.id);if(!M.length)return'';
  const P=S.pari&&S.pari.jour===jour?S.pari:null,pr=(S.pronos&&S.pronos.jour===jour?S.pronos.L:null)||taverne.pronos;const nomC=id=>esc(S.teams[id].court);
  let h='<section class="bloc"><details class="panneau taverne"'+(P||Object.keys(pr).length?' open':'')+'><summary><b>🍺 La taverne</b> <small>'+pl(M.length,'autre match','autres matchs')+' à pronostiquer, un pari possible</small></summary>';
  h+='<p class="note">Pronostics gratuits (trophée du devin) et un pari par journée, '+PARI_MAX+' po au plus '+qm('Chaque bon pronostic compte pour le trophée du devin. Le pari se fait chez le bookmaker gobelin.')+'</p><div class="tv-l">';
  M.forEach(({x,m})=>{const c=cotesMatch(S,jour,m);h+='<div class="tv-m"><div class="tv-n">'+nomC(x[0])+' – '+nomC(x[1])+'</div><div class="seg tv-c">'+['1','N','2'].map(k=>'<button data-act="tvProno" data-id="'+m+'" data-v="'+k+'" aria-pressed="'+(pr[m]===k)+'">'+(k==='1'?nomC(x[0]):k==='N'?'Nul':nomC(x[1]))+'<small>'+String(c[k]).replace('.',',')+'</small></button>').join('')+'</div></div>'});
  h+='</div>';
  if(P){const x=S.calendrier[jour][P.m];h+='<p class="tv-pari"><b>Votre pari :</b> '+P.mise+' po sur '+(P.choix==='N'?'le match nul':nomC(x[P.choix==='1'?0:1]))+' dans '+nomC(x[0])+' – '+nomC(x[1])+', à '+String(P.cote).replace('.',',')+'. Gain possible : '+Math.round(P.mise*P.cote)+' po. <button class="lien" data-act="tvAnnuler">Annuler</button></p>'}
  else if(taverne.m!=null&&taverne.choix){const x=S.calendrier[jour][taverne.m],c=cotesMatch(S,jour,taverne.m)[taverne.choix];
    h+='<div class="tv-pari"><b>Parier sur '+(taverne.choix==='N'?'le nul':nomC(x[taverne.choix==='1'?0:1]))+'</b> (cote '+String(c).replace('.',',')+') : <span class="seg">'+[1,2,3,4,5].map(n=>'<button data-act="tvMise" data-v="'+n+'" aria-pressed="'+(taverne.mise===n)+'">'+n+' po</button>').join('')+'</span> <button class="discret or" data-act="tvParier">Parier '+taverne.mise+' po (gain '+Math.round(taverne.mise*c)+' po)</button></div>'}
  else h+='<p class="note">Pour parier, touchez d\'abord un résultat ci-dessus.</p>';
  if(S.devin&&S.devin.saison===S.saison)h+='<p class="note">Vos pronostics cette saison : '+S.devin.pts+' justes sur '+S.devin.n+'.</p>';
  return h+'</details></section>'}
function blocFaceAFace(){if(S.phase!=='saison'||amicalAVenir(S))return'';const moi=moiT(),pm=prochainMatch(S,moi);if(!pm)return'';const mien=declDe(S,moi.id),leur=declDe(S,pm.adv.id);
  let h='<section class="bloc"><div class="panneau faf"><b>Le face-à-face</b> <small>ce que les coachs déclarent avant le match</small>';
  h+=leur?'<p class="faf-d"><b>'+esc(pm.adv.court)+' :</b> « '+esc(leur.t)+' »</p>':'<p class="note">'+esc(pm.adv.court)+' n\'a encore rien déclaré.</p>';
  h+=mien?'<p class="faf-d"><b>Vous :</b> « '+esc(mien.t)+' » <button class="lien" data-act="faf" data-v="'+mien.v+'">Autre phrase</button></p>':'';
  h+='<div class="seg">'+[['chambre','Chambrer'],['respect','Respect'],['mystere','Mystère']].map(([k,l])=>'<button data-act="faf" data-v="'+k+'" aria-pressed="'+(!!mien&&mien.v===k)+'">'+l+'</button>').join('')+'</div><p class="note">La gazette dira après le match qui avait raison.</p>';
  /* le pacte, en ligue, avec un adversaire humain */
  if(S.enLigue&&pm.adv.enLigueHumain){const Pc=(S.pactes||[]).filter(x=>x.saison===S.saison&&!x.fini&&((x.a===moi.id&&x.b===pm.adv.id)||(x.b===moi.id&&x.a===pm.adv.id)))[0];
    h+='<div class="faf-pacte"><b>Pacte</b> : '+(!Pc?'proposez à '+esc(pm.adv.court)+' de jouer propre (ni consigne brutale ni cible). Le trahir donne l\'effet de surprise (+5 % en attaque), mais toute la ligue le saura. <button class="discret" data-act="pacte" data-v="'+pm.adv.id+'">Proposer le pacte</button>'
      :Pc.ok?'signé avec '+esc(pm.adv.court)+'. Ni consigne brutale ni cible, sinon c\'est la trahison.':Pc.a===moi.id?'proposé, en attente de leur réponse.':esc(pm.adv.court)+' vous propose de jouer propre. <button class="discret or" data-act="pacteRep" data-v="1" data-id="'+pm.adv.id+'">Accepter</button> <button class="discret" data-act="pacteRep" data-v="0" data-id="'+pm.adv.id+'">Refuser</button>')+'</div>'}
  return h+'</div></section>'}
/* l'intersaison : l'action de la saison et le bilan à cocher (en ligue) */
function blocVoteBilan(){if(!S.enLigue||S.phase!=='inter')return'';let h='';const V=S.vote;
  if(V&&V.candidats&&V.candidats.length&&!V.fini)h+='<section class="bloc"><h2>L\'action de la saison <small>votez, le résultat sort à la reprise</small></h2><div class="panneau">'+V.candidats.map(c=>'<button class="menu-btn'+(V.moi===c.id?' on':'')+'" data-act="voter" data-v="'+esc(c.id)+'"><b>'+esc(c.t)+'</b>'+(V.moi===c.id?'<small>votre choix</small>':'')+'</button>').join('')+'</div></section>';
  if(S.trophees&&S.trophees.saison===S.saison&&S.trophees.liste.length)h+='<section class="bloc"><h2>Les trophées de la saison</h2><ul class="depeches">'+S.trophees.liste.map(t=>'<li class="depeche"><div><span class="dp-rub">'+esc(t.nom)+'</span><span>'+esc(t.joueur?t.joueur+' ('+t.club+')':t.club)+' : '+esc(t.txt)+'</span></div></li>').join('')+'</ul></section>';
  const B=bilanSaisie;h+='<section class="bloc"><h2>Le bilan de la saison <small>des cases à cocher, rien à écrire</small></h2><div class="panneau bilan">'+BILAN_QUESTIONS.map(Q=>'<p class="bl-q"><b>'+esc(Q.q)+'</b></p><div class="bl-c">'+Q.choix.map(c=>{const on=Q.multi?(B[Q.id]||[]).includes(c):B[Q.id]===c;return'<button class="puce-btn'+(on?' on':'')+'" data-act="bilanC" data-id="'+Q.id+'" data-v="'+esc(c)+'" aria-pressed="'+on+'">'+esc(c)+'</button>'}).join('')+'</div>').join('')
    +'<button class="gros" data-act="bilanEnvoi" style="margin-top:10px">'+(bilanEnvoye?'Renvoyer mes réponses':'Envoyer mes réponses')+'</button>'+(bilanEnvoye?'<p class="note">Merci, c\'est envoyé. Le commissaire voit le résumé de tout le monde.</p>':'')+'</div></section>';
  return h}
let bilanSaisie={},bilanEnvoye=false;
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
function completerEquipe(T){const a=aCompleter(T);if(!a||!a.L.length)return[];a.L.forEach(p=>{p.titulaire=true;delete p.auBanc});return a.L}
/* LABO 10/10 (t5) : faire tourner. Chaque titulaire épuisé (forme < 50) laisse sa place au remplaçant valide le plus frais (même poste d'abord),
   s'il a au moins 25 points de forme de plus (et 55 au moins). Utilisé par l'alerte « épuisés » (un geste) et par « Régler comme le coach ».
   Ne touche ni à la caisse ni à l'effectif : en ligue, la composition part au serveur comme toute composition. */
function fraisPour(T,p,pris){const banc=T.joueurs.filter(q=>dispo(q)&&!q.temp&&!q.titulaire&&!pris.has(q)&&q.forme>=Math.max(55,p.forme+25));
  return banc.filter(q=>q.poste===p.poste).sort((a,b)=>puissance(b)-puissance(a))[0]||null}
function epuisesRemplacables(T){/* Labo 10/10 (t5, agent moteur) : une seule règle, celle du moteur (planRotation) : l'alerte, « Faire tourner », « Régler comme le coach » et le coach automatique disent la même chose */if(typeof planRotation==='function')return planRotation(T,onzeDe(T).tit).sw.map(x=>[x.sort,x.entre]);const pris=new Set();return T.joueurs.filter(p=>p.titulaire&&dispo(p)&&!p.temp&&p.forme<50).sort((a,b)=>a.forme-b.forme).map(p=>{const q=fraisPour(T,p,pris);if(q)pris.add(q);return q?[p,q]:null}).filter(Boolean)}
function faireTourner(T){const L=epuisesRemplacables(T);L.forEach(([p,q])=>{p.titulaire=false;q.titulaire=true;delete q.auBanc});return L}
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
  const pc=prochainTourCoupe(S);if(pc&&pc.maintenant&&pc.enCourse)it('conseil','Match de <b>coupe</b> juste après : '+(S.choix.coupeRot?'vos remplaçants le démarreront.':'vos titulaires enchaîneront deux matchs.'),'');
  const riv=etatsDe(moi,tit).filter(e=>e.rival);
  riv.forEach(e=>it('conseil','Rivalité sur le terrain : <b>'+e.nom+'</b> ('+e.effet.split(':')[0]+').',bEq));
  const c=clePronostic();
  if(leviersCache.cle===c&&leviersCache.r){const top=leviersCache.r.leviers[0];
    if(top&&top.dv>=.03&&top.app)it('idee',phraseLevier(top),'<button class="discret or" data-act="levier" data-v="0">Appliquer</button>');
    else it('ok','Vos ordres sont déjà les meilleurs.')}
  else{it('calc','Le stratège cherche votre meilleur réglage…');if(!leviersCache.calcul){leviersCache.calcul=true;setTimeout(()=>{if(clePronostic()!==c){leviersCache.calcul=false;return}leviersCache={cle:c,r:leviersPronostic(S,S.choix,150),calcul:false};if(vue==='vestiaire'&&sous.vestiaire==='match')rendre()},400)}}
  if(!S.sponsor&&S.saison>=1&&S.offresSponsor&&S.offresSponsor.length)it('conseil','Aucun sponsor : il paie à chaque match, sans rien coûter.','<button class="discret" data-act="vue-club" data-v="'+('caisse')+'">Choisir</button>');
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
function defiHonneur(){if(!S||S.enLigue||S.multi||S.phase!=='saison'||S.fini||amicalAVenir(S)||(S.saison===1&&(S.jour||0)<2))return null;const moi=moiT(),pm=prochainMatch(S,moi);if(!pm||!pm.adv||estH(pm.adv))return null;
  const adv=pm.adv,j=S.jour||0,ennemi=S.nemesis===adv.id,riv=typeof rivNiv==='function'?rivNiv(S,moi.id,adv.id):0;if(!ennemi&&riv<1)return null;
  if(!S.defiH||S.defiH.j!==j||S.defiH.s!==S.saison||S.defiH.adv!==adv.id)S.defiH={s:S.saison,j,adv:adv.id,enjeu:(j+adv.id)%2?'eloge':'bonnet',etat:'propose',ennemi};
  return S.defiH}
function blocDefiHonneur(adv){const d=defiHonneur();if(!d)return'';const E=ENJEUX_H[d.enjeu];
  const tete='<b>'+esc(adv.court)+'</b>'+(d.ennemi?', votre ennemi juré,':'')+' vous lance un défi d\'honneur. Enjeu : '+E.ico+' '+E.t+'.';
  if(d.etat==='propose')return'<p>'+tete+'</p><p class="note" style="margin:4px 0">Pas d\'argent, pas d\'effet sur le match : seulement l\'honneur, et la gazette.</p><div class="ligne-boutons"><button class="discret or" data-act="defiH" data-v="releve">Relever le défi</button><button class="discret" data-act="defiH" data-v="decline">Décliner</button></div>';
  return'<p>'+tete+'</p><p class="note" style="margin:4px 0">'+(d.etat==='releve'?'<b>Défi relevé.</b> Le Vieux Gaspard a déjà sorti son crayon.':'<b>Défi décliné.</b> On en parlera à la taverne, et pas en bien.')+'</p>'}
/* après le match : le défi est tranché, la gazette le publie (rubrique « La tribune des coachs ») */
function trancherDefiH(g){const d=S.defiH;if(!d||!g||d.s!==(g.saison||S.saison)||d.j!==(S.jour||0)-1||d.etat==='propose'||d.fait)return;d.fait=true;const A=S.teams[d.adv];if(!A)return;const moi=moiT(),v=g.victoire;let t;
  if(d.etat==='decline')t=moi.court+' a décliné le défi d\'honneur de '+A.court+'. '+['Le Vieux Gaspard parle de « prudence de gallinacé ».','À la buvette, on a imité la poule pendant tout le match.','Les supporters adverses ont chanté « Cot cot » jusqu\'au coup de sifflet.'][(S.jour||0)%3];
  else if(!v)t='Défi d\'honneur entre '+moi.court+' et '+A.court+' : match nul, chacun garde sa tête et sa plume. Personne n\'est content.';
  else{const W=v>0?moi:A,L=v>0?A:moi;
    if(d.enjeu==='bonnet'){S.bonnet={club:L.id,s:S.saison,j:S.jour||0};t='Défi d\'honneur : '+W.court+' l\'emporte. '+L.court+' porte le bonnet d\'âne 🫏 jusqu\'au prochain match'+(v>0?', et le porte mal.':'. Le Vieux Gaspard a fait une photo.')}
    else t='Défi d\'honneur : '+W.court+' l\'emporte. '+(v>0?'Éloge public de '+A.court+', arraché à la plume : « '+['Vous êtes les meilleurs. Cette fois. Peut-être.','Bravo. Voilà, c\'est dit, on n\'en parle plus.','Respect. Et rendez-nous notre fierté au match retour.'][(S.jour||0)%3]+' »':'Votre éloge public de '+A.court+' paraît au courrier : « '+['Vous êtes les meilleurs. Cette fois. Peut-être.','Bravo. Voilà, c\'est dit, on n\'en parle plus.','Respect. Et rendez-nous notre fierté au match retour.'][(S.jour||0)%3]+' »')}
  if(typeof corrigerClubs==='function')t=corrigerClubs(S,t);g.rubriques=g.rubriques||{};(g.rubriques.tribune=g.rubriques.tribune||[]).push(t);
  if(g.bref){g.carnet=g.carnet||[];g.carnet.push({t,k:'defi'})}}
const bonnetHTML=T=>S&&S.bonnet&&S.bonnet.club===T.id&&S.bonnet.s===S.saison&&(S.jour||0)<=S.bonnet.j?' <span class="bonnet"'+aide('Bonnet d\'âne : '+T.court+' a perdu un défi d\'honneur. Il le porte jusqu\'au prochain match.')+'>🫏</span>':'';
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
const BTN_MISSION={kine:'<button class="discret or" data-act="vue-club" data-v="staff">Encadrement</button>',sponsor:'<button class="discret or" data-act="vue-club" data-v="staff">Sponsors</button>',contre:'<button class="discret" data-act="guide" data-v="plans">Qui bat qui ?</button>'};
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
    else{titre='Tout est prêt';texte=S.enLigue?'Le match se jouera à l\'heure prévue, avec ces réglages.':'Il ne reste qu\'à jouer la journée '+(S.jour+1)+', tout en bas.'}}
  return'<section class="bloc m-auj"><div class="auj '+k+'"><span class="auj-k">Aujourd\'hui</span><b>'+titre+'</b>'+(coachFait?'<p class="auj-coach">✓ Réglé par le coach. '+esc(coachFait)+'</p>':'')+(texte?'<p>'+texte+'</p>':'')+(btn?'<div class="auj-b">'+btn+'</div>':'')
    +ligneDefi()+'<div class="auj-pied">'+((nC?'<button class="lien m-pret-t" data-act="voirFeuille">'+pl(nC,'conseil')+' du coach</button>':'<span></span>'))+'<button class="discret or coach" data-act="coach" data-v="vite">Régler comme le coach</button></div></div></section>'} /* LABO (15/12) : « n points à régler » n'apparaît plus qu'une fois, en bas, près du bouton */
/* LABO (15/12) : « qui le marque ? » : un de vos titulaires colle le joueur adverse */
function blocMarqueur(moi,c){const T=onzeDe(moi).tit.filter(p=>!p.temp),auto=marqueurDe(T,null),q=p=>Math.round(qualiteMarqueur(p)*((MARQ_ROLE[p.poste]||{}).q||1)*100);
  return'<label style="display:block;margin-top:6px">Marqué par <select data-act="marqueur" aria-label="Votre joueur qui le marque"><option value="">Le coach choisit'+(auto?' ('+esc(auto.nom.split(' ')[0])+')':'')+'</option>'
    +T.slice().sort((a,b)=>q(b)-q(a)).map(p=>'<option value="'+p.id+'"'+(c.marqueur===p.id?' selected':'')+'>'+esc(p.nom)+' · '+p.poste.toLowerCase()+' · marquage '+(q(p)>=110?'excellent':q(p)>=95?'bon':q(p)>=80?'moyen':'faible')+'</option>').join('')+'</select></label>'+'<p class="note" style="margin:4px 0 0">Un cogneur cogne la star qu\'il marque (il peut la blesser, et prend plus de cartons). Un pilier la colle (le marquage le plus fort) et charge moins. Les autres la gênent un peu.</p>'}
/* 18/12 (ergonomie, étape 3) : les « nouvelles » du match (pastilles), fabriquées une fois pour l'écran et pour la boîte aux lettres */
function nouvellesDuMatch(moi,adv,garderAlertes){PASTILLES=[];try{const a=alertesVestiaire();if(garderAlertes)garderAlertes(a);if(adv){pas('rancune','rancune','Comptes à régler',false,blocRancunes(moi,adv));pas('defiH','epees','Défi d\'honneur',!!(S.defiH&&S.defiH.etat==='propose'&&defiHonneur()),blocDefiHonneur(adv));if(typeof blocRevanche==='function')pas('revanche','rancune','Match de revanche',false,blocRevanche(moi,adv));{pas('coupe','epees','Match de coupe juste après',true,encartCoupe());pas('taverne','chope','La taverne',false,blocTaverne().replace('<details class="panneau taverne"','<details open class="panneau taverne"'))} /* LABO (15/12) : coupe et taverne rangées dans les nouvelles */}}finally{}const P=PASTILLES;PASTILLES=null;return P}
function ongletMatch(){coachDefaut();astuceBas='';try{const gc=((tuto>=0?(tutoListe()[tuto]||{}):(guideActif()||{})).cible)||'';if(gc!==mUI.gc){mUI.gc=gc;if(/m-roue/.test(gc)){mUI.etape='plan';mUI.plan=true}else if(/m-cons/.test(gc)){mUI.etape='cons';mUI.plan=false}}}catch(e){} /* 21/12 : le guide ouvre l'étape qu'il montre UNE fois (avant : à chaque rendu, impossible d'en ouvrir une autre) */ /* le guide et la visite ouvrent l'étape qu'ils montrent */const moi=moiT();const debut=!S.enLigue&&!S.multi&&S.saison===1&&!(S.jour||0); /* LABO 10/10 (t2) : au tout premier match, l'onglet ne montre que l'essentiel (le reste arrive après) */let h=(blocNouveau()||blocNotion())+blocMission()+(S.saison===1&&!(S.jour||0)&&!S.decouverte?blocPhilo():'')+blocOffresClub()+'';const{adv,dom}=prochainMatch(S);const rang=rangDe(S,adv.id);
  const c=S.choix;const potOk=moi.or>=coutPot(moi,S)&&!huissiers(S);const r=S.rapport;const cible=onzeDe(adv).tit;
  /* LABO : onglet Match compact. Les nouvelles, rebondissements et décisions deviennent des pastilles ; une seule s'affiche à la fois. */
  let alertes='';const P0=nouvellesDuMatch(moi,adv,x=>{alertes=x});const P=debut?[]:P0; /* 18/12 (ergonomie, étape 3) : les nouvelles vont dans la boîte aux lettres */
  h+=alertes+proposerModeSimple();
  if(amicalAVenir(S))h+='<section class="bloc"><div class="panneau lg-bandeau"><b>Match amical : il ne compte pas.</b> Ni points, ni blessures, ni argent, ni fatigue. Profitez-en pour tester votre équipe et vos réglages.</div></section>';
  /* l'affiche en une ligne, et le sac de bonus */
  const sac=(S.bonus||[]).length&&ouvert('coups');
  const avantTete=h.length; /* LABO (15/12) : l'affiche passe sous la consigne, pour garder le plan à l'écran */
  h+='<section class="bloc m-tete"><div class="m-affiche"><button class="m-aff" data-act="mAff" aria-expanded="'+!!mUI.aff+'">'+blason(dom?moi:adv,30)+'<span class="m-aff-t"><b>'+esc(adv.court)+'</b>'+flamme(adv)+' <small>'+rang+(rang===1?'er':'e')+'</small><small class="m-aff-s">'+(amicalAVenir(S)?'match amical · ':'')+(typeof revancheEntre==='function'&&!amicalAVenir(S)&&revancheEntre(S,moi.id,adv.id)?'<span class="m-aff-rev">⚔ revanche</span> · ':'')+(dom?'à domicile (+5 %)':'à l\'extérieur')+(r&&r.tacPrediction&&!r.inconnue?' · rapport du stratège':'')+'</small></span>'+blason(dom?adv:moi,30)+'<span class="m-chev">'+(mUI.aff?'▴':'▾')+'</span></button>'
    +(sac?'<button class="m-sac'+(mUI.sac?' on':'')+'" data-act="mSac" aria-label="Sac de bonus ('+S.bonus.length+')" aria-expanded="'+!!mUI.sac+'"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7c0-3 8-3 8 0"/><path d="M6 8h12l1 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M10 12h4"/></svg><b>'+S.bonus.length+'</b></button>':'')+'</div>'
    +(mUI.aff?'<div class="panneau m-aff-det">'+'<p><b>'+adv.nom+'</b>, '+rang+(rang===1?'er':'e')+' de la '+divDe(S).nom+'. '+adv.rep+(adv.cador&&!S.multi&&!S.enLigue?' <b>Un cador de la division</b> : mieux entouré, il se renforce chaque été et joue plus malin.':'')+' <button class="lien" data-act="club" data-id="'+adv.id+'">Observer</button></p>'+(()=>{const D=adv.joueurs.filter(p=>dangerDe(p.id)).sort((x,y)=>dangerDe(y.id)-dangerDe(x.id));return D.length?'<p class="note" style="margin:4px 0 0">Dans votre viseur : '+D.map(p=>'<button class="lien" data-act="danger" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+cranes(p.id)+(dispo(p)?'':' <small>(absent)</small>')).join(', ')+'</p>':''})()
    +(r?'<details class="rap-det"><summary>Le rapport de votre stratège'+(r.tacPrediction&&!r.inconnue?' <small>ils devraient jouer '+esc(nomTacPour(moi,r.tacPrediction).toLowerCase())+'</small>':'')+'</summary>'+rapportHTML(adv)+'</details>':'<p class="note" style="margin:6px 0 0">Sans stratège, leur plan reste flou : l\'éclaireur ne donne que des tendances. <button class="lien" data-act="vue-club" data-v="staff">En embaucher un</button></p>')+'</div>':'')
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
  h=h.slice(0,avantTete)+(modeSimple()?teteH:'<div class="m-papier"><p class="m-pap-k"><span>Prochain match · '+(amicalAVenir(S)?'amical':dom?'à domicile':'à l\'extérieur')+'</span><span>'+esc(divDe(S).court||'')+'</span></p>'+teteH+'</div>');
  const num=n=>'<i class="m-num">'+n+'</i>';
  const consS=n=>'<section class="bloc m-cons"><span class="t">'+num(n)+'Consigne</span><div class="seg">'+['prudent','normal','brutal'].map(k=>'<button data-act="consigne" data-v="'+k+'" aria-pressed="'+(c.consigne===k)+'">'+k.charAt(0).toUpperCase()+k.slice(1)+'</button>').join('')+'</div><p class="effet">'+(CONS_COURT[c.consigne]||'')+' '+qm(CONSIGNES[c.consigne].replace(/<[^>]+>/g,''))+ligneConseilConsigne(c)+'</p>'+blocPrimeMatch(moi,c)+'</section>'; /* 18/12 (ergonomie) : une phrase, le reste derrière « ? » */
  if(!((!modeSimple())))h+=consS(1);
  {const B=notionsCachees().sort((a,b)=>a.j-b.j)[0];if(B&&!modeSimple()&&!debut)h+='<p class="note prochain-palier" style="margin:0 14px 10px"><b>Bientôt :</b> '+minus1(B.titre)+', après la '+B.j+'e journée. <button class="lien petit" data-act="toutAfficher">Tout afficher</button></p>'}
  const fin=()=>''; /* LABO : coupe et taverne sont dans les nouvelles */
  if(modeSimple())return h+blocModeSimple(c,r)+(blocChances()?'<section class="bloc m-ch">'+blocChances()+'</section>':'')+fin();
  /* les ordres, en étiquettes */
  const nbO=Object.keys(ordresValides(S)).length,mt=c.mt||{},nbMt=['devant','egal','mene'].filter(k=>mt[k]).length,oj=blocOrdresJoueurs(moi,cible,adv);
  const mq=c.marque?marqueurDe(onzeDe(moi).tit,c.marqueur):null;const E=[['marque','cible','Marquage',c.marque?esc((adv.joueurs.find(p=>p.id===c.marque)||{nom:'?'}).nom.split(' ')[0])+(mq?' <small>par '+esc(mq.nom.split(' ')[0])+'</small>':''):'personne']];
  if(ouvert('coups'))E.push(['arbitre','loi','Arbitre',c.pot?'payé':'honnête']);
  if(oj)E.push(['joueurs','epees','Ordres',nbO?String(nbO):'aucun']);
  /* 18/12 (ergonomie) : la mi-temps n'est plus ici : elle se règle sur le plateau des disques (plan de jeu) */
  if(!E.some(e=>e[0]===mUI.ord))mUI.ord=null;
  const panneauO={marque:()=>'<div><span class="t">Marquage individuel</span><select data-act="marque" aria-label="Joueur adverse à marquer"><option value="">Personne</option>'+adv.joueurs.filter(p=>dispo(p)&&!p.temp).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id)||puissance(b)-puissance(a)).map(p=>'<option value="'+p.id+'"'+(c.marque===p.id?' selected':'')+'>'+(dangerDe(p.id)?CRANE.repeat(dangerDe(p.id))+' ':'')+esc(p.nom)+' · '+p.poste.toLowerCase()+' · '+pl(p.sb,'but')+(r&&r.menace===p.id?' ★':'')+'</option>').join('')+'</select>'+(c.marque?blocMarqueur(moi,c):'')+'<p class="effet">'+(c.marque?'Un marqueur rapide et costaud gêne plus son homme, mais n\'attaque presque plus.':c.marque?'Le joueur marqué perd environ '+Math.round((1-kk(moi,'strat','marquage'))*100)+' % d\'efficacité ; votre attaque perd 3 %.':'Collez un adversaire : il perd en efficacité, vous un peu en attaque.')+'</p></div>',arbitre:()=>'<div><span class="t">Arbitre</span><div class="seg"><button data-act="pot" data-v="0" aria-pressed="'+(!c.pot)+'">Honnête</button><button data-act="pot" data-v="1" aria-pressed="'+(!!c.pot)+'" '+(potOk?'':'disabled')+'>Payé ('+coutPot(moi,S)+' po)</button></div><p class="effet">'+(potsSaison(S,moi)?'L\'arbitre a pris goût à vos pièces : '+coutPot(moi,S)+' po cette fois. ':'')+(c.pot?"Il gardera ses cartons en poche et accordera peut-être une pénalité pour vous. Petit risque de scandale.":potOk?'Vos fautes seront jugées normalement.':huissiers(S)?'Les huissiers surveillent votre caisse : pas de pot-de-vin.':'Caisse trop maigre pour corrompre qui que ce soit.')+'</p></div>',joueurs:()=>oj.replace(/^<section class="bloc"><details[^>]*><summary>[\s\S]*?<\/summary>/,'').replace(/<\/details><\/section>$/,''),mt:()=>blocMiTemps(c)};
  /* 18/12 (ergonomie, étape 2) : l'écran du match en 4 étapes repliables (maquette A_match) : ① plan, ② composition, ③ ordres, ④ consigne.
     Chaque étape fermée tient en une ligne (rond : numéro = rien d'urgent, ✓ = réglé, ! = à régler) + une ligne de résumé ; une seule ouverte à la fois ;
     les alertes vont à leur étape (titulaires manquants → ②). */
  const nAct=(c.marque?1:0)+(c.pot?1:0)+nbO;
  const etapes=[];
  {/* ① plan */const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
    const lu=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,pmx=prochainMatch(S,moi),prono=pmx?pronoEux(pmx.adv):null,pred=prono||lu,ec=etatContre(cur,pred);
    const nomE=x=>esc(connaitTac(moi,x)?nomCourt(x):'plan');
    const face=pred?(ec==='v'?'<span class="fp-v">Vous contrez leur '+nomE(pred)+' (+'+pctFace(cur,pred)+' %)</span>':ec==='r'?'<span class="fp-r">Leur '+nomE(pred)+' vous contre (−'+pctFace(cur,pred)+' %)</span>':'Face à leur '+nomE(pred)+' : ni contre, ni contré'):niv(moi,'strat')<0?'Sans stratège, leur plan reste flou':'Leur plan n\'est pas encore lu';
    const MT=[['mene','si on est mené'],['egal','à égalité'],['devant','si on mène']].filter(x=>mt[x[0]]&&(TACTIQUES[mt[x[0]]]||SCHEMAS[mt[x[0]]]));
    etapes.push({k:'plan',t:'Plan de jeu',v:esc(nomCourt(cur)),e:ec==='r'?'!':ec==='v'?'ok':'',res:face+(MT.length?' · à la pause : '+MT.map(x=>'<b>'+esc(nomCourt(mt[x[0]]))+'</b> '+x[1]).join(', '):''),
      corps:()=>'<p class="m-et-aide"><button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button>'+(ouvert('sig')?' · <button class="lien petit" data-act="carnet">album '+esc(compteAlbum(moi).split(' · ')[0])+'</button>':'')+'</p>'+planDeJeu(moi,c,r)})}
  {/* ② composition : les alertes de l'équipe viennent ici */const F=feuilleDeMatch(true),AL=F.filter(x=>x.startsWith('<li class="alerte')),aj=aCompleter(moi),P6=onzeDe(moi).tit.filter(p=>!p.temp),n6=fmtPlaces(Math.min(NB_TIT,places(P6.filter(p=>p.titulaire))));
    const fat=P6.filter(p=>p.forme<55).length;
    const res=aj?'<span class="fp-r">Il manque '+pl(Math.round(NB_TIT-places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp))),'titulaire')+'.</span> <button class="lien petit" data-act="completer">Compléter comme le coach</button>':AL.length?'<span class="fp-r">'+pl(AL.length,'point à régler','points à régler')+'</span>':fat?pl(fat,'titulaire fatigué','titulaires fatigués'):'Équipe complète et en état de jouer';
    etapes.push({k:'compo',t:'Composition',v:(aj?aj.n:n6)+' / '+NB_TIT,e:aj||AL.length?'!':'ok',res,
      corps:()=>(AL.length?'<ul class="carnet-l m-et-al">'+AL.join('')+'</ul>':'')+miniCompo(moi)})} /* 18/12 (Juju) : la composition de dernière minute, au doigt */
  if(ouvert('ordres')){/* ③ ordres */const det=[];if(c.marque){const x=adv.joueurs.find(p=>p.id===c.marque);if(x)det.push('marquage de '+esc(x.nom.split(' ')[0]))}if(nbO)det.push(pl(nbO,'ordre aux joueurs','ordres aux joueurs'));if(c.pot)det.push('arbitre payé');
    etapes.push({k:'ordres',t:'Ordres',v:nAct?pl(nAct,'actif','actifs'):'aucun',e:nAct?'ok':'',res:det.length?det.join(' · '):'Marquage, cibler, garde du corps'+(ouvert('coups')?', arbitre':''),
      corps:()=>'<div class="m-etiq">'+E.map(e=>'<button class="m-et'+(mUI.ord===e[0]?' on':'')+'" data-act="mOrd" data-v="'+e[0]+'" aria-expanded="'+(mUI.ord===e[0])+'">'+picto(e[1],15)+'<span>'+e[2]+' : <b>'+e[3]+'</b></span></button>').join('')+'</div>'+(mUI.ord?'<div class="m-ord-p">'+panneauO[mUI.ord]()+'</div>':'')})}
  {/* ④ consigne (et la prime) */const cc=(()=>{try{return conseilCoach()}catch(e){return{}}})(),autre=cc&&cc.src&&cc.consigne!==c.consigne;let prime='';try{if(notionVue('prime')&&typeof coutPrime==='function')prime=c.prime?' · prime promise ('+coutPrime(S,moi)+' po)':' · pas de prime'}catch(e){}
    etapes.push({k:'cons',t:'Consigne',v:{prudent:'Prudent',normal:'Normal',brutal:'Brutal'}[c.consigne]||'Normal',e:autre?'':'ok',res:(autre?'<span class="fp-r">'+(cc.src==='strat'?'Le stratège':'L\'éclaireur')+' conseille '+esc(cc.consigne)+'</span>':esc(CONS_COURT[c.consigne]||''))+prime,
      corps:()=>consS(0).replace(/^<section class="bloc m-cons"><span class="t">[\s\S]*?<\/span>/,'<div class="m-cons">').replace(/<\/section>$/,'</div>')})}
  {const ORD_ET=['compo','plan','cons','ordres'];etapes.sort((a,b)=>ORD_ET.indexOf(a.k)-ORD_ET.indexOf(b.k))} /* 21/12 (Juju) : Composition, Plan de jeu, Consigne, Ordres */
  if(mUI.etape&&!etapes.some(e=>e.k===mUI.etape))mUI.etape=null;
  h+='<section class="bloc m-etapes" aria-label="Préparer le match">'+etapes.map((e,i)=>{const o=mUI.etape===e.k,rond=e.e==='!'?'<i class="m-rond al" aria-label="à régler">!</i>':e.e==='ok'?'<i class="m-rond ok" aria-label="réglé">✓</i>':'<i class="m-rond">'+(i+1)+'</i>';
    return'<div class="m-etape'+(o?' ouverte':'')+(e.e==='!'?' alerte':'')+'" data-e="'+e.k+'"><button class="m-et-b" data-act="etape" data-v="'+e.k+'" aria-expanded="'+o+'">'+rond+'<span class="m-et-t">'+e.t+'</span><span class="m-et-v">'+e.v+'</span><span class="m-chev">'+(o?'▴':'▾')+'</span></button>'
      +'<p class="m-et-res">'+e.res+'</p>'+(o?'<div class="m-et-corps">'+e.corps()+'</div>':'')+'</div>'}).join('')+'</section>';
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
function zonesMini(moi){const{tit}=onzeDe(moi),T=tit.filter(p=>!p.temp),dansT=new Set(T.map(p=>p.id)),vrais=moi.joueurs.filter(p=>!p.temp&&!p.mort);
  return{jeu:enTeteCapitaine(T.sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste)),moi), /* 21/12 : le capitaine (ou le vice) en premier */
    banc:vrais.filter(p=>dispo(p)&&!p.titulaire&&!p.reserve&&!dansT.has(p.id)),
    reserve:vrais.filter(p=>dispo(p)&&p.reserve&&!p.titulaire&&!dansT.has(p.id)),
    absents:vrais.filter(p=>!dispo(p))}}
function vignetteMini(p,z,B){const fo=Math.round(p.forme),fc=fo>=65?'b':fo>=55?'m':'f',sel=mcSel&&mcSel.id===p.id;
  return'<button class="mc-v '+cad(p)+(sel?' sel':'')+(z==='jeu'&&!p.titulaire?' auto':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="mcJ" data-id="'+p.id+'" data-z="'+z+'" aria-pressed="'+!!sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', '+notePoste(p)+' au poste, forme '+fo+'">'
    +'<span class="mc-img"><img alt="" src="'+img(p.race,p.tete)+'" draggable="false">'+badgeBras(p,B)+'</span><span class="mc-po p-'+p.poste.toLowerCase()+'">'+POSTES[p.poste].court+'</span><b class="mc-n">'+notePoste(p)+'</b>'+(z==='jeu'&&!p.titulaire?'<em class="mc-auto">auto</em>':'')+'<i class="mc-fo '+fc+'" style="width:'+Math.max(8,fo)+'%"></i></button>'}
function miniCompo(moi){const desc=rangerReserve(moi);if(desc.length&&!compoMsg)compoMsg='Banc complet ('+BANC_MAX+' au plus) : '+desc.map(p=>esc(p.nom.split(' ')[0])).join(', ')+' '+(desc.length>1?'passent':'passe')+' en réserve.';
  const B=brasAffiche(moi),Z=zonesMini(moi),pl6=places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp));
  if(mcSel&&!moi.joueurs.some(p=>p.id===mcSel.id&&dispo(p)))mcSel=null;
  const vides=(z,n)=>n>0?Array.from({length:n},()=>'<button class="mc-vide" data-act="mcVide" data-v="'+z+'" aria-label="Place libre : '+(z==='jeu'?'terrain':z)+'">+</button>').join(''):'';
  /* une rangée vide (banc, réserve) tient en une bande ; sinon une seule place libre au bout, pour rester compact */
  const rang=(z,t,L,max,txt)=>'<div class="mc-z mc-'+z+'" data-z="'+z+'"><p class="mc-zt"><span>'+t+'</span><b>'+txt+'</b></p><div class="mc-r">'+(!L.length&&z!=='jeu'?'<button class="mc-vide large" data-act="mcVide" data-v="'+z+'">'+(z==='reserve'?'Glissez ici un joueur à mettre en réserve':'Glissez ici un joueur à mettre sur le banc')+'</button>':L.map(p=>vignetteMini(p,z,B)).join('')+vides(z,z==='jeu'?max-L.length:Math.min(1,max-L.length)))+'</div></div>';
  const nJ=Math.max(0,Math.round(NB_TIT-places(Z.jeu)));
  let h='<div class="mc'+(mcSel?' mc-pris':'')+'"><p class="mc-aide">'+(mcSel?'<b>'+esc((moi.joueurs.find(p=>p.id===mcSel.id)||{nom:''}).nom.split(' ')[0])+'</b> est pris : touchez le joueur avec qui l\'échanger, ou une place libre.':'Glissez un joueur sur un autre pour les échanger, ou touchez l\'un puis l\'autre.')+'</p>'
    +rang('jeu','Terrain',Z.jeu,Math.max(NB_TIT,Z.jeu.length)-0*nJ,fmtPlaces(Math.min(NB_TIT,places(Z.jeu)))+' / '+NB_TIT)
    +rang('banc','Banc',Z.banc,Math.max(BANC_MAX,Z.banc.length),(Z.banc.length+Z.absents.filter(p=>!p.titulaire&&!p.reserve).length)+' / '+BANC_MAX) /* 19/12 : les absents du banc comptent */
    +(!nvxOuvert('reserve')&&!Z.reserve.length?'':rang('reserve','Réserve',Z.reserve,Math.max(RESERVE_MAX,Z.reserve.length),Z.reserve.length+' / '+RESERVE_MAX));
  if(Z.absents.length)h+='<p class="mc-abs">Absents : '+Z.absents.map(p=>esc(p.nom.split(' ')[0])+' <small>('+(p.blesse>0?'soins '+p.blesse+' j':p.suspendu>0?'suspendu':'absent')+')</small>').join(', ')+'</p>';
  if(compoMsg)h+='<p class="compo-msg">'+compoMsg+'</p>';compoMsg='';
  if(Z.jeu.some(p=>!p.titulaire))h+='<p class="mc-abs">En pointillé, marqué « auto » : entre tout seul au coup d\'envoi pour compléter.</p>';
  return h+'<div class="ligne-boutons mc-b"><button class="discret or" data-act="auto">Compo du coach</button>'+(annulCompo?'<button class="discret" data-act="annulCompo">↶ Annuler</button>':'')+'<button class="discret" data-act="sous" data-v="vestiaire:equipe">Écran Équipe</button></div></div>'}
/* échange (ou déplacement vers une place libre) entre deux cases de la mini composition ; renvoie vrai si la composition a changé */
function mcEchanger(a,b){const moi=moiT(),pa=moi.joueurs.find(x=>x.id===a.id);if(!pa||!dispo(pa))return false;
  const avant=photoCompo();let ok=false;
  const pb=b.id!=null?moi.joueurs.find(x=>x.id===b.id):null;if(b.id!=null&&(!pb||!dispo(pb)))return false;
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
function cibleMini(x,y){const el=document.elementFromPoint(x,y);if(!el||!el.closest)return null;return el.closest('.mc .mc-v[data-id],.mc .mc-vide')}
document.addEventListener('pointerdown',ev=>{const v=ev.target.closest&&ev.target.closest('.mc .mc-v[data-id]');if(!v||ev.button>0)return;mcDrag={id:+v.dataset.id,z:v.dataset.z,el:v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,actif:false}});
document.addEventListener('pointermove',ev=>{const d=mcDrag;if(!d||ev.pointerId!==d.pid)return;const dx=ev.clientX-d.x0,dy=ev.clientY-d.y0;
  if(!d.actif){if(Math.hypot(dx,dy)<8)return;d.actif=true;const r=d.el.getBoundingClientRect();d.r0=r;const g=d.el.cloneNode(true);g.classList.add('mc-fantome');g.style.width=r.width+'px';g.style.height=r.height+'px';
    document.body.appendChild(g);d.g=g;d.el.classList.add('souleve');document.body.classList.add('en-glisse');Son.jouer('prise');vibrer(10)}
  ev.preventDefault();d.g.style.transform='translate('+(ev.clientX-d.r0.width/2)+'px,'+(ev.clientY-d.r0.height/2)+'px) scale(1.15) rotate('+Math.max(-8,Math.min(8,dx/12)).toFixed(1)+'deg)';
  if(ev.clientY<70&&dy<0)window.scrollBy(0,-8);else if(ev.clientY>innerHeight-120&&dy>0)window.scrollBy(0,8);
  const c=cibleMini(ev.clientX,ev.clientY);document.querySelectorAll('.mc .aspire').forEach(e=>e.classList.remove('aspire'));if(c&&c!==d.el){c.classList.add('aspire');if(d.c!==c){d.c=c;vibrer(5)}}else d.c=null},{passive:false});
function finMini(ev){const d=mcDrag;if(!d||ev.pointerId!==d.pid)return;mcDrag=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  const c=ev.type==='pointerup'?cibleMini(ev.clientX,ev.clientY):null;document.querySelectorAll('.mc .aspire').forEach(e=>e.classList.remove('aspire'));
  const fin=()=>{if(d.g)d.g.remove();d.el.classList.remove('souleve')};
  if(c&&c!==d.el){const ok=mcEchanger({id:d.id,z:d.z},c.classList.contains('mc-vide')?{id:null,z:c.dataset.v}:{id:+c.dataset.id,z:c.dataset.z});mcSel=null;
    if(ok){const r=c.getBoundingClientRect();fin();if(S)sauver();rendre();etincelles(r.left+r.width/2,r.top+r.height/2);return}}
  /* lâchée ailleurs (ou échange impossible) : la vignette revient à sa place */
  if(fxCalme()){fin();if(compoMsg){if(S)sauver();rendre()}return}d.g.classList.add('retour');d.g.style.transform='translate('+d.r0.left+'px,'+d.r0.top+'px) scale(1) rotate(0deg)';
  let fini=false;const f2=()=>{if(fini)return;fini=true;fin();if(compoMsg)rendre()};d.g.addEventListener('transitionend',f2);setTimeout(f2,400)}
document.addEventListener('pointerup',finMini);document.addEventListener('pointercancel',finMini);
/* 2. le plan en une ligne : celui de la semaine dernière reste choisi ; la roue s'ouvre sur demande */
function planCompact(moi,c,r,num){const L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  const lu=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,pmx=prochainMatch(S,moi),prono=pmx?pronoEux(pmx.adv):null,pred=prono||lu,ec=etatContre(cur,pred);
  const face=pred?(ec==='v'?'<span class="fp-v">Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : vous les contrez (+'+pctFace(cur,pred)+' %).</span>':ec==='r'?'<span class="fp-r">Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : vous êtes contré (−'+pctFace(cur,pred)+' %).</span>':'Face à leur '+esc(connaitTac(moi,pred)?nomCourt(pred):'plan')+' : ni contre, ni contré.')
    :niv(moi,'strat')<0?'Sans stratège, leur plan reste flou.':'Leur plan n\'est pas encore lu.';
  return'<section class="bloc m-plan m-plan-c"><span class="t">'+num(1)+'Plan de jeu <button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button></span>'
    +'<div class="m-plan-l">'+pointCoul(cur)+'<b>'+esc(nomCourt(cur))+'</b><button class="discret" data-act="mPlan" aria-expanded="'+!!mUI.plan+'">'+(mUI.plan?'Fermer la roue':'Changer de plan')+'</button></div><p class="effet">'+face+'</p>'
    +((mUI.plan||(S.guide&&S.guide.e===0))?planDeJeu(moi,c,r):'')+'</section>'}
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
  return(eux?'<p class="m-eux">'+eux+'</p>':'')+'<div class="plan-table">'+roueMatch(cur,pred,devine)
    +plateauStrat(c,L,cur,r)+'</div>' /* 18/12 (étape 9) : le plateau des disques ; (ergonomie) roue + réceptacles + main de disques dans un seul écran */
    +'<p class="m-roue-p">'+phrase+'</p>' /* 21/12 (Juju) : une seule jauge de maîtrise, sous chaque disque ; l'album passe dans la ligne « qui bat qui ? » */
    +(SCHEMAS[cur]?blocSignature():'')+(S.enLigue?blocPermanentes():'')}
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
function apresDessinMatch(){try{const st=document.querySelector('.main-dq .dq-strip');
  if(st){if(mUI.fam&&mUI.dqX===null){const g=st.querySelector('.dq-fam[data-fam="'+mUI.fam+'"]');if(g)mUI.dqX=g.offsetLeft-st.offsetLeft}if(mUI.dqX!==null)st.scrollLeft=mUI.dqX;st.addEventListener('scroll',()=>{mUI.dqX=st.scrollLeft},{passive:true})}
  if(etapeVisee){const e=document.querySelector('.m-etape[data-e="'+etapeVisee+'"]');etapeVisee=null;if(e){const so=document.querySelector('.vue>.sous');const y=e.getBoundingClientRect().top+scrollY-((so&&so.offsetHeight)||0)-6;window.scrollTo(0,Math.max(0,y))}}}catch(e){}}const pasVus=new Set(),pasConnus=new Set();
/* LABO (13/12) : les pastilles déjà lues le restent d'une visite à l'autre */
try{JSON.parse(localStorage.getItem('wb-pasvus')||'[]').forEach(k=>pasVus.add(k))}catch(e){}
function noterPasVu(k){if(pasVus.has(k))return;pasVus.add(k);try{localStorage.setItem('wb-pasvus',JSON.stringify([...pasVus].slice(-200)))}catch(e){}}
function blocMiTemps(c){const L=tacDispo(),mt=c.mt||{},opt=v=>'<option value="">Ne rien changer</option>'+TACTIQUE_IDS.concat(L.filter(k=>TACTIQUES[k].secret)).map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(TACTIQUES[k].nom)+'</option>').join('');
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
      +(()=>{const bancAdv=(adv?adv.joueurs:[]).filter(q=>dispo(q)&&!q.temp&&!cible.includes(q)).sort((a,b)=>dangerDe(b.id)-dangerDe(a.id));return bancAdv.length?'<optgroup label="Sur leur banc (visé seulement s\'il entre en jeu)">'+bancAdv.map(q=>'<option value="c:'+q.id+'"'+(v==='c:'+q.id?' selected':'')+'>🎯 '+(dangerDe(q.id)?CRANE.repeat(dangerDe(q.id))+' ':'')+esc(q.nom)+' · '+q.poste.toLowerCase()+' · banc</option>').join('')+'</optgroup>':''})()
      +(p.poste==='Cogneur'?'<optgroup label="Protéger un coéquipier">'+protegeables.map(q=>'<option value="g:'+q.id+'"'+(v==='g:'+q.id?' selected':'')+'>🛡 '+esc(q.nom)+' · '+q.poste.toLowerCase()+'</option>').join('')+'</optgroup>':'')+'</select>';
    const eff=!x?'Il cogne au hasard des mêlées.':x.k==='cible'?(assassin?'S\'il tente un assassinat, ce sera sur sa cible. ':'')+'Ses coups visent surtout sa cible (2 fois sur 3), un peu plus fort. Il cogne aussi un peu plus souvent.':'Quand on frappe son protégé, il s\'interpose souvent (environ une fois sur deux, plus s\'il est fort) et encaisse à sa place, en amortissant. En échange, il cogne deux fois moins.';
    return'<div class="ordre-j"><span class="mini-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><div><b>'+esc(p.nom)+'</b><small>'+p.poste.toLowerCase()+(assassin?' · assassin':'')+' · FOR '+p.f+'</small>'+sel+(chasse[p.id]!==undefined?'<p class="effet contrat-ombres"><b>Remplacé par le contrat des Ombres</b> : au coup d\'envoi, il chasse '+(chasse[p.id]?esc(chasse[p.id]):'la victime du contrat')+(x&&x.k==='cible'?' au lieu de sa cible.':'.')+' Seul l\'ordre de protéger reste prioritaire.</p>':'<p class="effet">'+eff+'</p>')+'</div></div>'}).join('');
  const nb=Object.keys(valide).length;
  return'<section class="bloc"><details class="avance ordres-j"'+(nb?' open':'')+'><summary>Ordres aux joueurs <small>'+(nb?pl(nb,'ordre donné','ordres donnés'):'cibler ou protéger')+'</small></summary><p class="note" style="margin:6px 0 8px">Vos cogneurs peuvent <b>cibler</b> un adversaire pour lui faire mal, ou <b>protéger</b> un coéquipier en garde du corps. Vos elfes noirs assassins peuvent choisir leur victime. Les ordres restent valables tant que la cible est là.</p>'+(ombres&&Object.keys(chasse).length?'<p class="note contrat-ombres" style="margin:0 0 8px">Vous jouez <b>les Ombres</b> : vos cogneurs et vos elfes noirs chassent la victime du contrat, quel que soit leur ciblage. Pour viser quelqu\'un d\'autre, passez par un joueur qui n\'est ni cogneur ni elfe noir.</p>':'')+lignes+'</details></section>';
}
function pucesC(p){
  const P=(cl,k,txt)=>'<span class="puce '+cl+'"'+aide(aidePuce(k,p))+'>'+txt+'</span>';let h='';
  if(p.blesse>0)h+=P('alerte','blesse','✚ '+(p.blesse>1?p.blesse+' matchs':'1 match'));
  if(p.conge>0)h+=P('alerte','conge',(p.enStage?'En stage ':'Absent ')+(p.conge>1?p.conge+' matchs':'1 match'));
  if(p.suspendu)h+=P('alerte','susp','Suspendu');
  if(p.sj%3)h+=P('jaune','jaune','🟨 '+p.sj%3);
  if(p.pret)h+='<span class="puce alerte"'+aide('Prêté par '+p.pret.clubNom+' pour un seul match.')+'>Prêté</span>';if(p.veteran)h+=P('trait','veteran','Vétéran');if(p.jeune&&!p.saisons)h+=P('gain','jeune','Recrue');if(p.mercenaire)h+=p.mythe?'<span class="puce or">Mythique</span>':P('alerte','mercenaire','Mercenaire');
  if(p.leg){const L=(legendeDe(p.leg)||legMaison(p));h+='<span class="puce leg"'+aide('Légende du Wood Bowl. Pouvoir « '+pvVu(L.pv,p).nom+' » : '+pvVu(L.pv,p).desc+' Une légende inspire aussi toute son équipe (+2 % en attaque et en défense).')+'>✦ '+pvVu(L.pv,p).nom+'</span>'}
  else if(p.etoiles)h+=P('trait','legende','★'.repeat(p.etoiles));
  if(p.trait!=='aucun')h+=P('trait','trait',TRAITS[p.trait].nom);
  if((p.sp||0)>=25)h+='<span class="puce spe"'+aide(SPECIALITES[p.race].nom+' niveau '+NIV_SPE(p.sp)+' : '+SPECIALITES[p.race].desc)+'>'+SPECIALITES[p.race].nom+'</span>';
  if(p.gain&&p.gain.n)h+=P('gain','gain','+'+p.gain.n+' '+ENTR[p.gain.k].court);if(p.gain&&p.gain.max)h+=P('maxi','max',ENTR[p.gain.max.de].court+' au max');
  return h;
}
/* ================= Avis de décès ================= */
let deuil=null;
const ilElle=(d,M)=>d.sexe==='f'?(M?'Elle':'elle'):(M?'Il':'il');
const accorde=(d,m,f)=>d.sexe==='f'?f:m;
function momentMort(i){if(!i||!i.m)return'pendant le match';const m=i.m;return'à la '+m+'e minute'+(m<=40?' (première mi-temps)':' (seconde mi-temps)')}
/* pourquoi ? on liste ce qui a vraiment pesé, du plus lourd au plus léger */
function causesMort(d){
  const i=d.info||{},L=[];
  if(i.asn)L.push(['Un assassinat','Les elfes noirs envoient parfois une lame dans la mêlée. Ce n\'était pas un accident.']);
  if(i.forme!==undefined&&i.forme<30)L.push(['Épuisé'+accorde(d,'','e'),ilElle(d,1)+' jouait à '+i.forme+' de forme : sous 30, les coups sont presque deux fois plus dangereux. Laissez souffler les joueurs épuisés.']);
  else if(i.forme!==undefined&&i.forme<50)L.push(['Fatigué'+accorde(d,'','e'),ilElle(d,1)+' jouait à '+i.forme+' de forme : sous 50, les coups font 40 % plus de dégâts.']);
  if(i.brutal)L.push(['Un adversaire déchaîné',esc(i.club||'L\'adversaire')+' jouait en consigne « Brutal » : +35 % de dégâts.']);
  if(i.rapport>=1.25)L.push(['Un colosse en face',esc(i.par||'Son bourreau')+' était bien plus fort'+(i.rapport>=1.5?' (près de deux fois sa force)':'')+'. Plus l\'écart de force est grand, plus le coup fait mal.']);
  if(i.boucher)L.push(['Un boucher légendaire',esc(i.par)+' est une légende au pouvoir « Boucher » : ses coups sont bien plus dangereux.']);
  if(i.rob!==undefined&&i.rob<=40)L.push([revele(S,'c')?'Fragile':'Une constitution fragile',revele(S,'c')?'Sa robustesse était faible : les blessures étaient plus fréquentes et plus graves.':'Son profil caché le rendait plus vulnérable aux coups (vous le découvrirez '+quandRevele(S,'c')+').']);
  if(!i.prudent&&!L.length)L.push(['La malchance','Rien de particulier : chaque coup a une petite chance d\'être fatal, même dans un match sans enjeu. C\'est rare, et c\'est le Wood Bowl.']);
  return L;
}
function protections(){
  const moi=moiT(),L=[];
  if(!(moi.staff&&moi.staff.prep))L.push('Embaucher un <b>préparateur-kiné</b> (onglet Club) : il peut sauver un joueur d\'un coup mortel.');
  L.push('Jouer en consigne <b>Prudent</b> contre les équipes brutales : −35 % de dégâts subis.');
  L.push('<b>Reposer</b> les joueurs dont la forme passe sous 50.');
  return L;
}
function vueDeuil(){
  const d=deuil,i=d.info||{},moi=moiT();const C=causesMort(d);
  return'<div class="voile haut deuil-voile"><div class="fiche deuil" role="alertdialog" aria-label="Avis de décès">'
    +'<div class="deuil-t">Avis de décès</div>'
    +'<div class="deuil-portrait"><img alt="" src="'+img(d.race,d.tete)+'"><span class="crepe"></span></div>'
    +'<h2>† '+esc(d.nom)+'</h2>'
    +'<p class="deuil-sous">'+esc(d.poste)+' · '+RACES[d.race].nom.toLowerCase()+(d.age?' · '+d.age+' ans':'')+'</p>'
    +'<p class="deuil-recit">'+ilElle(d,1)+' est '+accorde(d,'tombé','tombée')+' '+momentMort(i)+(d.coupe?' en <b>'+nomCoupe()+'</b>':' lors de la <b>journée '+d.jour+'</b>')+(i.club?', contre <b>'+esc(i.clubNom||i.club)+'</b>':'')+(i.par?', sous les coups de <b>'+esc(i.par)+'</b>'+(i.parPoste?' ('+i.parPoste.toLowerCase()+')':''):'')+'. '+ilElle(d,1)+' a quitté l\'équipe pour toujours.</p>'
    +'<p class="deuil-carriere">'+pl(d.matchs,'match')+' · '+pl(d.buts,'but')+(d.sb?' · '+pl(d.sb,'adversaire sorti','adversaires sortis'):'')+(d.saisons?' · '+pl(d.saisons+1,'saison')+' au club':' · sa première saison')+'</p>'
    +'<h3>Pourquoi ?</h3><ul class="deuil-causes">'+C.map(c=>'<li><b>'+c[0]+'</b><span>'+c[1]+'</span></li>').join('')+'</ul>'
    +'<details class="regles"><summary>Protéger les autres</summary><ul>'+protections().map(t=>'<li><span>'+t+'</span></li>').join('')+'</ul></details>'
    +'<div class="actions"><button class="gros" data-act="deuil-ok">Minute de silence</button>'
    +'<button class="discret or" data-act="deuil-fun"'+(moi.or<10?' disabled':'')+'>Des funérailles dignes (10 po, +3 ferveur)</button></div>'
    +'<p class="note" style="text-align:center;margin:6px 0 0">Son nom rejoint la liste « Tombés au champ d\'honneur », onglet Légendes.</p>'
    +'</div></div>';
}
function deuilSuivant(){const nv=(S.deuils||[]).filter(d=>!d.vu);deuil=nv[0]||null;if(deuil)Son.jouer('triste')}
/* page de la gazette */
function pageNecro(g){
  let h='<div class="tete-page"><span>L\'Écho du Gourdin</span><span>Nécrologie</span></div><h3 class="rub">Carnet noir</h3>';
  g.deuils.forEach(d=>{const i=d.info||{};
    h+='<div class="necro"><img alt="" src="'+img(d.race,d.tete)+'"><div><h2>'+esc(d.nom)+'</h2><p class="chapo">'+(d.age?d.age+' ans, ':'')+d.poste.toLowerCase()+' chez '+esc(moiT().nom)+'.</p>'
      +'<p>'+pick([ilElle(d,1)+' aimait le contact, le contact l\'a aimé'+accorde(d,'','e')+' en retour, un peu trop fort.','Le vestiaire garde sa place sur le banc et son casque au clou.','La buvette a mis une chope en berne. On ne la remplira pas ce soir.','Les supporters ont chanté son nom pendant tout le temps fort suivant.'])
      +(i.par?' Le coup fatal est venu de '+esc(i.par)+' ('+esc(i.club)+').':'')+' Bilan d\'une vie de gourdin : '+pl(d.matchs,'match')+', '+pl(d.buts,'but')+'.</p></div></div>'});
  return h;
}
/* ================= Haut niveau : interface ================= */
let tiroir=false,pretVu=false;
const cad=(p,vu)=>cadreDe(S,p,vu).cls;
const ageCourt=p=>p.age?p.age+' ans':'';
function texteCadre(p,vu){const c=cadreDe(S,p,vu);let t='<b>Cadre '+c.tier.nom.toLowerCase()+'</b> : '+c.tier.desc+' (valeur au poste '+notePoste(p,vu||null)+').';if(c.spe==='leg')t='<b>Cadre doré de légende</b> : '+CADRES_SPE.leg.desc+' (valeur au poste '+notePoste(p,vu||null)+').';else if(c.spe)t+=' <b>'+CADRES_SPE[c.spe].nom+'</b> au coin du portrait : '+CADRES_SPE[c.spe].desc+'.';return t}
/* vos joueurs au même poste, pour comparer d'un coup d'œil */
function chezVous(p,vu){
  const moi=moiT();if(!moi)return'';const v=notePoste(p,vu||null);
  const L=moi.joueurs.filter(x=>x!==p&&x.id!==p.id&&x.poste===p.poste&&!x.mort).sort((a,b)=>notePoste(b)-notePoste(a));
  if(!L.length)return'<div class="chez-vous"><small>Chez vous :</small> <span class="cv-vide">aucun '+p.poste.toLowerCase()+'</span></div>';
  return'<div class="chez-vous"><small>Vos '+(POSTES[p.poste]||POSTES.Cogneur).pl.toLowerCase()+' :</small> '+L.map(x=>{const d=notePoste(x)-v;return'<span class="cv '+(d>=3?'mieux':d<=-3?'moins':'egal')+'" title="'+esc(x.nom)+' : valeur au poste '+notePoste(x)+', '+x.age+' ans">'+esc(x.nom.split(' ')[0])+' <b>'+notePoste(x)+'</b></span>'}).join('')+'</div>';
}
/* le tiroir « Mon équipe », ouvrable pendant les transactions */
function boutonTiroir(){return(fiche!==null||offre||tiroir||clubVu!==null)?'':'<button class="btn-tiroir" data-act="tiroir" aria-label="Mon équipe" title="Mon équipe">👥</button>'}
function vueTiroir(){
  const moi=moiT();const L=moi.joueurs.slice().sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste)||notePoste(b)-notePoste(a));
  return'<div class="voile bas" data-act="voile"><div class="tiroir" role="dialog" aria-label="Mon équipe"><div class="tiroir-t"><b>Mon équipe</b><span>'+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+' '+glo('Effectif','joueurs')+' · '+masseSalariale(moi)+' po de salaires par match</span><button class="discret" data-act="fermer">Fermer</button></div>'
    +'<table class="mini-eq"><thead><tr><th></th><th>Joueur</th><th title="Valeur au poste">Val.</th><th>FOR</th><th>VIT</th><th>ADR</th><th>Âge</th></tr></thead><tbody>'
    +L.map(p=>'<tr><td><span class="mini-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span></td><td><button class="lien" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button><small>'+p.poste+(p.retraite?' · dernière saison':'')+(dispo(p)?'':' · indisponible')+'</small></td><td class="val">'+notePoste(p)+'</td>'
      +STATS.map(k=>'<td class="r'+rangStat(p,k)+'">'+p[k]+'</td>').join('')+'<td>'+p.age+'</td></tr>').join('')
    +'</tbody></table><p class="note" style="margin:6px 0 0">Val. = valeur au poste. En doré, la note principale de chaque poste.</p></div></div>';
}
/* profil caché */
function profilCacheHTML(p){
  if(!p.h)return'';
  return'<div class="savoir cache"><small>Profil caché</small>'+CACHE_IDS.map(k=>{const C=CACHE[k];
    /* une note pas encore révélée : on sait qu'elle existe et quand on la découvrira, sans savoir ce qu'elle mesure */
    if(!revele(S,k))return'<div class="pc"><span>Note mystère</span><span class="pc-inc"'+aide('Une qualité cachée de ce joueur. Personne ne sait encore ce qu\'elle mesure : vous le découvrirez '+quandRevele(S,k)+'.')+'>? · révélée '+quandRevele(S,k)+'</span></div>';
    const n=niveauCache(p.h[k]);return'<div class="pc"><span>'+C.nom+'</span><span class="pips n'+n+'"'+aide(C.desc)+'>'+'●'.repeat(n+1)+'<i>'+'●'.repeat(4-n)+'</i> '+motCache(k,p.h[k])+'</span></div>'}).join('')+'</div>';
}
function pucesCache(p){
  if(!p.h)return'';let h='';
  CACHE_IDS.forEach(k=>{if(!revele(S,k))return;const n=niveauCache(p.h[k]);if(n===4||n===0)h+='<span class="puce '+(n===4?'cache-bon':'cache-mal')+'"'+aide(CACHE[k].nom+' : '+motCache(k,p.h[k]).toLowerCase()+'. '+CACHE[k].desc)+'>'+(k==='m'?(n===4?"Mental d'acier":'Mental friable'):motCache(k,p.h[k]))+'</span>'});
  return h;
}
function pucesCarriere(p){
  let h='';
  if(p.retraite)h+='<span class="puce alerte"'+aide((p.sexe==='f'?'Elle':'Il')+' a annoncé que cette saison serait sa dernière. À l\'intersaison, '+(p.sexe==='f'?'elle':'il')+' raccrochera les crampons, avec un jubilé. Préparez la relève.')+'>Dernière saison</span>';
  if(p.gain&&p.gain.mentor)h+='<span class="puce gain"'+aide('Parrainé par '+p.gain.mentor+' : un ancien du même poste lui a fait gagner un point de plus cette semaine.')+'>Parrainé</span>';
  return h;
}
/* le prêt d'urgence */
function vuePret(){
  const moi=moiT(),L=offresPret(S),n=besoinPret(S);
  return'<div class="voile haut" data-act="voile"><div class="fiche" role="dialog" aria-label="Prêt d\'urgence"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Prêt d\'urgence</h2>'
    +'<p class="note">Il vous '+(n?'manque <b>'+pl(n,'joueur valide','joueurs valides')+'</b>. ':'reste assez de joueurs. ')+'Un club voisin vous prête un joueur pour <b>un seul match</b> : il repart juste après. Moins bon qu\'un vrai titulaire, mais bien meilleur qu\'un stagiaire (40 partout). Il ne touche pas de salaire.'+(n&&L.some(p=>!prixPretPour(moi,p))?' <b>Votre caisse ne suffit pas : la ligue paie le prêt.</b>':'')+'</p>'
    +(n?L.map(p=>'<div class="carte">'+vignette(p,p.pret.couleur)+'<div style="min-width:0"><b>'+esc(p.nom)+'</b><div class="note" style="margin:2px 0">Prêté par '+esc(p.pret.clubNom)+'</div><div class="puces">'+puces(p)+'</div>'+jaugesJoueur(p)+chezVous(p)+'</div><div class="cmd"><b class="prix">'+(prixPretPour(moi,p)?p.prix+' po':'<small>payé par la ligue</small>')+'</b><button class="discret or" data-act="emprunter" data-id="'+p.id+'">Emprunter</button></div></div>').join(''):'')
    +'<div class="actions"><button class="gros" data-act="fermer">Fermer</button></div></div></div>';
}
/* la coupe */
function blocCoupe(){
  const C=S.coupe;if(!C)return'<section class="bloc"><h2>'+nomCoupe()+'</h2><div class="panneau"><p class="note" style="margin:0">La prochaine '+nomCoupe()+' commencera avec la prochaine saison.</p></div></section>';
  const nom=id=>{const T=equipeCoupe(S,id);return T?(id===0?'<b>'+esc(T.court)+'</b>':esc(T.court)+(T.invite?' <small>('+DIVS[T.div].court+')</small>':'')):'?'};
  let h='<section class="bloc"><h2>'+nomCoupe()+' <small>à élimination directe</small></h2><div class="panneau coupe">';
  const nbC=(C.tableau[0]||[]).length,nbI=(C.invites||[]).length;h+='<p class="note" style="margin:0 0 8px">Les '+(nbC-nbI)+' clubs de la ligue'+(nbI?' et '+nbI+' invité'+(nbI>1?'s':'')+' d\'autres divisions':'')+'. Un seul match par tour, joué juste après la journée de championnat : vos joueurs enchaînent deux matchs. En cas d\'égalité, coups de pied au but. Victoire finale : '+Math.round(COUPE_VICTOIRE*divDe(S).argent)+' po, et un trophée.</p>';
  toursCoupe(S).forEach((t,n)=>{const fait=C.tours[n],pr=C.tableau[n]; /* 18/12 : le vrai plan de la coupe (en ligue, les tours ne tombent pas après les mêmes journées qu'en solo) */
    h+='<div class="tour-c"><span class="t">'+t.nom+' · après la journée '+(t.apres+1)+'</span>';
    if(fait)h+=fait.matchs.map(m=>'<div class="mc'+(m.moi?' moi':'')+'"><span class="'+(m.v===m.ida?'g':'')+'">'+nom(m.ida)+'</span><b>'+m.score[0]+' – '+m.score[1]+(m.tab?' <small>(t.a.b. '+m.tab[0]+'-'+m.tab[1]+')</small>':'')+'</b><span class="'+(m.v===m.idb?'g':'')+'">'+nom(m.idb)+'</span></div>').join('');
    else if(pr){for(let i=0;i<pr.length;i+=2)h+='<div class="mc'+(pr[i]===0||pr[i+1]===0?' moi':'')+'"><span>'+nom(pr[i])+'</span><b>contre</b><span>'+nom(pr[i+1])+'</span></div>'}
    else h+='<div class="mc vide"><span>À déterminer</span></div>';
    h+='</div>'});
  if(C.vainqueur)h+='<p class="coupe-v">🏆 '+esc(C.vainqueurNom)+' remporte la Coupe du Gourdin.</p>';
  return h+'</div></section>';
}
function encartCoupe(){
  const c=prochainTourCoupe(S);if(!c||!c.maintenant)return'';
  if(!c.enCourse)return'';
  return'<section class="bloc"><div class="panneau coupe-ordre"><span class="t">'+nomCoupe()+' · '+c.tour.nom.toLowerCase()+'</span><p style="margin:2px 0 8px">Juste après : <b>'+esc(c.adv.nom)+'</b> en coupe. Deux matchs d\'affilée.</p>'
    +'<div class="seg"><button data-act="coupe-rot" data-v="0" aria-pressed="'+!S.choix.coupeRot+'">Équipe type</button><button data-act="coupe-rot" data-v="1" aria-pressed="'+!!S.choix.coupeRot+'">Faire tourner</button></div>'
    +'<p class="note" style="margin:6px 0 0">'+(S.choix.coupeRot?'Vos remplaçants démarreront le match de coupe. Les titulaires se reposent un peu.':'Vos titulaires jouent les deux matchs. Plus fort en coupe, mais plus fatigués ensuite.')+'</p></div></section>';
}
function bandeauDivision(){
  const d=S.div||4,D=divDe(S);
  return'<div class="div-bandeau d'+d+'"><span class="div-n">Échelon '+(5-d)+' sur 4</span><b>'+D.nom+'</b><span>'+(d>1?'Les 2 premiers montent'+(d<4?', le dernier descend':''):'L\'élite. Le dernier descend.')+'</span></div>';
}
/* LABO : plan de jeu, schémas secrets découverts, maîtrise et plan de mi-temps */
const NIV_MARQ=['','I','II','III'];
/* LABO : la maîtrise en galons (un chevron doré par niveau, une étoile au niveau Signature) */
function galons(n,cl){let h='';for(let i=0;i<3;i++){const y=27-i*7,d='M3 '+y+' L11 '+(y-5)+' L19 '+y,on=i<n;
    h+=on?'<path d="'+d+'" fill="none" stroke="#1c120a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#f5c22a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 '+(y-.6)+' L11 '+(y-4.4)+'" stroke="#fff3b0" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>'
      :'<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".22"/>'}
  if(n>=3)h+='<path d="M11 0.8 L12.6 4.2 L16.3 4.6 L13.5 7 L14.3 10.6 L11 8.8 L7.7 10.6 L8.5 7 L5.7 4.6 L9.4 4.2 Z" fill="#f5c22a" stroke="#1c120a" stroke-width="1.3" stroke-linejoin="round"/>';
  return'<svg class="galons '+(cl||'')+'" viewBox="0 0 22 31" aria-label="'+MAIT_NOMS[n]+'" role="img">'+h+'</svg>'}
function tacDispo(){const moi=moiT(),pm=prochainMatch(S,moi);const P=onzeDe(moi).tit.filter(p=>!p.temp);
  return TACTIQUE_IDS.concat(ouvert('sig')?schemasPossibles(moi,P,{dom:pm?pm.dom:true}):[])}
/* LABO : le style du club, ses trois signatures les plus maîtrisées */
function styleSigs(T){const st=stratDe(T),top=SCHEMA_IDS.filter(k=>((st.xp||{})[k]||0)>0).sort((a,b)=>(st.xp[b]||0)-(st.xp[a]||0)).slice(0,3);
  const nM=top.filter(k=>palierDe(T,k)>=2).length,titre=[top.length?'Un style en chantier':'Un club en quête de style','Un style affirmé','Deux visages','Trois visages'][nM];
  const cases=[0,1,2].map(i=>{const k=top[i];
    if(k){const t=SCHEMAS[k],n=palierDe(T,k),pct=Math.min(100,maitPct(T,k));
      return'<div class="style-case" style="--sc:'+t.couleur+'">'+embleme(k,26)+'<b>'+esc(t.court||t.nom)+'</b><small>'+galons(n,'en-ligne')+MAIT_NOMS[n]+'</small><span class="style-barre"><i style="width:'+pct+'%"></i></span></div>'}
    return'<div class="style-case libre"><span class="style-vide">?</span><b>À écrire</b><small>jouez une signature pour la faire progresser</small></div>'}).join('');
  return'<div class="style-club"><div class="style-titre">Le style du club : <b>'+titre+'</b></div><div class="style-cases">'+cases+'</div>'+('')+'</div>'}
function descTac(T,k){const t=TACTIQUES[k];if(!t)return'';const n=palierDe(T,k);
  let d=t.desc;
  if(t.secret){const b=(t.bats||[]).map(x=>TACTIQUES[x].nom.toLowerCase()),f=(t.faible||[]).map(x=>TACTIQUES[x].nom.toLowerCase());d+=(b.length?' Contre : '+b.join(', ')+'.':'')+(f.length?' Craint : '+f.join(', ')+'.':'');const cf=couleurPlan(k);if(cf)d+=' Couleur : '+COUL[cf].nom+', comme le '+TACTIQUES[cf].nom.toLowerCase()+'.';else d+=' Joker, hors de la roue (liens à demi-bonus).'}
  else if(t.bat)d+=' Contre le '+TACTIQUES[t.bat].nom.toLowerCase()+' et le '+TACTIQUES[ETOILE[k]].nom.toLowerCase()+', mais se fait contrer par le '+TACTIQUES[contreDe(k)].nom.toLowerCase()+' et le '+TACTIQUES[ROUE5.find(x=>ETOILE[x]===k)].nom.toLowerCase()+(k==='sol'?' (et contre le Chaos, à demi-bonus)':k==='mur'?' (et craint le Chaos, à demi-bonus)':'')+'.';
  else if(k==='equilibre')d+=' Déjoue le Chaos et la Lecture du jeu (demi-bonus).';
  const xp=((T.strat&&T.strat.xp)||{})[k]||0,suiv=seuilsDe(k)[n];
  d+=' Maîtrise : '+MAIT_NOMS[n]+'.';
  if(n>=3&&SIGNATURE[k])d+=' Signature : '+SIGNATURE[k];
  return d}
/* LABO : la roue des cinq couleurs. Chaque plan (base ou signature) a la couleur de sa famille ; chaque couleur bat la suivante.
   La roue sert aussi à choisir : on touche le nom du plan. */
const COUL={sol:{nom:'vert',c:'#97c459',f:'#2f5a14',t:'#eaf3de',s:'#c0dd97'},contre:{nom:'bleu',c:'#85b7eb',f:'#183f66',t:'#e6f1fb',s:'#b5d4f4'},pressing:{nom:'rouge',c:'#f09595',f:'#6e1c1c',t:'#fcebeb',s:'#f7c1c1'},aerien:{nom:'jaune',c:'#fac775',f:'#6b4a08',t:'#faeeda',s:'#fac775'},mur:{nom:'gris',c:'#b4b2a9',f:'#3a3a38',t:'#f1efe8',s:'#d3d1c7'}};
const ROUE5=['sol','contre','pressing','aerien','mur'];
function roueCouleurs(moi,L,cur,r){const pred=r&&r.tacPrediction&&r.tacPrediction!=='?'&&TACTIQUES[r.tacPrediction]?r.tacPrediction:null,adv=r&&S.teams[r.adv];
  const cp=pred?couleurPlan(pred):null,tp=pred?teintePlan(pred):null,jouerL=tp?ROUE5.filter(x=>forceTeinte(x,tp)>0):[],eviterL=tp?ROUE5.filter(x=>forceTeinte(tp,x)>0):[]; /* 17/12 : deux couleurs à jouer, deux à éviter */
  const pos=[[170,6],[282,108],[246,236],[94,236],[58,108]];let H=0;
  const ligne=(k,x,y,big,coul)=>{const on=cur===k;return'<g class="rc-p'+(on?' on':'')+'" data-act="tactique" data-v="'+k+'" role="button" aria-pressed="'+on+'"><rect x="'+(x-50)+'" y="'+(y-13)+'" width="100" height="18" rx="5" fill="'+(on?'#f2b81c':'transparent')+'"/><text x="'+x+'" y="'+y+'" fill="'+(on?'#2a1d10':big?coul.t:coul.s)+'" font-size="'+(big?14:12)+'"'+(big||on?' font-weight="800"':'')+'>'+(on?'✓ ':'')+esc(nomCourt(k))+(maitrise(moi,k)?' '+'★'.repeat(maitrise(moi,k)):'')+'</text></g>'};
  const hauts=[];const boites=ROUE5.map((f,i)=>{const C=COUL[f],[x,y]=pos[i],sig=L.filter(k=>SCHEMAS[k]&&couleurPlan(k)===f),h=30+18*sig.length;H=Math.max(H,y+h+16);hauts[i]=h;
    const jo=jouerL.includes(f),ev=eviterL.includes(f),mark=f===cp?'eux':jo?'à jouer':ev?'à éviter':'';
    return'<g class="rc-b'+(jo?' jouer':f===cp?' eux':'')+'" data-f="'+f+'"><rect x="'+(x-56)+'" y="'+y+'" width="112" height="'+h+'" rx="10" fill="'+C.f+'" stroke="'+C.c+'" stroke-width="'+(jo?4:2)+'"'+(f===cp?' stroke-dasharray="6 4"':'')+'/>'
      +(mark?'<text class="rc-m" x="'+x+'" y="'+(y+h+13)+'" fill="'+(jo?'#f2b81c':ev?'#f09595':C.c)+'">'+mark+'</text>':'')
      +ligne(f,x,y+20,true,C)+sig.map((k,j)=>ligne(k,x,y+38+18*j,false,C)).join('')+'</g>'});
  const neutres=L.filter(k=>!couleurPlan(k));H=Math.max(H,320);
  const cen='<circle cx="170" cy="170" r="'+(34+6*neutres.length)+'" fill="#2c2c2a" stroke="#888780" stroke-width="1.5"/><text x="170" y="'+(150+(3-neutres.length)*6)+'" fill="#b4b2a9" font-size="11">neutres</text>'+neutres.map((k,j)=>ligne(k,170,170+(3-neutres.length)*6+18*j,false,{t:'#f1efe8',s:'#d3d1c7'})).join('');
  const fl='<g class="rc-f" marker-end="url(#rcf)"><path d="M228 40 Q268 60 280 102"/><path d="M296 184 Q296 214 280 232"/><path d="M188 270 L152 270"/><path d="M58 232 Q44 214 44 184"/><path d="M60 102 Q72 60 112 40"/>'+flechesEtoile(pos,hauts)+'</g>';
  let conseil;
  const cands=pred?L.filter(k=>batT(k,pred)):[];
  if(pred&&cands.length)conseil='<p class="rc-cons">'+esc(adv?adv.court:'L\'adversaire')+' devrait jouer <b>'+esc(nomCourt(pred))+'</b> ('+(cp?COUL[cp].nom:'joker')+(r.conf?', sûr à '+Math.round(r.conf*100)+'\u00a0%':'')+').<br>Jouez '+(jouerL.length?jouerL.map(f=>'<b style="color:'+COUL[f].c+'">'+COUL[f].nom+'</b>').join(' ou ')+' : ':'')+cands.map(k=>esc(nomCourt(k))).join(' ou ')+' (+'+pctFace(cands[0],pred)+'\u00a0%).'+(eviterL.length?' <span class="rc-ev">Évitez '+eviterL.map(f=>'le '+COUL[f].nom).join(' et ')+'.</span>':'')+'</p>';
  else if(pred)conseil='<p class="rc-cons">'+esc(adv?adv.court:'L\'adversaire')+' devrait jouer <b>'+esc(nomCourt(pred))+'</b> : aucun de vos plans ne le contre. Jouez ce que vous maîtrisez le mieux.</p>';
  else if(r&&r.inconnue)conseil='<p class="rc-cons">Votre stratège attend une formation inconnue : impossible de dire quelle couleur jouer.</p>';
  else conseil='<p class="rc-cons">'+(niv(moi,'strat')<0?'Sans stratège, impossible de deviner la couleur d\'en face. Embauchez-en un (onglet Club).':'Votre stratège n\'a pas encore lu le plan adverse.')+'</p>';
  return conseil+'<svg class="roue5" viewBox="0 -16 340 '+(H+22)+'" role="group" aria-label="Roue des couleurs : chaque couleur bat les deux couleurs vers lesquelles pointent ses flèches"><defs><marker id="rcf" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path class="rc-pt" d="M0,0L10,5L0,10z"/></marker></defs>'+fl+cen+boites.join('')+'</svg><p class="rc-leg">Chaque couleur bat les deux couleurs vers lesquelles pointent ses flèches (le tour et l\'étoile en pointillés, même force). Touchez un plan pour le choisir.</p>'}
/* LABO : choisir son plan. « Le duel du jour » : chaque plan coloré face au plan que votre stratège attend d'en face ;
   puis la fiche du plan choisi (ce qu'il bat, ce qu'il craint, en vrais noms, et la maîtrise). Le détail de toutes les règles : cartesPlans(), dans « qui bat qui ? ». */
const PCT_CONTRE=Math.round((CONTRE_BONUS-1)*100);
/* 17/12 : le graphe complet. Ce qu'une teinte bat et craint : b/c à pleine force (cercle puis étoile), bh/ch à demi-bonus (les jokers) */
const TEINTES=['sol','contre','pressing','aerien','mur','equilibre','chaos','lecture'];
function liensDe(T0){const o={b:[],c:[],bh:[],ch:[]};if(!T0)return o;
  TEINTES.forEach(x=>{const f=forceTeinte(T0,x),g=forceTeinte(x,T0);if(f>=1)o.b.push(x);else if(f>0)o.bh.push(x);if(g>=1)o.c.push(x);else if(g>0)o.ch.push(x)});
  if(TACTIQUES[T0]&&TACTIQUES[T0].bat){o.b.sort((x,y)=>(y===TACTIQUES[T0].bat)-(x===TACTIQUES[T0].bat));o.c.sort((x,y)=>(TACTIQUES[y].bat===T0)-(TACTIQUES[x].bat===T0))}
  return o}
const NOM_JOKER={equilibre:'l\'Équilibré',chaos:'le Chaos',lecture:'la Lecture du jeu'};
const nomLien=k=>COUL[k]?'le '+COUL[k].nom:NOM_JOKER[k]||k;
const NOM_PLAN_L={sol:'le Jeu au sol',contre:'la Contre',pressing:'le Pressing',aerien:'le Jeu aérien',mur:'le Mur',equilibre:'l\'Équilibré',chaos:'le Chaos',lecture:'la Lecture'}; /* 21/12 : « bat le Mur », pas « bat le gris » */
/* « bat le bleu et le rouge, craint le gris et le jaune » (gras en HTML), avec les liens à demi-bonus à part */
function liensTxt(T0,gras){const L=liensDe(T0),B=x=>gras?nomLien(x).replace(/^(le |la |l')/,'$1<b>')+'</b>':nomLien(x),j=a=>a.map(B).join(' et ');
  const bat=[L.b.length?j(L.b):'',L.bh.length?(L.b.length?'et, à demi-bonus, ':'à demi-bonus ')+j(L.bh):''].filter(Boolean).join(' '),cr=[L.c.length?j(L.c):'',L.ch.length?(L.c.length?'et, à demi-bonus, ':'à demi-bonus ')+j(L.ch):''].filter(Boolean).join(' ');
  return(bat?'bat '+bat:'ne bat aucun plan')+(cr?', craint '+cr:', ne craint aucun plan')}
const majL=x=>x.charAt(0).toUpperCase()+x.slice(1);
/* l'écart réel face au plan prévu : +11 % (CONTRE_BONUS), ou la moitié pour un lien de joker */
/* 21/12 : selon ma maîtrise de mon plan et celle, ESTIMÉE d'après ses plans joués, de l'adversaire (kContre) */
let _estAdv=null;function xpAdvEst(){const moi=moiT(),pm=S&&moi?prochainMatch(S,moi):null;if(!pm||!pm.adv)return{};const cle=pm.adv.id+'|'+(S.saison||1)+'|'+(S.jour||0)+'|'+(S.hist||[]).length;if(!_estAdv||_estAdv.cle!==cle)_estAdv={cle,x:maitriseEstimee(S,pm.adv)};return _estAdv.x}
const pctFace=(a,b)=>{const f=forceBat(a,b),g=forceBat(b,a);let k=1;if(typeof MAITRISE_K!=='undefined'&&MAITRISE_K.on){const ma=maitPct(moiT(),a),mb=maitPct(null,b,xpAdvEst());k=f?kContre(ma,mb):g?kContre(mb,ma):1}return Math.round((CONTRE_BONUS-1)*100*((f||g)||1)*k)};
function sigsJouables(T){if(!ouvert('sig'))return[];const pm=prochainMatch(S,T);return schemasPossibles(T,onzeDe(T).tit.filter(p=>!p.temp),{dom:pm?pm.dom:true}).filter(k=>SCHEMAS[k])}
const plansConnus=T=>{const J=sigsJouables(T);return TACTIQUE_IDS.concat(SCHEMA_IDS.filter(k=>J.includes(k)||connaitTac(T,k)||(T.strat&&(T.strat.carnet||[]).includes(k))))};
const nomCourt=k=>(TACTIQUES[k].court||TACTIQUES[k].nom);
/* « bat le bleu et le rouge · craint le gris et le jaune », avec les liens des jokers (demi-bonus) à part */
function liensCourt(T0,past){const L=liensDe(T0),N=x=>COUL[x]?'le '+(past?pastC(x):COUL[x].nom):NOM_JOKER[x],j=a=>a.map(N).join(' et ');
  const b=[L.b.length?j(L.b):'',L.bh.length?(L.b.length?'et à demi-bonus ':'à demi-bonus ')+j(L.bh):''].filter(Boolean).join(' '),c=[L.c.length?j(L.c):'',L.ch.length?(L.c.length?'et à demi-bonus ':'à demi-bonus ')+j(L.ch):''].filter(Boolean).join(' ');
  return(b?'<span class="fp-v">bat</span> '+b:'ne bat aucun plan')+' · '+(c?'<span class="fp-r">craint</span> '+c:'ne craint aucun plan')}
const pastC=f=>'<span class="past-c" style="background:'+COUL[f].f+';border-color:'+COUL[f].c+';color:'+COUL[f].t+'">'+COUL[f].nom+'</span>';
function fichePlan(T,k){const t=TACTIQUES[k];if(!t)return'';const n=palierDe(T,k),st=T.strat||{},xp=(st.xp||{})[k]||0,s=seuilsDe(k),av=n?s[n-1]:0,suiv=s[n],f=couleurPlan(k);
  let h='<div class="fiche-plan"><b>'+esc(t.nom)+'</b> '+(f?pastC(f):'<span class="past-c neutre">neutre</span>')+'<p>'+esc(t.desc)+'</p>';
  h+='<p class="fp-l">'+liensCourt(teintePlan(k),true)+'</p>'; /* 17/12 : le graphe complet */
  if(t.prix)h+='<p class="fp-l"><span class="fp-p">Le prix :</span> '+esc(t.prix)+'</p>';
  h+=barreXP(T,k)+(T===moiT()?'<p class="fp-l">'+exeTexte(k).replace(/^ · /,'').replace(/^<span/,'<span')+'</p>':'')+(maitrise(T,k)>=3&&SIGNATURE[k]?'<p class="fp-l">Signature : '+esc(SIGNATURE[k])+'</p>':'');
  return h+'</div>'}
/* le guide « qui bat qui ? » : une carte par plan, avec de vrais noms ; les signatures pas encore jouables, grisées avec ce qu'il faut */
function cartesPlans(){const moi=S&&moiT();if(!moi)return'';const J=new Set(sigsJouables(moi)),C=new Set(plansConnus(moi));
  const nomSig=k=>C.has(k)?'<span class="'+(J.has(k)?'jouable':'')+'">'+esc(nomCourt(k))+'</span>':'<span class="inconnue">?</span>';
  const rang=f=>{const sig=SCHEMA_IDS.filter(k=>FAMILLE[k]===f);return'<div class="plan-carte" style="border-color:'+COUL[f].c+'"><div class="pc-t"><b>'+pastC(f)+' '+esc(TACTIQUES[f].nom)+'</b><small>'+liensCourt(f,false)+'</small></div>'
    +'<p class="pc-sig">Signatures de cette couleur : '+sig.map(nomSig).join(', ')+'</p></div>'};
  const joker=k=>'<div class="plan-carte"><div class="pc-t"><b><span class="past-c neutre">'+(k==='equilibre'?'neutre':'neutre · variante')+'</span> '+(k==='equilibre'?esc(TACTIQUES[k].nom):nomSig(k))+'</b><small>'+liensCourt(k,false)+'</small></div></div>';
  return roueStatique()+'<p class="note" style="margin:0 0 6px">Deux règles, de même force : <b>le tour</b> (chaque couleur bat la suivante) et <b>l\'étoile</b> (chaque couleur bat aussi celle d\'après, en pointillés). Chaque couleur bat donc deux couleurs et en craint deux : vert bat bleu et rouge, bleu bat rouge et jaune, rouge bat jaune et gris, jaune bat gris et vert, gris bat vert et bleu. Une signature a la couleur d\'un plan de base. Celui qui contre gagne +'+PCT_CONTRE+' % en attaque et en défense.</p>'
    +ROUE5.map(rang).join('')
    +'<p class="note" style="margin:6px 0 4px">La famille neutre, hors de la roue, avec des liens plus légers (+'+Math.round(PCT_CONTRE*JOKER_K)+' % seulement). La Lecture et le Chaos sont des variantes de l\'Équilibré : elles s\'ouvrent quand il atteint le palier Maîtrisée, mais gardent leurs propres liens :</p>'+['equilibre','chaos','lecture'].map(joker).join('')
    +'<p class="note" style="margin:6px 0 0">En jaune : les signatures que vos titulaires permettent ce soir. « ? » : pas encore découverte.'+(TROISQ_EN_PAUSE?'':' Un trois-quarts ne compte pour aucune condition de poste.')+'</p>'}
/* ---------- 18/12 (MAJ inter saison 1-2, étape 9) : LE PLATEAU DES STRATÉGIES ----------
   Chaque plan est un DISQUE (jeton rond, emblème et couleur de son sommet). On le GLISSE du doigt sur un emplacement : le coup d'envoi, ou l'un des trois
   emplacements de mi-temps (si on mène, à égalité, si on est mené). Il s'enclenche avec un « clac » (son.js : enclenche), une vibration (réglage « Vibrations »)
   et un petit effet (interrupteur « Animations »). Toucher = choisir l'emplacement actif, puis toucher un disque (accessibilité, clavier).
   Quand on survole ou porte un disque, ses victimes (vert) et ses bourreaux (rouge) s'illuminent, sur les disques et sur le pentagone. Une signature découverte
   mais injouable avec ces titulaires est un disque verrouillé, grisé, avec sa condition. */
let slotActif='envoi',slotFlash=null,slotArme=false,dqMain=null,noeudFlash=null;
/* 18/12 (étape 6, Juju) : refonte « juicy ». Chaque disque EST son emblème (img/embl/<id>.webp qui remplit le disque, nom en petit dessous), cerclé de la couleur
   de son sommet ; tous les disques sous les yeux, rangés par sommet (le plan de base puis ses signatures, les verrouillées grisées avec leur condition,
   les jokers à part) ; on les dépose dans les réceptacles (coup d'envoi, et à la pause : si on mène / à égalité / si on est mené) OU sur la roue (le nœud de
   son sommet : le plan y est rangé et choisi pour le coup d'envoi). Glisser = le disque entier sous le doigt (agrandi, ombre, il penche selon la vitesse) ;
   les cibles valides s'allument, celle qu'on survole « aspire » ; lâché : il s'enclenche (rebond, clac, vibration, étincelles) ; ailleurs : il revient à sa place.
   Toucher un disque puis sa place (ou une place puis un disque) marche aussi. */
const SLOTS=[['envoi','Coup d\'envoi'],['devant','Si on mène'],['egal','À égalité'],['mene','Si on est mené']];
function couleurDisque(k){const f=couleurPlan(k);if(f&&COUL[f])return{c:COUL[f].c,f:COUL[f].f};return{c:'#8a8880',f:'#2c2c2a'}}
const embDisque=(k,t)=>EMBL_IMG.has(k)?'<img class="dq-img" src="img/embl/'+k+'.webp" alt="" draggable="false" loading="lazy">':'<span class="dq-svg">'+embSvg(k,t||30)+'</span>';
/* 21/12 : la maîtrise des plans (MAITRISE_K) : une jauge sous chaque disque (la mienne seulement), lisible au toucher (ligne des liens) et expliquée par « ? » */
const ART_COUL={sol:'le Jeu au sol',aerien:'le Jeu aérien',pressing:'le Pressing',mur:'le Mur',contre:'la Contre',equilibre:'l\'Équilibré'};
const ART_DE={sol:'du Jeu au sol',aerien:'du Jeu aérien',pressing:'du Pressing',mur:'du Mur',contre:'de la Contre',equilibre:'de l\'Équilibré'}; /* 21/12 (lisibilité) : « s'ouvre au palier Maîtrisée du Mur » */ /* 21/12 : famille neutre */ /* 21/12 : « maîtrisez le Mur à 50 » */
const MAIT_AIDE='La jauge sous chaque disque : votre maîtrise du plan. Quatre paliers : Brouillon, Rodée (environ 5 matchs : première évolution à choisir), Maîtrisée (environ 7 matchs : les variantes de la famille s\'ouvrent), Parfaite (environ une saison : seconde évolution, et un contre vous fait moins mal). Elle monte à chaque match officiel joué avec lui (un peu plus vite en gagnant ; le plan de mi-temps compte moins) et redescend doucement quand vous le délaissez, sans jamais tout perdre. Un contre bien maîtrisé fait plus mal ; un plan Parfaite encaisse mieux les contres. Jouer une variante fait progresser sa famille. Touchez un disque : la ligne au-dessus dit aussi si vos exécutants (vos titulaires aux postes clés de ce plan) sont solides, moyens ou faibles. Mieux vaut 2 ou 3 plans Maîtrisés que changer à chaque match. Le palier de l\'adversaire reste secret : l\'éclaireur n\'en donne qu\'un indice.';
const jaugeMait=m=>'<span class="dq-m'+(palierM(m)===3?' haut':palierM(m)===0?' bas':'')+'" aria-hidden="true"><span class="dq-mi" style="width:'+Math.max(m?4:0,m)+'%"></span></span>';
function disqueHTML(k,o){o=o||{};const t=TACTIQUES[k]||SCHEMAS[k];if(!t&&!o.paquet)return'';const C=couleurDisque(k),moi=moiT(),n=palierDe(moi,k),mp=maitPct(moi,k);
  const inner=embDisque(k)+(n?'<span class="dq-g">'+galons(n)+'</span>':'');
  if(o.paquet){const f=o.paquet,C2=f==='centre'?{c:'#8a8880',f:'#2c2c2a'}:{c:COUL[f].c,f:COUL[f].f},ouv=mUI.varFam===f; /* 21/12 (Juju) : UN disque « +N variantes » par famille, le détail au toucher */
    return'<button class="disque paquet'+(ouv?' ouvert':'')+'" data-act="varPaquet" data-v="'+f+'" style="--dc:'+C2.c+';--df:'+C2.f+'" aria-expanded="'+ouv+'" aria-label="'+pl(o.n,'variante verrouillée','variantes verrouillées')+(ouv?' (refermer)':' : voir ce qu\'il leur faut')+'"><span class="dq-r"><b class="dq-plus">'+(ouv?'‹':'+'+o.n)+'</b></span><small>'+(ouv?'refermer':o.n>1?'variantes':'variante')+'</small></button>'}
  if(o.verrou){const vo=varianteOuverte(moi,k),manque=vo?preuveSig(k,onzeDe(moi).tit).filter(x=>!x[0]).map(x=>x[1]).join(', '):'',why=vo?(manque||t.cond||''):'s\'ouvre au palier Maîtrisée '+ART_DE[FAMILLE_V[k]]; /* 21/12 : variante verrouillée par la maîtrise de sa couleur */
    return'<button class="disque verrou'+(vo?'':' v-mait')+'" data-act="disqueVerrou" data-v="'+k+'" style="--dc:'+C.c+';--df:'+C.f+'" aria-label="'+esc(t.nom)+' : verrouillée ('+esc(why)+')"><span class="dq-r">'+embDisque(k)+'<span class="dq-cad" aria-hidden="true">🔒</span></span><small>'+esc(t.court||t.nom)+'</small><i class="dq-why">'+esc(why)+'</i></button>'}
  return'<button class="disque'+(o.on?' on':'')+(o.neuf?' neuf':'')+(dqMain===k?' en-main':'')+'" data-act="disque" data-v="'+k+'" style="--dc:'+C.c+';--df:'+C.f+'" aria-pressed="'+!!o.on+'" aria-label="'+esc(t.nom)+(o.on?' (choisi)':'')+', maîtrise : '+MAIT_NOMS[n]+'" title="'+esc(t.desc||'')+'"><span class="dq-r">'+inner+'</span><small>'+esc(t.court||t.nom)+(o.conseil?' ★':'')+'</small>'+jaugeMait(mp)+'</button>'}
function plateauStrat(c,L,cur,r){const moi=moiT(),mt=c.mt||{},carnet=((moi.strat||{}).carnet||[]);if(!SLOTS.some(s=>s[0]===slotActif))slotActif='envoi';if(dqMain&&!L.includes(dqMain))dqMain=null;
  const verr=(VARIANTES_K.on?Object.keys(FAMILLE_V).filter(k=>SCHEMAS[k]).concat(carnet.filter(k=>SCHEMAS[k]&&!FAMILLE_V[k])):carnet.filter(k=>SCHEMAS[k])).filter(k=>TACTIQUES[k]&&!L.includes(k)&&nvxOuvert('variantes')); /* 21/12 (lisibilité) : les variantes verrouillées n'apparaissent qu'une fois la nouveauté ouverte */ /* 21/12 : toutes les variantes, verrouillées tant que la couleur n'est pas maîtrisée */
  const val=s=>s==='envoi'?cur:mt[s]||null;
  const slot=([s,lib])=>{const k=val(s),C=k?couleurDisque(k):null,t=k?(TACTIQUES[k]||SCHEMAS[k]):null;
    return'<div class="slot'+(s==='envoi'?' principal':'')+(slotActif===s&&slotArme?' actif':'')+(k?' plein':'')+'" data-slot="'+s+'"><button class="slot-b" data-act="slotActif" data-v="'+s+'" aria-pressed="'+(slotActif===s&&slotArme)+'" aria-label="Réceptacle : '+lib+(t?' — '+esc(t.nom):' — vide')+'">'
      +(k?'<span class="dq-r" style="--dc:'+C.c+';--df:'+C.f+'">'+embDisque(k,s==='envoi'?48:28)+'</span>':'<span class="slot-vide">'+(s==='envoi'?'Posez un disque ici':'—')+'</span>')
      +'</button><small>'+lib+(k&&s!=='envoi'?' : '+esc(t.court||t.nom):k?' : <b>'+esc(t.nom)+'</b>':'')+'</small>'+(k&&s!=='envoi'?'<button class="slot-x" data-act="disqueVide" data-v="'+s+'" aria-label="Vider le réceptacle '+lib+'">×</button>':'')+'</div>'};
  /* les disques, rangés par sommet : le plan de base, puis ses signatures, puis celles qui sont verrouillées ce soir ; les jokers à part */
  const rang=f=>{const base=f==='centre'?['equilibre','chaos','lecture'].filter(k=>L.includes(k)&&!SCHEMAS[k]):(L.includes(f)?[f]:[]);
    const sig=L.filter(k=>SCHEMAS[k]&&FAM_K(k)===f),vr=verr.filter(k=>FAM_K(k)===f),autres=f==='centre'?L.filter(k=>!SCHEMAS[k]&&!ROUE5.includes(k)&&!base.includes(k)):[];
    const D=base.concat(autres).map(k=>disqueHTML(k,{on:val('envoi')===k,conseil:r&&r.tacConseil===k})).concat(sig.map(k=>disqueHTML(k,{on:val('envoi')===k,neuf:!carnet.includes(k),conseil:r&&r.tacConseil===k}))).concat(vr.length?[disqueHTML(null,{paquet:f,n:vr.length})].concat(mUI.varFam===f?vr.map(k=>disqueHTML(k,{verrou:true})):[]):[]);
    if(!D.length)return'';const C=f==='centre'?{c:'#8a8880'}:COUL[f];
    return'<div class="dq-fam" data-fam="'+f+'" style="--dc:'+C.c+'"><span class="fam-t"><i></i>'+(f==='centre'?'Neutre':esc(nomCourt(f)))+'</span><div class="dq-ligne">'+D.join('')+'</div></div>'};
  const enMain=dqMain?(TACTIQUES[dqMain]||SCHEMAS[dqMain]):null;
  return speCarteHTML(moi)+'<div class="plateau'+(dqMain?' main':'')+'" data-plateau><div class="slots">'+slot(SLOTS[0])+'<div class="slots-mt"><span class="t">À la pause</span>'+SLOTS.slice(1).map(slot).join('')+'</div></div>'
    +'<p class="note pl-aide">'+(enMain?'<b>'+esc(enMain.nom)+'</b> en main : touchez sa place.':'Glissez un disque sur la roue ou un réceptacle.')+'</p>'
    +'<p class="pl-liens" aria-live="polite"></p>' /* 21/12 (Juju) : moins de texte autour ; l'explication de la jauge passe dans le « ? » de la main */
    /* 18/12 (ergonomie, demande de Juju) : les disques forment une MAIN collée en bas de l'écran, qui défile de gauche à droite ; les pastilles de couleur sautent à un sommet.
       La roue, les réceptacles et la main tiennent ensemble dans un écran : on glisse sans jamais faire défiler la page. */
    +(()=>{const F=ROUE5.concat(['centre']),G=F.map(f=>[f,rang(f)]).filter(x=>x[1]);const fa=mUI.fam&&G.some(x=>x[0]===mUI.fam)?mUI.fam:null;
      return'<div class="disques main-dq"><div class="dq-onglets" role="tablist" aria-label="Sauter à une couleur">'+G.map(([f])=>{const C=f==='centre'?{c:'#8a8880'}:COUL[f];return'<button role="tab" class="dq-on'+(fa===f?' on':'')+'" data-act="mainFam" data-v="'+f+'" aria-selected="'+(fa===f)+'" style="--dc:'+C.c+'"><i></i>'+(f==='centre'?'Neutre':esc(nomCourt(f)))+'</button>'}).join('')+'<span class="dq-on dq-aide" role="button" aria-label="La jauge sous les disques"'+aide(MAIT_AIDE)+'>?</span></div>'
        +'<div class="dq-strip">'+G.map(x=>x[1]).join('')+'</div></div>'})()+'</div>'}
/* victimes et bourreaux d'un disque, sur les disques et sur le pentagone ; la ligne « bat X et Y · craint Z et W » */
const etListe=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1];
function surligner(k){effacerSurl();const t=teintePlan(k);if(!t)return;const o=liensDe(t),V=o.b.concat(o.bh),B=o.c.concat(o.ch);
  document.querySelectorAll('.disque[data-v]').forEach(d=>{const u=teintePlan(d.dataset.v);if(d.dataset.v===k)d.classList.add('porte');else if(V.includes(u))d.classList.add('victime');else if(B.includes(u))d.classList.add('bourreau')});
  document.querySelectorAll('.roue5 .rc-b[data-f],.m-roue .mr-n[data-v]').forEach(g=>{const f=g.dataset.f||g.dataset.v;if(V.includes(f))g.classList.add('victime');else if(B.includes(f))g.classList.add('bourreau')});
  /* 18/12 (ergonomie) : les flèches de la roue n'apparaissent que pour le disque posé, et pour celui qu'on tient ou survole */
  document.querySelectorAll('.m-roue').forEach(sv=>{sv.classList.add('survol');sv.querySelectorAll('.mr-f[data-a]').forEach(l=>{const a=l.dataset.a,b=l.dataset.b,k2=a===t?'tv':b===t?'tr':'';if(k2){l.classList.add(k2);l.setAttribute('marker-end','url(#mr'+(k2==='tv'?'v':'r')+')')}})});
  const el=document.querySelector('.plateau .pl-liens');if(el){const nm=x=>esc(nomCourt(x)); /* 21/12 (Juju) : en noms de plans */el.innerHTML='<b>'+esc((TACTIQUES[k]||SCHEMAS[k]).nom)+'</b> bat <span class="v">'+(etListe(V.map(nm))||'personne')+'</span> · craint <span class="b">'+(etListe(B.map(nm))||'personne')+'</span>'+(MAITRISE_K.on?' · <span class="m">maîtrise : '+MAIT_NOMS[palierDe(moiT(),k)]+'</span>':'')+exeTexte(k)+(stylesTexte(moiT(),k)?' · <span class="m">évolution : '+esc(stylesTexte(moiT(),k))+'</span>':'')}}
/* 21/12 : les exécutants du plan, en un mot (solides / moyens / faibles) */
function exeTexte(k){if(typeof executants!=='function'||!EXE_K.on)return'';const moi=moiT(),pm=S&&moi?prochainMatch(S,moi):null;let e;try{e=executants(moi,k,onzeDe(moi).tit,pm&&pm.adv?onzeDe(pm.adv).tit:null)}catch(x){return''}
  const cl=EXE_K.cles[FAMILLE[k]||k];if(!cl)return'';return' · <span class="x-'+e.txt+'">vos exécutants : '+e.txt+'</span>'}
function effacerSurl(){document.querySelectorAll('.m-roue.survol').forEach(sv=>{sv.classList.remove('survol');sv.querySelectorAll('.mr-f.tv,.mr-f.tr').forEach(l=>{l.classList.remove('tv','tr');l.setAttribute('marker-end','url(#mr'+l.dataset.k+')')})});document.querySelectorAll('.disque.victime,.disque.bourreau,.disque.porte,.roue5 .victime,.roue5 .bourreau,.m-roue .victime,.m-roue .bourreau').forEach(e=>e.classList.remove('victime','bourreau','porte'))}
/* les cibles valides d'un disque : les quatre réceptacles, et le rond de sa couleur sur la roue */
function ciblesValides(k,on){document.querySelectorAll('.slot[data-slot]').forEach(s=>s.classList.toggle('cible-ok',!!on));const f=FAM_K(k);
  document.querySelectorAll('.m-roue .mr-n[data-v]').forEach(g=>g.classList.toggle('cible-ok',!!on&&g.dataset.v===f))}
function cibleDisque(x,y){const el=document.elementFromPoint(x,y);if(!el||!el.closest)return null;const s=el.closest('.slot[data-slot]');if(s)return s;const g=el.closest('.m-roue .mr-n[data-v]');return g&&g.classList.contains('cible-ok')?g:null}
const fxCalme=()=>document.documentElement.classList.contains('fx-off')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function etincelles(x,y){if(fxCalme())return;for(let i=0;i<12;i++){const e=document.createElement('span');e.className='etincelle';const a=i/12*2*Math.PI+Math.random()*.4,d=26+Math.random()*26;
  e.style.left=x+'px';e.style.top=y+'px';e.style.setProperty('--dx',Math.round(Math.cos(a)*d)+'px');e.style.setProperty('--dy',Math.round(Math.sin(a)*d)+'px');document.body.appendChild(e);setTimeout(()=>e.remove(),700)}}
/* déposer le disque k sur une cible (réceptacle ou rond de la roue) */
function deposerDisque(k,cible){if(!cible)return false;if(cible.dataset.slot){const b={dataset:{act:'disque',v:k,cible:cible.dataset.slot,drop:'1'}};return action(b)!==false}
  const f=cible.dataset.v;if(FAM_K(k)!==f)return false;action({dataset:{act:'roueMet',v:f+'|'+k}});noeudFlash=f;Son.jouer('enclenche');vibrer(25);return true}
let dq=null;
document.addEventListener('pointerover',ev=>{if(dq)return;const d=ev.target.closest&&ev.target.closest('.disque[data-v]');if(d)surligner(d.dataset.v)});
document.addEventListener('pointerout',ev=>{if(dq)return;const d=ev.target.closest&&ev.target.closest('.disque[data-v]');if(d&&!(ev.relatedTarget&&d.contains(ev.relatedTarget))){effacerSurl();if(dqMain)surligner(dqMain)}});
document.addEventListener('focusin',ev=>{const d=ev.target.closest&&ev.target.closest('.disque[data-v]');if(d)surligner(d.dataset.v)});
document.addEventListener('pointerdown',ev=>{const d=ev.target.closest&&ev.target.closest('.disque[data-act="disque"]');if(!d||ev.button>0)return;dq={k:d.dataset.v,x0:ev.clientX,y0:ev.clientY,pid:ev.pointerId,el:d,actif:false,vx:0,t:performance.now(),lx:ev.clientX,tact:ev.pointerType==='touch'}});
document.addEventListener('pointermove',ev=>{if(!dq||ev.pointerId!==dq.pid)return;const dx=ev.clientX-dq.x0,dy=ev.clientY-dq.y0;
  if(!dq.actif){if(Math.hypot(dx,dy)<8)return;if(dq.tact&&Math.abs(dx)>Math.abs(dy)&&d0Main(dq.el)){dq=null;return} /* 18/12 (ergonomie) : dans la main, un geste horizontal fait défiler les disques */dq.actif=true;const src=dq.el.querySelector('.dq-r'),r=src.getBoundingClientRect();const g=src.cloneNode(true);g.classList.add('dq-fantome');
    g.style.width=r.width+'px';g.style.height=r.height+'px';g.style.setProperty('--dc',getComputedStyle(dq.el).getPropertyValue('--dc'));g.style.setProperty('--df',getComputedStyle(dq.el).getPropertyValue('--df'));
    document.body.appendChild(g);dq.g=g;dq.w=r.width;dq.r0=r;document.body.classList.add('en-glisse');dq.el.classList.add('souleve');surligner(dq.k);ciblesValides(dq.k,true);Son.jouer('prise');vibrer(10)}
  ev.preventDefault();const now=performance.now(),dt=Math.max(8,now-dq.t);dq.vx=dq.vx*.7+((ev.clientX-dq.lx)/dt)*.3;dq.t=now;dq.lx=ev.clientX;
  const rot=Math.max(-14,Math.min(14,dq.vx*9));dq.g.style.transform='translate('+(ev.clientX-dq.w/2)+'px,'+(ev.clientY-dq.w/2)+'px) scale(1.15) rotate('+rot.toFixed(1)+'deg)';
  if(ev.clientY<70&&dy<0)window.scrollBy(0,-8);else if(ev.clientY>innerHeight-120&&dy>0)window.scrollBy(0,8);
  document.querySelectorAll('.aspire').forEach(e=>e.classList.remove('aspire'));const c=cibleDisque(ev.clientX,ev.clientY);if(c){c.classList.add('aspire');if(dq.c!==c){dq.c=c;vibrer(5)}}else dq.c=null},{passive:false});
const d0Main=el=>!!(el&&el.closest&&el.closest('.dq-strip'));
function finDisque(ev){if(!dq||ev.pointerId!==dq.pid)return;const d=dq;dq=null;if(!d.actif)return;document.body.classList.remove('en-glisse');dragFini=Date.now();
  const c=ev.type==='pointerup'?cibleDisque(ev.clientX,ev.clientY):null; /* avant d'éteindre les cibles valides */
  document.querySelectorAll('.aspire').forEach(e=>e.classList.remove('aspire'));ciblesValides(d.k,false);effacerSurl();
  const fin=()=>{d.g.remove();d.el.classList.remove('souleve')};
  if(c){const rc=(c.querySelector('.slot-b')||c).getBoundingClientRect(),cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;
    if(fxCalme()){fin()}else{d.g.classList.add('aspire-in');d.g.style.transform='translate('+(cx-d.w/2)+'px,'+(cy-d.w/2)+'px) scale(.9)';setTimeout(fin,140)}
    setTimeout(()=>{if(deposerDisque(d.k,c)){dqMain=null;if(S)sauver();rendre();etincelles(cx,cy);flashNoeud()}},fxCalme()?0:120);return}
  /* lâché ailleurs : le disque revient en glissant à sa place */
  if(fxCalme()){fin();return}const r0=d.el.querySelector('.dq-r').getBoundingClientRect();d.g.classList.add('retour');d.g.style.transform='translate('+r0.left+'px,'+r0.top+'px) scale(1) rotate(0deg)';
  let ok=false;const f2=()=>{if(ok)return;ok=true;fin()};d.g.addEventListener('transitionend',f2);setTimeout(f2,400)}
document.addEventListener('pointerup',finDisque);document.addEventListener('pointercancel',finDisque);
/* l'effet « clac » sur le réceptacle (ou le rond de la roue), après l'affichage */
function flashSlot(){if(!slotFlash)return;const s=document.querySelector('.slot[data-slot="'+slotFlash+'"]');slotFlash=null;if(s){s.classList.remove('enclenche');void s.offsetWidth;s.classList.add('enclenche')}}
function flashNoeud(){if(!noeudFlash)return;const g=document.querySelector('.m-roue .mr-n[data-v="'+noeudFlash+'"]');noeudFlash=null;if(g){g.classList.remove('enclenche');void g.getBoundingClientRect();g.classList.add('enclenche')}}
/* le disque « en main » (toucher sans glisser) : ses cibles s'allument */
function majMain(){if(!dqMain)return;surligner(dqMain);ciblesValides(dqMain,true)}
function blocTactiques(c,r){const moi=moiT(),L=tacDispo();let cur=c.tactique||'equilibre';
  if(!L.includes(cur))cur='equilibre';
  const neuf=k=>SCHEMAS[k]&&!((moi.strat||{}).carnet||[]).includes(k);
  const bt=k=>{const n=palierDe(moi,k);return'<button data-act="tactique" data-v="'+k+'" aria-pressed="'+(cur===k)+'"'+(TACTIQUES[k].secret?' class="secret" style="--sc:'+(SCHEMAS[k]||{}).couleur+'"':'')+' title="'+esc(TACTIQUES[k].desc)+'">'+(SCHEMAS[k]?embleme(k,16):'')+(neuf(k)?'<span class="neuf">Nouveau</span>':'')+TACTIQUES[k].court+(n?'<span class="ecusson">'+galons(n)+'</span>':'')+(r&&r.tacConseil===k?' ★':'')+'</button>'};
  let h=plateauStrat(c,L,cur,r)+roueCouleurs(moi,L,cur,r)+fichePlan(moi,cur)+(SCHEMAS[cur]?blocSignature():''); /* 18/12 : le plateau des disques */
  const mt=c.mt||{},opt=v=>'<option value="">Ne rien changer</option>'+TACTIQUE_IDS.concat(L.filter(k=>TACTIQUES[k].secret)).map(k=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(TACTIQUES[k].nom)+'</option>').join('');
  const nbMt=['devant','egal','mene'].filter(k=>mt[k]).length;
  /* 18/12 : le plan de mi-temps se règle sur le plateau (trois emplacements) ; les menus d'avant sont retirés */
  h+='<p style="margin:8px 0 0"><button class="discret or" data-act="carnet">Album des signatures ('+compteAlbum(moi)+')</button></p>';
  return h}
/* le carnet des schémas : des cases vides pour tout ce qui reste à découvrir */
/* LABO : les emblèmes des 13 signatures (dessins simples, nets en petit comme en grand) */
const EMBLEMES={
  /* 17/12 (étape 2) : en attendant leurs images, les six nouvelles signatures ont un emblème dessiné */
  pelote:'<circle cx="12" cy="12" r="8"/><path d="M5 9c4 1 10 1 14 0M5 15c4-1 10-1 14 0M9 4.5c-2 5-2 10 0 15M15 4.5c2 5 2 10 0 15"/>',
  feinte:'<path d="M4 6h16v5H4z"/><path d="M8 11v3M16 11v3"/><path d="M6 19l6-4 6 4"/><path d="M15 17l3 2-1-3"/>',
  capitaine:'<path d="M4 9h16v6H4z"/><path d="M9 12h6"/><path d="M12 3l1.5 3h3l-2.5 2 1 3-3-2-3 2 1-3-2.5-2h3z"/>',
  banc:'<path d="M3 17h18M5 17v3M19 17v3M4 14h16"/><path d="M8 4v6a2 2 0 1 1-2-2M16 4v6a2 2 0 1 1-2-2M8 4h8"/>',
  catapulte:'<path d="M4 20h16M7 20l5-8 5 8"/><path d="M12 12L5 5"/><circle cx="5" cy="5" r="2"/><path d="M17 4l2 2M19 3l1 3"/>',
  bouclier:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 7v10M8 11h8"/>',
  ballet:'<path d="M12 3c4 0 6 3 5 6-1 3-5 3-6 1s1-4 3-3M12 21c-4 0-6-3-5-6 1-3 5-3 6-1s-1 4-3 3"/>',
  curee:'<path d="M6 4l3 16M11 3l2 17M16 4l2 15"/>',
  troupeau:'<path d="M4 8c0-3 3-4 5-2M20 8c0-3-3-4-5-2M7 8h10v6a5 5 0 0 1-10 0z"/><circle cx="10" cy="12" r="1" fill="currentColor"/><circle cx="14" cy="12" r="1" fill="currentColor"/>',
  belier:'<path d="M3 12h11M10 7l5 5-5 5M18 4v16"/>',
  orchestre:'<path d="M5 20L18 5M15 4l4 4M8 17c-2 0-3 1-3 3"/><circle cx="17" cy="17" r="2"/>',
  ombres:'<path d="M12 2l2 12h-4zM8 14h8M12 14v8"/>',
  nuee:'<circle cx="11" cy="14" r="6"/><path d="M15 9l3-3M18 4l2 2M17 3l1 1"/>',
  pacte:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5 1-2.5 2s1 1.6 2.5 2 2.5 1 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2M12 16v2"/>',
  lecture:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  verrou:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  commando:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  academie:'<path d="M12 21v-9M12 12c-3 0-6-2-6-6 3 0 6 2 6 6zM12 14c3 0 6-2 6-6-3 0-6 2-6 6z"/>',
  septieme:'<path d="M4 20c1-6 4-9 8-9s7 3 8 9M8 7a4 4 0 0 1 8 0"/><path d="M12 3v2M5 9l1.5 1M19 9l-1.5 1"/>',
  vieillegarde:'<path d="M6 4h12l-1 7a5 5 0 0 1-10 0z"/><path d="M9 20h6M12 16v4"/>',
  cousins:'<path d="M7 4l3 8-3 8M17 4l-3 8 3 8"/>',
  chaos:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'};
const EMBL_IMG=new Set(['sol','contre','pressing','aerien','mur','equilibre' /* 18/12 : les plans de base ont leur image */,'pelote','feinte','capitaine','banc','catapulte','bouclier','ballet','curee','verrou','septieme','ombres','nuee','belier','commando','academie','lecture','vieillegarde','pacte','troupeau','chaos','orchestre','cousins']);
const embleme=(k,t)=>EMBL_IMG.has(k)?'<img class="embleme embl-img" width="'+(t||28)+'" height="'+(t||28)+'" src="img/embl/'+k+'.webp" alt="" aria-hidden="true" loading="lazy">':embSvg(k,t);
const embSvg=(k,t)=>'<svg class="embleme" width="'+(t||28)+'" height="'+(t||28)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(EMBLEMES[k]||'')+'</svg>';
let albumF='tout';
let sigRet=new Set();
function paliersHTML(T,k,court){const t=SCHEMAS[k],n=maitrise(T,k),P=onzeDe(T).tit,eff=sigNiv(T,k,P);
  return'<ol class="paliers">'+t.paliers.map((x,i)=>{const ok=i===0||eff>=i+1;return'<li class="'+(ok?'on':'')+'"><b>'+['Dès l\'ouverture','En chemin vers Parfaite','Parfaite'][i]+'</b> '+(court&&!ok?'':esc(x))+'</li>'}).join('')+'</ol>'}
/* le carnet devient un album de cartes : illustration, bandeau du nom, profil (style, puissance, difficulté, hasard) */
const STYLE_SIG={Tacticien:'#4a8acf',Brute:'#c0503a',Fourbe:'#7a4aa0',Défensif:'#5a6a7a',Flambeur:'#d07a2a',Bâtisseur:'#4a9a4a',Fougue:'#4a9a4a',Populaire:'#c8a24a'};
const MOMENTS={ouverture:'À l\'ouverture',fin:'En fin de match',tout:'Tout le match'};
const momentHTML=t=>t.moment?'<span class="sig-moment">'+MOMENTS[t.moment]+'</span>':'';
const pips=(n,cl)=>'<span class="pips '+(cl||'')+'">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'on':'')+'"></i>').join('')+'</span>';
function profilHTML(t){const p=t.profil||{};return'<div class="sig-prof"><span class="sig-style" style="--st:'+(STYLE_SIG[p.style]||'#888')+'">'+esc(p.style||'')+'</span>'
  +'<div class="sig-jauges"><span>Puissance</span>'+pips(p.puiss)+'<span>Difficulté</span>'+pips(p.diff,'diff')+'<span>Hasard</span>'+pips(p.hasard,'has')+'</div></div>'}
function vueCarnet(){const moi=moiT(),st=stratDe(moi);st.adopt=st.adopt||[];const P=onzeDe(moi).tit,pm=prochainMatch(S,moi),ctx={dom:pm?pm.dom:true};
  const nbSig=SCHEMA_IDS.filter(k=>st.carnet.includes(k)).length;
  let h='<div class="voile haut" data-act="voile"><div class="fiche guide carnet album" role="dialog" aria-label="Album des signatures"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Album des signatures <small>'+nbSig+' / '+SCHEMA_IDS.length+'</small></h2>'
    +'<p class="note">Des plans de jeu spéciaux, jouables quand vos titulaires les permettent. Touchez une carte pour la retourner.'+(TROISQ_EN_PAUSE?'':' Les <b>trois-quarts</b> ne comptent jamais pour les conditions de poste (passeurs, coureurs, cogneurs, piliers), même quand ils jouent ce rôle ; ils comptent pour les peuples, l\'âge, l\'ancienneté et le banc')+'</p>'+styleSigs(moi);
  const etat=k=>SCHEMAS[k].test(P.filter(p=>!p.temp),ctx)?0:st.carnet.includes(k)?1:2,cpt=[0,1,2].map(e=>SCHEMA_IDS.filter(k=>etat(k)===e).length);
  const F=[['tout','Toutes',16],['jouables','Jouables maintenant',cpt[0]],['album','Dans l\'album',SCHEMA_IDS.filter(k=>st.carnet.includes(k)).length],['decouvrir','À découvrir',SCHEMA_IDS.filter(k=>!st.carnet.includes(k)).length]];
  h+='<div class="seg album-filtres">'+F.map(([v,l,n])=>'<button data-act="albumF" data-v="'+v+'" aria-pressed="'+(albumF===v)+'">'+l+' <small>'+n+'</small></button>').join('')+'</div>';
  const ids=SCHEMA_IDS.filter(k=>albumF==='tout'||(albumF==='jouables'&&etat(k)===0)||(albumF==='album'&&st.carnet.includes(k))||(albumF==='decouvrir'&&!st.carnet.includes(k))).sort((a,b)=>etat(a)-etat(b));
  if(!ids.length)h+='<p class="note">Aucune signature ici pour l\'instant.</p>';
  h+='<div class="album-grille">'+ids.map(k=>{const t=SCHEMAS[k],dec=st.carnet.includes(k),poss=t.test(P.filter(p=>!p.temp),ctx),ado=false,n=palierDe(moi,k),ret=sigRet.has(k);
    const art='<div class="sigc-art" style="background-image:url(img/sig/'+k+'.jpg),linear-gradient(160deg,color-mix(in srgb,'+t.couleur+' 55%,#fff),'+t.couleur+')">'+embleme(k,30)+'</div>';
    if(!dec){const vu=(st.vus||[]).includes(k),rum=(st.rum||[]).includes(k);
      if(poss)return'<div class="sigc cachee possible" style="--sc:'+t.couleur+'"><div class="sigc-face">'+art+'<div class="sigc-nom"><b>'+esc(t.nom)+'</b></div><div class="sigc-corps"><i>'+esc(t.cond)+'</i>'+momentHTML(t)+'</div><span class="badge-poss">Nouveau ! Jouable avec vos titulaires</span></div></div>';
      return'<div class="sigc cachee'+(vu?' vue':'')+'" style="--sc:'+t.couleur+'"><div class="sigc-face">'+(vu?art+'<div class="sigc-nom"><b>'+esc(t.nom)+'</b></div><div class="sigc-corps"><i>Vue chez un adversaire</i><span>'+esc(t.desc)+'</span></div>':'<div class="sigc-art ombre"><span class="sigc-q">?</span></div><div class="sigc-nom"><b>???</b></div><div class="sigc-corps">'+(rum?'<span class="rum">« '+esc(t.rumeur)+' »</span>':'<span>Pas encore découverte.</span>')+'</div>')+'</div></div>'}
    const face='<div class="sigc-face">'+art+'<div class="sigc-nom"><b>'+esc(t.nom)+'</b></div><div class="sigc-corps"><i>'+esc(t.cond)+'</i>'+momentHTML(t)
      +(('<div class="sigc-niv xpn">'+barreXP(moi,k)+'</div>'))+'</div>'
      +(poss?'<span class="badge-poss">Jouable avec vos titulaires</span>':'')+'</div>';
    const dos='<div class="sigc-dos"><div class="sigc-nom"><b>'+esc(t.nom)+'</b></div><div class="sigc-corps"><span>'+esc(t.desc)+'</span>'+profilHTML(t)+paliersHTML(moi,k)+'<p class="prix"><b>Le revers :</b> '+esc(t.prix)+'</p>'+(t.parade?'<p class="prix"><b>La parade :</b> '+esc(t.parade)+'</p>':'')+'<p class="rum">« '+esc(t.rumeur)+' »</p></div></div>';
    return'<div class="sigc'+(ado?' adoptee':'')+(poss?' possible':'')+(ret?' ret':'')+'" style="--sc:'+t.couleur+'"><button class="sigc-btn" data-act="sigFlip" data-v="'+k+'" aria-label="Retourner la carte '+esc(t.nom)+'">'+(ret?dos:face)+'</button>'+'</div>'}).join('')+'</div>';
  h+='<details class="carnet-plus"'+(SECRET_IDS.some(k=>st.carnet.includes(k))?' open':'')+'><summary class="soustitre">États secrets <small>'+SECRET_IDS.filter(k=>st.carnet.includes(k)).length+' / '+SECRET_IDS.length+' · ils jouent tout seuls, dans la bonne situation</small></summary><div class="carnet-grille">'+SECRET_IDS.map(k=>{const e=ETATS_SECRETS[k];
    if(st.carnet.includes(k))return'<div class="carnet-case connu"><b>'+esc(e.nom)+'</b><span><i>'+esc(e.cond)+'.</i> '+esc(e.effet)+'.</span></div>';
    if((st.rum||[]).includes(k))return'<div class="carnet-case vide rumeur"><b>?</b><span>Rumeur : '+esc(e.rumeur)+'</span></div>';
    return'<div class="carnet-case vide"><b>?</b><span>Pas encore découvert</span></div>'}).join('')+'</div></details>';
  {const act=new Set(etatsDe(moi,onzeDe(moi).tit).map(e=>e.id));h+='<details class="carnet-plus"><summary class="soustitre">États d\'équipe et plans classiques</summary><div class="carnet-grille">'+ETATS.filter(etatVu).map(e=>'<div class="carnet-case '+(act.has(e.id)?'connu':(e.mal?'vu mal':'vu'))+'"><b>'+esc(e.nom)+'</b><span><i>'+esc(e.cond)+'.</i> '+esc(e.effet||'')+'.</span></div>').join('')+'</div>'
    +'<div class="carnet-grille" style="margin-top:8px">'+TACTIQUE_IDS.map(k=>{const n=palierDe(moi,k);return'<div class="carnet-case connu"><b>'+esc(TACTIQUES[k].nom)+(n?galons(n,'en-ligne'):'')+'</b><span>Maîtrise : '+MAIT_NOMS[n]+(n>=3&&SIGNATURE[k]?'. '+esc(SIGNATURE[k]):'')+'</span></div>'}).join('')+'</div></details>'}
  return h+'</div></div>'}
/* les signatures que vos titulaires permettent, en tête de l'onglet Match, avec le geste du jour */
function blocSignature(){const moi=moiT(),st=stratDe(moi);
  const pm=prochainMatch(S,moi),adv=pm&&pm.adv,P=onzeDe(moi).tit.filter(p=>!p.temp),c=S.choix,sg=Object.assign({},c.sig||{});
  const L=schemasPossibles(moi,P,{dom:pm?pm.dom:true}).filter(k=>k===c.tactique);if(!L.length)return'';
  return'<div class="sig-joue">'+L.map(k=>{const t=SCHEMAS[k],n=maitrise(moi,k),eff=sigNiv(moi,k,P),xp=(st.xp||{})[k]||0,suiv=seuilsDe(k)[n],joue=c.tactique===k,neuf=!st.carnet.includes(k);
    const avant=n?seuilsDe(k)[n-1]:0,pct=suiv?Math.round(100*(xp-avant)/(suiv-avant)):100;
    let geste='';
    if(joue&&t.geste==='contrat'&&adv){const L2=onzeDe(adv).tit.concat(onzeDe(adv).reste).filter(q=>!q.temp),nb=eff>=2?2:1;sg.contrats=(sg.contrats||[]).filter(id=>L2.some(q=>q.id===id)).slice(0,nb);
      geste='<div class="sig-geste"><span class="t">Le contrat'+(nb>1?'s (deux)':'')+' : qui doit sortir ?</span><div class="sig-choix">'+L2.slice(0,8).map(q=>'<button data-act="sigContrat" data-id="'+q.id+'" aria-pressed="'+sg.contrats.includes(q.id)+'"><img alt="" src="'+img(q.race,q.tete)+'"><span>'+esc(q.nom.split(' ')[0])+'</span><small>'+esc(q.poste)+'</small></button>').join('')+'</div>'+(sg.contrats.length?'':'<small class="sig-def">Sans choix, vos tueurs viseront leur meilleur joueur.</small>')+'</div>'}
    if(joue&&t.geste==='charge'&&adv){const L2=onzeDe(adv).tit.filter(q=>!q.temp);if(!L2.some(q=>q.id===sg.charge))sg.charge=null;
      geste='<div class="sig-geste"><span class="t">La première charge : sur qui ?</span><div class="sig-choix">'+L2.map(q=>'<button data-act="sigCharge" data-id="'+q.id+'" aria-pressed="'+(sg.charge===q.id)+'"><img alt="" src="'+img(q.race,q.tete)+'"><span>'+esc(q.nom.split(' ')[0])+'</span><small>'+esc(q.poste)+'</small></button>').join('')+'</div>'+(sg.charge?'':'<small class="sig-def">Sans choix, la charge vise leur meilleur joueur.</small>')+'</div>'}
    if(joue&&t.geste==='gadget'){const nb=eff>=2?2:1;sg.gadgets=(sg.gadgets||[]).filter(x=>GADGETS[x]).slice(0,nb);
      geste='<div class="sig-geste"><span class="t">La boîte à malices'+(nb>1?' (deux gadgets)':'')+'</span><div class="sig-choix gadgets">'+Object.keys(GADGETS).map(g=>'<button data-act="sigGadget" data-v="'+g+'" aria-pressed="'+sg.gadgets.includes(g)+'"><b>'+GADGETS[g].nom+'</b><small>'+GADGETS[g].desc+'</small></button>').join('')+'</div>'+(sg.gadgets.length?'':'<small class="sig-def">Sans choix, les gobelins piochent au hasard.</small>')+'</div>'}
    return'<div class="sig-bandeau'+(joue?' joue':'')+'" style="--sc:'+t.couleur+'">'+embleme(k,46)+'<div class="sig-txt"><span class="sig-k">'+(neuf?'Nouvelle signature':'Votre signature')+'</span><b>'+esc(t.nom)+'</b>'
      +(('<span class="sig-pal">'+esc(MOMENTS[t.moment]||'')+'</span>'+barreXP(moi,k))
      )+'</div>'
      +geste+'<details class="sig-det"><summary>Ce qu\'elle fait</summary><p>'+esc(t.desc)+'</p>'+paliersHTML(moi,k)+'<p class="prix"><b>Le revers :</b> '+esc(t.prix)+'</p>'+(t.parade?'<p class="prix"><b>La parade adverse :</b> '+esc(t.parade)+'</p>':'')+'</details></div>'}).join('')+'</div>'}
/* LABO : la tête mise à prix, depuis la fiche d'un joueur adverse */
/* LABO (13/12, demande de Juju) : les avis de recherche, bien visibles pendant toute la durée de la prime (portrait, cible, montant) */
function primesActives(){if(!S||!S.primes)return[];return S.primes.filter(x=>x.saison===S.saison&&(S.jour||0)<x.fin).map(x=>{const t=trouverJ(S,x.cible);return t&&!t.p.mort?{x,p:t.p,T:t.T}:null}).filter(Boolean)}
const CIBLE_SVG='<svg class="w-cible" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="9"/><circle cx="20" cy="20" r="2.5"/><path d="M20 1v8M20 31v8M1 20h8M31 20h8"/></svg>';
function affichesRecherche(titre){const L=primesActives();if(!L.length)return'';const moi=moiT();
  return'<section class="bloc"><h2>'+(titre||'Avis de recherche')+' <small>têtes mises à prix</small></h2><div class="wanted-l">'+L.map(({x,p,T})=>{const reste=Math.max(1,x.fin-(S.jour||0));
    return'<button class="wanted" data-act="fiche" data-id="'+p.id+'"><span class="w-t">Recherché</span><span class="w-photo">'+vignette(p,T.couleur)+CIBLE_SVG+'</span><b class="w-nom">'+esc(p.nom)+'</b><small class="w-club">'+esc(T.court)+(T===moi?' (chez vous !)':'')+'</small><span class="w-prime">'+x.montant+' po</span><small class="w-reste">'+(reste>1?'encore '+reste+' matchs':'dernier match')+(x.par===moi.id?' · votre prime':'')+'</small></button>'}).join('')+'</div></section>'}
function blocPrime(p){if(!S||!S.teams.some(T=>T!==moiT()&&T.joueurs.includes(p)))return'';const L=S.primes||[],sur=L.find(x=>x.cible===p.id),moi=moiT(),mienne=L.find(x=>x.par===moi.id);
  if(sur)return'<div class="avis-recherche"><b>AVIS DE RECHERCHE</b><span>'+sur.montant+' po pour qui blessera '+esc(p.nom)+' · encore '+pl(Math.max(1,sur.fin-(S.jour||0)),'journée')+(sur.par===moi.id?' · votre prime':'')+'</span></div>';
  if(mienne)return'<p class="note">Vous avez déjà une prime en cours, sur '+esc(mienne.nom)+'.</p>';
  if(S.phase!=='saison'||!ouvert('coups'))return'';
  return'<div class="prime-choix"><span>Mettre sa tête à prix :</span>'+PRIMES.map(v=>'<button class="discret'+(moi.or<v?' gris':'')+'" data-act="prime" data-id="'+p.id+'" data-v="'+v+'">'+v+' po</button>').join('')+'</div>'}
/* LABO : les joueurs adverses que vous jugez dangereux (pense-bête personnel, de 1 à 3 crânes) */
const dangerDe=id=>(S&&S.danger&&S.danger[id])||0;
const CRANE='\u2620\uFE0E'; /* le crâne en caractère (menus déroulants), sans la version emoji des téléphones */
const cranesSvg=n=>'<span class="cranes">'+svg('crane').repeat(n)+'</span>';
const cranes=id=>{const n=dangerDe(id);return n?' <span class="cranes" title="Dangerosité notée : '+n+' sur 3">'+svg('crane').repeat(n)+'</span>':''};
let dangerVu=null,stageVu=null;
function vueStageBulle(){const o=trouver(stageVu);if(!o){stageVu=null;return''}const p=o.p;
  return'<div class="voile haut" data-act="voile"><div class="fiche" role="dialog" aria-label="Stage individuel"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>'+esc(p.nom)+'</h2>'+((blocStage(p,moiT())||'').replace('<details','<details open')||'<p class="note">Pas de stage possible pour lui en ce moment.</p>')+'</div></div>'}
function vueDanger(){const o=trouver(dangerVu);if(!o){dangerVu=null;return''}const p=o.p,n=dangerDe(p.id);
  return'<div class="voile haut" data-act="voile"><div class="fiche danger-bulle" role="dialog" aria-label="Joueur dangereux"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'
    +'<h2>'+esc(p.nom)+'</h2><p class="note" style="margin:2px 0 10px">'+(o.T?esc(o.T.court)+' · ':'')+p.poste.toLowerCase()+' · '+nomPeuple(p)+'. À quel point est-'+(p.sexe==='f'?'elle dangereuse':'il dangereux')+' ? Les crânes s\'afficheront à côté de son nom, avant chaque match.</p>'
    +'<div class="seg">'+[1,2,3].map(k=>'<button data-act="dangerNiv" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(n===k)+'">'+cranesSvg(k)+'</button>').join('')+'</div>'
    +'<div class="actions">'+(n?'<button class="discret" data-act="dangerNiv" data-id="'+p.id+'" data-v="0">Retirer</button>':'')+'<button class="discret" data-act="dangerFiche" data-id="'+p.id+'">Voir sa fiche</button></div></div></div>'}
/* dans la gazette, les noms des joueurs adverses deviennent des boutons */
function lierNomsGazette(){const art=document.querySelector('article.gazette');if(!art||!S)return;const moi=moiT();
  const noms=new Map();S.teams.forEach(T=>{if(T===moi)return;T.joueurs.forEach(p=>{if(p.nom&&p.nom.length>=4)noms.set(p.nom,p.id)})});if(!noms.size)return;
  const re=new RegExp('('+[...noms.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
  const w=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode.closest('button,select,option')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const L=[];while(w.nextNode())L.push(w.currentNode);
  L.forEach(t=>{const v=t.nodeValue;re.lastIndex=0;if(!re.test(v))return;re.lastIndex=0;const f=document.createDocumentFragment();let i=0,m;
    while((m=re.exec(v))){if(m.index>i)f.appendChild(document.createTextNode(v.slice(i,m.index)));const id=noms.get(m[1]);const b=document.createElement('button');b.className='nom-danger';b.dataset.act='fiche';b.dataset.id=id; /* 21/12 (Juju : « un joueur mène à sa fiche ») : la fiche, où l'on note aussi sa dangerosité */b.textContent=m[1];const n=dangerDe(id);if(n){const c=document.createElement('span');c.className='cranes';c.innerHTML=' '+svg('crane').repeat(n);b.appendChild(c)}f.appendChild(b);i=m.index+m[1].length}
    if(i<v.length)f.appendChild(document.createTextNode(v.slice(i)));t.parentNode.replaceChild(f,t)})}
/* LABO : mode simple (pour débuter) ou expert (tous les réglages). Réglage de l'appareil, valable pour toutes les parties. */
/* LABO : la saison découverte (solo, saison 1) : les règles arrivent au fil des journées */
const DEC_PALIERS=[{n:2,j:2,k:'sig',titre:'Les signatures',texte:"Trois orques, trois nains, deux mastodontes… Certaines compositions débloquent un <b>plan de jeu spécial</b>. Il apparaît dans les plans avec son emblème et l'étiquette <b>Nouveau</b>, et il progresse à chaque match joué."},
 {n:3,j:4,k:'ordres',titre:'Les ordres',texte:"Vos cogneurs peuvent maintenant <b>viser</b> un adversaire ou <b>protéger</b> un coéquipier. Vous pouvez aussi <b>marquer</b> leur meilleur joueur, prévoir la <b>mi-temps</b> ou envoyer quelqu'un en <b>stage</b>. Tout est rangé dans « Ordres avancés » : on peut très bien s'en passer."},
 {n:4,j:6,k:'coups',titre:'Les coups bas',texte:"Bienvenue dans le vrai Wood Bowl. <b>Payer l'arbitre</b>, mettre une <b>tête à prix</b> (depuis la fiche d'un adversaire), piocher dans le <b>sac de bonus</b>… Et les <b>rancunes</b> entre clubs s'affichent avant chaque match."}];
function decouv(){if(!S||S.multi||S.enLigue||!S.decouverte)return 9;if(S.saison>1)return 9;const j=S.jour||0;let n=1;DEC_PALIERS.forEach(p=>{if(j>=p.j)n=p.n});return n}
function ouvert(k){if(k==='sig'&&decLigue())return ouvertL('sig');const p=DEC_PALIERS.find(x=>x.k===k);return!p||decouv()>=p.n}
function blocNouveau(){if(!S||!S.decouverte||S.multi||S.enLigue)return'';const n=decouv(),vu=S.decAnn||1;
  if(n===9&&(vu<9||(AIDES_COUR.fin&&AIDES_COUR.fin.ici===ecranAide()&&AIDES_COUR.fin.k))&&aideCourante('fin',()=>vu<9?9:null,()=>{if(S){S.decAnn=9;sauver()}}))return'<section class="bloc"><div class="panneau nouveau-palier fin"><span class="np-tag">Saison découverte terminée</span><h3>Tout le jeu est à vous</h3><p>Ordres, signatures, coups bas, staff : plus rien n\'est caché. Bonne deuxième saison !</p><button class="discret or" data-act="decOk" data-v="9">En avant</button></div></section>';
  const pn=aideCourante('palier',()=>{const p=DEC_PALIERS.filter(x=>x.n<=n&&x.n>vu).pop();return p?p.n:null},m=>{if(S&&(S.decAnn||1)<m){S.decAnn=m;sauver()}}),p=DEC_PALIERS.find(x=>x.n===pn);if(!p)return'';
  return'<section class="bloc"><div class="bulle-barn notion"><img src="img/guide_barnabus.jpg" alt="" width="40" height="40"><div><b>Barnabus vous présente : '+minus1(p.titre)+'</b><p>'+p.texte+'</p><div class="ligne-boutons"><button class="discret or" data-act="decOk" data-v="'+p.n+'">Compris</button><button class="lien petit" data-act="toutAfficher">Je connais : tout afficher</button></div></div></div></section>'}
function prochainPalier(){if(decouv()>=9)return null;return DEC_PALIERS.find(p=>p.n>decouv())||null}
/* ---------- LABO 10/10 : les notions se dévoilent quand elles deviennent utiles (solo, saison découverte) ----------
   Saison 1 d'un débutant : une douzaine de notions à l'écran (titulaires, poste, note, forme, blessures, plan, consigne,
   adversaire, chances, entraînement conseillé, caisse, classement). Les autres règles JOUENT DÉJÀ dans le moteur :
   seul l'affichage attend. Chaque notion arrive à sa journée, ou plus tôt si elle vient de peser dans un match
   (« Pourquoi ? » de la gazette) ; Barnabus la présente alors en deux phrases, une seule fois.
   « Tout afficher » (ou le mode expert) lève tout d'un geste. En ligue et dès la saison 2 : tout est visible. */
const NOTIONS={
  etats:{j:3,titre:'Les bonus d\'équipe',fac:'etats',t:'Mettez trois orques ensemble et ils se mettent à chanter. Certaines <b>compositions</b> donnent un bonus (ou un malus) à toute l\'équipe : il s\'affiche sous la liste de l\'onglet Équipe.',declic:'Samedi, la composition a pesé sur le match sans que vous le sachiez.'},
  traits:{j:5,titre:'Les caractères',fac:'atouts',t:'Chaque joueur a son petit caractère (Coriace, Vedette, Verni…) et son peuple a un savoir-faire. Les pastilles sous les noms les montrent ; touchez-en une pour savoir ce qu\'elle fait.',declic:'Samedi, un savoir-faire de peuple a fait la différence.'},
  notes:{j:3,titre:'Les quatre notes',t:'Derrière la note de chaque joueur se cachent <b>Force</b>, <b>Vitesse</b>, <b>Adresse</b> et <b>Spécialité</b>. Le coach les entraîne très bien tout seul ; « Au cas par cas » vous laisse choisir. Le détail est sur la fiche, ou d\'un geste avec « Notes détaillées ».'},
  marche:{j:1,titre:'Le marché',t:'Le marché ouvre ses étals. Une recrue qui comble un poste vide change une saison ; une vedette qui se dispute avec tout le monde, un peu moins.'},
  coupe:{j:2,titre:'La Coupe du Gourdin',t:'À côté du championnat, une <b>coupe</b> à élimination directe : un match de coupe se glisse après certaines journées. Perdre ne coûte rien… sauf l\'honneur, et la gazette n\'oublie jamais.'},
  stade:{j:5,titre:'Le stade et le public',t:'Vos tribunes sont un talus en terre battue. Les <b>travaux</b> (Club › Le club) rapportent chaque match, et la <b>ferveur</b> du public monte avec les victoires. Les supporters, eux, ne remboursent jamais.'},
  legendes:{j:6,titre:'Les légendes',t:'Certains joueurs sortent de l\'ordinaire : chacun a un <b>pouvoir</b> qui peut retourner un match. Ligue › Légendes les présente. Si vous en croisez un, saluez-le poliment.'},
  prime:{j:4,titre:'La prime de match',t:'Une bourse avant le coup d\'envoi, et vos gars courent comme si leur mère était en tribune : la <b>prime de match</b> (onglet Match, sous la consigne) se <b>promet</b> : +'+(typeof PRIME!=='undefined'?PRIME.forme:15)+' de forme aux titulaires et +'+(typeof PRIME!=='undefined'?Math.round((PRIME.plan-1)*100):5)+' % de préparation. Elle n\'est versée qu\'en cas de victoire, et son prix monte de '+(typeof PRIME!=='undefined'?PRIME.hausse:10)+' po à chaque prime promise : gardez-la pour les matchs qui comptent.'},
  staff:{j:4,titre:'L\'encadrement',fac:'strat',t:'Un <b>stratège</b> espionne l\'adversaire, un <b>préparateur</b> soigne vos jambes, un <b>chineur</b> déniche les bonnes affaires. Onglet Club, « Encadrement ».',declic:'Samedi, le stratège adverse vous a joué un tour.'}
};
/* ---------- 21/12 (audit de lisibilité, proposition 3 validée par Juju : « une nouveauté par match, tout avant la moitié de la saison ») ----------
   LES NOUVEAUTÉS DE LA SAISON 2, UNE PAR MATCH, pour chaque club (solo, ligue, vraie ligue après la mise à jour). Le moteur les joue déjà toutes :
   seul l'AFFICHAGE attend (comme les notions de la saison découverte). Compté en matchs (journées) depuis que ce club a vu la mise à jour : le match n° 0
   ouvre la 1re, puis une par match, dans l'ordre ; les évolutions attendent qu'une stratégie soit Rodée, les variantes qu'une famille soit Maîtrisée,
   mais au plus tard leur date butoir (« fin ») : 7 nouveautés → tout est ouvert au 7e match (match n° 6), avant la mi-saison (14 journées).
   Rien n'est bloqué pour qui y a déjà accès : à la première ouverture, ce que le club utilise déjà (joueurs en réserve, capitaine choisi, évolution choisie,
   variante jouée ou famille déjà Maîtrisée, joueur en vente) est ouvert d'office. « Tout montrer d'un coup » (ou « Tout afficher ») lève tout.
   Solo : S.nvx (sauvegarde) ; ligue : sur l'appareil (localStorage, comme les notions), la ligue étant reconstruite à chaque ouverture. */
const NVX=[
  {k:'maitrise',ico:'🎓',titre:'La maîtrise des plans',court:'la maîtrise',t:'Chaque plan progresse à force d\'être joué : <b>Brouillon</b>, <b>Rodée</b>, <b>Maîtrisée</b>, <b>Parfaite</b>. La jauge est sous chaque disque du plan de jeu ; chaque palier ouvre quelque chose. Mieux vaut 2 ou 3 plans bien maîtrisés que changer à chaque match.',v:'vestiaire:match'},
  {k:'reserve',ico:'🪑',titre:'La réserve',court:'la réserve',t:'L\'effectif passe à <b>'+(typeof MAX_EFFECTIF!=='undefined'?MAX_EFFECTIF:14)+' joueurs</b> : 6 titulaires, un banc de 4, et une <b>réserve</b> de 4 qui s\'entraîne et touche son salaire, mais ne joue pas. Glissez un joueur dans la rangée « Réserve » de la composition.',v:'vestiaire:equipe',deja:T=>T.joueurs.some(p=>p.reserve&&!p.mort)||T.joueurs.filter(p=>!p.mort&&!p.temp).length>10},
  {k:'capitaine',ico:'©️',titre:'Le capitaine',court:'le capitaine',t:'Le joueur en tête des titulaires porte le <b>brassard</b> (pastille C). Un capitaine ancien au club, solide dans sa tête, tire toute l\'équipe ; en changer trop souvent agace le vestiaire. « Donner le brassard » sur sa fiche.',v:'vestiaire:equipe',deja:T=>!!T.brasChoisi},
  {k:'styles',ico:'🎨',titre:'Les évolutions',court:'les évolutions',t:'Une stratégie au palier <b>Rodée</b> peut <b>évoluer</b> : trois façons de la jouer, une à choisir (gratuit ; en changer plus tard coûte un stage tactique). Au palier <b>Parfaite</b>, une seconde évolution. Le choix se fait sur le plan de jeu.',v:'vestiaire:match',cond:T=>typeof spePendantes==='function'&&spePendantes(T).length>0,fin:5,deja:T=>Object.keys((T.strat&&T.strat.spe)||{}).length>0},
  {k:'vente',ico:'💰',titre:'Vendre et échanger',court:'la vente',t:'Un joueur en trop ? Sur sa fiche, <b>« Mettre en vente »</b> à votre prix'+'. En ligue : il part aux enchères à l\'aveugle et vous touchez le prix moins 10 % ; les <b>échanges entre amis</b> se proposent au marché.',v:'vestiaire:equipe',deja:T=>T.joueurs.some(p=>p.enVente)},
  {k:'automatismes',ico:'🤝',titre:'Les automatismes',court:'les automatismes',t:'Deux joueurs qui jouent souvent ensemble finissent par se trouver les yeux fermés. Plus vos titulaires se connaissent tous entre eux, plus l\'équipe est forte : gardez-la ensemble. Rien à régler : ça se voit dans la gazette.'},
  {k:'variantes',ico:'🧩',titre:'Les variantes',court:'les variantes',t:'Au palier <b>Maîtrisée</b>, une famille de plans ouvre ses <b>variantes</b> (le Verrou pour le Mur, la Curée pour le Pressing…), si votre composition les permet. Jouer une variante fait progresser sa famille.',v:'vestiaire:match',cond:T=>Object.keys(FAMILLE_V||{}).some(k=>varianteOuverte(T,k)),fin:6,deja:T=>((T.strat&&T.strat.varLib)||[]).length>0||Object.keys(FAMILLE_V||{}).some(k=>varianteOuverte(T,k))}];
const NVX_K={min:{styles:2,variantes:2}}; /* pas avant le 3e match, même si la condition est déjà remplie */
function nvxCle(){return'wb-nvx:'+((typeof cleNotL==='function'&&cleNotL())||'?')}
function nvxLire(){if(!S)return null;if(!S.enLigue)return S.nvx||null;try{return JSON.parse(localStorage.getItem(nvxCle())||'null')}catch(e){return null}}
function nvxEcrire(o){if(!S)return;if(!S.enLigue){S.nvx=o;return}try{localStorage.setItem(nvxCle(),JSON.stringify(o))}catch(e){}}
/* le numéro du match : journées écoulées depuis la première ouverture (une intersaison compte comme le début de la saison suivante) */
const nvxPos=()=>{if(!S)return[1,0];return S.phase==='inter'?[(S.saison||1)+1,0]:[S.saison||1,S.jour||0]};
function nvxEtat(){if(!S||typeof moiT!=='function')return null;const T=moiT();if(!T)return null;let o=nvxLire();const[s,j]=nvxPos();
  if(!o){o={s,j,ouv:{},vu:0,tout:false};NVX.forEach(N=>{if(N.k==='maitrise'||(N.deja&&N.deja(T)))o.ouv[N.k]=0});o.d=Object.keys(o.ouv).filter(k=>k!=='maitrise');nvxEcrire(o);return o}
  const L=(S.calendrier&&S.calendrier.length)||14,n=Math.max(0,(s-o.s)*L+j-o.j);if(n<=(o.vu||0)&&o.vuS===s)return o;
  let chg=false;NVX.forEach(N=>{if(o.ouv[N.k]==null&&N.deja&&N.deja(T)&&!(N.cond&&n<(NVX_K.min[N.k]||0))){o.ouv[N.k]=n;chg=true}}); /* déjà utilisé entre-temps (ex. un joueur mis en réserve par le coach) */
  for(let m=(o.vu||0)+1;m<=n;m++){if(Object.values(o.ouv).some(x=>x===m))continue;const N=NVX.find(N=>o.ouv[N.k]==null&&m>=(NVX_K.min[N.k]||0)&&(!N.cond||N.cond(T)||m>=(N.fin||0)));if(N){o.ouv[N.k]=m;chg=true}}
  o.vu=n;o.vuS=s;nvxEcrire(o);return o}
function nvxOuvert(k){if(!S||toutAfficher())return true;const o=nvxEtat();return!o||o.tout||o.ouv[k]!=null}
function nvxToutOuvrir(){const o=nvxEtat();if(!o)return;o.tout=true;NVX.forEach(N=>{if(o.ouv[N.k]==null)o.ouv[N.k]=o.vu||0});nvxEcrire(o)}
/* les lignes du courrier : la nouveauté du jour (et celles ouvertes d'office à la mise à jour, en une ligne) */
function nvxCourrier(add){const o=nvxEtat();if(!o||o.tout)return;const n=o.vu||0,T=moiT();
  NVX.filter(N=>o.ouv[N.k]===n&&!(n===0&&(o.d||[]).includes(N.k))).forEach(N=>add('nvx:'+N.k,'Nouveau',N.t,{zone:'semaine',court:'nouveau : '+N.court,ico:'nvx',det:true,
    ligne:'<b>Nouveau : '+esc(N.titre.charAt(0).toLowerCase()+N.titre.slice(1))+'</b>',html:'<p class="cr-p">'+N.t+'</p><div class="ligne-boutons">'+(N.v?'<button class="discret or" data-act="'+(N.v.startsWith('club:')?'vue-club':'sous-vue')+'" data-v="'+(N.v.startsWith('club:')?N.v.slice(5):N.v)+'">Voir</button>':'')+'<button class="lien petit" data-act="nvxTout">Tout montrer d\'un coup</button></div>'}));
  if(n===0&&(o.d||[]).length){const D=NVX.filter(N=>(o.d||[]).includes(N.k));add('nvx:deja','Nouveau','-',{zone:'aussi',ico:'nvx',ligne:'Déjà là pour vous : '+D.map(N=>esc(N.court)).join(', '),html:D.map(N=>'<p class="cr-p"><b>'+esc(N.titre)+'</b> : '+N.t+'</p>').join(''),det:true})}
  const reste=NVX.filter(N=>o.ouv[N.k]==null).length;if(reste)add('nvx:bientot','Bientôt','-',{zone:'aussi',ico:'nvx',ligne:'Encore '+pl(reste,'nouveauté','nouveautés')+' à venir, une par match',html:'<p class="cr-p">Une nouveauté par match : '+NVX.filter(N=>o.ouv[N.k]==null).map(N=>esc(N.court)).join(', ')+'. <button class="lien" data-act="nvxTout">Tout montrer d\'un coup</button></p>',det:true})}
const NOTIONS_BASE=['Titulaires et banc','Postes','Note au poste','Forme','Blessures','Plan de jeu','Consigne','Adversaire et terrain','Vos chances','Entraînement conseillé','Caisse','Classement'];
const minus1=t=>t.charAt(0).toLowerCase()+t.slice(1);
function toutAfficher(){try{return localStorage.getItem('wb-tout')==='1'}catch(e){return false}}
function decSolo(){return!!S&&!!S.decouverte&&!S.multi&&!S.enLigue&&(S.saison||1)===1&&!toutAfficher()}
/* LABO 10/10 (t2) : le même dévoilement en ligue entre amis (première saison, sur cet appareil : l'état de ligue est reconstruit à chaque ouverture,
   donc ce qui est vu est gardé dans le navigateur). Une ligue déjà avancée (7e journée passée, ou saison 2 et plus) voit tout : la vraie ligue n'est pas touchée. */
function cleNotL(){let id='';try{id=(typeof LG!=='undefined'&&LG.L&&(LG.L.id||LG.L.code))||''}catch(e){}return'wb-notionsL:'+(id||(S&&S.nom)||'?')}
function notL(){try{return JSON.parse(localStorage.getItem(cleNotL())||'{}')||{}}catch(e){return{}}}
function ecrireNotL(o){try{localStorage.setItem(cleNotL(),JSON.stringify(o))}catch(e){}}
function decLigueN(){return!!S&&!!S.enLigue&&(S.saison||1)===1&&(S.jour||0)<7&&!toutAfficher()&&!notL().tout}
function decNot(){return decSolo()||decLigueN()}
const notionsDe=()=>S.enLigue?(notL().dec||{}):(S.notions||{}),notionsVuesDe=()=>S.enLigue?(notL().vues||[]):(S.notionsVues||[]);
const NOT_DEC_L={marche:1,staff:1}; /* en ligue « découverte » (réglage du commissaire), ces deux-là sont déjà annoncées par DEC_L */
function notionVue(k){if(!decNot())return true;const N=NOTIONS[k];if(!N)return ouvert(k);if(S.enLigue&&(NOT_DEC_L[k]||k==='marche'))return true;return(S.jour||0)>=N.j||!!notionsDe()[k]}
/* après un match : une règle cachée qui a pesé (≥ 4 points de chances dans « Pourquoi ? ») se dévoile tout de suite */
function declicsNotions(){if(!decSolo())return;const g=S.gazettes&&S.gazettes[S.gazettes.length-1],F=g&&g.pourquoi&&g.pourquoi.fac;if(!F)return;
  Object.keys(NOTIONS).forEach(k=>{const N=NOTIONS[k];if(!N.fac||notionVue(k))return;const f=F.find(x=>x.c===N.fac);if(f&&Math.abs(f.pts||0)>=4){S.notions=S.notions||{};S.notions[k]='declic'}})}
/* la présentation par Barnabus : une notion à la fois, une seule fois */
function notionAPresenter(){if(!decNot())return null;const vus=notionsVuesDe();return Object.keys(NOTIONS).find(k=>notionVue(k)&&!vus.includes(k))||null}
/* LABO 10/10 : l'emplacement du rapport d'éclaireur (tendances de l'adversaire) et du « pourquoi votre plan a marché » ;
   s'affichent seulement si le moteur fournit rapportEclaireur(S,moi,adv) / explicationPlan(S,moi) (texte, HTML ou liste de lignes) */
function lignesDe(x){if(!x)return'';if(Array.isArray(x))return x.length?'<ul class="raisons">'+x.map(l=>'<li>'+(typeof l==='string'?l:esc(l.t||l.texte||''))+'</li>').join('')+'</ul>':'';if(typeof x==='object')return lignesDe(x.lignes||x.L||[x.t||x.texte||'']);return'<p>'+x+'</p>'}
/* LABO 10/10 (t3) : « Régler comme le coach ».
   Consigne et plan viennent de reglagesConseilles (moteur : le stratège d'abord, sinon l'éclaireur) ; avec un stratège, le plan est celui
   de sa ligne « Pour les contrer » (planStratege, la même fonction que l'affichage) : le bouton, le rapport et la roue disent la même chose. */
function planStratege(moi,r){const rp=S.rapport,lu=rp&&rp.tacPrediction&&rp.tacPrediction!=='?'&&!rp.inconnue&&TACTIQUES[rp.tacPrediction]?rp.tacPrediction:null;
  const T0=(r&&r.tendances)||{},tri=Object.keys(T0).sort((a,b)=>T0[b]-T0[a]),pred=lu||tri[0]||null,pc=pred&&!lu?T0[pred]:null;
  /* 17/12 : le graphe complet. Le plan de base disponible qui le bat le plus fort ; à égalité, celui du tour (contreDe), puis l'Équilibré */
  const D=tacDispo(),rg=k=>(k===contreDe(pred)?0:k==='equilibre'?1:2),cs=pred?TACTIQUE_IDS.filter(k=>!TACTIQUES[k].secret&&D.includes(k)&&forceBat(k,pred)>0).sort((a,b)=>forceBat(b,pred)-forceBat(a,pred)||rg(a)-rg(b)):[];
  const c=cs[0]||'equilibre';
  return{pred,lu,pc,c}}
const COURT_CONS=[[/^Ils cognent fort/,'ils cognent fort'],[/^Leurs joueurs sont frêles/,'leurs joueurs sont frêles'],[/^Des durs à cuire/,'des durs à cuire en face'],[/^Sur le papier, vous êtes favoris/,'vous êtes favoris']];
function conseilCoach(){const moi=moiT();let rc=null;try{rc=typeof reglagesConseilles==='function'?reglagesConseilles(S,moi):null}catch(e){rc=null}
  rc=rc||{tactique:'equilibre',consigne:'normal'};let t=rc.tactique||'equilibre',pqT='';
  try{if(niv(moi,'strat')>=0){const ps=planStratege(moi,rapportEclaireur(S,moi));if(ps.c){t=ps.c;pqT=ps.c==='equilibre'?'rien ne contre leur plan sans risque':'il contre leur plan probable'}}else pqT=t==='equilibre'?'rien ne se dégage':'d\'après ce que l\'éclaireur a vu de leur jeu'}catch(e){}
  if(!tacDispo().includes(t)||(TACTIQUES[t]&&TACTIQUES[t].secret&&!connaitTac(moi,t)))t='equilibre';
  let pqC='';if(rc.consSource==='strat')pqC='conseil du stratège';else if(rc.pourquoiCourt)pqC=rc.pourquoiCourt; /* LABO 10/10 (t4) : le libellé court vient du moteur */else if(rc.pourquoi){const m=COURT_CONS.find(([re])=>re.test(rc.pourquoi));pqC=m?m[1]:''}
  return{tactique:t,consigne:rc.consigne||'normal',pqT,pqC,src:rc.consSource||null}}
/* la ligne sous la consigne : le conseil du coach (le même que le bouton), s'il diffère du réglage en cours */
function ligneConseilConsigne(c){try{const cc=conseilCoach();if(!cc.src||cc.consigne===c.consigne)return'';
  return' <span class="m-conseil">'+(cc.src==='strat'?'Votre stratège conseille : ':'L\'éclaireur conseille : ')+cc.consigne+(cc.pqC&&cc.src!=='strat'?' ('+esc(cc.pqC)+')':'')+'. <button class="lien petit" data-act="consigne" data-v="'+cc.consigne+'">Appliquer</button></span>'}catch(e){return''}}
/* un débutant (club neuf) : tant qu'il ne touche ni au plan ni à la consigne, le coach les règle à chaque journée (solo seulement) */
const cleCoach=()=>(S.saison||1)+'-'+(S.jour||0);
function coachDefaut(){try{if(!S||!S.coachAuto||S.enLigue||S.multi||S.phase!=='saison'||S.fini||S.coachJ===cleCoach())return;
  const cc=conseilCoach();S.choix.consigne=cc.consigne;S.choix.tactique=cc.tactique;S.coachJ=cleCoach()}catch(e){}}
function blocEclaireur(moi,adv){let h='';
  /* LABO 10/10 (t2) : l'éclaireur (gratuit) donne des TENDANCES ; le stratège donne la précision : le plan probable chiffré et le conseil,
     qui vise ce plan probable (le même que la ligne « Face à leur… » du plan de jeu : jamais deux lectures qui se contredisent). */
  try{if(typeof rapportEclaireur==='function'){const r=rapportEclaireur(S,moi,adv),brut=r&&Array.isArray(r.lignes)?r.lignes:null;
    if(r&&(brut||lignesDe(r))){const strat=niv(moi,'strat')>=0,precis=/^(Le plus probable|Difficile de dire|Conseil :)/;
      const L=(brut||[]).filter(t=>!precis.test(t));let tete='',c=null,cons='';
      if(strat){const ps=planStratege(moi,r),lu=ps.lu,pred=ps.pred,pc=ps.pc;
        const nomE=k=>connaitTac(moi,k)?nomTacPour(moi,k):'une formation inconnue';
        c=ps.c;
        cons='<p class="ecl-strat"><b>Votre stratège :</b> '+(pred?'ils devraient jouer <b>'+esc(nomE(pred).toLowerCase())+'</b>'+(pc?' ('+pc+' chances sur 100)':lu?' (sa lecture du match)':'')+'. ':'leur plan reste flou. ')
          +(c==='equilibre'&&!(pred&&forceBat('equilibre',pred)>0)?(pred?'Rien de votre roue ne le contre sans risque : l\'Équilibré.':'Dans le doute, l\'Équilibré.'):'Pour les contrer : <b>'+esc(nomTacPour(moi,c))+'</b> (+'+pctFace(c,pred)+' %).')+'</p>';
        tete=pred?'ils devraient jouer '+esc(nomE(pred).toLowerCase())+(c!=='equilibre'?' · conseil : '+esc(nomTacPour(moi,c).toLowerCase()):''):'plan flou'}
      else{tete=pl(L.length,'indice')+' · sans stratège, pas de pronostic';
        cons='<p class="ecl-strat">L\'éclaireur rapporte ce qu\'il a vu, pas ce qu\'ils joueront. <b>Un stratège</b> en tirerait leur plan probable et le plan qui le contre. <button class="lien" data-act="vue-club" data-v="staff">Encadrement</button></p>'}
      const ok=c&&c!==(S.choix.tactique||'equilibre');
      h+='<details class="panneau m-ecl"><summary><span class="t">🔭 Rapport d\'éclaireur</span> <small>'+tete+'</small></summary>'+(brut?lignesDe(L):lignesDe(r))+cons
        +(ok?'<div class="ligne-boutons"><button class="discret or" data-act="tactique" data-v="'+esc(c)+'">Jouer '+esc(nomTacPour(moi,c).toLowerCase())+'</button></div>':'')+'</details>'}}}catch(e){}
  try{const mu=murmureHTML(adv);if(mu)h+='<div class="panneau m-ecl murmure-p">'+mu+'</div>'}catch(e){} /* 19/12 : le don du Casque */
  /* après un match : « votre plan, la semaine dernière » (le bilan privé du moteur, s'il existe) */
  try{const g=(S.gazettes||[])[S.gazettes.length-1],b=g&&g.pourquoi&&g.pourquoi.plan;
    const f=!b&&(typeof explicationPlan==='function'?explicationPlan:null),x=b?'<p><b>'+esc(b.verdict||'')+'</b></p>'+lignesDe(b.lignes||[])+(b.conseil?'<p class="note">'+esc(b.conseil)+'</p>':''):f?lignesDe(f(S,moi)):'';
    if(x&&(S.jour||0)>0)h+='<details class="panneau m-ecl"><summary><span class="t">Votre plan, la semaine dernière</span>'+(b&&b.verdict?' <small>'+esc(b.verdict.toLowerCase().replace(/\.$/,''))+'</small>':'')+'</summary>'+x+'</details>'}catch(e){}
  return h?'<section class="bloc m-eclaireur">'+h+'</section>':''}
/* LABO 10/10 : ce qui est réglé, en une ligne, sous « Jouer la journée » (plan · consigne · titulaires · entraînement) */
function resumePret(){try{const moi=moiT(),c=S.choix||{},T=TACTIQUES[c.tactique||'equilibre'];const n=fmtPlaces(places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp)));
  const m=modeEntr(),aj=aCompleter(moi);return'<small class="pret-res">'+esc(T?nomTacPour(moi,c.tactique||'equilibre'):'Plan')+' · '+(c.consigne||'normal')+' · '+(aj?'<span class="fp-r">'+n+'/'+NB_TIT+(aj.L.length?', le coach complète':'')+'</span>':n+'/'+NB_TIT)+' · entraînement '+(m==='conseil'?'conseillé':m==='repos'?'repos':'à la carte')+'</small>'}catch(e){return''}}
function marquerNotionVue(v){if(!S)return;if(S.enLigue){const o=notL();if(!(o.vues||[]).includes(v)){o.vues=(o.vues||[]).concat(v);ecrireNotL(o)}return}if(!(S.notionsVues||[]).includes(v)){S.notionsVues=(S.notionsVues||[]).concat(v);sauver()}}
function blocNotion(){const k=aideCourante('notion',()=>notionAPresenter(),k=>marquerNotionVue(k));if(!k||!NOTIONS[k])return'';const N=NOTIONS[k],dec=S.notions&&S.notions[k]==='declic'&&N.declic;
  return'<section class="bloc"><div class="bulle-barn notion"><img src="img/guide_barnabus.jpg" alt="" width="40" height="40"><div><b>Barnabus vous présente : '+minus1(N.titre)+'</b><p>'+(dec?'<i>'+N.declic+'</i> ':'')+N.t+'</p><div class="ligne-boutons"><button class="discret or" data-act="notionOk" data-v="'+k+'">Compris</button><button class="lien petit" data-act="toutAfficher">Je connais : tout afficher</button></div></div></div></section>'}
/* ce qui reste caché, en une ligne (pour la carte « Bientôt ») */
function notionsCachees(){if(!decNot())return[];return Object.keys(NOTIONS).filter(k=>!notionVue(k)).map(k=>NOTIONS[k]).concat(DEC_PALIERS.filter(p=>decouv()<p.n).map(p=>({titre:p.titre,j:p.j})))}
/* les chiffres de la liste d'équipe : note, forme, état (par défaut) ou toutes les notes (au choix, sur cet appareil) */
function notesDetaillees(){try{return localStorage.getItem('wb-chiffres')==='tous'}catch(e){return false}}
/* l'indicateur d'état d'un joueur, un seul symbole : la chose la plus urgente */
function etatJ(p){
  if(p.blesse>0)return{c:'bl',s:'✚',t:'Blessé'+(p.sexe==='f'?'e':'')+' : encore '+pl(p.blesse,'match')+' sans jouer.'};
  if(p.suspendu>0)return{c:'bl',s:'⛔',t:'Suspendu'+(p.sexe==='f'?'e':'')+' : encore '+pl(p.suspendu,'match')+'.'};
  if(p.conge>0)return{c:'bl',s:'✈',t:(p.enStage?'En stage':'Absent')+' : encore '+pl(p.conge,'match')+'.'};
  if(p.forme<40)return{c:'f',s:'!',t:'Épuisé'+(p.sexe==='f'?'e':'')+' (forme '+Math.round(p.forme)+') : '+(p.sexe==='f'?'elle':'il')+' joue nettement moins bien et se blesse plus. Repos, ou un remplaçant frais.'};
  if(p.forme<55)return{c:'m',s:'▾',t:'Fatigué'+(p.sexe==='f'?'e':'')+' (forme '+Math.round(p.forme)+') : le repos à l\'entraînement '+(p.sexe==='f'?'la':'le')+' remettra d\'aplomb.'};
  if(p.sj%3===2)return{c:'m',s:'🟨',t:'Deux cartons jaunes : au prochain, '+(p.sexe==='f'?'elle est suspendue':'il est suspendu')+'.'};
  return{c:'b',s:'●',t:'En état de jouer.'}}
/* LABO : en ligue, les amis qui n'ont jamais choisi se voient proposer une fois le mode simple (rien ne change tant qu'ils ne répondent pas) */
function proposerModeSimple(){return'';if(!S||!(S.enLigue||S.multi)||modeSimple())return'';try{if(localStorage.getItem('wb-mode')||localStorage.getItem('wb-astuce-modeSimple'))return''}catch(e){return''}
  return'<section class="bloc"><div class="astuce" role="note"><span><b>Trop de boutons ?</b> Le mode simple ne garde que l\'essentiel : titulaires, entraînement, consigne et plan de jeu. Vous pourrez revenir au mode expert à tout moment.</span><span class="ligne-boutons"><button class="discret or" data-act="modeJeu" data-v="simple">Passer en simple</button><button class="discret" data-act="astuceOk" data-v="modeSimple">Garder tout</button></span></div></section>'}
function modeSimple(){return false; /* LABO (15/12) : un seul mode, l'écran du match replie lui-même les ordres avancés */if(S&&S.decouverte&&!S.multi&&!S.enLigue&&S.saison===1)return!ouvert('ordres');try{return localStorage.getItem('wb-mode')==='simple'}catch(e){return false}}
function choisirMode(m){try{localStorage.setItem('wb-mode',m)}catch(e){}}
function blocModeSimple(c,r){const moi=moiT(),L=tacDispo();let cur=c.tactique||'equilibre';if(!L.includes(cur))cur='equilibre';
  return'<section class="bloc"><div class="panneau choix mode-simple"><div><span class="t">Plan de jeu <button class="lien petit" data-act="guide" data-v="plans">qui bat qui ?</button></span><div class="seg tactiques">'+L.map(k=>'<button data-act="tactique" data-v="'+k+'" aria-pressed="'+(cur===k)+'"'+(TACTIQUES[k].secret?' class="secret"':'')+'>'+TACTIQUES[k].court+(r&&r.tacConseil===k?' ★':'')+'</button>').join('')+'</div><p class="effet">'+esc(TACTIQUES[cur].desc)+'</p></div>'
    +'<p class="note" style="margin:8px 0">Mode simple : le marquage, les ordres aux joueurs, le pot-de-vin et le plan de mi-temps sont cachés, votre équipe joue sans.</p>'
    +(moi.strat&&moi.strat.carnet&&moi.strat.carnet.length?'<p style="margin:0 0 8px"><button class="discret or" data-act="carnet">Album des signatures ('+compteAlbum(moi)+')</button></p>':'')
    +(S.decouverte&&prochainPalier()?'<p class="note prochain-palier" style="margin:0 0 8px"><b>Bientôt :</b> '+minus1(prochainPalier().titre)+', après la '+prochainPalier().j+'e journée.</p><button class="discret" data-act="modeJeu" data-v="expert">Je connais : tout débloquer</button>'
      :((S.saison>1||S.jour>=6)?'<p class="note" style="margin:0 0 8px"><b>Vous maîtrisez les bases.</b> Le mode expert ajoute de quoi viser un joueur adverse, prévoir la mi-temps et choisir une signature.</p>':'')+'<button class="discret or" data-act="modeJeu" data-v="expert">Passer en mode expert</button>')+'</div></section>'}
/* LABO : taille du texte (accessibilité) */
function texteActuel(){try{return localStorage.getItem('wb-texte')||'normal'}catch(e){return'normal'}}
function appliquerTexte(k){const c=document.documentElement.classList;c.remove('texte-grand','texte-tresgrand');if(k==='grand')c.add('texte-grand');if(k==='tresgrand')c.add('texte-tresgrand')}
function blocTexte(){const t=texteActuel();return'<div class="seg"><button data-act="texte" data-v="normal" aria-pressed="'+(t==='normal')+'">Normal</button><button data-act="texte" data-v="grand" aria-pressed="'+(t==='grand')+'">Grand</button><button data-act="texte" data-v="tresgrand" aria-pressed="'+(t==='tresgrand')+'">Très grand</button></div>'}
function blocChoixMode(){const s=modeSimple();return'<div class="seg mode-jeu"><button data-act="modeJeu" data-v="simple" aria-pressed="'+s+'">Simple</button><button data-act="modeJeu" data-v="expert" aria-pressed="'+!s+'">Expert</button></div><p class="note" style="margin:4px 0 0">'+(s?'Simple : l\'essentiel seulement (titulaires, entraînement, consigne, plan de jeu). Idéal pour débuter.':'Expert : tous les réglages (marquage, ordres, pot-de-vin, plan de mi-temps, stages, carnet des schémas).')+'</p>'}
/* LABO 10/10 (t4) : une aide se replie seule une fois vue. Elle reste à l'écran où on l'a découverte (le temps de la lire, ou de toucher « Compris »),
   et ne revient plus dès qu'on change d'écran ou de page. marquer() la note comme vue tout de suite (après l'affichage). */
const AIDES_VUES={};
let visiteCle='',visiteN=0;
function ecranAide(){const c=vue+':'+(sous[vue]||'')+(vue==='gazette'?':'+pageG+':'+(numero<0&&S?(S.gazettes||[]).length:numero):'');if(c!==visiteCle){visiteCle=c;visiteN++}return c+'#'+visiteN}
function aideUneFois(cle,dejaVue,marquer){const ici=ecranAide();if(AIDES_VUES[cle]!==undefined)return AIDES_VUES[cle]===ici;if(dejaVue)return false;AIDES_VUES[cle]=ici;setTimeout(()=>{try{marquer()}catch(e){}},0);return true}
/* une carte de Barnabus à la fois : celle qu'on a sous les yeux reste jusqu'au changement d'écran, puis la suivante (s'il y en a) */
const AIDES_COUR={};
function aideCourante(type,choisir,marquer){const ici=ecranAide(),c=AIDES_COUR[type];if(c&&c.ici===ici)return c.k;const k=choisir();if(k==null){delete AIDES_COUR[type];return null}AIDES_COUR[type]={ici,k};setTimeout(()=>{try{marquer(k)}catch(e){}},0);return k}
/* LABO : petites astuces qui s'affichent une seule fois */
function astuce(cle,texte){let vu=false;try{vu=!!localStorage.getItem('wb-astuce-'+cle)}catch(e){return''}if(!aideUneFois('ast:'+cle,vu,()=>localStorage.setItem('wb-astuce-'+cle,'1')))return'';return'<div class="astuce" role="note"><span>'+svg('ampoule')+' '+texte+'</span><button class="discret" data-act="astuceOk" data-v="'+cle+'">Compris</button></div>'}
/* LABO : composer son équipe au toucher : un joueur, puis un autre, et ils s'échangent */
let selJ=null;
function echangerJ(T,a,b){/* a et b : deux joueurs disponibles ; on échange leurs rôles (titulaire ou place sur le banc) */
  const ia=T.joueurs.indexOf(a),ib=T.joueurs.indexOf(b);
  const ra={t:a.titulaire,b:a.auBanc,r:a.reserve},rb={t:b.titulaire,b:b.auBanc,r:b.reserve};
  a.titulaire=!!rb.t;b.titulaire=!!ra.t;if(rb.b)a.auBanc=true;else delete a.auBanc;if(ra.b)b.auBanc=true;else delete b.auBanc;
  if(rb.r)a.reserve=true;else delete a.reserve;if(ra.r)b.reserve=true;else delete b.reserve; /* 17/12 : la réserve s'échange aussi */
  if(a.titulaire)delete a.auBanc;if(b.titulaire)delete b.auBanc;
  [T.joueurs[ia],T.joueurs[ib]]=[T.joueurs[ib],T.joueurs[ia]];
  /* LABO : un joueur entier qui remplace un rat prend aussi la place d'un second rat (le plus faible sort) */
  const tit=T.joueurs.filter(x=>dispo(x)&&x.titulaire),entre=a.titulaire?a:b;
  while(places(tit)>NB_TIT+EPS_PL){const r=tit.filter(x=>x!==entre&&x.race==='rat').sort((x,y)=>puissance(x)-puissance(y))[0]||tit.filter(x=>x!==entre).sort((x,y)=>puissance(x)-puissance(y))[0];if(!r)break;r.titulaire=false;r.auBanc=true;tit.splice(tit.indexOf(r),1);compoMsg=r.nom+' sort aussi : un joueur entier prend la place de deux rats.'}}
function choisirJ(id){const moi=moiT(),p=moi.joueurs.find(x=>x.id===id);if(!p)return;
  if(selJ===null||selJ===id){selJ=selJ===id?null:id;Son.jouer('bascule');return}
  const a=moi.joueurs.find(x=>x.id===selJ);if(!a){selJ=id;return}
  if(!dispo(a)||!dispo(p)){selJ=id;return}
  const{tit}=onzeDe(moi);const surT=x=>tit.includes(x);
  if(surT(a)&&surT(p)&&a.titulaire&&p.titulaire){selJ=id;return}/* deux titulaires : rien à échanger, on change juste de joueur */
  /* un remplaçant automatique (en pointillé) compte comme un joueur du banc qui entrerait */
  if(surT(a)&&!a.titulaire)a.titulaire=true;if(surT(p)&&!p.titulaire)p.titulaire=true;
  echangerJ(moi,a,p);selJ=null;Son.jouer('confirme')}
/* LABO : les offres d'autres clubs, en début de saison (carrière d'entraîneur, solo) */
function blocOffresClub(){const O=S.offresClub;if(!O||O.saison!==S.saison||S.jour>0||S.enLigue)return'';
  return'<section class="bloc"><div class="panneau offres-club"><span class="t">Le téléphone sonne</span><p class="note" style="margin:4px 0 8px">D\'autres présidents veulent de vous. Vous partiriez avec votre encadrement, votre carnet de schémas, votre maîtrise et votre palmarès ; le club garde ses joueurs et sa caisse. Offres valables jusqu\'au premier match.</p>'
    +O.liste.map(o=>{const T=S.teams.find(x=>x.id===o.id);if(!T)return'';const n=T.joueurs.filter(p=>p.leg).length;
      return'<div class="offre-club" style="--c:'+T.couleur+'"><b>'+esc(T.nom)+'</b><span>'+(o.type==='ambition'?'Un club plus fort, qui vise le haut du tableau.':'Un club en détresse : mission sauvetage, prime de '+o.prime+' po à la signature.')+' Caisse : '+T.or+' po · effectif : '+T.joueurs.length+' joueurs'+(n?' dont '+pl(n,'légende'):'')+'.</span><div class="ligne-boutons"><button class="discret" data-act="club" data-id="'+T.id+'">Observer</button><button class="discret or" data-act="offreClub" data-id="'+T.id+'">Signer</button></div></div>'}).join('')
    +'<button class="discret" data-act="resterClub">Rester fidèle à mon club</button></div></section>'}
/* volumes de la musique et des bruitages */
function curseursSon(){const c=(k,l)=>'<label class="vol">'+l+' <input type="range" min="0" max="100" step="5" data-vol="'+k+'" value="'+(Son.reg[k]??100)+'" aria-label="Volume : '+l.toLowerCase()+'"><output>'+(Son.reg[k]??100)+' %</output></label>';
  return'<div class="vols">'+c('volM','Musique')+c('volS','Bruitages')+'</div>'
    +'<p class="note" style="margin:10px 0 4px">Bruit des boutons (touchez pour écouter) :</p><div class="seg clics">'+Object.entries(Son.CLICS_NOMS).map(([k,l])=>'<button data-act="clicSon" data-v="'+k+'" aria-pressed="'+((Son.reg.clic||'ancien')===k)+'">'+l+'</button>').join('')+'</div>'}
document.addEventListener('input',ev=>{const b=ev.target;if(!b||!b.dataset||!b.dataset.vol)return;Son.volume(b.dataset.vol,b.value);const o=b.nextElementSibling;if(o)o.textContent=b.value+' %'});
document.addEventListener('change',ev=>{const b=ev.target;if(b&&b.dataset&&b.dataset.vol==='volS')Son.jouer('piece')});
function ligneJ(p,mode,rang,nb){
  const moi=moiT(),out=!dispo(p),tit=p.titulaire&&!out;
  const st=(l,k)=>{const r=rangStat(p,k);return'<span class="r'+r+'"'+aide(AIDE[l]+' Pour un '+p.poste.toLowerCase()+', c\'est la note '+RANG_NOM[r]+'. Plafond : '+(p.mystere?'inconnu':p.cap[k])+'.')+'>'+l+(RANG_MARQ[r]?'<i>'+RANG_MARQ[r]+'</i>':'')+' <b>'+p[k]+'</b>'+(p[k]>=p.cap[k]?'<em>MAX</em>':'')+'</span>'};const vp='<span class="vp"'+aide(AIDE.poste)+'>POSTE <b>'+notePoste(p)+'</b></span>';
  let d='';
  if(mode==='equipe'){
    d='<button class="mini'+(tit?' on':'')+'" data-act="titulaire" data-id="'+p.id+'" aria-pressed="'+tit+'" '+(out?'disabled':'')+' title="'+esc(AIDE.titulaire)+'">'+(out?(p.blesse>0?'Soins':'Tribune'):tit?'Titulaire':rang===0?'Auto':'Banc '+rang)+'</button>';
    if(!out&&!tit&&rang>0)d+='<div class="ordre"><button data-act="monter" data-id="'+p.id+'" aria-label="Plus tôt" '+(rang<=1?'disabled':'')+'>▲</button><button data-act="descendre" data-id="'+p.id+'" aria-label="Plus tard" '+(rang>=nb?'disabled':'')+'>▼</button></div>';
  }else if(mode==='sel'){
    d=out?'<span class="note" style="margin:0">'+(p.blesse>0?'Aux soins':'En tribune')+'</span>':'<button class="mini'+(tit?' on':'')+'" data-act="titulaire" data-id="'+p.id+'" aria-pressed="'+tit+'">'+(tit?'Au banc':'Titulaire')+'</button>';
    d+='<button class="mini" data-act="fiche" data-id="'+p.id+'">Fiche</button>';
  }else if(mode==='entr'){
    d=p.blesse>0?'<span class="note" style="margin:0">Aux soins</span>':'<div class="entr-mini">'+Object.keys(ENTR).map(k=>'<button data-act="entr" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(p.entr===k)+'"'+(k===conseilEntr(p)?' class="conseil"':'')+' title="'+esc((k===conseilEntr(p)?'Conseillé. ':'')+AIDE[k]+(k!=='repos'&&p[k]>=p.cap[k]?' Plafond atteint.':''))+'"'+(k!=='repos'&&p[k]>=p.cap[k]?' disabled data-max="1"':'')+'>'+(k==='repos'?'Rep.':ENTR[k].court)+(k!=='repos'&&p[k]>=p.cap[k]?'<small>MAX</small>':'')+'</button>').join('')+'</div>';
  }
  const vign='<button class="lj-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" style="--c:'+moi.couleur+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"><span>'+POSTES[p.poste].court+'</span></button>';
  /* LABO : le stage individuel, en petite case sous la vignette (onglet Entraînement, mode expert) */
  const stg=mode==='entr'&&!modeSimple()&&!p.temp&&!p.pret?(p.enStage?'<span class="stage-btn en">En stage</span>':p.stageS===S.saison?'<span class="stage-btn fait" title="Un seul stage par joueur et par saison">Stage fait</span>':'<button class="stage-btn" data-act="stageVu" data-id="'+p.id+'" title="Envoyer ce joueur en stage individuel" aria-label="Envoyer en stage">+ stage</button>'):'';
  return'<div class="lj'+(out?' out':'')+(tit&&mode==='equipe'?' tit':'')+(p.leg?' leg':'')+'">'+(stg?'<div class="lj-gauche">'+vign+stg+'</div>':vign)
    +'<div class="lj-c"><button class="nom" data-act="fiche" data-id="'+p.id+'">'+esc(p.nom)+'</button>'+pastillePlace(p,mode)+'<span class="age"'+aide(etapeAge(p.age||25)[1]+' : '+etapeAge(p.age||25)[2]+'.')+'>'+ageCourt(p)+'</span>'
    +'<div class="lj-s">'+vp+st('FOR','f')+st('VIT','v')+st('ADR','t')+'<span'+aide('Spécialité '+SPECIALITES[p.race].nom+' : '+effetSpe(p))+'>SPÉ <b>'+(p.sp||0)+'</b></span><span class="fo '+(p.forme>=65?'b':p.forme>=40?'m':'f')+'"'+aide(AIDE.Forme)+'>FORME <b>'+Math.round(p.forme)+'</b></span></div>'
    +'<div class="lj-f"'+aide(AIDE.Forme)+'><i class="'+(p.forme>=65?'b':p.forme>=40?'m':'f')+'" style="width:'+Math.round(p.forme)+'%"></i></div>'
    +'<div class="puces"><span class="puce peuple"'+aide((RACES[p.race]||{}).atout||'')+'>'+esc(nomPeuple(p))+'</span>'+pucesC(p)+pucesCarriere(p)+pucesCache(p)+'</div></div><div class="lj-d">'+d+'</div></div>';
}
function resumeEtats(T){
  const{tit}=onzeDe(T);const actifs=etatsDe(T,tit);const n=compterPostes(T.id===0?T.joueurs.filter(p=>dispo(p)&&p.titulaire):tit);
  {/* LABO (15/12) : un seul chiffre net, les deux états qui pèsent le plus ; le détail s'ouvre d'un geste */
    let A=1,D=1;actifs.forEach(e=>{A*=e.att||1;D*=e.def||1});const poids=e=>Math.abs((e.att||1)-1)+Math.abs((e.def||1)-1)+(e.style?.05:0);
    const top=actifs.slice().sort((a,b)=>poids(b)-poids(a)).slice(0,2),cl=x=>x>1.001?'fp-v':x<.999?'fp-r':'';
    return'<div class="vest-net"><span class="t">Bonus d\'équipe</span>'+(actifs.length?'<b class="'+cl(A)+'">'+pctF(A)+' en attaque</b> · <b class="'+cl(D)+'">'+pctF(D)+' en défense</b>':'<span class="note" style="margin:0">aucun bonus pour l\'instant</span>')+'</div>'
      +(top.length?'<div class="etats">'+top.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'. Condition : '+e.cond+'.')+'>'+e.nom+'</span>').join('')+(actifs.length>2?'<span class="note" style="margin:0 0 0 4px">+ '+(actifs.length-2)+'</span>':'')+'</div>':'')
      +'<details class="regles vest-det"><summary>Le détail</summary>'+resumeEtatsDetail(tit,actifs,n)+'</details>'}
  return resumeEtatsDetail(tit,actifs,n)}
function resumeEtatsDetail(tit,actifs,n){
  return famillesHTML(actifs)+schemaLiens(tit,actifs)+'<div class="equilibre"'+aide('Le nombre de titulaires à chaque poste. En rouge : un poste vide, qui coûte un malus.')+'>'+POSTE_IDS.map(po=>'<div class="'+(n[po]||po==='Pilier'||po==='Magicien'||po==='Trois-quarts'||couvertTQ(tit,po)||n.Cogneur>=5||n.Coureur>=4||n.Passeur>=4?'':'manque')+'"><b>'+n[po]+'</b><span>'+POSTES[po].pl+(po==='Trois-quarts'&&n[po]?' <small>'+rolesTQTexte(tit)+'</small>':'')+'</span></div>').join('')+'</div>'
    +'<div class="etats">'+(actifs.length?actifs.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'. Condition : '+e.cond+'.')+'>'+e.nom+'</span>').join(''):'<span class="note" style="margin:0">Aucun bonus d\'équipe actif.</span>')+'</div>';
}
/* LABO : composition en deux listes, « En jeu » et « Banc » ; chaque joueur sur une ligne avec toutes ses notes ;
   on le fait passer d'une liste à l'autre d'une touche (flèche) ou en le glissant par sa poignée ⠿ */
/* LABO : les pastilles de ce qui rend un joueur spécial (pouvoir, trait, spécialité, capacité…), en petit sous son nom */
const ICO_SPE={halfelin:'🥧',orque:'✊',gobelin:'💣',elfe:'💨',elfenoir:'🗡',nain:'⛨',humain:'⚑',mastodonte:'⛰',chaos:'✺'};
function pucesMini(p){const Q=(cl,txt,t)=>'<span class="pm '+cl+'"'+aide(t)+'>'+txt+'</span>';const D=notesDetaillees(),TR=notionVue('traits');let h=p.poste==='Magicien'?Q('mage','🪄','Magicien : lance des sorts pendant le match'):'';
  if(D&&p.blesse>0)h+=Q('al','✚ '+pl(p.blesse,'match'),'Blessé : encore '+pl(p.blesse,'match')+' sans jouer');if(D&&p.suspendu>0)h+=Q('al','Suspendu '+pl(p.suspendu,'match'),'Suspendu : encore '+pl(p.suspendu,'match'));if(D&&p.conge>0)h+=Q('al','Absent '+pl(p.conge,'match'),(p.enStage?'En stage':'Absent')+' : encore '+pl(p.conge,'match'));
  if(D&&p.age)h+=Q('age',p.age+' ans',p.age>=30?'Vétéran : il déclinera bientôt':p.age<=21?'Jeune : il progresse encore':'Âge');
  if(p.leg){const L=(legendeDe(p.leg)||legMaison(p)),v=pvVu(L.pv,p);h+=Q('leg','✦ '+esc(v.nom),'Légende. '+v.nom+' : '+v.desc)}
  else if(p.etoiles)h+=Q('et','★'.repeat(p.etoiles),'Étoiles de carrière');
  if(TR&&p.trait&&p.trait!=='aucun'&&TRAITS[p.trait])h+=Q('tr',esc(TRAITS[p.trait].nom),TRAITS[p.trait].nom+' : '+(TRAITS[p.trait].desc||''));
  if(TR&&(p.sp||0)>=25&&SPECIALITES[p.race])h+=Q('sp',(ICO_SPE[p.race]||'◆')+' '+esc(SPECIALITES[p.race].nom),SPECIALITES[p.race].nom+' niveau '+NIV_SPE(p.sp)+' : '+SPECIALITES[p.race].desc);
  if(TR&&p.don&&DONS[p.don])h+=Q('don','✚ '+esc(DONS[p.don].nom),DONS[p.don].nom+' : '+DONS[p.don].desc);
  if(D&&p.sj%3)h+=Q('ja','🟨 '+p.sj%3,'Cartons jaunes : suspendu au troisième');
  if(p.veteran)h+=Q('tr','Vétéran','Vétéran sorti de sa retraite');if(p.ressuscite)h+=Q('ga','Ressuscité','Ressuscité par Krom (saison '+p.ressuscite.s+') : mort au combat, relevé en squelette');if(p.mercenaire)h+=p.mythe?Q('ga','Mythique','Joueur mythique : un seul match, et personne ne meurt sous sa garde'):Q('al','Mercenaire','Ne joue qu\'un match');if(p.pret)h+=Q('al','Prêté','Prêté pour un seul match');if(p.jeune&&!p.saisons)h+=Q('ga','Recrue','Jeune recrue');
  return h?'<span class="rj-puces">'+h+'</span>':''}
function ligneCompo(p,zone,rang,B){const out=!dispo(p),fo=p.forme>=65?'b':p.forme>=40?'m':'f';
  const c=(k,v)=>'<span class="rc-s r'+rangStat(p,k)+'">'+v+'</span>';
  return'<div class="rj'+(out?' out':'')+(flashJ.includes(p.id)?' bouge':'')+'" data-id="'+p.id+'" data-zone="'+zone+'">'
    +(out?'<span class="poignee vide"></span>':'<span class="poignee" data-id="'+p.id+'" aria-label="Glisser '+esc(p.nom)+'">⠿</span>')
    +'<button class="rj-img '+cad(p)+(brille(p)?' brille':'')+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"'+(p.blesse>0?' title="Blessé : encore '+pl(p.blesse,'match')+'"':p.suspendu>0?' title="Suspendu : encore '+pl(p.suspendu,'match')+'"':'')+'><span class="rj-clip"><img alt="" src="'+img(p.race,p.tete)+'">'+(out?'<span class="bandeau-bl'+(p.blesse>0?'':' susp')+'">'+(p.blesse>0?'Blessé':'Suspendu')+'</span>':'')+'</span></button>'
    +'<button class="rj-nom" data-act="fiche" data-id="'+p.id+'"><b>'+badgeBras(p,B)+esc(p.nom.split(' ')[0])+'</b><small>'+(rang&&!out?'<em class="rj-rang">#'+rang+'</em> ':'')+'<span class="rj-pc">'+POSTES[p.poste].court+' · </span>'+(out?(p.blesse>0?'soins '+p.blesse+' j':'tribune'):'<span class="rj-peuple">'+esc(nomPeuple(p))+'</span>')+'</small></button>'
    +'<span class="rj-poste p-'+p.poste.toLowerCase()+'">'+p.poste+'</span><span class="rc-s rc-p"'+aide(AIDE.poste)+'>'+notePoste(p)+'</span>'+(notesDetaillees()?c('f',p.f)+c('v',p.v)+c('t',p.t)+'<span class="rc-s">'+(p.sp||0)+'</span>':'')+'<span class="rc-s rc-fo '+fo+'"'+aide(AIDE.Forme)+'>'+Math.round(p.forme)+'</span>'+(notesDetaillees()?'':(()=>{const e=etatJ(p);return'<span class="rc-s rc-et e-'+e.c+'"'+aide(e.t)+'>'+e.s+'</span>'})())
    +(out&&zone!=='reserve'?'<span class="rj-b"></span>':'<button class="rj-b" data-act="basculeJ" data-id="'+p.id+'" aria-label="'+(zone==='jeu'?'Mettre au banc':zone==='reserve'?'Remonter au banc':'Faire entrer')+'">'+(zone==='jeu'?'▼':'▲')+'</button>')+pucesMini(p)+'</div>'}
const enteteCompo0='<div class="rj rj-tete" aria-hidden="true"><span></span><span></span><span></span><span class="rj-poste"></span><span class="rc-s">Poste</span><span class="rc-s">FOR</span><span class="rc-s">VIT</span><span class="rc-s">ADR</span><span class="rc-s">SPÉ</span><span class="rc-s">Forme</span><span></span></div>';
/* LABO 10/10 : par défaut, trois repères par joueur (note au poste, forme, état) ; les quatre notes sur la fiche ou d'un geste */
const enteteCompo3='<div class="rj rj-tete"><span></span><span></span><span></span><span class="rj-poste"></span><span class="rc-s"'+aide(AIDE.poste)+'>Note</span><span class="rc-s"'+aide(AIDE.Forme)+'>Forme</span><span class="rc-s"'+aide('État : ● en état de jouer · ▾ fatigué · ! épuisé · 🟨 menacé de suspension · ✚ blessé · ⛔ suspendu · ✈ absent. Touchez le symbole d\'un joueur pour le détail.')+'>État</span><span></span></div>';
function enteteCompoH(){return notesDetaillees()?enteteCompo0:enteteCompo3}
function ongletEquipe(){
  const moi=moiT();const desc=rangerReserve(moi);if(desc.length&&!compoMsg)compoMsg='Banc complet ('+BANC_MAX+' au plus) : '+desc.map(p=>esc(p.nom.split(' ')[0])).join(', ')+' '+(desc.length>1?'passent':'passe')+' en réserve.';const vrais=moi.joueurs.filter(p=>!p.temp);
  const jeu=vrais.filter(p=>dispo(p)&&p.titulaire),banc=vrais.filter(p=>dispo(p)&&!p.titulaire&&!p.reserve),out=vrais.filter(p=>!dispo(p)&&!p.reserve),rsv=vrais.filter(p=>p.reserve&&!p.titulaire);
  let h='<section class="bloc"><div class="compo-barre"><button class="discret or" data-act="auto">Compo du coach</button>'+(annulCompo?'<button class="discret" data-act="annulCompo">↶ Annuler</button>':'')+'<button class="discret" data-act="guide" data-v="compo">Conseils</button>'+(notionVue('notes')?'<button class="discret" data-act="chiffres" data-v="'+(notesDetaillees()?'simple':'tous')+'" aria-pressed="'+notesDetaillees()+'">'+(notesDetaillees()?'Notes simples':'Notes détaillées')+'</button>':'')+'</div>';
  h+='<div class="compo-liste'+(notesDetaillees()?'':' trois')+'">';
  const B=brasAffiche(moi);
  h+='<div class="zone zone-jeu"><div class="zone-t">En jeu '+((qm('Touchez ▲ ou ▼ pour faire entrer ou sortir un joueur, ou glissez-le par sa poignée ⠿ (aussi pour changer l\'ordre). Le joueur EN TÊTE de la liste porte le brassard de capitaine (C) : glissez-en un autre en haut pour le changer. Touchez son portrait pour sa fiche.')+' '))+'<b class="'+(Math.abs(places(jeu)-NB_TIT)<EPS_PL?'ok':'')+'">'+fmtPlaces(places(jeu))+' / '+NB_TIT+'</b></div>'+enteteCompoH()
    +(jeu.length?enTeteCapitaine(moi.ordreLibre?jeu:jeu.sort((a,b)=>POSTE_IDS.indexOf(a.poste)-POSTE_IDS.indexOf(b.poste)),moi).map(p=>ligneCompo(p,'jeu',0,B)).join(''):'<p class="zone-vide">Personne : glissez des joueurs ici, ou touchez ▲.</p>')+'</div>';
  if(compoMsg)h+='<p class="compo-msg">'+compoMsg+'</p>';
  else if(places(jeu)<NB_TIT-EPS_PL&&S.phase!=='inter')h+='<p class="compo-msg doux">'+(NB_TIT-places(jeu)<1-EPS_PL?'Une demi-place vide (assez pour un rat)':pl(Math.round((NB_TIT-places(jeu))*2)/2,'place vide','places vides').replace('.',','))+' : '+(banc.length?entrantsAuto(moi):'des stagiaires compléteront.')+'</p>';
  compoMsg='';
  h+='<div class="zone zone-banc"><div class="zone-t">Banc <small>dans l\'ordre d\'entrée, '+BANC_MAX+' au plus</small> <b class="'+(banc.length+out.filter(p=>!p.titulaire).length<=BANC_MAX?'ok':'')+'">'+(banc.length+out.filter(p=>!p.titulaire).length)+' / '+BANC_MAX+'</b></div>'
    +(banc.length||out.length?banc.map((p,i)=>ligneCompo(p,'banc',i+1,B)).join('')+out.map(p=>ligneCompo(p,'banc',0,B)).join(''):'<p class="zone-vide">Personne sur le banc.</p>')+'</div>';
  if(nvxOuvert('reserve')||rsv.length)h+='<div class="zone zone-reserve"><div class="zone-t">Réserve '+qm('La réserve ('+RESERVE_MAX+' au plus) ne joue pas le match et n\'entre jamais en remplacement : seul le banc remplace. Elle n\'apporte aucun bonus d\'équipe, mais s\'entraîne avec tout le monde et touche son salaire. Trop longtemps sans jouer, un joueur râle.')+' <b class="ok">'+rsv.length+' / '+RESERVE_MAX+'</b></div>'
    +(rsv.length?rsv.map(p=>ligneCompo(p,'reserve',0,B)).join(''):'<p class="zone-vide">Réserve vide ('+MAX_EFFECTIF+' joueurs au plus dans l\'effectif).</p>')+'</div>';
  h+='</div>'+blocAttente(moi)+('');
  if(S.phase==='saison'){const ae=alerteEffectif();if(ae)h+='<p class="note alerte alerte-eff">'+ae.t+' <span class="ligne-boutons">'+ae.b+'</span></p>'}
  if(notionVue('etats'))h+='<div class="panneau compact">'+resumeEtats(moi)+'</div>';
  return h+'</section>';
}
/* LABO (15/12) : la place en attente */
function blocAttente(T){const p=attenteDe(S,T);if(!p)return'';
  return'<div class="attente"><div class="zone-t">En attente <small>1 place, hors de l\'équipe</small></div><div class="att-l">'+vignette(p,'#7a6650')+'<div style="min-width:0"><button class="nom" data-act="fiche-att">'+esc(p.nom)+'</button><div class="note" style="margin:2px 0 0">'+p.poste+' · '+esc(nomPeuple(p))+' · '+notePoste(p)+' au poste</div></div></div>'
    +'<p class="note">'+(p.sexe==='f'?'Elle vous est réservée':'Il vous est réservé')+', sans salaire, aussi longtemps qu\'il le faut. Dès qu\'une place se libère dans l\'effectif (renvoi, vente, départ…), '+(p.sexe==='f'?'elle':'il')+' rejoint l\'équipe. Tant que cette place est prise, vous ne pouvez plus recruter avec un effectif complet.</p>'
    +'<button class="lien petit" data-act="attente-renoncer">Le laisser partir</button></div>'}
/* LABO : qui entrera tout seul au coup d'envoi (même poste que l'absent, jamais un rival si on peut l'éviter) */
function entrantsAuto(T){const A=onzeDe(T).tit.filter(p=>!p.titulaire&&!p.temp);if(!A.length)return'les premiers du banc compléteront.';
  const N=A.map(p=>'<b>'+esc(p.nom.split(' ')[0])+'</b>');
  return(N.length>1?N.slice(0,-1).join(', ')+' et '+N[N.length-1]+' entreront':N[0]+' entrera')+' au coup d\'envoi '+qm('Le premier du banc au même poste que l\'absent si possible, et jamais un rival de vos titulaires quand on peut l\'éviter.')}
/* LABO : l'entraînement compact. Deux lignes par joueur : portrait, nom, forme, stage ; puis cinq boutons qui montrent la note travaillée. */
let entrAide=false;
/* LABO (15/12) : l'entraînement en un seul choix (conseillé / tout au repos / au cas par cas) */
const modeEntr=()=>{const m=G(S,moiT()).entrMode||'conseil';return m==='conseil'||m==='repos'?m:'libre'};
const TXT_MODE_ENTR={conseil:'Le coach décide pour chacun, à chaque journée : rien à faire.',
  repos:'Tout le monde récupère, cette journée seulement.',
  libre:'Vous choisissez pour chaque joueur ; c\'est gardé d\'une semaine à l\'autre.'};
function ongletEntr(){
  {const m=modeEntr();
    return'<section class="bloc e-mode"><div class="seg">'+[['conseil','Conseillé'],['repos','Tout au repos'],['libre','Au cas par cas']].filter(x=>x[0]!=='libre'||notionVue('notes')||m==='libre').map(([k,l])=>'<button data-act="entrMode" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+l+'</button>').join('')+'</div></section>'+(m==='libre'?ongletEntrDetail(true):ongletEntrCompact(m))}
  return ongletEntrDetail()}
/* LABO 10/10 : en « Conseillé » ou « Tout au repos », rien à décider : une ligne par joueur (forme et ce qu'il travaille), le détail en « Au cas par cas » */
/* 18/12 (Juju) : dans l'Entraînement, qui est prévu pour le match : titulaires (la feuille de match réelle, onzeDe), banc, réserve, aux soins ;
   la liste suit cet ordre, une étiquette sur chaque joueur, mêmes teintes que la composition */
const GRP_ENTR=[['tit','Titulaire','Sur le terrain'],['banc','Banc','Sur le banc'],['res','Réserve','En réserve'],['hors','Tribune','En tribune'],['abs','Absent','Absents ce soir'],['soins','Soins','Aux soins']];
function groupesEntr(moi,L){const o=onzeDe(moi),tit=new Set(o.tit.map(p=>p.id)),banc=new Set(o.reste.map(p=>p.id));
  const g=p=>p.blesse>0?'soins':!dispo(p)?'abs':tit.has(p.id)?'tit':p.reserve?'res':banc.has(p.id)?'banc':'hors',pos=p=>POSTE_IDS.indexOf(p.poste);
  return GRP_ENTR.map(([k,lib,titre])=>({k,lib,titre,L:L.filter(p=>g(p)===k).sort((a,b)=>pos(a)-pos(b))})).filter(x=>x.L.length)}
const etiqEntr=(k,lib)=>'<span class="e-role r-'+k+'">'+lib+'</span>';
const teteGrp=(x)=>'<div class="e-grp r-'+x.k+'"><span>'+x.titre+'</span><small>'+x.L.length+'</small></div>';
function ongletEntrCompact(m){const moi=moiT();
  const L=moi.joueurs.filter(p=>!p.temp);
  const nR=L.filter(p=>p.blesse<=0&&p.entr==='repos').length;
  return'<section class="bloc"><p class="note" style="margin:0 0 8px">'+TXT_MODE_ENTR[m]+(m==='conseil'?' Cette semaine : <b>'+pl(nR,'joueur')+' au repos</b>, les autres travaillent.':'')+'</p><div class="e-liste e-compacte">'+groupesEntr(moi,L).map(x=>teteGrp(x)+x.L.map(p=>{const out=p.blesse>0,fo=Math.round(p.forme),fc=fo>=65?'b':fo>=40?'m':'f',k=p.entr||'repos';
    return'<div class="e-j e-c1 g-'+x.k+(out?' out':'')+'"><button class="e-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"></button>'
      +'<b class="e-nom">'+esc(p.nom.split(' ')[0])+etiqEntr(x.k,x.lib)+'</b><span class="e-po"'+aide(p.poste)+'>'+POSTES[p.poste].court+'</span><span class="e-fo"'+aide(AIDE.Forme)+'><i class="'+fc+'" style="width:'+fo+'%"></i></span><span class="e-fon '+fc+'"'+aide(AIDE.Forme)+'>'+fo+'</span>'
      +'<span class="e-tr'+(out?' soins':k==='repos'?' rep':'')+'"'+aide(out?'Aux soins encore '+pl(p.blesse,'match')+'.':AIDE[k]||'')+'>'+(out?'Soins':k==='repos'?'Repos':(ENTR[k]||{}).court||k)+'</span></div>'}).join('')).join('')+'</div></section>'}
function ongletEntrDetail(tous){
  const moi=moiT();
  return(tous?'<section class="bloc e-tete"><div class="e-tous"><span class="t">Tous</span><div class="seg">'+Object.keys(ENTR).filter(k=>k!=='repos').map(k=>'<button data-act="entr-tous" data-v="'+k+'">'+ENTR[k].court+'</button>').join('')+'</div></div></section>':'')+'<section class="bloc"><div class="e-liste">'+groupesEntr(moi,moi.joueurs).map(x=>teteGrp(x)+x.L.map(p=>ligneEntr(p,x)).join('')).join('')+'</div></section>';
  let h='<section class="bloc e-tete"><div class="e-tous"><span class="t">Tous</span><div class="seg">'+Object.keys(ENTR).map(k=>'<button data-act="entr-tous" data-v="'+k+'">'+(k==='repos'?'Repos':ENTR[k].court)+'</button>').join('')+'</div></div>'
    +'<div class="e-actions"><button class="m-et" data-act="repos-fatigues">'+picto('sablier',15)+'<span>Reposer les fatigués <b>(forme &lt; 55)</b></span></button><button class="m-et'+(entrAide?' on':'')+'" data-act="entrAide">'+picto('plume',15)+'<span>Comment ça marche</span></button></div>'
    +(entrAide?'<p class="note e-aide"><b>Repos</b> : la forme remonte. <b>FOR, VIT, ADR, SPÉ</b> : la note progresse, mais le joueur se fatigue. Règle simple : sous 55 de forme, repos. Le point doré marque le conseil du coach. Le choix est gardé d\'une semaine à l\'autre. Touchez un portrait pour la fiche du joueur.</p>':'')+'</section>';
  h+='<section class="bloc"><div class="e-liste">'+groupesEntr(moi,moi.joueurs).map(x=>teteGrp(x)+x.L.map(p=>ligneEntr(p,x)).join('')).join('')+'</div></section>';
  return h}
function ligneEntr(p,grp){const out=p.blesse>0,fo=Math.round(p.forme),fc=fo>=65?'b':fo>=40?'m':'f',cons=conseilEntr(p);
  const stg=!modeSimple()&&ouvert('ordres')&&!p.temp&&!p.pret?(p.enStage?'<span class="stage-btn en">En stage</span>':p.stageS===S.saison?'<span class="stage-btn fait">Stage fait</span>':'<button class="stage-btn" data-act="stageVu" data-id="'+p.id+'" aria-label="Envoyer en stage">+ stage</button>'):'';
  const btn=k=>{const max=k!=='repos'&&p[k]>=p.cap[k],val=k==='repos'?'':(k==='sp'?(p.sp||0):p[k]);
    return'<button data-act="entr" data-id="'+p.id+'" data-v="'+k+'" aria-pressed="'+(p.entr===k)+'"'+(max?' disabled':'')+' title="'+esc((k===cons?'Conseillé. ':'')+AIDE[k]+(max?' Plafond atteint.':''))+'">'+(k===cons?'<i class="e-cons" aria-label="conseillé"></i>':'')+'<span>'+(k==='repos'?'Repos':ENTR[k].court)+'</span>'+(k==='repos'?'':'<b>'+(max?'MAX':val)+'</b>')+'</button>'};
  return'<div class="e-j'+(grp?' g-'+grp.k:'')+(out?' out':'')+'"><button class="e-img '+cad(p)+'" data-act="fiche" data-id="'+p.id+'" aria-label="Fiche de '+esc(p.nom)+'"><img alt="" src="'+img(p.race,p.tete)+'"></button>'
    +'<div class="e-c"><div class="e-l1"><b class="e-nom">'+esc(p.nom.split(' ')[0])+'</b>'+(grp?etiqEntr(grp.k,grp.lib):'')+'<span class="e-po"'+aide(p.poste)+'>'+POSTES[p.poste].court+'</span><span class="e-fo"><i class="'+fc+'" style="width:'+fo+'%"></i></span><span class="e-fon '+fc+'">'+fo+'</span>'+stg+'</div>'
    +(out?'<div class="e-out">Aux soins encore '+pl(p.blesse,'match')+'</div>':'<div class="seg e-btns">'+Object.keys(ENTR).map(btn).join('')+'</div>')+'</div></div>'}
/* En ligue : le carnet de Barnabus, quand il a géré le club pendant votre absence. « Merci Barnabus » le range (sur cet appareil). */
function signCarnet(){const B=S.barnabus||[];return B.length+':'+(B[B.length-1]||'').length}
function carnetBarnabusHTML(){const B=S.enLigue&&S.barnabus;if(!B||!B.length)return'';
  try{if(localStorage.getItem('wb-carnet')===signCarnet())return''}catch(e){}
  return'<section class="bloc"><div class="panneau carnet-barnabus"><div class="tuto-qui"><img src="img/guide_barnabus.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>intendant du club, ancien pilier</small></div></div>'
    +'<p>Content de vous revoir, patron ! Vous n\'étiez pas là, alors je me suis occupé du club :</p><ul class="raisons">'+B.slice(-12).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'
    +'<p class="note">Reprenez la main quand vous voulez : dès que vous préparez un match vous-même, je retourne à mes fûts.</p>'
    +'<div class="ligne-boutons"><button class="discret or" data-act="carnetLu">Merci Barnabus</button></div></div></section>'}
/* ================= 18/12 (ergonomie, étape 3) : LA BOÎTE AUX LETTRES (maquette D_courrier) =================
   Tout ce qui « arrive » (lettre, défi de saison, nouvelles du match, taverne, coupe, conseils de Barnabus, mot de l'intendant en ligue,
   avis de la ligue, médailles de manager nouvellement gagnées) est lu ici, sur papier, et plus au milieu de l'écran du match.
   Ce qui attend une réponse est en haut (tampon « Réponse attendue ») ; ce qui a été lu pâlit. Ouverte par ✉ dans l'en-tête ou la ligne du match. */
let courrierVu=false;
const lu=k=>pasVus.has('cr:'+k);
/* 21/12 (audit de lisibilité, proposition 1 validée par Juju) : LE COURRIER « L'ESSENTIEL D'ABORD ». Chaque article a une ZONE :
   'decider' (ce qui attend une réponse : lettre, défi à choisir, style à choisir, proposition du président…), 'semaine' (ce qui compte pour le prochain match,
   UNE LIGNE chacun, le détail au toucher) et 'aussi' (le reste, replié : médailles regroupées, rappels du club, dépêches). Barnabus ne donne qu'UN conseil
   (le plus utile, jamais le même deux semaines de suite s'il y a un autre). La taverne vit sur l'écran du match. Rien n'est perdu : tout reste au toucher. */
const crTxt=h=>String(h||'').replace(/<button[\s\S]*?<\/button>/g,' ').replace(/<(small|summary)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').replace(/ ([.,])/g,'$1').trim();
function crResume(h,max){let t=crTxt(h);const e=t.match(/Enjeu ?: ?(.+)$/);if(e)t=e[1].charAt(0).toUpperCase()+e[1].slice(1);const m=t.match(/^(.{24,}?[.!?])(\s|$)/);if(m)t=m[1];max=max||120;return t.length>max?t.slice(0,max-1).replace(/\s+\S*$/,'')+'…':t}
/* une petite mémoire du courrier (conseil montré la semaine dernière, journée où l'on a vu chaque médaille) : dans la partie en solo, sur l'appareil en ligue */
function crMem(){if(!S)return{};if(!S.enLigue)return S.crMem||(S.crMem={});try{const k='wb-cr:'+((typeof cleNotL==='function'&&cleNotL())||S.nom);const o=JSON.parse(localStorage.getItem(k)||'{}')||{};o.__k=k;return o}catch(e){return{}}}
function crMemOk(o){if(!S||!S.enLigue||!o.__k)return;try{const k=o.__k;delete o.__k;localStorage.setItem(k,JSON.stringify(o));o.__k=k}catch(e){}}
const crJour=()=>S?(S.saison||1)*100+(S.jour||0):0;
const CR_DEPECHE=/^(Dépêche|Mercato|Livre d'Or|Prestige|Ambition|La loi|Minuit|Colporteur|Nouveauté|Ennemi juré|Le Casque)$/;
function courrierItems(){if(!S)return[];const moi=moiT(),I=[];let pm=null;try{pm=S.phase==='saison'?prochainMatch(S,moi):null}catch(e){}
  const add=(k,rub,html,o)=>{if(html)I.push(Object.assign({k,rub,html,action:false,zone:'semaine'},o||{}))};
  /* la lettre (rebondissement) : à décider, en entier (c'est le seul « objet » du courrier) */
  if(S.evt&&!S.evt.fait)add('evt:'+S.evt.titre,'Lettre',evtPanneau(),{action:true,zone:'decider',court:'une lettre',titre:S.evt.titre});
  /* l'intendant, en ligue : « je me suis occupé du club » (en entier : c'est ce qui s'est passé pendant l'absence) */
  {const b=carnetBarnabusHTML();if(b)add('barnabus:'+signCarnet(),'L\'intendant a tenu le club',b,{court:'le mot de l\'intendant',plein:true})}
  /* 19/12 : le mot de bienvenue d'un nouvel ami qui reprend un club (coupDePouce, ligue.js), quelques journées */
  /* 21/12 (Juju) : les virements du commissaire, déjà dans la caisse, restent au courrier deux journées */
  (S.virements||[]).forEach((v,i)=>{if(S.saison<v.finS||(S.saison===v.finS&&(S.jour||0)<=v.finJ))add('vir:'+v.s+'-'+v.j+'-'+i,'Virement de la ligue','<p class="cr-p"><b>+'+v.po+' po</b> dans votre caisse. <b>'+esc(v.titre)+'</b>'+(v.texte?' : '+esc(v.texte):'')+'</p>',{court:'un virement de '+v.po+' po',ico:'journal'})});
  {const b=S.bienvenue;if(b&&b.t&&(S.saison<b.finS||(S.saison===b.finS&&(S.jour||0)<=b.finJ)))add('bienvenue:'+b.s+'-'+b.j,'Bienvenue au club','<p class="cr-p">'+esc(b.t)+'</p>',{court:'un mot de bienvenue',ico:'journal'})}
  /* 21/12 : le brassard (annonce de la mise à jour : qui est capitaine, et comment le changer) */
  {const b=S.brasAnnonce;if(b&&b.t&&nvxOuvert('capitaine')&&((S.saison||1)===b.s||((S.saison||1)===b.s+1&&(S.jour||0)<=3)))add('brassard:'+b.s+'-'+b.j,'Le brassard','<p class="cr-p">'+esc(b.t)+'</p>',{court:'le brassard',ico:'journal'})}
  /* 21/12 : une stratégie prête à se spécialiser : UNE ligne qui mène au plateau des plans (la carte de choix n'est que là) */
  {const P=typeof spePendantes==='function'&&SPE_K.on&&nvxOuvert('styles')?spePendantes(moi):[];if(P.length){const x=P[0],nm=nomCoulSpe(x.c),q=x.t===1?'évoluer':'prendre sa seconde évolution';
    add('spe:'+x.c+x.t,'Évolution à choisir','<p class="cr-p">Votre « '+esc(nm)+' » est prêt à '+q+'.</p>',{action:true,zone:'decider',court:'votre « '+nm+' » est prêt à '+q,ligne:'Votre « '+esc(nm)+' » est prêt à '+q+(P.length>1?' <small>(et '+(P.length-1)+' autre'+(P.length>2?'s':'')+')</small>':''),
      btn:'<button class="discret or cr-go" data-act="speVoir" data-v="'+x.c+x.t+'" aria-label="Choisir l\'évolution">Choisir ›</button>'})}}
  /* 21/12 (lisibilité, proposition 3) : la nouveauté du jour */
  try{nvxCourrier(add)}catch(e){}
  /* le défi de la saison : à choisir (à décider) ou en cours (une ligne) */
  {const d=ligneDefiSaison();if(d){const ch=/choix/.test(d),v=(d.match(/<b>([^<]*)<\/b>/)||[])[1]||'',nm=(d.match(/Défi « ([^»]*) »/)||[])[1]||'';add('defi:'+(ch?'choix':v),'Défi de la saison',d,{action:ch,zone:ch?'decider':'semaine',plein:true,court:ch?'un défi à choisir':nm?'défi '+v:'le défi'})}}
  /* les nouvelles du match (comptes à régler, défi d'honneur, revanche, coupe, mission, kiné, pacte…) : une ligne chacune ; les dépêches de la ligue : « Et aussi » */
  if(pm){let P=[];try{P=nouvellesDuMatch(moi,pm.adv)}catch(e){P=[]}P=P.filter(x=>!/^evt\b/.test(x.k)&&x.k!=='taverne'); /* la taverne vit sur l'écran du match */
    const vus=new Set(),cle=t=>crTxt(t).replace(/^Rumeur ?: ?/,'').slice(0,60).toLowerCase(); /* en ligue : une rumeur ne passe qu'une fois */
    P.forEach(x=>{if(x.action){add('nv:'+x.k,x.rub,x.html,{action:true,zone:'decider',ico:x.ico,nv:true,court:String(x.rub||'').toLowerCase()});return}
      const L=/<li[\s>]/.test(x.html)?(x.html.match(/<li[\s\S]*?<\/li>/g)||[]):[x.html];
      L.forEach((h,i)=>{const c=cle(h);if(!c||vus.has(c))return;if(!nvxOuvert('styles')&&/évolu/.test(c)||!nvxOuvert('variantes')&&/variantes s.ouvrent/.test(c))return; /* une nouveauté pas encore ouverte ne se dévoile pas par la bande */vus.add(c);const com=/commissaire|amende/i.test(crTxt(h)),dep=CR_DEPECHE.test(x.rub||'')||x.k==='vecho';
        const hh=h.replace(/^<li[^>]*>|<\/li>$/g,'');add('nv:'+x.k+(L.length>1?':'+i:''),x.rub,hh,{ico:x.ico,nv:true,zone:com||!dep?'semaine':'aussi',court:String(x.rub||'').toLowerCase(),ligne:dep?'':'<b>'+esc(x.rub||'')+'</b> : '+esc(crResume(hh,100)).replace(/&amp;(#?\w+;)/g,'&$1'),det:crTxt(hh).length>crResume(hh,100).length+3})})})}
  /* le conseil de Barnabus : UN seul, le plus utile (le stratège d'abord), pas le même que la semaine dernière ; les autres, repliés, une ligne chacun */
  {let F=[];try{F=feuilleDeMatch(true).filter(x=>!x.startsWith('<li class="alerte')&&!x.startsWith('<li class="calc')&&(!x.startsWith('<li class="ok')||x.includes('Objectif du président')))}catch(e){}
    if(typeof decLigue==='function'&&decLigue()){const p0=DEC_L.filter(x=>x.j<=(S.jour||0)).pop();if(p0){const[a,b]=(p0.b||'').split(':');F.unshift('<li class="nouveau"><span><b>Nouveau cette semaine :</b> '+p0.t+'</span>'+(p0.b?'<button class="discret or" data-act="'+(b?(a==='club'?'vue-club':'sous-vue'):'vue')+'" data-v="'+(b?(a==='club'?b:p0.b):a)+'">Voir</button>':'')+'</li>')}}
    const ap=aApprendre();if(ap)F.push('<li class="conseil"><span>💡 '+ap[1]+'</span>'+ap[3]+'</li>');
    const parse=li=>{const cl=(li.match(/^<li class="([^"]*)"/)||[])[1]||'',sp=(li.match(/<span>([\s\S]*?)<\/span>/)||[])[1]||'',bt=(li.match(/<button[\s\S]*<\/button>/)||[])[0]||'';return{cl,sp,bt,t:crTxt(sp)}};
    const C=F.map(parse),mem=crMem(),j=crJour(),rappel=c=>/Objectif du président|sponsor|vacant|qui dorment|💡/.test(c.t)&&!/^idee/.test(c.cl);
    C.filter(c=>/presRefus/.test(c.bt)).forEach(c=>add('conseil:pres:'+c.t.slice(0,30),'Le président','<p class="cr-p">'+c.sp+'</p><div class="ligne-boutons">'+c.bt+'</div>',{action:true,zone:'decider',court:'le président',ico:'conseils'}));
    const R=C.filter(c=>!/presRefus/.test(c.bt));
    const cand=R.filter(c=>/^(idee|nouveau)/.test(c.cl)).concat(R.filter(c=>!/^(idee|nouveau)/.test(c.cl)&&!rappel(c)),R.filter(rappel));
    let top=cand[0]||null;if(top&&mem.cJ!==j&&mem.cT===top.t&&!/^idee/.test(top.cl)&&cand[1])top=cand[1]; /* pas deux semaines de suite le même rappel */
    if(top&&mem.cJ!==j){mem.pT=mem.cT;mem.cT=top.t;mem.cJ=j;crMemOk(mem)}else if(top&&mem.cJ===j&&mem.cT!==top.t&&mem.pT===top.t&&cand[1]){top=cand.find(c=>c.t!==mem.pT)||top}
    const FT=crFaits.filter(x=>x.c===cleCr());
    if(top)add('conseil:'+(S.saison||1)+'-'+(S.jour||0),'Le conseil de Barnabus','<p class="cr-p">'+top.sp+'</p>',{zone:'semaine',ico:'conseils',court:'un conseil',ligne:top.sp,btn:top.bt,cl:'cr-conseil'});
    FT.forEach((x,i)=>add('fait:'+i+':'+x.t.slice(0,20),'Fait','<p class="cr-p">'+x.t+'</p>',{zone:'semaine',ico:'fait',ligne:'<b>Fait :</b> '+x.t,cl:'fait'}));
    R.filter(c=>c!==top).forEach(c=>add('rappel:'+c.t.slice(0,40),'Rappel du club','<p class="cr-p">'+c.sp+'</p>',{zone:'aussi',ico:'conseils',ligne:c.sp,btn:c.bt,rappel:true}))}
  /* 19/12 : le crâne murmure (don du Casque) */
  if(pm){const mu=murmureHTML(pm.adv,true);if(mu)add('murmure:'+(S.saison||1)+'-'+(S.jour||0),'Le Casque murmure',mu,{court:'un murmure du Casque',ico:'crane'})} /* 21/12 (Juju) : pas de 💀 ni de titre en double dans le courrier ; c'est le Casque qui murmure */
  /* les avis de la ligue (décisions du commissaire) : cette semaine */
  try{if(S.enLigue&&window.LigueSolo&&LigueSolo.avis){LigueSolo.avis().forEach(a=>add('avis:'+a.k,'Avis de la ligue','<p class="cr-p">'+esc(a.t)+'</p>',{court:'un avis de la ligue',ligne:esc(a.t),btn:a.b&&a.b[0]!=='club'?'<button class="discret or" data-l="avis" data-v="'+a.b[0]+'" data-k="'+esc(a.k)+'">'+a.b[1]+'</button>':''}))}}catch(e){}
  /* les médailles de manager : UNE ligne, pendant 2 journées de jeu (et au plus 14 jours) */
  try{const M=medaillesGagnees(),t=Date.now(),mem=crMem(),mj=mem.med||(mem.med={}),j=crJour();let neuf=false;
    const L=MEDAILLES.filter(m=>M[m[0]]&&t-M[m[0]]<14*864e5).filter(m=>{if(mj[m[0]]==null){mj[m[0]]=j;neuf=true}return j-mj[m[0]]<=2});if(neuf)crMemOk(mem);
    if(L.length)add('med:'+L.map(m=>m[0]).join('|'),'Médailles',L.map(m=>'<p class="cr-p"><b>'+esc(m[1])+'</b>'+(m[2]?' : '+esc(m[2]):'')+'</p>').join(''),{zone:'aussi',court:pl(L.length,'médaille'),med:L.length,
      ligne:'Nouvelle'+(L.length>1?'s':'')+' médaille'+(L.length>1?'s':'')+' ('+L.length+') : '+L.map(m=>esc(m[1])).join(', '),btn:'<button class="discret" data-act="medailles" data-v="'+(L.length===1?L[0][0]:'')+'">Voir</button>'})}catch(e){}
  return I}
/* 18/12 (retouches) : une petite icône de couleur par rubrique, et la trace de ce que les boutons du courrier ont fait */
const CR_EMO={crane:'💀',lettre:'✉️',chope:'🍺',rancune:'😤',epees:'⚔️',eclair:'⚡',drapeau:'🚩',casque:'⛑️',journal:'📰',conseils:'📋',plume:'🪶'};
function crEmo(x){const k=x.k||'';return k.startsWith('spe:')?'🎨':k.startsWith('fait:')?'✅':k.startsWith('nvx:')?(((NVX.find(N=>'nvx:'+N.k===k)||{}).ico)||'🆕'):k.startsWith('evt:')?'✉️':k.startsWith('barnabus:')?'📒':k.startsWith('defi:')?'🎯':k.startsWith('avis:')?'📣':k.startsWith('med:')?'🏅':CR_EMO[x.ico]||'📰'}
let crFaits=[];const cleCr=()=>S?(S.saison||1)+'-'+(S.jour||0)+'-'+(S.phase||''):'';
function phraseLevier(l){const d=Math.round(l.dv*100),pts=(d>0?'+':'')+d+' '+(Math.abs(d)>1?'points':'point')+' de chances de victoire',g=l.groupe;
  const quoi=g==='Plan de jeu'?'avec le plan <b>'+esc(l.nom)+'</b>':g==='Consigne'?'avec la <b>'+esc(l.nom.toLowerCase())+'</b>':g==='Composition'?'avec la <b>composition du coach</b>':g==='Arbitre'?'avec <b>'+esc(l.nom.toLowerCase())+'</b>':'en choisissant <b>'+esc(l.nom)+'</b>';
  return'Le stratège conseille : '+quoi+', '+pts+'.'}
const CR_NAV=new Set(['speVoir','sous','vue','vue-club','sous-vue','reglages','preparer','voirFeuille','etape','mPlan','mAdv','aujVoir','carnet','album']);
/* ce que chaque bouton « qui fait » laisse comme trace (texte calculé AVANT l'action) */
function crTrace(act,b){const moi=moiT();
  if(act==='levier'){const l=leviersCache.r&&leviersCache.r.leviers[Number(b.dataset.v)];if(!l)return null;const d=Math.round(l.dv*100);
    return(l.groupe==='Plan de jeu'?'plan « '+esc(l.nom)+' » choisi pour ce match':l.groupe==='Consigne'?esc(l.nom.toLowerCase())+' choisie':l.groupe==='Composition'?'composition du coach appliquée':esc(l.nom)+' choisi')+' ('+(d>0?'+':'')+d+' pts de chances). Vous pouvez le changer à l\'écran du match.'}
  if(act==='repos-fatigues'){const n=moi.joueurs.filter(p=>p.forme<55&&p.entr!=='repos').length;return pl(n,'joueur fatigué passe','joueurs fatigués passent')+' au repos à l\'entraînement.'}
  if(act==='presRefus')return'proposition du président refusée.';
  if(act==='presMode')return'réglage du président changé.';
  if(act==='tourner'||act==='completer'||act==='solEff')return'composition changée (voir l\'étape ② du match).';
  return null}
function courrierCompte(I){return(I||courrierItems()).filter(x=>x.zone==='decider').length} /* 21/12 : un seul compteur, qui ne compte que « À décider » */
/* la ligne de l'écran du match : « 2 choses à décider · revanche · défi 3/4 » */
function ligneCourrier(){const I=courrierItems(),n=courrierCompte(I);
  const sem=I.filter(x=>x.zone==='semaine'&&x.court&&!/^(fait|conseil):/.test(x.k)),vu=new Set(),P=[];sem.forEach(x=>{if(!vu.has(x.court)){vu.add(x.court);P.push(x.court)}});
  const t=(n?pl(n,'chose à décider','choses à décider'):'Rien à décider')+(P.length?' · '+P.slice(0,3).join(' · '):'');
  return'<section class="bloc m-courrier"><button class="cr-ligne'+(n?' action':'')+'" data-act="boite" aria-label="Ouvrir le courrier ('+(n?pl(n,'chose à décider','choses à décider'):'rien à décider')+')"><img src="img/guide_barnabus.jpg" alt="" width="34" height="34"><span class="cr-t">'+esc(t.charAt(0).toUpperCase()+t.slice(1))+'</span><span class="cr-ouvrir">›</span></button></section>'}
function crLigneHTML(x){const e='<span class="cr-emo" aria-hidden="true">'+crEmo(x)+'</span>',lt=x.ligne||esc(crResume(x.html)),plein=x.plein,det=!plein&&(x.det||(!x.ligne&&crTxt(x.html).length>crTxt(lt).length+3)||/<button/.test(x.html)&&!x.btn);
  if(plein)return'<div class="cr-row cr-plein'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'">'+(/^(barnabus|defi):/.test(x.k)?'':e)+'<div class="cr-lt cr-corps">'+x.html+'</div></div>';
  if(det)return'<details class="cr-row cr-det'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'"><summary>'+e+'<span class="cr-lt">'+lt+'</span><i class="cr-ch" aria-hidden="true">▾</i></summary><div class="cr-corps">'+x.html+'</div></details>';
  return'<div class="cr-row'+(x.cl?' '+x.cl:'')+'" data-k="'+esc(x.k)+'">'+e+'<span class="cr-lt">'+lt+'</span>'+(x.btn?'<span class="cr-bt">'+x.btn+'</span>':'')+'</div>'}
function vueCourrier(){const I=courrierItems(),n=courrierCompte(I),D=I.filter(x=>x.zone==='decider'),W=I.filter(x=>x.zone==='semaine'),A=I.filter(x=>x.zone==='aussi');
  const etat=S.phase==='inter'?'Intersaison':'Journée '+((S.jour||0)+1);
  const nMed=A.filter(x=>x.med).reduce((s,x)=>s+x.med,0),nRap=A.filter(x=>x.rappel).length,nAu=A.length-A.filter(x=>x.med||x.rappel).length;
  const resA=[nMed?pl(nMed,'médaille'):'',nRap?pl(nRap,'rappel du club','rappels du club'):'',nAu?pl(nAu,'nouvelle','nouvelles'):''].filter(Boolean).join(', ');
  const carte=x=>/^spe:/.test(x.k)?crLigneHTML(x):'<article class="cr-item action" data-k="'+esc(x.k)+'"><p class="cr-rub"><span class="cr-emo" aria-hidden="true">'+crEmo(x)+'</span>'+esc(x.rub)+'</p><div class="cr-corps">'+x.html+'</div></article>';
  return'<div class="voile courrier-voile" data-act="voile"><div class="courrier" role="dialog" aria-label="Le courrier du vestiaire"><div class="cr-barre"><span class="cr-wb">WB</span><span class="cr-bt"><b>Le courrier du vestiaire</b><small>'+etat+'</small></span><button class="fermer-x" data-act="fermerCourrier" aria-label="Fermer">×</button></div>'
    +'<div class="cr-papier">'
    +(D.length?'<section class="cr-zone cr-dec"><h3 class="cr-h">À décider <b class="cr-hn">'+D.length+'</b></h3>'+D.map(carte).join('')+'</section>':'')
    +(W.length?'<section class="cr-zone"><h3 class="cr-h">Cette semaine</h3>'+W.map(crLigneHTML).join('')+'</section>':'')
    +(A.length?'<details class="cr-zone cr-aussi"><summary class="cr-h">Et aussi <small>'+esc(resA)+'</small><i class="cr-ch" aria-hidden="true">▾</i></summary>'+A.map(crLigneHTML).join('')+'</details>':'')
    +(I.length?'':'<p class="cr-vide">Rien au courrier cette semaine. Barnabus en profite pour cirer les crampons.</p>')
    +'<p class="cr-pied">'+(n?'':'Rien à décider. ')+'Rien ici n\'empêche de jouer.</p></div></div></div>'}
function fermerCourrier(){courrierItems().forEach(x=>{if(!x.action)noterPasVu('cr:'+x.k)});courrierVu=false}
function vueVestiaire(){
  const inter=S.phase==='inter';
  const tabs=inter?[['inter',S.enLigue?'Fin de saison':'Intersaison',(S.inter&&S.inter.arrivees&&S.inter.arrivees.length)||''],['equipe','Équipe']]:[['match','Match',S.evt?'✉':''],['equipe','Équipe'],['entr','Entraînement',nouveauL('entr')?'★':'']].filter(t=>t[0]!=='entr'||ouvertL('entr'));
  if(!tabs.some(t=>t[0]===sous.vestiaire))sous.vestiaire=tabs[0][0];
  /* 19/12 (navigation en 5 onglets) : le Match n'a plus de sous-onglets ; Équipe et Entraînement passent sous l'onglet Effectif */
  const eff=sous.vestiaire==='equipe'||sous.vestiaire==='entr';if(eff)dernEff=sous.vestiaire;
  let h=eff?barreEffectif():'';
  if(sous.vestiaire==='inter')h+=alertesVestiaire()+blocInter();
  else if((sous.vestiaire==='match'))h+=ligneCourrier()+ongletMatch(); /* 18/12 (ergonomie, étape 3) : le carnet devient une ligne qui ouvre la boîte aux lettres */
  else if(sous.vestiaire==='match'){const cj=conseilsAvantJ1(),F=feuilleDeMatch();h+=carteAujourdhui(F,(F.match(/<li class="alerte/g)||[]).length,(F.match(/<li class="conseil/g)||[]).length)+cj+(cj?'':bulleSimple('match'))+ongletMatch()}
  else if(sous.vestiaire==='equipe')h+=bulleSimple('equipe')+ongletEquipe()+blocCohesion();
  else h+=bulleSimple('entr')+ongletEntr();
  if(!inter&&!(sous.vestiaire==='equipe'&&selJ!==null)){const nA=(sous.vestiaire==='match')?0:(feuilleDeMatch().match(/<li class="alerte/g)||[]).length;h+='<div class="barre-jouer">'+(nA?'<button class="alertes-jouer" data-act="coach" data-v="vite">⚠ '+pl(nA,'point à régler','points à régler')+' · le coach s\'en charge</button>':'')+'<button class="gros jouer-p" data-act="jouer"><span class="j-t">Jouer la journée '+(S.jour+1)+resumePret()+'</span></button></div>'} /* 21/12 (Juju) : le % de victoire n'est QUE dans la barre « Vos chances » */
  return h;
}
/* LABO : l'attractivité du club */
function blocAttractivite(T){
  const a=attractivite(S,T);
  return'<section class="bloc"><h2>Attractivité du club <small>'+a.score+' sur 100</small></h2><div class="panneau"><div class="ferveur"><i style="width:'+a.score+'%"></i></div>'
    +'<p class="note" style="margin:0 0 6px">Un club attractif a plus de <b>choix</b>, pas de meilleurs candidats : '+(a.palier===2?'<b>2 candidats de plus</b> au marché chaque journée, et 5 candidats par poste d\'encadrement à l\'intersaison.':a.palier===1?'<b>1 candidat de plus</b> au marché chaque journée, et 4 candidats par poste d\'encadrement à l\'intersaison. Palier suivant à 60.':'aucun bonus pour l\'instant. Premier palier à 32, second à 60.')+'</p>'
    +'<ul class="note" style="margin:0;padding-left:18px">'+a.detail.map(d=>'<li>'+d[0]+' : <b>'+d[1]+'</b> sur '+d[2]+'</li>').join('')+'</ul>'
    +'<p class="note" style="margin:6px 0 0">Le classement n\'y compte pas. À l\'inverse, un club de la seconde moitié du tableau voit parfois se présenter un jeune prometteur qui veut du temps de jeu.</p></div></section>';
}
/* LABO (15/12) : l'onglet Club en trois sous-onglets (Caisse, Encadrement, Le club) ; les options passent dans la roue dentée ⚙ en haut.
   Règle : un choix déjà fait tient en une ligne ; les explications passent derrière un « ? ». */
let clubOuv=null;
const qm=t=>'<span class="qm"'+aide(t)+'>?</span>';
function vueClubEssai(){const moi=moiT();
  if(sous.club==='options')return'<section class="bloc"><h2>Réglages</h2></section>'+optionsClubHTML();
  const tabs=[['caisse','Caisse',(!S.sponsor&&S.offresSponsor&&S.offresSponsor.length)?'!':''],['staff','Encadrement',nouveauL('staff')?'★':ROLE_IDS.some(r=>!moi.staff[r])?'!':''],['club','Le club']].filter(t=>t[0]!=='staff'||(ouvertL('staff')&&notionVue('staff')));
  if(!tabs.some(t=>t[0]===sous.club))sous.club='caisse';
  const h=barreSous('club',tabs);
  return h+(sous.club==='caisse'?ongletCaisse(moi):sous.club==='staff'?ongletStaff(moi):ongletLeClub(moi));
}
function ongletCaisse(moi){const pr=previsionParMatch(S),sp=sponsorDe(S.sponsor);
  const lig=(l,v)=>'<tr><td>'+l+'</td><td class="'+(v>0?'pos':v<0?'neg':'')+'">'+(v>0?'+':'')+v+' po</td></tr>';
  let h='<section class="bloc"><div class="panneau caisse-g"><div class="cg-l"><span class="t">'+glo('Caisse')+'</span><b class="num'+(moi.or<0?' dette':'')+'">'+moi.or+' po</b><span class="cg-s '+(pr.solde>=0?'fp-v':'fp-r')+'">'+(pr.solde>0?'+':'')+pr.solde+' po par match</span></div>'+courbe()
    +(moi.or<0?'<div class="alerte-bloc" style="margin-top:8px"><b>Huissiers.</b> Caisse négative : plus de recrutement payant, d\'embauche ni de pot-de-vin. Sous '+DETTE_MAX+' po, ils vendent un joueur.</div>':'')
    +'<details class="regles"><summary>D\'où vient l\'argent</summary><table class="prev"><tbody>'+lig('Billetterie (selon la ferveur)',pr.billetterie)+lig('Droits de retransmission',pr.tv)+(pr.buvette?lig('Buvette',pr.buvette):'')+lig('Sponsor, part fixe',pr.sponsor)+(pr.pret?lig('Remboursement du prêt',pr.pret):'')+lig('Salaires des joueurs',pr.salaires)+lig('Salaires de l\'encadrement',pr.staff)+'<tr class="total"><td>Solde par match, hors primes</td><td class="'+(pr.solde>=0?'pos':'neg')+'">'+(pr.solde>0?'+':'')+pr.solde+' po</td></tr></tbody></table><p class="note">En plus : victoire +10, nul +4, 2 po par but, primes du sponsor. Fin de saison : '+PRIX_FIN.join(', ')+' po selon le rang. Un joueur qui progresse demandera plus à l\'intersaison.</p></details></div></section>';
  /* le prêt : seulement quand il sert */
  if(normPret(moi))h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Prêt de la ligue</b> : encore '+moi.pret.po+' po à rendre, '+PRET.parVictoire+' po par victoire.</span></div></section>';
  else if(pretPossible(S,moi)&&moi.or<20)h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Caisse basse ?</b> La ligue avance '+PRET.montant+' po, sans intérêts '+qm('Vous remboursez '+PRET.parVictoire+' po après chaque victoire, rien après un nul ou une défaite. Un prêt par saison.')+'</span><button class="discret or" data-act="banque">Emprunter</button></div></section>';
  /* le sponsor : 4 tuiles, puis une ligne */
  if(sp){const gd=G(S,moi),dd=gd.defi&&DEFIS.find(x=>x.k===gd.defi.k);
    h+='<section class="bloc"><div class="panneau ligne-c"><span><b>Sponsor</b> : '+(sp.ico?sp.ico+' ':'')+esc(sp.nom)+' '+qm(sp.desc)+'<br><small class="note">'+(dd?'Défi : '+esc(dd.t)+' (+'+dd.prime+' po)':'Un défi arrive après le prochain match')+'</small></span></div></section>'}
  else if(S.offresSponsor&&S.offresSponsor.length)h+='<section class="bloc"><h2>Choisissez un sponsor <small>pour la saison</small></h2><div class="tuiles">'+S.offresSponsor.map(id=>{const s=sponsorDe(id);return'<div class="tuile"><span class="tu-i">'+(s.ico||'◆')+'</span><b>'+esc(s.nom)+'</b><span class="tu-c">'+esc(s.court||s.desc)+' '+qm(s.desc)+'</span><button class="discret or" data-act="sponsor" data-v="'+id+'">Signer</button></div>'}).join('')+'</div></section>';
  /* ferveur et attractivité : deux jauges */
  const a=attractivite(S,moi),pal=a.palier===0?32:a.palier===1?60:null;
  if(notionVue('stade'))h+='<section class="bloc"><div class="panneau jauges-c">'
    +'<div class="jc"><span class="jc-t">Ferveur du public '+qm('Monte avec les victoires (+3), les gros scores et les drames ; baisse avec les défaites (−2) et les scandales. Chaque point rapporte environ 0,3 po par match à domicile.')+'</span><div class="ferveur"><i style="width:'+moi.pop+'%"></i></div><b>'+moi.pop+'</b></div>'
    +'<div class="jc"><span class="jc-t">Attractivité '+qm('Un club attractif a plus de choix au marché (1 puis 2 candidats de plus) et pour l\'encadrement. Paliers à 32 et 60. Elle vient de : '+a.detail.map(d=>d[0].toLowerCase()+' '+d[1]+'/'+d[2]).join(', ')+'.')+'</span><div class="ferveur"><i style="width:'+a.score+'%"></i></div><b>'+a.score+'</b></div>'
    +(pal&&pal-a.score<=8?'<p class="note" style="margin:4px 0 0">Plus que '+(pal-a.score)+' points d\'attractivité pour un candidat de plus au marché.</p>':'')+'</div></section>';
  return h}
function ongletStaff(moi){
  return'<section class="bloc"><div class="panneau staff-c">'+ROLE_IDS.map(r=>{const cur=moi.staff[r],cand=S.candidats[r]||[],ouv=clubOuv===r||(!cur&&clubOuv===null&&r===ROLE_IDS.find(x=>!moi.staff[x]));
    let x='<div class="sc-r"><div class="sc-l"><span class="sc-t">'+ROLES[r].nom+' '+qm(POURQUOI_STAFF[r])+'</span>'
      +(cur?'<span><b>'+esc(cur.nom)+'</b> <span class="niv niv'+cur.niv+'">'+NIV[cur.niv]+'</span> <small class="note">'+cur.sal+' po/match</small></span><small class="note"'+aide(effetStaff(r,cur.niv))+'>'+effetSimple(r,cur.niv)+'</small>':'<span class="fp-r">Poste vacant</span><small class="note">'+(r==='prep'?'Moins de progrès, aucun soin.':r==='chin'?'Peu de joueurs au marché, notes floues.':'Pas de rapport d\'avant-match.')+'</small>')+'</div>'
      +'<div class="sc-b">'+(cand.length?'<button class="discret'+(cur?'':' or')+'" data-act="clubOuv" data-v="'+r+'" aria-expanded="'+ouv+'">'+(cur?'Changer':'Embaucher')+'</button>':'')+(cur?'<button class="lien petit" data-act="licencier" data-v="'+r+'">Renvoyer</button>':'')+'</div></div>';
    if(ouv&&cand.length)x+='<div class="sc-cands">'+cand.map((c,k)=>'<div class="sc-c"><span class="niv niv'+c.niv+'">'+NIV[c.niv]+'</span><b>'+esc(c.nom)+'</b><small'+aide(effetStaff(r,c.niv))+'>'+effetSimple(r,c.niv)+'</small><span class="sc-p">'+c.prime+' po<small>puis '+c.sal+'/match</small></span><button class="discret or" data-act="embaucher" data-v="'+r+'" data-id="'+k+'"'+(moi.or<c.prime||huissiers(S)?' disabled':'')+'>'+(cur?'Remplacer':'Prendre')+'</button></div>').join('')+'</div>';
    return x}).join('')+'<p class="note" style="margin:8px 0 0">Nouveaux candidats à chaque intersaison.</p></div></section>'}
/* 18/12 (étape 5) : ce que chaque installation a rapporté cette saison, et le délai de remboursement du niveau suivant */
function infraLigne(k,moi){if(typeof infraBilan!=='function')return'';let b=null;try{b=infraBilan(S,moi||moiT()).find(x=>x.k===k)}catch(e){return''}if(!b)return'';
  let t='';if(b.niv)t+='Cette saison : '+b.saison+'.'+(b.rembourse!==null?(b.rembourse>=100?' Déjà remboursée.':' Remboursée à '+b.rembourse+' %.'):'');
  if(b.prochain)t+=' '+(b.prochain.matchs?'Remboursé en ~'+pl(b.prochain.matchs,'match')+' (+'+String(b.prochain.parMatch).replace('.',',')+' po/match).':b.prochain.parSaison?'~+'+String(b.prochain.parSaison).replace('.',',')+' '+b.prochain.unite+' par saison.':'');
  return t.trim()?'<small class="st-rap">'+esc(t.trim())+'</small>':''}
/* 18/12 (ergonomie, étape 4) : le registre des pronostics de la gazette (moteur : noterProno, registreAgr). Utilisé par Club → Le club (le mien)
   et par l'onglet Commissaire de la ligue (tous les amis). */
const RES_MOT={v:'victoire',n:'nul',d:'défaite'};
/* ---------- 21/12 (Juju) : les STYLES des plans (spécialisations, moteur : SPE_K, STYLE, specialiser) ----------
   Une carte « Choisissez votre style » (plateau des plans et Club › Mon répertoire) quand une couleur atteint 40 puis 80 de maîtrise ;
   dans le répertoire, les styles de chaque couleur et le stage tactique pour en changer. Tout est privé (mon club seulement). */
const nomCoulSpe=c=>TACTIQUES[c]?TACTIQUES[c].nom:c;
function stylesTexte(T,k){if(typeof speDe!=='function')return'';const L=speDe(T,k);return L.length?L.map(x=>STYLE[x].nom).join(' · '):''}
function speOptHTML(c,t,id,cur,o){const s=STYLE[id],on=cur===id;return'<button class="spe-o'+(on?' on':'')+'" data-act="speChoix" data-v="'+c+'|'+t+'|'+id+'"'+(on?' aria-pressed="true" disabled':'')+'><b>'+esc(s.nom)+(on?' <small>(votre évolution)</small>':'')+'</b><span class="spe-p">+ '+esc(s.plus)+'</span><span class="spe-m">− '+esc(s.moins)+'</span>'+(o&&o.prix&&!on?'<span class="spe-px">'+o.prix+' po</span>':'')+'</button>'}
/* la carte du choix en attente (la première) ; tout = toutes les cartes */
function speCarteHTML(T,tout,ouvert){if(typeof spePendantes!=='function'||!SPE_K.on||!T||!nvxOuvert('styles'))return'';const P=spePendantes(T);if(!P.length)return'';
  return(tout?P:P.slice(0,1)).map(x=>{const C=couleurDisque(x.c),cur=((T.strat.spe||{})[x.c]||[]);
    const ouv=ouvert||speOuv===x.c+x.t;return'<div class="spe-carte'+(ouv?' open':'')+'" data-spe="'+x.c+x.t+'" style="--dc:'+C.c+';--df:'+C.f+'">'+(ouvert?'<div class="spe-t">':'<button class="spe-t" data-act="speOuvre" data-v="'+x.c+x.t+'" aria-expanded="'+ouv+'">')+'<span class="dq-r spe-d">'+embDisque(x.c,36)+'</span><span><b>Choisissez son évolution</b><small>« '+esc(nomCoulSpe(x.c))+' » au palier '+MAIT_NOMS[palierM(x.m)]+' : '+(x.t===1?'première':'seconde')+' évolution à choisir</small></span>'+(ouvert?'</div>':'<i class="spe-ch" aria-hidden="true">›</i></button>')+(ouv?''
      +'<p class="note spe-exp">'+(x.t===2&&cur[0]?'Après « '+esc(STYLE[cur[0]].nom)+' », une seconde évolution. ':'')+'Elle ne vaut que pour cette stratégie'+(estVariante(x.c)||SCHEMAS[x.c]?'':' (chaque variante a le sien)')+' et n\'agit que pendant le match. Gratuite ; en changer plus tard coûtera un stage tactique.</p>'
      +'<div class="spe-os">'+SPE_TOURS[couleurSpe(x.c)][x.t-1].map(id=>speOptHTML(x.c,x.t,id,null)).join('')+'</div>'+(P.length>1&&!tout?'<p class="note">Et '+pl(P.length-1,'autre stratégie','autres stratégies')+' prête'+(P.length>2?'s':'')+' à évoluer, juste après celle-ci.</p>':''):'')+'</div>'}).join('')}
let speOuv=null; /* la carte ouverte sur le plateau */
/* dans le répertoire : les styles de chaque couleur, et le stage tactique */
function speRepHTML(T){if(typeof SPE_K==='undefined'||!SPE_K.on||!T||!T.strat)return'';const sp=T.strat.spe||{},prix=prixStage(S,T);
  const L=Object.keys(sp).filter(c=>TACTIQUES[c]&&couleurSpe(c)&&(sp[c]||[]).length);if(!L.length)return''; /* 21/12 (13h07) : par stratégie */
  return'<div class="spe-rep"><p class="note"><b>Changer d\'évolution</b> : stage tactique, <b>'+prix+' po</b> (plus cher si vous changez souvent), et la maîtrise de cette stratégie baisse un peu.</p>'+L.map(c=>{const s=sp[c],C=couleurDisque(c);
    return'<details class="regles spe-l" style="--dc:'+C.c+';--df:'+C.f+'"><summary><span class="dq-r spe-d">'+embDisque(c,22)+'</span><b>'+esc(nomCoulSpe(c))+'</b> : '+s.map(x=>esc(STYLE[x].nom)).join(' · ')+'</summary>'
      +[1,2].filter(t=>s[t-1]).map(t=>'<p class="spe-tour">'+(t===1?'Première':'Seconde')+' évolution</p><div class="spe-os">'+SPE_TOURS[couleurSpe(c)][t-1].map(id=>speOptHTML(c,t,id,s[t-1],{prix})).join('')+'</div>').join('')+'</details>'}).join('')+'</div>'}
/* le choix (gratuit) ou le stage tactique (payant), confirmé puis envoyé (au serveur en ligue) */
function speChoix(v){const[c,t0,id]=String(v||'').split('|'),t=+t0,moi=moiT();if(!STYLE[id]||!moi)return;const cur=(((moi.strat||{}).spe||{})[c]||[])[t-1],prix=prixStage(S,moi),s=STYLE[id];
  const txt=(cur?'Stage tactique : '+prix+' po. « '+nomCoulSpe(c)+' » passe de « '+STYLE[cur].nom+' » à « '+s.nom+' », et sa maîtrise baisse un peu le temps de réapprendre.':'« '+nomCoulSpe(c)+' » jouera en « '+s.nom+' ». C\'est gratuit ; en changer plus tard coûtera un stage tactique.')+'<br><br>+ '+esc(s.plus)+'<br>− '+esc(s.moins);
  demander(cur?'Stage tactique ?':'Choisir « '+s.nom+' » ?',txt,cur?'Payer '+prix+' po':'Choisir cette évolution',()=>{
    if(S.enLigue&&window.LigueSolo){LigueSolo.geste({k:'specialiser',c,t,id},(r,ok)=>{if(ok){Son.jouer(cur?'piece':'enclenche');if(r.msg)informer(cur?'Stage tactique':'Nouvelle évolution',esc(r.msg))}});return}
    const r=specialiser(S,moi,c,t,id);if(r.erreur){informer('Impossible',esc(r.erreur),'refus');return}Son.jouer(cur?'piece':'enclenche');informer(cur?'Stage tactique':'Nouvelle évolution',esc(r.msg));sauver();rendre()})}
/* 21/12 : « Mon répertoire » : mes plans les plus maîtrisés (privé) */
function repertoireHTML(T){if(typeof MAITRISE_K==='undefined'||!MAITRISE_K.on||!T)return'';const L=repertoire(T,6).filter(r=>r.m>0),top=L.filter(r=>palierM(r.m)>=2).length;
  const titre=top>=3?'Trois stratégies Maîtrisées : vous pouvez varier sans rien perdre.':top===2?'Deux stratégies Maîtrisées : une troisième, d\'une autre couleur, et l\'adversaire ne saura plus laquelle contrer.':top===1?'Une stratégie Maîtrisée : rodez-en une ou deux autres, de couleurs différentes, pour ne pas être prévisible.':L.length?'Rien de Maîtrisé pour l\'instant : jouez souvent les mêmes plans.':'Tout est au Brouillon : chaque match officiel avec un plan le fait progresser.';
  const XPP=(T.strat&&T.strat.xpPlan)||{},sousL=f=>Object.keys(XPP).filter(k=>XPP[k]>0&&TACTIQUES[k]&&estVariante(k)&&FAMILLE_V[k]===f).sort((a,b)=>XPP[b]-XPP[a]).map(k=>{const C=couleurDisque(k),m=pctPlan(T,k);
    return'<div class="rep-l rep-sous" style="--dc:'+C.c+';--df:'+C.f+'"><span class="dq-r rep-d">'+embDisque(k,18)+'</span><span class="rep-n"><b>'+esc(TACTIQUES[k].nom)+'</b><small>variante · '+MAIT_NOMS[palierM(m)]+' (sa propre maîtrise, pour ses évolutions)'+(stylesTexte(T,k)?' · évolution : '+esc(stylesTexte(T,k)):'')+aChoisir(k)+'</small></span><span class="rep-j">'+jaugeMait(m)+'</span></div>'}).join(''); /* 21/12 (13h07) : chaque variante jouée, sa propre maîtrise et son style */
  const P0=typeof spePendantes==='function'&&SPE_K.on&&nvxOuvert('styles')?spePendantes(T):[],aChoisir=k=>{const x=P0.find(y=>y.c===k);return x?' · <button class="lien petit" data-act="speVoir" data-v="'+x.c+x.t+'">'+(x.t===1?'évolution':'seconde évolution')+' à choisir ›</button>':''}; /* 21/12 (lisibilité, proposition 5) */
  const ligne=r=>{const C=couleurDisque(r.k),t=TACTIQUES[r.k],n=palierDe(T,r.k);return'<div class="rep-l" style="--dc:'+C.c+';--df:'+C.f+'"><span class="dq-r rep-d">'+embDisque(r.k,24)+'</span><span class="rep-n"><b>'+esc(t.nom)+'</b><small>'+MAIT_NOMS[n]+(n<3?' · prochain palier : '+MAIT_NOMS[n+1]:'')+(stylesTexte(T,r.k)?' · évolution : '+esc(stylesTexte(T,r.k)):'')+aChoisir(r.k)+'</small></span><span class="rep-j">'+jaugeMait(r.m)+'</span></div>'+sousL(r.k)};
  return'<section class="bloc"><h2>Mon répertoire</h2><div class="panneau rep"><p class="note"'+aide(MAIT_AIDE)+'>'+titre+'</p>'+L.map(ligne).join('')+speRepHTML(T)+'</div></section>'}
function registreHTML(A,derniers,o){o=o||{};if(!A||!A.n)return'<p class="note">Aucun match noté pour l\'instant : le registre se remplit à chaque match officiel joué'+(o.ligue?' par un ami':'')+'.</p>';
  const pc=(a,b)=>b?Math.round(a/b*100):0;
  const table=(T,k,lib)=>{const R=T.filter(t=>t.n);if(!R.length)return'';return'<table class="registre"><thead><tr><th>Annoncé ('+lib+')</th><th>Réel</th></tr></thead><tbody>'+R.map(t=>{const att=Math.round(t.somme/t.n),re=pc(t.ok,t.n),ec=Math.abs(re-att),peu=t.n<8;
      return'<tr><td>'+t.a+'–'+Math.min(100,t.b)+' % <small>(en moyenne '+att+' %)</small></td><td><b>'+t.ok+' sur '+t.n+'</b> ('+re+' %)'+(peu?' <small>peu de matchs</small>':ec<=12?' <span class="fp-v">✓</span>':'')+'</td></tr>'}).join('')+'</tbody></table>'};
  let h='<p class="reg-exp"><b>Comment lire un pourcentage ?</b> « 70 % de victoire » ne veut pas dire « on va gagner » : sur 10 matchs annoncés à 70 %, on en gagne <b>environ 7</b>, et les 3 autres finissent en nul ou en défaite. Il faut donc beaucoup de matchs pour juger : sur 5 matchs, un écart de 20 points est encore du hasard ; sur 30 matchs, la case doit tomber à une dizaine de points près.</p>';
  h+='<p class="reg-sum">'+pl(A.n,'match noté','matchs notés')+' · annoncé en moyenne : <b>'+A.annonce.v+' %</b> de victoire, '+A.annonce.n+' % de nul, '+A.annonce.d+' % de défaite · réel : <b>'+A.reel.v+' %</b>, '+A.reel.n+' %, '+A.reel.d+' %.'+(A.favori&&A.favori.n?' Le favori annoncé (50 % ou plus) a gagné <b>'+A.favori.ok+' fois sur '+A.favori.n+'</b> ('+pc(A.favori.ok,A.favori.n)+' %).':'')+'</p>';
  h+=table(A.v,'v','victoire')+'<details class="regles reg-plus"><summary>Les nuls et les défaites</summary>'+table(A.n_,'n','nul')+table(A.d,'d','défaite')+'</details>';
  const D=(derniers||[]).slice(-15).reverse();
  if(D.length)h+='<p class="reg-t"><b>'+(o.ligue?'Les 15 derniers matchs de la ligue':'Vos 15 derniers matchs')+'</b> : annoncé (victoire / nul / défaite) → résultat</p><ul class="reg-der">'+D.map(e=>{const fav=e.v>=50?'v':e.d>=50?'d':null;
      return'<li><span>'+(o.ligue&&e.cl?'<b>'+esc(e.cl)+'</b> ':'')+'S'+e.s+' J'+e.j+(e.a?' · '+(o.ligue?'contre ':'contre ')+esc(e.a):'')+'</span><span class="reg-p">'+e.v+' / '+e.n+' / '+e.d+' %</span><span class="reg-r '+e.r+'">'+RES_MOT[e.r]+(e.sc?' '+e.sc[0]+'-'+e.sc[1]:'')+(fav?(fav===e.r?' · le favori':' · surprise'):'')+'</span></li>'}).join('')+'</ul>';
  return h}
function ongletLeClub(moi){
  let h=(moi.medTraine&&moi.medTraine.length?'<p class="note">'+moi.medTraine.map(x=>'🐌 Médaille du Traînaillon (saison '+x+')').join(' · ')+'</p>':'')+(notionVue('stade')?'':'<!--stade-->')+'<section class="bloc"><h2>Le stade <small>travaux définitifs</small></h2><div class="panneau stade-c">'+STADE_IDS.map(k=>{const B=STADE[k],n=nivStade(moi,k);
    return'<div class="st-r"><div class="niveaux">'+B.niv.map((_,x)=>'<i class="'+(x<=n?'ok':'')+'"></i>').join('')+'</div><div class="st-c"><b>'+B.nom+' <span class="niv niv'+Math.min(4,n+1)+'">'+esc(B.niv[n])+'</span></b><small>'+esc(B.effet(n))+'</small>'+(n<B.cout.length?'<small class="st-n">Ensuite ('+esc(B.niv[n+1])+') : '+esc(B.effet(n+1))+'</small>':'')+infraLigne(k,moi)+'</div>'
      +(n<B.niv.length-1?'<button class="discret or" data-act="stade" data-v="'+k+'"'+(moi.or<B.cout[n]||huissiers(S)?' disabled':'')+'>'+B.cout[n]+' po</button>':'<span class="note">max</span>')+'</div>'}).join('')+'</div></section>';
  if(!notionVue('stade'))h=h.replace(/<!--stade-->[\s\S]*$/,'');
  const pli=(k,t,c)=>c?'<details class="regles club-pli"'+(clubOuv===k?' open':'')+'><summary>'+t+'</summary>'+c.replace(/<h2>[\s\S]*?<\/h2>/,'')+'</details>':'';
  const AL=albumDe(moi),VG=vignettesAlbum(AL);
  h+=repertoireHTML(moi); /* 21/12 : mes plans les plus maîtrisés */
  {const L=S.reliques?reliquesDe(S,moi.id):[];if(L.length)h+='<section class="bloc"><h2>Vos reliques de Krom</h2><div class="panneau">'+piecesDonsHTML(L)+'<p class="note">Un club qui vous bat en match officiel vous prend la plus récente.</p></div></section>'}
  h+='<section class="bloc"><h2>Souvenirs</h2><div class="panneau"><div class="ligne-boutons"><button class="discret or" data-act="album">Album <small>'+VG.filter(v=>v.a).length+' / '+VG.length+'</small></button></div>'
    +pli('musee','Le musée',museeHTML())+pli('medailles','Médailles de manager',medaillesHTML())+pli('registre','Le registre des pronostics',(()=>{const L=registreDe(G(S,moi));return'<div class="registre-b">'+registreHTML(registreAgr(L),L)+'</div>'})())+(typeof rivalitesHTML==='function'?pli('rivalites','Rivalités',rivalitesHTML(moi,moi.id)):'')+'</div></section>';
  if(!S.multi&&!S.enLigue)h+='<section class="bloc"><h2>Défi entre amis</h2><div class="panneau">'+pli('defi','Match amical contre un ami',vueDefi()+livreHTML())+'</div></section>';
  return h}
/* LABO 10/10 (t3) : « Le président s'impatiente » (moteur : PRESIDENT, presidentInvestit). Trois réglages, par club :
   - « Il prévient et propose » (par défaut) : il prévient, puis engage l'encadrement ou lance les travaux lui-même, mais une recrue n'arrive qu'avec votre accord ;
   - « Il investit seul » : il signe aussi la recrue sans demander (solo) ;
   - « Laissez-moi gérer la caisse » : il se tait (G(S,T).presNon). */
function modePres(){const g=G(S,moiT());return g.presNon?'non':g.presAuto?'auto':'conseil'}
function blocPresident(){const m=modePres(),lg=S.enLigue||S.multi;
  const O=[['conseil','Il prévient et propose',lg?'Il prévient, puis engage un meilleur encadrement ou lance les travaux du stade lui-même.':'Il engage et construit seul ; une recrue attend votre accord.']];
  if(!lg)O.push(['auto','Il investit seul','Il signe aussi la recrue sans vous demander.']);
  O.push(['non','Laissez-moi gérer la caisse','Il se tait. L\'argent qui dort reste à vous… et ne rapporte rien.']);
  return'<section class="bloc"><div class="panneau"><span class="t">Le président et la caisse</span><p class="note" style="margin:0 0 6px">Au-delà de '+PRESIDENT.seuil+' po qui dorment plusieurs journées, le président s\'impatiente (jamais sous '+PRESIDENT.garde+' po).</p><div class="modes-mus">'
    +O.map(([k,n,d])=>'<button data-act="presMode" data-v="'+k+'" aria-pressed="'+(m===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div></div></section>'}
/* dans « Cette semaine » : l'avertissement, la recrue proposée (bouton d'accord), ce qu'il vient de faire */
function lignesPresident(it){try{const T=moiT(),g=G(S,T);if(!g||g.presNon||S.phase!=='saison')return;
  const x=g.presProp,p=x&&x.s===S.saison&&!S.enLigue&&(S.marche||[]).find(q=>q.id===x.id);
  if(p){it('idee','<b>Le président</b> a repéré <b>'+esc(x.nom)+'</b> ('+esc(x.poste.toLowerCase())+', +'+x.gain+' au poste) pour '+x.prix+' po. « Un mot de vous et je signe ! »','<span class="ligne-boutons"><button class="discret or" data-act="acheter" data-id="'+p.id+'">D\'accord</button><button class="discret" data-act="presRefus">Non merci</button></span>');return}
  if(g.president&&g.president.s===S.saison&&g.president.j===(S.jour||0)){it('conseil','<b>Le président a investi</b> : '+esc(g.president.t.replace(/^.*? dans les caisses : /,'').replace(/ « Un club, ça se construit ! »$/,'')),'<button class="discret" data-act="reglages">Réglage</button>');return}
  if((g.presN||0)>=PRESIDENT.avertir&&T.or>PRESIDENT.seuil){const n=Math.max(1,PRESIDENT.agir-g.presN);it('conseil','<b>Le président s\'impatiente</b> : '+T.or+' po dorment en caisse. Sans dépense de votre part, il investira '+(n>1?'dans '+n+' journées':'après le prochain match')+(g.presAuto||S.enLigue?'.':' (une recrue : seulement avec votre accord).'),'<button class="discret" data-act="reglages">Réglage</button>')}}catch(e){}}
function optionsClubHTML(){let h='';
  h+='<section class="bloc"><div class="panneau"><span class="t">Son</span><div class="seg"><button data-act="son" data-v="musique" aria-pressed="'+Son.reg.musique+'">Musique</button><button data-act="son" data-v="sons" aria-pressed="'+Son.reg.sons+'">Bruitages</button></div>'+curseursSon()+'</div></section>';
  h+='<section class="bloc"><div class="panneau"><span class="t">Conseils de Barnabus</span><div class="seg"><button data-act="conseilsB" data-v="oui" aria-pressed="'+conseilsBarnabus2()+'">Oui</button><button data-act="conseilsB" data-v="non" aria-pressed="'+!conseilsBarnabus2()+'">Non</button></div><p class="note" style="margin:4px 0 0">Ses petites leçons, la première saison. Les alertes restent.</p></div></section>';
  {const d=(()=>{try{return localStorage.getItem('wb-chiffres')==='tous'}catch(e){return false}})();
   h+='<section class="bloc"><div class="panneau"><span class="t">Listes de joueurs</span><div class="seg"><button data-act="chiffres" data-v="simple" aria-pressed="'+!d+'">Simples</button><button data-act="chiffres" data-v="tous" aria-pressed="'+d+'">Détaillées</button></div><p class="note" style="margin:4px 0 0">Simples : note au poste, forme, état. Détaillées : aussi FOR, VIT, ADR, SPÉ et âge.</p>'
     +(decNot()?'<p class="note" style="margin:8px 0 4px">Saison découverte : '+pl(notionsCachees().length,'règle attend','règles attendent')+' son tour (elles jouent déjà, seul l\'affichage attend).</p><button class="discret" data-act="toutAfficher">Je connais : tout afficher</button>':'')+'</div></section>'}
  h+=blocPresident();
  h+='<section class="bloc"><div class="panneau"><span class="t">Taille du texte</span>'+blocTexte()+'</div></section>';
  {const bt=([k,n,d])=>'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeActuel()===k)+'">'+n+'<small>'+d+'</small></button>',F=THEMES.filter(t=>t[0].startsWith('fete-')),N=THEMES.filter(t=>!t[0].startsWith('fete-')),enFete=themeActuel().startsWith('fete-');
  h+='<section class="bloc"><div class="panneau"><span class="t">Apparence</span><div class="themes">'+N.map(bt).join('')+'</div>'+(F.length?'<details class="regles themes-fetes"'+(enFete?' open':'')+'><summary>Les fêtes <small>purement visuel</small></summary><div class="themes">'+F.map(bt).join('')+'</div></details>':'')+'</div></section>'} /* 15/12 : les fêtes repliées */
  if(essai()&&!S.enLigue)h+='<section class="bloc"><div class="panneau"><span class="t">Labo : essais</span><div class="ligne-boutons"><button class="discret or" data-act="labo-pacte">Invoquer l\'Avatar</button><button class="discret or" data-act="labo-barnabus">Faire venir Barnabus</button>'+(typeof LEG_AMIS!=='undefined'?LEG_AMIS.map(l=>'<button class="discret" data-act="labo-leg" data-v="'+l.id+'">'+esc(l.nom)+'</button>').join(''):'')+'</div></div></section>';
  h+='<section class="bloc"><div class="panneau"><span class="t">Partie</span><div class="ligne-boutons"><button class="discret or" data-act="titre">Écran titre</button><button class="discret" data-act="exporter" data-v="'+partieId+'">Exporter ce club</button><button class="discret danger" data-act="suppr" data-v="'+partieId+'">Supprimer ce club</button></div><p class="note">Sauvegarde automatique sur cet appareil, à chaque action.</p></div></section>';
  return h}
function vueClub(){
  return vueClubEssai();
  const tabs=[['finances','Finances'],['stade','Stade'],['staff','Encadrement'],['defi','Défi'],['options','Options']];
  if(!tabs.some(t=>t[0]===sous.club))sous.club='finances';
  const tout=vueClubComplet();
  const g={finances:/Trésorerie|Ferveur|Attractivité/,stade:/stade|musée|Médailles|Rivalités/,staff:/Staff|Encadrement|Sponsor/,options:/Apparence/}[sous.club];
  if(sous.club==='defi')return barreSous('club',tabs)+vueDefi()+livreHTML();
  let h=barreSous('club',tabs)+sections(tout,g);
  if(sous.club==='stade'){const AL=albumDe(moiT()),n=AL.length,VG=vignettesAlbum(AL);h+='<section class="bloc"><h2>Album du club <small>'+pl(n,'joueur','joueurs')+' · vignettes '+VG.filter(v=>v.a).length+' / '+VG.length+'</small></h2><div class="panneau"><p class="note" style="margin:0 0 8px">Tous ceux qui ont porté votre maillot, avec leur plus beau match et leur destin.</p><button class="discret or" data-act="album">Ouvrir l\'album</button></div></section>'}
  /* LABO (14/12) : essayer le pacte du Chaos en solo (en ligue, c'est un happening du commissaire) */
  if(sous.club==='options'&&window.LABO&&!S.enLigue)h+='<section class="bloc"><h2>Labo : le pacte du Chaos</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : '+esc(AVATAR_NOM)+' propose son pacte à votre club (écran du match). Sacrifiez 1 à 3 joueurs ; à 3, l\'Avatar frappe à la porte. En ligue, seul le commissaire peut l\'envoyer.</p><button class="discret or" data-act="labo-pacte">Invoquer l\'Avatar</button></div></section>';
  if(sous.club==='options'&&window.LABO)h+='<section class="bloc"><h2>Labo : Barnabus, joueur mythique</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : Barnabus propose de jouer le prochain match au poste de pilier (rebondissement dans le Vestiaire). Sous sa garde, personne ne meurt.</p><button class="discret or" data-act="labo-barnabus">Faire venir Barnabus</button></div></section>';
  if(sous.club==='options'&&window.LABO&&typeof LEG_AMIS!=='undefined')h+='<section class="bloc"><h2>Labo : légendes des amis</h2><div class="panneau"><p class="note" style="margin:0 0 8px">Pour essayer : la légende frappe à la porte de votre club (rebondissement dans le Vestiaire).</p><div class="ligne-boutons">'+LEG_AMIS.map(l=>'<button class="discret or" data-act="labo-leg" data-v="'+l.id+'">'+esc(l.nom)+'</button>').join('')+'</div></div></section>';
  if(sous.club==='options')h+='<section class="bloc"><h2>Taille du texte</h2><div class="panneau">'+blocTexte()+'</div></section>';
  
  if(sous.club==='options')h+='<section class="bloc"><h2>Partie</h2><div class="panneau"><div class="ligne-boutons"><button class="discret or" data-act="titre">Écran titre</button><button class="discret" data-act="exporter" data-v="'+partieId+'">Exporter ce club</button><button class="discret danger" data-act="suppr" data-v="'+partieId+'">Supprimer ce club</button></div><p class="note">Votre club est sauvegardé automatiquement sur cet appareil, à chaque action. L\'écran titre permet de changer d\'équipe ou d\'en fonder une nouvelle.</p></div></section>';
  return h;
}
function formeClub(T){const H=(S.hist||[]).filter(h=>h.s===S.saison&&(h.d===T.id||h.e===T.id)).slice(-4);
  return H.map(h=>{const a=h.d===T.id?h.sc[0]:h.sc[1],b=h.d===T.id?h.sc[1]:h.sc[0];const k=a>b?'v':a<b?'d':'n';return'<i class="f-'+k+'" title="'+(k==='v'?'Victoire':k==='d'?'Défaite':'Nul')+' '+a+'–'+b+'"></i>'}).join('')}
/* LABO : un petit blason par club (couleur du club, motif tiré de son nom, initiale) */
function blason(T,t){t=t||18;const c=T.couleur||'#888',n=(T.court||T.nom||'?').replace(/^(Les|La|Le|L')\s*/i,'');let h=0;for(const ch of (T.nom||n))h=(h*31+ch.charCodeAt(0))>>>0;const m=h%4;
  const motif=m===0?'<path d="M2 9h20" stroke="#0006" stroke-width="3"/>':m===1?'<path d="M12 2v22" stroke="#0006" stroke-width="3"/>':m===2?'<path d="M3 3l18 18" stroke="#0006" stroke-width="3"/>':'<path d="M2 2h10v11H2z" fill="#0005"/>';
  return'<svg class="blason" width="'+t+'" height="'+Math.round(t*1.15)+'" viewBox="0 0 24 28" aria-hidden="true"><path d="M2 2h20v11c0 7-5 11-10 13C7 24 2 20 2 13z" fill="'+c+'" stroke="#f3e6c8" stroke-width="1.6"/>'+motif+'<text x="12" y="17" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" stroke="#0008" stroke-width=".6" font-family="sans-serif">'+esc(n.charAt(0).toUpperCase())+'</text></svg>'}
function vueLigue(){
  const tabs=[['classement','Classement'],['coupe','Coupe'],['adversaires','Rivaux'],['legendes','Légendes']].filter(t=>(t[0]!=='legendes'||notionVue('legendes'))&&(t[0]!=='coupe'||notionVue('coupe')));
  const LQ=S.enLigue&&window.LigueSolo&&LigueSolo.coquilleOnglets?LigueSolo.coquilleOnglets():[]; /* 19/12 : en ligue entre amis, Les matchs, Membres, Commissaire et Guide sont ici */
  if(LQ.length){tabs.unshift(LQ[0]);tabs.push(...LQ.slice(1))}
  if((sous.ligue==='calendrier')||!tabs.some(t=>t[0]===sous.ligue))sous.ligue=LQ.length?'lg-matchs':'classement';
  if(String(sous.ligue).startsWith('lg-'))return barreSous('ligue',tabs)+LigueSolo.coquille(sous.ligue);
  if((sous.ligue==='legendes'))return barreSous('ligue',tabs)+vueLegendesEssai();
  if((sous.ligue==='classement')){const tout=vueLigueComplet(),cal=S.phase==='saison'?sections(tout,/calendrier/i):'';return barreSous('ligue',tabs)+affichesRecherche()+sections(tout,/Classement/)+vitrineReliques()+blocCimetiere()+(cal?'<section class="bloc"><details class="regles"><summary>Calendrier</summary>'+cal+'</details></section>':'')}
  if(S.phase!=='saison'&&sous.ligue==='calendrier')sous.ligue='classement';
  const t=S.phase==='saison'?tabs:tabs.filter(x=>x[0]!=='calendrier');
  const g={classement:/Classement/,coupe:/Coupe du Gourdin|Coupe des Contrées/,adversaires:/De qui/,calendrier:/calendrier/i}[sous.ligue]; /* « Calendrier des autres clubs » aussi */
  return barreSous('ligue',t)+(sous.ligue==='classement'?affichesRecherche():'')+sections(vueLigueComplet(),g);
}
function vueGuide(){
  const ids=new Set(etatsDe(moiT(),onzeDe(moiT()).tit).map(e=>e.id));
  const sec=(t,body,open)=>'<details class="regles"'+(open?' open':'')+'><summary>'+t+'</summary>'+body+'</details>';
  return guideEssai('<div class="voile haut" data-act="voile"><div class="fiche guide" role="dialog" aria-label="Guide"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Guide de Wood Bowl</h2>'
    +sec('Volume de la musique et des bruitages',curseursSon(),false)
    +sec('Lexique : les mots du jeu',lexiqueHTML(),guide==='lexique')
    +((S.signaux||[]).length?sec('Vos « Je ne comprends pas clairement »','<ul>'+S.signaux.slice().reverse().map(x=>'<li><b>'+esc(x.ecran)+'</b><span>Saison '+x.s+', journée '+x.j+(x.mot?' : '+esc(x.mot):'')+'</span></li>').join('')+'</ul>',false):'')
    +sec('Monter au sommet : divisions, coupe, carrière','<ul>'
      +'<li><b>Quatre divisions</b><span>Ligue des Tavernes, des Comtés, des Royaumes, puis le Grand Bol de Bois. Les 2 premiers montent, le dernier descend. Plus haut : adversaires nettement plus forts et plus malins (ils lisent votre dernier plan, marquent votre meilleur joueur, paient l\'arbitre quand l\'enjeu est gros), meilleurs joueurs au marché, recettes plus grosses. Deux <b>cadors</b> par division : mieux entourés, ils se renforcent chaque été.</span></li>'
      +'<li><b>La Coupe du Gourdin</b><span>À élimination directe, avec 2 invités d\'autres divisions. Les tours se jouent juste après les journées 3, 6 et 9 : vos joueurs enchaînent deux matchs. Vous pouvez faire tourner l\'effectif.</span></li>'
      +'<li><b>L\'âge</b><span>Jusqu\'à 22 ans, un joueur progresse plus vite. Vers 28 ans, moins. Dès 30 ans, il perd quelques points chaque été, surtout en vitesse. Vers 32-35 ans, il annonce sa dernière saison puis prend sa retraite, avec un jubilé.</span></li>'
      +'<li><b>Le parrainage</b><span>Un ancien (29 ans et plus) aide un jeune (22 ans et moins) du même poste : le jeune gagne souvent un point de plus à l\'entraînement.</span></li>'
      +'<li><b>Le profil caché</b><span>Mental, régularité et robustesse existent dès le début et comptent en match, mais vous ne les voyez qu\'en montant : le mental en Ligue des Comtés, la régularité en Ligue des Royaumes, la robustesse au Grand Bol de Bois.</span></li></ul>'
      +'<h4>Les cadres des portraits</h4><div class="legende-cadres">'+CADRES.map(c=>'<span><i class="mini-img cad-'+c.k+'"></i>'+c.nom+'<small>'+(c.min?'dès '+c.min:'moins de '+CADRES[1].min)+'</small></span>').join('')+'</div>'
      +'<p class="note">Le cadre suit <b>toujours</b> la valeur au poste. Seules les légendes ont leur propre cadre doré. Une petite pierre au coin du portrait signale en plus : <b>◆ améthyste</b>, un spécialiste de son peuple (niveau Expert ou plus) ; <b>◆ émeraude</b>, un atout caché révélé ; <b>? brume</b>, un joueur qui cache quelque chose d\'exceptionnel, à découvrir en montant.</p>'
      +'<div class="legende-cadres">'+[['cad-leg','Légende'],['cad-argent pierre pierre-spe','Améthyste'],['cad-argent pierre pierre-atout','Émeraude'],['cad-argent pierre pierre-brume','Brume']].map(([k,n])=>'<span><i class="mini-img '+k+'"></i>'+n+'</span>').join('')+'</div>')
    +sec('Comment se gagne un match','<ol class="etapes">'
      +'<li><b>8 temps forts</b><span>Un match se joue en 8 temps forts. À chacun, une équipe a le ballon et tente sa chance, puis chaque camp peut cogner.</span></li>'
      +'<li><b>Qui a le ballon ?</b><span>Additionnez attaque et défense de chaque camp. À 60 contre 40, vous avez le ballon 6 fois sur 10.</span></li>'
      +'<li><b>L\'attaque contre la défense</b><span>On tire la forme du jour de chaque camp (entre ×0,55 et ×1,45). Si votre attaque dépasse leur défense de 18 % : <b>but</b>. Un peu en dessous : <b>occasion manquée</b>.</span></li>'
      +'<li><b>Les coups</b><span>Plus la consigne est brutale et vos cogneurs forts, plus l\'adversaire perd de joueurs. Un blessé ou un expulsé n\'est remplacé que s\'il reste un remplaçant : sinon on joue à 4.</span></li>'
      +'<li><b>Les coups du sort</b><span>Pénalité entre les poteaux (pot-de-vin), but en douce (fourbes, gobelins), arme secrète gobeline, assassinat elfe noir, esquive elfe, nain increvable.</span></li></ol>'
      +'<h4>D\'où viennent l\'attaque et la défense ?</h4><ul>'
      +'<li><b>Les joueurs</b><span>Coureurs : attaque (vitesse surtout). Passeurs : attaque (adresse surtout). Cogneurs : défense (force surtout). Pilier : défense, possession, il protège ses coéquipiers et aide ses coureurs. Chaque note est multipliée par la forme : un joueur à 40 de forme perd 12 %.</span></li>'
      +'<li><b>Les bonus qui multiplient</b><span>États d\'équipe (de −10 % à +8 %), plan de jeu (jusqu\'à +11 % pour un contre), contrer le plan adverse (+8 %), jouer à domicile (+5 %), consigne prudente (−12 % en attaque, +5 % en défense), consigne brutale d\'en face (−7 % en attaque), suivre le conseil du stratège (+1 à +6 %), peuples (nains en défense, orques et humains partout).</span></li>'
      +'<li><b>Le marquage</b><span>Le joueur marqué perd 12 à 28 % d\'efficacité selon votre stratège ; votre attaque perd 3 %.</span></li></ul>'
      +'<p class="note">Le bouton « Comprendre et améliorer mes chances », dans Vestiaire › Match, rejoue votre prochain match des centaines de fois et montre l\'effet de chaque réglage.</p>',guide==='calcul')
    +sec('Conseils de composition','<ul>'
      +'<li><b>La base</b><span>3 cogneurs, 2 coureurs, 1 passeur (ou 1 pilier et 2 cogneurs). Sans cogneur, coureur ou passeur : malus de 8 à 10 %.</span></li>'+LI_STYLES+''
      +'<li><b>Sang pur</b><span>6 titulaires du même peuple : +8 % partout, mais toutes les faiblesses du peuple.</span></li>'
      +'<li><b>Alliances</b><span>Humain + nain + elfe : Vieille alliance et Pacte de l\'Ouest. Orque + gobelin + elfe noir : la Horde et les Coups tordus.'+(typeof PEUPLES_EN_PAUSE!=='undefined'&&PEUPLES_EN_PAUSE.includes('halfelin')?'':' Nain + halfelin (même sur le banc) : le Banquet.')+'</span></li>'
      +'<li><b>Bric et broc</b><span>'+bonusTxt('bric')+'</span></li>'
      +'<li><b>Rivalités</b><span>Elfe et elfe noir, nain et orque, nain et gobelin se gênent. Un humain médiateur atténue.</span></li>'
      +'<li><b>Formations</b><span>4 cogneurs pour le Mur défensif, 3 coureurs pour le Jeu au sol, 2 passeurs pour le Jeu aérien.</span></li></ul>',guide==='compo')
    +sec('Tous les états d\'équipe','<ul>'+ETATS.filter(etatVu).map(e=>'<li class="'+(ids.has(e.id)?'actif':'')+'"><b>'+e.nom+(ids.has(e.id)?' · actif':'')+'</b><span>'+e.cond+' : '+e.effet+'.</span></li>').join('')+'</ul>')
    +sec('Peuples et spécialités','<ul>'+RACE_IDS.map(k=>'<li><b>'+RACES[k].pl+'</b><span>'+esc(ficheRace(k).replace(RACES[k].pl+'. ',''))+'</span></li>').join('')+'</ul>')
    +sec('Plans de jeu : qui bat qui',cartesPlans(),guide==='plans')
    +sec('Les postes','<ul>'+POSTE_IDS.map(po=>'<li><b>'+po+'</b><span>'+POSTES[po].role+'</span></li>').join('')+'</ul>')
    +'<div class="actions"><button class="discret or" data-act="tuto" data-v="go">Revoir la visite guidée</button><button class="gros" data-act="fermer-guide">Fermer</button></div></div></div>');
}
/* LABO (15/12) : le guide avec les mots du Labo, et ce qui a changé */
function guideEssai(h){
  [[/Tous les états d\'équipe/g,'Tous les bonus d\'équipe'],[/États d\'équipe \(/g,'Bonus d\'équipe ('],[/<b>Formations<\/b>/g,'<b>Plans</b>'],
   [/jouer à domicile \(\+5 %\),/g,'jouer à domicile (+5 %), la cible dans le dos (+5 % face au premier quand il a 4 points d\'avance ou plus),']].forEach(([r,t])=>{h=h.replace(r,t)});return h}



/* ================= PRONOSTIC : vos chances, et ce qui les fait bouger ================= */
let legVue=null,prono=false,pronoCache={cle:null,r:null},leviersCache={cle:null,r:null,calcul:false};
function clePronostic(){const moi=moiT();return JSON.stringify([S.saison,S.jour,S.choix,onzeDe(moi).tit.map(p=>p.id),moi.joueurs.map(p=>[p.entr,p.forme,p.blesse]),S.rapport&&S.rapport.niv,moi.or>=coutPot(moi,S)])}
function pronosticCourant(){const c=clePronostic();if(pronoCache.cle!==c)pronoCache={cle:c,r:pronostic(S,S.choix,200)};return pronoCache.r}
const pc=x=>Math.round(x*100)+' %';
/* LABO (13/12) : le curseur d'essai « pourcentages ou mots » pour afficher les chances (à comparer au Labo) */
/* 15/12 : le choix est aussi gardé en mémoire (l'artefact du Labo peut refuser le stockage du navigateur) */
let chMotsMem=null;
const chancesEnMots=()=>false; /* 15/12 : retiré à la demande de Juju (les pourcentages suffisent) */
const motChance=x=>x>=.6?'très bonnes':x>=.45?'bonnes':x>=.3?'ouvertes':x>=.18?'minces':'infimes';
const bascChances=()=>'<button class="lien petit ch-basc" data-act="chMots">Afficher en '+(chancesEnMots()?'pourcentages':'mots')+'</button>';
function barreChances(r,grand){
  const v=Math.round(r.v*100),d=Math.round(r.d*100),n=100-v-d;
  if(chancesEnMots())return'<div class="chances'+(grand?' grand':'')+'"><p class="ch-mots">Chances de victoire : <b>'+motChance(r.v)+'</b>. Risque de défaite : <b>'+(r.d>=.45?'élevé':r.d>=.3?'réel':'faible')+'</b>.</p><div class="barre-ch"><i class="v" style="width:'+v+'%"></i><i class="n" style="width:'+n+'%"></i><i class="d" style="width:'+d+'%"></i></div>'+'</div>';
  return'<div class="chances'+(grand?' grand':'')+'"'+aide("Sur 200 matchs simulés avec le vrai moteur du jeu : la part de victoires, de nuls et de défaites. Changez un ordre, la barre se recalcule.")+'>'
    +'<div class="barre-ch"><i class="v" style="width:'+v+'%">'+(v>=12?v+' %':'')+'</i><i class="n" style="width:'+n+'%">'+(n>=12?n+' %':'')+'</i><i class="d" style="width:'+d+'%">'+(d>=12?d+' %':'')+'</i></div>'
    +'<div class="legende-ch"><span><b class="pv"></b>Victoire '+v+' %</span><span><b class="pn"></b>Nul '+n+' %</span><span><b class="pd"></b>Défaite '+d+' %</span></div></div>';
}
/* 18/12 (ergonomie, étape 1) : vos chances de victoire écrites dans le bouton Jouer */
function pctJouer(){try{const r=pronosticCourant();if(!r)return'';return'<span class="j-pct"><b>'+(chancesEnMots&&chancesEnMots()?esc(motChance(r.v)):Math.round(r.v*100)+' %')+'</b><small>de victoire</small></span>'}catch(e){return''}}
function blocChances(){
  const r=pronosticCourant();if(!r)return'';
  if(modeSimple()){const v=Math.round(r.v*100),d=Math.round(r.d*100),n=100-v-d;return'<details class="vos-chances repli"><summary><span class="t">Vos chances</span> '+(chancesEnMots()?'<b>'+motChance(r.v)+'</b>':'<b>'+v+' %</b> de victoire · '+n+' % nul · '+d+' % défaite')+' <small>détail</small></summary>'+barreChances(r)+'<button class="discret or plein" data-act="prono">Comprendre et améliorer mes chances</button></details>'}
  /* 18/12 (ergonomie) : le pourcentage est dans le bouton Jouer ; ici, la barre compacte et le détail d'un toucher */
  return'<div class="vos-chances c1"><button class="ch-l" data-act="prono"><span class="t">Vos chances</span><span class="score-moy">score moyen '+fr(r.bp.toFixed(1))+' – '+fr(r.bc.toFixed(1))+' · détail ›</span></button>'+barreChances(r)+'</div>';
}
function duelForces(lib,a,b,la,lb){
  const m=Math.max(a,b)*1.1,r=a/b;
  const verdict=r>=1.15?'net avantage pour vous':r>=1.02?'léger avantage pour vous':r>=.92?'très serré':r>=.8?'léger avantage pour eux':'net avantage pour eux';
  return'<div class="duel-f"><div class="lib">'+lib+' <small>'+verdict+'</small></div>'
    +'<div class="ligne-f"><span>'+la+'</span><div class="jf"><i class="moi" style="width:'+Math.round(a/m*100)+'%"></i></div><b>'+Math.round(a)+'</b></div>'
    +'<div class="ligne-f"><span>'+lb+'</span><div class="jf"><i class="eux" style="width:'+Math.round(b/m*100)+'%"></i></div><b>'+Math.round(b)+'</b></div></div>';
}
/* 21/12 (Juju) : le détail des chances en 3-4 lignes essentielles (la barre, le score, les 3 meilleurs réglages) ; le reste replié */
function vuePronostic(){
  const pm=prochainMatch(S);if(!pm)return'';
  const r=pronosticCourant(),f=rapportForces(S,S.choix),adv=pm.adv;
  const poss=Math.round((f.moi.att+f.moi.def)/(f.moi.att+f.moi.def+f.adv.att+f.adv.def)*10);
  let h='<div class="voile haut" data-act="voile"><div class="fiche prono-fiche" role="dialog" aria-label="Pronostic"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>Vos chances contre '+esc(adv.court)+'</h2>'
    +barreChances(r,true)
    +'<p class="note">Score moyen <b>'+fr(r.bp.toFixed(1))+' – '+fr(r.bc.toFixed(1))+'</b> · le ballon <b>'+poss+' fois sur 10</b>.</p>';
  const c=clePronostic();let reste='';
  if(leviersCache.cle!==c){
    h+='<p class="calcul">Le stratège rejoue le match avec chaque réglage…</p>';
    if(!leviersCache.calcul){leviersCache.calcul=true;setTimeout(()=>{leviersCache={cle:c,r:leviersPronostic(S,S.choix,250),calcul:false};if(prono)rendre()},60)}
  }else{
    const L=leviersCache.r.leviers;
    const ligne=(l,i)=>{const dv=Math.round(l.dv*100),cl=dv>=2?'plus':dv<=-2?'moins':'egal';
        return'<div class="levier '+cl+'"><div><b>'+esc(l.nom)+'</b><small>'+esc(l.groupe)+'</small></div><span class="dv">'+(dv>0?'+':'')+dv+'</span><button class="discret" data-act="levier" data-v="'+i+'">Essayer</button></div>'};
    const bons=L.map((l,i)=>[l,i]).filter(([l])=>l.dv>=.02).slice(0,3);
    h+=bons.length?'<h3>Ce qui vous aiderait le plus</h3><div class="leviers">'+bons.map(([l,i])=>ligne(l,i)).join('')+'</div>':'<p class="note">Vos réglages sont déjà les bons : aucun changement ne gagne 2 points.</p>';
    const autres=L.map((l,i)=>[l,i]).filter(([l,i])=>!bons.some(b=>b[1]===i));
    if(autres.length)reste+='<h3>Les autres réglages essayés</h3><div class="leviers">'+autres.map(([l,i])=>ligne(l,i)).join('')+'</div><p class="note">Chaque ligne change un seul réglage et rejoue 250 matchs. Les écarts de 1 ou 2 points relèvent du hasard.</p>';
  }
  reste+='<h3>Le rapport de forces</h3>'
    +duelForces('Quand vous attaquez',f.moi.att,f.adv.def,'Votre attaque','Leur défense')
    +duelForces('Quand ils attaquent',f.moi.def,f.adv.att,'Votre défense','Leur attaque')
    +'<p class="note">'+fr(r.bl.toFixed(1))+' blessé'+(r.bl>=1.5?'s':'')+' par match chez vous. '+(f.moi.etats.length?'Bonus et malus d\'équipe : '+f.moi.etats.map(esc).join(', ')+'. ':'')+(S.rapport?'Votre stratège devine en partie les choix secrets de l\'adversaire.':'Sans stratège, les choix secrets de l\'adversaire sont tirés au hasard : le pronostic est plus flou.')+'</p>';
  h+='<details class="repli prono-plus"><summary>Tout le détail</summary>'+reste+'</details>';
  h+='<div class="actions"><button class="discret" data-act="guide" data-v="calcul">Comment se gagne un match ?</button><button class="gros" data-act="fermer-prono">Fermer</button></div></div></div>';
  return h;
}

/* ================= TUTORIEL : visite guidée ================= */
const TUTO_ALL=[
  {ch:'Le but du jeu',vue:'vestiaire',sous:['vestiaire','match'],cible:null,titre:'Bienvenue au club, patron !',texte:"Barnabus Crâne-Fêlé, quarante ans de pilier, trois dents en moins : votre intendant.<br>Le but : finir <b>premier</b>. Vous ne jouez pas les matchs, <b>vous les préparez</b>. Trois choses font gagner : une équipe <b>en forme</b>, de bons <b>ordres</b>, une <b>caisse</b> saine.<br>Suivez ma flèche, deux minutes."},
  {ch:'Repères',vue:'vestiaire',sous:['vestiaire','match'],cible:'.entete',titre:'Le tableau noir',texte:"Tout en haut, l'essentiel : votre <b>caisse</b> en pièces d'or (po), la <b>journée</b> et votre <b>rang</b>. Le <b>?</b> ouvre le grand livre des règles, à tout moment. Les deux autres boutons font taire la fanfare ou les bruitages, si les voisins se plaignent."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-affiche, .affiche',titre:'L\'affiche de la semaine',texte:"Voilà qui on va cogner cette semaine. À domicile, le public vous donne <b>+5 %</b> (et il lance des choux sur l'arbitre). « Observer cette équipe » montre leurs joueurs. Embauchez un <b>stratège</b> (onglet Club) et il glissera ici son rapport : il devine leur plan et marque ses conseils d'une étoile ★."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.vos-chances',titre:'Ma boule de cristal',texte:"Le jeu <b>rejoue le match 300 fois</b> en cachette : <b style=\"color:#3d7a1f\">vert</b> victoire, <b style=\"color:#9a7a00\">jaune</b> nul, <b style=\"color:#b3261e\">rouge</b> défaite. Changez un ordre : <b>la barre bouge aussitôt</b>."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-cons .seg, .choix .seg',titre:'Ce qu\'on crie au vestiaire',texte:"<b>Prudent</b> : moins de bosses, attaque timide.<br><b>Normal</b> : on joue proprement… presque.<br><b>Brutal</b> : on cogne fort, l'arbitre sort ses cartons. Aucune ne bat les autres : c'est une question de style (les elfes pleurent vite)."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-roue, .seg.tactiques',titre:'Le plan de jeu',texte:"<b>Chaque couleur bat les deux couleurs que pointent ses flèches</b> : +11 % en attaque et en défense. Glissez un disque sur la roue, ou touchez-le. Dans le doute, « Équilibré », au centre, ne trahit jamais."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.m-roue, .seg.tactiques',n:2,titre:'Les bottes secrètes',texte:"Avec certains titulaires (trois orques, trois nains, deux mastodontes…), une <b>signature</b> devient jouable. Elle se range dans le <b>rond de sa couleur</b> : touchez un rond une fois pour le jouer, une deuxième fois pour ouvrir son éventail et choisir le plan rangé dedans. Les plans neutres (comme la Lecture du jeu) sont au centre. Le petit badge rouge montre les signatures que les titulaires d'en face leur permettent, et dans l'éventail, vous pouvez noter ce que vous pensez qu'ils joueront."},
  {ch:'Clé n° 2 : les ordres',vue:'vestiaire',sous:['vestiaire','match'],cible:'.feuille',titre:'Pressé ? Laissez faire le vieux',texte:"« <b>Prêt pour le match ?</b> » vérifie tout et s'ouvre tout seul s'il manque quelque chose. Et si vous avez un ragoût sur le feu : <b>Régler comme le coach</b>, et je choisis titulaires, repos et consigne à votre place. Pas parfait, mais jamais idiot."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste',titre:'Six sur le terrain',texte:"Six joueurs jouent. Le classique : <b>3 cogneurs, 2 coureurs, 1 passeur</b> (ou un pilier à la place d'un cogneur). Sans cogneur, coureur ou passeur : −8 à −10 %.<br>Pastilles <b>dorées</b> : ils s'entendent. <b>Rouges</b> : ils se détestent. « Compo du coach » fait un choix sûr."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste .rj',titre:'Lire un joueur',texte:"Chaque poste a sa note qui compte :<ul><li><b>Cogneur</b> : la force, pour défendre et cogner ;</li><li><b>Coureur</b> : la vitesse, pour marquer ;</li><li><b>Passeur</b> : l'adresse, pour attaquer et passer ;</li><li><b>Pilier</b> : la force. Facultatif, mais il garde le ballon, protège tous ses coéquipiers, les fatigue moins et ouvre la route à vos coureurs.</li>"+(TROISQ_EN_PAUSE?"":"<li><b>Trois-quarts</b> : toutes ses notes comptent autant. Bouche-trou de luxe : il joue le poste qui manque, presque aussi bien qu'un spécialiste, mais ne compte pour aucune combinaison de postes des signatures.</li>")+"</ul>Touchez le portrait pour la carte complète, et une pastille pour son explication."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','equipe'],cible:'.compo-liste .rj-puces',n:2,titre:'Les petites pastilles',texte:"Sous chaque nom, ce qui rend le gaillard unique : son <b>âge</b>, son <b>caractère</b>, le <b>talent de son peuple</b> (🗡 l'assassinat des elfes noirs, 💣 les pétards des gobelins…), un <b>pouvoir de légende</b> en doré, ses <b>cartons</b>, ou combien de matchs il passera à l'infirmerie. Touchez une pastille, elle s'explique."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','entr'],cible:'.e-liste',titre:'La forme, le piège n° 1',texte:"Le piège n° 1 : la forme <b>multiplie tout</b> (à 40, un joueur perd 12 % et casse plus vite). Chaque semaine : <b>repos</b> ou une <b>note à travailler</b>. Le mode « Conseillé » alterne pour vous."},
  {ch:'Jouer',vue:'vestiaire',sous:['vestiaire','match'],cible:'.barre-jouer',titre:'Coup d\'envoi !',texte:"Tout est prêt ? Appuyez ici. Huit temps forts, un peu de chance, puis la gazette vous dit <b>ce qui a fait basculer le match</b>."},
  {ch:'Après le match',vue:'vestiaire',sous:['vestiaire','match'],cible:'nav.onglets button[data-v="gazette"]',titre:'L\'Écho du Gourdin',texte:"Le journal du coin. Il raconte chaque journée, avec plus ou moins de bonne foi. Il se <b>feuillette</b> : rubriques en haut, flèches en bas, ou glissez le doigt. La page « L'analyse » dit <b>pourquoi</b> vous avez gagné ou perdu : c'est là qu'on apprend le métier."},
  {ch:'Clé n° 1 : l\'équipe',vue:'vestiaire',sous:['vestiaire','match'],cible:'nav.onglets button[data-v="effectif"]',titre:'Le marché',texte:"Onglet <b>Effectif</b>, puis <b>Recruter</b>. Les pastilles disent si la recrue <b>s'entendra avec la bande</b> (alliance) ou pas (rivalité). Fauché ? Les <b>jeunes du pays</b> ne coûtent rien et poussent vite, comme la mauvaise herbe."},
  {ch:'Coups bas',vue:'vestiaire',sous:['vestiaire','match'],cible:null,n:4,titre:'Les coups bas',texte:"Entre nous… Dans « <b>Ordres aux joueurs</b> », vos cogneurs peuvent <b>viser</b> un adversaire ou <b>protéger</b> un copain. Et depuis la fiche d'un adversaire, on peut <b>mettre sa tête à prix</b> (10 à 30 po) : trois journées durant, tous les cogneurs du championnat lui courent après. Prudence : certaines légendes se vengent."},
  {ch:'Clé n° 3 : le club',vue:'club',sous:['club','finances'],cible:'.caisse',n:3,titre:'La caisse',texte:"Salaires et encadrement se paient <b>à chaque match</b> ; billetterie, télé et sponsor remplissent. Dans le rouge, les huissiers bloquent les achats.<br>Ici : signez un <b>sponsor</b>, embauchez un <b>stratège</b>, un <b>préparateur</b> ou un <b>chineur</b>."},
  {ch:'Votre routine',vue:'vestiaire',sous:['vestiaire','match'],cible:null,titre:'Votre semaine, en cinq gestes',texte:"<ol><li><b>Entraînement</b> : reposez les fatigués.</li><li><b>Équipe</b> : six titulaires en forme.</li><li><b>Ordres</b> : consigne et plan, l'œil sur la boule de cristal.</li><li><b>Améliorer</b> : essayez les meilleurs leviers.</li><li><b>Jouez</b>, puis lisez la gazette.</li></ol>Toutes les règles sont dans le <b>?</b>. Allez, patron : au boulot, et pas de quartier !"},
];
/* le texte d'une étape, ajusté à la partie (nombre de journées ; en ligue, le marché se fait aux enchères) */
function texteTuto(t){let x=t.texte;const nJ=S&&S.calendrier&&S.calendrier.length;if(nJ)x=x.replace('au bout des 10 journées','au bout des '+nJ+' journées');
  if(S&&S.enLigue&&t.cible&&String(t.cible).includes('marche'))x="Pour recruter, en ligue : des <b>enchères secrètes</b>. Personne ne voit vos mises ; à la clôture, le plus offrant emporte le joueur et paie la deuxième offre + 1 po. Les notes sont estimées par votre <b>chineur</b> : sans lui, elles sont floues. Les pastilles disent si la recrue <b>s'entendra avec la bande</b> (alliance) ou pas (rivalité).";
  return x}
const tutoListe=()=>TUTO_ALL.filter(t=>!t.n||decouv()>=t.n);
let tuto=-1,feuilleOuverte=false;
function tutoAller(i){
  tuto=i;if(i<0||i>=tutoListe().length){tuto=-1;try{localStorage.setItem('woodbowl-tuto','vu')}catch(e){}rendre();return}
  const t=tutoListe()[i];vue=t.vue;if(t.sous)sous[t.sous[0]]=t.sous[1];fiche=null;clubVu=null;offre=null;guide=false;rendre();
}
function tutoPlacer(){
  const t=tutoListe()[tuto];if(!t)return;const bx=document.querySelector('.tuto-bulle'),hl=document.querySelector('.tuto-halo'),fl=document.querySelector('.tuto-fleche');if(!bx)return;
  const el=t.cible&&document.querySelector(t.cible);
  if(el){el.scrollIntoView({block:'center'});let r=el.getBoundingClientRect();
    /* pas assez de place ni au-dessus ni en dessous pour la bulle et la flèche : on remonte la cible en haut de l'écran */
    const besoin=bx.offsetHeight+74;if(r.top<besoin&&innerHeight-r.bottom<besoin){window.scrollBy(0,r.top-70);r=el.getBoundingClientRect()}
    /* cible plus haute que la place disponible : on n'en éclaire que le haut */
    {const maxH=innerHeight-besoin-90;if(r.height>maxH){if(r.top<70||r.top>innerHeight/2){window.scrollBy(0,r.top-70);r=el.getBoundingClientRect()}r={left:r.left,width:r.width,top:r.top,height:maxH,bottom:r.top+maxH}}}
    Object.assign(hl.style,{display:'block',left:(r.left-6)+'px',top:(r.top-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'});
    const bas=innerHeight-r.bottom>=r.top;bx.style.top=bas?Math.min(innerHeight-bx.offsetHeight-12,r.bottom+62)+'px':Math.max(12,r.top-bx.offsetHeight-62)+'px';
    /* la flèche : entre la bulle et la cible, elle pointe vers la cible et fait des allers-retours */
    if(fl){const cx=Math.min(innerWidth-30,Math.max(30,r.left+r.width/2));let fy=bas?r.bottom+8:r.top-56;fy=Math.min(innerHeight-60,Math.max(4,fy));
      Object.assign(fl.style,{display:'block',left:(cx-17)+'px',top:fy+'px'});fl.classList.toggle('vers-bas',!bas)}}
  else{hl.style.display='none';if(fl)fl.style.display='none';bx.style.top=Math.max(12,(innerHeight-bx.offsetHeight)/2)+'px'}
}
/* LABO : un renvoi se voit et s'entend : tampon « RENVOYÉ », la carte s'envole, la porte claque */
const ADIEUX=['Il a emporté le ballon fétiche.','Il claque la porte du vestiaire.','Les supporters lui lancent des choux.','Il promet de se venger.','Il part sans payer sa tournée.','Personne ne le retient.','Il laisse un vieux casque et des dettes.'];
function animDepart(p,gain){try{const d=document.createElement('div');d.className='depart-voile';
  d.innerHTML='<div class="depart-carte"><img alt="" src="'+img(p.race,p.tete)+'"><b>'+esc(p.nom)+'</b><small>'+esc(p.poste)+'</small><span class="depart-tampon">Renvoyé</span></div><p class="depart-mot">'+esc(ADIEUX[Math.floor(Math.random()*ADIEUX.length)].replace(/^Il /,p.sexe==='f'?'Elle ':'Il '))+(gain?' <b>+'+gain+' po</b>':'')+'</p>';
  document.body.appendChild(d);Son.jouer('carte');setTimeout(()=>Son.jouer('porte'),520);if(gain)setTimeout(()=>Son.jouer('piece'),900);
  const fin=()=>{d.classList.add('fin');setTimeout(()=>d.remove(),400)};d.addEventListener('click',fin);setTimeout(fin,2300)}catch(e){}}
function vueTuto(){const t=tutoListe()[tuto];
  return'<button class="tuto-passer" data-act="tuto" data-v="fin">Passer le tutoriel ✕</button><div class="tuto-voile"></div><div class="tuto-halo"></div><div class="tuto-fleche" aria-hidden="true"><svg viewBox="0 0 40 56" width="34" height="48"><path d="M20 2 L38 24 L27 24 L27 54 L13 54 L13 24 L2 24 Z" fill="#ffd84a" stroke="#1c120a" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 9 L31 22" stroke="#fff6c8" stroke-width="2.5" stroke-linecap="round" opacity=".8"/></svg></div><div class="tuto-bulle" role="dialog" aria-label="Tutoriel"><div class="tuto-qui'+(tuto===0?' grand':'')+'"><img src="img/guide_barnabus'+(tuto===0?'_grand':'')+'.jpg" alt="" width="56" height="56"><div><b>Barnabus Crâne-Fêlé</b><small>intendant du club, ancien pilier</small></div></div><div class="tuto-etape"><span>'+esc(t.ch)+'</span><span>'+(tuto+1)+' / '+tutoListe().length+'</span></div><div class="tuto-prog"><i style="width:'+Math.round((tuto+1)/tutoListe().length*100)+'%"></i></div><h3>'+esc(t.titre)+'</h3><div class="tuto-texte">'+texteTuto(t)+'</div>'
    +'<div class="tuto-btns"><button class="discret" data-act="tuto" data-v="fin">Passer</button>'+(tuto>0?'<button class="discret" data-act="tuto" data-v="prec">Précédent</button>':'')+'<button class="discret or" data-act="tuto" data-v="suiv">'+(tuto===tutoListe().length-1?'C\'est parti !':'Suivant')+'</button></div></div>';
}

const ONGLETS=[['vestiaire','Vestiaire'],['gazette','Gazette'],['ligue','Ligue'],['legendes','Légendes'],['marche','Marché'],['club','Club']];
/* LABO : si un écran plante, on l'affiche au lieu de rester bloqué en silence */
function signalerPanne(e,ou){try{const d=document.createElement('div');d.style.cssText='position:fixed;left:8px;right:8px;bottom:70px;z-index:9999;background:#7a1f1f;color:#fff;padding:10px 12px;border-radius:8px;font:14px sans-serif';d.textContent='Oups, un bug ('+ou+') : '+(e&&e.message||e)+'. Fais une capture et envoie-la à Juju.';document.body.appendChild(d);setTimeout(()=>d.remove(),12000)}catch(_){}}
/* 17/12 (Juju) : les volets ouverts ou fermés à la main restent dans cet état quand l'écran se redessine (actualisation de la ligue toutes les 20 s, action…) */
/* 21/12 (Juju : « quand on clique sur un volet, il se referme derrière ») — l'état de l'écran survit à chaque rendre() :
   - VOLETS : chaque <details> ouvert ou fermé à la main garde son état, par clé (écran ou fenêtre + titre du volet + rang parmi les volets de même titre :
     avant, deux volets de même titre, comme les « Ce qu'elle fait » de l'album, s'ouvraient ensemble) ;
   - le défilement de la page et des fenêtres (fiche, guide, courrier…) est remis où il était (avant : il sautait en haut, ou remontait parce que
     la page raccourcissait le temps de rouvrir les volets) ; un défilement voulu par le code (window.scrollTo, scrollIntoView) passe toujours ;
   - SAISIES : un texte tapé mais pas encore validé (nom, lettre, code…) survit, et le champ garde le curseur ;
   - un rendu qui tombe PENDANT un appui (rafraîchissement de la ligue, direct, minuterie) attend que le doigt se lève : sinon le bouton
     touché était remplacé sous le doigt et le toucher était « mangé ». */
const VOLETS=new Map();
const ctxVolet=d=>{const r=d.closest('#app>*');if(!r)return'?';if(r.classList.contains('vue'))return S?'v:'+vue+':'+(sous[vue]||''):'m:'+(window.LG?LG.ecran+':'+LG.onglet:ecran);return'o:'+String(r.className).split(' ').slice(0,2).join('.')};
const baseVolet=d=>{const s=d.querySelector(':scope>summary');if(!s)return null;const t=(s.querySelector('b,.t,.nv-titre,span')||s).textContent.replace(/[0-9]+/g,'').replace(/\s+/g,' ').trim().slice(0,40);return ctxVolet(d)+'|'+(d.className||'')+'|'+t};
function clesVolets(){const n={},M=new Map();document.querySelectorAll('#app details').forEach(d=>{const b=baseVolet(d);if(!b)return;n[b]=(n[b]||0)+1;M.set(d,b+'#'+n[b])});return M}
document.addEventListener('click',e=>{const sm=e.target&&e.target.closest&&e.target.closest('summary');if(sm&&sm.parentElement&&sm.parentElement.tagName==='DETAILS')sm.parentElement._user=1},true);
document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS'||!d._user)return;d._user=0;const k=clesVolets().get(d);if(k)VOLETS.set(k,d.open)},true);
const DEFIL={voulu:0};try{const sT=window.scrollTo.bind(window),sI=Element.prototype.scrollIntoView;window.scrollTo=function(){DEFIL.voulu++;return sT.apply(null,arguments)};Element.prototype.scrollIntoView=function(){DEFIL.voulu++;return sI.apply(this,arguments)}}catch(e){}
const SAISIES=new Map();const cleSaisie=e=>e.id?'#'+e.id:e.dataset&&(e.dataset.mise||e.dataset.champ||e.dataset.cs||e.dataset.hap||e.dataset.sup||e.dataset.ech)?['mise','champ','cs','hap','sup','ech'].map(k=>e.dataset[k]!==undefined?k+'='+e.dataset[k]:'').join(','):null;
const estSaisie=e=>e&&(e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&/^(text|number|search|)$/.test(e.type||'')))&&!e.readOnly;
document.addEventListener('input',e=>{const t=e.target;if(!estSaisie(t)||!t.closest('#app'))return;const k=cleSaisie(t);if(k)SAISIES.set(k,{v:t.value,base:t.defaultValue})},true);
/* un bouton d'action vide les saisies de son bloc (la lettre envoyée, le nom validé ne reviennent pas) */
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-act],[data-l]');if(!b||!SAISIES.size)return;const z=b.closest('details,section,.fiche,.panneau,.lg-carte')||b.parentElement;if(!z)return;z.querySelectorAll('input,textarea').forEach(i=>{const k=cleSaisie(i);if(k)SAISIES.delete(k)})},true);
const POINTE={bas:0,attente:false};
document.addEventListener('pointerdown',e=>{if(e.isPrimary!==false)POINTE.bas=Date.now()},true);
{const leve=()=>{POINTE.bas=0;if(POINTE.attente){POINTE.attente=false;setTimeout(()=>{if(!POINTE.bas)rendre()},0)}};document.addEventListener('pointerup',leve,true);document.addEventListener('pointercancel',leve,true)}
function rendre(){
  if(POINTE.bas&&Date.now()-POINTE.bas<1500){POINTE.attente=true;return} /* le doigt est posé : on redessine dès qu'il se lève */
  POINTE.attente=false;
  const app=document.getElementById('app'),y0=window.scrollY,ecr=S?vue+':'+(sous[vue]||''):'m',defils=[];
  try{if(app){const k=[...app.children],i=k.findIndex(e=>e.tagName==='NAV');(i>=0?k.slice(i+1):[]).forEach(r=>{[r,...r.querySelectorAll('*')].forEach(e=>{if(e.scrollTop>0&&!e.classList.contains('direct-fil'))defils.push([String(e.className),e.scrollTop])})})}}catch(e){}
  const ae=document.activeElement,foc=estSaisie(ae)&&ae.closest('#app')?{k:cleSaisie(ae),a:ae.selectionStart,b:ae.selectionEnd}:null;
  const v0=DEFIL.voulu;
  try{rendre0()}catch(e){console.error(e);signalerPanne(e,'affichage')}
  try{if(VOLETS.size){clesVolets().forEach((k,d)=>{if(VOLETS.has(k)&&d.open!==VOLETS.get(k))d.open=VOLETS.get(k)})}}catch(e){}
  try{if(SAISIES.size)document.querySelectorAll('#app input,#app textarea').forEach(i=>{const k=cleSaisie(i),m=k&&SAISIES.get(k);if(!m)return;if(i.defaultValue!==m.base){SAISIES.delete(k);return}if(i.value!==m.v)i.value=m.v})}catch(e){}
  try{if(foc&&foc.k){const n=[...document.querySelectorAll('#app input,#app textarea')].find(i=>cleSaisie(i)===foc.k);if(n&&document.activeElement!==n){n.focus({preventScroll:true});try{n.setSelectionRange(foc.a,foc.b)}catch(e){}}}}catch(e){}
  try{const vu={};defils.forEach(([c,y])=>{vu[c]=(vu[c]||0);const L=[...document.querySelectorAll('#app *')].filter(e=>String(e.className)===c);const e=L[vu[c]++];if(e&&!e.scrollTop)e.scrollTop=y})}catch(e){}
  if(DEFIL.voulu===v0&&Math.abs(window.scrollY-y0)>1&&(S?vue+':'+(sous[vue]||''):'m')===ecr){DEFIL.voulu--;window.scrollTo(0,y0)}
}
/* LABO : les chiffres qui roulent. Quand la caisse change, le nombre défile de l'ancienne valeur à la nouvelle (vert si ça monte, rouge si ça baisse). */
const rouleVals={};let rouleAnims={};
function rouler(){document.querySelectorAll('[data-roule]').forEach(el=>{const k=el.dataset.roule,v=+el.dataset.v,a=rouleVals[k];rouleVals[k]=v;
  if(a===undefined||a===v||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const suf=el.textContent.replace(/^-?[\d\s]+/,''),t0=performance.now(),D=Math.min(900,350+Math.abs(v-a)*8);el.classList.add(v>a?'roule-up':'roule-down');Son.jouer('piece');
  cancelAnimationFrame(rouleAnims[k]);const f=t=>{const x=Math.min(1,(t-t0)/D),e=1-Math.pow(1-x,3),n=Math.round(a+(v-a)*e);const cur=document.querySelector('[data-roule="'+k+'"]');if(cur)cur.textContent=n+suf;
    if(x<1)rouleAnims[k]=requestAnimationFrame(f);else if(cur)cur.classList.remove('roule-up','roule-down')};rouleAnims[k]=requestAnimationFrame(f)})}
/* LABO : un tampon (Blessé, Suspendu) claque sur la carte la première fois qu'on le voit, puis reste sage */
const tamponsVus=new Set();let tamponsPrets=false;
function tamponNeuf(p,t){const k=p.id+':'+t;if(tamponsVus.has(k))return false;tamponsVus.add(k);return tamponsPrets}
/* LABO (15/12) : un mot par idée. « plan » pour les plans (signature pour les plans spéciaux), « bonus d'équipe » pour les états,
   « Ambiance » pour la famille de bonus qui s'appelait « Vestiaire » (comme l'onglet), « Parfaite » pour le dernier niveau de maîtrise. */
const LEX_ESSAI=[[/carnet des schémas/g,'album des signatures'],[/carnet de schémas/g,'album des signatures'],[/un schéma secret/g,'une signature secrète'],[/schémas secrets/g,'signatures secrètes'],
  [/une formation inconnue/g,'un plan inconnu'],[/Une formation inconnue/g,'Un plan inconnu'],[/Les formations/g,'Les plans'],
  [/Aucun état d'équipe actif/g,'Aucun bonus d\'équipe'],[/états d'équipe/g,'bonus d\'équipe'],[/état d'équipe/g,'bonus d\'équipe']];
function lexEssai(h){LEX_ESSAI.forEach(([r,t])=>{h=h.replace(r,t)});return h}
/* 19/12 (navigation en 5 onglets, d'après l'audit labo10/ergonomie.md) : Match · Effectif · Gazette · Ligue · Club.
   Les écrans internes ne changent pas de nom (vue « vestiaire » + sous-onglet, vue « marche ») : chaque onglet regroupe des écrans existants,
   donc tous les anciens boutons (« Équipe », « Au marché »…) mènent toujours au bon endroit et allument le bon onglet.
   Match = vestiaire:match (ou la fin de saison) ; Effectif = vestiaire:equipe, vestiaire:entr et le marché (enchères en ligue). */
const ONGLETS5=[['match','Match'],['effectif','Effectif'],['gazette','Gazette'],['ligue','Ligue'],['club','Club']];
let dernEff='equipe';
const estEffectif=()=>vue==='marche'||(vue==='vestiaire'&&(sous.vestiaire==='equipe'||sous.vestiaire==='entr'));
function ongletActif(){if(vue==='vestiaire')return estEffectif()?'effectif':'match';if(vue==='marche')return'effectif';if(vue==='legendes')return'ligue';return vue}
function mercatoAlerte(){try{if(S.enLigue&&window.LigueSolo&&LigueSolo.mercatoOuvert)return LigueSolo.mercatoOuvert();return ouvertL('marche')&&nouveauL('marche')}catch(e){return false}}
function navOnglets(){const a=ongletActif(),m=mercatoAlerte();
  return'<nav class="onglets cinq nav5" aria-label="Onglets"><div>'+ONGLETS5.map(([k,l])=>{const d=k==='match'?' data-v="vestiaire" data-s="match"':' data-v="'+k+'"';
    return'<button data-act="vue"'+d+' data-o="'+k+'" class="o-'+k+(k==='effectif'&&m?' nouveau':'')+'"'+(a===k?' aria-current="page"':'')+'><span class="o-ico">'+svg(k)+(k==='effectif'&&m?'<i class="o-pt" aria-label="'+(S.enLigue?'mercato ouvert':'nouveau')+'"></i>':'')+'</span>'+l+'</button>'}).join('')+'</div></nav>'}
/* les sous-onglets de l'Effectif : Joueurs · Entraînement · Recruter (marché, enchères, chineur, échanges) */
function barreEffectif(){const inter=S.phase==='inter',m=mercatoAlerte();
  const it=[['equipe','👥 Joueurs'],!inter&&ouvertL('entr')?['entr','🏋️ Entraînement',nouveauL('entr')?'★':'']:null,ouvertL('marche')?['marche','🛒 Recruter',m?'!':'']:null].filter(Boolean);
  const cur=vue==='marche'?'marche':sous.vestiaire;
  return'<div class="sous sous-eff" role="tablist">'+it.map(([k,l,b])=>'<button role="tab" '+(k==='marche'?'data-act="vue" data-v="marche"':'data-act="sous" data-v="vestiaire:'+k+'"')+' aria-selected="'+(cur===k)+'">'+l+(b?'<i>'+b+'</i>':'')+'</button>').join('')+'</div>'}
function rendre0(){cacherBulle();
  if(!S){$app.innerHTML=({titre:vueTitre,solo:vueSolo,nouvelle:vueAccueil,multi:vueMulti,reglages:vueReglages}[ecran]||vueTitre)()+(message?vueMessage():'')+(confirmation?vueConfirm():'');return}
  /* en ligue entre amis (S.enLigue), on garde tous les écrans du solo ; ligue-ui.js remplace le marché par les enchères et ajoute un bandeau */
  /* 21/12 (Juju) : pendant le match en direct, RIEN derrière : ni la une de la gazette (la star du match), ni le score, ni le classement, ni la caisse,
     ni médaille, deuil, brève ou courrier qui trahirait l'issue. Fond neutre, puis la gazette se découvre à la fin du direct. */
  if(direct){$app.innerHTML=lexEssai('<div class="direct-fond" aria-hidden="true"></div>'+vueDirect()+(message?vueMessage():'')+(confirmation?vueConfirm():''));tombe=false;return}
  const EL=!!S.enLigue&&!!window.LigueSolo;
  if((vue==='legendes')){vue='ligue';sous.ligue='legendes'}
  ecranAide(); /* compte les visites d'écran : une aide vue ne revient pas quand on revient */
  let v={vestiaire:vueVestiaire,gazette:vueGazette,ligue:vueLigue,legendes:vueLegendes,marche:EL?LigueSolo.marche:vueMarche,club:vueClub}[vue]();
  if(EL)v=LigueSolo.bandeau()+LigueSolo.habiller(v);
  const cleV=vue+':'+(sous[vue]||'');const neuf=cleV!==derniereVue;derniereVue=cleV;
  if(vue==='marche'){dernEff='marche';v=barreEffectif()+v}
  $app.innerHTML=lexEssai(entete()+'<div class="vue'+(neuf?' entre':'')+'">'+v+'</div>'+navOnglets()
    +(offre?vueOffre():fiche!==null?vueFiche():clubVu!==null?vueClubAdv():tiroir?vueTiroir():pretVu?vuePret():'')+(legVue?vueFicheLegende():'')+(prono?vuePronostic():'')+(guide?vueGuide():'')+(carnetVu?vueCarnet():'')+(courrierVu&&fiche===null&&!guide&&!offre&&clubVu===null&&!tiroir&&!pretVu&&!legVue&&!prono?vueCourrier():'')+(albumVu?vueAlbum():'')+(direct?vueDirect():ceremonie&&vue==='gazette'?vueCeremonie():(retourEnAttente()?vueRetour():''))+(!direct&&!ceremonie&&!retourEnAttente()&&medNouv.length?vueMedaille():'')+vueGuide1()+(dangerVu!==null?vueDanger():'')+(stageVu!==null?vueStageBulle():'')+(medVu!==null?vueMedailles():'')+(message?vueMessage():'')+(confirmation?vueConfirm():'')+(tuto>=0?vueTuto():'')+(deuil?vueDeuil():''));
  tombe=false;rouler();tamponsPrets=true;if(vue==='vestiaire')apresDessinMatch();
  if(vue==='gazette')try{lierNomsGazette()}catch(e){}
  if(tuto>=0)requestAnimationFrame(tutoPlacer);
  if(S&&S.guide)requestAnimationFrame(guidePlacer);
  const sel=document.querySelector('.sommaire [aria-selected="true"]');if(sel){const so=sel.parentNode;so.scrollLeft=sel.offsetLeft-so.clientWidth/2+sel.offsetWidth/2}
}
const AMB={vestiaire:'vestiaire',marche:'club',gazette:'gazette',ligue:'club',legendes:'gazette',club:'club'};

/* ---------- Actions ---------- */
function preparerOpts(){}
function nomEcran(){if(fiche!==null)return'Fiche d\'un joueur';if(prono)return'Mes chances';if(guide)return'Guide';if(clubVu!==null)return'Fiche d\'un club adverse';return({vestiaire:'Vestiaire',gazette:'Gazette',ligue:'Classement',legendes:'Légendes',marche:'Marché',club:'Club'})[vue]||vue}
function demander(titre,texte,ok,fn,non){confirmation={titre,texte,ok,fn,non};Son.jouer('carte')}
function informer(titre,texte,son){message={titre,texte};Son.jouer(son||'carte')}
function deplacer(T,id,sens){const banc=onzeDe(T).reste;const i=banc.findIndex(p=>p.id===id),j=i+sens;if(i<0||j<0||j>=banc.length)return;const a=T.joueurs.indexOf(banc[i]),b=T.joueurs.indexOf(banc[j]);[T.joueurs[a],T.joueurs[b]]=[T.joueurs[b],T.joueurs[a]]}
function lancerJournee(){
  coachDefaut();coachFait='';
  Son.jouer('tambour');setTimeout(()=>Son.jouer('sifflet'),700);
  annulCompo=null;flashJ=[];selJ=null;
  const carnetAvant=((moiT().strat||{}).carnet||[]).slice(),avMatch=instantane();
  if(S.saison===1&&!(S.jour||0))try{localStorage.setItem('wb-mission','ok')}catch(e){}
  completerEquipe(moiT()); /* LABO 10/10 (t2) : les remplaçants que le moteur aurait fait entrer deviennent titulaires (annoncé avant, dans le carnet et sous « Jouer ») */
  entAvant=avMatch&&avMatch.ent;const g=jouerJournee(S);try{trancherDefiH(S.gazettes[S.gazettes.length-1])}catch(e){}try{noterRevoir()}catch(e){}vue='gazette';numero=-1;pageG=0;tombe=true;
  if(S.guide&&S.guide.e<=2){S.guide.e=3;const gz=S.gazettes[S.gazettes.length-1];if(gz&&gz.pourquoi)pageG=1}window.scrollTo(0,0);Son.ambiance('gazette');
  decouvertes=((moiT().strat||{}).carnet||[]).filter(k=>!carnetAvant.includes(k));apresMatch(avMatch);try{declicsNotions()}catch(e){}
  {const gz=S.gazettes[S.gazettes.length-1];if(gz&&gz.final){const E=etapesCeremonie(gz.final);if(E.length)ceremonie={E,i:0,s:gz.saison||S.saison}}}
  verifierMedailles();
  const apres=()=>{if(decouvertes.length)setTimeout(()=>{Son.jouer('fanfare');rendre()},900);if((S.deuils||[]).some(d=>!d.vu))setTimeout(()=>{deuilSuivant();rendre()},600);
    clearTimeout(finJournee);finJournee=setTimeout(()=>{Son.jouer('journal');setTimeout(()=>Son.jouer(g&&g.victoire>0?'fanfare':g&&g.victoire<0?'triste':'foule'),350)},300)};
  if(!lancerDirect(S.gazettes[S.gazettes.length-1],apres)){setTimeout(()=>Son.jouer('foule'),1200);setTimeout(apres,2000)}
}
/* LABO : le match en direct — le récit défile minute par minute avant la gazette (désactivable dans les réglages) */
let derniereVue='',direct=null,decouvertes=[],ceremonie=null;
/* ---------- LABO : l'après-match ----------
   Les progrès qui passaient inaperçus deviennent de petites fêtes, une fois le match et la cérémonie passés :
   « Niveau supérieur ! » quand un plan de jeu gagne un palier de maîtrise, puis le bilan de la semaine d'entraînement
   (notes gagnées, dizaine de note de poste franchie, plafond atteint, paliers de carrière : 10, 25, 50, 100… matchs, premier but, 10, 25, 50, 100 buts). */
let suite=[],suiteJouee=null;
const PALIERS_M=[10,25,50,100,150,200,300],PALIERS_B=[1,10,25,50,100,150];
const nomPalierM=n=>n+'e match',nomPalierB=n=>n===1?'premier but':n+'e but';
function instantane(){try{const T=moiT();if(!T)return null;const N={},X={};Object.keys(TACTIQUES).forEach(k=>{N[k]=palierDe(T,k);X[k]=((T.strat||{}).xp||{})[k]||0});
  return{ent:{or:T.or,rang:rangDe(S,0),jour:S.jour||0,po:!!(S.po&&S.jour>=S.po.debut),phase:S.phase},N,X,J:T.joueurs.filter(p=>!p.temp&&!p.mort).map(p=>({id:p.id,f:p.f,v:p.v,t:p.t,sp:p.sp||0,np:notePoste(p),m:p.matchs||0,b:p.buts||0}))}}catch(e){return null}}
function apresMatch(av){try{if(!av)return;const T=moiT();if(!T)return;
  Object.keys(av.N).forEach(k=>{const n=palierDe(T,k);if(n>av.N[k]&&connaitTac(T,k))suite.push({t:'niveau',k,n})});
  if(av.X)Object.keys(av.X).forEach(k=>{const x=((T.strat||{}).xp||{})[k]||0;if(x>av.X[k]&&palierDe(T,k)===av.N[k]&&connaitTac(T,k)&&palierDe(T,k)<3&&k!=='equilibre')suite.push({t:'xp',k,a:av.X[k]})}); /* LABO (15/12) : la barre d'expérience qui avance */
  const L=[];av.J.forEach(a=>{const p=T.joueurs.find(x=>x.id===a.id);if(!p||p.mort)return;const d={};['f','v','t','sp'].forEach(k=>{const x=(k==='sp'?(p.sp||0):p[k])-a[k];if(x>0)d[k]=x});
    const pal=PALIERS_M.filter(n=>a.m<n&&(p.matchs||0)>=n).map(nomPalierM).concat(PALIERS_B.filter(n=>a.b<n&&(p.buts||0)>=n).map(nomPalierB));
    const np=notePoste(p),diz=np>=50&&Math.floor(np/10)>Math.floor(a.np/10)?Math.floor(np/10)*10:0,max=p.gain&&p.gain.max&&ENTR[p.gain.max.de]?ENTR[p.gain.max.de].nom.toLowerCase():null;
    if(Object.keys(d).length||pal.length||diz||max)L.push({id:p.id,nom:p.nom,race:p.race,tete:p.tete,poste:p.poste,d,np,np0:a.np,pal,diz,max})});
  L.sort((a,b)=>(b.pal.length+(b.diz?1:0))-(a.pal.length+(a.diz?1:0))||Object.values(b.d).reduce((x,y)=>x+y,0)-Object.values(a.d).reduce((x,y)=>x+y,0));
  if(!L.length)return;
  const v=suite.find(x=>x.t==='bilan');if(v){(v.tous||v.L).forEach(o=>{const b=L.find(x=>x.id===o.id);if(!b){L.push(o);return}
    Object.keys(o.d).forEach(k=>{b.d[k]=(b.d[k]||0)+o.d[k]});b.pal=o.pal.concat(b.pal);b.np0=o.np0;b.diz=b.diz||o.diz;b.max=b.max||o.max});suite.splice(suite.indexOf(v),1)}
  L.sort((a,b)=>(b.pal.length+(b.diz?1:0))-(a.pal.length+(a.diz?1:0))||Object.values(b.d).reduce((x,y)=>x+y,0)-Object.values(a.d).reduce((x,y)=>x+y,0));
  suite.push({t:'bilan',L:L.slice(0,8),tous:L,n:L.length})}catch(e){console.error(e)}}
/* LABO 10/10 (t4) : UN seul retour au vestiaire après le match. Ce qui est nouveau (signature découverte, palier de plan,
   barre d'expérience, progrès de la semaine, médailles) tient dans une seule fenêtre, avec un seul bouton. Le plus beau moment
   (découverte, sinon palier) garde sa mise en scène en tête ; le reste suit, en petit, dans la même fenêtre. */
let retourJoue=null;
function retourEnAttente(){return vue==='gazette'&&!direct&&!ceremonie&&!deuil&&(decouvertes.length>0||suite.length>0)}
function fermerRetour(){decouvertes=[];suite=[];medNouv=[];clearTimeout(medT);medT=null}
function vueSuite(){return vueRetour()}
function vueDecouverte(){return vueRetour()}
function vueRetour(){
  decouvertes=decouvertes.filter(k=>SCHEMAS[k]||ETATS_SECRETS[k]);
  const T=moiT(),dk=decouvertes[0],main=dk?{t:'decouv',k:dk}:(suite.find(x=>x.t==='niveau')||suite.find(x=>x.t==='bilan')||suite[0]);
  if(!main){suite=[];return''}
  const cle=main.t+':'+(main.k||'')+':'+(main.n||''),fixe=retourJoue===cle;
  if(!fixe){retourJoue=cle;setTimeout(()=>Son.jouer(main.t==='decouv'?'carte':main.t==='niveau'?'fanfare':'piece'),main.t==='decouv'?1150:main.t==='niveau'?500:200)}
  /* le reste, en petit */
  const autres=decouvertes.filter(k=>k!==dk),niv=suite.filter(x=>x.t==='niveau'&&x!==main),xp=suite.filter(x=>x.t==='xp'&&x!==main),bil=suite.find(x=>x.t==='bilan'&&x!==main);
  const meds=medNouv.map(k=>MEDAILLES.find(m=>m[0]===k)).filter(Boolean);
  let r='';
  if(autres.length||niv.length||meds.length)r+='<div class="rp-liste">'
    +autres.map(k=>{const sc=SCHEMAS[k],e=ETATS_SECRETS[k];return'<div class="rp-l">'+(sc?embleme(k,30):'<span class="rp-ico">✦</span>')+'<span><small>'+(sc?'Nouvelle signature':'État secret')+'</small><b>'+esc((sc||e).nom)+'</b><i>'+esc((sc||e).cond||'')+'</i></span></div>'}).join('')
    +niv.map(x=>'<div class="rp-l">'+(SCHEMAS[x.k]?embleme(x.k,30):'<span class="rp-ico">▲</span>')+'<span><small>Nouveau palier</small><b>'+esc(TACTIQUES[x.k].nom)+' : '+MAIT_NOMS[x.n]+'</b></span></div>').join('')
    +meds.map(m=>'<div class="rp-l med"><span class="rp-ico">🏅</span><span><small>Médaille de manager</small><b>'+esc(m[1])+'</b><i>'+esc(m[2])+'</i></span></div>').join('')+'</div>';
  if(xp.length&&main.t!=='xp'||xp.length>1)r+=xp.filter(x=>x!==main).map(x=>'<div class="rp-xp"><small>Votre plan progresse</small><b>'+(SCHEMAS[x.k]?embleme(x.k,22)+' ':'')+esc(TACTIQUES[x.k].nom)+'</b>'+barreXP(T,x.k,{a:x.a})+'</div>').join('');
  if(bil)r+='<h3 class="rp-h">Ils ont progressé</h3>'+listeBilan(bil);
  const bout='<div class="actions"><button class="gros" data-act="suiteOk">Au boulot !</button></div>';
  const voile=(c,st)=>'<div class="voile haut suite-voile'+(fixe?' fixe':'')+(c==='decouv'?' decouv-voile':'')+'"'+(st?' style="'+st+'"':'')+'>';
  if(main.t==='decouv'){const k=dk,sc=SCHEMAS[k],e=ETATS_SECRETS[k];
    const nom=esc((sc||e).nom),lettres=[...(sc||e).nom].map((c,i)=>'<span style="--i:'+i+'">'+(c===' '?'&nbsp;':esc(c))+'</span>').join('');
    const etincelles=Array.from({length:14},(_,i)=>'<i style="--a:'+(i*360/14+(i%3)*9)+'deg;--d:'+(90+(i*37)%70)+'px;--t:'+(.55+(i%4)*.12)+'s"></i>').join('');
    return voile('decouv','--sc:'+(sc?sc.couleur:'#e9b949'))+'<div class="fiche decouverte retour" role="dialog" aria-label="Découverte : '+nom+'">'
      +'<div class="decouv-scene"><div class="decouv-rayons"></div><div class="decouv-etinc">'+etincelles+'</div>'
      +'<div class="decouv-embl">'+(sc?embleme(k,96):'<span class="decouv-q">✦</span>')+'</div>'
      +'<div class="carte-flip"><div class="cf-dos">?</div><div class="cf-face'+(sc?' sig':'')+'" style="'+(sc?'--sc:'+sc.couleur:'')+'">'+(sc?embleme(k,52):'')+'<span class="cf-type">'+(sc?'Nouvelle signature':'État secret')+'</span><b class="cf-nom" aria-label="'+nom+'">'+lettres+'</b><i>'+esc((sc||e).cond)+'</i><p>'+esc(sc?sc.paliers[0]:e.effet+'.')+'</p></div></div></div>'
      +'<p class="note decouv-pied" style="text-align:center">'+(sc?'Elle entre dans l\'album. Rejouez-la pour la maîtriser : elle gagne un pouvoir à « Maîtrisée » et à « Signature ».':'Il jouera tout seul, chaque fois que la situation se présentera.')+'</p>'
      +(r?'<div class="decouv-pied rp">'+r+'</div>':'')+bout.replace('class="actions"','class="actions decouv-pied"')+'</div></div>'}
  if(main.t==='niveau'){const x=main,sc=SCHEMAS[x.k],t=TACTIQUES[x.k],coul=sc?sc.couleur:coulHex(x.k);
    const pouv=PALIER_OUVRE[x.n]+(x.n>=3&&SIGNATURE[x.k]&&!sc?' Pouvoir de signature : '+SIGNATURE[x.k]:'');
    return voile('niveau','--sc:'+coul)+'<div class="fiche niveau-sup retour" role="dialog" aria-label="Niveau supérieur">'
      +'<p class="ns-k">Nouveau palier !</p><div class="ns-coeur"><div class="ns-rayons"></div>'+(sc?'<div class="ns-embl">'+embleme(x.k,84)+'</div>':'<div class="ns-rond" style="background:'+coul+'">'+esc(t.nom.charAt(0))+'</div>')+'</div>'
      +'<h2>'+esc(t.nom)+'</h2><div class="ns-barre"><i></i></div><p class="ns-niv"><span>'+MAIT_NOMS[x.n-1]+'</span> → <b>'+MAIT_NOMS[x.n]+'</b></p><p class="ns-pouv">'+esc(pouv)+'</p>'
      +(x.n<3?'<p class="note">Prochain palier, « '+MAIT_NOMS[x.n+1]+' », en continuant de la jouer (plus vite en gagnant).</p>':'<p class="note">Le plus haut palier.</p>')+(r?'<div class="rp">'+r+'</div>':'')+bout+'</div></div>'}
  if(main.t==='xp'){const t=TACTIQUES[main.k];
    return voile('xp')+'<div class="fiche xp-fiche retour" role="dialog" aria-label="Retour au vestiaire"><p class="be-k">Retour au vestiaire</p><h2>'+(SCHEMAS[main.k]?embleme(main.k,34)+' ':'')+esc(t.nom)+'</h2><p class="note" style="margin-top:0">Votre plan progresse.</p>'+barreXP(T,main.k,{a:main.a})+(r?'<div class="rp">'+r+'</div>':'')+bout+'</div></div>'}
  /* le bilan en tête : les barres de plan passent au-dessus */
  const xpH=xp.map(x=>'<div class="rp-xp"><small>Votre plan progresse</small><b>'+(SCHEMAS[x.k]?embleme(x.k,22)+' ':'')+esc(TACTIQUES[x.k].nom)+'</b>'+barreXP(T,x.k,{a:x.a})+'</div>').join('');
  r=r.replace(xpH,'');
  return voile('bilan')+'<div class="fiche bilan-ent retour" role="dialog" aria-label="Retour au vestiaire"><p class="be-k">Retour au vestiaire</p>'+(xpH||r?'<div class="rp-haut">'+r+xpH+'</div>':'')+'<h2>Ils ont progressé</h2>'+listeBilan(main)+bout+'</div></div>'}
function listeBilan(x){const L=x.L.slice(0,5),n=x.n||x.L.length;return'<div class="be-liste">'
    +L.map((b,i)=>'<div class="be-l" style="--i:'+i+'"><img alt="" src="'+img(b.race,b.tete)+'"><div><b>'+esc(b.nom)+'</b><div class="be-puces">'
      +Object.keys(b.d).map(k=>'<span class="be-g">+'+b.d[k]+' '+ENTR[k].court+'</span>').join('')
      +(b.diz?'<span class="be-diz">★ note de poste '+b.diz+'</span>':'')+(b.max?'<span class="be-max">plafond atteint en '+esc(b.max)+'</span>':'')
      +b.pal.map(t=>'<span class="be-pal">🏅 '+esc(t)+'</span>').join('')+'</div></div><span class="be-np num">'+b.np+'</span></div>').join('')+'</div>'
    +(n>L.length?'<p class="note">Et '+pl(n-L.length,'autre joueur','autres joueurs')+' (le détail est sur leur fiche).</p>':'')}
/* les badges de carrière, sur la carte du joueur */
function badgesCarriere(p){const m=PALIERS_M.filter(n=>(p.matchs||0)>=n).pop(),b=PALIERS_B.filter(n=>(p.buts||0)>=n).pop();if(!m&&!b)return'';
  return'<div class="badges-c">'+(m?'<span title="Matchs joués">🏅 '+pl(m,'match')+'</span>':'')+(b?'<span title="Buts marqués">⚽ '+(b===1?'premier but':b+' buts')+'</span>':'')+'</div>'}
/* LABO : la cérémonie de fin de saison, écran par écran (podium, joueur de la saison, objectif, montée ou descente) */
function etapesCeremonie(f){const E=[];
  E.push({t:'Le podium',h:'<ol class="podium">'+(f.podium||[]).map((n,i)=>'<li class="p'+(i+1)+'"><span>'+(i+1)+'</span><b>'+esc(n)+'</b></li>').join('')+'</ol><p>Vous finissez <b>'+f.rang+(f.rang===1?'er':'e')+'</b>'+(f.prix?' : '+f.prix+' po de prime de classement.':'.')+'</p>'});
  const j=(f.trophees||[]).find(x=>x.grand);if(j)E.push({t:j.titre,h:'<div class="cer-portrait"><img alt="" src="'+img(j.race,j.tete)+'"></div><p><b>'+esc(j.nom)+'</b> ('+esc(j.club)+')<br><small>'+esc(j.detail||'')+'</small></p>'+(j.moi?'<p class="cer-or">C\'est l\'un des vôtres !</p>':'')});
  {const T2=(f.trophees||[]).filter(x=>!x.grand&&x.titre);if(T2.length)E.push({t:'La remise des prix',h:'<div class="cer-prix">'+T2.map(x=>'<div class="'+(x.moi?'moi':'')+'"><img alt="" src="'+img(x.race,x.tete)+'"><span><b>'+esc(x.titre)+'</b>'+esc(x.nom)+' <small>'+esc(x.club)+' · '+esc(x.detail||'')+'</small></span></div>').join('')+'</div>'+(T2.some(x=>x.moi)?'<p class="cer-or">Des vôtres sur l\'estrade !</p>':'')})}
  if(f.objPres){const o=f.objPres;E.push({t:'Le président',h:'<p>« '+esc(o.txt)+' »</p><p class="cer-verdict '+(o.ok?'ok':o.furieux?'ko':'')+'">'+(o.ok?'Objectif atteint ! +'+o.prime+' po.':o.furieux?'Objectif manqué de loin. Le président est furieux.':'Objectif manqué de peu.')+'</p>'+(o.defi?'<p class="cer-defi">'+esc(ligneDefiPeuple(o.defi))+'</p>':'')})}
  {const k=f.mouv&&f.mouv.k;
   if(k==='sacre')E.push({t:'Sacrés !',h:'<p class="cer-score">🏆</p><p class="cer-verdict ok">Champions de '+esc(f.division||f.vers)+', la plus haute division du royaume !</p><p>Votre nom est gravé pour toujours au palmarès.</p>'});
   else if(k==='monte')E.push({t:'Montée !',h:'<p class="cer-verdict ok">Votre club monte !</p><p>La saison prochaine, vous jouerez dans : <b>'+esc(f.vers)+'</b>.</p>'});
   else if(k==='descend')E.push({t:'Descente',h:'<p class="cer-verdict ko">Votre club descend.</p><p>La saison prochaine, vous jouerez dans : <b>'+esc(f.vers)+'</b>.</p>'})}
  if(f.legendes)E.push({t:'Le Match des Légendes',h:'<p class="cer-score">'+f.legendes.score[0]+' – '+f.legendes.score[1]+'</p><p>'+(f.legendes.victoire?'Victoire historique contre les légendes !':f.legendes.nul?'Un nul face aux légendes.':'Les légendes ont gagné, cette fois.')+'</p>'});
  return E}
function vueCeremonie(){const E=ceremonie.E,i=ceremonie.i,e=E[i];
  return'<div class="voile haut"><div class="fiche ceremonie" role="dialog" aria-label="Fin de saison"><span class="cer-k">Fin de la saison '+ceremonie.s+' · '+(i+1)+' / '+E.length+'</span><h2>'+esc(e.t)+'</h2><div class="cer-c">'+e.h+'</div><div class="actions"><button class="discret" data-act="cerFin">Passer</button><button class="gros" data-act="cerSuiv">'+(i<E.length-1?'Suite':'Lire la gazette')+'</button></div></div></div>'}
/* LABO : une découverte (schéma ou état secret) se révèle comme une carte qu'on retourne */
/* LABO : la révélation d'une signature, en trois temps : l'emblème jaillit dans la nuit (rayons, étincelles), la carte se retourne, le nom s'écrit lettre par lettre.
   L'animation ne se joue qu'une fois par découverte (un nouvel affichage la montre déjà retournée). */
function directActif(){try{return localStorage.getItem('wb-direct')!=='0'}catch(e){return true}}
/* LABO 10/10 (t5) : pendant le direct, l'en-tête garde l'or et le classement d'avant le match (instantane().ent) : pas de « 4e » à 0–0 */
let entAvant=null;
function lancerDirect(g,apres,manques,live){const ea=(manques||0)<=1?entAvant:null;entAvant=null;if(!directActif()||!g||!g.article||!S)return false;
  const sc=g.article.score||'',m=sc.match(/^(.*) (\d+) – (\d+) (.*)$/);if(!m)return false;
  const moi=moiT().court,dom=m[1]===moi;const L=(g.article.paras||[]).filter(x=>x&&x.t);
  clearInterval((direct||{}).tic);
  /* LABO (13/12, lot 6) : le but décisif (le dernier du vainqueur) se joue au ralenti. 15/12 (Juju) : retiré, il gâchait le suspense */
  {const gagne=+(dom?m[2]:m[3])>+(dom?m[3]:m[2])?true:+(dom?m[2]:m[3])<+(dom?m[3]:m[2])?false:null;
    }
  direct={avant:ea,nous:moi,eux:dom?m[4]:m[1],L,i:0,sc:[0,0],fin:[+(dom?m[2]:m[3]),+(dom?m[3]:m[2])],apres,amical:!!g.amical,manques:manques||0,tq:g.tournant||null,compte:live?3:0};
  /* LABO : en ligue, si l'appli était ouverte au moment du match : trois secondes de compte à rebours avant le coup d'envoi */
  const tic0=()=>setInterval(()=>{if(!direct)return;if(direct.pause>0){direct.pause--;return} /* LABO : le temps s'arrête un instant après un but */
    if(direct.i>=direct.L.length+1){clearInterval(direct.tic);direct.fini=true;Son.jouer('sifflet');const f=direct.fin;setTimeout(()=>{if(direct&&direct.fini)Son.jouer(f[0]>f[1]?'fanfare':f[0]<f[1]?'triste':'bois')},700);vibrer(f[0]>f[1]?[80,60,80,60,200]:[40]);rendre();return}
    const x=direct.L[direct.i];if(x&&x.but){direct.sc[x.nous?0:1]++;Son.jouer('foule');direct.pause=x.decisif?3:1;if(x.nous)vibrer(x.decisif?[80,50,80,50,220]:[60,40,140])}
    /* LABO (13/12) : la civière : le nom du blessé en grand, le temps s'arrête */
    else if(x&&x.bl&&x.v){direct.pause=x.bl>1?3:2;Son.jouer(x.bl>1?'triste':'bois');if(x.vNous)vibrer([200])}
    /* le money time : les deux derniers temps forts se font attendre */
    else if(direct.i>=direct.L.length-2&&Math.abs(direct.sc[0]-direct.sc[1])<=1)direct.pause=1;
    direct.i++;rendre();
    const f=document.querySelector('.direct-fil');if(f)f.scrollTop=f.scrollHeight},Math.max(550,Math.min(1300,Math.round(11000/Math.max(1,L.length)))));
  if(direct.compte>0){Son.jouer('tambour');direct.tic=setInterval(()=>{if(!direct)return;direct.compte--;if(direct.compte<=0){clearInterval(direct.tic);Son.jouer('sifflet');direct.tic=tic0()}else Son.jouer('clic');rendre()},1000)}
  else direct.tic=tic0();
  return true}
function vibrer(m){try{if(window.FX&&FX.vibreOk&&!FX.vibreOk())return;if(navigator.vibrate&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))navigator.vibrate(m)}catch(e){}} /* 18/12 : réglage « Vibrations » */
function finirDirect(){if(!direct)return;clearInterval(direct.tic);const a=direct.apres;direct=null;if(a)a();rendre()}
function vueDirect(){const d=direct,vus=d.L.slice(0,d.i),sc=d.fini?d.fin:d.sc;const der=!d.fini&&vus[vus.length-1],but=der&&der.but;
  const pct=d.fini?100:Math.round(100*d.i/Math.max(1,d.L.length+1));
  if(d.compte>0)return'<div class="voile haut direct-voile"><div class="fiche direct" role="dialog" aria-label="Match en direct"><div class="direct-tete"><span class="direct-live">En direct</span></div><div class="direct-score"><b>'+esc(d.nous)+'</b><span class="num">–</span><b>'+esc(d.eux)+'</b></div><p class="direct-compte">Coup d\'envoi dans <b>'+d.compte+'</b></p><div class="actions"><button class="discret" data-act="finDirect">Passer au résultat</button></div></div></div>';
  const verdict=d.fini?(sc[0]>sc[1]?['victoire','Victoire !']:sc[0]<sc[1]?['defaite','Défaite']:['nul','Match nul']):null;
  return'<div class="voile haut direct-voile"><div class="fiche direct'+(but&&der.nous?' secousse':'')+'" role="dialog" aria-label="Match en direct">'+(verdict?'<div class="direct-verdict '+verdict[0]+'" aria-live="polite">'+verdict[1]+'</div>':'')+'<div class="direct-tete"><span class="direct-live">'+(d.fini?'Terminé':'En direct')+'</span>'+(d.amical?'<small>match amical</small>':'')+'</div>'+(d.manques>1?'<p class="direct-manques">Vous avez manqué '+d.manques+' journées : voici la dernière. Les autres sont dans la gazette.</p>':'')
    +'<div class="direct-score'+(but?' pulse':'')+'"><b>'+esc(d.nous)+'</b><span class="num">'+sc[0]+' – '+sc[1]+'</span><b>'+esc(d.eux)+'</b></div>'
    +'<div class="direct-temps" aria-hidden="true"><i style="width:'+pct+'%"></i></div>'
    +(der&&!but&&der.bl&&der.v?'<div class="direct-civiere'+(der.vNous?' nous':'')+(der.bl>1?' mort':'')+'" aria-live="polite"><small>'+(der.bl>1?'Drame sur le terrain':'Civière !')+'</small><b>'+esc(der.v)+'</b></div>':'')
    +(but?'<div class="direct-but '+(der.nous?'nous':'eux')+(der.decisif?' decisif':'')+'" aria-live="polite"><b>'+(der.decisif?(der.nous?'LE BUT DE LA VICTOIRE !':'Le but qui fait mal'):der.nous?'BUT !':'But adverse')+'</b>'+(der.nous?'<span class="confettis">'+Array.from({length:14},(_,k)=>'<i style="--x:'+((k*37)%100)+'%;--d:'+(k%5)*.08+'s;--c:'+['#f2b81c','#e0503a','#fff','#5fbf5f'][k%4]+'"></i>').join('')+'</span>':'')+'</div>':'')
    +'<div class="direct-fil">'+(vus.length?'':'<p class="note">Coup d\'envoi…</p>')+vus.map(x=>'<p class="'+(x.but?'but ':'')+(x.nous?'nous':'eux')+'"><span class="m">'+esc(x.m)+'</span> '+esc(x.t)+'</p>').join('')+(d.fini?'<p class="sifflet">Coup de sifflet final !</p>':'')+'</div>'
    +(d.fini&&d.tq?tournantHTML(d.tq):'')+'<div class="actions"><button class="'+(d.fini?'gros':'discret')+'" data-act="finDirect">'+(d.fini?'Lire la gazette':'Passer au résultat')+'</button></div></div></div>'}

/* ===== LABO (15/12) : prise en main ===== */
/* les gestes déjà faits sur cet appareil (pour ne proposer que ce qu'on n'a pas encore appris) */
function gestesAppris(){try{return new Set(JSON.parse(localStorage.getItem('wb-appris')||'[]'))}catch(e){return new Set()}}
function noterGeste(a,v){try{const G=gestesAppris(),k=a==='vue'||a==='sous'||a==='vue-club'?a+':'+v:a;if(G.has(k))return;G.add(k);localStorage.setItem('wb-appris',JSON.stringify([...G].slice(-120)))}catch(e){}
  /* le premier match guidé avance au fil des gestes */
  if(S&&S.guide){if(S.guide.e===0&&(a==='roueC'||a==='tactique'))S.guide.e=1;else if(S.guide.e===1&&a==='consigne')S.guide.e=2}}
const conseilsBarnabus2=()=>{try{return localStorage.getItem('wb-conseils')!=='non'}catch(e){return true}};
/* la barre d'expérience d'un plan : elle se remplit avec les matchs joués, trois crans, et le nom du palier atteint (sans compter les matchs) */
function barreXP(T,k,anim){const m=maitPct(T,k),n=palierDe(T,k),pct=Math.max(2,Math.min(100,m)); /* 21/12 (lisibilité) : la même jauge 0-100 partout, crans aux paliers (Rodée, Maîtrisée, Parfaite), sans chiffre */
  const a=anim&&typeof anim.a==='number'?Math.max(2,Math.min(100,xpVersPct(anim.a))):null;
  return'<div class="xp"><span class="xp-l">'+MAIT_NOMS[n]+'</span><div class="xp-b" style="--c:'+(SCHEMAS[k]?SCHEMAS[k].couleur:coulHex(k))+'"><i style="width:'+pct+'%'+(a!==null?';--a:'+a+'%;--b:'+pct+'%':'')+'"'+(a!==null?' class="monte"':'')+'></i>'+PALIERS_MAIT.map(x=>'<em style="left:'+x+'%"></em>').join('')+'</div></div>'}
/* la découverte progressive en ligue (réglage de la ligue, première saison) : une nouveauté par journée */
const DEC_L=[{j:0,k:'base',titre:'Équipe et consigne',t:'Six titulaires et une consigne : c\'est tout ce qu\'il faut pour ce premier match.'},
  {j:1,k:'entr',titre:'L\'entraînement',t:'L\'entraînement arrive : « Conseillé » s\'occupe de tout, « Au cas par cas » si vous voulez choisir.',b:'vestiaire:entr'},
  {j:2,k:'marche',titre:'Le marché',t:'Le marché ouvre : un joueur qui comble un manque change tout.',b:'marche'},
  {j:3,k:'staff',titre:'L\'encadrement',t:'L\'encadrement arrive : un chineur, un préparateur ou un stratège change une saison.',b:'club:staff'},
  {j:4,k:'sig',titre:'Les signatures',t:'Certaines compositions débloquent un plan spécial : il apparaît dans la roue avec son emblème.',b:'vestiaire:match'}];
function decLigue(){return (!!S)&&!!S.enLigue&&!!(S.reglages&&S.reglages.decouverte)&&(S.saison||1)===1&&(S.jour||0)<5}
function ouvertL(k){const p=DEC_L.find(x=>x.k===k);return!p||!decLigue()||(S.jour||0)>=p.j}
const nouveauL=k=>{const p=DEC_L.find(x=>x.k===k);return!!p&&decLigue()&&(S.jour||0)===p.j&&p.j>0};
/* le premier match guidé : trois gestes dans le vrai écran (plan, consigne, jouer), puis la page « Pourquoi ? » de la gazette */
const GUIDE=[{cible:'.m-roue',t:'Choisissez votre plan : touchez une couleur. Chaque couleur bat les deux que montrent ses flèches.'},
  {cible:'.m-cons .seg',t:'Prudent, normal ou brutal ? Touchez la consigne de ce soir.'},
  {cible:'.barre-jouer .gros',t:'Tout est prêt. Coup d\'envoi !'},
  {cible:'.gazette',t:'« Pourquoi ? » : ici, je vous explique ce qui a fait la différence. Le reste du journal se feuillette.',fin:true}];
function guideActif(){if((!S)||!S.guide)return null;const g=GUIDE[S.guide.e];if(!g)return null;
  if(S.guide.e<3&&!(vue==='vestiaire'&&sous.vestiaire==='match'))return null;if(S.guide.e===3&&(vue!=='gazette'||direct||ceremonie))return null;
  if(fiche!==null||message||confirmation||(typeof suite!=='undefined'&&suite.length)||decouvertes.length||(typeof medNouv!=='undefined'&&medNouv.length)||guide||prono)return null;return g}
function vueGuide1(){const g=guideActif();if(!g)return'';
  return'<div class="guide1-halo" aria-hidden="true"></div><div class="guide1" role="note"><img src="img/guide_barnabus.jpg" alt="" width="36" height="36"><p>'+g.t+'</p>'+(g.fin?'<button class="discret or" data-act="guideFin">Compris</button>':'<button class="lien petit" data-act="guideFin">Passer</button>')+'</div>'}
function guidePlacer(){const g=guideActif();if(!g)return;const el=document.querySelector(g.cible),h=document.querySelector('.guide1-halo'),bx=document.querySelector('.guide1');if(!bx)return;
  if(!el){if(h)h.style.display='none';bx.style.top='';bx.style.bottom='140px';return}
  if(!guidePlacer.vu||guidePlacer.vu!==S.guide.e){guidePlacer.vu=S.guide.e;el.scrollIntoView({block:'center'})}
  const r=el.getBoundingClientRect();Object.assign(h.style,{display:'block',left:(r.left-5)+'px',top:(r.top-5)+'px',width:(r.width+10)+'px',height:Math.min(r.height+10,innerHeight*.6)+'px'});
  const bas=r.top>innerHeight/2;bx.style.bottom='';bx.style.top=(bas?Math.max(8,r.top-bx.offsetHeight-12):Math.min(innerHeight-bx.offsetHeight-80,r.bottom+12))+'px'}
/* ce qu'on n'a pas encore appris, une chose à la fois, pendant la première saison (désactivable dans ⚙) */
const APPRENDRE=[['fiche','Touchez un portrait : sa carte dit tout du joueur.',['fiche'],'<button class="discret" data-act="sous" data-v="vestiaire:equipe">Voir l\'équipe</button>'],
  ['chances','Touchez « Vos chances » : je rejoue le match des centaines de fois pour vous.',['prono'],'<button class="discret" data-act="prono">Voir</button>'],
  ['plan','Changez de plan : chaque couleur bat les deux que montrent ses flèches.',['roueC','tactique'],''],
  ['entr','Jetez un œil à l\'entraînement : « Conseillé » s\'occupe de tout.',['sous:vestiaire:entr','entrMode','entr'],'<button class="discret" data-act="sous" data-v="vestiaire:entr">Voir</button>'],
  ['marche','Faites un tour au marché : un joueur qui comble un manque change tout.',['vue:marche'],'<button class="discret" data-act="vue" data-v="marche">Marché</button>'],
  ['staff','Un chineur ou un préparateur change une saison : onglet Club, Encadrement.',['sous:club:staff','vue-club:staff','embaucher'],'<button class="discret" data-act="vue-club" data-v="staff">Voir</button>'],
  ['pourquoi','Dans la gazette, la page « Pourquoi ? » explique chaque résultat.',['vue:gazette','pageG'],'']];
function aApprendre(){if((!S)||!conseilsBarnabus2()||(S.saison||1)>1||S.guide)return null;const G=gestesAppris();
  return APPRENDRE.find(([k,,gestes])=>!G.has('appris:'+k)&&!gestes.some(x=>G.has(x))&&(k!=='marche'||ouvertL('marche'))&&(k!=='staff'||ouvertL('staff'))&&(k!=='entr'||ouvertL('entr')))||null}
function action(b,ev){try{if(S&&b&&b.dataset&&b.dataset.act)noterGeste(b.dataset.act,b.dataset.v);
  /* 18/12 (retouches) : un bouton du courrier qui mène ailleurs ferme le courrier ; un bouton qui règle quelque chose laisse « Fait : … » */
  const cr=S&&courrierVu&&b&&b.closest&&b.closest('.courrier')&&b.dataset&&b.dataset.act,trace=cr?crTrace(cr,b):null;
  if(cr&&CR_NAV.has(cr))fermerCourrier();
  const r=action0(b,ev);
  if(trace){const c=cleCr();crFaits=crFaits.filter(x=>x.c===c&&x.t!==trace).concat([{c,t:trace}]).slice(-4)}
  return r}catch(e){console.error(e);signalerPanne(e,'bouton '+(b&&b.dataset&&b.dataset.act||''))}}
function action0(b,ev){
  const act=b.dataset.act,v=b.dataset.v,id=Number(b.dataset.id);const moi=S&&moiT();
  /* en ligue, ce qui touche à la caisse ou à l'effectif passe par le serveur */
  if(S&&S.enLigue&&window.LigueSolo){const r=LigueSolo.action(act,v,id,b);if(r!==undefined)return r}
  if(act.startsWith('defi-')){actionDefi(act);return true}
  switch(act){
    case'medailles':medVu=v||'';if(medNouv[0]===v)medNouv.shift();break;
    case'fermer-x':if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(carnetVu)carnetVu=false;else if(albumVu)albumVu=false;else{fiche=null;clubVu=null;offre=null;prono=false;legVue=null;tiroir=false;pretVu=false}break;
    case'voile':if(ev.target.closest('.fiche')||ev.target.closest('.tiroir')||ev.target.closest('.courrier'))return false;if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(courrierVu&&fiche===null)fermerCourrier();else if(carnetVu)carnetVu=false;else if(albumVu)albumVu=false;else{fiche=null;clubVu=null;offre=null;prono=false;legVue=null;tiroir=false;pretVu=false}break;
    case'son':Son.basculer(v);break;
    case'clicSon':Son.choisirClic(v);break;
    case'mode-mus':Son.changerMode(v,S?AMB[vue]:'titre');break;
    case'peuple':accueil.nom=document.getElementById('club').value;accueil.race=v;break;
    case'diff':accueil.nom=document.getElementById('club').value;accueil.diff=v;break;
    case'accGuide':accueil.nom=document.getElementById('club').value;accueil.guide=v==='1';break;
    case'accDecouv':accueil.nom=document.getElementById('club').value;accueil.decouv=v==='1';break;
    case'courrier':{const t=(document.getElementById('courrier-txt')||{}).value||'';if(!t.trim()){informer('Courrier des lecteurs','Écrivez d\'abord votre lettre.');break}if(S.enLigue&&window.LigueSolo&&LigueSolo.courrier)LigueSolo.courrier(t,ok=>{if(ok){S.courrierJ=S.jour;informer('Courrier des lecteurs','Votre lettre est partie. Elle paraîtra après le prochain match.')}});break}
    case'carnetTout':carnetTout=!carnetTout;break;
    case'chineOuv':chineOuv=!chineOuv;break;
    case'guideFin':if(S){delete S.guide;sauver()}break;
    case'apprisOk':try{const G=gestesAppris();G.add('appris:'+v);localStorage.setItem('wb-appris',JSON.stringify([...G]))}catch(e){}break;
    case'presMode':{const g=G(S,moi);g.presNon=v==='non';g.presAuto=v==='auto';if(v==='non')delete g.presProp;Son.jouer('clic');break} /* LABO 10/10 (t3) */
    case'presRefus':{const g=G(S,moi);delete g.presProp;g.presRefus=true;informer('Le président range son chéquier','« Comme vous voudrez. Mais l\'argent qui dort ne marque pas de buts : la prochaine fois, je m\'occuperai du stade. »');break}
    case'conseilsB':try{localStorage.setItem('wb-conseils',v)}catch(e){}break;
    case'voirFeuille':{vue='vestiaire';sous.vestiaire='match';rendre();window.scrollTo({top:0,behavior:'smooth'});return}vue='vestiaire';sous.vestiaire='match';feuilleOuverte=true;rendre();setTimeout(()=>{const f=document.querySelector('details.feuille');if(f){f.open=true;f.scrollIntoView({behavior:'smooth',block:'center'})}},60);return;
    case'decOk':if(S){S.decAnn=Math.max(S.decAnn||1,+v);sauver()}AIDES_COUR.palier={ici:ecranAide(),k:null};break;
    case'notionForce':if(S&&S.enLigue){const o=notL();o.dec=o.dec||{};o.dec[v]='force';o.vues=(o.vues||[]).concat(v);ecrireNotL(o);break}if(S){S.notions=S.notions||{};S.notions[v]='force';S.notionsVues=(S.notionsVues||[]).concat(v);sauver()}break;
    case'notionOk':marquerNotionVue(v);AIDES_COUR.notion={ici:ecranAide(),k:null};Son.jouer('clic');break;
    case'toutAfficher':if(S&&S.enLigue){const o=notL();o.tout=true;o.vues=Object.keys(NOTIONS);ecrireNotL(o)}else if(S){S.decouverte=false;S.decAnn=9;S.notionsVues=Object.keys(NOTIONS);sauver()}informer('Tout est affiché','Ordres, signatures, coups bas, bonus d\'équipe, caractères, notes détaillées : plus rien n\'est caché. Les règles, elles, jouaient déjà toutes.');break;
    case'chiffres':try{localStorage.setItem('wb-chiffres',v)}catch(e){}Son.jouer('bascule');break;
    case'creer':{const guide1=accueil.guide!==false,decouv=accueil.decouv!==false&&!HERITAGE;try{if(!localStorage.getItem('wb-mode'))localStorage.setItem('wb-mode',decouv?'expert':'simple')}catch(e){}const n=(document.getElementById('club').value||'').trim()||'Les Gros Bras de Varoque';S=courant(nouvellePartie(n.slice(0,26),accueil.race));if(accueil.diff&&accueil.diff!=='normal'){S.diff=accueil.diff;S.teams[0].or+=accueil.diff==='tranquille'?60:-30;delete S.objPres;S.teams[0].objPres&&delete S.teams[0].objPres;fixerObjectif(S,S.teams[0])}if(HERITAGE){const H0=HERITAGE;HERITAGE=null;S.heritage={club:H0.club,titres:H0.titres};S.musee=H0.musee.map(m=>Object.assign({ancien:H0.court},m));S.retires=H0.retires;S.records=H0.records;const me=S.teams[0];me.or+=40;if(H0.ancien){const st=nouveauStaff('prep',3);st.nom=H0.ancien;st.ancien=true;me.staff.prep=st}}if(decouv){S.decouverte=true;S.decAnn=1}S.coachAuto=true; /* LABO 10/10 (t3) : un débutant joue les réglages du coach tant qu'il n'y touche pas */partieId=nouvelId();accueil={nom:'',race:'humain'};sauver();Son.ambiance(AMB[vue]||'vestiaire');let dejaVu=false;try{dejaVu=localStorage.getItem('woodbowl-tuto')==='vu'}catch(e){}{if(guide1){S.guide={e:0};sauver()}}vue='vestiaire';sous.vestiaire='match';fiche=null;clubVu=null;offre=null;suite=[];decouvertes=[];ceremonie=null;direct=null;window.scrollTo(0,0);Son.jouer('fanfare');break} /* LABO : un club neuf s'ouvre en haut de l'onglet Match (avant : l'écran gardait le défilement du formulaire) */
    case'sous-vue':{const[a,b2]=v.split(':');vue=a;sous[a]=b2;window.scrollTo(0,0);Son.ambiance(AMB[a]);break}
    case'preparer':vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0);Son.ambiance(AMB.vestiaire);break;
    case'tvProno':{const m=+id;if(S.enLigue&&window.LigueSolo){const L=Object.assign({},(S.pronos&&S.pronos.jour===(S.jour||0)?S.pronos.L:taverne.pronos));if(L[m]===v)delete L[m];else L[m]=v;taverne.pronos=L;S.pronos={jour:S.jour||0,L};LigueSolo.geste({k:'pronos',liste:L})}
      else{const L=Object.assign({},(S.pronos&&S.pronos.jour===(S.jour||0)?S.pronos.L:{}));if(L[m]===v)delete L[m];else L[m]=v;pronostiquer(S,moiT(),L);sauver()}
      if(!(S.pari&&S.pari.jour===(S.jour||0))){taverne.m=m;taverne.choix=v}Son.jouer('clic');break}
    case'tvMise':taverne.mise=+v;break;
    case'pacteJ':{const n=+id,i=pacteSel.indexOf(n);if(i>=0)pacteSel.splice(i,1);else if(pacteSel.length<PACTE.max)pacteSel.push(n);break}
    case'pacteSigner':{const e=signerPacte(S,moiT(),pacteSel);if(e)informer('Pacte impossible',esc(e));else{pacteSel=[];Son.jouer('triste');sauver()}break}
    case'pacteRefus':{refuserPacte(S,moiT());sauver();break}
    case'chMots':{const m=!chancesEnMots();chMotsMem=m;try{localStorage.setItem('wb-chances',m?'mots':'pct')}catch(e){}break}
    case'tvParier':{const e=parier(S,moiT(),taverne.m,taverne.choix,taverne.mise);if(e)informer('Pari impossible',esc(e));else{Son.jouer('piece');sauver()}taverne.m=null;taverne.choix=null;break}
    case'tvAnnuler':{annulerPari(S,moiT());sauver();break}
    case'faf':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'declaration',v});else{declarer(S,moiT(),v);sauver()}Son.jouer('clic');break}
    case'pacte':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'pacte',avec:LigueSolo.reelId(+v)},(r,ok)=>{if(ok)informer('Pacte proposé','Si '+esc(S.teams[+v].court)+' accepte, vous jouerez propre l\'un contre l\'autre. La ligue le saura.')});break}
    case'pacteRep':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'pacteRep',de:LigueSolo.reelId(+id),oui:v==='1'});break}
    case'voter':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'vote',id:v},(r,ok)=>{if(ok&&S.vote)S.vote.moi=v});break}
    case'bilanC':{const Q=BILAN_QUESTIONS.find(q=>q.id===id);if(!Q)break;if(Q.multi){const L=bilanSaisie[id]=bilanSaisie[id]||[];const i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v)}else bilanSaisie[id]=bilanSaisie[id]===v?null:v;break}
    case'bilanEnvoi':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'bilan',rep:bilanSaisie},(r,ok)=>{if(ok){bilanEnvoye=true;informer('Merci !','Vos réponses sont envoyées au commissaire.')}});break}
    case'vue':if(v==='club'&&sous.club==='options')sous.club='caisse'; /* sortir des réglages ⚙ quand on touche l'onglet Club */
      {let w=v;if(w==='effectif'){if(dernEff==='marche'&&ouvertL('marche'))w='marche';else{w='vestiaire';sous.vestiaire=dernEff==='entr'&&S.phase!=='inter'?'entr':'equipe'}} /* 19/12 : l'onglet Effectif rouvre son dernier sous-onglet */
      else if(w==='vestiaire'&&b.dataset&&b.dataset.s)sous.vestiaire=S.phase==='inter'?'inter':b.dataset.s;
      vue=w;if(S.enLigue&&window.LigueSolo&&LigueSolo.vu)LigueSolo.vu(w);numero=-1;if(w==='gazette')pageG=0;fiche=null;clubVu=null;offre=null;window.scrollTo(0,0);Son.ambiance(AMB[w]);break}
    case'consigne':S.choix.consigne=v;S.coachAuto=false;break;
    case'tactique':S.choix.tactique=v;mission.plan=true;S.coachAuto=false;break;
    case'disque':{if(!tacDispo().includes(v))return false; /* 18/12 : le plateau des disques */
      let c=b.dataset&&b.dataset.cible;if(!c&&slotArme){c=slotActif;slotArme=false}
      if(!c){dqMain=dqMain===v?null:v;Son.jouer(dqMain?'prise':'clic');vibrer(8);setTimeout(majMain,30);break} /* toucher un disque : il passe « en main » */
      if(c==='envoi'){S.choix.tactique=v;mission.plan=true;S.coachAuto=false}else{const M=S.choix.mt||(S.choix.mt={});M[c]=v}
      dqMain=null;slotFlash=c;Son.jouer('enclenche');vibrer(25);setTimeout(()=>{flashSlot();if(!b.dataset.drop){const s0=document.querySelector('.slot[data-slot="'+c+'"] .slot-b');if(s0){const r0=s0.getBoundingClientRect();etincelles(r0.left+r0.width/2,r0.top+r0.height/2)}}},30);break}
    case'slotActif':if(dqMain){const k=dqMain;dqMain=null;return action({dataset:{act:'disque',v:k,cible:v}})}{const deja=slotArme&&slotActif===v;slotActif=v;slotArme=!deja}break;
    case'disqueVide':{const M=S.choix.mt||{};delete M[v];break}
    case'disqueVerrou':{const t=SCHEMAS[v]||TACTIQUES[v];if(t){const vo=varianteOuverte(moi,v);informer(t.nom+' : verrouillée',vo?'Avec vos titulaires actuels, cette variante n\'est pas jouable. Il faut : <b>'+esc(t.cond||'?')+'</b>.':'Une variante '+(FAMILLE_V[v]==='equilibre'?'de la famille neutre':'de la couleur')+' « '+esc(TACTIQUES[FAMILLE_V[v]].nom)+' » : elle s\'ouvre au palier <b>Maîtrisée</b> '+ART_DE[FAMILLE_V[v]]+' (vous : '+MAIT_NOMS[palierDe(moi,FAMILLE_V[v])]+'). Jouez '+ART_COUL[FAMILLE_V[v]]+' (ou une variante déjà ouverte de sa famille) pour le roder.'+(FAMILLE_V[v]==='equilibre'?' Elle garde ses propres forces et faiblesses (l\'Équilibré la bat toujours).':'')+' Il faudra aussi : '+esc(t.cond||'?')+'.')}break}
    case'mAff':mUI.aff=!mUI.aff;break;
    case'mSac':mUI.sac=!mUI.sac;break;
    case'mPas':mUI.pas=(mUI.pas===v)?null:v;break;
    case'aujVoir':mUI.pas=v;rendre();setTimeout(()=>{const e=document.querySelector('.m-nv');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},60);return;
    case'mOrd':mUI.ord=mUI.ord===v?null:v;break;
    case'mPlan':mUI.etape=mUI.etape==='plan'?null:'plan';mUI.plan=mUI.etape==='plan';if(mUI.etape)etapeVisee=mUI.etape;break;
    case'etape':mUI.etape=mUI.etape===v?null:v;mUI.plan=mUI.etape==='plan';mUI.adv=mUI.etape==='ordres';if(mUI.etape)etapeVisee=mUI.etape;break;
    case'boite':courrierVu=true;Son.jouer('carte');break;
    case'mcJ':mcFlash=[];mcToucher(id,b.dataset.z);break; /* 18/12 : composition de dernière minute */
    case'mcVide':mcFlash=[];mcToucher(null,v);break;
    case'fermerCourrier':fermerCourrier();break;
    case'mainFam':mUI.fam=v;mUI.dqX=null;break;
    case'varPaquet':mUI.varFam=mUI.varFam===v?null:v;mUI.fam=v;break; /* 21/12 : le paquet des variantes verrouillées d'une famille */
    case'preparer':vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0);Son.ambiance&&Son.ambiance('vestiaire');break;
    case'mAdv':mUI.etape=mUI.etape==='ordres'?null:'ordres';mUI.adv=mUI.etape==='ordres';mUI.plan=false;if(!mUI.adv)mUI.ord=null;break;
    case'mAutres':mUI.autres=!mUI.autres;break;
    case'roueC':if(dqMain){const k=dqMain;dqMain=null;if(FAM_K(k)===v){setPreset(v,k);const R=rangement(v);if(jouable(k,R)){S.choix.tactique=k;mission.plan=true;S.coachAuto=false}noeudFlash=v;Son.jouer('enclenche');vibrer(25);setTimeout(flashNoeud,30)}else{informer('Pas dans ce rond','« '+esc((TACTIQUES[k]||SCHEMAS[k]).nom)+' » se range dans le rond '+(FAM_K(k)==='centre'?'du centre':esc(COUL[FAM_K(k)].nom))+' de la roue.')}break}
      {const R=rangement(v),pk=presetDe(v),k=jouable(pk,R)?pk:R.base,cur=S.choix.tactique||'equilibre';
      if(FAM_K(cur)===v&&(cur===k||cur===pk||mUI.fan===v)){mUI.fan=mUI.fan===v?null:v;Son.jouer(mUI.fan?'carte':'clic')}
      else{S.choix.tactique=k;mission.plan=true;S.coachAuto=false;mUI.fan=null;Son.jouer('clic')}break}
    case'roueMet':{const[f,k]=v.split('|');setPreset(f,k);const R=rangement(f);if(jouable(k,R)){S.choix.tactique=k;mission.plan=true;S.coachAuto=false}Son.jouer('carte');break}
    case'roueEux':{const pm=prochainMatch(S,moiT());if(pm){const c=pronoCle(pm.adv);try{if(localStorage.getItem(c)===v)localStorage.removeItem(c);else localStorage.setItem(c,v)}catch(e){}}Son.jouer('clic');break}
    case'roueFerme':mUI.fan=null;break;
    case'roueOuvre':mUI.fan=mUI.fan===v?null:v;Son.jouer('carte');setTimeout(()=>{const e=document.querySelector('.m-fan');if(e)e.scrollIntoView({behavior:'smooth',block:'nearest'})},60);break;
    case'carnet':carnetVu=true;break;
    case'album':albumVu=true;albF='tous';break;
    case'albF':albF=v;break;
    case'albRev':albRev=id;{const f=document.querySelector('.fiche.alb');if(f)f.scrollTop=0}break;
    case'sigFlip':if(sigRet.has(v))sigRet.delete(v);else sigRet.add(v);Son.jouer('carte');break;
    case'adopterDecouv':adopter(moi,v);decouvertes.shift();Son.jouer('fanfare');break;
    case'adopter':{const st=stratDe(moi);st.adopt=st.adopt||[];const go=()=>{adopter(moi,v);Son.jouer('fanfare');rendre()};
      if(st.adopt.length>=placesSig(moi)){demander('Changer de signature ?','Adopter « '+esc(SCHEMAS[v].nom)+' » remplace « '+esc(SCHEMAS[sigARemplacer(moi)].nom)+' », dont la maîtrise retombe à zéro.','Adopter',go);return false}
      go();return false}
    case'delaisser':demander('Délaisser cette signature ?','« '+esc(SCHEMAS[v].nom)+' » reste dans l\'album, mais sa maîtrise retombe à zéro.','Délaisser',()=>{delaisser(moi,v);if(S.choix.tactique===v)S.choix.tactique='equilibre';rendre()});return false;
    case'sigContrat':{const sg=S.choix.sig||(S.choix.sig={});const L=sg.contrats||(sg.contrats=[]);const nb=sigNiv(moi,'ombres',onzeDe(moi).tit)>=2?2:1;if(L.includes(id))sg.contrats=L.filter(x=>x!==id);else{L.push(id);if(L.length>nb)L.shift()}Son.jouer('bascule');break}
    case'sigGadget':{const sg=S.choix.sig||(S.choix.sig={});const L=sg.gadgets||(sg.gadgets=[]);const nb=sigNiv(moi,'nuee',onzeDe(moi).tit)>=2?2:1;if(L.includes(v))sg.gadgets=L.filter(x=>x!==v);else{L.push(v);if(L.length>nb)L.shift()}Son.jouer('bascule');break}
    case'albumF':albumF=v;break;
    case'sigCharge':{const sg=S.choix.sig||(S.choix.sig={});sg.charge=sg.charge===id?null:id;Son.jouer('bascule');break}
    case'ouvrirMarche':marcheOuvert=id;break;
    case'vueMarche':try{localStorage.setItem('wb-marche-det',v==='1'?'0':'1')}catch(e){}marcheOuvert=null;break;
    case'offreClub':{const T=S.teams.find(x=>x.id===id);if(!T)break;demander('Signer chez '+T.nom+' ?','Vous laissez '+moiT().nom+' et ses joueurs derrière vous. C\'est définitif.','Signer',()=>{if(accepterClub(S,id)){sauver();informer('Bienvenue chez '+moiT().nom,'Nouveau club, nouveaux joueurs, nouvel objectif du président. Votre palmarès vous suit.')}});break}
    case'resterClub':S.offresClub=null;sauver();break;
    case'restaurer':{const i=infoSecours(v);if(!i)break;demander('Revenir à la copie de secours ?','Copie faite '+(i.phase==='inter'?'à l\'intersaison de la saison '+i.saison:'à la saison '+i.saison+', journée '+((i.jour||0)+1))+'. Tout ce qui a été joué depuis sera perdu. À n\'utiliser que si la sauvegarde principale pose problème.','Restaurer',()=>{try{const J=lsLire(PFX+v+'~secours');if(J&&JSON.parse(J)){lsEcrire(PFX+v,J);informer('Copie de secours restaurée','Vous pouvez reprendre la partie.')}}catch(e){informer('Impossible','La copie de secours est illisible.','refus')}});break}
    case'finDirect':finirDirect();return true;
    case'texte':try{localStorage.setItem('wb-texte',v)}catch(e){}appliquerTexte(v);break;
    case'philo':if(!S.enLigue){if(v)S.philo=v;else delete S.philo;Son.jouer('confirme')}break;
    case'solEff':{const sol=solutionEff(),o=sol&&(sol.options||[]).find(x=>x.k===v&&x.id===id);if(!o)break;const err=typeof appliquerSolutionEffectif==='function'?appliquerSolutionEffectif(S,moiT(),o):'Rien à faire.';if(err)informer('Pas possible',esc(err));else Son.jouer('clic');sauver();break}
    case'medOk':medNouv.shift();clearTimeout(medT);medT=null;medFixe=null;break;
    case'cerSuiv':if(ceremonie){ceremonie.i++;if(ceremonie.i>=ceremonie.E.length)ceremonie=null;else Son.jouer(ceremonie.i===1?'fanfare':'piece')}break;
    case'cerFin':ceremonie=null;break;
    case'suiteOk':fermerRetour();Son.jouer('clic');break;
    case'decouvOk':fermerRetour();Son.jouer('piece');break;
    case'directReg':try{localStorage.setItem('wb-direct',v)}catch(e){}break;
    case'modeJeu':if(S&&S.decouverte&&v==='expert'){S.decouverte=false;S.decAnn=9;sauver()}choisirMode(v);informer(v==='simple'?'Mode simple':'Mode expert',v==='simple'?'Seul l\'essentiel reste affiché. Vous pourrez repasser en mode expert à tout moment (Club › Options, ou en bas de l\'onglet Match).':'Tous les réglages sont affichés : marquage, ordres aux joueurs, pot-de-vin, plan de mi-temps, stages et carnet des schémas.');break;
    case'astuceOk':try{localStorage.setItem('wb-astuce-'+v,'1')}catch(e){}AIDES_VUES['ast:'+v]='';break;
    case'danger':dangerVu=id;break;
    case'stageVu':stageVu=id;break;
    case'dangerNiv':{const D=S.danger||(S.danger={});if(Number(v)>0)D[id]=Number(v);else delete D[id];const k=Object.keys(D);if(k.length>80)delete D[k[0]];dangerVu=null;Son.jouer('bascule');sauver();break}
    case'dangerFiche':dangerVu=null;fiche=id;break;
    case'pot':S.choix.pot=v==='1';if(S.choix.pot)Son.jouer('piece');break;
    case'primeMatch':{const moi=moiT();G(S,moi).choix=G(S,moi).choix||{};G(S,moi).choix.prime=v==='1'&&moi.or>=coutPrime(S,moi);if(G(S,moi).choix.prime)Son.jouer('piece');break}
    case'titulaire':{const p=moi.joueurs.find(p=>p.id===id);if(!p||!dispo(p))break;
      if(p.titulaire){/* le retirer : il passe au banc et le premier remplaçant prend sa place */
        mettreBanc(moi,p);selJ=null}
      else{const choisis=moi.joueurs.filter(x=>dispo(x)&&x.titulaire);
        if(places(choisis)+placeDe(p)>NB_TIT+EPS_PL){informer('Équipe complète','Faites glisser ce joueur sur le titulaire qu\'il doit remplacer : ils échangent leur place.');break}
        p.titulaire=true;delete p.auBanc}
      Son.jouer('bascule');break}
    case'annulCompo':annulerCompo();Son.jouer('bascule');break;
    case'ferFiche':selJ=null;break;
    case'selJ':choisirJ(id);break;
    case'basculeJ':{const p=moi.joueurs.find(x=>x.id===id);if(p&&(p.reserve&&!p.titulaire?sortirReserve(moi,p):p.titulaire?mettreBanc(moi,p):mettreJeu(moi,p)))Son.jouer('confirme');break}
    case'reserveJ':{const p=moi.joueurs.find(x=>x.id===(id||fiche));if(p&&(p.reserve&&!p.titulaire?sortirReserve(moi,p):mettreReserve(moi,p)))Son.jouer('confirme');else if(compoMsg)informer('Réserve',compoMsg),compoMsg='';break}
    case'brassard':{const avant=photoCompo();if(brasNommer(moi,id||fiche)){Son.jouer('confirme');suivreCompo(avant);informer('Le brassard',compoMsg);compoMsg=''}break} /* 21/12 */
    case'monter':deplacer(moi,id,-1);break;
    case'descendre':deplacer(moi,id,1);break;
    case'entr':{const p=moi.joueurs.find(p=>p.id===id);if(p)p.entr=v;G(S,moi).entrMode='libre';break}
    case'entrMode':{const g=G(S,moi);g.entrMode=v;if(v!=='libre')entrSelonMode(S,moi);Son.jouer('bascule');break}
    case'entr-tous':G(S,moi).entrMode='libre';moi.joueurs.forEach(p=>p.entr=(v!=='repos'&&p[v]>=p.cap[v])?conseilEntr(p):v);break;
    case'entrAide':entrAide=!entrAide;break;
    case'repos-fatigues':G(S,moi).entrMode='libre';moi.joueurs.forEach(p=>{if(p.forme<55)p.entr='repos'});Son.jouer('bascule');break;
    case'vue-club':vue='club';sous.club=v;numero=-1;fiche=null;clubVu=null;window.scrollTo(0,0);Son.ambiance(AMB.club);break;
    case'jouer':lancerJournee();return true;
    case'numero':numero=Number(v);pageG=0;Son.jouer('journal');break;
    case'pageG':tournerPage(Number(v));break;
    case'partageUne':{const g=S.gazettes[numero<0||numero>=S.gazettes.length?S.gazettes.length-1:numero];if(g&&g.article)partagerUne(g);break}
    case'lancer':demander('Lancer la saison '+(S.saison+1)+' ?','Les échanges se ferment et les nouveaux contrats prennent effet.'+(S.sponsor?'':' <b>Vous n\'avez pas choisi de sponsor</b> : vous jouerez la saison sans.'),'Lancer la saison',()=>{nouvelleSaison(S);vue='vestiaire';Son.jouer('fanfare')});break;
    case'fiche':fiche=id;Son.jouer('carte');break;
    case'club':clubVu=id;fiche=null;Son.jouer('carte');break;
    case'fermer':if(legVue){legVue=null;break}if(pretVu){pretVu=false;break}if(offre)offre=null;else if(fiche!==null)fiche=null;else if(tiroir)tiroir=false;else clubVu=null;break;
    case'tiroir':tiroir=true;break;
    case'pret':pretVu=true;break;
    case'emprunter':{const err=emprunterJoueur(S,id);if(err)informer('Prêt impossible',esc(err));else{Son.jouer('carte');if(!besoinPret(S))pretVu=false}sauver();break}
    case'deuil-ok':deuil.vu=true;deuilSuivant();if(!deuil)fermerRetour(); /* LABO 10/10 (t4) : un jour de deuil, pas de fête : un seul geste */sauver();break;
    case'deuil-fun':if(moi.or>=10){moi.or-=10;moi.pop=clamp(moi.pop+3,5,100);deuil.vu=true;deuil.fun=true;informer('Funérailles','Tout le club suit le cortège. Les supporters ont apprécié le geste : +3 de ferveur.','triste')}deuilSuivant();if(!deuil)fermerRetour();sauver();break;
    case'coupe-rot':S.choix.coupeRot=v==='1';sauver();break;
    case'oui':{const f=confirmation&&confirmation.fn;confirmation=null;if(f)f();Son.jouer('confirme');break}
    case'non':confirmation=null;break;
    /* LABO (13/12) : « Je ne comprends pas clairement » : un toucher, un mot facultatif, et le commissaire (ou vous, en solo) sait quel écran coince */
    case'incompris':{const ec=nomEcran();demander('Je ne comprends pas clairement','Écran : <b>'+esc(ec)+'</b>. Un mot pour dire ce qui coince (facultatif) :<textarea id="incompris-mot" maxlength="200" rows="2" style="width:100%;margin-top:8px"></textarea>','Envoyer',()=>{const el=document.getElementById('incompris-mot');const sig={ecran:ec,mot:el?String(el.value||'').trim().slice(0,200):''};
      if(S.enLigue&&window.LigueSolo&&LigueSolo.signaler)LigueSolo.signaler(sig);else{(S.signaux=S.signaux||[]).push(Object.assign(sig,{s:S.saison,j:(S.jour||0)+1}));S.signaux=S.signaux.slice(-40);sauver();informer('Merci','C\'est noté. Vous retrouverez vos signalements dans le guide (touche « ? »).')}});break}
    case'ok':message=null;break;
    case'renommer':{const p=moi.joueurs.find(p=>p.id===fiche);const n=(document.getElementById('renom').value||'').trim();if(p&&n){if(S._sexe){delete S._sexe[p.nom];S._sexe[n.slice(0,28)]=p.sexe||'m'}(S.fame||[]).forEach(e=>{if(e.pid===p.id||(e.pid==null&&e.nom===p.nom&&e.tete===p.tete))e.nom=n.slice(0,28)});p.nom=n.slice(0,28)}fiche=null;break}
    case'stage-go':{const pid=stageVu!==null?stageVu:fiche;const p=moi.joueurs.find(p=>p.id===pid),x=STAGES[v];stageVu=null;if(p&&x)demander(x.nom+' pour '+p.nom+' ?',texteStage(v)+' Coût : <b>'+x.cout+' po</b>. '+(p.sexe==='f'?'Elle':'Il')+' manquera '+(x.talent?'les deux prochains matchs':'le prochain match')+'. Un seul stage par saison.','Payer '+x.cout+' po',()=>{const r=envoyerEnStage(S,v,p.id);if(r.erreur)informer('Stage impossible',esc(r.erreur),'refus');else{Son.jouer('piece');informer('Retour de stage',esc(r.msg))}});break}
    case'chine-go':{const cout=coutChine(S,moi);demander('Envoyer le chineur en mission ?','Il part chercher un '+chineP.toLowerCase()+(chineR?' '+RACES[chineR].nom.toLowerCase():'')+' au niveau de votre équipe. Coût : <b>'+cout+' po</b>, non remboursables. Retour dans '+pl(delaiChine(moi),'journée')+'.','Payer '+cout+' po',()=>{const e=lancerChine(S,moi,chineP,chineR);if(e)informer('Mission impossible',esc(e));else{Son.jouer('piece');sauver();rendre()}});break}
    case'chine-signer':{const p=((G(S,moi).chine||{}).trouves||[]).find(x=>x.id===id);if(!p)break;demander('Signer '+p.nom+' ?','Prix : <b>'+prixChine(p)+' po</b>, puis '+salaire(p)+' po par match. L\'autre candidat repart.','Signer pour '+prixChine(p)+' po',()=>{const e=signerChine(S,moi,id);if(e)informer('Impossible',esc(e));else{fiche=null;Son.jouer('piece');informer('Bienvenue au club',esc(p.nom)+' arrive tout de suite et s\'entraîne avant le prochain match.','piece')}sauver();rendre()});break}
    case'chine-renoncer':demander('Renoncer aux deux candidats ?','Le chineur sera libre pour une nouvelle mission. La somme versée n\'est pas rendue.','Renoncer',()=>{G(S,moi).chine=null;sauver();rendre()});break;
    case'rival-acheter':{const o=trouver(id);if(!o||!o.T)break;const V=o.T,p=o.p,prix=prixRival(S,V,p);demander('Acheter '+p.nom+' ?',esc(V.court)+' le lâche pour <b>'+prix+' po</b>. '+(p.sexe==='f'?'Elle':'Il')+' vous coûtera ensuite '+salaire(p)+' po par match.','Payer '+prix+' po',()=>{const e=acheterRival(S,moi,V,id);if(e)informer('Pas de vente',esc(e));else{fiche=null;Son.jouer('piece');informer('Coup de tonnerre au mercato',esc(p.nom)+' quitte '+esc(V.court)+' pour vous rejoindre. Là-bas, on ne l\'oubliera pas.','piece')}sauver();rendre()});break}
    case'soigner':{const p=moi.joueurs.find(p=>p.id===fiche);if(p)demander('Payer le guérisseur ?',esc(p.nom)+' reviendra un match plus tôt. Coût : '+COUT_SOIN+' po.','Payer '+COUT_SOIN+' po',()=>{if(p.blesse>0&&moi.or>=COUT_SOIN&&!dejaSoigne(S,p)){moi.or-=COUT_SOIN;p.blesse--;p.soinJ=cleSoin(S);Son.jouer('piece')}});break}
    case'tjdecide':{const p=moi.joueurs.find(p=>p.id===fiche);if(p){const go=()=>{const ch=v==='filer'?'filer':v;if(v!=='promettre')fiche=null;if(S.enLigue&&window.LigueSolo&&LigueSolo.depart){LigueSolo.depart(p,ch);return}informer('Décision prise',decisionDepart(S,p,ch))};if(v==='promettre')go();else demander(v==='vendre'?'Vendre '+p.nom+' ?':'Laisser partir '+p.nom+' ?',v==='vendre'?'Il part dans un autre club. Vous touchez '+Math.round(valeur(p)*.6)+' po (moins que sa valeur : tout le monde sait qu\'il veut partir).':'Il part sans indemnité. Vous économisez son salaire.',v==='vendre'?'Vendre':'Le laisser partir',go)}break}
    case'reconv-go':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&v&&POSTES[v])demander('Reconvertir '+p.nom+' en '+v.toLowerCase()+' ?',texteReconv(p,v),'Payer '+coutReconv(p)+' po',()=>{const r=reconvertir(S,p.id,v);if(r.erreur)informer('Reconversion impossible',esc(r.erreur),'refus');else{Son.jouer('piece');informer('Reconversion',esc(r.msg))}});break}
    case'espVoeu':case'espPasse':case'espVider':{voeuEspoir(act,id);sauver();break}
    case'speChoix':speChoix(v);break;
    case'speOuvre':speOuv=speOuv===v?null:v;break; /* 21/12 : le style d'une couleur */
    case'nvxTout':nvxToutOuvrir();break; /* 21/12 (lisibilité) : toutes les nouveautés d'un coup */
    case'speVoir':courrierVu=false;fiche=null;vue='vestiaire';sous.vestiaire='match';mUI.etape='plan';mUI.plan=true;speOuv=v;setTimeout(()=>{const e=document.querySelector('.spe-carte');if(e)e.scrollIntoView({block:'center'})},60);break; /* 21/12 (lisibilité) : la ligne du courrier mène à la carte, sur le plateau */ /* 21/12 : le style d'une couleur */
    case'cohSel':{const k=cohSel.indexOf(id);if(k>=0)cohSel.splice(k,1);else if(cohSel.length<3)cohSel.push(id);break} /* 18/12 : stage de cohésion */
    case'cohGo':{const ids=cohSel.slice();if(ids.length<2)break;const noms=ids.map(i=>(moi.joueurs.find(p=>p.id===i)||{}).nom).filter(Boolean);demander('Stage de cohésion ?',esc(noms.join(', '))+' partent ensemble : '+COHESION.prix[ids.length]+' po. Ils manquent l\'entraînement de la semaine, pas le match.','Envoyer',()=>{if(S.enLigue&&window.LigueSolo){LigueSolo.geste({k:'cohesion',ids:ids.map(i=>LigueSolo.reelJoueur?LigueSolo.reelJoueur(i):i)},(r,ok)=>{if(ok){cohSel=[];Son.jouer('piece');if(r.msg)informer('Stage de cohésion',esc(r.msg))}});return}const r=stageCohesion(S,ids,moi);if(r.erreur)informer('Stage impossible',esc(r.erreur),'refus');else{cohSel=[];Son.jouer('piece');informer(r.rate?'Ça a mal tourné…':'Stage de cohésion',esc(r.msg));sauver();rendre()}});break} /* 18/12 : la draft des espoirs (solo) */
    case'venteGo':{const p=moi.joueurs.find(p=>p.id===fiche);const px=Math.floor(Number((document.getElementById('vente-prix')||{}).value)||0);if(p)demander('Mettre '+p.nom+' en vente ?','Prix demandé : <b>'+px+' po</b>. Les clubs de l\'ordinateur font une offre de temps en temps ; au prix, la vente se fait toute seule (moins 10 % pour l\'agent).','Mettre en vente',()=>{const r=mettreEnVente(S,p.id,px,moi);if(r.erreur)informer('Vente impossible',esc(r.erreur),'refus');else{Son.jouer('piece');sauver();rendre()}});break} /* 18/12 */
    case'venteRetirer':{const p=moi.joueurs.find(p=>p.id===fiche);if(p){retirerVente(S,p.id,moi);sauver();rendre()}break}
    case'venteAccepter':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&p.offreV)demander('Vendre '+p.nom+' ?','À '+esc(p.offreV.clubNom)+' pour '+p.offreV.montant+' po (vous touchez '+(p.offreV.montant-Math.round(p.offreV.montant*VENTE.comm))+' po). C\'est définitif.','Vendre',()=>{const r=accepterOffreVente(S,p.id,moi);if(r.erreur)informer('Vente impossible',esc(r.erreur),'refus');else{fiche=null;Son.jouer('piece');informer('Vendu !',esc(r.msg));sauver();rendre()}});break}
    case'renvoyer':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&!p.pret)demander('Renvoyer '+p.nom+' ?',(p.sexe==='f'?'Elle':'Il')+' quitte le club définitivement. '+(indemnite(p)?'Vous récupérez '+indemnite(p)+' po et économisez ':tropRecent(p)?'Il doit avoir joué au moins un match pour le club avant que son départ rapporte quelque chose. Vous économisez ':'Son départ ne rapporte rien. Vous économisez ')+p.sal+' po par match.','Renvoyer',()=>{if(moi.joueurs.length>MIN_EFFECTIF){const g=indemnite(p);moi.or+=g;moi.joueurs=moi.joueurs.filter(x=>x!==p);fiche=null;animDepart(p,g)}});break}
    case'acheter':{const p=S.marche.find(p=>p.id===id);if(!p)break;const prix=prixMarche(S,p);
      demander('Recruter '+p.nom+' ?',p.poste+' '+nomPeuple(p).toLowerCase()+'. Prix : <b>'+(prix?prix+' po':'gratuit')+'</b>, puis '+(p.gratuit?p.sal:salaire(p))+' po par match. '+(p.sexe==='f'?'Elle arrive':'Il arrive')+' tout de suite et s\'entraîne avant le prochain match.<br><small>'+texteCaisse(projCaisse(S,null,{prix,sal:p.gratuit?p.sal:salaire(p)}),'Après cette recrue')+'</small>',(prix?'Recruter pour '+prix+' po':'Signer gratuitement'),()=>{
        if((!prix||moi.or>=prix)&&peutRecruter(S,moi,p)&&(p.gratuit||!huissiers(S))){moi.or-=prix;delete p.vu;delete p.coeur;delete p.flou;delete p.demande;delete p.club;delete p.libre;delete p.promesse;delete p.pepite;p.titulaire=false;if(!p.gratuit)p.sal=salaire(p);S.marche=S.marche.filter(x=>x!==p);arriver(p,prix);const ou=recruter(S,moi,p);Son.jouer('piece');
          if(ou==='attente')informer('En attente',p.nom+' est à vous. Votre effectif est complet : '+(p.sexe==='f'?'elle':'il')+' attend, sans salaire, qu\'une place se libère.','piece');else informer('Bienvenue au club','Ses vraies notes : force '+p.f+', vitesse '+p.v+', adresse '+p.t+'. Potentiel '+etoiles(etoilesPot(marge(p)))+'.','piece')}});break}
    case'fiche-att':{const p=attenteDe(S,moi);if(p)informer(p.nom+' (en attente)',p.poste+' '+nomPeuple(p).toLowerCase()+', '+p.age+' ans. Force '+p.f+', vitesse '+p.v+', adresse '+p.t+'. Potentiel '+etoiles(etoilesPot(marge(p)))+'.');break}
    case'attente-renoncer':{const p=attenteDe(S,moi);if(p)demander('Laisser partir '+p.nom+' ?','La place en attente se libère. La somme payée n\'est pas rendue.','Le laisser partir',()=>{informer('Au revoir',renoncerAttente(S,moi));sauver();rendre()});break}
    case'filtre':filtre=v;break;
    case'reglages':vue='club';sous.club='options';fiche=null;clubVu=null;window.scrollTo(0,0);break;
    case'clubOuv':{const m=moiT(),ouvD=clubOuv===null&&!m.staff[v]&&v===ROLE_IDS.find(x=>!m.staff[x]);clubOuv=(clubOuv===v||ouvD)?'':v;break} /* 21/12 : le poste ouvert d'office se referme au premier toucher (avant : il fallait toucher deux fois) */
    case'sous':{const[a,b2]=v.split(':');sous[a]=b2;if(['vestiaire','club','ligue'].includes(a)&&vue!==a){vue=a;fiche=null;clubVu=null;offre=null} /* 19/12 : un sous-onglet mène toujours à son écran (Joueurs depuis Recruter) */if(v==='vestiaire:equipe')mission.equipe=true;window.scrollTo(0,0);break}
    case'guide':guide=v||true;Son.jouer('carte');break;
    case'fermer-guide':guide=false;break;
    case'prono':prono=true;mission.chances=true;guide=false;Son.jouer('carte');break;
    case'fermer-prono':prono=false;break;
    case'levier':{const l=leviersCache.r&&leviersCache.r.leviers[Number(v)];if(l&&l.app){if(l.app.compo)choisirTitulaires(moiT());else Object.assign(S.choix,l.app);if(S.choix.pot&&(moiT().or<coutPot(moiT(),S)||huissiers(S)))S.choix.pot=false;Son.jouer('bascule')}break}
    case'tuto':if(v==='suiv')tutoAller(tuto+1);else if(v==='prec')tutoAller(tuto-1);else if(v==='go'){guide=false;tutoAller(0)}else tutoAller(-1);return true;
    case'labo-pacte':{const g=G(S,moiT());if(g.pacteChaos&&!g.pacteChaos.fait){informer('Déjà là','Le pacte vous attend sur l\'écran du match.','refus');break}g.pacteChaos={propose:true,saison:S.saison,jour:S.jour||0};sauver();vue='vestiaire';sous.vestiaire='match';informer('Une odeur de soufre…','Le pacte vous attend sur l\'écran du match.');break}
    case'labo-barnabus':{const moi=moiT(),e=EVTS.barnabus.cree(S,moi);if(!e){informer('Déjà là','Barnabus joue déjà.','refus');break}G(S,moi).evt=Object.assign({k:'barnabus',titre:EVTS.barnabus.titre},e);sauver();informer('Barnabus arrive','Sa proposition vous attend dans le Vestiaire.');break}
    case'labo-leg':{const L=LEG_AMIS.find(x=>x.id===v);if(!L)break;if(S.teams.some(t=>t.joueurs.some(p=>p.leg===L.id&&!p.mort))){informer('Déjà là',esc(L.nom)+' joue déjà dans la ligue.','refus');break}
      const p=creerLegende(S,L);p.perso=true;S.evt={k:'invite',titre:'Une légende frappe à la porte',p,cout:0,texte:p.nom+' a entendu parler de votre club. '+L.bio,oui:"L'accueillir",non:'Refuser',perso:true};vue='vestiaire';sous.vestiaire='match';informer('Rebondissement envoyé','Allez voir le Vestiaire.');break}
    case'defiH':{const d=defiHonneur();if(d&&d.etat==='propose'){d.etat=v==='releve'?'releve':'decline';sauver()}Son.jouer(v==='releve'?'fanfare':'clic');break}
    case'completer':{const a=idsTit(moi);completerEquipe(moi);compoMsg=idsTit(moi)!==a?'Équipe complétée par le coach.':'Rien à compléter : vos titulaires sont là.';if(vue==='vestiaire'&&sous.vestiaire==='match'){mUI.etape='compo';mUI.plan=false;etapeVisee='compo'}Son.jouer('bascule');break} /* 21/12 : le bouton répond toujours */
    case'auto':{const a=idsTit(moi);choisirTitulaires(moi);moi.ordreLibre=false;compoMsg=idsTit(moi)!==a?'La compo du coach est en place.':'C\'était déjà la compo du coach.';Son.jouer('bascule');break}
    case'tourner':{const L=faireTourner(moi);compoMsg=L.length?L.map(([p,q])=>esc(q.nom.split(' ')[0])+' remplace '+esc(p.nom.split(' ')[0])).join(', ')+'.':'';Son.jouer('bascule');sauver();break}
    case'coach':{choisirTitulaires(moi);faireTourner(moi);moi.joueurs.forEach(p=>{if(!p.temp)p.entr=p.forme<55?'repos':conseilEntr(p)});G(S,moi).entrMode='conseil';
      const cc=conseilCoach();Object.assign(S.choix,{consigne:cc.consigne,tactique:cc.tactique,pot:false,marque:null,ordres:{}});S.compoCoach=idsTit(moi); /* LABO 10/10 (t6) : le coach automatique reconnaît sa compo et continue à composer */if(!S.enLigue&&!S.multi){S.coachAuto=true;S.coachJ=cleCoach()} /* LABO 10/10 (t3) : branché sur reglagesConseilles (moteur) */
      coachFait='Titulaires choisis, entraînement réglé (repos pour les fatigués), consigne '+S.choix.consigne+(cc.pqC?' ('+cc.pqC+')':'')+', plan '+TACTIQUES[S.choix.tactique].nom.toLowerCase()+(cc.pqT?' ('+cc.pqT+')':'')+'. '+(S.coachAuto&&!S.enLigue?'Le coach réglera plan et consigne à chaque match tant que vous n\'y touchez pas.':'Vous pouvez tout retoucher.');Son.jouer('bascule');sauver();break}
    case'prime':{const x=trouver(id);demander('Mettre sa tête à prix ?',(x?esc(x.p.nom)+' : ':'')+v+' po pour le club qui le blessera dans les trois prochaines journées. Sans résultat, la prime vous revient moins 20 % de frais. L\'avis est public, mais votre nom reste secret.','Payer '+v+' po',()=>{const r=poserPrime(S,null,id,+v);if(r)informer('Impossible',esc(r),'refus');else{Son.jouer('piece');sauver();rendre()}});break}
    case'stade':{const B=STADE[v],n=nivStade(moi,v);demander('Construire : '+B.niv[n+1]+' ?',esc(B.effet(n+1))+'. Coût : <b>'+B.cout[n]+' po</b>, définitif.','Payer '+B.cout[n]+' po',()=>{const r=ameliorerStade(S,v);if(r)informer('Travaux impossibles',esc(r),'refus');else{Son.jouer('piece');informer('Travaux terminés',esc(B.niv[n+1])+' est prêt'+(v==='tribunes'||v==='buvette'?'e':'')+'. '+esc(B.effet(n+1))+'.','fanfare')}});break}
    case'arrivee':{const a=S.inter.arrivees[id];if(!a)break;const oui=v==='1';
      const go=()=>{const r=reponseArrivee(S,id,oui);if(r)informer(oui||a.k==='depart'?'C\'est réglé':'Refus',esc(r),oui?'piece':'refus')};
      if(oui||a.k==='depart')demander(a.k==='depart'?(oui?'Laisser partir '+a.p.nom+' ?':'Retenir '+a.p.nom+' ?'):'Engager '+a.p.nom+' ?',a.k==='depart'?(oui?'Il quitte le club définitivement. Vous recevez '+a.indem+' po.':'Il reste, mais commencera la saison fatigué et grognon.'):(a.prime?'Prime : <b>'+a.prime+' po</b>. ':'')+''+(a.p.sexe==='f'?'Elle':'Il')+' arrive tout de suite dans votre effectif.',oui?'Confirmer':'Le retenir',go);else go();break}
    case'filtreR':filtreR=v;break;
    case'bonus':{const r=utiliserBonus(S,v);informer('Le sac de bonus',esc(r.erreur||r.msg),r.erreur?'carte':'piece');preparerOpts();break}
    case'acheterBonus':{const r=acheterBonus(S);informer('Le colporteur de minuit',esc(r.erreur||r.msg),r.erreur?'carte':'piece');break}
    case'vest':{const r=resoudreVestiaire(S,v);if(r)informer('Dans le vestiaire',esc(r),'piece');preparerOpts();break}
    case'laboHapp':{S.laboHapp=true;essaisTaverne(S);if(!S.loi&&!S.loisChoix)tirerLois(S);if(S.coupe&&!S.coupe.tours.length&&!S.coupe.invites.some(T=>T.gloires)){const k=S.coupe.invites.length-1;S.coupe.invites[k]=equipeGloires(S,S.coupe.invites[k].id)}informer('Labo','Les happenings sont actifs dès maintenant : choisissez la loi de la saison dans le vestiaire. Les Vieilles Gloires sont invitées à la coupe.','piece');break}
    case'loi':{const r=choisirLoi(S,v);if(r)informer('Loi de la saison',esc(r),'piece');break}
    case'defiSaison':{const r=choisirDefi(S,v);if(r)informer('Défi de la saison',esc(r),'piece');break}
    case'ambition':{const r=choisirAmbition(S,v);if(r)informer('Ambition',esc(r),'piece');break}
    case'mise':{const r=choisirMise(S,v);if(r)informer('La mise',esc(r),'piece');break}
    case'dynastie':demander('Fonder une nouvelle dynastie ?','Votre club actuel reste sauvegardé. Vous repartez en quatrième division avec un nouveau club, mais pas les mains vides : votre musée vous suit, votre plus grand joueur devient votre préparateur, et vous recevez 40 po de plus.','Fonder',()=>{const moi=moiT();const best=moi.joueurs.filter(p=>!p.mort).sort((a,b)=>valeur(b)-valeur(a))[0];HERITAGE={club:moi.nom,court:moi.court,musee:(S.musee||[]).slice(),retires:(S.retires||[]).slice(),records:S.records||null,ancien:best?best.nom:null,titres:S.titresD1||0};quitterPartie();ecran='nouvelle';rendre()});break;
    case'evt':{const r=resoudreEvenement(S,v==='1');if(r)informer(v==='1'?'C\'est fait':'Rebondissement',esc(r),'piece');else Son.jouer('refus');preparerOpts();break}
    case'banque':demander('Emprunter '+PRET.montant+' po ?','La ligue vous avance '+PRET.montant+' po tout de suite, sans intérêts. Vous remboursez '+PRET.parVictoire+' po après chaque victoire, et rien après un nul ou une défaite. Un seul prêt par saison.','Emprunter',()=>{if(emprunter(S))Son.jouer('piece')});break;
    case'theme':appliquerTheme(v);break;
    case'sponsor':{const s=sponsorDe(v);demander('Signer avec '+s.nom+' ?',esc(s.desc)+' Le contrat court jusqu\'à la fin de la saison, sans retour possible.','Signer',()=>{S.sponsor=v;Son.jouer('piece')});break}
    case'conseilsLu':try{localStorage.setItem(cleConseils(),'1')}catch(e){}break;
    case'carnetLu':try{localStorage.setItem('wb-carnet',signCarnet())}catch(e){}break;
    case'embaucher':{const c=S.candidats[v][id];if(!c)break;const cur=moi.staff[v];
      demander('Embaucher '+c.nom+' ?',ROLES[v].nom+' '+NIV[c.niv].toLowerCase()+'. Prime d\'embauche : <b>'+c.prime+' po</b>, puis '+c.sal+' po par match.'+(cur?' Il remplace '+esc(cur.nom)+', qui part sans indemnité.':''),'Embaucher pour '+c.prime+' po',()=>{
        if(moi.or>=c.prime&&!huissiers(S)){moi.or-=c.prime;moi.staff[v]=c;S.candidats[v]=S.candidats[v].filter(x=>x!==c);if(v==='chin')S.marche=nouveauMarche(S);preparerJournee(S);Son.jouer('piece')}});break}
    case'licencier':{const c=moi.staff[v];if(c)demander('Renvoyer '+c.nom+' ?','Le poste de '+ROLES[v].nom.toLowerCase()+' restera vacant. Vous économisez '+c.sal+' po par match.','Renvoyer',()=>{delete moi.staff[v];preparerJournee(S)});break}
    case'lister':{const pL=moi.joueurs.find(x=>x.id===id);if(pL&&tropRecent(pL))break;const i=moi.liste.indexOf(id);if(i>=0)moi.liste.splice(i,1);else moi.liste.push(id);S.inter.recues=S.inter.recues.filter(o=>o.veut!==id);break}
    case'ecouter':{const l=offresRecues(S);S.inter.ecoute=true;Son.jouer(l.length?'piece':'refus');break}
    case'accepter-offre':{const o=S.inter.recues[Number(v)];if(!o)break;const p=moi.joueurs.find(x=>x.id===o.veut);const q=o.donne?S.teams[o.de].joueurs.find(x=>x.id===o.donne):null;
      demander('Céder '+p.nom+' ?','À '+esc(o.club)+' contre '+(q?esc(q.nom)+(o.po?' et '+o.po+' po':''):o.po+' po')+'. Échange définitif.','Accepter l\'échange',()=>{const err=accepterOffre(S,Number(v));if(err)informer('Échange impossible',esc(err),'refus');else Son.jouer('piece')});break}
    case'refuser-offre':S.inter.recues.splice(Number(v),1);Son.jouer('refus');break;
    case'offre':offre={cible:id,donne:[],po:0,rep:null};fiche=null;break;
    case'offre-donne':{const i=offre.donne.indexOf(id);if(i>=0)offre.donne.splice(i,1);else offre.donne.push(id);offre.rep=null;break}
    case'offre-po':offre.po=clamp(offre.po+Number(v),-50,Math.max(0,moi.or));offre.rep=null;break;
    case'offre-proposer':{const rep=proposerEchange(S,offre.cible,offre.donne,offre.po);offre.rep=rep;
      if(rep.statut==='oui'){const o=offre;const cible=trouver(o.cible).p;demander('Conclure l\'échange ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et '):'rien')+(o.po?(o.po>0?' et '+o.po+' po':', en recevant '+(-o.po)+' po'):'')+'. C\'est définitif.','Conclure',()=>{executerEchange(S,o.cible,o.donne,o.po);offre=null;Son.jouer('piece')})}
      else Son.jouer(rep.statut==='contre'?'carte':'refus');break}
    case'offre-contre':{const o=offre;const po=o.rep.po;const cible=trouver(o.cible).p;
      if(po>moi.or){informer('Caisse insuffisante','Il vous faudrait '+po+' po.','refus');break}
      demander('Accepter la contre-offre ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et ')+' et ':'')+po+' po. C\'est définitif.','Conclure',()=>{executerEchange(S,o.cible,o.donne,po);offre=null;Son.jouer('piece')});break}
    case'legende':legVue=v;Son.jouer('carte');break;
    case'logo':try{localStorage.setItem('woodbowl-logo',v)}catch(e){}Son.jouer('bascule');break;
    case'ecran':ecran=v;importErreur='';window.scrollTo(0,0);break;
    case'ouvrir':if(!ouvrirPartie(v))informer('Sauvegarde illisible','Cette équipe n\'a pas pu être chargée.','refus');else{Son.jouer('fanfare');Son.ambiance(AMB.vestiaire)}window.scrollTo(0,0);break;
    case'titre':quitterPartie();Son.ambiance('titre');window.scrollTo(0,0);break;
    case'exporter':exporterPartie(v);Son.jouer('piece');break;
    case'suppr':{const r=(lireIndex()||[]).find(x=>x.id===v);if(!r)break;demander('Supprimer '+r.nom+' ?','Le club, ses joueurs, ses gazettes et son mur des légendes seront effacés de cet appareil. Pensez à l\'exporter avant si vous voulez le garder.','Supprimer',()=>{supprimerPartie(v);if(partieId===v){S=null;partieId=null;ecran='solo'}});break}
    case'tuto-raz':try{localStorage.removeItem('woodbowl-tuto')}catch(e){}informer('C\'est noté','La visite guidée se lancera quand vous fonderez votre prochain club. Dans une partie en cours, touchez « ? » puis « Revoir la visite guidée ».');break;
    default:return false;
  }
  return true;
}
/* LABO : glisser un joueur du terrain au banc (et inversement), au doigt comme à la souris */
let drag=null,dragFini=0,compoMsg='',annulCompo=null,flashJ=[];
/* une photo de la composition, pour pouvoir annuler le dernier changement */
const photoCompo=()=>{const m=S&&moiT();return m?m.joueurs.map(p=>[p.id,!!p.titulaire,!!p.auBanc,!!p.reserve]).concat([['cap',m.brassard==null?null:m.brassard,!!m.brasChoisi]]):null}; /* 21/12 : le brassard aussi */
/* 21/12 : le capitaine (ou, s'il n'est pas sur la feuille, le vice-capitaine) en tête de la liste du terrain */
function enTeteCapitaine(L,T){const B=brasAffiche(T),i=L.findIndex(p=>p.id===B.c),j=i>=0?i:L.findIndex(p=>p.id===B.v);if(j>0)L.unshift(L.splice(j,1)[0]);return L}
function suivreCompo(avant){const apres=photoCompo();if(!avant||JSON.stringify(avant)===JSON.stringify(apres))return;annulCompo=avant;
  flashJ=apres.filter((x,i)=>{const y=avant.find(z=>z[0]===x[0]);return y&&(y[1]!==x[1]||avant.indexOf(y)!==i)}).map(x=>x[0])}
function annulerCompo(){const m=moiT(),A=annulCompo;if(!A)return;annulCompo=null;const byId=Object.fromEntries(m.joueurs.map(p=>[p.id,p]));{const c=A.find(x=>x[0]==='cap');if(c){m.brassard=c[1];m.brasChoisi=c[2]}}
  const L=A.map(([id,t,b,r])=>{const p=byId[id];if(!p)return null;p.titulaire=t;if(b)p.auBanc=true;else delete p.auBanc;if(r)p.reserve=true;else delete p.reserve;return p}).filter(Boolean);
  m.joueurs.forEach(p=>{if(!L.includes(p))L.push(p)});m.joueurs.length=0;L.forEach(p=>m.joueurs.push(p));selJ=null}
/* 17/12 : la réserve (4 au plus) et le banc (4 au plus) */
function mettreReserve(T,p){if(!p||p.temp||p.pret||p.mercenaire||p.krom||(p.reserve&&!p.titulaire))return false;
  if(T.joueurs.filter(x=>x.reserve&&!x.titulaire).length>=RESERVE_MAX){compoMsg='Réserve complète ('+RESERVE_MAX+' au plus) : remontez d\'abord un joueur au banc.';return false}
  p.titulaire=false;delete p.auBanc;p.reserve=true;return true}
function sortirReserve(T,p){if(!p||!p.reserve)return false;
  if(T.joueurs.filter(x=>!x.titulaire&&!x.reserve&&!x.temp&&!x.mort).length>=BANC_MAX){compoMsg='Banc complet ('+BANC_MAX+' au plus) : glissez ce joueur sur un remplaçant pour les échanger, ou descendez-en un en réserve.';return false}
  delete p.reserve;const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.push(p);return true}
function mettreBanc(T,p){if(!p||!p.titulaire)return false;p.titulaire=false;p.auBanc=true;const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.push(p);return true}
function mettreJeu(T,p){if(!p||!dispo(p)||p.titulaire)return false;
  if(!tientDans(T.joueurs.filter(x=>dispo(x)&&x.titulaire),p)){compoMsg='Plus de place sur le terrain : glissez-le sur celui qu\'il doit remplacer, ou sortez-en un d\'abord (▼).';return false}
  p.titulaire=true;delete p.auBanc;delete p.reserve;return true}
function placerAvant(T,p,c){const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.splice(T.joueurs.indexOf(c),0,p);return true}
const versBanc=mettreBanc;
function cibleSous(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;
  const r=el.closest('.compo-liste .rj[data-id]');if(r&&!r.classList.contains('out'))return{type:'ligne',el:r,id:+r.dataset.id,zone:r.dataset.zone};
  const z=el.closest('.zone-jeu,.zone-banc,.zone-reserve');if(z)return{type:z.classList.contains('zone-jeu')?'jeu':z.classList.contains('zone-reserve')?'reserve':'banc',el:z};return null}
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest('.compo-liste .poignee[data-id]');if(!b||ev.button>0)return;
  const r=b.closest('.rj');drag={id:+b.dataset.id,x0:ev.clientX,y0:ev.clientY,src:r,zone:r.dataset.zone,actif:false,pid:ev.pointerId}});
document.addEventListener('pointermove',ev=>{if(!drag||ev.pointerId!==drag.pid)return;const dx=ev.clientX-drag.x0,dy=ev.clientY-drag.y0;
  if(!drag.actif){if(Math.hypot(dx,dy)<6)return;drag.actif=true;const R=drag.src.getBoundingClientRect();drag.dy=drag.y0-R.top;
    const g=drag.src.cloneNode(true);g.classList.add('fantome-ligne');g.style.width=R.width+'px';document.body.appendChild(g);drag.g=g;drag.gx=R.left;
    drag.src.classList.add('glisse');document.body.classList.add('en-glisse');try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}Son.jouer('bascule')}
  ev.preventDefault();drag.g.style.transform='translate('+drag.gx+'px,'+(ev.clientY-drag.dy)+'px)';
  /* défilement automatique près des bords */
  if(ev.clientY<70&&dy<0)window.scrollBy(0,-8);else if(ev.clientY>innerHeight-140&&dy>0)window.scrollBy(0,8);
  const c=cibleSous(ev.clientX,ev.clientY);document.querySelectorAll('.cible').forEach(e=>e.classList.remove('cible'));
  /* même liste : les autres joueurs s'écartent en direct pour lui faire de la place */
  if(c&&c.type==='ligne'&&c.zone===drag.zone&&c.id!==drag.id){const R=c.el.getBoundingClientRect(),apres=ev.clientY>R.top+R.height/2;
    const deja=apres?c.el.nextElementSibling===drag.src:c.el.previousElementSibling===drag.src;if(!deja){glisserDOM(drag.src,c.el,apres);drag.reord=true}return}
  if(c&&!(c.type==='ligne'&&c.id===drag.id))c.el.classList.add('cible')},{passive:false});
/* déplace la ligne dans la page et fait glisser les voisines vers leur nouvelle place */
function glisserDOM(src,cible,apres){const z=src.parentNode,L=[...z.querySelectorAll('.rj[data-id]')].filter(e=>e!==src),av=new Map(L.map(e=>[e,e.getBoundingClientRect().top]));
  if(apres)cible.after(src);else cible.before(src);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  L.forEach(e=>{const d=av.get(e)-e.getBoundingClientRect().top;if(!d)return;e.style.transition='none';e.style.transform='translateY('+d+'px)';e.offsetHeight;e.style.transition='transform .18s ease';e.style.transform=''})}
/* nouvel ordre d'une liste, lu dans la page : les joueurs reprennent les mêmes cases du club, dans ce nouvel ordre */
function ordreDepuisDOM(T,src){const ids=[...src.parentNode.querySelectorAll('.rj[data-id]:not(.out)')].map(e=>+e.dataset.id),P=ids.map(id=>T.joueurs.find(p=>p.id===id)).filter(Boolean);
  const pos=P.map(p=>T.joueurs.indexOf(p)).sort((a,b)=>a-b);pos.forEach((i,k)=>{T.joueurs[i]=P[k]});return P.length>1}
function deposer(id,zone,c){const moi=moiT(),p=moi.joueurs.find(x=>x.id===id);if(!p||!c)return false;
  if(c.type==='ligne'){const q=moi.joueurs.find(x=>x.id===c.id);if(!q||q===p)return false;
    if(c.zone!==zone){echangerJ(moi,p,q);return true}
    if(zone==='banc')return placerAvant(moi,p,q);return false}
  if(c.type==='banc'&&zone==='jeu')return mettreBanc(moi,p);
  if(c.type==='jeu'&&(zone==='banc'||zone==='reserve'))return mettreJeu(moi,p);
  if(c.type==='reserve'&&zone!=='reserve')return mettreReserve(moi,p); /* 17/12 */
  if(c.type==='banc'&&zone==='reserve')return sortirReserve(moi,p);return false}
function finGlisse(ev){if(!drag||ev.pointerId!==drag.pid)return;const d=drag;drag=null;if(!d.actif)return;
  d.g.remove();document.body.classList.remove('en-glisse');dragFini=Date.now();const avant=photoCompo();
  const c=ev.type==='pointerup'?cibleSous(ev.clientX,ev.clientY):null;let ok;
  if(d.reord&&ev.type==='pointerup'&&(!c||c.type==='ligne'&&c.zone===d.zone||c.type===d.zone)){const m=moiT();ok=ordreDepuisDOM(m,d.src);if(ok&&d.zone==='jeu'){m.ordreLibre=true;
    const t=d.src.parentNode&&d.src.parentNode.querySelector('.rj[data-id]:not(.out)'),id0=t?+t.dataset.id:null;if(id0!=null&&id0!==m.brassard)brasNommer(m,id0)}} /* 21/12 : en tête de la liste = le brassard */
  else ok=deposer(d.id,d.zone,c);
  if(ok)Son.jouer('confirme');suivreCompo(avant);if(S)sauver();rendre()}
document.addEventListener('pointerup',finGlisse);document.addEventListener('pointercancel',finGlisse);
document.addEventListener('click',ev=>{if(Date.now()-dragFini<150){dragFini=0;ev.stopPropagation();ev.preventDefault()}},true);
document.addEventListener('click',ev=>{
  const a=ev.target.closest('[data-aide]');
  /* 15/12 : un bouton placé dans une zone d'aide reste un bouton (avant, le clic ouvrait la bulle d'aide à la place) */
  const bIn=ev.target.closest('[data-act]');
  if(a&&!a.closest('[data-act]')&&!(bIn&&a.contains(bIn))){const meme=bulle&&bulle._de===a;if(meme&&matchMedia('(hover:hover)').matches)return;cacherBulle();if(!meme){montrerBulle(a);bulle._de=a;Son.toucher();Son.jouer('clic')}return}
  cacherBulle();
  const b=ev.target.closest('[data-act]');if(!b||b.tagName==='SELECT')return;
  const premier=!Son.actif();Son.toucher();
  if(b.tagName==='INPUT'&&b.type==='checkbox'){/* la case se coche d'elle-même */}
  const compoAct=['titulaire','auto','selJ','basculeJ'].includes(b.dataset.act)&&S,avantC=compoAct?photoCompo():null;flashJ=[];
  const fait=action(b,ev);if(fait===false)return;if(compoAct)suivreCompo(avantC);
  if(!['disque','oui','son','clicSon','jouer','acheter','embaucher','sponsor','renvoyer','licencier','lancer','raz','soigner','accepter-offre','refuser-offre','offre-proposer','offre-contre','ecouter','fiche','club','numero','creer','pot','pageG','selJ','basculeJ','mcJ','mcVide'].includes(b.dataset.act))Son.jouer(b.dataset.act==='titulaire'||b.dataset.act==='entr'?'bascule':'clic');
  if(premier)Son.ambiance(S?AMB[vue]:'titre');
  if(S)sauver();
  rendre();
});
document.addEventListener('change',ev=>{
  const b=ev.target;
  if(b.dataset.act==='filtreSel'&&S){if(b.dataset.v==='poste')filtre=b.value;else if(b.dataset.v==='cadre')filtreC=b.value;else filtreR=b.value;Son.toucher();Son.jouer('bascule');rendre();return}
  if(b.dataset.act==='importer'&&b.files&&b.files[0]){importerFichier(b.files[0]);return}
  if(b.dataset.act==='calClub'&&S){calClub=Number(b.value);Son.toucher();rendre();return}
  if(b.dataset.act==='numeroSel'&&S){numero=Number(b.value);pageG=0;Son.toucher();Son.jouer('journal');rendre();return}
  if(b.dataset.act==='ordre'&&S){const O=S.choix.ordres||(S.choix.ordres={});const id=b.dataset.id;if(!b.value)delete O[id];else O[id]={k:b.value[0]==='c'?'cible':'garde',id:Number(b.value.slice(2))};Son.toucher();Son.jouer('bascule');sauver();rendre();return}
  if(b.dataset.act==='chine-p'){chineP=b.value;if(chineP==='Pilier')chineR='';Son.toucher();rendre();return}
  if(b.dataset.act==='chine-r'){chineR=b.value;Son.toucher();return}
  if(b.dataset.act==='mt'&&S){const M=S.choix.mt||(S.choix.mt={});if(b.value)M[b.dataset.v]=b.value;else delete M[b.dataset.v];Son.toucher();Son.jouer('bascule');sauver();rendre();return}
  if(b.dataset.act==='perm'&&S){const P=Object.assign({regles:[],rotation:true},S.permanentes||{}),k=b.dataset.v,v=b.value;P.regles=(P.regles||[]).slice();
    if(k==='plan')P.plan=v||null;else if(k==='consigne')P.consigne=v||null;else if(k==='rotation')P.rotation=v!=='0';
    else{const i=+k.slice(-1),c=k.slice(0,-1);const R0=[0,1,2].map(j=>Object.assign({},P.regles[j]||{}));R0[i][c]=v||undefined;P.regles=R0.filter(x=>x.si&&x.alors)
      .concat(R0.filter(x=>!(x.si&&x.alors)&&(x.si||x.alors)));P.regles=P.regles.slice(0,3)}
    S.permanentes=P;Son.toucher();Son.jouer('bascule');sauver();rendre();return} /* 18/12 : consignes permanentes */
  if(b.dataset.act==='marqueur'&&S){S.choix.marqueur=b.value?Number(b.value):null;Son.toucher();Son.jouer('bascule');sauver();rendre();return}
  if(b.dataset.act!=='marque'||!S)return;
  S.choix.marque=b.value?Number(b.value):null;Son.toucher();Son.jouer('bascule');sauver();rendre();
});
document.addEventListener('mouseover',e=>{if(!matchMedia('(hover:hover)').matches)return;const a=e.target.closest('[data-aide]');if(a){if(!bulle||bulle._de!==a){montrerBulle(a);bulle._de=a}}else if(bulle)cacherBulle()});
addEventListener('scroll',cacherBulle,{passive:true});
/* la musique démarre au tout premier toucher, où qu'il soit (les navigateurs l'exigent) */
['pointerup','keydown'].forEach(t=>document.addEventListener(t,function lancer(){if(Son.actif())return;Son.toucher();Son.ambiance(S?AMB[vue]:'titre')},{capture:true}));
/* gazette : on tourne les pages d'un glissement du doigt, ou avec les flèches du clavier */
let glisse=null;
document.addEventListener('touchstart',e=>{const t=e.target.closest&&e.target.closest('.gazette.pages');glisse=t&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true});
document.addEventListener('touchend',e=>{if(!glisse||!S||vue!=='gazette')return;const c=e.changedTouches[0],dx=c.clientX-glisse.x,dy=c.clientY-glisse.y;const g0=glisse;glisse=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-g0.t<700)tournerPage(pageG+(dx<0?1:-1),true)},{passive:true});
document.addEventListener('keydown',e=>{if(!S||vue!=='gazette'||tuto>=0||guide||prono||fiche!==null||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')tournerPage(pageG+1,true);else if(e.key==='ArrowLeft')tournerPage(pageG-1,true)});
document.addEventListener('keydown',e=>{if(tuto>=0&&e.key==='Escape'){tutoAller(-1);return}if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.aide){montrerBulle(e.target);bulle._de=e.target;return}if(e.key!=='Escape')return;if(confirmation)confirmation=null;else if(message)message=null;else if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(carnetVu)carnetVu=false;else if(offre)offre=null;else if(fiche!==null)fiche=null;else if(clubVu!==null)clubVu=null;else if(courrierVu)fermerCourrier();else return;rendre()});

/* Le geste « retour » du téléphone ne fait plus sortir de l'appli : il ferme ce qui est ouvert (fiche, message, écran de menu), sinon il ne fait rien. */
function retourArriere(){
  if(confirmation)confirmation=null;else if(message)message=null;else if(medVu!==null)medVu=null;else if(guide)guide=false;else if(prono)prono=false;else if(offre)offre=null;else if(fiche!==null)fiche=null;
  else if(clubVu!==null)clubVu=null;else if(tiroir)tiroir=false;else if(legVue)legVue=null;else if(pretVu)pretVu=false;
  else if(!S&&ecran==='multi'&&window.LG&&LG.ecran!=='accueil')LG.ecran='accueil';
  else if(!S&&ecran!=='titre')ecran='titre';
  else return false;
  rendre();return true;
}
try{history.pushState({wb:1},'');addEventListener('popstate',()=>{retourArriere();history.pushState({wb:1},'')})}catch(e){}

function demarrer(d){preparerSauvegardes();brancherNuage();if(d&&d.S&&d.S.v===3&&d.partieId){S=courant(d.S);partieId=d.partieId;if(d.vue)vue=d.vue}rendre()}
const chaud=window.claude&&window.claude.hot;
if(chaud&&chaud.snapshot)chaud.snapshot(()=>({S,vue,partieId}));
if(chaud&&chaud.ready)chaud.ready(demarrer);else demarrer((chaud&&chaud.data)||{});
