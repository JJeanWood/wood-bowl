"""30/12 : les partitions de novembre (compose.py et titre.py, conversation « Wood Bowl » du 26/11), recopiées À L'IDENTIQUE pour les cinq morceaux du jeu.
Une seule différence : au lieu d'un fichier MIDI, chaque note est rangée avec le NOM de son instrument, pour l'orchestre (orchestre2.py)."""
import re, random
NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)',s); return 12*(int(m[3])+1)+NOTE[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0)
def seq(t): return [(None if p=='r' else n(p),float(d)) for p,d in (x.split(':') for x in t.split())]
CH={'Dm':['D3','F3','A3'],'C':['C3','E3','G3'],'F':['F3','A3','C4'],'Am':['A2','C3','E3'],'G':['G2','B2','D3'],'Em':['E3','G3','B3'],'E':['E3','G#3','B3'],'Bb':['Bb2','D3','F3'],'C7':['C3','E3','Bb3'],'Gm':['G2','Bb2','D3'],'A':['A2','C#3','E3']}
chord=lambda c:[n(x) for x in CH[c]]
TH_A=["D4:1 A4:1 A4:.5 G4:.5 F4:.5 E4:.5","D4:1.5 E4:.5 F4:1 G4:1","A4:1 C5:1 A4:.5 G4:.5 F4:.5 G4:.5","A4:3 r:1","D5:1 C5:1 A4:.5 G4:.5 A4:1","F4:1 G4:.5 F4:.5 E4:1 C4:1","D4:.5 E4:.5 F4:.5 G4:.5 A4:1 G4:.5 E4:.5","D4:3 r:1"]
TH_A_CH=['Dm','C','F','Am','Dm','C','C','Dm']
TH_B=["F4:1 A4:1 C5:1.5 B4:.5","A4:1 G4:1 E4:2","F4:1 A4:1 G4:.5 F4:.5 E4:.5 F4:.5","G4:3 r:1","F4:1 A4:1 C5:1.5 D5:.5","C5:1 A4:1 G4:1 A4:1","F4:.5 G4:.5 A4:.5 F4:.5 E4:1 C4:1","D4:3 r:1"]
TH_B_CH=['F','C','Dm','G','F','C','Am','Dm']
TV_A=["A4:1 C5:1 E5:1","D5:1.5 C5:.5 B4:1","C5:1 A4:1 E4:1","G4:2 E4:1","F4:1 A4:1 C5:1","B4:1.5 A4:.5 G4:1","A4:1 G4:.5 F4:.5 E4:1","A4:3"]
TV_A_CH=['Am','G','Am','C','F','G','Em','Am']
TV_B=["E5:1 D5:1 C5:1","D5:1 C5:1 B4:1","C5:1 B4:1 A4:1","B4:2 G4:1","A4:1 C5:1 E5:1","D5:1.5 C5:.5 B4:1","C5:1 B4:.5 A4:.5 G#4:1","A4:3"]
TV_B_CH=['C','G','Am','G','Am','G','E','Am']
HY_A=["D4:.75 D4:.25 A4:1 A4:.5 G4:.5 A4:1","C5:.75 Bb4:.25 A4:.5 G4:.5 F4:2","G4:.75 G4:.25 Bb4:1 A4:.5 G4:.5 F4:.5 E4:.5","A4:2 A3:1 r:1","D4:.75 D4:.25 A4:1 A4:.5 G4:.5 A4:1","C5:.75 D5:.25 E5:1 F5:1 E5:.5 D5:.5","C5:.5 Bb4:.5 A4:.5 G4:.5 A4:1 E4:1","D4:3 r:1"]
HY_A_CH=['Dm','F','Gm','A','Dm','C','C7','Dm']
HY_B=["F4:1 A4:1 C5:1.5 C5:.5","D5:1 C5:1 Bb4:1 A4:1","G4:1 Bb4:1 D5:1.5 C5:.5","C5:3 r:1","F5:1.5 E5:.5 D5:1 C5:1","Bb4:1 D5:1 C5:1 Bb4:1","A4:1 F4:.5 G4:.5 A4:1 C#5:1","D5:3 r:1"]
HY_B_CH=['F','Bb','Gm','C','Dm','Bb','A','Dm']
APPEL=["D4:.5 r:.5 A4:1.5 r:.5 D5:1","C5:.5 A4:.5 D5:3"]
KICK,SNARE,CLAP,TAMB,TOM_L,TOM_F,CRASH,WOOD_H,WOOD_L=36,38,39,54,45,41,49,76,77
class Song:
    def __init__(s,bpm,bpb=4): s.bpm,s.bpb,s.N=bpm,bpb,[]
    def note(s,i,p,t,d,v):
        if p is not None: s.N.append([i,p,t,d,v])
    def melody(s,i,bars,b0,v,tr=0,leg=.95,stacc=False):
        for k,b in enumerate(bars):
            t=(b0+k)*s.bpb
            for p,d in seq(b):
                if p is not None: s.note(i,p+tr,t,d*(.5 if stacc else leg),v+(8 if t%s.bpb==0 else 0))
                t+=d
def drone(s,i,cs,b0,v):
    for k,c in enumerate(cs):
        r=chord(c)[0]; s.note(i,r,(b0+k)*s.bpb,s.bpb*.98,v); s.note(i,r+7,(b0+k)*s.bpb,s.bpb*.98,v-12)
def pad(s,i,cs,b0,v,up=12):
    for k,c in enumerate(cs):
        for p in chord(c): s.note(i,p+up,(b0+k)*s.bpb,s.bpb*.97,v)
def bass(s,i,cs,b0,v,pat=(0,),dur=.9,oc=-12):
    for k,c in enumerate(cs):
        for j,b in enumerate(pat): s.note(i,chord(c)[0]+oc+(7 if j%2==1 and len(pat)>2 else 0),(b0+k)*s.bpb+b,dur,v)
def arp(s,i,cs,b0,v,step=.5,order=(0,1,2,1),up=12):
    for k,c in enumerate(cs):
        N=chord(c); N=N+[N[0]+12]; t=0;j=0
        while t<s.bpb-1e-6: s.note(i,N[order[j%len(order)]]+up,(b0+k)*s.bpb+t,step*1.8,v-(0 if j==0 else 10)); t+=step;j+=1
def strum(s,i,cs,b0,v,beats,up=12,dur=.45):
    for k,c in enumerate(cs):
        for b in beats:
            for j,p in enumerate(chord(c)): s.note(i,p+up,(b0+k)*s.bpb+b+j*.015,dur,v)
def drums(s,bars,b0,hits):
    for k in range(bars):
        for p,bs,v in hits:
            for b in bs: s.note('perc',p,(b0+k)*s.bpb+b,.2,v)
def roulement(s,i,p,bar,beats,v0,v1,step=.125):
    m=int(beats/step)
    for k in range(m): s.note(i,p,bar*s.bpb+k*step,step*1.1,int(v0+(v1-v0)*k/max(1,m-1)))
def stomp_(s,bars,b0,v=1.0,tamb=True):
    h=[(KICK,[0,1],int(110*v)),(CLAP,[2],int(100*v)),(TOM_F,[0],int(78*v))]
    if tamb: h.append((TAMB,[1,3],int(52*v)))
    drums(s,bars,b0,h)
def stade1():
    s=Song(100); st=[(KICK,[0,1],112),(CLAP,[2],100),(TOM_F,[0],80)]; drums(s,4,0,st)
    for b in range(4): s.note('taiko',n('D2'),b*4,1,100); s.note('taiko',n('D2'),b*4+1,1,92)
    s.melody('cornemuse',TH_A,4,92); drone(s,'violoncelles',TH_A_CH,4,75); drums(s,8,4,st+[(TAMB,[1,3],55)])
    for b in range(8):
        for k in range(4): s.note('taiko',n('D2'),(4+b)*4+k,1,105 if k in(0,2) else 80)
    s.melody('cors',TH_B,12,98); pad(s,'cuivres',TH_B_CH,12,62); bass(s,'violoncelles',TH_B_CH,12,85,(0,2),1.8); drums(s,8,12,st+[(TAMB,[.5,1.5,2.5,3.5],50)])
    for b in range(8): s.note('taiko',n('D2'),(12+b)*4,1,110); s.note('taiko',n('D2'),(12+b)*4+2,1,100)
    s.melody('cornemuse',TH_A,20,90); s.melody('cors',TH_A,20,92,-12); drone(s,'violoncelles',TH_A_CH,20,78); pad(s,'cuivres',TH_A_CH,20,60); drums(s,8,20,st+[(TAMB,[.5,1.5,2.5,3.5],55)])
    for b in range(8):
        for k in range(4): s.note('taiko',n('D2'),(20+b)*4+k,1,108 if k in(0,2) else 85)
    s.note('perc',CRASH,16,1,80); s.note('perc',CRASH,80,1,85); return s,28
def stade3():
    s=Song(132); beat=[(KICK,[0,2],100),(TOM_L,[1,3],85),(TAMB,[.5,1.5,2.5,3.5],60),(CLAP,[1,3],70)]; drums(s,2,0,[(TOM_F,[0,.5,1,1.5,2,2.5,3,3.5],90)])
    for k in range(8): s.note('taiko',n('D2'),k,.5,100)
    for part,b0 in [('A',2),('A',10),('B',18),('A',26)]:
        mel,chs=(TH_A,TH_A_CH) if part=='A' else (TH_B,TH_B_CH); s.melody('violon',mel,b0,95)
        if b0>=10: s.melody('flute',mel,b0,80,12)
        drone(s,'violoncelles',chs,b0,80); drums(s,8,b0,beat)
        for b in range(8):
            for k in range(4): s.note('taiko',n('D2'),(b0+b)*4+k,.5,105 if k%2==0 else 80)
    s.note('perc',CRASH,8,1,85); s.note('perc',CRASH,72,1,85); return s,34
def club1():
    s=Song(96,3); beat=[(TAMB,[1,2],42),(WOOD_L,[0],55)]
    for k,(mel,chs) in enumerate([(TV_A,TV_A_CH),(TV_B,TV_B_CH)]*2):
        b0=k*8; s.melody('flute' if k<3 else 'flute',mel,b0,85 if k else 78); arp(s,'luth',chs,b0,72,.5,(0,1,2,3,2,1)); bass(s,'contrebasse',chs,b0,80,(0,),2.5)
        if k: drums(s,8,b0,beat)
    return s,32
def gazette3():
    s=Song(112); s.melody('trompette',["D4:.5 D4:.25 D4:.25 A4:1 F4:.5 A4:.5 D5:1","C5:.5 A4:.5 D5:2 r:1"],0,92,0,.8)
    drums(s,2,0,[(SNARE,[0,.25,.5,.75,1,1.25,1.5,1.75,2,2.5,3,3.5],55)])
    for k,(mel,chs) in enumerate([(TH_A,TH_A_CH),(TH_B,TH_B_CH),(TH_A,TH_A_CH)]):
        b0=2+k*8; s.melody('basson',mel,b0,92,-12,stacc=True)
        if k==2: s.melody('glock',mel,b0,68,12,stacc=True)
        bass(s,'tuba',chs,b0,88,(0,2),.6); strum(s,'pizz',chs,b0,62,(1,3),12,.25); drums(s,8,b0,[(SNARE,[1,3],45),(WOOD_H,[.5,1.5,2.5,3.5],40)])
    return s,26
def titre1():
    s=Song(84); tb=lambda c:chord(c)[0]+(12 if chord(c)[0]<45 else 0); I=['Dm','Dm','Dm','A']
    pad(s,'choeur',I,0,60); pad(s,'cordes',I,0,55,0); s.melody('cors',APPEL,0,92); s.melody('cors',APPEL,2,100,-12)
    for b in range(4): s.note('taiko',n('D2'),b*4,1.5,70+b*10)
    roulement(s,'timbales',n('A2'),3,4,50,110)
    s.melody('cuivres',HY_A,4,92,-12); pad(s,'cordes',HY_A_CH,4,64); pad(s,'choeur',HY_A_CH,4,58); bass(s,'violoncelles',HY_A_CH,4,84,(0,2),1.8)
    for i,c in enumerate(HY_A_CH): s.note('timbales',tb(c),(4+i)*4,1.2,98)
    stomp_(s,8,4,.75,False)
    s.melody('cuivres',HY_B,12,98,-12); s.melody('cornemuse',HY_B,12,70,0,.9); pad(s,'cordes',HY_B_CH,12,70); pad(s,'choeur',HY_B_CH,12,70); bass(s,'violoncelles',HY_B_CH,12,88,(0,2),1.8); stomp_(s,8,12,.9)
    for i,c in enumerate(HY_B_CH):
        for k in(0,2): s.note('timbales',tb(c),(12+i)*4+k,1.2,100 if k==0 else 84)
    roulement(s,'timbales',n('A2'),19,4,60,115)
    s.melody('cuivres',HY_A,20,104); s.melody('cors',HY_A,20,96,-12); s.melody('cornemuse',HY_A,20,66,12,.9); pad(s,'cordes',HY_A_CH,20,74); pad(s,'choeur',HY_A_CH,20,78); bass(s,'violoncelles',HY_A_CH,20,92,(0,2),1.8); stomp_(s,8,20,1.0)
    for i,c in enumerate(HY_A_CH):
        for k in(0,2): s.note('timbales',tb(c),(20+i)*4+k,1.2,108 if k==0 else 90)
        s.note('taiko',n('D2'),(20+i)*4,1,100)
    s.note('perc',CRASH,16,2,70); s.note('perc',CRASH,48,2,80); s.note('perc',CRASH,80,2,92); return s,28
MORCEAUX={'titre1':titre1,'stade1':stade1,'club1':club1,'gazette3':gazette3,'stade3':stade3}
