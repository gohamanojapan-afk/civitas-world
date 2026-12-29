// Civitas independent event/ownership fixture. Declaration is day zero.
import {warGroups} from './independent-war-groups.mjs'
import {nonnegative,fraction} from './numeric.mjs'

export function travelDays(distanceKm,speedKmPerDay){
  nonnegative(distanceKm,'distance km');nonnegative(speedKmPerDay,'speed km/day')
  if(speedKmPerDay===0)throw new RangeError('positive speed required')
  return nonnegative(distanceKm/speedKmPerDay,'travel days')
}
export function routeDistanceKm(edges,tiles){
  if(!Array.isArray(edges)||!Array.isArray(tiles)||!tiles.length)throw new RangeError('explicit route required')
  let distance=0
  for(let i=1;i<tiles.length;i++){
    const a=tiles[i-1],b=tiles[i]
    const matches=edges.filter(e=>(e.i===a&&e.j===b)||(e.i===b&&e.j===a))
    if(matches.length!==1||a===b)throw new RangeError('missing or ambiguous route edge')
    distance=nonnegative(distance+nonnegative(matches[0].distanceKm,'edge distance'),'route distance')
  }
  return distance
}
export function warJourney({origins,groups,k,days,maxStepDays=.1}){
  for(const [key,value] of Object.entries({k,days,maxStepDays}))nonnegative(value,key)
  if(!maxStepDays||!Array.isArray(origins)||!Array.isArray(groups)||groups.length>1000)throw new RangeError('invalid journey input')
  const stocks=new Map(),ids=new Set()
  for(const o of origins){
    if(typeof o.id!=='string'||!o.id||stocks.has(o.id)||!['A','D'].includes(o.side))throw new RangeError('invalid origin')
    stocks.set(o.id,{...o,population:nonnegative(o.population,'origin population'),mobilized:0})
  }
  const rows=groups.map(g=>{
    if(typeof g.id!=='string'||!g.id||ids.has(g.id)||!['main','support'].includes(g.role))throw new RangeError('invalid group')
    ids.add(g.id)
    const o=stocks.get(g.origin)
    if(!o||o.side!==g.side)throw new RangeError('origin and side mismatch')
    nonnegative(g.initial,'initial');fraction(g.q,'q')
    if(g.initial===0)throw new RangeError('empty group')
    o.mobilized=nonnegative(o.mobilized+g.initial,'mobilized')
    if(o.mobilized>o.population)throw new RangeError('mobilization exceeds origin stock')
    const arrival=travelDays(g.distanceKm,g.speedKmPerDay)
    return {...g,remaining:g.initial,state:'outbound',arrival,returnStart:null,returnAt:null}
  })
  const mains=['A','D'].map(side=>{
    const m=rows.filter(g=>g.side===side&&g.role==='main')
    if(m.length!==1)throw new RangeError('one main per side')
    return m[0]
  })
  if(mains[1].arrival!==0)throw new RangeError('defender main starts onsite')
  const startDay=mains[0].arrival, events=[]
  let time=0, outcome='not-started',endDay=null,steps=0,evaluations=0
  const emit=(day,type,ids)=>events.push({day,type,ids:[...ids].sort()})
  const returnGroup=(g,t)=>{
    if(g.state==='returning'||g.state==='returned')return
    // Exact reverse travel time; outbound cancellation uses elapsed trip time.
    const travel=g.state==='outbound'?Math.min(g.arrival,t):g.arrival
    g.returnStart=t;g.returnAt=nonnegative(t+travel,'return day');g.state='returning'
    emit(t,'return-start',[g.id])
  }
  const arrivals=t=>{
    const at=rows.filter(g=>g.state==='outbound'&&g.arrival<=t)
    for(const g of at){g.state='present';emit(g.arrival,'arrival',[g.id])}
  }
  const settleReturns=t=>{
    for(const g of rows)if(g.state==='returning'&&g.returnAt<=t){
      g.state='returned';emit(g.returnAt,'return-arrival',[g.id])
    }
  }
  arrivals(0)
  while(true){
    if(outcome==='not-started'&&time===startDay){
      outcome='ongoing';emit(time,'battle-start',mains.map(g=>g.id))
    }
    if(time>=days||endDay!==null)break
    const next=Math.min(days,...rows.filter(g=>g.state==='outbound').map(g=>g.arrival))
    if(!(next>time))throw new RangeError('event clock did not advance')
    if(outcome==='ongoing'){
      const present=rows.filter(g=>g.state==='present')
      const result=warGroups({groups:present.map(g=>({...g,state:'active'})),k,days:next-time,maxStepDays})
      steps+=result.steps;evaluations+=result.evaluations
      if(steps>100000||evaluations>200000)throw new RangeError('journey step budget exceeded')
      for(const updated of result.groups)present.find(g=>g.id===updated.id).remaining=updated.remaining
      for(const event of result.events){
        const t=time+event.day
        emit(t,'withdrawal',event.ids)
        for(const id of event.ids)returnGroup(present.find(g=>g.id===id),t)
      }
      if(result.outcome!=='ongoing'){
        endDay=time+result.elapsed;outcome=result.outcome
        emit(endDay,'battle-end',mains.map(g=>g.id))
        // Termination first at equal boundary: outbound groups do not enter combat.
        for(const g of rows)returnGroup(g,endDay)
        time=endDay;break
      }
    }
    time=next;settleReturns(time);arrivals(time)
  }
  settleReturns(days)
  const ledger=Array.from(stocks.values(),o=>{
    const own=rows.filter(g=>g.origin===o.id)
    const sum=fn=>own.reduce((s,g)=>s+fn(g),0)
    const returned=sum(g=>g.state==='returned'?g.remaining:0)
    return {id:o.id,initial:o.population,civilian:o.population-o.mobilized+returned,
      outbound:sum(g=>g.state==='outbound'?g.remaining:0),present:sum(g=>g.state==='present'?g.remaining:0),
      returning:sum(g=>g.state==='returning'?g.remaining:0),dead:sum(g=>g.initial-g.remaining),returned}
  })
  const priority=['arrival','battle-start','withdrawal','battle-end','return-start','return-arrival']
  events.sort((a,b)=>a.day-b.day||priority.indexOf(a.type)-priority.indexOf(b.type)||a.ids.join().localeCompare(b.ids.join()))
  return {groups:rows,ledger,events,startDay:startDay<=days?startDay:null,endDay,outcome,days,steps,evaluations}
}
