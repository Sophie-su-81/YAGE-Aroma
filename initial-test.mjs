import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){}}
const data=new Map(),sent=[]
const ctx={document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)},assert,node,fetch:async(path,init)=>{const body=JSON.parse(init.body);sent.push([path,body]);if(path==='/api/oil-options')return {ok:true,json:()=>({ok:true,screening:{triage:'T2'},candidates:[{no:'001',name:'示例香材',categories:['woody'],chapter:'气虚章'}]})};if(path==='/api/prescribe')return {ok:true,json:()=>({ok:true,screening:{triage:'T2'},prescriptions:[{id:'topical',oils:[{name:'示例香材',catalog_no:'001',scent_categories:['woody']}]},{id:'diffuse',oils:[{name:'示例香材乙',catalog_no:'002',scent_categories:['floral']}]}]})};return {ok:true,json:()=>({ok:true,report_id:body.report_id})}}}
runInNewContext(js,ctx)
await runInNewContext(`(async()=>{
function full(sensitiveCase){
 home();begin(0);chapter(0);quiz(0)
 assert(node.innerHTML.indexOf('选后自动继续')<node.innerHTML.indexOf('体质题进度'))
 assert(node.innerHTML.indexOf('← 上一步')>node.innerHTML.indexOf('下一题')-500)
 for(let i=0;i<36;i++){
  if(where==='chapter')quiz(i)
  assert.equal(pos,i);answer(i===12?(sensitiveCase?4:0):i===13?(sensitiveCase?0:2):i===20?2:0);advance()
 }
 assert(validInitial(initialRecord));assert.equal(initialRecord.q.length,36);assert.equal(record,null)
 assert(node.innerHTML.includes('你的体质测评报告'));assert(node.innerHTML.includes('最近的你'));assert(node.innerHTML.includes('身体喜欢的小事'))
 assert(!node.innerHTML.includes('生成本期周刊'));assert(!node.innerHTML.includes('过去七天，身体在告诉你什么'))
 const r=compute(initialRecord.q)
 if(sensitiveCase){assert(r.primary==='tebing');assert(node.innerHTML.includes('一对一 · T1 人工评估'));assert(!node.innerHTML.includes('匹配 D1 香材资料'));assert(!node.innerHTML.includes('原版两份芳疗配方推荐'));assert(!node.innerHTML.includes('留一段无香'))}
 else{assert(node.innerHTML.includes('原版两份芳疗配方推荐'));const f=LEGACY_FORMULAS[r.primary];assert(node.innerHTML.includes(f.topical.name));assert(node.innerHTML.includes(f.diffuse.name));assert(node.innerHTML.includes(f.topical.oils[0].n));assert(node.innerHTML.includes('原构想比重'));assert(node.innerHTML.includes('匹配 D1 香材资料'))}
}
full(false);initialRequest('catalog');await node.onclick();assert(node.innerHTML.includes('001'));initialRequest('ai');await node.onclick();assert(node.innerHTML.includes('两份定制香气构想'));initialRequest('sync');await node.onclick();assert(node.textContent==='体质档案已同步')
saveInitial();node.onclick();assert(initialSaved===initialRecord);assert.equal(shelf.length,0);
home();begin(2);assert.equal(step,6);assert(validQ(journal.q));assert(journal.carry)
full(true);initialRequest('ai');initialRequest('catalog')
home();openInitial();assert(validInitial(initialRecord));modifyInitial();assert.equal(pos,35);answer(0);advance();assert(validInitial(initialRecord));assert.equal(record,null)
})()`,ctx)
assert.equal(sent.length,3);assert.deepEqual(sent.map(x=>x[0]),['/api/oil-options','/api/prescribe','/api/report'])
assert.equal(sent[1][1].assessment_questions,36);assert.equal(sent[1][1].report_kind,'constitution_baseline');assert(!('recent' in sent[1][1]));assert(!('week' in sent[2][1]));assert.equal(sent[2][1].baseline_answers.length,36);assert(!('baseline_answers' in sent[1][1]));assert(!('baseline_answers' in sent[0][1]))
assert(data.has('aroma.constitution.baseline.1'))
console.log('36-only regular and tebing reports, old cards, independent baseline storage, weekly carry, D1 and AI routing verified.')
