const day41=()=>{let n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000}
function setupLexi(){
 if(!db.lexi){
  let older={},sound={}
  try{older=JSON.parse(dev?.priorProfile?.()||'{}').g||JSON.parse(localStorage.fox1||'{}')}catch{}
  try{sound=JSON.parse(localStorage.lexiAudio||'{}')}catch{}
  const bag=older.purse||{}
  let history=Object.entries(db.marks).filter(([k,m])=>passed(k))
  let p=db.lexi={wear:bag.wear||{},owned:bag.owned||{},balance:bag.balance??older.xp??0,xp:older.xp||0,days:older.days||0,last:older.last||0,ledger:{},quiet:sound.enabled===false||sound.keys===false,volume:sound.level??45,calm:localStorage.motionMode==='calm'||matchMedia('(prefers-reduced-motion: reduce)').matches}
  for(let k of Object.keys(p.wear))if(p.wear[k])p.owned[k]=true
  for(let [k,m] of history.sort((a,b)=>a[1].when-b[1].when)){
   let then=new Date(m.when||Date.now())
   addCredit(k,m.status,Date.UTC(then.getFullYear(),then.getMonth(),then.getDate())/86400000)
  }
  save()
 }
 applyLook()
}
function applyLook(){
 document.body.classList.toggle('lexiUI',!db.lexi.classic)
 document.body.classList.toggle('quietUI',!!db.lexi.calm)
}
const xp41=(k,status)=>k[0]==='q'?(status==='exact'?50:30):k[0]==='d'?(status==='exact'?15:10):5
function addCredit(k,status,day=day41()){
 let p=db.lexi
 if(!['exact','oral'].includes(status))return 0
 if(day>p.last){p.days=day===p.last+1?p.days+1:1;p.last=day}
 if(day!==day41()){let x=xp41(k,status);p.xp+=x;p.balance+=x;return x}
 if(p.ledger.date!==day)p.ledger={date:day}
 let n=Math.max(0,xp41(k,status)-(p.ledger[k]||0))
 p.xp+=n;p.balance+=n;p.ledger[k]=(p.ledger[k]||0)+n;return n
}
const streak41=()=>day41()-db.lexi.last<=1?db.lexi.days:0
let sfxTag=0
function sound41(name,gain=1,force=false){
 sfxTag++
 let p=db.lexi
 if(!dev?.sound||p.classic||(!force&&(p.quiet||audio))||!p.volume)return
 dev.sound(name,Math.round(p.volume*gain),100)
}
document.addEventListener('click',ev=>{
 let el=ev.target.closest('button,summary')
 if(!el||el.disabled||el.classList.contains('voice')||el.closest('.prefs41'))return
 let stamp=sfxTag
 setTimeout(()=>{if(sfxTag===stamp)sound41(el.closest('nav')?'nav':el.matches('summary')||el.classList.contains('gap')?'flip':'tap',.62)},0)
},true)
function animate41(el){
 if(!el||db.lexi.calm)return
 el.classList.remove('happy')
 void el.offsetWidth
 el.classList.add('happy')
 sound41('pair',.52)
 setTimeout(()=>el.classList.remove('happy'),1100)
}
document.addEventListener('pointerdown',ev=>{
 let p=db.lexi,k=itemKey(p.wear,7)
 if(p.calm||p.classic||!k||!ev.target.closest('button'))return
 let dot=document.createElement('span')
 dot.className='touchStar'
 dot.textContent=k==='glow'?'✦':data[k][0]
 dot.style.left=ev.clientX+'px';dot.style.top=ev.clientY+'px';dot.style.color=k==='glow'?'#9265ef':'#'+data[k][1]
 document.body.append(dot);setTimeout(()=>dot.remove(),650)
})
const sparkLogo='<svg viewBox="0 0 24 24" fill="#ffc334" width="17" height="19" aria-hidden="true"><path stroke="#e99108" stroke-linejoin="round" stroke-width="1.5" d="M12 2L3 14h8l-1 8 11-13h-8l3-7Z"/></svg>'
const flameLogo='<svg viewBox="0 0 24 24" width="18" height="19" aria-hidden="true"><path fill="#fa6a31" d="M11 1Q18 7 15 11Q18 10 18 7C25 17 18 23 12 23C4 23 1 16 6 9Q6 13 9 13Q7 7 11 1"/><path fill="#ffc02d" d="M10 22Q4 19 11 13Q11 17 13 16Q15 14 14 12Q20 21 10 22"/></svg>'
const book41=`<svg viewBox="0 0 160 60" aria-hidden="true" class="openBook"><path fill="#382175" d="M5 26H155L158 51L89 56Q80 62 70 56L2 50Z"/><path fill="#e69f36" d="M9 22L151 21L154 48L86 53Q80 58 74 53L6 47Z"/><path fill="#ece0c1" d="M14 16L146 16L151 45L80 51L10 44Z"/><path fill="#fffdf4" d="M18 10Q54 6 80 21L80 49Q57 37 10 41Z"/><path fill="#fff0d6" d="M143 10Q108 6 80 21V49Q103 39 150 41Z"/><path stroke="#cfb49f" stroke-linecap="round" stroke-width="1.6" fill="none" d="M23 18Q44 15 69 23M21 24Q44 21 69 29M20 30Q44 27 57 32M92 24Q115 16 137 19M92 30Q115 22 136 25M92 36Q115 28 126 30"/><path d="M118 33L129 32L134 55L127 52L122 57Z" fill="#fe7161"/></svg>`
const window41=`<svg class="studyWindow" viewBox="0 0 210 235" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs>
 <linearGradient id="glass41" x2="0" y2="1"><stop stop-color="#846aff"/><stop offset=".46" stop-color="#efa2d5"/><stop offset=".8" stop-color="#ffd495"/></linearGradient>
 <clipPath id="arch41"><path d="M49 202V94a73 73 0 0 1 146 0V202Z"/></clipPath>
 </defs>
 <path d="M41 204V94a81 81 0 0 1 162 0V204Z" fill="#372284" stroke="#a795fd" stroke-width="2"/>
 <g clip-path="url(#arch41)">
 <path d="M0 0H210V219H0Z" fill="url(#glass41)"/>
 <circle cx="142" cy="69" r="34" fill="#ffdeb3" opacity=".28"/><circle cx="142" cy="69" r="25" fill="#fff0b5"/>
 <path d="M165 76q7-11 20-6q9-22 26-9v17H158M43 90q16-10 23-6q13-19 26 0q18-1 20 9H43" fill="#ffe1df" opacity=".82"/>
 <path fill="#916cbe" d="M35 126L54 126V106L65 94L75 106V141H126V123H159V103H165V82L169 69L173 82V103H179V120H186V110H205V220H40Z"/>
 <path stroke="#6846af" fill="none" stroke-width="5" d="M122 18V164M45 95H203"/>
 <path fill="#fff4cc" d="M73 56l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM98 42l1 3 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
 </g>
 <path d="M0 194H210V235H0Z" fill="#43309c"/><path d="M0 194H210V207H0Z" fill="#ab87e8"/>
 <path d="M0 207H210" stroke="#7353bd" stroke-width="4"/>
 <g transform="translate(167 170)"><rect width="61" height="24" rx="4" fill="#5633b1"/><rect x="4" y="4" width="58" height="15" rx="3" fill="#ffe2c5"/><rect x="8" y="-19" width="56" height="19" rx="4" fill="#31aeab"/><rect x="12" y="-15" width="53" height="11" rx="3" fill="#fff1d2"/></g>
 </svg>`
function readingFox(){
 return '<span class="windowZone">'+window41+weatherArt(itemKey(db.lexi.wear,8))+'</span><button aria-label="Lexi" class="reader" onclick="animate41(this)">'+dressed() +book41+buddyIcon(itemKey(db.lexi.wear,6))+'</button>'
}
function lexMast(){
 return `<div class="mast"><button class="brand41" onclick="profile()"><img src="fox.svg" alt="">Лекси</button><button class="xp41" aria-label="Lexi profile and rewards" onclick="profile()">${sparkLogo}${db.lexi.xp} XP <i></i>${flameLogo}${streak41()}</button>${button(icon('search',21),'searchPage()','plain searchIcon','aria-label="Search the notes"')}</div>`
}
function littleLex(mood='',size=''){
 return db.lexi.classic?'':'<span aria-hidden="true" class="littleLex '+size+'">'+dressed(mood)+'</span>'
}
function settingPanel(){
 let p=db.lexi
 return `<article class="paper standalone prefs41"><h3>Appearance</h3>
 <div class="seg">${control('Lexi',"pref41('classic',false)",!p.classic)}${control('Classic',"pref41('classic',true)",p.classic)}</div>
 ${p.classic?'':'<h3>Motion</h3><div class="seg">'+control('Animated',"pref41(\'calm\',false)",!p.calm)+control('Still',"pref41(\'calm\',true)",p.calm)+'</div><h3>Button sounds</h3><div class="seg">'+control('On',"pref41(\'quiet\',false)",!p.quiet)+control('Off',"pref41(\'quiet\',true)",p.quiet)+'</div>'+(!p.quiet?'<input aria-label="Effects volume" type="range" min="0" max="100" step="5" value="'+p.volume+'" onchange="db.lexi.volume=+this.value;save();sound41(\'pick\',.8)">':'')}${p.classic?'':button('Customise Lexi '+arrow,'profile()','outline full')}</article>`
}
function pref41(k,v){
 let y=scrollY;db.lexi[k]=v;save();applyLook();settings();window.scrollTo(0,y)
 if(k==='quiet'&&!v)sound41('correct',.65)
}
let filter41=2,owned41=false,trying=-1
function profile(){
 trying=-1
 paint('profile',header('Questions','home()')+'<div id="look"></div><div id="wardrobe"></div>','profile')
 paintWardrobe()
}
function styles41(i){
 const p=db.lexi,key=stock[i][0],gear={...p.wear}
 return put(gear,key,!gear[key])
}
function paintWardrobe(){
 const p=db.lexi,i=trying,trial=i>=0,key=trial?stock[i][0]:'',gear=trial?styles41(i):p.wear
 let has=!!p.owned[key],active=p.wear[key],cash=p.balance
 $('#look').innerHTML=`<div class="portrait">${weatherArt(itemKey(gear,8))}<div class="stats41"><h1>Лекси</h1><p>${sparkLogo} ${p.xp} XP</p><p>${flameLogo} ${streak41()} days</p><p><i class="token41"></i> ${cash}</p></div><div class="fullFox">${dressed('',-1,gear)}${buddyIcon(itemKey(gear,6))}</div></div>
 ${trial?`<div class="try41"><b>${esc(stock[i][1])}</b><div class="tools">${button('Cancel','trying=-1;paintWardrobe()','outline')}${button(has?active?'Remove':'Use':'Buy · '+stock[i][2],'choose41()','primary',!has&&stock[i][2]>cash?'disabled':'')}</div>${!has&&stock[i][2]>cash?'<p class="fine">Earn '+(stock[i][2]-cash)+' more coins to unlock.</p>':''}</div>`:''}`
 const headings=['','','Hats','Glasses','Clothes','Fur','Companions','Touch effects','Backgrounds','Sounds']
 let goods=stock.map(([k,n,cost],index)=>{
  if(cat[k]!==filter41||owned41&&!p.owned[k])return ''
  let art=''
  if(filter41<=5)art=dressed('',-1,put({},k))
  if(filter41===6)art=buddyIcon(k)
  if(filter41===7)art='<b style="color:#'+(data[k]?.[1]||'865cec')+'">'+(data[k]?.[0]||'✦')+'</b>'
  if(filter41===8)art='<span class="swatch">'+weatherArt(k)+'</span>'
  if(filter41===9)art='<b style="color:#'+data[k][0]+'">♫</b>'
  return button('<span class="lookArt">'+art+'</span><span lang="ru">'+esc(n)+'</span><small>'+(p.wear[k]?'✓ On':p.owned[k]?'Owned':'<i class="token41"></i> '+cost)+'</small>','preview41('+index+')','lookItem '+(index===i?'chosen41':''))
 }).join('')
 $('#wardrobe').innerHTML=`<div class="seg">${control('Collection','owned41=false;trying=-1;paintWardrobe()',!owned41)}${control('Owned','owned41=true;trying=-1;paintWardrobe()',owned41)}</div>
 <select aria-label="Customisation category" onchange="filter41=+this.value;trying=-1;paintWardrobe()">${headings.map((h,j)=>!h?'':'<option value="'+j+'" '+(j===filter41?'selected':'')+'>'+h+'</option>').join('')}</select>
 <div class="goods41">${goods}</div>${goods?'':'<p class="fine">No items in this category yet.</p>'}
 ${details('Study rewards','<p>Recall a question for 30 XP or write it exactly for 50. Definitions earn 10 or 15 XP. A passage from the notes earns 5 XP. Only the highest result for each item counts each day. Every XP adds one coin.</p><p>Coins are only used for customisation. All course materials are available from the start.</p>')}`
}
function preview41(n){
 trying=n;paintWardrobe();window.scrollTo(0,0)
 let k=stock[n][0]
 if(cat[k]===9)sound41(k,.8,true)
 if(cat[k]===7)notice((data[k]?.[0]||'✦')+'  '+stock[n][1])
}
function choose41(){
 if(trying<0)return
 let p=db.lexi,[k,name,cost]=stock[trying]
 if(!p.owned[k]){
  if(cost>p.balance)return
  p.balance-=cost;p.owned[k]=true;sound41('purchase',.7)
 }else sound41('saved',.6)
 p.wear=styles41(trying);trying=-1;save();paintWardrobe()
}
function showCredit41(n){
 if(!n||db.lexi.classic)return
 document.querySelector('.earned41')?.remove()
 const tag=document.createElement('span')
 tag.className='earned41'
 tag.innerHTML=sparkLogo+'+'+n+' XP <i class="token41"></i>+'+n
 document.body.append(tag)
 setTimeout(()=>tag.remove(),1350)
}
