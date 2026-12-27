const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,k=b.kit;k.items={};k.slots={};recalcKit();g.foes=[];g.grace=90;g.p=[0,0]
 let t=-1,w=0
 for(let i=0;i<180*1440;i+=15){let mid=i+7.5,wind=countyWindCooling(mid),temp=climateProfile(mid).temperature,wet=(temp-6.5)/.045;if(wind>1.2&&wet>10&&wet<70){t=i;w=wet;break}}
 if(t<0)throw Error('No substantial actual windy exposure fixture')
 const old=countyWindCooling,now=exposedComfort(t+7.5,w,false,false),pred=thermalAfter(35,w,t,t+15,false,false,false)
 countyWindCooling=()=>0;const noWind=thermalAfter(35,w,t,t+15,false,false,false),baseComfort=exposedComfort(t+7.5,w,false,false),shelterBase=thermalAfter(35,w,t,t+15,true,false,false);countyWindCooling=old
 if(!now.cold||baseComfort.cold||now.wind<=1.2||pred<=noWind||!(countyWindCooling(t+7.5,true)<now.wind)||thermalAfter(35,w,t,t+15,true,false,false)!==shelterBase)throw Error('Wind or oilskin/shelter behavior incorrect')
 const end=t+80,mid=t+23.25,full=thermalAfter(35,w,t,end,false,false,false),first=thermalAfter(35,w,t,mid,false,false,false),wet=wetnessAfter(w,t,mid,false,false),split=thermalAfter(first,wet,mid,end,false,false,false)
 if(Math.abs(full-split)>1e-7)throw Error('Wind broke exact partial weather integration')
 b.minutes=t;b.wetness=w;b.coldStrain=35;g.hunger=g.thirst=0;nutritionMenu();if(!ui.innerHTML.includes('Exposed wind cooling'))throw Error('Current wind exposure unclear')
 const forecast=weatherWindowRows()[0];advanceField(30,1,false,true)
 if(Math.abs(b.coldStrain-forecast.cold)>1e-7||Math.abs(b.wetness-forecast.wet)>1e-7)throw Error('Actual elapsed and forecast disagree')
 create(true);start(true);if(countyWindCooling(t+7.5)!==0||exposedComfort(t+7.5,w,false,false).wind!==0)throw Error('Legacy wind leaked')
 console.log('Wind Exposure: real windy slot',t,'comfort',baseComfort.feel,now.feel,'cold',noWind,pred,'split-time, oilskin, shelter, actual forecast and legacy passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
