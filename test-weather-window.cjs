const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.foes=[];g.grace=80;g.p=[0,0];b.minutes=1000;b.wetness=45;b.coldStrain=30;k.items={};k.slots={};recalcKit()
 const rows=weatherWindowRows(),first=rows[0],last=rows[3],close=(x,y)=>Math.abs(x-y)<1e-7
 if(rows.length!==4||first.delta!==30||last.delta!==180||last.wetMinutes>180||last.heavyMinutes>180||!close(last.wet,wetnessAfter(45,1000,1180,false,false))||!close(last.insideWet,0)||!close(last.insideCold,0))throw Error('Actual forecast wrong '+JSON.stringify(rows))
 const a=routeWeatherWindow(1003,43.5),c=routeWeatherWindow(1003,12.25),d=routeWeatherWindow(1015.25,31.25);if(!close(a.wetMinutes,c.wetMinutes+d.wetMinutes)||!close(a.heavyMinutes,c.heavyMinutes+d.heavyMinutes))throw Error('Partial interval weather mismatch')
 if(!timePreview(60,false,true).includes('Outdoor route')||timePreview(60,false,true,1,true).includes('Outdoor route'))throw Error('Exposed route quote or sheltered vehicle wrong')
 const before=b.minutes;weatherOutlookMenu();if(b.minutes!==before||!ui.innerHTML.includes('Sheltered')||!ui.innerHTML.includes('180 min'))throw Error('Read-only forecast wrong')
 nutritionMenu();if(!ui.innerHTML.includes('Weather window'))throw Error('Weather entry missing')
 advanceField(30,1,false,true);if(!close(b.wetness,first.wet)||!close(b.coldStrain,first.cold))throw Error('Predicted exposure differs from actual')
 create(true);start(true);nutritionMenu();if(ui.innerHTML.includes('Weather window')||timePreview(60,false,true).includes('Outdoor route'))throw Error('Legacy forecast leaked')
 console.log('Weather Window: exact actual quarter-hour route conditions, partial intervals, outdoor/sheltered projections and real elapsed time equality passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
