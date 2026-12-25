import {carbohydrateElectronDonorStep} from './dawn-lab-carbohydrate-electron-donor.mjs';
import {sharedAcceptorChemistryStep} from './dawn-lab-shared-acceptor-chemistry.mjs';
// Explicit sequential boundary experiment: donor first, then simultaneous acceptors.
// Unused equivalents remain in the ledger; no implicit energy credit or reverse water reuse.
export function coupledDonorAcceptorStep(s,{donorDemand=0,...acceptorOptions}={}){
 const donor=carbohydrateElectronDonorStep(s,{demand:donorDemand});
 const acceptor=sharedAcceptorChemistryStep(donor.state,acceptorOptions);
 return {state:acceptor.state,donor,acceptor};
}
