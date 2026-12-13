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
  if (choice?.closest('select')?.name === "eventmodule[]") document.getElementById("ohne").selected = true;
  if (choice?.matches('input[type=checkbox]')) {
    choice.checked = true;
    const group = choice.closest('details');
    if (group) group.open = true;
  }
  if (params.get('ort') === 'Eichstätt') form.elements.ort.value = 'Eichstätt';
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
