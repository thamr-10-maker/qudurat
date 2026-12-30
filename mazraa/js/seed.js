'use strict';
/* بيانات تجريبية: سنة من عمل مزرعة وهمية. تُكتب بنفس المستندات التي يدخلها المستخدم، ثم يرحّلها المحرك كأي بيانات حقيقية.
   The dates are counted back from today, so the demo always looks like a farm that is working right now. */
const Seed = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  function make(today) {
    const DB = E.fresh(), r2 = E.r2; let sd = 20261230;
    const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const R = (a, b) => a + (b - a) * rnd(), RI = (a, b) => Math.round(R(a, b)), pick = a => a[Math.floor(rnd() * a.length)], rd = (x, k) => Math.round(x / k) * k;
    const t0 = new Date(today + 'T12:00:00Z'), S = new Date(Date.UTC(t0.getUTCFullYear() - 1, t0.getUTCMonth() + 1, 1, 12)).toISOString().slice(0, 10), N = E.days(S, today), D = i => E.addDays(S, i);
    const add = (t, i, o) => { const x = Object.assign({ id: 'd' + (++DB.seq), seq: DB.seq, t, d: D(i), no: DB.nos[t] = (DB.nos[t] || 0) + 1 }, o); DB.docs.push(x); return x; };
    const agenda = {}, at = (i, fn) => { if (i <= N) (agenda[i] = agenda[i] || []).push(fn); };
    let hij = () => [0, 0];
    try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric', timeZone: 'UTC' }); hij = d => { const p = f.formatToParts(new Date(d + 'T12:00:00Z')); return [+p.find(x => x.type === 'month').value, +p.find(x => x.type === 'day').value]; }; hij(S); } catch (e) { hij = () => [0, 0]; }
    const pf = i => { const [m, dd] = hij(D(i)); return (m === 12 && dd <= 10) || (m === 11 && dd >= 18) ? 1.12 : m === 9 ? 1.05 : 1; };   // the weeks before Eid al-Adha, and Ramadan

    /* ---- who and what ---- */
    const pt = (n, t) => { const id = 'p' + (DB.parties.length + 1); DB.parties.push({ id, n, t, ph: '' }); return id; };
    const sFeed = pt('مؤسسة الجزيرة للأعلاف', 's'), sMed = pt('مستودع الوفاء البيطري', 's'), sAgri = pt('مؤسسة سهول نجد الزراعية', 's'), sLocal = pt('أبو سلطان (تاجر مواشي)', 's'), sImp = pt('مكتب الصقر لاستيراد المواشي', 's');
    const cL = ['ملحمة البركة', 'مطابخ الديوانية', 'مطعم مندي الأصيل', 'ملحمة الريف', 'أبو تركي (جملة)', 'مسلخ النور'].map(n => pt(n, 'c'));
    const cF = ['مزرعة أبو نايف', 'مؤسسة مراح للأعلاف', 'حظائر العارض', 'إسطبل الفرسان', 'أبو مشعل (مربي إبل)', 'مزرعة الدهناء'].map(n => pt(n, 'c'));
    const stock = {}, PR = {}, LOT = {}, SUP = {};
    const item = (n, cat, u, o, price, lot, sup) => { const id = 'i' + (DB.items.length + 1); DB.items.push(Object.assign({ id, n, cat, u }, o)); stock[id] = 0; PR[id] = price; LOT[id] = lot; SUP[id] = sup; return id; };
    const iBar = item('شعير', 'feed', 'كجم', { kg: 1, min: 6000 }, 1.42, 30000, sFeed), iPel = item('علف تسمين مركّز', 'feed', 'كجم', { kg: 1, min: 6000 }, 1.48, 30000, sFeed),
      iBale = item('بونيكام (ربطة)', 'feed', 'ربطة', { kg: 15, own: true, price: 16, min: 800 }, 9.2),
      iVac = item('لقاح التسمم المعوي', 'med', 'جرعة', { min: 200 }, 2.2, 1500, sMed), iWorm = item('مضاد الديدان (تجريع)', 'med', 'جرعة', { min: 200 }, 1.6, 1500, sMed), iAnti = item('مضاد حيوي', 'med', 'عبوة', { min: 10 }, 38, 40, sMed),
      iUrea = item('يوريا', 'agri', 'كجم', { min: 1500 }, 1.5, 12000, sAgri), iNpk = item('سماد مركّب NPK', 'agri', 'كجم', { min: 1000 }, 2.6, 6000, sAgri), iTw = item('خيوط ربط', 'agri', 'بكرة', { min: 8 }, 85, 40, sAgri);
    const FLD = [{ id: 'f1', n: 'المحور الشرقي', ha: 14, planted: D(-420), last0: D(-17) }, { id: 'f2', n: 'المحور الغربي', ha: 10, planted: D(-300), last0: D(-9) }]; DB.fields = FLD;
    const hN = { id: 'h1', n: 'قطيع النعيمي', sp: 'sheep', breed: 'نعيمي' }, hH = { id: 'h2', n: 'قطيع الحري', sp: 'sheep', breed: 'حري' }; DB.herds = [hN, hH];
    const HM = { h1: { ewe: 220, ram: 8, lamb: 0, lact: -1 }, h2: { ewe: 120, ram: 5, lamb: 0, lact: -1 } };

    /* ---- the money on hand, kept in step so nothing is paid from an empty drawer ---- */
    let cash = 60000, bank = 780000;
    const outAcc = (amt, pref) => { if (pref === 'cash' && cash > amt + 12000) { cash -= amt; return '1101'; } bank -= amt; return '1102'; };
    const outM = (amt, pref) => outAcc(amt, pref) === '1101' ? 'cash' : 'bank';
    const receive = (i, m, party, tot) => { if (m === 'cash') cash += tot; else if (m === 'bank') bank += tot; else if (rnd() < 0.86) at(i + RI(9, 34), j => { const a = rnd() < 0.65 ? '1102' : '1101'; add('rcpt', j, { kind: 'cust', party, amt: tot, acc: a }); if (a === '1102') bank += tot; else cash += tot; }); };
    const need = (i, it, q) => { if (stock[it] >= q + (LOT[it] * 0.08)) return; const qty = Math.max(LOT[it], Math.ceil(q * 1.5)), p = r2(PR[it] * R(0.97, 1.04)), tot = r2(qty * p), m = rnd() < 0.62 ? 'credit' : 'bank';
      add('buy', i, { party: SUP[it], lines: [{ it, q: qty, p }], m }); stock[it] += qty; if (m === 'bank') bank -= tot; else at(i + RI(25, 45), j => add('pay', j, { kind: 'supp', party: SUP[it], amt: tot, acc: outAcc(tot) })); };
    const take = (i, it, q) => { if (it === iBale) q = Math.min(q, Math.max(0, stock[it])); else need(i, it, q); stock[it] -= q; return q; };

    /* ---- التربية ---- */
    const BREED = { 'نعيمي': { sell: 1780, adg: 0.21, w: 26, sup: sLocal }, 'حري': { sell: 1690, adg: 0.19, w: 25, sup: sLocal }, 'سواكني': { sell: 1340, adg: 0.17, w: 30, sup: sImp } };
    const WHY = ['تسمم معوي', 'التهاب رئوي', 'نفاخ', 'إجهاد النقل', 'سبب غير معروف'];
    const sellLot = (i, lot, q) => { q = Math.min(q, lot.n); if (q <= 0) return; const p = rd(lot.sell * pf(i) * R(0.97, 1.045), 10), r = rnd(), o = { lines: [{ lot: lot.id, n: q, p }], m: 'cash' };
      if (r >= 0.28) { o.party = pick(cL); o.m = r < 0.62 ? 'credit' : r < 0.85 ? 'bank' : 'cash'; }
      if (rnd() < 0.3) { o.exp = RI(15, 40) * 10; o.expAcc = '5206'; o.expM = 'cash'; cash -= o.exp; }
      add('sale', i, o); lot.n -= q; receive(i, o.m, o.party, q * p); };
    const plan = (i, lot) => { const k = lot.n > 60 ? 4 : lot.n > 30 ? 3 : lot.n > 8 ? 2 : 1; let left = lot.n, off = 0; for (let q = 0; q < k; q++) { const n = q === k - 1 ? left : Math.round(lot.n / k * R(0.8, 1.2)); left -= n; off += RI(1, 3); at(i + off, j => sellLot(j, lot, q === k - 1 ? lot.n : n)); } };
    const hand = (i, B, frac) => { const n = frac >= 1 ? B.n : Math.round(B.n * frac); if (n <= 0) return; const x = add('move', i, { batch: B.id, n, tp: rd(B.sell * pf(i) * 0.93, 10) }); B.n -= n; plan(i, { id: x.id, n, sell: B.sell }); };
    const RUN = [];
    const run = (i, B) => { B.start = i; RUN.push(B);   // everything that happens to a batch after it arrives
      at(i + 1, j => { const n = B.n; take(j, iVac, n); take(j, iWorm, n); add('use', j, { kind: 'med', what: 'تحصين وتجريع عند الاستلام', tgt: { k: 'batch', id: B.id }, heads: n, lines: [{ it: iVac, q: n }, { it: iWorm, q: n }], svc: 150, acc: outAcc(150, 'cash'), next: D(j + 21) }); });
      at(i + 22, j => { const n = B.n; if (n <= 0) return; take(j, iVac, n); add('use', j, { kind: 'med', what: 'جرعة تحصين ثانية', tgt: { k: 'batch', id: B.id }, heads: n, lines: [{ it: iVac, q: n }] }); });
      if (rnd() < 0.6) at(i + RI(30, 55), j => { if (B.n <= 0) return; const q = RI(2, 5); take(j, iAnti, q); add('use', j, { kind: 'med', what: 'علاج حالات التهاب رئوي', tgt: { k: 'batch', id: B.id }, heads: q * 3, lines: [{ it: iAnti, q }], svc: 200, acc: outAcc(200, 'cash') }); });
      for (let k = 7; k < B.days + 11; k += 7) at(i + k, j => { const n = B.n; if (n <= 0) return; const q1 = take(j, iPel, Math.round(0.9 * 7 * n)), q2 = take(j, iBar, Math.round(0.35 * 7 * n)), q3 = take(j, iBale, Math.round(0.035 * 7 * n)), lines = [{ it: iPel, q: q1 }, { it: iBar, q: q2 }]; if (q3) lines.push({ it: iBale, q: q3 }); add('use', j, { kind: 'feed', what: 'تغذية أسبوع', tgt: { k: 'batch', id: B.id }, lines }); });
      const dead = Math.round(B.n * R(0.012, 0.034)); for (let q = 0; q < dead; q++) at(i + RI(2, B.days - 6), j => { if (B.n > 1) { add('death', j, { tgt: { k: 'batch', id: B.id }, n: 1, why: pick(WHY) }); B.n--; } });
      for (const k of [30, 60, B.days - 1]) if (k < B.days) at(i + k, j => { if (B.n > 0) add('weigh', j, { batch: B.id, w: Math.round((B.w + B.adg * k * R(0.95, 1.05)) * 10) / 10 }); });
      at(i + B.days, j => hand(j, B, 0.45)); at(i + B.days + 5, j => hand(j, B, 0.6)); at(i + B.days + 10, j => hand(j, B, 1));
    };
    [[4, 'نعيمي', 120, 1190, 95], [16, 'سواكني', 150, 875, 80], [58, 'حري', 100, 1120, 88], [74, 'نعيمي', 140, 1230, 70], [108, 'سواكني', 160, 890, 85], [158, 'نعيمي', 110, 1180, 95], [203, 'حري', 130, 1110, 90], [246, 'نعيمي', 120, 1200, 95], [284, 'سواكني', 150, 880, 85], [318, 'نعيمي', 100, 1210, 95], [342, 'حري', 90, 1130, 90]]
      .forEach(([i, breed, n, price, dd], k, all) => at(i, j => { const b = BREED[breed], other = n * RI(6, 10), tot = n * price + other, m = k >= all.length - 2 || rnd() < 0.5 ? 'credit' : 'bank';
        const x = add('batch', j, { name: 'دفعة ' + (k + 1), sp: 'sheep', breed, n, price, w: b.w, other, party: b.sup, m, pen: 'حظيرة ' + (k % 4 + 1) });
        if (m === 'bank') bank -= tot; else at(j + RI(24, 40), jj => add('pay', jj, { kind: 'supp', party: b.sup, amt: tot, acc: outAcc(tot) }));
        run(j, { id: x.id, n, sell: b.sell, adg: b.adg, w: b.w, days: dd }); }));

    /* ---- القطيع والإنتاج ---- */
    const season = (h, iMate, conc, pro, val, name, sell) => { const hm = HM[h.id], exp = Math.round(hm.ewe * 0.96);
      if (iMate >= 0) at(iMate, j => add('mate', j, { herd: h.id, n: Math.min(exp, hm.ewe), rams: hm.ram }));
      const lambed = Math.round(exp * conc), lambs = Math.round(lambed * pro), K = 8; let lE = lambed, lL = lambs, lS = Math.round(lambs * 0.022);
      for (let q = 0; q < K; q++) { const e = q === K - 1 ? lE : Math.min(lE, Math.round(lambed / K * R(0.7, 1.3))), l = q === K - 1 ? lL : Math.min(lL, Math.round(e * pro * R(0.9, 1.1))), s = q === K - 1 ? lS : (rnd() < 0.4 ? Math.min(1, lS) : 0), m = Math.round(l * R(0.44, 0.56)); lE -= e; lL -= l; lS -= s;
        at(iMate + 146 + q * 3, jj => { add('birth', jj, { herd: h.id, ewes: e, m, f: l - m, dead: s }); hm.lamb += l; hm.lact = jj + 60; }); }
      const dead = Math.round(lambs * R(0.055, 0.085)); for (let q = 0; q < dead; q++) at(iMate + 150 + RI(2, 45), jj => { if (hm.lamb > 1) { add('death', jj, { tgt: { k: 'herd', id: h.id }, cls: 'lamb', n: 1, why: pick(['إسهال', 'ضعف عند الولادة', 'التهاب رئوي', 'لم يرضع من أمه']) }); hm.lamb--; } });
      at(iMate + 146 + 24 + 62, jj => { const all = hm.lamb, keep = Math.round(all * 0.2), n = all - keep; if (all <= 0) return; const x = add('wean', jj, { herd: h.id, n, keep, val, batch: 'new', name, w: 21 }); hm.lamb = 0; hm.ewe += keep; run(jj, { id: x.id, n, sell, adg: 0.2, w: 21, days: 100 }); }); };
    season(hH, -100, 0.89, 1.14, 960, 'مواليد الحري', 1650); season(hN, 5, 0.9, 1.18, 1050, 'مواليد النعيمي', 1740); season(hH, 185, 0.9, 1.15, 960, 'مواليد الحري 2', 1650); season(hN, 252, 0.9, 1.18, 1050, 'مواليد النعيمي 2', 1740);
    [[33, 'h1'], [96, 'h1'], [141, 'h2'], [177, 'h1'], [226, 'h1'], [263, 'h2'], [301, 'h1'], [335, 'h2'], [351, 'h1']].forEach(([i, h]) => at(i, j => { add('death', j, { tgt: { k: 'herd', id: h }, cls: 'ewe', n: 1, why: pick(['عسر ولادة', 'تسمم حمل', 'التهاب ضرع', 'كبر سن']) }); HM[h].ewe--; }));
    at(215, j => { const x = add('cull', j, { herd: 'h1', cls: 'ewe', n: 18, tp: 950, note: 'أمهات كبيرة السن وقليلة الإنتاج' }); HM.h1.ewe -= 18; plan(j, { id: x.id, n: 18, sell: 960 }); });
    [30, 212].forEach(i => at(i, j => ['h1', 'h2'].forEach(h => { const n = HM[h].ewe + HM[h].ram; take(j, iVac, n); add('use', j, { kind: 'med', what: 'تحصين القطيع', tgt: { k: 'herd', id: h }, heads: n, lines: [{ it: iVac, q: n }], svc: 300, acc: outAcc(300, 'cash'), next: D(j + 182) }); })));
    at(101, j => ['h1', 'h2'].forEach(h => { const n = HM[h].ewe + HM[h].ram; take(j, iWorm, n); add('use', j, { kind: 'med', what: 'تجريع ضد الديدان', tgt: { k: 'herd', id: h }, heads: n, lines: [{ it: iWorm, q: n }] }); }));
    at(92, j => { add('prod', j, { herd: 'h1', what: 'صوف', q: 330, u: 'كجم', amt: 1650, m: 'cash' }); cash += 1650; }); at(98, j => { add('prod', j, { herd: 'h2', what: 'صوف', q: 170, u: 'كجم', amt: 850, m: 'cash' }); cash += 850; });
    [45, 135, 225, 315].forEach(i => at(i, j => { const a = RI(34, 52) * 100; add('prod', j, { herd: 'h1', what: 'سماد عضوي', q: RI(3, 5), u: 'قلاب', amt: a, m: 'cash' }); cash += a; }));
    const herdFeed = i => ['h1', 'h2'].forEach(h => { const m = HM[h], n = m.ewe + m.ram, bo = i < m.lact ? 1.3 : 1, q1 = take(i, iBar, Math.round(0.35 * 7 * n * bo)), q2 = take(i, iBale, Math.round(0.07 * 7 * n * bo + 0.02 * 7 * m.lamb)), lines = [{ it: iBar, q: q1 }]; if (q2) lines.push({ it: iBale, q: q2 }); add('use', i, { kind: 'feed', what: 'تغذية أسبوع', tgt: { k: 'herd', id: h }, lines }); });

    /* ---- مزرعة البونيكام ---- */
    const seas = i => { const m = +D(i).slice(5, 7); return m === 12 || m <= 2 ? 0 : m <= 4 ? 1 : m <= 9 ? 2 : 3; }, GAP = [45, 33, 27, 34], YLD = [132, 190, 232, 192], BP = [18.5, 16.5, 14.5, 16];
    const cutLoop = (i, f) => at(i, j => { const s = seas(j), bales = rd(f.ha * YLD[s] * R(0.93, 1.07), 10), tw = Math.ceil(bales / 400);
      take(j, iTw, tw); add('use', j, { kind: 'agri', what: 'خيوط ربط للحشّة', tgt: { k: 'field', id: f.id }, lines: [{ it: iTw, q: tw }] });
      add('cut', j, { field: f.id, bales, kg: 15 }); stock[iBale] += bales;
      at(j + 2, jj => { const q = f.ha * 150; take(jj, iUrea, q); add('use', jj, { kind: 'agri', what: 'تسميد يوريا بعد الحشّة', tgt: { k: 'field', id: f.id }, lines: [{ it: iUrea, q }] }); });
      cutLoop(j + Math.round(GAP[seas(j)] * R(0.94, 1.08)), f); });
    cutLoop(28, FLD[0]); cutLoop(36, FLD[1]);
    [20, 110, 200, 290].forEach(i => at(i, j => FLD.forEach(f => { const q = f.ha * 100; take(j, iNpk, q); add('use', j, { kind: 'agri', what: 'تسميد مركّب وعناصر صغرى', tgt: { k: 'field', id: f.id }, lines: [{ it: iNpk, q }] }); })));
    const fs = i => at(i, j => { const avail = stock[iBale] - 1500; if (avail > 200) { const q = rd(Math.min(2600, Math.max(200, avail * R(0.3, 0.55))), 10), p = rd(BP[seas(j)] + R(-0.6, 0.6), 0.5), party = pick(cF), r = rnd(), m = r < 0.45 ? 'credit' : r < 0.8 ? 'bank' : 'cash';
      add('fsale', j, { party, lines: [{ it: iBale, q, p }], m }); stock[iBale] -= q; receive(j, m, party, q * p); } fs(j + RI(3, 5)); }); fs(6);
    at(190, j => { add('adj', j, { it: iBale, q: -120, why: 'تلف ربطات بسبب الرطوبة' }); stock[iBale] -= 120; });

    at(N - 4, j => { const B = RUN.filter(b => b.n > 60 && b.start + b.days > N && j - b.start > 40).sort((a, b) => a.start - b.start)[0]; if (!B) return;
      const x = add('move', j, { batch: B.id, n: 40, tp: rd(B.sell * 0.93, 10), note: 'رؤوس وصلت الوزن المطلوب قبل بقية الدفعة' }); B.n -= 40; const lot = { id: x.id, n: 40, sell: B.sell }; at(j + 2, jj => sellLot(jj, lot, 12)); at(j + 3, jj => sellLot(jj, lot, 7)); });

    /* ---- day by day ---- */
    const exp = (i, s, acc, amt, desc, pref, o) => add('pay', i, Object.assign({ kind: 'exp', s, exp: acc, amt, desc, acc: outAcc(amt, pref) }, o));
    for (let i = 0; i <= N; i++) { const dom = +D(i).slice(8);
      if (i === 0) {
        add('jv', 0, { desc: 'الأرصدة الافتتاحية: النقد والتمويل القائم', lines: [{ a: '1101', dr: cash, cr: 0 }, { a: '1102', dr: bank, cr: 0 }, { a: '2201', dr: 0, cr: 300000 }, { a: '3101', dr: 0, cr: cash + bank - 300000 }], cat: 'fin' });
        [['حظائر ومظلات التربية', 360000, 20, 'r', '1230'], ['حظائر القطيع', 220000, 20, 'h', '1230'], ['الرشاش المحوري الشرقي', 210000, 12, 'f', '1240'], ['الرشاش المحوري الغربي', 160000, 12, 'f', '1240'], ['تأسيس حقول البونيكام', 190000, 7, 'f', '1240'],
          ['جرار ومعدات الحش والكبس', 380000, 8, 'f', '1220'], ['خلاطة أعلاف ومعالف', 60000, 8, 'r', '1220'], ['شاحنة نقل المواشي', 135000, 7, 's', '1220'], ['سيارة وأثاث الإدارة', 95000, 6, 'g', '1220']]
          .forEach(([n, cost, life, s, acc]) => add('asset', 0, { n, cost, life, s, acc, m: 'open' }));
        add('hbuy', 0, { herd: 'h1', cls: 'ewe', n: 220, price: 1450, m: 'open' }); add('hbuy', 0, { herd: 'h1', cls: 'ram', n: 8, price: 3200, m: 'open' }); add('hbuy', 0, { herd: 'h2', cls: 'ewe', n: 120, price: 1250, m: 'open' }); add('hbuy', 0, { herd: 'h2', cls: 'ram', n: 5, price: 2800, m: 'open' });
        const op = [[iBar, 14000], [iPel, 12000], [iBale, 2600], [iVac, 900], [iWorm, 900], [iAnti, 24], [iUrea, 5000], [iNpk, 3000], [iTw, 30]];
        add('buy', 0, { note: 'مخزون أول المدة', lines: op.map(([it, q]) => ({ it, q, p: PR[it] })), m: 'open' }); op.forEach(([it, q]) => stock[it] += q);
      }
      if (dom === 2) exp(i, 's', '5208', 2000, 'إيجار حوش البيع في السوق', 'cash');
      if (dom === 5) exp(i, 'f', '5204', rd([8000, 10500, 14500, 10000][seas(i)] * R(0.94, 1.06), 50), 'ديزل وكهرباء مضخات الري');
      if (dom === 6) { exp(i, 'r', '5204', RI(100, 125) * 10, 'كهرباء ومياه الحظائر', 'cash'); exp(i, 'h', '5204', RI(62, 80) * 10, 'كهرباء ومياه الحظائر', 'cash'); }
      if (dom === 10 || dom === 21) { const r = rnd(); if (r < 0.55) exp(i, 'f', '5205', RI(12, 55) * 100, pick(['صيانة الرشاش المحوري', 'قطع غيار المكبس', 'صيانة مضخة البئر', 'إطارات الجرار'])); else if (r < 0.8) exp(i, pick(['r', 'h']), '5205', RI(4, 15) * 100, 'إصلاح معالف ومشارب', 'cash'); else exp(i, 'g', '5205', RI(5, 20) * 100, 'صيانة السيارة', 'cash'); }
      if (dom === 12) exp(i, 'g', '5204', RI(90, 160) * 10, 'وقود السيارات', 'cash');
      if (dom === 15) exp(i, 'g', '5290', RI(12, 38) * 100, pick(['رسوم حكومية وتراخيص', 'ضيافة ومصاريف مكتب', 'جوال وإنترنت ومتنوعة']), 'cash');
      if (dom === 20) add('pay', i, { kind: 'loan', amt: 9000, acc: outAcc(9000) });
      if (dom === 27) [['r', 5400, 'رواتب عمال التربية'], ['h', 3600, 'رواتب رعاة القطيع'], ['f', 6600, 'رواتب عمال المزرعة'], ['s', 2500, 'راتب بائع الحوش'], ['g', 6000, 'راتب المحاسب والمشرف']].forEach(([s, a, d]) => exp(i, s, '5203', a, d));
      if (dom === 28) add('pay', i, { kind: 'draw', amt: 12000, acc: outAcc(12000) });
      if (i === 172) add('pay', i, { kind: 'draw', amt: 150000, acc: outAcc(150000), note: 'توزيع أرباح موسم العيد' });
      if (i % 7 === 3) herdFeed(i);
      const a = agenda[i]; if (a) for (let k = 0; k < a.length; k++) a[k](i);
      if (dom % 10 === 3 && cash > 90000) { const x = rd(cash - 45000, 1000); add('xfer', i, { from: '1101', to: '1102', amt: x }); cash -= x; bank += x; }
    }
    [[124, 6500, 'بيع معدات قديمة وخردة']].forEach(([i, amt, desc]) => { if (i <= N) add('rcpt', i, { kind: 'inc', inc: '4109', s: 'g', amt, desc, acc: '1101' }); });
    if (170 <= N) add('asset', 170, { n: 'مولّد كهربائي احتياطي', cost: 42000, life: 8, s: 'f', acc: '1220', m: 'bank' });
    return DB;
  }
  return { make };
})();
if (typeof module !== 'undefined') module.exports = Seed;
