// Revised independent SET model, stage S1: pure phases 1–4, no annual transition.
// F,I,Q order. Resource potentials are non-depleting. S=1 is a reference, not a cap.
const finiteNonnegative = n => Number.isFinite(n) && n >= 0;
const triple = a => Array.isArray(a) && a.length === 3 && a.every(finiteNonnegative);
// Approved S5b: only above-standard happiness is compressed; legacy remains default.
export function boundHappiness(H) {
  if(!finiteNonnegative(H))throw new RangeError("invalid raw happiness");
  return H<=1?H:1+Math.tanh(H-1);
}
export function evaluatePhases1234({N,K,S,R,V},{boundedHappiness=false,symmetricDemand=false}={}) {
  if(![N,K,S].every(finiteNonnegative)||N===0||!triple(R)||!triple(V)) throw new RangeError("positive population and nonnegative finite inputs required");
  // Phase 1: identical basic assignment to each of the three industries.
  const B=2*N/3,U=N-B,Lbase=[B/3,B/3,B/3];
  // Phase 2: current-year S is used; next S never feeds current production.
  const Pbase=R.map((r,i)=>r*Lbase[i]*S);
  // Phase 3: annual standard maintenance demand.
  const D=[N,symmetricDemand?N:K,N],E=V.map((v,i)=>v-D[i]);
  // Phase 4: food is limited to need; industrial and luxury surplus are used for expansion/happiness.
  // No departure or reserved stock in this isolated phase; migration exact ledger is later.
  const C=[Math.min(V[0],D[0]),V[1],V[2]];
  const remaining=V.map((v,i)=>v-C[i]),unmet=D.map((d,i)=>Math.max(0,d-C[i]));
  const Knext=C[1],f=C[0]/N,H=f*(Knext/N)*(C[2]/N),Snext=boundedHappiness?boundHappiness(H):H;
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
export function evaluatePhases56(input,forecast,options={}) {
  if(!triple(forecast))throw new RangeError("explicit finite nonnegative forecast required");
  const y=evaluatePhases1234(input,options);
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

// S3: annual ledger, no migration. Production uses opening workers and happiness.
export function stepSettlementYear(input,options={}) {
  const {N,K,S,R,V}=input;
  if(![N,K,S].every(finiteNonnegative)||!triple(R)||!triple(V))throw new RangeError("invalid annual state");
  if(N===0){
    // Abandoned settlements are terminal: retain infrastructure/state snapshot and all stock.
    return {next:{N,K,S,R:[...R],V:[...V]},extinct:true,starvationDeaths:0,naturalDeaths:0,births:0,populationResidual:0,goodsResidual:[0,0,0],production:[0,0,0],consumed:[0,0,0],forecast:[0,0,0],allocation:null};
  }
  const y=evaluatePhases1234(input,options);
  const starvationDeaths=Math.min(N,N*(1-y.f)**2);
  const survivors=N-starvationDeaths;
  // Agreed B: post-consumption happiness; cap natural deaths by survivors.
  const naturalRequested=.02*N*Math.tanh(y.Snext-1);
  const births=Math.max(0,naturalRequested);
  const naturalDeaths=Math.min(survivors,Math.max(0,-naturalRequested));
  const Nnext=survivors-naturalDeaths+births;
  // No-migration next demand estimate using known annual end state.
  const forecast=Nnext===0?[0,0,0]:[Nnext,y.Knext,Nnext];
  const allocation=evaluatePhases56(input,forecast,options);
  const next={N:Nnext,K:y.Knext,S:Nnext===0?0:y.Snext,R:[...R],V:[...allocation.projected]};
  const populationResidual=next.N-(N-starvationDeaths-naturalDeaths+births);
  const goodsResidual=next.V.map((v,i)=>v-(V[i]-y.C[i]+allocation.production[i]));
  if(![next.N,next.K,next.S,...next.V,births,naturalDeaths,starvationDeaths].every(finiteNonnegative))throw new RangeError("invalid annual result");
  return {next,extinct:Nnext===0,starvationDeaths,naturalDeaths,births,naturalRequested,populationResidual,goodsResidual,production:allocation.production,consumed:y.C,forecast,allocation};
}

// S4: independent migration ledger; candidates remain resident until departure.
export function stepSettlementYearWithMigration(input,options={}) {
  const {N,migrationCandidates=0,cumulativeMigrants=0}=input;
  if(![migrationCandidates,cumulativeMigrants].every(finiteNonnegative)||migrationCandidates>N)
    throw new RangeError("invalid migration ledger");
  const y=stepSettlementYear(input,options), pre=y.next;
  const change=pre.N-N;
  const candidates=Math.min(pre.N,Math.max(0,migrationCandidates+(change>0?change/2:change)));
  // For a departure of M, home demand is (N-M,K,N-M) and cargo is (M,M,M).
  // Total F/Q requirement is thus pre.N; industry is K+M. Keep a living home.
  const groups=pre.N>0&&pre.V[0]>=pre.N&&pre.V[2]>=pre.N
    ? Math.max(0,Math.min(Math.floor(candidates/20),Math.ceil(pre.N/20)-1,Math.floor((pre.V[1]-pre.K)/20)))
    : 0;
  const migrants=20*groups, cargo=[migrants,migrants,migrants];
  const next={...pre,N:pre.N-migrants,V:pre.V.map((v,i)=>v-cargo[i]),
    migrationCandidates:candidates-migrants,cumulativeMigrants:cumulativeMigrants+migrants};
  const homeDemand=next.N>0?[next.N,next.K,next.N]:[0,0,0];
  const populationResidual=next.N+migrants-(N-y.starvationDeaths-y.naturalDeaths+y.births);
  const goodsResidual=next.V.map((v,i)=>v+cargo[i]-(input.V[i]-y.consumed[i]+y.production[i]));
  if(![next.N,...next.V,next.migrationCandidates,next.cumulativeMigrants].every(finiteNonnegative)
      ||(groups>0&&homeDemand.some((d,i)=>next.V[i]<d)))
    throw new RangeError("invalid migration result");
  return {...y,next,extinct:next.N===0,preDeparturePopulation:pre.N,preDepartureStock:pre.V,
    candidateBeforeDeparture:candidates,groups,migrants,cargo,homeDemand,populationResidual,goodsResidual};
}

// S5c: approved 0–4% demographic rule, 4% home forecast and protected migration stock.
// V is freely consumable stock; migrationReserve is separate physical stock.
export function stepSettlementYearWithReserve(input,{proportionalK=false,symmetricDemand=false}={}) {
  const {N,K,S,R,V,migrationCandidates=0,cumulativeMigrants=0,migrationReserve=[0,0,0]}=input;
  if(![N,K,S,migrationCandidates,cumulativeMigrants].every(finiteNonnegative)||S>2||
    migrationCandidates>N||!triple(R)||!triple(V)||!triple(migrationReserve)||
    migrationReserve.some(v=>v>migrationCandidates+1e-9))throw new RangeError("invalid reserve state");
  if(N===0){
    const next={N,K,S,R:[...R],V:V.map((v,i)=>v+migrationReserve[i]),migrationCandidates:0,cumulativeMigrants,migrationReserve:[0,0,0]};
    return {next,extinct:true,births:0,starvationDeaths:0,naturalDeaths:0,migrants:0,cargo:[0,0,0],production:[0,0,0],consumed:[0,0,0],homeForecast:[0,0,0],homeDemand:[0,0,0],populationResidual:0,goodsResidual:[0,0,0],budgetResidual:0};
  }
  const y=evaluatePhases1234(input,{boundedHappiness:true,symmetricDemand});
  const starvationDeaths=N*(1-y.f)**2,births=.02*N*y.Snext,preN=N-starvationDeaths+births,change=preN-N;
  const candidates=Math.min(preN,Math.max(0,migrationCandidates+(change>0?change/2:change)));
  const reserve=migrationReserve.map(v=>Math.min(v,candidates));
  const released=migrationReserve.map((v,i)=>v-reserve[i]);
  const forecast=preN>0?[1.04*N,1.04*(symmetricDemand?N:y.Knext),1.04*N]:[0,0,0];
  const p=R.map(r=>r*S),extra=[0,0,0];
  const normal=y.remaining.map((v,i)=>v+y.Pbase[i]+released[i]);
  let W=y.U;
  // Proportional labor allocation within a priority tier, retaining original S2 rule.
  const allocate=target=>{
    const need=target.map((d,i)=>p[i]>0?Math.max(0,d-normal[i])/p[i]:0);
    const total=need.reduce((a,b)=>a+b,0),scale=total>W?W/total:1;
    const used=need.map(n=>n*scale);
    used.forEach((v,i)=>{extra[i]+=v;normal[i]+=p[i]*v;});
    W=Math.max(0,W-used.reduce((a,b)=>a+b,0));
    return used;
  };
  const homeLabor=allocate(forecast);
  // Only after home needs are covered: produce and earmark candidate deficits.
  let reserveLabor=[0,0,0];
  const homeCovered=forecast.every((d,i)=>normal[i]+1e-9*Math.max(1,d)>=d);
  if(homeCovered&&preN>0){
    reserveLabor=allocate(forecast.map((d,i)=>d+Math.max(0,candidates-reserve[i])));
    for(let i=0;i<3;i++){
      const add=Math.min(Math.max(0,candidates-reserve[i]),Math.max(0,normal[i]-forecast[i]));
      reserve[i]+=add;normal[i]-=add;
    }
  }
  const optimum=optimizeIndustryLuxury(W,normal[1],normal[2],p[1],p[2]);
  extra[1]+=optimum.I;extra[2]+=optimum.Q;
  normal[1]+=p[1]*optimum.I;normal[2]+=p[2]*optimum.Q;
  const production=y.Lbase.map((l,i)=>p[i]*(l+extra[i]));
  const budgetResidual=y.U-extra.reduce((a,b)=>a+b,0)-optimum.unassigned;
  // Keep the home populated, and ensure its actual next-year standard demand.
  let groups=Math.max(0,Math.min(Math.floor(candidates/20),Math.ceil(preN/20)-1,...reserve.map(v=>Math.floor(v/20))));
  // S5d: keep per-person standard industrial demand constant on departure.
  // K is a demand index, not a physical inventory; V and cargo remain unchanged.
  const homeK=m=>proportionalK&&m>0?y.Knext*((preN-m)/preN):y.Knext;
  if(groups>0&&(normal[1]<(symmetricDemand?preN-20*groups:homeK(20*groups))||normal[0]<preN-20*groups||normal[2]<preN-20*groups))groups=0;
  const migrants=20*groups,cargo=[migrants,migrants,migrants];
  const next={N:preN-migrants,K:homeK(migrants),S:preN>0?y.Snext:0,R:[...R],V:normal,migrationReserve:reserve.map(v=>v-migrants),
    migrationCandidates:candidates-migrants,cumulativeMigrants:cumulativeMigrants+migrants};
  const homeDemand=next.N>0?[next.N,symmetricDemand?next.N:next.K,next.N]:[0,0,0];
  const populationResidual=next.N+migrants-(N-starvationDeaths+births);
  const goodsResidual=next.V.map((v,i)=>v+next.migrationReserve[i]+cargo[i]-(V[i]+migrationReserve[i]-y.C[i]+production[i]));
  if(![next.N,next.K,next.S,...next.V,...next.migrationReserve,next.migrationCandidates,next.cumulativeMigrants,...production].every(finiteNonnegative)||
     !Number.isFinite(budgetResidual)||Math.abs(budgetResidual)>1e-10*Math.max(1,y.U))throw new RangeError("invalid reserve annual result");
  return {next,extinct:next.N===0,births,starvationDeaths,naturalDeaths:0,migrants,cargo,production,consumed:y.C,homeForecast:forecast,homeDemand,homeLabor,reserveLabor,released,homeCovered,populationResidual,goodsResidual,budgetResidual};
}
