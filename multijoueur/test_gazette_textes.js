/* 18/12 (MAJ inter saison 1-2, étape 2c) : aucun texte de la gazette ne casse.
   node multijoueur/test_gazette_textes.js [graines=3]
   Des saisons complètes en ligue (6 amis + 2 ordinateur : la gazette de chaque ami ET l'édition commune) et en solo :
   chaque texte est passé au crible : pas de « undefined », « null », « NaN », pas d'accolade oubliée ({j}), pas de double espace,
   pas d'espace avant une virgule ou un point, pas de « de le / de les / à le / à les » devant un nom, élisions faites (de, que, le devant une voyelle),
   pas de phrase vide, et KROM n'apparaît jamais (surprise absolue tant qu'aucune pièce n'est gagnée). */
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'..');const NG=+process.argv[2]||3;
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js','ligue.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+
  '\nreturn{nouvellePartie,jouerJournee,graine,setR:f=>{R=f},humains,nouvelleLigue,depouillerDraft,plancherDe,demarrerSaison,courant,choisirTitulaires};')();
const IGN=new Set(['couleur','cd','ce','tete','race','poste','id','img','portrait','cle','k']);
function textes(o,out,k){if(o==null)return out;if(typeof o==='string'){if(!IGN.has(k))out.push(o);return out}if(typeof o!=='object')return out;if(Array.isArray(o))o.forEach(x=>textes(x,out,k));else Object.keys(o).forEach(kk=>textes(o[kk],out,kk));return out}
const REGLES=[
  ['undefined/null/NaN',/\bundefined\b|\bnull\b|\bNaN\b|\[object/],
  ['accolade oubliée',/\{\w*\}|\[[^\]|]*\|[^\]]*@\w+\]/],
  ['double espace',/\S  +\S/],
  ['espace avant , ou .',/ [,.](?!\.)/],
  ['« de le / de les / à le / à les » devant un nom',/(^|[^\wÀ-ÿ'])([Dd]e|[Àà]) (le|les) [A-ZÀ-Ý]/],
  ['élision oubliée (de, que, le + voyelle)',/(^|[^\wÀ-ÿ'-])([Dd]e|[Qq]ue|[Ll]e|[Jj]e) (a|e|i|o|u|é|è|ê|â|î|ô|A|E|I|O|U|É|È)[a-zà-ÿ]/],
  ['ponctuation doublée',/[,;:] *[,;:.]|\.\.(?!\.)|,,/],
  ['KROM',/Krom/i]];
/* exceptions : « le un » n'existe pas ; « de A à B » pour un score ; noms propres commençant par une voyelle déjà gérés par la contraction */
const PASSE=[/\b[Dd]e [0-9]/,/\b[Ll]e (un|une|onze|huit|huitième|onzième)\b/,/\b[Dd]e (un|une) /, /\b[Qq]ue (un|une) /];
let nT=0,nG=0;const fautes={};
let kromOK=false; /* Krom se dévoile avec la première pièce (le Casque, fin de saison 1) : avant, aucune trace */
function scan(o,ou){nG++;textes(o,[]).forEach(t=>{const s=t.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');if(!s.trim())return;nT++;
  REGLES.forEach(([nom,re])=>{if(nom==='KROM'&&kromOK)return;const m=s.match(re);if(!m)return;
    if(nom.startsWith('élision')){const seg=s.slice(Math.max(0,m.index),m.index+m[0].length+6);if(PASSE.some(p=>p.test(seg)))return;if(/\b(?:[Ll]e|[Dd]e|[Qq]ue) (?:onze|huit|uns?|une|haut|hors|héros|hibou|hasard|hache|harpe|hurl|hall|hameau|hangar|hareng|haricot|hérisson|hockey|homard|honte|houblon|huée|hutte|yeux)/.test(seg))return}
    (fautes[nom]=fautes[nom]||[]).push(ou+' : '+s.slice(Math.max(0,m.index-50),m.index+70))})})}
for(let g=1;g<=NG;g++){
  E.setR(E.graine(700+g));const S=E.nouvelleLigue({nom:'T',taille:8,clubs:[0,1,2,3,4,5].map(i=>({nom:['Club A','Les Gros Bras','La Horde','Le Mur','Pigeons fringants','Orques de Fange'][i],peuple:['humain','orque','nain','elfe','elfenoir','gobelin'][i]}))});
  for(let t=0;t<3&&S.phase==='draft';t++){const M=[];E.humains(S).forEach(T=>{S.draft.vivier.filter((p,i)=>i%6===T.id).slice(0,10).forEach(p=>M.push({club:T.id,joueur:p.id,montant:E.plancherDe(p)}))});E.depouillerDraft(S,M)}
  if(S.phase==='draft'){S.draft=null;E.demarrerSaison(S)}
  let k=0;while(!S.fini&&S.phase==='saison'&&k++<40){const r=E.jouerJournee(S);if(!r)continue;kromOK=((S.reliques&&S.reliques.liste)||[]).length>0;if(r.par)Object.keys(r.par).forEach(id=>scan(r.par[id],'ligue g'+g+' j'+k+' club '+id));if(r.commune)scan(r.commune,'ligue g'+g+' j'+k+' commune')}
  E.setR(E.graine(1700+g));const S2=E.nouvellePartie('Txt',['humain','orque','nain','elfe'][g%4]);E.courant(S2);k=0;
  while(!S2.fini&&k++<20){if(S2.evt)S2.evt=null;E.choisirTitulaires(S2.teams[0]);const r=E.jouerJournee(S2);kromOK=((S2.reliques&&S2.reliques.liste)||[]).length>0;if(r)scan(r,'solo g'+g+' j'+k)}}
const n=Object.values(fautes).reduce((a,L)=>a+L.length,0);
console.log(nG+' gazettes, '+nT+' textes passés au crible.');
Object.keys(fautes).forEach(k=>{console.log('✗ '+k+' : '+fautes[k].length);fautes[k].slice(0,+process.env.N||6).forEach(x=>console.log('    '+x))});
console.log(n?'✗ '+n+' texte(s) fautif(s)':'✓ aucun texte cassé');process.exit(n?1:0);
