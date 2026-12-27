import { TERMS, TERMS_VERSION } from './terms.mjs';
import { APP_JS, page, CHANNELS, PHOTO_TEXT, PHOTO_NOTE } from './ui.mjs';

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });
const headers = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};
const response = (body, status = 200, type = 'application/json; charset=utf-8', extra = {}) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': type, ...extra } });
const bad = (message) => { throw new Error(message); };
export const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const key = (env) => {
  const raw = unb64(env.OFFER_KEY || '');
  if (raw.length !== 32) bad('Konfiguration fehlt.');
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
};
export async function seal(offer, env) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(env), enc.encode(JSON.stringify(offer))));
  return b64(new Uint8Array([...iv, ...ciphertext]));
}
export async function open(token, env) {
  try {
    if (typeof token !== 'string' || token.length > 24000) bad('Link');
    const bytes = unb64(token);
    const offer = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, await key(env), bytes.slice(12))));
    const now = Date.now();
    if (offer.version !== TERMS_VERSION || !Number.isSafeInteger(offer.created) || !Number.isSafeInteger(offer.expires) || offer.created > now || offer.expires <= now || offer.expires > offer.created + 86400000) bad('Link');
    return offer;
  } catch { bad('Dieser Buchungslink ist ungültig oder abgelaufen. Bitte fordere ein neues Angebot an.'); }
}
const text = (value, label, max = 2000) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u0008\u000b-\u001f]/u.test(value)) bad('Bitte prüfe: ' + label);
  return value.trim();
};
export function makeOffer(input) {
  const email = text(input.email, 'E-Mail', 254);
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) bad('Bitte prüfe die E-Mail-Adresse.');
  const eventDate = text(input.date, 'Veranstaltungsdatum', 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || Number.isNaN(Date.parse(eventDate)) || new Date(eventDate).toISOString().slice(0, 10) !== eventDate) bad('Bitte prüfe das Datum.');
  const cents = (value) => {
    if (!/^\d{1,5}([.,]\d{1,2})?$/.test(String(value))) bad('Preis bitte als Eurobetrag eingeben.');
    return Math.round(Number(String(value).replace(',', '.')) * 100);
  };
  const price = cents(input.price);
  if (price <= 0) bad('Der Gesamtpreis muss größer als null sein.');
  const created = Date.now();
  return {
    id: crypto.randomUUID(), created, expires: created + 86400000, version: TERMS_VERSION,
    name: text(input.name, 'Name', 160), email, date: eventDate,
    address: text(input.address, 'Rechnungsanschrift', 500),
    venue: text(input.venue, 'Veranstaltungsort', 500),
    service: text(input.service, 'Leistungsumfang', 4000),
    timing: text(input.timing, 'Mietzeit, Lieferung und Abholung', 2000),
    payment: text(input.payment, 'Zahlung und Fälligkeit', 2000), price
  };
}
export const summary = o => `Anbieter: Tobias Roßkopf, Fotoboxverleih Roßkopf\nDr.-Kurz-Platz 5, 85135 Titting, Deutschland\nTelefon: +49 1522 8494252\nE-Mail: info@fotoboxverleih-rosskopf.de\n\nAngebotsnummer: ${o.id}\nKunde: ${o.name}\nE-Mail: ${o.email}\nRechnungsanschrift: ${o.address}\nVeranstaltung: ${o.date}\nOrt: ${o.venue}\n\nLeistungen einschließlich Zubehör und Druckumfang:\n${o.service}\n\nMietzeit, Lieferung und Abholung:\n${o.timing}\n\nGesamtpreis der vereinbarten festen Leistungen einschließlich Fahrtkosten: ${(o.price / 100).toFixed(2).replace('.', ',')} EUR\nZusätzliche verbrauchsabhängige Entgelte fallen nur an, soweit sie oben ausdrücklich mit ihren Berechnungsgrundlagen aufgeführt sind.\nGemäß § 19 UStG wird keine Umsatzsteuer berechnet.\n\nTelefonischer Support für alle Pakete während der vereinbarten Veranstaltungszeit.\n\nZahlung und Fälligkeit:\n${o.payment}\n\nAnnahme möglich bis: ${new Date(o.expires).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })} (Europe/Berlin)\n\nVertragsschluss: Dieses Angebot ist innerhalb seiner Gültigkeit verbindlich. Mit Klick auf „Zahlungspflichtig bestellen“ nimmst du es an. Die anschließende E-Mail dokumentiert den Vertrag.\nAGB-Version: ${o.version}`;

const TEST_TERMS = 'TESTMODUS – KEINE BUCHUNG. Dieser Ablauf dient ausschließlich dem Funktionstest. Es entsteht keine Reservierung, kein Mietvertrag und keine Zahlungspflicht. Angezeigte Preise und Leistungen sind nur Beispieldaten.';
export const displaySummary = offer => offer.testMode
  ? TEST_TERMS + '\n\n' + summary(offer).replace(/Vertragsschluss:[^\n]*/u, 'Testabschluss: Der Button sendet ausschließlich eine Test-E-Mail.').replace(/AGB-Version:[^\n]*/u, 'AGB: Im Testmodus erfolgt keine Zustimmung zu einem Mietvertrag.')
  : summary(offer);

async function json(request) {
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) bad('Bitte JSON senden.');
  const reader = request.body?.getReader();
  if (!reader) bad('Anfrage fehlt.');
  let total = 0;
  const chunks = [];
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    total += part.value.length;
    if (total > 32768) { await reader.cancel(); bad('Anfrage zu groß.'); }
    chunks.push(part.value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  try { return JSON.parse(dec.decode(bytes)); } catch { bad('Anfrage ungültig.'); }
}
async function admin(request, env) {
  const value = request.headers.get('Authorization') || '';
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 24 || !value.startsWith('Basic ')) return false;
  try {
    const supplied = atob(value.slice(6));
    const digest = s => crypto.subtle.digest('SHA-256', enc.encode(s));
    const a = new Uint8Array(await digest(supplied));
    const b = new Uint8Array(await digest('admin:' + env.ADMIN_PASSWORD));
    let difference = 0;
    for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
    return difference === 0;
  } catch { return false; }
}
export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (request.method === 'POST' && request.headers.get('Origin') !== url.origin) return response({ error: 'Zugriff nicht erlaubt.' }, 403);
      if (url.pathname === '/admin' || url.pathname === '/api/create') {
        if (!await admin(request, env)) return response('Anmeldung erforderlich.', 401, 'text/plain; charset=utf-8', { 'WWW-Authenticate': 'Basic realm="Buchungsverwaltung", charset="UTF-8"' });
      }
      if (request.method === 'GET') {
        if (url.pathname === '/app.js') return response(APP_JS, 200, 'text/javascript; charset=utf-8');
        if (url.pathname === '/bedingungen.txt') return response(env.TEST_MODE === 'true' ? TEST_TERMS : TERMS, 200, 'text/plain; charset=utf-8');
        if (url.pathname === '/admin' || url.pathname === '/buchen') return response(page(url.pathname === '/admin', env.TEST_MODE === 'true'), 200, 'text/html; charset=utf-8');
        return response('Seite nicht gefunden.', 404, 'text/plain');
      }
      if (request.method !== 'POST') return response({ error: 'Methode nicht erlaubt.' }, 405);
      const testMode = env.TEST_MODE === 'true';
      if (!testMode && env.BOOKING_ENABLED !== 'true') return response({ error: 'Die Buchung ist noch nicht freigeschaltet. Bitte kontaktiere Fotoboxverleih Roßkopf.' }, 503);
      if (!env.RESEND_API_KEY || !env.OWNER_EMAIL || !env.MAIL_FROM) return response({ error: 'Der E-Mail-Versand ist noch nicht eingerichtet.' }, 503);
      const input = await json(request);
      if (url.pathname === '/api/create') {
        const offer = { ...makeOffer(testMode ? { ...input, email: env.OWNER_EMAIL } : input), testMode };
        if (testMode && input.email?.trim().toLowerCase() !== env.OWNER_EMAIL.trim().toLowerCase()) bad('Im Testmodus ist nur die eigene Adresse ' + env.OWNER_EMAIL + ' erlaubt.');
        return response({ link: url.origin + '/buchen#' + await seal(offer, env), summary: displaySummary(offer) });
      }
      if (url.pathname === '/api/offer') {
        const offer = await open(input.token, env);
        if (Boolean(offer.testMode) !== testMode) bad('Dieser Link gehört zu einem anderen Betriebsmodus. Bitte erstelle einen neuen Link.');
        if (testMode && offer.email !== env.OWNER_EMAIL) bad('Testempfänger nicht erlaubt.');
        return response({ summary: displaySummary(offer), terms: testMode ? TEST_TERMS : TERMS, id: offer.id });
      }
      if (url.pathname === '/api/book') {
        if (input.accepted !== true) bad('Bitte stimme den Vertragsbedingungen zu.');
        const offer = await open(input.token, env);
        if (Boolean(offer.testMode) !== testMode) bad('Dieser Link gehört zu einem anderen Betriebsmodus. Bitte erstelle einen neuen Link.');
        if (testMode && offer.email !== env.OWNER_EMAIL) bad('Testempfänger nicht erlaubt.');
        // Deterministic message and key: Resend suppresses retries for 24 hours.
        // Offer lifetime is at most 24 hours, so a valid link cannot outlive this window.
        const chosen = input.channels ?? [];
        if (!Array.isArray(chosen) || chosen.some(k => typeof k !== 'string' || !Object.hasOwn(CHANNELS,k))) bad('Unbekannter Werbekanal.');
        const photoRecord = [
          testMode ? 'TEST – keine wirksame Fotofreigabe' : 'Freiwillige Fotofreigabe',
          chosen.length > 0 ? 'Ja gewählt – konkrete Bildauswahl noch nicht freigegeben.' : 'Keine Einwilligung erteilt.',
          ...Object.entries(CHANNELS).map(([id,label]) => label + (chosen.includes(id) ? ' – Ja' : ' – Nein')),
          ...(chosen.length > 0 ? [PHOTO_TEXT, PHOTO_NOTE] : [])
        ].join('\n');
        const body = {
          from: env.MAIL_FROM, to: [offer.email], ...(testMode ? {} : { bcc: [env.OWNER_EMAIL] }), reply_to: env.OWNER_EMAIL,
          subject: `${testMode ? '[TEST – KEINE BUCHUNG] Testbestätigung' : 'Buchungsbestätigung'} Fotoboxverleih Roßkopf – ${offer.id}`,
          text: `${testMode ? 'Unverbindlicher Funktionstest. Es entsteht keine Buchung, keine Reservierung und keine Zahlungspflicht.' : 'Vielen Dank für deine verbindliche Buchung.'}\n\n${displaySummary(offer)}\n\n${photoRecord}\n\n${testMode ? 'Du hast ausschließlich einen unverbindlichen Test ausgelöst.' : 'Du hast die Vertragsbedingungen beim Bestellen akzeptiert. Diese sind unten und als Textdatei beigefügt. Bitte bewahre diese E-Mail auf.'}\n\n${testMode ? TEST_TERMS : TERMS}`,
          attachments: testMode ? [] : [{ filename: `Vertragsbedingungen-${TERMS_VERSION}.txt`, content: btoa(String.fromCharCode(...enc.encode(TERMS))) }]
        };
        let result;
        try {
          result = await fetch('https://api.resend.com/emails', {
            method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': (testMode ? 'test/' : 'booking/') + offer.id },
            body: JSON.stringify(body), signal: AbortSignal.timeout(15000)
          });
        } catch { return response({ error: 'Der Versand konnte nicht bestätigt werden. Bitte kontaktiere uns unter Angabe der Angebotsnummer. Eine erneute Übermittlung verwendet dieselbe Nummer.' }, 502); }
        if (!result.ok) return response({ error: 'Der E-Mail-Dienst hat den Versand nicht bestätigt. Bitte kontaktiere uns unter Angabe der Angebotsnummer.' }, 502);
        return response({ message: testMode ? 'Der unverbindliche Test wurde zum E-Mail-Versand angenommen. Es wurde keine Buchung ausgelöst. Bitte prüfe dein Postfach und den Spamordner.' : 'Vielen Dank! Deine Annahme wurde übermittelt und die Bestätigungs-E-Mail zum Versand angenommen. Bitte prüfe auch deinen Spamordner.', id: offer.id });
      }
      return response({ error: 'Seite nicht gefunden.' }, 404);
    } catch (error) {
      // Do not log request data, tokens, credentials or provider responses.
      return response({ error: error instanceof Error ? error.message : 'Die Anfrage konnte nicht verarbeitet werden.' }, 400);
    }
  }
};
