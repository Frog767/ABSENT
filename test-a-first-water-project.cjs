const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const pick=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.food=1;g.water=1;g.scrap=0;g.parts=0
 const raw=JSON.stringify(g);firstDayPlan();const a=firstDayFacts().waterProject
 if(a.scrap||a.fuse||a.ready||a.installed||!ui.innerHTML.includes('Red Pine water project')||JSON.stringify(g)!==raw||b.stock[2])throw Error('Read-only project revealed or changed stock')
 const mark=pick('Mark garage walk'),pos=g.p.slice(),before=b.minutes;mark()
 if(b.localWalk!=='point-2'||String(g.p)!==String(pos)||g.scrap||g.parts||b.minutes!==before)throw Error('Route moved/paid before play')
 firstDayPlan();if(ui.innerHTML.includes('Mark garage walk'))throw Error('Already marked duplicate')
 b.stock[0]={food:0,water:0};g.scrap=2;g.parts=1;firstDayPlan();const ready=firstDayFacts().waterProject
 if(!ready.ready||firstDayFacts().priority!=='Fit the rain filter'||!ui.innerHTML.includes('Open filter upgrade'))throw Error('Ready project not shown')
 const upgrade=pick('Open filter upgrade');upgrade();if(panelTabs['base-shell']!==2||!ui.innerHTML.includes('Fit rain filter')||b.filter||g.scrap!==2||g.parts!==1)throw Error('Upgrade navigation paid or missing')
 pick('Fit rain filter')();if(!b.filter||g.scrap||g.parts)throw Error('Actual installation failed')
 firstDayPlan();if(!ui.innerHTML.includes('Rain filter fitted')||ui.innerHTML.includes('Open filter upgrade'))throw Error('Installed status wrong')
 b.filter=false;g.scrap=2;g.parts=1;firstDayPlan();const stale=pick('Open filter upgrade');g.p=[12,12];stale();if(b.filter||ui.innerHTML.includes('Open filter upgrade')||g.scrap!==2)throw Error('Remote stale guard failed')
 console.log('A First Water Project: actual material readout, guarded non-moving garage mark, direct physical upgrade no premature cost, installed state and remote denial.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
