// Relecture de la gazette (22/12) : retire ou corrige des phrases dans un fichier .js sans toucher au code.
// usage : node retoucher.js <fichier.js> <liste.txt>
// liste : « - extrait »            retire LA chaîne (unique) qui contient l'extrait
//         « -* extrait »           retire TOUTES les chaînes qui contiennent l'extrait
//         « ~ ancien => nouveau »  corrige dans LA chaîne (unique) qui contient « ancien »
//         « ~* ancien => nouveau » corrige partout
// Les extraits s'écrivent en clair (apostrophes sans barre oblique). Lignes vides et « # » ignorées.
const fs=require('fs');const [,,F,LST]=process.argv;let src=fs.readFileSync(F,'utf8');
const RE=/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
const dec=l=>l.slice(1,-1).replace(/\\(['"`])/g,'$1');
const enc=(q,t)=>q+t.replace(new RegExp('(?<!\\\\)'+q,'g'),'\\'+q)+q;
function lits(){const L=[];let m;RE.lastIndex=0;while((m=RE.exec(src))){const c=m[0][0];if(c==='/')continue;L.push({a:m.index,b:m.index+m[0].length,q:c,t:dec(m[0])})}return L}
let ok=0,ko=0;
for(const ligne of fs.readFileSync(LST,'utf8').split('\n')){if(!ligne.trim()||ligne[0]==='#')continue;
  const m=ligne.match(/^(-\*?|~\*?)\s(.*)$/);if(!m){console.log('?? '+ligne);ko++;continue}
  const tous=m[1].length>1,op=m[1][0];let ext=m[2],neuf=null;if(op==='~'){const k=ext.indexOf(' => ');if(k<0){console.log('?? '+ligne);ko++;continue}neuf=ext.slice(k+4);ext=ext.slice(0,k)}
  const T=lits().filter(l=>l.t.includes(ext));
  if(!T.length){console.log('INTROUVABLE '+ligne);ko++;continue}
  if(T.length>1&&!tous){console.log('AMBIGU ('+T.length+') '+ligne);ko++;continue}
  for(const l of T.reverse()){
    if(op==='~'){src=src.slice(0,l.a)+enc(l.q,l.t.split(ext).join(neuf))+src.slice(l.b)}
    else{let a=l.a,b=l.b;const ap=src.slice(b).match(/^\s*,/);if(ap)b+=ap[0].length;else{const av=src.slice(0,a).match(/,\s*$/);if(av)a-=av[0].length}
      src=src.slice(0,a)+src.slice(b)}
    ok++}}
fs.writeFileSync(F,src);console.log(ok+' retouche(s), '+ko+' échec(s)');
try{new Function(src)}catch(e){console.log('ATTENTION : le fichier ne se lit plus : '+e.message)}
