const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const groups={
 'kaytools-v1.js':['ABSENTKayTools',{cloth:'clothFold',hammer:'benchHammer'}],
 'garage-props-v1.js':['ABSENTGarageProps',{toolPliers:'pliers',toolSaw:'rusted_hacksaw',workHammer:'cross_pein_hammer',tirePump:'tire_pump',safetyCanister:'korean_fire_extinguisher_01'}],
 'storage-models-v1.js':['ABSENTStorageModels',{storageBox:'cardboard_box_01'}],
 'garden-props-v1.js':['ABSENTGardenProps',{gloves:'garden_gloves_01',wateringCan:'watering_can_metal_01'}],
 'farm-art-v1.js':['ABSENTFarmArt',{produce:'lettuce4'}],
 'mechanics-v1.js':['ABSENTMechanics',{fuel:'metal_jerrycan'}],
 'third-interior-v1.js':['ABSENTThirdInterior',{kits:'medical_box',raw:'plastic_bottle_gallon'}],
 'comfort-props-v1.js':['ABSENTComfort',{rubberBoots:'rubber_boots',stew:'pot_enamel_01'}],
 'props-v2.js':['ABSENTProps',{pear:'pear'}],
 'fourth-supplies-v1.js':['ABSENTFourthSupplies',{apple:'food_apple_01',banana:'bananas'}],
 'food-ships-v1.js':['ABSENTFoodShips',{roll:'bread'}]
}
const data={},source={}
for(const [filename,[global,map]] of Object.entries(groups)){const obj=vm.runInNewContext(fs.readFileSync('vendor/'+filename,'utf8')+'\n'+global);for(const [key,id] of Object.entries(map)){const m=obj[id];assert(m&&m.v?.length&&m.f?.length,filename+' '+id);data[key]=m;source[key]={file:filename,sourceModel:id}}}
fs.writeFileSync(process.argv[2],JSON.stringify(data));fs.writeFileSync('tools/fifth-expansion/existing-item-card-sources.json',JSON.stringify(source,null,2)+'\n');console.log(Object.keys(data).length+' existing source geometry entries')
