// Reproducible NS003 baseline. Optional argument: number of annual ticks (1–20).
import {runLaborCirculationBaseline} from '../controller/nile-sahara-labor-lab.mjs'
const result=runLaborCirculationBaseline({years:Number(process.argv[2]??5)})
const sum=(xs,key)=>xs.reduce((n,x)=>n+(x[key]??0),0)
console.log(JSON.stringify({...result,runs:result.runs.map(r=>({id:r.id,history:r.history.slice(1).map(y=>({
 year:y.year,population:y.population,unmet:y.unmet,imports:y.imports,serviceContracts:y.workContracts?.length??0,
 serviceDays:sum(y.workContracts??[],'days'),textileLots:y.jobs.filter(x=>x.kind==='textile').length,
 jobLotDays:sum(y.jobs,'days'),wages:Number(sum(y.rows,'workerWages').toFixed(2)),savings:Number(sum(y.rows,'workerSavings').toFixed(2)),
 workers:y.rows.find(x=>x.id==='workers'),mine:y.sectors.find(x=>x.id==='mine').tools,
 foodBalanceError:y.foodBalanceError,tradeBalanceError:y.tradeBalanceError,purchasingPowerReconciled:y.purchasingPowerReconciled
}))}))},null,2))
