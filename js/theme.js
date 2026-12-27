(function () {
  var STORAGE_KEY = 'yt_schedule_theme';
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

  function updateButton(btn, theme) {
    if (!btn) return;
    var next = theme === 'dark' ? 'light' : 'dark';
    var label = 'Switch to ' + next + ' theme';
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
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
