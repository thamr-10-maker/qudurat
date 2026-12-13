/* نظام بسمة · لوحة بسمة الإدارية */
const LEVELS = { top: ['ممتاز', '#12B886'], good: ['جيد', '#5548F2'], low: ['يحتاج تحفيز', '#FFB82E'], stop: ['متوقف', '#FF6A4D'] };
const level = p => p.idle >= 3 ? 'stop' : p.pct >= 80 ? 'top' : p.pct >= 50 ? 'good' : 'low';
function meRow() { const me = S.me; if (!me) return null; const t = TODAY(); let idle = 0; while (idle < 60 && !committed(addDays(t, -idle))) idle++;
  const w = span(7), m = span(30); let ph = 0, pt = 0, pd = 0; for (let i = 7; i < 14; i++) { const d = addDays(t, -i); ph += (S.logs[d] && S.logs[d].hours) || 0; pt += S.tasks.filter(x => x.done && x.doneAt === d).length; if (committed(d)) pd++; }
  return { id: 'me', name: me.name, color: me.color, phone: me.phone, goal: me.goal || '', joined: diffDays(t, me.joined || t), idle, pct: myStats().pct, streak: streak(), wk: w, pw: { days: pd, tasks: pt, hours: ph }, mo: m, real: true, suspended: !!me.suspended, perm: !!me.perm }; }
function people() { const a = fakes().map(f => Object.assign({}, f, { suspended: !!ov(f.id).suspended, perm: !!ov(f.id).perm })), m = meRow(); if (m) a.unshift(m); return a; }
const person = id => people().find(p => p.id === id);
const toName = to => to === 'all' ? 'جميع الطلاب' : to === 'me' ? (S.me ? S.me.name : 'طالب') : Array.isArray(to) ? (to.length === 1 ? (person(to[0]) || { name: 'طالب' }).name : `${ar(to.length)} طالب`) : to.startsWith('lv:') ? 'مستوى: ' + LEVELS[to.slice(3)][0] : (S.groups.find(g => g.id === to) || { name: 'مجموعة' }).name;
const hasMe = to => !!S.me && (to === 'all' || to === 'me' || (Array.isArray(to) && to.includes('me')) || (typeof to === 'string' && to.startsWith('lv:') && level(meRow()) === to.slice(3)) || ((S.groups.find(g => g.id === to) || { members: [] }).members.includes('me')));
const countTo = to => to === 'all' ? people().length : to === 'me' ? 1 : Array.isArray(to) ? to.length : to.startsWith('lv:') ? people().filter(p => level(p) === to.slice(3)).length : (S.groups.find(g => g.id === to) || { members: [] }).members.length;
const lv = p => { const k = level(p); return `<em class="lv" style="--c:${LEVELS[k][1]}">${LEVELS[k][0]}</em>`; };

/* ---------- الرئيسية ---------- */
V.adash = () => { const P = people(), n = P.length, act = P.filter(p => p.idle === 0).length, stop = P.filter(p => level(p) === 'stop'), avg = Math.round(P.reduce((a, p) => a + p.pct, 0) / n);
  const best = [...P].sort((a, b) => b.wk.pts - a.wk.pts).slice(0, 5), low = P.filter(p => level(p) === 'low').sort((a, b) => a.pct - b.pct).slice(0, 5), cnt = k => P.filter(p => level(p) === k).length;
  const r = SEED.rng(99), vals = [], labs = []; for (let i = 13; i >= 0; i--) { const d = addDays(TODAY(), -i); vals.push(Math.round(n * (0.5 + 0.22 * r()))); labs.push(ar(new Date(d + 'T12:00:00').getDate())); } vals[13] = act;
  const inbox = S.threads.filter(t => t.replyUnread);
  return `<header class="ph"><h1>أهلًا بسمة</h1><span class="muted">${fday(TODAY())}</span></header>
    <section class="kpis"><div><span>الطلاب المسجلون</span><b>${ar(n)}</b></div><div class="g"><span>أنجزوا اليوم</span><b>${ar(act)}</b><i>${ar(Math.round(100 * act / n))}%</i></div><div class="r"><span>متوقفون 3 أيام أو أكثر</span><b>${ar(stop.length)}</b></div><div><span>متوسط إكمال الخطة</span><b>${ar(avg)}%</b></div></section>
    ${inbox.length ? `<a class="livecard focus" href="#/a/th/${inbox[0].id}"><div class="pulse"></div><div><b>${ar(inbox.length)} ${inbox.length === 1 ? 'رد جديد' : 'ردود جديدة'} من الطلاب</b><span>${esc(inbox[0].title)}</span></div><em>افتحي</em></a>` : ''}
    <section class="card"><header><h2>الطلاب النشطون آخر 14 يوم</h2><a href="#/a/reports">التقارير</a></header>${bars(vals, labs, { hi: 13 })}</section>
    <section class="card"><header><h2>توزيع المستويات</h2><a href="#/a/students">كل الطلاب</a></header><div class="split">${Object.entries(LEVELS).map(([k, [nm, c]]) => `<button data-a="stLevel" data-v="${k}" style="--c:${c};flex:${Math.max(cnt(k), n * 0.08)}"><b>${ar(cnt(k))}</b><span>${nm}</span></button>`).join('')}</div></section>
    <div class="cols"><section class="card"><header><h2>الأكثر التزامًا هذا الأسبوع</h2></header>${best.map(p => stRow(p, `${ar(p.wk.pts)} نقطة`)).join('')}</section>
      <section class="card"><header><h2>يحتاجون تحفيز</h2><button class="btn sm ghost" data-a="sendTo" data-v="lv:low">راسليهم</button></header>${low.map(p => stRow(p, `${ar(p.pct)}%`)).join('')}</section></div>
    <section class="card"><header><h2>متوقفون عن الإنجاز</h2><button class="btn sm ghost" data-a="sendTo" data-v="lv:stop">أرسلي تذكير</button></header>${stop.slice(0, 5).map(p => stRow(p, `منذ ${ar(p.idle)} أيام`)).join('')}</section>`; };
const stRow = (p, right) => `<a class="st" href="#/a/st/${p.id}">${avatar(p)}<div><b>${esc(p.name)}${p.real ? ' <em class="tag">حساب التجربة</em>' : ''}</b><span>${esc(p.goal)}</span></div>${lv(p)}<i>${right}</i></a>`;
ACT.stLevel = e => { UI.stLevel = e.dataset.v; go('#/a/students'); };

/* ---------- الطلاب ---------- */
function stList() { let P = people(); const q = UI.stQ.trim(); if (UI.stLevel !== 'all') P = P.filter(p => level(p) === UI.stLevel); if (q) P = P.filter(p => p.name.includes(q) || p.phone.includes(q) || p.goal.includes(q));
  const f = { pts: p => -p.wk.pts, pct: p => -p.pct, hours: p => -p.wk.hours, idle: p => -p.idle, name: p => 0 }[UI.stSort]; P.sort((a, b) => f(a) - f(b) || a.name.localeCompare(b.name, 'ar')); return P; }
V.astudents = () => { const P = stList();
  return `<header class="ph"><h1>الطلاب</h1><span class="muted">${ar(P.length)} طالب</span></header>
    <input class="search" type="search" data-in="stQ" value="${esc(UI.stQ)}" placeholder="ابحثي بالاسم أو الجوال أو الهدف">
    <div class="chips"><button class="${UI.stLevel === 'all' ? 'on' : ''}" data-a="stLv" data-v="all">الكل</button>${Object.entries(LEVELS).map(([k, [n]]) => `<button class="${UI.stLevel === k ? 'on' : ''}" data-a="stLv" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="tools"><label>الترتيب<select data-ch="stSort">${[['pts', 'نقاط الأسبوع'], ['pct', 'إكمال الخطة'], ['hours', 'ساعات الأسبوع'], ['idle', 'الأطول توقفًا'], ['name', 'الاسم']].map(([k, n]) => `<option value="${k}"${UI.stSort === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn sm ghost" data-a="groupFrom">${ico('users')}مجموعة من هذه النتائج</button><button class="btn sm ghost" data-a="sendTo" data-v="${UI.stLevel === 'all' ? 'all' : 'lv:' + UI.stLevel}">${ico('send')}راسليهم</button></div>
    <section class="card tbl" id="st-list">${stRows(P)}</section>`; };
const stRows = P => P.length ? `<div class="tr th"><span>الطالب</span><span>المستوى</span><span>إكمال الخطة</span><span>ساعات الأسبوع</span><span>السلسلة</span><span>آخر إنجاز</span></div>` + P.slice(0, 60).map(p => `<a class="tr${p.suspended ? ' sus' : ''}" href="#/a/st/${p.id}"><span class="who2">${avatar(p)}<b>${esc(p.name)}${p.real ? ' <em class="tag">تجربة</em>' : ''}${p.suspended ? ' <em class="tag red">موقوف</em>' : ''}</b></span><span>${lv(p)}</span><span><i class="pb"><i style="width:${p.pct}%"></i></i>${ar(p.pct)}%</span><span>${ar(p.wk.hours)} س</span><span>${ar(p.streak)} 🔥</span><span>${p.idle === 0 ? 'اليوم' : p.idle === 1 ? 'أمس' : `منذ ${ar(p.idle)} أيام`}</span></a>`).join('') + (P.length > 60 ? `<p class="muted pad">يظهر أول 60 من ${ar(P.length)}. استخدمي البحث أو التصنيف.</p>` : '') : empty('ما فيه نتائج', 'جرّبي كلمة ثانية أو مستوى آخر.');
ACT.stLv = e => { UI.stLevel = e.dataset.v; render(); };
INPUTS.stQ = v => { UI.stQ = v; const l = $('#st-list'); if (l) l.innerHTML = stRows(stList()); };
ACT.groupFrom = () => { const P = stList(); sheet(`<h2>مجموعة جديدة</h2><p class="lead">${ar(P.length)} طالب من النتائج الحالية.</p><form data-f="saveGroup"><label>اسم المجموعة<input name="name" required maxlength="30" placeholder="مثال: طلاب الفيزياء"></label><button class="btn wide">أنشئي المجموعة</button></form>`); };
FORMS.saveGroup = (f, d) => { S.groups.push({ id: 'g-' + uid(), name: d.name.trim(), members: stList().map(p => p.id) }); save(); closeSheet(); toast('المجموعة جاهزة، تلقينها في «التواصل»'); };

/* one student: his data, plan, days, comparison, and what Basma can do */
function detail(p) { if (p.real) { const t = TODAY(), days = []; for (let i = 0; i < 10; i++) { const d = addDays(t, -i); days.push({ d, hours: (S.logs[d] && S.logs[d].hours) || 0, note: (S.logs[d] && S.logs[d].note) || '', tasks: dayTasks(d) }); } return { days, plan: S.tasks.filter(x => x.due >= t).slice(0, 8) }; }
  const r = SEED.rng(p.seed), t = TODAY(), days = [], ttl = ['حل تمارين', 'مراجعة', 'تلخيص', 'اختبار قصير على', 'مشاهدة شرح'], mk = (done) => { const sb = S.subjects[Math.floor(r() * S.subjects.length)], sec = sb.secs[Math.floor(r() * sb.secs.length)]; return { title: `${ttl[Math.floor(r() * 5)]} ${sec}`, subj: sb.id, done, mins: 60 }; };
  for (let i = 0; i < 10; i++) { const d = addDays(t, -i), off = i < p.idle || r() > p.pct / 100 + 0.15, n = 2 + Math.floor(r() * 3); days.push({ d, hours: off ? 0 : Math.round((1 + r() * 3.5) * 2) / 2, note: !off && r() < 0.25 ? 'الحمد لله يوم طيب.' : '', tasks: Array.from({ length: n }, () => mk(!off && r() < p.pct / 100 + 0.1)) }); }
  return { days, plan: Array.from({ length: 5 }, () => Object.assign(mk(false), { due: addDays(t, 1 + Math.floor(r() * 5)) })) }; }
V.ast = id => { const p = person(id); if (!p) return empty('الطالب غير موجود', '', '<a class="btn sm" href="#/a/students">كل الطلاب</a>'); const D = detail(p), d = (a, b, u) => a === b ? '<i class="eq">بدون تغيير</i>' : a > b ? `<i class="up">▲ ${ar(Math.round((a - b) * 10) / 10)} ${u}</i>` : `<i class="dn">▼ ${ar(Math.round((b - a) * 10) / 10)} ${u}</i>`;
  const vals = D.days.map(x => x.hours).reverse(), labs = D.days.map(x => ar(new Date(x.d + 'T12:00:00').getDate())).reverse();
  return `<header class="ph"><a class="icb flip" href="#/a/students" aria-label="رجوع">${ico('back')}</a><h1>ملف الطالب</h1></header>
    <section class="prof">${avatar(p, 'xl')}<div><b>${esc(p.name)} ${lv(p)}</b><span>${esc(p.goal)}</span><i>${p.phone ? `<span dir="ltr">${esc(p.phone)}</span>` : 'مربوط بتيليجرام'}</i></div></section>
    <div class="acts"><button class="btn sm" data-a="sendTo" data-v="${p.id}">${ico('send')}رسالة خاصة</button><button class="btn sm ghost" data-a="perm" data-id="${p.id}">${ico('star')}${p.perm ? 'سحب صلاحية الجلسات' : 'صلاحية إنشاء جلسات'}</button><button class="btn sm ghost" data-a="suspend" data-id="${p.id}">${ico('lock')}${p.suspended ? 'تفعيل الحساب' : 'إيقاف الحساب'}</button><button class="btn sm ghost danger" data-a="delSt" data-id="${p.id}">${ico('trash')}حذف</button></div>
    <section class="stats"><div><b>${ar(p.pct)}%</b><span>التزامه بالخطة</span></div><div><b>${ar(p.mo.hours)}</b><span>ساعات هذا الشهر</span></div><div><b>${ar(p.mo.tasks)}</b><span>مهام هذا الشهر</span></div><div class="hot"><b>${ar(p.streak)}</b><span>يوم متتالي</span></div><div><b>${ar(p.mo.days)}</b><span>يوم التزام في الشهر</span></div><div><b>${p.idle === 0 ? 'اليوم' : ar(p.idle) + ' يوم'}</b><span>آخر إنجاز</span></div></section>
    <section class="card"><header><h2>هذا الأسبوع مقارنة بالماضي</h2></header><div class="cmp three"><div><span>الساعات</span><b>${ar(p.wk.hours)}</b>${d(p.wk.hours, p.pw.hours, 'س')}</div><div><span>المهام</span><b>${ar(p.wk.tasks)}</b>${d(p.wk.tasks, p.pw.tasks, 'مهمة')}</div><div><span>أيام الالتزام</span><b>${ar(p.wk.days)}</b>${d(p.wk.days, p.pw.days, 'يوم')}</div></div>${bars(vals, labs, { hi: vals.length - 1, cls: 'short' })}</section>
    <section class="card"><header><h2>خطته القادمة</h2></header>${D.plan.length ? D.plan.map(x => `<div class="task ro" style="--c:${subj(x.subj).color}"><span class="ck"></span><div class="t-body"><b>${esc(x.title)}</b><span><em class="tag" style="--c:${subj(x.subj).color}">${esc(subj(x.subj).name)}</em><i>${fshort(x.due)}</i></span></div></div>`).join('') : empty('ما أضاف مهام قادمة', '')}</section>
    <section class="card"><header><h2>إنجازه اليومي</h2><span class="muted">آخر 10 أيام</span></header>${D.days.map(x => { const dn = x.tasks.filter(k => k.done).length; return `<div class="hist open"><div class="hist-h"><span class="dot ${x.tasks.length && dn === x.tasks.length ? 'full' : dn ? 'part' : ''}"></span><b>${fday(x.d)}</b><i>${ar(x.hours)} س</i><em>${ar(dn)}/${ar(x.tasks.length)}</em></div>${x.note ? `<div class="hist-b"><blockquote>${esc(x.note)}</blockquote></div>` : ''}</div>`; }).join('')}</section>`; };
const setP = (id, k, v) => { if (id === 'me') S.me[k] = v; else ov(id)[k] = v; save(); };
ACT.perm = e => { const p = person(e.dataset.id); setP(p.id, 'perm', !p.perm); if (p.id === 'me' && !p.perm) notify('win', 'بسمة أعطتك صلاحية إنشاء جلسات مذاكرة ⭐', '#/study'); render(); toast(p.perm ? 'انسحبت الصلاحية' : 'صار يقدر ينشئ جلسات'); };
ACT.suspend = e => { const p = person(e.dataset.id); setP(p.id, 'suspended', !p.suspended); render(); toast(p.suspended ? 'تم تفعيل الحساب' : 'تم إيقاف الحساب'); };
ACT.delSt = e => sheet(`<h2>حذف الحساب؟</h2><p class="lead">ينحذف الطالب وكل إنجازاته. ما يمكن التراجع.</p><button class="btn danger wide" data-a="delSt2" data-id="${e.dataset.id}">نعم، احذفي</button><button class="btn ghost wide" data-a="closeSheet">تراجع</button>`);
ACT.delSt2 = e => { const id = e.dataset.id; if (id === 'me') { S.me = null; S.tasks = []; S.logs = {}; S.notif = []; } else ov(id).deleted = true; save(); closeSheet(); toast('انحذف الحساب'); go('#/a/students'); };

/* ---------- التقارير ---------- */
V.areports = () => { const P = people(), n = P.length, k = UI.repP, r = SEED.rng({ day: 5, week: 6, month: 8 }[k]), N = { day: 14, week: 8, month: 6 }[k], mult = { day: 1, week: 6.2, month: 25 }[k], act = [], hours = [], tasks = [], labs = [], t = TODAY();
  for (let i = N - 1; i >= 0; i--) { const a = Math.round(n * (0.5 + 0.22 * r())); act.push(k === 'day' ? a : Math.round(n * (0.78 + 0.12 * r()))); hours.push(Math.round(a * (2 + r()) * mult)); tasks.push(Math.round(a * (2.5 + r()) * mult));
    labs.push(k === 'day' ? ar(new Date(addDays(t, -i) + 'T12:00:00').getDate()) : k === 'week' ? (i ? 'قبل ' + ar(i) : 'الحالي') : MON[(new Date().getMonth() - i + 12) % 12]); }
  const L = N - 1, ch = (a) => { const d = Math.round(100 * (a[L] - a[L - 1]) / Math.max(1, a[L - 1])); return d >= 0 ? `<i class="up">▲ ${ar(d)}% عن ${k === 'day' ? 'أمس' : k === 'week' ? 'الأسبوع الماضي' : 'الشهر الماضي'}</i>` : `<i class="dn">▼ ${ar(-d)}%</i>`; };
  return `<header class="ph"><h1>التقارير</h1></header>
    <div class="seg big">${[['day', 'يومي'], ['week', 'أسبوعي'], ['month', 'شهري']].map(([v, nm]) => `<button class="${k === v ? 'on' : ''}" data-a="repP" data-v="${v}">${nm}</button>`).join('')}</div>
    <section class="kpis three"><div><span>طلاب أنجزوا</span><b>${ar(act[L])}</b>${ch(act)}</div><div><span>ساعات المذاكرة</span><b>${ar(hours[L])}</b>${ch(hours)}</div><div><span>مهام منجزة</span><b>${ar(tasks[L])}</b>${ch(tasks)}</div></section>
    <section class="card"><header><h2>ساعات المذاكرة</h2></header>${bars(hours, labs, { hi: L })}</section>
    <section class="card"><header><h2>المهام المنجزة</h2></header>${bars(tasks, labs, { hi: L })}</section>
    <section class="card"><header><h2>الطلاب الذين أنجزوا</h2></header>${bars(act, labs, { hi: L })}</section>`; };
ACT.repP = e => { UI.repP = e.dataset.v; render(); };

/* ---------- التواصل ---------- */
V.asend = () => { const sent = [...S.threads].sort((a, b) => b.at - a.at);
  return `<header class="ph"><h1>التواصل</h1><button class="btn sm" data-a="sendTo" data-v="all">${ico('plus')}رسالة جديدة</button></header>
    <div class="quick"><button data-a="sendKind" data-v="ann">${ico('msgs')}<b>إعلان للجميع</b></button><button data-a="sendKind" data-v="remind">${ico('bell')}<b>تذكير</b></button><button data-a="sendKind" data-v="task">${ico('star')}<b>مهمة أو تحدي</b></button><button data-a="sendKind" data-v="dm">${ico('me')}<b>رسالة خاصة</b></button></div>
    <section class="card"><header><h2>المجموعات</h2><a href="#/a/students">أنشئي من قائمة الطلاب</a></header>${S.groups.length ? S.groups.map(g => `<div class="st"><span class="av gr">${ico('users')}</span><div><b>${esc(g.name)}</b><span>${ar(g.members.length)} طالب</span></div><button class="btn sm ghost" data-a="sendTo" data-v="${g.id}">راسليهم</button><button class="icb" data-a="delGroup" data-id="${g.id}" aria-label="حذف المجموعة">${ico('trash')}</button></div>`).join('') : empty('ما فيه مجموعات', 'صنّفي الطلاب ثم «مجموعة من هذه النتائج».')}</section>
    <section class="card list"><header><h2>المرسلة والردود</h2></header>${sent.map(t => { const l = t.items[t.items.length - 1]; return `<a class="th${t.replyUnread ? ' un' : ''}" href="#/a/th/${t.id}"><span class="av bs">${ico({ ann: 'msgs', remind: 'bell', task: 'star', dm: 'me', group: 'users' }[t.kind])}</span><div><b>${esc(t.title)}</b><p>${l.who === 'basma' ? '' : esc(l.name || (S.me && S.me.name) || 'طالب') + ': '}${esc(l.text)}</p></div><div class="th-m"><i>${ago(t.at)}</i><em class="tag">${esc(toName(t.to))}</em></div></a>`; }).join('')}</section>`; };
ACT.delGroup = e => { S.groups = S.groups.filter(g => g.id !== e.dataset.id); save(); render(); };
ACT.sendTo = e => compose(e.dataset.v, 'dm'); ACT.sendKind = e => compose(e.dataset.v === 'dm' ? '' : 'all', e.dataset.v);
function compose(to, kind) { const P = people(), single = to && !['all'].includes(to) && !to.startsWith('lv:') && !to.startsWith('g-');
  sheet(`<h2>رسالة جديدة</h2><form data-f="send">
    <label>إلى<select name="to" data-ch="sendToCh"><option value="all"${to === 'all' ? ' selected' : ''}>جميع الطلاب (${ar(P.length)})</option>${Object.entries(LEVELS).map(([k, [n]]) => `<option value="lv:${k}"${to === 'lv:' + k ? ' selected' : ''}>مستوى: ${n} (${ar(P.filter(p => level(p) === k).length)})</option>`).join('')}${S.groups.map(g => `<option value="${g.id}"${to === g.id ? ' selected' : ''}>${esc(g.name)} (${ar(g.members.length)})</option>`).join('')}<option value="one"${single || to === '' ? ' selected' : ''}>طالب محدد</option></select></label>
    <label id="one-box"${single || to === '' ? '' : ' hidden'}>اسم الطالب<input name="one" list="st-dl" value="${single ? esc(person(to).name) : ''}" placeholder="اكتبي الاسم"><datalist id="st-dl">${P.slice(0, 240).map(p => `<option value="${esc(p.name)}">`).join('')}</datalist></label>
    <div class="seg four" role="radiogroup">${[['dm', 'رسالة'], ['ann', 'إعلان'], ['remind', 'تذكير'], ['task', 'مهمة / تحدي']].map(([k, n]) => `<label><input type="radio" name="kind" value="${k}"${(kind === k || (kind === 'dm' && k === 'dm')) ? ' checked' : ''} data-ch="sendKindCh"><span>${n}</span></label>`).join('')}</div>
    <label>العنوان<input name="title" required maxlength="60" placeholder="مثال: تذكير بجلسة الليلة"></label><label>النص<textarea name="text" required rows="4" maxlength="800"></textarea></label>
    <div id="task-box" class="row2"${kind === 'task' ? '' : ' hidden'}><label>موعد الإنجاز<input type="date" name="due" value="${addDays(TODAY(), 3)}"></label><label>المادة<select name="subj"><option value="">عام</option>${SUBJ().map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label></div>
    <div class="row2"><label>مرفق<select name="atype" data-ch="attCh"><option value="">بدون</option><option value="link">رابط</option><option value="img">صورة</option><option value="file">ملف</option></select></label><label id="att-url" hidden>الرابط<input name="aurl" type="url" placeholder="https://"></label><label id="att-file" hidden>اختاري<input name="afile" type="file"></label></div>
    <label class="tick"><input type="checkbox" name="reply"${kind === 'dm' ? ' checked' : ''}><span>اسمحي للطلاب بالرد</span></label><button class="btn wide">${ico('send')}إرسال</button></form>`, 'tall'); }
const CHANGES = { exam: el => { if (el.value) { S.settings.exam = el.value; save(); render(); } }, subjSecs: el => { el.form.sec.innerHTML = secOpts(el.value, ''); }, stSort: el => { UI.stSort = el.value; render(); },
  sendToCh: el => { $('#one-box').hidden = el.value !== 'one'; }, sendKindCh: el => { $('#task-box').hidden = el.value !== 'task'; el.form.reply.checked = el.value === 'dm'; },
  attCh: el => { $('#att-url').hidden = el.value !== 'link'; $('#att-file').hidden = !(el.value === 'img' || el.value === 'file'); if (el.value === 'img') el.form.afile.accept = 'image/*'; else el.form.afile.removeAttribute('accept'); } };
FORMS.send = async (f, d) => { let to = d.to; if (to === 'one') { const p = people().find(x => x.name === (d.one || '').trim()); if (!p) return toast('اختاري طالب من القائمة'); to = p.id === 'me' ? 'me' : [p.id]; }
  let a = null; if (d.atype === 'link' && d.aurl) a = { type: 'link', url: d.aurl, name: d.aurl.replace(/^https?:\/\//, '').slice(0, 40) };
  else if ((d.atype === 'img' || d.atype === 'file') && f.afile.files[0]) { const file = f.afile.files[0]; if (d.atype === 'img' && file.size < 400000) a = { type: 'img', name: file.name, url: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); }) }; else a = { type: 'file', name: file.name, url: '#' }; }
  const th = { id: 'th-' + uid(), kind: d.kind === 'dm' && to !== 'me' && !Array.isArray(to) ? 'group' : d.kind, title: d.title.trim(), to, canReply: !!d.reply, at: Date.now(), unread: true, items: [{ who: 'basma', text: d.text.trim(), at: Date.now(), att: a }] };
  S.threads.unshift(th);
  if (hasMe(to)) { th.forMe = true;
    if (d.kind === 'task') { S.tasks.push({ id: uid(), title: th.title, subj: d.subj || '', sec: '', kind: 'weekly', due: d.due || addDays(TODAY(), 3), mins: 0, done: false, from: 'basma', challenge: true }); notify('task', 'مهمة جديدة من بسمة: ' + th.title, '#/plan'); }
    else notify(d.kind === 'remind' ? 'remind' : 'msg', (d.kind === 'ann' ? 'إعلان: ' : d.kind === 'remind' ? 'تذكير: ' : 'رسالة من بسمة: ') + th.title, '#/msgs/' + th.id); }
  save(); closeSheet(); toast(`تم الإرسال إلى ${ar(countTo(to))} ${countTo(to) === 1 ? 'طالب' : 'طالب'}`); go('#/a/send'); render(); };

/* ---------- الجلسات ---------- */
V.asessions = () => { const list = [...S.sessions].sort((a, b) => a.start - b.start), perm = people().filter(p => p.perm), top = board('week', 'pts').slice(0, 3);
  return `<header class="ph"><h1>ادرس معنا</h1><button class="btn sm" data-a="newSess">${ico('plus')}جلسة</button></header>
    ${list.map(s => { const p = phase(s); return `<a class="sess ${p.st}" href="#/a/s/${s.id}"><div class="sess-t"><span class="tag ${p.st === 'soon' ? '' : p.st === 'done' ? 'off' : 'live'}">${p.st === 'soon' ? when(s.start) : p.st === 'done' ? 'انتهت' : 'شغّالة الآن'}</span><b>${esc(s.title)}</b><i>أنشأها ${esc(s.byName)} ، ${ar(s.focus)}/${ar(s.brk)} د ، ${ar(s.rounds)} جولات</i></div><div class="sess-n"><em>${ar(crowd(s).length)} طالب</em></div></a>`; }).join('') || empty('ما فيه جلسات', 'أنشئي أول جلسة وشاركي رابطها في القناة.')}
    <section class="card"><header><h2>من يقدر ينشئ جلسات؟</h2></header>
      <p class="muted pad">أنتِ، والثلاثة الأوائل هذا الأسبوع، ومن تعطينه صلاحية من ملفه.</p>
      ${top.map(r => `<div class="st">${avatar(r)}<div><b>${esc(r.name)}</b><span>من المتصدرين هذا الأسبوع</span></div><i>#${ar(r.rank)}</i></div>`).join('')}
      ${perm.map(p => `<div class="st">${avatar(p)}<div><b>${esc(p.name)}</b><span>صلاحية خاصة منك</span></div><button class="btn sm ghost" data-a="perm" data-id="${p.id}">سحب</button></div>`).join('')}
      <label class="inl">أقصى عدد جلسات للطالب في الأسبوع<input type="number" min="1" max="14" value="${S.settings.quota}" data-in="quota"></label></section>`; };
INPUTS.quota = v => { S.settings.quota = Math.max(1, +v || 1); save(); };

/* ---------- الإعدادات ---------- */
V.asettings = () => `<header class="ph"><h1>الإعدادات</h1></header>
  <section class="card set"><header><h2>كود الدعوة</h2><button class="btn sm ghost" data-a="newCode">كود جديد</button></header><p class="code-big" dir="ltr">${esc(S.settings.code)}</p><p class="muted pad">أرسليه في قناتك. الطالب يدخل باسمه وهذا الكود. إذا انتشر الكود خارج القناة، اطلبي كود جديد والقديم يتوقف.</p></section>
  <section class="card set"><header><h2>موعد الاختبار</h2></header><label>أول يوم في الاختبارات<input type="date" data-ch="exam" value="${S.settings.exam}"></label><p class="muted pad">يظهر للطلاب في الرئيسية: باقي ${ar(daysLeft())} يوم.</p></section>
  <section class="card"><header><h2>المواد والأقسام</h2><span class="muted">تظهر جاهزة للطالب في خطته</span></header>
    ${SUBJ().map(s => `<div class="subj" style="--c:${s.color}"><b>${esc(s.name)}</b><div>${s.secs.map((x, i) => `<span>${esc(x)}<button data-a="delSec" data-s="${s.id}" data-i="${i}" aria-label="حذف القسم">×</button></span>`).join('')}<form data-f="addSec" data-s="${s.id}"><input name="sec" maxlength="40" placeholder="قسم جديد" aria-label="قسم جديد في ${esc(s.name)}"><button class="icb" aria-label="إضافة">${ico('plus')}</button></form></div></div>`).join('')}</section>
  <section class="card"><header><h2>نظام النقاط</h2></header><div class="rules">${RULES.map(([a, b]) => `<p><span>${a}</span><b>+${ar(b)}</b></p>`).join('')}</div></section>
  <section class="card set"><header><h2>النسخة التجريبية</h2></header><p class="muted pad">كل ما في هذه النسخة بيانات للعرض ومحفوظة في متصفحك فقط. في النسخة النهائية: الدخول برمز يوصل على الجوال، وقاعدة بيانات حقيقية، وإشعارات على جوال الطالب.</p><button class="btn ghost danger wide" data-a="reset">أعيدي النسخة التجريبية من البداية</button></section>
  <button class="btn ghost wide" data-a="logout">تسجيل الخروج</button>`;
ACT.newCode = () => { S.settings.code = 'BASMA' + Math.floor(1000 + Math.random() * 9000); save(); render(); toast('الكود القديم توقف'); };
ACT.delSec = e => { subj(e.dataset.s).secs.splice(+e.dataset.i, 1); save(); render(); };
FORMS.addSec = (f, d) => { if (d.sec.trim()) { subj(f.dataset.s).secs.push(d.sec.trim()); save(); render(); } };
ACT.reset = () => { localStorage.removeItem(KEY); load(); save(); go('#/login'); render(); toast('رجعت النسخة من البداية'); };
