// ABSENT rain pool: stable original drop seeds, with real bitECS entity components.
import {createWorld,defineComponent,Types,addEntity,addComponent} from 'bitecs'
const capacity=1200
const world=createWorld(capacity)
const Drop=defineComponent({index:Types.ui16,near:Types.ui8,speed:Types.ui16,seedX:Types.f64,seedY:Types.f64,x:Types.f64,y:Types.f64},capacity)
const pools=[[],[]]
function rain(amount,lean,near,cw,ch,quality,clock){
 const n=Math.ceil(Math.min(cw,1500)*amount*(near?.16:.56)*quality)
 if(n<0||n>capacity)return null
 const pool=pools[near?1:0],len=near?18:9,span=ch+len*2
 while(pool.length<n){
  const i=pool.length,e=addEntity(world);addComponent(world,Drop,e)
  Drop.index[e]=i;Drop.near[e]=near?1:0;Drop.speed[e]=(near?530:334)+i%9*17
  Drop.seedY[e]=i*347.94;Drop.seedX[e]=i*143.7;pool.push(e)
 }
 for(let i=0;i<n;i++){
  const e=pool[i],y=(Drop.seedY[e]+clock*Drop.speed[e])%span-len
  Drop.y[e]=y;Drop.x[e]=(Drop.seedX[e]+y*lean+cw*2+(Drop.near[e]?187:0))%cw
 }
 return {count:n,ids:pool,index:Drop.index,x:Drop.x,y:Drop.y}
}
function poolSize(){return pools.map(x=>x.length)}
export {rain,poolSize}
