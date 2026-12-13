/* نظام بسمة · core: the saved state, dates, points, small UI pieces shared by the student's side and the control panel */
const KEY = 'basma-demo-v5';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ar = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 1 });   // western digits, as on her store
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const SUBJ = () => S.subjects, subj = id => SUBJ().find(x => x.id === id) || { name: 'عام', color: '#6B7090', secs: [] };

/* ---- dates (the week starts on Sunday) ---- */
const iso = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const TODAY = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const weekStart = s => addDays(s, -new Date(s + 'T12:00:00').getDay());
const diffDays = (a, b) => Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5);
const DAYN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], DAY1 = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const fday = s => { const d = new Date(s + 'T12:00:00'); return `${DAYN[d.getDay()]} ${ar(d.getDate())} ${MON[d.getMonth()]}`; };
const fshort = s => { const d = new Date(s + 'T12:00:00'); return `${ar(d.getDate())} ${MON[d.getMonth()]}`; };
const ftime = ts => { const d = new Date(ts), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'); return `${ar(h % 12 || 12)}:${m.replace(/\d/g, x => '0123456789'[x])} ${h < 12 ? 'ص' : 'م'}`; };
const ago = ts => { const m = Math.round((Date.now() - ts) / 6e4); if (m < 1) return 'الآن'; if (m < 60) return `قبل ${ar(m)} د`; const h = Math.round(m / 60); if (h < 24) return `قبل ${ar(h)} س`; const d = Math.round(h / 24); return d === 1 ? 'أمس' : `قبل ${ar(d)} أيام`; };
const when = ts => { const d = iso(new Date(ts)), t = TODAY(); return (d === t ? 'اليوم' : d === addDays(t, 1) ? 'بكرة' : d === addDays(t, -1) ? 'أمس' : fday(d)) + ' ، ' + ftime(ts); };
const hrs = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return H && M ? `${ar(H)} س ${ar(M)} د` : H ? `${ar(H)} ${H === 1 ? 'ساعة' : H === 2 ? 'ساعتين' : H <= 10 ? 'ساعات' : 'ساعة'}` : `${ar(M)} دقيقة`; };

/* ---- the saved state ---- */
const FRESH = () => ({
  v: 5, role: null, cart: [], orders: [], products: JSON.parse(JSON.stringify(PRODUCTS0)), theme: 'light', lessons: [], me: null, tasks: [], logs: {}, notif: [], threads: [], sessions: [], groups: [], over: {}, attended: {},
  settings: { code: 'BASMA2026', quota: 2, push: false, exam: '2027-05-26' },
  subjects: JSON.parse(JSON.stringify(SEED.SUBJECTS)),
});
let S;
function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 5) { S = FRESH(); seedWorld(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const FAKES = SEED.students();
const fakes = () => FAKES.filter(f => !(S.over[f.id] && S.over[f.id].deleted));
const ov = id => S.over[id] || (S.over[id] = {});

/* what Basma has already put in the platform before the student arrives: sessions, an announcement, a challenge */
function seedWorld() {
  const now = Date.now(), t = TODAY(), at = (d, h, m = 0) => { const x = new Date(addDays(t, d) + 'T00:00:00'); x.setHours(h, m); return +x; };
  S.sessions = [
    { id: 'live1', title: 'جلسة المساء: فيزياء', by: 'basma', byName: 'بسمة', start: now - 12 * 6e4, focus: 50, brk: 10, rounds: 3, seed: 31 },
    { id: 'nite1', title: 'مراجعة الجبر قبل النوم', by: 's1000', byName: FAKES[0].name, start: Math.max(now + 90 * 6e4, at(0, 22)), focus: 25, brk: 5, rounds: 4, seed: 17 },
    { id: 'morn1', title: 'جلسة الفجر', by: 'basma', byName: 'بسمة', start: at(1, 5, 30), focus: 45, brk: 10, rounds: 2, seed: 24 },
  ];
  S.threads = [
    { id: 'th-ann1', kind: 'ann', title: 'أهلًا بكم في نظام بسمة', to: 'all', canReply: false, at: now - 26 * 36e5, unread: true,
      items: [{ who: 'basma', at: now - 26 * 36e5, text: 'حيّاكم الله 🌿 من اليوم خطتكم وإنجازكم ومتابعتي لكم كلها هنا. سجّلوا إنجازكم كل يوم، ولو شي بسيط. الاستمرار أهم من الكثرة.' }] },
    { id: 'th-ch1', kind: 'task', title: 'تحدي الأسبوع: 5 أيام متتالية', to: 'all', canReply: false, at: now - 5 * 36e5, unread: true,
      items: [{ who: 'basma', at: now - 5 * 36e5, text: 'تحدي هذا الأسبوع: ذاكر 5 أيام ورا بعض، ساعتين على الأقل كل يوم. اللي يكمله له 50 نقطة إضافية في المتصدرين.', att: { type: 'link', name: 'جدول المراجعة المقترح', url: '#' } }] },
  ];
  S.threads.push({ id: 'th-r1', kind: 'dm', title: 'متابعة خطتك', to: [FAKES[3].id], canReply: true, at: now - 40 * 6e4, replyUnread: true,
    items: [{ who: 'basma', at: now - 20 * 36e5, text: 'لاحظت إنك وقفتي يومين. كل شي تمام؟ ارجعي ولو بنص ساعة اليوم.' }, { who: 'st', name: FAKES[3].name, at: now - 40 * 6e4, text: 'كان عندي اختبارات المدرسة 😅 رجعت اليوم وخلصت مهمتين.' }] });
  S.groups = [{ id: 'g-med', name: 'مجموعة الطب', members: FAKES.filter(f => f.goal.includes('الطب')).map(f => f.id) }];
}

/* the ready-made account for a quick look: three weeks of plan and achievement */
function seedMe() {
  const r = SEED.rng(77), t = TODAY();
  S.me = { id: 'me', name: 'سارة', phone: '0551234567', color: '#FF5C9A', goal: '95 في التحصيلي', examDate: addDays(t, 74), weekHours: 20, showTop: true, showHours: true, joined: addDays(t, -21), perm: false, demo: true };
  S.tasks = []; S.logs = {};
  const titles = ['حل تمارين', 'مراجعة', 'تلخيص', 'اختبار قصير على', 'مشاهدة شرح'];
  for (let d = -21; d <= 0; d++) {
    const day = addDays(t, d), skip = d !== 0 && r() < 0.1, n = 3 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) { const sb = S.subjects[Math.floor(r() * 4)], sec = sb.secs[Math.floor(r() * sb.secs.length)];
      const done = d === 0 ? i < 1 : !skip && r() < 0.86;
      S.tasks.push({ id: uid(), title: `${titles[Math.floor(r() * titles.length)]} ${sec}`, subj: sb.id, sec, kind: 'daily', due: day, mins: [30, 45, 60, 90][Math.floor(r() * 4)], done, doneAt: done ? day : null, from: 'me' }); }
    if (!skip && d !== 0) S.logs[day] = { hours: Math.round((1.5 + r() * 2.8) * 2) / 2, note: r() < 0.3 ? ['يوم ممتاز، ركزت على نقاط ضعفي.', 'تعبت شوي بس كملت.', 'الكيمياء صارت أسهل.', 'أحتاج أراجع القوانين مرة ثانية.'][Math.floor(r() * 4)] : '' };
  }
  S.logs[t] = { hours: 1, note: '' };
  for (let d = 1; d <= 3; d++) for (let i = 0; i < 3; i++) { const sb = S.subjects[(d + i) % 4], sec = sb.secs[(d * 3 + i) % sb.secs.length]; S.tasks.push({ id: uid(), title: `${titles[(d + i) % 5]} ${sec}`, subj: sb.id, sec, kind: 'daily', due: addDays(t, d), mins: 60, done: false, from: 'me' }); }
  const we = addDays(weekStart(t), 6);
  S.tasks.push({ id: uid(), title: 'اختبار تجريبي كامل', subj: 'math', sec: '', kind: 'weekly', due: we, mins: 120, done: false, from: 'me' });
  S.tasks.push({ id: uid(), title: 'تحدي الأسبوع: 5 أيام متتالية', subj: '', sec: '', kind: 'weekly', due: we, mins: 0, done: false, from: 'basma', challenge: true });
  S.threads.unshift({ id: 'th-dm1', kind: 'dm', title: 'رسالة من بسمة', to: 'me', canReply: true, at: Date.now() - 3 * 36e5, unread: true,
    items: [{ who: 'basma', at: Date.now() - 3 * 36e5, text: 'سارة، شفت إنجازك هذا الأسبوع وما شاء الله مستمرة 👏 ركّزي على الفيزياء شوي، ساعاتها أقل من الباقي.' }] });
  S.notif = [
    { id: uid(), type: 'msg', text: 'رسالة جديدة من بسمة', at: Date.now() - 3 * 36e5, go: '#/msgs/th-dm1' },
    { id: uid(), type: 'task', text: 'مهمة جديدة: تحدي الأسبوع', at: Date.now() - 5 * 36e5, go: '#/plan' },
    { id: uid(), type: 'session', text: 'جلسة مذاكرة شغّالة الآن: جلسة المساء', at: Date.now() - 12 * 6e4, go: '#/s/live1' },
  ];
}

/* ---- the student's own numbers ---- */
const dayTasks = d => S.tasks.filter(x => x.kind === 'daily' && x.due === d);
const weekTasks = d => { const a = weekStart(d), b = addDays(a, 6); return S.tasks.filter(x => x.kind === 'weekly' && x.due >= a && x.due <= b); };
const dayPct = d => { const a = dayTasks(d); return a.length ? Math.round(100 * a.filter(x => x.done).length / a.length) : 0; };
const committed = d => (S.logs[d] && S.logs[d].hours > 0) || S.tasks.some(x => x.done && x.doneAt === d);
function streak() { let d = TODAY(), n = 0; if (!committed(d)) d = addDays(d, -1); while (committed(d)) { n++; d = addDays(d, -1); } return n; }
function bestStreak() { const ds = [...new Set([...Object.keys(S.logs).filter(d => S.logs[d].hours > 0), ...S.tasks.filter(x => x.done).map(x => x.doneAt)])].sort(); let best = 0, run = 0, prev = null; ds.forEach(d => { run = prev && diffDays(d, prev) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; }); return best; }
/* points: by achievement and commitment, not hours alone (capped at 6 a day) */
const RULES = [['كل مهمة تنجزها', 10], ['يوم كامل (كل مهام اليوم)', 20], ['كل ساعة مذاكرة (حتى 6 في اليوم)', 5], ['كل يوم التزام', 5], ['حضور جلسة «ادرس معنا»', 15]];
function dayPoints(d) { const a = dayTasks(d), done = S.tasks.filter(x => x.done && x.doneAt === d).length, h = (S.logs[d] && S.logs[d].hours) || 0;
  return done * 10 + (a.length && a.every(x => x.done) ? 20 : 0) + Math.round(Math.min(6, h) * 5) + (committed(d) ? 5 : 0) + (S.attended[d] || 0) * 15; }
function span(n) { const t = TODAY(), out = { days: 0, tasks: 0, hours: 0, pts: 0 }; for (let i = 0; i < n; i++) { const d = addDays(t, -i); if (committed(d)) out.days++; out.tasks += S.tasks.filter(x => x.done && x.doneAt === d).length; out.hours += (S.logs[d] && S.logs[d].hours) || 0; out.pts += dayPoints(d); } return out; }
const myStats = () => { const all = S.tasks.length, done = S.tasks.filter(x => x.done).length, past = S.tasks.filter(x => x.due <= TODAY());
  return { hours: Object.values(S.logs).reduce((a, l) => a + (l.hours || 0), 0), days: new Set([...Object.keys(S.logs).filter(d => S.logs[d].hours > 0), ...S.tasks.filter(x => x.done).map(x => x.doneAt)]).size,
    pct: past.length ? Math.round(100 * past.filter(x => x.done).length / past.length) : 0, done, all, streak: streak(), best: bestStreak() }; };

/* ---- the leaderboard: the invented students and him. For the ready-made account the top is set around his own points so he sits third ---- */
function board(period, metric) {
  const k = period === 'week' ? 'wk' : 'mo', me = S.me, mine = span(period === 'week' ? 7 : 30), ms = streak();
  let rows = fakes().filter(f => !(S.over[f.id] && S.over[f.id].suspended)).map(f => ({ id: f.id, name: f.name, color: f.color, pts: f[k].pts, days: f[k].days, tasks: f[k].tasks, streak: f.streak }));
  if (me && me.demo) { rows.sort((a, b) => b.pts - a.pts); const top = Math.max(mine.pts, 1); rows.forEach((r, i) => { r.pts = i === 0 ? Math.round(top * 1.16) : i === 1 ? Math.round(top * 1.06) : Math.min(r.pts, Math.round(top * (0.97 - i * 0.003))); }); }
  if (me && me.showTop && !me.suspended) rows.push({ id: 'me', name: me.name, color: me.color, pts: mine.pts, days: mine.days, tasks: mine.tasks, streak: ms, me: true });
  const f = { pts: 'pts', commit: 'days', tasks: 'tasks', streak: 'streak' }[metric] || 'pts';
  rows.sort((a, b) => b[f] - a[f] || b.pts - a.pts); rows.forEach((r, i) => { r.rank = i + 1; r.val = r[f]; }); return rows;
}
const myRank = () => { const r = board('week', 'pts').find(x => x.me); return r ? r.rank : 999; };
const sessionsThisWeek = () => S.sessions.filter(s => s.by === 'me' && s.made >= +new Date(weekStart(TODAY()) + 'T00:00:00')).length;
const canCreate = () => S.role === 'admin' || (S.me && (S.me.perm || myRank() <= 3));

/* ---- notifications ---- */
function notify(type, text, go) { S.notif.unshift({ id: uid(), type, text, at: Date.now(), go }); S.notif = S.notif.slice(0, 60); save();
  if (S.settings.push && 'Notification' in window && Notification.permission === 'granted') { try { new Notification('نظام بسمة', { body: text, icon: 'icon.svg' }); } catch (e) {} } }
const unreadN = () => S.notif.filter(n => !n.read).length;
const myThreads = () => S.threads.filter(t => t.to === 'all' || t.to === 'me' || t.forMe || (Array.isArray(t.to) && t.to.includes('me')) || (S.groups.find(g => g.id === t.to) || { members: [] }).members.includes('me'));

/* ---- small UI pieces ---- */
const I = {
  home: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4z"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8.5 14.5l2 2 4-4"/>',
  log: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/>', top: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  study: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5"/>', msgs: '<path d="M5 6h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V17H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"/>', me: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.3-3.8 4.2-5.6 7.5-5.6s6.200 1.800 7.500 5.600"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.500h4"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', back: '<path d="m9 6 6 6-6 6"/>', fire: '<path d="M12 3c.6 3.200 4.500 4.800 4.500 9.500A4.500 4.500 0 0 1 12 17a4.500 4.500 0 0 1-4.500-4.500c0-1.800.900-3 1.900-4 .3 1.400 1 2.100 1.900 2.300C11 8.500 10.800 5.500 12 3z"/>',
  edit: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>', trash: '<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
  users: '<circle cx="9" cy="8.500" r="3.300"/><path d="M2.500 19.500c1-3.300 3.500-5 6.500-5s5.500 1.700 6.500 5M16 5.500a3.200 3.200 0 0 1 0 6.200M18 14.800c1.800.700 3 2.300 3.500 4.700"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', send: '<path d="M20 4 3 11l6.500 2.500L12 20z"/><path d="m20 4-10.500 9.500"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>',
  lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', moon: '<path d="M19 14.500A8 8 0 0 1 9.500 5a8 8 0 1 0 9.500 9.500z"/>', img: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.600"/><path d="m5 17 4.500-4 3.500 3 2.500-2 3.500 3"/>', file: '<path d="M7 3.500h7l4 4V20a.500.500 0 0 1-.500.500h-10.500A.500.500 0 0 1 6.500 20V4a.500.500 0 0 1 .500-.500zM14 3.500V8h4"/>',
  star: '<path d="m12 4 2.400 5 5.500.700-4 3.800 1 5.500-4.900-2.700L7.100 19l1-5.500-4-3.800 5.500-.700z"/>', swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
};
const ico = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[k] || ''}</svg>`;
const avatar = (p, size = '') => `<span class="av ${size}" style="--c:${p.color || '#5548F2'}">${esc((p.name || '؟').trim()[0])}</span>`;
function ring(pct, label, sub, size = 168) { const r = 44, c = 2 * Math.PI * r, o = c * (1 - Math.min(100, pct) / 100);
  return `<div class="ring" style="--s:${size}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" class="ring-bg"/><circle cx="50" cy="50" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 50 50)"/></svg><div class="ring-in"><b>${label}</b><span>${sub}</span></div></div>`; }
function bars(vals, labels, opt = {}) { const max = Math.max(...vals, opt.min || 1);
  return `<div class="bars${opt.cls ? ' ' + opt.cls : ''}">${vals.map((v, i) => `<div class="bar${opt.hi === i ? ' hi' : ''}" title="${esc(labels[i])}: ${ar(v)}"><i style="height:${Math.max(3, Math.round(100 * v / max))}%"></i><span>${esc(labels[i])}</span></div>`).join('')}</div>`; }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
function sheet(html, cls = '') { const e = $('#sheet'); e.innerHTML = `<div class="sh-bg" data-a="closeSheet"></div><div class="sh ${cls}" role="dialog" aria-modal="true"><button class="sh-x" data-a="closeSheet" aria-label="إغلاق">${ico('x')}</button>${html}</div>`; e.hidden = false; document.body.classList.add('noscroll'); const f = $('input,textarea,select', e); if (f && innerWidth > 700) f.focus(); }
function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.classList.remove('noscroll'); }
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('تم نسخ الرابط'); } catch (e) { toast(t); } };
const empty = (title, sub, btn = '') => `<div class="empty"><b>${title}</b><p>${sub}</p>${btn}</div>`;
const att = a => !a ? '' : a.type === 'img' ? `<a class="att img" href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.url)}" alt="${esc(a.name || 'صورة')}"></a>` : `<a class="att" href="${esc(a.url)}" target="_blank" rel="noopener">${ico(a.type === 'file' ? 'file' : 'link')}<span>${esc(a.name || a.url)}</span></a>`;

/* ---- a study session's clock: where it is right now ---- */
function phase(s, now = Date.now()) { const cyc = (s.focus + s.brk) * 6e4, tot = s.rounds * cyc, e = now - s.start;
  if (e < 0) return { st: 'soon', left: -e }; if (e >= tot) return { st: 'done' };
  const r = Math.floor(e / cyc), inC = e % cyc, f = s.focus * 6e4; return inC < f ? { st: 'focus', round: r + 1, left: f - inC, of: f } : { st: 'break', round: r + 1, left: cyc - inC, of: s.brk * 6e4 }; }
const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return (h ? ar(h) + ':' : '') + String(m).padStart(2, '0').replace(/\d/g, x => '0123456789'[x]) + ':' + String(s).padStart(2, '0').replace(/\d/g, x => '0123456789'[x]); };
const crowd = s => { const r = SEED.rng(s.seed || 7), n = 9 + Math.floor(r() * 30), out = []; for (let i = 0; i < n; i++) out.push(FAKES[Math.floor(r() * FAKES.length)]); return out; };
const sessLink = s => location.origin + location.pathname + '#/s/' + s.id;

/* days left to the exam (Basma sets the date once for everyone) */
function daysLeft() { const a = new Date(TODAY() + 'T00:00:00'), b = new Date((S.settings.exam || '2027-05-26') + 'T00:00:00'); return Math.max(0, Math.round((b - a) / 864e5)); }
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
function examDay() { const b = new Date((S.settings.exam || '2027-05-26') + 'T00:00:00'); return `${ar(b.getDate())} ${MONTHS[b.getMonth()]}`; }
