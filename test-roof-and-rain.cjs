const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1);g.foes=[];g.grace=80;g.p=[r.x,r.z-7]
 if(countyAcousticProfile().kind!=='Outside'||countyAcousticProfile().rain!==1)throw Error('Outdoor reference changed')
 g.p=[r.x,r.z-1];countyDoorWrite(r,false,0);const open=countyAcousticProfile()
 countyDoorWrite(r,true,0);const closed=countyAcousticProfile();if(open.kind!=='Open shelter'||closed.kind!=='Secured roof'||closed.rain>=open.rain||closed.wind>=open.wind)throw Error('Actual opening acoustic state wrong')
 const damaged=countyRoomAt(3);g.p=[damaged.x,damaged.z];if(countyAcousticProfile().kind!=='Damaged roof')throw Error('Damaged roof acoustics wrong')
 b.countyRoofs={3:true};countyDoorWrite(damaged,true,0);if(countyAcousticProfile().kind!=='Secured roof')throw Error('Actual roof repair not applied')
 g.p=[r.x,r.z];if(countyStoveAudioSource())throw Error('No stove produces sound')
 b.countyStoves={1:{until:b.minutes+30}};const source=countyStoveAudioSource(),point=countyStovePoint(r)
 if(!source||source.site!==1||dist(source.p,point)>1e-8)throw Error('Actual spatial source wrong')
 g.p=[0,0];if(countyStoveAudioSource())throw Error('Remote source leaked')
 g.p=[r.x,r.z];advanceField(31);if(countyStoveAudioSource())throw Error('Expired stove source')
 create(true);start(true);if(countyAcousticProfile().kind!=='Outside'||countyStoveAudioSource())throw Error('Legacy acoustic behavior leaked')
 console.log('Roof and Rain: actual roof/opening state, repaired shelter levels, finite nearby stove noise source and remote/expiry/legacy guard passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
