"""Build selected local icon markup from pinned source files, not a runtime dependency."""
import sys, json, xml.etree.ElementTree as ET
from pathlib import Path
lucide,game,out=map(Path,sys.argv[1:])
allowed={'path','rect','circle','line','polyline','polygon','ellipse'}
def body(file,fill=False):
    root=ET.parse(file).getroot()
    items=[]
    for node in root:
        tag=node.tag.split('}')[-1]
        if tag not in allowed: continue
        if fill and node.attrib.get('fill')!='#fff': continue
        attrs={k:v for k,v in node.attrib.items() if k in {'d','x','y','x1','x2','y1','y2','rx','ry','r','cx','cy','width','height','points'}}
        items.append('<'+tag+''.join(' '+k+'="'+v+'"' for k,v in attrs.items())+'/>')
    return ''.join(items)
icons={k:body(lucide/(v+'.svg')) for k,v in {'Back':'backpack','axe':'axe','hammer':'hammer','Torso':'shirt','Feet':'footprints','Care':'bandage','Water':'droplet','Materials':'package'}.items()}
filled={'food':body(game/'opened-food-can.svg',True),'kits':body(game/'first-aid-kit.svg',True)}
out.write_text('const ABSENTUI='+json.dumps({'icons':icons,'filled':filled},separators=(',',':'))+';\n')
