from pathlib import Path
import requests,concurrent.futures
def check(f):
 url='https://preview.dailylight.space/'+(str(f.relative_to('public')).replace('index.html','') if f else '')
 r=requests.get(url,timeout=45)
 print(url,r.status_code,len(r.content),r.content==f.read_bytes() if f else '身心周刊'.encode() in r.content[:800],flush=True)
with concurrent.futures.ThreadPoolExecutor(6) as p:list(p.map(check,[None,*Path('public/handwriting').glob('*')]))
