import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import WaveFile from 'wavefile';import Meyda from 'meyda';
const {WaveFile:Wave}=WaveFile;const root=path.resolve(process.argv[2]||'.')
const rate=16000,n=rate*6;let state=61843;
const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/0x100000000*2-1}
const source=Float64Array.from({length:n},random),smooth=new Float64Array(n)
for(let i=0;i<n;i++){let sum=0;for(let d=-13;d<=13;d++)sum+=source[(i+d+n)%n]*(14-Math.abs(d));smooth[i]=sum/196}
const output=new Int16Array(n)
for(let i=0;i<n;i++){const a=.13+.025*Math.sin(2*Math.PI*i/n);output[i]=Math.round(Math.max(-1,Math.min(1,(smooth[i]*a+(source[i]-source[(i+n-1)%n])*.008)))*32767)}
const wave=new Wave();wave.fromScratch(1,rate,'16',output);fs.writeFileSync(path.join(root,'vendor/annex-draft-loop.wav'),wave.toBuffer())
const reread=new Wave(fs.readFileSync(path.join(root,'vendor/annex-draft-loop.wav'))),samples=reread.getSamples(true,Int16Array);assert.equal(samples.length,n);assert.equal(reread.fmt.sampleRate,rate);assert.equal(reread.fmt.numChannels,1);
const extract=(pcm,sampleRate=rate)=>{Meyda.bufferSize=512;Meyda.sampleRate=sampleRate;const rows=[];for(let i=0;i+512<=pcm.length;i+=512){const f=Meyda.extract(['rms','spectralCentroid','zcr'],Float32Array.from(pcm.slice(i,i+512),v=>v/32768));assert.ok(Object.values(f).every(Number.isFinite));rows.push(f)}const mean=k=>rows.reduce((a,r)=>a+r[k],0)/rows.length;return {frames:rows.length,rms:mean('rms'),centroidBins:mean('spectralCentroid'),zeroCrossings:mean('zcr')}}
const stats=extract(samples);assert(stats.rms>.003&&stats.rms<.08);assert(Math.max(...samples.slice(0,4096).map(Math.abs))<10000)
const boundary=Math.abs(samples[0]-samples[n-1])/32768,meanStep=samples.slice(1).reduce((acc,x,i)=>acc+Math.abs(x-samples[i]),0)/(n-1)/32768;assert(boundary<meanStep*6+.01)
const existing={};for(const name of ['craft-select','radio-static']){const w=new Wave(fs.readFileSync(path.join(root,'vendor/'+name+'.wav')));const pcm=w.getSamples(true,Int16Array);Meyda.sampleRate=w.fmt.sampleRate;existing[name]=extract(pcm,w.fmt.sampleRate);assert(existing[name].rms<1)}
const report={format:'original periodic filtered noise; no music or sourced recording',rate,duration:n/rate,boundary,meanStep,stats,existing};fs.writeFileSync(path.join(root,'tools/final-expansion/sound-report.json'),JSON.stringify(report,null,2)+'\n');console.log(report)
