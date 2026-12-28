const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[0,0];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;const before=JSON.stringify(g),q=localWalkTarget('service-cover');if(!q||dist(q.p,serviceCover)>1e-9||!chart().includes('data-maintenance-mark')||!fieldUnsearchedTownLandmarks().some(q=>q.id==='service-cover')||JSON.stringify(g)!==before)throw Error('Actual mapped cover state incorrect')
 const old=JSON.stringify([g.p,b.minutes,g.scrap,g.parts]);map();tap('Maintenance cover ·');if(b.localWalk!=='service-cover'||!localWalkPlot()||dist(localWalkTarget().p,serviceCover)>1e-9||b.serviceCoverFound)throw Error('Cover route failed or granted salvage')
 if(JSON.stringify([g.p,b.minutes,g.scrap,g.parts])!==old)throw Error('Unexpected movement')
 save();menu();tap('Continue sandbox');if(g.free.localWalk!=='service-cover'||!localWalkPlot())throw Error('Route did not restore')
 g.p=serviceCover.slice();g.foes=[];if(!serviceCoverNear()||fieldVerb()!=='Cover')throw Error('Actual cover not physical');const time=g.free.minutes,scrap=g.scrap,parts=g.parts;serviceCoverMenu();tap('Inspect service recess');if(g.free.minutes!==time+15||g.scrap!==scrap+1||g.parts!==parts+1||!g.free.serviceCoverFound||fieldUnsearchedTownLandmarks().some(q=>q.id==='service-cover'))throw Error('Original finite inspection changed')
 map();if(!ui.innerHTML.includes('Maintenance cover ·')||!ui.innerHTML.includes('Checked'))throw Error('Known marker disappeared');create(true);start(true);if(localWalkTarget('service-cover')||chart().includes('data-maintenance-mark'))throw Error('Legacy map changed')
 console.log('Maintenance Landmark: actual mapped point and persistent route, neutral unsearched status, unchanged physical finite service search, legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
