import asyncio,sys,os
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(D,'../../multijoueur'))
from stab_commun import serveur,PREFS
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
async def m():
    h,port=serveur()
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,reduced_motion='reduce')
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto('http://127.0.0.1:%d/index.html'%port);await pg.evaluate(PREFS);await pg.wait_for_timeout(1800)
        await pg.evaluate("()=>{R=graine(4);S=nouvellePartie('Les Novices','humain');courant(S);delete S.intro;S.guide=null;S.decouverte=false;for(let i=0;i<16;i++){if(S.phase==='inter')nouvelleSaison(S);jouerJournee(S);S.evt=null;S.vest=null}ecran='jeu'}")
        await pg.evaluate('()=>{S.gazettes.length=1}');await pg.add_script_tag(path=D+'/maquettes.js')
        await pg.evaluate("()=>{vue='club';sous.club='caisse';G(S,moiT()).sponsor=null;S.teams[0].sponsor=null;rendre();window.MQI=[...document.querySelectorAll('.tuiles svg')].slice(0,4).map(x=>x.outerHTML)}")
        n=await pg.evaluate("MAQ.ecrans.length");T=[]
        for i in range(n):
            t=await pg.evaluate("""i=>{document.querySelectorAll('.mqq').forEach(x=>x.remove());const e=MAQ.ecrans[i];if(e[0]==='effectif'){vue='vestiaire';sous.vestiaire='equipe'}else vue=e[0];message=null;suite=[];decouvertes=[];rendre();scrollTo(0,0);const d=document.createElement('div');d.className='mqq';d.innerHTML='<style>'+MAQ.css+'.confetti,.gz-conf,.conf,canvas,.barre-jouer,.gz-pied{display:none!important}</style>'+e[2]();document.body.appendChild(d);return e[1]}""",i)
            await pg.wait_for_timeout(3800 if i==0 else 700);T.append(t);await pg.screenshot(path='/tmp/mq%d.png'%i)
            print(t,await pg.evaluate("()=>[...document.querySelectorAll('.mqq .mq,.mqq .pap,.mqq .ca,.mqq .tu')].filter(e=>e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3).map(e=>e.className+' '+e.scrollHeight+'/'+e.clientHeight)"))
        await pg.set_viewport_size({'width':1000,'height':650});await pg.evaluate("()=>{const d=document.querySelector('.mqq');d.innerHTML='<style>'+MAQ.css+'</style>'+MAQ.large()}");await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/mqL.png');await b.close()
    import glob
    f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],28)
    def pl(ix,nom):
        c=Image.new('RGB',(820*len(ix)+40,1790),'#d9cfb8');d=ImageDraw.Draw(c)
        for k,i in enumerate(ix):d.text((40+820*k,24),T[i],fill='#1f1a14',font=f);c.paste(Image.open('/tmp/mq%d.png'%i).convert('RGB'),(40+820*k,76))
        c.save(D+'/'+nom,quality=88)
    pl([0,1,2],'maquettes-gazette.jpg');pl([3,4],'maquettes-ligue.jpg');pl([5,6],'maquettes-club.jpg');pl([7,8],'maquettes-effectif.jpg')
    c=Image.new('RGB',(2080,1400),'#d9cfb8');ImageDraw.Draw(c).text((40,20),'4 · La double page (téléphone couché, tablette ou ordinateur)',fill='#1f1a14',font=f);c.paste(Image.open('/tmp/mqL.png').convert('RGB'),(40,70));c.save(D+'/maquettes-gazette-double-page.jpg',quality=88)
asyncio.run(m())
