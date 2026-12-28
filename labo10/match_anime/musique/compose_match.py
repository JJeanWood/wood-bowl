"""Musiques de match (28/12). Même méthode et mêmes thèmes que les morceaux de novembre (Thème du Gourdin, air du crieur).
python3 compose_match.py <dossier> : écrit les .mid et durees.json ; puis rendu.js (fluidsynth en wasm) et finir.py (boucle, mp3)."""
import mido, random, re, sys, json, os
TPB=480; NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s):
    m=re.match(r'([A-G])([#b]?)(-?\d)',s); return 12*(int(m[3])+1)+NOTE[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0)
def seq(t): return [(None if p=='r' else n(p),float(d)) for p,d in (x.split(':') for x in t.split())]
CH={'Dm':['D3','F3','A3'],'C':['C3','E3','G3'],'F':['F3','A3','C4'],'Am':['A2','C3','E3'],'G':['G2','B2','D3'],'Bb':['Bb2','D3','F3'],'A':['A2','C#3','E3'],'C7':['C3','E3','Bb3']}
chord=lambda c:[n(x) for x in CH[c]]
TH_A=["D4:1 A4:1 A4:.5 G4:.5 F4:.5 E4:.5","D4:1.5 E4:.5 F4:1 G4:1","A4:1 C5:1 A4:.5 G4:.5 F4:.5 G4:.5","A4:3 r:1","D5:1 C5:1 A4:.5 G4:.5 A4:1","F4:1 G4:.5 F4:.5 E4:1 C4:1","D4:.5 E4:.5 F4:.5 G4:.5 A4:1 G4:.5 E4:.5","D4:3 r:1"]
TH_A_CH=['Dm','C','F','Am','Dm','C','C','Dm']
TH_B=["F4:1 A4:1 C5:1.5 B4:.5","A4:1 G4:1 E4:2","F4:1 A4:1 G4:.5 F4:.5 E4:.5 F4:.5","G4:3 r:1","F4:1 A4:1 C5:1.5 D5:.5","C5:1 A4:1 G4:1 A4:1","F4:.5 G4:.5 A4:.5 F4:.5 E4:1 C4:1","D4:3 r:1"]
TH_B_CH=['F','C','Dm','G','F','C','Am','Dm']
CR_A=["C4:.5 F4:.5 r:.5 F4:.5 A4:.5 r:.5 F4:.5 r:.5","G4:.5 r:.5 E4:.5 C4:.5 r:1 C4:.5 C4:.5","C4:.5 F4:.5 r:.5 F4:.5 A4:.5 C5:.5 Bb4:.5 A4:.5","G4:.5 r:.5 C5:.5 r:.5 C4:1 r:1","D5:.5 r:.5 Bb4:.5 r:.5 G4:.5 A4:.5 Bb4:.5 r:.5","A4:.5 r:.5 F4:.5 r:.5 D4:.5 E4:.5 F4:.5 r:.5","G4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 E4:.5 G4:.5","F4:1 C4:1 F4:1 r:1"]
CR_A_CH=['F','C','F','C','Bb','F','C','F']
CR_B=["A4:.75 G#4:.25 A4:.5 r:.5 A4:.75 G#4:.25 A4:.5 r:.5","C5:.5 B4:.5 Bb4:.5 A4:.5 G4:1 r:1","G4:.75 F#4:.25 G4:.5 r:.5 G4:.75 F#4:.25 G4:.5 r:.5","Bb4:.5 A4:.5 Ab4:.5 G4:.5 F4:1 r:1"]*2
CR_B_CH=['Dm','C','C7','F']*2
# la poursuite : petit motif qui monte, violon contre cuivres (question, réponse)
PO=["D5:.5 D5:.5 F5:.5 D5:.5 A4:.5 D5:.5 F5:.5 A5:.5","G5:.5 F5:.5 E5:.5 D5:.5 C5:1 r:1","r:4","r:4","D5:.5 D5:.5 F5:.5 D5:.5 A4:.5 D5:.5 F5:.5 A5:.5","Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1 r:1","r:4","r:4"]
PO_R=["r:4","r:4","D4:.5 r:.5 D4:.5 r:.5 A4:1 F4:1","E4:.5 r:.5 E4:.5 r:.5 A3:1 r:1","r:4","r:4","D4:.5 E4:.5 F4:.5 G4:.5 A4:1 A4:1","A4:.5 A4:.5 A4:1 A4:1 r:1"]
PO_CH=['Dm','C','Dm','A','Dm','Bb','Dm','A']
class Song:
    def __init__(s,bpm): s.bpm,s.ev,s.prog,s.rnd=bpm,{}, {},random.Random(7)
    def inst(s,ch,p,vol=100,pan=64): s.prog[ch]=(p,vol,pan)
    def note(s,ch,p,t,d,v,hum=True):
        if p is None: return
        j=s.rnd.uniform(-.01,.01) if hum else 0; v=max(1,min(127,int(v+(s.rnd.randint(-6,6) if hum else 0)))); a=max(0,int((t+j)*TPB)); b=max(a+10,int((t+d)*TPB))
        s.ev.setdefault(ch,[]).extend([(a,1,mido.Message('note_on',channel=ch,note=p,velocity=v)),(b,0,mido.Message('note_off',channel=ch,note=p,velocity=0))])
    def melody(s,ch,bars,b0,v,tr=0,leg=.92,stacc=False,doubles=False):
        for i,b in enumerate(bars):
            t=(b0+i)*4
            for p,d in seq(b):
                if p is not None:
                    if doubles and d==1: s.note(ch,p+tr,t,.42,v+4); s.note(ch,p+tr,t+.5,.42,v-10)   # archet qui rebondit
                    else: s.note(ch,p+tr,t,d*(.5 if stacc else leg),v+(8 if t%4==0 else 0))
                t+=d
    def save(s,path,bars):
        mid=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm),time=0)); L=[]
        for ch,(p,vol,pan) in s.prog.items():
            if ch!=9: L.append((0,-2,mido.Message('program_change',channel=ch,program=p)))
            for c,x in ((7,vol),(10,pan),(91,55)): L.append((0,-1,mido.Message('control_change',channel=ch,control=c,value=x)))
        for x in s.ev.values(): L+=x
        L.sort(key=lambda e:(e[0],e[1])); last=0
        for t,_,m in L: tr.append(m.copy(time=t-last)); last=t
        tr.append(mido.MetaMessage('end_of_track',time=max(0,int((bars*4+6)*TPB)-last))); mid.save(path); return bars*240/s.bpm
def drums(s,bars,b0,hits):
    for i in range(bars):
        for p,bs,v in hits:
            for b in bs: s.note(9,p,(b0+i)*4+b,.2,v)
def drone(s,ch,cs,b0,v):
    for i,c in enumerate(cs):
        r=chord(c)[0]
        for k in range(8): s.note(ch,r+(7 if k in(3,7) else 0),(b0+i)*4+k*.5,.4,v-(0 if k%2==0 else 14))   # basse qui galope
def stabs(s,ch,cs,b0,v,bs=(0,1.5,3),d=.4,up=12):
    for i,c in enumerate(cs):
        for b in bs:
            for p in chord(c): s.note(ch,p+up,(b0+i)*4+b,d,v,False)
def taiko(s,bars,b0,v,pat=(0,.75,1.5,2,3,3.5)):
    for i in range(bars):
        for k in pat: s.note(2,n('D2') if k in(0,2) else n('A2'),(b0+i)*4+k,.5,v if k in(0,2) else v-20)
def roul(s,bar,deb,fin,v0,v1):
    k=deb
    while k<fin: s.note(9,38,bar*4+k,.1,v0+(v1-v0)*(k-deb)/(fin-deb)); k+=.25
KICK,SNARE,CLAP,TAMB,TL,TF,CR,WH,WL=36,38,39,54,45,41,49,76,77
def melee():
    """La Mêlée : la charge. Violon et cors sur le Thème du Gourdin, basse au galop, tambours de guerre, une poursuite au milieu."""
    s=Song(144); s.inst(0,110,88,54); s.inst(1,60,92,78); s.inst(2,116,108,64); s.inst(3,43,90,64); s.inst(4,61,72,84); s.inst(5,74,70,44); s.inst(6,58,84,64); s.inst(9,0,100)
    beat=[(KICK,[0,1.5,2],104),(SNARE,[1,3],74),(TAMB,[.5,1.5,2.5,3.5],50),(TL,[3.5],76)]
    taiko(s,2,0,104); drums(s,2,0,[(TF,[0,2],96),(CLAP,[1,3],74)]); drone(s,3,['Dm','Dm'],0,84); roul(s,1,2,4,40,88)
    s.melody(0,TH_A,2,94,doubles=True); drone(s,3,TH_A_CH,2,84); drums(s,8,2,beat); taiko(s,8,2,98)
    s.melody(0,TH_A,10,88,doubles=True); s.melody(1,TH_A,10,98); s.melody(5,TH_A,10,74,12); drone(s,3,TH_A_CH,10,86); stabs(s,4,TH_A_CH,10,66); drums(s,8,10,beat+[(CLAP,[1,3],70)]); taiko(s,8,10,104)
    s.melody(0,PO,18,96,0,.7); s.melody(5,PO,18,72,0,.6); s.melody(6,PO_R,18,100,-12,.8); s.melody(4,PO_R,18,88,0,.8); drone(s,3,PO_CH,18,80); drums(s,8,18,[(KICK,[0,2],96),(WH,[.5,1.5,2.5,3.5],52),(WL,[1,3],56)]); roul(s,25,0,4,36,100)
    s.melody(1,TH_B,26,100); s.melody(4,TH_B,26,78,-12); stabs(s,4,TH_B_CH,26,60,(1.5,3)); drone(s,3,TH_B_CH,26,88); drums(s,8,26,beat); taiko(s,8,26,106)
    s.melody(0,TH_A,34,96,doubles=True); s.melody(1,TH_A,34,102); s.melody(5,TH_A,34,76,12); s.melody(6,TH_A,34,80,-24); stabs(s,4,TH_A_CH,34,70); drone(s,3,TH_A_CH,34,90); drums(s,8,34,beat+[(CLAP,[1,3],76)]); taiko(s,8,34,110); roul(s,41,1,4,44,96)
    for b in(2,10,26,34): s.note(9,CR,b*4,2,78)
    return s,42
def pagaille():
    """La Grande Pagaille : la bagarre de dessin animé. Basson, tuba en oum-pa, xylophone, glissades ; l'air du crieur à toute allure."""
    s=Song(160); s.inst(0,70,96,58); s.inst(1,13,84,80); s.inst(2,58,94,64); s.inst(3,45,80,44); s.inst(4,56,78,84); s.inst(5,71,82,72); s.inst(9,0,92)
    def oum(cs,b0,v=88):
        for i,c in enumerate(cs):
            r=chord(c); s.note(2,r[0]-12 if r[0]>45 else r[0],(b0+i)*4,.5,v); s.note(2,r[2]-12,(b0+i)*4+2,.5,v-4)
            for b in(1,3):
                for p in r: s.note(3,p+12,(b0+i)*4+b,.25,62)
    b1=[(KICK,[0,2],82),(SNARE,[1,3],54),(WH,[.5,1.5,2.5,3.5],44)]
    run="D4:.25 E4:.25 F4:.25 G4:.25 A4:.25 B4:.25 C5:.25 D5:.25 E5:.25 F5:.25 G5:.25 A5:.25 Bb5:.5 C6:.5"
    s.melody(1,[run,"C6:.5 r:.5 C5:.5 r:.5 C4:1 r:1"],0,90); drums(s,2,0,[(SNARE,[0,.5,1,1.5,2,2.5,3,3.5],58)])
    P=[(CR_A,CR_A_CH,0),(CR_A,CR_A_CH,1),(CR_B,CR_B_CH,5),(TH_A,TH_A_CH,0),(CR_B,CR_B_CH,4),(CR_A,CR_A_CH,5)]
    for k,(m,c,ch) in enumerate(P):
        b0=2+k*8; oum(c,b0); drums(s,8,b0,b1); s.melody(ch,m,b0,94,-12 if ch==0 else 0,.85,k==3)
        if k in(1,3,5): s.melody(1,m,b0,78,12,.5)
        if k in(4,5): s.melody(0,m,b0,82,-12,.8)
        if k==5: s.melody(4,m,b0,80,0,.7)
        roul(s,b0+7,2.5,4,40,82); s.note(9,CR,b0*4,1,64)
    return s,50
D=sys.argv[1]; os.makedirs(D,exist_ok=True); d={}
for nom,f in(('match1',melee),('match2',pagaille)): s,b=f(); d[nom]=s.save(D+'/'+nom+'.mid',b)
json.dump(d,open(D+'/durees.json','w')); print(d)
