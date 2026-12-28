import json, shutil, glob
from lib import *
from hero import anims
from art import *
from env import *
from render import render

manifest={'sheets':[],'images':[],'svg':[]}
def S(key,path,fw,fh,frames,rate=0,repeat=-1,anim=None,cols=None):
    sheet(path,fw,fh,frames,cols)
    manifest['sheets'].append(dict(key=key,path=path,frameWidth=fw,frameHeight=fh,frames=len(frames),columns=cols or len(frames),anim=anim or (key if rate else None),frameRate=rate,repeat=repeat))
def I(key,path,w,h,body):
    png(path,w,h,body); manifest['images'].append(dict(key=key,path=path,width=w,height=h))
# hero
A=anims(); RATE={'idle':(6,-1),'run':(12,-1),'jump':(10,0),'fall':(6,-1),'shoot':(14,0),'dash':(16,0),'hurt':(8,0),'victory':(8,-1),'defeat':(6,0)}
atlas={}; allf=[]
for r,(n,fr) in enumerate(A.items()):
    S(f'hero-{n}',f'characters/hero/hero-{n}.png',96,96,fr,*RATE[n])
    for i,f in enumerate(fr):
        atlas[f'{n}_{i}']={'frame':{'x':i*96,'y':r*96,'w':96,'h':96},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':96,'h':96},'sourceSize':{'w':96,'h':96}}
png('characters/hero/hero-atlas.png',768,864,''.join(f'<svg x="{i*96}" y="{r*96}" width="96" height="96" viewBox="0 0 96 96">{f}</svg>' for r,fr in enumerate(A.values()) for i,f in enumerate(fr)))
write('characters/hero/hero-atlas.json',json.dumps({'frames':atlas,'meta':{'image':'hero-atlas.png','size':{'w':768,'h':864},'scale':'1'}},indent=1))
# germs
GR={'idle':(6,-1),'move':(10,-1),'attack':(10,0),'defeat':(12,0)}
for g in GERMS:
    for n,fr in germ_anims(g).items(): S(f'germ-{g}-{n}',f'characters/germs/germ-{g}/germ-{g}-{n}.png',96,96,fr,*GR[n])
# effects
for k,(w,h,fr,rate) in fx().items():
    name=k.split('/')[1]; loop=-1 if name in ('projectile','trail','victory-sparkle') else 0
    S(name,f'effects/{k}.png',w,h,fr,rate,loop)
# items
for n,b in ITEMS.items():
    I(f'item-{n}',f'items/{n}.png',64,64,b)
    S(f'item-{n}-float',f'items/{n}-float.png',64,64,[G(b,f'translate(32 {32+dy}) scale(.9) translate(-32 -32)') for dy in (0,-2,-3,-1)],6)
# tileset
cols=8; rows=len(TILES)//cols
def tile(i,x,y): return f'<svg x="{x}" y="{y}" width="32" height="32" viewBox="0 0 32 32">{TILES[i][1]}</svg>'
I('tiles','environments/tilesets/community-tiles.png',256,rows*32,''.join(tile(i,i%8*32,i//8*32) for i in range(len(TILES))))
tm={'tileWidth':32,'tileHeight':32,'columns':8,'rows':rows,'margin':0,'spacing':0,'tiles':[dict(index=i,name=n,row=i//8,column=i%8,collision=c) for i,(n,_,c) in enumerate(TILES)]}
write('metadata/tileset-metadata.json',json.dumps(tm,indent=1))
# level contoh 3200 x 544
ix={n:i for i,(n,_,_) in enumerate(TILES)}; W,H=100,17
ground=[[-1]*W for _ in range(H)]; deco=[[-1]*W for _ in range(H)]
def block(x0,x1,top,kind):
    for x in range(x0,x1+1):
        side='_left' if x==x0 else '_right' if x==x1 else ''
        ground[top][x]=ix[('roof_top' if kind=='roof' else 'grass_top')+side]
        for y in range(top+1,H): ground[y][x]=ix[('roof_fill' if kind=='roof' else 'soil')+(side if side else ('' if kind=='roof' else '_fill'))]
block(0,27,14,'grass'); block(31,56,13,'roof'); block(60,74,14,'grass'); block(78,99,12,'roof')
for x0,n,y in [(11,4,11),(19,3,9),(28,3,11),(42,5,9),(57,3,10),(66,4,10),(75,3,9)]:
    for k in range(n): ground[y][x0+k]=ix['platform_left' if k==0 else 'platform_right' if k==n-1 else 'platform_mid']
def put(x,y,n): deco[y][x]=ix[n]
for x,n in [(3,'bush'),(7,'bench_left'),(8,'bench_right'),(16,'plant_pot'),(24,'bush'),(34,'vent_grille'),(52,'plant_pot'),(63,'bush'),(72,'bush'),(82,'vent_grille')]:
    y=next(y for y in range(H) if ground[y][x]>=0 and TILES[ground[y][x]][2]=='solid'); put(x,y-1,n)
for x in range(45,51): put(x,12,'railing')
for x,y in [(22,13),(38,12),(69,13)]: put(x,y,'lamp_post'); put(x,y-1,'lamp_top')
def layer(n,d,i): return dict(id=i,name=n,type='tilelayer',width=W,height=H,x=0,y=0,opacity=1,visible=True,data=[v+1 for r in d for v in r])
level=dict(type='map',version='1.10',orientation='orthogonal',renderorder='right-down',infinite=False,width=W,height=H,tilewidth=32,tileheight=32,nextlayerid=3,nextobjectid=1,
  layers=[layer('decoration',deco,1),layer('ground',ground,2)],
  tilesets=[dict(firstgid=1,name='community-tiles',image='community-tiles.png',imagewidth=256,imageheight=rows*32,tilewidth=32,tileheight=32,tilecount=len(TILES),columns=8,margin=0,spacing=0,
     tiles=[dict(id=i,properties=[dict(name=c,type='bool',value=True)]) for i,(_,_,c) in enumerate(TILES) if c!='none'])])
write('environments/tilesets/level-example.json',json.dumps(level))
# backgrounds
for k,f,b in [('bg-sky','01-sky',bg_sky()),('bg-city','02-city',bg_city()),('bg-front','03-foreground',bg_front())]:
    I(k,f'environments/backgrounds/{f}.png',BW,BH,b)
# struktur & props
S('checkpoint-structure','environments/props/checkpoint-structure.png',96,128,[checkpoint_struct(0),checkpoint_struct(1)])
S('exit-gate','environments/props/exit-gate.png',128,160,[gate(0),gate(1)])
S('vent-fan','environments/props/ventilation-fan-spin.png',64,64,[fan(i*22.5) for i in range(4)],12)
S('airflow','environments/props/airflow.png',96,64,[airflow(i) for i in range(4)],8)
for n,(w,h,b) in PROPS.items(): I(f'prop-{n}',f'environments/props/{n}.png',w,h,b)
for i,s in enumerate([1,.8,.6]): I(f'cloud-{i+1}',f'environments/props/cloud-{i+1}.png',int(112*s),int(60*s),cloud(s))
for i,(w,h,c) in enumerate([(128,192,'#FDE68A'),(160,224,'#BAE6FD'),(112,160,'#A7F3D0')]): I(f'building-{i+1}',f'environments/props/building-{i+1}.png',w,h,house(w,h,c,i+1))
# ui
for n,b in UI.items():
    folder='icons' if n.startswith('arrow') or n in('jump','shoot','dash') else 'hud'
    I(f'ui-{n}',f'ui/{folder}/{n}.png',64,64,b); write(f'ui/{folder}/{n}.svg',doc(64,64,b)); manifest['svg'].append(f'ui/{folder}/{n}.svg')
for n,b,w,h in [('energy-frame',R(1.5,1.5,189,29,'#1E293B',10,NAVY,3)+R(4,4,184,24,'#334155',7,SLATE,0),192,32),('energy-fill',R(0,0,184,24,YEL,7,YEL,0)+R(5,4,174,6,YELL,3,YELL,0),184,24)]:
    I(f'ui-{n}',f'ui/hud/{n}.png',w,h,b); write(f'ui/hud/{n}.svg',doc(w,h,b))
for n,b in BUTTONS.items(): I(f'button-{n}',f'ui/buttons/button-{n}.png',192,64,b); write(f'ui/buttons/button-{n}.svg',doc(192,64,b))
# metadata animasi
def meta(pref): return [dict(s,frameOrder=list(range(s['frames']))) for s in manifest['sheets'] if s['key'].startswith(pref)]
write('metadata/hero-animations.json',json.dumps({'frameWidth':96,'frameHeight':96,'facing':'right','groundLineY':91,'animations':meta('hero-')},indent=1))
write('metadata/enemy-animations.json',json.dumps({'frameWidth':96,'frameHeight':96,'facing':'left','animations':meta('germ-')},indent=1))
write('metadata/asset-manifest.json',json.dumps(manifest,indent=1))
render(JOBS)
