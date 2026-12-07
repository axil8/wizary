// Module registry (ZF): every feature of Wizary is a module with an on/off switch.
// The switch is global (students have no accounts, so nothing is per user). Stages and exam subjects
// have their own switches too (see `stageKey` and `exam_subject.live`).
//
// Adding a module: add a row here (default on only when it is finished, tested and its content approved),
// list its API paths in apps/api/src/lib/modules.ts, its screens below, and a test row in
// apps/api/test/modules.test.ts. No migration: the database stores only switches Zaid has changed.

export const MODULE_IDS = [
  'bank',
  'self_check',
  'similar',
  'progress',
  'notebook',
  'mock',
  'map',
  'report',
  'public_pages',
  'teacher_packs',
  'passes',
  'photo_marking',
  'tutor',
  'guided',
  'levels',
  'weekly_paper',
  'family',
  'companion',
  'admission',
  'exam_history',
  'share_cards',
  'referral',
  'exam_season',
  'learn',
  'daily_cards',
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export interface ModuleDef {
  id: ModuleId;
  /** Short Arabic name for the admin page. */
  nameAr: string;
  /** One line in Arabic: what students lose when it is off. */
  descAr: string;
  /**
   * State when Zaid has never touched the switch. A paid module's effective default is its server setting:
   * on only where that env var is "1" (it is not, in production), and the switch can still turn it off.
   */
  defaultOn: boolean;
  /**
   * Paid AI modules also need a server setting (an env var only Zaid sets in Cloudflare), so one tap on the
   * phone can never start spending money by itself.
   */
  needsEnv?: 'PHOTO_MARKING' | 'TUTOR_LIVE';
  /** Web screens this module owns, as path patterns ('/q/:id/mark'). Links to them disappear when it is off. */
  screens: string[];
}

export const MODULES: Record<ModuleId, ModuleDef> = {
  bank: { id: 'bank', nameAr: 'بنك الأسئلة', descAr: 'قائمة الأسئلة وصفحة السؤال مع التلميحات والحل.', defaultOn: true, screens: ['/bank', '/bank/*', '/q/:id'] },
  self_check: { id: 'self_check', nameAr: 'التصحيح الذاتي', descAr: 'يكتب الطالب نتيجة كل خطوة ويصحّحها التطبيق مجاناً.', defaultOn: true, screens: ['/q/:id/mark'] },
  similar: { id: 'similar', nameAr: 'أسئلة مشابهة', descAr: 'بعد خطأ، يقترح سؤالاً مشابهاً للتدريب.', defaultOn: true, screens: [] },
  progress: { id: 'progress', nameAr: 'الرئيسية والتقدّم', descAr: 'الشاشة الرئيسية: الجاهزية لكل فصل وأسئلة اليوم.', defaultOn: true, screens: ['/home'] },
  notebook: { id: 'notebook', nameAr: 'دفتر الأخطاء', descAr: 'الأسئلة التي أخطأ فيها الطالب تعود بعد 3 و7 و14 يوماً.', defaultOn: true, screens: ['/mistakes'] },
  mock: { id: 'mock', nameAr: 'الامتحان التجريبي', descAr: 'امتحان قصير بوقت، سؤال من كل فصل.', defaultOn: true, screens: ['/mock'] },
  map: { id: 'map', nameAr: 'تاريخ الأسئلة', descAr: 'خريطة المواضيع ودرجاتها في الامتحانات السابقة.', defaultOn: true, screens: ['/map', '/map/backtest'] },
  report: { id: 'report', nameAr: 'الإبلاغ عن خطأ', descAr: 'زر «في خطأ؟» تحت السؤال يرسل لك بلاغاً.', defaultOn: true, screens: [] },
  public_pages: { id: 'public_pages', nameAr: 'صفحات الحلول العامة', descAr: 'صفحات حلول الأسئلة الوزارية لمحرّكات البحث.', defaultOn: true, screens: [] },
  teacher_packs: { id: 'teacher_packs', nameAr: 'حزم المدرّسين', descAr: 'المدرّس يشتري رموزاً لطلابه.', defaultOn: true, screens: ['/teachers', '/teacher/:token'] },
  passes: { id: 'passes', nameAr: 'اشتراك الطالب', descAr: 'الطالب يشترك بنفسه بمادة أو بالسنة كاملة.', defaultOn: true, screens: ['/passes', '/pass/:token'] },
  // Z25. Off until Zaid has seen real per-photo prices and a test on real handwriting. Needs PHOTO_MARKING=1 too.
  photo_marking: { id: 'photo_marking', nameAr: 'قراءة الحل بالصورة (مدفوع)', descAr: 'يصوّر الطالب حلّه، ويقرأه ذكاء اصطناعي رخيص ويقارن كل خطوة بالحل المحفوظ. نحو 0.0001 دولار للصورة.', defaultOn: false, needsEnv: 'PHOTO_MARKING', screens: ['/q/:id/photo'] },
  weekly_paper: { id: 'weekly_paper', nameAr: 'ورقة الأسبوع وبدون نت', descAr: 'ورقة كاملة بوقت الامتحان كل أسبوع، وحفظ المادة والحلول على الجهاز لوضع الطيران.', defaultOn: true, screens: ['/paper'] },
  family: { id: 'family', nameAr: 'بطاقة الأهل', descAr: 'الطالب يشارك رابطاً مع أهله يعرض جهد الأسبوع ومراجعة معاً للصغار. بلا حساب وبلا أسماء.', defaultOn: false, screens: ['/family/:token'] },
  tutor: { id: 'tutor', nameAr: 'المعلّم السقراطي (مدفوع)', descAr: 'يسأل الطالب سؤالاً بعد سؤال حتى يصل للحل بنفسه، ولا يعطي الجواب قبل المحاولة. كلفة صغيرة لكل رسالة.', defaultOn: false, needsEnv: 'TUTOR_LIVE', screens: [] },
  // Z28. Off until Zaid has reviewed a sample of the guiding questions. Stored text, no AI: costs nothing per use.
  guided: { id: 'guided', nameAr: 'سؤال يقرّبك', descAr: 'إذا أخطأ الطالب في خطوة، يسأله التطبيق سؤالاً قصيراً يوصله للفكرة قبل أن يرى الخطوة الصحيحة. مجاني وبلا ذكاء اصطناعي.', defaultOn: false, screens: [] },
  // Z28. Off until Zaid has seen it. Computed from marked work only; no AI.
  levels: { id: 'levels', nameAr: 'مستواك بكل موضوع', descAr: 'مستوى من 0 إلى 5 لكل موضوع، يرتفع فقط بحلول صحيحة بلا تلميح في سؤالين ويومين مختلفين، وينزل إذا ضاعت الدرجة بالمراجعة. الموضوع القوي يرجع منه سؤال بعد أسبوع.', defaultOn: false, screens: ['/levels'] },
  // Z20. Off until Zaid has seen it and accepts the assumed 2027 exam dates (season.ts EXAM_DATES). It needs
  // `progress` too: the companion replaces the home screen, which belongs to progress.
  companion: { id: 'companion', nameAr: 'رفيق السنة الوزارية', descAr: 'الرئيسية تصير رفيق السنة: العدّ للامتحان، جاهزية كل مادة، خطة اليوم، والمعدّل الذي تستهدفه. إذا أُطفئ تعود الرئيسية القديمة.', defaultOn: false, screens: ['/goal'] },
  // Z22. Off until Zaid has checked the published minimums against their sources (admission-data.ts).
  admission: { id: 'admission', nameAr: 'قبول: دليل القبول الجامعي', descAr: 'لطلاب السادس الإعدادي: حاسبة المعدّل، والحدود الدنيا للقبول في السنوات الماضية مع مصدر كل رقم، وخطوات التقديم. مجاني.', defaultOn: false, screens: ['/qabool'] },
  // Z16. Off until Zaid has approved real past papers: with none approved, every subject shows its empty state.
  exam_history: { id: 'exam_history', nameAr: 'سجل الأدوار', descAr: 'لكل مادة: أي موضوع جاء في أي سنة وأي دور، مع تاريخ الامتحان ورابط الورقة. سجل لما مضى فقط، من الأوراق الوزارية المعتمدة.', defaultOn: false, screens: ['/history', '/history/:exam'] },
  // Z26. Off until Zaid has seen the card. Costs nothing: the card is drawn on the student's phone.
  share_cards: { id: 'share_cards', nameAr: 'بطاقة المشاركة', descAr: 'صورة لأسبوع الطالب يرسلها لأصدقائه: الدرجات التي استرجعها والأسئلة التي حلّها. بلا اسم وبلا درجة من 100.', defaultOn: false, screens: ['/share'] },
  // Z26. Off until Zaid decides PLAN-2027 §H.11. The extras are photo markings, so it also waits for photo_marking.
  referral: { id: 'referral', nameAr: 'رمز الدعوة', descAr: 'رمز يعطيه الطالب لصديقه: الصديق يأخذ 3 تصحيحات بالصورة مجاناً، وصاحب الرمز 3 بعد أن يحل صديقه سؤالاً (حتى 5 أصدقاء). يعمل فقط والتصحيح بالصورة مشغّل.', defaultOn: false, screens: ['/invite', '/r/:code'] },
  // Z27. Off until Zaid has seen it and checked the dates on /dates (all 2027 dates are assumed until the ministry
  // announces). With it on, /home becomes the quiet exam-week screen, the results flow or the next round's track
  // when the calendar says so, and the usual home the rest of the year.
  exam_season: { id: 'exam_season', nameAr: 'موسم الامتحانات', descAr: 'في أسبوع الامتحانات تصير الرئيسية هادئة: مادة الغد فقط ومراجعة أخطائها، والمواد محفوظة على الجهاز لوقت قطع النت. بعد النتائج: إدخال الدرجات على الجهاز، ومسار الدور الثاني يفتح وحده لمن عنده مواد.', defaultOn: false, screens: ['/season/results'] },
  // Z29. Off until Zaid has read the lessons. Stored lessons, no AI: costs nothing per use. With it on, the
  // welcome flow ends on the subject's lessons instead of its question list, and random questions become
  // «اختبر نفسك».
  learn: { id: 'learn', nameAr: 'تعلّم أولاً', descAr: 'الطالب يختار المادة ثم الفصل ثم الموضوع: بطاقات قصيرة تشرح الفكرة بطريقة الكتاب، مثال محلول خطوة خطوة، «وين الغلط؟»، ثم 3 محاولات سهلة قبل أسئلة الوزاري. مجاني وبلا ذكاء اصطناعي.', defaultOn: false, screens: ['/learn', '/learn/*'] },
  // Z29. Off with `learn`: its cards come from the lessons. Scheduled on the phone; nothing sent to the server.
  daily_cards: { id: 'daily_cards', nameAr: 'بطاقات اليوم', descAr: 'عشر بطاقات قلّابة كل يوم من الدروس (قانون، مصطلح، خطوة)، والتي تخطئ فيها ترجع بكرة. سلسلة أيام متسامحة: يوم راحة لا يكسرها.', defaultOn: false, screens: ['/cards'] },
};

export const isModuleId = (s: string): s is ModuleId => (MODULE_IDS as readonly string[]).includes(s);

/** Switch keys as stored in `feature_switch.key`. */
export const moduleKey = (id: ModuleId) => `module:${id}`;
/** The switch_log key of a grade's switch. Since Z23 the switch itself is `grade.live`, not a feature_switch row. */
export const stageKey = (stage: number) => `stage:${stage}`;

/** What GET /api/modules returns: the effective state of every switch a student-facing screen needs. */
export interface ModuleState {
  modules: Record<ModuleId, boolean>;
  /** Every grade 1-12 by number ('1' … '12'): its switch (grade.live). A grade with no row reads as off. */
  stages: Record<string, boolean>;
}

export const DEFAULT_MODULE_STATE: ModuleState = {
  modules: Object.fromEntries(MODULE_IDS.map((id) => [id, MODULES[id].defaultOn && !MODULES[id].needsEnv])) as Record<ModuleId, boolean>,
  stages: { '6': true, '9': true, '12': true },
};

function matchPattern(pattern: string, path: string): boolean {
  const p = pattern.split('/').filter(Boolean);
  const s = path.split('/').filter(Boolean);
  if (p[p.length - 1] === '*') return s.length >= p.length - 1 && p.slice(0, -1).every((seg, i) => seg.startsWith(':') || seg === s[i]);
  if (p.length !== s.length) return false;
  return p.every((seg, i) => seg.startsWith(':') || seg === s[i]);
}

/** The module that owns a web screen, or null for core screens (landing, PIN, settings, review). */
export function moduleForScreen(path: string): ModuleId | null {
  const clean = path.split(/[?#]/)[0] ?? '';
  // Most specific first: '/q/:id/mark' belongs to self_check, '/q/:id' to bank.
  let best: { id: ModuleId; len: number } | null = null;
  for (const id of MODULE_IDS) {
    for (const pat of MODULES[id].screens) {
      if (matchPattern(pat, clean)) {
        const len = pat.split('/').length;
        if (!best || len > best.len) best = { id, len };
      }
    }
  }
  return best?.id ?? null;
}
