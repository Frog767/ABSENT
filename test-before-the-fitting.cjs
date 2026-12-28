const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-8.4];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.scrap=0;g.parts=0;b.filter=true;b.security={condition:1,door:{closed:true,wear:0}}
 if(fieldFittingReadiness().length)throw Error('Unsearched sources exposed')
 const h0=firHomes[0],h1=firHomes[1],s0=firState(h0),s1=firState(h1);s0.visited=true;s0.stock={1:{scrap:0}};s0.fittingsSalvaged=true;s1.visited=true;s1.stock={1:{food:0}};s1.stove={until:0}
 b.stock[0]={food:0,water:0};b.pantryFittingsSalvaged=true;b.stock[2]={scrap:1,parts:0};b.kit.items.fittingWrench={type:'bar',place:'pack',left:4};recalcKit()
 const raw=JSON.stringify(g),rows=fieldFittingReadiness(),garage=rows.find(r=>r.target==='point-2')
 if(rows.length!==4||rows.filter(r=>r.state==='spent').length!==2||rows.filter(r=>r.state==='fitted').length!==1||garage.state!=='occupied'||garage.units!==1||garage.gear!==kitIds('t2').length||fieldFittingSources().length||JSON.stringify(g)!==raw)throw Error('Actual independent readiness wrong '+JSON.stringify(rows))
 fieldRainExpansionMenu();if(!ui.innerHTML.includes('Inspected fitting readiness')||!ui.innerHTML.includes('Fitting already recovered')||!row('Mark checked cabinet at Blackwater garage')||JSON.stringify(g)!==raw)throw Error('Actual catchment readiness absent')
 const stale=row('Mark checked cabinet at Blackwater garage');b.stock[2].scrap=0;for(const id of kitIds('t2'))b.kit.items[id].place='pack';recalcKit();stale();if(b.localWalk||row('Mark checked cabinet at Blackwater garage')||fieldFittingSources().length!==1||fieldFittingReadiness().find(r=>r.target==='point-2').state!=='ready')throw Error('Stale occupied mark or exact eligible transition')
 b.stock[2].parts=1;fieldRainExpansionMenu();tap('Mark checked cabinet at Blackwater garage');if(b.localWalk!=='point-2'||g.scrap||g.parts||b.stock[2].parts!==1||b.garageFittingsSalvaged)throw Error('Checked approach moved resources');clearLocalWalk()
 fieldBaseSafetyMenu();if(!ui.innerHTML.includes('Inspected fitting readiness')||!row('Mark checked cabinet at Blackwater garage'))throw Error('Watch actual occupied lead missing')
 g.p=districts[1].slice(0,2);stream();g.foes=[];fieldRainExpansionMenu();if(row('Mark checked cabinet at Blackwater garage')||!ui.innerHTML.includes('Inspected fitting readiness'))throw Error('Remote mark or hidden inspection')
 create(true);start(true);if(fieldFittingReadiness().length)throw Error('Legacy changed')
 console.log('Before the Fitting: actual inspected spent/fitted/ordinary gear readiness, distinct eligibility, exact local mark, stale/remote/legacy and no resources moved passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
