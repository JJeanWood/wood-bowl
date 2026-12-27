# 2e méthode : RETOUCHE seulement (cheveux, casque, couleurs), la pose et le visage du portrait de départ restent : le style du jeu ne bouge pas.
import json
s=open('comfy/amis6.py').read();exec(s.split('GARDE=')[0]);exec('def mk'+s.split('def mk')[1].split('\nmk(')[0].replace('"Change the character into "+QUI[n]+". "+g+GARDE','g+FIN').replace('wb_ami_{n}_{i//6+1}','wb_ami2_{n}_{i//6+1}'))
FIN=" Do not change anything else: keep exactly the same pose, the same face drawing, the same lines, the same flat colors shading, the same background and the same framing."
CJ="Change his hair to short messy brown hair. Repaint his helmet dark red with one yellow stripe. Recolor his jersey and shoulder pads dark red."
CH="Remove his helmet completely and give him a big round mop of curly black hair. Add round wire glasses. Make his eyes wide open and crazy, and his smile a huge open-mouthed laugh with a thick black mustache. Recolor his jersey dark green with yellow trim."
CT="Remove his helmet completely and give him short black hair. Turn his jersey into red and black vertical stripes. Recolor his shoulder pads gold, with a white bone on them."
CC="Remove his helmet completely and give him a tall black punk mohawk with shaved sides. Recolor his jersey red and torn. Make his shoulder pads black with long steel spikes. Give him an angry snarl."
CG="Give him glowing orange eyes and an evil grin. Repaint his helmet black and add two long curved black horns to it. Recolor his jersey dark purple. Clean-shaven, no mustache."
CV="Give him long straight black hair falling on his shoulders. Repaint his helmet black with one red stripe. Recolor his jersey dark red. Red eyes, dark blue-grey skin."
V=[("lajambe","humain_j3",CJ+" Remove the two metal horns and the letter from the helmet."),("hugo","humain5",CH),("corbak","orque1",CC+" Remove the eye patch: he has two eyes."),("grexouille","humain_s4",CG),("v2m","elfenoir2",CV),("toytoy","orque_s6",CT),
("lajambe","humain4",CJ),("hugo","humain_s6",CH),("corbak","orque0",CC),("grexouille","humain4",CG+" His hair is black."),("v2m","elfenoir_s7",CV+" The helmet he holds is black with one red stripe. No top knot."),("toytoy","orque_s5",CT),
("lajambe","elfe3",CJ+" He is human: round human ears."),("hugo","humain0",CH),("corbak","orque_s6",CC),("grexouille","humain_j3",CG+" His hair is black. Remove the letter from the helmet."),("v2m","elfenoir3",CV),("toytoy","orque_v3",CT)]
mk(range(6),"amis6b_a.json");mk(range(6,12),"amis6b_b.json");mk(range(12,18),"amis6b_c.json")
