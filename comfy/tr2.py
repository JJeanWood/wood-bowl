exec(open('comfy/tr1.py').read().split("P42=")[0])
AN="(young, teenager, boy, bishounen, pretty, slender, thin neck, feminine, big eyes, bangs:1.4), 1girl, "
G['hd']=("masterpiece, best quality, solo, 1boy, male focus, bara, (mature adult man, 30 years old:1.2), rugged masculine face, strong square jaw, heavy brow, broad nose, thick neck, massive shoulders, ",CA+AN+SO+M+N0+N1)
G['bb']=("masterpiece, best quality, solo, 1boy, male focus, bara, old man, stout, heavyset, wrinkles, bushy eyebrows, (enormous very long bushy grey beard covering chest:1.45), thick grey moustache, ",CA+SO+M+"(short beard, stubble, trimmed beard, bare neck, visible chin:1.4), young, 1girl, slim, long neck, "+N0+N1)
Q=["dark brown skin, (long black dreadlocks with golden beads falling on shoulders:1.3), two black war paint stripes on each cheek, goatee, intense menacing stare, ","dark brown skin, (long black dreadlocks with golden beads:1.3), black war paint stripes on cheeks, stubble, fierce snarl, clenched teeth, ","dark brown skin, (long thick black dreadlocks with golden beads:1.3), goatee, scar on eyebrow, closed mouth, cold glare, "]
H=U+"(hot pink football helmet with red stripe:1.2), metal face guard, hot pink jersey, hot pink shoulder pads"
B=["sly smirk, ","hearty laugh, gold tooth, ","tough proud look, frown, "]
K=U+"old brown leather football helmet with ear flaps, teal jersey, brown leather shoulder pads"
L=[('42'+v,421300+j*19,'hd',"dramatic shading, detailed armor, "+Q[j%3]+H,['turquoise','bright yellow'][j%2]) for j,v in enumerate('fghijk')]+[('43'+v,431300+j*19,'bb',"dramatic shading, detailed armor, "+B[j%3]+K,['bright orange','emerald green','bright yellow'][j%3]) for j,v in enumerate('fghijk')]
lot(L,'tr2')
