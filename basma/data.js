/* نظام بسمة · نسخة تجريبية. Sample data only: every student here is invented by a seeded generator; nothing is real.
   The real system will keep this in a database with accounts; here it lives in the visitor's own browser. */
(function () {
  const SUBJECTS = [
    { id: 'phys', name: 'الفيزياء', color: '#7B5EA7', secs: ['علم الفيزياء', 'الميكانيكا', 'الطاقة', 'حالات المادة', 'الموجات والصوت', 'الضوء', 'الكهرباء', 'المغناطيسية والكهرومغناطيسية', 'الفيزياء الحديثة', 'الفيزياء النووية', 'أهم الوحدات والتحويلات'] },
    { id: 'math', name: 'الرياضيات', color: '#7C8A2E', secs: ['المنطق الرياضي والهندسة', 'المثلثات والمضلعات', 'الأشكال الرباعية والتشابه والتحويلات', 'الدائرة', 'الدوال والمتباينات والمصفوفات', 'كثيرات الحدود ودوالها', 'الدوال: العكسية والجذرية والنسبية', 'المتتابعات والمتسلسلات', 'الاحتمالات والإحصاء', 'حساب المثلثات', 'تحليل الدوال والتحويلات الهندسية', 'الدوال: الأسية واللوغاريتمية', 'القطوع المخروطية', 'المتجهات', 'الإحداثيات القطبية', 'النهايات', 'الاشتقاق والتكامل'] },
    { id: 'chem', name: 'الكيمياء', color: '#C0492F', secs: ['مقدمة في علم الكيمياء', 'نظريات الذرة والجدول الدوري', 'قوى التجاذب والروابط', 'الحساب الكيميائي', 'سرعة التفاعل والاتزان الكيميائي', 'المخاليط والمحاليل', 'الأحماض والقواعد', 'الكيمياء الكهربائية', 'الهيدروكربونات', 'مشتقات الهيدروكربونات', 'المركبات العضوية الحيوية', 'وحدات القياس والتحويلات الهامة'] },
    { id: 'bio', name: 'الأحياء', color: '#D9824B', secs: ['مقدمة في علم الأحياء', 'التصنيف الحديث', 'الطلائعيات والفطريات', 'المملكة الحيوانية (اللافقاريات)', 'المملكة الحيوانية (الفقاريات)', 'أجهزة جسم الإنسان', 'المملكة النباتية', 'الخلية', 'الوراثة', 'علم البيئة', 'التنوع الحيوي وسلوك الحيوان'] },
  ];

  const NAMES = ['نجمة التحصيلي', 'ريم', 'عبدالله 99', 'لمى', 'فيصل', 'جود', 'تركي', 'شهد', 'سلطان', 'رغد', 'نواف', 'دانة', 'خالد', 'لين', 'مشعل', 'غلا', 'يزيد', 'ملاك', 'راكان', 'سديم', 'بدر', 'هيفاء', 'عمر', 'ليان', 'سعود', 'ريناد', 'ماجد', 'أسيل', 'زياد', 'وعد', 'حلم 100', 'طموح', 'مذاكر الليل', 'الدافور', 'صاحبة الهمة', 'هدفي الطب', 'مهندس المستقبل', 'جنى', 'ثامر', 'روان', 'عزام', 'تالا', 'بندر', 'رهف', 'أنس', 'ديم', 'هتان', 'لولوة', 'وليد', 'نورة', 'فهد', 'أروى', 'ريان', 'حلا', 'عبدالعزيز', 'منار', 'تميم', 'بيان', 'سيف', 'ميار'];
  const GOALS = ['95 في التحصيلي', '90 في التحصيلي', 'القبول في الطب', 'القبول في الهندسة', 'أرفع درجتي 10 درجات', '100 في التحصيلي', 'القبول في علوم الحاسب', 'أختم الكتاب مرتين'];
  const AV = ['#B85E32', '#D9824B', '#7C8A2E', '#C99A3A', '#C46A7A', '#5E8C82', '#7B5EA7', '#49352B'];

  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* 240 invented students. Each has a week and a month of numbers, a streak, and how many days since he last logged. */
  function students() {
    const r = rng(20261207), out = [];
    for (let i = 0; i < 240; i++) {
      const q = Math.pow(r(), 1.6);                       // most are middling, a few are stars
      const stopped = r() < 0.11, idle = stopped ? 3 + Math.floor(r() * 12) : (r() < 0.25 ? 1 : 0);
      const wkDays = stopped ? 0 : Math.max(1, Math.round(7 * (0.35 + 0.65 * (1 - q)) - r()));
      const wkTasks = stopped ? 0 : Math.round(wkDays * (2 + 3 * (1 - q)));
      const wkHours = stopped ? 0 : Math.round(wkDays * (1 + 3.2 * (1 - q)) * 10) / 10;
      const moDays = Math.min(30, Math.round(wkDays * 4 + r() * 3 - (stopped ? 0 : 0)) + (stopped ? Math.floor(r() * 9) : 0));
      const moTasks = Math.round(moDays * (2 + 3 * (1 - q)));
      const moHours = Math.round(moDays * (1 + 3.2 * (1 - q)) * 10) / 10;
      const pct = stopped ? Math.round(20 + r() * 25) : Math.round(38 + 60 * (1 - q) - r() * 6);
      const streak = stopped ? 0 : Math.max(idle ? 0 : 1, Math.round((1 - q) * 34 * (0.5 + r() * 0.5)));
      const base = NAMES[i % NAMES.length], name = base + ['', ' ع', ' ف', ' ن'][Math.floor(i / NAMES.length)];   // the same first name again, with an initial
      out.push({
        id: 's' + (1000 + i), name, color: AV[i % AV.length], phone: '05' + String(10000000 + Math.floor(r() * 89999999)),
        goal: GOALS[Math.floor(r() * GOALS.length)], joined: 20 + Math.floor(r() * 120), idle, pct: Math.max(8, Math.min(100, pct)), streak,
        wk: { days: wkDays, tasks: wkTasks, hours: wkHours, pts: wkTasks * 10 + Math.round(wkHours * 5) + wkDays * 5 + (wkDays >= 6 ? 60 : 0) },
        pw: { days: Math.max(0, wkDays + Math.round(r() * 4 - 2)), tasks: Math.max(0, wkTasks + Math.round(r() * 10 - 5)), hours: Math.max(0, Math.round((wkHours + r() * 6 - 3) * 10) / 10) },
        mo: { days: moDays, tasks: moTasks, hours: moHours, pts: moTasks * 10 + Math.round(moHours * 5) + moDays * 5 + (moDays >= 24 ? 240 : 0) },
        seed: Math.floor(r() * 1e9),
      });
    }
    return out;
  }
  window.SEED = { SUBJECTS, students, rng, AV, GOALS };
})();
