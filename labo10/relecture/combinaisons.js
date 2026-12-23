// Relecture : écrit les phrases ASSEMBLÉES (début + fin tirés au sort) pour les relire.
// node labo10/relecture/combinaisons.js            → labo10/relecture/combinaisons/<catégorie>.txt (toutes les combinaisons, ou 300 au hasard)
// node labo10/relecture/combinaisons.js morceaux   → chaque morceau une fois, avec un club au pluriel et une joueuse (ce qu'on relit en entier)
const fs=require('fs'),path=require('path'),dir=path.join(__dirname,'../..');
const E=new Function(['moteur.js','legendes.js','carriere.js','gazette.js','gazette2.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n')+
  '\nreturn{nouvellePartie,graine,setR:f=>{R=f},courant,COMPO,TITRES_COMPO,COMPO_CHAPO,COMPO_BREVE,corrigerClubs,elide,deN,aN,remplir}')();
E.setR(E.graine(5));const S=E.nouvellePartie('Les Guiboles','humain');E.courant(S);
const J=S.teams.flatMap(T=>T.joueurs),F=J.filter(p=>p.sexe==='f'),M=J.filter(p=>p.sexe!=='f');
const clubs=[S.teams[0].court,S.teams[1].court,'Les Gros Bras','La Horde','Orques de Fange'];
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};const pk=a=>a[Math.floor(rnd()*a.length)];
function vals(k){const e=clubs[k%clubs.length],a=clubs[(k+1)%clubs.length],j=(k%2?F:M)[k%5],v=(k%3?M:F)[(k+2)%5],p=(k%4<2?F:M)[(k+3)%5];
  return{j:j.nom,v:v.nom,p:p.nom,f:M[1].nom,e,a,da:E.deN(a),de:E.deN(e),s:'2-1',n:'2 matchs',m:'78e',W:e,L:a,dW:E.deN(e),dL:E.deN(a),aL:E.aN(a),A:e,B:a,r:M[2].nom}}
const fini=t=>E.corrigerClubs(S,E.elide(t));
const cats=Object.assign({},E.COMPO);Object.keys(E.TITRES_COMPO).forEach(k=>cats['titre_'+k]=E.TITRES_COMPO[k]);cats.chapo=E.COMPO_CHAPO;cats.breve=E.COMPO_BREVE;
const out=path.join(__dirname,'combinaisons');
if(process.argv[2]==='morceaux'){Object.keys(cats).forEach(c=>{const P=cats[c];console.log('\n=== '+c);P.forEach((pool,k)=>pool.forEach((m,x)=>{const parts=P.map((q,z)=>z===k?m:q[(x*3+z)%q.length]);let t=parts.join('');if(/^titre_/.test(c)&&/[.!?…»]\s*$/.test(parts[0]))t=parts[0];console.log((k?'  fin : ':'début : ')+fini(E.remplir(t,vals(x+k))))}))})}
else Object.keys(cats).forEach(c=>{const P=cats[c];const n=P.reduce((a,p)=>a*p.length,1);const L=[];
  if(n<=400){const rec=(k,parts)=>{if(k===P.length){L.push(parts.join(''));return}P[k].forEach(m=>rec(k+1,parts.concat(m)))};rec(0,[])}else for(let i=0;i<300;i++)L.push(P.map(pk).join(''));
  fs.writeFileSync(path.join(out,c+'.txt'),'# '+c+' : '+n+' combinaisons possibles, '+L.length+' écrites ici\n'+L.map((t,i)=>fini(E.remplir(t,vals(i)))).join('\n')+'\n')});
