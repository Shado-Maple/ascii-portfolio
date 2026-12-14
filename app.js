/* Adrian's portfolio: live project cards with graceful GitHub fallbacks. */
(function () {
  'use strict';

  const USER = 'Shado-Maple'; // GitHub account name; not the displayed site identity.
  const SELF_REPO = 'ascii-portfolio';
  const PROXY_URL = './api/github';
  const SNAPSHOT_URL = './data/github.json';
  const CACHE_KEY = 'ascii-portfolio:gh:v3:' + USER;
  const REFRESH_MS = 5 * 60 * 1000;
  const host = window.location.hostname;
  const useProxy = Boolean(host) && !['localhost', '127.0.0.1'].includes(host) && !host.endsWith('.manus.computer');
  const list = document.querySelector('#project-list');
  let state = null;
  let syncing = false;

  const PROJECT_COPY = {
    'chiptune-studio': {
      description: 'A browser-based chiptune studio for sketching melodies, layering sounds, and sharing tracks.',
      demo: 'https://chiptune-studio-phi.vercel.app'
    },
    'ascii-portfolio': {
      description: 'A personal portfolio with selected work and a vinyl-inspired music player.',
      demo: 'https://ascii-portfolio-alpha.vercel.app'
    },
    'mariel-found-her-mark': {
      description: 'A creative project in progress, built with React and TypeScript.',
      demo: 'https://mariel-found-her-mark.vercel.app'
    }
  };
  const PROJECT_ORDER = ['chiptune-studio', SELF_REPO, 'mariel-found-her-mark'];

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);

  function safeHttpUrl(value, fallback) {
    if (!value) return fallback;
    try {
      const url = new URL(value, window.location.href);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function ago(value) {
    const time = new Date(value).getTime();
    if (!Number.isFinite(time)) return '';
    const seconds = Math.max(0, (Date.now() - time) / 1000);
    if (seconds < 3600) return Math.max(1, Math.floor(seconds / 60)) + 'm ago';
    if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
    if (seconds < 86400 * 30) return Math.floor(seconds / 86400) + 'd ago';
    return Math.floor(seconds / (86400 * 30)) + 'mo ago';
  }

  function isState(value) {
    return Boolean(value && value.user && Array.isArray(value.repos));
  }

  async function fromProxy() {
    if (!/^https?:$/.test(location.protocol)) return null;
    const response = await fetch(PROXY_URL, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const result = await response.json();
    return isState(result) ? result : null;
  }

  async function fromApi() {
    const module = await import('./lib/github-data.mjs');
    const result = await module.fetchState();
    return isState(result) ? result : null;
  }

  async function fromSnapshot() {
    const response = await fetch(SNAPSHOT_URL, { cache: 'no-cache' });
    if (!response.ok) return null;
    const result = await response.json();
    return isState(result) ? result : null;
  }

  function readCache() {
    try {
      const value = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return isState(value) ? value : null;
    } catch (e) {
      return null;
    }
  }

  function renderProjects() {
    if (!list || !state) return;
    const repos = state.repos.slice().sort((a, b) => {
      const ai = PROJECT_ORDER.indexOf(String(a.name).toLowerCase());
      const bi = PROJECT_ORDER.indexOf(String(b.name).toLowerCase());
      return (ai < 0 ? 100 : ai) - (bi < 0 ? 100 : bi) || new Date(b.pushed_at) - new Date(a.pushed_at);
    }).slice(0, 6);

    if (!repos.length) {
      showUnavailable();
      return;
    }

    list.innerHTML = repos.map((repo, index) => {
      const key = String(repo.name || '').toLowerCase();
      const copy = PROJECT_COPY[key] || {};
      const description = key === SELF_REPO ? (copy.description || repo.description || 'A project by Adrian.') : (repo.description || copy.description || 'A project by Adrian.');
      const repoUrl = safeHttpUrl(repo.html_url, 'https://github.com/' + USER);
      const demo = safeHttpUrl(copy.demo || repo.homepage || '', '');
      const projectLink = demo || repoUrl;
      const projectLabel = demo ? 'View project' : 'View source';
      const stars = Number(repo.stargazers_count) || 0;
      const meta = [
        repo.language ? '<span>' + esc(repo.language) + '</span>' : '',
        stars > 0 ? '<span>' + stars + ' star' + (stars === 1 ? '' : 's') + '</span>' : '',
        ago(repo.pushed_at) ? '<span>Updated ' + esc(ago(repo.pushed_at)) + '</span>' : ''
      ].filter(Boolean).join('');
      const badge = key === SELF_REPO ? 'Portfolio' : (index === 0 ? 'Featured' : '');

      return '<article class="project-card reveal-item">' +
        '<div class="project-card-top"><span class="project-index">' + String(index + 1).padStart(2, '0') + '</span>' +
        (badge ? '<span class="project-badge">' + badge + '</span>' : '') + '</div>' +
        '<div class="project-card-content"><h3><a href="' + esc(repoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(repo.name) + '</a></h3>' +
        '<p class="project-description">' + esc(description) + '</p></div>' +
        '<div class="project-footer"><div class="project-meta">' + meta + '</div>' +
        '<a class="project-visit" href="' + esc(projectLink) + '" target="_blank" rel="noopener noreferrer">' + projectLabel + ' <span aria-hidden="true">↗</span></a></div>' +
        '</article>';
    }).join('');
    list.setAttribute('aria-busy', 'false');
  }

  function showUnavailable() {
    if (!list) return;
    list.innerHTML = '<p class="project-empty">Projects are temporarily unavailable. <a href="https://github.com/' + USER + '" target="_blank" rel="noopener noreferrer">Browse GitHub instead ↗</a></p>';
    list.setAttribute('aria-busy', 'false');
  }

  async function sync() {
    if (syncing) return;
    syncing = true;
    try {
      let result = null;
      if (useProxy) {
        try { result = await fromProxy(); } catch (e) { result = null; }
      }
      if (!result) result = await fromApi();
      if (isState(result)) {
        state = Object.assign({}, result, { source: 'live', fetchedAt: Date.now() });
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(state)); } catch (e) {}
        renderProjects();
      }
    } catch (e) {
      if (!state) {
        try {
          const snapshot = await fromSnapshot();
          if (snapshot) state = Object.assign({}, snapshot, { source: 'snapshot' });
        } catch (ignored) {}
      }
      if (state) renderProjects();
      else showUnavailable();
    } finally {
      syncing = false;
    }
  }

  function setupMotion() {
    const sections = document.querySelectorAll('.reveal');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    sections.forEach((section) => observer.observe(section));
  }

  async function start() {
    const cached = readCache();
    if (cached) {
      state = Object.assign({}, cached, { source: 'cache' });
      renderProjects();
    }
    try {
      const snapshot = await fromSnapshot();
      if (snapshot && (!state || (snapshot.fetchedAt || 0) > (state.fetchedAt || 0))) {
        state = Object.assign({}, snapshot, { source: 'snapshot' });
        renderProjects();
      }
    } catch (e) {}
    if (!state || Date.now() - (state.fetchedAt || 0) > 2 * 60 * 1000) sync();
    window.setInterval(sync, REFRESH_MS);
  }

  setupMotion();
  start();
})();
