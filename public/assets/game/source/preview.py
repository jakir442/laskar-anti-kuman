import json, glob
from PIL import Image, ImageDraw
from lib import OUT
def L(p): return Image.open(f'{OUT}/{p}').convert('RGBA')
tiles=L('environments/tilesets/community-tiles.png'); lv=json.load(open(f'{OUT}/environments/tilesets/level-example.json'))
world=Image.new('RGBA',(3200,544))
for f in ['01-sky','02-city']:
    b=L(f'environments/backgrounds/{f}.png')
    for x in range(0,3200,1280): world.alpha_composite(b,(x,0))
for layer in lv['layers']:
    for i,g in enumerate(layer['data']):
        if g: j=g-1; world.alpha_composite(tiles.crop((j%8*32,j//8*32,j%8*32+32,j//8*32+32)),(i%100*32,i//100*32))
def put(p,x,y,f=0,w=96,h=96): world.alpha_composite(L(p).crop((f*w,0,f*w+w,h)),(x,y))
put('characters/hero/hero-shoot.png',150,448-91,2); put('effects/projectile/projectile.png',270,400,0,32,32)
for n,x,y in [('small',420,320),('spiky',700,260),('armored',1180,416-91),('fast',600,370)]: put(f'characters/germs/germ-{n}/germ-{n}-idle.png',x,y)
put('items/health.png',370,290,0,64,64); put('items/knowledge-token.png',930,260,0,64,64)
put('environments/props/checkpoint-structure.png',1560,416-124,1,96,128); put('environments/props/exit-gate.png',3040,384-156,0,128,160)
fr=L('environments/backgrounds/03-foreground.png')
for x in range(0,3200,1280): world.alpha_composite(fr,(x,0))
world.save(f'{OUT}/examples/level-preview.png')
world.crop((0,0,1600,544)).save('/tmp/lv.png')
# lembar kontak
files=sorted(glob.glob(f'{OUT}/**/*.png',recursive=True))
files=[f for f in files if not any(k in f for k in ('characters/hero','backgrounds','preview'))]
sheet=Image.new('RGBA',(1600,2600),'#cbd5e1'); x=y=8; rowh=0
for f in files:
    im=Image.open(f).convert('RGBA'); im.thumbnail((780,300))
    if x+im.width>1592: x=8; y+=rowh+8; rowh=0
    sheet.alpha_composite(im,(x,y)); x+=im.width+8; rowh=max(rowh,im.height)
sheet.crop((0,0,1600,y+rowh+8)).save('/tmp/all.png')
