// Fictional Civitas game: observed population and hidden combat inputs are separate.
import {nonnegative,fraction} from './numeric.mjs'
import {warGroups} from './independent-war-groups.mjs'
import {warTwoTileAnalytic} from './independent-war-two-tile-analytic.mjs'
const a=.5
// Population-only proxy based on the approved equal-quality two-tile baseline.
// In this diagnostic a tie is non-opening; geography and tribute are not connected.
export function twoTileOpening({attackerPopulation,defenderPopulation}){
  for(const [key,value] of Object.entries({attackerPopulation,defenderPopulation}))nonnegative(value,key)
  if(!(attackerPopulation>0&&defenderPopulation>0))throw new RangeError('positive observed populations required')
  const populationRatio=attackerPopulation/defenderPopulation
  return {open:populationRatio>1+1/a,populationRatio,threshold:1+1/a}
}
export function warTwoTileObserved(input){
  const decision=twoTileOpening(input.observed)
  // Hidden information is not read before the decision; no mobilization on non-opening.
  if(!decision.open)return {decision,battle:null}
  const {attackerBase,defenderBase,attackerQ,defenderQ,k,days,maxStepDays=.1}=input.actual
  for(const [key,value] of Object.entries({attackerBase,defenderBase,k,days,maxStepDays}))nonnegative(value,key)
  fraction(attackerQ,'attackerQ');fraction(defenderQ,'defenderQ')
  if(!(attackerBase>0&&defenderBase>0&&maxStepDays>0))throw new RangeError('positive actual bases and step required')
  const group=(id,side,role,initial,q)=>({id,side,role,initial,remaining:initial,q,state:'active'})
  const groups=[group('a','A','main',attackerBase*a,attackerQ),group('d','D','main',defenderBase,defenderQ),group('d-local-a','D','support',defenderBase*a,defenderQ)]
  const result=attackerQ===defenderQ
    ?warTwoTileAnalytic({attackerBase,defenderBase,a,q:attackerQ,k,days,mode:'joint'})
    :warGroups({groups,k,days,maxStepDays})
  const home={id:'a-home',side:'A',role:'reserve',initial:attackerBase,remaining:attackerBase,state:'reserve'}
  const ledger={A:{...result.ledger.A,initial:result.ledger.A.initial+home.initial,reserve:home.remaining},D:{...result.ledger.D,reserve:0}}
  return {decision,battle:{...result,mode:'joint',groups:[...result.groups,home],ledger}}
}

