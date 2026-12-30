from PIL import Image,ImageDraw,ImageFont
R='/home/claude/wood-bowl/img/embl/'
G=[('Équilibré',['equilibre','lecture','chaos']),('Jeu au sol',['sol','septieme','orchestre','pelote','belier']),('Contre-attaque',['contre','ballet','feinte','commando','ombres']),('Pressing',['pressing','curee','capitaine','banc','pacte']),('Jeu aérien',['aerien','catapulte','cousins','nuee','academie']),('Mur',['mur','verrou','troupeau','vieillegarde','bouclier'])]
N=dict(equilibre='Équilibré',lecture='Lecture du jeu',chaos='Chaos',sol='Jeu au sol',septieme='Septième Homme',orchestre='Orchestre',pelote='Pelote',belier='Bélier',contre='Contre',ballet='Ballet',feinte='Feinte',commando='Commando',ombres='Ombres',pressing='Pressing',curee='Curée',capitaine='Capitaine',banc='Banc qui chante',pacte='Pacte Sale',aerien='Aérien',catapulte='Catapulte',cousins='Cousins Ennemis',nuee='Nuée',academie='Académie',mur='Mur',verrou='Verrou',troupeau='Muraille',vieillegarde='Vieille Garde',bouclier='Bouclier')
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
def rond(p,t):
    i=Image.open(p).convert('RGB').resize((t*2,t*2),Image.LANCZOS);m=Image.new('L',(t*2,t*2));ImageDraw.Draw(m).ellipse((0,0,t*2-1,t*2-1),fill=255);o=Image.new('RGB',(t*2,t*2),(18,38,46));o.paste(i,(0,0),m);return o.resize((t,t),Image.LANCZOS)
P=Image.new('RGB',(1240,70+6*275),(18,38,46));d=ImageDraw.Draw(P);d.text((620,36),'LES 28 EMBLÈMES  (en petit : celui d’aujourd’hui)',font=F(24),fill='#f5c518',anchor='mm')
for r,(g,L) in enumerate(G):
    for c,k in enumerate(L):
        x=25+c*242;y=75+r*275;P.paste(rond('a/%s.webp'%k,215),(x,y));m=Image.new('L',(124,124));ImageDraw.Draw(m).ellipse((2,2,121,121),fill=255);P.paste(rond(R+k+'.webp',62),(x+175,y+165),m.resize((62,62)));d.text((x+107,y+238),N[k],font=F(18),fill='white',anchor='mm')
P.save('les-28-emblemes.png')
