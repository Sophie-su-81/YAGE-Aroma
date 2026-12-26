from pathlib import Path
import requests,json
Path('z').mkdir(exist_ok=True)
files=json.loads(Path('choices.json').read_text())
for i in [0,6,12,3,1,11,13,14,9,17]:
 r=requests.get('https://raw.githubusercontent.com/jaywcjlove/free-font/master/'+files[i],timeout=90)
 r.raise_for_status()
 Path('z/%d.ttf'%i).write_bytes(r.content)
