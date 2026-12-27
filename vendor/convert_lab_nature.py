"""Convert CC0 Quaternius creator-published free FBX assets from official archives to compact ABSENT v/f.
Run blender -b --python convert_lab_nature.py -- /path/to/source /path/to/lab-nature-v1.js
Each asset normalized to exact native unit footprint: x/z -0.5..0.5, vertical 0..1.
"""
import bpy,bmesh,sys,json,hashlib,pathlib
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:]
src=pathlib.Path(src)
spec={
 'vent':('source/Modular SciFi MegaKit[Standard]/FBX/Props/Prop_Vent_Small.fbx','d0921cbf2a6367e3e44dec017224b4818b6c6a236148708429d33813d08aa8cb',[256,128,12],[0x68716f,0x56615f,0x252c2b]),
 'light':('source/Modular SciFi MegaKit[Standard]/FBX/Props/Prop_Light_Wide.fbx','b41e931166c1f5bdc08bd6b9b2ae73a85b853bb5735363c2ea269902df6d8c2b',[256,128],[0x65726d,0xc6c8b4]),
 'mossRock':('nature/FBX/Rock_Moss_4.fbx','4fc4229e3d58435c42b6981aa4368defcfc452db6907f755d2d534be204306b7',[80,30],[0x6e736b,0x5d754e]),
 'mossLog':('nature/FBX/WoodLog_Moss.fbx','5a18bfd817959e886d0e781efd8c2134801a70c45a86fa000df34b8c09b2a1cf',[108,26,60,48,32],[0x6c4935,0x577345,0x996841,0xb09576,0x35523a]),
 'mossStump':('nature/FBX/TreeStump_Moss.fbx','53197f0637f5729af6f6cc4f20125b0575bdf8fa53ed21106430a80de0b35dec',[72,0,22],[0x6c4935,0xa08052,0x526d3d])
}
light=Vector((-.42,.65,.64)).normalized()

def asset(name,source,checksum,budgets,colors):
 f=src/source
 assert hashlib.sha256(f.read_bytes()).hexdigest()==checksum,f
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.fbx(filepath=str(f.absolute()))
 ob=next(o for o in bpy.data.objects if o.type=='MESH' and o.data.materials)
 # Fit source axes to the game coordinates.
 def aligned(p):
  x,y,z=p
  return (x,z,y) if name=='vent' else (x,-z,y) if name=='light' else (x,y,z)
 vs=[aligned(ob.matrix_world@v.co) for v in ob.data.vertices]
 lo=[min(v[k] for v in vs) for k in range(3)];hi=[max(v[k] for v in vs) for k in range(3)]
 norm=lambda p:tuple((p[k]-lo[k])/(hi[k]-lo[k])-(.5 if k<2 else 0) for k in range(3))
 dst=[];faces=[];lookup={}
 for i,target in enumerate(budgets):
  ps=[p for p in ob.data.polygons if p.material_index==i]
  if not ps: continue
  ids=sorted({j for p in ps for j in p.vertices});ix={j:k for k,j in enumerate(ids)}
  m=bpy.data.meshes.new(name+'_'+str(i))
  m.from_pydata([norm(vs[j]) for j in ids],[],[[ix[j] for j in p.vertices] for p in ps]);m.update()
  a=bpy.data.objects.new(m.name,m);bpy.context.collection.objects.link(a)
  for old in bpy.context.selected_objects:old.select_set(False)
  bpy.context.view_layer.objects.active=a;a.select_set(True)
  bm=bmesh.new();bm.from_mesh(m);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0001)
  bmesh.ops.triangulate(bm,faces=list(bm.faces));bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
  mod=a.modifiers.new('Mobile triangle budget','DECIMATE');mod.ratio=min(1,target/len(m.polygons));mod.use_collapse_triangulate=True
  bpy.ops.object.modifier_apply(modifier=mod.name);m=a.data;m.update()
  for poly in m.polygons:
   assert len(poly.vertices)==3
   ix=[]
   for j in poly.vertices:
    p=tuple(round(max(-.5,min(.5,x)),4) if k<2 else round(max(0,min(1,x)),4) for k,x in enumerate(m.vertices[j].co))
    if p not in lookup:lookup[p]=len(dst);dst.append(p)
    ix.append(lookup[p])
   if len(set(ix))<3:continue
   # Modest baked lighting keeps bevels legible in the color-only WebGL renderer.
   fade=.76+.19*max(-.30,poly.normal.dot(light))+.045*max(0,poly.normal.z)
   c=colors[i];rgb=[min(255,round(((c>>sh)&255)*fade)) for sh in [16,8,0]]
   faces.append([*ix,(rgb[0]<<16)|(rgb[1]<<8)|rgb[2]])
 print(name,len(dst),'vertices',len(faces),'triangles',[(min(p[k] for p in dst),max(p[k] for p in dst)) for k in range(3)])
 assert len(dst)>5 and len(faces)<=sum(budgets) and all(0<=k<len(dst) for f in faces for k in f[:3])
 return {'v':dst,'f':faces}
data={n:asset(n,*s) for n,s in spec.items()}
open(out,'w').write('/* Quaternius Modular SciFi MegaKit Standard and Ultimate Nature Pack CC0, simplified. See LAB_NATURE_NOTICES.txt. */\nconst ABSENTLabNature='+json.dumps(data,separators=(',',':'))+';\n')
open(out+'.json','w').write(json.dumps(data))
