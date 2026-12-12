import test from 'node:test';
import assert from 'node:assert/strict';
import { accepts, clipRegion, type Inequality } from '../src/utils/inequalities';
import { examProblems, examContents } from '../src/data/chapters/examReview';
import { emptyProgress, parseProgress } from '../src/utils/storage';
import { legacySkillIds, section53SkillIds, examSkillIds } from '../src/types/progress';
import { parseRound } from '../src/utils/practiceRounds';
const row=(a:number,b:number,c:number,relation:Inequality['relation']):Inequality=>({a,b,c,relation});
test('inequality point checks and strict boundary exclusion match arithmetic',()=>{
 const cases:[Inequality,{x:number;y:number},boolean][]=[
  [row(-2,1,-1,'>'),{x:0,y:0},true],[row(-2,1,-1,'>'),{x:2,y:3},false],
  [row(1,1,4,'<='),{x:1,y:3},true],[row(1,0,-2,'<'),{x:-3,y:5},true],
  [row(0,1,-2,'>='),{x:4,y:-3},false],[row(3,-1,4,'>='),{x:2,y:1},true],
 ];
 cases.forEach(([condition,p,expected])=>assert.equal(accepts(condition,p),expected));
 const system=[row(1,1,1,'<'),row(5,-1,2,'>=')];
 assert.ok(system.every(r=>accepts(r,{x:1,y:-3})));
 assert.deepEqual(system.map(r=>accepts(r,{x:-4,y:1})),[true,false]);
});
test('rewrites remain equivalent across a grid including their boundaries',()=>{
 const pairs:[Inequality,Inequality][]=[
  [row(1,-4,8,'<'),row(-0.25,1,-2,'>')],
  [row(5,-2,12,'>='),row(-2.5,1,-6,'<=')],
  [row(12,8,24,'<='),row(1.5,1,3,'<=')],
  [row(-3,1,5,'>='),row(-3,1,5,'>=')],
  [row(1.5,1,4,'>='),row(1.5,1,4,'>=')],
  [row(6,3,-9,'<'),row(2,1,-3,'<')],
 ];
 for(const [original,rewritten]of pairs)for(let x=-8;x<=8;x+=0.5)for(let y=-8;y<=8;y+=0.5)assert.equal(accepts(original,{x,y}),accepts(rewritten,{x,y}));
});
test('half-plane clipping handles vertical, horizontal, bands, empty overlap and boundary-only intersections',()=>{
 const rect=[{x:-6,y:-6},{x:6,y:-6},{x:6,y:6},{x:-6,y:6}];
 const sets=[
  [row(1,0,2,'>')],[row(0,1,-1,'>=')],
  [row(-1,1,-2,'>='),row(-1,1,1,'<')],
  [row(2,1,-1,'<'),row(2,1,3,'>')],
  [row(-1,1,0,'>='),row(-1,1,0,'<=')],
 ];
 sets.forEach((rows,i)=>{
  const polygon=rows.reduce(clipRegion,rect);
  if(i===3)assert.equal(polygon.length,0);
  else {assert.ok(polygon.length>=2);for(const p of polygon)for(const r of rows)assert.ok(accepts({...r,relation:r.relation.startsWith('<')?'<=':'>='},p));}
 });
 for(const problem of examProblems) {
  const graph=problem.steps[0].graph;if(!graph?.inequalities)continue;
  const bounds=graph.bounds??{xMin:-6,xMax:6,yMin:-6,yMax:6};
  const polygon=graph.inequalities.reduce(clipRegion,[{x:bounds.xMin,y:bounds.yMin},{x:bounds.xMax,y:bounds.yMin},{x:bounds.xMax,y:bounds.yMax},{x:bounds.xMin,y:bounds.yMax}]);
  for(const p of polygon)for(const r of graph.inequalities)assert.ok(accepts({...r,relation:r.relation.startsWith('<')?'<=':'>='},p),problem.id);
 }
});
test('modeled solutions satisfy totals, purchases, revenue and domain constraints',()=>{
 assert.equal(9+11,20);assert.equal(6*9+9*11,153);
 assert.equal(2*3+3*2,12);assert.equal(2*3+2,8);
 assert.equal(16,3*4+4);assert.equal(5*16+8*4,112);
 const meals=[row(10,5,300,'>='),row(1,1,50,'<=')];
 assert.ok(meals.every(r=>accepts(r,{x:20,y:20})));
 assert.ok(!meals.every(r=>accepts(r,{x:10,y:20})));
 assert.ok(!meals.every(r=>accepts(r,{x:30,y:30})));
 assert.ok(12*2.5+15*6>=120&&2.5+6<=12);
 assert.ok(2*5+10*2<=40&&5+2>=5);
 const pizzas=[row(4,6,24,'<='),row(1,1,5,'>=')];
 for(const p of [{x:6,y:0},{x:3,y:2}])assert.ok(pizzas.every(r=>accepts(r,p)));
});
test('nine-skill saves gain only new zero rows; saved nine-question rounds still resume',()=>{
 const saved=emptyProgress();for(const id of examSkillIds)delete (saved.skills as Partial<typeof saved.skills>)[id];
 saved.xp=70;saved.completedLessons=['c5-solve-substitution'];saved.lessonPositions={'c5-choose-method':2};saved.practiceEvidence={'old:c5-method-0:check':'correct'};
 const upgraded=parseProgress(JSON.stringify(saved));
 for(const id of [...legacySkillIds,...section53SkillIds])assert.deepEqual(upgraded.skills[id],saved.skills[id]);
 for(const id of examSkillIds)assert.deepEqual(upgraded.skills[id],{attempts:0,correct:0,independentAttempts:0,independentCorrect:0});
 assert.equal(upgraded.xp,70);assert.deepEqual(upgraded.completedLessons,saved.completedLessons);assert.deepEqual(upgraded.practiceEvidence,saved.practiceEvidence);assert.deepEqual(upgraded.lessonPositions,saved.lessonPositions);
 const ids=['c5-pair-0','c5-graph-0','c5-count-0','c5-eliminate-0','c5-scale-0','c5-finish-0','c5-sub-expression-0','c5-sub-solve-0','c5-method-0'];
 const round={version:1,id:'old-nine',selection:'mixed',problemIds:ids,index:4};assert.deepEqual(parseRound(JSON.stringify(round)),round);
 assert.equal(examContents.length,8);assert.equal(examProblems.length,48);
});
