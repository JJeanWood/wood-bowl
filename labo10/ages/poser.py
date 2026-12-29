# 29/12 : pose les versions retenues (outils-comfy/comfy/age/choix.txt) dans img/age/ (480 px). python3 poser.py <choix.txt> <dossier des images découpées>
import sys,os,cv2,numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
def gris_fonce(a):
    """peau des elfes noirs : gris foncé, jamais bleue ni brune (règle de Juju)"""
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype(np.float32);H,S,V=h[...,0],h[...,1],h[...,2]
    m=((V>45)&(V<205)&(((H>98)&(H<145)&(S<122))|(((H<22)|(H>145))&(S<105)))).astype(np.float32)
    m=cv2.GaussianBlur(m,(0,0),1.2);h[...,1]=S*(1-m*.68);return cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
if __name__=='__main__':
    os.makedirs(R+'/img/age',exist_ok=True);n=0;manque=[]
    for l in open(sys.argv[1]):
        if l[0]=='#' or not l.strip():continue
        k,*C=l.split()
        for c in C:
            p='%s/%s_%s.png'%(sys.argv[2],k,c);d='%s/img/age/%s_%s.jpg'%(R,k,c[0])
            if c[1]=='!' or not os.path.exists(p):manque.append(k+'_'+c);continue
            a=cv2.imread(p)
            if k.startswith('elfenoir'):a=gris_fonce(a)
            cv2.imwrite(d,a,[1,84,cv2.IMWRITE_JPEG_OPTIMIZE,1]);n+=1
    print(n,'posés ; manquent :',' '.join(manque))
