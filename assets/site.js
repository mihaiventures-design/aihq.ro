/* AI-HQ — interacțiuni comune: meniu, header, consimțământ, formular. Fără dependențe. */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');

  // header cu umbră la scroll
  var hdr = d.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // meniu mobil
  var burger = d.querySelector('.burger'), mnav = d.getElementById('mnav');
  function setMenu(open) {
    d.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (mnav) mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (mnav) { if (open) mnav.removeAttribute('inert'); else mnav.setAttribute('inert', ''); }
  }
  if (burger && mnav) {
    // poziționează panoul sub header (bara ecosistem poate să existe sau nu)
    function place() { var r = hdr.getBoundingClientRect(); mnav.style.top = Math.max(0, r.bottom) + 'px'; }
    burger.addEventListener('click', function () { place(); setMenu(!d.body.classList.contains('menu-open')); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1000) setMenu(false); });
    setMenu(false);
  }

  // dropdown desktop: click/tastatură pe lângă hover (ecrane tactile mari)
  d.querySelectorAll('.nav .dd > button').forEach(function (b) {
    b.addEventListener('click', function () {
      var dd = b.parentNode, open = !dd.classList.contains('open');
      d.querySelectorAll('.nav .dd.open').forEach(function (x) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
      dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('.nav .dd')) d.querySelectorAll('.nav .dd.open').forEach(function (x) { x.classList.remove('open'); }); });

  // apariție la scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });

  // consimțământ analitice (Consent Mode v2: implicit refuzat, vezi <head>)
  var KEY = 'aihq_consent_analytics', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  function grant() { if (window.aihqLoadGA) aihqLoadGA(); }
  if (saved === 'accept') grant();
  else if (saved !== 'refuz') {
    var ck = d.createElement('div'); ck.id = 'ck'; ck.setAttribute('role', 'dialog'); ck.setAttribute('aria-label', 'Consimțământ cookie-uri');
    ck.innerHTML = '<p>Folosim cookie-uri de analiză (Google Analytics) doar dacă ești de acord, ca să vedem ce pagini sunt utile. Fără publicitate. <a href="' + (window.AIHQ_HUB || '') + '/confidentialitate/">Detalii</a></p><div><button type="button" class="n">Refuz</button><button type="button" class="y">Accept</button></div>';
    d.body.appendChild(ck);
    ck.querySelector('.y').onclick = function () { try { localStorage.setItem(KEY, 'accept'); } catch (e) {} grant(); ck.remove(); };
    ck.querySelector('.n').onclick = function () { try { localStorage.setItem(KEY, 'refuz'); } catch (e) {} ck.remove(); };
  }

  // evenimente GA4 pe CTA
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ev]'); if (a && window.gtag) gtag('event', a.getAttribute('data-ev'), { page: location.pathname, label: a.textContent.trim().slice(0, 60) });
  });

  // formular de contact: compune emailul (site static, fără server)
  var f = d.getElementById('pilot-form');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
    var body = 'Nume: ' + v('nume') + '\nFirmă: ' + v('firma') + '\nDomeniu: ' + v('sector') + '\nEmail: ' + v('email') + '\nTelefon: ' + v('tel') + '\n\nSarcina care ne frustrează:\n' + v('mesaj') + '\n';
    if (window.gtag) gtag('event', 'generate_lead', { page: location.pathname, sector: v('sector') });
    location.href = 'mailto:' + f.getAttribute('data-to') + '?subject=' + encodeURIComponent('Cerere pilot AI-HQ — ' + (v('firma') || v('nume'))) + '&body=' + encodeURIComponent(body);
    var ok = d.getElementById('form-ok'); if (ok) ok.hidden = false;
  });

  var y = d.querySelectorAll('[data-year]'); y.forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
