(function () {
  var STORAGE_KEY = 'postcalendar_theme';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function readSaved() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch (_) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
  }

  applyTheme(readSaved() || (media && media.matches ? 'dark' : 'light'));

  // Keep static pages (privacy, help, faq) working smoothly even without the React bundle.
  function createIconSvg(theme) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    if (theme === 'dark') {
      var circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('cx', '12');
      circle.setAttribute('cy', '12');
      circle.setAttribute('r', '4');
      svg.appendChild(circle);
      var rays = [
        'M12 2v2', 'M12 20v2',
        'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41',
        'M2 12h2', 'M20 12h2',
        'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'
      ];
      for (var i = 0; i < rays.length; i++) {
        var ray = document.createElementNS(ns, 'path');
        ray.setAttribute('d', rays[i]);
        svg.appendChild(ray);
      }
    } else {
      var moon = document.createElementNS(ns, 'path');
      moon.setAttribute('d', 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z');
      svg.appendChild(moon);
    }
    return svg;
  }

  function updateStaticButton(theme) {
    var btn = document.getElementById('theme-toggle-static');
    if (!btn) return;
    var next = theme === 'dark' ? 'light' : 'dark';
    var label = 'Switch to ' + next + ' theme';
    btn.replaceChildren(createIconSvg(theme));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function bindStaticButton() {
    var btn = document.getElementById('theme-toggle-static');
    if (!btn || btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    updateStaticButton(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    btn.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {}
      applyTheme(next);
      updateStaticButton(next);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindStaticButton, { once: true });
  } else {
    bindStaticButton();
  }
})();
