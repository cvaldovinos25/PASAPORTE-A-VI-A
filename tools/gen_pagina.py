"""Genera el fondo de 2 páginas del interior del pasaporte (targets/pagina-pasaporte.jpg), horizontal.
Estilo pasaporte moderno: papel de seguridad con guilloche, tipografía sin serifa (Montserrat), colores sobrios.
Cada marca tiene un campo con un HUECO circular para su sello (lo proyecta la AR) y 3 espacios para stickers.
Si lo cambias, vuelve a compilar el .mind (tools/compilar.html): página primero, luego los 12 stickers.
Posiciones de los sellos: PAGINA.sellos en js/config.js (se imprimen al ejecutar)."""
import math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
W,H=1472,940; K=2; w,h=W*K,H*K; MID=W/2
OUT=os.path.join(os.path.dirname(__file__),'..','targets','pagina-pasaporte.jpg')
FD='/usr/share/fonts/truetype/google-fonts/ofl/'
MS=FD+'montserrat/Montserrat[wght].ttf'; MSI=FD+'montserrat/Montserrat-Italic[wght].ttf'
CARDO=(MS,400); CARDOB=(MS,700); CARDOI=(MSI,500)  # (nombres heredados) tipografía sin serifa: Montserrat
NAVY=(24,40,82); BRONZE=(140,104,44); INK=(24,40,82); MUT=(96,104,130); GBLUE=(104,124,170); GGOLD=(196,168,104)
MARCAS=[('OGX','Tu look de Quinta',(112,98,168)),('CLUNY','Verano en Viña',(190,140,66)),('MOSSY','Style Battle',(82,130,106)),('CACAO BUTTER','Beso de verano',(148,96,70))]
def font(p,s):
    f=ImageFont.truetype(p[0],int(s*K)); f.set_variation_by_axes([p[1]]); return f
def layer(): return Image.new('RGBA',(w,h),(0,0,0,0))
def stext(d,x,y,t,f,fill,track=0,anchor='l'):
    tw=sum(d.textlength(c,font=f)+track*K for c in t)-track*K
    if anchor=='c': x=x*K-tw/2
    elif anchor=='r': x=x*K-tw
    else: x=x*K
    for c in t: d.text((x,y*K),c,font=f,fill=fill); x+=d.textlength(c,font=f)+track*K
    return tw/K
# ---------- papel
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
vig=np.clip(np.minimum(np.minimum(xx,w-xx)/(.10*w),np.minimum(yy,h-yy)/(.14*h)),0,1)
c0=np.array([250,249,244],np.float32); c1=np.array([236,235,228],np.float32)
base=c0[None,None,:]*vig[:,:,None]+c1[None,None,:]*(1-vig[:,:,None])
img=Image.fromarray(base.astype(np.uint8)).convert('RGBA')
def comp(L,clip=None):
    global img
    if clip is not None:
        m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rectangle([v*K for v in clip],fill=255); L.putalpha(ImageChops.multiply(L.split()[3],m))
    img=Image.alpha_composite(img,L)
def guilloche(box,phase,col,alpha,n=76,amp=26,lw=1.3,k1=.012,k2=.03):
    x0,y0,x1,y1=[v*K for v in box]; L=layer(); d=ImageDraw.Draw(L); xs=np.arange(x0,x1,3.0)
    for i in range(n):
        tt=i/n; y=y0+(y1-y0)*tt; a=amp*K*(.6+.4*math.sin(tt*7+phase))
        ys=y+a*np.sin(xs/K*k1*6.283+phase+tt*9)+a*.55*np.sin(xs/K*k2*6.283-phase*1.7+tt*21)
        d.line(list(zip(xs,ys)),fill=col+(alpha,),width=max(1,int(lw*K)))
    return L
def rosette(cx,cy,R,col,alpha,R1=.62,r=.17,dd=.52,lw=1.2,turns=24):
    L=layer(); d=ImageDraw.Draw(L); cx*=K; cy*=K; R*=K; tt=np.linspace(0,2*math.pi*turns,9000); a=R*R1; b=R*r; p=R*dd
    x=cx+(a-b)*np.cos(tt)+p*np.cos((a-b)/b*tt); y=cy+(a-b)*np.sin(tt)-p*np.sin((a-b)/b*tt); s=R/np.max(np.hypot(x-cx,y-cy)); x=cx+(x-cx)*s; y=cy+(y-cy)*s
    d.line(list(zip(x,y)),fill=col+(alpha,),width=max(1,int(lw*K))); return L
LP=(0,0,MID,H); RP=(MID,0,W,H)
comp(guilloche((0,0,MID,H),.4,GBLUE,125,amp=30),LP); comp(guilloche((0,0,MID,H),2.1,GGOLD,115,n=50,amp=22,k1=.017,k2=.041),LP)
comp(guilloche((MID,0,W,H),4.0,GBLUE,125,amp=26,k1=.014,k2=.033),RP); comp(guilloche((MID,0,W,H),5.6,GGOLD,115,n=50,amp=34,k1=.009,k2=.047),RP)
comp(rosette(560,70,340,GBLUE,110,R1=.66,r=.19,dd=.5,turns=19),LP); comp(rosette(MID+190,880,340,GGOLD,110,R1=.56,r=.12,dd=.64,turns=29),RP)
def rings(cx,cy,R,col,alpha,n=26):
    L=layer(); d=ImageDraw.Draw(L)
    for i in range(1,n+1):
        r=R*i/n*K; d.ellipse((cx*K-r,cy*K-r,cx*K+r,cy*K+r),outline=col+(alpha,),width=K)
    return L
comp(rings(MID-40,H+40,520,GBLUE,110),LP); comp(rings(MID+40,-40,520,GGOLD,130),RP)
# ---------- campos
def shadow(box,off=10,blur=30,a=38):
    L=layer(); d=ImageDraw.Draw(L); x0,y0,x1,y1=box; d.rounded_rectangle((x0*K,(y0+off)*K,x1*K,(y1+off)*K),radius=22*K,fill=NAVY+(a,)); return L.filter(ImageFilter.GaussianBlur(blur*K/2))
def hole(cx,cy,R,col):
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).ellipse(((cx-R)*K,(cy-R)*K,(cx+R)*K,(cy+R)*K),fill=255)
    base=layer(); base.paste(Image.new('RGBA',(w,h),(246,243,233,255)),(0,0),m)
    inv=ImageChops.invert(m); sh=ImageChops.offset(inv,0,5*K).filter(ImageFilter.GaussianBlur(8*K)); sh=ImageChops.multiply(sh,m).point(lambda v:int(v*.45))
    s=Image.new('RGBA',(w,h),NAVY+(255,)); s.putalpha(sh); base=Image.alpha_composite(base,s); d=ImageDraw.Draw(base)
    n=60 if R>80 else 36; rr=(R-8)*K
    for i in range(n):
        a0=360/n*i; d.arc((cx*K-rr,cy*K-rr,cx*K+rr,cy*K+rr),a0,a0+360/n*.45,fill=col+(255,),width=int(2*K))
    d.ellipse(((cx-R)*K,(cy-R)*K,(cx+R)*K,(cy+R)*K),outline=col+(255,),width=int(2*K)); return base
ROM=['I','II','III']; ACT=['Juego','Post','Compra']; SEL=[]
for pi,x0 in enumerate([0,MID]):
    for ci in range(2):
        mi=pi*2+ci; nombre,tag,col=MARCAS[mi]
        cx0=x0+36; cx1=x0+MID-36; cy0=150+ci*350; cy1=cy0+320
        img=Image.alpha_composite(img,shadow((cx0,cy0,cx1,cy1)))
        L=layer(); d=ImageDraw.Draw(L)
        d.rounded_rectangle((cx0*K,cy0*K,cx1*K,cy1*K),radius=22*K,fill=(255,255,255,175),outline=NAVY+(210,),width=int(1.2*K))
        # cabecera: nombre en versalitas, lema en cursiva, filete
        stext(d,cx0+46,cy0+15,nombre,font(CARDOB,21),INK+(255,),track=2.5)
        stext(d,cx1-28,cy0+22,tag,font(CARDOI,14),BRONZE+(255,),anchor='r')
        d.line(((cx0+28)*K,(cy0+60)*K,(cx1-28)*K,(cy0+60)*K),fill=NAVY+(70,),width=int(1*K))
        d.ellipse(((cx0+28)*K,(cy0+23)*K,(cx0+40)*K,(cy0+35)*K),fill=col+(255,))
        img=Image.alpha_composite(img,L)
        # guilloche fino dentro del campo (distinto en cada marca): más puntos de reconocimiento para la cámara
        cm=Image.new('L',(w,h),0); ImageDraw.Draw(cm).rounded_rectangle((cx0*K+4,cy0*K+4,cx1*K-4,cy1*K-4),radius=20*K,fill=255)
        for G in (guilloche((cx0,cy0,cx1,cy1),mi*1.9+.3,GBLUE,80,n=30,amp=12,k1=.021,k2=.052,lw=1.2),guilloche((cx0,cy0,cx1,cy1),mi*2.3+1.1,GGOLD,75,n=22,amp=16,k1=.015,k2=.037,lw=1.2)):
            G.putalpha(ImageChops.multiply(G.split()[3],cm)); img=Image.alpha_composite(img,G)
        cyc=cy0+63+(320-63)/2; scx=cx0+26+103
        img=Image.alpha_composite(img,hole(scx,cyc,103,col))
        L=layer(); d=ImageDraw.Draw(L); stext(d,scx,cyc+74,'SELLO',font(CARDOB,9.5),col+(170,),track=3,anchor='c')
        for si in range(3):
            sx=cx0+26+206+24+59+si*(118+19)
            img=Image.alpha_composite(img,L); L=layer(); d=ImageDraw.Draw(L)
            img=Image.alpha_composite(img,hole(sx,cyc-14,59,(130,138,165)))
            L2=layer(); d2=ImageDraw.Draw(L2); stext(d2,sx,cyc+58,f'{ROM[si]}.  {ACT[si]}',font(CARDOI,13.5),INK+(255,),anchor='c')
            img=Image.alpha_composite(img,L2)
        SEL.append((scx/W,cyc/H))
print('centros de sello:',[(round(a,3),round(b,3)) for a,b in SEL])
# ---------- encabezados
tx=layer(); d=ImageDraw.Draw(tx)
stext(d,36,30,'Pasaporte',font((MS,500),46),INK+(255,),track=1); stext(d,38,98,'A VIÑA 2027',font(CARDOB,13),BRONZE+(255,),track=5)
stext(d,MID+36,30,'Sellos de viaje',font((MS,500),46),INK+(255,),track=1); stext(d,MID+38,98,'TRES ACTIVIDADES, UN SELLO',font(CARDOB,13),BRONZE+(255,),track=5)
for x in (MID-62,W-62):
    d.ellipse(((x-34)*K,34*K,(x+34)*K,102*K),outline=NAVY+(255,),width=int(1.4*K))
    stext(d,x,47,'27',font(CARDOB,26),NAVY+(255,),anchor='c'); stext(d,x,81,'VIÑA',font(CARDOB,8),BRONZE+(255,),track=2,anchor='c')
stext(d,36,H-70,'2 o 3 sellos: 50% de descuento en esas marcas   ·   4 sellos: concursas por 4 entradas al Festival de Viña',font(CARDOI,12),MUT+(255,))
mt='SALCOBRAND · PASAPORTE A VIÑA 2027 · OGX · CLUNY · MOSSY · CACAO BUTTER · FESTIVAL DE VIÑA 2027 · '
fm=font(CARDOB,6.8)
for (x0,x1) in [(36,MID-36),(MID+36,W-36)]:
    s=mt*6
    while sum(d.textlength(c,font=fm)+1.2*K for c in s)>(x1-x0)*K: s=s[:-1]
    stext(d,x0,H-38,s,fm,NAVY+(190,),track=1.2); stext(d,x0,16,s,fm,NAVY+(190,),track=1.2)
stext(d,36,H-96,'02',font(CARDOB,12),NAVY+(255,)); stext(d,W-36,H-96,'03',font(CARDOB,12),NAVY+(255,),anchor='r')
img=Image.alpha_composite(img,tx)
g=layer(); d=ImageDraw.Draw(g)
for i in range(46):
    a=int(60*(1-i/46)**2); d.line(((MID-i)*K,0,(MID-i)*K,h),fill=(24,40,82,a),width=K); d.line(((MID+i)*K,0,(MID+i)*K,h),fill=(24,40,82,a),width=K)
d.line((MID*K,0,MID*K,h),fill=(24,40,82,100),width=2*K); img=Image.alpha_composite(img,g)
n=np.random.default_rng(1).normal(0,3,(h,w)).astype(np.float32)
a=np.array(img.convert('RGB')).astype(np.float32)+n[:,:,None]
out=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS); out.save(OUT,quality=93); print('ok')
