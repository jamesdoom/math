import type { GraphSpec, PracticeProblem, LinearSystem } from '../../types/practice';
import type { SkillId } from '../../types/progress';
import { formatSystem } from '../../utils/systems';
export function withSystem(problem: PracticeProblem, system: LinearSystem): PracticeProblem {
  return { ...problem, steps: problem.steps.map(step => ({ ...step, system,
    expression: step.expression.replace(formatSystem(system), '').trim(),
  })) };
}
export function question(
  id: string, skill: SkillId, expression: string, prompt: string, answer: string,
  explanation: string, wrong: [string, string][], hints: string[], graph?: GraphSpec,
): PracticeProblem {
  const choices = [{ id: 'correct', label: answer }, ...wrong.map(([label, feedback], i) => ({
    id: 'error' + i, label, misconception: { id: skill + ':' + id + ':error' + i, feedback },
  }))];
  const offset = Array.from(id).reduce((sum, c) => sum + c.charCodeAt(0), 0) % choices.length;
  return {
    id, topicId: skill, prompt: 'One decision at a time. Help is available.', problemType: 'system',
    difficulty: 'introductory', mode: 'independent', answer, explanation,
    steps: [{ id: 'check', skill, expression, prompt, answer: 'correct', explanation,
      choices: [...choices.slice(offset), ...choices.slice(0, offset)], hints: hints.map(text => ({ text })), graph }],
    workedSolution: [expression, ...hints, explanation],
  };
}
