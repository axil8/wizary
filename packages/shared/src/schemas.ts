import * as v from 'valibot';

export const RedeemPinSchema = v.object({
  pin: v.pipe(v.string(), v.minLength(10), v.maxLength(20)),
  turnstileToken: v.optional(v.string()),
});

export const UploadRequestSchema = v.object({
  contentType: v.picklist(['image/jpeg', 'image/webp', 'image/png']),
  bytes: v.pipe(v.number(), v.integer(), v.minValue(1)),
});

export const MarkRequestSchema = v.object({
  questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  imageKey: v.pipe(v.string(), v.regex(/^img\/[0-9a-f]{64}$/)),
});

export const SelfCheckSchema = v.object({
  questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  /** Marks the student gives themself after reading the solution. */
  score: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(100)),
  source: v.picklist(['self', 'mock']),
  /** Optional: which solution steps lost marks (step order, from 1). Feeds the notebook. */
  lostSteps: v.optional(v.pipe(v.array(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(40))), v.maxLength(40))),
});

export const TutorSchema = v.object({
  questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  message: v.pipe(v.string(), v.minLength(1), v.maxLength(500)),
  /** Earlier turns of this chat, kept by the client (the server stores none). */
  history: v.optional(
    v.pipe(v.array(v.object({ role: v.picklist(['user', 'assistant']), text: v.pipe(v.string(), v.maxLength(1200)) })), v.maxLength(6)),
    [],
  ),
});

export const ReportSchema = v.object({
  questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  note: v.pipe(v.string(), v.maxLength(500)),
});

export const MockSubmitSchema = v.object({
  answers: v.pipe(
    v.array(v.object({ questionId: v.string(), score: v.pipe(v.number(), v.integer(), v.minValue(0)) })),
    v.maxLength(40),
  ),
});

/** One entitlement: a single exam subject, or (examSubjectId null) a whole stage and branch. */
export const EntitlementSchema = v.pipe(
  v.object({
    stage: v.picklist([6, 9, 12]),
    branch: v.picklist(['general', 'scientific', 'literary']),
    examSubjectId: v.nullable(v.pipe(v.string(), v.regex(/^[a-z0-9-]{2,40}$/))),
  }),
  v.check((g) => (g.stage === 12) === (g.branch !== 'general'), 'grade 12 needs a branch; grades 6 and 9 have none'),
);

/** The free self-check: each step's typed result or tick, or the picked option. */
export const CheckRequestSchema = v.object({
  questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
  answers: v.optional(
    v.pipe(
      v.array(v.object({
        order: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(40)),
        value: v.optional(v.pipe(v.string(), v.maxLength(200))),
        ticked: v.optional(v.boolean()),
      })),
      v.maxLength(40),
    ),
    [],
  ),
  choice: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(5))),
});

/** Open the next hint rung. `rung` must be exactly one more than the rungs already opened. */
export const HintNextSchema = v.object({
  rung: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(3)),
});
