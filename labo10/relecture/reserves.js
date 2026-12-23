// Liste les constantes/fonctions de premier niveau d'un fichier avec taille et nb de chaînes
const fs=require('fs');
function parse(f){const src=fs.readFileSync(f,'utf8');const lines=src.split('\n');const out=[];let cur=null;
 lines.forEach((l,i)=>{const m=l.match(/^(?:const|let|var|function)\s+([A-Za-z0-9_$]+)/)||l.match(/^([A-Z][A-Za-z0-9_$.\[\]']+)\s*=(?!=)/)||l.match(/^(A|Object\.assign|[A-Za-z_$][\w$.]*\.push|[A-Za-z_$][\w$.]*)\(/);
  if(m&&!/^\s/.test(l)){cur={nom:m[1],l:i+1,txt:''};out.push(cur)}
  if(cur)cur.txt+=l+'\n'});
 out.forEach(o=>{o.oct=o.txt.length;o.str=(o.txt.match(/'(?:[^'\\\n]|\\.){12,}'|"(?:[^"\\\n]|\\.){12,}"|`(?:[^`\\]|\\.){12,}`/g)||[])});
 return out}
module.exports={parse};
if(require.main===module){const f=process.argv[2];parse(f).forEach(o=>console.log(o.l+'\t'+o.oct+'\t'+o.str.length+'\t'+o.nom+'\t'+o.txt.slice(0,70).replace(/\n/g,' ')))}
