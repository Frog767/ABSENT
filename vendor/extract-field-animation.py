import json,struct,numpy as np,math
import sys
b=open(sys.argv[1],'rb').read();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);chunk=b[28+n:]
nodes=g['nodes'];parent={}
for i,node in enumerate(nodes):
 for c in node.get('children',[]):parent[c]=i
def acc(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];width={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];assert a['componentType']==5126
 return np.frombuffer(chunk,dtype='<f4',count=a['count']*width,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,width)
def quat(q):
 x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*y*y-2*z*z,2*x*y-2*w*z,2*x*z+2*w*y],[2*x*y+2*w*z,1-2*x*x-2*z*z,2*y*z-2*w*x],[2*x*z-2*w*y,2*y*z+2*w*x,1-2*x*x-2*y*y]])
def sample(name,N=32):
 a=next(x for x in g['animations'] if x['name']==name)
 tracks={}
 for c in a['channels']:
  s=a['samplers'][c['sampler']];tracks[c['target']['node'],c['target']['path']]=(acc(s['input']).ravel(),acc(s['output']))
 duration=max(t[-1] for t,v in tracks.values())
 rs=[]
 for step in range(N):
  time=duration*step/N;world={}
  def mat(i):
   if i in world:return world[i]
   node=nodes[i];p={}
   for key,default in [('translation',[0,0,0]),('rotation',[0,0,0,1]),('scale',[1,1,1])]:
    if (i,key) in tracks:
     ts,vs=tracks[i,key];j=max(0,min(len(ts)-2,np.searchsorted(ts,time)-1))
     if len(ts)==1:val=vs[0]
     else:
      t=np.clip((time-ts[j])/(ts[j+1]-ts[j]),0,1);q,r=vs[j],vs[j+1]
      if key=='rotation' and np.dot(q,r)<0:r=-r
      val=q*(1-t)+r*t
     p[key]=val
    else:p[key]=np.array(node.get(key,default))
   m=np.eye(4);m[:3,:3]=quat(p['rotation'])@np.diag(p['scale']);m[:3,3]=p['translation']
   world[i]=mat(parent[i])@m if i in parent else m
   return world[i]
  rs.append({nodes[i]['name']:mat(i)[:3,3] for i in [63,55,60,22,46,24,48]})
 return rs

walk=sample('Zombie_Walk_Fwd_Loop')
garden=sample('Farm_Watering')
feet=[]
for name in ['foot_r','foot_l']:
 vv=np.array([x[name] for x in walk]);z=(vv[:,2]-np.mean(vv[:,2]))*-.85;y=(vv[:,1]-np.min(vv[:,1]))*.8
 feet.append([[round(float(a),4),round(float(b),4)] for a,b in zip(z,y)])
hands=[]
for hand,arm in [('hand_r','upperarm_r'),('hand_l','upperarm_l')]:
 vv=np.array([x[hand]-x[arm] for x in garden])
 hands.append([[round(float(x*.88),4),round(float(-z*.88),4),round(float(y*.88),4)] for x,y,z in vv])
from PIL import Image
raw=Image.open(sys.argv[2]).convert('L').resize((64,64),Image.Resampling.LANCZOS).tobytes()
print('// Derived CC0 assets: see FIELD_ASSET_NOTICES.txt. No source textures or animation models required at runtime.\nconst ABSENTArt=Object.freeze('+json.dumps({'forestHex':raw.hex(),'feet':feet,'watering':hands},separators=(',',':'))+');')
