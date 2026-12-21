// node genre.js DOSSIER N SAIS : N parties × SAIS saisons ; relève les phrases au masculin qui désignent une joueuse
const fs=require('fs');const dir=process.argv[2];const N=+process.argv[3]||20,SAIS=+process.argv[4]||3;
const src=['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(dir+'/'+f,'utf8')).join('\n');
const E=new Function(src+'\nreturn {nouvellePartie,jouerJournee,nouvelleSaison,courant,conseilEntr,choisirTitulaires,graine,setR:f=>{R=f}}')();
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];const out=new Map();let err=0;
const fem=new Set(),masc=new Set();
const W=(gz,g)=>{(function w(o,ch){if(typeof o==='string'){if(o.length>12&&/ /.test(o)&&!out.has(o))out.set(o,ch);return}if(!o||typeof o!=='object')return;for(const k in o)w(o[k],ch+'.'+k)})(gz,'')};
for(let g=1;g<=N;g++){try{E.setR(E.graine(3000+g));const S=E.nouvellePartie('Les Gourdins Fous',races[g%6]);E.courant(S);
 for(let s=0;s<SAIS;s++){let guard=0;while(S.phase==='saison'&&!S.fini&&guard++<200){S.teams[0].joueurs.forEach(p=>{p.entr=p.forme<55?'repos':E.conseilEntr(p)});E.choisirTitulaires(S.teams[0]);E.jouerJournee(S);W(S.gazettes[S.gazettes.length-1],g);
   S.teams.forEach(T=>T.joueurs.forEach(p=>(p.sexe==='f'?fem:masc).add(p.nom)));(S.morts||[]).forEach(p=>p&&p.nom&&(p.sexe==='f'?fem:masc).add(p.nom))}
  if(S.phase==='inter')E.nouvelleSaison(S)}
}catch(e){err++;console.log('ERREUR',g,e.stack.split('\n').slice(0,4).join(' | '))}}
const F=[...fem].filter(n=>!masc.has(n)).sort((a,b)=>b.length-a.length),M=[...masc].sort((a,b)=>b.length-a.length);
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const reF=new RegExp('('+F.map(esc).join('|')+')(?![\\wÀ-ÿ])','g'),reM=new RegExp('(^|[^\\wÀ-ÿ])('+M.map(esc).join('|')+')(?![\\wÀ-ÿ-])');
const MASC=/(^|[^\wÀ-ÿŒœ§-])(Il|il)(?![\wÀ-ÿ])|-il\b|le même joueur|\bsont tombés\b|qu'il\b|\blui-même\b|(^|[^\wÀ-ÿ])(blessé|expulsé|sonné|évacué|furieux|heureux|content|seul|joueur|tombés|sorti|averti|suspendu|épuisé)(?![\wÀ-ÿ])/;
const AUTRES=/\b(arbitre|entraîneur|coach|kiné|public|ballon|président|sponsor|médecin|journaliste|Barnabus|Gaspard|chroniqueur|supporter|cuisinier|loup|troll|dieu|Krom|guérisseur|soigneur|vous|Vous|club|stade|adversaire|capitaine|chef|mari|frère|père|on|On)\b|Quelqu'un|[Cc]hacun|[Pp]ersonne|qu'il (?:faut|fallait)|[Ii]l (?:y a|y avait|faut|fallait|reste|restait|est temps|était temps|paraît|vaut mieux)|s'il/;
const S1=[],S2=[];let n=0;
for(const [t0,ch] of out){const t=t0.replace(/<[^>]+>/g,'');n++;const ph=t.split(/(?<=[.!?…])\s+/);let sujetPrec=null;
  ph.forEach(p=>{const fs_=(p.match(reF)||[]),ms=reM.test(p);
    if(fs_.length&&!ms&&MASC.test(p)&&!AUTRES.test(p))S1.push(p+'   ['+ch+']');
    else if(!fs_.length&&!ms&&sujetPrec==='f'&&/^(Il|il) /.test(p)&&!AUTRES.test(p))S2.push(p+'   ← '+ph[ph.indexOf(p)-1]+'   ['+ch+']');
    const p2=p.split(/ ; /).pop();const m0=p2.match(new RegExp('^(?:[«" ]*)('+F.map(esc).join('|')+')'));sujetPrec=m0?'f':(fs_.length||ms)?'m':sujetPrec;});
}
console.log('chaînes distinctes',n,'erreurs',err,'joueuses',F.length);
console.log('A) phrase avec seulement des joueuses nommées et un masculin :',S1.length);S1.slice(0,40).forEach(x=>console.log('  ',x.slice(0,230)));
console.log('B) phrase sans nom après une phrase dont le sujet est une joueuse, en « Il » :',S2.length);S2.slice(0,30).forEach(x=>console.log('  ',x.slice(0,260)));
