from pathlib import Path as P
import json
s=P('lab.html').read_text()
s=s[:s.index('<script>')].replace('第一回　行书与行草','第二回　龙藏体与十种笔迹').replace('手作笺　','试读笺　').replace('>雅歌手作</div></figure>','>约翰福音 3:16</div></figure>').replace('maxlength="60"','maxlength="500"').replace('>春山有信</textarea>','></textarea>').replace('min="22" max="88" value="52"','min="16" max="58" value="29"').replace('<button id="reset">','<label>行距 <input id="leading" type="range" min="130" max="245" value="175" step="5"><output id="lv"></output></label><button id="reset">').replace('<div id="list">','<div id="hint" role="status"></div><div id="list">').replace('修改上方文字即可试写。','<a href="./first">返回第一回 · 自由试字</a>　').replace('LICENSES','第二回采用高清排印字样。可重新排列样文中已有的字，完整字库试写请返回第一回使用龙藏体。\n《约翰福音》3 章 16–21 节 · 和合本，略去夹注，按阅读需要分段。散文为试排习作。\n本页为视觉选样，正式印刷与嵌入前请核对具体授权。\n龙藏体 · Google Fonts\n'+'\n'.join(json.loads(P('choices.json').read_text())[i].split('/')[-1] for i in [0,6,12,3,1,11,13,14,9,17])+'\n<a href="https://github.com/jaywcjlove/free-font">字体来源目录</a>')
s=s.replace('</style>',P('second.css').read_text()+'</style>')
s+='<script>const [samples,chars,widths]='+P('study.json').read_text()+';\n'+P('second.js').read_text()+'</script></html>'
P('public/handwriting/index.html').write_text(s)
