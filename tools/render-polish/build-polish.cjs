// Run standalone at build time from pinned npm dependencies.
const fs=require('fs'),path=require('path'),assert=require('assert'),crypto=require('crypto')
const glslify=require('glslify'),{Hsluv}=require('hsluv'),esbuild=require('esbuild')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
// HSLuv coherent seasonal palettes: same perceptual L/S per target,
// season-specific hue, all restrained (not a cartoon saturation change).
const settings={
 winter:{mist:[220,23,57],sky:[235,32,29]},
 spring:{mist:[152,23,57],sky:[194,32,29]},
 summer:{mist:[114,23,57],sky:[210,32,29]},
 autumn:{mist:[58,23,57],sky:[36,32,29]}
}
function rgb(coords){
 const [h,s,l]=coords,c=new Hsluv();
 c.hsluv_h=h;c.hsluv_s=s;c.hsluv_l=l;c.hsluvToRgb()
 const values=[c.rgb_r,c.rgb_g,c.rgb_b]
 assert(values.every(x=>Number.isFinite(x)&&x>=-1e-7&&x<=1+1e-7))
 c.rgbToHsluv()
 assert(Math.abs(c.hsluv_l-l)<1e-6&&Math.abs(c.hsluv_s-s)<1e-5)
 return values.map(x=>Math.round(Math.max(0,Math.min(1,x))*1e5)/1e5)
}
;(async()=>{
 const target=process.argv[2]||__dirname;fs.mkdirSync(target,{recursive:true})
 const vertex=glslify.file(path.join(__dirname,'shaders/fxaa-vertex.glsl'))
 const fragment=glslify.file(path.join(__dirname,'shaders/fxaa-fragment.glsl'))
 assert(!vertex.includes('#pragma glslify')&&!fragment.includes('#pragma glslify'))
 assert(vertex.includes('texcoords')&&fragment.includes('lumaNW')&&fragment.includes('FXAA_SPAN_MAX'))
 const palette={}
 for(const [name,value]of Object.entries(settings)){
  palette[name]={mist:rgb(value.mist),sky:rgb(value.sky)}
 }
 assert(new Set(Object.values(palette).map(v=>v.mist.join(','))).size===4)
 const payload='// Offline HSLuv palettes and glslify-built original mobile FXAA shaders.\n// See RENDER_POLISH_NOTICES.txt and tools/render-polish.\nconst ABSENTRenderPolish=Object.freeze('+JSON.stringify({vertex,fragment,palette,settings})+');\n'
 fs.writeFileSync(path.join(target,'render-polish-v1.js'),payload)
 await esbuild.build({entryPoints:[path.join(__dirname,'twgl-entry.mjs')],bundle:true,minify:true,format:'iife',globalName:'ABSENTTWGL',platform:'browser',target:'es2020',outfile:path.join(target,'twgl-buffer-v1.js'),legalComments:'inline'})
 console.log('FXAA vertex sha',sha(vertex),'fragment sha',sha(fragment))
 console.log('HSLuv seasonal palettes',palette)
 for(const f of ['render-polish-v1.js','twgl-buffer-v1.js']){
  const bytes=fs.readFileSync(path.join(target,f));console.log(f,bytes.length,'bytes SHA256',sha(bytes))
 }
})().catch(e=>{console.error(e);process.exit(1)})
