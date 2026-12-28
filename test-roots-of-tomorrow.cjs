const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);g.foes=[];g.p=[-8,-7.1];const b=g.free;b.minutes=480;b.nextRain=1080
 if(gardenOutlook(b).state!=='unbuilt')throw Error('Fresh tray invented')
 b.bed={};if(gardenOutlook(b).state!=='empty')throw Error('Empty tray not recognized')
 b.bed={crop:'cress',stage:0};const q=gardenOutlook(b),raw=JSON.stringify(b)
 if(q.state!=='dry'||q.next!==1080||q.earliest!==1440||q.rainOnly!==3000||q.remaining!==2||q.portions!==2)throw Error(JSON.stringify(q))
 gardenOutlookMenu();if(!ui.innerHTML.includes('D3 · 02:00')||JSON.stringify(b)!==raw)throw Error('Read-only forecast changed world')
 advanceField(600);const wet=gardenOutlook(b)
 if(wet.state!=='wet'||wet.next!==1560||wet.earliest!==2040||wet.rainOnly!==3000)throw Error(JSON.stringify(wet))
 advanceField(wet.rainOnly-b.minutes);const ripe=gardenOutlook(b)
 if(ripe.state!=='ripe'||ripe.portions!==2||ripe.expires!==4440)throw Error('Rain-only forecast not actual: '+JSON.stringify(ripe))
 g.p=[12,12];gardenOutlookMenu();if(!ui.innerHTML.includes('Return to Red Pine'))throw Error('Remote garden access')
 const remote=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(q=>q[2]==='Open kitchen garden');if(remote&&actions[remote[1]])throw Error('Remote kitchen activated')
 b.minutes=480;b.nextRain=1080;b.bed={crop:'cress',stage:0,due:1080}
 const tied=gardenOutlook(b);if(tied.earliest!==1560||tied.rainOnly!==1560)throw Error('Same-time growth-before-rain not reflected')
 advanceField(1080);if(gardenOutlook(b).state!=='ripe')throw Error('Same-time actual rain harvest mismatch')
 console.log('Roots of Tomorrow: exact dry/wet/ripe forecast, real rain-only clock and tied event order, no state change, remote access denied.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
