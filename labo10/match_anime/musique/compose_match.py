"""Musique de match (28/12) : « La Mêlée », en treize morceaux que le jeu assemble. Même méthode et mêmes thèmes que les morceaux de novembre (Thème du Gourdin, air du crieur).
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
# la poursuite : petit motif qui monte, violon contre cuivres (question, réponse)
PO=["D5:.5 D5:.5 F5:.5 D5:.5 A4:.5 D5:.5 F5:.5 A5:.5","G5:.5 F5:.5 E5:.5 D5:.5 C5:1 r:1","r:4","r:4","D5:.5 D5:.5 F5:.5 D5:.5 A4:.5 D5:.5 F5:.5 A5:.5","Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1 r:1","r:4","r:4"]
PO_R=["r:4","r:4","D4:.5 r:.5 D4:.5 r:.5 A4:1 F4:1","E4:.5 r:.5 E4:.5 r:.5 A3:1 r:1","r:4","r:4","D4:.5 E4:.5 F4:.5 G4:.5 A4:1 A4:1","A4:.5 A4:.5 A4:1 A4:1 r:1"]
PO_CH=['Dm','C','Dm','A','Dm','Bb','Dm','A']
class Song:
    def __init__(s,bpm): s.bpm,s.ev,s.prog,s.rnd=bpm,{}, {},random.Random(7); s.brut=[]
    def inst(s,ch,p,vol=100,pan=64): s.prog[ch]=(p,vol,pan)
    def note(s,ch,p,t,d,v,hum=True):
        if p is None: return
        s.brut.append([ch,p,t,d,v])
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

# ---------- La Mêlée en morceaux : le jeu les assemble pour que la musique dure exactement le temps du match (son.js, « partition ») ----------
def base(): 
    s=Song(144); s.inst(0,110,88,54); s.inst(1,60,92,78); s.inst(2,116,108,64); s.inst(3,43,90,64); s.inst(4,61,74,84); s.inst(5,74,70,44); s.inst(6,58,84,64); s.inst(7,47,104,64); s.inst(9,0,100); return s
BEAT=[(KICK,[0,1.5,2],104),(SNARE,[1,3],74),(TAMB,[.5,1.5,2.5,3.5],50),(TL,[3.5],76)]
def I():   # l'entrée des équipes (tambours, appel de cor), puis la ruée
    s=base(); taiko(s,1,0,100,(0,1,2,3)); drums(s,1,0,[(TF,[0,2],92),(CLAP,[1,3],78)]); s.melody(1,["D3:1 A3:.5 A3:.5 D4:2"],0,100); drone(s,3,['Dm'],1,86); taiko(s,1,1,104); roul(s,1,0,4,36,104); s.melody(4,["D4:.5 D4:.5 E4:.5 F4:.5 G4:.5 A4:.5 B4:.5 C5:.5"],1,88); return s,2
def A(k):  # le thème au violon
    m,c=TH_A[4*k:4*k+4],TH_A_CH[4*k:4*k+4]; s=base(); s.melody(0,m,0,94,doubles=True); drone(s,3,c,0,84); drums(s,4,0,BEAT); taiko(s,4,0,98)
    if k==0: s.note(9,CR,0,2,76)
    else: s.melody(5,m,0,72,12); s.melody(1,m,0,84)
    return s,4
def P(k):  # la poursuite : le violon provoque, les cuivres répondent
    m,r,c=PO[4*k:4*k+4],PO_R[4*k:4*k+4],PO_CH[4*k:4*k+4]; s=base(); s.melody(0,m,0,96,0,.7); s.melody(5,m,0,72,0,.6); s.melody(6,r,0,100,-12,.8); s.melody(4,r,0,88,0,.8); drone(s,3,c,0,80); drums(s,4,0,[(KICK,[0,2],96),(WH,[.5,1.5,2.5,3.5],52),(WL,[1,3],56)]); roul(s,3,2,4,40,84); return s,4
def B(k):  # le second thème aux cors
    m,c=TH_B[4*k:4*k+4],TH_B_CH[4*k:4*k+4]; s=base(); s.melody(1,m,0,100); s.melody(4,m,0,78,-12); stabs(s,4,c,0,60,(1.5,3)); drone(s,3,c,0,88); drums(s,4,0,BEAT); taiko(s,4,0,106); return s,4
def tutti(s,m,c,b0,n):
    s.melody(0,m,b0,96,doubles=True); s.melody(1,m,b0,102); s.melody(5,m,b0,76,12); s.melody(6,m,b0,80,-24); stabs(s,4,c,b0,70); drone(s,3,c,b0,90); drums(s,n,b0,BEAT+[(CLAP,[1,3],76)]); taiko(s,n,b0,110); s.note(9,CR,b0*4,2,82)
def T():   # tout le monde
    s=base(); tutti(s,TH_A[:4],TH_A_CH[:4],0,4); return s,4
def X():   # deux mesures de tambours qui montent
    s=base(); drone(s,3,['Dm','A'],0,82); taiko(s,2,0,100,(0,.5,1,1.5,2,2.5,3,3.5)); roul(s,0,0,4,30,60); roul(s,1,0,4,60,106); s.melody(6,["D3:1 r:1 D3:1 r:1","A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5 A2:.5"],0,96); return s,2
def F(court=False):   # la dernière charge : fin du thème, tout s'arrête sauf le roulement, et le coup final tombe au sifflet
    s=base(); m=["D5:1 C5:1 A4:.5 G4:.5 A4:1","F4:1 G4:.5 F4:.5 E4:1 C4:1","D4:.5 E4:.5 F4:.5 G4:.5 A4:1 G4:.5 E4:.5","D4:.5 r:.5 D4:.5 r:.5 A3:.5 C4:.5 r:1"]; c=['Dm','C','C']
    if court: m=m[2:]; c=c[2:]
    n_=len(c); tutti(s,m[:n_],c,0,n_)
    for ch,tr in((0,0),(1,0),(5,12),(6,-24)): s.melody(ch,m[n_:],n_,104,tr)
    for b in(0,1,2,2.5): s.note(9,KICK,n_*4+b,.3,112); s.note(2,n('D2'),n_*4+b,.5,112)
    roul(s,n_,2,4,56,118)
    for k in range(8): s.note(7,n('A2') if k%2 else n('D2'),n_*4+2+k*.25,.25,70+k*6)
    return s,n_+1
def E():   # le coup final (ré sans tierce : va avec la fanfare comme avec l'air triste)
    s=base()
    for ch,ps in((0,['D4','A4','D5']),(1,['D3','A3','D4']),(4,['D4','A4','D5']),(6,['D2','A2']),(3,['D2','D3']),(5,['D5'])):
        for p in ps: s.note(ch,n(p),0,1.6,112,False)
    s.note(7,n('D2'),0,2,120,False); s.note(2,n('D2'),0,1,118,False); s.note(9,KICK,0,.5,120,False); s.note(9,CR,0,3,104,False); s.note(9,57,0,3,84,False); return s,1
def C():   # but : cymbale et gros tambour, sans note (se pose sur n'importe quel accord)
    s=base(); s.note(9,CR,0,2,112,False); s.note(9,57,0,2,92,False); s.note(2,n('D2'),0,1,122,False); s.note(9,KICK,0,.5,122,False); return s,1
SEG={'I':I,'A1':lambda:A(0),'A2':lambda:A(1),'P1':lambda:P(0),'P2':lambda:P(1),'B1':lambda:B(0),'B2':lambda:B(1),'T1':T,'X':X,'F':F,'F2':lambda:F(True),'E':E,'C':C}
D=sys.argv[1]; os.makedirs(D,exist_ok=True); d={}; notes={}
for nom,f in SEG.items(): s,b=f(); d[nom]=s.save(D+'/'+nom+'.mid',b); notes[nom]=sorted(s.brut,key=lambda n:(n[2],n[0],n[1]))
json.dump(notes,open(D+'/notes.json','w'))   # lu par orchestre.py
json.dump(d,open(D+'/durees.json','w')); print(d)
