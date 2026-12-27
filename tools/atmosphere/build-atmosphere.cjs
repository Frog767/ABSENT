// ABSENT development-only tool. No bundler or browser dependency in game runtime.
// Uses pinned glslify and actual source GLSL modules to build math and bake noise.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert')
const glslify=require('glslify')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_BROWSER_DEPS||__dirname]}))
const chromium=dep('@sparticuz/chromium').default
const {chromium:pw}=dep('playwright-core')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const out=process.argv[2]||path.join(__dirname,'atmosphere-v1.js')
;(async()=>{
 const math=glslify.file(path.join(__dirname,'shaders/atmosphere-math.glsl'))
 const noise=glslify.file(path.join(__dirname,'shaders/noise-atlas.glsl'))
 assert(!math.includes('#pragma glslify')&&!noise.includes('#pragma glslify'))
 assert(math.includes('fogFactorExp2')&&math.includes('PBRNeutralToneMapping'))
 assert(noise.includes('cloudTile')&&noise.includes('grain'))
 const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(s=>!['--disable-web-security','--allow-running-insecure-content'].includes(s)),headless:true,timeout:30000})
 try{
  const page=await browser.newPage({viewport:{width:100,height:100}})
  const generated=await page.evaluate(({noise,math})=>{
   const size=64,canvas=document.createElement('canvas');canvas.width=canvas.height=size
   const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true})
   if(!gl)throw Error('WebGL1 unavailable')
   const vertex='attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}'
   function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
   function draw(fragment){
    const p=gl.createProgram()
    const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment)
    gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    gl.useProgram(p)
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
    const loc=gl.getAttribLocation(p,'position');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0)
    gl.viewport(0,0,size,size);gl.disable(gl.DITHER);gl.drawArrays(gl.TRIANGLES,0,3)
    const bytes=new Uint8Array(size*size*4);gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    const error=gl.getError();if(error!==gl.NO_ERROR)throw Error('WebGL error '+error)
    gl.deleteBuffer(b);gl.deleteProgram(p);gl.deleteShader(vs);gl.deleteShader(fs)
    return Array.from(bytes)
   }
   const bytes=draw(noise),check=draw(noise)
   if(bytes.some((v,i)=>v!==check[i]))throw Error('noise atlas not repeatable')
   // Prove bundled fog and tone functions compile and render actual math.
   const mathTest=draw('precision highp float;varying vec2 uv;\n'+math+'\nvoid main(){gl_FragColor=vec4(absentFog(uv.x*50.,50.),absentTone(vec3(uv.y*1.5)).r,0.,1.);}')
   const renderer=gl.getExtension('WEBGL_debug_renderer_info')
   return {bytes,mathTest,renderer:renderer?gl.getParameter(renderer.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
  },{noise,math})
  const bytes=Buffer.from(generated.bytes)
  for(let k=0;k<3;k++){
   let v=[];for(let i=k;i<bytes.length;i+=4)v.push(bytes[i])
   const mean=v.reduce((a,b)=>a+b,0)/v.length,sd=Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length)
   console.log('channel',k,'mean',mean.toFixed(3),'sd',sd.toFixed(3),'unique',new Set(v).size)
   assert(mean>80&&mean<175&&sd>8&&new Set(v).size>32)
  }
  assert(bytes.filter((_,i)=>i%4===3).every(v=>v===255))
  const mathTest=generated.mathTest
  assert(mathTest[0]===0&&mathTest[(63*4)]>200,'fog monotonic range')
  assert(mathTest[1]<mathTest[(63*64)*4+1],'tone map monotonic intensity')
  const payload='// glslify-built atmosphere math and two film-grain + seamless simplex cloud channels, baked offline.\n// See ATMOSPHERE_NOTICES.txt and tools/atmosphere.\nconst ABSENTAtmosphere=Object.freeze('+JSON.stringify({size:64,rgbaHex:bytes.toString('hex'),math})+');\n'
  fs.writeFileSync(out,payload)
  console.log('renderer',generated.renderer,'raw atlas',bytes.length,'bytes SHA256',sha(bytes))
  console.log('math SHA256',sha(math),'noise shader SHA256',sha(noise))
  console.log('output',out,Buffer.byteLength(payload),'bytes SHA256',sha(payload))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
