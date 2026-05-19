/* ================================================
   BEYBEY WORLD — Shared Nav Script
   Burger top-right; menu opens as horizontal pill at top-center.
   ================================================ */
(function () {
  var wrapper = document.querySelector('.nav-wrapper');
  if (!wrapper) return;

  /* ── 1. Inject burger button ── */
  var burgerWrap = wrapper.querySelector('.nav-burger-wrap');
  if (!burgerWrap) {
    burgerWrap = document.createElement('div');
    burgerWrap.className = 'nav-burger-wrap';
    wrapper.insertBefore(burgerWrap, wrapper.firstChild);
  }

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nav-burger';
  btn.setAttribute('aria-label', 'Toggle navigation');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML =
    '<span class="nav-burger-icon">' +
      '<span></span><span></span><span></span>' +
    '</span>';
  burgerWrap.appendChild(btn);

  /* ── 2. Toggle open/close ── */
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = wrapper.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  /* Close on outside click */
  document.addEventListener('click', function (e) {
    if (!wrapper.contains(e.target) && !document.querySelector('.navbar').contains(e.target)) {
      wrapper.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  /* Close when a nav link is clicked */
  document.querySelectorAll('.nav-menu a, .nav-links a').forEach(function (a) {
    a.addEventListener('click', function () {
      wrapper.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });

  /* ── 3. Mark active link ── */
  var page = window.location.pathname.split('/').pop() || 'home.html';
  document.querySelectorAll('.nav-menu a, .nav-links a').forEach(function (a) {
    var href = a.getAttribute('href').split('/').pop();
    if (href === page) a.classList.add('active');
    else a.classList.remove('active');
  });
})();
