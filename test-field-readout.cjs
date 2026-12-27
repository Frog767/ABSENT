const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true);start(true);if(compactHudActive()||ui.innerHTML.includes('hudHungerText'))throw Error('Legacy default changed')
 create(true,true);start(true,true);if(!compactHudActive()||!ui.innerHTML.includes('hudHungerText'))throw Error('New sandbox compact default absent')
 g.hunger=42.4;g.thirst=86.2;hud();if($('hudHungerText').textContent!=='42%'||$('hudThirstText').textContent!=='86%'||$('hudThirst').style.background!=='#ed7353')throw Error('Need readouts not real current game state')
 toggleCompactHUD();play();if(compactHudActive()||localStorage.getItem('absent-compact-hud')!=='off'||ui.innerHTML.includes('hudHungerText'))throw Error('Explicit standard ignored')
 create(true,true);start(true,true);if(compactHudActive())throw Error('Explicit standard overwritten')
 toggleCompactHUD();play();if(!compactHudActive()||localStorage.getItem('absent-compact-hud')!=='on')throw Error('Compact preference not saved')
 create(true);start(true);if(!compactHudActive()||ui.innerHTML.includes('hudHungerText'))throw Error('Legacy opt-in layout changed')
 console.log('Field Readout: new sandbox default, actual rounded need percentages, warning tint, explicit preference preservation and legacy opt-in behavior passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
