// The AI boundary. Everything that calls a model goes through AiClient,
// so dev and tests run on a deterministic mock and production on Claude.
import type { SolutionStep } from '@wizary/shared';

export interface MarkInput {
  questionId: string;
  questionMd: string;
  marks: number;
  steps: SolutionStep[];
  image: { bytes: Uint8Array; mediaType: string; sha256: string; url?: string };
}

/** Raw per-step output before the server clamps it. */
export interface RawStepVerdict {
  order: number;
  awarded: number;
  reason: string;
  fix: string | null;
}

export interface RawMarking {
  unreadable: boolean;
  steps: RawStepVerdict[];
  summary: string;
}

export interface TutorInput {
  questionMd: string;
  steps: SolutionStep[];
  /** Earlier turns of this question's tutor chat, oldest first. */
  history: { role: 'user' | 'assistant'; text: string }[];
  message: string;
  /** From the server's record of this student (hints opened, attempt made), never from the chat. */
  policy: import('./socratic').TutorPolicy;
}

export interface Usage {
  engine: string;
  inputTokens: number;
  outputTokens: number;
  costMicroUsd: number;
}

export interface AiClient {
  readonly engine: string;
  mark(input: MarkInput): Promise<{ result: RawMarking; usage: Usage }>;
  tutor(input: TutorInput): Promise<{ text: string; offTopic: boolean; usage: Usage }>;
}
