// node v2/test.mjs — isolated flow tests, no user data
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){}}
const localStorage={getItem(){return this.data},setItem(_,v){this.data=v},removeItem(){delete this.data}}
function boot(){
 const ctx={document:{querySelector:()=>node},window:{scrollTo(){}},localStorage,assert,node}
 runInNewContext(js,ctx)
 return src=>runInNewContext(src,ctx)
}
const run=boot()
run(`
for (let quick of [false,true]) for(let focus=0;focus<6;focus++) for(let safe=0;safe<3;safe++) for(let mood=0;mood<4;mood++){
 home();start(quick)
 next();assert.equal(step,quick?6:0)
 while(step<12){pick(mood);next()}
 pick(focus);next();pick(safe);next()
 if(!safe){pick(2);next();assert.equal(a[14],2)}
 assert.equal(step,15);pick(1);next()
 assert.equal(record.scent,safe?4:2)
 assert.equal(record.answers[0],quick?null:mood)
 assert.equal(node.innerHTML.includes('过去一年'),!quick)
 assert(!node.innerHTML.includes('undefined'))
 assert(node.innerHTML.includes(fields[focus][8]))
}
home();start(false)
while(step<15){pick(0);next()}
back();back();pick(1);next();assert.equal(step,15);assert.equal(a[14],undefined)
back();back();pick(3);next();pick(2);next();assert.equal(a[15],undefined)
pick(1);next();save();node.onclick();assert(saved===record)
`)
boot()('assert.equal(saved.focus,3);record=saved;erase();node.onclick();assert(!saved)')
localStorage.data='invalid'
boot()('assert.equal(saved,null)')
localStorage.setItem=()=>{throw Error('denied')}
run("save();node.onclick();assert(node.innerHTML.includes('未能保存'))")
console.log('144 routes + correction, storage and recovery checks passed')