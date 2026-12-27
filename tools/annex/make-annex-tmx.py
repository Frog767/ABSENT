"""Author original, editable Tiled TMX and its simple tileset swatches.
This is geometry/metadata only for an isolated fictional maintenance annex.
"""
from pathlib import Path
from PIL import Image,ImageDraw
from xml.etree.ElementTree import Element,SubElement,ElementTree,indent
rows=[
 '#############',
 '#....#......#',
 '#....#......#',
 '#....#......#',
 '###D###D#####',
 '#...........#',
 '###D###D#####',
 '#....#......#',
 '#....#......#',
 '#....#......#',
 '#############',
]
w,h=len(rows[0]),len(rows);T=32
assert all(len(s)==w for s in rows)
im=Image.new('RGB',(T*3,T))
d=ImageDraw.Draw(im)
for i,(c,edge) in enumerate([('#343a37','#60665f'),('#8d9287','#777c72'),('#ad9368','#dcc28c')]):
 x=i*T;d.rectangle((x,0,x+T-1,T-1),fill=c);d.rectangle((x+1,1,x+T-2,T-2),outline=edge,width=1)
 if i==0:
  for y in (12,23):d.line((x+1,y,x+T-2,y),fill=edge,width=1)
 elif i==2:
  d.rectangle((x+10,2,x+21,T-3),outline=edge,width=2)
im.save('annex-swatches.png')
m=Element('map',{'version':'1.10','tiledversion':'1.11.0','orientation':'orthogonal','renderorder':'right-down','width':str(w),'height':str(h),'tilewidth':str(T),'tileheight':str(T),'infinite':'0','nextlayerid':'3','nextobjectid':'8'})
ts=SubElement(m,'tileset',{'firstgid':'1','name':'Annex structure','tilewidth':str(T),'tileheight':str(T),'tilecount':'3','columns':'3'})
SubElement(ts,'image',{'source':'annex-swatches.png','width':str(T*3),'height':str(T)})
for i,(klass,walkable) in enumerate([('Wall',False),('Floor',True),('OpenPassage',True)]):
 tile=SubElement(ts,'tile',{'id':str(i),'type':klass})
 p=SubElement(tile,'properties');SubElement(p,'property',{'name':'walkable','type':'bool','value':str(walkable).lower()})
la=SubElement(m,'layer',{'id':'1','name':'Structure','width':str(w),'height':str(h)})
da=SubElement(la,'data',{'encoding':'csv'})
gids={'#':1,'.':2,'D':3}
da.text='\n'+',\n'.join(','.join(str(gids[c])for c in r)for r in rows)+'\n'
og=SubElement(m,'objectgroup',{'id':'2','name':'Access and district seeds'})
anchors=[
 ('entry','Access',1,5,'Return to the existing county stop by this marked entry'),
 ('service-end','Access',11,5,'Sealed service corridor end; no one-way exit'),
 ('West Stores','District',2,2,'salvage'),
 ('Pump Controls','District',9,2,'utility'),
 ('South Lockers','District',2,8,'cloth'),
 ('Workshop','District',9,8,'tools'),
 ('Service Corridor','District',6,5,'transit')
]
for i,(name,kind,x,y,tag)in enumerate(anchors,1):
 o=SubElement(og,'object',{'id':str(i),'name':name,'type':kind,'x':str(x*T+T/2),'y':str(y*T+T/2)})
 SubElement(o,'point')
 p=SubElement(o,'properties');SubElement(p,'property',{'name':'tag','value':tag})
indent(m)
ElementTree(m).write('annex.tmx',encoding='UTF-8',xml_declaration=True)
