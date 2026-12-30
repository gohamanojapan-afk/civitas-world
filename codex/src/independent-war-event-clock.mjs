// Fictional simulation event metadata adapter. No physical rules or extra clock.
import {WarSharedReturn} from './independent-war-shared-return.mjs'
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg)}
const id=x=>typeof x==='string'&&x.trim().length>0

export class WarEventClock {
  #shared; #resolveEnd; #resolvePause; #receipts=new Map(); #busy=false
  constructor({resolveEnd,resolvePause,...ledgers}){
    check(typeof resolveEnd==='function','confirmed event resolver required')
    this.#shared=new WarSharedReturn(ledgers)
    this.#resolveEnd=resolveEnd;this.#resolvePause=resolvePause
  }
  #idle(){check(!this.#busy,'reentrant event processing')}
  recordStart(input){this.#idle();return this.#shared.recordStart(input)}
  finishActor(actor){this.#idle();return this.#shared.finishActor(actor)}
  addGroup(input){this.#idle();return this.#shared.addGroup(input)}
  advanceTo(day){this.#idle();this.#shared.advanceTo(day);return this.snapshot()}
  rollover(day){this.#idle();this.#shared.rollover(day);return this.snapshot()}
  realign(warId,input){this.#idle();return this.#shared.realign(warId,input)}
  applyPause(request){
    this.#idle()
    const {eventId,warId,day}=structuredClone(request)
    check(id(eventId)&&id(warId)&&Number.isFinite(day),'invalid event reference')
    const before=this.#shared.snapshot()
    check(day===before.day,'event time mismatch')
    check(!this.#receipts.has(eventId),'duplicate event reference')
    check(typeof this.#resolvePause==='function','confirmed pause resolver required')
    this.#busy=true
    try{
      const e=structuredClone(this.#resolvePause(eventId))
      check(e&&e.eventId===eventId&&e.warId===warId&&e.day===day&&id(e.sourceId),'event provenance mismatch')
      this.#shared.beginPause(e)
      this.#receipts.set(eventId,{eventId,warId,day,sourceId:e.sourceId})
    }finally{this.#busy=false}
    return this.snapshot()
  }
  finishPause(warId){this.#idle();return this.#shared.finishPause(warId)}
  // The trusted resolver owns the confirmation; the request carries no decision or route data.
  applyEnd(request){
    this.#idle()
    const {eventId,warId,day}=structuredClone(request)
    check(id(eventId)&&id(warId)&&Number.isFinite(day),'invalid event reference')
    const before=this.#shared.snapshot()
    check(day===before.day,'event time mismatch')
    check(!this.#receipts.has(eventId),'duplicate event reference')
    check(before.campaigns.some(c=>c.warId===warId&&c.status==='continuing'),'invalid campaign reference')
    this.#busy=true
    try{
      const e=structuredClone(this.#resolveEnd(eventId))
      check(e&&e.eventId===eventId&&e.warId===warId&&e.day===day&&id(e.sourceId),'event provenance mismatch')
      check(e.decision?.ended===true,'unconfirmed end event')
      this.#shared.beginEnd(e)
      this.#receipts.set(eventId,{eventId,warId,day,sourceId:e.sourceId})
    }finally{this.#busy=false}
    return this.snapshot()
  }
  snapshot(){
    this.#idle()
    return {...this.#shared.snapshot(),receipts:structuredClone([...this.#receipts.values()])}
  }
}
