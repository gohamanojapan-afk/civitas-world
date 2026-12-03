import {describeStochasticLaw} from './contract.mjs';
const source=Object.freeze({commit:'c33b627c09d8c448132af504b7f183193d99a16f',path:'docs/approved_sources/transcript/0570-assistant.txt',blob:'9cc3d0d7bf22609fef83d90b5b236dad7e49d2ab'});
export const politicalLaws=Object.freeze({
 revolution:Object.freeze({id:'WL-SM08-REVOLUTION',source,section:31,approvalOrdinals:[95,96],factors:['populationSupport','organization','effectivePower','governmentLegitimacy','reformPossibility','socialCrisis'],referenceSupport:{value:2/3,status:'provisional-reference',mandatory:false},competition:'political-transition'}),
 party:Object.freeze({id:'WL-SM08-PARTY-FORMATION',source,section:20,approvalOrdinals:[52],factors:['commonIdeas','potentialSupporters','leadership','organization','funding'],fixedCountLimit:null})
});
function evaluate(def,input,effect){
 if(!input || !input.factors) throw new TypeError('missing factors');
 for(const key of def.factors) if(!Number.isFinite(input.factors[key])) throw new TypeError('missing or invalid factor: '+key);
 return {lawId:def.id,...describeStochasticLaw({conditions:input.conditions,hazardPerYear:input.hazardPerYear,effects:[effect]}),competition:def.competition??null};
}
// Hazard is computed by the owning model, not inferred from a support threshold.
export const evaluateRevolution=input=>evaluate(politicalLaws.revolution,input,'propose-revolution');
export const evaluatePartyFormation=input=>evaluate(politicalLaws.party,input,'propose-party-formation');
