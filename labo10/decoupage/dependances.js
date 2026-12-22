const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const src=fs.readFileSync(process.argv[2],'utf8');
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
const LAZY=new Set(['addEventListener','setTimeout','setInterval','requestAnimationFrame','then','catch','finally']);
// top-level names
const top=new Map(); // name -> {pos,kind,fn(node of function body or null)}
for(const n of ast.body){
  if(n.type==='FunctionDeclaration')top.set(n.id.name,{pos:n.start,kind:'function',fn:n});
  else if(n.type==='VariableDeclaration')for(const d of n.declarations){
    const isFn=d.init&&/Function/.test(d.init.type);
    if(d.id.type==='Identifier')top.set(d.id.name,{pos:n.start,kind:n.kind,fn:isFn?d.init:null,init:d.init});
    else walk.simple(d.id,{Identifier(x){top.set(x.name,{pos:n.start,kind:n.kind,fn:null})}});
  }
}
// references in a node; mode 'all' or 'eager'
function refs(node,mode){
  const out=new Set();
  (function rec(n,parent,key){
    if(!n||typeof n.type!=='string')return;
    if(n.type==='Identifier'){
      if(parent&&parent.type==='MemberExpression'&&key==='property'&&!parent.computed)return;
      if(parent&&parent.type==='Property'&&key==='key'&&!parent.computed)return;
      if(parent&&parent.type==='MethodDefinition'&&key==='key')return;
      if(top.has(n.name))out.add(n.name);return}
    if(mode==='eager'&&/Function/.test(n.type)&&n!==node){
      // nested function: eager only if IIFE callee or argument to non-lazy call
      let eager=false;
      if(parent&&parent.type==='CallExpression'){
        if(key==='callee')eager=true;
        else{const c=parent.callee;const nm=c.type==='MemberExpression'?(c.property.name||''):(c.name||'');eager=!LAZY.has(nm)}
      }
      if(!eager){ // lazy, but note it
        return}
    }
    for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];
      if(Array.isArray(v))v.forEach(x=>rec(x,n,k));else if(v&&typeof v.type==='string')rec(v,n,k)}
  })(node,null,null);
  return out;
}
const cache=new Map();
function closure(name,seen){ // all function decl / fn-const reachable from calling name
  if(seen.has(name))return;seen.add(name);
  const t=top.get(name);if(!t||!t.fn)return;
  let r=cache.get(name);if(!r){r=refs(t.fn,'all');cache.set(name,r)}
  for(const x of r)closure(x,seen);
}
const lig=p=>src.slice(0,p).split('\n').length;
const B=i=>Buffer.byteLength(src.slice(0,i));
const cons=[];
for(const n of ast.body){
  if(n.type==='FunctionDeclaration')continue;
  let nodes=[n];
  if(n.type==='VariableDeclaration')nodes=n.declarations.filter(d=>d.init&&!/Function/.test(d.init.type)).map(d=>d.init);
  for(const nd of nodes){
    const direct=refs(nd,'eager');const seen=new Set();
    for(const x of direct)closure(x,seen);
    let far=null;
    for(const x of seen){const t=top.get(x);if(t.kind==='function'&&t.pos>n.start){if(!far||t.pos>far.pos)far={name:x,pos:t.pos}}}
    // direct refs to later let/const would be TDZ in original: report as sanity
    for(const x of direct){const t=top.get(x);if(t.kind!=='function'&&t.pos>n.start)console.log('TDZ?? l.'+lig(n.start),x)}
    if(far){
      // which direct refs lead forward
      const via=[...direct].filter(x=>{const s=new Set();closure(x,s);return [...s].some(y=>{const t=top.get(y);return t.kind==='function'&&t.pos>n.start})});
      cons.push({l:lig(n.start),from:B(n.start),to:B(far.pos),lto:lig(far.pos),far:far.name,via:via.join(','),txt:src.slice(n.start,n.start+60).replace(/\n/g,' ')});
    }
  }
}
for(const c of cons)console.log(`l.${c.l} (${c.from}) -> l.${c.lto} (${c.to}) ${c.far} via [${c.via.slice(0,120)}] :: ${c.txt}`);
fs.writeFileSync('cons.json',JSON.stringify(cons));
console.log('--- précis : références directes vers une function déclarée plus loin');
for(const n of ast.body){
  if(n.type==='FunctionDeclaration')continue;
  let nodes=[n];
  if(n.type==='VariableDeclaration')nodes=n.declarations.filter(d=>d.init&&!/Function/.test(d.init.type)).map(d=>d.init);
  for(const nd of nodes){
    for(const x of refs(nd,'eager')){const t=top.get(x);if(t.kind==='function'&&t.pos>n.start)console.log(`l.${lig(n.start)} (${B(n.start)}) réf directe ${x} l.${lig(t.pos)} (${B(t.pos)})`)}
    // appels réels au chargement
    const called=new Set();
    (function rec(n2,parent,key){if(!n2||typeof n2.type!=='string')return;
      if(/Function/.test(n2.type)){let eager=false;if(parent&&parent.type==='CallExpression'){if(key==='callee')eager=true;else{const c=parent.callee;const nm=c.type==='MemberExpression'?(c.property.name||''):(c.name||'');eager=!LAZY.has(nm)}}if(!eager)return}
      if((n2.type==='CallExpression'||n2.type==='NewExpression')&&n2.callee.type==='Identifier'&&top.has(n2.callee.name))called.add(n2.callee.name);
      if(n2.type==='TaggedTemplateExpression'&&n2.tag.type==='Identifier'&&top.has(n2.tag.name))called.add(n2.tag.name);
      for(const k in n2){if(k==='type'||k==='start'||k==='end')continue;const v=n2[k];if(Array.isArray(v))v.forEach(x=>rec(x,n2,k));else if(v&&typeof v.type==='string')rec(v,n2,k)}
    })(nd,null,null);
    if(called.size){const seen=new Set();for(const x of called)closure(x,seen);
      const fw=[...seen].filter(y=>{const t=top.get(y);return t.kind==='function'&&t.pos>n.start});
      console.log(`l.${lig(n.start)} appelle au chargement [${[...called].join(',')}] ; fonctions atteintes définies plus loin : ${fw.length?fw.map(y=>y+'@l.'+lig(top.get(y).pos)).join(' ').slice(0,300):'aucune'}`)}
  }
}
