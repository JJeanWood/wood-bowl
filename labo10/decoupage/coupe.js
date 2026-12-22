const fs=require('fs'),acorn=require('acorn');
const dir=process.argv[2];
const buf=fs.readFileSync(dir+'/jeu.js');const src=buf.toString('utf8');
const comments=[];const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',onComment:(b,t,s,e)=>comments.push([s,e])});
// [nom, ligne du premier énoncé du fichier]
const plan=[['jeu-base.js',1],['jeu-intersaison.js',409],['jeu-gazette.js',589],['jeu-marche.js',971],['jeu-fiche.js',1290],['jeu-vestiaire.js',1490],['jeu-match.js',1707],['jeu-plan.js',2042],['jeu-plateau.js',2279],['jeu-equipe.js',2730],['jeu-courrier.js',3085],['jeu-club.js',3206],['jeu-rendu.js',3430],['jeu-actions.js',3848]];
const debLigne=[0];for(let i=0;i<src.length;i++)if(src[i]==='\n')debLigne.push(i+1);
const ligneDe=p=>{let a=0,b=debLigne.length-1;while(a<b){const m=(a+b+1)>>1;if(debLigne[m]<=p)a=m;else b=m-1}return a+1};
const cuts=[0];
for(let k=1;k<plan.length;k++){
  const L=plan[k][1];const i=ast.body.findIndex(n=>ligneDe(n.start)===L);
  if(i<1)throw new Error('pas d\'énoncé commençant ligne '+L);
  if(ligneDe(ast.body[i-1].start)===L)throw new Error('plusieurs énoncés ligne '+L);
  const prev=ast.body[i-1],cur=ast.body[i];
  let l=ligneDe(prev.end)+1; // première ligne après la fin de l'énoncé précédent
  const dansCom=p=>comments.some(([s,e])=>p>s&&p<e);
  while(dansCom(debLigne[l-1]))l++;
  const c=debLigne[l-1];
  if(!(c>=prev.end&&c<=cur.start))throw new Error('coupe impossible ligne '+L);
  cuts.push(c);console.log(plan[k][0],'commence ligne',l,'(énoncé ligne',L+')');
}
cuts.push(src.length);
const STRICT="'use strict';\n";const noms=[];
for(let k=0;k<plan.length;k++){
  const part=src.slice(cuts[k],cuts[k+1]);
  if(k>0&&!part.length)throw 0;
  fs.writeFileSync(dir+'/'+plan[k][0],(k>0?STRICT:'')+part);noms.push(plan[k][0]);
  console.log(plan[k][0],Buffer.byteLength(part)+(k>0?STRICT.length:0));
}
fs.writeFileSync(dir+'/jeu_fichiers.json',JSON.stringify(noms,null,1)+'\n');
