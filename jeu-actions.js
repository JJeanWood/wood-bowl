'use strict';
function action(b,ev){try{if(S&&b&&b.dataset&&b.dataset.act)noterGeste(b.dataset.act,b.dataset.v,b.dataset.z);
  /* 18/12 (retouches) : un bouton du courrier qui mène ailleurs ferme le courrier ; un bouton qui règle quelque chose laisse « Fait : … » */
  const cr=S&&courrierVu&&b&&b.closest&&b.closest('.courrier')&&b.dataset&&b.dataset.act,trace=cr?crTrace(cr,b):null;
  if(cr&&CR_NAV.has(cr))fermerCourrier();
  const r=action0(b,ev);
  if(trace){const c=cleCr();crFaits=crFaits.filter(x=>x.c===c&&x.t!==trace).concat([{c,t:trace}]).slice(-4)}
  return r}catch(e){console.error(e);signalerPanne(e,'bouton '+(b&&b.dataset&&b.dataset.act||''))}}
function action0(b,ev){
  const act=b.dataset.act,v=b.dataset.v,id=Number(b.dataset.id);const moi=S&&moiT();
  /* en ligue, ce qui touche à la caisse ou à l'effectif passe par le serveur */
  if(S&&S.enLigue&&window.LigueSolo){const r=LigueSolo.action(act,v,id,b);if(r!==undefined)return r}
  if(act.startsWith('defi-')){actionDefi(act);return true}
  switch(act){
    case'medailles':medVu=v||'';if(medNouv[0]===v)medNouv.shift();break;
    case'fermer-x':if(ueFenVue())ueFen=null;else if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(carnetVu)carnetVu=false;else if(albumVu)albumVu=false;else{fiche=null;clubVu=null;offre=null;prono=false;legVue=null;tiroir=false;pretVu=false}break;
    case'voile':if(ev.target.closest('.fiche')||ev.target.closest('.tiroir')||ev.target.closest('.courrier'))return false;if(ueFenVue())ueFen=null;else if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(courrierVu&&fiche===null)fermerCourrier();else if(carnetVu)carnetVu=false;else if(albumVu)albumVu=false;else{fiche=null;clubVu=null;offre=null;prono=false;legVue=null;tiroir=false;pretVu=false}break;
    case'son':Son.basculer(v);break;
    case'clicSon':Son.choisirClic(v);break;
    case'mode-mus':Son.changerMode(v,S?AMB[vue]:'titre');break;
    case'peuple':accueil.nom=document.getElementById('club').value;accueil.race=v;break;
    case'diff':accueil.nom=document.getElementById('club').value;accueil.diff=v;accueil.opt=1;break;
    case'accGuide':accueil.nom=document.getElementById('club').value;accueil.guide=v==='1';accueil.opt=1;break;
    case'accDecouv':accueil.nom=document.getElementById('club').value;accueil.decouv=v==='1';accueil.opt=1;break;
    case'courrier':{const t=(document.getElementById('courrier-txt')||{}).value||'';if(!t.trim()){informer('Courrier des lecteurs','Écrivez d\'abord votre lettre.');break}if(S.enLigue&&window.LigueSolo&&LigueSolo.courrier)LigueSolo.courrier(t,ok=>{if(ok){S.courrierJ=S.jour;informer('Courrier des lecteurs','Votre lettre est partie. Elle paraîtra après le prochain match.')}});break}
    case'carnetTout':carnetTout=!carnetTout;break;
    case'chineOuv':chineOuv=!chineOuv;break;
    case'marcheOng':marcheOng=v;window.scrollTo(0,0);break; /* 25/12 : les trois portes de « Recruter » (solo) */
    case'espAller':fiche=null;vue='vestiaire';sous.vestiaire='inter';interOuv='esp';setTimeout(()=>{const d=document.querySelector('details[data-et="esp"]');if(d){d.open=true;d.scrollIntoView({block:'start'});window.scrollBy(0,-70)}},80);break; /* 25/12 : de la porte « Les espoirs » à la draft (étape de l'intersaison) */
    case'guideFin':if(S){delete S.guide;sauver()}break;
    case'cadeauVoir':courrierVu=false;cadeauVu={id:String(v),ouvert:false};Son.jouer('carte');break; /* 24/12 : le cadeau du commissaire */
    case'cadeauOuvrir':{const c=(S.cadeaux||[]).find(x=>x.id===String(v)&&!x.ouvert);if(c){c.ouvert=true;S.bonStage=(S.bonStage|0)+1;cadeauVu={id:c.id,ouvert:true};Son.jouer('piece');sauver()}break}
    case'cadeauFermer':{const va=v==='equipe';cadeauVu=null;if(va){vue='vestiaire';sous.vestiaire='equipe';window.scrollTo(0,0)}break}
    case'intro':if(S){const n=introCartes().length,i=S.intro==null?-1:S.intro|0;if(v==='go'){S.intro=0;guide=false;introTape.i=-1;introVu=false}else if(v==='prec')S.intro=Math.max(0,i-1);else if(v==='suiv'&&introEnCours()){introFinir();break}else if(v==='suiv'&&i<n-1)S.intro=i+1;else delete S.intro;if(S.intro==null){clearInterval(introTape.t);introTape={i:-1,n:0,t:null};introVu=false;vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0)}sauver()}break; /* 23/12 : la bienvenue du solo */
    case'apprisOk':try{const G=gestesAppris();G.add('appris:'+v);localStorage.setItem('wb-appris',JSON.stringify([...G]))}catch(e){}break;
    case'presMode':{const g=G(S,moi);g.presNon=v==='non';g.presAuto=v==='auto';if(v==='non')delete g.presProp;Son.jouer('clic');break} /* LABO 10/10 (t3) */
    case'presRefus':{const g=G(S,moi);delete g.presProp;g.presRefus=true;informer('Le président range son chéquier','« Comme vous voudrez. Mais l\'argent qui dort ne marque pas de buts : la prochaine fois, je m\'occuperai du stade. »');break}
    case'conseilsB':try{localStorage.setItem('wb-conseils',v)}catch(e){}break;
    case'voirFeuille':{vue='vestiaire';sous.vestiaire='match';rendre();window.scrollTo({top:0,behavior:'smooth'});return}vue='vestiaire';sous.vestiaire='match';feuilleOuverte=true;rendre();setTimeout(()=>{const f=document.querySelector('details.feuille');if(f){f.open=true;f.scrollIntoView({behavior:'smooth',block:'center'})}},60);return;
    case'decOk':if(S){S.decAnn=Math.max(S.decAnn||1,+v);sauver()}AIDES_COUR.palier={ici:ecranAide(),k:null};break;
    case'notionForce':if(S&&S.enLigue){const o=notL();o.dec=o.dec||{};o.dec[v]='force';o.vues=(o.vues||[]).concat(v);ecrireNotL(o);break}if(S){S.notions=S.notions||{};S.notions[v]='force';S.notionsVues=(S.notionsVues||[]).concat(v);sauver()}break;
    case'notionOk':marquerNotionVue(v);AIDES_COUR.notion={ici:ecranAide(),k:null};Son.jouer('clic');break;
    case'toutAfficher':if(S&&S.enLigue){const o=notL();o.tout=true;o.vues=Object.keys(NOTIONS);ecrireNotL(o)}else if(S){S.decouverte=false;S.decAnn=9;S.notionsVues=Object.keys(NOTIONS);sauver()}informer('Tout est affiché','Ordres, signatures, coups bas, bonus d\'équipe, caractères, notes détaillées : plus rien n\'est caché. Les règles, elles, jouaient déjà toutes.');break;
    case'chiffres':try{localStorage.setItem('wb-chiffres',v)}catch(e){}Son.jouer('bascule');break;
    case'creer':{const guide1=accueil.guide!==false,decouv=accueil.decouv!==false&&!HERITAGE;try{if(!localStorage.getItem('wb-mode'))localStorage.setItem('wb-mode',decouv?'expert':'simple')}catch(e){}const n=(document.getElementById('club').value||'').trim()||'Les Gros Bras de Varoque';S=courant(nouvellePartie(n.slice(0,26),accueil.race));if(accueil.diff&&accueil.diff!=='normal'){S.diff=accueil.diff;S.teams[0].or+=accueil.diff==='tranquille'?60:-30;delete S.objPres;S.teams[0].objPres&&delete S.teams[0].objPres;fixerObjectif(S,S.teams[0])}if(HERITAGE){const H0=HERITAGE;HERITAGE=null;S.heritage={club:H0.club,titres:H0.titres};S.musee=H0.musee.map(m=>Object.assign({ancien:H0.court},m));S.retires=H0.retires;S.records=H0.records;const me=S.teams[0];me.or+=40;if(H0.ancien){const st=nouveauStaff('prep',3);st.nom=H0.ancien;st.ancien=true;me.staff.prep=st}}if(decouv){S.decouverte=true;S.decAnn=1;adoucirDebut(S)}S.coachAuto=true; /* LABO 10/10 (t3) : un débutant joue les réglages du coach tant qu'il n'y touche pas */partieId=nouvelId();accueil={nom:'',race:'humain'};sauver();Son.ambiance(AMB[vue]||'vestiaire');let dejaVu=false;try{dejaVu=localStorage.getItem('woodbowl-tuto')==='vu'}catch(e){}{if(guide1){S.guide={e:0,v:2};S.intro=0;sauver()}}vue='vestiaire';sous.vestiaire='match';fiche=null;clubVu=null;offre=null;suite=[];decouvertes=[];ceremonie=null;direct=null;window.scrollTo(0,0);Son.jouer('fanfare');break} /* LABO : un club neuf s'ouvre en haut de l'onglet Match (avant : l'écran gardait le défilement du formulaire) */
    case'sous-vue':{const[a,b2]=v.split(':');vue=a;sous[a]=b2;window.scrollTo(0,0);Son.ambiance(AMB[a]);break}
    case'preparer':vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0);Son.ambiance(AMB.vestiaire);break;
    case'tvProno':{const m=+id;if(S.enLigue&&window.LigueSolo){const L=Object.assign({},(S.pronos&&S.pronos.jour===(S.jour||0)?S.pronos.L:taverne.pronos));if(L[m]===v)delete L[m];else L[m]=v;taverne.pronos=L;S.pronos={jour:S.jour||0,L};LigueSolo.geste({k:'pronos',liste:L})}
      else{const L=Object.assign({},(S.pronos&&S.pronos.jour===(S.jour||0)?S.pronos.L:{}));if(L[m]===v)delete L[m];else L[m]=v;pronostiquer(S,moiT(),L);sauver()}
      if(!(S.pari&&S.pari.jour===(S.jour||0))){taverne.m=m;taverne.choix=v}Son.jouer('clic');break}
    case'tvMise':taverne.mise=+v;break;
    case'pacteJ':{const n=+id,i=pacteSel.indexOf(n);if(i>=0)pacteSel.splice(i,1);else if(pacteSel.length<PACTE.max)pacteSel.push(n);break}
    case'pacteSigner':{const e=signerPacte(S,moiT(),pacteSel);if(e)informer('Pacte impossible',esc(e));else{pacteSel=[];Son.jouer('triste');sauver()}break}
    case'pacteRefus':{refuserPacte(S,moiT());sauver();break}
    case'chMots':{const m=!chancesEnMots();chMotsMem=m;try{localStorage.setItem('wb-chances',m?'mots':'pct')}catch(e){}break}
    case'tvParier':{const e=parier(S,moiT(),taverne.m,taverne.choix,taverne.mise);if(e)informer('Pari impossible',esc(e));else{Son.jouer('piece');sauver()}taverne.m=null;taverne.choix=null;break}
    case'tvAnnuler':{annulerPari(S,moiT());sauver();break}
    case'dirSuiv':dirVoirSuite();return; /* 28/12 : le match en images */
    case'dirVite':try{localStorage.setItem('wb-vite',dirVite()?'0':'1')}catch(e){}dirChangerVite();return;
    case'presse':presseSel=presseSel===v?null:v;Son.jouer('clic');break; /* 28/12 */
    case'presseOk':{const p=presseSel;if(!p)break;presseSel=null;if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'presse',p});else{annoncerPlan(S,moiT(),p);sauver()}Son.jouer('piece');break}
    case'interPas':if(v){interOuv=v;Son.jouer('clic');window.scrollTo(0,0)}break;
    case'alm':almVu={s:+v,p:0};Son.jouer('clic');break;
    case'almPage':if(almVu)almVu.p=+v;Son.jouer('clic');break;
    case'almFerme':almVu=null;break;
    case'faf':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'declaration',v});else{declarer(S,moiT(),v);sauver()}Son.jouer('clic');break}
    case'pacte':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'pacte',avec:LigueSolo.reelId(+v)},(r,ok)=>{if(ok)informer('Pacte proposé','Si '+esc(S.teams[+v].court)+' accepte, vous jouerez propre l\'un contre l\'autre. La ligue le saura.')});break}
    case'pacteRep':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'pacteRep',de:LigueSolo.reelId(+id),oui:v==='1'});break}
    case'voter':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'vote',id:v},(r,ok)=>{if(ok&&S.vote)S.vote.moi=v});break}
    case'bilanC':{const Q=BILAN_QUESTIONS.find(q=>q.id===id);if(!Q)break;if(Q.multi){const L=bilanSaisie[id]=bilanSaisie[id]||[];const i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v)}else bilanSaisie[id]=bilanSaisie[id]===v?null:v;break}
    case'bilanEnvoi':{if(S.enLigue&&window.LigueSolo)LigueSolo.geste({k:'bilan',rep:bilanSaisie},(r,ok)=>{if(ok){bilanEnvoye=true;informer('Merci !','Vos réponses sont envoyées au commissaire.')}});break}
    case'vue':mcSel=null;elVu=null;ueFen=null;if(v==='club')sous.club=UN_ECRAN?'accueil':sous.club==='options'?'caisse':sous.club; /* sortir des réglages ⚙ quand on touche l'onglet Club */
      {let w=v;if(w==='effectif'){if(dernEff==='marche'&&ouvertL('marche'))w='marche';else{w='vestiaire';sous.vestiaire=dernEff==='entr'&&S.phase!=='inter'?'entr':'equipe'}} /* 19/12 : l'onglet Effectif rouvre son dernier sous-onglet */
      else if(w==='vestiaire'&&b.dataset&&b.dataset.s)sous.vestiaire=S.phase==='inter'?'inter':b.dataset.s;
      vue=w;if(S.enLigue&&window.LigueSolo&&LigueSolo.vu)LigueSolo.vu(w);numero=-1;if(w==='gazette')pageG=0;fiche=null;clubVu=null;offre=null;window.scrollTo(0,0);Son.ambiance(AMB[w]);break}
    case'consigne':S.choix.consigne=v;S.coachAuto=false;break;
    case'tactique':S.choix.tactique=v;mission.plan=true;S.coachAuto=false;break;
    case'orbite':{/* 25/12 (maquette 40) : toucher un médaillon le choisit ; toucher le centre ouvre le volet de sa famille */
      const cur0=tacDispo().includes(S.choix.tactique)?S.choix.tactique:'equilibre';
      if(v===cur0){if(!(b.dataset&&b.dataset.volet)){mUI.orbV=!mUI.orbV;Son.jouer('clic')}break}
      if(!tacDispo().includes(v))return false;
      if(FAM_K(v)!==FAM_K(cur0))mUI.orbV=false;
      S.choix.tactique=v;mission.plan=true;S.coachAuto=false;try{setPreset(FAM_K(v),v)}catch(e){}Son.jouer('enclenche');vibrer(25);break}
    case'disque':{if(!tacDispo().includes(v))return false; /* 18/12 : le plateau des disques */
      let c=b.dataset&&b.dataset.cible;if(!c&&slotArme){c=slotActif;slotArme=false}
      if(!c){dqMain=dqMain===v?null:v;Son.jouer(dqMain?'prise':'clic');vibrer(8);setTimeout(majMain,30);break} /* toucher un disque : il passe « en main » */
      if(c==='envoi'){S.choix.tactique=v;mission.plan=true;S.coachAuto=false}else{const M=S.choix.mt||(S.choix.mt={});M[c]=v}
      dqMain=null;slotFlash=c;Son.jouer('enclenche');vibrer(25);setTimeout(()=>{flashSlot();if(!b.dataset.drop){const s0=document.querySelector('.slot[data-slot="'+c+'"] .slot-b');if(s0){const r0=s0.getBoundingClientRect();etincelles(r0.left+r0.width/2,r0.top+r0.height/2)}}},30);break}
    case'slotActif':if(dqMain){const k=dqMain;dqMain=null;return action({dataset:{act:'disque',v:k,cible:v}})}{const deja=slotArme&&slotActif===v;slotActif=v;slotArme=!deja}break;
    case'disqueVide':{const M=S.choix.mt||{};delete M[v];break}
    case'disqueVerrou':{const t=SCHEMAS[v]||TACTIQUES[v];if(t){const vo=varianteOuverte(moi,v);informer(t.nom+' : verrouillée',vo?'Avec vos titulaires actuels, cette variante n\'est pas jouable. Il faut : <b>'+esc(t.cond||'?')+'</b>.':'Une variante '+(FAMILLE_V[v]==='equilibre'?'de la famille neutre':'de la couleur')+' « '+esc(TACTIQUES[FAMILLE_V[v]].nom)+' » : elle s\'ouvre au palier <b>Maîtrisée</b> '+ART_DE[FAMILLE_V[v]]+' (vous : '+MAIT_NOMS[palierDe(moi,FAMILLE_V[v])]+'). Jouez '+ART_COUL[FAMILLE_V[v]]+' (ou une variante déjà ouverte de sa famille) pour le roder.'+(FAMILLE_V[v]==='equilibre'?' Elle garde ses propres forces et faiblesses (l\'Équilibré la bat toujours).':'')+' Il faudra aussi : '+esc(t.cond||'?')+'.')}break}
    case'mAff':mUI.aff=!mUI.aff;break;
    case'mSac':mUI.sac=!mUI.sac;break;
    case'mPas':mUI.pas=(mUI.pas===v)?null:v;break;
    case'aujVoir':mUI.pas=v;rendre();setTimeout(()=>{const e=document.querySelector('.m-nv');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},60);return;
    case'mOrd':mUI.ord=mUI.ord===v?null:v;break;
    case'mPlan':mUI.etape=mUI.etape==='plan'?null:'plan';mUI.plan=mUI.etape==='plan';if(mUI.etape)etapeVisee=mUI.etape;break;
    case'etape':mUI.etape=mUI.etape===v?null:v;mUI.plan=mUI.etape==='plan';mUI.adv=mUI.etape==='ordres';if(mUI.etape)etapeVisee=mUI.etape;break;
    case'boite':courrierVu=true;Son.jouer('carte');break;
    case'mcJ':mcFlash=[];mcToucher(id,b.dataset.z);break; /* 18/12 : composition de dernière minute */
    case'mcVide':mcFlash=[];mcToucher(null,v);break;
    /* 25/12 : le terrain (jeu-terrain.js). Mêmes données que les listes d'avant : S.choix.ordres (viser), S.choix.marque (marquer), mcToucher (échanger) */
    /* 25/12 : les ateliers, joueur par joueur. Toucher un joueur le prend (le retoucher ouvre sa fiche), toucher un lieu l'y envoie ; glisser fait la même chose (atPose). */
    case'atJ':{const p=moi.joueurs.find(x=>x.id===id);if(!p)break;if(atSel===id){atSel=null;fiche=id;Son.jouer('carte');break}
      if(atBloque(p)){atSel=null;atMettre(id,'f');break} /* blessé, en stage : la raison, tout de suite */
      atSel=id;Son.jouer('prise');break}
    case'atDepot':{if(ev&&ev.target&&ev.target.closest&&ev.target.closest('.at-j,.at-ch'))return false; /* le jeton et « Changer » ont leur propre geste */
      if(atSel==null&&UN_ECRAN&&v!=='prot'){elVu=elVu===v?null:v;uePg.entr=0;Son.jouer('carte');break} /* 02/01 : personne en main : on regarde qui s'y entraîne */
      if(atSel==null){if(v==='prot'){entrProtChoix=true;break}informer('Les ateliers','Touchez d\'abord un joueur, puis l\'endroit où l\'envoyer. Vous pouvez aussi le glisser.');break}
      const qui=atSel;atSel=null;elBouge(qui,v,true);atMettre(qui,v);break}
    case'atNote':atSel=null;if(atMettre(id,v))elBouge(id,v,!!elVu);break;
    case'atTous':elVu=null;uePg.entr=0;Son.jouer('carte');break;
    case'atPose':atSel=null;if(atMettre(id,v))elBouge(id,v);break;
    case'atVoile':if(ev.target.closest('.fiche'))return false;entrProtChoix=false;break;
    case'trPage':{const pm=prochainMatch(S);tUI.pgA=pm&&pm.adv?pm.adv.id:null;tUI.pg=Number(v)||0;Son.jouer('carte');break} /* 29/12 : leur banc ↔ leur réserve */
    case'trAdv':tUI.adv=id;Son.jouer('carte');break;
    case'trBonus':trBonusFen();break; /* 31/12 : ce que la composition change */
    case'trLev':trLevier(v);break; /* 27/12 : arbitre et prime, sous la consigne du terrain */
    case'trFermer':trFermer();break;
    case'trVoile':if(ev.target.closest('.fiche'))return false;trFermer();break;
    case'trFiche':tUI.adv=null;fiche=id;Son.jouer('carte');break;
    case'trViser':{const O=S.choix.ordres||(S.choix.ordres={}),x=O[v];if(x&&x.k==='cible'&&x.id===id)delete O[v];else tUI.remplace=donnerMission(S.choix,v,'cible',id);Son.jouer('bascule');break} /* 27/12 : une seule mission par joueur */
    case'suivreStrat':suivreStratege();break; /* 27/12 : le réglage complet du stratège légendaire */
    case'trMarquer':S.choix.marque=S.choix.marque===id?null:id;if(!S.choix.marque)S.choix.marqueur=null;Son.jouer('bascule');break;
    case'flMode':case'flMoi':case'flAdv':case'flBanc':return flAction(act,id,v); /* 25/12 : les flèches du terrain (jeu-terrain.js) */
    case'trJ':{const z=b.dataset.z;mcFlash=[]; /* 26/12 (Juju) : toucher un joueur, titulaire ou remplaçant, le prend ; toucher l'autre les échange ; le retoucher ouvre sa fiche */
      if((mcSel&&mcSel.id===id)||(!mcSel&&z==='jeu'&&S.guide)){mcSel=null;fiche=id; /* premier match guidé : le geste 1 montre la carte d'un titulaire */Son.jouer('carte')}
      else if(mcSel&&mcSel.z==='jeu'&&z==='jeu'){mcSel={id,z};Son.jouer('prise')} /* deux titulaires : on change seulement de joueur pris (le brassard ne se donne pas par mégarde) */
      else mcToucher(id,z);break}
    case'fermerCourrier':fermerCourrier();break;
    case'mainFam':mUI.fam=v;mUI.dqX=null;break;
    case'varPaquet':mUI.varFam=mUI.varFam===v?null:v;mUI.fam=v;break; /* 21/12 : le paquet des variantes verrouillées d'une famille */
    case'preparer':vue='vestiaire';sous.vestiaire='match';window.scrollTo(0,0);Son.ambiance&&Son.ambiance('vestiaire');break;
    case'mAdv':mUI.etape=mUI.etape==='ordres'?null:'ordres';mUI.adv=mUI.etape==='ordres';mUI.plan=false;if(!mUI.adv)mUI.ord=null;break;
    case'mAutres':mUI.autres=!mUI.autres;break;
    case'roueC':if(dqMain){const k=dqMain;dqMain=null;if(FAM_K(k)===v){setPreset(v,k);const R=rangement(v);if(jouable(k,R)){S.choix.tactique=k;mission.plan=true;S.coachAuto=false}noeudFlash=v;Son.jouer('enclenche');vibrer(25);setTimeout(flashNoeud,30)}else{informer('Pas dans ce rond','« '+esc((TACTIQUES[k]||SCHEMAS[k]).nom)+' » se range dans le rond '+(FAM_K(k)==='centre'?'du centre':esc(COUL[FAM_K(k)].nom))+' de la roue.')}break}
      {const R=rangement(v),pk=presetDe(v),k=jouable(pk,R)?pk:R.base,cur=S.choix.tactique||'equilibre';
      if(FAM_K(cur)===v&&(cur===k||cur===pk||mUI.fan===v)){mUI.fan=mUI.fan===v?null:v;Son.jouer(mUI.fan?'carte':'clic')}
      else{S.choix.tactique=k;mission.plan=true;S.coachAuto=false;mUI.fan=null;Son.jouer('clic')}break}
    case'roueMet':{const[f,k]=v.split('|');setPreset(f,k);const R=rangement(f);if(jouable(k,R)){S.choix.tactique=k;mission.plan=true;S.coachAuto=false}Son.jouer('carte');break}
    case'roueEux':{const pm=prochainMatch(S,moiT());if(pm){const c=pronoCle(pm.adv);try{if(localStorage.getItem(c)===v)localStorage.removeItem(c);else localStorage.setItem(c,v)}catch(e){}}Son.jouer('clic');break}
    case'roueFerme':mUI.fan=null;break;
    case'roueOuvre':mUI.fan=mUI.fan===v?null:v;Son.jouer('carte');setTimeout(()=>{const e=document.querySelector('.m-fan');if(e)e.scrollIntoView({behavior:'smooth',block:'nearest'})},60);break;
    case'carnet':carnetVu=true;break;
    case'album':albumVu=true;albF='tous';break;
    case'albF':albF=v;break;
    case'albRev':albRev=id;{const f=document.querySelector('.fiche.alb');if(f)f.scrollTop=0}break;
    case'sigFlip':if(sigRet.has(v))sigRet.delete(v);else sigRet.add(v);Son.jouer('carte');break;
    case'leconOk':if(S&&S.lec){delete S.lec.bravo;S.lec.j=lecJour();sauver()}Son.jouer('clic');break;
    case'leconPasser':if(S&&S.lec&&S.lec.k){if(!S.lec.ok.includes(S.lec.k))S.lec.ok.push(S.lec.k);S.lec.j=lecJour();S.lec.k=null;sauver()}Son.jouer('clic');break;
    case'adopterDecouv':adopter(moi,v);decouvertes.shift();Son.jouer('fanfare');break;
    case'adopter':{const st=stratDe(moi);st.adopt=st.adopt||[];const go=()=>{adopter(moi,v);Son.jouer('fanfare');rendre()};
      if(st.adopt.length>=placesSig(moi)){demander('Changer de signature ?','Adopter « '+esc(SCHEMAS[v].nom)+' » remplace « '+esc(SCHEMAS[sigARemplacer(moi)].nom)+' », dont la maîtrise retombe à zéro.','Adopter',go);return false}
      go();return false}
    case'delaisser':demander('Délaisser cette signature ?','« '+esc(SCHEMAS[v].nom)+' » reste dans l\'album, mais sa maîtrise retombe à zéro.','Délaisser',()=>{delaisser(moi,v);if(S.choix.tactique===v)S.choix.tactique='equilibre';rendre()});return false;
    case'sigContrat':{const sg=S.choix.sig||(S.choix.sig={});const L=sg.contrats||(sg.contrats=[]);const nb=sigNiv(moi,'ombres',onzeDe(moi).tit)>=2?2:1;if(L.includes(id))sg.contrats=L.filter(x=>x!==id);else{L.push(id);if(L.length>nb)L.shift()}Son.jouer('bascule');break}
    case'sigGadget':{const sg=S.choix.sig||(S.choix.sig={});const L=sg.gadgets||(sg.gadgets=[]);const nb=sigNiv(moi,'nuee',onzeDe(moi).tit)>=2?2:1;if(L.includes(v))sg.gadgets=L.filter(x=>x!==v);else{L.push(v);if(L.length>nb)L.shift()}Son.jouer('bascule');break}
    case'albumF':albumF=v;break;
    case'sigCharge':{const sg=S.choix.sig||(S.choix.sig={});sg.charge=sg.charge===id?null:id;Son.jouer('bascule');break}
    case'ouvrirMarche':marcheOuvert=id;break;
    case'vueMarche':try{localStorage.setItem('wb-marche-det',v==='1'?'0':'1')}catch(e){}marcheOuvert=null;break;
    case'offreClub':{const T=S.teams.find(x=>x.id===id);if(!T)break;demander('Signer chez '+T.nom+' ?','Vous laissez '+moiT().nom+' et ses joueurs derrière vous. C\'est définitif.','Signer',()=>{if(accepterClub(S,id)){sauver();informer('Bienvenue chez '+moiT().nom,'Nouveau club, nouveaux joueurs, nouvel objectif du président. Votre palmarès vous suit.')}});break}
    case'resterClub':S.offresClub=null;sauver();break;
    case'restaurer':{const i=infoSecours(v);if(!i)break;demander('Revenir à la copie de secours ?','Copie faite '+(i.phase==='inter'?'à l\'intersaison de la saison '+i.saison:'à la saison '+i.saison+', journée '+((i.jour||0)+1))+'. Tout ce qui a été joué depuis sera perdu. À n\'utiliser que si la sauvegarde principale pose problème.','Restaurer',()=>{try{const J=lsLire(PFX+v+'~secours');if(J&&JSON.parse(J)){lsEcrire(PFX+v,J);informer('Copie de secours restaurée','Vous pouvez reprendre la partie.')}}catch(e){informer('Impossible','La copie de secours est illisible.','refus')}});break}
    case'finDirect':finirDirect();return true;
    case'texte':try{localStorage.setItem('wb-texte',v)}catch(e){}appliquerTexte(v);break;
    case'philo':if(!S.enLigue){if(v)S.philo=v;else delete S.philo;Son.jouer('confirme')}break;
    case'solEff':{const sol=solutionEff(),o=sol&&(sol.options||[]).find(x=>x.k===v&&x.id===id);if(!o)break;const err=typeof appliquerSolutionEffectif==='function'?appliquerSolutionEffectif(S,moiT(),o):'Rien à faire.';if(err)informer('Pas possible',esc(err));else Son.jouer('clic');sauver();break}
    case'medOk':medNouv.shift();clearTimeout(medT);medT=null;medFixe=null;break;
    case'cerSuiv':if(ceremonie){ceremonie.i++;if(ceremonie.i>=ceremonie.E.length)ceremonie=null;else Son.jouer(ceremonie.i===1?'fanfare':'piece')}break;
    case'cerFin':ceremonie=null;break;
    case'suiteOk':fermerRetour();Son.jouer('clic');break;
    case'decouvOk':fermerRetour();Son.jouer('piece');break;
    case'directReg':try{localStorage.setItem('wb-direct',v)}catch(e){}break;
    case'modeJeu':if(S&&S.decouverte&&v==='expert'){S.decouverte=false;S.decAnn=9;sauver()}choisirMode(v);informer(v==='simple'?'Mode simple':'Mode expert',v==='simple'?'Seul l\'essentiel reste affiché. Vous pourrez repasser en mode expert à tout moment (Club › Options, ou en bas de l\'onglet Match).':'Tous les réglages sont affichés : marquage, ordres aux joueurs, pot-de-vin, plan de mi-temps, stages et carnet des schémas.');break;
    case'astuceOk':try{localStorage.setItem('wb-astuce-'+v,'1')}catch(e){}AIDES_VUES['ast:'+v]='';break;
    case'danger':dangerVu=id;break;
    case'stageVu':stageVu=id;break;
    case'dangerNiv':{const D=S.danger||(S.danger={});if(Number(v)>0)D[id]=Number(v);else delete D[id];const k=Object.keys(D);if(k.length>80)delete D[k[0]];dangerVu=null;Son.jouer('bascule');sauver();break}
    case'dangerFiche':dangerVu=null;fiche=id;break;
    case'dangerFicheNiv':{const D=S.danger||(S.danger={});if(Number(v)>0)D[id]=Number(v);else delete D[id];const k=Object.keys(D);if(k.length>80)delete D[k[0]];Son.jouer('bascule');sauver();break}
    case'pot':S.choix.pot=v==='1';if(S.choix.pot)Son.jouer('piece');break;
    case'primeMatch':{const moi=moiT();G(S,moi).choix=G(S,moi).choix||{};G(S,moi).choix.prime=v==='1'&&moi.or>=coutPrime(S,moi);if(G(S,moi).choix.prime)Son.jouer('piece');break}
    case'titulaire':{const p=moi.joueurs.find(p=>p.id===id);if(!p||!dispo(p))break;
      if(p.titulaire){/* le retirer : il passe au banc et le premier remplaçant prend sa place */
        mettreBanc(moi,p);selJ=null}
      else{const choisis=moi.joueurs.filter(x=>dispo(x)&&x.titulaire);
        if(places(choisis)+placeDe(p)>NB_TIT+EPS_PL){informer('Équipe complète','Faites glisser ce joueur sur le titulaire qu\'il doit remplacer : ils échangent leur place.');break}
        p.titulaire=true;delete p.auBanc}
      Son.jouer('bascule');break}
    case'annulCompo':annulerCompo();Son.jouer('bascule');break;
    case'ferFiche':selJ=null;break;
    case'selJ':choisirJ(id);break;
    case'basculeJ':{/* 27/12 : sans place libre, la flèche prend le joueur et demande avec qui l'échanger (avant : un refus) */
      const p=moi.joueurs.find(x=>x.id===id);if(!p)break;const z=(b.dataset.z||(p.reserve&&!p.titulaire?'reserve':p.titulaire?'jeu':'banc')),vers=z==='banc'?'jeu':'banc';
      if(z==='jeu'&&!p.titulaire||zonePleine(moi,vers)){prendreLigne(id,z);break} /* entré d'office : le sortir, c'est choisir qui joue à sa place */
      if(mcEchanger({id,z},{id:null,z:vers}))Son.jouer('confirme');break}
    case'compoLacher':mcSel=null;break;
    case'reserveJ':{const p=moi.joueurs.find(x=>x.id===(id||fiche));if(p&&(p.reserve&&!p.titulaire?sortirReserve(moi,p):mettreReserve(moi,p)))Son.jouer('confirme');else if(id&&vue==='vestiaire'&&sous.vestiaire==='equipe'&&fiche===null){compoMsg='';prendreLigne(id,'banc')}else if(compoMsg)informer('Réserve',compoMsg),compoMsg='';break}
    case'brassard':{const avant=photoCompo();if(brasNommer(moi,id||fiche)){Son.jouer('confirme');suivreCompo(avant);informer('Le brassard',compoMsg);compoMsg=''}break} /* 21/12 */
    case'monter':deplacer(moi,id,-1);break;
    case'descendre':deplacer(moi,id,1);break;
    case'entr':{const p=moi.joueurs.find(p=>p.id===id);if(typeof ateliersActifs==='function'&&ateliersActifs())atFiger(moi,G(S,moi)); /* 25/12 : en prenant la main, chacun garde ce qu'il faisait */if(p)p.entr=v;G(S,moi).entrMode='libre';{const g=G(S,moi);if(p&&g.entrProt&&g.entrProt.id===id){if(v==='repos')delete g.entrProt;else g.entrProt.k=v}}break}
    case'entrRepris':{const M=entrMemo();if(!M)break;const g=G(S,moi);atFiger(moi,g);moi.joueurs.forEach(p=>{const k=M[p.id];if(!k||p.mort)return;p.entr=k!=='repos'&&p.cap&&p[k]>=p.cap[k]?conseilEntr(p):k});g.entrMode='libre';atSel=null;Son.jouer('bascule');break} /* 28/12 */
    case'entrMode':{const g=G(S,moi);if(modeEntr(S,moi)==='libre'&&v!=='libre')entrMemoriser(moi);g.entrMode=v;if(v==='prog'&&!g.entrProg)g.entrProg=progDepart(moi);entrSelonMode(S,moi);entrProtChoix=false;Son.jouer('bascule');break}
    /* 25/12 : le programme de la semaine (un travail par poste) et le protégé */
    case'entrProg':{const g=G(S,moi),[po,k]=String(v).split(':');if(!ENTR[k]||POSTE_IDS.indexOf(po)<0)break;g.entrMode='prog';g.entrProg=Object.assign(progDepart(moi),g.entrProg||{});g.entrProg[po]=k;entrSelonMode(S,moi);Son.jouer('bascule');break}
    case'entrProtChoix':entrProtChoix=!entrProtChoix;break;
    case'entrProt':{const g=G(S,moi),pj=moi.joueurs.find(p=>p.id===id);if(!pj)break;if(!(typeof ateliersActifs==='function'&&ateliersActifs())){g.entrMode='prog';if(!g.entrProg)g.entrProg=progDepart(moi)}else if(modeEntr()==='repos'){if(entrTrois())g.entrMode='conseil';else atFiger(moi,g)} /* 25/12 (ateliers) : le protégé vit avec tous les modes ; l'ancien écran du programme le rangeait dans « prog » */const k=ENTR[v]&&v!=='repos'?v:(g.entrProt&&g.entrProt.id===id?g.entrProt.k:conseilEntr(pj));g.entrProt={id,k:k==='repos'?'f':k};entrProtChoix=false;entrSelonMode(S,moi);Son.jouer('confirme');break}
    case'entrProtNon':{const g=G(S,moi);delete g.entrProt;entrProtChoix=false;entrSelonMode(S,moi);Son.jouer('bascule');break}
    case'entr-tous':G(S,moi).entrMode='libre';moi.joueurs.forEach(p=>p.entr=(v!=='repos'&&p[v]>=p.cap[v])?conseilEntr(p):v);break;
    case'entrAide':entrAide=!entrAide;break;
    case'repos-fatigues':G(S,moi).entrMode='libre';moi.joueurs.forEach(p=>{if(p.forme<55)p.entr='repos'});Son.jouer('bascule');break;
    case'vue-club':vue='club';sous.club=v;numero=-1;fiche=null;clubVu=null;window.scrollTo(0,0);Son.ambiance(AMB.club);break;
    case'jouer':lancerJournee();return true;
    case'numero':numero=Number(v);pageG=0;Son.jouer('journal');break;
    case'pageG':tournerPage(Number(v));break;
    case'ueFen':case'gzPas':case'uePg':case'effVue':if(!ueAction(act,id,v))return false;break; /* 01/01/2027 : tout dans un écran (jeu-ecran.js) */
    case'jtJ':{const z=b.dataset.z;mcFlash=[];if(mcSel&&mcSel.id===id){mcSel=null;fiche=id;Son.jouer('carte')}else if(mcSel&&mcSel.z===z){mcSel={id,z};Son.jouer('prise')}else mcToucher(id,z);break}
    case'partageUne':{const g=S.gazettes[numero<0||numero>=S.gazettes.length?S.gazettes.length-1:numero];if(g&&g.article)partagerUne(g);break}
    case'lancer':demander('Lancer la saison '+(S.saison+1)+' ?','Les échanges se ferment et les nouveaux contrats prennent effet.'+(S.sponsor?'':' <b>Vous n\'avez pas choisi de sponsor</b> : vous jouerez la saison sans.'),'Lancer la saison',()=>{nouvelleSaison(S);vue='vestiaire';Son.jouer('fanfare')});break;
    case'fiche':fiche=id;Son.jouer('carte');break;
    case'club':clubVu=id;fiche=null;Son.jouer('carte');break;
    case'fermer':if(legVue){legVue=null;break}if(pretVu){pretVu=false;break}if(offre)offre=null;else if(fiche!==null)fiche=null;else if(tiroir)tiroir=false;else clubVu=null;break;
    case'tiroir':tiroir=true;break;
    case'pret':pretVu=true;break;
    case'emprunter':{const err=emprunterJoueur(S,id);if(err)informer('Prêt impossible',esc(err));else{Son.jouer('carte');if(!besoinPret(S))pretVu=false}sauver();break}
    case'deuil-ok':deuil.vu=true;deuilSuivant();if(!deuil)fermerRetour(); /* LABO 10/10 (t4) : un jour de deuil, pas de fête : un seul geste */sauver();break;
    case'deuil-fun':if(moi.or>=10){moi.or-=10;moi.pop=clamp(moi.pop+3,5,100);deuil.vu=true;deuil.fun=true;informer('Funérailles','Tout le club suit le cortège. Les supporters ont apprécié le geste : +3 de ferveur.','triste')}deuilSuivant();if(!deuil)fermerRetour();sauver();break;
    case'oui':{const f=confirmation&&confirmation.fn;confirmation=null;if(f)f();Son.jouer('confirme');break}
    case'non':confirmation=null;break;
    /* LABO (13/12) : « Je ne comprends pas clairement » : un toucher, un mot facultatif, et le commissaire (ou vous, en solo) sait quel écran coince */
    case'incompris':{const ec=nomEcran();demander('Je ne comprends pas clairement','Écran : <b>'+esc(ec)+'</b>. Un mot pour dire ce qui coince (facultatif) :<textarea id="incompris-mot" maxlength="200" rows="2" style="width:100%;margin-top:8px"></textarea>','Envoyer',()=>{const el=document.getElementById('incompris-mot');const sig={ecran:ec,mot:el?String(el.value||'').trim().slice(0,200):''};
      if(S.enLigue&&window.LigueSolo&&LigueSolo.signaler)LigueSolo.signaler(sig);else{(S.signaux=S.signaux||[]).push(Object.assign(sig,{s:S.saison,j:(S.jour||0)+1}));S.signaux=S.signaux.slice(-40);sauver();informer('Merci','C\'est noté. Vous retrouverez vos signalements dans le guide (touche « ? »).')}});break}
    case'ok':message=null;break;
    case'renommer':{const p=moi.joueurs.find(p=>p.id===fiche);const n=(document.getElementById('renom').value||'').trim();if(p&&n){if(S._sexe){delete S._sexe[p.nom];S._sexe[n.slice(0,28)]=p.sexe||'m'}(S.fame||[]).forEach(e=>{if(e.pid===p.id||(e.pid==null&&e.nom===p.nom&&e.tete===p.tete))e.nom=n.slice(0,28)});p.nom=n.slice(0,28)}fiche=null;break}
    case'stage-go':{const pid=stageVu!==null?stageVu:fiche;const p=moi.joueurs.find(p=>p.id===pid),x=STAGES[v],bon=bonStage(S,moi)>0;stageVu=null;if(p&&x)demander(x.nom+' pour '+p.nom+' ?',texteStage(v)+' Coût : <b>'+(bon?'gratuit, avec votre bon de stage':x.cout+' po')+'</b>. '+(p.sexe==='f'?'Elle':'Il')+' manquera '+(x.talent?'les deux prochains matchs':'le prochain match')+'. Un seul stage par saison.',bon?'Utiliser mon bon':'Payer '+x.cout+' po',()=>{const r=envoyerEnStage(S,v,p.id);if(r.erreur)informer('Stage impossible',esc(r.erreur),'refus');else{Son.jouer('piece');informer('Retour de stage',esc(r.msg))}});break}
    case'chine-go':{const cout=coutChine(S,moi);demander('Envoyer le chineur en mission ?','Il part chercher un '+chineP.toLowerCase()+(chineR?' '+RACES[chineR].nom.toLowerCase():'')+' au niveau de votre équipe. Coût : <b>'+cout+' po</b>, non remboursables. Retour dans '+pl(delaiChine(moi),'journée')+'.','Payer '+cout+' po',()=>{const e=lancerChine(S,moi,chineP,chineR);if(e)informer('Mission impossible',esc(e));else{Son.jouer('piece');sauver();rendre()}});break}
    case'chine-signer':{const p=((G(S,moi).chine||{}).trouves||[]).find(x=>x.id===id);if(!p)break;demander('Signer '+p.nom+' ?','Prix : <b>'+prixChine(p)+' po</b>, puis '+salaire(p)+' po par match. L\'autre candidat repart.','Signer pour '+prixChine(p)+' po',()=>{const e=signerChine(S,moi,id);if(e)informer('Impossible',esc(e));else{fiche=null;Son.jouer('piece');informer('Bienvenue au club',esc(p.nom)+' arrive tout de suite et s\'entraîne avant le prochain match.','piece')}sauver();rendre()});break}
    case'chine-renoncer':demander('Renoncer aux deux candidats ?','Le chineur sera libre pour une nouvelle mission. La somme versée n\'est pas rendue.','Renoncer',()=>{G(S,moi).chine=null;sauver();rendre()});break;
    case'rival-acheter':{const o=trouver(id);if(!o||!o.T)break;const V=o.T,p=o.p,prix=prixRival(S,V,p);demander('Acheter '+p.nom+' ?',esc(V.court)+' le lâche pour <b>'+prix+' po</b>. '+(p.sexe==='f'?'Elle':'Il')+' vous coûtera ensuite '+salaire(p)+' po par match.','Payer '+prix+' po',()=>{const e=acheterRival(S,moi,V,id);if(e)informer('Pas de vente',esc(e));else{fiche=null;Son.jouer('piece');informer('Coup de tonnerre au mercato',esc(p.nom)+' quitte '+esc(V.court)+' pour vous rejoindre. Là-bas, on ne l\'oubliera pas.','piece')}sauver();rendre()});break}
    case'soigner':{const p=moi.joueurs.find(p=>p.id===fiche);if(p)demander('Payer le guérisseur ?',esc(p.nom)+' reviendra un match plus tôt. Coût : '+COUT_SOIN+' po.','Payer '+COUT_SOIN+' po',()=>{if(p.blesse>0&&moi.or>=COUT_SOIN&&!dejaSoigne(S,p)){moi.or-=COUT_SOIN;p.blesse--;p.soinJ=cleSoin(S);Son.jouer('piece')}});break}
    case'tjdecide':{const p=moi.joueurs.find(p=>p.id===fiche);if(p){const go=()=>{const ch=v==='filer'?'filer':v;if(v!=='promettre')fiche=null;if(S.enLigue&&window.LigueSolo&&LigueSolo.depart){LigueSolo.depart(p,ch);return}informer('Décision prise',decisionDepart(S,p,ch))};if(v==='promettre')go();else demander(v==='vendre'?'Vendre '+p.nom+' ?':'Laisser partir '+p.nom+' ?',v==='vendre'?'Il part dans un autre club. Vous touchez '+Math.round(valeur(p)*.6)+' po (moins que sa valeur : tout le monde sait qu\'il veut partir).':'Il part sans indemnité. Vous économisez son salaire.',v==='vendre'?'Vendre':'Le laisser partir',go)}break}
    case'reconv-go':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&v&&POSTES[v])demander('Reconvertir '+p.nom+' en '+v.toLowerCase()+' ?',texteReconv(p,v),'Payer '+coutReconv(p)+' po',()=>{const r=reconvertir(S,p.id,v);if(r.erreur)informer('Reconversion impossible',esc(r.erreur),'refus');else{Son.jouer('piece');informer('Reconversion',esc(r.msg))}});break}
    case'espVoeu':case'espPasse':case'espVider':{voeuEspoir(act,id);sauver();break}
    case'speChoix':speChoix(v);break;
    case'speOuvre':speOuv=speOuv===v?null:v;break; /* 21/12 : le style d'une couleur */
    case'nvxTout':nvxToutOuvrir();break; /* 21/12 (lisibilité) : toutes les nouveautés d'un coup */
    case'speVoir':courrierVu=false;fiche=null;vue='vestiaire';sous.vestiaire='match';mUI.etape='plan';mUI.plan=true;speOuv=v;setTimeout(()=>{const e=document.querySelector('.spe-carte');if(e)e.scrollIntoView({block:'center'})},60);break; /* 21/12 (lisibilité) : la ligne du courrier mène à la carte, sur le plateau */ /* 21/12 : le style d'une couleur */
    case'cohSel':{const k=cohSel.indexOf(id);if(k>=0)cohSel.splice(k,1);else if(cohSel.length<3)cohSel.push(id);break} /* 18/12 : stage de cohésion */
    case'cohGo':{const ids=cohSel.slice();if(ids.length<2)break;const noms=ids.map(i=>(moi.joueurs.find(p=>p.id===i)||{}).nom).filter(Boolean);demander('Stage de cohésion ?',esc(noms.join(', '))+' partent ensemble : '+COHESION.prix[ids.length]+' po. Ils manquent l\'entraînement de la semaine, pas le match.','Envoyer',()=>{if(S.enLigue&&window.LigueSolo){LigueSolo.geste({k:'cohesion',ids:ids.map(i=>LigueSolo.reelJoueur?LigueSolo.reelJoueur(i):i)},(r,ok)=>{if(ok){cohSel=[];Son.jouer('piece');if(r.msg)informer('Stage de cohésion',esc(r.msg))}});return}const r=stageCohesion(S,ids,moi);if(r.erreur)informer('Stage impossible',esc(r.erreur),'refus');else{cohSel=[];Son.jouer('piece');informer(r.rate?'Ça a mal tourné…':'Stage de cohésion',esc(r.msg));sauver();rendre()}});break} /* 18/12 : la draft des espoirs (solo) */
    case'venteGo':{const p=moi.joueurs.find(p=>p.id===fiche);const px=Math.floor(Number((document.getElementById('vente-prix')||{}).value)||0);if(p)demander('Mettre '+p.nom+' en vente ?','Prix demandé : <b>'+px+' po</b>. Les clubs de l\'ordinateur font une offre de temps en temps ; au prix, la vente se fait toute seule (moins 10 % pour l\'agent).','Mettre en vente',()=>{const r=mettreEnVente(S,p.id,px,moi);if(r.erreur)informer('Vente impossible',esc(r.erreur),'refus');else{Son.jouer('piece');sauver();rendre()}});break} /* 18/12 */
    case'venteListe':venteListe=!venteListe;break; /* 23/12 : vendre depuis le marché */
    case'venteChoix':fiche=id;venteOuv=id;Son.jouer('carte');rendre();setTimeout(()=>{const e=document.querySelector('.vente-bloc');if(e)e.scrollIntoView({block:'center'})},80);return;
    case'venteVoir':venteOuv=fiche;rendre();setTimeout(()=>{const e=document.querySelector('.vente-bloc');if(e){e.open=true;e.scrollIntoView({block:'center'})}},80);return;
    case'venteRetirer':{const p=moi.joueurs.find(p=>p.id===fiche);if(p){retirerVente(S,p.id,moi);sauver();rendre()}break}
    case'venteAccepter':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&p.offreV)demander('Vendre '+p.nom+' ?','À '+esc(p.offreV.clubNom)+' pour '+p.offreV.montant+' po (vous touchez '+(p.offreV.montant-Math.round(p.offreV.montant*VENTE.comm))+' po). C\'est définitif.','Vendre',()=>{const r=accepterOffreVente(S,p.id,moi);if(r.erreur)informer('Vente impossible',esc(r.erreur),'refus');else{fiche=null;Son.jouer('piece');informer('Vendu !',esc(r.msg));sauver();rendre()}});break}
    case'renvoyer':{const p=moi.joueurs.find(p=>p.id===fiche);if(p&&!p.pret)demander('Renvoyer '+p.nom+' ?',(p.sexe==='f'?'Elle':'Il')+' quitte le club définitivement. '+(indemnite(p)?'Vous récupérez '+indemnite(p)+' po et économisez ':tropRecent(p)?'Il vient d\'arriver : son départ ne rapporte rien avant le prochain match. Vous économisez ':'Son départ ne rapporte rien. Vous économisez ')+p.sal+' po par match.','Renvoyer',()=>{if(moi.joueurs.length>MIN_EFFECTIF){const g=indemnite(p);moi.or+=g;moi.joueurs=moi.joueurs.filter(x=>x!==p);fiche=null;animDepart(p,g)}});break}
    case'acheter':{const p=S.marche.find(p=>p.id===id);if(!p)break;const prix=prixMarche(S,p);
      demander('Recruter '+p.nom+' ?',p.poste+' '+nomPeuple(p).toLowerCase()+'. Prix : <b>'+(prix?prix+' po':'gratuit')+'</b>, puis '+(p.gratuit?p.sal:salaire(p))+' po par match. '+(p.sexe==='f'?'Elle arrive':'Il arrive')+' tout de suite et s\'entraîne avant le prochain match.<br><small>'+texteCaisse(projCaisse(S,null,{prix,sal:p.gratuit?p.sal:salaire(p)}),'Après cette recrue')+'</small>',(prix?'Recruter pour '+prix+' po':'Signer gratuitement'),()=>{
        if((!prix||moi.or>=prix)&&peutRecruter(S,moi,p)&&(p.gratuit||!huissiers(S))){moi.or-=prix;delete p.vu;delete p.coeur;delete p.flou;delete p.demande;delete p.club;delete p.libre;delete p.promesse;delete p.pepite;p.titulaire=false;if(!p.gratuit)p.sal=salaire(p);S.marche=S.marche.filter(x=>x!==p);arriver(p,prix);const ou=recruter(S,moi,p);Son.jouer('piece');
          if(ou==='attente')informer('En attente',p.nom+' est à vous. Votre effectif est complet : '+(p.sexe==='f'?'elle':'il')+' attend, sans salaire, qu\'une place se libère.','piece');else informer('Bienvenue au club','Ses vraies notes : force '+p.f+', vitesse '+p.v+', adresse '+p.t+'. Potentiel '+etoiles(etoilesPot(marge(p)))+'.','piece')}});break}
    case'fiche-att':{const p=attenteDe(S,moi);if(p)informer(p.nom+' (en attente)',p.poste+' '+nomPeuple(p).toLowerCase()+', '+p.age+' ans. Force '+p.f+', vitesse '+p.v+', adresse '+p.t+'. Potentiel '+etoiles(etoilesPot(marge(p)))+'.');break}
    case'attente-renoncer':{const p=attenteDe(S,moi);if(p)demander('Laisser partir '+p.nom+' ?','La place en attente se libère. La somme payée n\'est pas rendue.','Le laisser partir',()=>{informer('Au revoir',renoncerAttente(S,moi));sauver();rendre()});break}
    case'fm':filtrer(v);break;
    case'reglages':vue='club';sous.club='options';fiche=null;clubVu=null;window.scrollTo(0,0);break;
    case'clubOuv':{const m=moiT(),ouvD=clubOuv===null&&!m.staff[v]&&v===ROLE_IDS.find(x=>!m.staff[x]);clubOuv=(clubOuv===v||ouvD)?'':v;break} /* 21/12 : le poste ouvert d'office se referme au premier toucher (avant : il fallait toucher deux fois) */
    case'sous':{mcSel=null;elVu=null;const[a,b2]=v.split(':');sous[a]=b2;if(['vestiaire','club','ligue'].includes(a)&&vue!==a){vue=a;fiche=null;clubVu=null;offre=null} /* 19/12 : un sous-onglet mène toujours à son écran (Joueurs depuis Recruter) */if(v==='vestiaire:equipe')mission.equipe=true;window.scrollTo(0,0);break}
    case'guide':guide=v||true;Son.jouer('carte');break;
    case'fermer-guide':guide=false;break;
    case'prono':prono=true;mission.chances=true;guide=false;Son.jouer('carte');break;
    case'fermer-prono':prono=false;break;
    case'levier':{const l=leviersCache.r&&leviersCache.r.leviers[Number(v)];if(l&&l.app){if(l.app.compo)choisirTitulaires(moiT());else Object.assign(S.choix,l.app);if(S.choix.pot&&(moiT().or<coutPot(moiT(),S)||huissiers(S)))S.choix.pot=false;Son.jouer('bascule')}break}
    case'tuto':if(v==='suiv')tutoAller(tuto+1);else if(v==='prec')tutoAller(tuto-1);else if(v==='go'){guide=false;tutoAller(0)}else tutoAller(-1);return true;
    case'labo-pacte':{const g=G(S,moiT());if(g.pacteChaos&&!g.pacteChaos.fait){informer('Déjà là','Le pacte vous attend sur l\'écran du match.','refus');break}g.pacteChaos={propose:true,saison:S.saison,jour:S.jour||0};sauver();vue='vestiaire';sous.vestiaire='match';informer('Une odeur de soufre…','Le pacte vous attend sur l\'écran du match.');break}
    case'labo-barnabus':{const moi=moiT(),e=EVTS.barnabus.cree(S,moi);if(!e){informer('Déjà là','Barnabus joue déjà.','refus');break}G(S,moi).evt=Object.assign({k:'barnabus',titre:EVTS.barnabus.titre},e);sauver();informer('Barnabus arrive','Sa proposition vous attend dans le Vestiaire.');break}
    case'labo-leg':{const L=LEG_AMIS.find(x=>x.id===v);if(!L)break;if(S.teams.some(t=>t.joueurs.some(p=>p.leg===L.id&&!p.mort))){informer('Déjà là',esc(L.nom)+' joue déjà dans la ligue.','refus');break}
      const p=creerLegende(S,L);p.perso=true;S.evt={k:'invite',titre:'Une légende frappe à la porte',p,cout:0,texte:p.nom+' a entendu parler de votre club. '+L.bio,oui:"L'accueillir",non:'Refuser',perso:true};vue='vestiaire';sous.vestiaire='match';informer('Rebondissement envoyé','Allez voir le Vestiaire.');break}
    case'defiH':{const d=defiHonneur();if(d&&d.etat==='propose'){d.etat=v==='releve'?'releve':'decline';sauver()}Son.jouer(v==='releve'?'fanfare':'clic');break}
    case'completer':{const a=idsTit(moi);completerEquipe(moi);compoMsg=idsTit(moi)!==a?'Équipe complétée par le coach.':'Rien à compléter : vos titulaires sont là.';if(vue==='vestiaire'&&sous.vestiaire==='match'&&!(typeof terrainActif==='function'&&terrainActif())){mUI.etape='compo';mUI.plan=false;etapeVisee='compo'}Son.jouer('bascule');break} /* 21/12 : le bouton répond toujours */
    case'auto':{const a=idsTit(moi);choisirTitulaires(moi);moi.ordreLibre=false;compoMsg=idsTit(moi)!==a?'La compo du coach est en place.':'C\'était déjà la compo du coach.';Son.jouer('bascule');break}
    case'tourner':{const L=faireTourner(moi);compoMsg=L.length?L.map(([p,q])=>esc(q.nom.split(' ')[0])+' remplace '+esc(p.nom.split(' ')[0])).join(', ')+'.':'';Son.jouer('bascule');sauver();break}
    case'coach':{choisirTitulaires(moi);faireTourner(moi);if(G(S,moi).entrMode==='prog')entrSelonMode(S,moi);else{moi.joueurs.forEach(p=>{if(!p.temp)p.entr=p.forme<55?'repos':conseilEntr(p)});G(S,moi).entrMode='conseil'}
      const cc=conseilCoach();Object.assign(S.choix,{consigne:cc.consigne,tactique:cc.tactique,pot:false,marque:null,ordres:{}});S.compoCoach=idsTit(moi); /* LABO 10/10 (t6) : le coach automatique reconnaît sa compo et continue à composer */if(!S.enLigue&&!S.multi){S.coachAuto=true;S.coachJ=cleCoach()} /* LABO 10/10 (t3) : branché sur reglagesConseilles (moteur) */
      coachFait='Titulaires choisis, entraînement réglé (repos pour les fatigués), consigne '+S.choix.consigne+(cc.pqC?' ('+cc.pqC+')':'')+', plan '+TACTIQUES[S.choix.tactique].nom.toLowerCase()+(cc.pqT?' ('+cc.pqT+')':'')+'. '+(S.coachAuto&&!S.enLigue?'Le coach réglera plan et consigne à chaque match tant que vous n\'y touchez pas.':'Vous pouvez tout retoucher.');Son.jouer('bascule');sauver();break}
    case'prime':{const x=trouver(id);demander('Mettre sa tête à prix ?',(x?esc(x.p.nom)+' : ':'')+v+' po pour le club qui le blessera dans les trois prochaines journées. Sans résultat, la prime vous revient moins 20 % de frais. L\'avis est public, mais votre nom reste secret.','Payer '+v+' po',()=>{const r=poserPrime(S,null,id,+v);if(r)informer('Impossible',esc(r),'refus');else{Son.jouer('piece');sauver();rendre()}});break}
    case'prestJ':prestJ=prestJ===id?null:id;break;
    case'prestige':{const e=acheterPrestige(S,moi,{o:v,nom:prestNom(),id:prestJ});if(e)informer('Pas encore',esc(e),'refus');else{sauver();prestFait(v)}break}
    case'stade':{const B=STADE[v],n=nivStade(moi,v);demander('Construire : '+B.niv[n+1]+' ?',esc(B.effet(n+1))+'. Coût : <b>'+B.cout[n]+' po</b>, définitif.','Payer '+B.cout[n]+' po',()=>{const r=ameliorerStade(S,v);if(r)informer('Travaux impossibles',esc(r),'refus');else{Son.jouer('piece');informer('Travaux terminés',esc(B.niv[n+1])+' est prêt'+(v==='tribunes'||v==='buvette'?'e':'')+'. '+esc(B.effet(n+1))+'.','fanfare')}});break}
    case'arrivee':{const a=S.inter.arrivees[id];if(!a)break;const oui=v==='1';
      const go=()=>{const r=reponseArrivee(S,id,oui);if(r)informer(oui||a.k==='depart'?'C\'est réglé':'Refus',esc(r),oui?'piece':'refus')};
      if(oui||a.k==='depart')demander(a.k==='depart'?(oui?'Laisser partir '+a.p.nom+' ?':'Retenir '+a.p.nom+' ?'):'Engager '+a.p.nom+' ?',a.k==='depart'?(oui?'Il quitte le club définitivement. Vous recevez '+a.indem+' po.':'Il reste, mais commencera la saison fatigué et grognon.'):(a.prime?'Prime : <b>'+a.prime+' po</b>. ':'')+''+(a.p.sexe==='f'?'Elle':'Il')+' arrive tout de suite dans votre effectif.',oui?'Confirmer':'Le retenir',go);else go();break}
    case'bonus':{const r=utiliserBonus(S,v);informer('Le sac de bonus',esc(r.erreur||r.msg),r.erreur?'carte':'piece');preparerOpts();break}
    case'acheterBonus':{const r=acheterBonus(S);informer('Le colporteur de minuit',esc(r.erreur||r.msg),r.erreur?'carte':'piece');break}
    case'vest':{const r=resoudreVestiaire(S,v);if(r)informer('Dans le vestiaire',esc(r),'piece');preparerOpts();break}
    case'laboHapp':{S.laboHapp=true;essaisTaverne(S);if(!S.loi&&!S.loisChoix)tirerLois(S);if(S.coupe&&!S.coupe.tours.length&&!S.coupe.invites.some(T=>T.gloires)){const k=S.coupe.invites.length-1;S.coupe.invites[k]=equipeGloires(S,S.coupe.invites[k].id)}informer('Labo','Les happenings sont actifs dès maintenant : choisissez la loi de la saison dans le vestiaire. Les Vieilles Gloires sont invitées à la coupe.','piece');break}
    case'loi':{const r=choisirLoi(S,v);if(r)informer('Loi de la saison',esc(r),'piece');break}
    case'defiSaison':{const r=choisirDefi(S,v);if(r)informer('Défi de la saison',esc(r),'piece');break}
    case'ambition':{const r=choisirAmbition(S,v);if(r)informer('Ambition',esc(r),'piece');break}
    case'mise':{const r=choisirMise(S,v);if(r)informer('La mise',esc(r),'piece');break}
    case'dynastie':demander('Fonder une nouvelle dynastie ?','Votre club actuel reste sauvegardé. Vous repartez en quatrième division avec un nouveau club, mais pas les mains vides : votre musée vous suit, votre plus grand joueur devient votre préparateur, et vous recevez 40 po de plus.','Fonder',()=>{const moi=moiT();const best=moi.joueurs.filter(p=>!p.mort).sort((a,b)=>valeur(b)-valeur(a))[0];HERITAGE={club:moi.nom,court:moi.court,musee:(S.musee||[]).slice(),retires:(S.retires||[]).slice(),records:S.records||null,ancien:best?best.nom:null,titres:S.titresD1||0};quitterPartie();ecran='nouvelle';rendre()});break;
    case'evt':{const r=resoudreEvenement(S,v==='1');if(r)informer(v==='1'?'C\'est fait':'Rebondissement',esc(r),'piece');else Son.jouer('refus');preparerOpts();break}
    case'banque':demander('Emprunter '+PRET.montant+' po ?','La ligue vous avance '+PRET.montant+' po tout de suite, sans intérêts. Vous remboursez '+PRET.parVictoire+' po après chaque victoire, et rien après un nul ou une défaite. Un seul prêt par saison.','Emprunter',()=>{if(emprunter(S))Son.jouer('piece')});break;
    case'theme':appliquerTheme(v);break;
    case'sponsor':{const s=sponsorDe(v);demander('Signer avec '+s.nom+' ?',esc(s.desc)+' Le contrat court jusqu\'à la fin de la saison, sans retour possible.','Signer',()=>{S.sponsor=v;Son.jouer('piece')});break}
    case'conseilsLu':try{localStorage.setItem(cleConseils(),'1')}catch(e){}break;
    case'carnetLu':try{localStorage.setItem('wb-carnet',signCarnet())}catch(e){}break;
    case'embaucher':{const c=S.candidats[v][id];if(!c)break;const cur=moi.staff[v];
      demander('Embaucher '+c.nom+' ?',ROLES[v].nom+' '+NIV[c.niv].toLowerCase()+'. Prime d\'embauche : <b>'+c.prime+' po</b>, puis '+c.sal+' po par match.'+(cur?' Il remplace '+esc(cur.nom)+', qui part sans indemnité.':''),'Embaucher pour '+c.prime+' po',()=>{
        if(moi.or>=c.prime&&!huissiers(S)){moi.or-=c.prime;moi.staff[v]=c;S.candidats[v]=S.candidats[v].filter(x=>x!==c);if(v==='chin')S.marche=nouveauMarche(S);if(v==='strat'){S.rapport=null;preparerRapport(S,moi)} /* 27/12 : le nouveau stratège rend son rapport ; la journée n'est plus préparée une seconde fois (un stage ou un congé s'abrégeait) */Son.jouer('piece')}});break}
    case'licencier':{const c=moi.staff[v];if(c)demander('Renvoyer '+c.nom+' ?','Le poste de '+ROLES[v].nom.toLowerCase()+' restera vacant. Vous économisez '+c.sal+' po par match.','Renvoyer',()=>{delete moi.staff[v];if(v==='strat')S.rapport=null});break}
    case'lister':{const pL=moi.joueurs.find(x=>x.id===id);if(pL&&tropRecent(pL))break;const i=moi.liste.indexOf(id);if(i>=0)moi.liste.splice(i,1);else moi.liste.push(id);S.inter.recues=S.inter.recues.filter(o=>o.veut!==id);break}
    case'ecouter':{const l=offresRecues(S);S.inter.ecoute=true;Son.jouer(l.length?'piece':'refus');break}
    case'accepter-offre':{const o=S.inter.recues[Number(v)];if(!o)break;const p=moi.joueurs.find(x=>x.id===o.veut);const q=o.donne?S.teams[o.de].joueurs.find(x=>x.id===o.donne):null;
      demander('Céder '+p.nom+' ?','À '+esc(o.club)+' contre '+(q?esc(q.nom)+(o.po?' et '+o.po+' po':''):o.po+' po')+'. Échange définitif.','Accepter l\'échange',()=>{const err=accepterOffre(S,Number(v));if(err)informer('Échange impossible',esc(err),'refus');else Son.jouer('piece')});break}
    case'refuser-offre':S.inter.recues.splice(Number(v),1);Son.jouer('refus');break;
    case'offre':offre={cible:id,donne:[],po:0,rep:null};fiche=null;break;
    case'offre-donne':{const i=offre.donne.indexOf(id);if(i>=0)offre.donne.splice(i,1);else offre.donne.push(id);offre.rep=null;break}
    case'offre-po':offre.po=clamp(offre.po+Number(v),-50,Math.max(0,moi.or));offre.rep=null;break;
    case'offre-proposer':{const rep=proposerEchange(S,offre.cible,offre.donne,offre.po);offre.rep=rep;
      if(rep.statut==='oui'){const o=offre;const cible=trouver(o.cible).p;demander('Conclure l\'échange ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et '):'rien')+(o.po?(o.po>0?' et '+o.po+' po':', en recevant '+(-o.po)+' po'):'')+'. C\'est définitif.','Conclure',()=>{executerEchange(S,o.cible,o.donne,o.po);offre=null;Son.jouer('piece')})}
      else Son.jouer(rep.statut==='contre'?'carte':'refus');break}
    case'offre-contre':{const o=offre;const po=o.rep.po;const cible=trouver(o.cible).p;
      if(po>moi.or){informer('Caisse insuffisante','Il vous faudrait '+po+' po.','refus');break}
      demander('Accepter la contre-offre ?','Vous recevez <b>'+esc(cible.nom)+'</b> contre '+(o.donne.length?o.donne.map(i=>esc(trouver(i).p.nom)).join(' et ')+' et ':'')+po+' po. C\'est définitif.','Conclure',()=>{executerEchange(S,o.cible,o.donne,po);offre=null;Son.jouer('piece')});break}
    case'legende':legVue=v;Son.jouer('carte');break;
    case'logo':try{localStorage.setItem('woodbowl-logo',v)}catch(e){}Son.jouer('bascule');break;
    case'ecran':ecran=v;importErreur='';window.scrollTo(0,0);break;
    case'ouvrir':if(!ouvrirPartie(v))informer('Sauvegarde illisible','Cette équipe n\'a pas pu être chargée.','refus');else{Son.jouer('fanfare');Son.ambiance(AMB.vestiaire)}window.scrollTo(0,0);break;
    case'titre':quitterPartie();Son.ambiance('titre');window.scrollTo(0,0);break;
    case'exporter':exporterPartie(v);Son.jouer('piece');break;
    case'suppr':{const r=(lireIndex()||[]).find(x=>x.id===v);if(!r)break;demander('Supprimer '+r.nom+' ?','Le club, ses joueurs, ses gazettes et son mur des légendes seront effacés de cet appareil. Pensez à l\'exporter avant si vous voulez le garder.','Supprimer',()=>{supprimerPartie(v);if(partieId===v){S=null;partieId=null;ecran='solo'}});break}
    case'tuto-raz':try{localStorage.removeItem('woodbowl-tuto')}catch(e){}informer('C\'est noté','La visite guidée se lancera quand vous fonderez votre prochain club. Dans une partie en cours, touchez « ? » puis « Revoir la visite guidée ».');break;
    default:return false;
  }
  return true;
}
/* LABO : glisser un joueur du terrain au banc (et inversement), au doigt comme à la souris */
let drag=null,dragFini=0,compoMsg='',annulCompo=null,flashJ=[];
/* une photo de la composition, pour pouvoir annuler le dernier changement */
const photoCompo=()=>{const m=S&&moiT();return m?m.joueurs.map(p=>[p.id,!!p.titulaire,!!p.auBanc,!!p.reserve]).concat([['cap',m.brassard==null?null:m.brassard,!!m.brasChoisi]]):null}; /* 21/12 : le brassard aussi */
/* 21/12 : le capitaine (ou, s'il n'est pas sur la feuille, le vice-capitaine) en tête de la liste du terrain */
function enTeteCapitaine(L,T){const B=brasAffiche(T),i=L.findIndex(p=>p.id===B.c),j=i>=0?i:L.findIndex(p=>p.id===B.v);if(j>0)L.unshift(L.splice(j,1)[0]);return L}
function suivreCompo(avant){const apres=photoCompo();if(!avant||JSON.stringify(avant)===JSON.stringify(apres))return;annulCompo=avant;
  flashJ=apres.filter((x,i)=>{const y=avant.find(z=>z[0]===x[0]);return y&&(y[1]!==x[1]||avant.indexOf(y)!==i)}).map(x=>x[0])}
function annulerCompo(){const m=moiT(),A=annulCompo;if(!A)return;annulCompo=null;const byId=Object.fromEntries(m.joueurs.map(p=>[p.id,p]));{const c=A.find(x=>x[0]==='cap');if(c){m.brassard=c[1];m.brasChoisi=c[2]}}
  const L=A.map(([id,t,b,r])=>{const p=byId[id];if(!p)return null;p.titulaire=t;if(b)p.auBanc=true;else delete p.auBanc;if(r)p.reserve=true;else delete p.reserve;return p}).filter(Boolean);
  m.joueurs.forEach(p=>{if(!L.includes(p))L.push(p)});m.joueurs.length=0;L.forEach(p=>m.joueurs.push(p));selJ=null}
/* 17/12 : la réserve (4 au plus) et le banc (4 au plus) */
function mettreReserve(T,p){if(!p||p.temp||p.pret||p.mercenaire||p.krom||(p.reserve&&!p.titulaire))return false;
  if(T.joueurs.filter(x=>x.reserve&&!x.titulaire).length>=RESERVE_MAX){compoMsg='Réserve complète ('+RESERVE_MAX+' au plus) : remontez d\'abord un joueur au banc.';return false}
  p.titulaire=false;delete p.auBanc;p.reserve=true;return true}
function sortirReserve(T,p){if(!p||!p.reserve)return false;
  if(dispo(p)&&bancPris(T)>=BANC_MAX){compoMsg='Banc complet ('+BANC_MAX+' au plus) : glissez ce joueur sur un remplaçant pour les échanger, ou descendez-en un en réserve.';return false}
  delete p.reserve;const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.push(p);return true}
function mettreBanc(T,p){if(!p||!p.titulaire)return false;p.titulaire=false;p.auBanc=true;const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.push(p);return true}
function mettreJeu(T,p){if(!p||!dispo(p)||p.titulaire)return false;
  if(!tientDans(T.joueurs.filter(x=>dispo(x)&&x.titulaire),p)){compoMsg='Plus de place sur le terrain : glissez-le sur celui qu\'il doit remplacer, ou sortez-en un d\'abord (▼).';return false}
  p.titulaire=true;delete p.auBanc;delete p.reserve;return true}
function placerAvant(T,p,c){const i=T.joueurs.indexOf(p);T.joueurs.splice(i,1);T.joueurs.splice(T.joueurs.indexOf(c),0,p);return true}
const versBanc=mettreBanc;
function cibleSous(x,y,tous){const el=document.elementFromPoint(x,y);if(!el)return null;
  const r=el.closest('.compo-liste .rj[data-id]');if(r&&(tous||!r.classList.contains('out')))return{type:'ligne',el:r,id:+r.dataset.id,zone:r.dataset.zone};
  const z=el.closest('.zone-jeu,.zone-banc,.zone-reserve');if(z)return{type:z.classList.contains('zone-jeu')?'jeu':z.classList.contains('zone-reserve')?'reserve':'banc',el:z};return null}
/* 27/12 (Juju : « qu'on puisse vraiment déplacer les joueurs au doigt : un appui long en restant appuyé ») : DÉPLACER DANS EFFECTIF.
   - au doigt : appui long (APPUI_LONG) n'importe où sur la ligne, elle se soulève et suit le doigt ; bouger avant = la page défile comme d'habitude ;
     la poignée ⠿ se prend tout de suite. À la souris : simple glisser, partout sur la ligne.
   - lâcher sur un joueur d'une autre zone = échange ; sur la zone = il y va ; zone pleine = échange avec le joueur le plus proche du doigt (il s'allume avant de lâcher).
   - toucher-toucher : la flèche ▲ ▼ sans place libre PREND le joueur (mcSel, le même que sur le terrain), on touche ensuite l'autre. */
const APPUI_LONG=300;
/* x (pris dans la zone zx) peut-il s'échanger avec p (zone z) ? Un blessé n'entre jamais en jeu ; deux joueurs de la même zone n'ont rien à échanger */
function mcPossible(sel,p,z){const x=moiT().joueurs.find(q=>q.id===sel.id);if(!x||x===p||sel.z===z||p.pret||p.krom||p.mercenaire)return false;return(z!=='jeu'||dispo(x))&&(sel.z!=='jeu'||dispo(p))}
function zonePleine(moi,z){const Z=zonesMini(moi);return z==='jeu'?places(moi.joueurs.filter(p=>dispo(p)&&p.titulaire&&!p.temp))>=NB_TIT-EPS_PL:z==='banc'?Z.nBanc>=BANC_MAX:Z.reserve.length>=RESERVE_MAX}
/* où tombe le joueur glissé : une ligne (échange), une zone (place libre), ou la ligne la plus proche si la zone est pleine */
function cibleCompo(x,y,d){const moi=moiT(),c=cibleSous(x,y,true);if(!c)return null;const z=c.type==='ligne'?c.zone:c.type,sel={id:d.id,z:d.zone};
  if(z===d.zone)return c;
  if(c.type==='ligne'){const p=moi.joueurs.find(q=>q.id===c.id);if(p&&mcPossible(sel,p,z))return c}
  const p0=moi.joueurs.find(q=>q.id===d.id);if(z==='jeu'&&p0&&!dispo(p0))return{type:'jeu',el:c.el.closest('.zone')||c.el,non:true};
  const el=document.querySelector('.compo-liste .zone-'+z);if(!el)return null;if(!zonePleine(moi,z))return{type:z,el};
  let m=null,dm=1e9;el.querySelectorAll('.rj[data-id]').forEach(e=>{const p=moi.joueurs.find(q=>q.id===+e.dataset.id);if(!p||!mcPossible(sel,p,z))return;const r=e.getBoundingClientRect(),k=Math.abs(r.top+r.height/2-y);if(k<dm){dm=k;m=e}});
  return m?{type:'ligne',el:m,id:+m.dataset.id,zone:z}:{type:z,el,non:true}}
document.addEventListener('pointerdown',ev=>{if(drag||ev.button>0||!ev.isPrimary)return;const r=ev.target.closest&&ev.target.closest('.compo-liste .rj[data-id]');if(!r)return;
  const h=ev.target.closest('.poignee');if(r.querySelector('.poignee.vide'))return;
  const d=drag={id:+r.dataset.id,x0:ev.clientX,y0:ev.clientY,x:ev.clientX,y:ev.clientY,src:r,zone:r.dataset.zone,actif:false,pid:ev.pointerId,doigt:ev.pointerType!=='mouse',poignee:!!h};
  if(d.doigt)d.t=setTimeout(()=>{if(drag===d&&!d.actif)souleverLigne(d)},h?120:APPUI_LONG)});
function souleverLigne(d){if(!d.src.isConnected){drag=null;return}d.actif=true;clearTimeout(d.t);const R=d.src.getBoundingClientRect();d.dy=d.y0-R.top;mcSel=null;try{cacherBulle()}catch(e){}
  const g=d.src.cloneNode(true);g.classList.add('fantome-ligne');g.classList.remove('pris','offert','muet');g.style.width=R.width+'px';if(d.src.closest('.trois'))g.classList.add('trois');document.body.appendChild(g);d.g=g;d.gx=R.left;
  d.src.classList.add('glisse');document.body.classList.add('en-glisse');vibrer(20);Son.jouer('prise');suivreLigne(d);
  /* près des bords, la page défile toute seule tant que le doigt y reste */
  const pas=()=>{if(drag!==d)return;const v=d.y<80?-7:d.y>innerHeight-150?7:0;if(v&&Math.abs(d.y-d.y0)>10){const s0=scrollY;window.scrollBy(0,v);if(scrollY!==s0)viserLigne(d)}requestAnimationFrame(pas)};requestAnimationFrame(pas)}
function suivreLigne(d){d.g.style.transform='translate('+d.gx+'px,'+(d.y-d.dy)+'px) scale(1.02)'}
function viserLigne(d){const c=cibleCompo(d.x,d.y,d);document.querySelectorAll('.compo-liste .cible,.compo-liste .refus').forEach(e=>e.classList.remove('cible','refus'));
  /* même liste : les autres joueurs s'écartent en direct pour lui faire de la place */
  if(c&&c.type==='ligne'&&c.zone===d.zone){d.vise=null;if(c.id===d.id)return;const R=c.el.getBoundingClientRect(),apres=d.y>R.top+R.height/2;
    const deja=apres?c.el.nextElementSibling===d.src:c.el.previousElementSibling===d.src;if(!deja){glisserDOM(d.src,c.el,apres);d.reord=true}return}
  if(c&&!(c.type===d.zone)){c.el.classList.add(c.non?'refus':'cible');if(d.vise!==c.el){d.vise=c.el;if(!c.non)vibrer(5)}}else d.vise=null}
document.addEventListener('pointermove',ev=>{const d=drag;if(!d||ev.pointerId!==d.pid)return;d.x=ev.clientX;d.y=ev.clientY;const n=Math.hypot(d.x-d.x0,d.y-d.y0);
  if(!d.actif){if(d.doigt&&!d.poignee){if(n>10){clearTimeout(d.t);drag=null}return} /* le doigt bouge avant l'appui long : c'est un défilement */
    if(n<6)return;souleverLigne(d)}
  ev.preventDefault();suivreLigne(d);viserLigne(d)},{passive:false});
/* ligne soulevée : le doigt ne fait plus défiler la page ; ni menu du téléphone, ni image emportée par le navigateur */
document.addEventListener('touchmove',ev=>{if(drag&&drag.actif&&ev.cancelable)ev.preventDefault()},{passive:false});
document.addEventListener('contextmenu',ev=>{if(drag&&drag.doigt||ev.target.closest&&ev.target.closest('.compo-liste .rj[data-id]')&&matchMedia('(pointer:coarse)').matches)ev.preventDefault()});
document.addEventListener('dragstart',ev=>{if(ev.target.closest&&ev.target.closest('.compo-liste .rj'))ev.preventDefault()});
/* un joueur est pris (flèche sans place libre) : toucher une autre ligne, n'importe où, les échange ; le retoucher le lâche */
document.addEventListener('click',ev=>{if(!mcSel||!S||vue!=='vestiaire'||sous.vestiaire!=='equipe'||Date.now()-dragFini<150)return;const r=ev.target.closest&&ev.target.closest('.compo-liste .rj[data-id]');if(!r)return;
  ev.stopPropagation();ev.preventDefault();toucherLigne(+r.dataset.id,r.dataset.zone);if(S)sauver();rendre()},true);
function toucherLigne(id,z){const a=mcSel,p=moiT().joueurs.find(x=>x.id===id);if(a.id===id){mcSel=null;Son.jouer('clic');return}
  if(a.z===z){mcSel={id,z};Son.jouer('prise');return}
  if(!mcEchanger(a,{id,z})){Son.jouer('refus');return}mcSel=null}
function prendreLigne(id,z){mcSel={id,z};Son.jouer('prise');vibrer(8)}
/* déplace la ligne dans la page et fait glisser les voisines vers leur nouvelle place */
function glisserDOM(src,cible,apres){const z=src.parentNode,L=[...z.querySelectorAll('.rj[data-id]')].filter(e=>e!==src),av=new Map(L.map(e=>[e,e.getBoundingClientRect().top]));
  if(apres)cible.after(src);else cible.before(src);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  L.forEach(e=>{const d=av.get(e)-e.getBoundingClientRect().top;if(!d)return;e.style.transition='none';e.style.transform='translateY('+d+'px)';e.offsetHeight;e.style.transition='transform .18s ease';e.style.transform=''})}
/* nouvel ordre d'une liste, lu dans la page : les joueurs reprennent les mêmes cases du club, dans ce nouvel ordre */
function ordreDepuisDOM(T,src){const ids=[...src.parentNode.querySelectorAll('.rj[data-id]:not(.out)')].map(e=>+e.dataset.id),P=ids.map(id=>T.joueurs.find(p=>p.id===id)).filter(Boolean);
  const pos=P.map(p=>T.joueurs.indexOf(p)).sort((a,b)=>a-b);pos.forEach((i,k)=>{T.joueurs[i]=P[k]});return P.length>1}
function deposer(id,zone,c){const moi=moiT(),p=moi.joueurs.find(x=>x.id===id);if(!p||!c)return false;
  if(c.type==='ligne'){const q=moi.joueurs.find(x=>x.id===c.id);if(!q||q===p)return false;
    if(c.zone!==zone){echangerJ(moi,p,q);return true}
    if(zone==='banc')return placerAvant(moi,p,q);return false}
  if(c.type==='banc'&&zone==='jeu')return mettreBanc(moi,p);
  if(c.type==='jeu'&&(zone==='banc'||zone==='reserve'))return mettreJeu(moi,p);
  if(c.type==='reserve'&&zone!=='reserve')return mettreReserve(moi,p); /* 17/12 */
  if(c.type==='banc'&&zone==='reserve')return sortirReserve(moi,p);return false}
function finGlisse(ev){const d=drag;if(!d||ev.pointerId!==d.pid)return;drag=null;clearTimeout(d.t);if(!d.actif)return;
  d.g.remove();document.body.classList.remove('en-glisse');dragFini=Date.now();const avant=photoCompo(),m=moiT();
  const c=ev.type==='pointerup'?cibleCompo(ev.clientX,ev.clientY,d):null,z=c&&(c.type==='ligne'?c.zone:c.type);let ok=false;
  if(d.reord&&ev.type==='pointerup'&&(!c||z===d.zone)){ok=ordreDepuisDOM(m,d.src);if(ok&&d.zone==='jeu'){m.ordreLibre=true;
    const t=d.src.parentNode&&d.src.parentNode.querySelector('.rj[data-id]:not(.out)'),id0=t?+t.dataset.id:null;if(id0!=null&&id0!==m.brassard)brasNommer(m,id0)}} /* 21/12 : en tête de la liste = le brassard */
  else if(c&&z!==d.zone){if(mcEchanger({id:d.id,z:d.zone},c.type==='ligne'?{id:c.id,z}:{id:null,z})){if(S)sauverTot();rendre();return}
    if(c.non&&!compoMsg)compoMsg='Pas de place : personne ici ne peut s\'échanger avec lui.'}
  if(ok){Son.jouer('confirme');S.coachAuto=false}suivreCompo(avant);if(S)sauver();rendre()}
document.addEventListener('pointerup',finGlisse);document.addEventListener('pointercancel',finGlisse);
document.addEventListener('click',ev=>{if(Date.now()-dragFini<150){dragFini=0;ev.stopPropagation();ev.preventDefault()}},true);
document.addEventListener('click',ev=>{
  const a=ev.target.closest('[data-aide]');
  /* 15/12 : un bouton placé dans une zone d'aide reste un bouton (avant, le clic ouvrait la bulle d'aide à la place) */
  const bIn=ev.target.closest('[data-act]');
  if(a&&!a.closest('[data-act]:not(.voile)')&& /* 01/01 : dans une fenêtre (son voile est un bouton « fermer »), les « ? » ne s'ouvraient pas au doigt */!(bIn&&a.contains(bIn))){const meme=bulle&&bulle._de===a;if(meme&&matchMedia('(hover:hover)').matches)return;cacherBulle();if(!meme){montrerBulle(a);bulle._de=a;Son.toucher();Son.jouer('clic')}return}
  cacherBulle();
  const b=ev.target.closest('[data-act]');if(!b||b.tagName==='SELECT')return;
  const premier=!Son.actif();Son.toucher();
  if(b.tagName==='INPUT'&&b.type==='checkbox'){/* la case se coche d'elle-même */}
  const compoAct=['titulaire','auto','selJ'].includes(b.dataset.act)&&S,avantC=compoAct?photoCompo():null;flashJ=[];
  const fait=action(b,ev);if(fait===false)return;if(compoAct)suivreCompo(avantC);
  if(!['disque','oui','son','clicSon','jouer','acheter','embaucher','sponsor','renvoyer','licencier','lancer','raz','soigner','accepter-offre','refuser-offre','offre-proposer','offre-contre','ecouter','fiche','club','numero','creer','pot','pageG','gzPas','jtJ','selJ','basculeJ','compoLacher','mcJ','mcVide','trLev','trJ','trAdv','trFiche','trViser','trMarquer','flMode','flMoi','flAdv','flBanc'].includes(b.dataset.act))Son.jouer(b.dataset.act==='titulaire'||b.dataset.act==='entr'?'bascule':'clic');
  if(premier)Son.ambiance(S?AMB[vue]:'titre');
  if(S)sauverTot();
  rendre();
});
document.addEventListener('change',ev=>{
  const b=ev.target;
  if(b.dataset.act==='importer'&&b.files&&b.files[0]){importerFichier(b.files[0]);return}
  if(b.dataset.act==='calClub'&&S){calClub=Number(b.value);Son.toucher();rendre();return}
  if(b.dataset.act==='numeroSel'&&S){numero=Number(b.value);pageG=0;ueFen=null;Son.toucher();Son.jouer('journal');rendre();return}
  if(b.dataset.act==='ordre'&&S){const O=S.choix.ordres||(S.choix.ordres={});const id=b.dataset.id;if(!b.value)delete O[id];else donnerMission(S.choix,id,b.value[0]==='c'?'cible':'garde',Number(b.value.slice(2)));Son.toucher();Son.jouer('bascule');sauverTot();rendre();return}
  if(b.dataset.act==='chine-p'){chineP=b.value;if(chineP==='Pilier')chineR='';Son.toucher();rendre();return}
  if(b.dataset.act==='chine-r'){chineR=b.value;Son.toucher();return}
  if(b.dataset.act==='mt'&&S){const M=S.choix.mt||(S.choix.mt={});if(b.value)M[b.dataset.v]=b.value;else delete M[b.dataset.v];Son.toucher();Son.jouer('bascule');sauverTot();rendre();return}
  if(b.dataset.act==='perm'&&S){const P=Object.assign({regles:[],rotation:true},S.permanentes||{}),k=b.dataset.v,v=b.value;P.regles=(P.regles||[]).slice();
    if(k==='plan')P.plan=v||null;else if(k==='consigne')P.consigne=v||null;else if(k==='rotation')P.rotation=v!=='0';
    else{const i=+k.slice(-1),c=k.slice(0,-1);const R0=[0,1,2].map(j=>Object.assign({},P.regles[j]||{}));R0[i][c]=v||undefined;P.regles=R0.filter(x=>x.si&&x.alors)
      .concat(R0.filter(x=>!(x.si&&x.alors)&&(x.si||x.alors)));P.regles=P.regles.slice(0,3)}
    S.permanentes=P;Son.toucher();Son.jouer('bascule');sauverTot();rendre();return} /* 18/12 : consignes permanentes */
  if(b.dataset.act==='marqueur'&&S){S.choix.marqueur=b.value?Number(b.value):null;if(S.choix.marqueur&&S.choix.marque)donnerMission(S.choix,S.choix.marqueur,'marque',S.choix.marque);Son.toucher();Son.jouer('bascule');sauverTot();rendre();return}
  if(b.dataset.act!=='marque'||!S)return;
  S.choix.marque=b.value?Number(b.value):null;Son.toucher();Son.jouer('bascule');sauverTot();rendre();
});
document.addEventListener('mouseover',e=>{if(!matchMedia('(hover:hover)').matches)return;const a=e.target.closest('[data-aide]');if(a){if(!bulle||bulle._de!==a){montrerBulle(a);bulle._de=a}}else if(bulle)cacherBulle()});
addEventListener('scroll',cacherBulle,{passive:true});
/* la musique démarre au tout premier toucher, où qu'il soit (les navigateurs l'exigent) */
['pointerup','keydown'].forEach(t=>document.addEventListener(t,function lancer(){if(Son.actif())return;Son.toucher();Son.ambiance(S?AMB[vue]:'titre')},{capture:true}));
/* gazette : on tourne les pages d'un glissement du doigt, ou avec les flèches du clavier */
let glisse=null;
document.addEventListener('touchstart',e=>{const t=e.target.closest&&e.target.closest('.gazette.pages');glisse=t&&!gzJournal()&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}:null},{passive:true});
document.addEventListener('touchend',e=>{if(!glisse||!S||vue!=='gazette')return;const c=e.changedTouches[0],dx=c.clientX-glisse.x,dy=c.clientY-glisse.y;const g0=glisse;glisse=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4&&Date.now()-g0.t<700)tournerPage(pageG+(dx<0?1:-1),true)},{passive:true});
document.addEventListener('keydown',e=>{if(!S||vue!=='gazette'||tuto>=0||guide||prono||fiche!==null||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')gzPas(1,true);else if(e.key==='ArrowLeft')gzPas(-1,true)});
document.addEventListener('keydown',e=>{if(tuto>=0&&e.key==='Escape'){tutoAller(-1);return}if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.aide){montrerBulle(e.target);bulle._de=e.target;return}if(e.key!=='Escape')return;if(confirmation)confirmation=null;else if(message)message=null;else if(ueFenVue())ueFen=null;else if(medVu!==null)medVu=null;else if(stageVu!==null)stageVu=null;else if(dangerVu!==null)dangerVu=null;else if(guide)guide=false;else if(carnetVu)carnetVu=false;else if(offre)offre=null;else if(fiche!==null)fiche=null;else if(clubVu!==null)clubVu=null;else if(courrierVu)fermerCourrier();else if(typeof atSurEcran==='function'&&entrProtChoix&&atSurEcran())entrProtChoix=false;else if(typeof trFenOuverte==='function'&&trFenOuverte())trFermer();else return;rendre()});

/* Le geste « retour » du téléphone ne fait plus sortir de l'appli : il ferme ce qui est ouvert (fiche, message, écran de menu), sinon il ne fait rien. */
function retourArriere(){
  if(confirmation)confirmation=null;else if(message)message=null;else if(ueFenVue())ueFen=null;else if(medVu!==null)medVu=null;else if(guide)guide=false;else if(prono)prono=false;else if(offre)offre=null;else if(fiche!==null)fiche=null;
  else if(clubVu!==null)clubVu=null;else if(tiroir)tiroir=false;else if(legVue)legVue=null;else if(pretVu)pretVu=false;
  else if(typeof atSurEcran==='function'&&entrProtChoix&&atSurEcran())entrProtChoix=false;else if(typeof trFenOuverte==='function'&&trFenOuverte())trFermer();
  else if(!S&&ecran==='multi'&&window.LG&&LG.ecran!=='accueil')LG.ecran='accueil';
  else if(!S&&ecran!=='titre')ecran='titre';
  else return false;
  rendre();return true;
}
try{history.pushState({wb:1},'');addEventListener('popstate',()=>{retourArriere();history.pushState({wb:1},'')})}catch(e){}

function demarrer(d){preparerSauvegardes();brancherNuage();if(d&&d.S&&d.S.v===3&&d.partieId){S=courant(d.S);partieId=d.partieId;if(d.vue)vue=d.vue}rendre()}
const chaud=window.claude&&window.claude.hot;
if(chaud&&chaud.snapshot)chaud.snapshot(()=>({S,vue,partieId}));
if(chaud&&chaud.ready)chaud.ready(demarrer);else demarrer((chaud&&chaud.data)||{});
