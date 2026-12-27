"""Extract central clothing from Quaternius's creator-published CC0 GLBs.
Usage: blender -b --python convert_modular_men.py -- Hoodie.glb Worker.glb modular-men-v1.js
Existing ABSENT arms, legs, gear, head, movement and collision are not touched.
"""
import bpy,bmesh,sys,json,hashlib
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
hoodie,worker,out=args
assert hashlib.sha256(open(hoodie,'rb').read()).hexdigest()=='0de1bcd789d409214cf82f66f61daeb53d2f7de6d914b23e7b3660bfb3dee61e'
assert hashlib.sha256(open(worker,'rb').read()).hexdigest()=='9c28614f465b7dc105f908c20c22fc045f4b07caf8c5ef0e9f8049eceb6dd38d'

lighting=Vector((-.42,-.64,.65)).normalized()

def extract(path,name,cut,bottom,top,xscale,yscale,depth_center,target):
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    bpy.ops.import_scene.gltf(filepath=path)
    src=next(o for o in bpy.data.objects if o.type=='MESH' and 'Body' in o.name)
    ff=[p for p in src.data.polygons if 'Skin' not in src.data.materials[p.material_index].name]
    ids=sorted({i for p in ff for i in p.vertices});ix={k:i for i,k in enumerate(ids)}
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([src.matrix_world@src.data.vertices[i].co for i in ids],[],[[ix[i] for i in p.vertices] for p in ff])
    mesh.update()
    for mat in src.data.materials: mesh.materials.append(mat)
    for a,b in zip(mesh.polygons,ff):a.material_index=b.material_index
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    for other in bpy.context.selected_objects:other.select_set(False)
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00003)
    for s in [-1,1]:
        bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
            dist=.0001,plane_co=(s*cut,0,0),plane_no=(s,0,0),clear_outer=True)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    # Anatomical torso mapping: at game-hip h=.02, throat h=.49.
    for v in bm.verts:
        x,q,z=v.co
        v.co=(x*xscale,(q-depth_center)*yscale,.02+(z-bottom)*.472/(top-bottom))
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free();mesh.update()
    mod=obj.modifiers.new('Detail budget','DECIMATE');mod.ratio=min(1,target/len(mesh.polygons));mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data;mesh.update()
    pts=[];indices=[];used={}
    for p in mesh.polygons:
        assert len(p.vertices)==3
        mat=p.material_index
        for vi in p.vertices:
            k=(vi,mat)
            if k not in used:
                v=mesh.vertices[vi]; x,y,z=v.co;n=v.normal.normalized()
                shade=.73+.21*max(-.3,n.dot(lighting))+.05*max(0,n.z)
                # In ABSENT, b0 local height = hip-relative; b1 local height = h-.195.
                # Preserve the native continuous 0->1 torso interpolation at lower rings.
                if z>=.195:
                    bone=1;h=z-.195;t=0;nextH=0
                else:
                    bone=0;h=z;t=max(0,min(1,(z-.035)/.16));nextH=z-.195
                used[k]=len(pts)
                pts.append([bone,round(x,5),round(y,5),round(h,5),round(t,3),round(nextH,5),round(shade,3),mat])
            indices.append(used[k])
    print(name,len(pts),'points',len(indices)//3,'triangles','bounds',[(round(min(p[i] for p in pts),4),round(max(p[i] for p in pts),4)) for i in [1,2]], 'mats',sorted({p[-1] for p in pts}))
    assert len(pts)<500 and len(indices)//3<=target and len(pts)>30
    return {'v':pts,'i':indices}
asset={'hoodie':extract(hoodie,'hoodie',.181,.9977,1.567,1.36,1.22,-.055,420),
       'worker':extract(worker,'worker',.179,1.00888,1.55695,1.38,1.30,-.055,420)}
open(out,'w').write('/* Quaternius Ultimate Modular Men CC0: fitted central hoodie and worker torso; see MODULAR_MEN_NOTICES.txt. */\nconst ABSENTClothes='+json.dumps(asset,separators=(',',':'))+';\n')
open(out+'.json','w').write(json.dumps(asset))
