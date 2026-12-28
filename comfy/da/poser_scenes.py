import cv2,numpy as np,os
G='/home/claude/wood-bowl/img/sig/';C=dict(academie='b',ballet='b',belier='c',bouclier='c',capitaine='a',catapulte='a',chaos='c',commando='a',cousins='a',curee='b',feinte='b',lecture='b',nuee='a',ombres='b',orchestre='b',pacte='c',pelote='c',septieme='b',troupeau='c',verrou='a',vieillegarde='c')
os.makedirs('/tmp/fd/sigav',exist_ok=True);T=0
for k,v in C.items():
    a=cv2.imread(f'/mnt/user-data/uploads/output/wb_sc1_{k}{v}_00001_.png');H,W=a.shape[:2]
    y=36 if k=='bouclier' else 0
    a=a[y:H-y];h,w=a.shape[:2];nw=int(h*4/3)
    if nw<=w: x=(w-nw)//2;a=a[:,x:x+nw]
    else: nh=int(w*3/4);yy=(h-nh)//2;a=a[yy:yy+nh]
    if os.path.exists(G+k+'.jpg') and not os.path.exists(f'/tmp/fd/sigav/{k}.jpg'): os.system(f'cp {G}{k}.jpg /tmp/fd/sigav/')
    a=cv2.resize(a,(600,450),interpolation=cv2.INTER_AREA);cv2.imwrite(G+k+'.jpg',a,[1,80]);T+=os.path.getsize(G+k+'.jpg')
print(T//1024,'Ko')
