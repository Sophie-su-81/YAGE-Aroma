from pathlib import Path
import requests,json
Path('z').mkdir(exist_ok=True)
for key,path in json.loads(Path('round3-files.json').read_text()).items():
 r=requests.get('https://raw.githubusercontent.com/jaywcjlove/free-font/master/'+path,timeout=90)
 r.raise_for_status()
 Path('z/'+key+'.ttf').write_bytes(r.content)
