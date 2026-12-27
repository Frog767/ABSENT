import EasyStar from 'easystarjs';
import RBush from 'rbush';
import {createMachine,transition} from 'xstate';

// State derives from existing saved count; never store library internals.
const residentMachine=createMachine({
  initial:'fed',
  states:{
    fed:{on:{MISSED:'short1'}},
    short1:{on:{FED:'fed',MISSED:'short2'}},
    short2:{on:{FED:'fed',MISSED:'warning'}},
    warning:{on:{FED:'fed',MISSED:'departed'}},
    departed:{on:{FED:'fed'}}
  }
});
const states=['fed','short1','short2','warning','departed'];
export function residentBreakfast(missed,fed){
 const state=residentMachine.resolveState({value:states[Math.max(0,Math.min(4,Math.floor(missed)||0))],context:{}});
 return states.indexOf(transition(residentMachine,state,{type:fed?'FED':'MISSED'})[0].value);
}
export function makeBlockIndex(blocks){
 const tree=new RBush();
 tree.load(blocks.map(([x,z,r,s])=>({minX:x-r,maxX:x+r,minY:z-s,maxY:z+s,x,z,r,s})));
 return tree;
}
export function indexedBlocked(tree,x,z){
 // RBush intersection includes edges; retain the game's strict interior test.
 return tree.search({minX:x,maxX:x,minY:z,maxY:z}).some(o=>Math.abs(o.x-x)<o.r&&Math.abs(o.z-z)<o.s);
}
export function gridPath(grid,start,end){
 const search=new EasyStar.js();
 search.setGrid(grid);
 search.setAcceptableTiles([0]);
 search.enableSync();
 let result=null;
 search.findPath(start[0],start[1],end[0],end[1],p=>{result=p});
 search.calculate();
 return result;
}

import {makeNoise2D} from 'open-simplex-noise';
import {Howl} from 'howler/dist/howler.core.min.js';
// Deterministic visual variation, not world geometry or collision.
const terrainNoise=makeNoise2D(3145);
export function groundTint(x,z){return terrainNoise(x*.19,z*.19)}
export function voiceClip(url,callbacks){
 return new Howl({src:[url],html5:true,preload:true,...callbacks});
}

import {World,Body,Plane,Box,Vec3,Material,ContactMaterial} from 'cannon-es';
// Simulate one short, cosmetic loose-bundle drop in a fixed-step world,
// once per bundle creation, not every rendered frame.
export function bundleDrop(){
 const world=new World({gravity:new Vec3(0,-9.82,0)}),groundMat=new Material('ground'),bagMat=new Material('bag');
 world.addContactMaterial(new ContactMaterial(groundMat,bagMat,{friction:.7,restitution:.16}));
 const floor=new Body({type:Body.STATIC,shape:new Plane(),material:groundMat});
 floor.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floor);
 const bag=new Body({mass:.8,shape:new Box(new Vec3(.23,.1,.165)),material:bagMat,position:new Vec3(0,.78,0)});
 world.addBody(bag);
 const samples=[];
 for(let i=0;i<43;i++){samples.push(Math.max(0,bag.position.y-.1));world.step(1/60)}
 samples[samples.length-1]=0;return samples;
}

import {openDB} from 'idb';
import {gzipSync,gunzipSync,strToU8,strFromU8} from 'fflate';
import Fuse from 'fuse.js';
export function packBackup(text){return typeof text==='string'?gzipSync(strToU8(text),{mtime:0,level:4}):null}
export function unpackBackup(value){
 if(typeof value==='string')return value;
 if(!value||Object.prototype.toString.call(value)!=='[object Uint8Array]'||value.byteLength<18)return null;
 try{const size=new DataView(value.buffer,value.byteOffset+value.byteLength-4,4).getUint32(0,true);if(size>16*1024*1024)return null;return strFromU8(gunzipSync(value))}catch{return null}
}
export function searchItems(items,query){
 const q=String(query).trim().slice(0,80);
 if(!q)return items.map(o=>o.id);
 return new Fuse(items,{keys:['name','kind','detail'],threshold:.38,ignoreLocation:true}).search(q).map(o=>o.item.id);
}
let backupDatabase;
function backupDB(){
 if(!backupDatabase)backupDatabase=openDB('absent-blackwater-backups',1,{
  upgrade(db){if(!db.objectStoreNames.contains('saves'))db.createObjectStore('saves')}
 }).catch(e=>{backupDatabase=null;throw e});
 return backupDatabase;
}
export async function backupRead(key){
 const db=await backupDB(),old=await db.get('saves',key);
 return old?{...old,current:unpackBackup(old.current),previous:unpackBackup(old.previous)}:old;
}
export async function backupWrite(key,text,prior){
 const db=await backupDB(),tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves');
 const old=await store.get(key);
 const current=unpackBackup(old?.current);
 if(current!==text||typeof old?.current==='string'){
  const previous=current===text?(unpackBackup(old?.previous)||prior):current||unpackBackup(old?.previous)||prior;
  await store.put({current:packBackup(text),previous:packBackup(previous),at:Date.now()},key);
 }
 await tx.done;
}

// Small independently testable primitives; no engine replacement.
import {mat3,vec2} from 'gl-matrix';
import seedrandom from 'seedrandom/seedrandom.js';
import {looseObject,string,int,number,tuple,optional,unknown,minimum,maximum} from 'zod/mini';
const checkpoint=looseObject({name:string(),hp:int().check(minimum(0),maximum(3)),p:tuple([number(),number()]),free:optional(unknown())});
const survivalClock=looseObject({minutes:number().check(minimum(0))});
export function validCheckpoint(data,survival){
 if(!checkpoint.safeParse(data).success||!!data.free!==survival)return false;
 return !survival||survivalClock.safeParse(data.free).success;
}
export function visitorOrder(seed,count){
 const rng=seedrandom(String(seed)),order=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return order;
}
export function modelVertices(vertices,x,z,y,size,angle){
 // Model space [right, forward, height] and the original orientation.
 const m=mat3.fromRotation([],angle),out=[];
 return vertices.map(([u,w,h])=>{
  vec2.transformMat3(out,[u,w],m);
  return [x+size*out[0],z+size*out[1],y+size*h];
 });
}

// Discrete time skips use a priority queue, while sub-minute simulation retains its fast path.
import TinyQueue from 'tinyqueue';
import {getMoonIllumination} from 'suncalc';
import {Story} from 'inkjs';
import {Engine} from 'json-rules-engine';
export function fieldCut(times){return new TinyQueue(times.slice()).peek()}
export function moonAt(day){
 // Fixed fictional October starting date, no real-world location dependency.
 const {fraction,phase}=getMoonIllumination(new Date(Date.UTC(2026,9,14+Math.max(0,day-1),23)));
 return {fraction,phase};
}
export function dutyStory(compiled){return new Story(compiled)}
const perimeterRules=[
 {conditions:{all:[{fact:'condition',operator:'lessThanInclusive',value:0}]},event:{type:'breached',params:{line:'The perimeter is broken. Repair the post before relying on it.'}},priority:10},
 {conditions:{all:[{fact:'nearThreat',operator:'equal',value:true}]},event:{type:'threat',params:{line:'Infected activity nearby. Do not rely on the watch; clear the area first.'}},priority:9},
 {conditions:{all:[{fact:'condition',operator:'lessThanInclusive',value:1},{fact:'condition',operator:'greaterThan',value:0}]},event:{type:'worn',params:{line:'Only one level of perimeter condition remains.'}},priority:8},
 {conditions:{all:[{fact:'guardReady',operator:'equal',value:false}]},event:{type:'unguarded',params:{line:'No fed resident is assigned to the watch today.'}},priority:7},
 {conditions:{all:[{fact:'spareScrap',operator:'lessThanInclusive',value:1}]},event:{type:'shortage',params:{line:'There is no spare scrap for a resident repair.'}},priority:5}
];
export async function inspectPerimeter(facts){
 const engine=new Engine(perimeterRules);
 const {events}=await engine.run(facts);
 return events.map(e=>e.params.line);
}

import {Tween,Easing} from '@tweenjs/tween.js';
export function toastFade(state,start){
 return new Tween(state).to({opacity:0},600).easing(Easing.Quadratic.Out).start(start)
}
