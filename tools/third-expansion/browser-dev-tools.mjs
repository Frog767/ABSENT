import nipplejs from 'nipplejs'
import {OfflineAudioContext} from 'standardized-audio-context'
export function comparisonStick(zone){
 const events=[],manager=nipplejs.create({zone,mode:'dynamic',size:120,color:'white'});manager.on('start',()=>events.push({type:'start'}));manager.on('move',(e)=>{const data=e.data||e;events.push({type:'move',x:data.vector.x,y:data.vector.y,distance:data.distance})});manager.on('end',()=>events.push({type:'end'}));return {events,destroy:()=>manager.destroy()}
}
export async function audioCheck(wav){
 const original=new DataView(wav),rate=original.getUint32(24,true),count=original.getUint32(40,true)/2;
 const ctx=new OfflineAudioContext(1,Math.min(rate,count),rate),source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=await ctx.decodeAudioData(wav.slice(0));gain.gain.value=.12;source.connect(gain).connect(ctx.destination);source.start(0);const rendered=(await ctx.startRendering()).getChannelData(0)
 let maxError=0;for(let i=0;i<rendered.length;i++)maxError=Math.max(maxError,Math.abs(rendered[i]-original.getInt16(44+2*i,true)/32768*.12))
 return {rate,renderedSamples:rendered.length,maxError}
}
