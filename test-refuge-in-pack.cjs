const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(6);g.p=[r.x-.6,r.z+.75];cx=g.p[0];cz=g.p[1];stream();g.foes=[];g.grace=90;g.cool=g.evade=0;g.hunger=g.thirst=10;countyDoorWrite(r,true,0)
 if(fieldVerb()!=='Search ration chest')throw Error('Fixture is not the actual physical context')
 const q=fieldPackRefugeRows(g,b);if(q.length!==1||!q[0][0].includes(r.name)||!q[0][1])throw Error('Local refuge shortcut absent')
 const time=b.minutes,stock=JSON.stringify(b.countyInteriors||{});fieldPack();if(!ui.innerHTML.includes('Local refuge · '+r.name)||!ui.innerHTML.includes('30-minute rest available'))throw Error('Pack Field shortcut absent');q[0][1]();if(!ui.innerHTML.includes('County shelter')||b.minutes!==time||JSON.stringify(b.countyInteriors||{})!==stock)throw Error('Opening refuge changed time or stock')
 g.p=[0,0];q[0][1]();if(ui.innerHTML.includes('County shelter')||fieldPackRefugeRows(g,b).length)throw Error('Remote shortcut accepted')
 g.p=[r.x,r.z];g.foes=[{p:[r.x+3.1,r.z],hp:2,alert:0}];const quietRows=fieldPackRefugeRows(g,b);if(shelterQuiet()||!quietRows[0][1])throw Error('Actual secured rest blocked by general work');g.foes[0].alert=3;quietRows[0][1]();if(ui.innerHTML.includes('County shelter')||fieldPackRefugeRows(g,b)[0][1])throw Error('Active pursuit got shortcut')
 g.foes=[];countyDoorWrite(r,false,0);fieldPack();if(!ui.innerHTML.includes('Close or restore the door first'))throw Error('Open door guard hidden');const open=fieldPackRefugeRows(g,b)[0];open[1]();if(!ui.innerHTML.includes('Close or restore the door first'))throw Error('Original menu guard lost')
 create(true);start(true);if(fieldPackRefugeRows(g,g.free).length)throw Error('Legacy pack changed')
 console.log('Refuge in Pack: actual fixture context, direct local original menu, unchanged time/stock, remote/stale/pursuit and legacy guards passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
