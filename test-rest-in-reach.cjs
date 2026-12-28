const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const row=label=>{const r=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label));return r&&actions[r[1]]},tap=label=>{const a=row(label);if(!a)throw Error('Missing '+label);a()}
 create(true,true);start(true,true);g.p=[-8,-8.4];g.foes=[];g.grace=90;g.cool=g.evade=0;const b=g.free;b.minutes=900;b.nextRain=1080;b.security={condition:1,door:{closed:true,wear:0}}
 const raw=JSON.stringify(g);diner();const s=ui.innerHTML,i=s.indexOf('class="tab-lead"'),j=s.indexOf('Next scheduled',i),dock=s.indexOf('class="action-dock"')
 if(i<0||j<=i||dock<=j||!s.slice(i,j).includes('Review next event')||(s.match(/Review next event/g)||[]).length!==1||!s.slice(dock).includes('Step away')||!s.slice(dock).includes('Open pack')||JSON.stringify(g)!==raw)throw Error('Actual Rest lead ordering/unique action/dock state')
 tap('Review next event');if(!ui.innerHTML.includes('Wait awake until')||JSON.stringify(g)!==raw)throw Error('Lead altered original confirmation')
 tap('Back to diner');redPineDoorWrite(false,0);diner();if(row('Review next event'))throw Error('Blocked shortcut enabled')
 create(true);start(true);diner();if(ui.innerHTML.includes('tab-lead'))throw Error('Legacy layout altered')
 console.log('Rest in Reach: unique original next-event lead, compact status and fixed actual dock, original guarded confirmation and legacy unchanged passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
