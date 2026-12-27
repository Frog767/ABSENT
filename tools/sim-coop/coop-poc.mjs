/**
 * ABSENT local-only two-survivor networking proof of concept.
 * Standalone development smoke test, not public multiplayer, not game runtime.
 * Actual Colyseus/WebSocket server and two SDK clients, all on loopback.
 */
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const snapshotDeps=createRequire(resolve(process.env.ABSENT_FINAL_DEPS||fileURLToPath(new URL('../final-expansion/',import.meta.url)),'package.json'));
const {pack,unpack}=snapshotDeps('msgpackr');
import { performance } from 'node:perf_hooks';
import { setTimeout as sleep } from 'node:timers/promises';
import { Server,Room } from '@colyseus/core';
import { schema,t } from '@colyseus/schema';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { Client as ColyseusClient } from '@colyseus/sdk';

// The county overview is 5 x 5 km, game sprint maximum is 6.6 m/s before
// injury/fatigue penalties. This prototype applies a conservative fixed
// 100 ms step budget; full solo movement/collision rules are not yet ported.
const FIELD_LIMIT=2500, SPEED_LIMIT=6.6, STEP_MS=100, STEP_LENGTH=SPEED_LIMIT*STEP_MS/1000;
const RATE_SLACK_MS=1; // scheduling tolerance, not client-controlled
const Survivor=schema({x:t.number(),z:t.number(),label:t.string(),hp:t.uint8(),connected:t.boolean(),seq:t.uint32()},'BlackwaterSurvivor');
const BlackwaterState=schema({survivors:t.map(Survivor)},'BlackwaterState');
class BlackwaterRoom extends Room {
 maxClients=2;
 acceptedAt=new Map();
 nextLabel=0;
 onCreate(){
  this.state=new BlackwaterState();
  this.setPatchRate(25);
  this.onMessage('move',(client,msg)=>{
   const p=this.state.survivors.get(client.sessionId);
   const reject=reason=>client.send('move-result',{ok:false,reason,seq:p?.seq??null});
   if(!p||!p.connected)return reject('not-active');
   if(!msg||typeof msg!=='object'||Array.isArray(msg)||Object.keys(msg).sort().join(',')!=='dx,dz,seq')return reject('invalid-fields');
   const {dx,dz,seq}=msg;
   if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Number.isSafeInteger(seq)||seq!==p.seq+1||seq>0xffffffff)return reject('invalid-sequence-or-number');
   if(Math.hypot(dx,dz)>STEP_LENGTH+1e-9)return reject('step-too-large');
   const now=performance.now(),prior=this.acceptedAt.get(client.sessionId);
   if(now-prior<STEP_MS-RATE_SLACK_MS)return reject('too-fast');
   const x=p.x+dx,z=p.z+dz;
   if(Math.abs(x)>FIELD_LIMIT||Math.abs(z)>FIELD_LIMIT)return reject('outside-county');
   p.assign({x,z,seq});this.acceptedAt.set(client.sessionId,now);
   client.send('move-result',{ok:true,seq,x,z});
  });
 }
 onJoin(client){
  // Ignore user-submitted position, other identity, health or inventory.
  const i=this.nextLabel++;
  this.state.survivors.set(client.sessionId,new Survivor({x:-8+(i%2)*1.5,z:-7.1,label:'Survivor '+(i+1),hp:3,connected:true,seq:0}));
  this.acceptedAt.set(client.sessionId,performance.now()-STEP_MS);
 }
 onDrop(client){
  const p=this.state.survivors.get(client.sessionId);
  if(p)p.connected=false;
  // Same identity, position and movement sequence reserved for five seconds.
  this.allowReconnection(client,5).catch(()=>{});
 }
 onReconnect(client){
  const p=this.state.survivors.get(client.sessionId);
  if(p)p.connected=true;
  this.acceptedAt.set(client.sessionId,performance.now()-STEP_MS);
 }
 onLeave(client){
  this.state.survivors.delete(client.sessionId);
  this.acceptedAt.delete(client.sessionId);
 }
}
async function until(pred,msg,timeout=3500){
 const untilTime=performance.now()+timeout;
 while(performance.now()<untilTime){if(pred())return;await sleep(15);}
 throw Error('Timed out: '+msg);
}
async function move(room,msg){
 let result;
 const off=room.onMessage('move-result',v=>{result=v;});
 room.send('move',msg);
 try{await until(()=>result,'move response');return result;}finally{off();}
}
const near=(a,b)=>Math.abs(a-b)<1e-6;
const httpServer=createServer();
const transport=new WebSocketTransport({server:httpServer,pingInterval:1000,pingMaxRetries:2});
const server=new Server({transport,greet:false,gracefullyShutdown:false,devMode:false,auth:false});
server.define('blackwater_local',BlackwaterRoom);
let a,b,rejoined;
try{
 await server.listen(0,'127.0.0.1');
 const addr=httpServer.address();
 assert.equal(addr.address,'127.0.0.1');
 const endpoint='ws://127.0.0.1:'+addr.port;
 const alpha=new ColyseusClient(endpoint),bravo=new ColyseusClient(endpoint);
 // Client options intentionally attempt to assert position and health; never trusted.
 a=await alpha.joinOrCreate('blackwater_local',{x:2500,z:2500,hp:99});
 b=await bravo.joinOrCreate('blackwater_local',{});
 await until(()=>a.state?.survivors?.size===2&&b.state?.survivors?.size===2,'two clients receive both survivors');
 assert.equal(a.roomId,b.roomId);assert.notEqual(a.sessionId,b.sessionId);
 const aid=a.sessionId,bid=b.sessionId;
 assert.equal(b.state.survivors.get(aid).hp,3);
 assert.ok(near(b.state.survivors.get(aid).x,-8));
 const first=await move(a,{dx:.4,dz:.25,seq:1});
 assert.equal(first.ok,true);
 await until(()=>near(b.state.survivors.get(aid)?.x,-7.6)&&b.state.survivors.get(aid)?.seq===1,'alpha movement syncs to bravo');
 const oldB=b.state.survivors.get(bid).x;
 assert.equal((await move(b,{dx:-.25,dz:0,seq:1})).ok,true);
 await until(()=>near(a.state.survivors.get(bid)?.x,oldB-.25),'bravo movement syncs to alpha');
 // Excessive movement, replay sequence, invalid numeric data and spoofing another player.
 const reject1=await move(a,{dx:200,dz:0,seq:2});assert.equal(reject1.reason,'step-too-large');
 assert.equal((await move(a,{dx:.1,dz:0,seq:1})).reason,'invalid-sequence-or-number');
 assert.equal((await move(a,{dx:NaN,dz:0,seq:2})).reason,'invalid-sequence-or-number');
 assert.equal((await move(a,{dx:.1,dz:0,seq:2,sessionId:bid})).reason,'invalid-fields');
 assert.ok(near(b.state.survivors.get(aid).x,-7.6));
 await sleep(STEP_MS+10);
 assert.equal((await move(a,{dx:.1,dz:0,seq:2})).ok,true);
 // Rate rejection: queue two commands without waiting 100ms. Only first may advance.
 await sleep(STEP_MS+10);
 let acks=[];const off=a.onMessage('move-result',v=>acks.push(v));
 a.send('move',{dx:.1,dz:0,seq:3});a.send('move',{dx:.1,dz:0,seq:4});
 await until(()=>acks.length===2,'rate validation');
 off();assert.equal(acks[0].ok,true);assert.equal(acks[1].reason,'too-fast');
 await until(()=>b.state.survivors.get(aid)?.seq===3,'last accepted seq');
 const oldX=b.state.survivors.get(aid).x,token=a.reconnectionToken;
 // Force an unconsented local drop and use manual reconnect (app-restart style).
 a.reconnection.enabled=false;
 await a.leave(false);
 await until(()=>b.state.survivors.get(aid)?.connected===false,'disconnected reservation visible to peer');
 rejoined=await alpha.reconnect(token);
 assert.equal(rejoined.sessionId,aid);
 await until(()=>rejoined.state?.survivors?.size===2&&b.state.survivors.get(aid)?.connected===true,'reconnected state visible to peer');
 assert.ok(near(rejoined.state.survivors.get(aid).x,oldX));assert.equal(rejoined.state.survivors.get(aid).seq,3);
 assert.equal((await move(rejoined,{dx:.1,dz:0,seq:4})).ok,true);
 await until(()=>b.state.survivors.get(aid)?.seq===4,'post-reconnect movement sync');
 const snapshot=state=>Array.from(state.survivors.values(),v=>({label:v.label,x:v.x,z:v.z,hp:v.hp,connected:v.connected,seq:v.seq})).sort((x,y)=>x.label.localeCompare(y.label));
 const canonical=snapshot(rejoined.state),peer=snapshot(b.state);assert.deepEqual(canonical,peer);
 const binary=pack(canonical);assert.deepEqual(unpack(binary),canonical);assert(binary.byteLength<Buffer.byteLength(JSON.stringify(canonical)));
 assert.throws(()=>unpack(binary.subarray(0,binary.length-1)));
 console.log('Msgpackr actual two-client snapshot:',binary.byteLength,'bytes;',Buffer.byteLength(JSON.stringify(canonical)),'JSON bytes. No new network protocol.');
 await rejoined.leave();rejoined=null;
 await until(()=>b.state.survivors.size===1&&!b.state.survivors.has(aid),'consented player removed');
 console.log('PASS local-only Colyseus: same-room two clients, bidirectional positions, server-authoritative HP/spawn, step/finite/seq/spoof/rate validation, disconnected reservation, manual reconnect identity+movement sequence, post-reconnect movement, leave removal');
}catch(err){console.error(err);process.exitCode=1;}
finally{
 try{await rejoined?.leave();}catch{}
 try{await b?.leave();}catch{}
 try{await a?.leave();}catch{}
 await server.gracefullyShutdown(false);
 if(httpServer.listening)await new Promise(resolve=>httpServer.close(resolve));
}
