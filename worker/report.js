async function handleReport(request, env) {
  let data;
  try { data = await request.json(); } catch { return jsonReply({ok:false},env,400); }
  if(!data || typeof data !== "object" || Array.isArray(data))return jsonReply({ok:false},env,400);
  const id=data.report_id;
  if((id!=null || data.version==="2.0") && !/^[0-9a-f]{32}$/i.test(typeof id==="string"?id:""))return jsonReply({ok:false},env,400);
  if(data.version==="2.0"){
    if(data.app!=="yage-assessment")return jsonReply({ok:false},env,400);
    if(data.report_kind==="constitution_baseline"){
      if(data.assessment_questions!==36||data.baseline_revision!=="aroma-36-original"||!Array.isArray(data.baseline_answers)||data.baseline_answers.length!==36||data.baseline_answers.some(x=>!Number.isInteger(x)||x<0||x>4)||!validCatalogBundle(data))return jsonReply({ok:false},env,400);
    }else if(data.report_kind==="weekly_energy"){
      if(!journalReportValid(data))return jsonReply({ok:false},env,400);
    }else if(!Array.isArray(data.recent)||data.recent.length!==6)return jsonReply({ok:false},env,400);
  }
  const body=JSON.stringify(data);
  if(body.length>32000)return jsonReply({ok:false},env,413);
  try {
    const sql="INSERT INTO events (ts,type,customer_tag,bundle,rx,screening,status,ip_hash) SELECT ?1,'report-only',?2,?3,'',?4,'report',?5 WHERE ?6 IS NULL OR NOT EXISTS (SELECT 1 FROM events WHERE type='report-only' AND CASE WHEN json_valid(bundle) THEN json_extract(bundle,'$.report_id') END = ?6)";
    const result=await env.DB.prepare(sql).bind(new Date().toISOString(),String(data.customer_tag||""),body,String(data.scores?.primary||""),ipHash(request.headers.get("CF-Connecting-IP")||"local"),id||null).run();
    if(!result.success)throw Error();
    return jsonReply({ok:true,report_id:id||undefined},env);
  } catch {return jsonReply({ok:false},env,503);}
}

