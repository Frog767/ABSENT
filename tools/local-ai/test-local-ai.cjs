const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../../vendor/local-ai-v1.js'),'utf8'),context)
const create=context.ABSENTLocalAI.createDeerController;
for(const hz of [40,60,90]){
 const dt=1/hz;
 function exercise(){
  const c=create([0,0]);let last;
  for(let i=0;i<hz;i++){
   last=c.step({target:[3,0],player:[20,5],dt})
   assert(last.mode==='graze'&&last.speed<=1.150001&&last.p[0]>=0&&last.p[0]<=3)
  }
  assert(last.p[0]>.7);
  const before=last.p.slice(),look=c.step({target:[3,0],player:[before[0]+1,0],dt});
  assert(look.mode==='watch'&&look.speed===0&&look.p[0]===before[0]&&look.p[1]===before[1])
  const player=[before[0]+1,0]
  for(let i=0;i<hz;i++){
   last=c.step({target:[3,0],player,danger:i===0,escaping:i>0,dt})
   assert(last.mode==='flee'&&last.speed<=3.250001)
  }
  assert(last.p[0]<before[0]-2)
  return last
 }
 assert(JSON.stringify(exercise())===JSON.stringify(exercise()))
 const blocked=create([0,0]);
 for(let i=0;i<hz*3;i++){
  const v=blocked.step({target:[3,0],player:[20,5],dt,clear:(x,z)=>x<=.29})
  assert(v.p[0]<=.29&&v.p[0]>=0&&Math.abs(v.p[1])<1e-9)
 }
 console.log(hz+' Hz: graze steering, quiet watch, priority escape, deterministic retreat, native wall respected')
}
const same=create([1,1]).step({target:[1,1],player:[1,1],danger:true})
assert(same.mode==='flee'&&same.p.every(Number.isFinite))
