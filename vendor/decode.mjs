import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco3d.createDecoderModule()});
const doc=await io.read(process.argv[2]);
for(const ext of doc.getRoot().listExtensionsUsed()) if(ext.extensionName==='KHR_draco_mesh_compression') ext.dispose();
await io.write(process.argv[3],doc);
console.log('Decoded to plain GLB',process.argv[3]);
