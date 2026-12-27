const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[-8,-7.1];g.grace=90;const b=g.free,k=b.kit,now=b.minutes
 k.items.testCrate={type:'storageCrate',place:'pack',left:0};recalcKit();g.scrap=10;g.water=8
 groundView();if(!ui.innerHTML.includes('role="tab"')||!ui.innerHTML.includes('>Storage</button>'))throw Error('Ground tabs missing')
 function action(label){const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));return row&&actions[row[1]]}
 function tap(label){const fn=action(label);if(!fn)throw Error('Missing '+label);fn()}
 tap('Place plastic storage crate');const id=pileNear(),p=k.piles[id];if(!p?.kind)throw Error('Real storage fixture missing')
 tap('Store batch · Scrap metal');const stale=action('Store 5');g.scrap--;stale();if(p.stock.scrap||g.scrap!==9)throw Error('Stale batch changed stock')
 g.scrap=10;groundView();tap('Store batch · Scrap metal');tap('Store 5')
 if(p.stock.scrap!==5||g.scrap!==5||storageLoad(id)!==10||b.minutes!==now)throw Error('Weighted store count')
 if(action('Store batch · Scrap metal'))throw Error('Overfull bulk allowed')
 tap('Drop scrap');if(storageLoad(id)!==12||g.scrap!==4)throw Error('Single preserved')
 tap('Take batch · Scrap metal');const remote=action('Take 3');g.p=[20,20];remote();if(p.stock.scrap!==6||g.scrap!==4)throw Error('Remote bulk take')
 g.p=[-8,-7.1];groundView();tap('Take batch · Scrap metal');tap('Take 3')
 if(p.stock.scrap!==3||g.scrap!==7||storageLoad(id)!==6||b.minutes!==now)throw Error('Bulk take conservation')
 g.p=[20,20];groundView();tap('Store batch · Clean water');tap('Store 3');const id2=pileNear()
 if(id2===id||k.piles[id2].stock.water!==3||g.water!==5||b.minutes!==now)throw Error('New ground batch failed')
 groundView();tap('Take batch · Clean water');tap('Take 3');if(k.piles[id2]||g.water!==8)throw Error('Empty pile cleanup')
 create(true);start(true);groundView();if(ui.innerHTML.includes('ground-shell')||ui.innerHTML.includes('Store batch'))throw Error('Legacy ground changed')
 console.log('Groundwork: tabs, finite new pile and weighted container batches, remote/stale rejection, single actions and exact paused clock passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
