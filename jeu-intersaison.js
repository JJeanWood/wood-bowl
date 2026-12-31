'use strict';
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
    +'<li><b>La base</b><span>Six titulaires : 3 cogneurs, 2 coureurs, 1 passeur. Ou, si vous en avez un, 1 pilier, 2 cogneurs, 2 coureurs, 1 passeur : le pilier est l\'ancre de l\'équipe (+5 % en défense). Sans cogneur, coureur ou passeur, vous prenez un malus de 8 à 10 %.</span></li><li><b>Le pilier</b><span>Pas obligatoire, mais précieux. '+POSTES.Pilier.role.replace(/'/g,'’')+' Il prend en général la place d\'un cogneur.</span></li>'
    +'<li><b>Le pari du sang pur</b><span>6 titulaires du même peuple : +8 % partout. Simple et fort, mais vous héritez de toutes les faiblesses du peuple (des elfes purs se cassent vite, des nains purs n\'avancent pas).</span></li>'
    +'<li><b>Le jeu des alliances</b><span>Mélangez des alliés pour cumuler les petits bonus : un humain avec un nain et un elfe active la Vieille alliance et le Pacte de l\'Ouest. Un orque, un gobelin et un elfe noir activent la Horde et les Coups tordus.'+(typeof PEUPLES_EN_PAUSE!=='undefined'&&PEUPLES_EN_PAUSE.includes('halfelin')?'':' Un nain titulaire et un halfelin, même sur le banc, font le Banquet.')+'</span></li>'
    +'<li><b>Bric et broc</b><span>'+bonusTxt('bric')+'</span></li>'
      +'<li><b>La Grande Tablée</b><span>'+bonusTxt('sixpeuples')+'</span></li>'
    +'<li><b>Les rivalités</b><span>Elfe et elfe noir, nain et orque, nain et gobelin se gênent sur le terrain. Évitez-les, ou alignez un humain médiateur.</span></li>'
    +'<li><b>Les formations</b><span>4 cogneurs (Mur de brutes) pour un plan Mur défensif ; 3 coureurs (Jambes de feu) pour le Jeu au sol ; 2 passeurs (Jeu léché) pour le Jeu aérien.</span></li>'+LI_STYLES+'</ul></details>'
    +'<details class="regles"><summary>Le rôle de chaque poste</summary><ul>'+POSTE_IDS.map(po=>'<li><b>'+po+'</b><span>'+POSTES[po].role+'</span></li>').join('')+'</ul></details>';
}
/* 18/12 (MAJ inter saison 1-2, étape 4) : la draft des espoirs, à l'intersaison. On touche un espoir pour l'ajouter à sa liste de vœux (dans l'ordre), on retouche pour le retirer. */
function blocEspoirs(){const D=S.draftE;if(!D||D.fini||!D.vivier)return'';const moi=moiT();const rang=D.ordre.indexOf(moi.id);if(rang<0)return'';
  const L=D.listes&&D.listes[moi.id],passe=L==='passe',V=Array.isArray(L)?L:[];const nom=id=>{const T=S.teams.find(X=>X.id===id);return T?T.court:'?'};
  let h='<h3 style="margin:14px 0 6px">La draft des espoirs <small>'+(D.tours>1?'2 tours':'1 tour')+'</small></h3><div class="panneau espoirs">'
    +'<p class="note" style="margin-top:0">Touchez des espoirs dans l\'ordre de vos vœux (5 au plus) : à la reprise, vous recevrez le premier encore libre. '+qm('Des jeunes de 17 à 20 ans, encore verts mais pleins de potentiel. Le dernier du classement choisit en premier. Sans liste, votre intendant choisira pour vous (le meilleur potentiel au poste qui vous manque). Salaire d\'espoir : la moitié d\'un salaire normal.')+'</p>' /* 25/12 : une ligne, le reste derrière « ? » */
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
/* 25/12 (simplification, Juju) : les arrivées de joueurs en TROIS PORTES (Recruter) : Le mercato, Le chineur, Les espoirs. La porte « Les espoirs » ne refait pas
   la draft (elle reste UNE fois, dans l'étape de l'intersaison) : elle dit où on en est et y mène ; hors intersaison, elle dit quand la draft a lieu. */
let interOuv=null,interRang=0;
/* 28/12 (audit, Juju) : L'INTERSAISON, UNE ÉTAPE PAR ÉCRAN. Les mêmes étapes qu'avant, une à la fois : ‹ Étape d'avant / Étape suivante ›, puis « Prêt pour la saison ». interOuv = la clé de l'étape montrée. */
function espoirsEtat(){const D=S&&S.draftE,moi=moiT();if(!D||D.fini||!D.vivier||!moi)return null;const r=D.ordre.indexOf(moi.id);if(r<0)return null;const L=D.listes&&D.listes[moi.id];return{rang:r+1,passe:L==='passe',n:Array.isArray(L)?L.length:0}}
function porteEspoirs(){const e=espoirsEtat();
  return'<div class="panneau porte-esp"><b>Les espoirs</b>'+(e?'<p style="margin:4px 0 10px">La draft des espoirs est ouverte : vous choisissez en '+(e.rang===1?'premier':e.rang+'e position')+'. '+(e.passe?'Vous passez votre tour.':e.n?'Votre liste : '+pl(e.n,'vœu')+'.':'Pas encore de vœux.')+'</p><div class="ligne-boutons"><button class="discret or" data-act="espAller">'+(e.n||e.passe?'Revoir ma liste de vœux':'Faire ma liste de vœux')+' ›</button></div>'
    :'<p class="note" style="margin:4px 0 0">La draft des espoirs a lieu à chaque intersaison : des jeunes de 17 à 20 ans, à gros potentiel. Le dernier du classement choisit en premier.</p>')+'</div>'}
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
  /* 29/12 (Juju) : l'équipe vieillit avec vous : les joueurs dont le portrait a pris de l'âge, avant et après */
  {const V=(I.carriere&&I.carriere.visages||[]).filter(v=>moi.joueurs.some(p=>p.id===v.id));
    if(V.length)ET.push({k:'ages',t:'L\'équipe vieillit avec vous',res:pl(V.length,'nouveau portrait','nouveaux portraits'),corps:'<div class="vv">'+V.map(v=>'<button class="vv-j" data-act="fiche" data-id="'+v.id+'"><span class="vv-d"><img alt="Avant" src="'+img(v.race,v.avant)+'"><i aria-hidden="true">›</i><img class="ap" alt="Maintenant" src="'+img(v.race,v.apres)+'"></span><b>'+esc(v.nom)+', '+v.age+' ans</b><small>'+(v.st==='v'?(v.f?'La voilà parmi les anciennes':'Le voilà parmi les anciens')+' du vestiaire.':(v.f?'Ce n\'est plus la gamine qu\'on taquinait à l\'entraînement.':'Ce n\'est plus le gamin qu\'on taquinait à l\'entraînement.'))+(v.saisons>1?' Déjà '+v.saisons+' saisons au club.':'')+'</small></button>').join('')+'</div>'})}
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
  ET.forEach(e=>{if(e.k==='bilan')e.corps=blocAlmanach().replace(/<\/?section[^>]*>/g,'')+e.corps});
  const manque=moi.joueurs.length<MIN_EFFECTIF,reste=ET.filter(e=>e.todo).length;
  ET.push({k:'pret',t:'Prêt pour la saison '+(S.saison+1)+' ?',res:reste?pl(reste,'chose','choses')+' à décider':'tout est réglé',corps:'<ul class="ie-recap">'+ET.map(e=>'<li class="'+(e.todo?'todo':'ok')+'"><button data-act="interPas" data-v="'+e.k+'"><b>'+e.t+'</b><small>'+e.res+'</small></button></li>').join('')+'</ul>'
    +(manque?'<p class="note alerte">Il vous faut au moins 6 joueurs : recrutez au marché.</p>':'')+'<button class="gros" data-act="lancer"'+(manque?' disabled':'')+'>Lancer la saison '+(S.saison+1)+'</button>'});
  let n=ET.findIndex(e=>e.k===interOuv);if(n<0)n=interOuv?Math.min(interRang,ET.length-1):0;interRang=n;interOuv=ET[n].k;const e=ET[n];
  let h='<section class="bloc inter-b"><p class="ie-fil"><span>Intersaison, étape '+(n+1)+' sur '+ET.length+'</span>'+ET.map((x,i)=>'<button class="'+(i===n?'ici':'')+(x.todo?' todo':'')+'" data-act="interPas" data-v="'+x.k+'" aria-label="Étape '+(i+1)+' : '+esc(x.t)+(x.todo?', à décider':'')+'"><i></i></button>').join('')+'</p>'
    +'<div class="inter-etapes"><details class="panneau inter-et seul'+(e.todo?' a-faire':'')+'" data-et="'+e.k+'" open><summary><span class="ie-t"><b>'+e.t+'</b><small>'+e.res+'</small></span></summary><div class="ie-c">'+e.corps+'</div></details></div>'
    +'<div class="ie-nav"><button class="discret ie-eq" data-act="tiroir">Mon équipe</button><button class="discret" data-act="interPas" data-v="'+(n?ET[n-1].k:'')+'"'+(n?'':' disabled')+'>‹ Étape d\'avant</button>'+(n<ET.length-1?'<button class="discret or" data-act="interPas" data-v="'+ET[n+1].k+'">'+(e.todo?'Plus tard':'Étape suivante')+' ›</button>':'')+'</div>';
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
        +'<details class="regles"><summary>Qui bat qui ?</summary><p class="note" style="margin:6px 0 0">Chaque plan en bat deux et en craint deux ; celui qui contre prend nettement l\'avantage, d\'autant plus qu\'il maîtrise son plan ; mais un plan bien maîtrisé encaisse mieux les contres. Le cercle : Jeu au sol → bat la Contre-attaque → qui bat le Pressing → qui bat le Jeu aérien → qui bat le Mur défensif → qui bat le Jeu au sol. L\'étoile : Jeu au sol → bat le Pressing → qui bat le Mur défensif → qui bat la Contre-attaque → qui bat le Jeu aérien → qui bat le Jeu au sol. « Équilibré » ne gagne ni ne perd contre ces cinq plans. Votre stratège peut deviner le plan adverse.</p></details></div>'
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
    h+='<button class="gros" data-act="jouer">'+(jcS()?'Jouer '+nomTourCoupe(jcS().tour):'Jouer la journée '+(S.jour+1))+'</button>';
  }
  return h+'</section>';
}
