const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1]
 const b=g.free;b.minutes=440;b.nextRain=99999;b.bed={crop:'lettuce',stage:3,portions:4,due:800};b.store={food:0,water:3,scrap:2,parts:0,kits:0};g.scrap=4;g.food=3;g.water=4
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable');actions[row[1]]()}
 kitchen();pick('Harvest to fresh shelf');if(b.bed.portions!==3||b.minutes!==450||freshMeals()!==0||!freshMealDescription().includes('half fruit/greens'))throw Error('first exact garden portion')
 pick('Harvest to pack');const packed=kitIds('pack').find(id=>b.kit.items[id].type==='produce');if(!packed||b.bed.portions!==2||b.minutes!==460||b.kit.items[packed].until!==800)throw Error('pack ownership and expiry')
 freshShelfMenu();pick('Share fresh garden greens');if(b.kit.items[packed].place!==freshShelf||freshMeals()!==1)throw Error('share pack greens')
 b.kit.items.apple={type:'apple',place:freshShelf,until:700};kitchen();pick('Harvest to fresh shelf');if(freshMeals()!==2||b.bed.portions!==1||b.minutes!==470)throw Error('mixed paired food')
 b.len={work:false};b.dee={maintenance:false};const f=tableForecast(b);if(f.need!==2||f.fresh!==2||f.rows.some(r=>!r.food))throw Error('forecast did not account greens')
 advanceField(10);if(!b.len.food||!b.dee.food||freshMeals()||b.store.water!==1||b.store.scrap!==2||g.scrap!==4||g.food!==3||g.water!==4)throw Error('actual full breakfasts and exact resource conservation')
 b.bed.due=485;const before=b.minutes;kitchen();if(actions[[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Harvest to fresh shelf'))[1]])throw Error('spoils before harvest enabled')
 harvestCarry(freshShelf);if(b.minutes!==before||b.bed.portions!==1)throw Error('expired direct action took portion')
 b.bed.due=1080;g.foes=[];kitchen();pick('Harvest to fresh shelf');if(b.bed.crop||freshMeals()!==0||kitIds(freshShelf).length!==1)throw Error('final finite crop harvest')
 save();menu();actions[0]();if(kitIds(freshShelf).length!==1||freshMeals()!==0||g.free.bed.crop)throw Error('save ownership')
 console.log('Garden table: direct harvest, pack transfer, mixed pairs, exact forecast and breakfasts, no scrap, expiry, save and finite crop passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
