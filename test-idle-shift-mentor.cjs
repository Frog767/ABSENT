const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`')).replace('vm.runInContext(src,ctx)',"vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx);vm.runInContext(src,ctx)")
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.grace=60;g.cool=g.evade=0;g.food=g.water=1;g.hunger=g.thirst=10;b.minutes=479;b.nextRain=1080;b.len={work:true};b.store.food=b.store.water=1
 advanceField(1);const l=b.len,records=shiftRows(b);if(l.done||!l.food||!l.water||l.day!==1||records.length!==1||records[0].outcome!=='Rested')throw Error('Actual idle breakfast failed '+JSON.stringify(l))
 const before=JSON.stringify(g);if(mentorLessonFacts('len').reason)throw Error('Fed idle shift wrongly on duty')
 b.shiftNotes=[];if(mentorLessonFacts('len').reason!=='Still on duty')throw Error('Missing shift fabricated');b.shiftNotes=records
 mentorLessonMenu('len');if(JSON.stringify(g)!==before)throw Error('Review altered idle record')
 const stale=action('Learn together');b.shiftNotes=[];stale();if(skillCount('gardening')||b.minutes!==480)throw Error('Stale idle record awarded practice');b.shiftNotes=records
 mentorLessonMenu('len');action('Learn together')();if(skillCount('gardening')!==1||b.minutes!==510||mentorRecord('gardening')?.key!=='len'||b.store.food||b.store.water||g.food!==1||g.water!==1)throw Error('Real idle lesson incorrect')
 console.log('Actual fed idle breakfast record permits original lesson; absent/stale records denied, exact time and stock preserved.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
