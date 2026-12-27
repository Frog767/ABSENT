const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.grace=90;const pos=g.p.slice(),b=g.free
 selectLocalWalk('point-2',0,0,'');const chosen=b.localWalk;const original=path.map(p=>p.slice())
 if(chosen!=='point-2'||original.length<3||dist(g.p,pos)>.001)throw Error('Actual local route not set or moved player')
 fieldPack();if(path.length)throw Error('Modal path should be transient');play();if(b.localWalk!==chosen||JSON.stringify(path)!==JSON.stringify(original)||dist(g.p,pos)>.001)throw Error('Resume route lost or auto movement')
 save();menu();actions.find(Boolean)();if(g.free.localWalk!==chosen||path.length<3||dist(g.p,pos)>.001)throw Error('Saved route lost')
 map();if(!ui.innerHTML.includes('Clear walking route'))throw Error('Route clear unavailable');selectLocalWalk('house-0',0,0,'');if(g.free.localWalk!=='house-0'||path.length<3)throw Error('House route not chosen')
 g.free.roomBearing=1;play();if(g.free.localWalk||path.length)throw Error('Competing route retained')
 selectLocalWalk('point-2',0,0,'');g.p=normalizedTownTarget(...localWalkTarget().p);localWalkArrival();if(g.free.localWalk||path.length)throw Error('Arrival failed to clear')
 g.free.localWalk='bad-999';play();if(g.free.localWalk)throw Error('Invalid route retained')
 create(true);start(true);selectLocalWalk('point-2',points[2][0],points[2][1]+1,'');if(g.free.localWalk)throw Error('Legacy path persistence leaked')
 console.log('Keep the Route: actual explicit town route, resume/reload parity, no movement, house/competing/arrival/invalid and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
