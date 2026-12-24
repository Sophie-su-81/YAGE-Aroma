import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const {default:worker,journalAxes,journalReportValid}=await import(pathToFileURL(resolve(process.argv[2]||'worker.mjs')).href)
let calls=[],saved=[],mockReply='公园里的那段时间，让你有机会慢下来。'
const realFetch=globalThis.fetch
globalThis.fetch=async(url,init)=>{const body=JSON.parse(init.body);calls.push(body);const input=JSON.parse(body.messages[1].content);let obj=input.question?{reply:mockReply}:{title:'本周的形状',reflection:'你写下了一个真实瞬间。',focus:'为自己留出短暂的休息。'};return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(obj)}}],usage:{prompt_tokens:150,completion_tokens:32,total_tokens:182}}),{status:200,headers:{'Content-Type':'application/json'}})}
const env={DEEPSEEK_API_KEY:'test-only',DB:{prepare(sql){assert(sql.startsWith('INSERT INTO events'));return{bind(...p){if(!saved.some(x=>x.report_id===p[5]))saved.push(JSON.parse(p[2]));return this},async run(){return{success:true}}}}}}
let seq=0
const req=(path,p)=>new Request('https://aroma.dailylight.space'+path,{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':'test-'+seq++},body:JSON.stringify(p)})
const api=async(path,p)=>{const r=await worker.fetch(req(path,p),env);return [r.status,await r.json()]}
try{
 let [s,r]=await api('/api/journal-reply',{schema:'energy-v1',prompt_id:'joy',text:'我去公园走了一会儿。'});assert.equal(s,200);assert(r.reply);assert.equal(r.usage.total_tokens,182);assert.equal(calls[0].max_tokens||calls[0].max_completion_tokens,240)
 ;[s,r]=await api('/api/journal-reply',{schema:'energy-v1',prompt_id:'joy',text:'我不想活'});assert(r.safety);assert.equal(calls.length,1)
 ;[s,r]=await api('/api/journal-reply',{schema:'energy-v1',prompt_id:'bad',text:'无效'});assert.equal(s,400)
 const answers=Array(12).fill(1),stories=[{id:'joy',excerpt:'散步',rating:8},{id:'movement',excerpt:'去了户外',rating:7},{id:'vitality',excerpt:'',rating:null}]
 ;[s,r]=await api('/api/journal-summary',{schema:'energy-v1',answers,previous:null,stories,baseline:''});assert.equal(s,200);assert(r.summary.title);assert.equal(calls[1].max_tokens||calls[1].max_completion_tokens,480);assert.equal(saved.length,0)
 const body={app:'yage-assessment',version:'2.0',report_kind:'weekly_energy',question_set_version:'energy-v1',report_id:'d'.repeat(32),date:new Date().toISOString(),week_start:0,observation_start:'2026-12-19',observation_end:'2026-12-25',fixed_answers:answers,weekly_axes:journalAxes(answers),previous_axes:null,axis_delta:Array(6).fill(null),stories:stories.map(x=>({id:x.id,text:x.excerpt,reply:'',rating:x.rating,source:'none',skipped:!x.excerpt})),summary:r.summary,summary_source:'ai'}
 assert(journalReportValid(body))
 for(let i=0;i<2;i++){[s,r]=await api('/api/report',body);assert.equal(s,200);assert.equal(r.report_id,body.report_id)}
 assert.equal(saved.length,1)
 for(const [candidate,expected,fallback] of [
 ['久别重逢，是值得珍藏的一刻。那一刻你有什么感受？','久别重逢，是值得珍藏的一刻。',false],
 ['见到朋友时你有什么感受？',null,true],
 ['你愿意再说说吗',null,true],
 ['辛苦了。你愿意说说吗？这一周值得记录。','辛苦了。',false],
 ['这段时间真的不容易','这段时间真的不容易。',false]
 ]){mockReply=candidate;[s,r]=await api('/api/journal-reply',{schema:'energy-v1',prompt_id:'joy',text:'节日聚会见到了好久不见的朋友。'});assert.equal(s,200);assert(!/[?？]/.test(r.reply));assert.equal(!!r.fallback,fallback);if(expected)assert.equal(r.reply,expected)}
 for(const bad of [{trial:true},{weekly_axes:Array(6).fill(99)},{stories:[null,null,null]},{axis_delta:Array(6).fill(2)}]){[s,r]=await api('/api/report',{...body,...bad});assert.equal(s,400)}
 console.log('Bounded AI reply/summary (no D1 writes), urgent safety bypass, invalid input, structured weekly persistence and dedupe verified.')
}finally{globalThis.fetch=realFetch}
