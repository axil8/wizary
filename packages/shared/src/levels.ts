// Earned levels per topic (Z28), the skill map of Jane Street's socratic-tutor skill (MIT) on our data:
// 0 to 5, raised only by marked work, never by opening a question or reading a solution.
// "Levels are earned, not given": level 4 needs full marks with no hint on 2 different questions on 2 different
// days. A lost mark on the latest try brings the topic back to 3 at most, so a failed review lowers the level.

export type TopicLevel = 0 | 1 | 2 | 3 | 4 | 5;

/** One marked try on a question of the topic. */
export interface LevelAttempt {
  questionId: string;
  full: boolean;
  /** True when the student opened no hint on that question before (or at all). Timed papers count as unaided. */
  unaided: boolean;
  difficulty: 1 | 2 | 3;
  at: number;
}

export interface LevelEvidence {
  /** Questions of the topic the student opened help on or looked at, without a marked try. */
  touched: number;
  attempts: LevelAttempt[];
}

const DAY = 86_400_000;
/** A check at least this long after the first unaided full mark counts as "unprompted recall" for level 5. */
export const RECALL_GAP_DAYS = 7;

export const TOPIC_LEVEL_AR: Record<TopicLevel, { name: string; next: string }> = {
  0: { name: 'لم تبدأ', next: 'حل أي سؤال من هذا الموضوع.' },
  1: { name: 'تعرّفت عليه', next: 'صحّح حلّك لسؤال واحد على الأقل.' },
  2: { name: 'تتابع الحل', next: 'خذ الدرجة كاملة في سؤال واحد.' },
  3: { name: 'تحلّ بمساعدة', next: 'خذ الدرجة كاملة بلا تلميح في سؤالين مختلفين وبيومين مختلفين.' },
  4: { name: 'تحلّ وحدك', next: `حل سؤالاً صعباً بلا تلميح، ونجح في مراجعة بعد ${RECALL_GAP_DAYS} أيام على الأقل.` },
  5: { name: 'جاهز للامتحان', next: 'حافظ عليه: يرجع لك سؤال منه بين فترة وأخرى.' },
};

const dayOf = (t: number) => Math.floor(t / DAY);

export function topicLevel(e: LevelEvidence): TopicLevel {
  const tries = [...e.attempts].sort((a, b) => a.at - b.at);
  if (tries.length === 0) return e.touched > 0 ? 1 : 0;
  const full = tries.filter((a) => a.full);
  if (full.length === 0) return 2;
  const unaided = full.filter((a) => a.unaided);
  const questions = new Set(unaided.map((a) => a.questionId));
  const days = new Set(unaided.map((a) => dayOf(a.at)));
  let level: TopicLevel = questions.size >= 2 && days.size >= 2 ? 4 : 3;
  if (level === 4) {
    const first = unaided[0]!.at;
    const hard = unaided.some((a) => a.difficulty === 3);
    const recalled = unaided.some((a) => a.at - first >= RECALL_GAP_DAYS * DAY);
    if (hard && recalled) level = 5;
  }
  // A failed review lowers the level: the latest try lost marks → at most "can do with help".
  if (!tries[tries.length - 1]!.full && level > 3) level = 3;
  return level;
}

/** A topic due a check without warning: level 4 or 5 and no try for RECALL_GAP_DAYS days. */
export function dueForCheck(level: TopicLevel, lastAt: number | null, now: number): boolean {
  return level >= 4 && lastAt !== null && now - lastAt >= RECALL_GAP_DAYS * DAY;
}
