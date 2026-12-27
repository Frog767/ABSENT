const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const seedBefore=seed,old=v;cursor=-1
 for(const [i,j] of [[4,4],[4,5],[5,4],[5,5],[-8,4]])for(const t of [0,1]){
  const main=(t?j:i)%4===0,otherMain=(t?i:j)%4===0,edge=main?3:1.45,gap=(otherMain?3:1.45)+.4,items=countyJunctionMarkings(i,j,t)
  if(items.filter(o=>o.kind==='stop').length!==(otherMain?2:0)||items.filter(o=>o.kind==='sign').length!==(otherMain?2:0)||items.some(o=>['centre','edge'].includes(o.kind)&&!main))throw Error('Incorrect intersection types')
  for(const o of items){
   if(o.kind==='centre'||o.kind==='edge'){if(Math.abs(o.along)-o.l/2<gap-1e-7||Math.abs(o.along)+o.l/2>32+1e-7)throw Error('Mark crosses real junction or cell edge')}
   if(o.kind==='stop'){if(Math.abs(o.across)-o.w/2<0||Math.abs(o.across)+o.w/2>edge||Math.abs(o.along)<gap)throw Error('Stop mark crosses departing lane')}
   if(o.kind==='sign'){if(Math.abs(o.across)<=edge||Math.abs(o.along)<=gap)throw Error('Sign inside road');v=[];countyStopSign(i,j,t,o);if(v.length<100||v.length>4500||v.some(n=>!Number.isFinite(n)))throw Error('Sign mesh invalid')}
  }
 }
 if(seed!==seedBefore||Object.keys(g.free.countyInteriors||{}).length)throw Error('Markings changed game state')
 v=old
 console.log('County Crossings: all main/minor permutations, clipped actual marks, approach-only bars, bounded visible signs and unchanged RNG passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
