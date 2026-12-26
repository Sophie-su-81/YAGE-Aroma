const {JSDOM}=require("jsdom"),fs=require("fs"),assert=require("assert")
const {window:w}=new JSDOM(fs.readFileSync("public/handwriting/index.html","utf8"),{url:"https://preview.dailylight.space/handwriting/",runScripts:"dangerously",beforeParse(w){w.Image=class{naturalWidth=2304; async decode(){assert(fs.existsSync("public/handwriting/"+this.src))}removeAttribute(){}};w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){},clearRect(){}});w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/png;base64,YQ=='}})
const d=w.document,$=id=>d.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms))
async function test(){
for(let b of [...$('phrases').children,null]){if(b)b.click();else{$('clear').click();$('words').value='葡萄树下藏着一只橘猫，微风拂过紫藤。';$('words').oninput({})}await wait(260);let t=$('words').value.replaceAll('\n','');let ns=d.querySelectorAll('.ink');assert.equal(ns.length,12);ns.forEach(n=>assert.equal(n.textContent,t));assert.equal($('art').textContent,t);console.log(t.length)}
$('blind').click();d.querySelector(".row button:last-child").click();$('filter').click();assert.equal(d.querySelectorAll('article').length,1);$('blind').click();$('filter').click();$('next').click();$('colors').children[1].click();console.log('OK')
}
test()
