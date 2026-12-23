// Extensive water mass, arbitrary consistent units; rates per year.
// Simultaneous donor-limited transfers; no external sources or sinks.
export function waterTransferStep(stocks,edges,dt){
 if(!Number.isFinite(dt)||dt<=0||!Object.values(stocks).every(v=>Number.isFinite(v)&&v>=0))throw RangeError('stocks/dt');
 const demand={},flows=[];
 for(const {from,to,rate} of edges){
  if(!Object.hasOwn(stocks,from)||!Object.hasOwn(stocks,to)||from===to||!Number.isFinite(rate)||rate<0)throw RangeError('edge');
  const q=stocks[from]*rate*dt;
  if(!Number.isFinite(q))throw RangeError('flux');
  demand[from]=(demand[from]??0)+q;flows.push({from,to,q});
 }
 const state={...stocks};
 for(const f of flows){
  f.q*=Math.min(1,demand[f.from]?stocks[f.from]/demand[f.from]:1);
  state[f.from]-=f.q;state[f.to]+=f.q;
 }
 const sum=x=>Object.values(x).reduce((a,b)=>a+b,0);
 return {state,flows,residual:sum(state)-sum(stocks)};
}
