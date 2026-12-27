// Dev-only run: node test-visual-regression.cjs /path/to/ABSENT /path/to/output
// Install pinned pixelmatch/pngjs in same folder as this script. Set ABSENT_BROWSER_DEPS.
const {spawnSync}=require('child_process'),path=require('path'),fs=require('fs'),assert=require('assert/strict')
const [repo,output]=process.argv.slice(2);if(!repo||!output)throw Error('usage: test-visual-regression.cjs repo output')
const out=path.resolve(output);fs.mkdirSync(out,{recursive:true})
const call=(script,args,expected=0)=>{const r=spawnSync(process.execPath,[path.join(__dirname,script),...args],{encoding:'utf8',timeout:120000,env:process.env});if(r.error)throw r.error;assert.equal(r.status,expected,r.stderr||r.stdout);return r.stdout.trim()}
console.log(call('capture-visual-fixture.cjs',[path.resolve(repo),out]))
const compare=(actual,diff,report,expected=0)=>{
 const raw=call('visual-diff.mjs',[path.join(out,'baseline.png'),path.join(out,actual),path.join(out,diff),'0.001'],expected)
 const result=JSON.parse(raw);fs.writeFileSync(path.join(out,report),JSON.stringify(result,null,2)+'\n');console.log(result);return result
}
const repeat=compare('repeat.png','repeat-diff.png','repeat-report.json')
const changed=compare('intentional-camera-change.png','intentional-diff.png','intentional-report.json',1)
assert(repeat.pass&&repeat.fraction<=.001&&!changed.pass&&changed.fraction>.05)
console.log('Pixelmatch actual software-WebGL visual regression pass + intentional camera change detected')
