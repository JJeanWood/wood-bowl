/* Wood Bowl : service worker (28/12 : OUVERTURE IMMÉDIATE).
   - Le code (html, js, css) est servi depuis le téléphone, sans attendre le réseau. Avant, chaque ouverture redemandait les 28 fichiers au site.
   - Nouvelle version : CODE_V (l'empreinte de tous les fichiers de CODE) change à chaque modification du code. Le navigateur voit alors un sw.js différent, télécharge
     TOUS les fichiers dans un cache à part, vérifie l'empreinte (jamais un mélange de deux versions), puis attend le mot « passe » de la page (index.html).
     APRÈS TOUTE MODIFICATION DU CODE : node multijoueur/empreinte.js --ecrire, sinon personne ne reçoit la mise à jour (test_decoupage le vérifie).
   - Les images et musiques : d'abord le cache ; changer VERSION pour les renouveler. */
const VERSION='wb-55';
const CODE_V='226ce920c823c04b';
const CODE=['./index.html','./style.css','./moteur.js','./legendes.js','./carriere.js','./gazette.js','./gazette2.js','./son.js','./lz-string.js','./jeu-base.js','./jeu-intersaison.js','./jeu-gazette.js','./jeu-marche.js','./jeu-fiche.js','./jeu-vestiaire.js','./jeu-match.js','./jeu-terrain.js','./jeu-plan.js','./jeu-plateau.js','./jeu-equipe.js','./jeu-courrier.js','./jeu-club.js','./jeu-ecran.js','./jeu-rendu.js','./jeu-actions.js','./effets.js','./ligue-ui.js','./multijoueur/config.js','./multijoueur/supabase.js','./manifest.webmanifest'];
const CC='code-'+CODE_V,POL='wb-polices';
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function installer(){
  const R=await Promise.all(CODE.map(u=>fetch(new Request(u,{cache:'reload'}))));if(R.some(x=>!x.ok))throw new Error('fichier manquant');
  const B=await Promise.all(R.map(x=>x.clone().arrayBuffer())),H=[];for(const b of B)H.push(hex(await crypto.subtle.digest('SHA-256',b)));
  const v=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(H.join('')))).slice(0,16);
  if(v!==CODE_V)throw new Error('mise en ligne en cours : on réessaiera à la prochaine ouverture');
  const c=await caches.open(CC);await Promise.all(CODE.map((u,i)=>c.put(u,R[i])));
}
self.addEventListener('install',e=>e.waitUntil(installer()));
self.addEventListener('message',e=>{if(e.data==='passe')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==CC&&k!==POL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const dabordCache=(nom,r)=>caches.open(nom).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x})));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com/.test(u.host))e.respondWith(dabordCache(POL,r));return} /* polices Google : gardées d'une version à l'autre */
  if(/\/(img|mus|icones)\//.test(u.pathname)){e.respondWith(dabordCache(VERSION,r));return}
  e.respondWith(caches.open(CC).then(c=>c.match(r.mode==='navigate'?'./index.html':r,{ignoreSearch:true})).then(m=>m||fetch(r,{cache:'no-cache'})));
});
/* Notifications de la ligue (envoyées par le serveur, même appli fermée) */
self.addEventListener('push',e=>{
  let m={};try{m=e.data?e.data.json():{}}catch(x){m={titre:'Wood Bowl',corps:e.data?e.data.text():''}}
  const corps=(m.corps||'')+(m.ligue?'\n'+m.ligue:'');
  e.waitUntil(self.registration.showNotification(m.titre||'Wood Bowl',{body:corps,icon:'icones/icone-192.png',tag:m.tag||undefined,renotify:!!m.tag,data:{url:m.url||'./'},lang:'fr'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const c=cs.find(x=>x.url.startsWith(self.registration.scope));if(c)return c.focus();return self.clients.openWindow(url)}));
});
