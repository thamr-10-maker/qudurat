'use strict';
/* تفعيل البرنامج بكود
   Nothing secret lives in this program. js/codes.js holds only fingerprints of the activation codes; a typed code is accepted
   when its fingerprint is in that list, and the codes cannot be worked out from the fingerprints.
   A code that has been used is closed in the next update: marked SPENT (it opens no new device, the device that used it goes on
   working) or BOUND to one device number (it then works on that device only).
   Like every lock inside a program on the buyer's own machine, this stops ordinary sharing, not a determined programmer. */
/*CORE*/
const LicCore = (() => {
  const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(m) { const l = m.length, n = ((l + 72) >> 6) << 6, b = new Uint8Array(n), w = new Uint32Array(64), h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]), dv = new DataView(b.buffer);
    b.set(m); b[l] = 0x80; dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    for (let o = 0; o < n; o += 64) { for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) >>> 0; }
      let a = h[0], c = h[1], d = h[2], e = h[3], f = h[4], g = h[5], p = h[6], q = h[7];
      for (let i = 0; i < 64; i++) { const t1 = (q + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + ((f & g) ^ (~f & p)) + K[i] + w[i]) >>> 0, t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & c) ^ (a & d) ^ (c & d))) >>> 0; q = p; p = g; g = f; f = (e + t1) >>> 0; e = d; d = c; c = a; a = (t1 + t2) >>> 0; }
      h[0] += a; h[1] += c; h[2] += d; h[3] += e; h[4] += f; h[5] += g; h[6] += p; h[7] += q; }
    const out = new Uint8Array(32), ov = new DataView(out.buffer); h.forEach((x, i) => ov.setUint32(i * 4, x)); return out; }
  const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';                       // no I, L, O, U: they are easy to misread
  const clean = s => String(s == null ? '' : s).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V');
  const utf8 = s => { const o = []; for (const ch of unescape(encodeURIComponent(s))) o.push(ch.charCodeAt(0)); return new Uint8Array(o); };
  /* the fingerprint of a text: the first half of its SHA-256, in hex */
  const fp = s => Array.from(sha256(utf8(s)).slice(0, 16), b => (b < 16 ? '0' : '') + b.toString(16)).join('');
  const group = (s, n) => String(s).replace(new RegExp('(.{' + n + '})(?=.)', 'g'), '$1-');
  const openFp = code => fp('mz1|' + clean(code)), boundFp = (code, device) => fp('mz1b|' + clean(code) + '|' + clean(device));
  /* a code is 20 characters: three digits (its number) and seventeen random ones.
     C is the published table {h: [fingerprint…], spent: [number…], bound: {number: fingerprint}}. mine = this device already runs on this code. */
  function check(code, device, C, mine) { const c = clean(code), i = +c.slice(0, 3); if (c.length !== 20 || !/^\d{3}/.test(c) || !i || C.h[i - 1] !== openFp(c)) return { ok: false, why: 'bad' };
    const b = C.bound && C.bound[i]; if (b) return b === boundFp(c, device) ? { ok: true, serial: i } : { ok: false, why: 'used' };
    return (C.spent || []).indexOf(i) >= 0 && !mine ? { ok: false, why: 'used' } : { ok: true, serial: i }; }
  return { sha256, clean, fp, openFp, boundFp, check, group, A };
})();
/*END-CORE*/
if (typeof module !== 'undefined') module.exports = LicCore;

/* the part that runs in the app: the device number, the saved code, and the lock screen */
const Lic = typeof window === 'undefined' ? null : (() => { const NS = APP.ns, KD = NS + '-dev', KL = NS + '-lic';
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const fresh = () => { const r = new Uint8Array(12); crypto.getRandomValues(r); return Array.from(r, b => LicCore.A[b & 31]).join(''); };
  let dev = '';
  /* the device number and the code are kept in two places, so losing one of them does not lock the program */
  async function init() { let d = LicCore.clean(ls.get(KD)); const d2 = LicCore.clean(await Store.kv.get('dev')), rec = ls.get(KL), rec2 = await Store.kv.get('lic');
    if (d.length !== 12) d = d2.length === 12 ? d2 : fresh(); dev = d; ls.set(KD, d); if (d2 !== d) Store.kv.put('dev', d); if (!rec && rec2) ls.set(KL, rec2); }
  const id = () => dev, saved = () => { try { const r = JSON.parse(ls.get(KL) || 'null'); return r && r.code ? r : null; } catch (e) { return null; } };
  function state() { if (!APP.lock) return { ok: true }; const rec = saved(); if (!rec) return { ok: false }; const r = LicCore.check(rec.code, dev, CODES, rec.dev === dev); return r.ok ? { ok: true, serial: r.serial, at: rec.at } : { ok: false, why: r.why }; }
  function activate(code) { const r = LicCore.check(code, dev, CODES, false); if (!r.ok) return r; const rec = JSON.stringify({ code: LicCore.clean(code), dev, at: Date.now() }); ls.set(KL, rec); Store.kv.put('lic', rec); return r; }
  function screen(done, why) { document.body.classList.add('locked'); const tel = APP.support || '', local = tel.replace(/^966/, '0'), wa = t => `https://wa.me/${tel}?text=${encodeURIComponent(t)}`;
    const USED = 'هذا الكود سبق استخدامه على جهاز آخر. راسلنا لنصدر لك كوداً جديداً.';
    $('#main').innerHTML = `<div class="lkwrap"><div class="lk"><header><svg viewBox="0 0 40 46" aria-hidden="true"><path d="M11 2h18l6 13v25a4 4 0 01-4 4H9a4 4 0 01-4-4V15z" fill="#F2C230"/><circle cx="20" cy="10" r="3.2" fill="#14241C"/><path d="M12 24h16M12 31h16M12 38h9" stroke="#14241C" stroke-width="2.6" stroke-linecap="round"/></svg><div><h1>برنامج محاسبة المزارع والمواشي</h1><p>تفعيل البرنامج على هذا الجهاز</p></div></header>
      <ol><li id="lkInst" hidden><h2>ثبّت البرنامج على الجهاز</h2><p>يصير له رمز على سطح المكتب، ويفتح بدون إنترنت.</p><button type="button" class="btn" id="lkInstall">${ic('down')}<span>تثبيت</span></button></li>
        <li><h2>اكتب كود التفعيل الذي وصلك</h2><form id="lkForm" novalidate><input id="lkCode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" aria-label="كود التفعيل" maxlength="27"><button type="submit" class="btn pri">تفعيل</button></form><p class="ferr" id="lkErr" role="alert"${why === 'used' ? '' : ' hidden'}>${why === 'used' ? USED : ''}</p></li></ol>
      <footer><p>الكود يفعّل البرنامج على جهاز واحد. بياناتك تبقى على جهازك ولا تُرفع إلى أي مكان.</p><p>رقم هذا الجهاز <span class="n" id="lkId">${LicCore.group(dev, 4)}</span>${tel ? ` · للمساعدة واتساب <a href="${wa('السلام عليكم، أحتاج مساعدة في تفعيل برنامج المزرعة. رقم جهازي: ' + LicCore.group(dev, 4))}" target="_blank" rel="noopener"><span class="n">${local}</span></a>` : ''}</p></footer></div></div>`;
    const code = $('#lkCode'), err = $('#lkErr'); code.addEventListener('input', () => { code.value = LicCore.group(LicCore.clean(code.value).slice(0, 20), 5); err.hidden = true; });
    $('#lkForm').addEventListener('submit', e => { e.preventDefault(); const c = LicCore.clean(code.value); if (c.length !== 20) { err.textContent = 'الكود عشرون خانة. تأكد أنك كتبته كاملاً.'; err.hidden = false; return; }
      const r = activate(c); if (!r.ok) { err.textContent = r.why === 'used' ? USED : 'الكود غير صحيح. تأكد من كتابته كما وصلك.'; err.hidden = false; return; } toast('تم التفعيل.'); done(); });
    const inst = () => { const li = $('#lkInst'); if (li) li.hidden = !PWA.canInstall(); }; inst(); document.addEventListener('pwa', inst); $('#lkInstall').addEventListener('click', () => PWA.install());
    document.title = 'تفعيل البرنامج'; code.focus(); }
  return { init, id, state, activate, screen }; })();
