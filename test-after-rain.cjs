const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free
 const checks=[];for(let i=0;i<2880;i+=5){const rain=seasonalRain(i),wet=groundMoistureAt(i);if(!Number.isFinite(wet)||wet<0||wet>1)throw Error('Moisture out of bounds');if(rain<.18&&wet>.38)checks.push(i)}
 if(!checks.length)throw Error('No retained moisture after shower')
 const t=checks[0],first=groundMoisture(t);groundMoisture(t+500);if(first!==groundMoisture(t)||first<.35)throw Error('Clock-derived moisture not deterministic')
 if(!wetSurfaceStep([0,0],t)||wetSurfaceStep([-8,-8],t)||wetSurfaceStep([-22,8],t))throw Error('Wet outdoor versus sheltered step wrong')
 b.minutes=t;g.p=[0,0];nutritionMenu();if(!ui.innerHTML.includes('Outdoor surfaces')||!ui.innerHTML.includes(roadMoistureLabel(t)))throw Error('Weather readout missing')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(groundMoisture(g.free.minutes)!==first)throw Error('Reload changed weather moisture')
 create(true);start(true);g.free.minutes=t;nutritionMenu();if(ui.innerHTML.includes('Outdoor surfaces'))throw Error('Legacy weather display changed')
 console.log('After the Rain: deterministic bounded historical weather, retained drying, sheltered sound separation, actual weather readout and reload passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
