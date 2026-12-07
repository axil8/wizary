// Every UI string lives here. Iraqi-neutral Modern Standard Arabic; English digits only.
import { PRODUCT_NAME } from '@wizary/shared';

const BASE = {
  appName: PRODUCT_NAME,
  tagline: 'اعرف وين تخسر الدرجات قبل الامتحان الوزاري.',
  disclaimer: 'غير رسمي · لا علاقة له بوزارة التربية العراقية',
  welcomeBody: 'أسئلة تدريب بأسلوب الامتحان الوزاري بحلول مفصّلة ودرجة لكل خطوة، للسادس الإعدادي والثالث المتوسط والسادس الابتدائي. حل على الورقة، اكتب ناتج كل خطوة، ونقول لك أي خطوة أخذت درجتها وأي خطوة ضاعت.',
  enterPin: 'أدخل رمز الاشتراك',
  tryFree: 'ابدأ مجاناً',
  sample: 'نموذج تجريبي',
  sampleNote: 'سؤال تجريبي كتبناه بأسلوب الوزاري للتجربة. ليس من امتحان سابق، ولا يحمل سنة ولا دوراً.',
  retry: 'إعادة المحاولة',
  loadError: 'ما قدرنا نحمّل البيانات. تأكد من الاتصال وحاول مرة ثانية.',
  back: 'رجوع',
  mainNav: 'التنقل الرئيسي',
  loading: 'جارٍ التحميل',
  difficulty: ['', 'سهل', 'متوسط', 'صعب'] as const,
  chapterPrefix: 'ف',
  all: 'الكل',
  bankTitle: 'بنك الأسئلة',
  bankEmpty: 'لا توجد أسئلة في هذا الفصل بعد',
  bankEmptyBody: 'نضيف الأسئلة بعد مراجعة المدرّس. جرّب فصلاً آخر.',
  hint: 'تلميح',
  solution: 'الحل خطوة بخطوة',
  showSolution: 'اعرض الحل',
  hideSolution: 'أخفِ الحل',
  step: 'خطوة',
  total: 'المجموع',
  markMine: 'صحّح حلّي',
  hints: 'تلميحات',
  hintNext: 'أعطني تلميحاً',
  hintMore: 'التلميح التالي',
  hintKinds: { nudge: 'من وين تبدأ', goal: 'هدف الخطوة التالية', step: 'الخطوة التالية مكتوبة' },
  hintsDone: 'هذه كل التلميحات. الحل صار مفتوحاً تحت.',
  hintsIntro: 'حاول وحدك أولاً. إذا وقفت، افتح تلميحاً واحداً وارجع للورقة.',
  solutionLocked: 'الحل مقفول حتى تحاول',
  solutionLockedBody: 'حل السؤال على ورقتك أولاً، ثم افتح الحل وقارن. أو افتح التلميحات الثلاثة.',
  solutionUnlock: 'حلّيته على الورق، أرني الحل',
  whyLoses: 'ليش تضيع الدرجة هنا؟',
  noHints: 'لا توجد تلميحات لهذا السؤال بعد.',
  selfCheckTitle: 'بعد ما تقارن حلّك: كم درجة أخذت؟',
  selfCheckSaved: 'سجّلنا درجتك.',
  askWhy: 'ليش؟ اسأل عن الحل',
  reportMistake: 'بلّغ عن خطأ',
  tabs: { home: 'الرئيسية', bank: 'البنك', map: 'الخريطة', mistakes: 'أخطائي' },
} as const;

type Widen<T> = T extends string ? string : T extends readonly string[] ? readonly string[] : { -readonly [K in keyof T]: Widen<T[K]> };
type Strings = { -readonly [K in keyof typeof BASE]: Widen<(typeof BASE)[K]> };

/**
 * Wording by age (Z23). Grades 10-12 and 7-9 read the base lines above. Younger bands get shorter sentences
 * in plainer words: early = grades 1-3 (a parent usually reads along), primary = 4-6. Every word used here is
 * in `content/wordlists/young-ar.txt`; a test keeps it so (apps/web/test/wording.test.ts).
 */
export const BAND_WORDS: Record<'early' | 'primary', Partial<Strings>> = {
  early: {
    hint: 'مساعدة',
    hints: 'مساعدة',
    hintNext: 'ساعدني',
    hintMore: 'ساعدني أكثر',
    hintKinds: { nudge: 'من أين أبدأ؟', goal: 'ماذا أفعل الآن؟', step: 'الخطوة التالية' },
    hintsIntro: 'جرّب وحدك أولاً. إذا احتجت مساعدة، اضغط «ساعدني».',
    hintsDone: 'انتهت المساعدة. الحل مفتوح الآن تحت.',
    noHints: 'لا توجد مساعدة لهذا السؤال.',
    solution: 'الحل',
    showSolution: 'أرني الحل',
    hideSolution: 'أخفِ الحل',
    solutionLocked: 'الحل ينتظرك',
    solutionLockedBody: 'حلّ السؤال في دفترك أولاً، ثم افتح الحل.',
    solutionUnlock: 'حللته، أرني الحل',
    whyLoses: 'أين يخطئ الطلاب هنا؟',
    selfCheckTitle: 'قارن حلّك: كم درجة أخذت؟',
    selfCheckSaved: 'أحسنت، حفظنا درجتك.',
    markMine: 'صحّح حلّي',
    bankEmpty: 'لا توجد أسئلة هنا بعد',
    bankEmptyBody: 'جرّب درساً آخر.',
    loadError: 'لم يعمل التحميل. جرّب مرة ثانية.',
  },
  primary: {
    hintNext: 'أعطني مساعدة',
    hintMore: 'مساعدة أخرى',
    hintKinds: { nudge: 'من أين أبدأ؟', goal: 'ماذا أفعل في الخطوة التالية؟', step: 'الخطوة التالية مكتوبة' },
    hintsIntro: 'حاول وحدك أولاً. إذا توقفت، افتح مساعدة واحدة وارجع لدفترك.',
    hintsDone: 'هذه كل المساعدة. الحل مفتوح الآن تحت.',
    solutionLocked: 'الحل مقفل حتى تحاول',
    solutionLockedBody: 'حلّ السؤال في دفترك أولاً، ثم افتح الحل وقارن.',
    solutionUnlock: 'حللته في دفتري، أرني الحل',
    whyLoses: 'أين يخطئ الطلاب هنا؟',
    selfCheckTitle: 'قارن حلّك بالحل: كم درجة أخذت؟',
    selfCheckSaved: 'حفظنا درجتك.',
    bankEmptyBody: 'نضيف الأسئلة بعد مراجعتها. جرّب درساً آخر.',
  },
};

/** The lines every screen reads. `applyBandWords` swaps them for the student's age band. */
export const S: Strings = { ...BASE };

export function applyBandWords(band: string) {
  Object.assign(S, BASE, band === 'early' || band === 'primary' ? BAND_WORDS[band] : {});
}

export const BASE_WORDS = BASE;
