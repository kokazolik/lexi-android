from pathlib import Path
import json
src=lambda name:Path('source/'+name).read_text()
s=src('base.js')
def edit(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
edit('function grade(k,status,score){','''function grade(k,status,score){
 let credit=addCredit(k,status)
 showCredit41(credit)
 if(status==='again')sound41('missed',.42)
 if(credit&&page!=='write')sound41(itemKey(db.lexi.wear,9)||'correct',.56)
 if(credit&&page==='write')sound41(itemKey(db.lexi.wear,9)||'correct',.65)
''')
edit("['terms','stack','Terms'],['review'","['terms','stack','Terms'],...(db.lexi.classic?[]:[['profile','fox','Lexi']]),['review'")
edit('button(icon(i,21)+n,key', '''button((i==='fox'?'<img src="fox.svg" alt="">':icon(i,21))+n,key''')
edit("pane=tab;nav();root.innerHTML=content","pane=tab;nav();root.dataset.page=page;root.innerHTML=content")
edit("paint('home',`<div class=\"mast\">","paint('home',(db.lexi.classic?`<div class=\"mast\">")
edit(' <h1 class="mainTitle">Lexicology</h1>', ''' `:lexMast())+`<h1 class="mainTitle">Lexicology</h1>''')
edit('<div class="hero"><img src="book.svg" alt=""><div>', '''<div class="hero">${db.lexi.classic?'<img src="book.svg" alt="">':''}<div>''')
edit("+'Open lesson')","+'Open lesson')") if False else None
edit("'resumeLast()','ivory')}</div></div>","'resumeLast()','ivory')}</div>${db.lexi.classic?'':readingFox()}</div>")
edit('<strong>Full answer</strong>', '''<strong class="lessonMarker">${littleLex('','subtleFox')}Full answer</strong>''')
edit('<article class="flash"><small>TERM ${num(d.num)}</small>', '''<article class="flash" tabindex="-1" aria-label="${side?'Answer':'Prompt'}"><div class="cardID"><small>TERM ${num(d.num)}</small>${littleLex(side?'happy':'','cardFox')}</div>''')
edit('<div class="studyBox"><small>FLASHCARDS', '''<div class="studyBox">${littleLex('','topicFox')}<small>FLASHCARDS''')
edit('class="result ${r.correct?\'success\':\'\'}"><small>', '''class="result ${r.correct?'success':''}">${littleLex(r.correct?'happy':'oops','resultFox')}<small>''')
edit("+'<h1>Set complete</h1>", "+littleLex('happy','finishFox')+'<h1>Set complete</h1>")
edit('LEXI　/　4.0','LEXI　/　4.4.1')
edit('<h1>Settings</h1>', '''<h1>Settings</h1>${settingPanel()}
 ${dev?.checkUpdates?'<article class="paper standalone"><h3>App updates</h3>'+button('Check for updates','dev.checkUpdates()','outline full')+'</article>':''}''')
edit("function openLesson(i,view='Read'){","function openLesson(i,view='Read'){")
edit("\nhome()\n", "\n"+src('art.js')+src('companion.js')+"\nsetupLexi();home()\n")
app = s + src("update.js")
style = src('base.css') + src('actor.css') + src('style.css')

course = json.dumps(json.loads(src('course.json')), ensure_ascii=False, separators=(',', ':')).replace('<', chr(92) + 'u003c')
page = src('page.html').replace('/*STYLES*/', style).replace('/*COURSE*/', course).replace('/*APP*/', app)
Path('assets/index.html').write_text(page)
