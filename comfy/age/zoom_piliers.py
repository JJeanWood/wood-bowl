# 29/12 (Juju : « les piliers prennent beaucoup de place ») : recadrage plus serré depuis les originaux 1024. python3 zoom_piliers.py <sortie>
import cv2,numpy as np,sys,os
U='/mnt/user-data/uploads/output/wb_';W=os.environ.get('SRC','/home/claude/wood-bowl/img/');O=sys.argv[1];os.makedirs(O+'/age',exist_ok=True)
Z={'arbre2':(292,'mn5_292a','agp01',70,60,380),'cerf2':(294,'mn7_294a','agp02',40,60,390),'gargouille1':(297,'mn5_297a','agp01',60,40,370),'gargouille2':(298,'rl4_298a','agp00',70,50,370),
'golem1':(301,'mn5_301b','agp01',40,20,400),'golem2':(302,'mn5_302b','agp02',60,25,340),'minotaure1':(303,'rl4_303a','agp00',30,30,400),'minotaure2':(304,'mn5_304b','agp02',50,20,390),
'cerf3':(369,'rs6_cerf3a','agp00',60,50,390),'gargouille3':(371,'rs5_gargouille3a','agp02',60,30,350),'gargouille4':(372,'rs5_gargouille4a','agp01',60,60,350),'golem3':(373,'rs5_golem3a','agp02',50,20,380),
'minotaure3':(374,'rs5_minotaure3b','agp01',30,10,415),'minotaure4':(375,'rs5_minotaure4a','agp02',50,40,390),'minotaure5':(376,'rs5_minotaure5a','agp02',60,60,360),'troll3':(381,'rs5_troll3b','agp02',60,40,380),'ours4':(379,'rs5_ours4a','agp03',20,10,430)}
def cadre(b,src):
    """retrouve dans l'original le cadre de l'image du jeu"""
    g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY);G=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY);best=(-1,)
    for pas,plage in((8,range(560,1025,8)),(1,None)):
        for c in (plage if plage else range(max(300,best[3]-8),min(1024,best[3]+8)+1)):
            f=240/c;s=cv2.resize(G,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);t=cv2.resize(g,(240,240),interpolation=cv2.INTER_AREA)
            if min(s.shape)<240:continue
            r=cv2.matchTemplate(s,t,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(r)
            if v>best[0]:best=(v,p[0]/f,p[1]/f,c)
    return best
S=[]
for k,(n,src,lot,x,y,c) in Z.items():
    b=cv2.imread(W+'pilier_%s.jpg'%k);s=cv2.imread(U+src+'_00001_.png');v,X,Y,C=cadre(b,s);q=C/480
    if v>.93 and k!='golem2': # 302 : l'original porte une lettre « R », effacée dans le jeu
        z=s[int(round(Y+y*q)):int(round(Y+(y+c)*q)),int(round(X+x*q)):int(round(X+(x+c)*q))];m='original'
    else:z=b[y:y+c,x:x+c];m='image du jeu'
    print(n,k,round(v,3),m,(round(X),round(Y),C))
    r=[cv2.resize(b,(300,300)),z];cv2.imwrite(O+'/pilier_%s.jpg'%k,cv2.resize(z,(480,480),interpolation=cv2.INTER_AREA if z.shape[0]>480 else cv2.INTER_CUBIC),[1,92])
    for a in 'jv':
        f=[p for p in(U+'%s_pilier_%s_%s%s_00001_.png'%(lot,k,a,l) for l in('ba' if (k,a)==('minotaure1','v') else 'ab')) if os.path.exists(p)][0]
        i=cv2.imread(f);e=1024/480;z=i[int(y*e):int((y+c)*e),int(x*e):int((x+c)*e)];r.append(z);cv2.imwrite(O+'/age/pilier_%s_%s.jpg'%(k,a),cv2.resize(z,(480,480),interpolation=cv2.INTER_AREA),[1,86])
    L=np.hstack([cv2.resize(i,(300,300)) for i in(r[0],r[2],r[1],r[3])]);cv2.putText(L,str(n),(6,30),0,1,(0,0,255),3);S.append(L)
if len(S)%2:S.append(np.full_like(S[0],255))
cv2.imwrite('/tmp/pl/zoom.jpg',np.vstack([np.hstack(S[i:i+2]) for i in range(0,len(S),2)]),[1,86])
