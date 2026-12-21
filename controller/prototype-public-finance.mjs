// Integrated 243: opening stock tax, local treasury, governor requests and
// domestic aid. Tax and support are actual ledger transfers; no monetary
// creation, no taxation of unadministered communities or occupied land.
import {count} from '../engine/src/models/numeric.mjs'
export const treasuryId=id=>'public-treasury:'+id
export function beginPublicFinance(world,{food,goods,operations,reserveFor,predictedNeed,priceQuotes,scale,beforeGrants}){
 if(!world.prototypePublicFinance)return null
 const active=new Set((world.entities.nations??[]).filter(n=>n.status==='active').map(n=>n.id))
 const rows=new Map(),groups=new Map(),shipments=[],loans=structuredClone(world.publicLoans??[])
 const base=world.prototypeFoodCommerce.maxKcalPerGoods
 const move=(from,to,amount)=>{if(!amount)return;count(amount,'fiscal payment');if((goods.get(from)??0)<amount||!goods.has(to))throw Error('unfunded public finance');goods.set(from,goods.get(from)-amount);goods.set(to,goods.get(to)+amount);operations.push({kind:'moveIndustrialStock',from,to,amount})}
 for(const t of world.tiles){
  const authority=t.legalOwnerId===t.effectiveControllerId&&active.has(t.legalOwnerId)?t.legalOwnerId:null
  const opening=count(goods.get(treasuryId(t.id)),'treasury opening')
  const need=predictedNeed(t,reserveFor(t)),r={tileId:t.id,authorityId:authority,governorId:authority?'governor:'+t.id:null,treasuryOpening:opening,taxGoods:0,...(world.prototypeWarehouseProcurement?{procurementPaid:0,procurementFood:0,reservationPaid:0}:{}),grantPaid:0,grantReceived:0,loanReceived:0,loanFunded:0,loanRepaid:0,loanRecovered:0,foodTax:0,foodAid:0,foodRequest:need,unmetRequest:need,treasuryClosing:opening}
  rows.set(t.id,r)
  if(!authority)continue
  if(!groups.has(authority))groups.set(authority,[])
  groups.get(authority).push(t)
  // Tax only material assets above a protected basic reserve in a food-secure tile.
  if(!need){const from='goods:'+t.id,tax=Math.floor(Math.max(0,goods.get(from)-scale)*world.prototypePublicFinance.taxRate);move(from,treasuryId(t.id),tax);r.taxGoods=tax}
 }
 // Repay zero-interest advances only from actual revenue and only under
 // continuing jurisdiction. A changed authority does not inherit debt by fiat.
 for(const loan of loans){
  if(!loan.outstanding)continue
  const borrower=rows.get(loan.borrowerTile),lender=rows.get(loan.lenderTile)
  if(borrower?.authorityId!==loan.borrowerAuthority||lender?.authorityId!==loan.lenderAuthority||borrower.foodRequest)continue
  const amount=Math.min(loan.outstanding,goods.get(treasuryId(loan.borrowerTile)),Math.ceil(loan.principal/5))
  move(treasuryId(loan.borrowerTile),treasuryId(loan.lenderTile),amount)
  loan.outstanding-=amount;borrower.loanRepaid+=amount;lender.loanRecovered+=amount
 }
 if(beforeGrants)beforeGrants(rows,groups)
 // Equal treatment: larger projected nutrition deficits are served first.
 // Grants are domestic treasury material transfers, not loans or new currency.
 for(const members of groups.values()){
  const contributors=members.filter(t=>goods.get(treasuryId(t.id))>0).sort((a,b)=>a.id.localeCompare(b.id))
  const recipients=members.filter(t=>rows.get(t.id).foodRequest>0).sort((a,b)=>rows.get(b.id).foodRequest-rows.get(a.id).foodRequest||a.id.localeCompare(b.id))
  let i=0
  for(const t of recipients){
   const r=rows.get(t.id),quote=priceQuotes.get(t.id).foodQuote
   let need=Math.max(0,Math.ceil(predictedNeed(t,reserveFor(t))*quote*scale/base)-goods.get('goods:'+t.id))
   while(need&&i<contributors.length){
    const donor=contributors[i],from=treasuryId(donor.id),amount=Math.min(need,goods.get(from))
    move(from,'goods:'+t.id,amount);rows.get(donor.id).grantPaid+=amount;r.grantReceived+=amount;need-=amount
    if(!goods.get(from))i++
   }
  }
 }
 // Existing active barter treaties represent a provisional consent gate,
 // not an inferred alliance. Only a surplus treasury can provide an advance.
 const treatyPairs=new Set((world.entities.treaties??[]).filter(t=>t.status==='active').map(t=>JSON.stringify([...t.parties].sort())))
 const wars=new Set((world.entities.wars??[]).filter(t=>t.status==='active').map(t=>JSON.stringify([...t.parties].sort())))
 const by=new Map(world.tiles.map(t=>[t.id,t]))
 for(const t of world.tiles){
  const r=rows.get(t.id)
  if(!r.authorityId||!r.foodRequest)continue
  let need=Math.max(0,Math.ceil(predictedNeed(t,reserveFor(t))*priceQuotes.get(t.id).foodQuote*scale/base)-goods.get('goods:'+t.id))
  if(!need)continue
  for(const id of [...t.neighbors].sort()){
   const b=by.get(id),l=rows.get(id)
   if(!b?.neighbors.includes(t.id)||!l?.authorityId||l.authorityId===r.authorityId||l.foodRequest)continue
   const key=JSON.stringify([r.authorityId,l.authorityId].sort())
   if(!treatyPairs.has(key)||wars.has(key)||loans.some(x=>x.borrowerTile===t.id&&x.lenderTile===id&&x.outstanding))continue
   const amount=Math.min(need,Math.floor(goods.get(treasuryId(id))/2))
   if(!amount)continue
   move(treasuryId(id),treasuryId(t.id),amount);move(treasuryId(t.id),'goods:'+t.id,amount)
   l.loanFunded+=amount;r.loanReceived+=amount;need-=amount
   loans.push({id:'public-loan:'+JSON.stringify([world.year+1,id,t.id]),year:world.year+1,lenderTile:id,borrowerTile:t.id,lenderAuthority:l.authorityId,borrowerAuthority:r.authorityId,principal:amount,outstanding:amount})
   if(!need)break
  }
 }
 return {rows,groups,shipments,loans}
}
export function finishPublicFinance(world,plan,{food,goods,operations,reserveFor,predictedNeed,handling,remainingCapacity,usedCapacity,domesticLinks}){
 if(!plan)return null
 const {rows,groups,shipments}=plan
 const pair=(a,b)=>JSON.stringify([a,b].sort())
 // Only existing grain above the full local annual reserve can be levied.
 // Local treasury plans use residual capacity after paid trade, with at most
 // four contiguous controlled edges. No food is created from a forecast.
 for(const members of groups.values()){
  const supply=new Map(members.map(t=>[t.id,Math.floor(Math.max(0,food.get(t.id)-reserveFor(t))*world.prototypePublicFinance.grainTaxRate)]))
  const recipients=members.filter(t=>predictedNeed(t,reserveFor(t))>0).sort((a,b)=>predictedNeed(b,reserveFor(b))-predictedNeed(a,reserveFor(a))||a.id.localeCompare(b.id))
  for(const t of recipients){
   let need=predictedNeed(t,reserveFor(t));const q=[[t]],seen=new Set([t.id])
   for(let i=0;i<q.length&&need;i++){
    const path=q[i],donor=path.at(-1)
    if(path.length>1&&supply.get(donor.id)>0){
     const route=[...path].reverse().map(x=>x.id)
     let amount=Math.min(need,supply.get(donor.id),handling.routeLimit(route))
     for(let j=1;j<path.length;j++)amount=Math.min(amount,remainingCapacity(path[j-1],path[j]))
     if(amount){
      const transit='barter:'+donor.id
      operations.push({kind:'dispatchFood',from:donor.id,to:transit,amount},{kind:'deliverFood',from:transit,to:t.id,amount})
      food.set(donor.id,food.get(donor.id)-amount);food.set(t.id,food.get(t.id)+amount);supply.set(donor.id,supply.get(donor.id)-amount);need-=amount
      handling.spend(route,amount)
      for(let j=1;j<route.length;j++){const key=pair(route[j-1],route[j]);usedCapacity.set(key,(usedCapacity.get(key)??0)+amount)}
      rows.get(donor.id).foodTax+=amount;rows.get(t.id).foodAid+=amount;shipments.push({donor:donor.id,recipient:t.id,food:amount,routeTileIds:route,publicAid:true})
     }
    }
    if(path.length>=5)continue
    for(const b of domesticLinks.get(donor.id)??[])if(!seen.has(b.id)&&remainingCapacity(donor,b)>0){seen.add(b.id);q.push([...path,b])}
   }
  }
 }
 for(const t of world.tiles){const r=rows.get(t.id);r.unmetRequest=predictedNeed(t,reserveFor(t));r.treasuryClosing=goods.get(treasuryId(t.id))}
 return plan
}
export function applyPublicFinance(world,plan){
 if(!plan)return
 for(const t of world.tiles)t.publicFinanceEvidence={year:world.year,...plan.rows.get(t.id)}
 world.publicFoodShipments=plan.shipments;world.publicLoans=plan.loans
}
export function validatePublicFinance(world,snapshot){
 if(!world.prototypePublicFinance)return
 if(world.prototypePublicFinance.taxRate!==.1||world.prototypePublicFinance.grainTaxRate!==.25)throw Error("public fiscal policy mismatch")
 const tiles=new Map(world.tiles.map(t=>[t.id,t]))
 const totals={tax:0n,paid:0n,received:0n,foodTax:0n,foodAid:0n,shipped:0n,loanReceived:0n,loanFunded:0n,loanRepaid:0n,loanRecovered:0n}
 const from=new Map(),to=new Map()
 for(const s of world.publicFoodShipments??[]){if(!s.publicAid||!count(s.food,'public shipment')||!Array.isArray(s.routeTileIds)||s.routeTileIds.length<2||s.routeTileIds.length>5||s.routeTileIds[0]!==s.donor||s.routeTileIds.at(-1)!==s.recipient||new Set(s.routeTileIds).size!==s.routeTileIds.length||s.routeTileIds.some((id,i)=>!tiles.has(id)||i>0&&(!tiles.get(id).neighbors.includes(s.routeTileIds[i-1])||!tiles.get(s.routeTileIds[i-1]).neighbors.includes(id))))throw Error('invalid public shipment');totals.shipped+=BigInt(s.food);from.set(s.donor,(from.get(s.donor)??0)+s.food);to.set(s.recipient,(to.get(s.recipient)??0)+s.food)}
 for(const t of world.tiles){
  const closing=count(snapshot.industrialInventory.get(treasuryId(t.id)),'public treasury')
  if(!world.year)continue
  const e=t.publicFinanceEvidence
  if(!e||e.year!==world.year||e.tileId!==t.id)throw Error('missing public finance evidence')
  for(const key of ['treasuryOpening','taxGoods','grantPaid','grantReceived','loanReceived','loanFunded','loanRepaid','loanRecovered','foodTax','foodAid','foodRequest','unmetRequest','treasuryClosing'])count(e[key],key)
  const stageClosing=t.jobLotFinance?.treasuryOpening??closing
  if((t.jobLotFinance&&t.jobLotFinance.treasuryClosing!==closing)||e.treasuryClosing!==stageClosing||e.treasuryOpening+e.taxGoods-e.grantPaid-(e.procurementPaid??0)-(e.reservationPaid??0)-e.loanFunded-e.loanRepaid+e.loanRecovered!==stageClosing||e.foodTax!==(from.get(t.id)??0)||e.foodAid!==(to.get(t.id)??0)||(!e.authorityId&&(e.taxGoods||e.grantPaid||e.grantReceived||e.procurementPaid||e.procurementFood||e.reservationPaid||e.loanReceived||e.loanFunded||e.loanRepaid||e.loanRecovered||e.foodTax||e.foodAid)))throw Error('public finance balance mismatch')
  for(const k of ["loanReceived","loanFunded","loanRepaid","loanRecovered"])totals[k]+=BigInt(e[k]);totals.tax+=BigInt(e.taxGoods);totals.paid+=BigInt(e.grantPaid);totals.received+=BigInt(e.grantReceived);totals.foodTax+=BigInt(e.foodTax);totals.foodAid+=BigInt(e.foodAid)
 }
 const ids=new Set(world.tiles.map(t=>t.id)),keys=new Set();for(const loan of world.publicLoans??[]){if(keys.has(loan.id)||!ids.has(loan.lenderTile)||!ids.has(loan.borrowerTile)||loan.lenderAuthority===loan.borrowerAuthority||!count(loan.principal,"loan principal")||count(loan.outstanding,"loan outstanding")>loan.principal||!count(loan.year,"loan year")||loan.year>world.year)throw Error("invalid public loan");keys.add(loan.id)}
 if(totals.loanReceived!==totals.loanFunded||totals.loanRepaid!==totals.loanRecovered||totals.paid!==totals.received||totals.foodTax!==totals.shipped||totals.foodAid!==totals.shipped)throw Error('public aid conservation mismatch')
}
