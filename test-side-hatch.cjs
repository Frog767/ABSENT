const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1),p=countyHatchPoint(r);g.foes=[];g.grace=80;g.hunger=g.thirst=0;b.countyDoors={1:{closed:true,wear:0}}
 g.p=[p[0]+.8,p[1]];cx=g.p[0];cz=g.p[1];third=false;stream()
 if(clear(...p)||countyHatchFocus()?.site!==1||countyHatchState(r).open)throw Error('Actual original sealed side wrong')
 const choose=(label)=>{const a=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith(label));if(!a||!actions[a[1]])throw Error('Missing '+label);actions[a[1]]()}
 countyHatchMenu(r);choose('Slide hatch open from inside')
 if(!countyHatchState(r).open||!clear(...p)||countyRestReason(r,30)!=='Close or restore the side hatch first')throw Error('Actual alternate gap or shelter rule wrong')
 g.p=[p[0]-.8,p[1]];countyHatchMenu(r);choose('Slide hatch shut')
 if(countyHatchState(r).open||clear(...p))throw Error('Actual exterior closure wrong')
 countyHatchMenu(r);const btn=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Slide hatch open'));if(actions[btn[1]])throw Error('Closed hatch opened from outside')
 const f={id:0,p:[p[0]-.75,p[1]],hp:2,alert:5,seen:[p[0]+.9,p[1]],home:[p[0]-.75,p[1]]};g.foes=[f]
 for(let j=0;j<3;j++)if(!countyHatchBreach(f,.86))throw Error('Actual known threat could not batter hatch')
 if(!countyHatchState(r).broken||!clear(...p))throw Error('Hatch breach failed')
 g.foes=[];g.p=[p[0]+.8,p[1]];g.scrap=2;countyHatchMenu(r);const before=b.minutes;choose('Restore side hatch')
 if(g.scrap||b.minutes!==before+30||countyHatchState(r).open||clear(...p)||countyRestReason(r,15))throw Error('Actual repair/shelter wrong')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)">([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(countyHatchState(r).open||countyHatchState(r).wear||g.free.countyHatches[5])throw Error('Saved independent hatch wrong')
 create(true);start(true);if(countyHatchFocus())throw Error('Legacy hatch leaked')
 console.log('Side Hatch: actual alternate passage, inside opening/exterior closure, shelter guard, observed infected breach/finite restoration and saved state passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
