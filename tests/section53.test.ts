import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSubstitutionSteps, section53Problems, substitutionCases, methodCases, methodProblems } from '../src/data/chapters/chapter53Practice';
import { substitutionContext, substitutionReduction, substitutionSystem, substitutedEquation, isolatedEquation } from '../src/utils/substitution';
import { solveSystem, satisfies, formatPoint } from '../src/utils/systems';
import { lessons, guidedProblems } from '../src/data/chapters/chapter5';
import { independentProblems } from '../src/data/chapters/chapter5Practice';
import { sessionSets } from '../src/data/chapters/chapter5Sessions';
import { legacySkillIds, section53SkillIds } from '../src/types/progress';
import { emptyProgress, parseProgress } from '../src/utils/storage';
import { createRound, parseRound } from '../src/utils/practiceRounds';
import { createSession, parseSession } from '../src/utils/shortSession';
import { recordProgressAttempt, markProgressAssisted } from '../src/utils/progress';

const pairs=[{x:2,y:5},{x:4,y:2},{x:3,y:1},{x:5,y:1},{x:3,y:2},{x:3,y:1}];
test('5.3 authored pairs satisfy both original equations and preserve rearranged equations',()=>{
 substitutionCases.forEach((c,i)=>{
  assert.deepEqual(c.solution,pairs[i]);const original=substitutionSystem(c);
  const solution=solveSystem(original);assert.equal(solution.kind,'one');if(solution.kind==='one')assert.deepEqual(solution.point,pairs[i]);
  assert.ok(satisfies(original.first,pairs[i]));assert.ok(satisfies(original.second,pairs[i]));
  assert.equal(c.solution[c.isolated],c.coefficient*c.solution[c.isolated==='x'?'y':'x']+c.constant);
  assert.equal(buildSubstitutionSteps(c).at(-1)?.answer,formatPoint(pairs[i]));
 });
});
test('replacement and negative distribution keep the full expression, coefficient and original right side',()=>{
 assert.equal(substitutedEquation(substitutionCases[0]),'x + (2x + 1) = 7');
 assert.equal(substitutedEquation(substitutionCases[1]),'(3y − 2) + 2y = 8');
 assert.equal(substitutedEquation(substitutionCases[2]),'2x − 3(−x + 4) = 3');
 assert.equal(substitutionReduction(substitutionCases[2]).expanded,'2x + 3x − 12 = 3');
 assert.equal(substitutionReduction(substitutionCases[3]).expanded,'−4y − 6 + y = −9');
 assert.equal(isolatedEquation(substitutionCases[4]),'x = −y + 5');
 assert.equal(substitutedEquation(substitutionCases[5]),'x − 2 = −2x + 7');
 assert.equal(substitutionReduction(substitutionCases[5]).expanded,'3x − 2 = 7');
 assert.match(substitutionContext(substitutionCases[4]),/2x \+ 2y = 10/);
 const expectedCoefficients=[3,5,5,-3,-3,3],rightSides=[6,10,15,-3,-6,9];
 substitutionCases.forEach((c,i)=>{const r=substitutionReduction(c);assert.equal(r.coefficient,expectedCoefficients[i]);assert.equal(r.right,rightSides[i]);assert.equal(r.coefficient*c.solution[r.variable],r.right);});
});
test('new lessons cover expression replacement, a granular full solve, and nonexclusive method choice',()=>{
 const section=lessons.filter(l=>l.section==='5.3');assert.equal(section.length,3);
 assert.deepEqual(section.map(l=>l.id),['c5-substitute-expressions','c5-solve-substitution','c5-choose-method']);
 assert.ok(section.every(l=>l.source.includes('pages 5–7')));
 assert.equal(guidedProblems.find(p=>p.id==='c5-guided-sub-solve')?.steps.length,7);
 assert.equal(section53Problems.length,18);for(const skill of section53SkillIds)assert.equal(section53Problems.filter(p=>p.steps[0].skill===skill).length,6);
 assert.equal(methodCases.filter(c=>c.method==='Graphing').length,2);assert.equal(methodCases.filter(c=>c.method==='Elimination').length,2);assert.equal(methodCases.filter(c=>c.method==='Substitution').length,2);
 assert.ok(methodProblems.every(p=>p.explanation.includes('Other methods can also work')));
 assert.ok(section53Problems.find(p=>p.id==='c5-sub-expression-5')?.answer==='x − 2 = −2x + 7');
 for(const [i,moves] of sessionSets.substitution.entries())assert.equal(moves[2].answer,formatPoint(pairs[i]));
});
test('existing 5.1/5.2 lesson, problem, guided and session IDs stay stable',()=>{
 assert.deepEqual(lessons.slice(0,6).map(l=>l.id),['c5-pair-meaning','c5-graph-intersections','c5-count-solutions','c5-eliminate','c5-scale-equations','c5-finish-check']);
 const prefixes=['pair','graph','count','eliminate','scale','finish'];
 assert.deepEqual(independentProblems.slice(0,36).map(p=>p.id),prefixes.flatMap(prefix=>Array.from({length:6},(_,i)=>'c5-'+prefix+'-'+i)));
 assert.deepEqual(guidedProblems.slice(0,6).map(p=>p.id),['c5-guided-pairs','c5-guided-graph','c5-guided-count','c5-guided-eliminate','c5-guided-scale','c5-guided-finish']);
 for(const kind of ['graph','elimination','scaling'] as const)for(const [set,moves]of sessionSets[kind].entries())assert.deepEqual(moves.map(p=>p.id),[0,1,2].map(move=>`c5-session-${kind}-${set}-${move}`));
});
test('an actual six-skill v1 save upgrades in place without losing scores, XP, IDs or evidence',()=>{
 const old={version:1,skills:Object.fromEntries(legacySkillIds.map((id,i)=>[id,{attempts:10+i,correct:8,independentAttempts:5,independentCorrect:4}])),
  completedLessons:['c5-pair-meaning'],lessonPositions:{'c5-graph-intersections':2},awardedSteps:['c5-pair-0:check'],misconceptions:{'old-mistake':2},
  practiceEvidence:{'old-round:c5-pair-0:check':'incorrect','old-round:c5-graph-0:check':'assisted'},xp:70};
 const upgraded=parseProgress(JSON.stringify(old));
 for(const id of legacySkillIds)assert.deepEqual(upgraded.skills[id],old.skills[id]);
 for(const key of ['xp','completedLessons','lessonPositions','awardedSteps','misconceptions','practiceEvidence'] as const)assert.deepEqual(upgraded[key],old[key]);
 for(const id of section53SkillIds)assert.deepEqual(upgraded.skills[id],{attempts:0,correct:0,independentAttempts:0,independentCorrect:0});
 assert.deepEqual(parseProgress(JSON.stringify(upgraded)),upgraded);
 // Missing legacy fields remain corruption, rather than being silently invented.
 const corrupt={...old,skills:{...old.skills,'system-solutions':null}};assert.deepEqual(parseProgress(JSON.stringify(corrupt)),emptyProgress());
});
test('unfinished and finished six-question mixed rounds resume unchanged, while new rounds sample six exam skills',()=>{
 const ids=legacySkillIds.map(skill=>independentProblems.find(p=>p.steps[0].skill===skill)!.id);
 const old={version:1,id:'saved-mixed',selection:'mixed',problemIds:ids,index:2};assert.deepEqual(parseRound(JSON.stringify(old)),old);
 assert.equal(parseRound(JSON.stringify({...old,index:6}))?.index,6);
 assert.equal(createRound('mixed',{},'new').problemIds.length,6);
 assert.equal(parseRound(JSON.stringify({...old,problemIds:[...ids.slice(0,5),'c5-sub-expression-0']}))?.problemIds.length,6);
 const focused={...old,selection:'system-solutions',problemIds:['c5-pair-0','c5-pair-1','c5-pair-2'],index:1};assert.deepEqual(parseRound(JSON.stringify(focused)),focused);
 const savedSession=createSession(3,3,'scaling');savedSession.completed=1;assert.deepEqual(parseSession(JSON.stringify(savedSession)),savedSession);
});
test('assistance and refresh still preserve first-answer evidence on the new substitution skills',()=>{
 let p=emptyProgress();const key='round:c5-sub-solve-0:check';p=markProgressAssisted(p,key);
 p=recordProgressAttempt(parseProgress(JSON.stringify(p)),{skill:'substitution-solving',correct:true,independent:true,stepKey:'c5-sub-solve-0:check',evidenceKey:key});
 assert.equal(p.skills['substitution-solving'].independentAttempts,0);assert.equal(p.practiceEvidence[key],'assisted');
 const wrongKey='round:c5-sub-expression-0:check';const a={skill:'substitution-expressions' as const,correct:false,independent:true,stepKey:'c5-sub-expression-0:check',evidenceKey:wrongKey};
 p=recordProgressAttempt(p,a);p=recordProgressAttempt(parseProgress(JSON.stringify(p)),{...a,correct:true});assert.equal(p.skills[a.skill].independentAttempts,1);assert.equal(p.skills[a.skill].independentCorrect,0);
});
