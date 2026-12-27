// Developer-only: npm install --save-exact --ignore-scripts @faker-js/faker@10.6.0 tracery-grammar@2.8.4 seedrandom@3.0.5
import {fakerEN_US as faker} from '@faker-js/faker';
import tracery from 'tracery-grammar';
import seedrandom from 'seedrandom';
import fs from 'node:fs';
faker.seed(33119);tracery.setRng(seedrandom('blackwater-bulletin-v1'));
const grammar=tracery.createGrammar({
 origin:['#call#: #report# #signoff#'],
 call:['Unconfirmed call from #place#','Broken recording, #place#','A notebook entry marked #place#'],
 place:['Coldwater','South Mill','Signal Hill','Four Corners','Red Hollow'],
 report:['Nobody has confirmed the road is clear.','A survivor saw lights beyond the tree line.','Someone warned against travelling after dark.','The old relay carries voices, but no one knows whether they are live.','Someone heard footsteps in an empty house.','A farmer said to keep the last water bottle for the walk back.','A stranger asked whether any settlements still have a bed.','A note warns that nothing found unattended is guaranteed safe.'],
 signoff:['No reply recorded.','No location given.','Unverified.','The time stamp is unreadable.']
});
grammar.addModifiers(tracery.baseEngModifiers);
const notes=Array.from({length:48},()=>({alias:faker.person.firstName()+' '+faker.person.lastName(),text:grammar.flatten('#origin#')}));
fs.writeFileSync(process.argv[2],'const ABSENTBulletin='+JSON.stringify(notes)+';\n');
