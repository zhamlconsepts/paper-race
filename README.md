# paper-race

**Paper Rush** — Three.js va WebGL 2 asosida ishlaydigan poyga o‘yini. 12 ta xarita, yakka yoki ikkiga bo‘lingan ekran, klassik va saralash rejimlari bor.

## Vercel va mahalliy yig‘ish

Node.js 22 yoki 24 bilan `npm ci` orqali bog‘liqliklarni o‘rnating. `npm run build:web` Vercel uchun `dist` papkasini tayyorlaydi. `vercel.json` yig‘ish buyrug‘i va chiqish papkasini belgilaydi. Vercel’da [paper-race](https://github.com/zhamlconsepts/paper-race) repozitoriysini asosiy papkasidan import qiling. Muhit o‘zgaruvchilari kerak emas.

`npm run build` oflayn o‘yin uchun `game.js` va mustaqil `Paper Rush.html` faylini yaratadi. `music` papkasidagi shaxsiy MP3 fayllar ixtiyoriy. Ular Git va veb-yig‘ilmaga kiritilmaydi.

## O‘ynash

**Paper Rush.html** faylini Chrome yoki Edge brauzerida oching. Tasvirlar va ovozlar shu bitta faylga joylangan. Uni boshqa papkaga ko‘chirib ham o‘ynash mumkin. ZIP arxivdan foydalansangiz, avval uni to‘liq oching va **index.html** faylini ishga tushiring. O‘yin WebGL 2 bilan ishlaydi. Internet kerak emas.

**Start** tugmasini bosing. Poyga sozlamalarida o‘yinchilar soni, rejim, botlar kuchi (1–5) va xaritani tanlang. **Choose car** orqali har bir o‘yinchi o‘z mashinasi va rangini tanlaydi. **Start race** poygani boshlaydi. Tilni **Options → O‘zbekcha** orqali almashtirish mumkin.

Yakka o‘yindagi birinchi mashg‘ulot 30% tezlikda o‘tadi. Bosqichlarni bajaring yoki **T** bilan mashg‘ulotni o‘tkazing. Keyingi poygalarda mashg‘ulot qayta chiqmaydi. Ikki kishi tanlansa, poyga darhol boshlanadi.

## Boshqaruv

| Amal | Yakka o‘yin | 1-o‘yinchi | 2-o‘yinchi |
| --- | --- | --- | --- |
| Gaz | W yoki ↑ | W | ↑ |
| Chap, o‘ng | A / D yoki ← / → | A / D | ← / → |
| Tormoz, bosib turganda orqaga yurish | S yoki ↓ | S | ↓ |
| Oldinga ishlatish | B yoki Space | B yoki Space | 9 |
| Orqaga ishlatish | N | N | 6 |
| Oldingi, keyingi bonusni tanlash | 4 / 6 | Z / X | 7 / 8 |
| Orqaga qarash | Q | Q | L |
| Mashinani yo‘lga qaytarish | R | R | Backspace |

Ikkinchi o‘yinchi klaviaturaning yuqori qatoridagi yoki o‘ngdagi raqamli tugmalardan foydalanishi mumkin. Yakka o‘yinda 1, 2, 3 mos bonusni darhol ishlatadi. F yoki Shift + Space raketani tanlamay orqaga otadi. Pauza va davom ettirish uchun Esc bosing.

Gazni bosib turing. Tekis yo‘lda odatiy tezlik 205 km/soat, nitro bilan taxminan 294 km/soat. Tezlik oshganda kamera kengroq joyni ko‘rsatadi va kadr chetlari biroz xiralashadi. Tepalikka chiqishda sekinlashasiz, pastga tushishda tezlashasiz. Rulni qisqa bossangiz, mashina ozgina buriladi. Burilishdan oldin gazni qo‘yib yuborish yoki tormozlash mumkin.

## Rejimlar va xaritalar

- **Klassik** rejimda ko‘p yo‘llar uch davrali. Sport zalida bitta katta oval davra, koridorda esa alohida start va marrali ilonizi sprint bor. Har bir xaritaning eng yaxshi vaqti alohida saqlanadi.
- **Saralash** rejimida yetakchi birinchi davrani tugatganda oxirgi o‘rindagi mashina chiqadi. Keyin har 15 soniyada yana bittadan mashina chiqadi. Oxirida qolgan mashina yutadi. Koridorda marradan o‘tgan mashina bosib o‘tgan masofasini saqlagan holda startdan davom etadi.
- Ikkala rejimni ham yakka yoki bitta ekranda ikki kishi o‘ynashi mumkin. Poygada jami oltita mashina qatnashadi.

Xarita kartochkasida yo‘l chizmasi va masofasi ko‘rinadi. Keng ekranda tanlangan yo‘lning balandligi va tuzoqlari ham ko‘rsatiladi.

| Joy | Yo‘l va xavflar |
| --- | --- |
| Stadion | Yugurish yo‘lagi, to‘siqlar, tikan va suv |
| Shahar | Asfalt, yo‘l to‘sig‘i, shina va moy |
| Maktab hovlisi | O‘rindiq, gul tuvagi, loy va suv |
| Bog‘ | Daraxtlar, xoda, suv va loy |
| Parta | Katakli qog‘oz, penal, o‘chirg‘ich va yelim |
| Kutubxona | Kitob javonlari, qizil gilam, siyoh va yelim |
| Koridor | Shkaflar, keskin burilishlar, suv va yelim |
| Oshxona | Katakli pol, patnis, sharbat va qiyom |
| Sport zali | Parket, basketbol to‘pi, suv va gilamcha |
| Kimyo xonasi | Kolbalar, probirkalar, ko‘pik va elektr |
| Dalalar | Shamol tegirmonlari, pichan, loy va xodalar |
| Sinfxonalar | Eshiklar, partalar, stullar va siyoh |

Yo‘l ikkiga ajralgan joyda oldindan chap yoki o‘ng tarmoqqa buriling. O‘rtadagi bo‘shliqqa yoki partadan pastga tushgan mashina qisqa vaqtdan keyin yo‘lga qaytadi.

## Bonuslar

Har davrada yo‘l uzunligiga qarab 12–22 qator, har qatorda uch xil bonus bor. Belgining ustidan o‘tib uni oling. Olingan bonus 3 soniyada qaytadi. Mashinada uchtagacha bonus saqlanadi, tanlangan belgi ramka bilan ajratiladi.

- **Nitro** mashinani 0,24 soniya sal sekinlatadi, keyin odatdagi nitro tezligiga chiqaradi. B bilan oldinga, N bilan orqaga tezlanasiz.
- **Qog‘oz raketa** tanlangan tomondagi eng yaqin raqibni 5 soniyagacha quvadi, nishonga yetmasa portlaydi. Tekkan mashina taxminan 25° buriladi va boshqaruvi vaqtincha qiyinlashadi.
- **Siyoh** B yoki N bosilganda orqaga to‘kiladi. Bo‘sh joy bo‘lmasa, bonus saqlanadi. Siyoh tezlikni pasaytirib, mashinani muz ustidagidek sirpantiradi. Ikki xil mashina sirpangach, dog‘ yo‘qoladi.
- **Zarba to‘lqini** yaqin raqiblarni itaradi va uchib kelayotgan raketalarni parchalaydi.
- **Qalqon** 5 soniya himoya beradi. U raketa, siyoh va zarba to‘lqinidan saqlaydi, to‘qnashuvda surilishni kamaytiradi.

## Musiqa va sozlamalar

[Veb-nusxada](https://paper-race-inky.vercel.app/) menyu uchun bitta, poyga uchun ikkita original trek bor. Brauzer avtomatik ijroni to‘xtatsa, **Musiqani yoqish** tugmasini bosing. Poyga boshlangach, treklar navbat bilan yangraydi.

**Sozlamalar → MP3 tanlash** orqali o‘z fayllaringizni tinglashingiz mumkin. Ular serverga yuborilmaydi va sahifani yangilaguncha ijro etiladi. Birinchi trek menyuda, qolganlari poygada yangraydi. Bitta trek tanlasangiz, u ikkala joyda ham takrorlanadi. Standart treklarga qaytish uchun **O‘yin musiqasi** tugmasini bosing.

Oflayn nusxada o‘z musiqangizni doimiy ishlatish uchun MP3 fayllarni `music` papkasiga joylab, `npm run build` buyrug‘ini qayta bajaring. U yerda MP3 bo‘lmasa, o‘yin `soundtrack` papkasidagi uchta trekdan foydalanadi.

Sozlamalarda musiqa, o‘yin ovozi, effektlar va motor balandligini foizda o‘zgartiring. O‘yin ovozi effektlar va motorni birgalikda boshqaradi. Til, ovoz, mashg‘ulot holati va rekord brauzerning mahalliy xotirasida saqlanadi. Boshqa brauzer, profil yoki boshqa manzildagi HTML faylida natijalar alohida bo‘lishi mumkin.

## Dasturchi uchun

Node.js muhitida bog‘liqliklarni o‘rnatish uchun `npm ci`, o‘yinni yig‘ish uchun `npm run build` buyrug‘ini ishlating. Yig‘ishda `music` papkasidagi MP3 fayllar ro‘yxati tuziladi. Natijada `game.js` va `Paper Rush.html` yangilanadi. Shriftlar va Three.js litsenziyalari `licenses` papkasida berilgan.

- `npm test` poyga qoidalari va mashg‘ulotni tekshiradi.
- `npm run build:web` dan so‘ng `node test/web.cjs` veb-nusxani mahalliy HTTP server orqali Chrome’da tekshiradi.
- `node test/browser.cjs` Chrome’da mustaqil HTML, menyular va sozlamalarni tekshiradi.
- `node test/practice.cjs` mahalliy fayllar orqali mashg‘ulot bosqichlari va musiqa navbatini tekshiradi.
- `node test/modes.cjs` ikkita boshqaruv to‘plami, ekran bo‘linishi va sozlamalarni saqlashni tekshiradi.
- `node test/venues.cjs` barcha xaritalarni WebGL’da chizib tekshiradi. `--previews` bilan menyudagi rasmlarni yangilaydi. So‘ng o‘yinni qayta yig‘ing.
- `src/track.js`, `src/race.js` va `src/practice.js` trassa, fizika, bonuslar va mashg‘ulotni boshqaradi.
- `src/model.js`, `src/geometry.js`, `src/room.js`, `src/venues.js`, `src/camera.js`, `src/motion.js` va `src/renderer.js` modellar, manzaralar, trassa, kamera va animatsiyalarni yaratadi.
- `src/main.js`, `src/ui.js`, `style.css` va `race.css` menyular, tillar va boshqaruvni belgilaydi.
- `src/audio.js` menyu va poyga musiqasi, mahalliy MP3 fayllar va sakkizta tayyor ovoz effektini ijro etadi.
