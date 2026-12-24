# Usage: python worker/apply-v22.py previous-runtime.mjs next-runtime.mjs
from pathlib import Path
import sys
assert len(sys.argv)==3
s=Path(sys.argv[1]).read_text()
assert 'function validCatalogBundle(' in s
start=s.index('async function handleReport(request, env) {')
end=s.index('__name(handleReport',start)
old=s[start:end]
assert 'Array.isArray(data.recent)' in old and "json_extract(bundle,'$.report_id')" in old
r=(Path(__file__).parent/'report.js').read_text().rstrip()+'\n'
Path(sys.argv[2]).write_text(s[:start]+r+s[end:])
