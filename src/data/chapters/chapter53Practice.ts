import type { PracticeProblem } from '../../types/practice';
import { formatNumber } from '../../utils/linear';
import { formatPoint, formatStandard } from '../../utils/systems';
import { isolatedEquation, remainingVariable, replacementExpression, substitutedEquation, substitutionContext, substitutionReduction, substitutionSystem, type SubstitutionCase } from '../../utils/substitution';
import { question } from './practiceBuilders';

export const substitutionCases: SubstitutionCase[] = [
  { id: '0', isolated: 'y', coefficient: 2, constant: 1, other: {a:1,b:1,c:7}, solution:{x:2,y:5} },
  { id: '1', isolated: 'x', coefficient: 3, constant: -2, other: {a:1,b:2,c:8}, solution:{x:4,y:2} },
  { id: '2', isolated: 'y', coefficient: -1, constant: 4, other: {a:2,b:-3,c:3}, solution:{x:3,y:1} },
  { id: '3', isolated: 'x', coefficient: 2, constant: 3, other: {a:-2,b:1,c:-9}, solution:{x:5,y:1} },
  { id: '4', isolated: 'x', coefficient: -1, constant: 5, other: {a:1,b:-2,c:-1}, solution:{x:3,y:2}, rewrite:{a:2,b:2,c:10} },
  { id: '5', isolated: 'y', coefficient: 1, constant: -2, other: {a:2,b:1,c:7}, solution:{x:3,y:1}, bothIsolated:true },
];
const q = question;
const replacementProblems: PracticeProblem[] = [
  q('c5-sub-expression-0','substitution-expressions','Known: x = −2\nEquation: 3x + y = 4',
    'Replace only x. Which equation keeps the multiplication?', '3(−2) + y = 4', '3x means 3 times x. Replace x with the whole signed number −2.',
    [['3 − 2 + y = 4','The coefficient 3 multiplies x; replacing x must keep that multiplication.'],['3x − 2 = 4','Replace x, not the y-term.']],
    ['Put the value in parentheses where x was.','Keep 3 beside the parentheses and leave y alone.']),
  q('c5-sub-expression-1','substitution-expressions','Known: y = 3\nEquation: 2x − 4y = 6',
    'Replace y with 3. Which equation keeps its coefficient and sign?', '2x − 4(3) = 6', 'The entire y-term is −4y. It becomes −4(3).',
    [['2x + 4(3) = 6','Keep the original minus sign.'],['2x − 4 + 3 = 6','The term −4y means multiply, not add.']],
    ['Replace only the letter y.','Keep −4 multiplied by the replacement value.']),
  ...[substitutionCases[0],substitutionCases[1],substitutionCases[2]].map((c,i)=>{
    const expression = replacementExpression(c);
    const whole = substitutedEquation(c);
    const lostConstant = formatStandard(c.other).replaceAll(c.isolated, `(${expression.replace(/ [−+] \d+$/, '')})`);
    return q('c5-sub-expression-'+(i+2),'substitution-expressions',substitutionContext(c),
      `Replace ${c.isolated} in B with its WHOLE equal expression from A.`,whole,
      `${c.isolated} equals ${expression}. Place (${expression}) wherever ${c.isolated} appears in the OTHER equation. Keep the coefficient outside.`,
      [[lostConstant,'Use the whole expression, including the constant term.'],
       [formatStandard(c.other),'That is still the original equation. Replace the isolated letter so only the other variable remains.']],
      [`A tells you ${isolatedEquation(c)}.`, 'Use parentheses around every part of the replacement.']);
  }),
  q('c5-sub-expression-5','substitution-expressions','A: y = x − 2\nB: y = −2x + 7',
    'Both expressions equal y. Which equation sets those expressions equal?', 'x − 2 = −2x + 7',
    'The same y equals both expressions, so x − 2 and −2x + 7 must have the same value.',
    [['x − 2 = 2x + 7','Keep the negative sign in −2x.'],['x − 2 = −2x − 7','Keep the positive constant +7.']],
    ['Replace the y on one side with the other expression for y.','Copy both full expressions with their original signs.']),
];

export function buildSubstitutionSteps(c: SubstitutionCase): PracticeProblem[] {
  const context = substitutionContext(c), expression = replacementExpression(c);
  const reduction = substitutionReduction(c), variable = remainingVariable(c), known = c.solution[variable];
  const system = substitutionSystem(c);
  const check = `A checks: ${formatNumber(system.first.a*c.solution.x)} + (${formatNumber(system.first.b*c.solution.y)}) = ${formatNumber(system.first.c)}. B checks: ${formatNumber(system.second.a*c.solution.x)} + (${formatNumber(system.second.b*c.solution.y)}) = ${formatNumber(system.second.c)}.`;
  const prefix = 'c5-sub-step-'+c.id+'-';
  const asGuided = (p: PracticeProblem) => ({...p, mode:'guided' as const});
  const parts: PracticeProblem[] = [];
  if (c.rewrite) parts.push(q(prefix+'isolate','substitution-solving',context,
    `Get ${c.isolated} by itself in A before substituting.`,isolatedEquation(c),
    `Divide every term in A by ${formatNumber(c.isolated==='x'?c.rewrite.a:c.rewrite.b)}, then move the other variable term using the same inverse operation on both sides. This gives ${isolatedEquation(c)}.`,
    [[isolatedEquation({...c,coefficient:-c.coefficient}),'Move the other variable term using the inverse operation, keeping its sign.'],
     [isolatedEquation({...c,constant:c.rewrite.c}),'Divide the right-hand constant by the coefficient too.']],
    ['Use the same operations on BOTH sides of A.',`First divide by the coefficient of ${c.isolated}, then isolate that letter.`]));
  const replaced=q(prefix+'replace','substitution-expressions',context+(c.rewrite?'\nRewritten A: '+isolatedEquation(c):''),
    c.bothIsolated ? `Both equations give ${c.isolated}. Set their complete expressions equal.` : `Replace ${c.isolated} in B. Keep parentheses around the whole expression.`,substitutedEquation(c),
    `${c.isolated} equals ${expression}. Use that entire expression in the other equation${c.bothIsolated ? ', so the two expressions are equal' : ''}.`,
    [[formatStandard(c.other),'This still has both variables. Use the expression from A to replace one of them.'],
     [formatStandard({...c.other,c:c.other.c+1}).replaceAll(c.isolated,`(${expression})`),'Copy the other equation’s right side unchanged when substituting.']],
    [`Use ${isolatedEquation(c)}.`, 'Replace the letter, keeping its coefficient outside parentheses.']);
  replaced.steps[0].successMessage='You replaced a variable with its equal expression.';
  parts.push(replaced);
  const distributed=q(prefix+(c.bothIsolated?'balance':'distribute'),'substitution-solving',`${context}\nAfter replacing: ${substitutedEquation(c)}`,
    c.bothIsolated ? `Move the right side’s ${variable}-term to the left with the same inverse operation on both sides.` : 'Multiply the outside coefficient by EVERY term inside parentheses.', reduction.expanded,
    c.bothIsolated ? `Bring the variable terms together using the same inverse operation on BOTH sides, then combine them: ${reduction.expanded}.` : `The outside coefficient is ${formatNumber(reduction.multiplier)}. It multiplies both ${formatNumber(c.coefficient)}${variable} and ${formatNumber(c.constant)}.`,
    [[reduction.expanded.replace(/= .*/, '= '+formatNumber(c.other.c+1)), 'Check the right-hand constant. Apply only the stated operation, consistently on both sides.'],
     [substitutedEquation(c),c.bothIsolated ? 'The variable is still on both sides. Move the right-hand variable term using an inverse operation.' : 'This is the unexpanded expression. Multiply the coefficient by both terms.']],
    c.bothIsolated ? ['Undo the variable term on the right using the same operation on both sides.', 'Keep the constant terms separate from variable terms.'] : ['Keep the sign of the outside coefficient.','Multiply every term inside; a negative times a negative is positive.']);
  parts.push(distributed);
  if (!c.bothIsolated) parts.push(q(prefix+'combine','substitution-solving',`${context}\nExpanded: ${reduction.expanded}`,
    `Combine ONLY the like ${variable}-terms. Keep the separate constant in place.`,reduction.combined,
    `The signed coefficients combine to ${formatNumber(reduction.coefficient)}. The constant remains separate: ${reduction.combined}.`,
    [[formatStandard({...reduction.reduced,c:c.other.c}),'Keep the separate constant on the left until the next inverse-operation step.'],
     [reduction.expanded.replace(/= .*/, '= '+formatNumber(c.other.c+1)),'Combining like terms does not change the right-hand number.']],
    ['Add the signed coefficients of matching variable terms.', 'The constant term is not a variable term. Keep it separate.']));
  parts.push(q(prefix+'isolate-term','substitution-solving',`${context}\nNow: ${reduction.combined}`,
    'Undo the separate constant using the same operation on both sides.',formatStandard(reduction.reduced),
    `Keep the ${variable} coefficient ${formatNumber(reduction.coefficient)}. Use the inverse operation on both sides to get ${formatStandard(reduction.reduced)}.`,
    [[formatStandard({...reduction.reduced,c:reduction.right+1}),'Check the inverse operation on the constant. Use it on both sides.'],
     [reduction.combined,'This is the equation before undoing the constant. Use its inverse operation on both sides.']],
    ['Undo the separate constant; keep the variable term together.', 'Use the same addition or subtraction on both sides.']));
  const solved=q(prefix+'solve','substitution-solving',`${context}\nKeep: ${isolatedEquation(c)}\nAfter simplifying: ${formatStandard(reduction.reduced)}`,
    `Divide both sides by the coefficient. What is ${variable}?`,`${variable} = ${formatNumber(known)}`,
    `${formatNumber(reduction.right)} ÷ ${formatNumber(reduction.coefficient)} = ${formatNumber(known)}. Keep this value visible to find the other coordinate.`,
    [[`${variable} = ${formatNumber(-known)}`,'Keep the signs when dividing.'],[`${variable} = ${formatNumber(known+1)}`,'Check your value by multiplying it by the coefficient.']],
    ['Undo multiplication by the remaining coefficient.', `Use ${formatNumber(reduction.right)} ÷ ${formatNumber(reduction.coefficient)}.`]);
  solved.steps[0].successMessage='You solved the equation with one variable.';
  parts.push(solved);
  const finished=q(prefix+'finish','substitution-solving',`${context}\nKnown: ${variable} = ${formatNumber(known)}\nUse ${isolatedEquation(c)} to find ${c.isolated}.`,
    'Find the other value, write (x, y), and check both ORIGINAL equations.',formatPoint(c.solution),
    `${c.isolated} = ${formatNumber(c.coefficient)}(${formatNumber(known)}) + (${formatNumber(c.constant)}) = ${formatNumber(c.solution[c.isolated])}. ${check}`,
    [[formatPoint({x:c.solution.y,y:c.solution.x}),'Write x first, even when you found y first.'],
     [formatPoint({x:c.isolated==='x'?-c.solution.x:c.solution.x,y:c.isolated==='y'?-c.solution.y:c.solution.y}),'Keep the known coordinate, then carefully evaluate the other expression with its sign.']],
    ['Use the known value in the isolated equation.', 'After finding both numbers, check the same pair in each original equation.']);
  finished.steps[0].successMessage='You completed and checked the substitution solution.';
  parts.push(finished);
  return parts.map(asGuided);
}
const solvingProblems=substitutionCases.map(c=>{
  const steps=buildSubstitutionSteps(c);
  const proof=steps.at(-1)!;
  const problem=q('c5-sub-solve-'+c.id,'substitution-solving',substitutionContext(c),
    'Solve by substitution. Which ordered pair satisfies both original equations?',formatPoint(c.solution),proof.explanation,
    [[formatPoint({x:c.solution.y,y:c.solution.x}),'Keep the solution in (x, y) order. Check which value belongs to each variable.'],
     [formatPoint({x:c.solution.x+1,y:c.solution.y}),'Check the pair in BOTH originals. Recheck distribution, signs, and the inverse operation before the final division.']],
    [c.rewrite?'First isolate a variable in A by dividing every term, then subtracting the other term.':`Use ${isolatedEquation(c)} to replace ${c.isolated} in the other equation.`,
     `The one-variable equation is ${formatStandard(substitutionReduction(c).reduced)}. Solve it, then find the other variable.`]);
  problem.workedSolution=steps.map(p=>p.explanation);
  return problem;
});
export const methodCases = [
  { id:'0', context:'A: y = x − 1\nB: y = −x + 3', method:'Graphing', reason:'both equations are ready to plot',
    wrong:[['Elimination: the displayed y coefficients are opposites.','The displayed y coefficients are both +1, not opposites. Elimination can still be arranged.'],['Substitution: x is already isolated in both rows.','It is y, not x, that is isolated in these rows.']] as [string,string][] },
  { id:'1', context:'A: y = (1/2)x + 1\nB: y = −x + 4', method:'Graphing', reason:'both equations are in y = mx + b form',
    wrong:[['Elimination: the displayed y coefficients already add to zero.','Both displayed y terms have coefficient +1; adding them will not cancel.'],['Substitution: both rows give x by itself.','Both rows give y by itself. Substitution is possible, but this stated reason is inaccurate.']] as [string,string][] },
  { id:'2', context:'A: 2x + 3y = 11\nB: −2x + y = 1', method:'Elimination', reason:'adding cancels the opposite x coefficients',
    wrong:[['Substitution: y is already by itself in A.','A still has 2x beside 3y. You could rearrange first, but y is not isolated yet.'],['Graphing: both rows are already in y = mx + b form.','They would need rearranging before plotting from slope and intercept.']] as [string,string][] },
  { id:'3', context:'A: 3x − 2y = 4\nB: x + 2y = 8', method:'Elimination', reason:'adding cancels −2y and +2y',
    wrong:[['Substitution: x is already alone in B.','B has +2y next to x; x is not isolated yet.'],['Graphing: both equations already give y by itself.','Neither equation currently has y alone.']] as [string,string][] },
  { id:'4', context:'A: x = 2y − 1\nB: 3x + y = 11', method:'Substitution', reason:'x is isolated, so replace x in B with 2y − 1',
    wrong:[['Elimination: the x coefficients are already opposites.','The displayed x coefficients are +1 and +3, not opposites.'],['Graphing: both equations are already in y = mx + b form.','A gives x, and B is not in slope-intercept form.']] as [string,string][] },
  { id:'5', context:'A: y = −2x + 3\nB: 3x + 2y = 12', method:'Substitution', reason:'y is isolated in A and can replace y in B',
    wrong:[['Elimination: the displayed y coefficients already sum to zero.','The displayed y coefficients are +1 and +2, not opposites.'],['Graphing: B already gives y by itself.','B still has 3x and 2y together; it would need rearranging.']] as [string,string][] },
];
export const methodProblems=methodCases.map(c=>q('c5-method-'+c.id,'method-selection',c.context,
  'Which explanation accurately describes a convenient first method?',`${c.method}: ${c.reason}.`,
  `${c.reason[0].toUpperCase()+c.reason.slice(1)}. Other methods can also work. Choose a useful starting form, not a rule that one method is always required.`,c.wrong,
  ['Look for an isolated variable, ready-to-plot equations, or opposite coefficients.', 'Evaluate the REASON stated in each choice. More than one solving method may be possible.']));
export const section53Problems:PracticeProblem[]=[...replacementProblems,...solvingProblems,...methodProblems];
