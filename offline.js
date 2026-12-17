/* offline.js — طابور حفظ محلي + مزامنة مع الدريف + مؤشر آخر حفظ
   بيشتغل مع auth.js (كود الموظف) وبيستخدم JSONP زي باقي الصفحات. */
(function () {
  var QKEY = 'att_queue_v1';
  var LASTKEY = 'att_last_drive_save';
  var FORCEKEY = 'att_force_offline';
  var API_FALLBACK = 'https://script.google.com/macros/s/AKfycbyxqfZjVnr-sPwZ8iaRYyWr8YybWWs7aVLSGSv-bx3tlPVW1gu4R55v8OKDP8IcKHsVNQ/exec';
  var MAX_Q = 400;
  var flushing = false;

  function api() { return window.API_URL || window.ATT_API || API_FALLBACK; }
  function nowIso() { return new Date().toISOString(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function stamp(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function readQ() {
    try { var v = JSON.parse(localStorage.getItem(QKEY) || '[]'); return v instanceof Array ? v : []; } catch (e) { return []; }
  }
  function writeQ(q) {
    try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-MAX_Q))); } catch (e) {}
    paint();
  }

  function online() {
    try { if (localStorage.getItem(FORCEKEY) === '1') return false; } catch (e) {}
    return navigator.onLine !== false;
  }

  function lastSave() {
    try { return localStorage.getItem(LASTKEY) || ''; } catch (e) { return ''; }
  }
  function setLastSave(iso) {
    try { localStorage.setItem(LASTKEY, iso || nowIso()); } catch (e) {}
    paint();
  }

  function fmtLast() {
    var v = lastSave();
    if (!v) return 'لسه محصلش حفظ على الدريف';
    var d = new Date(v);
    if (isNaN(d.getTime())) return 'لسه محصلش حفظ على الدريف';
    var t = pad(d.getHours()) + ':' + pad(d.getMinutes());
    var today = new Date();
    var same = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
    return 'آخر حفظ على الدريف: ' + (same ? 'النهاردة ' + t : stamp(d).slice(0, 10) + ' · ' + t);
  }

  /* ---- JSONP ---- */
  function call(q, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var cb = '__n' + Math.floor(Math.random() * 1e9);
      var s = document.createElement('script');
      var done = false;
      var t = setTimeout(function () { finish(); reject(new Error('timeout')); }, timeoutMs || 20000);
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(t);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      window[cb] = function (r) {
        finish();
        if (window.attStaff && attStaff.handle(r)) { reject(new Error('auth')); return; }
        resolve(r);
      };
      s.onerror = function () { finish(); reject(new Error('network')); };
      s.src = api() + '?' + q + (window.attStaff ? attStaff.qs() : '') + '&callback=' + cb + '&_=' + Date.now();
      document.body.appendChild(s);
    });
  }

  function qs(params) {
    var out = [];
    for (var k in params) {
      if (!params.hasOwnProperty(k)) continue;
      if (params[k] === undefined || params[k] === null) continue;
      out.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    }
    return out.join('&');
  }

  function hasCode() { return !!(window.attStaff && attStaff.get()); }

  /* ---- queue ---- */
  function enqueue(op) {
    if (!hasCode()) return null;
    var q = readQ();
    var item = {
      id: 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      ts: op.ts || stamp(),
      action: op.action,
      params: op.params || {},
      tries: 0
    };
    q.push(item);
    writeQ(q);
    return item;
  }

  function pending() { return readQ().length; }

  /* يبعت فورًا لو فيه نت، وإلا يحطه في الطابور */
  function send(op) {
    if (!hasCode()) return Promise.reject(new Error('auth'));
    if (!online()) {
      enqueue(op);
      return Promise.resolve({ ok: false, queued: true, pending: pending() });
    }
    var params = {};
    for (var k in op.params) { if (op.params.hasOwnProperty(k)) params[k] = op.params[k]; }
    params.action = op.action;
    params.qts = op.ts || stamp();
    return call(qs(params)).then(function (r) {
      if (r && r.ok) setLastSave(nowIso());
      return r;
    }).catch(function (err) {
      if (err && err.message === 'auth') throw err;
      enqueue(op);
      return { ok: false, queued: true, pending: pending(), error: 'offline' };
    });
  }

  /* إرسال عنصر من الطابور بالمعرّف بتاعه — السيرفر بيمنع التكرار بنفس المعرّف */
  function sendItem(item) {
    var params = {};
    for (var k in item.params) { if (item.params.hasOwnProperty(k)) params[k] = item.params[k]; }
    params.action = item.action;
    params.qts = item.ts;
    params.opid = item.id;
    return call(qs(params), 25000);
  }

  function flush() {
    if (flushing) return Promise.resolve({ sent: 0, pending: pending(), busy: true });
    if (!hasCode()) return Promise.resolve({ sent: 0, pending: pending(), error: 'auth' });
    if (!online()) return Promise.resolve({ sent: 0, pending: pending(), error: 'offline' });
    flushing = true;
    paint();
    var sent = 0;
    var q = readQ();
    var idx = 0;
    function step() {
      if (idx >= q.length) {
        flushing = false;
        if (sent) setLastSave(nowIso());
        paint();
        return { sent: sent, pending: pending() };
      }
      var item = q[idx];
      return sendItem(item).then(function (r) {
        if (r && r.ok) {
          sent++;
          var cur = readQ();
          writeQ(cur.filter(function (x) { return x.id !== item.id; }));
          idx++;
          return step();
        }
        // رد مش متوقع: نوقّف عشان ما نضيّعش حاجة
        flushing = false;
        paint();
        return { sent: sent, pending: pending(), error: (r && r.error) || 'server' };
      }).catch(function (err) {
        flushing = false;
        paint();
        return { sent: sent, pending: pending(), error: (err && err.message) || 'network' };
      });
    }
    return Promise.resolve().then(step);
  }

  /* ---- status line ---- */
  function statusText() {
    var bits = [];
    bits.push(online() ? 'متصل' : 'بدون نت');
    bits.push(fmtLast());
    var n = pending();
    if (n) bits.push('مستني يترفع: ' + n);
    if (flushing) bits.push('بيزامن…');
    return bits.join(' · ');
  }

  function paint() {
    var els = document.querySelectorAll('.attNetStat');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = statusText();
      els[i].className = 'attNetStat' + (online() ? '' : ' off') + (pending() ? ' pend' : '');
    }
  }

  function boot() {
    paint();
    window.addEventListener('online', function () {
      paint();
      flush();
    });
    window.addEventListener('offline', paint);
    setInterval(function () { if (online() && pending() && !flushing) flush(); }, 30000);
    if ('serviceWorker' in navigator) {
      try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
    }
  }

  window.attNet = {
    call: call, qs: qs, send: send, flush: flush, pending: pending,
    online: online, lastSave: lastSave, setLastSave: setLastSave,
    stamp: stamp, statusText: statusText, paint: paint,
    enqueue: enqueue
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
