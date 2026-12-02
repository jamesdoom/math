import type { LinearSystem, Point, StandardEquation } from '../types/practice';
import { equation, formatNumber } from './linear';
import { formatStandard } from './systems';
export interface SubstitutionCase {
  id: string;
  isolated: 'x' | 'y';
  coefficient: number;
  constant: number;
  other: StandardEquation;
  solution: Point;
  rewrite?: StandardEquation;
  bothIsolated?: boolean;
}
export function remainingVariable(c: SubstitutionCase) { return c.isolated === 'x' ? 'y' : 'x'; }
export function replacementExpression(c: SubstitutionCase) {
  return equation(c.coefficient, c.constant).slice(4).replaceAll('x', remainingVariable(c));
}
export function isolatedEquation(c: SubstitutionCase) { return `${c.isolated} = ${replacementExpression(c)}`; }
function otherIsolatedEquation(c: SubstitutionCase) {
  const multiplier = c.isolated === 'y' ? c.other.b : c.other.a;
  const remainingCoefficient = c.isolated === 'y' ? c.other.a : c.other.b;
  const expression = equation(-remainingCoefficient / multiplier, c.other.c / multiplier).slice(4).replaceAll('x', remainingVariable(c));
  return `${c.isolated} = ${expression}`;
}
export function substitutionSystem(c: SubstitutionCase): LinearSystem {
  return { first: c.rewrite ?? (c.isolated === 'y'
    ? { a: -c.coefficient, b: 1, c: c.constant }
    : { a: 1, b: -c.coefficient, c: c.constant }), second: c.other };
}
export function substitutionContext(c: SubstitutionCase) {
  const first = c.rewrite ? formatStandard(c.rewrite) : isolatedEquation(c);
  const second = c.bothIsolated ? otherIsolatedEquation(c) : formatStandard(c.other);
  return `A: ${first}\nB: ${second}`;
}
export function substitutedEquation(c: SubstitutionCase) {
  if (c.bothIsolated) return `${replacementExpression(c)} = ${otherIsolatedEquation(c).split(' = ')[1]}`;
  return formatStandard(c.other).replaceAll(c.isolated, `(${replacementExpression(c)})`);
}
function sum(terms: { coefficient: number; variable: string }[]) {
  let result = '';
  for (const term of terms) {
    const n = term.coefficient;
    if (n === 0) continue;
    const magnitude = term.variable && Math.abs(n) === 1 ? '' : formatNumber(Math.abs(n));
    result += (result ? n < 0 ? ' − ' : ' + ' : n < 0 ? '−' : '') + magnitude + term.variable;
  }
  return result || '0';
}
export function substitutionReduction(c: SubstitutionCase) {
  const variable = remainingVariable(c);
  const multiplier = c.isolated === 'y' ? c.other.b : c.other.a;
  const plainCoefficient = variable === 'x' ? c.other.a : c.other.b;
  if (c.bothIsolated) {
    // Keep the displayed isolated forms: first set their expressions equal,
    // then move the other side's variable term using the same operation on both sides.
    const coefficient = c.coefficient + plainCoefficient / multiplier;
    const right = c.other.c / multiplier - c.constant;
    const expanded = `${sum([{ coefficient, variable }, { coefficient: c.constant, variable: '' }])} = ${formatNumber(c.other.c / multiplier)}`;
    const reduced = { a: variable === 'x' ? coefficient : 0, b: variable === 'y' ? coefficient : 0, c: right };
    return { variable, multiplier, coefficient, right, expanded, combined: expanded, reduced };
  }
  const product = { coefficient: multiplier * c.coefficient, variable };
  const constant = { coefficient: multiplier * c.constant, variable: '' };
  const plain = { coefficient: plainCoefficient, variable };
  const expanded = `${sum(c.isolated === 'x' ? [product, constant, plain] : [plain, product, constant])} = ${formatNumber(c.other.c)}`;
  const coefficient = plainCoefficient + product.coefficient;
  const right = c.other.c - constant.coefficient;
  const reduced = { a: variable === 'x' ? coefficient : 0, b: variable === 'y' ? coefficient : 0, c: right };
  const combined = `${sum([{ coefficient, variable }, constant])} = ${formatNumber(c.other.c)}`;
  return { variable, multiplier, coefficient, right, expanded, combined, reduced };
}
