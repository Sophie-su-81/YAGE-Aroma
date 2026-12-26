const {JSDOM}=require("jsdom"),fs=require("fs"),assert=require("assert")
const {window:w}=new JSDOM(fs.readFileSync("public/handwriting/index.html","utf8"),{url:"https://preview.dailylight.space/handwriting/",runScripts:"dangerously",beforeParse(w){w.Image=class{ok=true}}})
const d=w.document,$=id=>d.getElementById(id)
for(let b of $('phrases').children){b.click();let t=$('words').value.replaceAll('\n','');let ns=d.querySelectorAll('.ink');assert.equal(ns.length,11);ns.forEach(n=>assert.equal(n.textContent,t));assert.equal($('art').textContent,t);console.log(t.length)}
$('blind').click();d.querySelector(".row button:last-child").click();$('filter').click();assert.equal(d.querySelectorAll('article').length,1);$('blind').click();$('filter').click();$('next').click();$('colors').children[1].click();console.log('OK')
