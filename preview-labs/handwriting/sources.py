from pathlib import Path
from urllib.request import urlretrieve
from fontTools.ttLib import TTFont
for name in ['ZhiMangXing','LongCang','LiuJianMaoCao','MaShanZheng','Chen']:
 base='https://raw.githubusercontent.com/google/fonts/main/ofl/'+name.lower()+'/'
 font,lic=name+'-Regular.ttf','OFL.txt'
 if name=='Chen':
  base='https://raw.githubusercontent.com/Chenyu-otf/chenyuluoyan_thin/main/'
  font,lic='ChenYuluoyan-2.0-Thin.ttf','license.txt'
 urlretrieve(base+font,name+'.ttf')
 urlretrieve(base+lic,name+'.txt')
 t=TTFont(name+'.ttf');t.flavor='woff2';t.save(name+'.ttf.woff2')
Path('public/handwriting').mkdir(parents=True,exist_ok=True)
