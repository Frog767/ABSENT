const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;k.items={};k.slots={};recalcKit();g.p=[0,0];g.foes=[];g.grace=80
 let cold=-1,capWindow=-1
 for(let t=0;t<180*1440;t+=15){const temps=[7.5,22.5,37.5,52.5].map(v=>climateProfile(t+v).temperature);if(cold<0&&temps.every(v=>v<5))cold=t;if(capWindow<0&&temps.every(v=>v>3&&v<6))capWindow=t;if(cold>=0&&capWindow>=0)break}
 if(cold<0||capWindow<0)throw Error('Cold weather fixture missing')
 const close=(x,y)=>Math.abs(x-y)<1e-6
 if(!close(thermalAfter(40,0,cold,cold+60,false,false,false),47.2))throw Error('Exact fictional cold accumulation wrong')
 if(!(thermalAfter(40,0,capWindow,capWindow+60,false,true,false)<thermalAfter(40,0,capWindow,capWindow+60,false,false,false)))throw Error('Actual wool cap protection missing')
 const long=thermalAfter(45,55,capWindow,capWindow+170,false,false,false),mid=capWindow+43.25,w=wetnessAfter(55,capWindow,mid,false,false),first=thermalAfter(45,55,capWindow,mid,false,false,false),split=thermalAfter(first,w,mid,capWindow+170,false,false,false)
 if(!close(long,split))throw Error('Long travel/frame integration differs '+long+' '+split)
 b.minutes=cold;b.wetness=0;b.coldStrain=40;g.hunger=g.thirst=0;g.stam=100;const preview=timePreview(60,false,true)
 if(!preview.includes('Cold strain 47%')||!preview.includes('Max stamina 78'))throw Error('Forecast missing '+preview)
 advanceField(60,1,false,true);if(!close(b.coldStrain,47.2)||needLimits().cap!==78||g.stam>78)throw Error('Actual persistent cold strain or cap wrong')
 g.p=[-8,-8];advanceField(60);if(!close(b.coldStrain,35.2)||needLimits().cap!==90)throw Error('Sheltered cold recovery wrong')
 advanceField(60,1,false,false,1,2);if(!close(b.coldStrain,13.6)||needLimits().cap!==100)throw Error('Warm drying recovery wrong')
 save();menu();const e=[...ui.innerHTML.matchAll(/data-i="([0-9]+)"[^>]*>([^<]+)/g)].find(r=>r[2].startsWith('Continue sandbox'));actions[e[1]]()
 if(!close(g.free.coldStrain,13.6))throw Error('Saved exposure missing')
 create(true);start(true);g.free.coldStrain=100;if(needLimits().cap!==100)throw Error('Legacy cold penalty leaked')
 console.log('Cold Strain: fixed weather/actual clothing, exact partial-slot integration, quote/actual stamina, shelter and heated recovery, saved legacy isolation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
