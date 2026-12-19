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
  premium: { label: 'Premium', steelOut: 1.5, steelIn: 1.2, frameSteel: 2.0, leafThk: 100, frameDepth: 110, contours: 3,
    seal: '3 kontur: 2 ta EPDM rezina + 1 ta magnitli', filler: 'Bazalt paxta + PPU ko‘pik (ikki qatlam)',
    ribs: '4 ta vertikal + 3 ta gorizontal profil', hingeTxt: 'tashqi, podshipnikli, kuchaytirilgan', pins: 4, bolts: 7 },
  duo: { label: '1,5 tavaqali', steelOut: 1.5, steelIn: 1.0, frameSteel: 2.0, leafThk: 90, frameDepth: 100, contours: 2,
    seal: '2 kontur: EPDM rezina, ikkala tavaqada', filler: 'Bazalt mineral paxta, 45 kg/m³',
    ribs: 'har tavaqada 3 vertikal + 2 gorizontal', hingeTxt: 'tashqi, podshipnikli (2+2)', pins: 4, bolts: 6 }
};

/* Standart o'lchamlar va nostandart chegaralar (quti tashqi o'lchami, mm) */
export const SIZES = {
  single: { std: [[860, 2050], [960, 2050]], w: [700, 1150], h: [1800, 2400], def: 1 },
  double: { std: [[1200, 2050], [1400, 2050]], w: [1100, 1700], h: [1900, 2400], def: 0 }
};

/* hinge: tashqaridan qaraganda petlya qaysi tomonda (L/R). n: petlyalar soni.
   double: 1,5 tavaqali — katta tavaqa petlya tomonida, kichigi qarshi tomonda. */
export const MODELS = [
  { id: 'zd-01', name: 'ZD-01 Klassik', tier: 'standart', hinge: 'L', n: 2, hw: 'chrome',
    out: { k: 'poroshok', t: 'Kukunli bo‘yoq «antik kumush», dekor chiziqlar' }, inn: { t: 'MDF 10 mm, oq yasen, klassik frezer', mm: 10 },
    desc: 'Metall tashqi tomon va oq klassik ichki panel. Kvartira va ofis uchun.' },
  { id: 'zd-02', name: 'ZD-02 Ko‘zgu', tier: 'standart', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 10 mm, grafit, vertikal molding', mm: 10 }, inn: { t: 'MDF 10 mm, oq, o‘rtada ko‘zgu', mm: 10 },
    desc: 'Ichki tomonida to‘liq bo‘yli ko‘zgu — dahliz uchun qulay.' },
  { id: 'zd-03', name: 'ZD-03 Grafit Line', tier: 'standart', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, grafit, vertikal reyka frezer', mm: 16 }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Zamonaviy reyka bezakli tashqi panel, klassik oq ichki tomon.' },
  { id: 'zd-04', name: 'ZD-04 Beton Loft', tier: 'premium', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, beton + gorizontal reyka, qora shisha chiziq', mm: 16 }, inn: { t: 'MDF 16 mm, oq, geometrik frezer', mm: 16 },
    desc: 'Loft uslubidagi beton tekstura va qora shisha qo‘yilmasi.' },
  { id: 'zd-05', name: 'ZD-05 Romb Wood', tier: 'premium', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yong‘oq + 3D romb panel, qora shisha', mm: 16 }, inn: { t: 'MDF 16 mm, oq, vertikal reyka', mm: 16 },
    desc: 'Yog‘och va 3D romb naqsh uyg‘unligi — hovli uyi uchun.' },
  { id: 'zd-06', name: 'ZD-06 Geometriya', tier: 'premium', hinge: 'L', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yog‘och tekstura, geometrik frezer + qora reyka', mm: 16 }, inn: { t: 'MDF 16 mm, oq, klassik filenka', mm: 16 },
    desc: 'Geometrik kesimli yog‘och panel — eng yorqin dizayn.' },
  { id: 'zd-07', name: 'ZD-07 Line Wood', tier: 'premium', hinge: 'R', n: 3, hw: 'dark',
    out: { k: 'mdf', t: 'MDF 16 mm, yog‘och chiziq + kulrang vertikal frezer', mm: 16 }, inn: { t: 'MDF 16 mm, oq, qora shisha qo‘yilmalar', mm: 16 },
    desc: 'Sokin kulrang reyka va issiq yog‘och chizig‘i.' },
  { id: 'zd-08', name: 'ZD-08 Duo Klassik', tier: 'duo', hinge: 'L', n: 2, hw: 'chrome', double: true,
    out: { k: 'poroshok', t: 'Kukunli bo‘yoq «antik», dekor chiziqlar' }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Keng kirish uchun 1,5 tavaqali eshik: katta tavaqa har kuni, kichigi kerak bo‘lganda ochiladi.' },
  { id: 'zd-09', name: 'ZD-09 Duo Grafit', tier: 'duo', hinge: 'L', n: 2, hw: 'dark', double: true,
    out: { k: 'mdf', t: 'MDF 10 mm, grafit, vertikal reyka', mm: 10 }, inn: { t: 'MDF 10 mm, oq, klassik filenka', mm: 10 },
    desc: 'Grafit reykali 1,5 tavaqali eshik — xususiy uy va ofis uchun. Ikkala tavaqa ochilganda kirish to‘liq kengayadi.' }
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
