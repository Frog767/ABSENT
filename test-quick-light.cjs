const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);if(ui.innerHTML.includes('id="quickLamp"'))throw Error('Unowned light control shown')
 const b=g.free;b.kit.items.quickLampTest={type:'flashlight',place:'pack',left:0,charge:30};recalcKit();play()
 if(!ui.innerHTML.includes('id="quickLamp"')||typeof actions[10]!=='function')throw Error('Actual control missing')
 const t=b.minutes;actions[10]();if(!activeFlashlight()||b.minutes!==t||Math.ceil(activeFlashlight().charge)!==30)throw Error('Quick switch changed time or charge')
 onkeydown({key:'l',repeat:false,preventDefault(){}});if(activeFlashlight())throw Error('Keyboard switch failed')
 actions[10]();advanceField(30);hud();if(activeFlashlight()||$('quickLamp').textContent!=='Lamp empty'||!$('quickLamp').disabled)throw Error('Empty switch state wrong')
 const id=groundPile();kitMove('quickLampTest',id);play();if(ui.innerHTML.includes('id="quickLamp"'))throw Error('Dropped control shown')
 create(true);start(true);g.free.kit.items.oldLamp={type:'flashlight',place:'pack',left:0,charge:30};play();if(ui.innerHTML.includes('id="quickLamp"')||activeFlashlight())throw Error('Legacy control leaked')
 console.log('Quick Light: actual carried-only HUD control, stable original action IDs, keyboard and direct switch, no time/charge cost, finite empty state and dropped/legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
