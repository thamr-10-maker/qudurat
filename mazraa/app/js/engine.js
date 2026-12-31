'use strict';
/* نظام المزرعة المحاسبي · المحرك
   Documents go in, the books come out. Every screen reads what build() returns, and nothing in this file touches the page.
   The documents are the only thing that is saved. The journal, stock, cost per head and every report are worked out
   again from them each time, in date order, so correcting or deleting an old document always leaves the books right. */
const Engine = (() => {
  const r2 = x => Math.round((x + 1e-9) * 100) / 100;
  const SECT = {
    r: { n: 'التربية', c: '#B7791F' }, s: { n: 'البيع', c: '#1D6FA5' }, h: { n: 'القطيع والإنتاج', c: '#8E3B63' },
    f: { n: 'مزرعة البونيكام', c: '#2E8B57' }, g: { n: 'الإدارة والمشترك', c: '#66706A' },
  };
  /* code, name, type (A asset, L liability, E equity, R revenue, X expense), kind */
  const ACC0 = [
    ['1101', 'الصندوق', 'A', 'cash'], ['1102', 'البنك', 'A', 'cash'], ['1110', 'العملاء', 'A', 'cur'],
    ['1120', 'مخزون الأعلاف', 'A', 'cur'], ['1121', 'مخزون الأدوية واللقاحات', 'A', 'cur'], ['1122', 'مخزون المستلزمات الزراعية', 'A', 'cur'],
    ['1130', 'مواشي التربية', 'A', 'cur'], ['1131', 'مواشي جاهزة للبيع', 'A', 'cur'], ['1140', 'محصول تحت الإنتاج', 'A', 'cur'],
    ['1210', 'قطيع الأمهات والفحول', 'A', 'fix'], ['1220', 'الآليات والمعدات', 'A', 'fix'], ['1230', 'المباني والحظائر', 'A', 'fix'],
    ['1240', 'تأسيس الحقول وشبكات الري', 'A', 'fix'], ['1290', 'مجمع الإهلاك', 'A', 'fix'],
    ['2101', 'الموردون', 'L', 'cur'], ['2201', 'القروض والتمويل', 'L', 'long'],
    ['3101', 'رأس المال', 'E'], ['3102', 'جاري المالك (مسحوبات)', 'E'],
    ['4101', 'مبيعات المواشي', 'R'], ['4102', 'مبيعات الأعلاف', 'R'], ['4103', 'مبيعات منتجات القطيع', 'R'],
    ['4104', 'قيمة مواليد القطيع المحوّلة', 'R'], ['4109', 'إيرادات أخرى', 'R'],
    ['5101', 'تكلفة المواشي المباعة', 'X', 'cogs'], ['5102', 'تكلفة الأعلاف المباعة', 'X', 'cogs'],
    ['5201', 'أعلاف', 'X'], ['5202', 'أدوية وعلاج بيطري', 'X'], ['5203', 'رواتب وأجور', 'X'], ['5204', 'وقود وكهرباء', 'X'],
    ['5205', 'صيانة وقطع غيار', 'X'], ['5206', 'نقل وتحميل', 'X'], ['5207', 'عمولات ودلالة', 'X'], ['5208', 'إيجارات', 'X'],
    ['5209', 'خسائر النفوق', 'X'], ['5210', 'الإهلاك', 'X'], ['5211', 'أسمدة وبذور ومبيدات', 'X'],
    ['5290', 'مصروفات إدارية ومتنوعة', 'X'], ['5299', 'تالف وفروقات مخزون', 'X'],
  ].map(([c, n, t, k]) => ({ c, n, t, k: k || '' }));
  const INV = { feed: '1120', med: '1121', agri: '1122' }, PAY = { cash: '1101', bank: '1102' };
  const iso = d => d.toISOString().slice(0, 10);
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const days = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  const monthEnd = ym => { const [y, m] = ym.split('-').map(Number); return iso(new Date(Date.UTC(y, m, 0, 12))); };
  const nextYm = ym => { const [y, m] = ym.split('-').map(Number); return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'); };
  const byId = a => Object.fromEntries(a.map(x => [x.id, x]));
  const order = (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.seq - b.seq;

  const fresh = () => ({
    v: 1, seq: 0, nos: {},
    set: { farm: 'مزرعة الخير', balePrice: 16, cutDays: 35, fatDays: 90, gest: 150, tmode: 'market' },
    accounts: ACC0.map(a => Object.assign({}, a)), parties: [], items: [], fields: [], herds: [], docs: [],
  });

  function build(DB, today) {
    const IT = byId(DB.items), HD = byId(DB.herds), AC = {}; DB.accounts.forEach(a => AC[a.c] = a);
    const L = { today, acc: AC, entries: [], err: [], costs: [], adj: [], own: [], cash: [], ev: [], stock: {}, batches: {}, lots: {}, herds: {}, fields: {}, assets: {}, party: {}, ref: {} };
    DB.items.forEach(i => L.stock[i.id] = { q: 0, v: 0, avg: 0, moves: [] });
    DB.herds.forEach(h => L.herds[h.id] = { id: h.id, ewe: { n: 0, v: 0 }, ram: { n: 0, v: 0 }, lamb: 0 });
    DB.fields.forEach(f => L.fields[f.id] = { id: f.id, ha: f.ha, wip: 0, cuts: [], last: f.last0 || f.planted || null });
    const err = (x, msg) => L.err.push({ doc: x.id, msg });
    const AN = c => (AC[c] || {}).n || c;
    const cost = (d, s, nat, amt, int) => { if (Math.abs(amt) > 0.004) L.costs.push({ d, s, nat, amt: r2(amt), int: !!int }); };
    const ev = o => L.ev.push(o);
    const act = () => Object.values(L.batches).filter(b => b.n > 0);
    const split = (amt, list, w) => { const tot = list.reduce((a, x) => a + w(x), 0) || 1; let left = amt; return list.map((x, i) => { const a = i === list.length - 1 ? r2(left) : r2(amt * w(x) / tot); left -= a; return [x, a]; }); };
    const P = id => L.party[id] || (L.party[id] = { bal: 0, sec: 'g' });
    const gest = sp => sp === 'cattle' ? 283 : sp === 'camel' ? 390 : (DB.set.gest || 150);

    /* one journal entry. A line is [account, debit, credit, sector, party]. */
    function E(x, desc, lines, meta) {
      meta = meta || {}; let dr = 0, cr = 0; const out = [];
      for (const [a, d, c, s, p] of lines) { const D = r2(d || 0), C = r2(c || 0); if (!D && !C) continue; if (!AC[a]) err(x, 'حساب غير معروف: ' + a); dr += D; cr += C; out.push({ a, d: D, c: C, s: s || 'g', p: p || undefined }); }
      if (!out.length) return;
      const diff = r2(dr - cr);
      if (diff) { if (Math.abs(diff) > 0.5) err(x, 'قيد غير متوازن'); const big = out.reduce((m, l) => Math.max(l.d, l.c) > Math.max(m.d, m.c) ? l : m, out[0]); if (big.d) big.d = r2(big.d - diff); else big.c = r2(big.c + diff); }
      L.entries.push({ id: x.id, t: x.t, k: x.kind, no: x.no, d: x.d, desc, note: x.note, lines: out });
      let net = 0; for (const l of out) { if (l.a === '1101' || l.a === '1102') net += l.d - l.c; if (l.p) { const pp = P(l.p); pp.bal = r2(pp.bal + l.d - l.c); } }
      if (r2(net)) L.cash.push({ d: x.d, amt: r2(net), cat: meta.cat || 'op', s: meta.s || 'g', doc: x.id, t: x.t, k: x.kind });
    }
    const stIn = (x, id, q, v) => { const st = L.stock[id]; st.q += q; st.v += v; if (st.q > 0) st.avg = st.v / st.q; st.moves.push({ d: x.d, doc: x.id, t: x.t, q, v: r2(v), bal: st.q }); };
    const stOut = (x, id, q, to) => { const st = L.stock[id];
      if (q > st.q + 1e-6) { err(x, `الكمية المطلوبة من «${IT[id].n}» أكبر من الموجود في المخزن (${Math.round(st.q * 100) / 100} ${IT[id].u})`); q = Math.max(st.q, 0); }
      const v = st.q > 0 ? (q >= st.q - 1e-6 ? st.v : q * st.v / st.q) : 0; st.q -= q; st.v -= v; if (st.q < 1e-6) { st.q = 0; st.v = 0; }
      st.moves.push({ d: x.d, doc: x.id, t: x.t, q: -q, v: -r2(v), bal: st.q, to }); return v; };
    /* who paid for a purchase, and who paid us for a sale */
    const credit = (x, tot, lines, sec) => {
      if (x.m === 'open') lines.push(['3101', 0, tot]);
      else if (x.m === 'credit') { if (!x.party) err(x, 'اختر المورد عند الشراء بالآجل'); P(x.party).sec = sec; lines.push(['2101', 0, tot, 0, x.party]); const p = Math.min(x.paid || 0, tot); if (p > 0) lines.push(['2101', p, 0, 0, x.party], [PAY[x.pm] || '1101', 0, p]); }
      else lines.push([PAY[x.m] || '1101', 0, tot]);
    };
    const debit = (x, tot, lines, sec) => {
      if (x.m === 'credit') { if (!x.party) err(x, 'اختر العميل عند البيع بالآجل'); P(x.party).sec = sec; lines.push(['1110', tot, 0, 0, x.party]); const p = Math.min(x.paid || 0, tot); if (p > 0) lines.push([PAY[x.pm] || '1101', p, 0], ['1110', 0, p, 0, x.party]); }
      else lines.push([PAY[x.m] || '1101', tot, 0]);
    };
    const newBatch = (id, x, n, v, src) => ({ id, name: x.name || 'دفعة', sp: x.sp || 'sheep', breed: x.breed || '', pen: x.pen || '', d0: x.d, n0: n, n, cost: v, parts: { buy: v, feed: 0, med: 0, oth: 0 }, mk: 0, dead: 0, moved: 0, sold: 0, rev: 0, cogs: 0, w0: x.w || 0, w: x.w || 0, wd: x.d, kg: 0, src, end: null, log: [{ d: x.d, t: 'in', txt: src === 'herd' ? 'استلام مواليد من القطيع' : 'شراء الدفعة', n, amt: v, doc: x.id }] });
    const newLot = (x, src, name, o, n, val, mkph) => { L.lots[x.id] = Object.assign({ id: x.id, src, name, d: x.d, n0: n, n, val, cph: val / n, mkph: mkph || 0, tp: x.tp > 0 ? x.tp : null, sold: 0, rev: 0 }, o); };

    const H = {
      jv(x) { E(x, x.desc || 'قيد يدوي', (x.lines || []).map(l => [l.a, l.dr, l.cr, l.s, l.p]), { cat: x.cat, s: x.s }); },
      rcpt(x) { const a = x.acc || '1101';
        if (x.kind === 'cust') E(x, 'قبض من عميل', [[a, x.amt, 0], ['1110', 0, x.amt, 0, x.party]], { s: P(x.party).sec === 'f' ? 'f' : P(x.party).sec === 'h' ? 'h' : 's' });
        else if (x.kind === 'cap') E(x, 'زيادة رأس المال', [[a, x.amt, 0], ['3101', 0, x.amt]], { cat: 'fin' });
        else if (x.kind === 'loan') E(x, 'استلام تمويل', [[a, x.amt, 0], ['2201', 0, x.amt]], { cat: 'fin' });
        else E(x, x.desc || AN(x.inc || '4109'), [[a, x.amt, 0], [x.inc || '4109', 0, x.amt, x.s]], { s: x.s }); },
      pay(x) { const cr = x.acc === 'credit' ? ['2101', 0, x.amt, 0, x.party] : [x.acc || '1101', 0, x.amt];
        if (x.acc === 'credit') { if (!x.party) err(x, 'اختر المورد'); else P(x.party).sec = x.s || 'g'; }
        if (x.kind === 'supp') return E(x, 'سداد لمورد', [['2101', x.amt, 0, 0, x.party], cr], { s: P(x.party).sec });
        if (x.kind === 'draw') return E(x, 'مسحوبات المالك', [['3102', x.amt, 0], cr], { cat: 'fin' });
        if (x.kind === 'loan') return E(x, 'سداد قسط تمويل', [['2201', x.amt, 0], cr], { cat: 'fin' });
        const s = x.s || 'g', nat = AN(x.exp || '5290'), desc = x.desc || nat; cost(x.d, s, nat, x.amt);
        if (s === 'r') { const tg = x.batch ? [L.batches[x.batch]].filter(b => b && b.n > 0) : act();
          if (tg.length) { split(x.amt, tg, b => b.n).forEach(([b, a]) => { b.cost += a; b.parts.oth += a; b.log.push({ d: x.d, t: 'exp', txt: desc, amt: a, doc: x.id }); }); return E(x, desc, [['1130', x.amt, 0, 'r'], cr], { s }); } }
        if (s === 'f') { const tg = x.field ? [L.fields[x.field]].filter(Boolean) : Object.values(L.fields);
          if (tg.length) { split(x.amt, tg, f => f.ha).forEach(([f, a]) => f.wip += a); return E(x, desc, [['1140', x.amt, 0, 'f'], cr], { s }); } }
        E(x, desc, [[x.exp || '5290', x.amt, 0, s], cr], { s }); },
      xfer(x) { E(x, 'تحويل بين الصندوق والبنك', [[x.to, x.amt, 0], [x.from, 0, x.amt]]); },
      buy(x) { const by = {}; let tot = 0;
        for (const l of x.lines || []) { const it = IT[l.it]; if (!it) { err(x, 'صنف غير معروف'); continue; } const v = r2(l.q * l.p); stIn(x, l.it, l.q, v); by[INV[it.cat]] = (by[INV[it.cat]] || 0) + v; tot += v; }
        const lines = Object.entries(by).map(([a, v]) => [a, v, 0]); credit(x, r2(tot), lines, 'g'); E(x, 'شراء مخزون', lines); },
      adj(x) { const it = IT[x.it]; if (!it) return err(x, 'صنف غير معروف');
        if (x.q > 0) { const v = r2(x.q * (L.stock[x.it].avg || 0)); stIn(x, x.it, x.q, v); E(x, 'تسوية جرد بالزيادة', [[INV[it.cat], v, 0], ['5299', 0, v]]); }
        else { const v = stOut(x, x.it, -x.q, 'w'); cost(x.d, it.own ? 'f' : 'g', 'تالف وفروقات مخزون', v); E(x, x.why || 'تالف أو عجز في المخزون', [['5299', v, 0, it.own ? 'f' : 'g'], [INV[it.cat], 0, v]]); } },
      asset(x) { L.assets[x.id] = { id: x.id, n: x.n, cost: x.cost, life: x.life || 10, s: x.s || 'g', acc: x.acc || '1220', d: x.d, dep: 0 }; const lines = [[x.acc || '1220', x.cost, 0, x.s]]; credit(x, x.cost, lines, x.s || 'g'); E(x, 'أصل ثابت: ' + x.n, lines, { cat: 'inv', s: x.s }); },
      dep(x) { const bySec = {}; let tot = 0;
        for (const a of Object.values(L.assets)) { if (a.d > x.d) continue; const m = Math.min(r2(a.cost / (a.life * 12)), r2(a.cost - a.dep)); if (m <= 0) continue; a.dep = r2(a.dep + m); tot += m; bySec[a.s] = (bySec[a.s] || 0) + m; }
        const lines = [];
        for (const [s, v] of Object.entries(bySec)) { cost(x.d, s, 'الإهلاك', v); lines.push(['1290', 0, v, s]);
          if (s === 'r' && act().length) { split(v, act(), b => b.n).forEach(([b, a]) => { b.cost += a; b.parts.oth += a; b.log.push({ d: x.d, t: 'exp', txt: 'نصيب الدفعة من إهلاك الحظائر والمعدات', amt: a, doc: x.id }); }); lines.push(['1130', v, 0, 'r']); }
          else if (s === 'f' && Object.keys(L.fields).length) { split(v, Object.values(L.fields), f => f.ha).forEach(([f, a]) => f.wip += a); lines.push(['1140', v, 0, 'f']); }
          else lines.push(['5210', v, 0, s]); }
        E(x, 'إهلاك الأصول عن شهر ' + x.no, lines); },

      /* ---- التربية ---- */
      batch(x) { const tot = r2(x.n * x.price + (x.other || 0)); L.batches[x.id] = newBatch(x.id, x, x.n, tot, 'buy'); const lines = [['1130', tot, 0, 'r']]; credit(x, tot, lines, 'r');
        E(x, `شراء دفعة «${x.name}»: ${x.n} رأس`, lines, { s: 'r' }); cost(x.d, 'r', 'شراء مواشي', tot); ev({ d: x.d, t: 'in', b: x.id, n: x.n, v: tot, doc: x.id }); },
      use(x) { const k = x.tgt.k, s = { batch: 'r', herd: 'h', field: 'f', yard: 's' }[k], T = k === 'batch' ? L.batches[x.tgt.id] : k === 'herd' ? L.herds[x.tgt.id] : k === 'field' ? L.fields[x.tgt.id] : {};
        if (!T) return err(x, 'الجهة المصروف لها غير موجودة');
        let tot = 0, mk = 0, kg = 0, own = 0; const by = {};
        for (const l of x.lines || []) { const it = IT[l.it]; if (!it) { err(x, 'صنف غير معروف'); continue; } const ref = L.ref[l.it] || it.price || 0, v = stOut(x, l.it, l.q, s); tot += v; by[INV[it.cat]] = (by[INV[it.cat]] || 0) + v; if (it.own) { mk += l.q * ref - v; own += v; L.own.push({ d: x.d, s, q: l.q, cost: v, mkt: l.q * ref }); } if (it.cat === 'feed') kg += l.q * (it.kg || 1); }
        const svc = x.svc || 0, all = r2(tot + svc), nat = x.kind === 'feed' ? 'أعلاف مشتراة' : x.kind === 'med' ? 'أدوية وعلاج بيطري' : 'أسمدة وبذور ومبيدات';
        cost(x.d, s, 'علف من المزرعة', own, true); cost(x.d, s, nat, all - own);
        const desc = (x.what || (x.kind === 'feed' ? 'تغذية' : x.kind === 'med' ? 'علاج وتحصين' : 'مستلزمات زراعية')) + (T.name ? '، ' + T.name : ''); let dr;
        if (k === 'batch') { if (T.n <= 0) err(x, `الدفعة «${T.name}» منتهية ولا يوجد بها رؤوس`); T.cost += all; T.parts[x.kind === 'feed' ? 'feed' : 'med'] += all; T.mk += mk; T.kg += kg; dr = '1130'; T.log.push({ d: x.d, t: x.kind, txt: x.what || (x.kind === 'feed' ? 'تغذية' : 'علاج وتحصين'), amt: all, doc: x.id }); }
        else if (k === 'field') { T.wip += all; dr = '1140'; }
        else { dr = x.kind === 'feed' ? '5201' : '5202'; if (Math.abs(mk) > 0.004) L.adj.push({ d: x.d, f: mk, [s]: -mk }); }
        const lines = [[dr, all, 0, s]]; Object.entries(by).forEach(([a, v]) => lines.push([a, 0, v])); if (svc) lines.push([x.acc || '1101', 0, svc]);
        E(x, desc, lines, { s }); ev({ d: x.d, t: x.kind, k, id: x.tgt.id, amt: all, kg, heads: x.heads, next: x.next, what: x.what, doc: x.id }); },
      weigh(x) { const b = L.batches[x.batch]; if (!b) return err(x, 'الدفعة غير موجودة'); b.w = x.w; b.wd = x.d; b.log.push({ d: x.d, t: 'w', txt: 'وزن', w: x.w, doc: x.id }); },
      death(x) { const k = x.tgt.k, n = x.n;
        if (k === 'batch') { const b = L.batches[x.tgt.id]; if (!b) return err(x, 'الدفعة غير موجودة'); if (n > b.n) { err(x, `عدد النافق (${n}) أكبر من رؤوس الدفعة (${b.n})`); return; }
          const v = r2(n * b.cost / b.n); b.n -= n; b.dead += n; b.log.push({ d: x.d, t: 'death', txt: 'نفوق' + (x.why ? ': ' + x.why : ''), n: -n, doc: x.id }); ev({ d: x.d, t: 'death', k, id: b.id, n, v, why: x.why, doc: x.id });
          if (b.n === 0) { E(x, `نفوق آخر رؤوس الدفعة «${b.name}»`, [['5209', b.cost, 0, 'r'], ['1130', 0, b.cost, 'r']], { s: 'r' }); b.cost = 0; b.end = x.d; } }
        else if (k === 'herd') { const h = L.herds[x.tgt.id]; if (!h) return err(x, 'القطيع غير موجود');
          if (x.cls === 'lamb') { if (n > h.lamb) return err(x, `عدد النافق (${n}) أكبر من المواليد الموجودة (${h.lamb})`); h.lamb -= n; ev({ d: x.d, t: 'death', k, id: h.id, cls: 'lamb', n, v: 0, why: x.why, doc: x.id }); }
          else { const c = h[x.cls] || h.ewe; if (n > c.n) return err(x, `عدد النافق (${n}) أكبر من الموجود في القطيع (${c.n})`); const v = r2(n * c.v / c.n); c.n -= n; c.v -= v; E(x, 'نفوق من القطيع', [['5209', v, 0, 'h'], ['1210', 0, v, 'h']], { s: 'h' }); cost(x.d, 'h', 'خسائر النفوق', v); ev({ d: x.d, t: 'death', k, id: h.id, cls: x.cls, n, v, why: x.why, doc: x.id }); } }
        else { const lot = L.lots[x.tgt.id]; if (!lot) return err(x, 'المصدر غير موجود'); if (n > lot.n) return err(x, `عدد النافق (${n}) أكبر من الجاهز للبيع (${lot.n})`);
          const v = n >= lot.n ? lot.val : r2(n * lot.cph); lot.n -= n; lot.val = r2(lot.val - v); E(x, 'نفوق في حوش البيع', [['5209', v, 0, 's'], ['1131', 0, v, 's']], { s: 's' }); cost(x.d, 's', 'خسائر النفوق', v); ev({ d: x.d, t: 'death', k, id: lot.id, n, v, why: x.why, doc: x.id }); } },
      move(x) { const b = L.batches[x.batch]; if (!b) return err(x, 'الدفعة غير موجودة'); const n = x.n; if (n > b.n) return err(x, `عدد المسلَّم (${n}) أكبر من رؤوس الدفعة «${b.name}» (${b.n})`);
        const last = n === b.n, f = n / b.n, val = last ? r2(b.cost) : r2(b.cost * f), mkph = b.mk / b.n;
        for (const k in b.parts) b.parts[k] = last ? 0 : b.parts[k] * (1 - f);
        b.cost = last ? 0 : b.cost - val; b.mk -= mkph * n; b.n -= n; b.moved += n; if (last) b.end = x.d;
        b.log.push({ d: x.d, t: 'move', txt: 'تسليم للبيع', n: -n, amt: -val, doc: x.id });
        newLot(x, 'r', b.name, { batch: b.id, breed: b.breed, sp: b.sp }, n, val, mkph);
        E(x, `تسليم ${n} رأس من «${b.name}» إلى البيع`, [['1131', val, 0, 's'], ['1130', 0, val, 'r']], { s: 'r' }); ev({ d: x.d, t: 'move', b: b.id, n, v: val, tp: x.tp, doc: x.id }); },

      /* ---- البيع ---- */
      sale(x) { let rev = 0, cg = 0, n = 0;
        for (const l of x.lines || []) { const lot = L.lots[l.lot]; if (!lot) { err(x, 'المصدر غير موجود في الجاهز للبيع'); continue; }
          let q = l.n; if (q > lot.n) { err(x, `العدد المطلوب (${q}) أكبر من الجاهز للبيع من «${lot.name}» (${lot.n})`); q = lot.n; }
          const c = q >= lot.n ? lot.val : r2(q * lot.cph); lot.n -= q; lot.val = r2(lot.val - c); lot.sold += q; lot.rev += q * l.p; rev += q * l.p; cg += c; n += q;
          const tp = lot.tp != null ? lot.tp : lot.cph + lot.mkph, a = { d: x.d, s: -(tp - lot.cph) * q, f: lot.mkph * q }; a[lot.src] = (a[lot.src] || 0) + (tp - lot.cph - lot.mkph) * q; L.adj.push(a);
          const b = L.batches[lot.batch]; if (b) { b.sold += q; b.rev += q * l.p; b.cogs += c; } }
        rev = r2(rev); cg = r2(cg); const lines = []; debit(x, rev, lines, 's'); lines.push(['4101', 0, rev, 's'], ['5101', cg, 0, 's'], ['1131', 0, cg, 's']);
        if (x.exp > 0) { lines.push([x.expAcc || '5206', x.exp, 0, 's'], [PAY[x.expM] || '1101', 0, x.exp]); cost(x.d, 's', AN(x.expAcc || '5206'), x.exp); }
        E(x, `بيع ${n} رأس`, lines, { s: 's' }); ev({ d: x.d, t: 'sale', n, rev, cogs: cg, party: x.party, m: x.m, exp: x.exp || 0, doc: x.id }); },

      /* ---- القطيع والإنتاج ---- */
      hbuy(x) { const h = L.herds[x.herd]; if (!h) return err(x, 'القطيع غير موجود'); const c = h[x.cls] || h.ewe, v = r2(x.n * x.price); c.n += x.n; c.v += v; const lines = [['1210', v, 0, 'h']]; credit(x, v, lines, 'h');
        E(x, `إضافة ${x.n} ${x.cls === 'ram' ? 'فحل' : 'أم'} إلى «${HD[x.herd].n}»`, lines, { cat: 'inv', s: 'h' }); ev({ d: x.d, t: 'hbuy', h: x.herd, cls: x.cls, n: x.n, v, doc: x.id }); },
      mate(x) { const h = L.herds[x.herd]; if (!h) return err(x, 'القطيع غير موجود'); if (x.n > h.ewe.n) err(x, `عدد الأمهات المعرّضة (${x.n}) أكبر من أمهات القطيع (${h.ewe.n})`); ev({ d: x.d, t: 'mate', h: x.herd, n: x.n, due: addDays(x.d, gest(HD[x.herd].sp)), doc: x.id }); },
      birth(x) { const h = L.herds[x.herd]; if (!h) return err(x, 'القطيع غير موجود'); h.lamb += (x.m || 0) + (x.f || 0); ev({ d: x.d, t: 'birth', h: x.herd, ewes: x.ewes || 0, m: x.m || 0, f: x.f || 0, dead: x.dead || 0, doc: x.id }); },
      wean(x) { const h = L.herds[x.herd]; if (!h) return err(x, 'القطيع غير موجود'); const n = x.n || 0, keep = x.keep || 0;
        if (n + keep > h.lamb) return err(x, `عدد المفطومين (${n + keep}) أكبر من المواليد الموجودة (${h.lamb})`);
        h.lamb -= n + keep; const v1 = r2(n * x.val), v2 = r2(keep * x.val);
        if (n) { const b = x.batch && x.batch !== 'new' ? L.batches[x.batch] : null;
          if (b) { b.n += n; b.n0 += n; b.cost += v1; b.parts.buy += v1; b.log.push({ d: x.d, t: 'in', txt: 'استلام مواليد من القطيع', n, amt: v1, doc: x.id }); }
          else L.batches[x.id] = newBatch(x.id, { name: x.name || 'مواليد ' + HD[x.herd].n, sp: HD[x.herd].sp, breed: HD[x.herd].breed, d: x.d, w: x.w }, n, v1, 'herd');
          cost(x.d, 'r', 'مواليد من القطيع', v1, true); ev({ d: x.d, t: 'in', b: b ? b.id : x.id, n, v: v1 }); }
        if (keep) { h.ewe.n += keep; h.ewe.v += v2; }
        E(x, 'فطام مواليد وتحويلها', [['1130', v1, 0, 'r'], ['1210', v2, 0, 'h'], ['4104', 0, v1 + v2, 'h']], { s: 'h' }); ev({ d: x.d, t: 'wean', h: x.herd, n, keep, v: v1 + v2, vr: v1, doc: x.id }); },
      cull(x) { const h = L.herds[x.herd]; if (!h) return err(x, 'القطيع غير موجود'); const c = h[x.cls] || h.ewe, n = x.n; if (n > c.n) return err(x, `عدد المستبعد (${n}) أكبر من الموجود في القطيع (${c.n})`);
        const v = r2(n * c.v / c.n); c.n -= n; c.v -= v; newLot(x, 'h', 'مستبعد من ' + HD[x.herd].n, { herd: x.herd, breed: HD[x.herd].breed, sp: HD[x.herd].sp }, n, v, 0);
        E(x, `استبعاد ${n} رأس من القطيع للبيع`, [['1131', v, 0, 's'], ['1210', 0, v, 'h']], { s: 'h' }); ev({ d: x.d, t: 'cull', h: x.herd, n, v, doc: x.id }); },
      prod(x) { if (x.amt > 0) { const lines = []; debit(x, x.amt, lines, 'h'); lines.push(['4103', 0, x.amt, 'h']); E(x, 'بيع ' + (x.what || 'منتج') + ' من القطيع', lines, { s: 'h' }); } ev({ d: x.d, t: 'prod', h: x.herd, what: x.what, q: x.q, u: x.u, amt: x.amt || 0, doc: x.id }); },

      /* ---- مزرعة البونيكام ---- */
      cut(x) { const f = L.fields[x.field]; if (!f) return err(x, 'الحقل غير موجود'); const it = x.it || (DB.items.find(i => i.own) || {}).id; if (!IT[it]) return err(x, 'عرّف صنف الربطات أولاً');
        const v = r2(f.wip); stIn(x, it, x.bales, v); f.wip = 0; f.cuts.push({ d: x.d, bales: x.bales, kg: x.kg || IT[it].kg || 0, cost: v, gap: f.last ? days(f.last, x.d) : 0, doc: x.id }); f.last = x.d;
        E(x, `حشّة ${DB.fields.find(z => z.id === x.field).n}: ${x.bales} ربطة`, [['1120', v, 0, 'f'], ['1140', 0, v, 'f']], { s: 'f' }); ev({ d: x.d, t: 'cut', f: x.field, bales: x.bales, kg: x.kg, v, doc: x.id }); },
      fsale(x) { let rev = 0, cg = 0, q = 0;
        for (const l of x.lines || []) { const it = IT[l.it]; if (!it) { err(x, 'صنف غير معروف'); continue; } const c = stOut(x, l.it, l.q, 'x'); rev += l.q * l.p; cg += c; q += l.q; if (it.own) L.ref[l.it] = l.p; }
        rev = r2(rev); cg = r2(cg); const lines = []; debit(x, rev, lines, 'f'); lines.push(['4102', 0, rev, 'f'], ['5102', cg, 0, 'f'], ['1120', 0, cg, 'f']);
        if (x.exp > 0) { lines.push(['5206', x.exp, 0, 'f'], [PAY[x.expM] || '1101', 0, x.exp]); cost(x.d, 'f', AN('5206'), x.exp); }
        E(x, `بيع ${q} ربطة أعلاف`, lines, { s: 'f' }); ev({ d: x.d, t: 'fsale', q, rev, cogs: cg, party: x.party, m: x.m, doc: x.id }); },
    };

    const tl = DB.docs.slice().sort(order), fa = tl.find(x => x.t === 'asset');
    if (fa) { for (let ym = fa.d.slice(0, 7); monthEnd(ym) <= today; ym = nextYm(ym)) tl.push({ id: 'dep-' + ym, t: 'dep', d: monthEnd(ym), seq: 1e12, no: ym }); tl.sort(order); }
    for (const x of tl) { const fn = H[x.t]; if (!fn) { err(x, 'نوع مستند غير معروف'); continue; } try { fn(x); } catch (e) { err(x, 'تعذّر ترحيل المستند: ' + e.message); } }
    for (const b of Object.values(L.batches)) { b.days = days(b.d0, b.end || today); b.cph = b.n > 0 ? b.cost / b.n : 0; }
    return L;
  }

  /* ------------------------------ reports ------------------------------ */
  const each = (L, from, to, fn) => { for (const e of L.entries) { if ((from && e.d < from) || (to && e.d > to)) continue; for (const l of e.lines) fn(l, e); } };
  const typ = (L, a) => (L.acc[a] || {}).t;

  /* debit and credit totals for every account, up to a date (or inside a range) */
  function tb(L, to, from) { const m = {}; each(L, from, to, l => { const x = m[l.a] || (m[l.a] = { d: 0, c: 0 }); x.d += l.d; x.c += l.c; }); for (const k in m) { m[k].d = r2(m[k].d); m[k].c = r2(m[k].c); } return m; }

  function pl(L, from, to) { const rows = {};
    each(L, from, to, l => { const t = typ(L, l.a); if (t !== 'R' && t !== 'X') return; const x = rows[l.a] || (rows[l.a] = { a: l.a, n: L.acc[l.a].n, t, k: L.acc[l.a].k, amt: 0, sec: {} }); const v = t === 'R' ? l.c - l.d : l.d - l.c; x.amt += v; x.sec[l.s] = (x.sec[l.s] || 0) + v; });
    const list = Object.values(rows).sort((a, b) => a.a < b.a ? -1 : 1), sum = f => r2(list.filter(f).reduce((a, x) => a + x.amt, 0));
    const rev = sum(x => x.t === 'R'), cogs = sum(x => x.k === 'cogs'), exp = sum(x => x.t === 'X' && x.k !== 'cogs');
    return { rows: list, rev, cogs, gross: r2(rev - cogs), exp, net: r2(rev - cogs - exp) }; }

  function bs(L, to) { const t = tb(L, to), bal = c => t[c] ? t[c].d - t[c].c : 0, rows = { cur: [], fix: [], lcur: [], llong: [], eq: [] }; let profit = 0;
    for (const a of Object.values(L.acc)) { const b = r2(bal(a.c)); if (a.t === 'R' || a.t === 'X') { profit -= b; continue; } if (!b) continue;
      if (a.t === 'A') rows[a.k === 'fix' ? 'fix' : 'cur'].push({ a: a.c, n: a.n, amt: b }); else if (a.t === 'L') rows[a.k === 'long' ? 'llong' : 'lcur'].push({ a: a.c, n: a.n, amt: -b }); else rows.eq.push({ a: a.c, n: a.n, amt: -b }); }
    rows.eq.push({ a: '', n: 'الأرباح المتراكمة', amt: r2(profit) });
    const S = k => r2(rows[k].reduce((a, x) => a + x.amt, 0));
    return { rows, cur: S('cur'), fix: S('fix'), assets: r2(S('cur') + S('fix')), lcur: S('lcur'), llong: S('llong'), liab: r2(S('lcur') + S('llong')), eq: S('eq') }; }

  /* a running statement for one account, or for one customer or supplier */
  function stmt(L, o) { let open = 0; const rows = [], sign = o.cr ? -1 : 1;
    for (const e of L.entries) { if (o.to && e.d > o.to) break;
      for (const l of e.lines) { if ((o.a && !o.a.includes(l.a)) || (o.p && l.p !== o.p)) continue; if (o.from && e.d < o.from) { open += (l.d - l.c) * sign; continue; } rows.push({ d: e.d, no: e.no, t: e.t, id: e.id, desc: e.desc, dr: l.d, cr: l.c, s: l.s, a: l.a }); } }
    let bal = open; rows.forEach(r => { bal += (r.dr - r.cr) * sign; r.bal = r2(bal); }); return { open: r2(open), rows, close: r2(bal) }; }

  const CF = { sale: 'مبيعات المواشي', fsale: 'مبيعات الأعلاف', prod: 'مبيعات منتجات القطيع', batch: 'شراء مواشي للتربية', buy: 'مشتريات أعلاف ومستلزمات', use: 'خدمات بيطرية وزراعية', hbuy: 'شراء أمهات وفحول', asset: 'شراء أصول ثابتة',
    'rcpt.cust': 'تحصيل من العملاء', 'rcpt.inc': 'إيرادات أخرى', 'rcpt.cap': 'زيادة رأس المال', 'rcpt.loan': 'تمويل مستلم', 'pay.supp': 'سداد للموردين', 'pay.exp': 'مصروفات التشغيل', 'pay.draw': 'مسحوبات المالك', 'pay.loan': 'سداد أقساط التمويل', jv: 'أخرى' };
  function cashflow(L, from, to) { let open = 0; const g = { op: {}, inv: {}, fin: {} }, sec = {};
    for (const c of L.cash) { if (c.d < from) { open += c.amt; continue; } if (c.d > to) continue; const lab = CF[c.t + (c.k ? '.' + c.k : '')] || CF[c.t] || 'أخرى'; g[c.cat][lab] = (g[c.cat][lab] || 0) + c.amt; const s = sec[c.s] || (sec[c.s] = { in: 0, out: 0 }); if (c.amt > 0) s.in += c.amt; else s.out -= c.amt; }
    const tot = k => r2(Object.values(g[k]).reduce((a, b) => a + b, 0)); return { open: r2(open), g, sec, op: tot('op'), inv: tot('inv'), fin: tot('fin'), close: r2(open + tot('op') + tot('inv') + tot('fin')) }; }

  /* each sector's own result. mode 'market' moves the profit made inside the farm to the sector that earned it:
     panicum fed to our own animals is valued at its market price, and animals are handed to selling at the handover price. */
  function sectors(L, from, to, mode) { const R = {}; for (const k in SECT) R[k] = { rev: 0, intr: 0, cogs: 0, exp: 0, adj: 0 };
    each(L, from, to, l => { const t = typ(L, l.a), x = R[l.s] || R.g; if (t === 'R') { if (l.a === '4104') x.intr += l.c - l.d; else x.rev += l.c - l.d; } else if (t === 'X') { if (L.acc[l.a].k === 'cogs') x.cogs += l.d - l.c; else x.exp += l.d - l.c; } });
    if (mode === 'market') for (const a of L.adj) { if (a.d < from || a.d > to) continue; for (const k of ['r', 's', 'h', 'f']) if (a[k]) R[k].adj += a[k]; }
    let net = 0; for (const k in R) { const x = R[k]; for (const j in x) x[j] = r2(x[j]); x.net = r2(x.rev + x.intr - x.cogs - x.exp + x.adj); net += x.net; } R.total = r2(net); return R; }

  /* what each sector consumed, by kind of cost. Rows marked int are goods one sector took from another. */
  function costMatrix(L, from, to) { const m = {}; for (const c of L.costs) { if (c.d < from || c.d > to) continue; const x = m[c.nat] || (m[c.nat] = { nat: c.nat, int: c.int, sec: {}, tot: 0 }); x.sec[c.s] = (x.sec[c.s] || 0) + c.amt; x.tot += c.amt; } return Object.values(m).sort((a, b) => b.tot - a.tot); }

  function months(from, to) { const out = []; for (let ym = from.slice(0, 7); ym <= to.slice(0, 7); ym = nextYm(ym)) out.push(ym); return out; }
  /* month by month: sales, costs, profit, cash in and out */
  function series(L, from, to) { const ms = months(from, to), ix = {}, S = ms.map((ym, i) => (ix[ym] = i, { ym, rev: 0, exp: 0, in: 0, out: 0, sec: {} }));
    each(L, from, to, (l, e) => { const t = typ(L, l.a), x = S[ix[e.d.slice(0, 7)]]; if (!x) return; if (t === 'R') { x.rev += l.c - l.d; x.sec[l.s] = (x.sec[l.s] || 0) + l.c - l.d; } else if (t === 'X') { x.exp += l.d - l.c; x.sec[l.s] = (x.sec[l.s] || 0) - (l.d - l.c); } });
    for (const c of L.cash) { const x = S[ix[c.d.slice(0, 7)]]; if (!x || c.d < from || c.d > to) continue; if (c.amt > 0) x.in += c.amt; else x.out -= c.amt; }
    return S; }

  return { SECT, ACC0, INV, r2, addDays, days, monthEnd, byId, fresh, build, tb, pl, bs, stmt, cashflow, sectors, costMatrix, months, series };
})();
if (typeof module !== 'undefined') module.exports = Engine;
