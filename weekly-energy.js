// Body Journal energy-v1. New weekly flow is independent of the initial 36-question baseline and of old weekly issues.
const E_VERSION='energy-v1',E_KEY='aroma.weekly.energy.1',E_DRAFT='aroma.weekly.energy.draft.1'
const E_AXES=['体力','夜间休养','身体舒适','生活节律','情绪弹性','联结感']
const E_LEVELS=['0天','1–2天','3–4天','5–6天','7天','不适用／不愿回答']
const E_Q=[
 {n:2,t:'容易疲乏，提不起精神',positive:false},{n:8,t:'身体发沉，头脑昏沉',positive:false},
 {n:7,t:'夜间口干、想喝水',positive:false},{n:15,t:'过零点仍未入睡',positive:false},
 {n:5,t:'起身时眼前发黑或头晕',positive:false},{n:12,t:'固定部位出现隐隐不适',positive:false},
 {n:17,t:'三餐时间不规律',positive:false},{n:18,t:'久坐少动',positive:false},
 {n:23,t:'紧张、心神不宁',positive:false},{n:28,t:'感到平静、愉悦，有余裕',positive:true},
 {n:31,t:'身边有人能听我说真心话',positive:true},{n:33,t:'社交之后感到被掏空',positive:false}
]
const E_PROMPTS={
 joy:{h:'这一周，有没有一个让你开心或安心的时刻？',hint:'可以是一件很小的事，也可以只写下那一刻的感受。'},
 movement:{h:'这一周，有外出、游玩或运动吗？',hint:'如果有，那段时间给你带来了什么感受？如果没有，也可以写写你原本想做的事。'},
 create:{h:'这一周，有没有认真完成一件自己喜欢的事？',hint:'工作、创作、做饭，一件小事也算。'},
 nature:{h:'这一周，你和自然有过怎样的相遇？',hint:'一阵风、一片树叶、一段散步，也许都是值得记下的瞬间。'},
 quiet:{h:'这一周，有没有一段属于自己的时间？',hint:'你当时做了什么？是放松、孤单，还是别的感受？'},
 vitality:{h:'这一周，有什么事情让你觉得特别耗能？又有什么给了你一点力气？',hint:'从一件真实发生的事说起。'},
 rest:{h:'这一周，有没有一次真正放松下来的时刻？',hint:'也可以说说那次让你难以休息的经历。'},
 comfort:{h:'这一周，你留意到身体有哪些变化？',hint:'选一个感受写下来，不用自行判断是什么原因。'},
 rhythm:{h:'这一周，哪一天的生活节奏最让你在意？',hint:'是忙碌的一天，还是意外有了自己的节奏？'},
 emotion:{h:'这一周，有没有一件事让你的心情发生了变化？',hint:'不论开心还是难过，都可以按自己的话写。'},
 connection:{h:'这一周，有没有一次让你印象深刻的相遇或对话？',hint:'也许被人理解，也许有些累。你的感受都值得记录。'}
}
let ew=null,ewShelf=[],ewBusy=false,ewShareSeq=0
function eDay(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function eRange(t){const d=new Date(t),a=new Date(d);a.setDate(a.getDate()-6);return {start:eDay(a),end:eDay(d),display:eDay(a).replaceAll('-','.')+' — '+eDay(d).replaceAll('-','.')}}
function eScore(a,i){return Number.isInteger(a)&&a>=0&&a<=4?(E_Q[i].positive?a:4-a):null}
function eAxes(arr){return E_AXES.map((_,i)=>{let a=eScore(arr[i*2],i*2),b=eScore(arr[i*2+1],i*2+1);return a===null||b===null?null:Math.round((a+b)*12.5)})}
function eValidAnswers(a){return Array.isArray(a)&&a.length===12&&a.every(x=>Number.isInteger(x)&&x>=-1&&x<=4)}
function eValidStory(x){return !!(x&&Object.hasOwn(E_PROMPTS,x.id)&&typeof x.text==='string'&&x.text.length<=500&&typeof x.reply==='string'&&x.reply.length<=300&&(x.rating===null||Number.isInteger(x.rating)&&x.rating>=0&&x.rating<=10)&&['ai','local','safety','none'].includes(x.source))}
function eValid(r){return !!(r?.v===2&&r.kind==='weekly_energy'&&r.schema===E_VERSION&&!r.trial&&Number.isFinite(r.date)&&eValidAnswers(r.answers)&&Array.isArray(r.stories)&&r.stories.length===3&&r.stories.every(eValidStory)&&typeof r.id==='string')}
function eRead(){
 try{const a=JSON.parse(localStorage.getItem(E_KEY)||'[]');ewShelf=(Array.isArray(a)?a:[]).filter(eValid).sort((a,b)=>b.date-a.date)}catch{ewShelf=[]}
}
function eDraft(){
 try{let x=JSON.parse(localStorage.getItem(E_DRAFT));if(x?.schema===E_VERSION&&x.auto&&Date.now()-x.at<864e5&&Array.isArray(x.answers)&&x.answers.length<=12&&x.answers.every(v=>v===null||(Number.isInteger(v)&&v>=-1&&v<=4))&&Array.isArray(x.stories)&&x.stories.length<=3&&x.stories.every(eValidStory)&&['fixed','story','rating','review'].includes(x.stage)&&Number.isInteger(x.step)&&x.step>=0&&x.step<(x.stage==='fixed'?12:3))return x;if(x)localStorage.removeItem(E_DRAFT)}catch{}
 return null
}
function eCheckpoint(){if(!ew?.auto||ew.trial)return;try{localStorage.setItem(E_DRAFT,JSON.stringify({...ew,at:Date.now()}))}catch{ew.auto=false;ask('暂存失败','本页仍可继续；请检查浏览器存储空间。')}}
function eClearDraft(){try{localStorage.removeItem(E_DRAFT)}catch{}}
function eResume(){let r=eDraft();if(!r)return home();ew=r;ewBusy=false;if(r.stage==='fixed')return eQuestion(r.step);if(r.stage==='story')return eStory(r.step);if(r.stage==='rating')return eRating(r.step);eReview()}
function ePrev(r){return ewShelf.find(x=>x.schema===r.schema&&editionFor(x.date).sunday<editionFor(r.date).sunday)||null}
function eBaseline(){const b=previous();if(!b||!validQ(b.j?.q))return null;const R=compute(b.j.q);return {date:b.j.carry||b.date,id:validInitial(initialSaved)&&initialSaved.date===(b.j.carry||b.date)?initialSaved.id:null,scores:{primary:R.primary,primary_name:names[R.primary],secondary:R.secondary||'',secondary_name:names[R.secondary]||'',bars:Object.fromEntries(R.rows.concat([{d:'pinghe',p:R.ph},{d:'tebing',p:R.tb.pct}]).map(x=>[x.d,Math.round(x.p*100)])),tebing_flag:R.tb.flag},manual_review:R.tb.flag||R.primary==='tebing'||(validInitial(initialSaved)&&initialSaved.date===(b.j.carry||b.date)&&(initialSaved.catalog?.screening?.triage!=='T2'||initialSaved.catalog?.context?.pet))}}
function eDue(){let b=eBaseline();if(!b)return false;let now=new Date(),at=new Date(b.date);return Math.round((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(at.getFullYear(),at.getMonth(),at.getDate()))/864e5)>=7}
function weeklyEntry(){
 if(eDue())return eBegin(false)
 const baseline=eBaseline(),msg=baseline?'建议在 '+date(baseline.date,7)+' 开启第一份正式周刊。':'先完成并保存36题体质档案，七天后开启正式周刊。'
 ask('让一周的生活先发生',msg+' 可以先体验一次，不会存入合订本。','提前体验周刊',()=>eBegin(true))
}
function eBegin(trial=false){
 if(!trial&&!eDue())return weeklyEntry()
 ew={v:2,kind:'weekly_energy',schema:E_VERSION,trial:!!trial,date:Date.now(),id:reportId(),answers:Array(12).fill(null),stories:[],baseline:eBaseline(),stage:'fixed',step:0,auto:false,summary:null,summarySource:'none'}
 ewBusy=false;eQuestion(0)
}
function eLeave(){ask('结束这一期？',ew?.trial?'体验内容不会存入合订本。':'尚未保存的内容会丢失；如想稍后继续，请选择暂存退出。','离开',()=>{if(ew&&!ew.auto)eClearDraft();ew=null;home()})}
function ePause(){if(!ew)return;if(ew.trial)return eLeave();if(ew.auto){ew=null;return home()}ask('在这台设备上继续？','本机将明文暂存本周答题与描述，使用该设备的人也能看到。24小时后未完成草稿会清理。','暂存并退出',()=>{ew.auto=true;eCheckpoint();ew=null;home()})}
function eNav(){return '<header class="wrap question-nav"><small>'+ (ew?.trial?'体验 · 不存入合订本':'身心周刊 · 本期记录')+'</small>'+(ew?.trial?b('结束体验','eLeave()'):b('暂存退出','ePause()'))+b('退出','eLeave()')+'</header>'}
function eQuestion(i){
 if(!ew)return home();ew.stage='fixed';ew.step=i;eCheckpoint()
 const q=E_Q[i],axis=E_AXES[Math.floor(i/2)]
 paint(eNav()+'<article class="panel enter"><progress aria-label="周刊答题进度" max="15" value="'+(i+1)+'"></progress><section><div class="row"><em>'+axis+'</em><small>过去七天 · '+(i+1)+' / 12</small></div><h2 tabindex="-1">'+q.t+'</h2><p>过去七天里，有多少天出现过这样的感受或情况？</p></section><div class="options">'+E_LEVELS.map((s,j)=>'<button class="option" aria-pressed="'+(ew.answers[i]===(j===5?-1:j))+'" onclick="ePick('+j+')">'+s+'</button>').join('')+'</div>'+answerBottom(i?'eQuestion('+(i-1)+')':'eLeave()','eNext()',i===11?'进入本周故事':'下一题　→',ew.answers[i]!==null)+'</article>'+foot)
}
function ePick(j){
 if(!ew||ew.stage!=='fixed'||j<0||j>5)return
 ew.answers[ew.step]=j===5?-1:j;eCheckpoint()
 main.querySelectorAll('.option').forEach((x,i)=>x.setAttribute('aria-pressed',i===j));document.querySelector('#next').disabled=false;autoAdvance(eNext)
}
function eNext(){if(!ew||ew.stage!=='fixed'||ew.answers[ew.step]===null)return;if(ew.step<11)return eQuestion(ew.step+1);if(!ew.stories.length)eSelectStories();eStory(0)}
function eSelectStories(){
 const axes=eAxes(ew.answers),lowest=axes.map((v,i)=>({v,i})).filter(x=>x.v!==null).sort((a,b)=>a.v-b.v)[0]?.i??0
 const roll=['movement','create','nature','quiet'],week=Math.floor(editionFor(ew.date).sunday/6048e5),theme=roll[((week%roll.length)+roll.length)%roll.length]
 const third=['vitality','rest','comfort','rhythm','emotion','connection'][lowest]
 ew.stories=['joy',theme,third].map(id=>({id,text:'',reply:'',rating:null,source:'none',skipped:false}))
}
function ePrevStory(i){if(ew?.stories[i]?.skipped||!ew?.stories[i]?.text)return eStory(i);eRating(i)}
function eStory(i){
 if(!ew)return home();if(!ew.stories.length)eSelectStories();ew.stage='story';ew.step=i;eCheckpoint()
 const story=ew.stories[i],prompt=E_PROMPTS[story.id]
 paint(eNav()+'<article class="panel enter"><progress aria-label="周刊答题进度" max="15" value="'+(13+i)+'"></progress><i>Story 0'+(i+1)+'　/　03</i><h2 tabindex="-1">'+prompt.h+'</h2><p>'+prompt.hint+'</p><label>用你自己的话说说<textarea id="eStoryText" maxlength="500" oninput="eStoryText(this.value)">'+esc(story.text)+'</textarea></label><small id="eStoryCount">'+story.text.length+' / 500</small><div id="eReplyStatus" role="status"></div><div class="actions">'+b('告诉雅歌','eReply()','primary')+b('跳过这题','eSkipStory()','link')+'</div>'+b('← 上一步',i? 'ePrevStory('+(i-1)+')':'eQuestion(11)','link')+'</article>'+foot)
}
function eStoryText(v){
 if(!ew||ew.stage!=='story')return
 const x=ew.stories[ew.step],t=v.slice(0,500)
 if(x.text!==t){x.text=t;x.reply='';x.rating=null;x.source='none';x.skipped=false}
 const el=document.querySelector('#eStoryCount');if(el)el.textContent=t.length+' / 500';eCheckpoint()
}
function eCloseSentence(value){
 const parts=String(value||'').trim().match(/[^。！？!?\n]+[。！？!?]*|[。！？!?]+/g)||[]
 const kept=[]
 for(const p of parts){
  const sentence=p.trim()
  if(!sentence)continue
  if(/[?？]/.test(sentence)||/(?:吗|么|呢|可好|如何|怎样|是不是|好不好)[。！!…\s”」』]*$/.test(sentence)||/^(?:请|不妨|可以|能不能|愿不愿|是否|有没有|要不要|想不想|你愿意|你能|你可以|你是否|你有没有|你觉得|你想不想|试着告诉|再说说|说说|告诉我|分享一下|聊聊)/.test(sentence))break
  kept.push(/[。！!…]$/.test(sentence)?sentence:sentence+'。')
 }
 return kept.join('')
}
function eClosedReply(value){return eCloseSentence(value)||'谢谢你愿意写下这段经历。无论它带给你怎样的感受，都值得被认真对待。'}
const E_SAFETY=/自杀|轻生|自伤|不想活|结束生命|胸痛|呼吸困难|昏厥|持续发热|严重过敏/
function eSafetyText(v){return E_SAFETY.test(String(v||''))}
function eSafetyReply(){return '谢谢你愿意说出这些。如果你现在有明显身体不适或面临安全风险，请优先寻求当地医疗或紧急帮助，也可以联系信任的人。这个部分可以不评分。'}
function eLocalStory(){
 if(!ew||ew.stage!=='story'||ewBusy)return
 const x=ew.stories[ew.step];if(!x.text.trim())return eSkipStory()
 x.source=eSafetyText(x.text)?'safety':'local';x.reply=x.source==='safety'?eSafetyReply():'谢谢你把这个片刻记了下来。你可以自己评价它带给你的感受。';x.skipped=false;eRating(ew.step)
}
async function eReply(){
 if(!ew||ew.stage!=='story'||ewBusy)return
 const r=ew,i=r.step,x=r.stories[i],text=x.text.trim()
 if(!text){document.querySelector('#eReplyStatus').textContent='可以写下一句话，也可以直接跳过。';return}
 if(eSafetyText(text)){x.reply=eSafetyReply();x.source='safety';eRating(i);return}
 if(x.source==='ai'&&x.reply){x.reply=eClosedReply(x.reply);eRating(i);return}
 if(!live){x.reply='谢谢你愿意写下这一刻。你的感受值得被认真对待。';x.source='local';eRating(i);return}
 ewBusy=true;const status=document.querySelector('#eReplyStatus');status.textContent='雅歌正在倾听…'
 try{
  const res=await fetch('/api/journal-reply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({schema:E_VERSION,prompt_id:x.id,text}),signal:globalThis.AbortSignal?.timeout?.(25000)})
  const data=await res.json()
  if(ew!==r||ew.stage!=='story'||ew.step!==i||x.text.trim()!==text)return
  if(!res.ok||!data.ok||typeof data.reply!=='string'||!data.reply.trim())throw Error()
  x.reply=data.safety?data.reply.slice(0,300):eClosedReply(data.reply.slice(0,300));x.source=data.safety?'safety':data.fallback?'local':'ai';x.skipped=false
 }catch{if(ew===r&&ew.step===i){x.reply='这次暂时无法回应，但你的故事已经记下来了。';x.source='local'}}
 finally{ewBusy=false}
 if(ew===r&&ew.stage==='story'&&ew.step===i){if(x.text.trim()===text)eRating(i);else{const el=document.querySelector('#eReplyStatus');if(el)el.textContent='你的故事已修改，可以再次告诉雅歌。'}}
}
function eRating(i){
 if(!ew)return home();ew.stage='rating';ew.step=i;eCheckpoint();const x=ew.stories[i]
 paint(eNav()+'<article class="panel enter"><progress aria-label="周刊答题进度" max="15" value="'+(13+i)+'"></progress><i>Story 0'+(i+1)+'</i><h2 tabindex="-1">'+E_PROMPTS[x.id].h+'</h2>'+(x.text?'<div class="energy-story-text"><small>我写下的</small><p>'+esc(x.text)+'</p></div>':'')+(x.reply?'<div class="energy-response"><small>'+(x.source==='safety'?'安全提示':'雅歌：')+'</small><p>'+esc(x.source==='safety'||x.source==='local'?x.reply:eClosedReply(x.reply))+'</p></div>':'')+(x.source==='safety'?'<p>这一段可以不评分。</p>':'<h3>这件事给你这一周带来了怎样的感受？</h3><div class="energy-scale-label"><small>0 · 很消耗</small><small>5 · 中性</small><small>10 · 很充电</small></div><div class="energy-scores" role="group" aria-label="这件事的自我评分">'+Array.from({length:11},(_,v)=>'<button aria-pressed="'+(x.rating===v)+'" onclick="eRate('+v+')">'+v+'</button>').join('')+'</div><small>按你自己的感受评分就好。</small>')+'<div class="actions">'+b('记录并继续','eStoryNext()','primary')+b('不评分，继续','eNoRate()','link')+'</div>'+b('← 修改描述','eStory('+i+')','link')+'</article>'+foot)
}
function eRate(v){if(!ew||ew.stage!=='rating'||ew.stories[ew.step].source==='safety')return;ew.stories[ew.step].rating=v;eCheckpoint();main.querySelectorAll('.energy-scores button').forEach((x,i)=>x.setAttribute('aria-pressed',i===v))}
function eNoRate(){if(!ew)return;ew.stories[ew.step].rating=null;eStoryNext()}
function eSkipStory(){if(!ew||ewBusy)return;const i=ew.step;ew.stories[i]={id:ew.stories[i].id,text:'',reply:'',rating:null,source:'none',skipped:true};eStoryNext()}
function eStoryNext(){if(!ew)return;eCheckpoint();if(ew.step<2)return eStory(ew.step+1);eReview()}
function eReview(){
 if(!ew)return;ew.stage='review';ew.step=2;eCheckpoint()
 paint(eNav()+'<article class="panel enter"><i>Review</i><h2 tabindex="-1">这一周，写进你的周刊</h2><p>这一周的记录已经完成，为自己留下一份周刊吧。</p><div id="eSummaryStatus" role="status"></div><div class="actions">'+b('生成本期周刊','eFinish(true)','primary')+b('仅查看记录','eFinish(false)','link')+'</div>'+b('← 回到本周故事','ePrevStory(2)','link')+'</article>'+foot)
}
function eLocalSummary(r){
 const axes=eAxes(r.answers),prev=ePrev(r),valid=axes.map((v,i)=>({v,i})).filter(x=>x.v!==null).sort((a,b)=>a.v-b.v)
 return {title:'给这一周画出自己的形状',reflection:prev?'与你上一次的记录一起看，留意实际发生过的变化。':'这是第一份可比较的周刊记录，不需要急着给自己下结论。',focus:valid.length?'这一周，可以多留意 '+E_AXES[valid[0].i]+'，选择一件自己愿意做的小事。':'有些问题没有回答，也可以按自己的节奏继续记录。'}
}
async function eFinish(useAI){
 if(!ew||ewBusy||!eValidAnswers(ew.answers)||ew.stories.length!==3)return
 const r=ew;ewBusy=true;r.summary=eLocalSummary(r);r.summarySource='local'
 const urgent=r.stories.some(x=>x.source==='safety'||eSafetyText(x.text))
 if(urgent){r.summary={title:'先照顾此刻的自己',reflection:eSafetyReply(),focus:'可以先暂停评分和定制，寻求合适的专业支持。'};r.summarySource='safety'}
 if(useAI&&live&&!urgent){
  const status=document.querySelector('#eSummaryStatus');status.textContent='正在为你整理这一周…'
  try{
   const prev=ePrev(r)
   const res=await fetch('/api/journal-summary',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({schema:E_VERSION,answers:r.answers,previous:prev?.answers||null,stories:r.stories.map(x=>({id:x.id,excerpt:x.text.slice(0,160),rating:x.rating})),baseline:r.baseline?.scores?.primary_name||''}),signal:globalThis.AbortSignal?.timeout?.(30000)})
   const data=await res.json();if(ew!==r)return
   if(!res.ok||!data.ok||!data.summary||!['title','reflection','focus'].every(k=>typeof data.summary[k]==='string'&&data.summary[k].trim()))throw Error()
   r.summary={title:data.summary.title.slice(0,45),reflection:data.summary.reflection.slice(0,240),focus:data.summary.focus.slice(0,120)};r.summarySource=data.safety?'safety':'ai'
  }catch{if(ew===r)r.summarySource='fallback'}
 }
 ewBusy=false;if(ew!==r)return
 r.stage='report';if(r.auto)eClearDraft();r.auto=false;eReport()
}
function ePlot(svgValues,prior,theme='dark'){
 const cx=310,cy=300,R=180,fg=theme==='paper'?'#191919':'#F2EFE8',muted='#85837C',blue='#83A9C1',grid=theme==='paper'?'#D3D0C8':'#85837C66'
 const point=(i,frac)=>[cx+Math.cos(-Math.PI/2+i*Math.PI/3)*R*frac,cy+Math.sin(-Math.PI/2+i*Math.PI/3)*R*frac]
 const pts=v=>v.map((x,i)=>point(i,x/100).map(y=>y.toFixed(2)).join(',')).join(' ')
 const shape=(v,color,dash,fill)=>{if(!v)return '';if(v.every(x=>x!==null))return '<polygon points="'+pts(v)+'" fill="'+fill+'" stroke="'+color+'" stroke-width="4" '+(dash?'stroke-dasharray="9 7"':'')+'/>';return v.map((x,i)=>x!==null&&v[(i+1)%6]!==null?'<line x1="'+point(i,x/100)[0]+'" y1="'+point(i,x/100)[1]+'" x2="'+point((i+1)%6,v[(i+1)%6]/100)[0]+'" y2="'+point((i+1)%6,v[(i+1)%6]/100)[1]+'" stroke="'+color+'" stroke-width="4" '+(dash?'stroke-dasharray="9 7"':'')+'/>':'').join('')}
 return '<svg class="energy-radar" viewBox="0 0 620 620" role="img" aria-label="六维身心状态雷达图；本期与上次同版本记录">'+[.25,.5,.75,1].map(f=>'<polygon points="'+E_AXES.map((_,i)=>point(i,f).join(',')).join(' ')+'" fill="none" stroke="'+grid+'" stroke-width="1.2"/>').join('')+E_AXES.map((_,i)=>'<line x1="'+cx+'" y1="'+cy+'" x2="'+point(i,1)[0]+'" y2="'+point(i,1)[1]+'" stroke="'+grid+'" stroke-width="1.2"/>').join('')+shape(prior,muted,true,'none')+shape(svgValues,blue,false,'#83A9C133')+svgValues.map((v,i)=>v===null?'':'<circle cx="'+point(i,v/100)[0]+'" cy="'+point(i,v/100)[1]+'" r="5" fill="'+blue+'"/>').join('')+E_AXES.map((name,i)=>{const [x,y]=point(i,1.40);return '<text x="'+x+'" y="'+(y-3)+'" fill="'+fg+'" text-anchor="middle" font-size="20">'+name+'</text><text x="'+x+'" y="'+(y+22)+'" fill="'+(theme==='paper'?muted:blue)+'" text-anchor="middle" font-size="18">'+(svgValues[i]===null?'未记录':svgValues[i])+'</text>'}).join('')+'</svg>'
}
function eChanges(r,prev){
 const axes=eAxes(r.answers),old=prev?eAxes(prev.answers):null
 const rows=E_AXES.map((name,i)=>{let value=axes[i],delta=old&&value!==null&&old[i]!==null?value-old[i]:null
  const changes=prev?[i*2,i*2+1].filter(k=>eScore(r.answers[k],k)!==null&&eScore(prev.answers[k],k)!==null&&r.answers[k]!==prev.answers[k]).map(k=>'<small>'+E_Q[k].t+'：'+E_LEVELS[prev.answers[k]]+' → '+E_LEVELS[r.answers[k]]+'</small>').join(''):''
  return '<div class="energy-change"><div class="row"><span>'+name+'</span><span class="energy-number">'+(value===null?'未记录':value)+(delta===null?'': ' <small>'+ (delta>0?'+':'')+delta+'</small>')+'</span></div>'+changes+'</div>'
 }).join('')
 return '<h3>'+(prev?'与上次相比':'本期六维记录')+'</h3>'+(prev?'<p>上次：'+esc(issue(prev.date))+' · '+esc(eRange(prev.date).display)+'。一起看看这一周有哪些变化。</p>':'<p>这是你的第一期周刊。从下一期开始，就能看见自己的变化。</p>')+rows
}
function eTrend(r){
 const list=[r,...ewShelf.filter(x=>editionFor(x.date).sunday<editionFor(r.date).sunday)].slice(0,4).reverse()
 if(list.length<4)return ''
 function spark(vals){let coords=vals.map((v,i)=>v===null?null:[8+i*66,48-v*.4]);return '<svg width="210" height="55" viewBox="0 0 210 55" aria-hidden="true">'+coords.map((p,i)=>i&&p&&coords[i-1]?'<line x1="'+coords[i-1][0]+'" y1="'+coords[i-1][1]+'" x2="'+p[0]+'" y2="'+p[1]+'" stroke="#83A9C1" stroke-width="3"/>':'').join('')+coords.map(p=>p?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#83A9C1"/>':'').join('')+'</svg>'}
 return '<section><i>Over Time</i><h3>最近四次记录</h3><small>只连接有完整回答的维度；不填补缺失。日期：'+list.map(x=>eDay(x.date)).join(' / ')+'</small>'+E_AXES.map((n,i)=>{let v=list.map(x=>eAxes(x.answers)[i]);return '<div class="row energy-trend"><span>'+n+'<small>'+v.map(x=>x===null?'—':x).join(' / ')+'</small></span>'+spark(v)+'</div>'}).join('')+'</section>'
}
function eReport(){
 const r=ew;if(!r)return home();const axes=eAxes(r.answers),prev=ePrev(r),summary=r.summary||eLocalSummary(r),range=eRange(r.date)
 const source=r.summarySource==='ai'?'雅歌陪你回望这一周':r.summarySource==='fallback'?'本期记录 · 解读暂不可用':r.summarySource==='safety'?'安全提示':'本期回望'
 const story=r.stories.filter(x=>!x.skipped&&x.text.trim()).map(x=>'<div class="energy-story-card"><small>'+esc(E_PROMPTS[x.id].h)+'</small><p>'+esc(x.text)+'</p>'+(x.reply?'<div class="energy-response"><small>'+(x.source==='safety'?'安全提示':'雅歌：')+'</small><p>'+esc(x.source==='safety'||x.source==='local'?x.reply:eClosedReply(x.reply))+'</p></div>':'')+'<small>我的体验分：'+(x.rating===null?'未评分':x.rating+' / 10')+'</small></div>').join('')
 const isSaved=ewShelf.includes(r)
 const brand=closing().split('<div class="signature">')[1]
 paint('<header class="wrap">'+b('← 回到首页','home()')+'<span>'+date(r.date)+'</span></header><article class="panel enter energy-report"><div class="edition"><em>'+esc(issue(r.date))+'</em><small>'+esc(spanOf(r.date))+(r.trial?' · 体验期':'')+'</small></div><i>Body Journal</i><h2 tabindex="-1">'+esc(summary.title)+'</h2><small>实际观察七天：'+esc(range.display)+'</small><section><span class="kicker">身心能量地图 · 自我观察指数</span>'+ePlot(axes,prev?eAxes(prev.answers):null)+'<div class="energy-legend"><span>━ 本期</span>'+(prev?'<span>┅ 上期</span>':'')+'</div><small>记录过去七天的身心感受，仅供自我观察。</small>'+eChanges(r,prev)+'</section>'+eTrend(r)+'<section><i>Reflection</i><h3>'+source+'</h3><p>'+esc(summary.reflection)+'</p><h3>接下来的一周</h3><p>'+esc(summary.focus)+'</p></section><section><i>Stories</i><h3>本周故事</h3>'+(story||'<p>这一周，暂未记录故事。</p>')+'</section>'+eCatalogSection(r)+'<section><i>Share</i><h3>留下这一份周刊</h3><p>分享卡上的内容，由你自己决定。</p><div class="actions">'+b('制作分享卡','eShare()','primary')+b('打印或存为 PDF','window.print()','link')+'</div>'+(r.trial?'<small>体验记录不会存入合订本。</small>':'<div class="actions">'+(isSaved?'<span role="status">本期已保存在合订本</span>'+b('删除本期','eDelete()','link'):b('保存本期周刊','eSave()','primary'))+(live?b('同步本期周刊','eSync()','link'):'')+'</div><div id="energySyncResult" role="status"></div>')+b('找芳疗师聊一聊','booking()','link')+'<small>如有持续、严重或加重的不适，请及时咨询医疗专业人员。</small></section><div class="signature">'+brand+'</article>'+foot)
}
function eCatalogSection(r){
 if(!r.baseline)return '<section><i>Constitution</i><h3>体质档案</h3><p>这次体验没有体质档案。后续正式周刊会沿用已保存的36题报告，不会每周重新判定体质。</p></section>'
 const urgent=r.stories.some(x=>x.source==='safety'||eSafetyText(x.text))
 const profile=validInitial(initialSaved)&&initialSaved.id===r.baseline.id&&initialSaved.preferences_collected===true
 return '<section><i>Constitution</i><h3>长期体质参考 · '+esc(r.baseline.scores.primary_name)+'</h3><small>体质档案日期 '+esc(date(r.baseline.date))+'，周刊不重新诊断体质。</small>'+(urgent||r.baseline.manual_review?'<p>本期不自动给出用油方案，可与芳疗师交流。</p>':live&&profile?'<p>沿用体质档案和香调偏好，周刊不重新判定体质。</p>'+b('匹配香材资料','eCatalog()','link')+'<div id="energyCatalogResult" role="status"></div>':'')+'</section>'
}
function eCatalog(){
 const r=ew;if(!live||!r?.baseline||r.baseline.manual_review||r.stories.some(x=>x.source==='safety'||eSafetyText(x.text))||!validInitial(initialSaved)||initialSaved.id!==r.baseline.id||!initialSaved.preferences_collected)return
 ask('匹配香材资料？','发送已保存的体质摘要、香调与安全备注，仅读取资料，不发送周刊故事。','确认匹配',async()=>{
  const box=document.querySelector('#energyCatalogResult');if(!box)return;box.textContent='正在匹配…'
  try{
   const res=await fetch('/api/oil-options',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify((()=>{const p=initialBundle(initialSaved);return {version:'2.0',report_kind:'constitution_baseline',preferences_collected:true,scores:p.scores,manual_review:p.manual_review,scent_pref:p.scent_pref,scent_dislike:p.scent_dislike,note:p.note}})())});const d=await res.json();if(ew!==r)return;if(!res.ok||!d.ok)throw Error();if(showScreening(box,d))return
   const items=Array.isArray(d.candidates)?d.candidates.filter(x=>typeof x.name==='string'&&typeof x.no==='string'&&Array.isArray(x.categories)&&x.categories.every(k=>SCENT_CATS.some(y=>y.k===k))):[]
   box.innerHTML=items.length?items.map(x=>'<p>'+esc(x.name)+' <small>油库 '+esc(x.no)+' · '+esc(toneText(x.categories))+'</small></p>').join('')+'<small>仅为资料匹配，须芳疗师确认。</small>':'没有找到适用资料，可与芳疗师交流。'
  }catch{if(ew===r)box.textContent='读取失败，可稍后再试。'}
 })
}
function eSave(){
 const r=ew;if(!eValid(r)||r.trial)return
 const same=ewShelf.some(x=>editionFor(x.date).sunday===editionFor(r.date).sunday)
 ask('把这一期收进合订本？','本机将保存本期完整记录，使用这台设备的人也可能看到。'+(same?'本次会替换同一期本机记录。':'')+'你可随时单独删除。','确认保存',()=>{
  try{const n=[r,...ewShelf.filter(x=>editionFor(x.date).sunday!==editionFor(r.date).sunday)].sort((a,b)=>b.date-a.date);localStorage.setItem(E_KEY,JSON.stringify(n));ewShelf=n;eReport()}catch{ask('未能保存','本页仍可查看，请检查存储空间。')}
 })
}
function eDelete(){const r=ew;if(!ewShelf.includes(r))return;ask('删除本期周刊？','只删除本机本期记录，已同步的云端记录不受影响。','确认删除',()=>{try{const n=ewShelf.filter(x=>x!==r);localStorage.setItem(E_KEY,JSON.stringify(n));ewShelf=n;ew=null;home()}catch{ask('未能删除','请检查浏览器存储权限。')}})}
function eSync(){
 const r=ew;if(!live||!eValid(r)||r.trial||!/^[a-f0-9]{32}$/.test(r.id))return
 const range=eRange(r.date),prior=ePrev(r),priorAxes=prior?eAxes(prior.answers):null,body={app:'yage-assessment',version:'2.0',report_kind:'weekly_energy',question_set_version:E_VERSION,report_id:r.id,date:new Date(r.date).toISOString(),edition:issue(r.date),week:spanOf(r.date),week_start:editionFor(r.date).sunday,observation_start:range.start,observation_end:range.end,baseline_id:r.baseline?.id||null,baseline_date:r.baseline?new Date(r.baseline.date).toISOString():null,scores:r.baseline?.scores||null,fixed_answers:r.answers,weekly_axes:eAxes(r.answers),previous_report_id:prior?.id||null,previous_axes:priorAxes,axis_delta:eAxes(r.answers).map((x,i)=>priorAxes&&x!==null&&priorAxes[i]!==null?x-priorAxes[i]:null),stories:r.stories.map(x=>({id:x.id,text:x.text,reply:x.reply,rating:x.rating,source:x.source,skipped:!!x.skipped})),summary:r.summary||eLocalSummary(r),summary_source:r.summarySource||'local'}
 ask('同步完整周刊？','将本期完整记录（含你的故事）保存到云端。删除本机记录不会删除云端副本。不想同步的话，可以只保存在本机。','确认同步完整周刊',async()=>{
  const box=document.querySelector('#energySyncResult');if(!box)return;box.textContent='正在同步…'
  try{const res=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await res.json();if(ew!==r)return;if(!res.ok||!data.ok||data.report_id!==r.id)throw Error();box.textContent='本期周刊已同步。'}catch{if(ew===r)box.textContent='未收到保存回执，请稍后重试。'}
 })
}
function eOpen(i){ew=ewShelf[i];if(ew)eReport()}
function eArchive(){
 const entries=[...ewShelf.map((r,i)=>({r,i,type:'new'})),...shelf.map((r,i)=>({r,i,type:'old'}))].sort((a,b)=>b.r.date-a.r.date)
 paint('<header class="wrap">'+b('← 首页','home()')+'<span>身心周刊</span></header><article class="panel enter"><i>Archive</i><h2 tabindex="-1">我的合订本</h2><p>每周日开新一期，至周六结束。每一期都留下属于你的生活记录。</p>'+entries.map(({r,i,type})=>'<button class="volume" onclick="'+(type==='new'?'eOpen(':'openIssue(')+i+')"><small>'+esc(r.weekly||type==='new'?issue(r.date):'早期记录')+'　/　'+date(r.date)+'</small><span>'+esc(type==='new'?(r.summary?.title||'六维身心周刊'):'早期记录 · '+fields[r.focus][0])+'</span><em>↗</em></button>').join('')+'</article>'+foot)
}
function eShare(){
 if(!ew)return
 modal.innerHTML='<h3 id="dialogTitle">制作自己的分享卡</h3><small>默认不包含体质、过敏、原始答卷或故事。下面两项都由你选择。</small><label><input id="eShareRadar" type="checkbox" onchange="eDrawShare()"> 分享六维雷达图与指数</label><label>我愿意公开的一句话（可不填）<textarea id="eShareQuote" maxlength="72" placeholder="例如：这一周，我想多留意生活节律。" oninput="eDrawShare()"></textarea></label><img class="poster" alt="周刊分享卡预览"><a id="download" download="body-journal-weekly.png">保存分享卡</a>　'+b('复制邀请链接','modal.close();copyText(invite)','link')+'　'+b('关闭','modal.close()')
 modal.showModal();eDrawShare()
}
async function eDrawShare(){
 const r=ew;if(!r)return;const seq=++ewShareSeq,c=document.createElement('canvas');c.width=1080;c.height=1440
 const ctx=c.getContext('2d'),paper='#F2EFE8',ink='#191919',gray='#85837C',blue='#83A9C1'
 const include=!!modal.querySelector('#eShareRadar')?.checked,quote=String(modal.querySelector('#eShareQuote')?.value||'').slice(0,72)
 await (document.fonts?.ready||Promise.resolve())
 ctx.fillStyle=paper;ctx.fillRect(0,0,1080,1440)
 function write(t,x,y,size,color=ink,align='left',english=false){ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=(english?'italic 500 ':'500 ')+size+'px '+(english?'Latin, SC, serif':'SC, More, Extra, serif');ctx.fillText(t,x,y)}
 function lines(t,x,y,size,maxW,maxLines=3){ctx.font='500 '+size+'px SC, More, Extra, serif';let line='',all=[];for(const ch of t){if(ctx.measureText(line+ch).width>maxW){all.push(line);line=ch}else line+=ch};if(line)all.push(line);all.slice(0,maxLines).forEach((l,i)=>write(l,x,y+i*(size+15),size))}
 write('身心周刊',76,115,68);write('Body Journal',80,186,42,ink,'left',true);write(issue(r.date),1004,105,33,ink,'right');write(eRange(r.date).display,1004,159,27,gray,'right',true)
 ctx.strokeStyle=gray;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(76,235);ctx.lineTo(1004,235);ctx.stroke()
 write('给这一周画出自己的形状',76,305,44)
 if(include){
  const a=eAxes(r.answers),p=ePrev(r),old=p?eAxes(p.answers):null,cx=540,cy=738,R=282,point=(i,f)=>[cx+Math.cos(-Math.PI/2+i*Math.PI/3)*R*f,cy+Math.sin(-Math.PI/2+i*Math.PI/3)*R*f]
  const line=(points,color,width,dash=[],fill=false)=>{if(!points.length)return;ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);if(fill){ctx.closePath();ctx.fillStyle='#83A9C133';ctx.fill()}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])}
  for(const f of [.25,.5,.75,1]){const ps=E_AXES.map((_,i)=>point(i,f));line([...ps,ps[0]],'#D3D0C8',2)}
  E_AXES.forEach((_,i)=>line([[cx,cy],point(i,1)],'#D3D0C8',2))
  function plot(v,color,dash,fill){if(!v)return;if(v.every(x=>x!==null)){const ps=v.map((x,i)=>point(i,x/100));line([...ps,ps[0]],color,fill?6:4,dash,fill)}else v.forEach((x,i)=>{let j=(i+1)%6;if(x!==null&&v[j]!==null)line([point(i,x/100),point(j,v[j]/100)],color,4,dash)})}
  plot(old,gray,[9,8],false);plot(a,blue,[],true)
  E_AXES.forEach((n,i)=>{const [x,y]=point(i,1.27);write(n,Math.max(160,Math.min(920,x)),y-10,31,ink,'center');write(a[i]===null?'未记录':String(a[i]),x,y+28,28,gray,'center',true)})
  write('━ 本期',200,1135,29,blue);if(old)write('┅ 上次',680,1135,29,gray)
 }else{
  ctx.strokeStyle='#D3D0C8';ctx.lineWidth=2;ctx.strokeRect(76,405,928,665)
  lines(quote||'这一周，也值得被认真记住。',132,620,64,816,4)
 }
 ctx.strokeStyle='#D3D0C8';ctx.beginPath();ctx.moveTo(76,1170);ctx.lineTo(1004,1170);ctx.stroke()
 if(include&&quote)lines(quote,76,1216,35,928,2);else write('只与自己的过去比较。',76,1225,35)
 write('aroma.dailylight.space',1004,1350,25,gray,'right',true)
 try{const logo=new Image();await new Promise((ok,fail)=>{logo.onload=ok;logo.onerror=fail;logo.src='/weekly-brand.png'});const w=245,h=w*logo.height/logo.width;ctx.drawImage(logo,76,1350-h/2,w,h)}catch{}
 if(seq!==ewShareSeq||ew!==r)return;const url=c.toDataURL('image/png');const img=modal.querySelector('.poster'),link=modal.querySelector('#download');if(img&&link){img.src=url;link.href=url}
}
