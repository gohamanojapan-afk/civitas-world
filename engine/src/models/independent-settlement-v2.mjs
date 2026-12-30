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
