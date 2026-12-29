import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {warInterval} from '../engine/src/models/independent-war-interval.mjs'
const started=performance.now()
let checks=0, maxPopulationResidual=0, maxInvariantRelative=0
const check=(condition,label)=>{checks++;assert.ok(condition,label)}
const near=(x,y,tol,label)=>check(Math.abs(x-y)<=tol,label+': '+x+' vs '+y)
const throws=(fn)=>{checks++;assert.throws(fn,RangeError)}
const symmetric={a:600,d:600,qa:.5,qd:.5,k:.1,days:Math.log(1.5)/.05,maxStepDays:.1}
const exact=({a,d,qa,qd,k,days})=>{
  const r=k*Math.sqrt(qa*qd)
  if(r===0)return [a-k*qd*d*days,d-k*qa*a*days]
  return [a*Math.cosh(r*days)-k*qd*d*Math.sinh(r*days)/r,d*Math.cosh(r*days)-k*qa*a*Math.sinh(r*days)/r]
}
const verify=(p,tol)=>{
  const output=warInterval(p), [ea,ed]=exact(p)
  near(output.a,ea,tol,'A analytic');near(output.d,ed,tol,'D analytic')
  check(output.a>=0&&output.d>=0&&output.lossA>=0&&output.lossD>=0,'nonnegative')
  const residual=Math.max(Math.abs(output.a+output.lossA-p.a),Math.abs(output.d+output.lossD-p.d))
  maxPopulationResidual=Math.max(maxPopulationResidual,residual)
  check(residual<1e-9,'population ledger')
  const invariant=p.qa*p.a**2-p.qd*p.d**2
  const err=Math.abs(p.qa*output.a**2-p.qd*output.d**2-invariant)/Math.max(1,p.qa*p.a**2+p.qd*p.d**2)
  maxInvariantRelative=Math.max(maxInvariantRelative,err)
  check(err<1e-8,'quadratic invariant')
  const swapped=warInterval({...p,a:p.d,d:p.a,qa:p.qd,qd:p.qa})
  near(swapped.a,output.d,1e-10,'swap A');near(swapped.d,output.a,1e-10,'swap D')
  return output
}
const sym=verify(symmetric,1e-6)
near(sym.a,400,1e-6,'two-thirds analytical endpoint')
const asymmetric={a:600,d:900,qa:.8,qd:.4,k:.1,days:2,maxStepDays:.1}
const asym=verify(asymmetric,1e-6)
for(const p of [{...asymmetric,k:0},{...asymmetric,days:0},{...asymmetric,qa:0},{...asymmetric,qd:0},{...asymmetric,qa:0,qd:0}])verify(p,1e-6)
const empty=warInterval({...asymmetric,a:0});check(empty.a===0&&empty.d===900&&empty.steps===0,'empty population no interaction')
const errors=[.5,.25,.125].map(h=>{const p={...asymmetric,maxStepDays:h};const r=warInterval(p);const [a,d]=exact(p);return Math.max(Math.abs(r.a-a),Math.abs(r.d-d))})
check(errors[0]>errors[1]&&errors[1]>errors[2],'step convergence')
check(errors[0]/errors[1]>10&&errors[1]/errors[2]>10,'fourth order convergence')
for(const patch of [{a:-1},{d:NaN},{qa:1.1},{qd:-1},{k:Infinity},{days:-1},{maxStepDays:0},{maxStepDays:1e-9},{a:1,days:100}])throws(()=>warInterval({...asymmetric,...patch}))
console.log(JSON.stringify({checks,symmetric:{days:symmetric.days,remaining:sym.a,absoluteError:Math.abs(sym.a-400)},asymmetric:{a:asym.a,d:asym.d},convergenceErrors:errors,maxPopulationResidual,maxInvariantRelative,elapsedMs:performance.now()-started,heapBytes:process.memoryUsage().heapUsed},null,2))
