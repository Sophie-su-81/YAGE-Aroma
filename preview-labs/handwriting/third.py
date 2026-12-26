from pathlib import Path as P
s=P('public/handwriting/second.html').read_text().split('<script>')[0]
s=s.replace('第二回　龙藏体与十种笔迹','第三回　两款入选与十款新字').replace('返回第一回 · 自由试字</a>','第一回</a>　<a href="./second">第二回</a>').replace('<textarea','<div class="bar"><label for="words">自由试写</label><span><small id="count"></small>　<button id="clear">清空</button></span></div><textarea placeholder="写一句话，或粘贴一段你喜欢的文字…"').replace('>约翰福音 3:16</div></figure>','>雅歌手作</div></figure>')
s=s[:s.index('<pre>')]+'''<pre>第三回 · 手书体与她屿山海为上轮入选，其他十款为新候选。各款试字采用原字体排印的字样，按需加载。输入文字仅在本页排版，不上传原文；缺字用方框标出。选字记录仅存本机。
《约翰福音》3 章 16–21 节 · 和合本，略去夹注，按阅读需要分段。手作散文为试排习作。
<a href="https://github.com/jaywcjlove/free-font">字样来源目录</a> · 本页用于选字，正式制品请按所选字体核对具体授权。</pre></details></footer>'''
s=s.replace('</style>',''' .g::before{mask:var(--img) center/contain no-repeat;-webkit-mask:var(--img) center/contain no-repeat}
.ink small,#art small{font-size:14px;display:block}#art p,.ink p{overflow-wrap:anywhere;white-space:normal}
figure.short #art{width:1.45em;margin:16px 3% 16px auto}figure.short #art .g{display:block;width:100%;height:1.22em}
#words{height:86px;border:1px solid #c7c2b9;cursor:text}#words:focus{outline:1px solid #97563b}
#phrases{gap:8px 16px}#phrases button[aria-pressed=true]{box-shadow:inset 0 -1px currentColor}
#clear,#count{font-size:13px;color:#775239}#list{overflow:visible}.controls{margin:12px 0}
@media(max-width:840px){figure.short{min-height:280px}#art{margin:20px 0}#phrases{gap:6px 14px}#words{height:68px}.row .name{font-size:14px}figure.short #art{font-size:36px}}
</style>''')
js=P('third.js').read_text()+P('second.js').read_text().split('function show(i)')[1].join(['function show(i)',''])
js=js[:js.index('function update()')]+"""
function update(){
 let t=text(),m=samples.indexOf(t);
 $('hint').textContent=t?'':'输入你想试写的文字，或选择上面的示例。';
 $('count').textContent=$('words').value.length+' / 500';
 $('stamp').textContent=refs[m]||'雅歌手作';let fig=document.querySelector('figure');fig.classList.toggle('short',t.length<=6&&!t.includes('\\n'));fig.classList.toggle('reading',t.length>60);
 [...$('phrases').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===m));adjust();visible().forEach(paint);show(selected)
}
function choose(i){mode=i;$('words').value=samples[i];preset(samples[i]);update()}
function preset(t){$('size').value=t.length<=6?(innerWidth<=840?36:46):t.length<55?(innerWidth<=840?24:29):(innerWidth<=840?21:24);$('leading').value=t.length<=6?135:175;$('gap').value=0}
"""+js[js.index('function render()'):]
js=js.replace('ink2','ink3').replace("function render(){","function render(){observer?.disconnect();observed.clear();").replace("$('list').append(a);","$('list').append(a);observer?.observe(a);").replace("$('words').oninput=update;","""let timer,prev=0;
$('words').oninput=e=>{if(e.isComposing)return;clearTimeout(timer);let t=text(),next=t.length<=6?0:t.length<55?1:2;if(next!==prev)preset(t);prev=next;timer=setTimeout(update,140)};
$('words').oncompositionend=()=>$('words').oninput({});
$('clear').onclick=()=>{$('words').value='';prev=0;update();$('words').focus()};
""").replace("mode=i;$('words')","mode=i;prev=i<3?0:i===3?1:2;$('words')").replace("render();choose(0);","choose(0);render();")
P('r3.js').write_text(js)
P('public/handwriting/index.html').write_text(s+'<script>const [names,samples,data]='+P('tiles.json').read_text()+';\n'+js+'</script></html>')
