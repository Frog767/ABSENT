// Native, transient deer decisions and steering. No engine or gameplay state.
import {ArriveBehavior,FleeBehavior,Vector3} from 'yuka'
import {BehaviourTree,State} from 'mistreevous'

const definition={type:'root',child:{type:'selector',children:[
 {type:'sequence',children:[{type:'condition',call:'IsThreatened'},{type:'action',call:'Escape'}]},
 {type:'sequence',children:[{type:'condition',call:'IsClose'},{type:'action',call:'Watch'}]},
 {type:'action',call:'Graze'}
]}}

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
export function createDeerController(position,angle=0){
 const vehicle={position:new Vector3(position[0],0,position[1]),velocity:new Vector3(),maxSpeed:1.2}
 const seek=new ArriveBehavior(new Vector3(),.35,.025)
 const flee=new FleeBehavior(new Vector3(),30)
 const force=new Vector3()
 let mode='graze',phase=0,heading=angle
 const agent={
  threat:false,close:false,
  IsThreatened(){return this.threat},
  IsClose(){return this.close},
  Escape(){mode='flee';return State.SUCCEEDED},
  Watch(){mode='watch';return State.SUCCEEDED},
  Graze(){mode='graze';return State.SUCCEEDED}
 }
 const tree=new BehaviourTree(definition,agent)
 const positionNow=()=>[vehicle.position.x,vehicle.position.z]
 const snapshot=()=>({p:positionNow(),mode,angle:heading,speed:vehicle.velocity.length(),phase})
 return {
  position:positionNow,
  snapshot,
  step({target,player,danger=false,escaping=false,dt=1/60,clear=()=>true}){
   dt=clamp(Number.isFinite(dt)?dt:0,0,.05)
   const {position:p,velocity:v}=vehicle
   const dist=Math.hypot(player[0]-p.x,player[1]-p.z)
   agent.threat=Boolean(danger||escaping)
   agent.close=dist<4.4
   // Every action resolves immediately, so the library reevaluates the
   // selector on every step; threat is always the highest priority.
   tree.step()
   force.set(0,0,0)
   if(mode==='watch'){
    v.set(0,0,0)
   }else{
    if(mode==='flee'){
     vehicle.maxSpeed=3.25
     flee.target.set(player[0],0,player[1])
     flee.calculate(vehicle,force,dt)
    }else{
     vehicle.maxSpeed=1.15
     seek.target.set(target[0],0,target[1])
     seek.calculate(vehicle,force,dt)
    }
    // Apply Yuka's desired steering response, but keep the game's collision
    // authority. Movement stays planar, bounded and independent of saves.
    v.add(force.multiplyScalar(1-Math.exp(-dt*(mode==='flee'?10:6))))
    if(v.length()>vehicle.maxSpeed)v.normalize().multiplyScalar(vehicle.maxSpeed)
    const x=p.x+v.x*dt,z=p.z+v.z*dt
    if(clear(x,z)){p.x=x;p.z=z}
    else if(Math.abs(v.x)>.00001&&clear(x,p.z)){p.x=x;v.z=0}
    else if(Math.abs(v.z)>.00001&&clear(p.x,z)){p.z=z;v.x=0}
    else v.set(0,0,0)
   }
   const dx=mode==='watch'?player[0]-p.x:v.x,dz=mode==='watch'?player[1]-p.z:v.z
   if(Math.hypot(dx,dz)>.00001){
    // Model's neutral forward is +z; the native model transform rotates
    // that local forward to [-sin(angle),cos(angle)].
    heading+=wrap(Math.atan2(-dx,dz)-heading)*(1-Math.exp(-dt*9))
   }
   phase+=dt*(mode==='watch'?0:clamp(.4+v.length()*.48,.4,2.2))
   return snapshot()
  }
 }
}
