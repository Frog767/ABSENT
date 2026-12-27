const fs=require('fs'),base=fs.readFileSync('test.cjs','utf8'),prefix=base.slice(0,base.indexOf('run(`'))
const test=String.raw`{
 create(true,true);start(true,true);const b=g.free,r=countyRoomAt(1)
 g.p=[r.x,r.z-1];g.foes=[];b.minutes=720
 countyDoorWrite(r,false,0);countyHatchWrite(r,false,0)
 const eq=(v,e,msg)=>{if(JSON.stringify(v)!==JSON.stringify(e))throw Error(msg+': '+JSON.stringify(v))}
 eq(countyRefugeLightInfo().day,[1,1,0,.48],'Open front only')
 countyDoorWrite(r,true,0);countyHatchWrite(r,true,0);eq(countyRefugeLightInfo().day,[1,0,1,.48],'Independent side')
 countyHatchWrite(r,false,0);eq(countyRefugeLightInfo().day,[1,0,0,.48],'Closed windows only')
 countyDoorWrite(r,true,3);eq(countyRefugeLightInfo().day,[1,1,0,.48],'Broken door')
 b.countyStoves={1:{until:b.minutes+40}};b.countyLamps={1:{charge:60,onAt:b.minutes}}
 const light=countyRefugeLightInfo();if(!light.lamp[3]||!light.heat[3])throw Error('Independent lamp or stove lost')
 const shutter=countyRoomAt(2);g.p=[shutter.x,shutter.z];eq(countyRefugeLightInfo().day[3],.22,'Shuttered facade')
 const ruin=countyRoomAt(3);g.p=[ruin.x,ruin.z];eq(countyRefugeLightInfo().day,[0,0,0,0],'Roofless ruin')
 ;(b.countyRoofs??={})[3]=true;eq(countyRefugeLightInfo().day[0],1,'Repaired roof')
 g.p=[0,0];eq(countyRefugeLightInfo().day,[0,0,0,0],'No remote shade')
 console.log('Light Through: actual independent door/hatch, broken door, shuttered windows, repaired roof and lamp/stove source preservation passed.')
}`
new Function('require','console',prefix+'\nrun('+JSON.stringify(test)+')')(require,console)
