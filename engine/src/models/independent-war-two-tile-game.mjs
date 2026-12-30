// Abstract Civitas game mode selection; no geography or travel scheduling.
import {warTwoTileAnalytic} from './independent-war-two-tile-analytic.mjs'
export function warTwoTileGame(input){
  // Forecast the fixed-composition mode to its existing terminal event.
  // An equal or unresolved forecast is not a win.
  const forecast=warTwoTileAnalytic({...input,mode:'intercept',days:Number.MAX_VALUE})
  const mode=forecast.outcome==='D'?'intercept':'joint'
  const normal=warTwoTileAnalytic({...input,mode:'joint'})
  const result=mode==='intercept'?warTwoTileAnalytic({...input,mode}):normal
  // The attack-side home reserve is explicitly conserved, never committed.
  const reserve={id:'a-home',side:'A',role:'reserve',initial:input.attackerBase,remaining:input.attackerBase,state:'reserve'}
  const ledger={...result.ledger,A:{...result.ledger.A,initial:result.ledger.A.initial+reserve.initial,reserve:result.ledger.A.reserve+reserve.remaining}}
  return {...result,groups:[...result.groups,reserve],ledger,mode,forecast:forecast.outcome,
    comparison:{normalElapsed:normal.elapsed,normalOutcome:normal.outcome,normalHomeRemaining:normal.groups[1].remaining}}
}
