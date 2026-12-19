'use strict';
const express  = require('express');
const lfsBot   = require('./lfs-telegram');
const metaHook = require('./meta-webhook');
const alerts   = require('./alerts');
const { defaultTrendbox } = require('./trendbox');

const app = express();
app.use(express.json());

// ── CORS ──────────────────────────────────────────────────────────────
// lfsshanghai.com-ийн booking форм JSON-оор POST хийдэг тул браузер эхлээд
// preflight (OPTIONS) явуулна. Эдгээр header байхгүй бол preflight унаж,
// жинхэнэ POST ОГТ илгээгддэггүй → Telegram мэдэгдэл ирэхгүй.
const ALLOWED_ORIGINS = [
  'https://lfsshanghai.com',
  'https://www.lfsshanghai.com',
  'http://localhost',
];
app.use((req, res, next) => {
  const origin = req.headers.origin || '';
  if (ALLOWED_ORIGINS.some(o => origin.startsWith(o))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  // Authorization: TrendBox админ Firebase ID token илгээдэг
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

const TOKEN   = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

// Telegram-д parse_mode:HTML-ээр явуулдаг тул хэрэглэгчийн бичсэн текст
// доторх < > & тэмдэгт мессежийг БҮТЭН УНАГААДАГ (400 can't parse entities).
// Тэр үед захиалга ирснийг хэн ч мэдэхгүй өнгөрнө. Тиймээс заавал цэвэрлэнэ.
const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .slice(0, 500);

// ── BOOKING ───────────────────────────────────────────────────────────
app.post('/api/booking', async (req, res) => {
  const d = req.body;
  const p = d.profile || {};

  const msg = `📋 <b>Шинэ захиалга — LFS Shanghai</b>

——— ЗАХИАЛГА ———
🛎 <b>Үйлчилгээ:</b> ${esc(d.service) || '—'}
📅 <b>Эхлэх огноо:</b> ${esc(d.start) || '—'}
🌙 <b>Хоног:</b> ${esc(d.days) || '—'}
👥 <b>Хүний тоо:</b> ${esc(d.people) || '—'}
📝 <b>Нэмэлт:</b> ${esc(d.note) || '—'}
📣 <b>Хаанаас мэдсэн:</b> ${esc(d.source) || '—'}

——— ХОЛБОО БАРИХ ———
👤 <b>Нэр:</b> ${esc(d.name) || '—'}
📞 <b>Утас:</b> ${esc(d.phone) || '—'}${d.roaming ? ' · ✅ роумингтай' : ' · ⚠️ роумингүй'}
📧 <b>И-мэйл:</b> ${esc(d.email) || '—'}
💬 <b>Шанхайд холбогдох:</b> ${esc(d.social) || '⚠️ алга'}

——— БҮРТГЭЛ ———
${p.isLoggedIn ? '✅ Бүртгэлтэй хэрэглэгч' : '❌ Бүртгэлгүй'}
👤 <b>Нэр:</b> ${esc(p.lastName) || '—'} ${esc(p.firstName) || '—'}
📞 <b>Утас:</b> ${esc(p.phone) || '—'}
📧 <b>И-мэйл:</b> ${esc(p.email) || '—'}
⚧ <b>Хүйс:</b> ${esc(p.gender) || '—'}
🎂 <b>Төрсөн:</b> ${esc(p.birthday) || '—'}`;

  try {
    const tg = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text: msg, parse_mode: 'HTML' })
    });

    // Telegram алдаа гаргавал fetch throw хийдэггүй — заавал res.ok шалгана.
    // Үгүй бол илгээгдээгүй атлаа { ok: true } буцаж, алдаа далд үлдэнэ.
    if (!tg.ok) {
      const body = await tg.text().catch(() => '');
      console.error('[Booking] Telegram failed:', tg.status, body);
      return res.status(502).json({ ok: false, error: 'telegram_failed' });
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('[Booking]', err);
    res.status(500).json({ ok: false });
  }
});

// ── ШИНЭ БҮРТГЭЛ ──────────────────────────────────────────────────────
// Сайт дээр хүн бүртгүүлэхэд мэдэгдэнэ. Захиалга биш тул яаралтай биш,
// гэхдээ хэн сонирхож байгааг урьдчилан харах боломж өгнө.
app.post('/api/signup', async (req, res) => {
  const d = req.body || {};
  const when = new Date().toLocaleString('sv', { timeZone: 'Asia/Ulaanbaatar' });

  const msg = `👤 <b>Шинэ бүртгэл — LFS Shanghai</b>

🙋 <b>Нэр:</b> ${esc(d.name) || '—'}
📧 <b>И-мэйл:</b> ${esc(d.email) || '—'}
🔑 <b>Арга:</b> ${d.method === 'google' ? 'Google' : 'И-мэйл + нууц үг'}
🕐 <b>Цаг:</b> ${when}`;

  try {
    const tg = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text: msg, parse_mode: 'HTML' })
    });
    if (!tg.ok) {
      const body = await tg.text().catch(() => '');
      console.error('[Signup] Telegram failed:', tg.status, body);
      return res.status(502).json({ ok: false, error: 'telegram_failed' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('[Signup]', err);
    res.status(500).json({ ok: false });
  }
});

// ── TRENDBOX KHOVD захиалга ───────────────────────────────────────────
app.use('/api/tb', defaultTrendbox());

// ── LFS МАРКЕТИНГ BOT ─────────────────────────────────────────────────
app.post('/api/lfs-telegram', lfsBot);

// ── META (IG DM + FB Messenger) ───────────────────────────────────────
app.get('/api/meta-webhook', metaHook.verify);
app.post('/api/meta-webhook', metaHook.handle);

// ── CRON TRIGGER ENDPOINTS (cron-job.org дуудна) ─────────────────────
// Нууц токен шалгана — CRON_SECRET env var тохируулаагүй бол нээлттэй
function cronAuth(req, res, next) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers['x-cron-secret'] !== secret) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.get('/api/cron/marketing', cronAuth, async (req, res) => {
  // slot=morning → мэдээллийн value контент | slot=evening → итгэлцэл/түүх | default → 80/20
  const slot = ['morning', 'evening'].includes(req.query.slot) ? req.query.slot : 'default';
  await lfsBot.generateMarketingIdeas(slot).catch(e => console.error('[Marketing]', e.message));
  res.json({ ok: true, slot });
});

app.get('/api/cron/remind', cronAuth, async (req, res) => {
  await lfsBot.checkApproveReminders().catch(e => console.error('[Remind]', e.message));
  res.json({ ok: true });
});

app.get('/api/cron/morning', cronAuth, async (req, res) => {
  await metaHook.sendMorningBrief().catch(e => console.error('[MorningBrief]', e.message));
  res.json({ ok: true });
});

app.get('/api/cron/report', cronAuth, async (req, res) => {
  await metaHook.sendDailyReport().catch(e => console.error('[DailyReport]', e.message));
  res.json({ ok: true });
});

// Хариу өгөөгүй захиалгын өдөр тутмын сануулга (cron-job.org, 09:00 УБ)
app.get('/api/cron/bookings', cronAuth, async (req, res) => {
  await lfsBot.checkOpenBookings().catch(e => console.error('[OpenBookings]', e.message));
  res.json({ ok: true });
});

app.get('/api/cron/activity', cronAuth, async (req, res) => {
  await alerts.checkLFSActivity().catch(e => console.error('[LFSAlert]', e.message));
  res.json({ ok: true });
});

app.get('/api/cron/postfreq', cronAuth, async (req, res) => {
  await alerts.checkPostFrequency().catch(e => console.error('[PostFreq]', e.message));
  res.json({ ok: true });
});

// ── BACKGROUND PUBLISH ENDPOINT (fire-and-forget from lfs-telegram) ──
app.post('/api/publish-post', async (req, res) => {
  const { ideaId } = req.body || {};
  if (!ideaId) return res.status(400).json({ error: 'ideaId missing' });
  // Heavy work (IG+FB post with sleeps) — respond AFTER done
  await lfsBot.publishMarketingPost(ideaId).catch(e => console.error('[Publish]', e.message));
  res.json({ ok: true });
});

app.get('/', (req, res) => res.send('LFS Shanghai webhook running ✅'));

// Vercel → module.exports, локал → app.listen
if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(process.env.PORT || 3000, () => console.log('[LFS] Server running'));
}
