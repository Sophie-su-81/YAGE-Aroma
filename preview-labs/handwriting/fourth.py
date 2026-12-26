from pathlib import Path as P
import json
out=P('public/handwriting')
s=(out/'third.html').read_text().split('<script>')[0].replace('第三回　两款入选与十款新字','第四回　她屿山海与十款新字').replace('第三回 · 手书体与她屿山海为上轮入选','第四回 · 她屿山海为上轮入选').replace('第二回</a>','第二回</a>　<a href="./third">第三回</a>').replace('自由试写</label>','输入文字，即时对照</label>').replace('id="phrases"></nav>','id="phrases"></nav>').replace('</style>','''#custom{border:1px solid #925436;padding:5px 11px;border-radius:2px;color:#854731}#custom[aria-pressed=true]{background:#88472f;color:#fff}#phrases{gap:8px 13px}#words{cursor:text}#hint{overflow-wrap:anywhere}figure.short #art .pair{display:block}#art small{overflow-wrap:anywhere}.ink small{overflow-wrap:anywhere}
@media(max-width:500px){#phrases{font-size:14px;gap:6px 12px}.controls{gap:8px}#words{font-size:16px}#custom{padding:5px 9px}}
</style>''')
js=P('r3.js').read_text().replace('r3-','r4-').replace('ink3','ink4')
js=js[:js.index('notes=[')]+"""notes=['上轮入选','轻快连笔','紧凑灵动','松弛日常','侧锋浓墨','开阔舒展','清楚匀净','圆润自然','起伏随性','软笔浓淡','饱满圆笔'],"""+js[js.index('tags=['):]
js=js.replace('function update(){','let draft="",custom=false;function update(){').replace("i===m));adjust()","(i===6?custom:!custom&&i===m)));adjust()").replace('function choose(i){','function choose(i){custom=false;clearTimeout(timer);').replace("if(e.isComposing)return;","if(e.isComposing)return;custom=true;draft=$('words').value;").replace("let timer,prev=0;", """let timer,prev=0;
let btn=document.createElement('button');btn.id='custom';btn.textContent='自定义输入';$('phrases').append(btn);
btn.onclick=()=>{clearTimeout(timer);custom=true;$('words').value=draft;prev=draft.length<=6?0:draft.length<55?1:2;preset(draft);update();$('words').focus();$('words').select()};""").replace("$('clear').onclick=()=>{","$('clear').onclick=()=>{custom=true;draft='';clearTimeout(timer);").replace("$('reset').onclick=()=>choose(mode)","$('reset').onclick=()=>{if(custom){preset(text());adjust()}else choose(mode)}")
js=js.replace("let timer,prev=0;","let timer,prev=0;").replace("'雅歌手作 · '","'雅歌手作 · 第四回 · '")
P('r4.js').write_text(js)
(out/'index.html').write_text(s+'<script>const [names,samples,data]='+P('tiles4.json').read_text()+';\n'+js+'</script></html>')
