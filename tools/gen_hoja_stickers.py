"""Hoja A4 vertical con los 8 stickers (2 por marca: Juego y Compra), 27 mm de diametro, lista para papel adhesivo.
Los huecos del pasaporte miden 28 mm: el sticker de 27 mm queda con 0,5 mm de holgura por lado. Salida: imprimible/hoja-stickers-A4.pdf/png"""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); DPI=300; mm=lambda v:int(round(v*DPI/25.4))
W,H=mm(210),mm(297); D=mm(27)
FD='/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
def F(s,wg=600):
    f=ImageFont.truetype(FD,s); f.set_variation_by_axes([wg]); return f
pg=Image.new('RGB',(W,H),(255,255,255)); d=ImageDraw.Draw(pg)
d.text((mm(15),mm(14)),'Stickers del Pasaporte a Viña 2027',font=F(mm(6.5),700),fill=(24,40,82))
d.text((mm(15),mm(24)),'Imprimir al 100% (sin ajustar a la página) en papel adhesivo y cortar por la línea gris. Diámetro 27 mm.',font=F(mm(3.2),400),fill=(96,104,130))
marcas=[('ogx','OGX'),('cluny','CLUNY'),('mossy','MOSSY'),('cacao','CACAO BUTTER')]
y0=mm(52); dy=mm(55); xs=[mm(85),mm(150)]
for i,(mid,nom) in enumerate(marcas):
    cy=y0+i*dy+D//2
    d.text((mm(15),cy-mm(4)),nom,font=F(mm(5),700),fill=(24,40,82))
    for j,act in enumerate(['juego','compra']):
        im=Image.open(os.path.join(ROOT,'imprimible','stickers',f'{mid}-{act}.png')).convert('RGBA').resize((D,D),Image.LANCZOS)
        cx=xs[j]; pg.paste(im,(cx-D//2,cy-D//2),im)
        r=D//2+mm(.6); d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(150,150,150),width=2)
        t=act.capitalize(); tw=d.textlength(t,font=F(mm(3.4),500)); d.text((cx-tw/2,cy+D//2+mm(3)),t,font=F(mm(3.4),500),fill=(96,104,130))
out=os.path.join(ROOT,'imprimible','hoja-stickers-A4'); pg.save(out+'.png',dpi=(DPI,DPI)); pg.save(out+'.pdf','PDF',resolution=float(DPI)); print('ok')
