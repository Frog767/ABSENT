const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free;g.foes=[];b.minutes=1000;b.wetness=54;b.coldStrain=52;b.nutrition={day:dayNumber(),kcal:453,protein:16.7,water:237,untracked:2}
 nutritionMenu();const exact=JSON.stringify(g),report=ui.innerHTML
 for(const text of ['field-report-shell','field-report-body','453','16.7','237','Cold strain 52%','2 untracked servings','Weather window','Resume','<details>'])if(!report.includes(text))throw Error('Missing actual field value: '+text)
 const rows=weatherWindowRows();weatherOutlookMenu()
 for(const r of rows)for(const text of [r.delta+' min ·','Outside · clothes '+Math.round(r.wet)+'% wet','Sheltered · clothes '+Math.round(r.insideWet)+'% wet','Cold strain '+Math.round(r.cold)+'%','Cold strain '+Math.round(r.insideCold)+'%'])if(!ui.innerHTML.includes(text))throw Error('Missing exact forecast value: '+text)
 if(exact!==JSON.stringify(g))throw Error('Reading modified the actual survival state')
 create(true);start(true);nutritionMenu();if(ui.innerHTML.includes('Weather window')||ui.innerHTML.includes('Cold strain 52%'))throw Error('Legacy forecast leaked')
 console.log('Field Brief: actual current ledger, all four real forecast outcomes, read-only state and legacy mode passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
