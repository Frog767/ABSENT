const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90
 selectLocalWalk('point-2',0,0,'')
 const first=localWalkGuide,goal=first.end.slice(),owner=g.free
 if(first.partial||first.owner!==g||goal[1]!==9)throw Error('Expected full guide')
 const snapshot=JSON.stringify(g.free);g.p=[-8,-2];g.t=.5;updateLocalWalk()
 if(localWalkGuide!==first)throw Error('Rate limit bypassed')
 g.t=2;updateLocalWalk()
 if(localWalkGuide===first||dist(path[0],g.p)>.75||JSON.stringify(localWalkGuide.end)!==JSON.stringify(goal)||JSON.stringify(g.free)!==snapshot)throw Error('Deviation did not rebuild from actual player without mutation')
 const second=localWalkGuide;const skipped=path[5].slice();g.p=skipped;g.t=3;const before=path.length;updateLocalWalk()
 if(localWalkGuide!==second||path.length>=before-4||dist(g.p,skipped)>.001)throw Error('Crossed dot not consumed without rebuild')
 g.p=[-8,-7];g.free.security={door:{closed:true,wear:0}};play()
 if(!localWalkGuide.partial||dist(localWalkGuide.end,goal)<1||path.some(p=>!clear(...p)))throw Error('Closed door guide claims unreachable access')
 map();if(!ui.innerHTML.includes('Access may be blocked'))throw Error('Partial guide not disclosed')
 g.free.security.door.closed=false;play();if(localWalkGuide.partial||JSON.stringify(localWalkGuide.end)!==JSON.stringify(goal))throw Error('Opened door guide not restored')
 g.p=[52,0];updateLocalWalk();if(owner.localWalk||path.length)throw Error('Outside town guide survived')
 create(true);start(true);selectLocalWalk('point-2',-8,9,'Garage');const legacy=path.map(q=>q.slice());g.p=[-8,-2];g.t=5
 if(g.free.localWalk||JSON.stringify(path)!==JSON.stringify(legacy))throw Error('Legacy auto guide')
 console.log('Find Your Way: bounded rate, off-route rebuild with independent state, crossed dots, physically closed/open door, partial disclosure, outside-town and legacy verified.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
