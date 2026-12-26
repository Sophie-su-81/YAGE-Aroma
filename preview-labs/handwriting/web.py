from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path as P
import json,html,shutil
out=P('public/handwriting')
fonts=['ZhiMangXing','LongCang','LiuJianMaoCao','Chen','MaShanZheng']
sample='春山有信留住一片秋天山水一程，幸而有你。此刻的香雅歌手作 '
d=[];lic=''
for i,f in enumerate(fonts):
 lic+=f+'\n'+P(f+'.txt').read_text()+'\n'
 t=TTFont(f+'.ttf')
 c=t.getBestCmap()
 print(f,[ch for ch in sample if ord(ch) not in c])
 d.append(dict(chars=''.join(map(chr,c)),src='./small%d.woff2'%i))
 shutil.copyfile(f+'.ttf.woff2',out/('ink%d.woff2'%i))
 s=subset.Subsetter();s.populate(text=sample);s.subset(t)
 for n in t['name'].names:
  if n.nameID in (1,3,4,6,16):n.string=('InkStudy'+str(i)).encode(n.getEncoding())
 t.flavor='woff2';t.save(out/('small%d.woff2'%i))
a=P('lab.html').read_text().replace('LICENSES',html.escape(lic)).replace('FONTDATA',json.dumps(d,ensure_ascii=False).replace('<','\\u003c'))
a=a.replace("data.forEach((f,i)=>{let miss","data.forEach((f,i)=>{let miss").replace("f.msg=f.error?", """let full=[...t].some(c=>!samples.join(' ').includes(c))&&!miss.length;
if(full&&!f.full&&!f.pending&&!f.failed){f.pending=true;new FontFace('full'+i,'url(./ink'+i+'.woff2)').load().then(face=>{document.fonts.add(face);f.full=true;update()}).catch(()=>{f.failed=true;update()})}
f.msg=full&&!f.full?(f.failed?'完整字库载入失败，请刷新':'正在载入完整字库…'):f.error?""").replace(":'ink'+i",":(full?'full':'ink')+i").replace("art.style.fontFamily='ink'+i","art.style.fontFamily=(data[i].full?'full':'ink')+i")
(out/'index.html').write_text(a)
