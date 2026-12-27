const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1]
 const b=g.free,s=b.store;g.scrap=4;g.parts=2;b.minutes=1060;b.nextRain=1080;b.filterUsed=4;b.filter=true
 const press=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable in '+mode);actions[row[1]]()}
 if(rainCatchRate(b)!==2||filterLeft(b)!==8)throw Error('old filter default')
 waterStation();press('Expand rain catchment');press('Back to water station')
 if(b.rainCatchment||b.minutes!==1060||g.scrap!==4)throw Error('cancel mutated')
 press('Expand rain catchment');g.foes=[{hp:1,p:g.p.slice()}];press('Fit expanded catchment')
 if(b.rainCatchment||b.minutes!==1060||g.scrap!==4)throw Error('unsafe installation')
 g.foes=[];waterStation();press('Expand rain catchment');press('Fit expanded catchment')
 if(!b.rainCatchment||rainCatchRate(b)!==3||g.scrap!==1||g.parts!==1||b.minutes!==1105||b.filterUsed!==6||s.water!==2)throw Error('construction crossed rain or resource accounting')
 advanceField(b.nextRain-b.minutes)
 if(s.water!==5||b.filterUsed!==9||maintenancePlan(b).kind!=='filter')throw Error('expanded rain and maintenance threshold')
 advanceField(1440);if(s.water!==8||b.filterUsed!==12)throw Error('exact remaining capacity')
 advanceField(1440);if(s.water!==8||b.filterUsed!==12)throw Error('clogged filtered rain')
 waterStation();press('Clean filter');if(b.filterUsed!==0)throw Error('clean actual filter')
 b.filterUsed=11;advanceField(b.nextRain-b.minutes)
 if(s.water!==9||b.filterUsed!==12)throw Error('partial rain exactly last slot')
 b.filterUsed=9;b.dee={maintenance:true};s.food=1;s.water=1;advanceField(nextBreakfast()-b.minutes)
 if(b.filterUsed!==0||b.dee.done!=='Cleaned rain filter'||s.water!==0)throw Error('Dee upkeep after breakfast')
 save();menu();actions[0]();if(rainCatchRate(g.free)!==3||filterLeft(g.free)!==12)throw Error('upgrade reload')
 console.log('Rain catchment: resource/time cost, unsafe/cancel guard, rain crossing, finite capacity, no free filter reset, resident upkeep and save passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
