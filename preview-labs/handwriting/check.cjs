const {JSDOM}=require("jsdom"),fs=require("fs"),assert=require("assert")
const {window:w}=new JSDOM(fs.readFileSync("public/handwriting/index.html","utf8"),{url:"https://preview.dailylight.space/handwriting/",runScripts:"dangerously",beforeParse(w){w.FontFace=class{async load(){return this}};w.document.fonts=new Set()}})
const d=w.document,$=id=>d.getElementById(id),n=()=>d.querySelectorAll(".sample").length
setImmediate(()=>{for(let el of $("phrases").children){el.click();assert.equal(n(),5)}
$("words").value="风吹过花开时";$("words").oninput();setImmediate(()=>{assert.equal(n(),4);$("reset").click();$("blind").click();d.querySelector(".row button:last-child").click();$("filter").click();assert.equal(n(),1);$("blind").click();$("filter").click();assert.equal(n(),5);$("next").click();$("colors").children[1].click();console.log("PASS")})})
