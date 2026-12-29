// Independent Civitas experiment. All groups in this card have already arrived.
import {warInterval} from './independent-war-interval.mjs'
import {nonnegative,fraction} from './numeric.mjs'
const threshold=g=>g.initial*(2/3)
const sides=['A','D']
const ratioTolerance=1e-10

export function warGroups({groups,k,days,maxStepDays}){
  for(const [key,value] of Object.entries({k,days,maxStepDays}))nonnegative(value,key)
  if(maxStepDays===0)throw new RangeError('positive step required')
  if(!Array.isArray(groups)||groups.length>1000)throw new RangeError('invalid group count')
  const ids=new Set()
  const rows=groups.map(g=>{
    if(typeof g.id!=='string'||!g.id||ids.has(g.id))throw new RangeError('unique group id required')
    ids.add(g.id)
    if(!sides.includes(g.side)||!['main','support'].includes(g.role)||!['active','withdrawn'].includes(g.state))throw new RangeError('invalid group classification')
    nonnegative(g.initial,'initial');nonnegative(g.remaining,'remaining');fraction(g.q,'q')
    if(!(g.initial>0)||g.remaining>g.initial||g.remaining===0||threshold(g)===0)throw new RangeError('invalid population')
    if(g.state==='active'&&g.remaining<threshold(g))throw new RangeError('active group below withdrawal threshold')
    if(g.state==='withdrawn'&&Math.abs(g.remaining-threshold(g))>g.initial*ratioTolerance)throw new RangeError('withdrawn group not at threshold')
    return {...g}
  })
  for(const side of sides)if(rows.filter(g=>g.side===side&&g.role==='main').length!==1)throw new RangeError('one main group per side required')
  let elapsed=0, steps=0, evaluations=0
  const events=[]
  const outcome=()=>{
    const lost=rows.filter(g=>g.role==='main'&&g.state==='withdrawn').map(g=>g.side)
    return lost.length===2?'undecided':lost[0]==='A'?'D':lost[0]==='D'?'A':'ongoing'
  }
  const result=()=>{
    const ledger=Object.fromEntries(sides.map(side=>{
      const r=rows.filter(g=>g.side===side)
      const sum=fn=>r.reduce((s,g)=>s+fn(g),0)
      const l={initial:sum(g=>g.initial),active:sum(g=>g.state==='active'?g.remaining:0),withdrawn:sum(g=>g.state==='withdrawn'?g.remaining:0),loss:sum(g=>g.initial-g.remaining)}
      for(const v of Object.values(l))nonnegative(v,'ledger')
      return [side,l]
    }))
    return {groups:rows,ledger,events,elapsed,steps,evaluations,outcome:outcome()}
  }
  const withdraw=hits=>{
    if(!hits.length)return
    for(const g of hits){g.remaining=threshold(g);g.state='withdrawn'}
    events.push({day:elapsed,ids:hits.map(g=>g.id).sort(),outcome:outcome()})
  }
  withdraw(rows.filter(g=>g.state==='active'&&g.remaining===threshold(g)))
  while(elapsed<days&&outcome()==='ongoing'){
    if(++steps>100000)throw new RangeError('step budget exceeded')
    const active=sides.map(side=>rows.filter(g=>g.side===side&&g.state==='active'))
    const stats=active.map(r=>{
      const n=r.reduce((s,g)=>s+g.remaining,0)
      nonnegative(n,'aggregate')
      const q=r.reduce((s,g)=>s+(g.remaining/n)*g.q,0)
      return {n,q:Math.min(1,q),limit:Math.max(...r.map(g=>threshold(g)/g.remaining))}
    })
    const [a,d]=stats
    let h=Math.min(maxStepDays,days-elapsed)
    // The existing RK4 kernel refuses negative intermediate populations. Halve rejected trial steps.
    const evaluate=t=>{
      if(++evaluations>200000)throw new RangeError('evaluation budget exceeded')
      return warInterval({a:a.n,d:d.n,qa:a.q,qd:d.q,k,days:t,maxStepDays:t||maxStepDays})
    }
    const ratios=r=>[r.a/a.n,r.d/d.n]
    const crossed=r=>ratios(r).some((v,i)=>v<=stats[i].limit)
    let end
    for(let attempt=0;attempt<50;attempt++){
      try{end=evaluate(h);break}catch(e){if(!(e instanceof RangeError))throw e;h/=2}
    }
    if(!end||!(elapsed+h>elapsed))throw new RangeError('cannot resolve interval')
    let hit=crossed(end)
    if(hit){
      let lo=0,hi=h
      for(let j=0;j<60;j++){
        const mid=(lo+hi)/2
        if(mid===lo||mid===hi)break
        const trial=evaluate(mid)
        if(crossed(trial)){hi=mid;end=trial}else lo=mid
      }
      h=hi
      if(!(elapsed+h>elapsed))throw new RangeError('unresolvable event time')
    }
    const rs=ratios(end)
    const hits=[]
    for(let i=0;i<2;i++)for(const g of active[i]){
      const target=threshold(g), next=g.remaining*rs[i]
      if(hit&&next<=target+g.initial*ratioTolerance){
        if(Math.abs(next-target)>g.initial*ratioTolerance)throw new RangeError('threshold overshoot')
        hits.push(g)
      }else{
        if(next<target||next>g.remaining)throw new RangeError('invalid loss allocation')
        g.remaining=next
      }
    }
    elapsed+=h
    if(hit&&!hits.length)throw new RangeError('event without group')
    withdraw(hits)
  }
  return result()
}
