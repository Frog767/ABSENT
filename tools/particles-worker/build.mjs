import {build} from 'esbuild'
import {copyFileSync} from 'node:fs'
for(const [entry,out,globalName] of [['particles.mjs','particle-ecs-v1.js','ABSENTParticleECS'],['client.mjs','wildlife-client-v1.js','ABSENTWildlifeClient'],['worker.mjs','wildlife-worker-v1.js',undefined]]){
 await build({entryPoints:[entry],bundle:true,minify:true,format:'iife',globalName,platform:'browser',target:'es2019',outfile:'../../vendor/'+out,legalComments:'inline',banner:{js:'// See PARTICLES_WORKER_NOTICES.txt for source, licenses and rebuild instructions.'}})
}
