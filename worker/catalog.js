// Structured Aroma catalog: canonical scent mapping, preference ranking and read-only lookup.
const CATALOG_ALIAS={citrus:"citrus",floral:"floral",herbal:"herbal",green:"herbal",minty:"herbal",camphor:"herbal",woody:"woody",spicy:"spicy",resin:"resin",earthy:"resin"};
const CATALOG_FIELDS="no, name, chapter, scents, xingwei, guijing, tizhi, zhuzhi, gongxiao, zhuyi";
function catalogCategories(row){
  let scents;
  try { scents=JSON.parse(row.scents); } catch {}
  if(!Array.isArray(scents)||!scents.length||scents.some(x=>!Object.hasOwn(CATALOG_ALIAS,x)))return [];
  return [...new Set(scents.map(x=>CATALOG_ALIAS[x]))];
}
function rankCatalog(rows,bundle){
  const avoid=new Set(Array.isArray(bundle.scent_dislike)?bundle.scent_dislike:[]);
  const like=new Set(Array.isArray(bundle.scent_pref)?bundle.scent_pref:[]);
  return rows.map((row,index)=>({row,index,cats:catalogCategories(row)}))
    .filter(x=>x.cats.length&&x.cats.every(k=>!avoid.has(k)))
    .map(x=>({...x,score:x.cats.filter(k=>like.has(k)).length}))
    .sort((a,b)=>b.score-a.score||a.index-b.index);
}
function validCatalogBundle(bundle){
  const score=bundle?.scores,keys=Object.keys(CONSTITUTION_NAME),cats=[...new Set(Object.values(CATALOG_ALIAS))];
  if(bundle?.version!=="2.0"||typeof bundle.manual_review!=="boolean"||!score||!keys.includes(score.primary)||typeof score.tebing_flag!=="boolean")return false;
  if(score.secondary&&!keys.includes(score.secondary))return false;
  if(!score.bars||typeof score.bars!=="object"||Array.isArray(score.bars)||Object.entries(score.bars).some(([k,v])=>!keys.includes(k)||!Number.isFinite(v)||v<0||v>100))return false;
  if(typeof bundle.note!=="string"||bundle.note.length>1200)return false;
  return [bundle.scent_pref,bundle.scent_dislike].every(v=>Array.isArray(v)&&v.length<=cats.length&&v.every(k=>cats.includes(k)));
}
async function handleOilOptions(request,env){
  const ip=request.headers.get("CF-Connecting-IP")||"local";
  if(!rateLimit("catalog:"+ip,12,6e4))return jsonReply({ok:false,error:"请稍后再试。"},env,429);
  let bundle;try{bundle=await request.json()}catch{return jsonReply({ok:false,error:"请求格式无效。"},env,400)}
  if(!validCatalogBundle(bundle))return jsonReply({ok:false,error:"请重新完成本期记录。"},env,400);
  const t=triage(bundle);
  if(t.triage!=="T2")return jsonReply({ok:true,screening:t,candidates:[]},env);
  let cand=await loadCandidates(env.DB,bundle),basis="constitution";
  let ranked=rankCatalog(cand.oils,bundle);
  // Uniform/平和 and no positive constitution dimensions: label a strictly scent-only lookup.
  // Never present this fallback as a constitution match or automatic prescription.
  if(!cand.keys.length&&bundle.scores.primary==="pinghe"&&bundle.scent_pref.length){
    const rows=await env.DB.prepare("SELECT "+CATALOG_FIELDS+" FROM oils ORDER BY no LIMIT 150").all();
    ranked=rankCatalog(rows.results||[],bundle).filter(x=>x.score>0);basis="scent_only";
  }
  const candidates=ranked.slice(0,6).map(x=>({no:String(x.row.no),name:x.row.name,chapter:x.row.chapter||"",categories:x.cats}));
  // No event writes or LLM calls here. No dosage, efficacy claims, medical instructions or formula.
  return jsonReply({ok:true,screening:t,basis,candidates},env);
}
