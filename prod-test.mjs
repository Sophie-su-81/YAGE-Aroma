import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
let node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){}}
let sent=[]
const ctx={document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{getItem(){return null}},assert,node,fetch:async(path,init)=>{let b=JSON.parse(init.body);sent.push([path,b]);return {ok:true,json:()=>({ok:true,report_id:b.report_id})}}}
runInNewContext(js,ctx)
for(const mode of [1,0]){
 await runInNewContext(`(async()=>{
 home();if(${mode}===0){initialSaved={v:1,kind:'constitution_baseline',q:Array.from({length:36},(_,i)=>[13,20].includes(i)?2:0),date:Date.now(),id:reportId()};begin(2)}else begin(1)
 while(step<13){pick(1);next()}pick(0);next();note();step=15;question();journal.letter='PRIVATE';pick(0);next()
 assert(node.innerHTML.includes('同步报告'))
 sendCloud(false);await node.onclick();assert.equal(node.textContent,'报告已同步')
 sendCloud(false);await node.onclick()
 if(validQ(record.j.q)){sendCloud(true);await node.onclick()}
 })()`,ctx)
}
assert.equal(sent.length,5)
for(const [path,b] of sent){assert.match(b.report_id,/^[a-f0-9]{32}$/);assert.equal(b.recent.length,6);assert(b.edition&&b.action&&b.week);assert(!JSON.stringify(b).includes('PRIVATE'))}
assert.equal(sent[0][1].report_id,sent[1][1].report_id)
assert.equal(sent[0][1].scores,null);assert(sent[2][1].scores.primary);assert.equal(sent[4][0],'/api/prescribe')
console.log('Synthetic weekly + full reports, stable IDs, receipts, privacy and AI routing OK')
