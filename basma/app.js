/* نظام بسمة · the shell: who is in, which screen, and the clicks */
const NAV_S = [['home', 'الرئيسية', 'home'], ['plan', 'خطتي', 'plan'], ['lessons', 'دروسي', 'log'], ['study', 'ادرس معنا', 'study'], ['top', 'المتصدرون', 'top'], ['log', 'إنجازاتي', 'chart'], ['msgs', 'الرسائل', 'msgs'], ['me', 'حسابي', 'me']];
const NAV_A = [['a/dash', 'الرئيسية', 'home'], ['a/students', 'الطلاب', 'users'], ['a/send', 'التواصل', 'send'], ['a/sessions', 'ادرس معنا', 'study'], ['a/reports', 'التقارير', 'chart'], ['a/top', 'المتصدرون', 'top'], ['a/settings', 'الإعدادات', 'gear']];
let pending = null;
function applyTheme() { document.documentElement.dataset.theme = S.theme; }
/* her mark: the logo of her own store (basma-alshahri.com); if it cannot load, a drawn stand-in */
const LOGO_URL = 'https://cdn.files.salla.network/other/773915796/8d8b9730-e405-492a-9862-7a1e7969d3bc-standard.webp';
const MARK_SVG = `<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="var(--pri)"/><path d="M11 21.500c2.500 5.500 15.500 5.500 18 0" fill="none" stroke="#15182D" stroke-width="3.400" stroke-linecap="round"/><circle cx="14.500" cy="14.500" r="2.300" fill="#15182D"/><circle cx="25.500" cy="14.500" r="2.300" fill="#fff"/></svg>`;
const MARK = `<img class="mark" src="img/logo-dark.png" alt="بسمة" width="130" height="36">`;   // her own calligraphy, cut from her store

/* ---- Basma's own door (the students come in through the store and Telegram: store.js) ---- */
V.auth = () => `<main class="auth"><div class="auth-in narrow"><button class="icb flip back" data-a="authBack" aria-label="رجوع">${ico('back')}</button>${MARK}
  <h1>لوحة بسمة</h1><p>الدخول للإدارة فقط.</p><form data-f="adminIn"><label>كلمة السر<input type="password" name="pw" placeholder="في النسخة التجريبية: أي شي" autocomplete="off"></label><button class="btn wide big">دخول</button></form></div></main>`;
ACT.demo = () => { if (!S.me || !S.me.demo) seedMe(); UI.liveSeen = false; S.role = 'student'; save(); go(pending || '#/home'); pending = null; render(); };
ACT.authA = () => { UI.authOn = true; if (location.hash === '#/login') render(); else go('#/login'); };
ACT.authBack = () => { UI.authOn = false; render(); };
FORMS.adminIn = () => { S.role = 'admin'; UI.authOn = false; save(); go('#/a/dash'); render(); };
const STORE = {};   // the store is not part of this build
ACT.swap = () => { UI.authOn = false; if (S.role === 'admin') { if (!S.me) seedMe(); S.role = 'student'; save(); go('#/home'); } else { S.role = 'admin'; save(); go('#/a/dash'); } render(); };

/* ---- the frame round every screen ---- */
function shell(body, cur) { const admin = S.role === 'admin', nav = admin ? NAV_A : NAV_S, un = admin ? S.threads.filter(t => t.replyUnread).length : unreadN() + myThreads().filter(t => t.unread).length;
  const link = ([h, n, i]) => `<a href="#/${h}" class="${cur === h ? 'on' : ''}"${cur === h ? ' aria-current="page"' : ''}>${ico(i)}<span>${n}</span>${(h === 'msgs' || h === 'a/send') && un ? `<i class="bdg n">${ar(un)}</i>` : ''}</a>`;
  const tabs = admin ? nav.slice(0, 5) : nav.slice(0, 5);
  return `<div class="demo"><span>نسخة تجريبية ، بيانات للعرض</span><button data-a="swap">${ico('swap')}${admin ? 'شوفي المنصة كطالب' : 'افتح لوحة بسمة'}</button></div>
    <div class="shell${admin ? ' adm' : ''}"><aside class="rail"><a class="brand" href="#/${nav[0][0]}">${MARK}<b>${admin ? 'الإدارة' : 'النظام'}</b></a><nav>${nav.map(link).join('')}</nav></aside>
      <div class="main"><header class="top"><a class="brand" href="#/${nav[0][0]}">${MARK}<b>${admin ? 'الإدارة' : 'النظام'}</b></a>
        <div class="top-r">${admin ? `<a class="icb" href="#/a/top" aria-label="المتصدرون">${ico('top')}</a><a class="icb" href="#/a/settings" aria-label="الإعدادات">${ico('gear')}</a>` : `<a class="icb" href="#/msgs" aria-label="الرسائل والإشعارات">${ico('bell')}${un ? `<i class="bdg n">${ar(un)}</i>` : ''}</a><a href="#/me" aria-label="حسابي">${avatar(S.me)}</a>`}</div></header>
        <main class="page" id="page">${body}</main></div>
      <nav class="tabs" aria-label="التنقل">${tabs.map(link).join('')}</nav></div>`; }

function render() { const h = (location.hash || '#/').slice(2), parts = h.split('/'), app = $('#app'); applyTheme();
  if (STORE[parts[0]]) { const y0 = scrollY, same0 = render.last === h; app.innerHTML = STORE[parts[0]](parts[1]); render.last = h; scrollTo(0, same0 ? y0 : 0); return; }
  if (!S.role) { if (parts[0] === 'login') { app.innerHTML = UI.authOn ? V.auth() : V.login(); return; } if (parts[0] === 's' && parts[1]) { pending = '#/s/' + parts[1]; return go('#/login'); } return go('#/login'); }
  if (parts[0] === 'login' || !parts[0]) return go(S.role === 'admin' ? '#/a/dash' : '#/home');
  let body, cur;
  if (S.role === 'admin') { const k = parts[0] === 'a' ? parts[1] : 'dash'; cur = 'a/' + ({ st: 'students', th: 'send', s: 'sessions' }[k] || k);
    body = k === 'students' ? V.astudents() : k === 'st' ? V.ast(parts[2]) : k === 'reports' ? V.areports() : k === 'send' ? V.asend() : k === 'th' ? V.thread(parts[2]) : k === 'sessions' ? V.asessions() : k === 's' ? V.room(parts[2]) : k === 'settings' ? V.asettings() : k === 'store' ? V.astore() : k === 'top' ? V.top() : (cur = 'a/dash', V.adash()); }
  else if (S.me && S.me.suspended) { app.innerHTML = `<main class="auth"><div class="auth-in narrow">${MARK}<h1>حسابك موقوف</h1><p>تواصل مع بسمة لإعادة تفعيله.</p><button class="btn ghost wide" data-a="swap">افتح لوحة بسمة (للتجربة)</button></div></main>`; return; }
  else { const k = parts[0] || 'home'; cur = k === 's' ? 'study' : k; if (parts[0] === 'a') return go('#/home');
    body = k === 'plan' ? V.plan() : k === 'log' ? V.log() : k === 'top' ? V.top() : k === 'study' ? V.study() : k === 's' ? V.room(parts[1]) : k === 'msgs' ? (parts[1] ? V.thread(parts[1]) : V.msgs()) : k === 'me' ? V.me() : k === 'lessons' ? V.lessons() : (cur = 'home', V.home()); }
  const y = scrollY, same = render.last === h; app.innerHTML = shell(body, cur); render.last = h; scrollTo(0, same ? y : 0);
  if (S.role === 'student' && cur === 'home' && !UI.liveSeen) setTimeout(liveNotice, 450);
  if ($('[data-room]')) { tickRoom(); if (!roomTimer) roomTimer = setInterval(tickRoom, 1000); } const c = $('.chat'); if (c) c.scrollTop = c.scrollHeight; }

/* ---- the clicks, the forms, the typing ---- */
ACT.closeSheet = closeSheet;
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; const f = ACT[el.dataset.a]; if (!f) return; if (f(el, e) !== true) e.preventDefault(); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); const d = Object.fromEntries(new FormData(f)); FORMS[f.dataset.f](f, d); });
document.addEventListener('input', e => { const k = e.target.dataset.in; if (k && INPUTS[k]) INPUTS[k](e.target.value); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.ch && CHANGES[t.dataset.ch]) CHANGES[t.dataset.ch](t); if (t.dataset.tg && TOGGLES[t.dataset.tg]) { TOGGLES[t.dataset.tg](t.checked); save(); render(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
addEventListener('hashchange', () => { closeSheet(); render(); });

/* ---- the students' door: a name and the invite code Basma gives in her channel ---- */
V.login = () => `<main class="auth"><div class="auth-in narrow"><img class="masc" src="img/mascot.jpg" alt="" width="300" height="416">${MARK}
  <h1>أهلًا فيك</h1><p>اكتب اسمك وكود الدعوة اللي وصلك من قناة بسمة.</p>
  <form data-f="codeIn"><label>اسمك<input name="name" required maxlength="24" autocomplete="nickname" placeholder="الاسم اللي يظهر لزملائك"></label><label>كود الدعوة<input name="code" required dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="BASMA0000"></label><button class="btn wide big">دخول</button></form>
  <button class="btn wide ghost" data-a="demo">جرّب بحساب جاهز</button><button class="btn wide ghost" data-a="authA">دخول بسمة (الإدارة)</button></div></main>`;
FORMS.codeIn = (f, d) => { const name = d.name.trim(), code = d.code.trim().toUpperCase(); if (code !== String(S.settings.code).toUpperCase()) return toast('الكود غير صحيح. تأكد منه في قناة بسمة.');
  if (!S.me || S.me.demo || S.me.name !== name) { S.me = { id: 'me', name, phone: '', color: SEED.AV[name.length % SEED.AV.length], goal: '', examDate: S.settings.exam, weekHours: 14, showTop: true, showHours: true, joined: TODAY(), perm: false }; S.tasks = []; S.logs = {}; S.lessons = []; S.notif = []; }
  S.role = 'student'; UI.liveSeen = false; save(); go(pending || '#/home'); pending = null; render(); };

/* ---- on the way in: a session is running right now ---- */
function liveNotice() { if (UI.liveSeen || S.role !== 'student' || !$('#sheet').hidden) return; const live = S.sessions.map(s => ({ s, p: phase(s) })).find(x => x.p.st !== 'done' && x.p.st !== 'soon'); UI.liveSeen = true; if (!live) return;
  const n = crowd(live.s).length; sheet(`<div class="livenote"><div class="pulse big"></div><h2>فيه جلسة شغّالة الآن</h2><p class="lead">${ar(n)} طالب يذاكرون الآن في «${esc(live.s.title)}». ادخل وذاكر معهم.</p>
    <a class="btn wide big" href="#/s/${live.s.id}">ادخل الجلسة</a><button class="btn wide ghost" data-a="closeSheet">بعدين</button></div>`); }

load(); save(); render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
