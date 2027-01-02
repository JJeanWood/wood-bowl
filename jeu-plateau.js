'use strict';
/* 25/12 (Juju, maquette n° 40 « L'essentiel ») : l'écran des plans en ORBITES (orbitesPlan, plus bas) remplace la roue et la main de disques.
   À false, l'ancien plateau (roueMatch + plateauStrat) revient tel quel. Seul le DESSIN change : plans permis (tacDispo), liens (liensDe), variantes ouvertes
   (varianteOuverte), préréglages, pause (blocPause), consignes permanentes et envoi des ordres restent les mêmes fonctions. */
const PLATEAU_ORBITES=true;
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
function boutonTiroir(){return(UN_ECRAN&&vue==='marche'&&S.phase!=='inter')||(fiche!==null||offre||tiroir||clubVu!==null)?'':'<button class="btn-tiroir" data-act="tiroir" aria-label="Mon équipe" title="Mon équipe">👥</button>'}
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
  const gC=x=>Math.round(x*divDe(S).argent*(C.royaumes?2:1));
  let h='<section class="bloc"><h2>'+nomCoupe()+' <small>à élimination directe</small></h2><div class="panneau coupe'+(UN_ECRAN?' ue-cp':'')+'">';
  const nbC=(C.tableau[0]||[]).length,nbI=(C.invites||[]).length;const regle='<p class="note" style="margin:0 0 8px">Les '+(nbC-nbI)+' clubs de la ligue'+(nbI?' et '+nbI+' invité'+(nbI>1?'s':'')+' d\'autres divisions':'')+'. '+(C.jours?'Un seul match par tour, un jour à part entre deux journées de championnat ; les clubs qui ne jouent pas ont une journée blanche. En cas d\'égalité, coups de pied au but. Gains en tout : demi-finaliste '+gC(COUPE_K.gains.demi)+' po, finaliste '+gC(COUPE_K.gains.finale)+', vainqueur '+gC(COUPE_K.gains.vainqueur)+' et le trophée.':'Un seul match par tour, joué juste après la journée de championnat : vos joueurs enchaînent deux matchs. En cas d\'égalité, coups de pied au but. Victoire finale : '+Math.round(COUPE_VICTOIRE*divDe(S).argent)+' po, et un trophée.')+'</p>';if(UN_ECRAN)h=h.replace('</small></h2>','</small> '+qm(regle.replace(/<[^>]+>/g,''))+'</h2>');else h+=regle;
  toursCoupe(S).forEach((t,n)=>{const fait=C.tours[n],pr=C.tableau[n]; /* 18/12 : le vrai plan de la coupe (en ligue, les tours ne tombent pas après les mêmes journées qu'en solo) */
    h+='<div class="tour-c"><span class="t">'+t.nom+' · après la journée '+(C.jours?t.avant:t.apres+1)+'</span>';
    if(fait)h+=fait.matchs.map(m=>'<div class="mc'+(m.moi?' moi':'')+'"><span class="'+(m.v===m.ida?'g':'')+'">'+nom(m.ida)+'</span><b>'+m.score[0]+' – '+m.score[1]+(m.tab?' <small>(t.a.b. '+m.tab[0]+'-'+m.tab[1]+')</small>':'')+'</b><span class="'+(m.v===m.idb?'g':'')+'">'+nom(m.idb)+'</span></div>').join('');
    else if(pr){for(let i=0;i<pr.length;i+=2)h+='<div class="mc'+(pr[i]===0||pr[i+1]===0?' moi':'')+'"><span>'+nom(pr[i])+'</span><b>contre</b><span>'+nom(pr[i+1])+'</span></div>'}
    else h+='<div class="mc vide"><span>À déterminer</span></div>';
    h+='</div>'});
  if(C.vainqueur)h+='<p class="coupe-v">🏆 '+esc(C.vainqueurNom)+' remporte la Coupe du Gourdin.</p>';
  return h+'</div></section>';
}
/* saison commencée avant les journées de coupe (27/12) : le tour se joue juste après la journée ; le choix « Faire tourner » a disparu */
function encartCoupe(){
  const c=prochainTourCoupe(S);if(!c||c.jours||!c.maintenant||!c.enCourse)return'';
  return'<section class="bloc"><div class="panneau coupe-ordre"><span class="t">'+nomCoupe()+' · '+c.tour.nom.toLowerCase()+'</span><p style="margin:2px 0 0">Juste après : <b>'+esc(c.adv.nom)+'</b> en coupe. Deux matchs d\'affilée.</p></div></section>';
}
function bandeauDivision(){
  if(S.multi||S.enLigue)return''; /* 28/12 (audit) : une ligue entre amis n'a qu'une division */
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
  if(pred&&cands.length)conseil='<p class="rc-cons">'+esc(adv?adv.court:'L\'adversaire')+(niv(moi,'strat')<1?' a joué <b>':' devrait jouer <b>')+esc(nomCourt(pred))+'</b> ('+(cp?COUL[cp].nom:'joker')+(r.conf&&niv(moi,'strat')>=1?', sûr à '+Math.round(r.conf*100)+'\u00a0%':'')+').<br>Jouez '+(jouerL.length?jouerL.map(f=>'<b style="color:'+COUL[f].c+'">'+COUL[f].nom+'</b>').join(' ou ')+' : ':'')+cands.map(k=>esc(nomCourt(k))).join(' ou ')+' (+'+pctFace(cands[0],pred)+'\u00a0%).'+(eviterL.length?' <span class="rc-ev">Évitez '+eviterL.map(f=>'le '+COUL[f].nom).join(' et ')+'.</span>':'')+'</p>';
  else if(pred)conseil='<p class="rc-cons">'+esc(adv?adv.court:'L\'adversaire')+(niv(moi,'strat')<1?' a joué <b>':' devrait jouer <b>')+esc(nomCourt(pred))+'</b> : aucun de vos plans ne le contre. Jouez ce que vous maîtrisez le mieux.</p>';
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
  h+=(T===moiT()&&hommesHTML(k)?'<p class="fp-l">'+hommesHTML(k)+'</p>':'')+barreXP(T,k)+(T===moiT()&&collectifHTML(k)?'<p class="fp-l">'+collectifHTML(k)+'</p>':'')+(maitrise(T,k)>=3&&SIGNATURE[k]?'<p class="fp-l">Signature : '+esc(SIGNATURE[k])+'</p>':'');
  return h+'</div>'}
/* 25/12 : dans le guide, le dessin des orbites de VOTRE plan (le même que sur le plan de jeu), en image : rien n'y est touchable */
function orbitesGuide(moi){try{const L=tacDispo();let cur=(S.choix&&S.choix.tactique)||'equilibre';if(!L.includes(cur))cur='equilibre';const D=orbitesDonnees(cur,L);
  const dessin=orbitesCadre(D).replace(' data-orbites','').replace(/<button /g,'<span ').replace(/<\/button>/g,'</span>').replace(/ data-act="orbite"/g,'').replace(/ aria-pressed="true"/g,'').replace(/ aria-expanded="(true|false)"/g,'').replace(/ disabled/g,'');
  return'<div class="plan-orb orb-guide" role="img" aria-label="Votre plan au centre, les plans qu\'il bat sur le premier cercle, ceux qu\'il craint sur le second"><p class="note" style="margin:0 0 4px">Votre plan est au centre : il bat les plans du cercle vert et craint ceux du cercle rouge.</p>'+dessin+'<p class="orb-phrase">'+orbitesPhrase(D)+'</p></div>'}catch(e){return''}}
/* le guide « qui bat qui ? » : une carte par plan, avec de vrais noms ; les signatures pas encore jouables, grisées avec ce qu'il faut */
function cartesPlans(){const moi=S&&moiT();if(!moi)return'';const J=new Set(sigsJouables(moi)),C=new Set(plansConnus(moi));
  const nomSig=k=>C.has(k)?'<span class="'+(J.has(k)?'jouable':'')+'">'+esc(nomCourt(k))+'</span>':'<span class="inconnue">?</span>';
  const rang=f=>{const sig=SCHEMA_IDS.filter(k=>FAMILLE[k]===f);return'<div class="plan-carte" style="border-color:'+COUL[f].c+'"><div class="pc-t"><b>'+pastC(f)+' '+esc(TACTIQUES[f].nom)+'</b><small>'+liensCourt(f,false)+'</small></div>'
    +'<p class="pc-sig">Signatures de cette couleur : '+sig.map(nomSig).join(', ')+'</p></div>'};
  const joker=k=>'<div class="plan-carte"><div class="pc-t"><b><span class="past-c neutre">'+(k==='equilibre'?'neutre':'neutre · variante')+'</span> '+(k==='equilibre'?esc(TACTIQUES[k].nom):nomSig(k))+'</b><small>'+liensCourt(k,false)+'</small></div></div>';
  return(PLATEAU_ORBITES&&ouvert('sig')?'<p class="note" style="margin:0 0 8px"><button class="lien" data-act="carnet">L\'album des signatures ('+esc(compteAlbum(moi).split(' · ')[0])+') ›</button></p>':'')+(PLATEAU_ORBITES?orbitesGuide(moi)+'<p class="note" style="margin:0 0 6px">Chaque plan de base bat deux plans et en craint deux : les cartes ci-dessous le disent pour chacun, couleur par couleur. Une signature a la couleur d\'un plan de base. Celui qui contre gagne +'+PCT_CONTRE+' % en attaque et en défense.</p>':roueStatique()+'<p class="note" style="margin:0 0 6px">Deux règles, de même force : <b>le tour</b> (chaque couleur bat la suivante) et <b>l\'étoile</b> (chaque couleur bat aussi celle d\'après, en pointillés). Chaque couleur bat donc deux couleurs et en craint deux : vert bat bleu et rouge, bleu bat rouge et jaune, rouge bat jaune et gris, jaune bat gris et vert, gris bat vert et bleu. Une signature a la couleur d\'un plan de base. Celui qui contre gagne +'+PCT_CONTRE+' % en attaque et en défense.</p>')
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
const MAIT_AIDE='La jauge sous chaque disque : votre maîtrise du plan. Quatre paliers : Brouillon, Rodée (environ 5 matchs'+(EVOLUTIONS_EN_PAUSE?'':' : première évolution à choisir')+'), Maîtrisée (environ 7 matchs : les variantes de la famille s\'ouvrent), Parfaite (environ une saison : '+(EVOLUTIONS_EN_PAUSE?'':'seconde évolution, et ')+'un contre vous fait moins mal). Elle monte à chaque match officiel joué avec lui (un peu plus vite en gagnant ; le plan de mi-temps compte moins) et ne redescend jamais, même si vous le délaissez. Un contre fait toujours mal, et plus encore quand il est bien maîtrisé ; à l\'inverse, plus vous maîtrisez votre plan, mieux il encaisse les contres. Jouer une variante fait progresser sa famille. Touchez un disque : « Le collectif » réunit en un mot cette maîtrise et les automatismes de vos titulaires ; la ligne « Repose sur… » dit quels joueurs font la puissance du plan. Mieux vaut 2 ou 3 plans Maîtrisés que changer à chaque match. Le palier de l\'adversaire reste secret : un stratège n\'en donne qu\'un indice.';
const jaugeMait=m=>'<span class="dq-m'+(palierM(m)===3?' haut':palierM(m)===0?' bas':'')+'" aria-hidden="true"><span class="dq-mi" style="width:'+Math.max(m?4:0,m)+'%"></span></span>';
function disqueHTML(k,o){o=o||{};const t=TACTIQUES[k]||SCHEMAS[k];if(!t&&!o.paquet)return'';const C=couleurDisque(k),moi=moiT(),n=palierDe(moi,k),mp=maitPct(moi,k);
  const inner=embDisque(k)+(n?'<span class="dq-g">'+galons(n)+'</span>':'');
  if(o.paquet){const f=o.paquet,C2=f==='centre'?{c:'#8a8880',f:'#2c2c2a'}:{c:COUL[f].c,f:COUL[f].f},ouv=mUI.varFam===f; /* 21/12 (Juju) : UN disque « +N variantes » par famille, le détail au toucher */
    return'<button class="disque paquet'+(ouv?' ouvert':'')+'" data-act="varPaquet" data-v="'+f+'" style="--dc:'+C2.c+';--df:'+C2.f+'" aria-expanded="'+ouv+'" aria-label="'+pl(o.n,'variante verrouillée','variantes verrouillées')+(ouv?' (refermer)':' : voir ce qu\'il leur faut')+'"><span class="dq-r"><b class="dq-plus">'+(ouv?'‹':'+'+o.n)+'</b></span><small>'+(ouv?'refermer':o.n>1?'variantes':'variante')+'</small></button>'}
  if(o.verrou){const vo=varianteOuverte(moi,k),manque=vo?preuveSig(k,onzeDe(moi).tit).filter(x=>!x[0]).map(x=>x[1]).join(', '):'',why=vo?(manque||t.cond||''):'s\'ouvre au palier Maîtrisée '+ART_DE[FAMILLE_V[k]]; /* 21/12 : variante verrouillée par la maîtrise de sa couleur */
    return'<button class="disque verrou'+(vo?'':' v-mait')+'" data-act="disqueVerrou" data-v="'+k+'" style="--dc:'+C.c+';--df:'+C.f+'" aria-label="'+esc(t.nom)+' : verrouillée ('+esc(why)+')"><span class="dq-r">'+embDisque(k)+'<span class="dq-cad" aria-hidden="true">🔒</span></span><small>'+esc(t.court||t.nom)+'</small><i class="dq-why">'+esc(why)+'</i></button>'}
  return'<button class="disque'+(o.on?' on':'')+(o.neuf?' neuf':'')+(dqMain===k?' en-main':'')+'" data-act="disque" data-v="'+k+'" style="--dc:'+C.c+';--df:'+C.f+'" aria-pressed="'+!!o.on+'" aria-label="'+esc(t.nom)+(o.on?' (choisi)':'')+', maîtrise : '+MAIT_NOMS[n]+'" title="'+esc(t.desc||'')+'"><span class="dq-r">'+inner+'</span><small>'+esc(t.court||t.nom)+(o.conseil?' ★':'')+'</small>'+jaugeMait(mp)+'</button>'}
function plateauStrat(c,L,cur,r){const moi=moiT(),mt=c.mt||{},carnet=((moi.strat||{}).carnet||[]);slotActif='envoi'; /* 25/12 : un seul réceptacle sur le plateau, le coup d'envoi */if(dqMain&&!L.includes(dqMain))dqMain=null;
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
  return speCarteHTML(moi)+'<div class="plateau'+(dqMain?' main':'')+'" data-plateau><div class="slots">'+slot(SLOTS[0])+'</div>' /* 25/12 : les réceptacles de la pause sont sortis du plateau (blocPause, jeu-plan.js) */
    +'<p class="note pl-aide">'+(enMain?'<b>'+esc(enMain.nom)+'</b> en main : touchez sa place.':'Glissez un disque sur la roue ou sur le coup d\'envoi.')+'</p>'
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
  const el=document.querySelector('.plateau .pl-liens');if(el){const nm=x=>esc(nomCourt(x)); /* 21/12 (Juju) : en noms de plans */el.innerHTML='<b>'+esc((TACTIQUES[k]||SCHEMAS[k]).nom)+'</b> bat <span class="v">'+(etListe(V.map(nm))||'personne')+'</span> · craint <span class="b">'+(etListe(B.map(nm))||'personne')+'</span>'+(hommesHTML(k)?' · '+hommesHTML(k):'')+(collectifHTML(k)?' · '+collectifHTML(k):'')+(stylesTexte(moiT(),k)?' · <span class="m">évolution : '+esc(stylesTexte(moiT(),k))+'</span>':'')}} /* 25/12 : un seul indicateur, « Le collectif » (la jauge de maîtrise reste sous le disque) */
/* 01/01 (Juju) : LES HOMMES DU PLAN, une ligne sous le plan : « Repose sur la force de vos cogneurs et piliers : solide » ; au toucher, qui et combien */
function hommesInfo(k){const moi=moiT();if(!moi||!EXE_K.on||!TACTIQUES[k])return null;if(!HOMMES[k])return{rien:true};
  const pm=S?prochainMatch(S,moi):null;let e;try{e=executants(moi,k,onzeDe(moi).tit,pm&&pm.adv?onzeDe(pm.adv).tit:null)}catch(x){return null}
  return{e,t:hommesTexte(k),L:hommesDe(moi,k)}}
function hommesHTML(k){const h=hommesInfo(k);if(!h)return'';if(h.rien)return'<span class="hommes">Ne repose sur aucun joueur en particulier</span>';
  const n=EXE_MOTS.indexOf(h.e.txt),q=HOMMES[k].q,d='Ce plan repose sur '+h.t+'. '+(h.L.length?'Ce soir : '+h.L.map(x=>x.p.nom.split(' ')[0]+' '+x.v).join(', ')+'. ':'Ce soir, vous n\'en alignez aucun. ')+'Meilleurs ils sont dans cette qualité, plus le plan est puissant, et mieux il contre. '+(q==='n'?'':'Elle se travaille à l\'entraînement.');
  return'<span class="hommes h'+n+'" role="button" aria-label="Repose sur '+esc(h.t)+' : '+h.e.txt+' (toucher pour le détail)"'+aide(d)+'>Repose sur '+esc(h.t)+' : <b>'+h.e.txt+'</b><i aria-hidden="true">?</i></span>'}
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
  if(!dq.actif){if(Math.hypot(dx,dy)<SEUIL(ev))return;if(dq.tact&&Math.abs(dx)>Math.abs(dy)&&d0Main(dq.el)){dq=null;return} /* 18/12 (ergonomie) : dans la main, un geste horizontal fait défiler les disques */dq.actif=true;const src=dq.el.querySelector('.dq-r'),r=src.getBoundingClientRect();const g=src.cloneNode(true);g.classList.add('dq-fantome');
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
  const F=[['tout','Toutes',SCHEMA_IDS.length],['jouables','Jouables maintenant',cpt[0]],['album','Dans l\'album',SCHEMA_IDS.filter(k=>st.carnet.includes(k)).length],['decouvrir','À découvrir',SCHEMA_IDS.filter(k=>!st.carnet.includes(k)).length]];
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
function lierNomsGazette(){document.querySelectorAll('article.gazette').forEach(lierNomsDans)}
function lierNomsDans(art){if(!art||!S)return;const moi=moiT();
  const noms=new Map();S.teams.forEach(T=>{if(T===moi)return;T.joueurs.forEach(p=>{if(p.nom&&p.nom.length>=4)noms.set(p.nom,p.id)})});if(!noms.size)return;
  const re=new RegExp('('+[...noms.keys()].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
  const w=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode.closest('button,select,option')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const L=[];while(w.nextNode())L.push(w.currentNode);
  L.forEach(t=>{const v=t.nodeValue;re.lastIndex=0;if(!re.test(v))return;re.lastIndex=0;const f=document.createDocumentFragment();let i=0,m;
    while((m=re.exec(v))){if(m.index>i)f.appendChild(document.createTextNode(v.slice(i,m.index)));const id=noms.get(m[1]);const b=document.createElement('button');b.className='nom-danger';b.dataset.act='fiche';b.dataset.id=id; /* 21/12 (Juju : « un joueur mène à sa fiche ») : la fiche, où l'on note aussi sa dangerosité */b.textContent=m[1];const n=dangerDe(id);if(n){const c=document.createElement('span');c.className='cranes';c.innerHTML=' '+svg('crane').repeat(n);b.appendChild(c)}f.appendChild(b);i=m.index+m[1].length}
    if(i<v.length)f.appendChild(document.createTextNode(v.slice(i)));t.parentNode.replaceChild(f,t)})}
/* ================= 25/12 (Juju, maquette n° 40 « L'essentiel ») : LE PLAN EN ORBITES =================
   Au centre, le plan du coup d'envoi (grand médaillon, anneau doré, halo de sa couleur, nom, jauge de maîtrise sans chiffre, repère « N variantes »).
   Orbite intérieure (cercle vert) : les plans qu'il BAT. Orbite extérieure (cercle rouge pointillé) : en haut ceux qui le BATTENT, en bas ceux qui n'ont
   aucun lien avec lui (estompés, anneau gris). Toucher un médaillon le choisit : il passe au centre. Toucher le centre ouvre le volet de sa famille (variantes).
   Trois morceaux séparés, pour pouvoir changer le dessin ou y ajouter une couche (ex. le rayon vers le plan habituel de l'adversaire, maquette 36) :
   orbitesDonnees (qui est où, sans HTML), orbitesCadre (le dessin du cadre), orbitesPlan (cadre + volet + phrase + lien). */
const ORB={w:356,h:480,cx:178,cy:236,rIn:118,rOut:176,
  haut:{1:[-90],2:[-134,-46],3:[-138,-90,-42],4:[-139,-106,-74,-41]},              /* ceux qui le battent : arc du haut de l'orbite extérieure */
  bas:{1:[90],2:[125,55],3:[138,90,42],4:[139,106,74,41],5:[139,115,90,65,41]},   /* sans lien : arc du bas de l'orbite extérieure */
  dedans:{1:[180],2:[146,34],3:[150,90,30]},                                        /* ceux qu'il bat : orbite intérieure */
  tour:{5:[-130,-50,40,90,140]}};                                                   /* aucun lien du tout (Équilibré au centre) : tout autour */
const ORB_BASE=ROUE5.concat(['equilibre']);
/* la famille d'un plan pour le volet : son sommet de la roue, ou « centre » (Équilibré, Lecture, Chaos et les signatures neutres) */
function orbitesDonnees(cur,L){const moi=moiT(),t=teintePlan(cur),o=liensDe(t),V=o.b.concat(o.bh),B=o.c.concat(o.ch),fam=FAM_K(cur);
  const autres=ORB_BASE.filter(k=>k!==cur&&k!==(fam!=='centre'?fam:cur));
  const bat=autres.filter(k=>V.includes(k)),craint=autres.filter(k=>B.includes(k)&&!bat.includes(k)),neutre=autres.filter(k=>!bat.includes(k)&&!craint.includes(k));
  const pt=(a,r)=>[ORB.cx+r*Math.cos(a*Math.PI/180),ORB.cy+r*Math.sin(a*Math.PI/180)],N=[];
  const pose=(liste,angles,r,rel)=>liste.forEach((k,i)=>{const a=angles[Math.min(i,angles.length-1)],p=pt(a,r);N.push({k,rel,x:p[0],y:p[1],ok:L.includes(k)})});
  if(!bat.length&&!craint.length)pose(neutre,ORB.tour[neutre.length]||ORB.bas[Math.min(5,neutre.length)]||[90],ORB.rOut,'neutre');
  else{pose(craint,ORB.haut[Math.min(4,craint.length)]||[-90],ORB.rOut,'craint');pose(bat,ORB.dedans[Math.min(3,bat.length)]||[90],ORB.rIn,'bat');pose(neutre,ORB.bas[Math.min(5,neutre.length)]||[90],ORB.rOut,'neutre')}
  /* le volet de la famille : le plan de base, les signatures jouables ce soir, puis les variantes pas encore jouables (avec ce qui leur manque) */
  const carnet=((moi.strat||{}).carnet||[]);
  const verr=(VARIANTES_K.on?Object.keys(FAMILLE_V).filter(k=>SCHEMAS[k]).concat(carnet.filter(k=>SCHEMAS[k]&&!FAMILLE_V[k])):carnet.filter(k=>SCHEMAS[k])).filter(k=>TACTIQUES[k]&&!L.includes(k)&&nvxOuvert('variantes')&&FAM_K(k)===fam);
  const jou=L.filter(k=>FAM_K(k)===fam);jou.sort((a,b)=>(!!SCHEMAS[a])-(!!SCHEMAS[b]));
  const volet=jou.map(k=>({k,ok:true})).concat(verr.map(k=>{const vo=varianteOuverte(moi,k);return{k,ok:false,why:vo?(preuveSig(k,onzeDe(moi).tit).filter(x=>!x[0]).map(x=>x[1]).join(', ')||(TACTIQUES[k].cond||'')):'s\'ouvre au palier Maîtrisée '+ART_DE[FAMILLE_V[k]]}}));
  return{cur,fam,noeuds:N,bat:V,craint:B,volet,nVar:volet.filter(x=>x.k!==cur).length}}
const orbPct=(v,tot)=>Math.round(v/tot*1e4)/100+'%';
function orbNoeud(k,rel,x,y,o){o=o||{};const t=TACTIQUES[k]||SCHEMAS[k],C=couleurDisque(k),centre=rel==='centre';
  const dit=centre?'votre plan'+(o.nVar?' (toucher pour '+(o.nVar>1?'ses '+o.nVar+' variantes':'sa variante')+')':''):rel==='bat'?'vous le battez':rel==='craint'?'il vous bat':'aucun lien';
  return'<button class="orb-n k-'+rel+(o.ko?' ko':'')+'" data-act="orbite" data-v="'+k+'" style="left:'+orbPct(x,ORB.w)+';top:'+orbPct(y,ORB.h)+';--dc:'+C.c+';--df:'+C.f+'"'+(centre?' aria-pressed="true" aria-expanded="'+!!mUI.orbV+'"':'')+(o.ko?' disabled':'')+' aria-label="'+esc(t.nom)+' : '+dit+'">'
    +'<span class="orb-m">'+embDisque(k,centre?70:34)+'</span><span class="orb-l">'+esc(centre?(t.court||t.nom):nomCourt(k))+(centre?jaugeMait(maitPct(moiT(),k))+(o.nVar?'<i class="orb-var">'+pl(o.nVar,'variante')+' ›</i>':''):'')+'</span></button>'}
/* le DESSIN du cadre (rien d'autre dedans) ; une couche de plus (rayon vers l'adversaire…) s'ajouterait ici, dans le <svg>, à partir des mêmes données */
function orbitesCadre(D){
  return'<div class="orbites" data-orbites data-plan="'+D.cur+'"><svg class="orb-svg" aria-hidden="true" viewBox="0 0 '+ORB.w+' '+ORB.h+'" fill="none"><circle class="orb-c-bat" cx="'+ORB.cx+'" cy="'+ORB.cy+'" r="'+ORB.rIn+'"/><circle class="orb-c-craint" cx="'+ORB.cx+'" cy="'+ORB.cy+'" r="'+ORB.rOut+'"/></svg>'
    +D.noeuds.map(n=>orbNoeud(n.k,n.rel,n.x,n.y,{ko:!n.ok})).join('')+orbNoeud(D.cur,'centre',ORB.cx,ORB.cy,{nVar:D.nVar})+'</div>'}
/* la phrase sous le cadre, en noms de plans : « Le Mur bat le Jeu au sol et la Contre. Il craint le Pressing et le Jeu aérien. » */
function orbitesPhrase(D){const k=D.cur,nP=x=>NOM_PLAN_L[x]||nomLien(x),b=etListe(D.bat.map(nP)),c=etListe(D.craint.map(nP)),maj=x=>x.charAt(0).toUpperCase()+x.slice(1);
  if(NOM_PLAN_L[k]){const il=/^la /.test(NOM_PLAN_L[k])?'Elle':'Il',le=/^la /.test(NOM_PLAN_L[k])?'la':'le';
    return esc(maj(NOM_PLAN_L[k]))+(b?' bat <span class="fp-v">'+esc(b)+'</span>.':' ne bat aucun plan.')+' '+(c?il+' craint <span class="fp-r">'+esc(c)+'</span>.':'Aucun plan ne '+le+' bat.')}
  const nom=(TACTIQUES[k]||SCHEMAS[k]).nom,plur=/^Les /.test(nom); /* une variante : une seule phrase, sans pronom (Le Verrou, La Curée, Les Ombres) */
  return esc(nom)+' '+(b?(plur?'battent':'bat')+' <span class="fp-v">'+esc(b)+'</span>':(plur?'ne battent':'ne bat')+' aucun plan')+(c?' et '+(plur?'craignent':'craint')+' <span class="fp-r">'+esc(c)+'</span>.':'.')}
function orbitesVolet(D){if(!mUI.orbV)return'';const nomF=D.fam==='centre'?'La famille neutre':'La famille '+ART_DE[D.fam];
  return'<div class="orb-volet" role="group" aria-label="'+esc(nomF)+'"><p class="orb-vt">'+esc(nomF)+'</p><div class="orb-vl">'+D.volet.map(v=>{const t=TACTIQUES[v.k]||SCHEMAS[v.k],C=couleurDisque(v.k),on=v.k===D.cur;
    return'<button class="orb-v'+(on?' on':'')+(v.ok?'':' verrou')+'" data-act="'+(v.ok?'orbite':'disqueVerrou')+'" data-v="'+v.k+'"'+(v.ok?' data-volet="1" aria-pressed="'+on+'"':'')+' style="--dc:'+C.c+';--df:'+C.f+'"><span class="orb-vm">'+embDisque(v.k,26)+'</span><span class="orb-vn"><b>'+esc(t.court||t.nom)+'</b><small>'+(v.ok?(on?'votre plan':SCHEMAS[v.k]?'variante jouable ce soir':'le plan de base'):esc(v.why))+'</small></span></button>'}).join('')+'</div></div>'}
/* 25/12 (Juju) : la barre des chances SOUS le plan, pour comparer les plans sans changer d'écran */
let orbDernier=null;
function orbChances(){try{const p=pronosticDoux(),ici=S.saison+':'+S.jour,r=p||(pronoJob&&(orbDernier&&orbDernier.ici===ici?orbDernier.r:{v:.34,n:.32,d:.34,vide:1}));if(!r)return'';if(p)orbDernier={ici,r:p};return orbBarre(r,!p)}catch(e){return''}}
/* le calcul est fini : la barre glisse vers son nouveau résultat, sans redessiner l'écran */
function orbChancesMaj(){if(typeof document==='undefined')return;if(document.querySelector('.vos-chances')||prono){rendre();return}const L=document.querySelectorAll('.orb-ch');if(!L.length)return;const h=orbChances();if(!h)return;const m=document.createElement('div');m.innerHTML=h;const n=m.firstElementChild,N=n.querySelectorAll('i');
  L.forEach(e=>{e.className=n.className;e.setAttribute('aria-label',n.getAttribute('aria-label'));e.querySelectorAll('i').forEach((i,k)=>{i.style.width=N[k].style.width;i.textContent=N[k].textContent})})}
function orbBarre(r,calc){if(r.vide)return'<div class="orb-ch calc" role="img" aria-label="Vos chances : calcul en cours"><span class="t">Vos chances</span><div class="barre-ch"><i class="v" style="width:34%"></i><i class="n" style="width:32%">…</i><i class="d" style="width:34%"></i></div></div>';const v=Math.round(r.v*100),d=Math.round(r.d*100),n=100-v-d;
  return'<div class="orb-ch'+(calc?' calc':'')+'" role="img" aria-label="Vos chances avec ce plan : victoire '+v+' %, nul '+n+' %, défaite '+d+' %"><span class="t">Vos chances</span><div class="barre-ch"><i class="v" style="width:'+v+'%">'+(v>=34?'Victoire '+v+' %':v>=12?v+' %':'')+'</i><i class="n" style="width:'+n+'%">'+(n>=22?'Nul '+n+' %':n>=12?n+' %':'')+'</i><i class="d" style="width:'+d+'%">'+(d>=30?'Défaite '+d+' %':d>=12?d+' %':'')+'</i></div></div>'}
function orbitesPlan(moi,c,L,cur,r){const D=orbitesDonnees(cur,L);
  return(typeof speCarteHTML==='function'?speCarteHTML(moi):'')+'<div class="plan-orb">'+orbChances()+orbitesCadre(D)+orbitesVolet(D)+'<p class="orb-phrase" aria-live="polite">'+orbitesPhrase(D)+'</p>'
    +(!S.guide&&!(typeof debutant==='function'&&debutant())&&hommesHTML(cur)?'<p class="orb-hommes">'+hommesHTML(cur)+'</p>':'')
    +'<p class="orb-pied">'+(typeof collectifHTML==='function'&&collectifHTML(cur)?collectifHTML(cur)+' · ':'')+'<button class="lien petit" data-act="guide" data-v="plans">tout sur les plans ›</button></p>'+blocPresse()+'</div>'}
/* après l'affichage : les médaillons glissent de leur ancienne place à la nouvelle (seulement si « Animations » est activé) */
let ORB_PREV=null,ORB_ANIM=null;const ORB_MS=380;
function orbitesApres(){const c=document.querySelector('.orbites[data-orbites]');if(!c){ORB_PREV=null;ORB_ANIM=null;return}const now={};
  c.querySelectorAll('.orb-n[data-v]').forEach(e=>{now[e.dataset.v]={l:e.style.left,t:e.style.top,c:e.classList.contains('k-centre')}});
  const prev=ORB_PREV,plan=c.dataset.plan,t=typeof performance!=='undefined'?performance.now():Date.now();ORB_PREV={plan,now};
  if(prev&&prev.plan!==plan&&!fxCalme())ORB_ANIM={plan,de:prev.now,t0:t}; /* un nouveau plan : on part des anciennes places */
  const A=ORB_ANIM;if(!A||A.plan!==plan||t-A.t0>=ORB_MS||fxCalme()){if(A&&(A.plan!==plan||t-A.t0>=ORB_MS))ORB_ANIM=null;return}
  const cs=getComputedStyle(c),g=cs.getPropertyValue('--orb-g').trim(),p=cs.getPropertyValue('--orb-p').trim();
  /* un second rendu peut tomber pendant le glissement (sauvegarde, ordres de ligue) : on le reprend là où il en était (délai négatif) */
  c.querySelectorAll('.orb-n[data-v]').forEach(e=>{const a=A.de[e.dataset.v],b=now[e.dataset.v];if(!a||!e.animate||(a.l===b.l&&a.t===b.t))return;
    try{e.animate([{left:a.l,top:a.t,width:a.c?g:p},{left:b.l,top:b.t,width:b.c?g:p}],{duration:ORB_MS,delay:-(t-A.t0),easing:'cubic-bezier(.2,.8,.2,1)'})}catch(x){}})}
