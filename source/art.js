const foxDrawing=`<svg viewBox="0 0 220 204" class="lex" aria-hidden="true">
<ellipse class="shadowFox" cx="105" cy="188" rx="68" ry="10" fill="#281345" opacity=".22"/>
<g class="hop"><g class="tailFox"><path fill="#d94a1e" d="M111 156Q154 161 164 112L199 114Q214 191 119 177Z"/><path fill="#ff8834" d="M127 161Q161 145 164 111L197 106Q211 175 127 171Z"/><path fill="#ffefd7" d="M159 128Q158 102 190 82Q188 97 202 108L207 134L187 127L180 137Z"/><path d="M168 114Q176 93 190 82Q186 109 197 119Z" fill="#fffdf3"/></g>
<rect x="61" y="115" width="87" height="70" rx="34" fill="#fc752f"/><ellipse cx="104" cy="155" rx="26" ry="23" fill="#fff4dd"/>
<path stroke="#672738" stroke-width="16" stroke-linecap="round" class="legA" d="M77 181h8"/><path class="legB" d="M123 181h8"/>
<g stroke="#db5121" stroke-width="19" stroke-linecap="round"><path class="pawL" d="M67 139l-14 17"/><path class="pawR" d="M141 139l14 17"/></g>
<path class="scarf" d="M74 126L31 157L57 156L59 168L91 126" fill="#06a599"/><rect x="56" y="111" width="97" height="28" rx="14" fill="#00b6a8"/><rect x="57" y="111" width="95" height="22" rx="11" fill="#38e6c6"/>
<g class="headFox">
<g class="earL"><path fill="#ff9e38" d="M37 85Q16 3 48 30L86 58Z"/><path fill="#b84135" d="M44 76L39 39Q51 44 69 62Z"/></g>
<g class="earR"><path fill="#ff9e38" d="M171 85Q192 3 160 30L122 58Z"/><path fill="#b84135" d="M164 76L169 39Q157 44 139 62Z"/></g>
<path fill="#f46a28" d="M38 73Q102 27 170 73L187 105Q173 134 104 134Q35 134 21 105Z"/>
<path fill="#ff9032" d="M38 73Q102 27 170 73L187 105Q155 130 104 127Q53 130 21 105Z"/>
<path fill="#ffb143" d="M55 64Q100 43 148 61Q102 50 55 64"/>
<path fill="#fff5de" d="M21 105Q54 82 104 110Q154 82 187 105Q160 135 104 131Q48 135 21 105Z"/>
<path stroke="#ff9d89" stroke-width="8" stroke-linecap="round" d="M49 105h10m90 0h10"/>
<g class="gaze"><g class="blink" fill="#39203c"><ellipse cx="70" cy="86" rx="9" ry="12"/><ellipse cx="138" cy="86" rx="9" ry="12"/><path d="M67 82h1m67 0h1" stroke="white" stroke-width="6" stroke-linecap="round"/></g></g>
<g class="yip"><path d="M60 88q10-16 20 0m48 0q10-16 20 0" fill="none" stroke="#43213a" stroke-width="6" stroke-linecap="round"/><path fill="#55243c" d="M90 110h28q-14 32-28 0"/><path d="M97 121q7-7 14 0-7 8-14 0" fill="#ff8792"/></g>
<path fill="#39203c" d="M95 99Q104 94 113 99Q104 115 95 99Z"/>
<path class="smile" d="M94 111q10 10 20 0" stroke="#40213c" fill="none" stroke-width="3.5" stroke-linecap="round"/>
<circle class="surprise" cx="104" cy="117" r="5" fill="#412039"/>
</g></g></svg>`
const stock=[
 ['hint','Подсказка',30],
 ['hat','Корона',100],
 ['glow','Радужный след',150],
 ['cape','Плащ звездочёта',250],
 ['freeze','Заморозка серии',300],
 ['sky','Северное сияние',500],
 ['buddy','Дракончик Мятка',1000],
 ['moon','Лунный лис',2000]
]
const groups=['Все категории','Помощь','Головные уборы','Очки','Одежда','Облики','Питомцы','Следы','Фоны','Звуки']
const about=[]
const cat={hint:1,freeze:1,hat:2,cape:4,moon:5,buddy:6,glow:7,sky:8},data={}
function addItems(prefix,g,items){
 items.forEach(([title,cost,...d],i)=>{let key=prefix+i;cat[key]=g;data[key]=d;stock.push([key,title,cost,about[g]])})
}
const color=x=>x.startsWith('#')?x:'#'+x
function P(d,f,s='',w=4){return '<path d="'+d+'" fill="'+(f?color(f):'none')+'" '+(s?'stroke="'+color(s)+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"':'')+'/>'}
function O(x,y,r,f,s='',w=4){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(f?color(f):'none')+'" '+(s?'stroke="'+color(s)+'" stroke-width="'+w+'"':'')+'/>'}
function textIcon(x,y,z,f,s){return '<text x="'+x+'" y="'+y+'" font-size="'+z+'" font-weight="900" text-anchor="middle" fill="'+color(f)+'">'+s+'</text>'}
const mirrored=x=>x+'<g transform="translate(208 0) scale(-1 1)">'+x+'</g>'
addItems('cap',2,[
 ['Ягодный берет',70,P('M46 41Q43 8 103 12Q147 7 162 25Q150 51 59 56Z','d82f68')+O(96,10,7,'ba1a54')+P('M61 52L147 43',0,'94234f',10)],
 ['Зелёный козырёк',80,P('M55 56Q61 10 104 11Q148 11 151 52Z','16b797')+P('M55 48L149 44Q176 48 185 60H101Z','097573')+textIcon(103,42,26,'fffdd2','L')],
 ['Бант в горошек',65,P('M102 39Q46 -9 58 51Q61 72 102 39Q154 76 149 29Q148 3 102 39','fa4182')+O(104,40,13,'c42160')+mirrored(O(74,31,5,'fffdee')+O(80,48,4,'fffdee'))],
 ['Поварской колпак',95,P('M64 54L59 32C24 19 67 -8 81 11Q102 -13 128 11C163 -3 178 23 149 35L143 55Z','fffdf4','c5bfe2')+P('M64 42H144',0,'dcd5e6',7)],
 ['Ковбой',125,P('M56 50L66 8Q104 28 142 8L151 50Z','b95c25')+P('M59 38H148',0,'643042',10)+P('M25 35Q95 57 184 35Q132 86 25 35','e59441')+textIcon(104,49,26,'fff479','★')],
 ['Панды',105,P('M51 58Q53 10 104 10T157 58Z','fffafa')+mirrored(O(63,21,18,'332946')+O(82,39,9,'332946')+O(80,37,3,'ffffff'))+O(104,48,5,'332946')],
 ['Викинг',170,mirrored(P('M69 53Q22 52 19 0Q35 26 74 25','ffefc2'))+P('M54 57Q59 7 104 8Q149 7 154 57','7386aa')+P('M104 9V48M50 54H158',0,'ffc147',11)],
 ['Розовый пончик',135,O(104,31,34,'cc7433')+O(104,28,30,'ff93c2')+O(104,28,12,'733859')+P('M85 17l4 4M117 12l5 4M93 43l5 4M121 35l4-3',0,'fff296',5)],
 ['Цветочная поляна',90,Array.from({length:5},(_,i)=>O(48+i*28,49-Math.sin(i*.78)*13,16,['fb7398','fffada','cfa2ff'][i%3])+O(48+i*28,49-Math.sin(i*.78)*13,7,'ffb016')).join('')],
 ['Пират',180,P('M32 58L43 25Q75 43 79 15Q104 -6 129 15Q137 39 166 25L176 58Z','2c2547','ebb959')+textIcon(104,48,37,'ffffff','☠')],
 ['Рожки оленя',145,mirrored(P('M70 56Q41 35 48 3M49 32L26 18M49 21L65 8',0,'8a442a',10)+O(72,49,10,'eb3555'))],
 ['Космонавт',300,O(104,87,87,'86dfff22','d9f7ff',9)+P('M38 61Q47 30 80 21',0,'ffffff',9)+mirrored(O(19,81,12,'796cd4'))],
 ['Вишенки',95,P('M66 46L106 7 123 49M107 7Q139 -2 142 21Z','3eb36a','1c9963',5)+O(67,44,18,'c42649')+O(121,46,16,'fb4060')+O(62,38,5,'fff0ed')+O(116,40,4,'fff0ed')],
 ['Самурай',310,P('M45 58Q51 11 104 19Q159 10 164 58Z','20234d')+P('M40 1Q104 81 168 1Q104 115 40 1','ffce51')+O(104,43,12,'c42852')],
 ['Наушники',140,P('M22 84C21 -26 187 -26 186 84',0,'443381',12)+mirrored(P('M34 59Q2 59 7 98L32 108Z','7866ff','382665')+O(19,83,8,'29dfec'))],
 ['Праздничный конус',115,P('M66 54L109 0 145 54Z','8656db')+O(109,7,9,'fdfa70')+P('M86 32L120 22M74 48L129 34',0,'ff85ba',7)]
])
addItems('lens',3,[
 ['Профессор',75,'432044','ffffff12',0],['Пиксель',115,'281e46','1f1b3c',1],['Сердечки',120,'d52468','ff609f66',2],['Звёзды диско',165,'fcaf25','ffd45166',3],['Кошачий глаз',105,'873567','ee71c866',4],['Монокль',95,'955524','fff6cf33',5],['Авиатор',140,'c58324','5869a1aa',6],['Шестиугольники',110,'1e897a','88ffec44',7],['Кибервизор',220,'4a259d','5febff99',8],['Кино 3D',145,'ffffff','ef3477aa',9],['Маска героя',175,'213053','223358',10],['Подмигивание',85,'543147','301c45',11]
])
function glasses([s,f,i]){
 let d=['','M42 70H98V92H90V104H52V96H42Z','M70 111C13 71 59 52 70 72C85 49 126 78 70 111','M70 54L80 74 103 77 86 93 90 114 70 103 48 114 53 92 37 77 60 74Z','M97 81Q58 67 34 61Q57 125 91 97Z','','M39 79Q41 64 94 72Q103 115 65 109Q38 105 39 79','M40 85L55 61H85L100 85 85 109H55Z','M27 67H181L166 103H42Z','M40 67H97V104H40Z','M19 54L105 78V87L68 116 38 102Z',''][i]
 let link=P('M96 82Q104 77 112 82',0,s,5)
 if(i===5)return O(70,86,24,f,s,5)+P('M48 98Q21 133 63 156',0,s,3)
 if(i===8)return P(d,f,s,5)+P('M48 91L57 75M59 91L68 75',0,'ffffff',4)
 if(i===11)return P('M32 64L97 96M90 74L154 51',0,s,5)+O(70,86,25,f,s)+textIcon(70,94,23,'ffffff','×')
 if(i===9)return link+P(d,f,s,6)+P('M111 67H168V104H111Z','239bffbb',s,6)
 return link+mirrored((i===0?O(70,86,25,f,s,5):P(d,f,s,5))+(i===10?O(70,86,10,'ffffff'):P('M54 82L60 75',0,'ffffff',4)))
}
addItems('coat',4,[
 ['Свитер с сердцем',135,'ee466c','fff1cd','♥'],['Дождевик',105,'ffcb39','81461b','☂'],['Матроска',125,'295bb3','fff7df','⚓'],['Фрак',160,'282440','ffffff','◆'],['Зимний пуховик',195,'7b64f1','b9f1fb','❄'],['Доспехи',310,'5779a2','fff6c1','⚔'],['Костюм ниндзя',200,'36395b','ed4252','✦'],['Кимоно',235,'cc5293','ffe4bb','✿'],['Зелёная мантия',185,'098660','fcdf64','☘'],['Спортивная форма',110,'eb6530','ffffff','7'],['Крылья бабочки',420,'8452ee','fb96d7','♦'],['Крылья ангела',480,'f6fcff','5195da','★']
])
function coatOn(art,[f,s,sym],i){
 const trim=['M78 163L88 171 99 163 110 171 121 163 131 171','M104 133V176','M75 143H133M77 155H131M78 167H130','M86 129L104 156 122 129','M72 141H138M76 155H132M79 168H129','M81 135L104 168 127 135','M81 130L127 171M76 166H132','M126 130L84 170M71 155H137','M80 130L76 171M128 130L132 171','M72 140V163M136 140V163'][i]
 let back=i>=10?mirrored(P(i===10?'M88 160C-6 146 16 80 42 100Q75 114 88 160C17 207 5 147 88 160':'M92 154Q47 141 17 95Q7 130 34 141L16 139Q27 169 66 166L50 179Z',f,s)+P('M44 120L78 155',0,s,5)):i===8?P('M65 129L26 187 101 173 177 187 143 129Z',f,s):''
 let front=P('M73 122Q104 134 135 122L148 167Q103 186 61 167Z',f)+ (trim?P(trim,0,s,i===2?6:3):'')+O(104,154,15,i===3?'c3315b':f)+textIcon(104,161,22,s,sym)
 if(i===3)front+=P('M85 127L104 136 123 127V145L104 136 85 145Z','fc4b61')
 return art.replace('<rect x="61" y="115"',back+'<rect x="61" y="115"').replace('<path class="scarf"',front+'<path class="scarf"').replace('#38e6c6','#'+f).replace('#00b6a8','#'+s)
}
addItems('fur',5,[
 ['Клубничный мусс',180,'ff89aa','d13778','fff2e1'],['Лагуна',220,'21ccce','1254ad','c6f7ee'],['Шоколад',140,'a05938','5a2c39','fff1c8'],['Панда',295,'f1f0fb','383448','eeeefc'],['Тигрёнок',270,'ffb348','80351f','fff6e3'],['Лаванда',215,'b091ff','6840bc','feeaff'],['Золотая рысь',380,'ffc73c','cc5b0d','fff7b2'],['Ночной космос',620,'686ac5','242164','ccc8ff'],['Песчаный фенек',160,'f9c481','c6815f','fff4e6'],['Арбуз',245,'f76b69','268963','daf997'],['Мятное облако',260,'7ee4bd','2a967e','fffdeb'],['Огненная комета',750,'ff6531','a30e51','ffdf64']
])
function newFur(art,[f,s,h],i){
 for(let a of ['ff9032','ff9e38','fc752f','ff8834'])art=art.split('#'+a).join('#'+f)
 for(let a of ['d94a1e','f46a28','b84135','db5121'])art=art.split('#'+a).join('#'+s)
 let marks=[mirrored(P('M78 64l-7-8 12 0Z',s)),P('M86 59Q104 83 122 59Q103 69 86 59',h),O(104,64,6,h),mirrored(O(70,86,19,s)),mirrored(P('M54 66L73 68 65 58M34 84L57 92 40 76M90 55L97 75 98 54',s)),textIcon(104,76,21,h,'✿'),mirrored(O(48,85,5,s)+O(55,74,3,s)+O(85,65,4,s)),starMark(),mirrored(P('M47 70L57 57 39 44Z',h)),mirrored(O(80,66,3,s)+O(94,71,3,s)+O(47,86,3,s)),O(99,64,7,h)+O(108,60,8,h)+O(116,65,5,h),P('M106 78L115 54 102 62 96 53 95 70Z',h)][i]
 return art.split('#fff5de').join('#'+h).replace('<g class="gaze">',marks+'<g class="gaze">')
}
function starMark(){return textIcon(104,76,26,'fff29c','✦')+mirrored(O(46,83,3,'ffeecc'))}
addItems('pal',6,[
 ['Котик Плюш',390,'ffb887','b75743'],['Зайка Луна',410,'fdf1ff','ee87ac'],['Пчёлка Жужа',270,'ffdd49','51395e'],['Сова Соня',450,'ba92fa','6e369b'],['Лягушонок Квак',280,'8cdd64','267858'],['Щенок Бублик',385,'ddb07c','9c4a34'],['Пингвин Лёд',480,'465594','ffa133'],['Китёнок Волна',500,'66c6ff','186cd1'],['Привидение Зефир',330,'eee8ff','8268ff'],['Цыплёнок Пик',230,'ffdb54','e58223'],['Аксолотль Моти',550,'ffaabe','d13a84'],['Бот Искра',650,'98dced','5152a9']
])
function buddyIcon(key){
 if(!key)return ''
 if(key==='buddy')return dragon
 let [a,b]=data[key],i=+key.slice(3)
 const ears=[
 P('M22 51L18 9 50 31H70L102 9 98 51Z',a),
 P('M42 43Q16 -4 40 4Q51 2 54 38M67 39Q68 0 85 5Q100 8 79 46',a,b),
 P('M39 37Q7 -9 3 48L42 73H77L116 40Q111 -1 78 35Z','c5f8ff')+P('M49 32L39 13M71 32L81 13',0,b),
 P('M15 13L33 71H87L105 13 61 39Z',b),
 O(36,37,22,a)+O(84,37,22,a),
 P('M39 26Q-1 25 6 79Q27 95 39 53M82 26Q124 25 114 79Q87 93 82 53',b),
 P('M43 40L68 5 69 36Z',a),
 P('M85 83Q89 27 119 27L113 47 120 62Z',b)+P('M52 32Q26 10 38 6M58 31Q68 -7 80 10',0,'b8f5ff',6),
 P('M20 64V105L39 94 56 105 80 94 100 105V64Z',a),
 P('M40 43L46 4 57 13 67 2 77 40Z',b),
 P('M27 81L3 68 20 57 1 43 23 43 8 19 40 39H83L110 21 98 43 119 43 100 56 119 70 87 81Z',b),
 P('M60 26V9',0,b,6)+O(60,9,7,'ffe670')+P('M15 54H104',0,b,23)
 ][i]
 let face=[
 P('M4 62L32 66M7 79L32 71M116 62L88 66M114 80L88 71',0,b,3),
 O(60,74,14,'ffffff')+O(60,70,6,b),
 P('M37 88H83M41 100H79',0,b,6),
 O(42,56,19,'fff6d8')+O(78,56,19,'fff6d8')+P('M50 68H70L60 79Z','ffa72b'),
 O(38,45,14,'ffffec')+O(82,45,14,'ffffec'),
 O(39,53,18,b)+O(60,73,13,'fff3d4'),
 O(43,58,22,'ffffff')+O(77,58,22,'ffffff')+P('M47 64H73L60 76Z',b),
 P('M24 77Q60 112 96 77Q61 94 24 77','fffdea'),
 O(33,67,6,'ffa0b0')+O(87,67,6,'ffa0b0'),
 P('M46 66L60 60 74 66 60 75Z',b),
 O(28,66,6,b)+O(92,66,6,b),
 '<rect x="22" y="35" rx="14" width="76" height="46" fill="#403f74"/>'
 ][i]
 let y=i===4?44:55
 return '<svg class="mint" viewBox="0 0 120 112">'+ears+(i===11?'<rect x="14" y="24" rx="19" width="92" height="71" fill="#89d5ed"/>':O(60,64,40,a))+face+'<g class="palBlink">'+[40,80].map(x=>O(x,y,6,i===11?'92ffff':'302042')+O(x-1,y-2,2,'ffffff')).join('')+'</g>'+([3,6,9].includes(i)?'':P('M53 69Q60 78 67 69',0,i===11?'9dffff':'44214b',3))+'</svg>'
}
addItems('spark',7,[
 ['Вишнёвое сердце',60,'♥','ff356d'],['Золотая пыль',70,'✦','ffb500'],['Снежинки',90,'❄','42b5ff'],['Мелодия',115,'♫','9d65ff'],['Сакура',110,'✿','ff7ac4'],['Лапки',95,'🐾','433e79'],['Мыльные пузыри',100,'○','14c2df'],['Молнии',125,'ϟ','ffbe44'],['Алмазы',170,'♦','6beada'],['Лунная дорожка',210,'☾','fff5ad']
])
addItems('weather',8,[
 ['Первый снег',145,'❄','ffffff','536cb8'],['Звездопад',210,'✦','ffdc70','351b9b'],['Метеорный поток',285,'☄','fff1cd','6236aa'],['Розовый сад',155,'✿','ffd4eb','dc4069'],['Листопад',135,'🍁','ff9b40','ca581f'],['Фонарики',225,'🏮','ffbb22','74195e'],['Светлячки',170,'•','dcff48','194655'],['Дождик',140,'╱','acf2ff','234e80'],['Космос',390,'🪐','ffdcd1','3c197a'],['Облака',130,'☁','fffcec','65a9ef']
])
addItems('tune',9,[
 ['Капли росы',75,'2c95be'],['Аркада',90,'6526bf'],['Полетели!',110,'29865c'],['Маленький вальс',160,'b24277'],['Колокольчики',135,'5258b1'],['Восточный сад',190,'a24224'],['Фанфары',235,'96591c'],['Закат',120,'377b86']
])
const itemKey=(g,n)=>Object.keys(g).find(k=>g[k]&&cat[k]===n)
function put(g,key,on=true){
 if(on&&cat[key]!==1)for(let k in g)if(cat[k]===cat[key])delete g[k]
 g[key]=on;return g
}
function artFor(art,gear,t){
 const hat=itemKey(gear,2),gl=itemKey(gear,3),coat=itemKey(gear,4),fur=itemKey(gear,5)
 if(fur&&fur!=='moon')art=newFur(art,data[fur],+fur.slice(3))
 if(coat&&coat!=='cape')art=coatOn(art,data[coat],+coat.slice(4))
 const head=hat?(hat==='hat'?crown:data[hat][0]):''
 return art.replace('</g></g></svg>','<g class="costume">'+head+(gl?glasses(data[gl]):'')+'</g></g></g></svg>')
}
function weatherArt(key){
 if(!key)return ''
 if(key==='sky')return '<i class=mist></i>'
 let [ico,col,sky]=data[key],idx=+key.slice(7)
 return '<span class="skyfx skyfx'+idx+'" style="--wash:#'+sky+';color:#'+col+'">'+Array.from({length:idx>7?4:14},(_,j)=>'<i style="left:'+(j*29+6)%98+'%;top:'+(j*37+12)%80+'%;animation-delay:-'+j*.57+'s;font-size:'+(idx>7?24+6*j:11+(j*7%10))+'px">'+ico+'</i>').join('')+'</span>'
}
const crown=`<g class="diadem"><path d="M62 50L46 5 84 26 104 -2 124 26 162 5 147 50Z" fill="#f09913"/><path d="M64 46L49 7 85 34 104 0 124 34 159 7 145 46Z" fill="#ffdf4a"/><rect x="58" y="44" width="92" height="13" rx="6" fill="#ffaf27"/><path d="M65 46H142" stroke="#fff9b4" stroke-width="5"/><path d="M104 21L116 36 104 51 92 36Z" fill="#e52b66" stroke="#fff4b1" stroke-width="4"/><g fill="#ffec74"><circle cx="47" cy="6" r="6"/><circle cx="104" cy="0" r="6"/><circle cx="162" cy="6" r="6"/></g></g>`
const dragon=`<svg viewBox="0 0 120 114" aria-hidden="true" class="mint"><g class="wing"><path d="M62 61Q94 29 116 48L103 62 110 75 84 84Z" fill="#92d1ff"/><path d="M64 65Q25 23 3 48L14 64 7 79 42 89Z" fill="#80c0ff"/></g><path d="M58 66Q84 102 110 79Q98 111 53 102Z" fill="#007f94"/><ellipse cx="58" cy="82" rx="24" ry="25" fill="#13c3a5"/><ellipse cx="58" cy="86" rx="14" ry="18" fill="#fbf4a8"/><path d="M25 42L19 5 47 28H71L99 5 92 44Z" fill="#ffd45c"/><rect x="21" y="20" width="76" height="59" rx="26" fill="#43ecd0"/><path d="M44 21L51 7 59 14 67 5 73 22" fill="#15bfad"/><g fill="#27244f"><ellipse cx="40" cy="46" rx="5" ry="8"/><ellipse cx="77" cy="46" rx="5" ry="8"/></g><ellipse cx="58" cy="64" rx="22" ry="14" fill="#ceffdc"/><path stroke="#25667b" stroke-width="4" stroke-linecap="round" fill="none" d="M51 60h1m12 0h1m-13 8q6 5 12 0"/></svg>`
const cape='<path fill="#6230a9" stroke="#ffce72" stroke-width="4" d="M62 123L31 181Q99 161 164 184L142 122Z"/><path fill="#ffe684" d="M51 148l3 7 6 2-6 2-3 7-2-7-6-2 6-2Z"/>'
function dressed(m='',t=-1,gear=db.lexi.wear){
 let art=foxDrawing
 if(gear.moon){
  for(let [a,b] of Object.entries({'#ff9032':'#eeeaff','#ff9e38':'#cbd7ff','#f46a28':'#9689e9','#ff8834':'#928ae5','#d94a1e':'#6255b0','#b84135':'#4062bb','#fc752f':'#a2a3ff','#db5121':'#7778cf','#38e6c6':'#fedd72','#00b6a8':'#d18a30'}))art=art.split(a).join(b)
  art=art.replace('<g class="gaze">','<path d="M111 62a10 10 0 1 1 -12 -3 8 8 0 0 0 12 3" fill="#d49020"/><g class="gaze">')
 }
 if(gear.cape)art=art.replace('<rect x="61" y="115"',cape+'<rect x="61" y="115"').replace('#38e6c6','#a888ff').replace('#00b6a8','#5026ae').replace('<g class="headFox">','<path fill="#662aca" stroke="#482086" stroke-width="2" d="M61 133L89 139 66 172 49 167ZM145 133L119 139 143 171 159 167Z"/><circle fill="#ffda64" cx="105" cy="137" r="9"/><g class="headFox">')
 art=artFor(art,gear,t)
 return '<span class="pet '+m+'" data-dress="'+t+'">'+art+'</span>'
}
addItems('uni',2,[
 ['Конфедератка',50,P('M59 27H150V53Q104 40 59 53Z','251d48')+P('M14 24L102 -1 194 24 103 46Z','433378','281d58',4)+P('M103 22L172 27V55',0,'ffd453',4)+O(103,22,6,'ffd453')+O(172,54,5,'ffd453')+P('M172 52L165 74Q172 78 179 74Z','ffb331')],
 ['Лавровый венок',150,mirrored(P('M103 54Q46 51 39 15',0,'a36a18',4)+[0,1,2,3,4].map((n)=>'<g transform="translate('+(45+7*n+1.5*n*n)+' '+(29+10*n-.98*n*n)+') rotate('+(32+12*n)+')">'+P('M0 0Q-16 -5 -11 -19Q1 -14 0 0','ffd54e')+P('M1 0Q-1 -14 11 -18Q15 -4 1 0','fff292')+'</g>').join(''))+O(104,54,6,'e3a322')]
])
stock.unshift(...stock.splice(-2))
