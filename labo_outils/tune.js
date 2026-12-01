const {E,mesure}=require('/tmp/labo/equil2.js');const K=E.LEG_K;const N=+process.argv[2]||500;
const L=id=>E.LEG_AMIS.find(l=>l.id===id);
const jobs=[ // [légende, clé, min, max, cible, mesure, sens]
 ['A01','delire',1.0,1.35,.155,'pts'],
 ['A03','sangAtt',1.0,1.25,.155,'pts'],
 ['A04','folieAtt',1.0,1.25,.155,'pts'],
 ['A05','quartierCoup',1.0,3.0,.30,'inf'],
 ['A06','chapPoss',0,.05,.155,'pts'],
 ['A07','carapaceDef',1.0,1.15,.155,'pts'],
 ['A08','punkCoup',1.0,3.0,.30,'inf'],
 ['A09','envolDef',.3,1.0,.155,'pts',-1],
 ['A02','maitreAtt',1.0,1.2,.17,'pts','acharnement'],
 ['A10','marioSwitch',0,1,.13,'pts','humain'],
];
const only=process.argv[3];
for(const [id,k,lo0,hi0,cible,quoi,x] of jobs){if(only&&!only.split(',').includes(id))continue;
  const sens=x===-1?-1:1,mode=x==='acharnement'?'acharnement':(id==='A10'?null:null);
  let lo=lo0,hi=hi0;for(let it=0;it<9;it++){const mid=(lo+hi)/2;K[k]=mid;const m=mesure(L(id),mode,N);const v=quoi==='pts'?m.dpts:m.dinf;
    if((v<cible)===(sens>0))lo=mid;else hi=mid}
  K[k]=+((lo+hi)/2).toFixed(3);const m=mesure(L(id),x==='acharnement'?'acharnement':null,N*2);
  console.log(id,L(id).nom.padEnd(28),k,'=',K[k],' pts',m.dpts.toFixed(3),' bless.inf',m.dinf.toFixed(3))}
