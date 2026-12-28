const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-7.1];g.foes=[];g.grace=80;g.hunger=0;g.thirst=0
 b.minutes=479;b.nextRain=999999;b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.store={food:0,water:0,scrap:0,parts:0,kits:0};g.food=3;g.water=4;b.packGoals={food:2,water:1}
 k.items={half:{type:'pear',place:freshShelf,until:510,left:0},apple:{type:'apple',place:'pack',until:500,left:0},roll:{type:'roll',place:'pack',until:540,left:0},belt:{type:'pear',place:'pack',until:490,left:0},stale:{type:'roll',place:'pack',until:480,left:0},raw:{type:'fishRaw',place:'pack',until:600,left:0}};k.slots={Belt:'belt'};recalcKit()
 const q=breakfastBasketQuote();if(q.items.map(x=>x.id).join()!=='apple,roll'||q.tins!==1||q.water!==3||q.afterFood||q.afterWater||q.at!==480)throw Error('Actual breakfast basket incorrect '+JSON.stringify(q))
 const row=label=>[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)),choose=label=>{const a=row(label);if(!a||!actions[a[1]])throw Error('Missing '+label);actions[a[1]]()}
 tableForecastMenu();choose('Prepare breakfast basket');const stale=actions[row('Share planned breakfast')[1]]
 g.p=[0,0];stale();if(g.food!==3||g.water!==4||k.items.apple.place!=='pack')throw Error('Remote transfer')
 g.p=[-8,-7.1];breakfastBasketMenu();const changed=actions[row('Share planned breakfast')[1]];b.packGoals.water=2;changed();if(g.water!==4||b.store.water)throw Error('Stale quote applied')
 b.packGoals.water=1;breakfastBasketMenu();choose('Share planned breakfast')
 if(g.food!==2||g.water!==1||b.store.food!==1||b.store.water!==3||k.items.apple.place!==freshShelf||k.items.roll.place!==freshShelf||k.items.belt.place!=='pack'||k.slots.Belt!=='belt'||k.items.raw.place!=='pack'||b.minutes!==479)throw Error('Actual local transfer incorrect')
 if(tableForecast(b).shortFood||tableForecast(b).shortWater)throw Error('Shortages not filled')
 save();menu();choose('Continue sandbox');const bb=g.free,kk=bb.kit;if(g.food!==2||g.water!==1||kk.items.apple.place!==freshShelf||bb.store.food!==1)throw Error('Saved exact ownership incorrect')
 advanceField(1);if(!bb.rations.food||!bb.rations.water||!bb.len.food||!bb.len.water||!bb.dee.food||!bb.dee.water||bb.store.food||bb.store.water||kk.items.apple||kk.items.roll||!kk.items.belt||g.food!==2||g.water!==1)throw Error('Actual breakfast did not consume donated resources')
 create(true);start(true);tableForecastMenu();if(ui.innerHTML.includes('Prepare breakfast basket'))throw Error('Legacy basket leaked')
 console.log('Breakfast Basket: real fruit completes shared half, exact shortage and pack goals, stale/remote guard, saved ownership and actual next breakfast consumption passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
