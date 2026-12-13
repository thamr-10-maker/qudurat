/* نظام بسمة · the student's side */
const UI = { planDay: null, topP: 'week', topM: 'pts', msgTab: 'msgs', open: {}, stSort: 'pts', stLevel: 'all', stQ: '', repP: 'day', auth: { step: 0 } };
const V = {}, ACT = {};
const go = h => { if (location.hash === h) render(); else location.hash = h; };

/* ---------- a task row ---------- */
function taskRow(t, o = {}) { const sb = subj(t.subj);
  return `<div class="task${t.done ? ' done' : ''}${t.challenge ? ' ch' : ''}" style="--c:${t.challenge ? '#FFB82E' : sb.color}">
    <button class="ck" data-a="toggle" data-id="${t.id}" aria-pressed="${t.done}" aria-label="${t.done ? 'إلغاء الإنجاز' : 'تم'}">${ico('check')}</button>
    <button class="t-body" data-a="${t.from === 'basma' ? 'noop' : 'editTask'}" data-id="${t.id}"><b>${esc(t.title)}</b>
      <span>${t.from === 'basma' ? '<em class="tag sun">من بسمة</em>' : ''}${t.subj ? `<em class="tag" style="--c:${sb.color}">${esc(sb.name)}</em>` : ''}${t.mins ? `<i>${ar(t.mins)} د</i>` : ''}${o.date ? `<i>${fshort(t.due)}</i>` : ''}${t.kind === 'weekly' ? '<i>أسبوعية</i>' : ''}</span></button></div>`; }

/* ---------- الرئيسية ---------- */
V.home = () => { const t = TODAY(), me = S.me, tasks = dayTasks(t), wk = weekTasks(t), pct = dayPct(t), st = streak(), w = span(7), h = (S.logs[t] && S.logs[t].hours) || 0;
  const live = S.sessions.map(s => ({ s, p: phase(s) })).filter(x => x.p.st !== 'done').sort((a, b) => a.s.start - b.s.start)[0];
  const ann = myThreads().filter(x => x.kind === 'ann' || x.kind === 'task').sort((a, b) => b.at - a.at)[0], rank = myRank(), ws = weekStart(t);
  const hour = new Date().getHours(), hi = hour < 12 ? 'صباح الخير' : hour < 18 ? 'مساء الخير' : 'مساء النور';
  return `<section class="hero">
      <div class="hero-t"><p>${hi} ،</p><h1>${esc(me.name)}</h1><span>${fday(t)}</span></div>
      ${ring(pct, ar(pct) + '%', tasks.length ? `${ar(tasks.filter(x => x.done).length)} من ${ar(tasks.length)} مهام` : 'ما فيه مهام اليوم', 172)}
      <div class="hero-chips"><div class="chip fire">${ico('fire')}<b>${ar(st)}</b><span>${st === 1 ? 'يوم' : st === 2 ? 'يومين' : 'يوم'} متتالي</span></div>
        <div class="chip"><b>${ar(w.pts)}</b><span>نقطة هذا الأسبوع</span></div><div class="chip"><b>${ar(h)}</b><span>ساعة اليوم</span></div></div>
      <div class="beads" aria-label="التزامك هذا الأسبوع">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(ws, i); return `<span class="${committed(d) ? 'on' : ''}${d === t ? ' now' : ''}${d > t ? ' fut' : ''}"><i></i>${DAY1[i]}</span>`; }).join('')}</div>
    </section>
    <section class="count"><div><span>باقي على التحصيلي</span><b>${ar(daysLeft())}<i>يوم</i></b><small>الاختبارات تبدأ ${examDay()}</small></div><img src="img/mascot.jpg" alt="" width="120" height="166"></section>
    ${live ? `<a class="livecard ${live.p.st}" href="#/s/${live.s.id}"><div class="pulse"></div><div><b>${esc(live.s.title)}</b><span>${live.p.st === 'soon' ? 'تبدأ ' + when(live.s.start) : `شغّالة الآن ، ${ar(crowd(live.s).length)} يذاكرون`}</span></div><em>${live.p.st === 'soon' ? 'التفاصيل' : 'ادخل'}</em></a>` : ''}
    <section class="card"><header><h2>مهام اليوم</h2><a href="#/plan">الخطة</a></header>
      ${tasks.length ? tasks.map(x => taskRow(x)).join('') : empty('يومك فاضي', 'أضف أول مهمة، ولو صغيرة.', `<button class="btn sm" data-a="newTask">أضف مهمة</button>`)}
      ${wk.length ? `<h3 class="sub">مهام الأسبوع</h3>${wk.map(x => taskRow(x)).join('')}` : ''}
      <a class="btn ghost wide" href="#/log">سجّل ساعاتك وملاحظتك</a></section>
    <div class="duo"><a class="card mini" href="#/top"><span>ترتيبك هذا الأسبوع</span><b>${rank < 999 ? '#' + ar(rank) : 'مخفي'}</b><i>${rank <= 3 ? 'من المتصدرين 🏆' : rank < 999 ? `من ${ar(board('week', 'pts').length)} طالب` : 'فعّل الظهور من حسابي'}</i></a>
      <a class="card mini" href="#/me"><span>إنجاز الخطة</span><b>${ar(myStats().pct)}%</b><i>${ar(myStats().done)} مهمة منجزة</i></a></div>
    ${ann ? `<a class="card ann" href="#/msgs/${ann.id}"><span class="tag sun">${ann.kind === 'task' ? 'تحدي' : 'إعلان'}</span><b>${esc(ann.title)}</b><p>${esc(ann.items[0].text)}</p></a>` : ''}`; };

/* ---------- خطتي ---------- */
V.plan = () => { const t = TODAY(), me = S.me, day = UI.planDay || t, ws = weekStart(day), w = span(7), left = me.examDate ? diffDays(me.examDate, t) : null;
  let wkHours = 0; for (let i = 0; i < 7; i++) { const d = addDays(weekStart(t), i); wkHours += (S.logs[d] && S.logs[d].hours) || 0; }
  const tasks = dayTasks(day), wk = weekTasks(day), late = S.tasks.filter(x => !x.done && x.due < t && x.kind === 'daily').slice(-4);
  return `<header class="ph"><h1>خطتي</h1><button class="btn sm" data-a="newTask">${ico('plus')}مهمة</button></header>
    <section class="goal"><div><span>هدفي</span><b>${esc(me.goal || 'حدّد هدفك')}</b><i>${left != null ? (left > 0 ? `باقي ${ar(left)} يوم على الاختبار` : 'موعد الاختبار وصل') : 'ما حددت موعد الاختبار'}</i></div>
      <button class="icb" data-a="editGoal" aria-label="تعديل الهدف">${ico('edit')}</button>
      <div class="meter"><p><span>ساعات هذا الأسبوع</span><b>${ar(wkHours)} من ${ar(me.weekHours || 0)}</b></p><div><i style="width:${Math.min(100, me.weekHours ? 100 * wkHours / me.weekHours : 0)}%"></i></div></div></section>
    <div class="days"><button class="icb" data-a="planWeek" data-n="-7" aria-label="الأسبوع السابق">${ico('back')}</button>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(ws, i), n = dayTasks(d), dn = n.filter(x => x.done).length; return `<button class="day${d === day ? ' on' : ''}${d === t ? ' now' : ''}" data-a="planDay" data-d="${d}"><span>${DAYN[i]}</span><b>${ar(new Date(d + 'T12:00:00').getDate())}</b><i class="${n.length && dn === n.length ? 'full' : dn ? 'part' : n.length ? 'has' : ''}"></i></button>`; }).join('')}
      <button class="icb flip" data-a="planWeek" data-n="7" aria-label="الأسبوع التالي">${ico('back')}</button></div>
    <section class="card"><header><h2>${day === t ? 'اليوم' : fday(day)}</h2><span class="muted">${tasks.length ? `${ar(tasks.filter(x => x.done).length)} / ${ar(tasks.length)}` : ''}</span></header>
      ${tasks.length ? tasks.map(x => taskRow(x)).join('') : empty('ما فيه مهام لهذا اليوم', 'اضغط «مهمة» وأضف اللي تبي تنجزه.')}</section>
    <section class="card"><header><h2>مهام الأسبوع</h2></header>${wk.length ? wk.map(x => taskRow(x)).join('') : empty('ما فيه مهام أسبوعية', 'المهام الأسبوعية مثل: اختبار تجريبي، أو ختم باب كامل.')}</section>
    ${late.length ? `<section class="card"><header><h2>متأخرة</h2><span class="muted">تقدر تنجزها الحين</span></header>${late.map(x => taskRow(x, { date: 1 })).join('')}</section>` : ''}`; };
ACT.planDay = e => { UI.planDay = e.dataset.d; render(); };
ACT.planWeek = e => { UI.planDay = addDays(UI.planDay || TODAY(), +e.dataset.n); render(); };
ACT.noop = () => toast('هذي مهمة من بسمة، تقدر تنجزها بس');
ACT.toggle = e => { const t = S.tasks.find(x => x.id === e.dataset.id); if (!t) return; const before = dayPct(TODAY()), st0 = streak();
  t.done = !t.done; t.doneAt = t.done ? TODAY() : null; save();
  if (t.done) { const p = dayPct(TODAY()); if (p === 100 && before < 100 && dayTasks(TODAY()).length) { notify('win', 'يوم كامل! خلّصت كل مهام اليوم 🎉', '#/log'); toast('يوم كامل 🎉 +20 نقطة'); } else toast('+10 نقاط');
    const st = streak(); if (st > st0 && [3, 7, 14, 21, 30].includes(st)) notify('win', `${ar(st)} أيام متتالية 🔥 استمر`, '#/me'); }
  render(); };
function taskForm(t) { const d = t || { title: '', subj: 'math', sec: '', kind: 'daily', due: UI.planDay || TODAY(), mins: 60 };
  sheet(`<h2>${t ? 'تعديل المهمة' : 'مهمة جديدة'}</h2><form data-f="saveTask" data-id="${t ? t.id : ''}">
    <label>وش بتنجز؟<input name="title" required maxlength="80" value="${esc(d.title)}" placeholder="مثال: حل 20 سؤال"></label>
    <div class="row2"><label>المادة<select name="subj" data-ch="subjSecs">${SUBJ().map(s => `<option value="${s.id}"${s.id === d.subj ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      <label>القسم<select name="sec">${secOpts(d.subj, d.sec)}</select></label></div>
    <div class="seg" role="radiogroup"><label><input type="radio" name="kind" value="daily"${d.kind === 'daily' ? ' checked' : ''}><span>يومية</span></label><label><input type="radio" name="kind" value="weekly"${d.kind === 'weekly' ? ' checked' : ''}><span>أسبوعية</span></label></div>
    <div class="row2"><label>موعد الإنجاز<input type="date" name="due" required value="${d.due}"></label><label>المدة (دقيقة)<input type="number" name="mins" min="0" max="600" step="5" value="${d.mins}"></label></div>
    <button class="btn wide">${t ? 'حفظ' : 'أضف المهمة'}</button>${t ? `<button type="button" class="btn danger ghost wide" data-a="delTask" data-id="${t.id}">حذف المهمة</button>` : ''}</form>`); }
const secOpts = (sid, cur) => `<option value="">بدون قسم</option>` + subj(sid).secs.map(x => `<option${x === cur ? ' selected' : ''}>${esc(x)}</option>`).join('');
ACT.newTask = () => taskForm(); ACT.editTask = e => taskForm(S.tasks.find(x => x.id === e.dataset.id));
ACT.delTask = e => { S.tasks = S.tasks.filter(x => x.id !== e.dataset.id); save(); closeSheet(); render(); toast('انحذفت المهمة'); };
const FORMS = {};
FORMS.saveTask = (f, d) => { const v = { title: d.title.trim(), subj: d.subj, sec: d.sec, kind: d.kind, due: d.due, mins: +d.mins || 0 }; if (!v.title) return;
  const t = S.tasks.find(x => x.id === f.dataset.id); if (t) Object.assign(t, v); else S.tasks.push(Object.assign({ id: uid(), done: false, from: 'me' }, v));
  if (v.kind === 'daily') UI.planDay = v.due; save(); closeSheet(); render(); toast(t ? 'تم الحفظ' : 'انضافت المهمة'); };
ACT.editGoal = () => { const m = S.me; sheet(`<h2>هدفي الدراسي</h2><form data-f="saveGoal"><label>الهدف<input name="goal" maxlength="60" value="${esc(m.goal || '')}" placeholder="مثال: 95 في التحصيلي"></label>
  <div class="row2"><label>موعد الاختبار<input type="date" name="examDate" value="${m.examDate || ''}"></label><label>ساعات المذاكرة في الأسبوع<input type="number" name="weekHours" min="1" max="100" value="${m.weekHours || 14}"></label></div><button class="btn wide">حفظ</button></form>`); };
FORMS.saveGoal = (f, d) => { Object.assign(S.me, { goal: d.goal.trim(), examDate: d.examDate, weekHours: +d.weekHours || 14 }); save(); closeSheet(); render(); toast('تم تحديث الخطة'); };

/* ---------- إنجازاتي ---------- */
V.log = () => { const t = TODAY(), L = S.logs[t] || { hours: 0, note: '' }, tasks = dayTasks(t), pct = dayPct(t), past = [];
  for (let i = 1; i <= 45; i++) { const d = addDays(t, -i); if (S.logs[d] || dayTasks(d).length) past.push(d); }
  return `<header class="ph"><h1>إنجازاتي</h1><span class="muted">${fday(t)}</span></header>
    <section class="card today"><div class="today-top">${ring(pct, ar(pct) + '%', 'إنجاز اليوم', 120)}
        <div class="hours"><span>ساعات المذاكرة اليوم</span><div class="step"><button data-a="hrs" data-n="-0.5" aria-label="أقل">−</button><b>${ar(L.hours)}</b><button data-a="hrs" data-n="0.5" aria-label="أكثر">+</button></div><i>${ar(dayPoints(t))} نقطة اليوم</i></div></div>
      <h3 class="sub">وش أنجزت؟</h3>${tasks.length ? tasks.map(x => taskRow(x)).join('') : empty('ما فيه مهام اليوم', 'أضف مهمة من خطتك وعلّم عليها هنا.', `<button class="btn sm" data-a="newTask">أضف مهمة</button>`)}
      <label class="note">ملاحظة اليوم<textarea data-in="note" rows="3" maxlength="300" placeholder="كيف كان يومك؟ وش الصعب؟ وش بتغيّر بكرة؟">${esc(L.note || '')}</textarea></label></section>
    <section class="card"><header><h2>السجل</h2><span class="muted">${ar(past.length)} يوم</span></header>
      ${past.length ? past.map(d => { const l = S.logs[d] || {}, n = dayTasks(d), p = dayPct(d), op = UI.open[d];
        return `<div class="hist${op ? ' open' : ''}"><button class="hist-h" data-a="openDay" data-d="${d}"><span class="dot ${p === 100 ? 'full' : p >= 50 ? 'part' : committed(d) ? 'has' : ''}"></span><b>${fday(d)}</b><i>${ar(l.hours || 0)} س</i><em>${n.length ? ar(p) + '%' : '–'}</em></button>
          ${op ? `<div class="hist-b">${n.map(x => `<p class="${x.done ? 'd' : ''}">${x.done ? '✔' : '○'} ${esc(x.title)}</p>`).join('')}${l.note ? `<blockquote>${esc(l.note)}</blockquote>` : ''}</div>` : ''}</div>`; }).join('') : empty('سجلك يبدأ اليوم', 'كل يوم تسجله يظهر هنا، وترجع له متى ما تبي.')}</section>`; };
ACT.hrs = e => { const t = TODAY(), L = S.logs[t] || (S.logs[t] = { hours: 0, note: '' }); L.hours = Math.max(0, Math.min(18, L.hours + +e.dataset.n)); save(); render(); };
ACT.openDay = e => { UI.open[e.dataset.d] = !UI.open[e.dataset.d]; render(); };
const INPUTS = { note: v => { const t = TODAY(); (S.logs[t] || (S.logs[t] = { hours: 0, note: '' })).note = v; save(); } };

/* ---------- المتصدرون ---------- */
const METRICS = { pts: ['النقاط', 'نقطة'], commit: ['الالتزام', 'يوم'], tasks: ['المهام', 'مهمة'], streak: ['الاستمرارية', 'يوم متتالي'] };
V.top = () => { const rows = board(UI.topP, UI.topM), top = rows.slice(0, 3), me = rows.find(x => x.me), unit = METRICS[UI.topM][1], pod = [top[1], top[0], top[2]];
  return `<header class="ph"><h1>المتصدرون</h1><button class="btn sm ghost" data-a="rules">كيف تُحسب النقاط؟</button></header>
    <div class="seg big"><button class="${UI.topP === 'week' ? 'on' : ''}" data-a="topP" data-v="week">هذا الأسبوع</button><button class="${UI.topP === 'month' ? 'on' : ''}" data-a="topP" data-v="month">هذا الشهر</button></div>
    <div class="chips">${Object.entries(METRICS).map(([k, [n]]) => `<button class="${UI.topM === k ? 'on' : ''}" data-a="topM" data-v="${k}">${n}</button>`).join('')}</div>
    <section class="podium">${pod.map((r, i) => r ? `<div class="pod p${[2, 1, 3][i]}${r.me ? ' me' : ''}">${avatar(r, 'lg')}<b>${esc(r.name)}</b><span>${ar(r.val)} ${unit}</span><i>${ar([2, 1, 3][i])}</i></div>` : '').join('')}</section>
    <p class="perk">${ico('star')}الثلاثة الأوائل كل أسبوع يقدرون ينشئون جلسات مذاكرة في «ادرس معنا».</p>
    <section class="card rank">${rows.slice(3, 30).map(r => `<div class="rk${r.me ? ' me' : ''}"><i>${ar(r.rank)}</i>${avatar(r)}<b>${esc(r.name)}${r.me ? ' (أنت)' : ''}</b><span>${ar(r.val)} ${unit}</span></div>`).join('')}</section>
    ${me ? `<div class="mybar"><i>#${ar(me.rank)}</i>${avatar(me)}<b>أنت</b><span>${ar(me.val)} ${unit}</span></div>` : `<div class="mybar off">${ico('lock')}<b>أنت مخفي من المتصدرين</b><a href="#/me">غيّرها من حسابي</a></div>`}`; };
ACT.topP = e => { UI.topP = e.dataset.v; render(); }; ACT.topM = e => { UI.topM = e.dataset.v; render(); };
ACT.rules = () => sheet(`<h2>كيف تُحسب النقاط؟</h2><p class="lead">الترتيب على الإنجاز والالتزام، مو على عدد الساعات بس.</p><div class="rules">${RULES.map(([a, b]) => `<p><span>${a}</span><b>+${ar(b)}</b></p>`).join('')}</div>`);

/* ---------- ادرس معنا ---------- */
function sessCard(s) { const p = phase(s), n = crowd(s).length;
  return `<a class="sess ${p.st}" href="#/s/${s.id}"><div class="sess-t"><span class="tag ${p.st === 'soon' ? '' : 'live'}">${p.st === 'soon' ? when(s.start) : p.st === 'focus' ? 'مذاكرة الآن' : 'استراحة الآن'}</span><b>${esc(s.title)}</b><i>مع ${esc(s.byName)} ، ${ar(s.focus)} د مذاكرة و${ar(s.brk)} د راحة ، ${ar(s.rounds)} جولات</i></div>
    <div class="sess-n">${crowd(s).slice(0, 4).map(c => avatar(c, 'sm')).join('')}<em>${p.st === 'soon' ? `${ar(n)} مهتم` : `${ar(n)} يذاكرون`}</em></div></a>`; }
V.study = () => { const list = S.sessions.filter(s => phase(s).st !== 'done').sort((a, b) => a.start - b.start), can = canCreate(), used = sessionsThisWeek(), q = S.settings.quota;
  return `<header class="ph"><h1>ادرس معنا</h1>${can ? `<button class="btn sm" data-a="newSess">${ico('plus')}جلسة</button>` : ''}</header>
    <p class="lead">ذاكر مع زملائك في نفس الوقت: مؤقّت واحد للكل، مذاكرة ثم راحة. بدون صوت ولا كاميرا.</p>
    ${S.role === 'student' ? (can ? `<p class="perk">${ico('star')}${S.me.perm ? 'بسمة أعطتك صلاحية إنشاء الجلسات.' : 'أنت من المتصدرين، تقدر تنشئ جلسة.'} باقي لك ${ar(Math.max(0, q - used))} من ${ar(q)} هذا الأسبوع.</p>` : `<p class="perk lock">${ico('lock')}إنشاء الجلسات للمتصدرين الثلاثة ومن تختاره بسمة. اطلع في الترتيب وتفتح لك.</p>`) : ''}
    ${list.length ? list.map(sessCard).join('') : empty('ما فيه جلسات الحين', 'أول ما تنشأ جلسة جديدة يوصلك إشعار.')}`; };
ACT.newSess = () => { if (S.role === 'student' && sessionsThisWeek() >= S.settings.quota) return toast('خلصت جلساتك لهذا الأسبوع'); const d = new Date(Date.now() + 30 * 6e4); d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  sheet(`<h2>جلسة مذاكرة جديدة</h2><form data-f="saveSess"><label>اسم الجلسة<input name="title" required maxlength="50" placeholder="مثال: مراجعة الكيمياء"></label>
    <div class="row2"><label>اليوم<input type="date" name="date" required value="${iso(d)}" min="${TODAY()}"></label><label>الساعة<input type="time" name="time" required value="${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}"></label></div>
    <div class="row3"><label>وقت المذاكرة (د)<input type="number" name="focus" min="5" max="120" step="5" value="50"></label><label>وقت الراحة (د)<input type="number" name="brk" min="1" max="30" value="10"></label><label>عدد الجولات<input type="number" name="rounds" min="1" max="8" value="3"></label></div>
    <label class="tick"><input type="checkbox" name="now"><span>ابدأ الآن</span></label><button class="btn wide">أنشئ الجلسة</button></form>`); };
FORMS.saveSess = (f, d) => { const admin = S.role === 'admin', s = { id: uid(), title: d.title.trim(), by: admin ? 'basma' : 'me', byName: admin ? 'بسمة' : S.me.name, start: d.now ? Date.now() : +new Date(d.date + 'T' + d.time), focus: +d.focus || 50, brk: +d.brk || 10, rounds: +d.rounds || 3, seed: Math.floor(Math.random() * 999), made: Date.now() };
  S.sessions.push(s); notify('session', `جلسة مذاكرة جديدة: ${s.title} ، ${when(s.start)}`, '#/s/' + s.id); save(); closeSheet(); go((admin ? '#/a/s/' : '#/s/') + s.id); toast('الجلسة جاهزة'); };
V.room = id => { const s = S.sessions.find(x => x.id === id); if (!s) return `<header class="ph"><a class="icb flip" href="#/study">${ico('back')}</a><h1>الجلسة</h1></header>${empty('الجلسة غير موجودة', 'يمكن انتهت أو انحذفت.', '<a class="btn sm" href="#/study">كل الجلسات</a>')}`;
  const p = phase(s), cr = crowd(s), admin = S.role === 'admin';
  return `<header class="ph"><a class="icb flip" href="${admin ? '#/a/sessions' : '#/study'}" aria-label="رجوع">${ico('back')}</a><h1>${esc(s.title)}</h1></header>
    <section class="room ${p.st}" data-room="${s.id}"><p class="room-st" id="rm-st"></p><div class="clock"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="ck-bg"/><circle cx="50" cy="50" r="46" class="ck-fg" id="rm-arc" stroke-dasharray="289" stroke-dashoffset="0" transform="rotate(-90 50 50)"/></svg><div><b id="rm-t">--:--</b><span id="rm-r"></span></div></div>
      <p class="room-by">مع ${esc(s.byName)} ، ${ar(s.focus)} د مذاكرة ثم ${ar(s.brk)} د راحة</p>
      <div class="room-dots">${Array.from({ length: s.rounds }, (_, i) => `<i data-r="${i + 1}"></i>`).join('')}</div></section>
    <section class="card"><header><h2>${p.st === 'soon' ? 'مهتمون' : 'يذاكرون معك الآن'}</h2><span class="muted">${ar(cr.length + (admin ? 0 : 1))}</span></header>
      <div class="crowd">${admin ? '' : `<span class="who me">${avatar(S.me)}<i>أنت</i></span>`}${cr.map(c => `<span class="who">${avatar(c)}<i>${esc(c.name)}</i></span>`).join('')}</div></section>
    ${admin || s.by === 'me' ? `<section class="card share"><header><h2>رابط الجلسة</h2></header><p class="muted">شاركي الرابط في قناة تيليجرام. يفتح فقط لمن عنده حساب في النظام.</p><div class="copy"><code>${esc(sessLink(s))}</code><button class="btn sm" data-a="copyLink" data-id="${s.id}">${ico('link')}نسخ</button></div>
      ${admin || s.by === 'me' ? `<button class="btn danger ghost wide" data-a="delSess" data-id="${s.id}">حذف الجلسة</button>` : ''}</section>` : ''}`; };
ACT.copyLink = e => copy(sessLink(S.sessions.find(x => x.id === e.dataset.id)));
ACT.delSess = e => { S.sessions = S.sessions.filter(x => x.id !== e.dataset.id); save(); toast('انحذفت الجلسة'); go(S.role === 'admin' ? '#/a/sessions' : '#/study'); };
let roomTimer = null, lastPhase = null;
function tickRoom() { const el = $('[data-room]'); if (!el) { clearInterval(roomTimer); roomTimer = null; lastPhase = null; return; } const s = S.sessions.find(x => x.id === el.dataset.room); if (!s) return; const p = phase(s);
  el.className = 'room ' + p.st; $('#rm-st').textContent = { soon: 'تبدأ بعد', focus: 'وقت المذاكرة', break: 'وقت الراحة', done: 'انتهت الجلسة' }[p.st];
  $('#rm-t').textContent = p.st === 'done' ? 'أحسنت' : mmss(p.left); $('#rm-r').textContent = p.round ? `الجولة ${ar(p.round)} من ${ar(s.rounds)}` : p.st === 'soon' ? when(s.start) : '';
  $('#rm-arc').setAttribute('stroke-dashoffset', p.of ? (289 * (1 - p.left / p.of)).toFixed(1) : 0);
  $$('.room-dots i', el).forEach(i => { const r = +i.dataset.r; i.className = p.st === 'done' || (p.round && r < p.round) ? 'd' : p.round === r ? 'c' : ''; });
  const key = p.st + (p.round || ''); if (lastPhase && lastPhase !== key && lastPhase.startsWith('focus') && S.role === 'student' && !S.attended['s:' + s.id]) { S.attended['s:' + s.id] = 1; S.attended[TODAY()] = (S.attended[TODAY()] || 0) + 1; notify('win', 'أكملت جولة في «ادرس معنا» +15 نقطة', '#/top'); toast('جولة كاملة 👏 +15 نقطة'); }
  lastPhase = key; }

/* ---------- الرسائل والإشعارات ---------- */
const KIND = { ann: 'إعلان', dm: 'خاص', group: 'مجموعة', remind: 'تذكير', task: 'تحدي' };
V.msgs = () => { const th = myThreads().sort((a, b) => b.at - a.at), un = unreadN();
  return `<header class="ph"><h1>الرسائل</h1></header>
    <div class="seg big"><button class="${UI.msgTab === 'msgs' ? 'on' : ''}" data-a="msgTab" data-v="msgs">الرسائل${th.some(x => x.unread) ? '<i class="bdg"></i>' : ''}</button><button class="${UI.msgTab === 'notif' ? 'on' : ''}" data-a="msgTab" data-v="notif">الإشعارات${un ? `<i class="bdg n">${ar(un)}</i>` : ''}</button></div>
    ${UI.msgTab === 'msgs' ? (th.length ? `<section class="card list">${th.map(t => { const l = t.items[t.items.length - 1]; return `<a class="th${t.unread ? ' un' : ''}" href="#/msgs/${t.id}"><span class="av bs">ب</span><div><b>${esc(t.title)}</b><p>${l.who === 'me' ? 'أنت: ' : ''}${esc(l.text)}</p></div><div class="th-m"><i>${ago(t.at)}</i><em class="tag ${t.kind === 'dm' ? '' : 'sun'}">${KIND[t.kind]}</em></div></a>`; }).join('')}</section>` : empty('ما فيه رسائل', 'رسائل بسمة وإعلاناتها تظهر هنا.'))
      : (S.notif.length ? `<section class="card list">${S.notif.map(n => `<a class="nt${n.read ? '' : ' un'}" href="${n.go || '#/home'}" data-a="readN" data-id="${n.id}"><span class="nt-i ${n.type}">${ico({ msg: 'msgs', task: 'plan', session: 'study', win: 'star', remind: 'bell' }[n.type] || 'bell')}</span><div><b>${esc(n.text)}</b><i>${ago(n.at)}</i></div></a>`).join('')}</section><button class="btn ghost wide" data-a="readAll">علّم الكل كمقروء</button>` : empty('ما فيه إشعارات', 'المهام الجديدة والجلسات والرسائل توصلك هنا.'))}
    ${UI.msgTab === 'notif' && !S.settings.push ? `<button class="card push" data-a="push">${ico('bell')}<div><b>فعّل إشعارات الجوال</b><p>يوصلك التذكير حتى لو المنصة مقفلة.</p></div></button>` : ''}`; };
ACT.msgTab = e => { UI.msgTab = e.dataset.v; render(); };
ACT.readN = e => { const n = S.notif.find(x => x.id === e.dataset.id); if (n) { n.read = true; save(); } return true; };
ACT.readAll = () => { S.notif.forEach(n => n.read = true); save(); render(); };
ACT.push = async () => { if (!('Notification' in window)) { toast('متصفحك ما يدعم الإشعارات. أضف المنصة للشاشة الرئيسية أول.'); return; } const p = await Notification.requestPermission(); S.settings.push = p === 'granted'; save(); render(); toast(S.settings.push ? 'تم تفعيل الإشعارات' : 'ما تم السماح بالإشعارات'); if (S.settings.push) notify('remind', 'الإشعارات شغّالة ✔', '#/msgs'); };
V.thread = id => { const t = S.threads.find(x => x.id === id), admin = S.role === 'admin'; if (!t) return empty('الرسالة غير موجودة', '', `<a class="btn sm" href="${admin ? '#/a/send' : '#/msgs'}">رجوع</a>`);
  if (!admin && t.unread) { t.unread = false; save(); } if (admin && t.replyUnread) { t.replyUnread = false; save(); }
  return `<header class="ph"><a class="icb flip" href="${admin ? '#/a/send' : '#/msgs'}" aria-label="رجوع">${ico('back')}</a><h1>${esc(t.title)}</h1><span class="tag ${t.kind === 'dm' ? '' : 'sun'}">${KIND[t.kind]}</span></header>
    ${admin ? `<p class="lead">أُرسلت إلى: ${esc(toName(t.to))}</p>` : ''}
    <section class="chat">${t.items.map(m => { const mine = admin ? m.who === 'basma' : m.who === 'me'; return `<div class="msg ${mine ? 'out' : 'in'}">${!mine ? `<small>${m.who === 'basma' ? 'بسمة' : esc(m.name || (S.me && S.me.name) || 'طالب')}</small>` : ''}<p>${esc(m.text)}</p>${att(m.att)}<i>${when(m.at)}</i></div>`; }).join('')}</section>
    ${t.canReply || admin ? `<form class="reply" data-f="reply" data-id="${t.id}"><input name="text" required maxlength="500" placeholder="${admin ? 'اكتبي ردّك…' : 'اكتب ردّك لبسمة…'}" autocomplete="off"><button class="btn sm" aria-label="إرسال">${ico('send')}</button></form>` : `<p class="perk lock">${ico('lock')}هذي الرسالة للقراءة فقط.</p>`}`; };
FORMS.reply = (f, d) => { const t = S.threads.find(x => x.id === f.dataset.id), admin = S.role === 'admin'; if (!t || !d.text.trim()) return;
  t.items.push({ who: admin ? 'basma' : 'me', text: d.text.trim(), at: Date.now() }); t.at = Date.now(); if (admin) { t.unread = true; notify('msg', 'رد جديد من بسمة', '#/msgs/' + t.id); } else t.replyUnread = true; save(); render(); const c = $('.chat'); if (c) c.scrollTop = c.scrollHeight; };

/* ---------- حسابي ---------- */
V.me = () => { const me = S.me, st = myStats(), t = TODAY(), vals = [], labs = []; for (let i = 13; i >= 0; i--) { const d = addDays(t, -i); vals.push((S.logs[d] && S.logs[d].hours) || 0); labs.push(ar(new Date(d + 'T12:00:00').getDate())); }
  const w1 = span(7), w2 = (() => { let h = 0, k = 0; for (let i = 7; i < 14; i++) { const d = addDays(t, -i); h += (S.logs[d] && S.logs[d].hours) || 0; k += S.tasks.filter(x => x.done && x.doneAt === d).length; } return { hours: h, tasks: k }; })();
  const dl = (a, b) => a === b ? '<i class="eq">مثل الأسبوع الماضي</i>' : a > b ? `<i class="up">▲ ${ar(Math.round((a - b) * 10) / 10)} عن الأسبوع الماضي</i>` : `<i class="dn">▼ ${ar(Math.round((b - a) * 10) / 10)} عن الأسبوع الماضي</i>`;
  return `<header class="ph"><h1>حسابي</h1></header>
    <section class="prof">${avatar(me, 'xl')}<div><b>${esc(me.name)}</b><span>${esc(me.goal || '')}</span><i>${me.phone ? `<span dir="ltr">${esc(me.phone)}</span>` : 'مربوط بحسابك في تيليجرام'}</i></div><button class="btn sm ghost" data-a="editMe">تعديل</button></section>
    <section class="stats"><div><b>${ar(Math.round(st.hours))}</b><span>إجمالي ساعات المذاكرة</span></div><div><b>${ar(st.days)}</b><span>يوم التزام</span></div><div><b>${ar(st.pct)}%</b><span>إكمال الخطة</span></div>
      <div><b>${ar(st.done)}</b><span>مهمة منجزة</span></div><div class="hot"><b>${ar(st.streak)}</b><span>يوم متتالي الآن</span></div><div><b>${ar(st.best)}</b><span>أطول سلسلة</span></div></section>
    <section class="card"><header><h2>ساعاتك آخر 14 يوم</h2><span class="muted">${ar(Math.round(vals.reduce((a, b) => a + b, 0)))} ساعة</span></header>${bars(vals, labs, { hi: 13 })}
      <div class="cmp"><div><span>ساعات هذا الأسبوع</span><b>${ar(w1.hours)}</b>${dl(w1.hours, w2.hours)}</div><div><span>مهام هذا الأسبوع</span><b>${ar(w1.tasks)}</b>${dl(w1.tasks, w2.tasks)}</div></div></section>
    <section class="card set"><header><h2>الخصوصية</h2></header>
      <label class="sw"><div><b>أظهر في المتصدرين</b><span>اسمك اللي اخترته وترتيبك فقط.</span></div><input type="checkbox" data-tg="showTop"${me.showTop ? ' checked' : ''}><i></i></label>
      <label class="sw"><div><b>إشعارات الجوال</b><span>تذكير بالمهام والجلسات والرسائل.</span></div><input type="checkbox" data-tg="push"${S.settings.push ? ' checked' : ''}><i></i></label>
      <label class="sw"><div><b>الوضع الليلي</b><span>أريح للعين وقت السهر.</span></div><input type="checkbox" data-tg="dark"${S.theme === 'dark' ? ' checked' : ''}><i></i></label>
      <p class="muted pad">${ico('lock')} بياناتك وخطتك ورسائلك يشوفها أنت وبسمة فقط. باقي الطلاب يشوفون اسمك وترتيبك في المتصدرين.</p></section>
    <section class="card set"><header><h2>أضف المنصة لجوالك</h2></header><p class="muted pad">آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية». أندرويد: القائمة ثم «تثبيت التطبيق». بعدها تفتح مثل أي تطبيق.</p></section>
    <button class="btn ghost wide" data-a="logout">تسجيل الخروج</button>`; };
ACT.editMe = () => { const m = S.me; sheet(`<h2>بياناتي</h2><form data-f="saveMe"><label>الاسم اللي يظهر للطلاب<input name="name" required maxlength="20" value="${esc(m.name)}"></label>
  <label>لون الصورة</label><div class="colors">${SEED.AV.map(c => `<label><input type="radio" name="color" value="${c}"${c === m.color ? ' checked' : ''}><span style="--c:${c}"></span></label>`).join('')}</div><button class="btn wide">حفظ</button></form>`); };
FORMS.saveMe = (f, d) => { S.me.name = d.name.trim() || S.me.name; S.me.color = d.color || S.me.color; save(); closeSheet(); render(); toast('تم الحفظ'); };
const TOGGLES = { showTop: v => { S.me.showTop = v; }, dark: v => { S.theme = v ? 'dark' : 'light'; applyTheme(); }, push: v => { if (v) ACT.push(); else S.settings.push = false; } };
ACT.logout = () => { S.role = null; UI.liveSeen = false; save(); go('#/login'); };

/* ---------- دروسي: the book's sections are ready; the student adds his own lessons under each ---------- */
V.lessons = () => { const sid = UI.lesS || S.subjects[0].id, sb = subj(sid), L = S.lessons || (S.lessons = []), all = L.filter(x => x.subj === sid), dn = all.filter(x => x.done).length;
  return `<header class="ph"><h1>دروسي</h1></header><p class="lead">الأقسام جاهزة من كتاب التحصيلي. أضف دروسك تحت كل قسم، وعلّم على اللي خلصته.</p>
    <div class="pills">${S.subjects.map(x => { const n = L.filter(y => y.subj === x.id).length; return `<button class="${x.id === sid ? 'on' : ''}" style="--c:${x.color}" data-a="lesS" data-v="${x.id}">${esc(x.name)}${n ? `<i>${ar(n)}</i>` : ''}</button>`; }).join('')}</div>
    <section class="card les-card" style="--c:${sb.color}"><header><h2>${esc(sb.name)}</h2><span class="muted">${all.length ? `${ar(dn)} من ${ar(all.length)} درس` : 'ما أضفت دروس بعد'}</span></header>
      ${sb.secs.map((sec, i) => { const ls = all.filter(x => x.sec === sec), d = ls.filter(x => x.done).length, open = ls.length || UI.lesOpen === sid + i;
        return `<div class="les${open ? ' open' : ''}"><button class="les-h" data-a="lesOpen" data-v="${sid + i}" aria-expanded="${open ? 'true' : 'false'}"><em>${ar(i + 1)}</em><b>${esc(sec)}</b><span>${ls.length ? `${ar(d)}/${ar(ls.length)}` : ico('plus')}</span></button>
          ${open ? `<div class="les-b">${ls.map(x => `<div class="les-r${x.done ? ' done' : ''}"><button class="ck" data-a="lesT" data-id="${x.id}" role="checkbox" aria-checked="${x.done}" aria-label="${x.done ? 'رجّعه غير منجز' : 'خلصته'}">${x.done ? ico('check') : ''}</button><b>${esc(x.title)}</b><button class="x" data-a="lesD" data-id="${x.id}" aria-label="حذف الدرس">×</button></div>`).join('')}
            <form data-f="addLesson" data-s="${sid}" data-i="${i}"><input name="t" required maxlength="60" placeholder="اسم الدرس" aria-label="درس جديد في ${esc(sec)}"><button class="btn sm">أضف</button></form></div>` : ''}</div>`; }).join('')}</section>`; };
ACT.lesS = e => { UI.lesS = e.dataset.v; UI.lesOpen = null; render(); };
ACT.lesOpen = e => { UI.lesOpen = UI.lesOpen === e.dataset.v ? null : e.dataset.v; render(); const i = $('.les.open form input'); };
ACT.lesT = e => { const x = S.lessons.find(y => y.id === e.dataset.id); if (!x) return; x.done = !x.done; x.doneAt = x.done ? TODAY() : null; save(); render(); if (x.done) toast('ممتاز، درس خلص'); };
ACT.lesD = e => { S.lessons = S.lessons.filter(y => y.id !== e.dataset.id); save(); render(); };
FORMS.addLesson = (f, d) => { const t = d.t.trim(); if (!t) return; const sb = subj(f.dataset.s), i = +f.dataset.i; (S.lessons || (S.lessons = [])).push({ id: uid(), subj: sb.id, sec: sb.secs[i], title: t, done: false, at: Date.now() }); UI.lesOpen = sb.id + i; save(); render(); const inp = $(`form[data-s="${sb.id}"][data-i="${i}"] input`); if (inp) inp.focus(); };
