from pathlib import Path
import requests,json
from fontTools import subset
from fontTools.ttLib import TTFont
Path('z').mkdir(exist_ok=True)
for key,url in json.loads(Path('round4-files.json').read_text()).items():
 r=requests.get(url,timeout=90)
 r.raise_for_status()
 p=Path('z/'+key+'.ttf')
 p.write_bytes(r.content)
 if key=='s4':
  t=TTFont(p)
  s=subset.Subsetter(options=subset.Options(hinting=False))
  s.populate(unicodes=list(t.getBestCmap()))
  s.subset(t);t.save(p)
