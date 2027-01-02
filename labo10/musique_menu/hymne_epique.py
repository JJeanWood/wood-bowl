"""02/01/2027 (Juju : « la musique du menu, une version épique, orchestrale, grandiose ») : L'HYMNE DU BOL DE BOIS, GRANDE VERSION.
Même mélodie que titre1, tout le reste réécrit : coup d'envoi immédiat, ostinato de cordes, cuivres en masse, grand chœur, tambours de guerre, montée d'un ton pour la fin.
Orchestre : VSCO 2 Community Edition (CC0) ; chœur, tambours et souffles fabriqués ici. python3 hymne_epique.py <copie de VSCO-2-CE> <dossier de sortie>"""
import sys,os
ICI=os.path.dirname(os.path.abspath(__file__)); V_,OUT=sys.argv[1],sys.argv[2]; os.makedirs(OUT,exist_ok=True)
sys.path.insert(0,ICI+'/../musiques_3012'); _f=ICI+'/../musiques_3012/orchestre2.py'
_src=open(_f,encoding='utf-8').read().split("def joue(nom)")[0].replace("QUI=sys.argv[3:]","QUI=[]").replace("os.path.dirname(os.path.abspath(__file__))",repr(os.path.dirname(os.path.abspath(_f))),1); exec(_src)
NIV_SRC="import re,subprocess\n"+"def niveau(f)"+open(_f,encoding='utf-8').read().split("def niveau(f)")[1].split("if __name__")[0]; exec(NIV_SRC)
BPM=100; BT=60/BPM; B=4
# ---------- un pupitre = plusieurs musiciens : chacun joue un enregistrement voisin, ramené à la bonne note, un peu décalé et un peu faux ----------
def voisin(dos,p,v,dur,rel,biais,alea):
    BQ=banque(dos); ks=sorted(BQ); n=min(ks,key=lambda k:abs(k-(p+biais))); L=sorted(BQ[n]); k=L[min(len(L)-1,int(v*len(L)*.999))]; T=BQ[n][k]; q=rr.get((dos,n,k),0)+1; rr[(dos,n,k)]=q; c,a,AV[0]=T[q%len(T)]
    r=2**((p-n-c/100+alea/100)/12); m=min(int((dur+rel)*SR),int((len(a)-2)/r)); x=np.arange(m)*r
    y=np.stack([map_coordinates(a[:,i],[x],order=3,mode='nearest') for i in(0,1)],1).astype(np.float32); y*=(.30+.70*v**1.4)*.5/np.abs(a[:int(.6*SR)]).max()
    d=min(m,int(dur*SR)); e=np.ones(m,np.float32)
    if d<m: e[d:]=np.cos(np.linspace(0,np.pi/2,m-d))**1.5
    else: e[-min(m,2000):]*=np.linspace(1,0,min(m,2000))
    return y*e[:,None]
T_={'cor':(BR+'F Horn/',38,79),'tpt':(BR+'Trumpet/',54,84),'tbn':(BR+'Tenor Trombone/',38,70),'tuba':(BR+'Tuba/',28,58),'vl':('Strings/Violin Section/',55,98),'va':('Strings/Viola Section/',48,84),'vc':(CE,36,69),'cb':('Strings/Solo Contrabass/',24,55),'fl':(W+'Flute/',60,96)}
SECT={ # nom : (court, tenu, musiciens [(place, biais, justesse, retard)], gain, salle)
 'cors':('cor','stac','sus',[(-.42,0,-4,0),(-.30,2,5,.010),(-.18,-2,-7,.016),(-.06,1,8,.006)],.62,.50),
 'trompettes':('tpt','stac','sus',[(.10,0,-3,0),(.20,2,5,.008),(.32,-2,7,.013)],.50,.40),
 'trombones':('tbn','stac','sus',[(.30,0,-3,.003),(.42,2,5,.011),(.54,-1,-6,.007)],.62,.38),
 'tuba':('tuba','stac',None,[(.40,0,0,.004),(.30,2,4,.012)],.80,.28),
 'violons':('vl','Spic','susVib',[(-.60,0,-4,0),(-.45,2,5,.009),(-.30,-2,-6,.014)],.62,.40),
 'altos':('va','spic','susvib',[(.10,0,-3,.003),(.22,2,6,.010)],.62,.34),
 'celli':('vc','spic','susvib',[(.38,0,-3,0),(.50,2,5,.009)],.80,.28),
 'basses':('cb','Spic','SusNV',[(.55,0,0,.003),(.45,2,4,.010)],.80,.24),
 'flutes':('fl','stac','susvib',[(-.12,0,0,0),(.02,2,6,.008)],.50,.40)}
SECTIONS=[(4,'intro'),(8,'A'),(8,'B'),(2,'pont'),(8,'A2'),(8,'fin'),(6,'coda')]; BARS=sum(b for b,_ in SECTIONS); DEB={}; _b=0
for _n,_nom in SECTIONS: DEB[_nom]=_b; _b+=_n
A0,Q=1.0,5.0; L=BARS*B*BT; M=int((A0+L+Q)*SR)
BUS={k:[np.zeros((M,2),np.float32),np.zeros((M,2),np.float32)] for k in('orch','choeur','perc')}
random.seed(2027); np.random.seed(2027)
def pose(y,t,g,pan,r,bus='orch'):
    s,e=BUS[bus]; ajoute(s,y,A0+t,g,pan); ajoute(e,y,A0+t,g*r,pan)
def jeu(sec,p,t,d,v,leg=1.0):
    """t et d en temps ; v 0..1"""
    fam,co,te,mus,g,r=SECT[sec]; dos,lo,hi=T_[fam]
    while p<lo: p+=12
    while p>hi: p-=12
    ts=t*BT; ds=d*BT*leg
    for pan,bi,ce,re_ in mus:
        tt=ts+re_+random.gauss(0,.005); al=ce+random.gauss(0,3); u=max(.05,min(1,v+random.uniform(-.05,.05)))
        if te is None or ds<.30: y=voisin(dos+co,p,u,max(.10,ds)+.03,.16 if te else .45,bi,al); pose(y,tt-AV[0],g,pan,r); continue
        y=voisin(dos+co,p,u,.16,.12,bi,al); pose(y,tt-AV[0],g*.75,pan,r)
        y=voisin(dos+te,p,u,ds*.98,.18,bi,al); m=len(y); x=np.arange(m)/SR; y*=(np.clip(x/.025,0,1)*(.80+.25*np.clip(x/max(.3,ds*.7),0,1)))[:,None]; pose(y,tt-AV[0]*.6,g,pan,r)
# ---------- le chœur : douze voix par note, chacune avec sa gorge, son vibrato et sa justesse ----------
FORM={'a':[(760,1.0,90),(1180,.62,110),(2750,.30,160),(3400,.22,200),(4300,.10,260)],'o':[(480,1.0,80),(860,.55,100),(2600,.16,160),(3300,.12,200),(4200,.05,260)]}
def table(f0,homme,voy,_c={}):
    k=(round(f0,1),homme,voy)
    if k in _c: return _c[k]
    N=2048; n=np.arange(1,max(2,int(9000/f0))+1); f=n*f0; a=np.zeros(len(n)); e=.90 if homme else 1.07
    for F,g,bw in FORM[voy]: a+=g/(1+((f-F*e)/(bw*1.25))**2)
    a=(a+.035)/(1+(f/1400))**.55; rng=np.random.default_rng(int(f0*10)); ph=rng.uniform(0,2*np.pi,len(n))*.35; x=np.arange(N)/N*2*np.pi; w=(a[:,None]*np.sin(n[:,None]*x+ph[:,None])).sum(0); w/=np.sqrt((w**2).mean()); _c[k]=np.append(w,w[0]).astype(np.float32); return _c[k]
def choeur(p,t,d,v,voy='a',n=12,att=.09,g=1.0):
    f0=440*2**((p-69)/12); homme=p<62; w=table(f0,homme,voy); rel=.35; ds=d*BT; m=int((ds+rel)*SR); x=np.arange(m)/SR
    for i in range(n):
        vf=random.uniform(4.7,6.1); va=random.uniform(.10,.26); dt=random.gauss(0,11); gl=random.uniform(-55,-10)*np.exp(-x/.05)
        cents=dt+gl+va*100*np.sin(2*np.pi*(vf*x+random.random()))*np.clip((x-.15)/.5,0,1)+6*np.sin(2*np.pi*random.uniform(.3,.9)*x+random.random()*6)
        ph=(np.cumsum(f0*2**(cents/1200))/SR+random.random())%1*2048; j=ph.astype(np.int32); fr=(ph-j).astype(np.float32); y=w[j]*(1-fr)+w[j+1]*fr
        a_=att*random.uniform(.6,1.5); e=np.clip(x/a_,0,1)**.8*(.78+.22*np.clip(x/max(.4,ds*.6),0,1)); z=np.clip((x-ds)/rel,0,1); e=e*np.cos(z*np.pi/2)**1.5
        pan=random.uniform(-.75,.75); pose(np.repeat((y*e*(.025+.055*v)*g/np.sqrt(n/12))[:,None],2,1).astype(np.float32),t*BT+abs(random.gauss(0,.018)),1,pan,.75,'choeur')
    # le souffle de la foule de chanteurs, à l'attaque
    b=np.random.randn(int(.16*SR)); b=sosfilt(butter(2,[900,4200],'band',fs=SR,output='sos'),b)*np.hanning(len(b))*.012*v; pose(np.repeat(b[:,None],2,1).astype(np.float32),t*BT-.03,1,0,.8,'choeur')
# ---------- les tambours de guerre ----------
def tambour(v,grave=1.0):
    """une peau tendue : la peau descend, le bois claque"""
    n=int(1.5*SR); x=np.arange(n)/SR; f=(52+46*np.exp(-x/.035))*grave; y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x/.34); y+=.5*np.sin(2*np.pi*np.cumsum(f*1.62)/SR)*np.exp(-x/.14)+.28*np.sin(2*np.pi*np.cumsum(f*2.9)/SR)*np.exp(-x/.07)
    b=np.random.randn(n); c=sosfilt(butter(2,[180,1100],'band',fs=SR,output='sos'),b)*np.exp(-x/.045)*1.3+sosfilt(butter(2,[1800,6500],'band',fs=SR,output='sos'),b)*np.exp(-x/.009)*.9*v
    return np.repeat((np.tanh((y+c*.55)*1.3)*.42*v**1.15)[:,None],2,1).astype(np.float32)
def taiko(t,v,n=4,grave=1.0):
    ts=t*BT
    for i in range(n): pose(tambour(v*random.uniform(.85,1),grave*random.choice((.92,1,1.07,1.2))),ts+abs(random.gauss(0,.007)),.62/np.sqrt(n/2),[-.55,.5,-.15,.2,-.8,.8][i%6],.34,'perc')
    pose(frappe(GC,min(1,v),.95*grave,1.3),ts,1.05*v,0,.28,'perc'); pose(frappe(TUM,min(1,v),.62*grave,.8),ts+.003,.42*v,.2,.3,'perc')
def caisse(t,v): pose(frappe(CC,min(1,v)),t*BT+random.gauss(0,.002),.55*v+.1,.12,.34,'perc')
def enclume(t,v): pose(frappe([coups('Anvil_Hit1_v%d_*'%k) for k in(1,2,3)],v,.84,1.6),t*BT,.30*v,-.35,.5,'perc')
def cymbale(t,v): pose(frappe(CY,min(1,v)),t*BT,.60*v,-.25,.35,'perc'); pose(frappe(CY,min(1,v),.91),t*BT+.008,.45*v,.35,.35,'perc')
def gong(t,v): pose(frappe(GONG,v,.9),t*BT,.65*v,.1,.4,'perc')
def montee(t,d,v):
    """la cymbale à l'envers : tout est aspiré jusqu'au temps t"""
    a=frappe(CY,1.0); n=min(len(a),int(d*BT*SR)); y=a[:n][::-1]*(np.linspace(0,1,n)[:,None]**1.6); pose(y.copy(),t*BT-n/SR,.55*v,0,.4,'perc')
def impact(t,v):
    """le coup du début d'une partie : tout le monde, un grondement dessous"""
    taiko(t,min(1,v),6,.88); gong(t,v*.8); cymbale(t,v); x=np.arange(int(2.6*SR))/SR; y=np.sin(2*np.pi*np.cumsum(38+34*np.exp(-x/.09))/SR)*np.exp(-x/.8)*.42*v; pose(np.repeat(y[:,None],2,1).astype(np.float32),t*BT,1,0,.1,'perc')
def timb(p,t,v): pose(timbale(p,min(1,v)),t*BT+random.gauss(0,.002),.70*v,.28,.40,'perc')
def roul(p,t,d,v0,v1,st=.125):
    m=int(d/st)
    for k in range(m): timb(p,t+k*st,v0+(v1-v0)*(k/max(1,m-1))**1.4)
# ---------- l'écriture ----------
ac=lambda c,tr=0:[x+tr for x in chord(c)]
def melo(sec,mes,b0,v,tr=0,leg=.95):
    for k,b in enumerate(mes):
        t=(b0+k)*B
        for p,d in seq(b):
            if p is not None: jeu(sec,p+tr,t,d,min(1,v*(1.06 if t%B==0 else 1 if t%1==0 else .93)),leg)
            t+=d
def osti(cs,b0,v,tr=0,haut=True,plein=False):
    """les cordes en doubles croches, l'appui en 3 + 3 + 2 : le moteur du morceau"""
    for k,c in enumerate(cs):
        r=ac(c,tr)[0]; r=r-12 if r>50 else r; q=7; tier=ac(c,tr)[1]-ac(c,tr)[0]
        pat=[0,0,12,0,q,0,12,q,0,12,0,q,12,q,12+tier-12+0 if not plein else 12+tier,q]
        for i in range(16):
            a=i in(0,6,12); t=(b0+k)*B+i*.25; vv=v*(1.0 if a else .66 if i%2==0 else .54); p=r+pat[i]
            jeu('celli',p,t,.25,vv); 
            if haut: jeu('altos',p+12,t,.25,vv*.92)
            if plein: jeu('violons',p+24,t,.25,vv*.72)
            if a or i==8: jeu('basses',r-12,t,.5,min(1,v*1.05))
def satb(cs,b0,v,tr=0,voy='a',sop=74,pas=None,g=1.0):
    """le chœur à quatre voix, chacune prend la note la plus proche de la sienne"""
    last=[sop,sop-7]
    for k,c in enumerate(cs):
        N=[x%12 for x in ac(c,tr)]; pr=lambda ref,ens:min((o*12+x for o in range(3,8) for x in ens),key=lambda q:abs(q-ref)); s=pr(last[0]+.3,N); a=max((o*12+x for o in range(3,8) for x in N if o*12+x<s)); te=max((o*12+x for o in range(3,8) for x in N if o*12+x<a-2)); ba=ac(c,tr)[0]; last=[(s*2+sop)/3,a]
        for (t0,d) in (pas or [(0,4)]):
            for q,w in((s,1.0),(a,.85),(te,.9),(ba,.95),(ba-12 if ba>48 else ba,.6)): choeur(q,(b0+k)*B+t0,d*.97,v*w,voy,att=.05 if d<1.5 else .09,g=g)
def accords(sec,cs,b0,v,tr=0,pas=((0,4),),oc=0):
    for k,c in enumerate(cs):
        for t0,d in pas:
            for p in ac(c,tr): jeu(sec,p+oc,(b0+k)*B+t0,d,v,.95)
def fond(cs,b0,v,tr=0,pas=((0,2),(2,2))):
    for k,c in enumerate(cs):
        r=ac(c,tr)[0]; r=r-12 if r>46 else r
        for t0,d in pas: jeu('tuba',r,(b0+k)*B+t0,d,v,.9); jeu('trombones',r+12 if r<38 else r,(b0+k)*B+t0,d,v*.9,.9)
def trait(t,d,but,v,gam=(0,2,3,5,7,8,11)):
    """la fusée des violons et des flûtes jusqu'à la note du temps fort"""
    G=sorted(o*12+2+x for o in range(3,9) for x in gam); n=int(round(d/.125)); i=min(range(len(G)),key=lambda j:abs(G[j]-but)); 
    for k in range(n): p=G[i-n+k]; w=v*(.55+.45*k/n); jeu('violons',p,t+k*d/n,.14,w); jeu('flutes',p+12 if p<80 else p,t+k*d/n,.14,w*.9); jeu('altos',p-12,t+k*d/n,.14,w*.8)
def guerre(b0,n,v,fort=1,caisse_=True,encl=False):
    """la marche des tambours : 3 + 3 + 2, la réponse aux petits tambours, l'enclume sur 2 et 4"""
    for k in range(n):
        t=(b0+k)*B
        for x,w in((0,1),(1.5,.82),(3,.90)): taiko(t+x,min(1,v*w),4)
        for x,w in((.75,.42),(1,.5),(2,.6),(2.25,.42),(2.5,.55),(3.5,.55),(3.75,.62)): taiko(t+x,v*w*(1 if fort>1 else .8),2,1.45)
        if fort>1:
            for x in(.5,1.25,1.75,2.75): taiko(t+x,v*.40,1,1.8)
        if caisse_:
            for x,w in((1,.85),(3,.9),(.5,.3),(.75,.35),(1.5,.35),(2,.4),(2.5,.35),(2.75,.45),(3.5,.5),(3.75,.55)): caisse(t+x,v*w)
        if encl:
            for x in(1,3): enclume(t+x,v*.8)
        if k%4==3:
            for i in range(8): taiko(t+3+i*.125,v*(.45+.06*i),2,1.3)
def ecrire():
    # --- 1. le coup d'envoi : l'orchestre entier sur ré mineur, puis l'appel des cors, que la salle reprend
    b=DEB['intro']; impact(0,1.0); satb(['Dm'],b,1.0,pas=[(0,4)],g=1.1)
    for s,P in(('trombones',(50,57,62)),('cors',(62,65,69)),('trompettes',(69,74)),('violons',(74,81,86)),('tuba',(38,))): [jeu(s,p,0,2.4,.98) for p in P]
    for k in range(4):
        for i in range(8): v=.50+.10*k; jeu('celli',38,(b+k)*B+i*.5,.5,v*(1.15 if i%4==0 else .9)); jeu('basses',26,(b+k)*B+i*.5,.5,v)
    melo('cors',["r:1 D4:.5 r:.25 D4:.25 A4:1.5 D5:.5","C5:.5 A4:.5 D5:3"],0,.95); melo('trombones',["r:4","r:4","r:.5 D4:.5 A4:1.5 r:.25 A3:.25 D4:1","C4:.5 A3:.5 C#4:3"],0,.92); melo('trompettes',["r:4","r:4","r:.5 D5:.5 A5:1.5 r:.25 A4:.25 D5:1","E5:.5 F5:.5 E5:3"],0,.95)
    satb(['Dm'],1,.62,voy='o'); satb(['Dm','A'],2,.85)
    for t,w in((4,.8),(5.5,.6),(6,.7),(7,.5),(7.25,.55),(7.5,.6),(7.75,.7),(8,1),(9.5,.7),(10,.8),(11,.6),(11.5,.7),(12,1),(13,.8),(14,.85),(14.5,.7)): taiko(t,w,4)
    for t,w in((0,1),(4,.7),(8,.9),(12,.9)): timb(38 if t<12 else 45,t,w)
    roul(45,14,2,.35,1.0); trait(14.5,1.5,74,.9); montee(16,5,1)
    for i in range(12): taiko(15+i/12,.45+.04*i,2,1.4)
    # --- 2. le thème : cors et trombones à l'unisson sur le galop des cordes
    b=DEB['A']; impact(b*B,.95); osti(HY_A_CH,b,.86); melo('cors',HY_A,b,.97); melo('trombones',HY_A,b,.84,-12); fond(HY_A_CH,b,.78); guerre(b,8,.86,1,False)
    satb(HY_A_CH[4:],b+4,.70,voy='o'); melo('trompettes',HY_A[4:],b+4,.74)
    for i,c in enumerate(HY_A_CH): timb(ac(c)[0],(b+i)*B,.85)
    trait((b+8)*B-1,1,77,.9); montee((b+8)*B,4,.9); roul(45,(b+7)*B+2,2,.3,.95)
    # --- 3. le chœur prend la mélodie, violons au-dessus, trompettes en réponse
    b=DEB['B']; impact(b*B,.9); osti(HY_B_CH,b,.80); melo('violons',HY_B,b,.95,12); melo('violons',HY_B,b,.85); melo('altos',HY_B,b,.8); melo('cors',HY_B,b,.82); satb(HY_B_CH,b,.70,sop=67,g=.6); accords('trombones',HY_B_CH,b,.70); fond(HY_B_CH,b,.80,pas=((0,1.5),(1.5,1.5),(3,1))); guerre(b,8,.84,1,True)
    for k,m in enumerate(HY_B):
        t=(b+k)*B
        for p,d in seq(m):
            if p is not None: choeur(p,t,d*.97,1.0,'a',n=12,att=.06,g=1.25); choeur(p-12,t,d*.97,.9,'a',n=10,att=.06,g=1.1)
            t+=d
    for k in(3,7): melo('trompettes',["r:1 C5:.5 r:.25 C5:.25 G5:1 E5:1" if k==3 else "r:1 D5:.5 r:.25 D5:.25 A5:1 D6:1"],b+k,.9)
    for i,c in enumerate(HY_B_CH): timb(ac(c)[0],(b+i)*B,.85); timb(ac(c)[0],(b+i)*B+2,.65)
    # --- 4. deux mesures où tout s'arrête : le chœur seul, les tambours montent
    b=DEB['pont']; t=b*B; impact(t,.85); satb(['Bb'],b,.95,sop=77); satb(['A'],b+1,1.0,sop=76); jeu('basses',34,t,4,.8); jeu('celli',46,t,4,.8); jeu('basses',33,t+4,4,.9); jeu('celli',45,t+4,4,.9)
    for p in(58,62,65): jeu('cors',p,t,3.8,.66)
    for p in(57,61,64): jeu('cors',p,t+4,3.8,.9)
    for p in(69,73,76): jeu('trompettes',p,t+6,1.9,.85)
    n=32
    for i in range(n): x=i/n; taiko(t+4+i*.125,.25+.70*x**1.3,2,1.25); caisse(t+4+i*.125,.15+.75*x**1.5)
    roul(45,t+4,4,.25,1.0); montee(t+8,7,1.1); trait(t+6,2,86,1.0)
    # --- 5. tout le monde : le thème aux trompettes, cors, violons et chœur
    b=DEB['A2']; impact(b*B,1.0); osti(HY_A_CH,b,.92,plein=True); melo('trompettes',HY_A,b,1.0); melo('cors',HY_A,b,1.0); melo('trombones',HY_A,b,.92,-12); melo('violons',HY_A,b,1.0,12); melo('violons',HY_A,b,.85); melo('flutes',HY_A,b,.95,12); satb(HY_A_CH,b,.95,pas=[(0,1.5),(1.5,1.5),(3,1)]); fond(HY_A_CH,b,.95,pas=((0,1.5),(1.5,1.5),(3,1))); guerre(b,8,.95,2,True,True)
    for i,c in enumerate(HY_A_CH):
        for x,w in((0,1),(1.5,.7),(3,.8)): timb(ac(c)[0],(b+i)*B+x,w)
    for k in(0,4): cymbale((b+k)*B,1)
    roul(47,(b+7)*B+2,2,.4,1); trait((b+8)*B-1.5,1.5,88,1.0,(2,4,5,7,9,10,13)); montee((b+8)*B,5,1.1)
    # --- 6. un ton plus haut : le second thème à pleine voix, l'appel des cors par-dessus
    b=DEB['fin']; impact(b*B,1.0); osti(HY_B_CH,b,.95,2,plein=True); melo('trompettes',HY_B,b,1.0,2); melo('violons',HY_B,b,1.0,14); melo('violons',HY_B,b,.85,2); melo('flutes',HY_B,b,1.0,14); melo('cors',HY_B,b,1.0,2); melo('trombones',HY_B,b,.9,-10); satb(HY_B_CH,b,.8,2,sop=69,g=.65); accords('trombones',HY_B_CH,b,.8,2); fond(HY_B_CH,b,.98,2,pas=((0,1.5),(1.5,1.5),(3,1))); guerre(b,8,1.0,2,True,True)
    for k,m in enumerate(HY_B):
        t=(b+k)*B
        for p,d in seq(m):
            if p is not None: choeur(p+2,t,d*.97,1.0,'a',n=14,att=.05,g=1.4); choeur(p-10,t,d*.97,.95,'a',n=12,att=.05,g=1.2)
            t+=d
    for i,c in enumerate(HY_B_CH):
        for x,w in((0,1),(1.5,.7),(3,.8)): timb(ac(c,2)[0],(b+i)*B+x,w)
        cymbale((b+i)*B,.85 if i%2==0 else .45)
    # --- 7. la conclusion : do, ré, mi MAJEUR, trois marches, puis le silence de la salle
    b=DEB['coda']; t=b*B; AC=[('C',(48,52,55)),('D',(50,54,57)),('E',(52,56,59))]; PAS=[(0,4),(4,4),(8,8)]
    for (nom,P),(t0,d) in zip(AC,PAS):
        impact(t+t0,1.0); cs=[x+24 for x in P]
        for p in P: jeu('trombones',p,t+t0,d*.95,1.0); jeu('cors',p+12,t+t0,d*.95,1.0); jeu('trompettes',p+24 if p+24<84 else p+12,t+t0,d*.95,1.0); jeu('violons',p+36 if p+36<96 else p+24,t+t0,d*.95,.95); jeu('violons',p+24,t+t0,d*.95,.95); jeu('altos',p+12,t+t0,d*.95,.9)
        r=P[0]; jeu('tuba',r-12,t+t0,min(d,5),1.0); jeu('basses',r-24 if r-24>=24 else r-12,t+t0,d*.95,1.0); jeu('celli',r-12,t+t0,d*.95,1.0)
        for q,w in((P[0],1),(P[2],.95),(P[1]+12,.95),(P[2]+12,1),(P[0]+24,1),(P[1]+24,1.0)): choeur(q,t+t0,d*.97,w,'a',n=12,g=1.05)
        if t0<8:
            for x,w in((1,.7),(1.5,.8),(2,.8),(2.5,.7),(3,.9),(3.25,.7),(3.5,.8),(3.75,.9)): taiko(t+t0+x,w,4); caisse(t+t0+x,w*.9)
            timb(r-12,t+t0,1); roul(r,t+t0+2,2,.5,.95); montee(t+t0+4,3,.8)
    roul(40,t+8,6,1.0,.55); 
    for x in(9,9.5,10,11,11.25,11.5,11.75,12): taiko(t+x,.95,4)
    impact(t+14,1.0)
    for s,P in(('trombones',(40,52,56)),('cors',(52,59,64)),('trompettes',(64,71,76)),('tuba',(28,)),('basses',(28,)),('celli',(40,))): [jeu(s,p,t+14,1.1,1.0) for p in P]
    for q in(52,59,64,68,71,76): choeur(q,t+14,1.1,1.0,'a',n=10,att=.03)
    # la dernière mesure respire, et ramène la mineur → ré mineur du début
    jeu('basses',33,t+18,5.6,.45); jeu('celli',45,t+18,5.6,.45); roul(45,t+20,4,.12,.80); montee(t+24,6,1.0)
    for i in range(8): taiko(t+22+i*.25,.25+.08*i,2,1.2)
def salle_grande():
    g=np.random.default_rng(8); n=int(3.4*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for lo,hi,rt in((70,400,2.3),(400,1600,2.5),(1600,5000,1.9),(5000,12000,1.0)): o+=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),g.standard_normal((n,2)),axis=0)*np.exp(-6.9*t/rt)[:,None]*(1 if hi<5000 else .55)
    o*=np.clip((t-.018)/.06,0,1)[:,None]; o/=np.sqrt((o**2).sum(0)); return o.astype(np.float32)
if __name__=='__main__':
    ecrire(); G=salle_grande(); STEMS={}
    for k,(s,e) in BUS.items():
        H=IR if k=='perc' else G; w=np.stack([fftconvolve(e[:,i],H[:,i])[:M] for i in(0,1)],1); y=(s+w*(.8 if k=='perc' else 1.0)).astype(np.float32); STEMS[k]=y; np.save(OUT+'/'+k+'.npy',y); print(k,'rms',round(20*np.log10(np.sqrt((y**2).mean())),1),'crête',round(float(np.abs(y).max()),2),flush=True)
