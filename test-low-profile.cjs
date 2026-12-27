const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);lowProfileControls=false;play();if(ui.innerHTML.includes('bar low-profile'))throw Error('Standard controls changed')
 toggleLowProfile();if(!lowProfileActive()||localStorage.getItem('absent-low-profile-controls')!=='on')throw Error('Preference not saved');play()
 if(!ui.innerHTML.includes('bar low-profile'))throw Error('Low profile markup missing')
 for(const i of [1,2,3,5,6,7,8])if(!ui.innerHTML.includes('data-i="'+i+'"')||typeof actions[i]!=='function')throw Error('Action not retained')
 toggleLowProfile();play();if(ui.innerHTML.includes('bar low-profile')||localStorage.getItem('absent-low-profile-controls')!=='off')throw Error('Standard restore failed')
 console.log('Clear Controls: saved reversible profile, stable action IDs, all original handlers and standard restoration passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
