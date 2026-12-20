/* ===================================================================
   ZIRHDOOR 3D showroom — MA'LUMOTLAR
   Barcha texnik qiymatlar shu faylda. Zavod ma'lumotlari kelganda
   faqat shu yerni tahrirlang. DRAFT=false qilsangiz «Qoralama»
   yozuvi saytdan olib tashlanadi.
   =================================================================== */
export const DRAFT = true;

export const TIERS = {
  standart: { label: 'Standart', steelOut: 1.2, steelIn: 1.0, frameSteel: 1.5, leafThk: 75, frameDepth: 90, contours: 2,
    seal: '2 kontur: EPDM rezina (quti + tavaqa)', filler: 'Bazalt mineral paxta, 45 kg/m³',
    ribs: '3 ta vertikal + 2 ta gorizontal profil', hingeTxt: 'tashqi, podshipnikli', pins: 3, bolts: 5 },
  comfort: { label: 'Comfort', steelOut: 1.5, steelIn: 1.0, frameSteel: 2.0, leafThk: 90, frameDepth: 100, contours: 3,
    seal: '3 kontur: EPDM rezina', filler: 'Bazalt mineral paxta, 60 kg/m³',
    ribs: '4 ta vertikal + 2 ta gorizontal profil', hingeTxt: 'tashqi, podshipnikli', pins: 3, bolts: 6 },
  premium: { label: 'Premium', steelOut: 1.5, steelIn: 1.2, frameSteel: 2.0, leafThk: 100, frameDepth: 110, contours: 3,
    seal: '3 kontur: 2 ta EPDM rezina + 1 ta magnitli', filler: 'Bazalt paxta + PPU ko‘pik (ikki qatlam)',
    ribs: '4 ta vertikal + 3 ta gorizontal profil', hingeTxt: 'tashqi, podshipnikli, kuchaytirilgan', pins: 4, bolts: 7 }
};

/* Ruchka (qulf) turlari */
export const HANDLES = {
  klassik: { label: 'Klassik', long: 'Klassik bosiladigan ruchka', desc: 'Bosiladigan ruchka, silindrli va suvaldali qulf, mexanik kalit' },
  hitech: { label: 'Hi-tech', long: 'Hi-tech ruchka', desc: 'Qora mat, ixcham kvadrat qoplamalar va zamonaviy ruchka' },
  smart: { label: 'Elektron · Face ID', long: 'Elektron qulf (Face ID)', desc: 'Aqlli qulf: yuzni tanish va boshqa ochish usullari' }
};
/* Qulflash tartibi (Instagram videolaridagi eshiklar asosida) */
export const LOCKING = {
  mech: 'Yuqorida — suvaldali qulf (uzun kalit), pastda — silindrli qulf va ruchka; ichkaridan tungi zasov bilan yopiladi',
  smart: 'Aqlli qulf: yuz, barmoq izi, PIN yoki karta bilan ochiladi; eshik yopilganda rigellar avtomatik qulflanadi, zaxira mexanik kalit bor'
};
/* Videolardagi aqlli qulflar ko'rsatgan ochish usullari */
export const SMART = ['3D yuzni tanish (AI kamera)', 'Barmoq izi', 'PIN-kod', 'IC karta / NFC', 'Telefon ilovasi', 'Mexanik zaxira kalit', 'Ichki video-ekran (ko‘zcha o‘rnida)'];

/* Showroom bilan bog'lanish */
export const CONTACT = {
  address: 'Sergeli, «Index» bozori, E1-1119',
  geo: [41.200307, 69.237606],   /* Tashkent INDeX bozori (Yandex xarita koordinatasi) */
  phones: ['+998 95 028 98 88', '+998 91 008 78 88'],
  instagram: 'https://www.instagram.com/zirhdoor/',
  tgChannel: 'https://t.me/sinogate',
  tgManager: 'https://t.me/zirhdoor'
};

/* Smart lock videolari (vid/ papkasida) */
export const VIDEOS = [
  { src: 'vid/lock1.mp4', poster: 'vid/lock1.jpg', t: 'Aqlli qulf: yuz va barmoq izi' },
  { src: 'vid/lock2.mp4', poster: 'vid/lock2.jpg', t: 'Ichki video-ekranli qulf' },
  { src: 'vid/lock3.mp4', poster: 'vid/lock3.jpg', t: 'Kumush rangli aqlli qulf' },
  { src: 'vid/lock4.mp4', poster: 'vid/lock4.jpg', t: 'AI kamera: 3D yuzni tanish' }
];

/* Standart o'lchamlar va nostandart chegaralar (quti tashqi o'lchami, mm) */
export const SIZES = {
  single: { std: [[860, 2050], [960, 2050]], w: [700, 1150], h: [1800, 2400], def: 1 },
  double: { std: [[1200, 2050], [1400, 2050]], w: [1100, 1700], h: [1900, 2400], def: 0 }
};

/* hinge: tashqaridan qaraganda petlya qaysi tomonda (L/R). n: petlyalar soni.
   double: 1,5 tavaqali — katta tavaqa petlya tomonida, kichigi qarshi tomonda. */
export const MODELS = [
  { id: 'zd-01', name: 'ZD-01 Klassik', tier: 'standart', handle: 'klassik', hinge: 'L', n: 2, hw: 'chrome',
    out: { k: 'poroshok', t: 'Kukunli bo‘yoq «antik kumush», dekor chiziqlar' }, inn: { t: 'MDF 10 mm, oq yasen, klassik frezer', mm: 10 },
    desc: 'Metall tashqi tomon va oq klassik ichki panel. Kvartira va ofis uchun.' },
  { id: 'zd-02', hand: [.07, .5], name: 'ZD-02 Ko‘zgu', tier: 'standart', handle: 'klassik', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 10 mm, grafit, vertikal molding', mm: 10 }, inn: { t: 'MDF 10 mm, oq, o‘rtada ko‘zgu', mm: 10 },
    desc: 'Ichki tomonida to‘liq bo‘yli ko‘zgu — dahliz uchun qulay.' },
  { id: 'zd-08', hand: [.87, .52], name: 'ZD-08 Duo Klassik', tier: 'standart', handle: 'klassik', hinge: 'L', n: 2, hw: 'chrome', double: true,
    out: { k: 'poroshok', t: 'Kukunli bo‘yoq «antik», dekor chiziqlar' }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Keng kirish uchun 1,5 tavaqali eshik: katta tavaqa har kuni, kichigi kerak bo‘lganda ochiladi.' },
  { id: 'zd-03', hand: [.07, .5], name: 'ZD-03 Grafit Line', tier: 'comfort', handle: 'hitech', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, grafit, vertikal reyka frezer', mm: 16 }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Zamonaviy reyka bezakli tashqi panel, klassik oq ichki tomon.' },
  { id: 'zd-04', hand: [.07, .535], name: 'ZD-04 Beton Loft', tier: 'comfort', handle: 'hitech', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, beton + gorizontal reyka, qora shisha chiziq', mm: 16 }, inn: { t: 'MDF 16 mm, oq, geometrik frezer', mm: 16 },
    desc: 'Loft uslubidagi beton tekstura va qora shisha qo‘yilmasi.' },
  { id: 'zd-09', hand: [.9, .53], name: 'ZD-09 Duo Grafit', tier: 'comfort', handle: 'hitech', hinge: 'L', n: 2, hw: 'dark', double: true,
    out: { k: 'mdf', t: 'MDF 10 mm, grafit, vertikal reyka', mm: 10 }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Grafit reykali 1,5 tavaqali eshik — xususiy uy va ofis uchun. Ikkala tavaqa ochilganda kirish to‘liq kengayadi.' },
  { id: 'zd-05', hand: [.1, .535], name: 'ZD-05 Romb Wood', tier: 'premium', handle: 'hitech', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yong‘oq + 3D romb panel, qora shisha', mm: 16 }, inn: { t: 'MDF 16 mm, oq, vertikal reyka', mm: 16 },
    desc: 'Yog‘och va 3D romb naqsh uyg‘unligi — hovli uyi uchun.' },
  { id: 'zd-06', code: 'MM 8012', hand: [.85, .5], name: 'ZD-06 Geometriya', tier: 'premium', handle: 'hitech', hinge: 'L', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yog‘och tekstura, geometrik frezer + qora reyka', mm: 16 }, inn: { t: 'MDF 16 mm, oq, klassik filenka', mm: 16 },
    desc: 'Geometrik kesimli yog‘och panel — eng yorqin dizayn.' },
  { id: 'zd-07', code: 'MM 8011', hand: [.13, .52], name: 'ZD-07 Line Wood', tier: 'premium', handle: 'hitech', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yog‘och chiziq + kulrang vertikal frezer', mm: 16 }, inn: { t: 'MDF 16 mm, oq, qora shisha qo‘yilmalar', mm: 16 },
    desc: 'Sokin kulrang reyka va issiq yog‘och chizig‘i.' },
  { id: 'zd-10', name: 'ZD-10 Smart Line', tier: 'premium', handle: 'smart', hinge: 'R', n: 3, hw: 'dark', lock: [.06, .55],
    out: { k: 'mdf', t: 'MDF 16 mm, antrasit, mayda vertikal reyka', mm: 16 }, inn: { t: 'MDF 16 mm, antrasit, silliq (namuna ko‘rinish)', mm: 16 },
    desc: 'Yuzni tanib ochiladigan aqlli qulfli eshik: kalit kerak emas. Ichki tomon ko‘rinishi namuna.' },
  { id: 'zd-11', name: 'ZD-11 Smart Grid Duo', tier: 'premium', handle: 'smart', hinge: 'R', n: 2, hw: 'dark', double: true, mainFrac: .72, lock: [.08, .56],
    out: { k: 'mdf', t: 'MDF 16 mm, grafit katak naqsh + bej to‘lqinli chiziq', mm: 16 }, inn: { t: 'MDF 16 mm, och kulrang (namuna ko‘rinish)', mm: 16 },
    desc: 'Aqlli qulfli 1,5 tavaqali eshik: katta tavaqa yuz orqali ochiladi, kichigi kerak bo‘lganda. Ichki tomon ko‘rinishi namuna.' }
];

/* Tashqi omillar laboratoriyasi — namoyish matnlari (sinov natijasi emas) */
export const FACTORS = [
  { id: 'rain', name: 'Yomg‘ir', out: 'Kuchli yomg‘ir', inn: 'Quruq',
    how: t => [`${t.contours} kontur rezina zichlagich suvni ichkariga o‘tkazmaydi`, 'Kukunli bo‘yoq va MDF qoplamasi namlikdan himoyalaydi', 'Ostona (porog) suvni tashqariga yo‘naltiradi'] },
  { id: 'snow', name: 'Qor, −30°C', out: '−30°C', inn: '+22°C',
    how: t => [`${t.filler} issiqlikni ushlab qoladi`, `Tavaqa qalinligi ${t.leafThk} mm — sovuq ko‘prik kamayadi`, 'Rezina konturlar sovuq havo oqimini to‘sadi'] },
  { id: 'heat', name: 'Jazirama, +50°C', out: '+50°C', inn: '+24°C',
    how: t => ['Kukunli bo‘yoq quyosh nuriga (UV) chidamli', `To‘ldirgich issiqni ichkariga o‘tkazmaydi`, 'Metall kengayganda ham qulf va petlyalar ravon ishlaydi'] },
  { id: 'noise', name: 'Shovqin', out: '≈ 85 dB', inn: '≈ 35 dB',
    how: t => [`Ikki qavat po‘lat (${t.steelOut} + ${t.steelIn} mm) va to‘ldirgich tovushni yutadi`, `${t.contours} kontur rezina tirqishlarni yopadi`, 'Ko‘cha shovqini ichkarida suhbat darajasigacha pasayadi'] },
  { id: 'wind', name: 'Chang va shamol', out: 'Kuchli shamol', inn: 'Toza havo',
    how: t => ['Zichlagich chang va qumni ichkariga kiritmaydi', `Quti profili ${t.frameSteel} mm — shamol bosimida qiyshaymaydi`, 'Petlyalar eshikni tebranishsiz ushlaydi'] },
  { id: 'break', name: 'Buzishga urinish', out: 'Lom bilan urinish', inn: 'Himoyalangan',
    how: t => [`${t.bolts} ta rigel qutiga chuqur kiradi`, `${t.pins} ta yechilishga qarshi shtir petlya tomonini ushlaydi`, 'Zirhli qoplama qulf silindrini burg‘ulashdan saqlaydi'] }
];
