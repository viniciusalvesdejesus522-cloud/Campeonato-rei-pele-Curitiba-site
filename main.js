/* Scripts globais - liga eventos e renderização */

document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) toggle.addEventListener('click', () => links.classList.toggle('open'));

  const path = window.location.pathname.split('/').pop() || 'main.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = document.getElementById('contactResult');
    res.className = 'result-msg ok show';
    res.textContent = '✅ Mensagem enviada!';
    contactForm.reset();
  });

  const inscForm = document.getElementById('inscForm');
  if (inscForm) inscForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = document.getElementById('inscResult');
    res.className = 'result-msg ok show';
    res.textContent = '✅ Pré-inscrição registrada!';
    inscForm.reset();
  });

  // Aguarda o DB carregar e chama renderPage()
  if (typeof renderPage === 'function') {
    if (DB.ready) renderPage();
    DB.onChange(() => renderPage());
  }
});

if (typeof window.escapeHTML !== 'function') {
  window.escapeHTML = function(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  };
}
if (typeof window.getInitials !== 'function') {
  window.getInitials = function(name) {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  };
}

function crestHTML(team, size) {
  if (!team) return `<div class="crest ${size||''}">?</div>`;
  const cls = 'crest' + (size ? ' ' + size : '');
  if (team.crest) return `<div class="${cls}"><img src="${team.crest}" alt="${escapeHTML(team.name)}"></div>`;
  return `<div class="${cls}">${escapeHTML(getInitials(team.name))}</div>`;
}
