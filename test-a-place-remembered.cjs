const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.grace=90;g.p=[20,1];g.dog=[18,4.98];const b=g.free;b.penny={joined:true,follow:false,needs:{hunger:20,thirst:30}}
 if(pennyWaitingMapPlot()||chart().includes('data-penny-waiting-mark'))throw Error('Unmarked animal map tracker')
 countyPennyMenu();pick('Mark Penny')();const saved=JSON.stringify([g.p,g.dog,b.supplyBearing,b.minutes,g.food,g.water,path])
 const plot=pennyWaitingMapPlot();if(!plot?.penny||plot.outside||!plot.points.length||plot.direct<=0||plot.partial||!chart(plot).includes('data-penny-waiting-mark')||!chart(plot).includes('data-town-route'))throw Error('Marked map route missing')
 if(saved!==JSON.stringify([g.p,g.dog,b.supplyBearing,b.minutes,g.food,g.water,path]))throw Error('Read-only preview changed state')
 map();if(!ui.innerHTML.includes('Penny’s remembered waiting place')||!ui.innerHTML.includes('No live tracking')||!ui.innerHTML.includes('data-town-route'))throw Error('Map caption or route missing')
 pick('Clear Penny mark')();if(b.supplyBearing||ui.innerHTML.includes('data-penny-waiting-mark'))throw Error('Map clear not actual')
 g.dog=[40,0];countyPennyMenu();pick('Mark Penny')();const remote=pennyWaitingMapPlot();if(!remote?.outside||remote.points.length||chart(remote).includes('data-penny-waiting-mark'))throw Error('Off-chart point drawn at false coordinates');map();if(!ui.innerHTML.includes('Outside local map · Compass only'))throw Error('No fallback')
 g.dog=[18,4.98];if(pennyWaitingMapPlot())throw Error('Changed waiting location is live tracker')
 console.log('A Place Remembered: explicit fixed mark, same local geometry, read-only preview, clear, no unmarked tracking, accurate compass fallback passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
