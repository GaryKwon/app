"""Regenerate PetWorld's original hand-plotted pixel illustrations with Pillow."""
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "static" / "art"
OUT.mkdir(parents=True, exist_ok=True)
INK = "#513d3b"
WOOD = ("#e8bb82", "#ac795f", "#ca9771")
TEAK = ("#ca9971", "#835f51", "#a9785d")
CREAM = ("#fcf0d3", "#c5ba9e", "#e7d9bc")
GREEN = ("#a9c4a8", "#648b79", "#86a994")


def save(img, name):
    img.save(OUT / (name + ".png"), optimize=True)


def cloud(d, x, y, s=1, c="#ffffff"):
    points = [(0, 7), (4, 7), (4, 4), (9, 4), (9, 1), (16, 1),
              (16, 3), (20, 3), (20, 6), (24, 6), (24, 9), (0, 9)]
    d.polygon([(x + a*s, y + b*s) for a, b in points], fill=c)


def sprig(d, x, y, size, seed=7, colors=("#526e54", "#73975b", "#a5bb78")):
    rng = Random(seed)
    for i in range(11):
        dx = round(rng.uniform(-.65, .65)*size)
        dy = round(rng.uniform(.30, 1.1)*size)
        w = max(2, round(size*.22))
        mx, my = x+dx, y-dy
        shade = colors[i % len(colors)]
        d.line([(x, y), (mx, my)], fill=colors[0])
        d.polygon([(mx-w, my+1), (mx-1, my-w), (mx+w, my-w),
                   (mx+w, my+1), (mx, my+w)], fill=shade)


def daisy(d, x, y, c="#fff4db", center="#d6a552"):
    for a, b in [(0,-2),(2,0),(0,2),(-2,0)]:
        d.rectangle((x+a-1,y+b-1,x+a+1,y+b+1),fill=c)
    d.rectangle((x-1,y-1,x+1,y+1),fill=center)


def dog():
    img=Image.new("RGBA",(60,62))
    d=ImageDraw.Draw(img)
    def patch(pts,color,edge=False):
        d.polygon(pts,fill=color,outline=INK if edge else None)
    # Seated corgi, ochre coat, white bib and a slightly tilted left ear.
    patch([(10,43),(6,42),(4,45),(6,50),(13,52),(18,49)],"#b97643",True)
    patch([(14,36),(21,32),(39,31),(47,36),(51,45),(51,52),(47,56),
           (41,58),(17,57),(11,54),(10,48)],"#c7874b",True)
    patch([(14,41),(18,36),(25,35),(29,39),(24,51),(17,53),(12,51)],"#dea061")
    patch([(23,37),(28,39),(34,37),(40,37),(41,43),(38,52),(34,55),
           (26,52),(22,47)],"#fff0cf")
    patch([(14,49),(17,50),(18,53),(24,53),(25,57),(23,59),(13,59),(11,57)],"#f6e6c4",True)
    patch([(39,48),(42,51),(48,52),(49,56),(47,59),(37,59),(35,57)],"#fff0cf",True)
    d.line((15,56,15,58),fill="#c5a98d"); d.line((41,56,41,58),fill="#c5a98d")
    patch([(8,23),(6,16),(5,6),(6,2),(9,2),(16,6),(21,12),(25,14),
           (32,13),(36,14),(40,9),(48,3),(51,3),(53,6),(53,14),
           (51,22),(50,26),(52,31),(51,36),(46,40),(39,42),(23,42),
           (15,39),(10,35),(7,30)],"#d99a56",True)
    patch([(7,5),(10,5),(18,11),(21,16),(15,18),(10,17)],"#ac6549")
    patch([(9,7),(13,9),(18,14),(14,15),(10,13)],"#f1ba9a")
    patch([(40,15),(48,7),(51,6),(50,15),(47,19)],"#ae684e")
    patch([(43,15),(48,10),(49,9),(48,15),(46,17)],"#f0b79a")
    patch([(10,22),(14,17),(20,16),(23,17),(21,19),(17,19),(13,24)],"#eab473")
    patch([(33,15),(37,16),(41,20),(38,20),(36,18)],"#e8ad6e")
    patch([(25,15),(29,15),(31,20),(30,24),(31,27),(35,30),(40,29),(46,28),
           (50,30),(50,34),(45,38),(37,41),(24,41),(16,37),(12,34),
           (10,30),(17,28),(23,30),(26,26),(27,22)],"#fff1d6")
    for x,y in [(19,24),(40,23)]:
        d.rectangle((x-2,y-1,x+2,y+2),fill=INK)
        d.rectangle((x-1,y-2,x+1,y+3),fill=INK)
        d.point((x-1,y-1),fill="#fff6dc")
    patch([(25,30),(33,30),(34,32),(31,35),(28,35),(25,33)],INK)
    d.point((27,31),fill="#baa392")
    d.line([(30,35),(30,36),(27,38),(25,37)],fill=INK)
    d.line([(30,36),(33,37),(36,36)],fill=INK)
    d.line((13,29,17,29), fill="#e5a484");d.line((43,28,47,28),fill="#e5a484")
    patch([(17,39),(23,41),(33,42),(43,40),(40,43),(32,46),(25,44),(18,42)],"#658e97")
    patch([(32,44),(37,43),(35,48)],"#537e86")
    return img


class Cottage:
    """Integer isometric projection. u and v follow the floor; z is height."""
    def __init__(self):
        self.img=Image.new("RGB",(372,194),"#e3efe9")
        self.d=ImageDraw.Draw(self.img)

    @staticmethod
    def p(u,v,z=0):
        return round(186+u-v), round(66+(u+v)*.385-z)

    def face(self,points,color,outline=None):
        self.d.polygon([self.p(*p) for p in points],fill=color,outline=outline)

    def line(self,points,color):
        self.d.line([self.p(*p) for p in points],fill=color)

    def flat(self,u,v,du,dv,z,color,outline=None):
        self.face([(u,v,z),(u+du,v,z),(u+du,v+dv,z),(u,v+dv,z)],color,outline)

    def box(self,u,v,z,du,dv,h,palette):
        top,left,right=palette
        self.face([(u,v+dv,z),(u+du,v+dv,z),(u+du,v+dv,z+h),(u,v+dv,z+h)],left)
        self.face([(u+du,v,z),(u+du,v+dv,z),(u+du,v+dv,z+h),(u+du,v,z+h)],right)
        self.flat(u,v,du,dv,z+h,top)
        self.line([(u,v+dv,z+h),(u+du,v+dv,z+h),(u+du,v,z+h)],left)

    def back(self,side,pos,z,w,h,c):
        def point(a,b):
            return (0,a,b) if side=="l" else (a,0,b)
        self.face([point(pos,z),point(pos+w,z),point(pos+w,z+h),point(pos,z+h)],c)

    def plant(self,u,v,z,size=14,seed=3):
        x,y=self.p(u,v,z)
        s=size//3
        self.d.polygon([(x-s-1,y-6),(x+s+1,y-6),(x+s-1,y),(x-s+1,y)],fill="#bf805e",outline="#9a715a")
        self.d.rectangle((x-s-1,y-8,x+s+1,y-6),fill="#dca07a")
        sprig(self.d,x,y-8,size,seed)

    def make(self):
        d=self.d
        for x,y,s,c in [(12,30,1,"#f5faf2"),(32,22,1,"#f5faf2"),(284,20,1,"#f6faf2"),
                        (338,36,1,"#f7faf4"),(3,130,1,"#f1f7ed"),(325,145,1,"#f1f7ed")]:
            cloud(d,x,y,s,c)
        self.flat(2,2,150,150,-7,"#c2d1c3")
        self.box(0,0,-5,150,150,5,("#d7b083","#bc8b6e","#a87864"))
        # Golden pine flooring, alternating sawn plank lengths and grain.
        rng=Random(8)
        floors=["#e6bc8a","#edc99b","#e9c292","#eac594"]
        for i,v in enumerate(range(0,150,10)):
            self.flat(0,v,150,10,0,floors[i%4])
            self.line([(0,v,0),(150,v,0)],"#cba37d")
            for u in range(17 if i%2 else 35,150,44):
                self.line([(u,v,0),(u,v+10,0)],"#c49b76")
            for j in range(5):
                u=rng.randint(1,137); vv=v+rng.randint(2,8)
                self.line([(u,vv,0),(u+7,vv,0)],"#d9af80")
        # Two wallpapered walls and wainscoting, outlined around their exposed edge.
        self.back("l",0,0,150,55,"#ece4bc")
        self.back("r",0,0,150,55,"#c9dedb")
        for side,base,trim in [("l","#a8ba9f","#829984"),("r","#bed0b2","#94a990")]:
            self.back(side,0,0,150,12,base)
            for i in range(6,150,12):
                self.back(side,i,1,1,10,trim)
                for h in (18,30,42):
                    self.back(side,i,h,1,2,"#d8cba6" if side=="l" else "#adcbca")
                    if side=="r":
                        self.back(side,i-1,h+1,3,1,"#ecedda")
            self.back(side,0,12,150,2,trim)
            self.back(side,0,0,150,2,"#9e9279")
            self.back(side,0,53,150,3,"#d3af87")
            self.back(side,148,0,2,55,"#be9f7f")
        # Open window, green hills, cream curtain folds.
        for pos,z,w,h,c in [(31,19,65,32,"#977b64"),(33,21,61,29,"#f8e6c5"),
                            (36,24,55,24,"#a5cfd0"),(36,24,55,6,"#9eb687"),
                            (39,39,12,2,"#eef2db"),(67,40,16,2,"#edf4e0"),
                            (72,42,8,1,"#edf4e0"),(62,22,2,27,"#ebd6b5"),
                            (35,34,57,2,"#f1dbb7"),(29,18,69,3,"#c39973")]:
            self.back("l",pos,z,w,h,c)
        for pos in (30,85):
            for offset,h in [(0,29),(2,27),(4,24),(6,20),(8,16)]:
                x=pos+offset if pos==30 else 93-offset
                self.back("l",x,51-h,2,h,"#89aa93" if offset%4 else "#c0ceb1")
        # Vintage panel door in the left wing.
        for a,b,w,h,c in [(123,0,23,46,"#ac957b"),(125,0,19,44,"#ecdbb8"),
                          (127,19,15,22,"#bead90"),(128,20,13,19,"#dbe0c5"),
                          (127,4,15,11,"#c3b195"),(128,5,13,9,"#e2cfaa"),
                          (126,16,2,2,"#8a7764")]:
            self.back("l",a,b,w,h,c)
        # Framed landscape on the right wall.
        for a,b,w,h,c in [(104,24,28,23,"#a37960"),(106,26,24,19,"#f3e3bd"),
                          (108,28,20,15,"#a8d0c9"),(108,28,20,6,"#8fa477"),
                          (111,34,3,3,"#fbe1a2"),(118,31,7,6,"#829b73")]:
            self.back("r",a,b,w,h,c)
        # Bookcase against the far wall.
        self.box(36,3,2,42,12,33,("#c99a72","#9f765e","#b48a69"))
        self.face([(38,15,7),(76,15,7),(76,15,33),(38,15,33)],"#77675b")
        for z in [7,20]:
            self.box(36,3,z-2,42,14,2,WOOD)
            for i,colour in enumerate(["#98afa0","#d39a78","#e0bf88","#90a6ae","#d7c4a8","#ad9183","#e4c892"]):
                height=8+(i*3)%4
                self.box(39+i*5,14,z,3,4,height,(colour,colour,"#8b7564"))
                self.line([(39+i*5,18,z+2),(41+i*5,18,z+2)],"#eadaba")
        self.box(35,2,34,44,15,3,WOOD)
        self.plant(42,9,37,7,1)
        self.box(65,7,37,6,5,5,CREAM)
        # Low sofa with split seat cushions and a rose accent cushion.
        for u in [10,31]:
            for v in [37,89]: self.box(u,v,0,4,4,5,TEAK)
        self.box(6,32,4,32,65,6,TEAK)
        self.box(5,32,10,7,65,16,GREEN)
        self.box(12,33,10,24,30,6,GREEN)
        self.box(12,65,10,24,30,6,GREEN)
        self.box(9,32,10,31,5,12,GREEN)
        self.box(9,92,10,31,6,12,GREEN)
        self.box(12,39,16,6,13,10,("#e5b59e","#b78a7c","#d3a48e"))
        self.line([(18,42,18),(18,48,22),(18,51,20)],"#f2cfaa")
        self.plant(12,15,0,15,22)
        x,y=self.p(85,0,43)
        d.ellipse((x-5,y-6,x+5,y+5),fill="#9a7863")
        d.ellipse((x-4,y-5,x+4,y+4),fill="#faf0cf")
        d.line([(x,y-4),(x,y),(x+2,y+1)],fill="#827264")
        # Wool rug with a stepped double border and woven lozenges.
        self.flat(52,45,64,65,.1,"#abb5a0")
        for v in range(46,109,3):
            for u in [50,116]:
                self.line([(u,v,.1),(u+2,v,.1)],"#b5b9a7")
        self.flat(54,47,60,61,.3,"#e4dbb7")
        self.flat(56,49,56,57,.5,"#7faaa5")
        self.flat(58,51,52,53,.7,"#b7cdba")
        for u,v in [(64,58),(64,96),(103,58),(103,96),(83,76)]:
            self.face([(u,v-3,1),(u+3,v,1),(u,v+3,1),(u-3,v,1)],"#e9dfbd")
        for n in range(62,107,5):
            for v in (55,102):
                self.line([(n,v,1),(n+2,v+1,1)],"#87aba2")
        # Desk and reading light on far right.
        for u in (102,125):
            for v in (8,25): self.box(u,v,0,3,3,15,TEAK)
        self.box(99,4,15,33,27,4,WOOD)
        self.box(103,8,19,8,11,2,("#b7c4a3","#777f72","#a5aa8f"))
        self.box(116,12,19,8,7,2,TEAK)
        self.box(119,14,21,2,2,10,TEAK)
        x,y=self.p(120,15,34)
        d.polygon([(x-4,y-4),(x+4,y-4),(x+8,y+4),(x+8,y+6),(x-8,y+6),(x-8,y+4)],fill="#ebc684",outline="#aa8767")
        d.line((x-6,y+4,x+6,y+4),fill="#f8dfa6")
        self.plant(138,20,0,16,15)
        # Side table at the near arm, tiny tea cup atop stacked books.
        for u in (11,28):
            for v in (108,123): self.box(u,v,0,2,2,13,TEAK)
        self.box(8,104,13,25,22,3,WOOD)
        self.box(12,110,16,8,10,2,("#eab3a0","#bc8a78","#d99983"))
        self.box(13,110,18,8,9,2,("#afc4ad","#7f9c8b","#9bb59c"))
        self.box(24,110,16,4,4,5,CREAM)
        # Slatted dog bed with a quilt at the open side.
        self.box(119,46,0,23,46,3,TEAK)
        self.box(120,47,3,21,44,4,("#e8b5a3","#c59486","#d8a397"))
        self.box(119,46,3,2,46,5,WOOD)
        self.box(119,46,3,23,2,8,WOOD)
        self.box(119,91,3,23,2,4,WOOD)
        self.box(122,49,7,17,8,2,CREAM)
        for v in (62,68,74,80,86): self.line([(122,v,7),(140,v,7)],"#f2d0b7")
        for u in (126,133): self.line([(u,58,7),(u,89,7)],"#eec4ad")
        # Near threshold, little ceramic water dish.
        x,y=self.p(127,105)
        d.ellipse((x-6,y-3,x+7,y+1), fill="#af9b88")
        d.ellipse((x-6,y-6,x+6,y),fill="#73959c")
        d.ellipse((x-5,y-6,x+5,y-2),fill="#c5dcce")
        d.line((x-2,y-4,x+3,y-4),fill="#82b3b9")
        return self.img


def greenhouse():
    s = Cottage()
    d = s.d
    d.rectangle((0, 0, 372, 194), fill="#e1ede3")
    for x,y in [(13,22),(48,8),(284,16),(332,39),(5,145)]:
        cloud(d,x,y,1,"#f6f8e9")
    s.flat(2,2,150,150,-7,"#c1d0bf")
    s.box(0,0,-5,150,150,5,("#bbccac","#8da994","#7c9c8a"))
    # Grouted tiles laid in a diagonal alternating pattern.
    for u in range(0,150,15):
        for v in range(0,150,15):
            tone = "#c6cdb4" if (u//15+v//15)%2 else "#dee0c7"
            s.flat(u,v,15,15,0,tone)
            s.line([(u+15,v,0),(u+15,v+15,0),(u,v+15,0)],"#afbdab")
    # Each pane has a glimpse of rolling hills, trees and the pale afternoon sky.
    for side in ["l","r"]:
        s.back(side,0,0,150,53,"#b9d9d5")
        for p in range(0,150):
            hill = 13 + (17-abs((p+11)%34-17))//3 + (26-abs(p%52-26))//3
            s.back(side,p,0,1,hill,"#a5bda2")
            s.back(side,p,0,1,7+abs((p+18)%38-19)//2,"#91aa8c")
        for p in [9,42,78,119]:
            s.back(side,p,35,16,2,"#edf1d9")
            s.back(side,p+4,37,8,2,"#edf1d9")
        for p in range(0,150,25):
            s.back(side,p,0,2,54,"#658e82")
            s.back(side,p+2,0,1,53,"#d2ddc2")
            # Sky reflections, progressively stepped.
            for t in range(4):
                s.back(side,p+6+t,29+t,2,1,"#d3e7dc")
        for z in [0,9,32,53]:
            s.back(side,0,z,150,2,"#7fa596")
            s.back(side,0,z+2,150,1,"#e1e5cb")
        s.back(side,149,0,1,54,"#718d7f")
    # Slatted cedar planting bench across the rear wall.
    for u in (7,56):
        for v in (5,17): s.box(u,v,0,3,3,13,TEAK)
    s.box(4,3,12,58,18,3,WOOD)
    for u,v,z,n in [(13,9,15,15),(24,12,15,12),(38,9,15,15),(53,11,15,10)]:
        s.plant(u,v,z,n,u)
        x,y=s.p(u,v,z+n+5)
        for dx,dy in [(-3,2),(2,-1),(4,3)]:
            daisy(d,x+dx,y+dy,"#eab2a3" if u%2 else "#eac88a","#a78052")
    # A suspended fern and two smaller cascading stems.
    for u,v,length in [(69,1,15),(92,1,9)]:
        x,y=s.p(u,v,53)
        d.line([(x,y),(x-4,y+length),(x+4,y+length),(x,y)], fill="#8d9e83")
        d.polygon([(x-5,y+length),(x+5,y+length),(x+3,y+length+5),(x-3,y+length+5)],
                  fill="#bd8a68",outline="#8e715e")
        sprig(d,x,y+length,7,u)
        for k in [0,3,5]:
            d.line([(x+k-4,y+length),(x+k-3,y+length+8-k)],fill="#71926e")
    # Interior grove, the unpainted wooden shelf and a narrow door.
    for pos,z,w,h,col in [(103,0,40,48,"#718f79"),(105,2,36,44,"#d3d9ba"),
                          (108,17,30,27,"#bad5c8"),(108,5,30,9,"#a7bd9f"),
                          (122,17,2,27,"#8ea98e"),(108,30,30,2,"#8ea98e"),
                          (133,15,3,2,"#856f58")]:
        s.back("l",pos,z,w,h,col)
    s.plant(9,27,0,15,28)
    s.plant(9,43,0,16,31)
    s.box(6,57,0,21,38,8,("#b07f5f","#9c735c","#b58c6b"))
    s.flat(8,59,17,34,8,"#786f53")
    for v in (62,70,78,86):
        x,y=s.p(16,v,8)
        sprig(d,x,y,9,v)
        for dx,dy in [(-4,0),(2,2),(0,-3)]:
            daisy(d,x+dx,y-8+dy,"#eed5a0" if v%3 else "#e8a69a")
    # Reed lounge chair with a striped cushion, armrests and sloping back.
    for u in (107,125):
        for v in (14,32): s.box(u,v,0,3,3,9,TEAK)
    s.box(105,11,9,25,26,3,WOOD)
    s.box(106,13,12,23,22,4,("#f1d4af","#c9a488","#dbb898"))
    for u in (110,117,124):
        s.line([(u,14,16),(u,34,16)],"#cda58e")
    s.face([(105,12,10),(129,12,10),(129,7,30),(105,7,30)],"#b3936e")
    for u in range(107,129,4):
        s.line([(u,12,12),(u,7,29)],"#dfbe87")
    for u in [104,130]:
        s.box(u,11,15,2,26,3,WOOD)
    s.plant(143,21,0,17,42)
    # Inlaid gravel mosaic at the common pet anchor.
    s.flat(56,52,53,52,.1,"#a8b69c")
    s.flat(58,54,49,48,.2,"#eadcba")
    for u,v in [(62,58),(100,58),(62,94),(100,94)]:
        s.face([(u,v-2,1),(u+2,v,1),(u,v+2,1),(u-2,v,1)],"#9dad8e")
    # Watering can with an arched handle, long spout and a sprinkle head.
    x,y=s.p(38,115,0)
    d.arc((x+1,y-16,x+13,y-5),220,90,fill="#628c87",width=2)
    d.polygon([(x-5,y-9),(x-10,y-15),(x-12,y-14),(x-7,y-4),
               (x-4,y-3)],fill="#7aa398")
    d.polygon([(x-6,y-10),(x+5,y-10),(x+7,y-2),(x+5,y),
               (x-6,y),(x-7,y-2)],fill="#8fb6a5",outline="#628b82")
    d.line((x-5,y-8,x+4,y-8),fill="#bad4ba")
    return s.img


def reading_room():
    s = Cottage()
    d = s.d
    d.rectangle((0,0,372,194), fill="#e6e5e3")
    for x,y in [(18,34),(45,19),(312,22),(345,44)]:
        cloud(d,x,y,1,"#f1eeea")
    s.flat(2,2,150,150,-7,"#cac6bf")
    s.box(0,0,-5,150,150,5,("#bf9a79","#9a7969","#876e63"))
    for v in range(0,150,10):
        s.flat(0,v,150,10,0,["#ccaa85","#d4b591","#c9a582"][v//10%3])
        s.line([(0,v,0),(150,v,0)],"#b69478")
        for u in range(8+(v//10*11)%38,150,38):
            s.line([(u,v,0),(u,v+10,0)],"#b18f76")
    for side,c in [("l","#abc1ba"),("r","#94aca9")]:
        s.back(side,0,0,150,55,c)
        s.back(side,0,0,150,16,"#a78670")
        for p in range(1,145,12):
            s.back(side,p,2,10,1,"#bea18b")
            s.back(side,p,3,1,10,"#bba18c")
            s.back(side,p+9,3,1,10,"#927966")
        s.back(side,0,14,150,3,"#876f61")
        s.back(side,0,17,150,1,"#d5b795")
        s.back(side,0,54,150,2,"#ae937c")
        s.back(side,148,0,2,56,"#a38d79")
    # Glowing night-window: violet sky, moon, a distant village and long curtains.
    for a,b,w,h,c in [(49,18,67,32,"#786d69"),(51,20,63,28,"#e1c3a1"),
                       (53,22,59,24,"#7e92ab"),(53,22,59,8,"#657d88"),
                       (53,22,59,3,"#526e70"),(59,34,6,6,"#ead9a2"),
                       (61,37,4,3,"#8396ac")]:
        s.back("l",a,b,w,h,c)
    for p in (57,75,91,107):
        s.back("l",p,26,6,5,"#61757d")
        s.back("l",p+2,28,1,2,"#dcca97")
    for p in (69,78,104): s.back("l",p,39+(p%4),1,1,"#f9e8b7")
    for p in [49,109]:
        for i in range(3):
            s.back("l",p+i*2,19+i*2,2,31-i*2,["#ad8e87","#c5a292","#9d827d"][i])
    s.back("l",80,21,2,26,"#d4b394")
    s.back("l",48,18,69,2,"#b28c72")
    # Desk lamp, two stacked journals and an open folio on an oak writing desk.
    for u in (8,28):
        for v in (46,100): s.box(u,v,0,3,3,19,TEAK)
    s.box(5,41,18,30,66,4,WOOD)
    s.box(6,80,8,25,21,9,TEAK)
    s.line([(30,86,13),(30,93,13)],"#dfbd93")
    s.box(10,49,22,11,7,2,TEAK)
    x,y=s.p(16,52,24)
    d.line([(x,y),(x-1,y-10),(x+4,y-17)],fill="#89745e",width=2)
    d.polygon([(x+1,y-18),(x+5,y-19),(x+11,y-13),(x+4,y-10)],
              fill="#d5ad72",outline="#9f805f")
    for v,z,col in [(91,22,"#81958c"),(92,24,"#b08073")]:
        s.box(13,v,z,10,9,2,(col,col,"#8a7867"))
    s.flat(17,65,13,8,22.5,"#f6e7c8")
    s.flat(17,73,13,8,23,"#ebd6b5")
    for u in [19,22,25]:
        s.line([(u,67,23),(u,71,23)],"#bca88a")
    # Tall bookcases and two rows of upright volumes across the right wall.
    palette=["#a0b1a0","#c69b85","#c6aa71","#9aaeb4","#d2b89c","#ac9091","#7f998e"]
    for start in (13,58):
        s.back("r",start,3,42,45,"#796d60")
        for z in (7,21,35):
            s.box(start,1,z-2,42,9,2,TEAK)
            for i in range(8):
                colour=palette[(i+z+start)%len(palette)]
                h=7+(i*5+z)%5
                u=start+2+i*5
                s.box(u,6,z,3,4,h,(colour,colour,"#8b7969"))
                s.line([(u,10,z+2),(u+2,10,z+2)],"#e0cba3")
        s.box(start-1,0,46,44,11,3,WOOD)
        for u in (start,start+40): s.box(u,1,2,2,9,44,TEAK)
    # Clock and a decorative ceramic jug on the end table.
    x,y=s.p(121,0,39)
    d.polygon([(x-7,y-5),(x,y-9),(x+7,y-5),(x+7,y+5),(x,y+9),(x-7,y+5)],
              fill="#a7856a",outline="#7d695c")
    d.ellipse((x-5,y-5,x+5,y+5),fill="#f3e1bb")
    d.line([(x,y-3),(x,y),(x+3,y+1)],fill="#726557")
    for u in (116,129):
        for v in (9,23): s.box(u,v,0,2,2,12,TEAK)
    s.box(112,6,12,22,22,3,WOOD)
    s.plant(122,14,15,9,8)
    # Low reading chair and displaced footrest across from the desk.
    red=("#cd9c89","#a67e73","#b68b7c")
    for u in (98,115):
        for v in (28,48): s.box(u,v,0,3,3,4,TEAK)
    s.box(95,25,4,26,29,5,TEAK)
    s.box(96,27,9,24,25,6,red)
    s.box(95,24,9,26,5,16,red)
    s.box(94,26,11,4,28,7,red)
    s.box(119,26,11,4,28,7,red)
    s.box(101,29,15,12,6,8,("#d1bea0","#b4a58c","#bfaf94"))
    for u in (99,114): s.box(u,65,0,2,2,4,TEAK)
    s.box(96,61,4,22,15,4,red)
    # Soft medallion rug. The middle remains clear for the pet.
    s.flat(46,58,65,58,.1,"#9f7d75")
    s.flat(48,60,61,54,.2,"#d2b79a")
    s.flat(50,62,57,50,.3,"#ae8c87")
    for u in range(54,106,5):
        for v in [65,109]:
            s.face([(u,v-2,1),(u+2,v,1),(u,v+2,1),(u-2,v,1)],"#dfc6a5")
    for u,v in [(58,73),(99,73),(58,103),(99,103),(79,88)]:
        s.face([(u,v-4,1),(u+4,v,1),(u,v+4,1),(u-4,v,1)],"#c3aba0")
        s.flat(u-1,v-1,2,2,1,"#e3c8a7")
    # Near the doorway, a basket of rolled papers and two floor cushions.
    s.box(16,120,0,12,14,8,("#b99671","#97785f","#a88867"))
    for j in range(3):
        x,y=s.p(19+j*2,123+j*2,7)
        d.line([(x,y),(x-2+j,y-5-j*2)],fill="#e6d3ae",width=2)
    s.box(120,95,0,14,14,3,("#b1bdb0","#8d9b91","#a3afa0"))
    return s.img


def hillside(d,w,h):
    d.polygon([(0,h*.58),(w*.18,h*.45),(w*.42,h*.60),(w*.65,h*.42),(w,h*.58),(w,h),(0,h)],fill="#a9bfa1")
    d.polygon([(0,h*.68),(w*.34,h*.56),(w*.69,h*.65),(w,h*.49),(w,h),(0,h)],fill="#bacc9e")


def illustrated_scenes(pet):
    portrait=Image.new("RGB",(112,112),"#e4e9cf")
    d=ImageDraw.Draw(portrait)
    d.rectangle((0,0,111,65),fill="#c7dfd6")
    cloud(d,5,17,1,"#f6f2d8");cloud(d,84,7,1,"#f5f1d7")
    hillside(d,112,112)
    for x,y in [(6,78),(16,66),(96,76),(105,64)]:
        sprig(d,x,y,12,x,("#749876","#8da674","#a5b582"))
    scaled=pet.resize((77,80),Image.Resampling.NEAREST)
    d.ellipse((22,94,91,103),fill="#9eae86")
    portrait.paste(scaled,(16,21),scaled)
    for x,y in [(7,97),(97,92),(16,82),(104,105),(83,106)]:
        daisy(d,x,y)
    save(portrait,"portrait")
    for idx,name in enumerate(["garden","picnic","window"]):
        im=Image.new("RGB",(142,94),["#c8ded6","#eed7bc","#ecd2b6"][idx])
        d=ImageDraw.Draw(im)
        if idx==0:
            cloud(d,16,11);cloud(d,89,13,1,"#f9efd9")
            hillside(d,142,94)
            for x in range(0,155,14):
                d.rectangle((x,43,x+3,66), fill="#dfcea5")
            d.rectangle((0,48,141,50),fill="#e5d4ad")
            rng=Random(42)
            for i in range(47):
                x=rng.randrange(142);y=rng.randrange(60,94)
                daisy(d,x,y,["#f8e8c5","#edb7a3","#f5db9c"][i%3])
            p=pet.resize((51,53),Image.Resampling.NEAREST)
            im.paste(p,(56,33),p)
        elif idx==1:
            d.rectangle((0,0,142,94), fill="#b7c49a")
            d.polygon([(5,94),(27,33),(126,27),(149,76),(94,97)],fill="#e6cda9")
            for i in range(4):
                d.line([(19-i*3,72+i*7),(139,58+i*6)],fill="#dba991",width=2)
            for i in range(8):
                d.line([(29+i*12,34-i),(4+i*17,94)],fill="#e4b6a0",width=2)
            d.arc((86,18,115,55),180,359,fill="#966e50",width=4)
            d.polygon([(79,36),(118,34),(114,65),(86,67)],fill="#ba8960",outline="#85654f")
            for yy in (41,47,53,59):
                d.line([(82,yy),(116,yy-2)],fill="#dfae78",width=2)
            for x in [85,92,99,106,113]: d.line([(x,37),(x,62)],fill="#c7996c")
            for x,y in [(89,34),(100,33),(109,34),(115,76)]:
                d.ellipse((x-4,y-5,x+5,y+3),fill="#bf7560")
                d.line([(x,y-5),(x+3,y-7)],fill="#628066")
            p=pet.resize((49,51),Image.Resampling.NEAREST)
            im.paste(p,(25,19),p)
            for x,y in [(13,14),(31,6),(131,19),(9,67)]: daisy(d,x,y)
        else:
            d.rectangle((9,5,132,73),fill="#b18a6e")
            d.rectangle((13,9,128,69),fill="#a8cdd2")
            cloud(d,33,17);cloud(d,88,29)
            d.polygon([(14,58),(42,39),(78,56),(102,41),(127,50),(127,69),(14,69)],fill="#9ab79b")
            d.rectangle((68,9,71,69),fill="#e6c7a7")
            d.rectangle((14,41,127,43),fill="#e6c7a7")
            for j in range(4):
                for x in [10+j*3,122-j*3]:
                    d.rectangle((x,6,x+2,55-j*8),fill=["#8aaea0","#aec5b1"][j%2])
            d.rectangle((4,69,136,74),fill="#d5aa81")
            p=pet.resize((53,55),Image.Resampling.NEAREST)
            im.paste(p,(42,38),p)
            d.polygon([(100,65),(122,65),(119,79),(104,79)],fill="#cc906e")
            sprig(d,111,66,18,3)
        save(im,"album-"+name)


def cat():
    im=Image.new("RGBA",(60,62))
    d=ImageDraw.Draw(im)
    coat="#cf966c"; bib="#f2dcc0"; stripe="#a37458"
    d.line([(40,51),(47,49),(52,42),(52,34),(49,30)],fill=INK,width=6)
    d.line([(40,51),(47,49),(51,42),(51,34),(49,30)],fill=coat,width=4)
    d.line((50,36,53,36),fill=stripe,width=2)
    d.polygon([(17,32),(32,28),(38,29),(43,35),(47,48),(45,55),
               (39,58),(17,58),(12,53),(12,44)],fill=coat,outline=INK)
    d.polygon([(19,34),(25,36),(32,34),(34,43),(29,47),(25,55),
               (19,55),(18,45)],fill=bib)
    for y in [39,44,49]:
        d.polygon([(40,y),(44,y+1),(44,y+3),(39,y+1)],fill=stripe)
    for x in [18,29]:
        d.polygon([(x,44),(x+2,47),(x+3,53),(x+5,55),(x+5,57),(x-3,57),(x-4,55),(x-1,51)],fill=bib)
        d.line((x-2,57,x+5,57),fill=INK)
    d.polygon([(9,24),(10,12),(11,5),(13,4),(21,10),(24,12),(32,12),
               (38,7),(43,5),(45,7),(44,18),(47,25),(46,30),(42,34),
               (34,38),(21,38),(15,35),(10,31),(8,28)],fill=coat,outline=INK)
    for pts in [[(12,8),(19,13),(12,16)],[(36,15),(42,9),(41,17)]]:
        d.polygon(pts,fill="#e5ac9a")
    for x in [22,27,32]:
        d.polygon([(x-1,13),(x+1,13),(x+1,17),(x,19)],fill=stripe)
    for x,y in [(17,24),(36,24)]:
        d.rectangle((x-2,y-1,x+2,y+1),fill=INK)
        d.rectangle((x-1,y-2,x+1,y+2),fill=INK)
        d.point((x-1,y-1),fill="#fff3d8")
    d.polygon([(16,29),(20,28),(26,31),(32,28),(38,29),(42,32),(34,36),(26,37),(19,35)],fill=bib)
    d.polygon([(24,29),(29,29),(27,32),(26,32)],fill="#906666")
    d.line([(27,32),(26,33),(23,33)],fill=INK);d.line((27,32,30,33),fill=INK)
    for y in [28,31]:
        d.line([(14,y+1),(5,y)],fill="#876b5a")
        d.line([(39,y+1),(47,y)],fill="#876b5a")
    d.line([(19,37),(24,39),(32,39),(38,37)],fill="#718e83",width=2)
    d.rectangle((27,40,30,43),fill="#c9a668")
    return im


def furniture():
    """Twelve equal 32px cells in reading order, with shared palette."""
    sheet=Image.new("RGBA",(128,96))
    for index in range(12):
        cell=Image.new("RGBA",(32,32))
        d=ImageDraw.Draw(cell)
        if index==0:
            d.polygon([(9,18),(23,18),(21,29),(12,29)],fill="#ce906c",outline="#966e58")
            d.rectangle((8,17,24,20),fill="#dda483")
            sprig(d,16,18,12,45)
        elif index==1:
            d.polygon([(6,17),(25,17),(29,25),(25,28),(7,28),(3,24)],fill="#7296a0",outline="#526b75")
            d.ellipse((5,13,26,22),fill="#d2e2d5",outline="#709394")
            d.ellipse((8,15,23,20),fill="#91bdc1")
            d.line((11,16,18,16), fill="#d9ebe2")
        elif index==2:
            d.ellipse((5,6,26,28),fill="#dfa07b",outline="#986e5c")
            d.polygon([(9,9),(13,8),(18,12),(20,16),(24,20),(26,21),(24,25),
                       (19,22),(16,18),(13,13)],fill="#ffe0aa")
            d.line([(8,13),(9,11),(12,10)],fill="#fff1cb",width=2)
        elif index==3:
            d.polygon([(2,17),(12,9),(20,9),(29,15),(30,18),(22,24),(14,27),
                       (3,22)], fill="#ce9a8e",outline="#9f796f")
            d.polygon([(3,17),(13,10),(20,10),(28,15),(26,17),(16,23),(12,22)],fill="#eed0ae")
            d.line([(7,17),(13,13),(19,13),(24,15)],fill="#f6ddbf")
        elif index==4:
            d.ellipse((8,25,23,29),fill="#a17d62")
            d.rectangle((15,13,17,26),fill="#a18368")
            d.polygon([(11,3),(21,3),(26,14),(25,16),(6,16),(5,14)],fill="#eac586",outline="#a78062")
            d.line((8,13,23,13),fill="#f6dba0")
        elif index==5:
            for x in [8,19]: d.ellipse((x,4,x+6,10),fill="#bb8768",outline="#896650")
            d.ellipse((8,7,25,20),fill="#d3a17c",outline="#996e57")
            for x in [9,20]: d.ellipse((x-2,23,x+5,28),fill="#bc886b",outline="#936d5a")
            d.ellipse((9,17,23,27),fill="#d3a17c")
            d.ellipse((13,19,19,25),fill="#eed0ac")
            d.ellipse((13,13,19,17),fill="#edd0ad")
            for x in [12,20]: d.point((x,11),fill=INK)
            d.line((15,14,17,14),fill=INK)
        elif index==6:
            d.arc((7,4,24,23),180,359,fill="#99795e",width=3)
            d.polygon([(3,14),(28,13),(26,26),(8,29)],fill="#c39769",outline="#937153")
            for y in [17,20,23,26]: d.line([(7,y),(26,y-2)],fill="#e4bd86")
            for x in [9,14,19,24]: d.line([(x,15),(x+1,25)],fill="#ac815f")
        elif index==7:
            for x,y,c in [(3,19,"#b78c78"),(6,15,"#749594"),(4,12,"#9caf92")]:
                d.polygon([(x,y),(x+13,y-5),(x+23,y),(x+23,y+3),
                           (x+10,y+8),(x,y+4)],fill=c,outline="#79786a")
                d.line([(x+11,y+5),(x+21,y+1)],fill="#f4e2bd")
        elif index==8:
            d.polygon([(13,16),(19,16),(19,21),(22,26),(20,29),(11,29),(10,26),(13,21)],
                      fill="#8fb1ac",outline="#688e8c")
            for x,y,c in [(10,8,"#e4ac91"),(17,5,"#f1d99b"),(22,11,"#d99f93")]:
                d.line([(16,18),(x,y)],fill="#718f71");daisy(d,x,y,c)
        elif index==9:
            for x,y in [(6,17),(24,16),(16,20)]:
                d.rectangle((x,y,x+2,y+8),fill="#98715b")
            d.polygon([(3,13),(15,7),(28,12),(28,16),(16,21),(3,17)],fill="#ba8b68",outline="#926e58")
            d.polygon([(4,13),(15,8),(27,12),(15,17)],fill="#e4b783")
        elif index==10:
            d.ellipse((5,4,26,25),fill="#9a795f",outline="#7e6657")
            d.ellipse((8,7,23,22),fill="#f5e7c9")
            for x,y in [(15,8),(21,14),(15,20),(9,14)]: d.point((x,y),fill="#8b806b")
            d.line([(15,9),(15,15),(19,17)],fill=INK)
            for x in (8,21): d.line((x,23,x-1,27),fill="#92735c",width=2)
        else:
            d.rectangle((5,13,26,28),fill="#c58f80",outline="#986f66")
            d.rectangle((4,10,27,15),fill="#dfa998",outline="#a57b6c")
            d.rectangle((14,11,17,27),fill="#ead0a1")
            d.polygon([(15,11),(9,8),(9,5),(12,5),(16,9),(20,4),(23,5),
                       (23,8),(17,11)],fill="#eed5a4",outline="#b49c76")
        sheet.paste(cell,(index%4*32,index//4*32))
    return sheet


if __name__ == "__main__":
    character=dog()
    save(character,"pet")
    save(Cottage().make(),"room")
    save(greenhouse(),"room-garden")
    save(reading_room(),"room-study")
    illustrated_scenes(character)
    save(cat(),"cat")
    save(furniture(),"items")
