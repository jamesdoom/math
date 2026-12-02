import { buildSubstitutionSteps, substitutionCases } from './chapter53Practice';
// Full lessons show the intermediate algebra. Short sessions keep three decisions
// and display the intervening work as a cue rather than asking for it from memory.
export const substitutionSessions = substitutionCases.map(c=>{
  const steps=buildSubstitutionSteps(c);
  return [steps.find(p=>p.id.endsWith('-replace'))!,steps.find(p=>p.id.endsWith('-solve'))!,steps.find(p=>p.id.endsWith('-finish'))!]
    .map((problem,move)=>({...problem,id:`c5-session-substitution-${c.id}-${move}`}));
});
