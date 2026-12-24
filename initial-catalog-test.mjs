import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const {default:worker}=await import(pathToFileURL(resolve(process.argv[2]||'worker.mjs')).href)
let reads=0
const row=(no,name,scents,zhuyi='',zhuzhi='')=>({no,name,scents:JSON.stringify(scents),zhuyi,zhuzhi,gongxiao:'',chapter:'气虚章',tizhi:'气虚'})
const rows=[
 row('001','柠檬香茅',['citrus','herbal'],'具刺激性'),
 row('002','佛手柑',['citrus'],'光敏'),
 row('003','花梨木',['woody','floral'],'','疲劳'),
 row('004','茶树',['herbal'],''),
 row('005','甜马郁兰',['herbal'],'','放松'),
 row('006','乳香',['resin'],''),
 row('007','柠檬香桃木',['woody'],'具肌肤刺激性'),
 row('008','红桧',['woody'],'香气强烈'),
 row('009','玫瑰草',['floral'],'')
]
const env={DB:{prepare(sql){assert(sql.startsWith('SELECT'));return {bind(){return this},async all(){reads++;return{results:rows}}}}}}
const base={app:'yage-assessment',version:'2.0',report_kind:'constitution_baseline',preferences_collected:true,scores:{primary:'qixu',secondary:'',bars:{qixu:60,tebing:10},tebing_flag:false},manual_review:false,scent_pref:['woody'],scent_dislike:[],note:'容易累'}
let n=0
async function api(b){const r=await worker.fetch(new Request('https://aroma.dailylight.space/api/oil-options',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':'test-'+(++n)},body:JSON.stringify(b)}),env);assert.equal(r.status,200);return await r.json()}
let j=await api(base);assert.equal(j.screening.triage,'T2');assert(j.groups.length>=1);assert(j.groups[0].oils[0].name==='花梨木');assert(j.candidates.every(x=>!['001','007'].includes(x.no)));assert(j.groups.find(g=>g.id==='topical').oils.every(o=>o.no!=='002'))
j=await api({...base,note:'家里有猫，经常日晒',scent_dislike:['citrus']});assert.equal(j.screening.triage,'T2');assert(j.context.pet&&j.context.sun);assert(!j.groups.some(g=>g.id==='diffuse'));assert(j.candidates.length);assert(j.candidates.every(x=>!['001','002','004','007'].includes(x.no)&&!x.categories.includes('citrus')))
j=await api({...base,note:'受不了浓烈香水的味道'});assert(j.candidates.every(x=>x.no!=='008'))
j=await api({...base,note:'没有过敏史'});assert.equal(j.screening.triage,'T2')
const before=reads
for(const p of [{scores:{...base.scores,tebing_flag:true}},{note:'有过敏史'},{note:'孕期或哺乳期'},{note:'正在服药'},{note:'高血压或糖尿病'}]){j=await api({...base,...p});assert.equal(j.screening.triage,'T1');assert.deepEqual(j.groups,[])}
j=await api({...base,note:'胸痛'});assert.equal(j.screening.triage,'T0');assert.equal(reads,before)
console.log('D1-only first assessment: low sensitivity T2, original T1 threshold, explicit allergy/medication/urgent cases, preferences, photosensitivity, irritation, pet restrictions and no writes.')
