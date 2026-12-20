(function () {
  var ITEMS = [
    { href: 'index.html', label: 'الرئيسية', icon: 'home' },
    { href: 'scan.html', label: 'المسح', icon: 'scan' },
    { href: 'class.html', label: 'الحصة', icon: 'list' },
    { href: 'reports.html', label: 'التقارير', icon: 'chart' },
    { href: 'settings.html', label: 'الإعدادات', icon: 'gear' },
    { href: 'cards.html', label: 'الكروت', icon: 'card' },
    { href: 'diag.html', label: 'تشخيص', icon: 'cam' }
  ];
  var PATHS = {
    home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
    scan: 'M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 1-2 2h-2M7 12h10',
    list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
    chart: 'M4 20V11M10 20V5M16 20v-6M2 20h20',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a7.9 7.9 0 0 0 .1-1 7.9 7.9 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a8 8 0 0 0-1.7-1L15 4H9l-.3 2.6a8 8 0 0 0-1.7 1l-2.4-1-2 3.4L4.6 12a7.9 7.9 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a8 8 0 0 0 1.7 1L9 20h6l.3-2.6a8 8 0 0 0 1.7-1l2.4 1 2-3.4z',
    card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    cam: 'M3 7h4l2-2h6l2 2h4v12H3zM12 15.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z'
  };
  function current() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (f === '' ) return 'index.html';
    return f;
  }
  function svg(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', PATHS[name] || PATHS.home);
    s.appendChild(p);
    return s;
  }
  function build() {
    if (document.getElementById('attNav')) return;
    var style = document.createElement('style');
    style.textContent = '.att-nav{position:fixed;top:0;left:0;right:0;z-index:60;background:linear-gradient(135deg,var(--navy,#123a5a) 0%,var(--navy2,#0d2c46) 100%);box-shadow:0 3px 14px rgba(18,58,90,.28);font-family:Cairo,system-ui,Tahoma,Arial,sans-serif;direction:rtl}' +
      '.att-nav .att-nav-in{display:flex;gap:2px;overflow-x:auto;padding:6px 8px 7px;max-width:820px;margin:0 auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
      '.att-nav .att-nav-in::-webkit-scrollbar{display:none}' +
      '.att-nav a{flex:1 0 auto;min-width:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 6px;border-radius:12px;color:#cfe0f2;text-decoration:none;font-size:11.5px;font-weight:700;line-height:1.2}' +
      '.att-nav a svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '.att-nav a.on{background:var(--teal,#0f8f8f);color:#fff}' +
      '.att-nav a:active{transform:translateY(1px)}' +
      'body.att-has-nav{padding-top:64px!important}' +
      '@media print{.att-nav{display:none!important}body.att-has-nav{padding-top:0!important}}';
    document.head.appendChild(style);
    var nav = document.createElement('nav');
    nav.id = 'attNav';
    nav.className = 'att-nav';
    nav.setAttribute('aria-label', 'تنقل الصفحات');
    var inner = document.createElement('div');
    inner.className = 'att-nav-in';
    var cur = current();
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      var a = document.createElement('a');
      a.href = './' + it.href;
      if (it.href === cur) a.className = 'on';
      a.appendChild(svg(it.icon));
      var sp = document.createElement('span');
      sp.textContent = it.label;
      a.appendChild(sp);
      inner.appendChild(a);
    }
    nav.appendChild(inner);
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.className = (document.body.className ? document.body.className + ' ' : '') + 'att-has-nav';
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
