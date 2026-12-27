"""Convert the public-domain Smithsonian Telegraph Key GLB to ABSENT's {v,f} mesh.
Run: blender -b -t 1 --python convert_smithsonian.py -- morse-source.glb morse-prop.json
"""
import bpy,bmesh,sys,json,math,os
from mathutils import Vector, Quaternion
import numpy as np
src,dest,*metadata=sys.argv[sys.argv.index('--')+1:]
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=src)
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
assert len(objects)==1, len(objects)
o=objects[0]
bpy.context.view_layer.objects.active=o
o.select_set(True)
print('before',len(o.data.vertices),len(o.data.polygons),o.dimensions[:])
# Weld the scan's UV-seam duplicates before reducing triangles, retaining each loop's UV.
bm=bmesh.new();bm.from_mesh(o.data)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.002)
bm.to_mesh(o.data);bm.free();o.data.update()
print('welded',len(o.data.vertices),len(o.data.polygons))
# Use source texture UVs retained by collapse decimation; do not stream a texture.
mod=o.modifiers.new('Low mobile-budget scan','DECIMATE')
mod.decimate_type='COLLAPSE'
mod.ratio=.035
mod.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=mod.name)
mesh=o.data
mesh.calc_loop_triangles()
uvs=mesh.uv_layers.active.data
mat=o.data.materials[0]
nodes=mat.node_tree.nodes
bsdf=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
base=bsdf.inputs['Base Color']
tex=base.links[0].from_node.image if base.is_linked else None
assert tex is not None and tex.size[0]>0
print('texture size',tex.size[:],tex.colorspace_settings.name)
px=np.array(tex.pixels[:],dtype=np.float32).reshape((tex.size[1],tex.size[0],4))
def sample(u,v):
    i=min(tex.size[0]-1,max(0,int(u*(tex.size[0]-1)+.5)))
    j=min(tex.size[1]-1,max(0,int(v*(tex.size[1]-1)+.5)))
    return px[j,i,:3]
verts=[tuple(o.matrix_world @ v.co) for v in mesh.vertices]
# A Smithsonian scene can carry a model rotation separate from the GLB;
# apply that official orientation before converting Y-up to game (x,z,h).
rotation=None
if metadata:
    r=json.load(open(metadata[0]))['models'][0].get('rotation')
    if r: rotation=Quaternion((r[3],r[0],r[1],r[2]))
if rotation:
    verts=[tuple(rotation @ Vector((x,z,-y))) for x,y,z in verts]
    verts=np.array([(x,z,y) for x,y,z in verts])
else:
    verts=np.array([(x,-y,z) for x,y,z in verts])
mins,maxs=verts.min(axis=0),verts.max(axis=0)
span=max(maxs-mins)
center=(mins+maxs)*.5
center[2]=mins[2]
vs=np.round((verts-center)/span,4).tolist()
faces=[]
for face in mesh.loop_triangles:
    # Sample centroid as well as points between its center and each corner,
    # reducing sensitivity to seams and retaining major brass/wood colors.
    uv=np.array([uvs[i].uv[:] for i in face.loops])
    c=uv.mean(axis=0)
    col=np.mean([sample(*c)]+[sample(*((c+p)/2)) for p in uv],axis=0)
    rgb=np.clip(np.round(col*255),0,255).astype(int)
    k=int(rgb[0])*65536+int(rgb[1])*256+int(rgb[2])
    a,b,d=face.vertices
    faces.append([int(a),int(d),int(b),k])  # reversing -Y flips coordinate orientation
assert len(vs)<1000 and 0<len(faces)<1000
out={'v':vs,'f':faces}
with open(dest,'w') as f: json.dump(out,f,separators=(',',':'))
print('after',len(vs),len(faces),'bounds',np.min(vs,axis=0).tolist(),np.max(vs,axis=0).tolist(),'bytes',os.stat(dest).st_size)
