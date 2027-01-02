'use strict';
/* ================= WOOD BOWL · ÉCRANS DE LA LIGUE ENTRE AMIS =================
   Chargé après les fichiers jeu-*.js (l'interface du solo, liste dans jeu_fichiers.json). Tout passe par l'écran « multi » de l'écran titre.
   - Les boutons de ces écrans portent data-l="…" (et non data-act) : ils sont traités ici, pas dans jeu-actions.js.
   - API : la seule partie qui parle à Supabase. Les tests la remplacent par window.__API_LIGUE (faux serveur en mémoire). */
(function(){
const MOTS='gourdin orque biere lune nain elfe gobelin taverne arbitre civiere casque crampon ballon pelouse tribune buvette trophee coupe bouclier hache marteau enclume forge dragon troll ogre fee lutin sorcier chaudron potion grimoire donjon rempart tour pont douve foret clairiere riviere colline montagne caverne mine pioche lanterne torche bougie tonneau chope pichet jambon saucisse fromage miche brioche galette soupe ragout navet chou poireau oignon carotte pomme poire prune cerise noisette chataigne champignon ortie fougere mousse lierre chene sapin bouleau saule roseau caillou galet rocher falaise sable boue flaque orage tonnerre eclair brume givre neige grele soleil etoile comete nuage vent tempete aurore crepuscule minuit midi matin soir hiver printemps automne moisson vendange foire marche cirque fanfare tambour trompette cornemuse flute luth violon cloche carillon barde menestrel jongleur acrobate bouffon chevalier ecuyer page baron comte duchesse reine roi prince abbe moine ermite pelerin marchand forgeron meunier boulanger tanneur tisserand potier berger bucheron pecheur chasseur braconnier brigand pirate corsaire capitaine matelot navire radeau barque ancre voile boussole tresor coffre piece ecu bourse rancon butin dette banquier huissier notaire sceau parchemin plume encre gazette potin rumeur secret enigme devise blason banniere fanion ecusson maillot chausse botte gant cape capuche chapeau plumet moustache barbe tresse cicatrice bosse genou coude epaule menton oreille molaire orteil mollet poing baffe torgnole croche plaquage melee charge esquive feinte passe course sprint cavalcade remontee triple poteaux carton sifflet chrono prolongation vestiaire infirmerie pommade bandage attelle bequille tisane cataplasme rebouteux mascotte supporter klaxon confetti hourra victoire defaite revanche derby classique legende idole vedette recrue veteran stagiaire mercenaire transfuge mecene sponsor chaussette lacet semelle crotte chevre cochon poule dindon corbeau hibou renard blaireau herisson sanglier'.split(' ');
const COULEURS=['#2f5fa8','#c8402c','#2f6b4a','#c08a1e','#6f2f6c','#e0782a','#1f8a8a','#7a6650','#b03060','#444c9c'];
const CLE_CODE='woodbowl-code';
const LG={etat:'debut',erreur:null,uid:null,code:null,ligues:null,ecran:'accueil',onglet:'ligue',occupe:false,
  form:{nomLigue:'',pseudo:'',club:'',couleur:COULEURS[0],peuple:'humain',code:'',codeSecret:''},
  id:null,L:null,clubs:[],vue:null,mises:{},saisie:{},filtre:'tous',montrerCode:false,signature:'',
  ordres:null,gaz:null,gazettes:[],statutOrdres:'',envoi:null,dernierEnvoi:'',ecoute:false,
  cs:{club:'',po:'10',motif:''},suivi:null,
  hap:{club:'',k:'don',po:'30',titre:'',texte:'',nom:'',sexe:'m',race:'humain',poste:'Coureur',f:'60',v:'60',t:'60',sp:'30',prime:'0',age:'',trait:'aucun',pot:'0',tete:'',don:'',pv:'',espece:'ogre'}};
/* 28/12 (audit, prise en main) : LE LIEN D'INVITATION (…/?ligue=CODE) ouvre directement la création de son club, code déjà rempli */
const lienInvit=c=>location.origin+location.pathname+'?ligue='+encodeURIComponent(c);
try{const c=(new URLSearchParams(location.search).get('ligue')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);if(c){LG.form.code=c;LG.invite=c;LG.ecran='rejoindre';ecran='multi'}}catch(e){}
window.LG=LG;window.ligueRecharger=s=>recharger(s); /* 18/12 : pour les tests d'écrans */

/* ---------- Accès au serveur ---------- */
let sb=null;
function chargerScript(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error('script'));document.head.appendChild(s)})}
const vraiAPI={
  async init(){
    if(!window.supabase)await chargerScript('multijoueur/supabase.js').catch(()=>0);if(!window.supabase)await chargerScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'); /* 28/12 : la bibliothèque est gardée avec l'appli */
    sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_CLE);
    let s=(await sb.auth.getSession()).data.session;
    if(!s){const r=await sb.auth.signInAnonymously();if(r.error)throw new Error(r.error.message);s=r.data.session}
    return s.user.id;
  },
  async demande(q){const r=await sb.functions.invoke('ligue',{body:q});if(r.error||!r.data)return{erreur:'Le serveur ne répond pas. Vérifiez votre connexion et réessayez.'};return r.data},
  async ligues(uid){
    const c=await sb.from('clubs_ligue').select('ligue_id,club_index,pseudo,nom_club,couleur,adjoint').eq('user_id',uid);if(c.error)throw new Error(c.error.message);
    const ids=(c.data||[]).map(x=>x.ligue_id);if(!ids.length)return[];
    const l=await sb.from('ligues').select('id,code,nom,commissaire,phase,etape,echeance,version').in('id',ids);if(l.error)throw new Error(l.error.message);
    return(l.data||[]).map(L=>({L,club:c.data.find(x=>x.ligue_id===L.id)}));
  },
  async editions(id){
    const g=await sb.from('gazettes').select('saison,journee,contenu').eq('ligue_id',id).eq('club_index',-1).order('saison',{ascending:false}).order('journee',{ascending:false}).limit(40);
    if(g.error)throw new Error(g.error.message);return(g.data||[]).map(r=>r.contenu);
  },
  passage(id){sb.rpc('passage',{l:id}).then(()=>{},()=>{})},
  async charger(id,uid,avance,avant){
    const[l,c,v]=await Promise.all([
      sb.from('ligues').select('id,code,nom,commissaire,reglages,phase,etape,echeance,version,etat').eq('id',id).maybeSingle(),
      sb.from('clubs_ligue').select('ligue_id,club_index,user_id,pseudo,nom_club,couleur,peuple,adjoint,dernier_passage,vestiaire').eq('ligue_id',id).order('club_index'),
      sb.from('vues_club').select('club_index,vue').eq('ligue_id',id).maybeSingle()]);
    if(l.error||!l.data)throw new Error(l.error?l.error.message:'Ligue introuvable.');
    const L=l.data,clubs=c.data||[],moi=clubs.find(x=>x.user_id===uid)||null;const mises={};
    const tour=L.etat&&L.etat.encheres&&L.etat.encheres.tour;
    const meme=avant&&avant.L&&avant.L.id===id&&avant.L.version===L.version,versT=meme&&avant.versT||Date.now(),deja=meme&&avant.gaz&&avant.pleinT-versT>90000?avant:null,pleinT=deja?deja.pleinT:Date.now(); /* le serveur publie la gazette un instant APRÈS avoir changé la version : on la redemande pendant une minute et demie */ /* 29/12 : aucun match joué depuis : les gazettes déjà sur le téléphone n'ont pas changé, inutile de les retélécharger après chaque geste */
    let ordres=null,gaz=null,gazettes=[];const joue=moi&&L.phase!=='inscriptions',rien={data:null};
    /* 28/12 : mises, ordres et gazettes demandés ENSEMBLE (avant : l'un après l'autre, trois attentes) */
    const[e,o,g]=await Promise.all([tour&&moi?sb.from('encheres').select('joueur_id,montant').eq('ligue_id',id).eq('club_index',moi.club_index).eq('tour',tour):rien,
      joue?sb.from('ordres').select('contenu').eq('ligue_id',id).eq('club_index',moi.club_index).eq('journee',L.version+1).maybeSingle():rien,
      joue&&!deja?sb.from('gazettes').select('club_index,saison,journee,contenu').eq('ligue_id',id).in('club_index',[moi.club_index,-1]).order('saison',{ascending:false}).order('journee',{ascending:false}).limit(90):rien]);
    (e.data||[]).forEach(x=>{mises[x.joueur_id]=x.montant});
    if(joue){ordres=o.data?o.data.contenu:null;if(deja){gazettes=avant.gazettes;gaz=avant.gaz}else{
      const rows=g.data||[];gazettes=rows.filter(r=>r.club_index>=0).slice(0,45).reverse() /* LABO (13/12) : toute la saison et le début de la précédente, au lieu des 14 derniers numéros */.map(r=>r.contenu);const c=rows.find(r=>r.club_index===-1);gaz={commune:c?c.contenu:null}};
    }
    if(!avance)this.passage(id);
    return{L,clubs,vue:v.data?v.data.vue:null,mises,ordres,gaz,gazettes,versT,pleinT};
  },
  async miser(id,club,tour,joueur,montant){const r=await sb.from('encheres').upsert({ligue_id:id,club_index:club,tour,joueur_id:joueur,montant,maj:new Date().toISOString()});return r.error?{erreur:'La mise n\'a pas été enregistrée (le tour est peut-être clos).'}:{ok:true}},
  async envoyerOrdres(id,club,journee,contenu){const r=await sb.from('ordres').upsert({ligue_id:id,club_index:club,journee,contenu,maj:new Date().toISOString()});return r.error?{erreur:'Les ordres n\'ont pas été enregistrés.'}:{ok:true}},
  async retirer(id,club,tour,joueur){const r=await sb.from('encheres').delete().eq('ligue_id',id).eq('club_index',club).eq('tour',tour).eq('joueur_id',joueur);return r.error?{erreur:'Impossible de retirer la mise.'}:{ok:true}}
};
const API=window.__API_LIGUE||vraiAPI;

/* ---------- Compte : anonyme, avec un code secret de 4 mots pour le retrouver ailleurs ---------- */
async function empreinte(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('woodbowl:'+t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const nettoyerCode=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z]+/g,'-').replace(/^-+|-+$/g,'');
function nouveauCode(){const a=new Uint32Array(4);crypto.getRandomValues(a);return[...a].map(x=>MOTS[x%MOTS.length]).join('-')}
async function connecter(){
  LG.etat='connexion';LG.erreur=null;
  try{
    LG.uid=await API.init();
    try{LG.code=localStorage.getItem(CLE_CODE)}catch(e){}
    if(!LG.code){const c=nouveauCode();const r=await API.demande({action:'code',hash:await empreinte(c)});if(r&&r.ok){LG.code=c;try{localStorage.setItem(CLE_CODE,c)}catch(e){}}}
    LG.ligues=await API.ligues(LG.uid);LG.ailleurs=false;
    if(!LG.ligues.length&&LG.code)try{const r=await API.demande({action:'ailleurs',hash:await empreinte(LG.code)});LG.ailleurs=!!(r&&r.ailleurs)}catch(e){} /* clubs passés sur un autre appareil */
    LG.etat='pret';
  }catch(e){LG.etat='erreur';LG.erreur='Impossible de joindre le serveur de la ligue. Vérifiez votre connexion, puis réessayez.'}
  redessiner();
}
const enClub=()=>!!(S&&S.enLigue);
/* 28/12 (rapidité) : qui a déjà joué en ligue sur cet appareil est connecté pendant l'écran titre, et sa ligue (s'il n'en a qu'une) est chargée d'avance.
   L'avance ne sert qu'une fois, à l'entrée, et seulement si elle a moins de 20 s ; sinon on redemande. Un échec ne se montre pas : on réessaiera à l'entrée. */
let avance=null;
async function prendreAvance(id){const a=avance;avance=null;if(!a||a.id!==id||Date.now()-a.t>20000)return null;try{const d=await a.p;if(!d||Date.now()-a.t>20000)return null;if(API.passage)API.passage(id);return d}catch(e){return null}}
async function preparerLigue(){let code=null;try{code=localStorage.getItem(CLE_CODE)}catch(e){}
  if(!code||LG.etat!=='debut'||S||typeof SUPABASE_URL==='undefined'&&!window.__API_LIGUE)return;
  await connecter();if(LG.etat==='erreur'){if(ecran!=='multi'){LG.etat='debut';LG.erreur=null}return}
  if(!LG.id&&LG.ligues&&LG.ligues.length===1){const id=LG.ligues[0].L.id,p=API.charger(id,LG.uid,true);p.catch(()=>0);avance={id,p,t:Date.now()}}}
setTimeout(preparerLigue,300);
function redessiner(){if((!S&&ecran==='multi')||enClub())rendre()}
/* 29/12 (Juju : « ça désélectionne quand on sélectionne ») : LG.ecrit compte les écritures (réglages, gestes, mises), au départ et à l'arrivée.
   Une copie demandée AVANT une écriture est périmée : la montrer déferait à l'écran ce qu'on vient de choisir. On la jette et on en redemande une. */
LG.ecrit=0;let demande=0,montree=0;const ecriture=()=>{LG.ecrit++};
async function chargerFrais(silencieux){const id=LG.id;
  for(let i=0;i<4;i++){const e0=LG.ecrit,n=++demande,d=(i?null:await prendreAvance(id))||await API.charger(id,LG.uid,false,LG);
    if(LG.id!==id||n<montree)return null; /* parti ailleurs, ou une copie plus récente est déjà à l'écran */
    const occ=enFile()&&!LG.libre; /* LG.libre : le serveur a répondu au geste, sa suite (ouvrir la ligue…) peut lire */
    if(e0===LG.ecrit&&!LG.enVol&&!occ){montree=n;return d}
    if(silencieux||occ)return null; /* l'écriture en cours rafraîchira elle-même */
    for(let k=0;k<50&&LG.enVol;k++)await new Promise(ok=>setTimeout(ok,100))}
  return null}
async function recharger(silencieux){
  if(!LG.id)return;
  try{const d=await chargerFrais(silencieux);if(!d){if(!silencieux)redessiner();return}const sig=JSON.stringify([d.L.phase,d.L.etape,d.L.echeance,d.L.version,d.clubs,d.mises,d.vue&&d.vue.club&&[d.vue.club.or,d.vue.club.joueurs.length],d.L.etat&&d.L.etat.draft&&d.L.etat.draft.vivier.length,d.vue&&d.vue.club&&d.vue.club.gest&&[d.vue.club.gest.evt&&d.vue.club.gest.evt.titre,d.vue.club.gest.sponsor,d.vue.club.staff,d.vue.club.stade],d.vue&&d.vue.marche&&d.vue.marche.length,d.gaz&&d.gaz.commune&&[d.gaz.commune.saison,d.gaz.commune.jour],d.vue&&d.vue.club&&d.vue.club.joueurs.map(p=>[p.id,p.nom,p.blesse,p.forme])]);
    const change=sig!==LG.signature;const attente=LG.envoi&&enClub()?contenuDepuisSolo():null;Object.assign(LG,d);LG.signature=sig;if(LG.enVol)LG.ordres=LG.enVol; /* des ordres en cours d'envoi priment sur la copie du serveur */
    if(attente)LG.ordres=attente; /* 21/12 : et ceux pas encore partis (350 ms après le dernier geste) aussi : avant, un rafraîchissement tombé juste après un choix (consigne, plan, compo, entraînement) le défaisait à l'écran, puis l'envoyait défait au serveur */
    if(S&&S.enLigue){if(!silencieux||(change&&!LG.envoi&&!LG.enVol))reconstruire()}
    if(!silencieux||(change&&!saisieEnCours()))redessiner();
    annonceFoire();
  }catch(e){if(!silencieux){informer('Oups',String(e.message||e));redessiner()}}
}
/* 21/12 (Juju) : la grande foire de la relève n'a pas de gazette à l'ouverture de la saison : une petite fenêtre l'explique, UNE fois, au club qui a des offres */
function annonceFoire(){try{const moi=LG.vue&&LG.vue.club,E=LG.L&&LG.L.etat;if(!moi||!E||confirmation||message)return;
  const F=((moi.gest&&moi.gest.marcheP)||[]).filter(p=>p.foire);if(!F.length)return;
  const cle='wb-foire-vu-'+LG.id+'-'+moi.id+'-'+(E.saison||1);if(localStorage.getItem(cle))return;localStorage.setItem(cle,'1');
  demander('La grande foire de la relève !','Les forains ont planté leurs tréteaux devant votre stade. Une fois, et une seule, les clubs distancés la saison dernière reçoivent des joueurs confirmés, aux postes où ils en ont besoin, à prix d\'ami et notes garanties. <b>Vous avez '+pl(F.length,'offre')+'</b> chez le chineur (Recruter), ouvertes jusqu\'à la 3e journée. Après, les tentes se replient.','Voir mes offres',()=>{LG.mercOng='prive';entrerClub('marche')},'Plus tard');
  redessiner()}catch(e){}}
window.annonceFoire=annonceFoire; /* pour les tests */
const saisieEnCours=()=>{const a=document.activeElement;return!!(a&&(a.tagName==='INPUT'||a.tagName==='SELECT'))};
/* 17/12 : pas de rafraîchissement pendant qu'on manipule l'écran (menus déroulants qui se refermaient, ordre du banc écrasé) */
const toucheRecente=()=>Date.now()-(LG.touche||0)<15000;['pointerdown','keydown','input','change','focusin'].forEach(t=>document.addEventListener(t,()=>{LG.touche=Date.now()},true));
setInterval(()=>{if(((!S&&ecran==='multi'&&LG.ecran==='ligue')||enClub())&&LG.id&&!document.hidden&&!LG.occupe&&!saisieEnCours()&&!toucheRecente()&&!LG.envoi&&!LG.enVol&&!enFile())recharger(true)},20000);

/* 29/12 : LA FILE. Avant, un geste fait pendant que le serveur répondait au précédent était JETÉ sans rien dire (le vœu touché se désélectionnait).
   Désormais les gestes attendent leur tour ; le même geste exactement, touché deux fois pendant l'attente, ne part qu'une fois. */
const FILE=[];let fileTourne=false;const enFile=()=>fileTourne||FILE.length>0;
function mettreEnFile(cle,fn){if(cle&&FILE.some(x=>x.cle===cle))return false;const x={cle,fn};FILE.push(x);derouler();return true}
async function derouler(){if(fileTourne)return;fileTourne=true;const t=setTimeout(()=>temoin(true),500);
  try{while(FILE.length){const x=FILE[0];LG.occupe=true;let dette=null;ecriture();try{dette=await x.fn(()=>FILE.length>1)}catch(e){console.error(e)}ecriture();LG.occupe=false;FILE.shift();if(dette)LG.dette=true;if(FILE.length)redessiner()}}
  finally{fileTourne=false;LG.occupe=false;clearTimeout(t);temoin(false)}
  if(LG.dette){LG.dette=false;if(LG.id)await recharger(false);else redessiner()}}
/* un petit témoin en bas de l'écran quand le serveur met plus d'une demi-seconde : on sait que le toucher est pris en compte */
function temoin(oui){let e=document.getElementById('lg-temoin');if(!oui){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='lg-temoin';e.setAttribute('role','status');e.textContent='Enregistrement…';document.body.appendChild(e)}}
/* une demande au serveur, avec message d'erreur et rafraîchissement */
function faire(q,apres){
  return mettreEnFile('f'+JSON.stringify(q),async()=>{redessiner();
    let r;try{r=await API.demande(q)}catch(e){r={erreur:'Le serveur ne répond pas.'}}
    LG.occupe=false;
    if(!r||r.erreur){informer('Impossible',(r&&r.erreur)||'Erreur inconnue.');redessiner();return false}
    if(apres){ecriture();LG.libre=true;try{await apres(r)}finally{LG.libre=false}}
    return true});
}

/* ---------- Petits outils d'affichage ---------- */
const moiClub=()=>LG.clubs.find(c=>c.user_id===LG.uid)||null;
const estChef=()=>!!(LG.L&&LG.L.commissaire===LG.uid);
const estAdjoint=()=>estChef()||!!(moiClub()&&moiClub().adjoint);
const DTF={},dtf=(k,o)=>DTF[k]||(DTF[k]=new Intl.DateTimeFormat('fr-FR',o)); /* 02/01/2027 (fluidité) : un seul outil de date, gardé : en fabriquer un à chaque affichage coûtait plus que l'écran */
function quand(isoT){
  if(!isoT)return'';const t=new Date(isoT),d=t-Date.now();
  if(isNaN(t))return'';const j=dtf('jlong',{weekday:'long',day:'numeric',month:'long'}).format(t)+' à '+dtf('hm',{hour:'2-digit',minute:'2-digit'}).format(t);
  if(d<=0)return j+' (d\'une minute à l\'autre)';
  const m=Math.round(d/60000),h=Math.floor(m/60),jj=Math.floor(h/24);
  return j+' (dans '+(jj?jj+' j '+(h%24)+' h':h?h+' h '+String(m%60).padStart(2,'0'):m+' min')+')';
}
const retour=(t,vers)=>'<div class="barre-retour"><button class="discret" data-l="aller" data-v="'+vers+'">‹ '+(vers==='accueil'?'Mes ligues':'Retour')+'</button><h2>'+esc(t)+'</h2></div>';
const champ=(id,lab,val,max,ph)=>'<label for="lg-'+id+'">'+lab+'</label><input type="text" id="lg-'+id+'" data-champ="'+id+'" maxlength="'+max+'" placeholder="'+esc(ph||'')+'" value="'+esc(val||'')+'" autocomplete="off">';
const PHASES={inscriptions:'Inscriptions ouvertes',draft:'Draft en cours',saison:'Saison en cours',inter:'Mercato de fin de saison',pause:'En pause',terminee:'Terminée'};
function choixClub(){
  const f=LG.form;
  return champ('pseudo','Votre pseudo',f.pseudo,20,'Juju')+champ('club','Nom de votre club',f.club,28,'Les Gros Bras de Varoque')
    +'<span class="lab">Couleur du club</span><div class="lg-couleurs">'+COULEURS.map(c=>'<button data-l="couleur" data-v="'+c+'" aria-pressed="'+(f.couleur===c)+'" style="--c:'+c+'" aria-label="Couleur '+c+'"></button>').join('')+'</div>'
    +'<span class="lab">Peuple de votre centre de formation</span><div class="peuples">'+RACE_IDS.map(k=>'<button data-l="peuple" data-v="'+k+'" aria-pressed="'+(f.peuple===k)+'"><img alt="" src="'+img(k,0)+'"><span><b>'+RACES[k].pl+'</b><small>'+RACES[k].atout+'</small></span></button>').join('')+'</div>'
    +'<p class="note">Tous les joueurs se recrutent aux enchères, parmi tous les peuples. Votre peuple ne sert qu\'aux jeunes que votre centre de formation vous envoie quand l\'effectif est trop court.</p>';
}

/* ---------- Sauvegardes (créateur) : 10 dernières étapes, une copie par jour pendant 30 jours, et un fichier à garder chez soi ---------- */
function nomSauvegarde(c){const Q={journee:'match joué',mercato:'mercato clos',reprise:'nouvelle saison','draft-1':'draft, 1er tour','draft-2':'draft, 2e tour'};
  let m=c.match(/^s(\d+)-j(\d+)-(.*)$/);if(m)return'Saison '+m[1]+', journée '+(+m[2]+1)+' · '+(Q[m[3]]||m[3]);
  m=c.match(/^jour-(\d{4})-(\d\d)-(\d\d)$/);if(m)return'Copie du jour · '+m[3]+'/'+m[2]+'/'+m[1];
  if(c.startsWith('avant-retour-'))return'Juste avant un retour en arrière';return c}
function vueSauvegardes(){const S2=LG.sauv;
  const ligne=x=>'<div class="ligne-boutons"><span>'+esc(nomSauvegarde(x.cle))+' <small>('+new Date(x.cree).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+')</small></span><button class="discret danger" data-l="restaurer" data-v="'+esc(x.cle)+'">Revenir ici</button></div>';
  let h='<details class="panneau"'+(S2||LG.fichierPret?' open':'')+'><summary><b>Sauvegardes de la ligue</b> <small>automatiques + fichier</small></summary>'
    +'<p class="note">Le serveur garde une copie de toute la ligue <b>après chaque étape jouée</b> (les 10 dernières) et <b>une copie par jour</b> (30 jours). En cas de pépin, vous pouvez revenir en arrière : tout ce qui s\'est passé depuis est perdu pour tout le monde (l\'état d\'avant est gardé, au cas où).</p>';
  if(!S2)h+='<button class="discret" data-l="voirSauv">Voir les sauvegardes</button>';
  else if(!S2.length)h+='<p class="note">Aucune sauvegarde pour l\'instant. S\'il y a déjà eu une étape jouée, la table « sauvegardes » manque dans Supabase : voir MULTIJOUEUR.md.</p>';
  else{const et=S2.filter(x=>!x.cle.startsWith('jour-')),jo=S2.filter(x=>x.cle.startsWith('jour-'));
    h+='<span class="lab">Dernières étapes</span>'+(et.length?et.map(ligne).join(''):'<p class="note">Aucune.</p>');
    if(jo.length)h+='<span class="lab">Une copie par jour</span>'+jo.map(ligne).join('')}
  h+='<span class="lab">Une copie chez vous</span><p class="note">Téléchargez la ligue dans un fichier (sur votre téléphone ou votre ordinateur) : même si le serveur avait un problème, la ligue serait sauve. Une fois par semaine, c\'est bien.</p>'
    +(LG.fichierPret?'<div class="ligne-boutons"><button class="or" data-l="enregistrerFichier">Enregistrer le fichier</button></div><p class="note">Le fichier est prêt : touchez « Enregistrer le fichier », puis choisissez où le garder (Fichiers, Drive, e-mail…).</p>':'')+'<div class="ligne-boutons"><button class="discret" data-l="exporter"'+(LG.occupe?' disabled':'')+'>Télécharger la ligue</button>'
    +'<label class="discret bouton-fichier">Restaurer depuis un fichier<input type="file" accept=".json,application/json" data-fichier="ligue" hidden></label></div></details>';
  return h}
function telechargerFichier(nom,texte){const blob=new Blob([texte],{type:'application/json'});
  try{const f=new File([blob],nom,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){navigator.share({files:[f],title:nom}).catch(e=>{if(!e||e.name!=='AbortError')telechargerLien(nom,blob)});return}}catch(e){}
  telechargerLien(nom,blob)}
function telechargerLien(nom,blob){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}

/* ---------- Deux rappels pour ne jamais perdre son club ----------
   1. Le code secret : c'est la seule clé du club (ni e-mail ni mot de passe). On demande de le noter une fois.
   2. L'installation : ouvert dans le navigateur de WhatsApp ou de Facebook, le jeu oublie tout en fermant la page ;
      sur iPhone, Safari efface les données d'un site qu'on n'a pas ouvert depuis 7 jours, sauf s'il est installé sur l'écran d'accueil. */
const lsOk=k=>{try{return localStorage.getItem(k)==='1'}catch(e){return true}};
function contexteAppareil(){const ua=navigator.userAgent||'';
  const installe=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  const integre=/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|Line\//i.test(ua)||/; wv\)/.test(ua);
  return{installe,ios,integre,android:/Android/i.test(ua)}}
function rappelsSurete(code){let h='';const c=contexteAppareil();
  if(c.integre)h+='<div class="panneau lg-bandeau lg-alerte"><b>Ouvrez le jeu dans votre vrai navigateur.</b> Ici (WhatsApp, Facebook…), il risque d\'oublier votre club en fermant la page. Touchez les trois points ou l\'icône de partage en haut, puis « Ouvrir dans '+(c.ios?'Safari':'Chrome')+' ».</div>';
  if(!h&&code!==false&&LG.code&&!lsOk('wb-code-note'))return '<div class="panneau lg-bandeau"><b>Notez votre code secret.</b> C\'est la seule clé de votre club : sans lui, impossible de le retrouver sur un autre téléphone (ou si celui-ci perd ses données). Faites une capture d\'écran, ou envoyez-le-vous par message.'
    +'<p class="lg-code" style="margin:8px 0">'+esc(LG.code)+'</p><div class="ligne-boutons"><button class="discret" data-l="copier" data-v="'+esc(LG.code)+'">Copier</button><button class="discret or" data-l="rappelVu" data-v="wb-code-note">Je l\'ai noté</button></div></div>';
  if(!h&&!c.installe&&!lsOk('wb-install-vu'))h+='<div class="panneau lg-bandeau"><b>Installez le jeu sur votre téléphone</b> : il s\'ouvre comme une appli et '+(c.ios?'Safari n\'effacera plus votre club au bout de 7 jours sans visite':'garde votre club bien au chaud')+'.<br>'
    +(c.ios?'Dans Safari : bouton <b>Partager</b> (le carré avec une flèche), puis <b>Sur l\'écran d\'accueil</b>.':c.android?'Dans Chrome : menu <b>⋮</b> en haut à droite, puis <b>Installer l\'application</b> (ou « Ajouter à l\'écran d\'accueil »).':'Dans la barre d\'adresse, l\'icône d\'installation à droite, ou le menu du navigateur.')
    +'<div class="ligne-boutons" style="margin-top:8px"><button class="discret" data-l="rappelVu" data-v="wb-install-vu">C\'est fait</button></div></div>';
  if(!h&&LG.push&&LG.push.etat===null)lirePush();
  if(!h&&LG.ecran!=='accueil'&&LG.push&&LG.push.etat==='off'&&!lsOk('wb-push-vu'))h+='<div class="panneau lg-bandeau"><b>Être prévenu sur ce téléphone ?</b> Une notification une heure avant chaque match, deux heures avant la fin du mercato, et quand la gazette sort (vous choisirez lesquelles).'
    +'<div class="ligne-boutons" style="margin-top:8px"><button class="discret or" data-l="pushOn">Activer</button><button class="discret" data-l="rappelVu" data-v="wb-push-vu">Plus tard</button></div></div>';
  return h}

/* ---------- Notifications sur ce téléphone (web push) ----------
   L'abonnement est propre à chaque téléphone ; il vaut pour toutes les ligues du joueur. Les types choisis sont gardés ici et envoyés au serveur. */
const TYPES_PUSH=[['match','Le match commence dans 1 heure'],['mercato','Le mercato (ou la draft) ferme dans 2 heures, et vos signatures'],['gazette','La gazette est sortie, avec votre résultat'],['happening','Un happening attend votre réponse'],['barnabus','Barnabus a tenu votre club pendant votre absence'],['social','On vous défie, on vous chambre, on parle de vous au courrier ou en tribune']];
LG.push={etat:null,types:(()=>{let t={};try{t=JSON.parse(localStorage.getItem('wb-push-types')||'{}')||{}}catch(e){}return t})()};
const swPret=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,ko)=>setTimeout(()=>ko(new Error('sw')),4000))]);
function versOctets(b){const s=b.replace(/-/g,'+').replace(/_/g,'/'),p=s+'==='.slice((s.length+3)%4),bin=atob(p),o=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)o[i]=bin.charCodeAt(i);return o}
async function lirePush(){if(LG.push.lecture)return;LG.push.lecture=true;const c=contexteAppareil();let e;
  try{if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))e=c.ios&&!c.installe?'ios':'non';
    else if(Notification.permission==='denied')e='refuse';
    else{const reg=await swPret(),s=await reg.pushManager.getSubscription();e=s?'on':'off'}}catch(x){e=c.ios&&!c.installe?'ios':'non'}
  LG.push.lecture=false;if(LG.push.etat!==e){LG.push.etat=e;redessiner()}}
async function activerPush(){
  if(LG.occupe)return;LG.occupe=true;redessiner();let err=null;
  try{const perm=await Notification.requestPermission();
    if(perm!=='granted'){LG.push.etat=perm==='denied'?'refuse':'off';err=perm==='denied'?null:'Il faut répondre « Autoriser » quand le téléphone le demande.'}
    else{const k=await API.demande({action:'push-cle'});if(!k||k.erreur)throw new Error(k&&k.erreur||'Le serveur ne répond pas.');
      const reg=await swPret();let s=await reg.pushManager.getSubscription();
      const opts={userVisibleOnly:true,applicationServerKey:versOctets(k.cle)};
      try{if(!s)s=await reg.pushManager.subscribe(opts)}catch(x){const v=await reg.pushManager.getSubscription();if(v)await v.unsubscribe();s=await reg.pushManager.subscribe(opts)}
      const r=await API.demande({action:'push-abonner',abo:s.toJSON(),types:LG.push.types});if(!r||r.erreur)throw new Error(r&&r.erreur||'Le serveur ne répond pas.');
      LG.push.etat='on';try{localStorage.setItem('wb-push-vu','1')}catch(x){}
      API.demande({action:'push-essai',endpoint:s.endpoint}).catch(()=>{})}}
  catch(x){err=String(x&&x.message||x)}
  LG.occupe=false;if(err)informer('Notifications',err);redessiner()}
async function desactiverPush(){if(LG.occupe)return;LG.occupe=true;redessiner();
  try{const reg=await swPret(),s=await reg.pushManager.getSubscription();if(s){await API.demande({action:'push-desabonner',endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}LG.push.etat='off'}
  catch(x){informer('Notifications','Impossible de les couper maintenant. Réessayez.')}
  LG.occupe=false;redessiner()}
async function typePush(k){LG.push.types[k]=LG.push.types[k]===false;try{localStorage.setItem('wb-push-types',JSON.stringify(LG.push.types))}catch(e){}redessiner();
  try{const reg=await swPret(),s=await reg.pushManager.getSubscription();if(s)await API.demande({action:'push-abonner',abo:s.toJSON(),types:LG.push.types})}catch(e){}}
async function essaiPush(){try{const reg=await swPret(),s=await reg.pushManager.getSubscription();faire({action:'push-essai',endpoint:s&&s.endpoint},()=>informer('Message envoyé','Il devrait arriver sur ce téléphone dans quelques secondes.'))}catch(e){informer('Notifications','Ce téléphone n\'est pas abonné.')}}
function blocNotifs(){const P=LG.push,c=contexteAppareil();if(P.etat===null)lirePush();
  let h='<div class="panneau lg-notifs"><b>Notifications sur ce téléphone</b>';
  if(P.etat===null)h+='<p class="note">Vérification…</p>';
  else if(P.etat==='non')h+='<p class="note">Ce navigateur ne sait pas recevoir de notifications. '+(c.integre?'Ouvrez le jeu dans votre vrai navigateur.':'Essayez avec Chrome (Android) ou Safari (iPhone).')+'</p>';
  else if(P.etat==='ios')h+='<p class="note">Sur iPhone, les notifications ne marchent qu\'avec le jeu <b>installé sur l\'écran d\'accueil</b> : dans Safari, bouton <b>Partager</b>, puis <b>Sur l\'écran d\'accueil</b>. Ouvrez ensuite le jeu depuis sa nouvelle icône et revenez ici. (iOS 16.4 ou plus récent.)</p>';
  else if(P.etat==='refuse')h+='<p class="note">Les notifications ont été refusées pour le jeu. Pour changer d\'avis : '+(c.ios?'Réglages de l\'iPhone › Notifications › Wood Bowl › Autoriser.':'appui long sur l\'icône du jeu › Infos sur l\'appli › Notifications (ou, dans Chrome : cadenas à gauche de l\'adresse › Autorisations).')+' Revenez ensuite ici.</p>';
  else if(P.etat==='off')h+='<p class="note">Soyez prévenu même appli fermée : une heure avant chaque match, deux heures avant la fin du mercato, et quand la gazette sort.</p><button class="discret or" data-l="pushOn"'+(LG.occupe?' disabled':'')+'>Activer les notifications</button>';
  else h+='<p class="note">Activées. Choisissez ce qui vous intéresse :</p><div class="lg-types-push">'+TYPES_PUSH.map(([k,l])=>'<button class="lg-type-push" data-l="pushType" data-v="'+k+'" aria-pressed="'+(P.types[k]!==false)+'"><span class="coche">'+(P.types[k]!==false?'✓':'')+'</span>'+l+'</button>').join('')+'</div>'
    +'<div class="ligne-boutons"><button class="discret" data-l="pushEssai">M\'envoyer un essai</button><button class="discret" data-l="pushOff"'+(LG.occupe?' disabled':'')+'>Désactiver</button></div>';
  return h+'</div>'}

/* ---------- Écrans hors ligue ---------- */
/* ---------- LABO : le vestiaire (copies de ses clubs, pour venir avec dans une autre ligue) ---------- */
function chargerVest(){if(LG.vestLecture)return;LG.vestLecture=true;
  Promise.resolve(API.demande({action:'vestiaire'})).then(r=>{LG.vest=(r&&r.liste)||[];LG.vestLecture=false;redessiner()},()=>{LG.vest=[];LG.vestLecture=false;redessiner()})}
const PEUPLE_NOM=k=>RACES[k]?RACES[k].pl:'';
function carteVest(v,bouton){const r=v.resume||{},o=r.origine||{};
  return'<div class="panneau lg-membre lg-vest" style="--c:'+esc(r.couleur||'#7a6650')+'"><div><b>'+esc(v.nom||r.nom||'Club')+'</b>'
    +'<span>'+pl(r.n||0,'joueur','joueurs')+(r.peuple?' · centre de formation '+esc(PEUPLE_NOM(r.peuple).toLowerCase()):'')+'</span>'
    +'<small>Rangé depuis « '+esc(o.ligue||'?')+' », saison '+(o.saison||1)+(v.maj?' · '+dateCourte(new Date(v.maj).getTime()):'')+(r.leg&&r.leg.length?' · légende'+(r.leg.length>1?'s':'')+' : '+esc(r.leg.join(', ')):'')+'</small>'
    +((r.meilleurs||[]).length?'<div class="lg-vest-tetes">'+r.meilleurs.map(p=>'<img alt="'+esc(p.nom)+'" title="'+esc(p.nom+' ('+String(p.poste||'').toLowerCase()+')')+'" src="'+img(p.race,p.tete)+'">').join('')+'</div>':'')
    +'</div>'+(bouton||'')+'</div>'}
function blocVestiaire(){if(LG.vest===undefined)chargerVest();const V=LG.vest||[];
  let h='<h3 class="soustitre">Mon vestiaire</h3><div class="panneau"><p class="note" style="margin-top:0">Une copie de vos clubs, pour venir avec dans une autre ligue (joueurs, staff, stade, couleurs, album). Le club d\'origine continue sa vie dans sa ligue. Pour ranger un club : dans sa ligue, onglet « Membres », sur votre club. Votre vestiaire suit votre code secret.</p>';
  if(LG.vest===undefined)return h+'<p class="note">Ouverture du vestiaire…</p></div>';
  if(!V.length)return h+'<p class="note" style="margin-bottom:0">Votre vestiaire est vide pour l\'instant.</p></div>';
  return h+'</div><div class="lg-liste">'+V.map(v=>carteVest(v,'<div class="lg-actions"><button class="discret danger" data-l="vestOter" data-v="'+esc(v.id)+'">Retirer</button></div>')).join('')+'</div>'}
function vueAccueilLigue(){
  let h='<section class="ecran-menu">'+retourTitre('Ligue entre amis');
  if(LG.etat==='debut'||LG.etat==='connexion')return h+'<div class="panneau"><p style="margin:0">Connexion au serveur de la ligue…</p></div></section>';
  if(LG.etat==='erreur')return h+'<div class="panneau"><p style="margin:0 0 10px">'+esc(LG.erreur)+'</p><button class="discret or" data-l="reessayer">Réessayer</button></div></section>';
  const L=LG.ligues||[];h+=rappelsSurete(L.length>0);
  if(L.length){h+='<h3 class="soustitre">Vos ligues</h3>'+L.map(x=>'<button class="menu-btn lg-ligue" data-l="ouvrir" data-v="'+x.L.id+'" style="--c:'+esc(x.club.couleur||'#7a6650')+'"><b>'+esc(x.L.nom)+'</b><small>'+esc(x.club.nom_club)+' · '+(PHASES[x.L.phase]||'')+(x.L.echeance?' · prochaine étape '+quand(x.L.echeance):'')+'</small></button>').join('')}
  else if(LG.ailleurs)h+='<div class="panneau lg-bandeau"><b>Vos clubs sont sur un autre appareil.</b><p class="note">Vous avez joué ailleurs avec votre code secret. Un appui suffit pour les ramener ici (ils quitteront alors l\'autre appareil, qui pourra les reprendre de la même façon).</p><button class="gros" data-l="ramener">Ramener mes clubs ici</button></div>';
  else h+='<div class="panneau"><p style="margin:0">Vous n\'êtes dans aucune ligue pour l\'instant. Créez-en une et invitez vos amis, ou rejoignez celle d\'un ami avec son code.</p></div>';
  if(L.length)h+=blocNotifs();
  h+=blocVestiaire();
  h+='<button class="gros" data-l="aller" data-v="rejoindre">Rejoindre une ligue avec un code</button>'
    +'<button class="menu-btn" data-l="aller" data-v="creer" style="margin-top:12px"><b>Créer une ligue</b><small>Vous en serez le commissaire : vous invitez, vous réglez le rythme, vous lancez les matchs</small></button>'
    +'<div class="panneau lg-compte"><b>Votre code secret</b><p class="note">Il n\'y a ni e-mail ni mot de passe. Ce code de quatre mots est la clé de vos clubs : notez-le, il permet de les retrouver sur un autre téléphone ou un ordinateur. Ne le donnez à personne.</p>'
    +(LG.code?(LG.montrerCode?'<p class="lg-code">'+esc(LG.code)+'</p><button class="discret" data-l="copier" data-v="'+esc(LG.code)+'">Copier</button> <button class="discret" data-l="montrer">Cacher</button>':'<button class="discret or" data-l="montrer">Afficher mon code secret</button>'):'<p class="note alerte">Le code n\'a pas pu être créé. Revenez sur cet écran dans un instant.</p>')
    +'<hr><b>Déjà un club sur un autre appareil ?</b>'+champ('codeSecret','Entrez votre code secret de quatre mots',LG.form.codeSecret,80,'gourdin-orque-biere-lune')
    +'<button class="discret" data-l="retrouver" style="margin-top:8px">Retrouver mes clubs</button></div>';
  return h+'</section>';
}
function vueCreer(){
  return'<section class="ecran-menu accueil">'+retour('Créer une ligue','accueil')+champ('nomLigue','Nom de la ligue',LG.form.nomLigue,40,'La Ligue des Copains')+choixClub()
    +(('<label class="lg-case"><input type="checkbox" data-l="formDec"'+(LG.form.decouverte?' checked':'')+'> Découverte progressive pour les nouveaux joueurs <small>(une nouveauté par journée pendant la première saison)</small></label>'))
    +'<button class="gros" data-l="creer"'+(LG.occupe?' disabled':'')+'>Créer la ligue</button>'
    +'<p class="note">Vous recevrez un code d\'invitation à donner à vos amis (6 à 10 clubs ; l\'ordinateur complète les places vides). Rythme de départ : draft de 48 h, puis matchs les lundi, mercredi et vendredi à 21 h. Tout se règle ensuite.</p></section>';
}
function vueRejoindre(){
  return'<section class="ecran-menu accueil">'+retour('Rejoindre une ligue','accueil')+(LG.invite?'<div class="panneau lg-bandeau"><b>Un ami vous invite dans sa ligue.</b> Donnez un nom à votre club, choisissez votre peuple, et c\'est parti.</div>':'')+(LG.invite&&LG.form.code===LG.invite?'':champ('code','Code donné par votre ami',LG.form.code,12,'ABCDEF'))+choixClub()
    +'<button class="gros" data-l="rejoindre"'+(LG.occupe?' disabled':'')+'>Rejoindre</button></section>';
}

/* ---------- Dans une ligue ---------- */
function vueLigueOuverte(){
  const L=LG.L;if(!L)return'<section class="ecran-menu">'+retour('Ligue','accueil')+'<div class="panneau"><p style="margin:0">Chargement…</p></div></section>';
  const enJeu=!!(L.etat&&!L.etat.draft&&L.phase!=='inscriptions');
  /* 29/12 (Juju) : ouvrir la ligue montre TOUJOURS cette page (Mon club, Les matchs, Membres, Commissaire, Guide). Avant, la première ouverture
     sautait dans le club et les suivantes montraient cette page. */
  /* une fois la saison lancée, le classement et le marché se trouvent dans « Mon club » (onglets du bas, comme en solo) */
  const onglets=enJeu&&moiClub()?[['club','Mon club']]:[['ligue',L.phase==='inscriptions'?'Salle d\'attente':!enJeu?'Draft':'Ligue']];
  if(enJeu)onglets.push(['matchs','Les matchs']);onglets.push(['membres','Membres']);if(estAdjoint())onglets.push(['commissaire','Commissaire']);onglets.push(['guide','Guide']);
  if(!onglets.some(o=>o[0]===LG.onglet))LG.onglet=onglets.some(o=>o[0]==='matchs')&&!onglets.some(o=>o[0]==='ligue')?'matchs':'ligue';
  let h='<section class="ecran-menu lg">'+retour(L.nom,'accueil')
    +'<div class="sous" role="tablist">'+onglets.map(([k,l])=>'<button role="tab" data-l="onglet" data-v="'+k+'" aria-selected="'+(LG.onglet===k)+'">'+l+'</button>').join('')+'</div>';
  if(L.phase==='pause')h+='<div class="panneau lg-bandeau"><b>Ligue en pause.</b> Le commissaire reprendra quand tout le monde sera prêt.</div>';
  if(LG.onglet==='ligue'||(LG.onglet==='matchs'&&!onglets.some(o=>o[0]==='ligue')))h+=blocAvis().replace(/<div class="avis info"><span>La ligue est en pause[^]*?<\/div>/,'');
  h+=rappelsSurete();
  if(LG.onglet!=='guide'&&!guideLu())h+='<div class="panneau lg-bandeau lg-guide-pub"><b>Première ligue ?</b> Le guide explique tout en deux minutes.<button class="discret or" data-l="onglet" data-v="guide">Lire le guide</button><button class="discret" data-l="guideLu">Déjà lu</button></div>';
  if(LG.onglet==='guide'){h+=vueGuideLigue();marquerGuide()}
  else if(LG.onglet==='matchs')h+=(onglets.some(o=>o[0]==='ligue')?'':etatSaison())+vueMatchs();
  else if(LG.onglet==='membres')h+=vueMembres();
  else if(LG.onglet==='commissaire'&&estAdjoint())h+=vueCommissaire();
  else if(L.phase==='inscriptions')h+=vueAttente();
  else if(L.etat&&L.etat.draft)h+=vueDraft();
  else if(LG.onglet==='mercato')h+=vueMercato();
  else h+=vueSaison();
  return h+'</section>';
}
function vueAttente(){
  const L=LG.L,n=LG.clubs.length;
  return'<div class="panneau lg-invite"><span class="t">Code d\'invitation</span><p class="lg-code grand">'+esc(L.code)+'</p><button class="gros" data-l="inviter" data-v="'+esc(L.code)+'">Inviter un ami</button><button class="discret" data-l="copier" data-v="'+esc(L.code)+'">Copier le code</button>'
    +'<p class="note">Le lien d\'invitation ouvre directement la création du club. Avec le code seul, dans Wood Bowl : écran titre, « Multijoueur », puis « Rejoindre une ligue avec un code ».</p></div>'
    +'<div class="panneau"><b>'+pl(n,'club inscrit','clubs inscrits')+'</b><p class="note">'+(n<6?'À moins de 6, l\'ordinateur complète jusqu\'à 6 clubs.':n%2?'Nombre impair : l\'ordinateur prendra une place pour que tout le monde joue à chaque journée.':'Le compte est bon : aucun club de l\'ordinateur.')+' Maximum : 10 clubs.</p>'
    +'<p class="note">'+(estAdjoint()?'Quand tout le monde est là, lancez '+((L.reglages||{}).depart==='vestiaire'?'la ligue':'la draft')+' depuis l\'onglet « Commissaire ».':'Le commissaire lancera '+((L.reglages||{}).depart==='vestiaire'?'la ligue':'la draft')+' quand tout le monde sera inscrit.')+'</p></div>'
    +blocChoixVest()
    +(estChef()?'':'<button class="discret danger" data-l="quitter" style="margin-top:12px">Quitter cette ligue</button>');
}
/* LABO : dans une ligue « chacun vient avec son club », chacun choisit sa copie (ou un nouveau club, par la draft) */
function blocChoixVest(){const L=LG.L,r=L.reglages||{},moi=moiClub();if(r.depart!=='vestiaire'||!moi)return'';
  if(LG.vest===undefined)chargerVest();const V=LG.vest||[],choix=moi.vestiaire||null;
  let h='<h3 class="soustitre">Votre club pour cette ligue</h3><div class="panneau"><p class="note" style="margin-top:0">Dans cette ligue, chacun peut venir avec un club de son vestiaire. Il arrive avec ses joueurs, son staff, son stade et son album, et <b>'+(r.caisseVestiaire!==undefined?r.caisseVestiaire:100)+' po</b> en caisse, comme tous les clubs venus du vestiaire. '
    +(r.vestLegendes===false?'Les légendes et les joueurs mythiques restent au vestiaire.':'Les légendes et les joueurs mythiques suivent leur club.')+' Sans club du vestiaire, vous construisez une équipe à la draft, avec '+(r.budget||250)+' po.</p></div>';
  if(LG.vest===undefined)return h+'<p class="note">Ouverture du vestiaire…</p>';
  h+='<div class="lg-liste">'+V.map(v=>carteVest(v,'<div class="lg-actions">'+(choix===v.id?'<span class="lg-choisi">✓ Vous venez avec ce club</span>':'<button class="discret or" data-l="choisirVest" data-v="'+esc(v.id)+'">Venir avec ce club</button>')+'</div>')).join('')
    +'<div class="panneau lg-membre"><div><b>Un nouveau club</b><span>Vous recrutez toute votre équipe à la draft.</span></div><div class="lg-actions">'+(!choix?'<span class="lg-choisi">✓ Votre choix</span>':'<button class="discret" data-l="choisirVest" data-v="">Choisir un nouveau club</button>')+'</div></div></div>';
  if(!V.length)h+='<p class="note">Votre vestiaire est vide : rangez d\'abord un club depuis une autre ligue (onglet « Membres », sur votre club).</p>';
  return h}
function vueMembres(){
  const L=LG.L,T=(L.etat&&L.etat.teams)||[];let h='<div class="lg-liste">';
  LG.clubs.forEach(c=>{
    const chef=c.user_id&&c.user_id===L.commissaire,moi=c.user_id===LG.uid,vide=!c.user_id;
    h+='<div class="panneau lg-membre" style="--c:'+esc(c.couleur)+'"><div><b>'+esc(c.nom_club)+'</b><span>'+(vide?'Club sans propriétaire (dirigé par l\'ordinateur)':esc(c.pseudo)+(moi?' (vous)':''))+'</span>'
      +'<small>'+(chef?'Commissaire':c.adjoint?'Adjoint du commissaire':vide?'':'Membre')+(c.dernier_passage&&!vide?' · vu '+dateCourte(new Date(c.dernier_passage).getTime()):'')+(L.phase==='inscriptions'&&(L.reglages||{}).depart==='vestiaire'?(c.vestiaire?' · vient avec son club du vestiaire':' · nouveau club (draft)'):'')+'</small></div>';
    if(moi&&L.phase!=='inscriptions'&&!(L.etat&&L.etat.draft))h+='<div class="lg-actions"><button class="discret or" data-l="ranger">Ranger une copie dans mon vestiaire</button></div>';
    if(estChef()&&!moi){h+='<div class="lg-actions">';
      if(!vide)h+='<button class="discret" data-l="adjoint" data-id="'+c.club_index+'" data-v="'+(c.adjoint?'0':'1')+'">'+(c.adjoint?'Retirer le rôle d\'adjoint':'Nommer adjoint')+'</button><button class="discret danger" data-l="exclure" data-id="'+c.club_index+'">Exclure</button>';
      else if(L.phase!=='inscriptions')h+='<button class="discret or" data-l="confier" data-id="'+c.club_index+'">Confier à un ami</button>';
      h+='</div>'}
    h+='</div>'});
  T.filter(t=>!t.humain&&!LG.clubs.some(c=>c.club_index===t.id)).forEach(t=>{h+='<div class="panneau lg-membre" style="--c:'+esc(t.couleur)+'"><div><b>'+esc(t.nom)+'</b><span>Club de l\'ordinateur</span></div>'
    +(estChef()?'<div class="lg-actions"><button class="discret or" data-l="confier" data-id="'+t.id+'">Confier à un ami</button></div>':'')+'</div>'});
  return h+'</div><p class="note">Un adjoint peut lancer la draft, clôturer une étape, mettre la ligue en pause et la reprendre. Un club exclu continue de jouer, dirigé par l\'ordinateur ; le commissaire peut le confier plus tard à un nouvel ami.</p>';
}
function vueCommissaire(){
  const L=LG.L;let h='';
  if(L.phase==='inscriptions'){
    const r=L.reglages||{};
    const vest=r.depart==='vestiaire',neufs=LG.clubs.filter(c=>c.user_id&&!c.vestiaire).length;
    h+='<div class="panneau"><b>Comment commence la ligue ?</b><label class="lg-mini large">Départ'+sel('reg:depart',[['draft','draft classique : tout le monde recrute aux enchères'],['vestiaire','chacun peut venir avec un club de son vestiaire']],vest?'vestiaire':'draft')+'</label>'
      +(vest?'<label class="lg-mini large">Caisse des clubs venus du vestiaire'+sel('reg:caisseVestiaire',[[0,'0 po'],[50,'50 po'],[100,'100 po'],[150,'150 po'],[200,'200 po']],r.caisseVestiaire!==undefined?r.caisseVestiaire:100)+'</label>'
        +'<label class="lg-mini large">Légendes et joueurs mythiques'+sel('reg:vestLegendes',[[1,'ils suivent leur club'],[0,'ils restent au vestiaire']],r.vestLegendes===false?0:1)+'</label>'
        +'<p class="note">Les clubs venus du vestiaire gardent joueurs, staff, stade et album ; leur caisse est la même pour tous. Les nouveaux clubs font la draft entre eux, avec '+(r.budget||250)+' po. Une légende ne peut jouer que dans un seul club.</p>':'')+'</div>';
    const sansDraft=vest&&!neufs;
    h+='<div class="panneau"><b>'+(sansDraft?'Lancer la saison':'Lancer la draft')+'</b><p class="note">'+(sansDraft?'Tout le monde vient avec son club : pas de draft, la saison commence par un mercato.':'La draft dure '+(r.draftH||48)+' h pour le premier tour, puis '+(r.draft2H||12)+' h pour le second. '+(vest?pl(neufs,'nouveau club la fait','nouveaux clubs la font')+', avec '+(r.budget||250)+' po.':'Chacun reçoit '+(r.budget||250)+' po.'))+' Plus personne ne pourra s\'inscrire ensuite (sauf en reprenant un club).</p>'
      +'<button class="gros" data-l="demarrer"'+(LG.occupe?' disabled':'')+'>'+(sansDraft?'Lancer la saison':'Lancer la draft')+' ('+pl(LG.clubs.length,'club inscrit','clubs inscrits')+')</button></div>';
  }else{
    const etapes={draft:'Clôturer ce tour de draft maintenant',saison:L.etape!=='mercato'||(uneEtapeCli()&&marcheFermeCli())?'Jouer la journée maintenant':uneEtapeCli()?'Clôturer le mercato et jouer la journée':marcheFermeCli()?'Passer à la préparation du match':'Clôturer le mercato maintenant',inter:'Lancer la nouvelle saison maintenant'};
    h+='<div class="panneau"><b>Où en est la ligue</b><p class="note">'+(PHASES[L.phase]||'')+(L.phase==='saison'?' · '+(L.etape==='mercato'&&!marcheFermeCli()?'mercato ouvert':'préparation du match'):'')+(L.echeance?'<br>Prochaine étape automatique : '+quand(L.echeance):'')+'</p>';
    if(L.phase==='pause')h+='<button class="gros" data-l="reprendre"'+(LG.occupe?' disabled':'')+'>Reprendre la ligue</button>';
    else h+='<button class="gros" data-l="lancer"'+(LG.occupe?' disabled':'')+'>'+(etapes[L.phase]||'Passer à l\'étape suivante')+'</button><button class="discret" data-l="pause" style="margin-top:10px">Mettre la ligue en pause</button>';
    h+='<p class="note">Sans rien toucher, tout avance tout seul aux heures prévues. Ces boutons servent à ne pas attendre quand tout le monde est prêt.</p></div>';
  }
  if(L.phase!=='inscriptions')h+=vueSuivi();
  if(estChef()&&L.phase!=='inscriptions')h+=vueReprise();
  if(estChef()&&L.phase!=='inscriptions')h+=vueLoi()+vueSansIA()+vueCaisse();
  h+=vueRythme();if(estChef()&&L.phase!=='inscriptions')h+=vueCreateur();
  if(estChef()&&L.etat&&L.etat.teams&&(L.etat.hist||[]).length)h+=vueEquilibre();
  if(estChef()&&L.phase!=='inscriptions')h+=vueSauvegardes();
  /* 18/12 (ergonomie, étape 4) : le registre des pronostics de la gazette, pour tous les amis */
  if(L.phase!=='inscriptions'&&L.etat&&typeof registreHTML==='function')h+='<details class="panneau lg-registre"><summary><b>Registre des pronostics</b> <small>la gazette a-t-elle raison ?</small></summary><div class="registre-b">'+registreHTML(L.etat.registre,(L.etat.registre||{}).derniers,{ligue:true})+'</div></details>';
  /* LABO (13/12) : ce que les coachs ne comprennent pas */
  {const sg=(L.etat&&L.etat.signaux)||[];if(estChef()&&sg.length)h+='<div class="panneau"><b>Ce que les coachs ne comprennent pas</b><p class="note">Les touches « ?! » de la saison, du plus récent au plus ancien.</p><ul class="lg-signaux">'+sg.slice().reverse().map(x=>'<li><b>'+esc(x.club)+'</b> · '+esc(x.ecran)+' <small>(saison '+x.s+', journée '+x.j+')</small>'+(x.mot?'<br>« '+esc(x.mot)+' »':'')+'</li>').join('')+'</ul></div>'}
  if(estChef())h+='<div class="panneau lg-danger"><b>Supprimer cette ligue</b><p class="note">Pour les ligues d\'essai. Tout disparaît pour tout le monde : clubs, gazettes, classement. C\'est définitif. Pour confirmer, tapez le nom exact de la ligue : <b>'+esc(L.nom)+'</b></p>'
    +'<input type="text" data-sup="1" maxlength="80" autocomplete="off" placeholder="'+esc(L.nom)+'" value="'+esc(LG.supNom||'')+'"><button class="discret danger" data-l="supprimer" style="margin-top:8px"'+(LG.occupe?' disabled':'')+'>Supprimer définitivement</button></div>';
  return h;
}
/* 19/12 : un nouvel ami reprend un club de l'ordinateur, depuis l'onglet Commissaire (même geste que dans Membres) ; ce que le coup de pouce a donné */
function vueReprise(){const L=LG.L,T=(L.etat&&L.etat.teams)||[];
  const libres=T.filter(t=>!t.humain),repris=T.filter(t=>t.humain&&t.pouce);if(!libres.length&&!repris.length)return'';
  let h='<details class="panneau lg-reprise"><summary><b>Un nouvel ami reprend un club</b> <small>'+(libres.length?pl(libres.length,'club libre','clubs libres'):'coup de pouce')+'</small></summary>'
    +'<p class="note">Touchez « Confier à un ami » : vous recevez un code à lui donner. Il le saisit dans « Rejoindre une ligue avec un code » et reprend le club '+qmL('Le coup de pouce, discret : caisse remise à 90 % de la moyenne des caisses des amis (au moins 60 po), joueurs relevés jusqu\'au niveau du plus faible club d\'ami (8 points au plus), ferveur à 80 % de celle des amis, et un entraîneur adjoint (progression ×2) pour la saison, et la suivante si la reprise arrive après la mi-saison. Il ne passe devant personne.')+'.</p>';
  libres.forEach(t=>{h+='<div class="lg-membre ligne-c" style="--c:'+esc(t.couleur)+'"><span><b>'+esc(t.nom)+'</b><small class="note"> · '+t.or+' po · '+t.joueurs.filter(p=>!p.mort).length+' joueurs</small></span><button class="discret or" data-l="confier" data-id="'+t.id+'">Confier à un ami</button></div>'});
  repris.forEach(t=>{const P=t.pouce;h+='<p class="note"><b>'+esc(t.nom)+'</b>, repris en saison '+P.s+' : caisse '+P.avant.or+' → '+P.apres.or+' po, niveau '+P.avant.niv+' → '+P.apres.niv+(P.relev?' (+'+P.relev+' par note)':'')+', ferveur '+P.avant.pop+' → '+P.apres.pop+'.</p>'});
  return h+'</details>'}
const qmL=t=>typeof qm==='function'?qm(t):'';
/* LABO : l'équilibre de la saison, pour le commissaire (corriger à froid ce qui domine) */
function vueEquilibre(){const E=LG.L.etat,H=(E.hist||[]).filter(h=>h.s===E.saison);if(!H.length)return'';
  const st={};const plans={};
  H.forEach(h=>[0,1].forEach(k=>{const id=k?h.e:h.d,me=h.sc[k],eux=h.sc[1-k];const x=st[id]||(st[id]={v:0,n:0,d:0,bp:0});x.bp+=me;if(me>eux)x.v++;else if(me<eux)x.d++;else x.n++;
    const t=h.o[k].t,nom=t==='?'?'Schéma secret':TACTIQUES[t]?(TACTIQUES[t].secret?'Schéma secret':TACTIQUES[t].nom):t;const P=plans[nom]||(plans[nom]={m:0,v:0});P.m++;if(me>eux)P.v++}));
  const peuple=T=>{const c={};onzeDe(T).tit.forEach(p=>{if(!p.temp)c[p.race]=(c[p.race]||0)+1});const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k&&RACES[k]?RACES[k].pl:'—'};
  const lignes=E.teams.filter(T=>st[T.id]).sort((a,b)=>(st[b.id].v*3+st[b.id].n)-(st[a.id].v*3+st[a.id].n)).map(T=>{const x=st[T.id];return'<tr><td>'+esc(T.court)+'</td><td>'+peuple(T)+'</td><td>'+x.v+'-'+x.n+'-'+x.d+'</td><td>'+x.bp+'</td></tr>'}).join('');
  const pl2=Object.entries(plans).sort((a,b)=>b[1].m-a[1].m).map(([n,P])=>'<tr><td>'+esc(n)+'</td><td>'+P.m+'</td><td>'+Math.round(P.v/P.m*100)+' %</td></tr>').join('');
  return'<details class="panneau"><summary><b>Équilibre de la saison</b> <small>pour repérer ce qui domine</small></summary><table class="comptes lg-class"><tr><th>Club</th><th>Peuple dominant</th><th>V-N-D</th><th>Buts</th></tr>'+lignes+'</table>'
    +'<table class="comptes lg-class" style="margin-top:8px"><tr><th>Plan de jeu</th><th>Matchs</th><th>Victoires</th></tr>'+pl2+'</table><p class="note">'+'Les schémas secrets restent anonymes, même pour le commissaire. Si un plan gagne nettement plus de la moitié de ses matchs sur une saison entière, il mérite un rééquilibrage.</p></details>'}
/* une carte de joueur aux enchères (draft : notes exactes ; mercato : notes estimées par votre chineur) */
/* LABO (15/12) : le marché en liste courte : une ligne par joueur, la carte complète s'ouvre d'un toucher */
function ligneLg(p,moi,k){const vu=p.vu||null,b=vu&&!p.leg&&!p.foire?kk(moi,'chin','bruit'):0; /* 19/12 : à la foire, notes sûres ; 30/12 : une légende en offre privée n'arrive qu'avec ses notes vues (sa ligne affichait « NaN ») */const q=vu&&(!p.leg||p.f===undefined)?Object.assign({},p,{f:vu.f,v:vu.v,t:vu.t,cap:{f:vu.f,v:vu.v,t:vu.t,sp:p.sp||0}}):p;if(!q.cap)q.cap={f:q.f||0,v:q.v||0,t:q.t||0,sp:q.sp||0}; /* 16/12 : une légende du marché arrivait sans plafond (bug « p.cap[k] ») */
  const mise=k==='ench'?LG.mises[p.id]:undefined,cmp=(()=>{try{return S&&S.enLigue&&typeof flecheCompare==='function'?flecheCompare(q,vu):''}catch(e){return''}})();
  const prix=k==='ench'?'<span class="lm-p">'+(p.vente&&p.vente.moi?'<span class="fp-v">votre joueur</span>':mise!==undefined?'<span class="fp-v">misé '+mise+'</span>':'dès '+(p.plancher||1)+' po')+'</span>':'<span class="lm-p">'+p.prixP+' po</span>';
  return'<button class="ligne-marche'+(p.leg?' leg':'')+(mise!==undefined?' misee':'')+'" data-l="lgOuvrir" data-id="'+p.id+'"><span class="lm-img '+cad(q,vu)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><span class="lm-c"><b>'+(p.leg?'✦ ':'')+esc(p.nom)+'</b><small>'+p.poste+' · '+RACES[p.race].nom+' · '+p.age+' ans'+(p.annonce?' · réponse à votre annonce':'')+(p.vente?' · <span class="lg-vente">mis'+(p.sexe==='f'?'e':'')+' en vente par '+esc(p.vente.moi?'vous':p.vente.clubNom)+'</span>':'')+(k==='ench'&&LG.L&&LG.L.etat&&LG.L.etat.draft&&LG.repere&&LG.repere[p.id]?' · <span class="lm-rep">repère ~'+LG.repere[p.id]+' po</span>':'')+'</small>'+(typeof legLigne==='function'?legLigne(p):'')+cmp+'</span><span class="lm-n"><b>'+(b?'~':'')+notePoste(q)+'</b><small>poste</small></span>'+prix+'</button>'}
const lgCarteOuLigne=(p,moi,k)=>(LG.lgOuvert!==p.id)?ligneLg(p,moi,k):(k==='ench'?carteEnchere(p,moi):carteOffre(p,moi));
function carteEnchere(p,moi){
  const mise=LG.mises[p.id],min=p.plancher||1,val=LG.saisie[p.id]!==undefined?LG.saisie[p.id]:(mise!==undefined?mise:'');
  const vu=p.vu||null,b=vu&&!p.leg&&!p.foire?kk(moi,'chin','bruit'):0; /* 19/12 : à la foire, notes sûres */
  const q=vu&&(!p.leg||p.f===undefined)?Object.assign({},p,{f:vu.f,v:vu.v,t:vu.t,cap:{f:vu.f,v:vu.v,t:vu.t,sp:p.sp||0}}):p;if(!q.cap)q.cap={f:q.f||0,v:q.v||0,t:q.t||0,sp:q.sp||0}; /* 16/12 : une légende du marché arrivait sans plafond (bug « p.cap[k] ») */
  return'<div class="carte lg-carte'+(mise!==undefined?' misee':'')+(p.leg?' leg':'')+'">'+(p.leg?'<div class="bandeau-leg">✦ Légende de passage au marché ✦</div>':'')+(p.vente?'<div class="bandeau-vente">Mis'+(p.sexe==='f'?'e':'')+' en vente par '+esc(p.vente.moi?'vous':p.vente.clubNom)+' · prix de départ '+p.vente.prix+' po</div>':'')+vignette(q,'#7a6650')+'<div style="min-width:0"><span class="lg-nom">'+esc(p.nom)+'</span>'
    +'<div class="puces"><span class="puce">'+p.poste+'</span><span class="puce">'+RACES[p.race].nom+'</span>'+(p.trait&&p.trait!=='aucun'&&TRAITS[p.trait]?'<span class="puce"'+aide(TRAITS[p.trait].desc)+'>'+TRAITS[p.trait].nom+'</span>':'')+'<span class="puce">'+p.age+' ans</span>'+(p.brume?'<span class="puce"'+aide(CADRES_SPE.brume.desc)+'>Pierre de brume</span>':'')+(p.rumeur?'<span class="puce" style="color:var(--or)">la rumeur disait vrai</span>':'')+'</div>'
    +(()=>{try{return S&&S.enLigue&&typeof flecheCompare==='function'?flecheCompare(q,vu):''}catch(e){return''}})()
    +(vu&&!p.leg?jaugesJoueur(q,vu,b):jaugesJoueur(q))+'<div style="font-size:13px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(vu&&!p.leg?vu.m:marge(p)))+(b?' (estimé)':'')+' · environ '+salaire(q)+' po par match</div></div>'
    +'<div class="achat"><div style="font-size:13px;color:var(--creme-sourde);text-align:center">mise minimale</div><div class="prix-po num">'+min+' po</div>'+(LG.repere&&LG.repere[p.id]?'<div class="lg-repere"'+aide('Repère du conseiller : ce que ce joueur pourrait coûter si tout le monde dépense son budget de draft selon la valeur des joueurs. Ce n\'est qu\'une estimation.')+'>repère ~'+LG.repere[p.id]+' po</div>':'')
    +(p.vente&&p.vente.moi?'<p class="note" style="margin:4px 0">Votre joueur : vous ne pouvez pas miser sur lui. Au dépouillement, s\'il a une mise valable, vous touchez le prix moins 10 % de commission.</p><button class="discret" data-l="venteRetirer" data-id="'+p.id+'">Retirer de la vente</button></div></div>':'')
    +'<input type="number" inputmode="numeric" class="lg-mise" data-mise="'+p.id+'" min="'+min+'" max="'+(moi?moi.or:999)+'" value="'+val+'" placeholder="'+min+'" aria-label="Votre mise pour '+esc(p.nom)+'">'
    +'<button class="discret or" data-l="miser" data-id="'+p.id+'">'+(mise!==undefined?'Modifier':'Miser')+'</button>'+(mise!==undefined?'<button class="discret" data-l="retirer" data-id="'+p.id+'">Retirer</button>':'')+'</div></div>';
}
const carteDraft=carteEnchere;
/* LABO : le mode « dès que tout le monde a validé » */
const modeValid=()=>{const L=LG.L;const r=Object.assign({},L.reglages||{},(L.etat&&L.etat.reglages)||{});return r.mode==='valid'&&!(r.rythmeMin>0)};
/* LABO (13/12) : une seule validation par journée (mises et composition ensemble) */
/* 30/12 (Juju : « j'ai encore le bouton qui me dit finir le mercato, alors qu'on est déjà au début de la saison ») : entre deux grands mercatos le marché commun est fermé ; l'étape s'appelle toujours « mercato » au serveur, mais l'écran ne parle alors que du match */
const marcheFermeCli=()=>{const E=LG.L&&LG.L.etat;return!!E&&LG.L.phase==='saison'&&!marcheQuotCli()&&!grandCli()&&!(E.marche&&E.marche.length)};
/* 31/12 (capture de Juju, 8h26 : « mercato jusqu'à 08:00 ») : le mercato a-t-il sa PROPRE heure de fin ? Non en une étape (tout se ferme au coup d'envoi) ni entre deux grands mercatos : on ne parle alors que du match */
const mercatoAHeure=()=>LG.L.etape==='mercato'&&!uneEtapeCli()&&!marcheFermeCli();
const uneEtapeCli=()=>{const L=LG.L;const r=Object.assign({},L.reglages||{},(L.etat&&L.etat.reglages)||{});return modeValid()&&r.uneEtape!==false};
/* LABO 10/10 : en heure fixe avec départ anticipé, la validation est proposée aussi (facultative : sans elle, l'heure fixe reste la règle) */
/* 24/12 (Juju) : APPARENCE IMPOSÉE par le commissaire (réglage `themeImpose`, '' = chacun choisit). Elle ne vaut que dans cette ligue,
   ne touche pas au choix personnel de chacun (gardé dans son téléphone) et tombe dès que le commissaire la retire. `themeActuel()` (jeu-fiche.js) la lit. */
window.themeLigue=()=>{try{if(!LG.L||!LG.id||!(enClub()||(!S&&ecran==='multi'&&LG.ecran!=='accueil')))return'';const k=regLigue().themeImpose||'';return k&&typeof THEMES!=='undefined'&&THEMES.some(t=>t[0]===k)?k:''}catch(e){return''}};
const regLigue=()=>{const L=LG.L;return Object.assign({},L.reglages||{},(L.etat&&L.etat.reglages)||{})};
const anticipeCli=()=>{const r=regLigue();return!modeValid()&&!!r.anticipe&&!(r.rythmeMin>0)};
const validOuvertCli=()=>modeValid()||anticipeCli();
/* qui est déjà au vestiaire : seulement les noms de ceux qui ont validé (jamais la liste des retardataires) */
const dejaPrets=vN=>vN&&vN.noms&&vN.noms.length?'<p class="note lg-prets">Déjà au vestiaire : '+vN.noms.map(esc).join(', ')+'</p>':'';
const cleEtape=()=>{const L=LG.L;return(L.phase==='inter'?'inter':L.etape)+'-'+L.version};
/* draft : « J'ai fini mes mises » (toujours proposé, quel que soit le rythme) ; quand tous les clubs ont fini, le tour se clôt tout de suite */
function blocValiderDraft(D,moi){if(LG.L.phase==='pause'||!moi)return'';noterEtape('draft-'+D.tour+'-'+LG.L.version);const etape='draft-'+D.tour,ok=moi.gest&&moi.gest.valide===etape+'-'+LG.L.version;
  return'<div class="panneau lg-valider">'+(ok?'<b>✓ C\'est noté, vous avez fini.</b><p class="note">On attend les autres. Vous pouvez encore changer vos mises jusqu\'à la clôture du tour.</p>'
    :'<button class="gros" data-l="valider" data-v="'+etape+'"'+(LG.occupe?' disabled':'')+'>J\'ai fini mes mises</button><p class="note">Quand tout le monde a fini, le tour se clôt tout de suite, sans attendre l\'heure limite.</p>')+'</div>'}
/* un double appui ne doit pas valider l'étape qui vient de s'ouvrir : on note quand chaque étape apparaît à l'écran */
function noterEtape(cle){if(LG.etapeCle!==cle){LG.etapeCle=cle;LG.etapeDepuis=Date.now()}}
/* 15/12 : la validation en version courte, pour la barre fixée en bas : l'heure, le compte des coachs prêts, le bouton */
function barreValider(etape){const L=LG.L,h=(L.etat&&L.etat.horaires)||{};if(L.phase==='pause')return'<p class="lg-barre-l"><b>Ligue en pause</b></p>';
  if(uneEtapeCli()&&etape==='preparation')etape='mercato';const ici=L.phase==='inter'?'inter':L.etape,v=validOuvertCli()&&ici===etape;if(v)noterEtape(etape+'-'+L.version);
  const moi=monEquipe(),ok=moi&&moi.gest&&moi.gest.valide===cleEtape(),vN=L.etat&&L.etat.nbPrets;
  const bl=!!L.etat&&moi0Blanc(L.etat),lab=bl&&etape!=='inter'?'Je suis prêt pour la suite':{mercato:marcheFermeCli()?'Mon équipe est prête':uneEtapeCli()||anticipeCli()?'Mercato et équipe prêts':"J'ai fini mon mercato",preparation:'Mon équipe est prête',inter:'Je suis prêt pour la reprise'}[etape];
  const qc=(()=>{try{const d=new Date(h.match);if(isNaN(d))return quand(h.match);return dtf('jc',{weekday:'short',day:'numeric'}).format(d)+' à '+dtf('hm',{hour:'2-digit',minute:'2-digit'}).format(d)}catch(e){return quand(h.match)}})(); /* 16/12 : version courte, la barre du bas tient sur une ligne */
  const ligne='<p class="lg-barre-l">'+(bl?'Jour de coupe, sans vous : ':validOuvertCli()?'Coup d\'envoi au plus tard ':'Coup d\'envoi ')+'<b>'+qc+'</b>'+(v&&vN&&vN.tot?' · <b>'+vN.n+' / '+vN.tot+'</b> prêts':'')+'</p>';
  if(!v)return ligne;
  return ligne+(ok?'<p class="lg-barre-ok">✓ Validé : on attend les autres (vous pouvez encore tout modifier)</p>':'<button class="gros" data-l="valider" data-v="'+etape+'"'+(LG.occupe?' disabled':'')+'>'+(LG.occupe?'Envoi…':lab)+'</button>')}
function blocValider(etape){if(!validOuvertCli()||LG.L.phase==='pause')return'';if(uneEtapeCli()&&etape==='preparation')etape='mercato';const L=LG.L;const ici=L.phase==='inter'?'inter':L.etape;if(ici!==etape)return'';noterEtape(etape+'-'+L.version);
  const moi=monEquipe(),ok=moi&&moi.gest&&moi.gest.valide===cleEtape();
  const lab={mercato:marcheFermeCli()?'Mon équipe est prête':uneEtapeCli()||anticipeCli()?'Mercato et équipe prêts':"J'ai fini mon mercato",preparation:'Mon équipe est prête',inter:'Je suis prêt pour la reprise'}[etape];
  const gm=(moi&&moi.gest)||{},tac='';
  const vN=L.etat&&L.etat.nbPrets,cpt=vN&&vN.tot?'<p class="lg-compte">'+vN.n+' coach'+(vN.n>1?'s':'')+' sur '+vN.tot+' '+(vN.n>1?'ont':'a')+' validé'+(vN.tot-vN.n>0?' : il en manque '+(vN.tot-vN.n)+'.':'.')+'</p>':'';
  return'<div class="panneau lg-valider'+(ok?' lg-valide':'')+'">'+(ok?'<b class="lg-ok">✓ C\'est validé !</b><p class="note">Pas besoin de rappuyer. On attend les autres ; vous pouvez encore tout modifier jusqu\'à la fin de l\'étape.</p>'
    :'<button class="gros" data-l="valider" data-v="'+etape+'"'+(LG.occupe?' disabled':'')+'>'+(LG.occupe?'Envoi…':lab)+'</button><p class="note">'+(anticipeCli()?(etape==='mercato'&&!marcheFermeCli()?'Facultatif : « prêt » vaut pour le mercato et pour le match. Si tous les coachs sont prêts, le mercato se clôt plus tôt et le match suit '+(regLigue().departMinH||0)+' h plus tard (le temps de placer vos recrues), tout le monde est prévenu. ':'Facultatif : si tous les coachs ont validé, le match part plus tôt (au plus tôt '+(regLigue().departMinH||0)+' h après l\'ouverture de l\'étape). ')+'Sinon, rien ne change : l\'heure prévue reste la règle.':'Quand tout le monde a validé, la suite se lance tout de suite. Sinon, elle se lance toute seule à l\'heure limite.')+(uneEtapeCli()&&etape==='mercato'&&!marcheFermeCli()?' Vos recrues arrivent juste avant le match et jouent à partir de la journée suivante.':'')+' Vos réglages restent valables tant que vous ne les changez pas.</p>')+(ok?'':tac)+cpt+dejaPrets(vN)+'</div>'}
/* LABO : l'onglet des offres privées, et les petites annonces */
function vueOffres(moi,priv){const g=moi.gest||{},an=g.annonce;if(!LG.annPoste)LG.annPoste='Coureur';
  const UE=typeof UN_ECRAN!=='undefined'&&UN_ECRAN;let h=UE?'<p class="mk-e">Prix fixe, achat immédiat. '+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+' places. '+qm('Des joueurs que votre chineur et la réputation de votre club vous ont trouvés, à vous seul. Ils se renouvellent après chaque match.'+(effectifPlein(moi)?' Effectif complet : votre achat ira en attente.':''))+'</p>':'<div class="panneau"><b>Le chineur : vos offres privées</b><p class="note">Des joueurs que votre chineur et la réputation de votre club vous ont trouvés, à vous seul. Achat immédiat au prix affiché, sans enchère. Plus votre chineur est bon et votre club attractif, plus il y en a. Elles se renouvellent après chaque match.</p>'+(priv.length?'<p class="note"><b>Prix fixe, le joueur est à vous tout de suite.</b> Touchez une ligne pour voir ses notes et l\'acheter.'+(effectifPlein(moi)&&!(moi.gest&&moi.gest.attente)?' Effectif complet : votre achat ira en attente (1 place, sans salaire).':'')+'</p>':'')
    +'<div class="lg-chiffres"><span><b class="num">'+moi.or+' po</b>en caisse</span><span><b class="num">'+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+'</b>places</span></div></div>';
  h+=priv.length?'<div class="effectif lg-vivier'+(UE?' ue-pl" data-pg="prive':'')+'">'+((typeof groupesPoste==='function')?groupesPoste(priv,p=>lgCarteOuLigne(p,moi,'prive'),moi):priv.map(p=>lgCarteOuLigne(p,moi,'prive')).join(''))+'</div>':'<div class="panneau">Plus d\'offre privée pour l\'instant : les prochaines arrivent après le match.</div>';
  h+=UE?'<details class="panneau lg-annonce"><summary><b>Passer une petite annonce</b></summary>':'<div class="panneau lg-annonce"><b>Les petites annonces</b>';
  if(an)h+='<p class="note">Votre annonce est parue : <b>'+an.poste.toLowerCase()+'</b>'+(an.niv>1?', en gros titres':'')+'. Les réponses arriveront avec vos prochaines offres privées, après le match.</p></div>';
  else h+='<p class="note">Vous cherchez un poste précis ? Passez une annonce : avec vos prochaines offres, une offre de plus, et jusqu\'à deux joueurs de ce poste. <b>Petite annonce</b> ('+ANNONCE_PRIX_UI[1]+' po) : de bonnes chances. <b>Gros titres</b> ('+ANNONCE_PRIX_UI[2]+' po) : presque sûr, et de meilleurs joueurs.</p>'
    +'<label class="lg-mini large">Poste recherché<select data-sel="ann:poste">'+POSTE_IDS.map(k=>'<option value="'+k+'"'+(LG.annPoste===k?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'
    +'<div class="ligne-boutons"><button class="discret" data-l="annonce" data-v="1"'+(moi.or<ANNONCE_PRIX_UI[1]||LG.occupe?' disabled':'')+'>Petite annonce · '+ANNONCE_PRIX_UI[1]+' po</button><button class="discret or" data-l="annonce" data-v="2"'+(moi.or<ANNONCE_PRIX_UI[2]||LG.occupe?' disabled':'')+'>Gros titres · '+ANNONCE_PRIX_UI[2]+' po</button></div></div>';
  if(UE)h=h.replace(/<\/div>$/,'</details>');return h}
const ANNONCE_PRIX_UI={1:8,2:20};
/* LABO : une offre privée, achetable tout de suite au prix affiché */
function carteOffre(p,moi){const vu=p.vu||null,b=vu&&!p.leg&&!p.foire?kk(moi,'chin','bruit'):0; /* 19/12 : à la foire, notes sûres */
  const q=vu?Object.assign({},p,{f:vu.f,v:vu.v,t:vu.t,cap:{f:vu.f,v:vu.v,t:vu.t,sp:p.sp||0}}):p;if(!q.cap)q.cap={f:q.f||0,v:q.v||0,t:q.t||0,sp:q.sp||0}; /* 16/12 : une légende du marché arrivait sans plafond (bug « p.cap[k] ») */const attP=!!(moi.gest&&moi.gest.attente),plein=effectifPlein(moi,p);const peut=moi.or>=p.prixP&&(!plein||!attP); /* LABO (15/12) : place en attente */
  /* LABO (07/12) : une légende qui frappe à votre porte, à vous seul */
  return'<div class="carte lg-carte'+(p.leg?' leg':'')+'">'+(p.leg?'<div class="bandeau-leg">✦ Une légende frappe à votre porte, rien que pour vous ✦</div>':'')+vignette(q,'#7a6650')+'<div style="min-width:0"><span class="lg-nom">'+esc(p.nom)+'</span>'
    +'<div class="puces"><span class="puce">'+p.poste+'</span><span class="puce">'+RACES[p.race].nom+'</span>'+(p.trait&&p.trait!=='aucun'&&TRAITS[p.trait]?'<span class="puce"'+aide(TRAITS[p.trait].desc)+'>'+TRAITS[p.trait].nom+'</span>':'')+'<span class="puce">'+p.age+' ans</span></div>'
    +(vu?jaugesJoueur(q,vu,b):jaugesJoueur(q))+(p.fourchette&&!p.leg&&!p.foire?'<div class="chine-fourchette"'+aide('Votre chineur estime sa note au poste dans cette fourchette. Plus il est bon, plus elle est étroite. Il lui arrive de se tromper : une bonne affaire de temps en temps… et parfois un flop.')+'>Estimation du chineur : <b>'+(p.fourchette[0]===p.fourchette[1]?p.fourchette[0]:p.fourchette[0]+' à '+p.fourchette[1])+'</b> au poste</div>':'')+'<div style="font-size:13px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(vu?vu.m:0))+(b?' (estimé)':'')+' · environ '+(p.leg?Math.round(salaire(q)*1.5):salaire(q))+' po par match</div></div>'
    +(p.annonce?'':'')+'<div class="achat">'+(p.foire?'<div class="puce" style="margin-bottom:4px">Grande foire de la relève</div>':p.annonce?'<div class="puce" style="margin-bottom:4px">Réponse à votre annonce</div>':'')+'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">prix</div><div class="prix-po num">'+p.prixP+' po</div><button class="discret or" data-l="prive" data-id="'+p.id+'"'+(peut&&!LG.occupe?'':' disabled')+'>Acheter</button>'+(plein&&!attP?'<div style="font-size:13px;color:var(--creme-sourde);text-align:center">ira en attente</div>':'')+'</div></div>'}
/* un joueur déjà dans votre club, vu pendant la draft (notes exactes, sans mise) */
function carteMienne(p){
  return'<div class="carte lg-carte mien">'+vignette(p,'#7a6650')+'<div style="min-width:0"><span class="lg-nom">'+esc(p.nom)+'</span>'
    +'<div class="puces"><span class="puce">'+p.poste+'</span><span class="puce">'+RACES[p.race].nom+'</span>'+(p.trait&&p.trait!=='aucun'&&TRAITS[p.trait]?'<span class="puce"'+aide(TRAITS[p.trait].desc)+'>'+TRAITS[p.trait].nom+'</span>':'')+'<span class="puce">'+p.age+' ans</span>'+(p.brume?'<span class="puce"'+aide(CADRES_SPE.brume.desc)+'>Pierre de brume</span>':'')+'</div>'
    +jaugesJoueur(p)+'<div style="font-size:13px;color:var(--creme-sourde);margin-top:3px">Potentiel '+etoiles(etoilesPot(marge(p)))+' · '+(p.sal||salaire(p))+' po par match'+(function(){const v=((LG.L.etat.draft||{}).ventes||[]).find(x=>x.id===p.id);return v?' · acheté '+v.prix+' po au tour '+v.tour:''})()+'</div></div></div>';
}
/* 21/12 (Juju) : un joueur déjà à moi pendant la draft, en une ligne ; la carte complète au toucher (fiche) */
function ligneMienne(p){const v=((LG.L.etat.draft||{}).ventes||[]).find(x=>x.id===p.id);
  return'<div class="ligne-marche mien"><span class="lm-img '+cad(p)+'"><img alt="" src="'+img(p.race,p.tete)+'"></span><span class="lm-c"><b>'+esc(p.nom)+'</b><small>'+p.poste+' · '+RACES[p.race].nom+' · '+p.age+' ans · '+(p.sal||salaire(p))+' po/match'+(v?' · acheté '+v.prix+' po':'')+'</small></span><span class="lm-n"><b>'+notePoste(p)+'</b><small>poste</small></span><span></span></div>'}
function vueDraft(){
  const L=LG.L,D=L.etat.draft,moi=LG.vue&&LG.vue.club;const nb=Object.keys(LG.mises).length,total=Object.values(LG.mises).reduce((s,x)=>s+x,0);
  let h='<div class="panneau lg-etat"><b>Draft · '+(D.tour===1?'premier tour':'second tour')+'</b><p class="note">Clôture : '+(L.phase==='pause'?'en pause':quand(L.echeance))+'</p>';
  const rsv=(L.etat.reglages&&L.etat.reglages.reserve)||0;
  if(moi)h+='<div class="lg-chiffres"><span'+(rsv?aide('Votre caisse : '+moi.or+' po, dont '+rsv+' po de réserve que vous ne pouvez pas miser. C\'est l\'argent de toute la saison : il paiera aussi les salaires, match après match.'):'')+'><b class="num">'+Math.max(0,moi.or-rsv)+' po</b>'+(rsv?'à miser (+ '+rsv+' de réserve)':'en caisse')+'</span><span><b class="num">'+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+'</b>places</span><span><b class="num">'+nb+'</b>'+(nb>1?'mises':'mise')+' ('+total+' po)</span></div>';
  /* 21/12 (Juju, lisibilité) : la règle en une ligne, le détail au « ? » */
  h+='<p class="note">Mises secrètes : le plus offrant paie la 2e offre + 1 po. <b>Cette caisse est celle de toute la saison.</b> '+(typeof qm==='function'?qm('À la clôture, chaque joueur va au plus offrant, qui paie la deuxième offre + 1 po (ou la mise minimale s\'il est seul). Les joueurs les plus disputés sont attribués d\'abord ; une mise ne compte que si la somme est encore dans votre caisse à ce moment-là'+(rsv?' (sans toucher à la réserve de '+rsv+' po)':'')+'. Ce que vous ne dépensez pas reste au club et paiera les salaires : vous pouvez donc miser sur plus de joueurs que vous n\'en voulez. Si vous ne misez rien du tout, le pilote automatique misera pour vous à la clôture (sans se battre pour les vedettes).'):'')+'</p></div>';
  if(!moi)return h+'<div class="panneau">Vous n\'avez pas de club dans cette ligue.</div>';
  h+=conseillerDraft(D,moi);
  /* votre club en détail : indispensable entre les deux tours pour savoir ce qui manque */
  if(moi.joueurs.length){const ordre=POSTE_IDS;const J=moi.joueurs.slice().sort((a,b)=>ordre.indexOf(a.poste)-ordre.indexOf(b.poste)||valeur(b)-valeur(a));
    const masse=J.reduce((t,p)=>t+(p.sal||salaire(p)),0);
    h+='<details class="panneau lg-monclub"'+(D.tour===2||LG.voirClub?' open':'')+'><summary><b>Votre club : '+pl(J.length,'joueur')+'</b> <small>· salaires : '+masse+' po par match · caisse : '+moi.or+' po</small><br><small>'+esc(texteCaisse(projDraft(moi.or,masse),'Avec ces salaires et les recettes d\'un match moyen'))+'</small></summary>'
      +'<div class="lg-mien-l">'+J.map(ligneMienne).join('')+'</div></details>'} /* 21/12 : une ligne par joueur (la carte au toucher, comme partout) */
  const F=[['tous','Tous'],['Cogneur','Cogneurs'],['Coureur','Coureurs'],['Passeur','Passeurs'],['Pilier','Piliers'],['Magicien','Magiciens'],['mises','Mes mises']].filter(([k])=>k!=='Magicien'||POSTE_IDS.includes('Magicien')); /* 21/12 (Juju) : pas de filtre « Magiciens » tant que les mages sont en pause */
  if(LG.filtre==='Magicien'&&!F.some(([k])=>k==='Magicien'))LG.filtre='tous';
  h+='<div class="seg lg-filtres">'+F.map(([k,l])=>'<button data-l="filtre" data-v="'+k+'" aria-pressed="'+(LG.filtre===k)+'">'+l+'</button>').join('')+'</div>';
  h+='<label class="lg-mini large">Peuple'+sel('draft:race',[['tous','Tous les peuples']].concat(RACE_IDS.concat(['mastodonte']).map(k=>[k,RACES[k].pl])),LG.filtreR||'tous')+'</label>';
  const liste=D.vivier.filter(p=>LG.filtre==='tous'||(LG.filtre==='mises'?LG.mises[p.id]!==undefined:p.poste===LG.filtre)).filter(p=>!LG.filtreR||LG.filtreR==='tous'||p.race===LG.filtreR).sort((a,b)=>valeur(b)-valeur(a)||a.id-b.id);
  if(liste.length)h+='<p class="note lg-ench-t">Touchez une ligne pour voir le joueur et miser.</p>';
  h+='<div class="effectif lg-vivier">'+(liste.length?liste.map(p=>lgCarteOuLigne(p,moi,'ench')).join('') /* 21/12 (Juju) : en lignes, comme le mercato */:'<div class="panneau">'+(LG.filtre==='mises'?'Vous n\'avez encore misé sur personne.':'Personne ne correspond à ces filtres.')+'</div>')+'</div>';
  h+=blocValiderDraft(D,moi);
  if(D.ventes&&D.ventes.length)h+='<div class="panneau" style="margin-top:12px"><b>Résultats du premier tour</b><p class="note" style="margin-top:4px">'+D.ventes.map(v=>esc(v.nom)+' → '+esc((L.etat.teams[v.club]||{}).court||'?')+' ('+v.prix+' po)').join('<br>')+'</p></div>';
  return h;
}
/* ---------- La saison ---------- */
const monEquipe=()=>(LG.vue&&LG.vue.club)||null;
function prochainAdv(){const E=LG.L.etat,moi=monEquipe();if(!moi||E.phase!=='saison'||E.fini||!E.calendrier[E.jour])return null;
  {const J=jourCoupe(E);if(J){const adv=J.adv(moi.id);return adv?{adv,dom:J.dom(moi.id),coupe:J.tour}:null}} /* 27/12 : journée de coupe (null : journée blanche) */
  /* avant la 1re journée : d'abord le match amical, contre l'adversaire de la dernière journée */
  const amical=typeof amicalAVenir==='function'&&amicalAVenir(Object.assign({},E,{enLigue:true}))&&E.calendrier.length>1;
  const j=amical?E.calendrier[E.calendrier.length-1]:E.calendrier[E.jour];
  const m=j.find(x=>x.includes(moi.id));if(!m)return null;return{adv:E.teams[m[0]===moi.id?m[1]:m[0]],dom:m[0]===moi.id,amical}}
const moi0Blanc=E=>{const m=monEquipe();return!!m&&journeeBlanche(E,m)};
/* l'étape en cours et le prochain adversaire (en tête de « Les matchs ») */
function etatSaison(){const L=LG.L,E=L.etat,hq=E.horaires||{},pa=prochainAdv();
  return'<div class="panneau lg-etat"><b>'+(L.phase==='inter'||E.phase==='inter'?'Mercato de fin de saison':(E.po&&E.jour>=E.po.debut?'Saison '+E.saison+' · Semaine du Gourdin':jourCoupe(E)?'Saison '+E.saison+' · coupe, '+jourCoupe(E).tour.toLowerCase():'Saison '+E.saison+' · journée '+Math.min(E.jour+1,E.calendrier.length)+' sur '+(E.po?E.po.debut:E.calendrier.length)))+'</b><p class="note">'
    +(E.phase==='inter'?'Nouvelle saison : '+quand(hq.reprise)+'<br>Le mercato de fin de saison est ouvert (Mon club › Marché) : le temps d\'échanger, de recruter, de souffler.'
      :(mercatoAHeure()?'Clôture du mercato : '+quand(hq.mercato)+'<br>':L.etape==='mercato'?'':'Mercato clos. ')+'Prochain match : '+quand(hq.match))+'</p>'
    +(!pa&&moi0Blanc(E)?'<p style="margin:8px 0 0"><b>Journée blanche pour votre club</b></p>':'')+(pa?'<p style="margin:8px 0 0"><b>'+(pa.amical?'Match amical : ':pa.coupe?'Coupe : ':'')+(pa.dom?'Vous recevez ':'Vous vous déplacez chez ')+esc(pa.adv.nom)+'</b>'+(pa.adv.humain?' ('+esc(pa.adv.pseudo||'un ami')+')':pa.adv.invite?' (club invité)':' (ordinateur)')+'</p>':'')
    +'<div class="ligne-boutons" style="margin-top:8px"><button class="discret or" data-l="onglet" data-v="club">Aller à mon club</button>'+(hq.match&&Date.parse(hq.match)>Date.now()?'<button class="discret" data-l="agenda">Ajouter à mon agenda</button>':'')+'</div></div>'}
/* LABO : le prochain match (et la clôture du mercato) dans l'agenda du téléphone, en fichier .ics : à défaut de notifications, l'agenda fait la sonnerie */
function fichierAgenda(){const L=LG.L,E=L.etat,hq=E.horaires||{},pa=prochainAdv();const f=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const ev=(id,quandIso,titre,desc,rappelMin)=>['BEGIN:VEVENT','UID:wb-'+L.id+'-'+id+'@wood-bowl','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(quandIso),'DTEND:'+f(Date.parse(quandIso)+30*60000),'SUMMARY:'+titre,'DESCRIPTION:'+desc,'BEGIN:VALARM','TRIGGER:-PT'+rappelMin+'M','ACTION:DISPLAY','DESCRIPTION:'+titre,'END:VALARM','END:VEVENT'];
  let V=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wood Bowl//Ligue//FR'];
  if(hq.match)V=V.concat(ev('m'+E.saison+'-'+E.jour,hq.match,'Wood Bowl : '+(pa&&pa.amical?'match amical':pa&&pa.coupe?'match de coupe':moi0Blanc(E)?'jour de coupe (vous ne jouez pas)':'match')+(pa?' contre '+pa.adv.court:''),'Pensez à régler votre équipe dans l\'appli Wood Bowl.',120));
  if(mercatoAHeure()&&hq.mercato)V=V.concat(ev('c'+E.saison+'-'+E.jour,hq.mercato,'Wood Bowl : clôture du mercato','Dernières mises avant la clôture.',60));
  V.push('END:VCALENDAR');
  const b=new Blob([V.join('\r\n')],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='wood-bowl-match.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function vueSaison(){
  const L=LG.L,E=L.etat,moi=monEquipe(),hq=E.horaires||{},pa=prochainAdv();
  let h='<div class="panneau lg-etat"><b>'+(L.phase==='inter'||E.phase==='inter'?'Mercato de fin de saison':(E.po&&E.jour>=E.po.debut?'Saison '+E.saison+' · Semaine du Gourdin':jourCoupe(E)?'Saison '+E.saison+' · coupe, '+jourCoupe(E).tour.toLowerCase():'Saison '+E.saison+' · journée '+Math.min(E.jour+1,E.calendrier.length)+' sur '+(E.po?E.po.debut:E.calendrier.length)))+'</b><p class="note">'
    +(E.phase==='inter'?'Nouvelle saison : '+quand(hq.reprise)+'<br>Le mercato de fin de saison est ouvert (Mon club › Marché) et chacun choisit son sponsor.'
      :(mercatoAHeure()?'Clôture du mercato : '+quand(hq.mercato)+'<br>':L.etape==='mercato'?'':'Mercato clos. ')+'Prochain match : '+quand(hq.match))+'</p>'
    +(!pa&&moi0Blanc(E)?'<p style="margin:8px 0 0"><b>Journée blanche pour votre club</b></p>':'')+(pa?'<p style="margin:8px 0 0"><b>'+(pa.amical?'Match amical : ':pa.coupe?'Coupe : ':'')+(pa.dom?'Vous recevez ':'Vous vous déplacez chez ')+esc(pa.adv.nom)+'</b>'+(pa.adv.humain?' ('+esc(pa.adv.pseudo||'un ami')+')':pa.adv.invite?' (club invité)':' (ordinateur)')+'</p>':'')+'</div>';
  const cl=classement(E);
  h+='<div class="panneau"><b>Classement</b><table class="comptes lg-class">'+cl.map((T,k)=>'<tr'+(moi&&T.id===moi.id?' class="moi"':'')+'><td>'+(k+1)+'. '+esc(T.court)+(T.humain?'':' <small>(ordinateur)</small>')+'</td><td>'+T.j+' j · '+T.g+' v '+T.n+' n '+T.p+' d · '+T.bp+'–'+T.bc+'</td><td><b>'+T.pts+' pts</b></td></tr>').join('')+'</table></div>';
  const C=LG.gaz&&LG.gaz.commune;
  if(E.po&&!E.fini&&E.po.tour<3){const P=E.po,nm=id=>E.teams[id]?E.teams[id].court:'?';h+='<div class="panneau"><b>La Semaine du Gourdin · '+(P.tour===1?'premier tour':'dernier tour')+'</b><p class="note" style="margin-top:4px">'+(P.matchs||[]).map(m=>'<small>'+esc(m.lab)+'</small> : '+esc(nm(m.dom))+' – '+esc(nm(m.ext))).join('<br>')+'</p><p class="note">Le classement de la saison ne bouge plus : le premier garde le Bol de Bois. Ici, on joue le titre de champion de la Semaine du Gourdin, et la Coupe de la Cuillère.</p></div>'}
  if(C)h+='<div class="panneau"><b>'+(C.amical?'Match amical (il ne comptait pas)':C.po&&C.jour>E.po?.debut?'Semaine du Gourdin (derniers résultats)':'Derniers résultats ('+(C.coupeJ?'coupe, '+C.coupeJ.tour.toLowerCase():'journée '+C.jour)+')')+'</b><table class="comptes lg-class">'+C.matchs.map(m=>'<tr'+(moi&&(m.dom===moi.id||m.ext===moi.id)?' class="moi"':'')+'><td>'+esc(m.nomDom)+'</td><td><b>'+m.score[0]+' – '+m.score[1]+(m.tab?' <small>('+m.tab[0]+'–'+m.tab[1]+')</small>':'')+'</b></td><td>'+esc(m.nomExt)+'</td></tr>').join('')+'</table><button class="discret or" data-l="onglet" data-v="matchs">Lire le récit de tous les matchs</button></div>';
  if(E.coupe&&E.coupe.tours&&E.coupe.tours.length){const t=E.coupe.tours[E.coupe.tours.length-1];h+='<div class="panneau"><b>Coupe du Gourdin · '+esc(t.nom)+'</b><p class="note" style="margin-top:4px">'+t.matchs.map(m=>esc(m.a)+' '+m.score[0]+' – '+m.score[1]+' '+esc(m.b)+(m.tab?' (t.a.b. '+m.tab[0]+'–'+m.tab[1]+')':'')).join('<br>')+(E.coupe.vainqueurNom?'<br><b>Vainqueur : '+esc(E.coupe.vainqueurNom)+'</b>':'')+'</p></div>'}
  return h;
}
const sel=(cle,options,val,extra)=>'<select data-sel="'+cle+'"'+(extra||'')+'>'+options.map(([v,l])=>'<option value="'+esc(String(v))+'"'+(String(v)===String(val===null||val===undefined?'':val)?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>';
/* 18/12 (MAJ inter saison 1-2) : le grand mercato de mi-saison, côté appli (même calcul que jourGrandMercato, ligue.js n'est pas chargé ici) */
const jourGMCli=()=>{const E=LG.L.etat,r=regLigue(),n=(E.calendrier||[]).length,j=+r.jourGM;return Math.min(Math.max(1,Number.isInteger(j)&&j>0?j:Math.floor(n/2)),Math.max(1,n-1))};
const grandCli=()=>{const E=LG.L&&LG.L.etat;return!!E&&E.phase==='saison'&&!E.fini&&!E.po&&!jourCoupe(E)&&(E.jour||0)===jourGMCli()};
const marcheQuotCli=()=>!!regLigue().marcheQuotidien;
function texteMarcheFerme(){const E=LG.L.etat,j=jourGMCli(),r=regLigue(),nj=r.joursGM||3;
  return E.phase==='saison'&&(E.jour||0)<j?'Marché commun fermé jusqu\'au <b>grand mercato de mi-saison</b> (après la journée '+j+', '+nj+' jour'+(nj>1?'s':'')+'). D\'ici là : offres privées, chineur, échanges et prêts.'
    :'Marché commun fermé jusqu\'à l\'<b>intersaison</b>. D\'ici là : offres privées, chineur, échanges et prêts.'}
/* les échanges entre amis (gestes echPropose / echRepond, ligue.js) */
/* 24/12 : les propositions qui me concernent viennent de MA vue (vueClub.propEch) ; la copie publique de la ligue n'en contient aucune */
function mesEch(){return(LG.vue&&Array.isArray(LG.vue.propEch)?LG.vue.propEch:(LG.L&&LG.L.etat&&LG.L.etat.propEch))||[]}
function vueEchangesAmis(moi){const E=LG.L.etat,P=mesEch(),T=E.teams||[];LG.ech=LG.ech||{vers:null,donne:[],recoit:[],po:0};const f=LG.ech,pretOk=E.phase==='saison'&&!E.fini;if(!pretOk)f.pret=0;
  const amis=T.filter(X=>X.humain&&X.id!==moi.id);if(f.vers===null&&amis.length)f.vers=amis[0].id;const B=T[f.vers];
  const l=x=>x&&x.length?x.map(esc).join(', '):'rien';const poTxt=(e,pourMoi)=>e.po?(e.po>0===(e.de===moi.id)?' + '+Math.abs(e.po)+' po de '+(e.de===moi.id?'votre part':'leur part'):' + '+Math.abs(e.po)+' po de '+(e.de===moi.id?'leur part':'votre part')):'';
  const duree=n=>n>=99?'jusqu\'à la fin de la saison':'pour '+n+' journées',enF=e=>e.po&&e.fois>1?' (en '+e.fois+' fois)':'';
  let h='<div class="panneau lg-ech"><b>Échanges et prêts entre amis</b><p class="note" style="margin-top:4px">Un joueur contre un autre, contre des po, ou les deux ; la proposition est valable 3 journées '+(typeof qm==='function'?qm('Il accepte ou refuse. Un prêt est un échange qui s\'annule tout seul à la fin : pendant ce temps, l\'emprunteur fait jouer le joueur et paie son salaire. Les légendes des copains ne bougent pas.'):'')+(grandCli()?' <b>C\'est le grand mercato : le meilleur moment pour négocier !</b>':'')+'</p></div>';
  /* 01/01 (Juju) : les prêts en cours et les versements */
  const pr=(E.prets||[]).filter(x=>x.de===moi.id||x.vers===moi.id),det=(LG.vue&&LG.vue.dettesP)||[],nomC=id=>esc((T[id]||{}).court||'?');
  if(pr.length||det.length)h+='<div class="panneau lg-prets"><b>En cours</b>'+pr.map(x=>'<p style="margin:6px 0"><b>'+esc(x.nom)+'</b> : '+(x.de===moi.id?'prêté à '+nomC(x.vers):'prêté par '+nomC(x.de))+', '+(x.reste>=99?'jusqu\'à la fin de la saison':'encore '+pl(x.reste,'journée'))+'.</p>').join('')
    +det.map(d=>'<p style="margin:6px 0">'+(d.par===moi.id?'Vous devez encore <b>'+d.du+' po</b> à '+nomC(d.a):nomC(d.par)+' vous doit encore <b>'+d.du+' po</b>')+', en '+pl(d.nb,'versement')+', un par journée.</p>').join('')+'</div>';
  const rec=P.filter(e=>e.vers===moi.id),env=P.filter(e=>e.de===moi.id);
  if(rec.length)h+='<div class="panneau"><b>On vous propose</b>'+rec.map(e=>'<p style="margin:6px 0"><b>'+esc((T[e.de]||{}).court||'?')+'</b>'+(e.pret?' (<b>prêt</b> '+duree(e.pret)+')':'')+' : vous recevez '+l(e.noms.donne)+' contre '+l(e.noms.recoit)+poTxt(e)+enF(e)+'.</p><div class="ligne-boutons"><button class="discret or" data-l="echRep" data-v="oui" data-id="'+esc(e.id)+'">Accepter</button><button class="discret" data-l="echRep" data-v="non" data-id="'+esc(e.id)+'">Refuser</button></div>').join('')+'</div>';
  if(env.length)h+='<div class="panneau"><b>Vos propositions</b>'+env.map(e=>'<p style="margin:6px 0">À <b>'+esc((T[e.vers]||{}).court||'?')+'</b>'+(e.pret?' (<b>prêt</b> '+duree(e.pret)+')':'')+' : '+l(e.noms.donne)+' contre '+l(e.noms.recoit)+poTxt(e)+enF(e)+'. <button class="discret" data-l="echRep" data-v="annule" data-id="'+esc(e.id)+'">Annuler</button></p>').join('')+'</div>';
  if(!amis.length)return h+'<div class="panneau">Aucun autre ami dans la ligue.</div>';
  const btn=(p,k,on)=>'<button class="coh'+(on?' on':'')+'" data-l="'+k+'" data-id="'+p.id+'" aria-pressed="'+on+'"><span>'+esc(p.nom)+'</span><small>'+esc(POSTES[p.poste]?POSTES[p.poste].court:p.poste)+(typeof notePoste==='function'?' · '+notePoste(p):'')+'</small></button>';
  const mes=moi.joueurs.filter(p=>!p.mort&&!p.pret&&!p.loc&&!p.ami&&!p.krom&&!p.temp),leurs=B?B.joueurs.filter(p=>!p.mort&&!p.pret&&!p.loc&&!p.ami&&!p.krom&&!p.temp):[];
  const V1=f.pret?['Vous prêtez','Vous empruntez']:['Vous donnez','Vous recevez'],po0=Math.abs(f.po||0),po1=Math.ceil(po0/(f.fois||1));
  h+='<div class="panneau lg-prop"><b>Nouvelle proposition</b><div class="sous ech-type" role="tablist"><button role="tab" data-l="echType" data-v="0" aria-selected="'+!f.pret+'">Échange définitif</button><button role="tab" data-l="echType" data-v="4" aria-selected="'+!!f.pret+'"'+(pretOk?'':' disabled')+'>Prêt</button></div>'+(f.pret?'<label class="lg-mini large">Durée'+sel('ech:pret',[[2,'2 journées'],[4,'4 journées'],[6,'6 journées'],[99,'Jusqu\'à la fin de la saison']],f.pret)+'</label>':'')+'<label class="lg-mini large">Avec'+sel('ech:vers',amis.map(X=>[X.id,X.nom]),f.vers)+'</label>'
    +'<span class="lab">'+V1[0]+' (3 au plus)</span><div class="coh-liste">'+mes.map(p=>btn(p,'echDonne',f.donne.includes(p.id))).join('')+'</div>'
    +'<span class="lab">'+V1[1]+' (3 au plus)</span><div class="coh-liste">'+leurs.map(p=>btn(p,'echRecoit',f.recoit.includes(p.id))).join('')+'</div>'
    +'<div class="ech-po"><label class="lg-mini">Qui paie'+sel('ech:sens',[[0,'Personne'],[1,'Vous'],[-1,'Lui']],f.po>0?1:f.po<0?-1:(f.sens||0))+'</label>'
    +(f.po||f.sens?'<label class="lg-mini">Combien de po<input type="number" inputmode="numeric" data-ech="po" min="0" max="500" step="5" value="'+po0+'"></label><label class="lg-mini">En combien de fois'+sel('ech:fois',[[1,'En une fois'],[2,'2 fois'],[3,'3 fois'],[4,'4 fois'],[5,'5 fois']],f.fois||1)+'</label>':'')+'</div>'
    +(f.po&&f.fois>1?'<p class="note">'+po1+' po tout de suite, puis un versement par journée.</p>':'')
    +'<div class="actions"><button class="discret or" data-l="echEnvoyer"'+(LG.occupe||!(f.donne.length||f.recoit.length)?' disabled':'')+'>'+(f.pret?'Proposer le prêt':'Proposer l\'échange')+'</button></div></div>';
  return h}
/* 28/12 : les offres du chineur déjà regardées (par ligue, sur cet appareil) */
const cleOffres=()=>'wb-offres-vues:'+LG.id;
function offresPasVues(L){let v=[];try{v=JSON.parse(localStorage.getItem(cleOffres())||'[]')}catch(e){}return L.filter(p=>!v.includes(p.id)).length}
function noterOffresVues(L){try{localStorage.setItem(cleOffres(),JSON.stringify(L.map(p=>p.id)))}catch(e){}}
function vueMercato(){
  const L=LG.L,E=L.etat,moi=monEquipe();if(!moi)return'';
  const lot=(LG.vue&&LG.vue.marche)||[],ouvert=!!(E.encheres&&E.encheres.tour)&&lot.length>0;
  const mv=lot.filter(p=>LG.mises[p.id]!==undefined),nb=mv.length,total=mv.reduce((s,p)=>s+LG.mises[p.id],0); /* 26/12 : une mise sur un joueur retiré du marché ne compte plus */
  const priv=(moi.gest&&moi.gest.marcheP)||[];
  const nEch=mesEch().filter(e=>e.vers===moi.id).length;
  /* 25/12 (simplification, Juju) : trois portes seulement : Le mercato (marché commun, grand mercato, ventes, échanges entre amis), Le chineur (offres privées, foire de la relève comprise), Les espoirs (draft d'intersaison) */
  const porte=LG.mercOng==='prive'?'prive':LG.mercOng==='esp'?'esp':'ench',eE=typeof espoirsEtat==='function'&&S&&S.enLigue?espoirsEtat():null;
  let h='<div class="sous lg-merc portes" role="tablist"><button role="tab" data-l="mercOng" data-v="ench" aria-selected="'+(porte==='ench')+'">Le mercato'+(nEch?' <i>'+nEch+'</i>':'')+'</button><button role="tab" data-l="mercOng" data-v="prive" aria-selected="'+(porte==='prive')+'">Le chineur'+(priv.length?' <i>'+priv.length+'</i>':'')+'</button><button role="tab" data-l="mercOng" data-v="esp" aria-selected="'+(porte==='esp')+'">Les espoirs'+(eE&&!eE.n&&!eE.passe?' <i>!</i>':'')+'</button></div>';
  if(porte==='prive'){noterOffresVues(priv);return h+vueOffres(moi,priv)}
  if(porte==='esp')return h+(typeof porteEspoirs==='function'&&S&&S.enLigue?porteEspoirs():'<div class="panneau">La draft des espoirs a lieu à chaque intersaison.</div>');
  if(LG.mercOng==='ech')return h+'<p class="note" style="margin:0 0 8px"><button class="lien" data-l="mercOng" data-v="ench">‹ Le mercato</button></p>'+vueEchangesAmis(moi);
  if(typeof ueMarche==='function'&&UN_ECRAN&&S&&S.enLigue){const jg=jourGMCli(),ferme=E.phase==='saison'&&!marcheQuotCli(); /* 02/01 : une ligne d'état, une rangée de boutons, la liste */
    return h+ueMarche(ouvert?lot:null,p=>lgCarteOuLigne(p,moi,'ench'),moiT(),{plus:'<button class="discret" data-l="mercOng" data-v="ech">Échanges et prêts'+(nEch?' <i>'+nEch+'</i>':'')+'</button>',
      etat:'<p class="mk-e">'+(ouvert?'<b>Ouvert</b> jusqu\'à '+quand(L.echeance)+' · '+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+' places · '+pl(nb,'mise')+(nb?' ('+total+' po)':'')+' '+qm('Mises secrètes : le plus offrant paie la 2e offre + 1 po. Touchez une ligne pour voir le joueur et miser.')
        :'<b>Fermé</b>. '+(ferme?'Il rouvre '+((E.jour||0)<jg?'après la journée '+jg:'à l\'intersaison'):'Il rouvre après le prochain match')+'. '+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+' places.')+'</p>'})
      +(!ouvert&&!venteListe&&E.mercato&&E.mercato.ventes.length?'<div class="panneau"><b>Dernier mercato</b><p class="note" style="margin-top:4px">'+E.mercato.ventes.map(v=>esc(v.nom)+' → '+esc(v.clubNom)+', '+v.prix+' po').join('<br>')+'</p></div>':'')}
  if(ouvert&&grandCli())h+='<div class="panneau lg-grand"><b>Le grand mercato de mi-saison</b><p class="note" style="margin-top:4px">La seule grande fenêtre de la saison : beaucoup de joueurs aux enchères, les joueurs mis en vente par les clubs, et le bon moment pour les <button class="lien" data-l="mercOng" data-v="ech">échanges et prêts entre amis</button>. Ensuite, le marché commun ferme jusqu\'à l\'intersaison.</p></div>';
  h+=uneEtapeCli()?(L.phase==='saison'&&L.etape==='mercato'?'<p class="note lg-ou-valider">'+(marcheFermeCli()?'Quand votre équipe est prête : bouton « Mon équipe est prête »':'Quand vos mises et votre équipe sont prêtes : bouton « Mercato et équipe prêts »')+', dans Mon club, onglet Match.</p>':''):blocValider('mercato'); /* 15/12 (Juju) : un seul bouton de validation, dans l'onglet Match */
  h+='<div class="panneau lg-etat"><b>'+(ouvert?'Mercato ouvert':'Mercato fermé')+'</b><p class="note">'+(ouvert?'Clôture : '+quand(L.echeance):(E.phase==='saison'&&!marcheQuotCli()?texteMarcheFerme():'Le marché rouvre après le prochain match, avec de nouveaux joueurs.'))+'</p>'
    +'<div class="lg-chiffres"><span><b class="num">'+moi.or+' po</b>en caisse</span><span><b class="num">'+fmtPlaces(effPlaces(moi))+' / '+MAX_EFFECTIF+'</b>places</span><span><b class="num">'+nb+'</b>'+(nb>1?'mises':'mise')+' ('+total+' po)</span></div>'
    +(ouvert?'<p class="note">Mises secrètes : le plus offrant paie la 2e offre + 1 po '+(typeof qm==='function'?qm('Comme à la draft. Les notes sont celles que voit votre chineur : sans chineur, elles sont approximatives. Un club à moins de 6 joueurs reçoit en plus un jeune de son centre de formation.'):'')+'</p>':'')+'</div>';
  if(typeof blocVendreMarche==='function'&&window.LigueSolo&&S&&S.enLigue)h+=blocVendreMarche(moiT());
  h+='<div class="panneau lg-ech-porte"><div class="vendre-tete"><div>'+(nEch?'<p class="note">'+pl(nEch,'proposition reçue','propositions reçues')+'.</p>':'')+'</div><button class="discret or" data-l="mercOng" data-v="ech">Échanges et prêts entre amis'+(nEch?' <i>'+nEch+'</i>':'')+'</button></div></div>'; /* 25/12 : les échanges sont dans « Le mercato » */ /* 23/12 (Juju) : vendre depuis le marché, un ami ne trouvait pas la vente */
  if(ouvert)h+='<p class="note lg-ench-t">Touchez une ligne pour voir le joueur et miser.</p>';
  if(ouvert)h+=panneauFiltres(lot)+'<div class="effectif lg-vivier">'+listeFiltree(lot,p=>lgCarteOuLigne(p,moi,'ench'),moi)+'</div>'; /* 28/12 : les mêmes filtres qu'en solo */
  const M=E.mercato;
  if(M&&(M.ventes.length||M.jeunes.length))h+='<div class="panneau" style="margin-top:12px"><b>Dernier mercato</b><p class="note" style="margin-top:4px">'+M.ventes.map(v=>esc(v.nom)+' ('+POSTES[v.poste].court+') → '+esc(v.clubNom)+' pour '+v.prix+' po'+(v.second?' <small>(devant '+esc(v.second.clubNom)+')</small>':'')).concat(M.jeunes.map(j=>esc(j.nom)+' rejoint '+esc((E.teams[j.club]||{}).court||'')+' (centre de formation)')).join('<br>')+'</p></div>';
  else if(!ouvert)h+='<div class="panneau">Aucune recrue au dernier mercato.</div>';
  return h;
}
/* ---------- « Comme en solo » : en ligue, mon club s'affiche avec tous les écrans du jeu solo ----------
   On fabrique un état de la même forme qu'une partie solo (mon club en n° 0, ma gestion rangée dans S) à partir de ce que
   le serveur me montre. Les écrans des fichiers jeu-*.js fonctionnent alors tels quels. Ce qui change :
   - mes réglages de match (composition, entraînement, consigne…) sont envoyés au serveur à chaque changement ;
   - ce qui touche à la caisse ou à l'effectif (stade, staff, sponsor, soins, renvoi…) est demandé au serveur ;
   - le marché est remplacé par les enchères ; le match se joue à l'heure prévue, pas au bouton. */
const cleDeuil=d=>LG.id+':'+d.saison+':'+d.jour+':'+d.nom;
function deuilsVus(){try{return JSON.parse(localStorage.getItem('woodbowl-deuils')||'[]')}catch(e){return[]}}
function noterDeuilVu(d){const v=deuilsVus();const k=cleDeuil(d);if(!v.includes(k)){v.push(k);try{localStorage.setItem('woodbowl-deuils',JSON.stringify(v.slice(-80)))}catch(e){}}}
function construireSolo(){
  const L=LG.L,club0=monEquipe();if(!L||!club0||!L.etat||L.etat.draft)return null;
  const E=JSON.parse(JSON.stringify(L.etat)),club=JSON.parse(JSON.stringify(club0)),k=club.id,g=club.gest||{};
  const perm=id=>id===k?0:id===0?k:id;
  E.teams[k]=club;
  E.teams.forEach(T=>{if(T.id!==k){T.enLigueHumain=!!T.humain;if(T.humain)T.rep='Le club de '+(T.pseudo||'un ami')+'.';T.humain=false;if(!T.ia)T.ia={brutal:.2,prudent:.2,pot:.1,focus:'v'};if(T.or===undefined)T.or=0;if(!T.rep)T.rep='';T.joueurs.forEach(p=>{if(p.titulaire===undefined)p.titulaire=false})}});
  const t0=E.teams[0];E.teams[0]=E.teams[k];E.teams[k]=t0;E.teams.forEach((T,i)=>{T.id=i});if(E.reliques&&E.reliques.liste)E.reliques.liste.forEach(r=>{r.club=perm(r.club)}); /* LABO (15/12) : les reliques suivent la permutation des clubs */
  E.calendrier=(E.calendrier||[]).map(j=>j.map(m=>m.map(perm)));
  E.histCal=(E.hist||[]).map(h=>({s:h.s,j:h.j,d:perm(h.d),e:perm(h.e),sc:h.sc,o:h.o})); /* les scores de toutes les journées, dans la numérotation de mon écran */
  if(typeof amicalAVenir==='function'&&amicalAVenir(Object.assign({},E,{enLigue:true}))&&E.calendrier.length)E.amicalCal=E.calendrier[E.calendrier.length-1].map(m=>m.slice()); /* l'adversaire de l'amical, sans toucher au vrai calendrier */
  if(E.classFinal)E.classFinal=E.classFinal.map(x=>x&&typeof x==='object'?Object.assign({},x,{id:perm(x.id)}):perm(x)); /* 26/12 (Juju) : les lignes du classement final sont des objets : leurs numéros n'étaient pas traduits (les pièces de Krom du club n° 0 s'affichaient sur la ligne de chaque ami) */
  if(LG.vue&&LG.vue.maPrime!=null)(E.primes||[]).forEach(x=>{if(x.cible===LG.vue.maPrime)x.par=0}); /* 24/12 : ma prime (avis de recherche) vient de ma vue : la copie publique ne dit pas qui l'a posée */
  if(E.draftE){E.draftE.ordre=(E.draftE.ordre||[]).map(perm);(E.draftE.faits||[]).forEach(f=>{f.club=perm(f.club)});E.draftE.listes={};{const w=mesVoeux();if(w!==undefined)E.draftE.monVoeu=w}if(E.draftE.monVoeu)E.draftE.listes[0]=E.draftE.monVoeu} /* 18/12 : la draft des espoirs, dans ma numérotation */
  if(E.bonnet&&E.bonnet.club!=null)E.bonnet=Object.assign({},E.bonnet,{club:perm(E.bonnet.club)}); /* LABO 10/10 (t2) : le bonnet d'âne au classement de Mon club */
  /* LABO (13/12, lot 4) : déclarations et pactes, dans la numérotation de mon écran */
  if(E.decl){const D={};Object.entries(E.decl).forEach(([j,o])=>{D[j]={};Object.entries(o||{}).forEach(([id,d])=>{D[j][perm(+id)]=d})});E.decl=D}
  (E.pactes||[]).forEach(x=>{x.a=perm(x.a);x.b=perm(x.b);if(x.traitres)x.traitres=x.traitres.map(perm)});
  /* 18/12 : la Semaine du Gourdin (playoffs) suit aussi la numérotation de mon écran (onglet Coupe et gazette montraient le mauvais match / le mauvais score) */
  if(E.po){const P=E.po=JSON.parse(JSON.stringify(E.po)),pm=m=>{['dom','ext','v','p'].forEach(c=>{if(m[c]!=null)m[c]=perm(m[c])})};if(P.cl)P.cl=P.cl.map(perm);(P.matchs||[]).forEach(pm);(P.res||[]).forEach(pm);if(P.fin)['champion','finaliste','bronze','cuillere'].forEach(c=>{if(P.fin[c]!=null)P.fin[c]=perm(P.fin[c])})}
  if(E.lanterne&&E.lanterne.club!=null)E.lanterne=Object.assign({},E.lanterne,{club:perm(E.lanterne.club)});
  if(E.coupe){E.coupe.tableau=E.coupe.tableau.map(t=>t.map(perm));E.coupe.tours.forEach(t=>t.matchs.forEach(m=>{m.ida=perm(m.ida);m.idb=perm(m.idb);m.v=perm(m.v);m.moi=m.ida===0||m.idb===0}))}
  (E.fame||[]).forEach(f=>{if(f.cid!==undefined)f.moi=f.cid===k});(E.morts||[]).forEach(m=>{if(m.cid!==undefined)m.moi=m.cid===k});
  /* ma gestion, rangée comme en solo */
  const c=g.choix||{},o=LG.ordres;
  E.choix={consigne:(o&&o.consigne)||c.consigne||'normal',tactique:(o&&o.tactique)||c.tactique||'equilibre',pot:!!(o&&o.pot),prime:!!(o&&o.prime),marque:(o&&o.marque)||null,marqueur:(o&&o.marqueur)||null,ordres:Object.assign({},(o&&o.ordres)||{}),coupeRot:!!(o&&o.coupeRot),mt:(o&&o.mt)||c.mt||null,sig:JSON.parse(JSON.stringify((o&&o.sig)||c.sig||{}))}; /* les gestes de la signature (contrats des Ombres…) survivent au rafraîchissement */
  E.danger=Object.assign({},(o&&o.danger)||g.danger||{});
  E.regP=registreDe(Object.assign({},g)).slice(); /* 18/12 : mon registre des pronostics (Club → Le club) ; 21/12 : g.regP (avant g.pronos, partagé avec la taverne) */
  E.murmure=g.murmure||null; /* 19/12 : le crâne murmure (don du Casque de Krom) : le serveur ne l'envoie qu'au détenteur */
  E.entrMode=(o&&o.entrMode)||g.entrMode||'conseil';
  E.entrProg=(o&&o.entrProg)||g.entrProg||null;E.entrProt=o&&('entrProt' in o)?o.entrProt:(g.entrProt||null); /* 25/12 : le programme de la semaine */
  E.permanentes=(o&&o.perm!==undefined?o.perm:g.permanentes)||null;if(E.permanentes)E.permanentes=JSON.parse(JSON.stringify(E.permanentes)); /* 18/12 : mes consignes permanentes */
  E.rapport=g.rapport?Object.assign({},g.rapport,{adv:perm(g.rapport.adv)}):null;
  E.evt=g.evt?Object.assign({},g.evt):null;if(E.evt&&E.evt.de!==undefined)E.evt.de=perm(E.evt.de);
  E.vest=g.vest?Object.assign({},g.vest):null;if(E.vest&&E.vest.de!==undefined)E.vest.de=perm(E.vest.de);E.vestEcho=g.vestEcho||[];E.barnabus=g.barnabus||[];E.album=g.album||{};E.ambChoix=g.ambChoix||null;E.ambition=g.ambition||null;E.ambBilan=g.ambBilan||null;
  E.brasAnnonce=g.brasAnnonce||null; /* 21/12 : l'annonce du brassard */  E.bienvenue=g.bienvenue||null;E.virements=g.virements||null;E.cadeaux=g.cadeaux||null;E.bonStage=g.bonStage|0; /* 24/12 : le cadeau du commissaire et le bon de stage */ /* 21/12 : les virements du commissaire */ /* 19/12 : le mot de bienvenue du repreneur */E.presNon=!!g.presNon;E.presN=g.presN||0;E.president=g.president||null;E.presAvert=g.presAvert||null; /* LABO 10/10 (t3) : le président (encadrement et stade seulement en ligue) */
  E.sponsor=g.sponsor||null;E.offresSponsor=g.offresSponsor||[];E.candidats=g.candidats||{prep:[],chin:[],strat:[]};
  E.mission=g.mission||null;E.attente=g.attente||null;E.potS=g.potS||null;E.courrierJ=g.courrierJ;E.pacteChaos=g.pacteChaos||null;E.pari=g.pari||null;E.pronos=g.pronos&&!Array.isArray(g.pronos)?g.pronos:null;E.devin=g.devin||null;E.parisGain=g.parisGain||0;E.signaux=undefined; /* LABO (13/12) : la mission de rachat */
  E.histOr=g.histOr||[];E.objPres=g.objPres||null;E.plumes=!!g.plumes;E.titres=g.titres||0;E.coupes=g.coupes||0;E.prets=g.prets||null;
  const vus=deuilsVus();E.deuils=(g.deuils||[]).map(d=>Object.assign({},d,{vu:d.vu||d.fun||vus.includes(cleDeuil(d))}));
  E.inter=g.inter?JSON.parse(JSON.stringify(g.inter)):null;
  if(E.inter){(E.inter.recues||[]).forEach(x=>{if(x.de!==undefined)x.de=perm(x.de)});(E.inter.arrivees||[]).forEach(a=>{if(a.de!==undefined)a.de=perm(a.de)});if(LG.ecoute)E.inter.ecoute=true}
  const moi=E.teams[0];delete moi.gest;moi.liste=moi.liste||[];
  /* mes ordres déjà envoyés pour cette journée : composition, ordre du banc, entraînement */
  if(o&&Array.isArray(o.titulaires)){
    const banc=Array.isArray(o.banc)?o.banc:[];const res=Array.isArray(o.reserve)?o.reserve:[];const rang=p=>o.titulaires.includes(p.id)?o.titulaires.indexOf(p.id)-100:banc.indexOf(p.id)>=0?banc.indexOf(p.id):res.indexOf(p.id)>=0?50+res.indexOf(p.id):99; /* 27/12 : o.ordre = l'ordre exact du club sur l'appareil (avant : un joueur sorti repassait derrière la réserve au rafraîchissement, le banc changeait d'ordre) */ /* 21/12 : la réserve garde son ordre (avant : mêlée à la tribune au rafraîchissement) */
    moi.joueurs.forEach(p=>{p.titulaire=o.titulaires.includes(p.id);delete p.auBanc;if(Array.isArray(o.reserve)){if(!p.titulaire&&o.reserve.includes(p.id))p.reserve=true;else delete p.reserve}if(!p.titulaire&&!p.reserve&&!banc.includes(p.id))p.auBanc=true;if(o.entr&&o.entr[p.id]&&ENTR[o.entr[p.id]])p.entr=o.entr[p.id]});
    moi.joueurs=rangerSelon(moi.joueurs,o.ordre)||moi.joueurs.map((p,i)=>[p,i]).sort((a,b)=>rang(a[0])-rang(b[0])||a[1]-b[1]).map(x=>x[0]);moi.ordreLibre=!!o.libre;if(Number.isInteger(o.cap)&&moi.joueurs.some(p=>p.id===o.cap)){if(o.cap!==moi.brassard||!moi.brasChoisi){moi.brassard=o.cap;moi.brasChoisi=true;if(!(moi.brasVus||[]).includes(o.cap))(moi.brasVus=moi.brasVus||[]).push(o.cap)}} /* 21/12 : mon capitaine déjà envoyé */
  }
  E.gazettes=(LG.gazettes||[]).slice();E.marche=[];E.opts={};E.multi=false;E.enLigue=true;E.monIndex=k;E.div=4;E.divMax=4;E.v=3;
  try{if(E.entrMode!=='prog'&&typeof entrProteger==='function')entrProteger(E,moi)}catch(e){} /* 25/12 (ateliers) : mon protégé, tel que je viens de l'envoyer (le serveur ne le marque qu'en appliquant les ordres) */
  E.vus=E.vus||[];E.morts=E.morts||[];E.fame=E.fame||[];
  /* LABO : le serveur n'envoie que les notes cachées déjà dévoilées ; les autres valent « correct » (57) dans les calculs de l'appli, sans jamais s'afficher */
  (function remplir(o,d){if(!o||typeof o!=='object'||d>8)return;if(Array.isArray(o)){o.forEach(x=>remplir(x,d+1));return}
    if(o.h&&typeof o.h==='object'&&o.nom!==undefined){CACHE_IDS.forEach(k=>{if(typeof o.h[k]!=='number')o.h[k]=57})}
    Object.keys(o).forEach(k=>{if(k!=='h')remplir(o[k],d+1)})})(E,0);
  return E;
}
function contenuDepuisSolo(){
  const moi=S.teams[0],c=S.choix,entr={};moi.joueurs.forEach(p=>{entr[p.id]=p.entr});
  const capO=moi.brasChoisi&&Number.isInteger(moi.brassard)?moi.brassard:undefined; /* 21/12 : le capitaine choisi (en tête des titulaires) */
  return{cap:capO,libre:!!moi.ordreLibre,ordre:moi.joueurs.filter(p=>!p.temp).map(p=>p.id),titulaires:(L=>{const i=L.indexOf(capO);if(i>0)L.unshift(L.splice(i,1)[0]);return L})(moi.joueurs.filter(p=>p.titulaire).map(p=>p.id)),banc:moi.joueurs.filter(p=>!p.titulaire&&!p.auBanc&&!p.reserve).map(p=>p.id),reserve:moi.joueurs.filter(p=>p.reserve&&!p.titulaire).map(p=>p.id),entr,
    consigne:c.consigne,tactique:c.tactique||'equilibre',pot:!!c.pot,prime:!!(G(S,moi).choix||{}).prime /* Labo 10/10 (t6) : lu par appliquerOrdres */,marque:c.marque||null,marqueur:c.marqueur||null,ordres:c.ordres||{},coupeRot:!!c.coupeRot,mt:c.mt||null,danger:S.danger||{},sig:c.sig||{},entrMode:S.entrMode||'conseil',entrProg:S.entrProg||undefined,entrProt:S.entrProt||null,perm:S.permanentes?{plan:S.permanentes.plan||null,regles:(S.permanentes.regles||[]).filter(x=>x.si&&x.alors),consigne:S.permanentes.consigne||null,rotation:S.permanentes.rotation!==false}:null /* 18/12 : consignes permanentes */};
}
function reconstruire(){
  const E=construireSolo();if(!E){if(enClub())sortirClub();return}
  const avantG=S&&S.gazettes?S.gazettes.length+':'+JSON.stringify((S.gazettes[S.gazettes.length-1]||{}).jour):null;
  /* 21/12 : ce que l'appareil calcule lui-même et que le serveur ne garde pas survit au rafraîchissement (avant : les joueurs proposés en prêt d'urgence changeaient à chaque fois) */
  if(S&&S.enLigue){const g0=S.prets;if(!E.prets&&g0&&g0.saison===E.saison&&g0.jour===E.jour+(jourCoupe(E)?.5:0))E.prets=g0}
  S=courant(E);partieId=null;
  try{if(typeof verifierMedailles==='function')verifierMedailles()}catch(e){} /* 18/12 : les médailles de manager se débloquent aussi en ligue (avant : seulement en solo) */
  const apresG=S.gazettes?S.gazettes.length+':'+JSON.stringify((S.gazettes[S.gazettes.length-1]||{}).jour):null;
  if(avantG!==null&&avantG!==apresG&&typeof pageG!=='undefined'){numero=-1;pageG=0}
  /* LABO : le dernier match pas encore vu se rejoue en direct à l'ouverture du club.
     La première ouverture sur un appareil ne rejoue rien (on ne tombe pas dans un vieux match) ; ensuite, chaque nouveau match est montré une fois. */
  try{if(typeof lancerDirect==='function'){const k='wb-direct-vu-'+LG.id,g=S.gazettes&&S.gazettes[S.gazettes.length-1],cle=g?cleGaz(g)+(g.amical?'a':''):'aucun';
    const avant=localStorage.getItem(k);
    if(!localStorage.getItem(k+'-init')){localStorage.setItem(k+'-init','1');localStorage.setItem(k,cle)}
    else if(g&&avant!==cle){localStorage.setItem(k,cle);
      /* LABO : l'après-match (niveau de maîtrise gagné, bilan d'entraînement), par rapport à ce que cet appareil avait vu la dernière fois */
      try{const o=JSON.parse(localStorage.getItem('wb-snap-'+LG.id)||'null');if(o&&typeof apresMatch==='function')apresMatch(o);if(o&&o.ent&&typeof entAvant!=='undefined')entAvant=o.ent}catch(e){} /* LABO 10/10 (t5) : l'en-tête d'avant le match pendant le direct */
      /* combien de matchs depuis le dernier vu sur cet appareil */
      const cles=S.gazettes.map(x=>x.saison+'-'+x.jour+(x.amical?'a':''));const i=cles.indexOf(avant);const manques=i>=0?S.gazettes.slice(i+1).filter(x=>x.article).length:avant==='aucun'?S.gazettes.filter(x=>x.article).length:0;
      /* à la fin du direct (ou si on le passe), on arrive sur la gazette de ce match, à la une */
      /* l'appli était ouverte sur le club quand le match est tombé : petit compte à rebours avant le coup d'envoi */
      const live=avantG!==null&&avantG!==apresG&&manques<=1;
      lancerDirect(g,()=>{vue='gazette';numero=-1;pageG=0;window.scrollTo(0,0)},manques,live)}}}catch(e){}
  if(deuil&&!(S.deuils||[]).some(d=>!d.vu))deuil=null;
  if(!deuil&&(S.deuils||[]).some(d=>!d.vu))deuilSuivant();
  if(LG.L.phase==='saison'&&!LG.ordres)synchroniser(true); /* ouvrir son club vaut présence : sinon, pilote automatique complet */
  try{if(typeof instantane==='function')localStorage.setItem('wb-snap-'+LG.id,JSON.stringify(instantane()))}catch(e){}
}
/* LABO (15/12) : les cartes d'accueil d'un ami qui entre dans la ligue : quatre cartes, une phrase et une image chacune, vues une seule fois par ligue */
const ACCUEIL=[['img/guide_barnabus_grand.jpg','Tu diriges un club.','Les matchs se jouent tout seuls, à heure fixe : pas besoin d\'être là au coup d\'envoi.'],
  ['img/embl/verrou.webp','Avant chaque match : ton plan et ta consigne.','Le reste (équipe, entraînement) se règle tout seul si tu n\'y touches pas.'],
  ['img/orque_s3.jpg','Au marché, tu mises en secret.','Le plus offrant emporte le joueur ; personne ne voit ta mise.'],
  ['img/orque1.jpg','Après le match, la gazette raconte tout.','Les buts, les blessés, les coups bas… et de quoi chambrer les copains.']];
const cleAccueil=()=>'wb-accueil:'+((LG.L&&LG.L.id)||'');
function accueilVu(){try{return!!localStorage.getItem(cleAccueil())}catch(e){return true}}
function finAccueil(){try{localStorage.setItem(cleAccueil(),'1')}catch(e){}LG.accueil=null}
function accueilHTML(){const k=LG.accueil;if(typeof k!=='number'||!ACCUEIL[k])return'';const[im,t,x]=ACCUEIL[k];
  return'<div class="voile haut"><div class="fiche accueil-lg" role="dialog" aria-label="Bienvenue dans la ligue"><span class="acc-k">Bienvenue dans la ligue · '+(k+1)+' / '+ACCUEIL.length+'</span>'
    +'<img class="acc-img" alt="" src="'+im+'"><b class="acc-t">'+t+'</b><p class="acc-x">'+x+'</p>'
    +'<div class="acc-pts">'+ACCUEIL.map((_,i)=>'<i class="'+(i===k?'on':'')+'"></i>').join('')+'</div>'
    +'<div class="acc-b"><button class="lien petit" data-l="accPasser">Passer</button><button class="discret or" data-l="accSuiv">'+(k<ACCUEIL.length-1?'Suivant':'C\'est parti')+'</button></div></div></div>'}
function entrerClub(v){
  LG.ecoute=false;reconstruire();if(!enClub())return;
  vue=v||'vestiaire';numero=-1;pageG=0;fiche=null;clubVu=null;offre=null;prono=false;guide=false;tuto=-1;tiroir=false;pretVu=false;legVue=null;
  window.scrollTo(0,0);try{Son.ambiance(AMB[vue])}catch(e){}
  /* première fois dans son club en ligue : le mode simple par défaut, et la visite guidée de Barnabus */
  try{if(!localStorage.getItem('wb-mode'))localStorage.setItem('wb-mode','simple')}catch(e){}
  if((!accueilVu())){LG.accueil=0;rendre();return} /* LABO (15/12) : quatre cartes d'accueil au lieu de la longue visite guidée */
  if(typeof tutoVu==='function'&&!tutoVu()&&typeof tutoAller==='function'){tutoAller(0);return}
  rendre();
}
/* 21/12 (Juju, lisibilité) : UNE seule navigation. Une fois la saison lancée, la ligue se vit dans « Mon club » (les 5 onglets du bas ; l'onglet Ligue
   contient Les matchs, Membres, Commissaire, Guide). L'ancienne « coquille » ne sert plus qu'avant la saison (salle d'attente, draft). */
const enJeuLigue=()=>{const L=LG.L;return!!(L&&L.etat&&!L.etat.draft&&L.phase!=='inscriptions')};
function allerClubDepuis(o){const v={matchs:'lg-matchs',membres:'lg-membres',commissaire:'lg-commissaire',guide:'lg-guide'}[o];
  entrerClub(v?'ligue':o==='gazette'?'gazette':o==='mercato'?'marche':'vestiaire');if(!enClub())return false;if(v){sous.ligue=v}return true}
/* quitter son club : retour à « Mes ligues » (plus de coquille en double) */
function sortirVersLigues(){if(LG.voeuT)envoyerVoeux();sortirClub();LG.ecran='accueil';LG.id=null;LG.L=null;if(LG.uid)API.ligues(LG.uid).then(x=>{LG.ligues=x;redessiner()},()=>{})}
function sortirClub(){if(enClub()&&LG.envoi&&LG.partir){clearTimeout(LG.envoi);LG.sortie=true;LG.partir();LG.sortie=false} /* 29/12 : un choix fait juste avant de sortir part quand même */S=null;partieId=null;ecran='multi';LG.ecran='ligue';LG.onglet='matchs';fiche=null;clubVu=null;offre=null;prono=false;guide=false;deuil=null;tiroir=false;pretVu=false;legVue=null;window.scrollTo(0,0)}
/* envoie mes réglages de match au serveur (un court instant après le dernier changement) */
function synchroniser(tout){
  if(!enClub()||(LG.L.phase!=='saison'&&LG.L.phase!=='inter'))return; /* 19/12 : à l'intersaison aussi, la compo est envoyée (elle vaut pour le 1er match de la saison suivante) — sinon elle revenait en arrière au rafraîchissement */
  clearTimeout(LG.envoi);
  const partir=async()=>{
    if(LG.enVol&&enClub()&&!LG.sortie){LG.envoi=setTimeout(partir,150);return} /* 29/12 : jamais deux envois à la fois (le plus ancien pouvait arriver en dernier et l'emporter) */
    LG.envoi=null;if(!enClub())return;
    const c=contenuDepuisSolo(),j=JSON.stringify(c);if(!tout&&j===LG.dernierEnvoi)return;
    LG.enVol=c;ecriture();let r;try{r=await API.envoyerOrdres(LG.L.id,S.monIndex,LG.L.version+1,c)}catch(e){r={erreur:String(e)}}LG.enVol=null;ecriture();
    if(r.erreur){LG.ratesEnvoi=(LG.ratesEnvoi||0)+1;if(LG.ratesEnvoi<4&&enClub()){if(!LG.envoi)LG.envoi=setTimeout(partir,1500*LG.ratesEnvoi);return} /* 29/12 : un trou de réseau : on réessaie tout seul avant d'alerter */
      LG.ratesEnvoi=0;LG.statutOrdres='erreur';informer('Ordres non enregistrés','Vérifiez votre connexion : vos derniers réglages n\'ont pas été transmis au serveur.','refus');redessiner()}
    else{LG.ratesEnvoi=0;LG.ordres=c;LG.dernierEnvoi=j;LG.statutOrdres='ok'}
  };
  LG.partir=partir;LG.envoi=setTimeout(partir,tout?0:350);
}
/* 29/12 : appli quittée juste après un choix : il part tout de suite */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(LG.envoi&&LG.partir&&!LG.enVol){clearTimeout(LG.envoi);LG.partir()}if(LG.voeuT)envoyerVoeux()});
/* une action de gestion demandée au serveur, puis l'écran est reconstruit avec la réponse */
function geste(g,apres){
  const lig=LG.L.id;
  return mettreEnFile(g.k==='lister'?null:'g'+JSON.stringify(g),async()=>{
    let r;try{r=await API.demande({action:'gestion',ligue:lig,geste:g})}catch(e){r={erreur:'Le serveur ne répond pas.'}}
    LG.occupe=false;
    if(!r||r.erreur){informer('Impossible',esc((r&&r.erreur)||'Erreur inconnue.'),'refus');if(apres)apres(r||{},false);rendre();return true}
    if(apres)apres(r,true);
    return true});
}
/* 29/12 (Juju : « j'ai changé l'ordre de mes souhaits, ça désélectionnait ») : la liste de vœux est tenue par le téléphone. Elle s'affiche tout de suite,
   part au serveur quand le doigt se repose (une seule fois, la liste entière) et aucune copie du serveur ne la remplace tant qu'elle n'est pas arrivée. */
function envoyerVoeux(){clearTimeout(LG.voeuT);LG.voeuT=null;const n=LG.voeuN,v=LG.voeuLoc,lig=LG.L&&LG.L.id;if(v===undefined||!lig)return;
  mettreEnFile('voeux'+n,async()=>{if(n!==LG.voeuN)return false; /* une liste plus récente attend déjà */
    let r;for(let i=0;i<3;i++){try{r=await API.demande({action:'gestion',ligue:lig,geste:{k:'espoirs',liste:Array.isArray(v)?v:[],passe:v==='passe'}})}catch(e){r=null}if(r)break;await new Promise(ok=>setTimeout(ok,1200))}
    if(n!==LG.voeuN)return false;
    if(LG.vue&&LG.L&&LG.L.id===lig&&r&&!r.erreur)LG.vue.voeuE=v;LG.voeuLoc=undefined;
    if(!r||r.erreur){informer('Vœux non enregistrés',esc((r&&r.erreur)||'Le serveur ne répond pas.'),'refus');return true}
    return false})}
function noterVoeux(v){LG.voeuLoc=v||null;LG.voeuN=(LG.voeuN||0)+1;clearTimeout(LG.voeuT);LG.voeuT=setTimeout(envoyerVoeux,500)}
const mesVoeux=()=>LG.voeuLoc!==undefined?LG.voeuLoc:LG.vue?LG.vue.voeuE:undefined;
const horaire=()=>{const h=(LG.L.etat.horaires)||{};return LG.L.phase==='pause'?'la ligue est en pause':LG.L.phase==='inter'?'reprise '+quand(h.reprise):'coup d\'envoi '+quand(h.match)};
window.LigueSolo={
  marche:()=>'<section class="bloc lg">'+vueMercato()+'</section>',
  /* 19/12 (navigation en 5 onglets) : l'onglet Ligue du club reprend les écrans de la « coquille » (Les matchs, Membres, Commissaire, Guide) */
  coquilleOnglets(){const L=LG.L;if(!L)return[];const o=[['lg-matchs','Les matchs'],['lg-membres','Membres']];if(estAdjoint())o.push(['lg-commissaire','Commissaire']);o.push(['lg-guide','Guide'+(guideLu()?'':' ★')]);return o},
  coquille(k){const L=LG.L;if(!L)return'';let h='';
    if(k==='lg-matchs')h=blocAvis().replace(/<div class="avis info"><span>La ligue est en pause[^]*?<\/div>/,'')+etatSaison()+vueMatchs();
    else if(k==='lg-membres')h=vueMembres();
    else if(k==='lg-commissaire')h=estAdjoint()?vueCommissaire():'';
    else if(k==='lg-guide'){h=vueGuideLigue();marquerGuide()}
    return'<section class="bloc lg lg-club">'+h+'</section>'},
  mercatoOuvert(){try{const E=LG.L&&LG.L.etat,moi=monEquipe();if(!E||!moi)return false;const lot=(LG.vue&&LG.vue.marche)||[];
    return(!!(E.encheres&&E.encheres.tour)&&lot.length>0)||mesEch().some(e=>e.vers===moi.id)}catch(e){return false}},
  /* LABO (13/12, lot 4) : un geste de gestion venu des écrans du solo (paris, pronostics, déclarations, pactes, vote, bilan) */
  geste(g,apres){geste(g,apres)},
  reelId(id){const m=monEquipe(),k=m?m.id:0;return id===k?0:id===0?k:id},
  /* les écrans visités, une fois par séance (statistiques d'usage du commissaire) */
  vu(ecran){LG.vus=LG.vus||{};if(LG.vus[ecran])return;LG.vus[ecran]=1;API.demande({action:'gestion',ligue:LG.L.id,geste:{k:'vu',ecran}}).catch(()=>{})},
  courrier(txt,cb){geste({k:'courrier',txt},(r,ok)=>{if(cb)cb(ok)})},
  signaler(sig){geste({k:'signal',ecran:sig.ecran,mot:sig.mot},(r,ok)=>{if(ok)informer('Merci','Le commissaire saura que cet écran n\'est pas clair.')})},
  /* 18/12 (ergonomie, étape 3) : les avis de la ligue, lus aussi dans la boîte aux lettres du club (sans ceux qui renvoient au club lui-même) */
  avis(){try{return avisLigue().filter(a=>!/^(evt|vest|sponsor|g\d)/.test(a.k))}catch(e){return[]}},
  /* 28/12 (audit) : une seule ligne, toujours en haut : le retour, et LA chose à faire maintenant (ou « rien à faire » et l'heure) */
  bandeau(){const L=LG.L,h=(L.etat.horaires)||{},moi=monEquipe(),pause=L.phase==='pause';let n=0;try{n=(typeof courrierNeuf==='function'?courrierNeuf:courrierCompte)()}catch(e){}
    const court=x=>quand(x).replace(/ \(.*\)$/,'').replace(/ (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/,'');
    const quandDit=L.phase==='inter'?'reprise '+court(h.reprise):mercatoAHeure()?'mercato jusqu\'à '+court(h.mercato):'match '+court(h.match);
    let fait=false;try{fait=!validOuvertCli()||!!(moi&&moi.gest&&moi.gest.valide===cleEtape())}catch(e){fait=true}
    /* 28/12, 20h : « Rien à faire » mentait quand le chineur avait des offres : une chose facultative se dit comme telle, et seulement tant qu'elle n'a pas été vue */
    let fac=null;if(!n&&fait&&!pause)try{const g=(moi&&moi.gest)||{},P=offresPasVues(g.marcheP||[]);const ech=mesEch().filter(e=>e.vers===moi.id).length;
      fac=ech?{l:'versPorte',v:'ech',t:pl(ech,'échange proposé','échanges proposés')+' ›'}:P?{l:'versPorte',v:'prive',t:pl(P,'offre du chineur','offres du chineur')+' à voir ›'}:null}catch(e){}
    const dit=pause?'<span>Ligue en pause</span>':n?'<button class="lg-faire" data-act="boite"><b>À faire :</b> '+pl(n,'réponse')+' à donner ›</button>':fait?(fac?'<button class="lg-faire lg-fac" data-l="'+fac.l+'" data-v="'+fac.v+'"><b>'+fac.t+'</b><small>facultatif · '+quandDit+'</small></button>':'<span>Rien à faire, '+quandDit+'</span>'):'<span><b>À faire :</b> valider, '+quandDit+'</span>';
    return'<div class="lg-bandeau-solo"><button class="discret" data-l="sortirClub" aria-label="Retour à mes ligues">‹ Ligues</button>'+dit+'</div>'},
  /* le match ne se lance pas au bouton : on le remplace par l'heure du coup d'envoi */
  habiller(html){
    if((typeof LG.accueil==='number'))html+=accueilHTML();
    /* 15/12 : dans la barre fixée en bas de l'écran, une version courte (une ligne + le bouton), pour ne pas cacher l'écran */
    html=html.replace(/<div class="barre-jouer">([\s\S]*?)<button class="gros[^"]*" data-act="jouer">[\s\S]*?<\/button><\/div>/g,(m,avant)=>avant.trim()?'<div class="barre-jouer lg-barre">'+avant+barreValider('preparation')+'</div>':m);
    return html.replace(/<div class="barre-jouer">(<button class="gros[^"]*" data-act="jouer">[\s\S]*?<\/button>)<\/div>/g,'$1').replace(/<button class="gros[^"]*" data-act="jouer">[\s\S]*?<\/button>/g,'<div class="panneau lg-prochain"><b>'+(LG.L.phase==='pause'?'Ligue en pause':(modeValid()?'Coup d\'envoi au plus tard : ':'Coup d\'envoi : ')+quand((LG.L.etat.horaires||{}).match))+'</b>'+(typeof resumePret==='function'?resumePret():'')+'<p class="note">Réglages enregistrés à chaque changement '+(typeof qm==='function'?qm(modeValid()?'Le match se joue dès que tout le monde est prêt, ou à cette heure-là.':'Le match se joue tout seul à l\'heure dite, pour tout le monde en même temps.'):'')+'</p></div>'+blocValider('preparation'))
      .replace(/<button class="gros" data-act="lancer"[^>]*>[^<]*<\/button>/g,'<div class="panneau lg-prochain"><b>Reprise : '+quand((LG.L.etat.horaires||{}).reprise)+'</b><p class="note">La nouvelle saison démarre toute seule à cette date, pour tout le monde.</p></div>'+blocValider('inter'));
  },
  synchroniser:()=>synchroniser(false),
  /* un joueur qui demande à partir : la décision passe par le serveur */
  depart(p,v){geste({k:'depart',id:p.id,v},(r,ok)=>{if(ok&&r.msg)informer('Décision prise',esc(r.msg))})},
  /* renvoie undefined pour laisser faire le solo, autre chose quand la ligue s'en occupe */
  action(act,v,id,b){
    const moi=S.teams[0];
    switch(act){
      case'titre':sortirVersLigues();return true;
      case'jouer':informer('Le match se joue à l\'heure prévue','Vos réglages sont enregistrés. '+horaire().charAt(0).toUpperCase()+horaire().slice(1)+'.');return true;
      case'lancer':informer('La saison reprend toute seule',horaire().charAt(0).toUpperCase()+horaire().slice(1)+'.');return true;
      case'acheter':return true;
      case'presMode':{const v2=v==='non'?'non':'conseil',m=monEquipe();S.presNon=v2==='non';S.presAuto=false;geste({k:'president',v:v2},(r,ok)=>{if(ok&&m){m.gest=m.gest||{};m.gest.presNon=v2==='non'}});return true} /* LABO 10/10 (t3) : le président se tait ou non (au serveur) */
      /* LABO (13/12, lot 4) : le pari passe par le serveur (il touche à la caisse) */
      case'tvParier':{const t=typeof taverne!=='undefined'?taverne:null;if(t&&t.m!=null&&t.choix)geste({k:'pari',m:t.m,choix:t.choix,mise:t.mise},(r,ok)=>{if(ok)Son.jouer('piece')});if(t){t.m=null;t.choix=null}return true}
      case'tvAnnuler':geste({k:'annulerPari'});return true;
      case'pacteSigner':geste({k:'pacteChaos',ids:(typeof pacteSel!=='undefined'?pacteSel:[]).map(id=>LigueSolo.reelJoueur?LigueSolo.reelJoueur(id):id)});return true;
      case'pacteRefus':geste({k:'pacteChaos',refus:true});return true;
      case'attente-renoncer':{const p=S.attente;if(p)demander('Laisser partir '+p.nom+' ?','La place en attente se libère. La somme payée n\'est pas rendue.','Le laisser partir',()=>geste({k:'attenteRenoncer'}));return true} /* LABO (15/12) */
      case'evt':geste({k:'evenement',oui:v==='1'},(r,ok)=>{if(ok&&r.msg)informer('Rebondissement',esc(r.msg))});return true;
      case'defiSaison':geste({k:'defiSaison',v},(r,ok)=>{if(ok&&r.msg)informer('Défi de la saison',esc(r.msg))});return true;
      case'ambition':geste({k:'ambition',v},(r,ok)=>{if(ok&&r.msg)informer('Votre défi secret',esc(r.msg)+' Les autres ne le découvriront qu\'à la fin de la saison.')});return true;
      case'bonus':geste({k:'bonus',v},(r,ok)=>{if(ok&&r.msg)informer('Le sac de bonus',esc(r.msg))});return true;
      case'vest':geste({k:'vestiaire',v},(r,ok)=>{if(ok&&r.msg)informer('Dans le vestiaire',esc(r.msg))});return true;
      case'adopterDecouv':if(typeof decouvertes!=='undefined')decouvertes.shift();geste({k:'adopter',id:v},(r,ok)=>{if(ok)Son.jouer('fanfare')});return true;
      case'adopter':geste({k:'adopter',id:v},(r,ok)=>{if(ok)Son.jouer('fanfare')});return true;
      case'delaisser':geste({k:'delaisser',id:v});return true;
      case'sponsor':geste({k:'sponsor',id:v},(r,ok)=>{if(ok)Son.jouer('piece')});return true;
      case'prime':{const x=(window.S&&S.teams||[]).map(T=>T.joueurs.find(p=>p.id===id)).find(Boolean);demander('Mettre sa tête à prix ?',(x?esc(x.nom)+' : ':'')+v+' po pour le club qui le blessera dans les trois prochaines journées. Sans résultat, la prime vous revient moins 20 % de frais. L\'avis est public, mais votre nom reste secret.','Payer '+v+' po',()=>geste({k:'prime',cible:id,montant:+v},(r,ok)=>{if(ok)Son.jouer('piece')}));return true}
      case'prestige':geste({k:'prestige',o:v,nom:prestNom(),id:prestJ},(r,ok)=>{if(ok){prestFait(v)}});return true;
      case'stade':geste({k:'stade',id:v},(r,ok)=>{if(ok)Son.jouer('piece')});return true;
      case'embaucher':{const go=()=>geste({k:'embaucher',role:v,i:id},(r,ok)=>{if(ok)Son.jouer('piece')});const c=(S.candidats&&S.candidats[v]||[])[id],moiL=S.teams[0],cur=moiL&&moiL.staff&&moiL.staff[v]; /* 21/12 (Juju) : confirmer, et prévenir qu'on REMPLACE l'actuel (il part, la prime est perdue) */
        if(c&&typeof demander==='function'){demander('Embaucher '+c.nom+' ?',ROLES[v].nom+' '+NIV[c.niv].toLowerCase()+'. Prime d\'embauche : <b>'+c.prime+' po</b>, puis '+c.sal+' po par match.'+(cur?' <b>Il remplace '+esc(cur.nom)+'</b>, qui part sans indemnité : vous n\'aurez toujours qu\'un seul '+ROLES[v].nom.toLowerCase()+'.':''),(cur?'Remplacer':'Embaucher')+' pour '+c.prime+' po',go);rendre()}else go();return true}
      case'licencier':{const c=moi.staff[v];if(c)demander('Remercier '+c.nom+' ?','Le poste sera vacant. La prime versée n\'est pas rendue.','Remercier',()=>{geste({k:'licencier',role:v})});return true}
      case'reconv-go':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&v&&POSTES[v])demander('Reconvertir '+p.nom+' en '+v.toLowerCase()+' ?',texteReconv(p,v),'Payer '+coutReconv(p)+' po',()=>{geste({k:'reconversion',id:p.id,v},(r,ok)=>{if(ok){Son.jouer('piece');if(r.msg)informer('Reconversion',esc(r.msg))}})});return true} /* 17/12 : la reconversion passe par le serveur */
      case'cadeauOuvrir':{geste({k:'cadeauOuvrir',id:String(v)},(r,ok)=>{if(ok){cadeauVu={id:String(v),ouvert:true};Son.jouer('piece')}else cadeauVu=null});return true} /* 24/12 : déballer le cadeau du commissaire */
      case'stage-go':{const pid=(typeof stageVu!=='undefined'&&stageVu!==null)?stageVu:fiche;if(typeof stageVu!=='undefined')stageVu=null;const p=moi.joueurs.find(p=>p.id===pid),x=STAGES[v],bon=bonStage(S,moi)>0;if(p&&x)demander(x.nom+' pour '+p.nom+' ?',texteStage(v)+' Coût : <b>'+(bon?'gratuit, avec votre bon de stage':x.cout+' po')+'</b>. Il manquera '+(x.talent?'les deux prochains matchs':'le prochain match')+'. Un seul stage par saison.',bon?'Utiliser mon bon':'Payer '+x.cout+' po',()=>{geste({k:'stage',v,id:p.id},(r,ok)=>{if(ok){Son.jouer('piece');informer('Retour de stage',esc(r.msg||''))}})});return true}
      case'soigner':{const p=moi.joueurs.find(p=>p.id===fiche);if(p)demander('Payer le guérisseur ?',esc(p.nom)+' reviendra un match plus tôt. Coût : '+COUT_SOIN+' po.','Payer '+COUT_SOIN+' po',()=>{geste({k:'soigner',id:p.id},(r,ok)=>{if(ok)Son.jouer('piece')})});return true}
      case'renvoyer':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&!p.pret)demander('Renvoyer '+p.nom+' ?',(p.sexe==='f'?'Elle':'Il')+' quitte le club définitivement. Vous récupérez '+indemnite(p)+' po et économisez '+p.sal+' po par match.','Renvoyer',()=>{geste({k:'renvoyer',id:p.id},(r,ok)=>{if(ok)fiche=null})});return true}
      case'espVoeu':case'espPasse':case'espVider':{noterVoeux(voeuEspoir(act,id));return true} /* 18/12 : la draft des espoirs passe par le serveur */
      case'venteGo':{const p=moi.joueurs.find(p=>p.id===fiche);const px=Math.floor(Number((document.getElementById('vente-prix')||{}).value)||0);if(p)demander('Mettre '+p.nom+' en vente ?','Prix de départ : <b>'+px+' po</b>. '+(p.sexe==='f'?'Elle':'Il')+' entre au marché commun, aux enchères à l\'aveugle, et continue de jouer chez vous jusqu\'au dépouillement. Si un club mise au moins ce prix, vous touchez le prix final moins 10 % de commission de la ligue.','Mettre en vente',()=>{geste({k:'mettreEnVente',id:p.id,prix:px},(r,ok)=>{if(ok){Son.jouer('piece');if(r.msg)informer('En vente',esc(r.msg))}})});return true} /* 18/12 */
      case'venteRetirer':{const p=moi.joueurs.find(p=>p.id===(fiche||id));if(p)geste({k:'retirerVente',id:p.id},(r,ok)=>{if(ok&&r.msg)informer('Vente',esc(r.msg))});return true}
      case'renommer':{const p=moi.joueurs.find(p=>p.id===fiche);const n=(document.getElementById('renom').value||'').trim();fiche=null;if(p&&n&&n!==p.nom)geste({k:'renommer',id:p.id,nom:n});return true}
      case'emprunter':geste({k:'pret',id},(r,ok)=>{if(ok){Son.jouer('carte');pretVu=false}});return true;
      case'banque':demander('Emprunter '+PRET.montant+' po ?','La ligue vous avance '+PRET.montant+' po tout de suite, sans intérêts. Vous remboursez '+PRET.parVictoire+' po après chaque victoire, et rien après un nul ou une défaite. Un seul prêt par saison.','Emprunter',()=>{geste({k:'emprunt'},(r,ok)=>{if(ok)Son.jouer('piece')})});return true;
      case'deuil-ok':if(deuil)noterDeuilVu(deuil);return undefined;
      case'deuil-fun':{if(!deuil)return true;const i=(S.deuils||[]).indexOf(deuil),d=deuil;noterDeuilVu(d);d.vu=true;deuilSuivant();
        geste({k:'funerailles',i},(r,ok)=>{if(ok)informer('Funérailles','Tout le club suit le cortège. Les supporters ont apprécié le geste : +3 de ferveur.','triste')});return true}
      case'arrivee':geste({k:'arrivee',i:id,oui:v==='1'},(r,ok)=>{if(ok&&r.msg)informer('Intersaison',esc(r.msg))});return true;
      case'lister':{const L=moi.liste=moi.liste||[],i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.push(id);geste({k:'lister',id});return true} /* 29/12 : la case reste cochée tout de suite (avant, elle se décochait en attendant le serveur) */
      case'ecouter':LG.ecoute=true;geste({k:'offres'});return true;
      case'accepter-offre':geste({k:'offre',i:Number(v)},(r,ok)=>{if(ok)Son.jouer('piece')});return true;
      case'offre-proposer':{const rep=proposerEchange(S,offre.cible,offre.donne,offre.po);offre.rep=rep;
        if(rep.statut==='oui'){const o=offre;const cible=trouver(o.cible).p;demander('Conclure l\'échange ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et '):'rien')+(o.po?(o.po>0?' et '+o.po+' po':', en recevant '+(-o.po)+' po'):'')+'. C\'est définitif.','Conclure',()=>{geste({k:'echangeIA',cible:o.cible,donne:o.donne,po:o.po},(r,ok)=>{if(ok){offre=null;Son.jouer('piece')}})})}
        else Son.jouer(rep.statut==='contre'?'carte':'refus');return true}
      case'offre-contre':{const o=offre;const po=o.rep.po;const cible=trouver(o.cible).p;
        if(po>moi.or){informer('Caisse insuffisante','Il vous faudrait '+po+' po.','refus');return true}
        demander('Accepter la contre-offre ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et ')+' et ':'')+po+' po. C\'est définitif.','Conclure',()=>{geste({k:'echangeIA',cible:o.cible,donne:o.donne,po},(r,ok)=>{if(ok){offre=null;Son.jouer('piece')}})});return true}
    }
    return undefined;
  }
};
/* ---------- LABO : les notifications dans l'appli ----------
   Calculées à chaque rechargement (toutes les 20 s) à partir de ce que l'appli sait déjà ; ce qu'on a déjà vu est retenu sur l'appareil.
   Le nombre s'affiche aussi sur l'icône de l'appli installée, quand le téléphone le permet. */
const cleVu=()=>'woodbowl-vu-'+LG.id;
function vusLigue(){try{return JSON.parse(localStorage.getItem(cleVu())||'{}')}catch(e){return{}}}
function marquerVu(k){const v=vusLigue();v[k]=1;try{localStorage.setItem(cleVu(),JSON.stringify(v))}catch(e){}}
/* 29/12 : mon dernier match n'a pas encore été vu en images : la page de la ligue n'en dit pas le résultat (il se joue en direct en entrant dans son club) */
const cleGaz=g=>g.saison+'-'+g.jour+(g.rej?'r'+g.rej:''); /* 30/12 : r = saison repartie de zéro */
function matchAVoir(){try{const g=(LG.gazettes||[])[(LG.gazettes||[]).length-1],k='wb-direct-vu-'+LG.id;if(!g||!g.article||typeof directActif!=='function'||!directActif()||!localStorage.getItem(k+'-init'))return null;
  return localStorage.getItem(k)!==cleGaz(g)+(g.amical?'a':'')?g:null}catch(e){return null}}
function avisLigue(){
  const L=LG.L;if(!L||!L.etat||L.phase==='inscriptions')return[];
  const E=L.etat,moi=monEquipe(),vu=vusLigue(),A=[],now=(window.__maintenant||Date.now)(),dans=t=>{const x=Date.parse(t);return x?x-now:Infinity},H=3600000;
  const duree=ms=>ms<H?Math.max(1,Math.round(ms/60000))+' min':Math.round(ms/H)+' h';
  const nbMises=Object.keys(LG.mises||{}).length;
  if(L.phase==='pause')A.push({k:'pause',t:'La ligue est en pause : rien ne bouge tant que le commissaire ne l\'a pas reprise.',n:'info'});
  if(E.draft&&moi){const r=dans(L.echeance);if(!nbMises&&r>0&&r<12*H)A.push({k:'draft',t:'La draft se termine dans '+duree(r)+' et vous n\'avez misé sur personne.',n:'urgent'})}
  if(!E.draft&&moi){
    const g=(LG.gazettes||[])[LG.gazettes.length-1];
    if(g&&!vu['g'+cleGaz(g)]&&!enClub()&&matchAVoir())A.push({k:'g'+cleGaz(g),t:'Votre match est joué. Venez le voir : le résultat attend dans votre club.',n:'info',b:['match','Voir le match']});
    else if(g&&!vu['g'+cleGaz(g)])A.push({k:'g'+cleGaz(g),t:(g.amical?'Match amical joué : ':g.po&&g.po.tour?'Semaine du Gourdin, match joué : ':g.coupeJ?(g.coupeJ.joue?'Match de coupe joué : ':'La coupe s\'est jouée sans vous'):'Journée '+g.jour+' jouée : ')+(g.article?g.article.score:'')+'. La gazette est sortie.',n:g.victoire>0?'bon':g.victoire<0?'mal':'info',b:['gazette','Lire']});
    const M=E.mercato;if(M&&M.ventes){const mes=M.ventes.filter(v=>v.club===moi.id),k='m'+M.saison+'-'+M.jour;
      if(mes.length&&!vu[k])A.push({k,t:'Mercato : vous avez remporté '+mes.map(v=>v.nom+' ('+v.prix+' po)').join(', ')+'.',n:'bon',ok:1});
      const perdus=M.ventes.filter(v=>v.second&&v.second.club===moi.id);if(perdus.length&&!vu[k+'p'])A.push({k:k+'p',t:'Mercato : '+perdus.map(v=>v.nom+' est parti chez '+v.clubNom).join(', ')+', de peu.',n:'info',ok:1})}
    const hq=E.horaires||{};
    if(L.phase==='saison'&&mercatoAHeure()){const r=dans(hq.mercato);if(r>0&&r<6*H&&!nbMises)A.push({k:'merc',t:'Le mercato ferme dans '+duree(r)+'. Aucune mise de votre part pour l\'instant.',n:'info',b:['mercato','Voir']})}
    if(L.phase==='saison'){const r=dans(hq.match);if(r>0&&r<12*H&&!LG.ordres)A.push({k:'ordres',t:'Vous n\'êtes pas passé régler votre équipe pour le match de '+(r<6*H?'ce soir':'demain')+' (dans '+duree(r)+') : vos derniers réglages seront repris. Après deux matchs sans passage, le pilote automatique prend la main.',n:'urgent',b:['club','Régler']})}
    const ge=moi.gest||{};
    if(ge.evt)A.push({k:'evt',t:'Rebondissement : « '+ge.evt.titre+' ». Une décision vous attend.',n:'urgent',b:['club','Décider']});
    if(ge.vest)A.push({k:'vest',t:'Dans le vestiaire : « '+(ge.vest.titre||'un dilemme')+' ». À vous de trancher.',n:'urgent',b:['club','Trancher']});
    if(E.phase==='inter'&&E.draftE&&!E.draftE.fini&&!(mesVoeux()!==undefined?mesVoeux():E.draftE.monVoeu)&&(E.draftE.ordre||[]).includes(moi.id)){const r=(E.draftE.ordre||[]).indexOf(moi.id)+1;A.push({k:'espoirs'+E.saison,t:'Draft des espoirs : vous choisissez en '+(r===1?'premier':r+'e position')+'. Faites votre liste de vœux avant la reprise (sinon votre intendant choisira pour vous).',n:'info',b:['club','Choisir']})} /* 18/12 */
    if(E.phase==='inter'&&!ge.sponsor&&ge.offresSponsor&&ge.offresSponsor.length)A.push({k:'sponsor',t:'Intersaison : choisissez votre sponsor pour la saison prochaine.',n:'info',b:['club','Choisir']});
  }
  return A;
}
function blocAvis(){
  const A=avisLigue();
  try{if(navigator.setAppBadge){const n=A.filter(a=>a.n==='urgent'||a.b||a.ok).length;n?navigator.setAppBadge(n):navigator.clearAppBadge()}}catch(e){}
  if(!A.length)return'';
  return'<div class="lg-avis">'+A.map(a=>'<div class="avis '+a.n+'"><span>'+esc(a.t)+'</span>'+(a.b?'<button class="discret or" data-l="avis" data-v="'+a.b[0]+'" data-k="'+esc(a.k)+'">'+a.b[1]+'</button>':'')+(a.ok?'<button class="discret" data-l="avisOk" data-k="'+esc(a.k)+'">OK</button>':'')+'</div>').join('')+'</div>';
}
/* ---------- Les matchs de la ligue : le récit de chaque match, journée par journée ---------- */
async function chargerEditions(){
  if(LG.editions&&LG.editions.v===LG.L.version)return;
  try{const E=await API.editions(LG.id);LG.editions={v:LG.L.version,liste:E||[]};if(LG.edK===undefined)LG.edK=0}catch(e){LG.editions={v:LG.L.version,liste:[],erreur:true}}
  rendre();
}
function vueMatchs(){
  if(!API.editions)return'<div class="panneau">Pas disponible ici.</div>';
  if(!LG.editions||LG.editions.v!==LG.L.version){chargerEditions();return'<div class="panneau">Chargement des matchs…</div>'}
  const Ls=LG.editions.liste;if(!Ls.length)return blocTribune()+'<div class="panneau">'+(LG.editions.erreur?'Impossible de charger les matchs pour l\'instant.':'Aucun match joué pour l\'instant.')+'</div>';
  const k=Math.min(Math.max(LG.edK||0,0),Ls.length-1),C=Ls[k],moi=monEquipe();
  if(k===0&&!enClub()&&matchAVoir())return'<div class="panneau"><b>Les résultats de la dernière journée</b><p class="note" style="margin:4px 0 8px">Ils s\'affichent ici dès que vous avez vu votre match.</p><div class="ligne-boutons"><button class="discret or" data-l="onglet" data-v="club">Voir mon match</button>'+(Ls.length>1?'<button class="discret" data-l="edition" data-v="1">Les journées d\'avant</button>':'')+'</div></div>';
  let h=blocTribune()+'<div class="panneau lg-journees"><button class="discret" data-l="edition" data-v="'+(k+1)+'"'+(k>=Ls.length-1?' disabled':'')+'>‹ Avant</button><b>Saison '+C.saison+' · '+(C.amical?'match amical':C.coupeJ?'coupe, '+C.coupeJ.tour.toLowerCase():'journée '+C.jour)+'</b><button class="discret" data-l="edition" data-v="'+(k-1)+'"'+(k<=0?' disabled':'')+'>Après ›</button></div>';
  C.matchs.forEach((m,i)=>{const ouvert=LG.edMatch===C.saison+'-'+C.jour+'-'+i,mien=moi&&(m.dom===moi.id||m.ext===moi.id);
    /* 18/12 (ergonomie, étape 1) : les résultats en lignes ; un toucher montre le titre, le chapeau et l'homme du match ; le récit entier (la gazette le raconte) reste derrière « Tout le récit » */
    const cle=C.saison+'-'+C.jour+'-'+i,tout=LG.edRecit===cle;
    h+='<div class="panneau lg-match l1'+(mien?' moi':'')+'"><button class="lg-match-tete" data-l="edMatch" data-v="'+cle+'" aria-expanded="'+ouvert+'"><span>'+esc(m.nomDom)+'</span><b>'+m.score[0]+' – '+m.score[1]+(m.tab?' <small>('+m.tab[0]+'–'+m.tab[1]+')</small>':'')+'</b><span>'+esc(m.nomExt)+'</span><i class="m-chev">'+(ouvert?'▴':'▾')+'</i></button>';
    if(ouvert)h+='<div class="lg-recit"><h3>'+esc(m.titre||'')+'</h3>'+(m.chapo?'<p class="chapo"><b>'+esc(m.chapo)+'</b></p>':'')+(tout?(m.paras||[]).map(p=>'<p>'+(p.m?'<span class="minute">'+esc(String(p.m))+'</span> ':'')+esc(p.t)+'</p>').join(''):((m.paras||[]).length?'<div class="ligne-boutons"><button class="discret" data-l="edRecit" data-v="'+cle+'">Tout le récit ('+pl((m.paras||[]).length,'action')+')</button>'+(mien?'<button class="discret or" data-l="avis" data-v="gazette">Lire dans la gazette</button>':'')+'</div>':''))
      +(m.homme?'<p class="note"><b>'+(m.homme.f?'Femme':'Homme')+' du match :</b> '+esc(m.homme.nom||'')+(m.homme.club?' ('+esc(m.homme.club)+(m.homme.note?', '+String(m.homme.note).replace('.',',')+' sur 10':'')+')':'')+'</p>':'')+(m.public?'<p class="note">'+Number(m.public).toLocaleString('fr-FR')+' spectateurs.</p>':'')+'</div>';
    h+='</div>'});
  if(!TRIBUNE_EN_PAUSE&&C.tribune&&C.tribune.length)h+='<div class="panneau"><b>Dans ce numéro : la tribune des coachs</b>'+C.tribune.map(t=>'<p class="note" style="margin-top:4px">'+esc(t)+'</p>').join('')+'</div>';
  if(C.tableau&&C.tableau.length)h+='<div class="panneau"><b>Le tableau noir de la journée</b>'+C.tableau.map(t=>'<p class="note" style="margin-top:4px">'+esc(t)+'</p>').join('')+'</div>'; /* 18/12 (étape 4) */
  if(C.breve)h+='<div class="panneau"><b>La brève</b><p class="note" style="margin-top:4px">'+esc(C.breve)+'</p></div>';
  return h;
}

/* ---------- LABO 10/10 (17/12) : la tribune des coachs ----------
   Défi d'honneur pour son prochain match contre un ami (sans argent, sans effet sur le match), réactions aux matchs de la dernière journée.
   Tout paraît dans la gazette suivante (rubrique « La tribune des coachs »). */
const ENJEUX_UI=[['bonnet','🫏 Bonnet d\'âne','le perdant porte le bonnet d\'âne dans la gazette'],['eloge','✍️ Éloge public','le perdant écrit l\'éloge du gagnant au courrier'],['tournee','🍺 La tournée','le perdant paie la tournée à la prochaine soirée (en vrai)']];
function blocTribune(){if(TRIBUNE_EN_PAUSE)return'';const L=LG.L,E=L.etat||{},moi=monEquipe();if(!moi||E.phase!=='saison'||E.fini)return'';
  const D=(E.defis||[]).filter(d=>d.s===E.saison&&d.j===(E.jour||0)&&(d.etat==='propose'||d.etat==='accepte'));const nom=id=>((E.teams||[])[id]||{}).court||'?';
  let h='<div class="panneau lg-tribune"><b>La tribune des coachs</b>';
  const recu=D.find(d=>d.vers===moi.id&&d.etat==='propose'),mien=D.find(d=>d.de===moi.id||d.vers===moi.id),en=d=>(ENJEUX_UI.find(x=>x[0]===d.enjeu)||[,'?'])[1];
  if(recu)h+='<p><b>'+esc(nom(recu.de))+' vous défie !</b> Enjeu : '+en(recu)+'. Pas d\'argent, pas d\'effet sur le match : juste l\'honneur.</p><div class="ligne-boutons"><button class="discret or" data-l="defiRep" data-v="'+recu.de+':1"'+(LG.occupe?' disabled':'')+'>Relever le défi</button><button class="discret" data-l="defiRep" data-v="'+recu.de+':0"'+(LG.occupe?' disabled':'')+'>Décliner poliment</button></div>';
  else if(mien)h+='<p class="note">Défi d\'honneur '+(mien.de===moi.id?'lancé à '+esc(nom(mien.vers)):'relevé contre '+esc(nom(mien.de)))+' ('+en(mien)+')'+(mien.etat==='propose'?' : en attente de sa réponse.':' : rendez-vous sur le terrain.')+'</p>';
  else{const pa=prochainAdv();const po=E.po&&(E.jour||0)>=E.po.debut;
    if(pa&&pa.adv.humain&&!pa.amical&&!pa.coupe&&!po)h+='<p class="note">Défier '+esc(pa.adv.court||pa.adv.nom)+' pour votre prochain match ? Un toucher, un enjeu d\'honneur, la gazette tranche.</p><div class="lg-enjeux">'+ENJEUX_UI.map(([k,t,d])=>'<button class="discret" data-l="defi" data-v="'+pa.adv.id+':'+k+'" title="'+esc(d)+'"'+(LG.occupe?' disabled':'')+'>'+t+'</button>').join('')+'</div>';
    else if(jourCoupe(E))h+='<p class="note">Pas de défi d\'honneur un jour de coupe.</p>';
    else h+='<p class="note">Pas de défi possible pour ce match'+(pa&&!pa.adv.humain?' : l\'ordinateur n\'a pas d\'honneur':'')+'.</p>'}
  const autres=D.filter(d=>d!==mien&&d!==recu);if(autres.length)h+='<p class="note">Aussi au programme : '+autres.map(d=>esc(nom(d.de))+' contre '+esc(nom(d.vers))+' ('+en(d)+(d.etat==='propose'?', sans réponse':'')+')').join(' ; ')+'.</p>';
  const RC=Object.entries(E.rancunes||{}).filter(([k,v])=>v.n>=2).slice(0,3);if(RC.length)h+='<p class="note">Compteur des rancunes : '+RC.map(([k,v])=>{const[a,b]=k.split('-').map(Number);return esc(nom(a))+' '+(v[a]||0)+' – '+(v[b]||0)+' '+esc(nom(b))}).join(' · ')+'</p>';
  if(E.bonnet&&E.bonnet.s===E.saison&&(E.jour||0)-E.bonnet.j<=1)h+='<p class="note">🫏 Bonnet d\'âne de la semaine : <b>'+esc(nom(E.bonnet.club))+'</b>.</p>';
  return h+'</div>'} /* 30/12 (Juju) : plus d'émojis sous les matchs des autres, on se le dit sur WhatsApp */
/* ---------- LABO : le conseiller de draft ---------- */
const BESOIN_DRAFT={Cogneur:3,Coureur:2,Passeur:1};
function conseillerDraft(D,moi){
  const E=LG.L.etat,nH=Math.max(1,(E.teams||[]).filter(t=>t.humain).length),budget=(E.reglages&&E.reglages.budget)||250;
  /* le repère de prix : l'argent de tous, partagé selon la valeur des joueurs (on suppose ~85 % dépensé) */
  const V=D.vivier.map(p=>[p,Math.pow(Math.max(1,valeur(p)-8),1.6)]),tot=V.reduce((a,x)=>a+x[1],0)||1;
  const masse=D.tour===1?budget*nH*.85:Math.max(0,(E.teams||[]).filter(t=>t.humain).reduce((a,t)=>a+(t.or||0),0)*.5)||moi.or*nH*.5;
  LG.repere={};V.forEach(([p,w])=>{LG.repere[p.id]=Math.max(p.plancher||1,Math.round(masse*w/tot))});
  const mises=D.vivier.filter(p=>LG.mises[p.id]!==undefined);
  const compte=po=>moi.joueurs.filter(p=>p.poste===po).length,mise=po=>mises.filter(p=>p.poste===po).length;
  const L=[];
  POSTE_IDS.filter(po=>BESOIN_DRAFT[po]).forEach(po=>{const a=compte(po),m=mise(po),b=BESOIN_DRAFT[po];
    L.push('<li class="'+(a>=b?'ok':a+m>=b?'moyen':'manque')+'"><b>'+POSTES[po].pl+'</b> : '+a+' sur '+b+(m?' · '+pl(m,'mise','mises')+' en cours':'')+(a>=b?' ✓':a+m>=b?'':' · <span>il en manque '+(b-a-m)+'</span>')+'</li>')});
  const pil=compte('Pilier'),mp=mise('Pilier');L.push('<li class="ok"><b>Piliers</b> : '+pil+(mp?' · '+pl(mp,'mise','mises'):'')+' <small>(facultatif : il garde le ballon et protège toute l\'équipe)</small></li>');
  {const tq=compte('Trois-quarts'),mt=mise('Trois-quarts');if(tq||mt)L.push('<li class="ok"><b>Trois-quarts</b> : '+tq+(mt?' · '+pl(mt,'mise','mises'):'')+' <small>(bouche-trou de luxe : il prend la place qui manque, mais ne compte pour aucune combinaison de postes)</small></li>')}
  const manque=Math.max(0,8-moi.joueurs.length),parJ=manque?Math.round(Math.max(0,moi.or-35)/manque):0;
  const totMises=mises.reduce((a,p)=>a+LG.mises[p.id],0);
  const conseils=[];
  if(D.tour===1){conseils.push('Visez <b>8 joueurs</b> : 6 titulaires et 2 remplaçants (14 au maximum : 6 titulaires, un banc de 4 et une réserve de 4).');
    if(manque)conseils.push('Il vous reste <b>'+moi.or+' po</b> pour '+pl(manque,'joueur')+' : environ <b>'+parJ+' po par joueur</b>, en gardant 35 po pour les premiers salaires.');
    conseils.push('Les vedettes seront disputées : misez fort sur une ou deux, et cherchez les bonnes affaires ailleurs (le « repère » sous chaque mise aide à juger).');}
  else conseils.push('Second tour : il ne reste que les invendus, souvent bon marché. Comblez vos postes manquants. À la fin, votre centre de formation vous donne des jeunes pour les postes encore vides.');
  if(totMises>moi.or)conseils.push('Vos mises totalisent '+totMises+' po, plus que votre caisse : c\'est permis. Les joueurs les plus disputés sont attribués d\'abord ; une mise que votre caisse ne peut plus payer à ce moment-là est ignorée.');
  const c0=D.tour===1&&manque?conseils.splice(1,1):conseils.splice(0,1); /* 21/12 : un seul conseil en clair, les autres repliés */
  return'<div class="panneau lg-conseil"><b>Le conseiller de draft</b><ul class="lg-besoins">'+L.join('')+'</ul><p class="note" style="margin:4px 0 0">'+c0.join('')+'</p>'+(conseils.length?'<details class="repli"><summary>'+pl(conseils.length,'autre conseil','autres conseils')+'</summary><ul class="raisons">'+conseils.map(c=>'<li>'+c+'</li>').join('')+'</ul></details>':'')+'</div>';
}
/* ---------- LABO : le mode d'emploi de la ligue ---------- */
const CLE_GUIDE='woodbowl-guide-ligue';
const guideLu=()=>{try{return localStorage.getItem(CLE_GUIDE)==='1'}catch(e){return true}};
const marquerGuide=()=>{try{localStorage.setItem(CLE_GUIDE,'1')}catch(e){}};
function vueGuideLigue(){
  const L=LG.L,r=Object.assign({jours:[1,3,5],heure:21,mercatoAvantH:24,interJ:3,draftH:48,draft2H:12,budget:250,reserve:20},L.reglages||{},(L.etat&&L.etat.reglages)||{});
  const jours=r.jours.slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(j=>['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][j]);
  const liste=jours.length>1?jours.slice(0,-1).join(', ')+' et '+jours[jours.length-1]:jours[0];
  const sec=(t,c,ouvert)=>'<details class="lg-guide panneau"'+(ouvert?' open':'')+'><summary>'+t+'</summary>'+c+'</details>';
  return'<div class="panneau"><b>Le Wood Bowl entre amis, en deux minutes</b><p class="note">Chacun dirige un club. Les matchs se jouent tout seuls, à heure fixe : votre travail, c\'est de préparer votre équipe avant. Pas besoin d\'être là au moment du match.</p></div>'
    +sec('1. Le calendrier','<ul><li><b>La draft</b> ouvre la ligue : '+r.draftH+' h d\'enchères, puis un second tour de '+r.draft2H+' h pour les invendus. Chacun part avec '+r.budget+' po à miser, plus une réserve de '+(r.reserve||0)+' po qui reste au club.</li><li><b>Les matchs</b> : le '+liste+' à '+r.heure+' h.</li>'+(r.marcheQuotidien?'<li><b>Le mercato</b> rouvre après chaque match et se clôt '+(r.mercatoAvantH?r.mercatoAvantH+' h avant le match suivant':'au coup d\'envoi')+'. Ensuite, il reste du temps pour régler son équipe.</li>':'<li><b>Le grand mercato</b> ouvre à la mi-saison, pendant '+pl(r.joursGM||3,'jour')+' : beaucoup de joueurs aux enchères, les joueurs mis en vente, les échanges entre amis. Le reste de la saison, chacun a ses <b>offres privées</b> et son chineur (et les échanges restent possibles).</li>')+'<li><b>L\'intersaison</b> dure '+pl(r.interJ,'jour')+' : retraites, jeunes, offres de transfert, sponsor.</li></ul>',true)
    +sec('2. Les enchères secrètes','<ul><li>Personne ne voit vos mises. À la clôture, chaque joueur va au plus offrant.</li><li>Le gagnant paie <b>la deuxième offre + 1 po</b> (ou la mise minimale s\'il est seul) : misez ce que le joueur vaut pour vous, sans peur de trop payer.</li><li>En cas d\'égalité, le club qui a le moins dépensé l\'emporte.</li><li>Vous pouvez miser sur plus de joueurs que vous n\'en voulez : une mise que votre caisse ne peut plus payer au moment de l\'attribution est simplement ignorée.</li></ul>')
    +sec('3. Avant chaque match (« Mon club »)','<ul><li><b>Équipe</b> : 6 titulaires. Repère : 3 cogneurs, 2 coureurs, 1 passeur. Un pilier protège vos passeurs.</li><li><b>Entraînement</b> : chaque joueur progresse dans une note, ou se repose. Un joueur fatigué joue mal et se blesse plus.</li><li><b>Consigne</b> (prudente, normale, brutale), <b>plan de jeu</b> (chaque plan en bat deux et en craint deux, et progresse à force d\'être joué), <b>pot-de-vin</b> à l\'arbitre, <b>marquage</b> de leur meilleur joueur.</li><li>La barre <b>« Vos chances »</b> simule le match et vous dit quel réglage aide le plus.</li><li>Tout est enregistré dès que vous touchez à quelque chose. <b>Si vous oubliez</b>, vos derniers réglages sont repris (pendant deux matchs), puis le pilote automatique joue à votre place, honnêtement mais sans génie.</li><li>Pressé ? Le bouton <b>« Régler comme le coach »</b> fait tout en un clic : titulaires, entraînement, consigne.</li><li><b>Le premier match de chaque saison est amical</b> : il ne compte pas, profitez-en pour essayer.</li></ul>')
    +sec('4. Après le match : la gazette','<ul><li><b>L\'Écho du Gourdin</b> raconte votre match, avec les notes de vos joueurs.</li><li>La page <b>« Pourquoi ? »</b> explique le résultat : vos chances au coup d\'envoi, ce qui a pesé, et une leçon pour la suite.</li><li>Les <b>coulisses</b> : interview, courrier des lecteurs, rumeurs, records.</li></ul>')
    +sec('5. L\'argent','<ul><li>Vous gagnez : billetterie, primes de victoire, sponsor, droits télé, coupe.</li><li>Vous payez à chaque match : les salaires des joueurs et de l\'encadrement. <b>Dix salaires de joueurs au plus</b>, et jamais ceux des blessés : la ligue paie le reste. Un effectif complet ne vous coûte donc pas plus cher.</li><li>Caisse dans le rouge : les huissiers bloquent les achats, puis vendent un joueur.</li><li>L\'encadrement (préparateur, chineur, stratège) coûte, mais rapporte sur la durée.</li></ul>')
    +sec('6. Ce qui se découvre en jouant','<ul><li>Chaque joueur a des <b>notes cachées</b> : elles comptent dès le début, mais la première ne se dévoile qu\'à la saison 2, puis une de plus à chaque saison.</li><li>Dès la saison 2 : <b>loi de la saison</b> (choisie par le commissaire), dilemmes du vestiaire, et d\'autres surprises. Le dernier à valider le plus souvent dans la saison reçoit la médaille du Traînaillon 🐌.</li><li>Les morts au combat sont définitives. Les légendes aussi.</li></ul>')
    +(typeof lexiqueHTML==='function'?sec('Lexique : les mots du jeu',lexiqueHTML()):'')
    +sec('7. Cinq conseils pour débuter','<ol><li>Pendant la draft, gardez 30 à 40 po pour les premiers salaires.</li><li>Ayez au moins un remplaçant à chaque poste important : les blessures arrivent vite.</li><li>Faites reposer les joueurs sous 55 de forme.</li><li>Lisez la page « Pourquoi ? » après chaque match : c\'est là qu\'on progresse.</li><li>Un stratège bon marché vaut mieux que pas de stratège du tout.</li></ol>')
    +'<p class="note">Une question ? Demandez au commissaire (onglet « Membres »).</p>';
}
/* ---------- LABO : outils du commissaire ---------- */
function vueSuivi(){
  const x=LG.suivi;let h='<div class="panneau"><b>Qui est prêt ?</b><p class="note">Qui a réglé son équipe pour le prochain match, et qui a misé au mercato. Ni les ordres ni les montants ne sont montrés : vous jouez aussi !</p>';
  if(x&&x.clubs){h+='<table class="lg-suivi"><tr><th>Ami</th>'+(x.match?'<th>Équipe</th>':'')+(x.tour?'<th>Mises</th>':'')+(x.mode==='valid'?'<th>Validé</th>':'')+'<th>Vu</th></tr>'+x.clubs.map(c=>'<tr><td><b>'+esc(c.pseudo)+'</b><br><small>'+esc(c.nom)+'</small></td>'+(x.match?'<td>'+(c.ordres?'<span class="ok">✓ réglée</span>':'<span class="ko">pas encore</span>')+'</td>':'')+(x.tour?'<td>'+(c.mises?c.mises+' mise'+(c.mises>1?'s':''):'<span class="ko">aucune</span>')+'</td>':'')+(x.mode==='valid'?'<td>'+(c.valide?'<span class="ok">✓</span>':'<span class="ko">non</span>')+'</td>':'')+'<td><small>'+(c.vu?dateCourte(new Date(c.vu).getTime()):'jamais')+'</small></td></tr>').join('')+'</table>'
    +'<p class="note">Une équipe « pas encore » réglée garde ses derniers réglages (composition, plan, entraînement), aussi longtemps qu\'il le faut. Après trois matchs sans nouvelles, <b>Barnabus</b>, l\'intendant, s\'occupe en plus du reste : un kiné s\'il n\'y en a pas, une recrue au mercato si la caisse déborde. Il raconte tout au retour. Un petit message à l\'ami suffit souvent !</p>'}
  h+='<button class="discret or" data-l="suivi"'+(LG.occupe?' disabled':'')+'>'+(x?'Actualiser':'Voir qui est prêt')+'</button></div>';
  /* LABO (13/12, lot 4) : statistiques d'usage (promis aux amis : à lire en fin de saison) et bilans de fin de saison */
  if(x&&x.usage){const ids=Object.keys(x.noms||{});const moy=L=>L&&L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length):null;const fmt=m=>m==null?'—':m<60?m+' min':Math.round(m/6)/10+' h';
    h+='<details class="panneau"><summary><b>Statistiques d\'usage</b> <small>à lire en fin de saison, comme promis</small></summary><table class="lg-suivi"><tr><th>Club</th><th>Délai moyen de validation</th><th>Écrans les plus ouverts</th></tr>'
      +ids.map(id=>{const u=x.usage[id]||{};const E=Object.entries(u.ecrans||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>esc(k)+' ('+n+')').join(', ');return'<tr><td>'+esc(x.noms[id])+'</td><td>'+fmt(moy(u.delais))+'</td><td>'+(E||'—')+'</td></tr>'}).join('')+'</table></details>'}
  if(x&&x.bilans&&Object.keys(x.bilans).length&&typeof BILAN_QUESTIONS!=='undefined'){const B=Object.values(x.bilans);
    h+='<details class="panneau"><summary><b>Bilans de fin de saison</b> <small>'+B.length+' réponse(s)</small></summary>'+BILAN_QUESTIONS.map(Q=>{const n={};B.forEach(b=>{const v=b.rep&&b.rep[Q.id];(Array.isArray(v)?v:v?[v]:[]).forEach(c=>{n[c]=(n[c]||0)+1})});
      const L=Object.entries(n).sort((a,b)=>b[1]-a[1]);return'<p><b>'+esc(Q.q)+'</b><br>'+(L.length?L.map(([c,k])=>esc(c)+' : '+k).join(' · '):'<small>personne</small>')+'</p>'}).join('')+'</details>'}
  return h;
}
function vueLoi(){
  const E=LG.L.etat||{};const ch=E.loisChoix||[];
  let h='<div class="panneau"><b>La loi de la saison</b>';
  if(E.loi&&LOIS[E.loi])h+='<p class="note">En vigueur : <b>'+esc(LOIS[E.loi].nom)+'</b>. '+esc(LOIS[E.loi].effet)+'</p>';
  if(ch.length){h+='<p class="note">'+(E.phase==='saison'&&!E.loi?'Choisissez la loi de cette saison':'Choisissez la loi de la saison prochaine (vous pouvez changer d\'avis jusqu\'à la reprise ; sans choix, elle est tirée au sort)')+' :</p>'
    +ch.map(k=>'<button class="btn lg-loi'+(E.loiProchaine===k?' choisie':'')+'" data-l="loi" data-v="'+k+'"><b>'+(E.loiProchaine===k?'✓ ':'')+esc(LOIS[k].nom)+'</b><br><small>'+esc(LOIS[k].effet)+'</small></button>').join('')}
  else if(!E.loi)h+='<p class="note">Pas de loi pendant la première saison. Trois lois vous seront proposées à l\'intersaison.</p>';
  return h+'</div>';
}
/* 30/12 (Juju : « j'aimerais qu'on soit qu'entre joueurs ») : retirer les clubs de l'ordinateur */
function vueSansIA(){const E=LG.L.etat||{},I=(E.teams||[]).filter(t=>!t.humain),nH=(E.teams||[]).length-I.length;if(!I.length||(E.teams||[]).length<=Math.max(4,nH+nH%2))return'';
  const d=LG.occupe?' disabled':'',tot=E.phase==='saison'&&!E.po&&!E.fini&&(E.jour||0)<4,noms=I.slice(-((E.teams.length)-Math.max(4,nH+nH%2))).map(t=>esc(t.nom)).join(' et ');
  let h='<div class="panneau"><b>Jouer seulement entre amis</b><p class="note">'+noms+' : dirigés par l\'ordinateur. Vous pouvez les faire sortir de la ligue. La saison devient plus courte, et tous les matchs se jouent entre amis.</p>';
  if(E.sansIA)return h+'<p><b>C\'est prévu :</b> ils partent au début de la prochaine saison.</p><button class="discret" data-l="sansIA" data-v="non"'+d+'>Finalement, les garder</button></div>';
  return h+'<div class="ligne-boutons">'+(tot?'<button class="discret or" data-l="sansIA" data-v="maintenant"'+d+'>Les retirer maintenant</button>':'')+'<button class="discret'+(tot?'':' or')+'" data-l="sansIA" data-v="fin"'+d+'>'+(E.phase==='inter'?'Les retirer à la reprise':'À la fin de la saison')+'</button></div></div>'}
function vueCaisse(){
  const T=(LG.L.etat&&LG.L.etat.teams)||[],f=LG.cs;if(!f.club&&T.length)f.club=String(T[0].id);
  return'<div class="panneau lg-createur"><b>Corriger une caisse</b><p class="note">Pour réparer une erreur, récompenser ou mettre une amende. Tous les amis le verront dans les nouvelles de la Ligue.</p>'
    +'<label class="lg-mini large">Club'+sel('cs:club',T.map(t=>[t.id,t.nom+(t.pseudo?' ('+t.pseudo+')':'')]),f.club)+'</label>'
    +'<label class="lg-mini">Montant (po, négatif pour retirer)<input type="number" inputmode="numeric" data-cs="po" min="-300" max="300" value="'+esc(f.po)+'"></label>'
    +'<label for="lg-cs-motif">Motif (facultatif)</label><input type="text" id="lg-cs-motif" data-cs="motif" maxlength="120" placeholder="Remboursement d\'un bug du mercato" value="'+esc(f.motif)+'" autocomplete="off">'
    +'<button class="gros" data-l="caisse"'+(LG.occupe?' disabled':'')+'>Appliquer</button></div>';
}
/* ---------- Commissaire : rythme et happenings ---------- */
const JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
function vueRythme(){
  const L=LG.L,r=Object.assign({jours:[1,3,5],heure:21,mercatoAvantH:24,interJ:3,rythmeMin:0,draftH:48,draft2H:12},L.reglages||{},(L.etat&&L.etat.reglages)||{});
  /* LABO 10/10 : trois préréglages en un toucher ; le détail reste dessous, replié */
  const pr=r.mode==='valid'&&r.delaiH<=1&&!(r.rythmeMin>0)?'soiree':r.mode!=='valid'&&r.anticipe&&String(r.jours)==='2,5'?'tranquille':r.mode!=='valid'&&r.anticipe&&String(r.jours)==='1,3,5'?'normal':null;
  const P=[['tranquille','Tranquille','2 matchs par semaine (mar. et ven.). Ça part plus tôt si tout le monde est prêt, au plus tôt 12 h après l\'ouverture.'],
    ['normal','Normal','3 matchs par semaine (lun., mer., ven.). Ça part plus tôt si tout le monde est prêt, au plus tôt 2 h après l\'ouverture.'],
    ['soiree','Soirée','Tout le monde est là : chaque journée part dès que tous ont validé, 1 h au plus. Une seule validation par journée.']];
  let h='<div class="panneau lg-presets"><b>Rythme de la ligue</b><p class="note" style="margin:4px 0 0">En un toucher :</p><div class="lg-presets-l">'+P.map(([k,t,d])=>'<button class="menu-btn'+(pr===k?' actif':'')+'" data-l="preset" data-v="'+k+'" aria-pressed="'+(pr===k)+'"><b>'+t+(pr===k?' ✓':'')+'</b><small>'+d+'</small></button>').join('')+'</div>'
    +'<p class="note">L\'heure du coup d\'envoi ne change pas ('+(r.heure||21)+' h). Les clubs de l\'ordinateur passent fair-play. Valider reste facultatif en « tranquille » et « normal » : sans validation de tous, l\'heure prévue reste la règle.</p></div>';
  const ouvert=LG.regOuvert!==undefined?LG.regOuvert:L.phase==='inscriptions'; /* avant le départ, tout est déplié */
  {const imp=(L.reglages||{}).themeImpose||'',noms=(typeof THEMES!=='undefined'?THEMES:[]).map(([k,n])=>[k,n]),nom=(noms.find(t=>t[0]===imp)||[])[1]; /* 24/12 (Juju) : l'apparence imposée à toute la ligue */
    h+='<div class="panneau lg-theme"><b>Apparence de la ligue</b><label class="lg-mini large">Apparence imposée à tous'+sel('reg:themeImpose',[['','aucune : chacun choisit la sienne']].concat(noms.map(([k,n])=>[k,n+' pour tout le monde'])),imp)+'</label>'
      +'<p class="note">'+(imp&&nom?'En ce moment, toute la ligue voit le jeu en « '+esc(nom)+' ». Remettez sur « aucune » pour rendre la main : chacun retrouve l\'apparence qu\'il avait choisie.':'Pour une fête : choisissez par exemple « Noël », et tous les amis voient la ligue ainsi dès qu\'ils ouvrent l\'appli. Leur propre choix n\'est pas perdu.')+'</p></div>'}
  h+='<details class="panneau lg-reg"'+(ouvert?' open':'')+'><summary><b>Réglages détaillés</b></summary><span class="lab">Jours de match</span><div class="seg lg-jours">'+JOURS.map((j,i)=>'<button data-l="jour" data-v="'+i+'" aria-pressed="'+r.jours.includes(i)+'">'+j+'</button>').join('')+'</div>'
    +'<label class="lg-mini large">Rythme des matchs'+sel('reg:mode',[['fixe','jours et heure fixes'],['valid','dès que tout le monde a validé']],r.mode||'fixe')+'</label>'
    +(r.mode==='valid'?'<label class="lg-mini large">Délai maximal par étape'+sel('reg:delaiH',[[6,'6 h'],[12,'12 h'],[24,'24 h'],[48,'48 h']],r.delaiH||24)+'</label><label class="lg-mini large">La nuit (23 h à 8 h)'+sel('reg:nuit',[[1,'on attend 8 h'],[0,'on ne s\'arrête pas']],r.nuit===false?0:1)+'</label><p class="note">Chaque étape (mercato, préparation du match) se termine dès que tous les amis ont validé, sinon au bout du délai. Si tout le monde a validé, ça part tout de suite, même la nuit. Les jours et l\'heure ci-dessous ne servent plus.</p>':'')
    +'<label class="lg-mini large">Heure du coup d\'envoi'+sel('reg:heure',Array.from({length:24},(_,i)=>[i,i+' h']),r.heure)+'</label>'
    +'<label class="lg-mini large">Clôture du mercato'+sel('reg:mercatoAvantH',[[0,'au coup d\'envoi'],[2,'2 h avant le match'],[6,'6 h avant'],[12,'12 h avant'],[24,'la veille (24 h avant)'],[48,'48 h avant']],r.mercatoAvantH)+'</label>'
    +(r.mode!=='valid'?'<label class="lg-mini large">Départ anticipé'+sel('reg:anticipe',[[1,'oui : ça part dès que tout le monde a validé'],[0,'non : toujours à l\'heure prévue']],r.anticipe?1:0)+'</label>'+(r.anticipe?'<label class="lg-mini large">Au plus tôt'+sel('reg:departMinH',[[0,'tout de suite'],[1,'1 h après l\'ouverture de l\'étape'],[2,'2 h après'],[6,'6 h après'],[12,'12 h après']],r.departMinH===undefined?2:r.departMinH)+'</label>':''):'')
    +(L.phase==='inscriptions'?'<label class="lg-mini large">Clubs de l\'ordinateur'+sel('reg:ia',[['normal','jouent comme ils veulent'],['fairplay','fair-play (Prudent, ne ciblent personne)'],['sparring','sparring-partners : fair-play et un cran en dessous']],r.iaDouce?'sparring':r.iaFairplay?'fairplay':'normal')+'</label>'
      :'<label class="lg-mini large">Clubs de l\'ordinateur'+sel('reg:iaFairplay',[[0,'jouent comme ils veulent'],[1,'fair-play (Prudent, ne ciblent personne)']],r.iaFairplay?1:0)+'</label><p class="note">Fair-play : un ami se blesse environ deux fois moins souvent contre l\'ordinateur (mesuré sur 40 ligues).</p>')
    +(()=>{const n=((L.etat&&L.etat.calendrier)||[]).length||14,auto=Math.floor(n/2); /* 18/12 : le mercato contre le power creep */
      return'<label class="lg-mini large">Marché commun'+sel('reg:marcheQuotidien',[[0,'au grand mercato de mi-saison seulement (conseillé)'],[1,'ouvert à chaque journée (comme avant)']],r.marcheQuotidien?1:0)+'</label>'
      +'<label class="lg-mini large">Grand mercato de mi-saison'+sel('reg:jourGM',[[0,'automatique : après la journée '+auto]].concat(Array.from({length:Math.max(0,n-2)},(_,i)=>[i+2,'après la journée '+(i+2)])),r.jourGM||0)+'</label>'
      +'<label class="lg-mini large">Durée du grand mercato'+sel('reg:joursGM',[[1,'1 jour'],[2,'2 jours'],[3,'3 jours'],[5,'5 jours'],[7,'1 semaine']],r.joursGM||3)+'</label>'
      +'<p class="note">Toute la saison, chacun garde ses offres privées et son chineur. Le grand mercato de mi-saison est la seule grande fenêtre (beaucoup plus de joueurs, ventes, échanges entre amis) ; l\'intersaison garde son mercato et la draft des espoirs. Le niveau des joueurs proposés ne suit plus celui de vos équipes : on garde ses joueurs et on s\'y attache.</p>'})()
    +'<label class="lg-mini large">Mercato de fin de saison (la pause entre deux saisons)'+sel('reg:interJ',[[1,'1 jour'],[2,'2 jours'],[3,'3 jours'],[5,'5 jours'],[7,'1 semaine'],[10,'10 jours'],[14,'2 semaines'],[21,'3 semaines']],r.interJ)+'</label>';
  if(L.phase==='inscriptions'){const nH=(LG.clubs||[]).filter(c=>c.user_id).length||1;h+='<label class="lg-mini large">Nombre de clubs'+sel('reg:taille',[[4,'seulement les amis'],[6,'6 clubs'],[8,'8 clubs'],[10,'10 clubs']],r.taille||4)+'</label><p class="note">Pour l\'instant '+nH+' ami'+(nH>1?'s':'')+' inscrit'+(nH>1?'s':'')+' : l\'ordinateur ne dirige un club que pour compléter (il faut un nombre pair de clubs, quatre au moins).</p>'}
  if((L.phase==='inscriptions'))h+='<label class="lg-mini large">Découverte progressive (première saison)'+sel('reg:decouverte',[[0,'non : tout le jeu dès le départ'],[1,'oui : une nouveauté par journée']],r.decouverte?1:0)+'</label>';
  if(L.phase==='inscriptions')h+='<label class="lg-mini large">Matchs'+sel('reg:allerSimple',[[0,'aller et retour'],[1,'aller simple (saison deux fois plus courte)']],r.allerSimple?1:0)+'</label>';
  if(L.phase==='inscriptions')h+='<label class="lg-mini large">Premier tour de draft'+sel('reg:draftH',[[1,'1 h'],[12,'12 h'],[24,'24 h'],[48,'48 h'],[72,'72 h']],r.draftH)+'</label>';
  /* le second tour se règle jusqu'à son ouverture (pendant le premier tour aussi) */
  if(L.phase==='inscriptions'||(L.phase==='draft'&&L.etat&&L.etat.draft&&L.etat.draft.tour===1))h+='<label class="lg-mini large">Second tour de draft'+sel('reg:draft2H',[[1,'1 h'],[6,'6 h'],[12,'12 h'],[24,'24 h'],[36,'36 h'],[48,'48 h']],r.draft2H)+'</label>';
  h+='<label class="lg-mini large">Match amical en début de saison'+sel('reg:amical',[[1,'oui : un match pour tester, qui ne compte pas'],[0,'non']],r.amical===false?0:1)+'</label>';
  h+='<label class="lg-mini large">Soirée éclair'+sel('reg:rythmeMin',[[0,'non : jours et heure ci-dessus'],[5,'un match toutes les 5 minutes'],[10,'toutes les 10 minutes'],[15,'toutes les 15 minutes'],[30,'toutes les 30 minutes'],[60,'toutes les heures']],r.rythmeMin)+'</label>'
    +'<p class="note">Un changement s\'applique à partir de la prochaine étape programmée. La soirée éclair enchaîne les journées sans attendre les jours de match : pensez à la remettre sur « non » à la fin.</p></details>';
  if(L.phase!=='inscriptions'&&L.phase!=='pause'&&L.echeance){
    const quoi=L.phase==='draft'?'la clôture de la draft':L.phase==='inter'?'le début de la nouvelle saison':L.etape==='mercato'&&!uneEtapeCli()?'la clôture du mercato':'le prochain match';
    const d=new Date(L.echeance),loc=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
    h+='<div class="panneau"><span class="lab">Déplacer la prochaine étape</span><p class="note">Prochaine étape : <b>'+quoi+'</b>, '+quand(L.echeance)+'. Les étapes suivantes se recalent sur le rythme choisi.</p>'
      +'<div class="seg lg-decaler"><button data-l="repousser" data-v="-24">− 1 jour</button><button data-l="repousser" data-v="-1">− 1 h</button><button data-l="repousser" data-v="1">+ 1 h</button><button data-l="repousser" data-v="24">+ 1 jour</button></div>'
      +'<div class="ligne-boutons" style="margin-top:8px"><input type="datetime-local" data-ech="1" value="'+loc+'"><button class="discret" data-l="fixerEch">Fixer cette date</button></div></div>'}
  return h;
}
/* 29/12 (Juju : « exactement le même joueur ») : le portrait d'un joueur sur mesure se choisit ; un visage déjà porté dans un club de la ligue est barré (une tête par joueur) */
const tetesDuPeuple=f=>{if(f.poste==='Pilier')return PORTRAITS_MASTO[f.espece]||[];const P=((f.sexe==='f'?PORTRAITS_F:PORTRAITS)||{})[f.race]||PORTRAITS[f.race];return P?[...new Set([].concat(P.std||[],P.jeune||[],P.veteran||[]))]:[]};
function tetesHap(f){const L=tetesDuPeuple(f);if(!L.length)return'';const pris={};LG.L.etat.teams.forEach(t=>(t.joueurs||[]).forEach(p=>{if(!p.mort)pris[teteBase(p.tete)]=p.nom+' ('+t.court+')'}));
  return'<span class="lab" style="display:block;margin-top:10px">Portrait</span><div class="hap-tetes" role="group" aria-label="Portrait"><button data-l="hapTete" data-v="" aria-pressed="'+!L.includes(f.tete)+'">Au hasard</button>'
    +L.map((k,i)=>'<button data-l="hapTete" data-v="'+k+'" aria-pressed="'+(f.tete===k)+'"'+(pris[k]?' disabled title="Déjà porté par '+esc(pris[k])+'"':'')+' aria-label="Portrait '+(i+1)+(pris[k]?', déjà porté par '+esc(pris[k]):'')+'"><img alt="" loading="lazy" src="'+img(f.poste==='Pilier'?'mastodonte':f.race,k)+'"></button>').join('')+'</div>'}
/* 29/12 (Juju : « ajoute toutes les nouveautés, même au truc de commissaire ») : capacité et super capacité, celles de son poste seulement (donsPoste, superPoste) ; un pilier est une créature, pas un peuple */
function atoutsHap(f,sel){const D=donsPoste(f.poste),P=superPoste(f.poste);if(!D.includes(f.don))f.don='';if(!P.includes(f.pv))f.pv='';
  const dit=(x,q)=>'<p class="note"><b>'+esc(x.nom)+'</b> : '+esc(x.desc)+'</p>';
  return'<label class="lg-mini large">Capacité'+sel('hap:don',[['','Aucune']].concat(D.map(k=>[k,DONS[k].nom])),f.don)+'</label>'+(f.don?dit(DONS[f.don]):'')
    +'<label class="lg-mini large">Super capacité (très rare)'+sel('hap:pv',[['','Aucune']].concat(P.map(k=>[k,POUVOIRS[k].nom])),f.pv)+'</label>'+(f.pv?dit(POUVOIRS[f.pv]):'')}
function vueCreateur(){
  const L=LG.L,f=LG.hap,T=L.etat.teams.filter(t=>t.humain);if(!f.club&&T.length)f.club=String(T[0].id);
  const ch=(k,lab,max,ph)=>'<label for="lg-hap-'+k+'">'+lab+'</label><input type="text" id="lg-hap-'+k+'" data-hap="'+k+'" maxlength="'+max+'" placeholder="'+esc(ph||'')+'" value="'+esc(f[k]||'')+'" autocomplete="off">';
  const nb=(k,lab,a,b)=>'<label class="lg-mini">'+lab+'<input type="number" inputmode="numeric" data-hap="'+k+'" min="'+a+'" max="'+b+'" value="'+esc(f[k])+'"></label>';
  const TYPES=[['legende','Une légende des amis frappe à la porte'],['barnabus','Barnabus, joueur mythique, joue un match pour ce club'],['don','Un virement en po, avec votre texte (immédiat)'],['cadeau','Un cadeau à déballer pour TOUS les amis : un stage gratuit'],['salaire','Changer le salaire d\'un joueur jusqu\'à la fin de la saison'],['pacte','Le pacte du Chaos : sacrifier 1 à 3 joueurs contre des joueurs du Chaos (l\'Avatar à 3)'],['joueur','Un joueur sur mesure frappe à la porte'],['veteran','Rebondissement : un vétéran propose ses services'],['mercenaire','Rebondissement : un mercenaire pour un match'],['collecte','Rebondissement : les supporters font la quête'],['guerisseur','Rebondissement : le guérisseur'],['transfuge','Rebondissement : un transfuge'],['mecene','Rebondissement : le mécène aux chapeaux à plumes'],['banquier','Rebondissement : le banquier']];
  let h='<div class="panneau lg-createur"><b>Créateur : envoyer un happening</b><p class="note">Réservé à vous. Le club choisi reçoit une proposition dans son onglet « Mon club » et décide d\'accepter ou non. Personne d\'autre n\'est prévenu.</p>'
    +'<label class="lg-mini large">Pour quel club'+sel('hap:club',T.map(t=>[t.id,t.nom+(t.pseudo?' ('+t.pseudo+')':'')]),f.club)+'</label>'
    +'<label class="lg-mini large">Quoi'+sel('hap:k',TYPES,f.k)+'</label>';
  if(f.k==='legende'){if(!f.leg)f.leg=LEG_AMIS[0].id;if(f.dans===undefined){const E=L.etat;f.dans=String(Math.max(0,Math.ceil((E.calendrier||[]).length/2)-(E.jour||0)))}h+='<label class="lg-mini large">Quelle légende'+sel('hap:leg',LEG_AMIS.map(l=>[l.id,l.nom+' (pour '+l.ami+') · '+l.poste.toLowerCase()]),f.leg)+'</label>'+nb('prime','Prime à payer (po)',0,500)+nb('dans','Dans combien de matchs (0 = tout de suite)',0,60)+ch('titre','Titre',80,'Une légende frappe à la porte')+ch('texte','Votre texte',600,'Il a entendu parler de votre club et veut en être.')
    +'<p class="note">Par défaut, elle arrive au milieu de la saison en cours. L\'ami la découvrira juste avant le match prévu.</p>'
}
  if(f.k==='salaire'){const C=(L.etat.teams||[]).find(t=>String(t.id)===String(f.club)),J=((C&&C.joueurs)||[]).filter(p=>!p.pret&&!p.mercenaire&&!p.mort);if(J.length&&!J.some(p=>String(p.id)===String(f.jid)))f.jid=String(J[0].id);const pj=J.find(p=>String(p.id)===String(f.jid));if(f.sal===undefined&&pj)f.sal=String(pj.sal);
    h+='<label class="lg-mini large">Quel joueur'+sel('hap:jid',J.map(p=>[p.id,p.nom+' · '+p.sal+' po par match']),f.jid)+'</label>'+nb('sal','Nouveau salaire (po par match)',1,30)+'<p class="note">Valable jusqu\'à la fin de la saison : à l\'intersaison, il retrouve son salaire d\'avant. Une ligne de la gazette le raconte au club.</p>'}
  if(f.k==='pacte')h+='<p class="note">Le club reçoit la proposition sur l\'écran du match. Il choisit 1 à 3 joueurs à sacrifier (jamais une légende) : chacun est remplacé par un joueur du Chaos du même poste, plus fort (+10 au poste). À 3 sacrifices, l\'Avatar du Chaos frappe à la porte (un seul dans la ligue) : un passeur mythique, +4 % en attaque et des buts surprises, mais il dévore un joueur du club environ un match sur six.</p>';
  if(f.k==='cadeau')h+=ch('titre','Titre du paquet',80,'Un cadeau sous le sapin')+ch('texte','Votre mot',600,'Le commissaire a pensé à vous. Joyeux Noël, patron !')+'<p class="note"><b>Pour tous les amis d\'un coup</b> (le club choisi plus haut ne compte pas). Chacun trouve un paquet dans son courrier, le déballe et reçoit <b>un bon pour un stage gratuit</b> : le prochain stage d\'un de ses joueurs (de note ou de talent) ne lui coûtera rien. Immédiat, même à l\'intersaison.</p>';
  if(f.k==='don')h+=nb('po','Montant (po)',1,500)+ch('titre','Titre',80,'Un cadeau tombé du ciel')+ch('texte','Votre texte',600,'Merci pour tes retours sur le jeu !')+'<p class="note">Immédiat, à tout moment (même à l\'intersaison) : les po arrivent tout de suite dans sa caisse, sans rien à accepter.</p>';
  if(f.k==='joueur')h+=ch('nom','Nom du joueur',40,'Hugo le Terrible')+'<div class="lg-grille">'
    +'<label class="lg-mini">Joueur ou joueuse'+sel('hap:sexe',[['m','Joueur'],['f','Joueuse']],f.sexe)+'</label>'+(f.poste==='Pilier'?'<label class="lg-mini">Créature'+sel('hap:espece',ESPECE_IDS.map(k=>[k,ESPECES[k].nom]),f.espece)+'</label>':'<label class="lg-mini">Peuple'+sel('hap:race',RACE_IDS.map(k=>[k,RACES[k].nom]),f.race)+'</label>')+'<label class="lg-mini">Poste'+sel('hap:poste',POSTE_IDS.map(k=>[k,k]),f.poste)+'</label>'
    +nb('f','Force',15,97)+nb('v','Vitesse',15,97)+nb('t','Adresse',15,97)+nb('sp','Spécialité',0,95)+nb('age','Âge',16,40)+'<label class="lg-mini">Trait'+sel('hap:trait',[['aucun','Aucun']].concat(TRAIT_IDS_LABO.map(k=>[k,TRAITS[k].nom])),f.trait)+'</label><label class="lg-mini">Potentiel'+sel('hap:pot',[['0','Au hasard'],['1','1 étoile'],['2','2 étoiles'],['3','3 étoiles'],['4','4 étoiles'],['5','5 étoiles']],f.pot)+'</label>'+nb('prime','Prime à payer (po)',0,500)+'</div>'+atoutsHap(f,sel)+tetesHap(f)
    +ch('titre','Titre',80,'Une légende frappe à la porte')+ch('texte','Votre texte',600,'Il a entendu parler de votre club et veut en être.')
    +'<p class="note">Repères : un bon joueur de départ a environ 60 à 70 dans sa note principale ; au-delà de 85, c\'est une vedette. Âge vide : au hasard. Un joueur déjà proche de ses plafonds n\'atteint pas toujours les étoiles demandées.</p>';
  return h+'<button class="gros" data-l="happening"'+(LG.occupe?' disabled':'')+'>Envoyer le happening</button></div>';
}

/* l'écran « multi » de jeu-fiche.js nous passe la main */
window.vueLigueAmis=function(){
  if(LG.etat==='debut'){LG.etat='connexion';connecter()}
  return LG.ecran==='creer'?vueCreer():LG.ecran==='rejoindre'?vueRejoindre():LG.ecran==='ligue'?vueLigueOuverte():vueAccueilLigue();
};

/* ---------- Saisies et clics ---------- */
document.addEventListener('input',ev=>{
  const b=ev.target;if(!b||!b.dataset||(S&&!S.enLigue))return;
  if(b.dataset.champ)LG.form[b.dataset.champ]=b.value;
  if(b.dataset.mise)LG.saisie[b.dataset.mise]=b.value;
  if(b.dataset.sup)LG.supNom=b.value;
  if(b.dataset.hap&&b.tagName==='INPUT')LG.hap[b.dataset.hap]=b.value;
  if(b.dataset.cs)LG.cs[b.dataset.cs]=b.value;
  if(b.dataset.ech==='po'){LG.ech=LG.ech||{vers:null,donne:[],recoit:[],po:0};LG.ech.po=(LG.ech.sens<0||LG.ech.po<0?-1:1)*Math.min(500,Math.abs(Math.round(Number(b.value)||0)));if(LG.ech.po)LG.ech.sens=Math.sign(LG.ech.po)} /* 18/12 : échanges entre amis */
});
document.addEventListener('change',ev=>{
  const b=ev.target;if(!b||!b.dataset||(S&&!S.enLigue)||(!S&&ecran!=='multi'))return;
  if(b.dataset.ech==='po'){rendre();return} /* 01/01 : le montant de chaque versement se met à jour */
  if(b.dataset.fichier==='ligue'&&b.files&&b.files[0]){const file=b.files[0];b.value='';const L=LG.L;
    file.text().then(t=>{let f;try{f=JSON.parse(t)}catch(e){informer('Fichier illisible','Ce fichier n\'est pas une sauvegarde de ligue Wood Bowl.');redessiner();return}
      const quand=f&&f.date?new Date(f.date).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'}):'?';
      demander('Restaurer ce fichier ?','La ligue « '+(f&&f.nom||'?')+' » revient à son état du '+quand+', pour tout le monde. Ce qui s\'est passé depuis est perdu (l\'état actuel est gardé dans les sauvegardes, au cas où).','Restaurer',()=>faire({action:'restaurerFichier',ligue:L.id,fichier:f},async()=>{LG.sauv=null;informer('C\'est fait','La ligue a été restaurée depuis le fichier.')}));redessiner()});return}
  const c=b.dataset.sel;if(!c)return;const v=b.value,L=LG.L;
  if(c.startsWith('hap:')){LG.hap[c.slice(4)]=v;rendre();return}
  if(c==='ann:poste'){LG.annPoste=v;return}
  if(c==='draft:race'){LG.filtreR=v;rendre();return}
  if(c.startsWith('cs:')){LG.cs[c.slice(3)]=v;return}
  if(c==='ech:vers'){LG.ech=Object.assign({donne:[],po:0},LG.ech||{},{vers:Number(v),recoit:[]});rendre();return}
  if(c==='ech:pret'||c==='ech:fois'){LG.ech[c.slice(4)]=Number(v);rendre();return}
  if(c==='ech:sens'){const f=LG.ech,n=Number(v);f.sens=n;f.po=n?n*Math.abs(f.po||0):0;if(!n)f.fois=1;rendre();return}
  if(c==='reg:ia'){faire({action:'reglages',ligue:L.id,reglages:{iaFairplay:v!=='normal',iaDouce:v==='sparring'}});return}
  if(c.startsWith('reg:')){const k=c.slice(4);faire({action:'reglages',ligue:L.id,reglages:{[k]:k==='amical'||k==='nuit'||k==='allerSimple'||k==='vestLegendes'||k==='iaFairplay'||k==='decouverte'||k==='anticipe'||k==='marcheQuotidien'?v==='1':k==='mode'||k==='depart'||k==='themeImpose'?v:Number(v)}});return}
});
document.addEventListener('toggle',ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains('lg-reg'))LG.regOuvert=d.open},true);
function clubSaisi(){const f=LG.form;return{nom:f.club.trim(),couleur:f.couleur,peuple:f.peuple}}
async function ouvrir(id){if(LG.voeuT)envoyerVoeux();LG.id=id;LG.edK=0;LG.edMatch=null;LG.L=null;LG.clubs=[];LG.vue=null;LG.mises={};LG.saisie={};LG.signature='';LG.ordres=null;LG.gaz=null;LG.gazettes=[];LG.versT=LG.pleinT=0;LG.dernierEnvoi='';LG.voeuLoc=undefined;LG.ecran='ligue';LG.onglet='ligue';redessiner();await recharger(false)}
document.addEventListener('click',ev=>{
  const b=ev.target.closest&&ev.target.closest('[data-l]');if(!b||(S&&!S.enLigue)||(!S&&ecran!=='multi'))return;
  if(b.disabled)return;
  const a=b.dataset.l,v=b.dataset.v,id=Number(b.dataset.id),f=LG.form,L=LG.L;
  Son.toucher();Son.jouer('clic');
  switch(a){
    case'reessayer':connecter();break;
    case'accSuiv':if(typeof LG.accueil==='number'&&LG.accueil<ACCUEIL.length-1)LG.accueil++;else finAccueil();break;
    case'accPasser':finAccueil();break;
    case'aller':LG.ecran=v;if(v==='accueil'){LG.id=null;LG.L=null;if(LG.uid)API.ligues(LG.uid).then(x=>{LG.ligues=x;redessiner()},()=>{})}break;
    case'onglet':if(enJeuLigue()&&moiClub()&&v!=='ligue'&&!enClub()){if(allerClubDepuis(v))break}if(enClub()&&enJeuLigue()&&v!=='ligue'){allerClubDepuis(v);break} /* 21/12 : une seule navigation */if(v==='mercato'&&moiClub()&&LG.L&&LG.L.etat&&!LG.L.etat.draft){entrerClub('marche');return}if(v==='gazette'){const g=(LG.gazettes||[])[LG.gazettes.length-1];if(g)marquerVu('g'+cleGaz(g))}if(v==='club'||v==='gazette'){entrerClub(v==='club'?'vestiaire':'gazette');return}LG.onglet=v;break;
    case'couleur':f.couleur=v;break;
    case'peuple':f.peuple=v;break;
    case'filtre':LG.filtre=v;break;
    case'montrer':LG.montrerCode=!LG.montrerCode;break;
    case'rappelVu':try{localStorage.setItem(v,'1')}catch(e){}break;
    case'pushOn':activerPush();return;
    case'pushOff':desactiverPush();return;
    case'pushType':typePush(v);return;
    case'pushEssai':essaiPush();return;
    case'inviter':{const u=lienInvit(v),t='Rejoins ma ligue Wood Bowl : crée ton club ici.';if(navigator.share)navigator.share({title:'Wood Bowl',text:t,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t+' '+u).then(()=>{informer('Copié','Le lien d\'invitation est dans le presse-papiers : collez-le dans un message à votre ami.');redessiner()},()=>{});return}
    case'copier':if(navigator.clipboard)navigator.clipboard.writeText(v).then(()=>{informer('Copié','Le code est dans le presse-papiers.');redessiner()},()=>{});return;
    case'ouvrir':ouvrir(v);return;
    case'formDec':f.decouverte=!!b.checked;return;
    case'creer':if(!f.pseudo.trim()){informer('Il manque votre pseudo','Choisissez le nom sous lequel vos amis vous verront.');break}
      faire({action:'creer',nom:f.nomLigue,pseudo:f.pseudo,club:clubSaisi(),reglages:f.decouverte?{decouverte:true}:undefined},async r=>{LG.ligues=await API.ligues(LG.uid);await ouvrir(r.ligue)});return;
    case'rejoindre':if(!f.code.trim()){informer('Il manque le code','Demandez le code d\'invitation à votre ami.');break}if(!f.pseudo.trim()){informer('Il manque votre pseudo','Choisissez le nom sous lequel vos amis vous verront.');break}
      faire({action:'rejoindre',code:f.code,pseudo:f.pseudo,club:clubSaisi()},async r=>{f.code='';if(LG.invite){LG.invite=null;try{history.replaceState(history.state,'',location.pathname)}catch(e){}}LG.ligues=await API.ligues(LG.uid);await ouvrir(r.ligue)});return;
    case'ramener':if(!LG.code)break;empreinte(LG.code).then(h=>faire({action:'retrouver',hash:h},async()=>{LG.ailleurs=false;LG.ligues=await API.ligues(LG.uid);informer('Clubs ramenés','Vos clubs sont de nouveau sur cet appareil. Pensez à réactiver les notifications ici si vous les voulez.')}));return
    case'retrouver':{const c=nettoyerCode(f.codeSecret);if(c.split('-').length<4){informer('Code incomplet','Le code secret compte quatre mots, par exemple : gourdin-orque-biere-lune.');break}
      empreinte(c).then(h=>faire({action:'retrouver',hash:h},async()=>{LG.code=c;try{localStorage.setItem(CLE_CODE,c)}catch(e){}f.codeSecret='';LG.ligues=await API.ligues(LG.uid);informer('Clubs retrouvés','Vos clubs sont maintenant sur cet appareil. Pour rejouer sur l\'autre, ouvrez-y la ligue : un bouton « Ramener mes clubs ici » les y renverra.')}));return}
    case'supprimer':{if((LG.supNom||'').trim()!==String(L.nom).trim()){informer('Nom à retaper','Tapez exactement le nom de la ligue : '+esc(L.nom),'refus');break}
      demander('Supprimer « '+esc(L.nom)+' » ?','Tout disparaît pour tous les joueurs de la ligue. C\'est définitif.','Supprimer',()=>{faire({action:'supprimer',ligue:L.id,nom:LG.supNom},async()=>{LG.supNom='';LG.id=null;LG.L=null;LG.ecran='accueil';LG.ligues=await API.ligues(LG.uid);informer('Ligue supprimée','Elle a disparu pour tout le monde.')})});break}
    case'quitter':demander('Quitter cette ligue ?','Votre inscription sera annulée.','Quitter',()=>{faire({action:'quitter',ligue:L.id},async()=>{LG.id=null;LG.L=null;LG.ecran='accueil';LG.ligues=await API.ligues(LG.uid)})});break;
    case'demarrer':{const sd=(L.reglages||{}).depart==='vestiaire'&&!LG.clubs.some(c=>c.user_id&&!c.vestiaire);
      demander(sd?'Lancer la saison ?':'Lancer la draft ?',sd?'Les inscriptions seront closes. Chacun arrive avec son club du vestiaire et le premier mercato s\'ouvre tout de suite.':'Les inscriptions seront closes et le premier tour d\'enchères commencera tout de suite pour tout le monde.',sd?'Lancer la saison':'Lancer la draft',()=>{LG.onglet='ligue';faire({action:'demarrer',ligue:L.id})});break}
    case'ranger':demander('Ranger une copie de votre club ?','Votre club continue sa vie ici. Une copie (joueurs, staff, stade, couleurs, album) est rangée dans votre vestiaire pour venir avec dans une autre ligue. Si vous aviez déjà rangé ce club, la nouvelle copie remplace l\'ancienne.','Ranger la copie',()=>faire({action:'ranger',ligue:L.id},async r=>{LG.vest=undefined;informer(r.remplace?'Copie mise à jour':'Rangé dans votre vestiaire','Votre club ('+pl((r.resume&&r.resume.n)||0,'joueur','joueurs')+') vous attend dans « Mes ligues › Mon vestiaire ».')}));break;
    case'vestOter':{const x=(LG.vest||[]).find(c=>c.id===v);demander('Retirer '+(x?x.nom:'ce club')+' du vestiaire ?','Seule la copie disparaît : le club continue de jouer dans sa ligue.','Retirer',()=>faire({action:'vestiaire-oter',id:v},async()=>{LG.vest=undefined}));break}
    case'choisirVest':faire({action:'choisirVestiaire',ligue:L.id,id:v||null},async()=>{});return;
    case'lancer':demander(L.phase==='saison'&&(L.etape!=='mercato'||uneEtapeCli())?'Jouer la journée maintenant ?':'Passer à l\'étape suivante ?','Tout ce qui n\'a pas été réglé par les joueurs absents sera joué en pilote automatique. C\'est irréversible.','Oui, maintenant',()=>{faire({action:'lancer',ligue:L.id})});break;
    case'guideLu':marquerGuide();break;
    case'edition':LG.edK=Number(v);LG.edMatch=null;break;
    case'edMatch':LG.edMatch=LG.edMatch===v?null:v;LG.edRecit=null;break;
    case'edRecit':LG.edRecit=LG.edRecit===v?null:v;break;
    case'avisOk':marquerVu(b.dataset.k);break;
    case'avis':{const k=b.dataset.k;try{if(courrierVu)fermerCourrier()}catch(e){} /* 18/12 : le bouton d'un avis lu dans le courrier mène ailleurs : le courrier se ferme */if(k&&k[0]==='g')marquerVu(k);if(v==='mercato'&&moiClub()&&LG.L&&LG.L.etat&&!LG.L.etat.draft){entrerClub('marche');return}if(v==='club'||v==='match'||v==='gazette'){entrerClub(v==='gazette'?'gazette':'vestiaire');return}LG.onglet=v;break}
    case'pause':faire({action:'pause',ligue:L.id});return;
    case'suivi':faire({action:'suivi',ligue:L.id},async r=>{LG.suivi=r});return;
    case'exporter':faire({action:'exporter',ligue:L.id},async r=>{const f=r.fichier;const d=(f.date||'').slice(0,10);
      LG.fichierPret={nom:'wood-bowl-'+String(L.nom||'ligue').normalize('NFD').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()+'-'+d+'.json',texte:JSON.stringify(f)}});return;
    case'enregistrerFichier':if(LG.fichierPret)telechargerFichier(LG.fichierPret.nom,LG.fichierPret.texte);return; /* un toucher neuf : le partage du téléphone l'exige (après un appel au serveur, il refusait sans rien dire) */
    case'voirSauv':faire({action:'sauvegardes',ligue:L.id},async r=>{LG.sauv=r.liste||[]});return;
    case'restaurer':demander('Revenir à cette sauvegarde ?','Toute la ligue revient à ce moment-là, pour tout le monde. Ce qui s\'est passé depuis est perdu.','Revenir ici',()=>faire({action:'restaurer',ligue:L.id,cle:v},async()=>{LG.sauv=null;await recharger()}));return;
    case'sansIA':{const E=L.etat||{},go=()=>faire({action:'sansIA',ligue:L.id,quand:v},async r=>{if(r.msg)informer('Entre amis',esc(r.msg))});
      if(v==='maintenant')demander('Retirer les clubs de l\'ordinateur maintenant ?',((E.jour||0)>0?'<b>Le championnat et la coupe repartent de la première journée</b> : les résultats déjà joués cette saison sont annulés. ':'Un nouveau calendrier est tiré. ')+'Les joueurs, les caisses et les progrès de chacun sont gardés. Leurs joueurs à eux quittent la ligue.','Les retirer',go);else{go();return}break}
    case'loi':faire({action:'loi',ligue:L.id,loi:v},async r=>{if(r.msg)informer('Loi de la saison',esc(r.msg))});return;
    case'caisse':{const f=LG.cs,po=Math.round(Number(f.po)),T=(L.etat.teams||[])[Number(f.club)];if(!po||Math.abs(po)>300){informer('Montant invalide','Entre −300 et +300 po, différent de 0.');break}
      demander((po>0?'Verser '+po+' po à ':'Retirer '+(-po)+' po à ')+(T?T.nom:'ce club')+' ?','Tous les amis en seront informés'+(f.motif.trim()?', avec le motif.':'.'),'Appliquer',()=>{faire({action:'caisse',ligue:L.id,club:Number(f.club),po,motif:f.motif},async()=>{f.motif='';informer('Caisse corrigée','C\'est fait.')})});break}
    case'reprendre':faire({action:'reprendre',ligue:L.id});return;
    case'adjoint':faire({action:'adjoint',ligue:L.id,club:id,oui:v==='1'});return;
    case'exclure':{const c=LG.clubs.find(x=>x.club_index===id);demander('Exclure '+(c?c.pseudo:'ce membre')+' ?',L.phase==='inscriptions'?'Son inscription sera annulée.':'Son club continuera de jouer, dirigé par l\'ordinateur. Vous pourrez le confier à un autre ami.','Exclure',()=>{faire({action:'exclure',ligue:L.id,club:id})});break}
    case'confier':faire({action:'confier',ligue:L.id,club:id},async r=>{informer('Code de reprise : '+r.code,'Donnez ce code à votre ami. Il le saisit dans « Rejoindre une ligue avec un code » et reprend le club tel qu\'il est. Le code ne sert qu\'une fois.')});return;
    case'hapTete':LG.hap.tete=v||'';break;
    case'mercOng':LG.mercOng=v;LG.lgOuvert=null;break;
    case'versPorte':LG.mercOng=v;LG.lgOuvert=null;fiche=null;courrierVu=false;entrerClub('marche');window.scrollTo(0,0);break; /* 28/12 */
    case'echDonne':case'echRecoit':{const f=LG.ech=LG.ech||{vers:null,donne:[],recoit:[],po:0},k=a==='echDonne'?'donne':'recoit';if(f[k].includes(id))f[k]=f[k].filter(x=>x!==id);else if(f[k].length<3)f[k].push(id);break}
    case'echType':{const f=LG.ech=LG.ech||{vers:null,donne:[],recoit:[],po:0};f.pret=Number(b.dataset.v)||0;break}
    case'echEnvoyer':{const f=LG.ech;if(!f)break;geste({k:'echPropose',vers:f.vers,donne:f.donne,recoit:f.recoit,po:f.po,pret:f.pret||0,fois:f.fois||1},(r,ok)=>{if(ok){LG.ech={vers:f.vers,donne:[],recoit:[],po:0};Son.jouer('carte');informer(f.pret?'Prêt':'Échange',esc(r.msg||'Proposition envoyée.'))}});break}
    case'echRep':{const e=mesEch().find(x=>x.id===b.dataset.id);if(!e)break;
      if(v==='oui')demander(e.pret?'Accepter le prêt ?':'Accepter l\'échange ?',(e.pret?'Prêt '+(e.pret>=99?'jusqu\'à la fin de la saison':'de '+e.pret+' journées')+'. ':'')+'Vous recevez '+(e.noms.donne.length?e.noms.donne.map(esc).join(', '):'aucun joueur')+' contre '+(e.noms.recoit.length?e.noms.recoit.map(esc).join(', '):'aucun joueur')+(e.po?(e.po>0?' et '+e.po+' po de leur part':' et vous payez '+(-e.po)+' po'):'')+(e.po&&e.fois>1?', en '+e.fois+' fois (un versement par journée)':'')+'. '+(e.pret?'À la fin, chacun récupère ses joueurs. Un joueur blessé rentre blessé ; s\'il meurt, il est perdu.':'C\'est définitif.'),'Conclure',()=>geste({k:'echRepond',id:e.id,oui:true},(r,ok)=>{if(ok){Son.jouer('fanfare');informer('Échange conclu',esc(r.msg||''))}}));
      else geste({k:'echRepond',id:e.id,oui:false,annule:v==='annule'});break}
    case'lgOuvrir':LG.lgOuvert=id;break;
    case'venteRetirer':geste({k:'retirerVente',id},(r,ok)=>{if(ok&&r.msg)informer('Vente',esc(r.msg))});break; /* 18/12 */
    case'agenda':try{fichierAgenda()}catch(e){informer('Impossible','Le fichier d\'agenda n\'a pas pu être créé.')}return;
    /* LABO 10/10 : préréglages du rythme, tribune des coachs */
    case'preset':faire({action:'reglages',ligue:L.id,preset:v},async()=>{informer('Rythme « '+({tranquille:'Tranquille',normal:'Normal',soiree:'Soirée'}[v]||v)+' »','C\'est réglé. Le changement s\'applique à partir de la prochaine étape.')});return;
    case'defi':{const[vers,enjeu]=String(v).split(':');geste({k:'defi',vers:+vers,enjeu},(r,ok)=>{if(ok){Son.jouer('fanfare');informer('Défi lancé !','Votre adversaire est prévenu. S\'il relève le défi, la gazette tranchera après le match.')}});break}
    case'defiRep':{const[de,oui]=String(v).split(':');geste({k:'defiRep',de:+de,oui:oui==='1'},(r,ok)=>{if(ok&&oui==='1')Son.jouer('fanfare')});break}
    case'tacite':{const m=monEquipe(),v2=!(m&&m.gest&&m.gest.tacite);if(m){m.gest=m.gest||{};m.gest.tacite=v2}geste({k:'tacite',v:v2});break} /* 29/12 : visible tout de suite */
    case'valider':{if(Date.now()-(LG.etapeDepuis||0)<1500){informer('Un instant','L\'écran vient de changer : vérifiez votre équipe, puis touchez de nouveau le bouton.');break} /* étape apparue il y a moins d'1,5 s : sans doute un double appui */
      const tout=()=>faire({action:'valider',ligue:L.id,etape:v},async r=>{if(r.tous&&!r.avance&&r.echeance){Son.jouer('fanfare');informer('Tout le monde est prêt !',(v==='preparation'||marcheFermeCli()?'Le coup d\'envoi est avancé : ':'La clôture du mercato est avancée : ')+quand(r.echeance)+'. Tous les coachs sont prévenus.');return}if(r.avance){if(typeof direct!=='undefined'&&direct)return; /* 30/12 : le match en images a déjà commencé : pas d'avis par-dessus */informer('Tout le monde est prêt !',v==='preparation'?'Le match vient de se jouer : la gazette est sortie.':v==='mercato'?(uneEtapeCli()?(marcheFermeCli()?'Le match':'Le mercato est dépouillé et le match')+' vient de se jouer : la gazette est sortie.':marcheFermeCli()?'Réglez votre équipe pour le match.':'Le mercato est clos : voyez vos recrues et réglez votre équipe.'):v.startsWith('draft-')?'Le tour de draft est clos : voyez vos recrues.':'La nouvelle saison commence.')}else{Son.jouer('piece');const m=monEquipe();if(m){m.gest=m.gest||{};m.gest.valide=v.startsWith('draft-')?v+'-'+LG.L.version:cleEtape()} /* coché tout de suite, sans attendre le rechargement */
          informer('✓ C\'est validé !',(r.reste?'Il manque encore '+r.reste+' coach'+(r.reste>1?'s':'')+'. ':'')+'Pas besoin de rappuyer : vous pouvez encore modifier jusqu\'à la fin de l\'étape.')}});
      if(v==='mercato'||v.startsWith('draft-')){
        /* montants tapés sans appuyer sur « Miser » : on les place avant de valider */
        const lot=(L.etat.draft?L.etat.draft.vivier:(LG.vue&&LG.vue.marche))||[],moi=LG.vue&&LG.vue.club,tour=L.etat.encheres&&L.etat.encheres.tour;
        const enAttente=Object.keys(LG.saisie).map(Number).map(k=>({p:lot.find(x=>x.id===k),m:Math.floor(Number(LG.saisie[k]))})).filter(x=>x.p&&x.m>0&&x.m!==LG.mises[x.p.id]);
        if(enAttente.length&&moi&&tour){
          const ok=enAttente.filter(x=>x.m>=(x.p.plancher||1)&&x.m<=moi.or),ko=enAttente.filter(x=>!ok.includes(x));
          demander('Placer vos mises ?','Vous avez tapé '+(enAttente.length>1?'des montants':'un montant')+' sans appuyer sur « Miser » :<br>'+enAttente.map(x=>'• '+esc(x.p.nom)+' : '+x.m+' po'+(ko.includes(x)?' <i>(impossible : minimum '+(x.p.plancher||1)+' po, caisse '+moi.or+' po)</i>':'')).join('<br>')+(ok.length?'<br>Elles seront placées, puis votre choix validé.':''),ok.length?'Placer et valider':'Valider quand même',
            async()=>{for(const x of ok){const r=await API.miser(L.id,moi.id,tour,x.p.id,x.m);if(!r.erreur){LG.mises[x.p.id]=x.m;delete LG.saisie[x.p.id]}}tout()});break}
        /* 29/12 (Juju) : la question ne reste qu'à la draft d'ouverture, où passer un tour coûte des joueurs ; plus jamais au mercato (souvent fermé, et une mise oubliée est déjà signalée au-dessus) */
        if(v.startsWith('draft-')&&!Object.keys(LG.mises).length){demander('Valider sans miser ?','Vous n\'avez misé sur personne. Si vous vouliez miser, tapez le montant puis appuyez sur « Miser » avant de valider.','Valider sans miser',tout);break}
      }
      if(v==='preparation'){const O=typeof oublis==='function'&&S&&S.enLigue?oublis():[];demander(O.length?'À voir avant de valider':'Tout est prêt ?',(O.length?'<ul class="oublis">'+O.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'Rien n\'est oublié : équipe complète et en forme. ')+(anticipeCli()?'Si tous les clubs valident, le match part plus tôt. Sinon, il se joue à l\'heure prévue. D\'ici là, vous pouvez encore changer vos réglages.':'Le match se jouera dès que tous les clubs auront validé. D\'ici là, vous pouvez encore changer vos réglages.'),O.length?'Valider quand même':'Tout est prêt',tout);break}
      tout();break}
    case'annonce':{const cout=ANNONCE_PRIX_UI[v>1?2:1],po=LG.annPoste||'Coureur';demander((v>1?'Gros titres':'Petite annonce')+' : '+po.toLowerCase()+' ?','Coût : <b>'+cout+' po</b>. Les réponses arriveront avec vos prochaines offres privées, après le match.','Payer '+cout+' po',()=>{geste({k:'annonce',poste:po,niv:Number(v)},(r,ok)=>{if(ok){Son.jouer('piece');informer('Annonce parue',esc(r.msg||''))}})});break}
    case'prive':{const moi=monEquipe();const p=moi&&((moi.gest&&moi.gest.marcheP)||[]).find(x=>x.id===id);if(!p)break;
      demander('Recruter '+p.nom+' ?','Prix : <b>'+p.prixP+' po</b>, tout de suite, sans enchère. Salaire d\'environ '+salaire(p)+' po par match.','Payer '+p.prixP+' po',()=>{geste({k:'prive',id},(r,ok)=>{if(ok){Son.jouer('piece');informer('Recrue',esc(r.msg||''))}})});break}
    case'miser':{const lot=L.etat.draft?L.etat.draft.vivier:(LG.vue&&LG.vue.marche)||[];const p=lot.find(x=>x.id===id),moi=LG.vue&&LG.vue.club,m=Math.floor(Number(LG.saisie[id]!==undefined?LG.saisie[id]:LG.mises[id]));if(!p||!moi)break;
      const min=p.plancher||1;
      if(!(m>=min)){informer('Mise trop basse','La mise minimale pour '+p.nom+' est de '+min+' po.');break}
      {const rsv=L.phase==='draft'&&L.etat.reglages&&L.etat.reglages.reserve||0;if(m>moi.or-rsv){informer('Mise trop haute','Vous ne pouvez pas miser plus que votre caisse'+(rsv?', réserve de '+rsv+' po mise à part ('+(moi.or-rsv)+' po)':' ('+moi.or+' po)')+'.');break}}
      if(L.phase==='draft'?effectifPlein(moi):(effectifPlein(moi)&&moi.gest&&moi.gest.attente)){informer('Effectif complet',L.phase==='draft'?'Vous avez déjà '+MAX_EFFECTIF+' joueurs.':MSG_ATTENTE);break}
      ecriture();API.miser(L.id,moi.id,L.etat.encheres.tour,id,m).catch(()=>({erreur:'Le serveur ne répond pas.'})).then(r=>{ecriture();if(r.erreur)informer('Impossible',r.erreur);else{LG.mises[id]=m;delete LG.saisie[id];Son.jouer('piece')}redessiner()});return}
    case'sortirClub':sortirVersLigues();break;
    case'jour':{const r=Object.assign({jours:[1,3,5]},L.reglages||{},(L.etat&&L.etat.reglages)||{});const j=r.jours.slice(),n=Number(v),i=j.indexOf(n);if(i>=0){if(j.length<=1){informer('Il faut au moins un jour de match','');break}j.splice(i,1)}else j.push(n);faire({action:'reglages',ligue:L.id,reglages:{jours:j.sort()}});return}
    case'repousser':{const t=Math.max(Date.now()+60000,new Date(L.echeance).getTime()+Number(v)*3600000);faire({action:'reglages',ligue:L.id,reglages:{},echeance:new Date(t).toISOString()});return}
    case'fixerEch':{const e=document.querySelector('[data-ech]');const t=e&&e.value?new Date(e.value).getTime():NaN;
      if(!Number.isFinite(t)){informer('Date invalide','Choisissez une date et une heure.');redessiner();return}
      faire({action:'reglages',ligue:L.id,reglages:{},echeance:new Date(Math.max(Date.now()+60000,t)).toISOString()});return}
    case'happening':{const f=LG.hap;let hp;
      if(f.k==='don')hp={k:'don',po:Number(f.po),titre:f.titre,texte:f.texte};
      else if(f.k==='cadeau')hp={k:'cadeau',titre:f.titre,texte:f.texte};
      else if(f.k==='salaire')hp={k:'salaire',id:Number(f.jid),sal:Number(f.sal)};
      else if(f.k==='joueur'){if(!f.nom.trim()){informer('Il manque le nom du joueur','');break}hp={k:'joueur',titre:f.titre,texte:f.texte,joueur:{nom:f.nom.trim(),sexe:f.sexe,race:f.race,poste:f.poste,f:Number(f.f),v:Number(f.v),t:Number(f.t),sp:Number(f.sp),prime:Number(f.prime),trait:f.trait,pot:Number(f.pot)||0,...(f.don?{don:f.don}:{}),...(f.pv?{pv:f.pv}:{}),...(f.poste==='Pilier'?{espece:f.espece}:{}),...(Number(f.age)?{age:Number(f.age)}:{}),...(f.tete&&tetesDuPeuple(f).includes(f.tete)?{tete:f.tete}:{})}}}
      else if(f.k==='legende')hp={k:'legende',id:f.leg,prime:Number(f.prime)||0,dans:Number(f.dans)||0,titre:f.titre,texte:f.texte};
      else hp={k:f.k};
      faire({action:'happening',ligue:L.id,club:Number(f.club),happening:hp},async()=>{if(hp.k==='cadeau'){informer('Cadeaux déposés','Chaque ami a un paquet qui l\'attend dans son courrier. Il le verra à sa prochaine ouverture de l\'appli.');return}if(hp.k==='don'){informer('Virement fait',hp.po+' po sont déjà dans la caisse du club. L\'ami le verra dans son courrier (« Virement de la ligue ») et dans sa gazette.');return}informer('Happening envoyé',hp.dans>0?'La légende frappera à sa porte dans '+pl(hp.dans,'match')+'. Personne n\'est prévenu, pas même lui.':'Le club le découvrira dans son onglet « Mon club ».')});return}
    case'retirer':{const moi=LG.vue&&LG.vue.club;if(!moi)break;ecriture();API.retirer(L.id,moi.id,L.etat.encheres.tour,id).catch(()=>({erreur:'Le serveur ne répond pas.'})).then(r=>{ecriture();if(r.erreur)informer('Impossible',r.erreur);else{delete LG.mises[id];delete LG.saisie[id]}redessiner()});return}
  }
  rendre();
});
})();
