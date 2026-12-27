import pkg from '@jscad/modeling';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict'
const {primitives,booleans,geometries,measurements}=pkg
const outer=primitives.cuboid({size:[1.38,.52,.22],center:[0,0,.11]})
const inner=primitives.cuboid({size:[1.24,.40,.22],center:[0,0,.18]})
const shell=booleans.subtract(outer,inner)
const polys=geometries.geom3.toPolygons(shell),v=[],f=[]
for(const poly of polys){const offset=v.length;v.push(...poly.vertices.map(p=>p.map(c=>Math.round(c*100000)/100000)));for(let i=1;i<poly.vertices.length-1;i++)f.push([offset,offset+i,offset+i+1,0x78847d])}
const bounds=measurements.measureBoundingBox(shell),volume=measurements.measureVolume(shell);assert(Math.abs(bounds[0][0]+.69)<.00001&&Math.abs(bounds[1][2]-.22)<.00001);assert(volume>0&&volume<measurements.measureVolume(outer))
const dir=path.resolve(process.argv[2]||'.');fs.writeFileSync(path.join(dir,'vendor/garden-tray-v1.js'),'// Original ABSENT JSCAD hollow garden tray. See THIRD_EXPANSION_NOTICES.txt.\nconst ABSENTGardenTray=Object.freeze('+JSON.stringify({v,f})+');\n');fs.writeFileSync(path.join(dir,'tools/third-expansion/tray-report.json'),JSON.stringify({polygons:polys.length,triangles:f.length,bounds,volume,outerVolume:measurements.measureVolume(outer)},null,2)+'\n')
console.log({polygons:polys.length,triangles:f.length,bounds,volume})
