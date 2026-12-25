/* Wood Bowl : service worker.
   - Le code (html, js, css) : d'abord le réseau, pour toujours avoir la dernière version ; le cache en secours hors ligne.
   - Les images et musiques : d'abord le cache (elles ne changent pas), téléchargées une fois. */
const VERSION='wb-15';
const CODE=['./','./index.html','./style.css','./moteur.js','./legendes.js','./carriere.js','./gazette.js','./gazette2.js','./son.js','./lz-string.js','./jeu-base.js','./jeu-intersaison.js','./jeu-gazette.js','./jeu-marche.js','./jeu-fiche.js','./jeu-vestiaire.js','./jeu-match.js','./jeu-terrain.js','./jeu-plan.js','./jeu-plateau.js','./jeu-equipe.js','./jeu-courrier.js','./jeu-club.js','./jeu-rendu.js','./jeu-actions.js','./effets.js','./ligue-ui.js','./multijoueur/config.js','./manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CODE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin){ /* polices Google : cache d'abord */
    if(/fonts\.(googleapis|gstatic)\.com/.test(u.host))e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));
    return}
  const media=/\/(img|mus|icones)\//.test(u.pathname);
  if(media)e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));
  /* le code : toujours redemandé au site (sans la mémoire du navigateur), pour recevoir les mises à jour tout de suite */
  else e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(VERSION).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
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
