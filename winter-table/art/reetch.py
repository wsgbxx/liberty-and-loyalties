"""Render the three original card plates with directional ink hatching."""
from math import cos, sin, pi
from pathlib import Path
from random import Random
from sys import argv

from PIL import Image, ImageDraw, ImageFilter, ImageOps


SIZE = (600, 450)
INK, PAPER = "#2b1915", "#f0deb8"


class Copperplate:
    def __init__(self, seed):
        self.random = Random(seed)
        self.art = Image.new("L", SIZE, 234)
        self.texture = Image.frombytes("L", SIZE, self.random.randbytes(SIZE[0] * SIZE[1]))
        self.surface([(0, 0), (600, 0), (600, 450), (0, 450)], (155, 246, 194), 3)

    def surface(self, points, values, angle=0, outline=0):
        mask = Image.new("L", SIZE)
        ImageDraw.Draw(mask).polygon(points, fill=255)
        self.shade(mask, values, angle)
        if outline:
            ImageDraw.Draw(self.art).line(points + [points[0]], fill=20, width=outline, joint="curve")

    def round_surface(self, cx, cy, rx, ry, rotation, values, angle, outline=2):
        ca, sa = cos(rotation), sin(rotation)
        points = [(round(cx+rx*cos(t)*ca-ry*sin(t)*sa), round(cy+rx*cos(t)*sa+ry*sin(t)*ca))
                  for t in (i*pi/40 for i in range(80))]
        self.surface(points, values, angle, outline)

    def shade(self, mask, values, angle):
        box = mask.getbbox()
        if not box:
            return
        left, top, right, bottom = box
        cutout = self.texture.crop(box)
        rows = []
        for y in range(top, bottom):
            section = (y-top) / max(1, bottom-top)
            base = values[0] + (values[1]-values[0])*sin(pi*section)**.73 + (values[2]-values[0])*section
            for x in range(left, right):
                grain = cutout.getpixel((x-left, y-top)) - 128
                line = (x*sin(angle)+y*cos(angle)+sin(x/24+y/35)*2.3)%5.3
                cross = (x*cos(angle)-y*sin(angle)+sin((x+y)/23)*1.4)%6.4
                darkness = max(0, 240-base)
                ink = 0
                if line < .55+darkness/59:
                    ink = max(20, darkness*.82)
                if cross < darkness/85-.45:
                    ink += darkness*.59
                rows.append(round(max(12, min(251, base+grain*.115-ink))))
        layer = Image.new("L", (right-left, bottom-top))
        layer.putdata(rows)
        self.art.paste(layer, (left, top), mask.crop(box))

    def grain(self, points, count, base=83, spread=17):
        draw = ImageDraw.Draw(self.art)
        for _ in range(count):
            x, y, dx, dy = self.random.choice(points)
            length = self.random.random()
            draw.line((x, y, x+dx*length, y+dy*length), fill=base+self.random.randrange(spread), width=1)

    def save(self, name):
        art = self.art.filter(ImageFilter.UnsharpMask(1, 95, 2))
        ImageOps.colorize(art, INK, PAPER).save(Path(__file__).with_name(name+".webp"), quality=87)


def supplies():
    plate = Copperplate(1776)
    plate.round_surface(305, 382, 290, 58, -.09, (117, 163, 177), -.2, 0)
    plate.surface([(70,242),(41,118),(310,17),(509,59),(518,158),(307,242)], (56,159,102), -.32, 4)
    plate.surface([(87,226),(62,123),(313,37),(484,71),(494,151),(309,222)], (81,142,83), 1.33, 3)
    draw = ImageDraw.Draw(plate.art)
    for i in range(29):
        offset = i*3.1
        draw.line([(71+offset*.20,128+offset),(309,48+offset),(485,78+offset*.65)], fill=62+i%5*9)
    plate.surface([(27,261),(282,151),(518,154),(574,248),(351,358),(104,350)], (37,105,88), .9, 4)
    plate.surface([(67,260),(289,171),(502,175),(540,233),(317,314),(123,322)], (38,96,70), .43, 3)
    for cx,cy,rx,ry in [(145,233,47,26),(174,217,49,25),(205,230,46,26)]:
        plate.round_surface(cx,cy,rx,ry,-.34,(134,226,178),.16)
        plate.round_surface(cx-27,cy+7,20,18,-.45,(100,186,170),.9)
        for radius in (4,8,12):
            draw.arc((cx-28-radius,cy+6-radius,cx-28+radius,cy+6+radius),12,328,fill=51,width=1)
    plate.round_surface(445,223,77,42,-.36,(99,179,128),.76)
    for n in range(4):
        draw.arc((395+n*25,185-n*5,442+n*25,251-n*5),127,244,fill=209,width=4)
    plate.round_surface(340,195,68,51,-.62,(63,176,111),.68,3)
    plate.round_surface(302,149,29,15,.68,(86,172,106),1.3)
    plate.round_surface(295,141,15,10,.72,(62,142,132),.3)
    draw.arc((299,141,388,246),148,315,fill=76,width=3)
    draw.arc((301,143,386,244),148,315,fill=195,width=2)
    plate.surface([(27,262),(196,294),(364,278),(572,246),(550,345),(358,410),(77,384)], (94,164,110), .27, 4)
    for i in range(4):
        offset = 19+i*19
        draw.line([(34+offset*.48,259+offset),(194,292+offset),(357,275+offset),(558,250+offset*.88)],fill=57+i*7,width=2)
    plate.surface([(172,241),(201,236),(227,258),(220,299),(241,341),(213,389),(238,426),(196,435),(166,404),(186,367),(169,324),(189,285)],(147,237,206),-.11,3)
    for i in range(8):
        draw.line([(176+i*5,249),(198+i*2,277),(181+i*5,320),(200+i*3,352),(174+i*6,401),(198+i*5,428)],fill=121+i*10)
    plate.surface([(373,304),(425,289),(417,313),(371,330)], (61,145,143),.54,2)
    draw.ellipse((392,306,399,315),fill=26)
    knots=[(plate.random.randrange(85,542),plate.random.randrange(338,379),28,-3) for _ in range(110)]
    plate.grain([point for point in knots if point[1]<357 or point[0]<359],140)
    plate.save("supply-etched")


def defense():
    plate = Copperplate(1775)
    draw=ImageDraw.Draw(plate.art)
    for x,y,w in [(15,130,97),(105,115,119),(405,90,105),(505,145,81)]:
        plate.surface([(x,y),(x+w//2,y-54),(x+w,y),(x+w,y+145),(x,y+145)],(125,201,118),1.38,3)
        draw.line([(x,y),(x+w,y),(x+w//2,y-54)],fill=29,width=3)
        for offset in range(11,w-19,28):
            draw.rectangle((x+offset,y+20,x+offset+14,y+46),fill=53,outline=144,width=2)
    plate.surface([(0,284),(210,247),(385,205),(600,205),(600,450),(0,450)],(65,187,96),.40)
    for x in range(-5,590,43):
        y=185-x*.115+plate.random.randint(-22,23)
        plate.surface([(x+18,y-42),(x+34,y-61),(x+53,y-24),(x+39,y+181),(x+7,y+191)],(48,164,131),1.43,3)
        for i in range(6):
            draw.line([(x+22+i*3,y-34),(x+13+i*4,y+159)],fill=77+i*8)
    for offset in (0,59,118):
        plate.surface([(-10,205+offset),(597,122+offset),(609,162+offset),(-10,253+offset)],(84,172,118),.12,4)
        for x in range(10,600,44):
            yy=231+offset-x*.139
            draw.ellipse((x,yy,x+8,yy+8),fill=20,outline=139,width=2)
    for cx,cy,rx,ry in [(10,402,128,38),(125,420,98,41),(171,375,77,36),(367,386,99,36),(482,368,93,36),(587,329,77,42)]:
        plate.round_surface(cx,cy,rx,ry,-.13,(110,211,87),.68,3)
    plate.save("defense-etched")


def letter():
    plate = Copperplate(1780)
    draw=ImageDraw.Draw(plate.art)
    plate.round_surface(319,298,294,129,-.2,(55,99,103),.2,0)
    plate.surface([(39,185),(417,51),(573,261),(204,426)],(139,230,204),.28,4)
    plate.surface([(41,185),(207,227),(201,423)],(123,204,172),.34,2)
    plate.surface([(573,261),(373,203),(204,426)],(121,217,175),-.45,2)
    plate.surface([(39,185),(417,51),(383,180),(310,261),(207,227)],(165,233,199),1.29,3)
    for n in range(9):
        draw.line([(63+n*3,192+n*1.2),(227,240+n*2),(298,263+n*1.6)],fill=121+n*6,width=1)
    plate.round_surface(320,259,57,48,-.13,(34,116,78),.2,4)
    for size in (26,32,36):
        draw.ellipse((320-size,259-size*.85,320+size,259+size*.85),outline=165 if size==32 else 70,width=2)
    for i in range(7):
        ang=i*pi/3.5
        draw.line([(320,259),(320+24*cos(ang),259+19*sin(ang))],fill=150,width=2)
    plate.surface([(410,325),(454,246),(487,109),(588,18),(570,107),(526,185),(474,231)],(42,169,127),1.1,3)
    draw.line([(411,325),(484,190),(576,38)],fill=170,width=4)
    for n in range(23):
        sx,sy=458+n*4.7,239-n*8.3
        draw.line([(sx-14,sy-22),(sx,sy),(sx+20,sy-4)],fill=75+n%5*16,width=1)
    plate.save("letter-etched")


if __name__ == "__main__":
    for kind in argv[1:]:
        {"supply": supplies, "defense": defense, "letter": letter}[kind]()
