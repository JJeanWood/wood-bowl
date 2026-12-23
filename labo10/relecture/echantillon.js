// Relecture : écrit trois gazettes solo complètes (une victoire, un nul, une défaite), telles qu'elles sortent. node labo10/relecture/echantillon.js [graine] > labo10/relecture/echantillon.md
const {E,S,dump}=require('./lire_gazette.js');
const NOMS={article:'La une',analyse:'Vu de la buvette (l\'analyse)',pourquoi:'Pourquoi ?',tournant:'Le tournant',coulisses:'Les coulisses',rubriques:'Les rubriques (Gaspard, horoscope, courrier, capitaine)',ailleurs:'Ailleurs',matchs:'Les autres matchs',prochain:'Prochain match',breve:'La brève',recits:'Feuilletons et rivalités',tableau:'Le tableau noir',bref:'La une en bref',carnet:'Le carnet du club',homme:'L\'homme du match',vente:'Vente',reliques:'Reliques',coupe:'Coupe',final:'Fin de saison'};
const vus={};const out=['# Trois gazettes solo, telles qu\'elles sortent après la relecture du 22/12\n','Produit par `node labo10/relecture/echantillon.js` (club « Les Guiboles », graine '+(+process.argv[3]||311)+'). Chaque ligne est un texte de la gazette ; le nom entre crochets dit où il s\'affiche.\n'];
for(let j=1;j<=10&&Object.keys(vus).length<3;j++){if(S.evt)S.evt=null;E.choisirTitulaires(S.teams[0]);const r=E.jouerJournee(S);const m=(r.article&&r.article.score)||null;
  const b=r.bref||{};const k=b.r;if(!k||vus[k])continue;if(r.final)continue;vus[k]=1;
  out.push('\n## '+({v:'Une victoire',n:'Un nul',d:'Une défaite'})[k]+' : journée '+j+', '+(b.dom?'à domicile':'à l\'extérieur')+' contre '+b.adv+' ('+b.sc.join(' – ')+')\n');
  Object.keys(r).forEach(c=>{const L=[];L.min=12;dump(r[c],'',new Set(),L);if(!L.length)return;out.push('\n### '+(NOMS[c]||c)+'\n');L.forEach(([p,t])=>out.push('- '+(p?'*'+p+'* : ':'')+t))})}
console.log(out.join('\n'));
