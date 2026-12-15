(function () {
  var KEY = 'att_staff_code';
  var overlay = null;
  function get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function did() {
    var k = 'att_device_id', v = '';
    try { v = localStorage.getItem(k) || ''; } catch (e) {}
    if (!v) {
      v = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    return v;
  }
  function qs() { var c = get(); return (c ? '&staff=' + encodeURIComponent(c) : '') + '&did=' + encodeURIComponent(did()); }
  function build(msg) {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'attGate';
    overlay.innerHTML = '<div class="attGateCard">' +
      '<h2>دخول الموظفين</h2>' +
      '<p class="attGateMsg">' + (msg || 'اكتب كود الموظف عشان تقدر تفتح الصفحة وتسجل الحضور. بيتحفظ على الجهاز ده ومش هيتطلب تاني.') + '</p>' +
      '<input id="attGateInput" type="password" inputmode="numeric" autocomplete="off" placeholder="كود الموظف">' +
      '<button id="attGateBtn" type="button">دخول</button>' +
      '<div id="attGateErr"></div>' +
      '</div>';
    var style = document.createElement('style');
    style.textContent = '#attGate{position:fixed;inset:0;background:rgba(18,58,90,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px}' +
      '#attGate .attGateCard{background:#fff;border-radius:18px;padding:22px;max-width:380px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.3);font-family:Cairo,system-ui,Tahoma,sans-serif;direction:rtl}' +
      '#attGate h2{margin:0 0 8px;color:#123a5a;font-size:20px}' +
      '#attGate .attGateMsg{color:#5b7183;font-size:14px;line-height:1.7;margin:0 0 14px}' +
      '#attGate input{width:100%;box-sizing:border-box;min-height:48px;border:1.5px solid #dde5ee;border-radius:12px;padding:10px 12px;font-size:20px;text-align:center;letter-spacing:4px;font-family:inherit}' +
      '#attGate button{margin-top:12px;width:100%;min-height:48px;border:0;border-radius:14px;background:#0f8f8f;color:#fff;font-size:17px;font-weight:700;font-family:inherit}' +
      '#attGate #attGateErr{color:#c62828;font-size:14px;margin-top:10px;min-height:18px;text-align:center}';
    document.head.appendChild(style);
    document.body.appendChild(overlay);
    var input = document.getElementById('attGateInput');
    var btn = document.getElementById('attGateBtn');
    function submit() {
      var v = (input.value || '').trim();
      if (v.length < 4) { document.getElementById('attGateErr').textContent = 'الكود قصير'; return; }
      set(v);
      location.reload();
    }
    btn.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 100);
    return overlay;
  }
  window.attStaff = {
    get: get, set: set, qs: qs, did: did, prompt: build,
    handle: function (r) {
      if (r && r.ok === false && (r.error === 'unauthorized' || r.error === 'setup_required')) {
        var m = (r.error === 'setup_required') ? 'النظام لسه مظبوطش — كود الموظف مش متسجل.'
          : (r.error === 'locked' ? 'محاولات كتير غلط. استنى شوية وجرب تاني.' : 'الكود غلط. اكتب كود الموظف الصح.');
        build(m);
        return true;
      }
      return false;
    }
  };
  document.addEventListener('DOMContentLoaded', function () { if (!get()) build(); });
})();
