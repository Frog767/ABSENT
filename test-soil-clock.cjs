const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=5;g.thirst=5;g.water=2;const b=g.free;b.minutes=9300;b.nextRain=9720;b.filter=true;b.bed={crop:'cress',stage:0,due:9740};const before=JSON.stringify(g),q=gardenWeatherWindow(b)
 if(q.kind!=='rain-too-early'||q.rain!==9720||q.next!==9740||!q.alarm||!gardenWeatherWindowText(q).includes('still wet')||JSON.stringify(g)!==before)throw Error('Actual missed rain window wrong')
 gardenOutlookMenu();if(!row('Review soil check alarm'))throw Error('Existing soil alarm missing');const stale=row('Review soil check alarm');b.bed.due=9720;stale();if(mode==='alarm'||gardenWeatherWindow(b).kind!=='same-cut')throw Error('Stale alarm or same cut wrong')
 b.bed.due=9700;if(gardenWeatherWindow(b).kind!=='soil-first')throw Error('Soil first wrong')
 b.bed.stage=1;if(gardenWeatherWindow(b).kind!=='final')throw Error('Final stage wrong')
 b.bed.stage=0;b.bed.due=null;if(gardenWeatherWindow(b).kind!=='dry')throw Error('Dry stage wrong')
 g.p=[20,8];if(gardenWeatherWindow(b).alarm)throw Error('Remote alarm')
 g.p=[-8,-8.4];g.cool=1;if(gardenWeatherWindow(b).alarm)throw Error('Unsafe alarm')
 g.cool=0;b.bed.due=9740;advanceField(420);if(b.minutes!==9720||b.bed.stage!==0||b.bed.due!==9740)throw Error('Early real rain advanced wet stage')
 advanceField(20);if(b.bed.stage!==1||b.bed.due)throw Error('Actual stage did not dry');wetBed();if(b.bed.due!==10220||g.water!==1)throw Error('Original actual manual watering altered')
 create(true);start(true);if(gardenWeatherWindow())throw Error('Legacy changed')
 console.log('The Soil Clock: exact early/same/late/final/dry windows, original stale/remote/unsafe alarm and actual early rain/soil/manual watering parity passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
