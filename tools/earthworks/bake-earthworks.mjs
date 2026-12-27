// Reproducible development-only material tile, no runtime FastNoiseLite code.
// Actual pinned MIT FastNoiseLite noise samples, warped with two independent
// channels, then periodic four-way blending. Preserves existing R/G/B bytes.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath,pathToFileURL} from 'node:url'
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..'),req=createRequire(import.meta.url)
const dep=req.resolve('fastnoise-lite',{paths:[process.env.ABSENT_SOURCE_DEPS||here]})
const {default:FastNoiseLite}=await import(pathToFileURL(dep))
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
function noise(seed,frequency,kind=FastNoiseLite.NoiseType.OpenSimplex2){
 const n=new FastNoiseLite(seed)
 n.SetNoiseType(kind);n.SetFrequency(frequency)
 return n
}
const wx=noise(32837,.11),wy=noise(82931,.11),ground=noise(43159,.145),fine=noise(12791,.31)
ground.SetFractalType(FastNoiseLite.FractalType.FBm);ground.SetFractalOctaves(3)
function sample(x,y){
 const a=wx.GetNoise(x,y),b=wy.GetNoise(x,y)
 return .78*ground.GetNoise(x+5*a,y+5*b)+.22*fine.GetNoise(x+2*a,y+2*b)
}
const smooth=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t
function periodic(x,y,size){
 const u=smooth(x/size),v=smooth(y/size)
 return mix(mix(sample(x,y),sample(x-size,y),u),mix(sample(x,y-size),sample(x-size,y-size),u),v)
}
const target=path.join(root,'vendor/atmosphere-v1.js'),text=fs.readFileSync(target,'utf8'),m=text.match(/const ABSENTAtmosphere=Object.freeze\((\{.*\})\);/s)
assert(m);const payload=JSON.parse(m[1]),size=payload.size,bytes=Buffer.from(payload.rgbaHex,'hex'),rgb=Buffer.from([...bytes].filter((_,i)=>i%4!==3))
assert.equal(size,64);assert.equal(bytes.length,size*size*4)
const tile=Buffer.alloc(size*size)
for(let y=0;y<size;y++)for(let x=0;x<size;x++)tile[y*size+x]=Math.round(Math.max(0,Math.min(255,128+175*periodic(x,y,size))))
for(let v=0;v<=size;v+=1){assert.ok(Math.abs(periodic(0,v,size)-periodic(size,v,size))<1e-9);assert.ok(Math.abs(periodic(v,0,size)-periodic(v,size,size))<1e-9)}
for(let i=0;i<tile.length;i++)bytes[i*4+3]=tile[i]
assert.deepEqual(Buffer.from([...bytes].filter((_,i)=>i%4!==3)),rgb)
const mean=[...tile].reduce((a,b)=>a+b,0)/tile.length,sd=Math.sqrt([...tile].reduce((a,b)=>a+(b-mean)**2,0)/tile.length)
assert(sd>15&&mean>90&&mean<166&&new Set(tile).size>100)
payload.rgbaHex=bytes.toString('hex')
const out='// glslify-built atmosphere math, preserved film-grain/cloud RGB and FastNoiseLite material alpha.\n// See ATMOSPHERE_NOTICES.txt and tools/earthworks.\nconst ABSENTAtmosphere=Object.freeze('+JSON.stringify(payload)+');\n'
const report={source:'fastnoise-lite@1.1.1 (MIT)',sourceSha256:sha(fs.readFileSync(dep)),size,previousRGBSha256:sha(rgb),materialAlphaSha256:sha(tile),combinedRgbaSha256:sha(bytes),mean,sd,unique:new Set(tile).size,min:Math.min(...tile),max:Math.max(...tile),seamless:true}
if(process.argv.includes('--check'))assert.equal(text,out)
else fs.writeFileSync(target,out)
fs.writeFileSync(path.join(here,'report.json'),JSON.stringify(report,null,2)+'\n')
console.log(report)
