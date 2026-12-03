// SM-10 approved design section 56. Pure eligibility; no event selection or writes.
export const liberationLaw = Object.freeze({
 id: 'WL-SM10-LIBERATION-THREE-FAILURES',
 source: Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/0574-assistant.txt',blob:'7fdd8f766f63f60e740ac7983439c27ac7d650c9',section:56}),
 threshold:3
});
export function evaluateLiberationLaw(input) {
 const {originalCivilization, movementId, militaryRecoveryPrimary, wars} = input;
 if(typeof originalCivilization !== 'boolean' || typeof militaryRecoveryPrimary !== 'boolean' || typeof movementId !== 'string' || !movementId || !Array.isArray(wars)) throw new TypeError('invalid law input');
 const seen = new Set();
 let failures=0;
 for(const w of wars){
  if(!w || typeof w.id !== 'string' || !w.id || typeof w.movementId !== 'string' || typeof w.ended !== 'boolean' || !['war','battle'].includes(w.kind) || !['failure','success','other','pending'].includes(w.outcome)) throw new TypeError('invalid history record');
  if(seen.has(w.id)) throw new TypeError('duplicate history id');
  seen.add(w.id);
  if(w.kind==='war' && w.movementId===movementId && w.ended && w.outcome==='failure') failures++;
 }
 const eligible=originalCivilization && militaryRecoveryPrimary && failures>=liberationLaw.threshold;
 return {lawId:liberationLaw.id,eligible,failures,hazard:null,effects:eligible?['end-primary-military-recovery-policy','relocate-authority-base-to-supporting-country-city']:[]};
}
