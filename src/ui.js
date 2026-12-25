import {courses} from './track.js'
const shapes = {
 solo:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>',
 duo:'<circle cx="8" cy="7" r="3.5"/><path d="M1 20a7 7 0 0 1 14 0ZM16 4a3.5 3.5 0 0 1 0 7m1 3q5 1 5 6h-4"/>',
 eliminate:'<path d="M4 4h16l-4 6H8ZM9 14h6m-3 4v3"/>',
 gas:'<path d="m5 18 7-7 7 7M5 10l7-7 7 7"/>',
 soon:'<path d="M3 14V8h4l13-5v16L7 14Zm4-6v6l2 7h4l-2-5M22 9v4"/>',
 shield:'<path fill="#ffcf39" d="m12 2 9 4v5q0 7-9 11-9-4-9-11V6Z"/><path d="m8 12 3 3 5-6" stroke="#234da1"/>',
 coins:'<ellipse cx="12" cy="6" rx="9" ry="3.5"/><path d="M3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0"/>',
 online:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 maps:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6 3V5"/>',
 phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>',
 physics:'<path d="M3 18a10 10 0 1 1 18 0ZM12 14l5-7M7 10 6 9m5-3v1m8 7h1M4 14h1"/>',
 start:'<path fill="currentColor" stroke="none" d="M5 2c5-3 8 4 17 0v13c-8 4-12-3-17 0zm1 1v4l5 .2v4.2l4.9.9v-4l5-.7V3.6L16 4.4v3.8l-5-1v-4z" fill-rule="evenodd"/><path d="M3 3v19"/>',
 options:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M9 1h6l.6 3 2 .9L20.3 4l2.8 5-2.3 2v2l2.3 2-2.8 5-2.8-.9-1.9 1-.6 3H9l-.6-3-1.9-1-2.8.9-2.8-5L3 13v-2L.9 9l2.8-5 2.7.9 2-.9zM12 7.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4"/>',
 about:'<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm-1.6 9h3.2v8.5h-3.2zM12 5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6"/>',
 exit:'<path d="M11 3H3v18h8M9 12h12m-5-5 5 5-5 5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d="M16 9q3 3 0 6m3-10q6 7 0 14"/>',
 mute:'<path d="M2 9h4l5-4v14l-5-4H2Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 small:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 next:'<path stroke-width="3.5" d="m4 5 7 7-7 7m10-14 7 7-7 7"/>',
 back:'<path d="m10 5-7 7 7 7m-7-7h18"/>',
 left:'<path d="m16 4-8 8 8 8"/>',right:'<path d="m8 4 8 8-8 8"/>',
 check:'<path d="m3 12 6 6 12-13"/>', pause:'<path d="M8 5v14m8-14v14" stroke-width="5"/>',
 play:'<path fill="currentColor" d="M6 4v16l14-8Z"/>',
 restart:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
 nitro:'<path fill="currentColor" stroke-width="1" d="M13 2h7l-6 8h6L6 23l4-10H4Z"/>',
 rocket:'<path d="M8 14C11 6 15 3 22 2c-1 7-4 11-12 14zM7 11l-5 1 5-5 5-.5M13 17l-1 5 5-5 .5-5M7 17l-4 4"/><circle cx="16" cy="8" r="1"/>',
 ink:'<path fill="currentColor" d="M12 2c-3 5-7 9-7 13a7 7 0 0 0 14 0c0-4-4-8-7-13z"/><path stroke="#51339c" d="M9 15q0 3 3 3"/>',
 pulse:'<path d="M3 12h5l3-9 3 18 3-9h4M5 6l-2 2m16-2 2 2M5 18l-2-2m16 2 2-2"/>',
 brake:'<path d="M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M12 8v4m0 4v.1"/><circle cx="12" cy="12" r="7"/>',
 trophy:'<path d="M7 3h10v8a5 5 0 0 1-10 0ZM7 5H2q0 8 5 7m10-7h5q0 8-5 7M12 16v5m-5 0h10"/>',
 cursor:'<path fill="#ffcc15" stroke="#12234b" d="M2 6h20L12 18Z"/>'
}
export function icon(name) {
 return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" fill="none">'+shapes[name]+'</svg>'
}
export const powers=['nitro','rocket','ink','pulse','shield']
export const hues=['#ed9516','#e23f25','#803ad7','#00a786','#1473d8']
export const models=['Vector 07','Falcon GT','Comet RS','Apex M5','Strada S','Jet X']
export const schemes=['Circuit','Cyber Neon','Desert Camo','Volcano Magma','Golden Royal','Ice Frost','Forest Tiger']
const phrases={
 listen:['Play music','Musiqani yoqish','Включить музыку'],
 chooseMusic:['Choose MP3s','MP3 tanlash','Выбрать MP3'],
 defaultMusic:['Game music','O‘yin musiqasi','Музыка игры'],
 deviceMusic:['Play from this device for this session.','Fayllar faqat shu oynada ijro etiladi.','Файлы играют только в этой вкладке.'],
 setup:['Race setup','Poyga sozlamalari','Настройка гонки'],
 drivers:['Players','O‘yinchilar','Игроки'],solo:['1 player','1 kishi','1 игрок'],duo:['2 players','2 kishi','2 игрока'],
 rules:['Race mode','Poyga rejimi','Режим гонки'],classic:['Classic','Klassik','Классика'],eliminate:['Knockout','Saralash','На выбывание'],
 classicHelp:['Finish three laps first.','Uch davrani birinchi tugating.','Пройдите три круга первым.'],
 sprintHelp:['Race from start to finish.','Startdan marragacha birinchi yetib boring.','Первым доберитесь до финиша.'],
 ovalHelp:['Win one long lap.','Bitta katta davrada g‘olib bo‘ling.','Выиграйте один большой круг.'],
 eliminateHelp:['Last place drops out after the leader’s first lap, then every 15 seconds.','Yetakchi bir davra yurgach, oxirgi o‘yinchi chiqadi. Keyin har 15 soniyada bittadan chiqadi.','Последний выбывает после первого круга лидера, затем каждые 15 секунд.'],
 cutIn:['Next cut','Saralash','Отсев'],firstLap:['Lap 1','1-davra','Круг 1'],slow:['Slowed','Sekinlashish','Замедление'],
 cut:['Racers left','Qolganlar','Осталось'],out:['Eliminated','Poygadan chiqdingiz','Вы выбыли'],
 endRace:['End race','Yakunlash','Завершить'],dnf:['Unfinished','Tugatmadi','Не финишировал'],
 difficulty:['Bot strength','Botlar kuchi','Сила ботов'],
 grade1:['Beginner','Boshlovchi','Новичок'],grade2:['Easy','Oson','Легко'],grade3:['Medium','O‘rtacha','Средне'],grade4:['Hard','Kuchli','Сложно'],grade5:['Expert','A’lo','Эксперт'],
 tracks:['Track','Xarita','Трасса'],stadium:['Stadium','Stadion','Стадион'],street:['Sunset city','Shahar','Улицы'],yard:['Schoolyard','Maktab hovlisi','Двор школы'],
 garden:['Orchard','Bog‘','Сад'],notebook:['Desktop','Parta','Парта'],library:['Library','Kutubxona','Библиотека'],
 hall:['Corridor','Koridor','Коридор'],cafe:['Cafeteria','Oshxona','Столовая'],gym:['Sports hall','Sport zali','Спортзал'],
 lab:['Chemistry','Kimyo xonasi','Химия'],fields:['Farmland','Dalalar','Поля'],rooms:['Classrooms','Sinfxonalar','Классы'],
 sprint:['Sprint','Sprint','Спринт'],
 terrain:['Elevation','Balandlik','Рельеф'],dangers:['Traps','Tuzoqlar','Ловушки'],
 water:['Water!','Suv!','Вода!'],oil:['Oil!','Moy!','Масло!'],mud:['Mud!','Loy!','Грязь!'],inkspot:['Ink!','Siyoh!','Чернила!'],
 syrup:['Syrup!','Qiyom!','Сироп!'],mat:['Mat!','Gilamcha!','Мат!'],foam:['Foam!','Ko‘pik!','Пена!'],static:['Shock!','Elektr!','Разряд!'],logstrip:['Logs!','Xodalar!','Брёвна!'],
 turns:['turns','burilish','поворотов'],garage:['Choose car','Mashina tanlash','К машинам'],nextDriver:['Player 2','2-o‘yinchi','Игрок 2'],
 gas:['Gas','Gaz','Газ'],resetCar:['Reset car','Yo‘lga qaytish','Вернуть авто'],
 tacks:['Tacks!','Tikan!','Шипы!'],glue:['Glue!','Yelim!','Клей!'],wrongWay:['Wrong way','Teskari yo‘nalish','Не туда'],
 keys:['Controls','Boshqaruv','Управление'],arrived:['Finished','Marrada','Финиш'],
 splitHelp:['P1 · WASD + B / N   ·   P2 · ↑ ↓ ← → + 9 / 6','P1 · WASD + B / N   ·   P2 · ↑ ↓ ← → + 9 / 6','P1 · WASD + B / N   ·   P2 · ↑ ↓ ← → + 9 / 6'],
 game:['Game volume','O‘yin ovozi','Звук игры'],music:['Music','Musiqa','Музыка'],
 soon:['Coming soon','Tez kunda','Скоро'],upcoming:['Coming soon','Kutilayotgan yangiliklar','Скоро в игре'],
 coins:['Collect coins','Tanga to‘plash','Сбор монет'],rating:['Leaderboards','Reyting','Рейтинг'],online:['Online races','Onlayn poygalar','Гонки по сети'],
 maps:['New tracks','Yangi trassalar','Новые трассы'],phone:['Mobile support','Telefonga moslash','Версия для телефона'],physics:['More realistic driving','Realistik boshqaruv','Реалистичная физика'],
 goal:['Set a record on every track.','Har bir xaritada yangi rekord o‘rnating.','Установите рекорд на каждой трассе.'],
 tutorial:['Practice','Mashg‘ulot','Обучение'],done:['Ready to race!','Poygaga tayyorsiz!','К старту готовы!'],
 drift:['Sliding','Sirpanish','Занос'],recovery:['Regaining control','Boshqaruv tiklanmoqda','Возврат управления'],
 reverse:['Reverse','Orqaga','Задний ход'],rear:['Rear view','Orqaga qarash','Вид назад'],backshot:['Fire back','Orqaga otish','Выстрел назад'],
 noLock:['No target','Nishon yo‘q','Нет цели'],
 noSpace:['No room for ink here','Bu yerda siyohga joy yo‘q','Нет места для чернил'],
 charging:['Charging nitro','Nitro tayyorlanmoqda','Заряд нитро'],
 forward:['Forward','Oldinga','Вперёд'],
 incoming:['Incoming rocket!','Raketa yaqinlashmoqda!','Ракета на подлёте!'],
 lesson0:['Hold W or ↑ for gas, then tap A or D to steer. You control every turn.','Gaz uchun W yoki ↑ ni ushlang. A yoki D ni qisqa bosib buriling. Rul sizning qo‘lingizda.','Зажмите W или ↑ для разгона. Нажмите A или D для поворота.'],
 lesson1:['Hold S or the brake to slow down. Keep holding to reverse.','S yoki tormozni bosib, sekinlashing. Bosib tursangiz, mashina orqaga yuradi.','Зажмите S или тормоз. Если удерживать дольше, машина поедет назад.'],
 lesson2:['Drive through the lightning token. You can carry three items.','Chaqmoq belgisi ustidan o‘ting. Uchta bonus sig‘adi.','Проедьте через жетон с молнией. Можно взять три бонуса.'],
 lesson3:['Press B or tap the lightning bolt. Nitro slows you briefly, then launches you forward.','B yoki chaqmoq belgisini bosing. Mashina sal sekinlashadi, keyin nitro bilan oldinga otiladi.','Нажмите B или молнию. Машина чуть замедлится, затем резко рванёт вперёд.'],
 lesson4:['Select the rocket with Num 4 / 6 or the arrows. Press N to fire behind you. B fires forward.','Num 4 / 6 yoki strelkalar bilan raketani tanlang. N bilan orqaga oting. B oldinga otadi.','Выберите ракету клавишами Num 4 / 6 или стрелками. Выстрелите назад клавишей N. B стреляет вперёд.'],
 lesson5:['Press B or N to drop ink behind you. Two cars can skid on each spill.','B yoki N bilan orqaga siyoh to‘king. Ikki mashina sirpangach, dog‘ yo‘qoladi.','Нажмите B или N, чтобы разлить чернила позади машины. Пятно исчезнет после заноса двух машин.'],
 lesson6:['Trigger the wave with B or its icon. It stops rockets and pushes rivals away.','B yoki to‘lqin belgisini bosing. To‘lqin raketani yo‘q qiladi va raqiblarni itaradi.','Нажмите B или значок импульса. Волна уничтожает ракеты и отталкивает соперников.'],
 lesson7:['Activate the shield with B or its icon. It blocks ink and rockets for 5 seconds.','B yoki qalqonni bosing. Qalqon 5 soniya davomida siyoh va raketadan saqlaydi.','Нажмите B или щит. Вы защищены от чернил и ракет на 5 секунд.'],
 start:['Start','Boshlash','Старт'],options:['Options','Sozlamalar','Настройки'],about:['About','O‘yin haqida','Об игре'],exit:['Exit','Chiqish','Выход'],
 full:['Fullscreen','To‘liq ekran','Во весь экран'],sound:['Sound','Ovoz','Звук'],language:['Language','Til','Язык'],effects:['Sound effects','Ovoz effektlari','Эффекты'],motor:['Engine','Motor ovozi','Двигатель'],
 select:['Select','Tanlash','Выбор'],browse:['Navigate','Boshqarish','Навигация'],back:['Back','Orqaga','Назад'],
 choose:['Choose your racer','Mashinani tanlang','Выберите машину'],paint:['Choose a skin','Rangni tanlang','Выберите раскраску'],race:['Start race','Poygani boshlash','Начать гонку'],
 equal:['All racers have the same speed.','Barcha mashinalarning tezligi teng.','У всех машин одинаковая скорость.'],
 story:['12 tracks. Pick a bonus from each row of three. Race solo or share a split screen.','12 ta xarita. Har qatordagi uch xil bonusdan birini oling. Yakka yoki ikkiga bo‘lingan ekranda o‘ynang.','12 трасс. Выберите один из трёх бонусов в ряду. Играйте в одиночку или на разделённом экране.'],
 steer:['Steer','Burilish','Поворот'],brake:['Brake','Tormoz','Тормоз'],use:['Use item','Bonus','Бонус'],automatic:['Hold the brake to reverse. In two-player races, P1 selects with Z/X and fires with B/N. P2 selects with 7/8 and fires with 9/6.','Orqaga yurish uchun tormozni ushlang. Ikki kishilikda P1 bonusni Z/X bilan tanlaydi, B/N bilan otadi. P2 esa 7/8 bilan tanlaydi, 9/6 bilan otadi.','Зажмите тормоз для заднего хода. Вдвоём P1 выбирает бонус на Z/X и стреляет на B/N, P2 — на 7/8 и 9/6.'],
 nitro:['Nitro','Nitro','Нитро'],rocket:['Paper rocket','Qog‘oz raketa','Ракета'],ink:['Ink spill','Siyoh','Чернила'],pulse:['Shockwave','Zarba to‘lqini','Импульс'],
 shield:['Shield','Qalqon','Щит'],shieldHelp:['5 s of protection','5 soniya himoya','5 секунд защиты'],
 nitroHelp:['Burst of speed','Tezlikni oshiradi','Ускоряет машину'],rocketHelp:['Chases for up to 5 s','5 soniyagacha quvadi','Преследует до 5 с'],inkHelp:['Makes two cars skid','Ikki mashinani sirpantiradi','Занос двух машин'],pulseHelp:['Repels rivals and rockets','Raqib va raketani qaytaradi','Отражает атаки и ракеты'],
 lap:['Lap','Davra','Круг'],rank:['Position','O‘rin','Место'],time:['Time','Vaqt','Время'],pause:['Pause','Pauza','Пауза'],paused:['Paused','Tanaffus','Пауза'],resume:['Resume','Davom etish','Продолжить'],restart:['Restart','Qaytadan','Заново'],home:['Main menu','Bosh menyu','Главное меню'],
 finish:['Race results','Poyga natijasi','Результаты'],win:['Victory!','G‘alaba!','Победа!'],again:['Race again','Yana poyga','Ещё заезд'], you:['You','Siz','Вы'], noTarget:['No rival ahead','Oldinda raqib yo‘q','Впереди никого нет'],
 ready:['Get ready','Tayyorlaning','Приготовьтесь'],change:['Change racer','Mashinani almashtirish','Сменить машину'], best:['Best time','Eng yaxshi vaqt','Рекорд'], newbest:['New best','Yangi rekord','Новый рекорд'],skip:['Skip','O‘tkazish','Пропустить'],
};
export const read=(key,fallback)=>{try{return localStorage.getItem('paperRush.'+key)??fallback}catch{return fallback}}
export const save=(key,value)=>{try{localStorage.setItem('paperRush.'+key,value)}catch{}}
export const langs=['en','uz','ru']
export const pref={lang:Math.max(0,langs.indexOf(read('language','en'))),music:+read('music',55),game:+read('game',90),effects:+read('effects',75),motor:+read('motor',48),muted:read('mute','no')==='yes'}
export const bestKey=course=>'best.manual.'+courses[course].id
export const modes=['classic','eliminate']
const setting=(key,min,max,defaultValue)=>{
 const v=+read(key,defaultValue)
 return Number.isInteger(v)&&v>=min&&v<=max?v:defaultValue
}
export const config={count:setting('count',1,2,1),grade:setting('grade',1,5,3),course:setting('course',0,courses.length-1,0),rule:read('raceMode',+read('rule',0)===2?'eliminate':'classic')==='eliminate'?1:0}
export const t=key=>phrases[key]?.[pref.lang]??key
export function format(seconds){
 const hundredths=Math.floor(seconds*100)
 const pad=a=>String(a).padStart(2,'0')
 return pad(Math.floor(hundredths/6000))+':'+pad(Math.floor(hundredths/100)%60)+'.'+pad(hundredths%100)
}
export const ordinal=n=>pref.lang===1?n+'-o‘rin':pref.lang===2?n+' место':n+(['','st','nd','rd'][n]||'th')
export const square=(key,sym=key)=>`<button data-do="${key}" class="square" aria-label="${t(key)}" title="${t(key)}">${icon(sym)}</button>`
export const tab=(key,sym=key,primary=false)=>`<button class="tab ${primary?'primary':''}" data-do="${key}"><span>${icon(sym)}<b>${t(key)}</b>${primary?icon('next'):''}</span></button>`
export const hints=(back=false)=>`<div class="hints"><span><kbd>↑</kbd><kbd>↓</kbd>${t('browse')}</span><span><kbd>Enter</kbd>${t('select')}</span>${back?'<span><kbd>Esc</kbd>'+t('back')+'</span>':''}</div>`
export function menu(){
 return `<div class="motes" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="left:${49+i*73%51}%;bottom:${i*41%94}%;animation-delay:-${i*.77}s;animation-duration:${7+i%6}s"></i>`).join('')}</div>
 <section class="menu">
 <div class="logo"><img src="assets/title.svg" alt="Paper Rush"></div>
 <nav>${tab('start','start',true)}${tab('options')}${tab('about')}${tab('soon')}${tab('exit')}</nav>
 </section><aside class="record">${icon('trophy')}<div>${t(courses[config.course].id)} · ${t('best')}<b>${+read(bestKey(config.course),0)?format(+read(bestKey(config.course),0)):'--:--.--'}</b></div></aside>
 ${hints()}<svg class="fly" aria-hidden="true" viewBox="0 0 300 136">
 <path fill="#fffef1" d="m8 2 286 65L14 105 82 65Z"/>
 <path fill="#bbc5dc" d="m8 2 286 65L82 65Z"/>
 <path fill="#7885a3" d="M82 65 294 67 117 130Z"/>
 <path fill="#e9edff" d="M54 98 294 67 117 130Z"/>
 <path fill="#2556b5" d="M48 11 69 16 171 64 152 64ZM57 90 218 70 84 77Z"/>
 </svg>`
}
export function controls(){
 return `<div class="controls"><span><kbd>W</kbd>${t('gas')}</span><span><kbd>A</kbd><kbd>D</kbd>${t('steer')}</span><span><kbd>S</kbd>${t('brake')}</span><span><kbd>Num 4 / 6</kbd>${t('select')}</span><span><kbd>B</kbd>${t('forward')}</span><span><kbd>N</kbd>${t('reverse')}</span><span><kbd>Q</kbd>${t('rear')}</span><span><kbd>R</kbd>${t('resetCar')}</span></div>`
}
export function panel(title,html){
 return `<div class="veil"><section class="sheet"><header>${square('back')}<h2>${t(title)}</h2></header>${html}</section></div>`
}
export function options(localCount=0){
 return panel('options',`<h3>${t('language')}</h3><div class="radios">${['English','O‘zbekcha','Русский'].map((l,i)=>`<button data-do="lang" data-i="${i}" aria-pressed="${pref.lang===i}">${l}</button>`).join('')}</div>
 <div class="sound-title"><h3>${t('sound')}</h3>${square('sound',pref.muted?'mute':'sound')}</div>
 ${['music','game','effects','motor'].map(k=>`<label><span>${t(k)}</span><input type="range" min="0" max="100" data-key="${k}" value="${pref[k]}"><output>${pref[k]}%</output></label>`).join('')}
 <div class="music-files">
  <input id="music-files" type="file" multiple accept=".mp3,audio/mpeg" hidden>
  <button data-do="chooseMusic">${t('chooseMusic')}${localCount?' · '+localCount:''}</button>
  ${localCount?`<button data-do="defaultMusic">${t('defaultMusic')}</button>`:`<small>${t('deviceMusic')}</small>`}
 </div>`)
}
export function soon(){
 return panel('upcoming',`<p class="goal">${icon('trophy')}${t('goal')}</p><div class="roadmap">${['coins','rating','online','phone','physics'].map(k=>`<div>${icon(k==='rating'?'trophy':k)}${t(k)}</div>`).join('')}</div>`)
}
export function about(){
 return panel('about',`<p>${t('story')} ${t('automatic')}</p>${controls()}<div class="guide">${powers.map((p,i)=>`<div><i style="background:${hues[i]}">${icon(p)}</i><span><b>${t(p)}</b>${t(p+'Help')}</span></div>`).join('')}</div>`)
}

function outline(track){
 const scale=Math.min(112/track.width,84/track.height)
 const points=Array.from({length:241},(_,i)=>{
  const p=track.place(i*track.lap/240)
  return [Math.round(70+p.x*scale),Math.round(52+p.z*scale)]
 })
 const [x,y]=points[0]
 return `<svg class="outline" viewBox="0 0 140 104" aria-hidden="true" fill="none" stroke-linejoin="round">
 <polyline points="${points.join(' ')}" stroke="var(--ink)" stroke-width="13"/>
 <polyline points="${points.join(' ')}" stroke="${track.color}" stroke-width="7"/>
 ${track.open?`<circle cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}" r="9" fill="#f44930" stroke="var(--ink)" stroke-width="3"/>`:''}
 <circle cx="${x}" cy="${y}" r="8" fill="#ffcb15" stroke="var(--ink)" stroke-width="3"/></svg>`
}
const routes=courses.map(outline)
function courseInfo(track){
 const values=Array.from({length:181},(_,i)=>track.elevation(track.lap*i/180))
 const profile=values.map((h,i)=>i+','+(15-h*1.09).toFixed(1)).join(' ')
 const names=[...new Set(track.traps.map(o=>t(o.type).replace('!','')))]
 return `<div class="course-info">
  <div>${t('terrain')}<b>±${track.hill} m</b></div>
  <svg viewBox="0 0 180 31" preserveAspectRatio="none" aria-hidden="true">
  <line x1="0" y1="15" x2="180" y2="15" stroke="#7d899e" stroke-dasharray="2 2"/>
  <polygon points="0,31 ${profile} 180,31" fill="${track.color}" opacity=".16"/>
  <polyline points="${profile}" fill="none" stroke="${track.color}" stroke-width="1.6"/></svg>
  <div>${t('dangers')}<b>${names.join(' · ')}</b></div></div>`
}
export function setup(){
 const {count,grade,course,rule}=config,track=courses[course]
 const pick=(key,i,label)=>`<button data-do="${key}" data-i="${i}" aria-pressed="${i===config[key]}">${label}</button>`
 const choices=modes.map((k,i)=>pick('rule',i,`${icon(i?k:'start')}<span>${t(k)}<small>${t(!i&&track.laps===1?(track.open?'sprintHelp':'ovalHelp'):k+'Help')}</small></span>`)).join('')
 return `<div class="veil"><section class="sheet setup-sheet">
 <header>${square('back')}<h2>${t('setup')}</h2><div class="finish-pattern"></div></header>
 <div class="setup-grid"><div>
 <h3>${t('drivers')}</h3>
 <div class="players">${['solo','duo'].map((k,i)=>pick('count',i+1,icon(k)+t(k))).join('')}</div>
 <h3>${t('rules')}</h3><div class="modes">${choices}</div>
 <h3>${t('difficulty')}<strong>${t('grade'+grade)}</strong></h3>
 <div class="grades">${[1,2,3,4,5].map(i=>pick('grade',i,i)).join('')}</div>
 ${courseInfo(track)}
 </div><div class="tracks">
 <h3>${t('tracks')}<strong>${t(track.id)} · ${track.turns} ${t('turns')}</strong></h3>
 <div class="course-grid">${courses.map((m,i)=>pick('course',i,`
  <i class="preview ${m.id}"></i>${i===course?icon('check'):''}
  <div class="route">${routes[i]}<span>${t(m.id)}<small>${(m.lap/1000).toFixed(2)} km${m.open?' · '+t('sprint'):rule===0?' × '+m.laps:''}</small></span></div>`)).join('')}</div>
 <div class="setup-footer"><span>${count===2?t('splitHelp'):`<kbd>W</kbd> ${t('gas')} · <kbd>A</kbd> <kbd>D</kbd> ${t('steer')}`}</span>
 ${tab('garage','start',true)}</div></div></div></section></div>`
}
