import test from 'node:test';import assert from 'node:assert/strict';import * as m from '../src/science-foundation.mjs';
test('sixteen independent fields and uncapped stock',()=>{assert.equal(m.scienceFields.length,16);assert.equal(m.describeScienceStock({regionId:'r',field:'medicine',knowledge:10000}).knowledge,10000)});
test('import adoption independent',()=>assert.equal(m.describeTechnologyLayers({technologyId:'t',regionId:'r',theory:0,practical:0,production:0,adoption:.9,importSupply:10}).adoption,.9));
test('missing prerequisites',()=>assert.equal(m.assessTechnologyPrerequisites({technologyId:'t',requirements:[{id:'e',required:2,available:1}]}).eligible,false));
test('no candidates no emergence',()=>assert.equal(m.proposeResearcherEmergence({regionId:'r',candidatePopulation:0,education:1,environment:1,attractiveness:1,calculationRef:'c',probability:1,draw:0}).eligible,false));
test('independent researcher affiliations',()=>assert.equal(m.describeResearcher({personId:'p',abilities:{expertise:1,creativity:1,observation:1,mathematics:1,teaching:1,interdisciplinary:1}}).stateId,null));
test('eight institution types',()=>assert.equal(m.institutionKinds.length,8));
test('research shortfall',()=>assert.equal(m.assessResearchResources({institutionId:'i',ledgerRef:'l',required:{staff:2,funding:1,equipment:1,materials:1},available:{staff:1,funding:1,equipment:1,materials:1}}).feasible,false));
test('no permanent bonus',()=>assert.equal(m.describeAcademicEnvironment({regionId:'r',factors:{freedom:1,education:1,publication:1,exchange:1,funding:1,status:1,preservation:1,intellectualProperty:1}}).permanentCivilizationBonus,false));
