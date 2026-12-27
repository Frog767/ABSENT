"""Sample the Animated Zombie Pack's original ZombieIdle action into ABSENT offsets.
Run: blender -b --python convert_zombie_idle.py -- ZombieSmooth.glb zombie-idle-v1.js
The source was converted from original Quaternius FBX to GLB by CodePawl.
Only 32 centered/calibrated pose samples are distributed, not the model or rig.
"""
import bpy,math,sys,json,hashlib
from mathutils import Vector
src,out=sys.argv[sys.argv.index('--')+1:]
assert hashlib.sha256(open(src,'rb').read()).hexdigest()=='6bc33a9a79a5e51744184afd6a6baf1e8954b4347c605fcc88d57b1cdd229271'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=src)
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
act=next(a for a in bpy.data.actions if a.name.startswith('ZombieIdle'))
rig.animation_data_create();rig.animation_data.action=act
def pos(n):return rig.matrix_world@rig.pose.bones[n].head
def sidef(n1,n2):
 s=pos(n1)-pos(n2);s.z=0;s.normalize()
 return s,Vector((s.y,-s.x,0))
raw=[];first,last=act.frame_range;fps=bpy.context.scene.render.fps/bpy.context.scene.render.fps_base
N=32
for i in range(N):
 f=first+(last-first)*i/N
 bpy.context.scene.frame_set(int(f),subframe=f-int(f))
 side,forward=sidef('LeftUpLeg','RightUpLeg')
 shoulder,_=sidef('LeftArm','RightArm')
 a=pos('Spine2')-pos('Hips'); b=pos('HeadTop_End')-pos('Head')
 def angles(v):return [math.atan2(v.dot(forward),v.z),math.atan2(v.dot(side),v.z)]
 def wrist(s):
  v=pos(s+'Hand')-pos(s+'Arm')
  return [v.dot(side),-v.dot(forward),v.z]
 raw.append([*angles(a),*angles(b),math.atan2(shoulder.dot(forward),shoulder.dot(side)),
             *wrist('Left'),*wrist('Right')])
means=[sum(r[i] for r in raw)/N for i in range(11)]
# Remove source rest/root offsets, keep the calibrated movement around native rest.
# Radians for torso/head; meter offsets for hand targets. Bounds keep it subtle.
scale=[.7,.7,.8,.66,.7]+[.12]*6
cap=[.055,.055,.09,.19,.10]+[.045]*6
frames=[[round(max(-cap[i],min(cap[i],(v-means[i])*scale[i])),4) for i,v in enumerate(r)] for r in raw]
assert len(frames)==32 and all(math.isfinite(v) for r in frames for v in r)
duration=round((last-first)/fps,3)
asset={'duration':duration,'frames':frames}
open(out,'w').write('/* Quaternius Animated Zombie Pack CC0 ZombieIdle, calibrated visual offsets. See ZOMBIE_IDLE_NOTICES.txt. */\nconst ABSENTZombieIdle='+json.dumps(asset,separators=(',',':'))+';\n')
print('action',act.name,'frames',first,last,'fps',fps,'duration',duration,'samples',len(frames))
print('ranges',[(min(r[i] for r in frames),max(r[i] for r in frames)) for i in range(len(frames[0]))])
