import json,cv2,numpy as np
G={'agA':['agw00','agp00','agw01'],'agB':['agw02','agh04','agh05'],'agC':['agw03','agh06','agw04'],'agD':['agh07','agw05','agp01','agv00'],'agE':['agp02','agh08','agh09','agv01'],'agF':['agw06','agh10','agh11','agp03'],'agG':['agv02','agv03','agv04','agp04']}
for n,L in G.items():
    pl=[];y=0;g={'1':{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"illustdipity_v10.safetensors"}},'2':{"class_type":"LoadImage","inputs":{"image":"wb_dep_%s.jpg"%n}}};c=0
    for l in L:
        a=cv2.imread('comfy/age/wb_dep_%s.jpg'%l);J=json.load(open('comfy/age/%s.json'%l));R=lambda i:i if i in'12' else l+i
        for i,d in J.items():
            if i in('1','2'):continue
            d['inputs']={k:([R(v[0]),v[1]] if isinstance(v,list) else v) for k,v in d['inputs'].items()}
            if d['class_type']=='ImageCrop':d['inputs']['y']+=y
            c+=d['class_type']=='SaveImage';g[l+i]=d
        y+=a.shape[0];pl.append(a)
    P=np.vstack(pl);cv2.imwrite('comfy/age/wb_dep_%s.jpg'%n,P,[1,93]);json.dump(g,open('comfy/age/%s.json'%n,'w'));print(n,P.shape,c)
