// node v2/test.mjs — isolated flow tests, no user data
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){}}
const localStorage={getItem(){return this.data},setItem(_,v){this.data=v},removeItem(){delete this.data}}
function boot(){
 const ctx={document:{querySelector:()=>node},window:{scrollTo(){}},localStorage,assert,node}
 runInNewContext(js,ctx)
 return src=>runInNewContext(src,ctx)
}
const run=boot()
run(`
for (let quick of [false,true]) for(let focus=0;focus<6;focus++) for(let safe=0;safe<3;safe++) for(let mood=0;mood<4;mood++){
 home();start(quick)
 next();assert.equal(step,quick?6:0)
 while(step<12){pick(mood);next()}
 pick(focus);next();pick(safe);next()
 if(!safe){pick(2);next();assert.equal(a[14],2)}
 assert.equal(step,15);pick(1);next()
 assert.equal(record.scent,safe?4:2)
 assert.equal(record.answers[0],quick?null:mood)
 assert.equal(node.innerHTML.includes('过去一年'),!quick)
 assert(!node.innerHTML.includes('undefined'))
 assert(node.innerHTML.includes(fields[focus][8]))
}
home();start(false)
while(step<15){pick(0);next()}
back();back();pick(1);next();assert.equal(step,15);assert.equal(a[14],undefined)
back();back();pick(3);next();pick(2);next();assert.equal(a[15],undefined)
pick(1);next();save();node.onclick();assert(saved===record)
`)
boot()('assert.equal(saved.focus,3);record=saved;erase();node.onclick();assert(!saved)')
localStorage.data='invalid'
boot()('assert.equal(saved,null)')
localStorage.setItem=()=>{throw Error('denied')}
run("save();node.onclick();assert(node.innerHTML.includes('未能保存'))")
console.log('144 routes + correction, storage and recovery checks passed')
if(js.includes('function begin(mode)')){
 const data=new Map()
 const ctx={document:{querySelector:()=>node},window:{scrollTo(){},matchMedia:()=>({matches:true})},localStorage:{setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k),removeItem:k=>data.delete(k)},assert,node}
 runInNewContext(js,ctx)
 runInNewContext(`
 function check(){
  assert(!/undefined|NaN/.test(node.innerHTML))
  for(const hit of node.innerHTML.matchAll(/(?:onclick|oninput)="([^"]+)"/g))new Function(hit[1])
 }
 assert.equal(QUESTIONS.length,36)
 assert.equal(Object.keys(PROFESSIONAL).length,10);for(const k of Object.keys(names))assert(profileCopy(k).includes(PROFESSIONAL[k].poem))
 for(let safe=0;safe<3;safe++){
  home();begin(0);for(let i=0;i<4;i++){intro(i);check()}
  chapter(0);quiz(0)
  for(let i=0;i<36;i++){
   if(where==='chapter')quiz(i)
   assert.equal(pos,i);check()
   answer([13,20].includes(i)?2:0)
   if(i===18){pause();node.onclick();resume();assert.equal(pos,i)}
   advance()
  }
  assert.equal(where,'initialPref');check();initialNote();check();finishInitial();
  assert(validInitial(initialRecord));assert.equal(initialRecord.q.length,36);assert.equal(record,null);assert(node.innerHTML.includes('你的体质测评报告'));assert(!node.innerHTML.includes('生成本期周刊'))
  saveInitial();node.onclick();home();begin(2);assert(validQ(journal.q));assert(!sensitive(journal))
  for(let i=6;i<14;i++){assert.equal(step,i);pick(i===13?safe:0);next();check()}
  assert.equal(where,safe===2?'note':'pref')
  if(safe!==2){journal.avoid=['citrus'];note()}
  check();step=15;question();back();assert.equal(where,'note')
  step=15;question();pick(1);journal.letter='<img src=x>';next();check()
  assert(!node.innerHTML.includes('<img src=x>'));assert(!JSON.stringify(bundle()).includes('src=x'))
  assert.equal(node.innerHTML.includes('雅歌结构化香材资料'),safe===0);assert.equal(node.innerHTML.includes('一对一 · T1 人工评估'),safe===1);assert(node.innerHTML.includes('专业解读'));assert.equal(record.j.quiet,safe===2);assert.equal(record.j.review_requested,safe===1);if(safe===1)assert(record.j.avoid.includes('citrus'))
  assert(node.innerHTML.includes('制作分享卡'));assert(!draft());save();node.onclick()
  home();begin(2);assert(validQ(journal.q));assert(journal.carry)
  journal.q[13]=0;assert(sensitive(journal));assert(!noScent());home();begin(1)
  for(let i=6;i<=13;i++){pick(1);next()}
  step=15;question();pick(0);next();check();assert(!bundle().scores)
 }
 `,ctx)
 console.log('Full, quick, carried baseline, privacy, resume and fragrance checks passed')
}

if(js.includes('function writeShelf')){
 const ctx={document:{querySelector:()=>node},window:{scrollTo(){}},localStorage:{getItem(){return this.v},setItem(k,v){this.v=v},removeItem(){delete this.v}},assert,node}
 runInNewContext(js,ctx)
 runInNewContext(`
 assert.equal(issue(new Date(2026,11,24)),"2026 年 · 第 52 期")
 assert.equal(spanOf(new Date(2026,11,24)),"12 月 20 日 — 12 月 26 日")
 assert.equal(issue(new Date(2026,11,27)),"2027 年 · 第 01 期")
 assert.equal(spanOf(new Date(2027,0,1)),"12 月 27 日 — 1 月 2 日")
 assert.notEqual(issue(new Date(2026,11,26,23,59)),issue(new Date(2026,11,27)))
 assert.equal(issue(new Date(2026,11,20)),issue(new Date(2026,11,26)))
 assert.equal(issue(new Date(2027,0,1)),issue(new Date(2026,11,31)))
 assert.equal(issue(new Date(2027,0,4)),issue(new Date(2027,0,3)))
 start(false);while(step<15){pick(1);next()};pick(1);next()
 const item={...record,date:+new Date(2026,11,21)}
 for(const day of [21,23,28]){
  record={...item,date:+new Date(2026,11,day)}
  save();node.onclick()
 }
 assert.equal(shelf.length,2)
 assert.equal(new Date(saved.date).getDate(),28)
 contents();openIssue(1);assert(node.innerHTML.includes('过去七天'))
 erase();node.onclick();assert.equal(shelf.length,1)
 record={...item,weekly:false};report();assert(node.innerHTML.includes('最近两周'))
 `,ctx)
 console.log('Weekly numbering, replacement, archive and legacy period passed')
}
