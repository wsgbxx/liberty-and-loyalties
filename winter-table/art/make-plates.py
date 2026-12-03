"""Build the sepia card illustrations and dark campaign map from source scans."""
from math import cos, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps


ART = Path(__file__).parent
SIZE = (480, 360)
INK = "#3e2119"
SHADE = "#a07856"
LIGHT = "#f1dfb3"
PAPER = "#e5cda1"


def recolor(image, low, high, contrast=1):
    gray = ImageOps.autocontrast(image.convert("L"), cutoff=1)
    return ImageOps.colorize(ImageEnhance.Contrast(gray).enhance(contrast), low, high)


def engraving(source, crop, name):
    with Image.open(source) as original:
        box = tuple(round(n * d) for n, d in zip(crop, original.size * 2))
        cropped = ImageOps.fit(original.crop(box), SIZE, Image.Resampling.LANCZOS)
        result = recolor(cropped, "#2e1b17", "#f4e2bc", 1.19)
        result.save(ART / (name + ".webp"), quality=86)


class Etching:
    def __init__(self, seed):
        self.rng = Random(seed)
        self.image = Image.new("RGB", SIZE, PAPER)
        self.draw = ImageDraw.Draw(self.image)
        for _ in range(950):
            x, y = self.rng.randrange(480), self.rng.randrange(360)
            dx = self.rng.randint(2, 13)
            self.draw.line((x, y, x + dx, y + 1), fill=self.rng.choice(("#dec498", "#e9d1a9", "#e2cba4")))

    def plate(self, points, fill, step=7, rise=7):
        self.draw.polygon(points, fill)
        mask = Image.new("1", SIZE)
        ImageDraw.Draw(mask).polygon(points, 1)
        hatch = Image.new("RGB", SIZE, fill)
        ink = ImageDraw.Draw(hatch)
        for n in range(-480, 650, step):
            ink.line((n, 360, n + rise * 36, 0), SHADE, width=1)
        self.image.paste(hatch, (0, 0), mask)
        self.draw.line((*points, points[0]), fill=INK, width=3, joint="curve")

    def ground(self, y):
        for k in range(145):
            x = self.rng.randint(12, 440)
            yy = y + self.rng.randrange(max(1, 325 - y))
            self.draw.line((x, yy, x + self.rng.randint(9, 37), yy - 2), fill=SHADE if k % 3 else INK, width=1)

    def save(self, name):
        self.image.save(ART / (name + ".webp"), quality=86)


def supplies():
    plate = Etching(76)
    d = plate.draw
    plate.ground(224)
    plate.plate(((102,182),(76,73),(277,49),(378,116),(397,185)), "#b48d6d", 7, 9)
    plate.plate(((120,172),(100,84),(275,69),(353,120),(367,168)), "#ceb08b", 9, 5)
    plate.plate(((96,214),(170,157),(346,158),(394,219),(212,274)), "#ad8661", 6, 6)
    for x,y in [(147,191),(175,182),(203,185)]:
        d.rounded_rectangle((x,y,x+44,y+38), radius=9, fill=LIGHT, outline=INK, width=3)
        d.ellipse((x+25,y+4,x+44,y+32),fill="#c09c6b",outline=INK,width=2)
        d.ellipse((x+31,y+10,x+39,y+25),outline=INK)
        for v in range(5):
            d.line((x+4,y+8+v*4,x+24,y+6+v*4),fill=SHADE)
    d.ellipse((233,159,298,234), fill="#8d775f", outline=INK, width=3)
    d.rounded_rectangle((253,141,276,170), radius=4, fill="#b28b60", outline=INK,width=3)
    d.arc((241,164,287,229),35,310,fill=LIGHT,width=3)
    for v in range(5):
        d.arc((232+3*v,155+4*v,311-2*v,244-4*v),270,75,fill=INK,width=1)
    d.ellipse((289,176,367,231),fill="#c5975a",outline=INK,width=3)
    for v in range(4):
        d.arc((292+v*12,176,332+v*12,227),190,284,fill=INK,width=2)
    plate.plate(((98,218),(216,265),(397,213),(389,272),(214,322),(106,271)), "#c6a47d", 6, 7)
    d.line(((216,267),(214,319)),fill=INK,width=3)
    for v in (16,33):
        d.line(((101,217+v),(215,264+v),(393,213+v)),fill=INK,width=2)
    d.rounded_rectangle((257,266,298,277),radius=4,fill="#714e3a",outline=INK,width=2)
    plate.save("supply")


def letter():
    plate = Etching(25)
    d = plate.draw
    plate.ground(246)
    plate.plate(((82,135),(344,54),(424,242),(149,323)), "#cbaa7e", 8, 6)
    plate.plate(((41,116),(319,65),(417,238),(125,307)), LIGHT, 10, 7)
    plate.plate(((42,117),(211,205),(320,67),(266,190),(416,239),(125,307),(169,212)), "#e5ca9e", 10, 8)
    d.line(((43,118),(217,221),(319,68)),fill=INK,width=3)
    d.line(((126,305),(178,198),(418,238)),fill=SHADE,width=2)
    wax = [(235 + int(37*cos(i*.45))+plate.rng.randrange(-3,4), 205 + int(31*sin(i*.45))+plate.rng.randrange(-4,5)) for i in range(14)]
    d.polygon(wax,fill="#883d33",outline="#331d17",width=3)
    d.ellipse((211,181,260,228),outline="#362019",width=3)
    d.ellipse((215,185,255,224),outline="#c3876a",width=2)
    d.line(((234,215),(240,194),(246,212),(227,202),(249,201),(234,215)),fill="#50231e",width=3)
    d.line(((343,112),(421,21)),fill=INK,width=3)
    d.polygon(((359,95),(371,51),(427,12),(414,57),(382,76)),fill="#7c6348",outline=INK,width=2)
    for k in range(7):
        d.line((377+k*6,72-k*7,385+k*5,55-k*5),fill=LIGHT,width=1)
    plate.save("letter")


def barricade():
    plate = Etching(8)
    d = plate.draw
    plate.ground(202)
    for x,y in [(24,108),(86,89),(291,87),(364,109),(425,98)]:
        roof = [(x,y+21),(x+23,y),(x+49,y+20)]
        plate.plate(((x,y+21),(x+48,y+21),(x+48,221),(x,221)), "#d0b18a", 6, 6)
        d.polygon(roof, fill="#8a6b55", outline=INK, width=2)
        d.rectangle((x+12,y+30,x+20,y+47),fill="#58412e")
    for x in range(56,430,38):
        y=189 + plate.rng.randint(-28,24)
        plate.plate(((x,287),(x-20,y),(x-5,y-12),(x+28,280)), "#a57b57", 6, 6)
    for offset in (0,36,72):
        plate.plate(((32,181+offset),(443,168+offset),(451,190+offset),(37,207+offset)), "#b18a65", 6, 8)
        for x in range(77,435,39):
            d.ellipse((x,192+offset,x+4,196+offset),fill=INK)
    for x,y in [(59,270),(81,271),(391,259),(425,260),(158,286),(322,275)]:
        d.ellipse((x-18,y-11,x+34,y+18),fill="#c1a37b",outline=INK,width=2)
        d.arc((x-13,y-9,x+30,y+16),7,154,fill=SHADE,width=2)
    plate.save("defense")


if __name__ == "__main__":
    import sys
    sources = Path(sys.argv[1])
    engraving(sources / "attack.jpg", (.07,.16,.93,.75), "attack")
    engraving(sources / "press.jpg", (.10,.10,.89,.38), "pamphlet")
    engraving(sources / "tea.jpg", (.29,.21,.98,.87), "tea")
    with Image.open(sources / "map.jpg") as source:
        original = source.crop((31, 35, source.width-32, source.height-35))
        original.thumbnail((1580, 1180))
        dark = recolor(original, "#20202c", "#8e7759", 1.26)
        dark = dark.filter(ImageFilter.UnsharpMask(1.2, 115, 2))
        dark.save(ART / "campaign-map.webp", quality=85)
    supplies()
    letter()
    barricade()
