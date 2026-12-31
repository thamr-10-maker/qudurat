'use strict';
/* أدوات الواجهة: تنسيق الأرقام والتواريخ، الجداول، الرسوم، النوافذ والنماذج */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
let TODAY = todayISO();          // moves on at midnight while the program stays open (see app.js)

/* ---------- numbers and dates ---------- */
const NF = [0, 1, 2].map(d => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
const fnum = (x, d) => { x = +x || 0; const r = Math.abs(x) < 0.5 * Math.pow(10, -(d || 0)) ? 0 : x; return (r < 0 ? '−' : '') + NF[d || 0].format(Math.abs(r)); };
const N = (x, d) => `<span class="n${(+x || 0) < -0.004 ? ' neg' : ''}">${fnum(x, d)}</span>`;          // a number, always left to right
const SAR = (x, d) => `${N(x, d)} <span class="u">ر.س</span>`;
const pct = (a, b, d) => b ? `<span class="n">${fnum(a / b * 100, d == null ? 1 : d)}%</span>` : '<span class="mut">—</span>';
const num = s => { if (typeof s === 'number') return s; s = String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٫/g, '.').replace(/[,٬\s]/g, ''); const x = parseFloat(s); return isFinite(x) ? x : 0; };
const DT = d => new Date(d + 'T12:00:00Z');
const dfmt = (loc, o) => { try { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: 'UTC' }, o)); } catch (e) { return new Intl.DateTimeFormat('ar', Object.assign({ timeZone: 'UTC' }, o)); } };
const DF = { long: dfmt('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }), dm: dfmt('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long' }), mon: dfmt('ar-SA-u-ca-gregory-nu-latn', { month: 'long' }),
  hij: dfmt('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }), wd: dfmt('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long' }) };
const dS = d => d ? `<span class="n">${d.slice(8)}/${d.slice(5, 7)}/${d.slice(0, 4)}</span>` : '<span class="mut">—</span>';   // 30/12/2026
const dL = d => DF.long.format(DT(d)), dM = d => DF.dm.format(DT(d)), dH = d => DF.hij.format(DT(d)).replace(/\s*هـ/, '') + ' هـ';
const mName = ym => DF.mon.format(DT(ym + '-15'));
const plural = (n, one, two, few, many, hund) => n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? `${fnum(n)} ${few}` : (n % 100 < 3 && hund) ? `${fnum(n)} ${hund}` : `${fnum(n)} ${many}`;
const noun = (n, sing, few, many) => { const m = Math.abs(Math.round(n)) % 100; return m >= 3 && m <= 10 ? few : m >= 11 ? many : sing; };   // the word alone, when the number is drawn apart from it
const daysTxt = n => plural(Math.abs(n), 'يوم واحد', 'يومين', 'أيام', 'يوماً', 'يوم'), dayW = n => noun(n, 'يوم', 'أيام', 'يوماً');
const headTxt = n => plural(n, 'رأس واحد', 'رأسين', 'رؤوس', 'رأساً', 'رأس');

/* ---------- icons ---------- */
const ICON = { home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', cash: 'M3 7h18v12H3zM3 11h18M15.5 15h2.5', box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', people: 'M8.5 11a3 3 0 100-6 3 3 0 000 6zM2.5 20c0-3 2.7-5 6-5s6 2 6 5M16 11a3 3 0 000-6M17.5 15c2.4.4 4 2.2 4 5',
  book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM9 8.5h6M9 12.5h6', barn: 'M3 20V10l9-6 9 6v10zM9 20v-6h6v6', tag: 'M8.2 3h7.6l2.2 6.5V19a2 2 0 01-2 2H8a2 2 0 01-2-2V9.5zM12 6.2v1.2M9.5 13h5M9.5 16.5h5',
  sell: 'M3 12.5V4h8.5L21 13.5 13.5 21zM7.6 8.6v.01', horn: 'M12 21v-8M12 13c-4.6 0-8-1.8-8-5.2C4 5.2 6 3.5 8.5 3.5c2.2 0 3.7 1.5 3.7 3.4 0 1.5-1 2.6-2.6 2.6M12 13c4.6 0 8-1.8 8-5.2 0-2.6-2-4.3-4.5-4.3',
  pivot: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 12l6.3-6.3M12 12v.01M12 16.5a4.5 4.5 0 100-9', bars: 'M5 20V11M12 20V4M19 20v-6', report: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12.5h7M9 16.5h7', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  plus: 'M12 5v14M5 12h14', print: 'M7 8V3h10v5M7 17H4v-7a2 2 0 012-2h12a2 2 0 012 2v7h-3M7 14h10v7H7z', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', up: 'M12 16V5M7 9l5-5 5 5M5 20h14', alert: 'M12 4l9 16H3zM12 10v4M12 17v.01',
  edit: 'M4 20h4L19.5 8.5l-4-4L4 16z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', x: 'M6 6l12 12M18 6L6 18', go: 'M14 6l-6 6 6 6', check: 'M5 12.5l4.5 4.5L19 7', cal: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.5v.01', sheet: 'M4 4h16v16H4zM4 9.5h16M4 15h16M10 4v16' };
const ic = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n] || ''}"/></svg>`;

/* ---------- small pieces ---------- */
const SEC = Engine.SECT, SICON = { r: 'tag', s: 'sell', h: 'horn', f: 'pivot', g: 'book' };
const stag = (k, txt) => `<span class="stag s-${k}">${esc(txt || SEC[k].n)}</span>`;
const badge = (txt, c) => `<span class="bdg ${c || ''}">${esc(txt)}</span>`;
const btn = (label, act, o) => { o = o || {}; return `<button type="button" class="btn ${o.cls || ''}" data-act="${act}"${o.arg != null ? ` data-arg="${esc(o.arg)}"` : ''}${o.title ? ` title="${esc(o.title)}"` : ''}>${o.ic ? ic(o.ic) : ''}${label ? `<span>${esc(label)}</span>` : ''}</button>`; };
const kpi = (label, value, sub, o) => `<div class="kpi${o && o.cls ? ' ' + o.cls : ''}"${o && o.go ? ` data-go="${o.go}" tabindex="0" role="link"` : ''}><div class="kl">${esc(label)}</div><div class="kv">${value}</div>${sub ? `<div class="ks">${sub}</div>` : ''}</div>`;
const panel = (title, body, o) => { o = o || {}; return `<section class="panel${o.cls ? ' ' + o.cls : ''}"><header class="ph"><div><h3>${esc(title)}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div>${o.tools ? `<div class="pt noprint">${o.tools}</div>` : ''}</header>${body}</section>`; };
const tabs = (base, cur, list) => `<nav class="tabs noprint">${list.map(([k, l, c]) => `<a href="#/${base}${k ? '/' + k : ''}"${k === cur ? ' class="on" aria-current="page"' : ''}>${esc(l)}${c != null ? `<i>${fnum(c)}</i>` : ''}</a>`).join('')}</nav>`;
const seg = (act, cur, list) => `<div class="seg noprint" role="group">${list.map(([k, l]) => `<button type="button" data-act="${act}" data-arg="${k}"${k === cur ? ' class="on" aria-pressed="true"' : ''}>${esc(l)}</button>`).join('')}</div>`;
const empty = (txt, action) => `<div class="empty"><p>${esc(txt)}</p>${action || ''}</div>`;
const note = (html, c) => `<p class="note ${c || ''}">${ic('info')}<span>${html}</span></p>`;

/* ---------- tables (every table can be sent to Excel) ---------- */
const XT = {}, FULL = {}; let xtN = 0;
/* cols: {h: heading, v: row => html, c: 'n' for a number column, sum: row => number, d: decimals}. opts: {id, title, click: row => 'act|arg', foot, empty, limit, cls} */
function tbl(cols, rows, o) { o = o || {}; cols = cols.filter(Boolean); const id = o.id || 't' + (++xtN);
  if (!rows.length) return o.empty === false ? '' : empty(o.empty || 'لا توجد بيانات في هذه المدة.');
  const lim = FULL[id] ? 0 : o.limit || 0, shown = lim && rows.length > lim ? rows.slice(0, lim) : rows;
  const tot = cols.map(c => c.sum ? rows.reduce((a, r) => a + (c.sum(r) || 0), 0) : null), hasFoot = o.foot !== false && tot.some(x => x !== null);
  XT[id] = { title: o.title || '', head: cols.map(c => c.h), rows, cols, tot: hasFoot ? tot : null };
  const tr = r => { const k = o.click ? o.click(r) : null, cls = o.rowCls ? o.rowCls(r) : ''; return `<tr${k ? ` data-act="${k[0]}" data-arg="${esc(k[1])}" tabindex="0" class="go ${cls}"` : cls ? ` class="${cls}"` : ''}>${cols.map(c => `<td${c.c ? ` class="${c.c}"` : ''}>${c.v(r)}</td>`).join('')}</tr>`; };
  return `<div class="tw"><table class="t ${o.cls || ''}" data-xt="${id}"><thead><tr>${cols.map(c => `<th${c.c ? ` class="${c.c}"` : ''}>${esc(c.h)}</th>`).join('')}</tr></thead><tbody>${shown.map(tr).join('')}</tbody>${hasFoot ? `<tfoot><tr>${cols.map((c, i) => `<td${c.c ? ` class="${c.c}"` : ''}>${tot[i] !== null ? N(tot[i], c.d) : i === 0 ? (o.footLabel || 'الإجمالي') : ''}</td>`).join('')}</tr></tfoot>` : ''}</table></div>${shown.length < rows.length ? `<p class="more noprint">يظهر أحدث ${fnum(shown.length)} من أصل ${fnum(rows.length)}. ${`<button type="button" class="lnk" data-act="more" data-arg="${id}">عرض الكل</button>`}</p>` : ''}`; }
const plain = html => String(html).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const csvCell = s => { s = plain(s); if (/^−?[\d,]+(\.\d+)?%?$/.test(s) && !/^0\d/.test(s)) s = s.replace('−', '-').replace(/,/g, ''); else if (/^\d\d\/\d\d\/\d{4}$/.test(s)) s = s.slice(6) + '-' + s.slice(3, 5) + '-' + s.slice(0, 2); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function download(name, text, type) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: type || 'text/plain;charset=utf-8' })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
function exportTables(name, root) { const ids = $$('table[data-xt]', root || $('#main')).map(t => t.dataset.xt), out = [];
  for (const id of ids) { const x = XT[id]; if (!x) continue; if (x.title) out.push(csvCell(x.title)); out.push(x.head.map(csvCell).join(',')); x.rows.forEach(r => out.push(x.cols.map(c => csvCell((c.x || c.v)(r))).join(','))); if (x.tot) out.push(x.cols.map((c, i) => x.tot[i] !== null ? csvCell(fnum(x.tot[i], 2)) : i === 0 ? 'الإجمالي' : '').join(',')); out.push(''); }
  if (!out.length) return toast('لا يوجد جدول لتصديره في هذه الشاشة.'); download(name + '.csv', '\ufeff' + out.join('\r\n'), 'text/csv;charset=utf-8'); toast('نُزّل الملف. يفتح في Excel مباشرة.'); }

/* ---------- charts ---------- */
const niceMax = x => { if (x <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(x))), f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
const tickFmt = hi => { const u = hi >= 1e6 ? [1e6, ' مليون'] : hi >= 1e4 ? [1e3, ' ألف'] : [1, '']; return v => Math.abs(v) < 1e-9 ? '0' : '\u2066' + (v < 0 ? '−' : '') + String(+(Math.abs(v) / u[0]).toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '\u2069' + u[1]; };
const compact = x => { const a = Math.abs(x), sg = x < 0 ? '−' : '', w = (n, u) => '\u2066' + sg + n + '\u2069' + u; return a >= 1e6 ? w((a / 1e6).toFixed(a % 1e6 ? 1 : 0), ' مليون') : a >= 1e4 ? w(Math.round(a / 1e3), ' ألف') : w(NF[0].format(a), ''); };
const tipAttr = lines => ` data-tip="${esc(lines.map(l => Array.isArray(l) ? l.join('\t') : l).join('\n'))}" tabindex="0"`;
const legend = list => `<div class="lg">${list.map(([c, l]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}</div>`;
/* columns by month. series: [{n, c, v:[…]}], cats: labels. Oldest month sits on the right, as the page reads. */
function colChart(cats, series, o) { o = o || {}; const all = series.flatMap(s => s.v).concat(o.hi || 0, o.lo || 0), hi = niceMax(Math.max(0, ...all)), lo = Math.min(0, ...all) < 0 ? -niceMax(-Math.min(0, ...all)) : 0, span = hi - lo, z = hi / span * 100, steps = 4, ticks = [];
  for (let i = 0; i <= steps; i++) { const val = hi - (hi - 0) * i / steps; ticks.push([val, (hi - val) / span * 100]); } if (lo < 0) ticks.push([lo, 100]);
  const bar = (s, v) => { const hh = Math.abs(v) / span * 100; return `<b class="${v < 0 ? 'dn' : 'up'}" style="top:${(v < 0 ? z : z - hh).toFixed(2)}%;height:${hh.toFixed(2)}%;background:${s.c}"></b>`; };
  const tf = tickFmt(Math.max(hi, -lo));
  return `<figure class="ch" style="--h:${o.h || 210}px">${series.length > 1 ? legend(series.map(s => [s.c, s.n])) : ''}<div class="ch-b"><div class="ch-y">${ticks.map(([v, p]) => `<span style="top:${p}%">${tf(v)}</span>`).join('')}</div>
    <div class="ch-p">${ticks.map(([v, p]) => `<i class="gl${v === 0 ? ' z' : ''}" style="top:${p}%"></i>`).join('')}<div class="ch-c">${cats.map((c, i) => `<div class="ch-s"${tipAttr([o.tip ? o.tip(i) : c, ...series.map(s => [s.n, fnum(s.v[i])]), ...(o.extra ? o.extra(i) : [])])}>${series.map(s => `<u>${bar(s, s.v[i])}</u>`).join('')}</div>`).join('')}</div></div></div>
    <div class="ch-x">${cats.map((c, i) => `<span><i>${esc(c)}</i><em>${esc(o.short ? o.short[i] : c)}</em></span>`).join('')}</div></figure>`; }
/* one bar per row, growing from a shared zero line. rows: [{l: label html, v, c: colour, tip}] */
function hbars(rows, o) { o = o || {}; const hi = Math.max(0, ...rows.map(r => r.v)), lo = Math.min(0, ...rows.map(r => r.v)), span = (hi - lo) || 1, z = -lo / span * 100;
  return `<div class="hb">${rows.map(r => { const w = Math.abs(r.v) / span * 100, st = r.v < 0 ? z - w : z; return `<div class="hb-r"${tipAttr(r.tip || [plain(r.l), fnum(r.v)])}><div class="hb-l">${r.l}</div><div class="hb-t"><i class="z" style="inset-inline-start:${z}%"></i><b class="${r.v < 0 ? 'dn' : 'up'}" style="inset-inline-start:${st.toFixed(2)}%;width:${w.toFixed(2)}%;background:${r.c}"></b></div><div class="hb-v">${N(r.v)}</div></div>`; }).join('')}</div>`; }
const inkOn = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.26 ? '#17201B' : '#fff'; };
/* one whole split into parts. parts: [{l, v, c}] */
function stackBar(parts, o) { o = o || {}; parts = parts.filter(p => p.v > 0); const tot = parts.reduce((a, p) => a + p.v, 0) || 1, u = o.unit || '';
  if (o.thin) return `<span class="sb thin"${tipAttr(parts.map(p => [p.l, fnum(p.v) + (u ? ' ' + u : '')]))}>${parts.map(p => `<i style="flex:${p.v};background:${p.c}"></i>`).join('')}</span>`;
  return `<div class="sbw"><div class="sb">${parts.map(p => { const sh = p.v / tot * 100; return `<i style="flex:${p.v};background:${p.c}"${tipAttr([[p.l, fnum(p.v) + (u ? ' ' + u : '')], ['النسبة', fnum(sh, 1) + '%']])}>${sh >= 9 ? `<em style="color:${inkOn(p.c)}">${Math.round(sh)}%</em>` : ''}</i>`; }).join('')}</div><div class="lg">${parts.map(p => `<span><i style="background:${p.c}"></i>${esc(p.l)} <b class="n">${fnum(p.v)}</b>${u ? ' ' + esc(u) : ''}</span>`).join('')}</div></div>`; }
/* a line through time. pts: [{d, v}] */
const LINES = {}; let lineN = 0;
function lineChart(pts, o) { o = o || {}; if (pts.length < 2) return empty('لا توجد حركة كافية لرسم الخط.'); const id = 'l' + (++lineN), vs = pts.map(p => p.v), hi = niceMax(Math.max(...vs, 0)), lo = Math.min(...vs) < 0 ? -niceMax(-Math.min(...vs)) : 0, span = hi - lo, W = 1000, H = 100;
  const X = i => W - i / (pts.length - 1) * W, Y = v => (hi - v) / span * H, path = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(2)).join(''), ticks = [0, 1, 2, 3, 4].map(i => hi - span * i / 4);
  LINES[id] = { pts, hi, span, name: o.name || '' }; const marks = o.marks || [];
  const tf = tickFmt(Math.max(hi, -lo));
  return `<figure class="ch ln" style="--h:${o.h || 200}px"><div class="ch-b"><div class="ch-y">${ticks.map((v, i) => `<span style="top:${i * 25}%">${tf(v)}</span>`).join('')}</div><div class="ch-p" data-line="${id}">${ticks.map((v, i) => `<i class="gl${Math.abs(v) < 1e-9 ? ' z' : ''}" style="top:${i * 25}%"></i>`).join('')}
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path class="ar" d="${path}L0 ${Y(Math.max(lo, 0))}L${W} ${Y(Math.max(lo, 0))}Z" fill="${o.c || 'var(--green)'}"/><path class="li" d="${path}" stroke="${o.c || 'var(--green)'}"/></svg><i class="cx" hidden></i><i class="dot" hidden style="background:${o.c || 'var(--green)'}"></i></div></div>
    <div class="ch-x">${marks.map(m => `<span>${esc(m)}</span>`).join('')}</div></figure>`; }

/* ---------- hover readout, toast ---------- */
const Tip = (() => { let el; const box = () => el || (el = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tip', hidden: true })));
  const show = (text, x, y) => { const b = box(); b.textContent = ''; text.split('\n').forEach((ln, i) => { const [a, v] = ln.split('\t'), row = document.createElement('div'); if (v === undefined) { row.className = i ? 'tr' : 'th'; row.textContent = a; } else { row.className = 'tr'; const s = document.createElement('span'), s2 = document.createElement('b'); s.textContent = a; s2.textContent = v; row.append(s, s2); } b.appendChild(row); });
    b.hidden = false; const w = b.offsetWidth, h = b.offsetHeight; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; b.style.top = (y - h - 14 < 8 ? y + 18 : y - h - 14) + 'px'; };
  const hide = () => { if (el) el.hidden = true; };
  document.addEventListener('pointermove', e => { const ln = e.target.closest && e.target.closest('[data-line]');
    if (ln) { const L = LINES[ln.dataset.line]; if (!L) return; const r = ln.getBoundingClientRect(), f = Math.min(1, Math.max(0, (r.right - e.clientX) / r.width)), i = Math.round(f * (L.pts.length - 1)), p = L.pts[i], px = r.right - i / (L.pts.length - 1) * r.width, py = r.top + (L.hi - p.v) / L.span * r.height, cx = $('.cx', ln), dot = $('.dot', ln);
      cx.hidden = dot.hidden = false; cx.style.left = dot.style.left = (px - r.left) + 'px'; dot.style.top = (py - r.top) + 'px'; return show(dL(p.d) + '\n' + (L.name || 'الرصيد') + '\t' + fnum(p.v), px, py); }
    const t = e.target.closest && e.target.closest('[data-tip]'); if (t) show(t.dataset.tip, e.clientX, e.clientY); else hide(); });
  document.addEventListener('pointerleave', hide, true);
  document.addEventListener('pointerout', e => { const ln = e.target.closest && e.target.closest('[data-line]'); if (ln && !ln.contains(e.relatedTarget)) { $('.cx', ln).hidden = $('.dot', ln).hidden = true; hide(); } });
  document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) { const r = t.getBoundingClientRect(); show(t.dataset.tip, r.left + r.width / 2, r.top); } });
  document.addEventListener('focusout', hide); document.addEventListener('scroll', hide, true);
  return { show, hide }; })();
function toast(msg, bad) { let t = $('#toast'); if (!t) t = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' })); t.setAttribute('role', 'status'); t.className = bad ? 'bad' : ''; t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), bad ? 5200 : 2800); }

/* ---------- windows ---------- */
const Dlg = { stack: [],
  open(html, cls) { const ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="dlg ${cls || ''}" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(ov); this.stack.push({ ov, back: document.activeElement }); document.body.classList.add('lock');
    ov.addEventListener('mousedown', e => { if (e.target === ov) ov.dataset.down = '1'; }); ov.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target === ov && ov.dataset.down)) this.close(); delete ov.dataset.down; });
    const f = $('input:not([type=hidden]):not([type=date]),select,textarea,button.pri', ov); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} return ov.firstElementChild; },
  close() { const top = this.stack.pop(); if (!top) return; top.ov.remove(); if (!this.stack.length) document.body.classList.remove('lock'); if (top.back && top.back.focus) try { top.back.focus(); } catch (e) {} },
  closeAll() { while (this.stack.length) this.close(); } };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Dlg.stack.length) { e.preventDefault(); Dlg.close(); } });
function confirmBox(title, text, yes, fn, danger) { const d = Dlg.open(`<header class="dh"><h2>${esc(title)}</h2></header><div class="db"><p>${text}</p></div><footer class="df"><button type="button" class="btn ${danger ? 'danger' : 'pri'}" data-yes>${esc(yes)}</button><button type="button" class="btn" data-close>إلغاء</button></footer>`, 'sm'); $('[data-yes]', d).addEventListener('click', () => { Dlg.close(); fn(); }); }

/* ---------- forms ----------
   def: {title, sec, fields: v => [field…], check: v => message}. A field: {k, l, type, req, def, show: v => bool, opts, suf, min, int, full, hint}
   types: text (default), num, date, sel, seg, note, lines, calc. opts: [[value, label]…] or [{g: group, o: [[value, label]…]}…], or a function of v. */
const optList = (f, v) => (typeof f.opts === 'function' ? f.opts(v) : f.opts) || [];
const optHtml = (list, val, ph) => (ph === false ? '' : `<option value="">${esc(ph || 'اختر…')}</option>`) + list.map(o => { const one = ([k, l]) => `<option value="${esc(k)}"${String(k) === String(val == null ? '' : val) ? ' selected' : ''}>${esc(l)}</option>`; return o.g !== undefined ? (o.o.length ? `<optgroup label="${esc(o.g)}">${o.o.map(one).join('')}</optgroup>` : '') : one(o); }).join('');
const flat = list => list.flatMap(o => o.g !== undefined ? o.o : [o]);
const Form = {
  open(def, init, onSave) { const v = JSON.parse(JSON.stringify(init || {})), fs = def.fields(v).filter(Boolean);
    fs.forEach(f => { if (f.k && (v[f.k] === undefined || v[f.k] === null) && f.def !== undefined) v[f.k] = typeof f.def === 'function' ? f.def(v) : f.def; if (f.type === 'lines' && !(Array.isArray(v[f.k]) && v[f.k].length)) v[f.k] = [{}]; });
    const inp = (f, i) => { const val = v[f.k], id = 'ff' + i, lab = f.l ? `<span class="fl">${esc(f.l)}${f.req ? '<i class="rq" title="مطلوب">*</i>' : ''}</span>` : '';
      if (f.type === 'calc') return `<div class="f full calc" data-f="${i}"></div>`;
      if (f.type === 'lines') return `<div class="f full" data-f="${i}">${lab}<div class="lines" data-lines="${i}"></div></div>`;
      if (f.type === 'seg') return `<div class="f${f.full ? ' full' : ''}" data-f="${i}">${lab}<div class="seg in" role="radiogroup">${optList(f, v).map(([k, l]) => `<label><input type="radio" name="${id}" value="${esc(k)}" data-k="${f.k}"${String(val) === String(k) ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`;
      let c; if (f.type === 'sel') c = `<select id="${id}" data-k="${f.k}">${optHtml(optList(f, v), val, f.ph)}</select>`;
      else if (f.type === 'note') c = `<textarea id="${id}" data-k="${f.k}" rows="2">${esc(val || '')}</textarea>`;
      else if (f.type === 'date') c = `<input id="${id}" type="date" data-k="${f.k}" value="${esc(val || '')}" max="2099-12-31">`;
      else if (f.type === 'num') c = `<span class="ni"><input id="${id}" type="text" inputmode="decimal" autocomplete="off" data-k="${f.k}" data-num value="${val || val === 0 ? esc(val) : ''}">${f.suf ? `<em>${esc(f.suf)}</em>` : ''}</span>`;
      else c = `<input id="${id}" type="text" autocomplete="off" data-k="${f.k}" value="${esc(val || '')}"${f.list ? ` list="${id}l"` : ''}>${f.list ? `<datalist id="${id}l">${f.list.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`;
      return `<div class="f${f.full || f.type === 'note' ? ' full' : ''}" data-f="${i}"><label for="${id}">${lab}</label>${c}${f.type === 'date' ? '<small class="hj"></small>' : f.hint ? `<small>${esc(f.hint)}</small>` : ''}</div>`; };
    const d = Dlg.open(`<form class="form" novalidate><header class="dh">${def.sec ? stag(def.sec) : ''}<h2>${esc(def.title)}</h2><button type="button" class="xb" data-close aria-label="إغلاق">${ic('x')}</button></header><div class="db"><div class="ferr" role="alert" hidden></div><div class="fg">${fs.map(inp).join('')}</div></div><footer class="df"><button type="submit" class="btn pri">${ic('check')}<span>${esc(def.saveLabel || 'حفظ')}</span></button><button type="button" class="btn" data-close>إلغاء</button>${def.del ? `<button type="button" class="btn danger end" data-fdel>${ic('trash')}<span>حذف</span></button>` : ''}</footer></form>`, def.wide ? 'wide' : '');
    if (def.del) $('[data-fdel]', d).addEventListener('click', def.del);
    const form = $('form', d), errBox = $('.ferr', d), wrap = i => $(`[data-f="${i}"]`, d);
    const drawLines = (f, i) => { const rows = v[f.k], box = $(`[data-lines="${i}"]`, d);
      box.innerHTML = `<table class="lt"><thead><tr>${f.cols.map(c => `<th${c.w ? ` style="width:${c.w}"` : ''}>${esc(c.l)}</th>`).join('')}${f.tot ? `<th class="n">${esc(f.totLabel || 'الإجمالي')}</th>` : ''}<th></th></tr></thead><tbody>${rows.map((r, ri) => `<tr>${f.cols.map(c => `<td>${c.type === 'sel' ? `<select data-l="${i}" data-r="${ri}" data-c="${c.k}" aria-label="${esc(c.l)}">${optHtml(optList(c, v), r[c.k])}</select>` : `<input type="text" inputmode="decimal" autocomplete="off" data-l="${i}" data-r="${ri}" data-c="${c.k}" data-num aria-label="${esc(c.l)}" value="${r[c.k] || r[c.k] === 0 ? esc(r[c.k]) : ''}">`}</td>`).join('')}${f.tot ? `<td class="n" data-lt="${ri}"></td>` : ''}<td>${rows.length > 1 ? `<button type="button" class="xb" data-del="${ri}" data-l="${i}" aria-label="حذف السطر">${ic('x')}</button>` : ''}</td></tr>`).join('')}</tbody></table><button type="button" class="lnk" data-add="${i}">${ic('plus')}سطر آخر</button>`; };
    const sync = () => { fs.forEach((f, i) => { const w = wrap(i); if (!w) return; const vis = !f.show || f.show(v); w.hidden = !vis;
        if (f.type === 'sel' && typeof f.opts === 'function') { const s = $('select', w), list = f.opts(v), sig = JSON.stringify(list); if (s.dataset.sig !== sig) { s.dataset.sig = sig; if (!flat(list).some(o => String(o[0]) === String(v[f.k]))) v[f.k] = ''; s.innerHTML = optHtml(list, v[f.k], f.ph); } }
        if (f.type === 'calc') { const h = vis ? f.f(v) : ''; w.innerHTML = h || ''; w.hidden = !h; }
        if (f.type === 'date') { const h = $('.hj', w); if (h) h.textContent = v[f.k] ? 'الموافق ' + dH(v[f.k]) : ''; }
        if (f.type === 'lines' && f.tot) { let t = 0; v[f.k].forEach((r, ri) => { const x = f.tot(r, v) || 0; t += x; const c = $(`[data-lt="${ri}"]`, w); if (c) c.innerHTML = x ? N(x, 2) : ''; }); } }); };
    fs.forEach((f, i) => { if (f.type === 'lines') drawLines(f, i); if (f.type === 'sel' && typeof f.opts === 'function') $('select', wrap(i)).dataset.sig = JSON.stringify(f.opts(v)); });
    const read = e => { const t = e.target; if (t.dataset.l !== undefined && t.dataset.c) { const f = fs[+t.dataset.l], row = v[f.k][+t.dataset.r], c = f.cols.find(x => x.k === t.dataset.c); row[c.k] = t.hasAttribute('data-num') ? (t.value === '' ? '' : num(t.value)) : t.value;
          if (c.pick && e.type === 'change') { c.pick(row, v); drawLines(f, +t.dataset.l); const n = $(`[data-l="${t.dataset.l}"][data-r="${t.dataset.r}"][data-num]`, d); if (n) n.focus(); } }
        else if (t.dataset.k) { if (t.type === 'radio') { if (t.checked) v[t.dataset.k] = t.value; } else v[t.dataset.k] = t.hasAttribute('data-num') ? (t.value === '' ? '' : num(t.value)) : t.value; const f = fs.find(x => x.k === t.dataset.k); if (f && f.pick && e.type === 'change') { f.pick(v); fs.forEach((g, gi) => { if (g.k && g !== f && g.type !== 'lines' && g.type !== 'seg') { const el = $(`[data-k="${g.k}"]`, wrap(gi)); if (el && document.activeElement !== el && String(el.value) !== String(v[g.k] == null ? '' : v[g.k])) el.value = v[g.k] == null ? '' : v[g.k]; } }); } }
        errBox.hidden = true; sync(); };
    form.addEventListener('input', read); form.addEventListener('change', read);
    form.addEventListener('click', e => { const a = e.target.closest('[data-add]'), x = e.target.closest('[data-del]'); if (a) { const f = fs[+a.dataset.add]; v[f.k].push({}); drawLines(f, +a.dataset.add); sync(); const sel = $$(`[data-lines="${a.dataset.add}"] tbody tr:last-child select, [data-lines="${a.dataset.add}"] tbody tr:last-child input`, d)[0]; if (sel) sel.focus(); } if (x) { const f = fs[+x.dataset.l]; v[f.k].splice(+x.dataset.del, 1); drawLines(f, +x.dataset.l); sync(); } });
    const fail = (msg, i) => { errBox.textContent = msg; errBox.hidden = false; errBox.scrollIntoView({ block: 'nearest' }); if (i != null) { const el = $('input,select,textarea', wrap(i)); if (el) el.focus(); } return false; };
    form.addEventListener('submit', e => { e.preventDefault();
      for (let i = 0; i < fs.length; i++) { const f = fs[i]; if (!f.k || (f.show && !f.show(v))) continue; const val = v[f.k];
        if (f.type === 'lines') { const rows = val.filter(r => f.cols.some(c => r[c.k] !== undefined && r[c.k] !== '')); if (!rows.length) { if (f.opt) continue; return fail('أضف سطراً واحداً على الأقل.', i); }
          for (const r of rows) for (const c of f.cols) { if (c.req !== false && (r[c.k] === undefined || r[c.k] === '' || (c.type !== 'sel' && !(r[c.k] > 0)))) return fail(`أكمل خانة «${c.l}» في كل سطر، أو احذف السطر الفارغ.`, i); if (c.int && r[c.k] % 1) return fail(`«${c.l}» يجب أن يكون عدداً صحيحاً.`, i); } continue; }
        if (f.type === 'num') { if (f.req && !(val > 0)) return fail(`أدخل «${f.l}».`, i); if (val !== '' && val != null && val < (f.min || 0)) return fail(`«${f.l}» لا يصح أن يكون أقل من ${f.min || 0}.`, i); if (f.int && val && val % 1) return fail(`«${f.l}» يجب أن يكون عدداً صحيحاً.`, i); }
        else if (f.req && (val === undefined || val === null || String(val).trim() === '')) return fail(`${f.type === 'sel' ? 'اختر' : 'أدخل'} «${f.l}».`, i); }
      const out = {}; fs.forEach(f => { if (!f.k) return; const on = !f.show || f.show(v); let val = v[f.k]; if (!on) return; if (f.type === 'lines') val = val.filter(r => f.cols.some(c => r[c.k] !== undefined && r[c.k] !== '')).map(r => { const o = {}; f.cols.forEach(c => o[c.k] = c.type === 'sel' ? r[c.k] : +r[c.k] || 0); return o; }); else if (f.type === 'num') val = +val || 0; else if (typeof val === 'string') val = val.trim(); if (val !== '' && val !== undefined && val !== null) out[f.k] = val; });
      const m = def.check && def.check(out); if (m) return fail(m); const r = onSave(out); if (r) return fail(r); });
    sync(); return d; } };
