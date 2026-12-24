import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {default:worker,triage,loadCandidates,rankCatalog,handleOilOptions,annotateWeeklyOils}=await import(pathToFileURL(resolve(process.argv[2]||'worker.mjs')).href)
const oils=[
 {no:'DB-A',name:'示例香材甲',chapter:'气虚章',scents:'["woody","resin"]'},
 {no:'DB-B',name:'示例香材乙',chapter:'气虚章',scents:'["citrus"]'},
 {no:'DB-C',name:'示例香材丙',chapter:'气虚章',scents:'["herbal"]'},
 {no:'DB-D',name:'坏资料',chapter:'气虚章',scents:'["unknown"]'}
]
let queries=[]
const DB={prepare(q){assert(q.startsWith('SELECT'),q);queries.push(q);return{bind(...args){return this},async all(){return {results:oils}}}}}
const env={DB}
const bundle={version:'2.0',scores:{primary:'qixu',secondary:'',bars:{qixu:65},tebing_flag:false},scent_pref:['woody'],scent_dislike:['citrus'],note:'',manual_review:false}
let c=await loadCandidates(DB,bundle)
assert.deepEqual(c.oils.map(x=>x.no),['DB-A','DB-C'])
let req=b=>new Request('https://aroma.dailylight.space/api/oil-options',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':Math.random().toString()},body:JSON.stringify(b)})
let result=await (await worker.fetch(req(bundle),env)).json()
assert.equal(result.screening.triage,'T2');assert.deepEqual(result.candidates.map(x=>x.no),['DB-A','DB-C']);assert(!('gongxiao' in result.candidates[0]))
const count=queries.length
for(const safety of [{manual_review:true},{scores:{...bundle.scores,tebing_flag:true}},{scores:{...bundle.scores,primary:'tebing'}},{note:'胸痛，呼吸困难'}]){
 const r=await (await worker.fetch(req({...bundle,...safety}),env)).json()
 assert.notEqual(r.screening.triage,'T2');assert.equal(r.candidates.length,0)
}
assert.equal(queries.length,count)
assert.equal(triage({...bundle,scores:{...bundle.scores,tebing_flag:true},note:'胸痛，呼吸困难'}).triage,'T0')
const p=await (await worker.fetch(req({...bundle,scores:{primary:'pinghe',secondary:'',bars:{pinghe:100},tebing_flag:false}}),env)).json()
assert.equal(p.basis,'scent_only');assert.deepEqual(p.candidates.map(x=>x.no),['DB-A'])
const none=await (await worker.fetch(req({...bundle,scores:{primary:'pinghe',secondary:'',bars:{pinghe:100},tebing_flag:false},scent_pref:[]}),env)).json()
assert.equal(none.candidates.length,0)
const rx={prescriptions:[{oils:[{name:'示例香材甲'}]}]};assert.deepEqual(annotateWeeklyOils(rx,bundle,c.oils),[]);assert.equal(rx.prescriptions[0].oils[0].catalog_no,'DB-A')
assert(annotateWeeklyOils({prescriptions:[{oils:[{name:'示例香材乙'}]}]},bundle,c.oils).length)
console.log('Read-only catalog selection, safety, priority, no writes or model calls, preference-only matching and D1 provenance OK')
