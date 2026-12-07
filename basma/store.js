/* نظام بسمة · the store in front: digital products, a pretend purchase, the buyer's own code, the Telegram bot step, and into the app.
   Nothing is charged and nothing is sent: the payment, the bot and the channel are acted out on this screen so the client can feel the path. */
/* her store's own sections and her real products and prices (read from her screenshots, 7 Dec 2026). The descriptions under them are ours: we could not read hers */
const CATS = [['all', 'المنتجات', 'grid', '#22D3EE'], ['parents', 'أولياء الأمور', 'users', '#3B82F6'], ['qudrat', 'القدرات', 'chart', '#FACC15'], ['free', 'القسم المجاني', 'gift', '#EC4899'], ['tahsili', 'التحصيلي', 'cap', '#A855F7']];
const CATN = k => (CATS.find(c => c[0] === k) || [0, ''])[1];
const PRODUCTS0 = [
  { id: 'sub', cat: 'tahsili', kind: 'sub', name: 'قناة التحصيلي 26 بسمه (علمي) + نظام بسمة', short: 'مع بسمه خطوة بخطوة حتى الـ 100', price: 39, color: '#B9763F', img: 'ch-tahsili.jpg', rate: 53, desc: 'قناة التحصيلي على تيليجرام مع بسمة، ومعها حسابك في نظام بسمة: خطتك، إنجازك اليومي، المتصدرون، وجلسات «ادرس معنا».', has: ['دليل شامل للتحصيلي', 'خطط مذاكرة وتختيم', 'ملفات وجداول', 'بثوث للأسئلة مع بسمة', 'متابعة مستمرة', 'حسابك في نظام بسمة'] },
  { id: 'qubool', cat: 'qudrat', kind: 'file', name: 'دليل منصة قبول', short: 'ملف رقمي', price: 25, color: '#E0696B', img: 'p-qubool.jpg', pages: 24, desc: 'دليل من بسمة، تحمّله مباشرة بعد الدفع ويبقى في حسابك.' },
  { id: 'jobs', cat: 'qudrat', kind: 'file', name: 'دليل البرامج المنتهية بالتوظيف', short: 'ملف رقمي', price: 25, color: '#C2511C', img: 'p-jobs.jpg', pages: 24, desc: 'دليل من بسمة، تحمّله مباشرة بعد الدفع ويبقى في حسابك.' },
  { id: 'paths', cat: 'qudrat', kind: 'file', name: 'دليل المسارات و التنقلات', short: 'ملف رقمي', price: 25, color: '#3A1208', img: 'p-paths.jpg', pages: 24, desc: 'دليل من بسمة، تحمّله مباشرة بعد الدفع ويبقى في حسابك.' },
  { id: 'first', cat: 'qudrat', kind: 'file', name: 'دليل اول ثانوي', short: 'ملف رقمي', price: 25, color: '#4A1A0C', img: 'p-first.jpg', pages: 24, desc: 'دليل من بسمة، تحمّله مباشرة بعد الدفع ويبقى في حسابك.' },
  { id: 'qd', cat: 'qudrat', kind: 'file', name: 'دليل القدرات', short: 'ملف رقمي', price: 25, color: '#7A3A12', pages: 24, desc: 'دليل من بسمة، تحمّله مباشرة بعد الدفع ويبقى في حسابك.' },
  { id: 'ftab', cat: 'free', kind: 'file', name: 'جدول مذاكرة أسبوعي', short: 'هدية من بسمة', price: 0, color: '#B8860B', pages: 2, desc: 'جدول بسيط ترتب فيه أسبوعك.' },
];
I.bag = '<path d="M6 8h12l-1 12H7zM9 8V7a3 3 0 0 1 6 0v1"/>';
I.grid = '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/>';
I.gift = '<rect x="4" y="10" width="16" height="10" rx="1.500"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.500-3.500-5.500-3.500-5 0M12 7c1.500-3.500 5.500-3.500 5 0"/>';
I.cap = '<path d="m3 9 9-4.500L21 9l-9 4.500zM7 11.500V16c2.500 2.500 7.500 2.500 10 0v-4.500M21 9v5"/>';
I.menu = '<path d="M4 6h16M8 12h12M4 18h16"/>'; I.search = '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>';
I.wa = '<path d="M5 19l1-3.600A7.500 7.500 0 1 1 9 18.300z"/><path d="M9.500 9c0 3 2.500 5.500 5.500 5.500l1-1.500-2-1-.800.800c-.900-.400-1.600-1.100-2-2l.800-.800-1-2z"/>';
I.info = '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.010"/>'; I.book = '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500v13"/>'; I.card = '<rect x="3.500" y="6" width="17" height="12" rx="2.500"/><path d="M3.500 10h17M7 14.500h4"/>';
const prod = id => S.products.find(p => p.id === id);
const visible = () => S.products.filter(p => !p.hidden);
const cartTotal = () => S.cart.reduce((a, id) => a + (prod(id) ? prod(id).price : 0), 0);
const mkCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = () => Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); return `BSM-${r()}-${r()}`; };
const sar = n => n === 0 ? '<span class="free">مجاني</span>' : `${ar(n)} <small>ريال</small>`;
const myOrders = () => S.orders;
const owned = () => [...new Set(S.orders.flatMap(o => o.items))];
const cover = (p, cls = '') => p.img ? `<span class="pimg ${cls}"><img src="img/${p.img}" alt="${esc(p.name)}" loading="lazy"></span>`
  : `<span class="cov ${cls}" style="--c:${p.color}"><em>دليل</em><b>${esc(p.name.replace('دليل ', ''))}</b><i>${p.pages ? ar(p.pages) + ' صفحة' : 'ملف رقمي'}</i></span>`;
const stars = n => `<span class="stars">★★★★★${n ? `<small>(${ar(n)} تقييم)</small>` : ''}</span>`;
const WA = 'https://wa.me/966548703866', TG = 'https://t.me/bosee376f', YT = 'https://youtube.com/@bosee_376';

function storeShell(body, o = {}) { const n = S.cart.length;
  return `<div class="demo"><span>نسخة تجريبية ، الدفع للعرض فقط</span><button data-a="swap">${ico('swap')}${S.role === 'admin' ? 'شوفي المنصة كطالب' : 'افتح لوحة بسمة'}</button></div>
    <div class="shop"><header class="shop-top"><button class="icb" data-a="menu" aria-label="القائمة">${ico('menu')}</button><a class="brand" href="#/store" aria-label="بسمة">${MARK}</a>
      <a class="icb" href="#/store" data-a="toProds" aria-label="بحث في المنتجات">${ico('search')}</a><a class="icb" href="#/cart" aria-label="السلة">${ico('bag')}<i class="bdg n">${ar(n)}</i></a></header>
      <main class="shop-page${o.narrow ? ' narrow' : ''}">${body}</main>
      <footer class="shop-foot">${MARK}<span>منصة تساعد الطلاب وأولياء الأمور على الوصول للمعلومات والفرص التعليمية بشكل واضح ومنظم، نهدف لتسهيل رحلة الطالب.</span>
        <div class="s-links"><a href="${WA}" target="_blank" rel="noopener">${ico('wa')}<span dir="ltr">+966548703866</span></a><a href="${TG}" target="_blank" rel="noopener">${ico('send')}تيليجرام</a><a href="${YT}" target="_blank" rel="noopener">${ico('study')}يوتيوب</a>
          <a href="#/mine">طلباتي</a><a href="#/login">حسابي</a></div>
        <small>جميع الحقوق محفوظة | 2026 بسمة ، نسخة تجريبية: الدفع والتحميل للعرض فقط.</small></footer>
      <a class="wa" href="${WA}" target="_blank" rel="noopener" aria-label="واتساب بسمة">${ico('wa')}</a></div>`; }
ACT.menu = () => sheet(`<h2>القائمة الرئيسية</h2><nav class="menu">${S.role === 'student' ? `<a href="#/home">${ico('me')}منصتي</a>` : S.role === 'admin' ? `<a href="#/a/dash">${ico('me')}لوحتي</a>` : `<a href="#/login">${ico('me')}تسجيل الدخول</a>`}
  <a href="#/store">الرئيسية</a>${[['qudrat', 'القدرات'], ['tahsili', 'التحصيلي'], ['parents', 'أولياء الأمور'], ['all', 'المنتجات'], ['free', 'القسم المجاني']].map(([k, n]) => `<a href="#/store" data-a="cat" data-v="${k}" data-go="1">${n}</a>`).join('')}<a href="#/mine">مشترياتي</a></nav>`);
const toProds = () => setTimeout(() => { const e = $('#prods'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
ACT.toProds = () => { if (location.hash !== '#/store') go('#/store'); toProds(); };

/* ---------- the front, in her own world ---------- */
const pcard = (p, own) => `<a class="s-card" href="#/p/${p.id}">${cover(p)}<div><small class="c">${esc(CATN(p.cat))}</small><b>${esc(p.name)}</b><i>${sar(p.price)}${own.includes(p.id) ? '<em class="tag live">عندك</em>' : ''}</i><span class="go">${ico('bag')}</span></div></a>`;
V.store = () => { const sub = prod('sub'), cat = UI.cat || 'all', rest = visible().filter(p => p.kind !== 'sub' && (cat === 'all' || p.cat === cat)), own = owned(), showSub = sub && !sub.hidden && (cat === 'all' || cat === 'tahsili');
  const POS = [['4%', '18%', '0s'], ['9%', '', '1.2s', '8%'], ['45%', '2%', '.6s'], ['51%', '', '1.8s', '2%'], ['77%', '34%', '2.4s']];
  return storeShell(`<section class="h-hero"><div><span class="pill">مع بسمة ما تضيع</span><h1>اختكم بسمة تعلمت الكثير وواجهت صعوبات حتى وصلت، لذا اخترت ان اكون طريقاً</h1><button class="btn orange" data-a="toProds">اكتشف معلومات بسمة</button></div>
      <img src="img/girl-desk.jpg" alt="" width="1170" height="630"></section>
    <nav class="orbit" aria-label="الأقسام">${CATS.map(([k, n, ic, c], i) => `<button class="planet${cat === k ? ' on' : ''}" data-a="cat" data-v="${k}" data-go="1" style="--c:${c};--d:${POS[i][2]};top:${POS[i][0]};${POS[i][3] ? `right:${POS[i][3]}` : `left:${POS[i][1]}`}"><svg class="pl" viewBox="0 0 150 100" aria-hidden="true"><circle cx="75" cy="50" r="31"/><ellipse cx="75" cy="50" rx="66" ry="17" transform="rotate(-17 75 50)"/></svg>${ico(ic)}<span>${n}</span></button>`).join('')}</nav>
    <div class="sec-h" id="prods"><span class="pill">☆ الأكثر مبيعا</span><h2>أفضل الاختيارات هذا الشهر</h2></div>
    <div class="cats">${CATS.map(([k, n]) => `<button class="${cat === k ? 'on' : ''}" data-a="cat" data-v="${k}">${n}</button>`).join('')}</div>
    ${showSub ? `<a class="s-feat" href="#/p/sub">${cover(sub, 'xl')}<div class="s-feat-h"><em>${esc(sub.short)}</em><b>${esc(sub.name)}</b>${stars(sub.rate)}</div>
        <ul>${sub.has.map(x => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul>
        <div class="s-feat-f"><b>${sar(sub.price)}</b><span>دفعة واحدة للموسم</span><i class="btn">${own.includes('sub') ? 'اشتريتها ✔' : 'اشترك الآن'}</i></div></a>` : ''}
    ${rest.length ? `<div class="s-grid">${rest.map(p => pcard(p, own)).join('')}</div>` : showSub ? '' : cat === 'parents' ? `<a class="sys" href="#/r"><h2>تقرير ولي الأمر</h2><p>قريبًا في هذا القسم: أدلة لأولياء الأمور. والحين: كل طالب في نظام بسمة يقدر يرسل لوالديه رابط يشوفون فيه التزامه هذا الأسبوع.</p></a>` : empty('ما فيه منتجات في هذا القسم', 'جرّب قسم ثاني.')}
    <section class="sys"><h2>الجديد: نظام بسمة</h2><p>مو بس قناة وملفات. كل مشترك له حساب يرتّب فيه خطته، يسجّل إنجازه كل يوم، ويذاكر مع زملائه.</p>
      <ol>${[['تشتري من هنا', 'ويطلع لك كودك الخاص على طول.'], ['ترسل الكود لبوت بسمة', 'يعطيك رابط القناة لك أنت فقط.'], ['تفتح النظام', 'خطتك، إنجازك، والمتصدرون.']].map(([a, b], i) => `<li><i>${i + 1}</i><div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ol>
      <div class="sys-shots"><div><b>خطتي</b><span>مهام يومية وأسبوعية على أقسام الكتاب</span></div><div><b>🔥 12</b><span>يوم متتالي من الالتزام</span></div><div><b>#3</b><span>ترتيبك في المتصدرين</span></div><div><b>50:00</b><span>جلسة «ادرس معنا» مع زملائك</span></div></div></section>
    <div class="sec-h"><span class="pill brown">✦ من نحن</span><h2>لماذا تختار بسمة<em>لرحلتك التعليمية؟</em></h2><p>لأننا نؤمن أن الوصول للمعلومة الصحيحة يصنع فرقًا في مستقبلك. جمعنا لك المعلومات والإرشادات التي تحتاجها في مكان واحد، لتختصر وقت البحث وتفهم خياراتك وتتخذ قراراتك بثقة.</p></div>
    <div class="why">${[['info', 'معلومة واضحة', 'محتوى منظم يسهل عليك فهم الخيارات التعليمية والمهنية.'], ['book', 'معلومات متكاملة', 'من اختبارات القدرات والتحصيلي إلى التخصصات والبرامج التدريبية.'], ['cap', 'توجيه مستمر', 'نساعدك على اكتشاف الخيارات المناسبة في مختلف مراحل رحلتك.'], ['clock', 'وقت أقل في البحث', 'كل ما تحتاجه للوصول إلى خطواتك التالية في مكان واحد.']].map(([i, a, b]) => `<div>${ico(i)}<b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <div class="sec-h"><span class="pill brown">✦ آراء العملاء</span><h2>طلاب واولياء امور يثقون في بسمة</h2><div class="trust">${stars()}<span>أكثر من <b>3599</b> تقييم إيجابي</span></div></div>
    <div class="revs">${[1, 2, 3].map(i => `<figure><img src="img/rev${i}.jpg" alt="رأي من طلاب بسمة" loading="lazy"></figure>`).join('')}</div>
    <div class="feat">${[['book', 'معلومات ومصادر تعليمية متكاملة', 'نوفر لك معلومات تساعدك على الاستعداد للاختبارات'], ['cap', 'توجيه نحو الاختيار المناسب', 'تساعد الطلاب على استكشاف الخيارات التعليمية والمهنية'], ['card', 'خيارات دفع آمنة', 'تجربة دفع ميسرة تساعدك على إتمام مشترياتك بسهولة'], ['bag', 'تجربة شراء واضحة', 'تصفح المنتجات، اختر ما يناسب احتياجاتك، وأكمل طلبك بسرعة وسهولة.']].map(([i, a, b]) => `<div><i>${ico(i)}</i><p><b>${a}</b><span>${b}</span></p></div>`).join('')}</div>`); };

V.product = id => { const p = prod(id); if (!p || p.hidden) return storeShell(empty('المنتج غير موجود', '', '<a class="btn sm" href="#/store">المتجر</a>'), { narrow: 1 }); const inCart = S.cart.includes(p.id), has = owned().includes(p.id);
  return storeShell(`<a class="s-back" href="#/store">${ico('back', 'flipx')}المتجر</a>
    <section class="s-prod">${cover(p, 'xl')}<div class="s-prod-t"><em>${esc(CATN(p.cat))}</em><h1>${esc(p.name)}</h1><p>${esc(p.short)}. ${esc(p.desc)}</p>${p.rate ? stars(p.rate) + `<div class="trust">${stars()}<span>أكثر من <b>3599</b> تقييم إيجابي</span></div>` : ''}
      ${p.has ? `<ul class="s-has">${p.has.map(x => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul>` : `<ul class="s-has"><li>${ico('file')}ملف PDF ، ${ar(p.pages)} صفحة</li><li>${ico('check')}تحميل فوري بعد الدفع</li><li>${ico('check')}يبقى في حسابك وتحمله متى ما تبي</li></ul>`}
      <div class="s-buy"><b>${sar(p.price)}</b>${p.price === 0 ? `<button class="btn" data-a="dl">${ico('file')}حمّله مجانًا</button>` : has ? `<a class="btn" href="#/mine">في مشترياتك ✔</a>` : inCart ? `<a class="btn" href="#/cart">في السلة ، أكمل الشراء</a>` : `<button class="btn" data-a="buyNow" data-id="${p.id}">اشترِ الآن</button><button class="btn ghost" data-a="addCart" data-id="${p.id}">أضف للسلة</button>`}</div>
      <div class="pays">${['مدى', 'Visa / Mastercard', 'STC Bank', 'Apple Pay', 'Samsung Pay'].map(x => `<span>${x}</span>`).join('')}</div>
      ${p.kind === 'sub' ? `<p class="perk">${ico('lock')}كودك لك أنت فقط ويشتغل مرة واحدة. لو أحد نسخه ما ينفعه.</p>` : ''}</div></section>`); };
ACT.cat = e => { UI.cat = e.dataset.v; closeSheet(); if (location.hash !== '#/store') go('#/store'); else render(); if (e.dataset.go) toProds(); };
ACT.addCart = e => { if (!S.cart.includes(e.dataset.id)) S.cart.push(e.dataset.id); save(); render(); toast('انضاف للسلة'); };
ACT.buyNow = e => { if (!S.cart.includes(e.dataset.id)) S.cart.push(e.dataset.id); save(); go('#/cart'); };
ACT.rmCart = e => { S.cart = S.cart.filter(x => x !== e.dataset.id); save(); render(); };

V.cart = () => { const items = S.cart.map(prod).filter(Boolean), extra = !S.cart.includes('sub') && !owned().includes('sub') && prod('sub');
  return storeShell(`<h1 class="s-h1">السلة</h1>${items.length ? `<section class="card">${items.map(p => `<div class="s-line">${cover(p, 'sm')}<div><b>${esc(p.name)}</b><span>${esc(p.short)}</span></div><i>${sar(p.price)}</i><button class="icb" data-a="rmCart" data-id="${p.id}" aria-label="حذف من السلة">${ico('trash')}</button></div>`).join('')}
      <div class="s-total"><span>الإجمالي</span><b>${sar(cartTotal())}</b></div></section>
    ${extra ? `<button class="card s-up" data-a="addCart" data-id="sub">${cover(extra, 'sm')}<div><b>أضف القناة والمنصة</b><span>${esc(extra.has.join(' ، '))}</span></div><i>+ ${sar(extra.price)}</i></button>` : ''}
    <form class="card" data-f="pay"><h2>بياناتك</h2><label>الاسم<input name="name" required maxlength="24" placeholder="الاسم اللي يظهر في المنصة" value="${esc((S.me && S.me.name) || '')}"></label>
      <h2>طريقة الدفع</h2><div class="seg three" role="radiogroup">${[['mada', 'مدى'], ['apple', 'Apple Pay'], ['card', 'بطاقة ائتمانية']].map(([k, n], i) => `<label><input type="radio" name="method" value="${k}"${i === 0 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
      <div class="fakecard" aria-hidden="true"><span>بطاقة تجريبية</span><b dir="ltr">4242 •••• •••• 4242</b><i>لا تكتب بيانات بطاقتك. الدفع هنا تمثيل فقط.</i></div>
      <button class="btn wide big">ادفع ${ar(cartTotal())} ريال</button><small class="muted center">${ico('lock')} في النسخة النهائية: بوابة دفع سعودية مرخصة (مدى ، Apple Pay ، فيزا).</small></form>`
    : empty('السلة فاضية', 'اختر من المتجر وارجع هنا.', '<a class="btn sm" href="#/store">تصفح المتجر</a>')}`, { narrow: 1 }); };
FORMS.pay = (f, d) => { const b = $('.btn.big', f); b.disabled = true; b.textContent = 'جارٍ الدفع…';
  setTimeout(() => { const items = [...S.cart], o = { id: 'B' + (10480 + S.orders.length + Math.floor(Math.random() * 9)), at: Date.now(), name: d.name.trim(), items, total: cartTotal(), method: d.method, code: items.includes('sub') ? mkCode() : null, used: false };
    S.orders.unshift(o); S.cart = []; UI.bot = { step: 0 }; save(); go('#/done/' + o.id); }, 1100); };

/* ---------- after paying: the receipt, the files, and the personal code ---------- */
V.done = id => { const o = S.orders.find(x => x.id === id); if (!o) return storeShell(empty('الطلب غير موجود', '', '<a class="btn sm" href="#/store">المتجر</a>'), { narrow: 1 }); const files = o.items.map(prod).filter(p => p && p.kind === 'file');
  return storeShell(`<section class="s-ok"><span class="s-okc">${ico('check')}</span><h1>تم الدفع ، شكرًا ${esc(o.name)}</h1><p>طلب رقم <b dir="ltr">${o.id}</b> ، ${ar(o.total)} ريال</p></section>
    ${o.code ? `<section class="s-code"><p>كودك الخاص</p><b dir="ltr">${o.code}</b><span>${o.used ? 'استخدمته ✔ حسابك مربوط به' : 'يشتغل مرة واحدة ، ولك أنت فقط'}</span>
        <div><button class="btn sm ghost" data-a="copyCode" data-c="${o.code}">${ico('link')}نسخ الكود</button></div></section>
      <section class="card"><h2>الخطوة الجاية</h2><ol class="s-steps"><li class="${o.used ? 'd' : 'c'}"><b>أرسل الكود لبوت بسمة في تيليجرام</b><span>البوت يتأكد منه في ثانية.</span></li><li class="${o.used ? 'd' : ''}"><b>ادخل القناة برابطك الخاص</b><span>رابط لشخص واحد ، ما ينفع أحد غيرك.</span></li><li class="${o.used ? 'd' : ''}"><b>افتح نظام بسمة</b><span>حسابك جاهز بدون كلمة سر.</span></li></ol>
        ${o.used ? `<button class="btn wide big" data-a="enterApp" data-id="${o.id}">افتح نظام بسمة</button>` : `<a class="btn wide big tg" href="#/bot/${o.id}">${ico('send')}افتح بوت بسمة</a>`}</section>` : ''}
    ${files.length ? `<section class="card"><h2>ملفاتك</h2>${files.map(p => `<div class="s-line">${cover(p, 'sm')}<div><b>${esc(p.name)}</b><span>PDF ، ${ar(p.pages)} صفحة</span></div><button class="btn sm" data-a="dl">${ico('file')}تحميل</button></div>`).join('')}<p class="muted">تلقاها دايم في «مشترياتي».</p></section>` : ''}
    ${!o.code ? `<a class="btn ghost wide" href="#/store">رجوع للمتجر</a>` : ''}`, { narrow: 1 }); };
ACT.copyCode = e => { navigator.clipboard && navigator.clipboard.writeText(e.dataset.c).catch(() => {}); toast('تم نسخ الكود'); };
ACT.dl = () => toast('في النسخة النهائية يبدأ تحميل الملف هنا');

/* ---------- the Telegram bot, acted out ---------- */
V.bot = id => { const o = S.orders.find(x => x.id === id); if (!o || !o.code) return storeShell(empty('ما فيه اشتراك في هذا الطلب', '', '<a class="btn sm" href="#/store">المتجر</a>'), { narrow: 1 }); const st = (UI.bot && UI.bot.id === id ? UI.bot.step : (UI.bot = { id, step: o.used ? 3 : 0 }).step), again = UI.bot.again;
  const B = (t, extra = '') => `<div class="tg-m in"><p>${t}</p>${extra}</div>`, U = t => `<div class="tg-m out"><p dir="auto">${t}</p></div>`;
  return storeShell(`<div class="tg"><header class="tg-h"><a class="icb flip" href="#/done/${o.id}" aria-label="رجوع">${ico('back')}</a><span class="av bs">ب</span><div><b>بوت بسمة</b><i>محاكاة لمحادثة تيليجرام</i></div></header>
    <div class="tg-b">${B(`أهلًا ${esc(o.name)} 👋<br>أرسل لي كود اشتراكك وأدخّلك القناة والمنصة.`)}
      ${st >= 1 ? U(o.code) + B(`تم التحقق ✔<br>الكود صحيح ، وأول مرة يُستخدم. ربطته بحسابك في تيليجرام.`) + B(`هذا رابطك الخاص لقناة بسمة.<br><small>يشتغل لشخص واحد ومرة واحدة.</small>`, st === 1 ? `<button class="tg-btn" data-a="botJoin">انضم للقناة</button>` : '') : ''}
      ${st >= 2 ? `<div class="tg-sys">انضممت إلى «قناة بسمة ، تحصيلي 2027»</div>` + B(`حسابك في نظام بسمة جاهز 🎉<br>ما تحتاج كلمة سر: تدخل من هنا متى ما تبي.`, `<button class="tg-btn pri" data-a="enterApp" data-id="${o.id}">افتح نظام بسمة</button>`) : ''}
      ${again ? U(o.code) + B(`هذا الكود مستخدم من قبل ، ومربوط بحساب ثاني. ⛔<br>لو أنت صاحبه ، ادخل من حسابك نفسه في تيليجرام.`) : ''}</div>
    <footer class="tg-f">${st === 0 ? `<button class="btn wide" data-a="botSend">أرسل كودي <span dir="ltr">${o.code}</span></button>` : st >= 2 && !again ? `<button class="btn ghost wide" data-a="botAgain">وش يصير لو أحد ثاني جرّب كودي؟</button>` : `<p class="muted center">${st === 1 ? 'اضغط «انضم للقناة» فوق' : 'هكذا يرد البوت على أي أحد يجرب كودك.'}</p>`}</footer></div>`, { narrow: 1 }); };
const botScroll = () => setTimeout(() => { const b = $('.tg-b'); if (b) b.scrollTop = b.scrollHeight; }, 30);
ACT.botSend = () => { UI.bot.step = 1; const o = S.orders.find(x => x.id === UI.bot.id); o.used = true; save(); render(); botScroll(); };
ACT.botJoin = () => { UI.bot.step = 2; render(); botScroll(); };
ACT.botAgain = () => { UI.bot.again = true; render(); botScroll(); };
ACT.enterApp = e => { const o = S.orders.find(x => x.id === e.dataset.id);
  if (!S.me) { S.me = { id: 'me', name: o.name, phone: '', tg: true, color: SEED.AV[Math.floor(Math.random() * SEED.AV.length)], goal: '', examDate: '', weekHours: 14, showTop: true, joined: TODAY(), perm: false };
    S.tasks = []; S.logs = {}; S.attended = {}; S.notif = [{ id: uid(), type: 'win', text: 'أهلًا بك في نظام بسمة 🌿 ابدأ بهدفك وأول مهمة في خطتك.', at: Date.now(), go: '#/plan' }]; }
  S.role = 'student'; save(); go('#/home'); render(); toast('دخلت بحسابك في تيليجرام ✔'); };

/* ---------- the student's purchases ---------- */
V.mine = () => { const os = myOrders(), files = owned().map(prod).filter(p => p && p.kind === 'file'), sub = os.find(o => o.code);
  return storeShell(`<h1 class="s-h1">مشترياتي</h1>
    ${sub ? `<section class="s-code sm"><p>اشتراك القناة والمنصة</p><b dir="ltr">${sub.code}</b><span>${sub.used ? 'مفعّل ✔' : 'ما فعّلته للحين'}</span><div>${sub.used ? `<button class="btn sm" data-a="enterApp" data-id="${sub.id}">افتح نظام بسمة</button>` : `<a class="btn sm" href="#/bot/${sub.id}">فعّله عبر البوت</a>`}</div></section>` : ''}
    ${files.length ? `<section class="card"><h2>ملفاتي</h2>${files.map(p => `<div class="s-line">${cover(p, 'sm')}<div><b>${esc(p.name)}</b><span>PDF ، ${ar(p.pages)} صفحة</span></div><button class="btn sm" data-a="dl">${ico('file')}تحميل</button></div>`).join('')}</section>` : ''}
    ${os.length ? `<section class="card"><h2>طلباتي</h2>${os.map(o => `<a class="st" href="#/done/${o.id}"><span class="av gr">${ico('bag')}</span><div><b dir="ltr">${o.id}</b><span>${o.items.map(i => (prod(i) || {}).name).filter(Boolean).join(' ، ')}</span></div><i>${ar(o.total)} ريال</i></a>`).join('')}</section>` : empty('ما اشتريت شي للحين', 'كل اللي تشتريه يبقى هنا.', '<a class="btn sm" href="#/store">تصفح المتجر</a>')}`, { narrow: 1 }); };

/* ---------- coming back: no password, his Telegram is his key ---------- */
V.login = () => `<main class="auth"><div class="auth-art" aria-hidden="true"><span></span><span></span><span></span></div><div class="auth-in narrow"><a class="icb flip back" href="#/store" aria-label="رجوع للمتجر">${ico('back')}</a>${MARK}
  <h1>دخول الطلاب</h1><p>تدخل بحسابك في تيليجرام ، بدون كلمة سر ولا رمز.</p>
  <button class="btn wide big" data-a="tgLogin">${ico('send')}ادخل عبر تيليجرام</button><button class="btn wide ghost" data-a="demo">جرّب بحساب جاهز</button><button class="btn wide ghost" data-a="authA">دخول بسمة (الإدارة)</button>
  <small>ما عندك اشتراك؟ <a href="#/store" style="color:#fff;text-decoration:underline">اشترك من المتجر</a></small></div></main>`;
ACT.tgLogin = () => { const o = S.orders.find(x => x.code && x.used); if (S.me && (S.me.demo || o || S.me.tg)) { S.role = 'student'; save(); go(pending || '#/home'); pending = null; render(); } else toast('ما لقينا اشتراك على حسابك. اشترك من المتجر أول.'); };

/* ---------- لوحة بسمة: المتجر ---------- */
function fakeOrders() { const r = SEED.rng(4242), out = [], ids = PRODUCTS0.filter(p => p.price > 0).map(p => p.id); for (let i = 0; i < 64; i++) { const f = FAKES[Math.floor(r() * FAKES.length)], sub = r() < 0.72, items = sub ? ['sub'] : []; if (r() < 0.45 || !sub) items.push(ids[1 + Math.floor(r() * (ids.length - 1))]);
    out.push({ id: 'B' + (10479 - i), at: Date.now() - Math.floor((i * 5.2 + r() * 4) * 36e5), name: f.name, items, total: items.reduce((a, k) => a + PRODUCTS0.find(p => p.id === k).price, 0), code: sub ? 'BSM-••••-' + String(1000 + Math.floor(r() * 8999)) : null, used: sub && r() < 0.9, fake: true }); } return out; }
V.astore = () => { const all = [...S.orders, ...fakeOrders()].sort((a, b) => b.at - a.at), day = all.filter(o => Date.now() - o.at < 864e5), mo = all, sum = a => a.reduce((x, o) => x + o.total, 0), codes = all.filter(o => o.code), used = codes.filter(o => o.used).length;
  const vals = [], labs = []; for (let i = 13; i >= 0; i--) { const d = addDays(TODAY(), -i); vals.push(sum(all.filter(o => iso(new Date(o.at)) === d))); labs.push(ar(new Date(d + 'T12:00:00').getDate())); }
  return `<header class="ph"><h1>المتجر</h1><a class="btn sm ghost" href="#/store">شوفي المتجر</a></header>
    <section class="kpis"><div class="g"><span>مبيعات اليوم</span><b>${ar(sum(day))}</b><i>${ar(day.length)} طلب</i></div><div><span>مبيعات آخر 14 يوم</span><b>${ar(sum(mo))}</b><i>${ar(mo.length)} طلب</i></div><div><span>أكواد مفعّلة</span><b>${ar(used)}</b><i>من ${ar(codes.length)} مباعة</i></div><div class="r"><span>اشتروا وما فعّلوا</span><b>${ar(codes.length - used)}</b><i>ذكّريهم من «التواصل»</i></div></section>
    <section class="card"><header><h2>المبيعات آخر 14 يوم (ريال)</h2></header>${bars(vals, labs, { hi: 13 })}</section>
    <section class="card"><header><h2>المنتجات</h2><button class="btn sm" data-a="newProd">${ico('plus')}منتج</button></header>
      ${S.products.map(p => `<div class="s-line${p.hidden ? ' off' : ''}">${cover(p, 'sm')}<div><b>${esc(p.name)}</b><span>${p.hidden ? 'مخفي من المتجر' : `${ar(all.filter(o => o.items.includes(p.id)).length)} مبيعة`}</span></div><i>${sar(p.price)}</i><button class="icb" data-a="editProd" data-id="${p.id}" aria-label="تعديل المنتج">${ico('edit')}</button></div>`).join('')}</section>
    <section class="card tbl"><header style="padding:10px 0 4px"><h2>آخر الطلبات</h2><span class="muted">كل كود لمشترٍ واحد</span></header>
      ${all.slice(0, 25).map(o => `<div class="ord"><div><b>${esc(o.name)}${o.fake ? '' : ' <em class="tag">طلب التجربة</em>'}</b><span>${o.items.map(i => (prod(i) || PRODUCTS0.find(p => p.id === i) || {}).name).filter(Boolean).join(' ، ')}</span></div>
        <div class="ord-m"><b>${ar(o.total)} ريال</b><span>${ago(o.at)}</span></div>${o.code ? `<code dir="ltr">${o.code}</code><em class="lv" style="--c:${o.used ? '#12B886' : '#FFB82E'}">${o.used ? 'مفعّل' : 'ما فُعّل'}</em>` : '<code></code><em class="lv" style="--c:#6A6F8E">ملف فقط</em>'}</div>`).join('')}</section>`; };
function prodForm(p) { const d = p || { name: '', short: '', price: 29, desc: '', color: SEED.AV[S.products.length % SEED.AV.length], pages: 20 };
  sheet(`<h2>${p ? 'تعديل المنتج' : 'منتج جديد'}</h2><form data-f="saveProd" data-id="${p ? p.id : ''}"><label>اسم المنتج<input name="name" required maxlength="50" value="${esc(d.name)}"></label><label>وصف قصير<input name="short" maxlength="40" value="${esc(d.short)}"></label>
    <label>القسم<select name="cat">${CATS.slice(1).map(([k, n]) => `<option value="${k}"${(d.cat || 'tahsili') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <div class="row2"><label>السعر (ريال)<input type="number" name="price" min="0" max="5000" required value="${d.price}"></label>${!p || p.kind === 'file' ? `<label>عدد الصفحات<input type="number" name="pages" min="1" max="2000" value="${d.pages || 20}"></label>` : '<span></span>'}</div>
    <label>الوصف<textarea name="desc" rows="3" maxlength="300">${esc(d.desc)}</textarea></label>${!p ? `<label>الملف<input type="file" name="file"></label>` : ''}
    <label class="tick"><input type="checkbox" name="hidden"${d.hidden ? ' checked' : ''}><span>أخفيه من المتجر</span></label><button class="btn wide">${p ? 'حفظ' : 'أضيفي المنتج'}</button></form>`); }
ACT.newProd = () => prodForm(); ACT.editProd = e => prodForm(prod(e.dataset.id));
FORMS.saveProd = (f, d) => { const v = { name: d.name.trim(), short: (d.short || '').trim(), cat: d.cat || 'tahsili', price: +d.price || 0, desc: (d.desc || '').trim(), hidden: !!d.hidden }; if (d.pages) v.pages = +d.pages; const p = prod(f.dataset.id);
  if (p) Object.assign(p, v); else S.products.push(Object.assign({ id: 'p' + uid(), kind: 'file', color: SEED.AV[S.products.length % SEED.AV.length] }, v)); save(); closeSheet(); render(); toast(p ? 'تم الحفظ' : 'المنتج صار في المتجر'); };

/* ---------- تقرير ولي الأمر: one page the student can share with his parent, to read only ---------- */
V.report = () => { const me = S.me; if (!me) return storeShell(empty('ما فيه تقرير', 'التقرير يظهر بعد ما يبدأ الطالب في المنصة.', '<a class="btn sm" href="#/store">المتجر</a>'), { narrow: 1 });
  const t = TODAY(), ws = weekStart(t), w = span(7), st = myStats(); let wh = 0; const days = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(ws, i), h = (S.logs[d] && S.logs[d].hours) || 0; wh += h; return { d, h, on: committed(d), i }; });
  const note = S.threads.filter(x => x.to === 'me' && x.kind === 'dm').map(x => x.items.filter(m => m.who === 'basma').pop()).filter(Boolean)[0];
  return storeShell(`<div class="rep"><section class="rep-h"><span>تقرير ولي الأمر ، أسبوع ${fshort(ws)}</span><h1>${esc(me.name)}</h1><p>هدفه: <b>${esc(me.goal || 'لم يحدد بعد')}</b></p>
      <p>${w.days >= 5 ? 'أسبوع ممتاز: ملتزم أغلب الأيام.' : w.days >= 3 ? 'أسبوع جيد، ويحتاج شوي انتظام.' : 'هذا الأسبوع ضعيف، يحتاج تشجيعك.'}</p></section>
    <section class="stats"><div><b>${ar(wh)}</b><span>ساعة هذا الأسبوع من ${ar(me.weekHours || 0)}</span></div><div><b>${ar(w.tasks)}</b><span>مهمة أنجزها</span></div><div class="hot"><b>${ar(st.streak)}</b><span>يوم متتالي</span></div></section>
    <section class="card"><header><h2>أيام الأسبوع</h2><span class="muted">${ar(w.days)} من 7</span></header><div class="rep-days">${days.map(x => `<div class="${x.on ? 'on' : ''}"><span>${DAYN[x.i]}</span><b>${x.d > t ? '–' : ar(x.h)}</b><span>ساعة</span></div>`).join('')}</div></section>
    ${note ? `<section class="card"><header><h2>ملاحظة بسمة</h2></header><blockquote>${esc(note.text)}</blockquote></section>` : ''}
    <p class="perk lock">${ico('lock')}هذا التقرير للقراءة فقط. ولي الأمر ما يشوف الرسائل ولا يقدر يغيّر شي.</p></div>`, { narrow: 1 }); };
ACT.shareRep = () => copy(location.origin + location.pathname + '#/r');
