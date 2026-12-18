/* 18/12 (MAJ inter saison 1-2, étape 8) : les consignes sans cycle. node multijoueur/test_consignes.js [dossier du jeu]
   Plus aucun bonus « consigne contre consigne » ; chaque consigne autour de 50 % contre un tirage uniforme des autres ; plus de pierre-feuille-ciseaux
   dans la matrice ; les identités (prudente protège, brutale fait mal et prend des cartons) ; textes d'aide sans « cycle ». */
const fs=require('fs'),cp=require('child_process'),path=require('path');const dir=process.argv[2]||path.join(__dirname,'..');
let err=0;const ok=(c,m)=>{if(!c){err++;console.log('  ✗',m)}else if(process.env.V)console.log('  ✓',m)};
const src=fs.readFileSync(dir+'/moteur.js','utf8'),jeu=fs.readFileSync(dir+'/jeu.js','utf8');
ok(!/C\[o\]\.consigne==='prudent'\?CONS_K\.prudArb|CONS_K\.prudEsquive:1|CONS_K\.riposte:1/.test(src),'plus de bonus consigne contre consigne dans le moteur');
ok(!/if\(o\.consigne==='brutal'\)return'prudent'/.test(src),'le stratège ne « contre » plus leur consigne');
ok(!/Un cycle : (la )?prudente? bat/.test(jeu),'l\'aide ne parle plus de cycle');
const out=cp.execFileSync('node',[path.join(dir,'labo10/mesure_consignes.js'),'36',dir],{encoding:'utf8'});
const lig=c=>out.split('\n').find(l=>l.startsWith(c.padEnd(12)))||'';const unif=c=>{const m=out.match(new RegExp('  '+c+'\\s+([\\d.]+) %'));return m?+m[1]:NaN};
['prudent','normal','brutal'].forEach(c=>{const u=unif(c);ok(u>=46&&u<=54,c+' contre un tirage uniforme : '+u+' % (autour de 50)');
  const row=lig(c).trim().split(/\s+/).slice(1).map(Number);ok(row.length===3&&row.every(x=>Math.abs(x-50)<=6),c+' : pas de pierre-feuille-ciseaux ('+row.join(' / ')+')')});
const id=c=>{const l=out.split('\n').find(x=>x.trim().startsWith(c+' ')&&/infligés/.test(x))||'';const g=k=>+((l.match(new RegExp(k+' ([\\d.]+)'))||[])[1]);return{bi:g('infligés'),bs:g('subis'),ca:g('cartons')}};
const P=id('prudent'),N=id('normal'),B=id('brutal');
ok(B.bi>N.bi&&N.bi>P.bi,'blessés infligés : brutale > normale > prudente ('+B.bi+' / '+N.bi+' / '+P.bi+')');
ok(P.bs<N.bs&&P.bs<B.bs,'la prudente protège ses joueurs ('+P.bs+' blessés subis)');ok(B.ca>N.ca&&N.ca>P.ca,'cartons : brutale > normale > prudente');
console.log(err?'✗ '+err+' erreur(s)':'OK : consignes sans cycle');process.exit(err?1:0);
