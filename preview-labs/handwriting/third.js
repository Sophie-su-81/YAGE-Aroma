const $=id=>document.getElementById(id),notes=['日常笔迹 · 上轮入选','舒展修长 · 上轮入选','细笔快写','松散小字','笔锋轻巧','硬笔清秀','侧锋连写','横势舒展','轻盈行笔','日常随笔','细线疏朗','清淡直笔'],tags=['春山有信','神爱世人','手作落款','单节经文','经文长读','手作散文'],refs=['雅歌手作','约翰福音 3:16','手作印记','约翰福音 3:16','约翰福音 3:16–21','手作随笔 · 夹花'];
let selected=0,blind=false,filter=false,saved=[],order=names.map((_,i)=>i),mode=0;
try{saved=JSON.parse(localStorage.getItem('ink3')||'[]').filter(i=>order.includes(i))}catch{}
const num=i=>String(order.indexOf(i)+1).padStart(2,'0'),title=i=>blind?'字样 '+num(i):names[i],visible=()=>order.filter(i=>!filter||saved.includes(i));
function text(){return $('words').value.trim()}
let cache=new Map(),pending=new Map(),queue=[],running=0;
function pump(){while(running<4&&queue.length){running++;queue.shift()().finally(()=>{running--;pump()})}}
function tile(i,page,positions){
 const key=i+'-'+page;
 if(!pending.has(key)){
 let request={positions:new Set()};
 request.promise=new Promise((resolve,reject)=>queue.push(async()=>{
 try{
 let image=new Image();image.src='./r3-'+key+'.webp';await image.decode();
 let canvas=document.createElement('canvas'),sz=image.naturalWidth/16;canvas.width=canvas.height=sz;let ctx=canvas.getContext('2d');
 for(let pos of request.positions){
 ctx.clearRect(0,0,sz,sz);ctx.drawImage(image,(pos%16)*sz,Math.floor(pos/16)*sz,sz,sz,0,0,sz,sz);
 if(cache.size>4800)cache.delete(cache.keys().next().value);
 cache.set(key+'-'+pos,'url('+canvas.toDataURL()+')')
 }
 image.removeAttribute('src');resolve()
 }catch(e){reject(e)}finally{pending.delete(key)}
 }));pending.set(key,request)
 }
 let request=pending.get(key);for(let pos of positions)request.positions.add(pos);
 pump();return request.promise
}
async function write(el,i){
 if(!el)return;
 let t=text(),id=Symbol();el.task=id;
 let [chars,cut,widths]=data[i],list=new Map(),pages=new Map(),miss=new Set();
 for(let c of new Set(t)){
 if(!c.trim())continue;
 let j=chars.indexOf(c);if(j<0){miss.add(c);continue}
 let page=j<cut?0:1+Math.floor((j-cut)/512),pos=page?(j-cut)%512:j,key=i+'-'+page+'-'+pos;
 list.set(c,{w:widths[j]/100,key,src:cache.get(key)});
 if(!cache.has(key)){if(!pages.has(page))pages.set(page,[]);pages.get(page).push(pos)}
 }
 el.replaceChildren();if(!t)return;
 if(pages.size){let msg=document.createElement('small');msg.textContent='正在排字…';el.append(msg);
 try{await Promise.all([...pages].map(([page,positions])=>tile(i,page,positions)))}catch{if(el.task===id){msg.textContent='字样加载失败，点此重试';msg.onclick=e=>{e.stopPropagation();write(el,i)}}return}
 if(el.task!==id)return;el.replaceChildren()
 }
 if(miss.size){let n=document.createElement('small');n.textContent='缺字　'+[...miss].join(' ');el.append(n)}
 for(const line of t.split('\n')){
 let p=document.createElement('p');el.append(p);if(!line)p.append(document.createElement('br'))
 for(const c of line){
 if(!c.trim()){p.append(document.createTextNode('　'));continue}
 let g=document.createElement('span'),entry=list.get(c);
 if(!entry){g.textContent='□';g.title=c;p.append(g);continue}
 g.className='g';g.textContent=c;g.style.setProperty('--img',entry.src||cache.get(entry.key));g.style.setProperty('--w',entry.w);
 if('，。；、！？：）”」》'.includes(c)&&p.lastElementChild){let b=document.createElement('span');b.className='pair';b.append(p.lastElementChild,g);p.append(b)}else p.append(g)
 }}
}
let observed=new Set(),observer=window.IntersectionObserver?new IntersectionObserver(entries=>{for(let e of entries){let i=+e.target.dataset.id;if(e.isIntersecting){observed.add(i);write($('s'+i),i)}else observed.delete(i)}},{rootMargin:'600px'}):null;
function paint(i){if(!observer||observed.has(i))write($('s'+i),i)}
