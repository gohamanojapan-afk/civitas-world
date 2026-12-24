import {maintenanceCommunityStep} from './dawn-lab-microbial-maintenance-community.mjs';
import {survivalCommunityStep} from './dawn-lab-microbial-survival-community.mjs';
// Non-consuming forecast of fully active maintenance over a fixed horizon.
export function autonomousSurvivalStep(s,{dt,forecastHorizon=1/12,activeMaintenance=.2,...opts}){
 if(!Number.isFinite(forecastHorizon)||forecastHorizon<=0||!Number.isFinite(activeMaintenance)||activeMaintenance<0)throw RangeError('forecast inputs');
 const requests=Object.keys(s.guilds).sort().map(guild=>({id:guild,guild,demand:(s.guilds[guild].active+s.guilds[guild].dormant)*activeMaintenance*forecastHorizon}));
 const forecast=maintenanceCommunityStep(s.resources,requests);
 const stress=Object.fromEntries(forecast.results.map(r=>[r.id,r.supplied+r.unmet?r.unmet/(r.supplied+r.unmet):0]));
 return {...survivalCommunityStep(s,{...opts,dt,activeMaintenance,stress}),stress};
}
