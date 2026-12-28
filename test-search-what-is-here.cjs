const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=countyDogStop.slice();cx=g.p[0];cz=g.p[1];g.foes=[];g.grace=80;g.cool=g.evade=0;g.hunger=g.thirst=10;g.quiet=true
 const q=fieldLocalChoices();if(q[0]?.label!=='Penny'||!q.some(x=>x.id==='local-search:4'))throw Error('Actual bus stop overlap missing '+JSON.stringify(q))
 const raw=JSON.stringify(g);fieldLocalChoiceMenu();if(!ui.innerHTML.includes('Search stop')||JSON.stringify(g)!==raw)throw Error('Preview mutated')
 const stale=action('Search stop');g.p=[0,0];stale();if(scouting||b.stock[4])throw Error('Remote search started')
 g.p=countyDogStop.slice();g.foes=[];fieldLocalChoiceMenu();const danger=action('Search stop');g.foes=[{hp:1,p:g.p.slice()}];danger();if(scouting||b.stock[4])throw Error('Unsafe search started')
 g.foes=[];fieldLocalChoiceMenu();const before=b.minutes;action('Search stop')();if(mode!=='play'||scouting?.i!==4||b.minutes!==before||b.stock[4])throw Error('Actual timed alternative did not resume')
 for(let i=0;i<100&&mode==='play';i++)update(.025);if(mode!=='loot'||!ui.innerHTML.includes('Lunch bag')||b.stock[4]?.food!==2)throw Error('Original finite timed search did not complete')
 const food=g.food;action('Take tinned meal')();if(g.food!==food+1||b.stock[4].food!==1)throw Error('Actual finite take incorrect')
 create(true);start(true);if(fieldLocalChoices().length)throw Error('Legacy changed')
 console.log('Search What Is Here: real Penny/stop overlap, timed search resumes play, actual finite loot and stale/danger/legacy guards.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
