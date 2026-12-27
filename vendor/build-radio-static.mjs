// npm install --save-exact --ignore-scripts zzfx@1.4.0
// node build-radio-static.mjs /path/to/output.wav
import fs from 'node:fs';
globalThis.AudioContext=class {};
const {ZZFX}=await import('zzfx/ZzFX.js');
let seed=29731;
Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
const sample=ZZFX.buildSamples(.4,0,98,.02,.19,.08,4,1,-.3,0,0,0,.07,.65,0,.08,0,.55,0,.1,1550);
const pcm=Buffer.alloc(44+2*sample.length);pcm.write('RIFF');pcm.writeUInt32LE(pcm.length-8,4);pcm.write('WAVEfmt ',8);pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(1,22);pcm.writeUInt32LE(44100,24);pcm.writeUInt32LE(88200,28);pcm.writeUInt16LE(2,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(sample.length*2,40);
for(let i=0;i<sample.length;i++)pcm.writeInt16LE(Math.round(Math.max(-1,Math.min(1,sample[i]))*32767),44+2*i);
fs.writeFileSync(process.argv[2],pcm);
