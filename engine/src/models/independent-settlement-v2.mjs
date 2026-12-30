// Revised independent SET model, stage S1: pure phases 1–4, no annual transition.
// F,I,Q order. Resource potentials are non-depleting. S=1 is a reference, not a cap.
const finiteNonnegative = n => Number.isFinite(n) && n >= 0;
const triple = a => Array.isArray(a) && a.length === 3 && a.every(finiteNonnegative);
export function evaluatePhases1234({N,K,S,R,V}) {
  if(![N,K,S].every(finiteNonnegative)||N===0||!triple(R)||!triple(V)) throw new RangeError("positive population and nonnegative finite inputs required");
  // Phase 1: identical basic assignment to each of the three industries.
  const B=2*N/3,U=N-B,Lbase=[B/3,B/3,B/3];
  // Phase 2: current-year S is used; next S never feeds current production.
  const Pbase=R.map((r,i)=>r*Lbase[i]*S);
  // Phase 3: annual standard maintenance demand.
  const D=[N,K,N],E=V.map((v,i)=>v-D[i]);
  // Phase 4: food is limited to need; industrial and luxury surplus are used for expansion/happiness.
  // No departure or reserved stock in this isolated phase; migration exact ledger is later.
  const C=[Math.min(V[0],D[0]),V[1],V[2]];
  const remaining=V.map((v,i)=>v-C[i]),unmet=D.map((d,i)=>Math.max(0,d-C[i]));
  const Knext=C[1],f=C[0]/N,Snext=f*(Knext/N)*(C[2]/N);
  if(![...Pbase,...C,...remaining,...unmet,Knext,f,Snext].every(finiteNonnegative))throw new RangeError("nonfinite derived state");
  return {B,U,Lbase,Pbase,D,E,C,remaining,unmet,Knext,f,Snext};
}

// S2: pure allocation; caller supplies next-year forecast explicitly.
// Constant-objective ties remain unassigned, rather than inventing a priority.
export function optimizeIndustryLuxury(W,I0,Q0,pI,pQ) {
  if(![W,I0,Q0,pI,pQ].every(finiteNonnegative))throw new RangeError("nonnegative finite optimizer inputs required");
  if(W===0)return {I:0,Q:0,unassigned:0,tie:false};
  if(pI>0&&pQ>0){
    const x=Math.max(0,Math.min(W,(W+Q0/pQ-I0/pI)/2));
    if(!finiteNonnegative(x))throw new RangeError("nonfinite optimum");
    return {I:x,Q:W-x,unassigned:0,tie:false};
  }
  if(pI>0&&Q0>0)return {I:W,Q:0,unassigned:0,tie:false};
  if(pQ>0&&I0>0)return {I:0,Q:W,unassigned:0,tie:false};
  return {I:0,Q:0,unassigned:W,tie:true};
}
export function evaluatePhases56(input,forecast) {
  if(!triple(forecast))throw new RangeError("explicit finite nonnegative forecast required");
  const y=evaluatePhases1234(input);
  const p=input.R.map(r=>r*input.S);
  const available=y.remaining.map((v,i)=>v+y.Pbase[i]);
  const shortage=forecast.map((d,i)=>Math.max(0,d-available[i]));
  const needed=shortage.map((v,i)=>p[i]>0?v/p[i]:0);
  const total=needed.reduce((a,b)=>a+b,0);
  if(![...p,...available,...needed,total].every(finiteNonnegative))throw new RangeError("nonfinite allocation");
  const scale=total>y.U?y.U/total:1;
  const a=needed.map(v=>v*scale);
  let W=Math.max(0,y.U-a.reduce((s,v)=>s+v,0));
  // Stage 5b: ensure the maximum growth food target, without counting migration twice.
  const afterA=available.map((v,i)=>v+p[i]*a[i]);
  const target=1.02*input.N;
  const food=p[0]>0?Math.min(W,Math.max(0,target-afterA[0])/p[0]):0;
  W-=food;
  // Stage 5c: maximize the product of available industrial and luxury units.
  const optimum=optimizeIndustryLuxury(W,afterA[1],afterA[2],p[1],p[2]);
  const extra=[a[0]+food,a[1]+optimum.I,a[2]+optimum.Q];
  const production=y.Lbase.map((l,i)=>p[i]*(l+extra[i]));
  const projected=y.remaining.map((v,i)=>v+production[i]);
  const unassigned=optimum.unassigned;
  const budgetResidual=y.U-extra.reduce((s,v)=>s+v,0)-unassigned;
  if(![...extra,...production,...projected,unassigned,target].every(finiteNonnegative)||!Number.isFinite(budgetResidual)||Math.abs(budgetResidual)>1e-10*Math.max(1,y.U))throw new RangeError("invalid allocation budget");
  return { ...y, p, forecast:[...forecast], shortage, needed, unproducible:shortage.map((v,i)=>p[i]===0?v:0), allocationA:a, allocationFood:food, allocationB:[0,optimum.I,optimum.Q], foodTarget:target, flatObjective:optimum.tie, extra, unassigned, production, projected, projectedShortage:forecast.map((d,i)=>Math.max(0,d-projected[i])), foodTargetShortage:Math.max(0,target-projected[0]), budgetResidual };
}
