// Explicitly authorized financial actions, using the existing annual transaction.
// No automatic capital creation, arbitrary balance-sheet replacement or fiat issuance.
import {goodsScale,goodsCurrencyUnit} from './prototype-goods-units.mjs'
import {ConservationLedger} from '../engine/src/engine/conservation.mjs'
import {bankFormation,bankCrisis} from '../codex/src/finance-laws.mjs'
import {describeHistoricalEvent} from '../codex/src/history-foundation.mjs'
const id=v=>{if(typeof v!=='string'||!v.trim())throw TypeError('financial identity');return v}
const amount=v=>{if(typeof v!=='bigint'||v<0n)throw RangeError('nonnegative financial amount');return v}
export function planPrototypeFinance(w,snapshot,requests=[],eligible=false){
 if(!Array.isArray(requests))throw TypeError('financial requests')
 if(!requests.length)return {operations:[],next:snapshot,changed:false}
 if(eligible!==true)throw RangeError('financial eligibility required')
 const banks=structuredClone(w.entities.banks??[]),pairs=structuredClone(w.entities.creditPairs??[])
 const byBank=new Map(banks.map(b=>[b.id,b])),byPair=new Map(pairs.map(p=>[p.id,p]))
 const currencies=new Set((w.entities.currencies??[]).filter(c=>c.status==='active'&&c.formedYear<=w.year).map(c=>c.id))
 const borrowers=new Set(['nations','firms','populationGroups','industries'].flatMap(k=>(w.entities[k]??[]).filter(r=>r.status===undefined||r.status==='active').map(r=>r.id)))
 const reserved=new Set([...(w.entities.firms??[]).filter(f=>f.accountId).map(f=>f.accountId),...banks.map(b=>b.capitalAccount),...pairs.flatMap(p=>[p.bankAccount,p.borrowerAccount])])
 const preview=new ConservationLedger(snapshot),operations=[],events=[]
 const seen=new Set()
 for(const x of requests){
  if(!x||x.approved!==true)throw RangeError('explicit financial approval required')
  const requestId=id(x.id);if(seen.has(requestId))throw RangeError('duplicate financial request');seen.add(requestId)
  let ops=[],kind,subjectIds,lawId
  if(x.kind==='form-bank'){
   const bankId=id(x.bankId),currencyId=id(x.currencyId),capitalAccount=id(x.capitalAccount)
   if(byBank.has(bankId)||!currencies.has(currencyId)||reserved.has(capitalAccount)||!snapshot.accounts.has(capitalAccount))throw RangeError('invalid bank or pre-existing capital account')
   const law=bankFormation({depositActivity:x.depositActivity,transferActivity:x.transferActivity,lendingActivity:x.lendingActivity,assessmentMet:x.assessmentMet})
   if(!law.eligible||!law.effects.includes('propose-bank-formation')||!x.depositActivity||!x.transferActivity||!x.lendingActivity)throw RangeError('bank formation assessment')
   const b={id:bankId,currencyId,capitalAccount,formedYear:w.year+1,status:'active'}
   banks.push(b);byBank.set(bankId,b);reserved.add(capitalAccount)
   kind='bank-formed';subjectIds=[bankId,currencyId];lawId=law.lawId
  }else if(x.kind==='open-pair'){
   const pairId=id(x.pairId),bank=byBank.get(id(x.bankId)),borrowerId=id(x.borrowerId),bankAccount=id(x.bankAccount),borrowerAccount=id(x.borrowerAccount)
   const accounts=preview.snapshot().accounts
   if(!bank||bank.kind==='commodity-savings-bank'||bank.status!=='active'||!currencies.has(bank.currencyId)||!borrowers.has(borrowerId)||bank.id===borrowerId||byPair.has(pairId)||pairs.some(p=>p.bankId===bank.id&&p.borrowerId===borrowerId)||bankAccount===borrowerAccount||accounts.has(bankAccount)||accounts.has(borrowerAccount)||reserved.has(bankAccount)||reserved.has(borrowerAccount))throw RangeError('invalid credit account opening')
   const p={id:pairId,bankId:bank.id,borrowerId,currencyId:bank.currencyId,bankAccount,borrowerAccount,formedYear:w.year+1}
   pairs.push(p);byPair.set(pairId,p);reserved.add(bankAccount);reserved.add(borrowerAccount)
   ops=[{kind:'openZeroAccount',account:bankAccount},{kind:'openZeroAccount',account:borrowerAccount}]
   kind='credit-accounts-opened';subjectIds=[bank.id,borrowerId,pairId];lawId='WL-SM06-BANK-FORMATION'
  }else if(x.kind==='credit'){
   const p=byPair.get(id(x.pairId)),bank=p&&byBank.get(p.bankId)
   if(!p||!bank||bank.kind==='commodity-savings-bank'||bank.status!=='active'||!currencies.has(p.currencyId)||!borrowers.has(p.borrowerId))throw RangeError('unknown credit relationship')
   const issued=amount(x.issued),repaid=amount(x.repaid),limit=amount(x.approvedIssueLimit)
   if(issued+repaid===0n||issued>limit)throw RangeError('credit exceeds approval')
   if(issued>0n){
    const accounts=preview.snapshot().accounts,capital=accounts.get(bank.capitalAccount)
    const balance=aggregateBankBalance(bank,pairs,accounts)
    if(balance.equity<=0n)throw RangeError('bank lacks positive consolidated equity')
    const ratio=x.minimumCapitalRatioBps
    if(!Number.isSafeInteger(ratio)||ratio<=0||ratio>10000||!capital||capital.equity<=0n)throw RangeError('positive verified bank capital required')
    const loans=pairs.filter(q=>q.bankId===bank.id).reduce((n,q)=>n+accounts.get(q.bankAccount).assets,0n)
    // Conservative 100% risk weight for all modeled loans, no credit against
    // nonexistent reserves. Approved issue limit is external liquidity/borrower authorization.
    if((loans+issued)*BigInt(ratio)>(balance.equity<capital.equity?balance.equity:capital.equity)*10000n)throw RangeError('credit exceeds capital headroom')
   }
   ops=[{kind:'bilateralCredit',bank:p.bankAccount,borrower:p.borrowerAccount,issued,repaid}]
   kind='credit-settled';subjectIds=[bank.id,p.borrowerId,p.id];lawId='WL-SM06-BANK-FORMATION'
  }else throw RangeError('unsupported financial action')
  if(ops.length){preview.commit('finance:'+requestId,ops);operations.push(...ops)}
  events.push({requestId,kind,subjectIds,lawId,...(x.kind==='credit'?{issued:x.issued.toString(),repaid:x.repaid.toString()}: {})})
 }
 return {operations,next:preview.snapshot(),changed:true,banks,pairs,events}
}
export function applyPrototypeFinance(w,plan){
 if(!plan.changed)return
 w.entities.banks=plan.banks;w.entities.creditPairs=plan.pairs
 for(const e of plan.events){
  const eventId=JSON.stringify(['finance',e.requestId,w.year])
  w.annualChronicle.push({...describeHistoricalEvent({eventId,start:w.year,end:w.year,fields:['economy'],regionIds:[],affectedRegionIds:[],subjectIds:e.subjectIds}),kind:e.kind,assessmentLawId:e.lawId,...(e.issued===undefined?{}:{issued:e.issued,repaid:e.repaid})})
 }
}
export function validatePrototypeFinance(w,snapshot){
 const currencies=new Set((w.entities?.currencies??[]).map(c=>c.id)),banks=new Map(),used=new Set(),pairIds=new Set(),relationships=new Set()
 const reserves=new Set((w.entities?.firms??[]).map(f=>f.capitalReserveId).filter(Boolean)),tileIds=new Set((w.tiles??[]).map(t=>t.id))
 for(const b of w.entities?.banks??[]){
  id(b.id);id(b.capitalAccount)
  if(banks.has(b.id)||used.has(b.capitalAccount)||!currencies.has(b.currencyId)||!snapshot.accounts.has(b.capitalAccount))throw RangeError('invalid bank ledger reference')
  if(b.kind==='commodity-savings-bank'){
   const held=snapshot.industrialInventory?.get(b.reserveId),a=snapshot.accounts.get(b.capitalAccount)
   const capital=b.capitalGoods??goodsScale(w)
   const validClaim=q=>q===null||q&&tileIds.has(q.tileId)&&q.tileId!==b.originTileId&&Number.isSafeInteger(q.goods)&&q.goods>0&&q.goods<=capital
   if(!Number.isSafeInteger(capital)||capital<goodsScale(w)||capital>10*goodsScale(w)||!tileIds.has(b.originTileId)||typeof b.reserveId!=='string'||reserves.has(b.reserveId)||!Number.isSafeInteger(held)||held<0||!validClaim(b.deposit)||!validClaim(b.loan)||b.loan&&(!b.deposit||b.deposit.tileId===b.loan.tileId||b.deposit.goods!==b.loan.goods)||a.assets!==BigInt(held+(b.loan?.goods??0))||a.liabilities!==BigInt(b.deposit?.goods??0)||a.equity!==BigInt(capital))throw RangeError('invalid commodity bank backing')
   reserves.add(b.reserveId)
  }
  banks.set(b.id,b);used.add(b.capitalAccount)
 }
 for(const p of w.entities?.creditPairs??[]){
  const b=banks.get(p.bankId),a=snapshot.accounts.get(p.bankAccount),q=snapshot.accounts.get(p.borrowerAccount),relationship=JSON.stringify([p.bankId,p.borrowerId])
  if(!b||b.kind==='commodity-savings-bank'||b.currencyId!==p.currencyId||pairIds.has(p.id)||relationships.has(relationship)||p.bankAccount===p.borrowerAccount||used.has(p.bankAccount)||used.has(p.borrowerAccount)||!a||!q||a.assets!==q.liabilities||a.liabilities!==q.assets)throw RangeError('invalid bilateral credit ledger')
  pairIds.add(p.id);relationships.add(relationship);used.add(p.bankAccount);used.add(p.borrowerAccount)
 }
}

// Actual ledger totals, not capital adequacy, reserve or liquidity estimates.
// Settlement subaccounts may have individual negative equity; consolidate
// all subaccounts before evaluating insolvency.
function aggregateBankBalance(bank,pairs,accounts){
 const ids=[bank.capitalAccount,...pairs.filter(p=>p.bankId===bank.id).map(p=>p.bankAccount)]
 let assets=0n,liabilities=0n
 for(const key of ids){const a=accounts.get(key);if(!a)throw RangeError('missing bank account');assets+=a.assets;liabilities+=a.liabilities}
 return {assets,liabilities,equity:assets-liabilities}
}
export function updatePrototypeBankBalances(w,snapshot){
 const pairs=w.entities.creditPairs??[]
 for(const bank of w.entities.banks??[]){
  const b=aggregateBankBalance(bank,pairs,snapshot.accounts),insolvent=b.equity<0n
  const prior=bank.balance?.insolvent
  bank.balance={year:w.year,assets:b.assets.toString(),liabilities:b.liabilities.toString(),equity:b.equity.toString(),insolvent,liquidityStatus:null}
  if(insolvent&&prior!==true){
   // Only the observed insolvency dimension is assessed; no run or liquidity claim.
   const law=bankCrisis({insolvent,liquidityShortage:false,run:false,contagion:false})
   if(!law.eligible)throw Error('bank insolvency assessment')
   w.annualChronicle.push({...describeHistoricalEvent({eventId:JSON.stringify(['bank-insolvency',bank.id,w.year]),start:w.year,end:w.year,fields:['finance'],regionIds:[],affectedRegionIds:[],subjectIds:[bank.id]}),kind:'bank-insolvency',assessmentLawId:law.lawId,automaticLiquidation:false})
  }
 }
}

// Primitive savings-and-loan institution in commodity units. Each bank has
// real contributed equity, one deposit and one outstanding zero-interest
// loan sized within that equity. Claims identify their actual counterparties;
// the bank balance values the reserve and loan at one book unit per good.
// No digital credit, fractional reserve multiplication or currency issuance.
export function planPrototypeCommodityBanks(w,snapshot,exchanges,audit){
 const scale=goodsScale(w)
 const operations=[],events=[]
 if(w.prototypeCommodityBanking!==true){if(audit)audit.status='disabled';return {operations,events,next:snapshot,changed:false}}
 const existing=w.entities.banks??[],currencies=(w.entities.currencies??[]).filter(c=>c.kind==='commodity-goods'&&c.unit===goodsCurrencyUnit(w)&&c.status==='active'&&c.formedYear<=w.year)
 if(audit)audit.eligibleCurrencies=currencies.length
 if(!existing.some(b=>b.kind==='commodity-savings-bank')&&(!currencies.length||!exchanges.length&&!(w.prototypeCommunityTrade===true&&w.commodityCirculation?.length))){if(audit)audit.status=currencies.length?'no-trade-evidence':'no-eligible-currencies';return {operations,events,next:snapshot,changed:false}}
 if(audit)audit.status='evaluated'
 const banks=structuredClone(existing),byOrigin=new Map(banks.filter(b=>b.kind==='commodity-savings-bank').map(b=>[b.originTileId,b])),tiles=new Map(w.tiles.map(t=>[t.id,t])),partners=new Map(),goods=new Map(snapshot.industrialInventory)
 const stock=t=>'goods:'+t,amount=t=>goods.get(stock(t))??0
 const move=(from,to,n=scale)=>{if(!Number.isSafeInteger(n)||n<1||!goods.has(from)||!goods.has(to)||goods.get(from)<n)throw RangeError('commodity bank goods shortage');operations.push({kind:'moveIndustrialStock',from,to,amount:n});goods.set(from,goods.get(from)-n);goods.set(to,goods.get(to)+n)}
 const communities=w.prototypeCommunityTrade===true?new Set((w.entities.institutions??[]).filter(i=>i.kind==='prototype-community').map(i=>i.tileId)):null
 const controlled=t=>t&&t.legalOwnerId===t.effectiveControllerId&&snapshot.population.get(t.id)>0&&(!!t.legalOwnerId||t.legalOwnerId===null&&communities?.has(t.id))
 const permits=(a,b)=>controlled(a)&&controlled(b)&&a.legalOwnerId===b.legalOwnerId&&b.annualSocial?.government?.institutionTrust>=.5
 const record=(bank,kind,subjects,units=scale)=>events.push({bankId:bank.id,kind,subjectIds:[bank.id,...subjects],units})
 const post=bank=>{const assets=BigInt(goods.get(bank.reserveId)+(bank.loan?.goods??0)),liabilities=BigInt(bank.deposit?.goods??0),equity=BigInt(bank.capitalGoods??scale);if(assets-liabilities!==equity)throw RangeError('commodity bank equity changed');operations.push({kind:'postBalanceSheet',account:bank.capitalAccount,assets,liabilities,equity})}
 for(const x of exchanges){if(!(x.food>0&&x.goods>0))continue;for(const [a,b] of [[x.donor,x.recipient],[x.recipient,x.donor]]){if(!partners.has(a))partners.set(a,new Set());partners.get(a).add(b)}}
 // Use actual recent trade partners, not solely current-year transfers.
 // Same-control and existing-stock restrictions still apply.
 if(communities)for(const row of w.commodityCirculation??[])if(row.year>w.year-5&&row.year<=w.year&&tiles.has(row.tileId)&&tiles.has(row.partnerId)&&row.tileId!==row.partnerId){
  if(!partners.has(row.tileId))partners.set(row.tileId,new Set())
  partners.get(row.tileId).add(row.partnerId)
 }
 // Settle opening claims before attempting new business. An occupied or
 // disconnected customer keeps its claim/debt; never erase it by default.
 for(const bank of byOrigin.values()){
  const host=tiles.get(bank.originTileId)
  if(!controlled(host))continue
  let changed=false
  if(bank.loan&&permits(host,tiles.get(bank.loan.tileId))&&amount(bank.loan.tileId)>=bank.loan.goods+2*scale){
   const {tileId:id,goods:n}=bank.loan;move(stock(id),bank.reserveId,n);bank.loan=null;record(bank,'commodity-loan-repaid',[id],n);changed=true
  }
  if(bank.deposit&&!bank.loan&&permits(host,tiles.get(bank.deposit.tileId))&&goods.get(bank.reserveId)>=bank.deposit.goods+(bank.capitalGoods??scale)){
   const {tileId:id,goods:n}=bank.deposit;move(bank.reserveId,stock(id),n);bank.deposit=null;record(bank,'commodity-deposit-withdrawn',[id],n);changed=true
  }
  if(changed)post(bank)
 }
 const retained=(communities?1:2)*scale
 for(const currency of currencies){
  const host=tiles.get(currency.originTileId),previous=byOrigin.get(currency.originTileId)
  const review=audit&&(previous?audit.renewal:audit.formation)
  if(!controlled(host)){review?.record('host-control-or-population');continue}
  if(!(host.annualSocial?.government?.institutionTrust>=.5)){review?.record('host-institutional-trust');continue}
  if(previous&&(previous.status!=='active'||previous.currencyId!==currency.id||previous.deposit||previous.loan)){review?.record('existing-bank-ineligible-or-open-claims');continue}
  if(!previous&&amount(host.id)<retained+scale){review?.record('insufficient-host-goods');continue}
  const candidates=[...(partners.get(host.id)??[])].filter(id=>permits(host,tiles.get(id))&&goods.has(stock(id)))
  const depositor=candidates.find(id=>amount(id)>=retained+scale),borrower=candidates.find(id=>id!==depositor&&amount(id)<=scale)
  if(!depositor||!borrower){review?.record(!candidates.length?'no-permitted-partner':!depositor?'no-surplus-depositor':'no-distinct-low-stock-borrower');continue}
  let bank=previous
  if(!bank){
   const id=JSON.stringify(['commodity-bank',host.id,w.year+1]),capitalAccount=JSON.stringify(['commodity-bank-capital',id]),reserveId=JSON.stringify(['commodity-bank-reserve',id])
   if(snapshot.accounts.has(capitalAccount)||goods.has(reserveId)){review?.record('capital-identity-collision');continue}
   const law=bankFormation({depositActivity:true,transferActivity:true,lendingActivity:true,assessmentMet:true})
   if(!law.eligible){review?.record('bank-law-ineligible');continue}
   bank={id,currencyId:currency.id,capitalAccount,reserveId,originTileId:host.id,kind:'commodity-savings-bank',formedYear:w.year+1,status:'active',deposit:null,loan:null,interestRate:0}
   operations.push({kind:'capitalizeIndustrialGoods',from:stock(host.id),reserve:reserveId,account:capitalAccount,amount:scale})
   goods.set(stock(host.id),amount(host.id)-scale);goods.set(reserveId,scale)
   banks.push(bank);byOrigin.set(host.id,bank);record(bank,'bank-formed',[currency.id,host.id])
  }
  // After actual prior banking activity, an established institution may
  // contribute one more surplus good per lending cycle (bounded at ten).
  if(previous&&(bank.capitalGoods??scale)<10*scale&&amount(host.id)>=4*scale){
   move(stock(host.id),bank.reserveId);bank.capitalGoods=(bank.capitalGoods??scale)+scale
   record(bank,'bank-capital-expanded',[host.id])
  }
  const n=Math.min(bank.capitalGoods??scale,amount(depositor)-retained)
  move(stock(depositor),bank.reserveId,n);bank.deposit={tileId:depositor,goods:n};record(bank,'commodity-deposit-received',[depositor],n)
  move(bank.reserveId,stock(borrower),n);bank.loan={tileId:borrower,goods:n};record(bank,'commodity-loan-issued',[borrower],n)
  post(bank)
  review?.record('proposed')
 }
 if(!operations.length)return {operations,events,next:snapshot,changed:false}
 const preview=new ConservationLedger(snapshot);preview.commit('commodity-banks:'+w.year,operations)
 return {operations,events,next:preview.snapshot(),changed:true,banks}
}
export function applyPrototypeCommodityBanks(w,plan){
 if(!plan.changed)return
 w.entities.banks=plan.banks
 for(const [i,e] of plan.events.entries())w.annualChronicle.push({...describeHistoricalEvent({eventId:JSON.stringify([e.kind,e.bankId,w.year,i]),start:w.year,end:w.year,fields:['finance'],regionIds:[],affectedRegionIds:[],subjectIds:e.subjectIds}),kind:e.kind,assessmentLawId:e.kind==='bank-formed'?'WL-SM06-BANK-FORMATION':'prototype-commodity-custody',commodityUnits:e.units,createsCurrency:false})
}
