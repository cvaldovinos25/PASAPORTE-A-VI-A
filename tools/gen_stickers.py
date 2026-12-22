"""Genera 8 stickers redondos (4 marcas x 2: juego y compra) con dibujo rico en detalle para que la cámara los reconozca.
Son diseños de PRUEBA: reemplázalos por el arte final (misma regla: mucho detalle y alto contraste, sin fondos lisos)."""
import math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=os.path.join(os.path.dirname(__file__),'..','targets','stickers'); os.makedirs(OUT,exist_ok=True)
PRN=os.path.join(os.path.dirname(__file__),'..','imprimible','stickers'); os.makedirs(PRN,exist_ok=True)
POP='/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
MARCAS={'ogx':('OGX',(123,92,255),(40,22,120)),'cluny':('CLUNY',(245,166,35),(150,70,10)),'mossy':('MOSSY',(34,160,107),(8,70,50)),'cacao':('CACAO BUTTER',(181,96,59),(90,38,20))}
ACTS=['juego','compra']; S=1024
def glyph(d,act,cx,cy,r,col):
    w=max(6,int(r*.16))
    if act=='juego':   # mando
        d.rounded_rectangle((cx-r,cy-r*.55,cx+r,cy+r*.55),radius=r*.4,fill=col)
        d.rectangle((cx-r*.62-w/2,cy-r*.08,cx-r*.38+w/2,cy+r*.08),fill=(0,0,0,0)); 
        d.rectangle((cx-r*.5-w/2,cy-r*.28,cx-r*.5+w/2,cy+r*.28),fill=(0,0,0,0)); d.rectangle((cx-r*.7,cy-w/2,cx-r*.3,cy+w/2),fill=(0,0,0,0))
        for dx,dy in [(.42,-.12),(.62,.12)]: d.ellipse((cx+r*dx-r*.11,cy+r*dy-r*.11,cx+r*dx+r*.11,cy+r*dy+r*.11),fill=(0,0,0,0))
    elif act=='social':  # corazón + marco de foto
        d.rounded_rectangle((cx-r,cy-r*.8,cx+r,cy+r*.8),radius=r*.25,outline=col,width=w)
        d.ellipse((cx-r*.45,cy-r*.5,cx,cy+r*.0),fill=col); d.ellipse((cx,cy-r*.5,cx+r*.45,cy),fill=col)
        d.polygon([(cx-r*.43,cy-r*.12),(cx+r*.43,cy-r*.12),(cx,cy+r*.45)],fill=col)
    else:  # bolsa
        d.rounded_rectangle((cx-r*.8,cy-r*.45,cx+r*.8,cy+r*.8),radius=r*.15,fill=col)
        d.arc((cx-r*.4,cy-r*.9,cx+r*.4,cy+r*.1),180,360,fill=col,width=w)
def make(mid,act,idx):
    name,c1,c2=MARCAS[mid]; rnd=random.Random(1000+idx*77)
    img=Image.new('RGB',(S,S),(255,255,255)); R=S//2-24; cx=cy=S//2
    # fondo degradado radial
    bg=Image.new('RGB',(S,S),c1); px=bg.load()
    for y in range(S):
        for x in range(S):
            t=min(1,math.hypot(x-cx,y-cy)/R); px[x,y]=tuple(int(c1[i]*(1-t*.55)+c2[i]*t*.55) for i in range(3))
    # patrón único: líneas curvas aleatorias + puntos
    pat=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(pat)
    for k in range(70):
        a0=rnd.uniform(0,360); rr=rnd.uniform(.2,.98)*R; sp=rnd.uniform(20,120)
        bb=(cx-rr,cy-rr,cx+rr,cy+rr); d.arc(bb,a0,a0+sp,fill=(255,255,255,rnd.randint(70,200)),width=rnd.randint(3,9))
    for k in range(140):
        a=rnd.uniform(0,6.283); rr=rnd.uniform(.1,.96)*R; x=cx+rr*math.cos(a); y=cy+rr*math.sin(a); s=rnd.uniform(3,11)
        d.ellipse((x-s,y-s,x+s,y+s),fill=(255,255,255,rnd.randint(90,230)) if rnd.random()<.6 else (0,0,0,rnd.randint(60,150)))
    for k in range(18):
        a=rnd.uniform(0,6.283); l=rnd.uniform(.15,.4)*R; r0=rnd.uniform(.35,.85)*R
        d.line((cx+r0*math.cos(a),cy+r0*math.sin(a),cx+(r0+l)*math.cos(a+rnd.uniform(-.3,.3)),cy+(r0+l)*math.sin(a+rnd.uniform(-.3,.3))),fill=(0,0,0,110),width=rnd.randint(4,8))
    for k in range(26):  # polígonos y trazos únicos de gran tamaño
        n=rnd.randint(3,6); a0=rnd.uniform(0,6.283); rr=rnd.uniform(.25,.9)*R; sz=rnd.uniform(.08,.22)*R
        pts=[(cx+rr*math.cos(a0)+sz*math.cos(a0+j*6.283/n+rnd.uniform(-.4,.4)),cy+rr*math.sin(a0)+sz*math.sin(a0+j*6.283/n+rnd.uniform(-.4,.4))) for j in range(n)]
        d.polygon(pts,outline=(255,255,255,rnd.randint(120,230)) if rnd.random()<.5 else (0,0,0,rnd.randint(90,160)),width=rnd.randint(3,7))
    bg.paste(pat,(0,0),pat)
    # disco central blanco + icono + texto
    d2=ImageDraw.Draw(bg,'RGBA'); rc=int(R*(.30+rnd.uniform(0,.06)))
    d2.ellipse((cx-rc,cy-rc,cx+rc,cy+rc),fill=(255,255,255,245)); d2.ellipse((cx-rc+14,cy-rc+14,cx+rc-14,cy+rc-14),outline=c2,width=7)
    g=Image.new('RGBA',(S,S),(0,0,0,0)); gd=ImageDraw.Draw(g); glyph(gd,act,cx,cy-int(rc*.08),rc*.58,c2+(255,))
    # lo "recortado" (alpha 0) se vuelve blanco
    gl=Image.new('RGBA',(S,S),(255,255,255,0)); bg.paste(g,(0,0),g)
    f=ImageFont.truetype(POP,58 if len(name)<7 else 40); tw=d2.textlength(name,font=f)
    d2.rounded_rectangle((cx-tw/2-18,cy+rc*.42,cx+tw/2+18,cy+rc*.42+f.size*1.45),radius=26,fill=(255,255,255,245))
    d2.text((cx-tw/2,cy+rc*.42+6),name,font=f,fill=c2)
    f2=ImageFont.truetype(POP,34); t2={'juego':'JUEGO','social':'POST','compra':'COMPRA'}[act]; tw2=d2.textlength(t2,font=f2); d2.rounded_rectangle((cx-tw2/2-16,cy-rc*.98,cx+tw2/2+16,cy-rc*.98+f2.size*1.5),radius=20,fill=(255,255,255,245)); d2.text((cx-tw2/2,cy-rc*.98+4),t2,font=f2,fill=c2)
    # recorte circular sobre blanco
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).ellipse((cx-R,cy-R,cx+R,cy+R),fill=255); img.paste(bg,(0,0),m)
    ImageDraw.Draw(img).ellipse((cx-R,cy-R,cx+R,cy+R),outline=c2,width=10)
    ra=img.convert('RGBA'); mm=Image.new('L',(S,S),0); ImageDraw.Draw(mm).ellipse((cx-R-5,cy-R-5,cx+R+5,cy+R+5),fill=255); ra.putalpha(mm)
    ra.crop((cx-R-5,cy-R-5,cx+R+5,cy+R+5)).save(os.path.join(PRN,f'{mid}-{act}.png'))  # arte de impresion, fondo transparente
    img=img.resize((512,512),Image.LANCZOS); img.save(os.path.join(OUT,f'{mid}-{act}.png'))
i=0
for mid in MARCAS:
    for act in ACTS: make(mid,act,i); i+=1
print('ok',i)
