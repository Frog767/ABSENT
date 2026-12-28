const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-7.1];g.foes=[];g.cool=g.evade=0;g.scrap=1;g.parts=0;b.store.scrap=2;b.store.parts=1;b.stock[2]={scrap:3,parts:2}
 const raw=JSON.stringify(g),q=fieldHomeMaterials();if(q.projects.map(p=>p.name).join(',')!=='Rain filter,Watch post,Fit diner door')throw Error('Missing actual projects')
 const scrap=q.materials[0],fuse=q.materials[1];if(scrap.need!==6||scrap.carried!==1||scrap.locker!==2||scrap.other!==3||scrap.missing!==5||scrap.afterLocker!==3||fuse.need!==2||fuse.carried!==0||fuse.locker!==1||fuse.other!==2||fuse.afterLocker!==1||q.added!==12||q.projected!==q.load+12)throw Error('Incorrect actual project quote '+JSON.stringify(q))
 firstDayPlan();action('Review home materials')();if(!ui.innerHTML.includes('Materials for home')||!ui.innerHTML.includes('Carrying all remaining material')||JSON.stringify(g)!==raw)throw Error('Review changed state')
 const stale=action('Find recorded scrap metal');b.stock[2].scrap=2;stale();if(mode!=='pack'||!ui.innerHTML.includes('Other recorded 2')||b.supplyBearing)throw Error('Stale recorded material review')
 action('Find recorded scrap metal')();if(!ui.innerHTML.includes('Supply ledger')||!ui.innerHTML.toLowerCase().includes('garage'))throw Error('Missing actual recorded location')
 fieldHomeMaterialsMenu();const danger=action('Review shared locker');g.foes=[{p:g.p.slice(),hp:1}];danger();if(mode!=='pack'||ui.innerHTML.includes('Review home materials'))throw Error('Unsafe local material review');g.foes=[]
 g.p=[0,0];if(fieldHomeMaterials())throw Error('Unrecorded remote project quote');g.p=[-8,-7.1];b.filter=true;let mid=fieldHomeMaterials();if(mid.materials[0].need!==4||mid.materials[1].need!==1)throw Error('Filter cost double counted')
 b.security={condition:3};mid=fieldHomeMaterials();if(mid.materials[0].need!==2||mid.materials[1].need!==1)throw Error('Watch cost double counted');b.security.door={closed:false,wear:0};if(fieldHomeMaterials())throw Error('Complete project still shown')
 create(true);start(true);if(fieldHomeMaterials())throw Error('Legacy material quote')
 console.log('Materials for Home: exact combined original requirements, separate recorded stock, double scrap weight, read-only, live stale and danger guard, completed projects and legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
