/* ================= WOOD BOWL · NOTIFICATIONS WEB (web push) =================
   Envoi d'une notification à un téléphone abonné, sans bibliothèque : uniquement WebCrypto (présent dans Deno, donc dans Supabase,
   et dans Node 20+ pour les tests).
   - Les clés « VAPID » (l'identité du serveur auprès des services de notification de Google, Apple, Mozilla) sont fabriquées
     une fois par le serveur et rangées dans la base (table config_serveur), jamais ailleurs : personne n'a de secret à recopier.
   - Le message est chiffré pour le seul téléphone abonné (norme RFC 8291, « aes128gcm ») et signé (RFC 8292).
   Assemblé avec le serveur par construire.js. */
const Webpush=(function(){
  const sub=()=>globalThis.crypto.subtle;
  const enc=new TextEncoder();
  const b64u=buf=>{const b=buf instanceof Uint8Array?buf:new Uint8Array(buf);let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const deb64u=str=>{const s=String(str).replace(/-/g,'+').replace(/_/g,'/');const p=s+'==='.slice((s.length+3)%4);const bin=atob(p);
    const o=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)o[i]=bin.charCodeAt(i);return o};
  const concat=(...a)=>{const n=a.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let k=0;a.forEach(x=>{o.set(x,k);k+=x.length});return o};
  async function hkdf(salt,ikm,info,n){const k=await sub().importKey('raw',ikm,'HKDF',false,['deriveBits']);
    return new Uint8Array(await sub().deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,n*8))}

  /* une paire de clés VAPID : la publique (donnée aux téléphones) et la privée (gardée dans la base, au format JWK) */
  async function genererCles(){const kp=await sub().generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
    const jwk=await sub().exportKey('jwk',kp.privateKey),pub=new Uint8Array(await sub().exportKey('raw',kp.publicKey));
    return{publique:b64u(pub),jwk:{kty:'EC',crv:'P-256',x:jwk.x,y:jwk.y,d:jwk.d}}}

  /* la signature du serveur pour un service de notification donné (valable 1 h : Apple n'accepte pas plus long) */
  async function jetonVapid(endpoint,cles,contact){
    const aud=new URL(endpoint).origin,exp=Math.floor(Date.now()/1000)+3600;
    const tete=b64u(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),corps=b64u(enc.encode(JSON.stringify({aud,exp,sub:contact||'mailto:woodbowl@example.org'})));
    const k=await sub().importKey('jwk',cles.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    const sig=new Uint8Array(await sub().sign({name:'ECDSA',hash:'SHA-256'},k,enc.encode(tete+'.'+corps)));
    return tete+'.'+corps+'.'+b64u(sig)}

  /* chiffrement du message pour un abonnement {endpoint, keys:{p256dh, auth}} (RFC 8291) */
  async function chiffrer(texte,p256dh,auth){
    const uaPub=deb64u(p256dh),secret=deb64u(auth),sel=globalThis.crypto.getRandomValues(new Uint8Array(16));
    const eph=await sub().generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
    const asPub=new Uint8Array(await sub().exportKey('raw',eph.publicKey));
    const uaKey=await sub().importKey('raw',uaPub,{name:'ECDH',namedCurve:'P-256'},false,[]);
    const ecdh=new Uint8Array(await sub().deriveBits({name:'ECDH',public:uaKey},eph.privateKey,256));
    const ikm=await hkdf(secret,ecdh,concat(enc.encode('WebPush: info\0'),uaPub,asPub),32);
    const cek=await hkdf(sel,ikm,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(sel,ikm,enc.encode('Content-Encoding: nonce\0'),12);
    const k=await sub().importKey('raw',cek,'AES-GCM',false,['encrypt']);
    const chiffre=new Uint8Array(await sub().encrypt({name:'AES-GCM',iv:nonce},k,concat(enc.encode(texte),new Uint8Array([2]))));
    const rs=new Uint8Array([0,0,16,0]);/* 4096 */
    return concat(sel,rs,new Uint8Array([65]),asPub,chiffre)}

  /* envoie un message (objet sérialisé en JSON) ; renvoie {ok, statut, perime} — perime : l'abonnement n'existe plus, on peut l'oublier */
  async function envoyer(abo,message,cles,contact){
    try{const corps=await chiffrer(JSON.stringify(message),abo.p256dh,abo.auth);
      const r=await fetch(abo.endpoint,{method:'POST',headers:{'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream','TTL':String(6*3600),'Urgency':'normal',
        'Authorization':'vapid t='+(await jetonVapid(abo.endpoint,cles,contact))+', k='+cles.publique},body:corps});
      return{ok:r.status>=200&&r.status<300,statut:r.status,perime:r.status===404||r.status===410}}
    catch(e){return{ok:false,statut:0,erreur:String(e&&e.message||e)}}}

  return{genererCles,jetonVapid,chiffrer,envoyer,b64u,deb64u,hkdf,concat};
})();
