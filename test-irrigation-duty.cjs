const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1];const b=g.free;b.nextRain=999999;b.store={food:4,water:2,scrap:2,parts:0,kits:0};b.workReserves={water:3,scrap:1};b.gardenWater={bucket:true,caught:2};b.len={work:true};b.bed={crop:'pea',stage:0};b.minutes=479
 advanceField(1);if(b.len.done!=='Watered pea shoots from rain catch'||b.gardenWater.caught!==1||b.store.water!==1||b.bed.due!==1200||shiftRows(b)[0].extraWaterUsed!==0)throw Error('manual rain irrigation')
 residentMorning();if(b.gardenWater.caught!==1)throw Error('duplicate use')
 b.len.auto=true;b.store.food=3;b.store.water=2;advanceField(1440);if(b.gardenWater.caught!==0||b.store.water!==1||b.len.done!=='Watered pea shoots from rain catch')throw Error('self-directed bucket use')
 b.store.food=3;b.store.water=4;advanceField(1440);if(b.store.water!==3||b.bed.due||b.len.done)throw Error('empty bucket protected reserve')
 b.store.food=3;b.store.water=5;advanceField(1440);if(b.store.water!==3||b.len.done!=='Watered pea shoots'||shiftRows(b).at(-1).extraWaterUsed!==1)throw Error('surplus fallback')
 b.gardenWater.caught=1;b.store.food=0;b.store.water=2;b.bed={crop:'cress',stage:0};advanceField(1440);if(b.gardenWater.caught!==1||b.bed.due||b.len.done)throw Error('incomplete breakfast cannot irrigate')
 save();menu();actions[0]();if(!g.free.gardenWater.bucket||g.free.gardenWater.caught!==1)throw Error('rain ledger save')
 console.log('Irrigation duty: captured water, reserve parity, self-directed job, no duplicate water, exact shift note and save passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
