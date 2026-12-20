const menu = document.getElementById('menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Schließen' : 'Menü';
}
document.documentElement.classList.add('js');
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});

const form = document.querySelector('#contactForm');
if (form) {
  const params = new URLSearchParams(location.search);
  const choice = document.getElementById(params.get('p'));
  if (choice?.matches('option')) choice.selected = true;
  if (choice?.matches('input[type=checkbox]')) {
    choice.checked = true;
    const group = choice.closest('details');
    if (group) group.open = true;
  }
  const included = form.querySelector('#inklusive');
  function updatePackage() {
    const complete = ['premium', 'spiegel-komplett'].includes(form.elements.paket.selectedOptions[0]?.id);
    included.hidden = included.disabled = !complete;
    const extra = form.elements.Paketextra.value;
    for (const id of ['audio','video','hintergruende','pailletten','fotoaufgaben','drucklayouts']) {
      const field = document.getElementById(id);
      const duplicate = id === 'audio' ? extra === 'Audio-Gästebuch'
        : id === 'video' ? extra === 'Video-Gästebuch'
        : ['hintergruende','pailletten'].includes(id) ? extra === 'Fotohintergrund' : true;
      field.disabled = field.closest('label').hidden = complete && duplicate;
    }
  }
  form.addEventListener('change', updatePackage);
  form.addEventListener('reset', () => setTimeout(updatePackage, 0));
  updatePackage();
  const town = params.get('ort');
  if (town && /^[\p{L} .-]{1,60}$/u.test(town)) form.elements.ort.value = town;
  const now = new Date();
  form.elements.datum.min = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const statusText = form.querySelector('[role=status]');
  const send = form.querySelector('button');
  form.onsubmit = async event => {
    event.preventDefault();
    send.disabled = true;
    statusText.textContent = 'Wird gesendet …';
    try {
      const result = await fetch(form.action, {
        method: 'POST', body: new FormData(form), headers: {Accept:'application/json'},
        signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
      });
      if (!result.ok) throw new Error();
      form.reset();
      statusText.textContent = 'Danke für deine Anfrage! Ich melde mich persönlich bei dir.';
    } catch {
      statusText.textContent = 'Der Versand konnte nicht bestätigt werden. Bitte versuche es erneut oder schreibe an info@fotoboxverleih-rosskopf.de.';
    } finally {
      send.disabled = false;
    }
  };
}

const calculator = document.querySelector('#kosten');
if (calculator) {
  const tariff = calculator.querySelector('#tarif');
  const distance = calculator.querySelector('#strecke');
  const total = calculator.querySelector('output');
  const request = calculator.querySelector('a');
  const eur = new Intl.NumberFormat('de-DE', {style:'currency',currency:'EUR'});
  function estimate() {
    const km = distance.valueAsNumber;
    const cost = Number(tariff.selectedOptions[0].dataset.price);
    request.href = 'kontakt.html?p=' + tariff.value + '#contactForm';
    const travel = Math.round(km * 4 * 40) / 100;
    total.textContent = !distance.validity.valid || !Number.isFinite(travel)
      ? eur.format(cost) + ' Paketpreis. Gib die einfache Strecke in Kilometern ein.'
      : eur.format(cost) + ' + ' + eur.format(travel) + ' Fahrtkosten = ca. ' + eur.format(cost + travel) + ' ohne weitere Extras.';
  }
  calculator.hidden = false;
  calculator.addEventListener('input', estimate);
  estimate();
}
