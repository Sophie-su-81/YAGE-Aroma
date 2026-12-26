from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
from sample import *
from pathlib import Path as P
from multiprocessing import Pool
import math,json
out=P('public/handwriting')
ids=['6','3','m8','m7','m13','m14','m15','m20','e10','e11','e5','e4']
names=['手书体','她屿山海','新叶念体','寒蝉手拙体','王强书法体','瑞美加张清平硬笔楷书','白路俏丽手写体','鸿雷板书简体','清松手写体 7 · 飘逸','清松手写体 8 · 随性','悠哉字体 Light','快去写作业 CJK']
samples=['春山有信','神爱世人','雅歌手作',verse,long,prose]
seed=''.join(samples)+'神是爱我们彼此需要风吹过花开的地方自然与艺术日光落在你手心一起留一点时间把今天的风送给你平安喜乐恩典够用我爱你愿你每天都有光在你的生命里香气音乐记忆相遇温柔盼望热爱自由山海一切美好如约而至耶稣基督福音上帝圣经约翰诗篇信望爱上海世界晚安晨曦你好愿阳光洒满窗台慢慢听见春天拥抱安静灵魂诗意远方你好吗？！，。：、；“”《》……（）—·「」'+''.join(chr(x) for x in range(33,127))
seed=''.join(dict.fromkeys(seed.replace('\n','').replace(' ','')))
gb=bytes([0]).decode()
gb=''.join(bytes([a,b]).decode('gb2312','ignore') for a in range(176,248) for b in range(161,255))
def draw(i):
 path='z/'+ids[i]+'.ttf'
 t=TTFont(path); cmap=t.getBestCmap()
 alphabet=''.join(dict.fromkeys(seed+gb+''.join(chr(k) for k in sorted(cmap) if 0x3000<k<0xa000 or 0xff00<=k<0xffef)))
 alphabet=''.join(c for c in alphabet if ord(c) in cmap)
 # 512 glyphs per additional sheet
 cuts=[0,len([c for c in seed if ord(c) in cmap])]
 cuts+=list(range(cuts[-1]+512,len(alphabet),512))+[len(alphabet)]
 widths=[];empty=[]
 for page,(a,b) in enumerate(zip(cuts,cuts[1:])):
  fs=96 if page==0 else 56
  f=ImageFont.truetype(path,fs,layout_engine=ImageFont.Layout.BASIC)
  sz=fs*3//2
  im=Image.new('L',(sz*16,sz*math.ceil((b-a)/16)),0);d=ImageDraw.Draw(im)
  box=f.getbbox('神爱世人春山',anchor='ls')
  base=round(sz/2-(box[1]+box[3])/2)
  for j,c in enumerate(alphabet[a:b]):
   x,y=j%16*sz,j//16*sz
   w=t['hmtx'][cmap[ord(c)]][0]/t['head'].unitsPerEm
   widths.append(round(100*w))
   d.text((x+sz//2,y+base),c,font=f,fill=255,anchor='ms')
   if not im.crop((x,y,x+sz,y+sz)).getbbox():empty.append(a+j)
  canvas=Image.new('RGBA',im.size,(0,0,0,0));canvas.putalpha(im)
  canvas.save(out/f'r3-{i}-{page}.webp',lossless=True,method=1)
 for j in empty: alphabet=alphabet[:j]+'\0'+alphabet[j+1:]
 print(i,len(alphabet),cuts[1],len(empty),set(''.join(samples))-set(alphabet),flush=True)
 return [alphabet,cuts[1],widths]
if __name__=='__main__':
 with Pool(6) as pool: data=pool.map(draw,range(12))
 P('tiles.json').write_text(json.dumps([names,samples,data],ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
