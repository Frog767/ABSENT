const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return a&&{action:actions[a[1]]}},tap=label=>{const a=row(label)?.action;if(!a)throw Error('Missing '+label);a()}
 const check=(q,self,other)=>{if(q.self!==self||q.other!==other)throw Error('Occupancy diverged')}
 create(true,true);start(true,true);const r=countyRoomAt(1),at=countyHatchPoint(r);
 g.p=[r.x,r.front+1.2];cx=g.p[0];cz=g.p[1];stream();
 for(const close of [true,false])for(let x=r.x-2;x<r.x+2;x+=.17)for(let z=r.front-2;z<r.front+2;z+=.17){
  const old=o=>!!(o.hp&&Math.abs(o.p[0]-(r.x+(close?0:-.77)))<(close?1.08:.45)&&Math.abs(o.p[1]-(r.front+(close?0:.77)))<(close?.52:1.08))
  g.foes=[{p:[x,z],hp:1}];check(countyDoorObstruction(r,close),old(g),old(g.foes[0]));if(countyDoorOccupied(r,close)!==(old(g)||old(g.foes[0])))throw Error('Door geometry changed')
 }
 g.foes=[{p:[r.x,r.front],hp:1}];countyDoorMenu(r);if(!row('Doorway obstructed · Cannot close')||row('Doorway obstructed')?.action||!ui.innerHTML.includes('Another physical obstruction'))throw Error('Other door feedback')
 g.foes=[];countyDoorMenu(r);let stale=row('Close door').action;g.foes=[{p:[r.x,r.front],hp:1}];stale();if(countyDoorState(r).closed||!row('Doorway obstructed'))throw Error('Stale door action')
 g.foes=[];g.p=[r.x,r.front];countyDoorMenu(r);if(!row('Step clear to close')||row('Step clear to close').action)throw Error('Self door feedback')
 g.p=[r.x,r.front+1.2];countyDoorMenu(r);tap('Close door');if(!countyDoorState(r).closed||clear(r.x,r.front))throw Error('Close collision')
 g.foes=[{p:[r.x-.77,r.front+.77],hp:1}];countyDoorMenu(r);if(!row('Doorway obstructed · Cannot open')||row('Doorway obstructed').action)throw Error('Other open feedback')
 g.foes=[];countyDoorMenu(r);tap('Open door');if(countyDoorState(r).closed||!clear(r.x,r.front))throw Error('Open collision')
 g.p=[at[0]+.9,at[1]];for(let x=at[0]-2;x<at[0]+2;x+=.17)for(let z=at[1]-2;z<at[1]+2;z+=.17){
 const old=o=>!!(o.hp&&Math.abs(o.p[0]-at[0])<.52&&Math.abs(o.p[1]-at[1])<1.02)
 g.foes=[{p:[x,z],hp:1}];check(countyHatchObstruction(r),old(g),old(g.foes[0]));if(countyHatchOccupied(r)!==(old(g)||old(g.foes[0])))throw Error('Hatch geometry changed')}
 g.foes=[{p:at,hp:1}];countyHatchMenu(r);if(!row('Hatch obstructed · Cannot open')||row('Hatch obstructed').action)throw Error('Other hatch feedback')
 g.foes=[];countyHatchMenu(r);stale=row('Slide hatch open from inside').action;g.foes=[{p:at,hp:1}];stale();if(countyHatchState(r).open||!row('Hatch obstructed'))throw Error('Stale hatch action')
 g.foes=[];countyHatchMenu(r);tap('Slide hatch open from inside');if(!countyHatchState(r).open)throw Error('Hatch open')
 g.p=at.slice();countyHatchMenu(r);if(!row('Step clear to shut hatch')||row('Step clear to shut hatch').action)throw Error('Self hatch feedback')
 g.p=[at[0]+.9,at[1]];countyHatchMenu(r);tap('Slide hatch shut');if(countyHatchState(r).open)throw Error('Hatch shut')
 console.log('Clear the County: original door and hatch physical occupancy, exact self/other labels, stale guards and real operation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
