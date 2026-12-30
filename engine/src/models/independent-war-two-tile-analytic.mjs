// Civitas fictional game: fixed common-quality, three-group two-tile diagnostic.
import {nonnegative, fraction} from './numeric.mjs'

// No travel, reinforcements or automatic declaration. The existing RK4 kernel remains unchanged.
export function warTwoTileAnalytic({defenderBase,attackerBase,a=.5,q,k,days,mode='joint'}){
  for(const [key,value] of Object.entries({defenderBase,attackerBase,a,k,days}))nonnegative(value,key)
  fraction(q,'q')
  if(!['joint','intercept'].includes(mode))throw new RangeError('invalid mode')
  if(!(defenderBase>0&&attackerBase>0&&a>0))throw new RangeError('positive abstract group sizes required')
  const A0=nonnegative(attackerBase*a,'attack group')
  const B0=nonnegative(defenderBase*a,'local attack group')
  const D0=defenderBase, T0=nonnegative((mode==='joint'?D0:0)+B0,'defender total')
  if(!(A0>0&&B0>0))throw new RangeError('empty group')
  const rate=nonnegative(k*q,'rate'), small=Math.min(A0,T0), big=Math.max(A0,T0), ratio=big/small
  if(!Number.isFinite(ratio))throw new RangeError('ratio overflow')
  const threshold=2/3
  // Stable form of the positive root of cosh(u)-ratio*sinh(u)=2/3.
  const z=Math.sqrt(1-(1-threshold*threshold)/ratio/ratio)
  const delta=(1-threshold)*(1+(1+threshold)/ratio/(1+z))/(1+ratio)
  if(!(delta>0&&delta<1))throw new RangeError('unresolvable event')
  const event=rate===0?Infinity:-Math.log1p(-delta)/rate
  const elapsed=Math.min(days,event), ended=event<=days
  const u=rate*elapsed, sh=Math.sinh(u), ch=Math.cosh(u)
  let A=A0*ch-T0*sh,T=T0*ch-A0*sh
  if(ended&&A0<=T0)A=A0*threshold
  if(ended&&T0<=A0)T=T0*threshold
  const f=T/T0, D=mode==='joint'?D0*f:D0,B=B0*f
  const rows=[{id:'a',side:'A',role:'main',initial:A0,remaining:A},{id:'d',side:'D',role:mode==='joint'?'main':'reserve',initial:D0,remaining:D},{id:'d-local-a',side:'D',role:mode==='joint'?'support':'main',initial:B0,remaining:B}]
  for(const g of rows){
    if(!Number.isFinite(g.remaining)||g.remaining<0||g.remaining>g.initial*(1+1e-12))throw new RangeError('invalid analytic state')
    g.state=g.role==='reserve'?'reserve':ended&&((g.side==='A'&&A0<=T0)||(g.side==='D'&&T0<=A0))?'withdrawn':'active'
  }
  const outcome=!ended?'ongoing':A0===T0?'undecided':A0<T0?'D':'A'
  const ledger=Object.fromEntries(['A','D'].map(side=>{
    const gs=rows.filter(g=>g.side===side),sum=fn=>gs.reduce((s,g)=>s+fn(g),0)
    return [side,{initial:sum(g=>g.initial),active:sum(g=>g.state==='active'?g.remaining:0),withdrawn:sum(g=>g.state==='withdrawn'?g.remaining:0),loss:sum(g=>g.initial-g.remaining),reserve:sum(g=>g.state==='reserve'?g.remaining:0)}]
  }))
  return {groups:rows,ledger,elapsed,outcome}
}
