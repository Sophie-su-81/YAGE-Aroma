import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const rx={screening:{triage:'T2'},prescriptions:[{oils:[{name:'示例木质香材'},{name:'示例柑橘香材'}]}]}
const candidates=[{no:'TEST001',name:'示例木质香材',scents:'["woody","resin"]'},{no:'TEST002',name:'示例柑橘香材',scents:'["citrus","green"]'}]
const ctx0={rx,candidates}
runInNewContext(readFileSync(new URL('./worker/catalog.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('./worker/ai-bridge.js',import.meta.url),'utf8'),ctx0)
assert.equal(runInNewContext('annotateWeeklyOils(rx,{version:"2.0",scent_dislike:[]},candidates).length',ctx0),0)
assert.equal(runInNewContext('annotateWeeklyOils(rx,{version:"2.0",scent_dislike:["woody"]},candidates).length',ctx0),1)
assert.equal(runInNewContext('annotateWeeklyOils({prescriptions:[{oils:[{name:"unknown"}]}]},{version:"2.0"},candidates).length',ctx0),1)
const node={querySelector:()=>node,querySelectorAll:()=>[],focus(){},showModal(){},close(){},append(){}}
const ctx={document:{head:node,querySelector:()=>node,createElement:()=>({})},window:{location:{hostname:'aroma.dailylight.space'},matchMedia:()=>({matches:true})},crypto:webcrypto,localStorage:{getItem(){return null}},rx,node}
const js=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
runInNewContext(js,ctx)
runInNewContext("home();begin(1);record={j:journal};journal.quiet=false;journal.avoid=[];journal.note='';journal.chips=[];readReply(rx)",ctx)
assert(node.innerHTML.includes('仅展示香材'));assert(node.innerHTML.includes('TEST001'))
runInNewContext("journal.avoid=['resin'];readReply(rx)",ctx)
assert(node.textContent.includes('无法确认'))
console.log('Candidate oil mapping, rejection, and safe name-only display passed')
