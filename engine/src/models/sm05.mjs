// SM-05 §4. Capacities are measured in persons.
import { finite, nonnegative } from './numeric.mjs'

export function physicalUrbanCapacity({ food, housing, water }) {
  return Math.min(...[food, housing, water].map(x => nonnegative(x, 'capacity')))
}

// SM-05 §§6–7. Both population scales use persons.
export function urbanAgglomeration(population, referencePopulation, coefficient) {
  nonnegative(population, 'population')
  nonnegative(coefficient, 'coefficient')
  if (nonnegative(referencePopulation, 'reference population') === 0) {
    throw new RangeError('reference population must be positive')
  }
  if (coefficient === 0 || population === 0) return 1
  const ratio = population / referencePopulation
  const logarithm = Number.isFinite(ratio)
    ? Math.log1p(ratio)
    : Math.log(population) - Math.log(referencePopulation)
  return finite(1 + coefficient * logarithm, 'agglomeration')
}

export function urbanCongestion(population, infrastructureCapacity, coefficient) {
  nonnegative(population, 'population')
  nonnegative(coefficient, 'coefficient')
  if (nonnegative(infrastructureCapacity, 'infrastructure capacity') === 0) {
    throw new RangeError('infrastructure capacity must be positive')
  }
  if (coefficient === 0 || population === 0) return 1
  const scaledPopulation = Math.sqrt(coefficient) * (population / infrastructureCapacity)
  return 1 / (1 + scaledPopulation ** 2)
}

export function effectiveFacilityCapacity(design, condition, utilization, fit) {
  return finite(nonnegative(design, 'design capacity') * nonnegative(condition, 'condition') *
    nonnegative(utilization, 'utilization') * nonnegative(fit, 'technical fit'), 'effective capacity')
}

import {fraction} from './numeric.mjs'
// §15: candidate Cobb-Douglas kernel; exponents and productivity external.
export function potentialIndustrialOutput(productivity,capital,labor,alpha,beta){for(const v of [productivity,capital,labor,alpha,beta])nonnegative(v,'production input');if(productivity===0||(capital===0&&alpha>0)||(labor===0&&beta>0))return 0;return finite(productivity*capital**alpha*labor**beta,'potential output')}
// §16: input amounts and coefficients use consistent commodity units.
export function constrainedIndustrialOutput(potential,facility,inputs){let q=Math.min(nonnegative(potential,'potential'),nonnegative(facility,'facility'));for(const {available,perUnit} of inputs){nonnegative(available,'available');nonnegative(perUnit,'per unit');if(perUnit>0)q=Math.min(q,available/perUnit)}return q}
// §16: consumption proposal, no inventory mutation.
export function industrialInputRequirements(output,coefficients){nonnegative(output,'output');return coefficients.map(v=>finite(output*nonnegative(v,'coefficient'),'required input'))}
// §8: five normalized linkage dimensions; no metropolitan designation.
export function urbanLinkage(values,weights){if(values.length!==5||weights.length!==5)throw new RangeError('five dimensions required');values.forEach(v=>fraction(v,'linkage'));weights.forEach(v=>fraction(v,'weight'));if(Math.abs(weights.reduce((a,b)=>a+b,0)-1)>1e-12)throw new RangeError('weights must sum to one');return values.reduce((s,v,i)=>s+v*weights[i],0)}
// §9: signed attraction utility, externally supplied weights.
export function urbanAttractiveness(values,weights){if(values.length!==6||weights.length!==6)throw new RangeError('six dimensions required');return finite(values.reduce((s,v,i)=>s+(i<4?1:-1)*nonnegative(v,'value')*nonnegative(weights[i],'weight'),0),'utility')}
// §20: independent productivity ratios; null denotes absent denominator.
export function industrialProductivity(output,labor,capital){for(const v of [output,labor,capital])nonnegative(v,'input');return {labor:labor===0?null:finite(output/labor,'labor productivity'),capital:capital===0?null:finite(output/capital,'capital productivity')}}
// §25: non-storable service capacity for the same interval.
export function serviceOutput(staffCapacity,facilityCapacity,timeCapacity,demand){return Math.min(...[staffCapacity,facilityCapacity,timeCapacity,demand].map(v=>nonnegative(v,'capacity')))}

// §§28–30: accounting period and currency must match; completed investment only.
export function operatingProfit(revenue,materials,wages,other,depreciation){for(const v of [revenue,materials,wages,other,depreciation])nonnegative(v,'accounting amount');return finite(revenue-materials-wages-other-depreciation,'profit')}
export function productiveCapitalAfter(capital,completedInvestment,depreciation){for(const v of [capital,completedInvestment,depreciation])nonnegative(v,'capital amount');if(depreciation>capital)throw new RangeError('depreciation exceeds opening capital');return finite(capital-depreciation+completedInvestment,'capital')}
// §34: allocation proposal validation, no mutation or automatic reassignment.
export function laborBalance(available,allocations){nonnegative(available,'labor');const assigned=finite(allocations.reduce((s,v)=>s+nonnegative(v,'allocation'),0),'assigned labor');if(assigned>available)throw new RangeError('labor double allocation');return {assigned,unassigned:available-assigned}}
// §38: vacancies and unemployment can coexist; matches supplied externally.
export function laborMarketBalance(supply,demand,matches){for(const v of [supply,demand,matches])nonnegative(v,'labor');if(matches>Math.min(supply,demand))throw new RangeError('infeasible matches');return {employed:matches,unemployed:supply-matches,vacancies:demand-matches}}
// §32: independent liquidity and solvency diagnostics, not bankruptcy decisions.
export function firmFinancialDiagnostics(cash,due,assets,liabilities){for(const v of [cash,due,assets,liabilities])nonnegative(v,'money');return {liquidityGap:Math.max(0,due-cash),equity:assets-liabilities}}
// §§54–55: signed value added; no intermediate double counting.
export function aggregateValueAdded(sectors){return finite(sectors.reduce((s,{output,intermediate})=>s+nonnegative(output,'output')-nonnegative(intermediate,'intermediate'),0),'value added')}

// §§40–42: A[i][j] is input i per unit of output j; no inventory mutation.
export function intermediateDemand(matrix,output){const n=output.length;if(!n||matrix.length!==n||matrix.some(r=>r.length!==n))throw new RangeError('invalid input-output dimensions');output.forEach(v=>nonnegative(v,'output'));return matrix.map(row=>finite(row.reduce((s,a,j)=>s+nonnegative(a,'input coefficient')*output[j],0),'intermediate demand'))}
export function totalIndustrialDemand(matrix,output,finalDemand){if(finalDemand.length!==output.length)throw new RangeError('invalid final demand');return intermediateDemand(matrix,output).map((v,i)=>finite(v+nonnegative(finalDemand[i],'final demand'),'total demand'))}
// §41: bounded fixed-point iteration; never report unconverged result as equilibrium.
export function inputOutputEquilibrium(matrix,finalDemand,tolerance,maxIterations){nonnegative(tolerance,'tolerance');if(tolerance===0||!Number.isSafeInteger(maxIterations)||maxIterations<1)throw new RangeError('invalid solver controls');let x=finalDemand.map(v=>nonnegative(v,'demand'));for(let i=0;i<maxIterations;i++){const next=totalIndustrialDemand(matrix,x,finalDemand);const residual=Math.max(...next.map((v,j)=>Math.abs(v-x[j])));if(residual<=tolerance)return {output:x,converged:true,iterations:i+1,residual};x=next}return {output:x,converged:false,iterations:maxIterations,residual:Math.max(...totalIndustrialDemand(matrix,x,finalDemand).map((v,j)=>Math.abs(v-x[j])))}}
// §45: constant signals during interval, coefficients supplied externally.
export function industrialPriceAfter(price,demand,supply,epsilon,inventorySignal,costSignal,coefficients,years){for(const v of [price,demand,supply,epsilon,years])nonnegative(v,'input');if(price===0||epsilon===0||coefficients.length!==3)throw new RangeError('invalid price input');coefficients.forEach(v=>nonnegative(v,'coefficient'));const rate=finite(coefficients[0]*(demand-supply)/finite(demand+supply+epsilon,'denominator')+coefficients[1]*finite(inventorySignal,'inventory signal')+coefficients[2]*finite(costSignal,'cost signal'),'rate');const p=finite(Math.exp(Math.log(price)+rate*years),'price');if(p===0)throw new RangeError('price underflow');return p}
// §47: units of forgone output per unit of alternative output.
export function opportunityCost(forgone,alternative){nonnegative(forgone,'forgone');nonnegative(alternative,'alternative');return alternative===0?null:finite(forgone/alternative,'opportunity cost')}
// §§52–53,59: exchange rate is domestic currency per foreign currency.
export function landedImportPrice(foreignPrice,exchangeRate,tariff,domesticTransport){for(const v of [foreignPrice,exchangeRate,tariff,domesticTransport])nonnegative(v,'input');if(exchangeRate===0)throw new RangeError('positive exchange rate required');return finite(foreignPrice*exchangeRate*(1+tariff)+domesticTransport,'landed price')}

// §§34–39: candidate bounded skill dynamics; rates externally calibrated.
export function skillAfter(current,education,experience,attrition,years){fraction(current,'skill');for(const v of [education,experience,attrition,years])nonnegative(v,'driver');const gain=finite(education+experience,'gain'),rate=finite(gain+attrition,'rate');if(rate===0)return current;const w=-Math.expm1(-rate*years);return current*(1-w)+gain/rate*w}
// §35: candidate wage adjustment; signals are signed, dimensionless, rates per year.
export function wageAfter(wage,signals,coefficients,minimum,years){for(const v of [wage,minimum,years])nonnegative(v,'input');if(wage===0||signals.length!==4||coefficients.length!==4)throw new RangeError('invalid wage inputs');const rate=finite(signals.reduce((s,v,i)=>s+finite(v,'signal')*nonnegative(coefficients[i],'coefficient'),0),'rate');return Math.max(minimum,finite(Math.exp(Math.log(wage)+rate*years),'wage'))}
// §49: six distinct dependency dimensions; no implicit composite.
export function industrialDependencies(values){if(values.length!==6)throw new RangeError('six dimensions required');values.forEach(v=>fraction(v,'dependency'));return {imports:values[0],supplier:values[1],technology:values[2],logistics:values[3],demand:values[4],finance:values[5]}}
// §§54–55: constant-price output and intermediate consumption.
export function realValueAdded(sectors){return aggregateValueAdded(sectors.map(s=>({output:finite(nonnegative(s.outputQuantity,'quantity')*nonnegative(s.baseOutputPrice,'base price'),'output'),intermediate:finite(s.inputs.reduce((t,v)=>t+nonnegative(v.quantity,'quantity')*nonnegative(v.basePrice,'base price'),0),'inputs')})))}
export function perCapitaOutput(value,population){finite(value,'value');nonnegative(population,'population');return population===0?null:finite(value/population,'per capita')}
// §§40–42: integer physical commodity units, explicit receipts and losses.
export function industrialInventoryAfter(stock,production,receipts,inputs,sales,losses){const v=[stock,production,receipts,inputs,sales,losses];if(v.some(n=>!Number.isSafeInteger(n)||n<0))throw new RangeError('invalid inventory');const incoming=stock+production+receipts,outgoing=inputs+sales+losses;if(Number.isSafeInteger(incoming)&&Number.isSafeInteger(outgoing)){const n=incoming-outgoing;if(n<0)throw new RangeError('inventory out of range');return n}const [a,b,c,d,e,f]=v.map(BigInt);const n=a+b+c-d-e-f;if(n<0n||n>BigInt(Number.MAX_SAFE_INTEGER))throw new RangeError('inventory out of range');return Number(n)}
