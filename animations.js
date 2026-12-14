/* Decorative motion: hero lettering, typing words, scroll progress, card tilt,
   magnetic buttons, and card reveals. Reduced-motion preferences are honored. */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  root.classList.add('motion-ready');

  // Hero title: split "Adrian" into letters that rise in one by one.
  var title = document.getElementById('page-title');
  if (title) {
    var index = 0;
    Array.prototype.slice.call(title.childNodes).forEach(function (node) {
      if (node.nodeType !== Node.TEXT_NODE) return;
      var frag = document.createDocumentFragment();
      node.textContent.split('').forEach(function (letter) {
        var span = document.createElement('span');
        span.className = 'char';
        span.textContent = letter;
        span.style.setProperty('--i', String(index++));
        frag.appendChild(span);
      });
      node.replaceWith(frag);
    });
    title.setAttribute('aria-label', title.textContent);
  }

  // Typing effect that cycles through a few words.
  var cycle = document.querySelector('.word-cycle');
  if (cycle) {
    var words = (cycle.dataset.words || '').split('|').filter(Boolean);
    var w = 0, shown = words[0] || '', deleting = false;
    cycle.setAttribute('aria-hidden', 'true');
    var live = document.createElement('span');
    live.className = 'visually-hidden';
    live.textContent = words.join(', ');
    cycle.after(live);
    var tick = function () {
      var target = words[w];
      if (!deleting && shown === target) { deleting = true; return setTimeout(tick, 1800); }
      if (deleting && shown === '') { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 260); }
      shown = deleting ? shown.slice(0, -1) : target.slice(0, shown.length + 1);
      cycle.textContent = shown || '\u200b';
      setTimeout(tick, deleting ? 38 : 72);
    };
    if (words.length > 1) setTimeout(tick, 2600);
  }

  // Scroll progress bar.
  var bar = document.querySelector('.scroll-progress');
  if (bar) {
    var queued = false;
    var update = function () {
      queued = false;
      var max = root.scrollHeight - root.clientHeight;
      bar.style.setProperty('--progress', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
    };
    window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Project cards: staggered reveal (cards are re-rendered by app.js, so watch the list).
  var list = document.getElementById('project-list');
  var cardObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); cardObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.15 }) : null;
  function prepareCards() {
    if (!list) return;
    list.querySelectorAll('.reveal-item:not([data-anim])').forEach(function (card, i) {
      card.dataset.anim = '1';
      card.style.setProperty('--i', String(i));
      if (cardObserver) cardObserver.observe(card); else card.classList.add('is-in');
      if (finePointer) addTilt(card);
    });
  }
  if (list) { new MutationObserver(prepareCards).observe(list, { childList: true }); prepareCards(); }

  // 3D tilt and spotlight that follow the pointer.
  function addTilt(card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add('is-tilting');
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
      card.style.transform = 'perspective(800px) rotateX(' + ((0.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 9).toFixed(2) + 'deg) translateY(-3px)';
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  }

  // Magnetic buttons.
  if (finePointer) {
    document.querySelectorAll('.button').forEach(function (button) {
      button.addEventListener('pointermove', function (e) {
        var r = button.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.18, dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        button.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + (dy - 2).toFixed(1) + 'px)';
      });
      button.addEventListener('pointerleave', function () { button.style.transform = ''; });
    });
  }

})();
