# 29/12 (Juju) : 296 à refaire aux trois âges ; 377 sans gourdin et plus gros
import sys;sys.path.insert(0,'comfy')
import retro_base as r
NX=r.N0+"(weapon, club, bat, wooden stick, hands, holding:1.4), full body, waist, belly, far away, tiny head, small head, human, 1girl, female, black splatter, ink splash, background objects, "+r.N1
B="masterpiece, best quality, solo, male focus, (close-up portrait, huge head filling the frame, massive bulky body, enormous wide shoulders cut off by frame:1.3), "
r.G['gr']=(B+"(anthro giant toad:1.3), amphibian, non-human, ",NX+", mushroom, frog legs, realistic frog")
r.G['og']=(B+"(ogre:1.3), monster, colored skin, ",NX+", armor mask, skinny")
T=("(huge fat bullfrog head:1.2), green warty skin, bulging golden eyes on top of head, very wide grumpy mouth turned down, big pale throat pouch, no neck, tiny yellow american football helmet with face guard sitting on top of head, huge yellow american football shoulder pads, yellow football jersey, tough mean glare")
O=("(lime green skin:1.3), bald with single dark red topknot, one small horn, pointed ears, huge heavy lower jaw, two fangs, double chin, thick neck, loud laughing open mouth, mean eyes, thick eyebrows, huge american football shoulder pads with leather and iron rim, purple football jersey with white lace collar")
P=[('296m%d'%i,29120+i*7,'gr',T,'bright red') for i in range(8)]+[('377m%d'%i,29320+i*7,'og',O,'emerald green') for i in range(8)]
r.lot(P,'rpA')
