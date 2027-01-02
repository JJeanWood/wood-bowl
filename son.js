'use strict';
/* ================= WOOD BOWL · MUSIQUES ET BRUITAGES =================
   Musiques : morceaux médiévaux composés pour le jeu (dossier mus/). Bruitages : synthétisés. */
const Son=(()=>{
  let ctx=null,master,mus,sfx,salle,bruit=null,piste=null,bloque=false;
  const reg={musique:true,sons:true,mode2:'lieux',volM:100,volS:100,clic:'ancien'};
  try{const r=JSON.parse(localStorage.getItem('woodbowl-son')||'null');if(r)Object.assign(reg,r)}catch(e){}
  if(!reg.clicV){reg.clic='ancien';reg.clicV=1} /* le son classique redevient celui par défaut, une fois pour toutes */
  const sauver=()=>{try{localStorage.setItem('woodbowl-son',JSON.stringify(reg))}catch(e){}};
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const VOL_M=.55;
  /* volumes réglables (0 à 100 %), multipliés par les niveaux d'origine */
  const gM=()=>reg.musique?VOL_M*(reg.volM??100)/100:0,gS=()=>reg.sons?.45*(reg.volS??100)/100:0;
  function init(){
    if(ctx||bloque)return!!ctx;
    try{const C=window.AudioContext||window.webkitAudioContext;if(!C){bloque=true;return false}
      ctx=new C();
      const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;comp.connect(ctx.destination);
      master=ctx.createGain();master.gain.value=.9;master.connect(comp);
      mus=ctx.createGain();mus.gain.value=gM();mus.connect(master);
      sfx=ctx.createGain();sfx.gain.value=gS();sfx.connect(master);
      const n=ctx.sampleRate*2;bruit=ctx.createBuffer(1,n,ctx.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
      /* réverbération de stade : réponse impulsionnelle générée */
      const L=ctx.sampleRate*2.6,ir=ctx.createBuffer(2,L,ctx.sampleRate);
      for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<L;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}
      const conv=ctx.createConvolver();conv.buffer=ir;salle=ctx.createGain();salle.gain.value=.32;salle.connect(conv);
      const ret=ctx.createGain();ret.gain.value=.9;conv.connect(ret);ret.connect(master);
    }catch(e){bloque=true;return false}
    return true;
  }
  function reprendre(){if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{})}
  /* --- briques sonores --- */
  function env(v,t,att,g,dur){v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+att);v.gain.exponentialRampToValueAtTime(.0001,t+dur)}
  function sortie(node,dest,verb){node.connect(dest);if(verb&&salle)node.connect(salle)}
  function osc(type,f,t,dur,g,dest,opt){
    opt=opt||{};const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(opt.vers)o.frequency.exponentialRampToValueAtTime(opt.vers,t+(opt.versDur||dur));
    if(opt.det)o.detune.value=opt.det;
    env(v,t,opt.att||.005,g,dur);
    let fin=v;if(opt.lp){const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(opt.lp,t);if(opt.lpVers)l.frequency.exponentialRampToValueAtTime(opt.lpVers,t+dur);l.Q.value=opt.q||.7;v.connect(l);fin=l}
    o.connect(v);sortie(fin,dest,opt.verb);o.start(t);o.stop(t+dur+.05);
    if(opt.vib){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=opt.vib;lg.gain.value=opt.vibA||8;lfo.connect(lg);lg.connect(o.frequency);lfo.start(t);lfo.stop(t+dur+.05)}
  }
  function souffle(t,dur,g,dest,type,freq,q,opt){
    opt=opt||{};const s=ctx.createBufferSource();s.buffer=bruit;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(freq,t);fl.Q.value=q||1;
    if(opt.vers)fl.frequency.exponentialRampToValueAtTime(opt.vers,t+dur);
    const v=ctx.createGain();env(v,t,opt.att||.005,g,dur);
    s.connect(fl);fl.connect(v);sortie(v,dest,opt.verb);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
  }
    /* ---------- musiques composées (fichiers mus/*.mp3, boucles sans couture) ----------
     Chaque fichier contient la boucle précédée et suivie d'une seconde de recouvrement :
     on lit entre PAD et PAD+dur, ce qui reste exact même si le décodeur décale le son. */
  const PAD=1;
  const MORCEAUX={titre1:80,stade1:67.2,stade3:34*4*60/132,club1:60,gazette3:26*4*60/112};
  const PISTES={titre:['titre1'],vestiaire:['stade1'],reste:['club1'],
    partie:['stade1','club1','stade3','gazette3','titre1']};
  const NOMS_M={titre1:'Hymne du Bol de Bois',stade1:'Marche des Gourdins',stade3:'Le vestiaire',club1:'Le club',gazette3:'La gazette'};
  /* modes : 'continue' = une seule bande-son qui s'enchaîne, quel que soit l'onglet ;
     'lieux' = chaque lieu a sa musique ; un nom de morceau = ce morceau en boucle pendant toute la partie */
  const cible=nom=>nom==='titre'?'titre':reg.mode2==='lieux'?(nom==='vestiaire'?'vestiaire':'reste'):MORCEAUX[reg.mode2]?'seul:'+reg.mode2:'partie';
  const tampons={},enCours={};let lecteur=null,alterne=0,relais=null;
  function charger(nom){
    if(tampons[nom])return Promise.resolve(tampons[nom]);
    if(enCours[nom])return enCours[nom];
    enCours[nom]=fetch('mus/'+nom+'.mp3').then(r=>{if(!r.ok)throw new Error('absent');return r.arrayBuffer()})
      .then(ab=>new Promise((ok,ko)=>{const p=ctx.decodeAudioData(ab,ok,ko);if(p&&p.then)p.then(ok,ko)}))
      .then(b=>{tampons[nom]=b;return b}).catch(()=>{delete enCours[nom];return null});
    return enCours[nom];
  }
  function arreter(l,fondu){if(!l)return;const t=ctx.currentTime;try{l.g.gain.cancelScheduledValues(t);l.g.gain.setValueAtTime(l.g.gain.value,t);l.g.gain.linearRampToValueAtTime(0,t+fondu);l.s.stop(t+fondu+.05)}catch(e){}}
  function lancerMorceau(nom,fondu){
    charger(nom).then(b=>{
      if(!b||!lecteur||lecteur.nom!==nom)return;
      const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;
      const d=MORCEAUX[nom];s.loopStart=PAD;s.loopEnd=Math.min(b.duration,PAD+d);
      g.gain.value=0;s.connect(g);g.connect(mus);const t=ctx.currentTime+.05;s.start(t,PAD);
      g.gain.linearRampToValueAtTime(1,t+fondu);
      if(lecteur.s)arreter(lecteur,fondu);
      lecteur.s=s;lecteur.g=g;
    });
  }
  function ambiance(lieu){
    if(!ctx)return;const nom=cible(lieu);
    const liste=nom.startsWith('seul:')?[nom.slice(5)]:PISTES[nom];
    if(!liste||nom===piste)return;piste=nom;if(part){couperPart(0,.8);part=null}
    clearTimeout(relais);
    /* si le morceau en cours fait partie de la nouvelle liste, on ne coupe rien : il continue */
    if(lecteur&&lecteur.s&&liste.includes(lecteur.nom)){
      alterne=liste.indexOf(lecteur.nom)+1;
      if(liste.length>1){const suite=()=>{if(piste!==nom)return;const n=liste[alterne++%liste.length];const prec=lecteur;lecteur={nom:n,s:null,g:null};
          charger(n).then(()=>{if(piste!==nom||lecteur.nom!==n)return;lancerMorceau(n,2.5);setTimeout(()=>arreter(prec,2.5),50)});
          relais=setTimeout(suite,MORCEAUX[n]*2000)};
        relais=setTimeout(suite,MORCEAUX[lecteur.nom]*1000)}
      return}
    if(nom==='partie')alterne=Math.floor(Math.random()*liste.length);
    const choix=liste[alterne++%liste.length];
    const ancien=lecteur;lecteur={nom:choix,s:null,g:null};
    if(ancien&&ancien.s)arreter(ancien,1.2);
    lancerMorceau(choix,ancien?1.2:.6);
    /* plusieurs morceaux pour un même lieu : on passe au suivant après deux tours */
    if(liste.length>1){const suite=()=>{if(piste!==nom)return;const n=liste[alterne++%liste.length];const prec=lecteur;lecteur={nom:n,s:null,g:null};
        charger(n).then(()=>{if(piste!==nom||lecteur.nom!==n)return;lancerMorceau(n,2.5);setTimeout(()=>arreter(prec,2.5),50)});
        relais=setTimeout(suite,MORCEAUX[n]*2000)};
      relais=setTimeout(suite,MORCEAUX[choix]*2000)}
    /* on précharge les autres morceaux discrètement */
    ['match1',...Object.keys(MORCEAUX)].forEach((k,i)=>setTimeout(()=>charger(k),1500+i*900));
  }
  /* ---------- 28/12 (Juju) : LA MUSIQUE DU MATCH, faite pour la durée de CE match ----------
     « La Mêlée » est rangée en morceaux dans mus/match1.mp3 (début en secondes, nombre de mesures) : I l'entrée, A le thème, P la poursuite, B le second thème, T tous ensemble, X deux mesures de tambours,
     F la dernière charge (F2 : la courte), E le coup final, C la cymbale d'un but. Le jeu dit combien de mesures dure le match (dirPlan, jeu-rendu.js) : on les pose bout à bout, le coup final tombe au sifflet.
     Composition et rendu : labo10/match_anime/musique/. */
  const PM={I:[0.25,2],A1:[6.0333,4],A2:[15.15,4],P1:[24.2667,4],P2:[33.3833,4],B1:[42.5,4],B2:[51.6167,4],T1:[60.7333,4],X:[69.85,2],F:[75.6333,4],F2:[84.75,2],E:[90.5333,1],C:[94.65,1]},MESURE=240/144;let part=null;
  function blocsMatch(N,debut){const r=N-(debut?2:0),court=r<4,k=Math.floor((r-(court?2:4))/4),x=(r-(court?2:4))%4>=2;
    const plein=k=>k>7?['A1','A2','P1','P2',...plein(k-4)]:[[],['A1'],['A1','P1'],['A1','P2','T1'],['A1','A2','P2','T1'],['A1','A2','P1','P2','T1'],['A1','A2','B1','P1','P2','T1'],['A1','A2','B1','B2','P1','P2','T1']][k];
    const L=debut?plein(k):plein(Math.max(k,7)).slice(-k||99);if(!debut&&!k)L.length=0;if(x)L.splice(L[L.length-1]==='T1'?L.length-1:L.length,0,'X');return[...(debut?['I']:[]),...L,court?'F2':'F']}
  function poser(nom,t){const b=tampons.match1,[o,n]=PM[nom],d=n*MESURE+(nom==='E'?2.15:2.15),ct=ctx.currentTime,ret=Math.max(0,ct+.01-t);if(ret>=d-.1)return;
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.connect(g);g.connect(mus);if(ret>.02){g.gain.setValueAtTime(0,ct);g.gain.linearRampToValueAtTime(1,ct+.12)}s.start(t+ret,o+ret,d-ret);part.n.push({s,g,t,nom})}
  /* tout ce qui joue s'éteint à l'instant t ; ce qui devait commencer après ne commence pas */
  function couperPart(t,f){const ct=ctx.currentTime;t=Math.max(t,ct);part.n.forEach(n=>{try{if(n.t>=t-.02&&n.t>ct)n.s.stop();else{n.g.gain.cancelScheduledValues(ct);n.g.gain.setValueAtTime(1,t);n.g.gain.linearRampToValueAtTime(0,t+f);n.s.stop(t+f+.05)}}catch(e){}});part.n=[]}
  const versCtx=ms=>ctx.currentTime+(ms-performance.now())/1000-Math.min(.25,ctx.outputLatency||ctx.baseLatency||0);
  function jouerPart(){const p=part;if(!p||!tampons.match1)return;if(p.n.length)couperPart(p.coupe?versCtx(p.t0):0,.1);let t=versCtx(p.t0);blocsMatch(p.N,p.debut).forEach(b=>{poser(b,t);t+=PM[b][1]*MESURE});poser('E',t);p.buts.forEach(b=>poser('C',versCtx(b)))}
  /* t0 : le début (heure de l'écran, en ms) ; N : nombre de mesures ; debut : avec l'entrée des équipes ; buts : les heures des buts */
  function partition(t0,N,debut,buts){if(!ctx||MORCEAUX[reg.mode2])return;clearTimeout(relais);if(lecteur&&lecteur.s)arreter(lecteur,.5);lecteur=null;piste='match';
    const n=part?part.n:[];part={t0,N,debut,buts,n,coupe:!debut};const p=part;if(tampons.match1)jouerPart();else charger('match1').then(()=>{if(part===p)jouerPart()})}
  function finPartition(){if(!part||!tampons.match1)return;const ct=ctx.currentTime;if(part.n.some(n=>n.nom==='E'&&Math.abs(n.t-ct)<.35))return;couperPart(0,.05);poser('E',ct+.01)}
  function butPartition(){if(!part||!tampons.match1)return;const ct=ctx.currentTime;if(!part.n.some(n=>n.nom==='C'&&Math.abs(n.t-ct)<.35))poser('C',ct+.01)}
  /* le bruit des boutons, au choix dans les réglages */
  const CLICS={
    /* le « pip » net et brillant des curseurs de menu des vieux jeux de rôle */
    curseur(t){osc('square',1975,t,.045,.07,sfx,{lp:6000,att:.001});osc('square',2637,t+.012,.04,.045,sfx,{lp:6000,att:.001});osc('triangle',3951,t,.025,.05,sfx,{att:.001})},
    curseur2(t){osc('square',1568,t,.05,.06,sfx,{lp:3800,att:.002});osc('triangle',2349,t+.015,.06,.08,sfx,{att:.002,verb:1})},
    bois(t){osc('triangle',330,t,.07,.32,sfx,{vers:260,lp:1400});osc('sine',660,t,.03,.12,sfx);souffle(t,.018,.07,sfx,'bandpass',900,2.5)},
    goutte(t){osc('sine',820,t,.09,.26,sfx,{vers:1350,versDur:.05,att:.003})},
    doux(t){osc('sine',560,t,.06,.18,sfx,{lp:1200,att:.004})},
    grelot(t){osc('triangle',1568,t,.12,.11,sfx,{verb:1});osc('triangle',2093,t+.03,.1,.08,sfx,{verb:1})},
    ancien(t){osc('sine',700,t,.06,.35,sfx,{vers:420});souffle(t,.025,.15,sfx,'bandpass',2200,3)}
  };
  const VOYELLES={a:[700,1200],e:[480,1500],i:[320,2100],o:[460,850],u:[340,1700]};
  const SFX={
    clic(t){(CLICS[reg.clic]||CLICS.ancien)(t)},
    /* 18/12 : le disque de stratégie qui s'enclenche (un « clac » de bois et un petit tintement) */
    enclenche(t){souffle(t,.05,.35,sfx,'bandpass',900,1.2);osc('square',240,t,.05,.18,sfx,{vers:120,lp:1400});osc('triangle',1180,t+.045,.12,.16,sfx,{vers:1480,verb:1})},
    prise(t){osc('triangle',420,t,.04,.14,sfx,{vers:560})},
    bascule(t){osc('triangle',520,t,.05,.3,sfx,{vers:300});osc('triangle',780,t+.05,.06,.25,sfx,{vers:500})},
    piece(t){osc('triangle',1320,t,.09,.3,sfx);osc('triangle',1760,t+.08,.24,.3,sfx,{verb:1})},
    carte(t){souffle(t,.13,.3,sfx,'bandpass',1600,.8,{vers:3800})},
    confirme(t){osc('sawtooth',hz(62),t,.14,.12,sfx,{lp:1600});osc('sawtooth',hz(69),t+.1,.3,.12,sfx,{lp:1800,verb:1})},
    refus(t){osc('sawtooth',130,t,.22,.16,sfx,{lp:600});osc('sawtooth',110,t+.12,.25,.16,sfx,{lp:600})},
    sifflet(t){osc('sine',2900,t,.32,.22,sfx,{vib:32,vibA:120});osc('sine',2900,t+.42,.6,.22,sfx,{vib:32,vibA:120,verb:1})},
    foule(t){souffle(t,2.4,.5,sfx,'bandpass',850,.6,{att:.4,verb:1});souffle(t+.15,2,.28,sfx,'bandpass',1500,.8,{att:.35,verb:1});
      for(let k=0;k<3;k++){const tt=t+.5+k*.42;souffle(tt,.12,.22,sfx,'bandpass',1200,1,{verb:1});souffle(tt+.14,.12,.22,sfx,'bandpass',1200,1,{verb:1});souffle(tt+.28,.16,.3,sfx,'bandpass',1400,1.1,{verb:1})}},
    journal(t){souffle(t,.08,.5,sfx,'lowpass',500,1);souffle(t+.03,.35,.25,sfx,'highpass',3000,.7,{att:.05})},
    fanfare(t){[62,66,69,74].forEach((m,i)=>[-8,8].forEach(d=>osc('sawtooth',hz(m),t+i*.14,i===3?.9:.18,.09,sfx,{det:d,lp:2400,att:.02,verb:1})));osc('sine',60,t+.42,.6,.4,sfx,{vers:40})},
    triste(t){[65,64,62].forEach((m,i)=>osc('sawtooth',hz(m-12),t+i*.4,.38,.13,sfx,{lp:800,vib:5,vibA:4,verb:1}));osc('sawtooth',hz(49),t+1.2,1.2,.16,sfx,{lp:700,vib:5,vibA:8,verb:1})},
    /* 28/12 : la bagarre dans le nuage : trois ou quatre coups sourds, un « toc », jamais deux fois pareil */
    bagarre(t){for(let i=0;i<4;i++){const u=t+i*.12+Math.random()*.05;osc('sine',150+Math.random()*60,u,.11,.34,sfx,{vers:60});souffle(u,.05,.2,sfx,'bandpass',500+Math.random()*900,1.2)}osc('triangle',500+Math.random()*300,t+.3,.09,.16,sfx,{vers:300});souffle(t,.5,.07,sfx,'bandpass',1800,.6,{att:.1,vers:700})},
    /* 02/01/2027 (Juju : « des petits bruits quand les lettres apparaissent, quand Barnabus parle ») : un grommellement grave par syllabe.
       c = la voyelle écrite (elle donne la couleur du son), h = la hauteur (1 = sa voix normale ; plus bas en fin de phrase) */
    voix(t,c,h){const F=VOYELLES[c]||VOYELLES.e,f=112*(h||1)*(.95+Math.random()*.1),d=.1,v=ctx.createGain(),G=v.gain;G.setValueAtTime(0,t);G.linearRampToValueAtTime(.62,t+.012);G.linearRampToValueAtTime(.5,t+.055);G.linearRampToValueAtTime(0,t+d);v.connect(sfx);
      F.forEach((x,i)=>{const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=x;b.Q.value=i?7:4;const g=ctx.createGain();g.gain.value=i?.7:1;b.connect(g);g.connect(v);
        [['sawtooth',f],['square',f/2]].forEach(([ty,fr],k)=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type=ty;o.frequency.setValueAtTime(fr*1.06,t);o.frequency.exponentialRampToValueAtTime(fr*.9,t+d);a.gain.value=k?.3:1;o.connect(a);a.connect(b);o.start(t);o.stop(t+d+.03)})})},
    porte(t){osc('sine',70,t,.35,.9,sfx,{vers:38,versDur:.25});souffle(t,.18,.6,sfx,'lowpass',380,1);souffle(t+.02,.5,.18,sfx,'bandpass',900,.8,{att:.05,verb:1});osc('triangle',190,t+.05,.12,.15,sfx,{vers:120})},
    tambour(t){for(let i=0;i<12;i++)souffle(t+i*.055,.07,.12+i*.03,sfx,'lowpass',420,1);osc('sine',85,t+.68,.7,.7,sfx,{vers:40,versDur:.3,verb:1})}
  };
  /* Quand on quitte l'appli (autre appli, écran d'accueil, écran verrouillé, onglet caché), tout le son se tait.
     Il reprend au retour ; si le téléphone l'exige, au premier toucher. */
  function veille(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else ctx.resume().then(()=>{if(part&&part.n.length){part.coupe=false;jouerPart()}}).catch(()=>{})}
  document.addEventListener('visibilitychange',veille);
  addEventListener('pagehide',()=>{if(ctx)ctx.suspend().catch(()=>{})});
  addEventListener('pageshow',veille);
  return{
    reg,
    toucher(){ if(init())reprendre() },
    jouer(nom,...a){ if(!ctx||!reg.sons||!SFX[nom])return; try{SFX[nom](ctx.currentTime+.01,...a)}catch(e){} },
    ambiance(nom){ if(!ctx)return; ambiance(nom) },
    partition(...a){ try{partition(...a)}catch(e){} }, finPartition(){ try{finPartition()}catch(e){} }, butPartition(){ try{butPartition()}catch(e){} }, blocsMatch, MESURE, enPartition:()=>part&&part.n.map(n=>[n.nom,n.t]),
    NOMS_M,
    morceau:()=>lecteur&&lecteur.nom,
    changerMode(m,lieu){ reg.mode2=m;sauver();piste=null;if(ctx)ambiance(lieu) },
    basculer(cle){ reg[cle]=!reg[cle];sauver();if(ctx){mus.gain.setTargetAtTime(gM(),ctx.currentTime,.1);sfx.gain.setTargetAtTime(gS(),ctx.currentTime,.05)} },
    choisirClic(k){ if(!CLICS[k])return;reg.clic=k;sauver();if(init()){reprendre();try{CLICS[k](ctx.currentTime+.02)}catch(e){}} },
    CLICS_NOMS:{ancien:'Classique',curseur:'Curseur',curseur2:'Curseur doux',bois:'Bois',goutte:'Goutte',doux:'Doux',grelot:'Grelot'},
    volume(cle,v){ reg[cle]=Math.max(0,Math.min(100,Math.round(Number(v)||0)));sauver();if(ctx){mus.gain.setTargetAtTime(gM(),ctx.currentTime,.05);sfx.gain.setTargetAtTime(gS(),ctx.currentTime,.05)} },
    actif:()=>!!ctx
  };
})();
