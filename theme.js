(function () {
  var KEY = 'att_theme';
  var THEMES = [
    { id: 'navy', name: 'كحلي', navy: '#123a5a', teal: '#0f8f8f' },
    { id: 'emerald', name: 'زمردي', navy: '#0b5f46', teal: '#12876a' },
    { id: 'violet', name: 'بنفسجي', navy: '#3a2a6b', teal: '#6b46c1' },
    { id: 'maroon', name: 'عنابي', navy: '#6b1f2a', teal: '#a83545' }
  ];
  function get() {
    var v = '';
    try { v = localStorage.getItem(KEY) || ''; } catch (e) { v = ''; }
    for (var i = 0; i < THEMES.length; i++) { if (THEMES[i].id === v) return v; }
    return 'navy';
  }
  function apply(id) {
    var t = id || get();
    var root = document.documentElement;
    if (!root) return;
    root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === t && meta) meta.setAttribute('content', THEMES[i].navy);
    }
  }
  function set(id) {
    try { localStorage.setItem(KEY, id); } catch (e) {}
    apply(id);
  }
  apply(get());
  window.attTheme = { THEMES: THEMES, get: get, set: set, apply: apply };
})();
