const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,a=firHomes[0],h=firHomes[1],s=firState(a),r=firState(h);g.p=[-23.25,a.z-1.3];g.foes=[];g.grace=80
 if(homeHeatInfo(a)[3]||homeHeatInfo(h)[3])throw Error('Unfitted house glowing')
 s.stove={until:b.minutes+12};r.stove={until:b.minutes+40};const first=homeHeatInfo(a),second=homeHeatInfo(h);if(first[3]!==1||second[3]!==1||first[1]===second[1])throw Error('Distinct actual heated addresses missing')
 advanceField(7);if(Math.abs(homeHeatInfo(a)[3]-.5)>1e-8||homeHeatInfo(h)[3]!==1)throw Error('Heat taper wrong')
 b.safehouse=1;advanceField(5);if(homeHeatInfo(a)[3]!==0||homeHeatInfo(h)[3]!==1)throw Error('Actual expiry/address wrong')
 r.stove.until=b.minutes;if(homeHeatInfo(h)[3]!==0)throw Error('Stopped stove still glowing')
 save();menu();const row=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[row[1]]();if(homeHeatInfo(a)[3]||homeHeatInfo(h)[3])throw Error('Glow state lost')
 create(true);start(true);firState(a).stove={until:g.free.minutes+30};if(homeHeatInfo(a)[3])throw Error('Legacy glow leaked')
 console.log('Home Glow: two exact physical heat sources, actual independent expiry/stop, bounded intensity taper and legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
