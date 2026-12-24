import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){},setAttribute(){}}
const data=new Map(),sent=[]
const ctx={document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)},assert,node,fetch:async(path,init)=>{const body=JSON.parse(init.body);sent.push([path,body]);if(path==='/api/oil-options'){const t=body.manual_review||body.note.includes('有过敏史')?'T1':'T2',pet=body.note.includes('家里有猫');return {ok:true,json:()=>({ok:true,screening:{triage:t},context:{pet,sun:false},basis:'constitution',groups:t==='T1'?[]:[{id:'topical',oils:[{no:'001',name:'示例香材',categories:['woody'],preferred:true,flags:[]}]},...(pet?[]:[{id:'diffuse',oils:[{no:'002',name:'示例香材乙',categories:['floral'],preferred:false,flags:[]}]}])],candidates:[]})}};if(path==='/api/prescribe')return {ok:true,json:()=>({ok:true,screening:{triage:'T2'},prescriptions:[{id:'topical',oils:[{name:'示例香材',catalog_no:'001',scent_categories:['woody']}]},{id:'diffuse',oils:[{name:'示例香材乙',catalog_no:'002',scent_categories:['floral']}]}]})};return {ok:true,json:()=>({ok:true,report_id:body.report_id})}}}
runInNewContext(js,ctx)
await runInNewContext(`(async()=>{
async function full(which,pet=false){
 home();assert(node.innerHTML.includes('每周记录 · 15题'));assert(!node.innerHTML.includes('12题＋3故事'));assert(!node.innerHTML.includes('提前体验新版周刊'));weeklyEntry();assert(!node.innerHTML.includes('新版'));node.close();home();begin(0);chapter(0);quiz(0)
 for(let i=0;i<36;i++){ if(where==='chapter')quiz(i);assert.equal(pos,i);answer(i===12?(which==='high'?4:0):i===13?(which==='high'?0:which==='mild'?1:2):i===20?2:0);advance() }
 assert.equal(where,'initialPref');assert(node.innerHTML.includes('鼻子也有偏好'));journal.likes=['woody'];journal.avoid=['citrus'];initialNote();assert(node.innerHTML.includes('还有什么想告诉我们吗？'));assert.equal(INITIAL_CHIPS[6],'家里有猫');assert.equal(INITIAL_CHIPS[16],'有严重过敏史');assert.equal(INITIAL_CHIPS[17],'想更苗条');assert(INITIAL_CHIP_ROWS[1].includes(17));assert.equal(new Set(INITIAL_CHIP_ROWS.flat()).size,INITIAL_CHIPS.length);journal.chips=pet?[6,17]:[17];journal.note='这周想留些安静时间。';pause();node.onclick();resume();assert.equal(where,'initialNote');assert.equal(journal.note,'这周想留些安静时间。');await finishInitial()
 assert(validInitial(initialRecord));assert.equal(initialRecord.q.length,36);assert.equal(record,null);assert(node.innerHTML.includes('你的体质测评报告'));assert(node.innerHTML.includes('想更苗条'));assert.equal(Object.keys(CONSTITUTION_COLORS).length,10);assert.equal(new Set(Object.values(CONSTITUTION_COLORS)).size,10);for(const c of Object.values(CONSTITUTION_COLORS))assert(node.innerHTML.includes('--type-color:'+c));assert(node.innerHTML.includes('最近的你'));assert(node.innerHTML.includes('身体喜欢的小事'));assert(node.innerHTML.includes('木质'));assert(node.innerHTML.includes('柑橘果香'));assert(node.innerHTML.includes('这周想留些安静时间。'))
 const r=compute(initialRecord.q)
 if(which==='high'){assert(r.primary==='tebing');assert(node.innerHTML.includes('一对一 · T1 人工评估'));assert(!node.innerHTML.includes('示例香材'));assert(!node.innerHTML.includes('进一步定制香气'))}
 else{assert(!initialBundle().manual_review);assert(node.innerHTML.includes('示例香材'));assert(node.innerHTML.includes('001'));assert(!node.innerHTML.includes('留一段无香'));if(which==='mild')assert(r.tb.raw===1&&!r.tb.flag);if(pet){assert(!node.innerHTML.includes('示例香材乙'));assert(node.innerHTML.includes('家中有宠物'))}}
}
await full('mild');initialRequest('ai');await node.onclick();assert(node.innerHTML.includes('两份定制香气构想'));initialRequest('sync');await node.onclick();assert(node.textContent==='体质档案已同步')
saveInitial();node.onclick();assert(initialSaved===initialRecord);assert.equal(shelf.length,0);home();begin(2);assert.equal(step,6);assert(validQ(journal.q));assert(journal.carry)
await full('high');initialRequest('ai');
await full('normal',true);initialRequest('ai');
home();openInitial();assert(validInitial(initialRecord));modifyInitial();assert.equal(pos,35);answer(0);advance();assert.equal(where,'initialPref');assert(journal.likes.includes('woody'));initialNote();assert(journal.note.includes('安静'))
})()`,ctx)
assert.deepEqual(sent.map(x=>x[0]),['/api/oil-options','/api/prescribe','/api/report','/api/oil-options','/api/oil-options'])
assert.equal(sent[0][1].manual_review,false);assert.deepEqual(sent[0][1].scent_pref,['woody']);assert.deepEqual(sent[0][1].scent_dislike,['citrus']);assert(sent[0][1].note.includes('安静'));assert(sent[0][1].note.includes('想更苗条'));assert.equal(sent[1][1].assessment_questions,36);assert.equal(sent[2][1].baseline_answers.length,36);assert(!('baseline_answers' in sent[0][1]));assert(sent[2][1].personal_note.includes('安静'))
assert(data.has('aroma.constitution.baseline.1'))
console.log('36 + restored preferences and notes; mild tebing not blocked, high-risk gated, pet-aware concepts, D1/AI/record/suspend and no extra weekly questions verified.')
