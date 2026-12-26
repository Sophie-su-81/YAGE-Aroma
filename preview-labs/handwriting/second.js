const $=id=>document.getElementById(id),names=['龙藏体','云峰寒蝉体','手书体','荷塘月色手写体','她屿山海','云峰静龙行书','白路彤彤手写体','鸿雷行书简体','黄凯桦律师手写体','演示夏行楷','苏轼行书 Text'],notes=['上轮入选','轻重起伏','日常笔迹','细笔牵丝','舒展修长','笔锋劲健','快写连笔','横势开张','落笔果断','行楷留白','行书正文'],tags=['经文','经文长读','手作散文','题签','短句','落款'],refs=['约翰福音 3:16','约翰福音 3:16–21','手作随笔 · 夹花','约翰福音 3:16','春山','手作印记'];
let selected=0,blind=false,filter=false,saved=[],order=names.map((_,i)=>i),mode=0;
try{saved=JSON.parse(localStorage.getItem('ink2')||'[]').filter(i=>order.includes(i))}catch{}
const num=i=>String(order.indexOf(i)+1).padStart(2,'0'),title=i=>blind?'字样 '+num(i):names[i],visible=()=>order.filter(i=>!filter||saved.includes(i));
const imgs=names.map((_,i)=>{const im=new Image();im.onload=()=>{im.ok=true;paint(i)};im.onerror=()=>{im.fail=true;paint(i)};im.src='./study'+i+'.webp';return im});
function text(){return $('words').value.trim()||samples[mode]}
function write(el,i){
 if(!el)return;
 let t=text(),missing=[...new Set([...t].filter(c=>c.trim()&&!chars.includes(c)))];
 el.replaceChildren();el.style.setProperty('--img','url("./study'+i+'.webp")');
 if(missing.length||!imgs[i].ok){let msg=document.createElement('small');msg.textContent=missing.length?'请换用预设文字':imgs[i].fail?'字样加载失败，请刷新':'载入字样…';el.append(msg);return}
 for(const line of t.split('\n')){
 let p=document.createElement('p');el.append(p);
 for(const c of line){
 if(c===' '){p.append(document.createTextNode('　'));continue}
 let j=chars.indexOf(c),g=document.createElement('span');g.className='g';g.textContent=c;
 g.style.setProperty('--xy',(-j%16*1.5)+'em '+(-Math.floor(j/16)*1.5)+'em');g.style.setProperty('--w',widths[i][j]);
 if('，。；、！？'.includes(c)&&p.lastElementChild){let b=document.createElement('span');b.className='pair';b.append(p.lastElementChild,g);p.append(b)}else p.append(g)
 }}}
function paint(i){write($('s'+i),i);if(i===selected)write($('art'),i)}
function show(i){selected=i;$('num').textContent=num(i);$('current').textContent=title(i);write($('art'),i);document.querySelectorAll('article').forEach(x=>x.classList.toggle('active',+x.dataset.id===i))}
function adjust(){let root=document.documentElement.style;root.setProperty('--size',$('size').value+'px');root.setProperty('--gap',$('gap').value/100+'em');root.setProperty('--lead',$('leading').value/100);$('val').textContent=$('size').value;$('lv').textContent=($('leading').value/100).toFixed(2);$('art').style.lineHeight=$('leading').value/100;$('art').style.fontSize=(text().length<=6?'':Math.min(42,+$('size').value)+'px')}
function update(){
 let t=text(),m=samples.indexOf(t),miss=[...new Set([...t].filter(c=>c.trim()&&!chars.includes(c)))];
 $('hint').textContent=miss.length?'本轮字样未收录「'+miss.join('')+'」，可切换预设或返回第一回自由试写。':'';
 $('stamp').textContent=refs[m]||'手作试写';let fig=document.querySelector('figure');fig.classList.toggle('short',t.length<=6);fig.classList.toggle('reading',t.length>60);
 [...$('phrases').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===m));adjust();visible().forEach(paint);show(selected)
}
function choose(i){mode=i;$('words').value=samples[i];$('size').value=(innerWidth<=840?[24,21,21,38,38,38]:[29,24,24,49,49,49])[i];$('leading').value=i>=3?135:175;$('gap').value=0;update()}
function render(){if(!saved.length)filter=false;$('filter').textContent=filter?'查看全部':'入选 · '+saved.length;$('filter').disabled=!saved.length;$('blind').textContent=blind?'揭晓字体':'盲选';$('list').replaceChildren();if(!visible().includes(selected))selected=visible()[0];visible().forEach(i=>{let a=document.createElement('article');a.dataset.id=i;a.innerHTML='<div class="row"><button class="name">'+num(i)+'　'+(blind?'试笺':names[i])+'</button><span>'+(blind?'':notes[i])+'</span><button aria-pressed="'+saved.includes(i)+'">'+(saved.includes(i)?'✓ 已选':'＋ 留选')+'</button></div><div class="ink" id="s'+i+'"></div>';$('list').append(a);a.lastChild.onclick=a.querySelector('button').onclick=()=>{show(i);if(innerWidth<=840)document.querySelector('aside').scrollIntoView({behavior:'smooth'})};a.querySelector('.row').lastChild.onclick=()=>{saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];try{localStorage.setItem('ink2',JSON.stringify(saved))}catch{}render()}});update()}
tags.forEach((tag,i)=>{let b=document.createElement('button');b.textContent=tag;b.onclick=()=>choose(i);$('phrases').append(b)});
$('blind').onclick=()=>{blind=!blind;if(blind){for(let j=order.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[order[j],order[k]]=[order[k],order[j]]}selected=visible()[0]}render()};
$('filter').onclick=()=>{filter=!filter;render()};['size','gap','leading'].forEach(x=>$(x).oninput=adjust);$('words').oninput=update;
$('reset').onclick=()=>choose(mode);
['prev','next'].forEach((x,j)=>$(x).onclick=()=>{let a=visible();show(a[(a.indexOf(selected)+a.length+(j?1:-1))%a.length])});
[...$('colors').children].forEach((b,i)=>b.onclick=()=>{let fig=document.querySelector('figure');fig.classList.toggle('light',i===1);fig.classList.toggle('dark',i===2);[...$('colors').children].forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('copy').onclick=async()=>{let t='雅歌手作 · '+(saved.length?'入选':'当前')+' '+(saved.length?saved:[selected]).map(i=>num(i)+' '+names[i]).join('、')+' ｜ '+$('words').value+' ｜ '+$('size').value+'px 字距 '+$('gap').value/100+'em 行距 '+$('lv').textContent;try{await navigator.clipboard.writeText(t);$('copy').textContent='已复制';setTimeout(()=>$('copy').textContent='复制选字记录 ↗',1800)}catch{prompt('复制选字记录',t)}};
$('words').value=samples[0];render();choose(0);