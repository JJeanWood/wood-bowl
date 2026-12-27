# 27/12, 15h21 (Juju) : 109 = retrouver le CRI DE GUERRE de l'image de départ (elle crie un ordre, une combinaison), et ses ÉPAULES. Quatre pistes.
exec(open('comfy/da_base.py').read())
CRI=" She is shouting a war cry to her team mates before the charge: jaw dropped, mouth wide open in a tall oval, upper lip raised which shows a clean straight row of white upper teeth, lower teeth just visible, a red tongue lying at the bottom, dark throat, tense cheeks with deep folds from the nose to the mouth corners, wrinkled nose, furious frown. Natural human mouth, well drawn, no thick lips."
CORPS=" Bust portrait with wide shoulders: both big blue armoured shoulder pads fully visible, tattoos on the neck."
QUI="Change this character into an elf woman warrior: long pointed ears, long loose dark brown black curly hair falling on her shoulders, pale blue grey eyes. Her helmet is steel blue with two black stripes, it fits her head tightly. Her jersey is steel blue with a black V-neck collar. Plain mint green background."
lot([
(1093,109,"XX"),
(1094,104,QUI+CRI+CORPS+GR("dark blue steel")),
(1095,96,QUI+" Three-quarter view, she turns her head and yells an order to her team."+CRI+CORPS+GR("dark blue steel")),
(1096,"wb_da4_109","Redraw only her mouth and cheeks:"+CRI+" Keep her steel face mask in front of the mouth, with thin bars."),
],'dar5')
p='comfy/dar5.json';w=json.load(open(p))
w["201"]["inputs"]["prompt"]="Redraw this exact picture as a hand-inked 1980s anime trading card: same woman, same pose, same shouting mouth with visible teeth, same frown, same curly hair, same shoulders and shoulder pads, same helmet and face mask, same mint green background. Replace the smooth realistic shading and the thin engraving lines on her skin by flat cel colors with two tones only and big solid black ink shadows, bold brush outlines, simplified clean face, simplified hair in big flat black locks with a few highlights. Chipped paint, scratches and black ink stains on the helmet and the pads. Coarse halftone dots in the background. No text, no letters, no numbers."
json.dump(w,open(p,'w'),ensure_ascii=False,indent=1)
