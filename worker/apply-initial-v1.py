# Integrate into the prior production runtime with the original triage and weekly APIs intact.
from pathlib import Path
import sys
p=Path(__file__).parent
s=Path(sys.argv[1]).read_text()
a='async function handleOilOptions(request,env){'
assert s.count(a)==1
s=s.replace(a,(p/'initial-catalog.js').read_text().rstrip()+'\n'+a)
a='  const t=triage(bundle);\n  if(t.triage!=="T2")return jsonReply({ok:true,screening:t,candidates:[]},env);'
assert s.count(a)==1
s=s.replace(a,'  if(bundle.report_kind==="constitution_baseline"&&bundle.preferences_collected===true)return jsonReply(await initialOilOptions(bundle,env),env);\n'+a)
# Original AI endpoint remains available. Apply stricter initial context to its actual candidate pool
# and refuse automatic home diffusion concepts when pets are present (the UI uses the read-only path).
a='  const t = triage(bundle);\n  const ts ='
assert s.count(a)==1
s=s.replace(a,'  const t = bundle.report_kind==="constitution_baseline"&&bundle.preferences_collected===true?initialTriage(bundle):triage(bundle);\n  const ts =')
a='  const cand = await loadCandidates(env.DB, bundle);\n  if (!cand.oils.length && bundle.version==="2.0")'
assert s.count(a)==1
s=s.replace(a,'  const cand = await loadCandidates(env.DB, bundle);\n  if(bundle.report_kind==="constitution_baseline"&&bundle.preferences_collected===true){\n    if(initialContext(bundle).pet)return jsonReply({ok:true,screening:{triage:"T2",notes:"家中有宠物，空间香气留给专业人员进一步确认。"},prescriptions:[],fallback:true},env);\n    cand.oils=initialRank(cand.oils,bundle).filter(x=>!x.risk.photo).map(x=>x.row);\n  }\n  if (!cand.oils.length && bundle.version==="2.0")')
Path(sys.argv[2]).write_text(s)
