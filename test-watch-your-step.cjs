const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit,site=5,p=countyDebrisPoint(site)
 g.foes=[];g.grace=80;g.hunger=g.thirst=0;g.p=[0,0];observeCountyDebris();if(countyHazardRows().length)throw Error('Remote discovery')
 g.p=p.slice();cx=p[0];cz=p[1];stream();play();observeCountyDebris();if(countyHazardStatus(site)!=='glass'||countyHazardRows().length!==1||countyHazardStatus(3))throw Error('Local observation leaked')
 const before=b.minutes;countyHazardJournal();if(!ui.innerHTML.includes('Ash Freight')||ui.innerHTML.includes('South Mill')||b.minutes!==before)throw Error('Known-only journal wrong')
 const near=q=>((q[0]-p[0])/.95)**2+((q[1]-p[1])/1.16)**2<=1
 let pair=null
 for(const axis of [0,1])for(const offset of [-.3,0,.3]){
  const a=p.slice(),end=p.slice();a[axis]-=2;end[axis]+=2;a[1-axis]+=offset;end[1-axis]+=offset
  if(!clear(...a)||!clear(...end))continue
  g.p=a;const straight=countyLocalPath(end,false),safe=countyLocalPath(end)
  if(straight.some(near)&&safe.length&&!safe.some(near)){pair={a,end,straight,safe};break}
 }
 if(!pair)throw Error('No verified real route detour around glass')
 if(countyLocalPath(pair.end).length<3)throw Error('Guide route missing')
 g.p=p.slice();if(!countyLocalPath(pair.end).length)throw Error('Player trapped in existing glass')
 k.items.workGloves={type:'gloves',place:'pack',left:4};recalcKit();countyDebrisMenu(countyDebrisNear());const choose=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||!actions[row[1]])throw Error('Missing '+label);actions[row[1]]()};choose('Clear debris')
 if(countyHazardStatus(site)!=='cleared'||k.items.workGloves.left!==3||b.minutes!==before+10)throw Error('Clearing record cost wrong')
 g.p=pair.a;const cleared=countyLocalPath(pair.end);if(!cleared.some(near)||cleared.length!==pair.straight.length)throw Error('Guide did not restore cleared route')
 save();menu();choose('Continue sandbox');if(countyHazardStatus(site)!=='cleared'||countyHazardRows().length!==1)throw Error('Saved known state wrong')
 create(true);start(true);if(countyHazardRows().length||countyHazardStatus(site))throw Error('Legacy hazard leaked')
 console.log('Watch Your Step: observed-only physical glass, known-only journal, real local detour, safe escape, finite clearance and restored route, saved isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
