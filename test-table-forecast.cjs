const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const lib="vm.runInContext(fs.readFileSync('vendor/shift-tools-v1.js','utf8'),ctx)"
const test=String.raw`{
 create(true);start(true);g.foes=[];g.p=[-8,-7.1]
 const b=g.free;let cases=0
 for(const policy of [undefined,'len','dee','alternate'])for(const day of [1,2])for(const june of [false,true])for(const arriving of ['home','exact','late','absent'])for(const stock of [[0,0,0],[1,1,0],[1,2,1],[2,0,2],[3,3,3]]){
  const at=(day-1)*1440+480;b.minutes=at-1;b.nextRain=999999;b.len={work:false,missed:2};b.dee=arriving==='absent'?undefined:{maintenance:false,missed:2,...(arriving==='home'?{}:{arrives:at+(arriving==='late'?1:0)})};b.rations={enabled:june};b.tablePriority=policy
  b.store={food:stock[0],water:stock[1],scrap:1,parts:0,kits:0};b.shiftNotes=[];b.kit.items={}
  if(stock[2]>=1){b.kit.items.apple={type:'apple',place:freshShelf,until:at+1};b.kit.items.banana={type:'banana',place:freshShelf,until:at+1}}
  if(stock[2]>=2)b.kit.items.roll={type:'roll',place:freshShelf,until:at+2}
  if(stock[2]>=3)b.kit.items.pear={type:'pear',place:freshShelf,until:at+3}
  b.kit.items.expired={type:'roll',place:freshShelf,until:at}
  const before=JSON.stringify(b),f=tableForecast(b)
  if(JSON.stringify(b)!==before)throw Error('forecast mutated state')
  const expectedOrder=[...(june?['June']:[]),...((policy==='dee'||policy==='alternate'&&day===2)&&['home','exact'].includes(arriving)?['Dee','Len']:['Len',...(['home','exact'].includes(arriving)?['Dee']:[])])]
  if(f.rows.map(r=>r.name).join()!==expectedOrder.join())throw Error('wrong priority '+JSON.stringify({policy,day,june,arriving,expectedOrder,f}))
  advanceField(1)
  for(const row of f.rows){const actual=row.name==='June'?b.rations:row.name==='Len'?b.len:b.dee;if(actual.food!==row.food||actual.water!==row.water)throw Error('forecast mismatch '+JSON.stringify({policy,day,june,arriving,stock,row,actual}))}
  if(b.store.water!==Math.max(0,stock[1]-f.need)||b.store.food!==Math.max(0,stock[0]-Math.max(0,f.need-f.fresh)))throw Error('incorrect stock deduction')
  if(!b.kit.items.expired)throw Error('expired food was served')
  if(['late','absent'].includes(arriving)&&b.dee?.day)throw Error('served absent Dee')
  cases++
 }
 b.len={};b.dee={};b.tablePriority=undefined;b.minutes=479;g.foes=[];g.p=[-8,-7.1]
 tableForecastMenu()
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error(label+' unavailable');actions[row[1]]()}
 const stock=JSON.stringify(b.store);pick('Alternate residents');if(tablePriority(b)!=='alternate'||JSON.stringify(b.store)!==stock)throw Error('policy selection modified stock')
 save();menu();actions[0]();if(tablePriority(g.free)!=='alternate')throw Error('policy lost on reload')
 console.log(cases+' actual morning comparisons: exact expiry, odd/even priority, June, arrivals, finite breakfast, stock snapshot and save passed')
}`
new Function('require','console',prefix+'\n'+lib+'\nrun('+JSON.stringify(test)+')')(require,console)
