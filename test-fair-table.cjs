const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const choose=text=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(text)&&actions[r[1]]);if(!row)throw Error('Missing '+text+' in '+mode);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[-8,-8];g.foes=[];g.grace=80;const b=g.free;b.len={work:false};b.dee={maintenance:false};b.rhea={work:false};b.noel={work:false};b.inez={work:false};b.rations={enabled:true};b.minutes=1440+479;b.store.food=2;b.store.water=2
 if(tableForecast(b).rows.map(q=>q.name).join(',')!=='June,Len,Dee,Rhea,Noel,Inez')throw Error('Fixed default changed')
 tableForecastMenu();choose('Rotate all residents');if(tablePriority(b)!=='circle')throw Error('Choice not applied')
 const f=tableForecast(b);if(f.rows.map(q=>q.name).join(',')!=='June,Dee,Rhea,Noel,Inez,Len'||f.rows[0].food!==true||f.rows[1].water!==true||f.rows[2].food!==false)throw Error('Actual rotating forecast wrong')
 advanceField(1)
 if(!b.rations.food||!b.dee.food||!b.dee.water||b.len.food||b.rhea.food||b.noel.food||b.inez.food||b.store.food||b.store.water)throw Error('Actual rotation differed from forecast')
 b.store.food=2;b.store.water=2;residentMorning();if(b.store.food!==2||b.store.water!==2)throw Error('Duplicate breakfast')
 b.minutes=2*1440+479;const next=tableForecast(b);if(next.rows[1].name!=='Rhea')throw Error('Rotation did not progress');advanceField(1);if(!b.rhea.food||!b.rhea.water||b.dee.food)throw Error('Second rotated result wrong')
 const rules=residentMealOrder(b,b.minutes);delete b.noel;const changed=residentMealOrder(b,b.minutes);if(rules.length!==5||changed.length!==4||changed.includes('noel'))throw Error('Roster changes not reflected')
 b.inez={arrives:b.minutes+1440,work:false};if(residentMealOrder(b,b.minutes).includes('inez')||!tableOrder(b,b.minutes+1440).some(q=>q.name==='Inez'))throw Error('Actual arrivals omitted or premature')
 save();menu();choose('Continue sandbox');if(tablePriority(g.free)!=='circle')throw Error('Rotation preference lost')
 create(true);start(true);g.p=[-8,-8];g.foes=[];g.free.len={work:false};g.free.dee={work:false};g.free.tablePriority='circle';if(tablePriority(g.free)!=='len')throw Error('Legacy got new policy')
 console.log('Fair Table: existing default, saved opt-in all-resident rotation, six-person forecast and exact allocation, no repeated breakfast, actual membership/arrival and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
