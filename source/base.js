'use strict'
const Q=course.questions,D=course.terms,dev=window.LexiDevice
const $=s=>document.querySelector(s), root=$('#root'),tabs=$('#tabs')
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const num=n=>String(n).padStart(2,'0')
const icons={
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21',
 stack:'M5 10H19Q21 10 21 12V19Q21 21 19 21H5Q3 21 3 19V12Q3 10 5 10ZM5 6H19M8 3H16',
 review:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14',
 prefs:'M3 7H8M12 7H21M3 17H12M16 17H21M12 7A2 2 0 1 1 8 7A2 2 0 1 1 12 7M16 17A2 2 0 1 1 12 17A2 2 0 1 1 16 17',
 next:'M5 12H19M13 6L19 12L13 18',right:'M9 5L16 12L9 19',back:'M19 12H5M11 6L5 12L11 18',down:'M6 9L12 15L18 9',
 tick:'M4 13L9 18L20 6',search:'M18 10A7.5 7.5 0 1 1 3 10A7.5 7.5 0 1 1 18 10M16 16L22 22',
 play:'M7 4L20 12L7 20Z',pause:'M8 5V19M16 5V19',pin:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 16L6 21Z',
 write:'M5 15L17 3L21 7L9 19L3 21Z M14 6L18 10',repeat:'M20 5V11H14M20 11A8 8 0 1 0 19 16',
 list:'M4 6H5M9 6H21M4 12H5M9 12H21M4 18H5M9 18H21',
 shuffle:'M3 6H6C10 6 14 18 18 18H21L18 15M21 18L18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21L18 3M21 6L18 9',
 close:'M6 6L18 18M18 6L6 18',eye:'M2 12Q12 -2 22 12Q12 26 2 12M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12'
}
const icon=(key,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`
const button=(caption,fn,cls='',attrs='')=>`<button class="${cls}" onclick="${esc(fn)}" ${attrs}>${caption}</button>`
const arrow=icon('next',19),check=icon('tick',18)
const details=(label,text,attrs='')=>`<details ${attrs}><summary>${label}${icon('down',17)}</summary><div>${text}</div></details>`
const ru=(text,attrs='')=>details('<span lang="ru">По-русски</span>','<div lang="ru" class="prose">'+esc(text)+'</div>',attrs)
const originalTable=rows=>`<div class="scrollTable" tabindex="0"><table>${rows.map((r,j)=>'<tr>'+r.map(s=>j===0?'<th>'+esc(s)+'</th>':'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')}</table></div>`
const display=t=>Array.isArray(t)?originalTable(t):'<p class="prose">'+esc(t)+'</p>'
let db={last:1,index:{},pins:{},marks:{},draft:{},font:18,rate:1,deck:null,strict:false,recent:null},timer,saveError=false
try{Object.assign(db,JSON.parse((dev&&dev.loadStudy?dev.loadStudy():localStorage.lexiExam4)||'{}'))}catch{}
function notice(msg){let el=$('#toast');el.hidden=false;el.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2750)}
function save(){
 try{
  let data=JSON.stringify(db)
  if(dev&&dev.storeStudy)dev.storeStudy(data)
  else localStorage.lexiExam4=data
 }catch{if(!saveError)notice('Storage unavailable. Keep this page open.');saveError=true}
}
let page='home',lessonIndex=0,mode='Read',pane='home',audio=null,playing=null,queue=[],cardSide=false,testing=null,lit=0,shown=new Set(),focusSet='all',timerSave
const q=()=>Q[lessonIndex]
const key=()=> 'q'+(lessonIndex+1)
const mark=k=>db.marks[k]||{}
const passed=k=>['exact','oral'].includes(mark(k).status)
const status=k=>({exact:'Exact',oral:'Recalled',again:'Review',assisted:'With hints',started:'Started'}[mark(k).status]||'')
const label=k=>status(k)?'<span class="pill '+mark(k).status+'">'+status(k)+'</span>':''
const totalGood=arr=>arr.filter(passed).length
const qkeys=Q.map(x=>'q'+x.num),dkeys=D.map(x=>x.id)
function grade(k,status,score){
 let last=mark(k),ok=['exact','oral'].includes(status),step=ok?Math.min((last.step||0)+1,5):0
 db.marks[k]={status,score,step,when:Date.now(),due:Date.now()+[0,1,3,7,14,30][step]*86400000}
 save()
}
function startMark(k){if(!mark(k).status){db.marks[k]={status:'started'};save()}}
function header(title,fn,extra=''){
 return '<header>'+button(icon('back',20)+title,fn,'plain back')+extra+'</header>'
}
function nav(){
 tabs.innerHTML=[['home','book','Questions'],['terms','stack','Terms'],['review','review','Review'],['settings','prefs','Settings']].map(([key,i,n])=>button(icon(i,21)+n,key+'()',pane===key?'current':'')).join('')
}
function paint(where,content,tab=pane){
 stopVoice();page=where;pane=tab;nav();root.innerHTML=content
 document.documentElement.style.setProperty('--reading',db.font+'px')
 window.scrollTo(0,0)
}
const meter=(n,d)=>'<div class="line"><i style="width:'+100*n/d+'%"></i></div>'
function row(i,fn=''){
 let x=Q[i],k='q'+x.num
 return `<button class="qrow" onclick="${fn||'openLesson('+i+')'}"><span class="no ${passed(k)?'ok':''}">${passed(k)?check:num(x.num)}</span><span class="title">${esc(x.title)}<span class="meta">Question ${x.num}${db.pins[k]?'　·　Saved':''}${status(k)?'　·　'+status(k):''}</span></span>${icon('right',17)}</button>`
}
function home(){
 let n=totalGood(qkeys),v=Q[db.last-1]||Q[0]
 let active=!!db.recent
 paint('home',`<div class="mast"><span class="logo">${icon('book',22)}</span> Lexi <i></i><small>EXAM PREP</small>${button(icon('search',21),'searchPage()','plain searchIcon','aria-label="Search the notes"')}</div>
 <h1 class="mainTitle">Lexicology</h1>
 <div class="hero"><img src="book.svg" alt=""><div><small>${active?'CONTINUE':'FIRST QUESTION'}　/　${num(v.num)}</small><h2>${esc(v.title)}</h2>
 ${button((active?'Continue':'Open lesson')+arrow,'resumeLast()','ivory')}</div></div>
 <div class="head"><h2>Exam questions</h2><strong>${n} / 15</strong></div>${meter(n,15)}
 <div class="list">${Q.map((x,i)=>row(i)).join('')}</div>
 ${button('Original notes '+arrow,'original()','outline full')}`,'home')
}
function resumeLast(){
 let i=db.last-1
 if(db.recent==='write')return writeScreen('q'+(i+1),i)
 if(db.recent==='notes')return practiceNotes(i,db.index['notes'+i]||0)
 openLesson(i,db.recent==='recall'?'Recall':'Read')
}
function searchPage(){
 paint('search',header('Questions','home()')+'<h1>Search</h1><input type="search" placeholder="Search in English or Russian" aria-label="Search" id="query" oninput="searchResults(this.value)"><div id="results"></div>','home')
 $('#query').focus();searchResults('')
}
function searchResults(text){
 let v=text.trim().toLowerCase(),has=t=>t.toLowerCase().includes(v)
 let qs=Q.map((x,i)=>has([x.title,...x.blocks.map(b=>b.en),...x.notes.flat(4)].join(' '))?row(i):'').join('')
 let ds=D.filter(d=>has([d.title,d.en,d.ru].join(' '))).map(d=>termRow(d)).join('')
 $('#results').innerHTML=(qs?'<h2>Questions</h2><div class="list">'+qs+'</div>':'')+(ds?'<h2>Terms</h2>'+ds:'')||'<p>No results</p>'
}
function pinButton(k){
 return button(icon('pin'),"togglePin('"+k+"',this)",'plain pin','aria-pressed="'+!!db.pins[k]+'" aria-label="Save for review"')
}
function togglePin(k,el){db.pins[k]=!db.pins[k];save();el.setAttribute('aria-pressed',!!db.pins[k]);notice(db.pins[k]?'Saved to Review':'Removed from saved items')}
function control(text,fn,current){return button(text,fn,current?'active':'','aria-pressed="'+!!current+'"')}
function voice(keys,text='Listen'){
 return button(icon('play',17)+'<span>'+text+'</span>',"listen(this,'"+keys.join(',')+"')",'voice','data-caption="'+text+'"')
}
function stopVoice(){
 if(audio){audio.onended=null;audio.onerror=null;audio.pause();audio=null}
 if(playing){playing.innerHTML=icon('play',17)+'<span>'+playing.dataset.caption+'</span>';playing=null}
 queue=[]
}
function listen(el,keys){
 if(playing===el&&audio){
  if(audio.paused){audio.play().catch(voiceError);playing.innerHTML=icon('pause',17)+'Pause'}
  else{audio.pause();playing.innerHTML=icon('play',17)+'Resume'}
  return
 }
 stopVoice();queue=keys.split(',');playing=el;playNext()
}
function voiceError(){stopVoice();notice('Audio unavailable on this device.')}
function playNext(){
 if(!queue.length)return stopVoice()
 const key=queue.shift(),clip=audio=new Audio('speech/'+key+'.mp3')
 playing.innerHTML=icon('pause',17)+'Pause'
 clip.playbackRate=db.rate
 clip.onended=()=>{if(audio===clip)playNext()}
 clip.onerror=()=>{if(audio===clip)voiceError()}
 clip.play().catch(()=>{if(audio===clip)voiceError()})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();save()}})
const termNumbers=[[1,2,3,4,5,6],[7,8,9,10],[4,11],[12,13,14,15,16],[17,18,19],[20,21,22,23,24,25,26],[27,28,29,30,31,32,33,34,35,36],[37,38],[9,39,40,41,42,43,44,45],[46],[47],[47,48],[48,49],[49],[50]]
function headLesson(i){
 return header('Questions','home()',pinButton('q'+(i+1)))+`<div class="eyebrow">QUESTION ${num(i+1)} OF 15 ${label('q'+(i+1))}</div><h1>${esc(Q[i].title)}</h1>`
}
function segment(){
 return '<div class="seg">'+control('Read',"openLesson(lessonIndex,'Read')",mode==='Read')+control('Recall',"openLesson(lessonIndex,'Recall')",mode==='Recall')+control('Write',"writeScreen(key(),lessonIndex)",mode==='Write')+'</div>'
}
function notes(x,withPractice=true){
 return details('<span lang="ru">'+esc(x.labels[1])+'</span>',
 '<div lang="ru"><b>'+esc(x.theme)+'</b>'+x.notes.map(([i,t])=>display(t)).join('')+'</div>'+(withPractice?button('Practice these notes '+arrow,'practiceNotes('+ (x.num-1)+',0)','outline full'):''),'class="ruNotes"')
}
function openLesson(i,view='Read'){
 lessonIndex=i;mode=view;db.last=i+1;db.recent=view.toLowerCase();startMark(key());save()
 const x=q()
 lit=0;shown.clear()
 paint('lesson',headLesson(i)+segment()+(view==='Read'?
 `<div class="head compact"><strong>Full answer</strong>${voice(x.blocks.map(b=>b.id),'Listen to all')}</div>
 ${notes(x)}
 <article class="paper">${x.blocks.map((b,j)=>`<section class="paragraph"><div class="paraBar"><small>${num(j+1)} / ${num(x.blocks.length)}</small>${voice([b.id])}</div><p class="prose">${esc(b.en)}</p></section>`).join('')}</article>
 ${button('Recall the full answer '+arrow,"openLesson(lessonIndex,'Recall')",'primary full')}
 <div class="head"><h2>Related terms</h2><strong>${termNumbers[i].length}</strong></div>
 <div class="list">${termNumbers[i].map(n=>termRow(D[n-1])).join('')}</div>
 ${button('Review these cards '+arrow,'makeDeck(3,lessonIndex)','outline full')}
 ${nextLesson(i)}`:'<div id="recall"></div>'),'home')
 if(mode==='Recall')recallPaint()
}
function nextLesson(i){
 return i<14?button('Question '+num(i+2)+' '+arrow,'openLesson('+(i+1)+')','plain endLink'):button('All questions '+arrow,'home()','plain endLink')
}
function guidedRecall(){
 let x=q()
 paint('guided',header('Full answer','openLesson(lessonIndex)')+
 '<div class="eyebrow">GUIDED RECALL　/　'+num(x.num)+'</div><h1>'+esc(x.title)+'</h1>'+
 '<p class="instruction">Say the hidden phrases, then tap each gap to compare. The wording and order follow the original answer.</p>'+
 '<div class="seg">'+[1,2,3].map((n,j)=>control(['Light','Half','Full'][j],'practiceGaps('+n+')',n===1)).join('')+'</div><div id="gaps"></div>'+notes(x,false)+button('Recall without cues '+arrow,"openLesson(lessonIndex,'Recall')",'primary full'),'home')
 practiceGaps(1)
}
function practiceGaps(level){
 document.querySelectorAll('.seg button').forEach((el,j)=>{el.classList.toggle('active',j===level-1);el.setAttribute('aria-pressed',j===level-1)})
 $('#gaps').innerHTML='<article class="paper">'+q().blocks.map((b,i)=>{
  let w=b.en.match(/\S+\s*/gu),str='',len=level===1?2:level===2?4:6
  for(let j=0;j<w.length;){
   let count=level===3?0:level===2?4:6
   str+=esc(w.slice(j,j+count).join(''));j+=count
   if(j<w.length){
    let seg=w.slice(j,j+len).join('')
    str+='<button class="gap" aria-label="Reveal phrase" data-j="'+i+'" data-from="'+j+'" data-n="'+len+'" onclick="uncover(this)">•••</button>'+(seg.endsWith(' ')?' ':'')
    j+=len
   }
  }
  return '<section class="paragraph"><div class="paraBar"><small>'+num(i+1)+' / '+num(q().blocks.length)+'</small>'+voice([b.id])+'</div><div class="prose">'+str+'</div></section>'
 }).join('')+'</article>'
}
function uncover(el){
 let {j,from,n}=el.dataset
 let words=q().blocks[+j].en.match(/\S+\s*/gu)
 let segment=document.createElement('span')
 segment.className='revealed';segment.textContent=words.slice(+from,+from+ +n).join('').trimEnd()
 el.replaceWith(segment)
}
function recallPaint(){
 let x=q(),blocks=x.blocks,all=shown.size===blocks.length
 $('#recall').innerHTML=`<p class="instruction">Give the entire answer aloud, including examples. Reveal the text to check your wording.</p>
 ${button('Practise with hidden phrases '+arrow,'guidedRecall()','outline full guidedLink')}
 <div class="tools">${button(lit===1?'Hide cues':'First words','lit=lit?0:1;recallPaint()','outline')}${button(all?'Hide all':'Reveal all','revealAll()','outline')}</div>
 <article class="paper">${blocks.map((b,j)=>`<section class="paragraph"><div class="paraBar"><small>PARAGRAPH ${num(j+1)}</small>${button(shown.has(j)?'Hide':'Reveal','revealPart('+j+')','plain')}</div>${shown.has(j)?'<p class="prose">'+esc(b.en)+'</p>'+voice([b.id]):lit?'<p class="prose">'+esc(b.en.split(/\s+/).slice(0,5).join(' '))+' …</p>':'<div class="masked" aria-label="Hidden"></div>'}</section>`).join('')}</article>
 ${notes(x,false)}
 ${all?'<p class="instruction">Self-assessment · Did you reproduce the full answer?</p><div class="tools">'+button('Review again',"assess(false)",'outline')+button('I recalled it',"assess(true)",'primary')+'</div>':button('Check against the original','revealAll()','primary full')}`
}
function revealPart(j){shown.has(j)?shown.delete(j):shown.add(j);recallPaint()}
function revealAll(){
 if(shown.size===q().blocks.length)shown.clear()
 else q().blocks.forEach((b,j)=>shown.add(j))
 recallPaint();window.scrollTo(0,0)
}
function assess(ok){grade(key(),ok?'oral':'again');openLesson(lessonIndex);notice(ok?'Marked as recalled · self-assessment':'Added to Review')}
function termRow(d){
 return `<button class="qrow termRow" onclick="termPage(${d.num-1})"><span class="no ${passed(d.id)?'ok':''}">${num(d.num)}</span><span class="title">${esc(d.title)}${status(d.id)?'<span class="meta">'+status(d.id)+'</span>':''}</span>${icon('right',17)}</button>`
}
function original(){
 let html=course.intro.map((v,j)=>j<2?'<h2>'+esc(v)+'</h2>':display(v)).join(''),prev=0
 Q.forEach(x=>{
  if(x.topic!==prev)html+='<h2>'+esc(x.theme)+'</h2>'
  prev=x.topic
  html+='<h3>'+esc(x.heading)+'</h3><b>'+esc(x.labels[1])+'</b>'+x.notes.map(u=>display(u[1])).join('')+'<b>'+esc(x.labels[0])+'</b>'+x.blocks.map(b=>display(b.en)).join('')
 })
 html+='<h2>'+course.termsTitle+'</h2>'+display(course.termsIntro)+course.headers.map((heads,i)=>originalTable([heads,...D.slice(i*25,i*25+25).map(d=>[d.num,d.title,d.ru,d.en])])).join('')
 paint('original',header('Questions','home()')+'<article id="source" lang="ru">'+html+'</article>','home')
}
const tokens=(s,strict)=>{
 const regex=strict?/\S+/gu:/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu
 return Array.from(s.matchAll(regex),m=>({i:m.index,s:m[0],v:strict?m[0]:m[0].toLowerCase().replace(/’/g,"'")}))
}
function compare(ref,value,strict){
 let a=tokens(ref,strict),b=tokens(value,strict),n=a.length,m=b.length
 if(!n||m>3000)return null
 let dp=Array.from({length:n+1},()=>new Uint16Array(m+1))
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=a[i-1].v===b[j-1].v?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1])
 let i=n,j=m
 while(i&&j){
  if(a[i-1].v===b[j-1].v){a[--i].ok=true;b[--j].ok=true}
  else if(dp[i-1][j]>=dp[i][j-1])i--
  else j--
 }
 function highlight(text,list){
  let start=0,s=''
  for(let t of list){
   s+=esc(text.slice(start,t.i))+(t.ok?esc(t.s):'<mark>'+esc(t.s)+'</mark>')
   start=t.i+t.s.length
  }
  return s+esc(text.slice(start))
 }
 let count=dp[n][m]
 return {n,m,count,correct:count===n&&count===m,source:highlight(ref,a),input:highlight(value,b)}
}
function noteRows(i){
 return Q[i].notes.flatMap(([n,t])=>Array.isArray(t)?t.slice(1).map((cells,j)=>({k:'r'+n+'_'+j,table:[t[0],cells],text:cells.join('　'),number:j+1})):
 [{k:'r'+n,text:t}])
}
function refFor(k){
 if(k.startsWith('q'))return Q[+k.slice(1)-1].blocks.map(b=>b.en).join('\n\n')
 if(k.startsWith('d'))return D[+k.slice(1)-1].en
 return noteRows(lessonIndex).find(n=>n.k===k).text
}
function writeScreen(k,i){
 let isQ=k[0]==='q',isD=k[0]==='d',d=isD?D[+k.slice(1)-1]:null
 if(!isD)lessonIndex=i
 if(isQ){db.last=i+1;db.recent='write';mode='Write'}
 startMark(k);save()
 testing={k,ref:refFor(k),assisted:!!db.draft[k]?.help}
 let bar=isQ?headLesson(i)+segment():isD?header('Terms','termPage('+(d.num-1)+')')+'<small>DEFINITION '+num(d.num)+'</small><h1>'+esc(d.title)+'</h1>':header('Notes','practiceNotes(lessonIndex,db.index["notes"+lessonIndex])')+'<h2>'+esc(q().title)+'</h2><p>Reproduce the original passage in Russian. For a table row, write all cells in order.</p>'
 let guide=isD?ru(d.ru):isQ?notes(q(),false):''
 paint('write',bar+`<div class="head compact"><strong>${isQ?'Full answer':isD?'Full definition':'Original passage'}</strong><span id="count"></span></div>
 <textarea dir="auto" lang="${isD||isQ?'en':'ru'}" id="answer" autocapitalize="off" autocomplete="off" spellcheck="false" autocorrect="off" rows="${isQ?10:6}" aria-label="Your answer" placeholder="Write from memory…" oninput="keepDraft()"></textarea>
 <div class="draftLine"><span id="savedText">Saved on this device</span>${button('Clear','clearDraft()','plain')}</div>
 <div class="tools">${button('Next words','cue()','outline')}${button('Check answer','checkWriting()','primary')}</div>
 <div id="cue"></div><div id="writingResult" role="status"></div>
 <p class="fine">${db.strict?'Exact spelling, capitalisation and punctuation. Whitespace is ignored.':'All words must match in order. Case and punctuation are ignored. Change this in Settings.'}</p>
 <div id="helpWrap">${guide}</div>`,isD?'terms':'home')
 $('#answer').value=db.draft[k]?.value||'';countDraft()
 $('#helpWrap details')?.addEventListener('toggle',e=>{if(e.target.open){testing.assisted=true;keepDraft()}})
}
function countDraft(){
 let n=tokens($('#answer').value,db.strict).length
 $('#count').textContent=n+' / '+tokens(testing.ref,db.strict).length+' words'
}
function keepDraft(){
 db.draft[testing.k]={value:$('#answer').value,help:testing.assisted}
 $('#writingResult').innerHTML='';$('#cue').innerHTML='';countDraft()
 save()
}
function clearDraft(){
 if($('#answer').value&&!confirm('Clear this draft? Your previous result will stay saved.'))return
 delete db.draft[testing.k];save();writeScreen(testing.k,lessonIndex)
}
function cue(){
 let a=tokens(testing.ref,db.strict),b=tokens($('#answer').value,db.strict)
 let i=0;while(i<a.length&&i<b.length&&a[i].v===b[i].v)i++
 if(i===a.length)return checkWriting()
 testing.assisted=true;keepDraft();save()
 $('#cue').innerHTML='<div class="hint">From word '+(i+1)+' · '+esc(testing.ref.slice(a[i].i,a[i+4]?.i||undefined))+'…</div>'
 $('#cue').scrollIntoView({block:'nearest'})
}
function checkWriting(){
 let value=$('#answer').value
 if(!value.trim()){notice('Write your answer first.');return}
 let t=testing,k=t.k,r=compare(t.ref,value,db.strict)
 if(!r){notice('Check the length of your answer.');return}
 let score=Math.floor(r.count*100/Math.max(r.n,r.m,1)),status=r.correct?t.assisted?'assisted':'exact':'again'
 if(!r.correct){t.assisted=true;db.draft[k]={value,help:true}}
 else delete db.draft[k]
 grade(k,status,score)
 let next=k[0]==='q'?nextLesson(lessonIndex):k[0]==='d'?button('Return to terms','terms()','outline full'):button('Next passage','nextNote()','outline full')
 $('#writingResult').innerHTML=`<article class="result ${r.correct?'success':''}"><small>${r.correct?t.assisted?'MATCH WITH HELP':'EXACT MATCH':'WORD COMPARISON'}</small><h2>${r.count} / ${r.n} in order</h2>
 ${r.correct?'<p>'+ (t.assisted?'Repeat without hints to confirm recall.':'Every word matches the source.')+'</p>':
 '<p>Highlighted in the original · '+(r.n-r.count)+' missing or out of order</p><div class="prose diff">'+r.source+'</div><p>In your answer · '+(r.m-r.count)+' extra or out of order</p><div class="prose diff mine">'+r.input+'</div>'}
 ${button('Start a fresh attempt','retryWriting()','primary full')}${next}</article>`
 $('#answer').blur();$('#writingResult').scrollIntoView({block:'start'})
}
function retryWriting(){delete db.draft[testing.k];save();writeScreen(testing.k,lessonIndex)}
function practiceNotes(i,j=0,open=false){
 let list=noteRows(i);if(j>=list.length)j=0
 lessonIndex=i;let item=list[j]
 db.last=i+1;db.recent='notes';db.index['notes'+i]=j;save()
 let trail=list.slice(Math.max(0,j-1),j).map(t=>t.table?originalTable(t.table):display(t.text)).join('')
 paint('note',header('Question '+num(i+1),'openLesson(lessonIndex)')+`<div class="eyebrow">RUSSIAN NOTES　/　${j+1} OF ${list.length}</div><h2>${esc(q().title)}</h2>
 ${meter(j+1,list.length)}
 ${j?details('Previous passage',trail):''}
 <article class="paper standalone"><small>${item.table?'TABLE · ROW '+item.number:'PASSAGE '+(j+1)}</small>${label(item.k)}
 ${open?'<div lang="ru">'+(item.table?originalTable(item.table):display(item.text))+'</div>':'<div class="masked"></div>'}
 ${button(open?'Hide':'Reveal original','practiceNotes(lessonIndex,'+j+','+!open+')','outline full')}</article>
 ${open?'<div class="tools">'+button('Review again','gradeNote(false)','outline')+button('I recalled it','gradeNote(true)','primary')+'</div>':''}
 ${button('Write from memory',"writeScreen('"+item.k+"',lessonIndex)",'outline full')}
 <div class="head">${button('Previous','practiceNotes(lessonIndex,'+(j-1)+')','plain',!j?'disabled':'')}${button(j+1===list.length?'Back to lesson':'Next '+arrow,'nextNote()','plain')}</div>`,'home')
}
function gradeNote(ok){let j=db.index['notes'+lessonIndex];grade(noteRows(lessonIndex)[j].k,ok?'oral':'again');nextNote()}
function nextNote(){let j=db.index['notes'+lessonIndex]+1;if(j>=noteRows(lessonIndex).length)return openLesson(lessonIndex);practiceNotes(lessonIndex,j)}
function terms(){
 let deck=db.deck,has=!!deck?.list.length
 paint('terms',`<div class="eyebrow">GLOSSARY　/　50 ENTRIES</div><h1>Terms</h1>
 <div class="studyBox"><small>FLASHCARDS</small><h2>${has?deck.list.length+' left in this set':'Recall the definitions'}</h2>
 <p>${totalGood(dkeys)} of 50 recalled</p>
 ${button((has?'Continue set':'Start flashcards')+arrow,has?'card()':'makeDeck(0)','ivory')}</div>
 <div class="tools">${button(icon('shuffle',16)+' Shuffle','makeDeck(1)','outline')}${button('Reverse cards','makeDeck(2)','outline')}</div>
 <div class="head"><h2>All terms</h2>${button('From the start','makeDeck(0)','plain')}</div>
 <input type="search" placeholder="Find a term" aria-label="Find a term" oninput="filterTerms(this.value)">
 <div class="list" id="termList"></div>`,'terms')
 filterTerms('')
}
function filterTerms(text){
 $('#termList').innerHTML=D.filter(x=>(x.title+' '+x.ru+' '+x.en).toLowerCase().includes(text.trim().toLowerCase())).map(x=>termRow(x)).join('')||'<p>No results</p>'
}
function termPage(i){
 let x=D[i],related=Q.map((q,j)=>termNumbers[j].includes(i+1)?row(j):'').join('')
 paint('term',header('Terms','terms()',pinButton(x.id))+`<div class="eyebrow">TERM ${num(x.num)} OF 50 ${label(x.id)}</div><h1>${esc(x.title)}</h1>
 <article class="paper standalone"><div class="paraBar"><small>DEFINITION</small>${voice([x.id])}</div>${display(x.en)}${ru(x.ru)}</article>
 ${button('Write the definition '+arrow,"writeScreen('"+x.id+"',lessonIndex)",'primary full')}
 <div class="head">${button('Previous','termPage('+(i-1)+')','plain',i===0?'disabled':'')}${button('Next term '+arrow,'termPage('+(i+1)+')','plain',i===49?'disabled':'')}</div>
 <h2>Related questions</h2><div class="list">${related}</div>`,'terms')
}
function makeDeck(type,i){
 if(db.deck?.list.length&&!confirm('Replace the current card queue? Your progress will stay saved.'))return
 let list=type===3?[...termNumbers[i]]:type===4?D.filter(d=>due(d.id)).map(x=>x.num):D.map(x=>x.num)
 if(type===1)for(let k=list.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[list[k],list[j]]=[list[j],list[k]]}
 db.deck={list,reverse:type===2,all:list.length,from:type===3?i:null};save();card()
}
function maskedDefinition(d){
 let candidates=d.title.split(/ \/ |[()]/).filter(t=>t.trim()).map(t=>t.trim())
 if(d.num===26)candidates.push('blending','telescoping')
 if(d.num===12)candidates.push('loan words','borrowings')
 if(d.num===20)candidates.push('word-building')
 let expr=new RegExp(candidates.join('|'),'gi')
 return '<p class="prose">'+esc(d.en).replace(expr,'<span class="blank">•••</span>')+'</p>'
}
function card(side=false){
 let deck=db.deck;cardSide=side
 if(!deck?.list.length)return terms()
 let d=D[deck.list[0]-1],rev=deck.reverse
 paint('card',header('Terms','terms()',pinButton(d.id))+`
 <div class="head compact"><small>${rev?'RECALL THE TERM':'RECALL THE DEFINITION'}</small><strong>${deck.list.length} left</strong></div>${meter(deck.all-deck.list.length,deck.all)}
 <article class="flash"><small>TERM ${num(d.num)}</small>
 ${rev?(side?display(d.en):maskedDefinition(d)):'<h1>'+esc(d.title)+'</h1>'}
 ${side?'<hr>'+(rev?'<h2>'+esc(d.title)+'</h2>':display(d.en))+voice([d.id]):'<p class="instruction">Say the '+(rev?'term':'full definition')+' from memory.</p>'}
 ${ru(d.ru)}</article>
 ${side?'<div class="tools">'+button(icon('repeat',17)+' Again','judgeCard(false)','outline')+button(check+' I know it','judgeCard(true)','primary')+'</div>':button('Reveal '+(rev?'term':'definition')+arrow,'revealCard(this)','primary full')}
 ${deck.from!=null?button('Back to question '+num(deck.from+1),'openLesson('+deck.from+')','plain endLink'):''}`,'terms')
}
function judgeCard(ok){
 let d=db.deck;if(page!=='card'||!cardSide)return
 let n=d.list.shift()
 if(!ok)d.list.splice(3,0,n)
 grade('d'+n,ok?'oral':'again')
 if(d.list.length)return card()
 paint('finished',header('Terms','terms()')+'<h1>Set complete</h1><p>You reviewed '+d.all+' terms.</p>'+button('All terms','terms()','primary full')+(d.from!=null?button('Return to lesson','openLesson('+d.from+')','outline full'):''),'terms')
}
const due=k=>mark(k).due!=null&&mark(k).due<=Date.now()
function review(filter='due'){
 focusSet=filter
 let keys=[...qkeys,...dkeys,...Q.flatMap((x,i)=>noteRows(i).map(n=>n.k))]
 let match=k=>filter==='saved'?db.pins[k]:filter==='drafts'?db.draft[k]:filter==='all'?!!mark(k).status:due(k)
 let qs=Q.map((q,i)=>match('q'+q.num)?row(i,filter==='drafts'?"writeScreen('q"+q.num+"',"+i+")":''):'').join('')
 let ds=D.filter(d=>match(d.id)).map(d=>filter!=='drafts'?termRow(d):button(esc(d.title),"writeScreen('"+d.id+"',lessonIndex)",'outline full')).join('')
 let notesList=Q.map((q,i)=>noteRows(i).map((n,j)=>match(n.k)?button('Question '+q.num+' · Passage '+(j+1)+arrow,'practiceNotes('+i+','+j+')','outline full'):'').join('')).join('')
 paint('review',`<div class="eyebrow">STUDY RECORD</div><h1>Review</h1>
 <div class="totals">${[[qkeys,'Questions'],[dkeys,'Terms']].map(([a,name])=>'<div><small>'+name+'</small><h2>'+totalGood(a)+' / '+a.length+'</h2>'+meter(totalGood(a),a.length)+'<p>'+a.filter(k=>mark(k).status==='exact').length+' exact in writing</p></div>').join('')}</div>
 <p class="fine">Oral recall is self-assessed. Written answers are checked against the document. Review intervals are 1, 3, 7, 14 and 30 days.</p>
 <div class="seg">${['due','saved','drafts','all'].map((v,i)=>control(['Due','Saved','Drafts','History'][i],"review('"+v+"')",filter===v)).join('')}</div>
 ${qs?'<h2>Questions</h2><div class="list">'+qs+'</div>':''}${ds?'<div class="head"><h2>Terms</h2>'+(filter==='due'?button('Review cards','makeDeck(4)','plain'):'')+'</div><div class="list">'+ds+'</div>':''}
 ${notesList?'<h2>Notes</h2>'+notesList:''}
 ${!keys.some(match)?'<p class="instruction">'+(filter==='due'?'Nothing is due yet.':'No entries yet.')+'</p>':''}`,'review')
}
function settings(){
 paint('settings',`<div class="eyebrow">LEXI　/　4.0</div><h1>Settings</h1>
 <article class="paper standalone"><h3>Reading size</h3><div class="seg">${[16,18,21].map(x=>control(x+' px','setting(0,'+x+')',db.font===x)).join('')}</div>
 <div class="prose">${esc(Q[0].blocks[0].en)}</div>
 <h3>Audio speed</h3><div class="seg">${[.8,1,1.15].map(x=>control(x+'×','setting(1,'+x+')',db.rate===x)).join('')}</div>
 <p class="fine">Offline synthetic speech. Pronunciation of names, stress marks and phonetic symbols may vary. Use the printed text as your reference.</p>
 <h3>Written recall</h3><div class="seg">${control('Words','setting(2,false)',!db.strict)}${control('Strict','setting(2,true)',db.strict)}</div>
 <p class="fine">Words checks every word in order. Strict also checks case and punctuation. Both ignore differences in spacing.</p></article>
 <article class="paper standalone"><h3>Daily reminder</h3><div id="clock"></div></article>
 ${button('Original notes '+arrow,'original()','outline full')}`,'settings')
 updateReminder()
}
function setting(index,value){
 let y=scrollY;db[['font','rate','strict'][index]]=value;save();settings();window.scrollTo(0,y)
}
function updateReminder(){
 if(!$('#clock'))return
 if(!dev?.time){$('#clock').textContent='Available on Android.';return}
 const t=dev.time(),m=t<0?1080:t
 $('#clock').innerHTML='<p class="fine">'+(t<0?'Off':'Scheduled for '+num(m/60|0)+':'+num(m%60))+'</p><div class="tools"><input type="time" aria-label="Reminder time" id="when" value="'+num(m/60|0)+':'+num(m%60)+'">'+button(t<0?'Enable':'Save time','setClock()','primary')+'</div>'+(t>=0?button('Turn off','dev.change(-1)','plain endLink'):'')+(!dev.allowed()?button('Allow notifications in Android','dev.settings()','outline full'):'')
}
function setClock(){
 if(!$('#when').value)return
 let [h,m]=$('#when').value.split(':').map(Number)
 dev.change(h*60+m)
}
function backToMap(){
 if(page==='home')return false
 if(page==='guided'){openLesson(lessonIndex,'Recall');return true}
 if(page==='note'||page==='write'&&testing.k[0]==='q')openLesson(lessonIndex)
 else if(page==='write'&&testing.k[0]==='r')practiceNotes(lessonIndex,db.index['notes'+lessonIndex])
 else if(page==='write')termPage(+testing.k.slice(1)-1)
 else if(['card','finished','term'].includes(page))terms()
 else home()
 return true
}
window.addEventListener('pagehide',save)
home()
