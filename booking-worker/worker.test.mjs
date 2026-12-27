import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { b64, seal, open, makeOffer } from './worker.mjs';
import { page, APP_JS } from './ui.mjs';
const env = {
  OFFER_KEY: b64(crypto.getRandomValues(new Uint8Array(32))),
  ADMIN_PASSWORD: 'test-password-with-at-least-24-characters',
  BOOKING_ENABLED: 'true', RESEND_API_KEY: 'test-only',
  OWNER_EMAIL: 'owner@example.test', MAIL_FROM: 'Booking <booking@example.test>'
};
const input = { name: 'Max Mustermann', email: 'max@example.test', address: 'Teststraße 1, 12345 Testort', date: '2027-06-12', venue: 'Testsaal', service: 'Klassik mit 350 Ausdrucken; weitere 0,20 EUR je Ausdruck', timing: '12.–13.06.2027, Lieferung 10 Uhr, Abholung 10 Uhr', payment: 'Überweisung 7 Tage vor Veranstaltung', price: '319,50' };
const req = (path, data, extra = {}) => new Request('https://booking.example.test' + path, { method: 'POST', headers: { Origin: 'https://booking.example.test', 'Content-Type': 'application/json', ...extra }, body: JSON.stringify(data) });
const auth = { Authorization: 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD) };
test('encrypted offers roundtrip; tampered, expired and overlong-validity offers fail', async () => {
  const offer = makeOffer(input);
  const token = await seal(offer, env);
  assert.equal((await open(token, env)).price, 31950);
  assert.ok(!token.includes(input.email));
  await assert.rejects(open((token[0] === 'A' ? 'B' : 'A') + token.slice(1), env));
  await assert.rejects(open(await seal({ ...offer, expires: Date.now() - 1 }, env), env));
  await assert.rejects(open(await seal({ ...offer, expires: offer.created + 86400001 }, env), env));
});
test('test mode permits only the owner and never upgrades a test link to live booking', async () => {
  const testEnv = { ...env, BOOKING_ENABLED: 'false', TEST_MODE: 'true' };
  assert.equal((await worker.fetch(req('/api/create', input, auth), testEnv)).status, 400);
  const created = await worker.fetch(req('/api/create', { ...input, email: env.OWNER_EMAIL }, auth), testEnv);
  assert.equal(created.status, 200);
  const data = await created.json();
  assert.match(data.summary, /TESTMODUS/);
  assert.doesNotMatch(data.summary, /Dieses Angebot ist innerhalb seiner Gültigkeit verbindlich/);
  const token = data.link.split('#')[1];
  assert.equal((await worker.fetch(req('/api/book', { token, accepted: true }), env)).status, 400);
  const liveToken = await seal(makeOffer(input), env);
  assert.equal((await worker.fetch(req('/api/book', { token: liveToken, accepted: true }), testEnv)).status, 400);
  const originalFetch = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push(JSON.parse(options.body));
    return new Response('{}', { status: 200 });
  };
  try {
    const result = await worker.fetch(req('/api/book', { token, accepted: true }), testEnv);
    assert.equal(result.status, 200);
    assert.deepEqual(sent[0].to, [env.OWNER_EMAIL]);
    assert.equal(sent[0].bcc, undefined);
    assert.match(sent[0].subject, /TEST – KEINE BUCHUNG/);
    assert.doesNotMatch(sent[0].text, /Vielen Dank für deine verbindliche Buchung|beim Bestellen akzeptiert/);
    assert.deepEqual(sent[0].attachments, []);
  } finally { globalThis.fetch = originalFetch; }
});
test('test pages are explicit and browser script parses', () => {
  const customerPage = page(false, true);
  assert.match(customerPage, /TESTMODUS – KEINE BUCHUNG/);
  assert.match(customerPage, /Unverbindlichen Test senden/);
  assert.doesNotMatch(customerPage, /Zahlungspflichtig bestellen|Ich akzeptiere die oben/);
  assert.match(page(true, true), /readonly required/);
  new Function(APP_JS);
});
test('admin, origin and input validation protect offer creation', async () => {
  assert.equal((await worker.fetch(req('/api/create', input), env)).status, 401);
  assert.equal((await worker.fetch(req('/api/create', input, { ...auth, Origin: 'https://evil.example' }), env)).status, 403);
  assert.equal((await worker.fetch(req('/api/create', { ...input, price: '-1' }, auth), env)).status, 400);
  assert.equal((await worker.fetch(req('/api/create', { ...input, email: 'bad\r\n@example.test' }, auth), env)).status, 400);
  const created = await worker.fetch(req('/api/create', input, auth), env);
  assert.equal(created.status, 200);
  assert.match((await created.json()).link, /^https:\/\/booking.example.test\/buchen#/);
});
test('default configuration blocks booking and consent is required', async () => {
  assert.equal((await worker.fetch(req('/api/book', {}), { ...env, BOOKING_ENABLED: 'false' })).status, 503);
  assert.equal((await worker.fetch(req('/api/book', {}), env)).status, 400);
});
test('confirmation recipients, terms and idempotency stay deterministic across retries', async () => {
  const token = await seal(makeOffer(input), env);
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ id: 'test-email' }), { status: 200 });
  };
  try {
    for (let i = 0; i < 2; i++) {
      assert.equal((await worker.fetch(req('/api/book', { token, accepted: true }), env)).status, 200);
    }
    const body = JSON.parse(calls[0].options.body);
    assert.deepEqual(body.to, [input.email]);
    assert.deepEqual(body.bcc, [env.OWNER_EMAIL]);
    assert.match(body.text, /319,50 EUR/);
    assert.equal(body.attachments.length, 1);
    assert.equal(calls[0].options.headers['Idempotency-Key'], calls[1].options.headers['Idempotency-Key']);
    assert.equal(calls[0].options.body, calls[1].options.body);
    globalThis.fetch = async () => new Response('{}', { status: 429 });
    assert.equal((await worker.fetch(req('/api/book', { token, accepted: true }), env)).status, 502);
  } finally { globalThis.fetch = originalFetch; }
});

test('photo permission is optional, explicit, personal and simulated in tests', async () => {
  for (const mode of [true,false]) {
    const html = page(false,mode);
    const boxes = html.match(/<input [^>]*name="channel"[^>]*>/g);
    assert.equal(boxes.length,3);
    for(const box of boxes) assert.doesNotMatch(box,/checked|required/);
    const config = {...env, TEST_MODE:String(mode)};
    const original = globalThis.fetch;
    try {
      for (const channels of [undefined,[],['instagram'],['website','google'],['website','instagram','google']]) {
        const token = await seal({...makeOffer(input),email:env.OWNER_EMAIL,testMode:mode},config);
        let mail;
        globalThis.fetch = async (_,options) => { mail=JSON.parse(options.body); return new Response('{}'); };
        const res=await worker.fetch(req('/api/book',{token,accepted:true,channels}),config);
        assert.equal(res.status,200);
        assert.match(mail.text,channels?.length ? /Ja gewählt.*noch nicht freigegeben/ : /Keine Einwilligung erteilt/);
        for(const [id,label] of Object.entries({instagram:'Instagram (Meta)',website:'www.fotoboxverleih-rosskopf.de',google:'Google-Unternehmensprofil (Google)'}))
          assert.ok(mail.text.includes(label + (channels?.includes(id) ? ' – Ja' : ' – Nein')));
        if(mode) assert.match(mail.text,/keine wirksame Fotofreigabe/);
      }
    } finally { globalThis.fetch=original; }
  }
});
