# grille de casque dessinée à l'encre sur wb_rl3_144b (Juju : « lui fermer le casque »)
try: import cairocffi as cairo
except ImportError: import cairo
from PIL import Image
import numpy as np,random,math
SRC='/mnt/user-data/uploads/output/wb_rl3_144b_00001_.png'
a=Image.open(SRC).convert('RGBA');W=a.width;Z=3
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W*Z,W*Z);c=cairo.Context(s);c.scale(Z,Z)
c.translate(250,50);c.scale(.6,.6)   # repère du recadrage de travail (1000)
N=(.06,.05,.07);CR=(.957,.925,.863);BL=(.69,.80,.82)
c.set_line_cap(cairo.LINE_CAP_ROUND);c.set_line_join(cairo.LINE_JOIN_ROUND)
def tube(p,w):
    def ch(dx=0,dy=0):
        c.new_path();c.move_to(p[0][0]+dx,p[0][1]+dy)
        for i in range(1,len(p),3):c.curve_to(*[v+d for q in p[i:i+3] for v,d in zip(q,(dx,dy))])
    c.set_source_rgb(*N);c.set_line_width(w+13);ch();c.stroke()
    c.set_source_rgb(*BL);c.set_line_width(w);ch();c.stroke()
    c.set_source_rgb(*CR);c.set_line_width(w*.62);ch(-w*.05,-w*.19);c.stroke()
def rivet(x,y,r):
    c.new_path();c.arc(x,y,r,0,7);c.set_source_rgb(*CR);c.fill_preserve();c.set_source_rgb(*N);c.set_line_width(5.5);c.stroke()
    c.new_path();c.arc(x+r*.1,y+r*.12,r*.34,0,7);c.fill()
# verticales (derrière), puis les barres
tube([(285,742),(272,800),(290,880),(335,962)],20)
tube([(590,722),(612,790),(604,870),(560,955)],20)
tube([(158,742),(270,765),(330,752),(420,744),(540,736),(630,712),(712,690)],25)
tube([(160,830),(235,905),(330,945),(440,948),(560,950),(670,880),(745,775)],27)
rivet(158,745,19);rivet(160,832,19);rivet(712,692,19);rivet(745,778,19)
for x,y in((284,757),(596,727),(323,934),(570,934)):rivet(x,y,9)
b=np.ndarray((W*Z,W*Z,4),np.uint8,bytes(s.get_data()) if not hasattr(s,'x') else None)[:,:,[2,1,0,3]].copy()
g=Image.fromarray(b,'RGBA').resize((W,W),Image.LANCZOS)
o=Image.alpha_composite(a,g).convert('RGB');o.save('/mnt/user-data/uploads/output/wb_rl3_144grille_00001_.png')
o.crop((220,20,880,680)).resize((900,900),Image.LANCZOS).save('/tmp/da/g144.png')
