export const legacySkillIds = [
  'system-solutions', 'graphing-systems', 'solution-count',
  'elimination-add-subtract', 'elimination-scaling', 'back-substitution',
] as const;
export const section53SkillIds = ['substitution-expressions', 'substitution-solving', 'method-selection'] as const;
export const examSkillIds = ['word-systems', 'inequality-points', 'inequality-graphs', 'inequality-rewrite', 'inequality-models', 'inequality-systems', 'inequality-regions', 'constraint-models'] as const;
export const skillIds = [...legacySkillIds, ...section53SkillIds, ...examSkillIds] as const;
export type SkillId = (typeof skillIds)[number];
export type MasteryState = 'NOT_STARTED' | 'LEARNING' | 'PRACTICING' | 'MASTERED';
export interface SkillProgress { attempts: number; correct: number; independentAttempts: number; independentCorrect: number }
export interface StudentProgress {
  version: 1;
  skills: Record<SkillId, SkillProgress>;
  completedLessons: string[];
  lessonPositions: Record<string, number>;
  awardedSteps: string[];
  misconceptions: Record<string, number>;
  practiceEvidence: Record<string, 'correct' | 'incorrect' | 'assisted'>;
  xp: number;
}
