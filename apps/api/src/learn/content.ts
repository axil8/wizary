// Learn-first lessons and the textbook method notes (Z29), bundled into the Worker: written ahead of time,
// so a student opening a lesson costs nothing. One file per exam subject in content/learn/; a test keeps
// this list in step with the folder.
import type { LearnFile, Lesson } from '@wizary/shared';
import g9Math from '../../../../content/learn/g9-math.json';
import g12SciMath from '../../../../content/learn/g12-sci-math.json';
import g12SciPhysics from '../../../../content/learn/g12-sci-physics.json';
import g12SciChemistry from '../../../../content/learn/g12-sci-chemistry.json';

export const LEARN_FILES: LearnFile[] = [g9Math as LearnFile, g12SciMath as LearnFile, g12SciPhysics as LearnFile, g12SciChemistry as LearnFile];

const byTopic = new Map<string, { lesson: Lesson; file: LearnFile }>();
for (const file of LEARN_FILES) for (const lesson of file.lessons) byTopic.set(lesson.topicId, { lesson, file });

export const lessonFor = (topicId: string) => byTopic.get(topicId) ?? null;
export const learnFileFor = (examSubjectId: string) => LEARN_FILES.find((f) => f.examSubjectId === examSubjectId) ?? null;
