'use strict';
// node --test webhook/test  — Firestore, Firebase Auth, Telegram-ийг хуурамчаар орлуулна.
const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const { createTrendbox, normPhone } = require('../trendbox');

function fakeDb() {
  const data = {};
  let seq = 0;
  const col = (name) => {
    data[name] = data[name] || {};
    const c = data[name];
    const docRef = (id) => ({
      id,
      get: async () => ({ exists: id in c, data: () => c[id], id }),
      update: async (u) => { c[id] = { ...c[id], ...u }; },
      set: async (v) => { c[id] = v; },
      delete: async () => { delete c[id]; },
    });
    const snap = (rows) => ({ docs: rows.map(([id, v]) => ({ id, data: () => v, ref: docRef(id) })) });
    return {
      get: async () => snap(Object.entries(c)),
      add: async (v) => { const id = 'o' + (++seq); c[id] = v; return { id }; },
      doc: (id) => docRef(id || 'n' + (++seq)),
      orderBy: (f) => ({ limit: () => ({ get: async () => snap(Object.entries(c).sort((a, b) => b[1][f] < a[1][f] ? -1 : 1)) }) }),
    };
  };
  return {
    data,
    collection: col,
    batch: () => {
      const ops = [];
      return { set: (r, v) => ops.push(() => r.set(v)), delete: (r) => ops.push(() => r.delete()), commit: async () => { for (const o of ops) await o(); } };
    },
  };
}

async function setup() {
  const db = fakeDb();
  const sent = [];
  const app = express();
  app.use(express.json());
  app.use('/api/tb', createTrendbox({
    db,
    notify: async (t) => { sent.push(t); },
    verifyToken: async (t) => {
      if (t === 'good') return { email: 'amarsaikhanbileg@gmail.com', firebase: { sign_in_provider: 'password' } };
      if (t === 'other') return { email: 'x@y.com', email_verified: true };
      throw new Error('bad');
    },
  }));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/tb`;
  const call = (path, opts = {}) => fetch(base + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.token ? { Authorization: 'Bearer ' + opts.token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  }).then(async r => ({ status: r.status, json: await r.json() }));
  return { db, sent, server, call };
}

test('normPhone', () => {
  assert.equal(normPhone('9911-2233'), '99112233');
  assert.equal(normPhone('+976 88 11 22 33'), '88112233');
  assert.equal(normPhone('12345678'), null);
  assert.equal(normPhone('991122'), null);
});

test('order flow end to end', async () => {
  const { db, sent, server, call } = await setup();
  try {
    // Админ бараа тохируулна
    let r = await call('/admin/products', { method: 'PUT', token: 'good', body: { products: [
      { id: 'ultra', name: 'Ultraman карт', price: 45000 },
      { id: 'popit', name: 'Popit', price: '15 000', active: false },
    ] } });
    assert.equal(r.status, 200);
    r = await call('/products');
    assert.deepEqual(r.json.products.map(p => p.id), ['ultra']);

    // Хэрэглэгч захиална: үнийг клиентээс авахгүй
    r = await call('/order', { method: 'POST', body: {
      name: 'Бат <b>', phone: '9911 2233', location: 'Жаргалант, 5-р баг',
      items: [{ id: 'ultra', name: 'хуурамч', qty: 2, price: 1 }],
    } });
    assert.equal(r.status, 200);
    const id = r.json.id;
    const o = db.data.tb_orders[id];
    assert.equal(o.total, 90000);
    assert.equal(o.items[0].name, 'Ultraman карт');
    assert.equal(o.status, 'new');
    assert.equal(sent.length, 1);
    assert.match(sent[0], /Бат &lt;b&gt;/);
    assert.match(sent[0], /99112233/);

    // Буруу утас
    r = await call('/order', { method: 'POST', body: { name: 'Дорж', phone: '123', items: [{ id: 'ultra', name: 'x' }] } });
    assert.equal(r.status, 400);
    // Honeypot
    r = await call('/order', { method: 'POST', body: { company: 'spam', name: 'xx', phone: '99112233', items: [{ name: 'x' }] } });
    assert.equal(r.status, 200);
    assert.equal(sent.length, 1);

    // Админ эрх
    assert.equal((await call('/admin/orders')).status, 401);
    assert.equal((await call('/admin/orders', { token: 'other' })).status, 403);
    assert.equal((await call('/admin/orders', { token: 'bad' })).status, 401);
    r = await call('/admin/orders', { token: 'good' });
    assert.equal(r.json.orders.length, 1);

    // Төлөв солих, урьдчилгаа
    r = await call('/admin/orders/' + id, { method: 'PATCH', token: 'good', body: { status: 'deposit', deposit: '20 000' } });
    assert.equal(r.status, 200);
    assert.equal(db.data.tb_orders[id].deposit, 20000);
    assert.equal(db.data.tb_orders[id].history.length, 2);
    r = await call('/admin/orders/' + id, { method: 'PATCH', token: 'good', body: { status: 'nope' } });
    assert.equal(r.status, 400);

    // DM-ээс гараар нэмэх (Telegram явахгүй)
    r = await call('/admin/orders', { method: 'POST', token: 'good', body: { name: 'Сараа', phone: '88001122', source: 'comment', items: [{ name: 'Popit', qty: 1 }] } });
    assert.equal(r.status, 200);
    assert.equal(sent.length, 1);

    // Хүргэгч
    r = await call('/admin/couriers', { method: 'PUT', token: 'good', body: { couriers: [{ name: 'Ганаа такси', phone: '9900-1111' }] } });
    assert.equal(r.json.couriers[0].phone, '99001111');

    // Устгах
    r = await call('/admin/orders/' + id, { method: 'DELETE', token: 'good' });
    assert.equal(r.status, 200);
    assert.ok(!(id in db.data.tb_orders));
  } finally { server.close(); }
});

test('rate limit', async () => {
  const { server, call } = await setup();
  try {
    let last;
    for (let i = 0; i < 6; i++) {
      last = await call('/order', { method: 'POST', body: { name: 'Тест', phone: '99112233', items: [{ name: 'x' }] } });
    }
    assert.equal(last.status, 429);
  } finally { server.close(); }
});
