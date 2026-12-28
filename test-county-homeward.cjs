const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);g.foes=[];g.p=districts[1].slice(0,2);g.grace=90;stream()
 if(fieldReturnTarget()||!fieldCountyReturnTarget()||fieldCountyReturnTarget().district!=='Four Corners')throw Error('Remote target not actual')
 const b=g.free,initial=JSON.stringify([g.p,b.minutes,g.food,g.water,g.stam]);fieldPack()
 if(!ui.innerHTML.includes('Plan county return')||!ui.innerHTML.includes('Red Pine Diner'))throw Error('Remote field shortcut absent')
 pick('Plan county return')();if(!ui.innerHTML.includes('Four Corners')||!ui.innerHTML.includes('Travel now')||initial!==JSON.stringify([g.p,b.minutes,g.food,g.water,g.stam]))throw Error('Quote moved player or charged resources')
 pick('Cancel')();if(initial!==JSON.stringify([g.p,b.minutes,g.food,g.water,g.stam]))throw Error('Cancel changed state')
 fieldPack();pick('Plan county return')();const quoted=countyWalkPlan(0);pick('Travel now')()
 if(here().site!==0||b.minutes-JSON.parse(initial)[1]!==quoted.minutes||g.food!==JSON.parse(initial)[2]||g.water!==JSON.parse(initial)[3])throw Error('Existing real travel not used')
 if(fieldCountyReturnTarget()||!fieldReturnTarget())throw Error('Wrong local fallback')
 create(true);start(true);g.p=districts[1].slice(0,2);if(fieldCountyReturnTarget()||fieldCountyReturnRows().length)throw Error('Legacy changed')
 console.log('County Homeward: actual remote district/distance, direct quote, cancellation, conserved stock, original explicit travel and local fallback passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
