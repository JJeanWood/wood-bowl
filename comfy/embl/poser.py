# 30/12 : emblèmes « l'objet » : recadrage, taches effacées sur les fonds unis, 320 px → a/<plan>.webp
import glob,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
U='/mnt/user-data/uploads/output/';NET=1
C={ # plan : fichier, cadre (x,y,côté), nettoyer
'equilibre':('embl2_equilibre_o1',32,32,960,1),'sol':('embl2_sol_o1',0,0,1024,1),'contre':('embl2_contre_o2',0,0,1024,1),'pressing':('embl2_pressing_o2',90,130,790,0),'aerien':('embl2_aerien_o1',0,0,1024,0),'mur':('embl2_mur_o1',85,85,854,1),
'ballet':('embl3_ballet_2',45,45,940,0),'curee':('embl3_curee_2',0,0,1024,1),'verrou':('embl3_verrou_1',90,90,850,0),'septieme':('embl3_septieme_1',40,20,980,1),'ombres':('embl3_ombres_3',0,40,940,0),'nuee':('embl3_nuee_1',130,130,800,1),
'belier':('embl3_belier_3',12,0,1000,1),'commando':('embl3_commando_2',30,18,965,0),'academie':('embl3_academie_3',130,120,770,1),'lecture':('embl3_lecture_3',12,0,1000,1),'vieillegarde':('embl3_vieillegarde_3',20,60,960,0),'pacte':('embl3_pacte_1',50,45,930,1),
'troupeau':('embl3_troupeau_1',0,0,1024,0),'chaos':('embl3_chaos_1',90,60,860,1),'orchestre':('embl3_orchestre_2',-95,-110,1210,1),'cousins':('embl3_cousins_2',50,60,920,1),'pelote':('embl3_pelote_1',0,20,1000,1),'feinte':('embl3_feinte_3',40,0,980,0),
'capitaine':('embl3_capitaine_1',60,0,964,1),'banc':('embl3_banc_1',20,0,1000,1),'catapulte':('embl3_catapulte_1',10,5,1010,1),'bouclier':('embl3_bouclier_1',60,50,925,1)}
TRI=[(440,190),(610,190),(610,320),(530,370),(480,370),(440,345)]
OTER={'septieme':[(60,300,234,500)],'orchestre':[(420,880,1000,1024)]} # rectangles rendus au fond
def net(a):
    b=a.astype(int);v=np.concatenate([b[:12].reshape(-1,3),b[-12:].reshape(-1,3),b[:,:12].reshape(-1,3),b[:,-12:].reshape(-1,3)]);q=(v//12);u,c=np.unique(q,axis=0,return_counts=True);m=(q==u[c.argmax()]).all(1);f=np.median(v[m],0)
    loin=np.abs(b-f).max(2)>26;l,n=nd.label(nd.binary_dilation(loin,iterations=3));t=nd.sum(loin,l,range(1,n+1));k=np.isin(l,[i+1 for i in range(n) if t[i]<2600]);k=nd.binary_dilation(k,iterations=2)
    o=a.copy();o[k]=f;return o,int((np.array(t)<2600).sum()),f
if __name__=='__main__':
    for k,(f,x,y,s,n) in C.items():
        a=np.asarray(Image.open(U+'wb_'+f+'_00001_.png').convert('RGB'));r=0;f0=(0,0,0)
        if n:
            a,r,f0=net(a)
            if k=='cousins':
                q=Image.new('L',(1024,1024));ImageDraw.Draw(q).polygon(TRI,fill=255);a[np.asarray(q)>0]=f0
            for X,Y,X2,Y2 in OTER.get(k,[]):a[Y:Y2,X:X2]=f0
        p=200;b=Image.new('RGB',(1424,1424),tuple(int(v) for v in f0));b.paste(Image.fromarray(a),(p,p));x+=p;y+=p
        b.crop((x,y,x+s,y+s)).resize((320,320),Image.LANCZOS).save('a/%s.webp'%k,quality=86,method=6);print(k,r,end=' · ')
