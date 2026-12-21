globalThis.__MK=JSON.parse(process.env.MK||'{}');
const L={};const E=require('./lib.js')(process.env.WB||'/home/claude/wt-moteur')(L);const D=[];
L.f=(S,A,B,o,r)=>{const F=r.facteurs;if(!F||!r.rapport)return;const lg=x=>x?.5*(Math.log(x.a)+Math.log(x.d)):0;
 for(const i of [0,1]){const oo=1-i;const cles=new Set(['talent']);[0,1].forEach(k=>Object.keys(F[k]).forEach(c=>{if(c!=='_talent')cles.add(c)}));
  const val=(k,c)=>c==='talent'?lg(F[k]._talent):lg(F[k][c]);let z=0;cles.forEach(c=>{z+=val(i,c)-val(oo,c)});
  const t=Math.log(r.rapport[i])+Math.log(r.rapport[oo]);const y=r.score[i]>r.score[oo]?0:r.score[i]==r.score[oo]?1:2;D.push([z,t,y,Math.log(r.rapport[i])-Math.log(r.rapport[oo])]);break}};
const races=['humain','orque','nain','elfe','elfenoir','gobelin'];
for(let g=1;g<=+(process.argv[2]||40);g++){E.setR(E.graine(9000+g));const S=E.nouvellePartie('T',races[g%6]);E.courant(S);
 for(let s=0;s<2;s++){let k=0;while(S.phase==='saison'&&!S.fini&&k++<200){E.choisirTitulaires(S.teams[0]);E.jouerJournee(S)}if(S.phase==='inter')E.nouvelleSaison(S)}}
const sig=x=>1/(1+Math.exp(-x));
function ll(p){const[a,b,c,e,f]=p;let s=0;for(const[z,t,y]of D){const v=sig(a+b*z+c*t+e*Math.abs(z)+f*Math.min(0,t)**2),d=sig(a-b*z+c*t+e*Math.abs(z)+f*Math.min(0,t)**2);const n=Math.max(1e-4,1-v-d);s+=Math.log(Math.max(1e-4,y===0?v:y===1?n:d))}return s/D.length}
let p=[-.45,8.7,.1,-.37,0];let best=ll(p);console.log('n',D.length,'actuel',best.toFixed(4));
for(let it=0;it<400;it++){const st=[.2,1,.5,.5,.5].map(x=>x*Math.pow(.99,it));for(let k=0;k<5;k++)for(const sgn of[1,-1]){const q=p.slice();q[k]+=sgn*st[k];const v=ll(q);if(v>best){best=v;p=q}}}
console.log('ajusté',p.map(x=>x.toFixed(3)).join(' '),best.toFixed(4));
// calibration par tranches de t
const bins={};for(const[z,t,y]of D){const k=t<-.8?'t<-0.8':t<-.3?'-0.8..-0.3':t<0?'-0.3..0':t<.3?'0..0.3':'>0.3';const B=bins[k]=bins[k]||{n:0,nul:0,pn0:0,pn1:0};B.n++;if(y===1)B.nul++;
 const f=(a,b,c,e,g)=>{g=g||0;const v=sig(a+b*z+c*t+e*Math.abs(z)+g*Math.min(0,t)**2),d=sig(a-b*z+c*t+e*Math.abs(z)+g*Math.min(0,t)**2);return 1-v-d};B.pn0+=f(-.448,8.672,.107,-.368,0);B.pn1+=f(...p)}
Object.entries(bins).forEach(([k,B])=>console.log(k,'n',B.n,'nuls réels',(B.nul/B.n).toFixed(3),'prévu avant',(B.pn0/B.n).toFixed(3),'après',(B.pn1/B.n).toFixed(3)));
