export const CHANNELS = { website: 'www.fotoboxverleih-rosskopf.de', instagram: 'Instagram (Meta)', google: 'Google-Unternehmensprofil (Google)' };
export const PHOTO_TEXT = 'Ich bin volljährig und willige ein, dass Tobias Roßkopf Fotoboxbilder dieser Veranstaltung, auf denen ich selbst zu sehen bin, zur Werbung für den Fotoboxverleih auf den von mir ausgewählten Kanälen veröffentlicht. Die konkreten Fotos gebe ich vorab nochmals frei.';
export const PHOTO_NOTE = 'Jede Auswahl ist freiwillig und unabhängig von Preis und Buchung. Ohne Häkchen gibt es keine Freigabe. Alle anderen erkennbaren Personen entscheiden selbst. Die ausgewählten Plattformen erhalten die Fotos. Bilder sind weltweit sichtbar und können kopiert werden. Für gesondert freigegebene Werbefotos gilt die 30-Tage-Frist der Veranstaltungsdateien nicht. Wir nutzen sie bis zum Widerruf, längstens solange wir sie für diesen Werbezweck benötigen. Widerruf jederzeit je Kanal für die Zukunft an info@fotoboxverleih-rosskopf.de. Nach Widerruf entfernen wir die Fotos aus den betroffenen Kanälen. Die bisherige rechtmäßige Nutzung bleibt unberührt.';
const fields = [
  ['name', 'Vor- und Nachname', 'text'], ['email', 'E-Mail-Adresse', 'email'],
  ['address', 'Rechnungsanschrift', 'textarea'], ['date', 'Veranstaltungsdatum', 'date'],
  ['venue', 'Veranstaltungsort mit Anschrift', 'textarea'],
  ['service', 'Paket, Zubehör, Druckumfang, zusätzliche verbrauchsabhängige Preise', 'textarea'],
  ['timing', 'Mietzeit sowie Lieferung, Aufbau und Abholung', 'textarea'],
  ['payment', 'Zahlungsweise und Fälligkeit', 'textarea'],
  ['price', 'Gesamtpreis in Euro einschließlich Fahrtkosten', 'text']
];
export function page(admin, testMode = false) {
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${admin ? 'Angebot erstellen' : 'Deine Buchung'} | Fotoboxverleih Roßkopf</title><style>
  *{box-sizing:border-box}body{margin:0;background:#f6f3ee;color:#222;font:16px/1.6 system-ui,sans-serif}main{max-width:820px;margin:auto;padding:28px 20px 60px}header{font-weight:750;color:#725234;border-bottom:1px solid #d5c9bb;padding-bottom:20px}h1{font-size:clamp(28px,5vw,40px);line-height:1.2}section,form{background:white;border:1px solid #e6ddd3;border-radius:16px;padding:24px;margin:20px 0}label{display:block;margin:16px 0 6px;font-weight:600}input:not([type=checkbox]),textarea{width:100%;font:inherit;padding:12px;border:1px solid #a69b90;border-radius:8px}textarea{min-height:110px}input[type=checkbox]{width:20px;height:20px;vertical-align:middle}button{font:inherit;font-weight:700;background:#60442f;color:white;border:0;border-radius:8px;padding:14px 20px;cursor:pointer;margin-top:18px}button:disabled{opacity:.5;cursor:wait}a{color:#60442f}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}#status{white-space:pre-wrap;overflow-wrap:anywhere}#result{overflow-wrap:anywhere}.small{font-size:14px}footer{margin-top:32px;font-size:14px}summary{cursor:pointer;font-weight:650}[hidden]{display:none!important}:focus-visible{outline:3px solid #8a643e;outline-offset:3px}
  </style><script src="/app.js" defer></script></head><body data-admin="${admin}" data-test="${testMode}"><main><header>Fotoboxverleih Roßkopf</header>
  <h1>${admin ? 'Persönliches Angebot erstellen' : 'Deine Fotobox verbindlich buchen'}</h1>
  ${admin ? `<p>Vorher Geräte und Zubehör für den Termin prüfen und für die Angebotsfrist reservieren. Der Link ist 24 Stunden gültig. Daten werden im Link verschlüsselt, nicht in einer Datenbank gespeichert.</p><form id="create">${fields.map(([name, label, type]) => `<label for="${name}">${label}</label>${type === 'textarea' ? `<textarea id="${name}" name="${name}" required maxlength="${name === 'service' ? 4000 : name === 'address' || name === 'venue' ? 500 : 2000}"></textarea>` : `<input id="${name}" name="${name}" type="${type}" required maxlength="${name === 'name' ? 160 : name === 'email' ? 254 : 100}" ${name === 'price' ? 'inputmode="decimal" placeholder="z. B. 349,00"' : ''}>`}`).join('')}<button type="submit">Buchungslink erstellen</button></form><section id="result" hidden><h2>Buchungslink</h2><p>Nur an den vorgesehenen Kunden senden. Der Link ermöglicht die Annahme ohne zusätzliches Kundenkonto.</p><a id="link" rel="noreferrer"></a><pre id="summary"></pre></section>` : `<p>Bitte prüfe alle Angaben und die Vertragsbedingungen. Bei Änderungswünschen melde dich vor der Buchung bei uns.</p><section id="offer" hidden><h2>Dein persönliches Angebot</h2><pre id="summary"></pre><details><summary>Vertragsbedingungen lesen</summary><pre id="terms"></pre></details><p><a href="/bedingungen.txt" target="_blank" rel="noopener" download>Vertragsbedingungen herunterladen</a></p><form id="book"><fieldset style="border:1px solid #d5c9bb;border-radius:10px;margin:0 0 24px;min-width:0"><legend>Fotofreigabe · freiwillig</legend>
      ${testMode ? '<strong>Nur Simulation. Hier erteilst du keine Freigabe.</strong>' : ''}
      <p>${PHOTO_TEXT}</p>
      ${Object.entries(CHANNELS).map(([id,label]) => `<label><input type="checkbox" name="channel" value="${id}" autocomplete="off"> ${label}</label>`).join('')}
      <p class="small">${PHOTO_NOTE}</p></fieldset><label><input id="accepted" type="checkbox" required> Ich akzeptiere die oben angezeigten Vertragsbedingungen und bestelle die aufgeführten Leistungen zum angegebenen Gesamtpreis.</label><button type="submit">Zahlungspflichtig bestellen</button></form></section>`}
  <p id="status" role="status" aria-live="polite"></p><footer>Tobias Roßkopf · Dr.-Kurz-Platz 5 · 85135 Titting · Deutschland<br><a href="mailto:info@fotoboxverleih-rosskopf.de">info@fotoboxverleih-rosskopf.de</a> · Telefon: +49 1522 8494252<br><a href="https://www.fotoboxverleih-rosskopf.de/rechtliches.html">Impressum und Datenschutz</a> · <a href="https://www.fotoboxverleih-rosskopf.de/">Zur Website</a></footer></main></body></html>`;
  if (!testMode) return html;
  return html.replace('<h1>', '<section role="note"><strong>TESTMODUS – KEINE BUCHUNG</strong><p>Unverbindlicher Funktionstest. Keine Reservierung und keine Zahlungspflicht. E-Mails werden nur an info@fotoboxverleih-rosskopf.de gesendet.</p></section><h1>')
    .replaceAll('Deine Fotobox verbindlich buchen', 'Buchungsablauf unverbindlich testen')
    .replaceAll('Persönliches Angebot erstellen', 'Testangebot erstellen')
    .replaceAll('Vorher Geräte und Zubehör für den Termin prüfen und für die Angebotsfrist reservieren.', 'Bitte nur Beispieldaten verwenden. Es werden keine Geräte reserviert.')
    .replaceAll('Buchungslink erstellen', 'Testlink erstellen')
    .replaceAll('Nur an den vorgesehenen Kunden senden. Der Link ermöglicht die Annahme ohne zusätzliches Kundenkonto.', 'Nur selbst testen. Dieser Link löst keine Buchung aus.')
    .replaceAll('Zahlungspflichtig bestellen', 'Unverbindlichen Test senden')
    .replaceAll('Ich akzeptiere die oben angezeigten Vertragsbedingungen und bestelle die aufgeführten Leistungen zum angegebenen Gesamtpreis.', 'Ich habe verstanden, dass dies ein unverbindlicher Test ohne Buchung und ohne Zahlungspflicht ist.')
    .replaceAll('Vertragsbedingungen lesen', 'Testhinweis lesen')
    .replace(/<p><a href="\/bedingungen.txt"[^]*?<\/a><\/p>/u, '')
    .replace('type="email" required', 'type="email" value="info@fotoboxverleih-rosskopf.de" readonly required');
}
export const APP_JS = `
const testMode = document.body.dataset.test === 'true';
const $ = id => document.getElementById(id);
const status = message => { $('status').textContent = message; };
async function post(path, body) {
  const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Die Anfrage ist fehlgeschlagen.');
  return data;
}
if (document.body.dataset.admin === 'true') {
  $('payment').value = 'Bar bei Lieferung oder per Überweisung nach der Veranstaltung innerhalb von 14 Tagen nach Zugang der Rechnung.';
  $('create').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    status('Angebot wird erstellt …');
    $('result').hidden = true;
    try {
      const data = await post('/api/create', Object.fromEntries(new FormData(event.target)));
      $('link').href = data.link; $('link').textContent = data.link;
      $('summary').textContent = data.summary;
      $('result').hidden = false;
      status(testMode ? 'Testangebot erstellt. Öffne den Link selbst zum Ausprobieren.' : 'Angebot erstellt. Bitte kopiere den Link für deinen Kunden.');
    } catch (error) { status(error.message); }
    finally { button.disabled = false; }
  });
} else {
  const channels = [...document.querySelectorAll('input[name="channel"]')];
  channels.forEach(box => { box.checked = false; });
  const token = location.hash.slice(1);
  // Keep the offer out of URLs sent to servers, browser history and referrers.
  history.replaceState(null, '', '/buchen');
  if (!token) status('Bitte öffne deinen persönlichen Buchungslink aus der Nachricht von Fotoboxverleih Roßkopf.');
  else {
    status('Dein Angebot wird geladen …');
    post('/api/offer', { token }).then(data => {
      $('summary').textContent = data.summary;
      $('terms').textContent = data.terms;
      $('offer').hidden = false;
      status('');
    }).catch(error => status(error.message));
  }
  $('book').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    status(testMode ? 'Unverbindlicher Test wird gesendet …' : 'Deine Annahme wird übermittelt …');
    try {
      const data = await post('/api/book', { token, accepted: $('accepted').checked, channels: channels.filter(box => box.checked).map(box => box.value) });
      status(data.message + '\\nBuchungsnummer: ' + data.id);
      $('book').hidden = true;
    } catch (error) { status(error.message); button.disabled = false; }
  });
}
`;
