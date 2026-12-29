# 30/12, 0h40 (Juju, captures) : 42 (dreadlocks, rose), 43 (vieux barbu, fond beige), 82 (orque turquoise) : hors recette. De zéro, 5 versions chacun.
exec(open('comfy/menage.py').read().split("if __name__")[0].split("lot(")[0])
G['ho']=("masterpiece, best quality, solo, 1boy, male focus, bara, orc, masculine, thick neck, massive shoulders, ",CA+"human skin, 1girl, female, feminine, child, cute, makeup, messy stains, dirt, "+N0+N1)
R="dramatic shading, detailed armor, dynamic angle, "
P42=["dark brown skin, very long black dreadlocks with golden beads, two black war paint stripes on each cheek, short goatee, intense menacing stare, ","dark brown skin, long black dreadlocks with golden beads flying, black war paint stripes on cheeks, confident fierce grin, ","dark brown skin, long black dreadlocks tied back with golden beads, scar on eyebrow, frowning, cold glare, "]
P43=["old man, very long thick grey beard, grey moustache, bushy eyebrows, wrinkles, sly smirk, broad shoulders, ","old man, huge long grey beard, grey moustache, bushy eyebrows, one gold tooth, hearty laugh, broad shoulders, ","old man, very long grey beard with one braid, grey moustache, bushy eyebrows, tough proud look, "]
P82=["orc, green skin, large lower tusks, pointed ears, big flat nose, pale blue eyes, furious glare, clenched teeth, ","orc, green skin, large lower tusks, long pointed ears, broken nose, scar across face, sinister smirk, ","orc, green skin, large lower tusks, pointed ears, big flat nose, brow ring, roaring, open mouth, "]
H42=C('hot pink with one red stripe')+"hot pink jersey, hot pink shoulder pads"
H43=U+"old brown leather football helmet with ear flaps, teal jersey, brown leather shoulder pads"
H82=C('black with cyan crack pattern')+"black jersey with cyan trim, big black shoulder pads with bronze edge"
L=[]
for j,v in enumerate('abcde'):
    L+=[('42'+v,420030+j*17,'mv' if 0 else 'h',R+P42[j%3]+H42,['turquoise','bright yellow'][j%2]),('43'+v,430030+j*17,'vv',R+P43[j%3]+H43,['bright orange','emerald green'][j%2]),('82'+v,820030+j*17,'ho',R+P82[j%3]+H82,['bright yellow','bright orange'][j%2])]
L.sort(key=lambda x:x[0][:2]);lot(L,'tr1')
