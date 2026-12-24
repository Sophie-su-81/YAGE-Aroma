from pathlib import Path
import sys
# Usage: python worker/apply-v21.py prior-worker.mjs updated-worker.mjs
assert len(sys.argv)==3, 'input and output paths required'
s=Path(sys.argv[1]).read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
# prioritize urgent screening; do not weaken existing T1 keywords/flags
i=s.index('  if (bundle.scores && bundle.scores.tebing_flag) {',s.index('function triage'));j=s.index('  const hitT0',i)
block=s[i:j].replace('bundle.scores.tebing_flag','(bundle.scores.tebing_flag || bundle.scores.primary === "tebing")')
s=s[:i]+s[j:];at=s.index('  if (bundle.version === "2.0" && bundle.manual_review === true)',i)
s=s[:at]+block+s[at:]
helper='''// Structured Aroma catalog: canonical scent mapping, preference ranking and read-only lookup.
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
'''
# add helper before loadCandidates so both matching and AI use it
rep('async function loadCandidates(db, bundle) {',helper+'\nasync function loadCandidates(db, bundle) {')
rep("  return { keys, oils: out.slice(0, 45) };",'  const oils=bundle.version==="2.0"?rankCatalog(out,bundle).map(x=>x.row):out;\n  return { keys, oils: oils.slice(0,45) };')
# annotate matching D1 source ID and category after model validation
start=s.index('function annotateWeeklyOils(');end=s.index('// Integration:',start)
bridge='''function annotateWeeklyOils(rx,bundle,candidates){
  if(bundle.version!=="2.0")return [];
  const avoid=new Set(Array.isArray(bundle.scent_dislike)?bundle.scent_dislike:[]);
  const catalog=new Map(candidates.map(o=>[o.name,o]));
  const errors=[];
  for(const p of rx.prescriptions||[]){
    for(const o of p.oils||[]){
      const row=catalog.get(o.name),categories=row?catalogCategories(row):[];
      if(!categories.length){errors.push("候选油库香调无法确认："+String(o.name||""));continue;}
      if(categories.some(k=>avoid.has(k))){errors.push("包含用户选择避开的香调："+o.name);continue;}
      if(!row.no){errors.push("候选油库编号无法确认："+o.name);continue;}
      o.scent_categories=categories;
      o.catalog_no=String(row.no);
    }
  }
  return errors;
}
'''
s=s[:start]+bridge+s[end:]
# no formula from mismatched/empty DB catalog, safe fallback with user-visible manual review
i=s.index('  if (!cand.oils.length) {',s.index('async function handlePrescribe'));j=s.index('  let rx = null;',i)
orig=s[i:j]
s=s[:i]+'''  if (!cand.oils.length && bundle.version==="2.0") {
    return jsonReply({ok:true,screening:{triage:"T2",notes:"结构化油库暂未找到符合本期条件的香材，欢迎与芳疗师进一步交流。"},prescriptions:[],fallback:true},env);
  }
'''+orig+s[j:]
rep('    if (request.method === "POST" && path.endsWith("/api/report")) return handleReport(request, env);','    if (request.method === "POST" && path.endsWith("/api/report")) return handleReport(request, env);\n    if (request.method === "POST" && path === "/api/oil-options") return handleOilOptions(request, env);')
rep('  validateRx, annotateWeeklyOils','  validateRx, annotateWeeklyOils, loadCandidates, rankCatalog, catalogCategories, handleOilOptions, validCatalogBundle')
Path(sys.argv[2]).write_text(s)
