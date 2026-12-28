const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.p=[-8,-1.85];g.free.minutes=3*1440+720
 const initial=JSON.stringify([g.p,g.food,g.water,g.free.minutes])
 fieldPack();if(!ui.innerHTML.includes('Red Pine Diner')||!ui.innerHTML.includes('Remembered return guide')||ui.innerHTML.includes('First day plan'))throw Error('Later-day home guidance absent')
 pick('Mark home route')();if(g.free.localWalk!=='point-0'||path.length<2||initial!==JSON.stringify([g.p,g.food,g.water,g.free.minutes]))throw Error('Home route not actual or auto movement')
 fieldPack();pick('Clear home route')();if(g.free.localWalk)throw Error('Home route clear failed')
 g.free.safehouse=1;fieldPack();if(!ui.innerHTML.includes('17 Fir St approach'))throw Error('Actual claim not preferred')
 pick('Mark home route')();if(g.free.localWalk!=='house-1')throw Error('Claimed home route target wrong')
 g.p=[50,0];if(fieldHomeRouteRows().length)throw Error('Nonlocal walking route invented')
 create(true);start(true);if(fieldHomeRouteRows().length)throw Error('Legacy changed')
 console.log('Homeward: later-day real field pack home guidance, explicit mark and clear, unchanged movement/resources, claimed shelter priority and nonlocal/legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
