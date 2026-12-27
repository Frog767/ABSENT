"""Convert official MakeHuman CC0 base head / eyes to ABSENT's skull space.

Run: blender -b --python convert_makehuman.py -- base.obj makehuman-head-v1.js
Standalone converter; never distribute or render the source's unclothed body.
"""
import bpy
import bmesh
from mathutils import Vector
from collections import defaultdict
import hashlib, json, sys

src,out=(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else ('base.obj','makehuman-head-v1.js')
assert hashlib.sha256(open(src,'rb').read()).hexdigest()=='8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c', 'Unexpected upstream base asset'
v=[];faces=defaultdict(list);group=''
for line in open(src):
    if line.startswith('v '): v.append(tuple(map(float,line.split()[1:4])))
    elif line.startswith('g '): group=line.strip()[2:]
    elif line.startswith('f '): faces[group].append([int(x.split('/')[0])-1 for x in line.split()[1:]])

# x = right, q = back, h = height. Map base head/neck to existing skull.
def coords(p):
    x, up, front=p
    return (x*.134,-(front-.63)*.134,(up-6.26)*.138)

def piece(name,ff,target):
    ids=sorted({i for f in ff for i in f}); mapping={idx:i for i,idx in enumerate(ids)}
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([coords(v[i]) for i in ids],[],[[mapping[i] for i in f] for f in ff])
    mesh.update();obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.triangulate(bm,faces=list(bm.faces));bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    mod=obj.modifiers.new('Mobile simplification','DECIMATE')
    mod.ratio=min(1,target/len(mesh.polygons));mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name);mesh=obj.data;mesh.update()
    obj.select_set(False)
    return mesh

head=piece('head', [f for f in faces['body'] if all(v[i][1]>=5.95 for i in f)],560)
eyes=[piece(key,faces[key],40) for key in ('helper-l-eye','helper-r-eye')]
points=[];indices=[]
light=Vector((-.36,-.68,.63)).normalized()
def append_mesh(mesh,kind=0):
    base=len(points)
    for vert in mesh.vertices:
        x,q,h=vert.co; n=vert.normal.normalized()
        shade=.76+.20*max(-.25,n.dot(light))+.06*max(0,n.z)
        # Colour class: skin=0, hair=1, lips=2, eyeball=3, iris=4, pupil=5.
        material=kind
        if kind==0:
            # Softly tint scalp only, never the face.
            edge=.17-.14*q+.045*min(1,abs(x)/.1)
            if q<-.035: edge=.235
            if h>edge and (h>.22 or q>-.025): material=1
            # Actual lip ridge is immediately anterior to the chin.
            if .039<h<.064 and abs(x)<.031 and q<-.112: material=2
        else:
            eye_x=.308*.134 if x>0 else -.308*.134; eye_h=(7.284-6.26)*.138
            radius=((x-eye_x)**2+(h-eye_h)**2)**.5
            if q<-(1.245-.63)*.134-.010:
                if radius < .008: material=5
                elif radius < .016: material=4
            shade=.90+.07*max(-.2,n.dot(light))
        points.append([round(x,5),round(q,5),round(h,5),round(shade,3),material])
    for poly in mesh.polygons:
        assert len(poly.vertices)==3
        indices.extend(base+i for i in poly.vertices)
append_mesh(head)
for eye in eyes: append_mesh(eye,3)
asset={'v':points,'i':indices}
assert len(points)<400 and len(indices)//3<=650
assert all(0<=i<len(points) for i in indices)
open(out,'w').write('/* MakeHuman v1.3.0 CC0 core mesh, converted and decimated for the ABSENT skull rig. See MAKEHUMAN_NOTICES.txt. */\nconst ABSENTHuman='+json.dumps(asset,separators=(',',':'))+';\n')
open(out+'.json','w').write(json.dumps(asset))
print('vertices',len(points),'triangles',len(indices)//3,'bounds',[(round(min(p[i] for p in points),5),round(max(p[i] for p in points),5)) for i in range(3)])
print('classes',{i:sum(p[-1]==i for p in points) for i in range(6)})
