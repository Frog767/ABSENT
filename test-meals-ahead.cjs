const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,enabled=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||enabled&&!actions[row[1]]||!enabled&&actions[row[1]])throw Error('Unexpected '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;const b=g.free;b.minutes=1000;b.nextRain=1080;b.helped=true;b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.rhea={arrives:2000,work:false};b.roundsOn=false;b.store.food=3;b.store.water=30;b.bed={crop:'cress',stage:2,portions:2,due:3400};b.gardenTable=true;b.mech={installed:true,until:2200};b.coldReserve={shared:true}
 const put=(id,type,place,until)=>b.kit.items[id]={type,place,left:0,until}
 put('warmRoll','roll',freshShelf,2100);put('pearA','pear',freshShelf,2500);put('appleA','apple',freshShelf,3500);put('expBerry','berries',freshShelf,1500);put('coldRoll','roll',coldShelf,1700);put('rawPrivate','fishRaw',coldShelf,5000);put('personalRoll','roll','pack',9999)
 const before=JSON.stringify(g),q=countyFoodBudget(b)
 if(q.start!==3||q.startGarden!==2||q.rows[0].demand!==3||q.rows[0].shelfMeals!==3||q.rows[0].expired!==1||q.rows[0].tins!==3||q.rows[0].garden!==2||q.rows[1].demand!==4||q.rows[1].gardenMeals!==1||q.rows[1].tinsUsed!==3||q.rows[1].shortage!==0||q.rows[2].shortage!==4||q.firstShort!==4800||JSON.stringify(g)!==before)throw Error('Food horizon '+JSON.stringify(q))
 countyFoodBudgetMenu();if(!ui.innerHTML.includes('Three-breakfast food outlook')||JSON.stringify(g)!==before)throw Error('Food report mutated game')
 const rawStore=JSON.stringify(b.store),stale=action('Open shared locker');g.p=[12,12];stale();action('Open shared locker',false);if(JSON.stringify(b.store)!==rawStore)throw Error('Remote locker altered stock')
 g.p=[-8,-7.1]
 for(const row of q.rows){advanceField(row.at-b.minutes);if(b.store.food!==row.tins||freshMeals(b.minutes)!==row.remainingFresh||(b.bed?.portions||0)!==row.garden)throw Error('Timed meal parity '+JSON.stringify({row,tins:b.store.food,fresh:freshMeals(),bed:b.bed}))}
 if(!b.kit.items.personalRoll||!b.kit.items.rawPrivate)throw Error('Private/raw food consumed')
 b.coldReserve.shared=false;put('privateCold','roll',coldShelf,9999);b.gardenTable=false;b.bed={crop:'cress',stage:2,portions:2,due:9999};const no=countyFoodBudget(b);if(no.startGarden||no.rows[0].shelfMeals||no.rows[0].gardenMeals)throw Error('Private cold or unapproved garden counted')
 create(true);start(true);tableForecastMenu();if(ui.innerHTML.includes('Three-breakfast food outlook'))throw Error('Legacy outlook leaked')
 console.log('Meals Ahead: actual expiry/cold power and one-time shelf/garden/tin breakfast parity, arrival demand, remote guard, private foods, legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
