'use strict';
// ── TRENDBOX KHOVD — ЗАХИАЛГЫН СИСТЕМ ─────────────────────────────────
// Нийтийн:  GET  /api/tb/products       — идэвхтэй бараа (үнэтэй/үнэгүй)
//           POST /api/tb/order          — захиалгын форм
// Админ:    GET  /api/tb/admin/orders   — бүх захиалга
//           POST /api/tb/admin/orders   — DM/коммент-оос гараар нэмэх
//           PATCH/DELETE /api/tb/admin/orders/:id
//           GET/PUT /api/tb/admin/products, /api/tb/admin/couriers
//
// Өгөгдөл LFS-ийн Firestore-д (admin SDK) tb_ гэсэн тусдаа collection-д
// хадгалагдана. Клиент шууд уншдаггүй, зөвхөн энэ сервер (Firebase ID
// token + админ и-мэйл шалгаад) уншина. Тиймээс firestore.rules-ийг
// өөрчлөх, deploy хийх шаардлагагүй: дүрэмд байхгүй collection нь
// клиентэд default-оор хаалттай.
//
// Хувийн мэдээлэл (утас, хаяг) console.log-д БИЧИХГҮЙ.

const express = require('express');

const ADMIN_EMAILS = ['amarsaikhanbileg@gmail.com'];

const STATUSES = [
  'new',        // Шинэ (форм / DM)
  'confirmed',  // Залгаж/бичиж баталсан
  'deposit',    // Урьдчилгаа төлсөн
  'ordered',    // Худалдагчаас захиалсан
  'shipping',   // Замд (карго)
  'arrived',    // Ховдод ирсэн, хүргэлтэд бэлэн
  'delivering', // Хүргэгчид өгсөн
  'done',       // Хүлээлгэж өгсөн, бүрэн төлсөн
  'cancelled',  // Цуцалсан
];
const SOURCES = ['form', 'dm', 'comment', 'phone', 'other'];

// Монгол гар утас: 8 оронтой, 976-гаар эхэлж болно.
function normPhone(v) {
  let d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('976')) d = d.slice(3);
  return /^[5-9]\d{7}$/.test(d) ? d : null;
}

const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const num = (v) => {
  const n = Number(String(v == null ? '' : v).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
};

// Telegram parse_mode:HTML — хэрэглэгчийн текстийг заавал цэвэрлэнэ.
const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .slice(0, 400);

function cleanItems(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20).map(it => ({
    id: str(it && it.id, 40),
    name: str(it && it.name, 80),
    qty: Math.min(Math.max(parseInt(it && it.qty, 10) || 1, 1), 99),
    price: num(it && it.price),
  })).filter(it => it.name);
}

const itemsTotal = (items) => items.reduce((s, it) => s + (it.price || 0) * it.qty, 0);
const fmt = (n) => Number(n || 0).toLocaleString('en-US').replace(/,/g, ' ') + '₮';

function orderMessage(o, id) {
  const lines = o.items.map(it =>
    `• ${esc(it.name)} × ${it.qty}${it.price ? ` — ${fmt(it.price * it.qty)}` : ''}`).join('\n');
  const src = { form: 'Вэб форм', dm: 'DM', comment: 'Коммент', phone: 'Утас', other: 'Бусад' }[o.source] || o.source;
  return `🧸 <b>Шинэ захиалга — TrendBox</b>

${lines || '• —'}${o.total ? `\n💰 <b>Нийт:</b> ${fmt(o.total)}` : ''}

👤 <b>Нэр:</b> ${esc(o.name)}
📞 <b>Утас:</b> ${esc(o.phone)}
📍 <b>Хаяг:</b> ${esc(o.location) || '—'}
📝 <b>Тэмдэглэл:</b> ${esc(o.note) || '—'}
📣 <b>Эх сурвалж:</b> ${esc(src)}

👉 lfsshanghai.com/trendbox/admin/${id ? `#${esc(id)}` : ''}`;
}

// ── Энгийн rate limit (serverless instance бүрт тусдаа, best-effort) ──
function makeLimiter(max, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    const arr = (hits.get(key) || []).filter(t => now - t < windowMs);
    arr.push(now);
    hits.set(key, arr);
    if (hits.size > 5000) hits.clear();
    return arr.length <= max;
  };
}

function createTrendbox({ db, verifyToken, notify, now = () => new Date() }) {
  const router = express.Router();
  const orders = () => db.collection('tb_orders');
  const allow = makeLimiter(5, 10 * 60 * 1000);

  // ── Нийтийн: бараа ────────────────────────────────────────────
  router.get('/products', async (req, res) => {
    try {
      const snap = await db.collection('tb_products').get();
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .filter(p => p.active !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map(p => ({ id: p.id, name: p.name, price: p.price || null, note: p.note || '' }));
      res.set('Cache-Control', 'public, max-age=60');
      res.json({ ok: true, products: list });
    } catch (e) {
      console.error('[TB products]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Нийтийн: захиалгын форм ────────────────────────────────────
  router.post('/order', async (req, res) => {
    const d = req.body || {};
    if (d.company) return res.json({ ok: true }); // honeypot: бот
    const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim();
    if (!allow(ip)) return res.status(429).json({ ok: false, error: 'too_many' });

    const name = str(d.name, 60);
    const phone = normPhone(d.phone);
    const items = cleanItems(d.items);
    if (name.length < 2) return res.status(400).json({ ok: false, error: 'name' });
    if (!phone) return res.status(400).json({ ok: false, error: 'phone' });
    if (!items.length) return res.status(400).json({ ok: false, error: 'items' });

    // Үнийг клиентээс авахгүй: серверт хадгалсан үнээр тооцно.
    try {
      const snap = await db.collection('tb_products').get();
      const prices = {};
      snap.docs.forEach(p => { prices[p.id] = p.data(); });
      for (const it of items) {
        const p = prices[it.id];
        it.price = p && p.price ? num(p.price) : 0;
        if (p && p.name) it.name = str(p.name, 80);
      }
    } catch (e) { items.forEach(it => { it.price = 0; }); }

    const at = now().toISOString();
    const o = {
      name, phone, items,
      location: str(d.location, 120),
      note: str(d.note, 500),
      source: 'form',
      status: 'new',
      total: itemsTotal(items),
      deposit: 0, paid: 0,
      courier: '', tracking: '',
      history: [{ status: 'new', at }],
      createdAt: at, updatedAt: at,
    };
    try {
      const ref = await orders().add(o);
      // Firestore-д хадгалагдсан бол Telegram унасан ч захиалга алдагдахгүй.
      await notify(orderMessage(o, ref.id)).catch(e => console.error('[TB notify]', e.message));
      res.json({ ok: true, id: ref.id });
    } catch (e) {
      console.error('[TB order]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Админ шалгалт ──────────────────────────────────────────────
  async function requireAdmin(req, res, next) {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!m) return res.status(401).json({ ok: false, error: 'no_token' });
    try {
      const t = await verifyToken(m[1]);
      const email = String(t.email || '').toLowerCase();
      if (!t.email_verified && t.firebase && t.firebase.sign_in_provider !== 'password') {
        return res.status(403).json({ ok: false, error: 'forbidden' });
      }
      if (!ADMIN_EMAILS.includes(email)) return res.status(403).json({ ok: false, error: 'forbidden' });
      next();
    } catch (e) {
      res.status(401).json({ ok: false, error: 'bad_token' });
    }
  }
  router.use('/admin', requireAdmin);
  router.use('/admin', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  router.get('/admin/orders', async (req, res) => {
    try {
      const snap = await orders().orderBy('createdAt', 'desc').limit(1000).get();
      res.json({ ok: true, orders: snap.docs.map(d => ({ id: d.id, ...d.data() })) });
    } catch (e) {
      console.error('[TB list]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  // DM / коммент-оос гараар нэмэх
  router.post('/admin/orders', async (req, res) => {
    const d = req.body || {};
    const name = str(d.name, 60) || 'Нэргүй';
    const phone = normPhone(d.phone);
    if (!phone) return res.status(400).json({ ok: false, error: 'phone' });
    const items = cleanItems(d.items);
    const at = now().toISOString();
    const status = STATUSES.includes(d.status) ? d.status : 'new';
    const o = {
      name, phone, items,
      location: str(d.location, 120),
      note: str(d.note, 500),
      source: SOURCES.includes(d.source) ? d.source : 'dm',
      status,
      total: d.total != null && d.total !== '' ? num(d.total) : itemsTotal(items),
      deposit: num(d.deposit), paid: num(d.paid),
      courier: '', tracking: '',
      history: [{ status, at }],
      createdAt: at, updatedAt: at,
    };
    try {
      const ref = await orders().add(o);
      res.json({ ok: true, id: ref.id, order: { id: ref.id, ...o } });
    } catch (e) {
      console.error('[TB add]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  router.patch('/admin/orders/:id', async (req, res) => {
    const d = req.body || {};
    const ref = orders().doc(String(req.params.id).slice(0, 60));
    try {
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ ok: false });
      const cur = snap.data();
      const up = { updatedAt: now().toISOString() };
      if (d.name != null) up.name = str(d.name, 60) || cur.name;
      if (d.phone != null) {
        const p = normPhone(d.phone);
        if (!p) return res.status(400).json({ ok: false, error: 'phone' });
        up.phone = p;
      }
      for (const k of ['location', 'courier', 'tracking']) if (d[k] != null) up[k] = str(d[k], 120);
      if (d.note != null) up.note = str(d.note, 500);
      for (const k of ['total', 'deposit', 'paid']) if (d[k] != null) up[k] = num(d[k]);
      if (d.items != null) up.items = cleanItems(d.items);
      if (d.status != null) {
        if (!STATUSES.includes(d.status)) return res.status(400).json({ ok: false, error: 'status' });
        if (d.status !== cur.status) {
          up.status = d.status;
          up.history = [...(cur.history || []), { status: d.status, at: up.updatedAt }].slice(-30);
        }
      }
      await ref.update(up);
      res.json({ ok: true, order: { id: ref.id, ...cur, ...up } });
    } catch (e) {
      console.error('[TB update]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  router.delete('/admin/orders/:id', async (req, res) => {
    try {
      await orders().doc(String(req.params.id).slice(0, 60)).delete();
      res.json({ ok: true });
    } catch (e) {
      console.error('[TB delete]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Бараа: бүх жагсаалтыг нэг дор хадгална ─────────────────────
  router.get('/admin/products', async (req, res) => {
    try {
      const snap = await db.collection('tb_products').get();
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      res.json({ ok: true, products: list });
    } catch (e) {
      res.status(500).json({ ok: false });
    }
  });

  router.put('/admin/products', async (req, res) => {
    const list = Array.isArray(req.body && req.body.products) ? req.body.products.slice(0, 100) : null;
    if (!list) return res.status(400).json({ ok: false });
    try {
      const col = db.collection('tb_products');
      const snap = await col.get();
      const keep = new Set();
      const batch = db.batch();
      list.forEach((p, i) => {
        const name = str(p.name, 80);
        if (!name) return;
        const ref = p.id ? col.doc(str(p.id, 40)) : col.doc();
        keep.add(ref.id);
        batch.set(ref, {
          name, price: num(p.price) || null, note: str(p.note, 120),
          active: p.active !== false, order: i,
        });
      });
      snap.docs.forEach(d => { if (!keep.has(d.id)) batch.delete(d.ref); });
      await batch.commit();
      res.json({ ok: true });
    } catch (e) {
      console.error('[TB products save]', e.message);
      res.status(500).json({ ok: false });
    }
  });

  // ── Хүргэгчид (нэр, утас) — хувийн, зөвхөн админ ───────────────
  const couriersRef = () => db.collection('tb_settings').doc('couriers');
  router.get('/admin/couriers', async (req, res) => {
    try {
      const s = await couriersRef().get();
      res.json({ ok: true, couriers: s.exists ? (s.data().list || []) : [] });
    } catch (e) { res.status(500).json({ ok: false }); }
  });
  router.put('/admin/couriers', async (req, res) => {
    const raw = Array.isArray(req.body && req.body.couriers) ? req.body.couriers.slice(0, 30) : null;
    if (!raw) return res.status(400).json({ ok: false });
    const list = raw.map(c => ({
      name: str(c.name, 60), phone: str(c.phone, 20).replace(/[^\d+]/g, ''),
      note: str(c.note, 120),
    })).filter(c => c.name);
    try {
      await couriersRef().set({ list, updatedAt: now().toISOString() });
      res.json({ ok: true, couriers: list });
    } catch (e) { res.status(500).json({ ok: false }); }
  });

  return router;
}

// ── Production холболт ───────────────────────────────────────────────
function defaultTrendbox() {
  const fetch = require('node-fetch');
  const { dbLFS, authLFS } = require('./firebase');
  // Jarvis бот руу (өглөөний briefing ирдэг чат). Байхгүй бол LFS бот.
  const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN_JARVIS || process.env.TELEGRAM_TOKEN;
  const TG_CHAT = process.env.TELEGRAM_ID || process.env.TELEGRAM_CHAT_ID;
  return createTrendbox({
    db: dbLFS,
    verifyToken: (t) => authLFS().verifyIdToken(t),
    notify: async (text) => {
      if (!TG_TOKEN || !TG_CHAT) throw new Error('telegram env missing');
      const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TG_CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      });
      if (!r.ok) throw new Error(`telegram ${r.status}`);
    },
  });
}

module.exports = { createTrendbox, defaultTrendbox, normPhone, orderMessage, STATUSES };
