(function () {
  var STORAGE_KEY = 'yt_schedule_theme';
  var SVG_NS = 'http://www.w3.org/2000/svg';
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

  function writeSaved(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  function resolveInitialTheme() {
    return readSaved() || (media && media.matches ? 'dark' : 'light');
  }

  function createIconSvg(theme) {
    var svg = document.createElementNS(SVG_NS, 'svg');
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
      // Sun icon (switches to light theme)
      var circle = document.createElementNS(SVG_NS, 'circle');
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
        var ray = document.createElementNS(SVG_NS, 'path');
        ray.setAttribute('d', rays[i]);
        svg.appendChild(ray);
      }
    } else {
      // Moon icon (switches to dark theme)
      var moon = document.createElementNS(SVG_NS, 'path');
      moon.setAttribute('d', 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z');
      svg.appendChild(moon);
    }

    return svg;
  }

  function updateButton(btn, theme) {
    if (!btn) return;
    var next = theme === 'dark' ? 'light' : 'dark';
    var label = 'Switch to ' + next + ' theme';
    btn.replaceChildren(createIconSvg(theme));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    updateButton(document.getElementById('theme-toggle'), theme);
  }

  function setTheme(theme) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    writeSaved(normalized);
    applyTheme(normalized);
  }

  function toggleTheme() {
    var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  function bindButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn || btn.dataset.themeBound === 'true') return;
    btn.dataset.themeBound = 'true';
    updateButton(btn, root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    btn.addEventListener('click', toggleTheme);
  }

  // Apply immediately in <head> before first paint to avoid flashing the wrong theme.
  applyTheme(resolveInitialTheme());

  if (media && typeof media.addEventListener === 'function') {
    media.addEventListener('change', function (event) {
      if (!readSaved()) {
        applyTheme(event.matches ? 'dark' : 'light');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindButton, { once: true });
  } else {
    bindButton();
  }

  window.AppTheme = {
    get: function () {
      return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    },
    set: setTheme,
    toggle: toggleTheme,
    bindButton: bindButton
  };
})();
