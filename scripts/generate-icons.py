#!/usr/bin/env python3
"""Generate favicon/icon/og PNGs for Samajh Kar Namaz (green + gold mihrab arch).
Run: python3 scripts/generate-icons.py  (needs Pillow)"""
from PIL import Image, ImageDraw, ImageFont
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
GREEN=(11,61,36); GOLD=(230,198,92); CREAM=(246,239,219); SAGE=(216,226,207)

def arch(d,cx,top,bottom,half,w,color):
    # pointed-ish arch: two arcs + verticals approximated with pieslice outlines
    d.arc([cx-half,top,cx+half,top+2*half],180,360,fill=color,width=w)
    d.line([cx-half,top+half,cx-half,bottom],fill=color,width=w)
    d.line([cx+half,top+half,cx+half,bottom],fill=color,width=w)

def icon(size):
    S=size*4
    im=Image.new("RGB",(S,S),GREEN); d=ImageDraw.Draw(im)
    arch(d,S//2,int(S*0.14),int(S*0.92),int(S*0.30),max(4,int(S*0.045)),GOLD)
    arch(d,S//2,int(S*0.26),int(S*0.92),int(S*0.19),max(3,int(S*0.028)),GOLD)
    r=int(S*0.055); d.ellipse([S//2-r,int(S*0.62)-r,S//2+r,int(S*0.62)+r],fill=GOLD)
    return im.resize((size,size),Image.LANCZOS)

for name,size in [("icon-512.png",512),("icon-192.png",192),("apple-touch-icon.png",180),("favicon-32.png",32),("favicon-16.png",16)]:
    icon(size).save(ROOT/name)
icon(32).save(ROOT/"favicon.ico",sizes=[(16,16),(32,32),(48,48)])

# OG image 1200x630
W,H=1200,630; im=Image.new("RGB",(W,H),GREEN); d=ImageDraw.Draw(im)
arch(d,W//2,40,H,300,6,GOLD); arch(d,W//2,110,H,220,3,GOLD)
def font(p,s):
    try: return ImageFont.truetype(p,s)
    except Exception: return ImageFont.load_default()
serif="/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
sans="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
nastaliq="/usr/share/fonts/truetype/noto/NotoNastaliqUrdu-Bold.ttf"
def center(text,y,f,fill):
    bb=d.textbbox((0,0),text,font=f); d.text(((W-(bb[2]-bb[0]))/2-bb[0],y),text,font=f,fill=fill)
center("سمجھ کر نماز",120,font(nastaliq,64),GOLD)
center("Samajh Kar Namaz",250,font(serif,76),CREAM)
center("Namaz ka Tarjuma Lafz-ba-Lafz",360,font(sans,42),GOLD)
center("Takbeer se Salam tak, Urdu, Roman Urdu aur English mein",440,font(sans,30),SAGE)
im.save(ROOT/"og-image.png")
print("icons + og-image generated")
