import {wrap,releaseProxy} from 'comlink'
// Bounded one-shot warmup. No gameplay state is sent to or written by the worker.
let status='idle',received=0
function prepare(assets,accept){
 if(status!=='idle')return
 if(typeof Worker!=='function'){status='unsupported';return}
 let worker,remote,timer,done=false
 function finish(result){
  if(done)return;done=true;clearTimeout(timer)
  if(result){
   try{
    const samples=Object.entries(assets)
    for(const [name,a] of samples){
     if(!(result[name] instanceof Int16Array)||result[name].length!==a.motion.vertices*3*a.motion.count)throw Error('Invalid wildlife frame result')
    }
    for(const [name] of samples){accept(name,result[name]);received+=result[name].byteLength}
    status='ready'
   }catch{status='failed'}
  }else status='failed'
  try{remote?.[releaseProxy]()}catch{}
  worker?.terminate()
 }
 try{
  worker=new Worker('vendor/wildlife-worker-v1.js')
  worker.addEventListener('error',()=>finish(null),{once:true})
  worker.addEventListener('messageerror',()=>finish(null),{once:true})
  remote=wrap(worker);status='pending';timer=setTimeout(()=>finish(null),10000)
  const requests=Object.entries(assets).map(([name,{motion:m}])=>({name,base64:m.framesB64,expected:m.vertices*3*m.count}))
  remote.prepare(requests).then(finish,()=>finish(null))
 }catch{finish(null)}
}
function metrics(){return {status,received}}
export {prepare,metrics}
