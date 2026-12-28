const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free,k=b.kit;g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=10;g.scrap=0;g.parts=0;b.filter=true;b.security={condition:1,door:{closed:true,wear:0}}
 if(townFittingsQuote(2)||fieldFittingSources().some(f=>f.target==='point-2'))throw Error('Unsearched bench revealed')
 b.stock[0]={food:0,water:0};b.stock[2]={scrap:0,parts:0};if(kitIds('t2').length&&townFittingsQuote(2))throw Error('Uncollected native gear ignored')
 for(const id of [...kitIds('t0'),...kitIds('t2')])k.items[id].place='pack';k.items.salvageHammer={type:'workHammer',place:'pack',left:10};recalcKit()
 let facts=fieldFittingSources(),raw=JSON.stringify(g);if(facts.length!==2||!facts.some(f=>f.target==='point-0')||!facts.some(f=>f.target==='point-2')||JSON.stringify(g)!==raw)throw Error('Actual known town records '+JSON.stringify(facts))
 const old=fieldRainExpansionFacts();if(old.materials[0].other||old.fittings.length!==2||JSON.stringify(g)!==raw)throw Error('Fittings counted as ordinary stock')
 fieldRainExpansionMenu();if(!ui.innerHTML.includes('Known optional fitting salvage')||!ui.innerHTML.includes('Blackwater garage')||JSON.stringify(g)!==raw)throw Error('Actual catchment report missing');tap('Mark fittings at Blackwater garage');if(b.localWalk!=='point-2'||g.scrap||b.garageFittingsSalvaged)throw Error('Original walking mark or material changed')
 clearLocalWalk();g.p=[-8,8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;const q=townFittingsQuote(2);if(!q?.local||!q.afford||!q.id)throw Error('Actual garage reach missing '+JSON.stringify(q))
 rummage(2);tap('Review parts bench fitting');const stale=row('Recover one scrap');b.stock[2].scrap=1;stale();if(g.scrap||b.garageFittingsSalvaged)throw Error('Stale nonempty stock accepted');b.stock[2].scrap=0
 townFittingsMenu(2);const remote=row('Recover one scrap');g.p=[30,30];remote();if(g.scrap||b.garageFittingsSalvaged)throw Error('Remote work accepted');g.p=[-8,8.4]
 townFittingsMenu(2);const unsafe=row('Recover one scrap');g.cool=1;unsafe();if(g.scrap||b.garageFittingsSalvaged)throw Error('Unsafe work accepted');g.cool=0
 townFittingsMenu(2);const t=b.minutes,left=k.items[q.id].left;tap('Recover one scrap');if(g.scrap!==1||b.minutes!==t+20||k.items[q.id].left!==left-1||!b.garageFittingsSalvaged||b.pantryFittingsSalvaged||townFittingsQuote(2)||b.stock[2].scrap||b.stock[2].parts||!ui.innerHTML.includes('Parts bench fitting · Salvaged'))throw Error('Finite independent fitting cost or stock wrong')
 if(fieldFittingSources().length!==1||fieldFittingSources()[0].target!=='point-0')throw Error('Spent fitting remained or pantry lost')
 save();menu();tap('Continue sandbox');if(!g.free.garageFittingsSalvaged||g.scrap!==1||townFittingsQuote(2))throw Error('Persisted exhaustion missing')
 create(true);start(true);if(townFittingsQuote(2)||fieldFittingSources().length)throw Error('Legacy changed')
 console.log('Known Fittings: unsearched/native gear/ordinary stock guards, unified separate actual pantry and garage records, original route, exact cost/ownership/stale/unsafe and offline save state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
