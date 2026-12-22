/* Wood Bowl : les petits effets (Labo 10/10, tour 8).
   Tout est ici, en dehors du jeu : ce fichier regarde l'écran après chaque affichage (rendre) et y pose
   de petites touches (tampon sur la une, confettis de papier journal, carte qui s'imprime, carte qu'on incline du doigt,
   bouton qui rebondit, onglets qui défilent…). Il ne change jamais une règle ni une sauvegarde.
   Interrupteur « Animations » dans les Réglages (clé locale wb-anim : 'auto' ou 'reduites').
   Si l'appareil demande moins d'animations (prefers-reduced-motion), tout reste sage. */
(function(){
'use strict';
const D=document,H=D.documentElement;
const cle='wb-anim';
const lire=()=>{try{return localStorage.getItem(cle)||'auto'}catch(e){return'auto'}};
const systemeCalme=()=>{try{return FX.mmOrig('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const FX=window.FX={mmOrig:window.matchMedia?window.matchMedia.bind(window):null};
const calme=()=>lire()==='reduites'||systemeCalme();
function appliquer(){H.classList.toggle('fx-off',lire()==='reduites')}
appliquer();
/* les animations du jeu demandent déjà « l'appareil veut-il moins de mouvement ? » : l'interrupteur répond oui à sa place */
if(FX.mmOrig)window.matchMedia=function(q){const m=FX.mmOrig(q);
  if(/prefers-reduced-motion/.test(q)&&lire()==='reduites'){const r=/reduce/.test(q)&&!/no-preference/.test(q);
    return{matches:r,media:q,onchange:null,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},dispatchEvent(){return false}}}
  return m};

/* ---------- l'interrupteur dans les Réglages ---------- */
/* 18/12 : les vibrations (disques de stratégie, buts en direct…), réglables (clé locale wb-vibre : 'oui' ou 'non') */
const vibreOk=()=>{try{return localStorage.getItem('wb-vibre')!=='non'}catch(e){return true}};FX.vibreOk=vibreOk;
function blocAnim(){const a=lire();return'<div class="panneau reglages fx-reg"><span class="t">Animations</span><div class="seg">'
  +'<button data-fx="anim" data-v="auto" aria-pressed="'+(a==='auto')+'">Vivantes</button><button data-fx="anim" data-v="reduites" aria-pressed="'+(a==='reduites')+'">Réduites</button></div>'
  +'<p class="note" style="margin:4px 0 0">'+(systemeCalme()?'Votre téléphone demande déjà moins de mouvement : le jeu reste sage quoi qu\'il arrive.':'Tampons, confettis, cartes qui s\'impriment… « Réduites » garde tout le jeu, sans le mouvement.')+'</p>'
  +'<span class="t" style="display:block;margin-top:10px">Vibrations</span><div class="seg"><button data-fx="vibre" data-v="oui" aria-pressed="'+vibreOk()+'">Oui</button><button data-fx="vibre" data-v="non" aria-pressed="'+!vibreOk()+'">Non</button></div><p class="note" style="margin:4px 0 0">Un petit frisson du téléphone quand un disque de stratégie s\'enclenche, quand vous marquez… (si l\'appareil sait vibrer).</p></div>'}
function poserReglage(){if(D.querySelector('.fx-reg'))return;
  /* écran titre → Réglages : après le premier panneau ; dans le club (Options) : après « Taille du texte » */
  const pan=[...D.querySelectorAll('.panneau')].find(p=>{const t=p.querySelector('.t');return t&&/Taille du texte|Niveau de détail/.test(p.textContent)&&p.querySelector('[data-act="texte"]')});
  if(!pan)return;const bloc=pan.closest('section.bloc');
  if(bloc&&bloc.parentNode&&!bloc.classList.contains('ecran-menu'))bloc.insertAdjacentHTML('afterend','<section class="bloc">'+blocAnim()+'</section>');
  else pan.insertAdjacentHTML('afterend',blocAnim())}
D.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-fx="anim"],[data-fx="vibre"]');if(!b)return;
  try{if(b.dataset.fx==='vibre')localStorage.setItem('wb-vibre',b.dataset.v);else localStorage.setItem(cle,b.dataset.v)}catch(e){}appliquer();const r=D.querySelector('.fx-reg');if(r)r.outerHTML=blocAnim();
  try{Son.jouer('clic')}catch(e){}});

/* ---------- 1. le bouton touché rebondit après l'affichage (même bouton retrouvé dans le nouvel écran) ---------- */
let dernierClic=null;
D.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('button,[data-act]');if(!b||!b.dataset)return;
  dernierClic={a:b.dataset.act||'',v:b.dataset.v||'',id:b.dataset.id||'',t:Date.now()}},true);
function rebond(){if(!dernierClic||Date.now()-dernierClic.t>600)return;const c=dernierClic;dernierClic=null;if(calme())return;
  if(!c.a||/^(fermer|voile|fermer-x|titre)$/.test(c.a))return;
  let s='[data-act="'+CSS.escape(c.a)+'"]';if(c.v)s+='[data-v="'+CSS.escape(c.v)+'"]';if(c.id)s+='[data-id="'+CSS.escape(c.id)+'"]';
  const e=D.querySelector(s);if(!e||e.closest('nav.onglets'))return;
  e.classList.remove('fx-pop');void e.offsetWidth;e.classList.add('fx-pop');setTimeout(()=>e.classList.remove('fx-pop'),420)}

/* ---------- 2. la barre du bas : l'icône de l'onglet choisi saute ---------- */
let vueAvant=null;
function sautOnglet(){const v=typeof vue!=='undefined'?vue:null;if(v===vueAvant)return;const prem=vueAvant===null;vueAvant=v;if(prem||calme())return;
  const b=D.querySelector('nav.onglets button[aria-current="page"] svg');if(b){b.classList.remove('fx-saut');void b.getBoundingClientRect();b.classList.add('fx-saut')}}

/* ---------- 3. les rubans d'onglets qui dépassent : un fondu indique qu'il y en a d'autres ---------- */
function bordsDefil(){D.querySelectorAll('.sous[role=tablist], .sommaire, .seg-mus').forEach(el=>{
  const maj=()=>{const g=el.scrollLeft>4,d=el.scrollLeft+el.clientWidth<el.scrollWidth-4;el.classList.toggle('fx-fg',g);el.classList.toggle('fx-fd',d)};
  maj();if(!el.dataset.fxDef){el.dataset.fxDef='1';el.addEventListener('scroll',maj,{passive:true})}
  /* l'onglet choisi vient se placer dans le champ */
  const on=el.querySelector('[aria-selected="true"]');if(on&&el.scrollWidth>el.clientWidth&&!el.dataset.fxVu){el.dataset.fxVu='1';
    const r=on.offsetLeft+on.offsetWidth-el.clientWidth+24;if(r>el.scrollLeft)el.scrollLeft=r;maj()}})}

/* ---------- 4. la une de la gazette : coup de tampon sur le score, confettis de papier journal si victoire ---------- */
const tamponsVus=new Set();
function tamponUne(){const gz=D.querySelector('.gazette.pages');if(!gz)return;
  /* 17/12 (Juju) : pendant la cinématique du match, rien (ni tampon ni confettis) : le suspense d'abord */
  if(D.querySelector('.direct-voile,.fiche.direct'))return;const sc=gz.querySelector(':scope > p.score'),br=gz.querySelector('.une-bref');
  if(!sc||!br||sc.querySelector('.fx-tampon'))return;
  const r=br.classList.contains('r-v')?'v':br.classList.contains('r-d')?'d':br.classList.contains('r-n')?'n':null;if(!r)return;
  const k=(typeof S!=='undefined'&&S?S.saison+':'+(numero<0?(S.gazettes||[]).length:numero):'')+gz.querySelector('.dateline').textContent;
  const neuf=!tamponsVus.has(k);tamponsVus.add(k);
  sc.classList.add('fx-score');sc.insertAdjacentHTML('beforeend','<span class="fx-tampon fx-t-'+r+(neuf&&!calme()?' fx-claque':'')+'" aria-hidden="true">'+({v:'Victoire',d:'Défaite',n:'Match nul'})[r]+'</span>');
  if(neuf&&r==='v'&&!calme())setTimeout(confettisPapier,380)}
function confettisPapier(){if(D.querySelector('.fx-confettis'))return;const n=window.innerWidth<600?26:40;let h='';
  const mots=['GOURDIN','VICTOIRE','ÉCHO','BUT !','2 SOUS','HOURRA'];
  for(let i=0;i<n;i++){const x=Math.random()*100,dl=Math.random()*.5,du=1.6+Math.random()*1.1,rt=(Math.random()*720-360)|0,dx=((Math.random()*60-30)|0),w=8+Math.random()*16,mot=i%5===0;
    h+='<i style="left:'+x.toFixed(1)+'%;--dx:'+dx+'px;--rt:'+rt+'deg;animation-delay:'+dl.toFixed(2)+'s;animation-duration:'+du.toFixed(2)+'s;'+(mot?'':'width:'+w.toFixed(0)+'px')+'" class="'+(mot?'mot':i%3?'':'rouge')+'">'+(mot?mots[i%mots.length]:'')+'</i>'}
  const c=D.createElement('div');c.className='fx-confettis';c.setAttribute('aria-hidden','true');c.innerHTML=h;D.body.appendChild(c);setTimeout(()=>c.remove(),3400)}

/* ---------- 5. la fiche : la carte « sort de l'imprimante » à l'ouverture, puis s'incline sous le doigt ---------- */
let ficheAvant=null;
function carteFiche(){const c=D.querySelector('.voile .fiche .c80');const f=typeof fiche!=='undefined'?fiche:null;
  if(!c){ficheAvant=null;return}
  if(f!==ficheAvant&&!calme()){c.classList.add('fx-imprime')}ficheAvant=f;
  if(!c.dataset.fxTilt){c.dataset.fxTilt='1';c.insertAdjacentHTML('beforeend','<span class="fx-reflet" aria-hidden="true"></span>');incliner(c)}}
function incliner(c){let raf=0,px=.5,py=.5;
  const poser=()=>{raf=0;c.style.setProperty('--rx',((.5-py)*9).toFixed(2)+'deg');c.style.setProperty('--ry',((px-.5)*11).toFixed(2)+'deg');c.style.setProperty('--gx',(px*100).toFixed(0)+'%');c.style.setProperty('--gy',(py*100).toFixed(0)+'%')};
  const bouge=e=>{if(calme())return;const r=c.getBoundingClientRect();px=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));py=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));c.classList.add('fx-incline');if(!raf)raf=requestAnimationFrame(poser)};
  const fin=()=>{c.classList.remove('fx-incline');px=py=.5;if(!raf)raf=requestAnimationFrame(poser)};
  c.addEventListener('pointermove',bouge,{passive:true});c.addEventListener('pointerdown',bouge,{passive:true});
  c.addEventListener('pointerleave',fin);c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin)}

/* ---------- 6. une recrue arrive : sa carte sort de l'imprimante du club, en haut de l'écran ---------- */
let effectifAvant=null,clubAvant=null;
function recrues(){if(typeof S==='undefined'||!S||!S.teams)return;const T=S.teams[0];if(!T||!T.joueurs)return;
  const ids=new Set(T.joueurs.map(p=>p.id));const cleClub=(typeof partieId!=='undefined'?partieId:'')+':'+T.id;
  if(clubAvant!==cleClub||!effectifAvant){clubAvant=cleClub;effectifAvant=ids;return}
  const neufs=T.joueurs.filter(p=>!effectifAvant.has(p.id));effectifAvant=ids;
  /* seulement un ou deux arrivants (une recrue, un échange), pas un changement de saison entier */
  if(!neufs.length||neufs.length>2)return;
  neufs.forEach((p,i)=>setTimeout(()=>imprimer(p),i*900));
  requestAnimationFrame(()=>neufs.forEach(p=>D.querySelectorAll('[data-act="fiche"][data-id="'+p.id+'"]').forEach(e=>{const l=e.closest('li,tr,.ligne,.carte-j')||e;l.classList.add('fx-nouveau')})))}
function imprimer(p){if(calme())return;let src='';try{src=img(p.race,p.tete)}catch(e){}
  const nom=String(p.nom||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const d=D.createElement('div');d.className='fx-imprimante';d.setAttribute('aria-hidden','true');
  d.innerHTML='<div class="fx-fente"></div><div class="fx-ticket">'+(src?'<img alt="" src="'+src+'">':'')+'<div><small>Nouvelle recrue</small><b>'+nom+'</b><span>'+(p.poste||'')+'</span></div></div>';
  D.body.appendChild(d);setTimeout(()=>d.classList.add('fx-part'),2300);setTimeout(()=>d.remove(),2800);d.addEventListener('click',()=>d.remove())}

/* ---------- 7. les chiffres de la caisse : un petit éclat doré quand ils montent ---------- */
/* (le défilement des chiffres existe déjà dans jeu-rendu.js : rouler()) */

/* ---------- branchement : après chaque affichage ---------- */
function apres(){try{poserReglage()}catch(e){}try{rebond()}catch(e){}try{sautOnglet()}catch(e){}try{bordsDefil()}catch(e){}
  try{tamponUne()}catch(e){}try{carteFiche()}catch(e){}try{recrues()}catch(e){}}
FX.apres=apres;
if(typeof window.rendre==='function'){const r0=window.rendre;window.rendre=function(){const x=r0.apply(this,arguments);apres();return x}}
/* écrans dessinés hors de rendre (ligue, fenêtres) : un observateur léger, regroupé à l'image suivante */
let prevu=0;const app=D.getElementById('app')||D.body;
new MutationObserver(()=>{if(prevu)return;prevu=requestAnimationFrame(()=>{prevu=0;apres()})}).observe(app,{childList:true});
apres();
})();
