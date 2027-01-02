'use strict';
/* ================= GAZETTE : un journal qu'on feuillette, page par page ================= */
let pageG=0,sensG=0;
/* la carte de l'homme ou de la femme du match, façon vignette de journal */
function carteHomme(h){
  if(!h)return'';const p=h.perf||{};const faits=faitsPerf(p);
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
  ['L\'argent','Les salaires augmentent quand les joueurs progressent. En partie solo, un gros effectif coûte cher ; en ligue, vous payez dix salaires au plus, et jamais ceux des blessés.','club:finances','Finances'],
  ['La fin de saison','Les deux premiers montent, le dernier descend. Le président juge sur son objectif, pas sur le titre.','ligue','Classement']];
function conseilSemaine(){if(jcS()||S.enLigue||S.saison!==1||modeExpertVeteran())return'';const c=CONSEILS[(S.jour||1)-1];if(!c)return'';
  const[a,b2]=c[2].split(':');return'<div class="encadre conseil-sem"><h3>Le conseil de la semaine : '+c[0]+'</h3><p>'+c[1]+'</p><button class="discret" data-act="'+(b2?'sous-vue':'vue')+'" data-v="'+(b2?c[2]:a)+'">'+c[3]+' ›</button></div>'}
const modeExpertVeteran=()=>{try{return Object.keys(medaillesGagnees()).length>=8}catch(e){return false}};
/* 27/12 : la semaine prochaine est un jour de coupe */
function semaineCoupe(J){const moi=moiT(),A=J.adv(0),t=nomTourCoupe(J.tour);
  return'<div class="encadre semaine"><h3>La semaine prochaine : la coupe</h3>'+(A?'<p class="sp-aff"><b>'+esc(moi.court)+'</b> '+(J.dom(0)?'reçoit':'va chez')+' <b class="sp-adv" style="--c:'+A.couleur+'">'+esc(A.nom)+'</b></p><ul><li>C\'est '+t+' : le vainqueur continue, le perdant s\'arrête là.</li><li>'+gainTourTxt(J)+'</li></ul>':'<p>Journée blanche : '+(/^Finale/.test(J.tour)?'la finale se joue':'le tour se joue')+' sans vous. L\'entraînement a lieu, et vos joueurs récupèrent davantage.</p>')+'<button class="gros" data-act="preparer">'+(A?'Préparer le match':'Préparer la semaine')+'</button></div>'}
/* ce que rapporte une victoire à ce tour (gains totaux du parcours) */
function gainTourTxt(J){const k=divDe(S).argent*(S.coupe.royaumes?2:1),G_=COUPE_K.gains,v=J.reste===2?G_.demi:J.reste===1?G_.finale:J.reste===0?G_.vainqueur:0;return v?'En cas de victoire, votre parcours vous aura rapporté '+Math.round(v*k)+' po.':'La prime commence en demi-finale.'}
function semaineProchaine(){{const J=jcS();if(J)return semaineCoupe(J)}const pm=S&&prochainMatch(S,moiT());if(!pm)return'';const moi=moiT(),A=pm.adv,cl=classement(S),r=rangDe(S,moi.id),ra=rangDe(S,A.id);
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
    x.font='600 30px '+FE;x.textAlign='left';x.fillText(('SAISON '+g.saison+' · '+nomNumero(g)).toUpperCase(),56,282);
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
      const p=h.perf||{},faits=faitsPerf(p,true);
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
  const cv=await uneCanvas(g),nom='Echo du Gourdin - saison '+g.saison+(g.coupeJ?' coupe ':' journee ')+Math.floor(g.jour)+'.jpg';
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
function unePhoto(h){if(!h||!h.race)return'';const p=h.perf||{};const faits=faitsPerf(p);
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
  if(!TRIBUNE_EN_PAUSE&&r.tribune&&r.tribune.length)h+='<h3 class="rub">La tribune des coachs</h3><ul class="horo">'+r.tribune.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'; /* LABO 10/10 (ligue) : défis d\'honneur et réactions des amis */
  if(r.traine&&r.traine.peloton)h+='<h3 class="rub">Le peloton des escargots 🐌</h3><p class="note-gz">'+esc(r.traine.peloton)+'</p>';
  if(r.traine&&r.traine.medaille){const M=r.traine.medaille;h+='<h3 class="rub">La médaille du Traînaillon 🐌</h3><p>'+esc(M.clubs.join(' et '))+(M.clubs.length>1?' reçoivent':' reçoit')+' la médaille du Traînaillon de la saison '+M.saison+' : '+M.n+' fois le dernier à valider. Toujours là… mais jamais le premier. Un escargot ornera '+(M.clubs.length>1?'leur nom':'son nom')+' toute la saison prochaine, et une grasse matinée attend ses joueurs au premier match.</p>'}
  if(r.horo&&r.horo.length)h+='<h3 class="rub">L\'horoscope du Wood Bowl</h3><p class="note-gz">Prédictions garanties par la voyante de la buvette, remboursées en tourte.</p><ul class="horo">'+r.horo.map(([p,t])=>'<li><b>'+esc(p)+'</b> '+esc(t)+'</li>').join('')+'</ul>';
  return h}
/* 25/12 (Juju) : la gazette était longue : plus de sommaire « Dans ce numéro » à la une, plus de page « Le tableau noir » (code gardé). */
/* 27/12 : le numéro d'une journée blanche tient en une page */
function pageBlanche(g){const c=g.coupe||{};return'<h2>'+esc(g.article.titre)+'</h2><p class="chapo">'+esc(g.article.chapo)+'</p>'
  +'<h3>'+esc(c.tour||'')+'</h3><ul>'+(c.matchs||[]).map(x=>'<li>'+esc(x.a)+' '+x.score[0]+' – '+x.score[1]+' '+esc(x.b)+(x.tab?' (t.a.b. '+x.tab[0]+'-'+x.tab[1]+')':'')+'</li>').join('')+'</ul>'+(c.fin?'<p class="homme">🏆 '+esc(c.fin.vainqueur)+' remporte la '+nomCoupe()+'.</p>':'')
  +(g.infirmerie.length?'<h3>À l\'infirmerie</h3><ul>'+g.infirmerie.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'')+'<p class="petit">Ni recette ni salaires cette semaine : '+g.solde+' po en caisse.</p><p class="breve">'+esc(g.breve)+'</p>'+(g===S.gazettes[S.gazettes.length-1]?semaineProchaine():'')}
const GZ_SOMMAIRE=false,GZ_TABLEAU=false;
function pagesBrutes(g){ /* 01/01/2027 : pagesGazette (jeu-ecran.js) met ces pages en feuilles à la taille de l'écran */
  const a=g.article,P=[];
  const tete=(rub)=>'<div class="tete-page"><span>L\'Écho du Gourdin</span><span>'+rub+'</span></div>';
  /* 1. La une */
  const BREF=!!(g.bref&&g.pourquoi); /* LABO 10/10 : la une qui tient en un écran (voir uneBrefHTML) */
  let une='<div class="manchette'+(BREF?' compacte':'')+'"><div class="titre">L\'Écho du Gourdin</div><div class="devise">Le journal officiel du Wood Bowl, qui frappe avant de poser les questions</div>'+(noelTheme()?'<div class="edition-noel">✦ Édition de Noël ✦</div>':'')+'</div>'
    +'<div class="dateline"><span>Saison '+g.saison+' · '+(g.amical?'Match amical (ne compte pas)':g.po&&g.po.tour?'Semaine du Gourdin · '+(g.po.tour===1?'premier tour':'dernier tour'):g.coupeJ?nomCoupe()+' · '+g.coupeJ.tour.toLowerCase():'Journée '+g.jour)+'</span><span>Prix : 2 sous</span></div>';
  if(g.final)une+='<p class="surtitre">Numéro spécial fin de saison</p>';
  if(g.po&&g.po.dernier){const d=g.po.dernier;une+='<p class="surtitre">'+esc(d.lab)+(d.v?' · '+esc(d.v)+(d.pen?' passe en prolongation':' passe'):' · match aller')+'</p>'}
  if(g.coupeJ&&g.coupe&&g.coupe.mien){const m=g.coupe.mien;une+='<p class="surtitre">'+esc(gzMaj1(courtTour(g.coupeJ.tour)))+' de la coupe'+(m.tab?' · '+(m.gagne?'qualifiés':'éliminés')+' aux coups de pied au but, '+Math.max(m.tab[0],m.tab[1])+' à '+Math.min(m.tab[0],m.tab[1]):'')+'</p>'}
  if(g.coupeJ&&!g.coupeJ.joue)return[{id:'une',court:'La une',html:une+pageBlanche(g)}].concat(g.deuils&&g.deuils.length?[{id:'necro',court:'† Carnet noir',html:pageNecro(g)}]:[],g.rubriques?[{id:'rubriques',court:'Rubriques',html:tete('Les rubriques')+rubriquesHTML(g.rubriques)}]:[]);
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
    if(m)h+='<h2>'+(m.gagne?(c.fin?'Vous remportez la '+nomCoupe()+' !':'Qualifiés !'):(c.finaliste?'Finalistes, la tête haute':'Éliminés de la coupe'))+'</h2><p class="chapo">'+esc(m.a)+' '+m.score[0]+' – '+m.score[1]+' '+esc(m.b)+(m.tab?' (coups de pied au but '+m.tab[0]+'-'+m.tab[1]+')':'')+'.'+(m.buts.length?' Buts : '+m.buts.map(esc).join(', ')+'.':'')+(m.blesses.length?' Touchés chez vous : '+m.blesses.map(esc).join(', ')+'.':'')+(m.rot?' L\'équipe bis a démarré la rencontre.':'')+'</p>'+(g.coupeJ?'<p class="chapo">'+esc(a.chapo)+'</p>':'');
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
  if(GZ_TABLEAU&&g.tableau&&g.tableau.paras&&g.tableau.paras.length)P.push({id:'tableau',court:'Tableau noir',html:tete('Le tableau noir')+'<h3 class="rub">'+esc(g.tableau.titre)+'</h3>'+g.tableau.paras.map(p=>'<p class="tn-'+p.k+'">'+(p.k==='signature'?'<span class="sig-m">◆</span> ':'')+esc(p.t)+'</p>').join('')}); /* 18/12 (étape 4) : la chronique des stratégies */
  if(g.coulisses&&(g.coulisses.itw||g.coulisses.rub.length))P.push({id:'coulisses',court:'Coulisses',html:tete('Les coulisses')+(g.presse?presseGazette(g.presse):'')+coulissesHTML(g.coulisses)});
  if(g.rubriques){const co=BREF&&P.find(x=>x.id==='coulisses');if(co){co.html+=rubriquesHTML(g.rubriques);co.court='Coulisses et rubriques';co._rub=true}else P.push({id:'rubriques',court:'Rubriques',html:tete('Les rubriques')+rubriquesHTML(g.rubriques)})} /* LABO 10/10 (t2) : une page de moins */ /* LABO (15/12) : le billet du Vieux Gaspard et l'horoscope */
  /* 5. La vie du club */
  if(!g.amical){let cl=tete('La vie du club');
  if(g.vente)cl+='<h3>Huissiers</h3><p>Les huissiers ont vendu <b>'+esc(g.vente.nom)+'</b> pour '+g.vente.prix+' po afin de renflouer la caisse.</p>';
  if(g.infirmerie.length)cl+='<h3>Infirmerie et tribune du club</h3><ul>'+g.infirmerie.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>';
  cl+='<h3>Les comptes du club</h3><table class="comptes">'+g.comptes.map(c=>'<tr><td>'+esc(c[0])+'</td><td>'+(c[1]>0?'+':'')+c[1]+' po</td></tr>').join('')+(g.final&&g.final.prix?'<tr><td>Prime de fin de saison</td><td>+'+g.final.prix+' po</td></tr>':'')+(g.final&&g.final.bonusSp?'<tr><td>Sponsor, fin de saison</td><td>'+(g.final.bonusSp>0?'+':'')+g.final.bonusSp+' po</td></tr>':'')+'<tr class="total"><td>En caisse</td><td>'+g.solde+' po</td></tr></table>';
  if(g.pop)cl+='<p class="petit">Ferveur du public : '+g.pop[0]+' → <b>'+g.pop[1]+'</b> sur 100.</p>';
  {const nt=BREF&&P.findIndex(x=>x.id==='notes');if(BREF&&nt>=0){const N=P.splice(nt,1)[0];cl=N._notes.replace(tete('Les notes'),tete('Votre club'))+cl.replace(tete('La vie du club'),'<h3 class="rub">La vie du club</h3>')} /* LABO 10/10 (t2) : les notes et la vie du club, sur la même page */
  P.push({id:'club',court:BREF&&nt>=0?'Votre club':'Le club',html:cl,_nt:BREF&&nt>=0})}}
  if(g.coupeJ){P[P.length-1].html+='<p class="breve">'+esc(g.breve)+'</p>'+(g===S.gazettes[S.gazettes.length-1]?semaineProchaine():'');return BREF?classerPages(g,P):P} /* 27/12 : un jour de coupe, pas de page « La ligue » */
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
  if(K&&K.length===A.length){const dit={verdict:1,compo:cats.has('etats')||C.some(([s0,t])=>/composition/i.test(t))||(a.choix||[]).some(([s0,t])=>/composition/i.test(t)),forme:cats.has('forme')||(a.choix||[]).some(([s0,t])=>/[Ff]orme/.test(t)) /* 22/12 : « Côté forme », « Bulletin de forme »… comptent aussi */,consigne:consL,plan:cats.has('duel')||cats.has('plan')||(a.choix||[]).some(([s0,t])=>/plan|signature/i.test(t)),strat:cats.has('strat')||(a.choix||[]).some(([s0,t])=>/stratège/.test(t)),marque:(a.choix||[]).some(([s0,t])=>/^Votre marquage/.test(t))};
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
  {const il=reste.findIndex(x=>x.id==='ligue');if(il>=0)reste.push(reste.splice(il,1)[0])} /* 25/12 (Juju) : « Ailleurs dans la ligue » ferme le journal */
  const Q=[une].concat(pq?[pq]:[]);reste.forEach(x=>{Q.push(x);if(x.id==='r1'&&r2)Q.push(r2)});
  const som='<nav class="une-som" aria-label="Dans ce numéro"><span class="us-t">Dans ce numéro</span>'+Q.map((x,k)=>({x,k})).filter(o=>o.x._i).slice(0,4)
    .map(o=>'<button data-act="pageG" data-v="'+o.k+'"'+(o.x._i.neuf?' class="neuf"':'')+'>'+(o.x._i.neuf?'<span class="us-neuf">Nouveau</span>':'')+'<span class="us-l">'+o.x._i.t+'</span><span class="us-p">p. '+(o.k+1)+' ›</span></button>').join('')
    +(()=>{const L=Q.filter(x=>x._i).slice(4).map(x=>x.court);return L.length?'<span class="us-plus">Et aussi : '+L.join(' · ')+'</span>':''})()+'</nav>';
  const mk='<div class="ligne-boutons partage-une">',at=une.html.indexOf('<div class="carnet-club">')>=0?'<div class="carnet-club">':mk;
  if(GZ_SOMMAIRE){if(une.html.indexOf(at)>=0)une.html=une.html.replace(at,som+at);else une.html+=som}
  Q.forEach(x=>{if(x._i&&x._i.neuf&&x.court.indexOf('•')<0)x.court='• '+x.court;delete x._i;delete x._k});
  return Q}
function vueGazette(){
  if(!S.gazettes.length)return'<section class="bloc"><div class="panneau"><p style="margin:0">Aucun numéro pour l\'instant. La gazette paraît après chaque journée.</p></div></section>';
  if(gzJournal())return gzVue();
  const idx=numero<0||numero>=S.gazettes.length?S.gazettes.length-1:numero;const g=S.gazettes[idx];
  const P=pagesGazette(g);pageG=Math.max(0,Math.min(P.length-1,pageG));const pg=P[pageG];
  /* LABO (13/12, lot 6) : la gazette finit en suspens : l'affiche du prochain match et un bruit de taverne */
  if((pageG===P.length-1)&&idx===S.gazettes.length-1&&S.phase==='saison'&&!S.fini){const moi=moiT(),pm=prochainMatch(S,moi);if(pm){ /* 15/12 : gazette à suspense en essai */
    const carnet=(moi.strat&&moi.strat.carnet)||[],inc=SCHEMA_IDS.filter(k=>!carnet.includes(k)&&SCHEMAS[k].rumeur),ru=inc.length?SCHEMAS[inc[((S.jour||0)*7+S.saison)%inc.length]].rumeur:null;
    pg.html+='<div class="gz-suspens"><span class="gz-s-t">À suivre</span><p class="gz-s-aff"><b>'+esc(pm.dom?moi.court:pm.adv.court)+'</b> – <b>'+esc(pm.dom?pm.adv.court:moi.court)+'</b><small>'+titreJour().toLowerCase()+(declDe(S,pm.adv.id)?' · '+esc(pm.adv.court)+' a déjà parlé à la presse':'')+'</small></p>'+(ru?'<p class="gz-s-ru"><b>Bruit de taverne :</b> '+esc(ru)+'</p>':'')+(/data-act="preparer"/.test(pg.html)?'':'<button class="gz-preparer" data-act="preparer">Préparer le prochain match ›</button>')+'</div>'}} /* 18/12 (ergonomie) : de la dernière page au vestiaire en un toucher */
  let h=(S.gazettes.length>=2?astuce('gazette-noms','Touchez le nom d\'un joueur adverse dans la gazette pour noter sa dangerosité (1 à 3 crânes) : vous le retrouverez avant chaque match.'):'')+'<div class="gz-haut"><div class="sommaire" role="tablist" aria-label="Sommaire">'+P.map((x,i)=>'<button role="tab" data-act="pageG" data-v="'+i+'" aria-selected="'+(i===pageG)+'">'+x.court+'</button>').join('')+'</div>'
    +'</div>';
  if(pageG===0&&idx===S.gazettes.length-1&&primesActives().length)pg.html+=affichesRecherche('Avis de recherche du Gourdin').replace('<section class="bloc">','<section class="bloc gz-wanted">');
  if(pageG===0&&S.gazettes.length>1)pg.html+='<label class="archives-l">Lire un ancien numéro <select class="archives" data-act="numeroSel">'+S.gazettes.map((x,i)=>'<option value="'+i+'"'+(i===idx?' selected':'')+'>Saison '+x.saison+', '+nomNumero(x).replace(/^./,z=>z.toLowerCase())+(i===S.gazettes.length-1?' (dernier)':'')+'</option>').slice().reverse().join('')+'</select></label>';
  h+='<div class="gz-cadre"><article class="gazette pages'+(tombe?' tombe':'')+(sensG>0?' tourne-g':sensG<0?' tourne-d':'')+'" aria-live="polite">'+pg.html
    +'<div class="folio">— '+(pageG+1)+' / '+P.length+' —</div></article></div>';
  const der=pageG===P.length-1;
  h+='<div class="gz-nav"><button class="discret" data-act="pageG" data-v="'+(pageG-1)+'" '+(pageG?'':'disabled')+' aria-label="Page précédente">‹ Préc.</button>'
    +'<div class="points">'+P.map((x,i)=>'<button class="pt'+(i===pageG?' on':'')+'" data-act="pageG" data-v="'+i+'" title="'+esc(x.court)+'" aria-label="Page '+(i+1)+' : '+esc(x.court)+'"'+(i===pageG?' aria-current="page"':'')+'></button>').join('')+'</div>'
    +(der&&S.phase==='saison'&&!S.fini&&idx===S.gazettes.length-1?'<button class="discret or" data-act="vue" data-v="vestiaire">Au vestiaire ›</button>':'<button class="discret or" data-act="pageG" data-v="'+(pageG+1)+'" '+(der?'disabled':'')+' aria-label="Page suivante">Suiv. ›</button>')
    +(der||S.phase!=='saison'||S.fini?'':'<button class="discret gz-sortir" data-act="vue" data-v="vestiaire">Vestiaire</button>')+'</div>'; /* 28/12 (Juju) : sortir de la gazette quand on veut, de n'importe quelle page */
  sensG=0;
  return h;
}
function tournerPage(n,seul){const g=S.gazettes[numero<0?S.gazettes.length-1:numero];if(!g)return;const N=pagesGazette(g).length;if(n<0||n>=N||n===pageG)return;sensG=n>pageG?1:-1;if(gzJournal()&&(!gzDouble()||(n>>1)!==(pageG>>1)))gzAnim={de:pageG,vers:n};pageG=n;Son.toucher();Son.jouer('journal');if(seul)rendre();window.scrollTo(0,0)}
