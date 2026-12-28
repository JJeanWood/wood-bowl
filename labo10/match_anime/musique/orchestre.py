"""L'orchestre (28/12, Juju : « que les instruments soient mieux joués, que le son soit meilleur »).
Joue notes.json (compose_match.py) avec de VRAIS enregistrements d'orchestre : VSCO 2 Community Edition (domaine public, CC0, github.com/sgossner/VSCO-2-CE).
python3 orchestre.py <dossier> <copie de VSCO-2-CE> : écrit un .f32 par morceau, puis finir.py.
Chaque note : attaque piquée ou tenue selon sa durée, enregistrement choisi selon la force, jamais deux fois le même coup d'archet, phrasé, léger décalage de chaque pupitre, place dans la salle."""
import sys,json,glob,re,os,random,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,resample_poly
from scipy.ndimage import map_coordinates
D,V=sys.argv[1],sys.argv[2]; SR=44100; BT=60/144; AP=2.2
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def lire(f):
    a,r=sf.read(f,dtype='float32',always_2d=True)
    if a.shape[1]==1: a=np.repeat(a,2,1)
    if r!=SR: a=resample_poly(a,SR,r,axis=0).astype(np.float32)
    e=np.abs(a).max(1); k=np.convolve(e,np.ones(64)/64,'same'); s=np.argmax(k>k.max()*.06); return a[max(0,s-90):]
def hauteur(a,classe):
    """la hauteur vraie : la note du nom à l'octave près, la justesse mesurée"""
    m=a.mean(1); i=int(.06*SR); m=m[i:i+int(.35*SR)]
    if len(m)<4000: m=a.mean(1)
    m=m*np.hanning(len(m)); N=1<<17; S=np.abs(np.fft.rfft(m,N)); df=SR/N; best=(0,0,0)
    for o in range(1,8):
        p=12*(o+1)+classe; f=440*2**((p-69)/12)
        if f<30 or f>2600: continue
        for c in np.arange(-45,46,5):
            g=f*2**(c/1200); h=[S[int(g*k/df+.5)] for k in range(1,9) if g*k<SR/2]; im=[S[int(g*(k+.5)/df+.5)] for k in range(0,8) if g*(k+.5)<SR/2]
            sc=sum(np.sqrt(h))-1.0*sum(np.sqrt(im))
            if sc>best[0]: best=(sc,p,c)
    return best[1],best[2]
def justesse(a,p):
    """l'écart exact en centièmes, mesuré sur les harmoniques 1 à 8 (médiane pondérée)"""
    m=a.mean(1)[int(.05*SR):int(.7*SR)]
    if len(m)<3000: return 0
    m=m*np.hanning(len(m)); N=1<<18; S=np.abs(np.fft.rfft(m,N)); df=SR/N; f=440*2**((p-69)/12); r=[]
    for h in range(1 if p>50 else 2,9):
        if f*h>9000: break
        i,j=int(f*h*2**(-.05)/df),int(f*h*2**(.05)/df); k=i+int(np.argmax(S[i:j])); r.append((1200*np.log2(k*df/(f*h)),S[k]))
    r.sort(); w=np.cumsum([x[1] for x in r]); return r[int(np.searchsorted(w,w[-1]/2))][0]
def banque(dos,cache={}):
    if dos in cache: return cache[dos]
    B={}; brut=[]
    for f in sorted(glob.glob(V+'/'+dos+'/*.wav')):
        x=re.search(r'_([A-G])(#|b)?(-?\d)(?:_v(\d))?(?:_(?:rr)?(\d))?',os.path.basename(f))
        if not x: continue
        a=lire(f); cl=NN[x[1]]+(1 if x[2]=='#' else -1 if x[2]=='b' else 0); p,c=hauteur(a,cl%12); brut.append([int(x[3])*12+cl%12,p,c,int(x[4] or 1),a])
    if not brut: print('vide',dos); return cache.setdefault(dos,{})
    dec=int(np.median([b[1]-b[0] for b in brut])); print(dos,len(brut),'octave',dec,'accord',sum(b[1]-b[0]==dec for b in brut),'/',len(brut))
    for n,p,c,v,a in brut: B.setdefault(n+dec,{}).setdefault(v,[]).append((justesse(a,n+dec),a,parle(a)))
    for V_ in B.values():
        for v in V_: V_[v]=[x for x in V_[v] if abs(x[0])<45] or V_[v]   # une prise trop fausse ne sert pas s'il y en a une autre
    return cache.setdefault(dos,B)
def parle(a):
    """le temps que met la note à parler (moitié de sa crête) : on la lance d'autant plus tôt"""
    e=np.convolve(np.abs(a[:int(.4*SR)]).max(1),np.ones(200)/200,'same'); return min(.075,max(0,np.argmax(e>e.max()*.5)/SR-.016))
rr={}; AV=[0]
def jouer(dos,p,v,dur,rel,att=0,ouv=1.0,alea=None):
    """v 0..1. renvoie le son de la note"""
    B=banque(dos); n=min(B,key=lambda k:abs(k-p)+(.3 if k>p else 0)); L=sorted(B[n]); k=L[min(len(L)-1,int(v*len(L)*.999))]; T=B[n][k]; q=rr.get((dos,n,k),random.randrange(9))+1; rr[(dos,n,k)]=q; c,a,AV[0]=T[q%len(T)]
    r=2**((p-n-c/100+(alea or 0)/100)/12); m=min(int((dur+rel)*SR),int((len(a)-2)/r)); x=np.arange(m)*r
    y=np.stack([map_coordinates(a[:,i],[x+att*SR*0],order=1 if abs(r-1)<1e-4 else 3,mode='nearest',prefilter=abs(r-1)>1e-4) for i in(0,1)],1).astype(np.float32)
    pk=np.abs(a[:int(.6*SR)]).max(); y*=(.30+.70*v**1.4)*.5/pk
    f=min(m,int(rel*SR)); e=np.ones(m,np.float32); d=min(m,int(dur*SR))
    if d<m: e[d:]=np.cos(np.linspace(0,np.pi/2,m-d))**1.5
    else: e[-min(m,400):]*=np.linspace(1,0,min(m,400))
    return y*e[:,None]
def ajoute(P,y,t,g,pan):
    i=int(round(t*SR))
    if i<0: y=y[-i:].copy(); f=min(len(y),220); y[:f]*=np.linspace(0,1,f)[:,None]; i=0
    y=y[:len(P)-i]; w=.35  # largeur propre de l'enregistrement
    M=y.mean(1,keepdims=True); z=M+(y-M)*w; th=(pan+1)*np.pi/4; P[i:i+len(z)]+=z*np.array([np.cos(th),np.sin(th)],np.float32)*1.35*g
# pupitres : (banque courte, banque tenue, gain, place gauche-droite, envoi salle, avance/retard en s)
VS='Strings/Violin Section/'; SV='Strings/Solo Violin/'; CE='Strings/Cello Section/'; BR='Brass/'
PUP={0:[(SV+'spic',SV+'Arco Vib',1.25,-.22,.20,0),(VS+'Spic',VS+'susVib',1.10,-.5,.32,.004)],
     1:[(BR+'F Horn/stac',BR+'F Horn/sus',.62,-.12,.42,.002),(BR+'F Horn/stac',BR+'F Horn/sus',.50,.12,.46,.012)],
     3:[(CE+'spic',CE+'susvib',.80,.42,.22,0),('Strings/Solo Contrabass/Spic',None,.80,.5,.18,.003)],
     4:[(BR+'Trumpet/stac',BR+'Trumpet/sus',.74,.24,.36,0),(BR+'Tenor Trombone/stac',BR+'Tenor Trombone/sus',.66,.40,.38,.005)],
     5:[('Woodwinds/Flute/stac','Woodwinds/Flute/susvib',.85,-.05,.34,.002)],
     6:[(BR+'Tenor Trombone/stac',BR+'Tenor Trombone/sus',.90,.36,.32,.003),(BR+'Tuba/stac',None,.78,.46,.28,.004)]}
TESS={VS:(55,96),SV:(55,96),'F Horn':(38,77),'Trumpet':(54,82),'Trombone':(40,70),'Tuba':(28,60),'Flute':(60,96),CE:(36,69),'Contrabass':(28,55)}
def dans(dos,p):
    a,b=next(v for k,v in TESS.items() if k in dos)
    while p<a: p+=12
    while p>b: p-=12
    return p
C=lambda n:[V+'/Percussion/'+x for x in n]
def coups(motif): return sorted(glob.glob(V+'/Percussion/'+motif))
_p={}
def frappe(L,v,transp=1.0,dur=None):
    """L : liste de couches, chacune = fichiers en alternance"""
    k=L[min(len(L)-1,int(v*len(L)*.999))]; q=rr.get(k[0],0)+1; rr[k[0]]=q; f=k[q%len(k)]
    if f not in _p: _p[f]=lire(f)
    a=_p[f]
    if abs(transp-1)>.001:
        x=np.arange(int(len(a)/transp)-1)*transp; a=np.stack([map_coordinates(a[:,i],[x],order=1) for i in(0,1)],1)
    a=a*(.5/np.abs(a).max())*(.25+.75*v**1.5)
    if dur and len(a)>dur*SR: a=a[:int(dur*SR)].copy(); f=int(.25*len(a)); a[-f:]*=np.linspace(1,0,f)[:,None]**2
    return a.astype(np.float32)
GC=[coups('BDrumNewhit_v%d_*'%k) for k in range(1,8)]; CC=[coups('Snare2-HitSN_v%d_*'%k) for k in(1,3,5,7,9)]; TB=[coups('Tamb1-Hit_v%d_*'%k) for k in(1,2)]; TUM=[coups('Tumba-HitN_v%d_*'%k) for k in(1,2,3)]
CY=[coups('cymbal-crash1_%s_*'%k) for k in('mp','mf','ff')]; SU=[coups('susCymb1-hitstick_%s_*'%k) for k in('mp','f','fff')]; CLA=[coups('Claves1_Hit_v%d_*'%k) for k in(1,2,3)]; LOH=[coups('LogDrumHi*v%d_*'%k) for k in(1,2,3)]; LOB=[coups('LogDrumLo*v%d_*'%k) for k in(1,2,3)]; GONG=[coups('gongHit_mf*'),coups('gongHit_f.wav')]
def clap(v):  # des mains dans la tribune : une douzaine de claquements courts, tous un peu décalés
    n=int(.22*SR); o=np.zeros((n,2),np.float32)
    for _ in range(14):
        i=int(abs(random.gauss(0,.009))*SR); m=int(.05*SR); b=np.random.randn(m)*np.exp(-np.arange(m)/(SR*random.uniform(.004,.009))); f=random.uniform(900,2100); b=sosfilt(butter(2,[f*.6,f*1.6],'band',fs=SR,output='sos'),b); th=random.uniform(.15,1.4); m2=min(m,n-i); o[i:i+m2]+=(b[:m2,None]*np.array([np.cos(th),np.sin(th)])).astype(np.float32)
    return o/np.abs(o).max()*.30*v
def perc(p,v):
    """son, gain, place, salle"""
    if p==36: return[(frappe(GC,v*.95,1.15,1.1),.95,0,.16)]
    if p==38: return[(frappe(CC,v),.80,.08,.24)]
    if p==39: return[(clap(v),.9,0,.35)]
    if p==54: return[(frappe(TB,v),.36,-.35,.25)]
    if p==45: return[(frappe(TUM,v,.70,.9),.62,-.3,.28)]
    if p==41: return[(frappe(TUM,v,.55,1.0),.75,.3,.28),(frappe(GC,v,1.3,.8),.5,.3,.2)]
    if p==49: return[(frappe(CY,v),.62,-.2,.3)]
    if p==57: return[(frappe(SU,v),.42,.3,.3)]
    if p==76: return[(frappe(LOH,v,1.5),.42,-.25,.25),(frappe(CLA,v*.7),.12,-.25,.25)]
    if p==77: return[(frappe(LOB,v,1.35),.50,-.15,.25)]
    return[]
# la salle : premières réflexions, puis une queue qui s'assombrit (1,7 s)
def salle():
    g=np.random.default_rng(5); n=int(2.0*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for lo,hi,rt in((60,400,1.7),(400,1600,1.6),(1600,5000,1.15),(5000,12000,.65)):
        o+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),g.standard_normal((n,2)),axis=0)*np.exp(-6.9*t/rt)[:,None]*(1 if hi<5000 else .6)
    o*=np.clip((t-.012)/.05,0,1)[:,None]; o/=np.sqrt((o**2).sum(0)); 
    for d,a,s in((.013,.30,0),(.019,.27,1),(.027,.22,1),(.034,.2,0),(.043,.16,0),(.057,.13,1)): o[int(d*SR),s]+=a; o[int(d*SR)+31,1-s]+=a*.5
    return o.astype(np.float32)
IR=salle()
def phrase(N):
    """le phrasé : chaque pupitre enfle vers le milieu de sa phrase de deux mesures, appuie les temps forts, allège les contretemps"""
    for n in N:
        ch,p,t,d,v=n; x=(t%8)/8; n[4]=max(1,min(127,v*(1+.07*np.sin(np.pi*x))*(1.05 if t%2==0 else 1 if t%1==0 else .93)))
    return N
def morceau(nom,N,dur):
    random.seed(sum(map(ord,nom))); np.random.seed(sum(map(ord,nom)))
    M=int((dur+AP)*SR); sec=np.zeros((M,2),np.float32); env=np.zeros((M,2),np.float32); lent={}
    def pose(y,t,g,pan,s): ajoute(sec,y,t,g,pan); ajoute(env,y,t,g*s,pan)
    N=phrase([list(n) for n in N]); suiv={}
    for n in reversed(N): n.append(suiv.get(n[0])); suiv[n[0]]=n[2] if suiv.get(n[0]) is None or n[2]<suiv[n[0]] else suiv[n[0]]
    vus=set()
    for ch,p,t,d,v,sv in N:
        ts=t*BT; vv=v/127
        if ch==9:
            ts+=random.gauss(0,.0025)
            for y,g,pan,s in perc(p,vv): pose(y,max(0,ts),g,pan,s)
            continue
        if ch==2:   # les grands tambours de guerre : grosse caisse et peau grave
            k=1.0 if p<40 else 1.45; pose(frappe(GC,vv,k,1.4),max(0,ts+random.gauss(0,.003)),.95 if p<40 else .6,-.12 if p<40 else .2,.26); pose(frappe(TUM,vv,.5*k,.9),max(0,ts),.38,.15,.3); continue
        if ch==7:   # le roulement final, à la grosse caisse
            pose(frappe(GC,vv*.8,1.6,.5),max(0,ts),.55,.1,.3); continue
        for i,(court,tenu,g,pan,s,av) in enumerate(PUP[ch]):
            q=dans(court,p)
            if (ch,i,q,round(t,3)) in vus: continue
            vus.add((ch,i,q,round(t,3)))
            tt=ts+av+random.gauss(0,.004 if t%1 else .002); al=random.gauss(0,3); u=max(.05,min(1,vv+random.uniform(-.05,.05))); ds=d*BT
            if d<=.6 or not tenu: y=jouer(court,q,u,max(.10,ds*1.05)+.03,.16,alea=al); pose(y,tt-AV[0],g,pan,s)
            else:
                y=jouer(court,q,u,.18,.12,alea=al); pose(y,tt-AV[0],g*.72,pan,s)                      # l'attaque
                y=jouer(tenu,q,u,ds*.96,.14,alea=al); m=len(y); x=np.arange(m)/SR; y*=(np.clip(x/.03,0,1)*(.80+.20*np.clip(x/max(.3,ds*.7),0,1)))[:,None]   # la tenue, qui s'ouvre
                pose(y,tt-AV[0]*.6,g*.85,pan,s)
    w=np.stack([fftconvolve(env[:,i],IR[:,i])[:M] for i in(0,1)],1); return sec+w*.95
if __name__=='__main__':
    dur=json.load(open(D+'/durees.json')); N=json.load(open(D+'/notes.json'))
    for nom,d in dur.items():
        y=morceau(nom,N[nom],d); y.astype(np.float32).tofile(D+'/'+nom+'.f32'); print(nom,round(float(np.abs(y).max()),2),round(20*np.log10(np.sqrt((y[:int(d*SR)]**2).mean())),1))
