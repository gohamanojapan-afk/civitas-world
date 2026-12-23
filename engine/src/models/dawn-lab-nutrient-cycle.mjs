// All stocks kg element/m2; carbon growth and litter kg C/m2.
// External inputs and losses are explicit; mineral nutrients limit new biomass.
export function nutrientCycleStep(state,{growthDemand=0,litterFraction=0,decayFraction=0,inputs={},lossFractions={},ratios={N:0.025,P:0.002}}={}){
 const valid=v=>Number.isFinite(v)&&v>=0;
 if(![growthDemand,litterFraction,decayFraction].every(valid)||litterFraction>1||decayFraction>1)throw RangeError('nutrient flux');
 const available={},flux={},next={};
 for(const k of ['N','P']){
  const {live,organic,mineral}=state[k];
  const input=inputs[k]??0,lossFraction=lossFractions[k]??0,ratio=ratios[k];
  if(![live,organic,mineral,input,lossFraction,ratio].every(valid)||lossFraction>1||ratio<=0)throw RangeError('nutrient state');
  const litter=live*litterFraction;
  const released=(organic+litter)*decayFraction;
  const pool=mineral+input+released;
  const loss=pool*lossFraction;
  available[k]=pool-loss;
  next[k]={live:live-litter,organic:organic+litter-released,mineral:available[k]};
  flux[k]={input,loss,litter,released};
 }
 const growth=Math.min(growthDemand,available.N/ratios.N,available.P/ratios.P);
 for(const k of ['N','P']){
  const uptake=growth*ratios[k];
  next[k].live+=uptake;next[k].mineral=Math.max(0,next[k].mineral-uptake);
  const a=state[k],b=next[k],f=flux[k];
  f.uptake=uptake;f.residual=a.live+a.organic+a.mineral+f.input-f.loss-b.live-b.organic-b.mineral;
 }
 return {state:next,growth,limitation:growthDemand?growth/growthDemand:1,flux};
}
