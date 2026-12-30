import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
// SET-R04, R06–10, user-approved provisional initialization; population fixed.
const base=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./population.mjs',import.meta.url))],{encoding:'utf8',timeout:6000}));
const Pmax=Math.max(...base.tiles.map(t=>t.P)), tolerance=1e-10;
if(base.tiles.length!==91||!(Pmax>0))throw Error('unexpected input');
function update(t,S){
  const fraction=t.N*S/(t.N*S+100);
  const I=t.Imax*fraction,Q=t.Qmax*fraction;
  return .4+.4*I/(I+.005*t.N)+.2*Q/(Q+.005*t.N)-.15*t.P/Pmax;
}
function solve(t,S){
  if(!(t.N>0))throw Error('zero population outside this experiment');
  for(let iterations=1;iterations<=1000;iterations++){
    const next=update(t,S);
    if(!Number.isFinite(next)||next<0||next>1)throw Error('happiness bounds');
    if(Math.abs(next-S)<=tolerance)return {S:next,iterations};
    S=next;
  }
  throw Error('nonconvergence');
}
const tiles=base.tiles.map(t=>{
  const a=solve(t,.4),b=solve(t,1);
  return {...t,...a,residual:Math.abs(update(t,a.S)-a.S),startDifference:Math.abs(a.S-b.S)};
});
const sum=a=>a.reduce((s,v)=>s+v,0);
const S=tiles.map(t=>t.S);
const stats={count:tiles.length,min:Math.min(...S),max:Math.max(...S),mean:sum(S)/91,
  populationWeightedMean:sum(tiles.map(t=>t.S*t.N))/sum(tiles.map(t=>t.N)),
  Pmax,maxIterations:Math.max(...tiles.map(t=>t.iterations)),maxResidual:Math.max(...tiles.map(t=>t.residual)),
  maxStartDifference:Math.max(...tiles.map(t=>t.startDifference)),
  populationTotal:sum(tiles.map(t=>t.N)),populationResidual:Math.abs(sum(tiles.map(t=>t.N))-base.populationStats.total)};
if(stats.maxResidual>tolerance||stats.maxStartDifference>tolerance||stats.populationResidual!==0)throw Error('invariant');
console.log(JSON.stringify({...base,tiles,happinessStats:stats},null,2));
