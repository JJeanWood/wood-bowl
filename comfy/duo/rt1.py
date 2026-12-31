import sys;sys.path.insert(0,'comfy/duo')
from retouche import lot
R=(190,48,52);T=(52,130,120);P=(250,160,115);G=(165,165,155);N=(35,35,40);J=(245,205,20);O=(235,110,40);B=(165,85,40);C=(205,95,85);E=(110,100,110);V=(95,70,105);L=(205,195,200);F=(62,90,100);K=(150,60,50);D=(200,35,40);O2=(215,75,45)
lot([
('main','sc1a_mainb',[(430,640,530,725,R,[P]),(280,800,560,896,R,[P]),(830,620,1070,700,T,[G,P]),(800,810,1020,896,N,[G,P])],"red jersey and teal jersey, handshake"),
('chopes','sc1a_chopesb',[(540,205,760,320,J,[]),(95,560,490,896,O,[]),(810,630,1140,896,T,[B])],"plain red jersey and plain teal jersey, clinking wooden beer mugs"),
('dos','sc1a_dosb',[(930,640,1190,750,T,[P])],"plain teal jersey, arms crossed"),
('complot','sc1a_complotc',[(75,555,265,725,C,[]),(95,735,200,815,C,[]),(325,725,490,805,C,[E]),(495,680,590,770,C,[E]),(820,690,1090,790,V,[L]),(70,205,130,420,F,[])],"plain red jersey and plain purple jersey, arms crossed"),
('ballon','sc1a_ballonb',[(1150,480,1344,655,K,[E]),(740,620,1020,850,K,[E]),(740,850,960,896,K,[E])],"plain dark red jersey, holding a football"),
('defi','sc2a_defia',[(1210,490,1344,640,D,[]),(820,780,1010,896,D,[E,P])],"plain dark red jersey, red shoulder pad"),
('poing','sc1a_poinga',[(50,560,170,670,O2,[]),(1095,630,1185,730,V,[]),(880,760,1150,896,V,[E])],"plain red jersey and plain purple jersey, fist bump"),
],'rt1a',n=2,seed=71000,den=.66)
