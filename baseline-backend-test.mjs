import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {default:worker}=await import(pathToFileURL(resolve(process.argv[2]||'worker.mjs')).href)
let saved=[]
const env={DB:{prepare(q){assert(q.includes('INSERT INTO events'));return {bind(...args){if(!saved.some(x=>x.report_id===args[5]))saved.push(JSON.parse(args[2]));return this},async run(){return {success:true}}}}}}
const base={app:'yage-assessment',version:'2.0',report_kind:'constitution_baseline',report_id:'a'.repeat(32),date:'2026-12-24T00:00:00Z',scores:{primary:'qixu',primary_name:'气虚质',secondary:'',secondary_name:'',bars:{qixu:60},tebing_flag:false},scent_pref:[],scent_dislike:[],note:'',manual_review:false,assessment_questions:36,baseline_answers:Array(36).fill(0),baseline_revision:'aroma-36-original'}
const req=x=>new Request('https://aroma.dailylight.space/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(x)})
for(let i=0;i<2;i++){const r=await worker.fetch(req(base),env);assert.equal(r.status,200);const j=await r.json();assert.equal(j.report_id,base.report_id)}
assert.equal(saved.length,1);assert.equal(saved[0].baseline_answers.length,36);assert(!('recent' in saved[0]))
for(const change of [{baseline_answers:Array(35).fill(0)},{baseline_revision:'x'},{report_id:'bad'}])assert.equal((await worker.fetch(req({...base,...change}),env)).status,400)
const weekly={app:'yage-assessment',version:'2.0',report_id:'b'.repeat(32),recent:Array(6).fill('测试'),scores:null}
assert.equal((await worker.fetch(req(weekly),env)).status,200)
assert.equal((await worker.fetch(req({...weekly,recent:[]}),env)).status,400)
console.log('Independent 36-answer baseline payload, deduplication, invalid data rejected; existing weekly report schema unchanged.')
