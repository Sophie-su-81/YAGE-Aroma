import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
let node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){}}
let sent=[]
const ctx={document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{getItem(){return null}},assert,node,fetch:async(path,init)=>{let b=JSON.parse(init.body);sent.push([path,b]);return {ok:true,json:()=>({ok:true,screening:{triage:'T2'},basis:'constitution',candidates:[{no:'DB-001',name:'示例香材',chapter:'气虚章',categories:['woody']}]})}}}
runInNewContext(js,ctx)
await runInNewContext(`(async()=>{
const generate=(suspected,choice)=>{
 home();initialSaved={v:1,kind:'constitution_baseline',q:Array.from({length:36},(_,i)=>i===13?(suspected?1:2):i===20?2:0),date:Date.now(),id:reportId()};begin(2)
 for(let i=6;i<14;i++){pick(i===13?choice:0);next()}
 if(choice!==2){assert.equal(where,'pref');journal.likes=['woody'];journal.avoid=['citrus'];note()}
 step=15;question();journal.letter='SECRET_LETTER';pick(0);next()
}
generate(true,0)
assert(sensitive(record.j));assert(!record.j.quiet);assert(record.j.likes.includes('woody'));assert(record.j.avoid.includes('citrus'));assert(bundle().manual_review)
assert(node.innerHTML.includes('专业解读'));assert(node.innerHTML.includes('平时怎样照顾自己'));assert(node.innerHTML.includes('本期观察'));assert(node.innerHTML.includes('一对一 · T1'));assert(!node.innerHTML.includes('留一段无香的时间'));assert(!node.innerHTML.includes('生成 AI 定制构想'))
matchCatalog();sendCloud(true)
generate(false,1)
assert(record.j.review_requested);assert(record.j.likes.includes('woody'));assert(node.innerHTML.includes('一对一 · T1'))
generate(false,2)
assert(record.j.quiet);assert(!safetyReview(record.j));assert(node.innerHTML.includes('主动选择'));assert(!node.innerHTML.includes('一对一 · T1'))
generate(false,0)
assert(node.innerHTML.includes('匹配香材资料'));assert(node.innerHTML.includes('生成 AI 定制构想'))
matchCatalog();await node.onclick();assert(node.innerHTML.includes('DB-001'));assert(node.innerHTML.includes('示例香材'))
})()`,ctx)
assert.equal(sent.length,1);assert.equal(sent[0][0],'/api/oil-options');assert(!('report_id' in sent[0][1]));assert(!JSON.stringify(sent[0][1]).includes('SECRET_LETTER'))
console.log('Professional report, sensitivity preserves preferences, explicit quiet, T1 gate, D1 read-only consent and privacy OK')
