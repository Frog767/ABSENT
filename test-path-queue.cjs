const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90
 let oldComparisons=0,newComparisons=0;const less=detourQueueLess
 detourQueueLess=(a,b)=>{newComparisons++;return less(a,b)}
 const original=(a,b)=>{
  const open=[{p:a,n:0}],used=new Set();let best=open[0]
  for(let i=0;i<230&&open.length;i++){
   let idx=0;for(let j=1;j<open.length;j++){oldComparisons++;if(open[j].cost<open[idx].cost)idx=j}
   let cur=open.splice(idx,1)[0],p=cur.p
   if(dist(p,b)<dist(best.p,b))best=cur
   if(i&&sight(p,b)){best=cur;break}
   for(let [x,z] of [[1,0],[-1,0],[0,-1],[0,1]]){let q=[p[0]+x*.5,p[1]+z*.5],id=Math.round(q[0]*2)+','+Math.round(q[1]*2);if(used.has(id)||!clear(...q))continue;used.add(id);open.push({p:q,prev:cur,n:cur.n+1,cost:cur.n*.5+dist(q,b)*1.16})}
  }
  while(best.prev&&!sight(a,best.p))best=best.prev
  if(dist(best.p,a)<.12){const alternate=boxedDetour(a,b);if(alternate)return alternate}
  return best.p.slice()
 }
 let checks=0
 // Actual collision geometry around all four town buildings, plus Fir Street.
 const points=[];for(let x=-29;x<=29;x+=1.5)for(let z=-14;z<=14;z+=1.5)if(clear(x,z))points.push([x,z])
 for(let i=0;i<points.length&&checks<180;i++){
  const a=points[i],b=points[(i*137+97)%points.length]
  if(dist(a,b)<3||dist(a,b)>24||sight(a,b))continue
  const old=original(a,b),next=detour(a,b)
  if(dist(old,next)>1e-9||!next.every(Number.isFinite))throw Error('Route changed '+JSON.stringify({a,b,old,next}))
  checks++
 }
 detourQueueLess=less
 if(checks<80||newComparisons>=oldComparisons*.85)throw Error('Insufficient real route improvement '+JSON.stringify({checks,newComparisons,oldComparisons}))
 const heap=[];for(let i=0;i<7;i++)detourQueuePush(heap,{cost:i%2,order:i})
 const order=[];while(heap.length)order.push(detourQueuePop(heap).order);if(order.join(',')!=='0,2,4,6,1,3,5')throw Error('Equal-priority order changed')
 console.log('Path Queue: actual blocked routes',checks,'exact, comparisons',oldComparisons,'→',newComparisons,'stable ties passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
