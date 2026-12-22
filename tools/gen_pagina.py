"""Genera el IMPRIMIBLE del pasaporte en A4 horizontal (297 x 210 mm, se dobla por la mitad = A5 cerrado), ambas caras:
  imprimible/pasaporte-cara1-exterior.png  contraportada (izquierda) | portada (derecha)
  imprimible/pasaporte-cara2-interior.png  interior: pagina 2 | pagina 3 (4 marcas: 1 sello + 2 stickers cada una)
  imprimible/pasaporte-A4.pdf              las dos caras en 2 paginas (imprimir a doble cara)
  targets/pagina-pasaporte.jpg             la cara interior reducida: es la imagen que la camara reconoce (MindAR)
Maestros a 300 dpi (3508 x 2480 px). Si cambias el interior hay que volver a compilar el .mind (tools/compilar.html):
pagina primero, luego los 8 stickers. Las posiciones de los sellos se imprimen al ejecutar: pegalas en PAGINA.sellos (js/config.js)."""
import math, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
W=1472; PXW,PXH=3508,2480; K=PXW/W; H=PXH/K; w,h=PXW,PXH; MID=W/2
URL='https://cvaldovinos25.github.io/PASAPORTE-A-VI-A/'
FD='/usr/share/fonts/truetype/google-fonts/ofl/'
MS=FD+'montserrat/Montserrat[wght].ttf'; MSI=FD+'montserrat/Montserrat-Italic[wght].ttf'
REG=(MS,400); BOLD=(MS,700); ITA=(MSI,500)
NAVY=(24,40,82); BRONZE=(140,104,44); INK=(24,40,82); MUT=(96,104,130); GBLUE=(104,124,170); GGOLD=(196,168,104); GOLD=(214,178,96)
MARCAS=[('OGX','Tu look de Quinta',(112,98,168)),('CLUNY','Verano en Viña',(190,140,66)),('MOSSY','Style Battle',(82,130,106)),('CACAO BUTTER','Beso de verano',(148,96,70))]
ACT=['Juego','Compra']; ROM=['I','II']
def font(p,s):
    f=ImageFont.truetype(p[0],max(1,int(s*K))); f.set_variation_by_axes([p[1]]); return f
def layer(): return Image.new('RGBA',(w,h),(0,0,0,0))
def stext(d,x,y,t,f,fill,track=0,anchor='l'):
    tw=sum(d.textlength(c,font=f)+track*K for c in t)-track*K
    x=x*K-tw/2 if anchor=='c' else (x*K-tw if anchor=='r' else x*K)
    for c in t: d.text((x,y*K),c,font=f,fill=fill); x+=d.textlength(c,font=f)+track*K
    return tw/K
class Hoja:
    def __init__(s,c0,c1):
        yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
        vig=np.clip(np.minimum(np.minimum(xx,w-xx)/(.10*w),np.minimum(yy,h-yy)/(.14*h)),0,1)
        b=np.array(c0,np.float32)[None,None,:]*vig[:,:,None]+np.array(c1,np.float32)[None,None,:]*(1-vig[:,:,None])
        s.img=Image.fromarray(b.astype(np.uint8)).convert('RGBA')
    def comp(s,L,clip=None):
        if clip is not None:
            m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rectangle([v*K for v in clip],fill=255); L.putalpha(ImageChops.multiply(L.split()[3],m))
        s.img=Image.alpha_composite(s.img,L)
def guilloche(box,phase,col,alpha,n=76,amp=26,lw=1.3,k1=.012,k2=.03):
    x0,y0,x1,y1=[v*K for v in box]; L=layer(); d=ImageDraw.Draw(L); xs=np.arange(x0,x1,3.0)
    for i in range(n):
        tt=i/n; y=y0+(y1-y0)*tt; a=amp*K*(.6+.4*math.sin(tt*7+phase))
        ys=y+a*np.sin(xs/K*k1*6.283+phase+tt*9)+a*.55*np.sin(xs/K*k2*6.283-phase*1.7+tt*21)
        d.line(list(zip(xs,ys)),fill=col+(alpha,),width=max(1,int(lw*K)))
    return L
def rosette(cx,cy,R,col,alpha,R1=.62,r=.17,dd=.52,lw=1.2,turns=24):
    L=layer(); d=ImageDraw.Draw(L); cx*=K; cy*=K; R*=K; tt=np.linspace(0,2*math.pi*turns,9000); a=R*R1; b=R*r; p=R*dd
    x=cx+(a-b)*np.cos(tt)+p*np.cos((a-b)/b*tt); y=cy+(a-b)*np.sin(tt)-p*np.sin((a-b)/b*tt); sc=R/np.max(np.hypot(x-cx,y-cy)); x=cx+(x-cx)*sc; y=cy+(y-cy)*sc
    d.line(list(zip(x,y)),fill=col+(alpha,),width=max(1,int(lw*K))); return L
def rings(cx,cy,R,col,alpha,n=26):
    L=layer(); d=ImageDraw.Draw(L)
    for i in range(1,n+1):
        r=R*i/n*K; d.ellipse((cx*K-r,cy*K-r,cx*K+r,cy*K+r),outline=col+(alpha,),width=max(1,round(K)))
    return L
def grano(img,seed,s=3):
    n=np.random.default_rng(seed).normal(0,s,(h,w)).astype(np.float32)
    return Image.fromarray(np.clip(np.array(img.convert('RGB')).astype(np.float32)+n[:,:,None],0,255).astype(np.uint8))
def pliegue(img,oscuro=False):
    g=layer(); d=ImageDraw.Draw(g); col=(255,255,255) if oscuro else (24,40,82)
    for i in range(46):
        a=int(60*(1-i/46)**2); d.line(((MID-i)*K,0,(MID-i)*K,h),fill=col+(a,),width=max(1,round(K))); d.line(((MID+i)*K,0,(MID+i)*K,h),fill=col+(a,),width=max(1,round(K)))
    # marcas de doblez fuera de la zona util (arriba y abajo): 5 mm
    for y0,y1 in ((0,18),(H-18,H)): d.line((MID*K,y0*K,MID*K,y1*K),fill=col+(150,),width=max(1,round(K*1.2)))
    return Image.alpha_composite(img,g)

# ======================================================== CARA 2: INTERIOR
def plano(capas):
    o=capas[0][1]
    for _,l in capas[1:]: o=Image.alpha_composite(o,l)
    return o
def interior():
    hj=Hoja((250,249,244),(236,235,228)); LP=(0,0,MID,H); RP=(MID,0,W,H)
    hj.comp(guilloche((0,0,MID,H),.4,GBLUE,125,amp=30),LP); hj.comp(guilloche((0,0,MID,H),2.1,GGOLD,115,n=50,amp=22,k1=.017,k2=.041),LP)
    hj.comp(guilloche((MID,0,W,H),4.0,GBLUE,125,amp=26,k1=.014,k2=.033),RP); hj.comp(guilloche((MID,0,W,H),5.6,GGOLD,115,n=50,amp=34,k1=.009,k2=.047),RP)
    hj.comp(rosette(560,70,340,GBLUE,110,R1=.66,r=.19,dd=.5,turns=19),LP); hj.comp(rosette(MID+190,H-60,340,GGOLD,110,R1=.56,r=.12,dd=.64,turns=29),RP)
    hj.comp(rings(MID-40,H+40,520,GBLUE,110),LP); hj.comp(rings(MID+40,-40,520,GGOLD,130),RP)
    capas=[('Fondo papel y guilloche',hj.img)]; hj.img=layer()
    def shadow(box,off=10,blur=30,a=38):
        L=layer(); d=ImageDraw.Draw(L); x0,y0,x1,y1=box; d.rounded_rectangle((x0*K,(y0+off)*K,x1*K,(y1+off)*K),radius=22*K,fill=NAVY+(a,)); return L.filter(ImageFilter.GaussianBlur(blur*K/2))
    def hole(cx,cy,R,col,dash=60):
        m=Image.new('L',(w,h),0); ImageDraw.Draw(m).ellipse(((cx-R)*K,(cy-R)*K,(cx+R)*K,(cy+R)*K),fill=255)
        base=layer(); base.paste(Image.new('RGBA',(w,h),(246,243,233,255)),(0,0),m)
        inv=ImageChops.invert(m); sh=ImageChops.offset(inv,0,int(5*K)).filter(ImageFilter.GaussianBlur(8*K)); sh=ImageChops.multiply(sh,m).point(lambda v:int(v*.45))
        s=Image.new('RGBA',(w,h),NAVY+(255,)); s.putalpha(sh); base=Image.alpha_composite(base,s); d=ImageDraw.Draw(base)
        rr=(R-8)*K
        for i in range(dash):
            a0=360/dash*i; d.arc((cx*K-rr,cy*K-rr,cx*K+rr,cy*K+rr),a0,a0+360/dash*.45,fill=col+(255,),width=int(2*K))
        d.ellipse(((cx-R)*K,(cy-R)*K,(cx+R)*K,(cy+R)*K),outline=col+(255,),width=int(2*K)); return base
    SEL=[]; FH=375
    for pi,x0 in enumerate([0,MID]):
        for ci in range(2):
            mi=pi*2+ci; nombre,tag,col=MARCAS[mi]
            cx0=x0+36; cx1=x0+MID-36; cy0=135+ci*403; cy1=cy0+FH
            hj.img=Image.alpha_composite(hj.img,shadow((cx0,cy0,cx1,cy1)))
            L=layer(); d=ImageDraw.Draw(L)
            d.rounded_rectangle((cx0*K,cy0*K,cx1*K,cy1*K),radius=22*K,fill=(255,255,255,175),outline=NAVY+(210,),width=int(1.2*K))
            stext(d,cx0+46,cy0+15,nombre,font(BOLD,21),INK+(255,),track=2.5)
            stext(d,cx1-28,cy0+22,tag,font(ITA,14),BRONZE+(255,),anchor='r')
            d.line(((cx0+28)*K,(cy0+60)*K,(cx1-28)*K,(cy0+60)*K),fill=NAVY+(70,),width=int(1*K))
            d.ellipse(((cx0+28)*K,(cy0+23)*K,(cx0+40)*K,(cy0+35)*K),fill=col+(255,))
            hj.img=Image.alpha_composite(hj.img,L)
            cm=Image.new('L',(w,h),0); ImageDraw.Draw(cm).rounded_rectangle((cx0*K+4,cy0*K+4,cx1*K-4,cy1*K-4),radius=20*K,fill=255)
            for G in (guilloche((cx0,cy0,cx1,cy1),mi*1.9+.3,GBLUE,80,n=30,amp=12,k1=.021,k2=.052,lw=1.2),guilloche((cx0,cy0,cx1,cy1),mi*2.3+1.1,GGOLD,75,n=22,amp=16,k1=.015,k2=.037,lw=1.2)):
                G.putalpha(ImageChops.multiply(G.split()[3],cm)); hj.img=Image.alpha_composite(hj.img,G)
            cyc=cy0+60+(FH-60)/2; RS=125; scx=cx0+26+RS
            hj.img=Image.alpha_composite(hj.img,hole(scx,cyc,RS,col,dash=72))
            L=layer(); d=ImageDraw.Draw(L); stext(d,scx,cyc+RS-62,'SELLO',font(BOLD,10),col+(185,),track=3.2,anchor='c')
            stext(d,scx,cyc+RS-46,'se proyecta en la app',font(ITA,8.5),MUT+(220,),anchor='c'); hj.img=Image.alpha_composite(hj.img,L)
            RT=70; gap=(cx1-26-(cx0+26+2*RS)-2*2*RT)/3
            for si in range(2):
                sx=cx0+26+2*RS+gap*(si+1)+RT*(2*si+1)
                hj.img=Image.alpha_composite(hj.img,hole(sx,cyc-14,RT,(130,138,165),dash=44))
                L2=layer(); d2=ImageDraw.Draw(L2)
                stext(d2,sx,cyc+RT-2,f'{ROM[si]}.  {ACT[si]}',font(ITA,14),INK+(255,),anchor='c'); hj.img=Image.alpha_composite(hj.img,L2)
            SEL.append((scx/W,cyc/H))
    print('centros de sello (x,y) para PAGINA.sellos:',[(round(a,3),round(b,3)) for a,b in SEL])
    capas.append(('Campos de marca, sellos y huecos de stickers',hj.img)); hj.img=layer()
    tx=layer(); d=ImageDraw.Draw(tx)
    stext(d,36,30,'Pasaporte',font((MS,500),46),INK+(255,),track=1); stext(d,38,98,'A VIÑA 2027',font(BOLD,13),BRONZE+(255,),track=5)
    stext(d,MID+36,30,'Sellos de viaje',font((MS,500),46),INK+(255,),track=1); stext(d,MID+38,98,'UN SELLO Y DOS STICKERS POR MARCA',font(BOLD,13),BRONZE+(255,),track=5)
    for x in (MID-62,W-62):
        d.ellipse(((x-34)*K,34*K,(x+34)*K,102*K),outline=NAVY+(255,),width=int(1.4*K))
        stext(d,x,47,'27',font(BOLD,26),NAVY+(255,),anchor='c'); stext(d,x,81,'VIÑA',font(BOLD,8),BRONZE+(255,),track=2,anchor='c')
    stext(d,64,H-100,'Juega en la app y gana el sello de cada marca.',font(ITA,12),MUT+(255,))
    stext(d,MID+36,H-100,'4 sellos: entre los principales concursantes por 2 entradas al Festival de Viña 2027.',font(ITA,12),MUT+(255,))
    stext(d,36,H-100,'02',font(BOLD,12),NAVY+(255,)); stext(d,W-36,H-100,'03',font(BOLD,12),NAVY+(255,),anchor='r')
    mt='SALCOBRAND · PASAPORTE A VIÑA 2027 · OGX · CLUNY · MOSSY · CACAO BUTTER · FESTIVAL DE VIÑA 2027 · '; fm=font(BOLD,6.8)
    for (a,b) in [(36,MID-36),(MID+36,W-36)]:
        s=mt*6
        while sum(d.textlength(c,font=fm)+1.2*K for c in s)>(b-a)*K: s=s[:-1]
        stext(d,a,H-56,s,fm,NAVY+(190,),track=1.2); stext(d,a,24,s,fm,NAVY+(190,),track=1.2)
    hj.img=Image.alpha_composite(hj.img,tx); capas.append(('Textos y encabezados',hj.img)); hj.img=pliegue(layer()); capas.append(('Pliegue central',hj.img))
    return grano(plano(capas),1),capas

# ======================================================== CARA 1: EXTERIOR
def logo(path,alto=None,ancho=None):
    im=Image.open(os.path.join(ROOT,path)).convert('RGBA')
    if alto: im=im.resize((int(im.width*alto*K/im.height),int(alto*K)),Image.LANCZOS)
    else: im=im.resize((int(ancho*K),int(im.height*ancho*K/im.width)),Image.LANCZOS)
    return im
def pegar(hj,im,cx,cy):
    L=layer(); L.paste(im,(int(cx*K-im.width/2),int(cy*K-im.height/2)),im); hj.img=Image.alpha_composite(hj.img,L)
GF='/usr/share/fonts/truetype/google-fonts/'
def gfont(path,size,var=None):
    f=ImageFont.truetype(path,max(1,int(size*K)))
    if var is not None:
        try: f.set_variation_by_axes([var])
        except Exception: pass
    return f
ANTON=GF+'ofl/anton/Anton-Regular.ttf'; LORAI=GF+'Lora-Italic-Variable.ttf'; LORA=GF+'Lora-Variable.ttf'
def oro(w_,h_):
    """degradado de lamina dorada (vertical, con franja de brillo)"""
    stops=[(0,(255,240,180)),(.28,(226,180,92)),(.5,(158,112,44)),(.62,(244,208,128)),(.82,(200,150,64)),(1,(255,232,160))]
    t=np.linspace(0,1,h_)[:,None]; out=np.zeros((h_,1,3),np.float32)
    for (a0,c0),(a1,c1) in zip(stops,stops[1:]):
        m=(t>=a0)&(t<=a1); u=((t-a0)/(a1-a0)); 
        for k in range(3): out[:,:,k]+=(m*(c0[k]*(1-u)+c1[k]*u))[:, :]
    return np.repeat(out,w_,axis=1)
def texto_oro(hj,cx,y,t,f,track=0,sombra=True):
    """texto con acabado de lamina dorada: degradado, bisel y sombra"""
    tmp=ImageDraw.Draw(Image.new('L',(8,8))); tw=sum(tmp.textlength(c,font=f)+track*K for c in t)-track*K
    asc,desc=f.getmetrics(); bw=int(tw+40*K); bh=int(asc+desc+40*K)
    m=Image.new('L',(bw,bh),0); d=ImageDraw.Draw(m); x=20*K
    for c in t: d.text((x,20*K),c,font=f,fill=255); x+=d.textlength(c,font=f)+track*K
    g=Image.fromarray(oro(bw,bh).clip(0,255).astype(np.uint8)).convert('RGBA')
    # bisel: luz arriba-izquierda, sombra abajo-derecha
    hi=ImageChops.subtract(m,ImageChops.offset(m,int(2*K),int(2*K))); lo=ImageChops.subtract(ImageChops.offset(m,int(2*K),int(2*K)),m)
    g.alpha_composite(Image.merge('RGBA',(Image.new('L',(bw,bh),255),)*3+(hi.point(lambda v:int(v*.9)),)))
    g.alpha_composite(Image.merge('RGBA',(Image.new('L',(bw,bh),60),Image.new('L',(bw,bh),36),Image.new('L',(bw,bh),8),lo.point(lambda v:int(v*.7)))))
    g.putalpha(m); L=layer(); ox=int(cx*K-tw/2-20*K); oy=int(y*K-20*K)
    if sombra:
        sh=Image.new('RGBA',(bw,bh),(0,0,0,0)); sh.putalpha(m.filter(ImageFilter.GaussianBlur(6*K)).point(lambda v:int(v*.65))); L.alpha_composite(sh,(ox+int(3*K),oy+int(7*K)))
    L.alpha_composite(g,(ox,oy)); hj.img=Image.alpha_composite(hj.img,L)
    return tw/K
def piel(base,seed=3):
    """cuero azul mate: luz suave + grano de piel (relieve) + variaciones de desgaste"""
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    rng=np.random.default_rng(seed)
    def blur(a,sg): return np.array(Image.fromarray(((a-a.min())/(a.max()-a.min())*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(sg)),np.float32)/255.
    n=rng.normal(0,1,(h,w)).astype(np.float32)
    g=blur(n,2.6); fino=blur(n,1.1); bump=(g-blur(g*255,7))*1.0
    g2=blur(rng.normal(0,1,(h//4,w//4)).astype(np.float32),6); g2=np.array(Image.fromarray((g2*255).astype(np.uint8)).resize((w,h),Image.BICUBIC),np.float32)/255.
    luz=np.clip(1-np.hypot((xx-w*.72)/(w*.55),(yy-h*.32)/(h*.6)),0,1)**1.2
    c=np.array(base,np.float32)[None,None,:]
    out=c*(.78+.34*luz[:,:,None])
    out*= (1+ (g-.5)*1.1+(fino-.5)*.4)[:,:,None]
    out*= (.94+.12*g2)[:,:,None]
    vig=np.clip(np.minimum(np.minimum(xx,w-xx)/(.08*w),np.minimum(yy,h-yy)/(.10*h)),0,1)[:,:,None]; out*=(.70+.30*vig)
    return Image.fromarray(out.clip(0,255).astype(np.uint8)).convert('RGBA')
def estampar(hj,mask,color=(232,237,248),alpha=238):
    """tinta en bajorrelieve: borde oscuro arriba-izquierda, brillo abajo-derecha, tinta ligeramente irregular"""
    dx=int(round(1.4*K)); dark=ImageChops.subtract(ImageChops.offset(mask,-dx,-dx),mask).filter(ImageFilter.GaussianBlur(.8*K)).point(lambda v:min(255,int(v*1.6)))
    lite=ImageChops.subtract(ImageChops.offset(mask,dx,dx),mask).filter(ImageFilter.GaussianBlur(.8*K)).point(lambda v:int(v*.5))
    L=layer(); L.alpha_composite(Image.merge('RGBA',(Image.new('L',(w,h),4),Image.new('L',(w,h),14),Image.new('L',(w,h),48),dark)))
    L.alpha_composite(Image.merge('RGBA',(Image.new('L',(w,h),170),Image.new('L',(w,h),190),Image.new('L',(w,h),235),lite)))
    rng=np.random.default_rng(11); desg=Image.fromarray((rng.random((h,w))*70+185).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2*K))
    ink=Image.merge('RGBA',tuple(Image.new('L',(w,h),c) for c in color)+(ImageChops.multiply(mask,desg).point(lambda v:int(v*alpha/255)),))
    L.alpha_composite(ink); hj.img=Image.alpha_composite(hj.img,L)
def mtext(items):
    """items: (texto,x,y,fuente,track,anchor) -> mascara L"""
    m=Image.new('L',(w,h),0); d=ImageDraw.Draw(m)
    for t,x,y,f,tr,an in items: stext(d,x,y,t,f,255,track=tr,anchor=an)
    return m
def sb_mono(alto):
    im=Image.open(os.path.join(ROOT,'img','logo-salcobrand.png')).convert('RGBA'); W0,H0=im.size
    a=np.array(im).astype(np.float32); r,g,b,al=[a[:,:,i] for i in range(4)]
    cx0,cy0=W0*.47,H0*.52; rr=min(W0,H0)*.40; yy,xx=np.mgrid[0:H0,0:W0]; inside=np.hypot(xx-cx0,yy-cy0)<rr*.93
    blanco=(r>185)&(g>185)&(b>185)&(al>128)&inside
    m=Image.fromarray((blanco*255).astype(np.uint8)); bb=m.getbbox(); m=m.crop(bb)
    return m.resize((int(m.width*alto*K/m.height),int(alto*K)),Image.LANCZOS)
def exterior():
    import qrcode
    NAV=(36,70,136)
    hj=Hoja(NAV,NAV); hj.img=piel(NAV); capas=[('Cuero azul',hj.img)]; hj.img=layer()
    cx=MID+368
    # ---- PORTADA estilo pasaporte (cuero azul con letras en bajorrelieve)
    F=lambda wg,sz:font((MS,wg),sz)
    L=layer(); d=ImageDraw.Draw(L)
    m=mtext([('PASAPORTE A',cx,98,F(800,66),3,'c'),
             ('TEMPORADA 2027',cx,H-182,F(600,12),6,'c')])
    md=ImageDraw.Draw(m)
    for y0 in (62,H-148): md.line(((cx-300)*K,y0*K,(cx+300)*K,y0*K),fill=255,width=max(2,round(1.6*K)))
    # emblema circular
    ecy=H*.575; 
    for r_,wd in ((170,2.2),(160,1)): md.ellipse(((cx-r_)*K,(ecy-r_)*K,(cx+r_)*K,(ecy+r_)*K),outline=255,width=max(1,round(wd*K)))
    lg=sb_mono(150); m.paste(255,(int(cx*K-lg.width/2),int(ecy*K-lg.height/2)),lg)
    # caja con estrellas
    bx0,bx1,by0,by1=cx-215,cx+215,H-262,H-196
    md.rectangle((bx0*K,by0*K,bx1*K,by1*K),outline=255,width=max(1,round(1.6*K))); md.rectangle(((bx0+5)*K,(by0+5)*K,(bx1-5)*K,(by1-5)*K),outline=255,width=max(1,round(1*K)))
    for sx in (bx0+34,bx1-34): md.regular_polygon((sx*K,(by0+by1)/2*K,9*K),5,fill=255)
    md=None
    t2=mtext([('Festival de Viña',cx,by0+10,F(700,22),.5,'c'),('del Mar 2027',cx,by0+35,F(700,22),.5,'c')])
    m=ImageChops.lighter(m,t2)
    estampar(hj,m)
    # sello pequeno OGX CLUNY MOSSY CACAO
    ch=mtext([('OGX  ·  CLUNY  ·  MOSSY  ·  COCOA BUTTER',cx,H-122,F(600,12),3.2,'c')]); estampar(hj,ch,alpha=215)
    capas.append(('Textos y emblema en bajorrelieve',hj.img)); hj.img=layer()
    lv=logo('img/logo-vina27.png',ancho=470); pegar(hj,lv,cx,262)
    sh=Image.new('RGBA',(w,h),(0,0,0,0)); sh.putalpha(hj.img.split()[3].filter(ImageFilter.GaussianBlur(9*K)).point(lambda v:int(v*.55)))
    hj.img=Image.alpha_composite(ImageChops.offset(sh,int(4*K),int(9*K)),hj.img)
    capas.append(('Logo Viña 27',hj.img)); hj.img=layer()
    # ---- CONTRAPORTADA: tarjeta de papel sobre el cuero, como en la referencia
    CW,CH=560,880; PAPEL=(238,232,218); NV=(26,52,112)
    cd=Image.new('RGBA',(int(CW*K),int(CH*K)),(0,0,0,0)); dd=ImageDraw.Draw(cd)
    rng=np.random.default_rng(5); n=(rng.normal(0,1,(int(CH*K),int(CW*K)))*5).astype(np.float32)
    pa=np.array(PAPEL,np.float32)[None,None,:]+n[:,:,None]; yy2=np.linspace(0,1,int(CH*K))[:,None,None]; pa=pa*(1-.06*yy2)
    paper=Image.fromarray(pa.clip(0,255).astype(np.uint8)).convert('RGBA')
    pm=Image.new('L',cd.size,0); ImageDraw.Draw(pm).rounded_rectangle((0,0,cd.size[0]-1,cd.size[1]-1),radius=int(8*K),fill=255); cd.paste(paper,(0,0),pm); dd=ImageDraw.Draw(cd)
    def T(t,x,y,f,fill,tr=0,an='c'):
        tw=sum(dd.textlength(c,font=f)+tr*K for c in t)-tr*K; xx_=x*K-tw/2 if an=='c' else x*K
        for c in t: dd.text((xx_,y*K),c,font=f,fill=fill); xx_+=dd.textlength(c,font=f)+tr*K
    T('¡RECORRE NUESTRAS MARCAS',CW/2,44,F(800,24),NV+(255,),.4); T('PROPIAS Y GANA!',CW/2,76,F(800,24),NV+(255,),.4)
    dd.rectangle((28*K,128*K,(CW-28)*K,238*K),fill=NV+(255,))
    for sx,sg in ((46,1),(CW-46,-1)): dd.polygon([(sx*K,183*K-9*K),(sx*K,183*K+9*K),((sx+sg*(-14))*K,183*K)],fill=(238,232,218,255))
    T('SALCOBRAND TE',CW/2,140,F(800,34),(238,232,218,255),1); T('LLEVA A VIÑA',CW/2,184,F(800,34),(238,232,218,255),1)
    # pasos
    pasos=['1  Escanea el QR y crea tu cuenta','2  Juega el juego de cada marca','3  Compra y suma 1.000 puntos extra','4  Escanea este pasaporte con la app']
    for i,t in enumerate(pasos): T(t,CW/2,262+i*27,F(600,14.5),NV+(255,),.2)
    # QR
    qi=Image.open(os.path.join(ROOT,'tools','qr-pasaporte.png')).convert('RGB'); inv=ImageChops.invert(qi).convert('L'); bb=inv.point(lambda v:255 if v>40 else 0).getbbox(); qi=qi.crop(bb)
    QS=236; qx=(CW-QS)/2; qy=432; qi=qi.resize((int(QS*K),int(QS*K)),Image.NEAREST).convert('RGBA'); cd.paste(qi,(int(qx*K),int(qy*K)))
    T('CHILE',CW/2,qy-34,F(600,13),NV+(255,),1.5)
    br=24; bw=max(2,round(2.2*K)); o=18
    for (px,py,sx_,sy_) in ((qx-o,qy-o,1,1),(qx+QS+o,qy-o,-1,1),(qx-o,qy+QS+o,1,-1),(qx+QS+o,qy+QS+o,-1,-1)):
        dd.line((px*K,py*K,(px+sx_*br)*K,py*K),fill=NV+(255,),width=bw); dd.line((px*K,py*K,px*K,(py+sy_*br)*K),fill=NV+(255,),width=bw)
    T('ESCANEA Y EMPIEZA A JUGAR',CW/2,qy+QS+38,F(700,15),NV+(255,),2)
    dd.line((28*K,(CH-98)*K,(CW-28)*K,(CH-98)*K),fill=(120,120,130,150),width=max(1,round(1*K)))
    T('Concurso del 10 de enero al 19 de febrero de 2027.',CW/2,CH-84,F(500,11.5),(70,76,100,255))
    T('Bases, premios y preguntas frecuentes dentro de la app.',CW/2,CH-64,F(500,11.5),(70,76,100,255))
    # textos verticales laterales
    def V(t,x,y,rot):
        f=F(600,10.5); tw=int(sum(dd.textlength(c,font=f)+2*K for c in t)); im=Image.new('RGBA',(tw+10,int(18*K)),(0,0,0,0)); di=ImageDraw.Draw(im); xx_=5
        for c in t: di.text((xx_,0),c,font=f,fill=NV+(255,)); xx_+=di.textlength(c,font=f)+2*K
        im=im.rotate(rot,expand=True); cd.alpha_composite(im,(int(x*K-im.width/2),int(y*K-im.height/2)))
    V('CONCURSO 10 ENE A 19 FEB',17,500,90); V('FESTIVAL DE VIÑA 2027',CW-17,500,-90)
    ang=2.2; rot=cd.rotate(ang,expand=True,resample=Image.BICUBIC)
    pcx=MID/2; pcy=H/2+4; L=layer(); px_=int(pcx*K-rot.width/2); py_=int(pcy*K-rot.height/2)
    sh=Image.new('RGBA',(w,h),(0,0,0,0)); a_=Image.new('L',(w,h),0); a_.paste(rot.split()[3],(px_,py_)); sh.putalpha(a_.filter(ImageFilter.GaussianBlur(10*K)).point(lambda v:int(v*.6)))
    hj.img=Image.alpha_composite(hj.img,ImageChops.offset(sh,int(6*K),int(12*K))); capas.append(('Sombra tarjeta',hj.img)); L.alpha_composite(rot,(px_,py_)); capas.append(('Tarjeta contraportada con QR',L))
    capas.append(('Pliegue central',pliegue(layer(),oscuro=True)))
    return grano(plano(capas),2,2),capas

def psd(capas,ruta):
    from psd_tools import PSDImage
    from psd_tools.api.layers import PixelLayer
    d=PSDImage.new('RGB',(PXW,PXH),color=(255,255,255))
    for nombre,im in capas:
        d.append(PixelLayer.frompil(im.convert('RGBA'),d,nombre,0,0))
    d.save(ruta)
if __name__=='__main__':
    import sys
    os.makedirs(os.path.join(ROOT,'imprimible'),exist_ok=True); os.makedirs(os.path.join(ROOT,'targets'),exist_ok=True)
    a,ca=interior(); a.save(os.path.join(ROOT,'imprimible','pasaporte-cara2-interior.png'),dpi=(300,300))
    a.resize((W,round(H)),Image.LANCZOS).save(os.path.join(ROOT,'targets','pagina-pasaporte.jpg'),quality=93); print('interior ok',a.size)
    b,cb=exterior(); b.save(os.path.join(ROOT,'imprimible','pasaporte-cara1-exterior.png'),dpi=(300,300)); print('exterior ok',b.size)
    b.save(os.path.join(ROOT,'imprimible','pasaporte-A4.pdf'),'PDF',resolution=300.0,save_all=True,append_images=[a],quality=95); print('pdf ok')
    if '--psd' in sys.argv:
        out='/home/claude/work/entregas'; os.makedirs(out,exist_ok=True)
        psd(cb,os.path.join(out,'pasaporte-cara1-exterior.psd')); psd(ca,os.path.join(out,'pasaporte-cara2-interior.psd')); print('psd ok')
