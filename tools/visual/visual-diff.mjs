// Development Pixelmatch comparison. Usage: node visual-diff.mjs baseline.png actual.png diff.png [maxFraction=0.001]
import fs from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
const [baseline,actual,diff,limit='0.001']=process.argv.slice(2);
if(!baseline||!actual||!diff||!Number.isFinite(Number(limit))||Number(limit)<0||Number(limit)>1)throw Error('usage: baseline.png actual.png diff.png [maxChangedFraction]');
const a=PNG.sync.read(fs.readFileSync(baseline)),b=PNG.sync.read(fs.readFileSync(actual));
if(a.width!==b.width||a.height!==b.height)throw Error('visual fixture dimensions changed');
const out=new PNG({width:a.width,height:a.height});
const mismatch=pixelmatch(a.data,b.data,out.data,a.width,a.height,{threshold:0.10,includeAA:true,alpha:0.25});
const report={width:a.width,height:a.height,changedPixels:mismatch,totalPixels:a.width*a.height,fraction:mismatch/(a.width*a.height),maxFraction:Number(limit),pass:mismatch/(a.width*a.height)<=Number(limit)};
fs.writeFileSync(diff,PNG.sync.write(out));console.log(JSON.stringify(report));
if(!report.pass)process.exitCode=1;
