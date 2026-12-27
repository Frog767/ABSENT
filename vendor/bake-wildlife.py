"""Bake exact Quaternius rigged source GLB to ABSENT native geometry and periodic motion.
Usage: blender -b -t 1 --python bake.py -- deer-source.glb deer
       blender -b -t 1 --python bake.py -- fish-source.glb fish
"""
import bpy,sys,json,math,struct,base64,hashlib,os
import numpy as np
src,name=sys.argv[sys.argv.index('--')+1:]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=src)
target='Deer' if name=='deer' else 'Fish'
o=bpy.data.objects[target]
rig=next(x for x in bpy.context.scene.objects if x.type=='ARMATURE')
scene=bpy.context.scene
ad=rig.animation_data
ad.use_nla=False
for track in ad.nla_tracks:track.mute=True
def action(prefix):
 candidates=[a for a in bpy.data.actions if a.name.startswith(prefix)]
 assert len(candidates)==1,[(a.name,a.frame_range[:]) for a in candidates]
 return candidates[0]
idle=action('Idle_AnimalArmature') if name=='deer' else action('Armature|Swim_Armature')
motion=action('Walk_AnimalArmature') if name=='deer' else idle
def evalmesh(a,frame,faces=False):
 ad.action=a
 # Blender 4.3 glTF importer creates one action slot per armature.
 if hasattr(ad,'action_slot') and getattr(a,'slots',None): ad.action_slot=a.slots[0]
 fi=math.floor(frame)
 scene.frame_set(fi,subframe=frame-fi)
 bpy.context.view_layer.update()
 dep=bpy.context.evaluated_depsgraph_get(); obj=o.evaluated_get(dep);m=obj.to_mesh()
 verts=np.array([tuple(obj.matrix_world @ v.co) for v in m.vertices])
 # glTF Y-up to ABSENT's [x,z,height] via Blender's Z-up world.
 verts=np.array([(x,-y,z) for x,y,z in verts])
 if faces:
  m.calc_loop_triangles()
  def color(mat):
   # Blender base-color node uses linear RGB; ABSENT uses 8-bit display-style values.
   c=next((n.inputs['Base Color'].default_value[:] for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),mat.diffuse_color[:]) if mat and mat.use_nodes else mat.diffuse_color[:]
   def srgb(v):return 12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055
   r,g,b=[max(0,min(255,round(255*srgb(x)))) for x in c[:3]]
   return (r<<16)|(g<<8)|b
  cols=[color(x) for x in m.materials]
  triangles=[(*tuple(int(i) for i in t.vertices),cols[t.material_index]) for t in m.loop_triangles]
  obj.to_mesh_clear()
  return verts,triangles
 obj.to_mesh_clear()
 return verts
static,triangles=evalmesh(idle,idle.frame_range[0],True)
f0,f1=motion.frame_range
n=6
frames=[evalmesh(motion,f0+(f1-f0)*i/n) for i in range(n)]
print('source vertex count',len(static),'faces',len(triangles),'static world bounds',static.min(axis=0),static.max(axis=0),'actions',idle.name,motion.name)
# Normalize to one largest static span, center horizontal and ground at min height.
low,high=static.min(axis=0),static.max(axis=0);span=max(high-low)
center=(high+low)/2;center[2]=low[2]
allq=np.rint((np.stack([static,*frames])-center)/span*10000).astype(np.int32)
assert allq.min()>=-32768 and allq.max()<=32767
# Weld vertices that are coincident in EVERY selected pose, so skin seams cannot split.
keymap={};lookup=[];unique=[]
for v in range(len(static)):
 key=tuple(int(k) for k in allq[:,v,:].ravel())
 if key not in keymap:keymap[key]=len(unique);unique.append(v)
 lookup.append(keymap[key])
qs=allq[:,unique,:].astype('<i2')
faces=[]
for a,b,c,k in triangles:
 fa,fb,fc=[lookup[i] for i in (a,b,c)]
 if len({fa,fb,fc})==3:faces.append([fa,fb,fc,k])
assert len(unique)>10 and len(faces)>10 and np.any(qs[1]!=qs[2])
prop={'v':(qs[0].astype(np.float64)/10000).tolist(),'f':faces}
motionOut={'count':n,'vertices':len(unique),'scale':0.0001,'period':round((f1-f0)/scene.render.fps,5),'framesB64':base64.b64encode(qs[1:].tobytes()).decode()}
for fn,data in [(name+'-prop.json',prop),(name+'-motion.json',motionOut)]:
 with open(fn,'w') as f:json.dump(data,f,separators=(',',':'))
 print(fn,os.stat(fn).st_size,'bytes SHA256',hashlib.sha256(open(fn,'rb').read()).hexdigest())
print('baked',len(unique),'vertices',len(faces),'triangles',n,'frames','period',motionOut['period'],'peak frame delta',np.abs(qs[2].astype(np.int32)-qs[1].astype(np.int32)).max()/10000,'pose bounds',np.asarray(prop['v']).min(axis=0),np.asarray(prop['v']).max(axis=0))
