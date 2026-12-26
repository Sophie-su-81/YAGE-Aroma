from PIL import Image,ImageDraw,ImageFont
from sample import samples
from pathlib import Path
import json,math
out=Path('public/handwriting')
ids=[-1,0,6,12,3,1,11,13,14,9,17]
chars=''.join(dict.fromkeys(''.join(samples).replace('\n','')))
widths=[]
for n,i in enumerate(ids):
 f=ImageFont.truetype('LongCang.ttf' if i==-1 else f'z/{i}.ttf',96)
 widths.append([round(f.getlength(c)/96,3) for c in chars])
 im=Image.new('L',(144*16,144*math.ceil(len(chars)/16)),0)
 d=ImageDraw.Draw(im)
 box=f.getbbox('神爱世人春山',anchor='ls')
 baseline=round(72-(box[1]+box[3])/2)
 for j,c in enumerate(chars):
  x,y=j%16*144,j//16*144
  d.text((x+72,y+baseline),c,font=f,fill=255,anchor='ms')
  if not im.crop((x,y,x+144,y+144)).getbbox(): print(n,c,'blank')
 canvas=Image.new('RGBA',im.size,(0,0,0,0));canvas.putalpha(im)
 canvas.save(out/f'study{n}.webp',lossless=True)
Path('study.json').write_text(json.dumps([samples,chars,widths],ensure_ascii=False))
