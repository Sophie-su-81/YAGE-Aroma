// Initial 36-question report: original constitution threshold, real D1 lookup,
// conservative selection of names for professional discussion, no use/dose instructions.
function initialContext(bundle){
 const note=String(bundle.note||"");
 return {pet:/猫|狗|宠物|鸟|鹦鹉|兔|仓鼠|豚鼠/.test(note),sun:/日晒|晒太阳|户外|紫外线|光敏|暴晒/.test(note),strong:/甜腻|浓烈|香水太浓|气味太浓/.test(note)};
}
function initialTriage(bundle){
 const note=String(bundle.note||"");
 // A direct negative self-report is not an allergy history. Never strip an uncertain or positive history.
 const screeningNote=note.replace(/(?:没有|并无|无|否认)(?:已知)?(?:精油|香精|香水|花粉|食物)?过敏(?:史)?/g,"");
 const t=triage({...bundle,note:screeningNote});
 if(t.triage==="T0")return t;
 if(/呼吸困难|喉咙发紧|嘴唇肿胀|严重过敏发作/.test(note))return {triage:"T0",red_flags:["urgent"],reason:"你记录了需要优先医疗评估的信号，先照顾身体。"};
 if(t.triage==="T1")return t;
 if(/高血压|糖尿病|严重过敏|香精过敏|香水过敏|精油过敏|不明过敏原|对香气不适|婴幼儿|儿童|光敏性皮炎/.test(screeningNote))return {triage:"T1",red_flags:["health_review"],reason:"你记录了需要进一步核实的健康情况，先由专业人员评估。"};
 return t;
}
function initialRisk(row,ctx){
 const name=String(row.name||""),care=String(row.zhuyi||"");
 return {
  high:HIGH_IRRITANT.some(n=>name.includes(n))||/具(?:有)?(?:较强|强烈|高度)?(?:肌肤|皮肤)?刺激性|刺激性(?:强|大)|强刺激|高刺激/.test(care),
  photo:PHOTOSENS.some(n=>name.includes(n))||/光敏|光毒|避光|避晒|紫外线|日晒/.test(care),
  pet:CAT_RISK.some(n=>name.includes(n))||/宠物|家猫|猫咪|鸟类/.test(care),
  strong:ctx.strong&&/香气强烈|气味强烈|味道强烈|香气浓烈|浓郁|甜腻/.test(care)
 };
}
const INITIAL_GOALS=[
 [/睡眠|失眠|入睡|夜醒|放松|焦虑|心情|压力/,/睡眠|失眠|安神|放松|情绪|镇静/],
 [/白天更有精神|容易累|疲劳|疲乏|精力|精神不足/,/疲劳|疲乏|提振|精神|元气/],
 [/肩颈|肌肉紧张|酸痛|久坐/,/肌肉|肩颈|放松|酸痛/],
 [/怕冷|手脚冷/,/温阳|散寒|温暖|循环/]
];
function initialRank(rows,bundle){
 const ctx=initialContext(bundle),note=String(bundle.note||""),goals=INITIAL_GOALS.filter(x=>x[0].test(note)).map(x=>x[1]);
 return rankCatalog(rows,bundle).map(x=>{
  const risk=initialRisk(x.row,ctx);
  const goalsMatched=goals.filter(g=>g.test(String(x.row.zhuzhi||"")+" "+String(x.row.gongxiao||""))).length;
  return {...x,risk,goalsMatched};
 }).filter(x=>!x.risk.high&&!x.risk.strong&&!(ctx.pet&&x.risk.pet)&&!(ctx.sun&&x.risk.photo))
 .sort((a,b)=>b.score-a.score||b.goalsMatched-a.goalsMatched||a.index-b.index);
}
function initialPublicOil(x){
 const flags=[];
 if(x.risk.photo)flags.push("可能涉及光敏性，需核实提取方式与规格");
 return {no:String(x.row.no),name:x.row.name,chapter:x.row.chapter||"",categories:x.cats,preferred:x.score>0,flags};
}
async function initialOilOptions(bundle,env){
 const t=initialTriage(bundle);
 const ctx=initialContext(bundle);
 if(t.triage!=="T2")return {ok:true,screening:t,basis:"professional_review",context:ctx,candidates:[],groups:[]};
 let cand=await loadCandidates(env.DB,bundle),basis="constitution";
 if(!cand.keys.length&&bundle.scores.primary==="pinghe"){
  const rows=await env.DB.prepare("SELECT "+CATALOG_FIELDS+" FROM oils ORDER BY no LIMIT 150").all();
  cand={keys:[],oils:rows.results||[]};basis=bundle.scent_pref.length?"scent_only":"catalog_only";
 }
 let list=initialRank(cand.oils,bundle);
 if(basis==="scent_only")list=list.filter(x=>x.score>0);
 const personal=list.filter(x=>!x.risk.photo).slice(0,3);
 // Pets require species-specific, individual veterinary confirmation before any household diffusion;
 // absence from the older cat-risk rule is not evidence that an oil is pet-safe.
 const space=ctx.pet?[]:list.filter(x=>!personal.some(y=>y.row.no===x.row.no)).slice(0,3);
 const other=ctx.pet?[]:list.slice(0,3);
 const chosenSpace=space.length>=2?space:other;
 const groups=[];
 if(personal.length)groups.push({id:"topical",oils:personal.map(initialPublicOil)});
 if(chosenSpace.length)groups.push({id:"diffuse",oils:chosenSpace.map(initialPublicOil)});
 const candidates=[...new Map(groups.flatMap(g=>g.oils).map(x=>[x.no,x])).values()];
 return {ok:true,screening:t,basis,context:ctx,candidates,groups};
}
