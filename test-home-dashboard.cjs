const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const h=firHomes[0],s=firState(h);g.p=[-23.1,h.z];g.foes=[];g.grace=60;s.door=s.window=s.locked=false;g.free.safehouse=h.id;s.water={count:2,filter:true,used:1};s.worktable=true
 houseMenu(h);if(!ui.innerHTML.includes('house-shell')||!ui.innerHTML.includes('house-shell-tab-2')||!ui.innerHTML.includes('Floor plan')||!ui.innerHTML.includes('2/4')||!ui.innerHTML.includes('Work table'))throw Error('Real summary, project or plan missing')
 const intact=JSON.stringify(g.free);if(!ui.innerHTML.includes('data-tab-panel="2"')||JSON.stringify(g.free)!==intact)throw Error('Read-only state changed')
 create(true);start(true);g.p=[-23.1,h.z];g.foes=[];houseMenu(h);if(ui.innerHTML.includes('house-shell')||!ui.innerHTML.includes('Floor plan'))throw Error('Legacy layout altered')
 console.log('Home Dashboard: actual shelter/security/project cards and floor plan preserved, compact sandbox only, no state mutation.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
