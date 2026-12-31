'use strict';
/* التثبيت على الجهاز والتحديث
   Installed from the browser, the program gets its own window and icon and opens with no internet: a service worker
   (sw.js, written by the build) keeps a copy of every file on the device. Whenever the device is online the browser
   looks for a newer sw.js; if there is one, it fetches the new files in the background and this module offers
   "update now". The saved data is not part of any of this, so it stays as it is. */
const PWA = (() => { let reg = null, waiting = null, ask = null, going = false;
  const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0) ? -1 : 1; } return 0; };
  const tell = () => document.dispatchEvent(new Event('pwa'));
  const installed = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const canInstall = () => !!ask && !installed();
  async function install() { if (!ask) return false; ask.prompt(); const r = await ask.userChoice.catch(() => ({})); ask = null; tell(); return r.outcome === 'accepted'; }
  function ready(w) { waiting = w; tell(); let b = document.getElementById('upd'); if (b) return; b = document.createElement('div'); b.id = 'upd'; b.setAttribute('role', 'status');
    b.innerHTML = '<span>نسخة جديدة من البرنامج جاهزة. بياناتك تبقى كما هي.</span><button type="button" class="btn sm">حدّث الآن</button>'; document.getElementById('col').prepend(b); b.querySelector('button').addEventListener('click', apply); }
  function apply() { if (!waiting) return; going = true; waiting.postMessage('skip'); setTimeout(() => { if (going) location.reload(); }, 4000); }
  const check = () => reg ? reg.update().then(() => { Store.setMeta({ checkedAt: Date.now() }); return !!(reg.waiting || reg.installing); }).catch(() => null) : Promise.resolve(null);
  function init() { window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; tell(); }); window.addEventListener('appinstalled', () => { ask = null; tell(); });
    if (!APP.sw || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (going) { going = false; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then(r => { reg = r; if (r.waiting && navigator.serviceWorker.controller) ready(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); });
      setInterval(check, 4 * 3600e3); window.addEventListener('online', check); }).catch(() => {}); }
  /* what changed since the version this device last ran */
  function news() { const m = Store.meta(), seen = m.ver; if (seen !== VERSION) Store.setMeta({ ver: VERSION, verAt: Date.now() }); return seen && cmp(seen, VERSION) < 0 ? NOTES.filter(n => cmp(n.v, seen) > 0 && cmp(n.v, VERSION) <= 0) : []; }
  return { init, check, apply, install, canInstall, installed, news, cmp, hasUpdate: () => !!waiting, on: () => !!reg };
})();
