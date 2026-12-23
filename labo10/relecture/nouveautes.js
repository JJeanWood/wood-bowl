// Liste, bloc par bloc, les chaînes de texte absentes de la version du 16/12 (à relire une à une)
const fs=require('fs');const {parse}=require('./reserves.js');
const AV='/home/claude/gazette-avant',ICI=process.argv[2]||'.';
const dec=l=>l.slice(1,-1).replace(/\\(['"`])/g,'$1');
const RE=/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
const vieux=new Set();['gazette.js','gazette2.js','moteur.js'].forEach(f=>(fs.readFileSync(AV+'/'+f,'utf8').match(RE)||[]).forEach(l=>vieux.add(dec(l))));
let tot=0,neuf=0;
for(const f of (process.argv[3]||'gazette.js,gazette2.js').split(',')){console.log('\n################ '+f);
  for(const b of parse(ICI+'/'+f)){const L=(b.txt.match(RE)||[]).map(dec).filter(t=>t.length>=4&&/[a-zà-ÿ]{3}/i.test(t)&&/[ {]/.test(t));const N=L.filter(t=>!vieux.has(t));tot+=L.length;neuf+=N.length;
    if(N.length){console.log('\n== '+b.nom+' (l.'+b.l+') : '+L.length+' chaînes, '+N.length+' nouvelles');N.forEach(t=>console.log('  '+t))}}}
console.error(tot+' chaînes, '+neuf+' nouvelles');
