const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 const action=label=>{const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith(label)&&actions[r[1]]);if(!row)throw Error('Missing '+label+' in '+mode);return actions[row[1]]}
 create(true,true);start(true,true);const b=g.free;g.p=[-8,-2.5];g.foes=[];g.cool=g.evade=0;b.security={condition:3,door:{closed:true,wear:0}}
 selectLocalWalk('point-0',0,0,'');const plot=localWalkPlot(),guide=localWalkGuide,raw=JSON.stringify(g);if(!plot.partial||plot.blockedReason!=='Shut diner entrance'||localHomeApproachReason('point-2',guide.end)||localHomeApproachReason('point-0',[0,0]))throw Error('Wrong actual partial approach reason '+JSON.stringify(plot))
 map();if(!ui.innerHTML.includes('to reachable approach · Shut diner entrance')||JSON.stringify(g)!==raw)throw Error('Read-only map failed')
 play();g.p=localWalkGuide.end.slice();path=[];if(!localWalkPartialNotice(localWalkGuide)||!msg.includes('Shut diner entrance · Open it to continue'))throw Error('Actual threshold reason not shown '+msg)
 g.p=[-8,-4.1];redPineDoorMenu();action('Open diner door')();if(redPineDoorState().closed||localWalkPlot().partial||localWalkPlot().blockedReason||b.localWalk!=='point-0')throw Error('Actual open did not restore complete route')
 g.p=[-8,-7.1];if(!localWalkArrival()||b.localWalk)throw Error('Actual arrival did not clear route')
 create(true);start(true);if(localHomeApproachReason('point-0',[-8,-4.5]))throw Error('Legacy route reason exposed')
 console.log('Home Approach: exact actual blocked-end geometry, truthful recorded shut door reason, original opening and restored complete route, legacy.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
