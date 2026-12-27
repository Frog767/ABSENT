const dep=name=>require(require.resolve(name,{paths:[process.env.ABSENT_BROWSER_DEPS||'/tmp/absent-browser']}))
const chromium=dep('@sparticuz/chromium').default
const {chromium:pw}=dep('playwright-core')
const http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.resolve(process.argv[2]||'check-game')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\//,'')||'index.html'
 const f=path.join(root,name);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.mp3':'audio/mpeg','.png':'image/png','.webmanifest':'application/manifest+json'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)
})
;(async()=>{
 let b;await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 try{
  b=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true,timeout:30000})
  for(const [block,expected] of [[[],'ETC1'],[['WEBGL_compressed_texture_etc1'],'ETC2'],[['WEBGL_compressed_texture_etc1','WEBGL_compressed_texture_etc'],'LUMINANCE']].filter(x=>!process.env.BASIS_PATH||x[1]===process.env.BASIS_PATH)){
   const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
   await ctx.addInitScript(block=>{
    const proto=WebGLRenderingContext.prototype,original=proto.getExtension
    proto.getExtension=function(name){return block.includes(name)?null:original.call(this,name)}
   },block)
   const p=await ctx.newPage(),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
   await p.getByRole('button',{name:'New survival'}).tap()
   await p.getByRole('button',{name:'Move in'}).tap()
   await p.waitForFunction(()=>mode==='play')
   await p.waitForTimeout(400)
   const result=await p.evaluate(()=>({texture:groundTextureMode,glError:gl.getError(),mode,webgl:gl.getParameter(gl.VERSION)}))
   console.log(expected,result)
   assert.equal(result.texture,expected);assert.equal(result.glError,0);assert.equal(result.mode,'play');assert.deepEqual(errors,[])
   await p.screenshot({path:'basis-'+expected.toLowerCase()+'.png',timeout:30000})
   if(process.env.BASIS_PATH)break;await ctx.close()
  }
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
