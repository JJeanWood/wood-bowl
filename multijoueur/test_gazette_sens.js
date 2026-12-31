/* 22/12 (Juju : « les phrases n'ont plus aucun sens ») : la gazette ne dit rien de FAUX ni de bancal.
   node multijoueur/test_gazette_sens.js [graines=30]      (une saison par graine : 300 matchs en solo, clubs au pluriel, au singulier, en voyelle)
   Pour chaque match du joueur, on compare les textes avec ce qui s'est passé (score, occasions, forme, verdict du plan) :
   1. SENS : pas de phrase triomphale après une défaite (« a payé », « mission accomplie », « a trouvé la faille »…), pas de naufrage après une victoire sans raison,
      « des trous partout » seulement avec plus d'occasions que l'adversaire, « passoire » seulement en en ayant concédé plus, « frais » seulement si la forme
      vaut celle d'en face (et jamais quand la page « Pourquoi ? » dit qu'on était plus fatigués), un seul verdict du plan sur toutes les pages ;
   2. FORME : pas de ponctuation doublée (« ., », « .. », « ; . », « : . », «  , »), pas de jeton oublié ({x}, [a|b@c], {e<2}), pas d'« undefined » / « NaN »,
      élisions faites devant un nom, pas de « le les / de les / à les / de le » devant un nom, majuscule en début de phrase, pas de phrase vide,
      pas de titre fait d'une phrase finie suivie d'un suffixe (« …Quelle soirée., 2 à 2 »).
   N=20 pour voir plus d'exemples ; VOIR=1 liste aussi les accords à relire (joueuses), sans faire échouer le test. */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');const NG=+process.argv[2]||30,NJ=+process.argv[3]||20;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+
  '\nlet __D=null;{const g0=gazette;gazette=function(S,res,a,x){const g=g0(S,res,a,x);__D={res,x,g};return g}}\nreturn{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},courant,choisirTitulaires,dernier:()=>__D,vpDe};')();
const CLUBS=[['Les Guiboles','humain'],['Enclumes de Fer','nain'],['La Horde','orque'],['Orques de Fange','orque'],['L\'Ordre du Chou','elfe'],['Le Mur','nain'],['Pigeons fringants','gobelin'],['Arsenal','elfenoir']];
const IGN=new Set(['couleur','cd','ce','tete','race','poste','id','img','portrait','cle','k','nom','court','nomDom','nomExt','sig','sign','c','ico']);
const ENTIER=/^(article\.(titre|chapo|paras\.t|choix)|analyse|pourquoi\.(verdict|lecon|fac\.t|pend\.t|phrase|plan\.lignes|plan\.verdict)|tournant\.(t|verdict)|tableau\.paras\.t|bref\.(coup\.t|raison)|carnet\.t|breve|prochain|ailleurs|matchs\.(titre|texte)|rubriques\.(chron\.texte|horo|courrier\.txt|capMot\.txt)|recits\.fils\.(t|titre|prec))$/;
const FRAGMENT=/(^|\.)(fait\.t|faits|avenir\.txt|heros\.surnom|adv|raison0|nomPlan|plan\.plan|contre|etat|perso|r|titre0)$/;
function textes(o,out,p){if(o==null)return out;if(typeof o==='string'){out.push([p,o]);return out}if(typeof o!=='object')return out;if(Array.isArray(o))o.forEach(x=>textes(x,out,p));else Object.keys(o).forEach(k=>{if(!IGN.has(k))textes(o[k],out,p?p+'.'+k:k)});return out}
const fautes={},voir={};const note=(T,k,ou,t)=>{(T[k]=T[k]||[]).push(ou+' : '+t)};
const FORME=[
  ['undefined / null / NaN',/\bundefined\b|\bnull\b|\bNaN\b|\[object/],
  ['jeton oublié',/\{[\wÀ-ÿ<>]*\}|\[[^\]|]*\|[^\]]*@\w+\]/],
  ['ponctuation doublée',/\.,|[^.…]\.\.(?!\.)|[;:,] ?\.|[,;:] *[,;:]|[?!] ?[.,;]|\s,|,\s*$|« *»/],
  ['« le les / de les / à les / de le » devant un nom',/(^|[^\wÀ-ÿ'])(?:(?:[Ll]e|[Ll]a|[Dd]e|[Àà]) les (?!additionner|compter|relire|croire)|(?:[Dd]e|[Àà]) le (?=[A-ZÀ-Ý])|(?:[Dd]e|[Àà]) Les? )/],
  ['élision oubliée devant un nom',/(^|[^\wÀ-ÿ'-])(?:[Dd]e|[Qq]ue) [AEIOUÉÈÊÂÎÔ][a-zà-ÿ]/],
  ['phrase qui commence par une minuscule',/[^.…][.!?] [a-zàâçéèêîôû][a-zà-ÿ' ]/],
  ['début de phrase suivi d\'un point-virgule',/(?:^|[.!?] )(?:Sur|Après|Avant|Depuis|Pendant|D'une|D'un) [^,;.]{3,40} ; /]];
const POS=/\ba payé|\bont payé|la recette a pris|ça s'est vu|a fonctionné|mission accomplie|a marché|a tenu ses promesses|a trouvé la faille|leçon de craie\.$|comme sur des roulettes|plan récompensé|a fait son travail/i;
const FRAIS=/(?<!ni )\bfrais\b(?! qu| et dispos)|jambes de vingt ans|gardons|du jus|reposés|jambes neuves|jambes légères|gambad|chevreaux|ont payé|a fait des miracles|porté ses fruits|pris sa journée/i;
let nM=0,nT=0;
for(let g=0;g<NG;g++){const [nom,peuple]=CLUBS[g%CLUBS.length];
  E.setR(E.graine(4100+g*7));const S=E.nouvellePartie(nom,peuple);E.courant(S);
  for(let j=1;j<=NJ&&!S.fini;j++){if(S.evt)S.evt=null;E.choisirTitulaires(S.teams[0]);const r=E.jouerJournee(S);const D=E.dernier();if(!r||r.coupeJ||!D||D.g!==undefined&&!r.article)continue;
    const res=D.res,i=res.dom===0?0:1,o=1-i,nous=res.score[i],eux=res.score[o],st=res.st[i],so=res.st[o],R_=nous>eux?'v':nous<eux?'d':'n';nM++;
    const ou=nom+' g'+g+' j'+j+' ('+nous+'-'+eux+', occ '+st.occ+'/'+so.occ+', forme '+st.formeMoy+'/'+so.formeMoy+')';
    /* ---- la forme des textes ---- */
    textes(r,[],'').forEach(([p,t])=>{const s=t.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');nT++;
      if(!s.trim()||/^[\s.,;:!?…]+$/.test(s)){if(t.length&&!/</.test(t))note(fautes,'phrase vide',ou,'['+p+'] « '+t+' »');return}
      FORME.forEach(([k,re])=>{const m=s.match(re);if(!m)return;
        if(k.startsWith('élision')&&/\b(?:[Dd]e|[Qq]ue) (?:Un|Une|Onze|Huit|Yeux) /.test(s.slice(m.index)))return;
        note(fautes,k,ou,'['+p+'] '+s.slice(Math.max(0,m.index-60),m.index+70))});
      if(ENTIER.test(p)&&/^[a-zàâçéèêîôû]/.test(s.trim())&&s.trim().length>25&&!/^(dont|et|sans|pour|d'|de|du|des|avec|contre) /.test(s.trim()))note(fautes,'texte sans majuscule',ou,'['+p+'] '+s.slice(0,90))});
    /* ---- le titre ---- */
    {const t=(r.article&&r.article.titre)||'';if(/[.?!…»] ?[,;:]/.test(t)||/[.…]\s+\S/.test(t)||/\.$/.test(t))note(fautes,'titre bancal',ou,t);(r.matchs||[]).forEach(m=>{const t=m&&m.titre||'';if(/[.?!…»] ?[,;:]/.test(t)||/\.$/.test(t))note(fautes,'titre bancal',ou,t)})}
    /* ---- le sens : analyse, comptes de la une, tableau noir, bilan du plan ---- */
    const an=r.analyse||[],K=r.analyseK||[],choix=((r.article&&r.article.choix)||[]).map(c=>c[1]),tab=((r.tableau&&r.tableau.paras)||[]),pv=r.pourquoi&&r.pourquoi.plan&&r.pourquoi.plan.verdict;
    const nous_=[...an.slice(1).filter((l,k)=>K[k+1]!=='compoAdv'),...choix,...tab.filter(p=>p.k==='duel'||p.k==='style').map(p=>p.t),pv||''];
    if(R_==='d')nous_.forEach(t=>{const m=t.match(POS);if(m&&!/garde du corps|Dommage que le reste/.test(t)&&!(nous>=3&&/^Devant/.test(t)) /* 30/12 : vrai même battu : la mission d'un garde, une attaque à trois buts */&&!/pour eux|leur |Leur |ils |Ils /.test(t.slice(Math.max(0,m.index-45),m.index)))note(fautes,'phrase triomphale après une défaite',ou,t)});
    if(R_==='v'&&pv&&/retourné contre vous|coûté cher|joué un tour|propre piège|mauvais sens|jouait pour l'adversaire/.test(pv))note(fautes,'plan « catastrophique » après une victoire',ou,pv);
    const S_=r.analyseSens||{},lA=an[K.indexOf('att')]||'',lD=an[K.indexOf('def')]||'';
    if(S_.att==='att+'&&!(st.occ>so.occ&&nous>=1))note(fautes,'attaque triomphale sans plus d\'occasions que l\'adversaire',ou,lA);
    if(/trous partout|pris le dessus|a fait mal|courir derrière vous/.test(lA)&&!(st.occ>so.occ))note(fautes,'attaque triomphale sans plus d\'occasions que l\'adversaire',ou,lA);
    if(/Rien ne passait|cassé les dents|tourné en rond|buté sur leur mur|sous un tas/.test(lA)&&nous>0)note(fautes,'attaque « muette » alors qu\'on a marqué',ou,lA);
    if(S_.def==='def-'&&!(so.occ>st.occ&&eux>=1))note(fautes,'défense naufragée sans avoir concédé plus d\'occasions',ou,lD);
    if(/(?<!Ni )passoire|pris l'eau|a craqué|a débordé|comme ils voulaient|manquait du muscle/.test(lD)&&!(so.occ>st.occ))note(fautes,'défense naufragée sans avoir concédé plus d\'occasions',ou,lD);
    if(/Rien ne passait|personne ne passait|fait un mur|fermé la boutique|fait le ménage|porte de forteresse/.test(lD)&&eux>0)note(fautes,'défense « infranchissable » alors qu\'on a encaissé',ou,lD);
    const fat=((r.pourquoi&&r.pourquoi.fac)||[]).some(f=>f.c==='forme'&&f.pts<0)||st.formeMoy<so.formeMoy-2;
    [...an.filter((l,k)=>K[k]==='forme'),...choix.filter(t=>/forme/i.test(t))].forEach(t=>{if(FRAIS.test(t)&&fat)note(fautes,'« frais » alors que l\'adversaire l\'était plus',ou,t)});
    /* ---- un seul verdict du plan ---- */
    const vp=E.vpDe(res,i);const plans=[...an.filter((l,k)=>K[k]==='plan'),...tab.filter(p=>p.k==='duel').map(p=>p.t),...((r.pourquoi&&r.pourquoi.plan&&r.pourquoi.plan.lignes)||[])];
    plans.forEach(t=>{if(vp.etat!=='pour'&&/avantage pour vous|plus lourd que le leur|est pour vous|la soirée vous appartient|penche de votre côté/.test(t)&&!/mais|pourtant/.test(t))note(fautes,'verdict du plan contradictoire',ou,'('+vp.etat+') '+t);
      if(vp.etat!=='contre'&&/avantage pour eux|plus lourd que le vôtre|est pour eux|la soirée leur appartient|penche de leur côté/.test(t)&&!/mais|pourtant/.test(t))note(fautes,'verdict du plan contradictoire',ou,'('+vp.etat+') '+t)});
    /* ---- à relire (n'échoue pas) : une joueuse seule dans la phrase, et un mot resté au masculin ---- */
    if(process.env.VOIR){const F=new Set(),M=new Set();S.teams.forEach(T=>T.joueurs.forEach(p=>(p.sexe==='f'?F:M).add(p.nom)));
      textes(r,[],'').forEach(([p,t])=>t.split(/(?<=[.!?…])\s+/).forEach(ph=>{const f=[...F].filter(n=>ph.includes(n)),m=[...M].filter(n=>ph.includes(n));if(f.length!==1||m.length)return;
        const x=ph.replace(f[0],'§');if(/§(?:,| est| a été| était| reste| sort)? (?:[a-zà-ÿ]+ )?(?:sorti|blessé|expulsé|évacué|suspendu|touché|seul|aplati|marqué|cogné|collé|revenu|guéri|parti|tombé|muet|bloqué|content|prêt)(?![a-zà-ÿe])/.test(x)||/(^|[ '’])(?:[Ii]l|lui-même|le gamin)(?![\wÀ-ÿ])/.test(x)&&!/arbitre|entraîneur|public|kiné|[Ii]l (?:y a|faut|faudra|reste|était temps|en manque|pleut)|s'il le faut|président|guérisseur|rebouteux|record|barde|ermite|stratège|éclaireur|capitaine|coach|supporter/.test(x))note(voir,'accord à relire (joueuse)',ou,'['+p+'] '+ph)}))}
  }}
const n=Object.values(fautes).reduce((a,L)=>a+L.length,0);
console.log(nM+' matchs, '+nT+' textes relus.');
Object.keys(fautes).forEach(k=>{console.log('✗ '+k+' : '+fautes[k].length);fautes[k].slice(0,+process.env.N||5).forEach(x=>console.log('    '+x))});
Object.keys(voir).forEach(k=>{console.log('· '+k+' : '+voir[k].length);voir[k].slice(0,+process.env.N||5).forEach(x=>console.log('    '+x))});
console.log(n?'✗ '+n+' contresens ou texte(s) bancal(s)':'✓ aucun contresens, aucun texte bancal');process.exit(n?1:0);
