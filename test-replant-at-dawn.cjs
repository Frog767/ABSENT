const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const init=()=>{create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;const b=g.free;b.minutes=9119;b.nextRain=9720;b.filter=true;b.filterUsed=2;b.bed={crop:'cress',stage:2,portions:2,due:10200};b.gardenTable=true;b.len={work:true,day:6,food:true,water:true,missed:0};b.store.food=0;b.store.water=1;b.store.scrap=0;g.food=0;g.water=0;return b}
 let b=init(),old=b.bed;advanceField(1)
 if(b.bed===old||b.bed.crop!=='cress'||b.bed.stage!==0||b.bed.due||b.bed.portions||b.len.done!=='Planted cress'||b.len.day!==7||!b.len.food||!b.len.water||b.len.missed||b.store.food!==0||b.store.water!==0||g.food||g.water)throw Error('Actual post-breakfast replacement tray not planted exactly')
 const fresh=b.bed;advanceField(0);if(b.bed!==fresh||b.bed.stage!==0||b.len.done!=='Planted cress')throw Error('Duplicate same-morning job')
 save();menu();actions[0]();if(g.free.bed.crop!=='cress'||g.free.bed.stage!==0||g.free.bed.due||g.free.len.done!=='Planted cress')throw Error('Replanted tray did not persist')
 b=init();b.len.work=false;advanceField(1);if(b.bed.crop||b.len.done)throw Error('Resting resident replanted')
 b=init();b.store.water=0;advanceField(1);if(b.bed.crop||b.len.done||b.len.water||b.len.missed!==1)throw Error('Incomplete breakfast replanted')
 b=init();b.len.guard=true;b.len.work=false;b.security={condition:2,door:{closed:true,wear:0},lastNight:6};advanceField(1);if(b.bed.crop||b.len.done!=='Checked perimeter'||b.security.guardDay!==7)throw Error('Watch replanted or double job')
 b=init();b.len.maintenance=true;b.len.work=false;b.filterUsed=12;advanceField(1);if(b.bed.crop||b.len.done!=='Cleaned rain filter'||b.filterUsed!==0)throw Error('Maintenance lost or double job')
 b=init();b.len.restRota=true;b.len.workStreak=2;advanceField(1);if(b.bed.crop||b.len.done!=='Scheduled rest')throw Error('Scheduled rest replanted')
 b=init();b.dee={day:6,food:true,water:true,missed:0};b.bed.portions=4;b.store.water=2;advanceField(1);if(!b.len.food||!b.dee.food||b.bed.crop!=='cress'||b.bed.stage!==0||b.bed.portions||b.len.done!=='Planted cress'||b.store.water!==0)throw Error('All meals must precede gardening')
 b=init();b.bed.portions=4;b.store.water=1;advanceField(1);if(b.bed.crop!=='cress'||b.bed.portions!==2||b.bed.stage!==2||b.len.done)throw Error('Partial crop incorrectly replanted')
 console.log('Replant at Dawn: final portions replaced then true dry cress job, no duplicate or stock grant, all diners first, partial crop, rest/watch/maintenance/missed/rota and save passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
