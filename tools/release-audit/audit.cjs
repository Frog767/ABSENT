'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const dep=n=>require(require.resolve(n,{paths:[process.env.ABSENT_AUDIT_DEPS||__dirname]}))
const {imageSize}=dep('image-size'),semver=dep('semver'),Ajv=dep('ajv')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')),out=process.argv[3]
const read=f=>fs.readFileSync(path.join(root,f))
const html=read('index.html').toString(),sw=read('sw.js').toString()
const releaseSource=html.includes('vendor/game-core-v1.js')?read('vendor/game-core-v1.js').toString():html
const title=releaseSource.match(/BLACKWATER COUNTY &nbsp; \/ &nbsp; (\d+\.\d+) ·/),worker=sw.match(/prefix\+'(\d{4})-\d+'/),a=title&&semver.valid(title[1].split('.').map(n=>String(Number(n))).join('.')+'.0')
assert(a&&worker,'release metadata missing')
assert.equal(semver.valid('1.0.0'),'1.0.0');assert.equal(semver.valid('1.00.0'),null)
const ver=semver.parse(a),tag=String(ver.major).padStart(1,'0')+String(ver.minor).padStart(2,'0')+String(ver.patch)
assert.equal(tag,worker[1],'menu and service worker versions differ')
const build=sw.match(/version=prefix\+'([^']+)'/)[1]
const htmlBuild=html.match(/<meta name="absent-build" content="([^"]+)">/)?.[1],coreBuild=releaseSource.match(/const ABSENT_BUILD_ID=['"]([^'"]+)['"]/)?.[1]
assert.equal(htmlBuild,build,'HTML and service worker build identifiers differ')
assert.equal(coreBuild,build,'core and service worker build identifiers differ')
assert(semver.gt(a,'0.38.0'),'release not newer than 0.38 baseline')
assert(!semver.valid('0.39-invalid version'));assert(semver.lt('0.38.0',a))
const dimensions={'app-180.png':[180,180],'app-192.png':[192,192],'app-512.png':[512,512],'vendor/particle-atlas.png':null,'vendor/poly-surfaces-v1.png':[256,256],'vendor/fourth-surfaces-v1.png':[256,256],'vendor/fence-wire-mask.png':[128,128]}
for(const f of ["vendor/interface-materials/black_painted_planks.png", "vendor/interface-materials/brown_leather.png", "vendor/interface-materials/denim_fabric_03.png", "vendor/interface-materials/fabric_leather_01.png", "vendor/interface-materials/metal_plate_02.png"])dimensions[f]=[192,192]
dimensions['vendor/fifth-world-surfaces-v1.png']=[1024,512];for(const f of ['vendor/item-art/can_rusted.png', 'vendor/item-art/metal_jerrycan_green.png', 'vendor/item-art/plastic_crate_02.png', 'vendor/item-art/russian_food_cans_01.png'])dimensions[f]=[128,128];dimensions['vendor/absent-title-art-v1.jpg']=null
for(const f of ['vendor/item-art/cloth.png', 'vendor/item-art/hammer.png',  'vendor/item-art/toolPliers.png', 'vendor/item-art/toolSaw.png', 'vendor/item-art/workHammer.png', 'vendor/item-art/tirePump.png', 'vendor/item-art/safetyCanister.png', 'vendor/item-art/storageBox.png', 'vendor/item-art/gloves.png', 'vendor/item-art/wateringCan.png', 'vendor/item-art/produce.png', 'vendor/item-art/fuel.png', 'vendor/item-art/kits.png', 'vendor/item-art/raw.png', 'vendor/item-art/rubberBoots.png', 'vendor/item-art/stew.png', 'vendor/item-art/pear.png', 'vendor/item-art/apple.png', 'vendor/item-art/banana.png', 'vendor/item-art/roll.png'])dimensions[f]=[128,128]
const imageFiles=Object.keys(dimensions),manifest=[]
for(const f of imageFiles){const bytes=read(f),info=imageSize(bytes);assert.equal(info.type,f.endsWith('.jpg')?'jpg':'png');if(dimensions[f])assert.deepEqual([info.width,info.height],dimensions[f]);assert(info.width<=1024&&info.height<=1024);manifest.push({file:f,width:info.width,height:info.height,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')})}
const schema={type:'object',additionalProperties:false,required:['version','cache','images','scripts'],properties:{version:{type:'string',pattern:'^[0-9]+[.][0-9]+[.][0-9]+$'},cache:{type:'string',pattern:'^[0-9]{4}$'},images:{type:'array',minItems:4,uniqueItems:true,items:{type:'object',additionalProperties:false,required:['file','width','height','bytes','sha256'],properties:{file:{type:'string',pattern:'^(app-|vendor/)'},width:{type:'integer',minimum:1,maximum:1024},height:{type:'integer',minimum:1,maximum:1024},bytes:{type:'integer',minimum:1,maximum:1048576},sha256:{type:'string',pattern:'^[0-9a-f]{64}$'}}}},scripts:{type:'object',additionalProperties:{type:'integer',minimum:1,maximum:800000}}}}
const validate=new Ajv({allErrors:true}).compile(schema)
const scripts={};for(const [,f] of html.matchAll(/<script src="(vendor\/[^"]+\.js)"/g))scripts[f]=read(f).length
for(const source of [releaseSource,...['world-shaders','actor-render','survival-clock','infected-ai','audio-runtime','field-planning','inventory-runtime','shelter-runtime','route-runtime'].map(n=>'vendor/'+n+'-v1.js').filter(f=>html.includes(f)).map(f=>read(f).toString())])for(const [,f] of source.matchAll(/\.src=['"](vendor\/[^'"]+\.js)['"]/g))scripts[f]=read(f).length
const data={version:a,cache:worker[1],images:manifest,scripts}
assert(validate(data),JSON.stringify(validate.errors))
for(const bad of [{...data,version:'wrong'},{...data,images:[{...manifest[0],width:9999},...manifest.slice(1)]},{...data,images:[{...manifest[0],sha256:'123'},...manifest.slice(1)]},{...data,scripts:{...scripts,'vendor/oversize.js':900000}}])assert.equal(validate(bad),false)
const markup=JSON.stringify(data,null,2)+'\n';if(out)fs.writeFileSync(out,markup);console.log('Release asset audit passed:',a,manifest.length,'images',Object.keys(scripts).length,'bundles; invalid versions, dimensions, checksums and size budgets rejected.')
