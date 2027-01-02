import functools,http.server,threading,base64,wave,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.goto('http://127.0.0.1:%d/mesure.html'%h.server_port)
    r=pg.evaluate("""async()=>{const T="Ah, vous voilà, patron ! Moi, c'est Barnabus Crâne-Fêlé, ancien pilier du club et aujourd'hui votre intendant.";const R=[];
    for(let k=0;k<10;k++){const c=new OfflineAudioContext(2,44100*4,44100),g=c.createGain();g.connect(c.destination);const F=fabrique(c,g);F.raz();const S=F.L[k],m={v:-9};let nb=0;
     for(let n=1;n<=T.length;n++){const q=quand(T,n,S,m),t=.05+n*.024;if(!q)continue;nb++;(q==='fin'||q==='virg')?S.p(t,q==='fin'):S.l(t,n,q==='mot')}
     const B=await c.startRendering(),d=B.getChannelData(0),l=c.createBuffer?0:0;
     // niveau percu : filtre A approximatif par passe-haut/passe-bas rejoue hors ligne
     const c2=new OfflineAudioContext(1,44100*4,44100),s=c2.createBufferSource(),h1=c2.createBiquadFilter(),h2=c2.createBiquadFilter();s.buffer=B;h1.type='highpass';h1.frequency.value=350;h2.type='peaking';h2.frequency.value=2800;h2.gain.value=3;s.connect(h1);h1.connect(h2);h2.connect(c2.destination);s.start();const e=(await c2.startRendering()).getChannelData(0);
     const rms=x=>{let a=0;for(let i=0;i<44100*3;i++)a+=x[i]*x[i];return Math.sqrt(a/132300)};let pk=0;for(const x of d)pk=Math.max(pk,Math.abs(x));R.push([S.n,nb,+pk.toFixed(3),+rms(d).toFixed(4),+rms(e).toFixed(4)])}return R}""")
    G=[round(min(.05/max(x[4],.001),.6/x[2]),2) for x in r]
    for x,g in zip(r,G):print(x,g,'niveau',round(x[4]*g,3))
    open('gains.js','w').write('const GAINS='+json.dumps(G)+';\n')
    b.close()
