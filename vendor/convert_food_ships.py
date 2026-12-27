"""Convert CC0 Quaternius creator-published GLBs to compact ABSENT v/f.
Run blender -b --python convert_food_ships.py -- /path/to/source /path/to/food-ships-v1.js
Each asset normalized to exact native unit footprint: x/z -0.5..0.5, vertical 0..1.
"""
import bpy,bmesh,sys,json,hashlib,pathlib
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:]
src=pathlib.Path(src)
spec={
 'bread':('f8b2f48646f5f4b53f16c40e18a7746679736f7036d4b5f8bf674c2f7485fb66',[64,76],[0xb8996d,0x8e5c35]),
 'apple':('2cebdcc6879dbe37849de87b40a54f2bbc79dedc7b0e87d9548d3422ed25878a',[24,8,8],[0x8f9e49,0x695134,0x435833]),
 'boat':('59ba73e0fcd45ebd7181700bcbfb6ff0715e86a663c80a49e07161feecf9c87d',[62,110],[0x6b5040,0x976f53])
}
light=Vector((-.42,.65,.64)).normalized()

def asset(name,checksum,budgets,colors):
 f=src/(name+'.glb')
 assert hashlib.sha256(f.read_bytes()).hexdigest()==checksum,f
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 bpy.ops.import_scene.gltf(filepath=str(f))
 ob=next(o for o in bpy.data.objects if o.type=='MESH' and o.data.materials)
 # Fit source axes to the game coordinates.
 def aligned(p):
  x,y,z=p
  return (x,y,z)
 vs=[aligned(ob.matrix_world@v.co) for v in ob.data.vertices]
 lo=[min(v[k] for v in vs) for k in range(3)];hi=[max(v[k] for v in vs) for k in range(3)]
 norm=lambda p:tuple((p[k]-lo[k])/(hi[k]-lo[k])-(.5 if k<2 else 0) for k in range(3))
 dst=[];faces=[];lookup={}
 for i,target in enumerate(budgets):
  ps=[p for p in ob.data.polygons if p.material_index==i]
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
open(out,'w').write('/* Quaternius Ultimate Food and Ships Pack CC0, simplified. See FOOD_SHIPS_NOTICES.txt. */\nconst ABSENTFoodShips='+json.dumps(data,separators=(',',':'))+';\n')
open(out+'.json','w').write(json.dumps(data))
