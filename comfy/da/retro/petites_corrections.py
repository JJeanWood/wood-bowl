# 28/12 : petites corrections à la main (nez rouges, peaux, tampon) ; sortie /tmp/ret/<n>.jpg, rien n'est posé
import json,sys,numpy as np,cv2
d=json.load(open('/home/claude/outils-comfy/comfy/da/numeros.json'));J='/home/claude/wood-bowl/'
def lire(n):return cv2.imread(J+d[str(n)])
def hsv(im):return cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
def ecrire(n,im):cv2.imwrite(f'/tmp/ret/{n}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,93])
def nez(n,box,cible):
    """repeint le rouge du nez (box en fractions) dans la couleur de peau cible (BGR), ombres gardées"""
    im=lire(n);h,w=im.shape[:2];x0,y0,x1,y1=[int(round(v*s)) for v,s in zip(box,(w,h,w,h))];z=im[y0:y1,x0:x1];H=hsv(z)
    m=(((H[...,0]<9)|(H[...,0]>168))&(H[...,1]>95)&(H[...,2]>95)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    v=H[...,2].astype(float);ref=np.percentile(v[m>0],70);t=np.clip(v/ref,0,1.12)[...,None]*np.array(cible,float)
    a=cv2.GaussianBlur(m.astype(np.float32),(3,3),0)[...,None];im[y0:y1,x0:x1]=np.clip(z*(1-a)+t*a,0,255).astype(np.uint8);ecrire(n,im)
def peau(n,teinte,cible,smin=30,vmin=45,boites=((0,0,1,1),)):
    """teinte=(h0,h1) -> gris foncé cible (BGR) à la même clarté relative"""
    im=lire(n);h,w=im.shape[:2];H=hsv(im);m=((H[...,0]>=teinte[0])&(H[...,0]<=teinte[1])&(H[...,1]>=smin)&(H[...,2]>vmin)).astype(np.uint8)
    b=np.zeros_like(m)
    for bx in boites:
        x0,y0,x1,y1=[int(v*s) for v,s in zip(bx,(w,h,w,h))];b[y0:y1,x0:x1]=1
    m*=b;v=H[...,2].astype(float);ref=np.percentile(v[m>0],75);t=np.clip(v/ref,0,1.25)[...,None]*np.array(cible,float);a=cv2.GaussianBlur(m.astype(np.float32),(3,3),0)[...,None]
    ecrire(n,np.clip(im*(1-a)+t*a,0,255).astype(np.uint8))
G=(128,116,120)
nez(184,(.5,.33,.78,.54),(120,155,240));nez(220,(.4,.3,.62,.46),(120,150,215));nez(313,(.36,.34,.56,.47),(150,185,245));nez(263,(.48,.42,.7,.66),(110,181,182))
peau(361,(92,124),G,60,88);peau(138,(125,165),G,20,45,((.1,.2,.75,.72),(.33,.7,.62,.93)));peau(137,(108,130),G,25,45,((0,.05,1,.72),))
im=lire(323);h,w=im.shape[:2];a,b=int(.2*h),int(.1*w);im[:a,:b]=np.median(im[:int(.12*h),int(.105*w):int(.14*w)].reshape(-1,3),0);ecrire(323,im)
