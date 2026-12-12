import type { SkillId } from "./progress";
export interface Point {
  x: number;
  y: number;
}
export interface StandardEquation { a: number; b: number; c: number }
export interface LinearSystem { first: StandardEquation; second: StandardEquation }
export type GraphModel =
  | { kind: "line"; slope: number; intercept: number }
  | { kind: "vertical"; x: number }
  | {
      kind: "curve";
      shape: "quadratic" | "absolute-value";
      scale: number;
      offset: number;
    }
  | { kind: "points"; points: Point[] };
export interface GraphSpec {
  inequalities?: { a: number; b: number; c: number; relation: '<' | '<=' | '>' | '>=' }[];
  secondLine?: { slope: number; intercept: number };
  domain?: { min: number; max: number };
  slopeTriangle?: boolean;
  model: GraphModel;
  description: string;
  points?: Point[];
  bounds?: { xMin: number; xMax: number; yMin: number; yMax: number };
  xLabel?: string;
  yLabel?: string;
}
export interface Hint {
  text: string;
}
export interface Misconception {
  id: string;
  feedback: string;
}
export interface Choice {
  id: string;
  label: string;
  misconception?: Misconception;
}
export interface ProblemStep {
  system?: LinearSystem;
  supportId?: SkillId;
  successMessage?: string;
  id: string;
  prompt: string;
  expression: string;
  skill: SkillId;
  choices: Choice[];
  answer: string;
  explanation: string;
  hints: Hint[];
  graph?: GraphSpec;
  pointChoices?: { choiceId: string; point: Point; label: string }[];
  table?: Point[];
}
export interface PracticeProblem {
  id: string;
  topicId: string;
  prompt: string;
  problemType:
    "evaluation" | "graph" | "features" | "slope" | "equation" | "model" | "system";
  difficulty: "introductory" | "standard";
  mode: "guided" | "independent";
  steps: ProblemStep[];
  answer: string;
  explanation: string;
  workedSolution: string[];
  solutionGraph?: GraphSpec;
}
