'use strict';
const POURQUOI_STAFF={prep:'Vos joueurs récupèrent plus vite, progressent plus et guérissent plus tôt.',chin:'Le marché vous propose plus de joueurs, avec des notes plus précises, et il vous déniche des pépites : des jeunes au très gros potentiel, vendus au prix de ce qu\'ils valent aujourd\'hui.',strat:'Il étudie votre prochain adversaire et vous fait un rapport. Chaque niveau garde ce que disait le précédent, et ajoute quelque chose.'};
function effetSimple(r,n){const f=['un peu','correctement','bien','très bien','remarquablement'][n];
  if(r==='prep')return'Soins et progrès : '+f+' · relève '+Math.round(K.bord[n+1]*100)+' % des blessés'+(n>=2?' · peut sauver un mourant':'');
  if(r==='chin')return K.marche[n+1]+' joueurs au marché, notes à ±'+K.bruit[n+1]+(K.remise[n+1]?', '+K.remise[n+1]+' % de remise':'')+', une pépite '+['une journée sur 20','une journée sur 8','une journée sur 5','une journée sur 3','deux journées sur 5'][n];
  /* 27/12 (Juju) : ce qu'on gagne en montant */
  return'Vous dit '+STRAT_DIT.slice(0,n+1).map((t,k)=>k===n&&n?'<b>'+t+'</b>':t).join(' ; ')+'. '+(n?'Sûr de lui jusqu\'à '+Math.round(K.fiab[n+1]*100)+' %. ':'')+'+'+K.plan[n+1]+' % sur le terrain si sa consigne tombe juste.'}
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
  h+='<section class="bloc"><h2>Apparence <small>au choix</small></h2><div class="panneau">'+noteThemeImpose()+'<div class="themes">'+THEMES.map(([k,n,d])=>(k==='fete-noel'?'<span class="themes-sep">Les fêtes · purement visuel</span>':'')+'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeChoisi()===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div></div></section>';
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
/* 27/12 : les clubs invités de la coupe ne sont pas dans S.teams (on peut les affronter un jour de coupe) */
const inviteCoupe=f=>((S.coupe||{}).invites||[]).find(f)||null;
function trouver(id){for(const T of S.teams){const p=T.joueurs.find(p=>p.id===id);if(p)return{p,T}}{const T=inviteCoupe(q=>q.joueurs.some(p=>p.id===id));if(T)return{p:T.joueurs.find(p=>p.id===id),T}}const p=S.marche.find(p=>p.id===id);if(p)return{p,T:null};const c=S.teams[0]&&!S.multi?(G(S,S.teams[0]).chine||{}).trouves:null;const q=c&&c.find(x=>x.id===id);return q?{p:q,T:null}:null}
/* LABO (15/12) : « Son atout » : spécialité, trait et capacité de stage réunis en un seul encart */
function atoutHTML(p,vu,mien){const L=[];const sp=SPECIALITES[p.race];
  if(sp&&!vu)L.push('<b style="color:inherit">'+esc(sp.nom)+'</b> <span class="atout-niv" style="color:inherit;opacity:.7">(spécialité '+NIV_SPE(p.sp||0).toLowerCase()+', '+(p.sp||0)+(mien?' / max '+(p.cap.sp||0):'')+')</span> : '+effetSpe(p));
  else if(sp)L.push('<b style="color:inherit">'+esc(sp.nom)+'</b> <span class="atout-niv" style="color:inherit;opacity:.7">(spécialité)</span> : '+sp.desc);
  if(p.trait&&p.trait!=='aucun'&&TRAITS[p.trait])L.push('<b style="color:inherit">'+esc(TRAITS[p.trait].nom)+'</b> : '+TRAITS[p.trait].desc);
  if(p.don&&DONS[p.don])L.push('<b style="color:inherit">'+esc(DONS[p.don].nom)+'</b>'+(p.atoutNe?'':' <span class="atout-niv" style="color:inherit;opacity:.7">(ramené de stage)</span>')+' : '+DONS[p.don].desc);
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
    +(p.pvStage&&!p.leg&&POUVOIRS[p.pv]?'<p class="note revele">Super capacité'+(p.atoutNe?'':' ramenée de stage')+' : <b>'+POUVOIRS[p.pv].nom+'</b>, '+POUVOIRS[p.pv].desc.charAt(0).toLowerCase()+POUVOIRS[p.pv].desc.slice(1)+'</p>':'');
  return'<div class="dos">'+pouv+'<div class="notes4">'+note4('FORCE','f')+note4('VITESSE','v')+note4('ADRESSE','t')+'<div>FORME<b>'+Math.round(p.forme)+'</b></div></div>'+atoutHTML(p,vu,mien)+ligne
    +(mien?(()=>{const d=progresSaison(S,p);return d&&d.L.length?'<p class="fe-l">Cette saison : '+d.L.map(([k,l,x])=>signe(x)+' '+l).join(', ')+' <small>(note au poste '+d.n0+' → '+(d.n0+d.n)+')</small></p>':''})():'')
    +(!T?'<div class="savoir"><small>Comparé à votre effectif</small>'+chezVous(p,vu)+'</div>':'')
    +'<details class="regles fe-plus"><summary style="color:inherit">Plus sur ce joueur</summary>'+plus+'</details></div>'}
/* 25/12 (Juju : « il n'y a plus les têtes de mort à mettre sur les joueurs dangereux ») : depuis le 21/12 un nom de la gazette ouvre la fiche, et le bouton
   pour noter la dangerosité était tout en bas de la fiche, sous tout le reste. Les trois têtes de mort sont désormais EN HAUT de la fiche d'un adversaire,
   à toucher directement (retoucher la note en place l'enlève) ; la fiche reste ouverte. */
function dangerFicheHTML(p){const n=dangerDe(p.id);
  return'<div class="danger-fiche"><span class="t">'+(n?'Dangerosité notée':(p.sexe==='f'?'Dangereuse ?':'Dangereux ?'))+'</span><div class="df-b">'+[1,2,3].map(k=>'<button data-act="dangerFicheNiv" data-id="'+p.id+'" data-v="'+(n===k?0:k)+'" aria-pressed="'+(n===k)+'" aria-label="'+(n===k?'Retirer la note':k+' sur 3')+'">'+cranesSvg(k)+'</button>').join('')+'</div></div>'}
/* 30/12 (Juju : « comparer deux joueurs côte à côte ») : dans la fiche même, avec un de mes joueurs au choix */
let cmpOuv=null,cmpAvec=null;
function blocComparer(p,vu,b,moi){const L=moi.joueurs.filter(q=>q.id!==p.id&&!q.mort&&!q.temp).sort((a,c)=>(c.poste===p.poste)-(a.poste===p.poste)||notePoste(c)-notePoste(a));if(!L.length)return'';
  if(cmpOuv!==p.id)return'<div class="actions cmp-b"><button class="discret or" data-act="cmp">Comparer avec un de mes joueurs</button></div>';
  const q=L.find(x=>x.id===cmpAvec)||L[0],F=!!(vu&&b),a=k=>vu?vu[k]:p[k];
  const R=[['Au poste',notePoste(p,vu),notePoste(q),1],['Force',a('f'),q.f,1],['Vitesse',a('v'),q.v,1],['Adresse',a('t'),q.t,1],['Spécialité',p.sp||0,q.sp||0,1],['Forme',Math.round(p.forme),Math.round(q.forme),1],['Âge',p.age,q.age,-1],['Salaire',p.sal||salaire(p),q.sal,-1]];
  const poste=x=>esc(x.poste)+(x.trait&&typeof TRAITS!=='undefined'&&TRAITS[x.trait]?'<br>'+esc(TRAITS[x.trait].nom):'');
  return'<div class="cmpj"><label>Comparer avec <select data-act="cmpQui" aria-label="Avec quel joueur">'+L.map(x=>'<option value="'+x.id+'"'+(x===q?' selected':'')+'>'+esc(x.nom)+' ('+esc(x.poste.toLowerCase())+', '+notePoste(x)+')</option>').join('')+'</select></label>'
    +'<table><thead><tr><th></th>'+[p,q].map(x=>'<th><img src="'+img(x.race,x.tete)+'" alt=""><b>'+esc(x.nom.split(' ')[0])+'</b><small>'+poste(x)+'</small></th>').join('')+'</tr></thead><tbody>'
    +R.map(([l,x,y,s],i)=>'<tr><td>'+l+'</td><td'+((x-y)*s>0?' class="mieux"':'')+'>'+(F&&i<4?'~':'')+x+(l==='Salaire'?' po':'')+'</td><td'+((y-x)*s>0?' class="mieux"':'')+'>'+y+(l==='Salaire'?' po':'')+'</td></tr>').join('')+'</tbody></table>'
    +(F?'<p class="note">~ : estimation de votre chineur.</p>':'')+'<button class="discret" data-act="cmp">Fermer la comparaison</button></div>'}
function vueFiche(){
  const moi=moiT();const o=trouver(fiche);if(!o){fiche=null;return''}
  const p=o.p,T=o.T,mien=T&&T.id===0;const c=T?T.couleur:'#7a6650';const t=tamponDe(p);
  const vu=!T?p.vu:null;const b=!T?kk(moi,'chin','bruit'):0;
  const note4=(lab,k)=>'<div class="r'+rangStat(p,k)+'">'+lab+(RANG_MARQ[rangStat(p,k)]?' '+RANG_MARQ[rangStat(p,k)]:'')+'<b>'+(vu&&b?'~'+vu[k]:p[k])+'</b>'+(mien?(p.mystere?'<small>max ?</small>':p[k]>=p.cap[k]?'<small>max atteint</small>':'<small>max '+p.cap[k]+'</small>'):'')+'</div>';
  let h='<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Carte du joueur"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button>'
    +'<div class="c80'+(p.divin?' legendaire mythique divin':p.mythe?' legendaire mythique':p.leg?' legendaire':'')+'" style="--c:'+(p.divin?'#1f6b3a':p.mythe?'#8a1730':p.leg?'#c99a2e':c)+'"><div class="haut"><span class="marque">'+(p.divin?'✦ DIVIN ✦':p.mythe?'✦ MYTHIQUE ✦':p.leg?'✦ LÉGENDE ✦':'WOOD BOWL')+'</span><span class="peuple">'+nomPeuple(p)+' · Saison '+S.saison+'</span></div>'
    +'<div class="photo '+cad(p,vu)+(t?' gris':'')+'"><img alt="Portrait de '+esc(p.nom)+'" src="'+img(p.race,p.tete)+'"><div class="rond">'+p.poste+'</div>'+(t?'<span class="tampon">'+t+'</span>':'')+'</div>'
    +'<div class="bandeau-nom"><b>'+esc(p.nom)+'</b>'+(p.surnom&&p.surnom.t?'<small class="surnom" title="Surnom gagné en saison '+p.surnom.s+'">« '+esc(p.surnom.t)+' »</small>':'')+'</div><div class="club"><span>'+(T?esc(T.court):'Agent libre')+'</span><span>N° '+p.id+'</span></div></div>'
    +(T&&!mien?dangerFicheHTML(p):'')+blocComparer(p,vu,b,moi)+(ficheDosEssai(p,T,mien,vu,b,note4)); /* 30/12 : juste sous la carte (Juju ne le trouvait pas en bas) */
  /* LABO : le chemin vers la légende maison */
  
  
  
  
  
  if(mien){
    h+=tjBloc(p,true);
    h+=('<details class="regles fe-renom"><summary>Renommer</summary>')+'<label for="renom" style="display:block;margin-top:14px;font-weight:700;font-size:14px">Renommer le joueur</label><input type="text" id="renom" maxlength="28" value="'+esc(p.nom)+'">'
      +'<div class="actions"><button class="discret" data-act="renommer">Enregistrer le nom</button>'
      +'</div>'+('</details>')+blocStage(p,moi)+blocCapitaine(p,moi)+blocConnait(p,moi)+blocReconv(p,moi)+blocVente(p,moi)+'<div class="actions">'+(!p.enVente&&venteOuv!==p.id&&blocVente(p,moi)?'<button class="discret or" data-act="venteVoir">Vendre ce joueur</button>':'')+(!p.pret&&!p.temp&&!p.krom?'<button class="discret" data-act="reserveJ" data-id="'+p.id+'">'+(p.reserve&&!p.titulaire?'Remonter au banc':'Mettre en réserve')+'</button>':'')
      +(p.blesse>0?(dejaSoigne(S,p)?'<span class="note">Le guérisseur est déjà passé : il reviendra après le prochain match.</span>':'<button class="discret" data-act="soigner" '+(moi.or<COUT_SOIN?'disabled':'')+'>Guérisseur ('+COUT_SOIN+' po, 1 match de moins)</button>'):'')
      +(p.pret?'<span class="note">Prêté pour un match : il repartira tout seul.</span></div>':'<button class="discret" data-act="renvoyer" '+(moi.joueurs.length<=MIN_EFFECTIF?'disabled':'')+'>Renvoyer (+'+indemnite(p)+' po)</button></div>');
  }
  if(essai()&&(p.jalons||[]).length)h+='<details class="regles"><summary>Ses grands moments <small>('+p.jalons.length+')</small></summary><ul>'+p.jalons.slice().reverse().map(x=>'<li><b>Saison '+x.s+', journée '+x.j+'</b><span>'+esc(x.t)+'</span></li>').join('')+'</ul></details>'; /* LABO (13/12) : le joueur qui se souvient */
  if(!mien)h+=blocPrime(p)+(T&&!S.multi&&!S.enLigue&&S.teams.includes(T)&&!estH(T)?blocRival(p,T):'');
  if(!mien&&!T)h+='<div class="actions"><button class="discret" data-act="danger" data-id="'+p.id+'">'+(dangerDe(p.id)?'Dangerosité notée : '+cranesSvg(dangerDe(p.id))+' · changer':cranesSvg(1)+' Noter comme dangereux')+'</button></div>';
  return h+'<div class="actions"><button class="discret" data-act="fermer">Fermer</button></div></div></div>';
}
function vueClubAdv(){
  const T=S.teams[clubVu]||inviteCoupe(q=>q.id===clubVu);if(!T){clubVu=null;return''}const inv=!S.teams.includes(T);
  const rang=rangDe(S,T.id);const{tit}=onzeDe(T);const et=etatsDe(T,tit);const setTit=new Set(tit);
  let h='<div class="voile" data-act="voile"><div class="fiche" role="dialog" aria-label="Fiche du club"><button class="fermer-x" data-act="fermer-x" aria-label="Fermer">×</button><h2>'+blason(T,30)+' '+esc(T.nom)+(T.cador&&!S.multi&&!S.enLigue?' <small>· cador</small>':'')+'</h2>'
    +'<p class="note" style="margin:4px 0 0">'+(inv?'Club invité de la coupe : il ne joue pas le championnat.':rang+(rang===1?'er':'e')+' · '+pl(T.g,'victoire')+', '+pl(T.n,'nul')+', '+pl(T.p,'défaite')+' · '+pl(T.bp,'but marqué','buts marqués')+', '+T.bc+' '+(T.bc>1?'encaissés':'encaissé'))+(T.rep?'<br>'+T.rep:'')+'</p>'
    +(T.prestige&&T.prestige.stade?'<p class="note" style="margin:6px 0 0">Il reçoit au stade <b>'+esc(T.prestige.stade)+'</b>.</p>':'')+blocReputation(T)+statuesHTML(T)+'<div class="etats" style="margin-top:10px">'+(et.length?et.map(e=>'<span class="etat'+(e.mal?' mal':'')+'"'+aide(e.nom+' : '+e.effet+'.')+'>'+e.nom+'</span>').join(''):'<span class="note" style="margin:0">Aucun état d\'équipe actif.</span>')+'</div>'+(reliquesDe(S,T.id).length?'<p class="note" style="margin:8px 0 0">Reliques de Krom : '+reliquesDe(S,T.id).map(r=>r.ico+' '+esc(r.court)).join(', ')+'. Battez-les pour en prendre une.</p>':'')+(typeof rivalitesFiche==='function'?rivalitesFiche(T,moiT().id):'')+'<div style="margin-top:10px">';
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
function etatPartie(r){return r.phase==='inter'?'Saison '+r.saison+' · intersaison':r.fini?'Saison '+r.saison+' terminée':'Saison '+r.saison+(r.coupe?' · jour de coupe':' · journée '+(r.jour+1)+' sur '+r.nbJours)}
/* LABO : l'écran titre vivant (illustration du jour, éventail de vos vedettes, la une de votre partie, accroche tournante, torches) */
const ACCROCHES=["Le sport médiéval où les arbitres s'achètent<br>et où les joueurs finissent à l'infirmerie.","Le seul sport où l'arbitre a un tarif.","Ici, on compte les buts. Et les dents.","Un ballon, deux en-buts, et beaucoup de civières.","Où les orques chargent, les elfes dansent<br>et les gobelins trichent.","Le règlement tient sur une page. La liste des blessés, sur trois.","Les nains ne courent pas. Ils arrivent quand même.","Prenez une gourde, un casque, et votre testament.","La seule ligue où le public parie sur les civières.","Le Gourdin d'Or ne s'offre pas. Il s'arrache.","Ici, un plan de jeu vaut mieux qu'un bras en plus.","Un elfe noir ne rate jamais un rendez-vous.","Gagner, c'est bien. Gagner avec style, c'est une signature.","Même les mastodontes ont peur du mercato.","L'Écho du Gourdin : toutes les nouvelles, surtout les mauvaises.","Six joueurs, un ballon, et aucune pitié.","Les légendes ne meurent jamais. Sauf sur le terrain.","Bienvenue au seul sport où l'infirmier est une vedette.","Ici, on paie l'arbitre en pièces d'or, et le reste en os.","Fondez un club. Écrivez sa légende. Évitez les bombes."];
const TITRE_FOND=(L=>L[Math.floor(Math.random()*L.length)])(['ballet','curee','verrou','septieme','ombres','nuee','belier','commando','academie','lecture','vieillegarde','pacte','troupeau','chaos','orchestre','cousins','pelote','feinte','capitaine','banc','catapulte','bouclier']),TITRE_ACC=ACCROCHES[Math.floor(Math.random()*ACCROCHES.length)];
function vueTitre(){
  const L=(lireIndex()||[]).slice().sort((a,b)=>b.maj-a.maj);let der=null;try{der=localStorage.getItem(DERN)}catch(e){}
  const r=L.find(x=>x.id===der)||L[0];
  const C=r&&r.cartes&&r.cartes.length===3?r.cartes:null;
  const cartes=C?C.map((x,i)=>'<div class="carte-titre c'+i+' '+(x[2]||'')+'"><img alt="" src="'+img(x[0],x[1])+'"><span>'+esc(x[3])+'<small>'+esc((x[4]||'').toLowerCase())+'</small></span></div>').join('')
    :'';
  return'<section class="titre-ecran"><div class="titre-fond" style="background-image:url(img/sig/'+TITRE_FOND+'.jpg)"></div><div class="torche g"></div><div class="torche d"></div><div class="eventail'+(C?' vrai':'')+'" aria-hidden="true">'+cartes+'</div>'+logo('grand')
    +'<p class="accroche">'+TITRE_ACC+'</p>'
    +'<div class="menu">'
    /* 26/12 (Juju) : « Reprendre la partie » est un bouton comme les autres (la gazette de l'écran titre ne collait pas au reste) */
    +(r?'<button class="menu-btn" data-act="ouvrir" data-v="'+r.id+'"><b>Reprendre la partie</b><small>'+esc(r.nom)+' · '+etatPartie(r)+'</small></button>':'<button class="gros" data-act="ecran" data-v="nouvelle">Fonder mon premier club</button>')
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
    +'<span class="t">Apparence</span>'+noteThemeImpose()+'<div class="themes">'+THEMES.map(([k,n,d])=>(k==='fete-noel'?'<span class="themes-sep">Les fêtes · purement visuel</span>':'')+'<button data-act="theme" data-v="'+k+'" aria-pressed="'+(themeChoisi()===k)+'">'+n+'<small>'+d+'</small></button>').join('')+'</div>'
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
function themeChoisi(){let k='stade';try{k=localStorage.getItem('woodbowl-theme')||'stade'}catch(e){}return THEMES.some(t=>t[0]===k)?k:'stade'} /* un ancien thème masqué retombe sur Stade de nuit */
/* 24/12 (Juju) : dans une ligue, le commissaire peut imposer une apparence (themeLigue, ligue-ui.js) ; elle passe devant le choix personnel, sans l'effacer */
function themeImpose(){try{return typeof themeLigue==='function'?themeLigue()||'':''}catch(e){return''}}
function themeActuel(){return themeImpose()||themeChoisi()}
function poserTheme(){const k=themeActuel(),c=document.documentElement.classList,v=k==='stade'?null:'theme-'+k,la=[...c].filter(x=>x.startsWith('theme-'));if(la.length===(v?1:0)&&(!v||la[0]===v))return;la.forEach(x=>c.remove(x));if(v)c.add(v);if(typeof policesTheme==='function')policesTheme()}
function noteThemeImpose(){const k=themeImpose();if(!k)return'';const t=THEMES.find(x=>x[0]===k);return'<p class="note theme-impose">Le commissaire impose l\'apparence « '+esc(t?t[1]:k)+' » à toute la ligue pour l\'instant. Votre choix ci-dessous est gardé : il reviendra tout seul.</p>'}
function appliquerTheme(k){try{localStorage.setItem('woodbowl-theme',k)}catch(e){}poserTheme()}
if(typeof document!=='undefined')document.documentElement.classList.add('ui2'); /* crochet des styles de l'interface du 15/12 (tailles de boutons, onglet Match) */
try{const k0=localStorage.getItem('woodbowl-theme');if(k0&&k0!=='stade'&&themeChoisi()!==k0)appliquerTheme('stade')}catch(e){} /* LABO : un ancien thème masqué revient à Stade de nuit */
