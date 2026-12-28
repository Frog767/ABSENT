const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return row&&actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];b.minutes=1070;b.nextRain=1080;b.filter=true;b.filterUsed=11;b.rainCatchment=true;b.rainReserve={count:5};b.store.water=3
 const q=countyWaterOutlook(b),raw=JSON.stringify(g);if(q.clean!==1||q.raw!==1||q.lost!==1||q.at!==1080||q.remaining!==1||q.locker!==3||q.reserve!==5)throw Error(JSON.stringify(q))
 waterOutlookMenu();if(JSON.stringify(g)!==raw||!action('Open water station')||!ui.innerHTML.includes('D1 · 18:00'))throw Error('Read-only forecast changed state or failed')
 const stale=action('Open water station');g.p=[12,12];stale();if(action('Open water station')||!ui.innerHTML.includes('Return to a quiet Red Pine'))throw Error('Remote access accepted')
 g.p=[-8,-7.1];advanceField(10);const after=countyWaterOutlook(b)
 if(b.store.water!==4||b.rainReserve.count!==6||b.filterUsed!==12||after.clean||after.raw||after.lost!==3||after.at!==2520)throw Error('Actual rain differed from forecast '+JSON.stringify(after))
 waterOutlookMenu();action('Open water station')();if(!ui.innerHTML.includes('Water station'))throw Error('Local station shortcut missing')
 fieldPack();if(!ui.innerHTML.includes('Water outlook'))throw Error('Field link missing')
 create(true);start(true);fieldPack();if(ui.innerHTML.includes('Water outlook'))throw Error('Legacy link leaked')
 console.log('The Next Rain: exact finite clean/raw/runoff quote, actual rain event, remote denial, safe direct existing station and legacy isolation.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
