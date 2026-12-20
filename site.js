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
  const book = params.get('buch');
  if (choice?.id === 'ohne' && ['audio', 'video'].includes(book)) {
    document.getElementById(book).checked = true;
  }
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
