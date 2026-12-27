const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.hunger=g.thirst=80;g.food=g.water=2;const b=g.free,now=b.minutes,owner=g
 fieldPack()
 function pick(label){let re=new RegExp('data-i="([0-9]+)"[^>]*>'+label+'</button>');let m=ui.innerHTML.match(re);if(!m||!actions[m[1]])throw Error('Missing '+label);return actions[m[1]]}
 const eat=pick('Eat');eat();if(mode!=='pack'||g.food!==1||g.hunger!==15||!ui.innerHTML.includes('Ate one meal · Hunger 15% · 1 left'))throw Error('Meal unexpectedly closed pack or wrong feedback')
 pick('Drink')();if(mode!=='pack'||g.water!==1||g.thirst!==15||b.minutes!==now||!ui.innerHTML.includes('Drank one bottle · Thirst 15% · 1 left'))throw Error('Drink failed conservation')
 eat();eat();if(g.food!==0||g.hunger!==0||!read(sandboxSlot)||read(sandboxSlot).food!==0||read(sandboxSlot).free.minutes!==now)throw Error('Stale button overconsumed or did not save')
 pick('Resume')();if(mode!=='play'||packUseFeedback)throw Error('Resume or transient feedback')
 create(true);start(true);g.food=2;g.hunger=80;fieldPack();pick('Eat')();if(mode!=='play'||g.food!==1||g.hunger!==15)throw Error('Legacy behavior changed')
 console.log('Stay Packed: consecutive real meal/drink, current stock/needs, stale handler, immediate save, unchanged clock and legacy behavior passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
