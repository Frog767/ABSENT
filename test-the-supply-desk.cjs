const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);actions[row[1]]()}
 create(true,true);start(true,true);g.p=[-8,-7.1];g.foes=[];const b=g.free;b.helped=true;b.store.water=3;b.filter=true;b.filterUsed=1;b.bed={crop:'cress',stage:0};b.minutes=480;b.nextRain=1080;b.trip={item:'food',n:2,back:570,place:'the orchard'}
 const raw=JSON.stringify(g);supplyBoard(diner,'Back to diner');if(!ui.innerHTML.includes('Stock & outlook')||!ui.innerHTML.includes('Morning priority')||!ui.innerHTML.includes('2 clean if unchanged')||!ui.innerHTML.includes('Rain-only harvest D3 · 02:00')||JSON.stringify(g)!==raw)throw Error('Read-only stock/outlook incorrect')
 pick('Find known clean water');if(!ui.innerHTML.includes('Filter · Clean water · Selected')||!ui.innerHTML.includes('3 clean water')||JSON.stringify(g)!==raw)throw Error('Known water ledger changed actual stock')
 pick('Back');if(!ui.innerHTML.includes('Stock & outlook'))throw Error('Stock board did not return')
 panelTabs['supply-board-shell']=1;supplyBoard(diner,'Back to diner');const trip=JSON.stringify(b.trip),store=JSON.stringify(b.store);pick('Water reserve')
 if(b.order!=='water'||JSON.stringify(b.trip)!==trip||JSON.stringify(b.store)!==store||b.minutes!==480||panelTabs['supply-board-shell']!==1)throw Error('Assignment redirected trip or changed stock')
 create(true);start(true);supplyBoard();if(ui.innerHTML.includes('Stock & outlook')||ui.innerHTML.includes('Find known clean water'))throw Error('Legacy board changed')
 console.log('The Supply Desk: read-only actual stock/renewable outlook, clean-water ledger, unchanged live trip and stock on priority, legacy isolated.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
