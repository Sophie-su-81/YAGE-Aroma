# Reproducibly integrate the weekly energy v1 handlers and report-kind validation into the prior runtime.
# Usage: python worker/apply-energy-v1.py prior.mjs next.mjs
from pathlib import Path
import sys
assert len(sys.argv)==3
p=Path(__file__).parent
s=Path(sys.argv[1]).read_text()
marker='async function handleReport(request, env) {'
assert s.count(marker)==1 and 'async function handleOilOptions(' in s and 'function validCatalogBundle(' in s
s=s.replace(marker,(p/'journal-energy.js').read_text().rstrip()+'\n'+marker)
old='    }else if(!Array.isArray(data.recent)||data.recent.length!==6)return jsonReply({ok:false},env,400);'
assert s.count(old)==1
s=s.replace(old,'    }else if(data.report_kind==="weekly_energy"){\n      if(!journalReportValid(data))return jsonReply({ok:false},env,400);\n'+old)
route='    if (request.method === "POST" && path === "/api/oil-options") return handleOilOptions(request, env);'
assert s.count(route)==1
s=s.replace(route,route+'\n    if (request.method === "POST" && path === "/api/journal-reply") return handleJournalReply(request, env);\n    if (request.method === "POST" && path === "/api/journal-summary") return handleJournalSummary(request, env);')
end='  validateRx, annotateWeeklyOils, loadCandidates, rankCatalog, catalogCategories, handleOilOptions, validCatalogBundle'
assert s.count(end)==1;s=s.replace(end,end+', journalAxes, journalReportValid, handleJournalReply, handleJournalSummary')
Path(sys.argv[2]).write_text(s)
