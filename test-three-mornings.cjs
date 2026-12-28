const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=(label,enabled=true)=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));if(!row||enabled&&!actions[row[1]]||!enabled&&actions[row[1]])throw Error('Unexpected '+label);return actions[row[1]]}
 const set=(rain=1080)=>{create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];g.cool=0;g.evade=0;g.grace=60;const b=g.free;b.minutes=1000;b.nextRain=rain;b.filter=true;b.filterUsed=11;b.store.food=30;b.store.water=2;b.rations={enabled:true};b.len={work:false};b.dee={maintenance:false};b.rhea={arrives:2000,work:false};b.roundsOn=false;return b}
 let b=set(),before=JSON.stringify(g),q=countyWaterBudget(b),clean=countyWaterBudget(b,true)
 if(q.rows.length!==3||q.rows[0].collected!==1||q.rows[0].demand!==3||q.rows[1].demand!==4||q.rows[1].shortage!==4||q.firstShort!==3360||clean.rows[0].collected!==2||clean.rows[0].after!==1||clean.rows[1].shortage!==1||JSON.stringify(g)!==before)throw Error('Forecast timing '+JSON.stringify({q,clean}))
 countyWaterBudgetMenu();if(!ui.innerHTML.includes('Three-breakfast water outlook')||!ui.innerHTML.includes('If cleaned now')||JSON.stringify(g)!==before)throw Error('Menu mutated state')
 const open=action('Open water station');g.p=[12,12];open();if(!ui.innerHTML.includes('Three-breakfast water outlook'))throw Error('Remote shortcut opened work');action('Open water station',false)
 const verify=(cleanNow,rain)=>{let c=set(rain),q=countyWaterBudget(c,cleanNow);if(cleanNow){waterStation();action('Clean filter')();if(c.filterUsed!==0||c.minutes!==1030)throw Error('Actual cleaning mismatch')}
  for(const row of q.rows){advanceField(row.at-c.minutes);if(c.store.water!==row.after||filterLeft(c)!==row.left)throw Error('Actual event mismatch '+JSON.stringify({cleanNow,rain,row,water:c.store.water,left:filterLeft(c)}))}
  return q
 }
 verify(false,1080);verify(true,1080);const atRain=verify(true,1030);if(atRain.rows[0].collected!==1||atRain.rows[0].left!==12)throw Error('Rain during cleaning must use old capacity')
 b=set();b.filter=false;const no=countyWaterBudget(b);if(no.rate||no.rows.some(r=>r.collected))throw Error('Unbuilt filter invented clean water')
 b.nextRain=b.minutes;if(countyWaterBudget(b)!==null)throw Error('Invalid rain deadline forecast')
 create(true);start(true);waterStation();if(ui.innerHTML.includes('Three-breakfast water outlook'))throw Error('Legacy forecast leaked')
 console.log('Three Mornings: actual three breakfast/rain comparisons, cleaning before/at rain, arrival demand, read-only/remote guards, unbuilt and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
