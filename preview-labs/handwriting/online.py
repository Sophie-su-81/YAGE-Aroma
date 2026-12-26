import requests,concurrent.futures,re
from pathlib import Path
site='https://preview.dailylight.space/handwriting/'
def test(name):
 r=requests.get(site+name,timeout=45)
 f=Path('public/handwriting')/(name+'.html' if name=='first' else name or 'index.html')
 if not name or name=='first':
  print(name or 'index',r.status_code, [re.findall(b'<'+x+b'>(.*?)</'+x+b'>',r.content,re.S)==re.findall(b'<'+x+b'>(.*?)</'+x+b'>',f.read_bytes(),re.S) for x in [b'script',b'style',b'main']],r.url,flush=True)
 else:print(name,r.status_code,r.headers.get('content-type'),r.content==f.read_bytes(),flush=True)
with concurrent.futures.ThreadPoolExecutor(8) as e:list(e.map(test,['','first']+[f'study{i}.webp' for i in range(11)]))
