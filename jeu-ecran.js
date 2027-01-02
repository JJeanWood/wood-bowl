'use strict';
/* ================= 01/01/2027 (Juju, maquettes 1 à 9) : TOUT DANS UN ÉCRAN =================
   « visuellement faire tout tenir sur un seul écran… moins chargé en écriture… une gazette dont on tourne les pages ».
   Rien n'est perdu : ce qui ne sert pas à décider s'ouvre en touchant (fenêtre ueFen). UN_ECRAN=false : les écrans d'avant, intacts.
   - GAZETTE : chaque page du journal (pagesBrutes, jeu-gazette.js) est mise en feuilles à la taille de l'écran (gzFeuilles, mesurées pour de vrai) ; double page
     sur écran large ou téléphone couché ; la page se tourne au doigt (gzCouches).
   - LIGUE : classement + prochain match, les meilleurs joueurs en visages (jamais « vedettes » : c'est un trait). - CLUB : six tuiles, puis un écran par sujet. - EFFECTIF : des jetons (ou la liste, au choix). */
const UN_ECRAN=true;
/* ---------- la fenêtre « tout lire » ---------- */
let ueFen=null; /* {k:'gz',v:id} une page entière du journal ; {k:'nums'} ; {k:'vedettes'|'cimetiere'|'reliques'|'calendrier'|'wanted'|'etats'} */
const ueFenVue=()=>!!ueFen&&fiche===null&&clubVu===null; /* une fiche ouverte depuis la fenêtre passe devant ; en la fermant on y revient */
function vueUeFen(){if(!S||!ueFenVue())return'';let t='',h='',cl='';
  if(ueFen.k==='gz'||ueFen.k==='nums'){const g=gzNumero();if(!g){ueFen=null;return''}cl=' gz-fen';
    if(ueFen.k==='nums'){t='L\'Écho du Gourdin';h=gzNumerosHTML(g)}
    else{const p=pagesBrutes(g).find(x=>x.id===ueFen.v);if(!p){ueFen=null;return''}t=p.court.replace(/^• /,'');h='<article class="gazette pages gz-tout">'+gzPropre(p.html,ueFen.v)+(ueFen.v==='club'&&g.carnet&&g.carnet.length?carnetHTML(g.carnet):'')+'</article>'}}
  else{const F=UE_FEN[ueFen.k];if(!F){ueFen=null;return''}t=F.t;h=F.h()}
  return'<div class="voile haut" data-act="voile"><div class="fiche ue-fen'+cl+'" role="dialog" aria-label="'+esc(t)+'"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2 class="ue-t">'+esc(t)+'</h2>'+h+'</div></div>'}
const UE_FEN={
  vedettes:{t:'Les cinq premiers',h:()=>sections(vueLigueComplet(),/De qui/)},
  cimetiere:{t:'Le Cimetière',h:()=>blocCimetiere()},
  reliques:{t:'La vitrine',h:()=>vitrineReliques()},
  calendrier:{t:'Calendrier',h:()=>sections(vueLigueComplet(),/calendrier/i)},
  wanted:{t:'Avis de recherche',h:()=>affichesRecherche()},
  seance:{t:'Dernière séance',h:()=>entrBilan(moiT())},
  etats:{t:'Bonus d\'équipe',h:()=>'<div class="panneau compact">'+resumeEtats(moiT())+'</div>'}};

/* ================= LA GAZETTE EN FEUILLES ================= */
let gzH=0,gzL=0,gzMarge=0,gzCache=new WeakMap(),gzAnim=null,gzTours=0;
const gzNumero=()=>S&&S.gazettes&&S.gazettes[numero<0||numero>=S.gazettes.length?S.gazettes.length-1:numero];
const gzJournal=()=>UN_ECRAN&&typeof document!=='undefined'&&!!document.getElementById('app')&&!!S;
const gzDouble=()=>innerWidth>=900||(innerWidth>innerHeight&&innerWidth>=640);
/* 02/01 (Juju : « il faut qu'elle commence fermée sur la première page ») : sur écran large, la une est SEULE (journal fermé, centré) ; on l'ouvre sur les pages 2-3, puis 4-5… */
const gzA=i=>!gzDouble()?i:i<=0?0:i-(i-1)%2,gzPaire=a=>a<=0?[-1,0]:[a,a+1];
function pagesGazette(g){return gzJournal()?gzFeuilles(g):pagesBrutes(g)}
/* phrase raccourcie sans la couper au milieu d'une idée : on s'arrête à la fin d'une phrase, sinon à un point-virgule ou deux-points, sinon à un mot */
function gzCourt(t,n){t=String(t||'').trim();if(t.length<=n)return t;const c=t.slice(0,n+1);let i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '));if(i>n*.35)return c.slice(0,i+1);
  i=c.lastIndexOf(' ; ');if(i>n*.4)return c.slice(0,i)+'.';i=c.lastIndexOf(', ');if(i>n*.55)return c.slice(0,i)+'.';i=c.lastIndexOf(' ');return c.slice(0,i>0?i:n).replace(/[\s,;:]+$/,'')+'…'}
/* la suite (prochain match) ne se dit qu'une fois, en bas de la dernière feuille : on l'enlève des pages */
function gzPropre(html,id){const d=document.createElement('div');d.innerHTML=html;d.querySelectorAll('.encadre.semaine,.gz-suspens').forEach(e=>e.remove());return d.innerHTML}
/* « Défaite : on vous voyait… » sous le titre « Pourquoi cette défaite ? » : le premier mot est de trop */
const gzRais1=t=>gzMaj1(String(t||'').replace(/^(Victoire|Défaite|Match nul|Nul)[^:;.]{0,45}? ?: /,''));
const gzTete=t=>'<div class="tete-page"><span>L\'Écho du Gourdin</span><span>'+t+'</span></div>';
const gzLien=(id,t)=>'<button class="gz-plus" data-act="ueFen" data-v="gz:'+id+'">'+t+' ›</button>';
const gzBas=h=>h<430&&gzDouble(); /* téléphone couché : la photo passe à côté du titre */
function gzBancMesure(l){let d=document.getElementById('gz-mes');if(!d){d=document.createElement('div');d.id='gz-mes';d.setAttribute('aria-hidden','true');document.body.appendChild(d)}d.style.width=l+'px';return d}
/* tient(html) : la feuille, une fois dessinée, tient-elle dans la hauteur ? */
function gzMesureur(l,h){const d=gzBancMesure(l),bas=gzBas(h)?' bas':'';return html=>{d.innerHTML='<article class="gazette pages gz-f mes'+bas+'">'+html+'<div class="folio">9 / 9</div></article>';return d.firstChild.offsetHeight<=h-gzMarge}}
/* une page de texte coulée dans des feuilles : max feuilles, puis « Tout lire » ; pied = ce qui doit rester en bas de la dernière */
function gzCouler(p,tient,max,pied,lien){const d=document.createElement('div');d.innerHTML=p.html;const tp=d.querySelector('.tete-page');if(tp)tp.remove();
  const tete=tp?tp.outerHTML:'';let B=[];
  [...d.childNodes].forEach(n=>{if(n.nodeType===3){if(n.nodeValue.trim())B.push('<p>'+esc(n.nodeValue)+'</p>');return}if(n.nodeType!==1)return;
    if(n.tagName==='UL'&&n.children.length>1){[...n.children].forEach(li=>{const u=n.cloneNode(false);u.appendChild(li.cloneNode(true));B.push(u.outerHTML)});return}
    if(/\b(courrier|encadre)\b/.test(n.className)&&n.children.length>2){[...n.children].forEach(c=>{const u=n.cloneNode(false);u.appendChild(c.cloneNode(true));B.push(u.outerHTML)});return}
    B.push(n.outerHTML)});
  B=B.filter(b=>!/^<(details class="courrier-ecrire|div class="ligne-boutons partage)/.test(b));
  const estT=b=>/^<h[234]|^<p class="(itw-qui|note-gz|surtitre|score)/.test(b),F=[];let cur='',i=0,reste=false;pied=pied||'';
  while(i<B.length){let j=i;while(j<B.length-1&&estT(B[j]))j++;const g=B.slice(i,j+1).join(''),der=F.length===max-1;
    if(tient(tete+cur+g+(der?(j<B.length-1?lien||'':'')+pied:''))){cur+=g;i=j+1;continue}
    if(!cur){let q=g;if(!tient(tete+q+(der?(lien||'')+pied:''))){const tx=crTxt(B[j]),av=B.slice(i,j).join('');for(let n=Math.min(tx.length-1,600);n>60;n=Math.floor(n*.75)){q=av+'<p>'+esc(gzCourt(tx,n))+'</p>';if(tient(tete+q+(lien||'')+(der?pied:'')))break}reste=true} /* un pavé plus haut que la feuille : on s'arrête à la fin d'une phrase, « Tout lire » donne la suite */
      cur=q;i=j+1;if(!der){if(reste){cur+=lien||'';reste=false}continue}reste=reste||i<B.length;break}
    if(der){reste=true;break}F.push(tete+cur);cur=''}
  if(!reste&&pied&&!tient(tete+cur+pied)){if(F.length<max&&cur){F.push(tete+cur);cur=''}}
  F.push(tete+cur+(reste?lien||'':'')+pied);return F}
/* la suite : le prochain match, et le bouton (une seule fois dans le journal) */
function gzSuite(g){if(g!==S.gazettes[S.gazettes.length-1]||S.phase!=='saison'||S.fini)return'';const J=jcS(),moi=moiT(),pm=J?null:prochainMatch(S,moi),A=J?J.adv(0):pm&&pm.adv;
  if(!J&&!pm)return'';const dom=J?A&&J.dom(0):pm.dom,a=dom?moi:A,b=dom?A:moi;
  return'<div class="gz-suite"><span class="gz-s-t">'+(J?esc(gzMaj1(courtTour(J.tour)))+' de la coupe':'Prochain match')+'</span>'+(A?'<p>'+blason(a,24)+'<b>'+esc(a.court)+'</b><i>–</i><b>'+esc(b.court)+'</b>'+blason(b,24)+'</p>':'<p>Journée blanche : vos joueurs se reposent.</p>')+'<button class="gz-preparer" data-act="preparer">'+(A?'Préparer le match':'Préparer la semaine')+' ›</button></div>'}
/* la une : le titre, le score, la grande photo, deux brèves */
function gzUne(g,p){const d=document.createElement('div');d.innerHTML=p.html;const q=s=>{const e=d.querySelector(s);return e?e.outerHTML:''},da=(d.querySelector('.dateline span')||{}).textContent||'';
  const h=g.homme,b=g.bref||{},hr=b.heros||{},B=[];
  if(b.raison)B.push('<div><b>Pourquoi</b>'+esc(gzCourt(gzRais1(b.raison),95))+'</div>');
  if(hr.nom&&!(h&&h.nom===hr.nom))B.push('<div><b>'+(hr.f?'Votre héroïne':'Votre héros')+'</b>'+esc(hr.nom)+', '+fr(hr.note)+' / 10</div>');
  if(b.coup&&b.coup.t)B.push('<div><b>'+(b.coup.k!=='ok'?'Coup dur':'Infirmerie')+'</b>'+esc(gzCourt(b.coup.t,80))+'</div>');
  const ph=h&&h.race?'<figure class="gz-ph"><img alt="'+esc(h.nom)+'" src="'+img(h.race,h.tete)+'"><figcaption>'+esc(h.nom)+', '+(h.f?'femme':'homme')+' du match · '+fr(h.note)+' / 10</figcaption></figure>':'';
  const mk=n=>'<div class="gz-une"><div class="gz-u1"><div class="gz-te">L\'Écho du Gourdin</div><div class="gz-da"><span>'+esc(da)+'</span><button data-act="ueFen" data-v="nums">Anciens numéros ›</button></div>'
    +[...d.querySelectorAll('.surtitre')].map(e=>e.outerHTML).join('')+q('h2')+q('.score')+'</div>'+ph+'<div class="gz-u2">'+(n>=3?q('.une-morts'):'')+(n>=1?q('.rel-gaz'):'')+(n>=2?'<div class="gz-br">'+B.slice(0,n>=4?2:1).join('')+'</div>':'')+'</div></div>';
  return mk}
/* « Pourquoi ? » : la barre, les trois raisons qui pèsent le plus, la leçon */
function gzQuoi(g){const x=g.pourquoi,b=g.bref||{},tr=g.tournant,lec=x.lecon||(tr&&tr.lecon),L=(x.fac||[]).slice().sort((p,q)=>Math.abs(q.pts)-Math.abs(p.pts)),ti={v:'Pourquoi cette victoire ?',n:'Pourquoi ce nul ?',d:'Pourquoi cette défaite ?'}[b.r||x.r]||'Pourquoi ce résultat ?';
  const bar=(k,n)=>'<i class="'+k+'" style="width:'+n+'%">'+(n>=10?n:'')+'</i>';
  return(n,box)=>gzTete('Pourquoi ?')+'<h2 class="gz-q">'+ti+'</h2><p class="gz-ph1">'+esc(gzCourt(gzRais1(b.raison||x.phrase||x.verdict),150))+'</p><p class="pq-intro">Vos chances au coup d\'envoi, sur 100 :</p><div class="pq-barre" role="img" aria-label="'+x.v+' de victoire, '+x.n+' de nul, '+x.d+' de défaite, sur 100">'+bar('v',x.v)+bar('n',x.n)+bar('d',x.d)+'</div><div class="pq-leg"><span>vous</span><span>nul</span><span>eux</span></div>'
    +(L.length?'<ul class="pq-fac">'+L.slice(0,n).map(f=>'<li class="'+(f.pts>0?'pour':'contre')+'"><span class="pq-pts">'+(f.pts>0?'+':'−')+Math.abs(f.pts)+'</span><div><b>'+esc(f.nom)+'</b> '+esc(gzCourt(sansPct(f.t),88))+'</div></li>').join('')+'</ul>':'<p>Rien ne séparait les deux équipes : tout s\'est joué sur le terrain.</p>')
    +(box>1&&tr&&tr.t&&!L.slice(0,n).some(f=>f.t===tr.t)?'<div class="gz-box"><b>Le tournant</b><p>'+esc(gzCourt(sansPct(tr.t),110))+'</p></div>':'')+(box>0&&lec?'<div class="gz-box"><b>'+(x.r==='v'?'Pour la suite':'La leçon')+'</b><p>'+esc(gzCourt(lec,130))+'</p></div>':'')+gzLien('pourquoi','Tous les chiffres')}
/* votre club : les notes de l'équipe, l'infirmerie, la caisse */
function gzClub(g){const so=(g.comptes||[]).reduce((a,c)=>a+c[1],0);
  return(com,inf,car,deux)=>gzTete('Votre club')+(g.notes&&g.notes.length?'<table class="notes gz-notes'+(deux?' deux':'')+'">'+g.notes.map(n=>'<tr><td>'+esc(n.nom)+(com?'<small>'+esc(gzCourt(n.com,com))+'</small>':'')+'</td><td class="n">'+fr(n.note)+'</td></tr>').join('')+'</table>':'')
    +(inf&&g.infirmerie.length?'<h3>Infirmerie</h3><ul>'+g.infirmerie.slice(0,inf).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'')+(g.vente?'<p><b>Les huissiers</b> ont vendu '+esc(g.vente.nom)+' pour '+g.vente.prix+' po.</p>':'')
    +(car&&g.carnet&&g.carnet.length?'<h3>Le carnet du club</h3><p>'+esc(g.carnet[0].t)+'</p>':'')
    +'<p class="gz-caisse"><span>En caisse</span><b>'+g.solde+' po</b><i class="'+(so<0?'neg':'pos')+'">'+(so>0?'+':'')+so+' cette semaine</i></p>'+gzLien('club','Les comptes et les détails')}
/* la ligue : tous les résultats, le classement */
function gzLigue(g){const M=g.matchs||[];
  return(ti,cl)=>gzTete('La ligue')+(M.length?'<h3>Les autres matchs</h3><ul class="gz-res">'+M.map(m=>'<li><p><span>'+esc(m.dom)+'</span><b>'+m.score[0]+' – '+m.score[1]+'</b><span>'+esc(m.ext)+'</span></p>'+(ti?'<small>'+esc(gzCourt(m.titre,70))+'</small>':'')+'</li>').join('')+'</ul>':'<ul>'+(g.ailleurs||[]).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>')+(M.some(m=>m.texte)?gzLien('ligue','Lire les comptes rendus'):'')
    +(cl&&g.mini?'<h3>Le classement</h3><table class="classt">'+g.mini.map(t=>'<tr class="'+(t.moi?'moi':'')+'"><td>'+t.rang+'. '+esc(t.nom)+'</td><td>'+pl(t.pts,'pt')+'</td></tr>').join('')+'</table>':'')}
/* essais du plus complet au plus court : le premier qui tient */
const gzPremier=(L,f,tient,pied)=>{for(const a of L){const h=f(...a)+(pied||'');if(tient(h))return h}return f(...L[L.length-1])+(pied||'')};
function gzFeuilles(g){const dbl=gzDouble();
  if(!gzH){gzH=Math.max(300,innerHeight-222);gzL=Math.min(dbl?530:512,(dbl?innerWidth/2:innerWidth)-28)}
  const cle=[gzH,gzL,gzMarge,dbl,document.documentElement.className,document.fonts?document.fonts.status+document.fonts.size:'',S.jour,S.phase,S.gazettes.length,numero,jcS()?1:0,S.courrierJ,document.documentElement.style.fontSize].join('|'),c=gzCache.get(g);if(c&&c.k===cle)return c.P;
  const P0=pagesBrutes(g),tient=gzMesureur(gzL,gzH),P=[],der=P0.length-1,suite=gzSuite(g);
  P0.forEach((p,i)=>{const id=p.id,bref=!!(g.bref&&g.pourquoi),pied=i===der?suite:'';p.html=gzPropre(p.html,id);let F;
    if(id==='une'&&bref){const mk=gzUne(g,p);F=[gzPremier([[4],[3],[2],[1],[0]],n=>mk(n),tient,pied)]}
    else if(id==='pourquoi'&&bref)F=[gzPremier([[6,2],[5,2],[4,2],[3,2],[3,1],[2,1],[2,0],[1,0]],gzQuoi(g),tient,pied)];
    else if(id==='club'&&p._nt)F=[gzPremier([[90,4,1],[60,4,1],[60,3,0],[60,2,0],[42,2,0],[42,1,0],[42,0,0],[0,3,0],[0,0,0],[0,2,0,1],[0,0,0,1]],gzClub(g),tient,pied)];
    else if(id==='ligue')F=[gzPremier([[1,1],[0,1],[1,0],[0,0]],gzLigue(g),tient,pied)];
    else{const max={recit:3,r1:2,r2:2,necro:4,saison:5,gourdin:4,coupe:3,feuilleton:2}[id]||1;
      let q=p;if(id==='coulisses'||id==='rubriques'){const d=document.createElement('div');d.innerHTML=p.html;const a=d.querySelector('.lettre-l.ami');if(a){const c=a.closest('.courrier'),h=c.previousElementSibling,t=d.querySelector('.tete-page');if(h&&t){t.after(h);h.after(c)}}q={html:d.innerHTML}} /* la lettre d'un ami passe devant */
      F=gzCouler(q,tient,max,pied,gzLien(id,S.enLigue&&/courrier-ecrire/.test(p.html)?'Tout lire, ou écrire au journal':'Tout lire'))}
    F.forEach((h,k)=>P.push({id:k?id+'-'+(k+1):id,court:p.court+(k?' (suite)':''),html:h}))});
  const d=document.getElementById('gz-mes');if(d)d.innerHTML='';gzCache.set(g,{k:cle,P});return P}
function gzNumerosHTML(g){const idx=S.gazettes.indexOf(g);
  return(S.gazettes.length>1?'<label class="archives-l">Lire un ancien numéro <select class="archives" data-act="numeroSel">'+S.gazettes.map((x,i)=>'<option value="'+i+'"'+(i===idx?' selected':'')+'>Saison '+x.saison+', '+nomNumero(x).replace(/^./,z=>z.toLowerCase())+(i===S.gazettes.length-1?' (dernier)':'')+'</option>').reverse().join('')+'</select></label>':'<p class="note">C\'est le premier numéro : les suivants se rangeront ici.</p>')
    +'<div class="ligne-boutons" style="margin-top:14px"><button class="discret or" data-act="partageUne">Partager la une en image</button></div>'+(idx===S.gazettes.length-1&&primesActives().length?affichesRecherche('Avis de recherche du Gourdin'):'')}
function gzFeuille(P,i,cl){const x=P[i],n=P.length;if(i<0)return'<article class="gz-f gz-rien '+(cl||'')+'" aria-hidden="true"></article>';if(!x)return'<article class="gazette pages gz-f vide '+(cl||'')+'"><div class="gz-te">L\'Écho du Gourdin</div></article>';
  return'<article class="gazette pages gz-f'+(gzBas(gzH)?' bas':'')+(tombe&&!cl?' tombe':'')+' '+(cl||'')+'" data-p="'+i+'">'+x.html+'<div class="folio">'+(i+1)+' / '+n+'</div>'+(i<n-1&&(!gzDouble()||i%2===0)?'<button class="gz-coin" data-act="gzPas" data-v="1" aria-label="Tourner la page"></button>':'')+'</article>'}
function gzVue(){const g=gzNumero(),idx=S.gazettes.indexOf(g),P=gzFeuilles(g),n=P.length,dbl=gzDouble();pageG=Math.max(0,Math.min(n-1,pageG));const a=gzA(pageG),[pg,pd]=dbl?gzPaire(a):[a,-1],der=dbl?pd>=n-1:a>=n-1,sort=S.phase==='saison'&&!S.fini;
  return'<div class="gz-j'+(dbl?' double':'')+(dbl&&a===0?' ferme':'')+'" style="--gz-h:'+gzH+'px"><div class="gz-liv" aria-live="polite">'+gzFeuille(P,pg)+(dbl?gzFeuille(P,pd):'')+'</div></div>'
    +'<div class="gz-nav"><button class="discret" data-act="gzPas" data-v="-1" '+(a?'':'disabled')+' aria-label="Page précédente">‹ Préc.</button><div class="points">'+P.map((x,i)=>{const on=i===a||(dbl&&i===pd);return'<button class="pt'+(on?' on':'')+'" data-act="pageG" data-v="'+i+'" title="'+esc(x.court)+'" aria-label="Page '+(i+1)+' : '+esc(x.court)+'"'+(on?' aria-current="page"':'')+'></button>'}).join('')+'</div>'
    +(der&&sort&&idx===S.gazettes.length-1?'<button class="discret or" data-act="vue" data-v="vestiaire">Au vestiaire ›</button>':'<button class="discret or" data-act="gzPas" data-v="1" '+(der?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button>'+(sort?'<button class="discret gz-sortir" data-act="vue" data-v="vestiaire">Vestiaire</button>':''))+'</div>'}
/* avancer ou reculer d'une feuille (d'une double page sur écran large) */
function gzCible(s){const P=pagesGazette(gzNumero()),n=P.length,a=gzA(pageG),v=!gzDouble()?a+s:s>0?(a?a+2:1):a>1?a-2:a-1;return v<0||v>=n?null:v}
function gzPas(s,seul){if(!gzJournal()){tournerPage(pageG+s,seul);return}const v=gzCible(s);if(v!=null)tournerPage(v,seul)}
/* ---------- la page qui se tourne ----------
   Deux couches posées par-dessus le livre : ce qu'on découvre (dessous) et la feuille qui pivote autour de la pliure. p va de 0 (avant) à 1 (tournée). */
function gzCouches(de,vers){const L=document.querySelector('.gz-liv');if(!L)return null;const P=pagesGazette(gzNumero()),dbl=gzDouble(),av=vers>de,c=document.createElement('div');c.className='gz-couche';c.setAttribute('aria-hidden','true');
  const F=(i,k)=>gzFeuille(P,i,k);let bas,leaf;
  if(!dbl){bas=F(av?vers:de,'c');leaf='<div class="gz-leaf simple">'+F(av?de:vers,'c')+'<i class="gz-omb"></i></div>'}
  else{const[a1,a2]=gzPaire(gzA(de)),[b1,b2]=gzPaire(gzA(vers));bas=F(av?a1:b1,'c')+F(av?b2:a2,'c');leaf='<div class="gz-leaf"><div class="gz-face">'+F(av?a2:b2,'c')+'</div><div class="gz-face dos">'+F(av?b1:a1,'c')+'</div></div>'}
  c.innerHTML='<div class="gz-dessous">'+bas+'</div>'+leaf;L.appendChild(c);const f=c.querySelector('.gz-leaf'),o=c.querySelector('.gz-omb');
  const f0=dbl&&gzA(de)===0?1:0,f1=dbl&&gzA(vers)===0?1:0; /* le journal fermé est au milieu : il glisse à sa place en s'ouvrant */
  const pose=p=>{const t=av?p:1-p;if(f0||f1)L.style.transform='translateX('+(-25*(f0+(f1-f0)*p)).toFixed(2)+'%)';f.style.transform='rotateY('+(-t*(dbl?180:112)).toFixed(1)+'deg)';if(!dbl)f.style.opacity=t>.82?((1-t)/.18).toFixed(2):'1';if(o)o.style.opacity=(t*.9).toFixed(2)};
  L.classList.add('tourne');pose(0);return{pose,fin:()=>{c.remove();L.classList.remove('tourne');L.style.transform=''}}}
function gzJouer(C,p0,p1,fini){const d=Math.max(120,420*Math.abs(p1-p0)),t0=performance.now();const pas=t=>{const x=Math.min(1,(t-t0)/d),e=1-Math.pow(1-x,3);C.pose(p0+(p1-p0)*e);if(x<1)requestAnimationFrame(pas);else fini()};requestAnimationFrame(pas)}
let gzDrag=null;
if(typeof document!=='undefined'&&document.addEventListener&&UN_ECRAN){
  document.addEventListener('pointerdown',ev=>{gzDrag=null;if(!S||vue!=='gazette'||ueFen||ev.button>0||!ev.isPrimary||!ev.target.closest)return;const L=ev.target.closest('.gz-liv');if(!L||L.querySelector('.gz-couche'))return;gzDrag={x:ev.clientX,y:ev.clientY,id:ev.pointerId,l:gzDouble()?L.offsetWidth:L.offsetWidth*.9,t:Date.now()}});
  document.addEventListener('pointermove',ev=>{const d=gzDrag;if(!d||ev.pointerId!==d.id)return;const dx=ev.clientX-d.x,dy=ev.clientY-d.y;
    if(!d.C){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){gzDrag=null;return}if(Math.abs(dx)<14)return;d.s=dx<0?1:-1;const v=gzCible(d.s);if(v==null){gzDrag=null;return}d.v=v;d.C=gzCouches(pageG,v);if(!d.C){gzDrag=null;return}document.body.classList.add('en-glisse');Son.jouer('journal')}
    ev.preventDefault();d.p=Math.max(0,Math.min(1,-dx*d.s/d.l));d.C.pose(d.p)},{passive:false});
  const fin=ev=>{const d=gzDrag;if(!d||ev.pointerId!==d.id)return;gzDrag=null;if(!d.C)return;document.body.classList.remove('en-glisse');dragFini=Date.now();const ok=ev.type==='pointerup'&&(d.p>.3||(d.p>.06&&Date.now()-d.t<350));
    gzJouer(d.C,d.p||0,ok?1:0,()=>{d.C.fin();if(ok&&S&&vue==='gazette'){pageG=d.v;rendre()}})};
  document.addEventListener('pointerup',fin);document.addEventListener('pointercancel',fin);
  let tr=0;addEventListener('resize',()=>{if(!S||vue!=='gazette')return;clearTimeout(tr);tr=setTimeout(()=>{if(S&&vue==='gazette'&&!direct&&!gzDrag){gzH=0;gzMarge=0;rendre()}},140)},{passive:true});
  try{document.fonts.addEventListener('loadingdone',()=>{if(S&&vue==='gazette'&&!direct&&!gzDrag)rendre()})}catch(e){}
}
/* après le dessin : la vraie place disponible (bandeau de ligue, barre de navigation…) ; si elle a changé, on refait la mise en page une fois */
function gzPoser(){const J=document.querySelector('.gz-j'),N=document.querySelector('.gz-nav');if(!J||!N)return;const nav=document.querySelector('.nav5'),vis=nav&&nav.offsetHeight>0,basN=vis?nav.getBoundingClientRect().height:0;
  const y=J.getBoundingClientRect().top+scrollY,h=Math.max(260,Math.floor(innerHeight-basN-N.offsetHeight-y-14)),f=J.querySelector('.gz-f'),l=f?f.offsetWidth:gzL,deb=[...J.querySelectorAll('.gz-f')].some(e=>e.scrollHeight>e.clientHeight);
  const mm=Math.abs(h-gzH)<=1&&Math.abs(l-gzL)<=1;if(gzTours<4&&(!mm||deb&&gzMarge<28)){gzTours++;if(mm)gzMarge+=14;gzH=h;gzL=l;rendre();gzTours--;return}
  const A=gzAnim;gzAnim=null;if(A&&!fxCalme()&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const C=gzCouches(A.de,A.vers);if(C)gzJouer(C,0,1,C.fin)}}

/* ================= LA LIGUE ================= */
function ueLigueClassement(tout){const pm=S.phase==='saison'&&!S.fini&&!jcS()?prochainMatch(S,moiT()):null,J=S.phase==='saison'&&!S.fini?jcS():null,A=pm?pm.adv:J?J.adv(0):null,moi=moiT(),B=[];
  const b=(k,t)=>B.push('<button class="discret" data-act="ueFen" data-v="'+k+'">'+t+'</button>'),AL=almListe();
  if(S.phase==='saison')b('calendrier','Calendrier');if(AL.length)B.push('<button class="discret" data-act="alm" data-v="'+AL[AL.length-1].s+'">Almanach</button>');
  if(vitrineReliques())b('reliques','Reliques');if(blocCimetiere())b('cimetiere','Cimetière');if(primesActives().length)b('wanted','Têtes mises à prix');
  let h=sections(tout,/Classement/);if(!(S.multi||S.enLigue))h=h.replace(/<small>touchez un club pour l'observer<\/small>/,'<small>'+esc(divDe(S).nom)+'</small>').replace(/<div class="div-bandeau[\s\S]*?<\/div>/,'');
  return'<div class="ue-ligue">'+h+(A?'<section class="bloc ue-pm"><button class="panneau" data-act="club" data-id="'+A.id+'"><small>'+(J?'Prochain match · '+esc(courtTour(J.tour))+' de coupe':'Prochain match · '+(pm.dom?'à domicile':'à l\'extérieur'))+'</small><span>'+blason(moi,40)+'<b>'+esc(moi.court)+'</b><i>vs</i><b>'+esc(A.court)+'</b>'+blason(A,40)+'</span></button></section>':'')+(B.length?'<div class="ue-liens">'+B.join('')+'</div>':'')+'</div>'}
/* les vedettes : un visage par record, et le meilleur des vôtres */
function ueVedettes(){const J=tousLesJoueurs(S),R=[['Meilleure note',p=>p.snb>=3?Math.round(p.sn/p.snb*10)/10:0,x=>fr(x)],['Meilleur buteur',p=>p.sb,x=>pl(x,'but')],['Meilleur passeur',p=>p.spd,x=>pl(x,'passe','passes')],['Plus de blessés',p=>p.sv,x=>pl(x,'sorti','sortis')],['Cartons',p=>p.sj,x=>pl(x,'jaune')]];
  const top=(f,L)=>L.filter(o=>f(o.p)>0).sort((a,b)=>f(b.p)-f(a.p))[0],carte=(t,o,v,m)=>o?'<button class="ue-v'+(m?' moi':'')+'" data-act="fiche" data-id="'+o.p.id+'"><small class="ue-k">'+t+'</small><img alt="" src="'+img(o.p.race,o.p.tete)+'"><b class="ue-n">'+v+'</b><span><b>'+esc(o.p.nom.split(' ')[0])+'</b><small>'+esc(o.T.court)+'</small></span></button>':'<div class="ue-v vide"><small class="ue-k">'+t+'</small><span class="sil">?</span><small>Personne pour l\'instant</small></div>';
  const M=J.filter(o=>o.T===moiT()),f0=p=>p.snb?Math.round(p.sn/p.snb*10)/10:0,mien=top(f0,M);
  return'<div class="ue-ved">'+R.map(([t,f,u])=>{const o=top(f,J);return carte(t,o,o?u(f(o.p)):'',o&&o.T===moiT())}).join('')+carte('Votre meilleur',mien,mien?fr(f0(mien.p)):'',true)+'</div><div class="ue-liens"><button class="discret" data-act="ueFen" data-v="vedettes">Les cinq premiers de chaque liste ›</button></div>'}

/* ================= LE CLUB ================= */
const UE_CLUB={caisse:'La caisse',sponsor:'Le sponsor',staff:'L\'encadrement',stade:'Le stade',plans:'Les plans',souvenirs:'Les souvenirs'};
function ueClub(moi){if(sous.club==='club')sous.club='stade';const st=ouvertL('staff')&&notionVue('staff'),sd=notionVue('stade');
  if(!UE_CLUB[sous.club]||(sous.club==='staff'&&!st)||(sous.club==='stade'&&!sd))sous.club='accueil';
  if(sous.club==='accueil')return ueClubAccueil(moi,st,sd);
  const k=sous.club;return'<div class="ue-retour"><button class="discret" data-act="sous" data-v="club:accueil">‹ Le club</button><h2>'+UE_CLUB[k]+'</h2></div>'+(k==='caisse'?ueCaisse(moi,false):k==='sponsor'?ueCaisse(moi,true):k==='staff'?ongletStaff(moi):k==='stade'?ueStade(moi):k==='plans'?(repertoireHTML(moi)||'<p class="note">Vos plans apparaîtront ici après votre premier match.</p>'):ueSouvenirs(moi))}
/* l'écran de la caisse d'avant, coupé en deux sujets : l'argent, et le sponsor */
function ueCaisse(moi,sp){const d=document.createElement('div');d.innerHTML=ongletCaisse(moi);[...d.children].forEach(e=>{const s=!!e.querySelector('[data-act="sponsor"]')||/^\s*Sponsor\s*:/.test(e.textContent);if(s!==sp)e.remove()});
  return d.innerHTML||'<p class="note">Aucune offre de sponsor pour l\'instant : elles arrivent à l\'intersaison.</p>'}
function ueClubAccueil(moi,st,sd){const pr=previsionParMatch(S),sp=sponsorDe(S.sponsor),offre=!S.sponsor&&(S.offresSponsor||[]).length,nS=ROLE_IDS.filter(r=>moi.staff[r]).length;
  const rd=(p,k)=>'<img class="ue-rd" alt="" src="'+img(p.race,p.tete)+'"'+(k?' style="margin-left:-12px"':'')+'>';
  const T=(k,dess,gros,pet,al)=>'<button class="ue-tuile" data-act="sous" data-v="club:'+k+'"><span class="ue-k">'+UE_CLUB[k]+'</span><span class="ue-d">'+dess+'</span><b>'+gros+'</b><small>'+pet+'</small>'+(al?'<i class="ue-al">'+al+'</i>':'')+'</button>';
  const fo=repertoire(moi,1)[0],pk=fo&&fo.m>0?fo.k:'equilibre',VG=vignettesAlbum(albumDe(moi)),vu=VG.filter(v=>v.a).length;
  const niv=STADE_IDS.map(k=>nivStade(moi,k)),pro=STADE_IDS.filter(k=>nivStade(moi,k)<STADE[k].cout.length).map(k=>STADE[k].cout[nivStade(moi,k)]).sort((a,b)=>a-b)[0],bon=moi.joueurs.filter(p=>!p.temp&&!p.mort).sort((a,b)=>(b.jc||0)-(a.jc||0)||puissance(b)-puissance(a)).slice(0,3);
  return'<div class="ue-club">'+T('caisse',courbe()||UE_PIECES,moi.or+' po','<span class="'+(pr.solde>=0?'fp-v':'fp-r')+'">'+(pr.solde>0?'+':'')+pr.solde+' par match</span>',moi.or<0?'!':'')
    +T('sponsor',sp?'<span class="ue-ic grand">'+(sp.ico||'◆')+'</span>':offre?S.offresSponsor.slice(0,4).map(id=>'<span class="ue-ic">'+((sponsorDe(id)||{}).ico||'◆')+'</span>').join(''):'<span class="ue-ic grand">◆</span>',sp?esc(sp.nom):offre?'À choisir':'Aucun',sp?esc(gzCourt(sp.court||sp.desc,40)):offre?pl(offre,'offre vous attend','offres vous attendent'):'Les offres arrivent à l\'intersaison',offre?'!':'')
    +(st?T('staff','<span class="ue-st">'+ROLE_IDS.map(r=>'<i class="'+(moi.staff[r]?'ok':'')+'">'+(moi.staff[r]?esc(moi.staff[r].nom.charAt(0)):'+')+'</i>').join('')+'</span>',nS+' sur '+ROLE_IDS.length,nS<ROLE_IDS.length?'Manque : '+ROLE_IDS.filter(r=>!moi.staff[r]).map(r=>ROLES[r].nom.toLowerCase()).join(', '):'Au complet',nouveauL('staff')?'★':nS<ROLE_IDS.length?'!':''):'')
    +(sd?T('stade',ueDessin(['tribunes','buvette','infirmerie','terrain'][niv.indexOf(Math.max(...niv))]),'Niveau '+(1+Math.max(...niv)),pro==null?'Tout est construit':'Prochain travail : '+pro+' po',''):'')
    +T('plans','<span class="ue-emb">'+embDisque(pk,84)+'</span>',esc(TACTIQUES[pk].nom),fo&&fo.m>0?'Votre plan le mieux rodé':'Rien de rodé encore','')
    +T('souvenirs',bon.map(rd).join(''),vu+' / '+VG.length,'Album, musée, médailles','')+'</div>'}
const UE_PIECES='<svg class="ue-des" viewBox="0 0 120 86" fill="#f2c018" stroke="#3a2a08" stroke-width="3" aria-hidden="true">'+[[34,72],[34,61],[34,50],[62,72],[62,61],[62,50],[62,39],[62,28],[90,72],[90,61]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="17" ry="7"/>').join('')+'</svg>'; /* la caisse d'un club tout neuf : pas encore de courbe */
/* les quatre installations, dessinées */
const UE_DESSIN={tribunes:'<path d="M8 78h104M14 78V54h92v24M22 54V40h76v14M30 40V28h60v12"/><path d="M60 28V8l20 7-20 7" fill="#d8422f"/><g fill="#f2c018" stroke="none"><circle cx="32" cy="66" r="4"/><circle cx="50" cy="66" r="4"/><circle cx="68" cy="66" r="4"/><circle cx="86" cy="66" r="4"/><circle cx="42" cy="47" r="4"/><circle cx="60" cy="47" r="4"/><circle cx="78" cy="47" r="4"/></g>',
  buvette:'<path d="M34 30h40v46H34z" fill="#b9762a55"/><path d="M74 40h12q8 0 8 9v10q0 9-8 9H74"/><path d="M30 30q0-12 12-12 4-10 14-8 12-4 14 8 10 0 8 12z" fill="#f3e6c8"/><path d="M44 40v28M54 40v28M64 40v28"/>',
  infirmerie:'<path d="M20 34h80v42H20zM44 34V22h32v12" fill="#f3e6c822"/><path d="M60 44v22M49 55h22" stroke="#e8563f" stroke-width="7"/>',
  terrain:'<path d="M26 44h68M26 30v28M18 36v16M94 30v28M102 36v16" stroke-width="7"/><path d="M12 78h96"/>'};
const ueDessin=k=>'<svg class="ue-des" viewBox="0 0 120 86" fill="none" stroke="#f3e6c8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(UE_DESSIN[k]||'')+'</svg>';
/* ce que donnera le prochain niveau : un grand chiffre et trois mots */
function ueGain(k,n){const B=STADE[k],max=n>=B.cout.length,i=max?n:n+1;if(k==='tribunes')return['+'+GAIN_TRIB()[i]+' po','par match à domicile'];if(k==='buvette')return['+'+GAIN_BUV()[i]+' po','par match'];
  if(k==='infirmerie')return[Math.round(INFIRM_K[i]*100)+' %','de chances, chaque semaine, d\'écourter une blessure'];return['×'+String(TERRAIN_K[i]).replace('.',','),'de progrès à l\'entraînement']}
function ueStade(moi){return'<div class="ue-stade stade-c">'+STADE_IDS.map(k=>{const B=STADE[k],n=nivStade(moi,k),max=n>=B.cout.length,G_=ueGain(k,n);
  return'<div class="ue-inst"><span class="ue-k">'+(k==='terrain'?'Entraînement':B.nom)+' '+qm('Aujourd\'hui ('+B.niv[n]+') : '+B.effet(n)+'.'+(max?' Niveau maximum.':' Ensuite ('+B.niv[n+1]+') : '+B.effet(n+1)+'.')+' '+(infraLigne(k,moi)||'').replace(/<[^>]+>/g,''))+'</span><span class="ue-d">'+ueDessin(k)+'</span><b>'+G_[0]+'</b><small>'+G_[1]+'</small><div class="ue-niv" aria-label="Niveau '+(n+1)+' sur '+B.niv.length+'">'+B.niv.map((_,x)=>'<i class="'+(x<=n?'ok':'')+'"></i>').join('')+'</div>'
    +(max?'<span class="ue-max">Au maximum</span>':'<button class="ue-prix" data-act="stade" data-v="'+k+'"'+(moi.or<B.cout[n]||huissiers(S)?' disabled':'')+' aria-label="'+B.nom+' : construire pour '+B.cout[n]+' po">'+B.cout[n]+' po</button>')+'</div>'}).join('')+'</div>'}
/* prestige, musée, médailles, album… : l'écran d'avant, sans le stade ni les plans */
function ueSouvenirs(moi){const d=document.createElement('div');d.innerHTML=ongletLeClub(moi);d.querySelectorAll('.stade-c,.rep').forEach(e=>{const s=e.closest('section');if(s)s.remove()});return d.innerHTML||'<p class="note">Rien pour l\'instant.</p>'}

/* ================= L'EFFECTIF EN JETONS =================
   Mêmes zones et mêmes gestes que la petite composition du match (.mc, .mc-z, .mc-v : glisser, toucher-toucher) ; retoucher un joueur pris ouvre sa fiche. */
const effJetons=()=>{if(!UN_ECRAN)return false;try{return localStorage.getItem('wb-eff-vue')!=='liste'}catch(e){return true}};
function jeton(p,z,B,Z){const fo=Math.round(p.forme),fc=fo>=65?'b':fo>=55?'m':'f',out=!dispo(p),sel=mcSel&&mcSel.id===p.id,rp=z==='jeu'?txtRemp(Z,p):'';
  const et=out?(p.blesse>0?'soins '+p.blesse+' j':p.suspendu>0?'suspendu':'absent'):rp||p.poste,bu=p.leg?'✦':superCap(p)?'⚡':'';
  return'<button class="mc-v jt '+fc+(out?' out':'')+(sel?' sel':'')+(rp?' auto':'')+(mcFlash.includes(p.id)?' bouge':'')+'" data-act="jtJ" data-id="'+p.id+'" data-z="'+z+'" aria-pressed="'+!!sel+'" aria-label="'+esc(p.nom)+', '+esc(p.poste.toLowerCase())+', '+notePoste(p)+' au poste, forme '+fo+(out?', '+et:'')+'"><span class="jt-p"><img alt="" draggable="false" src="'+img(p.race,p.tete)+'">'+eclat(p)+'</span><b class="jt-n">'+notePoste(p)+'</b>'+(bu?'<i class="jt-b">'+bu+'</i>':'')+badgeBras(p,B)+'<span class="jt-nom">'+esc(p.nom.split(' ')[0])+'</span><span class="jt-po '+(out?'al':rp?'rp':'p-'+p.poste.toLowerCase())+'">'+esc(et)+'</span></button>'}
function ueEffectif(){const moi=moiT(),Z=zonesMini(moi),B=brasAffiche(moi);if(mcSel&&!moi.joueurs.some(p=>p.id===mcSel.id))mcSel=null;const pris=mcSel&&moi.joueurs.find(p=>p.id===mcSel.id);
  const vide=(z,n)=>n>0?('<button class="mc-vide jt-v" data-act="mcVide" data-v="'+z+'" aria-label="Place libre : '+({jeu:'terrain',banc:'banc',reserve:'réserve'}[z])+'">+</button>').repeat(n):'';
  const zone=(z,t,L,max,n,o)=>'<div class="mc-z jt-z jt-'+z+'" data-z="'+z+'"><p class="jt-zt"><span>'+t+'</span><b class="'+(o?'ok':'')+'">'+n+'</b></p><div class="jt-r" style="--nc:'+Math.min(7,Math.max(4,L.length))+'">'+(!L.length&&z!=='jeu'?'<button class="mc-vide jt-large" data-act="mcVide" data-v="'+z+'">Personne. Glissez un joueur ici.</button>':'')+L.map(p=>jeton(p,z,B,Z)).join('')+(!L.length&&z!=='jeu'?'':vide(z,z==='jeu'?Math.max(0,Math.floor(NB_TIT-places(Z.jeu)+EPS_PL)):Math.max(0,Math.min(4-L.length,max-L.length))))+'</div></div>';
  let E={A:1,D:1};if(notionVue('etats'))etatsDe(moi,onzeDe(moi).tit).forEach(e=>{E.A*=e.att||1;E.D*=e.def||1});
  const ae=S.phase==='saison'?alerteEffectif():null,dit=compoMsg;compoMsg='';
  let h='<section class="bloc ue-eff mc"><div class="compo-barre"><button class="discret or" data-act="auto">Compo du coach</button>'+(annulCompo?'<button class="discret" data-act="annulCompo">↶ Annuler</button>':'')+'<button class="discret" data-act="effVue" data-v="liste">Voir les notes</button></div>'
    +'<p class="jt-dit'+(dit?' compo-msg':'')+'" role="status">'+(dit||(pris?'<b>'+esc(pris.nom.split(' ')[0])+'</b> est '+(pris.sexe==='f'?'prise':'pris')+' : touchez avec qui l\'échanger. Retouchez pour sa fiche.':'Touchez un joueur, puis un autre pour les échanger.'))+'</p>'
    +zone('jeu','En jeu',Z.jeu,NB_TIT,fmtPlaces(places(Z.jeu))+' / '+NB_TIT,Math.abs(places(Z.jeu)-NB_TIT)<EPS_PL)+zone('banc','Banc',Z.banc.concat(Z.absents),BANC_MAX,Z.nBanc+' / '+BANC_MAX,Z.nBanc<=BANC_MAX)+zone('reserve','Réserve',Z.reserve,RESERVE_MAX,Z.reserve.length+' / '+RESERVE_MAX,true)
    +blocAttente(moi)+(ae?'<p class="note alerte alerte-eff">'+ae.t+' <span class="ligne-boutons">'+ae.b+'</span></p>':'')
    +(notionVue('etats')?'<button class="jt-bonus" data-act="ueFen" data-v="etats">Bonus d\'équipe : <b class="'+(E.A>1.001?'fp-v':E.A<.999?'fp-r':'')+'">'+pctF(E.A)+' en attaque</b>, <b class="'+(E.D>1.001?'fp-v':E.D<.999?'fp-r':'')+'">'+pctF(E.D)+' en défense</b> ›</button>':'');
  return h+'</section>'}
/* la taille des jetons et des tuiles suit la place qui reste */
function ueAjuster0(){const e=document.querySelector('.ue-eff,.ue-club,.ue-stade,.ue-ved,.ue-ligue');if(!e)return;const nav=document.querySelector('.nav5'),bj=document.querySelector('.barre-jouer'),b=(nav?nav.offsetHeight:0)+(bj?bj.offsetHeight+6:0); /* ce qui suit sur la page (validation de ligue, liens) garde sa place */
  e.style.minHeight='';const V=e.closest('.vue'),li=V?Math.max(0,Math.round(V.getBoundingClientRect().bottom-e.getBoundingClientRect().bottom)):0;
  const h=innerHeight-(e.getBoundingClientRect().top+scrollY)-b-10-li;
  e.classList.remove('serre');if(e.classList.contains('ue-eff')){const met=t=>{e.style.setProperty('--jt',t+'px');e.style.setProperty('--jb',Math.max(t<44?36:40,Math.round(t*.72))+'px');return e.offsetHeight<=h&&ueDep()<=2}; /* la plus grande taille qui tient, cherchée par moitiés (avant : taille après taille, jusqu'à 24 mises en page) */
    let a=0,b=innerWidth>=520?18:23;if(!met(38+2*b)){b--;while(a<b){const m=(a+b+1)>>1;if(met(38+2*m))a=m;else b=m-1}met(38+2*a)}}
  else if(e.classList.contains('ue-ligue')){if(e.offsetHeight>h)e.classList.add('serre')}
  else{if(e.offsetHeight>h)e.classList.add('serre');e.style.minHeight=Math.max(0,Math.min(h,760))+'px'}
  document.getElementById('app').style.setProperty('--ue-pb',(b+8)+'px')}
/* ================= 02/01/2027 (Juju : « si l'écran tient, il ne faut pas qu'on puisse défiler du tout ») =================
   Après chaque dessin : (1) si l'écran dépasse, on serre d'un cran, puis deux, puis trois (classes c1, c2, c3 sur #app : ce qui est accessoire disparaît d'abord) ;
   (2) une liste trop longue ([data-pg]) se range en PAGES, comme le journal (‹ 1 / 3 ›, ou glisser de côté) ; (3) si tout tient, le défilement est coupé (html.fixe). */
let ueCran=0,ueTard=0,uePgSens=0;const uePg={},ueDep=()=>document.documentElement.scrollHeight-innerHeight;
function ueAjuster(){if(typeof document==='undefined')return;const R=document.documentElement,A=document.getElementById('app');if(!A)return;A.classList.remove('c1','c2','c3','c4');ueCran=0;
  if(!UN_ECRAN||!S){if(UN_ECRAN)ueVerrou();else R.classList.remove('fixe');return}
  try{if(vue==='vestiaire')trAjuster()}catch(e){}ueAjuster0();const z=A.querySelector('[data-pg]');if(z){const bj=A.querySelector('.barre-jouer'),nv=A.querySelector('.nav5');A.style.setProperty('--ue-pb2',Math.round(bj?innerHeight-bj.getBoundingClientRect().top+2:(nv?nv.offsetHeight:0)+6)+'px')}
  if(vue!=='gazette')for(ueCran=0;ueCran<4&&ueDep()>2;){ueCran++;A.classList.add('c'+ueCran);try{trAjuster()}catch(e){}ueAjuster0();if(z&&ueCran===1)break}
  if(z)uePager(z);else if(ueCran&&ueDep()>6){A.classList.remove('c1','c2','c3','c4');ueCran=0;try{if(vue==='vestiaire')trAjuster()}catch(e){}ueAjuster0()} /* trop long de toute façon (la liste détaillée, une fiche dépliée) : inutile de serrer, la page défile */
  ueVerrou();if(vue==='vestiaire'&&sous.vestiaire==='match')try{flDessiner()}catch(e){} /* les flèches en dernier, quand plus rien ne bouge */
  clearTimeout(ueTard);ueTard=setTimeout(()=>{if(!gzDrag&&!document.querySelector('.gz-couche'))ueVerrou()},350)}
/* 02/01/2027 (fluidité) : ne toucher à la classe que si elle change : l'enlever puis la remettre faisait recalculer le style de toute la page, trois fois par écran */
function ueVerrou(){const R=document.documentElement,f=ueDep()<=6;if(R.classList.contains('fixe')!==f)R.classList.toggle('fixe',f);if(f&&scrollY)scrollTo(0,0)}
function uePager(C){const k=C.dataset.pg,V=[];[...C.children].forEach(g=>{const q=g.matches('.el')?'.el-j':g.matches('.gp-g')?':scope>:not(.gp-t)':g.matches('.bloc')?'.gal-c,details':null,r=q?[...g.querySelectorAll(q)]:[];if(r.length)r.forEach(e=>V.push([e,g]));else V.push([g,null])});
  if(ueDep()<=2||V.length<2)return;
  const b=document.createElement('div');b.className='ue-pgb';b.innerHTML='<button class="discret" aria-label="Page précédente">‹</button><span>1 / 1</span><button class="discret" aria-label="Page suivante">›</button>';const q=k==='entr'&&document.querySelector('.ue-entr .el-a');if(q)q.appendChild(b);else C.after(b);C.classList.add('pagine');
  const met=(x,on)=>{x[0].classList.toggle('pg-x',!on);if(x[1]&&on)x[1].classList.remove('pg-x')},cache=()=>{V.forEach(x=>{met(x,false);if(x[1])x[1].classList.add('pg-x')})};
  /* 02/01/2027 (fluidité) : la fin de chaque page se cherche par moitiés, à partir de la taille de la page d'avant, au lieu d'ajouter les lignes une à une */
  cache();const P=[];let i=0,pas=0;const tient=(d,f)=>{cache();V.slice(d,f).forEach(x=>met(x,true));return ueDep()<=2};
  while(i<V.length){const d=i;let a=d+1,b=V.length;if(pas&&d+pas<b){if(tient(d,d+pas)){a=d+pas;if(!tient(d,a+1))b=a}else b=d+pas-1}
    while(a<b){const m=(a+b+1)>>1;if(tient(d,m))a=m;else b=m-1}i=Math.max(a,d+1);pas=i-d;P.push([d,i])}cache();
  /* la carte qu'on vient d'ouvrir, ou le joueur qu'on tient, reste sous les yeux */
  const o=V.findIndex(x=>x[0].matches('.carte,.ouverte,.sel')),ok=o>=0?o+':'+(V[o][0].dataset.id||''):'';if(o>=0&&uePg['o'+k]!==ok)uePg[k]=P.findIndex(p=>o>=p[0]&&o<p[1]);uePg['o'+k]=ok;
  const n=P.length,a=uePg[k]=Math.max(0,Math.min(n-1,uePg[k]|0));V.slice(P[a][0],P[a][1]).forEach(x=>met(x,true));
  if(uePgSens&&!fxCalme())C.classList.add(uePgSens>0?'pg-av':'pg-ar');uePgSens=0;
  const[p,s]=b.querySelectorAll('button');p.disabled=!a;s.disabled=a>=n-1;p.dataset.act=s.dataset.act='uePg';p.dataset.v=k+':'+(a-1);s.dataset.v=k+':'+(a+1);b.querySelector('span').textContent=(a+1)+' / '+n}
if(typeof document!=='undefined'&&document.addEventListener&&UN_ECRAN){let g=null; /* glisser la liste de côté = page suivante */
  document.addEventListener('pointerdown',ev=>{const c=ev.target.closest&&ev.target.closest('.pagine');g=c&&ev.isPrimary&&!ev.target.closest('.el-p')?{x:ev.clientX,y:ev.clientY,k:c.dataset.pg}:null});
  document.addEventListener('pointerup',ev=>{const d=g;g=null;if(!d)return;const dx=ev.clientX-d.x;if(Math.abs(dx)<50||Math.abs(ev.clientY-d.y)>40)return;dragFini=Date.now();uePgSens=dx<0?1:-1;uePg[d.k]=(uePg[d.k]|0)+uePgSens;rendre()});
  try{let t=0;new ResizeObserver(()=>{cancelAnimationFrame(t);t=requestAnimationFrame(()=>{if(!gzDrag&&!document.querySelector('.gz-couche'))ueVerrou()})}).observe(document.getElementById('app')||document.body)}catch(e){}}
try{let t=0,l0=innerWidth,h0=innerHeight;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(!S||(innerWidth===l0&&innerHeight===h0))return;l0=innerWidth;h0=innerHeight;const f=document.activeElement;if(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName)){ueVerrou();return}if(vue!=='gazette'&&!direct)rendre()},160)},{passive:true})}catch(e){}
/* le mercato : la liste d'abord ; filtres, vente (et échanges en ligue) en une rangée de boutons */
function ueMarche(L,ligne,moi,o){o=o||{};const nV=moi.joueurs.filter(p=>p.enVente).length;
  return'<div class="mk-t">'+(venteListe||!L?'':panneauFiltres(L))+'<button class="discret" data-act="venteListe" aria-expanded="'+venteListe+'">'+(venteListe?'‹ Le marché':'Vendre'+(nV?' ('+nV+')':''))+'</button>'+(o.plus||'')+'</div>'+(o.etat||'')
    +(venteListe?blocVendreMarche(moi).replace('class="vendre-liste"','class="vendre-liste ue-pl" data-pg="vend"'):L?'<div class="effectif ue-pl" data-pg="merc">'+listeFiltree(L,ligne,moi)+'</div>':'')}
function ueAction(a,id,v){
  if(a==='ueFen'){const i=String(v).indexOf(':');ueFen=i>0?{k:v.slice(0,i),v:v.slice(i+1)}:{k:v};return true}
  if(a==='uePg'){const i=v.lastIndexOf(':'),k=v.slice(0,i),n=Number(v.slice(i+1));uePgSens=n>(uePg[k]|0)?1:-1;uePg[k]=n;Son.jouer('carte');return true}
  if(a==='gzPas'){gzPas(Number(v));return true}
  if(a==='effVue'){try{localStorage.setItem('wb-eff-vue',v)}catch(e){}mcSel=null;return true}
  return false}
