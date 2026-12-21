(sel)=>{const root=document.querySelector(sel)||document.body;const ferme=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const d=x.parentElement;if(d&&d.tagName==='DETAILS'&&!d.open&&x.tagName!=='SUMMARY')return true}return false};const V=e=>{if(ferme(e))return false;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity)>0.05};
let mots=0;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||!V(p))continue;const cs=getComputedStyle(p);if(cs.position==='fixed'&&!root.contains(p))continue;mots+=(n.textContent||'').split(/\s+/).filter(x=>/[\p{L}\p{N}]/u.test(x)).length}
const tou=[...root.querySelectorAll('button,a[href],[data-act],[data-l],select,input,textarea,summary,[role=button]')].filter(V);const uniq=new Set(tou);
const petits=[...uniq].filter(e=>{const r=e.getBoundingClientRect();return r.height<40||r.width<40}).length;
const coulT=new Set(),coulF=new Set(),tailles=new Set(),polices=new Set();let boites=0;
root.querySelectorAll('*').forEach(e=>{if(!V(e))return;const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
 if([...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())){coulT.add(cs.color);tailles.add(cs.fontSize);polices.add(cs.fontFamily.split(',')[0])}
 const bg=cs.backgroundColor;const hasBg=bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent';const hasB=parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'&&parseFloat(cs.borderLeftWidth)>0;
 if(hasBg)coulF.add(bg);if((hasBg||hasB)&&r.width*r.height>3000&&!['BUTTON','INPUT','SELECT','IMG'].includes(e.tagName))boites++});
const H=Math.max(document.documentElement.scrollHeight,root.scrollHeight||0);
return{mots,touchables:uniq.size,petites_cibles:petits,couleurs_texte:coulT.size,couleurs_fond:coulF.size,encadres:boites,tailles_texte:tailles.size,polices:polices.size,hauteur:Math.round(root.getBoundingClientRect?Math.max(root.scrollHeight,root.getBoundingClientRect().height):H),ecrans:+(Math.max(root.scrollHeight,root.getBoundingClientRect().height)/844).toFixed(1)}}
