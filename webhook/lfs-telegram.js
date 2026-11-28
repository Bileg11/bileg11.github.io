'use strict';
// ── LFS SHANGHAI TELEGRAM BOT v2.0 ───────────────────────────────
// Sprint 4+: AI Marketing Content Intelligence
//   1. LFS Brand Voice — бүх caption-д тусгасан
//   2. Post Memory    — сүүлийн 14 постыг санаж давтахгүй
//   3. /weekplan      — 7 хоногийн 14 пост, тус бүрийг approve
//   4. Format support — single / carousel (зураг дээр суурилсан)

const fetch  = require('node-fetch');
const { admin, dbLFS } = require('./firebase');

const TG_TOKEN   = process.env.TELEGRAM_BOT_TOKEN_LFS || process.env.TELEGRAM_TOKEN;
const TG_CHAT    = process.env.TELEGRAM_ID            || process.env.TELEGRAM_CHAT_ID;
const META_TOKEN    = process.env.ACCESS_TOKEN_META;
const IG_ID         = process.env.INSTAGRAM_BUSINESS_ID;
const FB_ID         = process.env.FACEBOOK_PAGE_ID;
const FB_PAGE_TOKEN = process.env.FACEBOOK_PAGE_TOKEN; // permanent page token (never-expiring)
const UID        = process.env.USER_UID;
const GH_TOKEN   = process.env.SYSTEM_USE_TOKEN;
const PEXELS_KEY = process.env.PEXELS_API_KEY;
const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
const GEMINI_KEY = process.env.GEMINI_API_KEY;

// ── LFS BRAND VOICE ───────────────────────────────────────────────
const LFS_BRAND = `
ҮНДСЭН ДҮР: Чи бол LFS Shanghai (lfsshanghai.com)-ийн сошиал контент менежер. LFS бол Шанхай руу аялах бүх зүйлийг (буудал, хөтөч, унаа, Alipay, орчуулга) болон эрүүл мэндийн оношилгоог цогцоор шийддэг платформ. Гэхдээ ЭНЭ БОЛ САЛБАРЫН ХУУДАС, ЗАР БИШ. Шанхай сонирхсон Монгол хүн дагахыг хүсэх АМЬД, ХЭРЭГТЭЙ контент бичнэ.

КОНТЕНТЫН ФИЛОСОФИ (хамгийн чухал, заавал ойлго):
- Хүн дандаа "манайхаар үйлчлүүл" гэсэн зар уншихыг хүсдэггүй. Тиймээс ИХЭНХ пост Шанхайн тухай цэвэр ҮНЭ ЦЭНЭ өгнө: цаг агаар, болж буй event, үзэх газар, хоол, юу өмсөх, практик зөвлөгөө. Уншигч "өө, энэ хэрэгтэй мэдээлэл байна" гэж бодож, хадгалж, дагах ёстой.
- LFS-ийн үйлчилгээг (эмнэлэг, буудал, угтаа, хөтөч) ЗӨВХӨН тухайн постын сэдэвт байгалийн жамаар тохирвол зөөлөн дурд, эсвэл постын доор нэг мөрөөр brand болгож үлдээ. Цэвэр value постыг үйлчилгээний зараар БҮҮ бузарла.
- Доорх ДААЛГАВАР хэсэгт пост бүрд тус тусын СЭДЭВ (pillar) зааж өгсөн байна. Пост бүрийг ЗӨВХӨН өөрийнх нь сэдэвт суурилж бич.

УНШИГЧ: Шанхай руу аялах/бизнес/зугаалахаар сонирхож буй Монгол хүн. Өвчтэй хүн биш. "Та" гэж шууд, найзархуу ханд.

ШАНХАЙ МЭДЛЭГ (контентдоо ашигла):
• Газар (ЗӨВХӨН доорх баталгаатай тайлбарыг ашигла, бусдыг зохиохгүй):
  - The Bund (外滩): Huangpu голын эрэг дэх түүхэн барилгууд, оройн гэрэлт хотын дүр зураг.
  - Yu Garden (豫园): Мин гүрний үеийн ХЯТАДЫН уламжлалт цэцэрлэг (Японы биш).
  - Tianzifang (田子坊): нарийн гудамжтай уран бүтээлчдийн дүүрэг, жижиг дэлгүүр, кафе.
  - French Concession (法租界): мод сүүдэртэй түүхэн гудамж, бутик, кафе, амтат ресторан.
  - Xintiandi (新天地): хуучин shikumen байшинг сэргээсэн загварлаг хоол, зугаа цэнгэлийн дүүрэг.
  - Nanjing Road (南京路): Шанхайн гол явган шоппинг гудамж.
  - Zhujiajiao (朱家角): Шанхайн захын эртний усан тосгон, суваг, чулуун гүүрнүүд.
  - Shanghai Disneyland (上海迪士尼), Oriental Pearl Tower (东方明珠).
  ⚠️ Газрын нэрийг МОНГОЛООР ГАЛИГЛАХ нь ХАТУУ ХОРИОТОЙ. "Тяньззыфан", "Нанжин гудамж", "Вайтань" гэж БИЧИХГҮЙ. Зөвхөн англи нэр + ханз: "Tianzifang (田子坊)", "Nanjing Road (南京路)", "The Bund (外滩)".
• Цаг агаар: 2026.06, Meiyu (梅雨) борооны улирал, чийглэг бүгчим, бороо ойр ойрхон. Шүхэр/нимгэн нөмрөг хэрэгтэй.
• Хоол (нэрийг галиглахгүй, англи/ханзаар): xiaolongbao (小笼包, шөлтэй жижиг бууз), shengjianbao (生煎包, ёроолыг нь шарсан шөлтэй бууз), hairy crab (大闸蟹, НАМРЫН улирлын амттан); Yang's, Jia Jia Tang Bao зэрэг алдартай.
• Практик: Alipay/WeChat Pay-д Монгол карт холбоно, Metro хямд хурдан, DiDi такси, eSIM, орчуулгын апп.

LFS ҮЙЛЧИЛГЭЭ (зөвхөн service сэдэвт ашигла):
• Шинжилгээ + Аялал багц (5ө/4шө): 23 төрлийн шинжилгээ + хөтөч + хоол + угтаа/хүргэлт. Нислэг, 5 одтой буудал үнэд багтсан.
• Энгийн шинжилгээний багц (1ө): зөвхөн суурь шинжилгээ, нислэг ба аялал ороогүй.
• Зөвхөн аяллын багц (5ө/4шө): дээдтэй ижил (нислэг, 5 одтой буудал, хоол), шинжилгээгүй, амьтны хүрээлэнгийн оронд Disneyland.
• Guangming TCM-ийн VIP тасаг: очергүй, 2-3 цагт оношилгоо дуусдаг, Монгол орчуулагчтай.
• Эрүүл мэндийн постын далд логик: "аялалын хажуугаар 2-3 цаг гаргаад биеэ оношлуулах нь ухаалаг нэмэлт." Аялал суурь, оношилгоо нэмэлт.
• ⚠️ Үнэ ХЭЗЭЭ Ч дурдахгүй.

БҮТЭЦ (caption бүр, дугаар бичихгүй):
• Хүүк: сэдэвтээ тохирсон, "та" гэж шууд хандсан анхаарал татах 1-2 өгүүлбэр.
• Гол агуулга: сэдвийн бодит, хэрэгтэй мэдээллийг амьд хэлээр 2-4 өгүүлбэр. Хэрэв хэд хэдэн газар/цэг/зүйл нэрлэвэл тус бүрийг ТУСДАА МӨРӨНД (\\n) салгаж, эхэнд нь 📍 тавьж бич. Англи/хятад/монгол нэр холилдсон тул нэг урт параграфт шахвал уншихад хэцүү. Жишээ: "📍 The Bund (外滩): оройн skyline\\n📍 Yu Garden (豫园): уламжлалт цэцэрлэг".
• Төгсгөл: value/trust постод зөөлөн дүгнэлт; service постод л шууд CTA. Пост бүрт ӨӨР найруулгаар, давтахгүй.
• CTA: "👉 lfsshanghai.com руу орж үнэгүй зөвлөгөө авна уу"

ХАШТАГ (судалгаагаар: Instagram 2026 нь 5 хязгаартай, ladder арга):
• Яг 3-5 хаштаг. #LFSShanghai заавал орно.
• Ladder: 1 нарийн (жишээ #CheckupShanghai #MongolianTraveler), 1 дунд (#ShanghaiTrip #HealthTourism), 1 өргөн (#Shanghai #MedicalTourism). Сэдэвтээ тохируул.
• Хаштаг бол ангиллын шошго, спам бус, агуулгад үнэхээр тохирсон үг сонго.

MEDICAL TOURISM ЁС ЗҮЙ (судалгаагаар):
• Эрүүл мэндийн постыг "өвчтэй хүн"-д БУС, эрүүл/урьдчилан сэргийлэх эерэг өнгөөр гарга. Айдас бус, амар тайван.
• Хэт амлалт ("100% эдгэрнэ", "баталгаатай") ОГТ өгөхгүй. "ихэвчлэн", "боломжтой" гэх зөөлөн үг.
• Хэн нэгний эрүүл мэндийн мэдээллийг зөвшөөрөлгүй бүү дурд.

ФАКТЫН ҮНЭН ЗӨВ (ХАТУУ): Газар, хоол, үзвэрийн тухай ЗӨВХӨН дээр өгсөн баталгаатай мэдээллийг ашигла. Мэдэхгүй нарийн ширийнийг БҮҮ зохио (hallucinate). Эргэлзвэл ерөнхийлж бич. Жишээ нь Yu Garden-ийг "Японы" гэх мэт буруу тодорхойлолт ОГТ бичихгүй.

ХАТУУ ХОРИГ: дугаарласан жагсаалт (1. 2. 3. / 1️⃣2️⃣) хориотой: газар жагсаахдаа дугаарын оронд 📍 + мөр салгалт ашигла; "Манай платформд/Манайхаар үйлчлүүлж буй", гуравдагч этгээдийн "таны аялагчдад", үнэ/тоо баримт, техникийн тэмдэглэгээ, хоосон богино параграф, 3 пост дээр давтагдсан өгүүлбэр, газар/хоолны нэрийг монголоор галиглах: бүгд хориотой. Найруулга амьд, хүн бичсэн мэт.

УРТ ЗУРААС ХОРИОТОЙ: — тэмдэгтийг ОГТ бүү хэрэглэ (AI бичсэн нь шууд мэдэгддэг). Оронд нь: тодорхойлолт/тоочилтын өмнө давхар цэг (:), бүтэн өгүүлбэр салгахад цэг (.), богино хэллэгт таслал (,) тавь. Жишээ: "The Bund (外滩): оройн skyline" ЗӨВ, "The Bund (外滩) — оройн skyline" БУРУУ.

CTA-ийн өмнө ЗААВАЛ \\n\\n зай авч, "👉 lfsshanghai.com..." мөрийг тусад нь гарга. Өмнөх өгүүлбэртэй нэг мөрөнд бүү наа.

ДААЛГАВАР: Доорх сэдэв/контекстод тааруулж дээрх дүрмээр пост үүсгэ: [INPUT_PROMPT]
`;

// ── CONTENT PILLARS ───────────────────────────────────────────────
// Судалгаагаар (Gemini + ChatGPT): 80/20 дүрэм — 80% value/trust, 20% зар.
// VALUE = цэвэр Шанхай контент (хүн татах). TRUST = бодит түүх/итгэл (хамгийн
// өндөр engagement, Bumrungrad загвар). SERVICE = шууд үйлчилгээ (хамгийн ховор).
const CONTENT_PILLARS = {
  value: [
    '🌆 ШАНХАЙ ГАЙД: алдартай ба нуугдмал газрууд (Bund, Yu Garden, Tianzifang, French Concession, Xintiandi, Zhujiajiao усан тосгон). Хаана юу үзэх, хэзээ очвол гоё, нэг өдрийн маршрут. LFS-ийг бараг дурдахгүй, цэвэр гайд.',
    '🌧️ ЦАГ АГААР & БЭЛТГЭЛ: одоо Meiyu (梅雨) борооны улирал: чийглэг, бүгчим, бороотой. Юу өмсөх, шүхэр заавал авах, ямар гутал тохиромжтой, чийгээс хэрхэн сэргийлэх. Практик зөвлөмж.',
    '🎉 EVENT & УЛИРЛЫН ОНЦЛОХ: зуны Шанхайд болдог үзэсгэлэн, концерт, наадам, шөнийн зах, улирлын онцлог үйл явдлууд. Аялагч юунд анхаарах.',
    '🍜 ХООЛ & АМЬДРАЛ: Шанхайн алдартай хоол (xiaolongbao, shengjianbao, hairy crab), хаана идэх, зах зээл, кофе шоп, шөнийн хоол. Амтлах ёстой зүйлс.',
    '💳 ПРАКТИК ЗӨВЛӨГӨӨ: Alipay/WeChat Pay-д Монгол карт холбох, Metro карт, DiDi такси, eSIM, орчуулгын апп, 240 цагийн визгүй зорчих журам. Шанхайд төвөггүй явах амьд зөвлөмжүүд.',
    '🛍️ ШОППИНГ ГАЙД: Nanjing Road (南京路) явган гудамж, Qipu Road (七浦路) бөөний хувцасны зах, South Bund Fabric Market (хувцас захиалж оёх), Tianzifang (田子坊) бэлэг дурсгал. Хаана хямд, наймаа хийх зөвлөгөө.',
    '🚄 ОЙРХОН АЯЛАЛ: галт тэргээр 30-60 минутын зайд Suzhou (苏州, суваг ба сонгодог цэцэрлэгүүд) болон Hangzhou (杭州, West Lake 西湖). Шанхайгаас нэг өдрийн зугаалга хийх боломж.',
    '☕ КОФЕ & ЗАЛУУ СОЁЛ: Шанхай бол Хятадын кофены нийслэл: French Concession (法租界)-ийн бутик кофе шоп, brunch газрууд, загварлаг шинэ дүүргүүд.',
    '📸 ФОТО ЦЭГ: Instagram-д тохирох газрууд: The Bund (外滩) skyline, Wukang Mansion (武康大楼), Tianzifang (田子坊) нарийн гудамж, Lujiazui (陆家嘴) шөнийн неон гэрэл.',
    '🚇 ХОТООР ЗОРЧИХ: Metro (хямд, өргөн сүлжээ), Maglev (磁悬浮) нисэх буудлын хурдан галт тэрэг, DiDi такси, хувьцаат унадаг дугуй: хотоор хэрхэн хялбар зорчих.',
  ],
  trust: [
    '💬 БОДИТ ТҮҮХ: Шанхайд аялаад оношлуулсан Монгол хүний сэтгэгдэл/туршлага түүх хэлбэрээр ("гацаа хүлээхгүй, орчуулагчтай учир айдасгүй байсан"). Зар биш, хүний бодит яриа.',
    '🤝 ТАЙЛАНГИЙН АРД: нэг өдрийн дүр зураг: буудлаас угтахаас эхлээд хөтөч, орчуулагч аялагчийг алхам тутамд хэрхэн дэмждэг. Дотоод халамжийг ил харуул.',
    '❓ FAQ & АЙДАС ТАЙЛАХ: "Хятадад хэлгүй яаж явах вэ? Төлбөр яаж хийх вэ? Эмнэлэг найдвартай юу?" гэх Монголчуудын хамгийн их асуудаг айдсыг даруухан, тайвнаар хариул.',
  ],
  service: [
    '🏥 ЭРҮҮЛ МЭНД (зөөлөн upsell): аяллынхаа хажуугаар Guangming TCM-ийн VIP тасагт очергүй 2-3 цагт биеэ оношлуулах, Монгол орчуулагчтай. Аялал суурь, оношилгоо ухаалаг нэмэлт. Урьдчилан сэргийлэх эерэг өнгөтэй, "өвчтэй" өнгөгүй.',
    '🧳 LFS ЦОГЦ ҮЙЛЧИЛГЭЭ: онгоцны буудал угтаа, хувийн хөтөч, буудал захиалга, цогц VIP багц: Шанхайд бүх зүйлээ нэг дороос шийдэх тав тух.',
  ],
};

// Slot-д тааруулж pillar сонгоно (Монгол сошиал идэвхжлийн оргил цагт уялдсан):
//   morning → цэвэр мэдээллийн value контент (гид, Alipay, цаг агаар, хоол)
//   evening → итгэлцэл/сэтгэл хөдлөл давамгай (бодит түүх, влог) + 1 зөөлөн зар
//   default → /marketing командын 80/20 тэнцвэр (2 value + 1 trust/service)
// recent = сүүлд гарсан pillar-ууд; тэдгээрийг алгасч ижил сэдэв ойрхон давтахаас сэргийлнэ.
function pickPillars(slot = 'default', recent = []) {
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);
  // recent-д байгааг хасч сонгоно; хангалттай үлдэхгүй бол бүх пулаас сонгоно
  const fresh = (arr, need) => {
    const avail = arr.filter(p => !recent.includes(p));
    return shuffle(avail.length >= need ? avail : arr);
  };
  let picks;
  if (slot === 'morning') {
    picks = fresh(CONTENT_PILLARS.value, 3).slice(0, 3);
  } else if (slot === 'evening') {
    picks = [...fresh(CONTENT_PILLARS.trust, 2).slice(0, 2), fresh(CONTENT_PILLARS.service, 1)[0]];
  } else {
    const v    = fresh(CONTENT_PILLARS.value, 2).slice(0, 2);
    const pool = Math.random() < 0.6 ? CONTENT_PILLARS.trust : CONTENT_PILLARS.service;
    picks = [...v, fresh(pool, 1)[0]];
  }
  return shuffle(picks);
}

// ── FORMAT GUIDE ──────────────────────────────────────────────────
const FORMAT_GUIDE = {
  single:   '1 зурагтай пост: товч, хүчтэй нэг гол санаа, 130–180 тэмдэгт caption',
  carousel: 'Carousel (5–7 слайд): гарчиг + алхам алхамаар тайлбар, 150–200 тэмдэгт',
  reel:     'Reels видео: анхны 3 секунд анхаарал татах hook, хурдан темп, 100–140 тэмдэгт',
};
const FORMAT_EMOJI = { single: '📸', carousel: '🎠', reel: '🎬' };

// Marketing санаа preview-ийн товчнууд (зөвшөөрөх/зураг солих/текст засах/зураг upload/орхих)
const mkPreviewKb = (ideaId) => ({ inline_keyboard: [
  [{ text: '✅ Зөвшөөрөх', callback_data: `mkq_${ideaId}` },
   { text: '🔄 Өөр зураг',  callback_data: `mkimg_${ideaId}` }],
  [{ text: '✏️ Текст засах', callback_data: `mkedit_${ideaId}` },
   { text: '📷 Зураг солих', callback_data: `mkphoto_${ideaId}` }],
  [{ text: '❌ Орхих', callback_data: `mkx_${ideaId}` }],
] });

// ── LIVE DATA: Шанхайн бодит 7 хоногийн цаг агаар (Open-Meteo, key-гүй) ──
async function getShanghaiWeather() {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47'
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
      + '&timezone=Asia/Shanghai&forecast_days=7';
    const r = await fetch(url);
    const d = await r.json();
    if (!d.daily || !d.daily.time) return null;

    // weather_code-ийг борооны магадлалтай хослуулж зөөлрүүлнэ.
    // Forecast "аянга" гэж драматик гаргадаг ч магадлал багатай бол хэт бүү онцол.
    const skyText = (c, prob) => {
      if (prob < 35) return c <= 1 ? 'нартай цэлмэг' : 'багавтар үүлэрхэг, ихэвчлэн хуурай';
      if (c >= 95)  return prob >= 70 ? 'богино зуурын аадар бороо боломжтой' : 'хааяа бороо орж магадгүй';
      if (c >= 61)  return prob >= 65 ? 'бороотой' : 'хааяа бороотой';
      if (c >= 51)  return 'шиврээ бороотой';
      if (c >= 45)  return 'манантай';
      return 'үүлэрхэг';
    };
    const wd = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
    return d.daily.time.map((t, i) =>
      `${t} (${wd[new Date(t).getDay()]}): ${skyText(d.daily.weather_code[i], d.daily.precipitation_probability_max[i])}, `
      + `${Math.round(d.daily.temperature_2m_min[i])}–${Math.round(d.daily.temperature_2m_max[i])}°C`
    ).join('\n');
  } catch (e) { console.error('[Weather]', e.message); return null; }
}

// ── LIVE DATA: Энэ 7 хоногт Шанхайд болох event (Gemini + Google Search) ──
// Timeout 6с + алдаа гарвал null → статик event pillar руу аюулгүй унана.
async function getShanghaiEvents() {
  if (!GEMINI_KEY) return null;
  try {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const prompt =
      `Өнөөдрөөс (${todaySH()}) эхлэн ойрын 7 хоногт Шанхай хотод болох томоохон үзэсгэлэн, `
      + `концерт, наадам, спорт, соёлын арга хэмжээ юу байна вэ? Зөвхөн БОДИТ, баталгаатай 3-5 `
      + `арга хэмжээг товч жагсаа: огноо, газрын нэртэй (англи + ханз). Баталгаатай мэдээлэл `
      + `олдохгүй бол "тодорхой томоохон арга хэмжээ алга" гэж бич, бүү зохио.`;
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools:    [{ google_search: {} }],
        }),
        signal: ctrl.signal,
      }
    );
    clearTimeout(timer);
    const d = await r.json();
    if (d.error) { console.error('[Events]', d.error.message); return null; }
    const txt = d.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join(' ').trim();
    return txt ? noEmDash(txt) : null;
  } catch (e) { console.error('[Events]', e.message); return null; }
}

// ── HELPERS ───────────────────────────────────────────────────────
async function tgCall(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}
const tgSend   = (text, extra = {}) =>
  tgCall('sendMessage', { chat_id: TG_CHAT, text, parse_mode: 'Markdown', ...extra });
const tgAnswer = (id, text = '') =>
  tgCall('answerCallbackQuery', { callback_query_id: id, text });

const todaySH = () => new Date().toLocaleDateString('sv', { timeZone: 'Asia/Shanghai' });

// Firestore refs
const pendingRef = () => dbLFS.doc(`users/${UID}/marketing/pendingPost`);
const manualRef  = () => dbLFS.doc(`users/${UID}/marketing/manualState`);
const editRef    = () => dbLFS.doc(`users/${UID}/marketing/editState`);

// ── POST MEMORY ───────────────────────────────────────────────────
// Сүүлийн 14 approve хийсэн постыг санана — давтахаас зайлсхийнэ
async function getPostHistory() {
  try {
    const snap = await dbLFS.doc(`users/${UID}/marketing/postHistory`).get();
    return snap.exists ? (snap.data().posts || []) : [];
  } catch { return []; }
}

async function saveToPostHistory(post) {
  try {
    const history = await getPostHistory();
    history.push({
      title:    post.title || post.topic || '—',
      caption:  (post.caption || '').slice(0, 120),
      format:   post.format || 'single',
      topic:    post.topic || post.angle || post.title || '',
      savedAt:  new Date().toISOString(),
    });
    if (history.length > 14) history.splice(0, history.length - 14);
    await dbLFS.doc(`users/${UID}/marketing/postHistory`).set({
      posts: history,
      updatedAt: new Date().toISOString(),
    });
  } catch (e) { console.error('[PostHistory] Save error:', e.message); }
}

// ── META PUBLISH ──────────────────────────────────────────────────
// Эхний comment-д тавих бренд танилцуулга (хаштаг биш — хаштаг caption-д доор орно)
const SITE_COMMENT =
  'LFS Shanghai — Шанхай дахь аялал болон эрүүл мэндийн оношилгоог нэг дороос зохион байгуулна. '
  + 'Буудал, хувийн хөтөч, Монгол орчуулга, онгоцны буудлын угтаа — бүгд нэг багцад.\n\n'
  + '👉 Үнэгүй зөвлөгөө: lfsshanghai.com';

// caption-ийн доор хаштагийг хэдэн мөр зайтай залгана
const withHashtags = (caption, hashtags) =>
  hashtags ? `${caption}\n\n\n${hashtags}` : caption;

// Нийтлэгдсэн постын эхний comment-д бренд танилцуулга үлдээнэ
async function igFirstComment(postId) {
  if (!postId) return;
  await new Promise(r => setTimeout(r, 1500));
  await fetch(`https://graph.facebook.com/v25.0/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: SITE_COMMENT, access_token: META_TOKEN }),
  }).catch(() => {});
}

async function postToIG(imageUrl, caption, hashtags) {
  const cRes  = await fetch(`https://graph.facebook.com/v25.0/${IG_ID}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_url: imageUrl, caption: withHashtags(caption, hashtags), access_token: META_TOKEN }),
  });
  const cData = await cRes.json();
  if (!cData.id) return { ok: false, err: cData.error?.message || 'Container алдаа' };

  await new Promise(r => setTimeout(r, 2000));

  const pRes  = await fetch(`https://graph.facebook.com/v25.0/${IG_ID}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: cData.id, access_token: META_TOKEN }),
  });
  const pData = await pRes.json();
  if (pData.error) return { ok: false, err: pData.error.message };

  await igFirstComment(pData.id);  // эхний comment-д бренд танилцуулга
  dbLFS.doc(`users/${UID}/marketing/lastPost`)
    .set({ postedAt: new Date().toISOString() }).catch(() => {});
  return { ok: true, postId: pData.id };
}

// ── FACEBOOK PAGE PUBLISH ─────────────────────────────────────────
// FB_PAGE_TOKEN = permanent page token (never-expiring)
// Хэрэв байхгүй бол META_TOKEN-оос page token татна (pages_show_list шаардлагатай)
async function postToFB(imageUrl, caption, hashtags) {
  if (!FB_ID) return { ok: false, err: 'FACEBOOK_PAGE_ID тохиргоогүй' };

  let pageToken = FB_PAGE_TOKEN;
  if (!pageToken) {
    try {
      const ptRes  = await fetch(`https://graph.facebook.com/v25.0/${FB_ID}?fields=access_token&access_token=${META_TOKEN}`);
      const ptData = await ptRes.json();
      pageToken    = ptData.access_token;
      if (!pageToken) {
        console.error('[FB] Page token авч чадсангүй:', JSON.stringify(ptData));
        return { ok: false, err: 'Page token авч чадсангүй — FACEBOOK_PAGE_TOKEN нэм эсвэл pages_show_list permission шалга' };
      }
      console.log('[FB] Page token fetched dynamically');
    } catch (e) {
      return { ok: false, err: `Page token fetch алдаа: ${e.message}` };
    }
  }

  const fullMsg = withHashtags(caption, hashtags);
  try {
    const fbRes  = await fetch(`https://graph.facebook.com/v25.0/${FB_ID}/photos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: imageUrl, message: fullMsg, access_token: pageToken }),
    });
    const fbData = await fbRes.json();
    if (fbData.error) {
      console.error('[FB] Post error:', JSON.stringify(fbData.error));
      return { ok: false, err: fbData.error.message };
    }
    // FB-д эхний comment-д бренд танилцуулга
    const fbPostId = fbData.post_id || fbData.id;
    if (fbPostId) {
      await new Promise(r => setTimeout(r, 1200));
      await fetch(`https://graph.facebook.com/v25.0/${fbPostId}/comments`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: SITE_COMMENT, access_token: pageToken }),
      }).catch(() => {});
    }
    return { ok: true, postId: fbData.id || fbData.post_id };
  } catch (e) {
    return { ok: false, err: e.message };
  }
}

async function fetchNewImage(query = 'shanghai') {
  try {
    if (PEXELS_KEY) {
      const r = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=10`,
        { headers: { Authorization: PEXELS_KEY } }
      );
      const d = await r.json();
      if (d.photos?.length) {
        // Pexels хамаатай зургийг эхэнд эрэмбэлдэг — эхний 4-өөс сонгоно (бүгдээс биш)
        const idx = Math.floor(Math.random() * Math.min(d.photos.length, 4));
        return d.photos[idx].src.large2x;
      }
    }
    if (UNSPLASH_KEY) {
      const r = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=10`,
        { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
      );
      const d = await r.json();
      if (d.results?.length) {
        const idx = Math.floor(Math.random() * Math.min(d.results.length, 5));
        return d.results[idx].urls.regular;
      }
    }
  } catch {}
  return 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570';
}

// ── AI CHAT (GitHub Models татан буугдсан → Gemini) ───────────────
// GitHub Models (models.inference.ai.azure.com) 2025 онд retire болсон
// тул бүх текст үүсгэлтийг Gemini рүү шилжүүлэв. Хариуг ХУУЧИН
// OpenAI хэлбэрээр буцааж, доод кодыг өөрчлөхгүй байлгана:
//   { choices:[{ message:{ content } }] }  эсвэл  { error:{ message } }
// Prompt-д хориглосон ч LLM заримдаа урт зураас гаргадаг тул гаралтыг
// баталгаажуулж цэвэрлэнэ. JSON (weekplan) дотор ч аюулгүй: тэмдэгтийг
// мөрийн доторх цэг/таслалаар л солино, бүтцийн тэмдэгт хөндөгдөхгүй.
function noEmDash(t) {
  return String(t || '')
    .replace(/^[ \t]*—[ \t]+/gm, '• ')   // мөр эхэлсэн зураас → цэг
    .replace(/\s*—\s*/g, ': ')
    .replace(/:\s*:/g, ':');
}

async function aiChat(prompt, { max_tokens = 1500, temperature = 0.85 } = {}) {
  if (!GEMINI_KEY) return { error: { message: 'GEMINI_API_KEY тохиргоогүй' } };
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          contents:         [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature, maxOutputTokens: max_tokens },
        }),
      }
    );
    const d = await r.json();
    if (d.error) return { error: { message: d.error.message } };
    const content = d.candidates?.[0]?.content?.parts
      ?.map(p => p.text).filter(Boolean).join('') || '';
    return { choices: [{ message: { content: noEmDash(content) } }] };
  } catch (e) {
    return { error: { message: e.message } };
  }
}

// Marketing caption-ийг хэрэглэгчийн зааврын дагуу AI-аар засна (Phase 2)
async function editCaption(currentCaption, instruction) {
  if (!GEMINI_KEY) return null;
  const prompt =
    `Доорх Instagram постын монгол текстийг хэрэглэгчийн зааврын дагуу засаж, ЗӨВХӨН шинэ текстийг буцаа (тайлбар, гарчиг нэмэхгүй).\n\n`
    + `ОДООГИЙН ТЕКСТ:\n${currentCaption}\n\n`
    + `ЗААВАР: ${instruction}\n\n`
    + `ДҮРЭМ: LFS Shanghai брэндийн өнгө аяс хадгал. "👉 lfsshanghai.com руу орж үнэгүй зөвлөгөө авна уу" CTA-г доор үлдээ. `
    + `Догол мөр хооронд хоосон мөр. Газар/хоолны нэр англи+ханз (галиглахгүй). Дугаарласан жагсаалт хэрэглэхгүй. Хаштаг байвал хамгийн доор үлдээ.`;
  try {
    const d = await aiChat(prompt, { max_tokens: 900, temperature: 0.7 });
    if (d.error) { console.error('[EditCaption]', d.error.message); return null; }
    return d.choices?.[0]?.message?.content?.trim() || null;
  } catch (e) { console.error('[EditCaption]', e.message); return null; }
}

// Carousel-д зориулж n ялгаатай зураг татна (Pexels → Unsplash fallback)
async function fetchCarouselImages(query = 'shanghai', n = 4) {
  const urls = [];
  try {
    if (PEXELS_KEY) {
      const r = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${n + 4}`,
        { headers: { Authorization: PEXELS_KEY } }
      );
      const d = await r.json();
      (d.photos || []).slice(0, n).forEach(p => urls.push(p.src.large2x));
    }
    if (urls.length < 2 && UNSPLASH_KEY) {
      const r = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${n + 4}`,
        { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
      );
      const d = await r.json();
      (d.results || []).slice(0, n).forEach(p => urls.push(p.urls.regular));
    }
  } catch {}
  // Дор хаяж нэг зураг баталгаажуулна
  if (!urls.length) urls.push(await fetchNewImage(query));
  return urls;
}

// IG carousel — олон зургийг нэг swipe пост болгож нийтэлнэ
async function postToIGCarousel(imageUrls, caption, hashtags) {
  if (imageUrls.length < 2) return postToIG(imageUrls[0], caption, hashtags);
  try {
    // 1) Зураг бүрд carousel-item container үүсгэнэ
    const childIds = [];
    for (const url of imageUrls.slice(0, 7)) {
      const cRes = await fetch(`https://graph.facebook.com/v25.0/${IG_ID}/media`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url: url, is_carousel_item: true, access_token: META_TOKEN }),
      });
      const cData = await cRes.json();
      if (cData.id) childIds.push(cData.id);
    }
    if (childIds.length < 2) return { ok: false, err: 'Carousel item container алдаа' };

    await new Promise(r => setTimeout(r, 2000));

    // 2) Эцэг carousel container (caption-д хаштаг доор орно)
    const parentRes = await fetch(`https://graph.facebook.com/v25.0/${IG_ID}/media`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ media_type: 'CAROUSEL', children: childIds, caption: withHashtags(caption, hashtags), access_token: META_TOKEN }),
    });
    const parentData = await parentRes.json();
    if (!parentData.id) return { ok: false, err: parentData.error?.message || 'Carousel container алдаа' };

    await new Promise(r => setTimeout(r, 2000));

    // 3) Publish
    const pRes = await fetch(`https://graph.facebook.com/v25.0/${IG_ID}/media_publish`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creation_id: parentData.id, access_token: META_TOKEN }),
    });
    const pData = await pRes.json();
    if (pData.error) return { ok: false, err: pData.error.message };

    await igFirstComment(pData.id);  // эхний comment-д бренд танилцуулга
    return { ok: true, postId: pData.id };
  } catch (e) { return { ok: false, err: e.message }; }
}

// ── CAPTION GENERATOR v2.0 ────────────────────────────────────────
// GitHub Models (gpt-4o-mini) — Gemini quota-аас хамааралгүй
async function generateCaption(hint = '', format = 'single') {
  if (!GEMINI_KEY) return {
    caption: hint || 'LFS Shanghai 🌆', hashtags: '#LFSShanghai #Shanghai',
    fullCaption: `${hint || 'LFS Shanghai 🌆'}\n\n👉 lfsshanghai.com`, format,
  };

  const fGuide = FORMAT_GUIDE[format] || FORMAT_GUIDE.single;

  const prompt =
    `${LFS_BRAND}\n\n` +
    `Формат: ${fGuide}\n` +
    (hint ? `Сэдэв: "${hint}"\n\n` : 'Өдөр тутмын LFS контент.\n\n') +
    `Дараах зүйлсийг бэлд:\n` +
    `HOOK: (1-2 мөр, 40 тэмдэгтийн дотор — анхаарал татах, асуулт эсвэл bold мэдэгдэл)\n` +
    `CAPTION: (130-180 тэмдэгт, цэгтэй гүйцэд өгүүлбэрүүд, emoji, бодит туршлагаас)\n` +
    `CTA: (нэг мөр, заавал "👉 lfsshanghai.com" оруулах)\n` +
    `HASHTAGS: (15 хамааралтай hashtag: Монгол, Шанхай, эмнэлэг, аялал гэх мэт)\n` +
    (format === 'carousel' ? `SLIDES: (5 слайдын гарчиг, тус бүр товч)\n` : '') +
    (format === 'reel'     ? `SCRIPT: (15 секундын товч script, 3 хэсэг)\n` : '');

  try {
    const d   = await aiChat(prompt, { max_tokens: 600, temperature: 0.85 });
    const raw = d.choices?.[0]?.message?.content || '';

    const hook     = raw.match(/HOOK:\s*([\s\S]*?)(?=CAPTION:|$)/i)?.[1]?.trim() || '';
    const caption  = raw.match(/CAPTION:\s*([\s\S]*?)(?=CTA:|$)/i)?.[1]?.trim() || '';
    const cta      = raw.match(/CTA:\s*([\s\S]*?)(?=HASHTAGS:|$)/i)?.[1]?.trim()
                     || '👉 lfsshanghai.com руу орж үнэгүй зөвлөгөө авна уу';
    const hashtags = raw.match(/HASHTAGS:\s*([\s\S]*?)(?=SLIDES:|SCRIPT:|$)/i)?.[1]?.trim()
                     || '#LFSShanghai #Шанхай #МонголАялал';
    const extra    = raw.match(/(?:SLIDES|SCRIPT):\s*([\s\S]*?)$/i)?.[1]?.trim() || '';

    // Нийтлэх caption = hook + caption + cta нэгтгэсэн
    const fullCaption = [hook, caption, cta].filter(Boolean).join('\n\n');

    return { hook, caption: fullCaption, hashtags, fullCaption, extra, format };
  } catch (e) {
    console.error('[Caption] Error:', e.message);
    return {
      hook: '', caption: hint || 'LFS Shanghai 🌆',
      hashtags: '#LFSShanghai #Шанхай', fullCaption: `${hint || 'LFS Shanghai'}\n\n👉 lfsshanghai.com`,
      extra: '', format,
    };
  }
}

// ── WEEK PLAN GENERATOR ───────────────────────────────────────────
async function generateWeekPlan() {
  if (!GEMINI_KEY) { await tgSend('⚠️ GEMINI_API_KEY тохиргоогүй.'); return; }

  await tgSend('📅 *7 хоногийн 14 пост бэлдэж байна...*\nЗахиалга болгоно уу 30 секунд.');

  const history    = await getPostHistory();
  const usedTopics = history.length
    ? history.map(p => p.title).filter(Boolean).join(', ')
    : '';

  const today = todaySH();
  const DAYS  = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

  const prompt =
    `${LFS_BRAND}\n\n` +
    `Өнөөдөр: ${today}\n` +
    (usedTopics ? `Сүүлд хийсэн постуудын сэдэв (ЯАГААД ЧИ ДАВТАХГҮЙ): ${usedTopics}\n\n` : '\n') +
    `7 хоногийн 14 постын контент план үүсгэ.\n` +
    `Өдөр бүр 2 пост: өглөө (single/carousel) + орой (reel/single).\n\n` +
    `Агуулгын өнцгүүдийг БҮГДИЙГ хамруулах (давтахгүйгээр):\n` +
    `- Шанхайн нуугдмал газрууд, хоол, амьдрал\n` +
    `- Эмнэлгийн туршлага (орчуулга, эмчтэй яриа, яаралтай тусламж)\n` +
    `- Аялалын практик зөвлөгөө (виз, нисэх онгоц, хотоор явах)\n` +
    `- LFS үйлчилгээний бодит кейс (нэр дурдахгүй)\n` +
    `- Монгол аялагчдын нийтлэг асуулт, буруу ойлголт\n` +
    `- Шанхайн соёл, хэл, ёс заншил\n` +
    `- Хямд vs үнэтэй аялал: ямар ялгаа байдаг\n\n` +
    `Форматын тараалт: single 6ш, carousel 5ш, reel 3ш.\n\n` +
    `Хариу: JSON array ЗӨВХӨН (тайлбар текст огт хэрэггүй):\n` +
    `[\n` +
    `  {\n` +
    `    "day": 1,\n` +
    `    "slot": "morning",\n` +
    `    "format": "single|carousel|reel",\n` +
    `    "title": "Постын нэр",\n` +
    `    "hook": "Анхны 1-2 мөр (40 тэмдэгт, маш хүчтэй)",\n` +
    `    "caption": "130-180 тэмдэгт, цэгтэй өгүүлбэр, emoji бүхий",\n` +
    `    "cta": "👉 lfsshanghai.com ... (нэг мөр)",\n` +
    `    "hashtags": "#LFSShanghai #tag1 #tag2 ...(15 hashtag)",\n` +
    `    "imageSearch": "pexels/unsplash-д хайх keyword (English, тодорхой)",\n` +
    `    "extra": "carousel слайдуудын гарчиг эсвэл reel script (format=single бол хоосон)"\n` +
    `  }\n` +
    `]`;

  try {
    const d   = await aiChat(prompt, { max_tokens: 4000, temperature: 0.9 });
    const raw = d.choices?.[0]?.message?.content?.trim() || '';
    console.log('[WeekPlan] Raw length:', raw.length);

    const arrMatch = raw.match(/\[[\s\S]*\]/);
    if (!arrMatch) {
      console.error('[WeekPlan] JSON array гарсангүй. Raw:', raw.slice(0, 200));
      await tgSend('❌ Контент план гарсангүй. Дахин `/weekplan` оруулна уу.');
      return;
    }

    const posts = JSON.parse(arrMatch[0]);

    // Dates for 7 days
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }));
      dt.setDate(dt.getDate() + i);
      dates.push(dt.toLocaleDateString('sv'));
    }

    // Save to Firestore
    const planRef  = dbLFS.doc(`users/${UID}/marketing/weekPlan`);
    const planData = { createdAt: new Date().toISOString() };

    for (const post of posts) {
      const dayIdx = Math.min(Math.max((post.day || 1) - 1, 0), 6);
      const date   = dates[dayIdx];
      const slot   = post.slot === 'evening' ? 'evening' : 'morning';
      const postId = `wp_d${dayIdx}_${slot}`;
      planData[postId] = { ...post, postId, date, status: 'pending', createdAt: new Date().toISOString() };
    }
    await planRef.set(planData);

    // Send to Telegram — 14 individual post cards
    let sentCount = 0;
    for (const post of posts.slice(0, 14)) {
      const dayIdx  = Math.min(Math.max((post.day || 1) - 1, 0), 6);
      const date    = dates[dayIdx];
      const dayName = DAYS[new Date(date + 'T12:00:00').getDay()];
      const slot    = post.slot === 'evening' ? '🌆 Орой' : '🌅 Өглөө';
      const fEmoji  = FORMAT_EMOJI[post.format] || '📸';
      const postId  = `wp_d${dayIdx}_${(post.slot === 'evening' ? 'evening' : 'morning')}`;

      const fullText =
        `${fEmoji} *${dayName} ${slot}* — \`${post.format}\`\n` +
        `📌 *${post.title}*\n\n` +
        `🪝 _${post.hook}_\n\n` +
        `${post.caption}\n\n` +
        `${post.cta}\n` +
        `${post.hashtags}` +
        (post.extra ? `\n\n📋 _${post.extra.slice(0, 200)}_` : '');

      const trimmed = fullText.length > 3800 ? fullText.slice(0, 3800) + '...' : fullText;

      await tgCall('sendMessage', {
        chat_id:      TG_CHAT,
        text:         trimmed,
        parse_mode:   'Markdown',
        reply_markup: { inline_keyboard: [[
          { text: '✅ Approve', callback_data: `wkp_ok_${postId}` },
          { text: '⏭ Skip',    callback_data: `wkp_no_${postId}` },
        ]]},
      });

      sentCount++;
      await new Promise(res => setTimeout(res, 500));
    }

    await tgSend(
      `✅ *7 хоногийн план бэлэн!*\n\n` +
      `📊 Нийт ${sentCount} пост\n` +
      `📸 Single · 🎠 Carousel · 🎬 Reel\n\n` +
      `Тус бүрийг ✅ Approve эсвэл ⏭ Skip хийнэ үү.`
    );

  } catch (e) {
    console.error('[WeekPlan] Error:', e.message);
    await tgSend(`❌ Week plan алдаа: ${e.message.slice(0, 100)}`);
  }
}

// ── CALLBACK HANDLER ──────────────────────────────────────────────
async function handleCallback(cb) {
  const { data: cmd, message, id: cbId } = cb;
  const msgId = message.message_id;
  await tgAnswer(cbId);

  // ── Сайтын захиалгыг "хаагдсан" болгох (өдөр тутмын сануулгаас) ──
  if (cmd.startsWith('bkdone_')) {
    const id = cmd.slice(7);
    try {
      await dbLFS.collection('bookings').doc(id).update({
        status: 'done', done: true, doneAt: new Date().toISOString(), doneBy: 'telegram',
      });
      await tgCall('sendMessage', { chat_id: TG_CHAT, text: '✅ Захиалга хаагдлаа.' });
    } catch (e) {
      console.error('[bkdone]', e.message);
      await tgCall('sendMessage', { chat_id: TG_CHAT, text: '⚠️ Хаахад алдаа: ' + e.message });
    }
    return;
  }

  // ── Booking confirm/cancel ─────────────────────────────────────
  if (cmd.startsWith('bkc_') || cmd.startsWith('bkx_')) {
    const isConfirm = cmd.startsWith('bkc_');
    const bookingId = cmd.slice(4);
    const bkRef     = dbLFS.collection(`users/${UID}/bookings`).doc(bookingId);
    const bkSnap    = await bkRef.get();

    if (!bkSnap.exists) {
      await tgCall('sendMessage', { chat_id: TG_CHAT, text: '⚠️ Захиалга олдсонгүй.' });
      return;
    }
    const bk  = bkSnap.data();
    const now = new Date().toISOString();

    if (isConfirm) {
      await bkRef.update({ status: 'confirmed', confirmedAt: now });
      await tgCall('editMessageReplyMarkup', { chat_id: TG_CHAT, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      await tgCall('sendMessage', {
        chat_id: TG_CHAT,
        text: `✅ Баталгаажлаа.\n\nНэр: ${bk.name}\nУтас: ${bk.phone}\nҮйлчилгээ: ${bk.service || '—'}\nОгноо: ${bk.start || '—'}`,
      });
    } else {
      await bkRef.update({ status: 'cancelled', cancelledAt: now });
      await tgCall('editMessageReplyMarkup', { chat_id: TG_CHAT, message_id: msgId, reply_markup: { inline_keyboard: [] } });
      await tgCall('sendMessage', { chat_id: TG_CHAT, text: `❌ Цуцлагдлаа.\n\nНэр: ${bk.name} · ${bk.phone}` });
    }
    return;
  }

  // ── Week Plan approve/skip ─────────────────────────────────────
  if (cmd.startsWith('wkp_ok_') || cmd.startsWith('wkp_no_')) {
    const isApprove = cmd.startsWith('wkp_ok_');
    const postId    = cmd.slice(7);

    try {
      const planRef  = dbLFS.doc(`users/${UID}/marketing/weekPlan`);
      const planSnap = await planRef.get();
      const planData = planSnap.exists ? planSnap.data() : {};
      const post     = planData[postId];

      if (!post) { await tgAnswer(cbId, 'Пост олдсонгүй'); return; }

      if (isApprove) {
        await planRef.update({ [`${postId}.status`]: 'approved' });
        await saveToPostHistory(post);
        await tgCall('editMessageReplyMarkup', {
          chat_id: TG_CHAT, message_id: msgId,
          reply_markup: { inline_keyboard: [[{ text: '✅ Approved', callback_data: 'noop' }]] },
        });
        await tgAnswer(cbId, '✅ Approve хийлаа');
      } else {
        await planRef.update({ [`${postId}.status`]: 'skipped' });
        await tgCall('editMessageReplyMarkup', {
          chat_id: TG_CHAT, message_id: msgId,
          reply_markup: { inline_keyboard: [[{ text: '⏭ Skipped', callback_data: 'noop' }]] },
        });
        await tgAnswer(cbId, '⏭ Skip хийлаа');
      }
    } catch (e) {
      console.error('[WeekPlan CB] Error:', e.message);
      await tgAnswer(cbId, 'Алдаа гарлаа');
    }
    return;
  }

  // ── Marketing content queue approve → fire-and-forget publish ───────
  if (cmd.startsWith('mkq_')) {
    const ideaId = cmd.slice(4);
    try {
      const qRef        = dbLFS.doc(`users/${UID}/marketing/weeklyQueue`);
      const qSnap       = await qRef.get();
      const qData       = qSnap.exists ? qSnap.data() : {};
      const pendingKey  = `pending_${ideaId}`;
      const approvedKey = `approved_${ideaId}`;
      const ideaData    = qData[pendingKey] || {};

      // Firestore-д approved болгож, publish queue-д нэм
      await qRef.set({
        [approvedKey]: { ...ideaData, status: 'approved', approvedAt: new Date().toISOString() },
        [pendingKey]:  admin.firestore.FieldValue.delete(),
      }, { merge: true });

      await dbLFS.doc(`users/${UID}/marketing/publishQueue`).set({
        [`job_${ideaId}`]: { ...ideaData, status: 'queued', queuedAt: new Date().toISOString() },
      }, { merge: true });
    } catch (e) {
      console.error('[Marketing] Approve save error:', e.message);
    }

    await tgCall('editMessageReplyMarkup', {
      chat_id: TG_CHAT, message_id: msgId,
      reply_markup: { inline_keyboard: [[{ text: '✅ Approved', callback_data: 'noop' }]] },
    });
    await tgAnswer(cbId, '⏳ Нийтэлж байна...');
    await tgSend('⏳ Зураг хайж, нийтэлж байна...');

    // Inline publish — IG + FB зэрэг (~5-6 секунд, Vercel 10s дотор багтана)
    try {
      const qRef2   = dbLFS.doc(`users/${UID}/marketing/weeklyQueue`);
      const qSnap2  = await qRef2.get();
      const idea    = (qSnap2.exists ? qSnap2.data() : {})[`approved_${ideaId}`] || {};

      const parts       = [idea.hook, idea.caption, idea.cta].filter(Boolean);
      const fullCaption = parts.length ? parts.join('\n\n') : (idea.title || 'LFS Shanghai');
      const hashtags    = idea.hashtags || '';
      const imgQuery    = idea.imageSearch || idea.title || idea.topic || 'shanghai china';

      let igResult, fbResult;
      if (idea.format === 'carousel') {
        // Carousel — олон зураг. Preview зургийг эхний слайд болгоно.
        const imgs = await fetchCarouselImages(imgQuery, 4);
        if (idea.imageUrl && !imgs.includes(idea.imageUrl)) imgs.unshift(idea.imageUrl);
        [igResult, fbResult] = await Promise.all([
          postToIGCarousel(imgs.slice(0, 7), fullCaption, hashtags),
          postToFB(imgs[0], fullCaption, hashtags),  // FB-д эхний зураг
        ]);
      } else {
        // Single — нэг зураг (preview-д харсан)
        const imageUrl = idea.imageUrl || await fetchNewImage(imgQuery);
        [igResult, fbResult] = await Promise.all([
          postToIG(imageUrl, fullCaption, hashtags),
          postToFB(imageUrl, fullCaption, hashtags),
        ]);
      }

      if (igResult.ok) await saveToPostHistory(idea);

      const igLine = igResult.ok
        ? `📱 IG: ✅ нийтлэгдлээ`
        : `📱 IG: ❌ ${igResult.err}`;
      const fbLine = fbResult.ok
        ? `📘 FB: ✅ нийтлэгдлээ`
        : `📘 FB: ❌ ${fbResult.err}`;

      await tgSend(
        `${igResult.ok || fbResult.ok ? '✅' : '❌'} *Нийтлэлт дууслаа*\n\n` +
        `📸 ${idea.title || '—'}\n${igLine}\n${fbLine}`,
      );
    } catch (e) {
      console.error('[Marketing] Publish error:', e.message);
      await tgSend(`❌ Алдаа: ${e.message}`);
    }
    return;
  }

  // 🔄 Өөр зураг — preview дээрх зургийг солино
  if (cmd.startsWith('mkimg_')) {
    const ideaId = cmd.slice(6);
    const qRef   = dbLFS.doc(`users/${UID}/marketing/weeklyQueue`);
    const idea   = ((await qRef.get()).data() || {})[`pending_${ideaId}`];
    if (!idea) { await tgAnswer(cbId, 'Санаа олдсонгүй'); return; }

    await tgAnswer(cbId, '🔄 Өөр зураг хайж байна...');
    const newImg = await fetchNewImage(idea.imageSearch || idea.title || 'shanghai china');
    await qRef.set({ [`pending_${ideaId}`]: { ...idea, imageUrl: newImg } }, { merge: true });

    const fEmoji      = FORMAT_EMOJI[idea.format] || '📸';
    const hashtagLine = idea.hashtags && !idea.caption.includes('#LFSShanghai') ? `\n\n${idea.hashtags}` : '';
    const caption     = `💡 *Постын санаа* — ${fEmoji} \`${idea.format}\`\n\n${idea.caption}${hashtagLine}`;
    const cap         = caption.length > 1000 ? caption.slice(0, 1000) : caption;
    const kb = mkPreviewKb(ideaId);

    const res = await tgCall('editMessageMedia', {
      chat_id: TG_CHAT, message_id: msgId,
      media: { type: 'photo', media: newImg, caption: cap, parse_mode: 'Markdown' },
      reply_markup: kb,
    });
    if (!res.ok) {
      await tgCall('editMessageMedia', {
        chat_id: TG_CHAT, message_id: msgId,
        media: { type: 'photo', media: newImg, caption: cap.replace(/[*`_]/g, '') },
        reply_markup: kb,
      });
    }
    return;
  }

  // ✏️ Текст засах — Билэгийн зааврыг хүлээнэ (handleText боловсруулна)
  if (cmd.startsWith('mkedit_')) {
    const ideaId = cmd.slice(7);
    await editRef().set({ ideaId, mode: 'text', msgId });
    await tgAnswer(cbId, '✏️ Текст засах');
    await tgSend('✏️ Ямар өөрчлөлт хүсэж байна? Бичээд явуулаарай.\n\nЖишээ: "богино бол", "хоолны тухай нэм", "илүү найрсаг өнгөтэй болго"');
    return;
  }

  // 📷 Зураг солих — Билэгийн өөрийн зургийг хүлээнэ (handlePhoto боловсруулна)
  if (cmd.startsWith('mkphoto_')) {
    const ideaId = cmd.slice(8);
    await editRef().set({ ideaId, mode: 'photo', msgId });
    await tgAnswer(cbId, '📷 Зураг солих');
    await tgSend('📷 Тавихыг хүссэн зургаа Telegram-аар явуулаарай.');
    return;
  }

  if (cmd.startsWith('mkx_')) {
    await tgCall('editMessageReplyMarkup', {
      chat_id: TG_CHAT, message_id: msgId,
      reply_markup: { inline_keyboard: [[{ text: '❌ Skipped', callback_data: 'noop' }]] },
    });
    await editRef().delete().catch(() => {});
    return;
  }

  if (cmd === 'noop') return;

  // ── Ghost post approval ────────────────────────────────────────
  const pSnap = await pendingRef().get();
  if (pSnap.exists) {
    const post = pSnap.data();
    if (msgId == post.telegramMsgId) {
      if (cmd === 'approve') {
        await tgSend('⏳ Нийтэлж байна...');
        const igResult = await postToIG(post.imageUrl, post.caption, post.hashtags);
        if (igResult.ok) {
          await tgCall('editMessageCaption', {
            chat_id: TG_CHAT, message_id: msgId,
            caption: `✅ *Нийтлэгдлээ!*\n\n${post.caption}`, parse_mode: 'Markdown',
          });
          await saveToPostHistory({ title: 'Manual post', caption: post.caption, format: 'single' });
          await pendingRef().delete();
        } else {
          await tgSend(`❌ IG алдаа: ${igResult.err}`);
        }
        return;
      }
      if (cmd === 'reject') {
        await tgCall('editMessageCaption', {
          chat_id: TG_CHAT, message_id: msgId,
          caption: '❌ *Цуцлагдлаа.*', parse_mode: 'Markdown',
        });
        await pendingRef().delete();
        return;
      }
      if (cmd === 'new_image') {
        const newImg = await fetchNewImage(post.topic || 'shanghai china');
        const r = await tgCall('sendPhoto', {
          chat_id: TG_CHAT, photo: newImg,
          caption: `🤖 *Шинэ зураг:*\n\n${post.caption}`, parse_mode: 'Markdown',
          reply_markup: { inline_keyboard: [
            [{ text: '✅ Approve', callback_data: 'approve' }, { text: '❌ Reject', callback_data: 'reject' }],
            [{ text: '🖼 New Image', callback_data: 'new_image' }, { text: '✏️ Edit Text', callback_data: 'edit_text' }],
          ]},
        });
        await pendingRef().update({ imageUrl: newImg, telegramMsgId: r.result?.message_id });
        return;
      }
      if (cmd === 'edit_text') {
        await tgSend('✏️ Шинэ текстаа бичнэ үү:');
        await pendingRef().update({ waitingForText: true });
        return;
      }
    }
  }

  // ── Manual poster ──────────────────────────────────────────────
  const mSnap = await manualRef().get();
  if (!mSnap.exists) return;
  const ms = mSnap.data();

  if (ms.status === 'waiting_choice') {
    if (cmd === 'ai_caption') {
      await tgSend('🤖 Caption үүсгэж байна...');
      const gen      = await generateCaption('', 'single');
      const caption  = gen.fullCaption || 'LFS Shanghai 🌆\n\n👉 lfsshanghai.com';
      const hashtags = gen.hashtags   || '#LFSShanghai #Шанхай';
      const draft = await tgCall('sendPhoto', {
        chat_id: TG_CHAT, photo: ms.fileId || ms.photoUrl,
        caption: `📋 *Draft:*\n\n${caption}`, parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: [[
          { text: '✅ Post хийх', callback_data: 'manual_post' },
          { text: '❌ Цуцлах',   callback_data: 'manual_cancel' },
        ]]},
      });
      await manualRef().set({
        status: 'waiting_final',
        photoUrl: ms.photoUrl, fileId: ms.fileId,
        caption, hashtags,
        draftMsgId: draft.result?.message_id,
      });
      return;
    }
    if (cmd === 'manual_cap') {
      await tgSend('✏️ Caption бичнэ үү:');
      await manualRef().update({ status: 'waiting_text' });
      return;
    }
    if (cmd === 'cancel') {
      await tgSend('❌ Цуцлагдлаа.'); await manualRef().delete(); return;
    }
  }

  if (ms.status === 'waiting_final') {
    if (cmd === 'manual_post') {
      await tgSend('⏳ IG + FB-д нийтэлж байна...');
      const igResult = await postToIG(ms.photoUrl, ms.caption, ms.hashtags);

      let fbMsg = '';
      try {
        const ptRes   = await fetch(`https://graph.facebook.com/v25.0/${FB_ID}?fields=access_token&access_token=${META_TOKEN}`);
        const ptData  = await ptRes.json();
        const pageTok = ptData.access_token || META_TOKEN;
        const fbRes   = await fetch(`https://graph.facebook.com/v25.0/${FB_ID}/photos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: ms.photoUrl, message: ms.caption, access_token: pageTok }),
        });
        const fbData = await fbRes.json();
        fbMsg = !fbData.error ? '✅ FB нийтлэгдлээ!' : `❌ FB: ${fbData.error?.message}`;
      } catch (e) { fbMsg = `❌ FB алдаа: ${e.message}`; }

      if (igResult.ok) {
        await saveToPostHistory({ title: 'Manual post', caption: ms.caption, format: 'single' });
      }
      await tgSend(igResult.ok
        ? `✅ *IG нийтлэгдлээ!*\n${fbMsg}`
        : `❌ IG алдаа: ${igResult.err}\n${fbMsg}`);
      await manualRef().delete();
      return;
    }
    if (cmd === 'manual_cancel') {
      await tgSend('❌ Цуцлагдлаа.'); await manualRef().delete(); return;
    }
  }
}

// ── PHOTO HANDLER ─────────────────────────────────────────────────
async function handlePhoto(msg) {
  const fileId = msg.photo[msg.photo.length - 1].file_id;
  const fRes   = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/getFile?file_id=${fileId}`);
  const fData  = await fRes.json();
  const photoUrl    = `https://api.telegram.org/file/bot${TG_TOKEN}/${fData.result?.file_path}`;
  const userCaption = msg.caption || '';

  // ── Phase 2: Marketing санааны зургийг өөрийн зургаар солих ──
  const eSnapP = await editRef().get();
  if (eSnapP.exists && eSnapP.data().mode === 'photo') {
    const es   = eSnapP.data();
    const qRef = dbLFS.doc(`users/${UID}/marketing/weeklyQueue`);
    const idea = ((await qRef.get()).data() || {})[`pending_${es.ideaId}`];
    if (!idea) { await editRef().delete(); await tgSend('⚠️ Санаа олдсонгүй.'); return; }

    await qRef.set({ [`pending_${es.ideaId}`]: { ...idea, imageUrl: photoUrl, ownPhoto: true } }, { merge: true });

    const fEmoji      = FORMAT_EMOJI[idea.format] || '📸';
    const hashtagLine = idea.hashtags && !idea.caption.includes('#LFSShanghai') ? `\n\n${idea.hashtags}` : '';
    const caption     = `💡 *Постын санаа* — ${fEmoji} \`${idea.format}\`\n\n${idea.caption}${hashtagLine}`;
    const cap         = caption.length > 1000 ? caption.slice(0, 1000) : caption;
    await tgCall('editMessageMedia', {
      chat_id: TG_CHAT, message_id: es.msgId,
      media: { type: 'photo', media: fileId, caption: cap, parse_mode: 'Markdown' },
      reply_markup: mkPreviewKb(es.ideaId),
    });
    await editRef().delete();
    await tgSend('✅ Зураг солигдлоо. Зөвшөөрөх дарвал энэ зураг тавигдана.');
    return;
  }

  if (userCaption) {
    await tgSend('🤖 Caption бэлдэж байна...');
    const gen      = await generateCaption(userCaption, 'single');
    const caption  = gen.fullCaption || userCaption;
    const hashtags = gen.hashtags   || '#LFSShanghai #Шанхай';
    const draft = await tgCall('sendPhoto', {
      chat_id: TG_CHAT, photo: fileId,
      caption: `📋 *Draft:*\n\n${caption}`, parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: [[
        { text: '✅ Post хийх', callback_data: 'manual_post' },
        { text: '❌ Цуцлах',   callback_data: 'manual_cancel' },
      ]]},
    });
    await manualRef().set({
      status: 'waiting_final', photoUrl, fileId,
      caption, hashtags,
      draftMsgId: draft.result?.message_id,
    });
  } else {
    await tgCall('sendMessage', {
      chat_id: TG_CHAT,
      text: '📸 Зураг хүлээн авлаа! Caption яаж хийх вэ?',
      reply_markup: { inline_keyboard: [[
        { text: '🤖 AI үүсгэх',   callback_data: 'ai_caption' },
        { text: '✏️ Өөрөө бичих', callback_data: 'manual_cap' },
        { text: '❌ Цуцлах',       callback_data: 'cancel'     },
      ]]},
    });
    await manualRef().set({ status: 'waiting_choice', photoUrl, fileId });
  }
}

// ── TEXT HANDLER ──────────────────────────────────────────────────
async function handleText(msg) {
  const raw  = msg.text || '';
  const text = raw.toLowerCase().trim();

  // ── Phase 2: Marketing санааны текстийг AI-аар засах ──
  const eSnapT = await editRef().get();
  if (eSnapT.exists && eSnapT.data().mode === 'text' && !raw.startsWith('/')) {
    const es   = eSnapT.data();
    const qRef = dbLFS.doc(`users/${UID}/marketing/weeklyQueue`);
    const idea = ((await qRef.get()).data() || {})[`pending_${es.ideaId}`];
    if (!idea) { await editRef().delete(); await tgSend('⚠️ Санаа олдсонгүй.'); return; }

    await tgSend('✏️ Засаж байна...');
    const newCap = await editCaption(idea.caption, raw);
    if (!newCap) { await tgSend('⚠️ Засаж чадсангүй, дахин оролдоорой.'); return; }

    await qRef.set({ [`pending_${es.ideaId}`]: { ...idea, caption: newCap } }, { merge: true });

    const fEmoji      = FORMAT_EMOJI[idea.format] || '📸';
    const hashtagLine = idea.hashtags && !newCap.includes('#LFSShanghai') ? `\n\n${idea.hashtags}` : '';
    const caption     = `💡 *Постын санаа* — ${fEmoji} \`${idea.format}\`\n\n${newCap}${hashtagLine}`;
    const cap         = caption.length > 1000 ? caption.slice(0, 1000) : caption;
    const kb          = mkPreviewKb(es.ideaId);
    const r = await tgCall('editMessageCaption', {
      chat_id: TG_CHAT, message_id: es.msgId, caption: cap, parse_mode: 'Markdown', reply_markup: kb,
    });
    if (!r.ok) await tgCall('editMessageCaption', { chat_id: TG_CHAT, message_id: es.msgId, caption: cap.replace(/[*`_]/g, ''), reply_markup: kb });
    await editRef().delete();
    return;
  }

  // Pending post: edit_text state
  const pSnap = await pendingRef().get();
  if (pSnap.exists && pSnap.data().waitingForText && !raw.startsWith('/')) {
    const post = pSnap.data();
    const r    = await tgCall('sendPhoto', {
      chat_id: TG_CHAT, photo: post.imageUrl,
      caption: `🤖 *Draft:*\n\n${raw}`, parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: [
        [{ text: '✅ Approve', callback_data: 'approve' }, { text: '❌ Reject', callback_data: 'reject' }],
        [{ text: '🖼 New Image', callback_data: 'new_image' }, { text: '✏️ Edit Text', callback_data: 'edit_text' }],
      ]},
    });
    await pendingRef().update({ caption: raw, telegramMsgId: r.result?.message_id, waitingForText: false });
    return;
  }

  // Manual: waiting_text state
  const mSnap = await manualRef().get();
  if (mSnap.exists && mSnap.data().status === 'waiting_text' && !raw.startsWith('/')) {
    const ms       = mSnap.data();
    const gen      = await generateCaption(raw, 'single');
    const caption  = gen.fullCaption || raw;
    const hashtags = gen.hashtags   || '#LFSShanghai #Шанхай';
    const draft = await tgCall('sendPhoto', {
      chat_id: TG_CHAT, photo: ms.photoUrl,
      caption: `📋 *Draft:*\n\n${caption}`, parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: [[
        { text: '✅ Post хийх', callback_data: 'manual_post' },
        { text: '❌ Цуцлах',   callback_data: 'manual_cancel' },
      ]]},
    });
    await manualRef().set({
      status: 'waiting_final', photoUrl: ms.photoUrl,
      caption, hashtags,
      draftMsgId: draft.result?.message_id,
    });
    return;
  }

  // ── /weekplan ────────────────────────────────────────────────────
  if (text === '/weekplan') {
    await generateWeekPlan();
    return;
  }

  // ── /bookings ────────────────────────────────────────────────────
  if (text === '/bookings') {
    const snap = await dbLFS.collection(`users/${UID}/bookings`)
      .where('status', '==', 'pending').get().catch(() => ({ docs: [] }));

    const bookings = snap.docs
      .map(d => d.data())
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 8);

    if (!bookings.length) {
      await tgCall('sendMessage', { chat_id: TG_CHAT, text: '📋 Хүлээгдэж буй захиалга байхгүй байна.' });
      return;
    }
    for (const bk of bookings) {
      const lines = [
        `📋 ${bk.name}`,
        `📞 ${bk.phone}`,
        bk.service ? `🏥 ${bk.service}` : null,
        bk.start   ? `📅 ${bk.start} · ${bk.days || '—'}` : null,
        bk.people  ? `👥 ${bk.people} хүн` : null,
        bk.note    ? `📝 ${bk.note}` : null,
        `\n🕐 ${new Date(bk.createdAt).toLocaleDateString('mn-MN', { timeZone: 'Asia/Shanghai' })}`,
      ].filter(Boolean).join('\n');
      await tgCall('sendMessage', {
        chat_id: TG_CHAT, text: lines,
        reply_markup: { inline_keyboard: [[
          { text: '✅ Баталгаажуулах', callback_data: `bkc_${bk.id}` },
          { text: '❌ Цуцлах',         callback_data: `bkx_${bk.id}` },
        ]]},
      });
    }
    return;
  }

  // ── /income ──────────────────────────────────────────────────────
  const incomeMatch = raw.match(/^\/income\s+(\d+)\s*(.*)?$/i);
  if (incomeMatch) {
    const amount  = parseInt(incomeMatch[1]);
    const note    = (incomeMatch[2] || '').trim() || 'Тодорхойгүй';
    const d       = todaySH();
    const ref     = dbLFS.doc(`users/${UID}/revenue/${d}`);
    const snap    = await ref.get();
    const cur     = snap.exists ? snap.data() : { total: 0, entries: [] };
    const entries = [...(cur.entries || []), { amount, note, time: new Date().toISOString() }];
    const total   = (cur.total || 0) + amount;
    await ref.set({ total, entries, updatedAt: new Date().toISOString() }, { merge: true });
    await tgCall('sendMessage', {
      chat_id: TG_CHAT,
      text: `💰 Орлого бүртгэгдлээ.\n\n+${amount.toLocaleString()}₮ — ${note}\nӨнөөдрийн нийт: ${total.toLocaleString()}₮`,
    });
    return;
  }

  // ── /revenue ─────────────────────────────────────────────────────
  if (text === '/revenue') {
    const d          = todaySH();
    const todaySnap  = await dbLFS.doc(`users/${UID}/revenue/${d}`).get();
    const todayData  = todaySnap.exists ? todaySnap.data() : { total: 0, entries: [] };
    const monthPfx   = d.slice(0, 7);
    const allRevSnap = await dbLFS.collection(`users/${UID}/revenue`).get().catch(() => ({ docs: [] }));
    const monthTotal = allRevSnap.docs
      .filter(doc => doc.id.startsWith(monthPfx))
      .reduce((sum, doc) => sum + (doc.data().total || 0), 0);
    const analyticsSnap = await dbLFS.doc(`users/${UID}/analytics/${d}`).get();
    const leads = analyticsSnap.exists ? (analyticsSnap.data().booking_lead || 0) : 0;
    const entries = (todayData.entries || []).slice(-5).reverse();
    let msg = `💰 *LFS Орлогын тайлан*\n\n`;
    msg += `Өнөөдөр: *${(todayData.total || 0).toLocaleString()}₮*\n`;
    msg += `${d.slice(0, 7)}-р сар: *${monthTotal.toLocaleString()}₮*\n`;
    msg += `Захиалгын lead: *${leads}*\n`;
    if (entries.length) {
      msg += `\nСүүлийн орлогууд:\n`;
      entries.forEach(e => { msg += `• +${Number(e.amount).toLocaleString()}₮ — ${e.note}\n`; });
    }
    msg += `\n_/income [дүн] [тэмдэглэл]_`;
    await tgCall('sendMessage', { chat_id: TG_CHAT, text: msg, parse_mode: 'Markdown' });
    return;
  }

  // ── /week ─────────────────────────────────────────────────────────
  if (text === '/week') {
    const planSnap = await dbLFS.doc(`users/${UID}/marketing/weekPlan`).get();
    if (!planSnap.exists) {
      await tgSend('📅 Долоо хоногийн план байхгүй байна.\n\n`/weekplan` командаар шинэ план үүсгэнэ үү.');
      return;
    }
    const plan = planSnap.data();
    const DAYS = ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'];
    let msg = '📅 *7 Хоногийн Post Хуваарь*\n\n';
    const posts = Object.values(plan)
      .filter(p => p && p.date && p.title)
      .sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));

    for (const p of posts) {
      const day  = DAYS[new Date(p.date + 'T12:00:00').getDay()];
      const icon = FORMAT_EMOJI[p.format] || '📸';
      const stat = p.status === 'approved' ? '✅' : p.status === 'skipped' ? '⏭' : '⏳';
      const slot = p.slot === 'evening' ? '🌆' : '🌅';
      msg += `${stat} *${day}* ${slot} ${icon} ${(p.title || '').slice(0, 40)}\n`;
    }
    await tgSend(msg);
    return;
  }

  // ── /history — post memory ────────────────────────────────────────
  if (text === '/history') {
    const history = await getPostHistory();
    if (!history.length) {
      await tgSend('📝 Пост түүх хоосон байна.');
      return;
    }
    let msg = `📝 *Сүүлийн ${history.length} пост:*\n\n`;
    history.slice().reverse().forEach((p, i) => {
      const fIcon = FORMAT_EMOJI[p.format] || '📸';
      msg += `${i + 1}. ${fIcon} *${p.title}*\n`;
      msg += `   _${(p.caption || '').slice(0, 60)}..._\n`;
      msg += `   ${new Date(p.savedAt).toLocaleDateString('mn-MN', { timeZone: 'Asia/Shanghai' })}\n\n`;
    });
    await tgSend(msg.length > 3800 ? msg.slice(0, 3800) + '...' : msg);
    return;
  }

  // ── /help ────────────────────────────────────────────────────────
  if (text === '/help') {
    await tgSend(
      `🏢 *LFS Shanghai Bot v2.0*\n\n` +
      `*📋 Захиалга*\n` +
      `/bookings — хүлээгдэж буй захиалгууд\n\n` +
      `*💰 Орлого*\n` +
      `/income [дүн] [тэмдэглэл] — орлого бүртгэх\n` +
      `/revenue — орлогын тайлан\n\n` +
      `*📸 IG/FB Post*\n` +
      `/marketing — 3 пост санаа үүсгэх → approve → auto-post\n` +
      `/weekplan — 7 хоногийн 14 пост үүсгэх\n` +
      `/week — одоогийн пост хуваарь\n` +
      `/history — approve хийсэн постын түүх\n` +
      `_Чөлөөт текст бичих → захиалгат пост (ж: "хоолны carousel хийээч")_\n` +
      `_Зураг явуулахад → AI caption + нийтлэх_\n\n` +
      `*🤖 AI features*\n` +
      `• LFS brand voice caption\n` +
      `• Single / Carousel формат\n` +
      `• Post memory — давтахгүй`
    );
    return;
  }

  // ── /marketing ───────────────────────────────────────────────────
  if (text === '/marketing' || text === '/idea') {
    await tgSend('⏳ 3 пост санаа бэлдэж байна...');
    await generateMarketingIdeas();
    return;
  }

  // ── Phase 4: chat-аар захиалгат пост (команд биш чөлөөт текст) ──
  if (raw && !raw.startsWith('/') && raw.trim().length > 4) {
    await tgSend('⏳ Захиалгат пост бэлдэж байна...');
    await generateMarketingIdeas('default', raw.trim());
    return;
  }
}

// ── SPRINT 4: AI MARKETING CONTENT INTELLIGENCE ───────────────────
// index.js-ийн /api/cron/marketing endpoint-оор дуудагдана (cron-job.org:
// 11:30 GMT+8 → slot=morning, 18:00 → slot=evening; /marketing команд = default)
// customPrompt өгвөл chat-аар захиалгат пост (Phase 4) — pillar/parity-гүй
async function generateMarketingIdeas(slot = 'default', customPrompt = null) {
  if (!GEMINI_KEY) { console.warn('[Marketing] GEMINI_API_KEY тохиргоогүй'); return; }

  // Өдөр бүр ЯГ 1 пост, ээлжээр: тэгш өдөр → morning (12:30, value),
  // сондгой өдөр → evening (19:00, trust). Хоёр cron өдөр бүр дуудагдсан ч
  // тохирохгүй ээлж нь алгасна. /marketing команд (default) үргэлж ажиллана.
  if (!customPrompt && (slot === 'morning' || slot === 'evening')) {
    const epochDay  = Math.floor(new Date(todaySH()).getTime() / 86400000);
    const isEvenDay = epochDay % 2 === 0;
    const shouldRun = slot === 'morning' ? isEvenDay : !isEvenDay;
    if (!shouldRun) {
      console.log(`[Marketing] ${slot} slot — өнөөдөр ээлж биш, алгаслаа`);
      return;
    }
  }

  const today   = todaySH();

  // Давталтаас сэргийлэх: pillar ротаци + сүүлд гарсан санааны гарчгууд
  const rotRef  = dbLFS.doc(`users/${UID}/marketing/rotation`);
  const rotSnap = await rotRef.get();
  const rot     = rotSnap.exists ? rotSnap.data() : {};
  const recentPillars = rot.recentPillars || [];
  const recentTitles  = rot.recentTitles  || [];

  // Давтахгүй сэдвүүд = approve хийсэн (history) + сүүлд generate хийсэн санаанууд
  const history    = await getPostHistory();
  const usedTopics = [
    ...history.map(p => p.title).filter(Boolean),
    ...recentTitles,
  ].filter((t, i, a) => a.indexOf(t) === i).join(', ');

  const pillars = customPrompt ? [] : pickPillars(slot, recentPillars);

  // Бодит өгөгдөл: зөвхөн холбогдох pillar сонгогдсон үед татна (API хэмнэнэ)
  let liveContext = '';
  if (pillars.some(p => p.includes('ЦАГ АГААР'))) {
    const w = await getShanghaiWeather();
    if (w) liveContext +=
      `\nБОДИТ 7 ХОНОГИЙН ЦАГ АГААР (Open-Meteo). Доорх өгөгдлийг ашигла, гэхдээ:\n`
      + `— Нэг өдрийн нарийн forecast хэт драматик/найдваргүй тул "өнөөдөр аянга цахилгаантай" гэх ОНЦЛОХГҮЙ.\n`
      + `— Оронд нь 7 хоногийн ЕРӨНХИЙ чиг хандлага (бүгчим чийглэг, хааяа бороотой), температурын муж, шүхэр/хувцасны практик зөвлөгөөнд анхаар.\n${w}\n`;
  }
  if (pillars.some(p => p.includes('EVENT'))) {
    const ev = await getShanghaiEvents();
    if (ev) liveContext +=
      `\nЭНЭ 7 ХОНОГТ ШАНХАЙД БОЛОХ БОДИТ АРГА ХЭМЖЭЭ (Google хайлтаас, ЗӨВХӨН ЭНДХ-Г АШИГЛА, `
      + `өөр арга хэмжээ бүү зохио):\n${ev}\n`;
  }

  const taskBody = customPrompt
    ? `Хэрэглэгчийн захиалгаар Instagram пост бич: "${customPrompt}"\n` +
      `Энэ захиалгад ЯГ тохирсон 2 өөр хувилбар гарга (хэрэглэгч аль нэгийг сонгоно).\n` +
      `Формат: захиалгад заасан бол түүнийг (carousel/single) баримтал, заагаагүй бол өөрөө сонго. reel/видео БИШ.\n`
    : `Facebook/Instagram-д шууд хуулж тавихад бэлэн 3 пост бич.\n` +
      `Пост бүрийг ЗӨВХӨН дараах өөр өөр сэдвээр (нэг сэдэв = нэг пост) бич:\n` +
      `  • Пост 1 сэдэв: ${pillars[0]}\n` +
      `  • Пост 2 сэдэв: ${pillars[1]}\n` +
      `  • Пост 3 сэдэв: ${pillars[2]}\n` +
      `Value/Trust сэдэвт пост = цэвэр хэрэгтэй контент эсвэл бодит түүх, LFS-ийг зөвхөн доор зөөлөн дурд. Service сэдэвт пост = үйлчилгээгээ гол болго.\n` +
      `Формат: ЗӨВХӨН single эсвэл carousel (зураг дээр суурилсан, reel/видео БИШ). 3 постоос дор хаяж нэгийг carousel болго.\n` +
      `carousel пост = олон слайдаар тайлбарласан (жагсаалт биш, урсгал), single = нэг хүчтэй санаа.\n`;

  const task =
    `Өнөөдөр: ${today}\n` +
    (usedTopics ? `Сүүлд хийсэн постуудын сэдэв (ДАВТАХГҮЙ): ${usedTopics}\n\n` : '\n') +
    liveContext +
    taskBody +
    `\nХариу: JSON array ЗӨВХӨН:\n` +
    `[\n` +
    `  {\n` +
    `    "title": "Постын нэр (Монголоор)",\n` +
    `    "format": "single|carousel",\n` +
    `    "caption": "Догол мөр бүр \\n\\n-ээр тусгаарлагдсан бэлэн пост текст",\n` +
    `    "hashtags": "#LFSShanghai + ladder аргаар сонгосон 2-4 хаштаг (1 нарийн + 1 дунд + 1 өргөн), сэдэвт тохирсон",\n` +
    `    "imageSearch": "Pexels keyword (English, 2-3 үг)"\n` +
    `  }\n` +
    `]`;

  // [INPUT_PROMPT] placeholder-г task-аар солино
  const systemPrompt = LFS_BRAND.replace('[INPUT_PROMPT]', task);

  try {
    // Gemini (GitHub Models retire болсон тул шилжүүлэв) — үнэгүй, GEMINI_API_KEY
    const data = await aiChat(systemPrompt, { max_tokens: 2500, temperature: 0.85 });
    if (data.error) {
      console.error('[Marketing] AI error:', data.error.message);
      await tgSend('⚠️ Маркетинг: AI үйлчилгээ хариу алдаатай байна. Хэсэг хүлээгээд дахин /marketing оролдоорой.');
      return;
    }

    const rawText  = data.choices?.[0]?.message?.content?.trim();
    const arrMatch = rawText?.match(/\[[\s\S]*\]/);
    if (!arrMatch) {
      console.error('[Marketing] JSON array гарсангүй');
      await tgSend('⚠️ Маркетинг: AI зөв хэлбэрээр буцаасангүй. Дахин /marketing оролдоорой.');
      return;
    }

    const ideas = JSON.parse(arrMatch[0]);

    const batchIds = [];
    for (let i = 0; i < Math.min(ideas.length, 3); i++) {
      const idea   = ideas[i];
      const ideaId = `mk_${Date.now()}_${i}`;
      batchIds.push(ideaId);
      const fEmoji = FORMAT_EMOJI[idea.format] || '📸';

      // Зургийн preview-г татаж санаатай хамт харуулна (approve хийхээс өмнө)
      const imageUrl = await fetchNewImage(idea.imageSearch || idea.title || 'shanghai china');

      await dbLFS.doc(`users/${UID}/marketing/weeklyQueue`).set({
        [`pending_${ideaId}`]: {
          ...idea,
          ideaId,
          imageUrl,
          status:    'pending',
          createdAt: new Date().toISOString(),
        },
      }, { merge: true });

      const hashtagLine = idea.hashtags && !idea.caption.includes('#LFSShanghai')
        ? `\n\n${idea.hashtags}` : '';
      const caption =
        `💡 *Постын санаа ${i + 1}/${Math.min(ideas.length, 3)}* — ${fEmoji} \`${idea.format}\`\n\n` +
        `${idea.caption}${hashtagLine}`;

      const kb = mkPreviewKb(ideaId);
      // Telegram зургийн caption 1024 тэмдэгт хязгаартай
      const clipCap = s => s.length > 1000 ? s.slice(0, 1000) : s;

      const sendRes = await tgCall('sendPhoto', {
        chat_id: TG_CHAT, photo: imageUrl, caption: clipCap(caption), parse_mode: 'Markdown', reply_markup: kb,
      });
      // Markdown parse алдаа (caption-д тусгай тэмдэгт) бол энгийн текстээр дахин илгээнэ
      if (!sendRes.ok) {
        await tgCall('sendPhoto', {
          chat_id: TG_CHAT, photo: imageUrl, caption: clipCap(caption.replace(/[*`_]/g, '')), reply_markup: kb,
        });
      }

      await new Promise(res => setTimeout(res, 400));
    }

    // Approve reminder-ийн төлөвийг хадгална. Vercel serverless дээр setTimeout
    // ажиллахгүй тул сануулгыг /api/cron/remind cron шалгаж илгээнэ.
    await dbLFS.doc(`users/${UID}/marketing/reminderState`).set({
      ideaIds:     batchIds,
      sentAt:      new Date().toISOString(),
      remindStage: 0,
    });

    // Ротаци шинэчлэх: энэ удаагийн pillar + гарчгийг хадгалж дараагийнхад алгасна
    const newTitles = ideas.slice(0, 3).map(x => x.title).filter(Boolean);
    await rotRef.set({
      recentPillars: [...pillars, ...recentPillars].slice(0, 6),
      recentTitles:  [...newTitles, ...recentTitles].slice(0, 20),
    });
  } catch (e) {
    console.error('[Marketing] generateMarketingIdeas error:', e.message);
    await tgSend('⚠️ Маркетинг: пост үүсгэхэд алдаа гарлаа. Дахин /marketing оролдоорой.').catch(() => {});
  }
}

// /api/cron/remind cron-оор дуудагдана (cron-job.org, ~10 мин тутам).
// Batch илгээснээс хойш нэгийг ч approve/skip хийгээгүй бол:
//   ~30 мин дараа 1-р сануулга, ~45 мин дараа 2-р сануулга.
// Аль нэгэнд нь хүрсэн эсвэл 2 сануулга дууссан бол зогсоно. (Vercel-найдвартай)
async function checkApproveReminders() {
  const ref  = dbLFS.doc(`users/${UID}/marketing/reminderState`);
  const snap = await ref.get();
  if (!snap.exists) return;

  const st = snap.data();
  if (!st.ideaIds || !st.ideaIds.length || st.remindStage >= 2) return;

  const qSnap = await dbLFS.doc(`users/${UID}/marketing/weeklyQueue`).get();
  const qData = qSnap.exists ? qSnap.data() : {};
  const allPending = st.ideaIds.every(id => qData[`pending_${id}`]);

  // Аль нэгэнд нь хүрсэн (approve/skip) → идэвхтэй гэж үзээд зогсооно
  if (!allPending) { await ref.set({ remindStage: 2 }, { merge: true }); return; }

  const mins = (Date.now() - new Date(st.sentAt).getTime()) / 60000;

  if (st.remindStage < 1 && mins >= 30) {
    await tgSend(`⏰ *Сануулга* — ${st.ideaIds.length} постын санаа approve хүлээсээр байна. Аль нэгийг нь Зөвшөөрөх/Орхих дараарай.`);
    await ref.set({ remindStage: 1 }, { merge: true });
  } else if (st.remindStage < 2 && mins >= 45) {
    await tgSend(`🔔 *Дахин сануулга* — постын санаанууд хариу хүлээж байна. Оргил цаг өнгөрөхөөс өмнө шийдээрэй 👆`);
    await ref.set({ remindStage: 2 }, { merge: true });
  }
}

// ── ХАРИУ ӨГӨӨГҮЙ ЗАХИАЛГЫН САНУУЛГА ─────────────────────────────
// Сайтын захиалга Telegram-аар шууд ирдэг ч нэг мессеж анзаарагдалгүй
// өнгөрөх эрсдэлтэй. 2026-11-28-нд яг тийм тохиолдол гарсан:
// үйлчлүүлэгч Шанхайд ирсэн, Монголын дугаар нь ажиллахгүй, өөр
// холбогдох суваг байгаагүй. Тиймээс өдөрт нэг удаа "хаагдаагүй"
// захиалгыг жагсааж сануулна. Админ панел дээр "✓ Дууссан" дарах,
// эсвэл энэ мессежийн товчийг дарах үед захиалга хаагдана.
async function checkOpenBookings() {
  const DAYS  = 14;
  const since = new Date(Date.now() - DAYS * 86400000);

  let snap;
  try {
    snap = await dbLFS.collection('bookings')
      .where('createdAt', '>=', since)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
  } catch (e) {
    console.error('[OpenBookings]', e.message);
    await tgSend('⚠️ Захиалгын сануулга ажиллахгүй байна: ' + e.message);
    return;
  }

  const open = [];
  snap.forEach(doc => {
    const d = doc.data();
    if (d.status === 'done' || d.done === true) return;
    open.push({ id: doc.id, ...d });
  });

  if (!open.length) return;   // чимээгүй: хаагдаагүй захиалга алга

  const hours = (ts) => {
    const t = ts?.toDate ? ts.toDate() : (ts ? new Date(ts) : null);
    if (!t) return null;
    return Math.floor((Date.now() - t.getTime()) / 3600000);
  };

  // parse_mode:HTML тул хэрэглэгчийн бичсэн < > & заавал цэвэрлэнэ,
  // үгүй бол сануулга бүхэлдээ илгээгдэхгүй
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').slice(0, 200);

  const lines = open.slice(0, 10).map((b, i) => {
    const h   = hours(b.createdAt);
    const age = h === null ? '' : h < 24 ? `${h} цагийн өмнө` : `${Math.floor(h / 24)} хоногийн өмнө`;
    return [
      `<b>${i + 1}. ${esc(b.name) || 'Нэргүй'}</b>${age ? ' · ' + age : ''}`,
      `🛎 ${esc(b.service) || '—'}`,
      `📅 ${esc(b.start) || '—'} · 👥 ${esc(b.people) || '—'}`,
      `📞 ${esc(b.phone) || '—'}${b.roaming ? ' · роумингтай' : ''}`,
      `💬 Шанхайд: ${esc(b.social) || '⚠️ алга'}`,
      `📧 ${esc(b.email) || '—'}`,
    ].join('\n');
  });

  const extra = open.length > 10 ? `\n\n…бас ${open.length - 10} захиалга` : '';
  const text  = `📋 <b>Хариу өгөөгүй захиалга: ${open.length}</b>\n\n`
              + lines.join('\n\n') + extra
              + `\n\nХаахдаа доорх товчийг эсвэл админ панелын "✓ Дууссан"-г дарна уу.`;

  // Нэг мөрөнд 2 товч, хамгийн ихдээ 10 захиалга
  const btns = open.slice(0, 10).map((b, i) => ({ text: `✅ ${i + 1}`, callback_data: `bkdone_${b.id}` }));
  const rows = [];
  for (let i = 0; i < btns.length; i += 5) rows.push(btns.slice(i, i + 5));

  await tgCall('sendMessage', {
    chat_id: TG_CHAT, text, parse_mode: 'HTML',
    reply_markup: { inline_keyboard: rows },
  });
}

// ── WEBHOOK HANDLER ───────────────────────────────────────────────
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(200).send('LFS Bot OK');

  try {
    const upd = req.body;
    if (!upd || !UID) return res.status(200).json({ ok: true });

    if (upd.callback_query) {
      await handleCallback(upd.callback_query);
    } else if (upd.message?.photo && String(upd.message.chat.id) === String(TG_CHAT)) {
      await handlePhoto(upd.message);
    } else if (upd.message?.text && String(upd.message.chat.id) === String(TG_CHAT)) {
      await handleText(upd.message);
    }
  } catch (e) {
    console.error('[LFS Bot] Error:', e.message);
  }

  res.status(200).json({ ok: true });
};

// ── BACKGROUND PUBLISH (called from /api/publish-post) ───────────────
async function publishMarketingPost(ideaId) {
  const jobKey  = `job_${ideaId}`;
  const queueRef = dbLFS.doc(`users/${UID}/marketing/publishQueue`);

  let ideaData = {};
  try {
    const snap = await queueRef.get();
    ideaData = snap.exists ? (snap.data()[jobKey] || {}) : {};
  } catch (e) { console.error('[Publish] Firestore read error:', e.message); }

  const searchQuery = ideaData.imageSearch || ideaData.title || ideaData.topic || 'shanghai china';
  const imageUrl    = await fetchNewImage(searchQuery);

  const fullCaption = ideaData.caption || ideaData.title || 'LFS Shanghai';
  const hashtags    = ideaData.hashtags || '';

  const [igResult, fbResult] = await Promise.all([
    postToIG(imageUrl, fullCaption, hashtags),
    postToFB(imageUrl, fullCaption, hashtags),
  ]);

  if (igResult.ok) await saveToPostHistory(ideaData);

  // Queue-с устга
  queueRef.set({ [jobKey]: admin.firestore.FieldValue.delete() }, { merge: true }).catch(() => {});

  const igLine = igResult.ok
    ? `📱 IG: ✅ нийтлэгдлээ (ID: \`${igResult.postId}\`)`
    : `📱 IG: ❌ ${igResult.err}`;
  const fbLine = fbResult.ok
    ? `📘 FB: ✅ нийтлэгдлээ`
    : `📘 FB: ❌ ${fbResult.err}`;

  await tgSend(
    `${igResult.ok || fbResult.ok ? '✅' : '❌'} *Нийтлэлт дууслаа*\n\n` +
    `📸 Сэдэв: ${ideaData.title || '—'}\n${igLine}\n${fbLine}`,
  );
}

module.exports.tgCall                 = tgCall;
module.exports.tgSend                 = (text) => tgCall('sendMessage', { chat_id: TG_CHAT, text, parse_mode: 'Markdown' });
module.exports.generateMarketingIdeas = generateMarketingIdeas;
module.exports.checkApproveReminders  = checkApproveReminders;
module.exports.checkOpenBookings      = checkOpenBookings;
module.exports.publishMarketingPost   = publishMarketingPost;
