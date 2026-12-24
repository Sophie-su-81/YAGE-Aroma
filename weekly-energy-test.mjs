import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){}}
const store=new Map(),sent=[]
let fail=false
const ctx={setTimeout:()=>1,clearTimeout:()=>{},document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k),removeItem:k=>store.delete(k)},assert,node,fetch:async(path,init)=>{const b=JSON.parse(init.body);sent.push([path,b]);if(fail)return {ok:false,json:()=>({ok:false})};if(path==='/api/journal-reply')return {ok:true,json:()=>({ok:true,reply:'这个片刻值得你好好记下来。你愿意再说说吗？',usage:{total_tokens:200}})};if(path==='/api/journal-summary')return {ok:true,json:()=>({ok:true,summary:{title:'本周的形状',reflection:'真实的一周记录。',focus:'给自己留一点时间。'}})};if(path==='/api/report')return {ok:true,json:()=>({ok:true,report_id:b.report_id})};return {ok:true,json:()=>({ok:true,screening:{triage:'T2'},candidates:[{no:'001',name:'示例',categories:['woody']}]})}}}
runInNewContext(js,ctx)
await runInNewContext(`(async()=>{
assert.deepEqual(eAxes(E_Q.map(q=>q.positive?4:0)),[100,100,100,100,100,100])
assert.equal(eAxes([-1,0,...Array(10).fill(0)])[0],null)
assert(!eDue());eBegin(true)
for(let i=0;i<12;i++){assert.equal(ew.step,i);ePick(i%5);eNext()}
assert.equal(ew.stories.length,3);assert.equal(ew.stage,'story');assert(node.innerHTML.includes('告诉雅歌'));assert(node.innerHTML.includes('跳过这题'));assert(!node.innerHTML.includes('请 AI 回应'));assert(!node.innerHTML.includes('不调用 AI'));assert(!node.innerHTML.includes('点击后，这段文字将用于生成回应'));privacy();assert(node.innerHTML.includes('智能生成服务'));assert(node.innerHTML.includes('请勿在故事中填写姓名、联系方式'));node.close();eStory(0);assert.equal(new Set(ew.stories.map(x=>x.id)).size,3)
eStoryText('今天和朋友散步。');await eReply();assert(ew.stories[0].source==='ai');assert.equal(ew.stories[0].reply,'这个片刻值得你好好记下来。');assert(node.innerHTML.includes('雅歌：'));assert(!node.innerHTML.includes('AI · 回应'));eRate(8);eStoryNext()
eStoryText('做了一点手作。');eLocalStory();eRate(7);eStoryNext()
eSkipStory();assert.equal(ew.stage,'review');await eFinish(true);assert.equal(ew.stage,'report')
assert(node.innerHTML.includes('本周的形状'));assert(node.innerHTML.includes('雷达图'));assert(node.innerHTML.includes('记录过去七天的身心感受，仅供自我观察。'));assert(node.innerHTML.includes('这是你的第一期周刊。'));assert(!node.innerHTML.includes('同口径的第一份记录'));assert(ew.stories[0].rating===8);assert(ew.summarySource==='ai');assert(!node.innerHTML.includes('同步本期周刊'));eSave();eSync();
initialSaved={v:1,kind:'constitution_baseline',date:Date.now()-8*86400000,q:Array.from({length:36},(_,i)=>[13,20].includes(i)?2:0),id:reportId()}
assert(eDue());home();eBegin(false)
for(let i=0;i<12;i++){ePick(i===0?5:1);eNext()}
assert.equal(eAxes(ew.answers)[0],null);eStoryText('今天让我开心的是散步。');await eReply();eRate(10);eStoryNext();eSkipStory();eSkipStory();await eFinish(false);assert.equal(ew.summarySource,'local');assert(!ew.trial);eSave();node.onclick();assert.equal(ewShelf.length,1);eSync();await node.onclick();assert(node.textContent==='本期周刊已同步。')
home();eOpen(0);assert(node.innerHTML.includes('我的体验分：10 / 10'));assert(node.innerHTML.includes('长期体质参考'))
eBegin(true);for(let i=0;i<12;i++){ePick(0);eNext()}
eStoryText('我最近不想活');await eReply();assert(ew.stories[0].source==='safety');assert(!node.innerHTML.includes('energy-scores'));eRate(8);assert.equal(ew.stories[0].rating,null);eStoryNext();eSkipStory();eSkipStory();await eFinish(true);assert.equal(ew.summarySource,'safety')
})()`,ctx)
assert.deepEqual(sent.map(x=>x[0]),['/api/journal-reply','/api/journal-summary','/api/journal-reply','/api/report'])
assert.equal(sent[0][1].schema,'energy-v1');assert(!('answers' in sent[0][1]))
assert.equal(sent[1][1].answers.length,12);assert.equal(sent[1][1].stories.length,3)
const payload=sent[3][1];assert.equal(payload.report_kind,'weekly_energy');assert.equal(payload.weekly_axes.length,6);assert.equal(payload.stories[0].rating,10);assert(payload.previous_axes===null);assert(store.has('aroma.weekly.energy.1'))
console.log('Weekly 12 fixed questions+3 stories, actual AI consent routing, self ratings, trial isolation, local archive, D1 sync shape, safety gating and missing data.')
