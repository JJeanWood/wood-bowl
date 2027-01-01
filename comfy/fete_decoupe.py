# Étape 3 : découper chaque joueur, à double taille, avec la tête de la carte en haute définition.
import sys,numpy as np,cv2;sys.path.insert(0,'comfy')
import fete3 as f
from PIL import Image,ImageFilter
U='/mnt/user-data/uploads/output/wb_'
def decoupe(n,src,PT,trous=True):
    im=Image.open(U+src+'_00001_.png').convert('RGB');a=np.array(im).astype(np.int16);H,W=a.shape[:2]
    # fond uni : on remplit depuis les bords, puis les trous fermés (entre bras et corps) de la même couleur
    bord=np.concatenate([a[:60,:60].reshape(-1,3),a[:60,-60:].reshape(-1,3)]);c=np.median(bord,0)
    lab=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2LAB).astype(np.float32);cl=cv2.cvtColor(np.uint8([[c]]),cv2.COLOR_RGB2LAB).astype(np.float32)[0,0]
    fond=(np.sqrt(((lab-cl)**2).sum(2))<20).astype(np.uint8)
    nb,L,st,_=cv2.connectedComponentsWithStats(fond,connectivity=4);bg=np.zeros((H,W),bool)
    for i in range(1,nb):
        x,y,w,h,s=st[i]
        if x==0 or y==0 or x+w==W or y+h==H or s>260:bg|=L==i
    fg=(~bg).astype(np.uint8);nb,L,st,_=cv2.connectedComponentsWithStats(fg,connectivity=8);k=1+np.argmax(st[1:,4]);m=(L==k)
    return im,m,L,st
if __name__=='__main__':
    T={'jambe':'fe3c_jambea','frida':'fe3a_fridaa','gorbag':'fe3a_gorbaga','lirian':'fe3a_liriana','gilou':'fe3b_gilouc','mathieu':'fe3b_mathieuc','jojo':'fe3b_jojob','steph':'fe3b_stepha','lily':'fe3d_lilyb','nakka':'fe3d_nakkaa','urzha':'fe3d_urzhab'}
    P=Image.new('RGB',(6*400,1200),(255,0,255))
    for i,(n,s) in enumerate(T.items()):
        im,m,_,_=decoupe(n,s,0);q=im.copy();q.putalpha(Image.fromarray((m*255).astype(np.uint8)));q=q.resize((400,600));P.paste(q,(i%6*400,i//6*600),q)
    P.save('/tmp/fe/dec.jpg')
